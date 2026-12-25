var fd = Object.defineProperty;
var ea = (e) => {
  throw TypeError(e);
};
var hd = (e, t, n) => t in e ? fd(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var lt = (e, t, n) => hd(e, typeof t != "symbol" ? t + "" : t, n), ta = (e, t, n) => t.has(e) || ea("Cannot " + n);
var mn = (e, t, n) => (ta(e, t, "read from private field"), n ? n.call(e) : t.get(e)), na = (e, t, n) => t.has(e) ? ea("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), ra = (e, t, n, r) => (ta(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as L, jsx as m, Fragment as Me } from "react/jsx-runtime";
import { useState as N, useEffect as D, useMemo as j, useCallback as _, useRef as A, useLayoutEffect as Ie, memo as un, createContext as jt, useContext as St, Fragment as Pr, forwardRef as md, useImperativeHandle as as, useSyncExternalStore as Wt, Component as pd, Suspense as zn, lazy as dn, useId as mc } from "react";
import { pdfjs as Nn, Page as gd, Document as yd } from "react-pdf";
import { requireAdapter as fn, getReaderAdapters as rt } from "./adapters.js";
import { resolveReaderDownloadName as bd, resolveReaderDownloadUrls as wd, READER_PROGRESS_COPY as gt, trimString as yr, READER_DOWNLOAD_ACTIONS as vd, disabledReason as kd } from "./runtime/state.js";
import { r as Sd, b as Td } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as To, isFinishedJobStatus as _n } from "@retainpdf/domain/job";
import { n as pc, d as Ed, f as Vr, k as oa, b as xd, c as Md, j as qe, p as tt, g as Rd, l as et, i as Ir, e as gc, r as Pd } from "./reader-regions-H_s1GroA.js";
import { fetchDocumentReading as Id } from "@retainpdf/api/documents";
import { isReaderTransportError as Ad, createReaderTransportError as Nd, versionBeforeStudy as _d, rememberBeforeStudy as Ld } from "./contracts.js";
import { toast as Eo, Toaster as Cd } from "sonner";
import { BackIcon as yc, BAR_ICON as ke, EditIcon as bc, ITEM_ICON as Ae, EnlargeIcon as $d, DoneIcon as br, CloseIcon as ht, CopyIcon as is, UpIcon as Od, DownIcon as Dd, HistoryIcon as Fd, LoadingIcon as Bd, SourceIcon as wc, CompareIcon as vc, TranslatedIcon as kc, StudyIcon as zd, LiveIcon as Hd, ArrowDownIcon as Ud, FinishedIcon as jd, MoreIcon as Wd, StickyIcon as Sc, AskIcon as cs, DeleteIcon as Ar, AnnotateIcon as Hn, AttachPageIcon as qd, CropIcon as Kd, VersionsIcon as Vd, HighlightIcon as Xd, HtmlPageIcon as Yd, UndoIcon as Tc, InkIcon as sa, MarkdownIcon as Jd, QuizIcon as Gd, PrevIcon as ls, NextIcon as Ec, ZoomOutIcon as xc, PlusIcon as Mc, BoardIcon as Rc, PlayIcon as Zd, SMALL_ICON as us, TraceIcon as Qd, HelpIcon as Pc, DownloadIcon as ef, BookmarkedIcon as tf, BookmarkIcon as nf, CaretIcon as xo, CARET_ICON as wr, SpreadIcon as rf, BookIcon as of, DocDarkIcon as sf, SearchIcon as Ic, PinnedIcon as af, PinIcon as cf, CaretRightIcon as lf, StackIcon as uf, RedoIcon as df, LampIcon as ff, ClosedBookIcon as hf } from "@retainpdf/icons";
import { Button as X, Textarea as Un, IconButton as _t, Input as Nr, SegmentedControl as Xr } from "@retainpdf/ui";
import { e as Ac, m as mf, a as Nc, c as pf } from "./markdown-math-B8jhIfTG.js";
import { createPortal as jn, flushSync as gf } from "react-dom";
import { recordsOf as yf, buildMaterial as bf, createIndexedDbStore as wf } from "@retainpdf/quiz";
const vf = (...e) => {
  var t, n;
  return ((n = (t = rt()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, kf = "", Sf = Object.freeze({
  progress: "retainpdf-reader-progress"
}), ds = (e) => {
  var t, n;
  return ((n = (t = rt()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, ZM = (...e) => {
  var n;
  return (((n = rt()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, QM = () => {
  var e, t;
  return ((t = (e = rt()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, yt = () => fn("defaultReaderDataPort"), aa = () => fn("defaultReaderPageConfigPort"), ia = {
  get apiPrefix() {
    return yt().apiPrefix;
  },
  fetchProtected: (...e) => yt().fetchProtected(...e),
  loadMarkdownPayload: (e) => yt().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => yt().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => yt().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => yt().loadJobPayload(e),
  loadReaderPayload: (e, t) => yt().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => yt().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return yt().liveTranslation;
  }
}, _c = {
  messageTargetOrigin: () => aa().messageTargetOrigin(),
  readerJobId: () => aa().readerJobId()
}, Lc = () => {
  var e;
  return ((e = rt()) == null ? void 0 : e.liveTranslation) ?? null;
}, cn = () => {
  var t;
  const e = rt();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, Ye = () => {
  const e = rt();
  if (e != null && e.sessionData) return e.sessionData;
  const t = e == null ? void 0 : e.defaultReaderDataPort;
  if (!t) throw new Error("Reader adapter missing: defaultReaderDataPort (call setReaderAdapters)");
  return {
    loadReaderPayload: t.loadReaderPayload,
    // 旧宿主 / 测试替身可能没有这个方法：缺了就是 undefined，session 照旧一并加载。
    loadReaderOptionalArtifacts: t.loadReaderOptionalArtifacts,
    loadJobPayload: t.loadJobPayload,
    fetchDocumentByJobId: (...n) => fn("fetchDocumentByJobId")(...n),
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
}, Tf = (...e) => {
  var t, n;
  return ((n = (t = rt()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, Ef = () => {
  var e, t;
  return ((t = (e = rt()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, xf = (...e) => {
  var t, n;
  return ((n = (t = rt()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, Mf = (...e) => {
  var t, n;
  return ((n = (t = rt()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? bd(...e);
}, Rf = (...e) => {
  var t, n;
  return ((n = (t = rt()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? wd(...e);
}, Pf = (...e) => fn("downloadProtectedResource")(...e), If = (...e) => fn("failDownloadToast")(...e), eR = (e, t) => fn("resolveMarkdownAssetUrl")(e, t), ca = "/api/v1", Cc = 2 * 1024 * 1024, Af = [500, 2e3];
function $c(e, { onFailure: t, retryDelays: n = Af } = {}) {
  const r = new Nn.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
  let s = !1, a = !1;
  const i = async (c, l) => {
    for (let u = 0; ; u += 1) {
      let d;
      try {
        d = await e.fetchRange(c, l);
      } catch (f) {
        if (s) return;
        if (u < n.length) {
          if (await new Promise((h) => setTimeout(h, n[u])), s) return;
          continue;
        }
        o.set(c, l), a || (a = !0, t == null || t(f instanceof Error ? f : new Error(String(f))));
        return;
      }
      s || r.onDataRange(c, d);
      return;
    }
  };
  return r.requestDataRange = (c, l) => void i(c, l), r.retry = () => {
    const c = [...o];
    o.clear(), a = !1;
    for (const [l, u] of c) i(l, u);
  }, r.abort = () => {
    s = !0, o.clear();
  }, r;
}
let la = !1;
function Oc() {
  if (la)
    return;
  const e = cn().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Nn.GlobalWorkerOptions.workerSrc = e, la = !0);
}
const Nf = 48 * 1024 * 1024;
function _f(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Lf = 2, nt = /* @__PURE__ */ new Map();
function Mo(e, t) {
  nt.delete(e), nt.set(e, t);
}
function ua(e) {
  if (nt.size < Lf) return;
  const t = nt.keys().next().value;
  t && nt.delete(t);
}
async function Cf(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function fs(e, t = cn().fetchProtected, n = {}) {
  var u, d, f, h, b, w, p, S, v;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (nt.has(r)) {
    const y = nt.get(r);
    return Mo(r, y), y;
  }
  const o = new AbortController(), s = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", s, { once: !0 });
  let a;
  try {
    a = await t(r, { signal: o.signal });
  } finally {
    (b = (h = n.signal) == null ? void 0 : h.removeEventListener) == null || b.call(h, "abort", s);
  }
  if (!a.ok) {
    const y = new Error(`读取 PDF 失败 (${a.status})`);
    y.status = a.status;
    const g = await Cf(a);
    throw g && (y.reason = g), y;
  }
  const i = $f(r, a, t);
  if (i) {
    o.abort();
    const y = { ranged: i };
    return ua(), nt.set(r, y), y;
  }
  (p = (w = n.signal) == null ? void 0 : w.addEventListener) == null || p.call(w, "abort", s, { once: !0 });
  let c;
  try {
    c = await a.arrayBuffer();
  } finally {
    (v = (S = n.signal) == null ? void 0 : S.removeEventListener) == null || v.call(S, "abort", s);
  }
  const l = { data: new Uint8Array(c) };
  return nt.has(r) ? Mo(r, l) : (ua(), nt.set(r, l)), l;
}
function $f(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), s = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), a = `${r.get("content-encoding") || ""}`.trim();
  return !s || a || !Number.isFinite(o) || o < Nf ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const Of = { file: null, loading: !1, error: "" }, Df = { file: null, loading: !0, error: "" };
function Ff(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = N(null);
  if (D(() => {
    if (t || !n) return;
    const a = nt.get(n);
    if (a) {
      Mo(n, a);
      return;
    }
    const i = new AbortController();
    return fs(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Of;
  if ((r == null ? void 0 : r.url) === n) return r;
  const s = nt.get(n);
  return s ? { file: s, loading: !1, error: "" } : Df;
}
async function Dc(e, t) {
  Oc();
  const n = await fs(ds(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = cn(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: Cc,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await Nn.getDocument({ ...o, data: n.data }).promise;
  let s = () => {
  };
  const a = new Promise((c, l) => s = l);
  a.catch(() => {
  });
  const i = Nn.getDocument({ ...o, range: $c(n.ranged, { onFailure: (c) => s(c) }) });
  try {
    return await Promise.race([i.promise, a]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function Bf() {
  const e = () => {
    var r;
    return Sd(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = N(e);
  return D(() => {
    var i, c, l, u;
    const r = () => n(e()), o = (c = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : c.bind(globalThis.history), s = (u = (l = globalThis.history) == null ? void 0 : l.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let a = !1;
    if (o && s)
      try {
        const d = (f) => function(...h) {
          const b = f.apply(this, h);
          return r(), globalThis.dispatchEvent(new Event("pushstate")), globalThis.dispatchEvent(new Event("replacestate")), globalThis.dispatchEvent(new Event("locationchange")), b;
        };
        globalThis.history.pushState = d(o), globalThis.history.replaceState = d(s), a = !0;
      } catch {
      }
    return window.addEventListener("popstate", r), window.addEventListener("hashchange", r), window.addEventListener("pushstate", r), window.addEventListener("replacestate", r), window.addEventListener("locationchange", r), () => {
      if (window.removeEventListener("popstate", r), window.removeEventListener("hashchange", r), window.removeEventListener("pushstate", r), window.removeEventListener("replacestate", r), window.removeEventListener("locationchange", r), a && o && s)
        try {
          globalThis.history.pushState = o, globalThis.history.replaceState = s;
        } catch {
        }
    };
  }, []), t;
}
function zf() {
  const e = Bf(), t = j(() => xf(_c), [e]), n = j(() => Ef(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Hf(e) {
  const {
    routeDocumentId: t,
    jobId: n,
    sessionIdentity: r,
    sessionIdentityRef: o,
    documentIdRef: s,
    sessionJobIdRef: a,
    switchToSourceMode: i
  } = e, [c, l] = N({
    documentId: "",
    jobId: ""
  }), [u, d] = N({
    documentId: "",
    jobId: ""
  }), f = c.documentId === t ? c.jobId : "", h = u.documentId === t ? u.jobId : "", b = n || f, [w, p] = N({
    jobId: "",
    documentId: ""
  }), S = w.jobId === b ? w.documentId : "", v = t || S, y = !!t && !b, [g, k] = N(null), x = (g == null ? void 0 : g.sessionIdentity) === r && g.documentId === v ? g : null, T = y || !!x, I = _((M) => {
    const E = `${M.documentId || ""}`.trim();
    if (!E || s.current && s.current !== E) return;
    if (!s.current && a.current)
      p({
        jobId: a.current,
        documentId: E
      });
    else if (!s.current)
      return;
    const R = `${M.revision || ""}`.trim() || `${Date.now()}`;
    k({
      documentId: E,
      revision: R,
      sessionIdentity: o.current
    }), i();
  }, []);
  D(() => {
    k((M) => M && M.sessionIdentity !== r ? null : M);
  }, [r]);
  const P = _((M) => {
    switch (M.type) {
      case "resolved-document-job":
        l({ documentId: M.documentId, jobId: M.jobId });
        break;
      case "cleared-resolved-document-job":
        l({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: M.documentId, jobId: M.jobId });
        break;
      case "resolved-job-document":
        p((E) => E.jobId === M.jobId && E.documentId === M.documentId ? E : { jobId: M.jobId, documentId: M.documentId });
        break;
      case "committed-source":
        k({
          documentId: M.documentId,
          revision: M.revision,
          sessionIdentity: M.sessionIdentity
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
    rejectedDocumentJobId: h,
    sessionJobId: b,
    resolvedJobDocument: w,
    setResolvedJobDocument: p,
    jobDocumentId: S,
    documentId: v,
    sourceOnly: y,
    committedDocumentSource: g,
    setCommittedDocumentSource: k,
    activeCommittedDocumentSource: x,
    sourceViewOnly: T,
    refreshCommittedDocument: I,
    applyIdentityEvent: P
  };
}
function da(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Uf(e) {
  var r, o, s, a;
  if (!e || typeof e != "object") return "";
  const t = e, n = [
    t.document_id,
    t.documentId,
    (r = t.document) == null ? void 0 : r.document_id,
    (o = t.book_summary) == null ? void 0 : o.document_id,
    (a = (s = t.request_payload) == null ? void 0 : s.source) == null ? void 0 : a.document_id
  ];
  for (const i of n) {
    const c = `${i || ""}`.trim();
    if (c) return c;
  }
  return "";
}
function fa(e, t) {
  return ds(To(e, t));
}
function Fc(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function jf(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const s = `${o || ""}`.trim();
    if (s && !Fc(s, t))
      return s.replace(/\.pdf$/i, "");
  }
  return "";
}
function Ro({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: Sf.progress,
        stage: n,
        percent: e,
        text: t
      },
      _c.messageTargetOrigin()
    );
  } catch {
  }
}
function vr(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), Ro({ percent: t, text: n, stage: r });
}
function Wf(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: s,
    closingRef: a
  } = e, [i, c] = N(null), [l, u] = N(null), [d, f] = N(""), [h, b] = N(0), w = d === n ? i : null, p = d === n ? l : null, S = da(w), v = _n(S), y = _(() => {
    b((P) => P + 1);
  }, []), g = _((P) => {
    c(P.jobPayload), u(P.manifestPayload), f(P.sessionIdentity);
  }, []), k = _((P) => {
    c(null), u(null), f(P);
  }, []), x = A(""), T = A(""), I = _(async () => {
    const P = o.current;
    if (!P || x.current === P) return;
    const M = Ye().loadJobPayload;
    if (typeof M != "function") return;
    const E = s.current.value;
    x.current = P;
    try {
      const R = await M(P);
      if (a.current || s.current.value !== E || o.current !== P || !R || typeof R != "object")
        return;
      const $ = da(R);
      c(R), f(r.current), !_n($) && T.current === P && (T.current = ""), $ === "succeeded" && T.current !== P && (T.current = P, b((F) => F + 1));
    } catch {
    } finally {
      x.current === P && (x.current = "");
    }
  }, []);
  return D(() => {
    T.current = "";
  }, [n]), D(() => {
    if (!t || v || !w) return;
    const P = window.setInterval(() => {
      document.visibilityState !== "hidden" && I();
    }, 1e3);
    return () => window.clearInterval(P);
  }, [v, I, w, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: w,
    scopedManifestPayload: p,
    jobStatus: S,
    jobTerminal: v,
    jobRefreshRevision: h,
    refreshJobArtifacts: y,
    refreshJobStatus: I,
    publishPayload: g,
    clearPayload: k
  };
}
function Po(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function qf(e, t) {
  e(t), Po(t);
}
function Kf(e) {
  const [t, n] = N(e ? "source" : "compare"), r = _((s) => {
    e && s !== "source" || (n(s), Po(s));
  }, [e]), o = _((s) => {
    qf(n, s);
  }, []);
  return D(() => (e && document.documentElement.classList.add("reader-source-only"), Po(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function ha(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function Vf(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: ha(n.active_job_id),
    activeVersionId: ha(n.active_version_id)
  };
}
function Xf(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function Yf(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: s
  } = e;
  return t && r && n === o && !s ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function Jf(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const Gf = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function Zf(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = Gf.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function Qf(e) {
  const { sessionEpochRef: t, closingRef: n, abort: r, sessionEpoch: o } = e;
  let s = !1;
  const a = () => r.signal.aborted || n.current || t.current.value !== o;
  return {
    signal: r.signal,
    isClosedOrStale: a,
    isInactive: () => s || a(),
    markFailed: () => {
      s = !0;
    }
  };
}
async function Io(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: s, setBoot: a } = e;
  if (!t || s.isInactive())
    return null;
  vr(a, r, n, "download");
  const i = await fs(t, cn().fetchProtected, {
    signal: s.signal
  });
  return s.isInactive() ? null : (vr(a, o, n, "download"), i);
}
async function eh(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  vr(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let s = null, a = null;
  t && o.push(
    Io({
      url: t,
      label: "正在下载原文 PDF…",
      percentStart: 30,
      percentEnd: 55,
      fence: n,
      setBoot: r
    }).then((u) => {
      s = u;
    })
  );
  for (const u of o) u.catch(() => {
  });
  const i = await e.translatedFinal;
  return i && o.push(
    Io({
      url: i,
      label: "正在下载译文 PDF…",
      percentStart: 55,
      percentEnd: 85,
      fence: n,
      setBoot: r
    }).then((u) => {
      a = u;
    })
  ), await Promise.all(o), n.isInactive() ? { status: "inactive" } : !!t && !s || !!i && !a ? { status: "incomplete" } : { status: "downloaded", sourceBytes: s, translatedBytes: a };
}
function th(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function nh({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Id,
  location: o = globalThis.location
}) {
  let s;
  try {
    const a = await r(e, t);
    s = `${(a == null ? void 0 : a.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return s === n || !o ? !1 : (o.replace(th(o.href, t, s)), !0);
}
function rh(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Oe = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, hs = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Oe(t[0]), Oe(t[1]), Oe(t[2])];
};
function pn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (s) => Math.round(Math.min(255, Math.max(0, s * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function Bc(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Oe(t.index));
  if (n < 0 || !(Oe(t.width) > 0) || !(Oe(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(Oe) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: hs(c.fill) }] : [];
  }), o = ma(t.blocks), s = Yr(t.erase), a = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: Yr([c.cover])[0] ?? null, rules: Yr(c.rules), blocks: ma(c.blocks) }] : [];
  });
  return { index: n, width: Oe(t.width), height: Oe(t.height), covers: r, blocks: o, erase: s, tables: a };
}
function Yr(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Oe) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: hs(n.fill) }] : [];
  });
}
function ma(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = Oe(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((s) => {
      const a = s, i = (Array.isArray(a.items) ? a.items : []).flatMap((c) => {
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
      return { text: `${a.text || ""}`, x: Oe(a.x), baseline: Oe(a.baseline), width: Oe(a.width), justified: !!a.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: hs(n.color), lines: o }];
  });
}
function oh(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const s = Bc(o);
    s && r.set(s.index + 1, s);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function sh(e, t = fetch) {
  var a;
  const n = new URL(e, (a = globalThis.location) == null ? void 0 : a.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Oe(i.weight) || 400, url: new URL(i.url, n).href }] : []), s = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return oh(s, o);
}
const ah = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), ih = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function ch(e) {
  const t = `${e || ""}`.trim();
  return ah.has(t) ? t : "not_kept";
}
const pa = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, lh = (e) => `RPR ${e}`;
async function Ao(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const s = pa(await o.json()) ?? {}, a = s.generate && typeof s.generate == "object" ? s.generate : null, i = a && a.url ? { method: `${a.method || "POST"}`, url: `${a.url}`, body: a.body ?? null } : null;
  if (!s.available) return { available: !1, reason: ch(s.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const S of Array.isArray(s.pages) ? s.pages : []) {
    const v = S, y = Math.floor(Oe(v.index));
    y >= 0 && c.set(y + 1, `${v.url || `${r}/pages/${y}`}`);
  }
  const l = (Array.isArray(s.fonts) ? s.fonts : []).flatMap((S) => {
    const v = S;
    return v.family && v.url ? [{ key: `${v.key || ""}` || void 0, family: lh(`${v.family}`), weight: Oe(v.weight) || 400, url: `${v.url}` }] : [];
  }), u = new Set((Array.isArray(s.features) ? s.features : []).map((S) => `${S}`)), d = !u.has("erase") && s.background && typeof s.background == "object" ? s.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((S) => Math.floor(Oe(S))) : [], h = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(S) {
      const v = f.indexOf(S - 1);
      return v >= 0 ? v + 1 : null;
    }
  } : null, b = /* @__PURE__ */ new Map(), w = /* @__PURE__ */ new Map(), p = {
    schema: `${s.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: h,
    loadPage(S) {
      const v = c.get(S);
      if (!v) return Promise.resolve(null);
      let y = b.get(S);
      return y || (y = n(v).then(async (g) => g.ok ? Bc(pa(await g.json())) : null).catch(() => null), b.set(S, y)), y;
    },
    loadMath(S) {
      let v = w.get(S);
      return v || (v = n(`${r}/${S.replace(/^\/+/, "")}`).then(async (y) => y.ok ? y.text() : null).catch(() => null), w.set(S, v)), v;
    },
    async loadFont(S) {
      const v = await n(S.url);
      if (!v.ok) throw new Error(`字体 HTTP ${v.status}`);
      return v.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: p };
}
function uh(e, t = fetch) {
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
function zc(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const ga = /* @__PURE__ */ new Set();
async function dh(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (ga.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), ga.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Hc(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (s) => ({ font: s, ok: await dh(s, t) })));
  return !!n && r.every(({ font: s, ok: a }) => a || s.family !== n);
}
function fh() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const hh = 5e3, mh = 360;
function Uc() {
  try {
    const e = ia.fetchProtected;
    return {
      apiPrefix: ia.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? ds(t) : t, n))
    };
  } catch {
    return null;
  }
}
function ph(e, t) {
  const [n, r] = N({ status: "idle" }), [o, s] = N(0), a = A(fh()).current, i = A(Uc()).current;
  D(() => {
    if (!a && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (a) {
        const b = await sh(a);
        d = b ? uh(b) : null;
      } else {
        const b = await Ao(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!b.source) {
          if (u) {
            const w = ih.has(b.reason || "");
            r((p) => p.status === "generating" || w ? { status: "generating" } : { status: "unavailable", reason: b.reason || "not_kept", generate: b.generate });
          }
          return;
        }
        d = b.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, h = await Hc(f.fonts, (b) => f.loadFont(b));
      if (u) {
        if (!h) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: zc(f.fonts) });
      }
    })().catch((d) => {
      console.warn("[render-layout] 版面没读到：", d), u && r({ status: "unavailable", reason: "failed", generate: null });
    }), () => {
      u = !1;
    };
  }, [a, t, e, i, o]);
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
      if (u += 1, u > mh) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      Ao(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), s((h) => h + 1));
      }).catch(() => {
      });
    }, hh);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const gh = 3e3, yh = ["erase", "tables"];
function bh(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function wh(e) {
  return !!(e && e.fonts.length && yh.every((t) => e.features.has(t)));
}
async function vh(e, { signal: t, waitMs: n = gh } = {}) {
  const r = Uc();
  if (!e || !r || bh()) return null;
  const o = (async () => {
    const c = (await Ao(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !wh(c) || t != null && t.aborted ? null : await Hc(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: zc(c.fonts) } : null;
  })().catch((i) => (console.warn("[translated-layout] 版面没要到，译文栏照旧用译文 PDF：", i), null));
  let s;
  const a = new Promise((i) => {
    s = setTimeout(() => i(null), n);
  });
  try {
    return await Promise.race([o, a]);
  } finally {
    clearTimeout(s);
  }
}
const Vn = {
  regions: null,
  metadata: null
};
function kh(e) {
  const {
    sessionJobId: t,
    jobId: n,
    routeDocumentId: r,
    documentJobId: o,
    rejectedDocumentJobId: s,
    sourceOnly: a,
    locationKey: i,
    sessionIdentity: c,
    committedSource: l,
    applyIdentityEvent: u,
    publishPayload: d,
    clearPayload: f,
    switchSessionMode: h,
    jobRefreshRevision: b,
    sessionEpochRef: w,
    closingRef: p,
    activeLoadAbortRef: S
  } = e, [v, y] = N(""), [g, k] = N(""), [x, T] = N(null), [I, P] = N(null), [M, E] = N(null), [R, $] = N(!1), [F, O] = N(""), [H, G] = N([]), [V, Z] = N(!1), [ee, oe] = N(() => ({
    source: null,
    translated: null
  })), [Q, ve] = N(
    Vn
  ), [be, fe] = N({
    loading: !0,
    percent: 4,
    text: gt.boot,
    stage: "progress",
    failed: !1
  });
  return D(() => {
    const se = new AbortController(), Pe = w.current.value, pe = Qf({
      sessionEpochRef: w,
      closingRef: p,
      abort: se,
      sessionEpoch: Pe
    });
    S.current = se;
    const ge = Ye();
    if (p.current)
      return se.abort(), () => {
        S.current === se && (S.current = null);
      };
    let Se = !1;
    function U(J, ae) {
      pe.markFailed(), Z(!0), fe({
        loading: !1,
        percent: 100,
        text: J,
        stage: "failed",
        failed: !0
      }), Ro({ percent: 100, text: ae, stage: "failed" });
    }
    function z() {
      $(!0), Se || Z(!0), fe({
        loading: !1,
        percent: 100,
        text: gt.ready,
        stage: "ready",
        failed: !1
      }), Ro({ percent: 100, text: gt.ready, stage: "ready" });
    }
    function C() {
      return l != null && l.documentId ? fa(
        l.documentId,
        l.revision
      ) : vf() ? kf : ge.resolveResourceUrl(To(r));
    }
    async function K() {
      var te;
      let J = { activeJobId: "", activeVersionId: "" };
      try {
        const le = await ((te = ge.fetchDocument) == null ? void 0 : te.call(ge, r));
        le && (J = Vf(le));
      } catch {
      }
      const ae = Xf({
        link: J,
        rejectedDocumentJobId: s,
        hasCommittedSource: !!l
      });
      if (ae.kind === "follow-active-job") {
        if (pe.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: ae.jobId
        }), ae.activeVersionId ? (l || u({
          type: "committed-source",
          documentId: r,
          revision: ae.activeVersionId,
          sessionIdentity: c
        }), h("source")) : h("compare");
        return;
      }
      if (ae.kind === "open-committed-source") {
        if (pe.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: ae.revision,
          sessionIdentity: c
        }), h("source");
        return;
      }
      const re = C();
      if (pe.isInactive()) return;
      y(re), k(""), O(""), f(c);
      const W = await Io({
        url: re,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: pe,
        setBoot: fe
      });
      if (!pe.isInactive()) {
        if (!W) {
          U("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        T(W), z();
      }
    }
    async function ce() {
      var Qe;
      const J = !l, ae = !!(J && ge.loadSessionSnapshot && ge.loadReaderOptionalArtifacts), re = ae ? ge.loadReaderOptionalArtifacts(t) : null, W = await ((Qe = ge.loadSessionSnapshot) == null ? void 0 : Qe.call(ge, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: J && !ae
      })), te = W ? {
        jobPayload: W.sourcePayload,
        manifestPayload: W.manifestPayload,
        readerMetadata: W.readerMetadata,
        regionsPayload: W.regions,
        readerErrors: W.readerErrors
      } : await ge.loadReaderPayload(t, {
        includeOptionalArtifacts: J
      });
      if (pe.isInactive()) return;
      let le = null;
      if (n && !r)
        if (W && W.linkedDocument !== void 0)
          le = W.linkedDocument;
        else {
          try {
            le = await ge.fetchDocumentByJobId(ca, t);
          } catch {
          }
          if (pe.isInactive()) return;
        }
      const de = Uf(te.jobPayload) || `${(le == null ? void 0 : le.document_id) || ""}`.trim();
      de && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: de
      });
      const ie = Yf({
        payloadDocumentId: de,
        linkedActiveJobId: `${(le == null ? void 0 : le.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(le == null ? void 0 : le.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (ie.kind === "restore-committed-source") {
        if (pe.isInactive()) return;
        u({
          type: "committed-source",
          documentId: ie.documentId,
          revision: ie.revision,
          sessionIdentity: c
        }), h("source");
        return;
      }
      const we = ge.resolveReaderSourcePdf(te.manifestPayload), Ne = ge.resolveReaderTranslatedPdfUrl(te.jobPayload, te.manifestPayload), Ee = typeof we == "string" ? we : ge.resolveReaderArtifactUrl(we), Fe = r || de, xe = l != null && l.documentId ? fa(
        l.documentId,
        l.revision
      ) : Ee || (Fe ? ge.resolveResourceUrl(To(Fe)) : ""), Ze = l ? "" : Ne || "";
      y(xe || ""), k(Ze), O(jf(te.jobPayload, t)), d({
        jobPayload: te.jobPayload || null,
        manifestPayload: te.manifestPayload || null,
        sessionIdentity: c
      });
      let ot = null;
      const st = () => (ot = Ze ? vh(t, { signal: pe.signal }) : Promise.resolve(null), eh({
        sourceFinal: xe || "",
        translatedFinal: ot.then((ye) => ye ? "" : Ze),
        fence: pe,
        setBoot: fe
      })), pt = !!(xe || Ze), Be = re && pt ? st() : null;
      Be == null || Be.catch(() => {
      });
      const Ke = (ye) => {
        pe.isInactive() || (G(l ? [] : pc(ye.regionsPayload)), oe(l ? { source: null, translated: null } : Ed(ye.readerMetadata)), ve(l ? Vn : ye.readerErrors ?? Vn), Z(!0));
      };
      if (re ? (Se = !0, re.then(Ke)) : Ke(te), !pt) {
        U(gt.failed, gt.failed);
        return;
      }
      const Ve = await (Be ?? st());
      if (Ve.status !== "inactive") {
        if (Ve.status === "incomplete") {
          U("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        T(Ve.sourceBytes), P(Ve.translatedBytes), E(await ot ?? null), z();
      }
    }
    async function ue() {
      $(!1), T(null), P(null), E(null), G([]), Z(!1), oe({ source: null, translated: null }), ve(Vn), vr(fe, 8, gt.metadata, "metadata");
      try {
        if (a) {
          await K();
          return;
        }
        if (!t) {
          U(gt.failed, gt.failed);
          return;
        }
        await ce();
      } catch (J) {
        if (pe.isClosedOrStale() || (J == null ? void 0 : J.name) === "AbortError") return;
        pe.markFailed();
        const ae = Number(J == null ? void 0 : J.status), re = `${(J == null ? void 0 : J.reason) || ""}`, W = Zf({ status: ae, reason: re, sessionJobId: t });
        if (W && (await nh({
          apiPrefix: ca,
          documentId: W,
          expiredJobId: t
        }) || pe.isClosedOrStale()))
          return;
        if (Jf({
          status: ae,
          reason: re,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), h("source");
          return;
        }
        const te = J instanceof Error ? J.message : gt.failed;
        U(te, te);
      }
    }
    return ue(), () => {
      se.abort(), S.current === se && (S.current = null);
    };
  }, [t, r, o, s, a, i, l, b, n, c, u, d, f, h]), {
    sourceUrl: v,
    translatedUrl: g,
    sourceFile: x,
    translatedFile: I,
    translatedLayout: M,
    assetsReady: R,
    title: F,
    regions: H,
    regionsSettled: V,
    readerMetadata: ee,
    readerErrors: Q,
    boot: be
  };
}
function Sh() {
  const e = A(!1), t = A(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: s } = zf(), a = A({ identity: "", value: 0 });
  a.current.identity !== s && (a.current = {
    identity: s,
    value: a.current.value + 1
  }, e.current = !1);
  const i = A(s), c = A(""), l = A(""), u = A(() => {
  }), d = _(() => u.current(), []), f = Hf({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: s,
    sessionIdentityRef: i,
    documentIdRef: c,
    sessionJobIdRef: l,
    switchToSourceMode: d
  }), {
    sessionJobId: h,
    documentId: b,
    sourceOnly: w,
    sourceViewOnly: p
  } = f, { mode: S, setMode: v, switchSessionMode: y } = Kf(p);
  u.current = () => {
    y("source");
  }, i.current = s, c.current = b, l.current = h;
  const g = Wf({
    sessionJobId: h,
    sessionIdentity: s,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: a,
    closingRef: e
  }), {
    scopedJobPayload: k,
    scopedManifestPayload: x,
    jobStatus: T,
    jobTerminal: I,
    jobRefreshRevision: P,
    refreshJobArtifacts: M,
    refreshJobStatus: E
  } = g, R = kh({
    sessionJobId: h,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: w,
    locationKey: n,
    sessionIdentity: s,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: g.publishPayload,
    clearPayload: g.clearPayload,
    switchSessionMode: y,
    jobRefreshRevision: P,
    sessionEpochRef: a,
    closingRef: e,
    activeLoadAbortRef: t
  }), $ = _(() => {
    var O;
    e.current = !0, (O = t.current) == null || O.abort();
  }, []), F = j(
    () => ({
      fetchProtected: Ye().fetchProtected,
      jobId: h,
      jobPayload: k,
      manifestPayload: x,
      sourceUrl: R.sourceUrl,
      translatedUrl: R.translatedUrl,
      sourceOnly: p
    }),
    [h, k, x, R.sourceUrl, R.translatedUrl, p]
  );
  return {
    jobId: h,
    jobStatus: T,
    workflow: `${(k == null ? void 0 : k.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: I,
    documentId: b,
    sessionIdentity: s,
    sourceOnly: w,
    mode: S,
    setMode: v,
    sourceUrl: R.sourceUrl,
    translatedUrl: R.translatedUrl,
    sourceFile: R.sourceFile,
    translatedFile: R.translatedFile,
    translatedLayout: R.translatedLayout,
    assetsReady: R.assetsReady,
    boot: R.boot,
    title: R.title,
    regions: R.regions,
    regionsSettled: R.regionsSettled,
    readerMetadata: R.readerMetadata,
    readerErrors: R.readerErrors,
    download: F,
    refreshJobArtifacts: M,
    refreshJobStatus: E,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: $
  };
}
const Th = 160, Eh = 8, xh = 0;
function Mh() {
  const e = A(null), [t, n] = N(null), [r, o] = N(xh), s = _((a) => {
    e.current = a, n(a);
  }, []);
  return D(() => {
    const a = t;
    if (!a || typeof ResizeObserver > "u")
      return;
    const i = (l) => {
      !Number.isFinite(l) || l < Th || o((u) => Math.abs(u - l) < Eh ? u : l);
    }, c = new ResizeObserver((l) => {
      var u, d;
      i(((d = (u = l[0]) == null ? void 0 : u.contentRect) == null ? void 0 : d.width) ?? a.clientWidth);
    });
    return c.observe(a), i(a.clientWidth), () => c.disconnect();
  }, [t]), {
    shellRef: e,
    shellEl: t,
    shellWidth: r,
    bindShell: s
  };
}
function Rh(e) {
  const { mode: t, sourceOnly: n, assetsReady: r, hasSource: o, hasTranslated: s } = e, a = r && o, i = r && s && !n, c = t === "source" || t === "compare", l = !n && (t === "translated" || t === "compare");
  return {
    mountSource: a,
    mountTranslated: i,
    showSource: c,
    showTranslated: l,
    compareMode: t === "compare" && c && l && a && i,
    primaryPane: t === "translated" ? "translated" : "source"
  };
}
const Jr = { source: 0, translated: 0 };
function Ph(e, t) {
  const {
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    sourceUrl: s,
    translatedUrl: a,
    sourceFile: i,
    translatedFile: c
  } = e, l = `${(t == null ? void 0 : t.identityKey) || ""}\0${s}\0${a}`, u = A(l);
  u.current = l;
  const [d, f] = N(() => ({
    identity: l,
    pages: Jr
  })), [h, b] = N(() => ({ identity: l, tick: 0 })), w = d.identity === l ? d.pages : Jr, p = h.identity === l ? h.tick : 0, S = Rh({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!s,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: v } = S, y = _((E, R) => {
    u.current === l && f(($) => {
      const F = $.identity === l ? $.pages : Jr;
      return F[R] === E && $.identity === l ? $ : {
        identity: l,
        pages: { ...F, [R]: E }
      };
    });
  }, [l]), g = A(null), k = _(() => {
    g.current && clearTimeout(g.current);
    const E = l;
    g.current = setTimeout(() => {
      g.current = null, u.current === E && b((R) => ({
        identity: E,
        tick: R.identity === E ? R.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  D(() => (g.current && (clearTimeout(g.current), g.current = null), f((E) => E.identity === l && E.pages.source === 0 && E.pages.translated === 0 ? E : { identity: l, pages: { source: 0, translated: 0 } }), b((E) => E.identity === l && E.tick === 0 ? E : { identity: l, tick: 0 }), () => {
    g.current && (clearTimeout(g.current), g.current = null);
  }), [l]);
  const x = j(
    () => Math.max(w.source, w.translated),
    [w]
  ), T = v === "translated" ? w.translated : w.source || w.translated, I = t == null ? void 0 : t.userZoom, P = t == null ? void 0 : t.shellWidth, M = `${l}-${p}-${I}-${n}-${w.source}-${w.translated}-${P}`;
  return {
    ...S,
    numPagesByPane: w,
    hudNumPages: x,
    primaryNumPages: T,
    metricsTick: p,
    onNumPages: y,
    onMetrics: k,
    rowSyncRevision: M
  };
}
const _e = "data-reader-page", Le = "data-reader-pane", _r = "data-natural-height", jc = "reader-react-root", ms = "reader-react-grid", Wc = "reader-react-scroll-shell", mt = "reader-react-pdf-pane", qc = "reader-react-pdf-page", kr = "reader-react-pdf-page-placeholder", ps = "reader-react-pdf-page-slot";
function $t(e, t) {
  const n = e != null ? `[${_e}="${e}"]` : `[${_e}]`;
  return t ? `${n}[${Le}="${t}"]` : n;
}
function Lr() {
  return `.${ps}[${_e}]`;
}
function Cr(e) {
  return Number(e.getAttribute(_e));
}
const Kc = 0.25, Sr = 1, Ih = 0.05, Wn = 0.5, Ah = 16, Nh = 8, Vc = Ah + Nh, _h = 720;
function nn() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Xc(e) {
  return Number.isFinite(e) && e < _h;
}
function en(e, t = Number.POSITIVE_INFINITY) {
  return Xc(t) && (e === "source" || e === "translated") ? Sr : Wn;
}
function kt(e) {
  return Number.isFinite(e) ? Math.min(Sr, Math.max(Kc, e)) : Wn;
}
function Ln(e, t) {
  const n = kt(Number(e) + t * Ih);
  return Math.round(n * 100) / 100;
}
function Lh(e) {
  return Math.round(kt(e) * 100);
}
function Yc(e) {
  const n = (Number(e) || 0) - Vc;
  return Math.max(160, Math.floor(n));
}
function Ch(e, t = Wn) {
  const n = kt(t);
  return Yc((Number(e) || 0) * n);
}
function $h(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${Le}]`)
  ).map((a) => ({
    pane: a,
    cx: a.scrollLeft + a.clientWidth / 2,
    hadOverflow: a.scrollWidth > a.clientWidth + 1
  })), s = () => {
    e.scrollLeft = Math.max(0, n * t - e.clientWidth / 2), e.scrollTop = Math.max(0, r * t - e.clientHeight / 2);
    for (const { pane: a, cx: i, hadOverflow: c } of o) {
      const l = Math.max(0, a.scrollWidth - a.clientWidth);
      if (l <= 0) {
        a.scrollLeft = 0;
        continue;
      }
      c ? a.scrollLeft = Math.min(
        l,
        Math.max(0, i * t - a.clientWidth / 2)
      ) : a.scrollLeft = l / 2;
    }
  };
  requestAnimationFrame(() => {
    requestAnimationFrame(s);
  });
}
const Oh = 8;
function Dh(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Oh ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Jc = 200, gs = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], ya = "wove";
function Fh(e) {
  var t;
  return (t = gs.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const Bh = 960;
function zh(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function Hh(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < Bh ? "off" : e;
}
function Sn(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Uh(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function ba(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), s = Uh(Sn(e, n) + t, n);
  return Math.min(o, Math.max(1, s));
}
const jh = [
  "markdown",
  "annotations",
  "whiteboard"
], Wh = jh;
function Gc(e) {
  return Wh.includes(e);
}
const qh = "retainpdf:reader:view:v1:", wa = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), Kh = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function Zc() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function No(e) {
  return `${e || ""}`.trim();
}
function Vh({
  documentId: e,
  jobId: t
}) {
  const n = No(e);
  if (n) return `document:${n}`;
  const r = No(t);
  return r ? `job:${r}` : "";
}
function Qc(e) {
  const t = No(e);
  return t ? `${qh}${t}` : "";
}
function Xh(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function Yh(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!wa.has(t) || !wa.has(n) || t === n))
    return { left: t, right: n };
}
function Jh(e) {
  return e === null ? null : Gc(e) ? e : void 0;
}
function Gh(e) {
  return Kh.has(e) ? e : void 0;
}
function el(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = Xh(t.anchor), r = Number(t.zoom), o = Gh(t.mode), s = zh(t.spread), a = Fh(t.bookPaper), i = Yh(t.splitLayout), c = Jh(t.assistantPanel);
  return {
    schema: "retainpdf_reader_view_v1",
    ...n ? { anchor: n } : {},
    ...Number.isFinite(r) ? { zoom: Math.max(0.25, Math.min(1, r)) } : {},
    ...o !== void 0 ? { mode: o } : {},
    ...s !== void 0 ? { spread: s } : {},
    ...t.book === !0 ? { book: !0 } : {},
    ...a ? { bookPaper: a } : {},
    ...i !== void 0 ? { splitLayout: i } : {},
    ...c !== void 0 ? { assistantPanel: c } : {},
    updatedAt: Number.isFinite(Number(t.updatedAt)) ? Number(t.updatedAt) : 0
  };
}
function We(e, t = Zc()) {
  const n = Qc(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? el(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Ot(e, t, n = Zc()) {
  const r = Qc(e);
  if (!r || !n) return null;
  const o = We(e, n), s = el({
    schema: "retainpdf_reader_view_v1",
    ...o || {},
    ...t,
    updatedAt: Date.now()
  });
  if (!s) return null;
  try {
    return n.setItem(r, JSON.stringify(s)), s;
  } catch {
    return null;
  }
}
function Zh(e, t, n = "") {
  var f;
  const [r, o] = N(() => {
    var h;
    return ((h = We(n)) == null ? void 0 : h.zoom) ?? en(e, nn());
  }), s = A(r), a = A(n);
  s.current = r;
  const i = A(1), c = A(((f = We(n)) == null ? void 0 : f.zoom) !== void 0);
  D(() => {
    var w;
    if (a.current === n) return;
    a.current = n;
    const h = (w = We(n)) == null ? void 0 : w.zoom;
    c.current = h !== void 0;
    const b = h ?? en(e, nn());
    i.current = 1, s.current = b, o(b);
  }, [e, n]), D(() => {
    if (c.current) return;
    const h = en(e, nn()), b = s.current;
    Math.abs(h - b) < 5e-4 || (i.current = 1, s.current = h, o(h));
  }, [e]);
  const l = _((h, b) => {
    const w = kt(h), p = s.current;
    Math.abs(w - p) < 5e-4 || (i.current = (b == null ? void 0 : b.keepScroll) === !1 ? 1 : w / (p || 1), s.current = w, c.current = !0, Ot(a.current, { zoom: w }), o(w));
  }, []), u = _((h) => {
    l(Ln(s.current, h));
  }, [l]), d = _((h) => {
    l(en(h));
  }, [l]);
  return Ie(() => {
    const h = i.current;
    Math.abs(h - 1) < 1e-3 || (i.current = 1, $h(t == null ? void 0 : t.current, h));
  }, [r, t]), { userZoom: r, onZoomChange: l, stepZoom: u, resetZoom: d };
}
function Qh(e, t) {
  const [n, r] = N(() => {
    var u;
    return ((u = We(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = A(n === "off" ? "cover" : n), s = A(e), a = A(n);
  a.current = n;
  const i = A(t);
  i.current = t, D(() => {
    var d;
    if (s.current === e) return;
    s.current = e;
    const u = ((d = We(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const c = _((u) => {
    var d;
    u !== a.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), a.current = u, Ot(s.current, { spread: u }), r(u));
  }, []), l = _(() => {
    c(a.current === "off" ? o.current : "off");
  }, [c]);
  return { spread: n, setSpread: c, toggleSpread: l };
}
const em = 160, tm = 3e-3, va = 50, nm = 16, rm = 800;
function om(e, t = 0) {
  const n = t === 1 ? nm : t === 2 ? rm : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-va, Math.min(va, r));
  return Math.exp(-o * tm);
}
function sm(e, t, n = 0) {
  return kt(e * om(t, n));
}
function am(e) {
  return Math.round(kt(e) * 100) / 100;
}
function im(e, t, n) {
  const r = kt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return kt(t) / r;
  const s = (o + Vc) / r;
  return Yc(s * kt(t)) / o;
}
function cm(e) {
  return Array.from(e.querySelectorAll(Lr()));
}
function lm(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function um(e, t, n) {
  let r = null;
  for (const a of cm(e)) {
    const i = a.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = lm(i, t, n);
    if ((!r || c < r.distance) && (r = { el: a, rect: i, distance: c }), c === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: s } = r;
  return {
    page: o.getAttribute(_e) || "",
    pane: o.getAttribute(Le) || "",
    fracX: (t - s.left) / s.width,
    fracY: (n - s.top) / s.height,
    clientX: t,
    clientY: n,
    pageWidth: s.width
  };
}
function dm(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function tl(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${Lr()}[${_e}="${t.page}"][${Le}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, s = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(s) >= 0.5 && (dm(n, e).scrollLeft += s);
}
function fm(e, t, n, r) {
  const o = e.querySelector(`.${ms}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const s = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - s.left}px ${r - s.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function gn(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const hm = 600, mm = 1e3;
function pm(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const s = new r.ResizeObserver(() => {
    o || tl(e, t);
  });
  s.observe(n);
  const a = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, a, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), mm);
  function l() {
    if (!o) {
      o = !0, s.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, a, { capture: !0 });
    }
  }
  return l;
}
function gm(e, t, n) {
  const r = A(t);
  r.current = t;
  const o = A(n);
  o.current = n;
  const s = A(null), a = A(null), i = A(null);
  D(() => {
    if (!e) return;
    const c = () => {
      const u = s.current;
      if (s.current = null, !u) return;
      const d = am(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        gn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        a.current === f && (a.current = null, gn(f.grid));
      }, hm), a.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var h, b;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = s.current;
      if (!d) {
        (h = i.current) == null || h.call(i), i.current = null;
        const w = a.current;
        w && (w.fallback && clearTimeout(w.fallback), a.current = null, gn(w.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: um(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, s.current = d;
      }
      d.target = sm(d.target, u.deltaY, u.deltaMode);
      const f = im(d.start, d.target, ((b = d.anchor) == null ? void 0 : b.pageWidth) ?? 0);
      d.grid = fm(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, em);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = s.current;
      s.current = null, u != null && u.timer && clearTimeout(u.timer), gn((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Ie(() => {
    var l;
    const c = a.current;
    c && (a.current = null, c.fallback && clearTimeout(c.fallback), gn(c.grid), !(!e || !c.anchor) && (tl(e, c.anchor), (l = i.current) == null || l.call(i), i.current = pm(e, c.anchor)));
  }, [t, e]);
}
function ym(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = A(t), s = A(n), a = A(r);
  return o.current = t, s.current = n, a.current = r, { setModeKeepingPage: _((c) => {
    c !== o.current && (a.current(), s.current(c));
  }, []) };
}
const ys = 56;
function nl(e, t = ys) {
  return e.getBoundingClientRect().top + t;
}
function rl(e, t) {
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
  const o = Cr(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const s = n.getBoundingClientRect(), a = s.height > 0 ? s.height : 1, i = Math.min(1, Math.max(0, (t - s.top) / a));
  return { el: n, page: o, fraction: i };
}
function rn(e, t, n = ys) {
  if (!e)
    return null;
  const r = $t(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const a = nl(e, n), i = rl(o, a);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Dt(e, t, n = "auto", r, o = ys) {
  if (!e || !t)
    return !1;
  const s = Math.max(1, Math.floor(Number(t.page) || 1)), a = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector($t(s, r))), i || (i = e.querySelector($t(s))), !i)
    return !1;
  const c = e.getBoundingClientRect(), l = i.getBoundingClientRect();
  if (c.height <= 0 || l.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = l.height > 0 ? l.height : i.offsetHeight, d = e.scrollTop + (l.top - c.top), f = Math.max(0, d + a * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function bm(e, t, n = "smooth", r) {
  return Dt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function _o(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let s = !1, a = !1;
  const i = [], c = () => {
    var u;
    if (s) return;
    Dt(
      e(),
      t,
      r,
      n == null ? void 0 : n.pane
    ) && !a && (a = !0, (u = n == null ? void 0 : n.onDone) == null || u.call(n));
  };
  for (const l of o)
    l <= 0 ? requestAnimationFrame(() => {
      requestAnimationFrame(c);
    }) : i.push(setTimeout(c, l));
  return () => {
    s = !0;
    for (const l of i)
      clearTimeout(l);
  };
}
function wm(e, t, n) {
  return _o(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function ol(e, t) {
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
function vm(e, t, n = !0, r = "", o) {
  const [s, a] = N(1);
  return D(() => {
    if (!n || t <= 0) {
      a(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let c = !1, l = null, u = 0;
    const d = $t(void 0, o), f = () => {
      if (c) return;
      const w = Array.from(i.querySelectorAll(d));
      if (!w.length)
        return;
      const p = nl(i), S = rl(w, p);
      S && a(S.page);
    }, h = () => {
      c || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, b = () => {
      if (c) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        l = setTimeout(b, 120);
        return;
      }
      f(), i.addEventListener("scroll", h, { passive: !0 });
    };
    return b(), () => {
      c = !0, l && clearTimeout(l), u && cancelAnimationFrame(u), i.removeEventListener("scroll", h);
    };
  }, [e, t, n, r, o]), s;
}
const km = `canvas, .react-pdf__Page, .${qc}, .${kr}`, ka = /* @__PURE__ */ new WeakMap();
function Sm(e) {
  const t = Number(e.getAttribute(_r));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = ka.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(km), ka.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function Tm(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function Em(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(Lr()).forEach((r) => {
    const o = Cr(r);
    if (!Number.isFinite(o) || o < 1) return;
    const s = Sm(r);
    if (s <= 0) return;
    const a = t.get(o) || { height: 0, count: 0 };
    a.height = Math.max(a.height, s), a.count += 1, t.set(o, a);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function xm(e, t, n = "", r) {
  const [o, s] = N(() => /* @__PURE__ */ new Map()), a = A(o), i = A(r);
  return i.current = r, Ie(() => {
    if (!t) {
      a.current.size !== 0 && (a.current = /* @__PURE__ */ new Map(), s(a.current));
      return;
    }
    let c = !1, l = 0, u = !1, d = !1;
    const f = () => {
      var k;
      if (c) return;
      const y = e.current;
      if (!y) return;
      const g = Em(y);
      Tm(a.current, g) || (a.current = g, s(g)), u && !d && (d = !0, (k = i.current) == null || k.call(i));
    }, h = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    h();
    const b = window.setTimeout(h, 100), w = window.setTimeout(() => {
      u = !0, h();
    }, 300), p = window.setTimeout(h, 700), S = e.current;
    let v = null;
    return S && typeof ResizeObserver < "u" && (v = new ResizeObserver(() => h()), v.observe(S)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(b), window.clearTimeout(w), window.clearTimeout(p), v == null || v.disconnect();
    };
  }, [e, t, n]), o;
}
const Mm = [0, 48, 140, 320, 560], Rm = 700, Pm = [80, 200, 400], Im = 500, Am = 50, Nm = /* @__PURE__ */ new Set([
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
]), _m = 180, Sa = [0, 48, 140, 320, 700, 1200];
function Lm(e, t) {
  var R;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: s = "",
    restoreReady: a = !0
  } = t, i = A(
    ((R = We(s)) == null ? void 0 : R.anchor) || { page: 1, fraction: 0 }
  ), c = A(null), l = A(!1), u = A(r), d = A(null), f = A(null), h = A(null), b = A(null), w = A(s), p = A(""), S = A(n);
  S.current = n;
  const v = _(() => {
    var $;
    ($ = d.current) == null || $.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), y = _(() => {
    !l.current && c.current == null || (v(), h.current != null && (clearTimeout(h.current), h.current = null), c.current = null, l.current = !1);
  }, [v]), g = _(($ = !1) => {
    b.current != null && (clearTimeout(b.current), b.current = null);
    const F = () => {
      b.current = null, Ot(w.current, {
        anchor: at(i.current)
      });
    };
    $ ? F() : b.current = setTimeout(F, _m);
  }, []), k = _(($) => {
    i.current = at($), c.current = null, h.current != null && clearTimeout(h.current), h.current = setTimeout(() => {
      h.current = null, l.current = !1;
    }, Am);
  }, []);
  D(() => {
    if (!o)
      return;
    let $ = !1, F = null, O = null, H = null;
    const G = () => {
      if ($) return;
      const V = e.current;
      if (!V) {
        H = setTimeout(G, 50);
        return;
      }
      F = V, O = () => {
        if (l.current)
          return;
        const Z = rn(F, S.current);
        Z && (i.current = Z, g());
      }, F.addEventListener("scroll", O, { passive: !0 }), l.current || O();
    };
    return G(), () => {
      $ = !0, H != null && clearTimeout(H), F && O && F.removeEventListener("scroll", O);
    };
  }, [o, r, n, e, g]), D(() => {
    if (!o) return;
    const $ = e.current;
    if (!$) return;
    const F = (O) => {
      O.metaKey || O.ctrlKey || O.altKey || Nm.has(O.key) && y();
    };
    return $.addEventListener("wheel", y, { passive: !0 }), $.addEventListener("touchmove", y, { passive: !0 }), window.addEventListener("keydown", F), () => {
      $.removeEventListener("wheel", y), $.removeEventListener("touchmove", y), window.removeEventListener("keydown", F);
    };
  }, [o, e, y]), Ie(() => {
    var F;
    if (w.current === s) return;
    g(!0), v(), h.current != null && (clearTimeout(h.current), h.current = null), w.current = s, p.current = "";
    const $ = (F = We(s)) == null ? void 0 : F.anchor;
    i.current = $ ? at($) : { page: 1, fraction: 0 }, c.current = null, l.current = !!s, u.current = r;
  }, [s, r, g, v]), D(() => {
    var F;
    if (!o || !a || !s || p.current === s) return;
    p.current = s;
    const $ = at(
      ((F = We(s)) == null ? void 0 : F.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = $, c.current = $, l.current = !0, v(), d.current = _o(
      () => e.current,
      $,
      {
        behavior: "auto",
        pane: S.current,
        delaysMs: Sa,
        onDone: () => k($)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k($);
    }, Math.max(...Sa) + 160), () => v();
  }, [o, a, s, e, k, v]), D(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, v();
      return;
    }
    const $ = c.current ? at(c.current) : at(i.current);
    return l.current = !0, c.current = $, i.current = $, v(), d.current = _o(
      () => e.current,
      $,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Mm,
        onDone: () => k($)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k($);
    }, Rm), () => {
      v();
    };
  }, [r, o, n, e, k, v]), D(() => () => {
    v(), h.current != null && (clearTimeout(h.current), h.current = null), g(!0);
  }, [v, g]);
  const x = _(() => {
    const $ = rn(
      e.current,
      S.current
    );
    return at($ || i.current);
  }, [e]), T = _(() => {
    l.current = !0;
    const $ = rn(
      e.current,
      S.current
    ), F = at($ ?? i.current);
    return i.current = F, c.current = F, g(), F;
  }, [e, g]), I = _(($, F, O) => {
    const H = O || S.current, G = ol($, F || 1), V = { page: G, fraction: 0 };
    i.current = V, l.current = !0, c.current = V, g(), v(), bm(e.current, G, "smooth", H), d.current = wm(
      () => e.current,
      G,
      {
        behavior: "auto",
        pane: H,
        delaysMs: Pm,
        onDone: () => k(V)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(V);
    }, Im);
  }, [e, k, v, g]), P = _(() => at(i.current), []), M = _(() => l.current, []), E = _(() => {
    if (!l.current || !c.current)
      return;
    const $ = at(c.current);
    Dt(
      e.current,
      $,
      "auto",
      S.current
    );
  }, [e]);
  return {
    lockFromShell: x,
    beginModeSwitch: T,
    goToPage: I,
    getAnchor: P,
    isRestoring: M,
    repinIfRestoring: E
  };
}
function Cm(e, t) {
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
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), s = `j:${r}:d:${o}`;
  return t == null ? `${s}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${s}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const $m = [0, 80, 200, 400, 800], Om = 120, Dm = 400;
function Fm(e, t, n) {
  const { enabled: r, numPages: o, goToPage: s, resolveBlockPage: a, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = A(s);
  d.current = s;
  const f = A(a);
  f.current = a;
  const h = A(i);
  h.current = i;
  const b = A(n);
  b.current = n, D(() => {
    var g, k;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const w = Tf(), p = Cm(w, f.current);
    if (p == null && (w != null && w.blockId) && !u) return;
    const S = sl(w, p, { jobId: c, documentId: l });
    if (t.current === S)
      return;
    if (p == null) {
      t.current = S, (g = b.current) == null || g.call(b);
      return;
    }
    t.current = S, w && ((k = h.current) == null || k.call(h, w, p));
    const v = [];
    let y = 0;
    for (const x of $m)
      y = Math.max(y, x), v.push(
        setTimeout(() => {
          d.current(p);
        }, x)
      );
    return v.push(
      setTimeout(() => {
        var x;
        (x = b.current) == null || x.call(b);
      }, y + Om)
    ), () => {
      for (const x of v) clearTimeout(x);
    };
  }, [r, o, c, l, t, u]);
}
function Bm(e) {
  var s;
  const t = globalThis.window;
  if (!t || typeof ((s = t.history) == null ? void 0 : s.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function zm(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: s,
    syncDebounceMs: a = Dm,
    jobId: i,
    documentId: c,
    applyReaderSearch: l
  } = e, u = A(s);
  u.current = s;
  const d = A(l);
  d.current = l;
  const f = A(0);
  D(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const h = setTimeout(() => {
      var S;
      const b = ((S = globalThis.location) == null ? void 0 : S.search) || "", w = Td(b, o, u.current);
      if (f.current = o, w === null) return;
      const p = `${new URLSearchParams(w).get("block_id") || ""}`.trim();
      t.current = sl(
        { blockId: p },
        o,
        { jobId: i, documentId: c }
      ), (d.current || Bm)(w);
    }, a);
    return () => clearTimeout(h);
  }, [
    n,
    r,
    o,
    a,
    i,
    c,
    t
  ]);
}
function Hm(e) {
  const t = A(""), [n, r] = N(!1), o = _(() => r(!0), []), s = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  Fm(s, t, o), zm(e, t, n);
}
const yn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Um(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function Ta(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function al(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = Ta(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = Ta(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function jm(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = al(r, t, n);
  if (o === "retry") return e;
  if (o === "ignore")
    return { ...e, lastSeq: t.seq, connection: "live", error: "" };
  const s = new Map(n.items.map((c) => [c.item_id, c])), a = new Map((r == null ? void 0 : r.changedAtSeqById) || []);
  for (const c of t.changed_item_ids)
    s.has(c) && a.set(c, t.seq);
  const i = new Map(e.pagesByPage);
  return i.set(t.page_idx, {
    attempt: n.attempt,
    generation: n.generation,
    pageHash: n.page_hash,
    itemsById: s,
    changedAtSeqById: a,
    lastEventSeq: t.seq
  }), {
    ...e,
    pagesByPage: i,
    lastSeq: t.seq,
    connection: "live",
    error: ""
  };
}
function Wm(e) {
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
function qm(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function Km(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Vm(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function Xm(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Ea = [250, 500, 1e3, 2e3, 4e3], Gr = [80, 160, 320, 640, 1e3, 1500], xa = [250, 500, 1e3, 2e3, 4e3, 5e3];
function Lo(e, t) {
  return new Promise((n, r) => {
    if (t.aborted) {
      r(new DOMException("Aborted", "AbortError"));
      return;
    }
    const o = () => {
      clearTimeout(s), r(new DOMException("Aborted", "AbortError"));
    }, s = setTimeout(() => {
      t.removeEventListener("abort", o), n();
    }, e);
    t.addEventListener("abort", o, { once: !0 });
  });
}
function bs(e) {
  return Ad(e) ? `${e.code || ""}`.trim() : "";
}
function Xn(e, t) {
  const n = bs(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function Ym(e, t, n, r, o) {
  let s = null;
  for (let a = 0; ; a += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (al(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      s = Nd(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      s = c;
      const l = bs(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = Gr[Math.min(a, Gr.length - 1)];
    if (await Lo(i, r), a >= Gr.length + 2) throw s;
  }
}
function Jm({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, s] = N(yn), a = A(o), i = A("");
  a.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = _n(l) ? l : "";
  return D(() => {
    if (!n || !c) {
      i.current = "", a.current = yn, s(yn);
      return;
    }
    const d = r === void 0 ? Lc() : r, f = i.current === c;
    if (i.current = c, !d) {
      const y = {
        ...f ? a.current : yn,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      a.current = y, s(y);
      return;
    }
    const h = new AbortController();
    let b = !1;
    const w = {
      ...f ? a.current : yn,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    a.current = w, s(w);
    const p = (y) => {
      h.signal.aborted || s((g) => {
        const k = y(g);
        return a.current = k, k;
      });
    }, S = async () => {
      let y = 0;
      for (; !h.signal.aborted; )
        try {
          const g = await d.fetchLayout(c, { signal: h.signal });
          b = !0, p((k) => ({
            ...k,
            layoutByPage: Um(g),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (g) {
          if ((g == null ? void 0 : g.name) === "AbortError") return;
          const k = bs(g);
          if (!(k === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !k)) {
            p((T) => ({
              ...T,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: Xn(g, "实时译文暂不可用")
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
            error: Xn(g, "正在等待 OCR 版面数据")
          })), await Lo(Ea[Math.min(y, Ea.length - 1)], h.signal).catch(() => {
          }), y += 1;
        }
    };
    return (async () => {
      if (await S(), !b || h.signal.aborted) return;
      let y = 0;
      for (; !h.signal.aborted; ) {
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
            afterSeq: a.current.lastSeq,
            signal: h.signal,
            onEvent: async (g) => {
              if (g.seq <= a.current.lastSeq) return;
              let k;
              try {
                k = await Ym(
                  c,
                  g,
                  a.current,
                  h.signal,
                  d
                );
              } catch (x) {
                if ((x == null ? void 0 : x.name) === "AbortError" || h.signal.aborted) throw x;
                p((T) => ({
                  ...T,
                  lastSeq: Math.max(T.lastSeq, g.seq),
                  error: Xn(x, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              p((x) => {
                const T = jm(x, g, k);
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
        } catch (g) {
          if ((g == null ? void 0 : g.name) === "AbortError" || h.signal.aborted) return;
          p((k) => ({
            ...k,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: Xn(g, "实时译文连接已中断，正在重连")
          }));
        }
        if (h.signal.aborted) return;
        if (u) {
          p((g) => ({
            ...g,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await Lo(xa[Math.min(y, xa.length - 1)], h.signal).catch(() => {
        }), y += 1;
      }
    })(), () => h.abort();
  }, [n, r, c, u]), o;
}
function Gm(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const s of r) {
    const a = s || {}, i = `${a.value ?? ""}`.trim(), c = Number(a.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function Zm(e, t = !0) {
  const [n, r] = N(() => /* @__PURE__ */ new Map());
  return D(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const s = Ye().fetchRevisionGroups;
    if (!s) return;
    let a = !1;
    return s(o).then((i) => {
      !a && i && r(Gm(i));
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]), n;
}
const Qm = 4500;
function ep(e) {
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
const tp = /* @__PURE__ */ new Set(["book", "translate"]);
function il(e) {
  return !!(e.jobId && e.sourceUrl && tp.has(e.workflow));
}
function np(e) {
  return !!(il(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function rp() {
  const e = Sh(), t = il({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = np({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = A({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !_n(o) && (r.current.running = !0);
  const s = Jm({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: a, shellEl: i, shellWidth: c, bindShell: l } = Mh(), u = Zm(e.jobId, !e.sourceOnly), d = Vh({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: h, onZoomChange: b } = Zh(e.mode, a, d);
  gm(i, h, b);
  const w = Ph(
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
    { userZoom: h, shellWidth: c, identityKey: f }
  ), p = A(null), { spread: S, toggleSpread: v } = Qh(d, () => {
    var Q;
    return (Q = p.current) == null ? void 0 : Q.call(p);
  }), y = Hh(S, w.compareMode, c), g = y === "off" ? e.mode : `${e.mode}:${y}`, {
    beginModeSwitch: k,
    goToPage: x,
    repinIfRestoring: T
  } = Lm(a, {
    primaryPane: w.primaryPane,
    mode: g,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: w.primaryNumPages > 0
  });
  p.current = k, D(() => {
    T();
  }, [c, T]);
  const I = xm(
    a,
    w.compareMode,
    w.rowSyncRevision,
    T
  ), P = vm(
    a,
    w.primaryNumPages,
    !e.boot.loading,
    `${g}-${h}-${w.metricsTick}`,
    w.primaryPane
  ), M = _((Q, ve) => {
    var fe, se;
    const be = Math.max(
      Number(w.hudNumPages) || 0,
      Number(w.primaryNumPages) || 0,
      Number((fe = w.numPagesByPane) == null ? void 0 : fe.source) || 0,
      Number((se = w.numPagesByPane) == null ? void 0 : se.translated) || 0
    );
    x(Q, be, ve);
  }, [x, w.hudNumPages, w.primaryNumPages, w.numPagesByPane]), [E, R] = N(null), $ = A(null), F = _((Q) => {
    $.current && clearTimeout($.current), R(Q), Q && ($.current = setTimeout(() => R(null), Qm));
  }, []);
  D(() => () => {
    $.current && clearTimeout($.current);
  }, []);
  const O = _((Q) => {
    const ve = Vr(e.regions, Q);
    return ve ? oa(ve, w.primaryPane).page : null;
  }, [e.regions, w.primaryPane]), H = _((Q, ve) => {
    const be = ve || w.primaryPane, fe = typeof Q == "object" && Q ? `${Q.block_id || ""}`.trim() : "", se = typeof Q == "object" && Q ? `${Q.image_url || ""}`.trim() : "", Pe = typeof Q == "object" && Q ? Q.page_idx != null ? Number(Q.page_idx) + 1 : Q.page != null ? Number(Q.page) : null : typeof Q == "number" ? Q + 1 : null, pe = xd(e.regions, se, Pe) || Vr(e.regions, fe) || (typeof Q == "object" ? Md(e.regions, Q) : null);
    let ge = pe ? oa(pe, be).page : null;
    ge == null && (ge = ep(Q)), !(ge == null || ge < 1) && (F(pe), M(ge, be));
  }, [F, M, w.primaryPane, e.regions]);
  Hm({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: w.hudNumPages || 0,
    currentPage: P,
    goToPage: M,
    resolveBlockPage: O,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (Q) => {
      F(Vr(e.regions, Q.blockId));
    }
  });
  const { setModeKeepingPage: G } = ym({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: k
  });
  D(() => {
    F(null);
  }, [f, F]);
  const V = !e.boot.loading && !e.boot.failed, Z = j(() => ({ bindShell: l, shellEl: i, shellWidth: c, shellRef: a }), [l, i, c, a]), ee = j(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), oe = j(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: h,
    onZoomChange: b,
    spread: S,
    layoutSpread: y,
    toggleSpread: v,
    shell: Z,
    panes: w,
    sessionFiles: ee,
    rowHeights: I,
    goToPage: M,
    activeRegion: E,
    jumpToAnchor: H,
    setModeKeepingPage: G,
    download: e.download,
    showHud: V,
    viewStateKey: d,
    liveTranslation: s,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, Z, w, ee, I, M, E, H, G, V, h, b, S, y, v, d, s, n, u]);
  return j(() => ({
    ...oe,
    currentPage: P
  }), [oe, P]);
}
const op = [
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
], sp = [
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
function ap(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of op)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function ip(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const cp = ".reader-notes-panel";
function Cn(e) {
  return e instanceof Element ? !!e.closest(cp) : !1;
}
function lp(e) {
  const {
    mode: t,
    sourceOnly: n,
    setMode: r,
    userZoom: o,
    onZoomChange: s,
    currentPage: a,
    numPages: i,
    goToPage: c,
    toggleDocDark: l,
    spread: u = "off",
    toggleSpread: d,
    zoomBook: f,
    enabled: h = !0
  } = e;
  D(() => {
    if (!h)
      return;
    const b = (w) => {
      var v, y;
      if (w.defaultPrevented || w.metaKey || w.ctrlKey || w.altKey || ip(w.target) || Cn(w.target))
        return;
      const p = w.key, S = ap(p);
      if (S) {
        if (S.mode) {
          if (n && S.mode !== "source")
            return;
          w.preventDefault(), r(S.mode);
          return;
        }
        if (S.action === "spread") {
          if (!d || t === "compare" || w.repeat) return;
          w.preventDefault(), d();
          return;
        }
        if (S.action === "doc-dark") {
          if (!l || w.repeat) return;
          w.preventDefault(), l();
          return;
        }
        if (!(S.requiresPages && i <= 0)) {
          if (w.preventDefault(), f && S.action.startsWith("zoom-")) {
            S.action === "zoom-reset" ? (v = f.current) == null || v.zoomReset() : (y = f.current) == null || y.zoomBy(S.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (S.action) {
            case "zoom-in":
              s(Ln(o, 1));
              return;
            case "zoom-out":
              s(Ln(o, -1));
              return;
            case "zoom-reset":
              s(en(t, nn()));
              return;
            case "next-page":
              c(ba(a, 1, u, i));
              return;
            case "prev-page":
              c(ba(a, -1, u, i));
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
    h,
    t,
    n,
    r,
    o,
    s,
    a,
    i,
    c,
    l,
    u,
    d,
    f
  ]);
}
const up = "retainpdf:soft-reader-close";
function dp() {
  return new URL("./index.html", window.location.href).href;
}
function fp() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: up },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function hp(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function mp() {
  if (!(typeof window > "u") && !fp()) {
    if (hp(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(dp());
  }
}
function pp({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: s
}) {
  return /* @__PURE__ */ m("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: s });
}
function gp({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ L(pp, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), mp();
  }, children: [
    /* @__PURE__ */ m(yc, { className: "reader-close-home-icon", ...ke, "aria-hidden": !0 }),
    /* @__PURE__ */ m("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const yp = 3e3, bp = 8;
async function wp(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function vp(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function kp(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = yp;
  const r = [], o = (a, i, c) => {
    const l = [];
    for (let u = 0; u < a.length && n > 0; u += 1) {
      const d = a[u], f = vp(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const h = c ? `${c}.${u}` : `${u}`, b = { id: h, title: f, page: null, level: i, children: [] };
      r.push({ node: b, dest: d.dest }), l.push(b), i < bp && Array.isArray(d.items) && d.items.length && (b.children = o(d.items, i + 1, h));
    }
    return l;
  }, s = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: a, dest: i }) => {
    a.page = await wp(e, i);
  })), s;
}
function ws(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function Sp(e, t) {
  let n = null;
  for (const r of ws(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
function Tp(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const s of e) {
    const a = Cr(s.target);
    if (!Number.isInteger(a) || a < 1) continue;
    const i = t(a);
    i && i !== s.target || n.set(a, s.isIntersecting);
  }
  const r = [], o = [];
  for (const [s, a] of n) (a ? r : o).push(s);
  return { entering: r, leaving: o };
}
const wt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), Ep = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, xp = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Mp = {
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
}, Ma = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function Ra(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, s) => Ma(o ?? s ?? "", Ep)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, s) => Ma(o ?? s ?? "", xp)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Mp[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function Rp(e) {
  return wt(e.translatedBlockText) || wt(e.translated.text) || wt(e.source.text);
}
const Pp = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function Ip(e) {
  const t = [];
  for (const n of e) {
    if (!Pp(n)) continue;
    const r = Ra(Rp(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const s = t[t.length - 1];
    if (s && s.text === r && s.page === o) continue;
    const a = Ra(wt(n.source.text));
    t.push({
      itemId: n.itemId,
      level: n.headingLevel && n.headingLevel > 1 ? 2 : 1,
      page: o,
      text: r,
      ...a && a !== r ? { original: a } : null
    });
  }
  return t;
}
const Ap = 24, Np = 60;
function Pa(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Ap), o = Math.min(e.length, n + t.length + Np), s = r > 0 ? "…" : "";
  return { snippet: `${s}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: s.length + n - r, length: t.length };
}
function _p(e, t, n = 200) {
  const r = wt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const s of e) {
    const a = Number(s.source.page);
    if (!Number.isFinite(a) || a < 1) continue;
    const i = wt(s.translatedBlockText) || wt(s.translated.text), c = i ? Pa(i, r) : null, l = c ?? Pa(wt(s.source.text), r);
    if (l && (o.push({ itemId: s.itemId, page: a, side: c ? "translated" : "source", ...l }), o.length >= n))
      break;
  }
  return o;
}
function Yn(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function Tn(e, t) {
  const n = wt(t).toLowerCase();
  if (!n || !e) return Yn(e || "");
  const r = e.toLowerCase();
  let o = "", s = 0;
  for (let a = r.indexOf(n); a >= 0; a = r.indexOf(n, a + n.length))
    o += `${Yn(e.slice(s, a))}<mark class="reader-find-mark">${Yn(e.slice(a, a + n.length))}</mark>`, s = a + n.length;
  return o + Yn(e.slice(s));
}
function Lp(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Cp = /^data-[a-z0-9-]+$/;
function Ia(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function $p(e, t, n = "") {
  if (!t.length) return Tn(e, n);
  const r = t.filter((a) => a.end > a.start && a.start >= 0 && a.end <= e.length).map((a, i) => ({ mark: a, order: i })).sort((a, i) => a.mark.start - i.mark.start || a.order - i.order).map(({ mark: a }) => a);
  let o = "", s = 0;
  for (const a of r) {
    if (a.start < s) continue;
    o += Tn(e.slice(s, a.start), n);
    const i = Object.entries(a.attrs ?? {}).filter(([c]) => Cp.test(c)).map(([c, l]) => ` ${c}="${Ia(l)}"`).join("");
    o += `<mark class="${Ia(a.className)}"${i}>${Tn(e.slice(a.start, a.end), n)}</mark>`, s = a.end;
  }
  return o + Tn(e.slice(s), n);
}
function De(e) {
  return typeof e == "string" ? e : "";
}
function Op(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function Dp(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Fp(e) {
  return {
    source: De(e == null ? void 0 : e.source_text) || De(e == null ? void 0 : e.unit_source_text),
    translated: De(e == null ? void 0 : e.protected_translated_text) || De(e == null ? void 0 : e.translated_text)
  };
}
const Bp = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function cl(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function zp(e) {
  const t = cl(e).sort((r, o) => De(r.ts).localeCompare(De(o.ts)));
  return t.length ? [
    { text: De(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: De(r.new_text),
      label: Bp[De(r.source)] || De(r.source) || "修订",
      ts: De(r.ts),
      reason: De(r.reason)
    }))
  ].reverse() : [];
}
function Hp(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Up(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return De(r.finished_at) || De(n.finished_at) || "";
}
function jp(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = cl(e).sort((s, a) => De(s.ts).localeCompare(De(a.ts)));
  for (const s of o) {
    const a = new Date(De(s.ts)).getTime(), i = De(s.reader_item_id) || De(s.item_id);
    !i || Number.isNaN(a) || a <= r || n.set(i, De(s.new_text));
  }
  return n;
}
const Wp = {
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
function qp(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Wp[De(n.kind)] || De(n.kind) || "问题", o = De(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const Kp = /* @__PURE__ */ new Set(["text", "formula"]);
function vs(e) {
  return Kp.has(e);
}
function ll(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || vs(qe(n));
}
function Vp(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !vs(qe(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const Xp = 300, Yp = 72;
function Jp(e, t) {
  if (e.width >= Xp && e.height >= Yp)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, s = e.top + e.height + o;
  return t.height - s >= 260 ? { mode: "popout", left: r, width: n, top: s } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const Gp = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function Zp(e, t, n) {
  return e.flatMap((r) => {
    if (!Gp.has(qe(r.region))) return [];
    const o = tt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function Aa(e, t, n) {
  let r = null, o = Number.POSITIVE_INFINITY;
  for (const s of e) {
    const { rect: a } = s;
    if (t < a.left || t > a.left + a.width || n < a.top || n > a.top + a.height)
      continue;
    const i = a.width * a.height;
    i < o && (r = s, o = i);
  }
  return r;
}
async function Qp(e) {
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
const eg = "reader-text-hover-copy", tg = "reader-text-hover-edit", ng = "reader-text-hover-zoom", rg = "reader-text-hover-id";
function og(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const ul = "reader-text-hover-tools";
function Jn({
  className: e,
  state: t,
  label: n,
  title: r,
  onClick: o,
  children: s
}) {
  return /* @__PURE__ */ m(
    "button",
    {
      type: "button",
      className: e,
      "data-copy-state": t,
      "aria-label": n,
      title: r,
      onPointerDown: (a) => a.stopPropagation(),
      onClick: o,
      children: s
    }
  );
}
const sg = 26, ag = 220;
function ig(e, t = ag) {
  return e.height < sg * 2 || e.width < t;
}
function cg({ state: e }) {
  return /* @__PURE__ */ m(e === "copied" ? br : e === "failed" ? ht : is, { ...Ae, "aria-hidden": !0 });
}
function lg({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: s,
  placement: a,
  tailTop: i = 0
}) {
  const [c, l] = N("idle"), [u, d] = N("idle"), [f] = N(() => og()), h = A([]), b = (e == null ? void 0 : e.itemId) || "";
  if (D(() => {
    l("idle"), d("idle");
    const k = h.current;
    return () => {
      k.forEach((x) => window.clearTimeout(x)), h.current = [];
    };
  }, [b]), !e) return null;
  const w = Rd(e.highlight.region, t), p = qe(e.highlight.region), S = (k, x) => async (T) => {
    T.preventDefault(), T.stopPropagation();
    const I = await Qp(k);
    x(I ? "copied" : "failed"), h.current.push(window.setTimeout(() => x("idle"), 1200));
  }, v = p === "formula" ? "复制 LaTeX" : "复制", y = s || e.rect, g = a || (ig(y) ? "outside" : "inside");
  return /* @__PURE__ */ m("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ m(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": p,
      style: y,
      children: /* @__PURE__ */ L(
        "div",
        {
          className: ul,
          "data-placement": g,
          style: g === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ m(
              Jn,
              {
                className: rg,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: S(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && vs(p) ? /* @__PURE__ */ m(
              Jn,
              {
                className: tg,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ m(bc, { ...Ae, "aria-hidden": !0 })
              }
            ) : null,
            w ? /* @__PURE__ */ m(
              Jn,
              {
                className: eg,
                state: c,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: c === "copied" ? "已复制" : c === "failed" ? "复制失败" : v,
                onClick: S(w, l),
                children: /* @__PURE__ */ m(cg, { state: c })
              }
            ) : null,
            o ? /* @__PURE__ */ m(
              Jn,
              {
                className: ng,
                state: "idle",
                label: "放大看这一块",
                title: p === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ m($d, { ...Ae, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function ug(e, t) {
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
function dg(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const s of e.blocks) {
    const a = t.itemsById.get(s.item_id);
    if (!(a != null && a.translated_text)) continue;
    const i = tt(
      ug(e, s),
      n,
      r
    );
    i && o.push({
      itemId: s.item_id,
      translatedText: a.translated_text,
      status: a.status,
      kind: s.kind,
      sourceText: s.source_text,
      typography: s.typography,
      rect: i,
      changedAtSeq: t.changedAtSeqById.get(s.item_id) || 0,
      changedNow: t.changedAtSeqById.get(s.item_id) === t.lastEventSeq
    });
  }
  return o;
}
const fg = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', hg = 256, bn = /* @__PURE__ */ new Map();
function mg(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function dl(e) {
  const t = `${e || ""}`, { text: n, slots: r } = Ac(t, { bareLatex: !0 }), o = mg(n), s = mf(o, r);
  if (!r.length)
    return { fallbackHtml: s, richHtml: Promise.resolve(s), hasMath: !1 };
  let a = bn.get(t);
  if (!a && (a = Nc(o, r), bn.set(t, a), bn.size > hg)) {
    const i = bn.keys().next().value;
    i !== void 0 && bn.delete(i);
  }
  return { fallbackHtml: s, richHtml: a, hasMath: !0 };
}
function Zr(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function bt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function pg(e, t) {
  const n = e.typography, r = bt(t) || 1, o = bt(n == null ? void 0 : n.font_size_pt), s = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), a = e.rect.height / Math.max(1.28, s * 1.18), i = Zr(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(a, i * r)), l = bt(n == null ? void 0 : n.fit_min_font_size_pt), u = bt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), h = o ? o * r : c, b = bt(n == null ? void 0 : n.leading_em), w = [
    bt(n == null ? void 0 : n.padding_top_pt) || 0,
    bt(n == null ? void 0 : n.padding_right_pt) || 0,
    bt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    bt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((p) => p * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || fg,
    fontSizePx: Math.max(d, Math.min(f, h)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: b ? 1 + b : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (Zr(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : Zr(e.kind) ? "center" : "justify",
    padding: w,
    exact: !!o
  };
}
function gg(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: s } = r, a = /* @__PURE__ */ new Map(), i = (d) => {
    const f = a.get(d);
    if (f !== void 0) return f;
    const { width: h, height: b } = e(d), w = h <= t + 0.5 && b <= n + 0.5;
    return a.set(d, w), w;
  };
  let c = o, l = s, u = Math.min(r.requestedFontSizePx, l);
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
const yg = 512, wn = /* @__PURE__ */ new Map();
let Co = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Co += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Co += 1;
}));
function bg(e, t, n, r) {
  return [
    Co,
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
function ks({ item: e, pageScale: t }) {
  const n = A(null), r = j(
    () => dl(e.translatedText),
    [e.translatedText]
  ), [o, s] = N(r.fallbackHtml), a = j(
    () => pg(e, t),
    [e, t]
  );
  D(() => {
    let d = !0;
    return s(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && s(f);
    }), () => {
      d = !1;
    };
  }, [r]), Ie(() => {
    const d = n.current;
    if (!d) return;
    const [f, h, b, w] = a.padding, p = Math.max(1, e.rect.width - w - h), S = Math.max(1, e.rect.height - f - b), v = bg(o, p, S, a);
    let y = wn.get(v);
    if (y === void 0 && (y = gg(
      (g) => (d.style.fontSize = `${g}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      p,
      S,
      {
        minFontSizePx: a.minFontSizePx,
        maxFontSizePx: a.maxFontSizePx,
        requestedFontSizePx: a.fontSizePx,
        exact: a.exact
      }
    ), wn.set(v, y), wn.size > yg)) {
      const g = wn.keys().next().value;
      g !== void 0 && wn.delete(g);
    }
    d.style.fontSize = `${y.toFixed(2)}px`;
  }, [o, e.rect.height, e.rect.width, a]);
  const [i, c, l, u] = a.padding;
  return /* @__PURE__ */ m(
    "div",
    {
      className: `reader-live-translation-item${e.changedNow ? " is-changed" : ""}`,
      "data-live-translation-item": e.itemId,
      "data-live-translation-kind": e.kind,
      "data-live-translation-status": e.status,
      "data-live-translation-typography": a.exact ? "typst" : "fitted",
      style: {
        ...e.rect,
        padding: `${i}px ${c}px ${l}px ${u}px`
      },
      children: /* @__PURE__ */ m(
        "div",
        {
          ref: n,
          className: "reader-live-translation-content",
          style: {
            fontFamily: a.fontFamily,
            fontSize: a.fontSizePx,
            fontWeight: a.fontWeight,
            lineHeight: a.lineHeight,
            textAlign: a.textAlign
          },
          dangerouslySetInnerHTML: { __html: o }
        }
      )
    }
  );
}
function wg({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = j(
    () => dg(e, t, n, r),
    [r, e, t, n]
  );
  return o.length ? /* @__PURE__ */ m(
    "div",
    {
      className: "reader-live-translation-overlay",
      "data-live-translation-page": e == null ? void 0 : e.page_idx,
      "data-live-translation-generation": t == null ? void 0 : t.generation,
      "aria-hidden": "true",
      children: o.map((s) => /* @__PURE__ */ m(
        ks,
        {
          item: s,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${s.itemId}:${s.changedAtSeq}`
      ))
    }
  ) : null;
}
const vg = un(wg);
function kg({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((s) => t.has(s.itemId) && s.itemId !== r);
  return o.length ? /* @__PURE__ */ m("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((s) => {
    const a = s.highlight.pageSize.width;
    return /* @__PURE__ */ L("div", { className: "reader-edited-block", "data-reader-edited-id": s.itemId, children: [
      /* @__PURE__ */ m(
        ks,
        {
          item: {
            itemId: s.itemId,
            translatedText: t.get(s.itemId) || "",
            status: "edited",
            kind: qe(s.highlight.region),
            sourceText: s.highlight.box.text || "",
            rect: s.rect,
            changedAtSeq: 0,
            changedNow: !1
          },
          pageScale: a > 0 ? n / a : 1
        }
      ),
      /* @__PURE__ */ m("span", { className: "reader-edited-badge", style: { left: s.rect.left, top: s.rect.top }, children: "待排版" })
    ] }, s.itemId);
  }) }) : null;
}
const Sg = un(kg), fl = 24, Mt = fl * 2 + 4, vt = 24, Tg = 4, Eg = 6, Ft = (e) => e.left + e.width, At = (e) => e.top + e.height;
function En(e, t) {
  const n = Math.min(Ft(e), Ft(t)) - Math.max(e.left, t.left), r = Math.min(At(e), At(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Na = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= Ft(t) && r >= t.top && r <= At(t);
}, xg = (e) => e.height > 40 && e.height > e.width * 2.5;
function Mg(e, t, n) {
  if (!t.length || e.height < vt || e.width < n + 8) return null;
  const r = Math.max(...t.map(At)), o = Ft(e) - 4 - n;
  for (const s of [r, At(e) - 2]) {
    const a = Math.max(e.top, s - vt), i = { left: o, top: a, width: n, height: vt };
    if (!t.some((c) => En(i, c) > 0)) return a - e.top;
  }
  return null;
}
function Rg(e, t) {
  const n = [], r = (s) => {
    const a = fl + Tg, i = e.top - 2;
    n.push({ placement: "side-right", overhang: s, box: { left: Ft(e), top: i, width: a, height: Mt } }), n.push({ placement: "side-left", overhang: s, box: { left: e.left - a, top: i, width: a, height: Mt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - vt - 3, width: Mt, height: vt + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: At(e), width: Mt, height: vt + 3 } }), r(!0);
  const o = Mg(e, t, Mt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: Ft(e) - 4 - Mt, top: e.top + o, width: Mt, height: vt } }), n;
}
function Pg(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: s = [] } = e, a = s.filter((v) => v.width > 0 && v.height > 0 && !xg(v)), i = a.filter((v) => Na(v, t)), c = a.filter((v) => !Na(v, t)), l = n.filter((v) => v !== t && En(v, t) < t.width * t.height * 0.5), u = Rg(t, i).filter(({ box: v, overhang: y }) => {
    const g = y ? Eg : 0;
    return v.left >= -g && Ft(v) <= r + g && v.top >= 0 && At(v) <= o;
  }), d = ({ placement: v, tailTop: y }) => y === void 0 ? { placement: v } : { placement: v, tailTop: y }, f = ({ box: v }) => !c.some((y) => En(v, y) > 0), h = u.filter((v) => v.placement !== "tail"), b = h.find((v) => f(v) && !l.some((y) => En(v.box, y) > 0));
  if (b) return d(b);
  const w = h.find(f) || u.find((v) => v.placement === "tail" && f(v));
  if (w) return d(w);
  let p = null, S = Number.POSITIVE_INFINITY;
  for (const v of u) {
    const y = c.reduce((g, k) => g + En(v.box, k), 0);
    y < S && (p = v, S = y);
  }
  return p ? d(p) : { placement: "outside" };
}
function Ig(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const s = o === "outside" ? r.top - vt - 3 : At(r);
  return t >= r.left - 4 && t <= r.left + Mt + 4 && n >= s && n <= s + vt + 3;
}
const Qr = (e) => e.left + e.width, eo = (e) => e.top + e.height;
function Ag(e, t, n = 3, r = 6) {
  let o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > Qr(e) || d < e.top || d > eo(e) || (o = Math.min(o, l.left), s = Math.min(s, l.top), a = Math.max(a, Qr(l)), i = Math.max(i, eo(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, s - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(Qr(e) + r, a + n) - c.left, c.height = Math.min(eo(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function Ng(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function _g(e, t, n, r) {
  const [o, s] = N(null);
  return Ie(() => {
    if (!t) {
      s(null);
      return;
    }
    const a = e.current, i = a ? Ng(a) : [], c = qe(t.highlight.region) === "figure", l = i.length && !c ? Ag(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (a == null ? void 0 : a.clientHeight) || Number.POSITIVE_INFINITY;
    s({ rect: l, ...Pg({ frame: l, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function $r(e) {
  return e.isComposing || e.keyCode === 229;
}
function Lg({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [s, a] = N(null), [i, c] = N(!1), [l, u] = N([]), [d, f] = N(""), [h, b] = N(""), [w, p] = N(!1), [S, v] = N(null), [y, g] = N([]), k = r.drafts, x = r.generation, T = _(async (E, R) => {
    if (e)
      try {
        u(zp(await e.fetchRevisions(E, R)));
      } catch {
        u([]);
      }
  }, [e]);
  D(() => {
    if (a(null), u([]), v(null), g([]), b(""), !e || !t || !n) return;
    let E = !1;
    return c(!0), e.loadItem(t, n).then((R) => {
      if (E) return;
      const $ = R == null ? void 0 : R.item;
      if (!$) throw new Error("找不到这一段的译文。");
      const F = `${(R == null ? void 0 : R.item_id) || n}`, { source: O, translated: H } = Fp($);
      a({ readerItemId: n, itemId: F, source: O, current: H }), f(k.get(n) ?? H);
    }).catch((R) => {
      E || v({ tone: "error", message: (R == null ? void 0 : R.message) || "读取这段译文失败。" });
    }).finally(() => {
      E || c(!1);
    }), T(t, n), () => {
      E = !0;
    };
  }, [e, t, n, T]);
  const I = _((E) => {
    f(E), n && k.set(n, E);
  }, [n, k]), P = _(async (E, R) => {
    if (!e || !s || w) return !1;
    const $ = E ?? d;
    if (!$.trim()) return !1;
    p(!0), v(null), g([]);
    try {
      const F = await e.revise(t, s.itemId, {
        translated_text: $,
        source: "user",
        reason: (R ?? h).trim() || "在阅读页手动修改",
        ...x.current != null ? { expected_generation: x.current } : {}
      }), O = Number(F == null ? void 0 : F.generation);
      return Number.isFinite(O) && (x.current = O), k.delete(s.readerItemId), a({ ...s, current: $ }), f($), b(""), (F == null ? void 0 : F.changed) === !1 ? v({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(s.readerItemId, $), v({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), T(t, s.readerItemId), !0;
    } catch (F) {
      const O = F;
      return (O == null ? void 0 : O.reason) === "generation_mismatch" && (x.current = null), v({ tone: "error", message: (O == null ? void 0 : O.message) || "保存失败，请稍后再试。" }), g(qp(O == null ? void 0 : O.issues)), !1;
    } finally {
      p(!1);
    }
  }, [e, s, w, d, h, t, o, T, k, x]), M = _(() => {
    n && k.delete(n);
  }, [n, k]);
  return {
    loading: i,
    loaded: (s == null ? void 0 : s.readerItemId) === n ? s : null,
    history: l,
    draft: d,
    setDraft: I,
    reason: h,
    setReason: b,
    saving: w,
    status: S,
    issues: y,
    save: P,
    discardDraft: M
  };
}
const hl = "reader-inline-edit";
function Cg({ text: e }) {
  const [t, n] = N("");
  return D(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const s = dl(e);
      n(s.fallbackHtml), s.richHtml.then((a) => {
        r && n(a);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ L("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ m("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ m("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function $g({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: s
}) {
  var M;
  const a = e.itemId, i = Lg({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: a,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = N(!1), [u, d] = N(!1), f = A(null), h = Jp(e.rect, t), b = j(() => Vp(o), [o]), w = b.indexOf(a), { loaded: p } = i, S = i.saving || i.loading, v = n.blockedReason, y = !p || i.draft === p.current, { close: g, select: k } = n, x = _((E) => {
    const R = b[w + E];
    R && (k(R), s == null || s(R));
  }, [b, w, k, s]), T = _(() => {
    i.discardDraft(), g();
  }, [i, g]), I = _(async (E, R) => {
    await i.save(E, R) && g();
  }, [i, g]);
  D(() => {
    const E = (R) => {
      !R.altKey || R.key !== "ArrowUp" && R.key !== "ArrowDown" || (R.preventDefault(), x(R.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", E), () => window.removeEventListener("keydown", E);
  }, [x]), Ie(() => {
    const E = f.current;
    if (!E) return;
    E.style.height = "auto";
    const R = h.mode === "inline" ? h.minHeight : 0;
    E.style.height = `${Math.max(R, E.scrollHeight + 2)}px`;
  }, [i.draft, p, h.mode, h.mode === "inline" ? h.minHeight : 0]);
  const P = h.mode === "inline" ? { left: h.left, top: h.top, width: h.width } : { left: h.left, width: h.width, top: h.top, bottom: h.bottom };
  return /* @__PURE__ */ L(Me, { children: [
    h.mode === "popout" ? /* @__PURE__ */ m("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ L(
      "div",
      {
        className: `${hl} is-${h.mode}`,
        style: P,
        role: "group",
        "aria-label": `改第 ${((M = n.target) == null ? void 0 : M.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": a,
        "data-inline-edit-mode": h.mode,
        onPointerDown: (E) => E.stopPropagation(),
        children: [
          r && (p != null && p.source) ? /* @__PURE__ */ m(
            X,
            {
              className: `reader-inline-edit-source${c ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: c ? "收起原文" : "展开原文",
              onClick: () => l((E) => !E),
              children: p.source
            }
          ) : null,
          v ? /* @__PURE__ */ m("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: v }) : null,
          i.loading ? /* @__PURE__ */ m("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          p ? /* @__PURE__ */ m(
            Un,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: S || !!v,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (E) => i.setDraft(E.target.value),
              onKeyDown: (E) => {
                E.key === "Enter" && (E.metaKey || E.ctrlKey) ? (E.preventDefault(), y || I()) : E.key === "Escape" && (E.preventDefault(), T());
              }
            }
          ) : null,
          p ? /* @__PURE__ */ m(Cg, { text: i.draft }) : null,
          /* @__PURE__ */ L("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ m(_t, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: w <= 0, onClick: () => x(-1), children: /* @__PURE__ */ m(Od, { ...Ae, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m(_t, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: w < 0 || w >= b.length - 1, onClick: () => x(1), children: /* @__PURE__ */ m(Dd, { ...Ae, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m(
              Nr,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: S || !!v || !p,
                onChange: (E) => i.setReason(E.target.value),
                onKeyDown: (E) => {
                  $r(E.nativeEvent) || (E.key === "Enter" ? (E.preventDefault(), y || I()) : E.key === "Escape" && (E.preventDefault(), T()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ L(
              X,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((E) => !E),
                children: [
                  /* @__PURE__ */ m(Fd, { ...Ae, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ m(X, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: T, children: "取消" }),
            /* @__PURE__ */ m(
              X,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: S || !!v || y || !i.draft.trim(),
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
          u && p && i.history.length ? /* @__PURE__ */ m("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((E, R) => {
            const $ = E.text === p.current, F = [Hp(E.ts), E.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ L("li", { "data-block-edit-history": E.label, "data-current": $ ? "true" : void 0, children: [
              /* @__PURE__ */ L("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ L("span", { children: [
                  F,
                  $ ? "（现在用的）" : "",
                  E.reason ? ` · ${E.reason}` : ""
                ] }),
                $ ? null : /* @__PURE__ */ m(
                  X,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: S || !!v,
                    onClick: () => {
                      I(E.text, `回到「${F.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ m("p", { className: "reader-inline-edit-history-text", children: E.text })
            ] }, `${E.ts}:${R}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const _a = 6e3;
function ml(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), s = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: s - r };
}
function pl(e, t, n, r) {
  const o = e.width * t.width, s = e.height * t.height;
  let a = n * r / Math.max(1, o);
  const i = Math.max(o, s) * a;
  return i > _a && (a *= _a / i), {
    scale: a,
    offsetX: -e.left * t.width * a,
    offsetY: -e.top * t.height * a,
    canvasWidth: Math.max(1, Math.round(o * a)),
    canvasHeight: Math.max(1, Math.round(s * a)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (s / Math.max(1, o)))
  };
}
function qn({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: s
}) {
  const a = A(null), [i, c] = N({ status: "loading", cssHeight: 0 }), l = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return D(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const h = f.getViewport({ scale: 1 }), b = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), w = pl(n, h, r, b), p = a.current, S = p == null ? void 0 : p.getContext("2d");
        if (!p || !S) return;
        p.width = w.canvasWidth, p.height = w.canvasHeight, c({ status: "loading", cssHeight: w.cssHeight });
        const v = f.getViewport({ scale: w.scale, offsetX: w.offsetX, offsetY: w.offsetY }), y = f.render({ canvasContext: S, viewport: v });
        d = y, await y.promise, u || c({ status: "ready", cssHeight: w.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && c((h) => ({ status: "error", cssHeight: h.cssHeight }));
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
        /* @__PURE__ */ m("canvas", { ref: a, role: "img", "aria-label": s ?? `第 ${t} 页的一块`, style: { width: r, height: i.cssHeight || void 0 } }),
        i.status === "error" ? /* @__PURE__ */ m("p", { className: "reader-region-canvas-error", children: "这一块没画出来。" }) : null
      ]
    }
  );
}
const Og = 1600, Or = { left: 0, top: 0, width: 1, height: 1 };
function gl(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function Dg(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), s = Math.min(r(t.x), r(n.x)), a = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return a - s < 0.02 || c - i < 0.02 ? null : { left: s, top: i, width: a - s, height: c - i };
}
async function Fg(e, t, n = Or, r = Og) {
  const o = await e.getPage(t), s = pl(n, o.getViewport({ scale: 1 }), r, 1), a = document.createElement("canvas");
  a.width = s.canvasWidth, a.height = s.canvasHeight;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, a.width, a.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: s.scale, offsetX: s.offsetX, offsetY: s.offsetY }) }).promise, gl(a);
}
async function Bg(e, t = Or) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), s = Math.max(1, Math.round(t.height * e.height)), a = document.createElement("canvas");
  a.width = o, a.height = s;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, s, 0, 0, o, s), gl(a);
}
function zg(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function yl(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const vn = /* @__PURE__ */ new Map(), Hg = 512;
function La(e) {
  let t = vn.get(e);
  if (!t && (t = pf(e, !1).then(yl), vn.set(e, t), vn.size > Hg)) {
    const n = vn.keys().next().value;
    n !== void 0 && vn.delete(n);
  }
  return t;
}
function Ug(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const Ca = "rgb(40, 110, 215)", jg = 70, Wg = 1400, qg = 520, Kg = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function Vg(e) {
  if (Kg() || typeof e.animate != "function") return;
  const t = Ug(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var s;
    (s = r.animate) == null || s.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: Ca }, { color: Ca, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function Xg(e, t, n) {
  return !t || !n ? La(e) : n(t).then((r) => yl(r) ?? La(e));
}
function Yg({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: s = !1, loadMath: a, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = j(() => {
    const p = /* @__PURE__ */ new Map(), S = [...e.blocks, ...e.tables.flatMap((v) => v.blocks)];
    for (const v of S) for (const y of v.lines) for (const g of y.items) "tex" in g && p.set(g.tex, g.svg);
    return [...p];
  }, [e]), [d, f] = N(() => /* @__PURE__ */ new Map());
  D(() => {
    let p = !0;
    return Promise.all(u.map(async ([S, v]) => [S, await Xg(S, v, a)])).then((S) => {
      p && f(new Map(S));
    }), () => {
      p = !1;
    };
  }, [u, a]);
  const h = Date.now() - o < 1500, b = A(null);
  D(() => {
    const p = b.current;
    if (!s || !p || typeof IntersectionObserver > "u") return;
    const S = [...p.querySelectorAll(".reader-layout-block")];
    for (const g of S) g.removeAttribute("data-risen");
    const v = /* @__PURE__ */ new Set(), y = new IntersectionObserver((g) => {
      for (const k of g) {
        if (!k.isIntersecting) continue;
        const x = k.target;
        x.setAttribute("data-risen", "run"), y.unobserve(x);
        const T = x.querySelectorAll(".reader-layout-line").length, I = setTimeout(() => {
          v.delete(I), x.setAttribute("data-risen", "done");
        }, Math.min(T * jg, Wg) + qg + 100);
        v.add(I);
      }
    }, { threshold: 0.2 });
    for (const g of S) y.observe(g);
    return () => {
      y.disconnect();
      for (const g of v) clearTimeout(g);
    };
  }, [s, e]);
  const w = (p) => {
    var S;
    `${((S = globalThis.getSelection) == null ? void 0 : S.call(globalThis)) || ""}`.trim() || Vg(p.currentTarget);
  };
  return /* @__PURE__ */ L(
    "svg",
    {
      ref: b,
      className: `reader-layout-page${s ? " is-char-rise" : ""}`,
      "data-html-page": e.index + 1,
      viewBox: `0 0 ${e.width} ${e.height}`,
      width: t,
      height: n,
      preserveAspectRatio: "none",
      style: { fontFamily: r },
      children: [
        e.erase.map((p, S) => /* @__PURE__ */ m("rect", { x: p.rect[0], y: p.rect[1], width: p.rect[2] - p.rect[0], height: p.rect[3] - p.rect[1], fill: pn(p.fill) }, `erase:${S}`)),
        e.covers.map((p, S) => /* @__PURE__ */ m(
          "rect",
          {
            x: p.rect[0],
            y: p.rect[1],
            width: p.rect[2] - p.rect[0],
            height: p.rect[3] - p.rect[1],
            fill: pn(p.fill)
          },
          `${p.block}:${S}`
        )),
        e.tables.flatMap((p) => [
          ...(p.cover ? [p.cover] : []).map((S) => /* @__PURE__ */ m("rect", { x: S.rect[0], y: S.rect[1], width: S.rect[2] - S.rect[0], height: S.rect[3] - S.rect[1], fill: pn(S.fill) }, `${p.id}:cover`)),
          ...p.rules.map((S, v) => /* @__PURE__ */ m("rect", { x: S.rect[0], y: S.rect[1], width: S.rect[2] - S.rect[0], height: S.rect[3] - S.rect[1], fill: pn(S.fill) }, `${p.id}:rule:${v}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((p) => p.blocks)].map((p, S) => {
          const v = pn(p.color);
          return /* @__PURE__ */ m(
            "g",
            {
              className: `reader-layout-block${h ? " is-arriving" : ""}`,
              "data-html-block": p.id,
              fill: v,
              fontSize: p.fontSize,
              fontWeight: p.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": S, color: v },
              children: p.lines.map((y, g) => /* @__PURE__ */ L("g", { className: "reader-layout-line", style: { "--l": g }, children: [
                c ? Jg(y, c).map(([k, x], T) => /* @__PURE__ */ m(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: k,
                    y: y.baseline - p.fontSize * 0.9,
                    width: x - k,
                    height: p.fontSize * 1.2,
                    rx: p.fontSize * 0.15
                  },
                  `find:${T}`
                )) : null,
                y.items.map((k, x) => {
                  const T = `${g}:${x}`;
                  if ("tex" in k) {
                    const I = d.get(k.tex);
                    if (!I) return null;
                    const P = rh(k, y.baseline, p.fontSize);
                    return /* @__PURE__ */ m(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: k.x,
                        y: P.y,
                        width: P.width,
                        height: P.height,
                        viewBox: I.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": k.tex,
                        "data-baseline": y.baseline,
                        onClick: w,
                        dangerouslySetInnerHTML: { __html: I.inner }
                      },
                      T
                    );
                  }
                  return /* @__PURE__ */ m(
                    "text",
                    {
                      x: k.x,
                      y: y.baseline,
                      lang: k.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: k.font && (i != null && i.get(k.font)) ? `"${i.get(k.font)}", ${r}` : void 0,
                      children: k.t
                    },
                    T
                  );
                }),
                l ? Gg(y, l, e.index + 1).map(({ mark: k, x0: x, x1: T }, I) => /* @__PURE__ */ L(
                  "g",
                  {
                    className: k.className,
                    ...k.attrs ?? {},
                    children: [
                      /* @__PURE__ */ m("rect", { className: "reader-layout-mark-hit", x, y: y.baseline - p.fontSize * 0.9, width: T - x, height: p.fontSize * 1.2 }),
                      /* @__PURE__ */ m("line", { className: "reader-layout-mark-line", x1: x, x2: T, y1: y.baseline + p.fontSize * 0.18, y2: y.baseline + p.fontSize * 0.18 })
                    ]
                  },
                  `mark:${I}`
                )) : null
              ] }, g))
            },
            `${p.id}:${o}:${s ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function Jg(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Ss(e), o = r.toLowerCase(), s = [];
  for (let a = o.indexOf(n); a >= 0; a = o.indexOf(n, a + n.length))
    s.push(bl(e, a, a + n.length));
  return s;
}
function Ss(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function bl(e, t, n) {
  const { starts: r } = Ss(e), o = (a) => {
    const i = e.items[a + 1], c = e.items[a];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, s = (a) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= a && (i = c);
    return i;
  };
  return [e.items[s(t)].x, o(s(Math.max(t, n - 1)))];
}
function Gg(e, t, n) {
  if (!e.items.length) return [];
  const { text: r } = Ss(e);
  return t(r, { page: n, pane: "translated" }).filter((o) => o.end > o.start && o.start >= 0 && o.end <= r.length).map((o) => {
    const [s, a] = bl(e, o.start, o.end);
    return { mark: o, x0: s, x1: a };
  });
}
function Ts({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: s, charRise: a, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var y;
  const [d, f] = N(null), h = e.pages.has(t);
  D(() => {
    if (!h) return;
    let g = !0;
    return e.loadPage(t).then((k) => {
      g && f({ source: e, page: t, data: k });
    }), () => {
      g = !1;
    };
  }, [e, t, h]);
  const b = j(() => new Map(e.fonts.flatMap((g) => g.key ? [[g.key, g.family]] : [])), [e]), w = j(() => (g) => e.loadMath(g), [e]);
  if (!h) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ m("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const S = d.data;
  if (!S) return null;
  const v = ((y = e.background) == null ? void 0 : y.pageFor(t)) ?? null;
  return /* @__PURE__ */ L(Me, { children: [
    i && v ? /* @__PURE__ */ m(qn, { pdf: i, page: v, region: Or, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ m(
      Yg,
      {
        page: S,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: s,
        charRise: a,
        loadMath: w,
        fontByKey: b,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const wl = jt(null), vl = jt(null);
function Zg({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ m(wl.Provider, { value: e, children: /* @__PURE__ */ m(vl.Provider, { value: t, children: n }) });
}
function Ge() {
  return St(wl);
}
function Dr() {
  return St(vl);
}
const kl = 1.414;
function Qg({
  pageNumber: e,
  width: t,
  devicePixelRatio: n,
  pane: r,
  active: o = !1,
  textLayer: s = !0,
  syncedMinHeight: a = 0,
  onMetrics: i,
  cachedAspect: c,
  onAspectChange: l,
  sentinelRef: u,
  regionHighlight: d = null,
  regionTargets: f = [],
  hoveredRegionId: h,
  onHoverRegion: b,
  liveTranslationLayout: w,
  liveTranslationPage: p,
  showLiveTranslation: S = r === "source",
  liveTranslationMissing: v = !1
}) {
  var ae, re;
  const y = Ge(), g = y == null ? void 0 : y.revisedBlocks, k = y == null ? void 0 : y.blockEdit, x = k == null ? void 0 : k.pendingEdits, T = y == null ? void 0 : y.editBlock, I = (y == null ? void 0 : y.findTerm) || "", P = r === "translated" ? "translated" : y != null && y.compareVersion ? "compare" : "source", M = r === "translated" ? (y == null ? void 0 : y.translatedLayout) ?? null : null, E = !!(M != null && M.source.pages.has(e)), R = y == null ? void 0 : y.textMarks, $ = j(
    () => R ? ({ str: W }) => $p(W, R(W, { page: e, pane: P }), I) : I ? ({ str: W }) => Tn(W, I) : void 0,
    [I, R, e, P]
  ), F = A(c ?? kl), [O, H] = N(F.current);
  D(() => {
    c != null && Math.abs(c - F.current) >= 1e-3 && (F.current = c, H(c));
  }, [c]);
  const G = A(u);
  G.current = u;
  const V = A(null), Z = A((W) => {
    var te;
    V.current = W, (te = G.current) == null || te.call(G, W);
  }).current, ee = A(null), oe = A(`${t}@${n}`);
  Ie(() => {
    const W = `${t}@${n}`;
    oe.current !== W && (oe.current = W, o && ty(V.current, ee.current));
  }, [o, n, t]), D(() => {
    o || to(ee.current);
  }, [o]), D(() => () => to(ee.current), []);
  const Q = Math.max(120, Math.floor(t * O)), ve = Math.max(Q, Math.ceil(a || 0)), be = tt(d, t, Q), fe = j(
    () => Zp(f, t, Q),
    [Q, f, t]
  ), [se, Pe] = N(null), pe = typeof b == "function", ge = pe ? h ?? null : se, Se = (W) => {
    pe ? W !== (h ?? null) && (b == null || b(W)) : Pe((te) => te === W ? te : W);
  }, U = j(
    () => fe.find((W) => W.itemId === ge) || null,
    [ge, fe]
  ), z = r === "translated" && ((ae = k == null ? void 0 : k.target) == null ? void 0 : ae.itemId) || "", C = j(
    () => z && fe.find((W) => W.itemId === z) || null,
    [z, fe]
  ), K = _g(V, o ? U : null, fe, t), ce = (W) => {
    var we, Ne, Ee, Fe;
    if (W.pointerType === "touch") return;
    if (y != null && y.pointerTaken) {
      Se(null);
      return;
    }
    if (W.buttons !== 0) {
      Se(null);
      return;
    }
    if ((Ne = (we = W.target) == null ? void 0 : we.closest) != null && Ne.call(we, `.${ul}`) || (Fe = (Ee = W.target) == null ? void 0 : Ee.closest) != null && Fe.call(Ee, `.${hl}`)) return;
    const te = W.currentTarget.getBoundingClientRect(), le = W.clientX - te.left, de = W.clientY - te.top;
    if (Ig(K, le, de)) return;
    const ie = Aa(fe, le, de);
    Se((ie == null ? void 0 : ie.itemId) || null);
  }, ue = (W) => {
    if (W.pointerType === "mouse") return;
    const te = W.currentTarget.getBoundingClientRect(), le = Aa(
      fe,
      W.clientX - te.left,
      W.clientY - te.top
    );
    Se((le == null ? void 0 : le.itemId) || null);
  }, J = (W) => {
    !Number.isFinite(W) || W <= 0 || Math.abs(F.current - W) < 1e-3 || (F.current = W, H(W), l == null || l(e, W));
  };
  return /* @__PURE__ */ L(
    "div",
    {
      ref: Z,
      [_e]: e,
      [Le]: r,
      [_r]: Q,
      className: ps,
      onPointerMoveCapture: ce,
      onPointerDown: ue,
      onDoubleClick: (W) => {
        const te = y == null ? void 0 : y.zoomBlock;
        !te || y != null && y.pointerTaken || !U || qe(U.highlight.region) === "figure" && (W.preventDefault(), te(U.itemId));
      },
      onPointerLeave: (W) => {
        W.pointerType === "mouse" && Se(null);
      },
      style: {
        width: t,
        height: ve,
        minHeight: ve
      },
      children: [
        o ? /* @__PURE__ */ m(
          gd,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: s && !E,
            customTextRenderer: $,
            renderAnnotationLayer: !1,
            className: qc,
            loading: /* @__PURE__ */ m(
              "div",
              {
                className: kr,
                style: { width: t, height: Q }
              }
            ),
            onLoadSuccess: (W) => {
              try {
                const te = W.getViewport({ scale: 1 });
                if (te.width > 0) {
                  const le = te.height / te.width;
                  J(le);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              to(ee.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ m(
          "div",
          {
            className: kr,
            style: { width: t, height: Q },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ m("div", { ref: ee, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        be ? /* @__PURE__ */ m(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: be,
            "aria-hidden": "true"
          }
        ) : null,
        o && s && S ? /* @__PURE__ */ m(
          vg,
          {
            layoutPage: w,
            pageState: p,
            width: t,
            height: Q
          }
        ) : null,
        o && S && v ? /* @__PURE__ */ m("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (x != null && x.size) ? /* @__PURE__ */ m(Sg, { targets: fe, edits: x, width: t, excludeId: C == null ? void 0 : C.itemId }) : null,
        o && C && k ? /* @__PURE__ */ m(
          $g,
          {
            target: C,
            page: { width: t, height: Q },
            edit: k,
            showSource: !!(y != null && y.editShowsSource),
            regions: y == null ? void 0 : y.regions,
            jumpToBlock: y == null ? void 0 : y.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (g != null && g.size) ? /* @__PURE__ */ m("div", { className: "reader-revised-markers", "aria-hidden": "true", children: fe.filter((W) => g.has(W.itemId)).map((W) => /* @__PURE__ */ m(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": W.itemId,
            style: { left: W.rect.left, top: W.rect.top, height: W.rect.height }
          },
          W.itemId
        )) }) : null,
        o && M && E ? /* @__PURE__ */ m(
          Ts,
          {
            source: M.source,
            page: e,
            width: t,
            height: Q,
            fontFamily: M.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: I,
            textMarks: R,
            coverWhileLoading: !0
          }
        ) : null,
        (re = y == null ? void 0 : y.pageLayers) == null ? void 0 : re.map((W) => /* @__PURE__ */ m(Pr, { children: W.render({ page: e, width: t, height: Q, pane: P, active: o }) }, W.id)),
        /* @__PURE__ */ m(
          lg,
          {
            target: o && !(y != null && y.pointerTaken) && (U == null ? void 0 : U.itemId) !== (C == null ? void 0 : C.itemId) ? U : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: U && (g == null ? void 0 : g.get(U.itemId)) || 0,
            onEdit: T,
            onZoom: y == null ? void 0 : y.zoomBlock,
            frameRect: K == null ? void 0 : K.rect,
            placement: K == null ? void 0 : K.placement,
            tailTop: K == null ? void 0 : K.tailTop
          }
        )
      ]
    }
  );
}
const ey = un(Qg);
function ty(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function to(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const no = 5, ny = "120% 0px", ry = 120, oy = "25% 0px";
let $a = 1;
const Oa = /* @__PURE__ */ new WeakMap();
function sy(e) {
  if (!e) return 0;
  const t = Oa.get(e);
  if (t) return t;
  const n = $a;
  return $a += 1, Oa.set(e, n), n;
}
function ay() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const iy = md(
  function({
    pane: t,
    url: n = "",
    preloadedFile: r = null,
    userZoom: o = 1,
    visible: s = !0,
    emptyLabel: a = "暂无 PDF",
    scrollRoot: i = null,
    pageWidthOverride: c = null,
    spread: l = "off",
    rowHeights: u,
    onMetrics: d,
    onLoadSuccess: f,
    onOutline: h,
    onDocument: b,
    onMissingPart: w,
    onLoadError: p,
    onNumPagesChange: S,
    activeRegion: v = null,
    regions: y = [],
    readerMetadata: g = null,
    hoveredRegionId: k = null,
    onHoverRegion: x,
    liveTranslation: T,
    showLiveTranslation: I = t === "source",
    liveTranslationPendingLabel: P = "",
    paneAction: M
  }, E) {
    Oc();
    const { file: R, loading: $, error: F } = Ff(n, r), O = `${n}\0${sy(R)}`, H = A(O);
    H.current = O;
    const [G, V] = N(null), Z = j(() => {
      const B = _f(R);
      if (!B) return null;
      if ("ranged" in B) {
        const Y = $c(B.ranged, {
          onFailure: () => V({ identity: O, retry: Y.retry })
        });
        return { range: Y };
      }
      return B;
    }, [R, n]), ee = (G == null ? void 0 : G.identity) === O ? G : null, [oe, Q] = N(0), ve = oe > 0;
    D(() => {
      if (!(!ee || !w))
        return w(t, { opened: ve, retry: () => {
          V(null), ee.retry();
        } }), () => w(t, null);
    }, [ee, w, ve, t]);
    const [be, fe] = N(""), [se, Pe] = N(null), [pe, ge] = N(480), Se = A(null), U = A(0), z = j(() => ay(), []), C = j(() => ({
      cMapUrl: cn().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: cn().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Cc,
      disableAutoFetch: !0
    }), []);
    as(E, () => se, [se]), D(() => {
      const B = (me) => {
        U.current = me, ge(me);
      }, Y = (me) => {
        const Ce = Dh(me, U.current);
        if (Ce !== "ignore") {
          if (Se.current && clearTimeout(Se.current), Ce === "immediate") {
            B(me);
            return;
          }
          Se.current = setTimeout(() => B(me), Jc);
        }
      }, ne = !!(c && c >= 80);
      Y(ne ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const Re = !ne && i && typeof ResizeObserver < "u" ? new ResizeObserver((me) => {
        var Ce, He;
        Y(((He = (Ce = me[0]) == null ? void 0 : Ce.contentRect) == null ? void 0 : He.width) ?? i.clientWidth);
      }) : null;
      return Re && i && Re.observe(i), () => {
        Re == null || Re.disconnect(), Se.current && clearTimeout(Se.current);
      };
    }, [c, i, s]);
    const K = j(
      () => Ch(pe, o),
      [pe, o]
    ), [ce, ue] = N(() => /* @__PURE__ */ new Map()), [J, ae] = N(() => /* @__PURE__ */ new Set()), [re, W] = N(() => /* @__PURE__ */ new Set()), te = A(/* @__PURE__ */ new Map()), le = A(null), de = A(null), [ie, we] = N(() => /* @__PURE__ */ new Set()), Ne = A(/* @__PURE__ */ new Map()), Ee = _((B, Y) => {
      ue((ne) => {
        if (ne.get(B) === Y) return ne;
        const he = new Map(ne);
        return he.set(B, Y), he;
      });
    }, []), Fe = _((B, Y) => {
      const ne = te.current, he = ne.get(B), Re = [le.current, de.current];
      if (he)
        for (const me of Re)
          try {
            me == null || me.unobserve(he);
          } catch {
          }
      if (Y) {
        ne.set(B, Y);
        for (const me of Re)
          try {
            me == null || me.observe(Y);
          } catch {
          }
      } else
        ne.delete(B);
    }, []), xe = A(/* @__PURE__ */ new Map()), Ze = _((B) => {
      const Y = xe.current;
      let ne = Y.get(B);
      return ne || (ne = (he) => Fe(B, he), Y.set(B, ne)), ne;
    }, [Fe]);
    D(() => {
      if (typeof IntersectionObserver > "u") return;
      const B = Ne.current, Y = new IntersectionObserver(
        (ne) => {
          const { entering: he, leaving: Re } = Tp(ne, (me) => te.current.get(me));
          if ((he.length || Re.length) && ae((me) => {
            let Ce = null;
            for (const He of he)
              me.has(He) || (Ce = Ce || new Set(me), Ce.add(He));
            for (const He of Re)
              me.has(He) && (Ce = Ce || new Set(me), Ce.delete(He));
            return Ce || me;
          }), he.length) {
            for (const me of he) {
              const Ce = B.get(me);
              Ce && (clearTimeout(Ce), B.delete(me));
            }
            W((me) => {
              let Ce = null;
              for (const He of he)
                me.has(He) || (Ce = Ce || new Set(me), Ce.add(He));
              return Ce || me;
            });
          }
          for (const me of Re)
            B.has(me) || B.set(me, setTimeout(() => {
              B.delete(me), W((Ce) => {
                if (!Ce.has(me)) return Ce;
                const He = new Set(Ce);
                return He.delete(me), He;
              });
            }, ry));
        },
        { root: i, rootMargin: ny, threshold: 0 }
      );
      le.current = Y;
      for (const ne of te.current.values())
        try {
          Y.observe(ne);
        } catch {
        }
      return () => {
        Y.disconnect(), le.current === Y && (le.current = null);
        for (const ne of B.values()) clearTimeout(ne);
        B.clear();
      };
    }, [i]), D(() => {
      if (typeof IntersectionObserver > "u") return;
      const B = new IntersectionObserver(
        (Y) => {
          we((ne) => {
            let he = null;
            for (const Re of Y) {
              const me = Cr(Re.target);
              !Number.isFinite(me) || Re.isIntersecting === ne.has(me) || (he = he || new Set(ne), Re.isIntersecting ? he.add(me) : he.delete(me));
            }
            return he || ne;
          });
        },
        { root: i, rootMargin: oy, threshold: 0 }
      );
      de.current = B;
      for (const Y of te.current.values())
        try {
          B.observe(Y);
        } catch {
        }
      return () => {
        B.disconnect(), de.current === B && (de.current = null);
      };
    }, [i]);
    const ot = !!i && typeof IntersectionObserver < "u";
    Ie(() => {
      Q(0), fe(""), ae(/* @__PURE__ */ new Set()), W(/* @__PURE__ */ new Set()), ue(/* @__PURE__ */ new Map()), te.current.clear();
      const B = Ne.current;
      for (const Y of B.values()) clearTimeout(Y);
      B.clear(), S == null || S(0, t);
    }, [O, S, t]);
    const st = _(
      (B) => {
        if (H.current !== O) return;
        const Y = B.numPages;
        Q(Y), fe(""), S == null || S(Y, t), f == null || f({ numPages: Y, pane: t }), b && typeof B.getPage == "function" && b(B, t), h && typeof B.getOutline == "function" && kp(B).then((ne) => {
          H.current === O && h(ne, t);
        }, () => {
        });
      },
      [O, f, h, b, S, t]
    ), pt = _(
      (B) => {
        if (H.current !== O) return;
        const Y = (B == null ? void 0 : B.message) || "PDF 解析失败";
        fe(Y), Q(0), S == null || S(0, t), p == null || p(B, t);
      },
      [O, p, S, t]
    ), Be = j(
      () => oe > 0 ? Array.from({ length: oe }, (B, Y) => Y + 1) : [],
      [oe]
    );
    D(() => {
      typeof IntersectionObserver < "u" || W(new Set(Be));
    }, [Be]);
    const Ke = j(
      () => et(v, g, t),
      [v, g, t]
    ), Ve = j(() => {
      const B = /* @__PURE__ */ new Map();
      for (const Y of y) {
        const ne = et(Y, g, t);
        if (!ne) continue;
        const he = B.get(ne.box.page) || [];
        he.push(ne), B.set(ne.box.page, he);
      }
      return B;
    }, [t, g, y]), Qe = j(() => {
      const B = /* @__PURE__ */ new Set();
      if (!k) return B;
      for (const [Y, ne] of Ve)
        ne.some((he) => he.itemId === k) && B.add(Y);
      return B;
    }, [k, Ve]), ye = j(() => {
      if (oe === 0) return /* @__PURE__ */ new Set();
      if (!s) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Be);
      if (J.size === 0) {
        const he = Math.min(oe, no * 2 + 1);
        return new Set(Array.from({ length: he }, (Re, me) => me + 1));
      }
      const Y = /* @__PURE__ */ new Set(), ne = l === "off" ? no : no * 2;
      for (const he of J)
        for (let Re = -ne; Re <= ne; Re++) {
          const me = he + Re;
          me >= 1 && me <= oe && Y.add(me);
        }
      return Y;
    }, [oe, Be, i, s, J, l]), Vt = !n || !!F || !!be, q = n && (F || be) || a;
    return /* @__PURE__ */ L(
      "section",
      {
        ref: Pe,
        className: `reader-panel ${mt}${s ? "" : " is-hidden"}`,
        [Le]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": s ? "true" : "false",
        "data-live-translation-status": (T == null ? void 0 : T.jobStatus) || void 0,
        "aria-hidden": s ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          M ? /* @__PURE__ */ m("div", { className: "reader-react-pdf-pane-action", children: M }) : null,
          P ? /* @__PURE__ */ L("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ m("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ m("span", { children: P })
          ] }) : null,
          Vt && !$ ? /* @__PURE__ */ m("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: q }) : null,
          $ ? /* @__PURE__ */ m("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          Z && !F ? /* @__PURE__ */ m(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${K}px` },
              children: /* @__PURE__ */ m(
                yd,
                {
                  file: Z,
                  loading: null,
                  error: null,
                  options: C,
                  onLoadSuccess: st,
                  onLoadError: pt,
                  className: "reader-react-pdf-document",
                  children: Be.map((B) => {
                    if (ye.has(B))
                      return /* @__PURE__ */ m(
                        ey,
                        {
                          pane: t,
                          pageNumber: B,
                          width: K,
                          devicePixelRatio: z,
                          active: re.has(B),
                          textLayer: !ot || ie.has(B),
                          syncedMinHeight: (u == null ? void 0 : u.get(B)) || 0,
                          onMetrics: d,
                          cachedAspect: ce.get(B),
                          onAspectChange: Ee,
                          sentinelRef: Ze(B),
                          regionHighlight: (Ke == null ? void 0 : Ke.box.page) === B ? Ke : null,
                          regionTargets: Ve.get(B),
                          hoveredRegionId: k && Qe.has(B) ? k : null,
                          onHoverRegion: x,
                          liveTranslationLayout: T == null ? void 0 : T.layoutByPage.get(B - 1),
                          liveTranslationPage: T == null ? void 0 : T.pagesByPage.get(B - 1),
                          showLiveTranslation: I,
                          liveTranslationMissing: Km(T, B - 1)
                        },
                        `${t}-${B}`
                      );
                    const ne = ce.get(B) ?? kl, he = Math.max(120, Math.floor(K * ne)), Re = Math.max(he, Math.ceil((u == null ? void 0 : u.get(B)) || 0));
                    return /* @__PURE__ */ m(
                      "div",
                      {
                        ref: Ze(B),
                        [_e]: B,
                        [Le]: t,
                        [_r]: he,
                        className: `${ps} is-placeholder`,
                        style: {
                          width: K,
                          height: Re,
                          minHeight: Re
                        },
                        children: /* @__PURE__ */ m(
                          "div",
                          {
                            className: kr,
                            style: { width: K, height: he },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${B}`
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
), Da = un(iy), cy = 2e3, ly = 6, uy = 500, Fa = "reader-react-resizing";
function dy(e, t) {
  const n = A(null), r = A(null);
  Ie(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const s = r.current;
    s == null || s.stop();
    let a = s ? { pane: s.pane, progress: s.progress, started: s.started } : null;
    if (!a) {
      const g = fy(e), k = rn(e, g);
      if (!k) return;
      a = { pane: g, progress: k, started: performance.now() };
    }
    const { pane: i, progress: c, started: l } = a;
    let u = 0, d = null, f = e.scrollHeight, h = f, b = 0, w = l;
    const p = /* @__PURE__ */ new WeakMap(), S = typeof ResizeObserver > "u" ? null : new ResizeObserver((g) => {
      let k = !1;
      for (const x of g) {
        const T = Math.round(x.contentRect.height);
        p.has(x.target) && p.get(x.target) !== T && (k = !0), p.set(x.target, T);
      }
      k && Dt(e, c, "auto", i);
    }), v = () => {
      var g;
      d && clearTimeout(d), cancelAnimationFrame(u), S == null || S.disconnect(), e.classList.remove(Fa);
      for (const k of Ba) e.removeEventListener(k, v);
      ((g = r.current) == null ? void 0 : g.stop) === v && (r.current = null);
    }, y = () => {
      Dt(e, c, "auto", i);
      const g = e.scrollHeight;
      b = g === h ? b + 1 : 0, h = g;
      const k = performance.now() - w;
      b >= ly && (g !== f || k > uy) || k > cy ? v() : u = requestAnimationFrame(y);
    };
    for (const g of Ba) e.addEventListener(g, v, { passive: !0 });
    for (const g of Array.from(e.children)) S == null || S.observe(g);
    e.classList.add(Fa), r.current = { ...a, stop: v }, d = setTimeout(() => {
      d = null, w = performance.now(), f = e.scrollHeight, h = f, b = 0, u = requestAnimationFrame(y);
    }, Jc);
  }, [e, t]), D(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function fy(e) {
  for (const t of Array.from(e.querySelectorAll(`[${_e}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Le) || null;
  }
  return null;
}
const Ba = ["wheel", "touchstart", "keydown", "pointerdown"], hy = 3;
function Sl(e, t) {
  let n = null;
  const r = (c) => {
    if (c.button !== 1) return;
    c.stopPropagation();
    const l = n ? null : t(c.target);
    l && (n = { id: c.pointerId, x: c.clientX, y: c.clientY, drag: l, moving: !1 });
  }, o = (c) => {
    if (c.pointerId !== (n == null ? void 0 : n.id)) return;
    if (c.stopPropagation(), !(c.buttons & 4)) {
      s(c);
      return;
    }
    const [l, u] = [c.clientX - n.x, c.clientY - n.y];
    if (!n.moving) {
      if (Math.hypot(l, u) < hy) return;
      n.moving = !0, e.setPointerCapture(c.pointerId), e.style.cursor = n.drag.cursor;
    }
    n.drag.move(l, u);
  }, s = (c) => {
    c.pointerId === (n == null ? void 0 : n.id) && (c.stopPropagation(), n = null, e.style.cursor = "");
  }, i = [["pointerdown", r], ["pointermove", o], ["pointerup", s], ["pointercancel", s], ["mousedown", (c) => {
    c.button === 1 && c.preventDefault();
  }]];
  for (const [c, l] of i) e.addEventListener(c, l, !0);
  return () => {
    e.style.cursor = "";
    for (const [c, l] of i) e.removeEventListener(c, l, !0);
  };
}
function my(e) {
  D(() => {
    if (e)
      return Sl(e, (t) => {
        var s;
        const n = ((s = t.closest) == null ? void 0 : s.call(t, `.${mt}`)) ?? null, r = { top: e.scrollTop, left: (n == null ? void 0 : n.scrollLeft) ?? 0 }, o = t.closest("[data-ink-active]");
        return {
          cursor: o ? getComputedStyle(o).cursor : "grabbing",
          move: (a, i) => {
            e.scrollTop = r.top - i, n && (n.scrollLeft = r.left - a);
          }
        };
      });
  }, [e]);
}
function py(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function gy(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(mt)) && ((n = e.hasAttribute) != null && n.call(e, Le)));
}
function yy(e, t) {
  D(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const s = o.target;
      if (!gy(s) || s.classList.contains("is-hidden")) return;
      if (n.has(s)) {
        n.delete(s);
        return;
      }
      const a = Array.from(e.querySelectorAll(`.${mt}[${Le}]`));
      for (const i of a) {
        if (i === s || i.classList.contains("is-hidden")) continue;
        const c = py(s, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function by(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: s } = e, a = o - r;
  if (!(t > 0) || !(r > 0) || a <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, s / a));
  return { size: i, offset: c * l };
}
function wy(e, t, n, r) {
  const o = t - n, s = e.scrollWidth - e.width;
  return o <= 0 || s <= 0 ? 0 : r * s / o;
}
const za = 12;
function Es(e) {
  return Array.from(e.querySelectorAll(`.${mt}[${Le}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function vy(e) {
  const t = e.getBoundingClientRect();
  return Es(e).map((n) => {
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
function ky(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function Sy(e, t) {
  return e ? Es(e).find((n) => n.getAttribute(Le) === t) ?? null : null;
}
function Ty({ shellEl: e }) {
  const [t, n] = N([]), r = A(0), o = _(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const a = vy(e);
      n((i) => ky(i, a) ? i : a);
    }));
  }, [e]);
  D(() => {
    if (!e) return;
    o();
    const a = e.ownerDocument.defaultView;
    e.addEventListener("scroll", o, { capture: !0, passive: !0 });
    const i = a && typeof a.ResizeObserver < "u" ? new a.ResizeObserver(o) : null, c = () => {
      if (i) {
        i.disconnect(), i.observe(e);
        for (const d of Es(e))
          i.observe(d), d.firstElementChild && i.observe(d.firstElementChild);
      }
    };
    c();
    const l = a && typeof a.MutationObserver < "u" ? new a.MutationObserver(() => {
      c(), o();
    }) : null, u = e.firstElementChild;
    return l && u && l.observe(u, { childList: !0, attributes: !0, attributeFilter: ["class"], subtree: !1 }), () => {
      e.removeEventListener("scroll", o, { capture: !0 }), i == null || i.disconnect(), l == null || l.disconnect(), r.current && cancelAnimationFrame(r.current), r.current = 0;
    };
  }, [e, o]);
  const s = t.filter((a) => a.scrollWidth - a.width > 1);
  return s.length ? /* @__PURE__ */ m("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: s.map((a) => /* @__PURE__ */ m(Ey, { metrics: a, shellEl: e }, a.pane)) }) : null;
}
function Ey({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - za * 2), r = by(e, n), o = A(null);
  if (!r) return null;
  const s = (f) => {
    const h = Sy(t, e.pane);
    h && (h.scrollLeft = f);
  }, a = (f) => {
    var h, b;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (b = (h = f.currentTarget).setPointerCapture) == null || b.call(h, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const h = o.current;
    !h || h.pointerId !== f.pointerId || s(h.startScroll + wy(e, n, r.size, f.clientX - h.startX));
  }, c = (f) => {
    var h, b, w;
    ((h = o.current) == null ? void 0 : h.pointerId) === f.pointerId && (o.current = null, (w = (b = f.currentTarget).releasePointerCapture) == null || w.call(b, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const h = f.currentTarget.getBoundingClientRect(), b = f.clientX - h.left, w = e.width * 0.8;
    s(e.scrollLeft + (b < r.offset ? -w : w));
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
      style: { left: e.left + za, width: n },
      onPointerDown: l,
      children: /* @__PURE__ */ m(
        "div",
        {
          className: "reader-pane-scrollbar-thumb",
          style: { width: r.size, transform: `translateX(${r.offset}px)` },
          onPointerDown: a,
          onPointerMove: i,
          onPointerUp: c,
          onPointerCancel: c
        }
      )
    }
  );
}
function Tl(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function xy(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function My({ compare: e, onDone: t }) {
  return /* @__PURE__ */ L("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ m("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ m("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var a;
      const r = n.versionId === e.readingVersionId, o = ((a = e.compared) == null ? void 0 : a.versionId) === n.versionId, s = e.loading === n.versionId;
      return /* @__PURE__ */ m("li", { children: /* @__PURE__ */ L(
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
            /* @__PURE__ */ m("span", { className: "reader-version-compare-time", children: Tl(n.createdAt) }),
            r ? /* @__PURE__ */ m("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ m(br, { ...Ae, "aria-hidden": !0 }) : null,
            s ? /* @__PURE__ */ m(Bd, { ...Ae, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ m("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ L("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ L(
        X,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ m(br, { ...Ae, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ L(
        X,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ m(ht, { ...Ae, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function Ha({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = xy(t), s = [e === "compare" ? "对比" : "正在读", r, Tl(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ L("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ m("em", { children: "RetainPDF" }),
    /* @__PURE__ */ m("strong", { children: o }),
    /* @__PURE__ */ m("span", { children: s })
  ] });
}
function Ry({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = N({ source: null, translated: null });
  return Ie(() => {
    if (!e) return;
    const s = () => {
      const i = e.getBoundingClientRect(), c = (l) => {
        const u = e.querySelector(`[${Le}="${l}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: c("source"), translated: c("translated") });
    };
    s();
    const a = typeof ResizeObserver > "u" ? null : new ResizeObserver(s);
    return a == null || a.observe(e), e.querySelectorAll(`[${Le}]`).forEach((i) => a == null ? void 0 : a.observe(i)), window.addEventListener("resize", s), e.addEventListener("scroll", s, { passive: !0 }), () => {
      a == null || a.disconnect(), window.removeEventListener("resize", s), e.removeEventListener("scroll", s);
    };
  }, [e]), /* @__PURE__ */ L("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ m("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ m(Ha, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ m("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ m(Ha, { role: "reading", ...n }) }) : null
  ] });
}
const Py = () => () => {
}, Ua = () => null;
function Iy({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: s = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function Ay(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function Ny(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function _y(e) {
  const t = Ge(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: s,
    paneComposition: a
  } = e, i = (a == null ? void 0 : a.visibleMode) ?? e.mode ?? "compare", c = (a == null ? void 0 : a.compareMode) ?? e.compareMode ?? i === "compare", l = (a == null ? void 0 : a.showSource) ?? e.showSource ?? !0, u = (a == null ? void 0 : a.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (a == null ? void 0 : a.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), h = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, b = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Wn, w = c ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", p = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, S = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), v = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, y = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, g = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, k = (t == null ? void 0 : t.compareVersion) ?? null, x = (k == null ? void 0 : k.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", T = (t == null ? void 0 : t.translatedLayout) ?? null, I = T ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", P = k ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, M = T ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, E = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), R = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), $ = t == null ? void 0 : t.onPdfOutline, F = t == null ? void 0 : t.onPdfDocument, O = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), H = e.regions ?? (t == null ? void 0 : t.regions) ?? [], G = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), V = (t == null ? void 0 : t.regionHover) ?? null, [Z, ee] = N(null), oe = Wt(
    V ? V.subscribe : Py,
    V ? () => V.get().itemId : Ua,
    V ? () => V.get().itemId : Ua
  ), Q = V ? oe : Z, ve = _((U) => {
    V ? V.set(U, "pdf") : ee(U);
  }, [V]), be = Iy({
    mode: i,
    compareMode: c,
    showSource: l,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), se = Number.isFinite(p) && p > 0 ? Ay(
    p,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !be.compareMode && w === "off",
    typeof document > "u" ? p * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  dy(h, se), yy(h, be.compareMode), my(h);
  const [Pe, pe] = N({}), ge = _((U, z) => {
    pe((C) => ({ ...C, [U]: z }));
  }, []), Se = [be.showSource && Pe.source, be.showTranslated && Pe.translated].filter((U) => !!U);
  return /* @__PURE__ */ L(Me, { children: [
    /* @__PURE__ */ L(
      "div",
      {
        ref: f,
        className: Wc,
        "data-reader-region-count": H.length,
        "data-reader-structured-region-count": H.filter(Ir).length,
        "data-reader-metadata-ready": G ? "true" : "false",
        children: [
          /* @__PURE__ */ L(
            "main",
            {
              className: `${ms} reader-mode-${be.mode}`,
              "data-reader-mode": be.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                v ? /* @__PURE__ */ m(
                  Da,
                  {
                    pane: "source",
                    url: x,
                    preloadedFile: P,
                    userZoom: b,
                    visible: be.showSource,
                    scrollRoot: h,
                    pageWidthOverride: se,
                    spread: w,
                    rowHeights: be.compareMode ? S : void 0,
                    onMetrics: E,
                    emptyLabel: g ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: R,
                    onOutline: k ? void 0 : $,
                    onDocument: k ? void 0 : F,
                    onMissingPart: ge,
                    activeRegion: O,
                    regions: (k == null ? void 0 : k.regions) ?? H,
                    readerMetadata: G,
                    hoveredRegionId: Q,
                    onHoverRegion: ve,
                    liveTranslation: d ? s : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? Ny(s) : "",
                    paneAction: d && be.showTranslated ? /* @__PURE__ */ L(Me, { children: [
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
                  k ? `compare:${k.url}` : "source"
                ) : null,
                y ? /* @__PURE__ */ m(
                  Da,
                  {
                    pane: "translated",
                    url: I,
                    preloadedFile: M,
                    userZoom: b,
                    visible: be.showTranslated,
                    scrollRoot: h,
                    pageWidthOverride: se,
                    spread: w,
                    rowHeights: be.compareMode ? S : void 0,
                    onMetrics: E,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: R,
                    onOutline: T ? void 0 : $,
                    onDocument: T ? void 0 : F,
                    onMissingPart: ge,
                    activeRegion: O,
                    regions: H,
                    readerMetadata: G,
                    hoveredRegionId: Q,
                    onHoverRegion: ve,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  T ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ m(Ty, { shellEl: h }),
          k ? /* @__PURE__ */ m(Ry, { shellEl: h, left: k.left, right: k.right }) : null
        ]
      }
    ),
    Se.length ? /* @__PURE__ */ L("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ m("span", { children: Se.every((U) => U.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ m(X, { variant: "ghost", size: "sm", onClick: () => Se.forEach((U) => U.retry()), children: "重试" })
    ] }) : null
  ] });
}
const Ly = 72, Gn = 1500, Cy = 2e3, $y = 1200;
function Oy(e, t) {
  return e - t < Ly;
}
function Dy(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Fy(e, t) {
  const [n, r] = N(!0), o = A(null), s = A(!1), a = A(!1), i = _(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = _((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, a.current || r(!1);
    }, u);
  }, [i]);
  D(() => {
    var g;
    const u = (g = e.current) == null ? void 0 : g.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, h = (k) => {
      k.pointerType !== "touch" && (Oy(k.clientY, d) ? s.current || (s.current = !0, i(), r(!0)) : s.current && (s.current = !1, c(Gn)));
    }, b = () => {
      s.current && (s.current = !1, c(Gn));
    }, w = (k) => {
      a.current = k.target instanceof Element && Dy(k.target), a.current && (i(), r(!0));
    }, p = (k) => {
      var I;
      const x = k.relatedTarget;
      if (x instanceof Node && ((I = e.current) != null && I.contains(x))) return;
      const T = a.current;
      a.current = !1, T && !s.current && c(Gn);
    }, S = () => {
      s.current || (r(!0), c(Gn));
    }, v = () => {
      a.current = !1;
    }, y = e.current;
    return c(Cy), y == null || y.addEventListener("focusin", w), y == null || y.addEventListener("focusout", p), y == null || y.addEventListener("pointerdown", v), u.addEventListener("scroll", S, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", h, { passive: !0 }), u.addEventListener("pointerleave", b), window.addEventListener("resize", f), () => {
      i(), y == null || y.removeEventListener("focusin", w), y == null || y.removeEventListener("focusout", p), y == null || y.removeEventListener("pointerdown", v), u.removeEventListener("scroll", S, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", h), u.removeEventListener("pointerleave", b), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = A(t);
  return D(() => {
    l.current !== t && (l.current = t, !s.current && (r(!0), c($y)));
  }, [t, c]), n;
}
const By = [
  { id: "source", label: "原文", Icon: wc },
  { id: "compare", label: "对照", Icon: vc },
  { id: "translated", label: "译文", Icon: kc }
];
function zy(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function Hy(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Uy({ mode: e, documentReady: t, sourceViewOnly: n = !1, liveTranslation: r = null, onModeChange: o, study: s = null }) {
  const a = !!(s != null && s.on) && e === "translated", i = By.map(({ id: c, label: l, Icon: u }) => {
    const d = Hy({ id: c, documentReady: t, sourceViewOnly: n, liveTranslationAvailable: !!r });
    return {
      key: c,
      label: l,
      Icon: u,
      active: e === c && !(c === "translated" && a),
      disabled: d,
      title: d ? `${l} 需要文档任务` : l,
      pick: () => {
        c === "translated" && (s == null || s.choose(!1)), o(c);
      }
    };
  });
  return s && i.push({
    key: "study",
    label: "学习版",
    Icon: zd,
    active: a,
    disabled: s.busy,
    title: s.error || (s.busy ? "正在换过去…" : "学习版：译文里夹着英文词，点词看意思"),
    pick: () => {
      s.choose(!0), o("translated");
    }
  }), i;
}
function jy({ liveTranslation: e = null, completion: t = null }) {
  if (e) {
    const n = zy(e.state);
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
            /* @__PURE__ */ m(Hd, { ...ke, "aria-hidden": !0 }),
            /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: n })
          ]
        }
      ),
      e.latestPage && e.onJumpToLatest && e.latestPage !== e.currentPage ? /* @__PURE__ */ L(
        X,
        {
          className: "reader-live-translation-toggle reader-live-jump",
          "aria-label": `跳到最新译好的第 ${e.latestPage} 页`,
          title: `跳到最新译好的第 ${e.latestPage} 页`,
          onClick: e.onJumpToLatest,
          children: [
            /* @__PURE__ */ m(Ud, { ...ke, "aria-hidden": !0 }),
            /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
          ]
        }
      ) : null
    ] });
  }
  return t ? /* @__PURE__ */ m("div", { className: "reader-live-strip", children: /* @__PURE__ */ L(
    X,
    {
      className: "reader-live-translation-toggle is-done",
      title: "翻译完成，左右对照看最终译文",
      onClick: t.onOpenCompare,
      children: [
        /* @__PURE__ */ m(jd, { ...ke, "aria-hidden": !0 }),
        /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
      ]
    }
  ) }) : null;
}
function Wy(e) {
  const t = Ge(), {
    mode: n,
    liveTranslation: r = null,
    completion: o = null
  } = e, s = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, a = A(null), i = Fy(a, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ L("header", { className: "reader-workspace-bar", ref: a, "data-revealed": i ? "true" : "false", children: [
      /* @__PURE__ */ m("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ m("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ m("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ L("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ m("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Uy({ ...e, sourceViewOnly: s }).map(({ key: c, label: l, Icon: u, active: d, disabled: f, title: h, pick: b }) => /* @__PURE__ */ L(Pr, { children: [
          /* @__PURE__ */ m(
            "button",
            {
              type: "button",
              className: `reader-workspace-tab${d ? " is-active" : ""}`,
              role: "tab",
              "aria-selected": d,
              "aria-label": l,
              title: h,
              disabled: f,
              onClick: b,
              children: /* @__PURE__ */ m(u, { ...ke, "aria-hidden": !0 })
            }
          ),
          c === "compare" ? e.compareExtra : null
        ] }, c)) }),
        /* @__PURE__ */ m(jy, { liveTranslation: r, completion: o })
      ] }),
      /* @__PURE__ */ m("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
function qy({ children: e }) {
  const [t, n] = N(!1), r = A(null), o = () => n(!1);
  return D(() => {
    if (!t) return;
    const s = (i) => {
      var c;
      (c = r.current) != null && c.contains(i.target) || o();
    }, a = (i) => {
      i.key === "Escape" && o();
    };
    return document.addEventListener("pointerdown", s, !0), document.addEventListener("keydown", a), () => {
      document.removeEventListener("pointerdown", s, !0), document.removeEventListener("keydown", a);
    };
  }, [t]), /* @__PURE__ */ L("div", { className: "reader-bar-more", ref: r, children: [
    /* @__PURE__ */ m(X, { className: "reader-react-hud-btn", "aria-label": "更多", title: "更多", "aria-expanded": t, "aria-pressed": t, onClick: () => n((s) => !s), children: /* @__PURE__ */ m(Wd, { ...ke, "aria-hidden": !0 }) }),
    t ? /* @__PURE__ */ m("div", { className: "reader-bar-more-panel reader-floating-surface", role: "group", "aria-label": "更多", children: e(o) }) : null
  ] });
}
function Lt({ name: e, note: t, children: n, className: r, ...o }) {
  return e ? /* @__PURE__ */ L(X, { className: `${r ?? ""} reader-bar-more-row`, ...o, children: [
    n,
    /* @__PURE__ */ L("span", { className: "reader-bar-more-text", children: [
      /* @__PURE__ */ m("span", { children: e }),
      t ? /* @__PURE__ */ m("small", { children: t }) : null
    ] })
  ] }) : /* @__PURE__ */ m(X, { className: r, ...o, children: n });
}
const El = [];
function Ky() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = El;
  const r = () => {
    n = [...e].map(([o, s]) => ({ id: o, ...s }));
    for (const o of t) o();
  };
  return {
    set: (o, s, a) => {
      e.set(o, { title: s, contribution: a }), r();
    },
    remove: (o) => {
      e.delete(o) && r();
    },
    subscribe: (o) => (t.add(o), () => t.delete(o)),
    getSnapshot: () => n
  };
}
function ja(e, t) {
  const n = [];
  for (const { id: r, contribution: o } of e)
    if (o.menuItems)
      try {
        for (const s of o.menuItems(t)) n.push({ ...s, key: `${r}:${s.key}` });
      } catch (s) {
        console.error(`[reader] 扩展 ${r} 的右键菜单出错`, s);
      }
  return n;
}
function Vy(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Xy(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Yy(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Jy(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n, r) => t.flatMap(({ id: o, marks: s }) => {
    try {
      return [...s(n, r)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${o} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function Gy(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Zy(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function Qy(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Fr = jt(null), xl = jt(null);
function eb({ api: e, store: t, children: n }) {
  const r = j(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ m(Fr.Provider, { value: r, children: n });
}
function Je() {
  const e = St(Fr);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const tb = () => () => {
}, Wa = () => El;
function nb(e) {
  return Wt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Br() {
  var t;
  const e = (t = St(Fr)) == null ? void 0 : t.store;
  return Wt((e == null ? void 0 : e.subscribe) ?? tb, (e == null ? void 0 : e.getSnapshot) ?? Wa, (e == null ? void 0 : e.getSnapshot) ?? Wa);
}
function ct(e) {
  var s;
  const t = (s = St(Fr)) == null ? void 0 : s.store, n = St(xl);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  D(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), D(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class rb extends pd {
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
const ob = un(function({ extensions: t }) {
  return /* @__PURE__ */ m(Me, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ m(rb, { id: n, children: /* @__PURE__ */ m(sb, { id: n, title: r, children: /* @__PURE__ */ m(o, {}) }) }, n)) });
});
function sb({ id: e, title: t, children: n }) {
  const r = j(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ m(xl.Provider, { value: r, children: n });
}
let Zn = null;
function ab() {
  return Zn || (Zn = import("marked").catch((e) => {
    throw Zn = null, e;
  })), Zn;
}
function ib(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function cb(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, ib(o.content), o.content.querySelectorAll("img[src]").forEach((s) => {
    var c;
    const a = s.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, a)) || a;
    s.setAttribute("data-reader-md-src", i), s.setAttribute("loading", "lazy"), s.setAttribute("decoding", "async"), s.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function Ml(e, t, { inline: n = !1 } = {}) {
  D(() => {
    const r = e.current;
    if (!r) return;
    let o = !0;
    return r.textContent = t, (async () => {
      try {
        const { marked: s } = await ab(), { text: a, slots: i } = Ac(t, { bareLatex: !0 }), c = String(n ? s.parseInline(a, { async: !1 }) : s.parse(a, { async: !1 })), l = i.length ? await Nc(c, i) : c;
        o && cb(r, l, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e, t, n]);
}
const Pt = "draft";
function Qn(e) {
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
function lb({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = N([]), [s, a] = N(null), [i, c] = N(null), [l, u] = N(""), [d, f] = N({ status: "loading", message: "" }), [h, b] = N(0), w = _(() => b((M) => M + 1), []), p = A(t);
  p.current = t;
  const S = A(r);
  S.current = r, D(() => {
    if (o([]), a(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let M = !0;
    return e.list(t).then(
      (E) => {
        M && (o(Qn(E)), f({ status: "ready", message: "" }));
      },
      (E) => {
        if (!M) return;
        const R = E instanceof Error ? E.message : String(E);
        u(R), f({ status: "failed", message: R });
      }
    ), () => {
      M = !1;
    };
  }, [e, t, n, h]);
  const v = (M) => {
    throw u(M instanceof Error ? M.message : String(M)), M;
  }, y = _(async (M, E, R) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const $ = await e.create({ documentId: t, anchor: M, body: E, ...R ? { source: R } : {} }).catch(v);
    return p.current === t && o((F) => Qn([...F.filter((O) => O.id !== $.id), $])), $;
  }, [e, t]), g = _(async (M, E) => {
    if (!e) return null;
    u("");
    const R = await e.update(t, M, { body: E }).catch(v);
    return p.current === t && o(($) => Qn($.map((F) => F.id === R.id ? R : F))), R;
  }, [e, t]), k = _(async (M, E) => {
    if (e) {
      if (M === Pt) {
        if (!i) return;
        const R = await y(i, E);
        c(null), a({ id: R.id, editing: !1 });
        return;
      }
      await g(M, E), a({ id: M, editing: !1 });
    }
  }, [e, i, y, g]), x = _(async (M) => {
    if (M === Pt) {
      c(null), a(null);
      return;
    }
    e && (u(""), await e.remove(t, M).catch(v), o((E) => E.filter((R) => R.id !== M)), a((E) => (E == null ? void 0 : E.id) === M ? null : E));
  }, [e, t]), T = _(async (M, E) => {
    const R = S.current.find((F) => F.id === M);
    if (!e || !R) return;
    const $ = (F) => o((O) => Qn(O.map((H) => H.id === M ? { ...H, anchor: F } : H)));
    u(""), $(E);
    try {
      await e.update(t, M, { anchor: E });
    } catch (F) {
      if (p.current !== t) return;
      $(R.anchor), u(`便签没挪成：${F instanceof Error ? F.message : String(F)}`);
    }
  }, [e, t]), I = _((M) => {
    c(M), a({ id: Pt, editing: !0 });
  }, []), P = _(() => {
    a(null), c(null);
  }, []);
  return j(
    () => ({
      enabled: !!e,
      notes: r,
      open: s,
      setOpen: a,
      draft: i,
      error: l,
      setError: u,
      load: d,
      reload: w,
      create: y,
      save: k,
      updateBody: g,
      move: T,
      remove: x,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: x,
      startDraft: I,
      close: P
    }),
    [e, r, s, i, l, d, w, y, k, g, T, x, I, P]
  );
}
const ub = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function db(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(ub, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function xs({ body: e, onCite: t }) {
  const n = A(null);
  return Ml(n, j(() => db(e), [e])), /* @__PURE__ */ m(
    "div",
    {
      ref: n,
      className: "reader-note-body",
      "data-cites": t ? "true" : void 0,
      onClick: (r) => {
        var s, a, i;
        const o = (i = (a = (s = r.target).closest) == null ? void 0 : a.call(s, "sup.reader-note-cite")) == null ? void 0 : i.getAttribute("data-ref");
        o && t && t(o);
      }
    }
  );
}
function $o({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: s }) {
  const a = (e == null ? void 0 : e.id) ?? Pt, [i, c] = N((e == null ? void 0 : e.body) ?? ""), [l, u] = N(!1);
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
          /* @__PURE__ */ m(Sc, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ m(X, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ m(ht, { ...Ae, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ L("form", { className: "reader-note-edit", onSubmit: (f) => {
          f.preventDefault(), i.trim() && d(() => r.save(a, i.trim()));
        }, children: [
          /* @__PURE__ */ m(
            Un,
            {
              autoFocus: !0,
              rows: 5,
              value: i,
              placeholder: "记点什么（Markdown，公式写 $…$）",
              "aria-label": "笔记正文",
              onChange: (f) => c(f.target.value),
              onKeyDown: (f) => {
                f.key === "Enter" && (f.metaKey || f.ctrlKey) && (f.preventDefault(), i.trim() && d(() => r.save(a, i.trim())));
              }
            }
          ),
          /* @__PURE__ */ L("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ m(X, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: a, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ m(X, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ L(Me, { children: [
          /* @__PURE__ */ m(xs, { body: e.body, onCite: s }),
          /* @__PURE__ */ L("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ L(X, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ m(cs, { ...Ae, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ m("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ m(X, { className: "reader-note-icon", disabled: l, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ m(Ar, { ...Ae, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m(X, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ m(bc, { ...Ae, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ m("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
async function fb(e, t, n) {
  var i, c, l;
  if (n.threadId) {
    const u = await ((i = e.threads) == null ? void 0 : i.get(t, n.threadId));
    return ((l = (c = u == null ? void 0 : u.messages) == null ? void 0 : c.find(({ role: d }) => d === "assistant")) == null ? void 0 : l.text) ?? "";
  }
  if (!n.stored || !e.conversations) return "";
  const { conversationId: r, seq: o } = n.stored, { messages: s } = await e.conversations.messages(r, { beforeSeq: o + 3, limit: 3 }), a = s.filter((u) => u.seq > o).sort((u, d) => u.seq - d.seq)[0];
  return (a == null ? void 0 : a.role) === "assistant" ? a.text : "";
}
const Pl = ({ title: e, anchor: t }) => (e || t.selection || t.sourceText || `第 ${t.page} 页`).replace(/\s+/g, " ").trim(), ro = /* @__PURE__ */ new Map();
function hb({ mark: e, port: t, documentId: n, onOpen: r, onCite: o }) {
  const s = `${n}:${e.messageId ?? e.threadId ?? e.key}`, [a, i] = N(() => ro.get(s) ?? null), [c, l] = N("");
  D(() => {
    if (ro.has(s)) return;
    let d = !0;
    return fb(t, n, e).then(
      (f) => {
        f && ro.set(s, f), d && i(f);
      },
      (f) => {
        d && l(f instanceof Error ? f.message : String(f));
      }
    ), () => {
      d = !1;
    };
  }, [s]);
  const u = e.anchor.selection.trim();
  return /* @__PURE__ */ L(Me, { children: [
    u ? /* @__PURE__ */ m("p", { className: "reader-margin-quote", children: u }) : null,
    /* @__PURE__ */ m("p", { className: "reader-margin-question", children: Pl(e) }),
    a ? /* @__PURE__ */ m("div", { className: "reader-margin-answer", children: /* @__PURE__ */ m(xs, { body: a, onCite: o ?? void 0 }) }) : null,
    c || a !== null && !a ? /* @__PURE__ */ m("p", { className: "reader-margin-quiet", children: c ? `回答没读出来：${c}` : "这一问没有留下回答" }) : null,
    /* @__PURE__ */ m("div", { className: "reader-margin-words", children: /* @__PURE__ */ m(X, { className: "reader-margin-word", title: "打开提问窗，滚到这一问", onClick: r, children: "接着问" }) })
  ] });
}
function mb({ marks: e, pointOf: t, port: n, documentId: r, open: o, setOpen: s, onMark: a, onCite: i }) {
  return e.map((c) => {
    var p;
    const { page: l, pane: u, itemId: d, point: f } = c.anchor, h = `ask:${c.messageId ?? c.threadId ?? c.key}`, b = Pl(c), w = () => {
      s(null), a(c);
    };
    return {
      key: h,
      kind: "ask",
      page: l,
      pane: u,
      y: ((p = f ?? t(d, u, l)) == null ? void 0 : p.y) ?? 0,
      title: b,
      label: `问过：${b.slice(0, 80)}`,
      open: o === h,
      toggle: (S) => s(S ? h : null),
      body: () => /* @__PURE__ */ m(hb, { mark: c, port: n, documentId: r, onOpen: w, onCite: i }),
      away: w
    };
  });
}
const pb = 34, gb = 222, yb = 372, bb = 60, wb = 10, vb = 600, Oo = (e) => e === "wide" || e === "split";
function mr(e, t = "right") {
  const n = Math.min(yb, Math.floor(e) - bb);
  return n >= gb ? { room: "wide", side: t, width: n } : Math.floor(e) - wb >= pb ? { room: "slim", side: t, width: 0 } : { room: "none", side: "right", width: 0 };
}
function Il(e) {
  const t = e == null ? void 0 : e.closest(`.${mt}`);
  if (!e || !t) return mr(0);
  const n = e.closest(".reader-stage");
  if (n && n.clientWidth > 0 && n.clientWidth <= vb && !e.closest("[data-reader-spread]")) return { room: "split", side: "right", width: 0 };
  const r = e.getBoundingClientRect(), o = t.getBoundingClientRect();
  return !!e.closest("[data-reader-spread]") && r.left + r.width / 2 < o.left + o.width / 2 ? mr(r.left - o.left, "left") : mr(o.right - r.right);
}
function qa(e, t = null) {
  const n = /* @__PURE__ */ new Map(), r = (a, i) => {
    let c = i;
    for (const { key: l, at: u, height: d } of a) {
      const f = Math.max(u, c);
      n.set(l, f), c = f + d;
    }
    return c;
  }, o = e.findIndex(({ key: a }) => a === t);
  if (o < 0)
    return r(e, 0), n;
  let s = e[o].at;
  for (const { key: a, at: i, height: c } of e.slice(0, o).reverse())
    s = Math.min(i, s - c), n.set(a, s);
  return s < 0 ? r(e, 0) : r(e.slice(o), e[o].at), n;
}
function kb(e, { at: t, gap: n, open: r }) {
  const o = /* @__PURE__ */ new Map(), s = e.findIndex((l, u) => u > r && l.at + l.height / 2 >= t), a = s < 0 ? e.length : s;
  let i = t;
  for (const { key: l, at: u, height: d } of e.slice(0, a).reverse())
    i = Math.min(u, i - d), o.set(l, i);
  let c = t;
  for (const { key: l, at: u, height: d } of e.slice(a)) {
    const f = Math.max(u, c);
    o.set(l, f + n), c = f + d;
  }
  return o;
}
function Sb(e, t, n) {
  if (t.reduce((a, { height: i }) => a + i, 0) > n) return e;
  const o = new Map(e);
  let s = n;
  for (let a = t.length - 1; a >= 0; a -= 1) {
    const { key: i, height: c } = t[a], l = Math.min(o.get(i) ?? 0, s - c);
    o.set(i, l), s = l;
  }
  return o;
}
function Tb(e, t, { start: n, lane: r, end: o }) {
  const [s, a] = [Math.round(e) + 0.5, Math.round(t) + 0.5];
  return Math.abs(s - a) < 3 ? `M${n} ${a}H${o}` : `M${n} ${s}H${r}V${a}H${o}`;
}
const Eb = "retainpdf:reader:favorites:v1:", xb = 500, Ms = 2e3;
function Rs() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Al(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Eb}${t}` : "";
}
function Mb(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, Ms), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function Rn(e, t = Rs()) {
  const n = Al(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), s = [];
    for (const a of Array.isArray(r) ? r : []) {
      const i = Mb(a);
      i && !o.has(i.id) && (o.add(i.id), s.push(i));
    }
    return s;
  } catch {
    return [];
  }
}
const Do = /* @__PURE__ */ new Set();
function Rb(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Do.add(n), () => {
    Do.delete(n);
  };
}
function Nl(e, t, n) {
  const r = Al(e), o = t.slice(0, xb);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...Do]) s(e);
  return o;
}
function Pb(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, Ms);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function Ib(e, t, { storage: n = Rs(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Nb } = {}) {
  const s = Rn(e, n), a = `${t.text || ""}`.trim().slice(0, Ms), i = Math.floor(Number(t.page));
  return !a || !Number.isFinite(i) || i < 1 || Pb(s, a, i) ? s : Nl(e, [{ id: o(), text: a, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...s], n);
}
function Ab(e, t, n = Rs()) {
  return Nl(e, Rn(e, n).filter((r) => r.id !== t), n);
}
function Nb() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function _b(e) {
  const [t, n] = N(() => Rn(e));
  D(() => (n(Rn(e)), Rb(e, () => n(Rn(e)))), [e]);
  const r = _(
    (s) => n(Ib(e, s)),
    [e]
  ), o = _((s) => n(Ab(e, s)), [e]);
  return { favorites: t, add: r, remove: o };
}
const er = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function Lb(e, t) {
  const [n, r] = N([]), [o, s] = N(""), [a, i] = N({ status: "loading", message: "" }), [c, l] = N(0), u = _(() => l((b) => b + 1), []), d = A(0);
  D(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let b = !1;
    return e.list(t).then(
      (w) => {
        b || (r(w), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (w) => {
        if (b) return;
        const p = (w == null ? void 0 : w.status) === 404;
        i(p ? { status: "ready", message: "" } : { status: "failed", message: er(w) }), p || s(`高亮没读出来：${er(w)}`);
      }
    ), () => {
      b = !0;
    };
  }, [e, t, c]), D(() => {
    if (!o) return;
    const b = setTimeout(() => s(""), 4e3);
    return () => clearTimeout(b);
  }, [o]);
  const f = _(async (b) => {
    if (!e || !t) return null;
    d.current += 1;
    const w = { ...b, id: `pending-${d.current}`, createdAt: "" };
    r((p) => [...p, w]);
    try {
      const p = await e.create(t, b);
      return r((S) => S.map((v) => v.id === w.id ? p : v)), p;
    } catch (p) {
      return r((S) => S.filter((v) => v.id !== w.id)), s(er(p)), null;
    }
  }, [e, t]), h = _(async (b) => {
    if (!e || !t || b.startsWith("pending-")) return !1;
    let w;
    r((p) => (w = p.find((S) => S.id === b), p.filter((S) => S.id !== b)));
    try {
      return await e.remove(t, b), !0;
    } catch (p) {
      return (p == null ? void 0 : p.missing) === "highlight" ? !0 : (w && r((S) => [...S, w]), s(er(p)), !1);
    }
  }, [e, t]);
  return j(() => ({ highlights: n, add: f, remove: h, error: o, load: a, reload: u }), [n, f, h, o, a, u]);
}
const Pn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function _l(e, t) {
  const n = Pn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === Pn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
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
function Cb({ highlights: e, notes: t, favorites: n = [] }) {
  var a;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && _l(u, i)) ?? null;
    return c && r.add(c.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((l = i.rects[0]) == null ? void 0 : l.y) ?? 0,
      quote: Pn(i.text),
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
      y: ((a = i.anchor.point) == null ? void 0 : a.y) ?? 0,
      quote: Pn(i.anchor.selectedText),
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
      quote: Pn(i.text),
      body: "",
      highlight: null,
      note: null,
      favorite: i
    });
  const s = (i) => {
    var c, l, u;
    return ((c = i.highlight) == null ? void 0 : c.createdAt) || ((l = i.note) == null ? void 0 : l.createdAt) || ((u = i.favorite) == null ? void 0 : u.createdAt) || "";
  };
  return o.sort((i, c) => i.page - c.page || i.y - c.y || s(i).localeCompare(s(c)));
}
function tR(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const s = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((a) => s.includes(a));
  });
}
function $b(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function Ob(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function nR(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of $b(e)) {
    n.push(`## 第 ${r} 页`);
    for (const s of o) n.push(Ob(s));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const rR = "page", Db = "retainpdf:reader:annotation-draft:v1:", Ka = /* @__PURE__ */ new Map();
function Fb(e) {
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
function Bb(e) {
  const t = Ka.get(e);
  if (t) return t;
  const n = `${Db}${e}:`, r = e ? Fb(n) : /* @__PURE__ */ new Map(), o = {
    get: (s) => r.get(s) ?? null,
    set: (s, a) => {
      if (a ? r.set(s, a) : r.delete(s), !!e)
        try {
          a ? localStorage.setItem(n + s, JSON.stringify(a)) : localStorage.removeItem(n + s);
        } catch {
        }
    },
    keys: () => [...r.keys()]
  };
  return Ka.set(e, o), o;
}
const oo = (e, t) => e.trim() === t.trim();
function zb({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: s, updateBody: a, removeNote: i }) {
  const [c, l] = N({}), [u, d] = N({}), f = Bb(e), h = A({ documentId: e, annotations: n, notesLoad: r });
  h.current = { documentId: e, annotations: n, notesLoad: r };
  const b = A(/* @__PURE__ */ new Map()), w = A(/* @__PURE__ */ new Map()), p = A(/* @__PURE__ */ new Map()), S = A(/* @__PURE__ */ new Set()), v = _((x) => {
    const { key: T } = x, I = () => w.current.has(T) ? w.current.get(T) : (h.current.annotations.find((R) => R.key === T) ?? x).note, P = async () => {
      const R = f.get(T);
      if (!R || S.current.has(T)) return;
      const $ = I(), F = ($ == null ? void 0 : $.body) ?? "";
      let O = R.text.trim(), H = !1;
      if (!(oo(O, R.base) && !p.current.has(T)) && !oo(O, F)) {
        if (F.trim() && !oo(F, R.base) && F.trim() !== p.current.get(T) && (O = O ? `${F.trim()}

${O}` : F.trim(), H = !0), $)
          O ? w.current.set(T, await a($.id, O)) : x.highlight && (await i($), w.current.set(T, null));
        else if (O && x.highlight) {
          const { status: Z } = h.current.notesLoad;
          if (h.current.documentId === e && Z !== "ready") throw new Error(Z === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          w.current.set(T, await s(Ll(x.highlight), O));
        }
        p.current.set(T, O);
      }
      const V = f.get(T);
      V && V.text !== R.text ? f.set(T, { text: H ? `${O}

${V.text}` : V.text, base: O }) : f.set(T, null), H && d((Z) => ({ ...Z, [T]: (Z[T] ?? 0) + 1 }));
    }, M = (b.current.get(T) ?? Promise.resolve()).catch(() => {
    }).then(P).then(
      () => l((R) => {
        if (!(T in R)) return R;
        const { [T]: $, ...F } = R;
        return F;
      }),
      (R) => {
        throw l(($) => ({ ...$, [T]: R instanceof Error ? R.message : String(R) })), R;
      }
    );
    b.current.set(T, M);
    const E = () => {
      b.current.get(T) === M && (b.current.delete(T), w.current.delete(T));
    };
    return M.then(E, E), M;
  }, [e, f, s, a, i]), y = _(async (x) => {
    S.current.add(x.key);
    const T = b.current.get(x.key);
    if (!T) return x.note;
    let I = x.note;
    return await T.catch(() => {
    }).then(() => {
      w.current.has(x.key) && (I = w.current.get(x.key));
    }), I;
  }, []), g = _((x, T) => {
    if (!T) {
      S.current.delete(x);
      return;
    }
    f.set(x, null), l(({ [x]: I, ...P }) => P);
  }, [f]), k = t && o && r.status === "ready";
  return D(() => {
    if (k)
      for (const x of f.keys()) {
        const T = h.current.annotations.find((I) => I.key === x);
        T && v(T).catch(() => {
        });
      }
  }, [k, f]), j(() => ({ drafts: f, failures: c, merges: u, flush: v, close: y, closed: g }), [f, c, u, v, y, g]);
}
const Hb = 6e3;
function Ub(e) {
  const [t, n] = N(null), r = A(0), o = A(e);
  o.current = e, D(() => n(null), [e]), D(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), Hb);
    return () => clearTimeout(i);
  }, [t]);
  const s = _((i, c) => {
    r.current += 1;
    const l = r.current;
    n((u) => u ? { ...u, label: ` ${u.restores.length + 1} 条`, restores: [...u.restores, c], serial: l } : { label: i, restores: [c], failure: "", serial: l });
  }, []), a = _(() => {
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
  return { removed: t, offerUndo: s, undo: a };
}
const $n = "annotations", Cl = jt(null);
function Kn() {
  const e = St(Cl);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function jb() {
  var e;
  try {
    const t = Ye();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function Wb({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r, activePanel: o, shellEl: s } = Je(), a = j(jb, []), i = Lb(a.highlights, t), c = lb({ port: a.notes, documentId: t, resetKey: n }), { favorites: l, add: u, remove: d } = _b(n), f = j(
    () => Cb({ highlights: i.highlights, notes: c.notes, favorites: l }),
    [i.highlights, c.notes, l]
  ), h = A(0), b = A({}), [w, p] = N(null), [S, v] = N(null), [y, g] = N(null), { removed: k, offerUndo: x, undo: T } = Ub(n), [I, P] = N(""), [M, E] = N(null), [R, $] = N(!1), F = j(() => ({ host: M, setHost: E, taken: R, setTaken: $ }), [M, R]);
  D(() => {
    p(null), v(null), g(null), P("");
  }, [n]), D(() => {
    if (!I) return;
    const J = setTimeout(() => P(""), 4e3);
    return () => clearTimeout(J);
  }, [I]);
  const O = _((J, ae) => {
    h.current += 1, p({ key: J, from: ae, serial: h.current });
  }, []), { close: H, open: G } = c, V = _((J) => {
    g(J), J && (H(), v(null));
  }, [H]);
  D(() => {
    (G || S) && g(null);
  }, [G, S]);
  const Z = j(() => ({ open: y, setOpen: V }), [y, V]), ee = _((J) => {
    var W;
    const ae = `highlight:${J.id}`;
    H(), v(ae);
    const re = (W = s == null ? void 0 : s.closest(".reader-stage")) != null && W.querySelector(":scope > .reader-book") ? null : s;
    o !== $n && re && Oo(Il(re.querySelector($t(J.page, J.pane))).room) || (O(ae, "page"), r($n));
  }, [r, O, o, s, H]), oe = !!(a.notes && t), { create: Q, updateBody: ve, remove: be } = c, fe = _(async (J) => {
    await be(J.id);
    const ae = i.highlights.some((re) => _l(J, re)) ? "批注" : "笔记";
    x(ae, async () => {
      await Q(J.anchor, J.body, J.source);
    });
  }, [i.highlights, be, Q, x]), se = zb({
    documentId: t,
    canWrite: oe,
    annotations: f,
    notesLoad: c.load,
    highlightsReady: i.load.status === "ready",
    create: Q,
    updateBody: ve,
    removeNote: fe
  }), { add: Pe, remove: pe } = i, { drafts: ge, close: Se, closed: U } = se, z = _(async (J) => {
    var le;
    const { key: ae, highlight: re, favorite: W } = J;
    if (W) {
      d(W.id), x("收藏", async () => u(W));
      return;
    }
    let te = !1;
    try {
      const de = await Se(J);
      if (!re) {
        de && await fe(de), te = !0;
        return;
      }
      const ie = ((le = ge.get(ae)) == null ? void 0 : le.text.trim()) || (de == null ? void 0 : de.body) || "";
      de && await be(de.id);
      const we = (de == null ? void 0 : de.anchor) ?? Ll(re);
      te = await pe(re.id);
      let Ne = !te;
      if (!te && !de) return;
      x(te ? "高亮" : "批注", async () => {
        const { id: Ee, createdAt: Fe, ...xe } = re;
        if (!Ne && !await Pe(xe)) throw new Error("高亮没存成");
        Ne = !0, ie && await Q(we, ie, de == null ? void 0 : de.source);
      });
    } catch (de) {
      throw P(`没删成：${de instanceof Error ? de.message : String(de)}`), de;
    } finally {
      U(ae, te);
    }
  }, [d, u, fe, pe, be, Pe, Q, x, ge, Se, U]), C = _(async (J) => {
    const ae = f.find(({ note: re }) => (re == null ? void 0 : re.id) === J);
    ae != null && ae.note ? ae.highlight ? await fe(ae.note) : await z(ae) : await be(J);
  }, [f, be, fe, z]), K = j(() => ({ ...c, remove: C }), [c, C]), ce = !!(a.highlights && t), ue = j(
    () => ({ canHighlight: ce, canWrite: oe, highlights: i, notes: K, annotations: f, focus: w, point: O, editing: S, setEditing: v, annotate: ee, saver: se, remove: z, removed: k, undo: T, offerUndo: x, top: F, margin: Z, problem: I, bridge: b }),
    [ce, oe, i, K, f, w, O, S, ee, se, z, k, T, x, F, Z, I]
  );
  return /* @__PURE__ */ m(Cl.Provider, { value: ue, children: e });
}
const qb = un(function({ extensions: t }) {
  return /* @__PURE__ */ m(Wb, { children: /* @__PURE__ */ m(ob, { extensions: t }) });
});
function $l([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function Kb(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function Ol(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => $l(o, t));
}
function Vb(e, t, n = 0.06) {
  var b, w;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (b = e.sentenceBoxes) != null && b.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, s = r.map((p) => p[3] - p[1]).sort((p, S) => p - S), a = (w = e.sentenceBoxes) != null && w.length ? s[Math.floor(s.length / 2)] : 0;
  let i = Math.min(...r.map((p) => p[1])) - a * 2, c = Math.max(...r.map((p) => p[3])) + a * 2;
  o && (i = Math.max(i, o[1]), c = Math.min(c, o[3]));
  const l = Math.min(...r.map((p) => p[0]), (o == null ? void 0 : o[0]) ?? 1 / 0), u = Math.max(...r.map((p) => p[2]), (o == null ? void 0 : o[2]) ?? -1 / 0);
  if (i /= t.height, c /= t.height, c - i < n) {
    const p = (n - (c - i)) / 2;
    i = Math.max(0, i - p), c = Math.min(1, c + p);
  }
  const d = 0.015, f = Math.max(0, l / t.width - d), h = Math.max(0, i - d);
  return { left: f, top: h, width: Math.min(1, u / t.width + d) - f, height: Math.min(1, c + d) - h };
}
function Xb(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const Yb = 4200, Jb = 314, Gb = 1.1;
function Zb(e) {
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
function Qb({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = N(null);
  D(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const s = r ? Vb(t, r) : null;
  if (!t.page || !s || !r) return null;
  const a = Math.min(Jb, Math.round(s.width * r.width * Gb));
  return /* @__PURE__ */ L("div", { className: "reader-cite-preview", style: { width: a }, children: [
    /* @__PURE__ */ m(qn, { pdf: e, page: t.page, region: s, cssWidth: a, label: `第 ${t.page} 页上的出处` }),
    Ol(t, r).map((i, c) => /* @__PURE__ */ m("span", { className: "reader-cite-preview-box", style: Xb(i, s) }, c))
  ] });
}
function ew({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const s = A(null), a = !!(e && e.page === t && (e.pane ?? "source") === n);
  return D(() => {
    var l;
    if (!a) return;
    const i = (l = s.current) == null ? void 0 : l.querySelector("span"), c = setTimeout(() => {
      var u;
      return (u = i == null ? void 0 : i.scrollIntoView) == null ? void 0 : u.call(i, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(c);
  }, [a, e == null ? void 0 : e.serial]), !e || !a ? null : /* @__PURE__ */ m("div", { ref: s, className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((i, c) => /* @__PURE__ */ m("span", { style: { left: i.left * r, top: i.top * o, width: i.width * r, height: i.height * o } }, c)) }, e.serial);
}
function tw({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: s, visibleMode: a = "source" }) {
  const i = A(/* @__PURE__ */ new Map()), [c, l] = N(null), u = (e == null ? void 0 : e.citations) ?? null, d = A(/* @__PURE__ */ new Map()), f = A(() => null);
  f.current = (v) => {
    var g, k;
    const y = v.itemId ? n.find((x) => x.itemId === v.itemId) : null;
    return ((g = et(y, r, "source")) == null ? void 0 : g.pageSize) ?? ((k = r == null ? void 0 : r.source) == null ? void 0 : k.pages.find((x) => x.page === v.page)) ?? null;
  };
  const h = A(() => null);
  h.current = (v, y) => {
    const g = v.itemId ? n.find((T) => T.itemId === v.itemId) : null, k = et(g, r, "translated"), x = k && k.box.page === y ? tt(k, 1, 1) : null;
    return x ? [x] : null;
  };
  const b = _(async (v) => {
    const y = f.current(v);
    if (y || !v.page || !s) return y;
    const g = v.page;
    return d.current.has(g) || d.current.set(g, s.getPage(g).then((k) => k.getViewport({ scale: 1 }), () => null)), d.current.get(g);
  }, [s]);
  D(() => {
    if (!c) return;
    const v = setTimeout(() => l(null), Yb);
    return () => clearTimeout(v);
  }, [c]), D(() => {
    i.current.clear(), d.current.clear();
  }, [t, s]);
  const w = _((v) => {
    const y = Kb(v, a);
    if (!y) return;
    const { pane: g, page: k } = y;
    o(k, g, "出处");
    const x = Date.now();
    if (g === "translated") {
      const T = h.current(v, k);
      T ? l({ pane: g, page: k, boxes: T, serial: x }) : b(v).then((I) => l({ pane: g, page: k, boxes: I && v.blockBox ? [$l(v.blockBox, I)] : [], serial: x }));
      return;
    }
    b(v).then((T) => l({ pane: g, page: k, boxes: Ol(v, T), serial: x }));
  }, [o, b, a]), p = _(async (v) => {
    let y = i.current.get(v);
    !y && u && t && ([y] = await u(t, [v]).catch(() => []), y && i.current.set(v, y)), y && w(y);
  }, [u, t, w]);
  return { citations: j(() => u && t ? {
    resolve: async (v) => {
      const y = await u(t, v);
      for (const g of y) i.current.set(g.ref, g);
      return y.map(Zb);
    },
    open: (v) => {
      const y = i.current.get(v.ref);
      y && w(y);
    },
    preview: s ? (v) => {
      const y = i.current.get(v.ref);
      return y != null && y.page ? /* @__PURE__ */ m(Qb, { pdf: s, citation: y, sizeOf: b }) : null;
    } : void 0
  } : void 0, [u, t, w, s, b]), flash: c, openRef: u && t ? p : null };
}
async function Ps(e, { page: t, pane: n, region: r, canvas: o }) {
  var i;
  const s = e[n] ?? (n === "translated" ? await ((i = e.loadTranslated) == null ? void 0 : i.call(e)) ?? null : null);
  if (s) return Fg(s, t, r);
  const a = o ?? document.querySelector(`[${Le}="${n}"] [${_e}="${t}"] canvas`);
  if (!a) throw new Error(`第 ${t} 页还没画出来，翻到那一页再试`);
  return Bg(a, r);
}
const nw = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, Va = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function rw(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(nw, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, s) => `${o ? `${o} ` : ""}${s}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => ow(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function ow(e) {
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
    const o = t.slice(-1), s = r.charAt(0);
    t += Va.test(o) || Va.test(s) ? r : ` ${r}`;
  }
  return t;
}
const sw = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function Xa(e) {
  return sw.test(e);
}
function aw(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function iw(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (Xa(c.text) || aw(c.text));
  };
  if (!r(t)) return null;
  let o = t, s = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(s + 1); ) s += 1;
  let a = !1;
  for (let i = o; i <= s; i += 1) Xa(e[i].text) && (a = !0);
  if (!a) return null;
  for (; o < s && !e[o].text.trim(); ) o += 1;
  for (; s > o && !e[s].text.trim(); ) s -= 1;
  return [o, s];
}
function cw(e) {
  const t = e.filter((s) => s.right - s.left > 0.5 && s.bottom - s.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((s, a) => (s.top + s.bottom) / 2 - (a.top + a.bottom) / 2), r = [];
  for (const s of n) {
    const a = r.at(-1), i = a ? Ya(a) : null;
    i && lw(i, s) >= 0.5 * Math.min(i.bottom - i.top, s.bottom - s.top) ? a.push(s) : r.push([s]);
  }
  const o = [];
  for (const s of r) {
    const a = Ya(s), i = a.bottom - a.top, c = [...s].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: a.top, right: u.right, bottom: a.bottom });
    l && o.push(l);
  }
  return o;
}
function Ya(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function lw(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const Fo = ".textLayer, .reader-layout-page, .reader-html-page", tr = ".reader-layout-page", Ja = "svg.reader-layout-math";
function Bo(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function uw(e) {
  var t, n;
  return ((t = Bo(e.startContainer)) == null ? void 0 : t.closest(Fo)) ?? ((n = Bo(e.endContainer)) == null ? void 0 : n.closest(Fo)) ?? null;
}
const dw = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, fw = /^[\p{Script=Latin}\p{N}(\[$]/u;
function hw(e, t) {
  var a, i, c;
  let n = "", r = null, o = null, s = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${Ja}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, h;
    if (l.matches(Ja))
      u = `$${l.getAttribute("data-tex") || ""}$`, h = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const w = l.textContent || "", p = l.firstChild;
      let S = 0, v = w.length;
      p && p === e.startContainer && (S = e.startOffset), p && p === e.endContainer && (v = e.endOffset), u = w.slice(S, v), h = l.getAttribute("y");
      let y = 0;
      try {
        y = ((a = l.getComputedTextLength) == null ? void 0 : a.call(l)) || 0;
      } catch {
        y = 0;
      }
      f = d + y, S > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const b = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && b !== o) n += `

`;
    else if (r !== null && h !== r) n += `
`;
    else if (n && Number.isFinite(s) && Number.isFinite(d)) {
      const w = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - s > w * 0.2 && dw.test(n) && fw.test(u) && (n += " ");
    }
    n += u, r = h, o = b, s = f;
  }
  return n;
}
function mw(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = Bo(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(tr)) ?? (n != null && n.querySelector(tr) ? n : null);
  if (r) {
    const o = r.matches(tr) ? [r] : [...r.querySelectorAll(tr)].filter((s) => t.intersectsNode(s));
    if (o.length) return o.map((s) => hw(t, s)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Dl(e) {
  return rw(mw(e));
}
const pw = 4e3;
function gw(e, t, n) {
  if (e.length) {
    const o = Sp(e, n), s = o ? ws(e).find((a) => a.id === o) : null;
    if (s) return s.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function Ga(e) {
  var s, a;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((a = (s = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : s.closest) == null ? void 0 : a.call(s, `[${_e}]`)) ?? null;
  return r ? { text: Dl(e).slice(0, pw), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function zr(e, t, n, r, o) {
  let s = null, a = 0.15;
  for (const i of e) {
    const c = et(i, t, n);
    if (!c || c.box.page !== r) continue;
    const l = tt(c, 1, 1);
    if (!l) continue;
    const u = o.y < l.top ? l.top - o.y : o.y > l.top + l.height ? o.y - l.top - l.height : 0, d = o.x < l.left ? l.left - o.x : o.x > l.left + l.width ? o.x - l.left - l.width : 0, f = u + d * 0.25;
    (f < a || f === 0 && s === null) && (s = i, a = f);
  }
  return s;
}
function yw({
  pageElement: e,
  clientX: t,
  clientY: n,
  itemId: r,
  selection: o,
  regions: s,
  bookmarks: a,
  metadata: i = null
}) {
  if (!e) return null;
  const c = Number(e.getAttribute(_e)) || 0;
  if (c < 1) return null;
  const l = e.getAttribute(Le) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, h = (r ? s.find((b) => b.itemId === r) ?? null : null) ?? (d ? zr(s, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (h == null ? void 0 : h.itemId) ?? null,
    selection: o,
    sourceText: `${(h == null ? void 0 : h.source.text) || (h == null ? void 0 : h.markdown) || ""}`.trim(),
    translatedText: `${(h == null ? void 0 : h.translatedBlockText) || (h == null ? void 0 : h.translated.text) || ""}`.trim(),
    section: gw(a, s, (h == null ? void 0 : h.source.page) ?? c),
    point: d
  };
}
const bw = 50, zo = 1, ww = 200;
function vw(e, t) {
  const n = [];
  for (let r = 1; r <= t; r += 1) {
    const o = e.find((s) => {
      var a, i;
      return s.found && ((a = s.sentences) == null ? void 0 : a[0]) === r && ((i = s.sentences) == null ? void 0 : i[1]) === r;
    });
    if (!(o != null && o.sourceRange)) return [];
    n.push({ index: r, source: o.sourceRange, translated: o.translatedRange ?? null, boxes: o.sentenceBoxes ?? [] });
  }
  return n;
}
function Za(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function Qa(e, t, n) {
  const r = (i) => {
    const c = n ? t.slice(t.length - i) : t.slice(0, i);
    return n ? e.lastIndexOf(c) : e.indexOf(c);
  };
  let o = 0, s = t.length;
  for (; o < s; ) {
    const i = Math.floor((o + s + 1) / 2);
    r(i) >= 0 ? o = i : s = i - 1;
  }
  const a = o ? r(o) : -1;
  return { start: a, end: a + o, length: o };
}
const kw = 8;
function ei(e, t) {
  const n = Za(e), r = Za(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const s = Qa(n.chars, r, !1), a = Qa(n.chars, r, !0), i = Math.min(kw, r.length), c = s.length >= i, l = a.length >= i;
  return c && l && a.start >= s.start ? [n.at[s.start], n.at[a.end - 1] + 1] : c ? [n.at[s.start], e.length] : l ? [0, n.at[a.end - 1] + 1] : null;
}
function ti(e, t, n) {
  const r = e.filter((o) => {
    const s = o[n];
    return s && s[1] > t[0] && s[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function Sw(e, t, n, r, o, s = 0) {
  var l;
  if (!e.length) return null;
  if (n === "translated" && s > 0 && e.every((u) => u.translated)) {
    const u = Math.min(s - 1, Math.max(0, Math.floor(o * s)));
    return ((l = e.find((d) => d.translated[1] > u)) == null ? void 0 : l.index) ?? e[e.length - 1].index;
  }
  if (!t || !e.some((u) => u.boxes.length)) return null;
  const a = t[0] + r * (t[2] - t[0]), i = t[1] + o * (t[3] - t[1]);
  let c = null;
  for (const u of e)
    for (const [d, f, h, b] of u.boxes) {
      const w = i < f ? f - i : i > b ? i - b : 0, p = a < d ? d - a : a > h ? a - h : 0, S = w * 4 + p;
      (!c || S < c.distance) && (c = { index: u.index, distance: S });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function Tw(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - zo), s = Math.min(r, n[1] + zo);
  if (o <= 1 && s >= r) return e;
  const a = t[o - 1], i = t[s - 1], c = e.sourceText.slice(a.source[0], i.source[1]).trim(), l = a.translated && i.translated && e.translatedText ? e.translatedText.slice(a.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: s, count: r } };
}
function Ew(e, t, n) {
  if (e.selection) {
    const a = ei(e.sourceText, e.selection);
    if (a) return ti(t, a, "source");
    const i = t.every((c) => c.translated) ? ei(e.translatedText, e.selection) : null;
    return i ? ti(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), s = Sw(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return s ? [s, s] : null;
}
const xw = 1200;
function Mw(e, t, n = xw) {
  return Promise.race([Rw(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function Rw(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < ww) return e;
  const s = r.find((a) => a.itemId === e.itemId);
  if (!s || Ir(s)) return e;
  try {
    const [a] = await t(n, [e.itemId]), i = a != null && a.found ? a.sentenceCount ?? 0 : 0;
    if (i < 2 + zo || i > bw || a.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (b, w) => `${e.itemId}#${w + 1}`), l = vw(await t(n, c), i);
    if (!l.length) return e;
    const u = a.translatedText === e.translatedText ? l : l.map((b) => ({ ...b, translated: null })), d = et(s, o, e.pane), f = d ? tt(d, 1, 1) : null, h = Ew(e, u, { blockBox: a.blockBox ?? null, rect: f });
    return h ? Tw(e, u, h) : e;
  } catch {
    return e;
  }
}
function Pw(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${_e}]`);
    if (!o) continue;
    const s = Number(o.getAttribute(_e)) || 0, i = (o.closest(`[${Le}]`) ?? o).getAttribute(Le) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (s && c) return { page: s, pane: i, canvas: c, slot: o };
  }
  return null;
}
function Fl({ onDone: e, onCancel: t, then: n = "带进提问" }) {
  const [r, o] = N(null), s = A(null), a = A(null);
  D(() => {
    const l = (u) => {
      u.key === "Escape" && (u.preventDefault(), u.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", l, !0), () => window.removeEventListener("keydown", l, !0);
  }, [t]);
  const i = (l, u) => {
    const d = a.current;
    d && (d.style.pointerEvents = "none");
    try {
      return Pw(l, u);
    } finally {
      d && (d.style.pointerEvents = "");
    }
  }, c = r ? { left: Math.min(r.from.x, r.to.x), top: Math.min(r.from.y, r.to.y), width: Math.abs(r.to.x - r.from.x), height: Math.abs(r.to.y - r.from.y) } : null;
  return /* @__PURE__ */ L(
    "div",
    {
      ref: a,
      className: "reader-ask-crop",
      role: "presentation",
      onContextMenu: (l) => {
        l.preventDefault(), t();
      },
      onPointerDown: (l) => {
        var d, f;
        if (l.button !== 0) return;
        const u = i(l.clientX, l.clientY);
        u && (s.current = u, (f = (d = l.currentTarget).setPointerCapture) == null || f.call(d, l.pointerId), o({ from: { x: l.clientX, y: l.clientY }, to: { x: l.clientX, y: l.clientY } }));
      },
      onPointerMove: (l) => {
        r && o({ from: r.from, to: { x: l.clientX, y: l.clientY } });
      },
      onPointerUp: (l) => {
        const u = s.current, d = r == null ? void 0 : r.from;
        if (s.current = null, o(null), !u || !d) return;
        const f = Dg(u.canvas.getBoundingClientRect(), d, { x: l.clientX, y: l.clientY });
        f && e({ page: u.page, pane: u.pane, region: f, canvas: u.canvas, point: { x: d.x, y: d.y, target: u.slot } });
      },
      children: [
        /* @__PURE__ */ L("p", { className: "reader-ask-crop-hint", children: [
          "在书页上拖出一块，松开就",
          n,
          " · Esc 取消"
        ] }),
        c ? /* @__PURE__ */ m("div", { className: "reader-ask-crop-box", style: c }) : null
      ]
    }
  );
}
const ni = 5e4, Iw = 2e4;
function so(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function oR(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function Aw(e, t = null) {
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
function Nw(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function Bl(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function sR(e, t) {
  var r;
  const n = Bl(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function aR(e) {
  var o, s;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((s = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : s.trim()) || null;
}
function _w(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((s) => s.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Lw(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Lw(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Cw(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const s = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const a = _w(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: Nw(o.selection, n),
        ...a ? { marks: { rewrote: a } } : {}
      };
    }
    return o.role === "side_summary" ? {
      id: o.message_id,
      role: "assistant",
      text: `**深挖的结论**

${o.text}`,
      marks: { sideSummary: { sideId: o.side_conversation_id }, ...s }
    } : {
      id: o.message_id,
      role: "assistant",
      text: o.text,
      thought: o.thought,
      usage: o.usage ?? null,
      ...s.compactedBefore ? { marks: s } : {}
    };
  });
}
function $w(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, s = (o == null ? void 0 : o.document_id) || t || null, a = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: s, session_id: a }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: so(e.question.text, ni), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: so(e.answer.text, ni),
      thought: e.answer.thought ? so(e.answer.thought, Iw) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function Ow(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function Dw(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function Fw(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function Bw(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const zw = 50, zl = 2, ao = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function Hw() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function ri(e) {
  var n, r, o, s;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((s = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : s.reason) || (e instanceof Error ? e.message : "")}`;
}
function Uw({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [s, a] = N(!1), [i, c] = N(ao), [l, u] = N(!1), [d, f] = N(""), [h, b] = N("idle"), [w, p] = N(null), [S, v] = N(0), [y, g] = N([]), k = _((U) => {
    p(U), g([]);
  }, []), x = _((U) => g((z) => [...z, U].slice(-zl)), []), [T, I] = N(() => /* @__PURE__ */ new Map()), P = A(/* @__PURE__ */ new Set()), M = A(/* @__PURE__ */ new Map()), E = (U) => {
    if (!U) return null;
    const z = M.current.get(U);
    return z || (R.current.records.some((C) => C.message_id === U) ? U : null);
  }, R = A(i);
  R.current = i;
  const $ = A(t);
  $.current = t;
  const F = A(0), O = _(async (U, z, C, K = []) => {
    if (!r) return;
    const ce = await r.messages(U.conversation_id, { limit: zw, ...C ? { beforeSeq: C } : {} }), ue = [...ce.messages, ...K];
    F.current += 1;
    const J = {
      conversation: U,
      main: z ?? U,
      records: ue,
      compactions: ce.compactions || [],
      hasMore: ce.has_more,
      key: `${U.conversation_id}:${F.current}`,
      initial: Cw(ue, ce.compactions || [], $.current.documentId)
    };
    R.current = J, c(J);
  }, [r]), H = _(async () => {
    a(!0);
    const U = R.current.conversation;
    if (!(!r || (U == null ? void 0 : U.kind) === "main" && U.status !== "archived")) {
      u(!0), f("");
      try {
        const z = await r.main($.current.documentId || void 0);
        await O(z, z);
      } catch (z) {
        f(z instanceof Error ? z.message : String(z));
      } finally {
        u(!1);
      }
    }
  }, [r, O]), G = _((U) => {
    k(U), H();
  }, [H]), V = A(t.documentId);
  D(() => {
    V.current !== t.documentId && (V.current = t.documentId, R.current = ao, c(ao), k(null), I(/* @__PURE__ */ new Map()), M.current.clear(), s && H());
  }, [t.documentId, s, H]);
  const Z = _(async () => {
    const U = R.current, z = U.records[0];
    if (!(!U.conversation || !z || !U.hasMore)) {
      u(!0);
      try {
        await O(U.conversation, U.main, z.seq, U.records);
      } finally {
        u(!1);
      }
    }
  }, [O]), ee = _(async (U) => {
    const z = () => R.current.records.some((C) => C.message_id === U);
    for (let C = 0; C < 20 && !z() && R.current.hasMore; C += 1) await Z();
    for (const [C, K] of M.current) if (K === U) return C;
    return z() ? U : null;
  }, [Z]), oe = _(async (U) => {
    const C = R.current.conversation;
    if (!r || !C) return;
    for (const re of U.memoryIds) P.current.add(re);
    let K = U.memoryIds;
    if (!K.length && o && U.startedAt) {
      const re = Dw(
        await o.list({ source_conversation_id: C.conversation_id, created_after: Ow(U.startedAt) }).catch(() => []),
        P.current
      );
      for (const te of re) P.current.add(te.id);
      K = re.map((te) => te.id);
      const W = U.answerId;
      re.length && W && I((te) => new Map(te).set(W, re));
    }
    const ce = $w({ ...U, memoryIds: K }, $.current.documentId, Hw(), E(U.editedFrom));
    let ue;
    try {
      ue = await r.append(C.conversation_id, ce);
    } catch (re) {
      if (C.kind !== "side" || !/ask_conversation_not_open/.test(ri(re))) throw re;
      await r.reopen(C.conversation_id), ue = await r.append(C.conversation_id, ce);
    }
    const [J, ae] = ue.messages;
    U.questionId && J && M.current.set(U.questionId, J.message_id), U.answerId && ae && M.current.set(U.answerId, ae.message_id), c((re) => {
      var W;
      return ((W = re.conversation) == null ? void 0 : W.conversation_id) === C.conversation_id ? { ...re, conversation: ue.conversation, records: [...re.records, ...ue.messages] } : re;
    }), n == null || n(ue.messages), ue.compaction_due && C.kind === "main" && r.compact(C.conversation_id).then(() => v((re) => re + 1), () => {
    });
  }, [r, o, n]), Q = _(async (U) => {
    const z = R.current.conversation, C = E(U);
    if (!r || !z || !C) return null;
    try {
      await r.supersede(z.conversation_id, C);
    } catch (ue) {
      if (!/ask_message_superseded/.test(ri(ue))) throw ue;
    }
    const K = R.current.records.find((ue) => ue.message_id === C), ce = R.current.records.findIndex((ue) => ue.message_id === C);
    return c((ue) => ({ ...ue, records: ue.records.map((J, ae) => ae >= ce && ce >= 0 && !J.superseded_at ? { ...J, superseded_at: "now" } : J) })), (K == null ? void 0 : K.selection) ?? null;
  }, [r]), ve = _((U) => {
    oe(U).catch((z) => f(`这一轮没存上：${z instanceof Error ? z.message : String(z)}`));
  }, [oe]), be = _(async (U) => {
    var K;
    const z = R.current, C = z.main;
    if (!(!r || !C || ((K = z.conversation) == null ? void 0 : K.kind) !== "main")) {
      f("");
      try {
        const ce = Fw(z.records, U), ue = await r.fork({
          parent_id: C.conversation_id,
          ...ce ? { forked_from_message_id: ce } : {},
          title: Bw(U.text),
          ...$.current.documentId ? { document_id: $.current.documentId } : {}
        });
        await O(ue, C);
      } catch (ce) {
        f(`开不了副对话：${ce instanceof Error ? ce.message : String(ce)}`);
      }
    }
  }, [r, O]), fe = _(async (U) => {
    const z = R.current.main;
    if (r)
      try {
        await O(await r.get(U), z);
      } catch (C) {
        f(`打不开副对话：${C instanceof Error ? C.message : String(C)}`);
      }
  }, [r, O]), se = _(async () => {
    const U = R.current.main;
    U && await O(U, U).catch(() => {
    });
  }, [O]), Pe = _(async () => {
    const U = R.current.conversation;
    if (!(!r || (U == null ? void 0 : U.kind) !== "side")) {
      b("busy");
      try {
        await r.close(U.conversation_id), b("idle"), await se();
      } catch {
        b("failed");
      }
    }
  }, [r, se]), pe = _(async () => r != null && r.archived ? r.archived($.current.documentId) : [], [r]), ge = _(async (U) => {
    f(""), k(null);
    try {
      await O(U, R.current.main);
    } catch (z) {
      f(`打不开这个对话：${z instanceof Error ? z.message : String(z)}`);
    }
  }, [O, k]), Se = _(async () => {
    const U = R.current.main;
    if (!r || !U) return;
    await r.archive(U.conversation_id);
    const z = await r.main($.current.documentId || void 0);
    await O(z, z);
  }, [r, O]);
  return {
    visible: s,
    view: i,
    loading: l,
    error: d,
    pending: w,
    compacted: S,
    setPending: k,
    extras: y,
    addExtra: x,
    closingSide: h,
    notices: T,
    persistent: !!r,
    openMain: H,
    ask: G,
    close: _(() => a(!1), []),
    loadEarlier: Z,
    locate: ee,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: E,
    onTurn: ve,
    rewrite: Q,
    fork: be,
    openSide: fe,
    backToMain: se,
    closeSide: Pe,
    archiveMain: Se,
    listArchived: pe,
    viewArchived: ge,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function oi(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const s = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", a = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = Aw({ item_ids: [], ...r, page: o, pane: s }, n(a, s, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80), stored: { conversationId: e.conversation_id, seq: e.seq } };
}
function jw({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, s] = N([]), a = A(0), i = A(r);
  i.current = r;
  const c = () => (a.current += 1, a.current);
  D(() => {
    var h, b;
    if (s([]), !e || !t) return;
    let d = !1;
    const f = (w) => {
      !d && w.length && s((p) => [...p, ...w]);
    };
    return (h = e.threads) == null || h.list(t).then(
      (w) => f(w.map((p) => ({ key: c(), anchor: p.anchor, threadId: p.threadId, title: p.title }))),
      () => {
      }
    ), (b = e.conversations) == null || b.bookMessages(t).then(
      (w) => f(w.map((p) => oi(p, c(), i.current)).filter((p) => !!p)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = _((d) => {
    const f = d.filter((h) => !h.document_id || h.document_id === t).map((h) => oi(h, c(), i.current)).filter((h) => !!h);
    f.length && s((h) => [...h.filter((b) => !f.some((w) => w.messageId === b.messageId)), ...f]);
  }, [t]), u = _((d) => s((f) => f.filter((h) => h.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function Ww(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function qw(e, t, n) {
  var o;
  const r = Bl(e);
  if (r) {
    const s = r.pane === "source" ? "source" : "translated", a = ((o = r.item_ids) == null ? void 0 : o[0]) ?? null;
    return {
      page: r.page,
      pane: s,
      ...r.translation_version ? { translationVersion: r.translation_version } : {},
      itemId: a,
      point: t(a, s, r.page),
      selectedText: r.selected_text || ""
    };
  }
  return e.page ? { page: e.page, pane: n, itemId: null, point: null, selectedText: "" } : null;
}
function Kw({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ m(Hn, { ...Ae, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const s = e(r), a = (o.selection || o.text).trim();
      s && a && n(s, a, t(o.questionId));
    }
  };
}
function Vw({ saved: e, onShow: t, onDone: n }) {
  return D(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ m("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ L(Me, { children: [
    /* @__PURE__ */ m(Hn, { ...Ae, "aria-hidden": !0 }),
    /* @__PURE__ */ L("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ m(X, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ L("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const Xw = dn(() => import("./ReaderAskPanel-Bp01e1fY.js"));
function Yw({
  port: e,
  notes: t,
  documentId: n,
  jobId: r,
  versionId: o,
  regions: s,
  metadata: a,
  bookmarks: i,
  hoveredItemId: c,
  resetKey: l,
  goToPage: u,
  pageCount: d,
  editBlock: f,
  jumpToBlock: h,
  pdfDocuments: b,
  loadTranslatedPdf: w,
  currentPage: p,
  visibleMode: S,
  activePanel: v = null,
  panelHost: y = null
}) {
  const g = j(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), k = _((q, B, Y) => {
    const ne = q ? s.find((me) => me.itemId === q) : null, he = ne ? et(ne, a, B) : null, Re = he && he.box.page === Y ? tt(he, 1, 1) : null;
    return Re ? { x: Re.left, y: Re.top } : null;
  }, [s, a]), x = jw({ port: e, documentId: n, resetKey: l, pointOf: k }), T = Uw({ port: e, book: g, onAppended: x.addRecords }), I = tw({ port: e, jobId: r, regions: s, metadata: a, goToPage: u, pdf: b.source, visibleMode: S }), [P, M] = N(null), [E, R] = N(null), $ = _(
    (q, B, Y, ne) => yw({
      pageElement: (q == null ? void 0 : q.closest(`[${_e}]`)) ?? null,
      clientX: B,
      clientY: Y,
      itemId: c(),
      selection: ne,
      regions: s,
      bookmarks: i,
      metadata: a
    }),
    [c, s, i, a]
  ), F = _(() => {
    var B;
    const q = Ga(((B = globalThis.getSelection) == null ? void 0 : B.call(globalThis)) ?? null);
    return !q.text || !q.element || !q.rect ? null : $(q.element, q.rect.left + q.rect.width / 2, q.rect.top + q.rect.height / 2, q.text);
  }, [$]), [O, H] = N(null), [G, V] = N(null), Z = A({ visible: T.visible, pending: T.pending, legacy: E });
  Z.current = { visible: T.visible, pending: T.pending, legacy: E };
  const ee = A(0), oe = _((q) => {
    const B = ++ee.current;
    Mw(q, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then((Y) => {
      B === ee.current && Q(Y);
    });
  }, [e, r, s, a, T.ask]), Q = (q) => {
    const { visible: B, pending: Y, legacy: ne } = Z.current;
    if (B && !ne && Y && !Jw(Y, q)) {
      H(q);
      return;
    }
    H(null), R(null), T.ask(q);
  };
  D(() => {
    (!T.pending || !T.visible) && H(null);
  }, [T.pending, T.visible]);
  const ve = j(() => O ? {
    label: Gw(O),
    replace: () => {
      H(null), T.setPending(O);
    },
    ...T.extras.length < zl ? {
      add: () => {
        H(null), T.addExtra(O);
      }
    } : {},
    dismiss: () => H(null)
  } : null, [O, T.extras.length, T.setPending, T.addExtra]);
  D(() => {
    if (!e) return;
    const q = (B) => {
      var he;
      if (B.key !== "?" || B.metaKey || B.ctrlKey || B.altKey || B.defaultPrevented) return;
      const Y = B.target;
      if ((he = Y == null ? void 0 : Y.closest) != null && he.call(Y, "input, textarea, select, [contenteditable='true']")) return;
      const ne = F();
      ne && (B.preventDefault(), B.stopImmediatePropagation(), oe(ne));
    };
    return window.addEventListener("keydown", q, !0), () => window.removeEventListener("keydown", q, !0);
  }, [e, F, oe]);
  const be = A(b);
  be.current = b;
  const fe = A(w);
  fe.current = w;
  const se = _(async ({ page: q, pane: B, region: Y, canvas: ne }) => {
    const he = await Ps({ ...be.current, loadTranslated: () => {
      var Re;
      return ((Re = fe.current) == null ? void 0 : Re.call(fe)) ?? Promise.resolve(null);
    } }, { page: q, pane: B, region: Y, canvas: ne });
    return new File([he], zg(q, Y), { type: "image/png" });
  }, []), [Pe, pe] = N(null), ge = A(T.pending);
  ge.current = T.pending;
  const Se = j(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ m(qd, { ...Ae, "aria-hidden": !0 }),
    run: () => {
      const q = ge.current, B = (q == null ? void 0 : q.pane) || (S === "translated" ? "translated" : "source");
      return se({ page: (q == null ? void 0 : q.page) || p() || 1, pane: B, region: Or });
    }
  }], [se, p, S]), [U, z] = N(!1), [C, K] = N(""), ce = _(async (q) => {
    z(!1), K("");
    try {
      const B = await se(q), Y = $(q.point.target, q.point.x, q.point.y, "");
      pe((ne) => ({ id: ((ne == null ? void 0 : ne.id) || 0) + 1, files: [B] })), Y ? oe({ ...Y, itemId: null, sourceText: "", translatedText: "" }) : T.openMain();
    } catch (B) {
      K(B instanceof Error ? B.message : String(B));
    }
  }, [se, $, oe]), ue = _(() => z(!1), []), J = _(() => {
    K(""), z((q) => !q);
  }, []), ae = _(async (q) => {
    if (q.threadId && (e != null && e.threads) && n) {
      try {
        const B = await e.threads.get(n, q.threadId);
        R({ anchor: B.anchor || q.anchor, messages: B.messages || [], mark: q });
      } catch {
        R({ anchor: q.anchor, messages: [], mark: q });
      }
      return;
    }
    await re(q.messageId);
  }, [e, n]), re = async (q) => {
    R(null), await T.openMain();
    const B = q ? await T.locate(q) : null;
    B && V((Y) => ({ id: B, serial: ((Y == null ? void 0 : Y.serial) || 0) + 1 }));
  }, W = A(re);
  W.current = re;
  const te = _((q) => {
    var B;
    return void W.current((B = q.source) == null ? void 0 : B.messageId);
  }, []), le = j(() => t.enabled ? Kw({
    anchorOf: (q) => qw(q, k, S === "translated" ? "translated" : "source"),
    sourceOf: (q) => {
      var ne;
      const B = (ne = T.view.conversation) == null ? void 0 : ne.conversation_id, Y = q ? T.storedIdOf(q) : null;
      return B && Y ? { conversationId: B, messageId: Y } : null;
    },
    save: (q, B, Y) => {
      t.create(q, B, Y).then(
        (ne) => M((he) => ({ note: ne, error: "", serial: ((he == null ? void 0 : he.serial) || 0) + 1 })),
        (ne) => M((he) => ({ note: null, error: ne instanceof Error ? ne.message : String(ne), serial: ((he == null ? void 0 : he.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, k, S, T.view.conversation, T.storedIdOf]), de = _((q) => {
    u(q.anchor.page, q.anchor.pane, "笔记"), t.setOpen({ id: q.id, editing: !1 }), M(null);
  }, [u, t.setOpen]), ie = _((q) => {
    var ne;
    if (!e) return [];
    const B = Ga(((ne = globalThis.getSelection) == null ? void 0 : ne.call(globalThis)) ?? null), Y = $(q.target, q.clientX, q.clientY, B.element ? B.text : "");
    return Y ? [{
      key: "ask",
      label: Y.selection ? "问这段" : "在这里提问",
      hint: Y.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: Y.selection ? "提问" : void 0,
      onSelect: () => oe(Y)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        K(""), z(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !Y.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(Ww(Y, o))
    }] : []] : [];
  }, [e, $, oe, t.enabled, t.startDraft, o]), we = E ? {
    anchor: E.anchor,
    messages: E.messages,
    onClose: () => R(null),
    onDelete: e != null && e.threads && E.mark.threadId ? () => {
      e.threads.remove(n, E.mark.threadId).catch(() => {
      }), x.removeMark(E.mark.key), R(null);
    } : void 0
  } : null, Ne = j(() => f ? (q, B) => {
    f(q, B ?? void 0), requestAnimationFrame(() => h(q, "translated"));
  } : null, [f, h]), Ee = _((q) => ll(s, q), [s]), [Fe, xe] = N(0), Ze = _(({ mode: q, width: B }) => {
    xe(q === "dock" ? Math.round(B) : 0);
  }, []), ot = !T.persistent || !!T.view.conversation || !!T.error, [st, pt] = N(0);
  D(() => {
    if (!T.visible) return;
    pt(p());
    let q = 0;
    const B = () => {
      window.clearTimeout(q), q = window.setTimeout(() => pt(p()), 200);
    };
    return document.addEventListener("scroll", B, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", B, { capture: !0 }), window.clearTimeout(q);
    };
  }, [T.visible, p]);
  const Be = e && (T.visible && ot || E) ? /* @__PURE__ */ m(zn, { fallback: null, children: /* @__PURE__ */ m(
    Xw,
    {
      port: e,
      jobId: r,
      book: g,
      ask: T,
      legacy: we,
      onShowSelection: ({ page: q, pane: B }) => u(q, B, "提问"),
      onJumpToPage: (q) => u(q, void 0, "提问"),
      pageCount: d,
      onLayout: Ze,
      dockTaken: v !== null,
      dockHost: y,
      onEditBlock: Ne,
      canEditBlock: Ee,
      attachTools: Se,
      attachRequest: Pe,
      reading: st > 0 ? { page: st, pane: S === "translated" ? "translated" : "source" } : null,
      contextOffer: ve,
      focusMessage: G,
      extraAnswerActions: le ? [le] : void 0,
      citations: I.citations
    }
  ) }) : null, Ke = _(() => M(null), []), Ve = U || C || P ? /* @__PURE__ */ L(Me, { children: [
    U ? /* @__PURE__ */ m(Fl, { onDone: (q) => void ce(q), onCancel: ue }) : null,
    C ? /* @__PURE__ */ L("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => K(""), children: [
      "截图没成：",
      C
    ] }) : null,
    /* @__PURE__ */ m(Vw, { saved: P, onShow: de, onDone: Ke })
  ] }) : null, Qe = T.visible && ot || !!E, ye = T.close, Vt = _(() => {
    if (Qe) {
      R(null), ye();
      return;
    }
    T.openMain();
  }, [Qe, ye, T.openMain]);
  return { marks: x.marks, pointOf: k, onMark: ae, menuItems: ie, panel: Be, overlay: Ve, cropping: U, toggleCrop: J, open: T.openMain, toggle: Vt, showing: Qe, reserveRight: Qe ? Fe : 0, enabled: !!e, backToConversation: te, citationFlash: I.flash, openCitation: I.openRef };
}
function Jw(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function Gw(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const Zw = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function Qw() {
  const e = Je(), t = j(() => {
    try {
      return Ye().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r, margin: o } = Kn(), s = Yw({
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
  }), { marks: a, pointOf: i, onMark: c, menuItems: l, panel: u, overlay: d, cropping: f, toggleCrop: h, enabled: b, toggle: w, showing: p, reserveRight: S, backToConversation: v, citationFlash: y, openCitation: g } = s;
  D(() => (r.current = b ? { backToConversation: v, openCitation: g } : {}, () => {
    r.current = {};
  }), [r, b, v, g]);
  const { documentId: k } = e, x = j(
    () => t ? mb({ marks: a, pointOf: i, port: t, documentId: k, open: o.open, setOpen: o.setOpen, onMark: c, onCite: g }) : [],
    [a, i, t, k, o, c, g]
  ), T = j(() => b ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: cs,
      pressed: p,
      onClick: w
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Kd,
      place: "bottom",
      pressed: f,
      onClick: h
    }],
    menuItems: l,
    margin: x,
    // 点了回答里的出处角标：原文栏那一页上那几句亮几秒（只看译文时是译文栏整段）。
    pageLayer: y ? ({ page: I, width: P, height: M, pane: E }) => /* @__PURE__ */ m(ew, { flash: y, page: I, pane: E, width: P, height: M }) : void 0,
    shortcuts: Zw,
    reserveRight: S,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: f
  } : {}, [b, l, x, w, p, S, f, h, y]);
  return ct(T), /* @__PURE__ */ L(Me, { children: [
    u,
    d
  ] });
}
const ev = { id: "ask", title: "提问", Component: Qw };
function tv({ entry: e, saver: t, focused: n, onDone: r }) {
  const { drafts: o, flush: s } = t, a = t.failures[e.key], [i, c] = N(() => {
    var f;
    return ((f = o.get(e.key)) == null ? void 0 : f.text) ?? e.body;
  }), l = A({ entry: e, flush: s });
  l.current = { entry: e, flush: s };
  const u = A(!1), d = async (f) => {
    try {
      await s(e), f && !o.get(e.key) && r(e.key);
    } catch {
    }
  };
  return D(() => () => {
    l.current.flush(l.current.entry).catch(() => {
    });
  }, []), /* @__PURE__ */ L("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ m(
      Un,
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
          var h;
          c(f.target.value), o.set(e.key, { text: f.target.value, base: ((h = o.get(e.key)) == null ? void 0 : h.base) ?? e.body });
        },
        onBlur: () => void d(document.hasFocus()),
        onKeyDown: (f) => {
          $r(f.nativeEvent) || (f.key === "Escape" || f.key === "Enter" && (f.metaKey || f.ctrlKey)) && (f.preventDefault(), f.stopPropagation(), d(!0));
        }
      }
    ),
    a ? /* @__PURE__ */ L("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      a
    ] }) : null
  ] });
}
function nv({ entry: e, writing: t, focused: n, state: r, onDone: o }) {
  var f;
  const { saver: s, setEditing: a, remove: i, bridge: c, canWrite: l } = r, u = (f = e.note) != null && f.source && c.current.backToConversation ? e.note : null, d = e.quote ? /* @__PURE__ */ m("p", { className: "reader-margin-quote", children: e.quote }) : null;
  return t ? /* @__PURE__ */ L(Me, { children: [
    d,
    /* @__PURE__ */ m(tv, { entry: e, saver: s, focused: n, onDone: o }, s.merges[e.key] ?? 0)
  ] }) : /* @__PURE__ */ L(Me, { children: [
    d,
    /* @__PURE__ */ m(
      "div",
      {
        className: "reader-margin-text",
        onClick: (h) => {
          var b, w;
          !l || h.target.closest("a, sup.reader-note-cite") || ((w = (b = globalThis.getSelection) == null ? void 0 : b.call(globalThis)) == null ? void 0 : w.isCollapsed) === !1 || a(e.key);
        },
        children: /* @__PURE__ */ m(xs, { body: e.body, onCite: (h) => {
          var b, w;
          return (w = (b = c.current).openCitation) == null ? void 0 : w.call(b, h);
        } })
      }
    ),
    /* @__PURE__ */ L("div", { className: "reader-margin-words", children: [
      l ? /* @__PURE__ */ m(X, { className: "reader-margin-word", onClick: () => a(e.key), children: "改" }) : null,
      /* @__PURE__ */ m(X, { className: "reader-margin-word", onClick: () => void i(e).catch(() => {
      }), children: "删" }),
      u ? /* @__PURE__ */ m(X, { className: "reader-margin-word", title: "打开对话，滚到存这条笔记的那一问", onClick: () => {
        var h, b;
        return (b = (h = c.current).backToConversation) == null ? void 0 : b.call(h, u);
      }, children: "回到对话" }) : null
    ] })
  ] });
}
function rv({ notes: e }) {
  const [t, n] = N(""), r = A(!1), o = async () => {
    if (!r.current) {
      if (!t.trim()) {
        e.close();
        return;
      }
      r.current = !0, await e.save(Pt, t.trim()).catch(() => {
      }), r.current = !1;
    }
  };
  return /* @__PURE__ */ L("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ m(
      Un,
      {
        autoFocus: !0,
        rows: 3,
        value: t,
        placeholder: "写点什么（Markdown，公式写 $…$）",
        "aria-label": "笔记",
        onChange: (s) => n(s.target.value),
        onBlur: () => {
          document.hasFocus() && o();
        },
        onKeyDown: (s) => {
          $r(s.nativeEvent) || (s.key === "Escape" || s.key === "Enter" && (s.metaKey || s.ctrlKey)) && (s.preventDefault(), s.stopPropagation(), o());
        }
      }
    ),
    e.error ? /* @__PURE__ */ L("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      e.error
    ] }) : null
  ] });
}
function ov() {
  const { activePanel: e } = Je(), { annotations: t, notes: n, editing: r, setEditing: o, saver: s, remove: a, bridge: i, canWrite: c } = Kn(), { open: l, draft: u, setOpen: d, close: f } = n, h = e === $n;
  return j(() => {
    var v;
    if (!c) return [];
    const b = { saver: s, setEditing: o, remove: a, bridge: i, canWrite: c }, w = (y) => {
      var g, k;
      return (k = (g = i.current).backToConversation) == null ? void 0 : k.call(g, y);
    }, p = (y) => {
      var g, k;
      return (k = (g = i.current).openCitation) == null ? void 0 : k.call(g, y);
    }, S = t.flatMap((y) => {
      var H;
      const { key: g, note: k, page: x, pane: T, y: I } = y, P = !h && r === g, M = !h && !!s.failures[g], E = P || M;
      if (!k && !E) return [];
      const R = E || !!(k && (l == null ? void 0 : l.id) === k.id), $ = () => {
        o((G) => G === g ? null : G), f();
      }, F = k ? Rl(k.body, 80) : "正在写", O = (H = y.highlight) == null ? void 0 : H.rects.at(-1);
      return [{
        key: g,
        kind: "note",
        page: x,
        pane: T,
        y: I,
        title: F,
        ...O ? { foot: { x: O.x, y: O.y + O.h } } : null,
        label: `${k ? "笔记" : "批注"}：${F}`,
        open: R,
        toggle: (G) => {
          G ? k && (o(null), d({ id: k.id, editing: !1 })) : $();
        },
        body: (G) => {
          const V = /* @__PURE__ */ m(
            nv,
            {
              entry: y,
              writing: E,
              focused: P,
              state: b,
              onDone: () => o((Z) => Z === g ? null : Z)
            }
          );
          return G ? k && !E ? /* @__PURE__ */ m($o, { note: k, anchor: k.anchor, editing: (l == null ? void 0 : l.editing) ?? !1, notes: n, onBack: i.current.backToConversation ? w : void 0, onCite: p }) : /* @__PURE__ */ m("div", { className: "reader-note-card reader-floating-surface", children: V }) : V;
        }
      }];
    });
    return u && S.push({
      key: `note:${Pt}`,
      kind: "note",
      page: u.page,
      pane: u.pane,
      y: ((v = u.point) == null ? void 0 : v.y) ?? 0.04,
      title: "正在记",
      label: "正在记的这一笔",
      open: (l == null ? void 0 : l.id) === Pt,
      toggle: (y) => {
        y || f();
      },
      body: (y) => y ? /* @__PURE__ */ m($o, { note: null, anchor: u, editing: !0, notes: n }) : /* @__PURE__ */ m(rv, { notes: n })
    }), S;
  }, [t, n, l, u, d, f, r, o, s, a, i, c, h]);
}
function sv({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ m("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ m(X, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function Is(e) {
  const t = A(!1);
  return e && (t.current = !0), t.current;
}
const av = dn(() => import("./AnnotationsPanel-CZtPz0o5.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), Hl = { id: $n, label: "批注", short: "批注", Icon: Hn, needsJob: !1, width: 340 };
function iv() {
  const e = Je(), t = e.activePanel === Hl.id;
  if (!Is(t)) return null;
  const r = /* @__PURE__ */ m(zn, { fallback: null, children: /* @__PURE__ */ m(av, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? jn(r, e.panelHost) : r;
}
function cv() {
  const { activePanel: e, versionId: t } = Je(), { removed: n, undo: r, problem: o, canWrite: s, notes: a, focus: i, bridge: c } = Kn(), l = ov(), u = j(() => s ? {
    margin: l,
    book: {
      notes: {
        state: a,
        versionId: t,
        pointed: (i == null ? void 0 : i.from) === "list" && i.key.startsWith("note:") ? { id: i.key.slice(5), serial: i.serial } : null,
        onBack: (d) => {
          var f, h;
          return (h = (f = c.current).backToConversation) == null ? void 0 : h.call(f, d);
        },
        onCite: (d) => {
          var f, h;
          return (h = (f = c.current).openCitation) == null ? void 0 : h.call(f, d);
        }
      }
    }
  } : {}, [s, l, a, t, i, c]);
  return ct(u), /* @__PURE__ */ L(Me, { children: [
    /* @__PURE__ */ m(iv, {}),
    /* @__PURE__ */ m(sv, { removed: n, onUndo: r }),
    o && e !== $n ? /* @__PURE__ */ m("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const lv = {
  id: "annotations",
  title: "批注",
  Component: cv,
  panels: [Hl]
};
function Tr() {
  try {
    return Ye().translationVersions ?? null;
  } catch {
    return null;
  }
}
function uv(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function dv(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function Ul(e, t, n) {
  const r = new URL(e);
  return r.searchParams.set("job_id", t), r.searchParams.delete("block_id"), n && r.searchParams.set("page_idx", `${n - 1}`), `${r.pathname}${r.search}${r.hash}`;
}
function fv({ documentId: e, jobId: t }) {
  const [n, r] = N([]), [o, s] = N(null), [a, i] = N(null);
  D(() => {
    r([]), i(null);
    const l = Tr();
    if (!l || !e) return;
    let u = !1;
    return l.list(e).then((d) => {
      u || (r(d.versions), s(d.currentVersionId), i(d.study ?? null));
    }).catch(() => {
    }), () => {
      u = !0;
    };
  }, [e, t]);
  const c = a != null && a.jobIds.includes(t) ? a.versionId : dv(n, t, o);
  return j(() => ({ versions: n, readingVersionId: c, currentVersionId: o, study: a }), [n, c, o, a]);
}
function hv({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, s] = N(null), [a, i] = N(""), [c, l] = N(""), u = A(0);
  D(() => {
    u.current += 1, s(null), i(""), l("");
  }, [e, t]);
  const d = _((b) => {
    const w = Tr(), p = n.find((v) => v.versionId === b);
    if (!w || !p || !e) return;
    const S = ++u.current;
    i(b), l(""), (async () => {
      const v = Ye(), y = await w.resolveJob(e, b);
      if (!y) throw new Error("这一份还没有能读的译文。");
      const g = await v.loadReaderPayload(y, { includeOptionalArtifacts: !0 }), k = v.resolveReaderTranslatedPdfUrl(g.jobPayload, g.manifestPayload);
      if (!k) throw new Error("这一份没有译文 PDF。");
      return { versionId: b, name: p.name, jobId: y, url: k, regions: uv(pc(g.regionsPayload)) };
    })().then((v) => {
      S === u.current && s(v);
    }).catch((v) => {
      S === u.current && l((v == null ? void 0 : v.message) || "这一份打不开。");
    }).finally(() => {
      S === u.current && i("");
    });
  }, [e, n]), f = _(() => {
    u.current += 1, s(null), i(""), l("");
  }, []), h = _(async () => {
    var p, S;
    const b = Tr();
    if (!b || !o || !e) return;
    try {
      await b.select(e, o.versionId);
    } catch (v) {
      l((v == null ? void 0 : v.message) || "换不过去，请稍后再试。");
      return;
    }
    const w = (p = globalThis.location) == null ? void 0 : p.href;
    w && ((S = globalThis.history) == null || S.replaceState(globalThis.history.state, "", Ul(w, o.jobId))), s(null);
  }, [o, e]);
  return j(() => ({
    available: n.length >= 2,
    versions: n,
    readingVersionId: r,
    compared: o,
    loading: a,
    error: c,
    choose: d,
    clear: f,
    adopt: h
  }), [n, r, o, a, c, d, f, h]);
}
function mv(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: Vd,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ m(My, { compare: e, onDone: t })
  } : null;
}
function pv(e) {
  const { compared: t, versions: n, readingVersionId: r } = e;
  if (!t) return null;
  const o = n.find((a) => a.versionId === t.versionId), s = n.find((a) => a.versionId === r);
  return {
    url: t.url,
    regions: t.regions,
    left: { name: t.name, createdAt: (o == null ? void 0 : o.createdAt) || "" },
    right: { name: (s == null ? void 0 : s.name) || "当前译文", createdAt: (s == null ? void 0 : s.createdAt) || "" }
  };
}
function gv() {
  var i;
  const e = Je(), t = hv({
    documentId: e.documentId,
    jobId: e.jobId,
    versions: e.translationVersions,
    readingVersionId: e.versionId || ""
  }), { visibleMode: n, setWorkspace: r } = e, o = ((i = t.compared) == null ? void 0 : i.url) || "";
  D(() => {
    o && n !== "compare" && r("compare");
  }, [o]);
  const s = t.clear;
  D(() => {
    n !== "compare" && s();
  }, [n, s]);
  const a = j(() => {
    const c = mv(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: pv(t) };
  }, [t]);
  return ct(a), null;
}
const yv = { id: "compare", title: "对比版本", Component: gv }, Ho = "data-page-surface", Uo = /* @__PURE__ */ new WeakMap();
function bv(e, t) {
  return Uo.set(e, t), e.setAttribute(Ho, ""), () => {
    Uo.delete(e), e.removeAttribute(Ho);
  };
}
function Bt(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${Ho}]`);
  return t ? Uo.get(t) ?? null : null;
}
function Hr(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = Bt(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function jl(e) {
  return !e || e.isCollapsed || !e.rangeCount ? [] : Wl(e.getRangeAt(0));
}
function Wl(e) {
  var a;
  const t = e.commonAncestorContainer, n = t.nodeType === 3 ? [t] : (() => {
    const i = [], c = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let l = c.nextNode(); l; l = c.nextNode()) e.intersectsNode(l) && i.push(l);
    return i;
  })(), r = [], o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const c = (a = i.parentElement) == null ? void 0 : a.closest(Fo);
    if (!c) continue;
    const l = c.closest(`.${mt}`) ?? c;
    let u = o.get(l);
    u || (u = l.getBoundingClientRect(), o.set(l, u));
    const d = document.createRange();
    if (d.selectNodeContents(i), i === e.startContainer && d.setStart(i, e.startOffset), i === e.endContainer && d.setEnd(i, e.endOffset), !!d.toString().trim())
      for (const f of d.getClientRects()) {
        const h = Math.max(f.left, u.left), b = Math.min(f.right, u.right);
        b - h > 0.5 && r.push({ left: h, top: f.top, right: b, bottom: f.bottom });
      }
  }
  const s = t.nodeType === 1 ? t : t.parentElement;
  for (const i of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!e.intersectsNode(i)) continue;
    const c = i.getBoundingClientRect();
    c.width > 0.5 && r.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return cw(r);
}
const nr = (e) => Math.min(1, Math.max(0, e));
function ql(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, s = (r.top + r.bottom) / 2, a = t.find((f) => o >= f.left && o <= f.left + f.width && s >= f.top && s <= f.top + f.height);
    if (!a || a.width <= 0 || a.height <= 0) continue;
    const i = nr((r.left - a.left) / a.width), c = nr((r.top - a.top) / a.height), l = { x: i, y: c, w: nr((r.right - a.left) / a.width) - i, h: nr((r.bottom - a.top) / a.height) - c };
    if (l.w <= 0 || l.h <= 0) continue;
    const u = `${a.pane}:${a.page}`, d = n.get(u) ?? { page: a.page, pane: a.pane, rects: [] };
    d.rects.push(l), n.set(u, d);
  }
  return [...n.values()];
}
function hn(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(_r)) || 0;
  return {
    page: Number(e.getAttribute(_e)) || 0,
    pane: e.getAttribute(Le) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function Ur(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = jl(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${_e}][${Le}]`)) {
    const s = hn(o);
    s && r.push(s);
  }
  return ql(n, r);
}
const si = 4, wv = 0.25;
function vv(e, t, n) {
  const r = [];
  for (const i of [...e].sort((c, l) => c - l)) {
    const c = r[r.length - 1];
    c && i - c.left <= si ? c.count += 1 : r.push({ left: i, count: 1 });
  }
  const o = Math.max(0, ...r.map(({ count: i }) => i));
  if (o < 3) return null;
  const s = [];
  for (const { left: i, count: c } of r)
    c < Math.max(3, o * 0.35) || (!s.length || i - s[s.length - 1] > n * wv) && s.push(i);
  const a = s.filter((i) => i <= t + si).pop();
  return a === void 0 ? null : { left: a, first: a === s[0] };
}
const kv = ".textLayer", ai = 8, Sv = 36, ii = 56, Tv = 56, Ev = 28, xv = 18, Mv = 54;
function Kl(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Ct(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = uw(n);
  if (!r) return null;
  const o = Dl(e);
  if (!o) return null;
  const s = r.closest(`[${_e}]`);
  return {
    text: o,
    page: Math.max(1, Number(s == null ? void 0 : s.getAttribute(_e)) || 1),
    pane: (s == null ? void 0 : s.getAttribute(Le)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function As(e) {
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
const Vl = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function Rv() {
  const e = Ct();
  return e ? [{ key: "copy", label: "复制", hint: Vl ? "⌘C" : "Ctrl+C", onSelect: () => {
    As(e.text);
  } }] : [];
}
function Pv(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Iv(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), s = o.top + o.height / 2;
    return n && Math.abs(s - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: s, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function Av(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function ci(e, t) {
  const n = Kl(e), r = n == null ? void 0 : n.closest(kv), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const s = Pv(r), a = s.indexOf(o);
  if (a < 0) return null;
  const i = Math.max(0, a - 60), c = s.slice(i, Math.min(s.length, a + 61)), l = iw(Iv(c), a - i);
  if (!l) return null;
  const u = Av(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Nv(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = ci(t.startContainer, "start"), r = ci(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function _v(e, t, n) {
  var c, l;
  const r = e.closest(`[${_e}]`), o = r == null ? void 0 : r.closest(`.${mt}`);
  if (!r || !o || r.closest("[data-reader-spread]") || (c = globalThis.matchMedia) != null && c.call(globalThis, "(pointer: coarse)").matches) return null;
  const s = r.getBoundingClientRect();
  if (((l = n.current) == null ? void 0 : l.layer) !== e || Math.abs(n.current.width - s.width) > 1) {
    const u = [...e.querySelectorAll("span, text")].flatMap((d) => {
      const f = d.getBoundingClientRect();
      return f.width > 1 && f.height > 1 ? [f.left - s.left] : [];
    });
    n.current = { layer: e, width: s.width, lefts: u };
  }
  const a = vv(n.current.lefts, t - s.left, s.width);
  if (!(a != null && a.first)) return null;
  const i = s.left + a.left - xv;
  return i - Math.max(s.left, o.getBoundingClientRect().left) >= Mv ? i : null;
}
function Lv({ menuItemsAt: e }) {
  const t = A(null), n = A(!1), r = A(!1), o = A(0), s = A(e);
  s.current = e;
  const [a, i] = N(null), c = A(null), l = A(null), u = _(() => {
    var P;
    o.current = 0;
    const f = t.current;
    if (!f) return;
    const h = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null, b = jl(h), w = b.length && h ? Bt(Kl(h.getRangeAt(0).startContainer)) : null, p = w ? b.flatMap((M) => w.project(M) ?? []) : b, S = w ? [] : p, v = f.getBoundingClientRect();
    for (; f.children.length > S.length; ) f.lastElementChild.remove();
    if (S.forEach((M, E) => {
      const R = f.children[E] ?? f.appendChild(document.createElement("div"));
      R.className = "reader-selection-band", R.style.left = `${M.left - v.left}px`, R.style.top = `${M.top - v.top}px`, R.style.width = `${M.right - M.left}px`, R.style.height = `${M.bottom - M.top}px`;
    }), !n.current) return;
    const y = Ct(h);
    if (!y || !p.length) {
      n.current = !1, i(null);
      return;
    }
    const g = p[0], k = p[p.length - 1], x = (Math.min(...p.map((M) => M.left)) + Math.max(...p.map((M) => M.right))) / 2 - v.left, T = g.top - v.top - ai - Sv, I = w ? null : _v(y.layer, g.left, l);
    i((M) => {
      var F;
      const E = M && M.text === y.text ? M.actions : s.current({
        target: y.layer,
        clientX: (b[0].left + b[0].right) / 2,
        clientY: (b[0].top + b[0].bottom) / 2,
        page: y.page
      }).filter((O) => O.inSelectionBar), R = I !== null;
      let $ = { left: 0, top: 0 };
      if (R) {
        const O = (E.length + 1) * Ev, H = (g.top + g.bottom) / 2 - v.top;
        $ = { left: I - v.left, top: Math.min(Math.max(H - O / 2, ii), v.height - O - Tv) };
      } else {
        const O = ((F = c.current) == null ? void 0 : F.offsetWidth) || 220;
        $ = { left: Math.min(Math.max(x, O / 2 + 8), v.width - O / 2 - 8), top: T >= ii ? T : k.bottom - v.top + ai };
      }
      return M && M.text === y.text && M.aside === R && Math.abs(M.left - $.left) < 0.5 && Math.abs(M.top - $.top) < 0.5 ? M : { aside: R, ...$, text: y.text, page: y.page, pane: y.pane, actions: E };
    });
  }, []), d = _(() => {
    o.current || (o.current = requestAnimationFrame(u));
  }, [u]);
  return D(() => {
    const f = t.current, h = f == null ? void 0 : f.parentElement, b = f == null ? void 0 : f.closest(`.${jc}`);
    if (!f || !h) return;
    const w = () => {
      b && delete b.dataset.selectPane;
    }, p = (g) => {
      var T, I, P;
      const k = g.target;
      if (k && ((T = c.current) != null && T.contains(k))) return;
      n.current = !1, i(null);
      const x = (P = (I = k == null ? void 0 : k.closest) == null ? void 0 : I.call(k, `[${_e}][${Le}]`)) == null ? void 0 : P.getAttribute(Le);
      r.current = !!(x || Bt(k)) && g.button === 0, b && x && g.button === 0 && (b.dataset.selectPane = x);
    }, S = (g) => {
      var T;
      w();
      const k = r.current;
      if (r.current = !1, g.button !== 0 || !k) return;
      const x = ((T = globalThis.getSelection) == null ? void 0 : T.call(globalThis)) ?? null;
      Ct(x) && (Nv(x), n.current = !0, d());
    }, v = (g) => {
      const k = Ct();
      !k || !g.clipboardData || (g.clipboardData.setData("text/plain", k.text), g.preventDefault());
    }, y = (g) => {
      g.key === "Escape" && n.current && (g.stopPropagation(), n.current = !1, i(null));
    };
    return h.addEventListener("pointerdown", p, !0), window.addEventListener("pointerup", S), window.addEventListener("pointercancel", w), document.addEventListener("selectionchange", d), document.addEventListener("copy", v), document.addEventListener("keydown", y), h.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      w(), o.current && cancelAnimationFrame(o.current), h.removeEventListener("pointerdown", p, !0), window.removeEventListener("pointerup", S), window.removeEventListener("pointercancel", w), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", v), document.removeEventListener("keydown", y), h.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ L(Me, { children: [
    /* @__PURE__ */ m("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    a ? /* @__PURE__ */ m(
      Cv,
      {
        ref: c,
        bar: a,
        onDone: () => {
          n.current = !1, i(null);
        }
      }
    ) : null
  ] });
}
function Cv({ bar: e, onDone: t, ref: n }) {
  const [r, o] = N(!1);
  return D(() => {
    if (!r) return;
    const s = setTimeout(() => o(!1), 1200);
    return () => clearTimeout(s);
  }, [r]), /* @__PURE__ */ L(
    "div",
    {
      ref: n,
      className: "reader-selection-bar",
      "data-aside": e.aside ? "true" : void 0,
      role: "toolbar",
      "aria-label": "选中的字",
      style: { left: e.left, top: e.top },
      onPointerDown: (s) => s.preventDefault(),
      children: [
        /* @__PURE__ */ L(
          X,
          {
            className: "reader-selection-action",
            title: Vl ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              As(e.text).then((s) => o(s));
            },
            children: [
              r ? /* @__PURE__ */ m(br, { ...Ae, "aria-hidden": !0 }) : /* @__PURE__ */ m(is, { ...Ae, "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((s) => {
          const a = s.icon ?? cs;
          return /* @__PURE__ */ L(
            X,
            {
              className: "reader-selection-action",
              title: s.disabled || (s.hint ? `${s.label}（${s.hint}）` : s.label),
              disabled: !!s.disabled,
              onClick: () => {
                t(), s.onSelect();
              },
              children: [
                /* @__PURE__ */ m(a, { ...Ae, "aria-hidden": !0 }),
                /* @__PURE__ */ m("span", { children: s.inSelectionBar })
              ]
            },
            s.key
          );
        })
      ]
    }
  );
}
function rr(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function li(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const s = e[o];
    if (s.rects.some((a) => t >= a.x - r && t <= a.x + a.w + r && n >= a.y - r && n <= a.y + a.h + r)) return s;
  }
  return null;
}
function $v(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((s) => s.page === t && s.pane === n && s.text.trim() === o) ?? null;
}
const Ov = 4e3, Dv = 104;
function Xl(e, t) {
  const n = Ct();
  if (!n) return null;
  const r = Ur().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, Ov), s = r.map((i) => $v(t.highlights, i.page, i.pane, o));
  return { mark: () => {
    var c, l;
    const i = r.map(async (u, d) => {
      const f = u.pane;
      if (s[d]) return s[d];
      const h = u.rects[0], b = zr(e.regions, e.metadata, f, u.page, { x: h.x + Math.min(h.w, 0.01), y: h.y + h.h / 2 });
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
  }, sames: s, done: s.every(Boolean) };
}
function Fv(e, t, n = null) {
  const r = Xl(e, t);
  if (!r) return [];
  const { done: o, mark: s } = r;
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: Xd,
    onSelect: () => {
      o || s();
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: Hn,
    onSelect: () => void s()[0].then((a) => {
      a && n(a);
    })
  }] : []];
}
function Bv({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const s = A(null), a = A(0), c = r !== null && (o.current !== r.serial || a.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return D(() => {
    if (!c) return;
    const u = r.serial;
    if (a.current === u) return;
    const d = setTimeout(() => {
      var f, h, b;
      o.current = u, a.current = u, (b = (h = (f = s.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : h.scrollIntoView) == null || b.call(h, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(d);
  }, [c, r == null ? void 0 : r.serial]), e.length ? /* @__PURE__ */ m("div", { ref: s, className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap((u) => u.rects.map((d, f) => /* @__PURE__ */ m(
    "div",
    {
      className: `reader-highlight is-${u.color}${u.id === c ? " is-pointed" : ""}`,
      style: { left: d.x * t, top: d.y * n, width: d.w * t, height: d.h * n }
    },
    `${u.id}-${f}${u.id === c ? `-${r == null ? void 0 : r.serial}` : ""}`
  ))) }) : null;
}
function zv({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
  const [o, s] = N(!1);
  return /* @__PURE__ */ L(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (a) => a.preventDefault(),
      children: [
        t ? /* @__PURE__ */ L(X, { className: "reader-selection-action", title: "给这段写批注", onClick: t, children: [
          /* @__PURE__ */ m(Hn, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ L(X, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          As(e.highlight.text).then((a) => {
            s(a), a && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ m(is, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ L(X, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ m(Ar, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function Hv() {
  const e = Je(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: s, point: a, annotate: i, remove: c } = Kn(), [l, u] = N(null), d = A(0), f = A(!1);
  f.current = !!l;
  const { shellEl: h, versionId: b } = e;
  D(() => {
    if (!h || !r) return;
    const T = h.closest(".reader-stage") ?? h, I = (E) => {
      var G, V, Z, ee;
      if (E.button !== 0 || ((V = (G = globalThis.getSelection) == null ? void 0 : G.call(globalThis)) == null ? void 0 : V.isCollapsed) === !1) return;
      const R = Hr(E), $ = (ee = (Z = R.target) == null ? void 0 : Z.closest) == null ? void 0 : ee.call(Z, `[${_e}][${Le}]`), F = $ ? hn($) : null;
      if (!F) {
        Bt(R.target) && u(null);
        return;
      }
      const O = rr(t.highlights, F.page, F.pane, b), H = li(O, (R.clientX - F.left) / F.width, (R.clientY - F.top) / F.height);
      u(H ? { highlight: H, left: Math.max(Dv, E.clientX), top: Math.max(8, E.clientY - 42) } : null), H && a(`highlight:${H.id}`, "page");
    }, P = () => u(null), M = (E) => {
      E.key !== "Escape" || !f.current || (E.stopPropagation(), P());
    };
    return T.addEventListener("click", I), T.addEventListener("scroll", P, { capture: !0, passive: !0 }), document.addEventListener("keydown", M), () => {
      T.removeEventListener("click", I), T.removeEventListener("scroll", P, { capture: !0 }), document.removeEventListener("keydown", M);
    };
  }, [h, r, t.highlights, b, a]);
  const { highlights: w, add: p, remove: S } = t, { regions: v, metadata: y } = e, g = _(() => Fv({ regions: v, metadata: y, versionId: b }, { highlights: w, add: p }, o ? i : null), [v, y, b, w, p, o, i]), k = j(() => ({
    mark: async () => {
      const T = Xl({ regions: v, metadata: y, versionId: b }, { highlights: w, add: p });
      return T ? (await Promise.all(T.mark())).filter((P, M) => !!P && !T.sames[M]) : [];
    },
    at: (T, I, P, M) => li(rr(w, T, I, b), P, M),
    erasable: ({ id: T }) => !T.startsWith("pending-") && !n.some(({ highlight: I, note: P }) => (I == null ? void 0 : I.id) === T && P),
    remove: ({ id: T }) => S(T),
    restore: ({ id: T, createdAt: I, ...P }) => p(P)
  }), [v, y, b, w, p, S, n]), x = j(() => r ? {
    menuItems: g,
    pageLayer: ({ page: T, pane: I, width: P, height: M, active: E }) => E && I !== "compare" ? /* @__PURE__ */ m(Bv, { highlights: rr(w, T, I, b), width: P, height: M, focus: s, shown: d }) : null,
    book: {
      marker: k,
      paint: (T, I) => rr(w, T, I, b).map(({ id: P, rects: M }) => ({
        kind: "highlight",
        id: P,
        rects: M,
        pointed: (s == null ? void 0 : s.from) === "list" && s.key === `highlight:${P}` ? s.serial : void 0
      }))
    }
  } : {}, [r, g, w, b, s, k]);
  return ct(x), /* @__PURE__ */ L(Me, { children: [
    l ? /* @__PURE__ */ m(
      zv,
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
    t.error ? /* @__PURE__ */ m("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const Uv = { id: "highlights", title: "高亮", Component: Hv }, jv = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', or = 1.5;
function Wv(e, t) {
  const n = qe(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function qv(e) {
  var n;
  const t = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = Number((n = r.source) == null ? void 0 : n.page);
    if (!Number.isFinite(o)) continue;
    const s = t.get(o);
    s ? s.push(r) : t.set(o, [r]);
  }
  return t;
}
function Kv({ page: e, width: t, height: n, regions: r, metadata: o, text: s, arrivedAt: a }) {
  const { items: i, scale: c } = j(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((h, b) => (h.readingOrder ?? 0) - (b.readingOrder ?? 0));
    for (const h of d) {
      const b = Wv(h, s);
      if (!b) continue;
      const w = et(h, o, "source");
      if (!w || w.box.page !== e) continue;
      const p = tt(w, t, n);
      !p || p.width < 2 || p.height < 2 || (!u && ((f = w.pageSize) != null && f.width) && (u = t / w.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: h.itemId,
          translatedText: b.content,
          status: "html",
          kind: b.kind,
          sourceText: h.source.text || "",
          typography: s === "source" && b.kind !== "display_formula" ? { font_family: jv } : void 0,
          rect: {
            left: p.left - or,
            top: p.top - or,
            width: p.width + or * 2,
            height: p.height + or * 2
          },
          changedAtSeq: a,
          changedNow: Date.now() - a < 1500
        }
      }));
    }
    return { items: l, scale: u || 1 };
  }, [r, o, s, e, t, n, a]);
  return i.length ? /* @__PURE__ */ m("div", { className: "reader-html-page", "data-html-page": e, "data-html-text": s, children: i.map(({ item: l, order: u }) => /* @__PURE__ */ m(
    "div",
    {
      className: "reader-html-block",
      "data-html-block": l.itemId,
      "data-html-kind": l.kind,
      style: { "--reader-html-order": u },
      children: /* @__PURE__ */ m(ks, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const Vv = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], ui = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function Xv() {
  var x;
  const e = Je(), [t, n] = N(null), [r, o] = N(0), [s, a] = N(!1), i = j(() => qv(e.regions), [e.regions]), c = ph(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", h = ((x = l == null ? void 0 : l.source.background) == null ? void 0 : x.url) || "", [b, w] = N(null);
  D(() => {
    if (w(null), !h) return;
    const T = new AbortController();
    return Dc(h, T.signal).then((I) => {
      !T.signal.aborted && I && w(I);
    }).catch((I) => {
      T.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", I);
    }), () => T.abort();
  }, [h]);
  const p = !e.sourceOnly, { metadata: S, visibleMode: v, setWorkspace: y, translatedPane: g } = e, k = j(() => {
    const T = (I) => {
      n(I), o(Date.now()), I && v === "translated" && y("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: Yd,
        pressed: !!t,
        popup: (I) => /* @__PURE__ */ L("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          Vv.filter((P) => P.value !== "translated" || p).map((P) => /* @__PURE__ */ m(
            X,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === P.value,
              title: P.hint,
              onClick: () => {
                T(P.value), I();
              },
              children: P.label
            },
            P.label
          )),
          t === "translated" && d ? /* @__PURE__ */ L(Me, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ L("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              ui[d.reason] || ui.not_kept,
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
          t === "translated" && f ? /* @__PURE__ */ L(Me, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          g.canHtml ? /* @__PURE__ */ L(Me, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m(
              X,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": g.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  g.setUsePdf(!g.usePdf), I();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          l ? /* @__PURE__ */ L(Me, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m(
              X,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": s,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  a((P) => !P), t || T("translated"), I();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ m("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: I, width: P, height: M, pane: E, active: R }) => !R || E !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ m(
        Ts,
        {
          source: l.source,
          page: I,
          width: P,
          height: M,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: s,
          backgroundPdf: b
        }
      ) : /* @__PURE__ */ m(
        Kv,
        {
          page: I,
          width: P,
          height: M,
          regions: i.get(I) ?? [],
          metadata: S,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, S, p, v, y, l, s, d, f, u, b, g]);
  return ct(k), null;
}
const Yv = { id: "html-page", title: "HTML 页", Component: Xv };
function Yl(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function jo(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = Yl(e, t), r.fillRect(0, 0, 1, 1);
  const [o, s, a] = r.getImageData(0, 0, 1, 1).data;
  return [o, s, a];
}
const jr = ["danger", "accent", "ok"], Jl = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function Wr(e) {
  return e != null && e.tool ? e.tool === "pen" ? jr.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function Gl(e, t) {
  !t || t === Wr(e) ? e.setTool(null) : jr.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const Zl = (e, t) => jr.includes(e) ? jo(`var(--${e})`, t) : [0, 0, 0];
function Jv({ tool: e, picture: t }) {
  const n = A(null);
  return D(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", Zl(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ m("canvas", { ref: n, "aria-hidden": !0 });
}
function Ql({ ink: e, titles: t, onPick: n }) {
  const r = Wr(e);
  return /* @__PURE__ */ m(Me, { children: Jl.map(({ key: o, picture: s, label: a }) => /* @__PURE__ */ m(
    X,
    {
      className: "reader-ink-pen",
      "aria-label": a,
      title: (t == null ? void 0 : t[o]) ?? a,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        Gl(e, o), n == null || n();
      },
      children: /* @__PURE__ */ m(Jv, { tool: o, picture: s })
    },
    o
  )) });
}
function Gv(e) {
  const t = Wr(e), [n, r] = N(null);
  return D(() => {
    var a;
    const o = (a = Jl.find(({ key: i }) => i === t)) == null ? void 0 : a.picture;
    if (!t || !o) return;
    let s = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, Zl(t, document.body))).then((i) => {
      s || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function Zv(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Qv({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ L(Me, { children: [
    /* @__PURE__ */ m(Ql, { ink: e, onPick: r }),
    /* @__PURE__ */ m("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ m(X, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ m(Tc, { ...ke, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ m(
      X,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ m(Ar, { ...ke, "aria-hidden": !0 })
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
        children: /* @__PURE__ */ m(ht, { ...ke, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function di({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ m("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ m(Qv, { ink: e, page: t, onPick: n }) });
}
function e0(e) {
  const t = A(e);
  t.current = e, D(() => {
    const n = (r) => {
      if (Zv(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const t0 = "danger", Wo = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function eu(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const fi = 0.015, qo = "retainpdf.reader.ink.v1:";
function hi(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(qo + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function n0(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(qo + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(qo + e);
    } catch {
    }
}
function tu(e, t, n, r, o, s) {
  const a = fi * fi;
  return e.filter((i) => Ns(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * s) ** 2 <= a)).map((i) => i.id);
}
function Ns(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function nu(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function r0(e) {
  const [t, n] = N(null), [r, o] = N(t0), [s, a] = N(() => hi(e)), i = A(s), c = A([]);
  D(() => {
    const p = hi(e);
    i.current = p, a(p), c.current = [];
  }, [e]);
  const l = _((p) => {
    i.current = p, a(p), n0(e, p);
  }, [e]), u = _((p) => {
    const S = i.current, v = p(S);
    v !== S && (c.current = [...c.current.slice(-49), S], l(v));
  }, [l]), d = _((p) => {
    if (p.points.length < 1) return "";
    const S = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((v) => [...v, { ...p, id: S }]), S;
  }, [u]), f = _((p) => {
    u((S) => [...S, ...p.filter((v) => !S.some(({ id: y }) => y === v.id))]);
  }, [u]), h = _((p) => {
    p.length && u((S) => S.filter((v) => !p.includes(v.id)));
  }, [u]), b = _((p) => {
    u((S) => S.some((v) => v.page === p) ? S.filter((v) => v.page !== p) : S);
  }, [u]), w = _(() => {
    const p = c.current.pop();
    p && l(p);
  }, [l]);
  return j(
    () => ({ tool: t, color: r, strokes: s, setTool: n, setColor: o, add: d, restore: f, erase: h, undo: w, clearPage: b }),
    [t, r, s, d, f, h, w, b]
  );
}
const o0 = "reader-ink-layer";
function s0(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([s, a]) => `${(s * t).toFixed(1)} ${(a * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function mi({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ m(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: s0(e.points, t, n),
      style: { stroke: eu(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function a0({ page: e, pane: t, width: n, height: r, ink: o, cursor: s }) {
  const [a, i] = N(null), c = A(!1), l = o.strokes.filter((S) => Ns(S, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (S) => {
    const v = S.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (S.clientX - v.left) / Math.max(1, v.width))),
      Math.min(1, Math.max(0, (S.clientY - v.top) / Math.max(1, v.height)))
    ];
  }, h = (S, v) => o.erase(tu(o.strokes, e, t, S, v, r / Math.max(1, n))), b = (S) => {
    if (!o.tool || S.button !== 0) return;
    S.preventDefault(), S.stopPropagation(), S.currentTarget.setPointerCapture(S.pointerId), c.current = !0;
    const [v, y] = f(S);
    o.tool === "eraser" ? h(v, y) : i([[v, y]]);
  }, w = (S) => {
    if (!c.current || !o.tool) return;
    S.stopPropagation();
    const [v, y] = f(S);
    o.tool === "eraser" ? h(v, y) : i((g) => g ? nu(g, v, y) : [[v, y]]);
  }, p = (S) => {
    c.current && (c.current = !1, S.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: Wo[o.tool], points: a }), i(null));
  };
  return /* @__PURE__ */ L(
    "svg",
    {
      className: o0,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && s ? { cursor: s } : void 0,
      onPointerDown: b,
      onPointerMove: w,
      onPointerUp: p,
      onPointerCancel: p,
      children: [
        l.map((S) => /* @__PURE__ */ m(mi, { stroke: S, width: n, height: r }, S.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ m(mi, { stroke: { tool: o.tool, color: d, width: Wo[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const i0 = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function c0(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: sa,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ L("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ m(sa, { ...ke }),
        /* @__PURE__ */ m("span", { className: "reader-ink-dot", style: { background: eu(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (n) => /* @__PURE__ */ m(di, { ink: e, onPick: n })
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ m(di, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: s, active: a }) => a ? /* @__PURE__ */ m(a0, { page: n, pane: r, width: o, height: s, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => Ns(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: i0
  };
}
function l0() {
  const e = Je(), t = r0(e.resetKey);
  e0(t);
  const n = Gv(t), r = j(() => c0(t, n), [t, n]);
  return ct(r), null;
}
const u0 = { id: "ink", title: "画笔", Component: l0 }, d0 = dn(() => import("./ReaderMarkdownPanel-BJ48ehEO.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), ru = { id: "markdown", label: "Markdown", short: "MD", Icon: Jd, needsJob: !0 };
function f0() {
  const e = Je(), t = e.activePanel === ru.id;
  if (!Is(t)) return null;
  const r = /* @__PURE__ */ m(zn, { fallback: null, children: /* @__PURE__ */ m(d0, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? jn(r, e.panelHost) : r;
}
const h0 = {
  id: "markdown",
  title: "Markdown",
  Component: f0,
  panels: [ru]
}, m0 = /* @__PURE__ */ new Set(["metadata", "table_of_contents", "reference_entry", "page_number", "header", "footer", "page_header", "page_footer", "aside_text", "formula_number"]), p0 = /* @__PURE__ */ new Set(["title", "heading", "doc_title", "paragraph_title"]), ou = (e) => `${e.subType || ""}`.toLowerCase();
function su(e, t) {
  const n = `${e.source.text || e.markdown || ""}`.trim(), r = t === "translated" && `${e.translatedBlockText || e.translated.text || ""}`.trim() || n;
  return qe(e) === "formula" && r ? `$$${gc(r)}$$` : r;
}
function g0(e, t) {
  return e.flatMap((n) => {
    const r = ou(n);
    if (m0.has(r) || qe(n) === "figure" && !n.source.text.trim()) return [];
    const o = su(n, t);
    return o ? [{ ref: n.itemId, page: (t === "translated" ? n.translated : n.source).page, text: o, ...p0.has(r) || n.headingLevel ? { heading: !0 } : {} }] : [];
  });
}
function iR(e) {
  return e.map((t) => ({ ref: t.itemId, page: t.source.page, sub: ou(t) || (t.headingLevel ? "heading" : t.regionType), text: su(t, "source") }));
}
function au(e, t, n) {
  const r = et(e, t, n), o = r ? tt(r, 1, 1) : null;
  return r && o ? { page: r.box.page, rect: { x: o.left, y: o.top, w: o.width, h: o.height } } : null;
}
function y0(e, t, n) {
  return e.flatMap((r) => n.some(({ page: s, pane: a, rects: i }) => {
    if (a !== "source" && a !== "translated") return !1;
    const c = au(r, t, a);
    return (c == null ? void 0 : c.page) === s && i.some((l) => {
      const u = l.y + l.h / 2;
      return u > c.rect.y && u < c.rect.y + c.rect.h && l.x < c.rect.x + c.rect.w && l.x + l.w > c.rect.x;
    });
  }) ? [r.itemId] : []);
}
function _s(e, { regions: t, metadata: n, visibleMode: r }) {
  const o = e.pane ?? "source", s = r === "compare" ? o : r, a = au(t.find((i) => i.itemId === e.ref), n, s);
  return { ref: e.ref, pane: s, page: (a == null ? void 0 : a.page) ?? e.page, box: (a == null ? void 0 : a.rect) ?? null, quote: s === o ? e.quote : "" };
}
function b0(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const o of e) {
    const s = t(o.id);
    if (s === null || !o.sources.length) continue;
    const a = _s(o.sources[0], n);
    if (!a.box) continue;
    const i = `${a.pane}:${a.ref}`, c = r.get(i) ?? { key: i, page: a.page, pane: a.pane, box: a.box, ids: [], left: 0 };
    s ? c.ids.push(o.id) : c.ids.splice(c.left, 0, o.id), c.left += s ? 0 : 1, r.set(i, c);
  }
  return [...r.values()];
}
function cR(e, t, n) {
  const r = e.length ? ws(e).flatMap((o) => o.page ? [{ title: o.title, page: o.page, level: o.level }] : []) : t.flatMap((o) => o.headingLevel ? [{ title: o.source.text.replace(/\s+/g, " ").trim(), page: o.source.page, level: o.headingLevel }] : []);
  return r.flatMap((o, s) => {
    if (o.page > n) return [];
    const a = r.slice(s + 1).find((i) => i.level <= o.level);
    return !a || a.page >= n ? [{ title: o.title, from: o.page, to: (a == null ? void 0 : a.page) ?? Number.MAX_SAFE_INTEGER, level: o.level }] : [];
  }).sort((o, s) => s.level - o.level || s.from - o.from).map(({ title: o, from: s, to: a }) => ({ title: o, from: s, to: a }));
}
function w0({ body: e, inline: t = !1, className: n = "" }) {
  const r = A(null);
  return Ml(r, e, { inline: t }), /* @__PURE__ */ m("div", { ref: r, className: `reader-quiz-text ${n}`.trim() });
}
const v0 = (e) => e.replace(/[*_`$]/g, "").replace(/\s+/g, " ").trim();
function k0({ questions: e, left: t, onAgain: n }) {
  return /* @__PURE__ */ L(Me, { children: [
    e.map((r, o) => /* @__PURE__ */ L("div", { className: "reader-margin-stem", "data-left": o < t ? "true" : void 0, children: [
      /* @__PURE__ */ m(w0, { inline: !0, body: r.stem }),
      /* @__PURE__ */ m("span", { className: "reader-margin-quiet", children: o < t ? "还不会" : "会了" })
    ] }, r.id)),
    /* @__PURE__ */ m("div", { className: "reader-margin-words", children: /* @__PURE__ */ m(X, { className: "reader-margin-word", onClick: n, children: "再做一遍" }) })
  ] });
}
function S0({ dots: e, questions: t, open: n, setOpen: r, onOpen: o }) {
  const s = new Map(t.map((a) => [a.id, a]));
  return e.map((a) => {
    var u;
    const i = `quiz:${a.key}`, c = a.ids.flatMap((d) => s.get(d) ?? []), l = () => {
      r(null), o(a);
    };
    return {
      key: i,
      kind: "quiz",
      page: a.page,
      pane: a.pane,
      y: a.box.y,
      title: v0(((u = c[0]) == null ? void 0 : u.stem) ?? ""),
      meta: a.left ? `${a.ids.length > 1 ? `${a.left} 题` : ""}还不会` : "会了",
      label: `做过 ${a.ids.length} 题${a.left ? `，${a.left} 题还不会` : "，都会了"}`,
      open: n === i,
      toggle: (d) => r(d ? i : null),
      body: () => /* @__PURE__ */ m(k0, { questions: c, left: a.left, onAgain: l }),
      away: l
    };
  });
}
function T0({ marks: e, width: t, height: n }) {
  return e.length ? /* @__PURE__ */ m("div", { className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap(({ rects: r }) => r).map((r, o) => /* @__PURE__ */ m("div", { className: "reader-highlight", style: { left: r.x * t, top: r.y * n, width: r.w * t, height: r.h * n } }, o)) }) : null;
}
const sr = { questions: [], attempts: [] }, io = (e) => (e instanceof Error ? e.message : String(e)) || "浏览器没存成";
function Xt(e, t) {
  const n = (r, o = []) => {
    if (!o.length) return r;
    const s = new Set(o.map(({ id: a }) => a));
    return [...r.filter(({ id: a }) => !s.has(a)), ...o];
  };
  return { questions: n(e.questions, t.questions), attempts: n(e.attempts, t.attempts) };
}
function E0(e, t, n) {
  const [r, o] = N(sr), [s, a] = N("loading"), [i, c] = N(""), l = A(sr), u = A(null), d = A(t);
  d.current = t;
  const f = _(async () => {
    if (!(!e || !t)) {
      a("loading");
      try {
        const k = await e.load(t);
        if (d.current !== t) return;
        o((x) => Xt(k, x)), a("ready"), c("");
      } catch (k) {
        if (d.current !== t) return;
        a("failed"), c(`以前的题没读出来：${io(k)}`);
      }
    }
  }, [e, t]);
  D(() => {
    o(sr), c(""), f();
  }, [f]);
  const h = _(() => {
    if (!e || u.current) return;
    const k = l.current;
    !k.questions.length && !k.attempts.length || (l.current = sr, u.current = e.save(k).then(() => {
      u.current = null, !l.current.questions.length && !l.current.attempts.length && c(""), h();
    }, (x) => {
      u.current = null, l.current = Xt(k, l.current), c(`没存下来：${io(x)}`);
    }));
  }, [e]), b = _((k) => {
    o((x) => Xt(x, k)), l.current = Xt(l.current, k), h();
  }, [h]), w = A(r);
  w.current = r;
  const p = _((k) => {
    const x = new Set(k), T = (M) => ({ questions: M.questions.filter(({ id: E }) => !x.has(E)), attempts: M.attempts.filter(({ questionId: E }) => !x.has(E)) }), I = { questions: w.current.questions.filter(({ id: M }) => x.has(M)), attempts: w.current.attempts.filter(({ questionId: M }) => x.has(M)) };
    if (!e || !I.questions.length) return;
    const P = t;
    l.current = T(l.current), o(T), (async () => {
      try {
        await u.current;
        for (const M of k) await e.remove(M);
      } catch (M) {
        if (d.current !== P) return;
        o((E) => Xt(E, I)), c(`没删成：${io(M)}`);
        return;
      }
      d.current === P && n(k.length > 1 ? ` ${k.length} 道题` : "这道题", async () => {
        await e.save(I), d.current === P && o((M) => Xt(I, M));
      });
    })();
  }, [e, t, n]), S = _(() => {
    s === "failed" && f(), h();
  }, [s, f, h]), v = _((k) => b({ questions: [...k] }), [b]), y = _((k) => b({ attempts: [k] }), [b]), g = j(() => yf(r.attempts), [r.attempts]);
  return j(() => ({ ...r, status: s, records: g, problem: i, retry: S, add: v, record: y, remove: p }), [r, s, g, i, S, v, y, p]);
}
const pi = 12, x0 = (e, t, n) => Math.max(t, Math.min(e, n));
function lR({ room: e, page: t, source: n, width: r, height: o }) {
  const s = { left: Math.max(e.left, e.right - r), top: Math.max(e.top, e.bottom - o) };
  if (!t) return s;
  const a = x0(n ? (n.top + n.bottom) / 2 - o / 2 : t.top, e.top, s.top), i = t.right + pi;
  if (i + r <= e.right) return { left: i, top: a };
  const c = t.left - pi - r;
  return c >= e.left ? { left: c, top: a } : s;
}
function M0({ room: e, source: t, card: n }) {
  const o = !n || n.left >= t.right || n.right <= t.left ? e.bottom : Math.max(e.top, Math.min(e.bottom, n.top - 8));
  if (t.top >= e.top && t.bottom <= o) return 0;
  const s = Math.max(0, o - e.top - (t.bottom - t.top));
  return t.top - (e.top + Math.min(s / 2, 120));
}
const R0 = /[\p{L}\p{N}]/u;
function iu(e) {
  const t = [];
  let n = 0;
  for (const r of e) {
    const o = n + r.length;
    for (const s of r.normalize("NFKC").toLowerCase()) R0.test(s) && t.push({ char: s, start: n, end: o });
    n = o;
  }
  return t;
}
function P0(e) {
  const t = { text: "", at: [] }, n = e.ownerDocument.createTreeWalker(
    e,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  for (let r = n.nextNode(); r; r = n.nextNode())
    for (const { char: o, start: s, end: a } of iu(r.data)) {
      for (let i = 0; i < o.length; i += 1) t.at.push({ node: r, start: s, end: a });
      t.text += o;
    }
  return t;
}
function I0(e) {
  return e.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/).map((t) => iu(t).map(({ char: n }) => n).join("")).filter(Boolean);
}
const ar = 12;
function co(e, t, n) {
  const r = e.indexOf(t, n);
  if (r >= 0) return [r, r + t.length];
  if (t.length < ar * 2) return null;
  const o = e.indexOf(t.slice(0, ar), n);
  if (o < 0) return null;
  const s = e.indexOf(t.slice(-ar), o);
  return s >= 0 && s - o < t.length * 1.5 ? [o, s + ar] : null;
}
function A0(e, t, n = () => !0) {
  const r = I0(t);
  if (r.join("").length < 4) return null;
  const { text: o, at: s } = P0(e), [a, ...i] = r;
  for (let c = 0, l = co(o, a, c); l; c = l[0] + 1, l = co(o, a, c)) {
    let u = l[1];
    for (const f of i) {
      const h = co(o, f, u);
      h && h[0] - u < 160 && (u = h[1]);
    }
    const d = e.ownerDocument.createRange();
    if (d.setStart(s[l[0]].node, s[l[0]].start), d.setEnd(s[u - 1].node, s[u - 1].end), n(d)) return d;
  }
  return null;
}
const gi = 30, N0 = 120, cu = (e) => {
  var t;
  return ((t = e.shellEl) == null ? void 0 : t.closest(".reader-stage")) ?? e.shellEl;
};
function _0(e) {
  var r;
  const t = e.getBoundingClientRect(), n = (r = e.querySelector(".reader-side-rail")) == null ? void 0 : r.getBoundingClientRect();
  return { left: t.left + 12, top: t.top + 60, right: n != null && n.width ? n.left - 12 : t.right - 12, bottom: t.bottom - 60 };
}
function lu(e, t) {
  var r;
  const n = cu(e);
  return n != null && n.querySelector(":scope > .reader-book") ? n.querySelector(`.reader-book ${$t(t.page)}`) : ((r = e.shellEl) == null ? void 0 : r.querySelector($t(t.page, t.pane))) ?? null;
}
const yi = (e, t, n) => {
  const r = { left: t.left + n.x * t.width, top: t.top + n.y * t.height, right: t.left + (n.x + n.w) * t.width, bottom: t.top + (n.y + n.h) * t.height }, o = Bt(e);
  return o ? o.project(r) : r;
};
function bi(e, t, n = []) {
  const r = t && lu(e, t), o = r && hn(r), s = o && yi(r, o, { x: 0, y: 0, w: 1, h: 1 });
  if (!s) return null;
  const a = (n.length ? n : t.box ? [t.box] : []).flatMap((i) => yi(r, o, i) ?? []);
  return {
    page: s,
    source: a.length ? { left: Math.min(...a.map((i) => i.left)), top: Math.min(...a.map((i) => i.top)), right: Math.max(...a.map((i) => i.right)), bottom: Math.max(...a.map((i) => i.bottom)) } : null
  };
}
function L0(e, t) {
  const n = [".reader-layout-page", ".reader-html-page", ".textLayer"].map((i) => e.querySelector(i)).find((i) => {
    var c;
    return (c = i == null ? void 0 : i.textContent) == null ? void 0 : c.trim();
  }), r = n && hn(e);
  if (!r) return null;
  const o = (i) => {
    var c;
    return ((c = ql(Wl(i), [r])[0]) == null ? void 0 : c.rects) ?? [];
  }, s = t.box, a = A0(n, t.quote, (i) => {
    const c = o(i)[0];
    return !s || !!(c && c.y + c.h > s.y - 0.01 && c.y < s.y + s.h + 0.01);
  });
  return a ? o(a) : [];
}
function C0(e) {
  const t = A(e);
  t.current = e;
  const [n, r] = N([]), o = A(0), s = _(() => {
    o.current += 1, r((i) => i.length ? [] : i);
  }, []), a = _(async (i, c) => {
    o.current += 1;
    const l = o.current, u = i.sources.map((b) => _s(b, t.current)), [d] = u;
    if (!d) return;
    bi(t.current, d) || t.current.goToPage(d.page, d.pane, "复习");
    const f = (b) => {
      var y, g, k;
      const { shellEl: w } = t.current, p = cu(t.current), S = (y = bi(t.current, d, b)) == null ? void 0 : y.source;
      if (!w || !p || !S || p.querySelector(":scope > .reader-book")) return;
      const v = M0({ room: _0(p), source: S, card: ((g = c()) == null ? void 0 : g.getBoundingClientRect()) ?? null });
      v && ((k = w.scrollTo) == null || k.call(w, { top: w.scrollTop + v, behavior: "smooth" }));
    }, h = u.map(() => null);
    for (let b = 0; b <= gi; b += 1) {
      const w = b === gi;
      if (u.forEach((p, S) => {
        if (h[S]) return;
        const v = lu(t.current, p), y = p.quote && v ? L0(v, p) : p.quote ? null : [];
        if (y === null && !w) return;
        const g = y != null && y.length ? y : p.box ? [p.box] : [], k = v != null && v.closest(".reader-book") ? v.getAttribute(Le) : p.pane;
        h[S] = { page: p.page, pane: k, rects: g }, S === 0 && requestAnimationFrame(() => {
          o.current === l && f(g);
        });
      }), r(h.filter((p) => !!(p != null && p.rects.length))), h.every(Boolean) || (b === 0 && f([]), await new Promise((p) => setTimeout(p, N0)), o.current !== l)) return;
    }
  }, []);
  return D(() => () => {
    o.current += 1;
  }, []), j(() => ({ marks: n, show: a, clear: s }), [n, a, s]);
}
const $0 = dn(() => import("./QuizCard-QLJNXFDW.js")), O0 = dn(() => import("./QuizReview-Bs9NuKz-.js")), D0 = "(max-width: 899px)";
function F0() {
  try {
    const e = Ye();
    return { ask: e.ask ?? null, learning: e.learning === void 0 ? wf() : e.learning };
  } catch {
    return { ask: null, learning: null };
  }
}
function B0() {
  const e = Je(), { documentId: t, resetKey: n, regions: r, metadata: o, visibleMode: s, closePanel: a } = e, { offerUndo: i, top: c, margin: l } = Kn(), u = j(F0, []), d = E0(u.learning, t, i), f = C0(e), [h, b] = N(null), w = A(0);
  D(() => b(null), [n]);
  const p = _((F) => {
    w.current += 1, b({ ...F, serial: w.current });
  }, []), S = _(() => b(null), []), v = _((F) => {
    const O = Ct(), H = O ? Ur() : [], G = F.target.closest(`[${_e}]`), V = G && hn(G), Z = (O == null ? void 0 : O.pane) ?? ((V == null ? void 0 : V.pane) === "translated" ? "translated" : "source");
    let ee = O ? y0(r, o, H) : [];
    if (!ee.length && V) {
      const oe = zr(r, o, Z, V.page, { x: (F.clientX - V.left) / V.width, y: (F.clientY - V.top) / V.height });
      ee = oe ? [oe.itemId] : [];
    }
    return bf(g0(r, Z), ee, { pane: Z, selection: O == null ? void 0 : O.text });
  }, [r, o]), { questions: y, records: g, status: k } = d, x = !!u.learning, T = _((F) => {
    if (!x || !F.target.closest(`[${_e}]`)) return [];
    const O = r.length ? v(F) : null, H = new Set(O == null ? void 0 : O.focus), G = y.filter((ee) => ee.focus.some((oe) => H.has(oe))), V = [...G.filter(({ id: ee }) => {
      var oe;
      return ((oe = g.get(ee)) == null ? void 0 : oe.last) !== "right";
    }), ...G.filter(({ id: ee }) => {
      var oe;
      return ((oe = g.get(ee)) == null ? void 0 : oe.last) === "right";
    })].map(({ id: ee }) => ee), Z = t ? r.length ? O ? k === "loading" ? "题库还没读好，等一下" : !V.length && !u.ask ? "这里没有接上 AI，出不了题" : "" : "这里没有认出来的字，出不了题" : "这本书没有识别出段落，出不了题" : "这本书不在书库里，题没有地方存";
    return [{
      key: "quiz",
      label: "考考我",
      inSelectionBar: "考考我",
      icon: Gd,
      disabled: Z || void 0,
      onSelect: () => {
        var oe, Q;
        if (!O) return;
        const ee = O.blocks.find((ve) => ve.ref === O.focus[0]);
        (Q = (oe = globalThis.getSelection) == null ? void 0 : oe.call(globalThis)) == null || Q.removeAllRanges(), p({ kind: "ask", ids: V, material: O, spot: ee ? _s({ ref: ee.ref, page: ee.page, quote: "", pane: O.pane }, { regions: r, metadata: o, visibleMode: s }) : null });
      }
    }];
  }, [x, t, r, o, s, v, y, g, k, u, p]), I = j(() => b0(y, (F) => {
    const O = g.get(F);
    return O ? O.last === "right" : null;
  }, { regions: r, metadata: o, visibleMode: s }), [y, g, r, o, s]), P = _((F) => p({ kind: "review", ids: F.ids, material: null, spot: null }), [p]), M = j(() => S0({ dots: I, questions: y, open: l.open, setOpen: l.setOpen, onOpen: P }), [I, y, l, P]), { marks: E } = f, R = j(() => ({
    menuItems: T,
    margin: M,
    ...E.length ? {
      pageLayer: ({ page: F, pane: O, width: H, height: G, active: V }) => V ? /* @__PURE__ */ m(T0, { marks: E.filter((Z) => Z.page === F && Z.pane === O), width: H, height: G }) : null
    } : {},
    ...E.length ? {
      book: { paint: (F, O) => E.filter((H) => H.page === F && H.pane === O).map(({ rects: H }, G) => ({ kind: "highlight", id: `quiz-${G}`, rects: H })) }
    } : {}
  }), [T, E, M]);
  ct(R);
  const $ = _((F) => {
    var O;
    (O = globalThis.matchMedia) != null && O.call(globalThis, D0).matches && a(), p({ kind: "review", ids: F, material: null, spot: null });
  }, [p, a]);
  return /* @__PURE__ */ L(zn, { fallback: null, children: [
    h ? /* @__PURE__ */ m($0, { session: h, book: d, port: u.ask, source: f, onClose: S }, h.serial) : null,
    c.host && x && t ? jn(/* @__PURE__ */ m(O0, { book: d, onStart: $, onTaken: c.setTaken }), c.host) : null
  ] });
}
const z0 = { id: "quiz", title: "考考我", Component: B0 };
function uu(e, t, n, r) {
  const o = ({ left: a, right: i, top: c, bottom: l }) => n >= a && n <= i && r >= c && r <= l, s = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let a = s.nextNode(); a; a = s.nextNode())
    if (!(!a.parentElement || !o(a.parentElement.getBoundingClientRect())))
      for (const { index: i, 0: c } of a.data.matchAll(t)) {
        const l = document.createRange();
        l.setStart(a, i), l.setEnd(a, i + c.length);
        const u = l.getBoundingClientRect();
        if (o(u)) return { text: c, rect: u };
      }
  return null;
}
const Ko = "retainpdf:reader:study-words:v1", H0 = 200, U0 = 1e3, Er = ({ block_id: e, lemma: t, seen_on: n }) => `${e}|${t}|${n}`;
function xr() {
  try {
    const e = JSON.parse(localStorage.getItem(Ko) || "{}");
    return e && typeof e == "object" && !Array.isArray(e) ? e : {};
  } catch {
    return {};
  }
}
function du(e) {
  try {
    const t = Object.entries(e).filter(([, { clicks: n, seen: r }]) => n.length || r.length);
    t.length ? localStorage.setItem(Ko, JSON.stringify(Object.fromEntries(t))) : localStorage.removeItem(Ko);
  } catch {
  }
}
function fu(e, { clicks: t = [], seen: n = [] }) {
  const r = xr(), o = r[e] ?? { clicks: [], seen: [] }, s = new Set(o.seen.map(Er));
  r[e] = {
    clicks: [...o.clicks, ...t].slice(-3e3),
    seen: [...o.seen, ...n.filter((a) => !s.has(Er(a)))].slice(-3e3)
  }, du(r);
}
function j0(e, t) {
  const n = xr(), r = n[e];
  if (!r) return;
  const o = new Set(t.clicks.map(({ click_id: a }) => a)), s = new Set(t.seen.map(Er));
  n[e] = { clicks: r.clicks.filter(({ click_id: a }) => !o.has(a)), seen: r.seen.filter((a) => !s.has(Er(a))) }, du(n);
}
let lo = null;
function W0(e) {
  return lo ?? (lo = (async () => {
    for (const t of Object.keys(xr()))
      for (; ; ) {
        const n = xr()[t], r = { clicks: (n == null ? void 0 : n.clicks.slice(0, H0)) ?? [], seen: (n == null ? void 0 : n.seen.slice(0, U0)) ?? [] };
        if (!r.clicks.length && !r.seen.length) break;
        try {
          await e.record(t, r);
        } catch (o) {
          const s = Number(o == null ? void 0 : o.status);
          if (!(s >= 400 && s < 500) || [401, 403, 408, 429].includes(s)) return;
          console.warn("[reader] 学习版的记录后端不收，丢掉这一批", o);
        }
        j0(t, r);
      }
  })().finally(() => {
    lo = null;
  })), lo;
}
const hu = "reader-study-word", mu = "data-study-word", q0 = 0.06, K0 = 1e3, Mr = (e) => e.toLowerCase().replace(/\s+/g, " ").trim(), V0 = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function X0(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e)
    for (const r of n.studyWords ?? []) {
      const { page: o } = n.translated, s = t.get(o) ?? [];
      s.push({ word: r, region: n, page: o }), t.set(o, s);
    }
  return t;
}
function Y0(e) {
  const t = [...new Set(e.map(({ word: n }) => Mr(n.word)))].sort((n, r) => r.length - n.length);
  return t.length ? new RegExp(`(?<![A-Za-z])(?:${t.map((n) => V0(n).replace(/ /g, "\\s+")).join("|")})(?![A-Za-z])`, "gi") : null;
}
function J0(e, t) {
  return [...e.matchAll(t)].map((n) => ({
    start: n.index,
    end: n.index + n[0].length,
    className: hu,
    attrs: { [mu]: Mr(n[0]) }
  }));
}
function G0(e, t, n, r) {
  let o = null;
  for (const s of e) {
    if (Mr(s.word.word) !== Mr(n)) continue;
    const a = et(s.region, t, "translated"), i = a ? tt(a, 1, 1) : null;
    if (!i) continue;
    const c = Math.max(i.left - r.x, r.x - i.left - i.width, 0) + Math.max(i.top - r.y, r.y - i.top - i.height, 0);
    if (c > q0) continue;
    const l = Math.max(1, pu(s.region).length), u = i.top + i.height * (s.word.range[0] / l), d = c * 100 + Math.abs(u - r.y);
    (!o || d < o.cost) && (o = { place: s, cost: d });
  }
  return (o == null ? void 0 : o.place) ?? null;
}
function pu(e) {
  return e.translatedBlockText ?? e.translated.text;
}
function Z0({ region: e, word: t }) {
  const n = pu(e), [r, o] = t.range, s = Math.max(...["。", "！", "？", `
`].map((i) => n.lastIndexOf(i, r - 1))) + 1, a = n.slice(o).search(/[。！？\n]/);
  return n.slice(s, a < 0 ? void 0 : o + a + 1).trim().slice(0, K0);
}
const Q0 = 6e3, wi = 1e3, ek = 5e3;
function Vo() {
  try {
    return Ye().studyWords ?? null;
  } catch {
    return null;
  }
}
function tk(e = /* @__PURE__ */ new Date()) {
  const t = (n) => `${n}`.padStart(2, "0");
  return `${e.getFullYear()}-${t(e.getMonth() + 1)}-${t(e.getDate())}`;
}
function nk(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const { word: o, region: s } of e.get(t) ?? [])
    r.set(`${s.itemId}|${o.lemma}`, { lemma: o.lemma, zh: o.zh, kind: o.kind, page: t, block_id: s.itemId, seen_on: n });
  return [...r.values()];
}
function rk({ documentId: e, index: t, reading: n, currentPage: r }) {
  const o = A(null), s = _(() => {
    o.current !== null && window.clearTimeout(o.current), o.current = null;
    const i = Vo();
    i && W0(i);
  }, []), a = _(() => {
    o.current ?? (o.current = window.setTimeout(s, ek));
  }, [s]);
  return D(() => {
    a();
    const i = () => {
      document.visibilityState === "hidden" && s();
    };
    return document.addEventListener("visibilitychange", i), () => {
      document.removeEventListener("visibilitychange", i), s();
    };
  }, [s, a]), D(() => {
    if (!e || !t.size || !n || !Vo()) return;
    const i = /* @__PURE__ */ new Set();
    let c = 0, l = 0;
    const u = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const d = r();
      l = d === c ? l + wi : 0, c = d;
      const f = tk(), h = `${c}|${f}`;
      if (l < Q0 || i.has(h)) return;
      i.add(h);
      const b = nk(t, c, f);
      b.length && (fu(e, { seen: b }), a());
    }, wi);
    return () => window.clearInterval(u);
  }, [e, t, n, r, a]), a;
}
const Xo = 6, uo = 8;
function ok(e, t, n) {
  const r = e.top - Xo - t.height;
  return {
    left: Math.max(uo, Math.min((e.left + e.right - t.width) / 2, n.width - t.width - uo)),
    top: r >= uo ? r : e.bottom + Xo
  };
}
function sk({ place: { word: e }, anchor: t }) {
  const n = A(null), [r, o] = N({ left: t.left, top: t.bottom + Xo });
  return Ie(() => {
    const s = n.current;
    s && o(ok(t, { width: s.offsetWidth, height: s.offsetHeight }, { width: window.innerWidth }));
  }, [t, e]), /* @__PURE__ */ L("div", { ref: n, className: "reader-study-meaning", role: "status", style: r, children: [
    /* @__PURE__ */ m("strong", { children: e.zh }),
    e.lemma.toLowerCase() === e.word.toLowerCase() ? null : /* @__PURE__ */ m("span", { lang: "en", children: e.lemma })
  ] });
}
function ak() {
  const { regions: e, metadata: t, shellEl: n, documentId: r, versionId: o, visibleMode: s, currentPage: a, resetKey: i } = Je(), c = j(() => X0(e), [e]), l = j(() => new Map([...c].map(([b, w]) => [b, Y0(w)])), [c]), u = rk({ documentId: r, index: c, reading: s !== "source", currentPage: a }), [d, f] = N(null);
  D(() => f(null), [i, c]), D(() => {
    if (!n || !c.size) return;
    const b = (S) => {
      var G, V, Z;
      const v = S.target, y = Bt(v), g = Hr(S), k = (G = g.target) == null ? void 0 : G.closest(`[${_e}]`), x = Number(k == null ? void 0 : k.getAttribute(_e)), T = l.get(x), I = y ? null : v == null ? void 0 : v.closest(`.${hu}`), P = I ? { text: I.getAttribute(mu) || "", rect: I.getBoundingClientRect() } : y && (k == null ? void 0 : k.getAttribute(Le)) === "translated" && T ? uu(k, T, g.clientX, g.clientY) : null, M = k == null ? void 0 : k.getBoundingClientRect();
      if (!P || !(M != null && M.width) || !M.height || S.button !== 0 || S.metaKey || S.ctrlKey || S.shiftKey || `${((V = window.getSelection) == null ? void 0 : V.call(window)) || ""}`.trim()) {
        f(null);
        return;
      }
      const E = G0(c.get(x) ?? [], t, P.text, { x: (g.clientX - M.left) / M.width, y: (g.clientY - M.top) / M.height });
      if (!E || (f({ place: E, anchor: (y == null ? void 0 : y.project(P.rect)) ?? P.rect }), !r || !Vo())) return;
      const { word: { lemma: R, word: $, zh: F, kind: O }, region: H } = E;
      fu(r, {
        clicks: [{
          click_id: `c_${((Z = crypto.randomUUID) == null ? void 0 : Z.call(crypto)) ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`,
          translation_version_id: o,
          lemma: R,
          word: $,
          zh: F,
          kind: O,
          page: x,
          block_id: H.itemId,
          sentence: Z0(E),
          clicked_at: Date.now()
        }]
      }), u();
    }, w = () => f(null), p = n.closest(".reader-stage") ?? n;
    return p.addEventListener("click", b), n.addEventListener("scroll", w, { passive: !0 }), p.addEventListener("wheel", w, { passive: !0 }), document.addEventListener("keydown", w), () => {
      p.removeEventListener("click", b), n.removeEventListener("scroll", w), p.removeEventListener("wheel", w), document.removeEventListener("keydown", w);
    };
  }, [n, c, l, t, r, o, u]);
  const h = j(() => ({
    textMarks: c.size ? (b, { page: w, pane: p }) => {
      const S = p === "translated" ? l.get(w) : null;
      return S ? J0(b, S) : [];
    } : void 0,
    book: c.size ? { words: (b, w) => w === "translated" ? l.get(b) ?? null : null } : void 0
  }), [c, l]);
  return ct(h), d ? /* @__PURE__ */ m(sk, { ...d }) : null;
}
const ik = { id: "study", title: "学习版（点词看意思）", Component: ak };
function ck() {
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
const vi = { figure: "图", table: "表", formula: "公式", text: "文字" }, xt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function Ls(e, t, n) {
  const r = et(e, t, n), o = r ? tt(r, 1, 1) : null;
  if (!r || !o) return null;
  const s = ml({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: a, height: i } = r.pageSize;
  return { page: r.box.page, fraction: s, aspect: s.height * i / Math.max(1e-6, s.width * a) };
}
function lk(e, t, n) {
  let r = 0, o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = et(u, t, n), f = d ? tt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), s = Math.min(s, f.top), a = Math.max(a, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = ml({ left: o, top: s, width: a - o, height: i - s });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function uk(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function dk(e, t) {
  const n = (o) => {
    const s = qe(o);
    return s === "figure" || s === "table" ? "visual" : s;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function fk({
  itemId: e,
  regions: t,
  metadata: n,
  documents: r,
  panes: o,
  translatedLayout: s = null,
  onNavigate: a,
  onClose: i
}) {
  var M;
  const c = t.find((E) => E.itemId === e) ?? null, l = j(() => c ? dk(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = N(xt.indexOf(1)), h = xt[d], b = A(null), [w, p] = N(0);
  Ie(() => {
    const E = b.current;
    if (!E) return;
    const R = () => p(E.clientWidth);
    R();
    const $ = typeof ResizeObserver == "function" ? new ResizeObserver(R) : null;
    return $ == null || $.observe(E), () => $ == null ? void 0 : $.disconnect();
  }, []);
  const S = _((E) => {
    const R = l[u + E];
    R && a(R.itemId);
  }, [l, u, a]);
  D(() => {
    const E = (R) => {
      if (R.key === "Escape")
        R.preventDefault(), i();
      else if (R.key === "ArrowLeft")
        R.preventDefault(), S(-1);
      else if (R.key === "ArrowRight")
        R.preventDefault(), S(1);
      else if (R.key === "+" || R.key === "=")
        R.preventDefault(), f(($) => Math.min(xt.length - 1, $ + 1));
      else if (R.key === "-" || R.key === "_")
        R.preventDefault(), f(($) => Math.max(0, $ - 1));
      else if (R.key === "0")
        R.preventDefault(), f(xt.indexOf(1));
      else
        return;
      R.stopPropagation();
    };
    return window.addEventListener("keydown", E, !0), () => window.removeEventListener("keydown", E, !0);
  }, [i, S]), D(() => {
    const E = b.current;
    if (!E) return;
    const R = ($) => {
      !$.ctrlKey && !$.metaKey || ($.preventDefault(), f((F) => Math.max(0, Math.min(xt.length - 1, F + ($.deltaY < 0 ? 1 : -1)))));
    };
    return E.addEventListener("wheel", R, { passive: !1 }), () => E.removeEventListener("wheel", R);
  }, []);
  const v = A(null);
  if (!c) return null;
  const y = qe(c), g = o.map((E) => ({
    pane: E,
    pdf: (E === "translated" && s ? r.source : r[E]) ?? null,
    where: Ls(c, n, E)
  })).filter((E) => !!(E.pdf && E.where)), k = 16, x = typeof window > "u" ? 800 : window.innerHeight, T = Math.min(880, x * 0.9) - 56 - 32 - (g.length > 1 ? 26 : 0), I = g.length ? uk(Math.max(120, (w - k * (g.length - 1) - 32) / g.length), T, g.map((E) => E.where.aspect)) : 0, P = ((M = g[0]) == null ? void 0 : M.where.page) ?? c.source.page;
  return /* @__PURE__ */ L("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${vi[y] ?? "这一块"}`, children: [
    /* @__PURE__ */ m("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ L("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ L("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ L("span", { className: "reader-zoom-title", children: [
          vi[y] ?? "这一块",
          " · 第 ",
          P,
          " 页"
        ] }),
        /* @__PURE__ */ m("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ L("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ m(_t, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => S(-1), children: /* @__PURE__ */ m(ls, { ...ke, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(_t, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => S(1), children: /* @__PURE__ */ m(Ec, { ...ke, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(_t, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((E) => Math.max(0, E - 1)), children: /* @__PURE__ */ m(xc, { ...ke, "aria-hidden": !0 }) }),
          /* @__PURE__ */ L(X, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(xt.indexOf(1)), children: [
            Math.round(h * 100),
            "%"
          ] }),
          /* @__PURE__ */ m(_t, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === xt.length - 1, onClick: () => f((E) => Math.min(xt.length - 1, E + 1)), children: /* @__PURE__ */ m(Mc, { ...ke, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(_t, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ m(ht, { ...ke, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ m(
        "div",
        {
          ref: b,
          className: "reader-zoom-body",
          onPointerDown: (E) => {
            const R = b.current;
            !R || E.button !== 0 || (v.current = { x: E.clientX, y: E.clientY, left: R.scrollLeft, top: R.scrollTop }, R.setPointerCapture(E.pointerId));
          },
          onPointerMove: (E) => {
            const R = b.current, $ = v.current;
            !R || !$ || (R.scrollLeft = $.left - (E.clientX - $.x), R.scrollTop = $.top - (E.clientY - $.y));
          },
          onPointerUp: () => {
            v.current = null;
          },
          children: g.length && w ? /* @__PURE__ */ m("div", { className: "reader-zoom-columns", style: { gap: k }, children: g.map(({ pane: E, pdf: R, where: $ }) => /* @__PURE__ */ L("figure", { className: "reader-zoom-column", children: [
            g.length > 1 ? /* @__PURE__ */ m("figcaption", { children: E === "source" ? "原文" : "译文" }) : null,
            E === "translated" && s ? /* @__PURE__ */ m(gu, { layout: s, pdf: R, where: $, cssWidth: I * h }) : /* @__PURE__ */ m(
              qn,
              {
                className: "reader-zoom-canvas",
                pdf: R,
                page: $.page,
                region: $.fraction,
                cssWidth: I * h,
                label: `${E === "source" ? "原文" : "译文"}第 ${$.page} 页`
              }
            )
          ] }, E)) }) : /* @__PURE__ */ m("p", { className: "reader-zoom-empty", children: w ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function gu({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, s = r / Math.max(1e-6, n.fraction.width), a = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ L("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ m(qn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ m(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * s, top: -n.fraction.top * a, width: s, height: a },
        children: /* @__PURE__ */ m(
          Ts,
          {
            source: e.source,
            page: n.page,
            width: s,
            height: a,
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
const hk = 4e3;
function mk(e, t, n, r, o) {
  let s = null, a = 1 / 0;
  for (const i of e) {
    if (!Ir(i)) continue;
    const c = et(i, t, n), l = (c == null ? void 0 : c.box.page) === r ? tt(c, 1, 1) : null;
    !l || o.x < l.left || o.x > l.left + l.width || o.y < l.top || o.y > l.top + l.height || l.width * l.height < a && (s = i, a = l.width * l.height);
  }
  return s;
}
function pk(e, { target: t, clientX: n, clientY: r, page: o }) {
  const s = t.closest(`[${_e}]`);
  if (!s || o < 1) return null;
  const a = s.getAttribute(Le) === "translated" ? "translated" : "source", i = e.regions.find((u) => u.itemId === e.hoveredItemId());
  if (i && Ir(i)) return { region: i, pane: a };
  const c = s.getBoundingClientRect();
  if (c.width <= 0 || c.height <= 0) return null;
  const l = mk(e.regions, e.metadata, a, o, { x: (n - c.left) / c.width, y: (r - c.top) / c.height });
  return l ? { region: l, pane: a } : null;
}
async function gk(e, t, n) {
  const r = n === "translated" ? e.pdfDocuments.translated ?? await e.translatedPane.loadPdf().catch(() => null) : null, o = r ? "translated" : "source", s = Ls(t, e.metadata, o);
  if (!s) throw new Error("这一块在书页上的位置认不出来");
  return Ps({ source: e.pdfDocuments.source, translated: r }, { page: s.page, pane: o, region: s.fraction });
}
function yk(e, t, { put: n, teachBlocked: r }) {
  var f, h;
  const o = { key: "whiteboard", label: "放上白板", icon: Rc }, s = Ct();
  if (s) {
    const b = s.text.slice(0, hk), w = (f = Ur()[0]) == null ? void 0 : f.rects[0], p = w ? zr(e.regions, e.metadata, s.pane, s.page, { x: w.x + Math.min(w.w, 0.01), y: w.y + w.h / 2 }) : null, S = { page: s.page, pane: s.pane, ...p ? { itemId: p.itemId } : {} }, v = (y) => {
      var g, k;
      (k = (g = globalThis.getSelection) == null ? void 0 : g.call(globalThis)) == null || k.removeAllRanges(), n(y);
    };
    return [
      { ...o, inSelectionBar: "白板", onSelect: () => v({ kind: "quote", text: b, source: S }) },
      { key: "whiteboard-teach", label: "在白板上讲", ...r ? { disabled: r } : {}, onSelect: () => v({ kind: "teach", text: b, source: S }) }
    ];
  }
  const a = pk(e, t);
  if (!a) return [{ ...o, disabled: "选一段字，或对着公式、图、表点右键，就能放上去", onSelect: () => {
  } }];
  const { region: i, pane: c } = a, l = { page: ((h = Ls(i, e.metadata, c)) == null ? void 0 : h.page) ?? t.page, pane: c, itemId: i.itemId }, u = () => gk(e, i, c), d = qe(i) === "formula" ? gc(Pd(i, "source")) : "";
  return [{ ...o, onSelect: () => n(d ? { kind: "formula", tex: d, source: l, picture: u } : { kind: "picture", source: l, picture: u }) }];
}
const bk = () => {
  var e;
  return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(max-width: 899px)").matches) ?? !1;
}, wk = dn(() => import("./ReaderWhiteboardPanel-DZ3apXwh.js").then((e) => ({ default: e.ReaderWhiteboardPanel }))), Yo = { id: "whiteboard", label: "白板", short: "白板", Icon: Rc, needsJob: !1 };
function vk() {
  const e = Je(), t = e.activePanel === Yo.id, n = Is(t), { resetKey: r, regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: c, openPanel: l } = e, u = j(() => ck(), [r]), d = j(() => {
    try {
      return Ye().ask ?? null;
    } catch {
      return null;
    }
  }, []), f = _((T) => {
    u.put(T), l(Yo.id);
  }, [u, l]), [h, b] = N(!1), w = _(() => b(!1), []);
  D(() => {
    t || b(!1);
  }, [t]);
  const p = ({ page: T, pane: I, region: P, canvas: M }) => {
    b(!1), f({ kind: "picture", source: { page: T, pane: I }, picture: () => Ps({ ...i, loadTranslated: c.loadPdf }, { page: T, pane: I, region: P, canvas: M }) });
  }, S = j(() => ({
    onCrop: () => b(!0),
    ...t && bk() ? { why: "屏幕窄，白板盖住了书页；在书上对着图点右键也能放" } : {}
  }), [t]), [v, y] = N(""), g = _((T) => yk({ regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: c }, T, {
    put: f,
    teachBlocked: d ? "" : "还没接上 AI"
  }), [o, s, a, i, c, f, d]), k = j(() => ({ menuItems: g, takesPointer: h }), [g, h]);
  if (ct(k), !n) return null;
  const x = /* @__PURE__ */ m(zn, { fallback: null, children: /* @__PURE__ */ m(wk, { open: t, onClose: e.closePanel, inbox: u, askPort: d, crop: S, onUnsaved: y }) });
  return /* @__PURE__ */ L(Me, { children: [
    e.panelHost ? jn(x, e.panelHost) : x,
    h ? /* @__PURE__ */ m(Fl, { then: "放上白板", onDone: p, onCancel: w }) : null,
    v && !t ? /* @__PURE__ */ L("div", { className: "reader-highlight-error", role: "status", children: [
      "白板没存上：",
      v,
      "。再打开白板会接着存"
    ] }) : null
  ] });
}
const kk = {
  id: "whiteboard",
  title: "白板",
  Component: vk,
  panels: [Yo]
}, yu = "reader-xref", Jo = "data-xref", xn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, Sk = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${xn})`), Tk = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function Go(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function Ek(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function xk(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function Mk(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const c = qe(i);
    return c === "figure" || c === "table" || c === "formula";
  }, s = (i) => {
    const c = [];
    for (let l = t + i; o(e[l]) && c.length < 40; l += i) c.push(e[l]);
    return i < 0 ? c.reverse() : c;
  }, a = s(n === "table" ? 1 : -1);
  return a.length ? a : s(n === "table" ? -1 : 1);
}
function Rk(e, t, n) {
  return (e.find((o) => qe(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function Pk(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const s = qe(r), a = xk(r);
    if (s === "formula") {
      for (const b of a.matchAll(Tk)) {
        const w = Go(b[1]);
        w && n({ key: `equation:${w}`, kind: "equation", label: w, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (s !== "text" && s !== "region") return;
    const i = Sk.exec(a);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && a.length > 400) return;
    const l = Ek(i[1]), u = Go(i[2]), d = Mk(e, o, l), f = [...d.map((b) => b.itemId), r.itemId], h = new Map(e.map((b, w) => [b.itemId, w]));
    f.sort((b, w) => (h.get(b) ?? 0) - (h.get(w) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: Rk(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const Ik = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${xn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${xn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${xn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${xn})\s*[）)]`, "g"), kind: () => "equation" }
];
function Ak(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: s } of Ik) {
    o.lastIndex = 0;
    for (const a of e.matchAll(o)) {
      const i = a.length > 2 ? a[1] : "", c = Go(a[a.length - 1]), l = `${s(i)}:${c}`;
      if (!t.has(l)) continue;
      const u = a.index ?? 0;
      n.push({ start: u, end: u + a[0].length, key: l });
    }
  }
  n.sort((o, s) => o.start - s.start);
  const r = [];
  for (const o of n)
    (!r.length || o.start >= r[r.length - 1].end) && r.push(o);
  return r;
}
function Nk(e, t) {
  return Ak(e, t).map((n) => ({ start: n.start, end: n.end, className: yu, attrs: { [Jo]: n.key } }));
}
const _k = { figure: "图", table: "表", equation: "式" };
function ki(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${_k[e.kind]} ${e.label}`;
}
const Lk = 380, Ck = 320, Yt = 8;
function $k(e, t, n) {
  const r = Math.max(Yt, Math.min(e.left, n.width - t.width - Yt)), o = e.bottom + Yt, s = o + t.height <= n.height - Yt ? o : Math.max(Yt, e.top - Yt - t.height);
  return { left: r, top: s };
}
function Ok({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const s = e.target.itemIds.map((h) => t.find((b) => b.itemId === h)).filter((h) => !!h);
  if (!s.length) return null;
  const a = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const h of a) {
    const b = h === "translated" && !r.translated ? o : null, w = b ? r.source : r[h], p = w ? lk(s, n, h) : null;
    if (w && p) {
      i = { pdf: w, where: p, layout: b };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(Lk, Ck / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = $k(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ L("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ L("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ m("span", { children: ki(e.target) }),
      /* @__PURE__ */ L("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ m(gu, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ m(qn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: ki(e.target) })
  ] });
}
const Dk = 250;
function Fk(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function Bk(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1), a = n === "back" ? { back: s, forward: [...e.forward, t] } : { back: [...e.back, t], forward: s };
  return { to: o, history: a };
}
function zk({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, s] = N(null), [a, i] = N({ back: [], forward: [] }), c = A(a);
  c.current = a;
  const l = A(null), u = A({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = _(() => {
    const { shellEl: h, primaryPane: b } = u.current;
    return rn(h, b);
  }, []);
  D(() => {
    if (!e) return;
    const h = (y) => {
      var g, k;
      return (k = (g = y.target) == null ? void 0 : g.closest) == null ? void 0 : k.call(g, `.${yu}`);
    }, b = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, w = (y) => {
      var T;
      const g = h(y);
      if (!g) return;
      const k = u.current.index.get(g.getAttribute(Jo) || "");
      if (!k) return;
      const x = ((T = g.closest("[data-reader-pane]")) == null ? void 0 : T.getAttribute("data-reader-pane")) || u.current.primaryPane;
      b(), l.current = window.setTimeout(() => {
        const I = g.getBoundingClientRect();
        s({ target: k, pane: x, anchor: { left: I.left, top: I.top, right: I.right, bottom: I.bottom } });
      }, Dk);
    }, p = (y) => {
      const g = h(y);
      !g || g.contains(y.relatedTarget) || (b(), s(null));
    }, S = (y) => {
      var I, P;
      const g = h(y);
      if (!g || y.button !== 0 || y.metaKey || y.ctrlKey || y.shiftKey || `${((I = window.getSelection) == null ? void 0 : I.call(window)) || ""}`.trim()) return;
      const k = u.current.index.get(g.getAttribute(Jo) || "");
      if (!k) return;
      y.preventDefault(), y.stopPropagation(), b(), s(null);
      const x = ((P = g.closest("[data-reader-pane]")) == null ? void 0 : P.getAttribute("data-reader-pane")) || u.current.primaryPane, T = d();
      T && i((M) => Fk(M, T)), u.current.follow(k, x);
    }, v = () => {
      b(), s(null);
    };
    return e.addEventListener("pointerover", w), e.addEventListener("pointerout", p), e.addEventListener("click", S, !0), e.addEventListener("scroll", v, { passive: !0 }), () => {
      b(), e.removeEventListener("pointerover", w), e.removeEventListener("pointerout", p), e.removeEventListener("click", S, !0), e.removeEventListener("scroll", v);
    };
  }, [e, d]);
  const f = _((h) => {
    const b = d();
    if (!b) return !1;
    const w = Bk(c.current, b, h);
    if (!w) return !1;
    const { shellEl: p, primaryPane: S } = u.current;
    return Dt(p, w.to, "auto", S) ? (i(w.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: _(() => s(null), []),
    canGoBack: a.back.length > 0,
    backPage: a.back.length ? a.back[a.back.length - 1].page : null,
    goBack: _(() => f("back"), [f])
  };
}
const Hk = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function Uk() {
  const e = Je(), t = j(() => Pk(e.regions), [e.regions]), { jumpToBlock: n } = e, r = _((a, i) => n(a.itemId, i, "引用"), [n]), o = zk({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), s = j(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (a) => Nk(a, t) : void 0,
    shortcuts: Hk
  }), [t]);
  return ct(s), /* @__PURE__ */ L(Me, { children: [
    o.preview ? /* @__PURE__ */ m(Ok, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ L(X, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ m(yc, { ...Ae, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const jk = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: Uk }, Si = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), bu = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, Wk = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function qk(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function fo([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function it(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, s = { ...o.items };
  for (const a of n) s[a] = r(s[a] ?? qk(a));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: s } } };
}
function ut(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function Ti(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function Kk(e) {
  return e.role === "reviewer" ? `审校${fo(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${fo(e.range)}` : `翻译${fo(e.range)}`;
}
function Vk(e, t) {
  var a, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], s = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = s.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...s,
        pages: { ...s.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${bu[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(l.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        l = it(l, r, u.map((d) => d.id), (d) => ut(d, n, "排好版，落到书页上", "done", { status: "done" })), l = { ...l, counts: { ...l.counts, done: l.counts.done + u.length } };
      }
      return l;
    }
    case "items_skipped": {
      let c = s;
      for (const { item_id: l, reason: u } of t.items)
        c = it(c, r, [l], (d) => ut(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return c;
    }
    case "batch_sent": {
      const c = s.batches[t.batch_id], l = { role: t.role, section: t.section ?? null, ids: [...(c == null ? void 0 : c.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${l.section ? `（第 ${l.section} 节）` : ""}`;
      return it({ ...s, batches: { ...s.batches, [t.batch_id]: l }, stage: Kk(l) }, r, o, (h) => ut(
        h,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return it(s, r, o.slice(0, 1), (c) => ({ ...c, status: c.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return it(s, r, ((a = s.batches[t.batch_id]) == null ? void 0 : a.ids) ?? o, (c) => ut(c, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const c = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, l = ((i = s.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = it(s, r, t.ok_ids, (f) => ut(f, n, l ? `审校看完 · ${c}` : `译好了 · ${c}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = it(u, r, d, (f) => ut(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = it(s, r, o, (u) => ut(u, n, `${Wk[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = it(s, r, o.slice(0, 1), (l) => ut(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? Ti(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = it(s, r, o.slice(0, 1), (l) => ut(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? Ti(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
    }
    case "item_doubt": {
      const c = it(s, r, o.slice(0, 1), (l) => ut(l, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...c, counts: { ...c.counts, doubts: c.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...s, thinking: t.text };
    default:
      return s;
  }
}
function Xk(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function Yk(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const Jk = bu, Gk = 1800;
function Zk() {
  let e = Si, t = [];
  const n = /* @__PURE__ */ new Set();
  let r = !1;
  const o = () => {
    if (r) return;
    r = !0;
    const s = () => {
      r = !1, n.forEach((a) => a());
    };
    typeof requestAnimationFrame == "function" ? requestAnimationFrame(s) : setTimeout(s, 16);
  };
  return {
    get: () => e,
    subscribe: (s) => (n.add(s), () => {
      n.delete(s);
    }),
    push(s, a = !0) {
      a && t.push(s), e = Vk(e, s), o();
    },
    finish() {
      e = Xk(e), o();
    },
    reset(s = !0) {
      e = Si, s || (t = []), o();
    },
    recorded: () => t
  };
}
function Qk(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let s = 0;
  return r.forEach((a, i) => {
    const c = i ? Math.min(Math.max(a.ts - r[i - 1].ts, 0), Gk) : 0;
    s += c / t, o.push(setTimeout(() => e.push(a, !1), s));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, s + 200)), () => o.forEach(clearTimeout);
}
function wu(e, t) {
  return Wt(e.subscribe, () => e.get().pages[t]);
}
function eS(e) {
  return Wt(e.subscribe, e.get);
}
function tS({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = j(() => Zk(), [r]), s = Wt(o.subscribe, () => o.get().started), [a, i] = N(!0), [c, l] = N(/* @__PURE__ */ new Map()), [u, d] = N(!1), f = A(null), [h, b] = N("");
  D(() => {
    n && b(r);
  }, [n, r]);
  const w = h === r;
  D(() => {
    if (!e || !t || !w) return;
    const S = new AbortController();
    return e.stream(t, { signal: S.signal, onEvent: (v) => o.push(v) }).then(() => {
      S.signal.aborted || o.finish();
    }, () => {
    }), () => S.abort();
  }, [e, t, w, o]), D(() => {
    if (!s || !t) return;
    const S = Lc();
    if (!S) return;
    const v = new AbortController();
    return S.fetchLayout(t, { signal: v.signal }).then(
      (y) => l(new Map(y.pages.map((g) => [g.page_idx, g]))),
      () => {
      }
    ), () => v.abort();
  }, [s, t]), D(() => () => {
    var S;
    return (S = f.current) == null ? void 0 : S.call(f);
  }, [o]);
  const p = _((S) => {
    var v;
    (v = f.current) == null || v.call(f), i(!0), d(!0), f.current = Qk(o, S, () => d(!1));
  }, [o]);
  return { store: o, started: s, shown: a, setShown: i, layout: c, replaying: u, replay: p };
}
const nS = 58, rS = 96, oS = 720;
function sS(e) {
  const [t, n] = N(null);
  return Ie(() => {
    if (!e) return;
    const r = () => {
      const s = e.getBoundingClientRect(), a = s.width <= oS ? rS : nS;
      n({ top: s.top + a, left: s.left + s.width / 2, maxWidth: Math.min(720, s.width - 24) });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function aS({ trace: e, shellEl: t, total: n }) {
  const r = eS(e.store), o = sS(t), [s, a] = N(0);
  if (D(() => {
    r.counts.terms && a((h) => h + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const h of Object.values(r.pages))
    for (const b of Object.values(h.items)) (b.status === "done" || b.status === "skipped" || b.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return jn(
    /* @__PURE__ */ L(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: o,
        children: [
          /* @__PURE__ */ L("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ m("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ m("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ m("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ m("span", { style: { width: `${c}%` } }) }),
            /* @__PURE__ */ L("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              l
            ] }, `terms-${s}`),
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
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ L(Me, { children: [
              /* @__PURE__ */ L(X, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ m(Zd, { ...us, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ m(X, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ m(X, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ m(ht, { ...Ae, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ m("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const iS = 45, cS = 0.9;
function lS() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function uS(e, t = !0) {
  const n = [...e], r = !t || lS() || typeof requestAnimationFrame != "function", [o, s] = N(r ? n.length : 0), a = A(e), i = A(o);
  return D(() => {
    e.startsWith([...a.current].slice(0, i.current).join("")) || (i.current = 0), a.current = e;
    const c = [...e].length;
    if (r) {
      i.current = c, s(c);
      return;
    }
    let l = 0, u = performance.now();
    const d = (f) => {
      const h = (f - u) / 1e3;
      u = f;
      const b = c - i.current, w = Math.max(iS, b / cS);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(w * h))), s(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : s(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const Ei = {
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
function dS(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function fS({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = uS(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const s = e.draft.indexOf(n.after);
    return /* @__PURE__ */ L("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, s),
      /* @__PURE__ */ m("del", { children: n.before }),
      /* @__PURE__ */ m("ins", { children: n.after }),
      e.draft.slice(s + n.after.length),
      /* @__PURE__ */ m("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ L("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ m("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function hS({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ L("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ L("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ m("span", { children: "这一段的经历" }),
      /* @__PURE__ */ m(X, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ m(ht, { ...Ae, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ m("ol", { className: "reader-trace-timeline", children: e.history.map((o, s) => /* @__PURE__ */ L("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ m("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ m("span", { children: o.text })
    ] }, s)) })
  ] });
}
function mS({ store: e, pageIdx: t }) {
  const n = wu(e, t);
  if (!n) return null;
  const { done: r, active: o } = Yk(n), s = ["ocr", "translate", "review", "render"], a = r === 4 ? "这一页翻完了" : o ? `这一页正在${Jk[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ L("div", { className: "reader-trace-ring", title: a, "aria-label": a, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ m("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: s.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ m("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ m("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function pS({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [s, a, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: s * n, top: a * n, width: (i - s) * n, height: (c - a) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ L("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && dS(t) ? /* @__PURE__ */ m(fS, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ m(X, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${Ei.skipped} · ${t.note}` : Ei[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ m("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ m(hS, { item: t, onClose: () => o(null) }) : null
  ] });
}
function gS({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, s = wu(e, o), [a, i] = N(null), c = A(e.get().fxSeq);
  if (D(() => {
    if (!a) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [a]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ L("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ m(pS, { block: d, item: s == null ? void 0 : s.items[d.item_id], scale: l, open: a === d.item_id, onOpen: i }, d.item_id)),
    ((s == null ? void 0 : s.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ m("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ m(mS, { store: e, pageIdx: o })
  ] });
}
function yS() {
  const e = Je(), t = j(() => {
    try {
      return Ye().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = tS({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: s, setShown: a, layout: i } = n, c = j(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = j(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: s ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: Qd,
      place: "bottom",
      pressed: s,
      onClick: () => a((u) => !u)
    }],
    pageLayer: s ? ({ page: u, width: d, pane: f, active: h }) => f === "source" && h ? /* @__PURE__ */ m(gS, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, s, a, r, i]);
  return ct(l), o && s ? /* @__PURE__ */ m(aS, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const bS = { id: "translation-trace", title: "翻译过程", Component: yS }, qr = [u0, h0, lv, yv, jk, ik, Uv, ev, z0, kk, bS, Yv];
function Cs(e = qr) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: s, needsJob: a }) => ({ id: n, label: r, short: o, Icon: s, needsJob: a })));
}
function wS(e, t = qr) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function vS(e) {
  const t = Ge(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ m(Me, { children: (e.tabs ?? Cs()).map(({ id: a, label: i, Icon: c, needsJob: l }) => {
    const u = n === a, d = l && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ m(
      Lt,
      {
        className: "reader-panel-toggle",
        "aria-label": f,
        "aria-pressed": u,
        title: d ? `${i} 需打开任务阅读` : i,
        disabled: d,
        onClick: () => u ? s() : o(a),
        children: /* @__PURE__ */ m(c, { className: "reader-close-home-icon", ...ke, "aria-hidden": !0 })
      },
      a
    );
  }) });
}
function kS(e) {
  const t = Ge(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, s = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = Cs().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
    key: c,
    label: l,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === c,
    badge: r == null ? void 0 : r[c],
    onClick: () => s(c)
  }));
  return n ? /* @__PURE__ */ L("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ m("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: h, onClick: b }) => /* @__PURE__ */ L(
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
          /* @__PURE__ */ m(u, { ...Ae, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { className: "reader-assistant-dock-tab-label", children: l }),
          h ? /* @__PURE__ */ m("span", { className: "reader-assistant-dock-badge", children: h }) : null
        ]
      },
      c
    )) }),
    /* @__PURE__ */ m(
      "button",
      {
        type: "button",
        className: "reader-assistant-dock-close",
        "aria-label": "关闭阅读辅助面板",
        title: "关闭辅助面板",
        onClick: a,
        children: /* @__PURE__ */ m(ht, { ...ke, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function SS(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function TS(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function ES(e) {
  return e / 100 * window.innerHeight;
}
function xS(e) {
  return e / 100 * window.innerWidth;
}
function MS(e) {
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
  const [o, s] = MS(n);
  switch (s) {
    case "%": {
      r = o / 100 * e;
      break;
    }
    case "px": {
      r = o;
      break;
    }
    case "rem": {
      r = TS(t, o);
      break;
    }
    case "em": {
      r = SS(t, o);
      break;
    }
    case "vh": {
      r = ES(o);
      break;
    }
    case "vw": {
      r = xS(o);
      break;
    }
  }
  return r;
}
function Xe(e) {
  return parseFloat(e.toFixed(3));
}
function ln({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function Zo(e) {
  const { panels: t } = e, n = ln({ group: e });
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
    const { element: o, panelConstraints: s } = r;
    let a = 0;
    if (s.collapsedSize !== void 0) {
      const u = Mn({
        groupSize: n,
        panelElement: o,
        styleProp: s.collapsedSize
      });
      a = Xe(u / n * 100);
    }
    let i;
    if (s.defaultSize !== void 0) {
      const u = Mn({
        groupSize: n,
        panelElement: o,
        styleProp: s.defaultSize
      });
      i = Xe(u / n * 100);
    }
    let c = 0;
    if (s.minSize !== void 0) {
      const u = Mn({
        groupSize: n,
        panelElement: o,
        styleProp: s.minSize
      });
      c = Xe(u / n * 100);
    }
    let l = 100;
    if (s.maxSize !== void 0) {
      const u = Mn({
        groupSize: n,
        panelElement: o,
        styleProp: s.maxSize
      });
      l = Xe(u / n * 100);
    }
    return {
      groupResizeBehavior: s.groupResizeBehavior,
      collapsedSize: a,
      collapsible: s.collapsible === !0,
      defaultSize: i,
      disabled: s.disabled,
      minSize: c,
      maxSize: l,
      panelId: r.id
    };
  });
}
function $e(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function Qo(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? RS : PS
  );
}
function RS(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function PS(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function vu(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function ku(e, t) {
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
function IS({
  orientation: e,
  rects: t,
  targetRect: n
}) {
  const r = {
    x: n.x + n.width / 2,
    y: n.y + n.height / 2
  };
  let o, s = Number.MAX_VALUE;
  for (const a of t) {
    const { x: i, y: c } = ku(r, a), l = e === "horizontal" ? i : c;
    l < s && (s = l, o = a);
  }
  return $e(o, "No rect found"), o;
}
let ir;
function AS() {
  return ir === void 0 && (typeof matchMedia == "function" ? ir = !!matchMedia("(pointer:coarse)").matches : ir = !1), ir;
}
function Su(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, s = Qo(
    n,
    Array.from(t.children).filter(vu).map((b) => ({ element: b }))
  ).map(({ element: b }) => b), a = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, h = [];
  {
    let b = -1;
    for (const w of s)
      w.hasAttribute("data-panel") && (b++, w.hasAttribute("data-disabled") || (d++, l === -1 && (l = b), u = b));
  }
  if (d > 1) {
    let b = -1;
    for (const w of s)
      if (w.hasAttribute("data-panel")) {
        b++;
        const p = r.find(
          (S) => S.element === w
        );
        if (p) {
          if (f) {
            const S = f.element.getBoundingClientRect(), v = w.getBoundingClientRect();
            let y;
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
              ), k = n === "horizontal" ? new DOMRect(v.left, v.top, 0, v.height) : new DOMRect(v.left, v.top, v.width, 0);
              switch (h.length) {
                case 0: {
                  y = [
                    g,
                    k
                  ];
                  break;
                }
                case 1: {
                  const x = h[0], T = IS({
                    orientation: n,
                    rects: [S, v],
                    targetRect: x.element.getBoundingClientRect()
                  });
                  y = [
                    x,
                    T === S ? k : g
                  ];
                  break;
                }
                default: {
                  y = h;
                  break;
                }
              }
            } else
              h.length ? y = h : y = [
                n === "horizontal" ? new DOMRect(
                  S.right,
                  v.top,
                  v.left - S.right,
                  v.height
                ) : new DOMRect(
                  v.left,
                  S.bottom,
                  v.width,
                  v.top - S.bottom
                )
              ];
            for (const g of y) {
              let k = "width" in g ? g : g.element.getBoundingClientRect();
              const x = AS() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (k.width < x) {
                const I = x - k.width;
                k = new DOMRect(
                  k.x - I / 2,
                  k.y,
                  k.width + I,
                  k.height
                );
              }
              if (k.height < x) {
                const I = x - k.height;
                k = new DOMRect(
                  k.x,
                  k.y - I / 2,
                  k.width,
                  k.height + I
                );
              }
              const T = b <= l || b > u;
              !i && !T && a.push({
                group: e,
                groupSize: ln({ group: e }),
                panels: [f, p],
                separator: "width" in g ? void 0 : g,
                rect: k
              }), i = !1;
            }
          }
          c = !1, f = p, h = [];
        }
      } else if (w.hasAttribute("data-separator")) {
        w.ariaDisabled !== null && (i = !0);
        const p = o.find(
          (S) => S.element === w
        );
        p ? h.push(p) : (f = void 0, h = []);
      } else
        c = !0;
  }
  return a;
}
var Rt;
class Tu {
  constructor() {
    na(this, Rt, {});
  }
  addListener(t, n) {
    const r = mn(this, Rt)[t];
    return r === void 0 ? mn(this, Rt)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = mn(this, Rt)[t];
    if (r !== void 0)
      if (r.length === 1)
        r[0].call(null, n);
      else {
        let o = !1, s = null;
        const a = Array.from(r);
        for (let i = 0; i < a.length; i++) {
          const c = a[i];
          try {
            c.call(null, n);
          } catch (l) {
            s === null && (o = !0, s = l);
          }
        }
        if (o)
          throw s;
      }
  }
  removeAllListeners() {
    ra(this, Rt, {});
  }
  removeListener(t, n) {
    const r = mn(this, Rt)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
Rt = new WeakMap();
let on = {
  cursorFlags: 0,
  state: "inactive"
};
const $s = new Tu();
function zt() {
  return on;
}
function NS(e) {
  return $s.addListener("change", e);
}
function _S(e) {
  const t = on, n = { ...on };
  n.cursorFlags = e, on = n, $s.emit("change", {
    prev: t,
    next: n
  });
}
function sn(e) {
  const t = on;
  on = e, $s.emit("change", {
    prev: t,
    next: e
  });
}
const LS = (e) => e, ho = () => {
}, Eu = 1, xu = 2, Mu = 4, Ru = 8, xi = 3, Mi = 12;
let cr;
function Ri() {
  return cr === void 0 && (cr = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (cr = !0)), cr;
}
function CS({
  cursorFlags: e,
  groups: t,
  state: n
}) {
  let r = 0, o = 0;
  switch (n) {
    case "active":
    case "hover":
      t.forEach((s) => {
        if (!s.mutableState.disableCursor)
          switch (s.orientation) {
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
        if (e && Ri()) {
          const s = (e & Eu) !== 0, a = (e & xu) !== 0, i = (e & Mu) !== 0, c = (e & Ru) !== 0;
          if (s)
            return i ? "se-resize" : c ? "ne-resize" : "e-resize";
          if (a)
            return i ? "sw-resize" : c ? "nw-resize" : "w-resize";
          if (i)
            return "s-resize";
          if (c)
            return "n-resize";
        }
        break;
      }
    }
    return Ri() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const Pi = /* @__PURE__ */ new WeakMap();
function Os(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = Pi.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = zt();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = CS({
        cursorFlags: r.cursorFlags,
        groups: r.hitRegions.map((a) => a.group),
        state: r.state
      }), s = `*, *:hover {cursor: ${o} !important; }`;
      if (t === s)
        return;
      t = s, o ? n.cssRules.length === 0 ? n.insertRule(s) : n.replaceSync(s) : n.cssRules.length === 1 && n.deleteRule(0);
      break;
    }
    case "inactive": {
      t = void 0, n.cssRules.length === 1 && n.deleteRule(0);
      break;
    }
  }
  Pi.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let ft = /* @__PURE__ */ new Map();
const Pu = new Tu();
function $S(e) {
  ft = new Map(ft), ft.delete(e);
}
function Ii(e, t) {
  for (const [n] of ft)
    if (n.id === e)
      return n;
}
function It(e, t) {
  for (const [n, r] of ft)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function qt() {
  return ft;
}
function Ds(e, t) {
  return Pu.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function Tt(e, t, n) {
  const r = ft.get(e);
  ft = new Map(ft), ft.set(e, t), Pu.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function Iu(e) {
  const t = zt();
  let n = !1;
  switch (t.state) {
    case "active":
      sn({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (Os(e), n = !0, t.hitRegions.forEach((r) => {
        const o = It(r.group.id, !0);
        Tt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Ai(e) {
  e.defaultPrevented || Iu(e.currentTarget);
}
function OS(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const s of t) {
    const a = ku(n, s.rect);
    switch (e) {
      case "horizontal": {
        a.x <= o.x && (r = s, o = a);
        break;
      }
      case "vertical": {
        a.y <= o.y && (r = s, o = a);
        break;
      }
    }
  }
  return r ? {
    distance: o,
    hitRegion: r
  } : void 0;
}
function DS(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function FS(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: Li(e),
    b: Li(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  $e(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: _i(Ni(n.a)),
    b: _i(Ni(n.b))
  };
  if (o.a === o.b) {
    const s = r.childNodes, a = {
      a: n.a.at(-1),
      b: n.b.at(-1)
    };
    let i = s.length;
    for (; i--; ) {
      const c = s[i];
      if (c === a.a) return 1;
      if (c === a.b) return -1;
    }
  }
  return Math.sign(o.a - o.b);
}
const BS = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function zS(e) {
  const t = getComputedStyle(Au(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function HS(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || zS(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || BS.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function Ni(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if ($e(n, "Missing node"), HS(n)) return n;
  }
  return null;
}
function _i(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function Li(e) {
  const t = [];
  for (; e; )
    t.push(e), e = Au(e);
  return t;
}
function Au(e) {
  const { parentNode: t } = e;
  return DS(t) ? t.host : t;
}
function US(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function jS({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!vu(n) || n.contains(e) || e.contains(n))
    return !0;
  if (FS(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (US(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function Fs(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const s = Su(o), a = OS(o.orientation, s, {
      x: e.clientX,
      y: e.clientY
    });
    a && a.distance.x <= 0 && a.distance.y <= 0 && jS({
      groupElement: o.element,
      hitRegion: a.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(a.hitRegion);
  }), n;
}
function WS(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function Ue(e, t, n = 0) {
  return Math.abs(Xe(e) - Xe(t)) <= n;
}
function dt(e, t) {
  return Ue(e, t) ? 0 : e > t ? 1 : -1;
}
function tn({
  overrideDisabledPanels: e,
  panelConstraints: t,
  prevSize: n,
  size: r
}) {
  const {
    collapsedSize: o = 0,
    collapsible: s,
    disabled: a,
    maxSize: i = 100,
    minSize: c = 0
  } = t;
  if (a && !e)
    return n;
  if (dt(r, c) < 0)
    if (s) {
      const l = (o + c) / 2;
      dt(r, l) < 0 ? r = o : r = c;
    } else
      r = c;
  return r = Math.min(i, r), r = Xe(r), r;
}
function On({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: s
}) {
  if (Ue(e, 0))
    return t;
  const a = s === "imperative-api", i = Object.values(t), c = Object.values(o), l = [...i], [u, d] = r;
  $e(u != null, "Invalid first pivot index"), $e(d != null, "Invalid second pivot index");
  let f = 0;
  switch (s) {
    case "keyboard": {
      {
        const w = e < 0 ? d : u, p = n[w];
        $e(
          p,
          `Panel constraints not found for index ${w}`
        );
        const {
          collapsedSize: S = 0,
          collapsible: v,
          minSize: y = 0
        } = p;
        if (v) {
          const g = i[w];
          if ($e(
            g != null,
            `Previous layout not found for panel index ${w}`
          ), Ue(g, S)) {
            const k = y - g;
            dt(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      {
        const w = e < 0 ? u : d, p = n[w];
        $e(
          p,
          `No panel constraints found for index ${w}`
        );
        const {
          collapsedSize: S = 0,
          collapsible: v,
          minSize: y = 0
        } = p;
        if (v) {
          const g = i[w];
          if ($e(
            g != null,
            `Previous layout not found for panel index ${w}`
          ), Ue(g, y)) {
            const k = g - S;
            dt(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      break;
    }
    default: {
      const w = e < 0 ? d : u, p = n[w];
      $e(
        p,
        `Panel constraints not found for index ${w}`
      );
      const S = i[w], { collapsible: v, collapsedSize: y, minSize: g } = p;
      if (v && dt(S, g) < 0)
        if (e > 0) {
          const k = g - y, x = k / 2, T = S + e;
          dt(T, g) < 0 && (e = dt(e, x) <= 0 ? 0 : k);
        } else {
          const k = g - y, x = 100 - k / 2, T = S - e;
          dt(T, g) < 0 && (e = dt(100 + e, x) > 0 ? 0 : -k);
        }
      break;
    }
  }
  {
    const w = e < 0 ? 1 : -1;
    let p = e < 0 ? d : u, S = 0;
    for (; ; ) {
      const y = i[p];
      $e(
        y != null,
        `Previous layout not found for panel index ${p}`
      );
      const g = tn({
        overrideDisabledPanels: a,
        panelConstraints: n[p],
        prevSize: y,
        size: 100
      }) - y;
      if (S += g, p += w, p < 0 || p >= n.length)
        break;
    }
    const v = Math.min(Math.abs(e), Math.abs(S));
    e = e < 0 ? 0 - v : v;
  }
  {
    let w = e < 0 ? u : d;
    for (; w >= 0 && w < n.length; ) {
      const p = Math.abs(e) - Math.abs(f), S = i[w];
      $e(
        S != null,
        `Previous layout not found for panel index ${w}`
      );
      const v = S - p, y = tn({
        overrideDisabledPanels: a,
        panelConstraints: n[w],
        prevSize: S,
        size: v
      });
      if (!Ue(S, y) && (f += S - y, l[w] = y, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? w-- : w++;
    }
  }
  if (WS(c, l))
    return o;
  {
    const w = e < 0 ? d : u, p = i[w];
    $e(
      p != null,
      `Previous layout not found for panel index ${w}`
    );
    const S = p + f, v = tn({
      overrideDisabledPanels: a,
      panelConstraints: n[w],
      prevSize: p,
      size: S
    });
    if (l[w] = v, !Ue(v, S)) {
      let y = S - v, g = e < 0 ? d : u;
      for (; g >= 0 && g < n.length; ) {
        const k = l[g];
        $e(
          k != null,
          `Previous layout not found for panel index ${g}`
        );
        const x = k + y, T = tn({
          overrideDisabledPanels: a,
          panelConstraints: n[g],
          prevSize: k,
          size: x
        });
        if (Ue(k, T) || (y -= T - k, l[g] = T), Ue(y, 0))
          break;
        e > 0 ? g-- : g++;
      }
    }
  }
  const h = Object.values(l).reduce(
    (w, p) => p + w,
    0
  );
  if (!Ue(h, 100, 0.1))
    return o;
  const b = Object.keys(o);
  return l.reduce((w, p, S) => (w[b[S]] = p, w), {});
}
function Ht(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || dt(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function Ut({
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
  if (!Ue(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      $e(c != null, `No layout data found for index ${i}`);
      const l = 100 / o * c;
      r[i] = l;
    }
  let s = 0;
  for (let i = 0; i < t.length; i++) {
    const c = n[i];
    $e(c != null, `No layout data found for index ${i}`);
    const l = r[i];
    $e(l != null, `No layout data found for index ${i}`);
    const u = tn({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: c,
      size: l
    });
    l != u && (s += l - u, r[i] = u);
  }
  if (!Ue(s, 0))
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      $e(c != null, `No layout data found for index ${i}`);
      const l = c + s, u = tn({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: c,
        size: l
      });
      if (c !== u && (s -= u - c, r[i] = u, Ue(s, 0)))
        break;
    }
  const a = Object.keys(e);
  return r.reduce((i, c, l) => (i[a[l]] = c, i), {});
}
function Nu({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const c = qt();
    for (const [
      l,
      {
        defaultLayoutDeferred: u,
        derivedPanelConstraints: d,
        layout: f,
        groupSize: h,
        separatorToPanels: b
      }
    ] of c)
      if (l.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: l,
          groupSize: h,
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
  }, s = () => {
    const c = n().layout[t];
    if (c !== void 0)
      return c;
    throw Error(`Layout not found for Panel ${t}`);
  }, a = ({
    nextSize: c,
    panels: l,
    prevLayout: u,
    derivedPanelConstraints: d
  }) => {
    const f = s(), h = l.findIndex((p) => p.id === t), b = h === 0, w = h === l.length - 1;
    if (w && c < f && (b || l.slice(0, h).every((p, S) => {
      const v = d[S];
      return (v == null ? void 0 : v.collapsible) && Ue(v.collapsedSize, u[v.panelId]);
    }))) {
      const p = l.slice(0, h).reduce((S, v) => S + u[v.id], 0);
      return {
        ...u,
        [t]: Xe(100 - p)
      };
    }
    return On({
      delta: w ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: w ? [h - 1, h] : [h, h + 1],
      prevLayout: u,
      trigger: "imperative-api"
    });
  }, i = (c) => {
    const l = s();
    if (c === l)
      return;
    const {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      group: f,
      groupSize: h,
      layout: b,
      separatorToPanels: w
    } = n(), p = a({
      nextSize: c,
      panels: f.panels,
      prevLayout: b,
      derivedPanelConstraints: d
    }), S = Ut({
      layout: p,
      panelConstraints: d
    });
    Ht(b, S) || Tt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: h,
      layout: S,
      separatorToPanels: w
    });
  };
  return {
    collapse: () => {
      const { collapsible: c, collapsedSize: l } = r(), { mutableValues: u } = o(), d = s();
      c && d !== l && (u.expandToSize = d, i(l));
    },
    expand: () => {
      const { collapsible: c, collapsedSize: l, minSize: u } = r(), { mutableValues: d } = o(), f = s();
      if (c && f === l) {
        let h = d.expandToSize ?? u;
        h === 0 && (h = 1), i(h);
      }
    },
    getSize: () => {
      const { group: c } = n(), l = s(), { element: u } = o(), d = c.orientation === "horizontal" ? u.offsetWidth : u.offsetHeight;
      return {
        asPercentage: l,
        inPixels: d
      };
    },
    isCollapsed: () => {
      const { collapsible: c, collapsedSize: l } = r(), u = s();
      return c && Ue(l, u);
    },
    resize: (c) => {
      const { group: l } = n(), { element: u } = o(), d = ln({ group: l }), f = Mn({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), h = Xe(f / d * 100);
      i(h);
    }
  };
}
function Ci(e) {
  if (e.defaultPrevented)
    return;
  const t = qt();
  Fs(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, s = Nu({
          groupId: n.group.id,
          panelId: r.id
        });
        s && o !== void 0 && (s.resize(o), e.preventDefault());
      }
    }
  });
}
function pr(e) {
  const t = qt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function _u({
  groupId: e
}) {
  const t = () => {
    const n = qt();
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
        group: s,
        groupSize: a,
        layout: i,
        separatorToPanels: c
      } = t(), l = Ut({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (Ht(i, l) || Tt(s, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: a,
        layout: l,
        separatorToPanels: c
      }), l);
    }
  };
}
function Nt(e, t) {
  const n = pr(e), r = It(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  $e(o, "Matching separator not found");
  const s = r.separatorToPanels.get(o);
  $e(s, "Matching panels not found");
  const a = s.map((u) => n.panels.indexOf(u)), i = _u({ groupId: n.id }).getLayout(), c = On({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: a,
    prevLayout: i,
    trigger: "keyboard"
  }), l = Ut({
    layout: c,
    panelConstraints: r.derivedPanelConstraints
  });
  Ht(i, l) || Tt(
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
function $i(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = pr(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && Nt(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && Nt(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && Nt(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && Nt(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), Nt(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = pr(t), o = It(r.id, !0), { derivedPanelConstraints: s, layout: a, separatorToPanels: i } = o, c = r.separators.find(
          (f) => f.element === t
        );
        $e(c, "Matching separator not found");
        const l = i.get(c);
        $e(l, "Matching panels not found");
        const u = l[0], d = s.find(
          (f) => f.panelId === u.id
        );
        if ($e(d, "Panel metadata not found"), d.collapsible) {
          const f = a[u.id], h = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          Nt(t, h - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = pr(t).separators.map(
          (a) => a.element
        ), o = Array.from(r).findIndex(
          (a) => a === e.currentTarget
        );
        $e(o !== null, "Index not found");
        const s = e.shiftKey ? o > 0 ? o - 1 : r.length - 1 : o + 1 < r.length ? o + 1 : 0;
        r[s].focus({
          preventScroll: !0
        });
        break;
      }
      case "Home": {
        e.preventDefault(), Nt(t, -100);
        break;
      }
    }
}
function Oi(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = qt(), n = Fs(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((s) => {
    s.separator && (o || (o = !0, s.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const a = t.get(s.group);
    a && r.set(s.group, a.layout);
  }), sn({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function Lu({
  document: e,
  event: t,
  hitRegions: n,
  initialLayoutMap: r,
  mountedGroups: o,
  pointerDownAtPoint: s,
  prevCursorFlags: a
}) {
  let i = 0;
  n.forEach((l) => {
    const { group: u, groupSize: d } = l, { orientation: f, panels: h } = u, { disableCursor: b } = u.mutableState;
    let w = 0;
    s ? f === "horizontal" ? w = (t.clientX - s.x) / d * 100 : w = (t.clientY - s.y) / d * 100 : f === "horizontal" ? w = t.clientX < 0 ? -100 : 100 : w = t.clientY < 0 ? -100 : 100;
    const p = r.get(u), S = o.get(u);
    if (!p || !S)
      return;
    const {
      defaultLayoutDeferred: v,
      derivedPanelConstraints: y,
      groupSize: g,
      layout: k,
      separatorToPanels: x
    } = S;
    if (y && k && x) {
      const T = On({
        delta: w,
        initialLayout: p,
        panelConstraints: y,
        pivotIndices: l.panels.map((I) => h.indexOf(I)),
        prevLayout: k,
        trigger: "mouse-or-touch"
      });
      if (Ht(T, k)) {
        if (w !== 0 && !b)
          switch (f) {
            case "horizontal": {
              i |= w < 0 ? Eu : xu;
              break;
            }
            case "vertical": {
              i |= w < 0 ? Mu : Ru;
              break;
            }
          }
      } else
        Tt(l.group, {
          defaultLayoutDeferred: v,
          derivedPanelConstraints: y,
          groupSize: g,
          layout: T,
          separatorToPanels: x
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= a & xi : c |= i & xi, t.movementY === 0 ? c |= a & Mi : c |= i & Mi, _S(c), Os(e);
}
function Di(e) {
  const t = qt(), n = zt();
  switch (n.state) {
    case "active":
      Lu({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Fi(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = zt(), n = qt();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        sn({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((s) => {
          const a = It(s.group.id, !0);
          Tt(s.group, a, {
            isUserInteraction: !0
          });
        });
        return;
      }
      for (const s of t.hitRegions)
        if (s.separator) {
          const { element: a } = s.separator;
          (r = a.hasPointerCapture) != null && r.call(a, e.pointerId) || ((o = a.setPointerCapture) == null || o.call(a, e.pointerId));
        }
      Lu({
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
      const s = Fs(e, n);
      s.length === 0 ? t.state !== "inactive" && sn({
        cursorFlags: 0,
        state: "inactive"
      }) : sn({
        cursorFlags: 0,
        hitRegions: s,
        state: "hover"
      }), Os(e.currentTarget);
      break;
    }
  }
}
function Bi(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (zt().state) {
      case "hover":
        sn({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function zi(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || Iu(e.currentTarget) && e.preventDefault();
}
function Hi(e) {
  let t = 0, n = 0;
  const r = {};
  for (const s of e)
    if (s.defaultSize !== void 0) {
      t++;
      const a = Xe(s.defaultSize);
      n += a, r[s.panelId] = a;
    } else
      r[s.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const s = Xe((100 - n) / o);
    for (const a of e)
      a.defaultSize === void 0 && (r[a.panelId] = s);
  }
  return r;
}
function qS(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((c) => c.element === t);
  if (!r || !r.onResize)
    return;
  const o = ln({ group: e }), s = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, a = r.mutableValues.prevSize, i = {
    asPercentage: Xe(s / o * 100),
    inPixels: s
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, a);
}
function KS(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function VS({
  group: e,
  nextGroupSize: t,
  prevGroupSize: n,
  prevLayout: r
}) {
  if (n <= 0 || t <= 0 || n === t)
    return r;
  let o = 0, s = 0, a = !1;
  const i = /* @__PURE__ */ new Map(), c = [];
  for (const d of e.panels) {
    const f = r[d.id] ?? 0;
    switch (d.panelConstraints.groupResizeBehavior) {
      case "preserve-pixel-size": {
        a = !0;
        const h = f / 100 * n, b = Xe(
          h / t * 100
        );
        i.set(d.id, b), o += b;
        break;
      }
      case "preserve-relative-size":
      default: {
        c.push(d.id), s += f;
        break;
      }
    }
  }
  if (!a || c.length === 0)
    return r;
  const l = 100 - o, u = { ...r };
  if (i.forEach((d, f) => {
    u[f] = d;
  }), s > 0)
    for (const d of c) {
      const f = r[d] ?? 0;
      u[d] = Xe(
        f / s * l
      );
    }
  else {
    const d = Xe(
      l / c.length
    );
    for (const f of c)
      u[f] = d;
  }
  return u;
}
function XS(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Jt = /* @__PURE__ */ new Map();
function YS(e) {
  let t = !0;
  $e(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = new n((b) => {
    for (const w of b) {
      const { borderBoxSize: p, target: S } = w;
      if (S === e.element) {
        if (t) {
          const v = ln({ group: e });
          if (v === 0)
            return;
          const y = It(e.id);
          if (!y)
            return;
          const g = Zo(e), k = y.defaultLayoutDeferred ? Hi(g) : y.layout, x = VS({
            group: e,
            nextGroupSize: v,
            prevGroupSize: y.groupSize,
            prevLayout: k
          }), T = Ut({
            layout: x,
            panelConstraints: g
          });
          if (!y.defaultLayoutDeferred && Ht(y.layout, T) && KS(
            y.derivedPanelConstraints,
            g
          ) && y.groupSize === v)
            return;
          Tt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: g,
            groupSize: v,
            layout: T,
            separatorToPanels: y.separatorToPanels
          });
        }
      } else
        qS(e, S, p);
    }
  });
  s.observe(e.element), e.panels.forEach((b) => {
    $e(
      !r.has(b.id),
      `Panel ids must be unique; id "${b.id}" was used more than once`
    ), r.add(b.id), b.onResize && s.observe(b.element);
  });
  const a = ln({ group: e }), i = Zo(e), c = e.panels.map(({ id: b }) => b).join(",");
  let l = e.mutableState.defaultLayout;
  l && (XS(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? Hi(i), d = Ut({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Jt.set(
    f,
    (Jt.get(f) ?? 0) + 1
  );
  const h = /* @__PURE__ */ new Map();
  return Su(e).forEach((b) => {
    b.separator && h.set(b.separator, b.panels);
  }), Tt(e, {
    defaultLayoutDeferred: a === 0,
    derivedPanelConstraints: i,
    groupSize: a,
    layout: d,
    separatorToPanels: h
  }), e.separators.forEach((b) => {
    $e(
      !o.has(b.id),
      `Separator ids must be unique; id "${b.id}" was used more than once`
    ), o.add(b.id), b.element.addEventListener("keydown", $i);
  }), Jt.get(f) === 1 && (f.addEventListener("contextmenu", Ai, !0), f.addEventListener("dblclick", Ci, !0), f.addEventListener("pointerdown", Oi, !0), f.addEventListener("pointerleave", Di), f.addEventListener("pointermove", Fi), f.addEventListener("pointerout", Bi), f.addEventListener("pointerup", zi, !0)), function() {
    t = !1, Jt.set(
      f,
      Math.max(0, (Jt.get(f) ?? 0) - 1)
    ), $S(e), e.separators.forEach((b) => {
      b.element.removeEventListener("keydown", $i);
    }), Jt.get(f) || (f.removeEventListener(
      "contextmenu",
      Ai,
      !0
    ), f.removeEventListener(
      "dblclick",
      Ci,
      !0
    ), f.removeEventListener(
      "pointerdown",
      Oi,
      !0
    ), f.removeEventListener("pointerleave", Di), f.removeEventListener("pointermove", Fi), f.removeEventListener("pointerout", Bi), f.removeEventListener("pointerup", zi, !0)), s.disconnect();
  };
}
function JS() {
  const [e, t] = N({}), n = _(() => t({}), []);
  return [e, n];
}
function Bs(e) {
  const t = mc();
  return `${e ?? t}`;
}
const Kt = typeof window < "u" ? Ie : D;
function In(e) {
  const t = A(e);
  return Kt(() => {
    t.current = e;
  }, [e]), _(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function zs(...e) {
  return In((t) => {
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
function Hs(e) {
  const t = A({ ...e });
  return Kt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const Cu = jt(null);
function GS(e, t) {
  const n = A({
    getLayout: () => ({}),
    setLayout: LS
  });
  as(t, () => n.current, []), Kt(() => {
    Object.assign(
      n.current,
      _u({ groupId: e })
    );
  });
}
function $u({
  children: e,
  className: t,
  defaultLayout: n,
  disableCursor: r,
  disabled: o,
  elementRef: s,
  groupRef: a,
  id: i,
  onLayoutChange: c,
  onLayoutChanged: l,
  orientation: u = "horizontal",
  resizeTargetMinimumSize: d = {
    coarse: 20,
    fine: 10
  },
  style: f,
  ...h
}) {
  const b = A({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), w = In((E) => {
    Ht(b.current.onLayoutChange, E) || (b.current.onLayoutChange = E, c == null || c(E));
  }), p = In(
    (E, R) => {
      Ht(b.current.onLayoutChanged, E) || (b.current.onLayoutChanged = E, l == null || l(E, { isUserInteraction: R }));
    }
  ), S = Bs(i), v = A(null), [y, g] = JS(), k = A({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), x = zs(v, s);
  GS(S, a);
  const T = In(
    (E, R) => {
      const $ = zt(), F = Ii(E), O = It(E);
      if (O) {
        let H = !1;
        switch ($.state) {
          case "active": {
            H = $.hitRegions.some(
              (G) => G.group === F
            );
            break;
          }
        }
        return {
          flexGrow: O.layout[R] ?? 1,
          pointerEvents: H ? "none" : void 0
        };
      }
      if (n != null && n[R])
        return {
          flexGrow: n == null ? void 0 : n[R]
        };
    }
  ), I = Hs({
    defaultLayout: n,
    disableCursor: r
  }), P = j(
    () => ({
      get disableCursor() {
        return !!I.disableCursor;
      },
      getPanelStyles: T,
      id: S,
      orientation: u,
      registerPanel: (E) => {
        const R = k.current;
        return R.panels = Qo(u, [
          ...R.panels,
          E
        ]), g(), () => {
          R.panels = R.panels.filter(
            ($) => $ !== E
          ), g();
        };
      },
      registerSeparator: (E) => {
        const R = k.current;
        return R.separators = Qo(u, [
          ...R.separators,
          E
        ]), g(), () => {
          R.separators = R.separators.filter(
            ($) => $ !== E
          ), g();
        };
      },
      updatePanelProps: (E, { disabled: R }) => {
        const $ = k.current.panels.find(
          (H) => H.id === E
        );
        $ && ($.panelConstraints.disabled = R);
        const F = Ii(S), O = It(S);
        F && O && Tt(F, {
          ...O,
          derivedPanelConstraints: Zo(F)
        });
      },
      updateSeparatorProps: (E, {
        disabled: R,
        disableDoubleClick: $
      }) => {
        const F = k.current.separators.find(
          (O) => O.id === E
        );
        F && (F.disabled = R, F.disableDoubleClick = $);
      }
    }),
    [T, S, g, u, I]
  ), M = A(null);
  return Kt(() => {
    const E = v.current;
    if (E === null)
      return;
    const R = k.current;
    let $;
    if (I.defaultLayout !== void 0 && Object.keys(I.defaultLayout).length === R.panels.length) {
      $ = {};
      for (const ee of R.panels) {
        const oe = I.defaultLayout[ee.id];
        oe !== void 0 && ($[ee.id] = oe);
      }
    }
    const F = {
      disabled: !!o,
      element: E,
      id: S,
      mutableState: {
        defaultLayout: $,
        disableCursor: !!I.disableCursor,
        expandedPanelSizes: k.current.lastExpandedPanelSizes,
        layouts: k.current.layouts
      },
      orientation: u,
      panels: R.panels,
      resizeTargetMinimumSize: R.resizeTargetMinimumSize,
      separators: R.separators
    };
    M.current = F;
    const O = YS(F), { defaultLayoutDeferred: H, derivedPanelConstraints: G, layout: V } = It(F.id, !0);
    !H && G.length > 0 && (w(V), p(V, !1));
    const Z = Ds(S, (ee) => {
      const { defaultLayoutDeferred: oe, derivedPanelConstraints: Q, layout: ve } = ee.next;
      if (oe || Q.length === 0)
        return;
      const be = F.panels.map(({ id: se }) => se).join(",");
      F.mutableState.layouts[be] = ve, Q.forEach((se) => {
        if (se.collapsible) {
          const { layout: Pe } = ee.prev ?? {};
          if (Pe) {
            const pe = Ue(
              se.collapsedSize,
              ve[se.panelId]
            ), ge = Ue(
              se.collapsedSize,
              Pe[se.panelId]
            );
            pe && !ge && (F.mutableState.expandedPanelSizes[se.panelId] = Pe[se.panelId]);
          }
        }
      });
      const fe = zt().state !== "active";
      w(ve), fe && p(ve, ee.isUserInteraction);
    });
    return () => {
      M.current = null, O(), Z();
    };
  }, [
    o,
    S,
    p,
    w,
    u,
    y,
    I
  ]), D(() => {
    const E = M.current;
    E && (E.mutableState.defaultLayout = n, E.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ m(Cu.Provider, { value: P, children: /* @__PURE__ */ m(
    "div",
    {
      ...h,
      className: t,
      "data-group": !0,
      "data-testid": S,
      id: S,
      ref: x,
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
$u.displayName = "Group";
function Us() {
  const e = St(Cu);
  return $e(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function ZS(e, t) {
  const { id: n } = Us(), r = A({
    collapse: ho,
    expand: ho,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: ho
  });
  as(t, () => r.current, []), Kt(() => {
    Object.assign(
      r.current,
      Nu({ groupId: n, panelId: e })
    );
  });
}
function es({
  children: e,
  className: t,
  collapsedSize: n = "0%",
  collapsible: r = !1,
  defaultSize: o,
  disabled: s,
  elementRef: a,
  groupResizeBehavior: i = "preserve-relative-size",
  id: c,
  maxSize: l = "100%",
  minSize: u = "0%",
  onResize: d,
  panelRef: f,
  style: h,
  ...b
}) {
  const w = !!c, p = Bs(c), S = Hs({
    disabled: s
  }), v = A(null), y = zs(v, a), {
    getPanelStyles: g,
    id: k,
    orientation: x,
    registerPanel: T,
    updatePanelProps: I
  } = Us(), P = d !== null, M = In(
    (F, O, H) => {
      d == null || d(F, c, H);
    }
  );
  Kt(() => {
    const F = v.current;
    if (F !== null) {
      const O = {
        element: F,
        id: p,
        idIsStable: w,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: P ? M : void 0,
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
      return T(O);
    }
  }, [
    i,
    n,
    r,
    o,
    P,
    p,
    w,
    l,
    u,
    M,
    T,
    S
  ]), D(() => {
    I(p, { disabled: s });
  }, [s, p, I]), ZS(p, f);
  const E = () => {
    const F = g(k, p);
    if (F)
      return JSON.stringify(F);
  }, R = Wt(
    (F) => Ds(k, F),
    E,
    E
  );
  let $;
  return R ? $ = JSON.parse(R) : o !== void 0 ? $ = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : $ = { flexGrow: 1 }, /* @__PURE__ */ m(
    "div",
    {
      ...b,
      "data-disabled": s || void 0,
      "data-panel": !0,
      "data-testid": p,
      id: p,
      ref: y,
      style: {
        ...QS,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...$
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
            touchAction: x === "horizontal" ? "pan-y" : "pan-x"
          },
          children: e
        }
      )
    }
  );
}
es.displayName = "Panel";
const QS = {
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
function eT({
  layout: e,
  panelConstraints: t,
  panelId: n,
  panelIndex: r
}) {
  let o, s;
  const a = e[n], i = t.find(
    (c) => c.panelId === n
  );
  if (i) {
    const c = i.maxSize, l = i.collapsible ? i.collapsedSize : i.minSize, u = [r, r + 1];
    s = Ut({
      layout: On({
        delta: l - a,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = Ut({
      layout: On({
        delta: c - a,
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
    valueMin: s,
    valueNow: a
  };
}
function Ou({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: s,
  style: a,
  ...i
}) {
  const c = Bs(s), l = Hs({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = N({}), [f, h] = N("inactive"), [b, w] = N(!1), p = A(null), S = zs(p, o), {
    disableCursor: v,
    id: y,
    orientation: g,
    registerSeparator: k,
    updateSeparatorProps: x
  } = Us(), T = g === "horizontal" ? "vertical" : "horizontal";
  Kt(() => {
    const M = p.current;
    if (M !== null) {
      const E = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: M,
        id: c
      }, R = k(E), $ = NS(
        (O) => {
          h(
            O.next.state !== "inactive" && O.next.hitRegions.some(
              (H) => H.separator === E
            ) ? O.next.state : "inactive"
          );
        }
      ), F = Ds(
        y,
        (O) => {
          const { derivedPanelConstraints: H, layout: G, separatorToPanels: V } = O.next, Z = V.get(E);
          if (Z) {
            const ee = Z[0], oe = Z.indexOf(ee);
            d(
              eT({
                layout: G,
                panelConstraints: H,
                panelId: ee.id,
                panelIndex: oe
              })
            );
          }
        }
      );
      return () => {
        $(), F(), R();
      };
    }
  }, [y, c, k, l]), D(() => {
    x(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, x]);
  let I;
  n && !v && (I = "not-allowed");
  let P;
  if (n)
    P = "disabled";
  else
    switch (f) {
      case "active": {
        P = "active";
        break;
      }
      default:
        b ? P = "focus" : P = f;
    }
  return /* @__PURE__ */ m(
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
      "data-separator": P,
      "data-testid": c,
      id: c,
      onBlur: () => w(!1),
      onFocus: () => w(!0),
      ref: S,
      role: "separator",
      style: {
        flexBasis: "auto",
        cursor: I,
        ...a,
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
Ou.displayName = "Separator";
const js = 30, Ws = 65, Dn = 50, tT = 100 - Ws, nT = 100 - js;
function rT(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(Ws, Math.max(js, t)) : Dn;
}
function qs(e) {
  return 100 - e;
}
function Gt(e) {
  return `${e}%`;
}
const Ks = "reader-document", Fn = "reader-assistant", Du = "retainpdf.reader.ai-split-layout.v1", oT = {
  [Ks]: qs(Dn),
  [Fn]: Dn
};
function Vs(e) {
  const t = rT(e == null ? void 0 : e[Fn]);
  return {
    [Ks]: qs(t),
    [Fn]: t
  };
}
function sT() {
  try {
    const e = JSON.parse(localStorage.getItem(Du) || "null");
    return Vs(e);
  } catch {
    return oT;
  }
}
function aT(e) {
  try {
    localStorage.setItem(Du, JSON.stringify(Vs(e)));
  } catch {
  }
}
function mo(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = Vs(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[Fn]}vw`
  );
}
function iT() {
  const e = A(null), [t] = N(sT);
  Ie(() => {
    const o = e.current;
    return mo(o, t), () => {
      var s;
      (s = o == null ? void 0 : o.closest(".reader-react-root")) == null || s.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = _((o) => {
    mo(e.current, o);
  }, []), r = _((o, s) => {
    mo(e.current, o), s.isUserInteraction && aT(o);
  }, []);
  return /* @__PURE__ */ L(
    $u,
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
          es,
          {
            id: Ks,
            defaultSize: Gt(qs(Dn)),
            minSize: Gt(tT),
            maxSize: Gt(nT)
          }
        ),
        /* @__PURE__ */ m(
          Ou,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ m("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ m(
          es,
          {
            id: Fn,
            defaultSize: Gt(Dn),
            minSize: Gt(js),
            maxSize: Gt(Ws)
          }
        )
      ]
    }
  );
}
function cT({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = N(!1);
  if (D(() => {
    !e && !t && o(!1);
  }, [e, t]), r || !e && !t)
    return null;
  const s = [
    e ? "译文区域" : "",
    t ? "阅读元数据" : ""
  ].filter(Boolean);
  return /* @__PURE__ */ L("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ L("span", { className: "reader-error-notice-text", children: [
      s.join("、"),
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
function lT({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: s = !1,
  onRetry: a
}) {
  return !e && !t ? /* @__PURE__ */ m(cT, { regionsFailed: o, metadataFailed: s, onRetry: a }) : /* @__PURE__ */ L(Me, { children: [
    e ? /* @__PURE__ */ m("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ L("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ m("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ m("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ m(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ L("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ m("span", { className: "reader-react-error-text", children: n }),
      a ? /* @__PURE__ */ m(X, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: a, children: "重试" }) : null
    ] }) : null
  ] });
}
function uT(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function dT(e) {
  return e.split(/ · | \/ /).map((t) => ({ text: t, key: /^[^\u4e00-\u9fff]+$/.test(t) || /^[A-Z][a-z]+ ?\+/.test(t) }));
}
function fT() {
  const [e, t] = N(!1), n = mc(), r = A(null), o = Br(), s = j(() => [...sp, ...Qy(o)], [o]);
  return D(() => {
    if (!e) return;
    const a = (c) => {
      const l = r.current;
      l && c.target instanceof Node && !l.contains(c.target) && t(!1);
    }, i = (c) => {
      c.key === "Escape" && (c.preventDefault(), t(!1));
    };
    return document.addEventListener("mousedown", a), window.addEventListener("keydown", i), () => {
      document.removeEventListener("mousedown", a), window.removeEventListener("keydown", i);
    };
  }, [e]), D(() => {
    const a = (i) => {
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || uT(i.target)) return;
      const c = i.key;
      if (c === "?" || c === "h" || c === "H" || c === "/") {
        if (c === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((l) => !l);
      }
    };
    return window.addEventListener("keydown", a), () => window.removeEventListener("keydown", a);
  }, []), /* @__PURE__ */ L("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
    /* @__PURE__ */ m(
      "button",
      {
        type: "button",
        className: `reader-react-hud-btn reader-react-shortcuts-btn${e ? " is-active" : ""}`,
        "aria-label": "快捷键说明",
        "aria-expanded": e,
        "aria-controls": n,
        title: "快捷键（H 或 ?）",
        onClick: () => t((a) => !a),
        children: /* @__PURE__ */ m(Pc, { ...ke, "aria-hidden": !0 })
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
          /* @__PURE__ */ m("div", { className: "reader-react-shortcuts-body", children: s.map((a) => /* @__PURE__ */ L("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ m("h3", { children: a.title }),
            /* @__PURE__ */ m("ul", { children: a.items.map((i) => /* @__PURE__ */ L("li", { children: [
              /* @__PURE__ */ m("span", { className: "reader-react-shortcuts-keys", children: dT(i.keys).map(({ text: c, key: l }) => l ? /* @__PURE__ */ m("kbd", { children: c }, c) : /* @__PURE__ */ m("em", { children: c }, c)) }),
              /* @__PURE__ */ m("span", { className: "reader-react-shortcuts-desc", children: i.desc })
            ] }, `${a.title}-${i.keys}`)) })
          ] }, a.title)) }),
          /* @__PURE__ */ m("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const hT = ["source", "sideBySide", "translated"], mT = { source: "", translated: "", sideBySide: "" };
function pT(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = yr(e.sourceUrl), n = yr(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return Rf({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function gT(e) {
  const [t, n] = N(() => /* @__PURE__ */ new Set()), r = j(
    () => e ? pT(e) : mT,
    [e]
  ), o = j(
    () => hT.filter((a) => !(e != null && e.sourceOnly && a !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), s = _(async (a) => {
    if (!e) return;
    const i = yr(r[a]);
    if (!(!i || t.has(a)))
      try {
        const c = e.jobId ? Mf(a, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${a}.pdf`;
        await Pf(
          e.fetchProtected,
          i,
          c,
          c,
          null,
          (l) => n((u) => {
            const d = new Set(u);
            return l ? d.add(a) : d.delete(a), d;
          })
        );
      } catch (c) {
        const l = c instanceof Error ? c.message : "下载失败";
        If(l), n((u) => {
          const d = new Set(u);
          return d.delete(a), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: s };
}
const yT = {
  source: wc,
  sideBySide: vc,
  translated: kc
}, bT = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function wT(e) {
  const t = Ge(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: s, handleDownload: a } = gT(n), i = A(null);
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
      /* @__PURE__ */ m(ef, { ...ke, "aria-hidden": !0 }),
      /* @__PURE__ */ m("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ m("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((c) => {
      const l = vd[c], u = yr(r[c]), d = s.has(c), f = !!u && !d, h = f ? "" : kd(c, r), b = yT[c];
      return /* @__PURE__ */ L(
        "button",
        {
          type: "button",
          id: `reader-download-${c}`,
          className: `reader-download-action${d ? " is-busy" : ""}`,
          disabled: !f,
          "aria-label": f ? `下载${l.label}` : h,
          onClick: () => {
            i.current && (i.current.open = !1), a(c);
          },
          children: [
            /* @__PURE__ */ m(b, { ...ke, "aria-hidden": !0 }),
            /* @__PURE__ */ L("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ L("span", { className: "reader-download-action-label", children: [
                bT[c],
                " PDF"
              ] }),
              h ? /* @__PURE__ */ m("span", { className: "reader-download-action-reason", children: h }) : null
            ] })
          ]
        },
        c
      );
    }) })
  ] });
}
const vT = "retainpdf:reader:bookmarks:v1:", kT = 200;
function Xs() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Fu(e) {
  const t = `${e || ""}`.trim();
  return t ? `${vT}${t}` : "";
}
function ST(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function An(e, t = Xs()) {
  const n = Fu(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const s of Array.isArray(r) ? r : []) {
      const a = ST(s);
      a && !o.has(a.page) && o.set(a.page, a);
    }
    return [...o.values()].sort((s, a) => s.page - a.page);
  } catch {
    return [];
  }
}
const ts = /* @__PURE__ */ new Set();
function TT(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return ts.add(n), () => {
    ts.delete(n);
  };
}
function ns(e, t, n) {
  const r = Fu(e), o = [...t].sort((s, a) => s.page - a.page).slice(0, kT);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...ts]) s(e);
  return o;
}
function ET(e, t, n = "", { storage: r = Xs(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const s = An(e, r), a = Math.floor(Number(t));
  return !Number.isFinite(a) || a < 1 ? s : s.some((i) => i.page === a) ? ns(e, s.filter((i) => i.page !== a), r) : ns(e, [...s, { page: a, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function xT(e, t, n = Xs()) {
  return ns(e, An(e, n).filter((r) => r.page !== t), n);
}
function Bu(e, t) {
  var r, o, s, a;
  let n = null;
  for (const i of e || []) {
    if (`${(i == null ? void 0 : i.regionType) || ""}` != "heading") continue;
    const c = Number(((r = i.source) == null ? void 0 : r.page) ?? ((o = i.translated) == null ? void 0 : o.page));
    if (!Number.isFinite(c) || c > t) continue;
    const l = `${((s = i.translated) == null ? void 0 : s.text) || i.markdown || ((a = i.source) == null ? void 0 : a.text) || ""}`.replace(/\s+/g, " ").trim();
    if (!l) continue;
    const u = Number(i.readingOrder) || 0;
    (!n || c > n.page || c === n.page && u >= n.order) && (n = { page: c, order: u, text: l });
  }
  return n ? n.text.slice(0, 60) : "";
}
function Kr(e, t) {
  const [n, r] = N(() => An(e));
  D(() => (r(An(e)), TT(e, () => r(An(e)))), [e]);
  const o = _((a) => {
    r(ET(e, a, Bu(t, a)));
  }, [e, t]), s = _((a) => r(xT(e, a)), [e]);
  return { bookmarks: n, toggle: o, remove: s };
}
function MT({ filled: e }) {
  return e ? /* @__PURE__ */ m(tf, { ...ke, "aria-hidden": !0 }) : /* @__PURE__ */ m(nf, { ...ke, "aria-hidden": !0 });
}
function RT({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o }) {
  const { bookmarks: s, toggle: a } = Kr(e, o);
  if (!e || r <= 0) return null;
  const i = Math.min(Math.max(t, 1), r), c = s.find((d) => d.page >= i && d.page <= Math.max(i, n)), l = !!c, u = (c == null ? void 0 : c.page) ?? i;
  return /* @__PURE__ */ m("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ m(
    Lt,
    {
      className: `reader-react-hud-btn reader-bookmark-mark${l ? " is-marked" : ""}`,
      "aria-pressed": l,
      "aria-label": l ? `取消第 ${u} 页的书签` : `给第 ${u} 页加书签`,
      title: l ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => a(u),
      children: /* @__PURE__ */ m(MT, { filled: l })
    }
  ) });
}
const Ui = ["ask"];
function PT(e) {
  const t = (n) => {
    const r = Ui.indexOf(n.id);
    return r < 0 ? Ui.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
const rs = jt(null), IT = ["ink"];
function gr({
  place: e,
  active: t = null,
  extensions: n = qr,
  without: r,
  only: o,
  off: s
}) {
  const a = e === "side" ? PT(n) : n, [i, c] = N(null), l = Br(), u = St(rs), d = e === "bottom" ? u == null ? void 0 : u.part : void 0, f = (v) => !d || IT.includes(v) === (d === "bar"), h = (v) => {
    var y;
    return (((y = l.find((g) => g.id === v)) == null ? void 0 : y.contribution.toolbarItems) ?? []).filter((g) => (g.place ?? "side") === e && !(r != null && r.includes(g.key)) && (!o || o.includes(g.key)) && f(g.key));
  }, b = () => c(null), w = (() => {
    if (!i) return null;
    for (const { id: v } of a)
      for (const y of h(v)) {
        if (`${v}:${y.key}:popup` === i && y.popup) return y.popup(b);
        if (`${v}:${y.key}:dropdown` === i && y.dropdown) return y.dropdown(b);
      }
    return null;
  })(), p = A(null);
  D(() => {
    if (!i) return;
    const v = (g) => {
      var k;
      (k = p.current) != null && k.contains(g.target) || b();
    }, y = (g) => {
      g.key === "Escape" && b();
    };
    return document.addEventListener("pointerdown", v, !0), document.addEventListener("keydown", y), () => {
      document.removeEventListener("pointerdown", v, !0), document.removeEventListener("keydown", y);
    };
  }, [i]);
  const S = a.map((v) => {
    const y = h(v.id), g = e === "side" && !o ? Cs([v]) : [];
    return !y.length && !g.length ? null : /* @__PURE__ */ L(Pr, { children: [
      y.map((k) => {
        var I;
        const x = `${v.id}:${k.key}`, T = k.Icon;
        return /* @__PURE__ */ L("span", { className: "reader-bar-tool-group", "data-has-dropdown": k.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ m(
            Lt,
            {
              name: d === "more" ? k.label : void 0,
              note: (I = s == null ? void 0 : s[k.key]) == null ? void 0 : I.split("：").pop(),
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": k.label,
              title: (s == null ? void 0 : s[k.key]) ?? (k.title || k.label),
              disabled: !!(s != null && s[k.key]),
              "aria-pressed": !!k.pressed || i === `${x}:popup`,
              "aria-expanded": k.popup ? i === `${x}:popup` : void 0,
              "data-bar-tool": k.key,
              onClick: () => {
                var P, M;
                if (k.popup) {
                  c((E) => E === `${x}:popup` ? null : `${x}:popup`);
                  return;
                }
                (P = k.onClick) == null || P.call(k), b(), (M = u == null ? void 0 : u.close) == null || M.call(u);
              },
              children: e === "compare" ? /* @__PURE__ */ m(xo, { ...wr, "aria-hidden": !0 }) : k.mark ?? /* @__PURE__ */ m(T, { ...ke, "aria-hidden": !0 })
            }
          ),
          k.dropdown ? /* @__PURE__ */ m(
            X,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${k.label}：选项`,
              title: `${k.label}的选项`,
              "aria-expanded": i === `${x}:dropdown`,
              "data-bar-tool-caret": k.key,
              onClick: () => c((P) => P === `${x}:dropdown` ? null : `${x}:dropdown`),
              children: /* @__PURE__ */ m(xo, { ...wr, "aria-hidden": !0 })
            }
          ) : null
        ] }, x);
      }),
      g.length ? /* @__PURE__ */ m(vS, { active: t, tabs: g }) : null
    ] }, v.id);
  }).filter(Boolean);
  return S.length ? /* @__PURE__ */ L("div", { className: `reader-bar-tools is-${e}`, ref: p, role: "group", "aria-label": o ? "提问" : e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    S,
    w ? /* @__PURE__ */ m("div", { className: "reader-bar-tools-popup", children: w }) : null
  ] }) : null;
}
function AT(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function ji({ close: e, ...t }) {
  var a, i;
  const n = Ge(), r = (a = t.book) != null && a.on ? t.book : null;
  if (!(n != null && n.toggleDocDark) && !t.spread && !t.book) return null;
  const o = t.spread && !t.spread.available ? "对照已经是两栏" : (i = t.spread) != null && i.on && !t.spread.fits && !r ? "这里太窄，先照单页排" : void 0, s = (c) => () => {
    c(), e == null || e();
  };
  return /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
    t.spread ? /* @__PURE__ */ m(
      Lt,
      {
        name: e ? "双页" : void 0,
        note: o,
        className: "reader-react-hud-btn reader-react-hud-spread",
        "aria-pressed": t.spread.on && t.spread.available && !r ? "true" : "false",
        "aria-label": "双页",
        title: r ? "双页：换回上下滚，一行放两页（S）" : AT(t.spread),
        disabled: !t.spread.available,
        onClick: s(t.spread.onToggle),
        children: /* @__PURE__ */ m(rf, { ...ke, "aria-hidden": !0 })
      }
    ) : null,
    t.book ? /* @__PURE__ */ m(
      Lt,
      {
        name: e ? "书本" : void 0,
        note: t.book.available ? void 0 : "对照已经是两栏",
        className: "reader-react-hud-btn reader-react-hud-book",
        "aria-pressed": r ? "true" : "false",
        "aria-label": "书本",
        title: t.book.available ? r ? "书本：开着，再点一下换回上下滚" : "书本：摊开的书，抓着页角翻" : "书本：对照已经是两栏，切到原文或译文再用",
        disabled: !t.book.available,
        onClick: s(t.book.onToggle),
        children: /* @__PURE__ */ m(of, { ...ke, "aria-hidden": !0 })
      }
    ) : null,
    n != null && n.toggleDocDark ? /* @__PURE__ */ m(
      Lt,
      {
        name: e ? "深色文档" : void 0,
        note: r ? "书本里还不能用" : void 0,
        className: "reader-react-hud-btn reader-react-hud-doc-dark",
        "aria-pressed": n.docDark ? "true" : "false",
        "aria-label": n.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
        title: r ? "深色文档：书本里还不能用" : n.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
        disabled: !!r,
        onClick: s(n.toggleDocDark),
        children: /* @__PURE__ */ m(sf, { ...ke, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function NT({ mode: e = "compare", ...t }) {
  var d;
  const n = Ge(), r = t.userZoom ?? (n == null ? void 0 : n.userZoom) ?? Wn, o = t.onZoomChange ?? (n == null ? void 0 : n.onZoomChange) ?? (() => {
  }), s = (d = t.book) != null && d.on ? t.book : null, a = s ? Math.round(s.zoom * 100) : Lh(r), i = s ? !s.shut && s.zoom > 0.86 : r > Kc + 1e-3, c = s ? !s.shut && s.zoom < 3.99 : r < Sr - 1e-3, l = en(e, nn()), u = s ? "恢复整本刚好放下" : l >= Sr ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）";
  return /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
    /* @__PURE__ */ m(
      X,
      {
        className: "reader-react-hud-btn",
        "aria-label": "缩小",
        disabled: !i,
        onClick: () => s ? s.onZoom(-1) : o(Ln(r, -1)),
        children: /* @__PURE__ */ m(xc, { ...ke, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ L(
      X,
      {
        className: "reader-react-hud-btn reader-react-hud-zoom-label",
        "aria-label": `${a}%，点击${u}`,
        title: u,
        onClick: () => s ? s.onZoomReset() : o(l),
        children: [
          a,
          "%"
        ]
      }
    ),
    /* @__PURE__ */ m(
      X,
      {
        className: "reader-react-hud-btn",
        "aria-label": "放大",
        disabled: !c,
        onClick: () => s ? s.onZoom(1) : o(Ln(r, 1)),
        children: /* @__PURE__ */ m(Mc, { ...ke, "aria-hidden": !0 })
      }
    )
  ] });
}
function _T({ currentPage: e, pageTo: t = e, numPages: n, onGoToPage: r }) {
  const [o, s] = N(!1), [a, i] = N(`${e}`);
  D(() => {
    o || i(`${Math.min(Math.max(e, 1), Math.max(n, 1))}`);
  }, [e, n, o]);
  const c = () => {
    if (s(!1), !r || n <= 0)
      return;
    const l = Number(`${a}`.trim());
    r(ol(l, n));
  };
  return o ? /* @__PURE__ */ L(
    "form",
    {
      className: "reader-react-hud-page-form",
      onSubmit: (l) => {
        l.preventDefault(), c();
      },
      children: [
        /* @__PURE__ */ m(
          Nr,
          {
            size: "sm",
            className: "reader-react-hud-page-input",
            type: "text",
            inputMode: "numeric",
            pattern: "[0-9]*",
            "aria-label": "跳转到页码",
            value: a,
            autoFocus: !0,
            onChange: (l) => i(l.target.value.replace(/[^\d]/g, "")),
            onBlur: c,
            onKeyDown: (l) => {
              l.key === "Escape" && (l.preventDefault(), s(!1), i(`${e}`));
            }
          }
        ),
        /* @__PURE__ */ L("span", { className: "reader-react-hud-page-suffix", children: [
          "/ ",
          n || "—"
        ] })
      ]
    }
  ) : /* @__PURE__ */ m(
    X,
    {
      className: "reader-react-hud-page reader-react-hud-page-btn",
      "aria-label": n > 0 ? `跳转页码，当前第 ${e} 页，共 ${n} 页` : "页码",
      title: n > 0 ? "点击输入页码跳转" : void 0,
      disabled: !r || n <= 0,
      onClick: () => {
        !r || n <= 0 || (i(`${e}`), s(!0));
      },
      children: n > 0 ? `${Math.min(e, n)}${t > e ? `–${t}` : ""} / ${n}` : "—"
    }
  );
}
const LT = 14;
function CT(e, t, n) {
  return t + 2 * (Math.max(e, n) + LT);
}
function $T(e, t, n) {
  if (e < 2 && (t[e] ?? 0) > n) return e + 1;
  for (let r = 0; r < e; r += 1) {
    const o = t[r];
    if (o !== void 0 && o <= n) return r;
  }
  return e;
}
function OT(e, t) {
  const [n, r] = N(0), o = A([]);
  Ie(() => {
    o.current = [], r(0);
  }, [t]);
  const s = () => {
    const i = e.current;
    if (!i) return;
    const c = (l) => {
      var u;
      return ((u = i.querySelector(`:scope > .reader-bottombar-${l}`)) == null ? void 0 : u.offsetWidth) ?? 0;
    };
    o.current[n] = CT(c("start"), c("center"), c("end")), r($T(n, o.current, i.clientWidth));
  }, a = A(s);
  return a.current = s, Ie(() => {
    a.current();
  }), Ie(() => {
    const i = e.current;
    if (!i || typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => a.current());
    for (const l of [i, ...i.children]) c.observe(l);
    return () => c.disconnect();
  }, [e]), n;
}
function DT(e) {
  var h;
  const t = Ge(), n = Dr(), { mode: r = "compare", modeControls: o } = e, s = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, a = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, i = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), c = (h = e.book) != null && h.on ? e.book : null, l = A(null), u = A(null), d = OT(l, c ? "book" : "pages"), f = /* @__PURE__ */ m(NT, { mode: r, userZoom: e.userZoom, onZoomChange: e.onZoomChange, book: e.book });
  return /* @__PURE__ */ L("footer", { className: "reader-bottombar", ref: l, "data-reader-hud": "true", "data-fit": d, "data-reader-book-open": c ? "true" : void 0, children: [
    /* @__PURE__ */ L("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ m(
        RT,
        {
          scope: e.bookmarkScope,
          currentPage: s,
          pageTo: c == null ? void 0 : c.pageTo,
          numPages: a,
          regions: t == null ? void 0 : t.regions
        }
      ) : null,
      d > 1 ? e.askSlot : null,
      e.leftSlot
    ] }),
    /* @__PURE__ */ L("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ m("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "页码", children: [
        c ? /* @__PURE__ */ m(X, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: s <= 1 ? "合上书（←）" : "往前翻（←）", disabled: c.shut, onClick: () => c.onTurn(-1), children: /* @__PURE__ */ m(ls, { ...ke, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ m(_T, { currentPage: s, pageTo: c == null ? void 0 : c.pageTo, numPages: a, onGoToPage: i }),
        c ? /* @__PURE__ */ m(X, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: c.shut ? "翻开（→）" : "往后翻（→）", disabled: !c.shut && c.pageTo >= a, onClick: () => c.onTurn(1), children: /* @__PURE__ */ m(Ec, { ...ke, "aria-hidden": !0 }) }) : null
      ] }),
      c == null ? void 0 : c.tray,
      e.searchSlot ? /* @__PURE__ */ m("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      d < 1 ? /* @__PURE__ */ m(ji, { spread: e.spread, book: e.book }) : null,
      d < 2 ? f : null
    ] }),
    /* @__PURE__ */ L("div", { className: "reader-bottombar-end", children: [
      d ? /* @__PURE__ */ m(rs.Provider, { value: { part: "bar" }, children: e.toolsSlot }) : e.toolsSlot,
      d ? /* @__PURE__ */ m(qy, { children: (b) => /* @__PURE__ */ L(Me, { children: [
        d > 1 ? f : null,
        /* @__PURE__ */ m(ji, { spread: e.spread, book: e.book, close: b }),
        /* @__PURE__ */ m(rs.Provider, { value: { part: "more", close: b }, children: e.toolsSlot }),
        /* @__PURE__ */ m(Lt, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
          var w, p;
          b(), (p = (w = u.current) == null ? void 0 : w.querySelector("button")) == null || p.click();
        }, children: /* @__PURE__ */ m(Pc, { ...ke, "aria-hidden": !0 }) })
      ] }) }) : null,
      /* @__PURE__ */ m("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", ref: u, children: /* @__PURE__ */ m(fT, {}) })
    ] })
  ] });
}
function Wi(e) {
  var t, n;
  return Gc(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function FT(e) {
  const [t, n] = N(() => ({
    scope: e,
    panel: Wi(We(e))
  }));
  D(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Wi(We(e))
    });
  }, [e]), D(() => {
    t.scope === e && Ot(t.scope, {
      assistantPanel: t.panel,
      // 旧的自由两栏布局已经没有写入者了，恢复时只当迁移来源读一次。
      splitLayout: null
    });
  }, [t, e]);
  const r = _((o) => {
    n((s) => ({
      scope: s.scope,
      panel: typeof o == "function" ? o(s.panel) : o
    }));
  }, []);
  return { panel: t.panel, scope: t.scope, setPanel: r };
}
const os = "download-toast";
function BT({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const s = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ L("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ L("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ m("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ m("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ m("div", { className: "download-toast-track", children: /* @__PURE__ */ m("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${s}%` } }) }),
    /* @__PURE__ */ m("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function zT(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: s = NaN,
    tone: a = "progress"
  } = e;
  if (!t) {
    Eo.dismiss(os);
    return;
  }
  Eo.custom(
    () => /* @__PURE__ */ m(BT, { title: n, status: r, meta: o, percent: s, tone: a }),
    { id: os, duration: 1 / 0 }
  );
}
function HT() {
  const e = _((t) => {
    t && (t.setState = zT, t.hide = () => Eo.dismiss(os));
  }, []);
  return /* @__PURE__ */ L(Me, { children: [
    /* @__PURE__ */ m(Cd, { position: "bottom-right" }),
    /* @__PURE__ */ m("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const qi = { itemId: null, origin: null };
function UT() {
  let e = qi;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? qi : { itemId: n, origin: r };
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
const Ki = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, jT = [];
function WT({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ L("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ L(X, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ m(Ic, { ...ke, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ m("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function qT({
  tab: e,
  onTab: t,
  onClose: n,
  onJump: r,
  query: o,
  onQuery: s,
  term: a,
  focusSignal: i = 0,
  pinned: c = !1,
  bookmarkPane: l,
  visitedPane: u,
  issuesPane: d,
  issueCount: f = 0
}) {
  var I;
  const h = ((I = Ge()) == null ? void 0 : I.regions) ?? jT, b = j(() => _p(h, a), [h, a]), [w, p] = N(-1);
  D(() => p(-1), [a]);
  const S = A(null), v = A(null), y = A(n);
  y.current = n, D(() => {
    if (c) return;
    const P = (E) => {
      var $, F;
      const R = E.target;
      !R || ($ = v.current) != null && $.contains(R) || (F = R.closest) != null && F.call(R, ".reader-finder-toggles, [data-finder-toggle]") || y.current();
    }, M = (E) => {
      E.key === "Escape" && y.current();
    };
    return document.addEventListener("pointerdown", P, !0), document.addEventListener("keydown", M), () => {
      document.removeEventListener("pointerdown", P, !0), document.removeEventListener("keydown", M);
    };
  }, [c]);
  const g = A(null);
  D(() => {
    var P;
    e === "search" && ((P = S.current) == null || P.focus());
  }, [e, i]), D(() => {
    var P, M, E;
    e === "search" && w >= 0 && ((E = (M = (P = g.current) == null ? void 0 : P.querySelector('[aria-current="true"]')) == null ? void 0 : M.scrollIntoView) == null || E.call(M, { block: "nearest" }));
  }, [e, w]);
  const k = (P) => {
    const M = b[P];
    M && (p(P), r(M.itemId));
  }, x = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], T = x.includes(e) ? e : "search";
  return /* @__PURE__ */ L("aside", { ref: v, className: "reader-finder", "data-finder-tab": T, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${Ki[T]}`, children: [
    /* @__PURE__ */ L("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ m("div", { className: "reader-finder-tabs", role: "tablist", children: x.map((P) => /* @__PURE__ */ L(X, { className: "reader-finder-tab", role: "tab", "aria-selected": T === P, onClick: () => t(P), children: [
        Ki[P],
        P === "issues" && f ? /* @__PURE__ */ m("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, P)) }),
      /* @__PURE__ */ m(X, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ m(ht, { ...ke, "aria-hidden": !0 }) })
    ] }),
    T === "bookmarks" ? l : T === "visited" ? u : T === "issues" ? d : null,
    T !== "search" ? null : /* @__PURE__ */ L(Me, { children: [
      /* @__PURE__ */ L("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ m(
          Nr,
          {
            ref: S,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (P) => s(P.target.value),
            onKeyDown: (P) => {
              $r(P.nativeEvent) || (P.key === "Enter" ? (P.preventDefault(), k(Lp(w, b.length, P.shiftKey))) : P.key === "Escape" && (P.preventDefault(), c ? P.currentTarget.blur() : n())), P.stopPropagation();
            }
          }
        ),
        a ? /* @__PURE__ */ m("p", { className: "reader-finder-count", "aria-live": "polite", children: b.length === 0 ? "没有找到" : `${w >= 0 ? `第 ${w + 1} / ` : ""}${b.length >= 200 ? "200+ 处，只列前 200 处" : `${b.length} 处`}${w < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ m("ol", { ref: g, className: "reader-finder-list", children: b.map((P, M) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ L(X, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": M === w ? "true" : void 0, onClick: () => k(M), children: [
        /* @__PURE__ */ L("span", { className: "reader-finder-entry-text", children: [
          P.snippet.slice(0, P.at),
          /* @__PURE__ */ m("mark", { children: P.snippet.slice(P.at, P.at + P.length) }),
          P.snippet.slice(P.at + P.length)
        ] }),
        /* @__PURE__ */ m("span", { className: "reader-finder-entry-page", children: P.page })
      ] }) }, P.itemId)) })
    ] })
  ] });
}
const po = "零一二三四五六七八九";
function KT(e) {
  const t = /^([一二三四五六七八九])?(十)?([一二三四五六七八九])?$/u.exec(e);
  if (!t || !e) return "";
  const [, n, r, o] = t;
  return r ? String((n ? po.indexOf(n) : 1) * 10 + (o ? po.indexOf(o) : 0)) : n && !o ? String(po.indexOf(n)) : "";
}
const VT = [
  /^第\s*([\d一二三四五六七八九十]+)\s*[章节篇讲部回课编]\s*[:：.、]?\s*/u,
  /^(?:chapter|part|section|lecture|unit)\s+(\d{1,3}|[IVX]{1,5}|[A-Z])(?![\w-])[:.]?\s*/iu,
  /^(?:附录|appendix)\s*([A-Z\d]{1,2})(?![\w-])[:：.、]?\s*/iu,
  /^([一二三四五六七八九十]+)\s*[、.．]\s*/u,
  /^([IVX]{1,5})\.\s+/u,
  /^(\d{1,3})(?:[.．、:：]\s*(?!\d)|\s+)/u
];
function XT(e) {
  const t = e.trim();
  for (const n of VT) {
    const r = n.exec(t);
    if (!r) continue;
    const o = r[1], s = /^[一二三四五六七八九十]/u.test(o) ? KT(o) : o.toUpperCase();
    if (s) return { number: s, name: t.slice(r[0].length).trim() };
  }
  return { number: "", name: t };
}
function zu(e, t = []) {
  for (const n of e)
    t.push(n), zu(n.children, t);
  return t;
}
const YT = 24, kn = 28, Vi = 15;
function Hu(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
const Xi = (e) => e.replace(/^[\d.\s]+/u, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
function Yi(e, t) {
  const n = Xi(e.title);
  if (!n || e.page === null) return e.title;
  const r = e.page, o = t.find((s) => {
    if (Math.abs(s.page - r) > 1) return !1;
    const a = Xi(s.original ?? s.text);
    return a === n || Math.min(a.length, n.length) >= 16 && (a.startsWith(n) || n.startsWith(a));
  });
  return (o == null ? void 0 : o.text) ?? e.title;
}
function JT(e) {
  if (!(e.length > 2 && e[0].level === 1 && e.slice(1).every((a) => a.level > 1))) return { entries: e, depth: (a) => e[a].level > 1 ? 2 : 1 };
  const n = e.slice(1), r = n.map((a) => !!XT(a.text).number), o = r.indexOf(!0), s = r.lastIndexOf(!0);
  return {
    entries: n,
    depth: (a) => /^\d+[.．]\d/u.test(n[a].text) || !r[a] && a > o && a < s && o >= 0 ? 2 : 1
  };
}
function GT(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((a) => ({
      id: a.id,
      title: Yi(a, t),
      page: a.page,
      depth: 1,
      children: zu(a.children).map((i) => ({ id: i.id, title: Yi(i, t), page: i.page, depth: i.level - a.level + 1 }))
    }));
  const n = [], { entries: r, depth: o } = JT(t);
  return r.forEach((s, a) => {
    const i = { id: s.itemId, title: s.text, page: s.page, itemId: s.itemId }, c = n[n.length - 1];
    o(a) > 1 && c ? c.children.push({ ...i, depth: 2 }) : n.push({ ...i, depth: 1, children: [] });
  }), n;
}
function ZT(e, t) {
  let n = null, r = null, o = !1;
  for (const s of e) {
    const a = (i, c) => {
      if (i.page === null || i.page > t) return;
      const l = !c && o && (r == null ? void 0 : r.id) === s.id;
      (!r || i.page > (r.page ?? 0) || i.page === r.page && l) && (r = i, o = c, n = s.id);
    };
    a(s, !0);
    for (const i of s.children) a(i, !1);
  }
  return { chapterId: n, nodeId: (r == null ? void 0 : r.id) ?? null };
}
function QT(e, t) {
  const n = Hu(e) > YT, r = Math.max(1, Math.ceil(e.length / kn)), o = [];
  if (e.forEach((i, c) => {
    const l = i.id === t.chapterId;
    if (!(c % r !== 0 && !l) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : l ? "chapter" : "" }), !(n && !l)))
      for (const u of i.children)
        u.depth > 2 && !l || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= kn) return o;
  const s = Math.max(0, o.findIndex((i) => i.state === "current")), a = Math.min(Math.max(0, s - Math.floor(kn / 2)), o.length - kn);
  return o.slice(a, a + kn);
}
function eE(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const s = o.title.toLowerCase().includes(n), a = o.children.filter((i) => i.title.toLowerCase().includes(n));
    s ? r.push(o) : a.length && r.push({ ...o, children: a });
  }
  return r;
}
const tE = [];
function nE(e) {
  var n;
  const t = ((n = Ge()) == null ? void 0 : n.regions) ?? tE;
  return j(() => GT(e, Ip(t)), [e, t]);
}
function Ji({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: s }) {
  var P;
  const a = ((P = Dr()) == null ? void 0 : P.currentPage) ?? 1, i = nE(e), c = j(() => ZT(i, a), [i, a]), l = j(() => QT(i, c), [i, c]), u = Hu(i), [d, f] = N(""), h = j(() => eE(i, d), [i, d]), [b, w] = N(() => /* @__PURE__ */ new Set()), p = A(null), S = A(!1), v = () => {
    c.chapterId && !b.has(c.chapterId) && w((M) => new Set(M).add(c.chapterId)), S.current = !0;
  };
  if (D(() => {
    (r || o) && v();
  }, [r, o]), Ie(() => {
    var M, E, R;
    S.current && (S.current = !1, (R = (E = (M = p.current) == null ? void 0 : M.querySelector('[aria-current="location"]')) == null ? void 0 : E.scrollIntoView) == null || R.call(E, { block: "center" }));
  }), !i.length) return null;
  const y = (M) => w((E) => {
    const R = new Set(E);
    return R.has(M) ? R.delete(M) : R.add(M), R;
  }), g = (M, E) => {
    w((R) => R.has(E) ? R : new Set(R).add(E)), M.itemId ? n(M.itemId) : M.page !== null && t(M.page);
  }, k = !!d.trim(), x = (M, E) => /* @__PURE__ */ L(
    X,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(M.depth, 3),
      "aria-current": M.id === c.nodeId ? "location" : void 0,
      disabled: !M.itemId && M.page === null,
      title: M.page === null ? "这条书签没有指到页" : `${M.title}（第 ${M.page} 页）`,
      onClick: () => g(M, E),
      children: [
        /* @__PURE__ */ m("span", { className: "reader-toc-title", children: M.title }),
        M.page !== null ? /* @__PURE__ */ L("span", { className: "reader-toc-page", children: [
          "p.",
          M.page
        ] }) : null
      ]
    }
  ), T = r ? "取消固定" : "固定在左边", I = /* @__PURE__ */ L(Me, { children: [
    /* @__PURE__ */ L("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ m("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ m(X, { className: "reader-toc-pin", "aria-label": T, title: T, "aria-pressed": r, onClick: () => s == null ? void 0 : s(!r), children: r ? /* @__PURE__ */ m(af, { ...Ae, "aria-hidden": !0 }) : /* @__PURE__ */ m(cf, { ...Ae, "aria-hidden": !0 }) })
    ] }),
    u > Vi ? /* @__PURE__ */ L("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ m(Ic, { ...Ae, "aria-hidden": !0 }),
      /* @__PURE__ */ m(
        Nr,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: d,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (M) => f(M.target.value),
          onKeyDown: (M) => {
            M.stopPropagation(), M.key === "Escape" && (d ? f("") : (M.currentTarget.blur(), r && !o && (s == null || s(!1))));
          }
        }
      ),
      d ? /* @__PURE__ */ m(X, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => f(""), children: /* @__PURE__ */ m(ht, { ...us, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ m("div", { className: "reader-toc-list", ref: p, children: h.length ? h.map((M) => {
      const E = k || b.has(M.id);
      return /* @__PURE__ */ L("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ L("div", { className: "reader-toc-chapter-row", children: [
          M.children.length ? /* @__PURE__ */ m(
            X,
            {
              className: "reader-toc-caret",
              "aria-expanded": E,
              "aria-label": `${E ? "收起" : "展开"}「${M.title}」`,
              onClick: () => y(M.id),
              children: E ? /* @__PURE__ */ m(xo, { ...wr, "aria-hidden": !0 }) : /* @__PURE__ */ m(lf, { ...wr, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ m("span", { className: "reader-toc-caret-space" }),
          x(M, M.id)
        ] }),
        E ? M.children.map((R) => /* @__PURE__ */ m("div", { children: x(R, M.id) }, R.id)) : null
      ] }, M.id);
    }) : /* @__PURE__ */ m("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ m("nav", { className: "reader-toc-dock", "aria-label": "目录", children: I }) : /* @__PURE__ */ L(
    "nav",
    {
      className: "reader-toc",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : v,
      onKeyDown: (M) => {
        r && M.key === "Escape" && (s == null || s(!1));
      },
      onFocus: (M) => {
        !r && !M.currentTarget.contains(M.relatedTarget) && v();
      },
      children: [
        /* @__PURE__ */ m("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${u} 条（移上去或按 Tab 展开）`, children: l.map((M) => /* @__PURE__ */ m("span", { className: "reader-toc-bar", "data-kind": M.kind, "data-state": M.state || void 0, "aria-hidden": !0 }, M.id)) }),
        /* @__PURE__ */ m("div", { className: "reader-toc-card", "data-compact": u <= Vi ? "true" : void 0, children: I })
      ]
    }
  );
}
const rE = 0.06, oE = 600, sE = 34;
function aE(e, t, n, r = !1) {
  return r ? t > 0 && e < n + sE : t > 0 && e + t * rE < n;
}
function iE(e, t, n = !1) {
  const [r, o] = N(!1), s = A(0);
  return Ie(() => {
    const a = e.current, i = a == null ? void 0 : a.parentElement;
    if (!a || !i) return;
    const c = () => {
      const u = i.getBoundingClientRect();
      if (a.hasAttribute("data-tight") || (s.current = u.right - a.getBoundingClientRect().left), i.querySelector(":scope > .reader-book")) {
        o(u.width <= oE);
        return;
      }
      const d = [...i.querySelectorAll(Lr())].slice(-3).map((h) => h.getBoundingClientRect()), f = Math.max(...d.map((h) => h.right));
      d.length && o(aE(u.right - f, d[0].width, s.current, n));
    };
    if (c(), typeof ResizeObserver > "u") return;
    const l = new ResizeObserver(c);
    l.observe(i);
    for (const u of i.querySelectorAll(`.${ms}, .${mt}`)) l.observe(u);
    return () => l.disconnect();
  }, [e, t, n]), r;
}
const cE = 300;
function lE({ active: e, margins: t = !1 }) {
  const n = Ge(), r = A(null), o = Br().some(({ contribution: h }) => {
    var b;
    return (b = h.margin) == null ? void 0 : b.length;
  }), s = iE(r, [n == null ? void 0 : n.userZoom, n == null ? void 0 : n.spread, n == null ? void 0 : n.mountSource, n == null ? void 0 : n.mountTranslated, n == null ? void 0 : n.shellWidth, !!(n != null && n.toggleDocDark)].join(), t && o), [a, i] = N(!1), c = A(void 0), l = A(!1), u = s && !a;
  return D(() => {
    if (!s || !a) return;
    const h = () => i(!1), b = (p) => {
      var S;
      (S = r.current) != null && S.contains(p.target) || h();
    }, w = (p) => {
      p.key === "Escape" && h();
    };
    return document.addEventListener("pointerdown", b, !0), document.addEventListener("keydown", w), () => {
      clearTimeout(c.current), document.removeEventListener("pointerdown", b, !0), document.removeEventListener("keydown", w);
    };
  }, [s, a]), /* @__PURE__ */ L(
    "div",
    {
      ref: r,
      className: "reader-side-rail",
      role: "toolbar",
      "aria-orientation": "vertical",
      "aria-label": "面板和下载",
      "data-tight": s ? "true" : void 0,
      "data-folded": u ? "true" : void 0,
      onPointerDown: (h) => {
        l.current = h.pointerType !== "mouse";
      },
      onPointerEnter: s ? (h) => {
        h.pointerType === "mouse" && (clearTimeout(c.current), i(!0));
      } : void 0,
      onPointerLeave: s ? (h) => {
        h.pointerType === "mouse" && (clearTimeout(c.current), c.current = setTimeout(() => {
          var b;
          (b = r.current) != null && b.querySelector("details[open], .reader-bar-tools-popup") || i(!1);
        }, cE));
      } : void 0,
      onClick: (h) => {
        l.current && a && h.target.closest("button:not([aria-expanded])") && i(!1);
      },
      children: [
        u ? /* @__PURE__ */ m(X, { className: "reader-side-rail-grip", "aria-label": "面板和下载", title: "面板和下载", "aria-expanded": !1, onClick: () => i(!0), children: /* @__PURE__ */ m(ls, { ...ke, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ L("div", { className: "reader-side-rail-body", children: [
          /* @__PURE__ */ m(gr, { place: "side", active: e }),
          /* @__PURE__ */ m("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
          /* @__PURE__ */ m(wT, {})
        ] })
      ]
    }
  );
}
function uE(e) {
  const [t, n] = N([]);
  return D(() => {
    n((a) => a.length ? [] : a);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = Ye().loadIssues;
    } catch {
      o = void 0;
    }
    if (!r || !o) return;
    let s = !1;
    return o(r).then((a) => {
      s || n(Array.isArray(a) ? a : []);
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e]), t;
}
function dE(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let s = e.length - 1; s >= 0; s -= 1) if (e[s].page <= n) return s;
    return e.length - 1;
  }
  const o = e.findIndex((s) => s.page >= n);
  return o >= 0 ? o : 0;
}
const fE = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, hE = ["failed", "content", "layout"];
function mE(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function pE(e, t, n) {
  const r = uE(e), [o, s] = N(-1);
  D(() => s(-1), [r]);
  const a = _((c) => {
    const l = r[c];
    !l || !n || (s(c), n(l.readerItemId));
  }, [r, n]), i = A({ issues: r, last: o, currentPage: t, goTo: a });
  return i.current = { issues: r, last: o, currentPage: t, goTo: a }, D(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || mE(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: h } = i.current, b = dE(u, d, f, l.shiftKey);
      b < 0 || (l.preventDefault(), h(b));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: a };
}
function gE(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function yE(e) {
  var r, o;
  if (e.shiftKey || gE(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Wc}`)) && !Bt(t)) return null;
  const n = Number((o = (r = Hr(e).target) == null ? void 0 : r.closest(`[${_e}]`)) == null ? void 0 : o.getAttribute(_e)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function bE({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = A(null);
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
  }, [e, t]), Ie(() => {
    const c = o.current;
    if (!c) return;
    const l = c.getBoundingClientRect().right - (globalThis.innerWidth - 8);
    l > 0 && (c.style.left = `${Math.max(8, c.offsetLeft - l)}px`);
  }, [e]), !e) return null;
  const s = 380, a = Math.max(8, Math.min(e.x, (globalThis.innerWidth || s) - s - 8)), i = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (n.length ? 40 : 0)));
  return /* @__PURE__ */ L("div", { ref: o, className: "reader-ink-menu", style: { left: a, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ m("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((c) => /* @__PURE__ */ L(
      X,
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
          c.hint ? /* @__PURE__ */ m("kbd", { children: c.hint }) : null
        ]
      },
      c.key
    )) }) : null,
    r.map((c) => /* @__PURE__ */ m(Pr, { children: c.render({ page: e.page, close: t }) }, c.id))
  ] });
}
function wE({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ m("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ L("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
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
const Uu = "retainpdf:reader:doc-theme:v1", Gi = "data-reader-doc";
function ju() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function vE(e = ju()) {
  try {
    return (e == null ? void 0 : e.getItem(Uu)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function kE(e, t = ju()) {
  try {
    t == null || t.setItem(Uu, e);
  } catch {
  }
}
function Zi(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(Gi, "dark") : t.removeAttribute(Gi));
}
function SE() {
  const [e, t] = N(() => vE());
  D(() => {
    Zi(e);
  }, [e]), D(() => () => Zi("light"), []);
  const n = _(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return kE(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function TE({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: s, remove: a } = Kr(e, t);
  return s.length ? /* @__PURE__ */ m("ol", { className: "reader-finder-list reader-bookmark-list", children: s.map((i) => /* @__PURE__ */ L("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ L(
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
    /* @__PURE__ */ m(X, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => a(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ m("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function EE({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ L("div", { className: "reader-issues", children: [
    /* @__PURE__ */ m("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    hE.map((o) => {
      const s = t.map((a, i) => ({ issue: a, index: i })).filter(({ issue: a }) => a.kind === o);
      return s.length ? /* @__PURE__ */ L("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ L("h4", { children: [
          fE[o],
          /* @__PURE__ */ m("span", { children: s.length })
        ] }),
        /* @__PURE__ */ m("ol", { children: s.map(({ issue: a, index: i }) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ L(X, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ m("span", { className: "reader-issues-title", children: a.title }),
          /* @__PURE__ */ L("span", { className: "reader-issues-page", children: [
            "第 ",
            a.page,
            " 页"
          ] }),
          a.detail ? /* @__PURE__ */ m("span", { className: "reader-issues-detail", children: a.detail }) : null
        ] }) }, `${a.kind}:${a.readerItemId}`)) })
      ] }, o) : null;
    })
  ] });
}
function xE(e, t) {
  let n = "";
  const r = (o) => {
    for (const s of o)
      s.page != null && s.page <= t && (n = s.title), r(s.children);
  };
  return r(e), n;
}
function ME(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function RE({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ L("div", { className: "reader-visited", children: [
    /* @__PURE__ */ m("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ m("ol", { className: "reader-finder-list reader-visited-list", children: e.map((s) => {
      const a = xE(t, s.page);
      return /* @__PURE__ */ m("li", { className: s.page === n ? "is-current" : "", children: /* @__PURE__ */ L(
        X,
        {
          className: "reader-finder-entry reader-visited-entry",
          "data-reader-peek": "",
          "aria-current": s.page === n ? "location" : void 0,
          onClick: () => r(s),
          children: [
            /* @__PURE__ */ L("span", { className: "reader-finder-entry-text", children: [
              a || `第 ${s.page} 页`,
              /* @__PURE__ */ L("span", { className: "reader-visited-meta", children: [
                s.source === "跳走前" ? "跳走前在读" : `从${s.source}`,
                " · ",
                ME(s.at, o)
              ] })
            ] }),
            /* @__PURE__ */ m("span", { className: "reader-finder-entry-page", children: s.page })
          ]
        }
      ) }, `${s.page}:${s.at}`);
    }) })
  ] });
}
function PE({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: s, setFinder: a, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: h } = e, b = Ge(), w = Dr(), p = (w == null ? void 0 : w.currentPage) ?? 1, S = n.issues.length;
  return /* @__PURE__ */ m(Me, { children: s ? /* @__PURE__ */ m(
    qT,
    {
      tab: s,
      onTab: a,
      onClose: () => a(null),
      onJump: d,
      query: i,
      onQuery: c,
      term: l,
      focusSignal: u,
      pinned: h,
      bookmarkPane: t ? /* @__PURE__ */ m(
        TE,
        {
          scope: t,
          regions: b == null ? void 0 : b.regions,
          currentPage: p,
          numPages: (w == null ? void 0 : w.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ m(
        RE,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: p,
          onVisit: (v) => {
            r.mark("去过"), r.restore(v);
          }
        }
      ) : void 0,
      issuesPane: S ? /* @__PURE__ */ m(EE, { nav: n }) : void 0,
      issueCount: S
    }
  ) : null });
}
function IE({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: s,
  translatedLayout: a = null
}) {
  return /* @__PURE__ */ m(Me, { children: n ? /* @__PURE__ */ m(
    fk,
    {
      itemId: n,
      regions: e.regions,
      metadata: e.readerMetadata,
      documents: t,
      panes: s === "compare" ? ["source", "translated"] : s === "translated" ? ["translated"] : ["source"],
      translatedLayout: a,
      onNavigate: r,
      onClose: o
    }
  ) : null });
}
function AE(e) {
  const t = e.sourceOnly || !e.translatedUrl, n = !!(e.overlayContentAvailable && e.liveTranslationVisible && !e.assistantOpen), o = e.compareFits === !1 && e.mode === "compare" ? "source" : e.mode, s = !t && (o === "translated" || o === "compare");
  return {
    kind: n ? "live-overlay" : o === "compare" ? "final-compare" : o === "translated" ? "translated-only" : "source-only",
    visibleMode: o,
    compareMode: o === "compare" && s,
    showSource: n || o !== "translated" || !s,
    showTranslated: s,
    overlayOnSource: n,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: t
  };
}
const NE = 720;
function _E(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= NE;
}
function LE(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function CE(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, s] = N(!1), a = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = AE({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: a,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = Wm({
    hasOverlayContent: a,
    connection: e.liveTranslation.connection,
    showSource: i.showSource,
    liveTranslationVisible: o,
    assistantOpen: t
  }), l = i.sourceViewOnly, u = i.visibleMode;
  D(() => {
    s(!1);
  }, [e.viewStateKey]), D(() => {
    e.session.jobTerminal && s(!1);
  }, [e.session.jobTerminal]);
  const d = A(null);
  return D(() => {
    d.current !== e.viewStateKey && Vm({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, s(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: s, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function $E(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: s }) {
  const a = qm(e.liveTranslation), i = _(() => {
    a && e.goToPage(a, "source");
  }, [e.goToPage, a]), [c, l] = N(null);
  D(() => {
    s === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, s]);
  const u = c !== e.viewStateKey && Xm({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: s
  }), d = j(() => r.sourcePaneToggle ? /* @__PURE__ */ m(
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
  return { latestLivePage: a, jumpToLatestLivePage: i, offerCompletion: u, setCompletionDismissedKey: l, sourcePaneAction: d };
}
const Wu = 36, Qi = 0.2;
function OE(e, t, n) {
  const r = e.map(({ top: i, bottom: c, width: l }) => ({ top: i + (c - i) * Qi, bottom: c - (c - i) * Qi, width: l })), o = Math.min(n, t + Wu);
  let s = Math.min(t, n), a = 1 / 0;
  for (let i = s; i <= o; i += 1) {
    const c = r.reduce((l, u) => u.top < i && u.bottom > i ? l + u.width : l, 0);
    if (!(c >= a) && (s = i, a = c, !c)) {
      const l = Math.min(...r.filter((u) => u.top >= i).map((u) => u.top), i + 10);
      return Math.min(n, Math.round((i + l) / 2));
    }
  }
  return s;
}
const DE = ".reader-layout-line, .textLayer span:not(.markedContent)";
function FE(e, t) {
  const n = e.getBoundingClientRect();
  return [...e.querySelectorAll(DE)].flatMap((r) => {
    if (r.closest(".reader-split")) return [];
    const o = r.getBoundingClientRect(), s = o.top - n.top, a = o.bottom - n.top;
    return o.width > 0 && a > t - 60 && s < t + 60 + Wu ? [{ top: s, bottom: a, width: o.width }] : [];
  });
}
const qu = 240, BE = 9, zE = 96, HE = 84, Ku = ".reader-margin, .reader-split, .reader-text-hover-layer";
function ss(e) {
  for (const t of e.querySelectorAll("canvas"))
    t.width = 0, t.height = 0;
  e.replaceChildren();
}
function ec(e, t) {
  ss(t);
  for (const n of e.children) {
    if (n.matches(Ku)) continue;
    const r = n.cloneNode(!0), o = [n, ...n.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement);
    [r, ...r.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement).forEach((a, i) => {
      var c, l;
      (c = o[i]) != null && c.width && o[i].height && ((l = a.getContext("2d")) == null || l.drawImage(o[i], 0, 0));
    }), t.append(r);
  }
}
function UE({ y: e, foot: t, height: n, kind: r, closing: o, children: s, onClose: a, onGap: i }) {
  const c = A(null), l = A(null), u = A(null), [d, f] = N(null), [h, b] = N(0), [w, p] = N({ left: 0, width: 0 }), S = o ? 0 : h;
  Ie(() => {
    var P;
    const g = (P = c.current) == null ? void 0 : P.parentElement, k = g == null ? void 0 : g.closest(".reader-stage");
    if (!g || !k) return;
    const x = t ? t.y * n : e * n + BE;
    f(OE(FE(g, x), x, n));
    const T = g.getBoundingClientRect(), I = k.getBoundingClientRect();
    p({ left: I.left - T.left, width: I.width });
  }, [e, t == null ? void 0 : t.y, n]), Ie(() => {
    const g = l.current;
    if (!g || d === null) return;
    const k = () => b(g.offsetHeight), x = requestAnimationFrame(k);
    if (typeof ResizeObserver > "u") return () => cancelAnimationFrame(x);
    const T = new ResizeObserver(k);
    return T.observe(g), () => {
      cancelAnimationFrame(x), T.disconnect();
    };
  }, [d]), Ie(() => {
    var I;
    const g = (I = c.current) == null ? void 0 : I.parentElement, k = u.current;
    if (!g || !k || d === null) return;
    if (ec(g, k), typeof MutationObserver > "u") return () => ss(k);
    let x = 0;
    const T = new MutationObserver((P) => {
      x || P.every(({ target: M }) => {
        var E;
        return M === g || ((E = M instanceof Element ? M : M.parentElement) == null ? void 0 : E.closest(Ku));
      }) || (x = requestAnimationFrame(() => {
        x = 0, ec(g, k);
      }));
    });
    return T.observe(g, { childList: !0, subtree: !0, characterData: !0, attributes: !0, attributeFilter: ["class", "style", "width", "height"] }), () => {
      cancelAnimationFrame(x), T.disconnect(), ss(k);
    };
  }, [d]);
  const v = A(i);
  v.current = i, Ie(() => {
    var k;
    const g = (k = c.current) == null ? void 0 : k.parentElement;
    !g || d === null || (g.style.marginBottom = `calc(var(--reader-sheet-gap, 12px) + ${S}px)`, v.current({ at: d, height: S }));
  }, [d, S]), Ie(() => {
    var k;
    const g = (k = c.current) == null ? void 0 : k.parentElement;
    return () => {
      g == null || g.style.removeProperty("margin-bottom"), v.current(null);
    };
  }, []);
  const y = d !== null && h > 0 && !o;
  return D(() => {
    if (!y) return;
    const g = setTimeout(() => {
      var E, R;
      const k = (E = c.current) == null ? void 0 : E.closest(".reader-react-scroll-shell"), x = (R = l.current) == null ? void 0 : R.getBoundingClientRect();
      if (!k || !x) return;
      const T = k.getBoundingClientRect(), I = x.bottom - (T.bottom - HE), P = x.top - T.top - zE, M = P < 0 ? P : Math.min(I, P);
      (M > 0 || P < 0) && k.scrollBy({ top: M, behavior: "smooth" });
    }, qu);
    return () => clearTimeout(g);
  }, [y]), /* @__PURE__ */ L(
    "div",
    {
      ref: c,
      className: "reader-split",
      "data-kind": r,
      style: { top: d ?? 0, visibility: d === null ? "hidden" : void 0 },
      children: [
        /* @__PURE__ */ m("div", { className: "reader-split-gap", style: { left: w.left, width: w.width, height: S }, children: /* @__PURE__ */ L(
          "div",
          {
            ref: l,
            className: "reader-split-note reader-margin-body",
            onPointerDown: (g) => g.stopPropagation(),
            onKeyDown: (g) => {
              g.key === "Escape" && (g.stopPropagation(), a());
            },
            children: [
              s,
              /* @__PURE__ */ m(X, { className: "reader-margin-word reader-split-close", onClick: a, children: "合上" })
            ]
          }
        ) }),
        t ? /* @__PURE__ */ m("span", { className: "reader-split-notch", "data-flat": S ? void 0 : "true", style: { left: `calc(${t.x * 100}% + 12px)` }, "aria-hidden": !0 }) : null,
        /* @__PURE__ */ m("div", { className: "reader-split-below", style: { height: d === null ? 0 : n - d }, onClick: (g) => {
          g.stopPropagation(), a();
        }, children: /* @__PURE__ */ m("div", { ref: u, className: "reader-split-copy", style: { top: -(d ?? 0), height: n }, inert: !0, "aria-hidden": !0 }) })
      ]
    }
  );
}
const Zt = 22, tc = 3, jE = 14, WE = 8, nc = { start: -12, lane: 4, end: 21 }, qE = mr(0);
function KE(e, t) {
  const [n, r] = N(qE);
  return Ie(() => {
    var c;
    const o = ((c = e.current) == null ? void 0 : c.parentElement) ?? null, s = () => r((l) => {
      const u = Il(o);
      return u.room === l.room && u.side === l.side && u.width === l.width ? l : u;
    });
    s();
    const a = o == null ? void 0 : o.closest(`.${mt}`);
    if (!a || typeof ResizeObserver > "u") return;
    const i = new ResizeObserver(() => gf(s));
    return i.observe(a), () => i.disconnect();
  }, [e, t]), n;
}
function VE(e) {
  const t = A(null), [n, r] = N(0);
  return Ie(() => {
    const o = t.current;
    if (!o) {
      r(0);
      return;
    }
    const s = () => r(o.offsetHeight);
    if (s(), typeof ResizeObserver > "u") return;
    const a = new ResizeObserver(s);
    return a.observe(o), () => a.disconnect();
  }, [e]), [t, n];
}
function XE(e, t) {
  const [n, r] = N(() => /* @__PURE__ */ new Map()), o = A(() => {
  });
  return o.current = () => {
    var a;
    if (!t) return;
    const s = new Map([...((a = e.current) == null ? void 0 : a.querySelectorAll("[data-margin-key] > .reader-margin-head")) ?? []].map((i) => [i.parentElement.dataset.marginKey, i.offsetHeight]));
    r((i) => i.size === s.size && [...s].every(([c, l]) => i.get(c) === l) ? i : s);
  }, Ie(() => {
    o.current();
  }), D(() => {
    var s, a;
    (a = (s = document.fonts) == null ? void 0 : s.ready) == null || a.then(() => o.current());
  }, []), n;
}
function YE(e, t, n, r) {
  return e.filter((o) => o.page === t && (r || o.pane === n)).sort((o, s) => o.y - s.y);
}
function JE(e) {
  const t = A(null), [, n] = N(0);
  e && (t.current = e);
  const r = !e && t.current !== null;
  return D(() => {
    if (!r) return;
    const o = setTimeout(() => {
      t.current = null, n((s) => s + 1);
    }, qu + 20);
    return () => clearTimeout(o);
  }, [r]), t.current;
}
const GE = 18;
function ZE(e, t, n, r) {
  const o = A({ entries: n, height: r });
  o.current = { entries: n, height: r }, D(() => {
    var i;
    const s = (i = e.current) == null ? void 0 : i.parentElement;
    if (!t || !s) return;
    const a = (c) => {
      var h, b;
      if (c.target.closest("a, button, input, textarea, .reader-margin, .reader-split") || ((b = (h = globalThis.getSelection) == null ? void 0 : h.call(globalThis)) == null ? void 0 : b.isCollapsed) === !1) return;
      const u = c.clientY - s.getBoundingClientRect().top, d = o.current.entries.find(({ y: w, foot: p }) => u >= w * o.current.height - 2 && u <= Math.max(w * o.current.height + GE, ((p == null ? void 0 : p.y) ?? 0) * o.current.height + 2)), f = o.current.entries.find((w) => w.open);
      !d && !f || (c.stopPropagation(), d && d !== f ? d.toggle(!0) : f == null || f.toggle(!1));
    };
    return s.addEventListener("click", a), () => s.removeEventListener("click", a);
  }, [e, t]);
}
function QE({ entries: e, height: t, width: n }) {
  const r = A(null), { room: o, side: s, width: a } = KE(r, n), i = e.find((S) => S.open) ?? null, c = o === "wide" ? (i == null ? void 0 : i.key) ?? null : null, [l, u] = VE(c), d = XE(r, o === "wide"), f = o === "split", h = JE(f ? i : null), [b, w] = N(null);
  ZE(r, f, e, t);
  const p = j(() => {
    const S = e.map(({ key: y, y: g }) => ({
      key: y,
      at: Math.max(0, Math.round(g * t) - tc),
      height: y === c ? Math.max(Zt, u) + jE : o === "wide" ? Math.max(Zt, d.get(y) ?? Zt) + WE : Zt
    })), v = f && b ? S.findIndex(({ key: y }) => y === (h == null ? void 0 : h.key)) : -1;
    return b && v >= 0 ? kb(S, { at: b.at, gap: b.height, open: v }) : c ? qa(S, c) : Sb(qa(S), S, t);
  }, [e, t, c, u, f, b, h == null ? void 0 : h.key, o, d]);
  return /* @__PURE__ */ L(Me, { children: [
    /* @__PURE__ */ L(
      "div",
      {
        ref: r,
        className: "reader-margin",
        role: "group",
        "aria-label": "这一页的旁注",
        "data-room": o,
        "data-side": s,
        "data-open": c ? "true" : void 0,
        style: o === "wide" ? { width: a } : void 0,
        children: [
          o === "wide" ? /* @__PURE__ */ m("svg", { className: "reader-margin-wires", "aria-hidden": !0, children: e.map(({ key: S, y: v }, y) => /* @__PURE__ */ m("path", { "data-open": S === c ? "true" : void 0, d: Tb(v * t + Zt / 2 - tc, (p.get(S) ?? 0) + Zt / 2, { ...nc, end: nc.end - (y > 8 ? 7 : 0) }) }, S)) }) : null,
          e.map((S, v) => {
            const { key: y, kind: g, title: k, meta: x, label: T, away: I, toggle: P } = S, M = S.open && (Oo(o) || !I);
            return /* @__PURE__ */ L("div", { className: "reader-margin-item", "data-margin-key": y, "data-kind": g, "data-open": M ? "true" : void 0, style: { top: p.get(y) }, children: [
              /* @__PURE__ */ L(
                X,
                {
                  className: "reader-margin-head",
                  "aria-expanded": M,
                  "aria-label": T,
                  title: o === "wide" ? void 0 : T,
                  onPointerDown: (E) => E.stopPropagation(),
                  onClick: () => !Oo(o) && I ? I() : P(!M),
                  children: [
                    /* @__PURE__ */ m("span", { className: "reader-margin-number", children: v + 1 }),
                    o === "wide" && !M ? /* @__PURE__ */ L("span", { className: "reader-margin-line", children: [
                      k,
                      x ? /* @__PURE__ */ m("span", { className: "reader-margin-meta", children: x }) : null
                    ] }) : null
                  ]
                }
              ),
              M && !f ? /* @__PURE__ */ m(
                "div",
                {
                  ref: o === "wide" ? l : void 0,
                  className: "reader-margin-body",
                  onPointerDown: (E) => E.stopPropagation(),
                  onKeyDown: (E) => {
                    E.key === "Escape" && (E.stopPropagation(), P(!1));
                  },
                  children: S.body(o !== "wide")
                }
              ) : null
            ] }, y);
          })
        ]
      }
    ),
    f && h ? /* @__PURE__ */ m(
      UE,
      {
        y: h.y,
        foot: h.foot,
        height: t,
        kind: h.kind,
        closing: !i,
        onClose: () => h.toggle(!1),
        onGap: w,
        children: h.body(!1)
      },
      h.key
    ) : null
  ] });
}
function ex(e, t) {
  const n = e.flatMap(({ contribution: r }) => r.margin ?? []);
  return n.length ? [{
    id: "margin",
    render: ({ page: r, pane: o, width: s, height: a }) => {
      const i = YE(n, r, o, t);
      return i.length ? /* @__PURE__ */ m(QE, { entries: i, width: s, height: a }) : null;
    }
  }] : [];
}
function tx({ page: e, onRemove: t }) {
  return /* @__PURE__ */ m(
    X,
    {
      className: "reader-ribbon",
      "aria-label": `取消第 ${e} 页的书签`,
      title: "取消这一页的书签",
      onClick: () => t(e)
    }
  );
}
function nx(e, t) {
  const { bookmarks: n, remove: r } = Kr(e);
  return j(() => {
    if (!e || !n.length) return null;
    const o = new Set(n.map(({ page: s }) => s));
    return {
      id: "ribbon",
      render: ({ page: s, pane: a }) => o.has(s) && (t || a === "translated") ? /* @__PURE__ */ m(tx, { page: s, onRemove: r }) : null
    };
  }, [n, r, e, t]);
}
function rx() {
  const [e] = N(Ky), t = nb(e), n = Gy(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function ox(e, t, n) {
  const r = A(e);
  D(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function sx(e, t, {
  translationVersions: n,
  bookmarks: r,
  regionHover: o,
  assistantPanel: s,
  closeAssistant: a,
  openAssistant: i,
  visiblePdfMode: c,
  changeWorkspace: l,
  jumpToBlockIn: u,
  zoomDocuments: d,
  editBlock: f,
  translatedPane: h,
  panelHost: b = null,
  goToPage: w
}) {
  const { session: p, panes: S } = e, v = A(e.currentPage);
  v.current = e.currentPage;
  const y = _(() => v.current, []), g = j(() => ({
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
    goToPage: w ?? e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: s,
    closePanel: a,
    openPanel: i,
    panelHost: b,
    visibleMode: c,
    setWorkspace: l,
    jumpToBlock: u,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: d,
    editBlock: f,
    currentPage: y,
    translatedPane: h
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
    w,
    e.sourceOnly,
    e.liveTranslationAvailable,
    s,
    a,
    i,
    c,
    l,
    u,
    e.shell.shellEl,
    e.panes.primaryPane,
    d,
    f,
    b,
    h
  ]), { contributionStore: k, contributions: x, reserveRight: T } = t, I = c !== "compare", P = nx(e.viewStateKey, I), M = j(
    () => [...Vy(x), ...ex(x, I), ...P ? [P] : []],
    [x, I, P]
  ), E = j(() => Zy(x), [x]), R = j(() => Jy(x), [x]), $ = j(() => Xy(x), [x]), F = Yy(x);
  return { readerApi: g, contributionStore: k, contributions: x, pageLayers: M, compareVersion: E, textMarks: R, menuSections: $, pointerTakenId: F, reserveRight: T };
}
function ax() {
  try {
    return Ye().translationEdit ?? null;
  } catch {
    return null;
  }
}
const ix = "这本书正在处理（翻译或排版），处理完才能改。", cx = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function lx({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const s = ax(), a = `${e || ""}`.trim(), i = !!(s && a && r), c = Op(a), l = !t || _n(t), u = Up(n), [d, f] = N(""), [h, b] = N(null), [w, p] = N(() => /* @__PURE__ */ new Map()), [S, v] = N(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [y, g] = N(() => /* @__PURE__ */ new Map()), [k, x] = N({ phase: "idle" }), T = A({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  D(() => {
    b(null), T.drafts.clear(), T.generation.current = null, g(/* @__PURE__ */ new Map()), x({ phase: "idle" });
  }, [a]), D(() => {
    if (f(""), !i || c || !s) return;
    let O = !1;
    return s.resolveOwnerJobId(a).then((H) => {
      O || f(`${H || a}`.trim() || a);
    }).catch(() => {
      O || f(a);
    }), () => {
      O = !0;
    };
  }, [i, c, s, a]), D(() => {
    if (p(/* @__PURE__ */ new Map()), !s || !d || !u || !l) return;
    let O = !1;
    return s.fetchRevisions(d).then((H) => {
      O || p(jp(H, u));
    }).catch(() => {
    }), () => {
      O = !0;
    };
  }, [s, d, u, l]);
  const I = k.phase === "running" && k.seenActive;
  D(() => {
    if (k.phase === "running") {
      if (!l) {
        I || x({ phase: "running", seenActive: !0 });
        return;
      }
      I && x(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [k.phase, I, l, t]);
  const P = j(() => {
    const O = new Map(w);
    if (S.renderedAt === u)
      for (const [H, G] of S.edits) O.set(H, G);
    return O;
  }, [w, S, u]), M = _((O) => {
    const H = `${O || ""}`.trim();
    H && b({ itemId: H, page: Dp(H) });
  }, []), E = _(() => b(null), []), R = _((O, H) => {
    v((G) => {
      const V = new Map(G.renderedAt === u ? G.edits : []);
      return V.set(O, H), { renderedAt: u, edits: V };
    }), g((G) => new Map(G).set(O, (G.get(O) || 0) + 1));
  }, [u]), $ = _(async () => {
    if (!(!s || !a || k.phase === "submitting" || k.phase === "running")) {
      x({ phase: "submitting" });
      try {
        await s.rerender(a), x({ phase: "running", seenActive: !1 }), await o();
      } catch (O) {
        x({ phase: "failed", message: (O == null ? void 0 : O.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [s, a, k.phase, o]), F = c ? cx : !l || k.phase === "running" || k.phase === "submitting" ? ix : "";
  return j(() => ({
    available: i,
    blockedReason: F,
    port: s,
    ownerJobId: d,
    target: h,
    select: M,
    close: E,
    memory: T,
    pendingEdits: P,
    savedCounts: y,
    markSaved: R,
    rerender: k,
    startRerender: $
  }), [i, F, s, d, h, M, E, T, P, y, R, k, $]);
}
function ux(e, t) {
  D(() => {
    if (!e) return;
    const n = (r) => {
      var a;
      if (r.key !== "e" && r.key !== "E" || r.metaKey || r.ctrlKey || r.altKey || r.repeat) return;
      const o = r.target;
      if ((a = o == null ? void 0 : o.closest) != null && a.call(o, "input, textarea, select, [contenteditable='true']")) return;
      const s = t.get().itemId;
      s && (r.preventDefault(), e(s));
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, [e, t]);
}
function dx(e, t, n) {
  const { session: r, sessionFiles: o } = e, s = lx({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), a = s.select, i = e.setModeKeepingPage, c = r.regions, l = s.memory.drafts, u = _((f, h) => {
    ll(c, f) && (t === "source" && i("compare"), h != null && h.trim() && l.set(f, h), a(f));
  }, [c, a, t, i, l]);
  ux(s.available ? u : null, n);
  const d = j(() => {
    if (!s.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [h, b] of s.savedCounts) f.set(h, (f.get(h) || 0) + b);
    return f;
  }, [e.revisedBlocks, s.savedCounts]);
  return { blockEdit: s, editBlock: u, revisedBlocks: d };
}
function fx({ study: e, readingVersionId: t }, n) {
  return !!e && (e.jobIds.includes(n) || t === e.versionId);
}
function hx({ documentId: e, jobId: t, versions: n, page: r }) {
  const o = A(r);
  o.current = r;
  const { study: s, currentVersionId: a } = n, i = fx(n, t), [c, l] = N(!1), [u, d] = N(""), f = A(0);
  D(() => {
    f.current += 1, l(!1), d("");
  }, [e, t]);
  const h = _((b) => {
    const w = Tr();
    if (!w || !s || b === i || c) return;
    const p = ++f.current;
    l(!0), d(""), (async () => {
      const v = a !== s.versionId, y = b ? s.versionId : v ? a : _d(e), g = await w.resolveJob(e, y);
      if (!g) throw new Error(b ? "学习版还没生成好。" : "没有能读的译文。");
      return await w.select(e, y), b && v && Ld(e, a), g;
    })().then((v) => {
      var g, k;
      if (p !== f.current) return;
      l(!1);
      const y = (g = globalThis.location) == null ? void 0 : g.href;
      y && ((k = globalThis.history) == null || k.replaceState(globalThis.history.state, "", Ul(y, v, o.current)));
    }).catch((v) => {
      p === f.current && (l(!1), d((v == null ? void 0 : v.message) || "换不过去，请稍后再试。"));
    });
  }, [e, s, a, i, c]);
  return j(() => s ? { on: i, busy: c, error: u, choose: h } : null, [s, i, c, u, h]);
}
const mx = "reader-finder-input";
function px(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function gx(e, t = typeof window > "u" ? null : window) {
  D(() => {
    if (!t) return;
    const n = (r) => {
      var s, a;
      if (!px(r)) return;
      const o = (s = t.document) == null ? void 0 : s.activeElement;
      (a = o == null ? void 0 : o.classList) != null && a.contains(mx) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const Vu = "retainpdf.reader.sidebar.v1", yx = ["search", "bookmarks", "visited", "issues"], bx = 900;
function wx() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Vu)) || "{}");
    return { tab: yx.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function vx(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Vu, JSON.stringify(e));
  } catch {
  }
}
function kx() {
  const e = `(min-width: ${bx}px)`, [t, n] = N(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
  return D(() => {
    var s;
    if (typeof window > "u" || !window.matchMedia) return;
    const r = window.matchMedia(e), o = () => n(r.matches);
    return o(), (s = r.addEventListener) == null || s.call(r, "change", o), () => {
      var a;
      return (a = r.removeEventListener) == null ? void 0 : a.call(r, "change", o);
    };
  }, [e]), t;
}
function Sx(e, t) {
  const [n] = N(wx), [r, o] = N(null), [s, a] = N(n.tab), c = kx(), l = _((x) => {
    o(x), x && a(x);
  }, []);
  D(() => {
    vx({ tab: r || s });
  }, [r, s]);
  const u = _(() => o((x) => x ? null : s), [s]), d = _((x) => {
    o((T) => T === x ? null : x), a(x);
  }, []), [f, h] = N(""), [b, w] = N("");
  D(() => {
    const x = f.replace(/\s+/gu, " ").trim(), T = window.setTimeout(() => w(x), x ? 150 : 0);
    return () => window.clearTimeout(T);
  }, [f]);
  const [p, S] = N(0), v = _(() => {
    l("search"), S((x) => x + 1);
  }, [l]);
  gx(v);
  const y = _(() => {
    c || o(null);
  }, [c]), g = _((x) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: x }), y();
  }, [e.jumpToAnchor, y, t]), k = _((x) => {
    t == null || t("书签"), e.goToPage(x), y();
  }, [e.goToPage, y, t]);
  return {
    finder: r,
    setFinder: l,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: c,
    findQuery: f,
    setFindQuery: h,
    findTerm: b,
    findFocus: p,
    jumpFromFinder: g,
    jumpToPageFromFinder: k
  };
}
const Tx = 1500, Ex = 30, xx = 450, rc = { back: [], forward: [], visited: [] };
function Xu(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, Ex);
}
function Mx(e, t, n) {
  const r = Xu(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function Rx(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: s, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: s }
  };
}
function Px(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function Ix({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = N(rc), s = A({ shellEl: e, pane: t, history: r });
  s.current = { shellEl: e, pane: t, history: r };
  const a = A(0), i = A(0), c = A(null);
  D(() => {
    o(rc), a.current = 0;
  }, [n]), D(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = _(() => rn(s.current.shellEl, s.current.pane), []), u = _((w) => Dt(s.current.shellEl, w, "auto", s.current.pane), []), d = _((w) => {
    if (i.current) return;
    const p = l();
    if (!p) return;
    const S = Date.now(), v = S - a.current < Tx;
    a.current = S, o((y) => Mx(y, { ...p, at: S, source: "跳走前" }, v)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const y = l();
      y && !i.current && o((g) => ({ ...g, visited: Xu(g.visited, { ...y, at: Date.now(), source: w }) }));
    }, xx);
  }, [l]), f = _((w, p) => (...S) => {
    d(w), p(...S);
  }, [d]), h = _((w) => {
    const p = l();
    if (!p) return !1;
    const S = Rx(s.current.history, { ...p, at: Date.now(), source: "跳走前" }, w);
    return !S || !u(S.to) ? !1 : (a.current = 0, o(S.history), !0);
  }, [l, u]);
  D(() => {
    const w = (p) => {
      !p.altKey || p.metaKey || p.ctrlKey || p.shiftKey || p.defaultPrevented || p.key !== "ArrowLeft" && p.key !== "ArrowRight" || Px(p.target) || h(p.key === "ArrowLeft" ? "back" : "forward") && p.preventDefault();
    };
    return window.addEventListener("keydown", w), () => window.removeEventListener("keydown", w);
  }, [h]);
  const b = _(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: h, here: l, restore: u, pause: b };
}
const Ax = 250, Nx = 6, _x = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function Lx(e) {
  const [t, n] = N(null), r = A(e);
  return r.current = e, D(() => {
    let o = null, s = null, a = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), s = null, !a) return;
      const { from: p, release: S } = a;
      a = null;
      let v = 0;
      const y = () => {
        if (!r.current.restore(p) && v < 6) {
          v += 1, requestAnimationFrame(y);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(p), S();
        });
      };
      y(), n(null), i = !0, c != null && window.clearTimeout(c), c = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (p) => {
      var v, y;
      if (p.button !== 0 || p.pointerType === "touch" || p.metaKey || p.ctrlKey || p.shiftKey || p.altKey) return;
      const S = (y = (v = p.target) == null ? void 0 : v.closest) == null ? void 0 : y.call(v, _x);
      S && (S.classList.contains("reader-xref") && p.preventDefault(), s = { x: p.clientX, y: p.clientY, target: S }, l(), o = window.setTimeout(() => {
        var x, T;
        o = null;
        const g = r.current.here();
        if (!s || !g) return;
        const k = r.current.pause();
        a = { from: g, release: k }, n(g.page), (T = (x = window.getSelection) == null ? void 0 : x.call(window)) == null || T.removeAllRanges(), s.target.click();
      }, Ax));
    }, f = (p) => {
      !s || a || Math.hypot(p.clientX - s.x, p.clientY - s.y) > Nx && (l(), s = null);
    }, h = () => {
      a ? u() : (l(), s = null);
    }, b = (p) => {
      i && (i = !1, p.preventDefault(), p.stopPropagation());
    }, w = (p) => {
      p.key === "Escape" && a && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", h, !0), window.addEventListener("pointercancel", h, !0), window.addEventListener("blur", h), window.addEventListener("click", b, !0), window.addEventListener("keydown", w, !0), () => {
      l(), c != null && window.clearTimeout(c), a == null || a.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", h, !0), window.removeEventListener("pointercancel", h, !0), window.removeEventListener("blur", h), window.removeEventListener("click", b, !0), window.removeEventListener("keydown", w, !0);
    };
  }, []), { peekingFrom: t };
}
function Cx({ page: e }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function $x(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Xc(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function Ox(e, t) {
  return t === null || e !== t;
}
function Dx(e, t) {
  const { boot: n } = e, r = A(null), o = A(null);
  D(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const s = We(e.viewStateKey), a = $x({
          savedMode: s == null ? void 0 : s.mode,
          sourceViewOnly: t,
          viewportWidth: nn()
        });
        o.current = a.auto ? a.mode : null, a.mode && a.mode !== e.mode && e.setModeKeepingPage(a.mode);
        return;
      }
      Ox(e.mode, o.current) && (o.current = null, Ot(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const Fx = [];
function Bx(e) {
  const { sessionFiles: t } = e, [n, r] = N({}), o = A({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const s = _((p, S) => {
    r((v) => ({ ...v, [S]: { url: o.current[S], nodes: p } }));
  }, []), a = j(() => {
    const p = n.source;
    if (p && p.url === t.sourceUrl && p.nodes.length) return p.nodes;
    const S = n.translated;
    return S && S.url === t.translatedUrl && S.nodes.length ? S.nodes : Fx;
  }, [n, t.sourceUrl, t.translatedUrl]), i = A({}), [c, l] = N(0), u = _((p, S) => {
    i.current[S] = { url: o.current[S], pdf: p }, l((v) => v + 1);
  }, []), [d, f] = N(null), h = _((p) => f(p), []), b = _(() => f(null), []);
  D(() => f(null), [e.viewStateKey]);
  const w = j(() => {
    const p = (S, v) => {
      const y = i.current[S];
      return y && y.url === v ? y.pdf : null;
    };
    return { source: p("source", t.sourceUrl), translated: p("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: a, onPdfOutline: s, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: h, closeZoom: b, zoomDocuments: w };
}
const Yu = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], Ys = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], uR = (e) => {
  var t;
  return ((t = Yu.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, dR = (e) => {
  var t;
  return ((t = Ys.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, zx = gs.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ L(Me, { children: [
    /* @__PURE__ */ m("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), oc = Yu.map(({ key: e, label: t }) => ({ value: e, label: t })), sc = Ys.map(({ key: e, label: t }) => ({ value: e, label: t }));
function Hx({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
  const [s, a] = N(!1), i = A(null);
  return D(() => {
    if (!s) return;
    const c = (u) => {
      var d;
      u.target instanceof Node && ((d = i.current) != null && d.contains(u.target)) || a(!1);
    }, l = (u) => {
      u.key === "Escape" && (u.preventDefault(), u.stopImmediatePropagation(), a(!1));
    };
    return document.addEventListener("pointerdown", c, !0), window.addEventListener("keydown", l, !0), () => {
      document.removeEventListener("pointerdown", c, !0), window.removeEventListener("keydown", l, !0);
    };
  }, [s]), /* @__PURE__ */ L("div", { ref: i, className: "reader-book-paper", children: [
    /* @__PURE__ */ m(X, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": s, "aria-pressed": s, onClick: () => a((c) => !c), children: /* @__PURE__ */ m(uf, { ...ke, "aria-hidden": !0 }) }),
    s ? /* @__PURE__ */ L("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ m(Xr, { label: "纸", value: e, options: zx, columns: gs.length, onChange: t }),
      /* @__PURE__ */ L("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ m(Xr, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: oc, columns: oc.length, onChange: (c) => o({ window: c }) }),
        /* @__PURE__ */ m(Xr, { label: "灯", value: r ? n.lamp : "", options: sc, columns: sc.length, onChange: (c) => o({ lamp: c }) })
      ] })
    ] }) : null
  ] });
}
function Ju() {
  const e = Br();
  return j(() => {
    var n, r, o, s;
    const t = e.flatMap(({ contribution: a }) => a.book ?? []);
    return {
      ink: ((n = t.find((a) => a.ink)) == null ? void 0 : n.ink) ?? null,
      marker: ((r = t.find((a) => a.marker)) == null ? void 0 : r.marker) ?? null,
      notes: ((o = t.find((a) => a.notes)) == null ? void 0 : o.notes) ?? null,
      words: ((s = t.find((a) => a.words)) == null ? void 0 : s.words) ?? (() => null),
      paint: (a, i) => t.flatMap((c) => {
        var l;
        return [...((l = c.paint) == null ? void 0 : l.call(c, a, i)) ?? []];
      })
    };
  }, [e]);
}
const Ux = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function jx({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: s, light: a, onLight: i, paper: c, onPaper: l, shut: u, onShut: d }) {
  const { ink: f, notes: h } = Ju();
  return f ? /* @__PURE__ */ L("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ m(Ql, { ink: f, titles: Ux }),
    t || !h ? null : /* @__PURE__ */ m(X, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => s(!o), children: /* @__PURE__ */ m(Sc, { ...ke, "aria-hidden": !0 }) }),
    /* @__PURE__ */ m(X, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ m(Tc, { ...ke, "aria-hidden": !0 }) }),
    /* @__PURE__ */ m(X, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ m(df, { ...ke, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ m(X, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ m(ff, { ...ke, "aria-hidden": !0 }) }),
    /* @__PURE__ */ m(Hx, { paper: c, onPaper: l, light: a, lit: n, onLight: i }),
    /* @__PURE__ */ m(X, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ m(hf, { ...ke, "aria-hidden": !0 }) })
  ] }) : null;
}
const Wx = 120, ac = 12, qx = [
  ".reader-workspace-start",
  ".reader-workspace-tabs",
  ".reader-side-rail",
  ".reader-book-tray",
  ".reader-bottombar",
  ".reader-bottombar-start",
  ".reader-bottombar-center",
  ".reader-bottombar-end"
].join(", ");
function lr(e, t, n) {
  let r = 0;
  for (let o = 0; o < e.length; o++) {
    const [s, a] = e[o], [i, c] = e[(o + 1) % e.length], l = Math.sign((i - s) * (n - a) - (c - a) * (t - s));
    if (l && r && l !== r) return !1;
    r || (r = l);
  }
  return r !== 0;
}
function Kx(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > ac && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > ac) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, s = e.top + (e.bottom - e.top) * r / 8;
    if (lr(t, o, e.top) || lr(t, o, e.bottom) || lr(t, e.left, s) || lr(t, e.right, s)) return !0;
  }
  return !1;
}
function Vx(e, t, n) {
  const r = () => e.querySelectorAll(qx);
  let o;
  const s = () => {
    o = void 0;
    const a = n();
    if (!a) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, Kx(f, a.book, a.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(s, Wx));
    },
    stop: () => {
      clearTimeout(o);
      for (const a of r()) a.removeAttribute("data-over");
    }
  };
}
const Xx = 5, go = [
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
function Yx({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: s, sheet: a, onSheet: i, onFrame: c }) {
  const l = A(null), u = A(null), d = a ? "pad" : Wr(t);
  D(() => {
    const g = () => {
      var x, T;
      const k = new Map((((x = e.current) == null ? void 0 : x.desk.spots()) ?? []).map((I) => [I.key, I]));
      for (const I of ((T = l.current) == null ? void 0 : T.querySelectorAll("[data-desk]")) ?? []) {
        const P = k.get(I.dataset.desk ?? "");
        if (I.hidden = !P, !P) continue;
        const M = `translate(${(P.x - P.w / 2).toFixed(1)}px, ${(P.y - P.h / 2).toFixed(1)}px) rotate(${P.turn.toFixed(3)}rad)`;
        I.style.transform !== M && Object.assign(I.style, { transform: M, width: `${P.w.toFixed(1)}px`, height: `${P.h.toFixed(1)}px` });
      }
    };
    return g(), c(g);
  }, [c, e, s]), D(() => {
    var g;
    return (g = e.current) == null ? void 0 : g.desk.lay(s);
  }, [e, s]), D(() => {
    var g, k;
    (g = e.current) == null || g.desk.hold(d), (t == null ? void 0 : t.tool) === "pen" && d !== t.color && ((k = e.current) != null && k.desk.on) && t.setColor("danger");
  }, [e, d, t]), D(() => {
    const g = () => {
      var M;
      const x = l.current;
      if (!x) return;
      const [T, I, P] = jo("var(--bg)", x);
      (M = e.current) == null || M.desk.dress(Object.fromEntries(jr.map((E) => [E, jo(`var(--${E})`, x)])), T + I + P < 300);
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
      i(!a);
      return;
    }
    i(!1), t && Gl(t, g === "cup" ? null : g);
  }, h = (g) => {
    const k = l.current.getBoundingClientRect();
    return [g.clientX - k.left, g.clientY - k.top];
  }, b = (g) => (k) => {
    var M;
    const x = (M = e.current) == null ? void 0 : M.desk;
    if (k.button > 0 || !x) return;
    k.currentTarget.setPointerCapture(k.pointerId);
    const [T, I] = h(k), P = x.footOf(g);
    u.current = { thing: g, x: T, y: I, dx: P[0] - T, dy: P[1] - I, moved: !1 };
  }, w = (g) => {
    var I, P, M;
    const k = u.current, [x, T] = h(g);
    if (!k || !g.buttons) {
      const E = v(g.currentTarget.dataset.desk ?? "", [x, T]);
      g.currentTarget.title = y(E), (I = e.current) == null || I.desk.hover(E);
      return;
    }
    !k.moved && Math.hypot(x - k.x, T - k.y) < Xx || (k.moved = !0, (P = l.current) == null || P.setAttribute("data-dragging", "true"), (M = e.current) == null || M.desk.drag(k.thing, x + k.dx, T + k.dy));
  }, p = () => {
    var g, k, x;
    (g = l.current) == null || g.removeAttribute("data-dragging"), (k = u.current) != null && k.moved && ((x = e.current) == null || x.desk.settle(u.current.thing));
  }, S = (g) => () => {
    const k = u.current;
    u.current = null, k != null && k.moved || f(k ? v(g, [k.x, k.y]) : g);
  }, v = (g, [k, x]) => {
    var T, I;
    return ((T = go.find((P) => P.key === g)) == null ? void 0 : T.thing) === "cup" ? ((I = e.current) == null ? void 0 : I.desk.penAt(k, x)) ?? g : g;
  }, y = (g) => {
    var k;
    return g === "lamp" || g === "shade" ? `${n ? ic[r][1] : ic[r][0]}（按住能挪）` : d && (g === d || g === "cup") ? "放回去（Esc）" : ((k = go.find((x) => x.key === g)) == null ? void 0 : k.title) ?? "";
  };
  return /* @__PURE__ */ m("div", { ref: l, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: go.filter(({ thing: g }) => g === "pad" ? s : t || g === "lamp").map(({ key: g, thing: k, label: x }) => {
    var I;
    const T = k === "lamp";
    return /* @__PURE__ */ m(
      X,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": g,
        "aria-label": g === "lamp" ? (I = Ys.find((P) => P.key === r)) == null ? void 0 : I.label : x || void 0,
        "aria-hidden": x ? void 0 : !0,
        tabIndex: x ? void 0 : -1,
        "aria-pressed": T ? n : g === "cup" ? void 0 : d === g,
        title: y(g),
        onPointerDown: b(k),
        onPointerMove: w,
        onPointerUp: p,
        onPointerCancel: p,
        onPointerLeave: () => {
          var P;
          return (P = e.current) == null ? void 0 : P.desk.hover(null);
        },
        onClick: S(g)
      },
      g
    );
  }) });
}
function Jx({ stage: e, onFrame: t }) {
  var u;
  const n = (u = Ge()) == null ? void 0 : u.regions, [r, o] = N(null);
  if (D(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [s, a, i, c] = r.line, l = Bu(n, r.page);
  return /* @__PURE__ */ L("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ m("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - s, c - a), transform: `translate(${s}px, ${a}px) rotate(${Math.atan2(s - i, c - a)}rad)` } }),
    /* @__PURE__ */ L("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ m("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      l ? /* @__PURE__ */ m("span", { children: l }) : null
    ] })
  ] });
}
function Gx({ stage: e, bookmarks: t, onFrame: n }) {
  const r = A(null), o = t.map(({ page: a }) => a).join();
  D(() => {
    var a;
    (a = e.current) == null || a.setFlags(o ? o.split(",").map(Number) : []);
  }, [e, o]), D(() => {
    const a = () => {
      var i, c;
      for (const l of ((i = r.current) == null ? void 0 : i.querySelectorAll("[data-flag]")) ?? []) {
        const u = (c = e.current) == null ? void 0 : c.flagBox(l.dataset.flag);
        if (l.hidden = !u, !u) continue;
        const d = `translate(${(u.l - 3).toFixed(1)}px, ${(u.t - 3).toFixed(1)}px)`;
        l.style.transform !== d && Object.assign(l.style, { transform: d, width: `${(u.r - u.l + 6).toFixed(1)}px`, height: `${Math.max(0, u.b - u.t + 3).toFixed(1)}px` });
      }
    };
    return a(), n(a);
  }, [e, n, o]);
  const s = (a) => () => {
    var i;
    return (i = e.current) == null ? void 0 : i.raiseFlag(a);
  };
  return /* @__PURE__ */ m("div", { ref: r, className: "reader-book-desk", role: "group", "aria-label": "书签", children: t.map(({ page: a, label: i }) => {
    const c = `b${a}`, l = `第 ${a} 页${i ? ` · ${i}` : ""}`;
    return /* @__PURE__ */ m(
      X,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-flag": c,
        "aria-label": `书签：${l}`,
        title: l,
        onPointerEnter: s(c),
        onPointerLeave: s(null),
        onFocus: s(c),
        onBlur: s(null),
        onClick: () => {
          var u;
          return (u = e.current) == null ? void 0 : u.openAt(a);
        }
      },
      c
    );
  }) });
}
const je = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, ur = 0.03, Zx = 5e-3, yo = { wide: 0.03, high: 0.034 }, Gu = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', Js = (e) => !e.source && !e.anchor.selectedText, Qx = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function Zu(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const eM = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function Qu(e, t, n = (je.wide - 2 * je.pad) / je.font, r = je.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(eM) ?? []) {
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
  const s = o.slice(0, r);
  let a = [...s[r - 1]];
  for (; a.length && t(`${a.join("")}…`) > n; ) a = a.slice(0, -1);
  return s[r - 1] = `${a.join("")}…`, s;
}
const Bn = (e, t, n) => Math.min(Math.max(e, t), Math.max(t, n));
function ed(e, t, n) {
  const r = (2 * je.pad + Math.max(je.minLines, t) * je.font * je.line) / n, o = e ?? { x: 1 - je.wide / 2 - 0.02, y: 0.04 };
  return { x: Bn(o.x - je.wide / 2, 0, 1 - je.wide), y: Bn(o.y, 0, 1 - r), w: je.wide, h: r };
}
function td(e, t, n) {
  const r = yo.high / t;
  return { x: n ? 1 - yo.wide : 0, y: Bn(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: yo.wide, h: r };
}
function tM({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: s = null, moved: a = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (a == null ? void 0 : a.id) === u.id;
    if (u.id === s || (d ? a.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!Js(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: td(u.anchor.point, n, r), ...f });
      continue;
    }
    const h = Qu(Zu(u.body), o), b = ed(d ? a : u.anchor.point, h.length, n), w = c(u.id), p = w > 0 ? { up: w, box: { ...b, h: Math.max(Zx / n, b.h * Math.cos(w * Math.PI / 2)) } } : { box: b, corner: { x: b.x + b.w - ur, y: b.y + b.h - ur / n, w: ur, h: ur / n } };
    l.push({ id: u.id, kind: "sheet", lines: h, ...p, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function nM(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: s }) => {
    const a = r === "tab" || s ? 0.012 : 0;
    return t >= o.x - a && t <= o.x + o.w + a && n >= o.y - a && n <= o.y + o.h + a;
  }) ?? null;
}
function rM({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function oM(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: Bn(e.x, 0, 1), y: Bn(e.y, 0, 1) },
    selectedText: ""
  };
}
let dr;
const fr = /* @__PURE__ */ new Map();
function nd(e) {
  const t = fr.get(e);
  if (t !== void 0) return t;
  if (dr ?? (dr = document.createElement("canvas").getContext("2d")), !dr) return [...e].length;
  dr.font = `100px ${Gu}`;
  const n = dr.measureText(e).width / 100;
  return fr.size > 5e3 && fr.clear(), fr.set(e, n), n;
}
const cc = 900;
class sM {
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
    for (const [o, s] of this.pages)
      t.includes(o) || (s.slot.remove(), this.pages.delete(o));
    for (const o of t) {
      if (this.pages.has(o)) continue;
      const s = await this.lay(o);
      if (r !== this.serial) return;
      this.pages.set(o, s);
      const a = [...this.pages.values()].find((i) => i.page > o);
      this.host.insertBefore(s.slot, (a == null ? void 0 : a.slot) ?? null), s.slot.style.left = `${o % 2 * (cc + 40)}px`, s.pieces = iM(s.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = cc / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), s = document.createElement("div");
    s.className = "reader-book-flat-page", s.setAttribute(_e, `${t}`), s.setAttribute(Le, this.pane), s.style.width = `${o.width}px`, s.style.height = `${o.height}px`;
    const a = document.createElement("div");
    a.className = "textLayer", a.style.setProperty("--scale-factor", `${r}`), s.append(a);
    const i = await n.getTextContent();
    return await new Nn.TextLayer({ textContentSource: i, container: a, viewport: o }).render(), { page: t, slot: s, width: o.width, height: o.height, pieces: [] };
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
    const s = n * o.width, a = r * o.height;
    return o.pieces.some((i) => {
      const c = i.bottom - i.top;
      return s >= i.left - c && s <= i.right + c && a >= i.top - 0.6 * c && a <= i.bottom + 0.6 * c;
    });
  }
  /** 这一处压着 pattern 认的词。 */
  onWord(t, n, r, o) {
    const s = this.pages.get(t);
    if (!s || !o) return !1;
    const { left: a, top: i } = s.slot.getBoundingClientRect();
    return !!uu(s.slot, o, a + n * s.width, i + r * s.height);
  }
  /** 离这一处最近的字缝。同一行里先认近的那一段（双栏时不跳到另一栏），没有同一行的再认上下最近的。 */
  caretAt(t, n, r) {
    const o = this.pages.get(t);
    if (!(o != null && o.pieces.length)) return null;
    const s = n * o.width, a = r * o.height;
    let i = null, c = 1 / 0;
    for (const l of o.pieces) {
      const u = Math.max(0, l.left - s, s - l.right), d = Math.max(0, l.top - a, a - l.bottom), f = d === 0 && u < o.width / 4 ? u / 100 : u + 3 * d;
      f < c && ([i, c] = [l, f]);
    }
    return i ? { node: i.node, offset: cM(i.node, o.slot.getBoundingClientRect().left + s) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [s, a] = aM(o.node.data, o.offset);
    return { start: { node: o.node, offset: s }, end: { node: o.node, offset: a } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function aM(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: s, isWordLike: a } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < s + o.length) return a === !1 && !o.trim() ? [s, s] : [s, s + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function lc(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function iM(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const s = o.parentElement.getBoundingClientRect();
    s.width < 0.5 || n.push({ node: o, left: s.left - t.left, top: s.top - t.top, right: s.right - t.left, bottom: s.bottom - t.top });
  }
  return n;
}
function cM(e, t) {
  var c;
  const n = document.createRange(), r = (l) => (n.setStart(e, 0), n.setEnd(e, l), n.getBoundingClientRect().right);
  let o = 0, s = e.length;
  for (; s - o > 1; ) {
    const l = o + s >> 1;
    r(l) <= t ? o = l : s = l;
  }
  const a = o ? r(o) : ((c = e.parentElement) == null ? void 0 : c.getBoundingClientRect().left) ?? 0, i = t > (a + r(s)) / 2 ? s : o;
  return /[\uDC00-\uDFFF]/.test(e.data[i] ?? "") ? i + 1 : i;
}
const lM = 420, bo = 3, wo = 9, rd = 5, uM = 16, dM = 28, fM = 34, uc = (e) => e.pointerType === "mouse" ? rd : uM;
class hM {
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
      const f = this.doing.kind === "maybe" || this.doing.kind === "edge" ? this.doing.down : null, h = this.doing.kind === "draw";
      if (!f && !h || (this.drop(), h)) return;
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
    const s = (n == null ? void 0 : n.tool) ?? null, a = t.pointerId, i = !!(s || o != null && o.sheet);
    if (i && this.stage.flying) {
      this.doing = { kind: "idle", id: a };
      return;
    }
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], uc(t))) {
      Qt(), this.doing = { kind: "edge", id: a, down: t };
      return;
    }
    const c = this.stage.inTheAir && !i || this.stage.pointers.size ? null : this.stage.spotAt(t.clientX, t.clientY);
    if (c && (o != null && o.sheet)) {
      Qt(), this.doing = { kind: "stick", id: a };
      return;
    }
    const l = c && !s ? o == null ? void 0 : o.at(c) : null;
    if (c && l) {
      Qt(), this.doing = { kind: "note", id: a, note: l, flip: !!l.up || rM(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
      return;
    }
    if (c && s && n) {
      if (Qt(), s === "eraser") {
        this.doing = { kind: "erase", id: a, strokes: [], highlights: [] }, this.erase(c);
        return;
      }
      if (s === "highlighter" && r && this.text.onText(c.page, c.x, c.y)) {
        const f = this.text.wordAt(c.page, c.x, c.y);
        if (f) {
          this.doing = { kind: "select", id: a, page: c.page, from: f, words: !0, mark: !0 }, vo(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: a, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: s, color: s === "highlighter" ? "gold" : n.color, width: Wo[s], points: [[c.x, c.y]] } }, this.changed();
      return;
    }
    if (!s) {
      const f = t.pointerType !== "mouse" ? this.gripAt(t.clientX, t.clientY) : null;
      if (f) {
        this.doing = { kind: "select", id: a, ...f, words: !1, mark: !1 };
        return;
      }
    }
    const u = Qt(), d = c && !s && this.text.onText(c.page, c.x, c.y) ? this.text.caretAt(c.page, c.x, c.y) : null;
    if (c && d) {
      const f = { kind: "maybe", id: a, down: t, page: c.page, from: d, quiet: u };
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), lM)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > bo && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? bo : wo)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "edge") {
      if (this.stage.pointEdge([t.clientX, t.clientY], uc(t), dM) || !this.stage.hitPage(t.clientX, t.clientY)) return;
      this.doing = null, this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    if (n.kind === "stick" || n.kind === "idle" || n.kind === "cover") return;
    if (n.kind === "note") {
      const s = t.pointerType === "mouse" ? bo : wo;
      if (n.note.kind !== "sheet" || !n.moved && Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) <= s) return;
      const a = this.stage.spotAt(t.clientX, t.clientY);
      if (!a) return;
      n.moved = !0, (o = this.tools().notes) == null || o.drag({ id: n.note.id, page: a.page, x: a.x - n.grab[0], y: a.y - n.grab[1] });
      return;
    }
    const r = this.stage.spotAt(t.clientX, t.clientY, n.kind === "draw" ? n.page : null);
    if (r) {
      if (n.kind === "erase") return this.erase(r);
      if (this.live) {
        const { stroke: s } = this.live;
        s.points = nu(s.points, dc(r.x), dc(r.y)), this.changed();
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
      const o = this.stage.spotAt(t.clientX, t.clientY), { marker: s, pane: a } = this.tools();
      if (r || n.quiet || o && (s != null && s.at(o.page, a, o.x, o.y) || this.onWord(o))) return;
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
      !r && o <= wo && this.stage.onCover(t.clientX, t.clientY) && this.stage.unshut(), this.dragged = !0;
      return;
    }
    if (n.kind === "stick" || n.kind === "note" || n.kind === "idle") {
      this.dragged = !0;
      const { notes: o } = this.tools();
      n.kind === "note" && n.moved ? r ? o == null || o.drag(null) : o == null || o.drop() : n.kind === "note" && !r && (o == null || o[n.flip ? "flip" : "open"](n.note.id));
      const s = n.kind === "stick" && !r ? this.stage.spotAt(t.clientX, t.clientY) : null;
      s && (o == null || o.stick(s));
      return;
    }
    if (n.kind === "select") {
      const { marker: o } = this.tools();
      n.mark && !r && o ? this.mark(o) : (n.mark || r) && Qt();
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
    if (n.pointEdge([t.clientX, t.clientY], rd)) {
      n.hover.target = 0, r.cursor = "pointer";
      return;
    }
    const { ink: o, marker: s, pane: a, notes: i } = this.tools(), c = !!(o != null && o.tool || i != null && i.sheet);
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
    !l || !this.text.onText(l.page, l.x, l.y) || (n.hover.target = 0, r.cursor = s != null && s.at(l.page, a, l.x, l.y) || this.onWord(l) ? "pointer" : "text");
  }
  /** 点了有反应的词：不翻页。 */
  onWord({ page: t, x: n, y: r }) {
    const { words: o, pane: s } = this.tools();
    return this.text.onWord(t, n, r, o == null ? void 0 : o(t, s));
  }
  /** 手指按住不动：选上那个词。 */
  hold(t) {
    var r;
    if (((r = this.doing) == null ? void 0 : r.kind) !== "maybe") return;
    const n = this.text.wordAt(t.page, t.x, t.y);
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, vo(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), s = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!s) return;
    const a = lc(s.start, n.from.start) ? s.start : n.from.start, i = lc(n.from.end, s.end) ? s.end : n.from.end;
    vo(a, i);
  }
  /** 按在选区的把手上：另一头不动。 */
  gripAt(t, n) {
    var i, c;
    const r = (i = globalThis.getSelection) == null ? void 0 : i.call(globalThis);
    if (!(r != null && r.rangeCount) || r.isCollapsed) return null;
    const o = r.getRangeAt(0);
    if (o.startContainer.nodeType !== 3 || o.endContainer.nodeType !== 3) return null;
    const s = { node: o.startContainer, offset: o.startOffset }, a = { node: o.endContainer, offset: o.endOffset };
    for (const [l, u] of [[a, s], [s, a]]) {
      const d = (c = l.node.parentElement) == null ? void 0 : c.closest(".reader-book-flat-page"), f = d && this.text.pageOfSlot(d);
      if (!f) return null;
      const h = l.node.parentElement.getBoundingClientRect(), b = f.slot.getBoundingClientRect(), w = document.createRange();
      w.setStart(l.node, l.offset), w.collapse(!0);
      const p = w.getBoundingClientRect().left || h.right, S = this.stage.pointOf(f.page, (p - b.left) / f.width, ((l === s ? h.top : h.bottom) - b.top) / f.height);
      if (S && Math.hypot(S[0] - t, S[1] - n) < fM) return { page: f.page, from: { start: u, end: u } };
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
    const s = { ...n.stroke, page: n.page }, a = r.add(s);
    o.push({ undo: () => {
      var i;
      return (i = this.tools().ink) == null ? void 0 : i.erase([a]);
    }, redo: () => {
      var i;
      return (i = this.tools().ink) == null ? void 0 : i.restore([{ ...s, id: a }]);
    } });
  }
  erase(t) {
    var c;
    const { ink: n, marker: r, pane: o } = this.tools();
    if (((c = this.doing) == null ? void 0 : c.kind) !== "erase" || !n) return;
    const s = this.text.slotOf(t.page), a = tu(n.strokes, t.page, o, t.x, t.y, s ? s.height / s.width : 1.414);
    if (a.length) {
      const l = new Set(this.doing.strokes.map(({ id: u }) => u));
      this.doing.strokes.push(...n.strokes.filter(({ id: u }) => a.includes(u) && !l.has(u))), n.erase(a);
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
        (o = this.tools().ink) == null || o.restore(t), r = (await Promise.all(r.map((s) => {
          var a;
          return (a = this.tools().marker) == null ? void 0 : a.restore(s);
        }))).flatMap((s) => s ?? []);
      },
      redo: async () => {
        var o;
        (o = this.tools().ink) == null || o.erase(t.map(({ id: s }) => s)), await Promise.all(r.map((s) => {
          var a;
          return (a = this.tools().marker) == null ? void 0 : a.remove(s);
        }));
      }
    });
  }
}
const dc = (e) => Math.min(1, Math.max(0, e));
function vo(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function Qt() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const mM = 206, an = 10, od = 60;
function pM({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: s } = t, { open: a, draft: i, error: c, setError: l } = s;
  D(() => {
    if (!c || a) return;
    const h = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(h);
  }, [c, a, l]);
  const u = a ? s.notes.find((h) => h.id === a.id) ?? null : null, d = (a == null ? void 0 : a.id) === Pt ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!a || !d) return c ? /* @__PURE__ */ m("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return a.editing ? /* @__PURE__ */ m(yM, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, a.id) : u ? /* @__PURE__ */ m(gM, { ...f, sheet: Js(u), children: /* @__PURE__ */ m($o, { note: u, anchor: d, editing: !1, notes: s, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function sd(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const s = r ? ed(t.point, n, o) : td(t.point, o, e.onRightHand(t.page)), a = e.pointOf(t.page, s.x, s.y), i = e.pointOf(t.page, s.x + s.w, s.y);
  return a && i ? { x: a[0], y: a[1], w: Math.hypot(i[0] - a[0], i[1] - a[1]) } : null;
}
const Rr = (e, t, n) => Math.max(t, Math.min(e, n));
function gM({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const s = A(null);
  return Ie(() => {
    const a = () => {
      const l = s.current, u = sd(e.current, t, je.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const h = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${Rr(h, an, d.clientWidth - l.offsetWidth - an)}px`, l.style.top = `${Rr(u.y, an, d.clientHeight - l.offsetHeight - od)}px`;
    };
    a();
    const i = new ResizeObserver(a);
    s.current && i.observe(s.current);
    const c = n(a);
    return () => {
      i.disconnect(), c();
    };
  }, [e, t, n, r]), /* @__PURE__ */ m("div", { ref: s, className: "reader-book-note", children: o });
}
function yM({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: s, shown: a }) {
  const { state: i } = o, c = A(null), l = A(null), [u, d] = N((r == null ? void 0 : r.body) ?? ""), f = A(!1), h = A(!1), b = A(r);
  b.current = r;
  const w = A({ text: u, state: i, shown: a });
  w.current = { text: u, state: i, shown: a };
  const p = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: y, state: g } = w.current, k = y.trim();
    try {
      if (!r && k) {
        let { id: x } = await g.create(t, k);
        s.push({ undo: () => g.drop(x), redo: async () => {
          ({ id: x } = await g.create(t, k));
        } });
      } else r && !k ? await g.remove(r.id) : r && k !== r.body && await g.updateBody(r.id, k);
      h.current || g.close();
    } catch {
      f.current = !1;
    }
  }, S = A(p);
  S.current = p;
  const v = A(!1);
  return D(() => {
    a ? v.current = !0 : v.current && S.current();
  }, [a]), D(() => (h.current = !1, () => {
    var y;
    h.current = !0, w.current.text.trim() !== (((y = b.current) == null ? void 0 : y.body) ?? "") && S.current();
  }), []), Ie(() => {
    const y = l.current;
    y && (y.style.height = "0", y.style.height = `${y.scrollHeight}px`);
  }, [u]), Ie(() => {
    const y = Qu(Zu((r == null ? void 0 : r.body) ?? ""), nd).length;
    let g = !0;
    const k = () => {
      var $, F, O;
      const I = c.current, P = I == null ? void 0 : I.parentElement, M = sd(e.current, t, y, !0);
      if (!I || !P || (I.style.visibility = M ? "" : "hidden", !M)) return;
      const E = Math.max(M.w, mM);
      if (I.style.width = `${E}px`, I.style.fontSize = `${E / je.wide * je.font}px`, I.style.left = `${Rr(M.x + (M.w - E) / 2, an, P.clientWidth - E - an)}px`, I.style.top = `${Rr(M.y, an, P.clientHeight - I.offsetHeight - od)}px`, !g) return;
      g = !1, I.style.setProperty("--from", `${M.w / E}`), ($ = l.current) == null || $.focus({ preventScroll: !0 });
      const R = ((F = l.current) == null ? void 0 : F.value.length) ?? 0;
      (O = l.current) == null || O.setSelectionRange(R, R);
    };
    k();
    const x = new ResizeObserver(k);
    c.current && x.observe(c.current);
    const T = n(k);
    return () => {
      x.disconnect(), T();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ L(
    "div",
    {
      ref: c,
      className: "reader-book-sticky",
      style: { fontFamily: Gu },
      role: "dialog",
      "aria-label": r ? "便签" : "新便签",
      onPointerDown: (y) => y.stopPropagation(),
      onMouseDown: (y) => {
        y.target === y.currentTarget && y.preventDefault();
      },
      onContextMenu: (y) => y.stopPropagation(),
      onWheel: (y) => y.stopPropagation(),
      children: [
        /* @__PURE__ */ m(
          Un,
          {
            ref: l,
            rows: je.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (y) => d(y.target.value),
            onBlur: (y) => {
              var g;
              (g = c.current) != null && g.contains(y.relatedTarget) || p();
            },
            onKeyDown: (y) => {
              y.key !== "Escape" && !(y.key === "Enter" && (y.metaKey || y.ctrlKey)) || (y.preventDefault(), y.stopPropagation(), p());
            }
          }
        ),
        r ? /* @__PURE__ */ m(X, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (y) => y.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ m(Ar, { ...us, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ m("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const ad = "retainpdf.reader.notes-up.v1", bM = 260;
function wM() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(ad)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function vM(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(ad, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function kM(e) {
  var p, S;
  const t = A(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, s = A(null), [a] = N(wM), i = A(/* @__PURE__ */ new Map()), c = _((v, y) => {
    if ((a.get(v) ?? 0) === y) return;
    cancelAnimationFrame(i.current.get(v) ?? 0);
    const g = a.get(v) ?? 0, k = performance.now(), x = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : bM, T = () => {
      const I = x ? Math.min(1, (performance.now() - k) / x) : 1, P = g + (y - g) * I * I * (3 - 2 * I);
      P > 0 ? a.set(v, P) : a.delete(v), I < 1 ? i.current.set(v, requestAnimationFrame(T)) : (i.current.delete(v), vM([...a.keys()])), t.current.refresh();
    };
    T();
  }, [a]);
  D(() => () => {
    for (const v of i.current.values()) cancelAnimationFrame(v);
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
    const v = (y) => {
      y.key !== "Escape" || Cn(y.target) || (y.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", v, !0), () => window.removeEventListener("keydown", v, !0);
  }, [r, o]);
  const f = !!((S = e.notes) != null && S.state.open && !e.notes.state.open.editing);
  D(() => {
    var y;
    if (!f) return;
    if (r) {
      (y = t.current.notes) == null || y.state.close();
      return;
    }
    const v = (g) => {
      var k;
      g.key !== "Escape" || g.defaultPrevented || Cn(g.target) || (g.preventDefault(), g.stopImmediatePropagation(), (k = t.current.notes) == null || k.state.close());
    };
    return window.addEventListener("keydown", v, !0), () => window.removeEventListener("keydown", v, !0);
  }, [f, r]);
  const h = _((v, y = () => !1) => {
    var I;
    const { notes: g, stage: k } = t.current, x = (I = k.current) == null ? void 0 : I.aspectOf(v);
    if (!g || !x) return [];
    const { open: T } = g.state;
    return tM({
      notes: g.state.notes,
      page: v,
      aspect: x,
      right: k.current.onRightHand(v),
      measure: nd,
      hidden: T != null && T.editing ? T.id : null,
      moved: s.current,
      up: (P) => a.get(P) ?? 0,
      pointed: g.pointed && y(g.pointed.serial) ? g.pointed : null
    });
  }, [a]), b = j(() => ({
    at: (v) => nM(h(v.page), v.x, v.y),
    leave: () => {
      var y, g, k;
      const v = (y = t.current.notes) == null ? void 0 : y.state;
      return v != null && v.open ? (v.open.editing ? (k = (g = document.activeElement) == null ? void 0 : g.blur) == null || k.call(g) : v.close(), !0) : !1;
    },
    open: (v) => {
      var k;
      const y = (k = t.current.notes) == null ? void 0 : k.state, g = y == null ? void 0 : y.notes.find((x) => x.id === v);
      g && y.setOpen({ id: v, editing: Js(g) && !Qx(g.body) });
    },
    flip: (v) => c(v, a.get(v) ? 0 : 1),
    stick: (v) => {
      const { notes: y, pane: g, setSheet: k } = t.current;
      k(!1), y == null || y.state.startDraft(oM(v, g, y.versionId));
    },
    drag: (v) => {
      s.current = v, t.current.refresh();
    },
    drop: () => {
      var P, M;
      const v = s.current, { notes: y, history: g } = t.current, k = v && ((P = y == null ? void 0 : y.state.notes.find((E) => E.id === v.id)) == null ? void 0 : P.anchor), x = v && ((M = h(v.page).find((E) => E.id === v.id)) == null ? void 0 : M.box);
      if (s.current = null, !v || !k || !x) {
        t.current.refresh();
        return;
      }
      const T = { ...k, page: v.page, itemId: null, point: { x: x.x + x.w / 2, y: x.y } }, I = (E) => {
        var R;
        return (R = t.current.notes) == null ? void 0 : R.state.move(v.id, E);
      };
      I(T), g.push({ undo: () => I(k), redo: () => I(T) });
    }
  }), [h, c, a]), w = _(() => t.current.notes ? { ...b, sheet: t.current.sheet } : null, [b]);
  return { on: h, forHand: w };
}
const fc = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), hc = 1600;
function ko(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function SM(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, s) => s + 1), r = await Promise.all(n.map(async (o) => {
    const { width: s, height: a } = (await e.getPage(o)).getViewport({ scale: 1 });
    return s / a;
  }));
  return r.sort((o, s) => o - s)[Math.floor(r.length / 2)];
}
function TM({ book: e }) {
  var Se, U;
  const t = ((Se = Dr()) == null ? void 0 : Se.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: s, lit: a, sheet: i, setSheet: c, toggleLamp: l, lamp: u, onDesk: d, onLight: f, onPage: h, onZoom: b, page: w, pageTo: p, paper: S, title: v, shut: y, onShut: g } = e, { bookmarks: k } = Kr(e.scope), x = A(null), T = A(null), I = A(null), P = A(null), M = Ju(), E = A({ tools: M, history: s, pane: r });
  E.current = { tools: M, history: s, pane: r };
  const R = A(/* @__PURE__ */ new Set()), $ = _((z) => (R.current.add(z), () => {
    R.current.delete(z);
  }), []), F = A({ serial: 0, over: 0 }), O = A(null), H = A(null), G = A(e.page);
  G.current = e.page;
  const V = A(S);
  V.current = S;
  const Z = A(v);
  Z.current = v;
  const [ee, oe] = N("loading"), Q = _((z) => (z !== F.current.serial && (F.current = { serial: z, over: performance.now() + hc }, setTimeout(() => ve.current(), hc + 20)), performance.now() < F.current.over), []), ve = A(() => {
  }), { on: be, forHand: fe } = kM({ notes: M.notes, ink: M.ink, pane: r, history: s, sheet: i, setSheet: c, stage: H, refresh: () => ve.current() }), se = _(() => {
    var W;
    const z = H.current, C = O.current;
    if (!z || !C) return;
    const K = P.current, ce = T.current, ue = ((W = globalThis.getSelection) == null ? void 0 : W.call(globalThis)) ?? null, ae = !!(ce && (ue != null && ue.rangeCount) && !ue.isCollapsed && ce.contains(ue.getRangeAt(0).startContainer)) ? Ur(ue) : [], re = K != null && K.marking ? "mark" : "pick";
    z.setMarks((te) => {
      var Ee, Fe;
      const le = be(te, Q), de = E.current.tools.paint(te, E.current.pane).map((xe) => xe.kind === "highlight" && xe.pointed && !Q(xe.pointed) ? { ...xe, pointed: void 0 } : xe);
      ((Ee = K == null ? void 0 : K.live) == null ? void 0 : Ee.page) === te && de.push({ kind: "stroke", id: `live-${K.live.stroke.points.length}`, ...K.live.stroke });
      const ie = (Fe = ae.find((xe) => xe.page === te)) == null ? void 0 : Fe.rects;
      if (!de.length && !ie && !le.length) return null;
      const we = !!(K != null && K.touch && !K.marking && ae.length === 1), Ne = JSON.stringify([
        de.map((xe) => xe.kind === "highlight" ? [xe.id, xe.pointed ?? 0, xe.rects.length] : [xe.id, xe.color, xe.points.length]),
        (ie == null ? void 0 : ie.map((xe) => [xe.x, xe.y, xe.w, xe.h].map((Ze) => +Ze.toFixed(5)))) ?? null,
        re,
        we,
        le
      ]);
      return { paints: de, notes: le, selection: ie ? { rects: ie, tone: re, ends: we } : null, key: Ne };
    }, (te) => Yl(`var(--${te})`, C));
  }, [be, Q]);
  ve.current = se, D(() => {
    const z = O.current;
    if (!z || !n || t < 1) return;
    let C = null, K = !1;
    oe("loading");
    const ce = fc(z.clientWidth), ue = new ResizeObserver(() => {
      Object.assign(ce, fc(z.clientWidth)), C == null || C.resize();
    }), J = Vx(x.current.parentElement, z, () => C && {
      book: C.outline(),
      things: C.desk.spots().map(({ x: ie, y: we, w: Ne, h: Ee }) => ({ left: ie - Ne / 2, right: ie + Ne / 2, top: we - Ee / 2, bottom: we + Ee / 2 }))
    }), ae = () => C == null ? void 0 : C.setBackground(getComputedStyle(z).backgroundColor), re = new MutationObserver(ae);
    (async () => {
      const [{ BookStage: ie }, we] = await Promise.all([import("./book-stage-CNBkeILA.js"), SM(n, t)]);
      if (K) return;
      C = H.current = new ie({
        canvas: z,
        pdf: n,
        numPages: t,
        aspect: we,
        room: ce,
        onPage: h,
        onZoom: b,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var Ee;
          return (Ee = x.current) == null ? void 0 : Ee.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const Ee of R.current) Ee();
          d(!!(C != null && C.desk.on)), C && f({ lit: C.desk.lit, lamp: C.desk.lamp, window: C.desk.window }), J.check();
        },
        page: G.current,
        onShut: g,
        paper: V.current,
        title: Z.current,
        bookId: e.scope,
        background: getComputedStyle(z).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const Ne = I.current = new sM(T.current, E.current.pane, n);
      P.current = new hM(C, Ne, () => ({
        notes: fe(),
        ink: E.current.tools.ink,
        marker: E.current.tools.marker,
        words: E.current.tools.words,
        history: E.current.history,
        pane: E.current.pane
      }), se), o.current = {
        goToPage: (Ee) => C == null ? void 0 : C.goToPage(Ee),
        turn: (Ee) => C == null ? void 0 : C.turn(Ee),
        zoomBy: (Ee) => C == null ? void 0 : C.zoomBy(Ee),
        zoomReset: () => C == null ? void 0 : C.zoomReset(),
        toggleLamp: () => C == null ? void 0 : C.desk.toggleLamp(),
        setLight: (Ee) => C == null ? void 0 : C.desk.setLight(Ee),
        toggleShut: () => (C == null ? void 0 : C.phase) === "shut" || (C == null ? void 0 : C.phase) === "closing" ? C.unshut() : C == null ? void 0 : C.shut()
      }, C.reportAgain(), se(), ue.observe(z), re.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), oe("ready");
    })().catch((ie) => {
      K || (console.warn("[reader] 书本没打开：", ie), oe("failed"));
    });
    const W = (ie) => {
      ie.preventDefault();
      const { deltaX: we, deltaY: Ne, deltaMode: Ee, ctrlKey: Fe, metaKey: xe } = ie;
      C == null || C.wheel({ ...ko(ie, z), deltaX: we, deltaY: Ne, deltaMode: Ee, ctrlKey: Fe, metaKey: xe });
    }, te = (ie) => {
      var Ne;
      if (ie.defaultPrevented || ie.metaKey || ie.ctrlKey || ie.altKey || ie.shiftKey || ie.key !== "ArrowLeft" && ie.key !== "ArrowRight") return;
      const we = ie.target;
      (Ne = we == null ? void 0 : we.closest) != null && Ne.call(we, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || Cn(we) || (ie.preventDefault(), C == null || C.turn(ie.key === "ArrowRight" ? 1 : -1));
    }, le = x.current;
    le == null || le.addEventListener("wheel", W, { passive: !1 });
    const de = le ? Sl(le, () => {
      if (!(C != null && C.zoomed) || C.pointers.size) return null;
      const ie = C.takeHold();
      return { move: (we, Ne) => C == null ? void 0 : C.carry(ie, we, Ne), cursor: C.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", te), () => {
      var ie, we;
      K = !0, ue.disconnect(), re.disconnect(), J.stop(), le == null || le.removeEventListener("wheel", W), de == null || de(), window.removeEventListener("keydown", te), o.current = null, g(!1), (ie = P.current) == null || ie.drop(), P.current = null, (we = I.current) == null || we.clear(), I.current = null, H.current = null, C == null || C.dispose();
    };
  }, [n, t, o, d, f, h, g, b, se, fe, e.scope]), D(() => {
    var z;
    ee === "ready" && ((z = H.current) == null || z.setPaper(S));
  }, [ee, S]), D(() => {
    var z;
    ee === "ready" && ((z = H.current) == null || z.setTitle(v));
  }, [ee, v]);
  const Pe = (U = M.ink) == null ? void 0 : U.setTool;
  D(() => {
    var z, C, K;
    y && ((z = P.current) == null || z.drop(), Pe == null || Pe(null), c(!1), I.current && ((K = (C = globalThis.getSelection) == null ? void 0 : C.call(globalThis)) == null || K.removeAllRanges()));
  }, [y, Pe, c]), D(() => {
    var z;
    ee === "ready" && ((z = I.current) == null || z.show(w === p ? [w] : [w, p]).catch(() => {
    }));
  }, [ee, w, p, n]), D(se, [se, M, ee]), D(() => {
    let z = 0;
    const C = () => {
      cancelAnimationFrame(z), z = requestAnimationFrame(se);
    };
    return document.addEventListener("selectionchange", C), () => {
      cancelAnimationFrame(z), document.removeEventListener("selectionchange", C);
    };
  }, [se]), D(() => {
    const z = x.current;
    if (z)
      return bv(z, {
        flatten: (C, K) => {
          var W, te;
          const ce = O.current, ue = ce == null ? void 0 : ce.getBoundingClientRect(), J = ue && ((W = H.current) == null ? void 0 : W.spotAt(C - ue.left, K - ue.top)), ae = J && ((te = I.current) == null ? void 0 : te.slotOf(J.page));
          if (!ae) return null;
          const re = ae.slot.getBoundingClientRect();
          return { target: ae.slot, clientX: re.left + J.x * re.width, clientY: re.top + J.y * re.height };
        },
        project: (C) => {
          var W, te, le;
          const K = [...((W = T.current) == null ? void 0 : W.children) ?? []].find((de) => {
            const ie = de.getBoundingClientRect();
            return C.left < ie.right && C.right > ie.left;
          }), ce = K && hn(K), ue = (te = O.current) == null ? void 0 : te.getBoundingClientRect();
          if (!ce || !ue) return null;
          const J = [];
          for (const de of [C.left, C.right])
            for (const ie of [C.top, C.bottom]) {
              const we = (le = H.current) == null ? void 0 : le.pointOf(ce.page, (de - ce.left) / ce.width, (ie - ce.top) / ce.height);
              if (!we) return null;
              J.push(we);
            }
          const ae = J.map((de) => de[0] + ue.left), re = J.map((de) => de[1] + ue.top);
          return { left: Math.min(...ae), right: Math.max(...ae), top: Math.min(...re), bottom: Math.max(...re) };
        }
      });
  }, []), D(() => {
    const z = O.current, C = (K) => {
      var ce;
      (ce = P.current) != null && ce.dragged && K.stopPropagation();
    };
    return z == null || z.addEventListener("click", C), () => z == null ? void 0 : z.removeEventListener("click", C);
  }, [n]);
  const pe = (z) => (C) => {
    var le;
    const K = P.current;
    if (!K || C.button > 0) return;
    if (z === "down" && C.currentTarget.setPointerCapture(C.pointerId), C.pointerType === "touch") {
      const { clientX: de, clientY: ie } = ko(C, C.currentTarget);
      (le = H.current) == null || le.desk.point(z === "up" ? null : [de, ie]);
    }
    const { pointerId: ce, pointerType: ue, buttons: J, width: ae, height: re, timeStamp: W, type: te } = C;
    K[z]({ pointerId: ce, pointerType: ue, buttons: J, width: ae, height: re, timeStamp: W, type: te, ...ko(C, C.currentTarget) });
  };
  return /* @__PURE__ */ L("div", { ref: x, className: "reader-book", "data-reader-book": ee, onPointerMoveCapture: (z) => {
    var K, ce;
    const C = z.pointerType === "touch" ? null : (K = O.current) == null ? void 0 : K.getBoundingClientRect();
    C && ((ce = H.current) == null || ce.desk.point([z.clientX - C.left, z.clientY - C.top]));
  }, onPointerLeave: () => {
    var z, C;
    !((z = M.ink) != null && z.tool) && !i && ((C = H.current) == null || C.desk.point(null));
  }, children: [
    /* @__PURE__ */ m(
      "canvas",
      {
        ref: O,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": y ? `书本，合着，读到第 ${e.page} 页` : `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: pe("down"),
        onMouseDown: (z) => {
          var C;
          (C = P.current) != null && C.dragged && z.preventDefault();
        },
        onPointerMove: pe("move"),
        onPointerUp: pe("up"),
        onPointerCancel: pe("up"),
        onPointerLeave: () => {
          var z;
          return (z = P.current) == null ? void 0 : z.leave();
        }
      },
      hr(n)
    ),
    ee === "ready" ? /* @__PURE__ */ m(Gx, { stage: H, bookmarks: k, onFrame: $ }, `flags-${hr(n)}`) : null,
    ee === "ready" ? /* @__PURE__ */ m(Yx, { stage: H, ink: M.ink, lit: a, lamp: u, onLamp: l, pad: !!M.notes, sheet: i, onSheet: c, onFrame: $ }, `desk-${hr(n)}`) : null,
    ee === "ready" ? /* @__PURE__ */ m(Jx, { stage: H, onFrame: $ }, `edge-${hr(n)}`) : null,
    ee === "ready" && M.notes ? /* @__PURE__ */ m(pM, { stage: H, notes: M.notes, history: s, pages: [w, p], onFrame: $ }) : null,
    /* @__PURE__ */ m("div", { ref: T, className: "reader-book-flat" }),
    ee === "ready" ? null : /* @__PURE__ */ m("p", { className: "reader-book-note", role: "status", children: ee === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const So = /* @__PURE__ */ new WeakMap();
let EM = 1;
function hr(e) {
  return e ? (So.has(e) || So.set(e, EM++), So.get(e)) : 0;
}
function xM(e, t = "", n = "") {
  const [r, o] = N({ documentId: "", title: "" });
  D(() => {
    var i, c;
    if (!e || !t) return;
    let a = !1;
    return Promise.resolve((c = (i = Ye()).fetchDocument) == null ? void 0 : c.call(i, t)).then((l) => {
      a || o({ documentId: t, title: `${(l == null ? void 0 : l.title) || ""}`.trim() });
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]);
  const s = r.documentId === t ? r.title : "";
  return (Fc(s) ? n : s).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function MM(e, t) {
  const n = A([]), r = A([]), o = A(Promise.resolve()), [, s] = N(0), a = _(() => s((h) => h + 1), []);
  D(() => {
    n.current = [], r.current = [], a();
  }, [t, a]);
  const i = _((h) => {
    n.current = [...n.current.slice(-49), h], r.current = [], a();
  }, [a]), c = _((h, b, w) => {
    const p = h.current.pop();
    p && (b.current.push(p), o.current = o.current.then(() => p[w]()).catch(() => {
    }), a());
  }, [a]), l = _(() => c(n, r, "undo"), [c]), u = _(() => c(r, n, "redo"), [c]);
  D(() => {
    if (!e) return;
    const h = (b) => {
      !(b.metaKey || b.ctrlKey) || b.altKey || b.key.toLowerCase() !== "z" || b.target instanceof Element && b.target.closest("input, textarea, select, [contenteditable='true']") || Cn(b.target) || !(b.shiftKey ? r : n).current.length || (b.preventDefault(), b.stopImmediatePropagation(), b.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", h, !0), () => window.removeEventListener("keydown", h, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return j(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const RM = 350, PM = 300, IM = 1200;
function AM({ documentId: e, jobTitle: t, persistenceKey: n, available: r, pane: o, documents: s, loadTranslatedPdf: a, currentPage: i, goToPage: c, handle: l }) {
  const [u, d] = N(() => {
    var C;
    return ((C = We(n)) == null ? void 0 : C.book) === !0;
  });
  D(() => {
    var C;
    return d(((C = We(n)) == null ? void 0 : C.book) === !0);
  }, [n]);
  const f = u && r, h = xM(f, e, t), [b, w] = N(() => {
    var C;
    return ((C = We(n)) == null ? void 0 : C.bookPaper) ?? ya;
  });
  D(() => {
    var C;
    return w(((C = We(n)) == null ? void 0 : C.bookPaper) ?? ya);
  }, [n]);
  const p = _((C) => {
    Ot(n, { bookPaper: C }), w(C);
  }, [n]), [S, v] = N(i), y = A(S);
  y.current = S;
  const [g, k] = N(i), [x, T] = N(1), [I, P] = N(!1), [M, E] = N(!1), [R, $] = N("desk"), [F, O] = N("day"), [H, G] = N(!1);
  D(() => G(!1), [f, o, n]);
  const [V, Z] = N(!1), ee = _(() => {
    var C;
    return (C = l.current) == null ? void 0 : C.toggleShut();
  }, [l]), oe = _(() => {
    var C;
    return (C = l.current) == null ? void 0 : C.toggleLamp();
  }, [l]), Q = _((C) => {
    var K;
    return (K = l.current) == null ? void 0 : K.setLight(C);
  }, [l]), ve = _((C) => {
    E(C.lit), $(C.lamp), O(C.window);
  }, []), be = MM(f, `${n}:${o}`), fe = A({ page: i, goToPage: c, syncedAt: -1 / 0 });
  fe.current.page = i, fe.current.goToPage = c;
  const se = A(void 0), Pe = _((C) => {
    C ? (v(fe.current.page), T(1)) : se.current && (clearTimeout(se.current), se.current = void 0, v((K) => (queueMicrotask(() => fe.current.goToPage(K)), K))), Ot(n, { book: C }), d(C);
  }, [n]), pe = _(() => Pe(!u), [Pe, u]), ge = _((C, K) => {
    v(C), k(K);
    const ce = Sn(C, "cover") === Sn(y.current, "cover");
    y.current = C, !ce && (clearTimeout(se.current), se.current = setTimeout(() => {
      se.current = void 0, Sn(C, "cover") !== Sn(fe.current.page, "cover") && (fe.current.syncedAt = performance.now(), fe.current.goToPage(C));
    }, RM));
  }, []);
  D(() => () => clearTimeout(se.current), []), D(() => {
    if (!f) return;
    l.current || v(i);
    const C = setTimeout(() => {
      var K;
      se.current || performance.now() - fe.current.syncedAt < IM || (K = l.current) == null || K.goToPage(i);
    }, PM);
    return () => clearTimeout(C);
  }, [i, f, l]);
  const Se = s[o], [U, z] = N(null);
  return D(() => {
    if (z(null), !f || Se || o !== "translated") return;
    let C = !1;
    return a().then((K) => {
      C || z(K);
    }), () => {
      C = !0;
    };
  }, [f, Se, o, a]), j(
    () => ({ on: f, title: h, pane: o, pdf: Se ?? U, page: S, pageTo: Math.max(S, g), zoom: x, desk: I, lit: M, sheet: H, setSheet: G, shut: V, onShut: Z, toggleShut: ee, scope: n, paper: b, setPaper: p, history: be, handle: l, setOn: Pe, toggle: pe, toggleLamp: oe, onPage: ge, onZoom: T, onDesk: P, lamp: R, window: F, setLight: Q, onLight: ve }),
    [f, h, o, Se, U, S, g, x, I, M, H, V, ee, n, b, p, be, l, Pe, pe, oe, ge, R, F, Q, ve]
  );
}
const NM = ["ask"], _M = ["ink"], LM = { crop: "截图：书本里还不能用" };
function CM() {
  const e = rp(), { boot: t, panes: n, session: r } = e, o = Ix({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: s } = o, a = Lx(o), i = A(null), c = _((Te, ze, Et = "跳转") => {
    var Qs;
    s(Et), (Qs = i.current) == null || Qs.goToPage(Te), e.goToPage(Te, ze);
  }, [s, e.goToPage]), l = _((Te, ze, Et = "跳转") => {
    s(Et), e.jumpToAnchor({ block_id: Te }, ze);
  }, [s, e.jumpToAnchor]), u = _((Te) => c(Te, void 0, "目录"), [c]), d = _((Te) => l(Te, void 0, "目录"), [l]), f = _((Te) => c(Te, void 0, "页码"), [c]), h = FT(e.viewStateKey), b = h.panel, w = h.setPanel, p = b !== null, S = rx(), { reserveRight: v } = S, y = p || v > 0, g = b ? wS(b) : 0, k = p ? g : v, x = Sx(e, s), { finder: T, findTerm: I } = x, P = !!T && x.pinned, [M, E] = N(!1), R = M && x.pinned, $ = _(() => {
    w(null);
  }, []);
  ox(v, b, $);
  const { liveTranslationVisible: F, setLiveTranslationVisible: O, paneComposition: H, liveToggles: G, sourceViewOnly: V, visiblePdfMode: Z } = CE(
    e,
    p,
    _E(e.shell.shellWidth, y || P || R)
  );
  Dx(e, V);
  const ee = b || (e.mode === "compare" ? "compare" : "reading"), { docDark: oe, toggleDocDark: Q } = SE(), { latestLivePage: ve, jumpToLatestLivePage: be, offerCompletion: fe, setCompletionDismissedKey: se, sourcePaneAction: Pe } = $E(e, {
    liveTranslationVisible: F,
    setLiveTranslationVisible: O,
    liveToggles: G,
    sourceViewOnly: V,
    visiblePdfMode: Z
  }), pe = _((Te) => {
    const ze = LE(Te, e.liveTranslationAvailable);
    ze !== null && O(ze), e.setModeKeepingPage(Te);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), ge = _((Te) => {
    w(Te);
  }, []), [Se] = N(UT), U = _((Te) => e.jumpToAnchor({ block_id: Te }), [e.jumpToAnchor]), z = _((Te) => l(Te, void 0, "待改"), [l]), C = pE(e.sourceOnly ? "" : r.jobId, e.currentPage, z), [K, ce] = N(null), ue = l, { bookmarks: J, onPdfOutline: ae, onPdfDocument: re, zoomItem: W, setZoomItem: te, zoomBlock: le, closeZoom: de, zoomDocuments: ie } = Bx(e), { blockEdit: we, editBlock: Ne, revisedBlocks: Ee } = dx(e, Z, Se), [Fe, xe] = N(null), Ze = _(() => xe(null), []), ot = fv({ documentId: r.documentId, jobId: r.jobId }), [st, pt] = N(!1), Be = st ? null : r.translatedLayout, Ke = e.sessionFiles.translatedUrl, Ve = A(null), Qe = _(() => {
    var Te;
    if (!Ke) return Promise.resolve(null);
    if (((Te = Ve.current) == null ? void 0 : Te.url) !== Ke) {
      const ze = Dc(Ke).catch((Et) => (console.warn("[reader] 译文 PDF 没读到：", Et), Ve.current = null, null));
      Ve.current = { url: Ke, promise: ze };
    }
    return Ve.current.promise;
  }, [Ke]), ye = AM({
    documentId: r.documentId,
    jobTitle: r.title || "",
    persistenceKey: e.viewStateKey,
    available: Z !== "compare" && e.showHud,
    pane: Z === "translated" ? "translated" : "source",
    documents: ie,
    loadTranslatedPdf: Qe,
    currentPage: e.currentPage,
    goToPage: e.goToPage,
    handle: i
  }), Vt = _(() => {
    ye.on && ye.setOn(!1), (!ye.on || e.spread === "off") && e.toggleSpread();
  }, [ye, e.spread, e.toggleSpread]);
  lp({
    toggleDocDark: ye.on ? void 0 : Q,
    mode: Z,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    zoomBook: ye.on ? i : void 0,
    currentPage: ye.on ? ye.page : e.currentPage,
    numPages: n.hudNumPages,
    goToPage: f,
    spread: ye.on ? "cover" : e.layoutSpread,
    toggleSpread: Vt,
    enabled: e.showHud
  });
  const q = j(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: st,
      setUsePdf: pt,
      layout: Be,
      loadPdf: Qe
    }),
    [r.translatedLayout, st, Be, Qe]
  ), {
    readerApi: B,
    contributionStore: Y,
    contributions: ne,
    pageLayers: he,
    compareVersion: Re,
    textMarks: me,
    menuSections: Ce,
    pointerTakenId: He
  } = sx(e, S, {
    translationVersions: ot,
    bookmarks: J,
    regionHover: Se,
    assistantPanel: b,
    closeAssistant: $,
    openAssistant: ge,
    visiblePdfMode: Z,
    changeWorkspace: pe,
    jumpToBlockIn: ue,
    zoomDocuments: ie,
    editBlock: we.available && !we.blockedReason ? Ne : null,
    translatedPane: q,
    panelHost: K,
    goToPage: c
  }), Gs = !!He, [id, cd] = N([]), ld = j(() => ({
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
    regionHover: Se,
    jumpToBlock: U,
    revisedBlocks: Ee,
    onPdfOutline: ae,
    onPdfDocument: re,
    zoomBlock: le,
    textMarks: me,
    pageLayers: he,
    editBlock: we.available ? Ne : void 0,
    blockEdit: we,
    editShowsSource: Z !== "compare",
    findTerm: T === "search" ? I : "",
    compareVersion: Re,
    translatedLayout: Be,
    pointerTaken: Gs,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: V,
    download: e.download,
    goToPage: f,
    assistant: { select: ge, close: $ },
    docDark: oe,
    toggleDocDark: Q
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
    Se,
    U,
    Ee,
    ae,
    re,
    le,
    me,
    he,
    we,
    Ne,
    Z,
    T,
    I,
    Re,
    Be,
    Gs,
    e.sourceOnly,
    V,
    e.download,
    f,
    ge,
    $,
    oe,
    Q
  ]), Zs = j(() => ({
    currentPage: ye.on ? ye.page : e.currentPage,
    numPages: n.hudNumPages
  }), [ye.on, ye.page, e.currentPage, n.hudNumPages]), ud = [
    jc,
    `is-workspace-${ee}`,
    p ? "is-assistant-open" : "",
    T ? "is-finder-open" : "",
    P ? "is-sidebar-pinned" : "",
    R ? "is-toc-docked" : "",
    H.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" "), dd = hx({ documentId: r.documentId, jobId: r.jobId, versions: ot, page: Zs.currentPage });
  return /* @__PURE__ */ m(eb, { api: B, store: Y, children: /* @__PURE__ */ m(Zg, { value: ld, hud: Zs, children: /* @__PURE__ */ L(
    "div",
    {
      className: ud,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": ee,
      "data-pointer-taken": He || void 0,
      onContextMenu: (Te) => {
        const ze = yE(Te);
        if (!ze) return;
        const Et = [
          ...Rv(),
          ...ja(ne, { ...Hr(Te), page: ze.page })
        ];
        !Et.length && !Ce.length || (Te.preventDefault(), cd(Et), xe(ze));
      },
      children: [
        /* @__PURE__ */ L("div", { className: "reader-workspace", children: [
          R ? /* @__PURE__ */ m(Ji, { bookmarks: J, onJumpPage: u, onJumpBlock: d, pinned: !0, docked: !0, onPinChange: E }) : null,
          /* @__PURE__ */ m(PE, { state: x, bookmarkScope: e.viewStateKey, issues: C, journal: o, outline: J }),
          /* @__PURE__ */ L("div", { className: "reader-stage", children: [
            /* @__PURE__ */ m(
              Wy,
              {
                mode: Z,
                documentReady: !!r.jobId,
                sourceViewOnly: V,
                onModeChange: pe,
                compareExtra: /* @__PURE__ */ m(gr, { place: "compare" }),
                study: dd,
                liveTranslation: G.topBarPill ? {
                  visible: F,
                  state: e.liveTranslation,
                  onToggle: () => O((Te) => !Te),
                  latestPage: F ? ve : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: be
                } : null,
                completion: fe ? {
                  onOpenCompare: () => {
                    se(e.viewStateKey), pe("compare");
                  }
                } : null,
                start: /* @__PURE__ */ m(gp, { onBeforeClose: r.prepareClose })
              }
            ),
            R ? null : /* @__PURE__ */ m(Ji, { bookmarks: J, onJumpPage: u, onJumpBlock: d, pinned: M, onPinChange: E }),
            /* @__PURE__ */ m(lE, { active: b, margins: Z !== "compare" && !ye.on }),
            /* @__PURE__ */ m(Lv, { menuItemsAt: (Te) => ja(ne, Te) }),
            /* @__PURE__ */ m(
              _y,
              {
                paneComposition: H,
                markdownSplit: p,
                assistantSplit: y,
                fixedPanelWidth: g,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: Pe
              }
            ),
            ye.on ? /* @__PURE__ */ m(TM, { book: ye }) : null,
            /* @__PURE__ */ m(lT, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ m(
              DT,
              {
                mode: Z,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ m(WT, { open: T, onToggle: x.toggleSidebar, issueCount: C.issues.length }),
                leftSlot: /* @__PURE__ */ m(wE, { edit: we }),
                askSlot: /* @__PURE__ */ m(gr, { place: "side", only: NM }),
                toolsSlot: /* @__PURE__ */ m(gr, { place: "bottom", without: ye.on ? _M : void 0, off: ye.on ? LM : void 0 }),
                spread: { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: Z !== "compare", onToggle: Vt },
                book: {
                  on: ye.on,
                  available: Z !== "compare",
                  zoom: ye.zoom,
                  pageTo: ye.pageTo,
                  shut: ye.shut,
                  tray: /* @__PURE__ */ m(jx, { history: ye.history, desk: ye.desk, lit: ye.lit, onLamp: ye.toggleLamp, sheet: ye.sheet, onSheet: ye.setSheet, light: { lamp: ye.lamp, window: ye.window }, onLight: ye.setLight, paper: ye.paper, onPaper: ye.setPaper, shut: ye.shut, onShut: ye.toggleShut }),
                  onTurn: (Te) => {
                    var ze;
                    return (ze = i.current) == null ? void 0 : ze.turn(Te);
                  },
                  onToggle: ye.toggle,
                  onZoom: (Te) => {
                    var ze;
                    return (ze = i.current) == null ? void 0 : ze.zoomBy(Te);
                  },
                  onZoomReset: () => {
                    var Te;
                    return (Te = i.current) == null ? void 0 : Te.zoomReset();
                  }
                }
              }
            )
          ] }),
          /* @__PURE__ */ L(
            "aside",
            {
              className: "reader-dock",
              hidden: !y,
              "data-dock": k ? "extension" : p ? "panel" : void 0,
              style: k ? { "--reader-dock-width": `${k}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ m(kS, { active: b }),
                /* @__PURE__ */ m("div", { className: "reader-dock-body", ref: ce })
              ]
            }
          )
        ] }),
        p && !g ? /* @__PURE__ */ m(iT, {}) : null,
        /* @__PURE__ */ m(
          IE,
          {
            session: r,
            zoomDocuments: ie,
            translatedLayout: Be,
            zoomItem: W,
            setZoomItem: te,
            closeZoom: de,
            visiblePdfMode: Z
          }
        ),
        /* @__PURE__ */ m(bE, { menu: Fe, onClose: Ze, actions: id, sections: Ce }),
        /* @__PURE__ */ m(qb, { extensions: qr }),
        /* @__PURE__ */ m(HT, {}),
        /* @__PURE__ */ m(Cx, { page: a.peekingFrom })
      ]
    }
  ) }) });
}
function fR() {
  return /* @__PURE__ */ m(CM, {});
}
export {
  tv as A,
  eR as B,
  ZM as C,
  Ge as D,
  Ra as E,
  dR as F,
  uR as G,
  je as H,
  Wo as I,
  Gu as J,
  xs as N,
  rR as P,
  w0 as Q,
  fR as R,
  CM as a,
  su as b,
  bk as c,
  _s as d,
  iR as e,
  cu as f,
  bi as g,
  Ob as h,
  $r as i,
  $b as j,
  Kn as k,
  tR as l,
  nR as m,
  oR as n,
  sR as o,
  lR as p,
  aR as q,
  _0 as r,
  cR as s,
  QM as t,
  Je as u,
  Aw as v,
  Bl as w,
  ia as x,
  ab as y,
  cb as z
};
//# sourceMappingURL=ReaderApp-DFGhxXOK.js.map

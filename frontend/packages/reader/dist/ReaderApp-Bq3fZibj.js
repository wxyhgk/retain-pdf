var yd = Object.defineProperty;
var oa = (e) => {
  throw TypeError(e);
};
var bd = (e, t, n) => t in e ? yd(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var ut = (e, t, n) => bd(e, typeof t != "symbol" ? t + "" : t, n), sa = (e, t, n) => t.has(e) || oa("Cannot " + n);
var mn = (e, t, n) => (sa(e, t, "read from private field"), n ? n.call(e) : t.get(e)), aa = (e, t, n) => t.has(e) ? oa("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), ia = (e, t, n, r) => (sa(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as L, jsx as m, Fragment as xe } from "react/jsx-runtime";
import { useState as N, useEffect as D, useMemo as W, useCallback as _, useRef as A, useLayoutEffect as Ee, memo as un, createContext as Wt, useContext as Tt, Fragment as Rr, forwardRef as wd, useImperativeHandle as ss, useSyncExternalStore as qt, Component as vd, Suspense as Fn, lazy as dn, useId as as } from "react";
import { pdfjs as An, Page as kd, Document as Sd } from "react-pdf";
import { requireAdapter as fn, getReaderAdapters as rt } from "./adapters.js";
import { resolveReaderDownloadName as Td, resolveReaderDownloadUrls as Ed, READER_PROGRESS_COPY as yt, trimString as gr, READER_DOWNLOAD_ACTIONS as xd, disabledReason as Md } from "./runtime/state.js";
import { r as Rd, b as Pd } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as So, isFinishedJobStatus as Nn } from "@retainpdf/domain/job";
import { n as wc, d as Id, f as Kr, k as ca, b as Ad, c as Nd, j as We, p as et, g as _d, l as Qe, i as Pr, e as vc, r as Ld } from "./reader-regions-H_s1GroA.js";
import { fetchDocumentReading as $d } from "@retainpdf/api/documents";
import { isReaderTransportError as Cd, createReaderTransportError as Od, versionBeforeStudy as Dd, rememberBeforeStudy as Bd } from "./contracts.js";
import { toast as To, Toaster as Fd } from "sonner";
import { BackIcon as kc, BAR_ICON as ke, EditIcon as Sc, ITEM_ICON as Ie, EnlargeIcon as zd, DoneIcon as yr, CloseIcon as mt, CopyIcon as is, UpIcon as Hd, DownIcon as Ud, HistoryIcon as jd, LoadingIcon as Wd, SourceIcon as Tc, CompareIcon as Ec, TranslatedIcon as xc, StudyIcon as qd, LiveIcon as Kd, ArrowDownIcon as Vd, FinishedIcon as Xd, MoreIcon as Yd, StickyIcon as Mc, AskIcon as cs, DeleteIcon as Ir, AnnotateIcon as zn, AttachPageIcon as Jd, CropIcon as Gd, VersionsIcon as Zd, HighlightIcon as Qd, HtmlPageIcon as ef, UndoIcon as Rc, InkIcon as la, MarkdownIcon as tf, QuizIcon as nf, PrevIcon as ls, NextIcon as Pc, ZoomOutIcon as Ic, ZoomInIcon as Ac, BoardIcon as Nc, PlayIcon as rf, SMALL_ICON as us, TraceIcon as of, HelpIcon as _c, DownloadIcon as sf, BookmarkedIcon as af, BookmarkIcon as cf, CaretIcon as Eo, CARET_ICON as br, SpreadIcon as lf, BookIcon as uf, DocDarkIcon as df, PinnedIcon as ff, PinIcon as hf, SearchIcon as Lc, CaretRightIcon as mf, OutlineIcon as pf, PapersIcon as gf, RedoIcon as yf, LampIcon as bf, ClosedBookIcon as wf } from "@retainpdf/icons";
import { Button as J, Textarea as Hn, IconButton as $t, Input as Ar, SegmentedControl as Vr } from "@retainpdf/ui";
import { e as $c, m as vf, a as Cc, c as kf } from "./markdown-math-B8jhIfTG.js";
import { createPortal as Un, flushSync as Sf } from "react-dom";
import { recordsOf as Tf, buildMaterial as Ef, createIndexedDbStore as xf } from "@retainpdf/quiz";
const Mf = (...e) => {
  var t, n;
  return ((n = (t = rt()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, Rf = "", Pf = Object.freeze({
  progress: "retainpdf-reader-progress"
}), ds = (e) => {
  var t, n;
  return ((n = (t = rt()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, cR = (...e) => {
  var n;
  return (((n = rt()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, lR = () => {
  var e, t;
  return ((t = (e = rt()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, bt = () => fn("defaultReaderDataPort"), ua = () => fn("defaultReaderPageConfigPort"), da = {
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
}, Oc = {
  messageTargetOrigin: () => ua().messageTargetOrigin(),
  readerJobId: () => ua().readerJobId()
}, Dc = () => {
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
}, Ve = () => {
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
}, If = (...e) => {
  var t, n;
  return ((n = (t = rt()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, Af = () => {
  var e, t;
  return ((t = (e = rt()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, Nf = (...e) => {
  var t, n;
  return ((n = (t = rt()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, _f = (...e) => {
  var t, n;
  return ((n = (t = rt()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Td(...e);
}, Lf = (...e) => {
  var t, n;
  return ((n = (t = rt()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Ed(...e);
}, $f = (...e) => fn("downloadProtectedResource")(...e), Cf = (...e) => fn("failDownloadToast")(...e), uR = (e, t) => fn("resolveMarkdownAssetUrl")(e, t), fa = "/api/v1", Bc = 2 * 1024 * 1024, Of = [500, 2e3];
function Fc(e, { onFailure: t, retryDelays: n = Of } = {}) {
  const r = new An.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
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
let ha = !1;
function zc() {
  if (ha)
    return;
  const e = cn().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (An.GlobalWorkerOptions.workerSrc = e, ha = !0);
}
const Df = 48 * 1024 * 1024;
function Bf(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Ff = 2, nt = /* @__PURE__ */ new Map();
function xo(e, t) {
  nt.delete(e), nt.set(e, t);
}
function ma(e) {
  if (nt.size < Ff) return;
  const t = nt.keys().next().value;
  t && nt.delete(t);
}
async function zf(e) {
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
  var u, d, f, h, w, g, p, k, v;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (nt.has(r)) {
    const b = nt.get(r);
    return xo(r, b), b;
  }
  const o = new AbortController(), s = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", s, { once: !0 });
  let a;
  try {
    a = await t(r, { signal: o.signal });
  } finally {
    (w = (h = n.signal) == null ? void 0 : h.removeEventListener) == null || w.call(h, "abort", s);
  }
  if (!a.ok) {
    const b = new Error(`读取 PDF 失败 (${a.status})`);
    b.status = a.status;
    const y = await zf(a);
    throw y && (b.reason = y), b;
  }
  const i = Hf(r, a, t);
  if (i) {
    o.abort();
    const b = { ranged: i };
    return ma(), nt.set(r, b), b;
  }
  (p = (g = n.signal) == null ? void 0 : g.addEventListener) == null || p.call(g, "abort", s, { once: !0 });
  let c;
  try {
    c = await a.arrayBuffer();
  } finally {
    (v = (k = n.signal) == null ? void 0 : k.removeEventListener) == null || v.call(k, "abort", s);
  }
  const l = { data: new Uint8Array(c) };
  return nt.has(r) ? xo(r, l) : (ma(), nt.set(r, l)), l;
}
function Hf(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), s = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), a = `${r.get("content-encoding") || ""}`.trim();
  return !s || a || !Number.isFinite(o) || o < Df ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const Uf = { file: null, loading: !1, error: "" }, jf = { file: null, loading: !0, error: "" };
function Wf(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = N(null);
  if (D(() => {
    if (t || !n) return;
    const a = nt.get(n);
    if (a) {
      xo(n, a);
      return;
    }
    const i = new AbortController();
    return fs(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Uf;
  if ((r == null ? void 0 : r.url) === n) return r;
  const s = nt.get(n);
  return s ? { file: s, loading: !1, error: "" } : jf;
}
async function Hc(e, t) {
  zc();
  const n = await fs(ds(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = cn(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: Bc,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await An.getDocument({ ...o, data: n.data }).promise;
  let s = () => {
  };
  const a = new Promise((c, l) => s = l);
  a.catch(() => {
  });
  const i = An.getDocument({ ...o, range: Fc(n.ranged, { onFailure: (c) => s(c) }) });
  try {
    return await Promise.race([i.promise, a]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function qf() {
  const e = () => {
    var r;
    return Rd(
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
          const w = f.apply(this, h);
          return r(), globalThis.dispatchEvent(new Event("pushstate")), globalThis.dispatchEvent(new Event("replacestate")), globalThis.dispatchEvent(new Event("locationchange")), w;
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
function Kf() {
  const e = qf(), t = W(() => Nf(Oc), [e]), n = W(() => Af(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Vf(e) {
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
  }), f = c.documentId === t ? c.jobId : "", h = u.documentId === t ? u.jobId : "", w = n || f, [g, p] = N({
    jobId: "",
    documentId: ""
  }), k = g.jobId === w ? g.documentId : "", v = t || k, b = !!t && !w, [y, S] = N(null), T = (y == null ? void 0 : y.sessionIdentity) === r && y.documentId === v ? y : null, E = b || !!T, I = _((R) => {
    const x = `${R.documentId || ""}`.trim();
    if (!x || s.current && s.current !== x) return;
    if (!s.current && a.current)
      p({
        jobId: a.current,
        documentId: x
      });
    else if (!s.current)
      return;
    const M = `${R.revision || ""}`.trim() || `${Date.now()}`;
    S({
      documentId: x,
      revision: M,
      sessionIdentity: o.current
    }), i();
  }, []);
  D(() => {
    S((R) => R && R.sessionIdentity !== r ? null : R);
  }, [r]);
  const P = _((R) => {
    switch (R.type) {
      case "resolved-document-job":
        l({ documentId: R.documentId, jobId: R.jobId });
        break;
      case "cleared-resolved-document-job":
        l({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: R.documentId, jobId: R.jobId });
        break;
      case "resolved-job-document":
        p((x) => x.jobId === R.jobId && x.documentId === R.documentId ? x : { jobId: R.jobId, documentId: R.documentId });
        break;
      case "committed-source":
        S({
          documentId: R.documentId,
          revision: R.revision,
          sessionIdentity: R.sessionIdentity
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
    sessionJobId: w,
    resolvedJobDocument: g,
    setResolvedJobDocument: p,
    jobDocumentId: k,
    documentId: v,
    sourceOnly: b,
    committedDocumentSource: y,
    setCommittedDocumentSource: S,
    activeCommittedDocumentSource: T,
    sourceViewOnly: E,
    refreshCommittedDocument: I,
    applyIdentityEvent: P
  };
}
function pa(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Xf(e) {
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
function ga(e, t) {
  return ds(So(e, t));
}
function Uc(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function Yf(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const s = `${o || ""}`.trim();
    if (s && !Uc(s, t))
      return s.replace(/\.pdf$/i, "");
  }
  return "";
}
function Mo({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: Pf.progress,
        stage: n,
        percent: e,
        text: t
      },
      Oc.messageTargetOrigin()
    );
  } catch {
  }
}
function wr(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), Mo({ percent: t, text: n, stage: r });
}
function Jf(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: s,
    closingRef: a
  } = e, [i, c] = N(null), [l, u] = N(null), [d, f] = N(""), [h, w] = N(0), g = d === n ? i : null, p = d === n ? l : null, k = pa(g), v = Nn(k), b = _(() => {
    w((P) => P + 1);
  }, []), y = _((P) => {
    c(P.jobPayload), u(P.manifestPayload), f(P.sessionIdentity);
  }, []), S = _((P) => {
    c(null), u(null), f(P);
  }, []), T = A(""), E = A(""), I = _(async () => {
    const P = o.current;
    if (!P || T.current === P) return;
    const R = Ve().loadJobPayload;
    if (typeof R != "function") return;
    const x = s.current.value;
    T.current = P;
    try {
      const M = await R(P);
      if (a.current || s.current.value !== x || o.current !== P || !M || typeof M != "object")
        return;
      const C = pa(M);
      c(M), f(r.current), !Nn(C) && E.current === P && (E.current = ""), C === "succeeded" && E.current !== P && (E.current = P, w((B) => B + 1));
    } catch {
    } finally {
      T.current === P && (T.current = "");
    }
  }, []);
  return D(() => {
    E.current = "";
  }, [n]), D(() => {
    if (!t || v || !g) return;
    const P = window.setInterval(() => {
      document.visibilityState !== "hidden" && I();
    }, 1e3);
    return () => window.clearInterval(P);
  }, [v, I, g, t]), {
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
    jobRefreshRevision: h,
    refreshJobArtifacts: b,
    refreshJobStatus: I,
    publishPayload: y,
    clearPayload: S
  };
}
function Ro(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function Gf(e, t) {
  e(t), Ro(t);
}
function Zf(e) {
  const [t, n] = N(e ? "source" : "compare"), r = _((s) => {
    e && s !== "source" || (n(s), Ro(s));
  }, [e]), o = _((s) => {
    Gf(n, s);
  }, []);
  return D(() => (e && document.documentElement.classList.add("reader-source-only"), Ro(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function ya(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function Qf(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: ya(n.active_job_id),
    activeVersionId: ya(n.active_version_id)
  };
}
function eh(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function th(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: s
  } = e;
  return t && r && n === o && !s ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function nh(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const rh = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function oh(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = rh.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function sh(e) {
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
async function Po(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: s, setBoot: a } = e;
  if (!t || s.isInactive())
    return null;
  wr(a, r, n, "download");
  const i = await fs(t, cn().fetchProtected, {
    signal: s.signal
  });
  return s.isInactive() ? null : (wr(a, o, n, "download"), i);
}
async function ah(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  wr(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let s = null, a = null;
  t && o.push(
    Po({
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
    Po({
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
function ih(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function ch({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = $d,
  location: o = globalThis.location
}) {
  let s;
  try {
    const a = await r(e, t);
    s = `${(a == null ? void 0 : a.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return s === n || !o ? !1 : (o.replace(ih(o.href, t, s)), !0);
}
function lh(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Ce = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, hs = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Ce(t[0]), Ce(t[1]), Ce(t[2])];
};
function pn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (s) => Math.round(Math.min(255, Math.max(0, s * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function jc(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Ce(t.index));
  if (n < 0 || !(Ce(t.width) > 0) || !(Ce(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(Ce) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: hs(c.fill) }] : [];
  }), o = ba(t.blocks), s = Xr(t.erase), a = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: Xr([c.cover])[0] ?? null, rules: Xr(c.rules), blocks: ba(c.blocks) }] : [];
  });
  return { index: n, width: Ce(t.width), height: Ce(t.height), covers: r, blocks: o, erase: s, tables: a };
}
function Xr(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Ce) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: hs(n.fill) }] : [];
  });
}
function ba(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = Ce(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((s) => {
      const a = s, i = (Array.isArray(a.items) ? a.items : []).flatMap((c) => {
        const l = c;
        return typeof l.tex == "string" ? [{
          x: Ce(l.x),
          tex: l.tex,
          display: !!l.display,
          w: Ce(l.w),
          h: Ce(l.h),
          d: Ce(l.d),
          ...typeof l.svg == "string" && l.svg ? { svg: l.svg } : {}
        }] : typeof l.t == "string" && l.t ? [{
          x: Ce(l.x),
          t: l.t,
          ...l.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof l.font == "string" && l.font ? { font: l.font } : {}
        }] : [];
      });
      return { text: `${a.text || ""}`, x: Ce(a.x), baseline: Ce(a.baseline), width: Ce(a.width), justified: !!a.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: hs(n.color), lines: o }];
  });
}
function uh(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const s = jc(o);
    s && r.set(s.index + 1, s);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function dh(e, t = fetch) {
  var a;
  const n = new URL(e, (a = globalThis.location) == null ? void 0 : a.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Ce(i.weight) || 400, url: new URL(i.url, n).href }] : []), s = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return uh(s, o);
}
const fh = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), hh = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function mh(e) {
  const t = `${e || ""}`.trim();
  return fh.has(t) ? t : "not_kept";
}
const wa = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, ph = (e) => `RPR ${e}`;
async function Io(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const s = wa(await o.json()) ?? {}, a = s.generate && typeof s.generate == "object" ? s.generate : null, i = a && a.url ? { method: `${a.method || "POST"}`, url: `${a.url}`, body: a.body ?? null } : null;
  if (!s.available) return { available: !1, reason: mh(s.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const k of Array.isArray(s.pages) ? s.pages : []) {
    const v = k, b = Math.floor(Ce(v.index));
    b >= 0 && c.set(b + 1, `${v.url || `${r}/pages/${b}`}`);
  }
  const l = (Array.isArray(s.fonts) ? s.fonts : []).flatMap((k) => {
    const v = k;
    return v.family && v.url ? [{ key: `${v.key || ""}` || void 0, family: ph(`${v.family}`), weight: Ce(v.weight) || 400, url: `${v.url}` }] : [];
  }), u = new Set((Array.isArray(s.features) ? s.features : []).map((k) => `${k}`)), d = !u.has("erase") && s.background && typeof s.background == "object" ? s.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((k) => Math.floor(Ce(k))) : [], h = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(k) {
      const v = f.indexOf(k - 1);
      return v >= 0 ? v + 1 : null;
    }
  } : null, w = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map(), p = {
    schema: `${s.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: h,
    loadPage(k) {
      const v = c.get(k);
      if (!v) return Promise.resolve(null);
      let b = w.get(k);
      return b || (b = n(v).then(async (y) => y.ok ? jc(wa(await y.json())) : null).catch(() => null), w.set(k, b)), b;
    },
    loadMath(k) {
      let v = g.get(k);
      return v || (v = n(`${r}/${k.replace(/^\/+/, "")}`).then(async (b) => b.ok ? b.text() : null).catch(() => null), g.set(k, v)), v;
    },
    async loadFont(k) {
      const v = await n(k.url);
      if (!v.ok) throw new Error(`字体 HTTP ${v.status}`);
      return v.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: p };
}
function gh(e, t = fetch) {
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
function Wc(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const va = /* @__PURE__ */ new Set();
async function yh(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (va.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), va.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function qc(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (s) => ({ font: s, ok: await yh(s, t) })));
  return !!n && r.every(({ font: s, ok: a }) => a || s.family !== n);
}
function bh() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const wh = 5e3, vh = 360;
function Kc() {
  try {
    const e = da.fetchProtected;
    return {
      apiPrefix: da.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? ds(t) : t, n))
    };
  } catch {
    return null;
  }
}
function kh(e, t) {
  const [n, r] = N({ status: "idle" }), [o, s] = N(0), a = A(bh()).current, i = A(Kc()).current;
  D(() => {
    if (!a && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (a) {
        const w = await dh(a);
        d = w ? gh(w) : null;
      } else {
        const w = await Io(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!w.source) {
          if (u) {
            const g = hh.has(w.reason || "");
            r((p) => p.status === "generating" || g ? { status: "generating" } : { status: "unavailable", reason: w.reason || "not_kept", generate: w.generate });
          }
          return;
        }
        d = w.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, h = await qc(f.fonts, (w) => f.loadFont(w));
      if (u) {
        if (!h) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: Wc(f.fonts) });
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
      if (u += 1, u > vh) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      Io(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), s((h) => h + 1));
      }).catch(() => {
      });
    }, wh);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const Sh = 3e3, Th = ["erase", "tables"];
function Eh(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function xh(e) {
  return !!(e && e.fonts.length && Th.every((t) => e.features.has(t)));
}
async function Mh(e, { signal: t, waitMs: n = Sh } = {}) {
  const r = Kc();
  if (!e || !r || Eh()) return null;
  const o = (async () => {
    const c = (await Io(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !xh(c) || t != null && t.aborted ? null : await qc(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: Wc(c.fonts) } : null;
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
const Kn = {
  regions: null,
  metadata: null
};
function Rh(e) {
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
    jobRefreshRevision: w,
    sessionEpochRef: g,
    closingRef: p,
    activeLoadAbortRef: k
  } = e, [v, b] = N(""), [y, S] = N(""), [T, E] = N(null), [I, P] = N(null), [R, x] = N(null), [M, C] = N(!1), [B, O] = N(""), [F, V] = N([]), [K, te] = N(!1), [ee, re] = N(() => ({
    source: null,
    translated: null
  })), [G, he] = N(
    Kn
  ), [ge, de] = N({
    loading: !0,
    percent: 4,
    text: yt.boot,
    stage: "progress",
    failed: !1
  });
  return D(() => {
    const se = new AbortController(), Re = g.current.value, ye = sh({
      sessionEpochRef: g,
      closingRef: p,
      abort: se,
      sessionEpoch: Re
    });
    k.current = se;
    const be = Ve();
    if (p.current)
      return se.abort(), () => {
        k.current === se && (k.current = null);
      };
    let Te = !1;
    function j(Z, ae) {
      ye.markFailed(), te(!0), de({
        loading: !1,
        percent: 100,
        text: Z,
        stage: "failed",
        failed: !0
      }), Mo({ percent: 100, text: ae, stage: "failed" });
    }
    function H() {
      C(!0), Te || te(!0), de({
        loading: !1,
        percent: 100,
        text: yt.ready,
        stage: "ready",
        failed: !1
      }), Mo({ percent: 100, text: yt.ready, stage: "ready" });
    }
    function $() {
      return l != null && l.documentId ? ga(
        l.documentId,
        l.revision
      ) : Mf() ? Rf : be.resolveResourceUrl(So(r));
    }
    async function Y() {
      var Q;
      let Z = { activeJobId: "", activeVersionId: "" };
      try {
        const ce = await ((Q = be.fetchDocument) == null ? void 0 : Q.call(be, r));
        ce && (Z = Qf(ce));
      } catch {
      }
      const ae = eh({
        link: Z,
        rejectedDocumentJobId: s,
        hasCommittedSource: !!l
      });
      if (ae.kind === "follow-active-job") {
        if (ye.isInactive()) return;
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
        if (ye.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: ae.revision,
          sessionIdentity: c
        }), h("source");
        return;
      }
      const oe = $();
      if (ye.isInactive()) return;
      b(oe), S(""), O(""), f(c);
      const q = await Po({
        url: oe,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: ye,
        setBoot: de
      });
      if (!ye.isInactive()) {
        if (!q) {
          j("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        E(q), H();
      }
    }
    async function ie() {
      var st;
      const Z = !l, ae = !!(Z && be.loadSessionSnapshot && be.loadReaderOptionalArtifacts), oe = ae ? be.loadReaderOptionalArtifacts(t) : null, q = await ((st = be.loadSessionSnapshot) == null ? void 0 : st.call(be, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: Z && !ae
      })), Q = q ? {
        jobPayload: q.sourcePayload,
        manifestPayload: q.manifestPayload,
        readerMetadata: q.readerMetadata,
        regionsPayload: q.regions,
        readerErrors: q.readerErrors
      } : await be.loadReaderPayload(t, {
        includeOptionalArtifacts: Z
      });
      if (ye.isInactive()) return;
      let ce = null;
      if (n && !r)
        if (q && q.linkedDocument !== void 0)
          ce = q.linkedDocument;
        else {
          try {
            ce = await be.fetchDocumentByJobId(fa, t);
          } catch {
          }
          if (ye.isInactive()) return;
        }
      const ue = Xf(Q.jobPayload) || `${(ce == null ? void 0 : ce.document_id) || ""}`.trim();
      ue && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: ue
      });
      const le = th({
        payloadDocumentId: ue,
        linkedActiveJobId: `${(ce == null ? void 0 : ce.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(ce == null ? void 0 : ce.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (le.kind === "restore-committed-source") {
        if (ye.isInactive()) return;
        u({
          type: "committed-source",
          documentId: le.documentId,
          revision: le.revision,
          sessionIdentity: c
        }), h("source");
        return;
      }
      const we = be.resolveReaderSourcePdf(Q.manifestPayload), Ne = be.resolveReaderTranslatedPdfUrl(Q.jobPayload, Q.manifestPayload), Me = typeof we == "string" ? we : be.resolveReaderArtifactUrl(we), De = r || ue, Se = l != null && l.documentId ? ga(
        l.documentId,
        l.revision
      ) : Me || (De ? be.resolveResourceUrl(So(De)) : ""), qe = l ? "" : Ne || "";
      b(Se || ""), S(qe), O(Yf(Q.jobPayload, t)), d({
        jobPayload: Q.jobPayload || null,
        manifestPayload: Q.manifestPayload || null,
        sessionIdentity: c
      });
      let ot = null;
      const pt = () => (ot = qe ? Mh(t, { signal: ye.signal }) : Promise.resolve(null), ah({
        sourceFinal: Se || "",
        translatedFinal: ot.then((ze) => ze ? "" : qe),
        fence: ye,
        setBoot: de
      })), lt = !!(Se || qe), Je = oe && lt ? pt() : null;
      Je == null || Je.catch(() => {
      });
      const tt = (ze) => {
        ye.isInactive() || (V(l ? [] : wc(ze.regionsPayload)), re(l ? { source: null, translated: null } : Id(ze.readerMetadata)), he(l ? Kn : ze.readerErrors ?? Kn), te(!0));
      };
      if (oe ? (Te = !0, oe.then(tt)) : tt(Q), !lt) {
        j(yt.failed, yt.failed);
        return;
      }
      const Ge = await (Je ?? pt());
      if (Ge.status !== "inactive") {
        if (Ge.status === "incomplete") {
          j("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        E(Ge.sourceBytes), P(Ge.translatedBytes), x(await ot ?? null), H();
      }
    }
    async function fe() {
      C(!1), E(null), P(null), x(null), V([]), te(!1), re({ source: null, translated: null }), he(Kn), wr(de, 8, yt.metadata, "metadata");
      try {
        if (a) {
          await Y();
          return;
        }
        if (!t) {
          j(yt.failed, yt.failed);
          return;
        }
        await ie();
      } catch (Z) {
        if (ye.isClosedOrStale() || (Z == null ? void 0 : Z.name) === "AbortError") return;
        ye.markFailed();
        const ae = Number(Z == null ? void 0 : Z.status), oe = `${(Z == null ? void 0 : Z.reason) || ""}`, q = oh({ status: ae, reason: oe, sessionJobId: t });
        if (q && (await ch({
          apiPrefix: fa,
          documentId: q,
          expiredJobId: t
        }) || ye.isClosedOrStale()))
          return;
        if (nh({
          status: ae,
          reason: oe,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), h("source");
          return;
        }
        const Q = Z instanceof Error ? Z.message : yt.failed;
        j(Q, Q);
      }
    }
    return fe(), () => {
      se.abort(), k.current === se && (k.current = null);
    };
  }, [t, r, o, s, a, i, l, w, n, c, u, d, f, h]), {
    sourceUrl: v,
    translatedUrl: y,
    sourceFile: T,
    translatedFile: I,
    translatedLayout: R,
    assetsReady: M,
    title: B,
    regions: F,
    regionsSettled: K,
    readerMetadata: ee,
    readerErrors: G,
    boot: ge
  };
}
function Ph() {
  const e = A(!1), t = A(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: s } = Kf(), a = A({ identity: "", value: 0 });
  a.current.identity !== s && (a.current = {
    identity: s,
    value: a.current.value + 1
  }, e.current = !1);
  const i = A(s), c = A(""), l = A(""), u = A(() => {
  }), d = _(() => u.current(), []), f = Vf({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: s,
    sessionIdentityRef: i,
    documentIdRef: c,
    sessionJobIdRef: l,
    switchToSourceMode: d
  }), {
    sessionJobId: h,
    documentId: w,
    sourceOnly: g,
    sourceViewOnly: p
  } = f, { mode: k, setMode: v, switchSessionMode: b } = Zf(p);
  u.current = () => {
    b("source");
  }, i.current = s, c.current = w, l.current = h;
  const y = Jf({
    sessionJobId: h,
    sessionIdentity: s,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: a,
    closingRef: e
  }), {
    scopedJobPayload: S,
    scopedManifestPayload: T,
    jobStatus: E,
    jobTerminal: I,
    jobRefreshRevision: P,
    refreshJobArtifacts: R,
    refreshJobStatus: x
  } = y, M = Rh({
    sessionJobId: h,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: g,
    locationKey: n,
    sessionIdentity: s,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: y.publishPayload,
    clearPayload: y.clearPayload,
    switchSessionMode: b,
    jobRefreshRevision: P,
    sessionEpochRef: a,
    closingRef: e,
    activeLoadAbortRef: t
  }), C = _(() => {
    var O;
    e.current = !0, (O = t.current) == null || O.abort();
  }, []), B = W(
    () => ({
      fetchProtected: Ve().fetchProtected,
      jobId: h,
      jobPayload: S,
      manifestPayload: T,
      sourceUrl: M.sourceUrl,
      translatedUrl: M.translatedUrl,
      sourceOnly: p
    }),
    [h, S, T, M.sourceUrl, M.translatedUrl, p]
  );
  return {
    jobId: h,
    jobStatus: E,
    workflow: `${(S == null ? void 0 : S.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: I,
    documentId: w,
    sessionIdentity: s,
    sourceOnly: g,
    mode: k,
    setMode: v,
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
    download: B,
    refreshJobArtifacts: R,
    refreshJobStatus: x,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: C
  };
}
const Ih = 160, Ah = 8, Nh = 0;
function _h() {
  const e = A(null), [t, n] = N(null), [r, o] = N(Nh), s = _((a) => {
    e.current = a, n(a);
  }, []);
  return D(() => {
    const a = t;
    if (!a || typeof ResizeObserver > "u")
      return;
    const i = (l) => {
      !Number.isFinite(l) || l < Ih || o((u) => Math.abs(u - l) < Ah ? u : l);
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
function Lh(e) {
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
const Yr = { source: 0, translated: 0 };
function $h(e, t) {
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
    pages: Yr
  })), [h, w] = N(() => ({ identity: l, tick: 0 })), g = d.identity === l ? d.pages : Yr, p = h.identity === l ? h.tick : 0, k = Lh({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!s,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: v } = k, b = _((x, M) => {
    u.current === l && f((C) => {
      const B = C.identity === l ? C.pages : Yr;
      return B[M] === x && C.identity === l ? C : {
        identity: l,
        pages: { ...B, [M]: x }
      };
    });
  }, [l]), y = A(null), S = _(() => {
    y.current && clearTimeout(y.current);
    const x = l;
    y.current = setTimeout(() => {
      y.current = null, u.current === x && w((M) => ({
        identity: x,
        tick: M.identity === x ? M.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  D(() => (y.current && (clearTimeout(y.current), y.current = null), f((x) => x.identity === l && x.pages.source === 0 && x.pages.translated === 0 ? x : { identity: l, pages: { source: 0, translated: 0 } }), w((x) => x.identity === l && x.tick === 0 ? x : { identity: l, tick: 0 }), () => {
    y.current && (clearTimeout(y.current), y.current = null);
  }), [l]);
  const T = W(
    () => Math.max(g.source, g.translated),
    [g]
  ), E = v === "translated" ? g.translated : g.source || g.translated, I = t == null ? void 0 : t.userZoom, P = t == null ? void 0 : t.shellWidth, R = `${l}-${p}-${I}-${n}-${g.source}-${g.translated}-${P}`;
  return {
    ...k,
    numPagesByPane: g,
    hudNumPages: T,
    primaryNumPages: E,
    metricsTick: p,
    onNumPages: b,
    onMetrics: S,
    rowSyncRevision: R
  };
}
const Ae = "data-reader-page", _e = "data-reader-pane", Nr = "data-natural-height", Vc = "reader-react-root", ms = "reader-react-grid", Xc = "reader-react-scroll-shell", Ze = "reader-react-pdf-pane", Yc = "reader-react-pdf-page", vr = "reader-react-pdf-page-placeholder", ps = "reader-react-pdf-page-slot";
function Ot(e, t) {
  const n = e != null ? `[${Ae}="${e}"]` : `[${Ae}]`;
  return t ? `${n}[${_e}="${t}"]` : n;
}
function _r() {
  return `.${ps}[${Ae}]`;
}
function Lr(e) {
  return Number(e.getAttribute(Ae));
}
const Jc = 0.25, kr = 1, Ch = 0.05, jn = 0.5, Oh = 16, Dh = 8, Gc = Oh + Dh, Bh = 720;
function nn() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Zc(e) {
  return Number.isFinite(e) && e < Bh;
}
function en(e, t = Number.POSITIVE_INFINITY) {
  return Zc(t) && (e === "source" || e === "translated") ? kr : jn;
}
function St(e) {
  return Number.isFinite(e) ? Math.min(kr, Math.max(Jc, e)) : jn;
}
function _n(e, t) {
  const n = St(Number(e) + t * Ch);
  return Math.round(n * 100) / 100;
}
function Fh(e) {
  return Math.round(St(e) * 100);
}
function Qc(e) {
  const n = (Number(e) || 0) - Gc;
  return Math.max(160, Math.floor(n));
}
function zh(e, t = jn) {
  const n = St(t);
  return Qc((Number(e) || 0) * n);
}
function Hh(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${_e}]`)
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
const Uh = 8;
function jh(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Uh ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const el = 200, gs = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], ka = "wove";
function Wh(e) {
  var t;
  return (t = gs.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const qh = 960;
function Kh(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function Vh(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < qh ? "off" : e;
}
function kn(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Xh(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Sa(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), s = Xh(kn(e, n) + t, n);
  return Math.min(o, Math.max(1, s));
}
const Yh = [
  "markdown",
  "annotations",
  "whiteboard"
], Jh = Yh;
function tl(e) {
  return Jh.includes(e);
}
const Gh = "retainpdf:reader:view:v1:", Ta = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), Zh = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function nl() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Ao(e) {
  return `${e || ""}`.trim();
}
function Qh({
  documentId: e,
  jobId: t
}) {
  const n = Ao(e);
  if (n) return `document:${n}`;
  const r = Ao(t);
  return r ? `job:${r}` : "";
}
function rl(e) {
  const t = Ao(e);
  return t ? `${Gh}${t}` : "";
}
function em(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function tm(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!Ta.has(t) || !Ta.has(n) || t === n))
    return { left: t, right: n };
}
function nm(e) {
  return e === null ? null : tl(e) ? e : void 0;
}
function rm(e) {
  return Zh.has(e) ? e : void 0;
}
function ol(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = em(t.anchor), r = Number(t.zoom), o = rm(t.mode), s = Kh(t.spread), a = Wh(t.bookPaper), i = tm(t.splitLayout), c = nm(t.assistantPanel);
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
function je(e, t = nl()) {
  const n = rl(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? ol(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Dt(e, t, n = nl()) {
  const r = rl(e);
  if (!r || !n) return null;
  const o = je(e, n), s = ol({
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
function om(e, t, n = "") {
  var f;
  const [r, o] = N(() => {
    var h;
    return ((h = je(n)) == null ? void 0 : h.zoom) ?? en(e, nn());
  }), s = A(r), a = A(n);
  s.current = r;
  const i = A(1), c = A(((f = je(n)) == null ? void 0 : f.zoom) !== void 0);
  D(() => {
    var g;
    if (a.current === n) return;
    a.current = n;
    const h = (g = je(n)) == null ? void 0 : g.zoom;
    c.current = h !== void 0;
    const w = h ?? en(e, nn());
    i.current = 1, s.current = w, o(w);
  }, [e, n]), D(() => {
    if (c.current) return;
    const h = en(e, nn()), w = s.current;
    Math.abs(h - w) < 5e-4 || (i.current = 1, s.current = h, o(h));
  }, [e]);
  const l = _((h, w) => {
    const g = St(h), p = s.current;
    Math.abs(g - p) < 5e-4 || (i.current = (w == null ? void 0 : w.keepScroll) === !1 ? 1 : g / (p || 1), s.current = g, c.current = !0, Dt(a.current, { zoom: g }), o(g));
  }, []), u = _((h) => {
    l(_n(s.current, h));
  }, [l]), d = _((h) => {
    l(en(h));
  }, [l]);
  return Ee(() => {
    const h = i.current;
    Math.abs(h - 1) < 1e-3 || (i.current = 1, Hh(t == null ? void 0 : t.current, h));
  }, [r, t]), { userZoom: r, onZoomChange: l, stepZoom: u, resetZoom: d };
}
function sm(e, t) {
  const [n, r] = N(() => {
    var u;
    return ((u = je(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = A(n === "off" ? "cover" : n), s = A(e), a = A(n);
  a.current = n;
  const i = A(t);
  i.current = t, D(() => {
    var d;
    if (s.current === e) return;
    s.current = e;
    const u = ((d = je(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const c = _((u) => {
    var d;
    u !== a.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), a.current = u, Dt(s.current, { spread: u }), r(u));
  }, []), l = _(() => {
    c(a.current === "off" ? o.current : "off");
  }, [c]);
  return { spread: n, setSpread: c, toggleSpread: l };
}
const am = 160, im = 3e-3, Ea = 50, cm = 16, lm = 800;
function um(e, t = 0) {
  const n = t === 1 ? cm : t === 2 ? lm : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Ea, Math.min(Ea, r));
  return Math.exp(-o * im);
}
function dm(e, t, n = 0) {
  return St(e * um(t, n));
}
function fm(e) {
  return Math.round(St(e) * 100) / 100;
}
function hm(e, t, n) {
  const r = St(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return St(t) / r;
  const s = (o + Gc) / r;
  return Qc(s * St(t)) / o;
}
function mm(e) {
  return Array.from(e.querySelectorAll(_r()));
}
function pm(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function gm(e, t, n) {
  let r = null;
  for (const a of mm(e)) {
    const i = a.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = pm(i, t, n);
    if ((!r || c < r.distance) && (r = { el: a, rect: i, distance: c }), c === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: s } = r;
  return {
    page: o.getAttribute(Ae) || "",
    pane: o.getAttribute(_e) || "",
    fracX: (t - s.left) / s.width,
    fracY: (n - s.top) / s.height,
    clientX: t,
    clientY: n,
    pageWidth: s.width
  };
}
function ym(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function sl(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${_r()}[${Ae}="${t.page}"][${_e}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, s = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(s) >= 0.5 && (ym(n, e).scrollLeft += s);
}
function bm(e, t, n, r) {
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
const wm = 600, vm = 1e3;
function km(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const s = new r.ResizeObserver(() => {
    o || sl(e, t);
  });
  s.observe(n);
  const a = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, a, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), vm);
  function l() {
    if (!o) {
      o = !0, s.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, a, { capture: !0 });
    }
  }
  return l;
}
function Sm(e, t, n) {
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
      const d = fm(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        gn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        a.current === f && (a.current = null, gn(f.grid));
      }, wm), a.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var h, w;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = s.current;
      if (!d) {
        (h = i.current) == null || h.call(i), i.current = null;
        const g = a.current;
        g && (g.fallback && clearTimeout(g.fallback), a.current = null, gn(g.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: gm(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, s.current = d;
      }
      d.target = dm(d.target, u.deltaY, u.deltaMode);
      const f = hm(d.start, d.target, ((w = d.anchor) == null ? void 0 : w.pageWidth) ?? 0);
      d.grid = bm(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, am);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = s.current;
      s.current = null, u != null && u.timer && clearTimeout(u.timer), gn((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Ee(() => {
    var l;
    const c = a.current;
    c && (a.current = null, c.fallback && clearTimeout(c.fallback), gn(c.grid), !(!e || !c.anchor) && (sl(e, c.anchor), (l = i.current) == null || l.call(i), i.current = km(e, c.anchor)));
  }, [t, e]);
}
function Tm(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = A(t), s = A(n), a = A(r);
  return o.current = t, s.current = n, a.current = r, { setModeKeepingPage: _((c) => {
    c !== o.current && (a.current(), s.current(c));
  }, []) };
}
const ys = 56;
function al(e, t = ys) {
  return e.getBoundingClientRect().top + t;
}
function il(e, t) {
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
  const s = n.getBoundingClientRect(), a = s.height > 0 ? s.height : 1, i = Math.min(1, Math.max(0, (t - s.top) / a));
  return { el: n, page: o, fraction: i };
}
function rn(e, t, n = ys) {
  if (!e)
    return null;
  const r = Ot(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const a = al(e, n), i = il(o, a);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Bt(e, t, n = "auto", r, o = ys) {
  if (!e || !t)
    return !1;
  const s = Math.max(1, Math.floor(Number(t.page) || 1)), a = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(Ot(s, r))), i || (i = e.querySelector(Ot(s))), !i)
    return !1;
  const c = e.getBoundingClientRect(), l = i.getBoundingClientRect();
  if (c.height <= 0 || l.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = l.height > 0 ? l.height : i.offsetHeight, d = e.scrollTop + (l.top - c.top), f = Math.max(0, d + a * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function Em(e, t, n = "smooth", r) {
  return Bt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function No(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let s = !1, a = !1;
  const i = [], c = () => {
    var u;
    if (s) return;
    Bt(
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
function xm(e, t, n) {
  return No(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function cl(e, t) {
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
function Mm(e, t, n = !0, r = "", o) {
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
    const d = Ot(void 0, o), f = () => {
      if (c) return;
      const g = Array.from(i.querySelectorAll(d));
      if (!g.length)
        return;
      const p = al(i), k = il(g, p);
      k && a(k.page);
    }, h = () => {
      c || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, w = () => {
      if (c) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        l = setTimeout(w, 120);
        return;
      }
      f(), i.addEventListener("scroll", h, { passive: !0 });
    };
    return w(), () => {
      c = !0, l && clearTimeout(l), u && cancelAnimationFrame(u), i.removeEventListener("scroll", h);
    };
  }, [e, t, n, r, o]), s;
}
const Rm = `canvas, .react-pdf__Page, .${Yc}, .${vr}`, xa = /* @__PURE__ */ new WeakMap();
function Pm(e) {
  const t = Number(e.getAttribute(Nr));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = xa.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(Rm), xa.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function Im(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function Am(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(_r()).forEach((r) => {
    const o = Lr(r);
    if (!Number.isFinite(o) || o < 1) return;
    const s = Pm(r);
    if (s <= 0) return;
    const a = t.get(o) || { height: 0, count: 0 };
    a.height = Math.max(a.height, s), a.count += 1, t.set(o, a);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function Nm(e, t, n = "", r) {
  const [o, s] = N(() => /* @__PURE__ */ new Map()), a = A(o), i = A(r);
  return i.current = r, Ee(() => {
    if (!t) {
      a.current.size !== 0 && (a.current = /* @__PURE__ */ new Map(), s(a.current));
      return;
    }
    let c = !1, l = 0, u = !1, d = !1;
    const f = () => {
      var S;
      if (c) return;
      const b = e.current;
      if (!b) return;
      const y = Am(b);
      Im(a.current, y) || (a.current = y, s(y)), u && !d && (d = !0, (S = i.current) == null || S.call(i));
    }, h = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    h();
    const w = window.setTimeout(h, 100), g = window.setTimeout(() => {
      u = !0, h();
    }, 300), p = window.setTimeout(h, 700), k = e.current;
    let v = null;
    return k && typeof ResizeObserver < "u" && (v = new ResizeObserver(() => h()), v.observe(k)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(w), window.clearTimeout(g), window.clearTimeout(p), v == null || v.disconnect();
    };
  }, [e, t, n]), o;
}
const _m = [0, 48, 140, 320, 560], Lm = 700, $m = [80, 200, 400], Cm = 500, Om = 50, Dm = /* @__PURE__ */ new Set([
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
]), Bm = 180, Ma = [0, 48, 140, 320, 700, 1200];
function Fm(e, t) {
  var M;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: s = "",
    restoreReady: a = !0
  } = t, i = A(
    ((M = je(s)) == null ? void 0 : M.anchor) || { page: 1, fraction: 0 }
  ), c = A(null), l = A(!1), u = A(r), d = A(null), f = A(null), h = A(null), w = A(null), g = A(s), p = A(""), k = A(n);
  k.current = n;
  const v = _(() => {
    var C;
    (C = d.current) == null || C.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), b = _(() => {
    !l.current && c.current == null || (v(), h.current != null && (clearTimeout(h.current), h.current = null), c.current = null, l.current = !1);
  }, [v]), y = _((C = !1) => {
    w.current != null && (clearTimeout(w.current), w.current = null);
    const B = () => {
      w.current = null, Dt(g.current, {
        anchor: at(i.current)
      });
    };
    C ? B() : w.current = setTimeout(B, Bm);
  }, []), S = _((C) => {
    i.current = at(C), c.current = null, h.current != null && clearTimeout(h.current), h.current = setTimeout(() => {
      h.current = null, l.current = !1;
    }, Om);
  }, []);
  D(() => {
    if (!o)
      return;
    let C = !1, B = null, O = null, F = null;
    const V = () => {
      if (C) return;
      const K = e.current;
      if (!K) {
        F = setTimeout(V, 50);
        return;
      }
      B = K, O = () => {
        if (l.current)
          return;
        const te = rn(B, k.current);
        te && (i.current = te, y());
      }, B.addEventListener("scroll", O, { passive: !0 }), l.current || O();
    };
    return V(), () => {
      C = !0, F != null && clearTimeout(F), B && O && B.removeEventListener("scroll", O);
    };
  }, [o, r, n, e, y]), D(() => {
    if (!o) return;
    const C = e.current;
    if (!C) return;
    const B = (O) => {
      O.metaKey || O.ctrlKey || O.altKey || Dm.has(O.key) && b();
    };
    return C.addEventListener("wheel", b, { passive: !0 }), C.addEventListener("touchmove", b, { passive: !0 }), window.addEventListener("keydown", B), () => {
      C.removeEventListener("wheel", b), C.removeEventListener("touchmove", b), window.removeEventListener("keydown", B);
    };
  }, [o, e, b]), Ee(() => {
    var B;
    if (g.current === s) return;
    y(!0), v(), h.current != null && (clearTimeout(h.current), h.current = null), g.current = s, p.current = "";
    const C = (B = je(s)) == null ? void 0 : B.anchor;
    i.current = C ? at(C) : { page: 1, fraction: 0 }, c.current = null, l.current = !!s, u.current = r;
  }, [s, r, y, v]), D(() => {
    var B;
    if (!o || !a || !s || p.current === s) return;
    p.current = s;
    const C = at(
      ((B = je(s)) == null ? void 0 : B.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = C, c.current = C, l.current = !0, v(), d.current = No(
      () => e.current,
      C,
      {
        behavior: "auto",
        pane: k.current,
        delaysMs: Ma,
        onDone: () => S(C)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(C);
    }, Math.max(...Ma) + 160), () => v();
  }, [o, a, s, e, S, v]), D(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, v();
      return;
    }
    const C = c.current ? at(c.current) : at(i.current);
    return l.current = !0, c.current = C, i.current = C, v(), d.current = No(
      () => e.current,
      C,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: _m,
        onDone: () => S(C)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(C);
    }, Lm), () => {
      v();
    };
  }, [r, o, n, e, S, v]), D(() => () => {
    v(), h.current != null && (clearTimeout(h.current), h.current = null), y(!0);
  }, [v, y]);
  const T = _(() => {
    const C = rn(
      e.current,
      k.current
    );
    return at(C || i.current);
  }, [e]), E = _(() => {
    l.current = !0;
    const C = rn(
      e.current,
      k.current
    ), B = at(C ?? i.current);
    return i.current = B, c.current = B, y(), B;
  }, [e, y]), I = _((C, B, O) => {
    const F = O || k.current, V = cl(C, B || 1), K = { page: V, fraction: 0 };
    i.current = K, l.current = !0, c.current = K, y(), v(), Em(e.current, V, "smooth", F), d.current = xm(
      () => e.current,
      V,
      {
        behavior: "auto",
        pane: F,
        delaysMs: $m,
        onDone: () => S(K)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(K);
    }, Cm);
  }, [e, S, v, y]), P = _(() => at(i.current), []), R = _(() => l.current, []), x = _(() => {
    if (!l.current || !c.current)
      return;
    const C = at(c.current);
    Bt(
      e.current,
      C,
      "auto",
      k.current
    );
  }, [e]);
  return {
    lockFromShell: T,
    beginModeSwitch: E,
    goToPage: I,
    getAnchor: P,
    isRestoring: R,
    repinIfRestoring: x
  };
}
function zm(e, t) {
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
function ll(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), s = `j:${r}:d:${o}`;
  return t == null ? `${s}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${s}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const Hm = [0, 80, 200, 400, 800], Um = 120, jm = 400;
function Wm(e, t, n) {
  const { enabled: r, numPages: o, goToPage: s, resolveBlockPage: a, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = A(s);
  d.current = s;
  const f = A(a);
  f.current = a;
  const h = A(i);
  h.current = i;
  const w = A(n);
  w.current = n, D(() => {
    var y, S;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const g = If(), p = zm(g, f.current);
    if (p == null && (g != null && g.blockId) && !u) return;
    const k = ll(g, p, { jobId: c, documentId: l });
    if (t.current === k)
      return;
    if (p == null) {
      t.current = k, (y = w.current) == null || y.call(w);
      return;
    }
    t.current = k, g && ((S = h.current) == null || S.call(h, g, p));
    const v = [];
    let b = 0;
    for (const T of Hm)
      b = Math.max(b, T), v.push(
        setTimeout(() => {
          d.current(p);
        }, T)
      );
    return v.push(
      setTimeout(() => {
        var T;
        (T = w.current) == null || T.call(w);
      }, b + Um)
    ), () => {
      for (const T of v) clearTimeout(T);
    };
  }, [r, o, c, l, t, u]);
}
function qm(e) {
  var s;
  const t = globalThis.window;
  if (!t || typeof ((s = t.history) == null ? void 0 : s.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Km(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: s,
    syncDebounceMs: a = jm,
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
      var k;
      const w = ((k = globalThis.location) == null ? void 0 : k.search) || "", g = Pd(w, o, u.current);
      if (f.current = o, g === null) return;
      const p = `${new URLSearchParams(g).get("block_id") || ""}`.trim();
      t.current = ll(
        { blockId: p },
        o,
        { jobId: i, documentId: c }
      ), (d.current || qm)(g);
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
function Vm(e) {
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
  Wm(s, t, o), Km(e, t, n);
}
const yn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Xm(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function Ra(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function ul(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = Ra(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = Ra(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function Ym(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = ul(r, t, n);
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
function Jm(e) {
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
function Gm(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function Zm(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Qm(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function ep(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Pa = [250, 500, 1e3, 2e3, 4e3], Jr = [80, 160, 320, 640, 1e3, 1500], Ia = [250, 500, 1e3, 2e3, 4e3, 5e3];
function _o(e, t) {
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
  return Cd(e) ? `${e.code || ""}`.trim() : "";
}
function Vn(e, t) {
  const n = bs(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function tp(e, t, n, r, o) {
  let s = null;
  for (let a = 0; ; a += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (ul(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      s = Od(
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
    const i = Jr[Math.min(a, Jr.length - 1)];
    if (await _o(i, r), a >= Jr.length + 2) throw s;
  }
}
function np({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, s] = N(yn), a = A(o), i = A("");
  a.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = Nn(l) ? l : "";
  return D(() => {
    if (!n || !c) {
      i.current = "", a.current = yn, s(yn);
      return;
    }
    const d = r === void 0 ? Dc() : r, f = i.current === c;
    if (i.current = c, !d) {
      const b = {
        ...f ? a.current : yn,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      a.current = b, s(b);
      return;
    }
    const h = new AbortController();
    let w = !1;
    const g = {
      ...f ? a.current : yn,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    a.current = g, s(g);
    const p = (b) => {
      h.signal.aborted || s((y) => {
        const S = b(y);
        return a.current = S, S;
      });
    }, k = async () => {
      let b = 0;
      for (; !h.signal.aborted; )
        try {
          const y = await d.fetchLayout(c, { signal: h.signal });
          w = !0, p((S) => ({
            ...S,
            layoutByPage: Xm(y),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (y) {
          if ((y == null ? void 0 : y.name) === "AbortError") return;
          const S = bs(y);
          if (!(S === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !S)) {
            p((E) => ({
              ...E,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: Vn(y, "实时译文暂不可用")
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
            error: Vn(y, "正在等待 OCR 版面数据")
          })), await _o(Pa[Math.min(b, Pa.length - 1)], h.signal).catch(() => {
          }), b += 1;
        }
    };
    return (async () => {
      if (await k(), !w || h.signal.aborted) return;
      let b = 0;
      for (; !h.signal.aborted; ) {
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
            afterSeq: a.current.lastSeq,
            signal: h.signal,
            onEvent: async (y) => {
              if (y.seq <= a.current.lastSeq) return;
              let S;
              try {
                S = await tp(
                  c,
                  y,
                  a.current,
                  h.signal,
                  d
                );
              } catch (T) {
                if ((T == null ? void 0 : T.name) === "AbortError" || h.signal.aborted) throw T;
                p((E) => ({
                  ...E,
                  lastSeq: Math.max(E.lastSeq, y.seq),
                  error: Vn(T, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              p((T) => {
                const E = Ym(T, y, S);
                return u ? {
                  ...E,
                  connection: "terminal",
                  jobStatus: l
                } : {
                  ...E,
                  jobStatus: l
                };
              }), b = 0;
            }
          });
        } catch (y) {
          if ((y == null ? void 0 : y.name) === "AbortError" || h.signal.aborted) return;
          p((S) => ({
            ...S,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: Vn(y, "实时译文连接已中断，正在重连")
          }));
        }
        if (h.signal.aborted) return;
        if (u) {
          p((y) => ({
            ...y,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await _o(Ia[Math.min(b, Ia.length - 1)], h.signal).catch(() => {
        }), b += 1;
      }
    })(), () => h.abort();
  }, [n, r, c, u]), o;
}
function rp(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const s of r) {
    const a = s || {}, i = `${a.value ?? ""}`.trim(), c = Number(a.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function op(e, t = !0) {
  const [n, r] = N(() => /* @__PURE__ */ new Map());
  return D(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const s = Ve().fetchRevisionGroups;
    if (!s) return;
    let a = !1;
    return s(o).then((i) => {
      !a && i && r(rp(i));
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]), n;
}
const sp = 4500;
function ap(e) {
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
const ip = /* @__PURE__ */ new Set(["book", "translate"]);
function dl(e) {
  return !!(e.jobId && e.sourceUrl && ip.has(e.workflow));
}
function cp(e) {
  return !!(dl(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function lp() {
  const e = Ph(), t = dl({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = cp({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = A({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !Nn(o) && (r.current.running = !0);
  const s = np({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: a, shellEl: i, shellWidth: c, bindShell: l } = _h(), u = op(e.jobId, !e.sourceOnly), d = Qh({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: h, onZoomChange: w } = om(e.mode, a, d);
  Sm(i, h, w);
  const g = $h(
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
  ), p = A(null), { spread: k, toggleSpread: v } = sm(d, () => {
    var G;
    return (G = p.current) == null ? void 0 : G.call(p);
  }), b = Vh(k, g.compareMode, c), y = b === "off" ? e.mode : `${e.mode}:${b}`, {
    beginModeSwitch: S,
    goToPage: T,
    repinIfRestoring: E
  } = Fm(a, {
    primaryPane: g.primaryPane,
    mode: y,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: g.primaryNumPages > 0
  });
  p.current = S, D(() => {
    E();
  }, [c, E]);
  const I = Nm(
    a,
    g.compareMode,
    g.rowSyncRevision,
    E
  ), P = Mm(
    a,
    g.primaryNumPages,
    !e.boot.loading,
    `${y}-${h}-${g.metricsTick}`,
    g.primaryPane
  ), R = _((G, he) => {
    var de, se;
    const ge = Math.max(
      Number(g.hudNumPages) || 0,
      Number(g.primaryNumPages) || 0,
      Number((de = g.numPagesByPane) == null ? void 0 : de.source) || 0,
      Number((se = g.numPagesByPane) == null ? void 0 : se.translated) || 0
    );
    T(G, ge, he);
  }, [T, g.hudNumPages, g.primaryNumPages, g.numPagesByPane]), [x, M] = N(null), C = A(null), B = _((G) => {
    C.current && clearTimeout(C.current), M(G), G && (C.current = setTimeout(() => M(null), sp));
  }, []);
  D(() => () => {
    C.current && clearTimeout(C.current);
  }, []);
  const O = _((G) => {
    const he = Kr(e.regions, G);
    return he ? ca(he, g.primaryPane).page : null;
  }, [e.regions, g.primaryPane]), F = _((G, he) => {
    const ge = he || g.primaryPane, de = typeof G == "object" && G ? `${G.block_id || ""}`.trim() : "", se = typeof G == "object" && G ? `${G.image_url || ""}`.trim() : "", Re = typeof G == "object" && G ? G.page_idx != null ? Number(G.page_idx) + 1 : G.page != null ? Number(G.page) : null : typeof G == "number" ? G + 1 : null, ye = Ad(e.regions, se, Re) || Kr(e.regions, de) || (typeof G == "object" ? Nd(e.regions, G) : null);
    let be = ye ? ca(ye, ge).page : null;
    be == null && (be = ap(G)), !(be == null || be < 1) && (B(ye), R(be, ge));
  }, [B, R, g.primaryPane, e.regions]);
  Vm({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: g.hudNumPages || 0,
    currentPage: P,
    goToPage: R,
    resolveBlockPage: O,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (G) => {
      B(Kr(e.regions, G.blockId));
    }
  });
  const { setModeKeepingPage: V } = Tm({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: S
  });
  D(() => {
    B(null);
  }, [f, B]);
  const K = !e.boot.loading && !e.boot.failed, te = W(() => ({ bindShell: l, shellEl: i, shellWidth: c, shellRef: a }), [l, i, c, a]), ee = W(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), re = W(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: h,
    onZoomChange: w,
    spread: k,
    layoutSpread: b,
    toggleSpread: v,
    shell: te,
    panes: g,
    sessionFiles: ee,
    rowHeights: I,
    goToPage: R,
    activeRegion: x,
    jumpToAnchor: F,
    setModeKeepingPage: V,
    download: e.download,
    showHud: K,
    viewStateKey: d,
    liveTranslation: s,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, te, g, ee, I, R, x, F, V, K, h, w, k, b, v, d, s, n, u]);
  return W(() => ({
    ...re,
    currentPage: P
  }), [re, P]);
}
const up = [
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
], dp = [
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
function fp(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of up)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function hp(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const mp = ".reader-notes-panel";
function Ln(e) {
  return e instanceof Element ? !!e.closest(mp) : !1;
}
function pp(e) {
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
    const w = (g) => {
      var v, b;
      if (g.defaultPrevented || g.metaKey || g.ctrlKey || g.altKey || hp(g.target) || Ln(g.target))
        return;
      const p = g.key, k = fp(p);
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
            k.action === "zoom-reset" ? (v = f.current) == null || v.zoomReset() : (b = f.current) == null || b.zoomBy(k.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (k.action) {
            case "zoom-in":
              s(_n(o, 1));
              return;
            case "zoom-out":
              s(_n(o, -1));
              return;
            case "zoom-reset":
              s(en(t, nn()));
              return;
            case "next-page":
              c(Sa(a, 1, u, i));
              return;
            case "prev-page":
              c(Sa(a, -1, u, i));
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
const gp = "retainpdf:soft-reader-close";
function yp() {
  return new URL("./index.html", window.location.href).href;
}
function bp() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: gp },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function wp(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function vp() {
  if (!(typeof window > "u") && !bp()) {
    if (wp(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(yp());
  }
}
function kp({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: s
}) {
  return /* @__PURE__ */ m("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: s });
}
function Sp({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ L(kp, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), vp();
  }, children: [
    /* @__PURE__ */ m(kc, { className: "reader-close-home-icon", ...ke, "aria-hidden": !0 }),
    /* @__PURE__ */ m("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const Tp = 3e3, Ep = 8;
async function xp(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function Mp(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function Rp(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = Tp;
  const r = [], o = (a, i, c) => {
    const l = [];
    for (let u = 0; u < a.length && n > 0; u += 1) {
      const d = a[u], f = Mp(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const h = c ? `${c}.${u}` : `${u}`, w = { id: h, title: f, page: null, level: i, children: [] };
      r.push({ node: w, dest: d.dest }), l.push(w), i < Ep && Array.isArray(d.items) && d.items.length && (w.children = o(d.items, i + 1, h));
    }
    return l;
  }, s = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: a, dest: i }) => {
    a.page = await xp(e, i);
  })), s;
}
function ws(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function Pp(e, t) {
  let n = null;
  for (const r of ws(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
function Ip(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const s of e) {
    const a = Lr(s.target);
    if (!Number.isInteger(a) || a < 1) continue;
    const i = t(a);
    i && i !== s.target || n.set(a, s.isIntersecting);
  }
  const r = [], o = [];
  for (const [s, a] of n) (a ? r : o).push(s);
  return { entering: r, leaving: o };
}
const vt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), Ap = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, Np = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, _p = {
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
}, Aa = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function Na(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, s) => Aa(o ?? s ?? "", Ap)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, s) => Aa(o ?? s ?? "", Np)).replace(/\\([a-zA-Z]+)/gu, (r, o) => _p[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function Lp(e) {
  return vt(e.translatedBlockText) || vt(e.translated.text) || vt(e.source.text);
}
const $p = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function Cp(e) {
  const t = [];
  for (const n of e) {
    if (!$p(n)) continue;
    const r = Na(Lp(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const s = t[t.length - 1];
    if (s && s.text === r && s.page === o) continue;
    const a = Na(vt(n.source.text));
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
const Op = 24, Dp = 60;
function _a(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Op), o = Math.min(e.length, n + t.length + Dp), s = r > 0 ? "…" : "";
  return { snippet: `${s}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: s.length + n - r, length: t.length };
}
function Bp(e, t, n = 200) {
  const r = vt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const s of e) {
    const a = Number(s.source.page);
    if (!Number.isFinite(a) || a < 1) continue;
    const i = vt(s.translatedBlockText) || vt(s.translated.text), c = i ? _a(i, r) : null, l = c ?? _a(vt(s.source.text), r);
    if (l && (o.push({ itemId: s.itemId, page: a, side: c ? "translated" : "source", ...l }), o.length >= n))
      break;
  }
  return o;
}
function Xn(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function Sn(e, t) {
  const n = vt(t).toLowerCase();
  if (!n || !e) return Xn(e || "");
  const r = e.toLowerCase();
  let o = "", s = 0;
  for (let a = r.indexOf(n); a >= 0; a = r.indexOf(n, a + n.length))
    o += `${Xn(e.slice(s, a))}<mark class="reader-find-mark">${Xn(e.slice(a, a + n.length))}</mark>`, s = a + n.length;
  return o + Xn(e.slice(s));
}
function Fp(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const zp = /^data-[a-z0-9-]+$/;
function La(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Hp(e, t, n = "") {
  if (!t.length) return Sn(e, n);
  const r = t.filter((a) => a.end > a.start && a.start >= 0 && a.end <= e.length).map((a, i) => ({ mark: a, order: i })).sort((a, i) => a.mark.start - i.mark.start || a.order - i.order).map(({ mark: a }) => a);
  let o = "", s = 0;
  for (const a of r) {
    if (a.start < s) continue;
    o += Sn(e.slice(s, a.start), n);
    const i = Object.entries(a.attrs ?? {}).filter(([c]) => zp.test(c)).map(([c, l]) => ` ${c}="${La(l)}"`).join("");
    o += `<mark class="${La(a.className)}"${i}>${Sn(e.slice(a.start, a.end), n)}</mark>`, s = a.end;
  }
  return o + Sn(e.slice(s), n);
}
function Oe(e) {
  return typeof e == "string" ? e : "";
}
function Up(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function jp(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Wp(e) {
  return {
    source: Oe(e == null ? void 0 : e.source_text) || Oe(e == null ? void 0 : e.unit_source_text),
    translated: Oe(e == null ? void 0 : e.protected_translated_text) || Oe(e == null ? void 0 : e.translated_text)
  };
}
const qp = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function fl(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Kp(e) {
  const t = fl(e).sort((r, o) => Oe(r.ts).localeCompare(Oe(o.ts)));
  return t.length ? [
    { text: Oe(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Oe(r.new_text),
      label: qp[Oe(r.source)] || Oe(r.source) || "修订",
      ts: Oe(r.ts),
      reason: Oe(r.reason)
    }))
  ].reverse() : [];
}
function Vp(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Xp(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Oe(r.finished_at) || Oe(n.finished_at) || "";
}
function Yp(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = fl(e).sort((s, a) => Oe(s.ts).localeCompare(Oe(a.ts)));
  for (const s of o) {
    const a = new Date(Oe(s.ts)).getTime(), i = Oe(s.reader_item_id) || Oe(s.item_id);
    !i || Number.isNaN(a) || a <= r || n.set(i, Oe(s.new_text));
  }
  return n;
}
const Jp = {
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
function Gp(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Jp[Oe(n.kind)] || Oe(n.kind) || "问题", o = Oe(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const Zp = /* @__PURE__ */ new Set(["text", "formula"]);
function vs(e) {
  return Zp.has(e);
}
function hl(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || vs(We(n));
}
function Qp(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !vs(We(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const eg = 300, tg = 72;
function ng(e, t) {
  if (e.width >= eg && e.height >= tg)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, s = e.top + e.height + o;
  return t.height - s >= 260 ? { mode: "popout", left: r, width: n, top: s } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const rg = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function og(e, t, n) {
  return e.flatMap((r) => {
    if (!rg.has(We(r.region))) return [];
    const o = et(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function $a(e, t, n) {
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
async function sg(e) {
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
const ag = "reader-text-hover-copy", ig = "reader-text-hover-edit", cg = "reader-text-hover-zoom", lg = "reader-text-hover-id";
function ug(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const ml = "reader-text-hover-tools";
function Yn({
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
const dg = 26, fg = 220;
function hg(e, t = fg) {
  return e.height < dg * 2 || e.width < t;
}
function mg({ state: e }) {
  return /* @__PURE__ */ m(e === "copied" ? yr : e === "failed" ? mt : is, { ...Ie, "aria-hidden": !0 });
}
function pg({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: s,
  placement: a,
  tailTop: i = 0
}) {
  const [c, l] = N("idle"), [u, d] = N("idle"), [f] = N(() => ug()), h = A([]), w = (e == null ? void 0 : e.itemId) || "";
  if (D(() => {
    l("idle"), d("idle");
    const S = h.current;
    return () => {
      S.forEach((T) => window.clearTimeout(T)), h.current = [];
    };
  }, [w]), !e) return null;
  const g = _d(e.highlight.region, t), p = We(e.highlight.region), k = (S, T) => async (E) => {
    E.preventDefault(), E.stopPropagation();
    const I = await sg(S);
    T(I ? "copied" : "failed"), h.current.push(window.setTimeout(() => T("idle"), 1200));
  }, v = p === "formula" ? "复制 LaTeX" : "复制", b = s || e.rect, y = a || (hg(b) ? "outside" : "inside");
  return /* @__PURE__ */ m("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ m(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": p,
      style: b,
      children: /* @__PURE__ */ L(
        "div",
        {
          className: ml,
          "data-placement": y,
          style: y === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ m(
              Yn,
              {
                className: lg,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: k(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && vs(p) ? /* @__PURE__ */ m(
              Yn,
              {
                className: ig,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ m(Sc, { ...Ie, "aria-hidden": !0 })
              }
            ) : null,
            g ? /* @__PURE__ */ m(
              Yn,
              {
                className: ag,
                state: c,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: c === "copied" ? "已复制" : c === "failed" ? "复制失败" : v,
                onClick: k(g, l),
                children: /* @__PURE__ */ m(mg, { state: c })
              }
            ) : null,
            o ? /* @__PURE__ */ m(
              Yn,
              {
                className: cg,
                state: "idle",
                label: "放大看这一块",
                title: p === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ m(zd, { ...Ie, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function gg(e, t) {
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
function yg(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const s of e.blocks) {
    const a = t.itemsById.get(s.item_id);
    if (!(a != null && a.translated_text)) continue;
    const i = et(
      gg(e, s),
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
const bg = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', wg = 256, bn = /* @__PURE__ */ new Map();
function vg(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function pl(e) {
  const t = `${e || ""}`, { text: n, slots: r } = $c(t, { bareLatex: !0 }), o = vg(n), s = vf(o, r);
  if (!r.length)
    return { fallbackHtml: s, richHtml: Promise.resolve(s), hasMath: !1 };
  let a = bn.get(t);
  if (!a && (a = Cc(o, r), bn.set(t, a), bn.size > wg)) {
    const i = bn.keys().next().value;
    i !== void 0 && bn.delete(i);
  }
  return { fallbackHtml: s, richHtml: a, hasMath: !0 };
}
function Gr(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function wt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function kg(e, t) {
  const n = e.typography, r = wt(t) || 1, o = wt(n == null ? void 0 : n.font_size_pt), s = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), a = e.rect.height / Math.max(1.28, s * 1.18), i = Gr(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(a, i * r)), l = wt(n == null ? void 0 : n.fit_min_font_size_pt), u = wt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), h = o ? o * r : c, w = wt(n == null ? void 0 : n.leading_em), g = [
    wt(n == null ? void 0 : n.padding_top_pt) || 0,
    wt(n == null ? void 0 : n.padding_right_pt) || 0,
    wt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    wt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((p) => p * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || bg,
    fontSizePx: Math.max(d, Math.min(f, h)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: w ? 1 + w : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (Gr(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : Gr(e.kind) ? "center" : "justify",
    padding: g,
    exact: !!o
  };
}
function Sg(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: s } = r, a = /* @__PURE__ */ new Map(), i = (d) => {
    const f = a.get(d);
    if (f !== void 0) return f;
    const { width: h, height: w } = e(d), g = h <= t + 0.5 && w <= n + 0.5;
    return a.set(d, g), g;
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
const Tg = 512, wn = /* @__PURE__ */ new Map();
let Lo = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Lo += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Lo += 1;
}));
function Eg(e, t, n, r) {
  return [
    Lo,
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
  const n = A(null), r = W(
    () => pl(e.translatedText),
    [e.translatedText]
  ), [o, s] = N(r.fallbackHtml), a = W(
    () => kg(e, t),
    [e, t]
  );
  D(() => {
    let d = !0;
    return s(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && s(f);
    }), () => {
      d = !1;
    };
  }, [r]), Ee(() => {
    const d = n.current;
    if (!d) return;
    const [f, h, w, g] = a.padding, p = Math.max(1, e.rect.width - g - h), k = Math.max(1, e.rect.height - f - w), v = Eg(o, p, k, a);
    let b = wn.get(v);
    if (b === void 0 && (b = Sg(
      (y) => (d.style.fontSize = `${y}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      p,
      k,
      {
        minFontSizePx: a.minFontSizePx,
        maxFontSizePx: a.maxFontSizePx,
        requestedFontSizePx: a.fontSizePx,
        exact: a.exact
      }
    ), wn.set(v, b), wn.size > Tg)) {
      const y = wn.keys().next().value;
      y !== void 0 && wn.delete(y);
    }
    d.style.fontSize = `${b.toFixed(2)}px`;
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
function xg({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = W(
    () => yg(e, t, n, r),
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
const Mg = un(xg);
function Rg({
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
            kind: We(s.highlight.region),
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
const Pg = un(Rg), gl = 24, Rt = gl * 2 + 4, kt = 24, Ig = 4, Ag = 6, Ft = (e) => e.left + e.width, _t = (e) => e.top + e.height;
function Tn(e, t) {
  const n = Math.min(Ft(e), Ft(t)) - Math.max(e.left, t.left), r = Math.min(_t(e), _t(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Ca = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= Ft(t) && r >= t.top && r <= _t(t);
}, Ng = (e) => e.height > 40 && e.height > e.width * 2.5;
function _g(e, t, n) {
  if (!t.length || e.height < kt || e.width < n + 8) return null;
  const r = Math.max(...t.map(_t)), o = Ft(e) - 4 - n;
  for (const s of [r, _t(e) - 2]) {
    const a = Math.max(e.top, s - kt), i = { left: o, top: a, width: n, height: kt };
    if (!t.some((c) => Tn(i, c) > 0)) return a - e.top;
  }
  return null;
}
function Lg(e, t) {
  const n = [], r = (s) => {
    const a = gl + Ig, i = e.top - 2;
    n.push({ placement: "side-right", overhang: s, box: { left: Ft(e), top: i, width: a, height: Rt } }), n.push({ placement: "side-left", overhang: s, box: { left: e.left - a, top: i, width: a, height: Rt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - kt - 3, width: Rt, height: kt + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: _t(e), width: Rt, height: kt + 3 } }), r(!0);
  const o = _g(e, t, Rt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: Ft(e) - 4 - Rt, top: e.top + o, width: Rt, height: kt } }), n;
}
function $g(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: s = [] } = e, a = s.filter((v) => v.width > 0 && v.height > 0 && !Ng(v)), i = a.filter((v) => Ca(v, t)), c = a.filter((v) => !Ca(v, t)), l = n.filter((v) => v !== t && Tn(v, t) < t.width * t.height * 0.5), u = Lg(t, i).filter(({ box: v, overhang: b }) => {
    const y = b ? Ag : 0;
    return v.left >= -y && Ft(v) <= r + y && v.top >= 0 && _t(v) <= o;
  }), d = ({ placement: v, tailTop: b }) => b === void 0 ? { placement: v } : { placement: v, tailTop: b }, f = ({ box: v }) => !c.some((b) => Tn(v, b) > 0), h = u.filter((v) => v.placement !== "tail"), w = h.find((v) => f(v) && !l.some((b) => Tn(v.box, b) > 0));
  if (w) return d(w);
  const g = h.find(f) || u.find((v) => v.placement === "tail" && f(v));
  if (g) return d(g);
  let p = null, k = Number.POSITIVE_INFINITY;
  for (const v of u) {
    const b = c.reduce((y, S) => y + Tn(v.box, S), 0);
    b < k && (p = v, k = b);
  }
  return p ? d(p) : { placement: "outside" };
}
function Cg(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const s = o === "outside" ? r.top - kt - 3 : _t(r);
  return t >= r.left - 4 && t <= r.left + Rt + 4 && n >= s && n <= s + kt + 3;
}
const Zr = (e) => e.left + e.width, Qr = (e) => e.top + e.height;
function Og(e, t, n = 3, r = 6) {
  let o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > Zr(e) || d < e.top || d > Qr(e) || (o = Math.min(o, l.left), s = Math.min(s, l.top), a = Math.max(a, Zr(l)), i = Math.max(i, Qr(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, s - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(Zr(e) + r, a + n) - c.left, c.height = Math.min(Qr(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function Dg(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function Bg(e, t, n, r) {
  const [o, s] = N(null);
  return Ee(() => {
    if (!t) {
      s(null);
      return;
    }
    const a = e.current, i = a ? Dg(a) : [], c = We(t.highlight.region) === "figure", l = i.length && !c ? Og(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (a == null ? void 0 : a.clientHeight) || Number.POSITIVE_INFINITY;
    s({ rect: l, ...$g({ frame: l, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function $r(e) {
  return e.isComposing || e.keyCode === 229;
}
function Fg({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [s, a] = N(null), [i, c] = N(!1), [l, u] = N([]), [d, f] = N(""), [h, w] = N(""), [g, p] = N(!1), [k, v] = N(null), [b, y] = N([]), S = r.drafts, T = r.generation, E = _(async (x, M) => {
    if (e)
      try {
        u(Kp(await e.fetchRevisions(x, M)));
      } catch {
        u([]);
      }
  }, [e]);
  D(() => {
    if (a(null), u([]), v(null), y([]), w(""), !e || !t || !n) return;
    let x = !1;
    return c(!0), e.loadItem(t, n).then((M) => {
      if (x) return;
      const C = M == null ? void 0 : M.item;
      if (!C) throw new Error("找不到这一段的译文。");
      const B = `${(M == null ? void 0 : M.item_id) || n}`, { source: O, translated: F } = Wp(C);
      a({ readerItemId: n, itemId: B, source: O, current: F }), f(S.get(n) ?? F);
    }).catch((M) => {
      x || v({ tone: "error", message: (M == null ? void 0 : M.message) || "读取这段译文失败。" });
    }).finally(() => {
      x || c(!1);
    }), E(t, n), () => {
      x = !0;
    };
  }, [e, t, n, E]);
  const I = _((x) => {
    f(x), n && S.set(n, x);
  }, [n, S]), P = _(async (x, M) => {
    if (!e || !s || g) return !1;
    const C = x ?? d;
    if (!C.trim()) return !1;
    p(!0), v(null), y([]);
    try {
      const B = await e.revise(t, s.itemId, {
        translated_text: C,
        source: "user",
        reason: (M ?? h).trim() || "在阅读页手动修改",
        ...T.current != null ? { expected_generation: T.current } : {}
      }), O = Number(B == null ? void 0 : B.generation);
      return Number.isFinite(O) && (T.current = O), S.delete(s.readerItemId), a({ ...s, current: C }), f(C), w(""), (B == null ? void 0 : B.changed) === !1 ? v({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(s.readerItemId, C), v({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), E(t, s.readerItemId), !0;
    } catch (B) {
      const O = B;
      return (O == null ? void 0 : O.reason) === "generation_mismatch" && (T.current = null), v({ tone: "error", message: (O == null ? void 0 : O.message) || "保存失败，请稍后再试。" }), y(Gp(O == null ? void 0 : O.issues)), !1;
    } finally {
      p(!1);
    }
  }, [e, s, g, d, h, t, o, E, S, T]), R = _(() => {
    n && S.delete(n);
  }, [n, S]);
  return {
    loading: i,
    loaded: (s == null ? void 0 : s.readerItemId) === n ? s : null,
    history: l,
    draft: d,
    setDraft: I,
    reason: h,
    setReason: w,
    saving: g,
    status: k,
    issues: b,
    save: P,
    discardDraft: R
  };
}
const yl = "reader-inline-edit";
function zg({ text: e }) {
  const [t, n] = N("");
  return D(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const s = pl(e);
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
function Hg({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: s
}) {
  var R;
  const a = e.itemId, i = Fg({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: a,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = N(!1), [u, d] = N(!1), f = A(null), h = ng(e.rect, t), w = W(() => Qp(o), [o]), g = w.indexOf(a), { loaded: p } = i, k = i.saving || i.loading, v = n.blockedReason, b = !p || i.draft === p.current, { close: y, select: S } = n, T = _((x) => {
    const M = w[g + x];
    M && (S(M), s == null || s(M));
  }, [w, g, S, s]), E = _(() => {
    i.discardDraft(), y();
  }, [i, y]), I = _(async (x, M) => {
    await i.save(x, M) && y();
  }, [i, y]);
  D(() => {
    const x = (M) => {
      !M.altKey || M.key !== "ArrowUp" && M.key !== "ArrowDown" || (M.preventDefault(), T(M.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", x), () => window.removeEventListener("keydown", x);
  }, [T]), Ee(() => {
    const x = f.current;
    if (!x) return;
    x.style.height = "auto";
    const M = h.mode === "inline" ? h.minHeight : 0;
    x.style.height = `${Math.max(M, x.scrollHeight + 2)}px`;
  }, [i.draft, p, h.mode, h.mode === "inline" ? h.minHeight : 0]);
  const P = h.mode === "inline" ? { left: h.left, top: h.top, width: h.width } : { left: h.left, width: h.width, top: h.top, bottom: h.bottom };
  return /* @__PURE__ */ L(xe, { children: [
    h.mode === "popout" ? /* @__PURE__ */ m("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ L(
      "div",
      {
        className: `${yl} is-${h.mode}`,
        style: P,
        role: "group",
        "aria-label": `改第 ${((R = n.target) == null ? void 0 : R.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": a,
        "data-inline-edit-mode": h.mode,
        onPointerDown: (x) => x.stopPropagation(),
        children: [
          r && (p != null && p.source) ? /* @__PURE__ */ m(
            J,
            {
              className: `reader-inline-edit-source${c ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: c ? "收起原文" : "展开原文",
              onClick: () => l((x) => !x),
              children: p.source
            }
          ) : null,
          v ? /* @__PURE__ */ m("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: v }) : null,
          i.loading ? /* @__PURE__ */ m("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          p ? /* @__PURE__ */ m(
            Hn,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: k || !!v,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (x) => i.setDraft(x.target.value),
              onKeyDown: (x) => {
                x.key === "Enter" && (x.metaKey || x.ctrlKey) ? (x.preventDefault(), b || I()) : x.key === "Escape" && (x.preventDefault(), E());
              }
            }
          ) : null,
          p ? /* @__PURE__ */ m(zg, { text: i.draft }) : null,
          /* @__PURE__ */ L("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ m($t, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: g <= 0, onClick: () => T(-1), children: /* @__PURE__ */ m(Hd, { ...Ie, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m($t, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: g < 0 || g >= w.length - 1, onClick: () => T(1), children: /* @__PURE__ */ m(Ud, { ...Ie, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m(
              Ar,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: k || !!v || !p,
                onChange: (x) => i.setReason(x.target.value),
                onKeyDown: (x) => {
                  $r(x.nativeEvent) || (x.key === "Enter" ? (x.preventDefault(), b || I()) : x.key === "Escape" && (x.preventDefault(), E()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ L(
              J,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((x) => !x),
                children: [
                  /* @__PURE__ */ m(jd, { ...Ie, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ m(J, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: E, children: "取消" }),
            /* @__PURE__ */ m(
              J,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: k || !!v || b || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  I();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ m("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ m("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((x) => /* @__PURE__ */ m("li", { children: x }, x)) }) : null,
          u && p && i.history.length ? /* @__PURE__ */ m("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((x, M) => {
            const C = x.text === p.current, B = [Vp(x.ts), x.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ L("li", { "data-block-edit-history": x.label, "data-current": C ? "true" : void 0, children: [
              /* @__PURE__ */ L("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ L("span", { children: [
                  B,
                  C ? "（现在用的）" : "",
                  x.reason ? ` · ${x.reason}` : ""
                ] }),
                C ? null : /* @__PURE__ */ m(
                  J,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: k || !!v,
                    onClick: () => {
                      I(x.text, `回到「${B.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ m("p", { className: "reader-inline-edit-history-text", children: x.text })
            ] }, `${x.ts}:${M}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const Oa = 6e3;
function bl(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), s = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: s - r };
}
function wl(e, t, n, r) {
  const o = e.width * t.width, s = e.height * t.height;
  let a = n * r / Math.max(1, o);
  const i = Math.max(o, s) * a;
  return i > Oa && (a *= Oa / i), {
    scale: a,
    offsetX: -e.left * t.width * a,
    offsetY: -e.top * t.height * a,
    canvasWidth: Math.max(1, Math.round(o * a)),
    canvasHeight: Math.max(1, Math.round(s * a)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (s / Math.max(1, o)))
  };
}
function Wn({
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
        const h = f.getViewport({ scale: 1 }), w = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), g = wl(n, h, r, w), p = a.current, k = p == null ? void 0 : p.getContext("2d");
        if (!p || !k) return;
        p.width = g.canvasWidth, p.height = g.canvasHeight, c({ status: "loading", cssHeight: g.cssHeight });
        const v = f.getViewport({ scale: g.scale, offsetX: g.offsetX, offsetY: g.offsetY }), b = f.render({ canvasContext: k, viewport: v });
        d = b, await b.promise, u || c({ status: "ready", cssHeight: g.cssHeight });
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
const Ug = 1600, Cr = { left: 0, top: 0, width: 1, height: 1 };
function vl(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function jg(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), s = Math.min(r(t.x), r(n.x)), a = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return a - s < 0.02 || c - i < 0.02 ? null : { left: s, top: i, width: a - s, height: c - i };
}
async function Wg(e, t, n = Cr, r = Ug) {
  const o = await e.getPage(t), s = wl(n, o.getViewport({ scale: 1 }), r, 1), a = document.createElement("canvas");
  a.width = s.canvasWidth, a.height = s.canvasHeight;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, a.width, a.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: s.scale, offsetX: s.offsetX, offsetY: s.offsetY }) }).promise, vl(a);
}
async function qg(e, t = Cr) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), s = Math.max(1, Math.round(t.height * e.height)), a = document.createElement("canvas");
  a.width = o, a.height = s;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, s, 0, 0, o, s), vl(a);
}
function Kg(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function kl(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const vn = /* @__PURE__ */ new Map(), Vg = 512;
function Da(e) {
  let t = vn.get(e);
  if (!t && (t = kf(e, !1).then(kl), vn.set(e, t), vn.size > Vg)) {
    const n = vn.keys().next().value;
    n !== void 0 && vn.delete(n);
  }
  return t;
}
function Xg(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const Ba = "rgb(40, 110, 215)", Yg = 70, Jg = 1400, Gg = 520, Zg = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function Qg(e) {
  if (Zg() || typeof e.animate != "function") return;
  const t = Xg(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var s;
    (s = r.animate) == null || s.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: Ba }, { color: Ba, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function ey(e, t, n) {
  return !t || !n ? Da(e) : n(t).then((r) => kl(r) ?? Da(e));
}
function ty({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: s = !1, loadMath: a, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = W(() => {
    const p = /* @__PURE__ */ new Map(), k = [...e.blocks, ...e.tables.flatMap((v) => v.blocks)];
    for (const v of k) for (const b of v.lines) for (const y of b.items) "tex" in y && p.set(y.tex, y.svg);
    return [...p];
  }, [e]), [d, f] = N(() => /* @__PURE__ */ new Map());
  D(() => {
    let p = !0;
    return Promise.all(u.map(async ([k, v]) => [k, await ey(k, v, a)])).then((k) => {
      p && f(new Map(k));
    }), () => {
      p = !1;
    };
  }, [u, a]);
  const h = Date.now() - o < 1500, w = A(null);
  D(() => {
    const p = w.current;
    if (!s || !p || typeof IntersectionObserver > "u") return;
    const k = [...p.querySelectorAll(".reader-layout-block")];
    for (const y of k) y.removeAttribute("data-risen");
    const v = /* @__PURE__ */ new Set(), b = new IntersectionObserver((y) => {
      for (const S of y) {
        if (!S.isIntersecting) continue;
        const T = S.target;
        T.setAttribute("data-risen", "run"), b.unobserve(T);
        const E = T.querySelectorAll(".reader-layout-line").length, I = setTimeout(() => {
          v.delete(I), T.setAttribute("data-risen", "done");
        }, Math.min(E * Yg, Jg) + Gg + 100);
        v.add(I);
      }
    }, { threshold: 0.2 });
    for (const y of k) b.observe(y);
    return () => {
      b.disconnect();
      for (const y of v) clearTimeout(y);
    };
  }, [s, e]);
  const g = (p) => {
    var k;
    `${((k = globalThis.getSelection) == null ? void 0 : k.call(globalThis)) || ""}`.trim() || Qg(p.currentTarget);
  };
  return /* @__PURE__ */ L(
    "svg",
    {
      ref: w,
      className: `reader-layout-page${s ? " is-char-rise" : ""}`,
      "data-html-page": e.index + 1,
      viewBox: `0 0 ${e.width} ${e.height}`,
      width: t,
      height: n,
      preserveAspectRatio: "none",
      style: { fontFamily: r },
      children: [
        e.erase.map((p, k) => /* @__PURE__ */ m("rect", { x: p.rect[0], y: p.rect[1], width: p.rect[2] - p.rect[0], height: p.rect[3] - p.rect[1], fill: pn(p.fill) }, `erase:${k}`)),
        e.covers.map((p, k) => /* @__PURE__ */ m(
          "rect",
          {
            x: p.rect[0],
            y: p.rect[1],
            width: p.rect[2] - p.rect[0],
            height: p.rect[3] - p.rect[1],
            fill: pn(p.fill)
          },
          `${p.block}:${k}`
        )),
        e.tables.flatMap((p) => [
          ...(p.cover ? [p.cover] : []).map((k) => /* @__PURE__ */ m("rect", { x: k.rect[0], y: k.rect[1], width: k.rect[2] - k.rect[0], height: k.rect[3] - k.rect[1], fill: pn(k.fill) }, `${p.id}:cover`)),
          ...p.rules.map((k, v) => /* @__PURE__ */ m("rect", { x: k.rect[0], y: k.rect[1], width: k.rect[2] - k.rect[0], height: k.rect[3] - k.rect[1], fill: pn(k.fill) }, `${p.id}:rule:${v}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((p) => p.blocks)].map((p, k) => {
          const v = pn(p.color);
          return /* @__PURE__ */ m(
            "g",
            {
              className: `reader-layout-block${h ? " is-arriving" : ""}`,
              "data-html-block": p.id,
              fill: v,
              fontSize: p.fontSize,
              fontWeight: p.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": k, color: v },
              children: p.lines.map((b, y) => /* @__PURE__ */ L("g", { className: "reader-layout-line", style: { "--l": y }, children: [
                c ? ny(b, c).map(([S, T], E) => /* @__PURE__ */ m(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: S,
                    y: b.baseline - p.fontSize * 0.9,
                    width: T - S,
                    height: p.fontSize * 1.2,
                    rx: p.fontSize * 0.15
                  },
                  `find:${E}`
                )) : null,
                b.items.map((S, T) => {
                  const E = `${y}:${T}`;
                  if ("tex" in S) {
                    const I = d.get(S.tex);
                    if (!I) return null;
                    const P = lh(S, b.baseline, p.fontSize);
                    return /* @__PURE__ */ m(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: S.x,
                        y: P.y,
                        width: P.width,
                        height: P.height,
                        viewBox: I.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": S.tex,
                        "data-baseline": b.baseline,
                        onClick: g,
                        dangerouslySetInnerHTML: { __html: I.inner }
                      },
                      E
                    );
                  }
                  return /* @__PURE__ */ m(
                    "text",
                    {
                      x: S.x,
                      y: b.baseline,
                      lang: S.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: S.font && (i != null && i.get(S.font)) ? `"${i.get(S.font)}", ${r}` : void 0,
                      children: S.t
                    },
                    E
                  );
                }),
                l ? ry(b, l, e.index + 1).map(({ mark: S, x0: T, x1: E }, I) => /* @__PURE__ */ L(
                  "g",
                  {
                    className: S.className,
                    ...S.attrs ?? {},
                    children: [
                      /* @__PURE__ */ m("rect", { className: "reader-layout-mark-hit", x: T, y: b.baseline - p.fontSize * 0.9, width: E - T, height: p.fontSize * 1.2 }),
                      /* @__PURE__ */ m("line", { className: "reader-layout-mark-line", x1: T, x2: E, y1: b.baseline + p.fontSize * 0.18, y2: b.baseline + p.fontSize * 0.18 })
                    ]
                  },
                  `mark:${I}`
                )) : null
              ] }, y))
            },
            `${p.id}:${o}:${s ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function ny(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Ss(e), o = r.toLowerCase(), s = [];
  for (let a = o.indexOf(n); a >= 0; a = o.indexOf(n, a + n.length))
    s.push(Sl(e, a, a + n.length));
  return s;
}
function Ss(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function Sl(e, t, n) {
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
function ry(e, t, n) {
  if (!e.items.length) return [];
  const { text: r } = Ss(e);
  return t(r, { page: n, pane: "translated" }).filter((o) => o.end > o.start && o.start >= 0 && o.end <= r.length).map((o) => {
    const [s, a] = Sl(e, o.start, o.end);
    return { mark: o, x0: s, x1: a };
  });
}
function Ts({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: s, charRise: a, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var b;
  const [d, f] = N(null), h = e.pages.has(t);
  D(() => {
    if (!h) return;
    let y = !0;
    return e.loadPage(t).then((S) => {
      y && f({ source: e, page: t, data: S });
    }), () => {
      y = !1;
    };
  }, [e, t, h]);
  const w = W(() => new Map(e.fonts.flatMap((y) => y.key ? [[y.key, y.family]] : [])), [e]), g = W(() => (y) => e.loadMath(y), [e]);
  if (!h) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ m("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const k = d.data;
  if (!k) return null;
  const v = ((b = e.background) == null ? void 0 : b.pageFor(t)) ?? null;
  return /* @__PURE__ */ L(xe, { children: [
    i && v ? /* @__PURE__ */ m(Wn, { pdf: i, page: v, region: Cr, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ m(
      ty,
      {
        page: k,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: s,
        charRise: a,
        loadMath: g,
        fontByKey: w,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const Tl = Wt(null), El = Wt(null);
function oy({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ m(Tl.Provider, { value: e, children: /* @__PURE__ */ m(El.Provider, { value: t, children: n }) });
}
function Xe() {
  return Tt(Tl);
}
function Or() {
  return Tt(El);
}
const xl = 1.414;
function sy({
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
  onHoverRegion: w,
  liveTranslationLayout: g,
  liveTranslationPage: p,
  showLiveTranslation: k = r === "source",
  liveTranslationMissing: v = !1
}) {
  var ae, oe;
  const b = Xe(), y = b == null ? void 0 : b.revisedBlocks, S = b == null ? void 0 : b.blockEdit, T = S == null ? void 0 : S.pendingEdits, E = b == null ? void 0 : b.editBlock, I = (b == null ? void 0 : b.findTerm) || "", P = r === "translated" ? "translated" : b != null && b.compareVersion ? "compare" : "source", R = r === "translated" ? (b == null ? void 0 : b.translatedLayout) ?? null : null, x = !!(R != null && R.source.pages.has(e)), M = b == null ? void 0 : b.textMarks, C = W(
    () => M ? ({ str: q }) => Hp(q, M(q, { page: e, pane: P }), I) : I ? ({ str: q }) => Sn(q, I) : void 0,
    [I, M, e, P]
  ), B = A(c ?? xl), [O, F] = N(B.current);
  D(() => {
    c != null && Math.abs(c - B.current) >= 1e-3 && (B.current = c, F(c));
  }, [c]);
  const V = A(u);
  V.current = u;
  const K = A(null), te = A((q) => {
    var Q;
    K.current = q, (Q = V.current) == null || Q.call(V, q);
  }).current, ee = A(null), re = A(`${t}@${n}`);
  Ee(() => {
    const q = `${t}@${n}`;
    re.current !== q && (re.current = q, o && iy(K.current, ee.current));
  }, [o, n, t]), D(() => {
    o || eo(ee.current);
  }, [o]), D(() => () => eo(ee.current), []);
  const G = Math.max(120, Math.floor(t * O)), he = Math.max(G, Math.ceil(a || 0)), ge = et(d, t, G), de = W(
    () => og(f, t, G),
    [G, f, t]
  ), [se, Re] = N(null), ye = typeof w == "function", be = ye ? h ?? null : se, Te = (q) => {
    ye ? q !== (h ?? null) && (w == null || w(q)) : Re((Q) => Q === q ? Q : q);
  }, j = W(
    () => de.find((q) => q.itemId === be) || null,
    [be, de]
  ), H = r === "translated" && ((ae = S == null ? void 0 : S.target) == null ? void 0 : ae.itemId) || "", $ = W(
    () => H && de.find((q) => q.itemId === H) || null,
    [H, de]
  ), Y = Bg(K, o ? j : null, de, t), ie = (q) => {
    var we, Ne, Me, De;
    if (q.pointerType === "touch") return;
    if (b != null && b.pointerTaken) {
      Te(null);
      return;
    }
    if (q.buttons !== 0) {
      Te(null);
      return;
    }
    if ((Ne = (we = q.target) == null ? void 0 : we.closest) != null && Ne.call(we, `.${ml}`) || (De = (Me = q.target) == null ? void 0 : Me.closest) != null && De.call(Me, `.${yl}`)) return;
    const Q = q.currentTarget.getBoundingClientRect(), ce = q.clientX - Q.left, ue = q.clientY - Q.top;
    if (Cg(Y, ce, ue)) return;
    const le = $a(de, ce, ue);
    Te((le == null ? void 0 : le.itemId) || null);
  }, fe = (q) => {
    if (q.pointerType === "mouse") return;
    const Q = q.currentTarget.getBoundingClientRect(), ce = $a(
      de,
      q.clientX - Q.left,
      q.clientY - Q.top
    );
    Te((ce == null ? void 0 : ce.itemId) || null);
  }, Z = (q) => {
    !Number.isFinite(q) || q <= 0 || Math.abs(B.current - q) < 1e-3 || (B.current = q, F(q), l == null || l(e, q));
  };
  return /* @__PURE__ */ L(
    "div",
    {
      ref: te,
      [Ae]: e,
      [_e]: r,
      [Nr]: G,
      className: ps,
      onPointerMoveCapture: ie,
      onPointerDown: fe,
      onDoubleClick: (q) => {
        const Q = b == null ? void 0 : b.zoomBlock;
        !Q || b != null && b.pointerTaken || !j || We(j.highlight.region) === "figure" && (q.preventDefault(), Q(j.itemId));
      },
      onPointerLeave: (q) => {
        q.pointerType === "mouse" && Te(null);
      },
      style: {
        width: t,
        height: he,
        minHeight: he
      },
      children: [
        o ? /* @__PURE__ */ m(
          kd,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: s && !x,
            customTextRenderer: C,
            renderAnnotationLayer: !1,
            className: Yc,
            loading: /* @__PURE__ */ m(
              "div",
              {
                className: vr,
                style: { width: t, height: G }
              }
            ),
            onLoadSuccess: (q) => {
              try {
                const Q = q.getViewport({ scale: 1 });
                if (Q.width > 0) {
                  const ce = Q.height / Q.width;
                  Z(ce);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              eo(ee.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ m(
          "div",
          {
            className: vr,
            style: { width: t, height: G },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ m("div", { ref: ee, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        ge ? /* @__PURE__ */ m(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: ge,
            "aria-hidden": "true"
          }
        ) : null,
        o && s && k ? /* @__PURE__ */ m(
          Mg,
          {
            layoutPage: g,
            pageState: p,
            width: t,
            height: G
          }
        ) : null,
        o && k && v ? /* @__PURE__ */ m("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (T != null && T.size) ? /* @__PURE__ */ m(Pg, { targets: de, edits: T, width: t, excludeId: $ == null ? void 0 : $.itemId }) : null,
        o && $ && S ? /* @__PURE__ */ m(
          Hg,
          {
            target: $,
            page: { width: t, height: G },
            edit: S,
            showSource: !!(b != null && b.editShowsSource),
            regions: b == null ? void 0 : b.regions,
            jumpToBlock: b == null ? void 0 : b.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (y != null && y.size) ? /* @__PURE__ */ m("div", { className: "reader-revised-markers", "aria-hidden": "true", children: de.filter((q) => y.has(q.itemId)).map((q) => /* @__PURE__ */ m(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": q.itemId,
            style: { left: q.rect.left, top: q.rect.top, height: q.rect.height }
          },
          q.itemId
        )) }) : null,
        o && R && x ? /* @__PURE__ */ m(
          Ts,
          {
            source: R.source,
            page: e,
            width: t,
            height: G,
            fontFamily: R.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: I,
            textMarks: M,
            coverWhileLoading: !0
          }
        ) : null,
        (oe = b == null ? void 0 : b.pageLayers) == null ? void 0 : oe.map((q) => /* @__PURE__ */ m(Rr, { children: q.render({ page: e, width: t, height: G, pane: P, active: o }) }, q.id)),
        /* @__PURE__ */ m(
          pg,
          {
            target: o && !(b != null && b.pointerTaken) && (j == null ? void 0 : j.itemId) !== ($ == null ? void 0 : $.itemId) ? j : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: j && (y == null ? void 0 : y.get(j.itemId)) || 0,
            onEdit: E,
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
const ay = un(sy);
function iy(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function eo(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const to = 5, cy = "120% 0px", ly = 120, uy = "25% 0px";
let Fa = 1;
const za = /* @__PURE__ */ new WeakMap();
function dy(e) {
  if (!e) return 0;
  const t = za.get(e);
  if (t) return t;
  const n = Fa;
  return Fa += 1, za.set(e, n), n;
}
function fy() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const hy = wd(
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
    onDocument: w,
    onMissingPart: g,
    onLoadError: p,
    onNumPagesChange: k,
    activeRegion: v = null,
    regions: b = [],
    readerMetadata: y = null,
    hoveredRegionId: S = null,
    onHoverRegion: T,
    liveTranslation: E,
    showLiveTranslation: I = t === "source",
    liveTranslationPendingLabel: P = "",
    paneAction: R
  }, x) {
    zc();
    const { file: M, loading: C, error: B } = Wf(n, r), O = `${n}\0${dy(M)}`, F = A(O);
    F.current = O;
    const [V, K] = N(null), te = W(() => {
      const z = Bf(M);
      if (!z) return null;
      if ("ranged" in z) {
        const U = Fc(z.ranged, {
          onFailure: () => K({ identity: O, retry: U.retry })
        });
        return { range: U };
      }
      return z;
    }, [M, n]), ee = (V == null ? void 0 : V.identity) === O ? V : null, [re, G] = N(0), he = re > 0;
    D(() => {
      if (!(!ee || !g))
        return g(t, { opened: he, retry: () => {
          K(null), ee.retry();
        } }), () => g(t, null);
    }, [ee, g, he, t]);
    const [ge, de] = N(""), [se, Re] = N(null), [ye, be] = N(480), Te = A(null), j = A(0), H = W(() => fy(), []), $ = W(() => ({
      cMapUrl: cn().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: cn().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Bc,
      disableAutoFetch: !0
    }), []);
    ss(x, () => se, [se]), D(() => {
      const z = (pe) => {
        j.current = pe, be(pe);
      }, U = (pe) => {
        const Le = jh(pe, j.current);
        if (Le !== "ignore") {
          if (Te.current && clearTimeout(Te.current), Le === "immediate") {
            z(pe);
            return;
          }
          Te.current = setTimeout(() => z(pe), el);
        }
      }, ne = !!(c && c >= 80);
      U(ne ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const Pe = !ne && i && typeof ResizeObserver < "u" ? new ResizeObserver((pe) => {
        var Le, Fe;
        U(((Fe = (Le = pe[0]) == null ? void 0 : Le.contentRect) == null ? void 0 : Fe.width) ?? i.clientWidth);
      }) : null;
      return Pe && i && Pe.observe(i), () => {
        Pe == null || Pe.disconnect(), Te.current && clearTimeout(Te.current);
      };
    }, [c, i, s]);
    const Y = W(
      () => zh(ye, o),
      [ye, o]
    ), [ie, fe] = N(() => /* @__PURE__ */ new Map()), [Z, ae] = N(() => /* @__PURE__ */ new Set()), [oe, q] = N(() => /* @__PURE__ */ new Set()), Q = A(/* @__PURE__ */ new Map()), ce = A(null), ue = A(null), [le, we] = N(() => /* @__PURE__ */ new Set()), Ne = A(/* @__PURE__ */ new Map()), Me = _((z, U) => {
      fe((ne) => {
        if (ne.get(z) === U) return ne;
        const me = new Map(ne);
        return me.set(z, U), me;
      });
    }, []), De = _((z, U) => {
      const ne = Q.current, me = ne.get(z), Pe = [ce.current, ue.current];
      if (me)
        for (const pe of Pe)
          try {
            pe == null || pe.unobserve(me);
          } catch {
          }
      if (U) {
        ne.set(z, U);
        for (const pe of Pe)
          try {
            pe == null || pe.observe(U);
          } catch {
          }
      } else
        ne.delete(z);
    }, []), Se = A(/* @__PURE__ */ new Map()), qe = _((z) => {
      const U = Se.current;
      let ne = U.get(z);
      return ne || (ne = (me) => De(z, me), U.set(z, ne)), ne;
    }, [De]);
    D(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = Ne.current, U = new IntersectionObserver(
        (ne) => {
          const { entering: me, leaving: Pe } = Ip(ne, (pe) => Q.current.get(pe));
          if ((me.length || Pe.length) && ae((pe) => {
            let Le = null;
            for (const Fe of me)
              pe.has(Fe) || (Le = Le || new Set(pe), Le.add(Fe));
            for (const Fe of Pe)
              pe.has(Fe) && (Le = Le || new Set(pe), Le.delete(Fe));
            return Le || pe;
          }), me.length) {
            for (const pe of me) {
              const Le = z.get(pe);
              Le && (clearTimeout(Le), z.delete(pe));
            }
            q((pe) => {
              let Le = null;
              for (const Fe of me)
                pe.has(Fe) || (Le = Le || new Set(pe), Le.add(Fe));
              return Le || pe;
            });
          }
          for (const pe of Pe)
            z.has(pe) || z.set(pe, setTimeout(() => {
              z.delete(pe), q((Le) => {
                if (!Le.has(pe)) return Le;
                const Fe = new Set(Le);
                return Fe.delete(pe), Fe;
              });
            }, ly));
        },
        { root: i, rootMargin: cy, threshold: 0 }
      );
      ce.current = U;
      for (const ne of Q.current.values())
        try {
          U.observe(ne);
        } catch {
        }
      return () => {
        U.disconnect(), ce.current === U && (ce.current = null);
        for (const ne of z.values()) clearTimeout(ne);
        z.clear();
      };
    }, [i]), D(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = new IntersectionObserver(
        (U) => {
          we((ne) => {
            let me = null;
            for (const Pe of U) {
              const pe = Lr(Pe.target);
              !Number.isFinite(pe) || Pe.isIntersecting === ne.has(pe) || (me = me || new Set(ne), Pe.isIntersecting ? me.add(pe) : me.delete(pe));
            }
            return me || ne;
          });
        },
        { root: i, rootMargin: uy, threshold: 0 }
      );
      ue.current = z;
      for (const U of Q.current.values())
        try {
          z.observe(U);
        } catch {
        }
      return () => {
        z.disconnect(), ue.current === z && (ue.current = null);
      };
    }, [i]);
    const ot = !!i && typeof IntersectionObserver < "u";
    Ee(() => {
      G(0), de(""), ae(/* @__PURE__ */ new Set()), q(/* @__PURE__ */ new Set()), fe(/* @__PURE__ */ new Map()), Q.current.clear();
      const z = Ne.current;
      for (const U of z.values()) clearTimeout(U);
      z.clear(), k == null || k(0, t);
    }, [O, k, t]);
    const pt = _(
      (z) => {
        if (F.current !== O) return;
        const U = z.numPages;
        G(U), de(""), k == null || k(U, t), f == null || f({ numPages: U, pane: t }), w && typeof z.getPage == "function" && w(z, t), h && typeof z.getOutline == "function" && Rp(z).then((ne) => {
          F.current === O && h(ne, t);
        }, () => {
        });
      },
      [O, f, h, w, k, t]
    ), lt = _(
      (z) => {
        if (F.current !== O) return;
        const U = (z == null ? void 0 : z.message) || "PDF 解析失败";
        de(U), G(0), k == null || k(0, t), p == null || p(z, t);
      },
      [O, p, k, t]
    ), Je = W(
      () => re > 0 ? Array.from({ length: re }, (z, U) => U + 1) : [],
      [re]
    );
    D(() => {
      typeof IntersectionObserver < "u" || q(new Set(Je));
    }, [Je]);
    const tt = W(
      () => Qe(v, y, t),
      [v, y, t]
    ), Ge = W(() => {
      const z = /* @__PURE__ */ new Map();
      for (const U of b) {
        const ne = Qe(U, y, t);
        if (!ne) continue;
        const me = z.get(ne.box.page) || [];
        me.push(ne), z.set(ne.box.page, me);
      }
      return z;
    }, [t, y, b]), st = W(() => {
      const z = /* @__PURE__ */ new Set();
      if (!S) return z;
      for (const [U, ne] of Ge)
        ne.some((me) => me.itemId === S) && z.add(U);
      return z;
    }, [S, Ge]), ze = W(() => {
      if (re === 0) return /* @__PURE__ */ new Set();
      if (!s) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Je);
      if (Z.size === 0) {
        const me = Math.min(re, to * 2 + 1);
        return new Set(Array.from({ length: me }, (Pe, pe) => pe + 1));
      }
      const U = /* @__PURE__ */ new Set(), ne = l === "off" ? to : to * 2;
      for (const me of Z)
        for (let Pe = -ne; Pe <= ne; Pe++) {
          const pe = me + Pe;
          pe >= 1 && pe <= re && U.add(pe);
        }
      return U;
    }, [re, Je, i, s, Z, l]), gt = !n || !!B || !!ge, X = n && (B || ge) || a;
    return /* @__PURE__ */ L(
      "section",
      {
        ref: Re,
        className: `reader-panel ${Ze}${s ? "" : " is-hidden"}`,
        [_e]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": s ? "true" : "false",
        "data-live-translation-status": (E == null ? void 0 : E.jobStatus) || void 0,
        "aria-hidden": s ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          R ? /* @__PURE__ */ m("div", { className: "reader-react-pdf-pane-action", children: R }) : null,
          P ? /* @__PURE__ */ L("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ m("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ m("span", { children: P })
          ] }) : null,
          gt && !C ? /* @__PURE__ */ m("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: X }) : null,
          C ? /* @__PURE__ */ m("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          te && !B ? /* @__PURE__ */ m(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${Y}px` },
              children: /* @__PURE__ */ m(
                Sd,
                {
                  file: te,
                  loading: null,
                  error: null,
                  options: $,
                  onLoadSuccess: pt,
                  onLoadError: lt,
                  className: "reader-react-pdf-document",
                  children: Je.map((z) => {
                    if (ze.has(z))
                      return /* @__PURE__ */ m(
                        ay,
                        {
                          pane: t,
                          pageNumber: z,
                          width: Y,
                          devicePixelRatio: H,
                          active: oe.has(z),
                          textLayer: !ot || le.has(z),
                          syncedMinHeight: (u == null ? void 0 : u.get(z)) || 0,
                          onMetrics: d,
                          cachedAspect: ie.get(z),
                          onAspectChange: Me,
                          sentinelRef: qe(z),
                          regionHighlight: (tt == null ? void 0 : tt.box.page) === z ? tt : null,
                          regionTargets: Ge.get(z),
                          hoveredRegionId: S && st.has(z) ? S : null,
                          onHoverRegion: T,
                          liveTranslationLayout: E == null ? void 0 : E.layoutByPage.get(z - 1),
                          liveTranslationPage: E == null ? void 0 : E.pagesByPage.get(z - 1),
                          showLiveTranslation: I,
                          liveTranslationMissing: Zm(E, z - 1)
                        },
                        `${t}-${z}`
                      );
                    const ne = ie.get(z) ?? xl, me = Math.max(120, Math.floor(Y * ne)), Pe = Math.max(me, Math.ceil((u == null ? void 0 : u.get(z)) || 0));
                    return /* @__PURE__ */ m(
                      "div",
                      {
                        ref: qe(z),
                        [Ae]: z,
                        [_e]: t,
                        [Nr]: me,
                        className: `${ps} is-placeholder`,
                        style: {
                          width: Y,
                          height: Pe,
                          minHeight: Pe
                        },
                        children: /* @__PURE__ */ m(
                          "div",
                          {
                            className: vr,
                            style: { width: Y, height: me },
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
), Ha = un(hy), my = 2e3, py = 6, gy = 500, Ua = "reader-react-resizing";
function yy(e, t) {
  const n = A(null), r = A(null);
  Ee(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const s = r.current;
    s == null || s.stop();
    let a = s ? { pane: s.pane, progress: s.progress, started: s.started } : null;
    if (!a) {
      const y = by(e), S = rn(e, y);
      if (!S) return;
      a = { pane: y, progress: S, started: performance.now() };
    }
    const { pane: i, progress: c, started: l } = a;
    let u = 0, d = null, f = e.scrollHeight, h = f, w = 0, g = l;
    const p = /* @__PURE__ */ new WeakMap(), k = typeof ResizeObserver > "u" ? null : new ResizeObserver((y) => {
      let S = !1;
      for (const T of y) {
        const E = Math.round(T.contentRect.height);
        p.has(T.target) && p.get(T.target) !== E && (S = !0), p.set(T.target, E);
      }
      S && Bt(e, c, "auto", i);
    }), v = () => {
      var y;
      d && clearTimeout(d), cancelAnimationFrame(u), k == null || k.disconnect(), e.classList.remove(Ua);
      for (const S of ja) e.removeEventListener(S, v);
      ((y = r.current) == null ? void 0 : y.stop) === v && (r.current = null);
    }, b = () => {
      Bt(e, c, "auto", i);
      const y = e.scrollHeight;
      w = y === h ? w + 1 : 0, h = y;
      const S = performance.now() - g;
      w >= py && (y !== f || S > gy) || S > my ? v() : u = requestAnimationFrame(b);
    };
    for (const y of ja) e.addEventListener(y, v, { passive: !0 });
    for (const y of Array.from(e.children)) k == null || k.observe(y);
    e.classList.add(Ua), r.current = { ...a, stop: v }, d = setTimeout(() => {
      d = null, g = performance.now(), f = e.scrollHeight, h = f, w = 0, u = requestAnimationFrame(b);
    }, el);
  }, [e, t]), D(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function by(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Ae}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(_e) || null;
  }
  return null;
}
const ja = ["wheel", "touchstart", "keydown", "pointerdown"], wy = 3;
function Ml(e, t) {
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
      if (Math.hypot(l, u) < wy) return;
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
function vy(e) {
  D(() => {
    if (e)
      return Ml(e, (t) => {
        var s;
        const n = ((s = t.closest) == null ? void 0 : s.call(t, `.${Ze}`)) ?? null, r = { top: e.scrollTop, left: (n == null ? void 0 : n.scrollLeft) ?? 0 }, o = t.closest("[data-ink-active]");
        return {
          cursor: o ? getComputedStyle(o).cursor : "grabbing",
          move: (a, i) => {
            e.scrollTop = r.top - i, n && (n.scrollLeft = r.left - a);
          }
        };
      });
  }, [e]);
}
function ky(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function Sy(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(Ze)) && ((n = e.hasAttribute) != null && n.call(e, _e)));
}
function Ty(e, t) {
  D(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const s = o.target;
      if (!Sy(s) || s.classList.contains("is-hidden")) return;
      if (n.has(s)) {
        n.delete(s);
        return;
      }
      const a = Array.from(e.querySelectorAll(`.${Ze}[${_e}]`));
      for (const i of a) {
        if (i === s || i.classList.contains("is-hidden")) continue;
        const c = ky(s, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function Ey(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: s } = e, a = o - r;
  if (!(t > 0) || !(r > 0) || a <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, s / a));
  return { size: i, offset: c * l };
}
function xy(e, t, n, r) {
  const o = t - n, s = e.scrollWidth - e.width;
  return o <= 0 || s <= 0 ? 0 : r * s / o;
}
const Wa = 12;
function Es(e) {
  return Array.from(e.querySelectorAll(`.${Ze}[${_e}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function My(e) {
  const t = e.getBoundingClientRect();
  return Es(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute(_e) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function Ry(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function Py(e, t) {
  return e ? Es(e).find((n) => n.getAttribute(_e) === t) ?? null : null;
}
function Iy({ shellEl: e }) {
  const [t, n] = N([]), r = A(0), o = _(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const a = My(e);
      n((i) => Ry(i, a) ? i : a);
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
  return s.length ? /* @__PURE__ */ m("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: s.map((a) => /* @__PURE__ */ m(Ay, { metrics: a, shellEl: e }, a.pane)) }) : null;
}
function Ay({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - Wa * 2), r = Ey(e, n), o = A(null);
  if (!r) return null;
  const s = (f) => {
    const h = Py(t, e.pane);
    h && (h.scrollLeft = f);
  }, a = (f) => {
    var h, w;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (w = (h = f.currentTarget).setPointerCapture) == null || w.call(h, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const h = o.current;
    !h || h.pointerId !== f.pointerId || s(h.startScroll + xy(e, n, r.size, f.clientX - h.startX));
  }, c = (f) => {
    var h, w, g;
    ((h = o.current) == null ? void 0 : h.pointerId) === f.pointerId && (o.current = null, (g = (w = f.currentTarget).releasePointerCapture) == null || g.call(w, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const h = f.currentTarget.getBoundingClientRect(), w = f.clientX - h.left, g = e.width * 0.8;
    s(e.scrollLeft + (w < r.offset ? -g : g));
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
      style: { left: e.left + Wa, width: n },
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
function Rl(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Ny(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function _y({ compare: e, onDone: t }) {
  return /* @__PURE__ */ L("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ m("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ m("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var a;
      const r = n.versionId === e.readingVersionId, o = ((a = e.compared) == null ? void 0 : a.versionId) === n.versionId, s = e.loading === n.versionId;
      return /* @__PURE__ */ m("li", { children: /* @__PURE__ */ L(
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
            /* @__PURE__ */ m("span", { className: "reader-version-compare-time", children: Rl(n.createdAt) }),
            r ? /* @__PURE__ */ m("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ m(yr, { ...Ie, "aria-hidden": !0 }) : null,
            s ? /* @__PURE__ */ m(Wd, { ...Ie, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ m("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ L("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ L(
        J,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ m(yr, { ...Ie, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ L(
        J,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ m(mt, { ...Ie, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function qa({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = Ny(t), s = [e === "compare" ? "对比" : "正在读", r, Rl(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ L("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ m("em", { children: "RetainPDF" }),
    /* @__PURE__ */ m("strong", { children: o }),
    /* @__PURE__ */ m("span", { children: s })
  ] });
}
function Ly({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = N({ source: null, translated: null });
  return Ee(() => {
    if (!e) return;
    const s = () => {
      const i = e.getBoundingClientRect(), c = (l) => {
        const u = e.querySelector(`[${_e}="${l}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: c("source"), translated: c("translated") });
    };
    s();
    const a = typeof ResizeObserver > "u" ? null : new ResizeObserver(s);
    return a == null || a.observe(e), e.querySelectorAll(`[${_e}]`).forEach((i) => a == null ? void 0 : a.observe(i)), window.addEventListener("resize", s), e.addEventListener("scroll", s, { passive: !0 }), () => {
      a == null || a.disconnect(), window.removeEventListener("resize", s), e.removeEventListener("scroll", s);
    };
  }, [e]), /* @__PURE__ */ L("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ m("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ m(qa, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ m("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ m(qa, { role: "reading", ...n }) }) : null
  ] });
}
const $y = () => () => {
}, Ka = () => null;
function Cy({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: s = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function Oy(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function Dy(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function By(e) {
  const t = Xe(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: s,
    paneComposition: a
  } = e, i = (a == null ? void 0 : a.visibleMode) ?? e.mode ?? "compare", c = (a == null ? void 0 : a.compareMode) ?? e.compareMode ?? i === "compare", l = (a == null ? void 0 : a.showSource) ?? e.showSource ?? !0, u = (a == null ? void 0 : a.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (a == null ? void 0 : a.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), h = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, w = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? jn, g = c ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", p = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, k = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), v = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, b = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, y = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, S = (t == null ? void 0 : t.compareVersion) ?? null, T = (S == null ? void 0 : S.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", E = (t == null ? void 0 : t.translatedLayout) ?? null, I = E ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", P = S ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, R = E ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, x = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), M = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), C = t == null ? void 0 : t.onPdfOutline, B = t == null ? void 0 : t.onPdfDocument, O = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), F = e.regions ?? (t == null ? void 0 : t.regions) ?? [], V = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), K = (t == null ? void 0 : t.regionHover) ?? null, [te, ee] = N(null), re = qt(
    K ? K.subscribe : $y,
    K ? () => K.get().itemId : Ka,
    K ? () => K.get().itemId : Ka
  ), G = K ? re : te, he = _((j) => {
    K ? K.set(j, "pdf") : ee(j);
  }, [K]), ge = Cy({
    mode: i,
    compareMode: c,
    showSource: l,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), se = Number.isFinite(p) && p > 0 ? Oy(
    p,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !ge.compareMode && g === "off",
    typeof document > "u" ? p * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  yy(h, se), Ty(h, ge.compareMode), vy(h);
  const [Re, ye] = N({}), be = _((j, H) => {
    ye(($) => ({ ...$, [j]: H }));
  }, []), Te = [ge.showSource && Re.source, ge.showTranslated && Re.translated].filter((j) => !!j);
  return /* @__PURE__ */ L(xe, { children: [
    /* @__PURE__ */ L(
      "div",
      {
        ref: f,
        className: Xc,
        "data-reader-region-count": F.length,
        "data-reader-structured-region-count": F.filter(Pr).length,
        "data-reader-metadata-ready": V ? "true" : "false",
        children: [
          /* @__PURE__ */ L(
            "main",
            {
              className: `${ms} reader-mode-${ge.mode}`,
              "data-reader-mode": ge.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                v ? /* @__PURE__ */ m(
                  Ha,
                  {
                    pane: "source",
                    url: T,
                    preloadedFile: P,
                    userZoom: w,
                    visible: ge.showSource,
                    scrollRoot: h,
                    pageWidthOverride: se,
                    spread: g,
                    rowHeights: ge.compareMode ? k : void 0,
                    onMetrics: x,
                    emptyLabel: y ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: M,
                    onOutline: S ? void 0 : C,
                    onDocument: S ? void 0 : B,
                    onMissingPart: be,
                    activeRegion: O,
                    regions: (S == null ? void 0 : S.regions) ?? F,
                    readerMetadata: V,
                    hoveredRegionId: G,
                    onHoverRegion: he,
                    liveTranslation: d ? s : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? Dy(s) : "",
                    paneAction: d && ge.showTranslated ? /* @__PURE__ */ L(xe, { children: [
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
                  S ? `compare:${S.url}` : "source"
                ) : null,
                b ? /* @__PURE__ */ m(
                  Ha,
                  {
                    pane: "translated",
                    url: I,
                    preloadedFile: R,
                    userZoom: w,
                    visible: ge.showTranslated,
                    scrollRoot: h,
                    pageWidthOverride: se,
                    spread: g,
                    rowHeights: ge.compareMode ? k : void 0,
                    onMetrics: x,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: M,
                    onOutline: E ? void 0 : C,
                    onDocument: E ? void 0 : B,
                    onMissingPart: be,
                    activeRegion: O,
                    regions: F,
                    readerMetadata: V,
                    hoveredRegionId: G,
                    onHoverRegion: he,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  E ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ m(Iy, { shellEl: h }),
          S ? /* @__PURE__ */ m(Ly, { shellEl: h, left: S.left, right: S.right }) : null
        ]
      }
    ),
    Te.length ? /* @__PURE__ */ L("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ m("span", { children: Te.every((j) => j.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ m(J, { variant: "ghost", size: "sm", onClick: () => Te.forEach((j) => j.retry()), children: "重试" })
    ] }) : null
  ] });
}
const Fy = 72, Jn = 1500, zy = 2e3, Hy = 1200;
function Uy(e, t) {
  return e - t < Fy;
}
function jy(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Wy(e, t) {
  const [n, r] = N(!0), o = A(null), s = A(!1), a = A(!1), i = _(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = _((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, a.current || r(!1);
    }, u);
  }, [i]);
  D(() => {
    var y;
    const u = (y = e.current) == null ? void 0 : y.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, h = (S) => {
      S.pointerType !== "touch" && (Uy(S.clientY, d) ? s.current || (s.current = !0, i(), r(!0)) : s.current && (s.current = !1, c(Jn)));
    }, w = () => {
      s.current && (s.current = !1, c(Jn));
    }, g = (S) => {
      a.current = S.target instanceof Element && jy(S.target), a.current && (i(), r(!0));
    }, p = (S) => {
      var I;
      const T = S.relatedTarget;
      if (T instanceof Node && ((I = e.current) != null && I.contains(T))) return;
      const E = a.current;
      a.current = !1, E && !s.current && c(Jn);
    }, k = () => {
      s.current || (r(!0), c(Jn));
    }, v = () => {
      a.current = !1;
    }, b = e.current;
    return c(zy), b == null || b.addEventListener("focusin", g), b == null || b.addEventListener("focusout", p), b == null || b.addEventListener("pointerdown", v), u.addEventListener("scroll", k, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", h, { passive: !0 }), u.addEventListener("pointerleave", w), window.addEventListener("resize", f), () => {
      i(), b == null || b.removeEventListener("focusin", g), b == null || b.removeEventListener("focusout", p), b == null || b.removeEventListener("pointerdown", v), u.removeEventListener("scroll", k, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", h), u.removeEventListener("pointerleave", w), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = A(t);
  return D(() => {
    l.current !== t && (l.current = t, !s.current && (r(!0), c(Hy)));
  }, [t, c]), n;
}
const qy = [
  { id: "source", label: "原文", Icon: Tc },
  { id: "compare", label: "对照", Icon: Ec },
  { id: "translated", label: "译文", Icon: xc }
];
function Ky(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function Vy(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Xy({ mode: e, documentReady: t, sourceViewOnly: n = !1, liveTranslation: r = null, onModeChange: o, study: s = null }) {
  const a = !!(s != null && s.on) && e === "translated", i = qy.map(({ id: c, label: l, Icon: u }) => {
    const d = Vy({ id: c, documentReady: t, sourceViewOnly: n, liveTranslationAvailable: !!r });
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
    Icon: qd,
    active: a,
    disabled: s.busy,
    title: s.error || (s.busy ? "正在换过去…" : "学习版：译文里夹着英文词，点词看意思"),
    pick: () => {
      s.choose(!0), o("translated");
    }
  }), i;
}
function Yy({ liveTranslation: e = null, completion: t = null }) {
  if (e) {
    const n = Ky(e.state);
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
            /* @__PURE__ */ m(Kd, { ...ke, "aria-hidden": !0 }),
            /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: n })
          ]
        }
      ),
      e.latestPage && e.onJumpToLatest && e.latestPage !== e.currentPage ? /* @__PURE__ */ L(
        J,
        {
          className: "reader-live-translation-toggle reader-live-jump",
          "aria-label": `跳到最新译好的第 ${e.latestPage} 页`,
          title: `跳到最新译好的第 ${e.latestPage} 页`,
          onClick: e.onJumpToLatest,
          children: [
            /* @__PURE__ */ m(Vd, { ...ke, "aria-hidden": !0 }),
            /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
          ]
        }
      ) : null
    ] });
  }
  return t ? /* @__PURE__ */ m("div", { className: "reader-live-strip", children: /* @__PURE__ */ L(
    J,
    {
      className: "reader-live-translation-toggle is-done",
      title: "翻译完成，左右对照看最终译文",
      onClick: t.onOpenCompare,
      children: [
        /* @__PURE__ */ m(Xd, { ...ke, "aria-hidden": !0 }),
        /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
      ]
    }
  ) }) : null;
}
function Jy(e) {
  const t = Xe(), {
    mode: n,
    liveTranslation: r = null,
    completion: o = null
  } = e, s = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, a = A(null), i = Wy(a, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ L("header", { className: "reader-workspace-bar", ref: a, "data-revealed": i ? "true" : "false", children: [
      /* @__PURE__ */ m("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ m("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ m("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ L("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ m("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Xy({ ...e, sourceViewOnly: s }).map(({ key: c, label: l, Icon: u, active: d, disabled: f, title: h, pick: w }) => /* @__PURE__ */ L(Rr, { children: [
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
              onClick: w,
              children: /* @__PURE__ */ m(u, { ...ke, "aria-hidden": !0 })
            }
          ),
          c === "compare" ? e.compareExtra : null
        ] }, c)) }),
        /* @__PURE__ */ m(Yy, { liveTranslation: r, completion: o })
      ] }),
      /* @__PURE__ */ m("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
function Gy({ children: e }) {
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
    /* @__PURE__ */ m(J, { className: "reader-react-hud-btn", "aria-label": "更多", title: "更多", "aria-expanded": t, "aria-pressed": t, onClick: () => n((s) => !s), children: /* @__PURE__ */ m(Yd, { ...ke, "aria-hidden": !0 }) }),
    t ? /* @__PURE__ */ m("div", { className: "reader-bar-more-panel reader-floating-surface", role: "group", "aria-label": "更多", children: e(o) }) : null
  ] });
}
function It({ name: e, note: t, children: n, className: r, ...o }) {
  return e ? /* @__PURE__ */ L(J, { className: `${r ?? ""} reader-bar-more-row`, ...o, children: [
    n,
    /* @__PURE__ */ L("span", { className: "reader-bar-more-text", children: [
      /* @__PURE__ */ m("span", { children: e }),
      t ? /* @__PURE__ */ m("small", { children: t }) : null
    ] })
  ] }) : /* @__PURE__ */ m(J, { className: r, ...o, children: n });
}
const Pl = [];
function Zy() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = Pl;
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
function Va(e, t) {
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
function Qy(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function eb(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function tb(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function nb(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n, r) => t.flatMap(({ id: o, marks: s }) => {
    try {
      return [...s(n, r)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${o} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function rb(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function ob(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function sb(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Dr = Wt(null), Il = Wt(null);
function ab({ api: e, store: t, children: n }) {
  const r = W(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ m(Dr.Provider, { value: r, children: n });
}
function Ye() {
  const e = Tt(Dr);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const ib = () => () => {
}, Xa = () => Pl;
function cb(e) {
  return qt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Br() {
  var t;
  const e = (t = Tt(Dr)) == null ? void 0 : t.store;
  return qt((e == null ? void 0 : e.subscribe) ?? ib, (e == null ? void 0 : e.getSnapshot) ?? Xa, (e == null ? void 0 : e.getSnapshot) ?? Xa);
}
function ct(e) {
  var s;
  const t = (s = Tt(Dr)) == null ? void 0 : s.store, n = Tt(Il);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  D(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), D(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class lb extends vd {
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
const ub = un(function({ extensions: t }) {
  return /* @__PURE__ */ m(xe, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ m(lb, { id: n, children: /* @__PURE__ */ m(db, { id: n, title: r, children: /* @__PURE__ */ m(o, {}) }) }, n)) });
});
function db({ id: e, title: t, children: n }) {
  const r = W(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ m(Il.Provider, { value: r, children: n });
}
let Gn = null;
function fb() {
  return Gn || (Gn = import("marked").catch((e) => {
    throw Gn = null, e;
  })), Gn;
}
function hb(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function mb(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, hb(o.content), o.content.querySelectorAll("img[src]").forEach((s) => {
    var c;
    const a = s.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, a)) || a;
    s.setAttribute("data-reader-md-src", i), s.setAttribute("loading", "lazy"), s.setAttribute("decoding", "async"), s.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function Al(e, t, { inline: n = !1 } = {}) {
  D(() => {
    const r = e.current;
    if (!r) return;
    let o = !0;
    return r.textContent = t, (async () => {
      try {
        const { marked: s } = await fb(), { text: a, slots: i } = $c(t, { bareLatex: !0 }), c = String(n ? s.parseInline(a, { async: !1 }) : s.parse(a, { async: !1 })), l = i.length ? await Cc(c, i) : c;
        o && mb(r, l, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e, t, n]);
}
const At = "draft";
function Zn(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function Nl(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function pb({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = N([]), [s, a] = N(null), [i, c] = N(null), [l, u] = N(""), [d, f] = N({ status: "loading", message: "" }), [h, w] = N(0), g = _(() => w((R) => R + 1), []), p = A(t);
  p.current = t;
  const k = A(r);
  k.current = r, D(() => {
    if (o([]), a(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let R = !0;
    return e.list(t).then(
      (x) => {
        R && (o(Zn(x)), f({ status: "ready", message: "" }));
      },
      (x) => {
        if (!R) return;
        const M = x instanceof Error ? x.message : String(x);
        u(M), f({ status: "failed", message: M });
      }
    ), () => {
      R = !1;
    };
  }, [e, t, n, h]);
  const v = (R) => {
    throw u(R instanceof Error ? R.message : String(R)), R;
  }, b = _(async (R, x, M) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const C = await e.create({ documentId: t, anchor: R, body: x, ...M ? { source: M } : {} }).catch(v);
    return p.current === t && o((B) => Zn([...B.filter((O) => O.id !== C.id), C])), C;
  }, [e, t]), y = _(async (R, x) => {
    if (!e) return null;
    u("");
    const M = await e.update(t, R, { body: x }).catch(v);
    return p.current === t && o((C) => Zn(C.map((B) => B.id === M.id ? M : B))), M;
  }, [e, t]), S = _(async (R, x) => {
    if (e) {
      if (R === At) {
        if (!i) return;
        const M = await b(i, x);
        c(null), a({ id: M.id, editing: !1 });
        return;
      }
      await y(R, x), a({ id: R, editing: !1 });
    }
  }, [e, i, b, y]), T = _(async (R) => {
    if (R === At) {
      c(null), a(null);
      return;
    }
    e && (u(""), await e.remove(t, R).catch(v), o((x) => x.filter((M) => M.id !== R)), a((x) => (x == null ? void 0 : x.id) === R ? null : x));
  }, [e, t]), E = _(async (R, x) => {
    const M = k.current.find((B) => B.id === R);
    if (!e || !M) return;
    const C = (B) => o((O) => Zn(O.map((F) => F.id === R ? { ...F, anchor: B } : F)));
    u(""), C(x);
    try {
      await e.update(t, R, { anchor: x });
    } catch (B) {
      if (p.current !== t) return;
      C(M.anchor), u(`便签没挪成：${B instanceof Error ? B.message : String(B)}`);
    }
  }, [e, t]), I = _((R) => {
    c(R), a({ id: At, editing: !0 });
  }, []), P = _(() => {
    a(null), c(null);
  }, []);
  return W(
    () => ({
      enabled: !!e,
      notes: r,
      open: s,
      setOpen: a,
      draft: i,
      error: l,
      setError: u,
      load: d,
      reload: g,
      create: b,
      save: S,
      updateBody: y,
      move: E,
      remove: T,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: T,
      startDraft: I,
      close: P
    }),
    [e, r, s, i, l, d, g, b, S, y, E, T, I, P]
  );
}
const gb = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function yb(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(gb, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function xs({ body: e, onCite: t }) {
  const n = A(null);
  return Al(n, W(() => yb(e), [e])), /* @__PURE__ */ m(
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
  const a = (e == null ? void 0 : e.id) ?? At, [i, c] = N((e == null ? void 0 : e.body) ?? ""), [l, u] = N(!1);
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
      "aria-label": e ? `笔记：${Nl(e.body)}` : "记一笔",
      onPointerDown: (f) => f.stopPropagation(),
      onKeyDown: (f) => {
        f.key === "Escape" && (f.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ L("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ m(Mc, { ...Ie, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ m(J, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ m(mt, { ...Ie, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ L("form", { className: "reader-note-edit", onSubmit: (f) => {
          f.preventDefault(), i.trim() && d(() => r.save(a, i.trim()));
        }, children: [
          /* @__PURE__ */ m(
            Hn,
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
            /* @__PURE__ */ m(J, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: a, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ m(J, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ L(xe, { children: [
          /* @__PURE__ */ m(xs, { body: e.body, onCite: s }),
          /* @__PURE__ */ L("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ L(J, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ m(cs, { ...Ie, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ m("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ m(J, { className: "reader-note-icon", disabled: l, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ m(Ir, { ...Ie, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m(J, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ m(Sc, { ...Ie, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ m("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
async function bb(e, t, n) {
  var i, c, l;
  if (n.threadId) {
    const u = await ((i = e.threads) == null ? void 0 : i.get(t, n.threadId));
    return ((l = (c = u == null ? void 0 : u.messages) == null ? void 0 : c.find(({ role: d }) => d === "assistant")) == null ? void 0 : l.text) ?? "";
  }
  if (!n.stored || !e.conversations) return "";
  const { conversationId: r, seq: o } = n.stored, { messages: s } = await e.conversations.messages(r, { beforeSeq: o + 3, limit: 3 }), a = s.filter((u) => u.seq > o).sort((u, d) => u.seq - d.seq)[0];
  return (a == null ? void 0 : a.role) === "assistant" ? a.text : "";
}
const _l = ({ title: e, anchor: t }) => (e || t.selection || t.sourceText || `第 ${t.page} 页`).replace(/\s+/g, " ").trim(), no = /* @__PURE__ */ new Map();
function wb({ mark: e, port: t, documentId: n, onOpen: r, onCite: o }) {
  const s = `${n}:${e.messageId ?? e.threadId ?? e.key}`, [a, i] = N(() => no.get(s) ?? null), [c, l] = N("");
  D(() => {
    if (no.has(s)) return;
    let d = !0;
    return bb(t, n, e).then(
      (f) => {
        f && no.set(s, f), d && i(f);
      },
      (f) => {
        d && l(f instanceof Error ? f.message : String(f));
      }
    ), () => {
      d = !1;
    };
  }, [s]);
  const u = e.anchor.selection.trim();
  return /* @__PURE__ */ L(xe, { children: [
    u ? /* @__PURE__ */ m("p", { className: "reader-margin-quote", children: u }) : null,
    /* @__PURE__ */ m("p", { className: "reader-margin-question", children: _l(e) }),
    a ? /* @__PURE__ */ m("div", { className: "reader-margin-answer", children: /* @__PURE__ */ m(xs, { body: a, onCite: o ?? void 0 }) }) : null,
    c || a !== null && !a ? /* @__PURE__ */ m("p", { className: "reader-margin-quiet", children: c ? `回答没读出来：${c}` : "这一问没有留下回答" }) : null,
    /* @__PURE__ */ m("div", { className: "reader-margin-words", children: /* @__PURE__ */ m(J, { className: "reader-margin-word", title: "打开提问窗，滚到这一问", onClick: r, children: "接着问" }) })
  ] });
}
function vb({ marks: e, pointOf: t, port: n, documentId: r, open: o, setOpen: s, onMark: a, onCite: i }) {
  return e.map((c) => {
    var p;
    const { page: l, pane: u, itemId: d, point: f } = c.anchor, h = `ask:${c.messageId ?? c.threadId ?? c.key}`, w = _l(c), g = () => {
      s(null), a(c);
    };
    return {
      key: h,
      kind: "ask",
      page: l,
      pane: u,
      y: ((p = f ?? t(d, u, l)) == null ? void 0 : p.y) ?? 0,
      title: w,
      label: `问过：${w.slice(0, 80)}`,
      open: o === h,
      toggle: (k) => s(k ? h : null),
      body: () => /* @__PURE__ */ m(wb, { mark: c, port: n, documentId: r, onOpen: g, onCite: i }),
      away: g
    };
  });
}
const kb = 34, Sb = 222, Tb = 372, Eb = 60, xb = 10, Mb = 600, Co = (e) => e === "wide" || e === "split";
function hr(e, t = "right") {
  const n = Math.min(Tb, Math.floor(e) - Eb);
  return n >= Sb ? { room: "wide", side: t, width: n } : Math.floor(e) - xb >= kb ? { room: "slim", side: t, width: 0 } : { room: "none", side: "right", width: 0 };
}
function Ll(e) {
  const t = e == null ? void 0 : e.closest(`.${Ze}`);
  if (!e || !t) return hr(0);
  const n = e.closest(".reader-stage");
  if (n && n.clientWidth > 0 && n.clientWidth <= Mb && !e.closest("[data-reader-spread]")) return { room: "split", side: "right", width: 0 };
  const r = e.getBoundingClientRect(), o = t.getBoundingClientRect();
  return !!e.closest("[data-reader-spread]") && r.left + r.width / 2 < o.left + o.width / 2 ? hr(r.left - o.left, "left") : hr(o.right - r.right);
}
function Ya(e, t = null) {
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
function Rb(e, { at: t, gap: n, open: r }) {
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
function Pb(e, t, n) {
  if (t.reduce((a, { height: i }) => a + i, 0) > n) return e;
  const o = new Map(e);
  let s = n;
  for (let a = t.length - 1; a >= 0; a -= 1) {
    const { key: i, height: c } = t[a], l = Math.min(o.get(i) ?? 0, s - c);
    o.set(i, l), s = l;
  }
  return o;
}
function Ib(e, t, { start: n, lane: r, end: o }) {
  const [s, a] = [Math.round(e) + 0.5, Math.round(t) + 0.5];
  return Math.abs(s - a) < 3 ? `M${n} ${a}H${o}` : `M${n} ${s}H${r}V${a}H${o}`;
}
const Ab = "retainpdf:reader:favorites:v1:", Nb = 500, Ms = 2e3;
function Rs() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function $l(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Ab}${t}` : "";
}
function _b(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, Ms), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function Mn(e, t = Rs()) {
  const n = $l(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), s = [];
    for (const a of Array.isArray(r) ? r : []) {
      const i = _b(a);
      i && !o.has(i.id) && (o.add(i.id), s.push(i));
    }
    return s;
  } catch {
    return [];
  }
}
const Oo = /* @__PURE__ */ new Set();
function Lb(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Oo.add(n), () => {
    Oo.delete(n);
  };
}
function Cl(e, t, n) {
  const r = $l(e), o = t.slice(0, Nb);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...Oo]) s(e);
  return o;
}
function $b(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, Ms);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function Cb(e, t, { storage: n = Rs(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Db } = {}) {
  const s = Mn(e, n), a = `${t.text || ""}`.trim().slice(0, Ms), i = Math.floor(Number(t.page));
  return !a || !Number.isFinite(i) || i < 1 || $b(s, a, i) ? s : Cl(e, [{ id: o(), text: a, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...s], n);
}
function Ob(e, t, n = Rs()) {
  return Cl(e, Mn(e, n).filter((r) => r.id !== t), n);
}
function Db() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function Bb(e) {
  const [t, n] = N(() => Mn(e));
  D(() => (n(Mn(e)), Lb(e, () => n(Mn(e)))), [e]);
  const r = _(
    (s) => n(Cb(e, s)),
    [e]
  ), o = _((s) => n(Ob(e, s)), [e]);
  return { favorites: t, add: r, remove: o };
}
const Qn = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function Fb(e, t) {
  const [n, r] = N([]), [o, s] = N(""), [a, i] = N({ status: "loading", message: "" }), [c, l] = N(0), u = _(() => l((w) => w + 1), []), d = A(0);
  D(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let w = !1;
    return e.list(t).then(
      (g) => {
        w || (r(g), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (g) => {
        if (w) return;
        const p = (g == null ? void 0 : g.status) === 404;
        i(p ? { status: "ready", message: "" } : { status: "failed", message: Qn(g) }), p || s(`高亮没读出来：${Qn(g)}`);
      }
    ), () => {
      w = !0;
    };
  }, [e, t, c]), D(() => {
    if (!o) return;
    const w = setTimeout(() => s(""), 4e3);
    return () => clearTimeout(w);
  }, [o]);
  const f = _(async (w) => {
    if (!e || !t) return null;
    d.current += 1;
    const g = { ...w, id: `pending-${d.current}`, createdAt: "" };
    r((p) => [...p, g]);
    try {
      const p = await e.create(t, w);
      return r((k) => k.map((v) => v.id === g.id ? p : v)), p;
    } catch (p) {
      return r((k) => k.filter((v) => v.id !== g.id)), s(Qn(p)), null;
    }
  }, [e, t]), h = _(async (w) => {
    if (!e || !t || w.startsWith("pending-")) return !1;
    let g;
    r((p) => (g = p.find((k) => k.id === w), p.filter((k) => k.id !== w)));
    try {
      return await e.remove(t, w), !0;
    } catch (p) {
      return (p == null ? void 0 : p.missing) === "highlight" ? !0 : (g && r((k) => [...k, g]), s(Qn(p)), !1);
    }
  }, [e, t]);
  return W(() => ({ highlights: n, add: f, remove: h, error: o, load: a, reload: u }), [n, f, h, o, a, u]);
}
const Rn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function Ol(e, t) {
  const n = Rn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === Rn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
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
function zb({ highlights: e, notes: t, favorites: n = [] }) {
  var a;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && Ol(u, i)) ?? null;
    return c && r.add(c.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((l = i.rects[0]) == null ? void 0 : l.y) ?? 0,
      quote: Rn(i.text),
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
      quote: Rn(i.anchor.selectedText),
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
      quote: Rn(i.text),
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
function dR(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const s = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((a) => s.includes(a));
  });
}
function Hb(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function Ub(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function fR(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of Hb(e)) {
    n.push(`## 第 ${r} 页`);
    for (const s of o) n.push(Ub(s));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const hR = "page", jb = "retainpdf:reader:annotation-draft:v1:", Ja = /* @__PURE__ */ new Map();
function Wb(e) {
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
function qb(e) {
  const t = Ja.get(e);
  if (t) return t;
  const n = `${jb}${e}:`, r = e ? Wb(n) : /* @__PURE__ */ new Map(), o = {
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
  return Ja.set(e, o), o;
}
const ro = (e, t) => e.trim() === t.trim();
function Kb({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: s, updateBody: a, removeNote: i }) {
  const [c, l] = N({}), [u, d] = N({}), f = qb(e), h = A({ documentId: e, annotations: n, notesLoad: r });
  h.current = { documentId: e, annotations: n, notesLoad: r };
  const w = A(/* @__PURE__ */ new Map()), g = A(/* @__PURE__ */ new Map()), p = A(/* @__PURE__ */ new Map()), k = A(/* @__PURE__ */ new Set()), v = _((T) => {
    const { key: E } = T, I = () => g.current.has(E) ? g.current.get(E) : (h.current.annotations.find((M) => M.key === E) ?? T).note, P = async () => {
      const M = f.get(E);
      if (!M || k.current.has(E)) return;
      const C = I(), B = (C == null ? void 0 : C.body) ?? "";
      let O = M.text.trim(), F = !1;
      if (!(ro(O, M.base) && !p.current.has(E)) && !ro(O, B)) {
        if (B.trim() && !ro(B, M.base) && B.trim() !== p.current.get(E) && (O = O ? `${B.trim()}

${O}` : B.trim(), F = !0), C)
          O ? g.current.set(E, await a(C.id, O)) : T.highlight && (await i(C), g.current.set(E, null));
        else if (O && T.highlight) {
          const { status: te } = h.current.notesLoad;
          if (h.current.documentId === e && te !== "ready") throw new Error(te === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          g.current.set(E, await s(Dl(T.highlight), O));
        }
        p.current.set(E, O);
      }
      const K = f.get(E);
      K && K.text !== M.text ? f.set(E, { text: F ? `${O}

${K.text}` : K.text, base: O }) : f.set(E, null), F && d((te) => ({ ...te, [E]: (te[E] ?? 0) + 1 }));
    }, R = (w.current.get(E) ?? Promise.resolve()).catch(() => {
    }).then(P).then(
      () => l((M) => {
        if (!(E in M)) return M;
        const { [E]: C, ...B } = M;
        return B;
      }),
      (M) => {
        throw l((C) => ({ ...C, [E]: M instanceof Error ? M.message : String(M) })), M;
      }
    );
    w.current.set(E, R);
    const x = () => {
      w.current.get(E) === R && (w.current.delete(E), g.current.delete(E));
    };
    return R.then(x, x), R;
  }, [e, f, s, a, i]), b = _(async (T) => {
    k.current.add(T.key);
    const E = w.current.get(T.key);
    if (!E) return T.note;
    let I = T.note;
    return await E.catch(() => {
    }).then(() => {
      g.current.has(T.key) && (I = g.current.get(T.key));
    }), I;
  }, []), y = _((T, E) => {
    if (!E) {
      k.current.delete(T);
      return;
    }
    f.set(T, null), l(({ [T]: I, ...P }) => P);
  }, [f]), S = t && o && r.status === "ready";
  return D(() => {
    if (S)
      for (const T of f.keys()) {
        const E = h.current.annotations.find((I) => I.key === T);
        E && v(E).catch(() => {
        });
      }
  }, [S, f]), W(() => ({ drafts: f, failures: c, merges: u, flush: v, close: b, closed: y }), [f, c, u, v, b, y]);
}
const Vb = 6e3;
function Xb(e) {
  const [t, n] = N(null), r = A(0), o = A(e);
  o.current = e, D(() => n(null), [e]), D(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), Vb);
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
const $n = "annotations", Bl = Wt(null);
function qn() {
  const e = Tt(Bl);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function Yb() {
  var e;
  try {
    const t = Ve();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function Jb({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r, activePanel: o, shellEl: s } = Ye(), a = W(Yb, []), i = Fb(a.highlights, t), c = pb({ port: a.notes, documentId: t, resetKey: n }), { favorites: l, add: u, remove: d } = Bb(n), f = W(
    () => zb({ highlights: i.highlights, notes: c.notes, favorites: l }),
    [i.highlights, c.notes, l]
  ), h = A(0), w = A({}), [g, p] = N(null), [k, v] = N(null), [b, y] = N(null), { removed: S, offerUndo: T, undo: E } = Xb(n), [I, P] = N(""), [R, x] = N(null), [M, C] = N(!1), B = W(() => ({ host: R, setHost: x, taken: M, setTaken: C }), [R, M]);
  D(() => {
    p(null), v(null), y(null), P("");
  }, [n]), D(() => {
    if (!I) return;
    const Z = setTimeout(() => P(""), 4e3);
    return () => clearTimeout(Z);
  }, [I]);
  const O = _((Z, ae) => {
    h.current += 1, p({ key: Z, from: ae, serial: h.current });
  }, []), { close: F, open: V } = c, K = _((Z) => {
    y(Z), Z && (F(), v(null));
  }, [F]);
  D(() => {
    (V || k) && y(null);
  }, [V, k]);
  const te = W(() => ({ open: b, setOpen: K }), [b, K]), ee = _((Z) => {
    var q;
    const ae = `highlight:${Z.id}`;
    F(), v(ae);
    const oe = (q = s == null ? void 0 : s.closest(".reader-stage")) != null && q.querySelector(":scope > .reader-book") ? null : s;
    o !== $n && oe && Co(Ll(oe.querySelector(Ot(Z.page, Z.pane))).room) || (O(ae, "page"), r($n));
  }, [r, O, o, s, F]), re = !!(a.notes && t), { create: G, updateBody: he, remove: ge } = c, de = _(async (Z) => {
    await ge(Z.id);
    const ae = i.highlights.some((oe) => Ol(Z, oe)) ? "批注" : "笔记";
    T(ae, async () => {
      await G(Z.anchor, Z.body, Z.source);
    });
  }, [i.highlights, ge, G, T]), se = Kb({
    documentId: t,
    canWrite: re,
    annotations: f,
    notesLoad: c.load,
    highlightsReady: i.load.status === "ready",
    create: G,
    updateBody: he,
    removeNote: de
  }), { add: Re, remove: ye } = i, { drafts: be, close: Te, closed: j } = se, H = _(async (Z) => {
    var ce;
    const { key: ae, highlight: oe, favorite: q } = Z;
    if (q) {
      d(q.id), T("收藏", async () => u(q));
      return;
    }
    let Q = !1;
    try {
      const ue = await Te(Z);
      if (!oe) {
        ue && await de(ue), Q = !0;
        return;
      }
      const le = ((ce = be.get(ae)) == null ? void 0 : ce.text.trim()) || (ue == null ? void 0 : ue.body) || "";
      ue && await ge(ue.id);
      const we = (ue == null ? void 0 : ue.anchor) ?? Dl(oe);
      Q = await ye(oe.id);
      let Ne = !Q;
      if (!Q && !ue) return;
      T(Q ? "高亮" : "批注", async () => {
        const { id: Me, createdAt: De, ...Se } = oe;
        if (!Ne && !await Re(Se)) throw new Error("高亮没存成");
        Ne = !0, le && await G(we, le, ue == null ? void 0 : ue.source);
      });
    } catch (ue) {
      throw P(`没删成：${ue instanceof Error ? ue.message : String(ue)}`), ue;
    } finally {
      j(ae, Q);
    }
  }, [d, u, de, ye, ge, Re, G, T, be, Te, j]), $ = _(async (Z) => {
    const ae = f.find(({ note: oe }) => (oe == null ? void 0 : oe.id) === Z);
    ae != null && ae.note ? ae.highlight ? await de(ae.note) : await H(ae) : await ge(Z);
  }, [f, ge, de, H]), Y = W(() => ({ ...c, remove: $ }), [c, $]), ie = !!(a.highlights && t), fe = W(
    () => ({ canHighlight: ie, canWrite: re, highlights: i, notes: Y, annotations: f, focus: g, point: O, editing: k, setEditing: v, annotate: ee, saver: se, remove: H, removed: S, undo: E, offerUndo: T, top: B, margin: te, problem: I, bridge: w }),
    [ie, re, i, Y, f, g, O, k, ee, se, H, S, E, T, B, te, I]
  );
  return /* @__PURE__ */ m(Bl.Provider, { value: fe, children: e });
}
const Gb = un(function({ extensions: t }) {
  return /* @__PURE__ */ m(Jb, { children: /* @__PURE__ */ m(ub, { extensions: t }) });
});
function Fl([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function Zb(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function zl(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => Fl(o, t));
}
function Qb(e, t, n = 0.06) {
  var w, g;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (w = e.sentenceBoxes) != null && w.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, s = r.map((p) => p[3] - p[1]).sort((p, k) => p - k), a = (g = e.sentenceBoxes) != null && g.length ? s[Math.floor(s.length / 2)] : 0;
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
function ew(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const tw = 4200, nw = 314, rw = 1.1;
function ow(e) {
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
function sw({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = N(null);
  D(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const s = r ? Qb(t, r) : null;
  if (!t.page || !s || !r) return null;
  const a = Math.min(nw, Math.round(s.width * r.width * rw));
  return /* @__PURE__ */ L("div", { className: "reader-cite-preview", style: { width: a }, children: [
    /* @__PURE__ */ m(Wn, { pdf: e, page: t.page, region: s, cssWidth: a, label: `第 ${t.page} 页上的出处` }),
    zl(t, r).map((i, c) => /* @__PURE__ */ m("span", { className: "reader-cite-preview-box", style: ew(i, s) }, c))
  ] });
}
function aw({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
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
function iw({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: s, visibleMode: a = "source" }) {
  const i = A(/* @__PURE__ */ new Map()), [c, l] = N(null), u = (e == null ? void 0 : e.citations) ?? null, d = A(/* @__PURE__ */ new Map()), f = A(() => null);
  f.current = (v) => {
    var y, S;
    const b = v.itemId ? n.find((T) => T.itemId === v.itemId) : null;
    return ((y = Qe(b, r, "source")) == null ? void 0 : y.pageSize) ?? ((S = r == null ? void 0 : r.source) == null ? void 0 : S.pages.find((T) => T.page === v.page)) ?? null;
  };
  const h = A(() => null);
  h.current = (v, b) => {
    const y = v.itemId ? n.find((E) => E.itemId === v.itemId) : null, S = Qe(y, r, "translated"), T = S && S.box.page === b ? et(S, 1, 1) : null;
    return T ? [T] : null;
  };
  const w = _(async (v) => {
    const b = f.current(v);
    if (b || !v.page || !s) return b;
    const y = v.page;
    return d.current.has(y) || d.current.set(y, s.getPage(y).then((S) => S.getViewport({ scale: 1 }), () => null)), d.current.get(y);
  }, [s]);
  D(() => {
    if (!c) return;
    const v = setTimeout(() => l(null), tw);
    return () => clearTimeout(v);
  }, [c]), D(() => {
    i.current.clear(), d.current.clear();
  }, [t, s]);
  const g = _((v) => {
    const b = Zb(v, a);
    if (!b) return;
    const { pane: y, page: S } = b;
    o(S, y, "出处");
    const T = Date.now();
    if (y === "translated") {
      const E = h.current(v, S);
      E ? l({ pane: y, page: S, boxes: E, serial: T }) : w(v).then((I) => l({ pane: y, page: S, boxes: I && v.blockBox ? [Fl(v.blockBox, I)] : [], serial: T }));
      return;
    }
    w(v).then((E) => l({ pane: y, page: S, boxes: zl(v, E), serial: T }));
  }, [o, w, a]), p = _(async (v) => {
    let b = i.current.get(v);
    !b && u && t && ([b] = await u(t, [v]).catch(() => []), b && i.current.set(v, b)), b && g(b);
  }, [u, t, g]);
  return { citations: W(() => u && t ? {
    resolve: async (v) => {
      const b = await u(t, v);
      for (const y of b) i.current.set(y.ref, y);
      return b.map(ow);
    },
    open: (v) => {
      const b = i.current.get(v.ref);
      b && g(b);
    },
    preview: s ? (v) => {
      const b = i.current.get(v.ref);
      return b != null && b.page ? /* @__PURE__ */ m(sw, { pdf: s, citation: b, sizeOf: w }) : null;
    } : void 0
  } : void 0, [u, t, g, s, w]), flash: c, openRef: u && t ? p : null };
}
async function Ps(e, { page: t, pane: n, region: r, canvas: o }) {
  var i;
  const s = e[n] ?? (n === "translated" ? await ((i = e.loadTranslated) == null ? void 0 : i.call(e)) ?? null : null);
  if (s) return Wg(s, t, r);
  const a = o ?? document.querySelector(`[${_e}="${n}"] [${Ae}="${t}"] canvas`);
  if (!a) throw new Error(`第 ${t} 页还没画出来，翻到那一页再试`);
  return qg(a, r);
}
const cw = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, Ga = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function lw(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(cw, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, s) => `${o ? `${o} ` : ""}${s}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => uw(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function uw(e) {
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
    t += Ga.test(o) || Ga.test(s) ? r : ` ${r}`;
  }
  return t;
}
const dw = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function Za(e) {
  return dw.test(e);
}
function fw(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function hw(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (Za(c.text) || fw(c.text));
  };
  if (!r(t)) return null;
  let o = t, s = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(s + 1); ) s += 1;
  let a = !1;
  for (let i = o; i <= s; i += 1) Za(e[i].text) && (a = !0);
  if (!a) return null;
  for (; o < s && !e[o].text.trim(); ) o += 1;
  for (; s > o && !e[s].text.trim(); ) s -= 1;
  return [o, s];
}
function mw(e) {
  const t = e.filter((s) => s.right - s.left > 0.5 && s.bottom - s.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((s, a) => (s.top + s.bottom) / 2 - (a.top + a.bottom) / 2), r = [];
  for (const s of n) {
    const a = r.at(-1), i = a ? Qa(a) : null;
    i && pw(i, s) >= 0.5 * Math.min(i.bottom - i.top, s.bottom - s.top) ? a.push(s) : r.push([s]);
  }
  const o = [];
  for (const s of r) {
    const a = Qa(s), i = a.bottom - a.top, c = [...s].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: a.top, right: u.right, bottom: a.bottom });
    l && o.push(l);
  }
  return o;
}
function Qa(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function pw(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const Do = ".textLayer, .reader-layout-page, .reader-html-page", er = ".reader-layout-page", ei = "svg.reader-layout-math";
function Bo(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function gw(e) {
  var t, n;
  return ((t = Bo(e.startContainer)) == null ? void 0 : t.closest(Do)) ?? ((n = Bo(e.endContainer)) == null ? void 0 : n.closest(Do)) ?? null;
}
const yw = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, bw = /^[\p{Script=Latin}\p{N}(\[$]/u;
function ww(e, t) {
  var a, i, c;
  let n = "", r = null, o = null, s = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${ei}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, h;
    if (l.matches(ei))
      u = `$${l.getAttribute("data-tex") || ""}$`, h = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const g = l.textContent || "", p = l.firstChild;
      let k = 0, v = g.length;
      p && p === e.startContainer && (k = e.startOffset), p && p === e.endContainer && (v = e.endOffset), u = g.slice(k, v), h = l.getAttribute("y");
      let b = 0;
      try {
        b = ((a = l.getComputedTextLength) == null ? void 0 : a.call(l)) || 0;
      } catch {
        b = 0;
      }
      f = d + b, k > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const w = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && w !== o) n += `

`;
    else if (r !== null && h !== r) n += `
`;
    else if (n && Number.isFinite(s) && Number.isFinite(d)) {
      const g = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - s > g * 0.2 && yw.test(n) && bw.test(u) && (n += " ");
    }
    n += u, r = h, o = w, s = f;
  }
  return n;
}
function vw(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = Bo(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(er)) ?? (n != null && n.querySelector(er) ? n : null);
  if (r) {
    const o = r.matches(er) ? [r] : [...r.querySelectorAll(er)].filter((s) => t.intersectsNode(s));
    if (o.length) return o.map((s) => ww(t, s)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Hl(e) {
  return lw(vw(e));
}
const kw = 4e3;
function Sw(e, t, n) {
  if (e.length) {
    const o = Pp(e, n), s = o ? ws(e).find((a) => a.id === o) : null;
    if (s) return s.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function ti(e) {
  var s, a;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((a = (s = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : s.closest) == null ? void 0 : a.call(s, `[${Ae}]`)) ?? null;
  return r ? { text: Hl(e).slice(0, kw), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function Fr(e, t, n, r, o) {
  let s = null, a = 0.15;
  for (const i of e) {
    const c = Qe(i, t, n);
    if (!c || c.box.page !== r) continue;
    const l = et(c, 1, 1);
    if (!l) continue;
    const u = o.y < l.top ? l.top - o.y : o.y > l.top + l.height ? o.y - l.top - l.height : 0, d = o.x < l.left ? l.left - o.x : o.x > l.left + l.width ? o.x - l.left - l.width : 0, f = u + d * 0.25;
    (f < a || f === 0 && s === null) && (s = i, a = f);
  }
  return s;
}
function Tw({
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
  const c = Number(e.getAttribute(Ae)) || 0;
  if (c < 1) return null;
  const l = e.getAttribute(_e) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, h = (r ? s.find((w) => w.itemId === r) ?? null : null) ?? (d ? Fr(s, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (h == null ? void 0 : h.itemId) ?? null,
    selection: o,
    sourceText: `${(h == null ? void 0 : h.source.text) || (h == null ? void 0 : h.markdown) || ""}`.trim(),
    translatedText: `${(h == null ? void 0 : h.translatedBlockText) || (h == null ? void 0 : h.translated.text) || ""}`.trim(),
    section: Sw(a, s, (h == null ? void 0 : h.source.page) ?? c),
    point: d
  };
}
const Ew = 50, Fo = 1, xw = 200;
function Mw(e, t) {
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
function ni(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function ri(e, t, n) {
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
const Rw = 8;
function oi(e, t) {
  const n = ni(e), r = ni(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const s = ri(n.chars, r, !1), a = ri(n.chars, r, !0), i = Math.min(Rw, r.length), c = s.length >= i, l = a.length >= i;
  return c && l && a.start >= s.start ? [n.at[s.start], n.at[a.end - 1] + 1] : c ? [n.at[s.start], e.length] : l ? [0, n.at[a.end - 1] + 1] : null;
}
function si(e, t, n) {
  const r = e.filter((o) => {
    const s = o[n];
    return s && s[1] > t[0] && s[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function Pw(e, t, n, r, o, s = 0) {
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
    for (const [d, f, h, w] of u.boxes) {
      const g = i < f ? f - i : i > w ? i - w : 0, p = a < d ? d - a : a > h ? a - h : 0, k = g * 4 + p;
      (!c || k < c.distance) && (c = { index: u.index, distance: k });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function Iw(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - Fo), s = Math.min(r, n[1] + Fo);
  if (o <= 1 && s >= r) return e;
  const a = t[o - 1], i = t[s - 1], c = e.sourceText.slice(a.source[0], i.source[1]).trim(), l = a.translated && i.translated && e.translatedText ? e.translatedText.slice(a.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: s, count: r } };
}
function Aw(e, t, n) {
  if (e.selection) {
    const a = oi(e.sourceText, e.selection);
    if (a) return si(t, a, "source");
    const i = t.every((c) => c.translated) ? oi(e.translatedText, e.selection) : null;
    return i ? si(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), s = Pw(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return s ? [s, s] : null;
}
const Nw = 1200;
function _w(e, t, n = Nw) {
  return Promise.race([Lw(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function Lw(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < xw) return e;
  const s = r.find((a) => a.itemId === e.itemId);
  if (!s || Pr(s)) return e;
  try {
    const [a] = await t(n, [e.itemId]), i = a != null && a.found ? a.sentenceCount ?? 0 : 0;
    if (i < 2 + Fo || i > Ew || a.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (w, g) => `${e.itemId}#${g + 1}`), l = Mw(await t(n, c), i);
    if (!l.length) return e;
    const u = a.translatedText === e.translatedText ? l : l.map((w) => ({ ...w, translated: null })), d = Qe(s, o, e.pane), f = d ? et(d, 1, 1) : null, h = Aw(e, u, { blockBox: a.blockBox ?? null, rect: f });
    return h ? Iw(e, u, h) : e;
  } catch {
    return e;
  }
}
function $w(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Ae}]`);
    if (!o) continue;
    const s = Number(o.getAttribute(Ae)) || 0, i = (o.closest(`[${_e}]`) ?? o).getAttribute(_e) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (s && c) return { page: s, pane: i, canvas: c, slot: o };
  }
  return null;
}
function Ul({ onDone: e, onCancel: t, then: n = "带进提问" }) {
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
      return $w(l, u);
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
        const f = jg(u.canvas.getBoundingClientRect(), d, { x: l.clientX, y: l.clientY });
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
const ai = 5e4, Cw = 2e4;
function oo(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function mR(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function Ow(e, t = null) {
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
function Dw(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function jl(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function pR(e, t) {
  var r;
  const n = jl(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function gR(e) {
  var o, s;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((s = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : s.trim()) || null;
}
function Bw(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((s) => s.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Fw(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Fw(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function zw(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const s = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const a = Bw(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: Dw(o.selection, n),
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
function Hw(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, s = (o == null ? void 0 : o.document_id) || t || null, a = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: s, session_id: a }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: oo(e.question.text, ai), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: oo(e.answer.text, ai),
      thought: e.answer.thought ? oo(e.answer.thought, Cw) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function Uw(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function jw(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function Ww(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function qw(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const Kw = 50, Wl = 2, so = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function Vw() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function ii(e) {
  var n, r, o, s;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((s = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : s.reason) || (e instanceof Error ? e.message : "")}`;
}
function Xw({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [s, a] = N(!1), [i, c] = N(so), [l, u] = N(!1), [d, f] = N(""), [h, w] = N("idle"), [g, p] = N(null), [k, v] = N(0), [b, y] = N([]), S = _((j) => {
    p(j), y([]);
  }, []), T = _((j) => y((H) => [...H, j].slice(-Wl)), []), [E, I] = N(() => /* @__PURE__ */ new Map()), P = A(/* @__PURE__ */ new Set()), R = A(/* @__PURE__ */ new Map()), x = (j) => {
    if (!j) return null;
    const H = R.current.get(j);
    return H || (M.current.records.some(($) => $.message_id === j) ? j : null);
  }, M = A(i);
  M.current = i;
  const C = A(t);
  C.current = t;
  const B = A(0), O = _(async (j, H, $, Y = []) => {
    if (!r) return;
    const ie = await r.messages(j.conversation_id, { limit: Kw, ...$ ? { beforeSeq: $ } : {} }), fe = [...ie.messages, ...Y];
    B.current += 1;
    const Z = {
      conversation: j,
      main: H ?? j,
      records: fe,
      compactions: ie.compactions || [],
      hasMore: ie.has_more,
      key: `${j.conversation_id}:${B.current}`,
      initial: zw(fe, ie.compactions || [], C.current.documentId)
    };
    M.current = Z, c(Z);
  }, [r]), F = _(async () => {
    a(!0);
    const j = M.current.conversation;
    if (!(!r || (j == null ? void 0 : j.kind) === "main" && j.status !== "archived")) {
      u(!0), f("");
      try {
        const H = await r.main(C.current.documentId || void 0);
        await O(H, H);
      } catch (H) {
        f(H instanceof Error ? H.message : String(H));
      } finally {
        u(!1);
      }
    }
  }, [r, O]), V = _((j) => {
    S(j), F();
  }, [F]), K = A(t.documentId);
  D(() => {
    K.current !== t.documentId && (K.current = t.documentId, M.current = so, c(so), S(null), I(/* @__PURE__ */ new Map()), R.current.clear(), s && F());
  }, [t.documentId, s, F]);
  const te = _(async () => {
    const j = M.current, H = j.records[0];
    if (!(!j.conversation || !H || !j.hasMore)) {
      u(!0);
      try {
        await O(j.conversation, j.main, H.seq, j.records);
      } finally {
        u(!1);
      }
    }
  }, [O]), ee = _(async (j) => {
    const H = () => M.current.records.some(($) => $.message_id === j);
    for (let $ = 0; $ < 20 && !H() && M.current.hasMore; $ += 1) await te();
    for (const [$, Y] of R.current) if (Y === j) return $;
    return H() ? j : null;
  }, [te]), re = _(async (j) => {
    const $ = M.current.conversation;
    if (!r || !$) return;
    for (const oe of j.memoryIds) P.current.add(oe);
    let Y = j.memoryIds;
    if (!Y.length && o && j.startedAt) {
      const oe = jw(
        await o.list({ source_conversation_id: $.conversation_id, created_after: Uw(j.startedAt) }).catch(() => []),
        P.current
      );
      for (const Q of oe) P.current.add(Q.id);
      Y = oe.map((Q) => Q.id);
      const q = j.answerId;
      oe.length && q && I((Q) => new Map(Q).set(q, oe));
    }
    const ie = Hw({ ...j, memoryIds: Y }, C.current.documentId, Vw(), x(j.editedFrom));
    let fe;
    try {
      fe = await r.append($.conversation_id, ie);
    } catch (oe) {
      if ($.kind !== "side" || !/ask_conversation_not_open/.test(ii(oe))) throw oe;
      await r.reopen($.conversation_id), fe = await r.append($.conversation_id, ie);
    }
    const [Z, ae] = fe.messages;
    j.questionId && Z && R.current.set(j.questionId, Z.message_id), j.answerId && ae && R.current.set(j.answerId, ae.message_id), c((oe) => {
      var q;
      return ((q = oe.conversation) == null ? void 0 : q.conversation_id) === $.conversation_id ? { ...oe, conversation: fe.conversation, records: [...oe.records, ...fe.messages] } : oe;
    }), n == null || n(fe.messages), fe.compaction_due && $.kind === "main" && r.compact($.conversation_id).then(() => v((oe) => oe + 1), () => {
    });
  }, [r, o, n]), G = _(async (j) => {
    const H = M.current.conversation, $ = x(j);
    if (!r || !H || !$) return null;
    try {
      await r.supersede(H.conversation_id, $);
    } catch (fe) {
      if (!/ask_message_superseded/.test(ii(fe))) throw fe;
    }
    const Y = M.current.records.find((fe) => fe.message_id === $), ie = M.current.records.findIndex((fe) => fe.message_id === $);
    return c((fe) => ({ ...fe, records: fe.records.map((Z, ae) => ae >= ie && ie >= 0 && !Z.superseded_at ? { ...Z, superseded_at: "now" } : Z) })), (Y == null ? void 0 : Y.selection) ?? null;
  }, [r]), he = _((j) => {
    re(j).catch((H) => f(`这一轮没存上：${H instanceof Error ? H.message : String(H)}`));
  }, [re]), ge = _(async (j) => {
    var Y;
    const H = M.current, $ = H.main;
    if (!(!r || !$ || ((Y = H.conversation) == null ? void 0 : Y.kind) !== "main")) {
      f("");
      try {
        const ie = Ww(H.records, j), fe = await r.fork({
          parent_id: $.conversation_id,
          ...ie ? { forked_from_message_id: ie } : {},
          title: qw(j.text),
          ...C.current.documentId ? { document_id: C.current.documentId } : {}
        });
        await O(fe, $);
      } catch (ie) {
        f(`开不了副对话：${ie instanceof Error ? ie.message : String(ie)}`);
      }
    }
  }, [r, O]), de = _(async (j) => {
    const H = M.current.main;
    if (r)
      try {
        await O(await r.get(j), H);
      } catch ($) {
        f(`打不开副对话：${$ instanceof Error ? $.message : String($)}`);
      }
  }, [r, O]), se = _(async () => {
    const j = M.current.main;
    j && await O(j, j).catch(() => {
    });
  }, [O]), Re = _(async () => {
    const j = M.current.conversation;
    if (!(!r || (j == null ? void 0 : j.kind) !== "side")) {
      w("busy");
      try {
        await r.close(j.conversation_id), w("idle"), await se();
      } catch {
        w("failed");
      }
    }
  }, [r, se]), ye = _(async () => r != null && r.archived ? r.archived(C.current.documentId) : [], [r]), be = _(async (j) => {
    f(""), S(null);
    try {
      await O(j, M.current.main);
    } catch (H) {
      f(`打不开这个对话：${H instanceof Error ? H.message : String(H)}`);
    }
  }, [O, S]), Te = _(async () => {
    const j = M.current.main;
    if (!r || !j) return;
    await r.archive(j.conversation_id);
    const H = await r.main(C.current.documentId || void 0);
    await O(H, H);
  }, [r, O]);
  return {
    visible: s,
    view: i,
    loading: l,
    error: d,
    pending: g,
    compacted: k,
    setPending: S,
    extras: b,
    addExtra: T,
    closingSide: h,
    notices: E,
    persistent: !!r,
    openMain: F,
    ask: V,
    close: _(() => a(!1), []),
    loadEarlier: te,
    locate: ee,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: x,
    onTurn: he,
    rewrite: G,
    fork: ge,
    openSide: de,
    backToMain: se,
    closeSide: Re,
    archiveMain: Te,
    listArchived: ye,
    viewArchived: be,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function ci(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const s = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", a = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = Ow({ item_ids: [], ...r, page: o, pane: s }, n(a, s, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80), stored: { conversationId: e.conversation_id, seq: e.seq } };
}
function Yw({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, s] = N([]), a = A(0), i = A(r);
  i.current = r;
  const c = () => (a.current += 1, a.current);
  D(() => {
    var h, w;
    if (s([]), !e || !t) return;
    let d = !1;
    const f = (g) => {
      !d && g.length && s((p) => [...p, ...g]);
    };
    return (h = e.threads) == null || h.list(t).then(
      (g) => f(g.map((p) => ({ key: c(), anchor: p.anchor, threadId: p.threadId, title: p.title }))),
      () => {
      }
    ), (w = e.conversations) == null || w.bookMessages(t).then(
      (g) => f(g.map((p) => ci(p, c(), i.current)).filter((p) => !!p)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = _((d) => {
    const f = d.filter((h) => !h.document_id || h.document_id === t).map((h) => ci(h, c(), i.current)).filter((h) => !!h);
    f.length && s((h) => [...h.filter((w) => !f.some((g) => g.messageId === w.messageId)), ...f]);
  }, [t]), u = _((d) => s((f) => f.filter((h) => h.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function Jw(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function Gw(e, t, n) {
  var o;
  const r = jl(e);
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
function Zw({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ m(zn, { ...Ie, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const s = e(r), a = (o.selection || o.text).trim();
      s && a && n(s, a, t(o.questionId));
    }
  };
}
function Qw({ saved: e, onShow: t, onDone: n }) {
  return D(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ m("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ L(xe, { children: [
    /* @__PURE__ */ m(zn, { ...Ie, "aria-hidden": !0 }),
    /* @__PURE__ */ L("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ m(J, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ L("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const ev = dn(() => import("./ReaderAskPanel-BBZe2Hlz.js"));
function tv({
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
  pdfDocuments: w,
  loadTranslatedPdf: g,
  currentPage: p,
  visibleMode: k,
  activePanel: v = null,
  panelHost: b = null
}) {
  const y = W(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), S = _((X, z, U) => {
    const ne = X ? s.find((pe) => pe.itemId === X) : null, me = ne ? Qe(ne, a, z) : null, Pe = me && me.box.page === U ? et(me, 1, 1) : null;
    return Pe ? { x: Pe.left, y: Pe.top } : null;
  }, [s, a]), T = Yw({ port: e, documentId: n, resetKey: l, pointOf: S }), E = Xw({ port: e, book: y, onAppended: T.addRecords }), I = iw({ port: e, jobId: r, regions: s, metadata: a, goToPage: u, pdf: w.source, visibleMode: k }), [P, R] = N(null), [x, M] = N(null), C = _(
    (X, z, U, ne) => Tw({
      pageElement: (X == null ? void 0 : X.closest(`[${Ae}]`)) ?? null,
      clientX: z,
      clientY: U,
      itemId: c(),
      selection: ne,
      regions: s,
      bookmarks: i,
      metadata: a
    }),
    [c, s, i, a]
  ), B = _(() => {
    var z;
    const X = ti(((z = globalThis.getSelection) == null ? void 0 : z.call(globalThis)) ?? null);
    return !X.text || !X.element || !X.rect ? null : C(X.element, X.rect.left + X.rect.width / 2, X.rect.top + X.rect.height / 2, X.text);
  }, [C]), [O, F] = N(null), [V, K] = N(null), te = A({ visible: E.visible, pending: E.pending, legacy: x });
  te.current = { visible: E.visible, pending: E.pending, legacy: x };
  const ee = A(0), re = _((X) => {
    const z = ++ee.current;
    _w(X, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then((U) => {
      z === ee.current && G(U);
    });
  }, [e, r, s, a, E.ask]), G = (X) => {
    const { visible: z, pending: U, legacy: ne } = te.current;
    if (z && !ne && U && !nv(U, X)) {
      F(X);
      return;
    }
    F(null), M(null), E.ask(X);
  };
  D(() => {
    (!E.pending || !E.visible) && F(null);
  }, [E.pending, E.visible]);
  const he = W(() => O ? {
    label: rv(O),
    replace: () => {
      F(null), E.setPending(O);
    },
    ...E.extras.length < Wl ? {
      add: () => {
        F(null), E.addExtra(O);
      }
    } : {},
    dismiss: () => F(null)
  } : null, [O, E.extras.length, E.setPending, E.addExtra]);
  D(() => {
    if (!e) return;
    const X = (z) => {
      var me;
      if (z.key !== "?" || z.metaKey || z.ctrlKey || z.altKey || z.defaultPrevented) return;
      const U = z.target;
      if ((me = U == null ? void 0 : U.closest) != null && me.call(U, "input, textarea, select, [contenteditable='true']")) return;
      const ne = B();
      ne && (z.preventDefault(), z.stopImmediatePropagation(), re(ne));
    };
    return window.addEventListener("keydown", X, !0), () => window.removeEventListener("keydown", X, !0);
  }, [e, B, re]);
  const ge = A(w);
  ge.current = w;
  const de = A(g);
  de.current = g;
  const se = _(async ({ page: X, pane: z, region: U, canvas: ne }) => {
    const me = await Ps({ ...ge.current, loadTranslated: () => {
      var Pe;
      return ((Pe = de.current) == null ? void 0 : Pe.call(de)) ?? Promise.resolve(null);
    } }, { page: X, pane: z, region: U, canvas: ne });
    return new File([me], Kg(X, U), { type: "image/png" });
  }, []), [Re, ye] = N(null), be = A(E.pending);
  be.current = E.pending;
  const Te = W(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ m(Jd, { ...Ie, "aria-hidden": !0 }),
    run: () => {
      const X = be.current, z = (X == null ? void 0 : X.pane) || (k === "translated" ? "translated" : "source");
      return se({ page: (X == null ? void 0 : X.page) || p() || 1, pane: z, region: Cr });
    }
  }], [se, p, k]), [j, H] = N(!1), [$, Y] = N(""), ie = _(async (X) => {
    H(!1), Y("");
    try {
      const z = await se(X), U = C(X.point.target, X.point.x, X.point.y, "");
      ye((ne) => ({ id: ((ne == null ? void 0 : ne.id) || 0) + 1, files: [z] })), U ? re({ ...U, itemId: null, sourceText: "", translatedText: "" }) : E.openMain();
    } catch (z) {
      Y(z instanceof Error ? z.message : String(z));
    }
  }, [se, C, re]), fe = _(() => H(!1), []), Z = _(() => {
    Y(""), H((X) => !X);
  }, []), ae = _(async (X) => {
    if (X.threadId && (e != null && e.threads) && n) {
      try {
        const z = await e.threads.get(n, X.threadId);
        M({ anchor: z.anchor || X.anchor, messages: z.messages || [], mark: X });
      } catch {
        M({ anchor: X.anchor, messages: [], mark: X });
      }
      return;
    }
    await oe(X.messageId);
  }, [e, n]), oe = async (X) => {
    M(null), await E.openMain();
    const z = X ? await E.locate(X) : null;
    z && K((U) => ({ id: z, serial: ((U == null ? void 0 : U.serial) || 0) + 1 }));
  }, q = A(oe);
  q.current = oe;
  const Q = _((X) => {
    var z;
    return void q.current((z = X.source) == null ? void 0 : z.messageId);
  }, []), ce = W(() => t.enabled ? Zw({
    anchorOf: (X) => Gw(X, S, k === "translated" ? "translated" : "source"),
    sourceOf: (X) => {
      var ne;
      const z = (ne = E.view.conversation) == null ? void 0 : ne.conversation_id, U = X ? E.storedIdOf(X) : null;
      return z && U ? { conversationId: z, messageId: U } : null;
    },
    save: (X, z, U) => {
      t.create(X, z, U).then(
        (ne) => R((me) => ({ note: ne, error: "", serial: ((me == null ? void 0 : me.serial) || 0) + 1 })),
        (ne) => R((me) => ({ note: null, error: ne instanceof Error ? ne.message : String(ne), serial: ((me == null ? void 0 : me.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, S, k, E.view.conversation, E.storedIdOf]), ue = _((X) => {
    u(X.anchor.page, X.anchor.pane, "笔记"), t.setOpen({ id: X.id, editing: !1 }), R(null);
  }, [u, t.setOpen]), le = _((X) => {
    var ne;
    if (!e) return [];
    const z = ti(((ne = globalThis.getSelection) == null ? void 0 : ne.call(globalThis)) ?? null), U = C(X.target, X.clientX, X.clientY, z.element ? z.text : "");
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
      onSelect: () => t.startDraft(Jw(U, o))
    }] : []] : [];
  }, [e, C, re, t.enabled, t.startDraft, o]), we = x ? {
    anchor: x.anchor,
    messages: x.messages,
    onClose: () => M(null),
    onDelete: e != null && e.threads && x.mark.threadId ? () => {
      e.threads.remove(n, x.mark.threadId).catch(() => {
      }), T.removeMark(x.mark.key), M(null);
    } : void 0
  } : null, Ne = W(() => f ? (X, z) => {
    f(X, z ?? void 0), requestAnimationFrame(() => h(X, "translated"));
  } : null, [f, h]), Me = _((X) => hl(s, X), [s]), [De, Se] = N(0), qe = _(({ mode: X, width: z }) => {
    Se(X === "dock" ? Math.round(z) : 0);
  }, []), ot = !E.persistent || !!E.view.conversation || !!E.error, [pt, lt] = N(0);
  D(() => {
    if (!E.visible) return;
    lt(p());
    let X = 0;
    const z = () => {
      window.clearTimeout(X), X = window.setTimeout(() => lt(p()), 200);
    };
    return document.addEventListener("scroll", z, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", z, { capture: !0 }), window.clearTimeout(X);
    };
  }, [E.visible, p]);
  const Je = e && (E.visible && ot || x) ? /* @__PURE__ */ m(Fn, { fallback: null, children: /* @__PURE__ */ m(
    ev,
    {
      port: e,
      jobId: r,
      book: y,
      ask: E,
      legacy: we,
      onShowSelection: ({ page: X, pane: z }) => u(X, z, "提问"),
      onJumpToPage: (X) => u(X, void 0, "提问"),
      pageCount: d,
      onLayout: qe,
      dockTaken: v !== null,
      dockHost: b,
      onEditBlock: Ne,
      canEditBlock: Me,
      attachTools: Te,
      attachRequest: Re,
      reading: pt > 0 ? { page: pt, pane: k === "translated" ? "translated" : "source" } : null,
      contextOffer: he,
      focusMessage: V,
      extraAnswerActions: ce ? [ce] : void 0,
      citations: I.citations
    }
  ) }) : null, tt = _(() => R(null), []), Ge = j || $ || P ? /* @__PURE__ */ L(xe, { children: [
    j ? /* @__PURE__ */ m(Ul, { onDone: (X) => void ie(X), onCancel: fe }) : null,
    $ ? /* @__PURE__ */ L("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => Y(""), children: [
      "截图没成：",
      $
    ] }) : null,
    /* @__PURE__ */ m(Qw, { saved: P, onShow: ue, onDone: tt })
  ] }) : null, st = E.visible && ot || !!x, ze = E.close, gt = _(() => {
    if (st) {
      M(null), ze();
      return;
    }
    E.openMain();
  }, [st, ze, E.openMain]);
  return { marks: T.marks, pointOf: S, onMark: ae, menuItems: le, panel: Je, overlay: Ge, cropping: j, toggleCrop: Z, open: E.openMain, toggle: gt, showing: st, reserveRight: st ? De : 0, enabled: !!e, backToConversation: Q, citationFlash: I.flash, openCitation: I.openRef };
}
function nv(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function rv(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const ov = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function sv() {
  const e = Ye(), t = W(() => {
    try {
      return Ve().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r, margin: o } = qn(), s = tv({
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
  }), { marks: a, pointOf: i, onMark: c, menuItems: l, panel: u, overlay: d, cropping: f, toggleCrop: h, enabled: w, toggle: g, showing: p, reserveRight: k, backToConversation: v, citationFlash: b, openCitation: y } = s;
  D(() => (r.current = w ? { backToConversation: v, openCitation: y } : {}, () => {
    r.current = {};
  }), [r, w, v, y]);
  const { documentId: S } = e, T = W(
    () => t ? vb({ marks: a, pointOf: i, port: t, documentId: S, open: o.open, setOpen: o.setOpen, onMark: c, onCite: y }) : [],
    [a, i, t, S, o, c, y]
  ), E = W(() => w ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: cs,
      pressed: p,
      onClick: g
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Gd,
      place: "bottom",
      pressed: f,
      onClick: h
    }],
    menuItems: l,
    margin: T,
    // 点了回答里的出处角标：原文栏那一页上那几句亮几秒（只看译文时是译文栏整段）。
    pageLayer: b ? ({ page: I, width: P, height: R, pane: x }) => /* @__PURE__ */ m(aw, { flash: b, page: I, pane: x, width: P, height: R }) : void 0,
    shortcuts: ov,
    reserveRight: k,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: f
  } : {}, [w, l, T, g, p, k, f, h, b]);
  return ct(E), /* @__PURE__ */ L(xe, { children: [
    u,
    d
  ] });
}
const av = { id: "ask", title: "提问", Component: sv };
function iv({ entry: e, saver: t, focused: n, onDone: r }) {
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
      Hn,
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
function cv({ entry: e, writing: t, focused: n, state: r, onDone: o }) {
  var f;
  const { saver: s, setEditing: a, remove: i, bridge: c, canWrite: l } = r, u = (f = e.note) != null && f.source && c.current.backToConversation ? e.note : null, d = e.quote ? /* @__PURE__ */ m("p", { className: "reader-margin-quote", children: e.quote }) : null;
  return t ? /* @__PURE__ */ L(xe, { children: [
    d,
    /* @__PURE__ */ m(iv, { entry: e, saver: s, focused: n, onDone: o }, s.merges[e.key] ?? 0)
  ] }) : /* @__PURE__ */ L(xe, { children: [
    d,
    /* @__PURE__ */ m(
      "div",
      {
        className: "reader-margin-text",
        onClick: (h) => {
          var w, g;
          !l || h.target.closest("a, sup.reader-note-cite") || ((g = (w = globalThis.getSelection) == null ? void 0 : w.call(globalThis)) == null ? void 0 : g.isCollapsed) === !1 || a(e.key);
        },
        children: /* @__PURE__ */ m(xs, { body: e.body, onCite: (h) => {
          var w, g;
          return (g = (w = c.current).openCitation) == null ? void 0 : g.call(w, h);
        } })
      }
    ),
    /* @__PURE__ */ L("div", { className: "reader-margin-words", children: [
      l ? /* @__PURE__ */ m(J, { className: "reader-margin-word", onClick: () => a(e.key), children: "改" }) : null,
      /* @__PURE__ */ m(J, { className: "reader-margin-word", onClick: () => void i(e).catch(() => {
      }), children: "删" }),
      u ? /* @__PURE__ */ m(J, { className: "reader-margin-word", title: "打开对话，滚到存这条笔记的那一问", onClick: () => {
        var h, w;
        return (w = (h = c.current).backToConversation) == null ? void 0 : w.call(h, u);
      }, children: "回到对话" }) : null
    ] })
  ] });
}
function lv({ notes: e }) {
  const [t, n] = N(""), r = A(!1), o = async () => {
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
    /* @__PURE__ */ m(
      Hn,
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
function uv() {
  const { activePanel: e } = Ye(), { annotations: t, notes: n, editing: r, setEditing: o, saver: s, remove: a, bridge: i, canWrite: c } = qn(), { open: l, draft: u, setOpen: d, close: f } = n, h = e === $n;
  return W(() => {
    var v;
    if (!c) return [];
    const w = { saver: s, setEditing: o, remove: a, bridge: i, canWrite: c }, g = (b) => {
      var y, S;
      return (S = (y = i.current).backToConversation) == null ? void 0 : S.call(y, b);
    }, p = (b) => {
      var y, S;
      return (S = (y = i.current).openCitation) == null ? void 0 : S.call(y, b);
    }, k = t.flatMap((b) => {
      var F;
      const { key: y, note: S, page: T, pane: E, y: I } = b, P = !h && r === y, R = !h && !!s.failures[y], x = P || R;
      if (!S && !x) return [];
      const M = x || !!(S && (l == null ? void 0 : l.id) === S.id), C = () => {
        o((V) => V === y ? null : V), f();
      }, B = S ? Nl(S.body, 80) : "正在写", O = (F = b.highlight) == null ? void 0 : F.rects.at(-1);
      return [{
        key: y,
        kind: "note",
        page: T,
        pane: E,
        y: I,
        title: B,
        ...O ? { foot: { x: O.x, y: O.y + O.h } } : null,
        label: `${S ? "笔记" : "批注"}：${B}`,
        open: M,
        toggle: (V) => {
          V ? S && (o(null), d({ id: S.id, editing: !1 })) : C();
        },
        body: (V) => {
          const K = /* @__PURE__ */ m(
            cv,
            {
              entry: b,
              writing: x,
              focused: P,
              state: w,
              onDone: () => o((te) => te === y ? null : te)
            }
          );
          return V ? S && !x ? /* @__PURE__ */ m($o, { note: S, anchor: S.anchor, editing: (l == null ? void 0 : l.editing) ?? !1, notes: n, onBack: i.current.backToConversation ? g : void 0, onCite: p }) : /* @__PURE__ */ m("div", { className: "reader-note-card reader-floating-surface", children: K }) : K;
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
      toggle: (b) => {
        b || f();
      },
      body: (b) => b ? /* @__PURE__ */ m($o, { note: null, anchor: u, editing: !0, notes: n }) : /* @__PURE__ */ m(lv, { notes: n })
    }), k;
  }, [t, n, l, u, d, f, r, o, s, a, i, c, h]);
}
function dv({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ m("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ m(J, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function Is(e) {
  const t = A(!1);
  return e && (t.current = !0), t.current;
}
const fv = dn(() => import("./AnnotationsPanel-DgJ5Xu1X.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), ql = { id: $n, label: "批注", short: "批注", Icon: zn, needsJob: !1, width: 340 };
function hv() {
  const e = Ye(), t = e.activePanel === ql.id;
  if (!Is(t)) return null;
  const r = /* @__PURE__ */ m(Fn, { fallback: null, children: /* @__PURE__ */ m(fv, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? Un(r, e.panelHost) : r;
}
function mv() {
  const { activePanel: e, versionId: t } = Ye(), { removed: n, undo: r, problem: o, canWrite: s, notes: a, focus: i, bridge: c } = qn(), l = uv(), u = W(() => s ? {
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
  return ct(u), /* @__PURE__ */ L(xe, { children: [
    /* @__PURE__ */ m(hv, {}),
    /* @__PURE__ */ m(dv, { removed: n, onUndo: r }),
    o && e !== $n ? /* @__PURE__ */ m("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const pv = {
  id: "annotations",
  title: "批注",
  Component: mv,
  panels: [ql]
};
function Sr() {
  try {
    return Ve().translationVersions ?? null;
  } catch {
    return null;
  }
}
function gv(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function yv(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function Kl(e, t, n) {
  const r = new URL(e);
  return r.searchParams.set("job_id", t), r.searchParams.delete("block_id"), n && r.searchParams.set("page_idx", `${n - 1}`), `${r.pathname}${r.search}${r.hash}`;
}
function bv({ documentId: e, jobId: t }) {
  const [n, r] = N([]), [o, s] = N(null), [a, i] = N(null);
  D(() => {
    r([]), i(null);
    const l = Sr();
    if (!l || !e) return;
    let u = !1;
    return l.list(e).then((d) => {
      u || (r(d.versions), s(d.currentVersionId), i(d.study ?? null));
    }).catch(() => {
    }), () => {
      u = !0;
    };
  }, [e, t]);
  const c = a != null && a.jobIds.includes(t) ? a.versionId : yv(n, t, o);
  return W(() => ({ versions: n, readingVersionId: c, currentVersionId: o, study: a }), [n, c, o, a]);
}
function wv({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, s] = N(null), [a, i] = N(""), [c, l] = N(""), u = A(0);
  D(() => {
    u.current += 1, s(null), i(""), l("");
  }, [e, t]);
  const d = _((w) => {
    const g = Sr(), p = n.find((v) => v.versionId === w);
    if (!g || !p || !e) return;
    const k = ++u.current;
    i(w), l(""), (async () => {
      const v = Ve(), b = await g.resolveJob(e, w);
      if (!b) throw new Error("这一份还没有能读的译文。");
      const y = await v.loadReaderPayload(b, { includeOptionalArtifacts: !0 }), S = v.resolveReaderTranslatedPdfUrl(y.jobPayload, y.manifestPayload);
      if (!S) throw new Error("这一份没有译文 PDF。");
      return { versionId: w, name: p.name, jobId: b, url: S, regions: gv(wc(y.regionsPayload)) };
    })().then((v) => {
      k === u.current && s(v);
    }).catch((v) => {
      k === u.current && l((v == null ? void 0 : v.message) || "这一份打不开。");
    }).finally(() => {
      k === u.current && i("");
    });
  }, [e, n]), f = _(() => {
    u.current += 1, s(null), i(""), l("");
  }, []), h = _(async () => {
    var p, k;
    const w = Sr();
    if (!w || !o || !e) return;
    try {
      await w.select(e, o.versionId);
    } catch (v) {
      l((v == null ? void 0 : v.message) || "换不过去，请稍后再试。");
      return;
    }
    const g = (p = globalThis.location) == null ? void 0 : p.href;
    g && ((k = globalThis.history) == null || k.replaceState(globalThis.history.state, "", Kl(g, o.jobId))), s(null);
  }, [o, e]);
  return W(() => ({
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
function vv(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: Zd,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ m(_y, { compare: e, onDone: t })
  } : null;
}
function kv(e) {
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
function Sv() {
  var i;
  const e = Ye(), t = wv({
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
  const a = W(() => {
    const c = vv(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: kv(t) };
  }, [t]);
  return ct(a), null;
}
const Tv = { id: "compare", title: "对比版本", Component: Sv }, zo = "data-page-surface", Ho = /* @__PURE__ */ new WeakMap();
function Ev(e, t) {
  return Ho.set(e, t), e.setAttribute(zo, ""), () => {
    Ho.delete(e), e.removeAttribute(zo);
  };
}
function zt(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${zo}]`);
  return t ? Ho.get(t) ?? null : null;
}
function zr(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = zt(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function Vl(e) {
  return !e || e.isCollapsed || !e.rangeCount ? [] : Xl(e.getRangeAt(0));
}
function Xl(e) {
  var a;
  const t = e.commonAncestorContainer, n = t.nodeType === 3 ? [t] : (() => {
    const i = [], c = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let l = c.nextNode(); l; l = c.nextNode()) e.intersectsNode(l) && i.push(l);
    return i;
  })(), r = [], o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const c = (a = i.parentElement) == null ? void 0 : a.closest(Do);
    if (!c) continue;
    const l = c.closest(`.${Ze}`) ?? c;
    let u = o.get(l);
    u || (u = l.getBoundingClientRect(), o.set(l, u));
    const d = document.createRange();
    if (d.selectNodeContents(i), i === e.startContainer && d.setStart(i, e.startOffset), i === e.endContainer && d.setEnd(i, e.endOffset), !!d.toString().trim())
      for (const f of d.getClientRects()) {
        const h = Math.max(f.left, u.left), w = Math.min(f.right, u.right);
        w - h > 0.5 && r.push({ left: h, top: f.top, right: w, bottom: f.bottom });
      }
  }
  const s = t.nodeType === 1 ? t : t.parentElement;
  for (const i of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!e.intersectsNode(i)) continue;
    const c = i.getBoundingClientRect();
    c.width > 0.5 && r.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return mw(r);
}
const tr = (e) => Math.min(1, Math.max(0, e));
function Yl(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, s = (r.top + r.bottom) / 2, a = t.find((f) => o >= f.left && o <= f.left + f.width && s >= f.top && s <= f.top + f.height);
    if (!a || a.width <= 0 || a.height <= 0) continue;
    const i = tr((r.left - a.left) / a.width), c = tr((r.top - a.top) / a.height), l = { x: i, y: c, w: tr((r.right - a.left) / a.width) - i, h: tr((r.bottom - a.top) / a.height) - c };
    if (l.w <= 0 || l.h <= 0) continue;
    const u = `${a.pane}:${a.page}`, d = n.get(u) ?? { page: a.page, pane: a.pane, rects: [] };
    d.rects.push(l), n.set(u, d);
  }
  return [...n.values()];
}
function hn(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(Nr)) || 0;
  return {
    page: Number(e.getAttribute(Ae)) || 0,
    pane: e.getAttribute(_e) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function Hr(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = Vl(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${Ae}][${_e}]`)) {
    const s = hn(o);
    s && r.push(s);
  }
  return Yl(n, r);
}
const li = 4, xv = 0.25;
function Mv(e, t, n) {
  const r = [];
  for (const i of [...e].sort((c, l) => c - l)) {
    const c = r[r.length - 1];
    c && i - c.left <= li ? c.count += 1 : r.push({ left: i, count: 1 });
  }
  const o = Math.max(0, ...r.map(({ count: i }) => i));
  if (o < 3) return null;
  const s = [];
  for (const { left: i, count: c } of r)
    c < Math.max(3, o * 0.35) || (!s.length || i - s[s.length - 1] > n * xv) && s.push(i);
  const a = s.filter((i) => i <= t + li).pop();
  return a === void 0 ? null : { left: a, first: a === s[0] };
}
const Rv = ".textLayer", ui = 8, Pv = 34, di = 56, Iv = 56, Av = 28, Nv = 18, _v = 54;
function Jl(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Ct(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = gw(n);
  if (!r) return null;
  const o = Hl(e);
  if (!o) return null;
  const s = r.closest(`[${Ae}]`);
  return {
    text: o,
    page: Math.max(1, Number(s == null ? void 0 : s.getAttribute(Ae)) || 1),
    pane: (s == null ? void 0 : s.getAttribute(_e)) === "translated" ? "translated" : "source",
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
const Gl = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function Lv() {
  const e = Ct();
  return e ? [{ key: "copy", label: "复制", hint: Gl ? "⌘C" : "Ctrl+C", onSelect: () => {
    As(e.text);
  } }] : [];
}
function $v(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Cv(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), s = o.top + o.height / 2;
    return n && Math.abs(s - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: s, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function Ov(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function fi(e, t) {
  const n = Jl(e), r = n == null ? void 0 : n.closest(Rv), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const s = $v(r), a = s.indexOf(o);
  if (a < 0) return null;
  const i = Math.max(0, a - 60), c = s.slice(i, Math.min(s.length, a + 61)), l = hw(Cv(c), a - i);
  if (!l) return null;
  const u = Ov(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Dv(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = fi(t.startContainer, "start"), r = fi(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function Bv(e, t, n) {
  var c, l;
  const r = e.closest(`[${Ae}]`), o = r == null ? void 0 : r.closest(`.${Ze}`);
  if (!r || !o || r.closest("[data-reader-spread]") || (c = globalThis.matchMedia) != null && c.call(globalThis, "(pointer: coarse)").matches) return null;
  const s = r.getBoundingClientRect();
  if (((l = n.current) == null ? void 0 : l.layer) !== e || Math.abs(n.current.width - s.width) > 1) {
    const u = [...e.querySelectorAll("span, text")].flatMap((d) => {
      const f = d.getBoundingClientRect();
      return f.width > 1 && f.height > 1 ? [f.left - s.left] : [];
    });
    n.current = { layer: e, width: s.width, lefts: u };
  }
  const a = Mv(n.current.lefts, t - s.left, s.width);
  if (!(a != null && a.first)) return null;
  const i = s.left + a.left - Nv;
  return i - Math.max(s.left, o.getBoundingClientRect().left) >= _v ? i : null;
}
function Fv({ menuItemsAt: e }) {
  const t = A(null), n = A(!1), r = A(!1), o = A(0), s = A(e);
  s.current = e;
  const [a, i] = N(null), c = A(null), l = A(null), u = _(() => {
    var P;
    o.current = 0;
    const f = t.current;
    if (!f) return;
    const h = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null, w = Vl(h), g = w.length && h ? zt(Jl(h.getRangeAt(0).startContainer)) : null, p = g ? w.flatMap((R) => g.project(R) ?? []) : w, k = g ? [] : p, v = f.getBoundingClientRect();
    for (; f.children.length > k.length; ) f.lastElementChild.remove();
    if (k.forEach((R, x) => {
      const M = f.children[x] ?? f.appendChild(document.createElement("div"));
      M.className = "reader-selection-band", M.style.left = `${R.left - v.left}px`, M.style.top = `${R.top - v.top}px`, M.style.width = `${R.right - R.left}px`, M.style.height = `${R.bottom - R.top}px`;
    }), !n.current) return;
    const b = Ct(h);
    if (!b || !p.length) {
      n.current = !1, i(null);
      return;
    }
    const y = p[0], S = p[p.length - 1], T = (Math.min(...p.map((R) => R.left)) + Math.max(...p.map((R) => R.right))) / 2 - v.left, E = y.top - v.top - ui - Pv, I = g ? null : Bv(b.layer, y.left, l);
    i((R) => {
      var B;
      const x = R && R.text === b.text ? R.actions : s.current({
        target: b.layer,
        clientX: (w[0].left + w[0].right) / 2,
        clientY: (w[0].top + w[0].bottom) / 2,
        page: b.page
      }).filter((O) => O.inSelectionBar), M = I !== null;
      let C = { left: 0, top: 0 };
      if (M) {
        const O = (x.length + 1) * Av, F = (y.top + y.bottom) / 2 - v.top;
        C = { left: I - v.left, top: Math.min(Math.max(F - O / 2, di), v.height - O - Iv) };
      } else {
        const O = ((B = c.current) == null ? void 0 : B.offsetWidth) || 220;
        C = { left: Math.min(Math.max(T, O / 2 + 8), v.width - O / 2 - 8), top: E >= di ? E : S.bottom - v.top + ui };
      }
      return R && R.text === b.text && R.aside === M && Math.abs(R.left - C.left) < 0.5 && Math.abs(R.top - C.top) < 0.5 ? R : { aside: M, ...C, text: b.text, page: b.page, pane: b.pane, actions: x };
    });
  }, []), d = _(() => {
    o.current || (o.current = requestAnimationFrame(u));
  }, [u]);
  return D(() => {
    const f = t.current, h = f == null ? void 0 : f.parentElement, w = f == null ? void 0 : f.closest(`.${Vc}`);
    if (!f || !h) return;
    const g = () => {
      w && delete w.dataset.selectPane;
    }, p = (y) => {
      var E, I, P;
      const S = y.target;
      if (S && ((E = c.current) != null && E.contains(S))) return;
      n.current = !1, i(null);
      const T = (P = (I = S == null ? void 0 : S.closest) == null ? void 0 : I.call(S, `[${Ae}][${_e}]`)) == null ? void 0 : P.getAttribute(_e);
      r.current = !!(T || zt(S)) && y.button === 0, w && T && y.button === 0 && (w.dataset.selectPane = T);
    }, k = (y) => {
      var E;
      g();
      const S = r.current;
      if (r.current = !1, y.button !== 0 || !S) return;
      const T = ((E = globalThis.getSelection) == null ? void 0 : E.call(globalThis)) ?? null;
      Ct(T) && (Dv(T), n.current = !0, d());
    }, v = (y) => {
      const S = Ct();
      !S || !y.clipboardData || (y.clipboardData.setData("text/plain", S.text), y.preventDefault());
    }, b = (y) => {
      y.key === "Escape" && n.current && (y.stopPropagation(), n.current = !1, i(null));
    };
    return h.addEventListener("pointerdown", p, !0), window.addEventListener("pointerup", k), window.addEventListener("pointercancel", g), document.addEventListener("selectionchange", d), document.addEventListener("copy", v), document.addEventListener("keydown", b), h.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      g(), o.current && cancelAnimationFrame(o.current), h.removeEventListener("pointerdown", p, !0), window.removeEventListener("pointerup", k), window.removeEventListener("pointercancel", g), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", v), document.removeEventListener("keydown", b), h.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ L(xe, { children: [
    /* @__PURE__ */ m("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    a ? /* @__PURE__ */ m(
      zv,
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
function zv({ bar: e, onDone: t, ref: n }) {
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
          J,
          {
            className: "reader-selection-action",
            title: Gl ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              As(e.text).then((s) => o(s));
            },
            children: [
              r ? /* @__PURE__ */ m(yr, { ...Ie, "aria-hidden": !0 }) : /* @__PURE__ */ m(is, { ...Ie, "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((s) => {
          const a = s.icon ?? cs;
          return /* @__PURE__ */ L(
            J,
            {
              className: "reader-selection-action",
              title: s.disabled || (s.hint ? `${s.label}（${s.hint}）` : s.label),
              disabled: !!s.disabled,
              onClick: () => {
                t(), s.onSelect();
              },
              children: [
                /* @__PURE__ */ m(a, { ...Ie, "aria-hidden": !0 }),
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
function nr(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function hi(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const s = e[o];
    if (s.rects.some((a) => t >= a.x - r && t <= a.x + a.w + r && n >= a.y - r && n <= a.y + a.h + r)) return s;
  }
  return null;
}
function Hv(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((s) => s.page === t && s.pane === n && s.text.trim() === o) ?? null;
}
const Uv = 4e3, jv = 104;
function Zl(e, t) {
  const n = Ct();
  if (!n) return null;
  const r = Hr().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, Uv), s = r.map((i) => Hv(t.highlights, i.page, i.pane, o));
  return { mark: () => {
    var c, l;
    const i = r.map(async (u, d) => {
      const f = u.pane;
      if (s[d]) return s[d];
      const h = u.rects[0], w = Fr(e.regions, e.metadata, f, u.page, { x: h.x + Math.min(h.w, 0.01), y: h.y + h.h / 2 });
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
  }, sames: s, done: s.every(Boolean) };
}
function Wv(e, t, n = null) {
  const r = Zl(e, t);
  if (!r) return [];
  const { done: o, mark: s } = r;
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: Qd,
    onSelect: () => {
      o || s();
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: zn,
    onSelect: () => void s()[0].then((a) => {
      a && n(a);
    })
  }] : []];
}
function qv({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const s = A(null), a = A(0), c = r !== null && (o.current !== r.serial || a.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return D(() => {
    if (!c) return;
    const u = r.serial;
    if (a.current === u) return;
    const d = setTimeout(() => {
      var f, h, w;
      o.current = u, a.current = u, (w = (h = (f = s.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : h.scrollIntoView) == null || w.call(h, { block: "center", behavior: "smooth" });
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
function Kv({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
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
        t ? /* @__PURE__ */ L(J, { className: "reader-selection-action", title: "给这段写批注", onClick: t, children: [
          /* @__PURE__ */ m(zn, { ...Ie, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ L(J, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          As(e.highlight.text).then((a) => {
            s(a), a && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ m(is, { ...Ie, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ L(J, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ m(Ir, { ...Ie, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function Vv() {
  const e = Ye(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: s, point: a, annotate: i, remove: c } = qn(), [l, u] = N(null), d = A(0), f = A(!1);
  f.current = !!l;
  const { shellEl: h, versionId: w } = e;
  D(() => {
    if (!h || !r) return;
    const E = h.closest(".reader-stage") ?? h, I = (x) => {
      var V, K, te, ee;
      if (x.button !== 0 || ((K = (V = globalThis.getSelection) == null ? void 0 : V.call(globalThis)) == null ? void 0 : K.isCollapsed) === !1) return;
      const M = zr(x), C = (ee = (te = M.target) == null ? void 0 : te.closest) == null ? void 0 : ee.call(te, `[${Ae}][${_e}]`), B = C ? hn(C) : null;
      if (!B) {
        zt(M.target) && u(null);
        return;
      }
      const O = nr(t.highlights, B.page, B.pane, w), F = hi(O, (M.clientX - B.left) / B.width, (M.clientY - B.top) / B.height);
      u(F ? { highlight: F, left: Math.max(jv, x.clientX), top: Math.max(8, x.clientY - 42) } : null), F && a(`highlight:${F.id}`, "page");
    }, P = () => u(null), R = (x) => {
      x.key !== "Escape" || !f.current || (x.stopPropagation(), P());
    };
    return E.addEventListener("click", I), E.addEventListener("scroll", P, { capture: !0, passive: !0 }), document.addEventListener("keydown", R), () => {
      E.removeEventListener("click", I), E.removeEventListener("scroll", P, { capture: !0 }), document.removeEventListener("keydown", R);
    };
  }, [h, r, t.highlights, w, a]);
  const { highlights: g, add: p, remove: k } = t, { regions: v, metadata: b } = e, y = _(() => Wv({ regions: v, metadata: b, versionId: w }, { highlights: g, add: p }, o ? i : null), [v, b, w, g, p, o, i]), S = W(() => ({
    mark: async () => {
      const E = Zl({ regions: v, metadata: b, versionId: w }, { highlights: g, add: p });
      return E ? (await Promise.all(E.mark())).filter((P, R) => !!P && !E.sames[R]) : [];
    },
    at: (E, I, P, R) => hi(nr(g, E, I, w), P, R),
    erasable: ({ id: E }) => !E.startsWith("pending-") && !n.some(({ highlight: I, note: P }) => (I == null ? void 0 : I.id) === E && P),
    remove: ({ id: E }) => k(E),
    restore: ({ id: E, createdAt: I, ...P }) => p(P)
  }), [v, b, w, g, p, k, n]), T = W(() => r ? {
    menuItems: y,
    pageLayer: ({ page: E, pane: I, width: P, height: R, active: x }) => x && I !== "compare" ? /* @__PURE__ */ m(qv, { highlights: nr(g, E, I, w), width: P, height: R, focus: s, shown: d }) : null,
    book: {
      marker: S,
      paint: (E, I) => nr(g, E, I, w).map(({ id: P, rects: R }) => ({
        kind: "highlight",
        id: P,
        rects: R,
        pointed: (s == null ? void 0 : s.from) === "list" && s.key === `highlight:${P}` ? s.serial : void 0
      }))
    }
  } : {}, [r, y, g, w, s, S]);
  return ct(T), /* @__PURE__ */ L(xe, { children: [
    l ? /* @__PURE__ */ m(
      Kv,
      {
        picked: l,
        onClose: () => u(null),
        onAnnotate: o ? () => {
          u(null), i(l.highlight);
        } : null,
        onRemove: () => {
          u(null);
          const E = n.find(({ highlight: I }) => (I == null ? void 0 : I.id) === l.highlight.id);
          E && c(E).catch(() => {
          });
        }
      }
    ) : null,
    t.error ? /* @__PURE__ */ m("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const Xv = { id: "highlights", title: "高亮", Component: Vv }, Yv = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', rr = 1.5;
function Jv(e, t) {
  const n = We(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function Gv(e) {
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
function Zv({ page: e, width: t, height: n, regions: r, metadata: o, text: s, arrivedAt: a }) {
  const { items: i, scale: c } = W(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((h, w) => (h.readingOrder ?? 0) - (w.readingOrder ?? 0));
    for (const h of d) {
      const w = Jv(h, s);
      if (!w) continue;
      const g = Qe(h, o, "source");
      if (!g || g.box.page !== e) continue;
      const p = et(g, t, n);
      !p || p.width < 2 || p.height < 2 || (!u && ((f = g.pageSize) != null && f.width) && (u = t / g.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: h.itemId,
          translatedText: w.content,
          status: "html",
          kind: w.kind,
          sourceText: h.source.text || "",
          typography: s === "source" && w.kind !== "display_formula" ? { font_family: Yv } : void 0,
          rect: {
            left: p.left - rr,
            top: p.top - rr,
            width: p.width + rr * 2,
            height: p.height + rr * 2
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
const Qv = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], mi = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function e0() {
  var T;
  const e = Ye(), [t, n] = N(null), [r, o] = N(0), [s, a] = N(!1), i = W(() => Gv(e.regions), [e.regions]), c = kh(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", h = ((T = l == null ? void 0 : l.source.background) == null ? void 0 : T.url) || "", [w, g] = N(null);
  D(() => {
    if (g(null), !h) return;
    const E = new AbortController();
    return Hc(h, E.signal).then((I) => {
      !E.signal.aborted && I && g(I);
    }).catch((I) => {
      E.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", I);
    }), () => E.abort();
  }, [h]);
  const p = !e.sourceOnly, { metadata: k, visibleMode: v, setWorkspace: b, translatedPane: y } = e, S = W(() => {
    const E = (I) => {
      n(I), o(Date.now()), I && v === "translated" && b("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: ef,
        pressed: !!t,
        popup: (I) => /* @__PURE__ */ L("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          Qv.filter((P) => P.value !== "translated" || p).map((P) => /* @__PURE__ */ m(
            J,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === P.value,
              title: P.hint,
              onClick: () => {
                E(P.value), I();
              },
              children: P.label
            },
            P.label
          )),
          t === "translated" && d ? /* @__PURE__ */ L(xe, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ L("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              mi[d.reason] || mi.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ m(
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
          t === "translated" && f ? /* @__PURE__ */ L(xe, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          y.canHtml ? /* @__PURE__ */ L(xe, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m(
              J,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": y.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  y.setUsePdf(!y.usePdf), I();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          l ? /* @__PURE__ */ L(xe, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m(
              J,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": s,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  a((P) => !P), t || E("translated"), I();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ m("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: I, width: P, height: R, pane: x, active: M }) => !M || x !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ m(
        Ts,
        {
          source: l.source,
          page: I,
          width: P,
          height: R,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: s,
          backgroundPdf: w
        }
      ) : /* @__PURE__ */ m(
        Zv,
        {
          page: I,
          width: P,
          height: R,
          regions: i.get(I) ?? [],
          metadata: k,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, k, p, v, b, l, s, d, f, u, w, y]);
  return ct(S), null;
}
const t0 = { id: "html-page", title: "HTML 页", Component: e0 };
function Ql(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function Uo(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = Ql(e, t), r.fillRect(0, 0, 1, 1);
  const [o, s, a] = r.getImageData(0, 0, 1, 1).data;
  return [o, s, a];
}
const Ur = ["danger", "accent", "ok"], eu = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function jr(e) {
  return e != null && e.tool ? e.tool === "pen" ? Ur.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function tu(e, t) {
  !t || t === jr(e) ? e.setTool(null) : Ur.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const nu = (e, t) => Ur.includes(e) ? Uo(`var(--${e})`, t) : [0, 0, 0];
function n0({ tool: e, picture: t }) {
  const n = A(null);
  return D(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", nu(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ m("canvas", { ref: n, "aria-hidden": !0 });
}
function ru({ ink: e, titles: t, onPick: n }) {
  const r = jr(e);
  return /* @__PURE__ */ m(xe, { children: eu.map(({ key: o, picture: s, label: a }) => /* @__PURE__ */ m(
    J,
    {
      className: "reader-ink-pen",
      "aria-label": a,
      title: (t == null ? void 0 : t[o]) ?? a,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        tu(e, o), n == null || n();
      },
      children: /* @__PURE__ */ m(n0, { tool: o, picture: s })
    },
    o
  )) });
}
function r0(e) {
  const t = jr(e), [n, r] = N(null);
  return D(() => {
    var a;
    const o = (a = eu.find(({ key: i }) => i === t)) == null ? void 0 : a.picture;
    if (!t || !o) return;
    let s = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, nu(t, document.body))).then((i) => {
      s || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function o0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function s0({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ L(xe, { children: [
    /* @__PURE__ */ m(ru, { ink: e, onPick: r }),
    /* @__PURE__ */ m("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ m(J, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ m(Rc, { ...ke, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ m(
      J,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ m(Ir, { ...ke, "aria-hidden": !0 })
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
        children: /* @__PURE__ */ m(mt, { ...ke, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function pi({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ m("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ m(s0, { ink: e, page: t, onPick: n }) });
}
function a0(e) {
  const t = A(e);
  t.current = e, D(() => {
    const n = (r) => {
      if (o0(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const i0 = "danger", jo = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function ou(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const gi = 0.015, Wo = "retainpdf.reader.ink.v1:";
function yi(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(Wo + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function c0(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(Wo + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(Wo + e);
    } catch {
    }
}
function su(e, t, n, r, o, s) {
  const a = gi * gi;
  return e.filter((i) => Ns(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * s) ** 2 <= a)).map((i) => i.id);
}
function Ns(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function au(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function l0(e) {
  const [t, n] = N(null), [r, o] = N(i0), [s, a] = N(() => yi(e)), i = A(s), c = A([]);
  D(() => {
    const p = yi(e);
    i.current = p, a(p), c.current = [];
  }, [e]);
  const l = _((p) => {
    i.current = p, a(p), c0(e, p);
  }, [e]), u = _((p) => {
    const k = i.current, v = p(k);
    v !== k && (c.current = [...c.current.slice(-49), k], l(v));
  }, [l]), d = _((p) => {
    if (p.points.length < 1) return "";
    const k = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((v) => [...v, { ...p, id: k }]), k;
  }, [u]), f = _((p) => {
    u((k) => [...k, ...p.filter((v) => !k.some(({ id: b }) => b === v.id))]);
  }, [u]), h = _((p) => {
    p.length && u((k) => k.filter((v) => !p.includes(v.id)));
  }, [u]), w = _((p) => {
    u((k) => k.some((v) => v.page === p) ? k.filter((v) => v.page !== p) : k);
  }, [u]), g = _(() => {
    const p = c.current.pop();
    p && l(p);
  }, [l]);
  return W(
    () => ({ tool: t, color: r, strokes: s, setTool: n, setColor: o, add: d, restore: f, erase: h, undo: g, clearPage: w }),
    [t, r, s, d, f, h, g, w]
  );
}
const u0 = "reader-ink-layer";
function d0(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([s, a]) => `${(s * t).toFixed(1)} ${(a * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function bi({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ m(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: d0(e.points, t, n),
      style: { stroke: ou(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function f0({ page: e, pane: t, width: n, height: r, ink: o, cursor: s }) {
  const [a, i] = N(null), c = A(!1), l = o.strokes.filter((k) => Ns(k, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (k) => {
    const v = k.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (k.clientX - v.left) / Math.max(1, v.width))),
      Math.min(1, Math.max(0, (k.clientY - v.top) / Math.max(1, v.height)))
    ];
  }, h = (k, v) => o.erase(su(o.strokes, e, t, k, v, r / Math.max(1, n))), w = (k) => {
    if (!o.tool || k.button !== 0) return;
    k.preventDefault(), k.stopPropagation(), k.currentTarget.setPointerCapture(k.pointerId), c.current = !0;
    const [v, b] = f(k);
    o.tool === "eraser" ? h(v, b) : i([[v, b]]);
  }, g = (k) => {
    if (!c.current || !o.tool) return;
    k.stopPropagation();
    const [v, b] = f(k);
    o.tool === "eraser" ? h(v, b) : i((y) => y ? au(y, v, b) : [[v, b]]);
  }, p = (k) => {
    c.current && (c.current = !1, k.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: jo[o.tool], points: a }), i(null));
  };
  return /* @__PURE__ */ L(
    "svg",
    {
      className: u0,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && s ? { cursor: s } : void 0,
      onPointerDown: w,
      onPointerMove: g,
      onPointerUp: p,
      onPointerCancel: p,
      children: [
        l.map((k) => /* @__PURE__ */ m(bi, { stroke: k, width: n, height: r }, k.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ m(bi, { stroke: { tool: o.tool, color: d, width: jo[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const h0 = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function m0(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: la,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ L("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ m(la, { ...ke }),
        /* @__PURE__ */ m("span", { className: "reader-ink-dot", style: { background: ou(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (n) => /* @__PURE__ */ m(pi, { ink: e, onPick: n })
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ m(pi, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: s, active: a }) => a ? /* @__PURE__ */ m(f0, { page: n, pane: r, width: o, height: s, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => Ns(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: h0
  };
}
function p0() {
  const e = Ye(), t = l0(e.resetKey);
  a0(t);
  const n = r0(t), r = W(() => m0(t, n), [t, n]);
  return ct(r), null;
}
const g0 = { id: "ink", title: "画笔", Component: p0 }, y0 = dn(() => import("./ReaderMarkdownPanel-Dm9_ReS1.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), iu = { id: "markdown", label: "Markdown", short: "MD", Icon: tf, needsJob: !0 };
function b0() {
  const e = Ye(), t = e.activePanel === iu.id;
  if (!Is(t)) return null;
  const r = /* @__PURE__ */ m(Fn, { fallback: null, children: /* @__PURE__ */ m(y0, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? Un(r, e.panelHost) : r;
}
const w0 = {
  id: "markdown",
  title: "Markdown",
  Component: b0,
  panels: [iu]
}, v0 = /* @__PURE__ */ new Set(["metadata", "table_of_contents", "reference_entry", "page_number", "header", "footer", "page_header", "page_footer", "aside_text", "formula_number"]), k0 = /* @__PURE__ */ new Set(["title", "heading", "doc_title", "paragraph_title"]), cu = (e) => `${e.subType || ""}`.toLowerCase();
function lu(e, t) {
  const n = `${e.source.text || e.markdown || ""}`.trim(), r = t === "translated" && `${e.translatedBlockText || e.translated.text || ""}`.trim() || n;
  return We(e) === "formula" && r ? `$$${vc(r)}$$` : r;
}
function S0(e, t) {
  return e.flatMap((n) => {
    const r = cu(n);
    if (v0.has(r) || We(n) === "figure" && !n.source.text.trim()) return [];
    const o = lu(n, t);
    return o ? [{ ref: n.itemId, page: (t === "translated" ? n.translated : n.source).page, text: o, ...k0.has(r) || n.headingLevel ? { heading: !0 } : {} }] : [];
  });
}
function yR(e) {
  return e.map((t) => ({ ref: t.itemId, page: t.source.page, sub: cu(t) || (t.headingLevel ? "heading" : t.regionType), text: lu(t, "source") }));
}
function uu(e, t, n) {
  const r = Qe(e, t, n), o = r ? et(r, 1, 1) : null;
  return r && o ? { page: r.box.page, rect: { x: o.left, y: o.top, w: o.width, h: o.height } } : null;
}
function T0(e, t, n) {
  return e.flatMap((r) => n.some(({ page: s, pane: a, rects: i }) => {
    if (a !== "source" && a !== "translated") return !1;
    const c = uu(r, t, a);
    return (c == null ? void 0 : c.page) === s && i.some((l) => {
      const u = l.y + l.h / 2;
      return u > c.rect.y && u < c.rect.y + c.rect.h && l.x < c.rect.x + c.rect.w && l.x + l.w > c.rect.x;
    });
  }) ? [r.itemId] : []);
}
function _s(e, { regions: t, metadata: n, visibleMode: r }) {
  const o = e.pane ?? "source", s = r === "compare" ? o : r, a = uu(t.find((i) => i.itemId === e.ref), n, s);
  return { ref: e.ref, pane: s, page: (a == null ? void 0 : a.page) ?? e.page, box: (a == null ? void 0 : a.rect) ?? null, quote: s === o ? e.quote : "" };
}
function E0(e, t, n) {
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
function bR(e, t, n) {
  const r = e.length ? ws(e).flatMap((o) => o.page ? [{ title: o.title, page: o.page, level: o.level }] : []) : t.flatMap((o) => o.headingLevel ? [{ title: o.source.text.replace(/\s+/g, " ").trim(), page: o.source.page, level: o.headingLevel }] : []);
  return r.flatMap((o, s) => {
    if (o.page > n) return [];
    const a = r.slice(s + 1).find((i) => i.level <= o.level);
    return !a || a.page >= n ? [{ title: o.title, from: o.page, to: (a == null ? void 0 : a.page) ?? Number.MAX_SAFE_INTEGER, level: o.level }] : [];
  }).sort((o, s) => s.level - o.level || s.from - o.from).map(({ title: o, from: s, to: a }) => ({ title: o, from: s, to: a }));
}
function x0({ body: e, inline: t = !1, className: n = "" }) {
  const r = A(null);
  return Al(r, e, { inline: t }), /* @__PURE__ */ m("div", { ref: r, className: `reader-quiz-text ${n}`.trim() });
}
const M0 = (e) => e.replace(/[*_`$]/g, "").replace(/\s+/g, " ").trim();
function R0({ questions: e, left: t, onAgain: n }) {
  return /* @__PURE__ */ L(xe, { children: [
    e.map((r, o) => /* @__PURE__ */ L("div", { className: "reader-margin-stem", "data-left": o < t ? "true" : void 0, children: [
      /* @__PURE__ */ m(x0, { inline: !0, body: r.stem }),
      /* @__PURE__ */ m("span", { className: "reader-margin-quiet", children: o < t ? "还不会" : "会了" })
    ] }, r.id)),
    /* @__PURE__ */ m("div", { className: "reader-margin-words", children: /* @__PURE__ */ m(J, { className: "reader-margin-word", onClick: n, children: "再做一遍" }) })
  ] });
}
function P0({ dots: e, questions: t, open: n, setOpen: r, onOpen: o }) {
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
      title: M0(((u = c[0]) == null ? void 0 : u.stem) ?? ""),
      meta: a.left ? `${a.ids.length > 1 ? `${a.left} 题` : ""}还不会` : "会了",
      label: `做过 ${a.ids.length} 题${a.left ? `，${a.left} 题还不会` : "，都会了"}`,
      open: n === i,
      toggle: (d) => r(d ? i : null),
      body: () => /* @__PURE__ */ m(R0, { questions: c, left: a.left, onAgain: l }),
      away: l
    };
  });
}
function I0({ marks: e, width: t, height: n }) {
  return e.length ? /* @__PURE__ */ m("div", { className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap(({ rects: r }) => r).map((r, o) => /* @__PURE__ */ m("div", { className: "reader-highlight", style: { left: r.x * t, top: r.y * n, width: r.w * t, height: r.h * n } }, o)) }) : null;
}
const or = { questions: [], attempts: [] }, ao = (e) => (e instanceof Error ? e.message : String(e)) || "浏览器没存成";
function Xt(e, t) {
  const n = (r, o = []) => {
    if (!o.length) return r;
    const s = new Set(o.map(({ id: a }) => a));
    return [...r.filter(({ id: a }) => !s.has(a)), ...o];
  };
  return { questions: n(e.questions, t.questions), attempts: n(e.attempts, t.attempts) };
}
function A0(e, t, n) {
  const [r, o] = N(or), [s, a] = N("loading"), [i, c] = N(""), l = A(or), u = A(null), d = A(t);
  d.current = t;
  const f = _(async () => {
    if (!(!e || !t)) {
      a("loading");
      try {
        const S = await e.load(t);
        if (d.current !== t) return;
        o((T) => Xt(S, T)), a("ready"), c("");
      } catch (S) {
        if (d.current !== t) return;
        a("failed"), c(`以前的题没读出来：${ao(S)}`);
      }
    }
  }, [e, t]);
  D(() => {
    o(or), c(""), f();
  }, [f]);
  const h = _(() => {
    if (!e || u.current) return;
    const S = l.current;
    !S.questions.length && !S.attempts.length || (l.current = or, u.current = e.save(S).then(() => {
      u.current = null, !l.current.questions.length && !l.current.attempts.length && c(""), h();
    }, (T) => {
      u.current = null, l.current = Xt(S, l.current), c(`没存下来：${ao(T)}`);
    }));
  }, [e]), w = _((S) => {
    o((T) => Xt(T, S)), l.current = Xt(l.current, S), h();
  }, [h]), g = A(r);
  g.current = r;
  const p = _((S) => {
    const T = new Set(S), E = (R) => ({ questions: R.questions.filter(({ id: x }) => !T.has(x)), attempts: R.attempts.filter(({ questionId: x }) => !T.has(x)) }), I = { questions: g.current.questions.filter(({ id: R }) => T.has(R)), attempts: g.current.attempts.filter(({ questionId: R }) => T.has(R)) };
    if (!e || !I.questions.length) return;
    const P = t;
    l.current = E(l.current), o(E), (async () => {
      try {
        await u.current;
        for (const R of S) await e.remove(R);
      } catch (R) {
        if (d.current !== P) return;
        o((x) => Xt(x, I)), c(`没删成：${ao(R)}`);
        return;
      }
      d.current === P && n(S.length > 1 ? ` ${S.length} 道题` : "这道题", async () => {
        await e.save(I), d.current === P && o((R) => Xt(I, R));
      });
    })();
  }, [e, t, n]), k = _(() => {
    s === "failed" && f(), h();
  }, [s, f, h]), v = _((S) => w({ questions: [...S] }), [w]), b = _((S) => w({ attempts: [S] }), [w]), y = W(() => Tf(r.attempts), [r.attempts]);
  return W(() => ({ ...r, status: s, records: y, problem: i, retry: k, add: v, record: b, remove: p }), [r, s, y, i, k, v, b, p]);
}
const wi = 12, N0 = (e, t, n) => Math.max(t, Math.min(e, n));
function wR({ room: e, page: t, source: n, width: r, height: o }) {
  const s = { left: Math.max(e.left, e.right - r), top: Math.max(e.top, e.bottom - o) };
  if (!t) return s;
  const a = N0(n ? (n.top + n.bottom) / 2 - o / 2 : t.top, e.top, s.top), i = t.right + wi;
  if (i + r <= e.right) return { left: i, top: a };
  const c = t.left - wi - r;
  return c >= e.left ? { left: c, top: a } : s;
}
function _0({ room: e, source: t, card: n }) {
  const o = !n || n.left >= t.right || n.right <= t.left ? e.bottom : Math.max(e.top, Math.min(e.bottom, n.top - 8));
  if (t.top >= e.top && t.bottom <= o) return 0;
  const s = Math.max(0, o - e.top - (t.bottom - t.top));
  return t.top - (e.top + Math.min(s / 2, 120));
}
const L0 = /[\p{L}\p{N}]/u;
function du(e) {
  const t = [];
  let n = 0;
  for (const r of e) {
    const o = n + r.length;
    for (const s of r.normalize("NFKC").toLowerCase()) L0.test(s) && t.push({ char: s, start: n, end: o });
    n = o;
  }
  return t;
}
function $0(e) {
  const t = { text: "", at: [] }, n = e.ownerDocument.createTreeWalker(
    e,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  for (let r = n.nextNode(); r; r = n.nextNode())
    for (const { char: o, start: s, end: a } of du(r.data)) {
      for (let i = 0; i < o.length; i += 1) t.at.push({ node: r, start: s, end: a });
      t.text += o;
    }
  return t;
}
function C0(e) {
  return e.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/).map((t) => du(t).map(({ char: n }) => n).join("")).filter(Boolean);
}
const sr = 12;
function io(e, t, n) {
  const r = e.indexOf(t, n);
  if (r >= 0) return [r, r + t.length];
  if (t.length < sr * 2) return null;
  const o = e.indexOf(t.slice(0, sr), n);
  if (o < 0) return null;
  const s = e.indexOf(t.slice(-sr), o);
  return s >= 0 && s - o < t.length * 1.5 ? [o, s + sr] : null;
}
function O0(e, t, n = () => !0) {
  const r = C0(t);
  if (r.join("").length < 4) return null;
  const { text: o, at: s } = $0(e), [a, ...i] = r;
  for (let c = 0, l = io(o, a, c); l; c = l[0] + 1, l = io(o, a, c)) {
    let u = l[1];
    for (const f of i) {
      const h = io(o, f, u);
      h && h[0] - u < 160 && (u = h[1]);
    }
    const d = e.ownerDocument.createRange();
    if (d.setStart(s[l[0]].node, s[l[0]].start), d.setEnd(s[u - 1].node, s[u - 1].end), n(d)) return d;
  }
  return null;
}
const vi = 30, D0 = 120, fu = (e) => {
  var t;
  return ((t = e.shellEl) == null ? void 0 : t.closest(".reader-stage")) ?? e.shellEl;
};
function B0(e) {
  var r;
  const t = e.getBoundingClientRect(), n = (r = e.querySelector(".reader-side-rail")) == null ? void 0 : r.getBoundingClientRect();
  return { left: t.left + 12, top: t.top + 60, right: n != null && n.width ? n.left - 12 : t.right - 12, bottom: t.bottom - 60 };
}
function hu(e, t) {
  var r;
  const n = fu(e);
  return n != null && n.querySelector(":scope > .reader-book") ? n.querySelector(`.reader-book ${Ot(t.page)}`) : ((r = e.shellEl) == null ? void 0 : r.querySelector(Ot(t.page, t.pane))) ?? null;
}
const ki = (e, t, n) => {
  const r = { left: t.left + n.x * t.width, top: t.top + n.y * t.height, right: t.left + (n.x + n.w) * t.width, bottom: t.top + (n.y + n.h) * t.height }, o = zt(e);
  return o ? o.project(r) : r;
};
function Si(e, t, n = []) {
  const r = t && hu(e, t), o = r && hn(r), s = o && ki(r, o, { x: 0, y: 0, w: 1, h: 1 });
  if (!s) return null;
  const a = (n.length ? n : t.box ? [t.box] : []).flatMap((i) => ki(r, o, i) ?? []);
  return {
    page: s,
    source: a.length ? { left: Math.min(...a.map((i) => i.left)), top: Math.min(...a.map((i) => i.top)), right: Math.max(...a.map((i) => i.right)), bottom: Math.max(...a.map((i) => i.bottom)) } : null
  };
}
function F0(e, t) {
  const n = [".reader-layout-page", ".reader-html-page", ".textLayer"].map((i) => e.querySelector(i)).find((i) => {
    var c;
    return (c = i == null ? void 0 : i.textContent) == null ? void 0 : c.trim();
  }), r = n && hn(e);
  if (!r) return null;
  const o = (i) => {
    var c;
    return ((c = Yl(Xl(i), [r])[0]) == null ? void 0 : c.rects) ?? [];
  }, s = t.box, a = O0(n, t.quote, (i) => {
    const c = o(i)[0];
    return !s || !!(c && c.y + c.h > s.y - 0.01 && c.y < s.y + s.h + 0.01);
  });
  return a ? o(a) : [];
}
function z0(e) {
  const t = A(e);
  t.current = e;
  const [n, r] = N([]), o = A(0), s = _(() => {
    o.current += 1, r((i) => i.length ? [] : i);
  }, []), a = _(async (i, c) => {
    o.current += 1;
    const l = o.current, u = i.sources.map((w) => _s(w, t.current)), [d] = u;
    if (!d) return;
    Si(t.current, d) || t.current.goToPage(d.page, d.pane, "复习");
    const f = (w) => {
      var b, y, S;
      const { shellEl: g } = t.current, p = fu(t.current), k = (b = Si(t.current, d, w)) == null ? void 0 : b.source;
      if (!g || !p || !k || p.querySelector(":scope > .reader-book")) return;
      const v = _0({ room: B0(p), source: k, card: ((y = c()) == null ? void 0 : y.getBoundingClientRect()) ?? null });
      v && ((S = g.scrollTo) == null || S.call(g, { top: g.scrollTop + v, behavior: "smooth" }));
    }, h = u.map(() => null);
    for (let w = 0; w <= vi; w += 1) {
      const g = w === vi;
      if (u.forEach((p, k) => {
        if (h[k]) return;
        const v = hu(t.current, p), b = p.quote && v ? F0(v, p) : p.quote ? null : [];
        if (b === null && !g) return;
        const y = b != null && b.length ? b : p.box ? [p.box] : [], S = v != null && v.closest(".reader-book") ? v.getAttribute(_e) : p.pane;
        h[k] = { page: p.page, pane: S, rects: y }, k === 0 && requestAnimationFrame(() => {
          o.current === l && f(y);
        });
      }), r(h.filter((p) => !!(p != null && p.rects.length))), h.every(Boolean) || (w === 0 && f([]), await new Promise((p) => setTimeout(p, D0)), o.current !== l)) return;
    }
  }, []);
  return D(() => () => {
    o.current += 1;
  }, []), W(() => ({ marks: n, show: a, clear: s }), [n, a, s]);
}
const H0 = dn(() => import("./QuizCard-v-k5NI0Y.js")), U0 = dn(() => import("./QuizReview-DaY_Iz15.js")), j0 = "(max-width: 899px)";
function W0() {
  try {
    const e = Ve();
    return { ask: e.ask ?? null, learning: e.learning === void 0 ? xf() : e.learning };
  } catch {
    return { ask: null, learning: null };
  }
}
function q0() {
  const e = Ye(), { documentId: t, resetKey: n, regions: r, metadata: o, visibleMode: s, closePanel: a } = e, { offerUndo: i, top: c, margin: l } = qn(), u = W(W0, []), d = A0(u.learning, t, i), f = z0(e), [h, w] = N(null), g = A(0);
  D(() => w(null), [n]);
  const p = _((B) => {
    g.current += 1, w({ ...B, serial: g.current });
  }, []), k = _(() => w(null), []), v = _((B) => {
    const O = Ct(), F = O ? Hr() : [], V = B.target.closest(`[${Ae}]`), K = V && hn(V), te = (O == null ? void 0 : O.pane) ?? ((K == null ? void 0 : K.pane) === "translated" ? "translated" : "source");
    let ee = O ? T0(r, o, F) : [];
    if (!ee.length && K) {
      const re = Fr(r, o, te, K.page, { x: (B.clientX - K.left) / K.width, y: (B.clientY - K.top) / K.height });
      ee = re ? [re.itemId] : [];
    }
    return Ef(S0(r, te), ee, { pane: te, selection: O == null ? void 0 : O.text });
  }, [r, o]), { questions: b, records: y, status: S } = d, T = !!u.learning, E = _((B) => {
    if (!T || !B.target.closest(`[${Ae}]`)) return [];
    const O = r.length ? v(B) : null, F = new Set(O == null ? void 0 : O.focus), V = b.filter((ee) => ee.focus.some((re) => F.has(re))), K = [...V.filter(({ id: ee }) => {
      var re;
      return ((re = y.get(ee)) == null ? void 0 : re.last) !== "right";
    }), ...V.filter(({ id: ee }) => {
      var re;
      return ((re = y.get(ee)) == null ? void 0 : re.last) === "right";
    })].map(({ id: ee }) => ee), te = t ? r.length ? O ? S === "loading" ? "题库还没读好，等一下" : !K.length && !u.ask ? "这里没有接上 AI，出不了题" : "" : "这里没有认出来的字，出不了题" : "这本书没有识别出段落，出不了题" : "这本书不在书库里，题没有地方存";
    return [{
      key: "quiz",
      label: "考考我",
      inSelectionBar: "考考我",
      icon: nf,
      disabled: te || void 0,
      onSelect: () => {
        var re, G;
        if (!O) return;
        const ee = O.blocks.find((he) => he.ref === O.focus[0]);
        (G = (re = globalThis.getSelection) == null ? void 0 : re.call(globalThis)) == null || G.removeAllRanges(), p({ kind: "ask", ids: K, material: O, spot: ee ? _s({ ref: ee.ref, page: ee.page, quote: "", pane: O.pane }, { regions: r, metadata: o, visibleMode: s }) : null });
      }
    }];
  }, [T, t, r, o, s, v, b, y, S, u, p]), I = W(() => E0(b, (B) => {
    const O = y.get(B);
    return O ? O.last === "right" : null;
  }, { regions: r, metadata: o, visibleMode: s }), [b, y, r, o, s]), P = _((B) => p({ kind: "review", ids: B.ids, material: null, spot: null }), [p]), R = W(() => P0({ dots: I, questions: b, open: l.open, setOpen: l.setOpen, onOpen: P }), [I, b, l, P]), { marks: x } = f, M = W(() => ({
    menuItems: E,
    margin: R,
    ...x.length ? {
      pageLayer: ({ page: B, pane: O, width: F, height: V, active: K }) => K ? /* @__PURE__ */ m(I0, { marks: x.filter((te) => te.page === B && te.pane === O), width: F, height: V }) : null
    } : {},
    ...x.length ? {
      book: { paint: (B, O) => x.filter((F) => F.page === B && F.pane === O).map(({ rects: F }, V) => ({ kind: "highlight", id: `quiz-${V}`, rects: F })) }
    } : {}
  }), [E, x, R]);
  ct(M);
  const C = _((B) => {
    var O;
    (O = globalThis.matchMedia) != null && O.call(globalThis, j0).matches && a(), p({ kind: "review", ids: B, material: null, spot: null });
  }, [p, a]);
  return /* @__PURE__ */ L(Fn, { fallback: null, children: [
    h ? /* @__PURE__ */ m(H0, { session: h, book: d, port: u.ask, source: f, onClose: k }, h.serial) : null,
    c.host && T && t ? Un(/* @__PURE__ */ m(U0, { book: d, onStart: C, onTaken: c.setTaken }), c.host) : null
  ] });
}
const K0 = { id: "quiz", title: "考考我", Component: q0 };
function mu(e, t, n, r) {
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
const qo = "retainpdf:reader:study-words:v1", V0 = 200, X0 = 1e3, Tr = ({ block_id: e, lemma: t, seen_on: n }) => `${e}|${t}|${n}`;
function Er() {
  try {
    const e = JSON.parse(localStorage.getItem(qo) || "{}");
    return e && typeof e == "object" && !Array.isArray(e) ? e : {};
  } catch {
    return {};
  }
}
function pu(e) {
  try {
    const t = Object.entries(e).filter(([, { clicks: n, seen: r }]) => n.length || r.length);
    t.length ? localStorage.setItem(qo, JSON.stringify(Object.fromEntries(t))) : localStorage.removeItem(qo);
  } catch {
  }
}
function gu(e, { clicks: t = [], seen: n = [] }) {
  const r = Er(), o = r[e] ?? { clicks: [], seen: [] }, s = new Set(o.seen.map(Tr));
  r[e] = {
    clicks: [...o.clicks, ...t].slice(-3e3),
    seen: [...o.seen, ...n.filter((a) => !s.has(Tr(a)))].slice(-3e3)
  }, pu(r);
}
function Y0(e, t) {
  const n = Er(), r = n[e];
  if (!r) return;
  const o = new Set(t.clicks.map(({ click_id: a }) => a)), s = new Set(t.seen.map(Tr));
  n[e] = { clicks: r.clicks.filter(({ click_id: a }) => !o.has(a)), seen: r.seen.filter((a) => !s.has(Tr(a))) }, pu(n);
}
let co = null;
function J0(e) {
  return co ?? (co = (async () => {
    for (const t of Object.keys(Er()))
      for (; ; ) {
        const n = Er()[t], r = { clicks: (n == null ? void 0 : n.clicks.slice(0, V0)) ?? [], seen: (n == null ? void 0 : n.seen.slice(0, X0)) ?? [] };
        if (!r.clicks.length && !r.seen.length) break;
        try {
          await e.record(t, r);
        } catch (o) {
          const s = Number(o == null ? void 0 : o.status);
          if (!(s >= 400 && s < 500) || [401, 403, 408, 429].includes(s)) return;
          console.warn("[reader] 学习版的记录后端不收，丢掉这一批", o);
        }
        Y0(t, r);
      }
  })().finally(() => {
    co = null;
  })), co;
}
const yu = "reader-study-word", bu = "data-study-word", G0 = 0.06, Z0 = 1e3, xr = (e) => e.toLowerCase().replace(/\s+/g, " ").trim(), Q0 = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function ek(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e)
    for (const r of n.studyWords ?? []) {
      const { page: o } = n.translated, s = t.get(o) ?? [];
      s.push({ word: r, region: n, page: o }), t.set(o, s);
    }
  return t;
}
function tk(e) {
  const t = [...new Set(e.map(({ word: n }) => xr(n.word)))].sort((n, r) => r.length - n.length);
  return t.length ? new RegExp(`(?<![A-Za-z])(?:${t.map((n) => Q0(n).replace(/ /g, "\\s+")).join("|")})(?![A-Za-z])`, "gi") : null;
}
function nk(e, t) {
  return [...e.matchAll(t)].map((n) => ({
    start: n.index,
    end: n.index + n[0].length,
    className: yu,
    attrs: { [bu]: xr(n[0]) }
  }));
}
function rk(e, t, n, r) {
  let o = null;
  for (const s of e) {
    if (xr(s.word.word) !== xr(n)) continue;
    const a = Qe(s.region, t, "translated"), i = a ? et(a, 1, 1) : null;
    if (!i) continue;
    const c = Math.max(i.left - r.x, r.x - i.left - i.width, 0) + Math.max(i.top - r.y, r.y - i.top - i.height, 0);
    if (c > G0) continue;
    const l = Math.max(1, wu(s.region).length), u = i.top + i.height * (s.word.range[0] / l), d = c * 100 + Math.abs(u - r.y);
    (!o || d < o.cost) && (o = { place: s, cost: d });
  }
  return (o == null ? void 0 : o.place) ?? null;
}
function wu(e) {
  return e.translatedBlockText ?? e.translated.text;
}
function ok({ region: e, word: t }) {
  const n = wu(e), [r, o] = t.range, s = Math.max(...["。", "！", "？", `
`].map((i) => n.lastIndexOf(i, r - 1))) + 1, a = n.slice(o).search(/[。！？\n]/);
  return n.slice(s, a < 0 ? void 0 : o + a + 1).trim().slice(0, Z0);
}
const sk = 6e3, Ti = 1e3, ak = 5e3;
function Ko() {
  try {
    return Ve().studyWords ?? null;
  } catch {
    return null;
  }
}
function ik(e = /* @__PURE__ */ new Date()) {
  const t = (n) => `${n}`.padStart(2, "0");
  return `${e.getFullYear()}-${t(e.getMonth() + 1)}-${t(e.getDate())}`;
}
function ck(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const { word: o, region: s } of e.get(t) ?? [])
    r.set(`${s.itemId}|${o.lemma}`, { lemma: o.lemma, zh: o.zh, kind: o.kind, page: t, block_id: s.itemId, seen_on: n });
  return [...r.values()];
}
function lk({ documentId: e, index: t, reading: n, currentPage: r }) {
  const o = A(null), s = _(() => {
    o.current !== null && window.clearTimeout(o.current), o.current = null;
    const i = Ko();
    i && J0(i);
  }, []), a = _(() => {
    o.current ?? (o.current = window.setTimeout(s, ak));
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
    if (!e || !t.size || !n || !Ko()) return;
    const i = /* @__PURE__ */ new Set();
    let c = 0, l = 0;
    const u = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const d = r();
      l = d === c ? l + Ti : 0, c = d;
      const f = ik(), h = `${c}|${f}`;
      if (l < sk || i.has(h)) return;
      i.add(h);
      const w = ck(t, c, f);
      w.length && (gu(e, { seen: w }), a());
    }, Ti);
    return () => window.clearInterval(u);
  }, [e, t, n, r, a]), a;
}
const Vo = 6, lo = 8;
function uk(e, t, n) {
  const r = e.top - Vo - t.height;
  return {
    left: Math.max(lo, Math.min((e.left + e.right - t.width) / 2, n.width - t.width - lo)),
    top: r >= lo ? r : e.bottom + Vo
  };
}
function dk({ place: { word: e }, anchor: t }) {
  const n = A(null), [r, o] = N({ left: t.left, top: t.bottom + Vo });
  return Ee(() => {
    const s = n.current;
    s && o(uk(t, { width: s.offsetWidth, height: s.offsetHeight }, { width: window.innerWidth }));
  }, [t, e]), /* @__PURE__ */ L("div", { ref: n, className: "reader-study-meaning", role: "status", style: r, children: [
    /* @__PURE__ */ m("strong", { children: e.zh }),
    e.lemma.toLowerCase() === e.word.toLowerCase() ? null : /* @__PURE__ */ m("span", { lang: "en", children: e.lemma })
  ] });
}
function fk() {
  const { regions: e, metadata: t, shellEl: n, documentId: r, versionId: o, visibleMode: s, currentPage: a, resetKey: i } = Ye(), c = W(() => ek(e), [e]), l = W(() => new Map([...c].map(([w, g]) => [w, tk(g)])), [c]), u = lk({ documentId: r, index: c, reading: s !== "source", currentPage: a }), [d, f] = N(null);
  D(() => f(null), [i, c]), D(() => {
    if (!n || !c.size) return;
    const w = (k) => {
      var V, K, te;
      const v = k.target, b = zt(v), y = zr(k), S = (V = y.target) == null ? void 0 : V.closest(`[${Ae}]`), T = Number(S == null ? void 0 : S.getAttribute(Ae)), E = l.get(T), I = b ? null : v == null ? void 0 : v.closest(`.${yu}`), P = I ? { text: I.getAttribute(bu) || "", rect: I.getBoundingClientRect() } : b && (S == null ? void 0 : S.getAttribute(_e)) === "translated" && E ? mu(S, E, y.clientX, y.clientY) : null, R = S == null ? void 0 : S.getBoundingClientRect();
      if (!P || !(R != null && R.width) || !R.height || k.button !== 0 || k.metaKey || k.ctrlKey || k.shiftKey || `${((K = window.getSelection) == null ? void 0 : K.call(window)) || ""}`.trim()) {
        f(null);
        return;
      }
      const x = rk(c.get(T) ?? [], t, P.text, { x: (y.clientX - R.left) / R.width, y: (y.clientY - R.top) / R.height });
      if (!x || (f({ place: x, anchor: (b == null ? void 0 : b.project(P.rect)) ?? P.rect }), !r || !Ko())) return;
      const { word: { lemma: M, word: C, zh: B, kind: O }, region: F } = x;
      gu(r, {
        clicks: [{
          click_id: `c_${((te = crypto.randomUUID) == null ? void 0 : te.call(crypto)) ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`,
          translation_version_id: o,
          lemma: M,
          word: C,
          zh: B,
          kind: O,
          page: T,
          block_id: F.itemId,
          sentence: ok(x),
          clicked_at: Date.now()
        }]
      }), u();
    }, g = () => f(null), p = n.closest(".reader-stage") ?? n;
    return p.addEventListener("click", w), n.addEventListener("scroll", g, { passive: !0 }), p.addEventListener("wheel", g, { passive: !0 }), document.addEventListener("keydown", g), () => {
      p.removeEventListener("click", w), n.removeEventListener("scroll", g), p.removeEventListener("wheel", g), document.removeEventListener("keydown", g);
    };
  }, [n, c, l, t, r, o, u]);
  const h = W(() => ({
    textMarks: c.size ? (w, { page: g, pane: p }) => {
      const k = p === "translated" ? l.get(g) : null;
      return k ? nk(w, k) : [];
    } : void 0,
    book: c.size ? { words: (w, g) => g === "translated" ? l.get(w) ?? null : null } : void 0
  }), [c, l]);
  return ct(h), d ? /* @__PURE__ */ m(dk, { ...d }) : null;
}
const hk = { id: "study", title: "学习版（点词看意思）", Component: fk };
function mk() {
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
const Ei = { figure: "图", table: "表", formula: "公式", text: "文字" }, Mt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function Ls(e, t, n) {
  const r = Qe(e, t, n), o = r ? et(r, 1, 1) : null;
  if (!r || !o) return null;
  const s = bl({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: a, height: i } = r.pageSize;
  return { page: r.box.page, fraction: s, aspect: s.height * i / Math.max(1e-6, s.width * a) };
}
function pk(e, t, n) {
  let r = 0, o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = Qe(u, t, n), f = d ? et(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), s = Math.min(s, f.top), a = Math.max(a, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = bl({ left: o, top: s, width: a - o, height: i - s });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function gk(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function yk(e, t) {
  const n = (o) => {
    const s = We(o);
    return s === "figure" || s === "table" ? "visual" : s;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function bk({
  itemId: e,
  regions: t,
  metadata: n,
  documents: r,
  panes: o,
  translatedLayout: s = null,
  onNavigate: a,
  onClose: i
}) {
  var R;
  const c = t.find((x) => x.itemId === e) ?? null, l = W(() => c ? yk(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = N(Mt.indexOf(1)), h = Mt[d], w = A(null), [g, p] = N(0);
  Ee(() => {
    const x = w.current;
    if (!x) return;
    const M = () => p(x.clientWidth);
    M();
    const C = typeof ResizeObserver == "function" ? new ResizeObserver(M) : null;
    return C == null || C.observe(x), () => C == null ? void 0 : C.disconnect();
  }, []);
  const k = _((x) => {
    const M = l[u + x];
    M && a(M.itemId);
  }, [l, u, a]);
  D(() => {
    const x = (M) => {
      if (M.key === "Escape")
        M.preventDefault(), i();
      else if (M.key === "ArrowLeft")
        M.preventDefault(), k(-1);
      else if (M.key === "ArrowRight")
        M.preventDefault(), k(1);
      else if (M.key === "+" || M.key === "=")
        M.preventDefault(), f((C) => Math.min(Mt.length - 1, C + 1));
      else if (M.key === "-" || M.key === "_")
        M.preventDefault(), f((C) => Math.max(0, C - 1));
      else if (M.key === "0")
        M.preventDefault(), f(Mt.indexOf(1));
      else
        return;
      M.stopPropagation();
    };
    return window.addEventListener("keydown", x, !0), () => window.removeEventListener("keydown", x, !0);
  }, [i, k]), D(() => {
    const x = w.current;
    if (!x) return;
    const M = (C) => {
      !C.ctrlKey && !C.metaKey || (C.preventDefault(), f((B) => Math.max(0, Math.min(Mt.length - 1, B + (C.deltaY < 0 ? 1 : -1)))));
    };
    return x.addEventListener("wheel", M, { passive: !1 }), () => x.removeEventListener("wheel", M);
  }, []);
  const v = A(null);
  if (!c) return null;
  const b = We(c), y = o.map((x) => ({
    pane: x,
    pdf: (x === "translated" && s ? r.source : r[x]) ?? null,
    where: Ls(c, n, x)
  })).filter((x) => !!(x.pdf && x.where)), S = 16, T = typeof window > "u" ? 800 : window.innerHeight, E = Math.min(880, T * 0.9) - 56 - 32 - (y.length > 1 ? 26 : 0), I = y.length ? gk(Math.max(120, (g - S * (y.length - 1) - 32) / y.length), E, y.map((x) => x.where.aspect)) : 0, P = ((R = y[0]) == null ? void 0 : R.where.page) ?? c.source.page;
  return /* @__PURE__ */ L("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${Ei[b] ?? "这一块"}`, children: [
    /* @__PURE__ */ m("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ L("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ L("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ L("span", { className: "reader-zoom-title", children: [
          Ei[b] ?? "这一块",
          " · 第 ",
          P,
          " 页"
        ] }),
        /* @__PURE__ */ m("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ L("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ m($t, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => k(-1), children: /* @__PURE__ */ m(ls, { ...ke, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m($t, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => k(1), children: /* @__PURE__ */ m(Pc, { ...ke, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m($t, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((x) => Math.max(0, x - 1)), children: /* @__PURE__ */ m(Ic, { ...ke, "aria-hidden": !0 }) }),
          /* @__PURE__ */ L(J, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(Mt.indexOf(1)), children: [
            Math.round(h * 100),
            "%"
          ] }),
          /* @__PURE__ */ m($t, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === Mt.length - 1, onClick: () => f((x) => Math.min(Mt.length - 1, x + 1)), children: /* @__PURE__ */ m(Ac, { ...ke, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m($t, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ m(mt, { ...ke, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ m(
        "div",
        {
          ref: w,
          className: "reader-zoom-body",
          onPointerDown: (x) => {
            const M = w.current;
            !M || x.button !== 0 || (v.current = { x: x.clientX, y: x.clientY, left: M.scrollLeft, top: M.scrollTop }, M.setPointerCapture(x.pointerId));
          },
          onPointerMove: (x) => {
            const M = w.current, C = v.current;
            !M || !C || (M.scrollLeft = C.left - (x.clientX - C.x), M.scrollTop = C.top - (x.clientY - C.y));
          },
          onPointerUp: () => {
            v.current = null;
          },
          children: y.length && g ? /* @__PURE__ */ m("div", { className: "reader-zoom-columns", style: { gap: S }, children: y.map(({ pane: x, pdf: M, where: C }) => /* @__PURE__ */ L("figure", { className: "reader-zoom-column", children: [
            y.length > 1 ? /* @__PURE__ */ m("figcaption", { children: x === "source" ? "原文" : "译文" }) : null,
            x === "translated" && s ? /* @__PURE__ */ m(vu, { layout: s, pdf: M, where: C, cssWidth: I * h }) : /* @__PURE__ */ m(
              Wn,
              {
                className: "reader-zoom-canvas",
                pdf: M,
                page: C.page,
                region: C.fraction,
                cssWidth: I * h,
                label: `${x === "source" ? "原文" : "译文"}第 ${C.page} 页`
              }
            )
          ] }, x)) }) : /* @__PURE__ */ m("p", { className: "reader-zoom-empty", children: g ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function vu({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, s = r / Math.max(1e-6, n.fraction.width), a = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ L("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ m(Wn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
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
const wk = 4e3;
function vk(e, t, n, r, o) {
  let s = null, a = 1 / 0;
  for (const i of e) {
    if (!Pr(i)) continue;
    const c = Qe(i, t, n), l = (c == null ? void 0 : c.box.page) === r ? et(c, 1, 1) : null;
    !l || o.x < l.left || o.x > l.left + l.width || o.y < l.top || o.y > l.top + l.height || l.width * l.height < a && (s = i, a = l.width * l.height);
  }
  return s;
}
function kk(e, { target: t, clientX: n, clientY: r, page: o }) {
  const s = t.closest(`[${Ae}]`);
  if (!s || o < 1) return null;
  const a = s.getAttribute(_e) === "translated" ? "translated" : "source", i = e.regions.find((u) => u.itemId === e.hoveredItemId());
  if (i && Pr(i)) return { region: i, pane: a };
  const c = s.getBoundingClientRect();
  if (c.width <= 0 || c.height <= 0) return null;
  const l = vk(e.regions, e.metadata, a, o, { x: (n - c.left) / c.width, y: (r - c.top) / c.height });
  return l ? { region: l, pane: a } : null;
}
async function Sk(e, t, n) {
  const r = n === "translated" ? e.pdfDocuments.translated ?? await e.translatedPane.loadPdf().catch(() => null) : null, o = r ? "translated" : "source", s = Ls(t, e.metadata, o);
  if (!s) throw new Error("这一块在书页上的位置认不出来");
  return Ps({ source: e.pdfDocuments.source, translated: r }, { page: s.page, pane: o, region: s.fraction });
}
function Tk(e, t, { put: n, teachBlocked: r }) {
  var f, h;
  const o = { key: "whiteboard", label: "放上白板", icon: Nc }, s = Ct();
  if (s) {
    const w = s.text.slice(0, wk), g = (f = Hr()[0]) == null ? void 0 : f.rects[0], p = g ? Fr(e.regions, e.metadata, s.pane, s.page, { x: g.x + Math.min(g.w, 0.01), y: g.y + g.h / 2 }) : null, k = { page: s.page, pane: s.pane, ...p ? { itemId: p.itemId } : {} }, v = (b) => {
      var y, S;
      (S = (y = globalThis.getSelection) == null ? void 0 : y.call(globalThis)) == null || S.removeAllRanges(), n(b);
    };
    return [
      { ...o, inSelectionBar: "白板", onSelect: () => v({ kind: "quote", text: w, source: k }) },
      { key: "whiteboard-teach", label: "在白板上讲", ...r ? { disabled: r } : {}, onSelect: () => v({ kind: "teach", text: w, source: k }) }
    ];
  }
  const a = kk(e, t);
  if (!a) return [{ ...o, disabled: "选一段字，或对着公式、图、表点右键，就能放上去", onSelect: () => {
  } }];
  const { region: i, pane: c } = a, l = { page: ((h = Ls(i, e.metadata, c)) == null ? void 0 : h.page) ?? t.page, pane: c, itemId: i.itemId }, u = () => Sk(e, i, c), d = We(i) === "formula" ? vc(Ld(i, "source")) : "";
  return [{ ...o, onSelect: () => n(d ? { kind: "formula", tex: d, source: l, picture: u } : { kind: "picture", source: l, picture: u }) }];
}
const Ek = () => {
  var e;
  return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(max-width: 899px)").matches) ?? !1;
}, xk = dn(() => import("./ReaderWhiteboardPanel-CYZhcGlY.js").then((e) => ({ default: e.ReaderWhiteboardPanel }))), Xo = { id: "whiteboard", label: "白板", short: "白板", Icon: Nc, needsJob: !1 };
function Mk() {
  const e = Ye(), t = e.activePanel === Xo.id, n = Is(t), { resetKey: r, regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: c, openPanel: l } = e, u = W(() => mk(), [r]), d = W(() => {
    try {
      return Ve().ask ?? null;
    } catch {
      return null;
    }
  }, []), f = _((E) => {
    u.put(E), l(Xo.id);
  }, [u, l]), [h, w] = N(!1), g = _(() => w(!1), []);
  D(() => {
    t || w(!1);
  }, [t]);
  const p = ({ page: E, pane: I, region: P, canvas: R }) => {
    w(!1), f({ kind: "picture", source: { page: E, pane: I }, picture: () => Ps({ ...i, loadTranslated: c.loadPdf }, { page: E, pane: I, region: P, canvas: R }) });
  }, k = W(() => ({
    onCrop: () => w(!0),
    ...t && Ek() ? { why: "屏幕窄，白板盖住了书页；在书上对着图点右键也能放" } : {}
  }), [t]), [v, b] = N(""), y = _((E) => Tk({ regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: c }, E, {
    put: f,
    teachBlocked: d ? "" : "还没接上 AI"
  }), [o, s, a, i, c, f, d]), S = W(() => ({ menuItems: y, takesPointer: h }), [y, h]);
  if (ct(S), !n) return null;
  const T = /* @__PURE__ */ m(Fn, { fallback: null, children: /* @__PURE__ */ m(xk, { open: t, onClose: e.closePanel, inbox: u, askPort: d, crop: k, onUnsaved: b }) });
  return /* @__PURE__ */ L(xe, { children: [
    e.panelHost ? Un(T, e.panelHost) : T,
    h ? /* @__PURE__ */ m(Ul, { then: "放上白板", onDone: p, onCancel: g }) : null,
    v && !t ? /* @__PURE__ */ L("div", { className: "reader-highlight-error", role: "status", children: [
      "白板没存上：",
      v,
      "。再打开白板会接着存"
    ] }) : null
  ] });
}
const Rk = {
  id: "whiteboard",
  title: "白板",
  Component: Mk,
  panels: [Xo]
}, ku = "reader-xref", Yo = "data-xref", En = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, Pk = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${En})`), Ik = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function Jo(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function Ak(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function Nk(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function _k(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const c = We(i);
    return c === "figure" || c === "table" || c === "formula";
  }, s = (i) => {
    const c = [];
    for (let l = t + i; o(e[l]) && c.length < 40; l += i) c.push(e[l]);
    return i < 0 ? c.reverse() : c;
  }, a = s(n === "table" ? 1 : -1);
  return a.length ? a : s(n === "table" ? -1 : 1);
}
function Lk(e, t, n) {
  return (e.find((o) => We(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function $k(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const s = We(r), a = Nk(r);
    if (s === "formula") {
      for (const w of a.matchAll(Ik)) {
        const g = Jo(w[1]);
        g && n({ key: `equation:${g}`, kind: "equation", label: g, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (s !== "text" && s !== "region") return;
    const i = Pk.exec(a);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && a.length > 400) return;
    const l = Ak(i[1]), u = Jo(i[2]), d = _k(e, o, l), f = [...d.map((w) => w.itemId), r.itemId], h = new Map(e.map((w, g) => [w.itemId, g]));
    f.sort((w, g) => (h.get(w) ?? 0) - (h.get(g) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: Lk(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const Ck = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${En})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${En})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${En})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${En})\s*[）)]`, "g"), kind: () => "equation" }
];
function Ok(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: s } of Ck) {
    o.lastIndex = 0;
    for (const a of e.matchAll(o)) {
      const i = a.length > 2 ? a[1] : "", c = Jo(a[a.length - 1]), l = `${s(i)}:${c}`;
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
function Dk(e, t) {
  return Ok(e, t).map((n) => ({ start: n.start, end: n.end, className: ku, attrs: { [Yo]: n.key } }));
}
const Bk = { figure: "图", table: "表", equation: "式" };
function xi(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${Bk[e.kind]} ${e.label}`;
}
const Fk = 380, zk = 320, Yt = 8;
function Hk(e, t, n) {
  const r = Math.max(Yt, Math.min(e.left, n.width - t.width - Yt)), o = e.bottom + Yt, s = o + t.height <= n.height - Yt ? o : Math.max(Yt, e.top - Yt - t.height);
  return { left: r, top: s };
}
function Uk({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const s = e.target.itemIds.map((h) => t.find((w) => w.itemId === h)).filter((h) => !!h);
  if (!s.length) return null;
  const a = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const h of a) {
    const w = h === "translated" && !r.translated ? o : null, g = w ? r.source : r[h], p = g ? pk(s, n, h) : null;
    if (g && p) {
      i = { pdf: g, where: p, layout: w };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(Fk, zk / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = Hk(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ L("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ L("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ m("span", { children: xi(e.target) }),
      /* @__PURE__ */ L("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ m(vu, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ m(Wn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: xi(e.target) })
  ] });
}
const jk = 250;
function Wk(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function qk(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1), a = n === "back" ? { back: s, forward: [...e.forward, t] } : { back: [...e.back, t], forward: s };
  return { to: o, history: a };
}
function Kk({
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
    const { shellEl: h, primaryPane: w } = u.current;
    return rn(h, w);
  }, []);
  D(() => {
    if (!e) return;
    const h = (b) => {
      var y, S;
      return (S = (y = b.target) == null ? void 0 : y.closest) == null ? void 0 : S.call(y, `.${ku}`);
    }, w = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, g = (b) => {
      var E;
      const y = h(b);
      if (!y) return;
      const S = u.current.index.get(y.getAttribute(Yo) || "");
      if (!S) return;
      const T = ((E = y.closest("[data-reader-pane]")) == null ? void 0 : E.getAttribute("data-reader-pane")) || u.current.primaryPane;
      w(), l.current = window.setTimeout(() => {
        const I = y.getBoundingClientRect();
        s({ target: S, pane: T, anchor: { left: I.left, top: I.top, right: I.right, bottom: I.bottom } });
      }, jk);
    }, p = (b) => {
      const y = h(b);
      !y || y.contains(b.relatedTarget) || (w(), s(null));
    }, k = (b) => {
      var I, P;
      const y = h(b);
      if (!y || b.button !== 0 || b.metaKey || b.ctrlKey || b.shiftKey || `${((I = window.getSelection) == null ? void 0 : I.call(window)) || ""}`.trim()) return;
      const S = u.current.index.get(y.getAttribute(Yo) || "");
      if (!S) return;
      b.preventDefault(), b.stopPropagation(), w(), s(null);
      const T = ((P = y.closest("[data-reader-pane]")) == null ? void 0 : P.getAttribute("data-reader-pane")) || u.current.primaryPane, E = d();
      E && i((R) => Wk(R, E)), u.current.follow(S, T);
    }, v = () => {
      w(), s(null);
    };
    return e.addEventListener("pointerover", g), e.addEventListener("pointerout", p), e.addEventListener("click", k, !0), e.addEventListener("scroll", v, { passive: !0 }), () => {
      w(), e.removeEventListener("pointerover", g), e.removeEventListener("pointerout", p), e.removeEventListener("click", k, !0), e.removeEventListener("scroll", v);
    };
  }, [e, d]);
  const f = _((h) => {
    const w = d();
    if (!w) return !1;
    const g = qk(c.current, w, h);
    if (!g) return !1;
    const { shellEl: p, primaryPane: k } = u.current;
    return Bt(p, g.to, "auto", k) ? (i(g.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: _(() => s(null), []),
    canGoBack: a.back.length > 0,
    backPage: a.back.length ? a.back[a.back.length - 1].page : null,
    goBack: _(() => f("back"), [f])
  };
}
const Vk = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function Xk() {
  const e = Ye(), t = W(() => $k(e.regions), [e.regions]), { jumpToBlock: n } = e, r = _((a, i) => n(a.itemId, i, "引用"), [n]), o = Kk({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), s = W(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (a) => Dk(a, t) : void 0,
    shortcuts: Vk
  }), [t]);
  return ct(s), /* @__PURE__ */ L(xe, { children: [
    o.preview ? /* @__PURE__ */ m(Uk, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ L(J, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ m(kc, { ...Ie, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const Yk = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: Xk }, Mi = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), Su = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, Jk = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function Gk(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function uo([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function it(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, s = { ...o.items };
  for (const a of n) s[a] = r(s[a] ?? Gk(a));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: s } } };
}
function dt(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function Ri(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function Zk(e) {
  return e.role === "reviewer" ? `审校${uo(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${uo(e.range)}` : `翻译${uo(e.range)}`;
}
function Qk(e, t) {
  var a, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], s = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = s.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...s,
        pages: { ...s.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${Su[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(l.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        l = it(l, r, u.map((d) => d.id), (d) => dt(d, n, "排好版，落到书页上", "done", { status: "done" })), l = { ...l, counts: { ...l.counts, done: l.counts.done + u.length } };
      }
      return l;
    }
    case "items_skipped": {
      let c = s;
      for (const { item_id: l, reason: u } of t.items)
        c = it(c, r, [l], (d) => dt(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return c;
    }
    case "batch_sent": {
      const c = s.batches[t.batch_id], l = { role: t.role, section: t.section ?? null, ids: [...(c == null ? void 0 : c.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${l.section ? `（第 ${l.section} 节）` : ""}`;
      return it({ ...s, batches: { ...s.batches, [t.batch_id]: l }, stage: Zk(l) }, r, o, (h) => dt(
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
      return it(s, r, ((a = s.batches[t.batch_id]) == null ? void 0 : a.ids) ?? o, (c) => dt(c, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const c = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, l = ((i = s.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = it(s, r, t.ok_ids, (f) => dt(f, n, l ? `审校看完 · ${c}` : `译好了 · ${c}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = it(u, r, d, (f) => dt(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = it(s, r, o, (u) => dt(u, n, `${Jk[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = it(s, r, o.slice(0, 1), (l) => dt(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? Ri(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = it(s, r, o.slice(0, 1), (l) => dt(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? Ri(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
    }
    case "item_doubt": {
      const c = it(s, r, o.slice(0, 1), (l) => dt(l, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...c, counts: { ...c.counts, doubts: c.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...s, thinking: t.text };
    default:
      return s;
  }
}
function eS(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function tS(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const nS = Su, rS = 1800;
function oS() {
  let e = Mi, t = [];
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
      a && t.push(s), e = Qk(e, s), o();
    },
    finish() {
      e = eS(e), o();
    },
    reset(s = !0) {
      e = Mi, s || (t = []), o();
    },
    recorded: () => t
  };
}
function sS(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let s = 0;
  return r.forEach((a, i) => {
    const c = i ? Math.min(Math.max(a.ts - r[i - 1].ts, 0), rS) : 0;
    s += c / t, o.push(setTimeout(() => e.push(a, !1), s));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, s + 200)), () => o.forEach(clearTimeout);
}
function Tu(e, t) {
  return qt(e.subscribe, () => e.get().pages[t]);
}
function aS(e) {
  return qt(e.subscribe, e.get);
}
function iS({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = W(() => oS(), [r]), s = qt(o.subscribe, () => o.get().started), [a, i] = N(!0), [c, l] = N(/* @__PURE__ */ new Map()), [u, d] = N(!1), f = A(null), [h, w] = N("");
  D(() => {
    n && w(r);
  }, [n, r]);
  const g = h === r;
  D(() => {
    if (!e || !t || !g) return;
    const k = new AbortController();
    return e.stream(t, { signal: k.signal, onEvent: (v) => o.push(v) }).then(() => {
      k.signal.aborted || o.finish();
    }, () => {
    }), () => k.abort();
  }, [e, t, g, o]), D(() => {
    if (!s || !t) return;
    const k = Dc();
    if (!k) return;
    const v = new AbortController();
    return k.fetchLayout(t, { signal: v.signal }).then(
      (b) => l(new Map(b.pages.map((y) => [y.page_idx, y]))),
      () => {
      }
    ), () => v.abort();
  }, [s, t]), D(() => () => {
    var k;
    return (k = f.current) == null ? void 0 : k.call(f);
  }, [o]);
  const p = _((k) => {
    var v;
    (v = f.current) == null || v.call(f), i(!0), d(!0), f.current = sS(o, k, () => d(!1));
  }, [o]);
  return { store: o, started: s, shown: a, setShown: i, layout: c, replaying: u, replay: p };
}
const cS = 58;
function lS(e) {
  const [t, n] = N(null);
  return Ee(() => {
    if (!e) return;
    const r = () => {
      const s = e.getBoundingClientRect();
      n({ top: s.top + cS, left: s.left + s.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function uS({ trace: e, shellEl: t, total: n }) {
  const r = aS(e.store), o = lS(t), [s, a] = N(0);
  if (D(() => {
    r.counts.terms && a((h) => h + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const h of Object.values(r.pages))
    for (const w of Object.values(h.items)) (w.status === "done" || w.status === "skipped" || w.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return Un(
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
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ L(xe, { children: [
              /* @__PURE__ */ L(J, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ m(rf, { ...us, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ m(J, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ m(J, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ m(mt, { ...Ie, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ m("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const dS = 45, fS = 0.9;
function hS() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function mS(e, t = !0) {
  const n = [...e], r = !t || hS() || typeof requestAnimationFrame != "function", [o, s] = N(r ? n.length : 0), a = A(e), i = A(o);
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
      const w = c - i.current, g = Math.max(dS, w / fS);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(g * h))), s(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : s(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const Pi = {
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
function pS(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function gS({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = mS(e.draft, !n), o = { fontSize: `${t}px` };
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
function yS({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ L("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ L("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ m("span", { children: "这一段的经历" }),
      /* @__PURE__ */ m(J, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ m(mt, { ...Ie, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ m("ol", { className: "reader-trace-timeline", children: e.history.map((o, s) => /* @__PURE__ */ L("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ m("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ m("span", { children: o.text })
    ] }, s)) })
  ] });
}
function bS({ store: e, pageIdx: t }) {
  const n = Tu(e, t);
  if (!n) return null;
  const { done: r, active: o } = tS(n), s = ["ocr", "translate", "review", "render"], a = r === 4 ? "这一页翻完了" : o ? `这一页正在${nS[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ L("div", { className: "reader-trace-ring", title: a, "aria-label": a, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ m("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: s.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ m("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ m("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function wS({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [s, a, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: s * n, top: a * n, width: (i - s) * n, height: (c - a) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ L("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && pS(t) ? /* @__PURE__ */ m(gS, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ m(J, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${Pi.skipped} · ${t.note}` : Pi[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ m("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ m(yS, { item: t, onClose: () => o(null) }) : null
  ] });
}
function vS({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, s = Tu(e, o), [a, i] = N(null), c = A(e.get().fxSeq);
  if (D(() => {
    if (!a) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [a]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ L("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ m(wS, { block: d, item: s == null ? void 0 : s.items[d.item_id], scale: l, open: a === d.item_id, onOpen: i }, d.item_id)),
    ((s == null ? void 0 : s.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ m("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ m(bS, { store: e, pageIdx: o })
  ] });
}
function kS() {
  const e = Ye(), t = W(() => {
    try {
      return Ve().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = iS({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: s, setShown: a, layout: i } = n, c = W(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = W(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: s ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: of,
      place: "bottom",
      pressed: s,
      onClick: () => a((u) => !u)
    }],
    pageLayer: s ? ({ page: u, width: d, pane: f, active: h }) => f === "source" && h ? /* @__PURE__ */ m(vS, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, s, a, r, i]);
  return ct(l), o && s ? /* @__PURE__ */ m(uS, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const SS = { id: "translation-trace", title: "翻译过程", Component: kS }, Wr = [g0, w0, pv, Tv, Yk, hk, Xv, av, K0, Rk, SS, t0];
function $s(e = Wr) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: s, needsJob: a }) => ({ id: n, label: r, short: o, Icon: s, needsJob: a })));
}
function TS(e, t = Wr) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function ES(e) {
  const t = Xe(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ m(xe, { children: (e.tabs ?? $s()).map(({ id: a, label: i, Icon: c, needsJob: l }) => {
    const u = n === a, d = l && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ m(
      It,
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
function xS(e) {
  const t = Xe(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, s = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = $s().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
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
    /* @__PURE__ */ m("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: h, onClick: w }) => /* @__PURE__ */ L(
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
          /* @__PURE__ */ m(u, { ...Ie, "aria-hidden": !0 }),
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
        children: /* @__PURE__ */ m(mt, { ...ke, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function MS(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function RS(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function PS(e) {
  return e / 100 * window.innerHeight;
}
function IS(e) {
  return e / 100 * window.innerWidth;
}
function AS(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function xn({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, s] = AS(n);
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
      r = RS(t, o);
      break;
    }
    case "em": {
      r = MS(t, o);
      break;
    }
    case "vh": {
      r = PS(o);
      break;
    }
    case "vw": {
      r = IS(o);
      break;
    }
  }
  return r;
}
function Ke(e) {
  return parseFloat(e.toFixed(3));
}
function ln({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function Go(e) {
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
      const u = xn({
        groupSize: n,
        panelElement: o,
        styleProp: s.collapsedSize
      });
      a = Ke(u / n * 100);
    }
    let i;
    if (s.defaultSize !== void 0) {
      const u = xn({
        groupSize: n,
        panelElement: o,
        styleProp: s.defaultSize
      });
      i = Ke(u / n * 100);
    }
    let c = 0;
    if (s.minSize !== void 0) {
      const u = xn({
        groupSize: n,
        panelElement: o,
        styleProp: s.minSize
      });
      c = Ke(u / n * 100);
    }
    let l = 100;
    if (s.maxSize !== void 0) {
      const u = xn({
        groupSize: n,
        panelElement: o,
        styleProp: s.maxSize
      });
      l = Ke(u / n * 100);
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
function Zo(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? NS : _S
  );
}
function NS(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function _S(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Eu(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function xu(e, t) {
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
function LS({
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
    const { x: i, y: c } = xu(r, a), l = e === "horizontal" ? i : c;
    l < s && (s = l, o = a);
  }
  return $e(o, "No rect found"), o;
}
let ar;
function $S() {
  return ar === void 0 && (typeof matchMedia == "function" ? ar = !!matchMedia("(pointer:coarse)").matches : ar = !1), ar;
}
function Mu(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, s = Zo(
    n,
    Array.from(t.children).filter(Eu).map((w) => ({ element: w }))
  ).map(({ element: w }) => w), a = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, h = [];
  {
    let w = -1;
    for (const g of s)
      g.hasAttribute("data-panel") && (w++, g.hasAttribute("data-disabled") || (d++, l === -1 && (l = w), u = w));
  }
  if (d > 1) {
    let w = -1;
    for (const g of s)
      if (g.hasAttribute("data-panel")) {
        w++;
        const p = r.find(
          (k) => k.element === g
        );
        if (p) {
          if (f) {
            const k = f.element.getBoundingClientRect(), v = g.getBoundingClientRect();
            let b;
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
              switch (h.length) {
                case 0: {
                  b = [
                    y,
                    S
                  ];
                  break;
                }
                case 1: {
                  const T = h[0], E = LS({
                    orientation: n,
                    rects: [k, v],
                    targetRect: T.element.getBoundingClientRect()
                  });
                  b = [
                    T,
                    E === k ? S : y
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
            for (const y of b) {
              let S = "width" in y ? y : y.element.getBoundingClientRect();
              const T = $S() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (S.width < T) {
                const I = T - S.width;
                S = new DOMRect(
                  S.x - I / 2,
                  S.y,
                  S.width + I,
                  S.height
                );
              }
              if (S.height < T) {
                const I = T - S.height;
                S = new DOMRect(
                  S.x,
                  S.y - I / 2,
                  S.width,
                  S.height + I
                );
              }
              const E = w <= l || w > u;
              !i && !E && a.push({
                group: e,
                groupSize: ln({ group: e }),
                panels: [f, p],
                separator: "width" in y ? void 0 : y,
                rect: S
              }), i = !1;
            }
          }
          c = !1, f = p, h = [];
        }
      } else if (g.hasAttribute("data-separator")) {
        g.ariaDisabled !== null && (i = !0);
        const p = o.find(
          (k) => k.element === g
        );
        p ? h.push(p) : (f = void 0, h = []);
      } else
        c = !0;
  }
  return a;
}
var Pt;
class Ru {
  constructor() {
    aa(this, Pt, {});
  }
  addListener(t, n) {
    const r = mn(this, Pt)[t];
    return r === void 0 ? mn(this, Pt)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = mn(this, Pt)[t];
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
    ia(this, Pt, {});
  }
  removeListener(t, n) {
    const r = mn(this, Pt)[t];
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
const Cs = new Ru();
function Ht() {
  return on;
}
function CS(e) {
  return Cs.addListener("change", e);
}
function OS(e) {
  const t = on, n = { ...on };
  n.cursorFlags = e, on = n, Cs.emit("change", {
    prev: t,
    next: n
  });
}
function sn(e) {
  const t = on;
  on = e, Cs.emit("change", {
    prev: t,
    next: e
  });
}
const DS = (e) => e, fo = () => {
}, Pu = 1, Iu = 2, Au = 4, Nu = 8, Ii = 3, Ai = 12;
let ir;
function Ni() {
  return ir === void 0 && (ir = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (ir = !0)), ir;
}
function BS({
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
        if (e && Ni()) {
          const s = (e & Pu) !== 0, a = (e & Iu) !== 0, i = (e & Au) !== 0, c = (e & Nu) !== 0;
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
    return Ni() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const _i = /* @__PURE__ */ new WeakMap();
function Os(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = _i.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = Ht();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = BS({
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
  _i.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let ht = /* @__PURE__ */ new Map();
const _u = new Ru();
function FS(e) {
  ht = new Map(ht), ht.delete(e);
}
function Li(e, t) {
  for (const [n] of ht)
    if (n.id === e)
      return n;
}
function Nt(e, t) {
  for (const [n, r] of ht)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function Kt() {
  return ht;
}
function Ds(e, t) {
  return _u.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function Et(e, t, n) {
  const r = ht.get(e);
  ht = new Map(ht), ht.set(e, t), _u.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function Lu(e) {
  const t = Ht();
  let n = !1;
  switch (t.state) {
    case "active":
      sn({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (Os(e), n = !0, t.hitRegions.forEach((r) => {
        const o = Nt(r.group.id, !0);
        Et(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function $i(e) {
  e.defaultPrevented || Lu(e.currentTarget);
}
function zS(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const s of t) {
    const a = xu(n, s.rect);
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
function HS(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function US(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: Di(e),
    b: Di(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  $e(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Oi(Ci(n.a)),
    b: Oi(Ci(n.b))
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
const jS = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function WS(e) {
  const t = getComputedStyle($u(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function qS(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || WS(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || jS.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function Ci(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if ($e(n, "Missing node"), qS(n)) return n;
  }
  return null;
}
function Oi(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function Di(e) {
  const t = [];
  for (; e; )
    t.push(e), e = $u(e);
  return t;
}
function $u(e) {
  const { parentNode: t } = e;
  return HS(t) ? t.host : t;
}
function KS(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function VS({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Eu(n) || n.contains(e) || e.contains(n))
    return !0;
  if (US(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (KS(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function Bs(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const s = Mu(o), a = zS(o.orientation, s, {
      x: e.clientX,
      y: e.clientY
    });
    a && a.distance.x <= 0 && a.distance.y <= 0 && VS({
      groupElement: o.element,
      hitRegion: a.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(a.hitRegion);
  }), n;
}
function XS(e, t) {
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
function ft(e, t) {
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
    collapsible: s,
    disabled: a,
    maxSize: i = 100,
    minSize: c = 0
  } = t;
  if (a && !e)
    return n;
  if (ft(r, c) < 0)
    if (s) {
      const l = (o + c) / 2;
      ft(r, l) < 0 ? r = o : r = c;
    } else
      r = c;
  return r = Math.min(i, r), r = Ke(r), r;
}
function Cn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: s
}) {
  if (He(e, 0))
    return t;
  const a = s === "imperative-api", i = Object.values(t), c = Object.values(o), l = [...i], [u, d] = r;
  $e(u != null, "Invalid first pivot index"), $e(d != null, "Invalid second pivot index");
  let f = 0;
  switch (s) {
    case "keyboard": {
      {
        const g = e < 0 ? d : u, p = n[g];
        $e(
          p,
          `Panel constraints not found for index ${g}`
        );
        const {
          collapsedSize: k = 0,
          collapsible: v,
          minSize: b = 0
        } = p;
        if (v) {
          const y = i[g];
          if ($e(
            y != null,
            `Previous layout not found for panel index ${g}`
          ), He(y, k)) {
            const S = b - y;
            ft(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      {
        const g = e < 0 ? u : d, p = n[g];
        $e(
          p,
          `No panel constraints found for index ${g}`
        );
        const {
          collapsedSize: k = 0,
          collapsible: v,
          minSize: b = 0
        } = p;
        if (v) {
          const y = i[g];
          if ($e(
            y != null,
            `Previous layout not found for panel index ${g}`
          ), He(y, b)) {
            const S = y - k;
            ft(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      break;
    }
    default: {
      const g = e < 0 ? d : u, p = n[g];
      $e(
        p,
        `Panel constraints not found for index ${g}`
      );
      const k = i[g], { collapsible: v, collapsedSize: b, minSize: y } = p;
      if (v && ft(k, y) < 0)
        if (e > 0) {
          const S = y - b, T = S / 2, E = k + e;
          ft(E, y) < 0 && (e = ft(e, T) <= 0 ? 0 : S);
        } else {
          const S = y - b, T = 100 - S / 2, E = k - e;
          ft(E, y) < 0 && (e = ft(100 + e, T) > 0 ? 0 : -S);
        }
      break;
    }
  }
  {
    const g = e < 0 ? 1 : -1;
    let p = e < 0 ? d : u, k = 0;
    for (; ; ) {
      const b = i[p];
      $e(
        b != null,
        `Previous layout not found for panel index ${p}`
      );
      const y = tn({
        overrideDisabledPanels: a,
        panelConstraints: n[p],
        prevSize: b,
        size: 100
      }) - b;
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
      $e(
        k != null,
        `Previous layout not found for panel index ${g}`
      );
      const v = k - p, b = tn({
        overrideDisabledPanels: a,
        panelConstraints: n[g],
        prevSize: k,
        size: v
      });
      if (!He(k, b) && (f += k - b, l[g] = b, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? g-- : g++;
    }
  }
  if (XS(c, l))
    return o;
  {
    const g = e < 0 ? d : u, p = i[g];
    $e(
      p != null,
      `Previous layout not found for panel index ${g}`
    );
    const k = p + f, v = tn({
      overrideDisabledPanels: a,
      panelConstraints: n[g],
      prevSize: p,
      size: k
    });
    if (l[g] = v, !He(v, k)) {
      let b = k - v, y = e < 0 ? d : u;
      for (; y >= 0 && y < n.length; ) {
        const S = l[y];
        $e(
          S != null,
          `Previous layout not found for panel index ${y}`
        );
        const T = S + b, E = tn({
          overrideDisabledPanels: a,
          panelConstraints: n[y],
          prevSize: S,
          size: T
        });
        if (He(S, E) || (b -= E - S, l[y] = E), He(b, 0))
          break;
        e > 0 ? y-- : y++;
      }
    }
  }
  const h = Object.values(l).reduce(
    (g, p) => p + g,
    0
  );
  if (!He(h, 100, 0.1))
    return o;
  const w = Object.keys(o);
  return l.reduce((g, p, k) => (g[w[k]] = p, g), {});
}
function Ut(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || ft(e[n], t[n]) !== 0)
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
  if (!He(s, 0))
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      $e(c != null, `No layout data found for index ${i}`);
      const l = c + s, u = tn({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: c,
        size: l
      });
      if (c !== u && (s -= u - c, r[i] = u, He(s, 0)))
        break;
    }
  const a = Object.keys(e);
  return r.reduce((i, c, l) => (i[a[l]] = c, i), {});
}
function Cu({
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
        groupSize: h,
        separatorToPanels: w
      }
    ] of c)
      if (l.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: l,
          groupSize: h,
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
    const f = s(), h = l.findIndex((p) => p.id === t), w = h === 0, g = h === l.length - 1;
    if (g && c < f && (w || l.slice(0, h).every((p, k) => {
      const v = d[k];
      return (v == null ? void 0 : v.collapsible) && He(v.collapsedSize, u[v.panelId]);
    }))) {
      const p = l.slice(0, h).reduce((k, v) => k + u[v.id], 0);
      return {
        ...u,
        [t]: Ke(100 - p)
      };
    }
    return Cn({
      delta: g ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: g ? [h - 1, h] : [h, h + 1],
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
      layout: w,
      separatorToPanels: g
    } = n(), p = a({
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
      groupSize: h,
      layout: k,
      separatorToPanels: g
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
      return c && He(l, u);
    },
    resize: (c) => {
      const { group: l } = n(), { element: u } = o(), d = ln({ group: l }), f = xn({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), h = Ke(f / d * 100);
      i(h);
    }
  };
}
function Bi(e) {
  if (e.defaultPrevented)
    return;
  const t = Kt();
  Bs(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, s = Cu({
          groupId: n.group.id,
          panelId: r.id
        });
        s && o !== void 0 && (s.resize(o), e.preventDefault());
      }
    }
  });
}
function mr(e) {
  const t = Kt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function Ou({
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
        group: s,
        groupSize: a,
        layout: i,
        separatorToPanels: c
      } = t(), l = jt({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (Ut(i, l) || Et(s, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: a,
        layout: l,
        separatorToPanels: c
      }), l);
    }
  };
}
function Lt(e, t) {
  const n = mr(e), r = Nt(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  $e(o, "Matching separator not found");
  const s = r.separatorToPanels.get(o);
  $e(s, "Matching panels not found");
  const a = s.map((u) => n.panels.indexOf(u)), i = Ou({ groupId: n.id }).getLayout(), c = Cn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: a,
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
function Fi(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = mr(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && Lt(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && Lt(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && Lt(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && Lt(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), Lt(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = mr(t), o = Nt(r.id, !0), { derivedPanelConstraints: s, layout: a, separatorToPanels: i } = o, c = r.separators.find(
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
          Lt(t, h - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = mr(t).separators.map(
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
        e.preventDefault(), Lt(t, -100);
        break;
      }
    }
}
function zi(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Kt(), n = Bs(e, t), r = /* @__PURE__ */ new Map();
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
function Du({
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
    const { group: u, groupSize: d } = l, { orientation: f, panels: h } = u, { disableCursor: w } = u.mutableState;
    let g = 0;
    s ? f === "horizontal" ? g = (t.clientX - s.x) / d * 100 : g = (t.clientY - s.y) / d * 100 : f === "horizontal" ? g = t.clientX < 0 ? -100 : 100 : g = t.clientY < 0 ? -100 : 100;
    const p = r.get(u), k = o.get(u);
    if (!p || !k)
      return;
    const {
      defaultLayoutDeferred: v,
      derivedPanelConstraints: b,
      groupSize: y,
      layout: S,
      separatorToPanels: T
    } = k;
    if (b && S && T) {
      const E = Cn({
        delta: g,
        initialLayout: p,
        panelConstraints: b,
        pivotIndices: l.panels.map((I) => h.indexOf(I)),
        prevLayout: S,
        trigger: "mouse-or-touch"
      });
      if (Ut(E, S)) {
        if (g !== 0 && !w)
          switch (f) {
            case "horizontal": {
              i |= g < 0 ? Pu : Iu;
              break;
            }
            case "vertical": {
              i |= g < 0 ? Au : Nu;
              break;
            }
          }
      } else
        Et(l.group, {
          defaultLayoutDeferred: v,
          derivedPanelConstraints: b,
          groupSize: y,
          layout: E,
          separatorToPanels: T
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= a & Ii : c |= i & Ii, t.movementY === 0 ? c |= a & Ai : c |= i & Ai, OS(c), Os(e);
}
function Hi(e) {
  const t = Kt(), n = Ht();
  switch (n.state) {
    case "active":
      Du({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Ui(e) {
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
        sn({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((s) => {
          const a = Nt(s.group.id, !0);
          Et(s.group, a, {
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
      Du({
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
      const s = Bs(e, n);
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
function ji(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (Ht().state) {
      case "hover":
        sn({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function Wi(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || Lu(e.currentTarget) && e.preventDefault();
}
function qi(e) {
  let t = 0, n = 0;
  const r = {};
  for (const s of e)
    if (s.defaultSize !== void 0) {
      t++;
      const a = Ke(s.defaultSize);
      n += a, r[s.panelId] = a;
    } else
      r[s.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const s = Ke((100 - n) / o);
    for (const a of e)
      a.defaultSize === void 0 && (r[a.panelId] = s);
  }
  return r;
}
function YS(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((c) => c.element === t);
  if (!r || !r.onResize)
    return;
  const o = ln({ group: e }), s = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, a = r.mutableValues.prevSize, i = {
    asPercentage: Ke(s / o * 100),
    inPixels: s
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, a);
}
function JS(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function GS({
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
        const h = f / 100 * n, w = Ke(
          h / t * 100
        );
        i.set(d.id, w), o += w;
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
      u[d] = Ke(
        f / s * l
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
function ZS(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Jt = /* @__PURE__ */ new Map();
function QS(e) {
  let t = !0;
  $e(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = new n((w) => {
    for (const g of w) {
      const { borderBoxSize: p, target: k } = g;
      if (k === e.element) {
        if (t) {
          const v = ln({ group: e });
          if (v === 0)
            return;
          const b = Nt(e.id);
          if (!b)
            return;
          const y = Go(e), S = b.defaultLayoutDeferred ? qi(y) : b.layout, T = GS({
            group: e,
            nextGroupSize: v,
            prevGroupSize: b.groupSize,
            prevLayout: S
          }), E = jt({
            layout: T,
            panelConstraints: y
          });
          if (!b.defaultLayoutDeferred && Ut(b.layout, E) && JS(
            b.derivedPanelConstraints,
            y
          ) && b.groupSize === v)
            return;
          Et(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: y,
            groupSize: v,
            layout: E,
            separatorToPanels: b.separatorToPanels
          });
        }
      } else
        YS(e, k, p);
    }
  });
  s.observe(e.element), e.panels.forEach((w) => {
    $e(
      !r.has(w.id),
      `Panel ids must be unique; id "${w.id}" was used more than once`
    ), r.add(w.id), w.onResize && s.observe(w.element);
  });
  const a = ln({ group: e }), i = Go(e), c = e.panels.map(({ id: w }) => w).join(",");
  let l = e.mutableState.defaultLayout;
  l && (ZS(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? qi(i), d = jt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Jt.set(
    f,
    (Jt.get(f) ?? 0) + 1
  );
  const h = /* @__PURE__ */ new Map();
  return Mu(e).forEach((w) => {
    w.separator && h.set(w.separator, w.panels);
  }), Et(e, {
    defaultLayoutDeferred: a === 0,
    derivedPanelConstraints: i,
    groupSize: a,
    layout: d,
    separatorToPanels: h
  }), e.separators.forEach((w) => {
    $e(
      !o.has(w.id),
      `Separator ids must be unique; id "${w.id}" was used more than once`
    ), o.add(w.id), w.element.addEventListener("keydown", Fi);
  }), Jt.get(f) === 1 && (f.addEventListener("contextmenu", $i, !0), f.addEventListener("dblclick", Bi, !0), f.addEventListener("pointerdown", zi, !0), f.addEventListener("pointerleave", Hi), f.addEventListener("pointermove", Ui), f.addEventListener("pointerout", ji), f.addEventListener("pointerup", Wi, !0)), function() {
    t = !1, Jt.set(
      f,
      Math.max(0, (Jt.get(f) ?? 0) - 1)
    ), FS(e), e.separators.forEach((w) => {
      w.element.removeEventListener("keydown", Fi);
    }), Jt.get(f) || (f.removeEventListener(
      "contextmenu",
      $i,
      !0
    ), f.removeEventListener(
      "dblclick",
      Bi,
      !0
    ), f.removeEventListener(
      "pointerdown",
      zi,
      !0
    ), f.removeEventListener("pointerleave", Hi), f.removeEventListener("pointermove", Ui), f.removeEventListener("pointerout", ji), f.removeEventListener("pointerup", Wi, !0)), s.disconnect();
  };
}
function eT() {
  const [e, t] = N({}), n = _(() => t({}), []);
  return [e, n];
}
function Fs(e) {
  const t = as();
  return `${e ?? t}`;
}
const Vt = typeof window < "u" ? Ee : D;
function Pn(e) {
  const t = A(e);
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
function zs(...e) {
  return Pn((t) => {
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
  return Vt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const Bu = Wt(null);
function tT(e, t) {
  const n = A({
    getLayout: () => ({}),
    setLayout: DS
  });
  ss(t, () => n.current, []), Vt(() => {
    Object.assign(
      n.current,
      Ou({ groupId: e })
    );
  });
}
function Fu({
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
  const w = A({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), g = Pn((x) => {
    Ut(w.current.onLayoutChange, x) || (w.current.onLayoutChange = x, c == null || c(x));
  }), p = Pn(
    (x, M) => {
      Ut(w.current.onLayoutChanged, x) || (w.current.onLayoutChanged = x, l == null || l(x, { isUserInteraction: M }));
    }
  ), k = Fs(i), v = A(null), [b, y] = eT(), S = A({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), T = zs(v, s);
  tT(k, a);
  const E = Pn(
    (x, M) => {
      const C = Ht(), B = Li(x), O = Nt(x);
      if (O) {
        let F = !1;
        switch (C.state) {
          case "active": {
            F = C.hitRegions.some(
              (V) => V.group === B
            );
            break;
          }
        }
        return {
          flexGrow: O.layout[M] ?? 1,
          pointerEvents: F ? "none" : void 0
        };
      }
      if (n != null && n[M])
        return {
          flexGrow: n == null ? void 0 : n[M]
        };
    }
  ), I = Hs({
    defaultLayout: n,
    disableCursor: r
  }), P = W(
    () => ({
      get disableCursor() {
        return !!I.disableCursor;
      },
      getPanelStyles: E,
      id: k,
      orientation: u,
      registerPanel: (x) => {
        const M = S.current;
        return M.panels = Zo(u, [
          ...M.panels,
          x
        ]), y(), () => {
          M.panels = M.panels.filter(
            (C) => C !== x
          ), y();
        };
      },
      registerSeparator: (x) => {
        const M = S.current;
        return M.separators = Zo(u, [
          ...M.separators,
          x
        ]), y(), () => {
          M.separators = M.separators.filter(
            (C) => C !== x
          ), y();
        };
      },
      updatePanelProps: (x, { disabled: M }) => {
        const C = S.current.panels.find(
          (F) => F.id === x
        );
        C && (C.panelConstraints.disabled = M);
        const B = Li(k), O = Nt(k);
        B && O && Et(B, {
          ...O,
          derivedPanelConstraints: Go(B)
        });
      },
      updateSeparatorProps: (x, {
        disabled: M,
        disableDoubleClick: C
      }) => {
        const B = S.current.separators.find(
          (O) => O.id === x
        );
        B && (B.disabled = M, B.disableDoubleClick = C);
      }
    }),
    [E, k, y, u, I]
  ), R = A(null);
  return Vt(() => {
    const x = v.current;
    if (x === null)
      return;
    const M = S.current;
    let C;
    if (I.defaultLayout !== void 0 && Object.keys(I.defaultLayout).length === M.panels.length) {
      C = {};
      for (const ee of M.panels) {
        const re = I.defaultLayout[ee.id];
        re !== void 0 && (C[ee.id] = re);
      }
    }
    const B = {
      disabled: !!o,
      element: x,
      id: k,
      mutableState: {
        defaultLayout: C,
        disableCursor: !!I.disableCursor,
        expandedPanelSizes: S.current.lastExpandedPanelSizes,
        layouts: S.current.layouts
      },
      orientation: u,
      panels: M.panels,
      resizeTargetMinimumSize: M.resizeTargetMinimumSize,
      separators: M.separators
    };
    R.current = B;
    const O = QS(B), { defaultLayoutDeferred: F, derivedPanelConstraints: V, layout: K } = Nt(B.id, !0);
    !F && V.length > 0 && (g(K), p(K, !1));
    const te = Ds(k, (ee) => {
      const { defaultLayoutDeferred: re, derivedPanelConstraints: G, layout: he } = ee.next;
      if (re || G.length === 0)
        return;
      const ge = B.panels.map(({ id: se }) => se).join(",");
      B.mutableState.layouts[ge] = he, G.forEach((se) => {
        if (se.collapsible) {
          const { layout: Re } = ee.prev ?? {};
          if (Re) {
            const ye = He(
              se.collapsedSize,
              he[se.panelId]
            ), be = He(
              se.collapsedSize,
              Re[se.panelId]
            );
            ye && !be && (B.mutableState.expandedPanelSizes[se.panelId] = Re[se.panelId]);
          }
        }
      });
      const de = Ht().state !== "active";
      g(he), de && p(he, ee.isUserInteraction);
    });
    return () => {
      R.current = null, O(), te();
    };
  }, [
    o,
    k,
    p,
    g,
    u,
    b,
    I
  ]), D(() => {
    const x = R.current;
    x && (x.mutableState.defaultLayout = n, x.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ m(Bu.Provider, { value: P, children: /* @__PURE__ */ m(
    "div",
    {
      ...h,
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
Fu.displayName = "Group";
function Us() {
  const e = Tt(Bu);
  return $e(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function nT(e, t) {
  const { id: n } = Us(), r = A({
    collapse: fo,
    expand: fo,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: fo
  });
  ss(t, () => r.current, []), Vt(() => {
    Object.assign(
      r.current,
      Cu({ groupId: n, panelId: e })
    );
  });
}
function Qo({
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
  ...w
}) {
  const g = !!c, p = Fs(c), k = Hs({
    disabled: s
  }), v = A(null), b = zs(v, a), {
    getPanelStyles: y,
    id: S,
    orientation: T,
    registerPanel: E,
    updatePanelProps: I
  } = Us(), P = d !== null, R = Pn(
    (B, O, F) => {
      d == null || d(B, c, F);
    }
  );
  Vt(() => {
    const B = v.current;
    if (B !== null) {
      const O = {
        element: B,
        id: p,
        idIsStable: g,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: P ? R : void 0,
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
      return E(O);
    }
  }, [
    i,
    n,
    r,
    o,
    P,
    p,
    g,
    l,
    u,
    R,
    E,
    k
  ]), D(() => {
    I(p, { disabled: s });
  }, [s, p, I]), nT(p, f);
  const x = () => {
    const B = y(S, p);
    if (B)
      return JSON.stringify(B);
  }, M = qt(
    (B) => Ds(S, B),
    x,
    x
  );
  let C;
  return M ? C = JSON.parse(M) : o !== void 0 ? C = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : C = { flexGrow: 1 }, /* @__PURE__ */ m(
    "div",
    {
      ...w,
      "data-disabled": s || void 0,
      "data-panel": !0,
      "data-testid": p,
      id: p,
      ref: b,
      style: {
        ...rT,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...C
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
            touchAction: T === "horizontal" ? "pan-y" : "pan-x"
          },
          children: e
        }
      )
    }
  );
}
Qo.displayName = "Panel";
const rT = {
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
function oT({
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
    s = jt({
      layout: Cn({
        delta: l - a,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = jt({
      layout: Cn({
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
function zu({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: s,
  style: a,
  ...i
}) {
  const c = Fs(s), l = Hs({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = N({}), [f, h] = N("inactive"), [w, g] = N(!1), p = A(null), k = zs(p, o), {
    disableCursor: v,
    id: b,
    orientation: y,
    registerSeparator: S,
    updateSeparatorProps: T
  } = Us(), E = y === "horizontal" ? "vertical" : "horizontal";
  Vt(() => {
    const R = p.current;
    if (R !== null) {
      const x = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: R,
        id: c
      }, M = S(x), C = CS(
        (O) => {
          h(
            O.next.state !== "inactive" && O.next.hitRegions.some(
              (F) => F.separator === x
            ) ? O.next.state : "inactive"
          );
        }
      ), B = Ds(
        b,
        (O) => {
          const { derivedPanelConstraints: F, layout: V, separatorToPanels: K } = O.next, te = K.get(x);
          if (te) {
            const ee = te[0], re = te.indexOf(ee);
            d(
              oT({
                layout: V,
                panelConstraints: F,
                panelId: ee.id,
                panelIndex: re
              })
            );
          }
        }
      );
      return () => {
        C(), B(), M();
      };
    }
  }, [b, c, S, l]), D(() => {
    T(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, T]);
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
        w ? P = "focus" : P = f;
    }
  return /* @__PURE__ */ m(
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
      "data-separator": P,
      "data-testid": c,
      id: c,
      onBlur: () => g(!1),
      onFocus: () => g(!0),
      ref: k,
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
zu.displayName = "Separator";
const js = 30, Ws = 65, On = 50, sT = 100 - Ws, aT = 100 - js;
function iT(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(Ws, Math.max(js, t)) : On;
}
function qs(e) {
  return 100 - e;
}
function Gt(e) {
  return `${e}%`;
}
const Ks = "reader-document", Dn = "reader-assistant", Hu = "retainpdf.reader.ai-split-layout.v1", cT = {
  [Ks]: qs(On),
  [Dn]: On
};
function Vs(e) {
  const t = iT(e == null ? void 0 : e[Dn]);
  return {
    [Ks]: qs(t),
    [Dn]: t
  };
}
function lT() {
  try {
    const e = JSON.parse(localStorage.getItem(Hu) || "null");
    return Vs(e);
  } catch {
    return cT;
  }
}
function uT(e) {
  try {
    localStorage.setItem(Hu, JSON.stringify(Vs(e)));
  } catch {
  }
}
function ho(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = Vs(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[Dn]}vw`
  );
}
function dT() {
  const e = A(null), [t] = N(lT);
  Ee(() => {
    const o = e.current;
    return ho(o, t), () => {
      var s;
      (s = o == null ? void 0 : o.closest(".reader-react-root")) == null || s.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = _((o) => {
    ho(e.current, o);
  }, []), r = _((o, s) => {
    ho(e.current, o), s.isUserInteraction && uT(o);
  }, []);
  return /* @__PURE__ */ L(
    Fu,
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
          Qo,
          {
            id: Ks,
            defaultSize: Gt(qs(On)),
            minSize: Gt(sT),
            maxSize: Gt(aT)
          }
        ),
        /* @__PURE__ */ m(
          zu,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ m("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ m(
          Qo,
          {
            id: Dn,
            defaultSize: Gt(On),
            minSize: Gt(js),
            maxSize: Gt(Ws)
          }
        )
      ]
    }
  );
}
function fT({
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
function hT({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: s = !1,
  onRetry: a
}) {
  return !e && !t ? /* @__PURE__ */ m(fT, { regionsFailed: o, metadataFailed: s, onRetry: a }) : /* @__PURE__ */ L(xe, { children: [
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
      a ? /* @__PURE__ */ m(J, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: a, children: "重试" }) : null
    ] }) : null
  ] });
}
function mT(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function pT(e) {
  return e.split(/ · | \/ /).map((t) => ({ text: t, key: /^[^\u4e00-\u9fff]+$/.test(t) || /^[A-Z][a-z]+ ?\+/.test(t) }));
}
function gT() {
  const [e, t] = N(!1), n = as(), r = A(null), o = Br(), s = W(() => [...dp, ...sb(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || mT(i.target)) return;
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
        children: /* @__PURE__ */ m(_c, { ...ke, "aria-hidden": !0 })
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
              /* @__PURE__ */ m("span", { className: "reader-react-shortcuts-keys", children: pT(i.keys).map(({ text: c, key: l }) => l ? /* @__PURE__ */ m("kbd", { children: c }, c) : /* @__PURE__ */ m("em", { children: c }, c)) }),
              /* @__PURE__ */ m("span", { className: "reader-react-shortcuts-desc", children: i.desc })
            ] }, `${a.title}-${i.keys}`)) })
          ] }, a.title)) }),
          /* @__PURE__ */ m("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const yT = ["source", "sideBySide", "translated"], bT = { source: "", translated: "", sideBySide: "" };
function wT(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = gr(e.sourceUrl), n = gr(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return Lf({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function vT(e) {
  const [t, n] = N(() => /* @__PURE__ */ new Set()), r = W(
    () => e ? wT(e) : bT,
    [e]
  ), o = W(
    () => yT.filter((a) => !(e != null && e.sourceOnly && a !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), s = _(async (a) => {
    if (!e) return;
    const i = gr(r[a]);
    if (!(!i || t.has(a)))
      try {
        const c = e.jobId ? _f(a, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${a}.pdf`;
        await $f(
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
        Cf(l), n((u) => {
          const d = new Set(u);
          return d.delete(a), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: s };
}
const kT = {
  source: Tc,
  sideBySide: Ec,
  translated: xc
}, ST = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function TT(e) {
  const t = Xe(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: s, handleDownload: a } = vT(n), i = A(null);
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
      /* @__PURE__ */ m(sf, { ...ke, "aria-hidden": !0 }),
      /* @__PURE__ */ m("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ m("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((c) => {
      const l = xd[c], u = gr(r[c]), d = s.has(c), f = !!u && !d, h = f ? "" : Md(c, r), w = kT[c];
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
            /* @__PURE__ */ m(w, { ...ke, "aria-hidden": !0 }),
            /* @__PURE__ */ L("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ L("span", { className: "reader-download-action-label", children: [
                ST[c],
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
const ET = "retainpdf:reader:bookmarks:v1:", xT = 200;
function Xs() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Uu(e) {
  const t = `${e || ""}`.trim();
  return t ? `${ET}${t}` : "";
}
function MT(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function In(e, t = Xs()) {
  const n = Uu(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const s of Array.isArray(r) ? r : []) {
      const a = MT(s);
      a && !o.has(a.page) && o.set(a.page, a);
    }
    return [...o.values()].sort((s, a) => s.page - a.page);
  } catch {
    return [];
  }
}
const es = /* @__PURE__ */ new Set();
function RT(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return es.add(n), () => {
    es.delete(n);
  };
}
function ts(e, t, n) {
  const r = Uu(e), o = [...t].sort((s, a) => s.page - a.page).slice(0, xT);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...es]) s(e);
  return o;
}
function PT(e, t, n = "", { storage: r = Xs(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const s = In(e, r), a = Math.floor(Number(t));
  return !Number.isFinite(a) || a < 1 ? s : s.some((i) => i.page === a) ? ts(e, s.filter((i) => i.page !== a), r) : ts(e, [...s, { page: a, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function IT(e, t, n = Xs()) {
  return ts(e, In(e, n).filter((r) => r.page !== t), n);
}
function ju(e, t) {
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
function qr(e, t) {
  const [n, r] = N(() => In(e));
  D(() => (r(In(e)), RT(e, () => r(In(e)))), [e]);
  const o = _((a) => {
    r(PT(e, a, ju(t, a)));
  }, [e, t]), s = _((a) => r(IT(e, a)), [e]);
  return { bookmarks: n, toggle: o, remove: s };
}
function AT({ filled: e }) {
  return e ? /* @__PURE__ */ m(af, { ...ke, "aria-hidden": !0 }) : /* @__PURE__ */ m(cf, { ...ke, "aria-hidden": !0 });
}
function NT({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o }) {
  const { bookmarks: s, toggle: a } = qr(e, o);
  if (!e || r <= 0) return null;
  const i = Math.min(Math.max(t, 1), r), c = s.find((d) => d.page >= i && d.page <= Math.max(i, n)), l = !!c, u = (c == null ? void 0 : c.page) ?? i;
  return /* @__PURE__ */ m("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ m(
    It,
    {
      className: `reader-react-hud-btn reader-bookmark-mark${l ? " is-marked" : ""}`,
      "aria-pressed": l,
      "aria-label": l ? `取消第 ${u} 页的书签` : `给第 ${u} 页加书签`,
      title: l ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => a(u),
      children: /* @__PURE__ */ m(AT, { filled: l })
    }
  ) });
}
const Ki = ["ask"];
function _T(e) {
  const t = (n) => {
    const r = Ki.indexOf(n.id);
    return r < 0 ? Ki.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
const ns = Wt(null), LT = ["ink"];
function pr({
  place: e,
  active: t = null,
  extensions: n = Wr,
  without: r,
  only: o,
  off: s
}) {
  const a = e === "side" ? _T(n) : n, [i, c] = N(null), l = Br(), u = Tt(ns), d = e === "bottom" ? u == null ? void 0 : u.part : void 0, f = (v) => !d || LT.includes(v) === (d === "bar"), h = (v) => {
    var b;
    return (((b = l.find((y) => y.id === v)) == null ? void 0 : b.contribution.toolbarItems) ?? []).filter((y) => (y.place ?? "side") === e && !(r != null && r.includes(y.key)) && (!o || o.includes(y.key)) && f(y.key));
  }, w = () => c(null), g = (() => {
    if (!i) return null;
    for (const { id: v } of a)
      for (const b of h(v)) {
        if (`${v}:${b.key}:popup` === i && b.popup) return b.popup(w);
        if (`${v}:${b.key}:dropdown` === i && b.dropdown) return b.dropdown(w);
      }
    return null;
  })(), p = A(null);
  D(() => {
    if (!i) return;
    const v = (y) => {
      var S;
      (S = p.current) != null && S.contains(y.target) || w();
    }, b = (y) => {
      y.key === "Escape" && w();
    };
    return document.addEventListener("pointerdown", v, !0), document.addEventListener("keydown", b), () => {
      document.removeEventListener("pointerdown", v, !0), document.removeEventListener("keydown", b);
    };
  }, [i]);
  const k = a.map((v) => {
    const b = h(v.id), y = e === "side" && !o ? $s([v]) : [];
    return !b.length && !y.length ? null : /* @__PURE__ */ L(Rr, { children: [
      b.map((S) => {
        var I;
        const T = `${v.id}:${S.key}`, E = S.Icon;
        return /* @__PURE__ */ L("span", { className: "reader-bar-tool-group", "data-has-dropdown": S.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ m(
            It,
            {
              name: d === "more" ? S.label : void 0,
              note: (I = s == null ? void 0 : s[S.key]) == null ? void 0 : I.split("：").pop(),
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": S.label,
              title: (s == null ? void 0 : s[S.key]) ?? (S.title || S.label),
              disabled: !!(s != null && s[S.key]),
              "aria-pressed": !!S.pressed || i === `${T}:popup`,
              "aria-expanded": S.popup ? i === `${T}:popup` : void 0,
              "data-bar-tool": S.key,
              onClick: () => {
                var P, R;
                if (S.popup) {
                  c((x) => x === `${T}:popup` ? null : `${T}:popup`);
                  return;
                }
                (P = S.onClick) == null || P.call(S), w(), (R = u == null ? void 0 : u.close) == null || R.call(u);
              },
              children: e === "compare" ? /* @__PURE__ */ m(Eo, { ...br, "aria-hidden": !0 }) : S.mark ?? /* @__PURE__ */ m(E, { ...ke, "aria-hidden": !0 })
            }
          ),
          S.dropdown ? /* @__PURE__ */ m(
            J,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${S.label}：选项`,
              title: `${S.label}的选项`,
              "aria-expanded": i === `${T}:dropdown`,
              "data-bar-tool-caret": S.key,
              onClick: () => c((P) => P === `${T}:dropdown` ? null : `${T}:dropdown`),
              children: /* @__PURE__ */ m(Eo, { ...br, "aria-hidden": !0 })
            }
          ) : null
        ] }, T);
      }),
      y.length ? /* @__PURE__ */ m(ES, { active: t, tabs: y }) : null
    ] }, v.id);
  }).filter(Boolean);
  return k.length ? /* @__PURE__ */ L("div", { className: `reader-bar-tools is-${e}`, ref: p, role: "group", "aria-label": o ? "提问" : e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    k,
    g ? /* @__PURE__ */ m("div", { className: "reader-bar-tools-popup", children: g }) : null
  ] }) : null;
}
function $T(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function Vi({ close: e, ...t }) {
  var a, i;
  const n = Xe(), r = (a = t.book) != null && a.on ? t.book : null;
  if (!(n != null && n.toggleDocDark) && !t.spread && !t.book) return null;
  const o = t.spread && !t.spread.available ? "对照已经是两栏" : (i = t.spread) != null && i.on && !t.spread.fits && !r ? "这里太窄，先照单页排" : void 0, s = (c) => () => {
    c(), e == null || e();
  };
  return /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
    t.spread ? /* @__PURE__ */ m(
      It,
      {
        name: e ? "双页" : void 0,
        note: o,
        className: "reader-react-hud-btn reader-react-hud-spread",
        "aria-pressed": t.spread.on && t.spread.available && !r ? "true" : "false",
        "aria-label": "双页",
        title: r ? "双页：换回上下滚，一行放两页（S）" : $T(t.spread),
        disabled: !t.spread.available,
        onClick: s(t.spread.onToggle),
        children: /* @__PURE__ */ m(lf, { ...ke, "aria-hidden": !0 })
      }
    ) : null,
    t.book ? /* @__PURE__ */ m(
      It,
      {
        name: e ? "书本" : void 0,
        note: t.book.available ? void 0 : "对照已经是两栏",
        className: "reader-react-hud-btn reader-react-hud-book",
        "aria-pressed": r ? "true" : "false",
        "aria-label": "书本",
        title: t.book.available ? r ? "书本：开着，再点一下换回上下滚" : "书本：摊开的书，抓着页角翻" : "书本：对照已经是两栏，切到原文或译文再用",
        disabled: !t.book.available,
        onClick: s(t.book.onToggle),
        children: /* @__PURE__ */ m(uf, { ...ke, "aria-hidden": !0 })
      }
    ) : null,
    n != null && n.toggleDocDark ? /* @__PURE__ */ m(
      It,
      {
        name: e ? "深色文档" : void 0,
        note: r ? "书本里还不能用" : void 0,
        className: "reader-react-hud-btn reader-react-hud-doc-dark",
        "aria-pressed": n.docDark ? "true" : "false",
        "aria-label": n.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
        title: r ? "深色文档：书本里还不能用" : n.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
        disabled: !!r,
        onClick: s(n.toggleDocDark),
        children: /* @__PURE__ */ m(df, { ...ke, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function CT({ mode: e = "compare", ...t }) {
  var d;
  const n = Xe(), r = t.userZoom ?? (n == null ? void 0 : n.userZoom) ?? jn, o = t.onZoomChange ?? (n == null ? void 0 : n.onZoomChange) ?? (() => {
  }), s = (d = t.book) != null && d.on ? t.book : null, a = s ? Math.round(s.zoom * 100) : Fh(r), i = s ? !s.shut && s.zoom > 0.86 : r > Jc + 1e-3, c = s ? !s.shut && s.zoom < 3.99 : r < kr - 1e-3, l = en(e, nn()), u = s ? "恢复整本刚好放下" : l >= kr ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）";
  return /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
    /* @__PURE__ */ m(
      J,
      {
        className: "reader-react-hud-btn",
        "aria-label": "缩小",
        disabled: !i,
        onClick: () => s ? s.onZoom(-1) : o(_n(r, -1)),
        children: /* @__PURE__ */ m(Ic, { ...ke, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ L(
      J,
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
      J,
      {
        className: "reader-react-hud-btn",
        "aria-label": "放大",
        disabled: !c,
        onClick: () => s ? s.onZoom(1) : o(_n(r, 1)),
        children: /* @__PURE__ */ m(Ac, { ...ke, "aria-hidden": !0 })
      }
    )
  ] });
}
function OT({ currentPage: e, pageTo: t = e, numPages: n, onGoToPage: r }) {
  const [o, s] = N(!1), [a, i] = N(`${e}`);
  D(() => {
    o || i(`${Math.min(Math.max(e, 1), Math.max(n, 1))}`);
  }, [e, n, o]);
  const c = () => {
    if (s(!1), !r || n <= 0)
      return;
    const l = Number(`${a}`.trim());
    r(cl(l, n));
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
          Ar,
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
    J,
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
const mo = "零一二三四五六七八九";
function DT(e) {
  const t = /^([一二三四五六七八九])?(十)?([一二三四五六七八九])?$/u.exec(e);
  if (!t || !e) return "";
  const [, n, r, o] = t;
  return r ? String((n ? mo.indexOf(n) : 1) * 10 + (o ? mo.indexOf(o) : 0)) : n && !o ? String(mo.indexOf(n)) : "";
}
const BT = [
  /^第\s*([\d一二三四五六七八九十]+)\s*[章节篇讲部回课编]\s*[:：.、]?\s*/u,
  /^(?:chapter|part|section|lecture|unit)\s+(\d{1,3}|[IVX]{1,5}|[A-Z])(?![\w-])[:.]?\s*/iu,
  /^(?:附录|appendix)\s*([A-Z\d]{1,2})(?![\w-])[:：.、]?\s*/iu,
  /^([一二三四五六七八九十]+)\s*[、.．]\s*/u,
  /^([IVX]{1,5})\.\s+/u,
  /^(\d{1,3})(?:[.．、:：]\s*(?!\d)|\s+)/u
];
function Wu(e) {
  const t = e.trim();
  for (const n of BT) {
    const r = n.exec(t);
    if (!r) continue;
    const o = r[1], s = /^[一二三四五六七八九十]/u.test(o) ? DT(o) : o.toUpperCase();
    if (s) return { number: s, name: t.slice(r[0].length).trim() };
  }
  return { number: "", name: t };
}
function FT(e) {
  const t = e.map(Wu), n = t.some(({ number: r }) => r);
  return t.map(({ number: r, name: o }, s) => {
    var a;
    return {
      mark: r || (n ? ((a = [...o][0]) == null ? void 0 : a.toUpperCase()) ?? "" : String(s + 1)),
      name: o || e[s].trim()
    };
  });
}
function qu(e, t = []) {
  for (const n of e)
    t.push(n), qu(n.children, t);
  return t;
}
const Xi = 15;
function zT(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
const Yi = (e) => e.replace(/^[\d.\s]+/u, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
function Ji(e, t) {
  const n = Yi(e.title);
  if (!n || e.page === null) return e.title;
  const r = e.page, o = t.find((s) => {
    if (Math.abs(s.page - r) > 1) return !1;
    const a = Yi(s.original ?? s.text);
    return a === n || Math.min(a.length, n.length) >= 16 && (a.startsWith(n) || n.startsWith(a));
  });
  return (o == null ? void 0 : o.text) ?? e.title;
}
function HT(e) {
  if (!(e.length > 2 && e[0].level === 1 && e.slice(1).every((a) => a.level > 1))) return { entries: e, depth: (a) => e[a].level > 1 ? 2 : 1 };
  const n = e.slice(1), r = n.map((a) => !!Wu(a.text).number), o = r.indexOf(!0), s = r.lastIndexOf(!0);
  return {
    entries: n,
    depth: (a) => /^\d+[.．]\d/u.test(n[a].text) || !r[a] && a > o && a < s && o >= 0 ? 2 : 1
  };
}
function UT(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((a) => ({
      id: a.id,
      title: Ji(a, t),
      page: a.page,
      depth: 1,
      children: qu(a.children).map((i) => ({ id: i.id, title: Ji(i, t), page: i.page, depth: i.level - a.level + 1 }))
    }));
  const n = [], { entries: r, depth: o } = HT(t);
  return r.forEach((s, a) => {
    const i = { id: s.itemId, title: s.text, page: s.page, itemId: s.itemId }, c = n[n.length - 1];
    o(a) > 1 && c ? c.children.push({ ...i, depth: 2 }) : n.push({ ...i, depth: 1, children: [] });
  }), n;
}
function jT(e, t) {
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
function WT(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const s = o.title.toLowerCase().includes(n), a = o.children.filter((i) => i.title.toLowerCase().includes(n));
    s ? r.push(o) : a.length && r.push({ ...o, children: a });
  }
  return r;
}
const qT = 16, KT = 40, VT = 2, XT = 32, Gi = 12;
function YT(e, t) {
  const n = FT(e.map(({ title: a }) => a)), r = e.findIndex(({ id: a }) => a === t), o = e.length > qT, s = Math.ceil(e.length / KT);
  return e.flatMap((a, i) => {
    const c = !o || Math.abs(i - Math.max(r, 0)) <= VT;
    return c || i % s === 0 ? [{ chapter: a, ...n[i], thin: !c, current: i === r }] : [];
  });
}
function JT(e, t) {
  const n = Xe(), [r, o] = N(!0);
  return Ee(() => {
    var c;
    const s = (c = e.current) == null ? void 0 : c.closest(".reader-stage");
    if (!s) return;
    const a = () => {
      const l = [t - 1, t].flatMap((u) => [...s.querySelectorAll(`.${Ze}[data-reader-visible="true"] [${Ae}="${u}"]`)]).map((u) => u.getBoundingClientRect()).filter(({ width: u }) => u > 0).map(({ left: u }) => u);
      o(!l.length || Math.min(...l) - s.getBoundingClientRect().left < XT);
    };
    if (a(), typeof ResizeObserver > "u") return;
    const i = new ResizeObserver(a);
    for (const l of [s, ...s.querySelectorAll(`.${Ze}, .${Ze} > *`)]) i.observe(l);
    return () => i.disconnect();
  }, [e, t, n == null ? void 0 : n.mountSource, n == null ? void 0 : n.mountTranslated, n == null ? void 0 : n.spread, n == null ? void 0 : n.userZoom]), r;
}
function GT({ chapters: e, current: t, page: n, tucked: r = !1, onJump: o }) {
  const s = A(null), a = A(null), i = as(), c = JT(s, n) || r, l = W(() => YT(e, t.chapterId), [e, t.chapterId]), [u, d] = N(null), f = l.find(({ chapter: g }) => g.id === u) ?? null;
  Ee(() => {
    var y, S, T;
    const g = a.current, p = (y = s.current) == null ? void 0 : y.querySelector(`[aria-describedby="${i}"]`), k = (T = (S = s.current) == null ? void 0 : S.closest(".reader-stage")) == null ? void 0 : T.getBoundingClientRect();
    if (!g || !p || !k || !s.current) return;
    const v = p.getBoundingClientRect().top, b = k.bottom - Gi - g.offsetHeight;
    g.style.top = `${Math.round(Math.max(k.top + Gi, Math.min(v, b)) - s.current.getBoundingClientRect().top)}px`;
  }, [u, i, l]);
  const h = (g) => {
    g.currentTarget.contains(g.relatedTarget) || d(null);
  }, w = (g, p) => /* @__PURE__ */ L(
    J,
    {
      className: "reader-chapter-slip-row",
      "data-reader-peek": "",
      "data-depth": Math.min(g.depth, 3),
      "aria-current": g.id === t.nodeId ? "location" : void 0,
      disabled: !g.itemId && g.page === null,
      onClick: () => o(g),
      children: [
        /* @__PURE__ */ m("span", { children: p }),
        g.page !== null ? /* @__PURE__ */ m("span", { className: "reader-chapter-slip-page", children: g.page }) : null
      ]
    },
    g.id
  );
  return /* @__PURE__ */ L(
    "div",
    {
      ref: s,
      className: "reader-chapter-tabs",
      "data-tight": c ? "true" : void 0,
      onPointerLeave: () => d(null),
      onBlur: h,
      onKeyDown: (g) => {
        g.key !== "Escape" || !u || (g.stopPropagation(), d(null));
      },
      children: [
        /* @__PURE__ */ m("div", { className: "reader-chapter-column", "data-dense": l.some(({ thin: g }) => g) ? "true" : void 0, children: l.map(({ chapter: g, mark: p, name: k, thin: v, current: b }) => /* @__PURE__ */ L(
          J,
          {
            className: "reader-chapter-tab",
            "data-reader-peek": "",
            "data-thin": v ? "true" : void 0,
            "aria-current": b ? "true" : void 0,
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
              v ? null : /* @__PURE__ */ m("span", { className: "reader-chapter-mark", children: p }),
              b ? /* @__PURE__ */ m("span", { className: "reader-chapter-name", children: k }) : null
            ]
          },
          g.id
        )) }),
        f ? /* @__PURE__ */ m("div", { ref: a, id: i, className: "reader-chapter-slip", children: /* @__PURE__ */ L("div", { className: "reader-chapter-slip-paper", children: [
          w(f.chapter, f.chapter.title),
          f.chapter.children.map((g) => w(g, g.title))
        ] }) }) : null
      ]
    }
  );
}
const ZT = [];
function Ku(e) {
  var n;
  const t = ((n = Xe()) == null ? void 0 : n.regions) ?? ZT;
  return W(() => UT(e, Cp(t)), [e, t]);
}
function Zi({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: s, called: a = !1, onCalledChange: i, tucked: c = !1 }) {
  var O;
  const l = ((O = Or()) == null ? void 0 : O.currentPage) ?? 1, u = Ku(e), d = W(() => jT(u, l), [u, l]), f = zT(u), [h, w] = N(""), g = W(() => WT(u, h), [u, h]), [p, k] = N(() => /* @__PURE__ */ new Set()), v = A(null), b = A(!1), y = () => {
    d.chapterId && !p.has(d.chapterId) && k((F) => new Set(F).add(d.chapterId)), b.current = !0;
  };
  D(() => {
    (r || o || a) && y();
  }, [r, o, a]);
  const S = A(null), T = A(i);
  if (T.current = i, D(() => {
    if (!a) return;
    const F = (K) => {
      var ee, re, G;
      const te = K.target;
      !((ee = S.current) != null && ee.contains(te)) && !((re = te.closest) != null && re.call(te, "[data-toc-key]")) && ((G = T.current) == null || G.call(T, !1));
    }, V = (K) => {
      var te;
      K.key === "Escape" && ((te = T.current) == null || te.call(T, !1));
    };
    return document.addEventListener("pointerdown", F, !0), document.addEventListener("keydown", V), () => {
      document.removeEventListener("pointerdown", F, !0), document.removeEventListener("keydown", V);
    };
  }, [a]), Ee(() => {
    var F, V, K;
    b.current && (b.current = !1, (K = (V = (F = v.current) == null ? void 0 : F.querySelector('[aria-current="location"]')) == null ? void 0 : V.scrollIntoView) == null || K.call(V, { block: "center" }));
  }), !u.length) return null;
  const E = (F) => k((V) => {
    const K = new Set(V);
    return K.has(F) ? K.delete(F) : K.add(F), K;
  }), I = (F) => {
    F.itemId ? n(F.itemId) : F.page !== null && t(F.page);
  }, P = (F, V) => {
    k((K) => K.has(V) ? K : new Set(K).add(V)), I(F), a && (i == null || i(!1));
  }, R = !!h.trim(), x = (F, V) => /* @__PURE__ */ L(
    J,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(F.depth, 3),
      "aria-current": F.id === d.nodeId ? "location" : void 0,
      disabled: !F.itemId && F.page === null,
      title: F.page === null ? "这条书签没有指到页" : `${F.title}（第 ${F.page} 页）`,
      onClick: () => P(F, V),
      children: [
        /* @__PURE__ */ m("span", { className: "reader-toc-title", children: F.title }),
        F.page !== null ? /* @__PURE__ */ L("span", { className: "reader-toc-page", children: [
          "p.",
          F.page
        ] }) : null
      ]
    }
  ), M = r ? "取消固定" : "固定在左边", C = /* @__PURE__ */ L(xe, { children: [
    /* @__PURE__ */ L("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ m("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ m(J, { className: "reader-toc-pin", "aria-label": M, title: M, "aria-pressed": r, onClick: () => s == null ? void 0 : s(!r), children: r ? /* @__PURE__ */ m(ff, { ...Ie, "aria-hidden": !0 }) : /* @__PURE__ */ m(hf, { ...Ie, "aria-hidden": !0 }) })
    ] }),
    f > Xi ? /* @__PURE__ */ L("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ m(Lc, { ...Ie, "aria-hidden": !0 }),
      /* @__PURE__ */ m(
        Ar,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: h,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (F) => w(F.target.value),
          onKeyDown: (F) => {
            F.stopPropagation(), F.key === "Escape" && (h ? w("") : (F.currentTarget.blur(), r && !o && (s == null || s(!1))));
          }
        }
      ),
      h ? /* @__PURE__ */ m(J, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => w(""), children: /* @__PURE__ */ m(mt, { ...us, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ m("div", { className: "reader-toc-list", ref: v, children: g.length ? g.map((F) => {
      const V = R || p.has(F.id);
      return /* @__PURE__ */ L("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ L("div", { className: "reader-toc-chapter-row", children: [
          F.children.length ? /* @__PURE__ */ m(
            J,
            {
              className: "reader-toc-caret",
              "aria-expanded": V,
              "aria-label": `${V ? "收起" : "展开"}「${F.title}」`,
              onClick: () => E(F.id),
              children: V ? /* @__PURE__ */ m(Eo, { ...br, "aria-hidden": !0 }) : /* @__PURE__ */ m(mf, { ...br, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ m("span", { className: "reader-toc-caret-space" }),
          x(F, F.id)
        ] }),
        V ? F.children.map((K) => /* @__PURE__ */ m("div", { children: x(K, F.id) }, K.id)) : null
      ] }, F.id);
    }) : /* @__PURE__ */ m("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ m("nav", { className: "reader-toc-dock", "aria-label": "目录", children: C }) : /* @__PURE__ */ m(
    "nav",
    {
      ref: S,
      className: "reader-toc",
      "aria-label": "目录",
      onKeyDown: (F) => {
        r && F.key === "Escape" && (s == null || s(!1));
      },
      children: r || a ? /* @__PURE__ */ m("div", { className: "reader-toc-card", "data-compact": f <= Xi ? "true" : void 0, children: C }) : /* @__PURE__ */ m(GT, { chapters: u, current: d, page: l, tucked: c, onJump: I })
    }
  );
}
const QT = 14;
function eE(e, t, n) {
  return t + 2 * (Math.max(e, n) + QT);
}
function tE(e, t, n) {
  if (e < 2 && (t[e] ?? 0) > n) return e + 1;
  for (let r = 0; r < e; r += 1) {
    const o = t[r];
    if (o !== void 0 && o <= n) return r;
  }
  return e;
}
function nE(e, t) {
  const [n, r] = N(0), o = A([]);
  Ee(() => {
    o.current = [], r(0);
  }, [t]);
  const s = () => {
    const i = e.current;
    if (!i) return;
    const c = (l) => {
      var u;
      return ((u = i.querySelector(`:scope > .reader-bottombar-${l}`)) == null ? void 0 : u.offsetWidth) ?? 0;
    };
    o.current[n] = eE(c("start"), c("center"), c("end")), r(tE(n, o.current, i.clientWidth));
  }, a = A(s);
  return a.current = s, Ee(() => {
    a.current();
  }), Ee(() => {
    const i = e.current;
    if (!i || typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => a.current());
    for (const l of [i, ...i.children]) c.observe(l);
    return () => c.disconnect();
  }, [e]), n;
}
const rE = [];
function oE(e) {
  var w, g;
  const t = Xe(), n = Or(), { mode: r = "compare", modeControls: o } = e, s = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, a = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, i = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), c = (w = e.book) != null && w.on ? e.book : null, l = A(null), u = A(null), d = nE(l, c ? "book" : "pages"), f = !Ku(((g = e.toc) == null ? void 0 : g.bookmarks) ?? rE).length, h = /* @__PURE__ */ m(CT, { mode: r, userZoom: e.userZoom, onZoomChange: e.onZoomChange, book: e.book });
  return /* @__PURE__ */ L("footer", { className: "reader-bottombar", ref: l, "data-reader-hud": "true", "data-fit": d, "data-reader-book-open": c ? "true" : void 0, children: [
    /* @__PURE__ */ L("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ m(
        NT,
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
        c ? /* @__PURE__ */ m(J, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: s <= 1 ? "合上书（←）" : "往前翻（←）", disabled: c.shut, onClick: () => c.onTurn(-1), children: /* @__PURE__ */ m(ls, { ...ke, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ m(OT, { currentPage: s, pageTo: c == null ? void 0 : c.pageTo, numPages: a, onGoToPage: i }),
        c ? /* @__PURE__ */ m(J, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: c.shut ? "翻开（→）" : "往后翻（→）", disabled: !c.shut && c.pageTo >= a, onClick: () => c.onTurn(1), children: /* @__PURE__ */ m(Pc, { ...ke, "aria-hidden": !0 }) }) : null
      ] }),
      c == null ? void 0 : c.tray,
      e.searchSlot ? /* @__PURE__ */ m("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      d < 1 ? /* @__PURE__ */ m(Vi, { spread: e.spread, book: e.book }) : null,
      d < 2 ? h : null
    ] }),
    /* @__PURE__ */ L("div", { className: "reader-bottombar-end", children: [
      d ? /* @__PURE__ */ m(ns.Provider, { value: { part: "bar" }, children: e.toolsSlot }) : e.toolsSlot,
      d ? /* @__PURE__ */ m(Gy, { children: (p) => /* @__PURE__ */ L(xe, { children: [
        d > 1 ? h : null,
        e.toc ? /* @__PURE__ */ m(It, { name: "目录", note: f ? "这本书没有目录" : void 0, className: "reader-react-hud-btn", "aria-label": "目录", "aria-pressed": e.toc.open, disabled: f, "data-toc-key": "", onClick: () => {
          var k;
          (k = e.toc) == null || k.onToggle(), p();
        }, children: /* @__PURE__ */ m(pf, { ...ke, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ m(Vi, { spread: e.spread, book: e.book, close: p }),
        /* @__PURE__ */ m(ns.Provider, { value: { part: "more", close: p }, children: e.toolsSlot }),
        /* @__PURE__ */ m(It, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
          var k, v;
          p(), (v = (k = u.current) == null ? void 0 : k.querySelector("button")) == null || v.click();
        }, children: /* @__PURE__ */ m(_c, { ...ke, "aria-hidden": !0 }) })
      ] }) }) : null,
      /* @__PURE__ */ m("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", ref: u, children: /* @__PURE__ */ m(gT, {}) })
    ] })
  ] });
}
function Qi(e) {
  var t, n;
  return tl(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function sE(e) {
  const [t, n] = N(() => ({
    scope: e,
    panel: Qi(je(e))
  }));
  D(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Qi(je(e))
    });
  }, [e]), D(() => {
    t.scope === e && Dt(t.scope, {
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
const rs = "download-toast";
function aE({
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
function iE(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: s = NaN,
    tone: a = "progress"
  } = e;
  if (!t) {
    To.dismiss(rs);
    return;
  }
  To.custom(
    () => /* @__PURE__ */ m(aE, { title: n, status: r, meta: o, percent: s, tone: a }),
    { id: rs, duration: 1 / 0 }
  );
}
function cE() {
  const e = _((t) => {
    t && (t.setState = iE, t.hide = () => To.dismiss(rs));
  }, []);
  return /* @__PURE__ */ L(xe, { children: [
    /* @__PURE__ */ m(Fd, { position: "bottom-right" }),
    /* @__PURE__ */ m("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const ec = { itemId: null, origin: null };
function lE() {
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
const tc = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, uE = [];
function dE({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ L("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ L(J, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ m(Lc, { ...ke, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ m("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function fE({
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
  const h = ((I = Xe()) == null ? void 0 : I.regions) ?? uE, w = W(() => Bp(h, a), [h, a]), [g, p] = N(-1);
  D(() => p(-1), [a]);
  const k = A(null), v = A(null), b = A(n);
  b.current = n, D(() => {
    if (c) return;
    const P = (x) => {
      var C, B;
      const M = x.target;
      !M || (C = v.current) != null && C.contains(M) || (B = M.closest) != null && B.call(M, ".reader-finder-toggles, [data-finder-toggle]") || b.current();
    }, R = (x) => {
      x.key === "Escape" && b.current();
    };
    return document.addEventListener("pointerdown", P, !0), document.addEventListener("keydown", R), () => {
      document.removeEventListener("pointerdown", P, !0), document.removeEventListener("keydown", R);
    };
  }, [c]);
  const y = A(null);
  D(() => {
    var P;
    e === "search" && ((P = k.current) == null || P.focus());
  }, [e, i]), D(() => {
    var P, R, x;
    e === "search" && g >= 0 && ((x = (R = (P = y.current) == null ? void 0 : P.querySelector('[aria-current="true"]')) == null ? void 0 : R.scrollIntoView) == null || x.call(R, { block: "nearest" }));
  }, [e, g]);
  const S = (P) => {
    const R = w[P];
    R && (p(P), r(R.itemId));
  }, T = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], E = T.includes(e) ? e : "search";
  return /* @__PURE__ */ L("aside", { ref: v, className: "reader-finder", "data-finder-tab": E, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${tc[E]}`, children: [
    /* @__PURE__ */ L("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ m("div", { className: "reader-finder-tabs", role: "tablist", children: T.map((P) => /* @__PURE__ */ L(J, { className: "reader-finder-tab", role: "tab", "aria-selected": E === P, onClick: () => t(P), children: [
        tc[P],
        P === "issues" && f ? /* @__PURE__ */ m("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, P)) }),
      /* @__PURE__ */ m(J, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ m(mt, { ...ke, "aria-hidden": !0 }) })
    ] }),
    E === "bookmarks" ? l : E === "visited" ? u : E === "issues" ? d : null,
    E !== "search" ? null : /* @__PURE__ */ L(xe, { children: [
      /* @__PURE__ */ L("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ m(
          Ar,
          {
            ref: k,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (P) => s(P.target.value),
            onKeyDown: (P) => {
              $r(P.nativeEvent) || (P.key === "Enter" ? (P.preventDefault(), S(Fp(g, w.length, P.shiftKey))) : P.key === "Escape" && (P.preventDefault(), c ? P.currentTarget.blur() : n())), P.stopPropagation();
            }
          }
        ),
        a ? /* @__PURE__ */ m("p", { className: "reader-finder-count", "aria-live": "polite", children: w.length === 0 ? "没有找到" : `${g >= 0 ? `第 ${g + 1} / ` : ""}${w.length >= 200 ? "200+ 处，只列前 200 处" : `${w.length} 处`}${g < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ m("ol", { ref: y, className: "reader-finder-list", children: w.map((P, R) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ L(J, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": R === g ? "true" : void 0, onClick: () => S(R), children: [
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
const hE = 0.06, mE = 600, pE = 34;
function gE(e, t, n, r = !1) {
  return r ? t > 0 && e < n + pE : t > 0 && e + t * hE < n;
}
function yE(e, t, n = !1) {
  const [r, o] = N(!1), s = A(0);
  return Ee(() => {
    const a = e.current, i = a == null ? void 0 : a.parentElement;
    if (!a || !i) return;
    const c = () => {
      const u = i.getBoundingClientRect();
      if (a.hasAttribute("data-tight") || (s.current = u.right - a.getBoundingClientRect().left), i.querySelector(":scope > .reader-book")) {
        o(u.width <= mE);
        return;
      }
      const d = [...i.querySelectorAll(_r())].slice(-3).map((h) => h.getBoundingClientRect()), f = Math.max(...d.map((h) => h.right));
      d.length && o(gE(u.right - f, d[0].width, s.current, n));
    };
    if (c(), typeof ResizeObserver > "u") return;
    const l = new ResizeObserver(c);
    l.observe(i);
    for (const u of i.querySelectorAll(`.${ms}, .${Ze}`)) l.observe(u);
    return () => l.disconnect();
  }, [e, t, n]), r;
}
const bE = 300;
function wE({ active: e, margins: t = !1 }) {
  const n = Xe(), r = A(null), o = Br().some(({ contribution: h }) => {
    var w;
    return (w = h.margin) == null ? void 0 : w.length;
  }), s = yE(r, [n == null ? void 0 : n.userZoom, n == null ? void 0 : n.spread, n == null ? void 0 : n.mountSource, n == null ? void 0 : n.mountTranslated, n == null ? void 0 : n.shellWidth, !!(n != null && n.toggleDocDark)].join(), t && o), [a, i] = N(!1), c = A(void 0), l = A(!1), u = s && !a;
  return D(() => {
    if (!s || !a) return;
    const h = () => i(!1), w = (p) => {
      var k;
      (k = r.current) != null && k.contains(p.target) || h();
    }, g = (p) => {
      p.key === "Escape" && h();
    };
    return document.addEventListener("pointerdown", w, !0), document.addEventListener("keydown", g), () => {
      clearTimeout(c.current), document.removeEventListener("pointerdown", w, !0), document.removeEventListener("keydown", g);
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
          var w;
          (w = r.current) != null && w.querySelector("details[open], .reader-bar-tools-popup") || i(!1);
        }, bE));
      } : void 0,
      onClick: (h) => {
        l.current && a && h.target.closest("button:not([aria-expanded])") && i(!1);
      },
      children: [
        u ? /* @__PURE__ */ m(J, { className: "reader-side-rail-grip", "aria-label": "面板和下载", title: "面板和下载", "aria-expanded": !1, onClick: () => i(!0), children: /* @__PURE__ */ m(ls, { ...ke, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ L("div", { className: "reader-side-rail-body", children: [
          /* @__PURE__ */ m(pr, { place: "side", active: e }),
          /* @__PURE__ */ m("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
          /* @__PURE__ */ m(TT, {})
        ] })
      ]
    }
  );
}
function vE(e) {
  const [t, n] = N([]);
  return D(() => {
    n((a) => a.length ? [] : a);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = Ve().loadIssues;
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
function kE(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let s = e.length - 1; s >= 0; s -= 1) if (e[s].page <= n) return s;
    return e.length - 1;
  }
  const o = e.findIndex((s) => s.page >= n);
  return o >= 0 ? o : 0;
}
const SE = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, TE = ["failed", "content", "layout"];
function EE(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function xE(e, t, n) {
  const r = vE(e), [o, s] = N(-1);
  D(() => s(-1), [r]);
  const a = _((c) => {
    const l = r[c];
    !l || !n || (s(c), n(l.readerItemId));
  }, [r, n]), i = A({ issues: r, last: o, currentPage: t, goTo: a });
  return i.current = { issues: r, last: o, currentPage: t, goTo: a }, D(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || EE(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: h } = i.current, w = kE(u, d, f, l.shiftKey);
      w < 0 || (l.preventDefault(), h(w));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: a };
}
function ME(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function RE(e) {
  var r, o;
  if (e.shiftKey || ME(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Xc}`)) && !zt(t)) return null;
  const n = Number((o = (r = zr(e).target) == null ? void 0 : r.closest(`[${Ae}]`)) == null ? void 0 : o.getAttribute(Ae)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function PE({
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
  }, [e, t]), Ee(() => {
    const c = o.current;
    if (!c) return;
    const l = c.getBoundingClientRect().right - (globalThis.innerWidth - 8);
    l > 0 && (c.style.left = `${Math.max(8, c.offsetLeft - l)}px`);
  }, [e]), !e) return null;
  const s = 380, a = Math.max(8, Math.min(e.x, (globalThis.innerWidth || s) - s - 8)), i = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (n.length ? 40 : 0)));
  return /* @__PURE__ */ L("div", { ref: o, className: "reader-ink-menu", style: { left: a, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ m("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((c) => /* @__PURE__ */ L(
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
          c.hint ? /* @__PURE__ */ m("kbd", { children: c.hint }) : null
        ]
      },
      c.key
    )) }) : null,
    r.map((c) => /* @__PURE__ */ m(Rr, { children: c.render({ page: e.page, close: t }) }, c.id))
  ] });
}
function IE({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ m("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ L("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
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
const Vu = "retainpdf:reader:doc-theme:v1", nc = "data-reader-doc";
function Xu() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function AE(e = Xu()) {
  try {
    return (e == null ? void 0 : e.getItem(Vu)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function NE(e, t = Xu()) {
  try {
    t == null || t.setItem(Vu, e);
  } catch {
  }
}
function rc(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(nc, "dark") : t.removeAttribute(nc));
}
function _E() {
  const [e, t] = N(() => AE());
  D(() => {
    rc(e);
  }, [e]), D(() => () => rc("light"), []);
  const n = _(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return NE(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function LE({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: s, remove: a } = qr(e, t);
  return s.length ? /* @__PURE__ */ m("ol", { className: "reader-finder-list reader-bookmark-list", children: s.map((i) => /* @__PURE__ */ L("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ L(
      J,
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
    /* @__PURE__ */ m(J, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => a(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ m("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function $E({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ L("div", { className: "reader-issues", children: [
    /* @__PURE__ */ m("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    TE.map((o) => {
      const s = t.map((a, i) => ({ issue: a, index: i })).filter(({ issue: a }) => a.kind === o);
      return s.length ? /* @__PURE__ */ L("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ L("h4", { children: [
          SE[o],
          /* @__PURE__ */ m("span", { children: s.length })
        ] }),
        /* @__PURE__ */ m("ol", { children: s.map(({ issue: a, index: i }) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ L(J, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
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
function CE(e, t) {
  let n = "";
  const r = (o) => {
    for (const s of o)
      s.page != null && s.page <= t && (n = s.title), r(s.children);
  };
  return r(e), n;
}
function OE(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function DE({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ L("div", { className: "reader-visited", children: [
    /* @__PURE__ */ m("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ m("ol", { className: "reader-finder-list reader-visited-list", children: e.map((s) => {
      const a = CE(t, s.page);
      return /* @__PURE__ */ m("li", { className: s.page === n ? "is-current" : "", children: /* @__PURE__ */ L(
        J,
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
                OE(s.at, o)
              ] })
            ] }),
            /* @__PURE__ */ m("span", { className: "reader-finder-entry-page", children: s.page })
          ]
        }
      ) }, `${s.page}:${s.at}`);
    }) })
  ] });
}
function BE({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: s, setFinder: a, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: h } = e, w = Xe(), g = Or(), p = (g == null ? void 0 : g.currentPage) ?? 1, k = n.issues.length;
  return /* @__PURE__ */ m(xe, { children: s ? /* @__PURE__ */ m(
    fE,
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
        LE,
        {
          scope: t,
          regions: w == null ? void 0 : w.regions,
          currentPage: p,
          numPages: (g == null ? void 0 : g.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ m(
        DE,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: p,
          onVisit: (v) => {
            r.mark("去过"), r.restore(v);
          }
        }
      ) : void 0,
      issuesPane: k ? /* @__PURE__ */ m($E, { nav: n }) : void 0,
      issueCount: k
    }
  ) : null });
}
function FE({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: s,
  translatedLayout: a = null
}) {
  return /* @__PURE__ */ m(xe, { children: n ? /* @__PURE__ */ m(
    bk,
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
function zE(e) {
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
const HE = 720;
function UE(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= HE;
}
function jE(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function WE(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, s] = N(!1), a = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = zE({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: a,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = Jm({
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
    d.current !== e.viewStateKey && Qm({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, s(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: s, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function qE(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: s }) {
  const a = Gm(e.liveTranslation), i = _(() => {
    a && e.goToPage(a, "source");
  }, [e.goToPage, a]), [c, l] = N(null);
  D(() => {
    s === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, s]);
  const u = c !== e.viewStateKey && ep({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: s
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
  return { latestLivePage: a, jumpToLatestLivePage: i, offerCompletion: u, setCompletionDismissedKey: l, sourcePaneAction: d };
}
const Yu = 36, oc = 0.2;
function KE(e, t, n) {
  const r = e.map(({ top: i, bottom: c, width: l }) => ({ top: i + (c - i) * oc, bottom: c - (c - i) * oc, width: l })), o = Math.min(n, t + Yu);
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
const VE = ".reader-layout-line, .textLayer span:not(.markedContent)";
function XE(e, t) {
  const n = e.getBoundingClientRect();
  return [...e.querySelectorAll(VE)].flatMap((r) => {
    if (r.closest(".reader-split")) return [];
    const o = r.getBoundingClientRect(), s = o.top - n.top, a = o.bottom - n.top;
    return o.width > 0 && a > t - 60 && s < t + 60 + Yu ? [{ top: s, bottom: a, width: o.width }] : [];
  });
}
const Ju = 240, YE = 9, JE = 96, GE = 84, Gu = ".reader-margin, .reader-split, .reader-text-hover-layer";
function os(e) {
  for (const t of e.querySelectorAll("canvas"))
    t.width = 0, t.height = 0;
  e.replaceChildren();
}
function sc(e, t) {
  os(t);
  for (const n of e.children) {
    if (n.matches(Gu)) continue;
    const r = n.cloneNode(!0), o = [n, ...n.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement);
    [r, ...r.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement).forEach((a, i) => {
      var c, l;
      (c = o[i]) != null && c.width && o[i].height && ((l = a.getContext("2d")) == null || l.drawImage(o[i], 0, 0));
    }), t.append(r);
  }
}
function ZE({ y: e, foot: t, height: n, kind: r, closing: o, children: s, onClose: a, onGap: i }) {
  const c = A(null), l = A(null), u = A(null), [d, f] = N(null), [h, w] = N(0), [g, p] = N({ left: 0, width: 0 }), k = o ? 0 : h;
  Ee(() => {
    var P;
    const y = (P = c.current) == null ? void 0 : P.parentElement, S = y == null ? void 0 : y.closest(".reader-stage");
    if (!y || !S) return;
    const T = t ? t.y * n : e * n + YE;
    f(KE(XE(y, T), T, n));
    const E = y.getBoundingClientRect(), I = S.getBoundingClientRect();
    p({ left: I.left - E.left, width: I.width });
  }, [e, t == null ? void 0 : t.y, n]), Ee(() => {
    const y = l.current;
    if (!y || d === null) return;
    const S = () => w(y.offsetHeight), T = requestAnimationFrame(S);
    if (typeof ResizeObserver > "u") return () => cancelAnimationFrame(T);
    const E = new ResizeObserver(S);
    return E.observe(y), () => {
      cancelAnimationFrame(T), E.disconnect();
    };
  }, [d]), Ee(() => {
    var I;
    const y = (I = c.current) == null ? void 0 : I.parentElement, S = u.current;
    if (!y || !S || d === null) return;
    if (sc(y, S), typeof MutationObserver > "u") return () => os(S);
    let T = 0;
    const E = new MutationObserver((P) => {
      T || P.every(({ target: R }) => {
        var x;
        return R === y || ((x = R instanceof Element ? R : R.parentElement) == null ? void 0 : x.closest(Gu));
      }) || (T = requestAnimationFrame(() => {
        T = 0, sc(y, S);
      }));
    });
    return E.observe(y, { childList: !0, subtree: !0, characterData: !0, attributes: !0, attributeFilter: ["class", "style", "width", "height"] }), () => {
      cancelAnimationFrame(T), E.disconnect(), os(S);
    };
  }, [d]);
  const v = A(i);
  v.current = i, Ee(() => {
    var S;
    const y = (S = c.current) == null ? void 0 : S.parentElement;
    !y || d === null || (y.style.marginBottom = `calc(var(--reader-sheet-gap, 12px) + ${k}px)`, v.current({ at: d, height: k }));
  }, [d, k]), Ee(() => {
    var S;
    const y = (S = c.current) == null ? void 0 : S.parentElement;
    return () => {
      y == null || y.style.removeProperty("margin-bottom"), v.current(null);
    };
  }, []);
  const b = d !== null && h > 0 && !o;
  return D(() => {
    if (!b) return;
    const y = setTimeout(() => {
      var x, M;
      const S = (x = c.current) == null ? void 0 : x.closest(".reader-react-scroll-shell"), T = (M = l.current) == null ? void 0 : M.getBoundingClientRect();
      if (!S || !T) return;
      const E = S.getBoundingClientRect(), I = T.bottom - (E.bottom - GE), P = T.top - E.top - JE, R = P < 0 ? P : Math.min(I, P);
      (R > 0 || P < 0) && S.scrollBy({ top: R, behavior: "smooth" });
    }, Ju);
    return () => clearTimeout(y);
  }, [b]), /* @__PURE__ */ L(
    "div",
    {
      ref: c,
      className: "reader-split",
      "data-kind": r,
      style: { top: d ?? 0, visibility: d === null ? "hidden" : void 0 },
      children: [
        /* @__PURE__ */ m("div", { className: "reader-split-gap", style: { left: g.left, width: g.width, height: k }, children: /* @__PURE__ */ L(
          "div",
          {
            ref: l,
            className: "reader-split-note reader-margin-body",
            onPointerDown: (y) => y.stopPropagation(),
            onKeyDown: (y) => {
              y.key === "Escape" && (y.stopPropagation(), a());
            },
            children: [
              s,
              /* @__PURE__ */ m(J, { className: "reader-margin-word reader-split-close", onClick: a, children: "合上" })
            ]
          }
        ) }),
        t ? /* @__PURE__ */ m("span", { className: "reader-split-notch", "data-flat": k ? void 0 : "true", style: { left: `calc(${t.x * 100}% + 12px)` }, "aria-hidden": !0 }) : null,
        /* @__PURE__ */ m("div", { className: "reader-split-below", style: { height: d === null ? 0 : n - d }, onClick: (y) => {
          y.stopPropagation(), a();
        }, children: /* @__PURE__ */ m("div", { ref: u, className: "reader-split-copy", style: { top: -(d ?? 0), height: n }, inert: !0, "aria-hidden": !0 }) })
      ]
    }
  );
}
const Zt = 22, ac = 3, QE = 14, ex = 8, ic = { start: -12, lane: 4, end: 21 }, tx = hr(0);
function nx(e, t) {
  const [n, r] = N(tx);
  return Ee(() => {
    var c;
    const o = ((c = e.current) == null ? void 0 : c.parentElement) ?? null, s = () => r((l) => {
      const u = Ll(o);
      return u.room === l.room && u.side === l.side && u.width === l.width ? l : u;
    });
    s();
    const a = o == null ? void 0 : o.closest(`.${Ze}`);
    if (!a || typeof ResizeObserver > "u") return;
    const i = new ResizeObserver(() => Sf(s));
    return i.observe(a), () => i.disconnect();
  }, [e, t]), n;
}
function rx(e) {
  const t = A(null), [n, r] = N(0);
  return Ee(() => {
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
function ox(e, t) {
  const [n, r] = N(() => /* @__PURE__ */ new Map()), o = A(() => {
  });
  return o.current = () => {
    var a;
    if (!t) return;
    const s = new Map([...((a = e.current) == null ? void 0 : a.querySelectorAll("[data-margin-key] > .reader-margin-head")) ?? []].map((i) => [i.parentElement.dataset.marginKey, i.offsetHeight]));
    r((i) => i.size === s.size && [...s].every(([c, l]) => i.get(c) === l) ? i : s);
  }, Ee(() => {
    o.current();
  }), D(() => {
    var s, a;
    (a = (s = document.fonts) == null ? void 0 : s.ready) == null || a.then(() => o.current());
  }, []), n;
}
function sx(e, t, n, r) {
  return e.filter((o) => o.page === t && (r || o.pane === n)).sort((o, s) => o.y - s.y);
}
function ax(e) {
  const t = A(null), [, n] = N(0);
  e && (t.current = e);
  const r = !e && t.current !== null;
  return D(() => {
    if (!r) return;
    const o = setTimeout(() => {
      t.current = null, n((s) => s + 1);
    }, Ju + 20);
    return () => clearTimeout(o);
  }, [r]), t.current;
}
const ix = 18;
function cx(e, t, n, r) {
  const o = A({ entries: n, height: r });
  o.current = { entries: n, height: r }, D(() => {
    var i;
    const s = (i = e.current) == null ? void 0 : i.parentElement;
    if (!t || !s) return;
    const a = (c) => {
      var h, w;
      if (c.target.closest("a, button, input, textarea, .reader-margin, .reader-split") || ((w = (h = globalThis.getSelection) == null ? void 0 : h.call(globalThis)) == null ? void 0 : w.isCollapsed) === !1) return;
      const u = c.clientY - s.getBoundingClientRect().top, d = o.current.entries.find(({ y: g, foot: p }) => u >= g * o.current.height - 2 && u <= Math.max(g * o.current.height + ix, ((p == null ? void 0 : p.y) ?? 0) * o.current.height + 2)), f = o.current.entries.find((g) => g.open);
      !d && !f || (c.stopPropagation(), d && d !== f ? d.toggle(!0) : f == null || f.toggle(!1));
    };
    return s.addEventListener("click", a), () => s.removeEventListener("click", a);
  }, [e, t]);
}
function lx({ entries: e, height: t, width: n }) {
  const r = A(null), { room: o, side: s, width: a } = nx(r, n), i = e.find((k) => k.open) ?? null, c = o === "wide" ? (i == null ? void 0 : i.key) ?? null : null, [l, u] = rx(c), d = ox(r, o === "wide"), f = o === "split", h = ax(f ? i : null), [w, g] = N(null);
  cx(r, f, e, t);
  const p = W(() => {
    const k = e.map(({ key: b, y }) => ({
      key: b,
      at: Math.max(0, Math.round(y * t) - ac),
      height: b === c ? Math.max(Zt, u) + QE : o === "wide" ? Math.max(Zt, d.get(b) ?? Zt) + ex : Zt
    })), v = f && w ? k.findIndex(({ key: b }) => b === (h == null ? void 0 : h.key)) : -1;
    return w && v >= 0 ? Rb(k, { at: w.at, gap: w.height, open: v }) : c ? Ya(k, c) : Pb(Ya(k), k, t);
  }, [e, t, c, u, f, w, h == null ? void 0 : h.key, o, d]);
  return /* @__PURE__ */ L(xe, { children: [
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
          o === "wide" ? /* @__PURE__ */ m("svg", { className: "reader-margin-wires", "aria-hidden": !0, children: e.map(({ key: k, y: v }, b) => /* @__PURE__ */ m("path", { "data-open": k === c ? "true" : void 0, d: Ib(v * t + Zt / 2 - ac, (p.get(k) ?? 0) + Zt / 2, { ...ic, end: ic.end - (b > 8 ? 7 : 0) }) }, k)) }) : null,
          e.map((k, v) => {
            const { key: b, kind: y, title: S, meta: T, label: E, away: I, toggle: P } = k, R = k.open && (Co(o) || !I);
            return /* @__PURE__ */ L("div", { className: "reader-margin-item", "data-margin-key": b, "data-kind": y, "data-open": R ? "true" : void 0, style: { top: p.get(b) }, children: [
              /* @__PURE__ */ L(
                J,
                {
                  className: "reader-margin-head",
                  "aria-expanded": R,
                  "aria-label": E,
                  title: o === "wide" ? void 0 : E,
                  onPointerDown: (x) => x.stopPropagation(),
                  onClick: () => !Co(o) && I ? I() : P(!R),
                  children: [
                    /* @__PURE__ */ m("span", { className: "reader-margin-number", children: v + 1 }),
                    o === "wide" && !R ? /* @__PURE__ */ L("span", { className: "reader-margin-line", children: [
                      S,
                      T ? /* @__PURE__ */ m("span", { className: "reader-margin-meta", children: T }) : null
                    ] }) : null
                  ]
                }
              ),
              R && !f ? /* @__PURE__ */ m(
                "div",
                {
                  ref: o === "wide" ? l : void 0,
                  className: "reader-margin-body",
                  onPointerDown: (x) => x.stopPropagation(),
                  onKeyDown: (x) => {
                    x.key === "Escape" && (x.stopPropagation(), P(!1));
                  },
                  children: k.body(o !== "wide")
                }
              ) : null
            ] }, b);
          })
        ]
      }
    ),
    f && h ? /* @__PURE__ */ m(
      ZE,
      {
        y: h.y,
        foot: h.foot,
        height: t,
        kind: h.kind,
        closing: !i,
        onClose: () => h.toggle(!1),
        onGap: g,
        children: h.body(!1)
      },
      h.key
    ) : null
  ] });
}
function ux(e, t) {
  const n = e.flatMap(({ contribution: r }) => r.margin ?? []);
  return n.length ? [{
    id: "margin",
    render: ({ page: r, pane: o, width: s, height: a }) => {
      const i = sx(n, r, o, t);
      return i.length ? /* @__PURE__ */ m(lx, { entries: i, width: s, height: a }) : null;
    }
  }] : [];
}
function dx({ page: e, onRemove: t }) {
  return /* @__PURE__ */ m(
    J,
    {
      className: "reader-ribbon",
      "aria-label": `取消第 ${e} 页的书签`,
      title: "取消这一页的书签",
      onClick: () => t(e)
    }
  );
}
function fx(e, t) {
  const { bookmarks: n, remove: r } = qr(e);
  return W(() => {
    if (!e || !n.length) return null;
    const o = new Set(n.map(({ page: s }) => s));
    return {
      id: "ribbon",
      render: ({ page: s, pane: a }) => o.has(s) && (t || a === "translated") ? /* @__PURE__ */ m(dx, { page: s, onRemove: r }) : null
    };
  }, [n, r, e, t]);
}
function hx() {
  const [e] = N(Zy), t = cb(e), n = rb(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function mx(e, t, n) {
  const r = A(e);
  D(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function px(e, t, {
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
  panelHost: w = null,
  goToPage: g
}) {
  const { session: p, panes: k } = e, v = A(e.currentPage);
  v.current = e.currentPage;
  const b = _(() => v.current, []), y = W(() => ({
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
    activePanel: s,
    closePanel: a,
    openPanel: i,
    panelHost: w,
    visibleMode: c,
    setWorkspace: l,
    jumpToBlock: u,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: d,
    editBlock: f,
    currentPage: b,
    translatedPane: h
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
    w,
    h
  ]), { contributionStore: S, contributions: T, reserveRight: E } = t, I = c !== "compare", P = fx(e.viewStateKey, I), R = W(
    () => [...Qy(T), ...ux(T, I), ...P ? [P] : []],
    [T, I, P]
  ), x = W(() => ob(T), [T]), M = W(() => nb(T), [T]), C = W(() => eb(T), [T]), B = tb(T);
  return { readerApi: y, contributionStore: S, contributions: T, pageLayers: R, compareVersion: x, textMarks: M, menuSections: C, pointerTakenId: B, reserveRight: E };
}
function gx() {
  try {
    return Ve().translationEdit ?? null;
  } catch {
    return null;
  }
}
const yx = "这本书正在处理（翻译或排版），处理完才能改。", bx = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function wx({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const s = gx(), a = `${e || ""}`.trim(), i = !!(s && a && r), c = Up(a), l = !t || Nn(t), u = Xp(n), [d, f] = N(""), [h, w] = N(null), [g, p] = N(() => /* @__PURE__ */ new Map()), [k, v] = N(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [b, y] = N(() => /* @__PURE__ */ new Map()), [S, T] = N({ phase: "idle" }), E = A({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  D(() => {
    w(null), E.drafts.clear(), E.generation.current = null, y(/* @__PURE__ */ new Map()), T({ phase: "idle" });
  }, [a]), D(() => {
    if (f(""), !i || c || !s) return;
    let O = !1;
    return s.resolveOwnerJobId(a).then((F) => {
      O || f(`${F || a}`.trim() || a);
    }).catch(() => {
      O || f(a);
    }), () => {
      O = !0;
    };
  }, [i, c, s, a]), D(() => {
    if (p(/* @__PURE__ */ new Map()), !s || !d || !u || !l) return;
    let O = !1;
    return s.fetchRevisions(d).then((F) => {
      O || p(Yp(F, u));
    }).catch(() => {
    }), () => {
      O = !0;
    };
  }, [s, d, u, l]);
  const I = S.phase === "running" && S.seenActive;
  D(() => {
    if (S.phase === "running") {
      if (!l) {
        I || T({ phase: "running", seenActive: !0 });
        return;
      }
      I && T(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [S.phase, I, l, t]);
  const P = W(() => {
    const O = new Map(g);
    if (k.renderedAt === u)
      for (const [F, V] of k.edits) O.set(F, V);
    return O;
  }, [g, k, u]), R = _((O) => {
    const F = `${O || ""}`.trim();
    F && w({ itemId: F, page: jp(F) });
  }, []), x = _(() => w(null), []), M = _((O, F) => {
    v((V) => {
      const K = new Map(V.renderedAt === u ? V.edits : []);
      return K.set(O, F), { renderedAt: u, edits: K };
    }), y((V) => new Map(V).set(O, (V.get(O) || 0) + 1));
  }, [u]), C = _(async () => {
    if (!(!s || !a || S.phase === "submitting" || S.phase === "running")) {
      T({ phase: "submitting" });
      try {
        await s.rerender(a), T({ phase: "running", seenActive: !1 }), await o();
      } catch (O) {
        T({ phase: "failed", message: (O == null ? void 0 : O.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [s, a, S.phase, o]), B = c ? bx : !l || S.phase === "running" || S.phase === "submitting" ? yx : "";
  return W(() => ({
    available: i,
    blockedReason: B,
    port: s,
    ownerJobId: d,
    target: h,
    select: R,
    close: x,
    memory: E,
    pendingEdits: P,
    savedCounts: b,
    markSaved: M,
    rerender: S,
    startRerender: C
  }), [i, B, s, d, h, R, x, E, P, b, M, S, C]);
}
function vx(e, t) {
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
function kx(e, t, n) {
  const { session: r, sessionFiles: o } = e, s = wx({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), a = s.select, i = e.setModeKeepingPage, c = r.regions, l = s.memory.drafts, u = _((f, h) => {
    hl(c, f) && (t === "source" && i("compare"), h != null && h.trim() && l.set(f, h), a(f));
  }, [c, a, t, i, l]);
  vx(s.available ? u : null, n);
  const d = W(() => {
    if (!s.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [h, w] of s.savedCounts) f.set(h, (f.get(h) || 0) + w);
    return f;
  }, [e.revisedBlocks, s.savedCounts]);
  return { blockEdit: s, editBlock: u, revisedBlocks: d };
}
function Sx({ study: e, readingVersionId: t }, n) {
  return !!e && (e.jobIds.includes(n) || t === e.versionId);
}
function Tx({ documentId: e, jobId: t, versions: n, page: r }) {
  const o = A(r);
  o.current = r;
  const { study: s, currentVersionId: a } = n, i = Sx(n, t), [c, l] = N(!1), [u, d] = N(""), f = A(0);
  D(() => {
    f.current += 1, l(!1), d("");
  }, [e, t]);
  const h = _((w) => {
    const g = Sr();
    if (!g || !s || w === i || c) return;
    const p = ++f.current;
    l(!0), d(""), (async () => {
      const v = a !== s.versionId, b = w ? s.versionId : v ? a : Dd(e), y = await g.resolveJob(e, b);
      if (!y) throw new Error(w ? "学习版还没生成好。" : "没有能读的译文。");
      return await g.select(e, b), w && v && Bd(e, a), y;
    })().then((v) => {
      var y, S;
      if (p !== f.current) return;
      l(!1);
      const b = (y = globalThis.location) == null ? void 0 : y.href;
      b && ((S = globalThis.history) == null || S.replaceState(globalThis.history.state, "", Kl(b, v, o.current)));
    }).catch((v) => {
      p === f.current && (l(!1), d((v == null ? void 0 : v.message) || "换不过去，请稍后再试。"));
    });
  }, [e, s, a, i, c]);
  return W(() => s ? { on: i, busy: c, error: u, choose: h } : null, [s, i, c, u, h]);
}
const Ex = "reader-finder-input";
function xx(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function Mx(e, t = typeof window > "u" ? null : window) {
  D(() => {
    if (!t) return;
    const n = (r) => {
      var s, a;
      if (!xx(r)) return;
      const o = (s = t.document) == null ? void 0 : s.activeElement;
      (a = o == null ? void 0 : o.classList) != null && a.contains(Ex) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const Zu = "retainpdf.reader.sidebar.v1", Rx = ["search", "bookmarks", "visited", "issues"], Px = 900;
function Ix() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Zu)) || "{}");
    return { tab: Rx.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function Ax(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Zu, JSON.stringify(e));
  } catch {
  }
}
function Nx() {
  const e = `(min-width: ${Px}px)`, [t, n] = N(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function _x(e, t) {
  const [n] = N(Ix), [r, o] = N(null), [s, a] = N(n.tab), c = Nx(), l = _((T) => {
    o(T), T && a(T);
  }, []);
  D(() => {
    Ax({ tab: r || s });
  }, [r, s]);
  const u = _(() => o((T) => T ? null : s), [s]), d = _((T) => {
    o((E) => E === T ? null : T), a(T);
  }, []), [f, h] = N(""), [w, g] = N("");
  D(() => {
    const T = f.replace(/\s+/gu, " ").trim(), E = window.setTimeout(() => g(T), T ? 150 : 0);
    return () => window.clearTimeout(E);
  }, [f]);
  const [p, k] = N(0), v = _(() => {
    l("search"), k((T) => T + 1);
  }, [l]);
  Mx(v);
  const b = _(() => {
    c || o(null);
  }, [c]), y = _((T) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: T }), b();
  }, [e.jumpToAnchor, b, t]), S = _((T) => {
    t == null || t("书签"), e.goToPage(T), b();
  }, [e.goToPage, b, t]);
  return {
    finder: r,
    setFinder: l,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: c,
    findQuery: f,
    setFindQuery: h,
    findTerm: w,
    findFocus: p,
    jumpFromFinder: y,
    jumpToPageFromFinder: S
  };
}
const Lx = 1500, $x = 30, Cx = 450, cc = { back: [], forward: [], visited: [] };
function Qu(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, $x);
}
function Ox(e, t, n) {
  const r = Qu(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function Dx(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: s, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: s }
  };
}
function Bx(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function Fx({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = N(cc), s = A({ shellEl: e, pane: t, history: r });
  s.current = { shellEl: e, pane: t, history: r };
  const a = A(0), i = A(0), c = A(null);
  D(() => {
    o(cc), a.current = 0;
  }, [n]), D(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = _(() => rn(s.current.shellEl, s.current.pane), []), u = _((g) => Bt(s.current.shellEl, g, "auto", s.current.pane), []), d = _((g) => {
    if (i.current) return;
    const p = l();
    if (!p) return;
    const k = Date.now(), v = k - a.current < Lx;
    a.current = k, o((b) => Ox(b, { ...p, at: k, source: "跳走前" }, v)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const b = l();
      b && !i.current && o((y) => ({ ...y, visited: Qu(y.visited, { ...b, at: Date.now(), source: g }) }));
    }, Cx);
  }, [l]), f = _((g, p) => (...k) => {
    d(g), p(...k);
  }, [d]), h = _((g) => {
    const p = l();
    if (!p) return !1;
    const k = Dx(s.current.history, { ...p, at: Date.now(), source: "跳走前" }, g);
    return !k || !u(k.to) ? !1 : (a.current = 0, o(k.history), !0);
  }, [l, u]);
  D(() => {
    const g = (p) => {
      !p.altKey || p.metaKey || p.ctrlKey || p.shiftKey || p.defaultPrevented || p.key !== "ArrowLeft" && p.key !== "ArrowRight" || Bx(p.target) || h(p.key === "ArrowLeft" ? "back" : "forward") && p.preventDefault();
    };
    return window.addEventListener("keydown", g), () => window.removeEventListener("keydown", g);
  }, [h]);
  const w = _(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: h, here: l, restore: u, pause: w };
}
const zx = 250, Hx = 6, Ux = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function jx(e) {
  const [t, n] = N(null), r = A(e);
  return r.current = e, D(() => {
    let o = null, s = null, a = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), s = null, !a) return;
      const { from: p, release: k } = a;
      a = null;
      let v = 0;
      const b = () => {
        if (!r.current.restore(p) && v < 6) {
          v += 1, requestAnimationFrame(b);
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
      var v, b;
      if (p.button !== 0 || p.pointerType === "touch" || p.metaKey || p.ctrlKey || p.shiftKey || p.altKey) return;
      const k = (b = (v = p.target) == null ? void 0 : v.closest) == null ? void 0 : b.call(v, Ux);
      k && (k.classList.contains("reader-xref") && p.preventDefault(), s = { x: p.clientX, y: p.clientY, target: k }, l(), o = window.setTimeout(() => {
        var T, E;
        o = null;
        const y = r.current.here();
        if (!s || !y) return;
        const S = r.current.pause();
        a = { from: y, release: S }, n(y.page), (E = (T = window.getSelection) == null ? void 0 : T.call(window)) == null || E.removeAllRanges(), s.target.click();
      }, zx));
    }, f = (p) => {
      !s || a || Math.hypot(p.clientX - s.x, p.clientY - s.y) > Hx && (l(), s = null);
    }, h = () => {
      a ? u() : (l(), s = null);
    }, w = (p) => {
      i && (i = !1, p.preventDefault(), p.stopPropagation());
    }, g = (p) => {
      p.key === "Escape" && a && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", h, !0), window.addEventListener("pointercancel", h, !0), window.addEventListener("blur", h), window.addEventListener("click", w, !0), window.addEventListener("keydown", g, !0), () => {
      l(), c != null && window.clearTimeout(c), a == null || a.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", h, !0), window.removeEventListener("pointercancel", h, !0), window.removeEventListener("blur", h), window.removeEventListener("click", w, !0), window.removeEventListener("keydown", g, !0);
    };
  }, []), { peekingFrom: t };
}
function Wx({ page: e }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function qx(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Zc(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function Kx(e, t) {
  return t === null || e !== t;
}
function Vx(e, t) {
  const { boot: n } = e, r = A(null), o = A(null);
  D(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const s = je(e.viewStateKey), a = qx({
          savedMode: s == null ? void 0 : s.mode,
          sourceViewOnly: t,
          viewportWidth: nn()
        });
        o.current = a.auto ? a.mode : null, a.mode && a.mode !== e.mode && e.setModeKeepingPage(a.mode);
        return;
      }
      Kx(e.mode, o.current) && (o.current = null, Dt(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const Xx = [];
function Yx(e) {
  const { sessionFiles: t } = e, [n, r] = N({}), o = A({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const s = _((p, k) => {
    r((v) => ({ ...v, [k]: { url: o.current[k], nodes: p } }));
  }, []), a = W(() => {
    const p = n.source;
    if (p && p.url === t.sourceUrl && p.nodes.length) return p.nodes;
    const k = n.translated;
    return k && k.url === t.translatedUrl && k.nodes.length ? k.nodes : Xx;
  }, [n, t.sourceUrl, t.translatedUrl]), i = A({}), [c, l] = N(0), u = _((p, k) => {
    i.current[k] = { url: o.current[k], pdf: p }, l((v) => v + 1);
  }, []), [d, f] = N(null), h = _((p) => f(p), []), w = _(() => f(null), []);
  D(() => f(null), [e.viewStateKey]);
  const g = W(() => {
    const p = (k, v) => {
      const b = i.current[k];
      return b && b.url === v ? b.pdf : null;
    };
    return { source: p("source", t.sourceUrl), translated: p("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: a, onPdfOutline: s, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: h, closeZoom: w, zoomDocuments: g };
}
const ed = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], Ys = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], vR = (e) => {
  var t;
  return ((t = ed.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, kR = (e) => {
  var t;
  return ((t = Ys.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, Jx = gs.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ L(xe, { children: [
    /* @__PURE__ */ m("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), lc = ed.map(({ key: e, label: t }) => ({ value: e, label: t })), uc = Ys.map(({ key: e, label: t }) => ({ value: e, label: t }));
function Gx({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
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
    /* @__PURE__ */ m(J, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": s, "aria-pressed": s, onClick: () => a((c) => !c), children: /* @__PURE__ */ m(gf, { ...ke, "aria-hidden": !0 }) }),
    s ? /* @__PURE__ */ L("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ m(Vr, { label: "纸", value: e, options: Jx, columns: gs.length, onChange: t }),
      /* @__PURE__ */ L("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ m(Vr, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: lc, columns: lc.length, onChange: (c) => o({ window: c }) }),
        /* @__PURE__ */ m(Vr, { label: "灯", value: r ? n.lamp : "", options: uc, columns: uc.length, onChange: (c) => o({ lamp: c }) })
      ] })
    ] }) : null
  ] });
}
function td() {
  const e = Br();
  return W(() => {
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
const Zx = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function Qx({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: s, light: a, onLight: i, paper: c, onPaper: l, shut: u, onShut: d }) {
  const { ink: f, notes: h } = td();
  return f ? /* @__PURE__ */ L("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ m(ru, { ink: f, titles: Zx }),
    t || !h ? null : /* @__PURE__ */ m(J, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => s(!o), children: /* @__PURE__ */ m(Mc, { ...ke, "aria-hidden": !0 }) }),
    /* @__PURE__ */ m(J, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ m(Rc, { ...ke, "aria-hidden": !0 }) }),
    /* @__PURE__ */ m(J, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ m(yf, { ...ke, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ m(J, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ m(bf, { ...ke, "aria-hidden": !0 }) }),
    /* @__PURE__ */ m(Gx, { paper: c, onPaper: l, light: a, lit: n, onLight: i }),
    /* @__PURE__ */ m(J, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ m(wf, { ...ke, "aria-hidden": !0 }) })
  ] }) : null;
}
const eM = 120, dc = 12, tM = [
  ".reader-workspace-start",
  ".reader-workspace-tabs",
  ".reader-side-rail",
  ".reader-book-tray",
  ".reader-bottombar",
  ".reader-bottombar-start",
  ".reader-bottombar-center",
  ".reader-bottombar-end"
].join(", ");
function cr(e, t, n) {
  let r = 0;
  for (let o = 0; o < e.length; o++) {
    const [s, a] = e[o], [i, c] = e[(o + 1) % e.length], l = Math.sign((i - s) * (n - a) - (c - a) * (t - s));
    if (l && r && l !== r) return !1;
    r || (r = l);
  }
  return r !== 0;
}
function nM(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > dc && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > dc) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, s = e.top + (e.bottom - e.top) * r / 8;
    if (cr(t, o, e.top) || cr(t, o, e.bottom) || cr(t, e.left, s) || cr(t, e.right, s)) return !0;
  }
  return !1;
}
function rM(e, t, n) {
  const r = () => e.querySelectorAll(tM);
  let o;
  const s = () => {
    o = void 0;
    const a = n();
    if (!a) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, nM(f, a.book, a.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(s, eM));
    },
    stop: () => {
      clearTimeout(o);
      for (const a of r()) a.removeAttribute("data-over");
    }
  };
}
const oM = 5, po = [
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
], fc = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };
function sM({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: s, sheet: a, onSheet: i, onFrame: c }) {
  const l = A(null), u = A(null), d = a ? "pad" : jr(t);
  D(() => {
    const y = () => {
      var T, E;
      const S = new Map((((T = e.current) == null ? void 0 : T.desk.spots()) ?? []).map((I) => [I.key, I]));
      for (const I of ((E = l.current) == null ? void 0 : E.querySelectorAll("[data-desk]")) ?? []) {
        const P = S.get(I.dataset.desk ?? "");
        if (I.hidden = !P, !P) continue;
        const R = `translate(${(P.x - P.w / 2).toFixed(1)}px, ${(P.y - P.h / 2).toFixed(1)}px) rotate(${P.turn.toFixed(3)}rad)`;
        I.style.transform !== R && Object.assign(I.style, { transform: R, width: `${P.w.toFixed(1)}px`, height: `${P.h.toFixed(1)}px` });
      }
    };
    return y(), c(y);
  }, [c, e, s]), D(() => {
    var y;
    return (y = e.current) == null ? void 0 : y.desk.lay(s);
  }, [e, s]), D(() => {
    var y, S;
    (y = e.current) == null || y.desk.hold(d), (t == null ? void 0 : t.tool) === "pen" && d !== t.color && ((S = e.current) != null && S.desk.on) && t.setColor("danger");
  }, [e, d, t]), D(() => {
    const y = () => {
      var R;
      const T = l.current;
      if (!T) return;
      const [E, I, P] = Uo("var(--bg)", T);
      (R = e.current) == null || R.desk.dress(Object.fromEntries(Ur.map((x) => [x, Uo(`var(--${x})`, T)])), E + I + P < 300);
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
      i(!a);
      return;
    }
    i(!1), t && tu(t, y === "cup" ? null : y);
  }, h = (y) => {
    const S = l.current.getBoundingClientRect();
    return [y.clientX - S.left, y.clientY - S.top];
  }, w = (y) => (S) => {
    var R;
    const T = (R = e.current) == null ? void 0 : R.desk;
    if (S.button > 0 || !T) return;
    S.currentTarget.setPointerCapture(S.pointerId);
    const [E, I] = h(S), P = T.footOf(y);
    u.current = { thing: y, x: E, y: I, dx: P[0] - E, dy: P[1] - I, moved: !1 };
  }, g = (y) => {
    var I, P, R;
    const S = u.current, [T, E] = h(y);
    if (!S || !y.buttons) {
      const x = v(y.currentTarget.dataset.desk ?? "", [T, E]);
      y.currentTarget.title = b(x), (I = e.current) == null || I.desk.hover(x);
      return;
    }
    !S.moved && Math.hypot(T - S.x, E - S.y) < oM || (S.moved = !0, (P = l.current) == null || P.setAttribute("data-dragging", "true"), (R = e.current) == null || R.desk.drag(S.thing, T + S.dx, E + S.dy));
  }, p = () => {
    var y, S, T;
    (y = l.current) == null || y.removeAttribute("data-dragging"), (S = u.current) != null && S.moved && ((T = e.current) == null || T.desk.settle(u.current.thing));
  }, k = (y) => () => {
    const S = u.current;
    u.current = null, S != null && S.moved || f(S ? v(y, [S.x, S.y]) : y);
  }, v = (y, [S, T]) => {
    var E, I;
    return ((E = po.find((P) => P.key === y)) == null ? void 0 : E.thing) === "cup" ? ((I = e.current) == null ? void 0 : I.desk.penAt(S, T)) ?? y : y;
  }, b = (y) => {
    var S;
    return y === "lamp" || y === "shade" ? `${n ? fc[r][1] : fc[r][0]}（按住能挪）` : d && (y === d || y === "cup") ? "放回去（Esc）" : ((S = po.find((T) => T.key === y)) == null ? void 0 : S.title) ?? "";
  };
  return /* @__PURE__ */ m("div", { ref: l, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: po.filter(({ thing: y }) => y === "pad" ? s : t || y === "lamp").map(({ key: y, thing: S, label: T }) => {
    var I;
    const E = S === "lamp";
    return /* @__PURE__ */ m(
      J,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": y,
        "aria-label": y === "lamp" ? (I = Ys.find((P) => P.key === r)) == null ? void 0 : I.label : T || void 0,
        "aria-hidden": T ? void 0 : !0,
        tabIndex: T ? void 0 : -1,
        "aria-pressed": E ? n : y === "cup" ? void 0 : d === y,
        title: b(y),
        onPointerDown: w(S),
        onPointerMove: g,
        onPointerUp: p,
        onPointerCancel: p,
        onPointerLeave: () => {
          var P;
          return (P = e.current) == null ? void 0 : P.desk.hover(null);
        },
        onClick: k(y)
      },
      y
    );
  }) });
}
function aM({ stage: e, onFrame: t }) {
  var u;
  const n = (u = Xe()) == null ? void 0 : u.regions, [r, o] = N(null);
  if (D(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [s, a, i, c] = r.line, l = ju(n, r.page);
  return /* @__PURE__ */ L("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ m("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - s, c - a), transform: `translate(${s}px, ${a}px) rotate(${Math.atan2(s - i, c - a)}rad)` } }),
    /* @__PURE__ */ L("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ m("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      l ? /* @__PURE__ */ m("span", { children: l }) : null
    ] })
  ] });
}
function iM({ stage: e, bookmarks: t, onFrame: n }) {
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
      J,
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
const Ue = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, lr = 0.03, cM = 5e-3, go = { wide: 0.03, high: 0.034 }, nd = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', Js = (e) => !e.source && !e.anchor.selectedText, lM = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function rd(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const uM = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function od(e, t, n = (Ue.wide - 2 * Ue.pad) / Ue.font, r = Ue.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(uM) ?? []) {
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
function sd(e, t, n) {
  const r = (2 * Ue.pad + Math.max(Ue.minLines, t) * Ue.font * Ue.line) / n, o = e ?? { x: 1 - Ue.wide / 2 - 0.02, y: 0.04 };
  return { x: Bn(o.x - Ue.wide / 2, 0, 1 - Ue.wide), y: Bn(o.y, 0, 1 - r), w: Ue.wide, h: r };
}
function ad(e, t, n) {
  const r = go.high / t;
  return { x: n ? 1 - go.wide : 0, y: Bn(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: go.wide, h: r };
}
function dM({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: s = null, moved: a = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (a == null ? void 0 : a.id) === u.id;
    if (u.id === s || (d ? a.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!Js(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: ad(u.anchor.point, n, r), ...f });
      continue;
    }
    const h = od(rd(u.body), o), w = sd(d ? a : u.anchor.point, h.length, n), g = c(u.id), p = g > 0 ? { up: g, box: { ...w, h: Math.max(cM / n, w.h * Math.cos(g * Math.PI / 2)) } } : { box: w, corner: { x: w.x + w.w - lr, y: w.y + w.h - lr / n, w: lr, h: lr / n } };
    l.push({ id: u.id, kind: "sheet", lines: h, ...p, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function fM(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: s }) => {
    const a = r === "tab" || s ? 0.012 : 0;
    return t >= o.x - a && t <= o.x + o.w + a && n >= o.y - a && n <= o.y + o.h + a;
  }) ?? null;
}
function hM({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function mM(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: Bn(e.x, 0, 1), y: Bn(e.y, 0, 1) },
    selectedText: ""
  };
}
let ur;
const dr = /* @__PURE__ */ new Map();
function id(e) {
  const t = dr.get(e);
  if (t !== void 0) return t;
  if (ur ?? (ur = document.createElement("canvas").getContext("2d")), !ur) return [...e].length;
  ur.font = `100px ${nd}`;
  const n = ur.measureText(e).width / 100;
  return dr.size > 5e3 && dr.clear(), dr.set(e, n), n;
}
const hc = 900;
class pM {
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
    for (const [o, s] of this.pages)
      t.includes(o) || (s.slot.remove(), this.pages.delete(o));
    for (const o of t) {
      if (this.pages.has(o)) continue;
      const s = await this.lay(o);
      if (r !== this.serial) return;
      this.pages.set(o, s);
      const a = [...this.pages.values()].find((i) => i.page > o);
      this.host.insertBefore(s.slot, (a == null ? void 0 : a.slot) ?? null), s.slot.style.left = `${o % 2 * (hc + 40)}px`, s.pieces = yM(s.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = hc / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), s = document.createElement("div");
    s.className = "reader-book-flat-page", s.setAttribute(Ae, `${t}`), s.setAttribute(_e, this.pane), s.style.width = `${o.width}px`, s.style.height = `${o.height}px`;
    const a = document.createElement("div");
    a.className = "textLayer", a.style.setProperty("--scale-factor", `${r}`), s.append(a);
    const i = await n.getTextContent();
    return await new An.TextLayer({ textContentSource: i, container: a, viewport: o }).render(), { page: t, slot: s, width: o.width, height: o.height, pieces: [] };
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
    return !!mu(s.slot, o, a + n * s.width, i + r * s.height);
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
    return i ? { node: i.node, offset: bM(i.node, o.slot.getBoundingClientRect().left + s) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [s, a] = gM(o.node.data, o.offset);
    return { start: { node: o.node, offset: s }, end: { node: o.node, offset: a } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function gM(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: s, isWordLike: a } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < s + o.length) return a === !1 && !o.trim() ? [s, s] : [s, s + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function mc(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function yM(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const s = o.parentElement.getBoundingClientRect();
    s.width < 0.5 || n.push({ node: o, left: s.left - t.left, top: s.top - t.top, right: s.right - t.left, bottom: s.bottom - t.top });
  }
  return n;
}
function bM(e, t) {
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
const wM = 420, yo = 3, bo = 9, cd = 5, vM = 16, kM = 28, SM = 34, pc = (e) => e.pointerType === "mouse" ? cd : vM;
class TM {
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
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], pc(t))) {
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
      Qt(), this.doing = { kind: "note", id: a, note: l, flip: !!l.up || hM(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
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
          this.doing = { kind: "select", id: a, page: c.page, from: f, words: !0, mark: !0 }, wo(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: a, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: s, color: s === "highlighter" ? "gold" : n.color, width: jo[s], points: [[c.x, c.y]] } }, this.changed();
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
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), wM)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > yo && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? yo : bo)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "edge") {
      if (this.stage.pointEdge([t.clientX, t.clientY], pc(t), kM) || !this.stage.hitPage(t.clientX, t.clientY)) return;
      this.doing = null, this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    if (n.kind === "stick" || n.kind === "idle" || n.kind === "cover") return;
    if (n.kind === "note") {
      const s = t.pointerType === "mouse" ? yo : bo;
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
        s.points = au(s.points, gc(r.x), gc(r.y)), this.changed();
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
      !r && o <= bo && this.stage.onCover(t.clientX, t.clientY) && this.stage.unshut(), this.dragged = !0;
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
    if (n.pointEdge([t.clientX, t.clientY], cd)) {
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
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, wo(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), s = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!s) return;
    const a = mc(s.start, n.from.start) ? s.start : n.from.start, i = mc(n.from.end, s.end) ? s.end : n.from.end;
    wo(a, i);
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
      const h = l.node.parentElement.getBoundingClientRect(), w = f.slot.getBoundingClientRect(), g = document.createRange();
      g.setStart(l.node, l.offset), g.collapse(!0);
      const p = g.getBoundingClientRect().left || h.right, k = this.stage.pointOf(f.page, (p - w.left) / f.width, ((l === s ? h.top : h.bottom) - w.top) / f.height);
      if (k && Math.hypot(k[0] - t, k[1] - n) < SM) return { page: f.page, from: { start: u, end: u } };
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
    const s = this.text.slotOf(t.page), a = su(n.strokes, t.page, o, t.x, t.y, s ? s.height / s.width : 1.414);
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
const gc = (e) => Math.min(1, Math.max(0, e));
function wo(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function Qt() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const EM = 206, an = 10, ld = 60;
function xM({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: s } = t, { open: a, draft: i, error: c, setError: l } = s;
  D(() => {
    if (!c || a) return;
    const h = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(h);
  }, [c, a, l]);
  const u = a ? s.notes.find((h) => h.id === a.id) ?? null : null, d = (a == null ? void 0 : a.id) === At ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!a || !d) return c ? /* @__PURE__ */ m("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return a.editing ? /* @__PURE__ */ m(RM, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, a.id) : u ? /* @__PURE__ */ m(MM, { ...f, sheet: Js(u), children: /* @__PURE__ */ m($o, { note: u, anchor: d, editing: !1, notes: s, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function ud(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const s = r ? sd(t.point, n, o) : ad(t.point, o, e.onRightHand(t.page)), a = e.pointOf(t.page, s.x, s.y), i = e.pointOf(t.page, s.x + s.w, s.y);
  return a && i ? { x: a[0], y: a[1], w: Math.hypot(i[0] - a[0], i[1] - a[1]) } : null;
}
const Mr = (e, t, n) => Math.max(t, Math.min(e, n));
function MM({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const s = A(null);
  return Ee(() => {
    const a = () => {
      const l = s.current, u = ud(e.current, t, Ue.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const h = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${Mr(h, an, d.clientWidth - l.offsetWidth - an)}px`, l.style.top = `${Mr(u.y, an, d.clientHeight - l.offsetHeight - ld)}px`;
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
function RM({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: s, shown: a }) {
  const { state: i } = o, c = A(null), l = A(null), [u, d] = N((r == null ? void 0 : r.body) ?? ""), f = A(!1), h = A(!1), w = A(r);
  w.current = r;
  const g = A({ text: u, state: i, shown: a });
  g.current = { text: u, state: i, shown: a };
  const p = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: b, state: y } = g.current, S = b.trim();
    try {
      if (!r && S) {
        let { id: T } = await y.create(t, S);
        s.push({ undo: () => y.drop(T), redo: async () => {
          ({ id: T } = await y.create(t, S));
        } });
      } else r && !S ? await y.remove(r.id) : r && S !== r.body && await y.updateBody(r.id, S);
      h.current || y.close();
    } catch {
      f.current = !1;
    }
  }, k = A(p);
  k.current = p;
  const v = A(!1);
  return D(() => {
    a ? v.current = !0 : v.current && k.current();
  }, [a]), D(() => (h.current = !1, () => {
    var b;
    h.current = !0, g.current.text.trim() !== (((b = w.current) == null ? void 0 : b.body) ?? "") && k.current();
  }), []), Ee(() => {
    const b = l.current;
    b && (b.style.height = "0", b.style.height = `${b.scrollHeight}px`);
  }, [u]), Ee(() => {
    const b = od(rd((r == null ? void 0 : r.body) ?? ""), id).length;
    let y = !0;
    const S = () => {
      var C, B, O;
      const I = c.current, P = I == null ? void 0 : I.parentElement, R = ud(e.current, t, b, !0);
      if (!I || !P || (I.style.visibility = R ? "" : "hidden", !R)) return;
      const x = Math.max(R.w, EM);
      if (I.style.width = `${x}px`, I.style.fontSize = `${x / Ue.wide * Ue.font}px`, I.style.left = `${Mr(R.x + (R.w - x) / 2, an, P.clientWidth - x - an)}px`, I.style.top = `${Mr(R.y, an, P.clientHeight - I.offsetHeight - ld)}px`, !y) return;
      y = !1, I.style.setProperty("--from", `${R.w / x}`), (C = l.current) == null || C.focus({ preventScroll: !0 });
      const M = ((B = l.current) == null ? void 0 : B.value.length) ?? 0;
      (O = l.current) == null || O.setSelectionRange(M, M);
    };
    S();
    const T = new ResizeObserver(S);
    c.current && T.observe(c.current);
    const E = n(S);
    return () => {
      T.disconnect(), E();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ L(
    "div",
    {
      ref: c,
      className: "reader-book-sticky",
      style: { fontFamily: nd },
      role: "dialog",
      "aria-label": r ? "便签" : "新便签",
      onPointerDown: (b) => b.stopPropagation(),
      onMouseDown: (b) => {
        b.target === b.currentTarget && b.preventDefault();
      },
      onContextMenu: (b) => b.stopPropagation(),
      onWheel: (b) => b.stopPropagation(),
      children: [
        /* @__PURE__ */ m(
          Hn,
          {
            ref: l,
            rows: Ue.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (b) => d(b.target.value),
            onBlur: (b) => {
              var y;
              (y = c.current) != null && y.contains(b.relatedTarget) || p();
            },
            onKeyDown: (b) => {
              b.key !== "Escape" && !(b.key === "Enter" && (b.metaKey || b.ctrlKey)) || (b.preventDefault(), b.stopPropagation(), p());
            }
          }
        ),
        r ? /* @__PURE__ */ m(J, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (b) => b.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ m(Ir, { ...us, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ m("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const dd = "retainpdf.reader.notes-up.v1", PM = 260;
function IM() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(dd)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function AM(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(dd, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function NM(e) {
  var p, k;
  const t = A(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, s = A(null), [a] = N(IM), i = A(/* @__PURE__ */ new Map()), c = _((v, b) => {
    if ((a.get(v) ?? 0) === b) return;
    cancelAnimationFrame(i.current.get(v) ?? 0);
    const y = a.get(v) ?? 0, S = performance.now(), T = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : PM, E = () => {
      const I = T ? Math.min(1, (performance.now() - S) / T) : 1, P = y + (b - y) * I * I * (3 - 2 * I);
      P > 0 ? a.set(v, P) : a.delete(v), I < 1 ? i.current.set(v, requestAnimationFrame(E)) : (i.current.delete(v), AM([...a.keys()])), t.current.refresh();
    };
    E();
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
    const v = (b) => {
      b.key !== "Escape" || Ln(b.target) || (b.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", v, !0), () => window.removeEventListener("keydown", v, !0);
  }, [r, o]);
  const f = !!((k = e.notes) != null && k.state.open && !e.notes.state.open.editing);
  D(() => {
    var b;
    if (!f) return;
    if (r) {
      (b = t.current.notes) == null || b.state.close();
      return;
    }
    const v = (y) => {
      var S;
      y.key !== "Escape" || y.defaultPrevented || Ln(y.target) || (y.preventDefault(), y.stopImmediatePropagation(), (S = t.current.notes) == null || S.state.close());
    };
    return window.addEventListener("keydown", v, !0), () => window.removeEventListener("keydown", v, !0);
  }, [f, r]);
  const h = _((v, b = () => !1) => {
    var I;
    const { notes: y, stage: S } = t.current, T = (I = S.current) == null ? void 0 : I.aspectOf(v);
    if (!y || !T) return [];
    const { open: E } = y.state;
    return dM({
      notes: y.state.notes,
      page: v,
      aspect: T,
      right: S.current.onRightHand(v),
      measure: id,
      hidden: E != null && E.editing ? E.id : null,
      moved: s.current,
      up: (P) => a.get(P) ?? 0,
      pointed: y.pointed && b(y.pointed.serial) ? y.pointed : null
    });
  }, [a]), w = W(() => ({
    at: (v) => fM(h(v.page), v.x, v.y),
    leave: () => {
      var b, y, S;
      const v = (b = t.current.notes) == null ? void 0 : b.state;
      return v != null && v.open ? (v.open.editing ? (S = (y = document.activeElement) == null ? void 0 : y.blur) == null || S.call(y) : v.close(), !0) : !1;
    },
    open: (v) => {
      var S;
      const b = (S = t.current.notes) == null ? void 0 : S.state, y = b == null ? void 0 : b.notes.find((T) => T.id === v);
      y && b.setOpen({ id: v, editing: Js(y) && !lM(y.body) });
    },
    flip: (v) => c(v, a.get(v) ? 0 : 1),
    stick: (v) => {
      const { notes: b, pane: y, setSheet: S } = t.current;
      S(!1), b == null || b.state.startDraft(mM(v, y, b.versionId));
    },
    drag: (v) => {
      s.current = v, t.current.refresh();
    },
    drop: () => {
      var P, R;
      const v = s.current, { notes: b, history: y } = t.current, S = v && ((P = b == null ? void 0 : b.state.notes.find((x) => x.id === v.id)) == null ? void 0 : P.anchor), T = v && ((R = h(v.page).find((x) => x.id === v.id)) == null ? void 0 : R.box);
      if (s.current = null, !v || !S || !T) {
        t.current.refresh();
        return;
      }
      const E = { ...S, page: v.page, itemId: null, point: { x: T.x + T.w / 2, y: T.y } }, I = (x) => {
        var M;
        return (M = t.current.notes) == null ? void 0 : M.state.move(v.id, x);
      };
      I(E), y.push({ undo: () => I(S), redo: () => I(E) });
    }
  }), [h, c, a]), g = _(() => t.current.notes ? { ...w, sheet: t.current.sheet } : null, [w]);
  return { on: h, forHand: g };
}
const yc = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), bc = 1600;
function vo(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function _M(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, s) => s + 1), r = await Promise.all(n.map(async (o) => {
    const { width: s, height: a } = (await e.getPage(o)).getViewport({ scale: 1 });
    return s / a;
  }));
  return r.sort((o, s) => o - s)[Math.floor(r.length / 2)];
}
function LM({ book: e }) {
  var Te, j;
  const t = ((Te = Or()) == null ? void 0 : Te.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: s, lit: a, sheet: i, setSheet: c, toggleLamp: l, lamp: u, onDesk: d, onLight: f, onPage: h, onZoom: w, page: g, pageTo: p, paper: k, title: v, shut: b, onShut: y } = e, { bookmarks: S } = qr(e.scope), T = A(null), E = A(null), I = A(null), P = A(null), R = td(), x = A({ tools: R, history: s, pane: r });
  x.current = { tools: R, history: s, pane: r };
  const M = A(/* @__PURE__ */ new Set()), C = _((H) => (M.current.add(H), () => {
    M.current.delete(H);
  }), []), B = A({ serial: 0, over: 0 }), O = A(null), F = A(null), V = A(e.page);
  V.current = e.page;
  const K = A(k);
  K.current = k;
  const te = A(v);
  te.current = v;
  const [ee, re] = N("loading"), G = _((H) => (H !== B.current.serial && (B.current = { serial: H, over: performance.now() + bc }, setTimeout(() => he.current(), bc + 20)), performance.now() < B.current.over), []), he = A(() => {
  }), { on: ge, forHand: de } = NM({ notes: R.notes, ink: R.ink, pane: r, history: s, sheet: i, setSheet: c, stage: F, refresh: () => he.current() }), se = _(() => {
    var q;
    const H = F.current, $ = O.current;
    if (!H || !$) return;
    const Y = P.current, ie = E.current, fe = ((q = globalThis.getSelection) == null ? void 0 : q.call(globalThis)) ?? null, ae = !!(ie && (fe != null && fe.rangeCount) && !fe.isCollapsed && ie.contains(fe.getRangeAt(0).startContainer)) ? Hr(fe) : [], oe = Y != null && Y.marking ? "mark" : "pick";
    H.setMarks((Q) => {
      var Me, De;
      const ce = ge(Q, G), ue = x.current.tools.paint(Q, x.current.pane).map((Se) => Se.kind === "highlight" && Se.pointed && !G(Se.pointed) ? { ...Se, pointed: void 0 } : Se);
      ((Me = Y == null ? void 0 : Y.live) == null ? void 0 : Me.page) === Q && ue.push({ kind: "stroke", id: `live-${Y.live.stroke.points.length}`, ...Y.live.stroke });
      const le = (De = ae.find((Se) => Se.page === Q)) == null ? void 0 : De.rects;
      if (!ue.length && !le && !ce.length) return null;
      const we = !!(Y != null && Y.touch && !Y.marking && ae.length === 1), Ne = JSON.stringify([
        ue.map((Se) => Se.kind === "highlight" ? [Se.id, Se.pointed ?? 0, Se.rects.length] : [Se.id, Se.color, Se.points.length]),
        (le == null ? void 0 : le.map((Se) => [Se.x, Se.y, Se.w, Se.h].map((qe) => +qe.toFixed(5)))) ?? null,
        oe,
        we,
        ce
      ]);
      return { paints: ue, notes: ce, selection: le ? { rects: le, tone: oe, ends: we } : null, key: Ne };
    }, (Q) => Ql(`var(--${Q})`, $));
  }, [ge, G]);
  he.current = se, D(() => {
    const H = O.current;
    if (!H || !n || t < 1) return;
    let $ = null, Y = !1;
    re("loading");
    const ie = yc(H.clientWidth), fe = new ResizeObserver(() => {
      Object.assign(ie, yc(H.clientWidth)), $ == null || $.resize();
    }), Z = rM(T.current.parentElement, H, () => $ && {
      book: $.outline(),
      things: $.desk.spots().map(({ x: le, y: we, w: Ne, h: Me }) => ({ left: le - Ne / 2, right: le + Ne / 2, top: we - Me / 2, bottom: we + Me / 2 }))
    }), ae = () => $ == null ? void 0 : $.setBackground(getComputedStyle(H).backgroundColor), oe = new MutationObserver(ae);
    (async () => {
      const [{ BookStage: le }, we] = await Promise.all([import("./book-stage-CkUnNGUn.js"), _M(n, t)]);
      if (Y) return;
      $ = F.current = new le({
        canvas: H,
        pdf: n,
        numPages: t,
        aspect: we,
        room: ie,
        onPage: h,
        onZoom: w,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var Me;
          return (Me = T.current) == null ? void 0 : Me.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const Me of M.current) Me();
          d(!!($ != null && $.desk.on)), $ && f({ lit: $.desk.lit, lamp: $.desk.lamp, window: $.desk.window }), Z.check();
        },
        page: V.current,
        onShut: y,
        paper: K.current,
        title: te.current,
        bookId: e.scope,
        background: getComputedStyle(H).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const Ne = I.current = new pM(E.current, x.current.pane, n);
      P.current = new TM($, Ne, () => ({
        notes: de(),
        ink: x.current.tools.ink,
        marker: x.current.tools.marker,
        words: x.current.tools.words,
        history: x.current.history,
        pane: x.current.pane
      }), se), o.current = {
        goToPage: (Me) => $ == null ? void 0 : $.goToPage(Me),
        turn: (Me) => $ == null ? void 0 : $.turn(Me),
        zoomBy: (Me) => $ == null ? void 0 : $.zoomBy(Me),
        zoomReset: () => $ == null ? void 0 : $.zoomReset(),
        toggleLamp: () => $ == null ? void 0 : $.desk.toggleLamp(),
        setLight: (Me) => $ == null ? void 0 : $.desk.setLight(Me),
        toggleShut: () => ($ == null ? void 0 : $.phase) === "shut" || ($ == null ? void 0 : $.phase) === "closing" ? $.unshut() : $ == null ? void 0 : $.shut()
      }, $.reportAgain(), se(), fe.observe(H), oe.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), re("ready");
    })().catch((le) => {
      Y || (console.warn("[reader] 书本没打开：", le), re("failed"));
    });
    const q = (le) => {
      le.preventDefault();
      const { deltaX: we, deltaY: Ne, deltaMode: Me, ctrlKey: De, metaKey: Se } = le;
      $ == null || $.wheel({ ...vo(le, H), deltaX: we, deltaY: Ne, deltaMode: Me, ctrlKey: De, metaKey: Se });
    }, Q = (le) => {
      var Ne;
      if (le.defaultPrevented || le.metaKey || le.ctrlKey || le.altKey || le.shiftKey || le.key !== "ArrowLeft" && le.key !== "ArrowRight") return;
      const we = le.target;
      (Ne = we == null ? void 0 : we.closest) != null && Ne.call(we, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || Ln(we) || (le.preventDefault(), $ == null || $.turn(le.key === "ArrowRight" ? 1 : -1));
    }, ce = T.current;
    ce == null || ce.addEventListener("wheel", q, { passive: !1 });
    const ue = ce ? Ml(ce, () => {
      if (!($ != null && $.zoomed) || $.pointers.size) return null;
      const le = $.takeHold();
      return { move: (we, Ne) => $ == null ? void 0 : $.carry(le, we, Ne), cursor: $.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", Q), () => {
      var le, we;
      Y = !0, fe.disconnect(), oe.disconnect(), Z.stop(), ce == null || ce.removeEventListener("wheel", q), ue == null || ue(), window.removeEventListener("keydown", Q), o.current = null, y(!1), (le = P.current) == null || le.drop(), P.current = null, (we = I.current) == null || we.clear(), I.current = null, F.current = null, $ == null || $.dispose();
    };
  }, [n, t, o, d, f, h, y, w, se, de, e.scope]), D(() => {
    var H;
    ee === "ready" && ((H = F.current) == null || H.setPaper(k));
  }, [ee, k]), D(() => {
    var H;
    ee === "ready" && ((H = F.current) == null || H.setTitle(v));
  }, [ee, v]);
  const Re = (j = R.ink) == null ? void 0 : j.setTool;
  D(() => {
    var H, $, Y;
    b && ((H = P.current) == null || H.drop(), Re == null || Re(null), c(!1), I.current && ((Y = ($ = globalThis.getSelection) == null ? void 0 : $.call(globalThis)) == null || Y.removeAllRanges()));
  }, [b, Re, c]), D(() => {
    var H;
    ee === "ready" && ((H = I.current) == null || H.show(g === p ? [g] : [g, p]).catch(() => {
    }));
  }, [ee, g, p, n]), D(se, [se, R, ee]), D(() => {
    let H = 0;
    const $ = () => {
      cancelAnimationFrame(H), H = requestAnimationFrame(se);
    };
    return document.addEventListener("selectionchange", $), () => {
      cancelAnimationFrame(H), document.removeEventListener("selectionchange", $);
    };
  }, [se]), D(() => {
    const H = T.current;
    if (H)
      return Ev(H, {
        flatten: ($, Y) => {
          var q, Q;
          const ie = O.current, fe = ie == null ? void 0 : ie.getBoundingClientRect(), Z = fe && ((q = F.current) == null ? void 0 : q.spotAt($ - fe.left, Y - fe.top)), ae = Z && ((Q = I.current) == null ? void 0 : Q.slotOf(Z.page));
          if (!ae) return null;
          const oe = ae.slot.getBoundingClientRect();
          return { target: ae.slot, clientX: oe.left + Z.x * oe.width, clientY: oe.top + Z.y * oe.height };
        },
        project: ($) => {
          var q, Q, ce;
          const Y = [...((q = E.current) == null ? void 0 : q.children) ?? []].find((ue) => {
            const le = ue.getBoundingClientRect();
            return $.left < le.right && $.right > le.left;
          }), ie = Y && hn(Y), fe = (Q = O.current) == null ? void 0 : Q.getBoundingClientRect();
          if (!ie || !fe) return null;
          const Z = [];
          for (const ue of [$.left, $.right])
            for (const le of [$.top, $.bottom]) {
              const we = (ce = F.current) == null ? void 0 : ce.pointOf(ie.page, (ue - ie.left) / ie.width, (le - ie.top) / ie.height);
              if (!we) return null;
              Z.push(we);
            }
          const ae = Z.map((ue) => ue[0] + fe.left), oe = Z.map((ue) => ue[1] + fe.top);
          return { left: Math.min(...ae), right: Math.max(...ae), top: Math.min(...oe), bottom: Math.max(...oe) };
        }
      });
  }, []), D(() => {
    const H = O.current, $ = (Y) => {
      var ie;
      (ie = P.current) != null && ie.dragged && Y.stopPropagation();
    };
    return H == null || H.addEventListener("click", $), () => H == null ? void 0 : H.removeEventListener("click", $);
  }, [n]);
  const ye = (H) => ($) => {
    var ce;
    const Y = P.current;
    if (!Y || $.button > 0) return;
    if (H === "down" && $.currentTarget.setPointerCapture($.pointerId), $.pointerType === "touch") {
      const { clientX: ue, clientY: le } = vo($, $.currentTarget);
      (ce = F.current) == null || ce.desk.point(H === "up" ? null : [ue, le]);
    }
    const { pointerId: ie, pointerType: fe, buttons: Z, width: ae, height: oe, timeStamp: q, type: Q } = $;
    Y[H]({ pointerId: ie, pointerType: fe, buttons: Z, width: ae, height: oe, timeStamp: q, type: Q, ...vo($, $.currentTarget) });
  };
  return /* @__PURE__ */ L("div", { ref: T, className: "reader-book", "data-reader-book": ee, onPointerMoveCapture: (H) => {
    var Y, ie;
    const $ = H.pointerType === "touch" ? null : (Y = O.current) == null ? void 0 : Y.getBoundingClientRect();
    $ && ((ie = F.current) == null || ie.desk.point([H.clientX - $.left, H.clientY - $.top]));
  }, onPointerLeave: () => {
    var H, $;
    !((H = R.ink) != null && H.tool) && !i && (($ = F.current) == null || $.desk.point(null));
  }, children: [
    /* @__PURE__ */ m(
      "canvas",
      {
        ref: O,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": b ? `书本，合着，读到第 ${e.page} 页` : `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: ye("down"),
        onMouseDown: (H) => {
          var $;
          ($ = P.current) != null && $.dragged && H.preventDefault();
        },
        onPointerMove: ye("move"),
        onPointerUp: ye("up"),
        onPointerCancel: ye("up"),
        onPointerLeave: () => {
          var H;
          return (H = P.current) == null ? void 0 : H.leave();
        }
      },
      fr(n)
    ),
    ee === "ready" ? /* @__PURE__ */ m(iM, { stage: F, bookmarks: S, onFrame: C }, `flags-${fr(n)}`) : null,
    ee === "ready" ? /* @__PURE__ */ m(sM, { stage: F, ink: R.ink, lit: a, lamp: u, onLamp: l, pad: !!R.notes, sheet: i, onSheet: c, onFrame: C }, `desk-${fr(n)}`) : null,
    ee === "ready" ? /* @__PURE__ */ m(aM, { stage: F, onFrame: C }, `edge-${fr(n)}`) : null,
    ee === "ready" && R.notes ? /* @__PURE__ */ m(xM, { stage: F, notes: R.notes, history: s, pages: [g, p], onFrame: C }) : null,
    /* @__PURE__ */ m("div", { ref: E, className: "reader-book-flat" }),
    ee === "ready" ? null : /* @__PURE__ */ m("p", { className: "reader-book-note", role: "status", children: ee === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const ko = /* @__PURE__ */ new WeakMap();
let $M = 1;
function fr(e) {
  return e ? (ko.has(e) || ko.set(e, $M++), ko.get(e)) : 0;
}
function CM(e, t = "", n = "") {
  const [r, o] = N({ documentId: "", title: "" });
  D(() => {
    var i, c;
    if (!e || !t) return;
    let a = !1;
    return Promise.resolve((c = (i = Ve()).fetchDocument) == null ? void 0 : c.call(i, t)).then((l) => {
      a || o({ documentId: t, title: `${(l == null ? void 0 : l.title) || ""}`.trim() });
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]);
  const s = r.documentId === t ? r.title : "";
  return (Uc(s) ? n : s).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function OM(e, t) {
  const n = A([]), r = A([]), o = A(Promise.resolve()), [, s] = N(0), a = _(() => s((h) => h + 1), []);
  D(() => {
    n.current = [], r.current = [], a();
  }, [t, a]);
  const i = _((h) => {
    n.current = [...n.current.slice(-49), h], r.current = [], a();
  }, [a]), c = _((h, w, g) => {
    const p = h.current.pop();
    p && (w.current.push(p), o.current = o.current.then(() => p[g]()).catch(() => {
    }), a());
  }, [a]), l = _(() => c(n, r, "undo"), [c]), u = _(() => c(r, n, "redo"), [c]);
  D(() => {
    if (!e) return;
    const h = (w) => {
      !(w.metaKey || w.ctrlKey) || w.altKey || w.key.toLowerCase() !== "z" || w.target instanceof Element && w.target.closest("input, textarea, select, [contenteditable='true']") || Ln(w.target) || !(w.shiftKey ? r : n).current.length || (w.preventDefault(), w.stopImmediatePropagation(), w.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", h, !0), () => window.removeEventListener("keydown", h, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return W(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const DM = 350, BM = 300, FM = 1200;
function zM({ documentId: e, jobTitle: t, persistenceKey: n, available: r, pane: o, documents: s, loadTranslatedPdf: a, currentPage: i, goToPage: c, handle: l }) {
  const [u, d] = N(() => {
    var $;
    return (($ = je(n)) == null ? void 0 : $.book) === !0;
  });
  D(() => {
    var $;
    return d((($ = je(n)) == null ? void 0 : $.book) === !0);
  }, [n]);
  const f = u && r, h = CM(f, e, t), [w, g] = N(() => {
    var $;
    return (($ = je(n)) == null ? void 0 : $.bookPaper) ?? ka;
  });
  D(() => {
    var $;
    return g((($ = je(n)) == null ? void 0 : $.bookPaper) ?? ka);
  }, [n]);
  const p = _(($) => {
    Dt(n, { bookPaper: $ }), g($);
  }, [n]), [k, v] = N(i), b = A(k);
  b.current = k;
  const [y, S] = N(i), [T, E] = N(1), [I, P] = N(!1), [R, x] = N(!1), [M, C] = N("desk"), [B, O] = N("day"), [F, V] = N(!1);
  D(() => V(!1), [f, o, n]);
  const [K, te] = N(!1), ee = _(() => {
    var $;
    return ($ = l.current) == null ? void 0 : $.toggleShut();
  }, [l]), re = _(() => {
    var $;
    return ($ = l.current) == null ? void 0 : $.toggleLamp();
  }, [l]), G = _(($) => {
    var Y;
    return (Y = l.current) == null ? void 0 : Y.setLight($);
  }, [l]), he = _(($) => {
    x($.lit), C($.lamp), O($.window);
  }, []), ge = OM(f, `${n}:${o}`), de = A({ page: i, goToPage: c, syncedAt: -1 / 0 });
  de.current.page = i, de.current.goToPage = c;
  const se = A(void 0), Re = _(($) => {
    $ ? (v(de.current.page), E(1)) : se.current && (clearTimeout(se.current), se.current = void 0, v((Y) => (queueMicrotask(() => de.current.goToPage(Y)), Y))), Dt(n, { book: $ }), d($);
  }, [n]), ye = _(() => Re(!u), [Re, u]), be = _(($, Y) => {
    v($), S(Y);
    const ie = kn($, "cover") === kn(b.current, "cover");
    b.current = $, !ie && (clearTimeout(se.current), se.current = setTimeout(() => {
      se.current = void 0, kn($, "cover") !== kn(de.current.page, "cover") && (de.current.syncedAt = performance.now(), de.current.goToPage($));
    }, DM));
  }, []);
  D(() => () => clearTimeout(se.current), []), D(() => {
    if (!f) return;
    l.current || v(i);
    const $ = setTimeout(() => {
      var Y;
      se.current || performance.now() - de.current.syncedAt < FM || (Y = l.current) == null || Y.goToPage(i);
    }, BM);
    return () => clearTimeout($);
  }, [i, f, l]);
  const Te = s[o], [j, H] = N(null);
  return D(() => {
    if (H(null), !f || Te || o !== "translated") return;
    let $ = !1;
    return a().then((Y) => {
      $ || H(Y);
    }), () => {
      $ = !0;
    };
  }, [f, Te, o, a]), W(
    () => ({ on: f, title: h, pane: o, pdf: Te ?? j, page: k, pageTo: Math.max(k, y), zoom: T, desk: I, lit: R, sheet: F, setSheet: V, shut: K, onShut: te, toggleShut: ee, scope: n, paper: w, setPaper: p, history: ge, handle: l, setOn: Re, toggle: ye, toggleLamp: re, onPage: be, onZoom: E, onDesk: P, lamp: M, window: B, setLight: G, onLight: he }),
    [f, h, o, Te, j, k, y, T, I, R, F, K, ee, n, w, p, ge, l, Re, ye, re, be, M, B, G, he]
  );
}
const HM = ["ask"], UM = ["ink"], jM = { crop: "截图：书本里还不能用" };
function WM() {
  const e = lp(), { boot: t, panes: n, session: r } = e, o = Fx({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: s } = o, a = jx(o), i = A(null), c = _((ve, Be, xt = "跳转") => {
    var ra;
    s(xt), (ra = i.current) == null || ra.goToPage(ve), e.goToPage(ve, Be);
  }, [s, e.goToPage]), l = _((ve, Be, xt = "跳转") => {
    s(xt), e.jumpToAnchor({ block_id: ve }, Be);
  }, [s, e.jumpToAnchor]), u = _((ve) => c(ve, void 0, "目录"), [c]), d = _((ve) => l(ve, void 0, "目录"), [l]), f = _((ve) => c(ve, void 0, "页码"), [c]), h = sE(e.viewStateKey), w = h.panel, g = h.setPanel, p = w !== null, k = hx(), { reserveRight: v } = k, b = p || v > 0, y = w ? TS(w) : 0, S = p ? y : v, T = _x(e, s), { finder: E, findTerm: I } = T, P = !!E && T.pinned, [R, x] = N(!1), M = R && T.pinned, [C, B] = N(!1), O = _(() => {
    R ? x(!1) : B((ve) => !ve);
  }, [R]), F = _((ve) => {
    x(ve), B(!1);
  }, []), V = _(() => {
    g(null);
  }, []);
  mx(v, w, V);
  const { liveTranslationVisible: K, setLiveTranslationVisible: te, paneComposition: ee, liveToggles: re, sourceViewOnly: G, visiblePdfMode: he } = WE(
    e,
    p,
    UE(e.shell.shellWidth, b || P || M)
  );
  Vx(e, G);
  const ge = w || (e.mode === "compare" ? "compare" : "reading"), { docDark: de, toggleDocDark: se } = _E(), { latestLivePage: Re, jumpToLatestLivePage: ye, offerCompletion: be, setCompletionDismissedKey: Te, sourcePaneAction: j } = qE(e, {
    liveTranslationVisible: K,
    setLiveTranslationVisible: te,
    liveToggles: re,
    sourceViewOnly: G,
    visiblePdfMode: he
  }), H = _((ve) => {
    const Be = jE(ve, e.liveTranslationAvailable);
    Be !== null && te(Be), e.setModeKeepingPage(ve);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), $ = _((ve) => {
    g(ve);
  }, []), [Y] = N(lE), ie = _((ve) => e.jumpToAnchor({ block_id: ve }), [e.jumpToAnchor]), fe = _((ve) => l(ve, void 0, "待改"), [l]), Z = xE(e.sourceOnly ? "" : r.jobId, e.currentPage, fe), [ae, oe] = N(null), q = l, { bookmarks: Q, onPdfOutline: ce, onPdfDocument: ue, zoomItem: le, setZoomItem: we, zoomBlock: Ne, closeZoom: Me, zoomDocuments: De } = Yx(e), { blockEdit: Se, editBlock: qe, revisedBlocks: ot } = kx(e, he, Y), [pt, lt] = N(null), Je = _(() => lt(null), []), tt = bv({ documentId: r.documentId, jobId: r.jobId }), [Ge, st] = N(!1), ze = Ge ? null : r.translatedLayout, gt = e.sessionFiles.translatedUrl, X = A(null), z = _(() => {
    var ve;
    if (!gt) return Promise.resolve(null);
    if (((ve = X.current) == null ? void 0 : ve.url) !== gt) {
      const Be = Hc(gt).catch((xt) => (console.warn("[reader] 译文 PDF 没读到：", xt), X.current = null, null));
      X.current = { url: gt, promise: Be };
    }
    return X.current.promise;
  }, [gt]), U = zM({
    documentId: r.documentId,
    jobTitle: r.title || "",
    persistenceKey: e.viewStateKey,
    available: he !== "compare" && e.showHud,
    pane: he === "translated" ? "translated" : "source",
    documents: De,
    loadTranslatedPdf: z,
    currentPage: e.currentPage,
    goToPage: e.goToPage,
    handle: i
  }), ne = _(() => {
    U.on && U.setOn(!1), (!U.on || e.spread === "off") && e.toggleSpread();
  }, [U, e.spread, e.toggleSpread]);
  pp({
    toggleDocDark: U.on ? void 0 : se,
    mode: he,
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
  const me = W(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: Ge,
      setUsePdf: st,
      layout: ze,
      loadPdf: z
    }),
    [r.translatedLayout, Ge, ze, z]
  ), {
    readerApi: Pe,
    contributionStore: pe,
    contributions: Le,
    pageLayers: Fe,
    compareVersion: Gs,
    textMarks: Zs,
    menuSections: Qs,
    pointerTakenId: ea
  } = px(e, k, {
    translationVersions: tt,
    bookmarks: Q,
    regionHover: Y,
    assistantPanel: w,
    closeAssistant: V,
    openAssistant: $,
    visiblePdfMode: he,
    changeWorkspace: H,
    jumpToBlockIn: q,
    zoomDocuments: De,
    editBlock: Se.available && !Se.blockedReason ? qe : null,
    translatedPane: me,
    panelHost: ae,
    goToPage: c
  }), ta = !!ea, [fd, hd] = N([]), md = W(() => ({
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
    jumpToBlock: ie,
    revisedBlocks: ot,
    onPdfOutline: ce,
    onPdfDocument: ue,
    zoomBlock: Ne,
    textMarks: Zs,
    pageLayers: Fe,
    editBlock: Se.available ? qe : void 0,
    blockEdit: Se,
    editShowsSource: he !== "compare",
    findTerm: E === "search" ? I : "",
    compareVersion: Gs,
    translatedLayout: ze,
    pointerTaken: ta,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: G,
    download: e.download,
    goToPage: f,
    assistant: { select: $, close: V },
    docDark: de,
    toggleDocDark: se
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
    ie,
    ot,
    ce,
    ue,
    Ne,
    Zs,
    Fe,
    Se,
    qe,
    he,
    E,
    I,
    Gs,
    ze,
    ta,
    e.sourceOnly,
    G,
    e.download,
    f,
    $,
    V,
    de,
    se
  ]), na = W(() => ({
    currentPage: U.on ? U.page : e.currentPage,
    numPages: n.hudNumPages
  }), [U.on, U.page, e.currentPage, n.hudNumPages]), pd = [
    Vc,
    `is-workspace-${ge}`,
    p ? "is-assistant-open" : "",
    E ? "is-finder-open" : "",
    P ? "is-sidebar-pinned" : "",
    M ? "is-toc-docked" : "",
    ee.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" "), gd = Tx({ documentId: r.documentId, jobId: r.jobId, versions: tt, page: na.currentPage });
  return /* @__PURE__ */ m(ab, { api: Pe, store: pe, children: /* @__PURE__ */ m(oy, { value: md, hud: na, children: /* @__PURE__ */ L(
    "div",
    {
      className: pd,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": ge,
      "data-pointer-taken": ea || void 0,
      onContextMenu: (ve) => {
        const Be = RE(ve);
        if (!Be) return;
        const xt = [
          ...Lv(),
          ...Va(Le, { ...zr(ve), page: Be.page })
        ];
        !xt.length && !Qs.length || (ve.preventDefault(), hd(xt), lt(Be));
      },
      children: [
        /* @__PURE__ */ L("div", { className: "reader-workspace", children: [
          M ? /* @__PURE__ */ m(Zi, { bookmarks: Q, onJumpPage: u, onJumpBlock: d, pinned: !0, docked: !0, onPinChange: F }) : null,
          /* @__PURE__ */ m(BE, { state: T, bookmarkScope: e.viewStateKey, issues: Z, journal: o, outline: Q }),
          /* @__PURE__ */ L("div", { className: "reader-stage", children: [
            /* @__PURE__ */ m(
              Jy,
              {
                mode: he,
                documentReady: !!r.jobId,
                sourceViewOnly: G,
                onModeChange: H,
                compareExtra: /* @__PURE__ */ m(pr, { place: "compare" }),
                study: gd,
                liveTranslation: re.topBarPill ? {
                  visible: K,
                  state: e.liveTranslation,
                  onToggle: () => te((ve) => !ve),
                  latestPage: K ? Re : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: ye
                } : null,
                completion: be ? {
                  onOpenCompare: () => {
                    Te(e.viewStateKey), H("compare");
                  }
                } : null,
                start: /* @__PURE__ */ m(Sp, { onBeforeClose: r.prepareClose })
              }
            ),
            M ? null : /* @__PURE__ */ m(Zi, { bookmarks: Q, onJumpPage: u, onJumpBlock: d, pinned: R, onPinChange: F, called: C, onCalledChange: B, tucked: U.on }),
            /* @__PURE__ */ m(wE, { active: w, margins: he !== "compare" && !U.on }),
            /* @__PURE__ */ m(Fv, { menuItemsAt: (ve) => Va(Le, ve) }),
            /* @__PURE__ */ m(
              By,
              {
                paneComposition: ee,
                markdownSplit: p,
                assistantSplit: b,
                fixedPanelWidth: y,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: j
              }
            ),
            U.on ? /* @__PURE__ */ m(LM, { book: U }) : null,
            /* @__PURE__ */ m(hT, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ m(
              oE,
              {
                mode: he,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ m(dE, { open: E, onToggle: T.toggleSidebar, issueCount: Z.issues.length }),
                leftSlot: /* @__PURE__ */ m(IE, { edit: Se }),
                askSlot: /* @__PURE__ */ m(pr, { place: "side", only: HM }),
                toolsSlot: /* @__PURE__ */ m(pr, { place: "bottom", without: U.on ? UM : void 0, off: U.on ? jM : void 0 }),
                toc: { open: R || C, bookmarks: Q, onToggle: O },
                spread: { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: he !== "compare", onToggle: ne },
                book: {
                  on: U.on,
                  available: he !== "compare",
                  zoom: U.zoom,
                  pageTo: U.pageTo,
                  shut: U.shut,
                  tray: /* @__PURE__ */ m(Qx, { history: U.history, desk: U.desk, lit: U.lit, onLamp: U.toggleLamp, sheet: U.sheet, onSheet: U.setSheet, light: { lamp: U.lamp, window: U.window }, onLight: U.setLight, paper: U.paper, onPaper: U.setPaper, shut: U.shut, onShut: U.toggleShut }),
                  onTurn: (ve) => {
                    var Be;
                    return (Be = i.current) == null ? void 0 : Be.turn(ve);
                  },
                  onToggle: U.toggle,
                  onZoom: (ve) => {
                    var Be;
                    return (Be = i.current) == null ? void 0 : Be.zoomBy(ve);
                  },
                  onZoomReset: () => {
                    var ve;
                    return (ve = i.current) == null ? void 0 : ve.zoomReset();
                  }
                }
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
                /* @__PURE__ */ m(xS, { active: w }),
                /* @__PURE__ */ m("div", { className: "reader-dock-body", ref: oe })
              ]
            }
          )
        ] }),
        p && !y ? /* @__PURE__ */ m(dT, {}) : null,
        /* @__PURE__ */ m(
          FE,
          {
            session: r,
            zoomDocuments: De,
            translatedLayout: ze,
            zoomItem: le,
            setZoomItem: we,
            closeZoom: Me,
            visiblePdfMode: he
          }
        ),
        /* @__PURE__ */ m(PE, { menu: pt, onClose: Je, actions: fd, sections: Qs }),
        /* @__PURE__ */ m(Gb, { extensions: Wr }),
        /* @__PURE__ */ m(cE, {}),
        /* @__PURE__ */ m(Wx, { page: a.peekingFrom })
      ]
    }
  ) }) });
}
function SR() {
  return /* @__PURE__ */ m(WM, {});
}
export {
  iv as A,
  uR as B,
  cR as C,
  Xe as D,
  Na as E,
  kR as F,
  vR as G,
  Ue as H,
  jo as I,
  nd as J,
  xs as N,
  hR as P,
  x0 as Q,
  SR as R,
  WM as a,
  lu as b,
  Ek as c,
  _s as d,
  yR as e,
  fu as f,
  Si as g,
  Ub as h,
  $r as i,
  Hb as j,
  qn as k,
  dR as l,
  fR as m,
  mR as n,
  pR as o,
  wR as p,
  gR as q,
  B0 as r,
  bR as s,
  lR as t,
  Ye as u,
  Ow as v,
  jl as w,
  da as x,
  fb as y,
  mb as z
};
//# sourceMappingURL=ReaderApp-Bq3fZibj.js.map

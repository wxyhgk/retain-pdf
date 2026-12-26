var af = Object.defineProperty;
var Ia = (e) => {
  throw TypeError(e);
};
var lf = (e, t, n) => t in e ? af(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var ut = (e, t, n) => lf(e, typeof t != "symbol" ? t + "" : t, n), Na = (e, t, n) => t.has(e) || Ia("Cannot " + n);
var yn = (e, t, n) => (Na(e, t, "read from private field"), n ? n.call(e) : t.get(e)), Aa = (e, t, n) => t.has(e) ? Ia("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), _a = (e, t, n, r) => (Na(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as $, jsx as h, Fragment as Ne } from "react/jsx-runtime";
import { useState as I, useEffect as D, useMemo as j, useCallback as L, useRef as N, useLayoutEffect as Ie, memo as dn, createContext as qt, useContext as kt, Fragment as Dr, forwardRef as cf, useImperativeHandle as Rs, useSyncExternalStore as Kt, Component as uf, Suspense as Vn, lazy as fn, useId as Yl } from "react";
import { pdfjs as Dn, Page as df, Document as ff } from "react-pdf";
import { requireAdapter as hn, getReaderAdapters as st } from "./adapters.js";
import { resolveReaderDownloadName as hf, resolveReaderDownloadUrls as mf, READER_PROGRESS_COPY as gt, trimString as Mr, READER_DOWNLOAD_ACTIONS as pf, disabledReason as gf } from "./runtime/state.js";
import { r as yf, b as bf } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as Do, isFinishedJobStatus as Bn } from "@retainpdf/domain/job";
import { n as Jl, d as wf, f as so, k as La, b as vf, c as kf, j as je, p as rt, g as Ps, l as nt, i as Br, e as Gl, r as Sf } from "./reader-regions-H_s1GroA.js";
import { fetchDocumentReading as Tf } from "@retainpdf/api/documents";
import { isReaderTransportError as Ef, createReaderTransportError as Mf, versionBeforeStudy as xf, rememberBeforeStudy as Rf } from "./contracts.js";
import { toast as Bo, Toaster as Pf } from "sonner";
import { BackIcon as Zl, BAR_ICON as ke, UpIcon as If, ITEM_ICON as Re, DownIcon as Nf, HistoryIcon as Af, DoneIcon as xr, LoadingIcon as _f, CloseIcon as Tt, SourceIcon as Ql, CompareIcon as ec, TranslatedIcon as tc, StudyIcon as Fo, LiveIcon as Lf, ArrowDownIcon as $f, FinishedIcon as Cf, MoreIcon as nc, StickyIcon as rc, AskIcon as Is, ImportantOnIcon as Yn, ImportantIcon as Fr, DeleteIcon as zr, EditIcon as Of, AnnotateIcon as Jn, AttachPageIcon as Df, CropIcon as Bf, VersionsIcon as Ff, CopyIcon as Ns, HighlightIcon as zf, HtmlPageIcon as Hf, UndoIcon as oc, InkIcon as $a, MarkdownIcon as Uf, QuizIcon as jf, PinnedIcon as Hr, PinIcon as sc, SearchIcon as ac, SMALL_ICON as Ur, CaretIcon as zo, CARET_ICON as Rr, CaretRightIcon as Wf, PrevIcon as As, NextIcon as ic, ZoomOutIcon as lc, PlusIcon as cc, BoardIcon as uc, PlayIcon as qf, TraceIcon as Kf, HelpIcon as dc, BookmarkedIcon as Xf, BookmarkIcon as Vf, SpreadIcon as Yf, BookIcon as Jf, DocDarkIcon as Gf, StackIcon as Zf, RedoIcon as Qf, LampIcon as eh, ClosedBookIcon as th } from "@retainpdf/icons";
import { Button as G, Textarea as Gn, IconButton as Ct, Input as Zn, SegmentedControl as ao } from "@retainpdf/ui";
import { e as fc, m as nh, a as hc, c as rh } from "./markdown-math-B8jhIfTG.js";
import { createPortal as mn, flushSync as oh } from "react-dom";
import { recordsOf as sh, buildMaterial as ah, createIndexedDbStore as ih } from "@retainpdf/quiz";
const lh = (...e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, ch = "", uh = Object.freeze({
  progress: "retainpdf-reader-progress"
}), _s = (e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, LP = (...e) => {
  var n;
  return (((n = st()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, $P = () => {
  var e, t;
  return ((t = (e = st()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, yt = () => hn("defaultReaderDataPort"), Ca = () => hn("defaultReaderPageConfigPort"), Oa = {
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
}, mc = {
  messageTargetOrigin: () => Ca().messageTargetOrigin(),
  readerJobId: () => Ca().readerJobId()
}, pc = () => {
  var e;
  return ((e = st()) == null ? void 0 : e.liveTranslation) ?? null;
}, cn = () => {
  var t;
  const e = st();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, et = () => {
  const e = st();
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
}, dh = (...e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, fh = () => {
  var e, t;
  return ((t = (e = st()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, hh = (...e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, mh = (...e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? hf(...e);
}, ph = (...e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? mf(...e);
}, gh = (...e) => hn("downloadProtectedResource")(...e), yh = (...e) => hn("failDownloadToast")(...e), CP = (e, t) => hn("resolveMarkdownAssetUrl")(e, t), Da = "/api/v1", gc = 2 * 1024 * 1024, bh = [500, 2e3];
function yc(e, { onFailure: t, retryDelays: n = bh } = {}) {
  const r = new Dn.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
  let s = !1, a = !1;
  const i = async (l, c) => {
    for (let u = 0; ; u += 1) {
      let d;
      try {
        d = await e.fetchRange(l, c);
      } catch (f) {
        if (s) return;
        if (u < n.length) {
          if (await new Promise((p) => setTimeout(p, n[u])), s) return;
          continue;
        }
        o.set(l, c), a || (a = !0, t == null || t(f instanceof Error ? f : new Error(String(f))));
        return;
      }
      s || r.onDataRange(l, d);
      return;
    }
  };
  return r.requestDataRange = (l, c) => void i(l, c), r.retry = () => {
    const l = [...o];
    o.clear(), a = !1;
    for (const [c, u] of l) i(c, u);
  }, r.abort = () => {
    s = !0, o.clear();
  }, r;
}
let Ba = !1;
function bc() {
  if (Ba)
    return;
  const e = cn().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Dn.GlobalWorkerOptions.workerSrc = e, Ba = !0);
}
const wh = 48 * 1024 * 1024;
function vh(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const kh = 2, ot = /* @__PURE__ */ new Map();
function Ho(e, t) {
  ot.delete(e), ot.set(e, t);
}
function Fa(e) {
  if (ot.size < kh) return;
  const t = ot.keys().next().value;
  t && ot.delete(t);
}
async function Sh(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function Ls(e, t = cn().fetchProtected, n = {}) {
  var u, d, f, p, S, y, m, b, v;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (ot.has(r)) {
    const w = ot.get(r);
    return Ho(r, w), w;
  }
  const o = new AbortController(), s = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", s, { once: !0 });
  let a;
  try {
    a = await t(r, { signal: o.signal });
  } finally {
    (S = (p = n.signal) == null ? void 0 : p.removeEventListener) == null || S.call(p, "abort", s);
  }
  if (!a.ok) {
    const w = new Error(`读取 PDF 失败 (${a.status})`);
    w.status = a.status;
    const g = await Sh(a);
    throw g && (w.reason = g), w;
  }
  const i = Th(r, a, t);
  if (i) {
    o.abort();
    const w = { ranged: i };
    return Fa(), ot.set(r, w), w;
  }
  (m = (y = n.signal) == null ? void 0 : y.addEventListener) == null || m.call(y, "abort", s, { once: !0 });
  let l;
  try {
    l = await a.arrayBuffer();
  } finally {
    (v = (b = n.signal) == null ? void 0 : b.removeEventListener) == null || v.call(b, "abort", s);
  }
  const c = { data: new Uint8Array(l) };
  return ot.has(r) ? Ho(r, c) : (Fa(), ot.set(r, c)), c;
}
function Th(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), s = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), a = `${r.get("content-encoding") || ""}`.trim();
  return !s || a || !Number.isFinite(o) || o < wh ? null : {
    url: e,
    length: o,
    async fetchRange(i, l) {
      const c = await n(e, { headers: { Range: `bytes=${i}-${l - 1}` } });
      if (c.status !== 206) throw new Error(`读取 PDF 片段失败 (${c.status})`);
      return new Uint8Array(await c.arrayBuffer());
    }
  };
}
const Eh = { file: null, loading: !1, error: "" }, Mh = { file: null, loading: !0, error: "" };
function xh(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = I(null);
  if (D(() => {
    if (t || !n) return;
    const a = ot.get(n);
    if (a) {
      Ho(n, a);
      return;
    }
    const i = new AbortController();
    return Ls(n, void 0, { signal: i.signal }).then((l) => {
      i.signal.aborted || o({ url: n, file: l, loading: !1, error: "" });
    }).catch((l) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (l == null ? void 0 : l.message) || String(l) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Eh;
  if ((r == null ? void 0 : r.url) === n) return r;
  const s = ot.get(n);
  return s ? { file: s, loading: !1, error: "" } : Mh;
}
async function wc(e, t) {
  bc();
  const n = await Ls(_s(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = cn(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: gc,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await Dn.getDocument({ ...o, data: n.data }).promise;
  let s = () => {
  };
  const a = new Promise((l, c) => s = c);
  a.catch(() => {
  });
  const i = Dn.getDocument({ ...o, range: yc(n.ranged, { onFailure: (l) => s(l) }) });
  try {
    return await Promise.race([i.promise, a]);
  } catch (l) {
    throw i.destroy().catch(() => {
    }), l;
  }
}
function Rh() {
  const e = () => {
    var r;
    return yf(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = I(e);
  return D(() => {
    var i, l, c, u;
    const r = () => n(e()), o = (l = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : l.bind(globalThis.history), s = (u = (c = globalThis.history) == null ? void 0 : c.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let a = !1;
    if (o && s)
      try {
        const d = (f) => function(...p) {
          const S = f.apply(this, p);
          return r(), globalThis.dispatchEvent(new Event("pushstate")), globalThis.dispatchEvent(new Event("replacestate")), globalThis.dispatchEvent(new Event("locationchange")), S;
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
function Ph() {
  const e = Rh(), t = j(() => hh(mc), [e]), n = j(() => fh(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Ih(e) {
  const {
    routeDocumentId: t,
    jobId: n,
    sessionIdentity: r,
    sessionIdentityRef: o,
    documentIdRef: s,
    sessionJobIdRef: a,
    switchToSourceMode: i
  } = e, [l, c] = I({
    documentId: "",
    jobId: ""
  }), [u, d] = I({
    documentId: "",
    jobId: ""
  }), f = l.documentId === t ? l.jobId : "", p = u.documentId === t ? u.jobId : "", S = n || f, [y, m] = I({
    jobId: "",
    documentId: ""
  }), b = y.jobId === S ? y.documentId : "", v = t || b, w = !!t && !S, [g, k] = I(null), M = (g == null ? void 0 : g.sessionIdentity) === r && g.documentId === v ? g : null, T = w || !!M, A = L((R) => {
    const E = `${R.documentId || ""}`.trim();
    if (!E || s.current && s.current !== E) return;
    if (!s.current && a.current)
      m({
        jobId: a.current,
        documentId: E
      });
    else if (!s.current)
      return;
    const x = `${R.revision || ""}`.trim() || `${Date.now()}`;
    k({
      documentId: E,
      revision: x,
      sessionIdentity: o.current
    }), i();
  }, []);
  D(() => {
    k((R) => R && R.sessionIdentity !== r ? null : R);
  }, [r]);
  const P = L((R) => {
    switch (R.type) {
      case "resolved-document-job":
        c({ documentId: R.documentId, jobId: R.jobId });
        break;
      case "cleared-resolved-document-job":
        c({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: R.documentId, jobId: R.jobId });
        break;
      case "resolved-job-document":
        m((E) => E.jobId === R.jobId && E.documentId === R.documentId ? E : { jobId: R.jobId, documentId: R.documentId });
        break;
      case "committed-source":
        k({
          documentId: R.documentId,
          revision: R.revision,
          sessionIdentity: R.sessionIdentity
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
    sessionJobId: S,
    resolvedJobDocument: y,
    setResolvedJobDocument: m,
    jobDocumentId: b,
    documentId: v,
    sourceOnly: w,
    committedDocumentSource: g,
    setCommittedDocumentSource: k,
    activeCommittedDocumentSource: M,
    sourceViewOnly: T,
    refreshCommittedDocument: A,
    applyIdentityEvent: P
  };
}
function za(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Nh(e) {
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
    const l = `${i || ""}`.trim();
    if (l) return l;
  }
  return "";
}
function Ha(e, t) {
  return _s(Do(e, t));
}
function vc(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function Ah(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const s = `${o || ""}`.trim();
    if (s && !vc(s, t))
      return s.replace(/\.pdf$/i, "");
  }
  return "";
}
function Uo({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: uh.progress,
        stage: n,
        percent: e,
        text: t
      },
      mc.messageTargetOrigin()
    );
  } catch {
  }
}
function Pr(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), Uo({ percent: t, text: n, stage: r });
}
function _h(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: s,
    closingRef: a
  } = e, [i, l] = I(null), [c, u] = I(null), [d, f] = I(""), [p, S] = I(0), y = d === n ? i : null, m = d === n ? c : null, b = za(y), v = Bn(b), w = L(() => {
    S((P) => P + 1);
  }, []), g = L((P) => {
    l(P.jobPayload), u(P.manifestPayload), f(P.sessionIdentity);
  }, []), k = L((P) => {
    l(null), u(null), f(P);
  }, []), M = N(""), T = N(""), A = L(async () => {
    const P = o.current;
    if (!P || M.current === P) return;
    const R = et().loadJobPayload;
    if (typeof R != "function") return;
    const E = s.current.value;
    M.current = P;
    try {
      const x = await R(P);
      if (a.current || s.current.value !== E || o.current !== P || !x || typeof x != "object")
        return;
      const _ = za(x);
      l(x), f(r.current), !Bn(_) && T.current === P && (T.current = ""), _ === "succeeded" && T.current !== P && (T.current = P, S((O) => O + 1));
    } catch {
    } finally {
      M.current === P && (M.current = "");
    }
  }, []);
  return D(() => {
    T.current = "";
  }, [n]), D(() => {
    if (!t || v || !y) return;
    const P = window.setInterval(() => {
      document.visibilityState !== "hidden" && A();
    }, 1e3);
    return () => window.clearInterval(P);
  }, [v, A, y, t]), {
    jobPayload: i,
    setJobPayload: l,
    manifestPayload: c,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: y,
    scopedManifestPayload: m,
    jobStatus: b,
    jobTerminal: v,
    jobRefreshRevision: p,
    refreshJobArtifacts: w,
    refreshJobStatus: A,
    publishPayload: g,
    clearPayload: k
  };
}
function jo(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function Lh(e, t) {
  e(t), jo(t);
}
function $h(e) {
  const [t, n] = I(e ? "source" : "compare"), r = L((s) => {
    e && s !== "source" || (n(s), jo(s));
  }, [e]), o = L((s) => {
    Lh(n, s);
  }, []);
  return D(() => (e && document.documentElement.classList.add("reader-source-only"), jo(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Ua(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function Ch(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Ua(n.active_job_id),
    activeVersionId: Ua(n.active_version_id)
  };
}
function Oh(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function Dh(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: s
  } = e;
  return t && r && n === o && !s ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function Bh(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const Fh = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function zh(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = Fh.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function Hh(e) {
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
async function Wo(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: s, setBoot: a } = e;
  if (!t || s.isInactive())
    return null;
  Pr(a, r, n, "download");
  const i = await Ls(t, cn().fetchProtected, {
    signal: s.signal
  });
  return s.isInactive() ? null : (Pr(a, o, n, "download"), i);
}
async function Uh(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Pr(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let s = null, a = null;
  t && o.push(
    Wo({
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
    Wo({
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
function jh(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function Wh({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Tf,
  location: o = globalThis.location
}) {
  let s;
  try {
    const a = await r(e, t);
    s = `${(a == null ? void 0 : a.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return s === n || !o ? !1 : (o.replace(jh(o.href, t, s)), !0);
}
function qh(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Fe = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, $s = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Fe(t[0]), Fe(t[1]), Fe(t[2])];
};
function bn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (s) => Math.round(Math.min(255, Math.max(0, s * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function kc(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Fe(t.index));
  if (n < 0 || !(Fe(t.width) > 0) || !(Fe(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const l = i, c = Array.isArray(l.rect) ? l.rect.map(Fe) : [];
    return c.length === 4 && c[2] > c[0] && c[3] > c[1] ? [{ block: `${l.block || ""}`, rect: c, fill: $s(l.fill) }] : [];
  }), o = ja(t.blocks), s = io(t.erase), a = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const l = i, c = `${l.id || ""}`;
    return c ? [{ id: c, cover: io([l.cover])[0] ?? null, rules: io(l.rules), blocks: ja(l.blocks) }] : [];
  });
  return { index: n, width: Fe(t.width), height: Fe(t.height), covers: r, blocks: o, erase: s, tables: a };
}
function io(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Fe) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: $s(n.fill) }] : [];
  });
}
function ja(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = Fe(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((s) => {
      const a = s, i = (Array.isArray(a.items) ? a.items : []).flatMap((l) => {
        const c = l;
        return typeof c.tex == "string" ? [{
          x: Fe(c.x),
          tex: c.tex,
          display: !!c.display,
          w: Fe(c.w),
          h: Fe(c.h),
          d: Fe(c.d),
          ...typeof c.svg == "string" && c.svg ? { svg: c.svg } : {}
        }] : typeof c.t == "string" && c.t ? [{
          x: Fe(c.x),
          t: c.t,
          ...c.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof c.font == "string" && c.font ? { font: c.font } : {}
        }] : [];
      });
      return { text: `${a.text || ""}`, x: Fe(a.x), baseline: Fe(a.baseline), width: Fe(a.width), justified: !!a.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: $s(n.color), lines: o }];
  });
}
function Kh(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const s = kc(o);
    s && r.set(s.index + 1, s);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function Xh(e, t = fetch) {
  var a;
  const n = new URL(e, (a = globalThis.location) == null ? void 0 : a.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Fe(i.weight) || 400, url: new URL(i.url, n).href }] : []), s = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return Kh(s, o);
}
const Vh = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), Yh = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function Jh(e) {
  const t = `${e || ""}`.trim();
  return Vh.has(t) ? t : "not_kept";
}
const Wa = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, Gh = (e) => `RPR ${e}`;
async function qo(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const s = Wa(await o.json()) ?? {}, a = s.generate && typeof s.generate == "object" ? s.generate : null, i = a && a.url ? { method: `${a.method || "POST"}`, url: `${a.url}`, body: a.body ?? null } : null;
  if (!s.available) return { available: !1, reason: Jh(s.reason), generate: i, source: null };
  const l = /* @__PURE__ */ new Map();
  for (const b of Array.isArray(s.pages) ? s.pages : []) {
    const v = b, w = Math.floor(Fe(v.index));
    w >= 0 && l.set(w + 1, `${v.url || `${r}/pages/${w}`}`);
  }
  const c = (Array.isArray(s.fonts) ? s.fonts : []).flatMap((b) => {
    const v = b;
    return v.family && v.url ? [{ key: `${v.key || ""}` || void 0, family: Gh(`${v.family}`), weight: Fe(v.weight) || 400, url: `${v.url}` }] : [];
  }), u = new Set((Array.isArray(s.features) ? s.features : []).map((b) => `${b}`)), d = !u.has("erase") && s.background && typeof s.background == "object" ? s.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((b) => Math.floor(Fe(b))) : [], p = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(b) {
      const v = f.indexOf(b - 1);
      return v >= 0 ? v + 1 : null;
    }
  } : null, S = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Map(), m = {
    schema: `${s.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(l.keys()),
    fonts: c,
    background: p,
    loadPage(b) {
      const v = l.get(b);
      if (!v) return Promise.resolve(null);
      let w = S.get(b);
      return w || (w = n(v).then(async (g) => g.ok ? kc(Wa(await g.json())) : null).catch(() => null), S.set(b, w)), w;
    },
    loadMath(b) {
      let v = y.get(b);
      return v || (v = n(`${r}/${b.replace(/^\/+/, "")}`).then(async (w) => w.ok ? w.text() : null).catch(() => null), y.set(b, v)), v;
    },
    async loadFont(b) {
      const v = await n(b.url);
      if (!v.ok) throw new Error(`字体 HTTP ${v.status}`);
      return v.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: m };
}
function Zh(e, t = fetch) {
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
function Sc(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const qa = /* @__PURE__ */ new Set();
async function Qh(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (qa.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), qa.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Tc(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (s) => ({ font: s, ok: await Qh(s, t) })));
  return !!n && r.every(({ font: s, ok: a }) => a || s.family !== n);
}
function em() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const tm = 5e3, nm = 360;
function Ec() {
  try {
    const e = Oa.fetchProtected;
    return {
      apiPrefix: Oa.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? _s(t) : t, n))
    };
  } catch {
    return null;
  }
}
function rm(e, t) {
  const [n, r] = I({ status: "idle" }), [o, s] = I(0), a = N(em()).current, i = N(Ec()).current;
  D(() => {
    if (!a && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (a) {
        const S = await Xh(a);
        d = S ? Zh(S) : null;
      } else {
        const S = await qo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!S.source) {
          if (u) {
            const y = Yh.has(S.reason || "");
            r((m) => m.status === "generating" || y ? { status: "generating" } : { status: "unavailable", reason: S.reason || "not_kept", generate: S.generate });
          }
          return;
        }
        d = S.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, p = await Tc(f.fonts, (S) => f.loadFont(S));
      if (u) {
        if (!p) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: Sc(f.fonts) });
      }
    })().catch((d) => {
      console.warn("[render-layout] 版面没读到：", d), u && r({ status: "unavailable", reason: "failed", generate: null });
    }), () => {
      u = !1;
    };
  }, [a, t, e, i, o]);
  const l = n.status === "unavailable" ? n.generate : null, c = L(() => {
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
      if (u += 1, u > nm) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      qo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), s((p) => p + 1));
      }).catch(() => {
      });
    }, tm);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: c };
}
const om = 3e3, sm = ["erase", "tables"];
function am(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function im(e) {
  return !!(e && e.fonts.length && sm.every((t) => e.features.has(t)));
}
async function lm(e, { signal: t, waitMs: n = om } = {}) {
  const r = Ec();
  if (!e || !r || am()) return null;
  const o = (async () => {
    const l = (await qo(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !im(l) || t != null && t.aborted ? null : await Tc(l.fonts, (u) => l.loadFont(u)) ? { source: l, fontFamily: Sc(l.fonts) } : null;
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
const rr = {
  regions: null,
  metadata: null
};
function cm(e) {
  const {
    sessionJobId: t,
    jobId: n,
    routeDocumentId: r,
    documentJobId: o,
    rejectedDocumentJobId: s,
    sourceOnly: a,
    locationKey: i,
    sessionIdentity: l,
    committedSource: c,
    applyIdentityEvent: u,
    publishPayload: d,
    clearPayload: f,
    switchSessionMode: p,
    jobRefreshRevision: S,
    sessionEpochRef: y,
    closingRef: m,
    activeLoadAbortRef: b
  } = e, [v, w] = I(""), [g, k] = I(""), [M, T] = I(null), [A, P] = I(null), [R, E] = I(null), [x, _] = I(!1), [O, C] = I(""), [H, q] = I([]), [Y, Q] = I(!1), [ee, Z] = I(() => ({
    source: null,
    translated: null
  })), [fe, pe] = I(
    rr
  ), [Se, he] = I({
    loading: !0,
    percent: 4,
    text: gt.boot,
    stage: "progress",
    failed: !1
  });
  return D(() => {
    const ue = new AbortController(), $e = y.current.value, oe = Hh({
      sessionEpochRef: y,
      closingRef: m,
      abort: ue,
      sessionEpoch: $e
    });
    b.current = ue;
    const de = et();
    if (m.current)
      return ue.abort(), () => {
        b.current === ue && (b.current = null);
      };
    let we = !1;
    function W(V, le) {
      oe.markFailed(), Q(!0), he({
        loading: !1,
        percent: 100,
        text: V,
        stage: "failed",
        failed: !0
      }), Uo({ percent: 100, text: le, stage: "failed" });
    }
    function te() {
      _(!0), we || Q(!0), he({
        loading: !1,
        percent: 100,
        text: gt.ready,
        stage: "ready",
        failed: !1
      }), Uo({ percent: 100, text: gt.ready, stage: "ready" });
    }
    function re() {
      return c != null && c.documentId ? Ha(
        c.documentId,
        c.revision
      ) : lh() ? ch : de.resolveResourceUrl(Do(r));
    }
    async function ye() {
      var se;
      let V = { activeJobId: "", activeVersionId: "" };
      try {
        const ce = await ((se = de.fetchDocument) == null ? void 0 : se.call(de, r));
        ce && (V = Ch(ce));
      } catch {
      }
      const le = Oh({
        link: V,
        rejectedDocumentJobId: s,
        hasCommittedSource: !!c
      });
      if (le.kind === "follow-active-job") {
        if (oe.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: le.jobId
        }), le.activeVersionId ? (c || u({
          type: "committed-source",
          documentId: r,
          revision: le.activeVersionId,
          sessionIdentity: l
        }), p("source")) : p("compare");
        return;
      }
      if (le.kind === "open-committed-source") {
        if (oe.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: le.revision,
          sessionIdentity: l
        }), p("source");
        return;
      }
      const K = re();
      if (oe.isInactive()) return;
      w(K), k(""), C(""), f(l);
      const J = await Wo({
        url: K,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: oe,
        setBoot: he
      });
      if (!oe.isInactive()) {
        if (!J) {
          W("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        T(J), te();
      }
    }
    async function F() {
      var Je;
      const V = !c, le = !!(V && de.loadSessionSnapshot && de.loadReaderOptionalArtifacts), K = le ? de.loadReaderOptionalArtifacts(t) : null, J = await ((Je = de.loadSessionSnapshot) == null ? void 0 : Je.call(de, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: c,
        includeOptionalArtifacts: V && !le
      })), se = J ? {
        jobPayload: J.sourcePayload,
        manifestPayload: J.manifestPayload,
        readerMetadata: J.readerMetadata,
        regionsPayload: J.regions,
        readerErrors: J.readerErrors
      } : await de.loadReaderPayload(t, {
        includeOptionalArtifacts: V
      });
      if (oe.isInactive()) return;
      let ce = null;
      if (n && !r)
        if (J && J.linkedDocument !== void 0)
          ce = J.linkedDocument;
        else {
          try {
            ce = await de.fetchDocumentByJobId(Da, t);
          } catch {
          }
          if (oe.isInactive()) return;
        }
      const ve = Nh(se.jobPayload) || `${(ce == null ? void 0 : ce.document_id) || ""}`.trim();
      ve && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: ve
      });
      const Ee = Dh({
        payloadDocumentId: ve,
        linkedActiveJobId: `${(ce == null ? void 0 : ce.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(ce == null ? void 0 : ce.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!c
      });
      if (Ee.kind === "restore-committed-source") {
        if (oe.isInactive()) return;
        u({
          type: "committed-source",
          documentId: Ee.documentId,
          revision: Ee.revision,
          sessionIdentity: l
        }), p("source");
        return;
      }
      const Ae = de.resolveReaderSourcePdf(se.manifestPayload), X = de.resolveReaderTranslatedPdfUrl(se.jobPayload, se.manifestPayload), ae = typeof Ae == "string" ? Ae : de.resolveReaderArtifactUrl(Ae), be = r || ve, Me = c != null && c.documentId ? Ha(
        c.documentId,
        c.revision
      ) : ae || (be ? de.resolveResourceUrl(Do(be)) : ""), Te = c ? "" : X || "";
      w(Me || ""), k(Te), C(Ah(se.jobPayload, t)), d({
        jobPayload: se.jobPayload || null,
        manifestPayload: se.manifestPayload || null,
        sessionIdentity: l
      });
      let Be = null;
      const Pe = () => (Be = Te ? lm(t, { signal: oe.signal }) : Promise.resolve(null), Uh({
        sourceFinal: Me || "",
        translatedFinal: Be.then((Ge) => Ge ? "" : Te),
        fence: oe,
        setBoot: he
      })), qe = !!(Me || Te), Ue = K && qe ? Pe() : null;
      Ue == null || Ue.catch(() => {
      });
      const it = (Ge) => {
        oe.isInactive() || (q(c ? [] : Jl(Ge.regionsPayload)), Z(c ? { source: null, translated: null } : wf(Ge.readerMetadata)), pe(c ? rr : Ge.readerErrors ?? rr), Q(!0));
      };
      if (K ? (we = !0, K.then(it)) : it(se), !qe) {
        W(gt.failed, gt.failed);
        return;
      }
      const Xe = await (Ue ?? Pe());
      if (Xe.status !== "inactive") {
        if (Xe.status === "incomplete") {
          W("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        T(Xe.sourceBytes), P(Xe.translatedBytes), E(await Be ?? null), te();
      }
    }
    async function B() {
      _(!1), T(null), P(null), E(null), q([]), Q(!1), Z({ source: null, translated: null }), pe(rr), Pr(he, 8, gt.metadata, "metadata");
      try {
        if (a) {
          await ye();
          return;
        }
        if (!t) {
          W(gt.failed, gt.failed);
          return;
        }
        await F();
      } catch (V) {
        if (oe.isClosedOrStale() || (V == null ? void 0 : V.name) === "AbortError") return;
        oe.markFailed();
        const le = Number(V == null ? void 0 : V.status), K = `${(V == null ? void 0 : V.reason) || ""}`, J = zh({ status: le, reason: K, sessionJobId: t });
        if (J && (await Wh({
          apiPrefix: Da,
          documentId: J,
          expiredJobId: t
        }) || oe.isClosedOrStale()))
          return;
        if (Bh({
          status: le,
          reason: K,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), p("source");
          return;
        }
        const se = V instanceof Error ? V.message : gt.failed;
        W(se, se);
      }
    }
    return B(), () => {
      ue.abort(), b.current === ue && (b.current = null);
    };
  }, [t, r, o, s, a, i, c, S, n, l, u, d, f, p]), {
    sourceUrl: v,
    translatedUrl: g,
    sourceFile: M,
    translatedFile: A,
    translatedLayout: R,
    assetsReady: x,
    title: O,
    regions: H,
    regionsSettled: Y,
    readerMetadata: ee,
    readerErrors: fe,
    boot: Se
  };
}
function um() {
  const e = N(!1), t = N(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: s } = Ph(), a = N({ identity: "", value: 0 });
  a.current.identity !== s && (a.current = {
    identity: s,
    value: a.current.value + 1
  }, e.current = !1);
  const i = N(s), l = N(""), c = N(""), u = N(() => {
  }), d = L(() => u.current(), []), f = Ih({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: s,
    sessionIdentityRef: i,
    documentIdRef: l,
    sessionJobIdRef: c,
    switchToSourceMode: d
  }), {
    sessionJobId: p,
    documentId: S,
    sourceOnly: y,
    sourceViewOnly: m
  } = f, { mode: b, setMode: v, switchSessionMode: w } = $h(m);
  u.current = () => {
    w("source");
  }, i.current = s, l.current = S, c.current = p;
  const g = _h({
    sessionJobId: p,
    sessionIdentity: s,
    sessionIdentityRef: i,
    sessionJobIdRef: c,
    sessionEpochRef: a,
    closingRef: e
  }), {
    scopedJobPayload: k,
    scopedManifestPayload: M,
    jobStatus: T,
    jobTerminal: A,
    jobRefreshRevision: P,
    refreshJobArtifacts: R,
    refreshJobStatus: E
  } = g, x = cm({
    sessionJobId: p,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: y,
    locationKey: n,
    sessionIdentity: s,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: g.publishPayload,
    clearPayload: g.clearPayload,
    switchSessionMode: w,
    jobRefreshRevision: P,
    sessionEpochRef: a,
    closingRef: e,
    activeLoadAbortRef: t
  }), _ = L(() => {
    var C;
    e.current = !0, (C = t.current) == null || C.abort();
  }, []), O = j(
    () => ({
      fetchProtected: et().fetchProtected,
      jobId: p,
      jobPayload: k,
      manifestPayload: M,
      sourceUrl: x.sourceUrl,
      translatedUrl: x.translatedUrl,
      sourceOnly: m
    }),
    [p, k, M, x.sourceUrl, x.translatedUrl, m]
  );
  return {
    jobId: p,
    jobStatus: T,
    workflow: `${(k == null ? void 0 : k.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: A,
    documentId: S,
    sessionIdentity: s,
    sourceOnly: y,
    mode: b,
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
    download: O,
    refreshJobArtifacts: R,
    refreshJobStatus: E,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: _
  };
}
const Ir = 300, dm = 282, fm = 560, hm = 248, mm = 16, pm = (e) => e - Ir >= fm;
function gm({ width: e, room: t, pages: n, compare: r = !1 }) {
  if (t <= 0) return { pad: 0, blank: 0 };
  const o = e + t, s = r ? 2 : 1, a = (t + n / 2 - o / (2 * s)) / (1 - 1 / (2 * s)), i = Math.round(Math.max(0, Math.min(t, o - (n + mm) * s, a)));
  return { pad: i, blank: Math.round(i + Math.max(0, (o - i) / s - n) / 2) };
}
const ym = 160, bm = 8, wm = 0;
function vm(e = !1) {
  const t = N(null), [n, r] = I(null), [o, s] = I(wm), a = L((c) => {
    t.current = c, r(c);
  }, []);
  D(() => {
    const c = n;
    if (!c || typeof ResizeObserver > "u")
      return;
    const u = (f) => {
      !Number.isFinite(f) || f < ym || s((p) => Math.abs(p - f) < bm ? p : f);
    }, d = new ResizeObserver((f) => {
      var p, S;
      u(((S = (p = f[0]) == null ? void 0 : p.contentRect) == null ? void 0 : S.width) ?? c.clientWidth);
    });
    return d.observe(c), u(c.clientWidth), () => d.disconnect();
  }, [n]);
  const i = pm(o), l = e && i ? Ir : 0;
  return {
    shellRef: t,
    shellEl: n,
    shellWidth: o - l,
    notesRoom: l,
    notesFit: i,
    bindShell: a
  };
}
function km(e) {
  const { mode: t, sourceOnly: n, assetsReady: r, hasSource: o, hasTranslated: s } = e, a = r && o, i = r && s && !n, l = t === "source" || t === "compare", c = !n && (t === "translated" || t === "compare");
  return {
    mountSource: a,
    mountTranslated: i,
    showSource: l,
    showTranslated: c,
    compareMode: t === "compare" && l && c && a && i,
    primaryPane: t === "translated" ? "translated" : "source"
  };
}
const lo = { source: 0, translated: 0 };
function Sm(e, t) {
  const {
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    sourceUrl: s,
    translatedUrl: a,
    sourceFile: i,
    translatedFile: l
  } = e, c = `${(t == null ? void 0 : t.identityKey) || ""}\0${s}\0${a}`, u = N(c);
  u.current = c;
  const [d, f] = I(() => ({
    identity: c,
    pages: lo
  })), [p, S] = I(() => ({ identity: c, tick: 0 })), y = d.identity === c ? d.pages : lo, m = p.identity === c ? p.tick : 0, b = km({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!s,
    hasTranslated: !!l || !!e.translatedHtml
  }), { primaryPane: v } = b, w = L((E, x) => {
    u.current === c && f((_) => {
      const O = _.identity === c ? _.pages : lo;
      return O[x] === E && _.identity === c ? _ : {
        identity: c,
        pages: { ...O, [x]: E }
      };
    });
  }, [c]), g = N(null), k = L(() => {
    g.current && clearTimeout(g.current);
    const E = c;
    g.current = setTimeout(() => {
      g.current = null, u.current === E && S((x) => ({
        identity: E,
        tick: x.identity === E ? x.tick + 1 : 1
      }));
    }, 60);
  }, [c]);
  D(() => (g.current && (clearTimeout(g.current), g.current = null), f((E) => E.identity === c && E.pages.source === 0 && E.pages.translated === 0 ? E : { identity: c, pages: { source: 0, translated: 0 } }), S((E) => E.identity === c && E.tick === 0 ? E : { identity: c, tick: 0 }), () => {
    g.current && (clearTimeout(g.current), g.current = null);
  }), [c]);
  const M = j(
    () => Math.max(y.source, y.translated),
    [y]
  ), T = v === "translated" ? y.translated : y.source || y.translated, A = t == null ? void 0 : t.userZoom, P = t == null ? void 0 : t.shellWidth, R = `${c}-${m}-${A}-${n}-${y.source}-${y.translated}-${P}`;
  return {
    ...b,
    numPagesByPane: y,
    hudNumPages: M,
    primaryNumPages: T,
    metricsTick: m,
    onNumPages: w,
    onMetrics: k,
    rowSyncRevision: R
  };
}
const Ce = "data-reader-page", Le = "data-reader-pane", jr = "data-natural-height", Mc = "reader-react-root", Cs = "reader-react-grid", Os = "reader-react-scroll-shell", pt = "reader-react-pdf-pane", xc = "reader-react-pdf-page", Nr = "reader-react-pdf-page-placeholder", Ds = "reader-react-pdf-page-slot";
function Bt(e, t) {
  const n = e != null ? `[${Ce}="${e}"]` : `[${Ce}]`;
  return t ? `${n}[${Le}="${t}"]` : n;
}
function Qn() {
  return `.${Ds}[${Ce}]`;
}
function Wr(e) {
  return Number(e.getAttribute(Ce));
}
const Rc = 0.25, qr = 1, Tm = 0.05, _t = 0.5, Em = 16, Mm = 8, Bs = Em + Mm, xm = 720;
function Fs() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function zs(e) {
  return Number.isFinite(e) && e < xm;
}
const Rm = 964, Pm = 857, Im = 306;
function Pc({ basis: e, stage: t, room: n = t }) {
  if (!(e > 0) || !(t > 0) || !Number.isFinite(e)) return _t;
  const r = Math.max(Pm, Math.min(Rm, t - Im)), o = Math.min(Math.max(r + Bs, e * _t), n);
  return mt(o / e);
}
function Nm(e, t = Number.POSITIVE_INFINITY) {
  return e !== "source" && e !== "translated" ? _t : zs(t) ? qr : Pc({ basis: t, stage: t });
}
function mt(e) {
  return Number.isFinite(e) ? Math.min(qr, Math.max(Rc, e)) : _t;
}
function Ar(e, t) {
  const n = mt(Number(e) + t * Tm);
  return Math.round(n * 100) / 100;
}
function Am(e) {
  return Math.round(mt(e) * 100);
}
function Ic(e) {
  const n = (Number(e) || 0) - Bs;
  return Math.max(160, Math.floor(n));
}
function Nc(e, t = _t) {
  const n = mt(t);
  return Ic((Number(e) || 0) * n);
}
function _m(e, t) {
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
    for (const { pane: a, cx: i, hadOverflow: l } of o) {
      const c = Math.max(0, a.scrollWidth - a.clientWidth);
      if (c <= 0) {
        a.scrollLeft = 0;
        continue;
      }
      l ? a.scrollLeft = Math.min(
        c,
        Math.max(0, i * t - a.clientWidth / 2)
      ) : a.scrollLeft = c / 2;
    }
  };
  requestAnimationFrame(() => {
    requestAnimationFrame(s);
  });
}
const Lm = 8;
function $m(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Lm ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Hs = 200, Us = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], Ka = "wove";
function Cm(e) {
  var t;
  return (t = Us.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const Om = 960;
function Dm(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function Bm(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < Om ? "off" : e;
}
function Ac(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Fm(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Xa(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), s = Fm(Ac(e, n) + t, n);
  return Math.min(o, Math.max(1, s));
}
const zm = [
  "markdown",
  "annotations",
  "whiteboard"
], Hm = zm;
function _c(e) {
  return Hm.includes(e);
}
const Um = "retainpdf:reader:view:v1:", Va = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), jm = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function Lc() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Ko(e) {
  return `${e || ""}`.trim();
}
function Wm({
  documentId: e,
  jobId: t
}) {
  const n = Ko(e);
  if (n) return `document:${n}`;
  const r = Ko(t);
  return r ? `job:${r}` : "";
}
function $c(e) {
  const t = Ko(e);
  return t ? `${Um}${t}` : "";
}
function qm(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function Km(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!Va.has(t) || !Va.has(n) || t === n))
    return { left: t, right: n };
}
function Xm(e) {
  return e === null ? null : _c(e) ? e : void 0;
}
function Vm(e) {
  return jm.has(e) ? e : void 0;
}
const Xo = (e) => {
  const t = e == null ? Number.NaN : Number(e);
  return Number.isFinite(t) ? Math.max(0.25, Math.min(1, t)) : void 0;
};
function Ya(e) {
  const t = Xo(e.zoom);
  return t === 0.5 ? void 0 : t;
}
function Cc(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = qm(t.anchor), r = Xo(t.pageZoom) ?? Ya(t), o = Xo(t.pairZoom) ?? Ya(t), s = Vm(t.mode), a = Dm(t.spread), i = Cm(t.bookPaper), l = Number(t.bookZoom), c = Km(t.splitLayout), u = Xm(t.assistantPanel);
  return {
    schema: "retainpdf_reader_view_v1",
    ...n ? { anchor: n } : {},
    ...r !== void 0 ? { pageZoom: r } : {},
    ...o !== void 0 ? { pairZoom: o } : {},
    ...s !== void 0 ? { mode: s } : {},
    ...a !== void 0 ? { spread: a } : {},
    ...t.book === !0 ? { book: !0 } : {},
    ...i ? { bookPaper: i } : {},
    ...l > 1 ? { bookZoom: Math.min(4, l) } : {},
    ...c !== void 0 ? { splitLayout: c } : {},
    ...u !== void 0 ? { assistantPanel: u } : {},
    updatedAt: Number.isFinite(Number(t.updatedAt)) ? Number(t.updatedAt) : 0
  };
}
function Ze(e, t = Lc()) {
  const n = $c(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? Cc(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Pt(e, t, n = Lc()) {
  const r = $c(e);
  if (!r || !n) return null;
  const o = Ze(e, n), s = Cc({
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
function Ja(e) {
  const t = Ze(e);
  return { page: (t == null ? void 0 : t.pageZoom) ?? null, pair: (t == null ? void 0 : t.pairZoom) ?? null };
}
function Ym(e, t, n = "") {
  const [r, o] = I(() => Ja(n)), [s, a] = I(() => ({
    paired: e === "compare",
    zoom: Nm(e, Fs())
  })), i = s.paired ? r.pair : r.page, l = i ?? s.zoom, c = N({ zoom: l, frame: s, scope: n });
  c.current.zoom = l, c.current.frame = s;
  const u = N(1);
  D(() => {
    c.current.scope !== n && (c.current.scope = n, u.current = 1, o(Ja(n)));
  }, [n]);
  const d = L((y) => {
    a((m) => m.paired === y.paired && Math.abs(m.zoom - y.zoom) < 5e-4 ? m : y);
  }, []), f = L((y, m) => {
    const { zoom: b, frame: { paired: v, zoom: w }, scope: g } = c.current, k = y ?? w;
    y !== null && Math.abs(k - b) < 5e-4 || (u.current = m ? k / (b || 1) : 1, c.current.zoom = k, Pt(g, v ? { pairZoom: y ?? void 0 } : { pageZoom: y ?? void 0 }), o((M) => v ? { ...M, pair: y } : { ...M, page: y }));
  }, []), p = L((y, m) => f(mt(y), (m == null ? void 0 : m.keepScroll) !== !1), [f]), S = L(() => f(null, !0), [f]);
  return Ie(() => {
    const y = u.current;
    Math.abs(y - 1) < 1e-3 || (u.current = 1, _m(t == null ? void 0 : t.current, y));
  }, [l, t]), { userZoom: l, autoZoom: i === null ? s.zoom : null, onZoomChange: p, resetZoom: S, setZoomFrame: d };
}
function Jm(e, t) {
  const [n, r] = I(() => {
    var u;
    return ((u = Ze(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = N(n === "off" ? "cover" : n), s = N(e), a = N(n);
  a.current = n;
  const i = N(t);
  i.current = t, D(() => {
    var d;
    if (s.current === e) return;
    s.current = e;
    const u = ((d = Ze(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const l = L((u) => {
    var d;
    u !== a.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), a.current = u, Pt(s.current, { spread: u }), r(u));
  }, []), c = L(() => {
    l(a.current === "off" ? o.current : "off");
  }, [l]);
  return { spread: n, setSpread: l, toggleSpread: c };
}
const Gm = 160, Zm = 3e-3, Ga = 50, Qm = 16, ep = 800;
function tp(e, t = 0) {
  const n = t === 1 ? Qm : t === 2 ? ep : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Ga, Math.min(Ga, r));
  return Math.exp(-o * Zm);
}
function np(e, t, n = 0) {
  return mt(e * tp(t, n));
}
function rp(e) {
  return Math.round(mt(e) * 100) / 100;
}
function op(e, t, n) {
  const r = mt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return mt(t) / r;
  const s = (o + Bs) / r;
  return Ic(s * mt(t)) / o;
}
function sp(e) {
  return Array.from(e.querySelectorAll(Qn()));
}
function ap(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function ip(e, t, n) {
  let r = null;
  for (const a of sp(e)) {
    const i = a.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const l = ap(i, t, n);
    if ((!r || l < r.distance) && (r = { el: a, rect: i, distance: l }), l === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: s } = r;
  return {
    page: o.getAttribute(Ce) || "",
    pane: o.getAttribute(Le) || "",
    fracX: (t - s.left) / s.width,
    fracY: (n - s.top) / s.height,
    clientX: t,
    clientY: n,
    pageWidth: s.width
  };
}
function lp(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function Oc(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${Qn()}[${Ce}="${t.page}"][${Le}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, s = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(s) >= 0.5 && (lp(n, e).scrollLeft += s);
}
function cp(e, t, n, r) {
  const o = e.querySelector(`.${Cs}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const s = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - s.left}px ${r - s.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function wn(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const up = 600, dp = 1e3;
function fp(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const s = new r.ResizeObserver(() => {
    o || Oc(e, t);
  });
  s.observe(n);
  const a = (u) => {
    u.type === "wheel" && u.ctrlKey || c();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, a, { capture: !0, passive: !0 });
  const l = r.setTimeout(() => c(), dp);
  function c() {
    if (!o) {
      o = !0, s.disconnect(), r == null || r.clearTimeout(l);
      for (const u of i) r == null || r.removeEventListener(u, a, { capture: !0 });
    }
  }
  return c;
}
function hp(e, t, n) {
  const r = N(t);
  r.current = t;
  const o = N(n);
  o.current = n;
  const s = N(null), a = N(null), i = N(null);
  D(() => {
    if (!e) return;
    const l = () => {
      const u = s.current;
      if (s.current = null, !u) return;
      const d = rp(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        wn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        a.current === f && (a.current = null, wn(f.grid));
      }, up), a.current = f, o.current(d, { keepScroll: !1 });
    }, c = (u) => {
      var p, S;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = s.current;
      if (!d) {
        (p = i.current) == null || p.call(i), i.current = null;
        const y = a.current;
        y && (y.fallback && clearTimeout(y.fallback), a.current = null, wn(y.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: ip(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, s.current = d;
      }
      d.target = np(d.target, u.deltaY, u.deltaMode);
      const f = op(d.start, d.target, ((S = d.anchor) == null ? void 0 : S.pageWidth) ?? 0);
      d.grid = cp(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(l, Gm);
    };
    return e.addEventListener("wheel", c, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", c);
      const u = s.current;
      s.current = null, u != null && u.timer && clearTimeout(u.timer), wn((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Ie(() => {
    var c;
    const l = a.current;
    l && (a.current = null, l.fallback && clearTimeout(l.fallback), wn(l.grid), !(!e || !l.anchor) && (Oc(e, l.anchor), (c = i.current) == null || c.call(i), i.current = fp(e, l.anchor)));
  }, [t, e]);
}
function mp(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = N(t), s = N(n), a = N(r);
  return o.current = t, s.current = n, a.current = r, { setModeKeepingPage: L((l) => {
    l !== o.current && (a.current(), s.current(l));
  }, []) };
}
const js = 56;
function Dc(e, t = js) {
  return e.getBoundingClientRect().top + t;
}
function Bc(e, t) {
  if (!e.length)
    return null;
  let n = null, r = -1 / 0;
  for (const l of e) {
    const c = l.getBoundingClientRect();
    c.height < 8 || c.width < 8 || c.top <= t + 1 && (n === null || c.top > r + 1) && (n = l, r = c.top);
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
  const o = Wr(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const s = n.getBoundingClientRect(), a = s.height > 0 ? s.height : 1, i = Math.min(1, Math.max(0, (t - s.top) / a));
  return { el: n, page: o, fraction: i };
}
function rn(e, t, n = js) {
  if (!e)
    return null;
  const r = Bt(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const a = Dc(e, n), i = Bc(o, a);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Ft(e, t, n = "auto", r, o = js) {
  if (!e || !t)
    return !1;
  const s = Math.max(1, Math.floor(Number(t.page) || 1)), a = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(Bt(s, r))), i || (i = e.querySelector(Bt(s))), !i)
    return !1;
  const l = e.getBoundingClientRect(), c = i.getBoundingClientRect();
  if (l.height <= 0 || c.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = c.height > 0 ? c.height : i.offsetHeight, d = e.scrollTop + (c.top - l.top), f = Math.max(0, d + a * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function pp(e, t, n = "smooth", r) {
  return Ft(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function Vo(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let s = !1, a = !1;
  const i = [], l = () => {
    var u;
    if (s) return;
    Ft(
      e(),
      t,
      r,
      n == null ? void 0 : n.pane
    ) && !a && (a = !0, (u = n == null ? void 0 : n.onDone) == null || u.call(n));
  };
  for (const c of o)
    c <= 0 ? requestAnimationFrame(() => {
      requestAnimationFrame(l);
    }) : i.push(setTimeout(l, c));
  return () => {
    s = !0;
    for (const c of i)
      clearTimeout(c);
  };
}
function gp(e, t, n) {
  return Vo(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function Fc(e, t) {
  if (!Number.isFinite(e))
    return 1;
  const n = Math.max(1, Math.floor(e));
  return !Number.isFinite(t) || t <= 0 ? n : Math.min(t, n);
}
function lt(e) {
  return {
    page: Math.max(1, Math.floor(Number(e.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(e.fraction) || 0))
  };
}
function yp(e, t, n = !0, r = "", o) {
  const [s, a] = I(1);
  return D(() => {
    if (!n || t <= 0) {
      a(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let l = !1, c = null, u = 0;
    const d = Bt(void 0, o), f = () => {
      if (l) return;
      const y = Array.from(i.querySelectorAll(d));
      if (!y.length)
        return;
      const m = Dc(i), b = Bc(y, m);
      b && a(b.page);
    }, p = () => {
      l || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, S = () => {
      if (l) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        c = setTimeout(S, 120);
        return;
      }
      f(), i.addEventListener("scroll", p, { passive: !0 });
    };
    return S(), () => {
      l = !0, c && clearTimeout(c), u && cancelAnimationFrame(u), i.removeEventListener("scroll", p);
    };
  }, [e, t, n, r, o]), s;
}
const bp = `canvas, .react-pdf__Page, .${xc}, .${Nr}`, Za = /* @__PURE__ */ new WeakMap();
function wp(e) {
  const t = Number(e.getAttribute(jr));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = Za.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(bp), Za.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function vp(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function kp(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(Qn()).forEach((r) => {
    const o = Wr(r);
    if (!Number.isFinite(o) || o < 1) return;
    const s = wp(r);
    if (s <= 0) return;
    const a = t.get(o) || { height: 0, count: 0 };
    a.height = Math.max(a.height, s), a.count += 1, t.set(o, a);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function Sp(e, t, n = "", r) {
  const [o, s] = I(() => /* @__PURE__ */ new Map()), a = N(o), i = N(r);
  return i.current = r, Ie(() => {
    if (!t) {
      a.current.size !== 0 && (a.current = /* @__PURE__ */ new Map(), s(a.current));
      return;
    }
    let l = !1, c = 0, u = !1, d = !1;
    const f = () => {
      var k;
      if (l) return;
      const w = e.current;
      if (!w) return;
      const g = kp(w);
      vp(a.current, g) || (a.current = g, s(g)), u && !d && (d = !0, (k = i.current) == null || k.call(i));
    }, p = () => {
      cancelAnimationFrame(c), c = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    p();
    const S = window.setTimeout(p, 100), y = window.setTimeout(() => {
      u = !0, p();
    }, 300), m = window.setTimeout(p, 700), b = e.current;
    let v = null;
    return b && typeof ResizeObserver < "u" && (v = new ResizeObserver(() => p()), v.observe(b)), () => {
      l = !0, cancelAnimationFrame(c), window.clearTimeout(S), window.clearTimeout(y), window.clearTimeout(m), v == null || v.disconnect();
    };
  }, [e, t, n]), o;
}
const Tp = [0, 48, 140, 320, 560], Ep = 700, Mp = [80, 200, 400], xp = 500, Rp = 50, Pp = /* @__PURE__ */ new Set([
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
]), Ip = 180, Qa = [0, 48, 140, 320, 700, 1200];
function Np(e, t) {
  var x;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: s = "",
    restoreReady: a = !0
  } = t, i = N(
    ((x = Ze(s)) == null ? void 0 : x.anchor) || { page: 1, fraction: 0 }
  ), l = N(null), c = N(!1), u = N(r), d = N(null), f = N(null), p = N(null), S = N(null), y = N(s), m = N(""), b = N(n);
  b.current = n;
  const v = L(() => {
    var _;
    (_ = d.current) == null || _.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), w = L(() => {
    !c.current && l.current == null || (v(), p.current != null && (clearTimeout(p.current), p.current = null), l.current = null, c.current = !1);
  }, [v]), g = L((_ = !1) => {
    S.current != null && (clearTimeout(S.current), S.current = null);
    const O = () => {
      S.current = null, Pt(y.current, {
        anchor: lt(i.current)
      });
    };
    _ ? O() : S.current = setTimeout(O, Ip);
  }, []), k = L((_) => {
    i.current = lt(_), l.current = null, p.current != null && clearTimeout(p.current), p.current = setTimeout(() => {
      p.current = null, c.current = !1;
    }, Rp);
  }, []);
  D(() => {
    if (!o)
      return;
    let _ = !1, O = null, C = null, H = null;
    const q = () => {
      if (_) return;
      const Y = e.current;
      if (!Y) {
        H = setTimeout(q, 50);
        return;
      }
      O = Y, C = () => {
        if (c.current)
          return;
        const Q = rn(O, b.current);
        Q && (i.current = Q, g());
      }, O.addEventListener("scroll", C, { passive: !0 }), c.current || C();
    };
    return q(), () => {
      _ = !0, H != null && clearTimeout(H), O && C && O.removeEventListener("scroll", C);
    };
  }, [o, r, n, e, g]), D(() => {
    if (!o) return;
    const _ = e.current;
    if (!_) return;
    const O = (C) => {
      C.metaKey || C.ctrlKey || C.altKey || Pp.has(C.key) && w();
    };
    return _.addEventListener("wheel", w, { passive: !0 }), _.addEventListener("touchmove", w, { passive: !0 }), window.addEventListener("keydown", O), () => {
      _.removeEventListener("wheel", w), _.removeEventListener("touchmove", w), window.removeEventListener("keydown", O);
    };
  }, [o, e, w]), Ie(() => {
    var O;
    if (y.current === s) return;
    g(!0), v(), p.current != null && (clearTimeout(p.current), p.current = null), y.current = s, m.current = "";
    const _ = (O = Ze(s)) == null ? void 0 : O.anchor;
    i.current = _ ? lt(_) : { page: 1, fraction: 0 }, l.current = null, c.current = !!s, u.current = r;
  }, [s, r, g, v]), D(() => {
    var O;
    if (!o || !a || !s || m.current === s) return;
    m.current = s;
    const _ = lt(
      ((O = Ze(s)) == null ? void 0 : O.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = _, l.current = _, c.current = !0, v(), d.current = Vo(
      () => e.current,
      _,
      {
        behavior: "auto",
        pane: b.current,
        delaysMs: Qa,
        onDone: () => k(_)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(_);
    }, Math.max(...Qa) + 160), () => v();
  }, [o, a, s, e, k, v]), D(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      c.current = !1, l.current = null, v();
      return;
    }
    const _ = l.current ? lt(l.current) : lt(i.current);
    return c.current = !0, l.current = _, i.current = _, v(), d.current = Vo(
      () => e.current,
      _,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Tp,
        onDone: () => k(_)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(_);
    }, Ep), () => {
      v();
    };
  }, [r, o, n, e, k, v]), D(() => () => {
    v(), p.current != null && (clearTimeout(p.current), p.current = null), g(!0);
  }, [v, g]);
  const M = L(() => {
    const _ = rn(
      e.current,
      b.current
    );
    return lt(_ || i.current);
  }, [e]), T = L(() => {
    c.current = !0;
    const _ = rn(
      e.current,
      b.current
    ), O = lt(_ ?? i.current);
    return i.current = O, l.current = O, g(), O;
  }, [e, g]), A = L((_, O, C) => {
    const H = C || b.current, q = Fc(_, O || 1), Y = { page: q, fraction: 0 };
    i.current = Y, c.current = !0, l.current = Y, g(), v(), pp(e.current, q, "smooth", H), d.current = gp(
      () => e.current,
      q,
      {
        behavior: "auto",
        pane: H,
        delaysMs: Mp,
        onDone: () => k(Y)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(Y);
    }, xp);
  }, [e, k, v, g]), P = L(() => lt(i.current), []), R = L(() => c.current, []), E = L(() => {
    if (!c.current || !l.current)
      return;
    const _ = lt(l.current);
    Ft(
      e.current,
      _,
      "auto",
      b.current
    );
  }, [e]);
  return {
    lockFromShell: M,
    beginModeSwitch: T,
    goToPage: A,
    getAnchor: P,
    isRestoring: R,
    repinIfRestoring: E
  };
}
function Ap(e, t) {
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
function zc(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), s = `j:${r}:d:${o}`;
  return t == null ? `${s}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${s}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const _p = [0, 80, 200, 400, 800], Lp = 120, $p = 400;
function Cp(e, t, n) {
  const { enabled: r, numPages: o, goToPage: s, resolveBlockPage: a, onAnchorApplied: i, jobId: l, documentId: c, regionsSettled: u = !0 } = e, d = N(s);
  d.current = s;
  const f = N(a);
  f.current = a;
  const p = N(i);
  p.current = i;
  const S = N(n);
  S.current = n, D(() => {
    var g, k;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const y = dh(), m = Ap(y, f.current);
    if (m == null && (y != null && y.blockId) && !u) return;
    const b = zc(y, m, { jobId: l, documentId: c });
    if (t.current === b)
      return;
    if (m == null) {
      t.current = b, (g = S.current) == null || g.call(S);
      return;
    }
    t.current = b, y && ((k = p.current) == null || k.call(p, y, m));
    const v = [];
    let w = 0;
    for (const M of _p)
      w = Math.max(w, M), v.push(
        setTimeout(() => {
          d.current(m);
        }, M)
      );
    return v.push(
      setTimeout(() => {
        var M;
        (M = S.current) == null || M.call(S);
      }, w + Lp)
    ), () => {
      for (const M of v) clearTimeout(M);
    };
  }, [r, o, l, c, t, u]);
}
function Op(e) {
  var s;
  const t = globalThis.window;
  if (!t || typeof ((s = t.history) == null ? void 0 : s.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Dp(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: s,
    syncDebounceMs: a = $p,
    jobId: i,
    documentId: l,
    applyReaderSearch: c
  } = e, u = N(s);
  u.current = s;
  const d = N(c);
  d.current = c;
  const f = N(0);
  D(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const p = setTimeout(() => {
      var b;
      const S = ((b = globalThis.location) == null ? void 0 : b.search) || "", y = bf(S, o, u.current);
      if (f.current = o, y === null) return;
      const m = `${new URLSearchParams(y).get("block_id") || ""}`.trim();
      t.current = zc(
        { blockId: m },
        o,
        { jobId: i, documentId: l }
      ), (d.current || Op)(y);
    }, a);
    return () => clearTimeout(p);
  }, [
    n,
    r,
    o,
    a,
    i,
    l,
    t
  ]);
}
function Bp(e) {
  const t = N(""), [n, r] = I(!1), o = L(() => r(!0), []), s = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  Cp(s, t, o), Dp(e, t, n);
}
const vn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Fp(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function ei(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function Hc(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = ei(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = ei(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function zp(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = Hc(r, t, n);
  if (o === "retry") return e;
  if (o === "ignore")
    return { ...e, lastSeq: t.seq, connection: "live", error: "" };
  const s = new Map(n.items.map((l) => [l.item_id, l])), a = new Map((r == null ? void 0 : r.changedAtSeqById) || []);
  for (const l of t.changed_item_ids)
    s.has(l) && a.set(l, t.seq);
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
function Hp(e) {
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
function Up(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function jp(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Wp(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function qp(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const ti = [250, 500, 1e3, 2e3, 4e3], co = [80, 160, 320, 640, 1e3, 1500], ni = [250, 500, 1e3, 2e3, 4e3, 5e3];
function Yo(e, t) {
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
function Ws(e) {
  return Ef(e) ? `${e.code || ""}`.trim() : "";
}
function or(e, t) {
  const n = Ws(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function Kp(e, t, n, r, o) {
  let s = null;
  for (let a = 0; ; a += 1) {
    try {
      const l = await o.fetchPage(e, t.page_idx, { signal: r });
      if (Hc(n.pagesByPage.get(t.page_idx), t, l) !== "retry")
        return l;
      s = Mf(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (l) {
      if ((l == null ? void 0 : l.name) === "AbortError") throw l;
      s = l;
      const c = Ws(l);
      if (c && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(c)) throw l;
    }
    const i = co[Math.min(a, co.length - 1)];
    if (await Yo(i, r), a >= co.length + 2) throw s;
  }
}
function Xp({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, s] = I(vn), a = N(o), i = N("");
  a.current = o;
  const l = `${e || ""}`.trim(), c = `${t || ""}`.trim().toLowerCase(), u = Bn(c) ? c : "";
  return D(() => {
    if (!n || !l) {
      i.current = "", a.current = vn, s(vn);
      return;
    }
    const d = r === void 0 ? pc() : r, f = i.current === l;
    if (i.current = l, !d) {
      const w = {
        ...f ? a.current : vn,
        connection: u ? "terminal" : "unavailable",
        jobStatus: c,
        error: "实时译文暂不可用"
      };
      a.current = w, s(w);
      return;
    }
    const p = new AbortController();
    let S = !1;
    const y = {
      ...f ? a.current : vn,
      connection: u ? "terminal" : "connecting",
      jobStatus: c,
      error: ""
    };
    a.current = y, s(y);
    const m = (w) => {
      p.signal.aborted || s((g) => {
        const k = w(g);
        return a.current = k, k;
      });
    }, b = async () => {
      let w = 0;
      for (; !p.signal.aborted; )
        try {
          const g = await d.fetchLayout(l, { signal: p.signal });
          S = !0, m((k) => ({
            ...k,
            layoutByPage: Fp(g),
            jobStatus: c,
            error: ""
          }));
          return;
        } catch (g) {
          if ((g == null ? void 0 : g.name) === "AbortError") return;
          const k = Ws(g);
          if (!(k === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !k)) {
            m((T) => ({
              ...T,
              connection: u ? "terminal" : "unavailable",
              jobStatus: c,
              error: or(g, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            m((T) => ({
              ...T,
              connection: "terminal",
              jobStatus: c,
              error: ""
            }));
            return;
          }
          m((T) => ({
            ...T,
            connection: "connecting",
            jobStatus: c,
            error: or(g, "正在等待 OCR 版面数据")
          })), await Yo(ti[Math.min(w, ti.length - 1)], p.signal).catch(() => {
          }), w += 1;
        }
    };
    return (async () => {
      if (await b(), !S || p.signal.aborted) return;
      let w = 0;
      for (; !p.signal.aborted; ) {
        u || m((g) => ({
          ...g,
          connection: g.lastSeq > 0 ? "reconnecting" : "connecting",
          jobStatus: c,
          // 保留已有错误：首页还没提交（lastSeq 为 0）时恰恰是最容易出错的阶段，
          // 此前这里把它清成空串，UI 于是一直显示「连接中」，用户看到的是
          // "正在努力"，实际可能已经在反复失败。
          error: g.error
        }));
        try {
          await d.streamEvents(l, {
            afterSeq: a.current.lastSeq,
            signal: p.signal,
            onEvent: async (g) => {
              if (g.seq <= a.current.lastSeq) return;
              let k;
              try {
                k = await Kp(
                  l,
                  g,
                  a.current,
                  p.signal,
                  d
                );
              } catch (M) {
                if ((M == null ? void 0 : M.name) === "AbortError" || p.signal.aborted) throw M;
                m((T) => ({
                  ...T,
                  lastSeq: Math.max(T.lastSeq, g.seq),
                  error: or(M, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              m((M) => {
                const T = zp(M, g, k);
                return u ? {
                  ...T,
                  connection: "terminal",
                  jobStatus: c
                } : {
                  ...T,
                  jobStatus: c
                };
              }), w = 0;
            }
          });
        } catch (g) {
          if ((g == null ? void 0 : g.name) === "AbortError" || p.signal.aborted) return;
          m((k) => ({
            ...k,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: c,
            error: or(g, "实时译文连接已中断，正在重连")
          }));
        }
        if (p.signal.aborted) return;
        if (u) {
          m((g) => ({
            ...g,
            connection: "terminal",
            jobStatus: c
          }));
          return;
        }
        await Yo(ni[Math.min(w, ni.length - 1)], p.signal).catch(() => {
        }), w += 1;
      }
    })(), () => p.abort();
  }, [n, r, l, u]), o;
}
function Vp(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const s of r) {
    const a = s || {}, i = `${a.value ?? ""}`.trim(), l = Number(a.count) || 0;
    i && l > 0 && o.set(i, l);
  }
  return o;
}
function Yp(e, t = !0) {
  const [n, r] = I(() => /* @__PURE__ */ new Map());
  return D(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const s = et().fetchRevisionGroups;
    if (!s) return;
    let a = !1;
    return s(o).then((i) => {
      !a && i && r(Vp(i));
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]), n;
}
const Jp = 4500;
function Gp(e) {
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
const Zp = /* @__PURE__ */ new Set(["book", "translate"]);
function Uc(e) {
  return !!(e.jobId && e.sourceUrl && Zp.has(e.workflow));
}
function Qp(e) {
  return !!(Uc(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function eg(e = !1) {
  const t = um(), n = Uc({
    jobId: t.jobId,
    sourceUrl: t.sourceUrl,
    workflow: t.workflow
  }), r = Qp({
    jobId: t.jobId,
    sourceUrl: t.sourceUrl,
    translatedUrl: t.translatedUrl,
    jobStatus: t.jobStatus,
    workflow: t.workflow
  }), o = N({ jobId: "", running: !1 });
  o.current.jobId !== t.jobId && (o.current = { jobId: t.jobId, running: !1 });
  const s = `${t.jobStatus || ""}`.trim().toLowerCase();
  s && !Bn(s) && (o.current.running = !0);
  const a = Xp({
    jobId: t.jobId,
    jobStatus: t.jobStatus,
    enabled: n && (r || o.current.running)
  }), { shellRef: i, shellEl: l, shellWidth: c, notesRoom: u, notesFit: d, bindShell: f } = vm(e), p = Yp(t.jobId, !t.sourceOnly), S = Wm({
    documentId: t.documentId,
    jobId: t.jobId
  }), y = `${S}\0${t.jobId}\0${t.sourceUrl}\0${t.translatedUrl}`, { userZoom: m, autoZoom: b, onZoomChange: v, resetZoom: w, setZoomFrame: g } = Ym(t.mode, i, S);
  hp(l, m, v);
  const k = Sm(
    {
      mode: t.mode,
      sourceOnly: t.sourceOnly,
      assetsReady: t.assetsReady,
      sourceUrl: t.sourceUrl,
      translatedUrl: t.translatedUrl,
      sourceFile: t.sourceFile,
      translatedFile: t.translatedFile,
      translatedHtml: !!t.translatedLayout
    },
    { userZoom: m, shellWidth: c, identityKey: y }
  ), M = N(null), { spread: T, toggleSpread: A } = Jm(S, () => {
    var oe;
    return (oe = M.current) == null ? void 0 : oe.call(M);
  }), P = Bm(T, k.compareMode, c), R = P === "off" ? t.mode : `${t.mode}:${P}`, {
    beginModeSwitch: E,
    goToPage: x,
    repinIfRestoring: _
  } = Np(i, {
    primaryPane: k.primaryPane,
    mode: R,
    enabled: !t.boot.loading,
    persistenceKey: S,
    restoreReady: k.primaryNumPages > 0
  });
  M.current = E, D(() => {
    _();
  }, [c, _]);
  const O = Sp(
    i,
    k.compareMode,
    k.rowSyncRevision,
    _
  ), C = yp(
    i,
    k.primaryNumPages,
    !t.boot.loading,
    `${R}-${m}-${k.metricsTick}`,
    k.primaryPane
  ), H = L((oe, de) => {
    var W, te;
    const we = Math.max(
      Number(k.hudNumPages) || 0,
      Number(k.primaryNumPages) || 0,
      Number((W = k.numPagesByPane) == null ? void 0 : W.source) || 0,
      Number((te = k.numPagesByPane) == null ? void 0 : te.translated) || 0
    );
    x(oe, we, de);
  }, [x, k.hudNumPages, k.primaryNumPages, k.numPagesByPane]), [q, Y] = I(null), Q = N(null), ee = L((oe) => {
    Q.current && clearTimeout(Q.current), Y(oe), oe && (Q.current = setTimeout(() => Y(null), Jp));
  }, []);
  D(() => () => {
    Q.current && clearTimeout(Q.current);
  }, []);
  const Z = L((oe) => {
    const de = so(t.regions, oe);
    return de ? La(de, k.primaryPane).page : null;
  }, [t.regions, k.primaryPane]), fe = L((oe, de) => {
    const we = de || k.primaryPane, W = typeof oe == "object" && oe ? `${oe.block_id || ""}`.trim() : "", te = typeof oe == "object" && oe ? `${oe.image_url || ""}`.trim() : "", re = typeof oe == "object" && oe ? oe.page_idx != null ? Number(oe.page_idx) + 1 : oe.page != null ? Number(oe.page) : null : typeof oe == "number" ? oe + 1 : null, ye = vf(t.regions, te, re) || so(t.regions, W) || (typeof oe == "object" ? kf(t.regions, oe) : null);
    let F = ye ? La(ye, we).page : null;
    F == null && (F = Gp(oe)), !(F == null || F < 1) && (ee(ye), H(F, we));
  }, [ee, H, k.primaryPane, t.regions]);
  Bp({
    enabled: !t.boot.loading && !t.boot.failed && t.assetsReady,
    syncEnabled: !t.boot.loading && !t.boot.failed && t.assetsReady,
    numPages: k.hudNumPages || 0,
    currentPage: C,
    goToPage: H,
    resolveBlockPage: Z,
    jobId: t.jobId,
    documentId: t.documentId,
    regionsSettled: t.regionsSettled,
    onAnchorApplied: (oe) => {
      ee(so(t.regions, oe.blockId));
    }
  });
  const { setModeKeepingPage: pe } = mp({
    mode: t.mode,
    setMode: t.setMode,
    beginModeSwitch: E
  });
  D(() => {
    ee(null);
  }, [y, ee]);
  const Se = !t.boot.loading && !t.boot.failed, he = j(() => ({ bindShell: f, shellEl: l, shellWidth: c, notesRoom: u, notesFit: d, shellRef: i }), [f, l, c, u, d, i]), ue = j(() => ({
    sourceUrl: t.sourceUrl,
    translatedUrl: t.translatedUrl,
    sourceFile: t.sourceFile,
    translatedFile: t.translatedFile
  }), [t.sourceUrl, t.translatedUrl, t.sourceFile, t.translatedFile]), $e = j(() => ({
    session: t,
    boot: t.boot,
    sourceOnly: t.sourceOnly,
    mode: t.mode,
    userZoom: m,
    autoZoom: b,
    resetZoom: w,
    setZoomFrame: g,
    onZoomChange: v,
    spread: T,
    layoutSpread: P,
    toggleSpread: A,
    shell: he,
    panes: k,
    sessionFiles: ue,
    rowHeights: O,
    goToPage: H,
    activeRegion: q,
    jumpToAnchor: fe,
    setModeKeepingPage: pe,
    download: t.download,
    showHud: Se,
    viewStateKey: S,
    liveTranslation: a,
    liveTranslationAvailable: r,
    revisedBlocks: p
  }), [t, he, k, ue, O, H, q, fe, pe, Se, m, b, v, w, g, T, P, A, S, a, r, p]);
  return j(() => ({
    ...$e,
    currentPage: C
  }), [$e, C]);
}
const tg = [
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
], ng = [
  {
    title: "翻页",
    items: [
      { actions: ["next-page"], keys: "J · ↓ · PgDn", desc: "下一页" },
      { actions: ["prev-page"], keys: "K · ↑ · PgUp", desc: "上一页" },
      { actions: ["first-page", "last-page"], keys: "Home / End", desc: "首页 / 末页" },
      { actions: [], keys: "← · → · 空格", desc: "「书本」里翻页；空格放大时先往下看一屏，Shift+空格往回" },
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
      { actions: ["spread"], keys: "S", desc: "双页（一行两页，「书本」里是摊开看两页；只在原文、译文里，阅读区太窄时照单页排）" }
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
function rg(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of tg)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function og(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const sg = ".reader-notes-panel";
function Fn(e) {
  return e instanceof Element ? !!e.closest(sg) : !1;
}
function ag(e) {
  const {
    mode: t,
    sourceOnly: n,
    setMode: r,
    userZoom: o,
    onZoomChange: s,
    resetZoom: a,
    currentPage: i,
    numPages: l,
    goToPage: c,
    toggleDocDark: u,
    spread: d = "off",
    toggleSpread: f,
    zoomBook: p,
    enabled: S = !0
  } = e;
  D(() => {
    if (!S)
      return;
    const y = (m) => {
      var w, g;
      if (m.defaultPrevented || m.metaKey || m.ctrlKey || m.altKey || og(m.target) || Fn(m.target))
        return;
      const b = m.key, v = rg(b);
      if (v) {
        if (v.mode) {
          if (n && v.mode !== "source")
            return;
          m.preventDefault(), r(v.mode);
          return;
        }
        if (v.action === "spread") {
          if (!f || t === "compare" || m.repeat) return;
          m.preventDefault(), f();
          return;
        }
        if (v.action === "doc-dark") {
          if (!u || m.repeat) return;
          m.preventDefault(), u();
          return;
        }
        if (!(v.requiresPages && l <= 0)) {
          if (m.preventDefault(), p && v.action.startsWith("zoom-")) {
            v.action === "zoom-reset" ? (w = p.current) == null || w.zoomReset() : (g = p.current) == null || g.zoomBy(v.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (v.action) {
            case "zoom-in":
              s(Ar(o, 1));
              return;
            case "zoom-out":
              s(Ar(o, -1));
              return;
            case "zoom-reset":
              a();
              return;
            case "next-page":
              c(Xa(i, 1, d, l));
              return;
            case "prev-page":
              c(Xa(i, -1, d, l));
              return;
            case "first-page":
              c(1);
              return;
            case "last-page":
              c(l);
              return;
          }
        }
      }
    };
    return window.addEventListener("keydown", y), () => window.removeEventListener("keydown", y);
  }, [
    S,
    t,
    n,
    r,
    o,
    s,
    a,
    i,
    l,
    c,
    u,
    d,
    f,
    p
  ]);
}
const ig = "retainpdf:soft-reader-close";
function lg() {
  return new URL("./index.html", window.location.href).href;
}
function cg() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: ig },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function ug(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function dg() {
  if (!(typeof window > "u") && !cg()) {
    if (ug(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(lg());
  }
}
function fg({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: s
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: s });
}
function hg({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ $(fg, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), dg();
  }, children: [
    /* @__PURE__ */ h(Zl, { className: "reader-close-home-icon", ...ke, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const mg = 3e3, pg = 8;
async function gg(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function yg(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function bg(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = mg;
  const r = [], o = (a, i, l) => {
    const c = [];
    for (let u = 0; u < a.length && n > 0; u += 1) {
      const d = a[u], f = yg(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const p = l ? `${l}.${u}` : `${u}`, S = { id: p, title: f, page: null, level: i, children: [] };
      r.push({ node: S, dest: d.dest }), c.push(S), i < pg && Array.isArray(d.items) && d.items.length && (S.children = o(d.items, i + 1, p));
    }
    return c;
  }, s = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: a, dest: i }) => {
    a.page = await gg(e, i);
  })), s;
}
function qs(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function wg(e, t) {
  let n = null;
  for (const r of qs(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
function vg(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const s of e) {
    const a = Wr(s.target);
    if (!Number.isInteger(a) || a < 1) continue;
    const i = t(a);
    i && i !== s.target || n.set(a, s.isIntersecting);
  }
  const r = [], o = [];
  for (const [s, a] of n) (a ? r : o).push(s);
  return { entering: r, leaving: o };
}
const vt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), kg = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, Sg = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Tg = {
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
}, ri = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function oi(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, s) => ri(o ?? s ?? "", kg)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, s) => ri(o ?? s ?? "", Sg)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Tg[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function Eg(e) {
  return vt(e.translatedBlockText) || vt(e.translated.text) || vt(e.source.text);
}
const Mg = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function xg(e) {
  const t = [];
  for (const n of e) {
    if (!Mg(n)) continue;
    const r = oi(Eg(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const s = t[t.length - 1];
    if (s && s.text === r && s.page === o) continue;
    const a = oi(vt(n.source.text));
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
const Rg = 24, Pg = 60;
function si(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Rg), o = Math.min(e.length, n + t.length + Pg), s = r > 0 ? "…" : "";
  return { snippet: `${s}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: s.length + n - r, length: t.length };
}
function Ig(e, t, n = 200) {
  const r = vt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const s of e) {
    const a = Number(s.source.page);
    if (!Number.isFinite(a) || a < 1) continue;
    const i = vt(s.translatedBlockText) || vt(s.translated.text), l = i ? si(i, r) : null, c = l ?? si(vt(s.source.text), r);
    if (c && (o.push({ itemId: s.itemId, page: a, side: l ? "translated" : "source", ...c }), o.length >= n))
      break;
  }
  return o;
}
function sr(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function Rn(e, t) {
  const n = vt(t).toLowerCase();
  if (!n || !e) return sr(e || "");
  const r = e.toLowerCase();
  let o = "", s = 0;
  for (let a = r.indexOf(n); a >= 0; a = r.indexOf(n, a + n.length))
    o += `${sr(e.slice(s, a))}<mark class="reader-find-mark">${sr(e.slice(a, a + n.length))}</mark>`, s = a + n.length;
  return o + sr(e.slice(s));
}
function Ng(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Ag = /^data-[a-z0-9-]+$/;
function ai(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function _g(e, t, n = "") {
  if (!t.length) return Rn(e, n);
  const r = t.filter((a) => a.end > a.start && a.start >= 0 && a.end <= e.length).map((a, i) => ({ mark: a, order: i })).sort((a, i) => a.mark.start - i.mark.start || a.order - i.order).map(({ mark: a }) => a);
  let o = "", s = 0;
  for (const a of r) {
    if (a.start < s) continue;
    o += Rn(e.slice(s, a.start), n);
    const i = Object.entries(a.attrs ?? {}).filter(([l]) => Ag.test(l)).map(([l, c]) => ` ${l}="${ai(c)}"`).join("");
    o += `<mark class="${ai(a.className)}"${i}>${Rn(e.slice(a.start, a.end), n)}</mark>`, s = a.end;
  }
  return o + Rn(e.slice(s), n);
}
function ze(e) {
  return typeof e == "string" ? e : "";
}
function Lg(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function $g(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Cg(e) {
  return {
    source: ze(e == null ? void 0 : e.source_text) || ze(e == null ? void 0 : e.unit_source_text),
    translated: ze(e == null ? void 0 : e.protected_translated_text) || ze(e == null ? void 0 : e.translated_text)
  };
}
const Og = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function jc(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Dg(e) {
  const t = jc(e).sort((r, o) => ze(r.ts).localeCompare(ze(o.ts)));
  return t.length ? [
    { text: ze(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: ze(r.new_text),
      label: Og[ze(r.source)] || ze(r.source) || "修订",
      ts: ze(r.ts),
      reason: ze(r.reason)
    }))
  ].reverse() : [];
}
function Bg(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Fg(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return ze(r.finished_at) || ze(n.finished_at) || "";
}
function zg(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = jc(e).sort((s, a) => ze(s.ts).localeCompare(ze(a.ts)));
  for (const s of o) {
    const a = new Date(ze(s.ts)).getTime(), i = ze(s.reader_item_id) || ze(s.item_id);
    !i || Number.isNaN(a) || a <= r || n.set(i, ze(s.new_text));
  }
  return n;
}
const Hg = {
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
function Ug(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Hg[ze(n.kind)] || ze(n.kind) || "问题", o = ze(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const jg = /* @__PURE__ */ new Set(["text", "formula"]);
function Kr(e) {
  return jg.has(e);
}
function Wc(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || Kr(je(n));
}
function Wg(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !Kr(je(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const qg = 300, Kg = 72;
function Xg(e, t) {
  if (e.width >= qg && e.height >= Kg)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, s = e.top + e.height + o;
  return t.height - s >= 260 ? { mode: "popout", left: r, width: n, top: s } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const qc = "retainpdf:reader:copies:v1:", Kc = 30, Vg = 2e3;
function Xc() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function Vc(e) {
  const t = e ?? {}, n = `${t.text || ""}`.trim().slice(0, Vg), r = Math.floor(Number(t.page));
  return n && r >= 1 ? { text: n, page: r, pane: t.pane === "translated" ? "translated" : "source", at: `${t.at || ""}` } : null;
}
function Jo(e, t = Xc()) {
  if (!e || !t) return [];
  try {
    const n = JSON.parse(t.getItem(qc + e) || "[]");
    return Array.isArray(n) ? n.flatMap((r) => Vc(r) ?? []).slice(0, Kc) : [];
  } catch {
    return [];
  }
}
function Yg(e, t, { storage: n = Xc(), now: r = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const o = Jo(e, n), s = Vc({ ...t, at: r() });
  if (!s) return o;
  const a = [s, ...o.filter(({ text: i, page: l }) => i !== s.text || l !== s.page)].slice(0, Kc);
  try {
    e && (n == null || n.setItem(qc + e, JSON.stringify(a)));
  } catch {
  }
  return a;
}
const Go = /* @__PURE__ */ new Set();
function Xr(e) {
  for (const t of [...Go]) t(e);
}
function Jg(e) {
  return Go.add(e), () => {
    Go.delete(e);
  };
}
const Gg = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function Zg(e, t, n) {
  return e.flatMap((r) => {
    if (!Gg.has(je(r.region))) return [];
    const o = rt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function ii(e, t, n) {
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
async function Yc(e) {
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
function Qg(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const Jc = "reader-text-hover-words";
function ey(e, { pane: t, touch: n, canEdit: r, canZoom: o, showId: s = !1 }) {
  if (!e) return [];
  const { region: a } = e.highlight, i = je(a), l = s ? ["id"] : [];
  return r && t === "translated" && Kr(i) && l.push("edit"), n && Ps(a, t) && l.push("copy"), o && (n || i !== "text") && l.push("zoom"), l;
}
function ty({ target: e, pane: t = "source", words: n, rect: r, place: o, touch: s = !1, revisedCount: a = 0, onEdit: i, onZoom: l }) {
  const [c, u] = I(null), d = (e == null ? void 0 : e.itemId) || "";
  if (D(() => u(null), [d]), D(() => {
    if (!c) return;
    const v = window.setTimeout(() => u(null), 1200);
    return () => window.clearTimeout(v);
  }, [c]), !e) return null;
  const { region: f, box: p } = e.highlight, S = je(f), y = r || e.rect, m = async (v, w) => {
    await Yc(w) && (v === "copy" && Xr({ text: w, page: p.page, pane: t }), u(v));
  }, b = {
    id: { text: d, label: `复制翻译编号 ${d}`, act: () => {
      m("id", d);
    } },
    edit: { text: "改", label: a > 0 ? `改这段译文（E；改过 ${a} 次）` : "改这段译文（E）", act: () => i == null ? void 0 : i(d) },
    copy: { text: "复制", label: S === "formula" ? "复制 LaTeX" : t === "translated" ? "复制这段译文" : "复制这段原文", act: () => {
      m("copy", Ps(f, t));
    } },
    zoom: { text: "放大", label: S === "figure" ? "放大看（也可以双击图片）" : "放大看这一块", act: () => l == null ? void 0 : l(d) }
  };
  return /* @__PURE__ */ $("div", { className: "reader-text-hover-layer", "data-reader-text-hover-id": d, "data-reader-text-hover-kind": S, children: [
    /* @__PURE__ */ h("span", { className: "reader-text-hover-line", style: { left: y.left, top: y.top, height: y.height }, "aria-hidden": !0 }),
    n.length && o ? /* @__PURE__ */ h("div", { className: Jc, "data-side": o.side, "data-touch": s || void 0, style: { left: o.left, top: o.top }, children: n.map((v) => /* @__PURE__ */ h(
      G,
      {
        className: "reader-text-hover-word",
        "data-word": v,
        "aria-label": c === v ? "已复制" : b[v].label,
        title: b[v].label,
        onPointerDown: (w) => w.stopPropagation(),
        onClick: (w) => {
          w.preventDefault(), w.stopPropagation(), b[v].act();
        },
        children: c === v ? "✓" : b[v].text
      },
      v
    )) }) : null
  ] });
}
function ny(e, t) {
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
function ry(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const s of e.blocks) {
    const a = t.itemsById.get(s.item_id);
    if (!(a != null && a.translated_text)) continue;
    const i = rt(
      ny(e, s),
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
const oy = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', sy = 256, kn = /* @__PURE__ */ new Map();
function ay(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function Gc(e) {
  const t = `${e || ""}`, { text: n, slots: r } = fc(t, { bareLatex: !0 }), o = ay(n), s = nh(o, r);
  if (!r.length)
    return { fallbackHtml: s, richHtml: Promise.resolve(s), hasMath: !1 };
  let a = kn.get(t);
  if (!a && (a = hc(o, r), kn.set(t, a), kn.size > sy)) {
    const i = kn.keys().next().value;
    i !== void 0 && kn.delete(i);
  }
  return { fallbackHtml: s, richHtml: a, hasMath: !0 };
}
function uo(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function bt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function iy(e, t) {
  const n = e.typography, r = bt(t) || 1, o = bt(n == null ? void 0 : n.font_size_pt), s = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), a = e.rect.height / Math.max(1.28, s * 1.18), i = uo(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, l = Math.max(5.5 * r, Math.min(a, i * r)), c = bt(n == null ? void 0 : n.fit_min_font_size_pt), u = bt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (c || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : l
  ), p = o ? o * r : l, S = bt(n == null ? void 0 : n.leading_em), y = [
    bt(n == null ? void 0 : n.padding_top_pt) || 0,
    bt(n == null ? void 0 : n.padding_right_pt) || 0,
    bt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    bt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((m) => m * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || oy,
    fontSizePx: Math.max(d, Math.min(f, p)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: S ? 1 + S : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (uo(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : uo(e.kind) ? "center" : "justify",
    padding: y,
    exact: !!o
  };
}
function ly(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: s } = r, a = /* @__PURE__ */ new Map(), i = (d) => {
    const f = a.get(d);
    if (f !== void 0) return f;
    const { width: p, height: S } = e(d), y = p <= t + 0.5 && S <= n + 0.5;
    return a.set(d, y), y;
  };
  let l = o, c = s, u = Math.min(r.requestedFontSizePx, c);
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
const cy = 512, Sn = /* @__PURE__ */ new Map();
let Zo = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Zo += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Zo += 1;
}));
function uy(e, t, n, r) {
  return [
    Zo,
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
function Ks({ item: e, pageScale: t }) {
  const n = N(null), r = j(
    () => Gc(e.translatedText),
    [e.translatedText]
  ), [o, s] = I(r.fallbackHtml), a = j(
    () => iy(e, t),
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
    const [f, p, S, y] = a.padding, m = Math.max(1, e.rect.width - y - p), b = Math.max(1, e.rect.height - f - S), v = uy(o, m, b, a);
    let w = Sn.get(v);
    if (w === void 0 && (w = ly(
      (g) => (d.style.fontSize = `${g}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      m,
      b,
      {
        minFontSizePx: a.minFontSizePx,
        maxFontSizePx: a.maxFontSizePx,
        requestedFontSizePx: a.fontSizePx,
        exact: a.exact
      }
    ), Sn.set(v, w), Sn.size > cy)) {
      const g = Sn.keys().next().value;
      g !== void 0 && Sn.delete(g);
    }
    d.style.fontSize = `${w.toFixed(2)}px`;
  }, [o, e.rect.height, e.rect.width, a]);
  const [i, l, c, u] = a.padding;
  return /* @__PURE__ */ h(
    "div",
    {
      className: `reader-live-translation-item${e.changedNow ? " is-changed" : ""}`,
      "data-live-translation-item": e.itemId,
      "data-live-translation-kind": e.kind,
      "data-live-translation-status": e.status,
      "data-live-translation-typography": a.exact ? "typst" : "fitted",
      style: {
        ...e.rect,
        padding: `${i}px ${l}px ${c}px ${u}px`
      },
      children: /* @__PURE__ */ h(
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
function dy({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = j(
    () => ry(e, t, n, r),
    [r, e, t, n]
  );
  return o.length ? /* @__PURE__ */ h(
    "div",
    {
      className: "reader-live-translation-overlay",
      "data-live-translation-page": e == null ? void 0 : e.page_idx,
      "data-live-translation-generation": t == null ? void 0 : t.generation,
      "aria-hidden": "true",
      children: o.map((s) => /* @__PURE__ */ h(
        Ks,
        {
          item: s,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${s.itemId}:${s.changedAtSeq}`
      ))
    }
  ) : null;
}
const fy = dn(dy);
function hy({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((s) => t.has(s.itemId) && s.itemId !== r);
  return o.length ? /* @__PURE__ */ h("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((s) => {
    const a = s.highlight.pageSize.width;
    return /* @__PURE__ */ $("div", { className: "reader-edited-block", "data-reader-edited-id": s.itemId, children: [
      /* @__PURE__ */ h(
        Ks,
        {
          item: {
            itemId: s.itemId,
            translatedText: t.get(s.itemId) || "",
            status: "edited",
            kind: je(s.highlight.region),
            sourceText: s.highlight.box.text || "",
            rect: s.rect,
            changedAtSeq: 0,
            changedNow: !1
          },
          pageScale: a > 0 ? n / a : 1
        }
      ),
      /* @__PURE__ */ h("span", { className: "reader-edited-badge", style: { left: s.rect.left, top: s.rect.top }, children: "待排版" })
    ] }, s.itemId);
  }) }) : null;
}
const my = dn(hy), Pn = 28, li = 22, ci = 10, Rt = 2, zn = (e) => e.left + e.width, Qo = (e) => e.top + e.height, fo = (e, t) => Math.min(zn(e), zn(t)) - Math.max(e.left, t.left) > 1 && Math.min(Qo(e), Qo(t)) - Math.max(e.top, t.top) > 1, py = (e) => e.height > 40 && e.height > e.width * 2.5;
function gy({ frame: e, others: t, glyphs: n = [], pageWidth: r, count: o }) {
  const s = [...t.filter((c) => !fo(c, e)), ...n.filter((c) => c.width > 0 && c.height > 0 && !py(c) && !fo(c, e))], a = (c) => !s.some((u) => fo({ left: c, top: e.top, width: Pn, height: o * li }, u)), i = Math.max(Rt, e.left - ci - Pn);
  if (i + Pn + Rt <= e.left && a(i)) return { side: "left", left: i, top: e.top };
  const l = Math.min(r - Rt - Pn, zn(e) + ci);
  return l >= zn(e) + Rt && a(l) ? { side: "right", left: l, top: e.top } : { side: "over", left: Math.max(0, e.left), top: Math.max(0, e.top - li) };
}
function yy(e, { side: t, left: n }, r, o) {
  return t === "over" || o < e.top - Rt || o > Qo(e) + Rt ? !1 : t === "left" ? r >= n && r <= e.left + Rt : r >= zn(e) - Rt && r <= n + Pn;
}
const ho = (e) => e.left + e.width, mo = (e) => e.top + e.height;
function by(e, t, n = 3, r = 6) {
  let o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0;
  for (const c of t) {
    if (c.width <= 0 || c.height <= 0) continue;
    const u = c.left + c.width / 2, d = c.top + c.height / 2;
    u < e.left || u > ho(e) || d < e.top || d > mo(e) || (o = Math.min(o, c.left), s = Math.min(s, c.top), a = Math.max(a, ho(c)), i = Math.max(i, mo(c)));
  }
  if (!Number.isFinite(o)) return e;
  const l = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, s - n),
    width: 0,
    height: 0
  };
  return l.width = Math.min(ho(e) + r, a + n) - l.left, l.height = Math.min(mo(e) + r, i + n) - l.top, l.width * l.height < e.width * e.height * 0.3 && l.height < 24 ? e : l;
}
function wy(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function vy(e, t, n, r, o) {
  const [s, a] = I(null);
  return Ie(() => {
    if (!t) {
      a(null);
      return;
    }
    const i = e.current, l = i ? wy(i) : [], c = je(t.highlight.region) === "figure", u = l.length && !c ? by(t.rect, l) : t.rect, d = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect);
    a({ rect: u, place: gy({ frame: u, others: d, glyphs: l, pageWidth: r, count: Math.max(1, o) }) });
  }, [o, e, r, t, n]), s && t ? s : null;
}
function Vr(e) {
  return e.isComposing || e.keyCode === 229;
}
function ky({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [s, a] = I(null), [i, l] = I(!1), [c, u] = I([]), [d, f] = I(""), [p, S] = I(""), [y, m] = I(!1), [b, v] = I(null), [w, g] = I([]), k = r.drafts, M = r.generation, T = L(async (E, x) => {
    if (e)
      try {
        u(Dg(await e.fetchRevisions(E, x)));
      } catch {
        u([]);
      }
  }, [e]);
  D(() => {
    if (a(null), u([]), v(null), g([]), S(""), !e || !t || !n) return;
    let E = !1;
    return l(!0), e.loadItem(t, n).then((x) => {
      if (E) return;
      const _ = x == null ? void 0 : x.item;
      if (!_) throw new Error("找不到这一段的译文。");
      const O = `${(x == null ? void 0 : x.item_id) || n}`, { source: C, translated: H } = Cg(_);
      a({ readerItemId: n, itemId: O, source: C, current: H }), f(k.get(n) ?? H);
    }).catch((x) => {
      E || v({ tone: "error", message: (x == null ? void 0 : x.message) || "读取这段译文失败。" });
    }).finally(() => {
      E || l(!1);
    }), T(t, n), () => {
      E = !0;
    };
  }, [e, t, n, T]);
  const A = L((E) => {
    f(E), n && k.set(n, E);
  }, [n, k]), P = L(async (E, x) => {
    if (!e || !s || y) return !1;
    const _ = E ?? d;
    if (!_.trim()) return !1;
    m(!0), v(null), g([]);
    try {
      const O = await e.revise(t, s.itemId, {
        translated_text: _,
        source: "user",
        reason: (x ?? p).trim() || "在阅读页手动修改",
        ...M.current != null ? { expected_generation: M.current } : {}
      }), C = Number(O == null ? void 0 : O.generation);
      return Number.isFinite(C) && (M.current = C), k.delete(s.readerItemId), a({ ...s, current: _ }), f(_), S(""), (O == null ? void 0 : O.changed) === !1 ? v({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(s.readerItemId, _), v({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), T(t, s.readerItemId), !0;
    } catch (O) {
      const C = O;
      return (C == null ? void 0 : C.reason) === "generation_mismatch" && (M.current = null), v({ tone: "error", message: (C == null ? void 0 : C.message) || "保存失败，请稍后再试。" }), g(Ug(C == null ? void 0 : C.issues)), !1;
    } finally {
      m(!1);
    }
  }, [e, s, y, d, p, t, o, T, k, M]), R = L(() => {
    n && k.delete(n);
  }, [n, k]);
  return {
    loading: i,
    loaded: (s == null ? void 0 : s.readerItemId) === n ? s : null,
    history: c,
    draft: d,
    setDraft: A,
    reason: p,
    setReason: S,
    saving: y,
    status: b,
    issues: w,
    save: P,
    discardDraft: R
  };
}
const Zc = "reader-inline-edit";
function Sy({ text: e }) {
  const [t, n] = I("");
  return D(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const s = Gc(e);
      n(s.fallbackHtml), s.richHtml.then((a) => {
        r && n(a);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ $("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ h("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ h("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function Ty({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: s
}) {
  var R;
  const a = e.itemId, i = ky({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: a,
    memory: n.memory,
    onSaved: n.markSaved
  }), [l, c] = I(!1), [u, d] = I(!1), f = N(null), p = Xg(e.rect, t), S = j(() => Wg(o), [o]), y = S.indexOf(a), { loaded: m } = i, b = i.saving || i.loading, v = n.blockedReason, w = !m || i.draft === m.current, { close: g, select: k } = n, M = L((E) => {
    const x = S[y + E];
    x && (k(x), s == null || s(x));
  }, [S, y, k, s]), T = L(() => {
    i.discardDraft(), g();
  }, [i, g]), A = L(async (E, x) => {
    await i.save(E, x) && g();
  }, [i, g]);
  D(() => {
    const E = (x) => {
      !x.altKey || x.key !== "ArrowUp" && x.key !== "ArrowDown" || (x.preventDefault(), M(x.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", E), () => window.removeEventListener("keydown", E);
  }, [M]), Ie(() => {
    const E = f.current;
    if (!E) return;
    E.style.height = "auto";
    const x = p.mode === "inline" ? p.minHeight : 0;
    E.style.height = `${Math.max(x, E.scrollHeight + 2)}px`;
  }, [i.draft, m, p.mode, p.mode === "inline" ? p.minHeight : 0]);
  const P = p.mode === "inline" ? { left: p.left, top: p.top, width: p.width } : { left: p.left, width: p.width, top: p.top, bottom: p.bottom };
  return /* @__PURE__ */ $(Ne, { children: [
    p.mode === "popout" ? /* @__PURE__ */ h("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ $(
      "div",
      {
        className: `${Zc} is-${p.mode}`,
        style: P,
        role: "group",
        "aria-label": `改第 ${((R = n.target) == null ? void 0 : R.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": a,
        "data-inline-edit-mode": p.mode,
        onPointerDown: (E) => E.stopPropagation(),
        children: [
          r && (m != null && m.source) ? /* @__PURE__ */ h(
            G,
            {
              className: `reader-inline-edit-source${l ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: l ? "收起原文" : "展开原文",
              onClick: () => c((E) => !E),
              children: m.source
            }
          ) : null,
          v ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: v }) : null,
          i.loading ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          m ? /* @__PURE__ */ h(
            Gn,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: b || !!v,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (E) => i.setDraft(E.target.value),
              onKeyDown: (E) => {
                E.key === "Enter" && (E.metaKey || E.ctrlKey) ? (E.preventDefault(), w || A()) : E.key === "Escape" && (E.preventDefault(), T());
              }
            }
          ) : null,
          m ? /* @__PURE__ */ h(Sy, { text: i.draft }) : null,
          /* @__PURE__ */ $("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h(Ct, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: y <= 0, onClick: () => M(-1), children: /* @__PURE__ */ h(If, { ...Re, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(Ct, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: y < 0 || y >= S.length - 1, onClick: () => M(1), children: /* @__PURE__ */ h(Nf, { ...Re, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              Zn,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: b || !!v || !m,
                onChange: (E) => i.setReason(E.target.value),
                onKeyDown: (E) => {
                  Vr(E.nativeEvent) || (E.key === "Enter" ? (E.preventDefault(), w || A()) : E.key === "Escape" && (E.preventDefault(), T()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ $(
              G,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((E) => !E),
                children: [
                  /* @__PURE__ */ h(Af, { ...Re, "aria-hidden": !0 }),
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
                disabled: b || !!v || w || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  A();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ h("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ h("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((E) => /* @__PURE__ */ h("li", { children: E }, E)) }) : null,
          u && m && i.history.length ? /* @__PURE__ */ h("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((E, x) => {
            const _ = E.text === m.current, O = [Bg(E.ts), E.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ $("li", { "data-block-edit-history": E.label, "data-current": _ ? "true" : void 0, children: [
              /* @__PURE__ */ $("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ $("span", { children: [
                  O,
                  _ ? "（现在用的）" : "",
                  E.reason ? ` · ${E.reason}` : ""
                ] }),
                _ ? null : /* @__PURE__ */ h(
                  G,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: b || !!v,
                    onClick: () => {
                      A(E.text, `回到「${O.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ h("p", { className: "reader-inline-edit-history-text", children: E.text })
            ] }, `${E.ts}:${x}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const ui = 6e3;
function Qc(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), s = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: s - r };
}
function eu(e, t, n, r) {
  const o = e.width * t.width, s = e.height * t.height;
  let a = n * r / Math.max(1, o);
  const i = Math.max(o, s) * a;
  return i > ui && (a *= ui / i), {
    scale: a,
    offsetX: -e.left * t.width * a,
    offsetY: -e.top * t.height * a,
    canvasWidth: Math.max(1, Math.round(o * a)),
    canvasHeight: Math.max(1, Math.round(s * a)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (s / Math.max(1, o)))
  };
}
function er({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: s
}) {
  const a = N(null), [i, l] = I({ status: "loading", cssHeight: 0 }), c = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return D(() => {
    let u = !1, d = null;
    return l((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const p = f.getViewport({ scale: 1 }), S = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), y = eu(n, p, r, S), m = a.current, b = m == null ? void 0 : m.getContext("2d");
        if (!m || !b) return;
        m.width = y.canvasWidth, m.height = y.canvasHeight, l({ status: "loading", cssHeight: y.cssHeight });
        const v = f.getViewport({ scale: y.scale, offsetX: y.offsetX, offsetY: y.offsetY }), w = f.render({ canvasContext: b, viewport: v });
        d = w, await w.promise, u || l({ status: "ready", cssHeight: y.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && l((p) => ({ status: "error", cssHeight: p.cssHeight }));
      }
    })(), () => {
      u = !0, d == null || d.cancel();
    };
  }, [e, c]), /* @__PURE__ */ $(
    "div",
    {
      className: `reader-region-canvas${o ? ` ${o}` : ""}`,
      "data-status": i.status,
      style: { width: r, height: i.cssHeight || void 0 },
      children: [
        /* @__PURE__ */ h("canvas", { ref: a, role: "img", "aria-label": s ?? `第 ${t} 页的一块`, style: { width: r, height: i.cssHeight || void 0 } }),
        i.status === "error" ? /* @__PURE__ */ h("p", { className: "reader-region-canvas-error", children: "这一块没画出来。" }) : null
      ]
    }
  );
}
const Ey = 1600, Yr = { left: 0, top: 0, width: 1, height: 1 };
function tu(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function My(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (c) => Math.min(1, Math.max(0, (c - e.left) / e.width)), o = (c) => Math.min(1, Math.max(0, (c - e.top) / e.height)), s = Math.min(r(t.x), r(n.x)), a = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), l = Math.max(o(t.y), o(n.y));
  return a - s < 0.02 || l - i < 0.02 ? null : { left: s, top: i, width: a - s, height: l - i };
}
async function xy(e, t, n = Yr, r = Ey) {
  const o = await e.getPage(t), s = eu(n, o.getViewport({ scale: 1 }), r, 1), a = document.createElement("canvas");
  a.width = s.canvasWidth, a.height = s.canvasHeight;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, a.width, a.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: s.scale, offsetX: s.offsetX, offsetY: s.offsetY }) }).promise, tu(a);
}
async function Ry(e, t = Yr) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), s = Math.max(1, Math.round(t.height * e.height)), a = document.createElement("canvas");
  a.width = o, a.height = s;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, s, 0, 0, o, s), tu(a);
}
function Py(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function nu(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const Tn = /* @__PURE__ */ new Map(), Iy = 512;
function di(e) {
  let t = Tn.get(e);
  if (!t && (t = rh(e, !1).then(nu), Tn.set(e, t), Tn.size > Iy)) {
    const n = Tn.keys().next().value;
    n !== void 0 && Tn.delete(n);
  }
  return t;
}
function Ny(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const fi = "rgb(40, 110, 215)", Ay = 70, _y = 1400, Ly = 520, $y = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function Cy(e) {
  if ($y() || typeof e.animate != "function") return;
  const t = Ny(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var s;
    (s = r.animate) == null || s.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: fi }, { color: fi, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function Oy(e, t, n) {
  return !t || !n ? di(e) : n(t).then((r) => nu(r) ?? di(e));
}
function Dy({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: s = !1, loadMath: a, fontByKey: i, findTerm: l = "", textMarks: c }) {
  const u = j(() => {
    const m = /* @__PURE__ */ new Map(), b = [...e.blocks, ...e.tables.flatMap((v) => v.blocks)];
    for (const v of b) for (const w of v.lines) for (const g of w.items) "tex" in g && m.set(g.tex, g.svg);
    return [...m];
  }, [e]), [d, f] = I(() => /* @__PURE__ */ new Map());
  D(() => {
    let m = !0;
    return Promise.all(u.map(async ([b, v]) => [b, await Oy(b, v, a)])).then((b) => {
      m && f(new Map(b));
    }), () => {
      m = !1;
    };
  }, [u, a]);
  const p = Date.now() - o < 1500, S = N(null);
  D(() => {
    const m = S.current;
    if (!s || !m || typeof IntersectionObserver > "u") return;
    const b = [...m.querySelectorAll(".reader-layout-block")];
    for (const g of b) g.removeAttribute("data-risen");
    const v = /* @__PURE__ */ new Set(), w = new IntersectionObserver((g) => {
      for (const k of g) {
        if (!k.isIntersecting) continue;
        const M = k.target;
        M.setAttribute("data-risen", "run"), w.unobserve(M);
        const T = M.querySelectorAll(".reader-layout-line").length, A = setTimeout(() => {
          v.delete(A), M.setAttribute("data-risen", "done");
        }, Math.min(T * Ay, _y) + Ly + 100);
        v.add(A);
      }
    }, { threshold: 0.2 });
    for (const g of b) w.observe(g);
    return () => {
      w.disconnect();
      for (const g of v) clearTimeout(g);
    };
  }, [s, e]);
  const y = (m) => {
    var b;
    `${((b = globalThis.getSelection) == null ? void 0 : b.call(globalThis)) || ""}`.trim() || Cy(m.currentTarget);
  };
  return /* @__PURE__ */ $(
    "svg",
    {
      ref: S,
      className: `reader-layout-page${s ? " is-char-rise" : ""}`,
      "data-html-page": e.index + 1,
      viewBox: `0 0 ${e.width} ${e.height}`,
      width: t,
      height: n,
      preserveAspectRatio: "none",
      style: { fontFamily: r },
      children: [
        e.erase.map((m, b) => /* @__PURE__ */ h("rect", { x: m.rect[0], y: m.rect[1], width: m.rect[2] - m.rect[0], height: m.rect[3] - m.rect[1], fill: bn(m.fill) }, `erase:${b}`)),
        e.covers.map((m, b) => /* @__PURE__ */ h(
          "rect",
          {
            x: m.rect[0],
            y: m.rect[1],
            width: m.rect[2] - m.rect[0],
            height: m.rect[3] - m.rect[1],
            fill: bn(m.fill)
          },
          `${m.block}:${b}`
        )),
        e.tables.flatMap((m) => [
          ...(m.cover ? [m.cover] : []).map((b) => /* @__PURE__ */ h("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: bn(b.fill) }, `${m.id}:cover`)),
          ...m.rules.map((b, v) => /* @__PURE__ */ h("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: bn(b.fill) }, `${m.id}:rule:${v}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((m) => m.blocks)].map((m, b) => {
          const v = bn(m.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${p ? " is-arriving" : ""}`,
              "data-html-block": m.id,
              fill: v,
              fontSize: m.fontSize,
              fontWeight: m.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": b, color: v },
              children: m.lines.map((w, g) => /* @__PURE__ */ $("g", { className: "reader-layout-line", style: { "--l": g }, children: [
                l ? By(w, l).map(([k, M], T) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: k,
                    y: w.baseline - m.fontSize * 0.9,
                    width: M - k,
                    height: m.fontSize * 1.2,
                    rx: m.fontSize * 0.15
                  },
                  `find:${T}`
                )) : null,
                w.items.map((k, M) => {
                  const T = `${g}:${M}`;
                  if ("tex" in k) {
                    const A = d.get(k.tex);
                    if (!A) return null;
                    const P = qh(k, w.baseline, m.fontSize);
                    return /* @__PURE__ */ h(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: k.x,
                        y: P.y,
                        width: P.width,
                        height: P.height,
                        viewBox: A.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": k.tex,
                        "data-baseline": w.baseline,
                        onClick: y,
                        dangerouslySetInnerHTML: { __html: A.inner }
                      },
                      T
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
                    T
                  );
                }),
                c ? Fy(w, c, e.index + 1).map(({ mark: k, x0: M, x1: T }, A) => /* @__PURE__ */ $(
                  "g",
                  {
                    className: k.className,
                    ...k.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: M, y: w.baseline - m.fontSize * 0.9, width: T - M, height: m.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: M, x2: T, y1: w.baseline + m.fontSize * 0.18, y2: w.baseline + m.fontSize * 0.18 })
                    ]
                  },
                  `mark:${A}`
                )) : null
              ] }, g))
            },
            `${m.id}:${o}:${s ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function By(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Xs(e), o = r.toLowerCase(), s = [];
  for (let a = o.indexOf(n); a >= 0; a = o.indexOf(n, a + n.length))
    s.push(ru(e, a, a + n.length));
  return s;
}
function Xs(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function ru(e, t, n) {
  const { starts: r } = Xs(e), o = (a) => {
    const i = e.items[a + 1], l = e.items[a];
    return i ? i.x : Math.max(e.x + e.width, l.x);
  }, s = (a) => {
    let i = 0;
    for (let l = 0; l < r.length; l += 1) r[l] <= a && (i = l);
    return i;
  };
  return [e.items[s(t)].x, o(s(Math.max(t, n - 1)))];
}
function Fy(e, t, n) {
  if (!e.items.length) return [];
  const { text: r } = Xs(e);
  return t(r, { page: n, pane: "translated" }).filter((o) => o.end > o.start && o.start >= 0 && o.end <= r.length).map((o) => {
    const [s, a] = ru(e, o.start, o.end);
    return { mark: o, x0: s, x1: a };
  });
}
function Vs({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: s, charRise: a, backgroundPdf: i, findTerm: l, textMarks: c, coverWhileLoading: u = !1 }) {
  var w;
  const [d, f] = I(null), p = e.pages.has(t);
  D(() => {
    if (!p) return;
    let g = !0;
    return e.loadPage(t).then((k) => {
      g && f({ source: e, page: t, data: k });
    }), () => {
      g = !1;
    };
  }, [e, t, p]);
  const S = j(() => new Map(e.fonts.flatMap((g) => g.key ? [[g.key, g.family]] : [])), [e]), y = j(() => (g) => e.loadMath(g), [e]);
  if (!p) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const b = d.data;
  if (!b) return null;
  const v = ((w = e.background) == null ? void 0 : w.pageFor(t)) ?? null;
  return /* @__PURE__ */ $(Ne, { children: [
    i && v ? /* @__PURE__ */ h(er, { pdf: i, page: v, region: Yr, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      Dy,
      {
        page: b,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: s,
        charRise: a,
        loadMath: y,
        fontByKey: S,
        findTerm: l,
        textMarks: c
      }
    )
  ] });
}
const ou = qt(null), su = qt(null);
function zy({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(ou.Provider, { value: e, children: /* @__PURE__ */ h(su.Provider, { value: t, children: n }) });
}
function tt() {
  return kt(ou);
}
function pn() {
  return kt(su);
}
const au = 1.414;
function Hy({
  pageNumber: e,
  width: t,
  devicePixelRatio: n,
  pane: r,
  active: o = !1,
  textLayer: s = !0,
  syncedMinHeight: a = 0,
  onMetrics: i,
  cachedAspect: l,
  onAspectChange: c,
  sentinelRef: u,
  regionHighlight: d = null,
  regionTargets: f = [],
  hoveredRegionId: p,
  onHoverRegion: S,
  liveTranslationLayout: y,
  liveTranslationPage: m,
  showLiveTranslation: b = r === "source",
  liveTranslationMissing: v = !1
}) {
  var Ee, Ae;
  const w = tt(), g = w == null ? void 0 : w.revisedBlocks, k = w == null ? void 0 : w.blockEdit, M = k == null ? void 0 : k.pendingEdits, T = w == null ? void 0 : w.editBlock, A = (w == null ? void 0 : w.findTerm) || "", P = r === "translated" ? "translated" : w != null && w.compareVersion ? "compare" : "source", R = r === "translated" ? (w == null ? void 0 : w.translatedLayout) ?? null : null, E = !!(R != null && R.source.pages.has(e)), x = w == null ? void 0 : w.textMarks, _ = j(
    () => x ? ({ str: X }) => _g(X, x(X, { page: e, pane: P }), A) : A ? ({ str: X }) => Rn(X, A) : void 0,
    [A, x, e, P]
  ), O = N(l ?? au), [C, H] = I(O.current);
  D(() => {
    l != null && Math.abs(l - O.current) >= 1e-3 && (O.current = l, H(l));
  }, [l]);
  const q = N(u);
  q.current = u;
  const Y = N(null), Q = N((X) => {
    var ae;
    Y.current = X, (ae = q.current) == null || ae.call(q, X);
  }).current, ee = N(null), Z = N(`${t}@${n}`);
  Ie(() => {
    const X = `${t}@${n}`;
    Z.current !== X && (Z.current = X, o && jy(Y.current, ee.current));
  }, [o, n, t]), D(() => {
    o || po(ee.current);
  }, [o]), D(() => () => po(ee.current), []);
  const fe = Math.max(120, Math.floor(t * C)), pe = Math.max(fe, Math.ceil(a || 0)), Se = rt(d, t, fe), he = j(
    () => Zg(f, t, fe),
    [fe, f, t]
  ), [ue, $e] = I(null), oe = typeof S == "function", de = oe ? p ?? null : ue, we = (X) => {
    oe ? X !== (p ?? null) && (S == null || S(X)) : $e((ae) => ae === X ? ae : X);
  }, W = j(
    () => he.find((X) => X.itemId === de) || null,
    [de, he]
  ), te = r === "translated" && ((Ee = k == null ? void 0 : k.target) == null ? void 0 : Ee.itemId) || "", re = j(
    () => te && he.find((X) => X.itemId === te) || null,
    [te, he]
  ), [ye, F] = I(!1), [B] = I(() => Qg()), V = o && !(w != null && w.pointerTaken) && (W == null ? void 0 : W.itemId) !== (re == null ? void 0 : re.itemId) ? W : null, le = r === "translated" ? "translated" : "source", K = ey(V, { pane: le, touch: ye, canEdit: !!T, canZoom: !!(w != null && w.zoomBlock), showId: B }), J = vy(Y, V, he, t, K.length), se = (X) => {
    var Be, Pe, qe, Ue;
    if (X.pointerType === "touch") return;
    if (F(!1), w != null && w.pointerTaken) {
      we(null);
      return;
    }
    if (X.buttons !== 0) {
      we(null);
      return;
    }
    if ((Pe = (Be = X.target) == null ? void 0 : Be.closest) != null && Pe.call(Be, `.${Jc}`) || (Ue = (qe = X.target) == null ? void 0 : qe.closest) != null && Ue.call(qe, `.${Zc}`)) return;
    const ae = X.currentTarget.getBoundingClientRect(), be = X.clientX - ae.left, Me = X.clientY - ae.top;
    if (K.length && J && yy(J.rect, J.place, be, Me)) return;
    const Te = ii(he, be, Me);
    we((Te == null ? void 0 : Te.itemId) || null);
  }, ce = (X) => {
    if (X.pointerType === "mouse") return;
    F(!0);
    const ae = X.currentTarget.getBoundingClientRect(), be = ii(
      he,
      X.clientX - ae.left,
      X.clientY - ae.top
    );
    we((be == null ? void 0 : be.itemId) || null);
  }, ve = (X) => {
    !Number.isFinite(X) || X <= 0 || Math.abs(O.current - X) < 1e-3 || (O.current = X, H(X), c == null || c(e, X));
  };
  return /* @__PURE__ */ $(
    "div",
    {
      ref: Q,
      [Ce]: e,
      [Le]: r,
      [jr]: fe,
      className: Ds,
      onPointerMoveCapture: se,
      onPointerDown: ce,
      onDoubleClick: (X) => {
        const ae = w == null ? void 0 : w.zoomBlock;
        !ae || w != null && w.pointerTaken || !W || je(W.highlight.region) === "figure" && (X.preventDefault(), ae(W.itemId));
      },
      onPointerLeave: (X) => {
        X.pointerType === "mouse" && we(null);
      },
      style: {
        width: t,
        height: pe,
        minHeight: pe
      },
      children: [
        o ? /* @__PURE__ */ h(
          df,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: s && !E,
            customTextRenderer: _,
            renderAnnotationLayer: !1,
            className: xc,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: Nr,
                style: { width: t, height: fe }
              }
            ),
            onLoadSuccess: (X) => {
              try {
                const ae = X.getViewport({ scale: 1 });
                if (ae.width > 0) {
                  const be = ae.height / ae.width;
                  ve(be);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              po(ee.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: Nr,
            style: { width: t, height: fe },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ h("div", { ref: ee, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        Se ? /* @__PURE__ */ h(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: Se,
            "aria-hidden": "true"
          }
        ) : null,
        o && s && b ? /* @__PURE__ */ h(
          fy,
          {
            layoutPage: y,
            pageState: m,
            width: t,
            height: fe
          }
        ) : null,
        o && b && v ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (M != null && M.size) ? /* @__PURE__ */ h(my, { targets: he, edits: M, width: t, excludeId: re == null ? void 0 : re.itemId }) : null,
        o && re && k ? /* @__PURE__ */ h(
          Ty,
          {
            target: re,
            page: { width: t, height: fe },
            edit: k,
            showSource: !!(w != null && w.editShowsSource),
            regions: w == null ? void 0 : w.regions,
            jumpToBlock: w == null ? void 0 : w.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (g != null && g.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: he.filter((X) => g.has(X.itemId)).map((X) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": X.itemId,
            style: { left: X.rect.left, top: X.rect.top, height: X.rect.height }
          },
          X.itemId
        )) }) : null,
        o && R && E ? /* @__PURE__ */ h(
          Vs,
          {
            source: R.source,
            page: e,
            width: t,
            height: fe,
            fontFamily: R.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: A,
            textMarks: x,
            coverWhileLoading: !0
          }
        ) : null,
        (Ae = w == null ? void 0 : w.pageLayers) == null ? void 0 : Ae.map((X) => /* @__PURE__ */ h(Dr, { children: X.render({ page: e, width: t, height: fe, pane: P, active: o }) }, X.id)),
        /* @__PURE__ */ h(
          ty,
          {
            target: V,
            pane: le,
            words: K,
            rect: J == null ? void 0 : J.rect,
            place: J == null ? void 0 : J.place,
            touch: ye,
            revisedCount: W && (g == null ? void 0 : g.get(W.itemId)) || 0,
            onEdit: T,
            onZoom: w == null ? void 0 : w.zoomBlock
          }
        )
      ]
    }
  );
}
const Uy = dn(Hy);
function jy(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function po(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const go = 5, Wy = "120% 0px", qy = 120, Ky = "25% 0px";
let hi = 1;
const mi = /* @__PURE__ */ new WeakMap();
function Xy(e) {
  if (!e) return 0;
  const t = mi.get(e);
  if (t) return t;
  const n = hi;
  return hi += 1, mi.set(e, n), n;
}
function Vy() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const Yy = cf(
  function({
    pane: t,
    url: n = "",
    preloadedFile: r = null,
    userZoom: o = 1,
    visible: s = !0,
    emptyLabel: a = "暂无 PDF",
    scrollRoot: i = null,
    pageWidthOverride: l = null,
    spread: c = "off",
    rowHeights: u,
    onMetrics: d,
    onLoadSuccess: f,
    onOutline: p,
    onDocument: S,
    onMissingPart: y,
    onLoadError: m,
    onNumPagesChange: b,
    activeRegion: v = null,
    regions: w = [],
    readerMetadata: g = null,
    hoveredRegionId: k = null,
    onHoverRegion: M,
    liveTranslation: T,
    showLiveTranslation: A = t === "source",
    liveTranslationPendingLabel: P = "",
    paneAction: R
  }, E) {
    bc();
    const { file: x, loading: _, error: O } = xh(n, r), C = `${n}\0${Xy(x)}`, H = N(C);
    H.current = C;
    const [q, Y] = I(null), Q = j(() => {
      const z = vh(x);
      if (!z) return null;
      if ("ranged" in z) {
        const ne = yc(z.ranged, {
          onFailure: () => Y({ identity: C, retry: ne.retry })
        });
        return { range: ne };
      }
      return z;
    }, [x, n]), ee = (q == null ? void 0 : q.identity) === C ? q : null, [Z, fe] = I(0), pe = Z > 0;
    D(() => {
      if (!(!ee || !y))
        return y(t, { opened: pe, retry: () => {
          Y(null), ee.retry();
        } }), () => y(t, null);
    }, [ee, y, pe, t]);
    const [Se, he] = I(""), [ue, $e] = I(null), [oe, de] = I(480), we = N(null), W = N(0), te = j(() => Vy(), []), re = j(() => ({
      cMapUrl: cn().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: cn().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: gc,
      disableAutoFetch: !0
    }), []);
    Rs(E, () => ue, [ue]), D(() => {
      const z = (ge) => {
        W.current = ge, de(ge);
      }, ne = (ge) => {
        const Oe = $m(ge, W.current);
        if (Oe !== "ignore") {
          if (we.current && clearTimeout(we.current), Oe === "immediate") {
            z(ge);
            return;
          }
          we.current = setTimeout(() => z(ge), Hs);
        }
      }, ie = !!(l && l >= 80);
      ne(ie ? l : (i == null ? void 0 : i.clientWidth) || 0);
      const _e = !ie && i && typeof ResizeObserver < "u" ? new ResizeObserver((ge) => {
        var Oe, Ke;
        ne(((Ke = (Oe = ge[0]) == null ? void 0 : Oe.contentRect) == null ? void 0 : Ke.width) ?? i.clientWidth);
      }) : null;
      return _e && i && _e.observe(i), () => {
        _e == null || _e.disconnect(), we.current && clearTimeout(we.current);
      };
    }, [l, i, s]);
    const ye = j(
      () => Nc(oe, o),
      [oe, o]
    ), [F, B] = I(() => /* @__PURE__ */ new Map()), [V, le] = I(() => /* @__PURE__ */ new Set()), [K, J] = I(() => /* @__PURE__ */ new Set()), se = N(/* @__PURE__ */ new Map()), ce = N(null), ve = N(null), [Ee, Ae] = I(() => /* @__PURE__ */ new Set()), X = N(/* @__PURE__ */ new Map()), ae = L((z, ne) => {
      B((ie) => {
        if (ie.get(z) === ne) return ie;
        const me = new Map(ie);
        return me.set(z, ne), me;
      });
    }, []), be = L((z, ne) => {
      const ie = se.current, me = ie.get(z), _e = [ce.current, ve.current];
      if (me)
        for (const ge of _e)
          try {
            ge == null || ge.unobserve(me);
          } catch {
          }
      if (ne) {
        ie.set(z, ne);
        for (const ge of _e)
          try {
            ge == null || ge.observe(ne);
          } catch {
          }
      } else
        ie.delete(z);
    }, []), Me = N(/* @__PURE__ */ new Map()), Te = L((z) => {
      const ne = Me.current;
      let ie = ne.get(z);
      return ie || (ie = (me) => be(z, me), ne.set(z, ie)), ie;
    }, [be]);
    D(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = X.current, ne = new IntersectionObserver(
        (ie) => {
          const { entering: me, leaving: _e } = vg(ie, (ge) => se.current.get(ge));
          if ((me.length || _e.length) && le((ge) => {
            let Oe = null;
            for (const Ke of me)
              ge.has(Ke) || (Oe = Oe || new Set(ge), Oe.add(Ke));
            for (const Ke of _e)
              ge.has(Ke) && (Oe = Oe || new Set(ge), Oe.delete(Ke));
            return Oe || ge;
          }), me.length) {
            for (const ge of me) {
              const Oe = z.get(ge);
              Oe && (clearTimeout(Oe), z.delete(ge));
            }
            J((ge) => {
              let Oe = null;
              for (const Ke of me)
                ge.has(Ke) || (Oe = Oe || new Set(ge), Oe.add(Ke));
              return Oe || ge;
            });
          }
          for (const ge of _e)
            z.has(ge) || z.set(ge, setTimeout(() => {
              z.delete(ge), J((Oe) => {
                if (!Oe.has(ge)) return Oe;
                const Ke = new Set(Oe);
                return Ke.delete(ge), Ke;
              });
            }, qy));
        },
        { root: i, rootMargin: Wy, threshold: 0 }
      );
      ce.current = ne;
      for (const ie of se.current.values())
        try {
          ne.observe(ie);
        } catch {
        }
      return () => {
        ne.disconnect(), ce.current === ne && (ce.current = null);
        for (const ie of z.values()) clearTimeout(ie);
        z.clear();
      };
    }, [i]), D(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = new IntersectionObserver(
        (ne) => {
          Ae((ie) => {
            let me = null;
            for (const _e of ne) {
              const ge = Wr(_e.target);
              !Number.isFinite(ge) || _e.isIntersecting === ie.has(ge) || (me = me || new Set(ie), _e.isIntersecting ? me.add(ge) : me.delete(ge));
            }
            return me || ie;
          });
        },
        { root: i, rootMargin: Ky, threshold: 0 }
      );
      ve.current = z;
      for (const ne of se.current.values())
        try {
          z.observe(ne);
        } catch {
        }
      return () => {
        z.disconnect(), ve.current === z && (ve.current = null);
      };
    }, [i]);
    const Be = !!i && typeof IntersectionObserver < "u";
    Ie(() => {
      fe(0), he(""), le(/* @__PURE__ */ new Set()), J(/* @__PURE__ */ new Set()), B(/* @__PURE__ */ new Map()), se.current.clear();
      const z = X.current;
      for (const ne of z.values()) clearTimeout(ne);
      z.clear(), b == null || b(0, t);
    }, [C, b, t]);
    const Pe = L(
      (z) => {
        if (H.current !== C) return;
        const ne = z.numPages;
        fe(ne), he(""), b == null || b(ne, t), f == null || f({ numPages: ne, pane: t }), S && typeof z.getPage == "function" && S(z, t), p && typeof z.getOutline == "function" && bg(z).then((ie) => {
          H.current === C && p(ie, t);
        }, () => {
        });
      },
      [C, f, p, S, b, t]
    ), qe = L(
      (z) => {
        if (H.current !== C) return;
        const ne = (z == null ? void 0 : z.message) || "PDF 解析失败";
        he(ne), fe(0), b == null || b(0, t), m == null || m(z, t);
      },
      [C, m, b, t]
    ), Ue = j(
      () => Z > 0 ? Array.from({ length: Z }, (z, ne) => ne + 1) : [],
      [Z]
    );
    D(() => {
      typeof IntersectionObserver < "u" || J(new Set(Ue));
    }, [Ue]);
    const it = j(
      () => nt(v, g, t),
      [v, g, t]
    ), Xe = j(() => {
      const z = /* @__PURE__ */ new Map();
      for (const ne of w) {
        const ie = nt(ne, g, t);
        if (!ie) continue;
        const me = z.get(ie.box.page) || [];
        me.push(ie), z.set(ie.box.page, me);
      }
      return z;
    }, [t, g, w]), Je = j(() => {
      const z = /* @__PURE__ */ new Set();
      if (!k) return z;
      for (const [ne, ie] of Xe)
        ie.some((me) => me.itemId === k) && z.add(ne);
      return z;
    }, [k, Xe]), Ge = j(() => {
      if (Z === 0) return /* @__PURE__ */ new Set();
      if (!s) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Ue);
      if (V.size === 0) {
        const me = Math.min(Z, go * 2 + 1);
        return new Set(Array.from({ length: me }, (_e, ge) => ge + 1));
      }
      const ne = /* @__PURE__ */ new Set(), ie = c === "off" ? go : go * 2;
      for (const me of V)
        for (let _e = -ie; _e <= ie; _e++) {
          const ge = me + _e;
          ge >= 1 && ge <= Z && ne.add(ge);
        }
      return ne;
    }, [Z, Ue, i, s, V, c]), Lt = !n || !!O || !!Se, U = n && (O || Se) || a;
    return /* @__PURE__ */ $(
      "section",
      {
        ref: $e,
        className: `reader-panel ${pt}${s ? "" : " is-hidden"}`,
        [Le]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": s ? "true" : "false",
        "data-live-translation-status": (T == null ? void 0 : T.jobStatus) || void 0,
        "aria-hidden": s ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          R ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: R }) : null,
          P ? /* @__PURE__ */ $("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: P })
          ] }) : null,
          Lt && !_ ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: U }) : null,
          _ ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          Q && !O ? /* @__PURE__ */ h(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": c === "off" ? void 0 : c,
              style: c === "off" ? void 0 : { "--reader-spread-page-width": `${ye}px` },
              children: /* @__PURE__ */ h(
                ff,
                {
                  file: Q,
                  loading: null,
                  error: null,
                  options: re,
                  onLoadSuccess: Pe,
                  onLoadError: qe,
                  className: "reader-react-pdf-document",
                  children: Ue.map((z) => {
                    if (Ge.has(z))
                      return /* @__PURE__ */ h(
                        Uy,
                        {
                          pane: t,
                          pageNumber: z,
                          width: ye,
                          devicePixelRatio: te,
                          active: K.has(z),
                          textLayer: !Be || Ee.has(z),
                          syncedMinHeight: (u == null ? void 0 : u.get(z)) || 0,
                          onMetrics: d,
                          cachedAspect: F.get(z),
                          onAspectChange: ae,
                          sentinelRef: Te(z),
                          regionHighlight: (it == null ? void 0 : it.box.page) === z ? it : null,
                          regionTargets: Xe.get(z),
                          hoveredRegionId: k && Je.has(z) ? k : null,
                          onHoverRegion: M,
                          liveTranslationLayout: T == null ? void 0 : T.layoutByPage.get(z - 1),
                          liveTranslationPage: T == null ? void 0 : T.pagesByPage.get(z - 1),
                          showLiveTranslation: A,
                          liveTranslationMissing: jp(T, z - 1)
                        },
                        `${t}-${z}`
                      );
                    const ie = F.get(z) ?? au, me = Math.max(120, Math.floor(ye * ie)), _e = Math.max(me, Math.ceil((u == null ? void 0 : u.get(z)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: Te(z),
                        [Ce]: z,
                        [Le]: t,
                        [jr]: me,
                        className: `${Ds} is-placeholder`,
                        style: {
                          width: ye,
                          height: _e,
                          minHeight: _e
                        },
                        children: /* @__PURE__ */ h(
                          "div",
                          {
                            className: Nr,
                            style: { width: ye, height: me },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${z}`
                    );
                  })
                },
                C
              )
            }
          ) : null
        ]
      }
    );
  }
), pi = dn(Yy), Jy = 2e3, Gy = 6, Zy = 500, gi = "reader-react-resizing";
function Qy(e, t, n = null, r = "") {
  const o = N({ basis: null, fit: null, layout: "" }), s = N(null);
  Ie(() => {
    const a = o.current;
    if (o.current = { basis: t, fit: n, layout: r }, !e || a.basis === null || t === null) return;
    const i = a.layout === r && a.fit !== null && n !== null && Math.abs(a.fit - n) >= 5e-4;
    if (Math.abs(a.basis - t) < 1 && !i) return;
    const l = s.current;
    l == null || l.stop();
    let c = l ? { pane: l.pane, progress: l.progress, started: l.started } : null;
    if (!c) {
      const T = eb(e), A = rn(e, T);
      if (!A) return;
      c = { pane: T, progress: A, started: performance.now() };
    }
    const { pane: u, progress: d, started: f } = c;
    let p = 0, S = null, y = e.scrollHeight, m = y, b = 0, v = f;
    const w = /* @__PURE__ */ new WeakMap(), g = typeof ResizeObserver > "u" ? null : new ResizeObserver((T) => {
      let A = !1;
      for (const P of T) {
        const R = Math.round(P.contentRect.height);
        w.has(P.target) && w.get(P.target) !== R && (A = !0), w.set(P.target, R);
      }
      A && Ft(e, d, "auto", u);
    }), k = () => {
      var T;
      S && clearTimeout(S), cancelAnimationFrame(p), g == null || g.disconnect(), e.classList.remove(gi);
      for (const A of yi) e.removeEventListener(A, k);
      ((T = s.current) == null ? void 0 : T.stop) === k && (s.current = null);
    }, M = () => {
      Ft(e, d, "auto", u);
      const T = e.scrollHeight;
      b = T === m ? b + 1 : 0, m = T;
      const A = performance.now() - v;
      b >= Gy && (T !== y || A > Zy) || A > Jy ? k() : p = requestAnimationFrame(M);
    };
    for (const T of yi) e.addEventListener(T, k, { passive: !0 });
    for (const T of Array.from(e.children)) g == null || g.observe(T);
    e.classList.add(gi), s.current = { ...c, stop: k }, S = setTimeout(() => {
      S = null, v = performance.now(), y = e.scrollHeight, m = y, b = 0, p = requestAnimationFrame(M);
    }, Hs);
  }, [e, t, n, r]), D(() => () => {
    var a;
    return (a = s.current) == null ? void 0 : a.stop();
  }, []);
}
function eb(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Ce}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Le) || null;
  }
  return null;
}
const yi = ["wheel", "touchstart", "keydown", "pointerdown"], tb = 3;
function iu(e, t) {
  let n = null;
  const r = (l) => {
    if (l.button !== 1) return;
    l.stopPropagation();
    const c = n ? null : t(l.target);
    c && (n = { id: l.pointerId, x: l.clientX, y: l.clientY, drag: c, moving: !1 });
  }, o = (l) => {
    if (l.pointerId !== (n == null ? void 0 : n.id)) return;
    if (l.stopPropagation(), !(l.buttons & 4)) {
      s(l);
      return;
    }
    const [c, u] = [l.clientX - n.x, l.clientY - n.y];
    if (!n.moving) {
      if (Math.hypot(c, u) < tb) return;
      n.moving = !0, e.setPointerCapture(l.pointerId), e.style.cursor = n.drag.cursor;
    }
    n.drag.move(c, u);
  }, s = (l) => {
    l.pointerId === (n == null ? void 0 : n.id) && (l.stopPropagation(), n = null, e.style.cursor = "");
  }, i = [["pointerdown", r], ["pointermove", o], ["pointerup", s], ["pointercancel", s], ["mousedown", (l) => {
    l.button === 1 && l.preventDefault();
  }]];
  for (const [l, c] of i) e.addEventListener(l, c, !0);
  return () => {
    e.style.cursor = "";
    for (const [l, c] of i) e.removeEventListener(l, c, !0);
  };
}
function nb(e) {
  D(() => {
    if (e)
      return iu(e, (t) => {
        var s;
        const n = ((s = t.closest) == null ? void 0 : s.call(t, `.${pt}`)) ?? null, r = { top: e.scrollTop, left: (n == null ? void 0 : n.scrollLeft) ?? 0 }, o = t.closest("[data-ink-active]");
        return {
          cursor: o ? getComputedStyle(o).cursor : "grabbing",
          move: (a, i) => {
            e.scrollTop = r.top - i, n && (n.scrollLeft = r.left - a);
          }
        };
      });
  }, [e]);
}
function rb(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function ob(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(pt)) && ((n = e.hasAttribute) != null && n.call(e, Le)));
}
function sb(e, t) {
  D(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const s = o.target;
      if (!ob(s) || s.classList.contains("is-hidden")) return;
      if (n.has(s)) {
        n.delete(s);
        return;
      }
      const a = Array.from(e.querySelectorAll(`.${pt}[${Le}]`));
      for (const i of a) {
        if (i === s || i.classList.contains("is-hidden")) continue;
        const l = rb(s, i);
        if (l === null || Math.abs(i.scrollLeft - l) < 1) continue;
        const c = i.scrollLeft;
        i.scrollLeft = l, Math.abs(i.scrollLeft - c) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function ab(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: s } = e, a = o - r;
  if (!(t > 0) || !(r > 0) || a <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), l = t - i, c = Math.min(1, Math.max(0, s / a));
  return { size: i, offset: l * c };
}
function ib(e, t, n, r) {
  const o = t - n, s = e.scrollWidth - e.width;
  return o <= 0 || s <= 0 ? 0 : r * s / o;
}
const bi = 12;
function Ys(e) {
  return Array.from(e.querySelectorAll(`.${pt}[${Le}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function lb(e) {
  const t = e.getBoundingClientRect();
  return Ys(e).map((n) => {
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
function cb(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function ub(e, t) {
  return e ? Ys(e).find((n) => n.getAttribute(Le) === t) ?? null : null;
}
function db({ shellEl: e }) {
  const [t, n] = I([]), r = N(0), o = L(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const a = lb(e);
      n((i) => cb(i, a) ? i : a);
    }));
  }, [e]);
  D(() => {
    if (!e) return;
    o();
    const a = e.ownerDocument.defaultView;
    e.addEventListener("scroll", o, { capture: !0, passive: !0 });
    const i = a && typeof a.ResizeObserver < "u" ? new a.ResizeObserver(o) : null, l = () => {
      if (i) {
        i.disconnect(), i.observe(e);
        for (const d of Ys(e))
          i.observe(d), d.firstElementChild && i.observe(d.firstElementChild);
      }
    };
    l();
    const c = a && typeof a.MutationObserver < "u" ? new a.MutationObserver(() => {
      l(), o();
    }) : null, u = e.firstElementChild;
    return c && u && c.observe(u, { childList: !0, attributes: !0, attributeFilter: ["class"], subtree: !1 }), () => {
      e.removeEventListener("scroll", o, { capture: !0 }), i == null || i.disconnect(), c == null || c.disconnect(), r.current && cancelAnimationFrame(r.current), r.current = 0;
    };
  }, [e, o]);
  const s = t.filter((a) => a.scrollWidth - a.width > 1);
  return s.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: s.map((a) => /* @__PURE__ */ h(fb, { metrics: a, shellEl: e }, a.pane)) }) : null;
}
function fb({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - bi * 2), r = ab(e, n), o = N(null);
  if (!r) return null;
  const s = (f) => {
    const p = ub(t, e.pane);
    p && (p.scrollLeft = f);
  }, a = (f) => {
    var p, S;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (S = (p = f.currentTarget).setPointerCapture) == null || S.call(p, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const p = o.current;
    !p || p.pointerId !== f.pointerId || s(p.startScroll + ib(e, n, r.size, f.clientX - p.startX));
  }, l = (f) => {
    var p, S, y;
    ((p = o.current) == null ? void 0 : p.pointerId) === f.pointerId && (o.current = null, (y = (S = f.currentTarget).releasePointerCapture) == null || y.call(S, f.pointerId));
  }, c = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const p = f.currentTarget.getBoundingClientRect(), S = f.clientX - p.left, y = e.width * 0.8;
    s(e.scrollLeft + (S < r.offset ? -y : y));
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
      style: { left: e.left + bi, width: n },
      onPointerDown: c,
      children: /* @__PURE__ */ h(
        "div",
        {
          className: "reader-pane-scrollbar-thumb",
          style: { width: r.size, transform: `translateX(${r.offset}px)` },
          onPointerDown: a,
          onPointerMove: i,
          onPointerUp: l,
          onPointerCancel: l
        }
      )
    }
  );
}
function lu(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function hb(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function mb({ compare: e, onDone: t }) {
  return /* @__PURE__ */ $("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ h("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ h("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var a;
      const r = n.versionId === e.readingVersionId, o = ((a = e.compared) == null ? void 0 : a.versionId) === n.versionId, s = e.loading === n.versionId;
      return /* @__PURE__ */ h("li", { children: /* @__PURE__ */ $(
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: lu(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(xr, { ...Re, "aria-hidden": !0 }) : null,
            s ? /* @__PURE__ */ h(_f, { ...Re, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ h("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ $("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ $(
        G,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ h(xr, { ...Re, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ $(
        G,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ h(Tt, { ...Re, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function wi({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = hb(t), s = [e === "compare" ? "对比" : "正在读", r, lu(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ $("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: s })
  ] });
}
function pb({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = I({ source: null, translated: null });
  return Ie(() => {
    if (!e) return;
    const s = () => {
      const i = e.getBoundingClientRect(), l = (c) => {
        const u = e.querySelector(`[${Le}="${c}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: l("source"), translated: l("translated") });
    };
    s();
    const a = typeof ResizeObserver > "u" ? null : new ResizeObserver(s);
    return a == null || a.observe(e), e.querySelectorAll(`[${Le}]`).forEach((i) => a == null ? void 0 : a.observe(i)), window.addEventListener("resize", s), e.addEventListener("scroll", s, { passive: !0 }), () => {
      a == null || a.disconnect(), window.removeEventListener("resize", s), e.removeEventListener("scroll", s);
    };
  }, [e]), /* @__PURE__ */ $("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(wi, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(wi, { role: "reading", ...n }) }) : null
  ] });
}
const gb = () => () => {
}, vi = () => null;
function yb({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: s = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function cu(e, t, n = e * 2, r = 0, o = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r + o, n) : e * 2 : o > 0 && e > 0 ? Math.min(e + o, n) : e;
}
function bb(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function wb(e) {
  const t = tt(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    keptWidth: s = 0,
    fit: a = null,
    liveTranslation: i,
    paneComposition: l
  } = e, c = (l == null ? void 0 : l.visibleMode) ?? e.mode ?? "compare", u = (l == null ? void 0 : l.compareMode) ?? e.compareMode ?? c === "compare", d = (l == null ? void 0 : l.showSource) ?? e.showSource ?? !0, f = (l == null ? void 0 : l.showTranslated) ?? e.showTranslated ?? (c === "compare" || c === "translated"), p = (l == null ? void 0 : l.overlayOnSource) ?? e.overlayOnSource ?? !1, S = e.bindShell ?? (t == null ? void 0 : t.bindShell), y = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, m = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? _t, b = u ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", v = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, w = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), g = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, k = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, M = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, T = (t == null ? void 0 : t.compareVersion) ?? null, A = (T == null ? void 0 : T.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", P = (t == null ? void 0 : t.translatedLayout) ?? null, R = P ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", E = T ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, x = P ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, _ = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), O = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), C = t == null ? void 0 : t.onPdfOutline, H = t == null ? void 0 : t.onPdfDocument, q = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), Y = e.regions ?? (t == null ? void 0 : t.regions) ?? [], Q = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), ee = (t == null ? void 0 : t.regionHover) ?? null, [Z, fe] = I(null), pe = Kt(
    ee ? ee.subscribe : gb,
    ee ? () => ee.get().itemId : vi,
    ee ? () => ee.get().itemId : vi
  ), Se = ee ? pe : Z, he = L((re) => {
    ee ? ee.set(re, "pdf") : fe(re);
  }, [ee]), ue = yb({
    mode: c,
    compareMode: u,
    showSource: d,
    showTranslated: f,
    markdownSplit: n,
    overlayOnSource: p
  }), oe = Number.isFinite(v) && v > 0 ? cu(
    v,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !ue.compareMode && b === "off",
    typeof document > "u" ? v * 2 : document.documentElement.clientWidth,
    o,
    // 翻译还在跑时点「对照」只有一栏，也按对照算。
    c !== "compare" && b === "off" ? s : 0
  ) : null;
  Qy(y, oe, a, `${ue.mode}:${b}`), sb(y, ue.compareMode), nb(y);
  const [de, we] = I({}), W = L((re, ye) => {
    we((F) => ({ ...F, [re]: ye }));
  }, []), te = [ue.showSource && de.source, ue.showTranslated && de.translated].filter((re) => !!re);
  return /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ $(
      "div",
      {
        ref: S,
        className: Os,
        "data-reader-region-count": Y.length,
        "data-reader-structured-region-count": Y.filter(Br).length,
        "data-reader-metadata-ready": Q ? "true" : "false",
        children: [
          /* @__PURE__ */ $(
            "main",
            {
              className: `${Cs} reader-mode-${ue.mode}`,
              "data-reader-mode": ue.compareMode ? c : n ? "markdown-split" : r ? "assistant-split" : c,
              children: [
                g ? /* @__PURE__ */ h(
                  pi,
                  {
                    pane: "source",
                    url: A,
                    preloadedFile: E,
                    userZoom: m,
                    visible: ue.showSource,
                    scrollRoot: y,
                    pageWidthOverride: oe,
                    spread: b,
                    rowHeights: ue.compareMode ? w : void 0,
                    onMetrics: _,
                    emptyLabel: M ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: O,
                    onOutline: T ? void 0 : C,
                    onDocument: T ? void 0 : H,
                    onMissingPart: W,
                    activeRegion: q,
                    regions: (T == null ? void 0 : T.regions) ?? Y,
                    readerMetadata: Q,
                    hoveredRegionId: Se,
                    onHoverRegion: he,
                    liveTranslation: p ? i : void 0,
                    showLiveTranslation: p,
                    liveTranslationPendingLabel: p ? bb(i) : "",
                    paneAction: p && ue.showTranslated ? /* @__PURE__ */ $(Ne, { children: [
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
                  T ? `compare:${T.url}` : "source"
                ) : null,
                k ? /* @__PURE__ */ h(
                  pi,
                  {
                    pane: "translated",
                    url: R,
                    preloadedFile: x,
                    userZoom: m,
                    visible: ue.showTranslated,
                    scrollRoot: y,
                    pageWidthOverride: oe,
                    spread: b,
                    rowHeights: ue.compareMode ? w : void 0,
                    onMetrics: _,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: O,
                    onOutline: P ? void 0 : C,
                    onDocument: P ? void 0 : H,
                    onMissingPart: W,
                    activeRegion: q,
                    regions: Y,
                    readerMetadata: Q,
                    hoveredRegionId: Se,
                    onHoverRegion: he,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  P ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ h(db, { shellEl: y }),
          T ? /* @__PURE__ */ h(pb, { shellEl: y, left: T.left, right: T.right }) : null
        ]
      }
    ),
    te.length ? /* @__PURE__ */ $("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ h("span", { children: te.every((re) => re.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ h(G, { variant: "ghost", size: "sm", onClick: () => te.forEach((re) => re.retry()), children: "重试" })
    ] }) : null
  ] });
}
const vb = 72, ar = 1500, kb = 2e3, Sb = 1200;
function Tb(e, t) {
  return e - t < vb;
}
function Eb(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Mb(e, t) {
  const [n, r] = I(!0), o = N(null), s = N(!1), a = N(!1), i = L(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), l = L((u) => {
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
    }, p = (k) => {
      k.pointerType !== "touch" && (Tb(k.clientY, d) ? s.current || (s.current = !0, i(), r(!0)) : s.current && (s.current = !1, l(ar)));
    }, S = () => {
      s.current && (s.current = !1, l(ar));
    }, y = (k) => {
      a.current = k.target instanceof Element && Eb(k.target), a.current && (i(), r(!0));
    }, m = (k) => {
      var A;
      const M = k.relatedTarget;
      if (M instanceof Node && ((A = e.current) != null && A.contains(M))) return;
      const T = a.current;
      a.current = !1, T && !s.current && l(ar);
    }, b = () => {
      s.current || (r(!0), l(ar));
    }, v = () => {
      a.current = !1;
    }, w = e.current;
    return l(kb), w == null || w.addEventListener("focusin", y), w == null || w.addEventListener("focusout", m), w == null || w.addEventListener("pointerdown", v), u.addEventListener("scroll", b, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", p, { passive: !0 }), u.addEventListener("pointerleave", S), window.addEventListener("resize", f), () => {
      i(), w == null || w.removeEventListener("focusin", y), w == null || w.removeEventListener("focusout", m), w == null || w.removeEventListener("pointerdown", v), u.removeEventListener("scroll", b, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", p), u.removeEventListener("pointerleave", S), window.removeEventListener("resize", f);
    };
  }, [e, i, l]);
  const c = N(t);
  return D(() => {
    c.current !== t && (c.current = t, !s.current && (r(!0), l(Sb)));
  }, [t, l]), n;
}
const xb = [
  { id: "source", label: "原文", Icon: Ql },
  { id: "compare", label: "对照", Icon: ec },
  { id: "translated", label: "译文", Icon: tc }
];
function Rb(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function Pb(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Ib({ state: e, busy: t, error: n }) {
  return n || (t ? "正在换过去…" : e === "making" ? "学习版正在生成" : e === "none" ? "学习版：把译文里的一部分词换回英文，点词看意思。点一下生成，不用 AI、不花钱" : "学习版：译文里夹着英文词，点词看意思");
}
function Nb({ mode: e, documentReady: t, sourceViewOnly: n = !1, liveTranslation: r = null, onModeChange: o, study: s = null }) {
  const a = !!(s != null && s.on) && e === "translated", i = xb.map(({ id: l, label: c, Icon: u }) => {
    const d = Pb({ id: l, documentReady: t, sourceViewOnly: n, liveTranslationAvailable: !!r });
    return {
      key: l,
      label: c,
      Icon: u,
      active: e === l && !(l === "translated" && a),
      disabled: d,
      title: d ? `${c} 需要文档任务` : c,
      pick: () => {
        l === "translated" && (s == null || s.choose(!1)), o(l);
      }
    };
  });
  return s && i.push({
    key: "study",
    label: "学习版",
    Icon: Fo,
    active: a,
    disabled: s.busy,
    title: Ib(s),
    pick: () => {
      s.choose(!0), o("translated");
    }
  }), i;
}
function Ab({ study: e, onRead: t }) {
  const { state: n, error: r } = e;
  return n === "making" ? /* @__PURE__ */ $("span", { className: "reader-live-translation-toggle is-connecting", role: "status", children: [
    /* @__PURE__ */ h(Fo, { ...ke, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "正在生成学习版…" })
  ] }) : n !== "failed" && n !== "fresh" ? null : /* @__PURE__ */ $(G, { className: "reader-live-translation-toggle", title: n === "failed" ? "再生成一次" : "换到学习版，停在这一页", onClick: t, children: [
    /* @__PURE__ */ h(Fo, { ...ke, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: n === "failed" ? `${r.replace(/[。.]$/, "")} · 再试一次` : "学习版做好了 · 去读" })
  ] });
}
function _b({ liveTranslation: e = null, completion: t = null, study: n = null, onModeChange: r }) {
  if (e) {
    const o = Rb(e.state);
    return /* @__PURE__ */ $("div", { className: "reader-live-strip", children: [
      /* @__PURE__ */ $(
        "button",
        {
          type: "button",
          className: `reader-live-translation-toggle is-${e.state.connection}${e.visible ? " is-active" : ""}`,
          "aria-pressed": e.visible,
          "aria-label": e.visible ? "隐藏实时译文" : "显示实时译文",
          title: e.state.error || `${o}，${e.visible ? "点一下看原文" : "点一下叠上译文"}`,
          onClick: e.onToggle,
          children: [
            /* @__PURE__ */ h(Lf, { ...ke, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: o })
          ]
        }
      ),
      e.latestPage && e.onJumpToLatest && e.latestPage !== e.currentPage ? /* @__PURE__ */ $(
        G,
        {
          className: "reader-live-translation-toggle reader-live-jump",
          "aria-label": `跳到最新译好的第 ${e.latestPage} 页`,
          title: `跳到最新译好的第 ${e.latestPage} 页`,
          onClick: e.onJumpToLatest,
          children: [
            /* @__PURE__ */ h($f, { ...ke, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
          ]
        }
      ) : null
    ] });
  }
  return n && ["making", "failed", "fresh"].includes(n.state) ? /* @__PURE__ */ h("div", { className: "reader-live-strip", "data-quiet": n.state === "making" ? void 0 : "true", children: /* @__PURE__ */ h(Ab, { study: n, onRead: () => {
    n.choose(!0), r("translated");
  } }) }) : t ? /* @__PURE__ */ h("div", { className: "reader-live-strip", children: /* @__PURE__ */ $(
    G,
    {
      className: "reader-live-translation-toggle is-done",
      title: "翻译完成，左右对照看最终译文",
      onClick: t.onOpenCompare,
      children: [
        /* @__PURE__ */ h(Cf, { ...ke, "aria-hidden": !0 }),
        /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
      ]
    }
  ) }) : null;
}
function Lb(e) {
  var l;
  const t = tt(), {
    mode: n,
    liveTranslation: r = null,
    completion: o = null
  } = e, s = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, a = N(null), i = Mb(a, `${n} ${((l = e.study) == null ? void 0 : l.state) ?? ""}`);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ $("header", { className: "reader-workspace-bar", ref: a, "data-revealed": i ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ $("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Nb({ ...e, sourceViewOnly: s }).map(({ key: c, label: u, Icon: d, active: f, disabled: p, title: S, pick: y }) => /* @__PURE__ */ $(Dr, { children: [
          /* @__PURE__ */ h(
            "button",
            {
              type: "button",
              className: `reader-workspace-tab${f ? " is-active" : ""}`,
              role: "tab",
              "aria-selected": f,
              "aria-label": u,
              title: S,
              disabled: p,
              onClick: y,
              children: /* @__PURE__ */ h(d, { ...ke, "aria-hidden": !0 })
            }
          ),
          c === "compare" ? e.compareExtra : null
        ] }, c)) }),
        /* @__PURE__ */ h(_b, { liveTranslation: r, completion: o, study: e.study, onModeChange: e.onModeChange })
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
function $b({ children: e }) {
  const [t, n] = I(!1), r = N(null), o = () => n(!1);
  return D(() => {
    if (!t) return;
    const s = (i) => {
      var l;
      (l = r.current) != null && l.contains(i.target) || o();
    }, a = (i) => {
      i.key === "Escape" && o();
    };
    return document.addEventListener("pointerdown", s, !0), document.addEventListener("keydown", a), () => {
      document.removeEventListener("pointerdown", s, !0), document.removeEventListener("keydown", a);
    };
  }, [t]), /* @__PURE__ */ $("div", { className: "reader-bar-more", ref: r, children: [
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "更多", title: "更多", "aria-expanded": t, "aria-pressed": t, onClick: () => n((s) => !s), children: /* @__PURE__ */ h(nc, { ...ke, "aria-hidden": !0 }) }),
    t ? /* @__PURE__ */ h("div", { className: "reader-bar-more-panel reader-floating-surface", role: "group", "aria-label": "更多", children: e(o) }) : null
  ] });
}
function Ot({ name: e, note: t, children: n, className: r, ...o }) {
  return e ? /* @__PURE__ */ $(G, { className: `${r ?? ""} reader-bar-more-row`, ...o, children: [
    n,
    /* @__PURE__ */ $("span", { className: "reader-bar-more-text", children: [
      /* @__PURE__ */ h("span", { children: e }),
      t ? /* @__PURE__ */ h("small", { children: t }) : null
    ] })
  ] }) : /* @__PURE__ */ h(G, { className: r, ...o, children: n });
}
const uu = [];
function Cb() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = uu;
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
function ki(e, t) {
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
function Ob(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Db(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Bb(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Fb(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n, r) => t.flatMap(({ id: o, marks: s }) => {
    try {
      return [...s(n, r)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${o} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function zb(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Hb(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function Ub(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Jr = qt(null), du = qt(null);
function jb({ api: e, store: t, children: n }) {
  const r = j(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(Jr.Provider, { value: r, children: n });
}
function We() {
  const e = kt(Jr);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const Wb = () => () => {
}, Si = () => uu;
function qb(e) {
  return Kt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function tr() {
  var t;
  const e = (t = kt(Jr)) == null ? void 0 : t.store;
  return Kt((e == null ? void 0 : e.subscribe) ?? Wb, (e == null ? void 0 : e.getSnapshot) ?? Si, (e == null ? void 0 : e.getSnapshot) ?? Si);
}
function at(e) {
  var s;
  const t = (s = kt(Jr)) == null ? void 0 : s.store, n = kt(du);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  D(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), D(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class Kb extends uf {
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
const Xb = dn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Ne, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(Kb, { id: n, children: /* @__PURE__ */ h(Vb, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function Vb({ id: e, title: t, children: n }) {
  const r = j(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(du.Provider, { value: r, children: n });
}
let ir = null;
function Yb() {
  return ir || (ir = import("marked").catch((e) => {
    throw ir = null, e;
  })), ir;
}
function Jb(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function Gb(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, Jb(o.content), o.content.querySelectorAll("img[src]").forEach((s) => {
    var l;
    const a = s.getAttribute("src") || "", i = ((l = r.resolveAssetUrl) == null ? void 0 : l.call(r, n, a)) || a;
    s.setAttribute("data-reader-md-src", i), s.setAttribute("loading", "lazy"), s.setAttribute("decoding", "async"), s.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function fu(e, t, { inline: n = !1 } = {}) {
  D(() => {
    const r = e.current;
    if (!r) return;
    let o = !0;
    return r.textContent = t, (async () => {
      try {
        const { marked: s } = await Yb(), { text: a, slots: i } = fc(t, { bareLatex: !0 }), l = String(n ? s.parseInline(a, { async: !1 }) : s.parse(a, { async: !1 })), c = i.length ? await hc(l, i) : l;
        o && Gb(r, c, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e, t, n]);
}
const It = "draft";
function lr(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function Js(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Zb({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = I([]), [s, a] = I(null), [i, l] = I(null), [c, u] = I(""), [d, f] = I({ status: "loading", message: "" }), [p, S] = I(0), y = L(() => S((E) => E + 1), []), m = N(t);
  m.current = t;
  const b = N(r);
  b.current = r, D(() => {
    if (o([]), a(null), l(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let E = !0;
    return e.list(t).then(
      (x) => {
        E && (o(lr(x)), f({ status: "ready", message: "" }));
      },
      (x) => {
        if (!E) return;
        const _ = x instanceof Error ? x.message : String(x);
        u(_), f({ status: "failed", message: _ });
      }
    ), () => {
      E = !1;
    };
  }, [e, t, n, p]);
  const v = (E) => {
    throw u(E instanceof Error ? E.message : String(E)), E;
  }, w = L(async (E, x, _, O = !1) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const C = await e.create({ documentId: t, anchor: E, body: x, ..._ ? { source: _ } : {}, ...O ? { important: O } : {} }).catch(v);
    return m.current === t && o((H) => lr([...H.filter((q) => q.id !== C.id), C])), C;
  }, [e, t]), g = L(async (E, x) => {
    if (!e) return null;
    u("");
    const _ = await e.update(t, E, { body: x }).catch(v);
    return m.current === t && o((O) => lr(O.map((C) => C.id === _.id ? _ : C))), _;
  }, [e, t]), k = L(async (E, x) => {
    if (e) {
      if (E === It) {
        if (!i) return;
        const _ = await w(i, x);
        l(null), a({ id: _.id, editing: !1 });
        return;
      }
      await g(E, x), a({ id: E, editing: !1 });
    }
  }, [e, i, w, g]), M = L(async (E) => {
    if (E === It) {
      l(null), a(null);
      return;
    }
    e && (u(""), await e.remove(t, E).catch(v), o((x) => x.filter((_) => _.id !== E)), a((x) => (x == null ? void 0 : x.id) === E ? null : x));
  }, [e, t]), T = L(async (E, x) => {
    const _ = b.current.find((C) => C.id === E);
    if (!e || !_) return;
    const O = (C) => o((H) => lr(H.map((q) => q.id === E ? { ...q, anchor: C } : q)));
    u(""), O(x);
    try {
      await e.update(t, E, { anchor: x });
    } catch (C) {
      if (m.current !== t) return;
      O(_.anchor), u(`便签没挪成：${C instanceof Error ? C.message : String(C)}`);
    }
  }, [e, t]), A = L(async (E, x) => {
    if (!e) return;
    const _ = (O) => o((C) => C.map((H) => H.id === E ? { ...H, important: O } : H));
    _(x);
    try {
      await e.update(t, E, { important: x });
    } catch (O) {
      throw _(!x), O;
    }
  }, [e, t]), P = L((E) => {
    l(E), a({ id: It, editing: !0 });
  }, []), R = L(() => {
    a(null), l(null);
  }, []);
  return j(
    () => ({
      enabled: !!e,
      notes: r,
      open: s,
      setOpen: a,
      draft: i,
      error: c,
      setError: u,
      load: d,
      reload: y,
      create: w,
      save: k,
      updateBody: g,
      move: T,
      setImportant: A,
      remove: M,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: M,
      startDraft: P,
      close: R
    }),
    [e, r, s, i, c, d, y, w, k, g, T, A, M, P, R]
  );
}
const Qb = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function ew(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(Qb, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function Gs({ body: e, onCite: t }) {
  const n = N(null);
  return fu(n, j(() => ew(e), [e])), /* @__PURE__ */ h(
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
function es({ note: e, anchor: t, editing: n, notes: r, important: o, onBack: s, onCite: a }) {
  const i = (e == null ? void 0 : e.id) ?? It, [l, c] = I((e == null ? void 0 : e.body) ?? ""), [u, d] = I(!1);
  D(() => c((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
  const f = async (p) => {
    d(!0);
    try {
      await p();
    } catch {
    } finally {
      d(!1);
    }
  };
  return /* @__PURE__ */ $(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${Js(e.body)}` : "记一笔",
      onPointerDown: (p) => p.stopPropagation(),
      onKeyDown: (p) => {
        p.key === "Escape" && (p.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ $("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(rc, { ...Re, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(Tt, { ...Re, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ $("form", { className: "reader-note-edit", onSubmit: (p) => {
          p.preventDefault(), l.trim() && f(() => r.save(i, l.trim()));
        }, children: [
          /* @__PURE__ */ h(
            Gn,
            {
              autoFocus: !0,
              rows: 5,
              value: l,
              placeholder: "记点什么（Markdown，公式写 $…$）",
              "aria-label": "笔记正文",
              onChange: (p) => c(p.target.value),
              onKeyDown: (p) => {
                p.key === "Enter" && (p.metaKey || p.ctrlKey) && (p.preventDefault(), l.trim() && f(() => r.save(i, l.trim())));
              }
            }
          ),
          /* @__PURE__ */ $("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ h(G, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: i, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ h(G, { type: "submit", variant: "primary", size: "sm", pending: u, disabled: !l.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ $(Ne, { children: [
          /* @__PURE__ */ h(Gs, { body: e.body, onCite: a }),
          /* @__PURE__ */ $("div", { className: "reader-note-actions", children: [
            e.source && s ? /* @__PURE__ */ $(G, { variant: "ghost", size: "sm", onClick: () => s(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(Is, { ...Re, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            o ? /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-pressed": o.on, "aria-label": o.on ? "取消重点" : "标为重点", title: o.on ? "取消重点" : "标为重点", onClick: o.toggle, children: o.on ? /* @__PURE__ */ h(Yn, { ...Re, "aria-hidden": !0 }) : /* @__PURE__ */ h(Fr, { ...Re, "aria-hidden": !0 }) }) : null,
            /* @__PURE__ */ h(G, { className: "reader-note-icon", disabled: u, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void f(() => r.remove(e.id)), children: /* @__PURE__ */ h(zr, { ...Re, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(Of, { ...Re, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
async function tw(e, t, n) {
  var i, l, c;
  if (n.threadId) {
    const u = await ((i = e.threads) == null ? void 0 : i.get(t, n.threadId));
    return ((c = (l = u == null ? void 0 : u.messages) == null ? void 0 : l.find(({ role: d }) => d === "assistant")) == null ? void 0 : c.text) ?? "";
  }
  if (!n.stored || !e.conversations) return "";
  const { conversationId: r, seq: o } = n.stored, { messages: s } = await e.conversations.messages(r, { beforeSeq: o + 3, limit: 3 }), a = s.filter((u) => u.seq > o).sort((u, d) => u.seq - d.seq)[0];
  return (a == null ? void 0 : a.role) === "assistant" ? a.text : "";
}
const hu = ({ title: e, anchor: t }) => (e || t.selection || t.sourceText || `第 ${t.page} 页`).replace(/\s+/g, " ").trim(), yo = /* @__PURE__ */ new Map();
function nw({ mark: e, port: t, documentId: n, onOpen: r, onCite: o }) {
  const s = `${n}:${e.messageId ?? e.threadId ?? e.key}`, [a, i] = I(() => yo.get(s) ?? null), [l, c] = I("");
  D(() => {
    if (yo.has(s)) return;
    let d = !0;
    return tw(t, n, e).then(
      (f) => {
        f && yo.set(s, f), d && i(f);
      },
      (f) => {
        d && c(f instanceof Error ? f.message : String(f));
      }
    ), () => {
      d = !1;
    };
  }, [s]);
  const u = e.anchor.selection.trim();
  return /* @__PURE__ */ $(Ne, { children: [
    u ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: u }) : null,
    /* @__PURE__ */ h("p", { className: "reader-margin-question", children: hu(e) }),
    a ? /* @__PURE__ */ h("div", { className: "reader-margin-answer", children: /* @__PURE__ */ h(Gs, { body: a, onCite: o ?? void 0 }) }) : null,
    l || a !== null && !a ? /* @__PURE__ */ h("p", { className: "reader-margin-quiet", children: l ? `回答没读出来：${l}` : "这一问没有留下回答" }) : null,
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(G, { className: "reader-margin-word", title: "打开提问窗，滚到这一问", onClick: r, children: "接着问" }) })
  ] });
}
function rw({ marks: e, pointOf: t, port: n, documentId: r, open: o, setOpen: s, onMark: a, onCite: i }) {
  return e.map((l) => {
    var m;
    const { page: c, pane: u, itemId: d, point: f } = l.anchor, p = `ask:${l.messageId ?? l.threadId ?? l.key}`, S = hu(l), y = () => {
      s(null), a(l);
    };
    return {
      key: p,
      kind: "ask",
      page: c,
      pane: u,
      y: ((m = f ?? t(d, u, c)) == null ? void 0 : m.y) ?? 0,
      title: S,
      label: `问过：${S.slice(0, 80)}`,
      open: o === p,
      toggle: (b) => s(b ? p : null),
      body: () => /* @__PURE__ */ h(nw, { mark: l, port: n, documentId: r, onOpen: y, onCite: i }),
      away: y
    };
  });
}
const mu = 34, _r = 222, pu = 372, gu = 60, ow = 10, _n = { from: 44, least: 96, most: 150 }, ts = _n.from + _n.least, sw = 600, ns = (e) => e === "wide" || e === "split";
function aw(e, t) {
  const n = Math.floor(e) - _n.from, r = t ? e - gu >= _r ? Math.min(pu, Math.max(_r, Math.floor(e) - ts)) : mu : 0;
  return n - r >= _n.least ? Math.min(_n.most, n - r) : 0;
}
function Sr(e, t = "right", n = !1) {
  const r = n && t === "right" && Math.floor(e) - ts >= _r ? ts : gu, o = Math.min(pu, Math.floor(e) - r);
  return o >= _r ? { room: "wide", side: t, width: o } : Math.floor(e) - ow >= mu ? { room: "slim", side: t, width: 0 } : { room: "none", side: "right", width: 0 };
}
function yu(e, t = !1) {
  const n = e == null ? void 0 : e.closest(`.${pt}`);
  if (!e || !n) return Sr(0);
  const r = e.closest(".reader-stage");
  if (r && r.clientWidth > 0 && r.clientWidth <= sw && !e.closest("[data-reader-spread]")) return { room: "split", side: "right", width: 0 };
  const o = e.getBoundingClientRect(), s = n.getBoundingClientRect();
  return !!e.closest("[data-reader-spread]") && o.left + o.width / 2 < s.left + s.width / 2 ? Sr(o.left - s.left, "left") : Sr(s.right - o.right, "right", t);
}
function Ti(e, t = null) {
  const n = /* @__PURE__ */ new Map(), r = (a, i) => {
    let l = i;
    for (const { key: c, at: u, height: d } of a) {
      const f = Math.max(u, l);
      n.set(c, f), l = f + d;
    }
    return l;
  }, o = e.findIndex(({ key: a }) => a === t);
  if (o < 0)
    return r(e, 0), n;
  let s = e[o].at;
  for (const { key: a, at: i, height: l } of e.slice(0, o).reverse())
    s = Math.min(i, s - l), n.set(a, s);
  return s < 0 ? r(e, 0) : r(e.slice(o), e[o].at), n;
}
function iw(e, { at: t, gap: n, open: r }) {
  const o = /* @__PURE__ */ new Map(), s = e.findIndex((c, u) => u > r && c.at + c.height / 2 >= t), a = s < 0 ? e.length : s;
  let i = t;
  for (const { key: c, at: u, height: d } of e.slice(0, a).reverse())
    i = Math.min(u, i - d), o.set(c, i);
  let l = t;
  for (const { key: c, at: u, height: d } of e.slice(a)) {
    const f = Math.max(u, l);
    o.set(c, f + n), l = f + d;
  }
  return o;
}
function lw(e, t, n) {
  if (t.reduce((a, { height: i }) => a + i, 0) > n) return e;
  const o = new Map(e);
  let s = n;
  for (let a = t.length - 1; a >= 0; a -= 1) {
    const { key: i, height: l } = t[a], c = Math.min(o.get(i) ?? 0, s - l);
    o.set(i, c), s = c;
  }
  return o;
}
function cw(e, t, { start: n, lane: r, end: o }) {
  const [s, a] = [Math.round(e) + 0.5, Math.round(t) + 0.5];
  return Math.abs(s - a) < 3 ? `M${n} ${a}H${o}` : `M${n} ${s}H${r}V${a}H${o}`;
}
const uw = "retainpdf:reader:favorites:v1:", dw = 500, Zs = 2e3;
function Qs() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function bu(e) {
  const t = `${e || ""}`.trim();
  return t ? `${uw}${t}` : "";
}
function fw(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, Zs), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function Ln(e, t = Qs()) {
  const n = bu(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), s = [];
    for (const a of Array.isArray(r) ? r : []) {
      const i = fw(a);
      i && !o.has(i.id) && (o.add(i.id), s.push(i));
    }
    return s;
  } catch {
    return [];
  }
}
const rs = /* @__PURE__ */ new Set();
function hw(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return rs.add(n), () => {
    rs.delete(n);
  };
}
function wu(e, t, n) {
  const r = bu(e), o = t.slice(0, dw);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...rs]) s(e);
  return o;
}
function mw(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, Zs);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function pw(e, t, { storage: n = Qs(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = yw } = {}) {
  const s = Ln(e, n), a = `${t.text || ""}`.trim().slice(0, Zs), i = Math.floor(Number(t.page));
  return !a || !Number.isFinite(i) || i < 1 || mw(s, a, i) ? s : wu(e, [{ id: o(), text: a, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...s], n);
}
function gw(e, t, n = Qs()) {
  return wu(e, Ln(e, n).filter((r) => r.id !== t), n);
}
function yw() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function bw(e) {
  const [t, n] = I(() => Ln(e));
  D(() => (n(Ln(e)), hw(e, () => n(Ln(e)))), [e]);
  const r = L(
    (s) => n(pw(e, s)),
    [e]
  ), o = L((s) => n(gw(e, s)), [e]);
  return { favorites: t, add: r, remove: o };
}
const En = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function ww(e, t) {
  const [n, r] = I([]), [o, s] = I(""), [a, i] = I({ status: "loading", message: "" }), [l, c] = I(0), u = L(() => c((y) => y + 1), []), d = N(0);
  D(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let y = !1;
    return e.list(t).then(
      (m) => {
        y || (r(m), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (m) => {
        if (y) return;
        const b = (m == null ? void 0 : m.status) === 404;
        i(b ? { status: "ready", message: "" } : { status: "failed", message: En(m) }), b || s(`高亮没读出来：${En(m)}`);
      }
    ), () => {
      y = !0;
    };
  }, [e, t, l]), D(() => {
    if (!o) return;
    const y = setTimeout(() => s(""), 4e3);
    return () => clearTimeout(y);
  }, [o]);
  const f = L(async (y) => {
    if (!e || !t) return null;
    d.current += 1;
    const m = { ...y, important: y.important ?? !1, id: `pending-${d.current}`, createdAt: "" };
    r((b) => [...b, m]);
    try {
      const b = await e.create(t, y);
      return r((v) => v.map((w) => w.id === m.id ? b : w)), b;
    } catch (b) {
      return r((v) => v.filter((w) => w.id !== m.id)), s(En(b)), null;
    }
  }, [e, t]), p = L(async (y, m) => {
    if (!e || !t || y.startsWith("pending-")) return !1;
    const b = (v) => r((w) => w.map((g) => g.id === y ? { ...g, important: v } : g));
    b(m);
    try {
      return await e.update(t, y, { important: m }), !0;
    } catch (v) {
      return b(!m), s(En(v)), !1;
    }
  }, [e, t]), S = L(async (y) => {
    if (!e || !t || y.startsWith("pending-")) return !1;
    let m;
    r((b) => (m = b.find((v) => v.id === y), b.filter((v) => v.id !== y)));
    try {
      return await e.remove(t, y), !0;
    } catch (b) {
      return (b == null ? void 0 : b.missing) === "highlight" ? !0 : (m && r((v) => [...v, m]), s(En(b)), !1);
    }
  }, [e, t]);
  return j(() => ({ highlights: n, add: f, setImportant: p, remove: S, error: o, load: a, reload: u }), [n, f, p, S, o, a, u]);
}
const $n = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function vu(e, t) {
  const n = $n(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === $n(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function ku(e) {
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
function vw({ highlights: e, notes: t, favorites: n = [] }) {
  var a;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var c;
    const l = t.find((u) => !r.has(u.id) && vu(u, i)) ?? null;
    return l && r.add(l.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((c = i.rects[0]) == null ? void 0 : c.y) ?? 0,
      quote: $n(i.text),
      body: (l == null ? void 0 : l.body) ?? "",
      important: i.important === !0 || (l == null ? void 0 : l.important) === !0,
      highlight: i,
      note: l,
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
      quote: $n(i.anchor.selectedText),
      body: i.body,
      important: i.important === !0,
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
      quote: $n(i.text),
      body: "",
      important: !1,
      highlight: null,
      note: null,
      favorite: i
    });
  const s = (i) => {
    var l, c, u;
    return ((l = i.highlight) == null ? void 0 : l.createdAt) || ((c = i.note) == null ? void 0 : c.createdAt) || ((u = i.favorite) == null ? void 0 : u.createdAt) || "";
  };
  return o.sort((i, l) => i.page - l.page || i.y - l.y || s(i).localeCompare(s(l)));
}
function kw(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const s = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((a) => s.includes(a));
  });
}
function Sw(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function Tw(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function OP(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of Sw(e)) {
    n.push(`## 第 ${r} 页`);
    for (const s of o) n.push(Tw(s));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const DP = "page", Ew = "retainpdf:reader:annotation-draft:v1:", Ei = /* @__PURE__ */ new Map();
function Mw(e) {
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
function xw(e) {
  const t = Ei.get(e);
  if (t) return t;
  const n = `${Ew}${e}:`, r = e ? Mw(n) : /* @__PURE__ */ new Map(), o = {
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
  return Ei.set(e, o), o;
}
const bo = (e, t) => e.trim() === t.trim();
function Rw({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: s, updateBody: a, removeNote: i }) {
  const [l, c] = I({}), [u, d] = I({}), f = xw(e), p = N({ documentId: e, annotations: n, notesLoad: r });
  p.current = { documentId: e, annotations: n, notesLoad: r };
  const S = N(/* @__PURE__ */ new Map()), y = N(/* @__PURE__ */ new Map()), m = N(/* @__PURE__ */ new Map()), b = N(/* @__PURE__ */ new Set()), v = L((M) => {
    const { key: T } = M, A = () => y.current.has(T) ? y.current.get(T) : (p.current.annotations.find((x) => x.key === T) ?? M).note, P = async () => {
      const x = f.get(T);
      if (!x || b.current.has(T)) return;
      const _ = A(), O = (_ == null ? void 0 : _.body) ?? "";
      let C = x.text.trim(), H = !1;
      if (!(bo(C, x.base) && !m.current.has(T)) && !bo(C, O)) {
        if (O.trim() && !bo(O, x.base) && O.trim() !== m.current.get(T) && (C = C ? `${O.trim()}

${C}` : O.trim(), H = !0), _)
          C ? y.current.set(T, await a(_.id, C)) : M.highlight && (await i(_), y.current.set(T, null));
        else if (C && M.highlight) {
          const { status: Q } = p.current.notesLoad;
          if (p.current.documentId === e && Q !== "ready") throw new Error(Q === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          y.current.set(T, await s(ku(M.highlight), C));
        }
        m.current.set(T, C);
      }
      const Y = f.get(T);
      Y && Y.text !== x.text ? f.set(T, { text: H ? `${C}

${Y.text}` : Y.text, base: C }) : f.set(T, null), H && d((Q) => ({ ...Q, [T]: (Q[T] ?? 0) + 1 }));
    }, R = (S.current.get(T) ?? Promise.resolve()).catch(() => {
    }).then(P).then(
      () => c((x) => {
        if (!(T in x)) return x;
        const { [T]: _, ...O } = x;
        return O;
      }),
      (x) => {
        throw c((_) => ({ ..._, [T]: x instanceof Error ? x.message : String(x) })), x;
      }
    );
    S.current.set(T, R);
    const E = () => {
      S.current.get(T) === R && (S.current.delete(T), y.current.delete(T));
    };
    return R.then(E, E), R;
  }, [e, f, s, a, i]), w = L(async (M) => {
    b.current.add(M.key);
    const T = S.current.get(M.key);
    if (!T) return M.note;
    let A = M.note;
    return await T.catch(() => {
    }).then(() => {
      y.current.has(M.key) && (A = y.current.get(M.key));
    }), A;
  }, []), g = L((M, T) => {
    if (!T) {
      b.current.delete(M);
      return;
    }
    f.set(M, null), c(({ [M]: A, ...P }) => P);
  }, [f]), k = t && o && r.status === "ready";
  return D(() => {
    if (k)
      for (const M of f.keys()) {
        const T = p.current.annotations.find((A) => A.key === M);
        T && v(T).catch(() => {
        });
      }
  }, [k, f]), j(() => ({ drafts: f, failures: l, merges: u, flush: v, close: w, closed: g }), [f, l, u, v, w, g]);
}
const Pw = 6e3;
function Iw(e) {
  const [t, n] = I(null), r = N(0), o = N(e);
  o.current = e, D(() => n(null), [e]), D(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), Pw);
    return () => clearTimeout(i);
  }, [t]);
  const s = L((i, l) => {
    r.current += 1;
    const c = r.current;
    n((u) => u ? { ...u, label: ` ${u.restores.length + 1} 条`, restores: [...u.restores, l], serial: c } : { label: i, restores: [l], failure: "", serial: c });
  }, []), a = L(() => {
    if (!t) return;
    const i = o.current;
    n(null), (async () => {
      const l = [];
      let c = "";
      for (const d of t.restores)
        try {
          await d();
        } catch (f) {
          l.push(d), c = (f instanceof Error ? f.message : String(f)) || "没存成";
        }
      if (!l.length || o.current !== i) return;
      r.current += 1;
      const u = r.current;
      n((d) => ({ label: t.label, restores: [...l, ...(d == null ? void 0 : d.restores) ?? []], failure: c, serial: u }));
    })();
  }, [t]);
  return { removed: t, offerUndo: s, undo: a };
}
const Hn = "annotations", Su = qt(null);
function Xt() {
  const e = kt(Su);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function Nw() {
  var e;
  try {
    const t = et();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function Aw({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r, activePanel: o, shellEl: s } = We(), a = j(Nw, []), i = ww(a.highlights, t), l = Zb({ port: a.notes, documentId: t, resetKey: n }), { favorites: c, add: u, remove: d } = bw(n), f = j(
    () => vw({ highlights: i.highlights, notes: l.notes, favorites: c }),
    [i.highlights, l.notes, c]
  ), p = N(0), S = N({}), [y, m] = I(null), [b, v] = I(null), [w, g] = I(null), { removed: k, offerUndo: M, undo: T } = Iw(n), [A, P] = I(""), [R, E] = I(null), [x, _] = I(!1), O = j(() => ({ host: R, setHost: E, taken: x, setTaken: _ }), [R, x]);
  D(() => {
    m(null), v(null), g(null), P("");
  }, [n]), D(() => {
    if (!A) return;
    const J = setTimeout(() => P(""), 4e3);
    return () => clearTimeout(J);
  }, [A]);
  const C = L((J, se) => {
    p.current += 1, m({ key: J, from: se, serial: p.current });
  }, []), { close: H, open: q } = l, Y = L((J) => {
    g(J), J && (H(), v(null));
  }, [H]);
  D(() => {
    (q || b) && g(null);
  }, [q, b]);
  const Q = j(() => ({ open: w, setOpen: Y }), [w, Y]), ee = L((J) => {
    var ve;
    const se = `highlight:${J.id}`;
    H(), v(se);
    const ce = (ve = s == null ? void 0 : s.closest(".reader-stage")) != null && ve.querySelector(":scope > .reader-book") ? null : s;
    o !== Hn && ce && ns(yu(ce.querySelector(Bt(J.page, J.pane))).room) || (C(se, "page"), r(Hn));
  }, [r, C, o, s, H]), Z = !!(a.notes && t), { create: fe, updateBody: pe, setImportant: Se, remove: he } = l, ue = L(async (J) => {
    await he(J.id);
    const se = i.highlights.some((ce) => vu(J, ce)) ? "批注" : "笔记";
    M(se, async () => {
      await fe(J.anchor, J.body, J.source, J.important);
    });
  }, [i.highlights, he, fe, M]), $e = Rw({
    documentId: t,
    canWrite: Z,
    annotations: f,
    notesLoad: l.load,
    highlightsReady: i.load.status === "ready",
    create: fe,
    updateBody: pe,
    removeNote: ue
  }), { add: oe, setImportant: de, remove: we } = i, W = L(async ({ highlight: J, note: se }, ce) => {
    J && J.important !== ce && !await de(J.id, ce) || !se || se.important === ce || J && ce || await Se(se.id, ce).catch((ve) => P(`没标成：${ve instanceof Error ? ve.message : String(ve)}`));
  }, [de, Se]), { drafts: te, close: re, closed: ye } = $e, F = L(async (J) => {
    var Ae;
    const { key: se, highlight: ce, favorite: ve } = J;
    if (ve) {
      d(ve.id), M("收藏", async () => u(ve));
      return;
    }
    let Ee = !1;
    try {
      const X = await re(J);
      if (!ce) {
        X && await ue(X), Ee = !0;
        return;
      }
      const ae = ((Ae = te.get(se)) == null ? void 0 : Ae.text.trim()) || (X == null ? void 0 : X.body) || "";
      X && await he(X.id);
      const be = (X == null ? void 0 : X.anchor) ?? ku(ce);
      Ee = await we(ce.id);
      let Me = !Ee;
      if (!Ee && !X) return;
      M(Ee ? "高亮" : "批注", async () => {
        const { id: Te, createdAt: Be, ...Pe } = ce;
        if (!Me && !await oe(Pe)) throw new Error("高亮没存成");
        Me = !0, ae && await fe(be, ae, X == null ? void 0 : X.source, X == null ? void 0 : X.important);
      });
    } catch (X) {
      throw P(`没删成：${X instanceof Error ? X.message : String(X)}`), X;
    } finally {
      ye(se, Ee);
    }
  }, [d, u, ue, we, he, oe, fe, M, te, re, ye]), B = L(async (J) => {
    const se = f.find(({ note: ce }) => (ce == null ? void 0 : ce.id) === J);
    se != null && se.note ? se.highlight ? await ue(se.note) : await F(se) : await he(J);
  }, [f, he, ue, F]), V = j(() => ({ ...l, remove: B }), [l, B]), le = !!(a.highlights && t), K = j(
    () => ({ canHighlight: le, canWrite: Z, highlights: i, notes: V, annotations: f, focus: y, point: C, editing: b, setEditing: v, annotate: ee, saver: $e, setImportant: W, remove: F, removed: k, undo: T, offerUndo: M, top: O, margin: Q, problem: A, bridge: S }),
    [le, Z, i, V, f, y, C, b, ee, $e, W, F, k, T, M, O, Q, A]
  );
  return /* @__PURE__ */ h(Su.Provider, { value: K, children: e });
}
const _w = dn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Aw, { children: /* @__PURE__ */ h(Xb, { extensions: t }) });
});
function Tu([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function Lw(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function Eu(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => Tu(o, t));
}
function $w(e, t, n = 0.06) {
  var S, y;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (S = e.sentenceBoxes) != null && S.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, s = r.map((m) => m[3] - m[1]).sort((m, b) => m - b), a = (y = e.sentenceBoxes) != null && y.length ? s[Math.floor(s.length / 2)] : 0;
  let i = Math.min(...r.map((m) => m[1])) - a * 2, l = Math.max(...r.map((m) => m[3])) + a * 2;
  o && (i = Math.max(i, o[1]), l = Math.min(l, o[3]));
  const c = Math.min(...r.map((m) => m[0]), (o == null ? void 0 : o[0]) ?? 1 / 0), u = Math.max(...r.map((m) => m[2]), (o == null ? void 0 : o[2]) ?? -1 / 0);
  if (i /= t.height, l /= t.height, l - i < n) {
    const m = (n - (l - i)) / 2;
    i = Math.max(0, i - m), l = Math.min(1, l + m);
  }
  const d = 0.015, f = Math.max(0, c / t.width - d), p = Math.max(0, i - d);
  return { left: f, top: p, width: Math.min(1, u / t.width + d) - f, height: Math.min(1, l + d) - p };
}
function Cw(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const Ow = 4200, Dw = 314, Bw = 1.1;
function Fw(e) {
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
function zw({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = I(null);
  D(() => {
    let i = !0;
    return n(t).then((l) => {
      i && o(l);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const s = r ? $w(t, r) : null;
  if (!t.page || !s || !r) return null;
  const a = Math.min(Dw, Math.round(s.width * r.width * Bw));
  return /* @__PURE__ */ $("div", { className: "reader-cite-preview", style: { width: a }, children: [
    /* @__PURE__ */ h(er, { pdf: e, page: t.page, region: s, cssWidth: a, label: `第 ${t.page} 页上的出处` }),
    Eu(t, r).map((i, l) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: Cw(i, s) }, l))
  ] });
}
function Hw({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const s = N(null), a = !!(e && e.page === t && (e.pane ?? "source") === n);
  return D(() => {
    var c;
    if (!a) return;
    const i = (c = s.current) == null ? void 0 : c.querySelector("span"), l = setTimeout(() => {
      var u;
      return (u = i == null ? void 0 : i.scrollIntoView) == null ? void 0 : u.call(i, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(l);
  }, [a, e == null ? void 0 : e.serial]), !e || !a ? null : /* @__PURE__ */ h("div", { ref: s, className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((i, l) => /* @__PURE__ */ h("span", { style: { left: i.left * r, top: i.top * o, width: i.width * r, height: i.height * o } }, l)) }, e.serial);
}
function Uw({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: s, visibleMode: a = "source" }) {
  const i = N(/* @__PURE__ */ new Map()), [l, c] = I(null), u = (e == null ? void 0 : e.citations) ?? null, d = N(/* @__PURE__ */ new Map()), f = N(() => null);
  f.current = (v) => {
    var g, k;
    const w = v.itemId ? n.find((M) => M.itemId === v.itemId) : null;
    return ((g = nt(w, r, "source")) == null ? void 0 : g.pageSize) ?? ((k = r == null ? void 0 : r.source) == null ? void 0 : k.pages.find((M) => M.page === v.page)) ?? null;
  };
  const p = N(() => null);
  p.current = (v, w) => {
    const g = v.itemId ? n.find((T) => T.itemId === v.itemId) : null, k = nt(g, r, "translated"), M = k && k.box.page === w ? rt(k, 1, 1) : null;
    return M ? [M] : null;
  };
  const S = L(async (v) => {
    const w = f.current(v);
    if (w || !v.page || !s) return w;
    const g = v.page;
    return d.current.has(g) || d.current.set(g, s.getPage(g).then((k) => k.getViewport({ scale: 1 }), () => null)), d.current.get(g);
  }, [s]);
  D(() => {
    if (!l) return;
    const v = setTimeout(() => c(null), Ow);
    return () => clearTimeout(v);
  }, [l]), D(() => {
    i.current.clear(), d.current.clear();
  }, [t, s]);
  const y = L((v) => {
    const w = Lw(v, a);
    if (!w) return;
    const { pane: g, page: k } = w;
    o(k, g, "出处");
    const M = Date.now();
    if (g === "translated") {
      const T = p.current(v, k);
      T ? c({ pane: g, page: k, boxes: T, serial: M }) : S(v).then((A) => c({ pane: g, page: k, boxes: A && v.blockBox ? [Tu(v.blockBox, A)] : [], serial: M }));
      return;
    }
    S(v).then((T) => c({ pane: g, page: k, boxes: Eu(v, T), serial: M }));
  }, [o, S, a]), m = L(async (v) => {
    let w = i.current.get(v);
    !w && u && t && ([w] = await u(t, [v]).catch(() => []), w && i.current.set(v, w)), w && y(w);
  }, [u, t, y]);
  return { citations: j(() => u && t ? {
    resolve: async (v) => {
      const w = await u(t, v);
      for (const g of w) i.current.set(g.ref, g);
      return w.map(Fw);
    },
    open: (v) => {
      const w = i.current.get(v.ref);
      w && y(w);
    },
    preview: s ? (v) => {
      const w = i.current.get(v.ref);
      return w != null && w.page ? /* @__PURE__ */ h(zw, { pdf: s, citation: w, sizeOf: S }) : null;
    } : void 0
  } : void 0, [u, t, y, s, S]), flash: l, openRef: u && t ? m : null };
}
async function ea(e, { page: t, pane: n, region: r, canvas: o }) {
  var i;
  const s = e[n] ?? (n === "translated" ? await ((i = e.loadTranslated) == null ? void 0 : i.call(e)) ?? null : null);
  if (s) return xy(s, t, r);
  const a = o ?? document.querySelector(`[${Le}="${n}"] [${Ce}="${t}"] canvas`);
  if (!a) throw new Error(`第 ${t} 页还没画出来，翻到那一页再试`);
  return Ry(a, r);
}
const jw = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, Mi = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function Ww(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(jw, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, s) => `${o ? `${o} ` : ""}${s}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => qw(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function qw(e) {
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
    t += Mi.test(o) || Mi.test(s) ? r : ` ${r}`;
  }
  return t;
}
const Kw = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function xi(e) {
  return Kw.test(e);
}
function Xw(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function Vw(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const l = e[i];
    return !!l && l.line === n.line && (xi(l.text) || Xw(l.text));
  };
  if (!r(t)) return null;
  let o = t, s = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(s + 1); ) s += 1;
  let a = !1;
  for (let i = o; i <= s; i += 1) xi(e[i].text) && (a = !0);
  if (!a) return null;
  for (; o < s && !e[o].text.trim(); ) o += 1;
  for (; s > o && !e[s].text.trim(); ) s -= 1;
  return [o, s];
}
function Yw(e) {
  const t = e.filter((s) => s.right - s.left > 0.5 && s.bottom - s.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((s, a) => (s.top + s.bottom) / 2 - (a.top + a.bottom) / 2), r = [];
  for (const s of n) {
    const a = r.at(-1), i = a ? Ri(a) : null;
    i && Jw(i, s) >= 0.5 * Math.min(i.bottom - i.top, s.bottom - s.top) ? a.push(s) : r.push([s]);
  }
  const o = [];
  for (const s of r) {
    const a = Ri(s), i = a.bottom - a.top, l = [...s].sort((u, d) => u.left - d.left);
    let c = null;
    for (const u of l)
      c && u.left - c.right <= i * 2 ? c.right = Math.max(c.right, u.right) : (c && o.push(c), c = { left: u.left, top: a.top, right: u.right, bottom: a.bottom });
    c && o.push(c);
  }
  return o;
}
function Ri(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function Jw(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const os = ".textLayer, .reader-layout-page, .reader-html-page", cr = ".reader-layout-page", Pi = "svg.reader-layout-math";
function ss(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Gw(e) {
  var t, n;
  return ((t = ss(e.startContainer)) == null ? void 0 : t.closest(os)) ?? ((n = ss(e.endContainer)) == null ? void 0 : n.closest(os)) ?? null;
}
const Zw = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, Qw = /^[\p{Script=Latin}\p{N}(\[$]/u;
function ev(e, t) {
  var a, i, l;
  let n = "", r = null, o = null, s = Number.NaN;
  for (const c of t.querySelectorAll(`text, ${Pi}`)) {
    if (!e.intersectsNode(c)) continue;
    let u, d = Number(c.getAttribute("x")), f, p;
    if (c.matches(Pi))
      u = `$${c.getAttribute("data-tex") || ""}$`, p = c.getAttribute("data-baseline"), f = d + Number(c.getAttribute("width") || 0);
    else {
      const y = c.textContent || "", m = c.firstChild;
      let b = 0, v = y.length;
      m && m === e.startContainer && (b = e.startOffset), m && m === e.endContainer && (v = e.endOffset), u = y.slice(b, v), p = c.getAttribute("y");
      let w = 0;
      try {
        w = ((a = c.getComputedTextLength) == null ? void 0 : a.call(c)) || 0;
      } catch {
        w = 0;
      }
      f = d + w, b > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const S = ((i = c.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && S !== o) n += `

`;
    else if (r !== null && p !== r) n += `
`;
    else if (n && Number.isFinite(s) && Number.isFinite(d)) {
      const y = Number((l = c.closest("[font-size]")) == null ? void 0 : l.getAttribute("font-size")) || 10;
      d - s > y * 0.2 && Zw.test(n) && Qw.test(u) && (n += " ");
    }
    n += u, r = p, o = S, s = f;
  }
  return n;
}
function tv(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = ss(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(cr)) ?? (n != null && n.querySelector(cr) ? n : null);
  if (r) {
    const o = r.matches(cr) ? [r] : [...r.querySelectorAll(cr)].filter((s) => t.intersectsNode(s));
    if (o.length) return o.map((s) => ev(t, s)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Mu(e) {
  return Ww(tv(e));
}
const nv = 4e3;
function rv(e, t, n) {
  if (e.length) {
    const o = wg(e, n), s = o ? qs(e).find((a) => a.id === o) : null;
    if (s) return s.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function Ii(e) {
  var s, a;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((a = (s = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : s.closest) == null ? void 0 : a.call(s, `[${Ce}]`)) ?? null;
  return r ? { text: Mu(e).slice(0, nv), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function Gr(e, t, n, r, o) {
  let s = null, a = 0.15;
  for (const i of e) {
    const l = nt(i, t, n);
    if (!l || l.box.page !== r) continue;
    const c = rt(l, 1, 1);
    if (!c) continue;
    const u = o.y < c.top ? c.top - o.y : o.y > c.top + c.height ? o.y - c.top - c.height : 0, d = o.x < c.left ? c.left - o.x : o.x > c.left + c.width ? o.x - c.left - c.width : 0, f = u + d * 0.25;
    (f < a || f === 0 && s === null) && (s = i, a = f);
  }
  return s;
}
function ov({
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
  const l = Number(e.getAttribute(Ce)) || 0;
  if (l < 1) return null;
  const c = e.getAttribute(Le) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, p = (r ? s.find((S) => S.itemId === r) ?? null : null) ?? (d ? Gr(s, i, c, l, d) : null);
  return {
    pane: c,
    page: l,
    itemId: (p == null ? void 0 : p.itemId) ?? null,
    selection: o,
    sourceText: `${(p == null ? void 0 : p.source.text) || (p == null ? void 0 : p.markdown) || ""}`.trim(),
    translatedText: `${(p == null ? void 0 : p.translatedBlockText) || (p == null ? void 0 : p.translated.text) || ""}`.trim(),
    section: rv(a, s, (p == null ? void 0 : p.source.page) ?? l),
    point: d
  };
}
const sv = 50, as = 1, av = 200;
function iv(e, t) {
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
function Ni(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function Ai(e, t, n) {
  const r = (i) => {
    const l = n ? t.slice(t.length - i) : t.slice(0, i);
    return n ? e.lastIndexOf(l) : e.indexOf(l);
  };
  let o = 0, s = t.length;
  for (; o < s; ) {
    const i = Math.floor((o + s + 1) / 2);
    r(i) >= 0 ? o = i : s = i - 1;
  }
  const a = o ? r(o) : -1;
  return { start: a, end: a + o, length: o };
}
const lv = 8;
function _i(e, t) {
  const n = Ni(e), r = Ni(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const s = Ai(n.chars, r, !1), a = Ai(n.chars, r, !0), i = Math.min(lv, r.length), l = s.length >= i, c = a.length >= i;
  return l && c && a.start >= s.start ? [n.at[s.start], n.at[a.end - 1] + 1] : l ? [n.at[s.start], e.length] : c ? [0, n.at[a.end - 1] + 1] : null;
}
function Li(e, t, n) {
  const r = e.filter((o) => {
    const s = o[n];
    return s && s[1] > t[0] && s[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function cv(e, t, n, r, o, s = 0) {
  var c;
  if (!e.length) return null;
  if (n === "translated" && s > 0 && e.every((u) => u.translated)) {
    const u = Math.min(s - 1, Math.max(0, Math.floor(o * s)));
    return ((c = e.find((d) => d.translated[1] > u)) == null ? void 0 : c.index) ?? e[e.length - 1].index;
  }
  if (!t || !e.some((u) => u.boxes.length)) return null;
  const a = t[0] + r * (t[2] - t[0]), i = t[1] + o * (t[3] - t[1]);
  let l = null;
  for (const u of e)
    for (const [d, f, p, S] of u.boxes) {
      const y = i < f ? f - i : i > S ? i - S : 0, m = a < d ? d - a : a > p ? a - p : 0, b = y * 4 + m;
      (!l || b < l.distance) && (l = { index: u.index, distance: b });
    }
  return (l == null ? void 0 : l.index) ?? null;
}
function uv(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - as), s = Math.min(r, n[1] + as);
  if (o <= 1 && s >= r) return e;
  const a = t[o - 1], i = t[s - 1], l = e.sourceText.slice(a.source[0], i.source[1]).trim(), c = a.translated && i.translated && e.translatedText ? e.translatedText.slice(a.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: l, translatedText: c, sentences: { from: o, to: s, count: r } };
}
function dv(e, t, n) {
  if (e.selection) {
    const a = _i(e.sourceText, e.selection);
    if (a) return Li(t, a, "source");
    const i = t.every((l) => l.translated) ? _i(e.translatedText, e.selection) : null;
    return i ? Li(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), s = cv(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return s ? [s, s] : null;
}
const fv = 1200;
function hv(e, t, n = fv) {
  return Promise.race([mv(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function mv(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < av) return e;
  const s = r.find((a) => a.itemId === e.itemId);
  if (!s || Br(s)) return e;
  try {
    const [a] = await t(n, [e.itemId]), i = a != null && a.found ? a.sentenceCount ?? 0 : 0;
    if (i < 2 + as || i > sv || a.sourceText !== e.sourceText) return e;
    const l = Array.from({ length: i }, (S, y) => `${e.itemId}#${y + 1}`), c = iv(await t(n, l), i);
    if (!c.length) return e;
    const u = a.translatedText === e.translatedText ? c : c.map((S) => ({ ...S, translated: null })), d = nt(s, o, e.pane), f = d ? rt(d, 1, 1) : null, p = dv(e, u, { blockBox: a.blockBox ?? null, rect: f });
    return p ? uv(e, u, p) : e;
  } catch {
    return e;
  }
}
function pv(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Ce}]`);
    if (!o) continue;
    const s = Number(o.getAttribute(Ce)) || 0, i = (o.closest(`[${Le}]`) ?? o).getAttribute(Le) === "translated" ? "translated" : "source", l = o.querySelector("canvas");
    if (s && l) return { page: s, pane: i, canvas: l, slot: o };
  }
  return null;
}
function xu({ onDone: e, onCancel: t, then: n = "带进提问" }) {
  const [r, o] = I(null), s = N(null), a = N(null);
  D(() => {
    const c = (u) => {
      u.key === "Escape" && (u.preventDefault(), u.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", c, !0), () => window.removeEventListener("keydown", c, !0);
  }, [t]);
  const i = (c, u) => {
    const d = a.current;
    d && (d.style.pointerEvents = "none");
    try {
      return pv(c, u);
    } finally {
      d && (d.style.pointerEvents = "");
    }
  }, l = r ? { left: Math.min(r.from.x, r.to.x), top: Math.min(r.from.y, r.to.y), width: Math.abs(r.to.x - r.from.x), height: Math.abs(r.to.y - r.from.y) } : null;
  return /* @__PURE__ */ $(
    "div",
    {
      ref: a,
      className: "reader-ask-crop",
      role: "presentation",
      onContextMenu: (c) => {
        c.preventDefault(), t();
      },
      onPointerDown: (c) => {
        var d, f;
        if (c.button !== 0) return;
        const u = i(c.clientX, c.clientY);
        u && (s.current = u, (f = (d = c.currentTarget).setPointerCapture) == null || f.call(d, c.pointerId), o({ from: { x: c.clientX, y: c.clientY }, to: { x: c.clientX, y: c.clientY } }));
      },
      onPointerMove: (c) => {
        r && o({ from: r.from, to: { x: c.clientX, y: c.clientY } });
      },
      onPointerUp: (c) => {
        const u = s.current, d = r == null ? void 0 : r.from;
        if (s.current = null, o(null), !u || !d) return;
        const f = My(u.canvas.getBoundingClientRect(), d, { x: c.clientX, y: c.clientY });
        f && e({ page: u.page, pane: u.pane, region: f, canvas: u.canvas, point: { x: d.x, y: d.y, target: u.slot } });
      },
      children: [
        /* @__PURE__ */ $("p", { className: "reader-ask-crop-hint", children: [
          "在书页上拖出一块，松开就",
          n,
          " · Esc 取消"
        ] }),
        l ? /* @__PURE__ */ h("div", { className: "reader-ask-crop-box", style: l }) : null
      ]
    }
  );
}
const $i = 5e4, gv = 2e4;
function wo(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function BP(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function yv(e, t = null) {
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
function bv(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function Ru(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function FP(e, t) {
  var r;
  const n = Ru(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function zP(e) {
  var o, s;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((s = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : s.trim()) || null;
}
function wv(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((s) => s.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? vv(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function vv(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function kv(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const s = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const a = wv(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: bv(o.selection, n),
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
function Sv(e, t, n, r) {
  var c, u, d;
  const o = ((d = (u = (c = e.context) == null ? void 0 : c.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, s = (o == null ? void 0 : o.document_id) || t || null, a = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: s, session_id: a }, l = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: wo(e.question.text, $i), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: wo(e.answer.text, $i),
      thought: e.answer.thought ? wo(e.answer.thought, gv) : null,
      usage: l,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function Tv(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function Ev(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function Mv(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function xv(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const Rv = 50, Pu = 2, vo = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function Pv() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function Ci(e) {
  var n, r, o, s;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((s = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : s.reason) || (e instanceof Error ? e.message : "")}`;
}
function Iv({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [s, a] = I(!1), [i, l] = I(vo), [c, u] = I(!1), [d, f] = I(""), [p, S] = I("idle"), [y, m] = I(null), [b, v] = I(0), [w, g] = I([]), k = L((W) => {
    m(W), g([]);
  }, []), M = L((W) => g((te) => [...te, W].slice(-Pu)), []), [T, A] = I(() => /* @__PURE__ */ new Map()), P = N(/* @__PURE__ */ new Set()), R = N(/* @__PURE__ */ new Map()), E = (W) => {
    if (!W) return null;
    const te = R.current.get(W);
    return te || (x.current.records.some((re) => re.message_id === W) ? W : null);
  }, x = N(i);
  x.current = i;
  const _ = N(t);
  _.current = t;
  const O = N(0), C = L(async (W, te, re, ye = []) => {
    if (!r) return;
    const F = await r.messages(W.conversation_id, { limit: Rv, ...re ? { beforeSeq: re } : {} }), B = [...F.messages, ...ye];
    O.current += 1;
    const V = {
      conversation: W,
      main: te ?? W,
      records: B,
      compactions: F.compactions || [],
      hasMore: F.has_more,
      key: `${W.conversation_id}:${O.current}`,
      initial: kv(B, F.compactions || [], _.current.documentId)
    };
    x.current = V, l(V);
  }, [r]), H = L(async () => {
    a(!0);
    const W = x.current.conversation;
    if (!(!r || (W == null ? void 0 : W.kind) === "main" && W.status !== "archived")) {
      u(!0), f("");
      try {
        const te = await r.main(_.current.documentId || void 0);
        await C(te, te);
      } catch (te) {
        f(te instanceof Error ? te.message : String(te));
      } finally {
        u(!1);
      }
    }
  }, [r, C]), q = L((W) => {
    k(W), H();
  }, [H]), Y = N(t.documentId);
  D(() => {
    Y.current !== t.documentId && (Y.current = t.documentId, x.current = vo, l(vo), k(null), A(/* @__PURE__ */ new Map()), R.current.clear(), s && H());
  }, [t.documentId, s, H]);
  const Q = L(async () => {
    const W = x.current, te = W.records[0];
    if (!(!W.conversation || !te || !W.hasMore)) {
      u(!0);
      try {
        await C(W.conversation, W.main, te.seq, W.records);
      } finally {
        u(!1);
      }
    }
  }, [C]), ee = L(async (W) => {
    const te = () => x.current.records.some((re) => re.message_id === W);
    for (let re = 0; re < 20 && !te() && x.current.hasMore; re += 1) await Q();
    for (const [re, ye] of R.current) if (ye === W) return re;
    return te() ? W : null;
  }, [Q]), Z = L(async (W) => {
    const re = x.current.conversation;
    if (!r || !re) return;
    for (const K of W.memoryIds) P.current.add(K);
    let ye = W.memoryIds;
    if (!ye.length && o && W.startedAt) {
      const K = Ev(
        await o.list({ source_conversation_id: re.conversation_id, created_after: Tv(W.startedAt) }).catch(() => []),
        P.current
      );
      for (const se of K) P.current.add(se.id);
      ye = K.map((se) => se.id);
      const J = W.answerId;
      K.length && J && A((se) => new Map(se).set(J, K));
    }
    const F = Sv({ ...W, memoryIds: ye }, _.current.documentId, Pv(), E(W.editedFrom));
    let B;
    try {
      B = await r.append(re.conversation_id, F);
    } catch (K) {
      if (re.kind !== "side" || !/ask_conversation_not_open/.test(Ci(K))) throw K;
      await r.reopen(re.conversation_id), B = await r.append(re.conversation_id, F);
    }
    const [V, le] = B.messages;
    W.questionId && V && R.current.set(W.questionId, V.message_id), W.answerId && le && R.current.set(W.answerId, le.message_id), l((K) => {
      var J;
      return ((J = K.conversation) == null ? void 0 : J.conversation_id) === re.conversation_id ? { ...K, conversation: B.conversation, records: [...K.records, ...B.messages] } : K;
    }), n == null || n(B.messages), B.compaction_due && re.kind === "main" && r.compact(re.conversation_id).then(() => v((K) => K + 1), () => {
    });
  }, [r, o, n]), fe = L(async (W) => {
    const te = x.current.conversation, re = E(W);
    if (!r || !te || !re) return null;
    try {
      await r.supersede(te.conversation_id, re);
    } catch (B) {
      if (!/ask_message_superseded/.test(Ci(B))) throw B;
    }
    const ye = x.current.records.find((B) => B.message_id === re), F = x.current.records.findIndex((B) => B.message_id === re);
    return l((B) => ({ ...B, records: B.records.map((V, le) => le >= F && F >= 0 && !V.superseded_at ? { ...V, superseded_at: "now" } : V) })), (ye == null ? void 0 : ye.selection) ?? null;
  }, [r]), pe = L((W) => {
    Z(W).catch((te) => f(`这一轮没存上：${te instanceof Error ? te.message : String(te)}`));
  }, [Z]), Se = L(async (W) => {
    var ye;
    const te = x.current, re = te.main;
    if (!(!r || !re || ((ye = te.conversation) == null ? void 0 : ye.kind) !== "main")) {
      f("");
      try {
        const F = Mv(te.records, W), B = await r.fork({
          parent_id: re.conversation_id,
          ...F ? { forked_from_message_id: F } : {},
          title: xv(W.text),
          ..._.current.documentId ? { document_id: _.current.documentId } : {}
        });
        await C(B, re);
      } catch (F) {
        f(`开不了副对话：${F instanceof Error ? F.message : String(F)}`);
      }
    }
  }, [r, C]), he = L(async (W) => {
    const te = x.current.main;
    if (r)
      try {
        await C(await r.get(W), te);
      } catch (re) {
        f(`打不开副对话：${re instanceof Error ? re.message : String(re)}`);
      }
  }, [r, C]), ue = L(async () => {
    const W = x.current.main;
    W && await C(W, W).catch(() => {
    });
  }, [C]), $e = L(async () => {
    const W = x.current.conversation;
    if (!(!r || (W == null ? void 0 : W.kind) !== "side")) {
      S("busy");
      try {
        await r.close(W.conversation_id), S("idle"), await ue();
      } catch {
        S("failed");
      }
    }
  }, [r, ue]), oe = L(async () => r != null && r.archived ? r.archived(_.current.documentId) : [], [r]), de = L(async (W) => {
    f(""), k(null);
    try {
      await C(W, x.current.main);
    } catch (te) {
      f(`打不开这个对话：${te instanceof Error ? te.message : String(te)}`);
    }
  }, [C, k]), we = L(async () => {
    const W = x.current.main;
    if (!r || !W) return;
    await r.archive(W.conversation_id);
    const te = await r.main(_.current.documentId || void 0);
    await C(te, te);
  }, [r, C]);
  return {
    visible: s,
    view: i,
    loading: c,
    error: d,
    pending: y,
    compacted: b,
    setPending: k,
    extras: w,
    addExtra: M,
    closingSide: p,
    notices: T,
    persistent: !!r,
    openMain: H,
    ask: q,
    close: L(() => a(!1), []),
    loadEarlier: Q,
    locate: ee,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: E,
    onTurn: pe,
    rewrite: fe,
    fork: Se,
    openSide: he,
    backToMain: ue,
    closeSide: $e,
    archiveMain: we,
    listArchived: oe,
    viewArchived: de,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function Oi(e, t, n) {
  var l;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const s = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", a = ((l = r == null ? void 0 : r.item_ids) == null ? void 0 : l[0]) ?? null, i = yv({ item_ids: [], ...r, page: o, pane: s }, n(a, s, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80), stored: { conversationId: e.conversation_id, seq: e.seq } };
}
function Nv({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, s] = I([]), a = N(0), i = N(r);
  i.current = r;
  const l = () => (a.current += 1, a.current);
  D(() => {
    var p, S;
    if (s([]), !e || !t) return;
    let d = !1;
    const f = (y) => {
      !d && y.length && s((m) => [...m, ...y]);
    };
    return (p = e.threads) == null || p.list(t).then(
      (y) => f(y.map((m) => ({ key: l(), anchor: m.anchor, threadId: m.threadId, title: m.title }))),
      () => {
      }
    ), (S = e.conversations) == null || S.bookMessages(t).then(
      (y) => f(y.map((m) => Oi(m, l(), i.current)).filter((m) => !!m)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const c = L((d) => {
    const f = d.filter((p) => !p.document_id || p.document_id === t).map((p) => Oi(p, l(), i.current)).filter((p) => !!p);
    f.length && s((p) => [...p.filter((S) => !f.some((y) => y.messageId === S.messageId)), ...f]);
  }, [t]), u = L((d) => s((f) => f.filter((p) => p.key !== d)), []);
  return { marks: o, addRecords: c, removeMark: u };
}
function Av(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function _v(e, t, n) {
  var o;
  const r = Ru(e);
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
function Lv({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(Jn, { ...Re, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const s = e(r), a = (o.selection || o.text).trim();
      s && a && n(s, a, t(o.questionId));
    }
  };
}
function $v({ saved: e, onShow: t, onDone: n }) {
  return D(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ h(Jn, { ...Re, "aria-hidden": !0 }),
    /* @__PURE__ */ $("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ h(G, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ $("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const Cv = fn(() => import("./ReaderAskPanel-bKmvcDc_.js"));
function Ov({
  port: e,
  notes: t,
  documentId: n,
  jobId: r,
  versionId: o,
  regions: s,
  metadata: a,
  bookmarks: i,
  hoveredItemId: l,
  resetKey: c,
  goToPage: u,
  pageCount: d,
  editBlock: f,
  jumpToBlock: p,
  pdfDocuments: S,
  loadTranslatedPdf: y,
  currentPage: m,
  visibleMode: b,
  activePanel: v = null,
  panelHost: w = null
}) {
  const g = j(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), k = L((U, z, ne) => {
    const ie = U ? s.find((ge) => ge.itemId === U) : null, me = ie ? nt(ie, a, z) : null, _e = me && me.box.page === ne ? rt(me, 1, 1) : null;
    return _e ? { x: _e.left, y: _e.top } : null;
  }, [s, a]), M = Nv({ port: e, documentId: n, resetKey: c, pointOf: k }), T = Iv({ port: e, book: g, onAppended: M.addRecords }), A = Uw({ port: e, jobId: r, regions: s, metadata: a, goToPage: u, pdf: S.source, visibleMode: b }), [P, R] = I(null), [E, x] = I(null), _ = L(
    (U, z, ne, ie) => ov({
      pageElement: (U == null ? void 0 : U.closest(`[${Ce}]`)) ?? null,
      clientX: z,
      clientY: ne,
      itemId: l(),
      selection: ie,
      regions: s,
      bookmarks: i,
      metadata: a
    }),
    [l, s, i, a]
  ), O = L(() => {
    var z;
    const U = Ii(((z = globalThis.getSelection) == null ? void 0 : z.call(globalThis)) ?? null);
    return !U.text || !U.element || !U.rect ? null : _(U.element, U.rect.left + U.rect.width / 2, U.rect.top + U.rect.height / 2, U.text);
  }, [_]), [C, H] = I(null), [q, Y] = I(null), Q = N({ visible: T.visible, pending: T.pending, legacy: E });
  Q.current = { visible: T.visible, pending: T.pending, legacy: E };
  const ee = N(0), Z = L((U) => {
    const z = ++ee.current;
    hv(U, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then((ne) => {
      z === ee.current && fe(ne);
    });
  }, [e, r, s, a, T.ask]), fe = (U) => {
    const { visible: z, pending: ne, legacy: ie } = Q.current;
    if (z && !ie && ne && !Dv(ne, U)) {
      H(U);
      return;
    }
    H(null), x(null), T.ask(U);
  };
  D(() => {
    (!T.pending || !T.visible) && H(null);
  }, [T.pending, T.visible]);
  const pe = j(() => C ? {
    label: Bv(C),
    replace: () => {
      H(null), T.setPending(C);
    },
    ...T.extras.length < Pu ? {
      add: () => {
        H(null), T.addExtra(C);
      }
    } : {},
    dismiss: () => H(null)
  } : null, [C, T.extras.length, T.setPending, T.addExtra]);
  D(() => {
    if (!e) return;
    const U = (z) => {
      var me;
      if (z.key !== "?" || z.metaKey || z.ctrlKey || z.altKey || z.defaultPrevented) return;
      const ne = z.target;
      if ((me = ne == null ? void 0 : ne.closest) != null && me.call(ne, "input, textarea, select, [contenteditable='true']")) return;
      const ie = O();
      ie && (z.preventDefault(), z.stopImmediatePropagation(), Z(ie));
    };
    return window.addEventListener("keydown", U, !0), () => window.removeEventListener("keydown", U, !0);
  }, [e, O, Z]);
  const Se = N(S);
  Se.current = S;
  const he = N(y);
  he.current = y;
  const ue = L(async ({ page: U, pane: z, region: ne, canvas: ie }) => {
    const me = await ea({ ...Se.current, loadTranslated: () => {
      var _e;
      return ((_e = he.current) == null ? void 0 : _e.call(he)) ?? Promise.resolve(null);
    } }, { page: U, pane: z, region: ne, canvas: ie });
    return new File([me], Py(U, ne), { type: "image/png" });
  }, []), [$e, oe] = I(null), de = N(T.pending);
  de.current = T.pending;
  const we = j(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(Df, { ...Re, "aria-hidden": !0 }),
    run: () => {
      const U = de.current, z = (U == null ? void 0 : U.pane) || (b === "translated" ? "translated" : "source");
      return ue({ page: (U == null ? void 0 : U.page) || m() || 1, pane: z, region: Yr });
    }
  }], [ue, m, b]), [W, te] = I(!1), [re, ye] = I(""), F = L(async (U) => {
    te(!1), ye("");
    try {
      const z = await ue(U), ne = _(U.point.target, U.point.x, U.point.y, "");
      oe((ie) => ({ id: ((ie == null ? void 0 : ie.id) || 0) + 1, files: [z] })), ne ? Z({ ...ne, itemId: null, sourceText: "", translatedText: "" }) : T.openMain();
    } catch (z) {
      ye(z instanceof Error ? z.message : String(z));
    }
  }, [ue, _, Z]), B = L(() => te(!1), []), V = L(() => {
    ye(""), te((U) => !U);
  }, []), le = L(async (U) => {
    if (U.threadId && (e != null && e.threads) && n) {
      try {
        const z = await e.threads.get(n, U.threadId);
        x({ anchor: z.anchor || U.anchor, messages: z.messages || [], mark: U });
      } catch {
        x({ anchor: U.anchor, messages: [], mark: U });
      }
      return;
    }
    await K(U.messageId);
  }, [e, n]), K = async (U) => {
    x(null), await T.openMain();
    const z = U ? await T.locate(U) : null;
    z && Y((ne) => ({ id: z, serial: ((ne == null ? void 0 : ne.serial) || 0) + 1 }));
  }, J = N(K);
  J.current = K;
  const se = L((U) => {
    var z;
    return void J.current((z = U.source) == null ? void 0 : z.messageId);
  }, []), ce = j(() => t.enabled ? Lv({
    anchorOf: (U) => _v(U, k, b === "translated" ? "translated" : "source"),
    sourceOf: (U) => {
      var ie;
      const z = (ie = T.view.conversation) == null ? void 0 : ie.conversation_id, ne = U ? T.storedIdOf(U) : null;
      return z && ne ? { conversationId: z, messageId: ne } : null;
    },
    save: (U, z, ne) => {
      t.create(U, z, ne).then(
        (ie) => R((me) => ({ note: ie, error: "", serial: ((me == null ? void 0 : me.serial) || 0) + 1 })),
        (ie) => R((me) => ({ note: null, error: ie instanceof Error ? ie.message : String(ie), serial: ((me == null ? void 0 : me.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, k, b, T.view.conversation, T.storedIdOf]), ve = L((U) => {
    u(U.anchor.page, U.anchor.pane, "笔记"), t.setOpen({ id: U.id, editing: !1 }), R(null);
  }, [u, t.setOpen]), Ee = L((U) => {
    var ie;
    if (!e) return [];
    const z = Ii(((ie = globalThis.getSelection) == null ? void 0 : ie.call(globalThis)) ?? null), ne = _(U.target, U.clientX, U.clientY, z.element ? z.text : "");
    return ne ? [{
      key: "ask",
      label: ne.selection ? "问这段" : "在这里提问",
      hint: ne.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: ne.selection ? "提问" : void 0,
      onSelect: () => Z(ne)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        ye(""), te(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !ne.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(Av(ne, o))
    }] : []] : [];
  }, [e, _, Z, t.enabled, t.startDraft, o]), Ae = E ? {
    anchor: E.anchor,
    messages: E.messages,
    onClose: () => x(null),
    onDelete: e != null && e.threads && E.mark.threadId ? () => {
      e.threads.remove(n, E.mark.threadId).catch(() => {
      }), M.removeMark(E.mark.key), x(null);
    } : void 0
  } : null, X = j(() => f ? (U, z) => {
    f(U, z ?? void 0), requestAnimationFrame(() => p(U, "translated"));
  } : null, [f, p]), ae = L((U) => Wc(s, U), [s]), [be, Me] = I(0), Te = L(({ mode: U, width: z }) => {
    Me(U === "dock" ? Math.round(z) : 0);
  }, []), Be = !T.persistent || !!T.view.conversation || !!T.error, [Pe, qe] = I(0);
  D(() => {
    if (!T.visible) return;
    qe(m());
    let U = 0;
    const z = () => {
      window.clearTimeout(U), U = window.setTimeout(() => qe(m()), 200);
    };
    return document.addEventListener("scroll", z, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", z, { capture: !0 }), window.clearTimeout(U);
    };
  }, [T.visible, m]);
  const Ue = e && (T.visible && Be || E) ? /* @__PURE__ */ h(Vn, { fallback: null, children: /* @__PURE__ */ h(
    Cv,
    {
      port: e,
      jobId: r,
      book: g,
      ask: T,
      legacy: Ae,
      onShowSelection: ({ page: U, pane: z }) => u(U, z, "提问"),
      onJumpToPage: (U) => u(U, void 0, "提问"),
      pageCount: d,
      onLayout: Te,
      dockTaken: v !== null,
      dockHost: w,
      onEditBlock: X,
      canEditBlock: ae,
      attachTools: we,
      attachRequest: $e,
      reading: Pe > 0 ? { page: Pe, pane: b === "translated" ? "translated" : "source" } : null,
      contextOffer: pe,
      focusMessage: q,
      extraAnswerActions: ce ? [ce] : void 0,
      citations: A.citations
    }
  ) }) : null, it = L(() => R(null), []), Xe = W || re || P ? /* @__PURE__ */ $(Ne, { children: [
    W ? /* @__PURE__ */ h(xu, { onDone: (U) => void F(U), onCancel: B }) : null,
    re ? /* @__PURE__ */ $("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => ye(""), children: [
      "截图没成：",
      re
    ] }) : null,
    /* @__PURE__ */ h($v, { saved: P, onShow: ve, onDone: it })
  ] }) : null, Je = T.visible && Be || !!E, Ge = T.close, Lt = L(() => {
    if (Je) {
      x(null), Ge();
      return;
    }
    T.openMain();
  }, [Je, Ge, T.openMain]);
  return { marks: M.marks, pointOf: k, onMark: le, menuItems: Ee, panel: Ue, overlay: Xe, cropping: W, toggleCrop: V, open: T.openMain, toggle: Lt, showing: Je, reserveRight: Je ? be : 0, enabled: !!e, backToConversation: se, citationFlash: A.flash, openCitation: A.openRef };
}
function Dv(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function Bv(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const Fv = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function zv() {
  const e = We(), t = j(() => {
    try {
      return et().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r, margin: o } = Xt(), s = Ov({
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
  }), { marks: a, pointOf: i, onMark: l, menuItems: c, panel: u, overlay: d, cropping: f, toggleCrop: p, enabled: S, toggle: y, showing: m, reserveRight: b, backToConversation: v, citationFlash: w, openCitation: g } = s;
  D(() => (r.current = S ? { backToConversation: v, openCitation: g } : {}, () => {
    r.current = {};
  }), [r, S, v, g]);
  const { documentId: k } = e, M = j(
    () => t ? rw({ marks: a, pointOf: i, port: t, documentId: k, open: o.open, setOpen: o.setOpen, onMark: l, onCite: g }) : [],
    [a, i, t, k, o, l, g]
  ), T = j(() => S ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: Is,
      pressed: m,
      onClick: y
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Bf,
      place: "bottom",
      pressed: f,
      onClick: p
    }],
    menuItems: c,
    margin: M,
    // 点了回答里的出处角标：原文栏那一页上那几句亮几秒（只看译文时是译文栏整段）。
    pageLayer: w ? ({ page: A, width: P, height: R, pane: E }) => /* @__PURE__ */ h(Hw, { flash: w, page: A, pane: E, width: P, height: R }) : void 0,
    shortcuts: Fv,
    reserveRight: b,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: f
  } : {}, [S, c, M, y, m, b, f, p, w]);
  return at(T), /* @__PURE__ */ $(Ne, { children: [
    u,
    d
  ] });
}
const Hv = { id: "ask", title: "提问", Component: zv };
function Uv({ entry: e, saver: t, focused: n, onDone: r }) {
  const { drafts: o, flush: s } = t, a = t.failures[e.key], [i, l] = I(() => {
    var f;
    return ((f = o.get(e.key)) == null ? void 0 : f.text) ?? e.body;
  }), c = N({ entry: e, flush: s });
  c.current = { entry: e, flush: s };
  const u = N(!1), d = async (f) => {
    try {
      await s(e), f && !o.get(e.key) && r(e.key);
    } catch {
    }
  };
  return D(() => () => {
    c.current.flush(c.current.entry).catch(() => {
    });
  }, []), /* @__PURE__ */ $("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      Gn,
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
          var p;
          l(f.target.value), o.set(e.key, { text: f.target.value, base: ((p = o.get(e.key)) == null ? void 0 : p.base) ?? e.body });
        },
        onBlur: () => void d(document.hasFocus()),
        onKeyDown: (f) => {
          Vr(f.nativeEvent) || (f.key === "Escape" || f.key === "Enter" && (f.metaKey || f.ctrlKey)) && (f.preventDefault(), f.stopPropagation(), d(!0));
        }
      }
    ),
    a ? /* @__PURE__ */ $("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      a
    ] }) : null
  ] });
}
function jv({ entry: e, writing: t, focused: n, state: r, onDone: o }) {
  var p;
  const { saver: s, setEditing: a, setImportant: i, remove: l, bridge: c, canWrite: u } = r, d = (p = e.note) != null && p.source && c.current.backToConversation ? e.note : null, f = e.quote ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: e.quote }) : null;
  return t ? /* @__PURE__ */ $(Ne, { children: [
    f,
    /* @__PURE__ */ h(Uv, { entry: e, saver: s, focused: n, onDone: o }, s.merges[e.key] ?? 0)
  ] }) : /* @__PURE__ */ $(Ne, { children: [
    f,
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-margin-text",
        onClick: (S) => {
          var y, m;
          !u || S.target.closest("a, sup.reader-note-cite") || ((m = (y = globalThis.getSelection) == null ? void 0 : y.call(globalThis)) == null ? void 0 : m.isCollapsed) === !1 || a(e.key);
        },
        children: /* @__PURE__ */ h(Gs, { body: e.body, onCite: (S) => {
          var y, m;
          return (m = (y = c.current).openCitation) == null ? void 0 : m.call(y, S);
        } })
      }
    ),
    /* @__PURE__ */ $("div", { className: "reader-margin-words", children: [
      u ? /* @__PURE__ */ h(G, { className: "reader-margin-word", onClick: () => a(e.key), children: "改" }) : null,
      u ? /* @__PURE__ */ h(G, { className: "reader-margin-word", onClick: () => void i(e, !e.important), children: e.important ? "取消重点" : "标为重点" }) : null,
      /* @__PURE__ */ h(G, { className: "reader-margin-word", onClick: () => void l(e).catch(() => {
      }), children: "删" }),
      d ? /* @__PURE__ */ h(G, { className: "reader-margin-word", title: "打开对话，滚到存这条笔记的那一问", onClick: () => {
        var S, y;
        return (y = (S = c.current).backToConversation) == null ? void 0 : y.call(S, d);
      }, children: "回到对话" }) : null
    ] })
  ] });
}
function Wv({ notes: e }) {
  const [t, n] = I(""), r = N(!1), o = async () => {
    if (!r.current) {
      if (!t.trim()) {
        e.close();
        return;
      }
      r.current = !0, await e.save(It, t.trim()).catch(() => {
      }), r.current = !1;
    }
  };
  return /* @__PURE__ */ $("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      Gn,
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
          Vr(s.nativeEvent) || (s.key === "Escape" || s.key === "Enter" && (s.metaKey || s.ctrlKey)) && (s.preventDefault(), s.stopPropagation(), o());
        }
      }
    ),
    e.error ? /* @__PURE__ */ $("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      e.error
    ] }) : null
  ] });
}
function qv() {
  const { activePanel: e } = We(), { annotations: t, notes: n, editing: r, setEditing: o, saver: s, setImportant: a, remove: i, bridge: l, canWrite: c } = Xt(), { open: u, draft: d, setOpen: f, close: p } = n, S = e === Hn;
  return j(() => {
    var w;
    if (!c) return [];
    const y = { saver: s, setEditing: o, setImportant: a, remove: i, bridge: l, canWrite: c }, m = (g) => {
      var k, M;
      return (M = (k = l.current).backToConversation) == null ? void 0 : M.call(k, g);
    }, b = (g) => {
      var k, M;
      return (M = (k = l.current).openCitation) == null ? void 0 : M.call(k, g);
    }, v = t.flatMap((g) => {
      var q;
      const { key: k, note: M, page: T, pane: A, y: P } = g, R = !S && r === k, E = !S && !!s.failures[k], x = R || E;
      if (!M && !x) return [];
      const _ = x || !!(M && (u == null ? void 0 : u.id) === M.id), O = () => {
        o((Y) => Y === k ? null : Y), p();
      }, C = M ? Js(M.body, 80) : "正在写", H = (q = g.highlight) == null ? void 0 : q.rects.at(-1);
      return [{
        key: k,
        kind: "note",
        page: T,
        pane: A,
        y: P,
        title: C,
        ...H ? { foot: { x: H.x, y: H.y + H.h } } : null,
        label: `${M ? "笔记" : "批注"}：${C}`,
        open: _,
        toggle: (Y) => {
          Y ? M && (o(null), f({ id: M.id, editing: !1 })) : O();
        },
        body: (Y) => {
          const Q = /* @__PURE__ */ h(
            jv,
            {
              entry: g,
              writing: x,
              focused: R,
              state: y,
              onDone: () => o((ee) => ee === k ? null : ee)
            }
          );
          return Y ? M && !x ? /* @__PURE__ */ h(es, { note: M, anchor: M.anchor, editing: (u == null ? void 0 : u.editing) ?? !1, notes: n, important: { on: g.important, toggle: () => void a(g, !g.important) }, onBack: l.current.backToConversation ? m : void 0, onCite: b }) : /* @__PURE__ */ h("div", { className: "reader-note-card reader-floating-surface", children: Q }) : Q;
        }
      }];
    });
    return d && v.push({
      key: `note:${It}`,
      kind: "note",
      page: d.page,
      pane: d.pane,
      y: ((w = d.point) == null ? void 0 : w.y) ?? 0.04,
      title: "正在记",
      label: "正在记的这一笔",
      open: (u == null ? void 0 : u.id) === It,
      toggle: (g) => {
        g || p();
      },
      body: (g) => g ? /* @__PURE__ */ h(es, { note: null, anchor: d, editing: !0, notes: n }) : /* @__PURE__ */ h(Wv, { notes: n })
    }), v;
  }, [t, n, u, d, f, p, r, o, s, a, i, l, c, S]);
}
function Kv({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ $("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ h("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ h(G, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function ta(e) {
  const t = N(!1);
  return e && (t.current = !0), t.current;
}
const Xv = fn(() => import("./AnnotationsPanel-CiIhDI3n.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), Iu = { id: Hn, label: "批注", short: "批注", Icon: Jn, needsJob: !1, width: 340 };
function Vv() {
  const e = We(), t = e.activePanel === Iu.id;
  if (!ta(t)) return null;
  const r = /* @__PURE__ */ h(Vn, { fallback: null, children: /* @__PURE__ */ h(Xv, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? mn(r, e.panelHost) : r;
}
function Yv() {
  const { activePanel: e, versionId: t } = We(), { removed: n, undo: r, problem: o, canWrite: s, notes: a, focus: i, bridge: l } = Xt(), c = qv(), u = j(() => s ? {
    margin: c,
    book: {
      notes: {
        state: a,
        versionId: t,
        pointed: (i == null ? void 0 : i.from) === "list" && i.key.startsWith("note:") ? { id: i.key.slice(5), serial: i.serial } : null,
        onBack: (d) => {
          var f, p;
          return (p = (f = l.current).backToConversation) == null ? void 0 : p.call(f, d);
        },
        onCite: (d) => {
          var f, p;
          return (p = (f = l.current).openCitation) == null ? void 0 : p.call(f, d);
        }
      }
    }
  } : {}, [s, c, a, t, i, l]);
  return at(u), /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ h(Vv, {}),
    /* @__PURE__ */ h(Kv, { removed: n, onUndo: r }),
    o && e !== Hn ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const Jv = {
  id: "annotations",
  title: "批注",
  Component: Yv,
  panels: [Iu]
};
function Nt() {
  try {
    return et().translationVersions ?? null;
  } catch {
    return null;
  }
}
function Gv(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function Zv(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function Nu(e, t, n) {
  const r = new URL(e);
  return r.searchParams.set("job_id", t), r.searchParams.delete("block_id"), n && r.searchParams.set("page_idx", `${n - 1}`), `${r.pathname}${r.search}${r.hash}`;
}
function Qv({ documentId: e, jobId: t }) {
  const [n, r] = I([]), [o, s] = I(null), [a, i] = I(null), [l, c] = I(!1);
  D(() => {
    r([]), i(null), c(!1);
    const d = Nt();
    if (!d || !e) return;
    let f = !1;
    return d.list(e).then((p) => {
      f || (r(p.versions), s(p.currentVersionId), i(p.study ?? null), c(!0));
    }).catch(() => {
    }), () => {
      f = !0;
    };
  }, [e, t]);
  const u = a != null && a.jobIds.includes(t) ? a.versionId : Zv(n, t, o);
  return j(() => ({ versions: n, readingVersionId: u, currentVersionId: o, study: a, loaded: l }), [n, u, o, a, l]);
}
function e0({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, s] = I(null), [a, i] = I(""), [l, c] = I(""), u = N(0);
  D(() => {
    u.current += 1, s(null), i(""), c("");
  }, [e, t]);
  const d = L((S) => {
    const y = Nt(), m = n.find((v) => v.versionId === S);
    if (!y || !m || !e) return;
    const b = ++u.current;
    i(S), c(""), (async () => {
      const v = et(), w = await y.resolveJob(e, S);
      if (!w) throw new Error("这一份还没有能读的译文。");
      const g = await v.loadReaderPayload(w, { includeOptionalArtifacts: !0 }), k = v.resolveReaderTranslatedPdfUrl(g.jobPayload, g.manifestPayload);
      if (!k) throw new Error("这一份没有译文 PDF。");
      return { versionId: S, name: m.name, jobId: w, url: k, regions: Gv(Jl(g.regionsPayload)) };
    })().then((v) => {
      b === u.current && s(v);
    }).catch((v) => {
      b === u.current && c((v == null ? void 0 : v.message) || "这一份打不开。");
    }).finally(() => {
      b === u.current && i("");
    });
  }, [e, n]), f = L(() => {
    u.current += 1, s(null), i(""), c("");
  }, []), p = L(async () => {
    var m, b;
    const S = Nt();
    if (!S || !o || !e) return;
    try {
      await S.select(e, o.versionId);
    } catch (v) {
      c((v == null ? void 0 : v.message) || "换不过去，请稍后再试。");
      return;
    }
    const y = (m = globalThis.location) == null ? void 0 : m.href;
    y && ((b = globalThis.history) == null || b.replaceState(globalThis.history.state, "", Nu(y, o.jobId))), s(null);
  }, [o, e]);
  return j(() => ({
    available: n.length >= 2,
    versions: n,
    readingVersionId: r,
    compared: o,
    loading: a,
    error: l,
    choose: d,
    clear: f,
    adopt: p
  }), [n, r, o, a, l, d, f, p]);
}
function t0(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: Ff,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(mb, { compare: e, onDone: t })
  } : null;
}
function n0(e) {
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
function r0() {
  var i;
  const e = We(), t = e0({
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
    const l = t0(t);
    return { toolbarItems: l ? [l] : [], comparedDocument: n0(t) };
  }, [t]);
  return at(a), null;
}
const o0 = { id: "compare", title: "对比版本", Component: r0 }, is = "data-page-surface", ls = /* @__PURE__ */ new WeakMap();
function s0(e, t) {
  return ls.set(e, t), e.setAttribute(is, ""), () => {
    ls.delete(e), e.removeAttribute(is);
  };
}
function zt(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${is}]`);
  return t ? ls.get(t) ?? null : null;
}
function Un(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = zt(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function Au(e) {
  return !e || e.isCollapsed || !e.rangeCount ? [] : _u(e.getRangeAt(0));
}
function _u(e) {
  var a;
  const t = e.commonAncestorContainer, n = t.nodeType === 3 ? [t] : (() => {
    const i = [], l = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let c = l.nextNode(); c; c = l.nextNode()) e.intersectsNode(c) && i.push(c);
    return i;
  })(), r = [], o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const l = (a = i.parentElement) == null ? void 0 : a.closest(os);
    if (!l) continue;
    const c = l.closest(`.${pt}`) ?? l;
    let u = o.get(c);
    u || (u = c.getBoundingClientRect(), o.set(c, u));
    const d = document.createRange();
    if (d.selectNodeContents(i), i === e.startContainer && d.setStart(i, e.startOffset), i === e.endContainer && d.setEnd(i, e.endOffset), !!d.toString().trim())
      for (const f of d.getClientRects()) {
        const p = Math.max(f.left, u.left), S = Math.min(f.right, u.right);
        S - p > 0.5 && r.push({ left: p, top: f.top, right: S, bottom: f.bottom });
      }
  }
  const s = t.nodeType === 1 ? t : t.parentElement;
  for (const i of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!e.intersectsNode(i)) continue;
    const l = i.getBoundingClientRect();
    l.width > 0.5 && r.push({ left: l.left, top: l.top, right: l.right, bottom: l.bottom });
  }
  return Yw(r);
}
const ur = (e) => Math.min(1, Math.max(0, e));
function Lu(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, s = (r.top + r.bottom) / 2, a = t.find((f) => o >= f.left && o <= f.left + f.width && s >= f.top && s <= f.top + f.height);
    if (!a || a.width <= 0 || a.height <= 0) continue;
    const i = ur((r.left - a.left) / a.width), l = ur((r.top - a.top) / a.height), c = { x: i, y: l, w: ur((r.right - a.left) / a.width) - i, h: ur((r.bottom - a.top) / a.height) - l };
    if (c.w <= 0 || c.h <= 0) continue;
    const u = `${a.pane}:${a.page}`, d = n.get(u) ?? { page: a.page, pane: a.pane, rects: [] };
    d.rects.push(c), n.set(u, d);
  }
  return [...n.values()];
}
function Ht(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(jr)) || 0;
  return {
    page: Number(e.getAttribute(Ce)) || 0,
    pane: e.getAttribute(Le) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function Zr(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = Au(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${Ce}][${Le}]`)) {
    const s = Ht(o);
    s && r.push(s);
  }
  return Lu(n, r);
}
const Di = 4, a0 = 0.25;
function i0(e, t, n) {
  const r = [];
  for (const i of [...e].sort((l, c) => l - c)) {
    const l = r[r.length - 1];
    l && i - l.left <= Di ? l.count += 1 : r.push({ left: i, count: 1 });
  }
  const o = Math.max(0, ...r.map(({ count: i }) => i));
  if (o < 3) return null;
  const s = [];
  for (const { left: i, count: l } of r)
    l < Math.max(3, o * 0.35) || (!s.length || i - s[s.length - 1] > n * a0) && s.push(i);
  const a = s.filter((i) => i <= t + Di).pop();
  return a === void 0 ? null : { left: a, first: a === s[0] };
}
const l0 = ".textLayer", Bi = 8, c0 = 36, Fi = 56, u0 = 56, d0 = 28, f0 = 18, h0 = 54;
function $u(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Dt(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Gw(n);
  if (!r) return null;
  const o = Mu(e);
  if (!o) return null;
  const s = r.closest(`[${Ce}]`);
  return {
    text: o,
    page: Math.max(1, Number(s == null ? void 0 : s.getAttribute(Ce)) || 1),
    pane: (s == null ? void 0 : s.getAttribute(Le)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function m0(e) {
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
async function na({ text: e, page: t, pane: n }) {
  const r = await m0(e);
  return r && Xr({ text: e, page: t, pane: n }), r;
}
const Cu = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function p0() {
  const e = Dt();
  return e ? [{ key: "copy", label: "复制", hint: Cu ? "⌘C" : "Ctrl+C", onSelect: () => {
    na(e);
  } }] : [];
}
function g0(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function y0(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), s = o.top + o.height / 2;
    return n && Math.abs(s - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: s, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function b0(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function zi(e, t) {
  const n = $u(e), r = n == null ? void 0 : n.closest(l0), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const s = g0(r), a = s.indexOf(o);
  if (a < 0) return null;
  const i = Math.max(0, a - 60), l = s.slice(i, Math.min(s.length, a + 61)), c = Vw(y0(l), a - i);
  if (!c) return null;
  const u = b0(l[t === "start" ? c[0] : c[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function w0(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = zi(t.startContainer, "start"), r = zi(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function v0(e, t, n) {
  var l, c;
  const r = e.closest(`[${Ce}]`), o = r == null ? void 0 : r.closest(`.${pt}`);
  if (!r || !o || r.closest("[data-reader-spread]") || (l = globalThis.matchMedia) != null && l.call(globalThis, "(pointer: coarse)").matches) return null;
  const s = r.getBoundingClientRect();
  if (((c = n.current) == null ? void 0 : c.layer) !== e || Math.abs(n.current.width - s.width) > 1) {
    const u = [...e.querySelectorAll("span, text")].flatMap((d) => {
      const f = d.getBoundingClientRect();
      return f.width > 1 && f.height > 1 ? [f.left - s.left] : [];
    });
    n.current = { layer: e, width: s.width, lefts: u };
  }
  const a = i0(n.current.lefts, t - s.left, s.width);
  if (!(a != null && a.first)) return null;
  const i = s.left + a.left - f0;
  return i - Math.max(s.left, o.getBoundingClientRect().left) >= h0 ? i : null;
}
function k0({ menuItemsAt: e }) {
  const t = N(null), n = N(!1), r = N(!1), o = N(0), s = N(e);
  s.current = e;
  const [a, i] = I(null), l = N(null), c = N(null), u = L(() => {
    var P;
    o.current = 0;
    const f = t.current;
    if (!f) return;
    const p = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null, S = Au(p), y = S.length && p ? zt($u(p.getRangeAt(0).startContainer)) : null, m = y ? S.flatMap((R) => y.project(R) ?? []) : S, b = y ? [] : m, v = f.getBoundingClientRect();
    for (; f.children.length > b.length; ) f.lastElementChild.remove();
    if (b.forEach((R, E) => {
      const x = f.children[E] ?? f.appendChild(document.createElement("div"));
      x.className = "reader-selection-band", x.style.left = `${R.left - v.left}px`, x.style.top = `${R.top - v.top}px`, x.style.width = `${R.right - R.left}px`, x.style.height = `${R.bottom - R.top}px`;
    }), !n.current) return;
    const w = Dt(p);
    if (!w || !m.length) {
      n.current = !1, i(null);
      return;
    }
    const g = m[0], k = m[m.length - 1], M = (Math.min(...m.map((R) => R.left)) + Math.max(...m.map((R) => R.right))) / 2 - v.left, T = g.top - v.top - Bi - c0, A = y ? null : v0(w.layer, g.left, c);
    i((R) => {
      var O;
      const E = R && R.text === w.text ? R.actions : s.current({
        target: w.layer,
        clientX: (S[0].left + S[0].right) / 2,
        clientY: (S[0].top + S[0].bottom) / 2,
        page: w.page
      }).filter((C) => C.inSelectionBar), x = A !== null;
      let _ = { left: 0, top: 0 };
      if (x) {
        const C = (E.length + 1) * d0, H = (g.top + g.bottom) / 2 - v.top;
        _ = { left: A - v.left, top: Math.min(Math.max(H - C / 2, Fi), v.height - C - u0) };
      } else {
        const C = ((O = l.current) == null ? void 0 : O.offsetWidth) || 220;
        _ = { left: Math.min(Math.max(M, C / 2 + 8), v.width - C / 2 - 8), top: T >= Fi ? T : k.bottom - v.top + Bi };
      }
      return R && R.text === w.text && R.aside === x && Math.abs(R.left - _.left) < 0.5 && Math.abs(R.top - _.top) < 0.5 ? R : { aside: x, ..._, text: w.text, page: w.page, pane: w.pane, actions: E };
    });
  }, []), d = L(() => {
    o.current || (o.current = requestAnimationFrame(u));
  }, [u]);
  return D(() => {
    const f = t.current, p = f == null ? void 0 : f.parentElement, S = f == null ? void 0 : f.closest(`.${Mc}`);
    if (!f || !p) return;
    const y = () => {
      S && delete S.dataset.selectPane;
    }, m = (g) => {
      var T, A, P;
      const k = g.target;
      if (k && ((T = l.current) != null && T.contains(k))) return;
      n.current = !1, i(null);
      const M = (P = (A = k == null ? void 0 : k.closest) == null ? void 0 : A.call(k, `[${Ce}][${Le}]`)) == null ? void 0 : P.getAttribute(Le);
      r.current = !!(M || zt(k)) && g.button === 0, S && M && g.button === 0 && (S.dataset.selectPane = M);
    }, b = (g) => {
      var T;
      y();
      const k = r.current;
      if (r.current = !1, g.button !== 0 || !k) return;
      const M = ((T = globalThis.getSelection) == null ? void 0 : T.call(globalThis)) ?? null;
      Dt(M) && (w0(M), n.current = !0, d());
    }, v = (g) => {
      const k = Dt();
      !k || !g.clipboardData || (g.clipboardData.setData("text/plain", k.text), g.preventDefault(), Xr({ text: k.text, page: k.page, pane: k.pane }));
    }, w = (g) => {
      g.key === "Escape" && n.current && (g.stopPropagation(), n.current = !1, i(null));
    };
    return p.addEventListener("pointerdown", m, !0), window.addEventListener("pointerup", b), window.addEventListener("pointercancel", y), document.addEventListener("selectionchange", d), document.addEventListener("copy", v), document.addEventListener("keydown", w), p.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      y(), o.current && cancelAnimationFrame(o.current), p.removeEventListener("pointerdown", m, !0), window.removeEventListener("pointerup", b), window.removeEventListener("pointercancel", y), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", v), document.removeEventListener("keydown", w), p.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    a ? /* @__PURE__ */ h(
      S0,
      {
        ref: l,
        bar: a,
        onDone: () => {
          n.current = !1, i(null);
        }
      }
    ) : null
  ] });
}
function S0({ bar: e, onDone: t, ref: n }) {
  const [r, o] = I(!1);
  return D(() => {
    if (!r) return;
    const s = setTimeout(() => o(!1), 1200);
    return () => clearTimeout(s);
  }, [r]), /* @__PURE__ */ $(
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
        /* @__PURE__ */ $(
          G,
          {
            className: "reader-selection-action",
            title: Cu ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              na(e).then((s) => o(s));
            },
            children: [
              r ? /* @__PURE__ */ h(xr, { ...Re, "aria-hidden": !0 }) : /* @__PURE__ */ h(Ns, { ...Re, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((s) => {
          const a = s.icon ?? Is;
          return /* @__PURE__ */ $(
            G,
            {
              className: "reader-selection-action",
              title: s.disabled || (s.hint ? `${s.label}（${s.hint}）` : s.label),
              disabled: !!s.disabled,
              onClick: () => {
                t(), s.onSelect();
              },
              children: [
                /* @__PURE__ */ h(a, { ...Re, "aria-hidden": !0 }),
                /* @__PURE__ */ h("span", { children: s.inSelectionBar })
              ]
            },
            s.key
          );
        })
      ]
    }
  );
}
function Mn(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function ko(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const s = e[o];
    if (s.rects.some((a) => t >= a.x - r && t <= a.x + a.w + r && n >= a.y - r && n <= a.y + a.h + r)) return s;
  }
  return null;
}
function T0(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((s) => s.page === t && s.pane === n && s.text.trim() === o) ?? null;
}
const E0 = 4e3, Hi = 146;
function Ou(e, t) {
  const n = Dt();
  if (!n) return null;
  const r = Zr().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, E0), s = r.map((i) => T0(t.highlights, i.page, i.pane, o));
  return { mark: (i = !1) => {
    var c, u;
    const l = r.map(async (d, f) => {
      const p = d.pane;
      if (s[f]) return s[f];
      const S = d.rects[0], y = Gr(e.regions, e.metadata, p, d.page, { x: S.x + Math.min(S.w, 0.01), y: S.y + S.h / 2 });
      return t.add({
        page: d.page,
        pane: p,
        versionId: p === "translated" ? e.versionId : null,
        itemId: (y == null ? void 0 : y.itemId) ?? null,
        rects: d.rects.slice(0, 200),
        text: o,
        color: "yellow",
        important: i
      });
    });
    return (u = (c = globalThis.getSelection) == null ? void 0 : c.call(globalThis)) == null || u.removeAllRanges(), l;
  }, sames: s, done: s.every(Boolean) };
}
function M0(e, t, n = null) {
  const r = Ou(e, t);
  if (!r) return [];
  const { done: o, mark: s, sames: a } = r, i = a.every((l) => l == null ? void 0 : l.important);
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: zf,
    onSelect: () => {
      o || s();
    }
  }, {
    key: "important",
    label: i ? "取消重点" : "标为重点",
    inSelectionBar: i ? "取消重点" : "重点",
    icon: i ? Yn : Fr,
    onSelect: () => {
      for (const l of s(!0)) l.then((c) => {
        if (c && c.important === i) return t.setImportant(c.id, !i);
      });
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: Jn,
    onSelect: () => void s()[0].then((l) => {
      l && n(l);
    })
  }] : []];
}
function x0({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var c;
  const s = N(null), a = N(0), l = r !== null && (o.current !== r.serial || a.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (c = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : c.id : void 0;
  return D(() => {
    if (!l) return;
    const u = r.serial;
    if (a.current === u) return;
    const d = setTimeout(() => {
      var f, p, S;
      o.current = u, a.current = u, (S = (p = (f = s.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : p.scrollIntoView) == null || S.call(p, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(d);
  }, [l, r == null ? void 0 : r.serial]), e.length ? /* @__PURE__ */ h("div", { ref: s, className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap((u) => u.rects.map((d, f) => /* @__PURE__ */ h(
    "div",
    {
      className: `reader-highlight is-${u.color}${u.id === l ? " is-pointed" : ""}`,
      style: { left: d.x * t, top: d.y * n, width: d.w * t, height: d.h * n }
    },
    `${u.id}-${f}${u.id === l ? `-${r == null ? void 0 : r.serial}` : ""}`
  ))) }) : null;
}
function R0({ picked: e, important: t, onAnnotate: n, onImportant: r, onRemove: o, onClose: s }) {
  const [a, i] = I(!1);
  return /* @__PURE__ */ $(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (l) => l.preventDefault(),
      children: [
        n ? /* @__PURE__ */ $(G, { className: "reader-selection-action", title: "给这段写批注", onClick: n, children: [
          /* @__PURE__ */ h(Jn, { ...Re, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ $(G, { className: "reader-selection-action", title: t ? "不再是重点" : "标成重点：右边的尺子上画一条黄线、写着名字", onClick: r, children: [
          t ? /* @__PURE__ */ h(Yn, { ...Re, "aria-hidden": !0 }) : /* @__PURE__ */ h(Fr, { ...Re, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: t ? "取消重点" : "重点" })
        ] }),
        /* @__PURE__ */ $(G, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          na(e.highlight).then((l) => {
            i(l), l && setTimeout(s, 600);
          });
        }, children: [
          /* @__PURE__ */ h(Ns, { ...Re, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: a ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ $(G, { className: "reader-selection-action", title: "删除这条高亮", onClick: o, children: [
          /* @__PURE__ */ h(zr, { ...Re, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function P0() {
  const e = We(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: s, point: a, annotate: i, setImportant: l, remove: c } = Xt(), [u, d] = I(null), f = N(0), p = N(!1);
  p.current = !!u;
  const { shellEl: S, versionId: y } = e;
  D(() => {
    if (!S || !r) return;
    const R = S.closest(".reader-stage") ?? S, E = (O) => {
      var ee, Z, fe, pe;
      if (O.button !== 0 || ((Z = (ee = globalThis.getSelection) == null ? void 0 : ee.call(globalThis)) == null ? void 0 : Z.isCollapsed) === !1) return;
      const C = Un(O), H = (pe = (fe = C.target) == null ? void 0 : fe.closest) == null ? void 0 : pe.call(fe, `[${Ce}][${Le}]`), q = H ? Ht(H) : null;
      if (!q) {
        zt(C.target) && d(null);
        return;
      }
      const Y = Mn(t.highlights, q.page, q.pane, y), Q = ko(Y, (C.clientX - q.left) / q.width, (C.clientY - q.top) / q.height);
      d(Q ? { highlight: Q, left: Math.max(Hi, Math.min(O.clientX, globalThis.innerWidth - Hi)), top: Math.max(8, O.clientY - 42) } : null), Q && a(`highlight:${Q.id}`, "page");
    }, x = () => d(null), _ = (O) => {
      O.key !== "Escape" || !p.current || (O.stopPropagation(), x());
    };
    return R.addEventListener("click", E), R.addEventListener("scroll", x, { capture: !0, passive: !0 }), document.addEventListener("keydown", _), () => {
      R.removeEventListener("click", E), R.removeEventListener("scroll", x, { capture: !0 }), document.removeEventListener("keydown", _);
    };
  }, [S, r, t.highlights, y, a]);
  const { highlights: m, add: b, setImportant: v, remove: w } = t, { regions: g, metadata: k } = e, M = L((R) => {
    var q, Y;
    const E = M0({ regions: g, metadata: k, versionId: y }, { highlights: m, add: b, setImportant: v }, o ? i : null);
    if (E.length) return E;
    const x = Un(R), _ = (Y = (q = x.target) == null ? void 0 : q.closest) == null ? void 0 : Y.call(q, `[${Ce}][${Le}]`), O = _ ? Ht(_) : null, C = O ? ko(Mn(m, O.page, O.pane, y), (x.clientX - O.left) / O.width, (x.clientY - O.top) / O.height) : null, H = C ? n.find(({ highlight: Q }) => (Q == null ? void 0 : Q.id) === C.id) : null;
    return H ? [{
      key: "important",
      label: H.important ? "取消重点" : "标为重点",
      icon: H.important ? Yn : Fr,
      onSelect: () => void l(H, !H.important)
    }] : [];
  }, [g, k, y, m, b, v, o, i, n, l]), T = j(() => ({
    mark: async () => {
      const R = Ou({ regions: g, metadata: k, versionId: y }, { highlights: m, add: b });
      return R ? (await Promise.all(R.mark())).filter((x, _) => !!x && !R.sames[_]) : [];
    },
    at: (R, E, x, _) => ko(Mn(m, R, E, y), x, _),
    erasable: ({ id: R }) => !R.startsWith("pending-") && !n.some(({ highlight: E, note: x }) => (E == null ? void 0 : E.id) === R && x),
    remove: ({ id: R }) => w(R),
    restore: ({ id: R, createdAt: E, ...x }) => b(x)
  }), [g, k, y, m, b, w, n]), A = j(() => r ? {
    menuItems: M,
    pageLayer: ({ page: R, pane: E, width: x, height: _, active: O }) => O && E !== "compare" ? /* @__PURE__ */ h(x0, { highlights: Mn(m, R, E, y), width: x, height: _, focus: s, shown: f }) : null,
    book: {
      marker: T,
      paint: (R, E) => Mn(m, R, E, y).map(({ id: x, rects: _ }) => ({
        kind: "highlight",
        id: x,
        rects: _,
        pointed: (s == null ? void 0 : s.from) === "list" && s.key === `highlight:${x}` ? s.serial : void 0
      }))
    }
  } : {}, [r, M, m, y, s, T]);
  at(A);
  const P = u ? n.find(({ highlight: R }) => (R == null ? void 0 : R.id) === u.highlight.id) : null;
  return /* @__PURE__ */ $(Ne, { children: [
    u ? /* @__PURE__ */ h(
      R0,
      {
        picked: u,
        important: (P == null ? void 0 : P.important) ?? !1,
        onImportant: () => {
          d(null), P && l(P, !P.important);
        },
        onClose: () => d(null),
        onAnnotate: o ? () => {
          d(null), i(u.highlight);
        } : null,
        onRemove: () => {
          d(null), P && c(P).catch(() => {
          });
        }
      }
    ) : null,
    t.error ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const I0 = { id: "highlights", title: "高亮", Component: P0 }, N0 = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', dr = 1.5;
function A0(e, t) {
  const n = je(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function _0(e) {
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
function L0({ page: e, width: t, height: n, regions: r, metadata: o, text: s, arrivedAt: a }) {
  const { items: i, scale: l } = j(() => {
    var f;
    const c = [];
    let u = 0;
    const d = [...r].sort((p, S) => (p.readingOrder ?? 0) - (S.readingOrder ?? 0));
    for (const p of d) {
      const S = A0(p, s);
      if (!S) continue;
      const y = nt(p, o, "source");
      if (!y || y.box.page !== e) continue;
      const m = rt(y, t, n);
      !m || m.width < 2 || m.height < 2 || (!u && ((f = y.pageSize) != null && f.width) && (u = t / y.pageSize.width), c.push({
        order: c.length,
        item: {
          itemId: p.itemId,
          translatedText: S.content,
          status: "html",
          kind: S.kind,
          sourceText: p.source.text || "",
          typography: s === "source" && S.kind !== "display_formula" ? { font_family: N0 } : void 0,
          rect: {
            left: m.left - dr,
            top: m.top - dr,
            width: m.width + dr * 2,
            height: m.height + dr * 2
          },
          changedAtSeq: a,
          changedNow: Date.now() - a < 1500
        }
      }));
    }
    return { items: c, scale: u || 1 };
  }, [r, o, s, e, t, n, a]);
  return i.length ? /* @__PURE__ */ h("div", { className: "reader-html-page", "data-html-page": e, "data-html-text": s, children: i.map(({ item: c, order: u }) => /* @__PURE__ */ h(
    "div",
    {
      className: "reader-html-block",
      "data-html-block": c.itemId,
      "data-html-kind": c.kind,
      style: { "--reader-html-order": u },
      children: /* @__PURE__ */ h(Ks, { item: c, pageScale: l })
    },
    `${c.itemId}:${c.changedAtSeq}`
  )) }) : null;
}
const $0 = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], Ui = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function C0() {
  var M;
  const e = We(), [t, n] = I(null), [r, o] = I(0), [s, a] = I(!1), i = j(() => _0(e.regions), [e.regions]), l = rm(e.jobId, t === "translated"), c = l.status === "ready" ? l : null, { generateNow: u } = l, d = l.status === "unavailable" ? l : null, f = l.status === "generating", p = ((M = c == null ? void 0 : c.source.background) == null ? void 0 : M.url) || "", [S, y] = I(null);
  D(() => {
    if (y(null), !p) return;
    const T = new AbortController();
    return wc(p, T.signal).then((A) => {
      !T.signal.aborted && A && y(A);
    }).catch((A) => {
      T.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", A);
    }), () => T.abort();
  }, [p]);
  const m = !e.sourceOnly, { metadata: b, visibleMode: v, setWorkspace: w, translatedPane: g } = e, k = j(() => {
    const T = (A) => {
      n(A), o(Date.now()), A && v === "translated" && w("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? c ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: Hf,
        pressed: !!t,
        popup: (A) => /* @__PURE__ */ $("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          $0.filter((P) => P.value !== "translated" || m).map((P) => /* @__PURE__ */ h(
            G,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === P.value,
              title: P.hint,
              onClick: () => {
                T(P.value), A();
              },
              children: P.label
            },
            P.label
          )),
          t === "translated" && d ? /* @__PURE__ */ $(Ne, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ $("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              Ui[d.reason] || Ui.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ h(
              G,
              {
                className: "reader-html-page-choice",
                title: "照排版引擎重新排一次版面（不重新翻译、不花钱），排好自动换上，和译文 PDF 一样",
                onClick: () => {
                  u(), A();
                },
                children: "生成 HTML 排版"
              }
            ) : null
          ] }) : null,
          t === "translated" && f ? /* @__PURE__ */ $(Ne, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          g.canHtml ? /* @__PURE__ */ $(Ne, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              G,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": g.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  g.setUsePdf(!g.usePdf), A();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          c ? /* @__PURE__ */ $(Ne, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              G,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": s,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  a((P) => !P), t || T("translated"), A();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: A, width: P, height: R, pane: E, active: x }) => !x || E !== "source" ? null : t === "translated" && c ? /* @__PURE__ */ h(
        Vs,
        {
          source: c.source,
          page: A,
          width: P,
          height: R,
          fontFamily: c.fontFamily,
          arrivedAt: r,
          charRise: s,
          backgroundPdf: S
        }
      ) : /* @__PURE__ */ h(
        L0,
        {
          page: A,
          width: P,
          height: R,
          regions: i.get(A) ?? [],
          metadata: b,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, b, m, v, w, c, s, d, f, u, S, g]);
  return at(k), null;
}
const O0 = { id: "html-page", title: "HTML 页", Component: C0 };
function Du(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function cs(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = Du(e, t), r.fillRect(0, 0, 1, 1);
  const [o, s, a] = r.getImageData(0, 0, 1, 1).data;
  return [o, s, a];
}
const Qr = ["danger", "accent", "ok"], Bu = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function eo(e) {
  return e != null && e.tool ? e.tool === "pen" ? Qr.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function Fu(e, t) {
  !t || t === eo(e) ? e.setTool(null) : Qr.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const zu = (e, t) => Qr.includes(e) ? cs(`var(--${e})`, t) : [0, 0, 0];
function D0({ tool: e, picture: t }) {
  const n = N(null);
  return D(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", zu(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ h("canvas", { ref: n, "aria-hidden": !0 });
}
function Hu({ ink: e, titles: t, onPick: n }) {
  const r = eo(e);
  return /* @__PURE__ */ h(Ne, { children: Bu.map(({ key: o, picture: s, label: a }) => /* @__PURE__ */ h(
    G,
    {
      className: "reader-ink-pen",
      "aria-label": a,
      title: (t == null ? void 0 : t[o]) ?? a,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        Fu(e, o), n == null || n();
      },
      children: /* @__PURE__ */ h(D0, { tool: o, picture: s })
    },
    o
  )) });
}
function B0(e) {
  const t = eo(e), [n, r] = I(null);
  return D(() => {
    var a;
    const o = (a = Bu.find(({ key: i }) => i === t)) == null ? void 0 : a.picture;
    if (!t || !o) return;
    let s = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, zu(t, document.body))).then((i) => {
      s || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function F0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function z0({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ h(Hu, { ink: e, onPick: r }),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(G, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(oc, { ...ke, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ h(
      G,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ h(zr, { ...ke, "aria-hidden": !0 })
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
        children: /* @__PURE__ */ h(Tt, { ...ke, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function ji({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(z0, { ink: e, page: t, onPick: n }) });
}
function H0(e) {
  const t = N(e);
  t.current = e, D(() => {
    const n = (r) => {
      if (F0(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const U0 = "danger", us = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function Uu(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const Wi = 0.015, ds = "retainpdf.reader.ink.v1:";
function qi(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(ds + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function j0(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(ds + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(ds + e);
    } catch {
    }
}
function ju(e, t, n, r, o, s) {
  const a = Wi * Wi;
  return e.filter((i) => ra(i, t, n) && i.points.some(([l, c]) => (l - r) ** 2 + ((c - o) * s) ** 2 <= a)).map((i) => i.id);
}
function ra(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function Wu(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function W0(e) {
  const [t, n] = I(null), [r, o] = I(U0), [s, a] = I(() => qi(e)), i = N(s), l = N([]);
  D(() => {
    const m = qi(e);
    i.current = m, a(m), l.current = [];
  }, [e]);
  const c = L((m) => {
    i.current = m, a(m), j0(e, m);
  }, [e]), u = L((m) => {
    const b = i.current, v = m(b);
    v !== b && (l.current = [...l.current.slice(-49), b], c(v));
  }, [c]), d = L((m) => {
    if (m.points.length < 1) return "";
    const b = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((v) => [...v, { ...m, id: b }]), b;
  }, [u]), f = L((m) => {
    u((b) => [...b, ...m.filter((v) => !b.some(({ id: w }) => w === v.id))]);
  }, [u]), p = L((m) => {
    m.length && u((b) => b.filter((v) => !m.includes(v.id)));
  }, [u]), S = L((m) => {
    u((b) => b.some((v) => v.page === m) ? b.filter((v) => v.page !== m) : b);
  }, [u]), y = L(() => {
    const m = l.current.pop();
    m && c(m);
  }, [c]);
  return j(
    () => ({ tool: t, color: r, strokes: s, setTool: n, setColor: o, add: d, restore: f, erase: p, undo: y, clearPage: S }),
    [t, r, s, d, f, p, y, S]
  );
}
const q0 = "reader-ink-layer";
function K0(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([s, a]) => `${(s * t).toFixed(1)} ${(a * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function Ki({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: K0(e.points, t, n),
      style: { stroke: Uu(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function X0({ page: e, pane: t, width: n, height: r, ink: o, cursor: s }) {
  const [a, i] = I(null), l = N(!1), c = o.strokes.filter((b) => ra(b, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !c.length) return null;
  const f = (b) => {
    const v = b.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (b.clientX - v.left) / Math.max(1, v.width))),
      Math.min(1, Math.max(0, (b.clientY - v.top) / Math.max(1, v.height)))
    ];
  }, p = (b, v) => o.erase(ju(o.strokes, e, t, b, v, r / Math.max(1, n))), S = (b) => {
    if (!o.tool || b.button !== 0) return;
    b.preventDefault(), b.stopPropagation(), b.currentTarget.setPointerCapture(b.pointerId), l.current = !0;
    const [v, w] = f(b);
    o.tool === "eraser" ? p(v, w) : i([[v, w]]);
  }, y = (b) => {
    if (!l.current || !o.tool) return;
    b.stopPropagation();
    const [v, w] = f(b);
    o.tool === "eraser" ? p(v, w) : i((g) => g ? Wu(g, v, w) : [[v, w]]);
  }, m = (b) => {
    l.current && (l.current = !1, b.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: us[o.tool], points: a }), i(null));
  };
  return /* @__PURE__ */ $(
    "svg",
    {
      className: q0,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && s ? { cursor: s } : void 0,
      onPointerDown: S,
      onPointerMove: y,
      onPointerUp: m,
      onPointerCancel: m,
      children: [
        c.map((b) => /* @__PURE__ */ h(Ki, { stroke: b, width: n, height: r }, b.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(Ki, { stroke: { tool: o.tool, color: d, width: us[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const V0 = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function Y0(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: $a,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ $("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h($a, { ...ke }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: Uu(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (n) => /* @__PURE__ */ h(ji, { ink: e, onPick: n })
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ h(ji, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: s, active: a }) => a ? /* @__PURE__ */ h(X0, { page: n, pane: r, width: o, height: s, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => ra(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: V0
  };
}
function J0() {
  const e = We(), t = W0(e.resetKey);
  H0(t);
  const n = B0(t), r = j(() => Y0(t, n), [t, n]);
  return at(r), null;
}
const G0 = { id: "ink", title: "画笔", Component: J0 }, Z0 = fn(() => import("./ReaderMarkdownPanel-2Rk00PMg.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), qu = { id: "markdown", label: "Markdown", short: "MD", Icon: Uf, needsJob: !0 };
function Q0() {
  const e = We(), t = e.activePanel === qu.id;
  if (!ta(t)) return null;
  const r = /* @__PURE__ */ h(Vn, { fallback: null, children: /* @__PURE__ */ h(Z0, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? mn(r, e.panelHost) : r;
}
const ek = {
  id: "markdown",
  title: "Markdown",
  Component: Q0,
  panels: [qu]
}, tk = /* @__PURE__ */ new Set(["metadata", "table_of_contents", "reference_entry", "page_number", "header", "footer", "page_header", "page_footer", "aside_text", "formula_number"]), nk = /* @__PURE__ */ new Set(["title", "heading", "doc_title", "paragraph_title"]), Ku = (e) => `${e.subType || ""}`.toLowerCase();
function Xu(e, t) {
  const n = `${e.source.text || e.markdown || ""}`.trim(), r = t === "translated" && `${e.translatedBlockText || e.translated.text || ""}`.trim() || n;
  return je(e) === "formula" && r ? `$$${Gl(r)}$$` : r;
}
function rk(e, t) {
  return e.flatMap((n) => {
    const r = Ku(n);
    if (tk.has(r) || je(n) === "figure" && !n.source.text.trim()) return [];
    const o = Xu(n, t);
    return o ? [{ ref: n.itemId, page: (t === "translated" ? n.translated : n.source).page, text: o, ...nk.has(r) || n.headingLevel ? { heading: !0 } : {} }] : [];
  });
}
function HP(e) {
  return e.map((t) => ({ ref: t.itemId, page: t.source.page, sub: Ku(t) || (t.headingLevel ? "heading" : t.regionType), text: Xu(t, "source") }));
}
function Vu(e, t, n) {
  const r = nt(e, t, n), o = r ? rt(r, 1, 1) : null;
  return r && o ? { page: r.box.page, rect: { x: o.left, y: o.top, w: o.width, h: o.height } } : null;
}
function ok(e, t, n) {
  return e.flatMap((r) => n.some(({ page: s, pane: a, rects: i }) => {
    if (a !== "source" && a !== "translated") return !1;
    const l = Vu(r, t, a);
    return (l == null ? void 0 : l.page) === s && i.some((c) => {
      const u = c.y + c.h / 2;
      return u > l.rect.y && u < l.rect.y + l.rect.h && c.x < l.rect.x + l.rect.w && c.x + c.w > l.rect.x;
    });
  }) ? [r.itemId] : []);
}
function oa(e, { regions: t, metadata: n, visibleMode: r }) {
  const o = e.pane ?? "source", s = r === "compare" ? o : r, a = Vu(t.find((i) => i.itemId === e.ref), n, s);
  return { ref: e.ref, pane: s, page: (a == null ? void 0 : a.page) ?? e.page, box: (a == null ? void 0 : a.rect) ?? null, quote: s === o ? e.quote : "" };
}
function sk(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const o of e) {
    const s = t(o.id);
    if (s === null || !o.sources.length) continue;
    const a = oa(o.sources[0], n);
    if (!a.box) continue;
    const i = `${a.pane}:${a.ref}`, l = r.get(i) ?? { key: i, page: a.page, pane: a.pane, box: a.box, ids: [], left: 0 };
    s ? l.ids.push(o.id) : l.ids.splice(l.left, 0, o.id), l.left += s ? 0 : 1, r.set(i, l);
  }
  return [...r.values()];
}
function UP(e, t, n) {
  const r = e.length ? qs(e).flatMap((o) => o.page ? [{ title: o.title, page: o.page, level: o.level }] : []) : t.flatMap((o) => o.headingLevel ? [{ title: o.source.text.replace(/\s+/g, " ").trim(), page: o.source.page, level: o.headingLevel }] : []);
  return r.flatMap((o, s) => {
    if (o.page > n) return [];
    const a = r.slice(s + 1).find((i) => i.level <= o.level);
    return !a || a.page >= n ? [{ title: o.title, from: o.page, to: (a == null ? void 0 : a.page) ?? Number.MAX_SAFE_INTEGER, level: o.level }] : [];
  }).sort((o, s) => s.level - o.level || s.from - o.from).map(({ title: o, from: s, to: a }) => ({ title: o, from: s, to: a }));
}
function ak({ body: e, inline: t = !1, className: n = "" }) {
  const r = N(null);
  return fu(r, e, { inline: t }), /* @__PURE__ */ h("div", { ref: r, className: `reader-quiz-text ${n}`.trim() });
}
const ik = (e) => e.replace(/[*_`$]/g, "").replace(/\s+/g, " ").trim();
function lk({ questions: e, left: t, onAgain: n }) {
  return /* @__PURE__ */ $(Ne, { children: [
    e.map((r, o) => /* @__PURE__ */ $("div", { className: "reader-margin-stem", "data-left": o < t ? "true" : void 0, children: [
      /* @__PURE__ */ h(ak, { inline: !0, body: r.stem }),
      /* @__PURE__ */ h("span", { className: "reader-margin-quiet", children: o < t ? "还不会" : "会了" })
    ] }, r.id)),
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(G, { className: "reader-margin-word", onClick: n, children: "再做一遍" }) })
  ] });
}
function ck({ dots: e, questions: t, open: n, setOpen: r, onOpen: o }) {
  const s = new Map(t.map((a) => [a.id, a]));
  return e.map((a) => {
    var u;
    const i = `quiz:${a.key}`, l = a.ids.flatMap((d) => s.get(d) ?? []), c = () => {
      r(null), o(a);
    };
    return {
      key: i,
      kind: "quiz",
      page: a.page,
      pane: a.pane,
      y: a.box.y,
      title: ik(((u = l[0]) == null ? void 0 : u.stem) ?? ""),
      meta: a.left ? `${a.ids.length > 1 ? `${a.left} 题` : ""}还不会` : "会了",
      label: `做过 ${a.ids.length} 题${a.left ? `，${a.left} 题还不会` : "，都会了"}`,
      open: n === i,
      toggle: (d) => r(d ? i : null),
      body: () => /* @__PURE__ */ h(lk, { questions: l, left: a.left, onAgain: c }),
      away: c
    };
  });
}
function uk({ marks: e, width: t, height: n }) {
  return e.length ? /* @__PURE__ */ h("div", { className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap(({ rects: r }) => r).map((r, o) => /* @__PURE__ */ h("div", { className: "reader-highlight", style: { left: r.x * t, top: r.y * n, width: r.w * t, height: r.h * n } }, o)) }) : null;
}
const fr = { questions: [], attempts: [] }, So = (e) => (e instanceof Error ? e.message : String(e)) || "浏览器没存成";
function Jt(e, t) {
  const n = (r, o = []) => {
    if (!o.length) return r;
    const s = new Set(o.map(({ id: a }) => a));
    return [...r.filter(({ id: a }) => !s.has(a)), ...o];
  };
  return { questions: n(e.questions, t.questions), attempts: n(e.attempts, t.attempts) };
}
function dk(e, t, n) {
  const [r, o] = I(fr), [s, a] = I("loading"), [i, l] = I(""), c = N(fr), u = N(null), d = N(t);
  d.current = t;
  const f = L(async () => {
    if (!(!e || !t)) {
      a("loading");
      try {
        const k = await e.load(t);
        if (d.current !== t) return;
        o((M) => Jt(k, M)), a("ready"), l("");
      } catch (k) {
        if (d.current !== t) return;
        a("failed"), l(`以前的题没读出来：${So(k)}`);
      }
    }
  }, [e, t]);
  D(() => {
    o(fr), l(""), f();
  }, [f]);
  const p = L(() => {
    if (!e || u.current) return;
    const k = c.current;
    !k.questions.length && !k.attempts.length || (c.current = fr, u.current = e.save(k).then(() => {
      u.current = null, !c.current.questions.length && !c.current.attempts.length && l(""), p();
    }, (M) => {
      u.current = null, c.current = Jt(k, c.current), l(`没存下来：${So(M)}`);
    }));
  }, [e]), S = L((k) => {
    o((M) => Jt(M, k)), c.current = Jt(c.current, k), p();
  }, [p]), y = N(r);
  y.current = r;
  const m = L((k) => {
    const M = new Set(k), T = (R) => ({ questions: R.questions.filter(({ id: E }) => !M.has(E)), attempts: R.attempts.filter(({ questionId: E }) => !M.has(E)) }), A = { questions: y.current.questions.filter(({ id: R }) => M.has(R)), attempts: y.current.attempts.filter(({ questionId: R }) => M.has(R)) };
    if (!e || !A.questions.length) return;
    const P = t;
    c.current = T(c.current), o(T), (async () => {
      try {
        await u.current;
        for (const R of k) await e.remove(R);
      } catch (R) {
        if (d.current !== P) return;
        o((E) => Jt(E, A)), l(`没删成：${So(R)}`);
        return;
      }
      d.current === P && n(k.length > 1 ? ` ${k.length} 道题` : "这道题", async () => {
        await e.save(A), d.current === P && o((R) => Jt(A, R));
      });
    })();
  }, [e, t, n]), b = L(() => {
    s === "failed" && f(), p();
  }, [s, f, p]), v = L((k) => S({ questions: [...k] }), [S]), w = L((k) => S({ attempts: [k] }), [S]), g = j(() => sh(r.attempts), [r.attempts]);
  return j(() => ({ ...r, status: s, records: g, problem: i, retry: b, add: v, record: w, remove: m }), [r, s, g, i, b, v, w, m]);
}
const Xi = 12, fk = (e, t, n) => Math.max(t, Math.min(e, n));
function jP({ room: e, page: t, source: n, width: r, height: o }) {
  const s = { left: Math.max(e.left, e.right - r), top: Math.max(e.top, e.bottom - o) };
  if (!t) return s;
  const a = fk(n ? (n.top + n.bottom) / 2 - o / 2 : t.top, e.top, s.top), i = t.right + Xi;
  if (i + r <= e.right) return { left: i, top: a };
  const l = t.left - Xi - r;
  return l >= e.left ? { left: l, top: a } : s;
}
function hk({ room: e, source: t, card: n }) {
  const o = !n || n.left >= t.right || n.right <= t.left ? e.bottom : Math.max(e.top, Math.min(e.bottom, n.top - 8));
  if (t.top >= e.top && t.bottom <= o) return 0;
  const s = Math.max(0, o - e.top - (t.bottom - t.top));
  return t.top - (e.top + Math.min(s / 2, 120));
}
const mk = /[\p{L}\p{N}]/u;
function Yu(e) {
  const t = [];
  let n = 0;
  for (const r of e) {
    const o = n + r.length;
    for (const s of r.normalize("NFKC").toLowerCase()) mk.test(s) && t.push({ char: s, start: n, end: o });
    n = o;
  }
  return t;
}
function pk(e) {
  const t = { text: "", at: [] }, n = e.ownerDocument.createTreeWalker(
    e,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  for (let r = n.nextNode(); r; r = n.nextNode())
    for (const { char: o, start: s, end: a } of Yu(r.data)) {
      for (let i = 0; i < o.length; i += 1) t.at.push({ node: r, start: s, end: a });
      t.text += o;
    }
  return t;
}
function gk(e) {
  return e.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/).map((t) => Yu(t).map(({ char: n }) => n).join("")).filter(Boolean);
}
const hr = 12;
function To(e, t, n) {
  const r = e.indexOf(t, n);
  if (r >= 0) return [r, r + t.length];
  if (t.length < hr * 2) return null;
  const o = e.indexOf(t.slice(0, hr), n);
  if (o < 0) return null;
  const s = e.indexOf(t.slice(-hr), o);
  return s >= 0 && s - o < t.length * 1.5 ? [o, s + hr] : null;
}
function yk(e, t, n = () => !0) {
  const r = gk(t);
  if (r.join("").length < 4) return null;
  const { text: o, at: s } = pk(e), [a, ...i] = r;
  for (let l = 0, c = To(o, a, l); c; l = c[0] + 1, c = To(o, a, l)) {
    let u = c[1];
    for (const f of i) {
      const p = To(o, f, u);
      p && p[0] - u < 160 && (u = p[1]);
    }
    const d = e.ownerDocument.createRange();
    if (d.setStart(s[c[0]].node, s[c[0]].start), d.setEnd(s[u - 1].node, s[u - 1].end), n(d)) return d;
  }
  return null;
}
const Vi = 30, bk = 120, Ju = (e) => {
  var t;
  return ((t = e.shellEl) == null ? void 0 : t.closest(".reader-stage")) ?? e.shellEl;
};
function wk(e) {
  var r;
  const t = e.getBoundingClientRect(), n = (r = e.querySelector(".reader-ruler")) == null ? void 0 : r.getBoundingClientRect();
  return { left: t.left + 12, top: t.top + 60, right: n != null && n.width ? n.left - 12 : t.right - 12, bottom: t.bottom - 60 };
}
function Gu(e, t) {
  var r;
  const n = Ju(e);
  return n != null && n.querySelector(":scope > .reader-book") ? n.querySelector(`.reader-book ${Bt(t.page)}`) : ((r = e.shellEl) == null ? void 0 : r.querySelector(Bt(t.page, t.pane))) ?? null;
}
const Yi = (e, t, n) => {
  const r = { left: t.left + n.x * t.width, top: t.top + n.y * t.height, right: t.left + (n.x + n.w) * t.width, bottom: t.top + (n.y + n.h) * t.height }, o = zt(e);
  return o ? o.project(r) : r;
};
function Ji(e, t, n = []) {
  const r = t && Gu(e, t), o = r && Ht(r), s = o && Yi(r, o, { x: 0, y: 0, w: 1, h: 1 });
  if (!s) return null;
  const a = (n.length ? n : t.box ? [t.box] : []).flatMap((i) => Yi(r, o, i) ?? []);
  return {
    page: s,
    source: a.length ? { left: Math.min(...a.map((i) => i.left)), top: Math.min(...a.map((i) => i.top)), right: Math.max(...a.map((i) => i.right)), bottom: Math.max(...a.map((i) => i.bottom)) } : null
  };
}
function vk(e, t) {
  const n = [".reader-layout-page", ".reader-html-page", ".textLayer"].map((i) => e.querySelector(i)).find((i) => {
    var l;
    return (l = i == null ? void 0 : i.textContent) == null ? void 0 : l.trim();
  }), r = n && Ht(e);
  if (!r) return null;
  const o = (i) => {
    var l;
    return ((l = Lu(_u(i), [r])[0]) == null ? void 0 : l.rects) ?? [];
  }, s = t.box, a = yk(n, t.quote, (i) => {
    const l = o(i)[0];
    return !s || !!(l && l.y + l.h > s.y - 0.01 && l.y < s.y + s.h + 0.01);
  });
  return a ? o(a) : [];
}
function kk(e) {
  const t = N(e);
  t.current = e;
  const [n, r] = I([]), o = N(0), s = L(() => {
    o.current += 1, r((i) => i.length ? [] : i);
  }, []), a = L(async (i, l) => {
    o.current += 1;
    const c = o.current, u = i.sources.map((S) => oa(S, t.current)), [d] = u;
    if (!d) return;
    Ji(t.current, d) || t.current.goToPage(d.page, d.pane, "复习");
    const f = (S) => {
      var w, g, k;
      const { shellEl: y } = t.current, m = Ju(t.current), b = (w = Ji(t.current, d, S)) == null ? void 0 : w.source;
      if (!y || !m || !b || m.querySelector(":scope > .reader-book")) return;
      const v = hk({ room: wk(m), source: b, card: ((g = l()) == null ? void 0 : g.getBoundingClientRect()) ?? null });
      v && ((k = y.scrollTo) == null || k.call(y, { top: y.scrollTop + v, behavior: "smooth" }));
    }, p = u.map(() => null);
    for (let S = 0; S <= Vi; S += 1) {
      const y = S === Vi;
      if (u.forEach((m, b) => {
        if (p[b]) return;
        const v = Gu(t.current, m), w = m.quote && v ? vk(v, m) : m.quote ? null : [];
        if (w === null && !y) return;
        const g = w != null && w.length ? w : m.box ? [m.box] : [], k = v != null && v.closest(".reader-book") ? v.getAttribute(Le) : m.pane;
        p[b] = { page: m.page, pane: k, rects: g }, b === 0 && requestAnimationFrame(() => {
          o.current === c && f(g);
        });
      }), r(p.filter((m) => !!(m != null && m.rects.length))), p.every(Boolean) || (S === 0 && f([]), await new Promise((m) => setTimeout(m, bk)), o.current !== c)) return;
    }
  }, []);
  return D(() => () => {
    o.current += 1;
  }, []), j(() => ({ marks: n, show: a, clear: s }), [n, a, s]);
}
const Sk = fn(() => import("./QuizCard-MCioag3T.js")), Tk = fn(() => import("./QuizReview-BGq1ADBz.js")), Ek = "(max-width: 899px)";
function Mk() {
  try {
    const e = et();
    return { ask: e.ask ?? null, learning: e.learning === void 0 ? ih() : e.learning };
  } catch {
    return { ask: null, learning: null };
  }
}
function xk() {
  const e = We(), { documentId: t, resetKey: n, regions: r, metadata: o, visibleMode: s, closePanel: a } = e, { offerUndo: i, top: l, margin: c } = Xt(), u = j(Mk, []), d = dk(u.learning, t, i), f = kk(e), [p, S] = I(null), y = N(0);
  D(() => S(null), [n]);
  const m = L((O) => {
    y.current += 1, S({ ...O, serial: y.current });
  }, []), b = L(() => S(null), []), v = L((O) => {
    const C = Dt(), H = C ? Zr() : [], q = O.target.closest(`[${Ce}]`), Y = q && Ht(q), Q = (C == null ? void 0 : C.pane) ?? ((Y == null ? void 0 : Y.pane) === "translated" ? "translated" : "source");
    let ee = C ? ok(r, o, H) : [];
    if (!ee.length && Y) {
      const Z = Gr(r, o, Q, Y.page, { x: (O.clientX - Y.left) / Y.width, y: (O.clientY - Y.top) / Y.height });
      ee = Z ? [Z.itemId] : [];
    }
    return ah(rk(r, Q), ee, { pane: Q, selection: C == null ? void 0 : C.text });
  }, [r, o]), { questions: w, records: g, status: k } = d, M = !!u.learning, T = L((O) => {
    if (!M || !O.target.closest(`[${Ce}]`)) return [];
    const C = r.length ? v(O) : null, H = new Set(C == null ? void 0 : C.focus), q = w.filter((ee) => ee.focus.some((Z) => H.has(Z))), Y = [...q.filter(({ id: ee }) => {
      var Z;
      return ((Z = g.get(ee)) == null ? void 0 : Z.last) !== "right";
    }), ...q.filter(({ id: ee }) => {
      var Z;
      return ((Z = g.get(ee)) == null ? void 0 : Z.last) === "right";
    })].map(({ id: ee }) => ee), Q = t ? r.length ? C ? k === "loading" ? "题库还没读好，等一下" : !Y.length && !u.ask ? "这里没有接上 AI，出不了题" : "" : "这里没有认出来的字，出不了题" : "这本书没有识别出段落，出不了题" : "这本书不在书库里，题没有地方存";
    return [{
      key: "quiz",
      label: "考考我",
      inSelectionBar: "考考我",
      icon: jf,
      disabled: Q || void 0,
      onSelect: () => {
        var Z, fe;
        if (!C) return;
        const ee = C.blocks.find((pe) => pe.ref === C.focus[0]);
        (fe = (Z = globalThis.getSelection) == null ? void 0 : Z.call(globalThis)) == null || fe.removeAllRanges(), m({ kind: "ask", ids: Y, material: C, spot: ee ? oa({ ref: ee.ref, page: ee.page, quote: "", pane: C.pane }, { regions: r, metadata: o, visibleMode: s }) : null });
      }
    }];
  }, [M, t, r, o, s, v, w, g, k, u, m]), A = j(() => sk(w, (O) => {
    const C = g.get(O);
    return C ? C.last === "right" : null;
  }, { regions: r, metadata: o, visibleMode: s }), [w, g, r, o, s]), P = L((O) => m({ kind: "review", ids: O.ids, material: null, spot: null }), [m]), R = j(() => ck({ dots: A, questions: w, open: c.open, setOpen: c.setOpen, onOpen: P }), [A, w, c, P]), { marks: E } = f, x = j(() => ({
    menuItems: T,
    margin: R,
    ...E.length ? {
      pageLayer: ({ page: O, pane: C, width: H, height: q, active: Y }) => Y ? /* @__PURE__ */ h(uk, { marks: E.filter((Q) => Q.page === O && Q.pane === C), width: H, height: q }) : null
    } : {},
    ...E.length ? {
      book: { paint: (O, C) => E.filter((H) => H.page === O && H.pane === C).map(({ rects: H }, q) => ({ kind: "highlight", id: `quiz-${q}`, rects: H })) }
    } : {}
  }), [T, E, R]);
  at(x);
  const _ = L((O) => {
    var C;
    (C = globalThis.matchMedia) != null && C.call(globalThis, Ek).matches && a(), m({ kind: "review", ids: O, material: null, spot: null });
  }, [m, a]);
  return /* @__PURE__ */ $(Vn, { fallback: null, children: [
    p ? /* @__PURE__ */ h(Sk, { session: p, book: d, port: u.ask, source: f, onClose: b }, p.serial) : null,
    l.host && M && t ? mn(/* @__PURE__ */ h(Tk, { book: d, onStart: _, onTaken: l.setTaken }), l.host) : null
  ] });
}
const Rk = { id: "quiz", title: "考考我", Component: xk }, Pk = "(max-width: 899px)", Gi = () => {
  var e;
  return !!((e = globalThis.matchMedia) != null && e.call(globalThis, Pk).matches);
};
function Ik() {
  const { visibleMode: e, setWorkspace: t, goToPage: n } = We();
  return L((r, o, s = "批注") => {
    o && e !== "compare" && e !== o && t(o), n(r, o, s);
  }, [e, t, n]);
}
const Eo = "零一二三四五六七八九";
function Nk(e) {
  const t = /^([一二三四五六七八九])?(十)?([一二三四五六七八九])?$/u.exec(e);
  if (!t || !e) return "";
  const [, n, r, o] = t;
  return r ? String((n ? Eo.indexOf(n) : 1) * 10 + (o ? Eo.indexOf(o) : 0)) : n && !o ? String(Eo.indexOf(n)) : "";
}
const Ak = [
  /^第\s*([\d一二三四五六七八九十]+)\s*[章节篇讲部回课编]\s*[:：.、]?\s*/u,
  /^(?:chapter|part|section|lecture|unit)\s+(\d{1,3}|[IVX]{1,5}|[A-Z])(?![\w-])[:.]?\s*/iu,
  /^(?:附录|appendix)\s*([A-Z\d]{1,2})(?![\w-])[:：.、]?\s*/iu,
  /^([一二三四五六七八九十]+)\s*[、.．]\s*/u,
  /^([IVX]{1,5})\.\s+/u,
  /^(\d{1,3})(?:[.．、:：]\s*(?!\d)|\s+)/u
];
function _k(e) {
  const t = e.trim();
  for (const n of Ak) {
    const r = n.exec(t);
    if (!r) continue;
    const o = r[1], s = /^[一二三四五六七八九十]/u.test(o) ? Nk(o) : o.toUpperCase();
    if (s) return { number: s, name: t.slice(r[0].length).trim() };
  }
  return { number: "", name: t };
}
function Zu(e, t = []) {
  for (const n of e)
    t.push(n), Zu(n.children, t);
  return t;
}
const Lk = 24, xn = 28, Zi = 15;
function Qu(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
const Qi = (e) => e.replace(/^[\d.\s]+/u, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
function el(e, t) {
  const n = Qi(e.title);
  if (!n || e.page === null) return e.title;
  const r = e.page, o = t.find((s) => {
    if (Math.abs(s.page - r) > 1) return !1;
    const a = Qi(s.original ?? s.text);
    return a === n || Math.min(a.length, n.length) >= 16 && (a.startsWith(n) || n.startsWith(a));
  });
  return (o == null ? void 0 : o.text) ?? e.title;
}
function $k(e) {
  if (!(e.length > 2 && e[0].level === 1 && e.slice(1).every((a) => a.level > 1))) return { entries: e, depth: (a) => e[a].level > 1 ? 2 : 1 };
  const n = e.slice(1), r = n.map((a) => !!_k(a.text).number), o = r.indexOf(!0), s = r.lastIndexOf(!0);
  return {
    entries: n,
    depth: (a) => /^\d+[.．]\d/u.test(n[a].text) || !r[a] && a > o && a < s && o >= 0 ? 2 : 1
  };
}
function Ck(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((a) => ({
      id: a.id,
      title: el(a, t),
      page: a.page,
      depth: 1,
      children: Zu(a.children).map((i) => ({ id: i.id, title: el(i, t), page: i.page, depth: i.level - a.level + 1 }))
    }));
  const n = [], { entries: r, depth: o } = $k(t);
  return r.forEach((s, a) => {
    const i = { id: s.itemId, title: s.text, page: s.page, itemId: s.itemId }, l = n[n.length - 1];
    o(a) > 1 && l ? l.children.push({ ...i, depth: 2 }) : n.push({ ...i, depth: 1, children: [] });
  }), n;
}
function to(e, t) {
  let n = null, r = null, o = !1;
  for (const s of e) {
    const a = (i, l) => {
      if (i.page === null || i.page > t) return;
      const c = !l && o && (r == null ? void 0 : r.id) === s.id;
      (!r || i.page > (r.page ?? 0) || i.page === r.page && c) && (r = i, o = l, n = s.id);
    };
    a(s, !0);
    for (const i of s.children) a(i, !1);
  }
  return { chapterId: n, nodeId: (r == null ? void 0 : r.id) ?? null };
}
function Ok(e, t) {
  const n = Qu(e) > Lk, r = Math.max(1, Math.ceil(e.length / xn)), o = [];
  if (e.forEach((i, l) => {
    const c = i.id === t.chapterId;
    if (!(l % r !== 0 && !c) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : c ? "chapter" : "" }), !(n && !c)))
      for (const u of i.children)
        u.depth > 2 && !c || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= xn) return o;
  const s = Math.max(0, o.findIndex((i) => i.state === "current")), a = Math.min(Math.max(0, s - Math.floor(xn / 2)), o.length - xn);
  return o.slice(a, a + xn);
}
function Dk(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const s = o.title.toLowerCase().includes(n), a = o.children.filter((i) => i.title.toLowerCase().includes(n));
    s ? r.push(o) : a.length && r.push({ ...o, children: a });
  }
  return r;
}
function Bk(e, t) {
  const n = to(e, t);
  return e.flatMap((r) => {
    const o = r.id === n.chapterId;
    if (!o) return [{ node: r, section: !1, open: o, current: !1 }];
    const s = r.children.filter(({ depth: i }) => i <= 2);
    let a = r.id;
    for (const i of r.children)
      if (i.depth <= 2 && (a = i.id), i.id === n.nodeId) break;
    return n.nodeId === r.id && (a = r.id), [
      { node: r, section: !1, open: o, current: a === r.id },
      ...s.map((i) => ({ node: i, section: !0, open: !1, current: i.id === a }))
    ];
  });
}
function Fk(e) {
  const t = /^(\d{1,3}(?:[.．]\d{1,3})*)[.．、]?\s+(?=\S)/u.exec(e);
  return t ? /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ h("span", { className: "reader-toc-line-number", children: t[1] }),
    /* @__PURE__ */ h("span", { children: e.slice(t[0].length) })
  ] }) : e;
}
function zk({ chapters: e, page: t, onJump: n, onUnpin: r }) {
  var i;
  const o = j(() => Bk(e, t), [e, t]), s = (i = o.find((l) => l.current)) == null ? void 0 : i.node.id, a = N(null);
  return D(() => {
    const l = a.current, c = l == null ? void 0 : l.querySelector('[aria-current="location"]');
    if (!l || !c) return;
    const u = c.offsetTop - l.offsetTop;
    (u < l.scrollTop || u + c.offsetHeight > l.scrollTop + l.clientHeight) && (l.scrollTop = u - l.clientHeight / 3);
  }, [s]), /* @__PURE__ */ $("nav", { className: "reader-toc-dock", "aria-label": "目录", children: [
    /* @__PURE__ */ $("div", { className: "reader-toc-dock-head", children: [
      /* @__PURE__ */ h("span", { children: "目录" }),
      /* @__PURE__ */ h(G, { className: "reader-side-pin", "aria-label": "取消固定", title: "取消固定", "aria-pressed": !0, onClick: r, children: /* @__PURE__ */ h(Hr, { ...Re, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-toc-dock-list", ref: a, children: o.map(({ node: l, section: c, open: u, current: d }) => /* @__PURE__ */ $(
      G,
      {
        className: "reader-toc-line",
        "data-reader-peek": "",
        "data-section": c ? "true" : void 0,
        "data-open": u ? "true" : void 0,
        "aria-current": d ? "location" : void 0,
        disabled: !l.itemId && l.page === null,
        title: l.page === null ? "这条书签没有指到页" : void 0,
        onClick: () => n(l),
        children: [
          /* @__PURE__ */ h("span", { className: "reader-toc-line-title", children: Fk(l.title) }),
          l.page !== null ? /* @__PURE__ */ h("span", { className: "reader-toc-line-page", children: l.page }) : null
        ]
      },
      l.id
    )) })
  ] });
}
const Hk = [];
function ed(e) {
  var n;
  const t = ((n = tt()) == null ? void 0 : n.regions) ?? Hk;
  return j(() => Ck(e, xg(t)), [e, t]);
}
function tl({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: s }) {
  var P;
  const a = ((P = pn()) == null ? void 0 : P.currentPage) ?? 1, i = ed(e), l = j(() => to(i, a), [i, a]), c = j(() => Ok(i, l), [i, l]), u = Qu(i), [d, f] = I(""), p = j(() => Dk(i, d), [i, d]), [S, y] = I(() => /* @__PURE__ */ new Set()), m = N(null), b = N(!1), v = () => {
    l.chapterId && !S.has(l.chapterId) && y((R) => new Set(R).add(l.chapterId)), b.current = !0;
  };
  if (D(() => {
    r && !o && v();
  }, [r, o]), Ie(() => {
    var R, E, x;
    b.current && (b.current = !1, (x = (E = (R = m.current) == null ? void 0 : R.querySelector('[aria-current="location"]')) == null ? void 0 : E.scrollIntoView) == null || x.call(E, { block: "center" }));
  }), !i.length) return null;
  const w = (R) => y((E) => {
    const x = new Set(E);
    return x.has(R) ? x.delete(R) : x.add(R), x;
  }), g = (R, E) => {
    y((x) => x.has(E) ? x : new Set(x).add(E)), R.itemId ? n(R.itemId) : R.page !== null && t(R.page);
  }, k = !!d.trim(), M = (R, E) => /* @__PURE__ */ $(
    G,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(R.depth, 3),
      "aria-current": R.id === l.nodeId ? "location" : void 0,
      disabled: !R.itemId && R.page === null,
      title: R.page === null ? "这条书签没有指到页" : `${R.title}（第 ${R.page} 页）`,
      onClick: () => g(R, E),
      children: [
        /* @__PURE__ */ h("span", { className: "reader-toc-title", children: R.title }),
        R.page !== null ? /* @__PURE__ */ $("span", { className: "reader-toc-page", children: [
          "p.",
          R.page
        ] }) : null
      ]
    }
  ), T = r ? "取消固定" : "固定在左边", A = /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ $("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ h(G, { className: "reader-side-pin", "aria-label": T, title: T, "aria-pressed": r, onClick: () => s == null ? void 0 : s(!r), children: r ? /* @__PURE__ */ h(Hr, { ...Re, "aria-hidden": !0 }) : /* @__PURE__ */ h(sc, { ...Re, "aria-hidden": !0 }) })
    ] }),
    u > Zi ? /* @__PURE__ */ $("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(ac, { ...Re, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        Zn,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: d,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (R) => f(R.target.value),
          onKeyDown: (R) => {
            R.stopPropagation(), R.key === "Escape" && (d ? f("") : (R.currentTarget.blur(), r && (s == null || s(!1))));
          }
        }
      ),
      d ? /* @__PURE__ */ h(G, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => f(""), children: /* @__PURE__ */ h(Tt, { ...Ur, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: m, children: p.length ? p.map((R) => {
      const E = k || S.has(R.id);
      return /* @__PURE__ */ $("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ $("div", { className: "reader-toc-chapter-row", children: [
          R.children.length ? /* @__PURE__ */ h(
            G,
            {
              className: "reader-toc-caret",
              "aria-expanded": E,
              "aria-label": `${E ? "收起" : "展开"}「${R.title}」`,
              onClick: () => w(R.id),
              children: E ? /* @__PURE__ */ h(zo, { ...Rr, "aria-hidden": !0 }) : /* @__PURE__ */ h(Wf, { ...Rr, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          M(R, R.id)
        ] }),
        E ? R.children.map((x) => /* @__PURE__ */ h("div", { children: M(x, R.id) }, x.id)) : null
      ] }, R.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h(zk, { chapters: i, page: a, onJump: (R) => g(R, R.id), onUnpin: () => s == null ? void 0 : s(!1) }) : /* @__PURE__ */ $(
    "nav",
    {
      className: "reader-toc",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : v,
      onKeyDown: (R) => {
        r && R.key === "Escape" && (s == null || s(!1));
      },
      onFocus: (R) => {
        !r && !R.currentTarget.contains(R.relatedTarget) && v();
      },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${u} 条（移上去或按 Tab 展开）`, children: c.map((R) => /* @__PURE__ */ h("span", { className: "reader-toc-bar", "data-kind": R.kind, "data-state": R.state || void 0, "aria-hidden": !0 }, R.id)) }),
        /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": u <= Zi ? "true" : void 0, children: A })
      ]
    }
  );
}
const Uk = 0.06, jk = 600, Wk = 34;
function qk(e, t, n, r = !1) {
  return r ? t > 0 && e < n + Wk : t > 0 && e + t * Uk < n;
}
function Kk(e, t, n = !1) {
  return td(e, t, n).tight;
}
function td(e, t, n = !1) {
  const [r, o] = I(!1), [s, a] = I(0), i = N(0);
  return Ie(() => {
    const l = e.current, c = l == null ? void 0 : l.parentElement;
    if (!l || !c) return;
    const u = () => {
      const f = c.getBoundingClientRect();
      if (l.hasAttribute("data-tight") || (i.current = f.right - l.getBoundingClientRect().left), c.querySelector(":scope > .reader-book")) {
        o(f.width <= jk), a(0);
        return;
      }
      const p = [...c.querySelectorAll(Qn())].slice(-3).map((y) => y.getBoundingClientRect()), S = Math.max(...p.map((y) => y.right));
      p.length && (o(qk(f.right - S, p[0].width, i.current, n)), a(Math.max(0, Math.floor(f.right - S))));
    };
    if (u(), typeof ResizeObserver > "u") return;
    const d = new ResizeObserver(u);
    d.observe(c);
    for (const f of c.querySelectorAll(`.${Cs}, .${pt}`)) d.observe(f);
    return () => d.disconnect();
  }, [e, t, n]), { tight: r, gutter: s };
}
function Xk(e, t, n) {
  const r = e.map((s) => ({
    key: s.key,
    kind: s.body ? "note" : "highlight",
    page: s.page,
    pane: s.pane,
    y: s.y,
    title: s.body ? n(s.body) : s.quote,
    important: s.important,
    annotation: s
  })), o = t.map(({ key: s, page: a, pane: i, y: l, title: c }) => ({ key: s, kind: "ask", page: a, pane: i, y: l, title: c, important: !1, annotation: null }));
  return [...r, ...o].sort((s, a) => s.page - a.page || s.y - a.y);
}
const fs = (e, t, n) => Math.min(n, Math.max(t, e));
function In(e, t, n) {
  return n > 0 ? fs((e - 1 + fs(t, 0, 1)) / n, 0, 1) : 0;
}
const wt = 7, Vk = 4, nd = ({ page: e, y: t }, n, r) => Math.min(r - 1, Math.floor(In(e, t, n) * r));
function Yk(e, t, n) {
  const r = Math.floor(n / wt);
  if (r < 1 || t < 1) return [];
  const o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set();
  for (const i of e) {
    const l = nd(i, t, r);
    o.set(l, (o.get(l) ?? 0) + 1), i.important && s.add(l);
  }
  const a = Math.max(Vk, ...o.values());
  return [...o].sort(([i], [l]) => i - l).map(([i, l]) => ({ row: i, weight: l / a, important: s.has(i) }));
}
const Tr = 20;
function Jk(e, t, n) {
  const r = Math.floor(n / wt);
  if (r < 1 || t < 1) return [];
  const o = [];
  for (const s of e) {
    if (!s.important) continue;
    const a = nd(s, t, r), i = o[o.length - 1];
    i && (a - i.row) * wt < Tr ? i.more += 1 : o.push({ entry: s, row: a, more: 0 });
  }
  return o;
}
function Gk(e, t, n) {
  const r = n > 0 ? wt / n : 0, o = (s) => fs(Math.floor(s * t) + 1, 1, Math.max(1, t));
  return { from: o(e - r), to: o(e + r) };
}
const Zk = 5, nl = { note: 0, ask: 1, highlight: 2 };
function Qk(e, { from: t, to: n }) {
  const r = e.filter(({ page: s }) => s >= t && s <= n), o = new Set(r.map((s, a) => ({ entry: s, index: a })).sort((s, a) => Number(a.entry.important) - Number(s.entry.important) || nl[s.entry.kind] - nl[a.entry.kind] || s.index - a.index).slice(0, Zk).map(({ entry: s }) => s));
  return { shown: r.filter((s) => o.has(s)), more: r.length - o.size };
}
function eS(e, t, n) {
  const r = e.map((o) => o.page).filter((o) => n > 0 ? o > t : o < t);
  return r.length ? n > 0 ? Math.min(...r) : Math.max(...r) : null;
}
function tS(e, t, n) {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean), o = new Set(kw(e.flatMap(({ annotation: s }) => s ?? []), "all", n));
  return e.filter(({ kind: s, title: a, important: i, annotation: l }) => (t === "important" ? !i : t !== "all" && t !== s) ? !1 : l ? o.has(l) : r.every((c) => a.toLowerCase().includes(c)));
}
function nS(e, t) {
  const { nodeId: n } = to(e, t);
  if (!n) return "";
  for (const r of e) {
    if (r.id === n) return r.title;
    const o = r.children.find(({ id: s }) => s === n);
    if (o) return o.title;
  }
  return "";
}
function rS(e, t) {
  var o;
  const n = [], r = /* @__PURE__ */ new Map();
  for (const s of e) {
    r.has(s.page) || r.set(s.page, to(t, s.page).chapterId);
    const a = r.get(s.page) ?? "", i = n[n.length - 1];
    (i == null ? void 0 : i.id) === a ? i.entries.push(s) : n.push({ id: a, title: ((o = t.find((l) => l.id === a)) == null ? void 0 : o.title) ?? "", entries: [s] });
  }
  return n;
}
async function oS(e) {
  var n, r;
  try {
    if ((r = (n = globalThis.navigator) == null ? void 0 : n.clipboard) != null && r.writeText)
      return await globalThis.navigator.clipboard.writeText(e), !0;
  } catch {
  }
  const t = document.createElement("textarea");
  t.value = e, t.style.cssText = "position:fixed;top:0;left:-9999px", document.body.append(t), t.select();
  try {
    return document.execCommand("copy");
  } catch {
    return !1;
  } finally {
    t.remove();
  }
}
const sS = { note: "批注", highlight: "高亮", ask: "问过" };
function hs({ kind: e, title: t, page: n, important: r = !1, onOpen: o, children: s }) {
  return /* @__PURE__ */ $("div", { className: "reader-ruler-row", "data-page": n, children: [
    /* @__PURE__ */ $(G, { className: "reader-ruler-entry", title: t, "aria-label": `${e ? `${sS[e]}：` : ""}${t}，第 ${n} 页${r ? "，重点" : ""}`, onClick: o, children: [
      e ? /* @__PURE__ */ h("span", { className: "reader-ruler-mark", "data-kind": e, "aria-hidden": !0 }) : null,
      /* @__PURE__ */ h("span", { className: "reader-ruler-title", children: t }),
      r ? /* @__PURE__ */ h(Yn, { ...Ur, className: "reader-ruler-flag", "aria-hidden": !0 }) : null,
      /* @__PURE__ */ h("span", { className: "reader-ruler-page", children: n })
    ] }),
    s
  ] });
}
const aS = [
  { value: "all", label: "全部" },
  { value: "important", label: "重点" },
  { value: "note", label: "批注" },
  { value: "highlight", label: "高亮" },
  { value: "ask", label: "问过" },
  { value: "copied", label: "最近复制" }
];
function iS({ text: e }) {
  const [t, n] = I(!1);
  return D(() => {
    if (!t) return;
    const r = setTimeout(() => n(!1), 1200);
    return () => clearTimeout(r);
  }, [t]), /* @__PURE__ */ h(G, { className: "reader-ruler-copy", "aria-label": t ? "已复制" : "再复制一次", title: t ? "已复制" : "再复制一次", onClick: () => void oS(e).then(n), children: t ? /* @__PURE__ */ h(xr, { ...Re, "aria-hidden": !0 }) : /* @__PURE__ */ h(Ns, { ...Re, "aria-hidden": !0 }) });
}
function lS({ found: e, copies: t, chapters: n, from: r, query: o, onQuery: s, filter: a, onFilter: i, onOpen: l, onOpenCopy: c, onClose: u }) {
  const d = N(null), f = a === "copied", p = j(() => rS(e, n), [e, n]), S = j(() => {
    const b = o.toLowerCase().split(/\s+/).filter(Boolean);
    return t.filter(({ text: v }) => b.every((w) => v.toLowerCase().includes(w)));
  }, [t, o]), y = f ? S.length : e.length, m = !o.trim() && a === "all";
  return Ie(() => {
    const b = d.current;
    if (!b) return;
    const v = m ? [...b.querySelectorAll("[data-page]")].find((w) => Number(w.dataset.page) >= r) : null;
    b.scrollTop = v ? v.offsetTop - b.offsetTop - 28 : 0;
  }, [m, a, r]), /* @__PURE__ */ $("div", { className: "reader-ruler-card reader-ruler-finder", role: "dialog", "aria-label": "找笔记", children: [
    /* @__PURE__ */ $("div", { className: "reader-ruler-search", children: [
      /* @__PURE__ */ h(
        Zn,
        {
          autoFocus: !0,
          size: "sm",
          className: "reader-ruler-input",
          value: o,
          placeholder: "找笔记",
          "aria-label": "找笔记",
          onChange: (b) => s(b.target.value),
          onKeyDown: (b) => {
            b.stopPropagation(), b.key === "Escape" && u();
          }
        }
      ),
      /* @__PURE__ */ $("span", { className: "reader-ruler-page", children: [
        y,
        " 处"
      ] })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-ruler-filters", role: "group", "aria-label": "看哪一种", children: aS.map(({ value: b, label: v }) => /* @__PURE__ */ h(G, { className: "reader-ruler-filter", "aria-pressed": a === b, onClick: () => i(b), children: v }, b)) }),
    /* @__PURE__ */ $("div", { className: "reader-ruler-list", ref: d, children: [
      f ? S.map((b) => /* @__PURE__ */ h(hs, { title: b.text.replace(/\s+/g, " "), page: b.page, onOpen: () => c(b), children: /* @__PURE__ */ h(iS, { text: b.text }) }, `${b.page}:${b.text}`)) : p.map((b) => /* @__PURE__ */ $("section", { children: [
        b.title ? /* @__PURE__ */ h("h3", { className: "reader-ruler-chapter", children: b.title }) : null,
        b.entries.map((v) => /* @__PURE__ */ h(hs, { kind: v.kind, title: v.title, page: v.page, important: v.important && a !== "important", onOpen: () => l(v) }, v.key))
      ] }, `${b.id}:${b.entries[0].key}`)),
      y ? null : /* @__PURE__ */ h("p", { className: "reader-ruler-none", children: o.trim() ? "没有对得上的。" : f ? "从书上复制过的会留在这里，只存在这台电脑上。" : "还没有。" })
    ] })
  ] });
}
function cS({ entries: e, spot: t, at: n, chapters: r, onOpen: o, onFind: s, pinned: a = !1, onPin: i }) {
  var f;
  const { shown: l, more: c } = Qk(e, t), u = t.from === t.to ? `第 ${t.from} 页` : `第 ${t.from}–${t.to} 页`, d = nS(r, ((f = l[0]) == null ? void 0 : f.page) ?? t.from);
  return /* @__PURE__ */ $("div", { className: "reader-ruler-card", style: { "--at": n }, role: "group", "aria-label": `${u}的笔记`, children: [
    /* @__PURE__ */ $("div", { className: "reader-ruler-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-ruler-section", children: d || u }),
      d ? /* @__PURE__ */ h("span", { className: "reader-ruler-page", children: u }) : null,
      i ? /* @__PURE__ */ h(G, { className: "reader-side-pin", "aria-label": a ? "取消固定" : "固定在右边", title: a ? "取消固定" : "固定在右边", "aria-pressed": a, onClick: i, children: a ? /* @__PURE__ */ h(Hr, { ...Re, "aria-hidden": !0 }) : /* @__PURE__ */ h(sc, { ...Re, "aria-hidden": !0 }) }) : null
    ] }),
    l.map((p) => /* @__PURE__ */ h(hs, { kind: p.kind, title: p.title, page: p.page, important: p.important, onOpen: () => o(p) }, p.key)),
    /* @__PURE__ */ $("div", { className: "reader-ruler-foot", children: [
      /* @__PURE__ */ h("span", { children: c ? `这几页还有 ${c} 条` : l.length ? "" : "这里没记过" }),
      /* @__PURE__ */ h(G, { className: "reader-ruler-find", onClick: s, children: "找笔记" })
    ] })
  ] });
}
function uS(e) {
  const [t, n] = I(() => Jo(e));
  return D(() => (n(Jo(e)), Jg((r) => n(Yg(e, r)))), [e]), t;
}
const dS = 80, fS = 220, mr = { short: 4, long: 17, tightShort: 3, tightLong: 8 };
function hS() {
  const [e, t] = I(null), [n, r] = I(0);
  return Ie(() => {
    if (!e) return;
    const o = () => r(e.clientHeight);
    if (o(), typeof ResizeObserver > "u") return;
    const s = new ResizeObserver(o);
    return s.observe(e), () => s.disconnect();
  }, [e]), [t, n];
}
function mS() {
  var r;
  const { shellEl: e } = We(), t = ((r = pn()) == null ? void 0 : r.numPages) ?? 0, n = e == null ? void 0 : e.closest(".reader-stage");
  return n && t > 0 ? mn(/* @__PURE__ */ h(pS, { shell: e, pageCount: t }), n) : null;
}
function pS({ shell: e, pageCount: t }) {
  var ye;
  const { resetKey: n, bookmarks: r, notesPin: o } = We(), s = tt(), a = ((ye = pn()) == null ? void 0 : ye.currentPage) ?? 1, { annotations: i, point: l, margin: c } = Xt(), u = tr(), d = ed(r), f = uS(n), p = Ik(), S = j(
    () => Xk(i, u.flatMap(({ contribution: F }) => F.margin ?? []).filter(({ kind: F }) => F === "ask"), (F) => Js(F, 80)),
    [i, u]
  ), [y, m] = I(null), [b, v] = I(""), [w, g] = I("all"), k = (y == null ? void 0 : y.kind) === "find", M = j(() => k ? tS(S, w, b) : S, [k, S, w, b]), T = k && w !== "copied" && (w !== "all" || !!b.trim()), A = N(null), [P, R] = hS(), { tight: E, gutter: x } = td(A, [s == null ? void 0 : s.userZoom, s == null ? void 0 : s.spread, s == null ? void 0 : s.mountSource, s == null ? void 0 : s.mountTranslated, s == null ? void 0 : s.shellWidth].join()), _ = j(() => Yk(T ? M : S, t, R), [T, M, S, t, R]), O = u.some(({ contribution: F }) => {
    var B;
    return (B = F.margin) == null ? void 0 : B.length;
  }), C = k || E || o != null && o.on ? 0 : aw(x, O), H = j(() => C ? Jk(S, t, R) : [], [C, S, t, R]), q = (y == null ? void 0 : y.kind) === "spot" ? Gk(y.at, t, R) : null, Y = N(void 0), Q = N(0), ee = (F, B) => {
    clearTimeout(Y.current), Y.current = setTimeout(F, B);
  }, Z = L(() => {
    clearTimeout(Y.current), m(null);
  }, []);
  D(() => () => clearTimeout(Y.current), []), D(() => {
    m(null), v(""), g("all");
  }, [n]);
  const fe = !!y;
  D(() => {
    if (!fe) return;
    const F = (V) => {
      var le;
      (le = A.current) != null && le.contains(V.target) || Z();
    }, B = (V) => {
      V.key === "Escape" && (V.stopPropagation(), Z());
    };
    return document.addEventListener("pointerdown", F, !0), document.addEventListener("keydown", B, !0), () => {
      document.removeEventListener("pointerdown", F, !0), document.removeEventListener("keydown", B, !0);
    };
  }, [fe, Z]);
  const pe = !S.length && !f.length, Se = (F) => {
    const B = F.currentTarget.getBoundingClientRect();
    return B.height > 0 ? Math.min(1, Math.max(0, (F.clientY - B.top) / B.height)) : 0;
  }, he = (F) => m((B) => pe || (B == null ? void 0 : B.kind) === "find" ? B : { kind: "spot", at: F }), ue = (F) => {
    Q.current = Se(F), F.pointerType !== "mouse" ? F.buttons && he(Q.current) : y ? he(Q.current) : ee(() => he(Q.current), dS);
  }, $e = (F) => {
    F.pointerType === "mouse" && (k ? clearTimeout(Y.current) : ee(() => m((B) => (B == null ? void 0 : B.kind) === "spot" ? null : B), fS));
  }, oe = (F) => {
    if (F.target !== F.currentTarget) return;
    const B = (q == null ? void 0 : q.from) ?? a, V = F.key === "ArrowDown" ? 1 : F.key === "ArrowUp" ? -1 : 0, le = V ? eS(S, V > 0 ? (q == null ? void 0 : q.to) ?? B : B, V) : null;
    if (V && le) he(In(le, 0.5, t));
    else if (F.key === "Enter") p(B, void 0, "尺子");
    else if (!V) return;
    F.preventDefault(), F.stopPropagation();
  }, de = L((F) => {
    p(F.page, F.pane, F.kind === "ask" ? "提问" : "批注"), F.annotation ? l(F.key, "list") : c.setOpen(F.key), Gi() && Z();
  }, [p, l, c, Z]), we = L((F) => {
    p(F.page, F.pane, "尺子"), Gi() && Z();
  }, [p, Z]), [W, te] = E ? [mr.tightShort, mr.tightLong] : [mr.short, mr.long], re = (y == null ? void 0 : y.kind) === "spot" ? y.at : 0;
  return /* @__PURE__ */ $(
    "aside",
    {
      ref: A,
      className: "reader-ruler",
      "aria-label": "全书的笔记",
      "data-tight": E ? "true" : void 0,
      "data-open": y == null ? void 0 : y.kind,
      onPointerEnter: () => {
        y && clearTimeout(Y.current);
      },
      onPointerLeave: $e,
      onBlur: (F) => {
        !k && !F.currentTarget.contains(F.relatedTarget) && !F.currentTarget.matches(":hover") && Z();
      },
      children: [
        /* @__PURE__ */ $(
          "div",
          {
            ref: P,
            className: "reader-ruler-track",
            role: "slider",
            tabIndex: 0,
            "aria-orientation": "vertical",
            "aria-label": `全书的尺子，记过 ${S.length} 处`,
            "aria-valuemin": 1,
            "aria-valuemax": t,
            "aria-valuenow": (q == null ? void 0 : q.from) ?? a,
            "aria-valuetext": `第 ${(q == null ? void 0 : q.from) ?? a} 页`,
            onPointerMove: ue,
            onPointerDown: (F) => {
              var B, V;
              F.pointerType !== "mouse" && ((V = (B = F.currentTarget).setPointerCapture) == null || V.call(B, F.pointerId), he(Se(F)));
            },
            onClick: (F) => {
              if (F.nativeEvent.pointerType === "touch") return;
              const { top: B, height: V } = F.currentTarget.getBoundingClientRect();
              V > 0 && p(Math.min(t, Math.floor(Math.min(1, Math.max(0, (F.clientY - B) / V)) * t) + 1), void 0, "尺子");
            },
            onKeyDown: oe,
            onWheel: (F) => {
              F.ctrlKey || e.scrollBy({ top: F.deltaY });
            },
            children: [
              _.map(({ row: F, weight: B, important: V }) => {
                const le = (y == null ? void 0 : y.kind) === "spot" && Math.abs((F + 0.5) * wt - re * R) <= wt * 2;
                return /* @__PURE__ */ h("span", { className: "reader-ruler-tick", "data-near": le || T ? "true" : void 0, "data-important": V ? "true" : void 0, style: { top: F * wt, width: T || V ? te : W + Math.round((te - W) * B) }, "aria-hidden": !0 }, F);
              }),
              E || H.some(({ row: F }) => Math.abs((F + 0.5) * wt - In(a, 0.5, t) * R) < Tr) ? null : /* @__PURE__ */ h("span", { className: "reader-ruler-here", style: { top: `${In(a, 0.5, t) * 100}%` }, "aria-hidden": !0, children: a }),
              /* @__PURE__ */ h("span", { className: "reader-ruler-now", style: { top: `${In(a, 0.5, t) * 100}%` }, "aria-hidden": !0 })
            ]
          }
        ),
        H.map(({ entry: F, row: B, more: V }) => /* @__PURE__ */ $(
          G,
          {
            className: "reader-ruler-name",
            title: V ? `${F.title}（这附近还有 ${V} 条重点）` : F.title,
            "aria-label": `重点：${F.title}，第 ${F.page} 页${V ? `，附近还有 ${V} 条` : ""}`,
            style: { top: Math.max(0, Math.min(R - Tr, (B + 0.5) * wt - Tr / 2)), maxWidth: C },
            onClick: () => de(F),
            children: [
              /* @__PURE__ */ h("span", { className: "reader-ruler-title", children: F.title }),
              V ? /* @__PURE__ */ $("span", { className: "reader-ruler-page", children: [
                "+",
                V
              ] }) : null
            ]
          },
          F.key
        )),
        q ? /* @__PURE__ */ h(cS, { entries: S, spot: q, at: re, chapters: d, onOpen: de, onFind: () => m({ kind: "find", from: q.from }), pinned: o == null ? void 0 : o.on, onPin: o != null && o.fits ? () => {
          o.set(!o.on), Z();
        } : void 0 }) : null,
        (y == null ? void 0 : y.kind) === "find" ? /* @__PURE__ */ h(lS, { found: M, copies: f, chapters: d, from: y.from, query: b, onQuery: v, filter: w, onFilter: g, onOpen: de, onOpenCopy: we, onClose: Z }) : null
      ]
    }
  );
}
function gS() {
  const e = Xt().annotations.some(({ important: t }) => t);
  return at(j(() => ({ rulerNames: e }), [e])), /* @__PURE__ */ h(mS, {});
}
const yS = { id: "ruler", title: "全书的尺子", Component: gS };
function rd(e, t, n, r) {
  const o = ({ left: a, right: i, top: l, bottom: c }) => n >= a && n <= i && r >= l && r <= c, s = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let a = s.nextNode(); a; a = s.nextNode())
    if (!(!a.parentElement || !o(a.parentElement.getBoundingClientRect())))
      for (const { index: i, 0: l } of a.data.matchAll(t)) {
        const c = document.createRange();
        c.setStart(a, i), c.setEnd(a, i + l.length);
        const u = c.getBoundingClientRect();
        if (o(u)) return { text: l, rect: u };
      }
  return null;
}
const ms = "retainpdf:reader:study-words:v1", bS = 200, wS = 1e3, Lr = ({ block_id: e, lemma: t, seen_on: n }) => `${e}|${t}|${n}`;
function $r() {
  try {
    const e = JSON.parse(localStorage.getItem(ms) || "{}");
    return e && typeof e == "object" && !Array.isArray(e) ? e : {};
  } catch {
    return {};
  }
}
function od(e) {
  try {
    const t = Object.entries(e).filter(([, { clicks: n, seen: r }]) => n.length || r.length);
    t.length ? localStorage.setItem(ms, JSON.stringify(Object.fromEntries(t))) : localStorage.removeItem(ms);
  } catch {
  }
}
function sd(e, { clicks: t = [], seen: n = [] }) {
  const r = $r(), o = r[e] ?? { clicks: [], seen: [] }, s = new Set(o.seen.map(Lr));
  r[e] = {
    clicks: [...o.clicks, ...t].slice(-3e3),
    seen: [...o.seen, ...n.filter((a) => !s.has(Lr(a)))].slice(-3e3)
  }, od(r);
}
function vS(e, t) {
  const n = $r(), r = n[e];
  if (!r) return;
  const o = new Set(t.clicks.map(({ click_id: a }) => a)), s = new Set(t.seen.map(Lr));
  n[e] = { clicks: r.clicks.filter(({ click_id: a }) => !o.has(a)), seen: r.seen.filter((a) => !s.has(Lr(a))) }, od(n);
}
let Mo = null;
function kS(e) {
  return Mo ?? (Mo = (async () => {
    for (const t of Object.keys($r()))
      for (; ; ) {
        const n = $r()[t], r = { clicks: (n == null ? void 0 : n.clicks.slice(0, bS)) ?? [], seen: (n == null ? void 0 : n.seen.slice(0, wS)) ?? [] };
        if (!r.clicks.length && !r.seen.length) break;
        try {
          await e.record(t, r);
        } catch (o) {
          const s = Number(o == null ? void 0 : o.status);
          if (!(s >= 400 && s < 500) || [401, 403, 408, 429].includes(s)) return;
          console.warn("[reader] 学习版的记录后端不收，丢掉这一批", o);
        }
        vS(t, r);
      }
  })().finally(() => {
    Mo = null;
  })), Mo;
}
const ad = "reader-study-word", id = "data-study-word", SS = 0.06, TS = 1e3, Cr = (e) => e.toLowerCase().replace(/\s+/g, " ").trim(), ES = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function MS(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e)
    for (const r of n.studyWords ?? []) {
      const { page: o } = n.translated, s = t.get(o) ?? [];
      s.push({ word: r, region: n, page: o }), t.set(o, s);
    }
  return t;
}
function xS(e) {
  const t = [...new Set(e.map(({ word: n }) => Cr(n.word)))].sort((n, r) => r.length - n.length);
  return t.length ? new RegExp(`(?<![A-Za-z])(?:${t.map((n) => ES(n).replace(/ /g, "\\s+")).join("|")})(?![A-Za-z])`, "gi") : null;
}
function RS(e, t) {
  return [...e.matchAll(t)].map((n) => ({
    start: n.index,
    end: n.index + n[0].length,
    className: ad,
    attrs: { [id]: Cr(n[0]) }
  }));
}
function PS(e, t, n, r) {
  let o = null;
  for (const s of e) {
    if (Cr(s.word.word) !== Cr(n)) continue;
    const a = nt(s.region, t, "translated"), i = a ? rt(a, 1, 1) : null;
    if (!i) continue;
    const l = Math.max(i.left - r.x, r.x - i.left - i.width, 0) + Math.max(i.top - r.y, r.y - i.top - i.height, 0);
    if (l > SS) continue;
    const c = Math.max(1, ld(s.region).length), u = i.top + i.height * (s.word.range[0] / c), d = l * 100 + Math.abs(u - r.y);
    (!o || d < o.cost) && (o = { place: s, cost: d });
  }
  return (o == null ? void 0 : o.place) ?? null;
}
function ld(e) {
  return e.translatedBlockText ?? e.translated.text;
}
function IS({ region: e, word: t }) {
  const n = ld(e), [r, o] = t.range, s = Math.max(...["。", "！", "？", `
`].map((i) => n.lastIndexOf(i, r - 1))) + 1, a = n.slice(o).search(/[。！？\n]/);
  return n.slice(s, a < 0 ? void 0 : o + a + 1).trim().slice(0, TS);
}
const NS = 6e3, rl = 1e3, AS = 5e3;
function ps() {
  try {
    return et().studyWords ?? null;
  } catch {
    return null;
  }
}
function _S(e = /* @__PURE__ */ new Date()) {
  const t = (n) => `${n}`.padStart(2, "0");
  return `${e.getFullYear()}-${t(e.getMonth() + 1)}-${t(e.getDate())}`;
}
function LS(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const { word: o, region: s } of e.get(t) ?? [])
    r.set(`${s.itemId}|${o.lemma}`, { lemma: o.lemma, zh: o.zh, kind: o.kind, page: t, block_id: s.itemId, seen_on: n });
  return [...r.values()];
}
function $S({ documentId: e, index: t, reading: n, currentPage: r }) {
  const o = N(null), s = L(() => {
    o.current !== null && window.clearTimeout(o.current), o.current = null;
    const i = ps();
    i && kS(i);
  }, []), a = L(() => {
    o.current ?? (o.current = window.setTimeout(s, AS));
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
    if (!e || !t.size || !n || !ps()) return;
    const i = /* @__PURE__ */ new Set();
    let l = 0, c = 0;
    const u = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const d = r();
      c = d === l ? c + rl : 0, l = d;
      const f = _S(), p = `${l}|${f}`;
      if (c < NS || i.has(p)) return;
      i.add(p);
      const S = LS(t, l, f);
      S.length && (sd(e, { seen: S }), a());
    }, rl);
    return () => window.clearInterval(u);
  }, [e, t, n, r, a]), a;
}
const gs = 6, xo = 8;
function CS(e, t, n) {
  const r = e.top - gs - t.height;
  return {
    left: Math.max(xo, Math.min((e.left + e.right - t.width) / 2, n.width - t.width - xo)),
    top: r >= xo ? r : e.bottom + gs
  };
}
function OS({ place: { word: e }, anchor: t }) {
  const n = N(null), [r, o] = I({ left: t.left, top: t.bottom + gs });
  return Ie(() => {
    const s = n.current;
    s && o(CS(t, { width: s.offsetWidth, height: s.offsetHeight }, { width: window.innerWidth }));
  }, [t, e]), /* @__PURE__ */ $("div", { ref: n, className: "reader-study-meaning", role: "status", style: r, children: [
    /* @__PURE__ */ h("strong", { children: e.zh }),
    e.lemma.toLowerCase() === e.word.toLowerCase() ? null : /* @__PURE__ */ h("span", { lang: "en", children: e.lemma })
  ] });
}
function DS() {
  const { regions: e, metadata: t, shellEl: n, documentId: r, versionId: o, visibleMode: s, currentPage: a, resetKey: i } = We(), l = j(() => MS(e), [e]), c = j(() => new Map([...l].map(([S, y]) => [S, xS(y)])), [l]), u = $S({ documentId: r, index: l, reading: s !== "source", currentPage: a }), [d, f] = I(null);
  D(() => f(null), [i, l]), D(() => {
    if (!n || !l.size) return;
    const S = (b) => {
      var q, Y, Q;
      const v = b.target, w = zt(v), g = Un(b), k = (q = g.target) == null ? void 0 : q.closest(`[${Ce}]`), M = Number(k == null ? void 0 : k.getAttribute(Ce)), T = c.get(M), A = w ? null : v == null ? void 0 : v.closest(`.${ad}`), P = A ? { text: A.getAttribute(id) || "", rect: A.getBoundingClientRect() } : w && (k == null ? void 0 : k.getAttribute(Le)) === "translated" && T ? rd(k, T, g.clientX, g.clientY) : null, R = k == null ? void 0 : k.getBoundingClientRect();
      if (!P || !(R != null && R.width) || !R.height || b.button !== 0 || b.metaKey || b.ctrlKey || b.shiftKey || `${((Y = window.getSelection) == null ? void 0 : Y.call(window)) || ""}`.trim()) {
        f(null);
        return;
      }
      const E = PS(l.get(M) ?? [], t, P.text, { x: (g.clientX - R.left) / R.width, y: (g.clientY - R.top) / R.height });
      if (!E || (f({ place: E, anchor: (w == null ? void 0 : w.project(P.rect)) ?? P.rect }), !r || !ps())) return;
      const { word: { lemma: x, word: _, zh: O, kind: C }, region: H } = E;
      sd(r, {
        clicks: [{
          click_id: `c_${((Q = crypto.randomUUID) == null ? void 0 : Q.call(crypto)) ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`,
          translation_version_id: o,
          lemma: x,
          word: _,
          zh: O,
          kind: C,
          page: M,
          block_id: H.itemId,
          sentence: IS(E),
          clicked_at: Date.now()
        }]
      }), u();
    }, y = () => f(null), m = n.closest(".reader-stage") ?? n;
    return m.addEventListener("click", S), n.addEventListener("scroll", y, { passive: !0 }), m.addEventListener("wheel", y, { passive: !0 }), document.addEventListener("keydown", y), () => {
      m.removeEventListener("click", S), n.removeEventListener("scroll", y), m.removeEventListener("wheel", y), document.removeEventListener("keydown", y);
    };
  }, [n, l, c, t, r, o, u]);
  const p = j(() => ({
    textMarks: l.size ? (S, { page: y, pane: m }) => {
      const b = m === "translated" ? c.get(y) : null;
      return b ? RS(S, b) : [];
    } : void 0,
    book: l.size ? { words: (S, y) => y === "translated" ? c.get(S) ?? null : null } : void 0
  }), [l, c]);
  return at(p), d ? /* @__PURE__ */ h(OS, { ...d }) : null;
}
const BS = { id: "study", title: "学习版（点词看意思）", Component: DS };
function FS() {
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
const ol = { figure: "图", table: "表", formula: "公式", text: "文字" }, Mt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function sa(e, t, n) {
  const r = nt(e, t, n), o = r ? rt(r, 1, 1) : null;
  if (!r || !o) return null;
  const s = Qc({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: a, height: i } = r.pageSize;
  return { page: r.box.page, fraction: s, aspect: s.height * i / Math.max(1e-6, s.width * a) };
}
function zS(e, t, n) {
  let r = 0, o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0, l = null;
  for (const u of e) {
    const d = nt(u, t, n), f = d ? rt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, l = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), s = Math.min(s, f.top), a = Math.max(a, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !l) return null;
  const c = Qc({ left: o, top: s, width: a - o, height: i - s });
  return { page: r, fraction: c, aspect: c.height * l.height / Math.max(1e-6, c.width * l.width) };
}
function HS(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function US(e, t) {
  const n = (o) => {
    const s = je(o);
    return s === "figure" || s === "table" ? "visual" : s;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function jS({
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
  const l = t.find((E) => E.itemId === e) ?? null, c = j(() => l ? US(t, l) : [], [t, l]), u = l ? c.indexOf(l) : -1, [d, f] = I(Mt.indexOf(1)), p = Mt[d], S = N(null), [y, m] = I(0);
  Ie(() => {
    const E = S.current;
    if (!E) return;
    const x = () => m(E.clientWidth);
    x();
    const _ = typeof ResizeObserver == "function" ? new ResizeObserver(x) : null;
    return _ == null || _.observe(E), () => _ == null ? void 0 : _.disconnect();
  }, []);
  const b = L((E) => {
    const x = c[u + E];
    x && a(x.itemId);
  }, [c, u, a]);
  D(() => {
    const E = (x) => {
      if (x.key === "Escape")
        x.preventDefault(), i();
      else if (x.key === "ArrowLeft")
        x.preventDefault(), b(-1);
      else if (x.key === "ArrowRight")
        x.preventDefault(), b(1);
      else if (x.key === "+" || x.key === "=")
        x.preventDefault(), f((_) => Math.min(Mt.length - 1, _ + 1));
      else if (x.key === "-" || x.key === "_")
        x.preventDefault(), f((_) => Math.max(0, _ - 1));
      else if (x.key === "0")
        x.preventDefault(), f(Mt.indexOf(1));
      else
        return;
      x.stopPropagation();
    };
    return window.addEventListener("keydown", E, !0), () => window.removeEventListener("keydown", E, !0);
  }, [i, b]), D(() => {
    const E = S.current;
    if (!E) return;
    const x = (_) => {
      !_.ctrlKey && !_.metaKey || (_.preventDefault(), f((O) => Math.max(0, Math.min(Mt.length - 1, O + (_.deltaY < 0 ? 1 : -1)))));
    };
    return E.addEventListener("wheel", x, { passive: !1 }), () => E.removeEventListener("wheel", x);
  }, []);
  const v = N(null);
  if (!l) return null;
  const w = je(l), g = o.map((E) => ({
    pane: E,
    pdf: (E === "translated" && s ? r.source : r[E]) ?? null,
    where: sa(l, n, E)
  })).filter((E) => !!(E.pdf && E.where)), k = 16, M = typeof window > "u" ? 800 : window.innerHeight, T = Math.min(880, M * 0.9) - 56 - 32 - (g.length > 1 ? 26 : 0), A = g.length ? HS(Math.max(120, (y - k * (g.length - 1) - 32) / g.length), T, g.map((E) => E.where.aspect)) : 0, P = ((R = g[0]) == null ? void 0 : R.where.page) ?? l.source.page;
  return /* @__PURE__ */ $("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${ol[w] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ $("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ $("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ $("span", { className: "reader-zoom-title", children: [
          ol[w] ?? "这一块",
          " · 第 ",
          P,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${c.length}` : "" }),
        /* @__PURE__ */ $("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h(Ct, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => b(-1), children: /* @__PURE__ */ h(As, { ...ke, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Ct, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= c.length - 1, onClick: () => b(1), children: /* @__PURE__ */ h(ic, { ...ke, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Ct, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((E) => Math.max(0, E - 1)), children: /* @__PURE__ */ h(lc, { ...ke, "aria-hidden": !0 }) }),
          /* @__PURE__ */ $(G, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(Mt.indexOf(1)), children: [
            Math.round(p * 100),
            "%"
          ] }),
          /* @__PURE__ */ h(Ct, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === Mt.length - 1, onClick: () => f((E) => Math.min(Mt.length - 1, E + 1)), children: /* @__PURE__ */ h(cc, { ...ke, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Ct, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(Tt, { ...ke, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ h(
        "div",
        {
          ref: S,
          className: "reader-zoom-body",
          onPointerDown: (E) => {
            const x = S.current;
            !x || E.button !== 0 || (v.current = { x: E.clientX, y: E.clientY, left: x.scrollLeft, top: x.scrollTop }, x.setPointerCapture(E.pointerId));
          },
          onPointerMove: (E) => {
            const x = S.current, _ = v.current;
            !x || !_ || (x.scrollLeft = _.left - (E.clientX - _.x), x.scrollTop = _.top - (E.clientY - _.y));
          },
          onPointerUp: () => {
            v.current = null;
          },
          children: g.length && y ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: k }, children: g.map(({ pane: E, pdf: x, where: _ }) => /* @__PURE__ */ $("figure", { className: "reader-zoom-column", children: [
            g.length > 1 ? /* @__PURE__ */ h("figcaption", { children: E === "source" ? "原文" : "译文" }) : null,
            E === "translated" && s ? /* @__PURE__ */ h(cd, { layout: s, pdf: x, where: _, cssWidth: A * p }) : /* @__PURE__ */ h(
              er,
              {
                className: "reader-zoom-canvas",
                pdf: x,
                page: _.page,
                region: _.fraction,
                cssWidth: A * p,
                label: `${E === "source" ? "原文" : "译文"}第 ${_.page} 页`
              }
            )
          ] }, E)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: y ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function cd({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, s = r / Math.max(1e-6, n.fraction.width), a = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ $("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(er, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * s, top: -n.fraction.top * a, width: s, height: a },
        children: /* @__PURE__ */ h(
          Vs,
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
const WS = 4e3;
function qS(e, t, n, r, o) {
  let s = null, a = 1 / 0;
  for (const i of e) {
    if (!Br(i)) continue;
    const l = nt(i, t, n), c = (l == null ? void 0 : l.box.page) === r ? rt(l, 1, 1) : null;
    !c || o.x < c.left || o.x > c.left + c.width || o.y < c.top || o.y > c.top + c.height || c.width * c.height < a && (s = i, a = c.width * c.height);
  }
  return s;
}
function KS(e, { target: t, clientX: n, clientY: r, page: o }) {
  const s = t.closest(`[${Ce}]`);
  if (!s || o < 1) return null;
  const a = s.getAttribute(Le) === "translated" ? "translated" : "source", i = e.regions.find((u) => u.itemId === e.hoveredItemId());
  if (i && Br(i)) return { region: i, pane: a };
  const l = s.getBoundingClientRect();
  if (l.width <= 0 || l.height <= 0) return null;
  const c = qS(e.regions, e.metadata, a, o, { x: (n - l.left) / l.width, y: (r - l.top) / l.height });
  return c ? { region: c, pane: a } : null;
}
async function XS(e, t, n) {
  const r = n === "translated" ? e.pdfDocuments.translated ?? await e.translatedPane.loadPdf().catch(() => null) : null, o = r ? "translated" : "source", s = sa(t, e.metadata, o);
  if (!s) throw new Error("这一块在书页上的位置认不出来");
  return ea({ source: e.pdfDocuments.source, translated: r }, { page: s.page, pane: o, region: s.fraction });
}
function VS(e, t, { put: n, teachBlocked: r }) {
  var f, p;
  const o = { key: "whiteboard", label: "放上白板", icon: uc }, s = Dt();
  if (s) {
    const S = s.text.slice(0, WS), y = (f = Zr()[0]) == null ? void 0 : f.rects[0], m = y ? Gr(e.regions, e.metadata, s.pane, s.page, { x: y.x + Math.min(y.w, 0.01), y: y.y + y.h / 2 }) : null, b = { page: s.page, pane: s.pane, ...m ? { itemId: m.itemId } : {} }, v = (w) => {
      var g, k;
      (k = (g = globalThis.getSelection) == null ? void 0 : g.call(globalThis)) == null || k.removeAllRanges(), n(w);
    };
    return [
      { ...o, inSelectionBar: "白板", onSelect: () => v({ kind: "quote", text: S, source: b }) },
      { key: "whiteboard-teach", label: "在白板上讲", ...r ? { disabled: r } : {}, onSelect: () => v({ kind: "teach", text: S, source: b }) }
    ];
  }
  const a = KS(e, t);
  if (!a) return [{ ...o, disabled: "选一段字，或对着公式、图、表点右键，就能放上去", onSelect: () => {
  } }];
  const { region: i, pane: l } = a, c = { page: ((p = sa(i, e.metadata, l)) == null ? void 0 : p.page) ?? t.page, pane: l, itemId: i.itemId }, u = () => XS(e, i, l), d = je(i) === "formula" ? Gl(Sf(i, "source")) : "";
  return [{ ...o, onSelect: () => n(d ? { kind: "formula", tex: d, source: c, picture: u } : { kind: "picture", source: c, picture: u }) }];
}
const YS = () => {
  var e;
  return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(max-width: 899px)").matches) ?? !1;
}, JS = fn(() => import("./ReaderWhiteboardPanel-DbkiV_sG.js").then((e) => ({ default: e.ReaderWhiteboardPanel }))), ys = { id: "whiteboard", label: "白板", short: "白板", Icon: uc, needsJob: !1 };
function GS() {
  const e = We(), t = e.activePanel === ys.id, n = ta(t), { resetKey: r, regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: l, openPanel: c } = e, u = j(() => FS(), [r]), d = j(() => {
    try {
      return et().ask ?? null;
    } catch {
      return null;
    }
  }, []), f = L((T) => {
    u.put(T), c(ys.id);
  }, [u, c]), [p, S] = I(!1), y = L(() => S(!1), []);
  D(() => {
    t || S(!1);
  }, [t]);
  const m = ({ page: T, pane: A, region: P, canvas: R }) => {
    S(!1), f({ kind: "picture", source: { page: T, pane: A }, picture: () => ea({ ...i, loadTranslated: l.loadPdf }, { page: T, pane: A, region: P, canvas: R }) });
  }, b = j(() => ({
    onCrop: () => S(!0),
    ...t && YS() ? { why: "屏幕窄，白板盖住了书页；在书上对着图点右键也能放" } : {}
  }), [t]), [v, w] = I(""), g = L((T) => VS({ regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: l }, T, {
    put: f,
    teachBlocked: d ? "" : "还没接上 AI"
  }), [o, s, a, i, l, f, d]), k = j(() => ({ menuItems: g, takesPointer: p }), [g, p]);
  if (at(k), !n) return null;
  const M = /* @__PURE__ */ h(Vn, { fallback: null, children: /* @__PURE__ */ h(JS, { open: t, onClose: e.closePanel, inbox: u, askPort: d, crop: b, onUnsaved: w }) });
  return /* @__PURE__ */ $(Ne, { children: [
    e.panelHost ? mn(M, e.panelHost) : M,
    p ? /* @__PURE__ */ h(xu, { then: "放上白板", onDone: m, onCancel: y }) : null,
    v && !t ? /* @__PURE__ */ $("div", { className: "reader-highlight-error", role: "status", children: [
      "白板没存上：",
      v,
      "。再打开白板会接着存"
    ] }) : null
  ] });
}
const ZS = {
  id: "whiteboard",
  title: "白板",
  Component: GS,
  panels: [ys]
}, ud = "reader-xref", bs = "data-xref", Nn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, QS = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${Nn})`), eT = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function ws(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function tT(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function nT(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function rT(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const l = je(i);
    return l === "figure" || l === "table" || l === "formula";
  }, s = (i) => {
    const l = [];
    for (let c = t + i; o(e[c]) && l.length < 40; c += i) l.push(e[c]);
    return i < 0 ? l.reverse() : l;
  }, a = s(n === "table" ? 1 : -1);
  return a.length ? a : s(n === "table" ? -1 : 1);
}
function oT(e, t, n) {
  return (e.find((o) => je(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function sT(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const s = je(r), a = nT(r);
    if (s === "formula") {
      for (const S of a.matchAll(eT)) {
        const y = ws(S[1]);
        y && n({ key: `equation:${y}`, kind: "equation", label: y, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (s !== "text" && s !== "region") return;
    const i = QS.exec(a);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && a.length > 400) return;
    const c = tT(i[1]), u = ws(i[2]), d = rT(e, o, c), f = [...d.map((S) => S.itemId), r.itemId], p = new Map(e.map((S, y) => [S.itemId, y]));
    f.sort((S, y) => (p.get(S) ?? 0) - (p.get(y) ?? 0)), n({ key: `${c}:${u}`, kind: c, label: u, itemId: oT(d, r, c), itemIds: f, captionId: r.itemId });
  }), t;
}
const aT = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${Nn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${Nn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${Nn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${Nn})\s*[）)]`, "g"), kind: () => "equation" }
];
function iT(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: s } of aT) {
    o.lastIndex = 0;
    for (const a of e.matchAll(o)) {
      const i = a.length > 2 ? a[1] : "", l = ws(a[a.length - 1]), c = `${s(i)}:${l}`;
      if (!t.has(c)) continue;
      const u = a.index ?? 0;
      n.push({ start: u, end: u + a[0].length, key: c });
    }
  }
  n.sort((o, s) => o.start - s.start);
  const r = [];
  for (const o of n)
    (!r.length || o.start >= r[r.length - 1].end) && r.push(o);
  return r;
}
function lT(e, t) {
  return iT(e, t).map((n) => ({ start: n.start, end: n.end, className: ud, attrs: { [bs]: n.key } }));
}
const cT = { figure: "图", table: "表", equation: "式" };
function sl(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${cT[e.kind]} ${e.label}`;
}
const uT = 380, dT = 320, Gt = 8;
function fT(e, t, n) {
  const r = Math.max(Gt, Math.min(e.left, n.width - t.width - Gt)), o = e.bottom + Gt, s = o + t.height <= n.height - Gt ? o : Math.max(Gt, e.top - Gt - t.height);
  return { left: r, top: s };
}
function hT({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const s = e.target.itemIds.map((p) => t.find((S) => S.itemId === p)).filter((p) => !!p);
  if (!s.length) return null;
  const a = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const p of a) {
    const S = p === "translated" && !r.translated ? o : null, y = S ? r.source : r[p], m = y ? zS(s, n, p) : null;
    if (y && m) {
      i = { pdf: y, where: m, layout: S };
      break;
    }
  }
  if (!i) return null;
  const l = Math.round(Math.min(uT, dT / Math.max(0.05, i.where.aspect))), c = Math.round(l * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = fT(e.anchor, { width: Math.max(l, 160) + 16, height: c + 16 }, u);
  return /* @__PURE__ */ $("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ $("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: sl(e.target) }),
      /* @__PURE__ */ $("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(cd, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: l }) : /* @__PURE__ */ h(er, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: l, label: sl(e.target) })
  ] });
}
const mT = 250;
function pT(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function gT(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1), a = n === "back" ? { back: s, forward: [...e.forward, t] } : { back: [...e.back, t], forward: s };
  return { to: o, history: a };
}
function yT({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, s] = I(null), [a, i] = I({ back: [], forward: [] }), l = N(a);
  l.current = a;
  const c = N(null), u = N({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = L(() => {
    const { shellEl: p, primaryPane: S } = u.current;
    return rn(p, S);
  }, []);
  D(() => {
    if (!e) return;
    const p = (w) => {
      var g, k;
      return (k = (g = w.target) == null ? void 0 : g.closest) == null ? void 0 : k.call(g, `.${ud}`);
    }, S = () => {
      c.current != null && window.clearTimeout(c.current), c.current = null;
    }, y = (w) => {
      var T;
      const g = p(w);
      if (!g) return;
      const k = u.current.index.get(g.getAttribute(bs) || "");
      if (!k) return;
      const M = ((T = g.closest("[data-reader-pane]")) == null ? void 0 : T.getAttribute("data-reader-pane")) || u.current.primaryPane;
      S(), c.current = window.setTimeout(() => {
        const A = g.getBoundingClientRect();
        s({ target: k, pane: M, anchor: { left: A.left, top: A.top, right: A.right, bottom: A.bottom } });
      }, mT);
    }, m = (w) => {
      const g = p(w);
      !g || g.contains(w.relatedTarget) || (S(), s(null));
    }, b = (w) => {
      var A, P;
      const g = p(w);
      if (!g || w.button !== 0 || w.metaKey || w.ctrlKey || w.shiftKey || `${((A = window.getSelection) == null ? void 0 : A.call(window)) || ""}`.trim()) return;
      const k = u.current.index.get(g.getAttribute(bs) || "");
      if (!k) return;
      w.preventDefault(), w.stopPropagation(), S(), s(null);
      const M = ((P = g.closest("[data-reader-pane]")) == null ? void 0 : P.getAttribute("data-reader-pane")) || u.current.primaryPane, T = d();
      T && i((R) => pT(R, T)), u.current.follow(k, M);
    }, v = () => {
      S(), s(null);
    };
    return e.addEventListener("pointerover", y), e.addEventListener("pointerout", m), e.addEventListener("click", b, !0), e.addEventListener("scroll", v, { passive: !0 }), () => {
      S(), e.removeEventListener("pointerover", y), e.removeEventListener("pointerout", m), e.removeEventListener("click", b, !0), e.removeEventListener("scroll", v);
    };
  }, [e, d]);
  const f = L((p) => {
    const S = d();
    if (!S) return !1;
    const y = gT(l.current, S, p);
    if (!y) return !1;
    const { shellEl: m, primaryPane: b } = u.current;
    return Ft(m, y.to, "auto", b) ? (i(y.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: L(() => s(null), []),
    canGoBack: a.back.length > 0,
    backPage: a.back.length ? a.back[a.back.length - 1].page : null,
    goBack: L(() => f("back"), [f])
  };
}
const bT = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function wT() {
  const e = We(), t = j(() => sT(e.regions), [e.regions]), { jumpToBlock: n } = e, r = L((a, i) => n(a.itemId, i, "引用"), [n]), o = yT({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), s = j(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (a) => lT(a, t) : void 0,
    shortcuts: bT
  }), [t]);
  return at(s), /* @__PURE__ */ $(Ne, { children: [
    o.preview ? /* @__PURE__ */ h(hT, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ $(G, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ h(Zl, { ...Re, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const vT = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: wT }, al = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), dd = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, kT = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function ST(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function Ro([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function ct(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, s = { ...o.items };
  for (const a of n) s[a] = r(s[a] ?? ST(a));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: s } } };
}
function dt(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function il(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function TT(e) {
  return e.role === "reviewer" ? `审校${Ro(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${Ro(e.range)}` : `翻译${Ro(e.range)}`;
}
function ET(e, t) {
  var a, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], s = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const l = s.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let c = {
        ...s,
        pages: { ...s.pages, [r]: { ...l, steps: { ...l.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (c = { ...c, stage: `${dd[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(c.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        c = ct(c, r, u.map((d) => d.id), (d) => dt(d, n, "排好版，落到书页上", "done", { status: "done" })), c = { ...c, counts: { ...c.counts, done: c.counts.done + u.length } };
      }
      return c;
    }
    case "items_skipped": {
      let l = s;
      for (const { item_id: c, reason: u } of t.items)
        l = ct(l, r, [c], (d) => dt(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return l;
    }
    case "batch_sent": {
      const l = s.batches[t.batch_id], c = { role: t.role, section: t.section ?? null, ids: [...(l == null ? void 0 : l.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${c.section ? `（第 ${c.section} 节）` : ""}`;
      return ct({ ...s, batches: { ...s.batches, [t.batch_id]: c }, stage: TT(c) }, r, o, (p) => dt(
        p,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return ct(s, r, o.slice(0, 1), (l) => ({ ...l, status: l.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return ct(s, r, ((a = s.batches[t.batch_id]) == null ? void 0 : a.ids) ?? o, (l) => dt(l, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const l = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, c = ((i = s.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = ct(s, r, t.ok_ids, (f) => dt(f, n, c ? `审校看完 · ${l}` : `译好了 · ${l}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = ct(u, r, d, (f) => dt(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const l = t.route === "keep_origin" || t.route === "dead_letter", c = ct(s, r, o, (u) => dt(u, n, `${kT[t.route]}：${t.reason}`, l ? "kept" : "retry", {
        status: l ? "kept" : "retry",
        note: l ? t.reason : u.note
      }));
      return { ...c, counts: { ...c.counts, retries: c.counts.retries + (l ? 0 : o.length) } };
    }
    case "term_learned": {
      let l = ct(s, r, o.slice(0, 1), (c) => dt(c, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...c.terms, { source: t.source, target: t.target }] }));
      return l = { ...l, counts: { ...l.counts, terms: l.counts.terms + 1 } }, o[0] ? il(l, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : l;
    }
    case "review_change": {
      let l = ct(s, r, o.slice(0, 1), (c) => dt(c, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: c.draft.includes(t.before) ? c.draft.replace(t.before, t.after) : c.draft,
        edits: [...c.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return l = { ...l, counts: { ...l.counts, edits: l.counts.edits + 1 } }, o[0] ? il(l, r, { kind: "edit", itemId: o[0], text: t.reason }) : l;
    }
    case "item_doubt": {
      const l = ct(s, r, o.slice(0, 1), (c) => dt(c, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...l, counts: { ...l.counts, doubts: l.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...s, thinking: t.text };
    default:
      return s;
  }
}
function MT(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function xT(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const RT = dd, PT = 1800;
function IT() {
  let e = al, t = [];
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
      a && t.push(s), e = ET(e, s), o();
    },
    finish() {
      e = MT(e), o();
    },
    reset(s = !0) {
      e = al, s || (t = []), o();
    },
    recorded: () => t
  };
}
function NT(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let s = 0;
  return r.forEach((a, i) => {
    const l = i ? Math.min(Math.max(a.ts - r[i - 1].ts, 0), PT) : 0;
    s += l / t, o.push(setTimeout(() => e.push(a, !1), s));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, s + 200)), () => o.forEach(clearTimeout);
}
function fd(e, t) {
  return Kt(e.subscribe, () => e.get().pages[t]);
}
function AT(e) {
  return Kt(e.subscribe, e.get);
}
function _T({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = j(() => IT(), [r]), s = Kt(o.subscribe, () => o.get().started), [a, i] = I(!0), [l, c] = I(/* @__PURE__ */ new Map()), [u, d] = I(!1), f = N(null), [p, S] = I("");
  D(() => {
    n && S(r);
  }, [n, r]);
  const y = p === r;
  D(() => {
    if (!e || !t || !y) return;
    const b = new AbortController();
    return e.stream(t, { signal: b.signal, onEvent: (v) => o.push(v) }).then(() => {
      b.signal.aborted || o.finish();
    }, () => {
    }), () => b.abort();
  }, [e, t, y, o]), D(() => {
    if (!s || !t) return;
    const b = pc();
    if (!b) return;
    const v = new AbortController();
    return b.fetchLayout(t, { signal: v.signal }).then(
      (w) => c(new Map(w.pages.map((g) => [g.page_idx, g]))),
      () => {
      }
    ), () => v.abort();
  }, [s, t]), D(() => () => {
    var b;
    return (b = f.current) == null ? void 0 : b.call(f);
  }, [o]);
  const m = L((b) => {
    var v;
    (v = f.current) == null || v.call(f), i(!0), d(!0), f.current = NT(o, b, () => d(!1));
  }, [o]);
  return { store: o, started: s, shown: a, setShown: i, layout: l, replaying: u, replay: m };
}
const LT = 58, $T = 96, CT = 720;
function OT(e) {
  const [t, n] = I(null);
  return Ie(() => {
    if (!e) return;
    const r = () => {
      const s = e.getBoundingClientRect(), a = s.width <= CT ? $T : LT;
      n({ top: s.top + a, left: s.left + s.width / 2, maxWidth: Math.min(720, s.width - 24) });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function DT({ trace: e, shellEl: t, total: n }) {
  const r = AT(e.store), o = OT(t), [s, a] = I(0);
  if (D(() => {
    r.counts.terms && a((p) => p + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const p of Object.values(r.pages))
    for (const S of Object.values(p.items)) (S.status === "done" || S.status === "skipped" || S.status === "kept") && (i += 1);
  const l = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: c, edits: u, doubts: d, retries: f } = r.counts;
  return mn(
    /* @__PURE__ */ $(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: o,
        children: [
          /* @__PURE__ */ $("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ h("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ h("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ h("span", { style: { width: `${l}%` } }) }),
            /* @__PURE__ */ $("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              c
            ] }, `terms-${s}`),
            /* @__PURE__ */ $("span", { className: "reader-trace-count", "data-kind": "edit", title: "审校改了几处", children: [
              "改 ",
              u
            ] }),
            d ? /* @__PURE__ */ $("span", { className: "reader-trace-count", "data-kind": "doubt", title: "拿不准的段", children: [
              "拿不准 ",
              d
            ] }) : null,
            f ? /* @__PURE__ */ $("span", { className: "reader-trace-count", "data-kind": "retry", title: "重交了几次", children: [
              "重交 ",
              f
            ] }) : null,
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ $(Ne, { children: [
              /* @__PURE__ */ $(G, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ h(qf, { ...Ur, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ h(G, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ h(G, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ h(Tt, { ...Re, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ h("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const BT = 45, FT = 0.9;
function zT() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function HT(e, t = !0) {
  const n = [...e], r = !t || zT() || typeof requestAnimationFrame != "function", [o, s] = I(r ? n.length : 0), a = N(e), i = N(o);
  return D(() => {
    e.startsWith([...a.current].slice(0, i.current).join("")) || (i.current = 0), a.current = e;
    const l = [...e].length;
    if (r) {
      i.current = l, s(l);
      return;
    }
    let c = 0, u = performance.now();
    const d = (f) => {
      const p = (f - u) / 1e3;
      u = f;
      const S = l - i.current, y = Math.max(BT, S / FT);
      i.current = Math.min(l, i.current + Math.max(1, Math.round(y * p))), s(i.current), i.current < l && (c = requestAnimationFrame(d));
    };
    return i.current < l ? c = requestAnimationFrame(d) : s(l), () => cancelAnimationFrame(c);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const ll = {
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
function UT(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function jT({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = HT(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const s = e.draft.indexOf(n.after);
    return /* @__PURE__ */ $("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, s),
      /* @__PURE__ */ h("del", { children: n.before }),
      /* @__PURE__ */ h("ins", { children: n.after }),
      e.draft.slice(s + n.after.length),
      /* @__PURE__ */ h("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ $("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ h("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function WT({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ $("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ $("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ h("span", { children: "这一段的经历" }),
      /* @__PURE__ */ h(G, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ h(Tt, { ...Re, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("ol", { className: "reader-trace-timeline", children: e.history.map((o, s) => /* @__PURE__ */ $("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ h("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ h("span", { children: o.text })
    ] }, s)) })
  ] });
}
function qT({ store: e, pageIdx: t }) {
  const n = fd(e, t);
  if (!n) return null;
  const { done: r, active: o } = xT(n), s = ["ocr", "translate", "review", "render"], a = r === 4 ? "这一页翻完了" : o ? `这一页正在${RT[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ $("div", { className: "reader-trace-ring", title: a, "aria-label": a, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: s.map((i, l) => {
      const c = n.steps[i], u = (l * 90 + 6 - 90) * (Math.PI / 180), d = (l * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": c ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function KT({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [s, a, i, l] = e.bbox, c = (t == null ? void 0 : t.status) ?? "queued", u = { left: s * n, top: a * n, width: (i - s) * n, height: (l - a) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ $("div", { className: "reader-trace-block", "data-state": c, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && UT(t) ? /* @__PURE__ */ h(jT, { item: t, fontPx: d }) : null,
    t && c !== "queued" ? /* @__PURE__ */ h(G, { className: "reader-trace-tag", "data-state": c, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: c === "skipped" && t.note ? `${ll.skipped} · ${t.note}` : ll[c] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(WT, { item: t, onClose: () => o(null) }) : null
  ] });
}
function XT({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, s = fd(e, o), [a, i] = I(null), l = N(e.get().fxSeq);
  if (D(() => {
    if (!a) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [a]), !t) return null;
  const c = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ $("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(KT, { block: d, item: s == null ? void 0 : s.items[d.item_id], scale: c, open: a === d.item_id, onOpen: i }, d.item_id)),
    ((s == null ? void 0 : s.fx) ?? []).filter((d) => d.id > l.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * c, top: f.bbox[1] * c }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(qT, { store: e, pageIdx: o })
  ] });
}
function VT() {
  const e = We(), t = j(() => {
    try {
      return et().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = _T({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: s, setShown: a, layout: i } = n, l = j(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), c = j(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: s ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: Kf,
      place: "bottom",
      pressed: s,
      onClick: () => a((u) => !u)
    }],
    pageLayer: s ? ({ page: u, width: d, pane: f, active: p }) => f === "source" && p ? /* @__PURE__ */ h(XT, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, s, a, r, i]);
  return at(c), o && s ? /* @__PURE__ */ h(DT, { trace: n, shellEl: e.shellEl, total: l }) : null;
}
const YT = { id: "translation-trace", title: "翻译过程", Component: VT }, no = [G0, ek, Jv, o0, vT, BS, I0, Hv, Rk, ZS, YT, O0, yS];
function aa(e = no) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: s, needsJob: a }) => ({ id: n, label: r, short: o, Icon: s, needsJob: a })));
}
function JT(e, t = no) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function GT(e) {
  const t = tt(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(Ne, { children: (e.tabs ?? aa()).map(({ id: a, label: i, Icon: l, needsJob: c }) => {
    const u = n === a, d = c && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ h(
      Ot,
      {
        name: e.named ? i : void 0,
        note: d ? "需打开任务阅读" : void 0,
        className: "reader-panel-toggle",
        "aria-label": f,
        "aria-pressed": u,
        title: d ? `${i} 需打开任务阅读` : i,
        disabled: d,
        onClick: () => u ? s() : o(a),
        children: /* @__PURE__ */ h(l, { className: "reader-close-home-icon", ...ke, "aria-hidden": !0 })
      },
      a
    );
  }) });
}
function ZT(e) {
  const t = tt(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, s = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = aa().map(({ id: l, label: c, short: u, Icon: d, needsJob: f }) => ({
    key: l,
    label: c,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === l,
    badge: r == null ? void 0 : r[l],
    onClick: () => s(l)
  }));
  return n ? /* @__PURE__ */ $("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: l, label: c, Icon: u, disabled: d, selected: f, badge: p, onClick: S }) => /* @__PURE__ */ $(
      "button",
      {
        type: "button",
        role: "tab",
        "aria-selected": f,
        className: `reader-assistant-dock-tab${f ? " is-active" : ""}`,
        title: d ? `${c} 需打开任务阅读` : c,
        disabled: d,
        onClick: S,
        children: [
          /* @__PURE__ */ h(u, { ...Re, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { className: "reader-assistant-dock-tab-label", children: c }),
          p ? /* @__PURE__ */ h("span", { className: "reader-assistant-dock-badge", children: p }) : null
        ]
      },
      l
    )) }),
    /* @__PURE__ */ h(
      "button",
      {
        type: "button",
        className: "reader-assistant-dock-close",
        "aria-label": "关闭阅读辅助面板",
        title: "关闭辅助面板",
        onClick: a,
        children: /* @__PURE__ */ h(Tt, { ...ke, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function QT(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function eE(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function tE(e) {
  return e / 100 * window.innerHeight;
}
function nE(e) {
  return e / 100 * window.innerWidth;
}
function rE(e) {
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
  const [o, s] = rE(n);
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
      r = eE(t, o);
      break;
    }
    case "em": {
      r = QT(t, o);
      break;
    }
    case "vh": {
      r = tE(o);
      break;
    }
    case "vw": {
      r = nE(o);
      break;
    }
  }
  return r;
}
function Qe(e) {
  return parseFloat(e.toFixed(3));
}
function un({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function vs(e) {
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
    const { element: o, panelConstraints: s } = r;
    let a = 0;
    if (s.collapsedSize !== void 0) {
      const u = An({
        groupSize: n,
        panelElement: o,
        styleProp: s.collapsedSize
      });
      a = Qe(u / n * 100);
    }
    let i;
    if (s.defaultSize !== void 0) {
      const u = An({
        groupSize: n,
        panelElement: o,
        styleProp: s.defaultSize
      });
      i = Qe(u / n * 100);
    }
    let l = 0;
    if (s.minSize !== void 0) {
      const u = An({
        groupSize: n,
        panelElement: o,
        styleProp: s.minSize
      });
      l = Qe(u / n * 100);
    }
    let c = 100;
    if (s.maxSize !== void 0) {
      const u = An({
        groupSize: n,
        panelElement: o,
        styleProp: s.maxSize
      });
      c = Qe(u / n * 100);
    }
    return {
      groupResizeBehavior: s.groupResizeBehavior,
      collapsedSize: a,
      collapsible: s.collapsible === !0,
      defaultSize: i,
      disabled: s.disabled,
      minSize: l,
      maxSize: c,
      panelId: r.id
    };
  });
}
function De(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function ks(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? oE : sE
  );
}
function oE(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function sE(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function hd(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function md(e, t) {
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
function aE({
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
    const { x: i, y: l } = md(r, a), c = e === "horizontal" ? i : l;
    c < s && (s = c, o = a);
  }
  return De(o, "No rect found"), o;
}
let pr;
function iE() {
  return pr === void 0 && (typeof matchMedia == "function" ? pr = !!matchMedia("(pointer:coarse)").matches : pr = !1), pr;
}
function pd(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, s = ks(
    n,
    Array.from(t.children).filter(hd).map((S) => ({ element: S }))
  ).map(({ element: S }) => S), a = [];
  let i = !1, l = !1, c = -1, u = -1, d = 0, f, p = [];
  {
    let S = -1;
    for (const y of s)
      y.hasAttribute("data-panel") && (S++, y.hasAttribute("data-disabled") || (d++, c === -1 && (c = S), u = S));
  }
  if (d > 1) {
    let S = -1;
    for (const y of s)
      if (y.hasAttribute("data-panel")) {
        S++;
        const m = r.find(
          (b) => b.element === y
        );
        if (m) {
          if (f) {
            const b = f.element.getBoundingClientRect(), v = y.getBoundingClientRect();
            let w;
            if (l) {
              const g = n === "horizontal" ? new DOMRect(
                b.right,
                b.top,
                0,
                b.height
              ) : new DOMRect(
                b.left,
                b.bottom,
                b.width,
                0
              ), k = n === "horizontal" ? new DOMRect(v.left, v.top, 0, v.height) : new DOMRect(v.left, v.top, v.width, 0);
              switch (p.length) {
                case 0: {
                  w = [
                    g,
                    k
                  ];
                  break;
                }
                case 1: {
                  const M = p[0], T = aE({
                    orientation: n,
                    rects: [b, v],
                    targetRect: M.element.getBoundingClientRect()
                  });
                  w = [
                    M,
                    T === b ? k : g
                  ];
                  break;
                }
                default: {
                  w = p;
                  break;
                }
              }
            } else
              p.length ? w = p : w = [
                n === "horizontal" ? new DOMRect(
                  b.right,
                  v.top,
                  v.left - b.right,
                  v.height
                ) : new DOMRect(
                  v.left,
                  b.bottom,
                  v.width,
                  v.top - b.bottom
                )
              ];
            for (const g of w) {
              let k = "width" in g ? g : g.element.getBoundingClientRect();
              const M = iE() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (k.width < M) {
                const A = M - k.width;
                k = new DOMRect(
                  k.x - A / 2,
                  k.y,
                  k.width + A,
                  k.height
                );
              }
              if (k.height < M) {
                const A = M - k.height;
                k = new DOMRect(
                  k.x,
                  k.y - A / 2,
                  k.width,
                  k.height + A
                );
              }
              const T = S <= c || S > u;
              !i && !T && a.push({
                group: e,
                groupSize: un({ group: e }),
                panels: [f, m],
                separator: "width" in g ? void 0 : g,
                rect: k
              }), i = !1;
            }
          }
          l = !1, f = m, p = [];
        }
      } else if (y.hasAttribute("data-separator")) {
        y.ariaDisabled !== null && (i = !0);
        const m = o.find(
          (b) => b.element === y
        );
        m ? p.push(m) : (f = void 0, p = []);
      } else
        l = !0;
  }
  return a;
}
var xt;
class gd {
  constructor() {
    Aa(this, xt, {});
  }
  addListener(t, n) {
    const r = yn(this, xt)[t];
    return r === void 0 ? yn(this, xt)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = yn(this, xt)[t];
    if (r !== void 0)
      if (r.length === 1)
        r[0].call(null, n);
      else {
        let o = !1, s = null;
        const a = Array.from(r);
        for (let i = 0; i < a.length; i++) {
          const l = a[i];
          try {
            l.call(null, n);
          } catch (c) {
            s === null && (o = !0, s = c);
          }
        }
        if (o)
          throw s;
      }
  }
  removeAllListeners() {
    _a(this, xt, {});
  }
  removeListener(t, n) {
    const r = yn(this, xt)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
xt = new WeakMap();
let on = {
  cursorFlags: 0,
  state: "inactive"
};
const ia = new gd();
function Ut() {
  return on;
}
function lE(e) {
  return ia.addListener("change", e);
}
function cE(e) {
  const t = on, n = { ...on };
  n.cursorFlags = e, on = n, ia.emit("change", {
    prev: t,
    next: n
  });
}
function sn(e) {
  const t = on;
  on = e, ia.emit("change", {
    prev: t,
    next: e
  });
}
const uE = (e) => e, Po = () => {
}, yd = 1, bd = 2, wd = 4, vd = 8, cl = 3, ul = 12;
let gr;
function dl() {
  return gr === void 0 && (gr = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (gr = !0)), gr;
}
function dE({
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
        if (e && dl()) {
          const s = (e & yd) !== 0, a = (e & bd) !== 0, i = (e & wd) !== 0, l = (e & vd) !== 0;
          if (s)
            return i ? "se-resize" : l ? "ne-resize" : "e-resize";
          if (a)
            return i ? "sw-resize" : l ? "nw-resize" : "w-resize";
          if (i)
            return "s-resize";
          if (l)
            return "n-resize";
        }
        break;
      }
    }
    return dl() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const fl = /* @__PURE__ */ new WeakMap();
function la(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = fl.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = Ut();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = dE({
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
  fl.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let ht = /* @__PURE__ */ new Map();
const kd = new gd();
function fE(e) {
  ht = new Map(ht), ht.delete(e);
}
function hl(e, t) {
  for (const [n] of ht)
    if (n.id === e)
      return n;
}
function At(e, t) {
  for (const [n, r] of ht)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function Vt() {
  return ht;
}
function ca(e, t) {
  return kd.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function St(e, t, n) {
  const r = ht.get(e);
  ht = new Map(ht), ht.set(e, t), kd.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function Sd(e) {
  const t = Ut();
  let n = !1;
  switch (t.state) {
    case "active":
      sn({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (la(e), n = !0, t.hitRegions.forEach((r) => {
        const o = At(r.group.id, !0);
        St(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function ml(e) {
  e.defaultPrevented || Sd(e.currentTarget);
}
function hE(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const s of t) {
    const a = md(n, s.rect);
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
function mE(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function pE(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: yl(e),
    b: yl(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  De(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: gl(pl(n.a)),
    b: gl(pl(n.b))
  };
  if (o.a === o.b) {
    const s = r.childNodes, a = {
      a: n.a.at(-1),
      b: n.b.at(-1)
    };
    let i = s.length;
    for (; i--; ) {
      const l = s[i];
      if (l === a.a) return 1;
      if (l === a.b) return -1;
    }
  }
  return Math.sign(o.a - o.b);
}
const gE = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function yE(e) {
  const t = getComputedStyle(Td(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function bE(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || yE(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || gE.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function pl(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (De(n, "Missing node"), bE(n)) return n;
  }
  return null;
}
function gl(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function yl(e) {
  const t = [];
  for (; e; )
    t.push(e), e = Td(e);
  return t;
}
function Td(e) {
  const { parentNode: t } = e;
  return mE(t) ? t.host : t;
}
function wE(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function vE({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!hd(n) || n.contains(e) || e.contains(n))
    return !0;
  if (pE(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (wE(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function ua(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const s = pd(o), a = hE(o.orientation, s, {
      x: e.clientX,
      y: e.clientY
    });
    a && a.distance.x <= 0 && a.distance.y <= 0 && vE({
      groupElement: o.element,
      hitRegion: a.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(a.hitRegion);
  }), n;
}
function kE(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function Ve(e, t, n = 0) {
  return Math.abs(Qe(e) - Qe(t)) <= n;
}
function ft(e, t) {
  return Ve(e, t) ? 0 : e > t ? 1 : -1;
}
function nn({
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
    minSize: l = 0
  } = t;
  if (a && !e)
    return n;
  if (ft(r, l) < 0)
    if (s) {
      const c = (o + l) / 2;
      ft(r, c) < 0 ? r = o : r = l;
    } else
      r = l;
  return r = Math.min(i, r), r = Qe(r), r;
}
function jn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: s
}) {
  if (Ve(e, 0))
    return t;
  const a = s === "imperative-api", i = Object.values(t), l = Object.values(o), c = [...i], [u, d] = r;
  De(u != null, "Invalid first pivot index"), De(d != null, "Invalid second pivot index");
  let f = 0;
  switch (s) {
    case "keyboard": {
      {
        const y = e < 0 ? d : u, m = n[y];
        De(
          m,
          `Panel constraints not found for index ${y}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: v,
          minSize: w = 0
        } = m;
        if (v) {
          const g = i[y];
          if (De(
            g != null,
            `Previous layout not found for panel index ${y}`
          ), Ve(g, b)) {
            const k = w - g;
            ft(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      {
        const y = e < 0 ? u : d, m = n[y];
        De(
          m,
          `No panel constraints found for index ${y}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: v,
          minSize: w = 0
        } = m;
        if (v) {
          const g = i[y];
          if (De(
            g != null,
            `Previous layout not found for panel index ${y}`
          ), Ve(g, w)) {
            const k = g - b;
            ft(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      break;
    }
    default: {
      const y = e < 0 ? d : u, m = n[y];
      De(
        m,
        `Panel constraints not found for index ${y}`
      );
      const b = i[y], { collapsible: v, collapsedSize: w, minSize: g } = m;
      if (v && ft(b, g) < 0)
        if (e > 0) {
          const k = g - w, M = k / 2, T = b + e;
          ft(T, g) < 0 && (e = ft(e, M) <= 0 ? 0 : k);
        } else {
          const k = g - w, M = 100 - k / 2, T = b - e;
          ft(T, g) < 0 && (e = ft(100 + e, M) > 0 ? 0 : -k);
        }
      break;
    }
  }
  {
    const y = e < 0 ? 1 : -1;
    let m = e < 0 ? d : u, b = 0;
    for (; ; ) {
      const w = i[m];
      De(
        w != null,
        `Previous layout not found for panel index ${m}`
      );
      const g = nn({
        overrideDisabledPanels: a,
        panelConstraints: n[m],
        prevSize: w,
        size: 100
      }) - w;
      if (b += g, m += y, m < 0 || m >= n.length)
        break;
    }
    const v = Math.min(Math.abs(e), Math.abs(b));
    e = e < 0 ? 0 - v : v;
  }
  {
    let y = e < 0 ? u : d;
    for (; y >= 0 && y < n.length; ) {
      const m = Math.abs(e) - Math.abs(f), b = i[y];
      De(
        b != null,
        `Previous layout not found for panel index ${y}`
      );
      const v = b - m, w = nn({
        overrideDisabledPanels: a,
        panelConstraints: n[y],
        prevSize: b,
        size: v
      });
      if (!Ve(b, w) && (f += b - w, c[y] = w, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? y-- : y++;
    }
  }
  if (kE(l, c))
    return o;
  {
    const y = e < 0 ? d : u, m = i[y];
    De(
      m != null,
      `Previous layout not found for panel index ${y}`
    );
    const b = m + f, v = nn({
      overrideDisabledPanels: a,
      panelConstraints: n[y],
      prevSize: m,
      size: b
    });
    if (c[y] = v, !Ve(v, b)) {
      let w = b - v, g = e < 0 ? d : u;
      for (; g >= 0 && g < n.length; ) {
        const k = c[g];
        De(
          k != null,
          `Previous layout not found for panel index ${g}`
        );
        const M = k + w, T = nn({
          overrideDisabledPanels: a,
          panelConstraints: n[g],
          prevSize: k,
          size: M
        });
        if (Ve(k, T) || (w -= T - k, c[g] = T), Ve(w, 0))
          break;
        e > 0 ? g-- : g++;
      }
    }
  }
  const p = Object.values(c).reduce(
    (y, m) => m + y,
    0
  );
  if (!Ve(p, 100, 0.1))
    return o;
  const S = Object.keys(o);
  return c.reduce((y, m, b) => (y[S[b]] = m, y), {});
}
function jt(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || ft(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function Wt({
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
  if (!Ve(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      De(l != null, `No layout data found for index ${i}`);
      const c = 100 / o * l;
      r[i] = c;
    }
  let s = 0;
  for (let i = 0; i < t.length; i++) {
    const l = n[i];
    De(l != null, `No layout data found for index ${i}`);
    const c = r[i];
    De(c != null, `No layout data found for index ${i}`);
    const u = nn({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: l,
      size: c
    });
    c != u && (s += c - u, r[i] = u);
  }
  if (!Ve(s, 0))
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      De(l != null, `No layout data found for index ${i}`);
      const c = l + s, u = nn({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: l,
        size: c
      });
      if (l !== u && (s -= u - l, r[i] = u, Ve(s, 0)))
        break;
    }
  const a = Object.keys(e);
  return r.reduce((i, l, c) => (i[a[c]] = l, i), {});
}
function Ed({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const l = Vt();
    for (const [
      c,
      {
        defaultLayoutDeferred: u,
        derivedPanelConstraints: d,
        layout: f,
        groupSize: p,
        separatorToPanels: S
      }
    ] of l)
      if (c.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: c,
          groupSize: p,
          layout: f,
          separatorToPanels: S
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
  }, s = () => {
    const l = n().layout[t];
    if (l !== void 0)
      return l;
    throw Error(`Layout not found for Panel ${t}`);
  }, a = ({
    nextSize: l,
    panels: c,
    prevLayout: u,
    derivedPanelConstraints: d
  }) => {
    const f = s(), p = c.findIndex((m) => m.id === t), S = p === 0, y = p === c.length - 1;
    if (y && l < f && (S || c.slice(0, p).every((m, b) => {
      const v = d[b];
      return (v == null ? void 0 : v.collapsible) && Ve(v.collapsedSize, u[v.panelId]);
    }))) {
      const m = c.slice(0, p).reduce((b, v) => b + u[v.id], 0);
      return {
        ...u,
        [t]: Qe(100 - m)
      };
    }
    return jn({
      delta: y ? f - l : l - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: y ? [p - 1, p] : [p, p + 1],
      prevLayout: u,
      trigger: "imperative-api"
    });
  }, i = (l) => {
    const c = s();
    if (l === c)
      return;
    const {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      group: f,
      groupSize: p,
      layout: S,
      separatorToPanels: y
    } = n(), m = a({
      nextSize: l,
      panels: f.panels,
      prevLayout: S,
      derivedPanelConstraints: d
    }), b = Wt({
      layout: m,
      panelConstraints: d
    });
    jt(S, b) || St(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: p,
      layout: b,
      separatorToPanels: y
    });
  };
  return {
    collapse: () => {
      const { collapsible: l, collapsedSize: c } = r(), { mutableValues: u } = o(), d = s();
      l && d !== c && (u.expandToSize = d, i(c));
    },
    expand: () => {
      const { collapsible: l, collapsedSize: c, minSize: u } = r(), { mutableValues: d } = o(), f = s();
      if (l && f === c) {
        let p = d.expandToSize ?? u;
        p === 0 && (p = 1), i(p);
      }
    },
    getSize: () => {
      const { group: l } = n(), c = s(), { element: u } = o(), d = l.orientation === "horizontal" ? u.offsetWidth : u.offsetHeight;
      return {
        asPercentage: c,
        inPixels: d
      };
    },
    isCollapsed: () => {
      const { collapsible: l, collapsedSize: c } = r(), u = s();
      return l && Ve(c, u);
    },
    resize: (l) => {
      const { group: c } = n(), { element: u } = o(), d = un({ group: c }), f = An({
        groupSize: d,
        panelElement: u,
        styleProp: l
      }), p = Qe(f / d * 100);
      i(p);
    }
  };
}
function bl(e) {
  if (e.defaultPrevented)
    return;
  const t = Vt();
  ua(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, s = Ed({
          groupId: n.group.id,
          panelId: r.id
        });
        s && o !== void 0 && (s.resize(o), e.preventDefault());
      }
    }
  });
}
function Er(e) {
  const t = Vt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function Md({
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
        group: s,
        groupSize: a,
        layout: i,
        separatorToPanels: l
      } = t(), c = Wt({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (jt(i, c) || St(s, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: a,
        layout: c,
        separatorToPanels: l
      }), c);
    }
  };
}
function $t(e, t) {
  const n = Er(e), r = At(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  De(o, "Matching separator not found");
  const s = r.separatorToPanels.get(o);
  De(s, "Matching panels not found");
  const a = s.map((u) => n.panels.indexOf(u)), i = Md({ groupId: n.id }).getLayout(), l = jn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: a,
    prevLayout: i,
    trigger: "keyboard"
  }), c = Wt({
    layout: l,
    panelConstraints: r.derivedPanelConstraints
  });
  jt(i, c) || St(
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
function wl(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = Er(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && $t(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && $t(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && $t(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && $t(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), $t(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = Er(t), o = At(r.id, !0), { derivedPanelConstraints: s, layout: a, separatorToPanels: i } = o, l = r.separators.find(
          (f) => f.element === t
        );
        De(l, "Matching separator not found");
        const c = i.get(l);
        De(c, "Matching panels not found");
        const u = c[0], d = s.find(
          (f) => f.panelId === u.id
        );
        if (De(d, "Panel metadata not found"), d.collapsible) {
          const f = a[u.id], p = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          $t(t, p - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = Er(t).separators.map(
          (a) => a.element
        ), o = Array.from(r).findIndex(
          (a) => a === e.currentTarget
        );
        De(o !== null, "Index not found");
        const s = e.shiftKey ? o > 0 ? o - 1 : r.length - 1 : o + 1 < r.length ? o + 1 : 0;
        r[s].focus({
          preventScroll: !0
        });
        break;
      }
      case "Home": {
        e.preventDefault(), $t(t, -100);
        break;
      }
    }
}
function vl(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Vt(), n = ua(e, t), r = /* @__PURE__ */ new Map();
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
function xd({
  document: e,
  event: t,
  hitRegions: n,
  initialLayoutMap: r,
  mountedGroups: o,
  pointerDownAtPoint: s,
  prevCursorFlags: a
}) {
  let i = 0;
  n.forEach((c) => {
    const { group: u, groupSize: d } = c, { orientation: f, panels: p } = u, { disableCursor: S } = u.mutableState;
    let y = 0;
    s ? f === "horizontal" ? y = (t.clientX - s.x) / d * 100 : y = (t.clientY - s.y) / d * 100 : f === "horizontal" ? y = t.clientX < 0 ? -100 : 100 : y = t.clientY < 0 ? -100 : 100;
    const m = r.get(u), b = o.get(u);
    if (!m || !b)
      return;
    const {
      defaultLayoutDeferred: v,
      derivedPanelConstraints: w,
      groupSize: g,
      layout: k,
      separatorToPanels: M
    } = b;
    if (w && k && M) {
      const T = jn({
        delta: y,
        initialLayout: m,
        panelConstraints: w,
        pivotIndices: c.panels.map((A) => p.indexOf(A)),
        prevLayout: k,
        trigger: "mouse-or-touch"
      });
      if (jt(T, k)) {
        if (y !== 0 && !S)
          switch (f) {
            case "horizontal": {
              i |= y < 0 ? yd : bd;
              break;
            }
            case "vertical": {
              i |= y < 0 ? wd : vd;
              break;
            }
          }
      } else
        St(c.group, {
          defaultLayoutDeferred: v,
          derivedPanelConstraints: w,
          groupSize: g,
          layout: T,
          separatorToPanels: M
        });
    }
  });
  let l = 0;
  t.movementX === 0 ? l |= a & cl : l |= i & cl, t.movementY === 0 ? l |= a & ul : l |= i & ul, cE(l), la(e);
}
function kl(e) {
  const t = Vt(), n = Ut();
  switch (n.state) {
    case "active":
      xd({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Sl(e) {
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
        }), t.hitRegions.forEach((s) => {
          const a = At(s.group.id, !0);
          St(s.group, a, {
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
      xd({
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
      const s = ua(e, n);
      s.length === 0 ? t.state !== "inactive" && sn({
        cursorFlags: 0,
        state: "inactive"
      }) : sn({
        cursorFlags: 0,
        hitRegions: s,
        state: "hover"
      }), la(e.currentTarget);
      break;
    }
  }
}
function Tl(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (Ut().state) {
      case "hover":
        sn({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function El(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || Sd(e.currentTarget) && e.preventDefault();
}
function Ml(e) {
  let t = 0, n = 0;
  const r = {};
  for (const s of e)
    if (s.defaultSize !== void 0) {
      t++;
      const a = Qe(s.defaultSize);
      n += a, r[s.panelId] = a;
    } else
      r[s.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const s = Qe((100 - n) / o);
    for (const a of e)
      a.defaultSize === void 0 && (r[a.panelId] = s);
  }
  return r;
}
function SE(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((l) => l.element === t);
  if (!r || !r.onResize)
    return;
  const o = un({ group: e }), s = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, a = r.mutableValues.prevSize, i = {
    asPercentage: Qe(s / o * 100),
    inPixels: s
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, a);
}
function TE(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function EE({
  group: e,
  nextGroupSize: t,
  prevGroupSize: n,
  prevLayout: r
}) {
  if (n <= 0 || t <= 0 || n === t)
    return r;
  let o = 0, s = 0, a = !1;
  const i = /* @__PURE__ */ new Map(), l = [];
  for (const d of e.panels) {
    const f = r[d.id] ?? 0;
    switch (d.panelConstraints.groupResizeBehavior) {
      case "preserve-pixel-size": {
        a = !0;
        const p = f / 100 * n, S = Qe(
          p / t * 100
        );
        i.set(d.id, S), o += S;
        break;
      }
      case "preserve-relative-size":
      default: {
        l.push(d.id), s += f;
        break;
      }
    }
  }
  if (!a || l.length === 0)
    return r;
  const c = 100 - o, u = { ...r };
  if (i.forEach((d, f) => {
    u[f] = d;
  }), s > 0)
    for (const d of l) {
      const f = r[d] ?? 0;
      u[d] = Qe(
        f / s * c
      );
    }
  else {
    const d = Qe(
      c / l.length
    );
    for (const f of l)
      u[f] = d;
  }
  return u;
}
function ME(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Zt = /* @__PURE__ */ new Map();
function xE(e) {
  let t = !0;
  De(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = new n((S) => {
    for (const y of S) {
      const { borderBoxSize: m, target: b } = y;
      if (b === e.element) {
        if (t) {
          const v = un({ group: e });
          if (v === 0)
            return;
          const w = At(e.id);
          if (!w)
            return;
          const g = vs(e), k = w.defaultLayoutDeferred ? Ml(g) : w.layout, M = EE({
            group: e,
            nextGroupSize: v,
            prevGroupSize: w.groupSize,
            prevLayout: k
          }), T = Wt({
            layout: M,
            panelConstraints: g
          });
          if (!w.defaultLayoutDeferred && jt(w.layout, T) && TE(
            w.derivedPanelConstraints,
            g
          ) && w.groupSize === v)
            return;
          St(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: g,
            groupSize: v,
            layout: T,
            separatorToPanels: w.separatorToPanels
          });
        }
      } else
        SE(e, b, m);
    }
  });
  s.observe(e.element), e.panels.forEach((S) => {
    De(
      !r.has(S.id),
      `Panel ids must be unique; id "${S.id}" was used more than once`
    ), r.add(S.id), S.onResize && s.observe(S.element);
  });
  const a = un({ group: e }), i = vs(e), l = e.panels.map(({ id: S }) => S).join(",");
  let c = e.mutableState.defaultLayout;
  c && (ME(e.panels, c) || (c = void 0));
  const u = e.mutableState.layouts[l] ?? c ?? Ml(i), d = Wt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Zt.set(
    f,
    (Zt.get(f) ?? 0) + 1
  );
  const p = /* @__PURE__ */ new Map();
  return pd(e).forEach((S) => {
    S.separator && p.set(S.separator, S.panels);
  }), St(e, {
    defaultLayoutDeferred: a === 0,
    derivedPanelConstraints: i,
    groupSize: a,
    layout: d,
    separatorToPanels: p
  }), e.separators.forEach((S) => {
    De(
      !o.has(S.id),
      `Separator ids must be unique; id "${S.id}" was used more than once`
    ), o.add(S.id), S.element.addEventListener("keydown", wl);
  }), Zt.get(f) === 1 && (f.addEventListener("contextmenu", ml, !0), f.addEventListener("dblclick", bl, !0), f.addEventListener("pointerdown", vl, !0), f.addEventListener("pointerleave", kl), f.addEventListener("pointermove", Sl), f.addEventListener("pointerout", Tl), f.addEventListener("pointerup", El, !0)), function() {
    t = !1, Zt.set(
      f,
      Math.max(0, (Zt.get(f) ?? 0) - 1)
    ), fE(e), e.separators.forEach((S) => {
      S.element.removeEventListener("keydown", wl);
    }), Zt.get(f) || (f.removeEventListener(
      "contextmenu",
      ml,
      !0
    ), f.removeEventListener(
      "dblclick",
      bl,
      !0
    ), f.removeEventListener(
      "pointerdown",
      vl,
      !0
    ), f.removeEventListener("pointerleave", kl), f.removeEventListener("pointermove", Sl), f.removeEventListener("pointerout", Tl), f.removeEventListener("pointerup", El, !0)), s.disconnect();
  };
}
function RE() {
  const [e, t] = I({}), n = L(() => t({}), []);
  return [e, n];
}
function da(e) {
  const t = Yl();
  return `${e ?? t}`;
}
const Yt = typeof window < "u" ? Ie : D;
function Cn(e) {
  const t = N(e);
  return Yt(() => {
    t.current = e;
  }, [e]), L(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function fa(...e) {
  return Cn((t) => {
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
function ha(e) {
  const t = N({ ...e });
  return Yt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const Rd = qt(null);
function PE(e, t) {
  const n = N({
    getLayout: () => ({}),
    setLayout: uE
  });
  Rs(t, () => n.current, []), Yt(() => {
    Object.assign(
      n.current,
      Md({ groupId: e })
    );
  });
}
function Pd({
  children: e,
  className: t,
  defaultLayout: n,
  disableCursor: r,
  disabled: o,
  elementRef: s,
  groupRef: a,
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
  const S = N({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), y = Cn((E) => {
    jt(S.current.onLayoutChange, E) || (S.current.onLayoutChange = E, l == null || l(E));
  }), m = Cn(
    (E, x) => {
      jt(S.current.onLayoutChanged, E) || (S.current.onLayoutChanged = E, c == null || c(E, { isUserInteraction: x }));
    }
  ), b = da(i), v = N(null), [w, g] = RE(), k = N({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), M = fa(v, s);
  PE(b, a);
  const T = Cn(
    (E, x) => {
      const _ = Ut(), O = hl(E), C = At(E);
      if (C) {
        let H = !1;
        switch (_.state) {
          case "active": {
            H = _.hitRegions.some(
              (q) => q.group === O
            );
            break;
          }
        }
        return {
          flexGrow: C.layout[x] ?? 1,
          pointerEvents: H ? "none" : void 0
        };
      }
      if (n != null && n[x])
        return {
          flexGrow: n == null ? void 0 : n[x]
        };
    }
  ), A = ha({
    defaultLayout: n,
    disableCursor: r
  }), P = j(
    () => ({
      get disableCursor() {
        return !!A.disableCursor;
      },
      getPanelStyles: T,
      id: b,
      orientation: u,
      registerPanel: (E) => {
        const x = k.current;
        return x.panels = ks(u, [
          ...x.panels,
          E
        ]), g(), () => {
          x.panels = x.panels.filter(
            (_) => _ !== E
          ), g();
        };
      },
      registerSeparator: (E) => {
        const x = k.current;
        return x.separators = ks(u, [
          ...x.separators,
          E
        ]), g(), () => {
          x.separators = x.separators.filter(
            (_) => _ !== E
          ), g();
        };
      },
      updatePanelProps: (E, { disabled: x }) => {
        const _ = k.current.panels.find(
          (H) => H.id === E
        );
        _ && (_.panelConstraints.disabled = x);
        const O = hl(b), C = At(b);
        O && C && St(O, {
          ...C,
          derivedPanelConstraints: vs(O)
        });
      },
      updateSeparatorProps: (E, {
        disabled: x,
        disableDoubleClick: _
      }) => {
        const O = k.current.separators.find(
          (C) => C.id === E
        );
        O && (O.disabled = x, O.disableDoubleClick = _);
      }
    }),
    [T, b, g, u, A]
  ), R = N(null);
  return Yt(() => {
    const E = v.current;
    if (E === null)
      return;
    const x = k.current;
    let _;
    if (A.defaultLayout !== void 0 && Object.keys(A.defaultLayout).length === x.panels.length) {
      _ = {};
      for (const ee of x.panels) {
        const Z = A.defaultLayout[ee.id];
        Z !== void 0 && (_[ee.id] = Z);
      }
    }
    const O = {
      disabled: !!o,
      element: E,
      id: b,
      mutableState: {
        defaultLayout: _,
        disableCursor: !!A.disableCursor,
        expandedPanelSizes: k.current.lastExpandedPanelSizes,
        layouts: k.current.layouts
      },
      orientation: u,
      panels: x.panels,
      resizeTargetMinimumSize: x.resizeTargetMinimumSize,
      separators: x.separators
    };
    R.current = O;
    const C = xE(O), { defaultLayoutDeferred: H, derivedPanelConstraints: q, layout: Y } = At(O.id, !0);
    !H && q.length > 0 && (y(Y), m(Y, !1));
    const Q = ca(b, (ee) => {
      const { defaultLayoutDeferred: Z, derivedPanelConstraints: fe, layout: pe } = ee.next;
      if (Z || fe.length === 0)
        return;
      const Se = O.panels.map(({ id: ue }) => ue).join(",");
      O.mutableState.layouts[Se] = pe, fe.forEach((ue) => {
        if (ue.collapsible) {
          const { layout: $e } = ee.prev ?? {};
          if ($e) {
            const oe = Ve(
              ue.collapsedSize,
              pe[ue.panelId]
            ), de = Ve(
              ue.collapsedSize,
              $e[ue.panelId]
            );
            oe && !de && (O.mutableState.expandedPanelSizes[ue.panelId] = $e[ue.panelId]);
          }
        }
      });
      const he = Ut().state !== "active";
      y(pe), he && m(pe, ee.isUserInteraction);
    });
    return () => {
      R.current = null, C(), Q();
    };
  }, [
    o,
    b,
    m,
    y,
    u,
    w,
    A
  ]), D(() => {
    const E = R.current;
    E && (E.mutableState.defaultLayout = n, E.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(Rd.Provider, { value: P, children: /* @__PURE__ */ h(
    "div",
    {
      ...p,
      className: t,
      "data-group": !0,
      "data-testid": b,
      id: b,
      ref: M,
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
Pd.displayName = "Group";
function ma() {
  const e = kt(Rd);
  return De(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function IE(e, t) {
  const { id: n } = ma(), r = N({
    collapse: Po,
    expand: Po,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: Po
  });
  Rs(t, () => r.current, []), Yt(() => {
    Object.assign(
      r.current,
      Ed({ groupId: n, panelId: e })
    );
  });
}
function Ss({
  children: e,
  className: t,
  collapsedSize: n = "0%",
  collapsible: r = !1,
  defaultSize: o,
  disabled: s,
  elementRef: a,
  groupResizeBehavior: i = "preserve-relative-size",
  id: l,
  maxSize: c = "100%",
  minSize: u = "0%",
  onResize: d,
  panelRef: f,
  style: p,
  ...S
}) {
  const y = !!l, m = da(l), b = ha({
    disabled: s
  }), v = N(null), w = fa(v, a), {
    getPanelStyles: g,
    id: k,
    orientation: M,
    registerPanel: T,
    updatePanelProps: A
  } = ma(), P = d !== null, R = Cn(
    (O, C, H) => {
      d == null || d(O, l, H);
    }
  );
  Yt(() => {
    const O = v.current;
    if (O !== null) {
      const C = {
        element: O,
        id: m,
        idIsStable: y,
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
          disabled: b.disabled,
          maxSize: c,
          minSize: u
        }
      };
      return T(C);
    }
  }, [
    i,
    n,
    r,
    o,
    P,
    m,
    y,
    c,
    u,
    R,
    T,
    b
  ]), D(() => {
    A(m, { disabled: s });
  }, [s, m, A]), IE(m, f);
  const E = () => {
    const O = g(k, m);
    if (O)
      return JSON.stringify(O);
  }, x = Kt(
    (O) => ca(k, O),
    E,
    E
  );
  let _;
  return x ? _ = JSON.parse(x) : o !== void 0 ? _ = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : _ = { flexGrow: 1 }, /* @__PURE__ */ h(
    "div",
    {
      ...S,
      "data-disabled": s || void 0,
      "data-panel": !0,
      "data-testid": m,
      id: m,
      ref: w,
      style: {
        ...NE,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ..._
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
            ...p,
            // Inform the browser that the library is handling touch events for this element
            // but still allow users to scroll content within panels in the non-resizing direction
            // NOTE This is not an inherited style
            // See github.com/bvaughn/react-resizable-panels/issues/662
            touchAction: M === "horizontal" ? "pan-y" : "pan-x"
          },
          children: e
        }
      )
    }
  );
}
Ss.displayName = "Panel";
const NE = {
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
function AE({
  layout: e,
  panelConstraints: t,
  panelId: n,
  panelIndex: r
}) {
  let o, s;
  const a = e[n], i = t.find(
    (l) => l.panelId === n
  );
  if (i) {
    const l = i.maxSize, c = i.collapsible ? i.collapsedSize : i.minSize, u = [r, r + 1];
    s = Wt({
      layout: jn({
        delta: c - a,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = Wt({
      layout: jn({
        delta: l - a,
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
function Id({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: s,
  style: a,
  ...i
}) {
  const l = da(s), c = ha({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = I({}), [f, p] = I("inactive"), [S, y] = I(!1), m = N(null), b = fa(m, o), {
    disableCursor: v,
    id: w,
    orientation: g,
    registerSeparator: k,
    updateSeparatorProps: M
  } = ma(), T = g === "horizontal" ? "vertical" : "horizontal";
  Yt(() => {
    const R = m.current;
    if (R !== null) {
      const E = {
        disabled: c.disabled,
        disableDoubleClick: c.disableDoubleClick,
        element: R,
        id: l
      }, x = k(E), _ = lE(
        (C) => {
          p(
            C.next.state !== "inactive" && C.next.hitRegions.some(
              (H) => H.separator === E
            ) ? C.next.state : "inactive"
          );
        }
      ), O = ca(
        w,
        (C) => {
          const { derivedPanelConstraints: H, layout: q, separatorToPanels: Y } = C.next, Q = Y.get(E);
          if (Q) {
            const ee = Q[0], Z = Q.indexOf(ee);
            d(
              AE({
                layout: q,
                panelConstraints: H,
                panelId: ee.id,
                panelIndex: Z
              })
            );
          }
        }
      );
      return () => {
        _(), O(), x();
      };
    }
  }, [w, l, k, c]), D(() => {
    M(l, { disabled: n, disableDoubleClick: r });
  }, [n, r, l, M]);
  let A;
  n && !v && (A = "not-allowed");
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
        S ? P = "focus" : P = f;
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
      "data-separator": P,
      "data-testid": l,
      id: l,
      onBlur: () => y(!1),
      onFocus: () => y(!0),
      ref: b,
      role: "separator",
      style: {
        flexBasis: "auto",
        cursor: A,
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
Id.displayName = "Separator";
const pa = 30, ga = 65, Wn = 50, _E = 100 - ga, LE = 100 - pa;
function $E(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(ga, Math.max(pa, t)) : Wn;
}
function ya(e) {
  return 100 - e;
}
function Qt(e) {
  return `${e}%`;
}
const ba = "reader-document", qn = "reader-assistant", Nd = "retainpdf.reader.ai-split-layout.v1", CE = {
  [ba]: ya(Wn),
  [qn]: Wn
};
function wa(e) {
  const t = $E(e == null ? void 0 : e[qn]);
  return {
    [ba]: ya(t),
    [qn]: t
  };
}
function OE() {
  try {
    const e = JSON.parse(localStorage.getItem(Nd) || "null");
    return wa(e);
  } catch {
    return CE;
  }
}
function DE(e) {
  try {
    localStorage.setItem(Nd, JSON.stringify(wa(e)));
  } catch {
  }
}
function Io(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = wa(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[qn]}vw`
  );
}
function BE() {
  const e = N(null), [t] = I(OE);
  Ie(() => {
    const o = e.current;
    return Io(o, t), () => {
      var s;
      (s = o == null ? void 0 : o.closest(".reader-react-root")) == null || s.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = L((o) => {
    Io(e.current, o);
  }, []), r = L((o, s) => {
    Io(e.current, o), s.isUserInteraction && DE(o);
  }, []);
  return /* @__PURE__ */ $(
    Pd,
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
          Ss,
          {
            id: ba,
            defaultSize: Qt(ya(Wn)),
            minSize: Qt(_E),
            maxSize: Qt(LE)
          }
        ),
        /* @__PURE__ */ h(
          Id,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          Ss,
          {
            id: qn,
            defaultSize: Qt(Wn),
            minSize: Qt(pa),
            maxSize: Qt(ga)
          }
        )
      ]
    }
  );
}
function FE({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = I(!1);
  if (D(() => {
    !e && !t && o(!1);
  }, [e, t]), r || !e && !t)
    return null;
  const s = [
    e ? "译文区域" : "",
    t ? "阅读元数据" : ""
  ].filter(Boolean);
  return /* @__PURE__ */ $("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ $("span", { className: "reader-error-notice-text", children: [
      s.join("、"),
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
function zE({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: s = !1,
  onRetry: a
}) {
  return !e && !t ? /* @__PURE__ */ h(FE, { regionsFailed: o, metadataFailed: s, onRetry: a }) : /* @__PURE__ */ $(Ne, { children: [
    e ? /* @__PURE__ */ h("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ $("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ h(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ $("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ h("span", { className: "reader-react-error-text", children: n }),
      a ? /* @__PURE__ */ h(G, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: a, children: "重试" }) : null
    ] }) : null
  ] });
}
function HE(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function UE(e) {
  return e.split(/ · | \/ /).map((t) => ({ text: t, key: /^[^\u4e00-\u9fff]+$/.test(t) || /^[A-Z][a-z]+ ?\+/.test(t) }));
}
function jE() {
  const [e, t] = I(!1), n = Yl(), r = N(null), o = tr(), s = j(() => [...ng, ...Ub(o)], [o]);
  return D(() => {
    if (!e) return;
    const a = (l) => {
      const c = r.current;
      c && l.target instanceof Node && !c.contains(l.target) && t(!1);
    }, i = (l) => {
      l.key === "Escape" && (l.preventDefault(), t(!1));
    };
    return document.addEventListener("mousedown", a), window.addEventListener("keydown", i), () => {
      document.removeEventListener("mousedown", a), window.removeEventListener("keydown", i);
    };
  }, [e]), D(() => {
    const a = (i) => {
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || HE(i.target)) return;
      const l = i.key;
      if (l === "?" || l === "h" || l === "H" || l === "/") {
        if (l === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((c) => !c);
      }
    };
    return window.addEventListener("keydown", a), () => window.removeEventListener("keydown", a);
  }, []), /* @__PURE__ */ $("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
    /* @__PURE__ */ h(
      "button",
      {
        type: "button",
        className: `reader-react-hud-btn reader-react-shortcuts-btn${e ? " is-active" : ""}`,
        "aria-label": "快捷键说明",
        "aria-expanded": e,
        "aria-controls": n,
        title: "快捷键（H 或 ?）",
        onClick: () => t((a) => !a),
        children: /* @__PURE__ */ h(dc, { ...ke, "aria-hidden": !0 })
      }
    ),
    e ? /* @__PURE__ */ $(
      "div",
      {
        id: n,
        className: "reader-react-shortcuts-panel reader-floating-surface",
        role: "dialog",
        "aria-label": "阅读器快捷键",
        children: [
          /* @__PURE__ */ $("div", { className: "reader-react-shortcuts-head", children: [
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
          /* @__PURE__ */ h("div", { className: "reader-react-shortcuts-body", children: s.map((a) => /* @__PURE__ */ $("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ h("h3", { children: a.title }),
            /* @__PURE__ */ h("ul", { children: a.items.map((i) => /* @__PURE__ */ $("li", { children: [
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-keys", children: UE(i.keys).map(({ text: l, key: c }) => c ? /* @__PURE__ */ h("kbd", { children: l }, l) : /* @__PURE__ */ h("em", { children: l }, l)) }),
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-desc", children: i.desc })
            ] }, `${a.title}-${i.keys}`)) })
          ] }, a.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const WE = ["source", "sideBySide", "translated"], qE = { source: "", translated: "", sideBySide: "" };
function KE(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = Mr(e.sourceUrl), n = Mr(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return ph({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function XE(e) {
  const [t, n] = I(() => /* @__PURE__ */ new Set()), r = j(
    () => e ? KE(e) : qE,
    [e]
  ), o = j(
    () => WE.filter((a) => !(e != null && e.sourceOnly && a !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), s = L(async (a) => {
    if (!e) return;
    const i = Mr(r[a]);
    if (!(!i || t.has(a)))
      try {
        const l = e.jobId ? mh(a, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${a}.pdf`;
        await gh(
          e.fetchProtected,
          i,
          l,
          l,
          null,
          (c) => n((u) => {
            const d = new Set(u);
            return c ? d.add(a) : d.delete(a), d;
          })
        );
      } catch (l) {
        const c = l instanceof Error ? l.message : "下载失败";
        yh(c), n((u) => {
          const d = new Set(u);
          return d.delete(a), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: s };
}
const VE = {
  source: Ql,
  sideBySide: ec,
  translated: tc
}, YE = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function JE(e) {
  const t = tt(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: s, handleDownload: a } = XE(n);
  return /* @__PURE__ */ h("div", { className: "reader-download-actions", role: "group", "aria-label": "下载 PDF", children: o.map((i) => {
    const l = pf[i], c = Mr(r[i]), u = s.has(i), d = !!c && !u, f = d ? "" : gf(i, r), p = VE[i];
    return /* @__PURE__ */ $(
      "button",
      {
        type: "button",
        id: `reader-download-${i}`,
        className: `reader-download-action${u ? " is-busy" : ""}`,
        disabled: !d,
        "aria-label": d ? `下载${l.label}` : f,
        onClick: () => {
          a(i);
        },
        children: [
          /* @__PURE__ */ h(p, { ...ke, "aria-hidden": !0 }),
          /* @__PURE__ */ $("span", { className: "reader-download-action-text", children: [
            /* @__PURE__ */ $("span", { className: "reader-download-action-label", children: [
              YE[i],
              " PDF"
            ] }),
            f ? /* @__PURE__ */ h("span", { className: "reader-download-action-reason", children: f }) : null
          ] })
        ]
      },
      i
    );
  }) });
}
const GE = "retainpdf:reader:bookmarks:v1:", ZE = 200;
function va() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Ad(e) {
  const t = `${e || ""}`.trim();
  return t ? `${GE}${t}` : "";
}
function QE(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function On(e, t = va()) {
  const n = Ad(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const s of Array.isArray(r) ? r : []) {
      const a = QE(s);
      a && !o.has(a.page) && o.set(a.page, a);
    }
    return [...o.values()].sort((s, a) => s.page - a.page);
  } catch {
    return [];
  }
}
const Ts = /* @__PURE__ */ new Set();
function eM(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Ts.add(n), () => {
    Ts.delete(n);
  };
}
function Es(e, t, n) {
  const r = Ad(e), o = [...t].sort((s, a) => s.page - a.page).slice(0, ZE);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...Ts]) s(e);
  return o;
}
function tM(e, t, n = "", { storage: r = va(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const s = On(e, r), a = Math.floor(Number(t));
  return !Number.isFinite(a) || a < 1 ? s : s.some((i) => i.page === a) ? Es(e, s.filter((i) => i.page !== a), r) : Es(e, [...s, { page: a, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function nM(e, t, n = va()) {
  return Es(e, On(e, n).filter((r) => r.page !== t), n);
}
function _d(e, t) {
  var r, o, s, a;
  let n = null;
  for (const i of e || []) {
    if (`${(i == null ? void 0 : i.regionType) || ""}` != "heading") continue;
    const l = Number(((r = i.source) == null ? void 0 : r.page) ?? ((o = i.translated) == null ? void 0 : o.page));
    if (!Number.isFinite(l) || l > t) continue;
    const c = `${((s = i.translated) == null ? void 0 : s.text) || i.markdown || ((a = i.source) == null ? void 0 : a.text) || ""}`.replace(/\s+/g, " ").trim();
    if (!c) continue;
    const u = Number(i.readingOrder) || 0;
    (!n || l > n.page || l === n.page && u >= n.order) && (n = { page: l, order: u, text: c });
  }
  return n ? n.text.slice(0, 60) : "";
}
function ro(e, t) {
  const [n, r] = I(() => On(e));
  D(() => (r(On(e)), eM(e, () => r(On(e)))), [e]);
  const o = L((a) => {
    r(tM(e, a, _d(t, a)));
  }, [e, t]), s = L((a) => r(nM(e, a)), [e]);
  return { bookmarks: n, toggle: o, remove: s };
}
function rM({ filled: e }) {
  return e ? /* @__PURE__ */ h(Xf, { ...ke, "aria-hidden": !0 }) : /* @__PURE__ */ h(Vf, { ...ke, "aria-hidden": !0 });
}
function oM({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o }) {
  const { bookmarks: s, toggle: a } = ro(e, o);
  if (!e || r <= 0) return null;
  const i = Math.min(Math.max(t, 1), r), l = s.find((d) => d.page >= i && d.page <= Math.max(i, n)), c = !!l, u = (l == null ? void 0 : l.page) ?? i;
  return /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ h(
    Ot,
    {
      className: `reader-react-hud-btn reader-bookmark-mark${c ? " is-marked" : ""}`,
      "aria-pressed": c,
      "aria-label": c ? `取消第 ${u} 页的书签` : `给第 ${u} 页加书签`,
      title: c ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => a(u),
      children: /* @__PURE__ */ h(rM, { filled: c })
    }
  ) });
}
const xl = ["ask"];
function sM(e) {
  const t = (n) => {
    const r = xl.indexOf(n.id);
    return r < 0 ? xl.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
const Kn = qt(null), aM = ["ink", "ask"];
function an({
  place: e,
  active: t = null,
  extensions: n = no,
  without: r,
  only: o,
  off: s
}) {
  const a = e === "side" ? sM(n) : n, [i, l] = I(null), c = tr(), u = kt(Kn), d = e === "compare" || u == null ? void 0 : u.part, f = (v) => !d || !!o || aM.includes(v) === (d === "bar"), p = (v) => {
    var w;
    return (((w = c.find((g) => g.id === v)) == null ? void 0 : w.contribution.toolbarItems) ?? []).filter((g) => (g.place ?? "side") === e && !(r != null && r.includes(g.key)) && (!o || o.includes(g.key)) && f(g.key));
  }, S = () => l(null), y = (() => {
    if (!i) return null;
    for (const { id: v } of a)
      for (const w of p(v)) {
        if (`${v}:${w.key}:popup` === i && w.popup) return w.popup(S);
        if (`${v}:${w.key}:dropdown` === i && w.dropdown) return w.dropdown(S);
      }
    return null;
  })(), m = N(null);
  D(() => {
    if (!i) return;
    const v = (g) => {
      var k;
      (k = m.current) != null && k.contains(g.target) || S();
    }, w = (g) => {
      g.key === "Escape" && S();
    };
    return document.addEventListener("pointerdown", v, !0), document.addEventListener("keydown", w), () => {
      document.removeEventListener("pointerdown", v, !0), document.removeEventListener("keydown", w);
    };
  }, [i]);
  const b = a.map((v) => {
    const w = p(v.id), g = e === "side" && !o && d !== "bar" ? aa([v]) : [];
    return !w.length && !g.length ? null : /* @__PURE__ */ $(Dr, { children: [
      w.map((k) => {
        var A;
        const M = `${v.id}:${k.key}`, T = k.Icon;
        return /* @__PURE__ */ $("span", { className: "reader-bar-tool-group", "data-has-dropdown": k.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ h(
            Ot,
            {
              name: d === "more" ? k.label : void 0,
              note: (A = s == null ? void 0 : s[k.key]) == null ? void 0 : A.split("：").pop(),
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": k.label,
              title: (s == null ? void 0 : s[k.key]) ?? (k.title || k.label),
              disabled: !!(s != null && s[k.key]),
              "aria-pressed": !!k.pressed || i === `${M}:popup`,
              "aria-expanded": k.popup ? i === `${M}:popup` : void 0,
              "data-bar-tool": k.key,
              onClick: () => {
                var P, R;
                if (k.popup) {
                  l((E) => E === `${M}:popup` ? null : `${M}:popup`);
                  return;
                }
                (P = k.onClick) == null || P.call(k), S(), (R = u == null ? void 0 : u.close) == null || R.call(u);
              },
              children: e === "compare" ? /* @__PURE__ */ h(zo, { ...Rr, "aria-hidden": !0 }) : k.mark ?? /* @__PURE__ */ h(T, { ...ke, "aria-hidden": !0 })
            }
          ),
          k.dropdown ? /* @__PURE__ */ h(
            G,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${k.label}：选项`,
              title: `${k.label}的选项`,
              "aria-expanded": i === `${M}:dropdown`,
              "data-bar-tool-caret": k.key,
              onClick: () => l((P) => P === `${M}:dropdown` ? null : `${M}:dropdown`),
              children: /* @__PURE__ */ h(zo, { ...Rr, "aria-hidden": !0 })
            }
          ) : null
        ] }, M);
      }),
      g.length ? /* @__PURE__ */ h(GT, { active: t, tabs: g, named: d === "more" }) : null
    ] }, v.id);
  }).filter(Boolean);
  return b.length ? /* @__PURE__ */ $("div", { className: `reader-bar-tools is-${e}`, ref: m, role: "group", "aria-label": o ? "提问" : e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    b,
    y ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: y }) : null
  ] }) : null;
}
function iM(e, t) {
  return e.available ? t ? e.on ? "双页：书摊开看两页（S 换成一页）" : "双页：把书摊开看两页（S）" : e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function Rl({ close: e, ...t }) {
  var a, i;
  const n = tt(), r = (a = t.book) != null && a.on ? t.book : null;
  if (!(n != null && n.toggleDocDark) && !t.spread && !t.book) return null;
  const o = t.spread && !t.spread.available ? "对照已经是两栏" : (i = t.spread) != null && i.on && !t.spread.fits && !r ? "这里太窄，先照单页排" : void 0, s = (l) => () => {
    l(), e == null || e();
  };
  return /* @__PURE__ */ $("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
    t.spread ? /* @__PURE__ */ h(
      Ot,
      {
        name: e ? "双页" : void 0,
        note: o,
        className: "reader-react-hud-btn reader-react-hud-spread",
        "aria-pressed": t.spread.on && t.spread.available ? "true" : "false",
        "aria-label": "双页",
        title: iM(t.spread, !!r),
        disabled: !t.spread.available,
        onClick: s(t.spread.onToggle),
        children: /* @__PURE__ */ h(Yf, { ...ke, "aria-hidden": !0 })
      }
    ) : null,
    t.book ? /* @__PURE__ */ h(
      Ot,
      {
        name: e ? "书本" : void 0,
        note: t.book.available ? void 0 : "对照已经是两栏",
        className: "reader-react-hud-btn reader-react-hud-book",
        "aria-pressed": r ? "true" : "false",
        "aria-label": "书本",
        title: t.book.available ? r ? "书本：开着，再点一下换回上下滚" : "书本：桌上的一本书，抓着页边翻" : "书本：对照已经是两栏，切到原文或译文再用",
        disabled: !t.book.available,
        onClick: s(t.book.onToggle),
        children: /* @__PURE__ */ h(Jf, { ...ke, "aria-hidden": !0 })
      }
    ) : null,
    n != null && n.toggleDocDark ? /* @__PURE__ */ h(
      Ot,
      {
        name: e ? "深色文档" : void 0,
        note: r ? "书本里还不能用" : void 0,
        className: "reader-react-hud-btn reader-react-hud-doc-dark",
        "aria-pressed": n.docDark ? "true" : "false",
        "aria-label": n.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
        title: r ? "深色文档：书本里还不能用" : n.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
        disabled: !!r,
        onClick: s(n.toggleDocDark),
        children: /* @__PURE__ */ h(Gf, { ...ke, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function lM({ mode: e = "compare", ...t }) {
  var d;
  const n = tt(), r = t.userZoom ?? (n == null ? void 0 : n.userZoom) ?? _t, o = t.onZoomChange ?? (n == null ? void 0 : n.onZoomChange) ?? (() => {
  }), s = (d = t.book) != null && d.on ? t.book : null, a = s ? Math.round(s.zoom * 100) : Am(r), i = s ? !s.shut && s.zoom > 0.86 : r > Rc + 1e-3, l = s ? !s.shut && s.zoom < 3.99 : r < qr - 1e-3, c = e === "compare" || ((n == null ? void 0 : n.spread) ?? "off") !== "off", u = s ? "恢复刚好放得下" : c ? "恢复默认大小（左右各占一半）" : "恢复默认大小";
  return /* @__PURE__ */ $("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
    /* @__PURE__ */ h(
      G,
      {
        className: "reader-react-hud-btn",
        "aria-label": "缩小",
        disabled: !i,
        onClick: () => s ? s.onZoom(-1) : o(Ar(r, -1)),
        children: /* @__PURE__ */ h(lc, { ...ke, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ $(
      G,
      {
        className: "reader-react-hud-btn reader-react-hud-zoom-label",
        "aria-label": `${a}%，点击${u}`,
        title: u,
        onClick: () => {
          var f;
          return s ? s.onZoomReset() : (f = n == null ? void 0 : n.resetZoom) == null ? void 0 : f.call(n);
        },
        children: [
          a,
          "%"
        ]
      }
    ),
    /* @__PURE__ */ h(
      G,
      {
        className: "reader-react-hud-btn",
        "aria-label": "放大",
        disabled: !l,
        onClick: () => s ? s.onZoom(1) : o(Ar(r, 1)),
        children: /* @__PURE__ */ h(cc, { ...ke, "aria-hidden": !0 })
      }
    )
  ] });
}
function cM({ currentPage: e, pageTo: t = e, numPages: n, onGoToPage: r }) {
  const [o, s] = I(!1), [a, i] = I(`${e}`);
  D(() => {
    o || i(`${Math.min(Math.max(e, 1), Math.max(n, 1))}`);
  }, [e, n, o]);
  const l = () => {
    if (s(!1), !r || n <= 0)
      return;
    const c = Number(`${a}`.trim());
    r(Fc(c, n));
  };
  return o ? /* @__PURE__ */ $(
    "form",
    {
      className: "reader-react-hud-page-form",
      onSubmit: (c) => {
        c.preventDefault(), l();
      },
      children: [
        /* @__PURE__ */ h(
          Zn,
          {
            size: "sm",
            className: "reader-react-hud-page-input",
            type: "text",
            inputMode: "numeric",
            pattern: "[0-9]*",
            "aria-label": "跳转到页码",
            value: a,
            autoFocus: !0,
            onChange: (c) => i(c.target.value.replace(/[^\d]/g, "")),
            onBlur: l,
            onKeyDown: (c) => {
              c.key === "Escape" && (c.preventDefault(), s(!1), i(`${e}`));
            }
          }
        ),
        /* @__PURE__ */ $("span", { className: "reader-react-hud-page-suffix", children: [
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
      title: n > 0 ? "点击输入页码跳转" : void 0,
      disabled: !r || n <= 0,
      onClick: () => {
        !r || n <= 0 || (i(`${e}`), s(!0));
      },
      children: n > 0 ? `${Math.min(e, n)}${t > e ? `–${t}` : ""} / ${n}` : "—"
    }
  );
}
const uM = 14;
function dM(e, t, n) {
  return t + 2 * (Math.max(e, n) + uM);
}
function fM(e, t, n) {
  if (e < 2 && (t[e] ?? 0) > n) return e + 1;
  for (let r = 0; r < e; r += 1) {
    const o = t[r];
    if (o !== void 0 && o <= n) return r;
  }
  return e;
}
function hM(e, t) {
  const [n, r] = I(0), o = N([]);
  Ie(() => {
    o.current = [], r(0);
  }, [t]);
  const s = () => {
    const i = e.current;
    if (!i) return;
    const l = (c) => {
      var u;
      return ((u = i.querySelector(`:scope > .reader-bottombar-${c}`)) == null ? void 0 : u.offsetWidth) ?? 0;
    };
    o.current[n] = dM(l("start"), l("center"), l("end")), r(fM(n, o.current, i.clientWidth));
  }, a = N(s);
  return a.current = s, Ie(() => {
    a.current();
  }), Ie(() => {
    const i = e.current;
    if (!i || typeof ResizeObserver > "u") return;
    const l = new ResizeObserver(() => a.current());
    for (const c of [i, ...i.children]) l.observe(c);
    return () => l.disconnect();
  }, [e]), n;
}
const mM = 72, pM = 2e3, gM = 24, Pl = 0.08;
function yM(e, t) {
  const n = t.map(({ left: r, right: o }) => ({ left: r + (o - r) * Pl, right: o - (o - r) * Pl }));
  return ["start", "end"].filter((r) => {
    const o = e[r];
    return o !== null && n.some((s) => o.left < s.right && o.right > s.left);
  });
}
function bM(e) {
  return e >= gM ? !1 : e <= -40 ? !0 : null;
}
function wM(e, t) {
  const n = (s) => {
    const a = s == null ? void 0 : s.getBoundingClientRect();
    return a && a.width > 0 ? { left: a.left, right: a.right } : null;
  }, r = e.getBoundingClientRect().top, o = [...t.querySelectorAll(Qn())].map((s) => s.getBoundingClientRect()).filter((s) => s.width > 0 && s.top < r + e.offsetHeight && s.bottom > r - t.clientHeight);
  return yM({ start: n(e.firstElementChild), end: n(e.lastElementChild) }, o);
}
function vM(e) {
  const [t, n] = I(!0), [r, o] = I(""), s = N({ near: !1, keyboard: !1, since: 0 });
  return D(() => {
    const a = e.current, i = a == null ? void 0 : a.parentElement;
    if (!a || !i) return;
    const l = s.current;
    l.since = performance.now();
    let c = i.getBoundingClientRect().bottom;
    const u = () => {
      c = i.getBoundingClientRect().bottom;
    };
    let d = null, f = 0, p = !0;
    const S = (g) => {
      p = g, n(g);
    }, y = (g) => {
      const k = g.target;
      if (!(k instanceof HTMLElement) || !k.classList.contains(Os)) return;
      const M = { top: k.scrollTop, height: k.scrollHeight }, T = d;
      if (d = M, !T || T.height !== M.height) return;
      const A = M.top - T.top;
      f = Math.sign(A) === Math.sign(f) ? f + A : A;
      const P = bM(f);
      P !== null && (P ? S(!0) : !l.near && !l.keyboard && performance.now() - l.since >= pM && (p && o(wM(a, i).join(" ")), S(!1)));
    }, m = (g) => {
      g.pointerType !== "touch" && (l.near = c - g.clientY < mM, l.near && S(!0));
    }, b = () => {
      l.near = !1;
    }, v = (g) => {
      l.keyboard = g.target instanceof Element && g.target.matches(":focus-visible"), l.keyboard && S(!0);
    }, w = () => {
      l.keyboard = !1;
    };
    return a.addEventListener("focusin", v), a.addEventListener("focusout", w), a.addEventListener("pointerdown", w), i.addEventListener("scroll", y, { capture: !0, passive: !0 }), i.addEventListener("pointerenter", u), i.addEventListener("pointermove", m, { passive: !0 }), i.addEventListener("pointerleave", b), window.addEventListener("resize", u), () => {
      a.removeEventListener("focusin", v), a.removeEventListener("focusout", w), a.removeEventListener("pointerdown", w), i.removeEventListener("scroll", y, { capture: !0 }), i.removeEventListener("pointerenter", u), i.removeEventListener("pointermove", m), i.removeEventListener("pointerleave", b), window.removeEventListener("resize", u);
    };
  }, [e]), { shown: t, covering: r };
}
function kM(e) {
  var y;
  const t = tt(), n = pn(), { mode: r = "compare", modeControls: o } = e, s = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, a = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, i = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), l = (y = e.book) != null && y.on ? e.book : null, c = N(null), u = N(null), d = hM(c, l ? "book" : "pages"), { shown: f, covering: p } = vM(c), S = /* @__PURE__ */ h(lM, { mode: r, userZoom: e.userZoom, onZoomChange: e.onZoomChange, book: e.book });
  return /* @__PURE__ */ $("footer", { className: "reader-bottombar", ref: c, "data-reader-hud": "true", "data-fit": d, "data-reader-book-open": l ? "true" : void 0, "data-revealed": f || l ? "true" : "false", children: [
    /* @__PURE__ */ $("div", { className: "reader-bottombar-start", "data-fades": p.includes("start") || void 0, children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        oM,
        {
          scope: e.bookmarkScope,
          currentPage: s,
          pageTo: l == null ? void 0 : l.pageTo,
          numPages: a,
          regions: t == null ? void 0 : t.regions
        }
      ) : null,
      d > 1 ? e.askSlot : null,
      e.leftSlot
    ] }),
    /* @__PURE__ */ $("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ $("div", { className: "reader-react-hud-group", "aria-label": "页码", children: [
        l ? /* @__PURE__ */ h(G, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: s <= 1 ? "合上书（←）" : "往前翻（←）", disabled: l.shut, onClick: () => l.onTurn(-1), children: /* @__PURE__ */ h(As, { ...ke, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ h(cM, { currentPage: s, pageTo: l == null ? void 0 : l.pageTo, numPages: a, onGoToPage: i }),
        l ? /* @__PURE__ */ h(G, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: l.shut ? "翻开（→）" : "往后翻（→）", disabled: !l.shut && l.pageTo >= a, onClick: () => l.onTurn(1), children: /* @__PURE__ */ h(ic, { ...ke, "aria-hidden": !0 }) }) : null
      ] }),
      l == null ? void 0 : l.tray,
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      d < 1 ? /* @__PURE__ */ h(Rl, { spread: e.spread, book: e.book }) : null,
      d < 2 ? S : null
    ] }),
    /* @__PURE__ */ $("div", { className: "reader-bottombar-end", "data-fades": p.includes("end") || void 0, children: [
      d ? /* @__PURE__ */ h(Kn.Provider, { value: { part: "bar" }, children: e.toolsSlot }) : e.toolsSlot,
      d ? /* @__PURE__ */ h($b, { children: (m) => /* @__PURE__ */ $(Ne, { children: [
        d > 1 ? S : null,
        /* @__PURE__ */ h(Rl, { spread: e.spread, book: e.book, close: m }),
        /* @__PURE__ */ h(Kn.Provider, { value: { part: "more", close: m }, children: e.toolsSlot }),
        /* @__PURE__ */ h(Ot, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
          var b, v;
          m(), (v = (b = u.current) == null ? void 0 : b.querySelector("button")) == null || v.click();
        }, children: /* @__PURE__ */ h(dc, { ...ke, "aria-hidden": !0 }) })
      ] }) }) : null,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", ref: u, children: /* @__PURE__ */ h(jE, {}) })
    ] })
  ] });
}
function Il(e) {
  var t, n;
  return _c(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function SM(e) {
  const [t, n] = I(() => ({
    scope: e,
    panel: Il(Ze(e))
  }));
  D(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Il(Ze(e))
    });
  }, [e]), D(() => {
    t.scope === e && Pt(t.scope, {
      assistantPanel: t.panel,
      // 旧的自由两栏布局已经没有写入者了，恢复时只当迁移来源读一次。
      splitLayout: null
    });
  }, [t, e]);
  const r = L((o) => {
    n((s) => ({
      scope: s.scope,
      panel: typeof o == "function" ? o(s.panel) : o
    }));
  }, []);
  return { panel: t.panel, scope: t.scope, setPanel: r };
}
const Ms = "download-toast";
function TM({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const s = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ $("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ $("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ h("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ h("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ h("div", { className: "download-toast-track", children: /* @__PURE__ */ h("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${s}%` } }) }),
    /* @__PURE__ */ h("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function EM(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: s = NaN,
    tone: a = "progress"
  } = e;
  if (!t) {
    Bo.dismiss(Ms);
    return;
  }
  Bo.custom(
    () => /* @__PURE__ */ h(TM, { title: n, status: r, meta: o, percent: s, tone: a }),
    { id: Ms, duration: 1 / 0 }
  );
}
function MM() {
  const e = L((t) => {
    t && (t.setState = EM, t.hide = () => Bo.dismiss(Ms));
  }, []);
  return /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ h(Pf, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Nl = { itemId: null, origin: null };
function xM() {
  let e = Nl;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? Nl : { itemId: n, origin: r };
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
const Al = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, RM = [];
function PM({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ $("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ $(G, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ h(ac, { ...ke, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ h("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function IM({
  tab: e,
  onTab: t,
  onClose: n,
  onJump: r,
  query: o,
  onQuery: s,
  term: a,
  focusSignal: i = 0,
  pinned: l = !1,
  bookmarkPane: c,
  visitedPane: u,
  issuesPane: d,
  issueCount: f = 0
}) {
  var A;
  const p = ((A = tt()) == null ? void 0 : A.regions) ?? RM, S = j(() => Ig(p, a), [p, a]), [y, m] = I(-1);
  D(() => m(-1), [a]);
  const b = N(null), v = N(null), w = N(n);
  w.current = n, D(() => {
    if (l) return;
    const P = (E) => {
      var _, O;
      const x = E.target;
      !x || (_ = v.current) != null && _.contains(x) || (O = x.closest) != null && O.call(x, ".reader-finder-toggles, [data-finder-toggle]") || w.current();
    }, R = (E) => {
      E.key === "Escape" && w.current();
    };
    return document.addEventListener("pointerdown", P, !0), document.addEventListener("keydown", R), () => {
      document.removeEventListener("pointerdown", P, !0), document.removeEventListener("keydown", R);
    };
  }, [l]);
  const g = N(null);
  D(() => {
    var P;
    e === "search" && ((P = b.current) == null || P.focus());
  }, [e, i]), D(() => {
    var P, R, E;
    e === "search" && y >= 0 && ((E = (R = (P = g.current) == null ? void 0 : P.querySelector('[aria-current="true"]')) == null ? void 0 : R.scrollIntoView) == null || E.call(R, { block: "nearest" }));
  }, [e, y]);
  const k = (P) => {
    const R = S[P];
    R && (m(P), r(R.itemId));
  }, M = ["search", ...c ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], T = M.includes(e) ? e : "search";
  return /* @__PURE__ */ $("aside", { ref: v, className: "reader-finder", "data-finder-tab": T, "data-pinned": l ? "true" : void 0, "aria-label": `左栏：${Al[T]}`, children: [
    /* @__PURE__ */ $("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: M.map((P) => /* @__PURE__ */ $(G, { className: "reader-finder-tab", role: "tab", "aria-selected": T === P, onClick: () => t(P), children: [
        Al[P],
        P === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, P)) }),
      /* @__PURE__ */ h(G, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(Tt, { ...ke, "aria-hidden": !0 }) })
    ] }),
    T === "bookmarks" ? c : T === "visited" ? u : T === "issues" ? d : null,
    T !== "search" ? null : /* @__PURE__ */ $(Ne, { children: [
      /* @__PURE__ */ $("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          Zn,
          {
            ref: b,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (P) => s(P.target.value),
            onKeyDown: (P) => {
              Vr(P.nativeEvent) || (P.key === "Enter" ? (P.preventDefault(), k(Ng(y, S.length, P.shiftKey))) : P.key === "Escape" && (P.preventDefault(), l ? P.currentTarget.blur() : n())), P.stopPropagation();
            }
          }
        ),
        a ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: S.length === 0 ? "没有找到" : `${y >= 0 ? `第 ${y + 1} / ` : ""}${S.length >= 200 ? "200+ 处，只列前 200 处" : `${S.length} 处`}${y < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: g, className: "reader-finder-list", children: S.map((P, R) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ $(G, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": R === y ? "true" : void 0, onClick: () => k(R), children: [
        /* @__PURE__ */ $("span", { className: "reader-finder-entry-text", children: [
          P.snippet.slice(0, P.at),
          /* @__PURE__ */ h("mark", { children: P.snippet.slice(P.at, P.at + P.length) }),
          P.snippet.slice(P.at + P.length)
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: P.page })
      ] }) }, P.itemId)) })
    ] })
  ] });
}
const NM = { part: "bar" }, AM = ["ask"];
function _M({ active: e, margins: t = !1 }) {
  const n = tt(), r = N(null), o = tr().some(({ contribution: c }) => {
    var u;
    return (u = c.margin) == null ? void 0 : u.length;
  }), s = Kk(r, [n == null ? void 0 : n.userZoom, n == null ? void 0 : n.spread, n == null ? void 0 : n.mountSource, n == null ? void 0 : n.mountTranslated, n == null ? void 0 : n.shellWidth, !!(n != null && n.toggleDocDark)].join(), t && o), [a, i] = I(!1), l = j(() => ({ part: "more", close: () => i(!1) }), []);
  return D(() => {
    if (!a) return;
    const c = () => i(!1), u = (f) => {
      var p;
      (p = r.current) != null && p.contains(f.target) || c();
    }, d = (f) => {
      f.key === "Escape" && c();
    };
    return document.addEventListener("pointerdown", u, !0), document.addEventListener("keydown", d), () => {
      document.removeEventListener("pointerdown", u, !0), document.removeEventListener("keydown", d);
    };
  }, [a]), /* @__PURE__ */ $("div", { ref: r, className: "reader-corner-menu", role: "toolbar", "aria-label": "面板和下载", "data-tight": s ? "true" : void 0, "data-open": a ? "true" : void 0, children: [
    s ? null : /* @__PURE__ */ h(Kn.Provider, { value: NM, children: /* @__PURE__ */ h(an, { place: "side", active: e }) }),
    /* @__PURE__ */ h(
      G,
      {
        className: s ? "reader-corner-grip" : "reader-bar-tool reader-corner-more",
        "aria-label": "面板和下载",
        title: s ? "面板和下载" : "批注、Markdown、白板、下载",
        "aria-expanded": a,
        "aria-pressed": a || !!e,
        onClick: () => i((c) => !c),
        children: s ? /* @__PURE__ */ h(As, { ...ke, "aria-hidden": !0 }) : /* @__PURE__ */ h(nc, { ...ke, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ $(
      "div",
      {
        className: "reader-bar-more-panel reader-corner-panel reader-floating-surface",
        hidden: !a,
        onClick: (c) => {
          c.target.closest("button:not([aria-expanded])") && i(!1);
        },
        children: [
          /* @__PURE__ */ $(Kn.Provider, { value: l, children: [
            s ? /* @__PURE__ */ h(an, { place: "side", only: AM }) : null,
            /* @__PURE__ */ h(an, { place: "side", active: e })
          ] }),
          /* @__PURE__ */ h("span", { className: "reader-corner-sep", "aria-hidden": !0 }),
          /* @__PURE__ */ h(JE, {})
        ]
      }
    )
  ] });
}
function LM(e) {
  const [t, n] = I([]);
  return D(() => {
    n((a) => a.length ? [] : a);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = et().loadIssues;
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
function $M(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let s = e.length - 1; s >= 0; s -= 1) if (e[s].page <= n) return s;
    return e.length - 1;
  }
  const o = e.findIndex((s) => s.page >= n);
  return o >= 0 ? o : 0;
}
const CM = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, OM = ["failed", "content", "layout"];
function DM(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function BM(e, t, n) {
  const r = LM(e), [o, s] = I(-1);
  D(() => s(-1), [r]);
  const a = L((l) => {
    const c = r[l];
    !c || !n || (s(l), n(c.readerItemId));
  }, [r, n]), i = N({ issues: r, last: o, currentPage: t, goTo: a });
  return i.current = { issues: r, last: o, currentPage: t, goTo: a }, D(() => {
    const l = (c) => {
      if (c.key.toLowerCase() !== "n" || c.metaKey || c.ctrlKey || c.altKey || DM(c.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: p } = i.current, S = $M(u, d, f, c.shiftKey);
      S < 0 || (c.preventDefault(), p(S));
    };
    return document.addEventListener("keydown", l), () => document.removeEventListener("keydown", l);
  }, []), { issues: r, last: o, goTo: a };
}
function FM({ regions: e, itemId: t, page: n, pane: r, editBlock: o, zoomBlock: s }) {
  const a = t ? e.find((u) => u.itemId === t) : void 0;
  if (!t || !a) return [];
  const i = je(a), l = Ps(a, r), c = [];
  return o && Kr(i) && c.push({ key: "block-edit", label: "改这段译文", hint: "E", onSelect: () => o(t) }), l && c.push({
    key: "block-copy",
    label: i === "formula" ? "复制 LaTeX" : i === "table" ? "复制表格" : "复制这段",
    onSelect: () => {
      Yc(l).then((u) => {
        u && Xr({ text: l, page: n, pane: r });
      });
    }
  }), s && c.push({ key: "block-zoom", label: "放大看", onSelect: () => s(t) }), c;
}
function zM(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function HM(e) {
  var r, o;
  if (e.shiftKey || zM(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Os}`)) && !zt(t)) return null;
  const n = Number((o = (r = Un(e).target) == null ? void 0 : r.closest(`[${Ce}]`)) == null ? void 0 : o.getAttribute(Ce)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
const UM = [];
function jM({
  menu: e,
  onClose: t,
  blockActions: n = UM,
  actions: r,
  sections: o
}) {
  const s = N(null);
  if (D(() => {
    if (!e) return;
    const c = (d) => {
      var f;
      (f = s.current) != null && f.contains(d.target) || t();
    }, u = (d) => {
      d.key === "Escape" && (d.stopPropagation(), t());
    };
    return document.addEventListener("pointerdown", c, !0), document.addEventListener("keydown", u), () => {
      document.removeEventListener("pointerdown", c, !0), document.removeEventListener("keydown", u);
    };
  }, [e, t]), Ie(() => {
    const c = s.current;
    if (!c) return;
    const u = c.getBoundingClientRect().right - (globalThis.innerWidth - 8);
    u > 0 && (c.style.left = `${Math.max(8, c.offsetLeft - u)}px`);
  }, [e]), !e) return null;
  const a = 380, i = Math.max(8, Math.min(e.x, (globalThis.innerWidth || a) - a - 8)), l = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (r.length ? 40 : 0) - (n.length ? 40 : 0)));
  return /* @__PURE__ */ $("div", { ref: s, className: "reader-ink-menu", style: { left: i, top: l }, "data-ink-menu": "true", children: [
    [["这一段", n], ["书页", r]].map(([c, u]) => u.length ? /* @__PURE__ */ h("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": c, children: u.map((d) => /* @__PURE__ */ $(
      G,
      {
        className: "reader-ink-menu-action",
        role: "menuitem",
        title: d.disabled || d.hint,
        disabled: !!d.disabled,
        onClick: () => {
          d.onSelect(), t();
        },
        children: [
          d.label,
          d.hint ? /* @__PURE__ */ h("kbd", { children: d.hint }) : null
        ]
      },
      d.key
    )) }, c) : null),
    o.map((c) => /* @__PURE__ */ h(Dr, { children: c.render({ page: e.page, close: t }) }, c.id))
  ] });
}
function WM({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ h("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ $("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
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
const Ld = "retainpdf:reader:doc-theme:v1", _l = "data-reader-doc";
function $d() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function qM(e = $d()) {
  try {
    return (e == null ? void 0 : e.getItem(Ld)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function KM(e, t = $d()) {
  try {
    t == null || t.setItem(Ld, e);
  } catch {
  }
}
function Ll(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(_l, "dark") : t.removeAttribute(_l));
}
function XM() {
  const [e, t] = I(() => qM());
  D(() => {
    Ll(e);
  }, [e]), D(() => () => Ll("light"), []);
  const n = L(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return KM(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function VM({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: s, remove: a } = ro(e, t);
  return s.length ? /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-bookmark-list", children: s.map((i) => /* @__PURE__ */ $("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ $(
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
    /* @__PURE__ */ h(G, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => a(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ h("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function YM({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ $("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    OM.map((o) => {
      const s = t.map((a, i) => ({ issue: a, index: i })).filter(({ issue: a }) => a.kind === o);
      return s.length ? /* @__PURE__ */ $("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ $("h4", { children: [
          CM[o],
          /* @__PURE__ */ h("span", { children: s.length })
        ] }),
        /* @__PURE__ */ h("ol", { children: s.map(({ issue: a, index: i }) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ $(G, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ h("span", { className: "reader-issues-title", children: a.title }),
          /* @__PURE__ */ $("span", { className: "reader-issues-page", children: [
            "第 ",
            a.page,
            " 页"
          ] }),
          a.detail ? /* @__PURE__ */ h("span", { className: "reader-issues-detail", children: a.detail }) : null
        ] }) }, `${a.kind}:${a.readerItemId}`)) })
      ] }, o) : null;
    })
  ] });
}
function JM(e, t) {
  let n = "";
  const r = (o) => {
    for (const s of o)
      s.page != null && s.page <= t && (n = s.title), r(s.children);
  };
  return r(e), n;
}
function GM(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function ZM({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ $("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((s) => {
      const a = JM(t, s.page);
      return /* @__PURE__ */ h("li", { className: s.page === n ? "is-current" : "", children: /* @__PURE__ */ $(
        G,
        {
          className: "reader-finder-entry reader-visited-entry",
          "data-reader-peek": "",
          "aria-current": s.page === n ? "location" : void 0,
          onClick: () => r(s),
          children: [
            /* @__PURE__ */ $("span", { className: "reader-finder-entry-text", children: [
              a || `第 ${s.page} 页`,
              /* @__PURE__ */ $("span", { className: "reader-visited-meta", children: [
                s.source === "跳走前" ? "跳走前在读" : `从${s.source}`,
                " · ",
                GM(s.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: s.page })
          ]
        }
      ) }, `${s.page}:${s.at}`);
    }) })
  ] });
}
function QM({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: s, setFinder: a, findQuery: i, setFindQuery: l, findTerm: c, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: p } = e, S = tt(), y = pn(), m = (y == null ? void 0 : y.currentPage) ?? 1, b = n.issues.length;
  return /* @__PURE__ */ h(Ne, { children: s ? /* @__PURE__ */ h(
    IM,
    {
      tab: s,
      onTab: a,
      onClose: () => a(null),
      onJump: d,
      query: i,
      onQuery: l,
      term: c,
      focusSignal: u,
      pinned: p,
      bookmarkPane: t ? /* @__PURE__ */ h(
        VM,
        {
          scope: t,
          regions: S == null ? void 0 : S.regions,
          currentPage: m,
          numPages: (y == null ? void 0 : y.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        ZM,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: m,
          onVisit: (v) => {
            r.mark("去过"), r.restore(v);
          }
        }
      ) : void 0,
      issuesPane: b ? /* @__PURE__ */ h(YM, { nav: n }) : void 0,
      issueCount: b
    }
  ) : null });
}
function ex({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: s,
  translatedLayout: a = null
}) {
  return /* @__PURE__ */ h(Ne, { children: n ? /* @__PURE__ */ h(
    jS,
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
function tx(e) {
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
const nx = 720;
function rx(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= nx;
}
function ox(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function sx(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, s] = I(!1), a = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = tx({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: a,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), l = Hp({
    hasOverlayContent: a,
    connection: e.liveTranslation.connection,
    showSource: i.showSource,
    liveTranslationVisible: o,
    assistantOpen: t
  }), c = i.sourceViewOnly, u = i.visibleMode;
  D(() => {
    s(!1);
  }, [e.viewStateKey]), D(() => {
    e.session.jobTerminal && s(!1);
  }, [e.session.jobTerminal]);
  const d = N(null);
  return D(() => {
    d.current !== e.viewStateKey && Wp({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: c,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, s(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, c]), { liveTranslationVisible: o, setLiveTranslationVisible: s, paneComposition: i, liveToggles: l, sourceViewOnly: c, visiblePdfMode: u };
}
function ax(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: s }) {
  const a = Up(e.liveTranslation), i = L(() => {
    a && e.goToPage(a, "source");
  }, [e.goToPage, a]), [l, c] = I(null);
  D(() => {
    s === "compare" && e.session.jobTerminal && c(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, s]);
  const u = l !== e.viewStateKey && qp({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: s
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
  return { latestLivePage: a, jumpToLatestLivePage: i, offerCompletion: u, setCompletionDismissedKey: c, sourcePaneAction: d };
}
const Cd = 36, $l = 0.2;
function ix(e, t, n) {
  const r = e.map(({ top: i, bottom: l, width: c }) => ({ top: i + (l - i) * $l, bottom: l - (l - i) * $l, width: c })), o = Math.min(n, t + Cd);
  let s = Math.min(t, n), a = 1 / 0;
  for (let i = s; i <= o; i += 1) {
    const l = r.reduce((c, u) => u.top < i && u.bottom > i ? c + u.width : c, 0);
    if (!(l >= a) && (s = i, a = l, !l)) {
      const c = Math.min(...r.filter((u) => u.top >= i).map((u) => u.top), i + 10);
      return Math.min(n, Math.round((i + c) / 2));
    }
  }
  return s;
}
const lx = ".reader-layout-line, .textLayer span:not(.markedContent)";
function cx(e, t) {
  const n = e.getBoundingClientRect();
  return [...e.querySelectorAll(lx)].flatMap((r) => {
    if (r.closest(".reader-split")) return [];
    const o = r.getBoundingClientRect(), s = o.top - n.top, a = o.bottom - n.top;
    return o.width > 0 && a > t - 60 && s < t + 60 + Cd ? [{ top: s, bottom: a, width: o.width }] : [];
  });
}
const Od = 240, ux = 9, dx = 96, fx = 84, Dd = ".reader-margin, .reader-split, .reader-text-hover-layer";
function xs(e) {
  for (const t of e.querySelectorAll("canvas"))
    t.width = 0, t.height = 0;
  e.replaceChildren();
}
function Cl(e, t) {
  xs(t);
  for (const n of e.children) {
    if (n.matches(Dd)) continue;
    const r = n.cloneNode(!0), o = [n, ...n.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement);
    [r, ...r.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement).forEach((a, i) => {
      var l, c;
      (l = o[i]) != null && l.width && o[i].height && ((c = a.getContext("2d")) == null || c.drawImage(o[i], 0, 0));
    }), t.append(r);
  }
}
function hx({ y: e, foot: t, height: n, kind: r, closing: o, children: s, onClose: a, onGap: i }) {
  const l = N(null), c = N(null), u = N(null), [d, f] = I(null), [p, S] = I(0), [y, m] = I({ left: 0, width: 0 }), b = o ? 0 : p;
  Ie(() => {
    var P;
    const g = (P = l.current) == null ? void 0 : P.parentElement, k = g == null ? void 0 : g.closest(".reader-stage");
    if (!g || !k) return;
    const M = t ? t.y * n : e * n + ux;
    f(ix(cx(g, M), M, n));
    const T = g.getBoundingClientRect(), A = k.getBoundingClientRect();
    m({ left: A.left - T.left, width: A.width });
  }, [e, t == null ? void 0 : t.y, n]), Ie(() => {
    const g = c.current;
    if (!g || d === null) return;
    const k = () => S(g.offsetHeight), M = requestAnimationFrame(k);
    if (typeof ResizeObserver > "u") return () => cancelAnimationFrame(M);
    const T = new ResizeObserver(k);
    return T.observe(g), () => {
      cancelAnimationFrame(M), T.disconnect();
    };
  }, [d]), Ie(() => {
    var A;
    const g = (A = l.current) == null ? void 0 : A.parentElement, k = u.current;
    if (!g || !k || d === null) return;
    if (Cl(g, k), typeof MutationObserver > "u") return () => xs(k);
    let M = 0;
    const T = new MutationObserver((P) => {
      M || P.every(({ target: R }) => {
        var E;
        return R === g || ((E = R instanceof Element ? R : R.parentElement) == null ? void 0 : E.closest(Dd));
      }) || (M = requestAnimationFrame(() => {
        M = 0, Cl(g, k);
      }));
    });
    return T.observe(g, { childList: !0, subtree: !0, characterData: !0, attributes: !0, attributeFilter: ["class", "style", "width", "height"] }), () => {
      cancelAnimationFrame(M), T.disconnect(), xs(k);
    };
  }, [d]);
  const v = N(i);
  v.current = i, Ie(() => {
    var k;
    const g = (k = l.current) == null ? void 0 : k.parentElement;
    !g || d === null || (g.style.marginBottom = `calc(var(--reader-sheet-gap, 12px) + ${b}px)`, v.current({ at: d, height: b }));
  }, [d, b]), Ie(() => {
    var k;
    const g = (k = l.current) == null ? void 0 : k.parentElement;
    return () => {
      g == null || g.style.removeProperty("margin-bottom"), v.current(null);
    };
  }, []);
  const w = d !== null && p > 0 && !o;
  return D(() => {
    if (!w) return;
    const g = setTimeout(() => {
      var E, x;
      const k = (E = l.current) == null ? void 0 : E.closest(".reader-react-scroll-shell"), M = (x = c.current) == null ? void 0 : x.getBoundingClientRect();
      if (!k || !M) return;
      const T = k.getBoundingClientRect(), A = M.bottom - (T.bottom - fx), P = M.top - T.top - dx, R = P < 0 ? P : Math.min(A, P);
      (R > 0 || P < 0) && k.scrollBy({ top: R, behavior: "smooth" });
    }, Od);
    return () => clearTimeout(g);
  }, [w]), /* @__PURE__ */ $(
    "div",
    {
      ref: l,
      className: "reader-split",
      "data-kind": r,
      style: { top: d ?? 0, visibility: d === null ? "hidden" : void 0 },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-split-gap", style: { left: y.left, width: y.width, height: b }, children: /* @__PURE__ */ $(
          "div",
          {
            ref: c,
            className: "reader-split-note reader-margin-body",
            onPointerDown: (g) => g.stopPropagation(),
            onKeyDown: (g) => {
              g.key === "Escape" && (g.stopPropagation(), a());
            },
            children: [
              s,
              /* @__PURE__ */ h(G, { className: "reader-margin-word reader-split-close", onClick: a, children: "合上" })
            ]
          }
        ) }),
        t ? /* @__PURE__ */ h("span", { className: "reader-split-notch", "data-flat": b ? void 0 : "true", style: { left: `calc(${t.x * 100}% + 12px)` }, "aria-hidden": !0 }) : null,
        /* @__PURE__ */ h("div", { className: "reader-split-below", style: { height: d === null ? 0 : n - d }, onClick: (g) => {
          g.stopPropagation(), a();
        }, children: /* @__PURE__ */ h("div", { ref: u, className: "reader-split-copy", style: { top: -(d ?? 0), height: n }, inert: !0, "aria-hidden": !0 }) })
      ]
    }
  );
}
const en = 22, Ol = 3, mx = 14, px = 8, Dl = { start: -12, lane: 4, end: 21 }, gx = Sr(0);
function yx(e, t, n) {
  const [r, o] = I(gx);
  return Ie(() => {
    var c;
    const s = ((c = e.current) == null ? void 0 : c.parentElement) ?? null, a = () => o((u) => {
      const d = yu(s, n);
      return d.room === u.room && d.side === u.side && d.width === u.width ? u : d;
    });
    a();
    const i = s == null ? void 0 : s.closest(`.${pt}`);
    if (!i || typeof ResizeObserver > "u") return;
    const l = new ResizeObserver(() => oh(a));
    return l.observe(i), () => l.disconnect();
  }, [e, t, n]), r;
}
function bx(e) {
  const t = N(null), [n, r] = I(0);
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
function wx(e, t) {
  const [n, r] = I(() => /* @__PURE__ */ new Map()), o = N(() => {
  });
  return o.current = () => {
    var a;
    if (!t) return;
    const s = new Map([...((a = e.current) == null ? void 0 : a.querySelectorAll("[data-margin-key] > .reader-margin-head")) ?? []].map((i) => [i.parentElement.dataset.marginKey, i.offsetHeight]));
    r((i) => i.size === s.size && [...s].every(([l, c]) => i.get(l) === c) ? i : s);
  }, Ie(() => {
    o.current();
  }), D(() => {
    var s, a;
    (a = (s = document.fonts) == null ? void 0 : s.ready) == null || a.then(() => o.current());
  }, []), n;
}
function vx(e, t, n, r) {
  return e.filter((o) => o.page === t && (r || o.pane === n)).sort((o, s) => o.y - s.y);
}
function kx(e) {
  const t = N(null), [, n] = I(0);
  e && (t.current = e);
  const r = !e && t.current !== null;
  return D(() => {
    if (!r) return;
    const o = setTimeout(() => {
      t.current = null, n((s) => s + 1);
    }, Od + 20);
    return () => clearTimeout(o);
  }, [r]), t.current;
}
const Sx = 18;
function Tx(e, t, n, r) {
  const o = N({ entries: n, height: r });
  o.current = { entries: n, height: r }, D(() => {
    var i;
    const s = (i = e.current) == null ? void 0 : i.parentElement;
    if (!t || !s) return;
    const a = (l) => {
      var p, S;
      if (l.target.closest("a, button, input, textarea, .reader-margin, .reader-split") || ((S = (p = globalThis.getSelection) == null ? void 0 : p.call(globalThis)) == null ? void 0 : S.isCollapsed) === !1) return;
      const u = l.clientY - s.getBoundingClientRect().top, d = o.current.entries.find(({ y, foot: m }) => u >= y * o.current.height - 2 && u <= Math.max(y * o.current.height + Sx, ((m == null ? void 0 : m.y) ?? 0) * o.current.height + 2)), f = o.current.entries.find((y) => y.open);
      !d && !f || (l.stopPropagation(), d && d !== f ? d.toggle(!0) : f == null || f.toggle(!1));
    };
    return s.addEventListener("click", a), () => s.removeEventListener("click", a);
  }, [e, t]);
}
function Ex({ entries: e, height: t, width: n, names: r = !1 }) {
  const o = N(null), { room: s, side: a, width: i } = yx(o, n, r), l = e.find((g) => g.open) ?? null, c = s === "wide" ? (l == null ? void 0 : l.key) ?? null : null, [u, d] = bx(c), f = wx(o, s === "wide"), p = s === "split", [S, y] = I(null), m = kx(p ? l : null), [b, v] = I(null);
  Tx(o, p, e, t);
  const w = j(() => {
    const g = e.map(({ key: M, y: T }) => ({
      key: M,
      at: Math.max(0, Math.round(T * t) - Ol),
      height: M === c ? Math.max(en, d) + mx : s === "wide" ? Math.max(en, f.get(M) ?? en) + px : en
    })), k = p && b ? g.findIndex(({ key: M }) => M === (m == null ? void 0 : m.key)) : -1;
    return b && k >= 0 ? iw(g, { at: b.at, gap: b.height, open: k }) : c ? Ti(g, c) : lw(Ti(g), g, t);
  }, [e, t, c, d, p, b, m == null ? void 0 : m.key, s, f]);
  return /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ $(
      "div",
      {
        ref: o,
        className: "reader-margin",
        role: "group",
        "aria-label": "这一页的旁注",
        "data-room": s,
        "data-side": a,
        "data-open": c ? "true" : void 0,
        style: s === "wide" ? { width: i } : void 0,
        children: [
          s === "wide" ? /* @__PURE__ */ h("svg", { className: "reader-margin-wires", "aria-hidden": !0, children: e.map(({ key: g, y: k }, M) => /* @__PURE__ */ h("path", { "data-open": g === c ? "true" : void 0, "data-over": g === S ? "true" : void 0, d: cw(k * t + en / 2 - Ol, (w.get(g) ?? 0) + en / 2, { ...Dl, end: Dl.end - (M > 8 ? 7 : 0) }) }, g)) }) : null,
          e.map((g, k) => {
            const { key: M, kind: T, title: A, meta: P, label: R, away: E, toggle: x } = g, _ = g.open && (ns(s) || !E);
            return /* @__PURE__ */ $("div", { className: "reader-margin-item", "data-margin-key": M, "data-kind": T, "data-open": _ ? "true" : void 0, style: { top: w.get(M) }, onPointerEnter: () => y(M), onPointerLeave: () => y(null), children: [
              /* @__PURE__ */ $(
                G,
                {
                  className: "reader-margin-head",
                  "aria-expanded": _,
                  "aria-label": R,
                  title: s === "wide" ? void 0 : R,
                  onPointerDown: (O) => O.stopPropagation(),
                  onClick: () => !ns(s) && E ? E() : x(!_),
                  children: [
                    /* @__PURE__ */ h("span", { className: "reader-margin-number", children: k + 1 }),
                    s === "wide" && !_ ? /* @__PURE__ */ $("span", { className: "reader-margin-line", children: [
                      A,
                      P ? /* @__PURE__ */ h("span", { className: "reader-margin-meta", children: P }) : null
                    ] }) : null
                  ]
                }
              ),
              _ && !p ? /* @__PURE__ */ h(
                "div",
                {
                  ref: s === "wide" ? u : void 0,
                  className: "reader-margin-body",
                  onPointerDown: (O) => O.stopPropagation(),
                  onKeyDown: (O) => {
                    O.key === "Escape" && (O.stopPropagation(), x(!1));
                  },
                  children: g.body(s !== "wide")
                }
              ) : null
            ] }, M);
          })
        ]
      }
    ),
    p && m ? /* @__PURE__ */ h(
      hx,
      {
        y: m.y,
        foot: m.foot,
        height: t,
        kind: m.kind,
        closing: !l,
        onClose: () => m.toggle(!1),
        onGap: v,
        children: m.body(!1)
      },
      m.key
    ) : null
  ] });
}
function Mx(e, t, n = !1) {
  const r = e.flatMap(({ contribution: s }) => s.margin ?? []);
  if (!r.length) return [];
  const o = !n && e.some(({ contribution: s }) => s.rulerNames);
  return [{
    id: "margin",
    render: ({ page: s, pane: a, width: i, height: l }) => {
      if (n && !t && a === "source") return null;
      const c = vx(r, s, a, t || n);
      return c.length ? /* @__PURE__ */ h(Ex, { entries: c, width: i, height: l, names: o }) : null;
    }
  }];
}
function xx({ page: e, onRemove: t }) {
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
function Rx(e, t) {
  const { bookmarks: n, remove: r } = ro(e);
  return j(() => {
    if (!e || !n.length) return null;
    const o = new Set(n.map(({ page: s }) => s));
    return {
      id: "ribbon",
      render: ({ page: s, pane: a }) => o.has(s) && (t || a === "translated") ? /* @__PURE__ */ h(xx, { page: s, onRemove: r }) : null
    };
  }, [n, r, e, t]);
}
function Px() {
  const [e] = I(Cb), t = qb(e), n = zb(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function Ix(e, t, n) {
  const r = N(e);
  D(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function Nx(e, t, {
  translationVersions: n,
  bookmarks: r,
  regionHover: o,
  assistantPanel: s,
  closeAssistant: a,
  openAssistant: i,
  visiblePdfMode: l,
  changeWorkspace: c,
  jumpToBlockIn: u,
  zoomDocuments: d,
  editBlock: f,
  translatedPane: p,
  panelHost: S = null,
  goToPage: y,
  setNotesPinned: m
}) {
  const { session: b, panes: v } = e, w = N(e.currentPage);
  w.current = e.currentPage;
  const g = L(() => w.current, []), k = j(() => ({
    documentId: b.documentId || "",
    jobId: b.jobId,
    title: b.title || "",
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: b.regions,
    metadata: b.readerMetadata,
    bookmarks: r,
    pageCount: v.hudNumPages || 0,
    resetKey: e.viewStateKey,
    hoveredItemId: () => o.get().itemId,
    goToPage: y ?? e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: s,
    closePanel: a,
    openPanel: i,
    panelHost: S,
    notesPin: { on: e.shell.notesRoom > 0, fits: e.shell.notesFit, set: m },
    visibleMode: l,
    setWorkspace: c,
    jumpToBlock: u,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: d,
    editBlock: f,
    currentPage: g,
    translatedPane: p
  }), [
    b.documentId,
    b.jobId,
    b.title,
    n,
    b.regions,
    b.readerMetadata,
    r,
    v.hudNumPages,
    e.viewStateKey,
    o,
    e.goToPage,
    y,
    e.sourceOnly,
    e.liveTranslationAvailable,
    s,
    a,
    i,
    l,
    c,
    u,
    e.shell.shellEl,
    e.panes.primaryPane,
    d,
    f,
    S,
    p,
    e.shell.notesRoom,
    e.shell.notesFit,
    m
  ]), { contributionStore: M, contributions: T, reserveRight: A } = t, P = l !== "compare", R = e.shell.notesRoom > 0 && (P || v.mountTranslated), E = Rx(e.viewStateKey, P), x = j(
    () => [...Ob(T), ...Mx(T, P, R), ...E ? [E] : []],
    [T, P, R, E]
  ), _ = j(() => Hb(T), [T]), O = j(() => Fb(T), [T]), C = j(() => Db(T), [T]), H = Bb(T);
  return { readerApi: k, contributionStore: M, contributions: T, pageLayers: x, compareVersion: _, textMarks: O, menuSections: C, pointerTakenId: H, reserveRight: A };
}
function Ax() {
  try {
    return et().translationEdit ?? null;
  } catch {
    return null;
  }
}
const _x = "这本书正在处理（翻译或排版），处理完才能改。", Lx = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function $x({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const s = Ax(), a = `${e || ""}`.trim(), i = !!(s && a && r), l = Lg(a), c = !t || Bn(t), u = Fg(n), [d, f] = I(""), [p, S] = I(null), [y, m] = I(() => /* @__PURE__ */ new Map()), [b, v] = I(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [w, g] = I(() => /* @__PURE__ */ new Map()), [k, M] = I({ phase: "idle" }), T = N({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  D(() => {
    S(null), T.drafts.clear(), T.generation.current = null, g(/* @__PURE__ */ new Map()), M({ phase: "idle" });
  }, [a]), D(() => {
    if (f(""), !i || l || !s) return;
    let C = !1;
    return s.resolveOwnerJobId(a).then((H) => {
      C || f(`${H || a}`.trim() || a);
    }).catch(() => {
      C || f(a);
    }), () => {
      C = !0;
    };
  }, [i, l, s, a]), D(() => {
    if (m(/* @__PURE__ */ new Map()), !s || !d || !u || !c) return;
    let C = !1;
    return s.fetchRevisions(d).then((H) => {
      C || m(zg(H, u));
    }).catch(() => {
    }), () => {
      C = !0;
    };
  }, [s, d, u, c]);
  const A = k.phase === "running" && k.seenActive;
  D(() => {
    if (k.phase === "running") {
      if (!c) {
        A || M({ phase: "running", seenActive: !0 });
        return;
      }
      A && M(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [k.phase, A, c, t]);
  const P = j(() => {
    const C = new Map(y);
    if (b.renderedAt === u)
      for (const [H, q] of b.edits) C.set(H, q);
    return C;
  }, [y, b, u]), R = L((C) => {
    const H = `${C || ""}`.trim();
    H && S({ itemId: H, page: $g(H) });
  }, []), E = L(() => S(null), []), x = L((C, H) => {
    v((q) => {
      const Y = new Map(q.renderedAt === u ? q.edits : []);
      return Y.set(C, H), { renderedAt: u, edits: Y };
    }), g((q) => new Map(q).set(C, (q.get(C) || 0) + 1));
  }, [u]), _ = L(async () => {
    if (!(!s || !a || k.phase === "submitting" || k.phase === "running")) {
      M({ phase: "submitting" });
      try {
        await s.rerender(a), M({ phase: "running", seenActive: !1 }), await o();
      } catch (C) {
        M({ phase: "failed", message: (C == null ? void 0 : C.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [s, a, k.phase, o]), O = l ? Lx : !c || k.phase === "running" || k.phase === "submitting" ? _x : "";
  return j(() => ({
    available: i,
    blockedReason: O,
    port: s,
    ownerJobId: d,
    target: p,
    select: R,
    close: E,
    memory: T,
    pendingEdits: P,
    savedCounts: w,
    markSaved: x,
    rerender: k,
    startRerender: _
  }), [i, O, s, d, p, R, E, T, P, w, x, k, _]);
}
function Cx(e, t) {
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
function Ox(e, t, n) {
  const { session: r, sessionFiles: o } = e, s = $x({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), a = s.select, i = e.setModeKeepingPage, l = r.regions, c = s.memory.drafts, u = L((f, p) => {
    Wc(l, f) && (t === "source" && i("compare"), p != null && p.trim() && c.set(f, p), a(f));
  }, [l, a, t, i, c]);
  Cx(s.available ? u : null, n);
  const d = j(() => {
    if (!s.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [p, S] of s.savedCounts) f.set(p, (f.get(p) || 0) + S);
    return f;
  }, [e.revisedBlocks, s.savedCounts]);
  return { blockEdit: s, editBlock: u, revisedBlocks: d };
}
const Dx = 3e3;
function Bx({ documentId: e, ready: t, onMade: n }) {
  const [r, o] = I("idle"), [s, a] = I(""), [i, l] = I(null), [c, u] = I(null), d = N(n);
  d.current = n;
  const f = N(e);
  f.current = e, D(() => {
    o("idle"), a(""), l(null), u(null);
  }, [e]), D(() => {
    var m, b;
    if (!t || !e) return;
    let y = !1;
    return (b = (m = Nt()) == null ? void 0 : m.study) == null || b.pending(e).then((v) => {
      y || !v || (l((w) => w ?? v), o("making"));
    }).catch(() => {
    }), () => {
      y = !0;
    };
  }, [e, t]), D(() => {
    if (!i) return;
    let y = !1, m;
    const b = async () => {
      var w, g;
      const v = await (((g = (w = Nt()) == null ? void 0 : w.study) == null ? void 0 : g.state(i.jobIds)) ?? Promise.resolve("failed")).catch(() => "running");
      if (!y) {
        if (v === "running") {
          m = setTimeout(b, Dx);
          return;
        }
        if (l(null), v === "failed") {
          o("failed"), a("学习版没生成成");
          return;
        }
        o("idle"), u(i), d.current(i);
      }
    };
    return b(), () => {
      y = !0, clearTimeout(m);
    };
  }, [i]);
  const p = L(() => {
    var m;
    const y = (m = Nt()) == null ? void 0 : m.study;
    !y || !e || (o("making"), a(""), y.start(e).then((b) => {
      f.current === e && l(b);
    }, (b) => {
      f.current === e && (o("failed"), a((b == null ? void 0 : b.message) || "学习版没生成成"));
    }));
  }, [e]), S = L(() => {
    o((y) => y === "failed" ? "idle" : y), a("");
  }, []);
  return { phase: r, error: s, made: c, start: p, dismiss: S };
}
function Fx({ study: e, readingVersionId: t }, n) {
  return !!e && (e.jobIds.includes(n) || t === e.versionId);
}
function zx() {
  var t;
  const e = (t = globalThis.document) == null ? void 0 : t.activeElement;
  return !!(e != null && e.closest("input, textarea, [contenteditable='true']"));
}
function Hx({ documentId: e, jobId: t, versions: n, page: r, mode: o, translated: s }) {
  var _;
  const a = N(r);
  a.current = r;
  const { currentVersionId: i, loaded: l } = n, [c, u] = I(!1), [d, f] = I(""), [p, S] = I(!1), y = N(0), m = N(!1);
  D(() => {
    y.current += 1, m.current = !1, u(!1), f(""), S(!1);
  }, [e, t]), D(() => {
    o !== "translated" && (m.current = !1);
  }, [o]);
  const b = s && l && !!e && !!((_ = Nt()) != null && _.study), v = Bx({
    documentId: e,
    ready: b && !n.study,
    onMade: (O) => {
      m.current && !zx() ? k(!0, O) : S(!0), m.current = !1;
    }
  }), w = n.study ?? v.made, g = Fx({ study: w, readingVersionId: n.readingVersionId }, t), k = (O, C) => {
    const H = Nt();
    if (!H) return;
    const q = ++y.current;
    u(!0), f(""), S(!1), (async () => {
      const Q = i !== C.versionId, ee = O ? C.versionId : Q ? i : xf(e), Z = await H.resolveJob(e, ee);
      if (!Z) throw new Error(O ? "学习版还没生成好。" : "没有能读的译文。");
      return await H.select(e, ee), O && Q && Rf(e, i), Z;
    })().then((Q) => {
      var Z, fe;
      if (q !== y.current) return;
      u(!1);
      const ee = (Z = globalThis.location) == null ? void 0 : Z.href;
      ee && ((fe = globalThis.history) == null || fe.replaceState(globalThis.history.state, "", Nu(ee, Q, a.current)));
    }).catch((Q) => {
      q === y.current && (u(!1), f((Q == null ? void 0 : Q.message) || "换不过去，请稍后再试。"));
    });
  }, { phase: M, start: T, dismiss: A } = v, P = L((O) => {
    if (O || (S(!1), A()), !w) {
      m.current = O, O && M !== "making" && T();
      return;
    }
    O !== g && !c && k(O, w);
  }, [e, w, i, g, c, M, T, A]), R = w ? p && !g ? "fresh" : "ready" : M === "idle" ? "none" : M, E = !!w || b, x = d || v.error;
  return j(() => E ? { on: g, busy: c, error: x, state: R, choose: P } : null, [E, g, c, x, R, P]);
}
const Ux = "reader-finder-input";
function jx(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function Wx(e, t = typeof window > "u" ? null : window) {
  D(() => {
    if (!t) return;
    const n = (r) => {
      var s, a;
      if (!jx(r)) return;
      const o = (s = t.document) == null ? void 0 : s.activeElement;
      (a = o == null ? void 0 : o.classList) != null && a.contains(Ux) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const Bd = "retainpdf.reader.sidebar.v1", qx = ["search", "bookmarks", "visited", "issues"], Kx = 900;
function Xx() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Bd)) || "{}");
    return { tab: qx.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function Vx(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Bd, JSON.stringify(e));
  } catch {
  }
}
function Yx() {
  const e = `(min-width: ${Kx}px)`, [t, n] = I(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function Jx(e, t) {
  const [n] = I(Xx), [r, o] = I(null), [s, a] = I(n.tab), l = Yx(), c = L((M) => {
    o(M), M && a(M);
  }, []);
  D(() => {
    Vx({ tab: r || s });
  }, [r, s]);
  const u = L(() => o((M) => M ? null : s), [s]), d = L((M) => {
    o((T) => T === M ? null : M), a(M);
  }, []), [f, p] = I(""), [S, y] = I("");
  D(() => {
    const M = f.replace(/\s+/gu, " ").trim(), T = window.setTimeout(() => y(M), M ? 150 : 0);
    return () => window.clearTimeout(T);
  }, [f]);
  const [m, b] = I(0), v = L(() => {
    c("search"), b((M) => M + 1);
  }, [c]);
  Wx(v);
  const w = L(() => {
    l || o(null);
  }, [l]), g = L((M) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: M }), w();
  }, [e.jumpToAnchor, w, t]), k = L((M) => {
    t == null || t("书签"), e.goToPage(M), w();
  }, [e.goToPage, w, t]);
  return {
    finder: r,
    setFinder: c,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: l,
    findQuery: f,
    setFindQuery: p,
    findTerm: S,
    findFocus: m,
    jumpFromFinder: g,
    jumpToPageFromFinder: k
  };
}
const Gx = 1500, Zx = 30, Qx = 450, Bl = { back: [], forward: [], visited: [] };
function Fd(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, Zx);
}
function eR(e, t, n) {
  const r = Fd(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function tR(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: s, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: s }
  };
}
function nR(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function rR({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = I(Bl), s = N({ shellEl: e, pane: t, history: r });
  s.current = { shellEl: e, pane: t, history: r };
  const a = N(0), i = N(0), l = N(null);
  D(() => {
    o(Bl), a.current = 0;
  }, [n]), D(() => () => {
    l.current != null && window.clearTimeout(l.current);
  }, []);
  const c = L(() => rn(s.current.shellEl, s.current.pane), []), u = L((y) => Ft(s.current.shellEl, y, "auto", s.current.pane), []), d = L((y) => {
    if (i.current) return;
    const m = c();
    if (!m) return;
    const b = Date.now(), v = b - a.current < Gx;
    a.current = b, o((w) => eR(w, { ...m, at: b, source: "跳走前" }, v)), l.current != null && window.clearTimeout(l.current), l.current = window.setTimeout(() => {
      l.current = null;
      const w = c();
      w && !i.current && o((g) => ({ ...g, visited: Fd(g.visited, { ...w, at: Date.now(), source: y }) }));
    }, Qx);
  }, [c]), f = L((y, m) => (...b) => {
    d(y), m(...b);
  }, [d]), p = L((y) => {
    const m = c();
    if (!m) return !1;
    const b = tR(s.current.history, { ...m, at: Date.now(), source: "跳走前" }, y);
    return !b || !u(b.to) ? !1 : (a.current = 0, o(b.history), !0);
  }, [c, u]);
  D(() => {
    const y = (m) => {
      !m.altKey || m.metaKey || m.ctrlKey || m.shiftKey || m.defaultPrevented || m.key !== "ArrowLeft" && m.key !== "ArrowRight" || nR(m.target) || p(m.key === "ArrowLeft" ? "back" : "forward") && m.preventDefault();
    };
    return window.addEventListener("keydown", y), () => window.removeEventListener("keydown", y);
  }, [p]);
  const S = L(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: p, here: c, restore: u, pause: S };
}
const oR = 250, sR = 6, aR = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function iR(e) {
  const [t, n] = I(null), r = N(e);
  return r.current = e, D(() => {
    let o = null, s = null, a = null, i = !1, l = null;
    const c = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (c(), s = null, !a) return;
      const { from: m, release: b } = a;
      a = null;
      let v = 0;
      const w = () => {
        if (!r.current.restore(m) && v < 6) {
          v += 1, requestAnimationFrame(w);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(m), b();
        });
      };
      w(), n(null), i = !0, l != null && window.clearTimeout(l), l = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (m) => {
      var v, w;
      if (m.button !== 0 || m.pointerType === "touch" || m.metaKey || m.ctrlKey || m.shiftKey || m.altKey) return;
      const b = (w = (v = m.target) == null ? void 0 : v.closest) == null ? void 0 : w.call(v, aR);
      b && (b.classList.contains("reader-xref") && m.preventDefault(), s = { x: m.clientX, y: m.clientY, target: b }, c(), o = window.setTimeout(() => {
        var M, T;
        o = null;
        const g = r.current.here();
        if (!s || !g) return;
        const k = r.current.pause();
        a = { from: g, release: k }, n(g.page), (T = (M = window.getSelection) == null ? void 0 : M.call(window)) == null || T.removeAllRanges(), s.target.click();
      }, oR));
    }, f = (m) => {
      !s || a || Math.hypot(m.clientX - s.x, m.clientY - s.y) > sR && (c(), s = null);
    }, p = () => {
      a ? u() : (c(), s = null);
    }, S = (m) => {
      i && (i = !1, m.preventDefault(), m.stopPropagation());
    }, y = (m) => {
      m.key === "Escape" && a && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", p, !0), window.addEventListener("pointercancel", p, !0), window.addEventListener("blur", p), window.addEventListener("click", S, !0), window.addEventListener("keydown", y, !0), () => {
      c(), l != null && window.clearTimeout(l), a == null || a.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", p, !0), window.removeEventListener("pointercancel", p, !0), window.removeEventListener("blur", p), window.removeEventListener("click", S, !0), window.removeEventListener("keydown", y, !0);
    };
  }, []), { peekingFrom: t };
}
function lR({ page: e }) {
  return e ? /* @__PURE__ */ $("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function cR(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : zs(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function uR(e, t) {
  return t === null || e !== t;
}
function dR(e, t) {
  const { boot: n } = e, r = N(null), o = N(null);
  D(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const s = Ze(e.viewStateKey), a = cR({
          savedMode: s == null ? void 0 : s.mode,
          sourceViewOnly: t,
          viewportWidth: Fs()
        });
        o.current = a.auto ? a.mode : null, a.mode && a.mode !== e.mode && e.setModeKeepingPage(a.mode);
        return;
      }
      uR(e.mode, o.current) && (o.current = null, Pt(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const fR = [];
function hR(e) {
  const { sessionFiles: t } = e, [n, r] = I({}), o = N({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const s = L((m, b) => {
    r((v) => ({ ...v, [b]: { url: o.current[b], nodes: m } }));
  }, []), a = j(() => {
    const m = n.source;
    if (m && m.url === t.sourceUrl && m.nodes.length) return m.nodes;
    const b = n.translated;
    return b && b.url === t.translatedUrl && b.nodes.length ? b.nodes : fR;
  }, [n, t.sourceUrl, t.translatedUrl]), i = N({}), [l, c] = I(0), u = L((m, b) => {
    i.current[b] = { url: o.current[b], pdf: m }, c((v) => v + 1);
  }, []), [d, f] = I(null), p = L((m) => f(m), []), S = L(() => f(null), []);
  D(() => f(null), [e.viewStateKey]);
  const y = j(() => {
    const m = (b, v) => {
      const w = i.current[b];
      return w && w.url === v ? w.pdf : null;
    };
    return { source: m("source", t.sourceUrl), translated: m("translated", t.translatedUrl) };
  }, [l, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: a, onPdfOutline: s, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: p, closeZoom: S, zoomDocuments: y };
}
const zd = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], ka = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], WP = (e) => {
  var t;
  return ((t = zd.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, qP = (e) => {
  var t;
  return ((t = ka.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, mR = Us.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ h("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), Fl = zd.map(({ key: e, label: t }) => ({ value: e, label: t })), zl = ka.map(({ key: e, label: t }) => ({ value: e, label: t }));
function pR({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
  const [s, a] = I(!1), i = N(null);
  return D(() => {
    if (!s) return;
    const l = (u) => {
      var d;
      u.target instanceof Node && ((d = i.current) != null && d.contains(u.target)) || a(!1);
    }, c = (u) => {
      u.key === "Escape" && (u.preventDefault(), u.stopImmediatePropagation(), a(!1));
    };
    return document.addEventListener("pointerdown", l, !0), window.addEventListener("keydown", c, !0), () => {
      document.removeEventListener("pointerdown", l, !0), window.removeEventListener("keydown", c, !0);
    };
  }, [s]), /* @__PURE__ */ $("div", { ref: i, className: "reader-book-paper", children: [
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": s, "aria-pressed": s, onClick: () => a((l) => !l), children: /* @__PURE__ */ h(Zf, { ...ke, "aria-hidden": !0 }) }),
    s ? /* @__PURE__ */ $("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ h(ao, { label: "纸", value: e, options: mR, columns: Us.length, onChange: t }),
      /* @__PURE__ */ $("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ h(ao, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: Fl, columns: Fl.length, onChange: (l) => o({ window: l }) }),
        /* @__PURE__ */ h(ao, { label: "灯", value: r ? n.lamp : "", options: zl, columns: zl.length, onChange: (l) => o({ lamp: l }) })
      ] })
    ] }) : null
  ] });
}
function Hd() {
  const e = tr();
  return j(() => {
    var n, r, o, s;
    const t = e.flatMap(({ contribution: a }) => a.book ?? []);
    return {
      ink: ((n = t.find((a) => a.ink)) == null ? void 0 : n.ink) ?? null,
      marker: ((r = t.find((a) => a.marker)) == null ? void 0 : r.marker) ?? null,
      notes: ((o = t.find((a) => a.notes)) == null ? void 0 : o.notes) ?? null,
      words: ((s = t.find((a) => a.words)) == null ? void 0 : s.words) ?? (() => null),
      paint: (a, i) => t.flatMap((l) => {
        var c;
        return [...((c = l.paint) == null ? void 0 : c.call(l, a, i)) ?? []];
      })
    };
  }, [e]);
}
const gR = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function yR({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: s, light: a, onLight: i, paper: l, onPaper: c, shut: u, onShut: d }) {
  const { ink: f, notes: p } = Hd();
  return f ? /* @__PURE__ */ $("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ h(Hu, { ink: f, titles: gR }),
    t || !p ? null : /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => s(!o), children: /* @__PURE__ */ h(rc, { ...ke, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ h(oc, { ...ke, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ h(Qf, { ...ke, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ h(eh, { ...ke, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(pR, { paper: l, onPaper: c, light: a, lit: n, onLight: i }),
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ h(th, { ...ke, "aria-hidden": !0 }) })
  ] }) : null;
}
const bR = 120, Hl = 12, wR = [
  ".reader-workspace-start",
  ".reader-workspace-tabs",
  ".reader-corner-menu",
  ".reader-book-tray",
  ".reader-bottombar",
  ".reader-bottombar-start",
  ".reader-bottombar-center",
  ".reader-bottombar-end"
].join(", ");
function yr(e, t, n) {
  let r = 0;
  for (let o = 0; o < e.length; o++) {
    const [s, a] = e[o], [i, l] = e[(o + 1) % e.length], c = Math.sign((i - s) * (n - a) - (l - a) * (t - s));
    if (c && r && c !== r) return !1;
    r || (r = c);
  }
  return r !== 0;
}
function vR(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > Hl && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > Hl) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, s = e.top + (e.bottom - e.top) * r / 8;
    if (yr(t, o, e.top) || yr(t, o, e.bottom) || yr(t, e.left, s) || yr(t, e.right, s)) return !0;
  }
  return !1;
}
function kR(e, t, n) {
  const r = () => e.querySelectorAll(wR);
  let o;
  const s = () => {
    o = void 0;
    const a = n();
    if (!a) return;
    const { left: i, top: l } = t.getBoundingClientRect(), c = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - l, right: d.right - i, bottom: d.bottom - l };
      return [u, vR(f, a.book, a.things)];
    });
    for (const [u, d] of c) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(s, bR));
    },
    stop: () => {
      clearTimeout(o);
      for (const a of r()) a.removeAttribute("data-over");
    }
  };
}
const SR = 5, No = [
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
], Ul = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };
function TR({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: s, sheet: a, onSheet: i, onFrame: l }) {
  const c = N(null), u = N(null), d = a ? "pad" : eo(t);
  D(() => {
    const g = () => {
      var M, T;
      const k = new Map((((M = e.current) == null ? void 0 : M.desk.spots()) ?? []).map((A) => [A.key, A]));
      for (const A of ((T = c.current) == null ? void 0 : T.querySelectorAll("[data-desk]")) ?? []) {
        const P = k.get(A.dataset.desk ?? "");
        if (A.hidden = !P, !P) continue;
        const R = `translate(${(P.x - P.w / 2).toFixed(1)}px, ${(P.y - P.h / 2).toFixed(1)}px) rotate(${P.turn.toFixed(3)}rad)`;
        A.style.transform !== R && Object.assign(A.style, { transform: R, width: `${P.w.toFixed(1)}px`, height: `${P.h.toFixed(1)}px` });
      }
    };
    return g(), l(g);
  }, [l, e, s]), D(() => {
    var g;
    return (g = e.current) == null ? void 0 : g.desk.lay(s);
  }, [e, s]), D(() => {
    var g, k;
    (g = e.current) == null || g.desk.hold(d), (t == null ? void 0 : t.tool) === "pen" && d !== t.color && ((k = e.current) != null && k.desk.on) && t.setColor("danger");
  }, [e, d, t]), D(() => {
    const g = () => {
      var R;
      const M = c.current;
      if (!M) return;
      const [T, A, P] = cs("var(--bg)", M);
      (R = e.current) == null || R.desk.dress(Object.fromEntries(Qr.map((E) => [E, cs(`var(--${E})`, M)])), T + A + P < 300);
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
    i(!1), t && Fu(t, g === "cup" ? null : g);
  }, p = (g) => {
    const k = c.current.getBoundingClientRect();
    return [g.clientX - k.left, g.clientY - k.top];
  }, S = (g) => (k) => {
    var R;
    const M = (R = e.current) == null ? void 0 : R.desk;
    if (k.button > 0 || !M) return;
    k.currentTarget.setPointerCapture(k.pointerId);
    const [T, A] = p(k), P = M.footOf(g);
    u.current = { thing: g, x: T, y: A, dx: P[0] - T, dy: P[1] - A, moved: !1 };
  }, y = (g) => {
    var A, P, R;
    const k = u.current, [M, T] = p(g);
    if (!k || !g.buttons) {
      const E = v(g.currentTarget.dataset.desk ?? "", [M, T]);
      g.currentTarget.title = w(E), (A = e.current) == null || A.desk.hover(E);
      return;
    }
    !k.moved && Math.hypot(M - k.x, T - k.y) < SR || (k.moved = !0, (P = c.current) == null || P.setAttribute("data-dragging", "true"), (R = e.current) == null || R.desk.drag(k.thing, M + k.dx, T + k.dy));
  }, m = () => {
    var g, k, M;
    (g = c.current) == null || g.removeAttribute("data-dragging"), (k = u.current) != null && k.moved && ((M = e.current) == null || M.desk.settle(u.current.thing));
  }, b = (g) => () => {
    const k = u.current;
    u.current = null, k != null && k.moved || f(k ? v(g, [k.x, k.y]) : g);
  }, v = (g, [k, M]) => {
    var T, A;
    return ((T = No.find((P) => P.key === g)) == null ? void 0 : T.thing) === "cup" ? ((A = e.current) == null ? void 0 : A.desk.penAt(k, M)) ?? g : g;
  }, w = (g) => {
    var k;
    return g === "lamp" || g === "shade" ? `${n ? Ul[r][1] : Ul[r][0]}（按住能挪）` : d && (g === d || g === "cup") ? "放回去（Esc）" : ((k = No.find((M) => M.key === g)) == null ? void 0 : k.title) ?? "";
  };
  return /* @__PURE__ */ h("div", { ref: c, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: No.filter(({ thing: g }) => g === "pad" ? s : t || g === "lamp").map(({ key: g, thing: k, label: M }) => {
    var A;
    const T = k === "lamp";
    return /* @__PURE__ */ h(
      G,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": g,
        "aria-label": g === "lamp" ? (A = ka.find((P) => P.key === r)) == null ? void 0 : A.label : M || void 0,
        "aria-hidden": M ? void 0 : !0,
        tabIndex: M ? void 0 : -1,
        "aria-pressed": T ? n : g === "cup" ? void 0 : d === g,
        title: w(g),
        onPointerDown: S(k),
        onPointerMove: y,
        onPointerUp: m,
        onPointerCancel: m,
        onPointerLeave: () => {
          var P;
          return (P = e.current) == null ? void 0 : P.desk.hover(null);
        },
        onClick: b(g)
      },
      g
    );
  }) });
}
function ER({ stage: e, onFrame: t }) {
  var u;
  const n = (u = tt()) == null ? void 0 : u.regions, [r, o] = I(null);
  if (D(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [s, a, i, l] = r.line, c = _d(n, r.page);
  return /* @__PURE__ */ $("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ h("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - s, l - a), transform: `translate(${s}px, ${a}px) rotate(${Math.atan2(s - i, l - a)}rad)` } }),
    /* @__PURE__ */ $("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ h("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      c ? /* @__PURE__ */ h("span", { children: c }) : null
    ] })
  ] });
}
function MR({ stage: e, bookmarks: t, onFrame: n }) {
  const r = N(null), o = t.map(({ page: a }) => a).join();
  D(() => {
    var a;
    (a = e.current) == null || a.setFlags(o ? o.split(",").map(Number) : []);
  }, [e, o]), D(() => {
    const a = () => {
      var i, l;
      for (const c of ((i = r.current) == null ? void 0 : i.querySelectorAll("[data-flag]")) ?? []) {
        const u = (l = e.current) == null ? void 0 : l.flagBox(c.dataset.flag);
        if (c.hidden = !u, !u) continue;
        const d = `translate(${(u.l - 3).toFixed(1)}px, ${(u.t - 3).toFixed(1)}px)`;
        c.style.transform !== d && Object.assign(c.style, { transform: d, width: `${(u.r - u.l + 6).toFixed(1)}px`, height: `${Math.max(0, u.b - u.t + 3).toFixed(1)}px` });
      }
    };
    return a(), n(a);
  }, [e, n, o]);
  const s = (a) => () => {
    var i;
    return (i = e.current) == null ? void 0 : i.raiseFlag(a);
  };
  return /* @__PURE__ */ h("div", { ref: r, className: "reader-book-desk", role: "group", "aria-label": "书签", children: t.map(({ page: a, label: i }) => {
    const l = `b${a}`, c = `第 ${a} 页${i ? ` · ${i}` : ""}`;
    return /* @__PURE__ */ h(
      G,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-flag": l,
        "aria-label": `书签：${c}`,
        title: c,
        onPointerEnter: s(l),
        onPointerLeave: s(null),
        onFocus: s(l),
        onBlur: s(null),
        onClick: () => {
          var u;
          return (u = e.current) == null ? void 0 : u.openAt(a);
        }
      },
      l
    );
  }) });
}
const Ye = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, br = 0.03, xR = 5e-3, Ao = { wide: 0.03, high: 0.034 }, Ud = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', Sa = (e) => !e.source && !e.anchor.selectedText, RR = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function jd(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const PR = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function Wd(e, t, n = (Ye.wide - 2 * Ye.pad) / Ye.font, r = Ye.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let l = "";
    for (const c of i.match(PR) ?? []) {
      if (!l || t((l + c).trimEnd()) <= n) {
        for (l += c; t(l.trimEnd()) > n && [...l].length > 1; ) {
          let u = [...l].length - 1;
          for (; u > 1 && t([...l].slice(0, u).join("")) > n; ) u -= 1;
          o.push([...l].slice(0, u).join("")), l = [...l].slice(u).join("");
        }
        continue;
      }
      o.push(l.trimEnd()), l = c.trimStart();
    }
    if (o.push(l.trimEnd()), o.length > r) break;
  }
  if (o.length <= r) return o;
  const s = o.slice(0, r);
  let a = [...s[r - 1]];
  for (; a.length && t(`${a.join("")}…`) > n; ) a = a.slice(0, -1);
  return s[r - 1] = `${a.join("")}…`, s;
}
const Xn = (e, t, n) => Math.min(Math.max(e, t), Math.max(t, n));
function qd(e, t, n) {
  const r = (2 * Ye.pad + Math.max(Ye.minLines, t) * Ye.font * Ye.line) / n, o = e ?? { x: 1 - Ye.wide / 2 - 0.02, y: 0.04 };
  return { x: Xn(o.x - Ye.wide / 2, 0, 1 - Ye.wide), y: Xn(o.y, 0, 1 - r), w: Ye.wide, h: r };
}
function Kd(e, t, n) {
  const r = Ao.high / t;
  return { x: n ? 1 - Ao.wide : 0, y: Xn(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: Ao.wide, h: r };
}
function IR({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: s = null, moved: a = null, pointed: i = null, up: l = () => 0 }) {
  const c = [];
  for (const u of e) {
    const d = (a == null ? void 0 : a.id) === u.id;
    if (u.id === s || (d ? a.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!Sa(u)) {
      c.push({ id: u.id, kind: "tab", lines: [], box: Kd(u.anchor.point, n, r), ...f });
      continue;
    }
    const p = Wd(jd(u.body), o), S = qd(d ? a : u.anchor.point, p.length, n), y = l(u.id), m = y > 0 ? { up: y, box: { ...S, h: Math.max(xR / n, S.h * Math.cos(y * Math.PI / 2)) } } : { box: S, corner: { x: S.x + S.w - br, y: S.y + S.h - br / n, w: br, h: br / n } };
    c.push({ id: u.id, kind: "sheet", lines: p, ...m, ...d ? { lifted: d } : {}, ...f });
  }
  return c.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function NR(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: s }) => {
    const a = r === "tab" || s ? 0.012 : 0;
    return t >= o.x - a && t <= o.x + o.w + a && n >= o.y - a && n <= o.y + o.h + a;
  }) ?? null;
}
function AR({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function _R(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: Xn(e.x, 0, 1), y: Xn(e.y, 0, 1) },
    selectedText: ""
  };
}
let wr;
const vr = /* @__PURE__ */ new Map();
function Xd(e) {
  const t = vr.get(e);
  if (t !== void 0) return t;
  if (wr ?? (wr = document.createElement("canvas").getContext("2d")), !wr) return [...e].length;
  wr.font = `100px ${Ud}`;
  const n = wr.measureText(e).width / 100;
  return vr.size > 5e3 && vr.clear(), vr.set(e, n), n;
}
const jl = 900;
class LR {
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
      this.host.insertBefore(s.slot, (a == null ? void 0 : a.slot) ?? null), s.slot.style.left = `${o % 2 * (jl + 40)}px`, s.pieces = CR(s.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = jl / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), s = document.createElement("div");
    s.className = "reader-book-flat-page", s.setAttribute(Ce, `${t}`), s.setAttribute(Le, this.pane), s.style.width = `${o.width}px`, s.style.height = `${o.height}px`;
    const a = document.createElement("div");
    a.className = "textLayer", a.style.setProperty("--scale-factor", `${r}`), s.append(a);
    const i = await n.getTextContent();
    return await new Dn.TextLayer({ textContentSource: i, container: a, viewport: o }).render(), { page: t, slot: s, width: o.width, height: o.height, pieces: [] };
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
      const l = i.bottom - i.top;
      return s >= i.left - l && s <= i.right + l && a >= i.top - 0.6 * l && a <= i.bottom + 0.6 * l;
    });
  }
  /** 这一处压着 pattern 认的词。 */
  onWord(t, n, r, o) {
    const s = this.pages.get(t);
    if (!s || !o) return !1;
    const { left: a, top: i } = s.slot.getBoundingClientRect();
    return !!rd(s.slot, o, a + n * s.width, i + r * s.height);
  }
  /** 离这一处最近的字缝。同一行里先认近的那一段（双栏时不跳到另一栏），没有同一行的再认上下最近的。 */
  caretAt(t, n, r) {
    const o = this.pages.get(t);
    if (!(o != null && o.pieces.length)) return null;
    const s = n * o.width, a = r * o.height;
    let i = null, l = 1 / 0;
    for (const c of o.pieces) {
      const u = Math.max(0, c.left - s, s - c.right), d = Math.max(0, c.top - a, a - c.bottom), f = d === 0 && u < o.width / 4 ? u / 100 : u + 3 * d;
      f < l && ([i, l] = [c, f]);
    }
    return i ? { node: i.node, offset: OR(i.node, o.slot.getBoundingClientRect().left + s) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [s, a] = $R(o.node.data, o.offset);
    return { start: { node: o.node, offset: s }, end: { node: o.node, offset: a } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function $R(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: s, isWordLike: a } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < s + o.length) return a === !1 && !o.trim() ? [s, s] : [s, s + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function Wl(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function CR(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const s = o.parentElement.getBoundingClientRect();
    s.width < 0.5 || n.push({ node: o, left: s.left - t.left, top: s.top - t.top, right: s.right - t.left, bottom: s.bottom - t.top });
  }
  return n;
}
function OR(e, t) {
  var l;
  const n = document.createRange(), r = (c) => (n.setStart(e, 0), n.setEnd(e, c), n.getBoundingClientRect().right);
  let o = 0, s = e.length;
  for (; s - o > 1; ) {
    const c = o + s >> 1;
    r(c) <= t ? o = c : s = c;
  }
  const a = o ? r(o) : ((l = e.parentElement) == null ? void 0 : l.getBoundingClientRect().left) ?? 0, i = t > (a + r(s)) / 2 ? s : o;
  return /[\uDC00-\uDFFF]/.test(e.data[i] ?? "") ? i + 1 : i;
}
const DR = 420, _o = 3, Lo = 9, Vd = 5, BR = 16, FR = 28, zR = 34, ql = (e) => e.pointerType === "mouse" ? Vd : BR;
class HR {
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
      const f = this.doing.kind === "maybe" || this.doing.kind === "edge" ? this.doing.down : null, p = this.doing.kind === "draw";
      if (!f && !p || (this.drop(), p)) return;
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
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], ql(t))) {
      tn(), this.doing = { kind: "edge", id: a, down: t };
      return;
    }
    const l = this.stage.inTheAir && !i || this.stage.pointers.size ? null : this.stage.spotAt(t.clientX, t.clientY);
    if (l && (o != null && o.sheet)) {
      tn(), this.doing = { kind: "stick", id: a };
      return;
    }
    const c = l && !s ? o == null ? void 0 : o.at(l) : null;
    if (l && c) {
      tn(), this.doing = { kind: "note", id: a, note: c, flip: !!c.up || AR(c, l.x, l.y), grab: [l.x - c.box.x - c.box.w / 2, l.y - c.box.y], moved: !1 };
      return;
    }
    if (l && s && n) {
      if (tn(), s === "eraser") {
        this.doing = { kind: "erase", id: a, strokes: [], highlights: [] }, this.erase(l);
        return;
      }
      if (s === "highlighter" && r && this.text.onText(l.page, l.x, l.y)) {
        const f = this.text.wordAt(l.page, l.x, l.y);
        if (f) {
          this.doing = { kind: "select", id: a, page: l.page, from: f, words: !0, mark: !0 }, $o(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: a, page: l.page }, this.live = { page: l.page, stroke: { pane: this.tools().pane, tool: s, color: s === "highlighter" ? "gold" : n.color, width: us[s], points: [[l.x, l.y]] } }, this.changed();
      return;
    }
    if (!s) {
      const f = t.pointerType !== "mouse" ? this.gripAt(t.clientX, t.clientY) : null;
      if (f) {
        this.doing = { kind: "select", id: a, ...f, words: !1, mark: !1 };
        return;
      }
    }
    const u = tn(), d = l && !s && this.text.onText(l.page, l.x, l.y) ? this.text.caretAt(l.page, l.x, l.y) : null;
    if (l && d) {
      const f = { kind: "maybe", id: a, down: t, page: l.page, from: d, quiet: u };
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(l), DR)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > _o && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? _o : Lo)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "edge") {
      if (this.stage.pointEdge([t.clientX, t.clientY], ql(t), FR) || !this.stage.hitPage(t.clientX, t.clientY)) return;
      this.doing = null, this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    if (n.kind === "stick" || n.kind === "idle" || n.kind === "cover") return;
    if (n.kind === "note") {
      const s = t.pointerType === "mouse" ? _o : Lo;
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
        s.points = Wu(s.points, Kl(r.x), Kl(r.y)), this.changed();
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
      !r && o <= Lo && this.stage.onCover(t.clientX, t.clientY) && this.stage.unshut(), this.dragged = !0;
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
      n.mark && !r && o ? this.mark(o) : (n.mark || r) && tn();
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
    if (n.pointEdge([t.clientX, t.clientY], Vd)) {
      n.hover.target = 0, r.cursor = "pointer";
      return;
    }
    const { ink: o, marker: s, pane: a, notes: i } = this.tools(), l = !!(o != null && o.tool || i != null && i.sheet);
    l && (n.hover.target = 0);
    const c = (l ? n.flying : n.inTheAir) ? null : n.spotAt(t.clientX, t.clientY);
    if (i != null && i.sheet) {
      r.cursor = n.desk.follows ? "none" : c ? "copy" : "default";
      return;
    }
    if (!(o != null && o.tool) && c && (i != null && i.at(c))) {
      n.hover.target = 0, r.cursor = "pointer";
      return;
    }
    if (o != null && o.tool) {
      r.cursor = n.desk.follows ? "none" : c ? o.tool === "eraser" ? "cell" : "crosshair" : "default";
      return;
    }
    !c || !this.text.onText(c.page, c.x, c.y) || (n.hover.target = 0, r.cursor = s != null && s.at(c.page, a, c.x, c.y) || this.onWord(c) ? "pointer" : "text");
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
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, $o(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), s = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!s) return;
    const a = Wl(s.start, n.from.start) ? s.start : n.from.start, i = Wl(n.from.end, s.end) ? s.end : n.from.end;
    $o(a, i);
  }
  /** 按在选区的把手上：另一头不动。 */
  gripAt(t, n) {
    var i, l;
    const r = (i = globalThis.getSelection) == null ? void 0 : i.call(globalThis);
    if (!(r != null && r.rangeCount) || r.isCollapsed) return null;
    const o = r.getRangeAt(0);
    if (o.startContainer.nodeType !== 3 || o.endContainer.nodeType !== 3) return null;
    const s = { node: o.startContainer, offset: o.startOffset }, a = { node: o.endContainer, offset: o.endOffset };
    for (const [c, u] of [[a, s], [s, a]]) {
      const d = (l = c.node.parentElement) == null ? void 0 : l.closest(".reader-book-flat-page"), f = d && this.text.pageOfSlot(d);
      if (!f) return null;
      const p = c.node.parentElement.getBoundingClientRect(), S = f.slot.getBoundingClientRect(), y = document.createRange();
      y.setStart(c.node, c.offset), y.collapse(!0);
      const m = y.getBoundingClientRect().left || p.right, b = this.stage.pointOf(f.page, (m - S.left) / f.width, ((c === s ? p.top : p.bottom) - S.top) / f.height);
      if (b && Math.hypot(b[0] - t, b[1] - n) < zR) return { page: f.page, from: { start: u, end: u } };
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
    var l;
    const { ink: n, marker: r, pane: o } = this.tools();
    if (((l = this.doing) == null ? void 0 : l.kind) !== "erase" || !n) return;
    const s = this.text.slotOf(t.page), a = ju(n.strokes, t.page, o, t.x, t.y, s ? s.height / s.width : 1.414);
    if (a.length) {
      const c = new Set(this.doing.strokes.map(({ id: u }) => u));
      this.doing.strokes.push(...n.strokes.filter(({ id: u }) => a.includes(u) && !c.has(u))), n.erase(a);
    }
    const i = r == null ? void 0 : r.at(t.page, o, t.x, t.y);
    i && (r != null && r.erasable(i)) && !this.doing.highlights.some(({ id: c }) => c === i.id) && (this.doing.highlights.push(i), r.remove(i));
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
const Kl = (e) => Math.min(1, Math.max(0, e));
function $o(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function tn() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const UR = 206, ln = 10, Yd = 60;
function jR({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: s } = t, { open: a, draft: i, error: l, setError: c } = s;
  D(() => {
    if (!l || a) return;
    const p = setTimeout(() => c(""), 5e3);
    return () => clearTimeout(p);
  }, [l, a, c]);
  const u = a ? s.notes.find((p) => p.id === a.id) ?? null : null, d = (a == null ? void 0 : a.id) === It ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!a || !d) return l ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: l }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return a.editing ? /* @__PURE__ */ h(qR, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, a.id) : u ? /* @__PURE__ */ h(WR, { ...f, sheet: Sa(u), children: /* @__PURE__ */ h(es, { note: u, anchor: d, editing: !1, notes: s, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function Jd(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const s = r ? qd(t.point, n, o) : Kd(t.point, o, e.onRightHand(t.page)), a = e.pointOf(t.page, s.x, s.y), i = e.pointOf(t.page, s.x + s.w, s.y);
  return a && i ? { x: a[0], y: a[1], w: Math.hypot(i[0] - a[0], i[1] - a[1]) } : null;
}
const Or = (e, t, n) => Math.max(t, Math.min(e, n));
function WR({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const s = N(null);
  return Ie(() => {
    const a = () => {
      const c = s.current, u = Jd(e.current, t, Ye.minLines, r), d = c == null ? void 0 : c.parentElement;
      if (!c || !d || (c.style.visibility = u ? "" : "hidden", !u)) return;
      const p = e.current.onRightHand(t.page) ? u.x - c.offsetWidth - 8 : u.x + u.w + 8;
      c.style.left = `${Or(p, ln, d.clientWidth - c.offsetWidth - ln)}px`, c.style.top = `${Or(u.y, ln, d.clientHeight - c.offsetHeight - Yd)}px`;
    };
    a();
    const i = new ResizeObserver(a);
    s.current && i.observe(s.current);
    const l = n(a);
    return () => {
      i.disconnect(), l();
    };
  }, [e, t, n, r]), /* @__PURE__ */ h("div", { ref: s, className: "reader-book-note", children: o });
}
function qR({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: s, shown: a }) {
  const { state: i } = o, l = N(null), c = N(null), [u, d] = I((r == null ? void 0 : r.body) ?? ""), f = N(!1), p = N(!1), S = N(r);
  S.current = r;
  const y = N({ text: u, state: i, shown: a });
  y.current = { text: u, state: i, shown: a };
  const m = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: w, state: g } = y.current, k = w.trim();
    try {
      if (!r && k) {
        let { id: M } = await g.create(t, k);
        s.push({ undo: () => g.drop(M), redo: async () => {
          ({ id: M } = await g.create(t, k));
        } });
      } else r && !k ? await g.remove(r.id) : r && k !== r.body && await g.updateBody(r.id, k);
      p.current || g.close();
    } catch {
      f.current = !1;
    }
  }, b = N(m);
  b.current = m;
  const v = N(!1);
  return D(() => {
    a ? v.current = !0 : v.current && b.current();
  }, [a]), D(() => (p.current = !1, () => {
    var w;
    p.current = !0, y.current.text.trim() !== (((w = S.current) == null ? void 0 : w.body) ?? "") && b.current();
  }), []), Ie(() => {
    const w = c.current;
    w && (w.style.height = "0", w.style.height = `${w.scrollHeight}px`);
  }, [u]), Ie(() => {
    const w = Wd(jd((r == null ? void 0 : r.body) ?? ""), Xd).length;
    let g = !0;
    const k = () => {
      var _, O, C;
      const A = l.current, P = A == null ? void 0 : A.parentElement, R = Jd(e.current, t, w, !0);
      if (!A || !P || (A.style.visibility = R ? "" : "hidden", !R)) return;
      const E = Math.max(R.w, UR);
      if (A.style.width = `${E}px`, A.style.fontSize = `${E / Ye.wide * Ye.font}px`, A.style.left = `${Or(R.x + (R.w - E) / 2, ln, P.clientWidth - E - ln)}px`, A.style.top = `${Or(R.y, ln, P.clientHeight - A.offsetHeight - Yd)}px`, !g) return;
      g = !1, A.style.setProperty("--from", `${R.w / E}`), (_ = c.current) == null || _.focus({ preventScroll: !0 });
      const x = ((O = c.current) == null ? void 0 : O.value.length) ?? 0;
      (C = c.current) == null || C.setSelectionRange(x, x);
    };
    k();
    const M = new ResizeObserver(k);
    l.current && M.observe(l.current);
    const T = n(k);
    return () => {
      M.disconnect(), T();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ $(
    "div",
    {
      ref: l,
      className: "reader-book-sticky",
      style: { fontFamily: Ud },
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
          Gn,
          {
            ref: c,
            rows: Ye.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (w) => d(w.target.value),
            onBlur: (w) => {
              var g;
              (g = l.current) != null && g.contains(w.relatedTarget) || m();
            },
            onKeyDown: (w) => {
              w.key !== "Escape" && !(w.key === "Enter" && (w.metaKey || w.ctrlKey)) || (w.preventDefault(), w.stopPropagation(), m());
            }
          }
        ),
        r ? /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (w) => w.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ h(zr, { ...Ur, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const KR = {
  ArrowRight: { dir: 1, turn: !0, far: !1 },
  ArrowLeft: { dir: -1, turn: !0, far: !1 },
  ArrowDown: { dir: 1, turn: !1, far: !1 },
  ArrowUp: { dir: -1, turn: !1, far: !1 },
  PageDown: { dir: 1, turn: !1, far: !0 },
  PageUp: { dir: -1, turn: !1, far: !0 },
  " ": { dir: 1, turn: !1, far: !0 }
};
function XR({ key: e, shiftKey: t, metaKey: n, ctrlKey: r, altKey: o }) {
  const s = KR[e];
  return !s || n || r || o ? null : t ? e === " " ? { ...s, dir: -1 } : null : s;
}
const Gd = "retainpdf.reader.notes-up.v1", VR = 260;
function YR() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Gd)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function JR(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Gd, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function GR(e) {
  var m, b;
  const t = N(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, s = N(null), [a] = I(YR), i = N(/* @__PURE__ */ new Map()), l = L((v, w) => {
    if ((a.get(v) ?? 0) === w) return;
    cancelAnimationFrame(i.current.get(v) ?? 0);
    const g = a.get(v) ?? 0, k = performance.now(), M = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : VR, T = () => {
      const A = M ? Math.min(1, (performance.now() - k) / M) : 1, P = g + (w - g) * A * A * (3 - 2 * A);
      P > 0 ? a.set(v, P) : a.delete(v), A < 1 ? i.current.set(v, requestAnimationFrame(T)) : (i.current.delete(v), JR([...a.keys()])), t.current.refresh();
    };
    T();
  }, [a]);
  D(() => () => {
    for (const v of i.current.values()) cancelAnimationFrame(v);
  }, []);
  const c = (m = e.notes) == null ? void 0 : m.pointed;
  D(() => {
    c && l(c.id, 0);
  }, [c, l]);
  const u = (n == null ? void 0 : n.tool) ?? null, d = n == null ? void 0 : n.setTool;
  D(() => {
    r && (d == null || d(null));
  }, [r, d]), D(() => {
    u && o(!1);
  }, [u, o]), D(() => {
    if (!r) return;
    const v = (w) => {
      w.key !== "Escape" || Fn(w.target) || (w.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", v, !0), () => window.removeEventListener("keydown", v, !0);
  }, [r, o]);
  const f = !!((b = e.notes) != null && b.state.open && !e.notes.state.open.editing);
  D(() => {
    var w;
    if (!f) return;
    if (r) {
      (w = t.current.notes) == null || w.state.close();
      return;
    }
    const v = (g) => {
      var k;
      g.key !== "Escape" || g.defaultPrevented || Fn(g.target) || (g.preventDefault(), g.stopImmediatePropagation(), (k = t.current.notes) == null || k.state.close());
    };
    return window.addEventListener("keydown", v, !0), () => window.removeEventListener("keydown", v, !0);
  }, [f, r]);
  const p = L((v, w = () => !1) => {
    var A;
    const { notes: g, stage: k } = t.current, M = (A = k.current) == null ? void 0 : A.aspectOf(v);
    if (!g || !M) return [];
    const { open: T } = g.state;
    return IR({
      notes: g.state.notes,
      page: v,
      aspect: M,
      right: k.current.onRightHand(v),
      measure: Xd,
      hidden: T != null && T.editing ? T.id : null,
      moved: s.current,
      up: (P) => a.get(P) ?? 0,
      pointed: g.pointed && w(g.pointed.serial) ? g.pointed : null
    });
  }, [a]), S = j(() => ({
    at: (v) => NR(p(v.page), v.x, v.y),
    leave: () => {
      var w, g, k;
      const v = (w = t.current.notes) == null ? void 0 : w.state;
      return v != null && v.open ? (v.open.editing ? (k = (g = document.activeElement) == null ? void 0 : g.blur) == null || k.call(g) : v.close(), !0) : !1;
    },
    open: (v) => {
      var k;
      const w = (k = t.current.notes) == null ? void 0 : k.state, g = w == null ? void 0 : w.notes.find((M) => M.id === v);
      g && w.setOpen({ id: v, editing: Sa(g) && !RR(g.body) });
    },
    flip: (v) => l(v, a.get(v) ? 0 : 1),
    stick: (v) => {
      const { notes: w, pane: g, setSheet: k } = t.current;
      k(!1), w == null || w.state.startDraft(_R(v, g, w.versionId));
    },
    drag: (v) => {
      s.current = v, t.current.refresh();
    },
    drop: () => {
      var P, R;
      const v = s.current, { notes: w, history: g } = t.current, k = v && ((P = w == null ? void 0 : w.state.notes.find((E) => E.id === v.id)) == null ? void 0 : P.anchor), M = v && ((R = p(v.page).find((E) => E.id === v.id)) == null ? void 0 : R.box);
      if (s.current = null, !v || !k || !M) {
        t.current.refresh();
        return;
      }
      const T = { ...k, page: v.page, itemId: null, point: { x: M.x + M.w / 2, y: M.y } }, A = (E) => {
        var x;
        return (x = t.current.notes) == null ? void 0 : x.state.move(v.id, E);
      };
      A(T), g.push({ undo: () => A(k), redo: () => A(T) });
    }
  }), [p, l, a]), y = L(() => t.current.notes ? { ...S, sheet: t.current.sheet } : null, [S]);
  return { on: p, forHand: y };
}
const Xl = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), Vl = 1600;
function Co(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function ZR(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, s) => s + 1), r = await Promise.all(n.map(async (o) => {
    const { width: s, height: a } = (await e.getPage(o)).getViewport({ scale: 1 });
    return s / a;
  }));
  return r.sort((o, s) => o - s)[Math.floor(r.length / 2)];
}
function QR({ book: e }) {
  var re, ye;
  const t = ((re = pn()) == null ? void 0 : re.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: s, lit: a, sheet: i, setSheet: l, toggleLamp: c, lamp: u, onDesk: d, onLight: f, onPage: p, onZoom: S, page: y, pageTo: m, paper: b, single: v, keptZoom: w, title: g, shut: k, onShut: M } = e, { bookmarks: T } = ro(e.scope), A = N(null), P = N(null), R = N(null), E = N(null), x = Hd(), _ = N({ tools: x, history: s, pane: r });
  _.current = { tools: x, history: s, pane: r };
  const O = N(/* @__PURE__ */ new Set()), C = L((F) => (O.current.add(F), () => {
    O.current.delete(F);
  }), []), H = N({ serial: 0, over: 0 }), q = N(null), Y = N(null), Q = N(e.page);
  Q.current = e.page;
  const ee = N(b);
  ee.current = b;
  const Z = N(g);
  Z.current = g;
  const fe = N(v);
  fe.current = v;
  const [pe, Se] = I("loading"), he = L((F) => (F !== H.current.serial && (H.current = { serial: F, over: performance.now() + Vl }, setTimeout(() => ue.current(), Vl + 20)), performance.now() < H.current.over), []), ue = N(() => {
  }), { on: $e, forHand: oe } = GR({ notes: x.notes, ink: x.ink, pane: r, history: s, sheet: i, setSheet: l, stage: Y, refresh: () => ue.current() }), de = L(() => {
    var ve;
    const F = Y.current, B = q.current;
    if (!F || !B) return;
    const V = E.current, le = P.current, K = ((ve = globalThis.getSelection) == null ? void 0 : ve.call(globalThis)) ?? null, se = !!(le && (K != null && K.rangeCount) && !K.isCollapsed && le.contains(K.getRangeAt(0).startContainer)) ? Zr(K) : [], ce = V != null && V.marking ? "mark" : "pick";
    F.setMarks((Ee) => {
      var Te, Be;
      const Ae = $e(Ee, he), X = _.current.tools.paint(Ee, _.current.pane).map((Pe) => Pe.kind === "highlight" && Pe.pointed && !he(Pe.pointed) ? { ...Pe, pointed: void 0 } : Pe);
      ((Te = V == null ? void 0 : V.live) == null ? void 0 : Te.page) === Ee && X.push({ kind: "stroke", id: `live-${V.live.stroke.points.length}`, ...V.live.stroke });
      const ae = (Be = se.find((Pe) => Pe.page === Ee)) == null ? void 0 : Be.rects;
      if (!X.length && !ae && !Ae.length) return null;
      const be = !!(V != null && V.touch && !V.marking && se.length === 1), Me = JSON.stringify([
        X.map((Pe) => Pe.kind === "highlight" ? [Pe.id, Pe.pointed ?? 0, Pe.rects.length] : [Pe.id, Pe.color, Pe.points.length]),
        (ae == null ? void 0 : ae.map((Pe) => [Pe.x, Pe.y, Pe.w, Pe.h].map((qe) => +qe.toFixed(5)))) ?? null,
        ce,
        be,
        Ae
      ]);
      return { paints: X, notes: Ae, selection: ae ? { rects: ae, tone: ce, ends: be } : null, key: Me };
    }, (Ee) => Du(`var(--${Ee})`, B));
  }, [$e, he]);
  ue.current = de, D(() => {
    const F = q.current;
    if (!F || !n || t < 1) return;
    let B = null, V = !1;
    Se("loading");
    const le = Xl(F.clientWidth), K = new ResizeObserver(() => {
      Object.assign(le, Xl(F.clientWidth)), B == null || B.resize();
    }), J = kR(A.current.parentElement, F, () => B && {
      book: B.outline(),
      things: B.desk.spots().map(({ x: ae, y: be, w: Me, h: Te }) => ({ left: ae - Me / 2, right: ae + Me / 2, top: be - Te / 2, bottom: be + Te / 2 }))
    }), se = () => B == null ? void 0 : B.setBackground(getComputedStyle(F).backgroundColor), ce = new MutationObserver(se);
    (async () => {
      const [{ BookStage: ae }, be] = await Promise.all([import("./book-stage-DAW0luxc.js"), ZR(n, t)]);
      if (V) return;
      B = Y.current = new ae({
        canvas: F,
        pdf: n,
        numPages: t,
        aspect: be,
        room: le,
        onPage: p,
        onZoom: S,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var Te;
          return (Te = A.current) == null ? void 0 : Te.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const Te of O.current) Te();
          d(!!(B != null && B.desk.on)), B && f({ lit: B.desk.lit, lamp: B.desk.lamp, window: B.desk.window }), J.check();
        },
        page: Q.current,
        single: fe.current,
        zoom: w.current,
        onShut: M,
        paper: ee.current,
        title: Z.current,
        bookId: e.scope,
        background: getComputedStyle(F).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const Me = R.current = new LR(P.current, _.current.pane, n);
      E.current = new HR(B, Me, () => ({
        notes: oe(),
        ink: _.current.tools.ink,
        marker: _.current.tools.marker,
        words: _.current.tools.words,
        history: _.current.history,
        pane: _.current.pane
      }), de), o.current = {
        goToPage: (Te) => B == null ? void 0 : B.goToPage(Te),
        turn: (Te) => B == null ? void 0 : B.turn(Te),
        zoomBy: (Te) => B == null ? void 0 : B.zoomBy(Te),
        zoomReset: () => B == null ? void 0 : B.zoomReset(),
        toggleLamp: () => B == null ? void 0 : B.desk.toggleLamp(),
        setLight: (Te) => B == null ? void 0 : B.desk.setLight(Te),
        toggleShut: () => (B == null ? void 0 : B.phase) === "shut" || (B == null ? void 0 : B.phase) === "closing" ? B.unshut() : B == null ? void 0 : B.shut()
      }, B.reportAgain(), de(), K.observe(F), ce.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), Se("ready");
    })().catch((ae) => {
      V || (console.warn("[reader] 书本没打开：", ae), Se("failed"));
    });
    const ve = (ae) => {
      ae.preventDefault();
      const { deltaX: be, deltaY: Me, deltaMode: Te, ctrlKey: Be, metaKey: Pe } = ae;
      B == null || B.wheel({ ...Co(ae, F), deltaX: be, deltaY: Me, deltaMode: Te, ctrlKey: Be, metaKey: Pe });
    }, Ee = (ae) => {
      var Te, Be;
      const be = XR(ae);
      if (ae.defaultPrevented || !be) return;
      const Me = ae.target;
      (Te = Me == null ? void 0 : Me.closest) != null && Te.call(Me, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || Fn(Me) || ae.key === " " && ((Be = Me == null ? void 0 : Me.closest) != null && Be.call(Me, "button, a, summary, [role='button']")) || (ae.preventDefault(), be.turn ? B == null || B.turn(be.dir) : B == null || B.readOn(be.dir, be.far));
    }, Ae = A.current;
    Ae == null || Ae.addEventListener("wheel", ve, { passive: !1 });
    const X = Ae ? iu(Ae, () => {
      if (!(B != null && B.zoomed) || B.pointers.size) return null;
      const ae = B.takeHold();
      return { move: (be, Me) => B == null ? void 0 : B.carry(ae, be, Me), cursor: B.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", Ee), () => {
      var ae, be;
      V = !0, K.disconnect(), ce.disconnect(), J.stop(), Ae == null || Ae.removeEventListener("wheel", ve), X == null || X(), window.removeEventListener("keydown", Ee), o.current = null, M(!1), (ae = E.current) == null || ae.drop(), E.current = null, (be = R.current) == null || be.clear(), R.current = null, Y.current = null, B == null || B.dispose();
    };
  }, [n, t, o, d, f, p, M, S, de, oe, e.scope, w]), D(() => {
    var F;
    pe === "ready" && ((F = Y.current) == null || F.setPaper(b));
  }, [pe, b]), D(() => {
    var F;
    pe === "ready" && ((F = Y.current) == null || F.setTitle(g));
  }, [pe, g]), D(() => {
    var F;
    pe === "ready" && ((F = Y.current) == null || F.setSingle(v, w.current));
  }, [pe, v, w]);
  const we = (ye = x.ink) == null ? void 0 : ye.setTool;
  D(() => {
    var F, B, V;
    k && ((F = E.current) == null || F.drop(), we == null || we(null), l(!1), R.current && ((V = (B = globalThis.getSelection) == null ? void 0 : B.call(globalThis)) == null || V.removeAllRanges()));
  }, [k, we, l]), D(() => {
    var F;
    pe === "ready" && ((F = R.current) == null || F.show(y === m ? [y] : [y, m]).catch(() => {
    }));
  }, [pe, y, m, n]), D(de, [de, x, pe]), D(() => {
    let F = 0;
    const B = () => {
      cancelAnimationFrame(F), F = requestAnimationFrame(de);
    };
    return document.addEventListener("selectionchange", B), () => {
      cancelAnimationFrame(F), document.removeEventListener("selectionchange", B);
    };
  }, [de]), D(() => {
    const F = A.current;
    if (F)
      return s0(F, {
        flatten: (B, V) => {
          var ve, Ee;
          const le = q.current, K = le == null ? void 0 : le.getBoundingClientRect(), J = K && ((ve = Y.current) == null ? void 0 : ve.spotAt(B - K.left, V - K.top)), se = J && ((Ee = R.current) == null ? void 0 : Ee.slotOf(J.page));
          if (!se) return null;
          const ce = se.slot.getBoundingClientRect();
          return { target: se.slot, clientX: ce.left + J.x * ce.width, clientY: ce.top + J.y * ce.height };
        },
        project: (B) => {
          var ve, Ee, Ae;
          const V = [...((ve = P.current) == null ? void 0 : ve.children) ?? []].find((X) => {
            const ae = X.getBoundingClientRect();
            return B.left < ae.right && B.right > ae.left;
          }), le = V && Ht(V), K = (Ee = q.current) == null ? void 0 : Ee.getBoundingClientRect();
          if (!le || !K) return null;
          const J = [];
          for (const X of [B.left, B.right])
            for (const ae of [B.top, B.bottom]) {
              const be = (Ae = Y.current) == null ? void 0 : Ae.pointOf(le.page, (X - le.left) / le.width, (ae - le.top) / le.height);
              if (!be) return null;
              J.push(be);
            }
          const se = J.map((X) => X[0] + K.left), ce = J.map((X) => X[1] + K.top);
          return { left: Math.min(...se), right: Math.max(...se), top: Math.min(...ce), bottom: Math.max(...ce) };
        }
      });
  }, []), D(() => {
    const F = q.current, B = (V) => {
      var le;
      (le = E.current) != null && le.dragged && V.stopPropagation();
    };
    return F == null || F.addEventListener("click", B), () => F == null ? void 0 : F.removeEventListener("click", B);
  }, [n]);
  const W = (F) => (B) => {
    var Ae;
    const V = E.current;
    if (!V || B.button > 0) return;
    if (F === "down" && B.currentTarget.setPointerCapture(B.pointerId), B.pointerType === "touch") {
      const { clientX: X, clientY: ae } = Co(B, B.currentTarget);
      (Ae = Y.current) == null || Ae.desk.point(F === "up" ? null : [X, ae]);
    }
    const { pointerId: le, pointerType: K, buttons: J, width: se, height: ce, timeStamp: ve, type: Ee } = B;
    V[F]({ pointerId: le, pointerType: K, buttons: J, width: se, height: ce, timeStamp: ve, type: Ee, ...Co(B, B.currentTarget) });
  };
  return /* @__PURE__ */ $("div", { ref: A, className: "reader-book", "data-reader-book": pe, onPointerMoveCapture: (F) => {
    var V, le;
    const B = F.pointerType === "touch" ? null : (V = q.current) == null ? void 0 : V.getBoundingClientRect();
    B && ((le = Y.current) == null || le.desk.point([F.clientX - B.left, F.clientY - B.top]));
  }, onPointerLeave: () => {
    var F, B;
    !((F = x.ink) != null && F.tool) && !i && ((B = Y.current) == null || B.desk.point(null));
  }, children: [
    /* @__PURE__ */ h(
      "canvas",
      {
        ref: q,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": k ? `书本，合着，读到第 ${e.page} 页` : `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: W("down"),
        onMouseDown: (F) => {
          var B;
          (B = E.current) != null && B.dragged && F.preventDefault();
        },
        onPointerMove: W("move"),
        onPointerUp: W("up"),
        onPointerCancel: W("up"),
        onPointerLeave: () => {
          var F;
          return (F = E.current) == null ? void 0 : F.leave();
        }
      },
      kr(n)
    ),
    pe === "ready" ? /* @__PURE__ */ h(MR, { stage: Y, bookmarks: T, onFrame: C }, `flags-${kr(n)}`) : null,
    pe === "ready" ? /* @__PURE__ */ h(TR, { stage: Y, ink: x.ink, lit: a, lamp: u, onLamp: c, pad: !!x.notes, sheet: i, onSheet: l, onFrame: C }, `desk-${kr(n)}`) : null,
    pe === "ready" ? /* @__PURE__ */ h(ER, { stage: Y, onFrame: C }, `edge-${kr(n)}`) : null,
    pe === "ready" && x.notes ? /* @__PURE__ */ h(jR, { stage: Y, notes: x.notes, history: s, pages: [y, m], onFrame: C }) : null,
    /* @__PURE__ */ h("div", { ref: P, className: "reader-book-flat" }),
    pe === "ready" ? null : /* @__PURE__ */ h("p", { className: "reader-book-note", role: "status", children: pe === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const Oo = /* @__PURE__ */ new WeakMap();
let eP = 1;
function kr(e) {
  return e ? (Oo.has(e) || Oo.set(e, eP++), Oo.get(e)) : 0;
}
function tP(e, t = "", n = "") {
  const [r, o] = I({ documentId: "", title: "" });
  D(() => {
    var i, l;
    if (!e || !t) return;
    let a = !1;
    return Promise.resolve((l = (i = et()).fetchDocument) == null ? void 0 : l.call(i, t)).then((c) => {
      a || o({ documentId: t, title: `${(c == null ? void 0 : c.title) || ""}`.trim() });
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]);
  const s = r.documentId === t ? r.title : "";
  return (vc(s) ? n : s).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function nP(e, t) {
  const n = N([]), r = N([]), o = N(Promise.resolve()), [, s] = I(0), a = L(() => s((p) => p + 1), []);
  D(() => {
    n.current = [], r.current = [], a();
  }, [t, a]);
  const i = L((p) => {
    n.current = [...n.current.slice(-49), p], r.current = [], a();
  }, [a]), l = L((p, S, y) => {
    const m = p.current.pop();
    m && (S.current.push(m), o.current = o.current.then(() => m[y]()).catch(() => {
    }), a());
  }, [a]), c = L(() => l(n, r, "undo"), [l]), u = L(() => l(r, n, "redo"), [l]);
  D(() => {
    if (!e) return;
    const p = (S) => {
      !(S.metaKey || S.ctrlKey) || S.altKey || S.key.toLowerCase() !== "z" || S.target instanceof Element && S.target.closest("input, textarea, select, [contenteditable='true']") || Fn(S.target) || !(S.shiftKey ? r : n).current.length || (S.preventDefault(), S.stopImmediatePropagation(), S.shiftKey ? u() : c());
    };
    return window.addEventListener("keydown", p, !0), () => window.removeEventListener("keydown", p, !0);
  }, [e, c, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return j(() => ({ push: i, undo: c, redo: u, canUndo: d, canRedo: f }), [i, c, u, d, f]);
}
const rP = 350, oP = 300, sP = 400, aP = 1200;
function iP({ documentId: e, jobTitle: t, persistenceKey: n, available: r, single: o, pane: s, documents: a, loadTranslatedPdf: i, currentPage: l, goToPage: c, handle: u }) {
  const [d, f] = I(() => {
    var K;
    return ((K = Ze(n)) == null ? void 0 : K.book) === !0;
  });
  D(() => {
    var K;
    return f(((K = Ze(n)) == null ? void 0 : K.book) === !0);
  }, [n]);
  const p = d && r, S = tP(p, e, t), [y, m] = I(() => {
    var K;
    return ((K = Ze(n)) == null ? void 0 : K.bookPaper) ?? Ka;
  });
  D(() => {
    var K;
    return m(((K = Ze(n)) == null ? void 0 : K.bookPaper) ?? Ka);
  }, [n]);
  const b = L((K) => {
    Pt(n, { bookPaper: K }), m(K);
  }, [n]), [v, w] = I(l), g = N(v);
  g.current = v;
  const [k, M] = I(l), [T, A] = I(1), P = N(1);
  j(() => {
    var K;
    P.current = ((K = Ze(n)) == null ? void 0 : K.bookZoom) ?? 1;
  }, [n]);
  const R = N(void 0), E = L((K) => {
    A(K), !(!Se.current.single || Se.current.shut) && (P.current = Math.max(1, K), clearTimeout(R.current), R.current = setTimeout(() => Pt(n, { bookZoom: Math.round(P.current * 100) / 100 }), sP));
  }, [n]), [x, _] = I(!1), [O, C] = I(!1), [H, q] = I("desk"), [Y, Q] = I("day"), [ee, Z] = I(!1);
  D(() => Z(!1), [p, s, n]);
  const [fe, pe] = I(!1), Se = N({ single: o, shut: !1 });
  Se.current.single = o;
  const he = L((K) => {
    Se.current.shut = K, pe(K);
  }, []), ue = L(() => {
    var K;
    return (K = u.current) == null ? void 0 : K.toggleShut();
  }, [u]), $e = L(() => {
    var K;
    return (K = u.current) == null ? void 0 : K.toggleLamp();
  }, [u]), oe = L((K) => {
    var J;
    return (J = u.current) == null ? void 0 : J.setLight(K);
  }, [u]), de = L((K) => {
    C(K.lit), q(K.lamp), Q(K.window);
  }, []), we = nP(p, `${n}:${s}`), W = N({ page: l, goToPage: c, syncedAt: -1 / 0 });
  W.current.page = l, W.current.goToPage = c;
  const te = N(void 0), re = L((K) => {
    K ? (w(W.current.page), A(1)) : te.current && (clearTimeout(te.current), te.current = void 0, w((J) => (queueMicrotask(() => W.current.goToPage(J)), J))), Pt(n, { book: K }), f(K);
  }, [n]), ye = L(() => re(!d), [re, d]), F = L((K, J) => {
    w(K), M(J);
    const se = (ve) => Ac(ve, Se.current.single ? "off" : "cover"), ce = se(K) === se(g.current);
    g.current = K, !ce && (clearTimeout(te.current), te.current = setTimeout(() => {
      te.current = void 0, se(K) !== se(W.current.page) && (W.current.syncedAt = performance.now(), W.current.goToPage(K));
    }, rP));
  }, []);
  D(() => () => clearTimeout(te.current), []), D(() => {
    if (!p) return;
    u.current || w(l);
    const K = setTimeout(() => {
      var J;
      te.current || performance.now() - W.current.syncedAt < aP || (J = u.current) == null || J.goToPage(l);
    }, oP);
    return () => clearTimeout(K);
  }, [l, p, u]);
  const B = a[s], [V, le] = I(null);
  return D(() => {
    if (le(null), !p || B || s !== "translated") return;
    let K = !1;
    return i().then((J) => {
      K || le(J);
    }), () => {
      K = !0;
    };
  }, [p, B, s, i]), j(
    () => ({ on: p, single: o, keptZoom: P, title: S, pane: s, pdf: B ?? V, page: v, pageTo: Math.max(v, k), zoom: T, desk: x, lit: O, sheet: ee, setSheet: Z, shut: fe, onShut: he, toggleShut: ue, scope: n, paper: y, setPaper: b, history: we, handle: u, setOn: re, toggle: ye, toggleLamp: $e, onPage: F, onZoom: E, onDesk: _, lamp: H, window: Y, setLight: oe, onLight: de }),
    [p, o, he, E, S, s, B, V, v, k, T, x, O, ee, fe, ue, n, y, b, we, u, re, ye, $e, F, H, Y, oe, de]
  );
}
const Zd = "retainpdf:reader:side-pins:v1";
function lP() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Zd)) || "{}");
    return { toc: (t == null ? void 0 : t.toc) === !0, notes: (t == null ? void 0 : t.notes) === !0 };
  } catch {
    return { toc: !1, notes: !1 };
  }
}
function cP() {
  const [e, t] = I(lP), [n, r] = I(!1);
  D(() => {
    var i;
    try {
      (i = globalThis.localStorage) == null || i.setItem(Zd, JSON.stringify(e));
    } catch {
    }
  }, [e]);
  const o = L((i) => t((l) => ({ ...l, toc: i })), []), s = L((i) => t((l) => ({ ...l, notes: i })), []), a = (i) => i ? { pinned: e.toc, set: o } : { pinned: n, set: r };
  return { notes: e.notes, setNotes: s, tocAt: a };
}
function uP({ onUnpin: e }) {
  return /* @__PURE__ */ $("div", { className: "reader-notes-head", children: [
    /* @__PURE__ */ h("span", { children: "旁注" }),
    /* @__PURE__ */ h(G, { className: "reader-side-pin", "aria-label": "取消固定", title: "取消固定", "aria-pressed": !0, onClick: e, children: /* @__PURE__ */ h(Hr, { ...Re, "aria-hidden": !0 }) })
  ] });
}
function dP(e, { comparing: t, tocDocked: n, sideDocked: r, panelWidth: o, written: s }) {
  var M;
  const { shellWidth: a, notesRoom: i, notesFit: l } = e.shell, c = t || e.layoutSpread !== "off", u = i + (n ? hm : 0), d = cu(a, r && !c, (M = globalThis.document) == null ? void 0 : M.documentElement.clientWidth, o, c ? 0 : u), f = a + i, p = c || a <= 0 ? _t : zs(Fs()) ? qr : Pc({ basis: d, stage: f + o, room: f }), { setZoomFrame: S } = e, y = a > 0, m = N(null);
  Ie(() => {
    if (!y) return;
    const T = () => S({ paired: c, zoom: p });
    if (m.current !== c) {
      m.current = c, T();
      return;
    }
    const A = setTimeout(T, Hs);
    return () => clearTimeout(A);
  }, [S, y, c, p]);
  const b = Nc(d, e.userZoom) * (e.layoutSpread !== "off" ? 2 : 1), w = i || (!c && l && (n || s) ? Ir : 0), g = gm({ width: f - w, room: w, pages: b, compare: t }), k = i > 0 || g.blank >= dm;
  return {
    keptWidth: u,
    fit: e.autoZoom === null ? null : p,
    notesHead: i > 0 && g.blank >= Ir - 10,
    style: w && k ? { "--reader-notes-pad": `${g.pad}px`, "--reader-notes-blank": `${g.blank}px` } : void 0
  };
}
const fP = ["ask"], hP = ["ink"], mP = { crop: "截图：书本里还不能用" };
function pP() {
  const e = cP(), t = eg(e.notes), { boot: n, panes: r, session: o } = t, s = rR({ shellEl: t.shell.shellEl, pane: t.panes.primaryPane, resetKey: t.viewStateKey }), { mark: a } = s, i = iR(s), l = N(null), c = L((xe, He, Et = "跳转") => {
    var gn;
    a(Et), (gn = l.current) == null || gn.goToPage(xe), t.goToPage(xe, He);
  }, [a, t.goToPage]), u = L((xe, He, Et = "跳转") => {
    a(Et), t.jumpToAnchor({ block_id: xe }, He);
  }, [a, t.jumpToAnchor]), d = L((xe) => c(xe, void 0, "目录"), [c]), f = L((xe) => u(xe, void 0, "目录"), [u]), p = L((xe) => c(xe, void 0, "页码"), [c]), S = SM(t.viewStateKey), y = S.panel, m = S.setPanel, b = y !== null, v = Px(), { reserveRight: w } = v, g = b || w > 0, k = y ? JT(y) : 0, M = b ? k : w, T = Jx(t, a), { finder: A, findTerm: P } = T, R = !!A && T.pinned, { pinned: E, set: x } = e.tocAt(T.pinned), _ = E && T.pinned, { notesRoom: O } = t.shell, C = L(() => {
    m(null);
  }, []);
  Ix(w, y, C);
  const { liveTranslationVisible: H, setLiveTranslationVisible: q, paneComposition: Y, liveToggles: Q, sourceViewOnly: ee, visiblePdfMode: Z } = sx(
    t,
    b,
    rx(t.shell.shellWidth, g || R || _ || O > 0)
  );
  dR(t, ee);
  const fe = y || (t.mode === "compare" ? "compare" : "reading"), { docDark: pe, toggleDocDark: Se } = XM(), { latestLivePage: he, jumpToLatestLivePage: ue, offerCompletion: $e, setCompletionDismissedKey: oe, sourcePaneAction: de } = ax(t, {
    liveTranslationVisible: H,
    setLiveTranslationVisible: q,
    liveToggles: Q,
    sourceViewOnly: ee,
    visiblePdfMode: Z
  }), we = L((xe) => {
    const He = ox(xe, t.liveTranslationAvailable);
    He !== null && q(He), t.setModeKeepingPage(xe);
  }, [t.liveTranslationAvailable, t.setModeKeepingPage]), W = L((xe) => {
    m(xe);
  }, []), [te] = I(xM), re = L((xe) => t.jumpToAnchor({ block_id: xe }), [t.jumpToAnchor]), ye = L((xe) => u(xe, void 0, "待改"), [u]), F = BM(t.sourceOnly ? "" : o.jobId, t.currentPage, ye), [B, V] = I(null), le = u, { bookmarks: K, onPdfOutline: J, onPdfDocument: se, zoomItem: ce, setZoomItem: ve, zoomBlock: Ee, closeZoom: Ae, zoomDocuments: X } = hR(t), { blockEdit: ae, editBlock: be, revisedBlocks: Me } = Ox(t, Z, te), [Te, Be] = I(null), Pe = L(() => Be(null), []), qe = Qv({ documentId: o.documentId, jobId: o.jobId }), [Ue, it] = I(!1), Xe = Ue ? null : o.translatedLayout, Je = t.sessionFiles.translatedUrl, Ge = N(null), Lt = L(() => {
    var xe;
    if (!Je) return Promise.resolve(null);
    if (((xe = Ge.current) == null ? void 0 : xe.url) !== Je) {
      const He = wc(Je).catch((Et) => (console.warn("[reader] 译文 PDF 没读到：", Et), Ge.current = null, null));
      Ge.current = { url: Je, promise: He };
    }
    return Ge.current.promise;
  }, [Je]), U = iP({
    documentId: o.documentId,
    jobTitle: o.title || "",
    persistenceKey: t.viewStateKey,
    available: Z !== "compare" && t.showHud,
    single: t.spread === "off",
    pane: Z === "translated" ? "translated" : "source",
    documents: X,
    loadTranslatedPdf: Lt,
    currentPage: t.currentPage,
    goToPage: t.goToPage,
    handle: l
  });
  ag({
    toggleDocDark: U.on ? void 0 : Se,
    mode: Z,
    sourceOnly: t.sourceOnly,
    setMode: t.setModeKeepingPage,
    userZoom: t.userZoom,
    onZoomChange: t.onZoomChange,
    resetZoom: t.resetZoom,
    zoomBook: U.on ? l : void 0,
    currentPage: U.on ? U.page : t.currentPage,
    numPages: r.hudNumPages,
    goToPage: p,
    spread: U.on && !U.single ? "cover" : t.layoutSpread,
    toggleSpread: t.toggleSpread,
    enabled: t.showHud
  });
  const z = j(
    () => ({
      canHtml: !!o.translatedLayout,
      usePdf: Ue,
      setUsePdf: it,
      layout: Xe,
      loadPdf: Lt
    }),
    [o.translatedLayout, Ue, Xe, Lt]
  ), {
    readerApi: ne,
    contributionStore: ie,
    contributions: me,
    pageLayers: _e,
    compareVersion: ge,
    textMarks: Oe,
    menuSections: Ke,
    pointerTakenId: Ta
  } = Nx(t, v, {
    translationVersions: qe,
    bookmarks: K,
    regionHover: te,
    assistantPanel: y,
    closeAssistant: C,
    openAssistant: W,
    visiblePdfMode: Z,
    changeWorkspace: we,
    jumpToBlockIn: le,
    zoomDocuments: X,
    editBlock: ae.available && !ae.blockedReason ? be : null,
    translatedPane: z,
    panelHost: B,
    goToPage: c,
    setNotesPinned: e.setNotes
  }), oo = !!Ta, [Qd, ef] = I([]), [tf, nf] = I([]), rf = j(() => ({
    bindShell: t.shell.bindShell,
    shellEl: t.shell.shellEl,
    shellWidth: t.shell.shellWidth,
    userZoom: t.userZoom,
    onZoomChange: t.onZoomChange,
    resetZoom: t.resetZoom,
    spread: t.layoutSpread,
    rowHeights: t.rowHeights,
    mountSource: t.panes.mountSource,
    mountTranslated: t.panes.mountTranslated,
    onMetrics: t.panes.onMetrics,
    onNumPagesChange: t.panes.onNumPages,
    sourceUrl: t.sessionFiles.sourceUrl,
    translatedUrl: t.sessionFiles.translatedUrl,
    sourceFile: t.sessionFiles.sourceFile,
    translatedFile: t.sessionFiles.translatedFile,
    regions: o.regions,
    readerMetadata: o.readerMetadata,
    activeRegion: t.activeRegion,
    regionHover: te,
    jumpToBlock: re,
    revisedBlocks: Me,
    onPdfOutline: J,
    onPdfDocument: se,
    zoomBlock: Ee,
    textMarks: Oe,
    pageLayers: _e,
    editBlock: ae.available ? be : void 0,
    blockEdit: ae,
    editShowsSource: Z !== "compare",
    findTerm: A === "search" ? P : "",
    compareVersion: ge,
    translatedLayout: Xe,
    pointerTaken: oo,
    sourceOnly: t.sourceOnly,
    sourceViewOnly: ee,
    download: t.download,
    goToPage: p,
    assistant: { select: W, close: C },
    docDark: pe,
    toggleDocDark: Se
  }), [
    t.shell,
    t.userZoom,
    t.onZoomChange,
    t.resetZoom,
    t.layoutSpread,
    t.rowHeights,
    t.panes,
    t.sessionFiles,
    o.regions,
    o.readerMetadata,
    t.activeRegion,
    te,
    re,
    Me,
    J,
    se,
    Ee,
    Oe,
    _e,
    ae,
    be,
    Z,
    A,
    P,
    ge,
    Xe,
    oo,
    t.sourceOnly,
    ee,
    t.download,
    p,
    W,
    C,
    pe,
    Se
  ]), Ea = j(() => ({
    currentPage: U.on ? U.page : t.currentPage,
    numPages: r.hudNumPages
  }), [U.on, U.page, t.currentPage, r.hudNumPages]), of = [
    Mc,
    `is-workspace-${fe}`,
    b ? "is-assistant-open" : "",
    A ? "is-finder-open" : "",
    R ? "is-sidebar-pinned" : "",
    _ ? "is-toc-docked" : "",
    O ? "is-notes-pinned" : "",
    U.on ? "is-book-open" : "",
    Y.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" "), nr = dP(t, {
    comparing: Z === "compare",
    tocDocked: _,
    sideDocked: g,
    panelWidth: k,
    written: me.some(({ contribution: xe }) => {
      var He;
      return !!((He = xe.margin) != null && He.length);
    })
  }), sf = Hx({ documentId: o.documentId, jobId: o.jobId, versions: qe, page: Ea.currentPage, mode: Z, translated: !ee });
  return /* @__PURE__ */ h(jb, { api: ne, store: ie, children: /* @__PURE__ */ h(zy, { value: rf, hud: Ea, children: /* @__PURE__ */ $(
    "div",
    {
      className: of,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": fe,
      "data-pointer-taken": Ta || void 0,
      onContextMenu: (xe) => {
        var Ra, Pa;
        const He = HM(xe);
        if (!He) return;
        const Et = Un(xe), gn = p0(), Ma = [...gn, ...ki(me, { ...Et, page: He.page })], xa = gn.length || oo ? [] : FM({
          regions: o.regions,
          itemId: te.get().itemId,
          page: He.page,
          pane: ((Pa = (Ra = Et.target) == null ? void 0 : Ra.closest(`[${Le}]`)) == null ? void 0 : Pa.getAttribute(Le)) === "translated" ? "translated" : "source",
          editBlock: ae.available && !ae.blockedReason ? be : null,
          zoomBlock: Ee
        });
        !Ma.length && !xa.length && !Ke.length || (xe.preventDefault(), ef(Ma), nf(xa), Be(He));
      },
      children: [
        /* @__PURE__ */ $("div", { className: "reader-workspace", children: [
          _ ? /* @__PURE__ */ h(tl, { bookmarks: K, onJumpPage: d, onJumpBlock: f, pinned: !0, docked: !0, onPinChange: x }) : null,
          /* @__PURE__ */ h(QM, { state: T, bookmarkScope: t.viewStateKey, issues: F, journal: s, outline: K }),
          /* @__PURE__ */ $("div", { className: "reader-stage", style: nr.style, children: [
            /* @__PURE__ */ h(
              Lb,
              {
                mode: Z,
                documentReady: !!o.jobId,
                sourceViewOnly: ee,
                onModeChange: we,
                compareExtra: /* @__PURE__ */ h(an, { place: "compare" }),
                study: sf,
                liveTranslation: Q.topBarPill ? {
                  visible: H,
                  state: t.liveTranslation,
                  onToggle: () => q((xe) => !xe),
                  latestPage: H ? he : null,
                  currentPage: t.currentPage,
                  onJumpToLatest: ue
                } : null,
                completion: $e ? {
                  onOpenCompare: () => {
                    oe(t.viewStateKey), we("compare");
                  }
                } : null,
                start: /* @__PURE__ */ h(hg, { onBeforeClose: o.prepareClose })
              }
            ),
            _ ? null : /* @__PURE__ */ h(tl, { bookmarks: K, onJumpPage: d, onJumpBlock: f, pinned: E, onPinChange: x }),
            nr.notesHead && !U.on ? /* @__PURE__ */ h(uP, { onUnpin: () => e.setNotes(!1) }) : null,
            /* @__PURE__ */ h(_M, { active: y, margins: Z !== "compare" && !U.on }),
            /* @__PURE__ */ h(k0, { menuItemsAt: (xe) => ki(me, xe) }),
            /* @__PURE__ */ h(
              wb,
              {
                paneComposition: Y,
                markdownSplit: b,
                assistantSplit: g,
                fixedPanelWidth: k,
                keptWidth: nr.keptWidth,
                fit: nr.fit,
                liveTranslation: t.liveTranslation,
                sourcePaneAction: de
              }
            ),
            U.on ? /* @__PURE__ */ h(QR, { book: U }) : null,
            /* @__PURE__ */ h(zE, { loading: n.loading, failed: n.failed, text: n.text, percent: n.percent, regionsError: !!o.readerErrors.regions, metadataError: !!o.readerErrors.metadata, onRetry: o.refreshJobArtifacts }),
            /* @__PURE__ */ h(
              kM,
              {
                mode: Z,
                modeControls: null,
                bookmarkScope: t.viewStateKey,
                startSlot: /* @__PURE__ */ h(PM, { open: A, onToggle: T.toggleSidebar, issueCount: F.issues.length }),
                leftSlot: /* @__PURE__ */ h(WM, { edit: ae }),
                askSlot: /* @__PURE__ */ h(an, { place: "side", only: fP }),
                toolsSlot: /* @__PURE__ */ h(an, { place: "bottom", without: U.on ? hP : void 0, off: U.on ? mP : void 0 }),
                spread: { on: t.spread !== "off", fits: t.spread === "off" || t.layoutSpread !== "off", available: Z !== "compare", onToggle: t.toggleSpread },
                book: {
                  on: U.on,
                  available: Z !== "compare",
                  zoom: U.zoom,
                  pageTo: U.pageTo,
                  shut: U.shut,
                  tray: /* @__PURE__ */ h(yR, { history: U.history, desk: U.desk, lit: U.lit, onLamp: U.toggleLamp, sheet: U.sheet, onSheet: U.setSheet, light: { lamp: U.lamp, window: U.window }, onLight: U.setLight, paper: U.paper, onPaper: U.setPaper, shut: U.shut, onShut: U.toggleShut }),
                  onTurn: (xe) => {
                    var He;
                    return (He = l.current) == null ? void 0 : He.turn(xe);
                  },
                  onToggle: U.toggle,
                  onZoom: (xe) => {
                    var He;
                    return (He = l.current) == null ? void 0 : He.zoomBy(xe);
                  },
                  onZoomReset: () => {
                    var xe;
                    return (xe = l.current) == null ? void 0 : xe.zoomReset();
                  }
                }
              }
            )
          ] }),
          /* @__PURE__ */ $(
            "aside",
            {
              className: "reader-dock",
              hidden: !g,
              "data-dock": M ? "extension" : b ? "panel" : void 0,
              style: M ? { "--reader-dock-width": `${M}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(ZT, { active: y }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: V })
              ]
            }
          )
        ] }),
        b && !k ? /* @__PURE__ */ h(BE, {}) : null,
        /* @__PURE__ */ h(
          ex,
          {
            session: o,
            zoomDocuments: X,
            translatedLayout: Xe,
            zoomItem: ce,
            setZoomItem: ve,
            closeZoom: Ae,
            visiblePdfMode: Z
          }
        ),
        /* @__PURE__ */ h(jM, { menu: Te, onClose: Pe, blockActions: tf, actions: Qd, sections: Ke }),
        /* @__PURE__ */ h(_w, { extensions: no }),
        /* @__PURE__ */ h(MM, {}),
        /* @__PURE__ */ h(lR, { page: i.peekingFrom })
      ]
    }
  ) }) });
}
function KP() {
  return /* @__PURE__ */ h(pP, {});
}
export {
  Uv as A,
  Oa as B,
  Yb as C,
  Gb as D,
  CP as E,
  LP as F,
  tt as G,
  oi as H,
  qP as I,
  WP as J,
  Ye as K,
  us as L,
  Ud as M,
  Gs as N,
  DP as P,
  ak as Q,
  KP as R,
  pP as a,
  Xu as b,
  YS as c,
  oa as d,
  HP as e,
  Ju as f,
  Ji as g,
  oS as h,
  Vr as i,
  Tw as j,
  Sw as k,
  Ik as l,
  Xt as m,
  kw as n,
  Gi as o,
  jP as p,
  OP as q,
  wk as r,
  UP as s,
  BP as t,
  We as u,
  FP as v,
  zP as w,
  $P as x,
  yv as y,
  Ru as z
};
//# sourceMappingURL=ReaderApp-ClFgzXlD.js.map

var Ju = Object.defineProperty;
var Za = (e) => {
  throw TypeError(e);
};
var Gu = (e, t, n) => t in e ? Ju(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var ct = (e, t, n) => Gu(e, typeof t != "symbol" ? t + "" : t, n), Qa = (e, t, n) => t.has(e) || Za("Cannot " + n);
var pn = (e, t, n) => (Qa(e, t, "read from private field"), n ? n.call(e) : t.get(e)), es = (e, t, n) => t.has(e) ? Za("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), ts = (e, t, n, r) => (Qa(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as O, jsx as h, Fragment as xe } from "react/jsx-runtime";
import { useState as L, useEffect as D, useMemo as W, useCallback as C, useRef as R, useLayoutEffect as Ce, memo as dn, createContext as Ht, useContext as St, Fragment as xr, forwardRef as Zu, useImperativeHandle as Ko, useSyncExternalStore as Ut, Component as Qu, Suspense as jn, lazy as fn, useId as rc } from "react";
import { pdfjs as Ln, Page as ed, Document as td } from "react-pdf";
import { requireAdapter as hn, getReaderAdapters as et } from "./adapters.js";
import { resolveReaderDownloadName as nd, resolveReaderDownloadUrls as rd, READER_PROGRESS_COPY as yt, trimString as br, READER_DOWNLOAD_ACTIONS as od, disabledReason as ad } from "./runtime/state.js";
import { r as sd, b as id } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as ho, isFinishedJobStatus as Cn } from "@retainpdf/domain/job";
import { n as oc, d as cd, f as Hr, k as ns, b as ld, c as ud, j as We, p as tt, g as dd, l as Qe, i as Mr, e as ac, r as fd } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as hd } from "@retainpdf/api/documents";
import { isReaderTransportError as md, createReaderTransportError as pd } from "./contracts.js";
import { Button as J, Textarea as Vo, IconButton as Lt, Input as Pr, SegmentedControl as Ur } from "@retainpdf/ui";
import { BackIcon as sc, BAR_ICON as ve, EditIcon as ic, ITEM_ICON as Re, EnlargeIcon as gd, DoneIcon as $n, CloseIcon as ht, CopyIcon as Xo, UpIcon as yd, DownIcon as bd, HistoryIcon as wd, LoadingIcon as vd, SourceIcon as cc, CompareIcon as lc, TranslatedIcon as uc, LiveIcon as kd, ArrowDownIcon as Sd, FinishedIcon as Td, MoreIcon as Ed, StickyIcon as Yo, SMALL_ICON as Wn, AskIcon as Jo, DeleteIcon as Rr, AnnotateIcon as qn, AttachPageIcon as xd, CropIcon as Md, VersionsIcon as Pd, HighlightIcon as Rd, HtmlPageIcon as Id, UndoIcon as Go, InkIcon as rs, MarkdownIcon as Ad, QuizIcon as Nd, PrevIcon as Zo, NextIcon as dc, ZoomOutIcon as fc, ZoomInIcon as hc, BoardIcon as mc, PlayIcon as _d, TraceIcon as Ld, HelpIcon as Qo, DownloadIcon as Cd, BookmarkedIcon as $d, BookmarkIcon as Od, CaretIcon as pc, CARET_ICON as mo, SpreadIcon as Dd, BookIcon as Fd, DocDarkOnIcon as Bd, DocDarkIcon as zd, SearchIcon as ea, PinnedIcon as Hd, PinIcon as Ud, CaretRightIcon as jd, OutlineIcon as Wd, PapersIcon as qd, RedoIcon as Kd, LampIcon as Vd, ClosedBookIcon as Xd } from "@retainpdf/icons";
import { e as gc, m as Yd, a as yc, c as Jd } from "./markdown-math-B8jhIfTG.js";
import { createPortal as Kn } from "react-dom";
import { recordsOf as Gd, buildMaterial as Zd, createIndexedDbStore as Qd } from "@retainpdf/quiz";
import { toast as po, Toaster as ef } from "sonner";
const tf = (...e) => {
  var t, n;
  return ((n = (t = et()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, nf = "", rf = Object.freeze({
  progress: "retainpdf-reader-progress"
}), ta = (e) => {
  var t, n;
  return ((n = (t = et()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, bx = (...e) => {
  var n;
  return (((n = et()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, wx = () => {
  var e, t;
  return ((t = (e = et()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, bt = () => hn("defaultReaderDataPort"), os = () => hn("defaultReaderPageConfigPort"), as = {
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
}, bc = {
  messageTargetOrigin: () => os().messageTargetOrigin(),
  readerJobId: () => os().readerJobId()
}, wc = () => {
  var e;
  return ((e = et()) == null ? void 0 : e.liveTranslation) ?? null;
}, sn = () => {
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
}, of = (...e) => {
  var t, n;
  return ((n = (t = et()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, af = () => {
  var e, t;
  return ((t = (e = et()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, sf = (...e) => {
  var t, n;
  return ((n = (t = et()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, cf = (...e) => {
  var t, n;
  return ((n = (t = et()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? nd(...e);
}, lf = (...e) => {
  var t, n;
  return ((n = (t = et()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? rd(...e);
}, uf = (...e) => hn("downloadProtectedResource")(...e), df = (...e) => hn("failDownloadToast")(...e), vx = (e, t) => hn("resolveMarkdownAssetUrl")(e, t), ss = "/api/v1", vc = 2 * 1024 * 1024, ff = [500, 2e3];
function kc(e, { onFailure: t, retryDelays: n = ff } = {}) {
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
let is = !1;
function Sc() {
  if (is)
    return;
  const e = sn().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Ln.GlobalWorkerOptions.workerSrc = e, is = !0);
}
const hf = 48 * 1024 * 1024;
function mf(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const pf = 2, Ze = /* @__PURE__ */ new Map();
function go(e, t) {
  Ze.delete(e), Ze.set(e, t);
}
function cs(e) {
  if (Ze.size < pf) return;
  const t = Ze.keys().next().value;
  t && Ze.delete(t);
}
async function gf(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function na(e, t = sn().fetchProtected, n = {}) {
  var u, d, f, m, w, b, p, k, g;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Ze.has(r)) {
    const y = Ze.get(r);
    return go(r, y), y;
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
    const v = await gf(s);
    throw v && (y.reason = v), y;
  }
  const i = yf(r, s, t);
  if (i) {
    o.abort();
    const y = { ranged: i };
    return cs(), Ze.set(r, y), y;
  }
  (p = (b = n.signal) == null ? void 0 : b.addEventListener) == null || p.call(b, "abort", a, { once: !0 });
  let c;
  try {
    c = await s.arrayBuffer();
  } finally {
    (g = (k = n.signal) == null ? void 0 : k.removeEventListener) == null || g.call(k, "abort", a);
  }
  const l = { data: new Uint8Array(c) };
  return Ze.has(r) ? go(r, l) : (cs(), Ze.set(r, l)), l;
}
function yf(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < hf ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const bf = { file: null, loading: !1, error: "" }, wf = { file: null, loading: !0, error: "" };
function vf(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = L(null);
  if (D(() => {
    if (t || !n) return;
    const s = Ze.get(n);
    if (s) {
      go(n, s);
      return;
    }
    const i = new AbortController();
    return na(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return bf;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = Ze.get(n);
  return a ? { file: a, loading: !1, error: "" } : wf;
}
async function Tc(e, t) {
  Sc();
  const n = await na(ta(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = sn(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: vc,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await Ln.getDocument({ ...o, data: n.data }).promise;
  let a = () => {
  };
  const s = new Promise((c, l) => a = l);
  s.catch(() => {
  });
  const i = Ln.getDocument({ ...o, range: kc(n.ranged, { onFailure: (c) => a(c) }) });
  try {
    return await Promise.race([i.promise, s]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function kf() {
  const e = () => {
    var r;
    return sd(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = L(e);
  return D(() => {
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
function Sf() {
  const e = kf(), t = W(() => sf(bc), [e]), n = W(() => af(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Tf(e) {
  const {
    routeDocumentId: t,
    jobId: n,
    sessionIdentity: r,
    sessionIdentityRef: o,
    documentIdRef: a,
    sessionJobIdRef: s,
    switchToSourceMode: i
  } = e, [c, l] = L({
    documentId: "",
    jobId: ""
  }), [u, d] = L({
    documentId: "",
    jobId: ""
  }), f = c.documentId === t ? c.jobId : "", m = u.documentId === t ? u.jobId : "", w = n || f, [b, p] = L({
    jobId: "",
    documentId: ""
  }), k = b.jobId === w ? b.documentId : "", g = t || k, y = !!t && !w, [v, S] = L(null), E = (v == null ? void 0 : v.sessionIdentity) === r && v.documentId === g ? v : null, T = y || !!E, I = C((A) => {
    const x = `${A.documentId || ""}`.trim();
    if (!x || a.current && a.current !== x) return;
    if (!a.current && s.current)
      p({
        jobId: s.current,
        documentId: x
      });
    else if (!a.current)
      return;
    const M = `${A.revision || ""}`.trim() || `${Date.now()}`;
    S({
      documentId: x,
      revision: M,
      sessionIdentity: o.current
    }), i();
  }, []);
  D(() => {
    S((A) => A && A.sessionIdentity !== r ? null : A);
  }, [r]);
  const P = C((A) => {
    switch (A.type) {
      case "resolved-document-job":
        l({ documentId: A.documentId, jobId: A.jobId });
        break;
      case "cleared-resolved-document-job":
        l({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: A.documentId, jobId: A.jobId });
        break;
      case "resolved-job-document":
        p((x) => x.jobId === A.jobId && x.documentId === A.documentId ? x : { jobId: A.jobId, documentId: A.documentId });
        break;
      case "committed-source":
        S({
          documentId: A.documentId,
          revision: A.revision,
          sessionIdentity: A.sessionIdentity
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
    resolvedJobDocument: b,
    setResolvedJobDocument: p,
    jobDocumentId: k,
    documentId: g,
    sourceOnly: y,
    committedDocumentSource: v,
    setCommittedDocumentSource: S,
    activeCommittedDocumentSource: E,
    sourceViewOnly: T,
    refreshCommittedDocument: I,
    applyIdentityEvent: P
  };
}
function ls(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Ef(e) {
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
function us(e, t) {
  return ta(ho(e, t));
}
function Ec(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function xf(e, t) {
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
function yo({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: rf.progress,
        stage: n,
        percent: e,
        text: t
      },
      bc.messageTargetOrigin()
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
  }), yo({ percent: t, text: n, stage: r });
}
function Mf(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, c] = L(null), [l, u] = L(null), [d, f] = L(""), [m, w] = L(0), b = d === n ? i : null, p = d === n ? l : null, k = ls(b), g = Cn(k), y = C(() => {
    w((P) => P + 1);
  }, []), v = C((P) => {
    c(P.jobPayload), u(P.manifestPayload), f(P.sessionIdentity);
  }, []), S = C((P) => {
    c(null), u(null), f(P);
  }, []), E = R(""), T = R(""), I = C(async () => {
    const P = o.current;
    if (!P || E.current === P) return;
    const A = Je().loadJobPayload;
    if (typeof A != "function") return;
    const x = a.current.value;
    E.current = P;
    try {
      const M = await A(P);
      if (s.current || a.current.value !== x || o.current !== P || !M || typeof M != "object")
        return;
      const N = ls(M);
      c(M), f(r.current), !Cn(N) && T.current === P && (T.current = ""), N === "succeeded" && T.current !== P && (T.current = P, w((_) => _ + 1));
    } catch {
    } finally {
      E.current === P && (E.current = "");
    }
  }, []);
  return D(() => {
    T.current = "";
  }, [n]), D(() => {
    if (!t || g || !b) return;
    const P = window.setInterval(() => {
      document.visibilityState !== "hidden" && I();
    }, 1e3);
    return () => window.clearInterval(P);
  }, [g, I, b, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: b,
    scopedManifestPayload: p,
    jobStatus: k,
    jobTerminal: g,
    jobRefreshRevision: m,
    refreshJobArtifacts: y,
    refreshJobStatus: I,
    publishPayload: v,
    clearPayload: S
  };
}
function bo(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function Pf(e, t) {
  e(t), bo(t);
}
function Rf(e) {
  const [t, n] = L(e ? "source" : "compare"), r = C((a) => {
    e && a !== "source" || (n(a), bo(a));
  }, [e]), o = C((a) => {
    Pf(n, a);
  }, []);
  return D(() => (e && document.documentElement.classList.add("reader-source-only"), bo(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function ds(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function If(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: ds(n.active_job_id),
    activeVersionId: ds(n.active_version_id)
  };
}
function Af(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function Nf(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function _f(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const Lf = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function Cf(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = Lf.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function $f(e) {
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
async function wo(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: a, setBoot: s } = e;
  if (!t || a.isInactive())
    return null;
  wr(s, r, n, "download");
  const i = await na(t, sn().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (wr(s, o, n, "download"), i);
}
async function Of(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  wr(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let a = null, s = null;
  t && o.push(
    wo({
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
    wo({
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
function Df(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function Ff({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = hd,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(Df(o.href, t, a)), !0);
}
function Bf(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const $e = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, ra = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [$e(t[0]), $e(t[1]), $e(t[2])];
};
function gn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function xc(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor($e(t.index));
  if (n < 0 || !($e(t.width) > 0) || !($e(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map($e) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: ra(c.fill) }] : [];
  }), o = fs(t.blocks), a = jr(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: jr([c.cover])[0] ?? null, rules: jr(c.rules), blocks: fs(c.blocks) }] : [];
  });
  return { index: n, width: $e(t.width), height: $e(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function jr(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map($e) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: ra(n.fill) }] : [];
  });
}
function fs(e) {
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
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: ra(n.color), lines: o }];
  });
}
function zf(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = xc(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function Hf(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: $e(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return zf(a, o);
}
const Uf = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), jf = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function Wf(e) {
  const t = `${e || ""}`.trim();
  return Uf.has(t) ? t : "not_kept";
}
const hs = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, qf = (e) => `RPR ${e}`;
async function vo(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = hs(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: Wf(a.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const k of Array.isArray(a.pages) ? a.pages : []) {
    const g = k, y = Math.floor($e(g.index));
    y >= 0 && c.set(y + 1, `${g.url || `${r}/pages/${y}`}`);
  }
  const l = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((k) => {
    const g = k;
    return g.family && g.url ? [{ key: `${g.key || ""}` || void 0, family: qf(`${g.family}`), weight: $e(g.weight) || 400, url: `${g.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((k) => `${k}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((k) => Math.floor($e(k))) : [], m = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(k) {
      const g = f.indexOf(k - 1);
      return g >= 0 ? g + 1 : null;
    }
  } : null, w = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new Map(), p = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: m,
    loadPage(k) {
      const g = c.get(k);
      if (!g) return Promise.resolve(null);
      let y = w.get(k);
      return y || (y = n(g).then(async (v) => v.ok ? xc(hs(await v.json())) : null).catch(() => null), w.set(k, y)), y;
    },
    loadMath(k) {
      let g = b.get(k);
      return g || (g = n(`${r}/${k.replace(/^\/+/, "")}`).then(async (y) => y.ok ? y.text() : null).catch(() => null), b.set(k, g)), g;
    },
    async loadFont(k) {
      const g = await n(k.url);
      if (!g.ok) throw new Error(`字体 HTTP ${g.status}`);
      return g.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: p };
}
function Kf(e, t = fetch) {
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
function Mc(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const ms = /* @__PURE__ */ new Set();
async function Vf(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (ms.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), ms.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Pc(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await Vf(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function Xf() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const Yf = 5e3, Jf = 360;
function Rc() {
  try {
    const e = as.fetchProtected;
    return {
      apiPrefix: as.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? ta(t) : t, n))
    };
  } catch {
    return null;
  }
}
function Gf(e, t) {
  const [n, r] = L({ status: "idle" }), [o, a] = L(0), s = R(Xf()).current, i = R(Rc()).current;
  D(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const w = await Hf(s);
        d = w ? Kf(w) : null;
      } else {
        const w = await vo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!w.source) {
          if (u) {
            const b = jf.has(w.reason || "");
            r((p) => p.status === "generating" || b ? { status: "generating" } : { status: "unavailable", reason: w.reason || "not_kept", generate: w.generate });
          }
          return;
        }
        d = w.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, m = await Pc(f.fonts, (w) => f.loadFont(w));
      if (u) {
        if (!m) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: Mc(f.fonts) });
      }
    })().catch((d) => {
      console.warn("[render-layout] 版面没读到：", d), u && r({ status: "unavailable", reason: "failed", generate: null });
    }), () => {
      u = !1;
    };
  }, [s, t, e, i, o]);
  const c = n.status === "unavailable" ? n.generate : null, l = C(() => {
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
      if (u += 1, u > Jf) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      vo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((m) => m + 1));
      }).catch(() => {
      });
    }, Yf);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const Zf = 3e3, Qf = ["erase", "tables"];
function eh(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function th(e) {
  return !!(e && e.fonts.length && Qf.every((t) => e.features.has(t)));
}
async function nh(e, { signal: t, waitMs: n = Zf } = {}) {
  const r = Rc();
  if (!e || !r || eh()) return null;
  const o = (async () => {
    const c = (await vo(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !th(c) || t != null && t.aborted ? null : await Pc(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: Mc(c.fonts) } : null;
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
function rh(e) {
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
    sessionEpochRef: b,
    closingRef: p,
    activeLoadAbortRef: k
  } = e, [g, y] = L(""), [v, S] = L(""), [E, T] = L(null), [I, P] = L(null), [A, x] = L(null), [M, N] = L(!1), [_, F] = L(""), [B, Y] = L([]), [X, ee] = L(!1), [re, ue] = L(() => ({
    source: null,
    translated: null
  })), [G, de] = L(
    Jn
  ), [be, le] = L({
    loading: !0,
    percent: 4,
    text: yt.boot,
    stage: "progress",
    failed: !1
  });
  return D(() => {
    const oe = new AbortController(), Z = b.current.value, ie = $f({
      sessionEpochRef: b,
      closingRef: p,
      abort: oe,
      sessionEpoch: Z
    });
    k.current = oe;
    const ae = Je();
    if (p.current)
      return oe.abort(), () => {
        k.current === oe && (k.current = null);
      };
    let ye = !1;
    function U(se, we) {
      ie.markFailed(), ee(!0), le({
        loading: !1,
        percent: 100,
        text: se,
        stage: "failed",
        failed: !0
      }), yo({ percent: 100, text: we, stage: "failed" });
    }
    function H() {
      N(!0), ye || ee(!0), le({
        loading: !1,
        percent: 100,
        text: yt.ready,
        stage: "ready",
        failed: !1
      }), yo({ percent: 100, text: yt.ready, stage: "ready" });
    }
    function $() {
      return l != null && l.documentId ? us(
        l.documentId,
        l.revision
      ) : tf() ? nf : ae.resolveResourceUrl(ho(r));
    }
    async function V() {
      var te;
      let se = { activeJobId: "", activeVersionId: "" };
      try {
        const he = await ((te = ae.fetchDocument) == null ? void 0 : te.call(ae, r));
        he && (se = If(he));
      } catch {
      }
      const we = Af({
        link: se,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!l
      });
      if (we.kind === "follow-active-job") {
        if (ie.isInactive()) return;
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
        if (ie.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: we.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const fe = $();
      if (ie.isInactive()) return;
      y(fe), S(""), F(""), f(c);
      const q = await wo({
        url: fe,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: ie,
        setBoot: le
      });
      if (!ie.isInactive()) {
        if (!q) {
          U("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        T(q), H();
      }
    }
    async function Q() {
      var ot;
      const se = !l, we = !!(se && ae.loadSessionSnapshot && ae.loadReaderOptionalArtifacts), fe = we ? ae.loadReaderOptionalArtifacts(t) : null, q = await ((ot = ae.loadSessionSnapshot) == null ? void 0 : ot.call(ae, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: se && !we
      })), te = q ? {
        jobPayload: q.sourcePayload,
        manifestPayload: q.manifestPayload,
        readerMetadata: q.readerMetadata,
        regionsPayload: q.regions,
        readerErrors: q.readerErrors
      } : await ae.loadReaderPayload(t, {
        includeOptionalArtifacts: se
      });
      if (ie.isInactive()) return;
      let he = null;
      if (n && !r)
        if (q && q.linkedDocument !== void 0)
          he = q.linkedDocument;
        else {
          try {
            he = await ae.fetchDocumentByJobId(ss, t);
          } catch {
          }
          if (ie.isInactive()) return;
        }
      const Ee = Ef(te.jobPayload) || `${(he == null ? void 0 : he.document_id) || ""}`.trim();
      Ee && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Ee
      });
      const me = Nf({
        payloadDocumentId: Ee,
        linkedActiveJobId: `${(he == null ? void 0 : he.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(he == null ? void 0 : he.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (me.kind === "restore-committed-source") {
        if (ie.isInactive()) return;
        u({
          type: "committed-source",
          documentId: me.documentId,
          revision: me.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const Se = ae.resolveReaderSourcePdf(te.manifestPayload), Le = ae.resolveReaderTranslatedPdfUrl(te.jobPayload, te.manifestPayload), Pe = typeof Se == "string" ? Se : ae.resolveReaderArtifactUrl(Se), Fe = r || Ee, Te = l != null && l.documentId ? us(
        l.documentId,
        l.revision
      ) : Pe || (Fe ? ae.resolveResourceUrl(ho(Fe)) : ""), qe = l ? "" : Le || "";
      y(Te || ""), S(qe), F(xf(te.jobPayload, t)), d({
        jobPayload: te.jobPayload || null,
        manifestPayload: te.manifestPayload || null,
        sessionIdentity: c
      });
      let nt = null;
      const pt = () => (nt = qe ? nh(t, { signal: ie.signal }) : Promise.resolve(null), Of({
        sourceFinal: Te || "",
        translatedFinal: nt.then((ze) => ze ? "" : qe),
        fence: ie,
        setBoot: le
      })), it = !!(Te || qe), Xe = fe && it ? pt() : null;
      Xe == null || Xe.catch(() => {
      });
      const rt = (ze) => {
        ie.isInactive() || (Y(l ? [] : oc(ze.regionsPayload)), ue(l ? { source: null, translated: null } : cd(ze.readerMetadata)), de(l ? Jn : ze.readerErrors ?? Jn), ee(!0));
      };
      if (fe ? (ye = !0, fe.then(rt)) : rt(te), !it) {
        U(yt.failed, yt.failed);
        return;
      }
      const Ye = await (Xe ?? pt());
      if (Ye.status !== "inactive") {
        if (Ye.status === "incomplete") {
          U("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        T(Ye.sourceBytes), P(Ye.translatedBytes), x(await nt ?? null), H();
      }
    }
    async function ce() {
      N(!1), T(null), P(null), x(null), Y([]), ee(!1), ue({ source: null, translated: null }), de(Jn), wr(le, 8, yt.metadata, "metadata");
      try {
        if (s) {
          await V();
          return;
        }
        if (!t) {
          U(yt.failed, yt.failed);
          return;
        }
        await Q();
      } catch (se) {
        if (ie.isClosedOrStale() || (se == null ? void 0 : se.name) === "AbortError") return;
        ie.markFailed();
        const we = Number(se == null ? void 0 : se.status), fe = `${(se == null ? void 0 : se.reason) || ""}`, q = Cf({ status: we, reason: fe, sessionJobId: t });
        if (q && (await Ff({
          apiPrefix: ss,
          documentId: q,
          expiredJobId: t
        }) || ie.isClosedOrStale()))
          return;
        if (_f({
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
        const te = se instanceof Error ? se.message : yt.failed;
        U(te, te);
      }
    }
    return ce(), () => {
      oe.abort(), k.current === oe && (k.current = null);
    };
  }, [t, r, o, a, s, i, l, w, n, c, u, d, f, m]), {
    sourceUrl: g,
    translatedUrl: v,
    sourceFile: E,
    translatedFile: I,
    translatedLayout: A,
    assetsReady: M,
    title: _,
    regions: B,
    regionsSettled: X,
    readerMetadata: re,
    readerErrors: G,
    boot: be
  };
}
function oh() {
  const e = R(!1), t = R(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = Sf(), s = R({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = R(a), c = R(""), l = R(""), u = R(() => {
  }), d = C(() => u.current(), []), f = Tf({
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
    sourceOnly: b,
    sourceViewOnly: p
  } = f, { mode: k, setMode: g, switchSessionMode: y } = Rf(p);
  u.current = () => {
    y("source");
  }, i.current = a, c.current = w, l.current = m;
  const v = Mf({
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
    jobRefreshRevision: P,
    refreshJobArtifacts: A,
    refreshJobStatus: x
  } = v, M = rh({
    sessionJobId: m,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: b,
    locationKey: n,
    sessionIdentity: a,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: v.publishPayload,
    clearPayload: v.clearPayload,
    switchSessionMode: y,
    jobRefreshRevision: P,
    sessionEpochRef: s,
    closingRef: e,
    activeLoadAbortRef: t
  }), N = C(() => {
    var F;
    e.current = !0, (F = t.current) == null || F.abort();
  }, []), _ = W(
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
    sourceOnly: b,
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
    download: _,
    refreshJobArtifacts: A,
    refreshJobStatus: x,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: N
  };
}
const ah = 160, sh = 8, ih = 0;
function ch() {
  const e = R(null), [t, n] = L(null), [r, o] = L(ih), a = C((s) => {
    e.current = s, n(s);
  }, []);
  return D(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (l) => {
      !Number.isFinite(l) || l < ah || o((u) => Math.abs(u - l) < sh ? u : l);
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
function lh(e) {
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
const Wr = { source: 0, translated: 0 };
function uh(e, t) {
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
  const [d, f] = L(() => ({
    identity: l,
    pages: Wr
  })), [m, w] = L(() => ({ identity: l, tick: 0 })), b = d.identity === l ? d.pages : Wr, p = m.identity === l ? m.tick : 0, k = lh({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: g } = k, y = C((x, M) => {
    u.current === l && f((N) => {
      const _ = N.identity === l ? N.pages : Wr;
      return _[M] === x && N.identity === l ? N : {
        identity: l,
        pages: { ..._, [M]: x }
      };
    });
  }, [l]), v = R(null), S = C(() => {
    v.current && clearTimeout(v.current);
    const x = l;
    v.current = setTimeout(() => {
      v.current = null, u.current === x && w((M) => ({
        identity: x,
        tick: M.identity === x ? M.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  D(() => (v.current && (clearTimeout(v.current), v.current = null), f((x) => x.identity === l && x.pages.source === 0 && x.pages.translated === 0 ? x : { identity: l, pages: { source: 0, translated: 0 } }), w((x) => x.identity === l && x.tick === 0 ? x : { identity: l, tick: 0 }), () => {
    v.current && (clearTimeout(v.current), v.current = null);
  }), [l]);
  const E = W(
    () => Math.max(b.source, b.translated),
    [b]
  ), T = g === "translated" ? b.translated : b.source || b.translated, I = t == null ? void 0 : t.userZoom, P = t == null ? void 0 : t.shellWidth, A = `${l}-${p}-${I}-${n}-${b.source}-${b.translated}-${P}`;
  return {
    ...k,
    numPagesByPane: b,
    hudNumPages: E,
    primaryNumPages: T,
    metricsTick: p,
    onNumPages: y,
    onMetrics: S,
    rowSyncRevision: A
  };
}
const _e = "data-reader-page", Ne = "data-reader-pane", Ir = "data-natural-height", Ic = "reader-react-root", oa = "reader-react-grid", Ac = "reader-react-scroll-shell", jt = "reader-react-pdf-pane", Nc = "reader-react-pdf-page", vr = "reader-react-pdf-page-placeholder", aa = "reader-react-pdf-page-slot";
function cn(e, t) {
  const n = e != null ? `[${_e}="${e}"]` : `[${_e}]`;
  return t ? `${n}[${Ne}="${t}"]` : n;
}
function Ar() {
  return `.${aa}[${_e}]`;
}
function kr(e) {
  return Number(e.getAttribute(_e));
}
const _c = 0.25, Sr = 1, dh = 0.05, Vn = 0.5, fh = 16, hh = 8, Lc = fh + hh, mh = 720;
function en() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Cc(e) {
  return Number.isFinite(e) && e < mh;
}
function Gt(e, t = Number.POSITIVE_INFINITY) {
  return Cc(t) && (e === "source" || e === "translated") ? Sr : Vn;
}
function kt(e) {
  return Number.isFinite(e) ? Math.min(Sr, Math.max(_c, e)) : Vn;
}
function On(e, t) {
  const n = kt(Number(e) + t * dh);
  return Math.round(n * 100) / 100;
}
function ph(e) {
  return Math.round(kt(e) * 100);
}
function $c(e) {
  const n = (Number(e) || 0) - Lc;
  return Math.max(160, Math.floor(n));
}
function gh(e, t = Vn) {
  const n = kt(t);
  return $c((Number(e) || 0) * n);
}
function yh(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${Ne}]`)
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
const bh = 8;
function wh(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < bh ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Oc = 200, sa = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], ps = "wove";
function vh(e) {
  var t;
  return (t = sa.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const kh = 960;
function Sh(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function Th(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < kh ? "off" : e;
}
function Tn(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Eh(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function gs(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), a = Eh(Tn(e, n) + t, n);
  return Math.min(o, Math.max(1, a));
}
const xh = [
  "markdown",
  "annotations",
  "whiteboard"
], Mh = xh;
function Dc(e) {
  return Mh.includes(e);
}
const Ph = "retainpdf:reader:view:v1:", ys = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), Rh = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function Fc() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function ko(e) {
  return `${e || ""}`.trim();
}
function Ih({
  documentId: e,
  jobId: t
}) {
  const n = ko(e);
  if (n) return `document:${n}`;
  const r = ko(t);
  return r ? `job:${r}` : "";
}
function Bc(e) {
  const t = ko(e);
  return t ? `${Ph}${t}` : "";
}
function Ah(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function Nh(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!ys.has(t) || !ys.has(n) || t === n))
    return { left: t, right: n };
}
function _h(e) {
  return e === null ? null : Dc(e) ? e : void 0;
}
function Lh(e) {
  return Rh.has(e) ? e : void 0;
}
function zc(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = Ah(t.anchor), r = Number(t.zoom), o = Lh(t.mode), a = Sh(t.spread), s = vh(t.bookPaper), i = Nh(t.splitLayout), c = _h(t.assistantPanel);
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
function je(e, t = Fc()) {
  const n = Bc(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? zc(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function $t(e, t, n = Fc()) {
  const r = Bc(e);
  if (!r || !n) return null;
  const o = je(e, n), a = zc({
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
function Ch(e, t, n = "") {
  var f;
  const [r, o] = L(() => {
    var m;
    return ((m = je(n)) == null ? void 0 : m.zoom) ?? Gt(e, en());
  }), a = R(r), s = R(n);
  a.current = r;
  const i = R(1), c = R(((f = je(n)) == null ? void 0 : f.zoom) !== void 0);
  D(() => {
    var b;
    if (s.current === n) return;
    s.current = n;
    const m = (b = je(n)) == null ? void 0 : b.zoom;
    c.current = m !== void 0;
    const w = m ?? Gt(e, en());
    i.current = 1, a.current = w, o(w);
  }, [e, n]), D(() => {
    if (c.current) return;
    const m = Gt(e, en()), w = a.current;
    Math.abs(m - w) < 5e-4 || (i.current = 1, a.current = m, o(m));
  }, [e]);
  const l = C((m, w) => {
    const b = kt(m), p = a.current;
    Math.abs(b - p) < 5e-4 || (i.current = (w == null ? void 0 : w.keepScroll) === !1 ? 1 : b / (p || 1), a.current = b, c.current = !0, $t(s.current, { zoom: b }), o(b));
  }, []), u = C((m) => {
    l(On(a.current, m));
  }, [l]), d = C((m) => {
    l(Gt(m));
  }, [l]);
  return Ce(() => {
    const m = i.current;
    Math.abs(m - 1) < 1e-3 || (i.current = 1, yh(t == null ? void 0 : t.current, m));
  }, [r, t]), { userZoom: r, onZoomChange: l, stepZoom: u, resetZoom: d };
}
function $h(e, t) {
  const [n, r] = L(() => {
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
  const c = C((u) => {
    var d;
    u !== s.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), s.current = u, $t(a.current, { spread: u }), r(u));
  }, []), l = C(() => {
    c(s.current === "off" ? o.current : "off");
  }, [c]);
  return { spread: n, setSpread: c, toggleSpread: l };
}
const Oh = 160, Dh = 3e-3, bs = 50, Fh = 16, Bh = 800;
function zh(e, t = 0) {
  const n = t === 1 ? Fh : t === 2 ? Bh : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-bs, Math.min(bs, r));
  return Math.exp(-o * Dh);
}
function Hh(e, t, n = 0) {
  return kt(e * zh(t, n));
}
function Uh(e) {
  return Math.round(kt(e) * 100) / 100;
}
function jh(e, t, n) {
  const r = kt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return kt(t) / r;
  const a = (o + Lc) / r;
  return $c(a * kt(t)) / o;
}
function Wh(e) {
  return Array.from(e.querySelectorAll(Ar()));
}
function qh(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function Kh(e, t, n) {
  let r = null;
  for (const s of Wh(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = qh(i, t, n);
    if ((!r || c < r.distance) && (r = { el: s, rect: i, distance: c }), c === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: a } = r;
  return {
    page: o.getAttribute(_e) || "",
    pane: o.getAttribute(Ne) || "",
    fracX: (t - a.left) / a.width,
    fracY: (n - a.top) / a.height,
    clientX: t,
    clientY: n,
    pageWidth: a.width
  };
}
function Vh(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function Hc(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${Ar()}[${_e}="${t.page}"][${Ne}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (Vh(n, e).scrollLeft += a);
}
function Xh(e, t, n, r) {
  const o = e.querySelector(`.${oa}`);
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
const Yh = 600, Jh = 1e3;
function Gh(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || Hc(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), Jh);
  function l() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return l;
}
function Zh(e, t, n) {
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
      const d = Uh(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        yn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, yn(f.grid));
      }, Yh), s.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var m, w;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (m = i.current) == null || m.call(i), i.current = null;
        const b = s.current;
        b && (b.fallback && clearTimeout(b.fallback), s.current = null, yn(b.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: Kh(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = Hh(d.target, u.deltaY, u.deltaMode);
      const f = jh(d.start, d.target, ((w = d.anchor) == null ? void 0 : w.pageWidth) ?? 0);
      d.grid = Xh(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, Oh);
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
    c && (s.current = null, c.fallback && clearTimeout(c.fallback), yn(c.grid), !(!e || !c.anchor) && (Hc(e, c.anchor), (l = i.current) == null || l.call(i), i.current = Gh(e, c.anchor)));
  }, [t, e]);
}
function Qh(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = R(t), a = R(n), s = R(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: C((c) => {
    c !== o.current && (s.current(), a.current(c));
  }, []) };
}
const ia = 16;
function Uc(e, t = ia) {
  return e.getBoundingClientRect().top + t;
}
function jc(e, t) {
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
  const o = kr(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const a = n.getBoundingClientRect(), s = a.height > 0 ? a.height : 1, i = Math.min(1, Math.max(0, (t - a.top) / s));
  return { el: n, page: o, fraction: i };
}
function tn(e, t, n = ia) {
  if (!e)
    return null;
  const r = cn(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = Uc(e, n), i = jc(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Ot(e, t, n = "auto", r, o = ia) {
  if (!e || !t)
    return !1;
  const a = Math.max(1, Math.floor(Number(t.page) || 1)), s = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(cn(a, r))), i || (i = e.querySelector(cn(a))), !i)
    return !1;
  const c = e.getBoundingClientRect(), l = i.getBoundingClientRect();
  if (c.height <= 0 || l.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = l.height > 0 ? l.height : i.offsetHeight, d = e.scrollTop + (l.top - c.top), f = Math.max(0, d + s * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function em(e, t, n = "smooth", r) {
  return Ot(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function So(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let a = !1, s = !1;
  const i = [], c = () => {
    var u;
    if (a) return;
    Ot(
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
function tm(e, t, n) {
  return So(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function Wc(e, t) {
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
function nm(e, t, n = !0, r = "", o) {
  const [a, s] = L(1);
  return D(() => {
    if (!n || t <= 0) {
      s(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let c = !1, l = null, u = 0;
    const d = cn(void 0, o), f = () => {
      if (c) return;
      const b = Array.from(i.querySelectorAll(d));
      if (!b.length)
        return;
      const p = Uc(i), k = jc(b, p);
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
const rm = `canvas, .react-pdf__Page, .${Nc}, .${vr}`, ws = /* @__PURE__ */ new WeakMap();
function om(e) {
  const t = Number(e.getAttribute(Ir));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = ws.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(rm), ws.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function am(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function sm(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(Ar()).forEach((r) => {
    const o = kr(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = om(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function im(e, t, n = "", r) {
  const [o, a] = L(() => /* @__PURE__ */ new Map()), s = R(o), i = R(r);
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
      const v = sm(y);
      am(s.current, v) || (s.current = v, a(v)), u && !d && (d = !0, (S = i.current) == null || S.call(i));
    }, m = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    m();
    const w = window.setTimeout(m, 100), b = window.setTimeout(() => {
      u = !0, m();
    }, 300), p = window.setTimeout(m, 700), k = e.current;
    let g = null;
    return k && typeof ResizeObserver < "u" && (g = new ResizeObserver(() => m()), g.observe(k)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(w), window.clearTimeout(b), window.clearTimeout(p), g == null || g.disconnect();
    };
  }, [e, t, n]), o;
}
const cm = [0, 48, 140, 320, 560], lm = 700, um = [80, 200, 400], dm = 500, fm = 50, hm = /* @__PURE__ */ new Set([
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
]), mm = 180, vs = [0, 48, 140, 320, 700, 1200];
function pm(e, t) {
  var M;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = R(
    ((M = je(a)) == null ? void 0 : M.anchor) || { page: 1, fraction: 0 }
  ), c = R(null), l = R(!1), u = R(r), d = R(null), f = R(null), m = R(null), w = R(null), b = R(a), p = R(""), k = R(n);
  k.current = n;
  const g = C(() => {
    var N;
    (N = d.current) == null || N.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), y = C(() => {
    !l.current && c.current == null || (g(), m.current != null && (clearTimeout(m.current), m.current = null), c.current = null, l.current = !1);
  }, [g]), v = C((N = !1) => {
    w.current != null && (clearTimeout(w.current), w.current = null);
    const _ = () => {
      w.current = null, $t(b.current, {
        anchor: at(i.current)
      });
    };
    N ? _() : w.current = setTimeout(_, mm);
  }, []), S = C((N) => {
    i.current = at(N), c.current = null, m.current != null && clearTimeout(m.current), m.current = setTimeout(() => {
      m.current = null, l.current = !1;
    }, fm);
  }, []);
  D(() => {
    if (!o)
      return;
    let N = !1, _ = null, F = null, B = null;
    const Y = () => {
      if (N) return;
      const X = e.current;
      if (!X) {
        B = setTimeout(Y, 50);
        return;
      }
      _ = X, F = () => {
        if (l.current)
          return;
        const ee = tn(_, k.current);
        ee && (i.current = ee, v());
      }, _.addEventListener("scroll", F, { passive: !0 }), l.current || F();
    };
    return Y(), () => {
      N = !0, B != null && clearTimeout(B), _ && F && _.removeEventListener("scroll", F);
    };
  }, [o, r, n, e, v]), D(() => {
    if (!o) return;
    const N = e.current;
    if (!N) return;
    const _ = (F) => {
      F.metaKey || F.ctrlKey || F.altKey || hm.has(F.key) && y();
    };
    return N.addEventListener("wheel", y, { passive: !0 }), N.addEventListener("touchmove", y, { passive: !0 }), window.addEventListener("keydown", _), () => {
      N.removeEventListener("wheel", y), N.removeEventListener("touchmove", y), window.removeEventListener("keydown", _);
    };
  }, [o, e, y]), Ce(() => {
    var _;
    if (b.current === a) return;
    v(!0), g(), m.current != null && (clearTimeout(m.current), m.current = null), b.current = a, p.current = "";
    const N = (_ = je(a)) == null ? void 0 : _.anchor;
    i.current = N ? at(N) : { page: 1, fraction: 0 }, c.current = null, l.current = !!a, u.current = r;
  }, [a, r, v, g]), D(() => {
    var _;
    if (!o || !s || !a || p.current === a) return;
    p.current = a;
    const N = at(
      ((_ = je(a)) == null ? void 0 : _.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = N, c.current = N, l.current = !0, g(), d.current = So(
      () => e.current,
      N,
      {
        behavior: "auto",
        pane: k.current,
        delaysMs: vs,
        onDone: () => S(N)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(N);
    }, Math.max(...vs) + 160), () => g();
  }, [o, s, a, e, S, g]), D(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, g();
      return;
    }
    const N = c.current ? at(c.current) : at(i.current);
    return l.current = !0, c.current = N, i.current = N, g(), d.current = So(
      () => e.current,
      N,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: cm,
        onDone: () => S(N)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(N);
    }, lm), () => {
      g();
    };
  }, [r, o, n, e, S, g]), D(() => () => {
    g(), m.current != null && (clearTimeout(m.current), m.current = null), v(!0);
  }, [g, v]);
  const E = C(() => {
    const N = tn(
      e.current,
      k.current
    );
    return at(N || i.current);
  }, [e]), T = C(() => {
    l.current = !0;
    const N = tn(
      e.current,
      k.current
    ), _ = at(N ?? i.current);
    return i.current = _, c.current = _, v(), _;
  }, [e, v]), I = C((N, _, F) => {
    const B = F || k.current, Y = Wc(N, _ || 1), X = { page: Y, fraction: 0 };
    i.current = X, l.current = !0, c.current = X, v(), g(), em(e.current, Y, "smooth", B), d.current = tm(
      () => e.current,
      Y,
      {
        behavior: "auto",
        pane: B,
        delaysMs: um,
        onDone: () => S(X)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(X);
    }, dm);
  }, [e, S, g, v]), P = C(() => at(i.current), []), A = C(() => l.current, []), x = C(() => {
    if (!l.current || !c.current)
      return;
    const N = at(c.current);
    Ot(
      e.current,
      N,
      "auto",
      k.current
    );
  }, [e]);
  return {
    lockFromShell: E,
    beginModeSwitch: T,
    goToPage: I,
    getAnchor: P,
    isRestoring: A,
    repinIfRestoring: x
  };
}
function gm(e, t) {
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
function qc(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const ym = [0, 80, 200, 400, 800], bm = 120, wm = 400;
function vm(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = R(a);
  d.current = a;
  const f = R(s);
  f.current = s;
  const m = R(i);
  m.current = i;
  const w = R(n);
  w.current = n, D(() => {
    var v, S;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const b = of(), p = gm(b, f.current);
    if (p == null && (b != null && b.blockId) && !u) return;
    const k = qc(b, p, { jobId: c, documentId: l });
    if (t.current === k)
      return;
    if (p == null) {
      t.current = k, (v = w.current) == null || v.call(w);
      return;
    }
    t.current = k, b && ((S = m.current) == null || S.call(m, b, p));
    const g = [];
    let y = 0;
    for (const E of ym)
      y = Math.max(y, E), g.push(
        setTimeout(() => {
          d.current(p);
        }, E)
      );
    return g.push(
      setTimeout(() => {
        var E;
        (E = w.current) == null || E.call(w);
      }, y + bm)
    ), () => {
      for (const E of g) clearTimeout(E);
    };
  }, [r, o, c, l, t, u]);
}
function km(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Sm(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = wm,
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
      const w = ((k = globalThis.location) == null ? void 0 : k.search) || "", b = id(w, o, u.current);
      if (f.current = o, b === null) return;
      const p = `${new URLSearchParams(b).get("block_id") || ""}`.trim();
      t.current = qc(
        { blockId: p },
        o,
        { jobId: i, documentId: c }
      ), (d.current || km)(b);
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
function Tm(e) {
  const t = R(""), [n, r] = L(!1), o = C(() => r(!0), []), a = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  vm(a, t, o), Sm(e, t, n);
}
const bn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Em(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function ks(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function Kc(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = ks(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = ks(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function xm(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = Kc(r, t, n);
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
function Mm(e) {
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
function Pm(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function Rm(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Im(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function Am(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Ss = [250, 500, 1e3, 2e3, 4e3], qr = [80, 160, 320, 640, 1e3, 1500], Ts = [250, 500, 1e3, 2e3, 4e3, 5e3];
function To(e, t) {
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
function ca(e) {
  return md(e) ? `${e.code || ""}`.trim() : "";
}
function Gn(e, t) {
  const n = ca(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function Nm(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (Kc(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      a = pd(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      a = c;
      const l = ca(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = qr[Math.min(s, qr.length - 1)];
    if (await To(i, r), s >= qr.length + 2) throw a;
  }
}
function _m({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = L(bn), s = R(o), i = R("");
  s.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = Cn(l) ? l : "";
  return D(() => {
    if (!n || !c) {
      i.current = "", s.current = bn, a(bn);
      return;
    }
    const d = r === void 0 ? wc() : r, f = i.current === c;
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
    const b = {
      ...f ? s.current : bn,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    s.current = b, a(b);
    const p = (y) => {
      m.signal.aborted || a((v) => {
        const S = y(v);
        return s.current = S, S;
      });
    }, k = async () => {
      let y = 0;
      for (; !m.signal.aborted; )
        try {
          const v = await d.fetchLayout(c, { signal: m.signal });
          w = !0, p((S) => ({
            ...S,
            layoutByPage: Em(v),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (v) {
          if ((v == null ? void 0 : v.name) === "AbortError") return;
          const S = ca(v);
          if (!(S === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !S)) {
            p((T) => ({
              ...T,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: Gn(v, "实时译文暂不可用")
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
            error: Gn(v, "正在等待 OCR 版面数据")
          })), await To(Ss[Math.min(y, Ss.length - 1)], m.signal).catch(() => {
          }), y += 1;
        }
    };
    return (async () => {
      if (await k(), !w || m.signal.aborted) return;
      let y = 0;
      for (; !m.signal.aborted; ) {
        u || p((v) => ({
          ...v,
          connection: v.lastSeq > 0 ? "reconnecting" : "connecting",
          jobStatus: l,
          // 保留已有错误：首页还没提交（lastSeq 为 0）时恰恰是最容易出错的阶段，
          // 此前这里把它清成空串，UI 于是一直显示「连接中」，用户看到的是
          // "正在努力"，实际可能已经在反复失败。
          error: v.error
        }));
        try {
          await d.streamEvents(c, {
            afterSeq: s.current.lastSeq,
            signal: m.signal,
            onEvent: async (v) => {
              if (v.seq <= s.current.lastSeq) return;
              let S;
              try {
                S = await Nm(
                  c,
                  v,
                  s.current,
                  m.signal,
                  d
                );
              } catch (E) {
                if ((E == null ? void 0 : E.name) === "AbortError" || m.signal.aborted) throw E;
                p((T) => ({
                  ...T,
                  lastSeq: Math.max(T.lastSeq, v.seq),
                  error: Gn(E, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              p((E) => {
                const T = xm(E, v, S);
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
        } catch (v) {
          if ((v == null ? void 0 : v.name) === "AbortError" || m.signal.aborted) return;
          p((S) => ({
            ...S,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: Gn(v, "实时译文连接已中断，正在重连")
          }));
        }
        if (m.signal.aborted) return;
        if (u) {
          p((v) => ({
            ...v,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await To(Ts[Math.min(y, Ts.length - 1)], m.signal).catch(() => {
        }), y += 1;
      }
    })(), () => m.abort();
  }, [n, r, c, u]), o;
}
function Lm(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), c = Number(s.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function Cm(e, t = !0) {
  const [n, r] = L(() => /* @__PURE__ */ new Map());
  return D(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = Je().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(Lm(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const $m = 4500;
function Om(e) {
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
const Dm = /* @__PURE__ */ new Set(["book", "translate"]);
function Vc(e) {
  return !!(e.jobId && e.sourceUrl && Dm.has(e.workflow));
}
function Fm(e) {
  return !!(Vc(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function Bm() {
  const e = oh(), t = Vc({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = Fm({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = R({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !Cn(o) && (r.current.running = !0);
  const a = _m({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: c, bindShell: l } = ch(), u = Cm(e.jobId, !e.sourceOnly), d = Ih({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: m, onZoomChange: w } = Ch(e.mode, s, d);
  Zh(i, m, w);
  const b = uh(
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
  ), p = R(null), { spread: k, toggleSpread: g } = $h(d, () => {
    var G;
    return (G = p.current) == null ? void 0 : G.call(p);
  }), y = Th(k, b.compareMode, c), v = y === "off" ? e.mode : `${e.mode}:${y}`, {
    beginModeSwitch: S,
    goToPage: E,
    repinIfRestoring: T
  } = pm(s, {
    primaryPane: b.primaryPane,
    mode: v,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: b.primaryNumPages > 0
  });
  p.current = S, D(() => {
    T();
  }, [c, T]);
  const I = im(
    s,
    b.compareMode,
    b.rowSyncRevision,
    T
  ), P = nm(
    s,
    b.primaryNumPages,
    !e.boot.loading,
    `${v}-${m}-${b.metricsTick}`,
    b.primaryPane
  ), A = C((G, de) => {
    var le, oe;
    const be = Math.max(
      Number(b.hudNumPages) || 0,
      Number(b.primaryNumPages) || 0,
      Number((le = b.numPagesByPane) == null ? void 0 : le.source) || 0,
      Number((oe = b.numPagesByPane) == null ? void 0 : oe.translated) || 0
    );
    E(G, be, de);
  }, [E, b.hudNumPages, b.primaryNumPages, b.numPagesByPane]), [x, M] = L(null), N = R(null), _ = C((G) => {
    N.current && clearTimeout(N.current), M(G), G && (N.current = setTimeout(() => M(null), $m));
  }, []);
  D(() => () => {
    N.current && clearTimeout(N.current);
  }, []);
  const F = C((G) => {
    const de = Hr(e.regions, G);
    return de ? ns(de, b.primaryPane).page : null;
  }, [e.regions, b.primaryPane]), B = C((G, de) => {
    const be = de || b.primaryPane, le = typeof G == "object" && G ? `${G.block_id || ""}`.trim() : "", oe = typeof G == "object" && G ? `${G.image_url || ""}`.trim() : "", Z = typeof G == "object" && G ? G.page_idx != null ? Number(G.page_idx) + 1 : G.page != null ? Number(G.page) : null : typeof G == "number" ? G + 1 : null, ie = ld(e.regions, oe, Z) || Hr(e.regions, le) || (typeof G == "object" ? ud(e.regions, G) : null);
    let ae = ie ? ns(ie, be).page : null;
    ae == null && (ae = Om(G)), !(ae == null || ae < 1) && (_(ie), A(ae, be));
  }, [_, A, b.primaryPane, e.regions]);
  Tm({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: b.hudNumPages || 0,
    currentPage: P,
    goToPage: A,
    resolveBlockPage: F,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (G) => {
      _(Hr(e.regions, G.blockId));
    }
  });
  const { setModeKeepingPage: Y } = Qh({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: S
  });
  D(() => {
    _(null);
  }, [f, _]);
  const X = !e.boot.loading && !e.boot.failed, ee = W(() => ({ bindShell: l, shellEl: i, shellWidth: c, shellRef: s }), [l, i, c, s]), re = W(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), ue = W(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: m,
    onZoomChange: w,
    spread: k,
    layoutSpread: y,
    toggleSpread: g,
    shell: ee,
    panes: b,
    sessionFiles: re,
    rowHeights: I,
    goToPage: A,
    activeRegion: x,
    jumpToAnchor: B,
    setModeKeepingPage: Y,
    download: e.download,
    showHud: X,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, ee, b, re, I, A, x, B, Y, X, m, w, k, y, g, d, a, n, u]);
  return W(() => ({
    ...ue,
    currentPage: P
  }), [ue, P]);
}
const zm = [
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
], Hm = [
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
function Um(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of zm)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function jm(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const Wm = ".reader-notes-panel";
function Dn(e) {
  return e instanceof Element ? !!e.closest(Wm) : !1;
}
function qm(e) {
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
    const w = (b) => {
      var g, y;
      if (b.defaultPrevented || b.metaKey || b.ctrlKey || b.altKey || jm(b.target) || Dn(b.target))
        return;
      const p = b.key, k = Um(p);
      if (k) {
        if (k.mode) {
          if (n && k.mode !== "source")
            return;
          b.preventDefault(), r(k.mode);
          return;
        }
        if (k.action === "spread") {
          if (!d || t === "compare" || b.repeat) return;
          b.preventDefault(), d();
          return;
        }
        if (k.action === "doc-dark") {
          if (!l || b.repeat) return;
          b.preventDefault(), l();
          return;
        }
        if (!(k.requiresPages && i <= 0)) {
          if (b.preventDefault(), f && k.action.startsWith("zoom-")) {
            k.action === "zoom-reset" ? (g = f.current) == null || g.zoomReset() : (y = f.current) == null || y.zoomBy(k.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (k.action) {
            case "zoom-in":
              a(On(o, 1));
              return;
            case "zoom-out":
              a(On(o, -1));
              return;
            case "zoom-reset":
              a(Gt(t, en()));
              return;
            case "next-page":
              c(gs(s, 1, u, i));
              return;
            case "prev-page":
              c(gs(s, -1, u, i));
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
const Km = "retainpdf:soft-reader-close";
function Vm() {
  return new URL("./index.html", window.location.href).href;
}
function Xm() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: Km },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function Ym(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function Jm() {
  if (!(typeof window > "u") && !Xm()) {
    if (Ym(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(Vm());
  }
}
function Gm({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function Zm({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ O(Gm, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), Jm();
  }, children: [
    /* @__PURE__ */ h(sc, { className: "reader-close-home-icon", ...ve, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const Qm = 3e3, ep = 8;
async function tp(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function np(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function rp(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = Qm;
  const r = [], o = (s, i, c) => {
    const l = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = np(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const m = c ? `${c}.${u}` : `${u}`, w = { id: m, title: f, page: null, level: i, children: [] };
      r.push({ node: w, dest: d.dest }), l.push(w), i < ep && Array.isArray(d.items) && d.items.length && (w.children = o(d.items, i + 1, m));
    }
    return l;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await tp(e, i);
  })), a;
}
function la(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function op(e, t) {
  let n = null;
  for (const r of la(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const Rt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), ap = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, sp = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, ip = {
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
}, Es = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function cp(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => Es(o ?? a ?? "", ap)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => Es(o ?? a ?? "", sp)).replace(/\\([a-zA-Z]+)/gu, (r, o) => ip[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function lp(e) {
  return Rt(e.translatedBlockText) || Rt(e.translated.text) || Rt(e.source.text);
}
const up = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function dp(e) {
  const t = [];
  for (const n of e) {
    if (!up(n)) continue;
    const r = cp(lp(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    a && a.text === r && a.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const fp = 24, hp = 60;
function xs(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - fp), o = Math.min(e.length, n + t.length + hp), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function mp(e, t, n = 200) {
  const r = Rt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = Rt(a.translatedBlockText) || Rt(a.translated.text), c = i ? xs(i, r) : null, l = c ?? xs(Rt(a.source.text), r);
    if (l && (o.push({ itemId: a.itemId, page: s, side: c ? "translated" : "source", ...l }), o.length >= n))
      break;
  }
  return o;
}
function Zn(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function En(e, t) {
  const n = Rt(t).toLowerCase();
  if (!n || !e) return Zn(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${Zn(e.slice(a, s))}<mark class="reader-find-mark">${Zn(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + Zn(e.slice(a));
}
function pp(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const gp = /^data-[a-z0-9-]+$/;
function Ms(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function yp(e, t, n = "") {
  if (!t.length) return En(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += En(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([c]) => gp.test(c)).map(([c, l]) => ` ${c}="${Ms(l)}"`).join("");
    o += `<mark class="${Ms(s.className)}"${i}>${En(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + En(e.slice(a), n);
}
function Oe(e) {
  return typeof e == "string" ? e : "";
}
function bp(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function wp(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function vp(e) {
  return {
    source: Oe(e == null ? void 0 : e.source_text) || Oe(e == null ? void 0 : e.unit_source_text),
    translated: Oe(e == null ? void 0 : e.protected_translated_text) || Oe(e == null ? void 0 : e.translated_text)
  };
}
const kp = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function Xc(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Sp(e) {
  const t = Xc(e).sort((r, o) => Oe(r.ts).localeCompare(Oe(o.ts)));
  return t.length ? [
    { text: Oe(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Oe(r.new_text),
      label: kp[Oe(r.source)] || Oe(r.source) || "修订",
      ts: Oe(r.ts),
      reason: Oe(r.reason)
    }))
  ].reverse() : [];
}
function Tp(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Ep(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Oe(r.finished_at) || Oe(n.finished_at) || "";
}
function xp(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = Xc(e).sort((a, s) => Oe(a.ts).localeCompare(Oe(s.ts)));
  for (const a of o) {
    const s = new Date(Oe(a.ts)).getTime(), i = Oe(a.reader_item_id) || Oe(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, Oe(a.new_text));
  }
  return n;
}
const Mp = {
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
function Pp(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Mp[Oe(n.kind)] || Oe(n.kind) || "问题", o = Oe(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const Rp = /* @__PURE__ */ new Set(["text", "formula"]);
function ua(e) {
  return Rp.has(e);
}
function Yc(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || ua(We(n));
}
function Ip(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !ua(We(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const Ap = 300, Np = 72;
function _p(e, t) {
  if (e.width >= Ap && e.height >= Np)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const Lp = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function Cp(e, t, n) {
  return e.flatMap((r) => {
    if (!Lp.has(We(r.region))) return [];
    const o = tt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function Ps(e, t, n) {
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
async function $p(e) {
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
const Op = "reader-text-hover-copy", Dp = "reader-text-hover-edit", Fp = "reader-text-hover-zoom", Bp = "reader-text-hover-id";
function zp(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const Jc = "reader-text-hover-tools";
function Qn({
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
const Hp = 26, Up = 220;
function jp(e, t = Up) {
  return e.height < Hp * 2 || e.width < t;
}
function Wp({ state: e }) {
  return /* @__PURE__ */ h(e === "copied" ? $n : e === "failed" ? ht : Xo, { ...Re, "aria-hidden": !0 });
}
function qp({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [c, l] = L("idle"), [u, d] = L("idle"), [f] = L(() => zp()), m = R([]), w = (e == null ? void 0 : e.itemId) || "";
  if (D(() => {
    l("idle"), d("idle");
    const S = m.current;
    return () => {
      S.forEach((E) => window.clearTimeout(E)), m.current = [];
    };
  }, [w]), !e) return null;
  const b = dd(e.highlight.region, t), p = We(e.highlight.region), k = (S, E) => async (T) => {
    T.preventDefault(), T.stopPropagation();
    const I = await $p(S);
    E(I ? "copied" : "failed"), m.current.push(window.setTimeout(() => E("idle"), 1200));
  }, g = p === "formula" ? "复制 LaTeX" : "复制", y = a || e.rect, v = s || (jp(y) ? "outside" : "inside");
  return /* @__PURE__ */ h("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ h(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": p,
      style: y,
      children: /* @__PURE__ */ O(
        "div",
        {
          className: Jc,
          "data-placement": v,
          style: v === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ h(
              Qn,
              {
                className: Bp,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: k(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && ua(p) ? /* @__PURE__ */ h(
              Qn,
              {
                className: Dp,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ h(ic, { ...Re, "aria-hidden": !0 })
              }
            ) : null,
            b ? /* @__PURE__ */ h(
              Qn,
              {
                className: Op,
                state: c,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: c === "copied" ? "已复制" : c === "failed" ? "复制失败" : g,
                onClick: k(b, l),
                children: /* @__PURE__ */ h(Wp, { state: c })
              }
            ) : null,
            o ? /* @__PURE__ */ h(
              Qn,
              {
                className: Fp,
                state: "idle",
                label: "放大看这一块",
                title: p === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ h(gd, { ...Re, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function Kp(e, t) {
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
function Vp(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = tt(
      Kp(e, a),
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
const Xp = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', Yp = 256, wn = /* @__PURE__ */ new Map();
function Jp(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function Gc(e) {
  const t = `${e || ""}`, { text: n, slots: r } = gc(t, { bareLatex: !0 }), o = Jp(n), a = Yd(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = wn.get(t);
  if (!s && (s = yc(o, r), wn.set(t, s), wn.size > Yp)) {
    const i = wn.keys().next().value;
    i !== void 0 && wn.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function Kr(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function wt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function Gp(e, t) {
  const n = e.typography, r = wt(t) || 1, o = wt(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = Kr(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(s, i * r)), l = wt(n == null ? void 0 : n.fit_min_font_size_pt), u = wt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), m = o ? o * r : c, w = wt(n == null ? void 0 : n.leading_em), b = [
    wt(n == null ? void 0 : n.padding_top_pt) || 0,
    wt(n == null ? void 0 : n.padding_right_pt) || 0,
    wt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    wt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((p) => p * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || Xp,
    fontSizePx: Math.max(d, Math.min(f, m)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: w ? 1 + w : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (Kr(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : Kr(e.kind) ? "center" : "justify",
    padding: b,
    exact: !!o
  };
}
function Zp(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: a } = r, s = /* @__PURE__ */ new Map(), i = (d) => {
    const f = s.get(d);
    if (f !== void 0) return f;
    const { width: m, height: w } = e(d), b = m <= t + 0.5 && w <= n + 0.5;
    return s.set(d, b), b;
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
const Qp = 512, vn = /* @__PURE__ */ new Map();
let Eo = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Eo += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Eo += 1;
}));
function eg(e, t, n, r) {
  return [
    Eo,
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
function da({ item: e, pageScale: t }) {
  const n = R(null), r = W(
    () => Gc(e.translatedText),
    [e.translatedText]
  ), [o, a] = L(r.fallbackHtml), s = W(
    () => Gp(e, t),
    [e, t]
  );
  D(() => {
    let d = !0;
    return a(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && a(f);
    }), () => {
      d = !1;
    };
  }, [r]), Ce(() => {
    const d = n.current;
    if (!d) return;
    const [f, m, w, b] = s.padding, p = Math.max(1, e.rect.width - b - m), k = Math.max(1, e.rect.height - f - w), g = eg(o, p, k, s);
    let y = vn.get(g);
    if (y === void 0 && (y = Zp(
      (v) => (d.style.fontSize = `${v}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      p,
      k,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), vn.set(g, y), vn.size > Qp)) {
      const v = vn.keys().next().value;
      v !== void 0 && vn.delete(v);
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
function tg({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = W(
    () => Vp(e, t, n, r),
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
        da,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const ng = dn(tg);
function rg({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((a) => t.has(a.itemId) && a.itemId !== r);
  return o.length ? /* @__PURE__ */ h("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((a) => {
    const s = a.highlight.pageSize.width;
    return /* @__PURE__ */ O("div", { className: "reader-edited-block", "data-reader-edited-id": a.itemId, children: [
      /* @__PURE__ */ h(
        da,
        {
          item: {
            itemId: a.itemId,
            translatedText: t.get(a.itemId) || "",
            status: "edited",
            kind: We(a.highlight.region),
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
const og = dn(rg), Zc = 24, Mt = Zc * 2 + 4, vt = 24, ag = 4, sg = 6, Dt = (e) => e.left + e.width, Nt = (e) => e.top + e.height;
function xn(e, t) {
  const n = Math.min(Dt(e), Dt(t)) - Math.max(e.left, t.left), r = Math.min(Nt(e), Nt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Rs = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= Dt(t) && r >= t.top && r <= Nt(t);
}, ig = (e) => e.height > 40 && e.height > e.width * 2.5;
function cg(e, t, n) {
  if (!t.length || e.height < vt || e.width < n + 8) return null;
  const r = Math.max(...t.map(Nt)), o = Dt(e) - 4 - n;
  for (const a of [r, Nt(e) - 2]) {
    const s = Math.max(e.top, a - vt), i = { left: o, top: s, width: n, height: vt };
    if (!t.some((c) => xn(i, c) > 0)) return s - e.top;
  }
  return null;
}
function lg(e, t) {
  const n = [], r = (a) => {
    const s = Zc + ag, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: Dt(e), top: i, width: s, height: Mt } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: Mt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - vt - 3, width: Mt, height: vt + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: Nt(e), width: Mt, height: vt + 3 } }), r(!0);
  const o = cg(e, t, Mt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: Dt(e) - 4 - Mt, top: e.top + o, width: Mt, height: vt } }), n;
}
function ug(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((g) => g.width > 0 && g.height > 0 && !ig(g)), i = s.filter((g) => Rs(g, t)), c = s.filter((g) => !Rs(g, t)), l = n.filter((g) => g !== t && xn(g, t) < t.width * t.height * 0.5), u = lg(t, i).filter(({ box: g, overhang: y }) => {
    const v = y ? sg : 0;
    return g.left >= -v && Dt(g) <= r + v && g.top >= 0 && Nt(g) <= o;
  }), d = ({ placement: g, tailTop: y }) => y === void 0 ? { placement: g } : { placement: g, tailTop: y }, f = ({ box: g }) => !c.some((y) => xn(g, y) > 0), m = u.filter((g) => g.placement !== "tail"), w = m.find((g) => f(g) && !l.some((y) => xn(g.box, y) > 0));
  if (w) return d(w);
  const b = m.find(f) || u.find((g) => g.placement === "tail" && f(g));
  if (b) return d(b);
  let p = null, k = Number.POSITIVE_INFINITY;
  for (const g of u) {
    const y = c.reduce((v, S) => v + xn(g.box, S), 0);
    y < k && (p = g, k = y);
  }
  return p ? d(p) : { placement: "outside" };
}
function dg(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - vt - 3 : Nt(r);
  return t >= r.left - 4 && t <= r.left + Mt + 4 && n >= a && n <= a + vt + 3;
}
const Vr = (e) => e.left + e.width, Xr = (e) => e.top + e.height;
function fg(e, t, n = 3, r = 6) {
  let o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > Vr(e) || d < e.top || d > Xr(e) || (o = Math.min(o, l.left), a = Math.min(a, l.top), s = Math.max(s, Vr(l)), i = Math.max(i, Xr(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, a - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(Vr(e) + r, s + n) - c.left, c.height = Math.min(Xr(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function hg(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function mg(e, t, n, r) {
  const [o, a] = L(null);
  return Ce(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? hg(s) : [], c = We(t.highlight.region) === "figure", l = i.length && !c ? fg(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: l, ...ug({ frame: l, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function Qc(e) {
  return e.isComposing || e.keyCode === 229;
}
function pg({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = L(null), [i, c] = L(!1), [l, u] = L([]), [d, f] = L(""), [m, w] = L(""), [b, p] = L(!1), [k, g] = L(null), [y, v] = L([]), S = r.drafts, E = r.generation, T = C(async (x, M) => {
    if (e)
      try {
        u(Sp(await e.fetchRevisions(x, M)));
      } catch {
        u([]);
      }
  }, [e]);
  D(() => {
    if (s(null), u([]), g(null), v([]), w(""), !e || !t || !n) return;
    let x = !1;
    return c(!0), e.loadItem(t, n).then((M) => {
      if (x) return;
      const N = M == null ? void 0 : M.item;
      if (!N) throw new Error("找不到这一段的译文。");
      const _ = `${(M == null ? void 0 : M.item_id) || n}`, { source: F, translated: B } = vp(N);
      s({ readerItemId: n, itemId: _, source: F, current: B }), f(S.get(n) ?? B);
    }).catch((M) => {
      x || g({ tone: "error", message: (M == null ? void 0 : M.message) || "读取这段译文失败。" });
    }).finally(() => {
      x || c(!1);
    }), T(t, n), () => {
      x = !0;
    };
  }, [e, t, n, T]);
  const I = C((x) => {
    f(x), n && S.set(n, x);
  }, [n, S]), P = C(async (x, M) => {
    if (!e || !a || b) return !1;
    const N = x ?? d;
    if (!N.trim()) return !1;
    p(!0), g(null), v([]);
    try {
      const _ = await e.revise(t, a.itemId, {
        translated_text: N,
        source: "user",
        reason: (M ?? m).trim() || "在阅读页手动修改",
        ...E.current != null ? { expected_generation: E.current } : {}
      }), F = Number(_ == null ? void 0 : _.generation);
      return Number.isFinite(F) && (E.current = F), S.delete(a.readerItemId), s({ ...a, current: N }), f(N), w(""), (_ == null ? void 0 : _.changed) === !1 ? g({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, N), g({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), T(t, a.readerItemId), !0;
    } catch (_) {
      const F = _;
      return (F == null ? void 0 : F.reason) === "generation_mismatch" && (E.current = null), g({ tone: "error", message: (F == null ? void 0 : F.message) || "保存失败，请稍后再试。" }), v(Pp(F == null ? void 0 : F.issues)), !1;
    } finally {
      p(!1);
    }
  }, [e, a, b, d, m, t, o, T, S, E]), A = C(() => {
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
    saving: b,
    status: k,
    issues: y,
    save: P,
    discardDraft: A
  };
}
const el = "reader-inline-edit";
function gg({ text: e }) {
  const [t, n] = L("");
  return D(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = Gc(e);
      n(a.fallbackHtml), a.richHtml.then((s) => {
        r && n(s);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ O("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ h("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ h("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function yg({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var A;
  const s = e.itemId, i = pg({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = L(!1), [u, d] = L(!1), f = R(null), m = _p(e.rect, t), w = W(() => Ip(o), [o]), b = w.indexOf(s), { loaded: p } = i, k = i.saving || i.loading, g = n.blockedReason, y = !p || i.draft === p.current, { close: v, select: S } = n, E = C((x) => {
    const M = w[b + x];
    M && (S(M), a == null || a(M));
  }, [w, b, S, a]), T = C(() => {
    i.discardDraft(), v();
  }, [i, v]), I = C(async (x, M) => {
    await i.save(x, M) && v();
  }, [i, v]);
  D(() => {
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
  const P = m.mode === "inline" ? { left: m.left, top: m.top, width: m.width } : { left: m.left, width: m.width, top: m.top, bottom: m.bottom };
  return /* @__PURE__ */ O(xe, { children: [
    m.mode === "popout" ? /* @__PURE__ */ h("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ O(
      "div",
      {
        className: `${el} is-${m.mode}`,
        style: P,
        role: "group",
        "aria-label": `改第 ${((A = n.target) == null ? void 0 : A.page) || "?"} 页这一段译文`,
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
            Vo,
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
          p ? /* @__PURE__ */ h(gg, { text: i.draft }) : null,
          /* @__PURE__ */ O("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h(Lt, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: b <= 0, onClick: () => E(-1), children: /* @__PURE__ */ h(yd, { ...Re, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(Lt, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: b < 0 || b >= w.length - 1, onClick: () => E(1), children: /* @__PURE__ */ h(bd, { ...Re, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              Pr,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: k || !!g || !p,
                onChange: (x) => i.setReason(x.target.value),
                onKeyDown: (x) => {
                  Qc(x.nativeEvent) || (x.key === "Enter" ? (x.preventDefault(), y || I()) : x.key === "Escape" && (x.preventDefault(), T()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ O(
              J,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((x) => !x),
                children: [
                  /* @__PURE__ */ h(wd, { ...Re, "aria-hidden": !0 }),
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
            const N = x.text === p.current, _ = [Tp(x.ts), x.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ O("li", { "data-block-edit-history": x.label, "data-current": N ? "true" : void 0, children: [
              /* @__PURE__ */ O("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ O("span", { children: [
                  _,
                  N ? "（现在用的）" : "",
                  x.reason ? ` · ${x.reason}` : ""
                ] }),
                N ? null : /* @__PURE__ */ h(
                  J,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: k || !!g,
                    onClick: () => {
                      I(x.text, `回到「${_.replace(" · ", " ")}」那一版`);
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
const Is = 6e3;
function tl(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function nl(e, t, n, r) {
  const o = e.width * t.width, a = e.height * t.height;
  let s = n * r / Math.max(1, o);
  const i = Math.max(o, a) * s;
  return i > Is && (s *= Is / i), {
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
  const s = R(null), [i, c] = L({ status: "loading", cssHeight: 0 }), l = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return D(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const m = f.getViewport({ scale: 1 }), w = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), b = nl(n, m, r, w), p = s.current, k = p == null ? void 0 : p.getContext("2d");
        if (!p || !k) return;
        p.width = b.canvasWidth, p.height = b.canvasHeight, c({ status: "loading", cssHeight: b.cssHeight });
        const g = f.getViewport({ scale: b.scale, offsetX: b.offsetX, offsetY: b.offsetY }), y = f.render({ canvasContext: k, viewport: g });
        d = y, await y.promise, u || c({ status: "ready", cssHeight: b.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && c((m) => ({ status: "error", cssHeight: m.cssHeight }));
      }
    })(), () => {
      u = !0, d == null || d.cancel();
    };
  }, [e, l]), /* @__PURE__ */ O(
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
const bg = 1600, Nr = { left: 0, top: 0, width: 1, height: 1 };
function rl(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function wg(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || c - i < 0.02 ? null : { left: a, top: i, width: s - a, height: c - i };
}
async function vg(e, t, n = Nr, r = bg) {
  const o = await e.getPage(t), a = nl(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, rl(s);
}
async function kg(e, t = Nr) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), rl(s);
}
function Sg(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function ol(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const kn = /* @__PURE__ */ new Map(), Tg = 512;
function As(e) {
  let t = kn.get(e);
  if (!t && (t = Jd(e, !1).then(ol), kn.set(e, t), kn.size > Tg)) {
    const n = kn.keys().next().value;
    n !== void 0 && kn.delete(n);
  }
  return t;
}
function Eg(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const Ns = "rgb(40, 110, 215)", xg = 70, Mg = 1400, Pg = 520, Rg = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function Ig(e) {
  if (Rg() || typeof e.animate != "function") return;
  const t = Eg(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: Ns }, { color: Ns, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function Ag(e, t, n) {
  return !t || !n ? As(e) : n(t).then((r) => ol(r) ?? As(e));
}
function Ng({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = W(() => {
    const p = /* @__PURE__ */ new Map(), k = [...e.blocks, ...e.tables.flatMap((g) => g.blocks)];
    for (const g of k) for (const y of g.lines) for (const v of y.items) "tex" in v && p.set(v.tex, v.svg);
    return [...p];
  }, [e]), [d, f] = L(() => /* @__PURE__ */ new Map());
  D(() => {
    let p = !0;
    return Promise.all(u.map(async ([k, g]) => [k, await Ag(k, g, s)])).then((k) => {
      p && f(new Map(k));
    }), () => {
      p = !1;
    };
  }, [u, s]);
  const m = Date.now() - o < 1500, w = R(null);
  D(() => {
    const p = w.current;
    if (!a || !p || typeof IntersectionObserver > "u") return;
    const k = [...p.querySelectorAll(".reader-layout-block")];
    for (const v of k) v.removeAttribute("data-risen");
    const g = /* @__PURE__ */ new Set(), y = new IntersectionObserver((v) => {
      for (const S of v) {
        if (!S.isIntersecting) continue;
        const E = S.target;
        E.setAttribute("data-risen", "run"), y.unobserve(E);
        const T = E.querySelectorAll(".reader-layout-line").length, I = setTimeout(() => {
          g.delete(I), E.setAttribute("data-risen", "done");
        }, Math.min(T * xg, Mg) + Pg + 100);
        g.add(I);
      }
    }, { threshold: 0.2 });
    for (const v of k) y.observe(v);
    return () => {
      y.disconnect();
      for (const v of g) clearTimeout(v);
    };
  }, [a, e]);
  const b = (p) => {
    var k;
    `${((k = globalThis.getSelection) == null ? void 0 : k.call(globalThis)) || ""}`.trim() || Ig(p.currentTarget);
  };
  return /* @__PURE__ */ O(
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
              children: p.lines.map((y, v) => /* @__PURE__ */ O("g", { className: "reader-layout-line", style: { "--l": v }, children: [
                c ? _g(y, c).map(([S, E], T) => /* @__PURE__ */ h(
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
                  const T = `${v}:${E}`;
                  if ("tex" in S) {
                    const I = d.get(S.tex);
                    if (!I) return null;
                    const P = Bf(S, y.baseline, p.fontSize);
                    return /* @__PURE__ */ h(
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
                        "data-baseline": y.baseline,
                        onClick: b,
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
                l ? Lg(y, l).map(({ mark: S, x0: E, x1: T }, I) => /* @__PURE__ */ O(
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
              ] }, v))
            },
            `${p.id}:${o}:${a ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function _g(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = fa(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(al(e, s, s + n.length));
  return a;
}
function fa(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function al(e, t, n) {
  const { starts: r } = fa(e), o = (s) => {
    const i = e.items[s + 1], c = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, a = (s) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= s && (i = c);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function Lg(e, t) {
  if (!e.items.length) return [];
  const { text: n } = fa(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = al(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function ha({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var y;
  const [d, f] = L(null), m = e.pages.has(t);
  D(() => {
    if (!m) return;
    let v = !0;
    return e.loadPage(t).then((S) => {
      v && f({ source: e, page: t, data: S });
    }), () => {
      v = !1;
    };
  }, [e, t, m]);
  const w = W(() => new Map(e.fonts.flatMap((v) => v.key ? [[v.key, v.family]] : [])), [e]), b = W(() => (v) => e.loadMath(v), [e]);
  if (!m) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const k = d.data;
  if (!k) return null;
  const g = ((y = e.background) == null ? void 0 : y.pageFor(t)) ?? null;
  return /* @__PURE__ */ O(xe, { children: [
    i && g ? /* @__PURE__ */ h(Xn, { pdf: i, page: g, region: Nr, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      Ng,
      {
        page: k,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: a,
        charRise: s,
        loadMath: b,
        fontByKey: w,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const sl = Ht(null), il = Ht(null);
function Cg({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(sl.Provider, { value: e, children: /* @__PURE__ */ h(il.Provider, { value: t, children: n }) });
}
function Ve() {
  return St(sl);
}
function Yn() {
  return St(il);
}
const cl = 1.414;
function $g({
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
  liveTranslationLayout: b,
  liveTranslationPage: p,
  showLiveTranslation: k = r === "source",
  liveTranslationMissing: g = !1
}) {
  var we, fe;
  const y = Ve(), v = y == null ? void 0 : y.revisedBlocks, S = y == null ? void 0 : y.blockEdit, E = S == null ? void 0 : S.pendingEdits, T = y == null ? void 0 : y.editBlock, I = (y == null ? void 0 : y.findTerm) || "", P = r === "translated" ? "translated" : y != null && y.compareVersion ? "compare" : "source", A = r === "translated" ? (y == null ? void 0 : y.translatedLayout) ?? null : null, x = !!(A != null && A.source.pages.has(e)), M = y == null ? void 0 : y.textMarks, N = W(
    () => M ? ({ str: q }) => yp(q, M(q), I) : I ? ({ str: q }) => En(q, I) : void 0,
    [I, M]
  ), _ = R(c ?? cl), [F, B] = L(_.current);
  D(() => {
    c != null && Math.abs(c - _.current) >= 1e-3 && (_.current = c, B(c));
  }, [c]);
  const Y = R(u);
  Y.current = u;
  const X = R(null), ee = R((q) => {
    var te;
    X.current = q, (te = Y.current) == null || te.call(Y, q);
  }).current, re = R(null), ue = R(`${t}@${n}`);
  Ce(() => {
    const q = `${t}@${n}`;
    ue.current !== q && (ue.current = q, o && Dg(X.current, re.current));
  }, [o, n, t]), D(() => {
    o || Yr(re.current);
  }, [o]), D(() => () => Yr(re.current), []);
  const G = Math.max(120, Math.floor(t * F)), de = Math.max(G, Math.ceil(s || 0)), be = tt(d, t, G), le = W(
    () => Cp(f, t, G),
    [G, f, t]
  ), [oe, Z] = L(null), ie = typeof w == "function", ae = ie ? m ?? null : oe, ye = (q) => {
    ie ? q !== (m ?? null) && (w == null || w(q)) : Z((te) => te === q ? te : q);
  }, U = W(
    () => le.find((q) => q.itemId === ae) || null,
    [ae, le]
  ), H = r === "translated" && ((we = S == null ? void 0 : S.target) == null ? void 0 : we.itemId) || "", $ = W(
    () => H && le.find((q) => q.itemId === H) || null,
    [H, le]
  ), V = mg(X, o ? U : null, le, t), Q = (q) => {
    var Se, Le, Pe, Fe;
    if (q.pointerType === "touch") return;
    if (y != null && y.pointerTaken) {
      ye(null);
      return;
    }
    if (q.buttons !== 0) {
      ye(null);
      return;
    }
    if ((Le = (Se = q.target) == null ? void 0 : Se.closest) != null && Le.call(Se, `.${Jc}`) || (Fe = (Pe = q.target) == null ? void 0 : Pe.closest) != null && Fe.call(Pe, `.${el}`)) return;
    const te = q.currentTarget.getBoundingClientRect(), he = q.clientX - te.left, Ee = q.clientY - te.top;
    if (dg(V, he, Ee)) return;
    const me = Ps(le, he, Ee);
    ye((me == null ? void 0 : me.itemId) || null);
  }, ce = (q) => {
    if (q.pointerType === "mouse") return;
    const te = q.currentTarget.getBoundingClientRect(), he = Ps(
      le,
      q.clientX - te.left,
      q.clientY - te.top
    );
    ye((he == null ? void 0 : he.itemId) || null);
  }, se = (q) => {
    !Number.isFinite(q) || q <= 0 || Math.abs(_.current - q) < 1e-3 || (_.current = q, B(q), l == null || l(e, q));
  };
  return /* @__PURE__ */ O(
    "div",
    {
      ref: ee,
      [_e]: e,
      [Ne]: r,
      [Ir]: G,
      className: aa,
      onPointerMoveCapture: Q,
      onPointerDown: ce,
      onDoubleClick: (q) => {
        const te = y == null ? void 0 : y.zoomBlock;
        !te || y != null && y.pointerTaken || !U || We(U.highlight.region) === "figure" && (q.preventDefault(), te(U.itemId));
      },
      onPointerLeave: (q) => {
        q.pointerType === "mouse" && ye(null);
      },
      style: {
        width: t,
        height: de,
        minHeight: de
      },
      children: [
        o ? /* @__PURE__ */ h(
          ed,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !x,
            customTextRenderer: N,
            renderAnnotationLayer: !1,
            className: Nc,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: vr,
                style: { width: t, height: G }
              }
            ),
            onLoadSuccess: (q) => {
              try {
                const te = q.getViewport({ scale: 1 });
                if (te.width > 0) {
                  const he = te.height / te.width;
                  se(he);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              Yr(re.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: vr,
            style: { width: t, height: G },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ h("div", { ref: re, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        be ? /* @__PURE__ */ h(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: be,
            "aria-hidden": "true"
          }
        ) : null,
        o && a && k ? /* @__PURE__ */ h(
          ng,
          {
            layoutPage: b,
            pageState: p,
            width: t,
            height: G
          }
        ) : null,
        o && k && g ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (E != null && E.size) ? /* @__PURE__ */ h(og, { targets: le, edits: E, width: t, excludeId: $ == null ? void 0 : $.itemId }) : null,
        o && $ && S ? /* @__PURE__ */ h(
          yg,
          {
            target: $,
            page: { width: t, height: G },
            edit: S,
            showSource: !!(y != null && y.editShowsSource),
            regions: y == null ? void 0 : y.regions,
            jumpToBlock: y == null ? void 0 : y.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (v != null && v.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: le.filter((q) => v.has(q.itemId)).map((q) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": q.itemId,
            style: { left: q.rect.left, top: q.rect.top, height: q.rect.height }
          },
          q.itemId
        )) }) : null,
        o && A && x ? /* @__PURE__ */ h(
          ha,
          {
            source: A.source,
            page: e,
            width: t,
            height: G,
            fontFamily: A.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: I,
            textMarks: M,
            coverWhileLoading: !0
          }
        ) : null,
        (fe = y == null ? void 0 : y.pageLayers) == null ? void 0 : fe.map((q) => /* @__PURE__ */ h(xr, { children: q.render({ page: e, width: t, height: G, pane: P, active: o }) }, q.id)),
        /* @__PURE__ */ h(
          qp,
          {
            target: o && !(y != null && y.pointerTaken) && (U == null ? void 0 : U.itemId) !== ($ == null ? void 0 : $.itemId) ? U : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: U && (v == null ? void 0 : v.get(U.itemId)) || 0,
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
const Og = dn($g);
function Dg(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function Yr(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const Jr = 5, Fg = "120% 0px", Bg = 120, zg = "25% 0px";
let _s = 1;
const Ls = /* @__PURE__ */ new WeakMap();
function Hg(e) {
  if (!e) return 0;
  const t = Ls.get(e);
  if (t) return t;
  const n = _s;
  return _s += 1, Ls.set(e, n), n;
}
function Ug() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const jg = Zu(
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
    onMissingPart: b,
    onLoadError: p,
    onNumPagesChange: k,
    activeRegion: g = null,
    regions: y = [],
    readerMetadata: v = null,
    hoveredRegionId: S = null,
    onHoverRegion: E,
    liveTranslation: T,
    showLiveTranslation: I = t === "source",
    liveTranslationPendingLabel: P = "",
    paneAction: A
  }, x) {
    Sc();
    const { file: M, loading: N, error: _ } = vf(n, r), F = `${n}\0${Hg(M)}`, B = R(F);
    B.current = F;
    const [Y, X] = L(null), ee = W(() => {
      const z = mf(M);
      if (!z) return null;
      if ("ranged" in z) {
        const j = kc(z.ranged, {
          onFailure: () => X({ identity: F, retry: j.retry })
        });
        return { range: j };
      }
      return z;
    }, [M, n]), re = (Y == null ? void 0 : Y.identity) === F ? Y : null, [ue, G] = L(0), de = ue > 0;
    D(() => {
      if (!(!re || !b))
        return b(t, { opened: de, retry: () => {
          X(null), re.retry();
        } }), () => b(t, null);
    }, [re, b, de, t]);
    const [be, le] = L(""), [oe, Z] = L(null), [ie, ae] = L(480), ye = R(null), U = R(0), H = W(() => Ug(), []), $ = W(() => ({
      cMapUrl: sn().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: sn().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: vc,
      disableAutoFetch: !0
    }), []);
    Ko(x, () => oe, [oe]), D(() => {
      const z = (ge) => {
        U.current = ge, ae(ge);
      }, j = (ge) => {
        const Ie = wh(ge, U.current);
        if (Ie !== "ignore") {
          if (ye.current && clearTimeout(ye.current), Ie === "immediate") {
            z(ge);
            return;
          }
          ye.current = setTimeout(() => z(ge), Oc);
        }
      }, ne = !!(c && c >= 80);
      j(ne ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const Me = !ne && i && typeof ResizeObserver < "u" ? new ResizeObserver((ge) => {
        var Ie, De;
        j(((De = (Ie = ge[0]) == null ? void 0 : Ie.contentRect) == null ? void 0 : De.width) ?? i.clientWidth);
      }) : null;
      return Me && i && Me.observe(i), () => {
        Me == null || Me.disconnect(), ye.current && clearTimeout(ye.current);
      };
    }, [c, i, a]);
    const V = W(
      () => gh(ie, o),
      [ie, o]
    ), [Q, ce] = L(() => /* @__PURE__ */ new Map()), [se, we] = L(() => /* @__PURE__ */ new Set()), [fe, q] = L(() => /* @__PURE__ */ new Set()), te = R(/* @__PURE__ */ new Map()), he = R(null), Ee = R(null), [me, Se] = L(() => /* @__PURE__ */ new Set()), Le = R(/* @__PURE__ */ new Map()), Pe = C((z, j) => {
      ce((ne) => {
        if (ne.get(z) === j) return ne;
        const pe = new Map(ne);
        return pe.set(z, j), pe;
      });
    }, []), Fe = C((z, j) => {
      const ne = te.current, pe = ne.get(z), Me = [he.current, Ee.current];
      if (pe)
        for (const ge of Me)
          try {
            ge == null || ge.unobserve(pe);
          } catch {
          }
      if (j) {
        ne.set(z, j);
        for (const ge of Me)
          try {
            ge == null || ge.observe(j);
          } catch {
          }
      } else
        ne.delete(z);
    }, []), Te = R(/* @__PURE__ */ new Map()), qe = C((z) => {
      const j = Te.current;
      let ne = j.get(z);
      return ne || (ne = (pe) => Fe(z, pe), j.set(z, ne)), ne;
    }, [Fe]);
    D(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = Le.current, j = new IntersectionObserver(
        (ne) => {
          const pe = [], Me = [];
          for (const ge of ne) {
            const Ie = ge.target, De = kr(Ie);
            Number.isFinite(De) && (ge.isIntersecting ? pe : Me).push(De);
          }
          if ((pe.length || Me.length) && we((ge) => {
            let Ie = null;
            for (const De of pe)
              ge.has(De) || (Ie = Ie || new Set(ge), Ie.add(De));
            for (const De of Me)
              ge.has(De) && (Ie = Ie || new Set(ge), Ie.delete(De));
            return Ie || ge;
          }), pe.length) {
            for (const ge of pe) {
              const Ie = z.get(ge);
              Ie && (clearTimeout(Ie), z.delete(ge));
            }
            q((ge) => {
              let Ie = null;
              for (const De of pe)
                ge.has(De) || (Ie = Ie || new Set(ge), Ie.add(De));
              return Ie || ge;
            });
          }
          for (const ge of Me)
            z.has(ge) || z.set(ge, setTimeout(() => {
              z.delete(ge), q((Ie) => {
                if (!Ie.has(ge)) return Ie;
                const De = new Set(Ie);
                return De.delete(ge), De;
              });
            }, Bg));
        },
        { root: i, rootMargin: Fg, threshold: 0 }
      );
      he.current = j;
      for (const ne of te.current.values())
        try {
          j.observe(ne);
        } catch {
        }
      return () => {
        j.disconnect(), he.current === j && (he.current = null);
        for (const ne of z.values()) clearTimeout(ne);
        z.clear();
      };
    }, [i]), D(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = new IntersectionObserver(
        (j) => {
          Se((ne) => {
            let pe = null;
            for (const Me of j) {
              const ge = kr(Me.target);
              !Number.isFinite(ge) || Me.isIntersecting === ne.has(ge) || (pe = pe || new Set(ne), Me.isIntersecting ? pe.add(ge) : pe.delete(ge));
            }
            return pe || ne;
          });
        },
        { root: i, rootMargin: zg, threshold: 0 }
      );
      Ee.current = z;
      for (const j of te.current.values())
        try {
          z.observe(j);
        } catch {
        }
      return () => {
        z.disconnect(), Ee.current === z && (Ee.current = null);
      };
    }, [i]);
    const nt = !!i && typeof IntersectionObserver < "u";
    Ce(() => {
      G(0), le(""), we(/* @__PURE__ */ new Set()), q(/* @__PURE__ */ new Set()), ce(/* @__PURE__ */ new Map()), te.current.clear();
      const z = Le.current;
      for (const j of z.values()) clearTimeout(j);
      z.clear(), k == null || k(0, t);
    }, [F, k, t]);
    const pt = C(
      (z) => {
        if (B.current !== F) return;
        const j = z.numPages;
        G(j), le(""), k == null || k(j, t), f == null || f({ numPages: j, pane: t }), w && typeof z.getPage == "function" && w(z, t), m && typeof z.getOutline == "function" && rp(z).then((ne) => {
          B.current === F && m(ne, t);
        }, () => {
        });
      },
      [F, f, m, w, k, t]
    ), it = C(
      (z) => {
        if (B.current !== F) return;
        const j = (z == null ? void 0 : z.message) || "PDF 解析失败";
        le(j), G(0), k == null || k(0, t), p == null || p(z, t);
      },
      [F, p, k, t]
    ), Xe = W(
      () => ue > 0 ? Array.from({ length: ue }, (z, j) => j + 1) : [],
      [ue]
    );
    D(() => {
      typeof IntersectionObserver < "u" || q(new Set(Xe));
    }, [Xe]);
    const rt = W(
      () => Qe(g, v, t),
      [g, v, t]
    ), Ye = W(() => {
      const z = /* @__PURE__ */ new Map();
      for (const j of y) {
        const ne = Qe(j, v, t);
        if (!ne) continue;
        const pe = z.get(ne.box.page) || [];
        pe.push(ne), z.set(ne.box.page, pe);
      }
      return z;
    }, [t, v, y]), ot = W(() => {
      const z = /* @__PURE__ */ new Set();
      if (!S) return z;
      for (const [j, ne] of Ye)
        ne.some((pe) => pe.itemId === S) && z.add(j);
      return z;
    }, [S, Ye]), ze = W(() => {
      if (ue === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Xe);
      if (se.size === 0) {
        const pe = Math.min(ue, Jr * 2 + 1);
        return new Set(Array.from({ length: pe }, (Me, ge) => ge + 1));
      }
      const j = /* @__PURE__ */ new Set(), ne = l === "off" ? Jr : Jr * 2;
      for (const pe of se)
        for (let Me = -ne; Me <= ne; Me++) {
          const ge = pe + Me;
          ge >= 1 && ge <= ue && j.add(ge);
        }
      return j;
    }, [ue, Xe, i, a, se, l]), gt = !n || !!_ || !!be, K = n && (_ || be) || s;
    return /* @__PURE__ */ O(
      "section",
      {
        ref: Z,
        className: `reader-panel ${jt}${a ? "" : " is-hidden"}`,
        [Ne]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (T == null ? void 0 : T.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          A ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: A }) : null,
          P ? /* @__PURE__ */ O("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: P })
          ] }) : null,
          gt && !N ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: K }) : null,
          N ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          ee && !_ ? /* @__PURE__ */ h(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${V}px` },
              children: /* @__PURE__ */ h(
                td,
                {
                  file: ee,
                  loading: null,
                  error: null,
                  options: $,
                  onLoadSuccess: pt,
                  onLoadError: it,
                  className: "reader-react-pdf-document",
                  children: Xe.map((z) => {
                    if (ze.has(z))
                      return /* @__PURE__ */ h(
                        Og,
                        {
                          pane: t,
                          pageNumber: z,
                          width: V,
                          devicePixelRatio: H,
                          active: fe.has(z),
                          textLayer: !nt || me.has(z),
                          syncedMinHeight: (u == null ? void 0 : u.get(z)) || 0,
                          onMetrics: d,
                          cachedAspect: Q.get(z),
                          onAspectChange: Pe,
                          sentinelRef: qe(z),
                          regionHighlight: (rt == null ? void 0 : rt.box.page) === z ? rt : null,
                          regionTargets: Ye.get(z),
                          hoveredRegionId: S && ot.has(z) ? S : null,
                          onHoverRegion: E,
                          liveTranslationLayout: T == null ? void 0 : T.layoutByPage.get(z - 1),
                          liveTranslationPage: T == null ? void 0 : T.pagesByPage.get(z - 1),
                          showLiveTranslation: I,
                          liveTranslationMissing: Rm(T, z - 1)
                        },
                        `${t}-${z}`
                      );
                    const ne = Q.get(z) ?? cl, pe = Math.max(120, Math.floor(V * ne)), Me = Math.max(pe, Math.ceil((u == null ? void 0 : u.get(z)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: qe(z),
                        [_e]: z,
                        [Ne]: t,
                        [Ir]: pe,
                        className: `${aa} is-placeholder`,
                        style: {
                          width: V,
                          height: Me,
                          minHeight: Me
                        },
                        children: /* @__PURE__ */ h(
                          "div",
                          {
                            className: vr,
                            style: { width: V, height: pe },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${z}`
                    );
                  })
                },
                F
              )
            }
          ) : null
        ]
      }
    );
  }
), Cs = dn(jg), Wg = 2e3, qg = 6, Kg = 500, $s = "reader-react-resizing";
function Vg(e, t) {
  const n = R(null), r = R(null);
  Ce(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const v = Xg(e), S = tn(e, v);
      if (!S) return;
      s = { pane: v, progress: S, started: performance.now() };
    }
    const { pane: i, progress: c, started: l } = s;
    let u = 0, d = null, f = e.scrollHeight, m = f, w = 0, b = l;
    const p = /* @__PURE__ */ new WeakMap(), k = typeof ResizeObserver > "u" ? null : new ResizeObserver((v) => {
      let S = !1;
      for (const E of v) {
        const T = Math.round(E.contentRect.height);
        p.has(E.target) && p.get(E.target) !== T && (S = !0), p.set(E.target, T);
      }
      S && Ot(e, c, "auto", i);
    }), g = () => {
      var v;
      d && clearTimeout(d), cancelAnimationFrame(u), k == null || k.disconnect(), e.classList.remove($s);
      for (const S of Os) e.removeEventListener(S, g);
      ((v = r.current) == null ? void 0 : v.stop) === g && (r.current = null);
    }, y = () => {
      Ot(e, c, "auto", i);
      const v = e.scrollHeight;
      w = v === m ? w + 1 : 0, m = v;
      const S = performance.now() - b;
      w >= qg && (v !== f || S > Kg) || S > Wg ? g() : u = requestAnimationFrame(y);
    };
    for (const v of Os) e.addEventListener(v, g, { passive: !0 });
    for (const v of Array.from(e.children)) k == null || k.observe(v);
    e.classList.add($s), r.current = { ...s, stop: g }, d = setTimeout(() => {
      d = null, b = performance.now(), f = e.scrollHeight, m = f, w = 0, u = requestAnimationFrame(y);
    }, Oc);
  }, [e, t]), D(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function Xg(e) {
  for (const t of Array.from(e.querySelectorAll(`[${_e}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Ne) || null;
  }
  return null;
}
const Os = ["wheel", "touchstart", "keydown", "pointerdown"], Yg = 3;
function ll(e, t) {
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
      if (Math.hypot(l, u) < Yg) return;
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
function Jg(e) {
  D(() => {
    if (e)
      return ll(e, (t) => {
        var a;
        const n = ((a = t.closest) == null ? void 0 : a.call(t, `.${jt}`)) ?? null, r = { top: e.scrollTop, left: (n == null ? void 0 : n.scrollLeft) ?? 0 }, o = t.closest("[data-ink-active]");
        return {
          cursor: o ? getComputedStyle(o).cursor : "grabbing",
          move: (s, i) => {
            e.scrollTop = r.top - i, n && (n.scrollLeft = r.left - s);
          }
        };
      });
  }, [e]);
}
function Gg(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function Zg(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(jt)) && ((n = e.hasAttribute) != null && n.call(e, Ne)));
}
function Qg(e, t) {
  D(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!Zg(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${jt}[${Ne}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const c = Gg(a, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function ey(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: c * l };
}
function ty(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const Ds = 12;
function ma(e) {
  return Array.from(e.querySelectorAll(`.${jt}[${Ne}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function ny(e) {
  const t = e.getBoundingClientRect();
  return ma(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute(Ne) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function ry(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function oy(e, t) {
  return e ? ma(e).find((n) => n.getAttribute(Ne) === t) ?? null : null;
}
function ay({ shellEl: e }) {
  const [t, n] = L([]), r = R(0), o = C(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = ny(e);
      n((i) => ry(i, s) ? i : s);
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
        for (const d of ma(e))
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
  return a.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ h(sy, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function sy({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - Ds * 2), r = ey(e, n), o = R(null);
  if (!r) return null;
  const a = (f) => {
    const m = oy(t, e.pane);
    m && (m.scrollLeft = f);
  }, s = (f) => {
    var m, w;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (w = (m = f.currentTarget).setPointerCapture) == null || w.call(m, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const m = o.current;
    !m || m.pointerId !== f.pointerId || a(m.startScroll + ty(e, n, r.size, f.clientX - m.startX));
  }, c = (f) => {
    var m, w, b;
    ((m = o.current) == null ? void 0 : m.pointerId) === f.pointerId && (o.current = null, (b = (w = f.currentTarget).releasePointerCapture) == null || b.call(w, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const m = f.currentTarget.getBoundingClientRect(), w = f.clientX - m.left, b = e.width * 0.8;
    a(e.scrollLeft + (w < r.offset ? -b : b));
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
      style: { left: e.left + Ds, width: n },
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
function ul(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function iy(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function cy({ compare: e, onDone: t }) {
  return /* @__PURE__ */ O("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ h("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ h("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var s;
      const r = n.versionId === e.readingVersionId, o = ((s = e.compared) == null ? void 0 : s.versionId) === n.versionId, a = e.loading === n.versionId;
      return /* @__PURE__ */ h("li", { children: /* @__PURE__ */ O(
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: ul(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h($n, { ...Re, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ h(vd, { ...Re, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ h("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ O("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ O(
        J,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ h($n, { ...Re, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ O(
        J,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ h(ht, { ...Re, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function Fs({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = iy(t), a = [e === "compare" ? "对比" : "正在读", r, ul(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ O("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: a })
  ] });
}
function ly({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = L({ source: null, translated: null });
  return Ce(() => {
    if (!e) return;
    const a = () => {
      const i = e.getBoundingClientRect(), c = (l) => {
        const u = e.querySelector(`[${Ne}="${l}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: c("source"), translated: c("translated") });
    };
    a();
    const s = typeof ResizeObserver > "u" ? null : new ResizeObserver(a);
    return s == null || s.observe(e), e.querySelectorAll(`[${Ne}]`).forEach((i) => s == null ? void 0 : s.observe(i)), window.addEventListener("resize", a), e.addEventListener("scroll", a, { passive: !0 }), () => {
      s == null || s.disconnect(), window.removeEventListener("resize", a), e.removeEventListener("scroll", a);
    };
  }, [e]), /* @__PURE__ */ O("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(Fs, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(Fs, { role: "reading", ...n }) }) : null
  ] });
}
const uy = () => () => {
}, Bs = () => null;
function dy({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function fy(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function hy(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function my(e) {
  const t = Ve(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: a,
    paneComposition: s
  } = e, i = (s == null ? void 0 : s.visibleMode) ?? e.mode ?? "compare", c = (s == null ? void 0 : s.compareMode) ?? e.compareMode ?? i === "compare", l = (s == null ? void 0 : s.showSource) ?? e.showSource ?? !0, u = (s == null ? void 0 : s.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (s == null ? void 0 : s.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), m = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, w = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Vn, b = c ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", p = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, k = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), g = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, y = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, v = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, S = (t == null ? void 0 : t.compareVersion) ?? null, E = (S == null ? void 0 : S.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", T = (t == null ? void 0 : t.translatedLayout) ?? null, I = T ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", P = S ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, A = T ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, x = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), M = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), N = t == null ? void 0 : t.onPdfOutline, _ = t == null ? void 0 : t.onPdfDocument, F = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), B = e.regions ?? (t == null ? void 0 : t.regions) ?? [], Y = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), X = (t == null ? void 0 : t.regionHover) ?? null, [ee, re] = L(null), ue = Ut(
    X ? X.subscribe : uy,
    X ? () => X.get().itemId : Bs,
    X ? () => X.get().itemId : Bs
  ), G = X ? ue : ee, de = C((U) => {
    X ? X.set(U, "pdf") : re(U);
  }, [X]), be = dy({
    mode: i,
    compareMode: c,
    showSource: l,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), oe = Number.isFinite(p) && p > 0 ? fy(
    p,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !be.compareMode && b === "off",
    typeof document > "u" ? p * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  Vg(m, oe), Qg(m, be.compareMode), Jg(m);
  const [Z, ie] = L({}), ae = C((U, H) => {
    ie(($) => ({ ...$, [U]: H }));
  }, []), ye = [be.showSource && Z.source, be.showTranslated && Z.translated].filter((U) => !!U);
  return /* @__PURE__ */ O(xe, { children: [
    /* @__PURE__ */ O(
      "div",
      {
        ref: f,
        className: Ac,
        "data-reader-region-count": B.length,
        "data-reader-structured-region-count": B.filter(Mr).length,
        "data-reader-metadata-ready": Y ? "true" : "false",
        children: [
          /* @__PURE__ */ O(
            "main",
            {
              className: `${oa} reader-mode-${be.mode}`,
              "data-reader-mode": be.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                g ? /* @__PURE__ */ h(
                  Cs,
                  {
                    pane: "source",
                    url: E,
                    preloadedFile: P,
                    userZoom: w,
                    visible: be.showSource,
                    scrollRoot: m,
                    pageWidthOverride: oe,
                    spread: b,
                    rowHeights: be.compareMode ? k : void 0,
                    onMetrics: x,
                    emptyLabel: v ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: M,
                    onOutline: S ? void 0 : N,
                    onDocument: S ? void 0 : _,
                    onMissingPart: ae,
                    activeRegion: F,
                    regions: (S == null ? void 0 : S.regions) ?? B,
                    readerMetadata: Y,
                    hoveredRegionId: G,
                    onHoverRegion: de,
                    liveTranslation: d ? a : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? hy(a) : "",
                    paneAction: d && be.showTranslated ? /* @__PURE__ */ O(xe, { children: [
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
                  Cs,
                  {
                    pane: "translated",
                    url: I,
                    preloadedFile: A,
                    userZoom: w,
                    visible: be.showTranslated,
                    scrollRoot: m,
                    pageWidthOverride: oe,
                    spread: b,
                    rowHeights: be.compareMode ? k : void 0,
                    onMetrics: x,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: M,
                    onOutline: T ? void 0 : N,
                    onDocument: T ? void 0 : _,
                    onMissingPart: ae,
                    activeRegion: F,
                    regions: B,
                    readerMetadata: Y,
                    hoveredRegionId: G,
                    onHoverRegion: de,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  T ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ h(ay, { shellEl: m }),
          S ? /* @__PURE__ */ h(ly, { shellEl: m, left: S.left, right: S.right }) : null
        ]
      }
    ),
    ye.length ? /* @__PURE__ */ O("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ h("span", { children: ye.every((U) => U.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ h(J, { variant: "ghost", size: "sm", onClick: () => ye.forEach((U) => U.retry()), children: "重试" })
    ] }) : null
  ] });
}
const py = 72, er = 1500, gy = 2e3, yy = 1200;
function by(e, t) {
  return e - t < py;
}
function wy(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function vy(e, t) {
  const [n, r] = L(!0), o = R(null), a = R(!1), s = R(!1), i = C(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = C((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, s.current || r(!1);
    }, u);
  }, [i]);
  D(() => {
    var v;
    const u = (v = e.current) == null ? void 0 : v.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, m = (S) => {
      S.pointerType !== "touch" && (by(S.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, c(er)));
    }, w = () => {
      a.current && (a.current = !1, c(er));
    }, b = (S) => {
      s.current = S.target instanceof Element && wy(S.target), s.current && (i(), r(!0));
    }, p = (S) => {
      var I;
      const E = S.relatedTarget;
      if (E instanceof Node && ((I = e.current) != null && I.contains(E))) return;
      const T = s.current;
      s.current = !1, T && !a.current && c(er);
    }, k = () => {
      a.current || (r(!0), c(er));
    }, g = () => {
      s.current = !1;
    }, y = e.current;
    return c(gy), y == null || y.addEventListener("focusin", b), y == null || y.addEventListener("focusout", p), y == null || y.addEventListener("pointerdown", g), u.addEventListener("scroll", k, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", m, { passive: !0 }), u.addEventListener("pointerleave", w), window.addEventListener("resize", f), () => {
      i(), y == null || y.removeEventListener("focusin", b), y == null || y.removeEventListener("focusout", p), y == null || y.removeEventListener("pointerdown", g), u.removeEventListener("scroll", k, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", m), u.removeEventListener("pointerleave", w), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = R(t);
  return D(() => {
    l.current !== t && (l.current = t, !a.current && (r(!0), c(yy)));
  }, [t, c]), n;
}
const Zt = [
  { id: "source", label: "原文", Icon: cc },
  { id: "compare", label: "对照", Icon: lc },
  { id: "translated", label: "译文", Icon: uc }
];
function ky(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function dl(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function fl({ liveTranslation: e = null, completion: t = null }) {
  if (e) {
    const n = ky(e.state);
    return /* @__PURE__ */ O("div", { className: "reader-live-strip", children: [
      /* @__PURE__ */ O(
        "button",
        {
          type: "button",
          className: `reader-live-translation-toggle is-${e.state.connection}${e.visible ? " is-active" : ""}`,
          "aria-pressed": e.visible,
          "aria-label": e.visible ? "隐藏实时译文" : "显示实时译文",
          title: e.state.error || `${n}，${e.visible ? "点一下看原文" : "点一下叠上译文"}`,
          onClick: e.onToggle,
          children: [
            /* @__PURE__ */ h(kd, { ...ve, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: n })
          ]
        }
      ),
      e.latestPage && e.onJumpToLatest && e.latestPage !== e.currentPage ? /* @__PURE__ */ O(
        J,
        {
          className: "reader-live-translation-toggle reader-live-jump",
          "aria-label": `跳到最新译好的第 ${e.latestPage} 页`,
          title: `跳到最新译好的第 ${e.latestPage} 页`,
          onClick: e.onJumpToLatest,
          children: [
            /* @__PURE__ */ h(Sd, { ...ve, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
          ]
        }
      ) : null
    ] });
  }
  return t ? /* @__PURE__ */ h("div", { className: "reader-live-strip", children: /* @__PURE__ */ O(
    J,
    {
      className: "reader-live-translation-toggle is-done",
      title: "翻译完成，左右对照看最终译文",
      onClick: t.onOpenCompare,
      children: [
        /* @__PURE__ */ h(Td, { ...ve, "aria-hidden": !0 }),
        /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
      ]
    }
  ) }) : null;
}
function Sy(e) {
  const t = Ve(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, c = R(null), l = vy(c, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ O("header", { className: "reader-workspace-bar", ref: c, "data-revealed": l ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ O("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Zt.map(({ id: u, label: d, Icon: f }) => {
          const m = n === u, w = dl({
            id: u,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!a
          });
          return /* @__PURE__ */ O(xr, { children: [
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
        /* @__PURE__ */ h(fl, { liveTranslation: a, completion: s })
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
function hl({ children: e }) {
  const [t, n] = L(!1), r = R(null), o = () => n(!1);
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
  }, [t]), /* @__PURE__ */ O("div", { className: "reader-bar-more", ref: r, children: [
    /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "更多", title: "更多", "aria-expanded": t, "aria-pressed": t, onClick: () => n((a) => !a), children: /* @__PURE__ */ h(Ed, { ...ve, "aria-hidden": !0 }) }),
    t ? /* @__PURE__ */ h("div", { className: "reader-bar-more-panel reader-floating-surface", role: "group", "aria-label": "更多", children: e(o) }) : null
  ] });
}
function ft({ name: e, note: t, children: n, className: r, ...o }) {
  return e ? /* @__PURE__ */ O(J, { className: `${r ?? ""} reader-bar-more-row`, ...o, children: [
    n,
    /* @__PURE__ */ O("span", { className: "reader-bar-more-text", children: [
      /* @__PURE__ */ h("span", { children: e }),
      t ? /* @__PURE__ */ h("small", { children: t }) : null
    ] })
  ] }) : /* @__PURE__ */ h(J, { className: r, ...o, children: n });
}
const ml = [];
function Ty() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = ml;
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
function zs(e, t) {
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
function Ey(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function xy(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function My(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Py(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function Ry(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Iy(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function Ay(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const _r = Ht(null), pl = Ht(null);
function Ny({ api: e, store: t, children: n }) {
  const r = W(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(_r.Provider, { value: r, children: n });
}
function Ge() {
  const e = St(_r);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const _y = () => () => {
}, Hs = () => ml;
function Ly(e) {
  return Ut(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Lr() {
  var t;
  const e = (t = St(_r)) == null ? void 0 : t.store;
  return Ut((e == null ? void 0 : e.subscribe) ?? _y, (e == null ? void 0 : e.getSnapshot) ?? Hs, (e == null ? void 0 : e.getSnapshot) ?? Hs);
}
function mt(e) {
  var a;
  const t = (a = St(_r)) == null ? void 0 : a.store, n = St(pl);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  D(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), D(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class Cy extends Qu {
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
const $y = dn(function({ extensions: t }) {
  return /* @__PURE__ */ h(xe, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(Cy, { id: n, children: /* @__PURE__ */ h(Oy, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function Oy({ id: e, title: t, children: n }) {
  const r = W(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(pl.Provider, { value: r, children: n });
}
function Dy({
  marks: e,
  page: t,
  height: n,
  onOpen: r
}) {
  const o = e.filter((a) => a.anchor.page === t);
  return o.length ? /* @__PURE__ */ h("div", { className: "reader-ask-marks", "aria-label": "这一页问过的地方", children: o.map((a) => {
    var i;
    const s = a.title || a.anchor.selection || a.anchor.sourceText || `第 ${t} 页`;
    return /* @__PURE__ */ h(
      J,
      {
        className: "reader-ask-mark",
        style: { top: Math.round((((i = a.anchor.point) == null ? void 0 : i.y) ?? 0) * n) },
        "aria-label": `打开在这里的提问：${s.slice(0, 40)}`,
        title: `在这里问过：${s.slice(0, 80)}`,
        onPointerDown: (c) => c.stopPropagation(),
        onClick: () => r(a),
        children: "?"
      },
      a.key
    );
  }) }) : null;
}
const nn = "draft";
function tr(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function xo(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Fy({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = L([]), [a, s] = L(null), [i, c] = L(null), [l, u] = L(""), [d, f] = L({ status: "loading", message: "" }), [m, w] = L(0), b = C(() => w((A) => A + 1), []), p = R(t);
  p.current = t;
  const k = R(r);
  k.current = r, D(() => {
    if (o([]), s(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let A = !0;
    return e.list(t).then(
      (x) => {
        A && (o(tr(x)), f({ status: "ready", message: "" }));
      },
      (x) => {
        if (!A) return;
        const M = x instanceof Error ? x.message : String(x);
        u(M), f({ status: "failed", message: M });
      }
    ), () => {
      A = !1;
    };
  }, [e, t, n, m]);
  const g = (A) => {
    throw u(A instanceof Error ? A.message : String(A)), A;
  }, y = C(async (A, x, M) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const N = await e.create({ documentId: t, anchor: A, body: x, ...M ? { source: M } : {} }).catch(g);
    return p.current === t && o((_) => tr([..._.filter((F) => F.id !== N.id), N])), N;
  }, [e, t]), v = C(async (A, x) => {
    if (!e) return null;
    u("");
    const M = await e.update(t, A, { body: x }).catch(g);
    return p.current === t && o((N) => tr(N.map((_) => _.id === M.id ? M : _))), M;
  }, [e, t]), S = C(async (A, x) => {
    if (e) {
      if (A === nn) {
        if (!i) return;
        const M = await y(i, x);
        c(null), s({ id: M.id, editing: !1 });
        return;
      }
      await v(A, x), s({ id: A, editing: !1 });
    }
  }, [e, i, y, v]), E = C(async (A) => {
    if (A === nn) {
      c(null), s(null);
      return;
    }
    e && (u(""), await e.remove(t, A).catch(g), o((x) => x.filter((M) => M.id !== A)), s((x) => (x == null ? void 0 : x.id) === A ? null : x));
  }, [e, t]), T = C(async (A, x) => {
    const M = k.current.find((_) => _.id === A);
    if (!e || !M) return;
    const N = (_) => o((F) => tr(F.map((B) => B.id === A ? { ...B, anchor: _ } : B)));
    u(""), N(x);
    try {
      await e.update(t, A, { anchor: x });
    } catch (_) {
      if (p.current !== t) return;
      N(M.anchor), u(`便签没挪成：${_ instanceof Error ? _.message : String(_)}`);
    }
  }, [e, t]), I = C((A) => {
    c(A), s({ id: nn, editing: !0 });
  }, []), P = C(() => {
    s(null), c(null);
  }, []);
  return W(
    () => ({
      enabled: !!e,
      notes: r,
      open: a,
      setOpen: s,
      draft: i,
      error: l,
      setError: u,
      load: d,
      reload: b,
      create: y,
      save: S,
      updateBody: v,
      move: T,
      remove: E,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: E,
      startDraft: I,
      close: P
    }),
    [e, r, a, i, l, d, b, y, S, v, T, E, I, P]
  );
}
const By = "retainpdf:reader:favorites:v1:", zy = 500, pa = 2e3;
function ga() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function gl(e) {
  const t = `${e || ""}`.trim();
  return t ? `${By}${t}` : "";
}
function Hy(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, pa), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function In(e, t = ga()) {
  const n = gl(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = Hy(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const Mo = /* @__PURE__ */ new Set();
function Uy(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Mo.add(n), () => {
    Mo.delete(n);
  };
}
function yl(e, t, n) {
  const r = gl(e), o = t.slice(0, zy);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Mo]) a(e);
  return o;
}
function jy(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, pa);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function Wy(e, t, { storage: n = ga(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Ky } = {}) {
  const a = In(e, n), s = `${t.text || ""}`.trim().slice(0, pa), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || jy(a, s, i) ? a : yl(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function qy(e, t, n = ga()) {
  return yl(e, In(e, n).filter((r) => r.id !== t), n);
}
function Ky() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function Vy(e) {
  const [t, n] = L(() => In(e));
  D(() => (n(In(e)), Uy(e, () => n(In(e)))), [e]);
  const r = C(
    (a) => n(Wy(e, a)),
    [e]
  ), o = C((a) => n(qy(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
const nr = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function Xy(e, t) {
  const [n, r] = L([]), [o, a] = L(""), [s, i] = L({ status: "loading", message: "" }), [c, l] = L(0), u = C(() => l((w) => w + 1), []), d = R(0);
  D(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let w = !1;
    return e.list(t).then(
      (b) => {
        w || (r(b), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (b) => {
        if (w) return;
        const p = (b == null ? void 0 : b.status) === 404;
        i(p ? { status: "ready", message: "" } : { status: "failed", message: nr(b) }), p || a(`高亮没读出来：${nr(b)}`);
      }
    ), () => {
      w = !0;
    };
  }, [e, t, c]), D(() => {
    if (!o) return;
    const w = setTimeout(() => a(""), 4e3);
    return () => clearTimeout(w);
  }, [o]);
  const f = C(async (w) => {
    if (!e || !t) return null;
    d.current += 1;
    const b = { ...w, id: `pending-${d.current}`, createdAt: "" };
    r((p) => [...p, b]);
    try {
      const p = await e.create(t, w);
      return r((k) => k.map((g) => g.id === b.id ? p : g)), p;
    } catch (p) {
      return r((k) => k.filter((g) => g.id !== b.id)), a(nr(p)), null;
    }
  }, [e, t]), m = C(async (w) => {
    if (!e || !t || w.startsWith("pending-")) return !1;
    let b;
    r((p) => (b = p.find((k) => k.id === w), p.filter((k) => k.id !== w)));
    try {
      return await e.remove(t, w), !0;
    } catch (p) {
      return (p == null ? void 0 : p.missing) === "highlight" ? !0 : (b && r((k) => [...k, b]), a(nr(p)), !1);
    }
  }, [e, t]);
  return W(() => ({ highlights: n, add: f, remove: m, error: o, load: s, reload: u }), [n, f, m, o, s, u]);
}
const An = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function bl(e, t) {
  const n = An(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === An(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function wl(e) {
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
function Yy({ highlights: e, notes: t, favorites: n = [] }) {
  var s;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && bl(u, i)) ?? null;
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
function kx(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const a = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((s) => a.includes(s));
  });
}
function Jy(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function Gy(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function Sx(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of Jy(e)) {
    n.push(`## 第 ${r} 页`);
    for (const a of o) n.push(Gy(a));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const Tx = "page", Zy = "retainpdf:reader:annotation-draft:v1:", Us = /* @__PURE__ */ new Map();
function Qy(e) {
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
function eb(e) {
  const t = Us.get(e);
  if (t) return t;
  const n = `${Zy}${e}:`, r = e ? Qy(n) : /* @__PURE__ */ new Map(), o = {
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
  return Us.set(e, o), o;
}
const Gr = (e, t) => e.trim() === t.trim();
function tb({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: a, updateBody: s, removeNote: i }) {
  const [c, l] = L({}), [u, d] = L({}), f = eb(e), m = R({ documentId: e, annotations: n, notesLoad: r });
  m.current = { documentId: e, annotations: n, notesLoad: r };
  const w = R(/* @__PURE__ */ new Map()), b = R(/* @__PURE__ */ new Map()), p = R(/* @__PURE__ */ new Map()), k = R(/* @__PURE__ */ new Set()), g = C((E) => {
    const { key: T } = E, I = () => b.current.has(T) ? b.current.get(T) : (m.current.annotations.find((M) => M.key === T) ?? E).note, P = async () => {
      const M = f.get(T);
      if (!M || k.current.has(T)) return;
      const N = I(), _ = (N == null ? void 0 : N.body) ?? "";
      let F = M.text.trim(), B = !1;
      if (!(Gr(F, M.base) && !p.current.has(T)) && !Gr(F, _)) {
        if (_.trim() && !Gr(_, M.base) && _.trim() !== p.current.get(T) && (F = F ? `${_.trim()}

${F}` : _.trim(), B = !0), N)
          F ? b.current.set(T, await s(N.id, F)) : E.highlight && (await i(N), b.current.set(T, null));
        else if (F && E.highlight) {
          const { status: ee } = m.current.notesLoad;
          if (m.current.documentId === e && ee !== "ready") throw new Error(ee === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          b.current.set(T, await a(wl(E.highlight), F));
        }
        p.current.set(T, F);
      }
      const X = f.get(T);
      X && X.text !== M.text ? f.set(T, { text: B ? `${F}

${X.text}` : X.text, base: F }) : f.set(T, null), B && d((ee) => ({ ...ee, [T]: (ee[T] ?? 0) + 1 }));
    }, A = (w.current.get(T) ?? Promise.resolve()).catch(() => {
    }).then(P).then(
      () => l((M) => {
        if (!(T in M)) return M;
        const { [T]: N, ..._ } = M;
        return _;
      }),
      (M) => {
        throw l((N) => ({ ...N, [T]: M instanceof Error ? M.message : String(M) })), M;
      }
    );
    w.current.set(T, A);
    const x = () => {
      w.current.get(T) === A && (w.current.delete(T), b.current.delete(T));
    };
    return A.then(x, x), A;
  }, [e, f, a, s, i]), y = C(async (E) => {
    k.current.add(E.key);
    const T = w.current.get(E.key);
    if (!T) return E.note;
    let I = E.note;
    return await T.catch(() => {
    }).then(() => {
      b.current.has(E.key) && (I = b.current.get(E.key));
    }), I;
  }, []), v = C((E, T) => {
    if (!T) {
      k.current.delete(E);
      return;
    }
    f.set(E, null), l(({ [E]: I, ...P }) => P);
  }, [f]), S = t && o && r.status === "ready";
  return D(() => {
    if (S)
      for (const E of f.keys()) {
        const T = m.current.annotations.find((I) => I.key === E);
        T && g(T).catch(() => {
        });
      }
  }, [S, f]), W(() => ({ drafts: f, failures: c, merges: u, flush: g, close: y, closed: v }), [f, c, u, g, y, v]);
}
const nb = 6e3;
function rb(e) {
  const [t, n] = L(null), r = R(0), o = R(e);
  o.current = e, D(() => n(null), [e]), D(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), nb);
    return () => clearTimeout(i);
  }, [t]);
  const a = C((i, c) => {
    r.current += 1;
    const l = r.current;
    n((u) => u ? { ...u, label: ` ${u.restores.length + 1} 条`, restores: [...u.restores, c], serial: l } : { label: i, restores: [c], failure: "", serial: l });
  }, []), s = C(() => {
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
const ya = "annotations", vl = Ht(null);
function Cr() {
  const e = St(vl);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function ob() {
  var e;
  try {
    const t = Je();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function ab({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r } = Ge(), o = W(ob, []), a = Xy(o.highlights, t), s = Fy({ port: o.notes, documentId: t, resetKey: n }), { favorites: i, add: c, remove: l } = Vy(n), u = W(
    () => Yy({ highlights: a.highlights, notes: s.notes, favorites: i }),
    [a.highlights, s.notes, i]
  ), d = R(0), f = R({}), [m, w] = L(null), [b, p] = L(null), { removed: k, offerUndo: g, undo: y } = rb(n), [v, S] = L(""), [E, T] = L(null), [I, P] = L(!1), A = W(() => ({ host: E, setHost: T, taken: I, setTaken: P }), [E, I]);
  D(() => {
    w(null), p(null), S("");
  }, [n]), D(() => {
    if (!v) return;
    const ae = setTimeout(() => S(""), 4e3);
    return () => clearTimeout(ae);
  }, [v]);
  const x = C((ae, ye) => {
    d.current += 1, w({ key: ae, from: ye, serial: d.current });
  }, []), M = C((ae) => {
    const ye = `highlight:${ae.id}`;
    p(ye), x(ye, "page"), r(ya);
  }, [r, x]), N = !!(o.notes && t), { create: _, updateBody: F, remove: B } = s, Y = C(async (ae) => {
    await B(ae.id);
    const ye = a.highlights.some((U) => bl(ae, U)) ? "批注" : "笔记";
    g(ye, async () => {
      await _(ae.anchor, ae.body, ae.source);
    });
  }, [a.highlights, B, _, g]), X = tb({
    documentId: t,
    canWrite: N,
    annotations: u,
    notesLoad: s.load,
    highlightsReady: a.load.status === "ready",
    create: _,
    updateBody: F,
    removeNote: Y
  }), { add: ee, remove: re } = a, { drafts: ue, close: G, closed: de } = X, be = C(async (ae) => {
    var V;
    const { key: ye, highlight: U, favorite: H } = ae;
    if (H) {
      l(H.id), g("收藏", async () => c(H));
      return;
    }
    let $ = !1;
    try {
      const Q = await G(ae);
      if (!U) {
        Q && await Y(Q), $ = !0;
        return;
      }
      const ce = ((V = ue.get(ye)) == null ? void 0 : V.text.trim()) || (Q == null ? void 0 : Q.body) || "";
      Q && await B(Q.id);
      const se = (Q == null ? void 0 : Q.anchor) ?? wl(U);
      $ = await re(U.id);
      let we = !$;
      if (!$ && !Q) return;
      g($ ? "高亮" : "批注", async () => {
        const { id: fe, createdAt: q, ...te } = U;
        if (!we && !await ee(te)) throw new Error("高亮没存成");
        we = !0, ce && await _(se, ce, Q == null ? void 0 : Q.source);
      });
    } catch (Q) {
      throw S(`没删成：${Q instanceof Error ? Q.message : String(Q)}`), Q;
    } finally {
      de(ye, $);
    }
  }, [l, c, Y, re, B, ee, _, g, ue, G, de]), le = C(async (ae) => {
    const ye = u.find(({ note: U }) => (U == null ? void 0 : U.id) === ae);
    ye != null && ye.note ? ye.highlight ? await Y(ye.note) : await be(ye) : await B(ae);
  }, [u, B, Y, be]), oe = W(() => ({ ...s, remove: le }), [s, le]), Z = !!(o.highlights && t), ie = W(
    () => ({ canHighlight: Z, canWrite: N, highlights: a, notes: oe, annotations: u, focus: m, point: x, editing: b, setEditing: p, annotate: M, saver: X, remove: be, removed: k, undo: y, offerUndo: g, top: A, problem: v, bridge: f }),
    [Z, N, a, oe, u, m, x, b, M, X, be, k, y, g, A, v]
  );
  return /* @__PURE__ */ h(vl.Provider, { value: ie, children: e });
}
const sb = dn(function({ extensions: t }) {
  return /* @__PURE__ */ h(ab, { children: /* @__PURE__ */ h($y, { extensions: t }) });
});
let rr = null;
function ib() {
  return rr || (rr = import("marked").catch((e) => {
    throw rr = null, e;
  })), rr;
}
function cb(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function lb(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, cb(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var c;
    const s = a.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function ub(e, t, { inline: n = !1 } = {}) {
  D(() => {
    const r = e.current;
    if (!r) return;
    let o = !0;
    return r.textContent = t, (async () => {
      try {
        const { marked: a } = await ib(), { text: s, slots: i } = gc(t, { bareLatex: !0 }), c = String(n ? a.parseInline(s, { async: !1 }) : a.parse(s, { async: !1 })), l = i.length ? await yc(c, i) : c;
        o && lb(r, l, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e, t, n]);
}
const db = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function fb(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(db, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function hb({ body: e, onCite: t }) {
  const n = R(null);
  return ub(n, W(() => fb(e), [e])), /* @__PURE__ */ h(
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
function kl({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: a }) {
  const s = (e == null ? void 0 : e.id) ?? nn, [i, c] = L((e == null ? void 0 : e.body) ?? ""), [l, u] = L(!1);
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
  return /* @__PURE__ */ O(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${xo(e.body)}` : "记一笔",
      onPointerDown: (f) => f.stopPropagation(),
      onKeyDown: (f) => {
        f.key === "Escape" && (f.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ O("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(Yo, { ...Re, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(J, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(ht, { ...Re, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ O("form", { className: "reader-note-edit", onSubmit: (f) => {
          f.preventDefault(), i.trim() && d(() => r.save(s, i.trim()));
        }, children: [
          /* @__PURE__ */ h(
            Vo,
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
          /* @__PURE__ */ O("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ h(J, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: s, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ h(J, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ O(xe, { children: [
          /* @__PURE__ */ h(hb, { body: e.body, onCite: a }),
          /* @__PURE__ */ O("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ O(J, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(Jo, { ...Re, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ h(J, { className: "reader-note-icon", disabled: l, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ h(Rr, { ...Re, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(J, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(ic, { ...Re, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function mb({ notes: e, page: t, height: n, onBack: r, onCite: o, pane: a, single: s = !0 }) {
  const i = (f) => f.page === t && (s || !a || a === f.pane), c = e.notes.filter((f) => i(f.anchor)), l = e.draft && i(e.draft) ? e.draft : null;
  if (!c.length && !l) return null;
  const u = (f) => {
    var m;
    return Math.round((((m = f.point) == null ? void 0 : m.y) ?? 0.04) * n);
  }, d = [
    ...c.map((f) => ({ note: f, anchor: f.anchor, id: f.id })),
    ...l ? [{ note: null, anchor: l, id: nn }] : []
  ];
  return /* @__PURE__ */ h("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: d.map(({ note: f, anchor: m, id: w }) => {
    var p, k;
    const b = ((p = e.open) == null ? void 0 : p.id) === w;
    return /* @__PURE__ */ O("div", { className: "reader-note-pin-slot", style: { top: u(m) }, "data-open": b ? "true" : void 0, children: [
      /* @__PURE__ */ h(
        J,
        {
          className: "reader-note-pin",
          "data-draft": f ? void 0 : "true",
          "aria-expanded": b,
          "aria-label": f ? `笔记：${xo(f.body)}` : "正在记的这一笔",
          title: f ? xo(f.body, 80) : "正在记的这一笔",
          onPointerDown: (g) => g.stopPropagation(),
          onClick: () => b ? e.close() : e.setOpen({ id: w, editing: !f }),
          children: /* @__PURE__ */ h(Yo, { ...Wn, "aria-hidden": !0 })
        }
      ),
      b ? /* @__PURE__ */ h(kl, { note: f, anchor: m, editing: ((k = e.open) == null ? void 0 : k.editing) ?? !1, notes: e, onBack: r, onCite: o ?? void 0 }) : null
    ] }, w);
  }) });
}
function Sl([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function pb(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function Tl(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => Sl(o, t));
}
function gb(e, t, n = 0.06) {
  var w, b;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (w = e.sentenceBoxes) != null && w.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, a = r.map((p) => p[3] - p[1]).sort((p, k) => p - k), s = (b = e.sentenceBoxes) != null && b.length ? a[Math.floor(a.length / 2)] : 0;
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
function yb(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const bb = 4200, wb = 314, vb = 1.1;
function kb(e) {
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
function Sb({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = L(null);
  D(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const a = r ? gb(t, r) : null;
  if (!t.page || !a || !r) return null;
  const s = Math.min(wb, Math.round(a.width * r.width * vb));
  return /* @__PURE__ */ O("div", { className: "reader-cite-preview", style: { width: s }, children: [
    /* @__PURE__ */ h(Xn, { pdf: e, page: t.page, region: a, cssWidth: s, label: `第 ${t.page} 页上的出处` }),
    Tl(t, r).map((i, c) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: yb(i, a) }, c))
  ] });
}
function Tb({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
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
function Eb({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: a, visibleMode: s = "source" }) {
  const i = R(/* @__PURE__ */ new Map()), [c, l] = L(null), u = (e == null ? void 0 : e.citations) ?? null, d = R(/* @__PURE__ */ new Map()), f = R(() => null);
  f.current = (g) => {
    var v, S;
    const y = g.itemId ? n.find((E) => E.itemId === g.itemId) : null;
    return ((v = Qe(y, r, "source")) == null ? void 0 : v.pageSize) ?? ((S = r == null ? void 0 : r.source) == null ? void 0 : S.pages.find((E) => E.page === g.page)) ?? null;
  };
  const m = R(() => null);
  m.current = (g, y) => {
    const v = g.itemId ? n.find((T) => T.itemId === g.itemId) : null, S = Qe(v, r, "translated"), E = S && S.box.page === y ? tt(S, 1, 1) : null;
    return E ? [E] : null;
  };
  const w = C(async (g) => {
    const y = f.current(g);
    if (y || !g.page || !a) return y;
    const v = g.page;
    return d.current.has(v) || d.current.set(v, a.getPage(v).then((S) => S.getViewport({ scale: 1 }), () => null)), d.current.get(v);
  }, [a]);
  D(() => {
    if (!c) return;
    const g = setTimeout(() => l(null), bb);
    return () => clearTimeout(g);
  }, [c]), D(() => {
    i.current.clear(), d.current.clear();
  }, [t, a]);
  const b = C((g) => {
    const y = pb(g, s);
    if (!y) return;
    const { pane: v, page: S } = y;
    o(S, v, "出处");
    const E = Date.now();
    if (v === "translated") {
      const T = m.current(g, S);
      T ? l({ pane: v, page: S, boxes: T, serial: E }) : w(g).then((I) => l({ pane: v, page: S, boxes: I && g.blockBox ? [Sl(g.blockBox, I)] : [], serial: E }));
      return;
    }
    w(g).then((T) => l({ pane: v, page: S, boxes: Tl(g, T), serial: E }));
  }, [o, w, s]), p = C(async (g) => {
    let y = i.current.get(g);
    !y && u && t && ([y] = await u(t, [g]).catch(() => []), y && i.current.set(g, y)), y && b(y);
  }, [u, t, b]);
  return { citations: W(() => u && t ? {
    resolve: async (g) => {
      const y = await u(t, g);
      for (const v of y) i.current.set(v.ref, v);
      return y.map(kb);
    },
    open: (g) => {
      const y = i.current.get(g.ref);
      y && b(y);
    },
    preview: a ? (g) => {
      const y = i.current.get(g.ref);
      return y != null && y.page ? /* @__PURE__ */ h(Sb, { pdf: a, citation: y, sizeOf: w }) : null;
    } : void 0
  } : void 0, [u, t, b, a, w]), flash: c, openRef: u && t ? p : null };
}
async function ba(e, { page: t, pane: n, region: r, canvas: o }) {
  var i;
  const a = e[n] ?? (n === "translated" ? await ((i = e.loadTranslated) == null ? void 0 : i.call(e)) ?? null : null);
  if (a) return vg(a, t, r);
  const s = o ?? document.querySelector(`[${Ne}="${n}"] [${_e}="${t}"] canvas`);
  if (!s) throw new Error(`第 ${t} 页还没画出来，翻到那一页再试`);
  return kg(s, r);
}
const xb = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, js = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function Mb(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(xb, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => Pb(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function Pb(e) {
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
    t += js.test(o) || js.test(a) ? r : ` ${r}`;
  }
  return t;
}
const Rb = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function Ws(e) {
  return Rb.test(e);
}
function Ib(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function Ab(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (Ws(c.text) || Ib(c.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) Ws(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function Nb(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? qs(s) : null;
    i && _b(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = qs(a), i = s.bottom - s.top, c = [...a].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    l && o.push(l);
  }
  return o;
}
function qs(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function _b(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const Po = ".textLayer, .reader-layout-page, .reader-html-page", or = ".reader-layout-page", Ks = "svg.reader-layout-math";
function Ro(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Lb(e) {
  var t, n;
  return ((t = Ro(e.startContainer)) == null ? void 0 : t.closest(Po)) ?? ((n = Ro(e.endContainer)) == null ? void 0 : n.closest(Po)) ?? null;
}
const Cb = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, $b = /^[\p{Script=Latin}\p{N}(\[$]/u;
function Ob(e, t) {
  var s, i, c;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${Ks}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, m;
    if (l.matches(Ks))
      u = `$${l.getAttribute("data-tex") || ""}$`, m = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const b = l.textContent || "", p = l.firstChild;
      let k = 0, g = b.length;
      p && p === e.startContainer && (k = e.startOffset), p && p === e.endContainer && (g = e.endOffset), u = b.slice(k, g), m = l.getAttribute("y");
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
      const b = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - a > b * 0.2 && Cb.test(n) && $b.test(u) && (n += " ");
    }
    n += u, r = m, o = w, a = f;
  }
  return n;
}
function Db(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = Ro(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(or)) ?? (n != null && n.querySelector(or) ? n : null);
  if (r) {
    const o = r.matches(or) ? [r] : [...r.querySelectorAll(or)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => Ob(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function El(e) {
  return Mb(Db(e));
}
const Fb = 4e3;
function Bb(e, t, n) {
  if (e.length) {
    const o = op(e, n), a = o ? la(e).find((s) => s.id === o) : null;
    if (a) return a.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function Vs(e) {
  var a, s;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${_e}]`)) ?? null;
  return r ? { text: El(e).slice(0, Fb), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function $r(e, t, n, r, o) {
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
function zb({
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
  const l = e.getAttribute(Ne) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, m = (r ? a.find((w) => w.itemId === r) ?? null : null) ?? (d ? $r(a, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (m == null ? void 0 : m.itemId) ?? null,
    selection: o,
    sourceText: `${(m == null ? void 0 : m.source.text) || (m == null ? void 0 : m.markdown) || ""}`.trim(),
    translatedText: `${(m == null ? void 0 : m.translatedBlockText) || (m == null ? void 0 : m.translated.text) || ""}`.trim(),
    section: Bb(s, a, (m == null ? void 0 : m.source.page) ?? c),
    point: d
  };
}
const Hb = 50, Io = 1, Ub = 200;
function jb(e, t) {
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
function Xs(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function Ys(e, t, n) {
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
const Wb = 8;
function Js(e, t) {
  const n = Xs(e), r = Xs(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const a = Ys(n.chars, r, !1), s = Ys(n.chars, r, !0), i = Math.min(Wb, r.length), c = a.length >= i, l = s.length >= i;
  return c && l && s.start >= a.start ? [n.at[a.start], n.at[s.end - 1] + 1] : c ? [n.at[a.start], e.length] : l ? [0, n.at[s.end - 1] + 1] : null;
}
function Gs(e, t, n) {
  const r = e.filter((o) => {
    const a = o[n];
    return a && a[1] > t[0] && a[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function qb(e, t, n, r, o, a = 0) {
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
      const b = i < f ? f - i : i > w ? i - w : 0, p = s < d ? d - s : s > m ? s - m : 0, k = b * 4 + p;
      (!c || k < c.distance) && (c = { index: u.index, distance: k });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function Kb(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - Io), a = Math.min(r, n[1] + Io);
  if (o <= 1 && a >= r) return e;
  const s = t[o - 1], i = t[a - 1], c = e.sourceText.slice(s.source[0], i.source[1]).trim(), l = s.translated && i.translated && e.translatedText ? e.translatedText.slice(s.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: a, count: r } };
}
function Vb(e, t, n) {
  if (e.selection) {
    const s = Js(e.sourceText, e.selection);
    if (s) return Gs(t, s, "source");
    const i = t.every((c) => c.translated) ? Js(e.translatedText, e.selection) : null;
    return i ? Gs(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), a = qb(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return a ? [a, a] : null;
}
const Xb = 1200;
function Yb(e, t, n = Xb) {
  return Promise.race([Jb(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function Jb(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < Ub) return e;
  const a = r.find((s) => s.itemId === e.itemId);
  if (!a || Mr(a)) return e;
  try {
    const [s] = await t(n, [e.itemId]), i = s != null && s.found ? s.sentenceCount ?? 0 : 0;
    if (i < 2 + Io || i > Hb || s.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (w, b) => `${e.itemId}#${b + 1}`), l = jb(await t(n, c), i);
    if (!l.length) return e;
    const u = s.translatedText === e.translatedText ? l : l.map((w) => ({ ...w, translated: null })), d = Qe(a, o, e.pane), f = d ? tt(d, 1, 1) : null, m = Vb(e, u, { blockBox: s.blockBox ?? null, rect: f });
    return m ? Kb(e, u, m) : e;
  } catch {
    return e;
  }
}
function Gb(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${_e}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(_e)) || 0, i = (o.closest(`[${Ne}]`) ?? o).getAttribute(Ne) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (a && c) return { page: a, pane: i, canvas: c, slot: o };
  }
  return null;
}
function xl({ onDone: e, onCancel: t, then: n = "带进提问" }) {
  const [r, o] = L(null), a = R(null), s = R(null);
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
      return Gb(l, u);
    } finally {
      d && (d.style.pointerEvents = "");
    }
  }, c = r ? { left: Math.min(r.from.x, r.to.x), top: Math.min(r.from.y, r.to.y), width: Math.abs(r.to.x - r.from.x), height: Math.abs(r.to.y - r.from.y) } : null;
  return /* @__PURE__ */ O(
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
        const f = wg(u.canvas.getBoundingClientRect(), d, { x: l.clientX, y: l.clientY });
        f && e({ page: u.page, pane: u.pane, region: f, canvas: u.canvas, point: { x: d.x, y: d.y, target: u.slot } });
      },
      children: [
        /* @__PURE__ */ O("p", { className: "reader-ask-crop-hint", children: [
          "在书页上拖出一块，松开就",
          n,
          " · Esc 取消"
        ] }),
        c ? /* @__PURE__ */ h("div", { className: "reader-ask-crop-box", style: c }) : null
      ]
    }
  );
}
const Zs = 5e4, Zb = 2e4;
function Zr(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function Ex(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function Qb(e, t = null) {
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
function ew(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function Ml(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function xx(e, t) {
  var r;
  const n = Ml(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function Mx(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function tw(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? nw(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function nw(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function rw(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = tw(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: ew(o.selection, n),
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
function ow(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: Zr(e.question.text, Zs), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: Zr(e.answer.text, Zs),
      thought: e.answer.thought ? Zr(e.answer.thought, Zb) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function aw(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function sw(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function iw(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function cw(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const lw = 50, Pl = 2, Qr = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function uw() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function Qs(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function dw({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = L(!1), [i, c] = L(Qr), [l, u] = L(!1), [d, f] = L(""), [m, w] = L("idle"), [b, p] = L(null), [k, g] = L(0), [y, v] = L([]), S = C((U) => {
    p(U), v([]);
  }, []), E = C((U) => v((H) => [...H, U].slice(-Pl)), []), [T, I] = L(() => /* @__PURE__ */ new Map()), P = R(/* @__PURE__ */ new Set()), A = R(/* @__PURE__ */ new Map()), x = (U) => {
    if (!U) return null;
    const H = A.current.get(U);
    return H || (M.current.records.some(($) => $.message_id === U) ? U : null);
  }, M = R(i);
  M.current = i;
  const N = R(t);
  N.current = t;
  const _ = R(0), F = C(async (U, H, $, V = []) => {
    if (!r) return;
    const Q = await r.messages(U.conversation_id, { limit: lw, ...$ ? { beforeSeq: $ } : {} }), ce = [...Q.messages, ...V];
    _.current += 1;
    const se = {
      conversation: U,
      main: H ?? U,
      records: ce,
      compactions: Q.compactions || [],
      hasMore: Q.has_more,
      key: `${U.conversation_id}:${_.current}`,
      initial: rw(ce, Q.compactions || [], N.current.documentId)
    };
    M.current = se, c(se);
  }, [r]), B = C(async () => {
    s(!0);
    const U = M.current.conversation;
    if (!(!r || (U == null ? void 0 : U.kind) === "main" && U.status !== "archived")) {
      u(!0), f("");
      try {
        const H = await r.main(N.current.documentId || void 0);
        await F(H, H);
      } catch (H) {
        f(H instanceof Error ? H.message : String(H));
      } finally {
        u(!1);
      }
    }
  }, [r, F]), Y = C((U) => {
    S(U), B();
  }, [B]), X = R(t.documentId);
  D(() => {
    X.current !== t.documentId && (X.current = t.documentId, M.current = Qr, c(Qr), S(null), I(/* @__PURE__ */ new Map()), A.current.clear(), a && B());
  }, [t.documentId, a, B]);
  const ee = C(async () => {
    const U = M.current, H = U.records[0];
    if (!(!U.conversation || !H || !U.hasMore)) {
      u(!0);
      try {
        await F(U.conversation, U.main, H.seq, U.records);
      } finally {
        u(!1);
      }
    }
  }, [F]), re = C(async (U) => {
    const H = () => M.current.records.some(($) => $.message_id === U);
    for (let $ = 0; $ < 20 && !H() && M.current.hasMore; $ += 1) await ee();
    for (const [$, V] of A.current) if (V === U) return $;
    return H() ? U : null;
  }, [ee]), ue = C(async (U) => {
    const $ = M.current.conversation;
    if (!r || !$) return;
    for (const fe of U.memoryIds) P.current.add(fe);
    let V = U.memoryIds;
    if (!V.length && o && U.startedAt) {
      const fe = sw(
        await o.list({ source_conversation_id: $.conversation_id, created_after: aw(U.startedAt) }).catch(() => []),
        P.current
      );
      for (const te of fe) P.current.add(te.id);
      V = fe.map((te) => te.id);
      const q = U.answerId;
      fe.length && q && I((te) => new Map(te).set(q, fe));
    }
    const Q = ow({ ...U, memoryIds: V }, N.current.documentId, uw(), x(U.editedFrom));
    let ce;
    try {
      ce = await r.append($.conversation_id, Q);
    } catch (fe) {
      if ($.kind !== "side" || !/ask_conversation_not_open/.test(Qs(fe))) throw fe;
      await r.reopen($.conversation_id), ce = await r.append($.conversation_id, Q);
    }
    const [se, we] = ce.messages;
    U.questionId && se && A.current.set(U.questionId, se.message_id), U.answerId && we && A.current.set(U.answerId, we.message_id), c((fe) => {
      var q;
      return ((q = fe.conversation) == null ? void 0 : q.conversation_id) === $.conversation_id ? { ...fe, conversation: ce.conversation, records: [...fe.records, ...ce.messages] } : fe;
    }), n == null || n(ce.messages), ce.compaction_due && $.kind === "main" && r.compact($.conversation_id).then(() => g((fe) => fe + 1), () => {
    });
  }, [r, o, n]), G = C(async (U) => {
    const H = M.current.conversation, $ = x(U);
    if (!r || !H || !$) return null;
    try {
      await r.supersede(H.conversation_id, $);
    } catch (ce) {
      if (!/ask_message_superseded/.test(Qs(ce))) throw ce;
    }
    const V = M.current.records.find((ce) => ce.message_id === $), Q = M.current.records.findIndex((ce) => ce.message_id === $);
    return c((ce) => ({ ...ce, records: ce.records.map((se, we) => we >= Q && Q >= 0 && !se.superseded_at ? { ...se, superseded_at: "now" } : se) })), (V == null ? void 0 : V.selection) ?? null;
  }, [r]), de = C((U) => {
    ue(U).catch((H) => f(`这一轮没存上：${H instanceof Error ? H.message : String(H)}`));
  }, [ue]), be = C(async (U) => {
    var V;
    const H = M.current, $ = H.main;
    if (!(!r || !$ || ((V = H.conversation) == null ? void 0 : V.kind) !== "main")) {
      f("");
      try {
        const Q = iw(H.records, U), ce = await r.fork({
          parent_id: $.conversation_id,
          ...Q ? { forked_from_message_id: Q } : {},
          title: cw(U.text),
          ...N.current.documentId ? { document_id: N.current.documentId } : {}
        });
        await F(ce, $);
      } catch (Q) {
        f(`开不了副对话：${Q instanceof Error ? Q.message : String(Q)}`);
      }
    }
  }, [r, F]), le = C(async (U) => {
    const H = M.current.main;
    if (r)
      try {
        await F(await r.get(U), H);
      } catch ($) {
        f(`打不开副对话：${$ instanceof Error ? $.message : String($)}`);
      }
  }, [r, F]), oe = C(async () => {
    const U = M.current.main;
    U && await F(U, U).catch(() => {
    });
  }, [F]), Z = C(async () => {
    const U = M.current.conversation;
    if (!(!r || (U == null ? void 0 : U.kind) !== "side")) {
      w("busy");
      try {
        await r.close(U.conversation_id), w("idle"), await oe();
      } catch {
        w("failed");
      }
    }
  }, [r, oe]), ie = C(async () => r != null && r.archived ? r.archived(N.current.documentId) : [], [r]), ae = C(async (U) => {
    f(""), S(null);
    try {
      await F(U, M.current.main);
    } catch (H) {
      f(`打不开这个对话：${H instanceof Error ? H.message : String(H)}`);
    }
  }, [F, S]), ye = C(async () => {
    const U = M.current.main;
    if (!r || !U) return;
    await r.archive(U.conversation_id);
    const H = await r.main(N.current.documentId || void 0);
    await F(H, H);
  }, [r, F]);
  return {
    visible: a,
    view: i,
    loading: l,
    error: d,
    pending: b,
    compacted: k,
    setPending: S,
    extras: y,
    addExtra: E,
    closingSide: m,
    notices: T,
    persistent: !!r,
    openMain: B,
    ask: Y,
    close: C(() => s(!1), []),
    loadEarlier: ee,
    locate: re,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: x,
    onTurn: de,
    rewrite: G,
    fork: be,
    openSide: le,
    backToMain: oe,
    closeSide: Z,
    archiveMain: ye,
    listArchived: ie,
    viewArchived: ae,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function ei(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = Qb({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function fw({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = L([]), s = R(0), i = R(r);
  i.current = r;
  const c = () => (s.current += 1, s.current);
  D(() => {
    var m, w;
    if (a([]), !e || !t) return;
    let d = !1;
    const f = (b) => {
      !d && b.length && a((p) => [...p, ...b]);
    };
    return (m = e.threads) == null || m.list(t).then(
      (b) => f(b.map((p) => ({ key: c(), anchor: p.anchor, threadId: p.threadId, title: p.title }))),
      () => {
      }
    ), (w = e.conversations) == null || w.bookMessages(t).then(
      (b) => f(b.map((p) => ei(p, c(), i.current)).filter((p) => !!p)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = C((d) => {
    const f = d.filter((m) => !m.document_id || m.document_id === t).map((m) => ei(m, c(), i.current)).filter((m) => !!m);
    f.length && a((m) => [...m.filter((w) => !f.some((b) => b.messageId === w.messageId)), ...f]);
  }, [t]), u = C((d) => a((f) => f.filter((m) => m.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function hw(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function mw(e, t, n) {
  var o;
  const r = Ml(e);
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
function pw({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(qn, { ...Re, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function gw({ saved: e, onShow: t, onDone: n }) {
  return D(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ O(xe, { children: [
    /* @__PURE__ */ h(qn, { ...Re, "aria-hidden": !0 }),
    /* @__PURE__ */ O("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ h(J, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ O("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const yw = fn(() => import("./ReaderAskPanel-ka-gxwne.js"));
function bw({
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
  loadTranslatedPdf: b,
  currentPage: p,
  visibleMode: k,
  activePanel: g = null,
  panelHost: y = null
}) {
  const v = W(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), S = C((K, z, j) => {
    const ne = K ? a.find((ge) => ge.itemId === K) : null, pe = ne ? Qe(ne, s, z) : null, Me = pe && pe.box.page === j ? tt(pe, 1, 1) : null;
    return Me ? { x: Me.left, y: Me.top } : null;
  }, [a, s]), E = fw({ port: e, documentId: n, resetKey: l, pointOf: S }), T = dw({ port: e, book: v, onAppended: E.addRecords }), I = Eb({ port: e, jobId: r, regions: a, metadata: s, goToPage: u, pdf: w.source, visibleMode: k }), [P, A] = L(null), [x, M] = L(null), N = C(
    (K, z, j, ne) => zb({
      pageElement: (K == null ? void 0 : K.closest(`[${_e}]`)) ?? null,
      clientX: z,
      clientY: j,
      itemId: c(),
      selection: ne,
      regions: a,
      bookmarks: i,
      metadata: s
    }),
    [c, a, i, s]
  ), _ = C(() => {
    var z;
    const K = Vs(((z = globalThis.getSelection) == null ? void 0 : z.call(globalThis)) ?? null);
    return !K.text || !K.element || !K.rect ? null : N(K.element, K.rect.left + K.rect.width / 2, K.rect.top + K.rect.height / 2, K.text);
  }, [N]), [F, B] = L(null), [Y, X] = L(null), ee = R({ visible: T.visible, pending: T.pending, legacy: x });
  ee.current = { visible: T.visible, pending: T.pending, legacy: x };
  const re = R(0), ue = C((K) => {
    const z = ++re.current;
    Yb(K, { citations: e == null ? void 0 : e.citations, jobId: r, regions: a, metadata: s }).then((j) => {
      z === re.current && G(j);
    });
  }, [e, r, a, s, T.ask]), G = (K) => {
    const { visible: z, pending: j, legacy: ne } = ee.current;
    if (z && !ne && j && !ww(j, K)) {
      B(K);
      return;
    }
    B(null), M(null), T.ask(K);
  };
  D(() => {
    (!T.pending || !T.visible) && B(null);
  }, [T.pending, T.visible]);
  const de = W(() => F ? {
    label: vw(F),
    replace: () => {
      B(null), T.setPending(F);
    },
    ...T.extras.length < Pl ? {
      add: () => {
        B(null), T.addExtra(F);
      }
    } : {},
    dismiss: () => B(null)
  } : null, [F, T.extras.length, T.setPending, T.addExtra]);
  D(() => {
    if (!e) return;
    const K = (z) => {
      var pe;
      if (z.key !== "?" || z.metaKey || z.ctrlKey || z.altKey || z.defaultPrevented) return;
      const j = z.target;
      if ((pe = j == null ? void 0 : j.closest) != null && pe.call(j, "input, textarea, select, [contenteditable='true']")) return;
      const ne = _();
      ne && (z.preventDefault(), z.stopImmediatePropagation(), ue(ne));
    };
    return window.addEventListener("keydown", K, !0), () => window.removeEventListener("keydown", K, !0);
  }, [e, _, ue]);
  const be = R(w);
  be.current = w;
  const le = R(b);
  le.current = b;
  const oe = C(async ({ page: K, pane: z, region: j, canvas: ne }) => {
    const pe = await ba({ ...be.current, loadTranslated: () => {
      var Me;
      return ((Me = le.current) == null ? void 0 : Me.call(le)) ?? Promise.resolve(null);
    } }, { page: K, pane: z, region: j, canvas: ne });
    return new File([pe], Sg(K, j), { type: "image/png" });
  }, []), [Z, ie] = L(null), ae = R(T.pending);
  ae.current = T.pending;
  const ye = W(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(xd, { ...Re, "aria-hidden": !0 }),
    run: () => {
      const K = ae.current, z = (K == null ? void 0 : K.pane) || (k === "translated" ? "translated" : "source");
      return oe({ page: (K == null ? void 0 : K.page) || p() || 1, pane: z, region: Nr });
    }
  }], [oe, p, k]), [U, H] = L(!1), [$, V] = L(""), Q = C(async (K) => {
    H(!1), V("");
    try {
      const z = await oe(K), j = N(K.point.target, K.point.x, K.point.y, "");
      ie((ne) => ({ id: ((ne == null ? void 0 : ne.id) || 0) + 1, files: [z] })), j ? ue({ ...j, itemId: null, sourceText: "", translatedText: "" }) : T.openMain();
    } catch (z) {
      V(z instanceof Error ? z.message : String(z));
    }
  }, [oe, N, ue]), ce = C(() => H(!1), []), se = C(() => {
    V(""), H((K) => !K);
  }, []), we = C(async (K) => {
    if (K.threadId && (e != null && e.threads) && n) {
      try {
        const z = await e.threads.get(n, K.threadId);
        M({ anchor: z.anchor || K.anchor, messages: z.messages || [], mark: K });
      } catch {
        M({ anchor: K.anchor, messages: [], mark: K });
      }
      return;
    }
    await fe(K.messageId);
  }, [e, n]), fe = async (K) => {
    M(null), await T.openMain();
    const z = K ? await T.locate(K) : null;
    z && X((j) => ({ id: z, serial: ((j == null ? void 0 : j.serial) || 0) + 1 }));
  }, q = R(fe);
  q.current = fe;
  const te = C((K) => {
    var z;
    return void q.current((z = K.source) == null ? void 0 : z.messageId);
  }, []), he = W(() => t.enabled ? pw({
    anchorOf: (K) => mw(K, S, k === "translated" ? "translated" : "source"),
    sourceOf: (K) => {
      var ne;
      const z = (ne = T.view.conversation) == null ? void 0 : ne.conversation_id, j = K ? T.storedIdOf(K) : null;
      return z && j ? { conversationId: z, messageId: j } : null;
    },
    save: (K, z, j) => {
      t.create(K, z, j).then(
        (ne) => A((pe) => ({ note: ne, error: "", serial: ((pe == null ? void 0 : pe.serial) || 0) + 1 })),
        (ne) => A((pe) => ({ note: null, error: ne instanceof Error ? ne.message : String(ne), serial: ((pe == null ? void 0 : pe.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, S, k, T.view.conversation, T.storedIdOf]), Ee = C((K) => {
    u(K.anchor.page, K.anchor.pane, "笔记"), t.setOpen({ id: K.id, editing: !1 }), A(null);
  }, [u, t.setOpen]), me = C((K) => {
    var ne;
    if (!e) return [];
    const z = Vs(((ne = globalThis.getSelection) == null ? void 0 : ne.call(globalThis)) ?? null), j = N(K.target, K.clientX, K.clientY, z.element ? z.text : "");
    return j ? [{
      key: "ask",
      label: j.selection ? "问这段" : "在这里提问",
      hint: j.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: j.selection ? "提问" : void 0,
      onSelect: () => ue(j)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        V(""), H(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !j.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(hw(j, o))
    }] : []] : [];
  }, [e, N, ue, t.enabled, t.startDraft, o]), Se = x ? {
    anchor: x.anchor,
    messages: x.messages,
    onClose: () => M(null),
    onDelete: e != null && e.threads && x.mark.threadId ? () => {
      e.threads.remove(n, x.mark.threadId).catch(() => {
      }), E.removeMark(x.mark.key), M(null);
    } : void 0
  } : null, Le = W(() => f ? (K, z) => {
    f(K, z ?? void 0), requestAnimationFrame(() => m(K, "translated"));
  } : null, [f, m]), Pe = C((K) => Yc(a, K), [a]), [Fe, Te] = L(0), qe = C(({ mode: K, width: z }) => {
    Te(K === "dock" ? Math.round(z) : 0);
  }, []), nt = !T.persistent || !!T.view.conversation || !!T.error, [pt, it] = L(0);
  D(() => {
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
    yw,
    {
      port: e,
      jobId: r,
      book: v,
      ask: T,
      legacy: Se,
      onShowSelection: ({ page: K, pane: z }) => u(K, z, "提问"),
      onJumpToPage: (K) => u(K, void 0, "提问"),
      pageCount: d,
      onLayout: qe,
      dockTaken: g !== null,
      dockHost: y,
      onEditBlock: Le,
      canEditBlock: Pe,
      attachTools: ye,
      attachRequest: Z,
      reading: pt > 0 ? { page: pt, pane: k === "translated" ? "translated" : "source" } : null,
      contextOffer: de,
      focusMessage: Y,
      extraAnswerActions: he ? [he] : void 0,
      citations: I.citations
    }
  ) }) : null, rt = C(() => A(null), []), Ye = U || $ || P ? /* @__PURE__ */ O(xe, { children: [
    U ? /* @__PURE__ */ h(xl, { onDone: (K) => void Q(K), onCancel: ce }) : null,
    $ ? /* @__PURE__ */ O("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => V(""), children: [
      "截图没成：",
      $
    ] }) : null,
    /* @__PURE__ */ h(gw, { saved: P, onShow: Ee, onDone: rt })
  ] }) : null, ot = T.visible && nt || !!x, ze = T.close, gt = C(() => {
    if (ot) {
      M(null), ze();
      return;
    }
    T.openMain();
  }, [ot, ze, T.openMain]);
  return { marks: E.marks, onMark: we, menuItems: me, panel: Xe, overlay: Ye, cropping: U, toggleCrop: se, open: T.openMain, toggle: gt, showing: ot, reserveRight: ot ? Fe : 0, enabled: !!e, backToConversation: te, citationFlash: I.flash, openCitation: I.openRef };
}
function ww(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function vw(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const kw = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function Sw() {
  const e = Ge(), t = W(() => {
    try {
      return Je().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r } = Cr(), o = bw({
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
  }), { marks: a, onMark: s, menuItems: i, panel: c, overlay: l, cropping: u, toggleCrop: d, enabled: f, toggle: m, showing: w, reserveRight: b, backToConversation: p, citationFlash: k, openCitation: g } = o, y = n.enabled;
  D(() => (r.current = f ? { backToConversation: p, openCitation: g } : {}, () => {
    r.current = {};
  }), [r, f, p, g]);
  const v = W(() => f ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: Jo,
      pressed: w,
      onClick: m
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Md,
      place: "bottom",
      pressed: u,
      onClick: d
    }],
    menuItems: i,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: a.length || n.notes.length || n.draft || k ? ({ page: S, width: E, height: T, pane: I }) => /* @__PURE__ */ O(xe, { children: [
      /* @__PURE__ */ h(Tb, { flash: k, page: S, pane: I, width: E, height: T }),
      a.length ? /* @__PURE__ */ h(Dy, { marks: a, page: S, height: T, onOpen: s }) : null,
      y ? /* @__PURE__ */ h(mb, { notes: n, page: S, height: T, onBack: p, onCite: g, pane: I, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: kw,
    reserveRight: b,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: u
  } : {}, [f, i, a, s, m, w, b, u, d, y, n, p, e.visibleMode, k, g]);
  return mt(v), /* @__PURE__ */ O(xe, { children: [
    c,
    l
  ] });
}
const Tw = { id: "ask", title: "提问", Component: Sw };
function Ew({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ O("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ h("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ h(J, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function wa(e) {
  const t = R(!1);
  return e && (t.current = !0), t.current;
}
const xw = fn(() => import("./AnnotationsPanel-JzDaXX2C.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), Rl = { id: ya, label: "批注", short: "批注", Icon: qn, needsJob: !1, width: 340 };
function Mw() {
  const e = Ge(), t = e.activePanel === Rl.id;
  if (!wa(t)) return null;
  const r = /* @__PURE__ */ h(jn, { fallback: null, children: /* @__PURE__ */ h(xw, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? Kn(r, e.panelHost) : r;
}
function Pw() {
  const { activePanel: e, versionId: t } = Ge(), { removed: n, undo: r, problem: o, canWrite: a, notes: s, focus: i, bridge: c } = Cr(), l = W(() => a ? {
    book: {
      notes: {
        state: s,
        versionId: t,
        pointed: (i == null ? void 0 : i.from) === "list" && i.key.startsWith("note:") ? { id: i.key.slice(5), serial: i.serial } : null,
        onBack: (u) => {
          var d, f;
          return (f = (d = c.current).backToConversation) == null ? void 0 : f.call(d, u);
        },
        onCite: (u) => {
          var d, f;
          return (f = (d = c.current).openCitation) == null ? void 0 : f.call(d, u);
        }
      }
    }
  } : {}, [a, s, t, i, c]);
  return mt(l), /* @__PURE__ */ O(xe, { children: [
    /* @__PURE__ */ h(Mw, {}),
    /* @__PURE__ */ h(Ew, { removed: n, onUndo: r }),
    o && e !== ya ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const Rw = {
  id: "annotations",
  title: "批注",
  Component: Pw,
  panels: [Rl]
};
function Ao() {
  try {
    return Je().translationVersions ?? null;
  } catch {
    return null;
  }
}
function Iw(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function Aw(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function Nw(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function _w({ documentId: e, jobId: t }) {
  const [n, r] = L([]), [o, a] = L(null);
  D(() => {
    r([]);
    const i = Ao();
    if (!i || !e) return;
    let c = !1;
    return i.list(e).then((l) => {
      c || (r(l.versions), a(l.currentVersionId));
    }).catch(() => {
    }), () => {
      c = !0;
    };
  }, [e, t]);
  const s = Aw(n, t, o);
  return W(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function Lw({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = L(null), [s, i] = L(""), [c, l] = L(""), u = R(0);
  D(() => {
    u.current += 1, a(null), i(""), l("");
  }, [e, t]);
  const d = C((w) => {
    const b = Ao(), p = n.find((g) => g.versionId === w);
    if (!b || !p || !e) return;
    const k = ++u.current;
    i(w), l(""), (async () => {
      const g = Je(), y = await b.resolveJob(e, w);
      if (!y) throw new Error("这一份还没有能读的译文。");
      const v = await g.loadReaderPayload(y, { includeOptionalArtifacts: !0 }), S = g.resolveReaderTranslatedPdfUrl(v.jobPayload, v.manifestPayload);
      if (!S) throw new Error("这一份没有译文 PDF。");
      return { versionId: w, name: p.name, jobId: y, url: S, regions: Iw(oc(v.regionsPayload)) };
    })().then((g) => {
      k === u.current && a(g);
    }).catch((g) => {
      k === u.current && l((g == null ? void 0 : g.message) || "这一份打不开。");
    }).finally(() => {
      k === u.current && i("");
    });
  }, [e, n]), f = C(() => {
    u.current += 1, a(null), i(""), l("");
  }, []), m = C(async () => {
    var p, k;
    const w = Ao();
    if (!w || !o || !e) return;
    try {
      await w.select(e, o.versionId);
    } catch (g) {
      l((g == null ? void 0 : g.message) || "换不过去，请稍后再试。");
      return;
    }
    const b = (p = globalThis.location) == null ? void 0 : p.href;
    b && ((k = globalThis.history) == null || k.replaceState(globalThis.history.state, "", Nw(b, o.jobId))), a(null);
  }, [o, e]);
  return W(() => ({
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
function Cw(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: Pd,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(cy, { compare: e, onDone: t })
  } : null;
}
function $w(e) {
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
function Ow() {
  var i;
  const e = Ge(), t = Lw({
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
  const s = W(() => {
    const c = Cw(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: $w(t) };
  }, [t]);
  return mt(s), null;
}
const Dw = { id: "compare", title: "对比版本", Component: Ow }, No = "data-page-surface", _o = /* @__PURE__ */ new WeakMap();
function Fw(e, t) {
  return _o.set(e, t), e.setAttribute(No, ""), () => {
    _o.delete(e), e.removeAttribute(No);
  };
}
function ln(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${No}]`);
  return t ? _o.get(t) ?? null : null;
}
function va(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = ln(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function Il(e) {
  return !e || e.isCollapsed || !e.rangeCount ? [] : Al(e.getRangeAt(0));
}
function Al(e) {
  var s;
  const t = e.commonAncestorContainer, n = t.nodeType === 3 ? [t] : (() => {
    const i = [], c = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let l = c.nextNode(); l; l = c.nextNode()) e.intersectsNode(l) && i.push(l);
    return i;
  })(), r = [], o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const c = (s = i.parentElement) == null ? void 0 : s.closest(Po);
    if (!c) continue;
    const l = c.closest(`.${jt}`) ?? c;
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
  return Nb(r);
}
const ar = (e) => Math.min(1, Math.max(0, e));
function Nl(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, a = (r.top + r.bottom) / 2, s = t.find((f) => o >= f.left && o <= f.left + f.width && a >= f.top && a <= f.top + f.height);
    if (!s || s.width <= 0 || s.height <= 0) continue;
    const i = ar((r.left - s.left) / s.width), c = ar((r.top - s.top) / s.height), l = { x: i, y: c, w: ar((r.right - s.left) / s.width) - i, h: ar((r.bottom - s.top) / s.height) - c };
    if (l.w <= 0 || l.h <= 0) continue;
    const u = `${s.pane}:${s.page}`, d = n.get(u) ?? { page: s.page, pane: s.pane, rects: [] };
    d.rects.push(l), n.set(u, d);
  }
  return [...n.values()];
}
function mn(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(Ir)) || 0;
  return {
    page: Number(e.getAttribute(_e)) || 0,
    pane: e.getAttribute(Ne) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function Or(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = Il(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${_e}][${Ne}]`)) {
    const a = mn(o);
    a && r.push(a);
  }
  return Nl(n, r);
}
const Bw = ".textLayer", ti = 8, zw = 34, Hw = 56;
function _l(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Ct(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Lb(n);
  if (!r) return null;
  const o = El(e);
  if (!o) return null;
  const a = r.closest(`[${_e}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(_e)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(Ne)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function ka(e) {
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
const Ll = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function Uw() {
  const e = Ct();
  return e ? [{ key: "copy", label: "复制", hint: Ll ? "⌘C" : "Ctrl+C", onSelect: () => {
    ka(e.text);
  } }] : [];
}
function jw(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Ww(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function qw(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function ni(e, t) {
  const n = _l(e), r = n == null ? void 0 : n.closest(Bw), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = jw(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), c = a.slice(i, Math.min(a.length, s + 61)), l = Ab(Ww(c), s - i);
  if (!l) return null;
  const u = qw(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Kw(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = ni(t.startContainer, "start"), r = ni(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function Vw({ menuItemsAt: e }) {
  const t = R(null), n = R(!1), r = R(!1), o = R(0), a = R(e);
  a.current = e;
  const [s, i] = L(null), c = R(null), l = C(() => {
    var I;
    o.current = 0;
    const d = t.current;
    if (!d) return;
    const f = ((I = globalThis.getSelection) == null ? void 0 : I.call(globalThis)) ?? null, m = Il(f), w = m.length && f ? ln(_l(f.getRangeAt(0).startContainer)) : null, b = w ? m.flatMap((P) => w.project(P) ?? []) : m, p = w ? [] : b, k = d.getBoundingClientRect();
    for (; d.children.length > p.length; ) d.lastElementChild.remove();
    if (p.forEach((P, A) => {
      const x = d.children[A] ?? d.appendChild(document.createElement("div"));
      x.className = "reader-selection-band", x.style.left = `${P.left - k.left}px`, x.style.top = `${P.top - k.top}px`, x.style.width = `${P.right - P.left}px`, x.style.height = `${P.bottom - P.top}px`;
    }), !n.current) return;
    const g = Ct(f);
    if (!g || !b.length) {
      n.current = !1, i(null);
      return;
    }
    const y = b[0], v = b[b.length - 1], S = (Math.min(...b.map((P) => P.left)) + Math.max(...b.map((P) => P.right))) / 2 - k.left, E = y.top - k.top - ti - zw, T = E >= Hw ? E : v.bottom - k.top + ti;
    i((P) => {
      var N;
      const A = P && P.text === g.text ? P.actions : a.current({
        target: g.layer,
        clientX: (m[0].left + m[0].right) / 2,
        clientY: (m[0].top + m[0].bottom) / 2,
        page: g.page
      }).filter((_) => _.inSelectionBar), x = ((N = c.current) == null ? void 0 : N.offsetWidth) || 220, M = Math.min(Math.max(S, x / 2 + 8), k.width - x / 2 - 8);
      return P && P.text === g.text && Math.abs(P.left - M) < 0.5 && Math.abs(P.top - T) < 0.5 ? P : { left: M, top: T, text: g.text, page: g.page, pane: g.pane, actions: A };
    });
  }, []), u = C(() => {
    o.current || (o.current = requestAnimationFrame(l));
  }, [l]);
  return D(() => {
    const d = t.current, f = d == null ? void 0 : d.parentElement, m = d == null ? void 0 : d.closest(`.${Ic}`);
    if (!d || !f) return;
    const w = () => {
      m && delete m.dataset.selectPane;
    }, b = (y) => {
      var E, T, I;
      const v = y.target;
      if (v && ((E = c.current) != null && E.contains(v))) return;
      n.current = !1, i(null);
      const S = (I = (T = v == null ? void 0 : v.closest) == null ? void 0 : T.call(v, `[${_e}][${Ne}]`)) == null ? void 0 : I.getAttribute(Ne);
      r.current = !!(S || ln(v)) && y.button === 0, m && S && y.button === 0 && (m.dataset.selectPane = S);
    }, p = (y) => {
      var E;
      w();
      const v = r.current;
      if (r.current = !1, y.button !== 0 || !v) return;
      const S = ((E = globalThis.getSelection) == null ? void 0 : E.call(globalThis)) ?? null;
      Ct(S) && (Kw(S), n.current = !0, u());
    }, k = (y) => {
      const v = Ct();
      !v || !y.clipboardData || (y.clipboardData.setData("text/plain", v.text), y.preventDefault());
    }, g = (y) => {
      y.key === "Escape" && n.current && (y.stopPropagation(), n.current = !1, i(null));
    };
    return f.addEventListener("pointerdown", b, !0), window.addEventListener("pointerup", p), window.addEventListener("pointercancel", w), document.addEventListener("selectionchange", u), document.addEventListener("copy", k), document.addEventListener("keydown", g), f.addEventListener("scroll", u, { capture: !0, passive: !0 }), window.addEventListener("resize", u), () => {
      w(), o.current && cancelAnimationFrame(o.current), f.removeEventListener("pointerdown", b, !0), window.removeEventListener("pointerup", p), window.removeEventListener("pointercancel", w), document.removeEventListener("selectionchange", u), document.removeEventListener("copy", k), document.removeEventListener("keydown", g), f.removeEventListener("scroll", u, { capture: !0 }), window.removeEventListener("resize", u);
    };
  }, [u]), /* @__PURE__ */ O(xe, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    s ? /* @__PURE__ */ h(
      Xw,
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
function Xw({ bar: e, onDone: t, ref: n }) {
  const [r, o] = L(!1);
  return D(() => {
    if (!r) return;
    const a = setTimeout(() => o(!1), 1200);
    return () => clearTimeout(a);
  }, [r]), /* @__PURE__ */ O(
    "div",
    {
      ref: n,
      className: "reader-selection-bar",
      role: "toolbar",
      "aria-label": "选中的字",
      style: { left: e.left, top: e.top },
      onPointerDown: (a) => a.preventDefault(),
      children: [
        /* @__PURE__ */ O(
          J,
          {
            className: "reader-selection-action",
            title: Ll ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              ka(e.text).then((a) => o(a));
            },
            children: [
              r ? /* @__PURE__ */ h($n, { ...Re, "aria-hidden": !0 }) : /* @__PURE__ */ h(Xo, { ...Re, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((a) => {
          const s = a.icon ?? Jo;
          return /* @__PURE__ */ O(
            J,
            {
              className: "reader-selection-action",
              title: a.disabled || (a.hint ? `${a.label}（${a.hint}）` : a.label),
              disabled: !!a.disabled,
              onClick: () => {
                t(), a.onSelect();
              },
              children: [
                /* @__PURE__ */ h(s, { ...Re, "aria-hidden": !0 }),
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
function sr(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function ri(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const a = e[o];
    if (a.rects.some((s) => t >= s.x - r && t <= s.x + s.w + r && n >= s.y - r && n <= s.y + s.h + r)) return a;
  }
  return null;
}
function Yw(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((a) => a.page === t && a.pane === n && a.text.trim() === o) ?? null;
}
const Jw = 4e3, Gw = 104;
function Cl(e, t) {
  const n = Ct();
  if (!n) return null;
  const r = Or().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, Jw), a = r.map((i) => Yw(t.highlights, i.page, i.pane, o));
  return { mark: () => {
    var c, l;
    const i = r.map(async (u, d) => {
      const f = u.pane;
      if (a[d]) return a[d];
      const m = u.rects[0], w = $r(e.regions, e.metadata, f, u.page, { x: m.x + Math.min(m.w, 0.01), y: m.y + m.h / 2 });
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
function Zw(e, t, n = null) {
  const r = Cl(e, t);
  if (!r) return [];
  const { done: o, mark: a } = r;
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: Rd,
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
function Qw({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const a = R(null), s = R(0), c = r !== null && (o.current !== r.serial || s.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return D(() => {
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
function ev({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
  const [o, a] = L(!1);
  return /* @__PURE__ */ O(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (s) => s.preventDefault(),
      children: [
        t ? /* @__PURE__ */ O(J, { className: "reader-selection-action", title: "给这段写批注", onClick: t, children: [
          /* @__PURE__ */ h(qn, { ...Re, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ O(J, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          ka(e.highlight.text).then((s) => {
            a(s), s && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ h(Xo, { ...Re, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ O(J, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ h(Rr, { ...Re, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function tv() {
  const e = Ge(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: a, point: s, annotate: i, remove: c } = Cr(), [l, u] = L(null), d = R(0), f = R(!1);
  f.current = !!l;
  const { shellEl: m, versionId: w } = e;
  D(() => {
    if (!m || !r) return;
    const T = m.closest(".reader-stage") ?? m, I = (x) => {
      var Y, X, ee, re;
      if (x.button !== 0 || ((X = (Y = globalThis.getSelection) == null ? void 0 : Y.call(globalThis)) == null ? void 0 : X.isCollapsed) === !1) return;
      const M = va(x), N = (re = (ee = M.target) == null ? void 0 : ee.closest) == null ? void 0 : re.call(ee, `[${_e}][${Ne}]`), _ = N ? mn(N) : null;
      if (!_) {
        ln(M.target) && u(null);
        return;
      }
      const F = sr(t.highlights, _.page, _.pane, w), B = ri(F, (M.clientX - _.left) / _.width, (M.clientY - _.top) / _.height);
      u(B ? { highlight: B, left: Math.max(Gw, x.clientX), top: Math.max(8, x.clientY - 42) } : null), B && s(`highlight:${B.id}`, "page");
    }, P = () => u(null), A = (x) => {
      x.key !== "Escape" || !f.current || (x.stopPropagation(), P());
    };
    return T.addEventListener("click", I), T.addEventListener("scroll", P, { capture: !0, passive: !0 }), document.addEventListener("keydown", A), () => {
      T.removeEventListener("click", I), T.removeEventListener("scroll", P, { capture: !0 }), document.removeEventListener("keydown", A);
    };
  }, [m, r, t.highlights, w, s]);
  const { highlights: b, add: p, remove: k } = t, { regions: g, metadata: y } = e, v = C(() => Zw({ regions: g, metadata: y, versionId: w }, { highlights: b, add: p }, o ? i : null), [g, y, w, b, p, o, i]), S = W(() => ({
    mark: async () => {
      const T = Cl({ regions: g, metadata: y, versionId: w }, { highlights: b, add: p });
      return T ? (await Promise.all(T.mark())).filter((P, A) => !!P && !T.sames[A]) : [];
    },
    at: (T, I, P, A) => ri(sr(b, T, I, w), P, A),
    erasable: ({ id: T }) => !T.startsWith("pending-") && !n.some(({ highlight: I, note: P }) => (I == null ? void 0 : I.id) === T && P),
    remove: ({ id: T }) => k(T),
    restore: ({ id: T, createdAt: I, ...P }) => p(P)
  }), [g, y, w, b, p, k, n]), E = W(() => r ? {
    menuItems: v,
    pageLayer: ({ page: T, pane: I, width: P, height: A, active: x }) => x && I !== "compare" ? /* @__PURE__ */ h(Qw, { highlights: sr(b, T, I, w), width: P, height: A, focus: a, shown: d }) : null,
    book: {
      marker: S,
      paint: (T, I) => sr(b, T, I, w).map(({ id: P, rects: A }) => ({
        kind: "highlight",
        id: P,
        rects: A,
        pointed: (a == null ? void 0 : a.from) === "list" && a.key === `highlight:${P}` ? a.serial : void 0
      }))
    }
  } : {}, [r, v, b, w, a, S]);
  return mt(E), /* @__PURE__ */ O(xe, { children: [
    l ? /* @__PURE__ */ h(
      ev,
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
const nv = { id: "highlights", title: "高亮", Component: tv }, rv = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', ir = 1.5;
function ov(e, t) {
  const n = We(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function av(e) {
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
function sv({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: c } = W(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((m, w) => (m.readingOrder ?? 0) - (w.readingOrder ?? 0));
    for (const m of d) {
      const w = ov(m, a);
      if (!w) continue;
      const b = Qe(m, o, "source");
      if (!b || b.box.page !== e) continue;
      const p = tt(b, t, n);
      !p || p.width < 2 || p.height < 2 || (!u && ((f = b.pageSize) != null && f.width) && (u = t / b.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: m.itemId,
          translatedText: w.content,
          status: "html",
          kind: w.kind,
          sourceText: m.source.text || "",
          typography: a === "source" && w.kind !== "display_formula" ? { font_family: rv } : void 0,
          rect: {
            left: p.left - ir,
            top: p.top - ir,
            width: p.width + ir * 2,
            height: p.height + ir * 2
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
      children: /* @__PURE__ */ h(da, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const iv = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], oi = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function cv() {
  var E;
  const e = Ge(), [t, n] = L(null), [r, o] = L(0), [a, s] = L(!1), i = W(() => av(e.regions), [e.regions]), c = Gf(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", m = ((E = l == null ? void 0 : l.source.background) == null ? void 0 : E.url) || "", [w, b] = L(null);
  D(() => {
    if (b(null), !m) return;
    const T = new AbortController();
    return Tc(m, T.signal).then((I) => {
      !T.signal.aborted && I && b(I);
    }).catch((I) => {
      T.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", I);
    }), () => T.abort();
  }, [m]);
  const p = !e.sourceOnly, { metadata: k, visibleMode: g, setWorkspace: y, translatedPane: v } = e, S = W(() => {
    const T = (I) => {
      n(I), o(Date.now()), I && g === "translated" && y("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: Id,
        pressed: !!t,
        popup: (I) => /* @__PURE__ */ O("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          iv.filter((P) => P.value !== "translated" || p).map((P) => /* @__PURE__ */ h(
            J,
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
          t === "translated" && d ? /* @__PURE__ */ O(xe, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ O("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              oi[d.reason] || oi.not_kept,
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
          t === "translated" && f ? /* @__PURE__ */ O(xe, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          v.canHtml ? /* @__PURE__ */ O(xe, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              J,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": v.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  v.setUsePdf(!v.usePdf), I();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          l ? /* @__PURE__ */ O(xe, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              J,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": a,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  s((P) => !P), t || T("translated"), I();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: I, width: P, height: A, pane: x, active: M }) => !M || x !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ h(
        ha,
        {
          source: l.source,
          page: I,
          width: P,
          height: A,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: w
        }
      ) : /* @__PURE__ */ h(
        sv,
        {
          page: I,
          width: P,
          height: A,
          regions: i.get(I) ?? [],
          metadata: k,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, k, p, g, y, l, a, d, f, u, w, v]);
  return mt(S), null;
}
const lv = { id: "html-page", title: "HTML 页", Component: cv };
function $l(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function Lo(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = $l(e, t), r.fillRect(0, 0, 1, 1);
  const [o, a, s] = r.getImageData(0, 0, 1, 1).data;
  return [o, a, s];
}
const Dr = ["danger", "accent", "ok"], Ol = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function Fr(e) {
  return e != null && e.tool ? e.tool === "pen" ? Dr.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function Dl(e, t) {
  !t || t === Fr(e) ? e.setTool(null) : Dr.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const Fl = (e, t) => Dr.includes(e) ? Lo(`var(--${e})`, t) : [0, 0, 0];
function uv({ tool: e, picture: t }) {
  const n = R(null);
  return D(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", Fl(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ h("canvas", { ref: n, "aria-hidden": !0 });
}
function Sa({ ink: e, titles: t, onPick: n }) {
  const r = Fr(e);
  return /* @__PURE__ */ h(xe, { children: Ol.map(({ key: o, picture: a, label: s }) => /* @__PURE__ */ h(
    J,
    {
      className: "reader-ink-pen",
      "aria-label": s,
      title: (t == null ? void 0 : t[o]) ?? s,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        Dl(e, o), n == null || n();
      },
      children: /* @__PURE__ */ h(uv, { tool: o, picture: a })
    },
    o
  )) });
}
function dv(e) {
  const t = Fr(e), [n, r] = L(null);
  return D(() => {
    var s;
    const o = (s = Ol.find(({ key: i }) => i === t)) == null ? void 0 : s.picture;
    if (!t || !o) return;
    let a = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, Fl(t, document.body))).then((i) => {
      a || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function fv(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function hv({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ O(xe, { children: [
    /* @__PURE__ */ h(Sa, { ink: e, onPick: r }),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(J, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(Go, { ...ve, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ h(
      J,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ h(Rr, { ...ve, "aria-hidden": !0 })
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
function mv({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(hv, { ink: e, page: t, onPick: n }) });
}
function pv(e) {
  const t = R(e);
  t.current = e, D(() => {
    const n = (r) => {
      if (fv(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const gv = "danger", Co = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function Bl(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const ai = 0.015, $o = "retainpdf.reader.ink.v1:";
function si(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem($o + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function yv(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem($o + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem($o + e);
    } catch {
    }
}
function zl(e, t, n, r, o, a) {
  const s = ai * ai;
  return e.filter((i) => Ta(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * a) ** 2 <= s)).map((i) => i.id);
}
function Ta(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function Hl(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function bv(e) {
  const [t, n] = L(null), [r, o] = L(gv), [a, s] = L(() => si(e)), i = R(a), c = R([]);
  D(() => {
    const p = si(e);
    i.current = p, s(p), c.current = [];
  }, [e]);
  const l = C((p) => {
    i.current = p, s(p), yv(e, p);
  }, [e]), u = C((p) => {
    const k = i.current, g = p(k);
    g !== k && (c.current = [...c.current.slice(-49), k], l(g));
  }, [l]), d = C((p) => {
    if (p.points.length < 1) return "";
    const k = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((g) => [...g, { ...p, id: k }]), k;
  }, [u]), f = C((p) => {
    u((k) => [...k, ...p.filter((g) => !k.some(({ id: y }) => y === g.id))]);
  }, [u]), m = C((p) => {
    p.length && u((k) => k.filter((g) => !p.includes(g.id)));
  }, [u]), w = C((p) => {
    u((k) => k.some((g) => g.page === p) ? k.filter((g) => g.page !== p) : k);
  }, [u]), b = C(() => {
    const p = c.current.pop();
    p && l(p);
  }, [l]);
  return W(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, restore: f, erase: m, undo: b, clearPage: w }),
    [t, r, a, d, f, m, b, w]
  );
}
const wv = "reader-ink-layer";
function vv(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function ii({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: vv(e.points, t, n),
      style: { stroke: Bl(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function kv({ page: e, pane: t, width: n, height: r, ink: o, cursor: a }) {
  const [s, i] = L(null), c = R(!1), l = o.strokes.filter((k) => Ta(k, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (k) => {
    const g = k.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (k.clientX - g.left) / Math.max(1, g.width))),
      Math.min(1, Math.max(0, (k.clientY - g.top) / Math.max(1, g.height)))
    ];
  }, m = (k, g) => o.erase(zl(o.strokes, e, t, k, g, r / Math.max(1, n))), w = (k) => {
    if (!o.tool || k.button !== 0) return;
    k.preventDefault(), k.stopPropagation(), k.currentTarget.setPointerCapture(k.pointerId), c.current = !0;
    const [g, y] = f(k);
    o.tool === "eraser" ? m(g, y) : i([[g, y]]);
  }, b = (k) => {
    if (!c.current || !o.tool) return;
    k.stopPropagation();
    const [g, y] = f(k);
    o.tool === "eraser" ? m(g, y) : i((v) => v ? Hl(v, g, y) : [[g, y]]);
  }, p = (k) => {
    c.current && (c.current = !1, k.stopPropagation(), s && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: Co[o.tool], points: s }), i(null));
  };
  return /* @__PURE__ */ O(
    "svg",
    {
      className: wv,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && a ? { cursor: a } : void 0,
      onPointerDown: w,
      onPointerMove: b,
      onPointerUp: p,
      onPointerCancel: p,
      children: [
        l.map((k) => /* @__PURE__ */ h(ii, { stroke: k, width: n, height: r }, k.id)),
        s && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(ii, { stroke: { tool: o.tool, color: d, width: Co[o.tool], points: s }, width: n, height: r }) : null
      ]
    }
  );
}
const Sv = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function Tv(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: rs,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ O("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h(rs, { ...ve }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: Bl(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen")
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ h(mv, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: a, active: s }) => s ? /* @__PURE__ */ h(kv, { page: n, pane: r, width: o, height: a, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => Ta(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: Sv
  };
}
function Ev() {
  const e = Ge(), t = bv(e.resetKey);
  pv(t);
  const n = dv(t), r = W(() => Tv(t, n), [t, n]);
  return mt(r), null;
}
const xv = { id: "ink", title: "画笔", Component: Ev }, Mv = fn(() => import("./ReaderMarkdownPanel-B52mMJcr.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), Ul = { id: "markdown", label: "Markdown", short: "MD", Icon: Ad, needsJob: !0 };
function Pv() {
  const e = Ge(), t = e.activePanel === Ul.id;
  if (!wa(t)) return null;
  const r = /* @__PURE__ */ h(jn, { fallback: null, children: /* @__PURE__ */ h(Mv, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? Kn(r, e.panelHost) : r;
}
const Rv = {
  id: "markdown",
  title: "Markdown",
  Component: Pv,
  panels: [Ul]
}, Iv = /* @__PURE__ */ new Set(["metadata", "table_of_contents", "reference_entry", "page_number", "header", "footer", "page_header", "page_footer", "aside_text", "formula_number"]), Av = /* @__PURE__ */ new Set(["title", "heading", "doc_title", "paragraph_title"]), jl = (e) => `${e.subType || ""}`.toLowerCase();
function Wl(e, t) {
  const n = `${e.source.text || e.markdown || ""}`.trim(), r = t === "translated" && `${e.translatedBlockText || e.translated.text || ""}`.trim() || n;
  return We(e) === "formula" && r ? `$$${ac(r)}$$` : r;
}
function Nv(e, t) {
  return e.flatMap((n) => {
    const r = jl(n);
    if (Iv.has(r) || We(n) === "figure" && !n.source.text.trim()) return [];
    const o = Wl(n, t);
    return o ? [{ ref: n.itemId, page: (t === "translated" ? n.translated : n.source).page, text: o, ...Av.has(r) || n.headingLevel ? { heading: !0 } : {} }] : [];
  });
}
function Px(e) {
  return e.map((t) => ({ ref: t.itemId, page: t.source.page, sub: jl(t) || (t.headingLevel ? "heading" : t.regionType), text: Wl(t, "source") }));
}
function ql(e, t, n) {
  const r = Qe(e, t, n), o = r ? tt(r, 1, 1) : null;
  return r && o ? { page: r.box.page, rect: { x: o.left, y: o.top, w: o.width, h: o.height } } : null;
}
function _v(e, t, n) {
  return e.flatMap((r) => n.some(({ page: a, pane: s, rects: i }) => {
    if (s !== "source" && s !== "translated") return !1;
    const c = ql(r, t, s);
    return (c == null ? void 0 : c.page) === a && i.some((l) => {
      const u = l.y + l.h / 2;
      return u > c.rect.y && u < c.rect.y + c.rect.h && l.x < c.rect.x + c.rect.w && l.x + l.w > c.rect.x;
    });
  }) ? [r.itemId] : []);
}
function Ea(e, { regions: t, metadata: n, visibleMode: r }) {
  const o = e.pane ?? "source", a = r === "compare" ? o : r, s = ql(t.find((i) => i.itemId === e.ref), n, a);
  return { ref: e.ref, pane: a, page: (s == null ? void 0 : s.page) ?? e.page, box: (s == null ? void 0 : s.rect) ?? null, quote: a === o ? e.quote : "" };
}
function Lv(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const o of e) {
    const a = t(o.id);
    if (a === null || !o.sources.length) continue;
    const s = Ea(o.sources[0], n);
    if (!s.box) continue;
    const i = `${s.pane}:${s.ref}`, c = r.get(i) ?? { key: i, page: s.page, pane: s.pane, box: s.box, ids: [], left: 0 };
    a ? c.ids.push(o.id) : c.ids.splice(c.left, 0, o.id), c.left += a ? 0 : 1, r.set(i, c);
  }
  return [...r.values()];
}
function Rx(e, t, n) {
  const r = e.length ? la(e).flatMap((o) => o.page ? [{ title: o.title, page: o.page, level: o.level }] : []) : t.flatMap((o) => o.headingLevel ? [{ title: o.source.text.replace(/\s+/g, " ").trim(), page: o.source.page, level: o.headingLevel }] : []);
  return r.flatMap((o, a) => {
    if (o.page > n) return [];
    const s = r.slice(a + 1).find((i) => i.level <= o.level);
    return !s || s.page >= n ? [{ title: o.title, from: o.page, to: (s == null ? void 0 : s.page) ?? Number.MAX_SAFE_INTEGER, level: o.level }] : [];
  }).sort((o, a) => a.level - o.level || a.from - o.from).map(({ title: o, from: a, to: s }) => ({ title: o, from: a, to: s }));
}
function Cv({ marks: e, dots: t, width: n, height: r, onOpen: o }) {
  return !e.length && !t.length ? null : /* @__PURE__ */ O(xe, { children: [
    e.length ? /* @__PURE__ */ h("div", { className: "reader-highlight-layer", style: { width: n, height: r }, "aria-hidden": "true", children: e.flatMap(({ rects: a }) => a).map((a, s) => /* @__PURE__ */ h("div", { className: "reader-highlight", style: { left: a.x * n, top: a.y * r, width: a.w * n, height: a.h * r } }, s)) }) : null,
    t.map((a) => {
      const s = `这里做过 ${a.ids.length} 题${a.left ? `，${a.left} 题还不会` : "，都会了"}`;
      return /* @__PURE__ */ h(
        J,
        {
          className: "reader-quiz-dot",
          "data-known": a.left ? void 0 : "true",
          style: { left: Math.max(2, a.box.x * n - 24), top: a.box.y * r },
          "aria-label": s,
          title: s,
          onPointerDown: (i) => i.stopPropagation(),
          onClick: (i) => {
            i.stopPropagation(), o(a);
          },
          children: a.left || /* @__PURE__ */ h($n, { ...Wn, "aria-hidden": !0 })
        },
        a.key
      );
    })
  ] });
}
const cr = { questions: [], attempts: [] }, eo = (e) => (e instanceof Error ? e.message : String(e)) || "浏览器没存成";
function Kt(e, t) {
  const n = (r, o = []) => {
    if (!o.length) return r;
    const a = new Set(o.map(({ id: s }) => s));
    return [...r.filter(({ id: s }) => !a.has(s)), ...o];
  };
  return { questions: n(e.questions, t.questions), attempts: n(e.attempts, t.attempts) };
}
function $v(e, t, n) {
  const [r, o] = L(cr), [a, s] = L("loading"), [i, c] = L(""), l = R(cr), u = R(null), d = R(t);
  d.current = t;
  const f = C(async () => {
    if (!(!e || !t)) {
      s("loading");
      try {
        const S = await e.load(t);
        if (d.current !== t) return;
        o((E) => Kt(S, E)), s("ready"), c("");
      } catch (S) {
        if (d.current !== t) return;
        s("failed"), c(`以前的题没读出来：${eo(S)}`);
      }
    }
  }, [e, t]);
  D(() => {
    o(cr), c(""), f();
  }, [f]);
  const m = C(() => {
    if (!e || u.current) return;
    const S = l.current;
    !S.questions.length && !S.attempts.length || (l.current = cr, u.current = e.save(S).then(() => {
      u.current = null, !l.current.questions.length && !l.current.attempts.length && c(""), m();
    }, (E) => {
      u.current = null, l.current = Kt(S, l.current), c(`没存下来：${eo(E)}`);
    }));
  }, [e]), w = C((S) => {
    o((E) => Kt(E, S)), l.current = Kt(l.current, S), m();
  }, [m]), b = R(r);
  b.current = r;
  const p = C((S) => {
    const E = new Set(S), T = (A) => ({ questions: A.questions.filter(({ id: x }) => !E.has(x)), attempts: A.attempts.filter(({ questionId: x }) => !E.has(x)) }), I = { questions: b.current.questions.filter(({ id: A }) => E.has(A)), attempts: b.current.attempts.filter(({ questionId: A }) => E.has(A)) };
    if (!e || !I.questions.length) return;
    const P = t;
    l.current = T(l.current), o(T), (async () => {
      try {
        await u.current;
        for (const A of S) await e.remove(A);
      } catch (A) {
        if (d.current !== P) return;
        o((x) => Kt(x, I)), c(`没删成：${eo(A)}`);
        return;
      }
      d.current === P && n(S.length > 1 ? ` ${S.length} 道题` : "这道题", async () => {
        await e.save(I), d.current === P && o((A) => Kt(I, A));
      });
    })();
  }, [e, t, n]), k = C(() => {
    a === "failed" && f(), m();
  }, [a, f, m]), g = C((S) => w({ questions: [...S] }), [w]), y = C((S) => w({ attempts: [S] }), [w]), v = W(() => Gd(r.attempts), [r.attempts]);
  return W(() => ({ ...r, status: a, records: v, problem: i, retry: k, add: g, record: y, remove: p }), [r, a, v, i, k, g, y, p]);
}
const ci = 12, Ov = (e, t, n) => Math.max(t, Math.min(e, n));
function Ix({ room: e, page: t, source: n, width: r, height: o }) {
  const a = { left: Math.max(e.left, e.right - r), top: Math.max(e.top, e.bottom - o) };
  if (!t) return a;
  const s = Ov(n ? (n.top + n.bottom) / 2 - o / 2 : t.top, e.top, a.top), i = t.right + ci;
  if (i + r <= e.right) return { left: i, top: s };
  const c = t.left - ci - r;
  return c >= e.left ? { left: c, top: s } : a;
}
function Dv({ room: e, source: t, card: n }) {
  const o = !n || n.left >= t.right || n.right <= t.left ? e.bottom : Math.max(e.top, Math.min(e.bottom, n.top - 8));
  if (t.top >= e.top && t.bottom <= o) return 0;
  const a = Math.max(0, o - e.top - (t.bottom - t.top));
  return t.top - (e.top + Math.min(a / 2, 120));
}
const Fv = /[\p{L}\p{N}]/u;
function Kl(e) {
  const t = [];
  let n = 0;
  for (const r of e) {
    const o = n + r.length;
    for (const a of r.normalize("NFKC").toLowerCase()) Fv.test(a) && t.push({ char: a, start: n, end: o });
    n = o;
  }
  return t;
}
function Bv(e) {
  const t = { text: "", at: [] }, n = e.ownerDocument.createTreeWalker(
    e,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  for (let r = n.nextNode(); r; r = n.nextNode())
    for (const { char: o, start: a, end: s } of Kl(r.data)) {
      for (let i = 0; i < o.length; i += 1) t.at.push({ node: r, start: a, end: s });
      t.text += o;
    }
  return t;
}
function zv(e) {
  return e.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/).map((t) => Kl(t).map(({ char: n }) => n).join("")).filter(Boolean);
}
const lr = 12;
function to(e, t, n) {
  const r = e.indexOf(t, n);
  if (r >= 0) return [r, r + t.length];
  if (t.length < lr * 2) return null;
  const o = e.indexOf(t.slice(0, lr), n);
  if (o < 0) return null;
  const a = e.indexOf(t.slice(-lr), o);
  return a >= 0 && a - o < t.length * 1.5 ? [o, a + lr] : null;
}
function Hv(e, t, n = () => !0) {
  const r = zv(t);
  if (r.join("").length < 4) return null;
  const { text: o, at: a } = Bv(e), [s, ...i] = r;
  for (let c = 0, l = to(o, s, c); l; c = l[0] + 1, l = to(o, s, c)) {
    let u = l[1];
    for (const f of i) {
      const m = to(o, f, u);
      m && m[0] - u < 160 && (u = m[1]);
    }
    const d = e.ownerDocument.createRange();
    if (d.setStart(a[l[0]].node, a[l[0]].start), d.setEnd(a[u - 1].node, a[u - 1].end), n(d)) return d;
  }
  return null;
}
const li = 30, Uv = 120, Vl = (e) => {
  var t;
  return ((t = e.shellEl) == null ? void 0 : t.closest(".reader-stage")) ?? e.shellEl;
};
function jv(e) {
  var r;
  const t = e.getBoundingClientRect(), n = (r = e.querySelector(".reader-side-rail")) == null ? void 0 : r.getBoundingClientRect();
  return { left: t.left + 12, top: t.top + 60, right: n != null && n.width ? n.left - 12 : t.right - 12, bottom: t.bottom - 60 };
}
function Xl(e, t) {
  var r;
  const n = Vl(e);
  return n != null && n.querySelector(":scope > .reader-book") ? n.querySelector(`.reader-book ${cn(t.page)}`) : ((r = e.shellEl) == null ? void 0 : r.querySelector(cn(t.page, t.pane))) ?? null;
}
const ui = (e, t, n) => {
  const r = { left: t.left + n.x * t.width, top: t.top + n.y * t.height, right: t.left + (n.x + n.w) * t.width, bottom: t.top + (n.y + n.h) * t.height }, o = ln(e);
  return o ? o.project(r) : r;
};
function di(e, t, n = []) {
  const r = t && Xl(e, t), o = r && mn(r), a = o && ui(r, o, { x: 0, y: 0, w: 1, h: 1 });
  if (!a) return null;
  const s = (n.length ? n : t.box ? [t.box] : []).flatMap((i) => ui(r, o, i) ?? []);
  return {
    page: a,
    source: s.length ? { left: Math.min(...s.map((i) => i.left)), top: Math.min(...s.map((i) => i.top)), right: Math.max(...s.map((i) => i.right)), bottom: Math.max(...s.map((i) => i.bottom)) } : null
  };
}
function Wv(e, t) {
  const n = [".reader-layout-page", ".reader-html-page", ".textLayer"].map((i) => e.querySelector(i)).find((i) => {
    var c;
    return (c = i == null ? void 0 : i.textContent) == null ? void 0 : c.trim();
  }), r = n && mn(e);
  if (!r) return null;
  const o = (i) => {
    var c;
    return ((c = Nl(Al(i), [r])[0]) == null ? void 0 : c.rects) ?? [];
  }, a = t.box, s = Hv(n, t.quote, (i) => {
    const c = o(i)[0];
    return !a || !!(c && c.y + c.h > a.y - 0.01 && c.y < a.y + a.h + 0.01);
  });
  return s ? o(s) : [];
}
function qv(e) {
  const t = R(e);
  t.current = e;
  const [n, r] = L([]), o = R(0), a = C(() => {
    o.current += 1, r((i) => i.length ? [] : i);
  }, []), s = C(async (i, c) => {
    o.current += 1;
    const l = o.current, u = i.sources.map((w) => Ea(w, t.current)), [d] = u;
    if (!d) return;
    di(t.current, d) || t.current.goToPage(d.page, d.pane, "复习");
    const f = (w) => {
      var y, v, S;
      const { shellEl: b } = t.current, p = Vl(t.current), k = (y = di(t.current, d, w)) == null ? void 0 : y.source;
      if (!b || !p || !k || p.querySelector(":scope > .reader-book")) return;
      const g = Dv({ room: jv(p), source: k, card: ((v = c()) == null ? void 0 : v.getBoundingClientRect()) ?? null });
      g && ((S = b.scrollTo) == null || S.call(b, { top: b.scrollTop + g, behavior: "smooth" }));
    }, m = u.map(() => null);
    for (let w = 0; w <= li; w += 1) {
      const b = w === li;
      if (u.forEach((p, k) => {
        if (m[k]) return;
        const g = Xl(t.current, p), y = p.quote && g ? Wv(g, p) : p.quote ? null : [];
        if (y === null && !b) return;
        const v = y != null && y.length ? y : p.box ? [p.box] : [], S = g != null && g.closest(".reader-book") ? g.getAttribute(Ne) : p.pane;
        m[k] = { page: p.page, pane: S, rects: v }, k === 0 && requestAnimationFrame(() => {
          o.current === l && f(v);
        });
      }), r(m.filter((p) => !!(p != null && p.rects.length))), m.every(Boolean) || (w === 0 && f([]), await new Promise((p) => setTimeout(p, Uv)), o.current !== l)) return;
    }
  }, []);
  return D(() => () => {
    o.current += 1;
  }, []), W(() => ({ marks: n, show: s, clear: a }), [n, s, a]);
}
const Kv = fn(() => import("./QuizCard-BFZyhXGz.js")), Vv = fn(() => import("./QuizReview-DR_nY_U0.js")), Xv = "(max-width: 899px)";
function Yv() {
  try {
    const e = Je();
    return { ask: e.ask ?? null, learning: e.learning === void 0 ? Qd() : e.learning };
  } catch {
    return { ask: null, learning: null };
  }
}
function Jv() {
  const e = Ge(), { documentId: t, resetKey: n, regions: r, metadata: o, visibleMode: a, closePanel: s } = e, { offerUndo: i, top: c } = Cr(), l = W(Yv, []), u = $v(l.learning, t, i), d = qv(e), [f, m] = L(null), w = R(0);
  D(() => m(null), [n]);
  const b = C((M) => {
    w.current += 1, m({ ...M, serial: w.current });
  }, []), p = C(() => m(null), []), k = C((M) => {
    const N = Ct(), _ = N ? Or() : [], F = M.target.closest(`[${_e}]`), B = F && mn(F), Y = (N == null ? void 0 : N.pane) ?? ((B == null ? void 0 : B.pane) === "translated" ? "translated" : "source");
    let X = N ? _v(r, o, _) : [];
    if (!X.length && B) {
      const ee = $r(r, o, Y, B.page, { x: (M.clientX - B.left) / B.width, y: (M.clientY - B.top) / B.height });
      X = ee ? [ee.itemId] : [];
    }
    return Zd(Nv(r, Y), X, { pane: Y, selection: N == null ? void 0 : N.text });
  }, [r, o]), { questions: g, records: y, status: v } = u, S = !!l.learning, E = C((M) => {
    if (!S || !M.target.closest(`[${_e}]`)) return [];
    const N = r.length ? k(M) : null, _ = new Set(N == null ? void 0 : N.focus), F = g.filter((X) => X.focus.some((ee) => _.has(ee))), B = [...F.filter(({ id: X }) => {
      var ee;
      return ((ee = y.get(X)) == null ? void 0 : ee.last) !== "right";
    }), ...F.filter(({ id: X }) => {
      var ee;
      return ((ee = y.get(X)) == null ? void 0 : ee.last) === "right";
    })].map(({ id: X }) => X), Y = t ? r.length ? N ? v === "loading" ? "题库还没读好，等一下" : !B.length && !l.ask ? "这里没有接上 AI，出不了题" : "" : "这里没有认出来的字，出不了题" : "这本书没有识别出段落，出不了题" : "这本书不在书库里，题没有地方存";
    return [{
      key: "quiz",
      label: "考考我",
      inSelectionBar: "考考我",
      icon: Nd,
      disabled: Y || void 0,
      onSelect: () => {
        var ee, re;
        if (!N) return;
        const X = N.blocks.find((ue) => ue.ref === N.focus[0]);
        (re = (ee = globalThis.getSelection) == null ? void 0 : ee.call(globalThis)) == null || re.removeAllRanges(), b({ kind: "ask", ids: B, material: N, spot: X ? Ea({ ref: X.ref, page: X.page, quote: "", pane: N.pane }, { regions: r, metadata: o, visibleMode: a }) : null });
      }
    }];
  }, [S, t, r, o, a, k, g, y, v, l, b]), T = W(() => Lv(g, (M) => {
    const N = y.get(M);
    return N ? N.last === "right" : null;
  }, { regions: r, metadata: o, visibleMode: a }), [g, y, r, o, a]), I = C((M) => b({ kind: "review", ids: M.ids, material: null, spot: null }), [b]), { marks: P } = d, A = W(() => ({
    menuItems: E,
    ...P.length || T.length ? {
      pageLayer: ({ page: M, pane: N, width: _, height: F, active: B }) => {
        const Y = (X) => X.filter((ee) => ee.page === M && ee.pane === N);
        return B ? /* @__PURE__ */ h(Cv, { marks: Y(P), dots: Y(T), width: _, height: F, onOpen: I }) : null;
      }
    } : {},
    ...P.length ? {
      book: { paint: (M, N) => P.filter((_) => _.page === M && _.pane === N).map(({ rects: _ }, F) => ({ kind: "highlight", id: `quiz-${F}`, rects: _ })) }
    } : {}
  }), [E, P, T, I]);
  mt(A);
  const x = C((M) => {
    var N;
    (N = globalThis.matchMedia) != null && N.call(globalThis, Xv).matches && s(), b({ kind: "review", ids: M, material: null, spot: null });
  }, [b, s]);
  return /* @__PURE__ */ O(jn, { fallback: null, children: [
    f ? /* @__PURE__ */ h(Kv, { session: f, book: u, port: l.ask, source: d, onClose: p }, f.serial) : null,
    c.host && S && t ? Kn(/* @__PURE__ */ h(Vv, { book: u, onStart: x, onTaken: c.setTaken }), c.host) : null
  ] });
}
const Gv = { id: "quiz", title: "考考我", Component: Jv };
function Zv() {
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
const fi = { figure: "图", table: "表", formula: "公式", text: "文字" }, xt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function xa(e, t, n) {
  const r = Qe(e, t, n), o = r ? tt(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = tl({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function Qv(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = Qe(u, t, n), f = d ? tt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = tl({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function e0(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function t0(e, t) {
  const n = (o) => {
    const a = We(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function n0({
  itemId: e,
  regions: t,
  metadata: n,
  documents: r,
  panes: o,
  translatedLayout: a = null,
  onNavigate: s,
  onClose: i
}) {
  var A;
  const c = t.find((x) => x.itemId === e) ?? null, l = W(() => c ? t0(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = L(xt.indexOf(1)), m = xt[d], w = R(null), [b, p] = L(0);
  Ce(() => {
    const x = w.current;
    if (!x) return;
    const M = () => p(x.clientWidth);
    M();
    const N = typeof ResizeObserver == "function" ? new ResizeObserver(M) : null;
    return N == null || N.observe(x), () => N == null ? void 0 : N.disconnect();
  }, []);
  const k = C((x) => {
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
        M.preventDefault(), f((N) => Math.min(xt.length - 1, N + 1));
      else if (M.key === "-" || M.key === "_")
        M.preventDefault(), f((N) => Math.max(0, N - 1));
      else if (M.key === "0")
        M.preventDefault(), f(xt.indexOf(1));
      else
        return;
      M.stopPropagation();
    };
    return window.addEventListener("keydown", x, !0), () => window.removeEventListener("keydown", x, !0);
  }, [i, k]), D(() => {
    const x = w.current;
    if (!x) return;
    const M = (N) => {
      !N.ctrlKey && !N.metaKey || (N.preventDefault(), f((_) => Math.max(0, Math.min(xt.length - 1, _ + (N.deltaY < 0 ? 1 : -1)))));
    };
    return x.addEventListener("wheel", M, { passive: !1 }), () => x.removeEventListener("wheel", M);
  }, []);
  const g = R(null);
  if (!c) return null;
  const y = We(c), v = o.map((x) => ({
    pane: x,
    pdf: (x === "translated" && a ? r.source : r[x]) ?? null,
    where: xa(c, n, x)
  })).filter((x) => !!(x.pdf && x.where)), S = 16, E = typeof window > "u" ? 800 : window.innerHeight, T = Math.min(880, E * 0.9) - 56 - 32 - (v.length > 1 ? 26 : 0), I = v.length ? e0(Math.max(120, (b - S * (v.length - 1) - 32) / v.length), T, v.map((x) => x.where.aspect)) : 0, P = ((A = v[0]) == null ? void 0 : A.where.page) ?? c.source.page;
  return /* @__PURE__ */ O("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${fi[y] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ O("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ O("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ O("span", { className: "reader-zoom-title", children: [
          fi[y] ?? "这一块",
          " · 第 ",
          P,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ O("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h(Lt, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => k(-1), children: /* @__PURE__ */ h(Zo, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Lt, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => k(1), children: /* @__PURE__ */ h(dc, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Lt, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((x) => Math.max(0, x - 1)), children: /* @__PURE__ */ h(fc, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ O(J, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(xt.indexOf(1)), children: [
            Math.round(m * 100),
            "%"
          ] }),
          /* @__PURE__ */ h(Lt, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === xt.length - 1, onClick: () => f((x) => Math.min(xt.length - 1, x + 1)), children: /* @__PURE__ */ h(hc, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Lt, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(ht, { ...ve, "aria-hidden": !0 }) })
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
            const M = w.current, N = g.current;
            !M || !N || (M.scrollLeft = N.left - (x.clientX - N.x), M.scrollTop = N.top - (x.clientY - N.y));
          },
          onPointerUp: () => {
            g.current = null;
          },
          children: v.length && b ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: S }, children: v.map(({ pane: x, pdf: M, where: N }) => /* @__PURE__ */ O("figure", { className: "reader-zoom-column", children: [
            v.length > 1 ? /* @__PURE__ */ h("figcaption", { children: x === "source" ? "原文" : "译文" }) : null,
            x === "translated" && a ? /* @__PURE__ */ h(Yl, { layout: a, pdf: M, where: N, cssWidth: I * m }) : /* @__PURE__ */ h(
              Xn,
              {
                className: "reader-zoom-canvas",
                pdf: M,
                page: N.page,
                region: N.fraction,
                cssWidth: I * m,
                label: `${x === "source" ? "原文" : "译文"}第 ${N.page} 页`
              }
            )
          ] }, x)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: b ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Yl({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ O("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(Xn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ h(
          ha,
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
const r0 = 4e3;
function o0(e, t, n, r, o) {
  let a = null, s = 1 / 0;
  for (const i of e) {
    if (!Mr(i)) continue;
    const c = Qe(i, t, n), l = (c == null ? void 0 : c.box.page) === r ? tt(c, 1, 1) : null;
    !l || o.x < l.left || o.x > l.left + l.width || o.y < l.top || o.y > l.top + l.height || l.width * l.height < s && (a = i, s = l.width * l.height);
  }
  return a;
}
function a0(e, { target: t, clientX: n, clientY: r, page: o }) {
  const a = t.closest(`[${_e}]`);
  if (!a || o < 1) return null;
  const s = a.getAttribute(Ne) === "translated" ? "translated" : "source", i = e.regions.find((u) => u.itemId === e.hoveredItemId());
  if (i && Mr(i)) return { region: i, pane: s };
  const c = a.getBoundingClientRect();
  if (c.width <= 0 || c.height <= 0) return null;
  const l = o0(e.regions, e.metadata, s, o, { x: (n - c.left) / c.width, y: (r - c.top) / c.height });
  return l ? { region: l, pane: s } : null;
}
async function s0(e, t, n) {
  const r = n === "translated" ? e.pdfDocuments.translated ?? await e.translatedPane.loadPdf().catch(() => null) : null, o = r ? "translated" : "source", a = xa(t, e.metadata, o);
  if (!a) throw new Error("这一块在书页上的位置认不出来");
  return ba({ source: e.pdfDocuments.source, translated: r }, { page: a.page, pane: o, region: a.fraction });
}
function i0(e, t, { put: n, teachBlocked: r }) {
  var f, m;
  const o = { key: "whiteboard", label: "放上白板", icon: mc }, a = Ct();
  if (a) {
    const w = a.text.slice(0, r0), b = (f = Or()[0]) == null ? void 0 : f.rects[0], p = b ? $r(e.regions, e.metadata, a.pane, a.page, { x: b.x + Math.min(b.w, 0.01), y: b.y + b.h / 2 }) : null, k = { page: a.page, pane: a.pane, ...p ? { itemId: p.itemId } : {} }, g = (y) => {
      var v, S;
      (S = (v = globalThis.getSelection) == null ? void 0 : v.call(globalThis)) == null || S.removeAllRanges(), n(y);
    };
    return [
      { ...o, inSelectionBar: "白板", onSelect: () => g({ kind: "quote", text: w, source: k }) },
      { key: "whiteboard-teach", label: "在白板上讲", ...r ? { disabled: r } : {}, onSelect: () => g({ kind: "teach", text: w, source: k }) }
    ];
  }
  const s = a0(e, t);
  if (!s) return [{ ...o, disabled: "选一段字，或对着公式、图、表点右键，就能放上去", onSelect: () => {
  } }];
  const { region: i, pane: c } = s, l = { page: ((m = xa(i, e.metadata, c)) == null ? void 0 : m.page) ?? t.page, pane: c, itemId: i.itemId }, u = () => s0(e, i, c), d = We(i) === "formula" ? ac(fd(i, "source")) : "";
  return [{ ...o, onSelect: () => n(d ? { kind: "formula", tex: d, source: l, picture: u } : { kind: "picture", source: l, picture: u }) }];
}
const c0 = () => {
  var e;
  return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(max-width: 899px)").matches) ?? !1;
}, l0 = fn(() => import("./ReaderWhiteboardPanel-ZWltnFQO.js").then((e) => ({ default: e.ReaderWhiteboardPanel }))), Oo = { id: "whiteboard", label: "白板", short: "白板", Icon: mc, needsJob: !1 };
function u0() {
  const e = Ge(), t = e.activePanel === Oo.id, n = wa(t), { resetKey: r, regions: o, metadata: a, hoveredItemId: s, pdfDocuments: i, translatedPane: c, openPanel: l } = e, u = W(() => Zv(), [r]), d = W(() => {
    try {
      return Je().ask ?? null;
    } catch {
      return null;
    }
  }, []), f = C((T) => {
    u.put(T), l(Oo.id);
  }, [u, l]), [m, w] = L(!1), b = C(() => w(!1), []);
  D(() => {
    t || w(!1);
  }, [t]);
  const p = ({ page: T, pane: I, region: P, canvas: A }) => {
    w(!1), f({ kind: "picture", source: { page: T, pane: I }, picture: () => ba({ ...i, loadTranslated: c.loadPdf }, { page: T, pane: I, region: P, canvas: A }) });
  }, k = W(() => ({
    onCrop: () => w(!0),
    ...t && c0() ? { why: "屏幕窄，白板盖住了书页；在书上对着图点右键也能放" } : {}
  }), [t]), [g, y] = L(""), v = C((T) => i0({ regions: o, metadata: a, hoveredItemId: s, pdfDocuments: i, translatedPane: c }, T, {
    put: f,
    teachBlocked: d ? "" : "还没接上 AI"
  }), [o, a, s, i, c, f, d]), S = W(() => ({ menuItems: v, takesPointer: m }), [v, m]);
  if (mt(S), !n) return null;
  const E = /* @__PURE__ */ h(jn, { fallback: null, children: /* @__PURE__ */ h(l0, { open: t, onClose: e.closePanel, inbox: u, askPort: d, crop: k, onUnsaved: y }) });
  return /* @__PURE__ */ O(xe, { children: [
    e.panelHost ? Kn(E, e.panelHost) : E,
    m ? /* @__PURE__ */ h(xl, { then: "放上白板", onDone: p, onCancel: b }) : null,
    g && !t ? /* @__PURE__ */ O("div", { className: "reader-highlight-error", role: "status", children: [
      "白板没存上：",
      g,
      "。再打开白板会接着存"
    ] }) : null
  ] });
}
const d0 = {
  id: "whiteboard",
  title: "白板",
  Component: u0,
  panels: [Oo]
}, Jl = "reader-xref", Do = "data-xref", Mn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, f0 = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${Mn})`), h0 = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function Fo(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function m0(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function p0(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function g0(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const c = We(i);
    return c === "figure" || c === "table" || c === "formula";
  }, a = (i) => {
    const c = [];
    for (let l = t + i; o(e[l]) && c.length < 40; l += i) c.push(e[l]);
    return i < 0 ? c.reverse() : c;
  }, s = a(n === "table" ? 1 : -1);
  return s.length ? s : a(n === "table" ? -1 : 1);
}
function y0(e, t, n) {
  return (e.find((o) => We(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function b0(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = We(r), s = p0(r);
    if (a === "formula") {
      for (const w of s.matchAll(h0)) {
        const b = Fo(w[1]);
        b && n({ key: `equation:${b}`, kind: "equation", label: b, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = f0.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const l = m0(i[1]), u = Fo(i[2]), d = g0(e, o, l), f = [...d.map((w) => w.itemId), r.itemId], m = new Map(e.map((w, b) => [w.itemId, b]));
    f.sort((w, b) => (m.get(w) ?? 0) - (m.get(b) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: y0(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const w0 = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${Mn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${Mn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${Mn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${Mn})\s*[）)]`, "g"), kind: () => "equation" }
];
function v0(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of w0) {
    o.lastIndex = 0;
    for (const s of e.matchAll(o)) {
      const i = s.length > 2 ? s[1] : "", c = Fo(s[s.length - 1]), l = `${a(i)}:${c}`;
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
function k0(e, t) {
  return v0(e, t).map((n) => ({ start: n.start, end: n.end, className: Jl, attrs: { [Do]: n.key } }));
}
const S0 = { figure: "图", table: "表", equation: "式" };
function hi(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${S0[e.kind]} ${e.label}`;
}
const T0 = 380, E0 = 320, Vt = 8;
function x0(e, t, n) {
  const r = Math.max(Vt, Math.min(e.left, n.width - t.width - Vt)), o = e.bottom + Vt, a = o + t.height <= n.height - Vt ? o : Math.max(Vt, e.top - Vt - t.height);
  return { left: r, top: a };
}
function M0({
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
    const w = m === "translated" && !r.translated ? o : null, b = w ? r.source : r[m], p = b ? Qv(a, n, m) : null;
    if (b && p) {
      i = { pdf: b, where: p, layout: w };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(T0, E0 / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = x0(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ O("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ O("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: hi(e.target) }),
      /* @__PURE__ */ O("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(Yl, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ h(Xn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: hi(e.target) })
  ] });
}
const P0 = 250;
function R0(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function I0(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function A0({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, a] = L(null), [s, i] = L({ back: [], forward: [] }), c = R(s);
  c.current = s;
  const l = R(null), u = R({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = C(() => {
    const { shellEl: m, primaryPane: w } = u.current;
    return tn(m, w);
  }, []);
  D(() => {
    if (!e) return;
    const m = (y) => {
      var v, S;
      return (S = (v = y.target) == null ? void 0 : v.closest) == null ? void 0 : S.call(v, `.${Jl}`);
    }, w = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, b = (y) => {
      var T;
      const v = m(y);
      if (!v) return;
      const S = u.current.index.get(v.getAttribute(Do) || "");
      if (!S) return;
      const E = ((T = v.closest("[data-reader-pane]")) == null ? void 0 : T.getAttribute("data-reader-pane")) || u.current.primaryPane;
      w(), l.current = window.setTimeout(() => {
        const I = v.getBoundingClientRect();
        a({ target: S, pane: E, anchor: { left: I.left, top: I.top, right: I.right, bottom: I.bottom } });
      }, P0);
    }, p = (y) => {
      const v = m(y);
      !v || v.contains(y.relatedTarget) || (w(), a(null));
    }, k = (y) => {
      var I, P;
      const v = m(y);
      if (!v || y.button !== 0 || y.metaKey || y.ctrlKey || y.shiftKey || `${((I = window.getSelection) == null ? void 0 : I.call(window)) || ""}`.trim()) return;
      const S = u.current.index.get(v.getAttribute(Do) || "");
      if (!S) return;
      y.preventDefault(), y.stopPropagation(), w(), a(null);
      const E = ((P = v.closest("[data-reader-pane]")) == null ? void 0 : P.getAttribute("data-reader-pane")) || u.current.primaryPane, T = d();
      T && i((A) => R0(A, T)), u.current.follow(S, E);
    }, g = () => {
      w(), a(null);
    };
    return e.addEventListener("pointerover", b), e.addEventListener("pointerout", p), e.addEventListener("click", k, !0), e.addEventListener("scroll", g, { passive: !0 }), () => {
      w(), e.removeEventListener("pointerover", b), e.removeEventListener("pointerout", p), e.removeEventListener("click", k, !0), e.removeEventListener("scroll", g);
    };
  }, [e, d]);
  const f = C((m) => {
    const w = d();
    if (!w) return !1;
    const b = I0(c.current, w, m);
    if (!b) return !1;
    const { shellEl: p, primaryPane: k } = u.current;
    return Ot(p, b.to, "auto", k) ? (i(b.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: C(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: C(() => f("back"), [f])
  };
}
const N0 = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function _0() {
  const e = Ge(), t = W(() => b0(e.regions), [e.regions]), { jumpToBlock: n } = e, r = C((s, i) => n(s.itemId, i, "引用"), [n]), o = A0({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = W(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => k0(s, t) : void 0,
    shortcuts: N0
  }), [t]);
  return mt(a), /* @__PURE__ */ O(xe, { children: [
    o.preview ? /* @__PURE__ */ h(M0, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ O(J, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ h(sc, { ...Re, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const L0 = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: _0 }, mi = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), Gl = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, C0 = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function $0(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function no([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function st(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? $0(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function lt(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function pi(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function O0(e) {
  return e.role === "reviewer" ? `审校${no(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${no(e.range)}` : `翻译${no(e.range)}`;
}
function D0(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...a,
        pages: { ...a.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${Gl[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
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
      return st({ ...a, batches: { ...a.batches, [t.batch_id]: l }, stage: O0(l) }, r, o, (m) => lt(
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
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = st(a, r, o, (u) => lt(u, n, `${C0[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = st(a, r, o.slice(0, 1), (l) => lt(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? pi(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = st(a, r, o.slice(0, 1), (l) => lt(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? pi(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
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
function F0(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function B0(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const z0 = Gl, H0 = 1800;
function U0() {
  let e = mi, t = [];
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
      s && t.push(a), e = D0(e, a), o();
    },
    finish() {
      e = F0(e), o();
    },
    reset(a = !0) {
      e = mi, a || (t = []), o();
    },
    recorded: () => t
  };
}
function j0(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const c = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), H0) : 0;
    a += c / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function Zl(e, t) {
  return Ut(e.subscribe, () => e.get().pages[t]);
}
function W0(e) {
  return Ut(e.subscribe, e.get);
}
function q0({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = W(() => U0(), [r]), a = Ut(o.subscribe, () => o.get().started), [s, i] = L(!0), [c, l] = L(/* @__PURE__ */ new Map()), [u, d] = L(!1), f = R(null), [m, w] = L("");
  D(() => {
    n && w(r);
  }, [n, r]);
  const b = m === r;
  D(() => {
    if (!e || !t || !b) return;
    const k = new AbortController();
    return e.stream(t, { signal: k.signal, onEvent: (g) => o.push(g) }).then(() => {
      k.signal.aborted || o.finish();
    }, () => {
    }), () => k.abort();
  }, [e, t, b, o]), D(() => {
    if (!a || !t) return;
    const k = wc();
    if (!k) return;
    const g = new AbortController();
    return k.fetchLayout(t, { signal: g.signal }).then(
      (y) => l(new Map(y.pages.map((v) => [v.page_idx, v]))),
      () => {
      }
    ), () => g.abort();
  }, [a, t]), D(() => () => {
    var k;
    return (k = f.current) == null ? void 0 : k.call(f);
  }, [o]);
  const p = C((k) => {
    var g;
    (g = f.current) == null || g.call(f), i(!0), d(!0), f.current = j0(o, k, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: c, replaying: u, replay: p };
}
const K0 = 58;
function V0(e) {
  const [t, n] = L(null);
  return Ce(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect();
      n({ top: a.top + K0, left: a.left + a.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function X0({ trace: e, shellEl: t, total: n }) {
  const r = W0(e.store), o = V0(t), [a, s] = L(0);
  if (D(() => {
    r.counts.terms && s((m) => m + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const m of Object.values(r.pages))
    for (const w of Object.values(m.items)) (w.status === "done" || w.status === "skipped" || w.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return Kn(
    /* @__PURE__ */ O(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: { top: o.top, left: o.left },
        children: [
          /* @__PURE__ */ O("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ h("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ h("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ h("span", { style: { width: `${c}%` } }) }),
            /* @__PURE__ */ O("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              l
            ] }, `terms-${a}`),
            /* @__PURE__ */ O("span", { className: "reader-trace-count", "data-kind": "edit", title: "审校改了几处", children: [
              "改 ",
              u
            ] }),
            d ? /* @__PURE__ */ O("span", { className: "reader-trace-count", "data-kind": "doubt", title: "拿不准的段", children: [
              "拿不准 ",
              d
            ] }) : null,
            f ? /* @__PURE__ */ O("span", { className: "reader-trace-count", "data-kind": "retry", title: "重交了几次", children: [
              "重交 ",
              f
            ] }) : null,
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ O(xe, { children: [
              /* @__PURE__ */ O(J, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ h(_d, { ...Wn, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ h(J, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ h(J, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ h(ht, { ...Re, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ h("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const Y0 = 45, J0 = 0.9;
function G0() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function Z0(e, t = !0) {
  const n = [...e], r = !t || G0() || typeof requestAnimationFrame != "function", [o, a] = L(r ? n.length : 0), s = R(e), i = R(o);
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
      const w = c - i.current, b = Math.max(Y0, w / J0);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(b * m))), a(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : a(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const gi = {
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
function Q0(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function ek({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = Z0(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const a = e.draft.indexOf(n.after);
    return /* @__PURE__ */ O("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, a),
      /* @__PURE__ */ h("del", { children: n.before }),
      /* @__PURE__ */ h("ins", { children: n.after }),
      e.draft.slice(a + n.after.length),
      /* @__PURE__ */ h("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ O("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ h("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function tk({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ O("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ O("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ h("span", { children: "这一段的经历" }),
      /* @__PURE__ */ h(J, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ h(ht, { ...Re, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("ol", { className: "reader-trace-timeline", children: e.history.map((o, a) => /* @__PURE__ */ O("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ h("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ h("span", { children: o.text })
    ] }, a)) })
  ] });
}
function nk({ store: e, pageIdx: t }) {
  const n = Zl(e, t);
  if (!n) return null;
  const { done: r, active: o } = B0(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${z0[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ O("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function rk({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (c - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ O("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && Q0(t) ? /* @__PURE__ */ h(ek, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ h(J, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${gi.skipped} · ${t.note}` : gi[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(tk, { item: t, onClose: () => o(null) }) : null
  ] });
}
function ok({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = Zl(e, o), [s, i] = L(null), c = R(e.get().fxSeq);
  if (D(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ O("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(rk, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: l, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(nk, { store: e, pageIdx: o })
  ] });
}
function ak() {
  const e = Ge(), t = W(() => {
    try {
      return Je().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = q0({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, c = W(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = W(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: Ld,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: m }) => f === "source" && m ? /* @__PURE__ */ h(ok, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return mt(l), o && a ? /* @__PURE__ */ h(X0, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const sk = { id: "translation-trace", title: "翻译过程", Component: ak }, Br = [xv, Rv, Rw, Dw, L0, nv, Tw, Gv, d0, sk, lv];
function Ma(e = Br) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function ik(e, t = Br) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function ck(e) {
  const t = Ve(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(xe, { children: (e.tabs ?? Ma()).map(({ id: s, label: i, Icon: c, needsJob: l }) => {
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
function lk(e) {
  const t = Ve(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = Ma().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
    key: c,
    label: l,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === c,
    badge: r == null ? void 0 : r[c],
    onClick: () => a(c)
  }));
  return n ? /* @__PURE__ */ O("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: m, onClick: w }) => /* @__PURE__ */ O(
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
          /* @__PURE__ */ h(u, { ...Re, "aria-hidden": !0 }),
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
function uk(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function dk(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function fk(e) {
  return e / 100 * window.innerHeight;
}
function hk(e) {
  return e / 100 * window.innerWidth;
}
function mk(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function Pn({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, a] = mk(n);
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
      r = dk(t, o);
      break;
    }
    case "em": {
      r = uk(t, o);
      break;
    }
    case "vh": {
      r = fk(o);
      break;
    }
    case "vw": {
      r = hk(o);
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
function Bo(e) {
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
      const u = Pn({
        groupSize: n,
        panelElement: o,
        styleProp: a.collapsedSize
      });
      s = Ke(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = Pn({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = Ke(u / n * 100);
    }
    let c = 0;
    if (a.minSize !== void 0) {
      const u = Pn({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      c = Ke(u / n * 100);
    }
    let l = 100;
    if (a.maxSize !== void 0) {
      const u = Pn({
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
function Ae(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function zo(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? pk : gk
  );
}
function pk(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function gk(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Ql(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function eu(e, t) {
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
function yk({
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
    const { x: i, y: c } = eu(r, s), l = e === "horizontal" ? i : c;
    l < a && (a = l, o = s);
  }
  return Ae(o, "No rect found"), o;
}
let ur;
function bk() {
  return ur === void 0 && (typeof matchMedia == "function" ? ur = !!matchMedia("(pointer:coarse)").matches : ur = !1), ur;
}
function tu(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = zo(
    n,
    Array.from(t.children).filter(Ql).map((w) => ({ element: w }))
  ).map(({ element: w }) => w), s = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, m = [];
  {
    let w = -1;
    for (const b of a)
      b.hasAttribute("data-panel") && (w++, b.hasAttribute("data-disabled") || (d++, l === -1 && (l = w), u = w));
  }
  if (d > 1) {
    let w = -1;
    for (const b of a)
      if (b.hasAttribute("data-panel")) {
        w++;
        const p = r.find(
          (k) => k.element === b
        );
        if (p) {
          if (f) {
            const k = f.element.getBoundingClientRect(), g = b.getBoundingClientRect();
            let y;
            if (c) {
              const v = n === "horizontal" ? new DOMRect(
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
                    v,
                    S
                  ];
                  break;
                }
                case 1: {
                  const E = m[0], T = yk({
                    orientation: n,
                    rects: [k, g],
                    targetRect: E.element.getBoundingClientRect()
                  });
                  y = [
                    E,
                    T === k ? S : v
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
            for (const v of y) {
              let S = "width" in v ? v : v.element.getBoundingClientRect();
              const E = bk() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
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
                separator: "width" in v ? void 0 : v,
                rect: S
              }), i = !1;
            }
          }
          c = !1, f = p, m = [];
        }
      } else if (b.hasAttribute("data-separator")) {
        b.ariaDisabled !== null && (i = !0);
        const p = o.find(
          (k) => k.element === b
        );
        p ? m.push(p) : (f = void 0, m = []);
      } else
        c = !0;
  }
  return s;
}
var Pt;
class nu {
  constructor() {
    es(this, Pt, {});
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
    ts(this, Pt, {});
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
let rn = {
  cursorFlags: 0,
  state: "inactive"
};
const Pa = new nu();
function Ft() {
  return rn;
}
function wk(e) {
  return Pa.addListener("change", e);
}
function vk(e) {
  const t = rn, n = { ...rn };
  n.cursorFlags = e, rn = n, Pa.emit("change", {
    prev: t,
    next: n
  });
}
function on(e) {
  const t = rn;
  rn = e, Pa.emit("change", {
    prev: t,
    next: e
  });
}
const kk = (e) => e, ro = () => {
}, ru = 1, ou = 2, au = 4, su = 8, yi = 3, bi = 12;
let dr;
function wi() {
  return dr === void 0 && (dr = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (dr = !0)), dr;
}
function Sk({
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
        if (e && wi()) {
          const a = (e & ru) !== 0, s = (e & ou) !== 0, i = (e & au) !== 0, c = (e & su) !== 0;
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
    return wi() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const vi = /* @__PURE__ */ new WeakMap();
function Ra(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = vi.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = Ft();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = Sk({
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
  vi.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let dt = /* @__PURE__ */ new Map();
const iu = new nu();
function Tk(e) {
  dt = new Map(dt), dt.delete(e);
}
function ki(e, t) {
  for (const [n] of dt)
    if (n.id === e)
      return n;
}
function At(e, t) {
  for (const [n, r] of dt)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function Wt() {
  return dt;
}
function Ia(e, t) {
  return iu.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function Tt(e, t, n) {
  const r = dt.get(e);
  dt = new Map(dt), dt.set(e, t), iu.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function cu(e) {
  const t = Ft();
  let n = !1;
  switch (t.state) {
    case "active":
      on({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (Ra(e), n = !0, t.hitRegions.forEach((r) => {
        const o = At(r.group.id, !0);
        Tt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Si(e) {
  e.defaultPrevented || cu(e.currentTarget);
}
function Ek(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = eu(n, a.rect);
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
function xk(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function Mk(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: xi(e),
    b: xi(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Ae(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Ei(Ti(n.a)),
    b: Ei(Ti(n.b))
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
const Pk = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function Rk(e) {
  const t = getComputedStyle(lu(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function Ik(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || Rk(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || Pk.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function Ti(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Ae(n, "Missing node"), Ik(n)) return n;
  }
  return null;
}
function Ei(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function xi(e) {
  const t = [];
  for (; e; )
    t.push(e), e = lu(e);
  return t;
}
function lu(e) {
  const { parentNode: t } = e;
  return xk(t) ? t.host : t;
}
function Ak(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function Nk({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Ql(n) || n.contains(e) || e.contains(n))
    return !0;
  if (Mk(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (Ak(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function Aa(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const a = tu(o), s = Ek(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && Nk({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function _k(e, t) {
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
function Qt({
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
  Ae(u != null, "Invalid first pivot index"), Ae(d != null, "Invalid second pivot index");
  let f = 0;
  switch (a) {
    case "keyboard": {
      {
        const b = e < 0 ? d : u, p = n[b];
        Ae(
          p,
          `Panel constraints not found for index ${b}`
        );
        const {
          collapsedSize: k = 0,
          collapsible: g,
          minSize: y = 0
        } = p;
        if (g) {
          const v = i[b];
          if (Ae(
            v != null,
            `Previous layout not found for panel index ${b}`
          ), He(v, k)) {
            const S = y - v;
            ut(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      {
        const b = e < 0 ? u : d, p = n[b];
        Ae(
          p,
          `No panel constraints found for index ${b}`
        );
        const {
          collapsedSize: k = 0,
          collapsible: g,
          minSize: y = 0
        } = p;
        if (g) {
          const v = i[b];
          if (Ae(
            v != null,
            `Previous layout not found for panel index ${b}`
          ), He(v, y)) {
            const S = v - k;
            ut(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      break;
    }
    default: {
      const b = e < 0 ? d : u, p = n[b];
      Ae(
        p,
        `Panel constraints not found for index ${b}`
      );
      const k = i[b], { collapsible: g, collapsedSize: y, minSize: v } = p;
      if (g && ut(k, v) < 0)
        if (e > 0) {
          const S = v - y, E = S / 2, T = k + e;
          ut(T, v) < 0 && (e = ut(e, E) <= 0 ? 0 : S);
        } else {
          const S = v - y, E = 100 - S / 2, T = k - e;
          ut(T, v) < 0 && (e = ut(100 + e, E) > 0 ? 0 : -S);
        }
      break;
    }
  }
  {
    const b = e < 0 ? 1 : -1;
    let p = e < 0 ? d : u, k = 0;
    for (; ; ) {
      const y = i[p];
      Ae(
        y != null,
        `Previous layout not found for panel index ${p}`
      );
      const v = Qt({
        overrideDisabledPanels: s,
        panelConstraints: n[p],
        prevSize: y,
        size: 100
      }) - y;
      if (k += v, p += b, p < 0 || p >= n.length)
        break;
    }
    const g = Math.min(Math.abs(e), Math.abs(k));
    e = e < 0 ? 0 - g : g;
  }
  {
    let b = e < 0 ? u : d;
    for (; b >= 0 && b < n.length; ) {
      const p = Math.abs(e) - Math.abs(f), k = i[b];
      Ae(
        k != null,
        `Previous layout not found for panel index ${b}`
      );
      const g = k - p, y = Qt({
        overrideDisabledPanels: s,
        panelConstraints: n[b],
        prevSize: k,
        size: g
      });
      if (!He(k, y) && (f += k - y, l[b] = y, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? b-- : b++;
    }
  }
  if (_k(c, l))
    return o;
  {
    const b = e < 0 ? d : u, p = i[b];
    Ae(
      p != null,
      `Previous layout not found for panel index ${b}`
    );
    const k = p + f, g = Qt({
      overrideDisabledPanels: s,
      panelConstraints: n[b],
      prevSize: p,
      size: k
    });
    if (l[b] = g, !He(g, k)) {
      let y = k - g, v = e < 0 ? d : u;
      for (; v >= 0 && v < n.length; ) {
        const S = l[v];
        Ae(
          S != null,
          `Previous layout not found for panel index ${v}`
        );
        const E = S + y, T = Qt({
          overrideDisabledPanels: s,
          panelConstraints: n[v],
          prevSize: S,
          size: E
        });
        if (He(S, T) || (y -= T - S, l[v] = T), He(y, 0))
          break;
        e > 0 ? v-- : v++;
      }
    }
  }
  const m = Object.values(l).reduce(
    (b, p) => p + b,
    0
  );
  if (!He(m, 100, 0.1))
    return o;
  const w = Object.keys(o);
  return l.reduce((b, p, k) => (b[w[k]] = p, b), {});
}
function Bt(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || ut(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function zt({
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
      Ae(c != null, `No layout data found for index ${i}`);
      const l = 100 / o * c;
      r[i] = l;
    }
  let a = 0;
  for (let i = 0; i < t.length; i++) {
    const c = n[i];
    Ae(c != null, `No layout data found for index ${i}`);
    const l = r[i];
    Ae(l != null, `No layout data found for index ${i}`);
    const u = Qt({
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
      Ae(c != null, `No layout data found for index ${i}`);
      const l = c + a, u = Qt({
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
function uu({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const c = Wt();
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
    const f = a(), m = l.findIndex((p) => p.id === t), w = m === 0, b = m === l.length - 1;
    if (b && c < f && (w || l.slice(0, m).every((p, k) => {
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
      delta: b ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: b ? [m - 1, m] : [m, m + 1],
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
      separatorToPanels: b
    } = n(), p = s({
      nextSize: c,
      panels: f.panels,
      prevLayout: w,
      derivedPanelConstraints: d
    }), k = zt({
      layout: p,
      panelConstraints: d
    });
    Bt(w, k) || Tt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: m,
      layout: k,
      separatorToPanels: b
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
      const { group: l } = n(), { element: u } = o(), d = un({ group: l }), f = Pn({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), m = Ke(f / d * 100);
      i(m);
    }
  };
}
function Mi(e) {
  if (e.defaultPrevented)
    return;
  const t = Wt();
  Aa(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = uu({
          groupId: n.group.id,
          panelId: r.id
        });
        a && o !== void 0 && (a.resize(o), e.preventDefault());
      }
    }
  });
}
function yr(e) {
  const t = Wt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function du({
  groupId: e
}) {
  const t = () => {
    const n = Wt();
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
      } = t(), l = zt({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (Bt(i, l) || Tt(a, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: s,
        layout: l,
        separatorToPanels: c
      }), l);
    }
  };
}
function _t(e, t) {
  const n = yr(e), r = At(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  Ae(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  Ae(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = du({ groupId: n.id }).getLayout(), c = Fn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: s,
    prevLayout: i,
    trigger: "keyboard"
  }), l = zt({
    layout: c,
    panelConstraints: r.derivedPanelConstraints
  });
  Bt(i, l) || Tt(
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
function Pi(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = yr(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && _t(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && _t(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && _t(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && _t(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), _t(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = yr(t), o = At(r.id, !0), { derivedPanelConstraints: a, layout: s, separatorToPanels: i } = o, c = r.separators.find(
          (f) => f.element === t
        );
        Ae(c, "Matching separator not found");
        const l = i.get(c);
        Ae(l, "Matching panels not found");
        const u = l[0], d = a.find(
          (f) => f.panelId === u.id
        );
        if (Ae(d, "Panel metadata not found"), d.collapsible) {
          const f = s[u.id], m = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          _t(t, m - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = yr(t).separators.map(
          (s) => s.element
        ), o = Array.from(r).findIndex(
          (s) => s === e.currentTarget
        );
        Ae(o !== null, "Index not found");
        const a = e.shiftKey ? o > 0 ? o - 1 : r.length - 1 : o + 1 < r.length ? o + 1 : 0;
        r[a].focus({
          preventScroll: !0
        });
        break;
      }
      case "Home": {
        e.preventDefault(), _t(t, -100);
        break;
      }
    }
}
function Ri(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Wt(), n = Aa(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((a) => {
    a.separator && (o || (o = !0, a.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const s = t.get(a.group);
    s && r.set(a.group, s.layout);
  }), on({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function fu({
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
    let b = 0;
    a ? f === "horizontal" ? b = (t.clientX - a.x) / d * 100 : b = (t.clientY - a.y) / d * 100 : f === "horizontal" ? b = t.clientX < 0 ? -100 : 100 : b = t.clientY < 0 ? -100 : 100;
    const p = r.get(u), k = o.get(u);
    if (!p || !k)
      return;
    const {
      defaultLayoutDeferred: g,
      derivedPanelConstraints: y,
      groupSize: v,
      layout: S,
      separatorToPanels: E
    } = k;
    if (y && S && E) {
      const T = Fn({
        delta: b,
        initialLayout: p,
        panelConstraints: y,
        pivotIndices: l.panels.map((I) => m.indexOf(I)),
        prevLayout: S,
        trigger: "mouse-or-touch"
      });
      if (Bt(T, S)) {
        if (b !== 0 && !w)
          switch (f) {
            case "horizontal": {
              i |= b < 0 ? ru : ou;
              break;
            }
            case "vertical": {
              i |= b < 0 ? au : su;
              break;
            }
          }
      } else
        Tt(l.group, {
          defaultLayoutDeferred: g,
          derivedPanelConstraints: y,
          groupSize: v,
          layout: T,
          separatorToPanels: E
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= s & yi : c |= i & yi, t.movementY === 0 ? c |= s & bi : c |= i & bi, vk(c), Ra(e);
}
function Ii(e) {
  const t = Wt(), n = Ft();
  switch (n.state) {
    case "active":
      fu({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Ai(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = Ft(), n = Wt();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        on({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((a) => {
          const s = At(a.group.id, !0);
          Tt(a.group, s, {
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
      fu({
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
      const a = Aa(e, n);
      a.length === 0 ? t.state !== "inactive" && on({
        cursorFlags: 0,
        state: "inactive"
      }) : on({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), Ra(e.currentTarget);
      break;
    }
  }
}
function Ni(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (Ft().state) {
      case "hover":
        on({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function _i(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || cu(e.currentTarget) && e.preventDefault();
}
function Li(e) {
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
function Lk(e, t, n) {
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
function Ck(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function $k({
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
function Ok(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Xt = /* @__PURE__ */ new Map();
function Dk(e) {
  let t = !0;
  Ae(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((w) => {
    for (const b of w) {
      const { borderBoxSize: p, target: k } = b;
      if (k === e.element) {
        if (t) {
          const g = un({ group: e });
          if (g === 0)
            return;
          const y = At(e.id);
          if (!y)
            return;
          const v = Bo(e), S = y.defaultLayoutDeferred ? Li(v) : y.layout, E = $k({
            group: e,
            nextGroupSize: g,
            prevGroupSize: y.groupSize,
            prevLayout: S
          }), T = zt({
            layout: E,
            panelConstraints: v
          });
          if (!y.defaultLayoutDeferred && Bt(y.layout, T) && Ck(
            y.derivedPanelConstraints,
            v
          ) && y.groupSize === g)
            return;
          Tt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: v,
            groupSize: g,
            layout: T,
            separatorToPanels: y.separatorToPanels
          });
        }
      } else
        Lk(e, k, p);
    }
  });
  a.observe(e.element), e.panels.forEach((w) => {
    Ae(
      !r.has(w.id),
      `Panel ids must be unique; id "${w.id}" was used more than once`
    ), r.add(w.id), w.onResize && a.observe(w.element);
  });
  const s = un({ group: e }), i = Bo(e), c = e.panels.map(({ id: w }) => w).join(",");
  let l = e.mutableState.defaultLayout;
  l && (Ok(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? Li(i), d = zt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Xt.set(
    f,
    (Xt.get(f) ?? 0) + 1
  );
  const m = /* @__PURE__ */ new Map();
  return tu(e).forEach((w) => {
    w.separator && m.set(w.separator, w.panels);
  }), Tt(e, {
    defaultLayoutDeferred: s === 0,
    derivedPanelConstraints: i,
    groupSize: s,
    layout: d,
    separatorToPanels: m
  }), e.separators.forEach((w) => {
    Ae(
      !o.has(w.id),
      `Separator ids must be unique; id "${w.id}" was used more than once`
    ), o.add(w.id), w.element.addEventListener("keydown", Pi);
  }), Xt.get(f) === 1 && (f.addEventListener("contextmenu", Si, !0), f.addEventListener("dblclick", Mi, !0), f.addEventListener("pointerdown", Ri, !0), f.addEventListener("pointerleave", Ii), f.addEventListener("pointermove", Ai), f.addEventListener("pointerout", Ni), f.addEventListener("pointerup", _i, !0)), function() {
    t = !1, Xt.set(
      f,
      Math.max(0, (Xt.get(f) ?? 0) - 1)
    ), Tk(e), e.separators.forEach((w) => {
      w.element.removeEventListener("keydown", Pi);
    }), Xt.get(f) || (f.removeEventListener(
      "contextmenu",
      Si,
      !0
    ), f.removeEventListener(
      "dblclick",
      Mi,
      !0
    ), f.removeEventListener(
      "pointerdown",
      Ri,
      !0
    ), f.removeEventListener("pointerleave", Ii), f.removeEventListener("pointermove", Ai), f.removeEventListener("pointerout", Ni), f.removeEventListener("pointerup", _i, !0)), a.disconnect();
  };
}
function Fk() {
  const [e, t] = L({}), n = C(() => t({}), []);
  return [e, n];
}
function Na(e) {
  const t = rc();
  return `${e ?? t}`;
}
const qt = typeof window < "u" ? Ce : D;
function Nn(e) {
  const t = R(e);
  return qt(() => {
    t.current = e;
  }, [e]), C(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function _a(...e) {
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
function La(e) {
  const t = R({ ...e });
  return qt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const hu = Ht(null);
function Bk(e, t) {
  const n = R({
    getLayout: () => ({}),
    setLayout: kk
  });
  Ko(t, () => n.current, []), qt(() => {
    Object.assign(
      n.current,
      du({ groupId: e })
    );
  });
}
function mu({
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
  }), b = Nn((x) => {
    Bt(w.current.onLayoutChange, x) || (w.current.onLayoutChange = x, c == null || c(x));
  }), p = Nn(
    (x, M) => {
      Bt(w.current.onLayoutChanged, x) || (w.current.onLayoutChanged = x, l == null || l(x, { isUserInteraction: M }));
    }
  ), k = Na(i), g = R(null), [y, v] = Fk(), S = R({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), E = _a(g, a);
  Bk(k, s);
  const T = Nn(
    (x, M) => {
      const N = Ft(), _ = ki(x), F = At(x);
      if (F) {
        let B = !1;
        switch (N.state) {
          case "active": {
            B = N.hitRegions.some(
              (Y) => Y.group === _
            );
            break;
          }
        }
        return {
          flexGrow: F.layout[M] ?? 1,
          pointerEvents: B ? "none" : void 0
        };
      }
      if (n != null && n[M])
        return {
          flexGrow: n == null ? void 0 : n[M]
        };
    }
  ), I = La({
    defaultLayout: n,
    disableCursor: r
  }), P = W(
    () => ({
      get disableCursor() {
        return !!I.disableCursor;
      },
      getPanelStyles: T,
      id: k,
      orientation: u,
      registerPanel: (x) => {
        const M = S.current;
        return M.panels = zo(u, [
          ...M.panels,
          x
        ]), v(), () => {
          M.panels = M.panels.filter(
            (N) => N !== x
          ), v();
        };
      },
      registerSeparator: (x) => {
        const M = S.current;
        return M.separators = zo(u, [
          ...M.separators,
          x
        ]), v(), () => {
          M.separators = M.separators.filter(
            (N) => N !== x
          ), v();
        };
      },
      updatePanelProps: (x, { disabled: M }) => {
        const N = S.current.panels.find(
          (B) => B.id === x
        );
        N && (N.panelConstraints.disabled = M);
        const _ = ki(k), F = At(k);
        _ && F && Tt(_, {
          ...F,
          derivedPanelConstraints: Bo(_)
        });
      },
      updateSeparatorProps: (x, {
        disabled: M,
        disableDoubleClick: N
      }) => {
        const _ = S.current.separators.find(
          (F) => F.id === x
        );
        _ && (_.disabled = M, _.disableDoubleClick = N);
      }
    }),
    [T, k, v, u, I]
  ), A = R(null);
  return qt(() => {
    const x = g.current;
    if (x === null)
      return;
    const M = S.current;
    let N;
    if (I.defaultLayout !== void 0 && Object.keys(I.defaultLayout).length === M.panels.length) {
      N = {};
      for (const re of M.panels) {
        const ue = I.defaultLayout[re.id];
        ue !== void 0 && (N[re.id] = ue);
      }
    }
    const _ = {
      disabled: !!o,
      element: x,
      id: k,
      mutableState: {
        defaultLayout: N,
        disableCursor: !!I.disableCursor,
        expandedPanelSizes: S.current.lastExpandedPanelSizes,
        layouts: S.current.layouts
      },
      orientation: u,
      panels: M.panels,
      resizeTargetMinimumSize: M.resizeTargetMinimumSize,
      separators: M.separators
    };
    A.current = _;
    const F = Dk(_), { defaultLayoutDeferred: B, derivedPanelConstraints: Y, layout: X } = At(_.id, !0);
    !B && Y.length > 0 && (b(X), p(X, !1));
    const ee = Ia(k, (re) => {
      const { defaultLayoutDeferred: ue, derivedPanelConstraints: G, layout: de } = re.next;
      if (ue || G.length === 0)
        return;
      const be = _.panels.map(({ id: oe }) => oe).join(",");
      _.mutableState.layouts[be] = de, G.forEach((oe) => {
        if (oe.collapsible) {
          const { layout: Z } = re.prev ?? {};
          if (Z) {
            const ie = He(
              oe.collapsedSize,
              de[oe.panelId]
            ), ae = He(
              oe.collapsedSize,
              Z[oe.panelId]
            );
            ie && !ae && (_.mutableState.expandedPanelSizes[oe.panelId] = Z[oe.panelId]);
          }
        }
      });
      const le = Ft().state !== "active";
      b(de), le && p(de, re.isUserInteraction);
    });
    return () => {
      A.current = null, F(), ee();
    };
  }, [
    o,
    k,
    p,
    b,
    u,
    y,
    I
  ]), D(() => {
    const x = A.current;
    x && (x.mutableState.defaultLayout = n, x.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(hu.Provider, { value: P, children: /* @__PURE__ */ h(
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
mu.displayName = "Group";
function Ca() {
  const e = St(hu);
  return Ae(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function zk(e, t) {
  const { id: n } = Ca(), r = R({
    collapse: ro,
    expand: ro,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: ro
  });
  Ko(t, () => r.current, []), qt(() => {
    Object.assign(
      r.current,
      uu({ groupId: n, panelId: e })
    );
  });
}
function Ho({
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
  const b = !!c, p = Na(c), k = La({
    disabled: a
  }), g = R(null), y = _a(g, s), {
    getPanelStyles: v,
    id: S,
    orientation: E,
    registerPanel: T,
    updatePanelProps: I
  } = Ca(), P = d !== null, A = Nn(
    (_, F, B) => {
      d == null || d(_, c, B);
    }
  );
  qt(() => {
    const _ = g.current;
    if (_ !== null) {
      const F = {
        element: _,
        id: p,
        idIsStable: b,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: P ? A : void 0,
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
      return T(F);
    }
  }, [
    i,
    n,
    r,
    o,
    P,
    p,
    b,
    l,
    u,
    A,
    T,
    k
  ]), D(() => {
    I(p, { disabled: a });
  }, [a, p, I]), zk(p, f);
  const x = () => {
    const _ = v(S, p);
    if (_)
      return JSON.stringify(_);
  }, M = Ut(
    (_) => Ia(S, _),
    x,
    x
  );
  let N;
  return M ? N = JSON.parse(M) : o !== void 0 ? N = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : N = { flexGrow: 1 }, /* @__PURE__ */ h(
    "div",
    {
      ...w,
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": p,
      id: p,
      ref: y,
      style: {
        ...Hk,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...N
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
Ho.displayName = "Panel";
const Hk = {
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
function Uk({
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
    a = zt({
      layout: Fn({
        delta: l - s,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = zt({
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
function pu({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const c = Na(a), l = La({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = L({}), [f, m] = L("inactive"), [w, b] = L(!1), p = R(null), k = _a(p, o), {
    disableCursor: g,
    id: y,
    orientation: v,
    registerSeparator: S,
    updateSeparatorProps: E
  } = Ca(), T = v === "horizontal" ? "vertical" : "horizontal";
  qt(() => {
    const A = p.current;
    if (A !== null) {
      const x = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: A,
        id: c
      }, M = S(x), N = wk(
        (F) => {
          m(
            F.next.state !== "inactive" && F.next.hitRegions.some(
              (B) => B.separator === x
            ) ? F.next.state : "inactive"
          );
        }
      ), _ = Ia(
        y,
        (F) => {
          const { derivedPanelConstraints: B, layout: Y, separatorToPanels: X } = F.next, ee = X.get(x);
          if (ee) {
            const re = ee[0], ue = ee.indexOf(re);
            d(
              Uk({
                layout: Y,
                panelConstraints: B,
                panelId: re.id,
                panelIndex: ue
              })
            );
          }
        }
      );
      return () => {
        N(), _(), M();
      };
    }
  }, [y, c, S, l]), D(() => {
    E(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, E]);
  let I;
  n && !g && (I = "not-allowed");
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
      "data-testid": c,
      id: c,
      onBlur: () => b(!1),
      onFocus: () => b(!0),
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
pu.displayName = "Separator";
const $a = 30, Oa = 65, Bn = 50, jk = 100 - Oa, Wk = 100 - $a;
function qk(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(Oa, Math.max($a, t)) : Bn;
}
function Da(e) {
  return 100 - e;
}
function Yt(e) {
  return `${e}%`;
}
const Fa = "reader-document", zn = "reader-assistant", gu = "retainpdf.reader.ai-split-layout.v1", Kk = {
  [Fa]: Da(Bn),
  [zn]: Bn
};
function Ba(e) {
  const t = qk(e == null ? void 0 : e[zn]);
  return {
    [Fa]: Da(t),
    [zn]: t
  };
}
function Vk() {
  try {
    const e = JSON.parse(localStorage.getItem(gu) || "null");
    return Ba(e);
  } catch {
    return Kk;
  }
}
function Xk(e) {
  try {
    localStorage.setItem(gu, JSON.stringify(Ba(e)));
  } catch {
  }
}
function oo(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = Ba(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[zn]}vw`
  );
}
function Yk() {
  const e = R(null), [t] = L(Vk);
  Ce(() => {
    const o = e.current;
    return oo(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = C((o) => {
    oo(e.current, o);
  }, []), r = C((o, a) => {
    oo(e.current, o), a.isUserInteraction && Xk(o);
  }, []);
  return /* @__PURE__ */ O(
    mu,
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
          Ho,
          {
            id: Fa,
            defaultSize: Yt(Da(Bn)),
            minSize: Yt(jk),
            maxSize: Yt(Wk)
          }
        ),
        /* @__PURE__ */ h(
          pu,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          Ho,
          {
            id: zn,
            defaultSize: Yt(Bn),
            minSize: Yt($a),
            maxSize: Yt(Oa)
          }
        )
      ]
    }
  );
}
function Jk({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = L(!1);
  if (D(() => {
    !e && !t && o(!1);
  }, [e, t]), r || !e && !t)
    return null;
  const a = [
    e ? "译文区域" : "",
    t ? "阅读元数据" : ""
  ].filter(Boolean);
  return /* @__PURE__ */ O("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ O("span", { className: "reader-error-notice-text", children: [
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
function Gk({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ h(Jk, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ O(xe, { children: [
    e ? /* @__PURE__ */ h("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ O("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ h(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ O("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ h("span", { className: "reader-react-error-text", children: n }),
      s ? /* @__PURE__ */ h(J, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: s, children: "重试" }) : null
    ] }) : null
  ] });
}
function Zk(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Qk(e) {
  return e.split(/ · | \/ /).map((t) => ({ text: t, key: /^[^\u4e00-\u9fff]+$/.test(t) || /^[A-Z][a-z]+ ?\+/.test(t) }));
}
function yu() {
  const [e, t] = L(!1), n = rc(), r = R(null), o = Lr(), a = W(() => [...Hm, ...Ay(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || Zk(i.target)) return;
      const c = i.key;
      if (c === "?" || c === "h" || c === "H" || c === "/") {
        if (c === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((l) => !l);
      }
    };
    return window.addEventListener("keydown", s), () => window.removeEventListener("keydown", s);
  }, []), /* @__PURE__ */ O("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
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
        children: /* @__PURE__ */ h(Qo, { ...ve, "aria-hidden": !0 })
      }
    ),
    e ? /* @__PURE__ */ O(
      "div",
      {
        id: n,
        className: "reader-react-shortcuts-panel reader-floating-surface",
        role: "dialog",
        "aria-label": "阅读器快捷键",
        children: [
          /* @__PURE__ */ O("div", { className: "reader-react-shortcuts-head", children: [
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
          /* @__PURE__ */ h("div", { className: "reader-react-shortcuts-body", children: a.map((s) => /* @__PURE__ */ O("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ h("h3", { children: s.title }),
            /* @__PURE__ */ h("ul", { children: s.items.map((i) => /* @__PURE__ */ O("li", { children: [
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-keys", children: Qk(i.keys).map(({ text: c, key: l }) => l ? /* @__PURE__ */ h("kbd", { children: c }, c) : /* @__PURE__ */ h("em", { children: c }, c)) }),
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-desc", children: i.desc })
            ] }, `${s.title}-${i.keys}`)) })
          ] }, s.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const eS = ["source", "sideBySide", "translated"], tS = { source: "", translated: "", sideBySide: "" };
function nS(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = br(e.sourceUrl), n = br(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return lf({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function rS(e) {
  const [t, n] = L(() => /* @__PURE__ */ new Set()), r = W(
    () => e ? nS(e) : tS,
    [e]
  ), o = W(
    () => eS.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = C(async (s) => {
    if (!e) return;
    const i = br(r[s]);
    if (!(!i || t.has(s)))
      try {
        const c = e.jobId ? cf(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await uf(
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
        df(l), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const oS = {
  source: cc,
  sideBySide: lc,
  translated: uc
}, aS = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function Uo(e) {
  const t = Ve(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = rS(n), i = R(null);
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
  }, []), /* @__PURE__ */ O("details", { ref: i, className: "reader-download-actions", children: [
    /* @__PURE__ */ O("summary", { className: "reader-download-trigger", "aria-label": "下载 PDF", title: "下载 PDF", children: [
      /* @__PURE__ */ h(Cd, { ...ve, "aria-hidden": !0 }),
      /* @__PURE__ */ h("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((c) => {
      const l = od[c], u = br(r[c]), d = a.has(c), f = !!u && !d, m = f ? "" : ad(c, r), w = oS[c];
      return /* @__PURE__ */ O(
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
            /* @__PURE__ */ O("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ O("span", { className: "reader-download-action-label", children: [
                aS[c],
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
const sS = "retainpdf:reader:bookmarks:v1:", iS = 200;
function za() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function bu(e) {
  const t = `${e || ""}`.trim();
  return t ? `${sS}${t}` : "";
}
function cS(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function _n(e, t = za()) {
  const n = bu(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = cS(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const jo = /* @__PURE__ */ new Set();
function lS(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return jo.add(n), () => {
    jo.delete(n);
  };
}
function Wo(e, t, n) {
  const r = bu(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, iS);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...jo]) a(e);
  return o;
}
function uS(e, t, n = "", { storage: r = za(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = _n(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? Wo(e, a.filter((i) => i.page !== s), r) : Wo(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function dS(e, t, n = za()) {
  return Wo(e, _n(e, n).filter((r) => r.page !== t), n);
}
function wu(e, t) {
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
function zr(e, t) {
  const [n, r] = L(() => _n(e));
  D(() => (r(_n(e)), lS(e, () => r(_n(e)))), [e]);
  const o = C((s) => {
    r(uS(e, s, wu(t, s)));
  }, [e, t]), a = C((s) => r(dS(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
function fS({ filled: e }) {
  return e ? /* @__PURE__ */ h($d, { ...ve, "aria-hidden": !0 }) : /* @__PURE__ */ h(Od, { ...ve, "aria-hidden": !0 });
}
function vu({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o, close: a }) {
  const { bookmarks: s, toggle: i } = zr(e, o);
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
      children: /* @__PURE__ */ h(fS, { filled: u })
    }
  ) });
}
const Ci = ["ask"];
function hS(e) {
  const t = (n) => {
    const r = Ci.indexOf(n.id);
    return r < 0 ? Ci.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
const Hn = Ht(null), mS = ["ink"];
function It({
  place: e,
  active: t = null,
  extensions: n = Br,
  without: r,
  only: o,
  off: a
}) {
  const s = e === "side" ? hS(n) : n, [i, c] = L(null), l = Lr(), u = St(Hn), d = e === "compare" || u == null ? void 0 : u.part, f = (g) => e !== "bottom" || !d || mS.includes(g) === (d === "bar"), m = (g) => {
    var y;
    return (((y = l.find((v) => v.id === g)) == null ? void 0 : y.contribution.toolbarItems) ?? []).filter((v) => (v.place ?? "side") === e && !(r != null && r.includes(v.key)) && (!o || o.includes(v.key)) && f(v.key));
  }, w = () => c(null), b = (() => {
    if (!i) return null;
    for (const { id: g } of s)
      for (const y of m(g))
        if (`${g}:${y.key}` === i && y.popup) return y.popup(w);
    return null;
  })(), p = R(null);
  D(() => {
    if (!i) return;
    const g = (v) => {
      var S;
      (S = p.current) != null && S.contains(v.target) || w();
    }, y = (v) => {
      v.key === "Escape" && w();
    };
    return document.addEventListener("pointerdown", g, !0), document.addEventListener("keydown", y), () => {
      document.removeEventListener("pointerdown", g, !0), document.removeEventListener("keydown", y);
    };
  }, [i]);
  const k = s.map((g) => {
    const y = m(g.id), v = e === "side" && !o ? Ma([g]) : [];
    return !y.length && !v.length ? null : /* @__PURE__ */ O(xr, { children: [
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
              var P, A;
              if (S.popup) {
                c((x) => x === E ? null : E);
                return;
              }
              (P = S.onClick) == null || P.call(S), w(), (A = u == null ? void 0 : u.close) == null || A.call(u);
            },
            children: e === "compare" ? /* @__PURE__ */ h(pc, { ...mo, "aria-hidden": !0 }) : S.mark ?? /* @__PURE__ */ h(T, { ...ve, "aria-hidden": !0 })
          }
        ) }, E);
      }),
      v.length ? /* @__PURE__ */ h(ck, { active: t, tabs: v, close: d === "more" ? (u == null ? void 0 : u.close) ?? (() => {
      }) : void 0 }) : null
    ] }, g.id);
  }).filter(Boolean);
  return k.length ? /* @__PURE__ */ O("div", { className: `reader-bar-tools is-${e}`, ref: p, role: "group", "aria-label": o ? "提问" : e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    k,
    b ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: b }) : null
  ] }) : null;
}
function pS(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function Tr({ close: e, ...t }) {
  var s, i;
  const n = Ve(), r = (s = t.book) != null && s.on ? t.book : null;
  if (!(n != null && n.toggleDocDark) && !t.spread && !t.book) return null;
  const o = t.spread && !t.spread.available ? "对照已经是两栏" : (i = t.spread) != null && i.on && !t.spread.fits && !r ? "这里太窄，先照单页排" : void 0, a = (c) => () => {
    c(), e == null || e();
  };
  return /* @__PURE__ */ O("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
    t.spread ? /* @__PURE__ */ h(
      ft,
      {
        name: e ? "双页" : void 0,
        note: o,
        className: "reader-react-hud-btn reader-react-hud-spread",
        "aria-pressed": t.spread.on && t.spread.available && !r ? "true" : "false",
        "aria-label": "双页",
        title: r ? "双页：换回上下滚，一行放两页（S）" : pS(t.spread),
        disabled: !t.spread.available,
        onClick: a(t.spread.onToggle),
        children: /* @__PURE__ */ h(Dd, { ...ve, "aria-hidden": !0 })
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
        children: /* @__PURE__ */ h(Fd, { ...ve, "aria-hidden": !0 })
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
        children: n.docDark ? /* @__PURE__ */ h(Bd, { ...ve, "aria-hidden": !0 }) : /* @__PURE__ */ h(zd, { ...ve, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function ku({ mode: e = "compare", ...t }) {
  var d;
  const n = Ve(), r = t.userZoom ?? (n == null ? void 0 : n.userZoom) ?? Vn, o = t.onZoomChange ?? (n == null ? void 0 : n.onZoomChange) ?? (() => {
  }), a = (d = t.book) != null && d.on ? t.book : null, s = a ? Math.round(a.zoom * 100) : ph(r), i = a ? !a.shut && a.zoom > 0.86 : r > _c + 1e-3, c = a ? !a.shut && a.zoom < 3.99 : r < Sr - 1e-3, l = Gt(e, en()), u = a ? "恢复整本刚好放下" : l >= Sr ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）";
  return /* @__PURE__ */ O("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
    /* @__PURE__ */ h(
      J,
      {
        className: "reader-react-hud-btn",
        "aria-label": "缩小",
        disabled: !i,
        onClick: () => a ? a.onZoom(-1) : o(On(r, -1)),
        children: /* @__PURE__ */ h(fc, { ...ve, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ O(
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
        onClick: () => a ? a.onZoom(1) : o(On(r, 1)),
        children: /* @__PURE__ */ h(hc, { ...ve, "aria-hidden": !0 })
      }
    )
  ] });
}
function Su({ currentPage: e, pageTo: t = e, numPages: n, onGoToPage: r, onPress: o, title: a = "点击输入页码跳转", ...s }) {
  const [i, c] = L(!1), [l, u] = L(`${e}`);
  D(() => {
    i || u(`${Math.min(Math.max(e, 1), Math.max(n, 1))}`);
  }, [e, n, i]);
  const d = () => {
    if (c(!1), !r || n <= 0)
      return;
    const f = Number(`${l}`.trim());
    r(Wc(f, n));
  };
  return i ? /* @__PURE__ */ O(
    "form",
    {
      className: "reader-react-hud-page-form",
      onSubmit: (f) => {
        f.preventDefault(), d();
      },
      children: [
        /* @__PURE__ */ h(
          Pr,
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
        /* @__PURE__ */ O("span", { className: "reader-react-hud-page-suffix", children: [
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
const gS = 14;
function yS(e, t, n) {
  return t + 2 * (Math.max(e, n) + gS);
}
function bS(e, t, n, r = 2) {
  if (e < r && (t[e] ?? 0) > n) return e + 1;
  for (let o = 0; o < e; o += 1) {
    const a = t[o];
    if (a !== void 0 && a <= n) return o;
  }
  return e;
}
function Tu(e, t, n = "reader-bottombar", r = 2) {
  const [o, a] = L(0), s = R([]);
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
    s.current[o] = yS(u("start"), u("center"), u("end")), a(bS(o, s.current, l.clientWidth, r));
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
function wS(e) {
  var m;
  const t = Ve(), n = Yn(), { mode: r = "compare", modeControls: o } = e, a = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, s = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, i = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), c = (m = e.book) != null && m.on ? e.book : null, l = R(null), u = R(null), d = Tu(l, c ? "book" : "pages"), f = /* @__PURE__ */ h(ku, { mode: r, userZoom: e.userZoom, onZoomChange: e.onZoomChange, book: e.book });
  return /* @__PURE__ */ O("footer", { className: "reader-bottombar", ref: l, "data-reader-hud": "true", "data-fit": d, "data-reader-book-open": c ? "true" : void 0, children: [
    /* @__PURE__ */ O("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        vu,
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
    /* @__PURE__ */ O("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ O("div", { className: "reader-react-hud-group", "aria-label": "页码", children: [
        c ? /* @__PURE__ */ h(J, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: a <= 1 ? "合上书（←）" : "往前翻（←）", disabled: c.shut, onClick: () => c.onTurn(-1), children: /* @__PURE__ */ h(Zo, { ...ve, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ h(Su, { currentPage: a, pageTo: c == null ? void 0 : c.pageTo, numPages: s, onGoToPage: i }),
        c ? /* @__PURE__ */ h(J, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: c.shut ? "翻开（→）" : "往后翻（→）", disabled: !c.shut && c.pageTo >= s, onClick: () => c.onTurn(1), children: /* @__PURE__ */ h(dc, { ...ve, "aria-hidden": !0 }) }) : null
      ] }),
      c == null ? void 0 : c.tray,
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      d < 1 ? /* @__PURE__ */ h(Tr, { spread: e.spread, book: e.book }) : null,
      d < 2 ? f : null
    ] }),
    /* @__PURE__ */ O("div", { className: "reader-bottombar-end", children: [
      d ? /* @__PURE__ */ h(Hn.Provider, { value: { part: "bar" }, children: e.toolsSlot }) : e.toolsSlot,
      d ? /* @__PURE__ */ h(hl, { children: (w) => /* @__PURE__ */ O(xe, { children: [
        d > 1 ? f : null,
        /* @__PURE__ */ h(Tr, { spread: e.spread, book: e.book, close: w }),
        /* @__PURE__ */ h(Hn.Provider, { value: { part: "more", close: w }, children: e.toolsSlot }),
        /* @__PURE__ */ h(ft, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
          var b, p;
          w(), (p = (b = u.current) == null ? void 0 : b.querySelector("button")) == null || p.click();
        }, children: /* @__PURE__ */ h(Qo, { ...ve, "aria-hidden": !0 }) })
      ] }) }) : null,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", ref: u, children: /* @__PURE__ */ h(yu, {}) })
    ] })
  ] });
}
const $i = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, vS = [];
function Eu({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ O("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ O(J, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ h(ea, { ...ve, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ h("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function kS({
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
  const m = ((I = Ve()) == null ? void 0 : I.regions) ?? vS, w = W(() => mp(m, s), [m, s]), [b, p] = L(-1);
  D(() => p(-1), [s]);
  const k = R(null), g = R(null), y = R(n);
  y.current = n, D(() => {
    if (c) return;
    const P = (x) => {
      var N, _;
      const M = x.target;
      !M || (N = g.current) != null && N.contains(M) || (_ = M.closest) != null && _.call(M, ".reader-finder-toggles, [data-finder-toggle]") || y.current();
    }, A = (x) => {
      x.key === "Escape" && y.current();
    };
    return document.addEventListener("pointerdown", P, !0), document.addEventListener("keydown", A), () => {
      document.removeEventListener("pointerdown", P, !0), document.removeEventListener("keydown", A);
    };
  }, [c]);
  const v = R(null);
  D(() => {
    var P;
    e === "search" && ((P = k.current) == null || P.focus());
  }, [e, i]), D(() => {
    var P, A, x;
    e === "search" && b >= 0 && ((x = (A = (P = v.current) == null ? void 0 : P.querySelector('[aria-current="true"]')) == null ? void 0 : A.scrollIntoView) == null || x.call(A, { block: "nearest" }));
  }, [e, b]);
  const S = (P) => {
    const A = w[P];
    A && (p(P), r(A.itemId));
  }, E = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], T = E.includes(e) ? e : "search";
  return /* @__PURE__ */ O("aside", { ref: g, className: "reader-finder", "data-finder-tab": T, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${$i[T]}`, children: [
    /* @__PURE__ */ O("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: E.map((P) => /* @__PURE__ */ O(J, { className: "reader-finder-tab", role: "tab", "aria-selected": T === P, onClick: () => t(P), children: [
        $i[P],
        P === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, P)) }),
      /* @__PURE__ */ h(J, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(ht, { ...ve, "aria-hidden": !0 }) })
    ] }),
    T === "bookmarks" ? l : T === "visited" ? u : T === "issues" ? d : null,
    T !== "search" ? null : /* @__PURE__ */ O(xe, { children: [
      /* @__PURE__ */ O("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          Pr,
          {
            ref: k,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (P) => a(P.target.value),
            onKeyDown: (P) => {
              Qc(P.nativeEvent) || (P.key === "Enter" ? (P.preventDefault(), S(pp(b, w.length, P.shiftKey))) : P.key === "Escape" && (P.preventDefault(), c ? P.currentTarget.blur() : n())), P.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: w.length === 0 ? "没有找到" : `${b >= 0 ? `第 ${b + 1} / ` : ""}${w.length >= 200 ? "200+ 处，只列前 200 处" : `${w.length} 处`}${b < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: v, className: "reader-finder-list", children: w.map((P, A) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ O(J, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": A === b ? "true" : void 0, onClick: () => S(A), children: [
        /* @__PURE__ */ O("span", { className: "reader-finder-entry-text", children: [
          P.snippet.slice(0, P.at),
          /* @__PURE__ */ h("mark", { children: P.snippet.slice(P.at, P.at + P.length) }),
          P.snippet.slice(P.at + P.length)
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: P.page })
      ] }) }, P.itemId)) })
    ] })
  ] });
}
function xu(e, t = []) {
  for (const n of e)
    t.push(n), xu(n.children, t);
  return t;
}
const SS = 24, Sn = 28, Oi = 15;
function Mu(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function TS(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: xu(o.children).map((a) => ({ id: a.id, title: a.title, page: a.page, depth: a.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, a = n[n.length - 1];
    r.level > 1 && a ? a.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function Pu(e, t) {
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
function ES(e, t) {
  const n = Mu(e) > SS, r = Math.max(1, Math.ceil(e.length / Sn)), o = [];
  if (e.forEach((i, c) => {
    const l = i.id === t.chapterId;
    if (!(c % r !== 0 && !l) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : l ? "chapter" : "" }), !(n && !l)))
      for (const u of i.children)
        u.depth > 2 && !l || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= Sn) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(Sn / 2)), o.length - Sn);
  return o.slice(s, s + Sn);
}
function xS(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
function MS({ start: e, from: t, x: n, left: r, right: o, pages: a }) {
  const s = n < t ? t - r : o - t, i = s > 0 ? Math.min(1, Math.abs(n - t) / s) : 1, c = n < t ? e - i * (e - 1) : e + i * (a - e);
  return Math.min(Math.max(Math.round(c), 1), Math.max(a, 1));
}
function Rn(e, t, n) {
  return t > 1 ? (Math.min(Math.max(e, 1), t) - 1) / (t - 1) * n : 0;
}
function PS(e, t) {
  const n = t / Math.max(e - 1, 1);
  return [1, 2, 5, 10, 20, 50, 100].find((r) => r * n >= 5) ?? 200;
}
function RS(e, t, n, r) {
  const i = e.flatMap(({ id: u, title: d, page: f }) => f === null ? [] : [{ id: u, title: d, x: Rn(f, n, r) }]), c = i.findIndex((u) => u.id === t), l = c < 0 ? null : { ...i[c], width: Math.min(180, r) };
  return l && (l.x = Math.max(0, Math.min(l.x, r - Math.min(l.width, l.title.length * 14)))), i.flatMap((u, d) => {
    var p;
    if (l && d === c) return [{ ...l, current: !0 }];
    const f = ((p = i[d + 1]) == null ? void 0 : p.x) ?? r, m = l && d < c ? Math.min(f, l.x) : f, w = Math.min(180, m - u.x - 12), b = l && d > c && u.x < l.x + Math.min(l.width, l.title.length * 14) + 12;
    return w < 44 || b ? [] : [{ ...u, width: w, current: !1 }];
  });
}
const IS = 7, Di = 14;
function AS({ from: e, start: t, pages: n, chapters: r, bookmarkScope: o, onDone: a }) {
  const s = R(null), [i, c] = L(0), [l, u] = L(t), { bookmarks: d } = zr(o);
  Ce(() => {
    var g;
    c(((g = s.current) == null ? void 0 : g.clientWidth) ?? 0);
  }, []);
  const f = R(a);
  f.current = a;
  const m = R(t);
  D(() => {
    var T;
    const g = (T = s.current) == null ? void 0 : T.getBoundingClientRect(), y = (I) => {
      g && (m.current = MS({ start: t, from: e, x: I.clientX, left: g.left, right: g.right, pages: n }), u(m.current));
    }, v = () => f.current(m.current), S = () => f.current(null), E = (I) => {
      I.key === "Escape" && (I.preventDefault(), I.stopPropagation(), f.current(null));
    };
    return window.addEventListener("pointermove", y), window.addEventListener("pointerup", v), window.addEventListener("pointercancel", S), window.addEventListener("keydown", E, !0), () => {
      window.removeEventListener("pointermove", y), window.removeEventListener("pointerup", v), window.removeEventListener("pointercancel", S), window.removeEventListener("keydown", E, !0);
    };
  }, [e, t, n]);
  const w = W(() => {
    const g = PS(n, i);
    let y = "";
    for (let v = 1; v <= n; v += g) y += `M${Rn(v, n, i).toFixed(1)} 0v${IS}`;
    return y;
  }, [n, i]), b = W(
    () => r.map((g) => g.page === null ? "" : `M${Rn(g.page, n, i).toFixed(1)} 0v${Di}`).join(""),
    [r, n, i]
  ), { chapterId: p } = W(() => Pu(r, l), [r, l]), k = W(() => RS(r, p, n, i), [r, p, n, i]);
  return /* @__PURE__ */ O("div", { className: "reader-ruler", children: [
    /* @__PURE__ */ h("output", { className: "reader-ruler-page", style: { minWidth: `${String(n).length * 0.58}em` }, children: l }),
    /* @__PURE__ */ O("div", { className: "reader-ruler-scale", ref: s, children: [
      /* @__PURE__ */ O("svg", { className: "reader-ruler-ticks", width: i, height: Di, "aria-hidden": !0, children: [
        /* @__PURE__ */ h("path", { d: w }),
        /* @__PURE__ */ h("path", { className: "reader-ruler-chapter-ticks", d: b })
      ] }),
      d.filter((g) => g.page <= n).map((g) => /* @__PURE__ */ h("span", { className: "reader-ruler-flag", style: { left: Rn(g.page, n, i) }, "aria-hidden": !0 }, g.page)),
      k.map((g) => /* @__PURE__ */ h("span", { className: "reader-ruler-chapter", "data-current": g.current ? "true" : void 0, style: { left: g.x, maxWidth: g.width }, children: g.title }, g.id)),
      /* @__PURE__ */ h("span", { className: "reader-ruler-cursor", style: { left: Rn(l, n, i) }, "aria-hidden": !0 })
    ] })
  ] });
}
const NS = [];
function Ru(e) {
  var n;
  const t = ((n = Ve()) == null ? void 0 : n.regions) ?? NS;
  return W(() => TS(e, dp(t)), [e, t]);
}
function Fi({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a, called: s = !1, onCalledChange: i }) {
  var N;
  const c = ((N = Yn()) == null ? void 0 : N.currentPage) ?? 1, l = Ru(e), u = W(() => Pu(l, c), [l, c]), d = W(() => ES(l, u), [l, u]), f = Mu(l), [m, w] = L(""), b = W(() => xS(l, m), [l, m]), [p, k] = L(() => /* @__PURE__ */ new Set()), g = R(null), y = R(!1), v = () => {
    u.chapterId && !p.has(u.chapterId) && k((_) => new Set(_).add(u.chapterId)), y.current = !0;
  };
  D(() => {
    (r || o || s) && v();
  }, [r, o, s]);
  const S = R(null), E = R(i);
  if (E.current = i, D(() => {
    if (!s) return;
    const _ = (B) => {
      var X, ee, re;
      const Y = B.target;
      !((X = S.current) != null && X.contains(Y)) && !((ee = Y.closest) != null && ee.call(Y, "[data-toc-key]")) && ((re = E.current) == null || re.call(E, !1));
    }, F = (B) => {
      var Y;
      B.key === "Escape" && ((Y = E.current) == null || Y.call(E, !1));
    };
    return document.addEventListener("pointerdown", _, !0), document.addEventListener("keydown", F), () => {
      document.removeEventListener("pointerdown", _, !0), document.removeEventListener("keydown", F);
    };
  }, [s]), Ce(() => {
    var _, F, B;
    y.current && (y.current = !1, (B = (F = (_ = g.current) == null ? void 0 : _.querySelector('[aria-current="location"]')) == null ? void 0 : F.scrollIntoView) == null || B.call(F, { block: "center" }));
  }), !l.length) return null;
  const T = (_) => k((F) => {
    const B = new Set(F);
    return B.has(_) ? B.delete(_) : B.add(_), B;
  }), I = (_, F) => {
    k((B) => B.has(F) ? B : new Set(B).add(F)), _.itemId ? n(_.itemId) : _.page !== null && t(_.page), s && (i == null || i(!1));
  }, P = !!m.trim(), A = (_, F) => /* @__PURE__ */ O(
    J,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(_.depth, 3),
      "aria-current": _.id === u.nodeId ? "location" : void 0,
      disabled: !_.itemId && _.page === null,
      title: _.page === null ? "这条书签没有指到页" : `${_.title}（第 ${_.page} 页）`,
      onClick: () => I(_, F),
      children: [
        /* @__PURE__ */ h("span", { className: "reader-toc-title", children: _.title }),
        _.page !== null ? /* @__PURE__ */ O("span", { className: "reader-toc-page", children: [
          "p.",
          _.page
        ] }) : null
      ]
    }
  ), x = r ? "取消固定" : "固定在左边", M = /* @__PURE__ */ O(xe, { children: [
    /* @__PURE__ */ O("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ h(J, { className: "reader-toc-pin", "aria-label": x, title: x, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ h(Hd, { ...Re, "aria-hidden": !0 }) : /* @__PURE__ */ h(Ud, { ...Re, "aria-hidden": !0 }) })
    ] }),
    f > Oi ? /* @__PURE__ */ O("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(ea, { ...Re, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        Pr,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: m,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (_) => w(_.target.value),
          onKeyDown: (_) => {
            _.stopPropagation(), _.key === "Escape" && (m ? w("") : (_.currentTarget.blur(), r && !o && (a == null || a(!1))));
          }
        }
      ),
      m ? /* @__PURE__ */ h(J, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => w(""), children: /* @__PURE__ */ h(ht, { ...Wn, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: g, children: b.length ? b.map((_) => {
      const F = P || p.has(_.id);
      return /* @__PURE__ */ O("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ O("div", { className: "reader-toc-chapter-row", children: [
          _.children.length ? /* @__PURE__ */ h(
            J,
            {
              className: "reader-toc-caret",
              "aria-expanded": F,
              "aria-label": `${F ? "收起" : "展开"}「${_.title}」`,
              onClick: () => T(_.id),
              children: F ? /* @__PURE__ */ h(pc, { ...mo, "aria-hidden": !0 }) : /* @__PURE__ */ h(jd, { ...mo, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          A(_, _.id)
        ] }),
        F ? _.children.map((B) => /* @__PURE__ */ h("div", { children: A(B, _.id) }, B.id)) : null
      ] }, _.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h("nav", { className: "reader-toc-dock", "aria-label": "目录", children: M }) : /* @__PURE__ */ O(
    "nav",
    {
      ref: S,
      className: "reader-toc-minimap",
      "aria-label": "目录",
      "data-pinned": r || s ? "true" : void 0,
      onPointerEnter: r ? void 0 : v,
      onKeyDown: (_) => {
        r && _.key === "Escape" && (a == null || a(!1));
      },
      onFocus: (_) => {
        !r && !_.currentTarget.contains(_.relatedTarget) && v();
      },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${f} 条（移上去或按 Tab 展开）`, children: d.map((_) => /* @__PURE__ */ h("span", { className: "reader-toc-bar", "data-kind": _.kind, "data-state": _.state || void 0, "aria-hidden": !0 }, _.id)) }),
        /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": f <= Oi ? "true" : void 0, children: M })
      ]
    }
  );
}
const _S = 72, Bi = 900, LS = 1200, CS = 600, zi = { open: !0, near: !1, keyboard: !1, flash: "" };
function $S(e, t) {
  return t - e < _S;
}
function OS(e, t) {
  const n = e.near || e.keyboard;
  switch (t) {
    case "near":
      return { state: { ...e, open: !0, near: !0, flash: "" }, wait: null };
    case "away":
      return e.near ? { state: { ...e, near: !1 }, wait: e.keyboard ? null : Bi } : { state: e };
    case "focus":
      return { state: { ...e, open: !0, keyboard: !0 }, wait: null };
    case "blur":
      return e.keyboard ? { state: { ...e, keyboard: !1 }, wait: e.near ? null : Bi } : { state: e };
    case "read":
      return n || e.flash ? { state: e } : { state: { ...e, open: !1 }, wait: null };
    case "mode":
      return n ? { state: e } : { state: { ...e, open: !0, flash: e.open && e.flash !== "show" ? "keep" : "show" }, wait: LS };
    case "tap":
      return { state: { ...e, open: !0, flash: "" }, wait: null };
    case "outside":
      return n ? { state: e } : { state: { ...e, open: !1, flash: "" }, wait: null };
    case "timeout":
      return { state: { ...e, open: n || e.flash === "keep", flash: "" }, wait: null };
  }
}
function DS(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function FS(e, t) {
  const [n, r] = L(zi.open), o = R(zi), a = R(null), s = C((c) => {
    const l = OS(o.current, c);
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
    }, w = (E) => {
      if (E.buttons && m(), E.pointerType === "touch") return;
      const T = $S(E.clientY, u);
      T !== o.current.near && s(T ? "near" : "away");
    }, b = (E) => {
      E.pointerType !== "touch" && s("away");
    }, p = (E) => {
      E.target instanceof Element && E.target.classList.contains("reader-react-scroll-shell") && performance.now() - f < CS && s("read");
    }, k = (E) => {
      E.pointerType !== "mouse" && !c.contains(E.target) && s("outside");
    }, g = (E) => {
      E.target instanceof Element && DS(E.target) && s("focus");
    }, y = (E) => {
      E.relatedTarget instanceof Node && c.contains(E.relatedTarget) || s("blur");
    }, v = () => s("blur"), S = { capture: !0, passive: !0 };
    for (const E of ["wheel", "touchmove", "keydown", "pointerdown"]) window.addEventListener(E, m, S);
    return l.addEventListener("scroll", p, S), l.addEventListener("pointerenter", d), l.addEventListener("pointermove", w, { passive: !0 }), l.addEventListener("pointerleave", b), l.addEventListener("pointerdown", k), c.addEventListener("focusin", g), c.addEventListener("focusout", y), c.addEventListener("pointerdown", v), window.addEventListener("resize", d), () => {
      a.current !== null && window.clearTimeout(a.current), a.current = null;
      for (const E of ["wheel", "touchmove", "keydown", "pointerdown"]) window.removeEventListener(E, m, S);
      l.removeEventListener("scroll", p, S), l.removeEventListener("pointerenter", d), l.removeEventListener("pointermove", w), l.removeEventListener("pointerleave", b), l.removeEventListener("pointerdown", k), c.removeEventListener("focusin", g), c.removeEventListener("focusout", y), c.removeEventListener("pointerdown", v), window.removeEventListener("resize", d);
    };
  }, [e, s]);
  const i = R(t);
  return D(() => {
    i.current !== t && (i.current = t, s("mode"));
  }, [t, s]), { open: n, tap: C(() => s("tap"), [s]) };
}
const BS = 5, zS = 350;
function HS(e, t) {
  const n = Zt.map(({ id: o }) => o), r = n.indexOf(e);
  return [...n.slice(r + 1), ...n.slice(0, r)].find((o) => !t(o)) ?? e;
}
function US(e) {
  var be, le, oe;
  const { mode: t, documentReady: n, onModeChange: r, liveTranslation: o = null, bookmarkScope: a, spread: s, book: i, finder: c, toc: l } = e, u = Ve(), d = Yn(), f = (d == null ? void 0 : d.currentPage) ?? 1, m = (d == null ? void 0 : d.numPages) ?? 0, w = e.sourceViewOnly ?? (u == null ? void 0 : u.sourceViewOnly) ?? !1, b = Ru(l.bookmarks), p = Lr().map((Z) => {
    var ie;
    return (ie = Z.contribution.book) == null ? void 0 : ie.ink;
  }).find(Boolean) ?? null, k = p != null && p.tool ? p : null, g = R(null), y = R(null), v = R(null), { open: S, tap: E } = FS(g, t), T = Tu(y, k ? "pens" : "line", "reader-line", 3), [I, P] = L(null), A = R(null), x = R(!1), M = R(void 0), N = R(!1), _ = () => {
    A.current = null, clearTimeout(M.current), M.current = setTimeout(() => {
      x.current = !1;
    }, zS);
  }, F = {
    onPointerDown: (Z) => {
      var ie, ae;
      N.current = Z.pointerType !== "mouse", x.current = !1, !(Z.button || m < 2) && (A.current = { x: Z.clientX }, (ae = (ie = Z.currentTarget).setPointerCapture) == null || ae.call(ie, Z.pointerId));
    },
    onPointerMove: (Z) => {
      !A.current || x.current || Math.abs(Z.clientX - A.current.x) < BS || (x.current = !0, P({ from: A.current.x, start: Math.min(Math.max(f, 1), m) }));
    },
    onPointerUp: _,
    onPointerCancel: _
  }, B = () => x.current ? !0 : !N.current || S || k || T > 2 ? !1 : (E(), !0), Y = (Z) => dl({ id: Z, documentReady: n, sourceViewOnly: w, liveTranslationAvailable: !!o }), X = HS(t, Y), ee = T < 2 ? /* @__PURE__ */ h("div", { className: "reader-line-views", role: "tablist", "aria-label": "阅读工作区", children: Zt.map(({ id: Z, label: ie }) => /* @__PURE__ */ O("span", { className: "reader-line-view-group", children: [
    /* @__PURE__ */ h(
      J,
      {
        className: "reader-line-view",
        role: "tab",
        "aria-selected": t === Z,
        title: Y(Z) ? `${ie} 需要文档任务` : void 0,
        disabled: Y(Z),
        onClick: () => r(Z),
        children: ie
      }
    ),
    Z === "compare" ? e.compareExtra : null
  ] }, Z)) }) : /* @__PURE__ */ O("div", { className: "reader-line-views", "aria-label": "阅读工作区", children: [
    /* @__PURE__ */ h(
      J,
      {
        className: "reader-line-view",
        "aria-selected": !0,
        "aria-label": `现在看${(be = Zt.find(({ id: Z }) => Z === t)) == null ? void 0 : be.label}，点一下换成${(le = Zt.find(({ id: Z }) => Z === X)) == null ? void 0 : le.label}`,
        disabled: X === t,
        onClick: () => r(X),
        children: (oe = Zt.find(({ id: Z }) => Z === t)) == null ? void 0 : oe.label
      }
    ),
    t === "compare" ? e.compareExtra : null
  ] }), re = b.length ? void 0 : "这本书没有目录", ue = (Z) => /* @__PURE__ */ h(
    ft,
    {
      name: Z ? "目录" : void 0,
      note: re,
      className: "reader-react-hud-btn",
      "aria-label": "目录",
      "aria-pressed": l.open,
      title: re ?? "目录",
      disabled: !!re,
      "data-toc-key": "",
      onClick: () => {
        l.onToggle(), Z == null || Z();
      },
      children: /* @__PURE__ */ h(Wd, { ...ve, "aria-hidden": !0 })
    }
  ), G = (Z) => /* @__PURE__ */ h(vu, { scope: a, currentPage: f, numPages: m, regions: u == null ? void 0 : u.regions, close: Z }), de = /* @__PURE__ */ h(ku, { mode: t });
  return /* @__PURE__ */ O(xe, { children: [
    /* @__PURE__ */ O("div", { className: "reader-line-notice", children: [
      /* @__PURE__ */ h(fl, { liveTranslation: o, completion: e.completion }),
      e.notice
    ] }),
    /* @__PURE__ */ O(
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
          k ? /* @__PURE__ */ h("div", { className: "reader-line-pens", role: "group", "aria-label": "画笔", children: /* @__PURE__ */ h(Sa, { ink: k }) }) : null,
          /* @__PURE__ */ O("div", { className: "reader-line-row", ref: y, children: [
            /* @__PURE__ */ h("div", { className: "reader-line-start", children: k ? /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: k.undo, children: /* @__PURE__ */ h(Go, { ...ve, "aria-hidden": !0 }) }) : /* @__PURE__ */ O(xe, { children: [
              /* @__PURE__ */ O("div", { className: "reader-line-group", children: [
                e.start,
                T < 3 ? ue() : null,
                T < 3 ? /* @__PURE__ */ h(Eu, { open: c.open, onToggle: c.onToggle, issueCount: c.issueCount }) : null,
                T < 3 ? G() : null
              ] }),
              ee,
              T < 1 ? /* @__PURE__ */ h(Tr, { spread: s, book: i }) : null,
              T < 2 ? de : null
            ] }) }),
            /* @__PURE__ */ h("div", { className: "reader-line-center", children: /* @__PURE__ */ h(Su, { currentPage: f, numPages: m, onGoToPage: u == null ? void 0 : u.goToPage, onPress: B, title: "点一下输页码，按住左右拖着找", ...F }) }),
            /* @__PURE__ */ O("div", { className: "reader-line-end", children: [
              k ? /* @__PURE__ */ h(J, { className: "reader-line-view", "aria-selected": !0, title: "放下笔（Esc）", onClick: () => k.setTool(null), children: "放下" }) : /* @__PURE__ */ O(xe, { children: [
                /* @__PURE__ */ h(Hn.Provider, { value: T ? { part: "bar" } : null, children: /* @__PURE__ */ h(It, { place: "bottom" }) }),
                T < 3 ? /* @__PURE__ */ h(It, { place: "side", active: e.panel }) : null,
                T ? /* @__PURE__ */ h(hl, { children: (Z) => /* @__PURE__ */ O(Hn.Provider, { value: { part: "more", close: Z }, children: [
                  T > 1 ? de : null,
                  T > 2 ? /* @__PURE__ */ O(xe, { children: [
                    ue(Z),
                    /* @__PURE__ */ h(
                      ft,
                      {
                        name: "搜索",
                        note: c.issueCount ? `待改 ${c.issueCount} 处` : void 0,
                        className: "reader-react-hud-btn",
                        "aria-pressed": !!c.open,
                        onClick: () => {
                          c.onToggle(), Z();
                        },
                        children: /* @__PURE__ */ h(ea, { ...ve, "aria-hidden": !0 })
                      }
                    ),
                    G(Z)
                  ] }) : null,
                  /* @__PURE__ */ h(Tr, { spread: s, book: i, close: Z }),
                  /* @__PURE__ */ h(It, { place: "bottom" }),
                  T > 2 ? /* @__PURE__ */ h(It, { place: "side", active: e.panel }) : null,
                  /* @__PURE__ */ h(Uo, {}),
                  /* @__PURE__ */ h(ft, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
                    var ie, ae;
                    Z(), (ae = (ie = v.current) == null ? void 0 : ie.querySelector("button")) == null || ae.click();
                  }, children: /* @__PURE__ */ h(Qo, { ...ve, "aria-hidden": !0 }) })
                ] }) }) : null
              ] }),
              /* @__PURE__ */ O("div", { className: "reader-line-group", children: [
                k || T ? null : /* @__PURE__ */ h(Uo, {}),
                /* @__PURE__ */ h("div", { className: "reader-react-hud-help", ref: v, children: /* @__PURE__ */ h(yu, {}) })
              ] })
            ] })
          ] }),
          I ? /* @__PURE__ */ h(
            AS,
            {
              from: I.from,
              start: I.start,
              pages: m,
              chapters: b,
              bookmarkScope: a,
              onDone: (Z) => {
                P(null), A.current = null, Z !== null && Z !== I.start && (u == null || u.goToPage(Z));
              }
            }
          ) : null
        ]
      }
    )
  ] });
}
function Hi(e) {
  var t, n;
  return Dc(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function jS(e) {
  const [t, n] = L(() => ({
    scope: e,
    panel: Hi(je(e))
  }));
  D(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Hi(je(e))
    });
  }, [e]), D(() => {
    t.scope === e && $t(t.scope, {
      assistantPanel: t.panel,
      // 旧的自由两栏布局已经没有写入者了，恢复时只当迁移来源读一次。
      splitLayout: null
    });
  }, [t, e]);
  const r = C((o) => {
    n((a) => ({
      scope: a.scope,
      panel: typeof o == "function" ? o(a.panel) : o
    }));
  }, []);
  return { panel: t.panel, scope: t.scope, setPanel: r };
}
const qo = "download-toast";
function WS({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const a = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ O("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ O("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ h("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ h("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ h("div", { className: "download-toast-track", children: /* @__PURE__ */ h("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${a}%` } }) }),
    /* @__PURE__ */ h("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function qS(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: a = NaN,
    tone: s = "progress"
  } = e;
  if (!t) {
    po.dismiss(qo);
    return;
  }
  po.custom(
    () => /* @__PURE__ */ h(WS, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: qo, duration: 1 / 0 }
  );
}
function KS() {
  const e = C((t) => {
    t && (t.setState = qS, t.hide = () => po.dismiss(qo));
  }, []);
  return /* @__PURE__ */ O(xe, { children: [
    /* @__PURE__ */ h(ef, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Ui = { itemId: null, origin: null };
function VS() {
  let e = Ui;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? Ui : { itemId: n, origin: r };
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
const XS = 0.06, YS = 600;
function JS(e, t, n) {
  return t > 0 && e + t * XS < n;
}
function GS(e, t) {
  const [n, r] = L(!1), o = R(0);
  return Ce(() => {
    const a = e.current, s = a == null ? void 0 : a.parentElement;
    if (!a || !s) return;
    const i = () => {
      const l = s.getBoundingClientRect();
      if (a.hasAttribute("data-tight") || (o.current = l.right - a.getBoundingClientRect().left), s.querySelector(":scope > .reader-book")) {
        r(l.width <= YS);
        return;
      }
      const u = [...s.querySelectorAll(Ar())].slice(-3).map((f) => f.getBoundingClientRect()), d = Math.max(...u.map((f) => f.right));
      u.length && r(JS(l.right - d, u[0].width, o.current));
    };
    if (i(), typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(i);
    c.observe(s);
    for (const l of s.querySelectorAll(`.${oa}, .${jt}`)) c.observe(l);
    return () => c.disconnect();
  }, [e, t]), n;
}
const ZS = 300;
function QS({ active: e }) {
  const t = Ve(), n = R(null), r = GS(n, [t == null ? void 0 : t.userZoom, t == null ? void 0 : t.spread, t == null ? void 0 : t.mountSource, t == null ? void 0 : t.mountTranslated, t == null ? void 0 : t.shellWidth, !!(t != null && t.toggleDocDark)].join()), [o, a] = L(!1), s = R(void 0), i = R(!1), c = r && !o;
  return D(() => {
    if (!r || !o) return;
    const d = () => a(!1), f = (w) => {
      var b;
      (b = n.current) != null && b.contains(w.target) || d();
    }, m = (w) => {
      w.key === "Escape" && d();
    };
    return document.addEventListener("pointerdown", f, !0), document.addEventListener("keydown", m), () => {
      clearTimeout(s.current), document.removeEventListener("pointerdown", f, !0), document.removeEventListener("keydown", m);
    };
  }, [r, o]), /* @__PURE__ */ O(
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
        }, ZS));
      } : void 0,
      onClick: (d) => {
        i.current && o && d.target.closest("button:not([aria-expanded])") && a(!1);
      },
      children: [
        c ? /* @__PURE__ */ h(J, { className: "reader-side-rail-grip", "aria-label": "面板和下载", title: "面板和下载", "aria-expanded": !1, onClick: () => a(!0), children: /* @__PURE__ */ h(Zo, { ...ve, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ O("div", { className: "reader-side-rail-body", children: [
          /* @__PURE__ */ h(It, { place: "side", active: e }),
          /* @__PURE__ */ h("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
          /* @__PURE__ */ h(Uo, {})
        ] })
      ]
    }
  );
}
function eT(e) {
  const [t, n] = L([]);
  return D(() => {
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
function tT(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const nT = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, rT = ["failed", "content", "layout"];
function oT(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function aT(e, t, n) {
  const r = eT(e), [o, a] = L(-1);
  D(() => a(-1), [r]);
  const s = C((c) => {
    const l = r[c];
    !l || !n || (a(c), n(l.readerItemId));
  }, [r, n]), i = R({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, D(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || oT(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: m } = i.current, w = tT(u, d, f, l.shiftKey);
      w < 0 || (l.preventDefault(), m(w));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: s };
}
function sT(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function iT(e) {
  var r, o;
  if (e.shiftKey || sT(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Ac}`)) && !ln(t)) return null;
  const n = Number((o = (r = va(e).target) == null ? void 0 : r.closest(`[${_e}]`)) == null ? void 0 : o.getAttribute(_e)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function cT({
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
  }, [e, t]), Ce(() => {
    const c = o.current;
    if (!c) return;
    const l = c.getBoundingClientRect().right - (globalThis.innerWidth - 8);
    l > 0 && (c.style.left = `${Math.max(8, c.offsetLeft - l)}px`);
  }, [e]), !e) return null;
  const a = 380, s = Math.max(8, Math.min(e.x, (globalThis.innerWidth || a) - a - 8)), i = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (n.length ? 40 : 0)));
  return /* @__PURE__ */ O("div", { ref: o, className: "reader-ink-menu", style: { left: s, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ h("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((c) => /* @__PURE__ */ O(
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
    r.map((c) => /* @__PURE__ */ h(xr, { children: c.render({ page: e.page, close: t }) }, c.id))
  ] });
}
function ji({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ h("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ O("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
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
const Iu = "retainpdf:reader:doc-theme:v1", Wi = "data-reader-doc";
function Au() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function lT(e = Au()) {
  try {
    return (e == null ? void 0 : e.getItem(Iu)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function uT(e, t = Au()) {
  try {
    t == null || t.setItem(Iu, e);
  } catch {
  }
}
function qi(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(Wi, "dark") : t.removeAttribute(Wi));
}
function dT() {
  const [e, t] = L(() => lT());
  D(() => {
    qi(e);
  }, [e]), D(() => () => qi("light"), []);
  const n = C(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return uT(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function fT({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = zr(e, t);
  return a.length ? /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-bookmark-list", children: a.map((i) => /* @__PURE__ */ O("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ O(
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
function hT({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ O("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    rT.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ O("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ O("h4", { children: [
          nT[o],
          /* @__PURE__ */ h("span", { children: a.length })
        ] }),
        /* @__PURE__ */ h("ol", { children: a.map(({ issue: s, index: i }) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ O(J, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ h("span", { className: "reader-issues-title", children: s.title }),
          /* @__PURE__ */ O("span", { className: "reader-issues-page", children: [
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
function mT(e, t) {
  let n = "";
  const r = (o) => {
    for (const a of o)
      a.page != null && a.page <= t && (n = a.title), r(a.children);
  };
  return r(e), n;
}
function pT(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function gT({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ O("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((a) => {
      const s = mT(t, a.page);
      return /* @__PURE__ */ h("li", { className: a.page === n ? "is-current" : "", children: /* @__PURE__ */ O(
        J,
        {
          className: "reader-finder-entry reader-visited-entry",
          "data-reader-peek": "",
          "aria-current": a.page === n ? "location" : void 0,
          onClick: () => r(a),
          children: [
            /* @__PURE__ */ O("span", { className: "reader-finder-entry-text", children: [
              s || `第 ${a.page} 页`,
              /* @__PURE__ */ O("span", { className: "reader-visited-meta", children: [
                a.source === "跳走前" ? "跳走前在读" : `从${a.source}`,
                " · ",
                pT(a.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: a.page })
          ]
        }
      ) }, `${a.page}:${a.at}`);
    }) })
  ] });
}
function yT({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: a, setFinder: s, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: m } = e, w = Ve(), b = Yn(), p = (b == null ? void 0 : b.currentPage) ?? 1, k = n.issues.length;
  return /* @__PURE__ */ h(xe, { children: a ? /* @__PURE__ */ h(
    kS,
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
        fT,
        {
          scope: t,
          regions: w == null ? void 0 : w.regions,
          currentPage: p,
          numPages: (b == null ? void 0 : b.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        gT,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: p,
          onVisit: (g) => {
            r.mark("去过"), r.restore(g);
          }
        }
      ) : void 0,
      issuesPane: k ? /* @__PURE__ */ h(hT, { nav: n }) : void 0,
      issueCount: k
    }
  ) : null });
}
function bT({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ h(xe, { children: n ? /* @__PURE__ */ h(
    n0,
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
function wT(e) {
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
const vT = 720;
function kT(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= vT;
}
function ST(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function TT(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = L(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = wT({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = Mm({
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
    d.current !== e.viewStateKey && Im({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function ET(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = Pm(e.liveTranslation), i = C(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [c, l] = L(null);
  D(() => {
    a === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = c !== e.viewStateKey && Am({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: a
  }), d = W(() => r.sourcePaneToggle ? /* @__PURE__ */ h(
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
function xT() {
  const [e] = L(Ty), t = Ly(e), n = Ry(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function MT(e, t, n) {
  const r = R(e);
  D(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function PT(e, t, {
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
  goToPage: b
}) {
  const { session: p, panes: k } = e, g = R(e.currentPage);
  g.current = e.currentPage;
  const y = C(() => g.current, []), v = W(() => ({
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
    goToPage: b ?? e.goToPage,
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
    b,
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
  ]), { contributionStore: S, contributions: E, reserveRight: T } = t, I = W(() => Ey(E), [E]), P = W(() => Iy(E), [E]), A = W(() => Py(E), [E]), x = W(() => xy(E), [E]), M = My(E);
  return { readerApi: v, contributionStore: S, contributions: E, pageLayers: I, compareVersion: P, textMarks: A, menuSections: x, pointerTakenId: M, reserveRight: T };
}
function RT() {
  try {
    return Je().translationEdit ?? null;
  } catch {
    return null;
  }
}
const IT = "这本书正在处理（翻译或排版），处理完才能改。", AT = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function NT({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = RT(), s = `${e || ""}`.trim(), i = !!(a && s && r), c = bp(s), l = !t || Cn(t), u = Ep(n), [d, f] = L(""), [m, w] = L(null), [b, p] = L(() => /* @__PURE__ */ new Map()), [k, g] = L(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [y, v] = L(() => /* @__PURE__ */ new Map()), [S, E] = L({ phase: "idle" }), T = R({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  D(() => {
    w(null), T.drafts.clear(), T.generation.current = null, v(/* @__PURE__ */ new Map()), E({ phase: "idle" });
  }, [s]), D(() => {
    if (f(""), !i || c || !a) return;
    let F = !1;
    return a.resolveOwnerJobId(s).then((B) => {
      F || f(`${B || s}`.trim() || s);
    }).catch(() => {
      F || f(s);
    }), () => {
      F = !0;
    };
  }, [i, c, a, s]), D(() => {
    if (p(/* @__PURE__ */ new Map()), !a || !d || !u || !l) return;
    let F = !1;
    return a.fetchRevisions(d).then((B) => {
      F || p(xp(B, u));
    }).catch(() => {
    }), () => {
      F = !0;
    };
  }, [a, d, u, l]);
  const I = S.phase === "running" && S.seenActive;
  D(() => {
    if (S.phase === "running") {
      if (!l) {
        I || E({ phase: "running", seenActive: !0 });
        return;
      }
      I && E(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [S.phase, I, l, t]);
  const P = W(() => {
    const F = new Map(b);
    if (k.renderedAt === u)
      for (const [B, Y] of k.edits) F.set(B, Y);
    return F;
  }, [b, k, u]), A = C((F) => {
    const B = `${F || ""}`.trim();
    B && w({ itemId: B, page: wp(B) });
  }, []), x = C(() => w(null), []), M = C((F, B) => {
    g((Y) => {
      const X = new Map(Y.renderedAt === u ? Y.edits : []);
      return X.set(F, B), { renderedAt: u, edits: X };
    }), v((Y) => new Map(Y).set(F, (Y.get(F) || 0) + 1));
  }, [u]), N = C(async () => {
    if (!(!a || !s || S.phase === "submitting" || S.phase === "running")) {
      E({ phase: "submitting" });
      try {
        await a.rerender(s), E({ phase: "running", seenActive: !1 }), await o();
      } catch (F) {
        E({ phase: "failed", message: (F == null ? void 0 : F.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, S.phase, o]), _ = c ? AT : !l || S.phase === "running" || S.phase === "submitting" ? IT : "";
  return W(() => ({
    available: i,
    blockedReason: _,
    port: a,
    ownerJobId: d,
    target: m,
    select: A,
    close: x,
    memory: T,
    pendingEdits: P,
    savedCounts: y,
    markSaved: M,
    rerender: S,
    startRerender: N
  }), [i, _, a, d, m, A, x, T, P, y, M, S, N]);
}
function _T(e, t) {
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
function LT(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = NT({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, c = r.regions, l = a.memory.drafts, u = C((f, m) => {
    Yc(c, f) && (t === "source" && i("compare"), m != null && m.trim() && l.set(f, m), s(f));
  }, [c, s, t, i, l]);
  _T(a.available ? u : null, n);
  const d = W(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [m, w] of a.savedCounts) f.set(m, (f.get(m) || 0) + w);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const CT = "reader-finder-input";
function $T(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function OT(e, t = typeof window > "u" ? null : window) {
  D(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!$T(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(CT) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const Nu = "retainpdf.reader.sidebar.v1", DT = ["search", "bookmarks", "visited", "issues"], FT = 900;
function BT() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Nu)) || "{}");
    return { tab: DT.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function zT(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Nu, JSON.stringify(e));
  } catch {
  }
}
function HT() {
  const e = `(min-width: ${FT}px)`, [t, n] = L(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function UT(e, t) {
  const [n] = L(BT), [r, o] = L(null), [a, s] = L(n.tab), c = HT(), l = C((E) => {
    o(E), E && s(E);
  }, []);
  D(() => {
    zT({ tab: r || a });
  }, [r, a]);
  const u = C(() => o((E) => E ? null : a), [a]), d = C((E) => {
    o((T) => T === E ? null : E), s(E);
  }, []), [f, m] = L(""), [w, b] = L("");
  D(() => {
    const E = f.replace(/\s+/gu, " ").trim(), T = window.setTimeout(() => b(E), E ? 150 : 0);
    return () => window.clearTimeout(T);
  }, [f]);
  const [p, k] = L(0), g = C(() => {
    l("search"), k((E) => E + 1);
  }, [l]);
  OT(g);
  const y = C(() => {
    c || o(null);
  }, [c]), v = C((E) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: E }), y();
  }, [e.jumpToAnchor, y, t]), S = C((E) => {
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
    jumpFromFinder: v,
    jumpToPageFromFinder: S
  };
}
const jT = 1500, WT = 30, qT = 450, Ki = { back: [], forward: [], visited: [] };
function _u(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, WT);
}
function KT(e, t, n) {
  const r = _u(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function VT(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: a, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: a }
  };
}
function XT(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function YT({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = L(Ki), a = R({ shellEl: e, pane: t, history: r });
  a.current = { shellEl: e, pane: t, history: r };
  const s = R(0), i = R(0), c = R(null);
  D(() => {
    o(Ki), s.current = 0;
  }, [n]), D(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = C(() => tn(a.current.shellEl, a.current.pane), []), u = C((b) => Ot(a.current.shellEl, b, "auto", a.current.pane), []), d = C((b) => {
    if (i.current) return;
    const p = l();
    if (!p) return;
    const k = Date.now(), g = k - s.current < jT;
    s.current = k, o((y) => KT(y, { ...p, at: k, source: "跳走前" }, g)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const y = l();
      y && !i.current && o((v) => ({ ...v, visited: _u(v.visited, { ...y, at: Date.now(), source: b }) }));
    }, qT);
  }, [l]), f = C((b, p) => (...k) => {
    d(b), p(...k);
  }, [d]), m = C((b) => {
    const p = l();
    if (!p) return !1;
    const k = VT(a.current.history, { ...p, at: Date.now(), source: "跳走前" }, b);
    return !k || !u(k.to) ? !1 : (s.current = 0, o(k.history), !0);
  }, [l, u]);
  D(() => {
    const b = (p) => {
      !p.altKey || p.metaKey || p.ctrlKey || p.shiftKey || p.defaultPrevented || p.key !== "ArrowLeft" && p.key !== "ArrowRight" || XT(p.target) || m(p.key === "ArrowLeft" ? "back" : "forward") && p.preventDefault();
    };
    return window.addEventListener("keydown", b), () => window.removeEventListener("keydown", b);
  }, [m]);
  const w = C(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: m, here: l, restore: u, pause: w };
}
const JT = 250, GT = 6, ZT = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function QT(e) {
  const [t, n] = L(null), r = R(e);
  return r.current = e, D(() => {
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
      const k = (y = (g = p.target) == null ? void 0 : g.closest) == null ? void 0 : y.call(g, ZT);
      k && (k.classList.contains("reader-xref") && p.preventDefault(), a = { x: p.clientX, y: p.clientY, target: k }, l(), o = window.setTimeout(() => {
        var E, T;
        o = null;
        const v = r.current.here();
        if (!a || !v) return;
        const S = r.current.pause();
        s = { from: v, release: S }, n(v.page), (T = (E = window.getSelection) == null ? void 0 : E.call(window)) == null || T.removeAllRanges(), a.target.click();
      }, JT));
    }, f = (p) => {
      !a || s || Math.hypot(p.clientX - a.x, p.clientY - a.y) > GT && (l(), a = null);
    }, m = () => {
      s ? u() : (l(), a = null);
    }, w = (p) => {
      i && (i = !1, p.preventDefault(), p.stopPropagation());
    }, b = (p) => {
      p.key === "Escape" && s && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", m, !0), window.addEventListener("pointercancel", m, !0), window.addEventListener("blur", m), window.addEventListener("click", w, !0), window.addEventListener("keydown", b, !0), () => {
      l(), c != null && window.clearTimeout(c), s == null || s.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", m, !0), window.removeEventListener("pointercancel", m, !0), window.removeEventListener("blur", m), window.removeEventListener("click", w, !0), window.removeEventListener("keydown", b, !0);
    };
  }, []), { peekingFrom: t };
}
function eE({ page: e }) {
  return e ? /* @__PURE__ */ O("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function tE(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Cc(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function nE(e, t) {
  return t === null || e !== t;
}
function rE(e, t) {
  const { boot: n } = e, r = R(null), o = R(null);
  D(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = je(e.viewStateKey), s = tE({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: en()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      nE(e.mode, o.current) && (o.current = null, $t(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const oE = [];
function aE(e) {
  const { sessionFiles: t } = e, [n, r] = L({}), o = R({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = C((p, k) => {
    r((g) => ({ ...g, [k]: { url: o.current[k], nodes: p } }));
  }, []), s = W(() => {
    const p = n.source;
    if (p && p.url === t.sourceUrl && p.nodes.length) return p.nodes;
    const k = n.translated;
    return k && k.url === t.translatedUrl && k.nodes.length ? k.nodes : oE;
  }, [n, t.sourceUrl, t.translatedUrl]), i = R({}), [c, l] = L(0), u = C((p, k) => {
    i.current[k] = { url: o.current[k], pdf: p }, l((g) => g + 1);
  }, []), [d, f] = L(null), m = C((p) => f(p), []), w = C(() => f(null), []);
  D(() => f(null), [e.viewStateKey]);
  const b = W(() => {
    const p = (k, g) => {
      const y = i.current[k];
      return y && y.url === g ? y.pdf : null;
    };
    return { source: p("source", t.sourceUrl), translated: p("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: m, closeZoom: w, zoomDocuments: b };
}
const Lu = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], Ha = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], Ax = (e) => {
  var t;
  return ((t = Lu.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, Nx = (e) => {
  var t;
  return ((t = Ha.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, sE = sa.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ O(xe, { children: [
    /* @__PURE__ */ h("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), Vi = Lu.map(({ key: e, label: t }) => ({ value: e, label: t })), Xi = Ha.map(({ key: e, label: t }) => ({ value: e, label: t }));
function iE({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
  const [a, s] = L(!1), i = R(null);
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
  }, [a]), /* @__PURE__ */ O("div", { ref: i, className: "reader-book-paper", children: [
    /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": a, "aria-pressed": a, onClick: () => s((c) => !c), children: /* @__PURE__ */ h(qd, { ...ve, "aria-hidden": !0 }) }),
    a ? /* @__PURE__ */ O("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ h(Ur, { label: "纸", value: e, options: sE, columns: sa.length, onChange: t }),
      /* @__PURE__ */ O("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ h(Ur, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: Vi, columns: Vi.length, onChange: (c) => o({ window: c }) }),
        /* @__PURE__ */ h(Ur, { label: "灯", value: r ? n.lamp : "", options: Xi, columns: Xi.length, onChange: (c) => o({ lamp: c }) })
      ] })
    ] }) : null
  ] });
}
function Cu() {
  const e = Lr();
  return W(() => {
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
const cE = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function lE({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: a, light: s, onLight: i, paper: c, onPaper: l, shut: u, onShut: d }) {
  const { ink: f, notes: m } = Cu();
  return f ? /* @__PURE__ */ O("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ h(Sa, { ink: f, titles: cE }),
    t || !m ? null : /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => a(!o), children: /* @__PURE__ */ h(Yo, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ h(Go, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ h(Kd, { ...ve, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ h(Vd, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(iE, { paper: c, onPaper: l, light: s, lit: n, onLight: i }),
    /* @__PURE__ */ h(J, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ h(Xd, { ...ve, "aria-hidden": !0 }) })
  ] }) : null;
}
const uE = 120, Yi = 12, dE = [
  ".reader-workspace-start",
  ".reader-workspace-tabs",
  ".reader-side-rail",
  ".reader-book-tray",
  ".reader-bottombar",
  ".reader-bottombar-start",
  ".reader-bottombar-center",
  ".reader-bottombar-end"
].join(", ");
function fr(e, t, n) {
  let r = 0;
  for (let o = 0; o < e.length; o++) {
    const [a, s] = e[o], [i, c] = e[(o + 1) % e.length], l = Math.sign((i - a) * (n - s) - (c - s) * (t - a));
    if (l && r && l !== r) return !1;
    r || (r = l);
  }
  return r !== 0;
}
function fE(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > Yi && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > Yi) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, a = e.top + (e.bottom - e.top) * r / 8;
    if (fr(t, o, e.top) || fr(t, o, e.bottom) || fr(t, e.left, a) || fr(t, e.right, a)) return !0;
  }
  return !1;
}
function hE(e, t, n) {
  const r = () => e.querySelectorAll(dE);
  let o;
  const a = () => {
    o = void 0;
    const s = n();
    if (!s) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, fE(f, s.book, s.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(a, uE));
    },
    stop: () => {
      clearTimeout(o);
      for (const s of r()) s.removeAttribute("data-over");
    }
  };
}
const mE = 5, ao = [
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
], Ji = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };
function pE({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: a, sheet: s, onSheet: i, onFrame: c }) {
  const l = R(null), u = R(null), d = s ? "pad" : Fr(t);
  D(() => {
    const v = () => {
      var E, T;
      const S = new Map((((E = e.current) == null ? void 0 : E.desk.spots()) ?? []).map((I) => [I.key, I]));
      for (const I of ((T = l.current) == null ? void 0 : T.querySelectorAll("[data-desk]")) ?? []) {
        const P = S.get(I.dataset.desk ?? "");
        if (I.hidden = !P, !P) continue;
        const A = `translate(${(P.x - P.w / 2).toFixed(1)}px, ${(P.y - P.h / 2).toFixed(1)}px) rotate(${P.turn.toFixed(3)}rad)`;
        I.style.transform !== A && Object.assign(I.style, { transform: A, width: `${P.w.toFixed(1)}px`, height: `${P.h.toFixed(1)}px` });
      }
    };
    return v(), c(v);
  }, [c, e, a]), D(() => {
    var v;
    return (v = e.current) == null ? void 0 : v.desk.lay(a);
  }, [e, a]), D(() => {
    var v, S;
    (v = e.current) == null || v.desk.hold(d), (t == null ? void 0 : t.tool) === "pen" && d !== t.color && ((S = e.current) != null && S.desk.on) && t.setColor("danger");
  }, [e, d, t]), D(() => {
    const v = () => {
      var A;
      const E = l.current;
      if (!E) return;
      const [T, I, P] = Lo("var(--bg)", E);
      (A = e.current) == null || A.desk.dress(Object.fromEntries(Dr.map((x) => [x, Lo(`var(--${x})`, E)])), T + I + P < 300);
    };
    v();
    const S = new MutationObserver(v);
    return S.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), () => S.disconnect();
  }, [e]);
  const f = (v) => {
    if (v === "lamp" || v === "shade") {
      o();
      return;
    }
    if (v === "pad") {
      i(!s);
      return;
    }
    i(!1), t && Dl(t, v === "cup" ? null : v);
  }, m = (v) => {
    const S = l.current.getBoundingClientRect();
    return [v.clientX - S.left, v.clientY - S.top];
  }, w = (v) => (S) => {
    var A;
    const E = (A = e.current) == null ? void 0 : A.desk;
    if (S.button > 0 || !E) return;
    S.currentTarget.setPointerCapture(S.pointerId);
    const [T, I] = m(S), P = E.footOf(v);
    u.current = { thing: v, x: T, y: I, dx: P[0] - T, dy: P[1] - I, moved: !1 };
  }, b = (v) => {
    var I, P, A;
    const S = u.current, [E, T] = m(v);
    if (!S || !v.buttons) {
      const x = g(v.currentTarget.dataset.desk ?? "", [E, T]);
      v.currentTarget.title = y(x), (I = e.current) == null || I.desk.hover(x);
      return;
    }
    !S.moved && Math.hypot(E - S.x, T - S.y) < mE || (S.moved = !0, (P = l.current) == null || P.setAttribute("data-dragging", "true"), (A = e.current) == null || A.desk.drag(S.thing, E + S.dx, T + S.dy));
  }, p = () => {
    var v, S, E;
    (v = l.current) == null || v.removeAttribute("data-dragging"), (S = u.current) != null && S.moved && ((E = e.current) == null || E.desk.settle(u.current.thing));
  }, k = (v) => () => {
    const S = u.current;
    u.current = null, S != null && S.moved || f(S ? g(v, [S.x, S.y]) : v);
  }, g = (v, [S, E]) => {
    var T, I;
    return ((T = ao.find((P) => P.key === v)) == null ? void 0 : T.thing) === "cup" ? ((I = e.current) == null ? void 0 : I.desk.penAt(S, E)) ?? v : v;
  }, y = (v) => {
    var S;
    return v === "lamp" || v === "shade" ? `${n ? Ji[r][1] : Ji[r][0]}（按住能挪）` : d && (v === d || v === "cup") ? "放回去（Esc）" : ((S = ao.find((E) => E.key === v)) == null ? void 0 : S.title) ?? "";
  };
  return /* @__PURE__ */ h("div", { ref: l, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: ao.filter(({ thing: v }) => v === "pad" ? a : t || v === "lamp").map(({ key: v, thing: S, label: E }) => {
    var I;
    const T = S === "lamp";
    return /* @__PURE__ */ h(
      J,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": v,
        "aria-label": v === "lamp" ? (I = Ha.find((P) => P.key === r)) == null ? void 0 : I.label : E || void 0,
        "aria-hidden": E ? void 0 : !0,
        tabIndex: E ? void 0 : -1,
        "aria-pressed": T ? n : v === "cup" ? void 0 : d === v,
        title: y(v),
        onPointerDown: w(S),
        onPointerMove: b,
        onPointerUp: p,
        onPointerCancel: p,
        onPointerLeave: () => {
          var P;
          return (P = e.current) == null ? void 0 : P.desk.hover(null);
        },
        onClick: k(v)
      },
      v
    );
  }) });
}
function gE({ stage: e, onFrame: t }) {
  var u;
  const n = (u = Ve()) == null ? void 0 : u.regions, [r, o] = L(null);
  if (D(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [a, s, i, c] = r.line, l = wu(n, r.page);
  return /* @__PURE__ */ O("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ h("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - a, c - s), transform: `translate(${a}px, ${s}px) rotate(${Math.atan2(a - i, c - s)}rad)` } }),
    /* @__PURE__ */ O("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ h("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      l ? /* @__PURE__ */ h("span", { children: l }) : null
    ] })
  ] });
}
function yE({ stage: e, bookmarks: t, onFrame: n }) {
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
const Ue = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, hr = 0.03, bE = 5e-3, so = { wide: 0.03, high: 0.034 }, $u = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', Ua = (e) => !e.source && !e.anchor.selectedText, wE = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function Ou(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const vE = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function Du(e, t, n = (Ue.wide - 2 * Ue.pad) / Ue.font, r = Ue.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(vE) ?? []) {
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
function Fu(e, t, n) {
  const r = (2 * Ue.pad + Math.max(Ue.minLines, t) * Ue.font * Ue.line) / n, o = e ?? { x: 1 - Ue.wide / 2 - 0.02, y: 0.04 };
  return { x: Un(o.x - Ue.wide / 2, 0, 1 - Ue.wide), y: Un(o.y, 0, 1 - r), w: Ue.wide, h: r };
}
function Bu(e, t, n) {
  const r = so.high / t;
  return { x: n ? 1 - so.wide : 0, y: Un(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: so.wide, h: r };
}
function kE({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: a = null, moved: s = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (s == null ? void 0 : s.id) === u.id;
    if (u.id === a || (d ? s.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!Ua(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: Bu(u.anchor.point, n, r), ...f });
      continue;
    }
    const m = Du(Ou(u.body), o), w = Fu(d ? s : u.anchor.point, m.length, n), b = c(u.id), p = b > 0 ? { up: b, box: { ...w, h: Math.max(bE / n, w.h * Math.cos(b * Math.PI / 2)) } } : { box: w, corner: { x: w.x + w.w - hr, y: w.y + w.h - hr / n, w: hr, h: hr / n } };
    l.push({ id: u.id, kind: "sheet", lines: m, ...p, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function SE(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: a }) => {
    const s = r === "tab" || a ? 0.012 : 0;
    return t >= o.x - s && t <= o.x + o.w + s && n >= o.y - s && n <= o.y + o.h + s;
  }) ?? null;
}
function TE({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function EE(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: Un(e.x, 0, 1), y: Un(e.y, 0, 1) },
    selectedText: ""
  };
}
let mr;
const pr = /* @__PURE__ */ new Map();
function zu(e) {
  const t = pr.get(e);
  if (t !== void 0) return t;
  if (mr ?? (mr = document.createElement("canvas").getContext("2d")), !mr) return [...e].length;
  mr.font = `100px ${$u}`;
  const n = mr.measureText(e).width / 100;
  return pr.size > 5e3 && pr.clear(), pr.set(e, n), n;
}
const Gi = 900;
class xE {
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
      this.host.insertBefore(a.slot, (s == null ? void 0 : s.slot) ?? null), a.slot.style.left = `${o % 2 * (Gi + 40)}px`, a.pieces = PE(a.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = Gi / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), a = document.createElement("div");
    a.className = "reader-book-flat-page", a.setAttribute(_e, `${t}`), a.setAttribute(Ne, this.pane), a.style.width = `${o.width}px`, a.style.height = `${o.height}px`;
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
    return i ? { node: i.node, offset: RE(i.node, o.slot.getBoundingClientRect().left + a) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [a, s] = ME(o.node.data, o.offset);
    return { start: { node: o.node, offset: a }, end: { node: o.node, offset: s } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function ME(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: a, isWordLike: s } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < a + o.length) return s === !1 && !o.trim() ? [a, a] : [a, a + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function Zi(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function PE(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const a = o.parentElement.getBoundingClientRect();
    a.width < 0.5 || n.push({ node: o, left: a.left - t.left, top: a.top - t.top, right: a.right - t.left, bottom: a.bottom - t.top });
  }
  return n;
}
function RE(e, t) {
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
const IE = 420, io = 3, co = 9, Hu = 5, AE = 16, NE = 28, _E = 34, Qi = (e) => e.pointerType === "mouse" ? Hu : AE;
class LE {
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
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], Qi(t))) {
      Jt(), this.doing = { kind: "edge", id: s, down: t };
      return;
    }
    const c = this.stage.inTheAir && !i || this.stage.pointers.size ? null : this.stage.spotAt(t.clientX, t.clientY);
    if (c && (o != null && o.sheet)) {
      Jt(), this.doing = { kind: "stick", id: s };
      return;
    }
    const l = c && !a ? o == null ? void 0 : o.at(c) : null;
    if (c && l) {
      Jt(), this.doing = { kind: "note", id: s, note: l, flip: !!l.up || TE(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
      return;
    }
    if (c && a && n) {
      if (Jt(), a === "eraser") {
        this.doing = { kind: "erase", id: s, strokes: [], highlights: [] }, this.erase(c);
        return;
      }
      if (a === "highlighter" && r && this.text.onText(c.page, c.x, c.y)) {
        const f = this.text.wordAt(c.page, c.x, c.y);
        if (f) {
          this.doing = { kind: "select", id: s, page: c.page, from: f, words: !0, mark: !0 }, lo(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: s, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: a, color: a === "highlighter" ? "gold" : n.color, width: Co[a], points: [[c.x, c.y]] } }, this.changed();
      return;
    }
    if (!a) {
      const f = t.pointerType !== "mouse" ? this.gripAt(t.clientX, t.clientY) : null;
      if (f) {
        this.doing = { kind: "select", id: s, ...f, words: !1, mark: !1 };
        return;
      }
    }
    const u = Jt(), d = c && !a && this.text.onText(c.page, c.x, c.y) ? this.text.caretAt(c.page, c.x, c.y) : null;
    if (c && d) {
      const f = { kind: "maybe", id: s, down: t, page: c.page, from: d, quiet: u };
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), IE)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > io && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? io : co)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "edge") {
      if (this.stage.pointEdge([t.clientX, t.clientY], Qi(t), NE) || !this.stage.hitPage(t.clientX, t.clientY)) return;
      this.doing = null, this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    if (n.kind === "stick" || n.kind === "idle" || n.kind === "cover") return;
    if (n.kind === "note") {
      const a = t.pointerType === "mouse" ? io : co;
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
        a.points = Hl(a.points, ec(r.x), ec(r.y)), this.changed();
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
      !r && o <= co && this.stage.onCover(t.clientX, t.clientY) && this.stage.unshut(), this.dragged = !0;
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
      n.mark && !r && o ? this.mark(o) : (n.mark || r) && Jt();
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
    if (n.pointEdge([t.clientX, t.clientY], Hu)) {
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
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, lo(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), a = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!a) return;
    const s = Zi(a.start, n.from.start) ? a.start : n.from.start, i = Zi(n.from.end, a.end) ? a.end : n.from.end;
    lo(s, i);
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
      const m = l.node.parentElement.getBoundingClientRect(), w = f.slot.getBoundingClientRect(), b = document.createRange();
      b.setStart(l.node, l.offset), b.collapse(!0);
      const p = b.getBoundingClientRect().left || m.right, k = this.stage.pointOf(f.page, (p - w.left) / f.width, ((l === a ? m.top : m.bottom) - w.top) / f.height);
      if (k && Math.hypot(k[0] - t, k[1] - n) < _E) return { page: f.page, from: { start: u, end: u } };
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
    const a = this.text.slotOf(t.page), s = zl(n.strokes, t.page, o, t.x, t.y, a ? a.height / a.width : 1.414);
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
const ec = (e) => Math.min(1, Math.max(0, e));
function lo(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function Jt() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const CE = 206, an = 10, Uu = 60;
function $E({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: a } = t, { open: s, draft: i, error: c, setError: l } = a;
  D(() => {
    if (!c || s) return;
    const m = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(m);
  }, [c, s, l]);
  const u = s ? a.notes.find((m) => m.id === s.id) ?? null : null, d = (s == null ? void 0 : s.id) === nn ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!s || !d) return c ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return s.editing ? /* @__PURE__ */ h(DE, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, s.id) : u ? /* @__PURE__ */ h(OE, { ...f, sheet: Ua(u), children: /* @__PURE__ */ h(kl, { note: u, anchor: d, editing: !1, notes: a, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function ju(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const a = r ? Fu(t.point, n, o) : Bu(t.point, o, e.onRightHand(t.page)), s = e.pointOf(t.page, a.x, a.y), i = e.pointOf(t.page, a.x + a.w, a.y);
  return s && i ? { x: s[0], y: s[1], w: Math.hypot(i[0] - s[0], i[1] - s[1]) } : null;
}
const Er = (e, t, n) => Math.max(t, Math.min(e, n));
function OE({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const a = R(null);
  return Ce(() => {
    const s = () => {
      const l = a.current, u = ju(e.current, t, Ue.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const m = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${Er(m, an, d.clientWidth - l.offsetWidth - an)}px`, l.style.top = `${Er(u.y, an, d.clientHeight - l.offsetHeight - Uu)}px`;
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
function DE({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: a, shown: s }) {
  const { state: i } = o, c = R(null), l = R(null), [u, d] = L((r == null ? void 0 : r.body) ?? ""), f = R(!1), m = R(!1), w = R(r);
  w.current = r;
  const b = R({ text: u, state: i, shown: s });
  b.current = { text: u, state: i, shown: s };
  const p = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: y, state: v } = b.current, S = y.trim();
    try {
      if (!r && S) {
        let { id: E } = await v.create(t, S);
        a.push({ undo: () => v.drop(E), redo: async () => {
          ({ id: E } = await v.create(t, S));
        } });
      } else r && !S ? await v.remove(r.id) : r && S !== r.body && await v.updateBody(r.id, S);
      m.current || v.close();
    } catch {
      f.current = !1;
    }
  }, k = R(p);
  k.current = p;
  const g = R(!1);
  return D(() => {
    s ? g.current = !0 : g.current && k.current();
  }, [s]), D(() => (m.current = !1, () => {
    var y;
    m.current = !0, b.current.text.trim() !== (((y = w.current) == null ? void 0 : y.body) ?? "") && k.current();
  }), []), Ce(() => {
    const y = l.current;
    y && (y.style.height = "0", y.style.height = `${y.scrollHeight}px`);
  }, [u]), Ce(() => {
    const y = Du(Ou((r == null ? void 0 : r.body) ?? ""), zu).length;
    let v = !0;
    const S = () => {
      var N, _, F;
      const I = c.current, P = I == null ? void 0 : I.parentElement, A = ju(e.current, t, y, !0);
      if (!I || !P || (I.style.visibility = A ? "" : "hidden", !A)) return;
      const x = Math.max(A.w, CE);
      if (I.style.width = `${x}px`, I.style.fontSize = `${x / Ue.wide * Ue.font}px`, I.style.left = `${Er(A.x + (A.w - x) / 2, an, P.clientWidth - x - an)}px`, I.style.top = `${Er(A.y, an, P.clientHeight - I.offsetHeight - Uu)}px`, !v) return;
      v = !1, I.style.setProperty("--from", `${A.w / x}`), (N = l.current) == null || N.focus({ preventScroll: !0 });
      const M = ((_ = l.current) == null ? void 0 : _.value.length) ?? 0;
      (F = l.current) == null || F.setSelectionRange(M, M);
    };
    S();
    const E = new ResizeObserver(S);
    c.current && E.observe(c.current);
    const T = n(S);
    return () => {
      E.disconnect(), T();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ O(
    "div",
    {
      ref: c,
      className: "reader-book-sticky",
      style: { fontFamily: $u },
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
          Vo,
          {
            ref: l,
            rows: Ue.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (y) => d(y.target.value),
            onBlur: (y) => {
              var v;
              (v = c.current) != null && v.contains(y.relatedTarget) || p();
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
        }, children: /* @__PURE__ */ h(Rr, { ...Wn, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const Wu = "retainpdf.reader.notes-up.v1", FE = 260;
function BE() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Wu)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function zE(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Wu, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function HE(e) {
  var p, k;
  const t = R(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, a = R(null), [s] = L(BE), i = R(/* @__PURE__ */ new Map()), c = C((g, y) => {
    if ((s.get(g) ?? 0) === y) return;
    cancelAnimationFrame(i.current.get(g) ?? 0);
    const v = s.get(g) ?? 0, S = performance.now(), E = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : FE, T = () => {
      const I = E ? Math.min(1, (performance.now() - S) / E) : 1, P = v + (y - v) * I * I * (3 - 2 * I);
      P > 0 ? s.set(g, P) : s.delete(g), I < 1 ? i.current.set(g, requestAnimationFrame(T)) : (i.current.delete(g), zE([...s.keys()])), t.current.refresh();
    };
    T();
  }, [s]);
  D(() => () => {
    for (const g of i.current.values()) cancelAnimationFrame(g);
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
    const g = (y) => {
      y.key !== "Escape" || Dn(y.target) || (y.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", g, !0), () => window.removeEventListener("keydown", g, !0);
  }, [r, o]);
  const f = !!((k = e.notes) != null && k.state.open && !e.notes.state.open.editing);
  D(() => {
    var y;
    if (!f) return;
    if (r) {
      (y = t.current.notes) == null || y.state.close();
      return;
    }
    const g = (v) => {
      var S;
      v.key !== "Escape" || v.defaultPrevented || Dn(v.target) || (v.preventDefault(), v.stopImmediatePropagation(), (S = t.current.notes) == null || S.state.close());
    };
    return window.addEventListener("keydown", g, !0), () => window.removeEventListener("keydown", g, !0);
  }, [f, r]);
  const m = C((g, y = () => !1) => {
    var I;
    const { notes: v, stage: S } = t.current, E = (I = S.current) == null ? void 0 : I.aspectOf(g);
    if (!v || !E) return [];
    const { open: T } = v.state;
    return kE({
      notes: v.state.notes,
      page: g,
      aspect: E,
      right: S.current.onRightHand(g),
      measure: zu,
      hidden: T != null && T.editing ? T.id : null,
      moved: a.current,
      up: (P) => s.get(P) ?? 0,
      pointed: v.pointed && y(v.pointed.serial) ? v.pointed : null
    });
  }, [s]), w = W(() => ({
    at: (g) => SE(m(g.page), g.x, g.y),
    leave: () => {
      var y, v, S;
      const g = (y = t.current.notes) == null ? void 0 : y.state;
      return g != null && g.open ? (g.open.editing ? (S = (v = document.activeElement) == null ? void 0 : v.blur) == null || S.call(v) : g.close(), !0) : !1;
    },
    open: (g) => {
      var S;
      const y = (S = t.current.notes) == null ? void 0 : S.state, v = y == null ? void 0 : y.notes.find((E) => E.id === g);
      v && y.setOpen({ id: g, editing: Ua(v) && !wE(v.body) });
    },
    flip: (g) => c(g, s.get(g) ? 0 : 1),
    stick: (g) => {
      const { notes: y, pane: v, setSheet: S } = t.current;
      S(!1), y == null || y.state.startDraft(EE(g, v, y.versionId));
    },
    drag: (g) => {
      a.current = g, t.current.refresh();
    },
    drop: () => {
      var P, A;
      const g = a.current, { notes: y, history: v } = t.current, S = g && ((P = y == null ? void 0 : y.state.notes.find((x) => x.id === g.id)) == null ? void 0 : P.anchor), E = g && ((A = m(g.page).find((x) => x.id === g.id)) == null ? void 0 : A.box);
      if (a.current = null, !g || !S || !E) {
        t.current.refresh();
        return;
      }
      const T = { ...S, page: g.page, itemId: null, point: { x: E.x + E.w / 2, y: E.y } }, I = (x) => {
        var M;
        return (M = t.current.notes) == null ? void 0 : M.state.move(g.id, x);
      };
      I(T), v.push({ undo: () => I(S), redo: () => I(T) });
    }
  }), [m, c, s]), b = C(() => t.current.notes ? { ...w, sheet: t.current.sheet } : null, [w]);
  return { on: m, forHand: b };
}
const tc = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), nc = 1600;
function uo(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function UE(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, a) => a + 1), r = await Promise.all(n.map(async (o) => {
    const { width: a, height: s } = (await e.getPage(o)).getViewport({ scale: 1 });
    return a / s;
  }));
  return r.sort((o, a) => o - a)[Math.floor(r.length / 2)];
}
function jE({ book: e }) {
  var ye, U;
  const t = ((ye = Yn()) == null ? void 0 : ye.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: a, lit: s, sheet: i, setSheet: c, toggleLamp: l, lamp: u, onDesk: d, onLight: f, onPage: m, onZoom: w, page: b, pageTo: p, paper: k, title: g, shut: y, onShut: v } = e, { bookmarks: S } = zr(e.scope), E = R(null), T = R(null), I = R(null), P = R(null), A = Cu(), x = R({ tools: A, history: a, pane: r });
  x.current = { tools: A, history: a, pane: r };
  const M = R(/* @__PURE__ */ new Set()), N = C((H) => (M.current.add(H), () => {
    M.current.delete(H);
  }), []), _ = R({ serial: 0, over: 0 }), F = R(null), B = R(null), Y = R(e.page);
  Y.current = e.page;
  const X = R(k);
  X.current = k;
  const ee = R(g);
  ee.current = g;
  const [re, ue] = L("loading"), G = C((H) => (H !== _.current.serial && (_.current = { serial: H, over: performance.now() + nc }, setTimeout(() => de.current(), nc + 20)), performance.now() < _.current.over), []), de = R(() => {
  }), { on: be, forHand: le } = HE({ notes: A.notes, ink: A.ink, pane: r, history: a, sheet: i, setSheet: c, stage: B, refresh: () => de.current() }), oe = C(() => {
    var q;
    const H = B.current, $ = F.current;
    if (!H || !$) return;
    const V = P.current, Q = T.current, ce = ((q = globalThis.getSelection) == null ? void 0 : q.call(globalThis)) ?? null, we = !!(Q && (ce != null && ce.rangeCount) && !ce.isCollapsed && Q.contains(ce.getRangeAt(0).startContainer)) ? Or(ce) : [], fe = V != null && V.marking ? "mark" : "pick";
    H.setMarks((te) => {
      var Pe, Fe;
      const he = be(te, G), Ee = x.current.tools.paint(te, x.current.pane).map((Te) => Te.kind === "highlight" && Te.pointed && !G(Te.pointed) ? { ...Te, pointed: void 0 } : Te);
      ((Pe = V == null ? void 0 : V.live) == null ? void 0 : Pe.page) === te && Ee.push({ kind: "stroke", id: `live-${V.live.stroke.points.length}`, ...V.live.stroke });
      const me = (Fe = we.find((Te) => Te.page === te)) == null ? void 0 : Fe.rects;
      if (!Ee.length && !me && !he.length) return null;
      const Se = !!(V != null && V.touch && !V.marking && we.length === 1), Le = JSON.stringify([
        Ee.map((Te) => Te.kind === "highlight" ? [Te.id, Te.pointed ?? 0, Te.rects.length] : [Te.id, Te.color, Te.points.length]),
        (me == null ? void 0 : me.map((Te) => [Te.x, Te.y, Te.w, Te.h].map((qe) => +qe.toFixed(5)))) ?? null,
        fe,
        Se,
        he
      ]);
      return { paints: Ee, notes: he, selection: me ? { rects: me, tone: fe, ends: Se } : null, key: Le };
    }, (te) => $l(`var(--${te})`, $));
  }, [be, G]);
  de.current = oe, D(() => {
    const H = F.current;
    if (!H || !n || t < 1) return;
    let $ = null, V = !1;
    ue("loading");
    const Q = tc(H.clientWidth), ce = new ResizeObserver(() => {
      Object.assign(Q, tc(H.clientWidth)), $ == null || $.resize();
    }), se = hE(E.current.parentElement, H, () => $ && {
      book: $.outline(),
      things: $.desk.spots().map(({ x: me, y: Se, w: Le, h: Pe }) => ({ left: me - Le / 2, right: me + Le / 2, top: Se - Pe / 2, bottom: Se + Pe / 2 }))
    }), we = () => $ == null ? void 0 : $.setBackground(getComputedStyle(H).backgroundColor), fe = new MutationObserver(we);
    (async () => {
      const [{ BookStage: me }, Se] = await Promise.all([import("./book-stage-DNTU6S5S.js"), UE(n, t)]);
      if (V) return;
      $ = B.current = new me({
        canvas: H,
        pdf: n,
        numPages: t,
        aspect: Se,
        room: Q,
        onPage: m,
        onZoom: w,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var Pe;
          return (Pe = E.current) == null ? void 0 : Pe.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const Pe of M.current) Pe();
          d(!!($ != null && $.desk.on)), $ && f({ lit: $.desk.lit, lamp: $.desk.lamp, window: $.desk.window }), se.check();
        },
        page: Y.current,
        onShut: v,
        paper: X.current,
        title: ee.current,
        bookId: e.scope,
        background: getComputedStyle(H).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const Le = I.current = new xE(T.current, x.current.pane, n);
      P.current = new LE($, Le, () => ({
        notes: le(),
        ink: x.current.tools.ink,
        marker: x.current.tools.marker,
        history: x.current.history,
        pane: x.current.pane
      }), oe), o.current = {
        goToPage: (Pe) => $ == null ? void 0 : $.goToPage(Pe),
        turn: (Pe) => $ == null ? void 0 : $.turn(Pe),
        zoomBy: (Pe) => $ == null ? void 0 : $.zoomBy(Pe),
        zoomReset: () => $ == null ? void 0 : $.zoomReset(),
        toggleLamp: () => $ == null ? void 0 : $.desk.toggleLamp(),
        setLight: (Pe) => $ == null ? void 0 : $.desk.setLight(Pe),
        toggleShut: () => ($ == null ? void 0 : $.phase) === "shut" || ($ == null ? void 0 : $.phase) === "closing" ? $.unshut() : $ == null ? void 0 : $.shut()
      }, $.reportAgain(), oe(), ce.observe(H), fe.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), ue("ready");
    })().catch((me) => {
      V || (console.warn("[reader] 书本没打开：", me), ue("failed"));
    });
    const q = (me) => {
      me.preventDefault();
      const { deltaX: Se, deltaY: Le, deltaMode: Pe, ctrlKey: Fe, metaKey: Te } = me;
      $ == null || $.wheel({ ...uo(me, H), deltaX: Se, deltaY: Le, deltaMode: Pe, ctrlKey: Fe, metaKey: Te });
    }, te = (me) => {
      var Le;
      if (me.defaultPrevented || me.metaKey || me.ctrlKey || me.altKey || me.shiftKey || me.key !== "ArrowLeft" && me.key !== "ArrowRight") return;
      const Se = me.target;
      (Le = Se == null ? void 0 : Se.closest) != null && Le.call(Se, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || Dn(Se) || (me.preventDefault(), $ == null || $.turn(me.key === "ArrowRight" ? 1 : -1));
    }, he = E.current;
    he == null || he.addEventListener("wheel", q, { passive: !1 });
    const Ee = he ? ll(he, () => {
      if (!($ != null && $.zoomed) || $.pointers.size) return null;
      const me = $.takeHold();
      return { move: (Se, Le) => $ == null ? void 0 : $.carry(me, Se, Le), cursor: $.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", te), () => {
      var me, Se;
      V = !0, ce.disconnect(), fe.disconnect(), se.stop(), he == null || he.removeEventListener("wheel", q), Ee == null || Ee(), window.removeEventListener("keydown", te), o.current = null, v(!1), (me = P.current) == null || me.drop(), P.current = null, (Se = I.current) == null || Se.clear(), I.current = null, B.current = null, $ == null || $.dispose();
    };
  }, [n, t, o, d, f, m, v, w, oe, le, e.scope]), D(() => {
    var H;
    re === "ready" && ((H = B.current) == null || H.setPaper(k));
  }, [re, k]), D(() => {
    var H;
    re === "ready" && ((H = B.current) == null || H.setTitle(g));
  }, [re, g]);
  const Z = (U = A.ink) == null ? void 0 : U.setTool;
  D(() => {
    var H, $, V;
    y && ((H = P.current) == null || H.drop(), Z == null || Z(null), c(!1), I.current && ((V = ($ = globalThis.getSelection) == null ? void 0 : $.call(globalThis)) == null || V.removeAllRanges()));
  }, [y, Z, c]), D(() => {
    var H;
    re === "ready" && ((H = I.current) == null || H.show(b === p ? [b] : [b, p]).catch(() => {
    }));
  }, [re, b, p, n]), D(oe, [oe, A, re]), D(() => {
    let H = 0;
    const $ = () => {
      cancelAnimationFrame(H), H = requestAnimationFrame(oe);
    };
    return document.addEventListener("selectionchange", $), () => {
      cancelAnimationFrame(H), document.removeEventListener("selectionchange", $);
    };
  }, [oe]), D(() => {
    const H = E.current;
    if (H)
      return Fw(H, {
        flatten: ($, V) => {
          var q, te;
          const Q = F.current, ce = Q == null ? void 0 : Q.getBoundingClientRect(), se = ce && ((q = B.current) == null ? void 0 : q.spotAt($ - ce.left, V - ce.top)), we = se && ((te = I.current) == null ? void 0 : te.slotOf(se.page));
          if (!we) return null;
          const fe = we.slot.getBoundingClientRect();
          return { target: we.slot, clientX: fe.left + se.x * fe.width, clientY: fe.top + se.y * fe.height };
        },
        project: ($) => {
          var q, te, he;
          const V = [...((q = T.current) == null ? void 0 : q.children) ?? []].find((Ee) => {
            const me = Ee.getBoundingClientRect();
            return $.left < me.right && $.right > me.left;
          }), Q = V && mn(V), ce = (te = F.current) == null ? void 0 : te.getBoundingClientRect();
          if (!Q || !ce) return null;
          const se = [];
          for (const Ee of [$.left, $.right])
            for (const me of [$.top, $.bottom]) {
              const Se = (he = B.current) == null ? void 0 : he.pointOf(Q.page, (Ee - Q.left) / Q.width, (me - Q.top) / Q.height);
              if (!Se) return null;
              se.push(Se);
            }
          const we = se.map((Ee) => Ee[0] + ce.left), fe = se.map((Ee) => Ee[1] + ce.top);
          return { left: Math.min(...we), right: Math.max(...we), top: Math.min(...fe), bottom: Math.max(...fe) };
        }
      });
  }, []), D(() => {
    const H = F.current, $ = (V) => {
      var Q;
      (Q = P.current) != null && Q.dragged && V.stopPropagation();
    };
    return H == null || H.addEventListener("click", $), () => H == null ? void 0 : H.removeEventListener("click", $);
  }, [n]);
  const ie = (H) => ($) => {
    var he;
    const V = P.current;
    if (!V || $.button > 0) return;
    if (H === "down" && $.currentTarget.setPointerCapture($.pointerId), $.pointerType === "touch") {
      const { clientX: Ee, clientY: me } = uo($, $.currentTarget);
      (he = B.current) == null || he.desk.point(H === "up" ? null : [Ee, me]);
    }
    const { pointerId: Q, pointerType: ce, buttons: se, width: we, height: fe, timeStamp: q, type: te } = $;
    V[H]({ pointerId: Q, pointerType: ce, buttons: se, width: we, height: fe, timeStamp: q, type: te, ...uo($, $.currentTarget) });
  };
  return /* @__PURE__ */ O("div", { ref: E, className: "reader-book", "data-reader-book": re, onPointerMoveCapture: (H) => {
    var V, Q;
    const $ = H.pointerType === "touch" ? null : (V = F.current) == null ? void 0 : V.getBoundingClientRect();
    $ && ((Q = B.current) == null || Q.desk.point([H.clientX - $.left, H.clientY - $.top]));
  }, onPointerLeave: () => {
    var H, $;
    !((H = A.ink) != null && H.tool) && !i && (($ = B.current) == null || $.desk.point(null));
  }, children: [
    /* @__PURE__ */ h(
      "canvas",
      {
        ref: F,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": y ? `书本，合着，读到第 ${e.page} 页` : `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: ie("down"),
        onMouseDown: (H) => {
          var $;
          ($ = P.current) != null && $.dragged && H.preventDefault();
        },
        onPointerMove: ie("move"),
        onPointerUp: ie("up"),
        onPointerCancel: ie("up"),
        onPointerLeave: () => {
          var H;
          return (H = P.current) == null ? void 0 : H.leave();
        }
      },
      gr(n)
    ),
    re === "ready" ? /* @__PURE__ */ h(yE, { stage: B, bookmarks: S, onFrame: N }, `flags-${gr(n)}`) : null,
    re === "ready" ? /* @__PURE__ */ h(pE, { stage: B, ink: A.ink, lit: s, lamp: u, onLamp: l, pad: !!A.notes, sheet: i, onSheet: c, onFrame: N }, `desk-${gr(n)}`) : null,
    re === "ready" ? /* @__PURE__ */ h(gE, { stage: B, onFrame: N }, `edge-${gr(n)}`) : null,
    re === "ready" && A.notes ? /* @__PURE__ */ h($E, { stage: B, notes: A.notes, history: a, pages: [b, p], onFrame: N }) : null,
    /* @__PURE__ */ h("div", { ref: T, className: "reader-book-flat" }),
    re === "ready" ? null : /* @__PURE__ */ h("p", { className: "reader-book-note", role: "status", children: re === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const fo = /* @__PURE__ */ new WeakMap();
let WE = 1;
function gr(e) {
  return e ? (fo.has(e) || fo.set(e, WE++), fo.get(e)) : 0;
}
function qE(e, t = "", n = "") {
  const [r, o] = L({ documentId: "", title: "" });
  D(() => {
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
  return (Ec(a) ? n : a).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function KE(e, t) {
  const n = R([]), r = R([]), o = R(Promise.resolve()), [, a] = L(0), s = C(() => a((m) => m + 1), []);
  D(() => {
    n.current = [], r.current = [], s();
  }, [t, s]);
  const i = C((m) => {
    n.current = [...n.current.slice(-49), m], r.current = [], s();
  }, [s]), c = C((m, w, b) => {
    const p = m.current.pop();
    p && (w.current.push(p), o.current = o.current.then(() => p[b]()).catch(() => {
    }), s());
  }, [s]), l = C(() => c(n, r, "undo"), [c]), u = C(() => c(r, n, "redo"), [c]);
  D(() => {
    if (!e) return;
    const m = (w) => {
      !(w.metaKey || w.ctrlKey) || w.altKey || w.key.toLowerCase() !== "z" || w.target instanceof Element && w.target.closest("input, textarea, select, [contenteditable='true']") || Dn(w.target) || !(w.shiftKey ? r : n).current.length || (w.preventDefault(), w.stopImmediatePropagation(), w.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", m, !0), () => window.removeEventListener("keydown", m, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return W(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const VE = 350, XE = 300, YE = 1200;
function JE({ documentId: e, jobTitle: t, persistenceKey: n, available: r, pane: o, documents: a, loadTranslatedPdf: s, currentPage: i, goToPage: c, handle: l }) {
  const [u, d] = L(() => {
    var $;
    return (($ = je(n)) == null ? void 0 : $.book) === !0;
  });
  D(() => {
    var $;
    return d((($ = je(n)) == null ? void 0 : $.book) === !0);
  }, [n]);
  const f = u && r, m = qE(f, e, t), [w, b] = L(() => {
    var $;
    return (($ = je(n)) == null ? void 0 : $.bookPaper) ?? ps;
  });
  D(() => {
    var $;
    return b((($ = je(n)) == null ? void 0 : $.bookPaper) ?? ps);
  }, [n]);
  const p = C(($) => {
    $t(n, { bookPaper: $ }), b($);
  }, [n]), [k, g] = L(i), y = R(k);
  y.current = k;
  const [v, S] = L(i), [E, T] = L(1), [I, P] = L(!1), [A, x] = L(!1), [M, N] = L("desk"), [_, F] = L("day"), [B, Y] = L(!1);
  D(() => Y(!1), [f, o, n]);
  const [X, ee] = L(!1), re = C(() => {
    var $;
    return ($ = l.current) == null ? void 0 : $.toggleShut();
  }, [l]), ue = C(() => {
    var $;
    return ($ = l.current) == null ? void 0 : $.toggleLamp();
  }, [l]), G = C(($) => {
    var V;
    return (V = l.current) == null ? void 0 : V.setLight($);
  }, [l]), de = C(($) => {
    x($.lit), N($.lamp), F($.window);
  }, []), be = KE(f, `${n}:${o}`), le = R({ page: i, goToPage: c, syncedAt: -1 / 0 });
  le.current.page = i, le.current.goToPage = c;
  const oe = R(void 0), Z = C(($) => {
    $ ? (g(le.current.page), T(1)) : oe.current && (clearTimeout(oe.current), oe.current = void 0, g((V) => (queueMicrotask(() => le.current.goToPage(V)), V))), $t(n, { book: $ }), d($);
  }, [n]), ie = C(() => Z(!u), [Z, u]), ae = C(($, V) => {
    g($), S(V);
    const Q = Tn($, "cover") === Tn(y.current, "cover");
    y.current = $, !Q && (clearTimeout(oe.current), oe.current = setTimeout(() => {
      oe.current = void 0, Tn($, "cover") !== Tn(le.current.page, "cover") && (le.current.syncedAt = performance.now(), le.current.goToPage($));
    }, VE));
  }, []);
  D(() => () => clearTimeout(oe.current), []), D(() => {
    if (!f) return;
    l.current || g(i);
    const $ = setTimeout(() => {
      var V;
      oe.current || performance.now() - le.current.syncedAt < YE || (V = l.current) == null || V.goToPage(i);
    }, XE);
    return () => clearTimeout($);
  }, [i, f, l]);
  const ye = a[o], [U, H] = L(null);
  return D(() => {
    if (H(null), !f || ye || o !== "translated") return;
    let $ = !1;
    return s().then((V) => {
      $ || H(V);
    }), () => {
      $ = !0;
    };
  }, [f, ye, o, s]), W(
    () => ({ on: f, title: m, pane: o, pdf: ye ?? U, page: k, pageTo: Math.max(k, v), zoom: E, desk: I, lit: A, sheet: B, setSheet: Y, shut: X, onShut: ee, toggleShut: re, scope: n, paper: w, setPaper: p, history: be, handle: l, setOn: Z, toggle: ie, toggleLamp: ue, onPage: ae, onZoom: T, onDesk: P, lamp: M, window: _, setLight: G, onLight: de }),
    [f, m, o, ye, U, k, v, E, I, A, B, X, re, n, w, p, be, l, Z, ie, ue, ae, M, _, G, de]
  );
}
const GE = ["ask"], ZE = ["ink"], QE = { crop: "截图：书本里还不能用" };
function ex() {
  const e = Bm(), { boot: t, panes: n, session: r } = e, o = YT({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: a } = o, s = QT(o), i = R(null), c = C((ke, Be, Et = "跳转") => {
    var Ga;
    a(Et), (Ga = i.current) == null || Ga.goToPage(ke), e.goToPage(ke, Be);
  }, [a, e.goToPage]), l = C((ke, Be, Et = "跳转") => {
    a(Et), e.jumpToAnchor({ block_id: ke }, Be);
  }, [a, e.jumpToAnchor]), u = C((ke) => c(ke, void 0, "目录"), [c]), d = C((ke) => l(ke, void 0, "目录"), [l]), f = C((ke) => c(ke, void 0, "页码"), [c]), m = jS(e.viewStateKey), w = m.panel, b = m.setPanel, p = w !== null, k = xT(), { reserveRight: g } = k, y = p || g > 0, v = w ? ik(w) : 0, S = p ? v : g, E = UT(e, a), { finder: T, findTerm: I } = E, P = !!T && E.pinned, [A, x] = L(!1), M = A && E.pinned, [N, _] = L(!1), F = C(() => {
    A ? x(!1) : _((ke) => !ke);
  }, [A]), B = C((ke) => {
    x(ke), _(!1);
  }, []), Y = C(() => {
    b(null);
  }, []);
  MT(g, w, Y);
  const { liveTranslationVisible: X, setLiveTranslationVisible: ee, paneComposition: re, liveToggles: ue, sourceViewOnly: G, visiblePdfMode: de } = TT(
    e,
    p,
    kT(e.shell.shellWidth, y || P || M)
  );
  rE(e, G);
  const be = w || (e.mode === "compare" ? "compare" : "reading"), { docDark: le, toggleDocDark: oe } = dT(), { latestLivePage: Z, jumpToLatestLivePage: ie, offerCompletion: ae, setCompletionDismissedKey: ye, sourcePaneAction: U } = ET(e, {
    liveTranslationVisible: X,
    setLiveTranslationVisible: ee,
    liveToggles: ue,
    sourceViewOnly: G,
    visiblePdfMode: de
  }), H = C((ke) => {
    const Be = ST(ke, e.liveTranslationAvailable);
    Be !== null && ee(Be), e.setModeKeepingPage(ke);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), $ = C((ke) => {
    b(ke);
  }, []), [V] = L(VS), Q = C((ke) => e.jumpToAnchor({ block_id: ke }), [e.jumpToAnchor]), ce = C((ke) => l(ke, void 0, "待改"), [l]), se = aT(e.sourceOnly ? "" : r.jobId, e.currentPage, ce), [we, fe] = L(null), q = l, { bookmarks: te, onPdfOutline: he, onPdfDocument: Ee, zoomItem: me, setZoomItem: Se, zoomBlock: Le, closeZoom: Pe, zoomDocuments: Fe } = aE(e), { blockEdit: Te, editBlock: qe, revisedBlocks: nt } = LT(e, de, V), [pt, it] = L(null), Xe = C(() => it(null), []), rt = _w({ documentId: r.documentId, jobId: r.jobId }), [Ye, ot] = L(!1), ze = Ye ? null : r.translatedLayout, gt = e.sessionFiles.translatedUrl, K = R(null), z = C(() => {
    var ke;
    if (!gt) return Promise.resolve(null);
    if (((ke = K.current) == null ? void 0 : ke.url) !== gt) {
      const Be = Tc(gt).catch((Et) => (console.warn("[reader] 译文 PDF 没读到：", Et), K.current = null, null));
      K.current = { url: gt, promise: Be };
    }
    return K.current.promise;
  }, [gt]), j = JE({
    documentId: r.documentId,
    jobTitle: r.title || "",
    persistenceKey: e.viewStateKey,
    available: de !== "compare" && e.showHud,
    pane: de === "translated" ? "translated" : "source",
    documents: Fe,
    loadTranslatedPdf: z,
    currentPage: e.currentPage,
    goToPage: e.goToPage,
    handle: i
  }), ne = C(() => {
    j.on && j.setOn(!1), (!j.on || e.spread === "off") && e.toggleSpread();
  }, [j, e.spread, e.toggleSpread]);
  qm({
    toggleDocDark: j.on ? void 0 : oe,
    mode: de,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    zoomBook: j.on ? i : void 0,
    currentPage: j.on ? j.page : e.currentPage,
    numPages: n.hudNumPages,
    goToPage: f,
    spread: j.on ? "cover" : e.layoutSpread,
    toggleSpread: ne,
    enabled: e.showHud
  });
  const pe = W(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: Ye,
      setUsePdf: ot,
      layout: ze,
      loadPdf: z
    }),
    [r.translatedLayout, Ye, ze, z]
  ), {
    readerApi: Me,
    contributionStore: ge,
    contributions: Ie,
    pageLayers: De,
    compareVersion: ja,
    textMarks: Wa,
    menuSections: qa,
    pointerTakenId: Ka
  } = PT(e, k, {
    translationVersions: rt,
    bookmarks: te,
    regionHover: V,
    assistantPanel: w,
    closeAssistant: Y,
    openAssistant: $,
    visiblePdfMode: de,
    changeWorkspace: H,
    jumpToBlockIn: q,
    zoomDocuments: Fe,
    editBlock: Te.available && !Te.blockedReason ? qe : null,
    translatedPane: pe,
    panelHost: we,
    goToPage: c
  }), Va = !!Ka, [qu, Ku] = L([]), Vu = W(() => ({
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
    jumpToBlock: Q,
    revisedBlocks: nt,
    onPdfOutline: he,
    onPdfDocument: Ee,
    zoomBlock: Le,
    textMarks: Wa,
    pageLayers: De,
    editBlock: Te.available ? qe : void 0,
    blockEdit: Te,
    editShowsSource: de !== "compare",
    findTerm: T === "search" ? I : "",
    compareVersion: ja,
    translatedLayout: ze,
    pointerTaken: Va,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: G,
    download: e.download,
    goToPage: f,
    assistant: { select: $, close: Y },
    docDark: le,
    toggleDocDark: oe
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
    Q,
    nt,
    he,
    Ee,
    Le,
    Wa,
    De,
    Te,
    qe,
    de,
    T,
    I,
    ja,
    ze,
    Va,
    e.sourceOnly,
    G,
    e.download,
    f,
    $,
    Y,
    le,
    oe
  ]), Xu = W(() => ({
    currentPage: j.on ? j.page : e.currentPage,
    numPages: n.hudNumPages
  }), [j.on, j.page, e.currentPage, n.hudNumPages]), Yu = [
    Ic,
    `is-workspace-${be}`,
    p ? "is-assistant-open" : "",
    T ? "is-finder-open" : "",
    P ? "is-sidebar-pinned" : "",
    M ? "is-toc-docked" : "",
    re.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" "), Xa = {
    mode: de,
    documentReady: !!r.jobId,
    sourceViewOnly: G,
    onModeChange: H,
    compareExtra: /* @__PURE__ */ h(It, { place: "compare" }),
    liveTranslation: ue.topBarPill ? {
      visible: X,
      state: e.liveTranslation,
      onToggle: () => ee((ke) => !ke),
      latestPage: X ? Z : null,
      currentPage: e.currentPage,
      onJumpToLatest: ie
    } : null,
    completion: ae ? {
      onOpenCompare: () => {
        ye(e.viewStateKey), H("compare");
      }
    } : null,
    start: /* @__PURE__ */ h(Zm, { onBeforeClose: r.prepareClose })
  }, Ya = { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: de !== "compare", onToggle: ne }, Ja = {
    on: j.on,
    available: de !== "compare",
    zoom: j.zoom,
    pageTo: j.pageTo,
    shut: j.shut,
    tray: /* @__PURE__ */ h(lE, { history: j.history, desk: j.desk, lit: j.lit, onLamp: j.toggleLamp, sheet: j.sheet, onSheet: j.setSheet, light: { lamp: j.lamp, window: j.window }, onLight: j.setLight, paper: j.paper, onPaper: j.setPaper, shut: j.shut, onShut: j.toggleShut }),
    onTurn: (ke) => {
      var Be;
      return (Be = i.current) == null ? void 0 : Be.turn(ke);
    },
    onToggle: j.toggle,
    onZoom: (ke) => {
      var Be;
      return (Be = i.current) == null ? void 0 : Be.zoomBy(ke);
    },
    onZoomReset: () => {
      var ke;
      return (ke = i.current) == null ? void 0 : ke.zoomReset();
    }
  };
  return /* @__PURE__ */ h(Ny, { api: Me, store: ge, children: /* @__PURE__ */ h(Cg, { value: Vu, hud: Xu, children: /* @__PURE__ */ O(
    "div",
    {
      className: Yu,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": be,
      "data-pointer-taken": Ka || void 0,
      onContextMenu: (ke) => {
        const Be = iT(ke);
        if (!Be) return;
        const Et = [
          ...Uw(),
          ...zs(Ie, { ...va(ke), page: Be.page })
        ];
        !Et.length && !qa.length || (ke.preventDefault(), Ku(Et), it(Be));
      },
      children: [
        /* @__PURE__ */ O("div", { className: "reader-workspace", children: [
          M ? /* @__PURE__ */ h(Fi, { bookmarks: te, onJumpPage: u, onJumpBlock: d, pinned: !0, docked: !0, onPinChange: B }) : null,
          /* @__PURE__ */ h(yT, { state: E, bookmarkScope: e.viewStateKey, issues: se, journal: o, outline: te }),
          /* @__PURE__ */ O("div", { className: "reader-stage", children: [
            j.on ? /* @__PURE__ */ h(Sy, { ...Xa }) : null,
            M ? null : /* @__PURE__ */ h(Fi, { bookmarks: te, onJumpPage: u, onJumpBlock: d, pinned: A, onPinChange: B, called: N, onCalledChange: _ }),
            j.on ? /* @__PURE__ */ h(QS, { active: w }) : null,
            /* @__PURE__ */ h(Vw, { menuItemsAt: (ke) => zs(Ie, ke) }),
            /* @__PURE__ */ h(
              my,
              {
                paneComposition: re,
                markdownSplit: p,
                assistantSplit: y,
                fixedPanelWidth: v,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: U
              }
            ),
            j.on ? /* @__PURE__ */ h(jE, { book: j }) : null,
            /* @__PURE__ */ h(Gk, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            j.on ? /* @__PURE__ */ h(
              wS,
              {
                mode: de,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ h(Eu, { open: T, onToggle: E.toggleSidebar, issueCount: se.issues.length }),
                leftSlot: /* @__PURE__ */ h(ji, { edit: Te }),
                askSlot: /* @__PURE__ */ h(It, { place: "side", only: GE }),
                toolsSlot: /* @__PURE__ */ h(It, { place: "bottom", without: ZE, off: QE }),
                spread: Ya,
                book: Ja
              }
            ) : /* @__PURE__ */ h(
              US,
              {
                ...Xa,
                bookmarkScope: e.viewStateKey,
                spread: Ya,
                book: Ja,
                panel: w,
                finder: { open: T, onToggle: E.toggleSidebar, issueCount: se.issues.length },
                toc: { open: A || N, onToggle: F, bookmarks: te },
                notice: /* @__PURE__ */ h(ji, { edit: Te })
              }
            )
          ] }),
          /* @__PURE__ */ O(
            "aside",
            {
              className: "reader-dock",
              hidden: !y,
              "data-dock": S ? "extension" : p ? "panel" : void 0,
              style: S ? { "--reader-dock-width": `${S}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(lk, { active: w }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: fe })
              ]
            }
          )
        ] }),
        p && !v ? /* @__PURE__ */ h(Yk, {}) : null,
        /* @__PURE__ */ h(
          bT,
          {
            session: r,
            zoomDocuments: Fe,
            translatedLayout: ze,
            zoomItem: me,
            setZoomItem: Se,
            closeZoom: Pe,
            visiblePdfMode: de
          }
        ),
        /* @__PURE__ */ h(cT, { menu: pt, onClose: Xe, actions: qu, sections: qa }),
        /* @__PURE__ */ h(sb, { extensions: Br }),
        /* @__PURE__ */ h(KS, {}),
        /* @__PURE__ */ h(eE, { page: s.peekingFrom })
      ]
    }
  ) }) });
}
function _x() {
  return /* @__PURE__ */ h(ex, {});
}
export {
  lb as A,
  vx as B,
  bx as C,
  Ve as D,
  cp as E,
  Nx as F,
  Ax as G,
  Ue as H,
  Co as I,
  $u as J,
  hb as N,
  Tx as P,
  _x as R,
  ex as a,
  Wl as b,
  ub as c,
  Ea as d,
  Px as e,
  Vl as f,
  di as g,
  c0 as h,
  Ex as i,
  xx as j,
  Mx as k,
  wx as l,
  Qb as m,
  Ml as n,
  Qc as o,
  Ix as p,
  Gy as q,
  jv as r,
  Rx as s,
  Jy as t,
  Ge as u,
  Cr as v,
  kx as w,
  Sx as x,
  as as y,
  ib as z
};
//# sourceMappingURL=ReaderApp-CDQohrio.js.map

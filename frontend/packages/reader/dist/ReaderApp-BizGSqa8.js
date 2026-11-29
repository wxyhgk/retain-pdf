var Ri = Object.defineProperty;
var no = (e) => {
  throw TypeError(e);
};
var Mi = (e, t, n) => t in e ? Ri(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var ro = (e, t, n) => Mi(e, typeof t != "symbol" ? t + "" : t, n), oo = (e, t, n) => t.has(e) || no("Cannot " + n);
var Dt = (e, t, n) => (oo(e, t, "read from private field"), n ? n.call(e) : t.get(e)), ao = (e, t, n) => t.has(e) ? no("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), so = (e, t, n, r) => (oo(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as N, jsx as p, Fragment as Pe } from "react/jsx-runtime";
import { useState as x, useEffect as $, useMemo as U, useCallback as _, useRef as A, useLayoutEffect as De, memo as nn, createContext as rn, useContext as mt, Fragment as An, forwardRef as xi, useImperativeHandle as wr, useSyncExternalStore as Nn, Component as Ai, Suspense as $a, lazy as Da, useId as Oa } from "react";
import { pdfjs as wn, Page as Ni, Document as _i } from "react-pdf";
import { getReaderAdapters as Be, requireAdapter as Ct } from "./adapters.js";
import { resolveReaderDownloadName as Li, resolveReaderDownloadUrls as Ci, READER_PROGRESS_COPY as Je, trimString as Sn, READER_DOWNLOAD_ACTIONS as $i, disabledReason as Di } from "./runtime/state.js";
import { r as Oi, b as zi } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as Gn, isFinishedJobStatus as Yt } from "@retainpdf/domain/job";
import { n as za, d as Fi, f as Dn, k as io, b as Bi, c as Hi, j as ze, p as lt, g as ji, l as ht, i as Ui } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as Wi } from "@retainpdf/api/documents";
import { isReaderTransportError as Ki, createReaderTransportError as Vi } from "./contracts.js";
import { toast as Xn, Toaster as qi } from "sonner";
import { ChevronLeft as Fa, PenLine as Tn, ZoomIn as Ji, Check as Sr, X as vt, Copy as Ba, ChevronUp as Gi, ChevronDown as kn, History as Xi, LoaderCircle as Yi, Pin as Ha, LogOut as Zi, FileText as ja, Columns2 as Ua, Languages as Wa, Radio as Qi, ArrowDownToLine as el, CheckCircle2 as tl, FileImage as nl, MessageCircle as Ka, Scan as rl, GitCompareArrows as ol, CodeXml as al, Highlighter as sl, Eraser as il, Undo2 as ll, Trash2 as cl, BookText as ul, ChevronRight as Va, Minus as qa, Plus as Ja, ArrowLeft as dl, CircleHelp as fl, Download as ml, Bookmark as hl, Star as Ga, Contrast as pl, Search as Xa, PinOff as gl } from "lucide-react";
import { Button as G, Textarea as yl, IconButton as ft, Input as Tr } from "@retainpdf/ui";
import { e as bl, m as vl, a as wl, c as Sl } from "./markdown-math-B8jhIfTG.js";
import { createPortal as Tl } from "react-dom";
const kl = (...e) => {
  var t, n;
  return ((n = (t = Be()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, Il = "", El = Object.freeze({
  progress: "retainpdf-reader-progress"
}), kr = (e) => {
  var t, n;
  return ((n = (t = Be()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, Gb = (...e) => {
  var n;
  return (((n = Be()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, Xb = () => {
  var e, t;
  return ((t = (e = Be()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, Ge = () => Ct("defaultReaderDataPort"), lo = () => Ct("defaultReaderPageConfigPort"), co = {
  get apiPrefix() {
    return Ge().apiPrefix;
  },
  fetchProtected: (...e) => Ge().fetchProtected(...e),
  loadMarkdownPayload: (e) => Ge().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => Ge().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => Ge().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => Ge().loadJobPayload(e),
  loadReaderPayload: (e, t) => Ge().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => Ge().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return Ge().liveTranslation;
  }
}, Ya = {
  messageTargetOrigin: () => lo().messageTargetOrigin(),
  readerJobId: () => lo().readerJobId()
}, Pl = () => {
  var e;
  return ((e = Be()) == null ? void 0 : e.liveTranslation) ?? null;
}, Nt = () => {
  var t;
  const e = Be();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, et = () => {
  const e = Be();
  if (e != null && e.sessionData) return e.sessionData;
  const t = e == null ? void 0 : e.defaultReaderDataPort;
  if (!t) throw new Error("Reader adapter missing: defaultReaderDataPort (call setReaderAdapters)");
  return {
    loadReaderPayload: t.loadReaderPayload,
    // 旧宿主 / 测试替身可能没有这个方法：缺了就是 undefined，session 照旧一并加载。
    loadReaderOptionalArtifacts: t.loadReaderOptionalArtifacts,
    loadJobPayload: t.loadJobPayload,
    fetchDocumentByJobId: (...n) => Ct("fetchDocumentByJobId")(...n),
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
}, Rl = (...e) => {
  var t, n;
  return ((n = (t = Be()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, Ml = () => {
  var e, t;
  return ((t = (e = Be()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, xl = (...e) => {
  var t, n;
  return ((n = (t = Be()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, Al = (...e) => {
  var t, n;
  return ((n = (t = Be()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Li(...e);
}, Nl = (...e) => {
  var t, n;
  return ((n = (t = Be()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Ci(...e);
}, _l = (...e) => Ct("downloadProtectedResource")(...e), Ll = (...e) => Ct("failDownloadToast")(...e), Yb = (e, t) => Ct("resolveMarkdownAssetUrl")(e, t), uo = "/api/v1", Za = 2 * 1024 * 1024;
function Qa(e) {
  const t = new wn.PDFDataRangeTransport(e.length, null);
  return t.requestDataRange = (n, r) => {
    e.fetchRange(n, r).then(
      (o) => t.onDataRange(n, o),
      () => {
        t.abort();
      }
    );
  }, t;
}
let fo = !1;
function es() {
  if (fo)
    return;
  const e = Nt().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (wn.GlobalWorkerOptions.workerSrc = e, fo = !0);
}
const Cl = 48 * 1024 * 1024;
function $l(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Dl = 2, Fe = /* @__PURE__ */ new Map();
function Yn(e, t) {
  Fe.delete(e), Fe.set(e, t);
}
function mo(e) {
  if (Fe.size < Dl) return;
  const t = Fe.keys().next().value;
  t && Fe.delete(t);
}
async function Ol(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function Ir(e, t = Nt().fetchProtected, n = {}) {
  var u, d, f, m, g, h, y, v, S;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Fe.has(r)) {
    const b = Fe.get(r);
    return Yn(r, b), b;
  }
  const o = new AbortController(), a = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", a, { once: !0 });
  let s;
  try {
    s = await t(r, { signal: o.signal });
  } finally {
    (g = (m = n.signal) == null ? void 0 : m.removeEventListener) == null || g.call(m, "abort", a);
  }
  if (!s.ok) {
    const b = new Error(`读取 PDF 失败 (${s.status})`);
    b.status = s.status;
    const w = await Ol(s);
    throw w && (b.reason = w), b;
  }
  const i = zl(r, s, t);
  if (i) {
    o.abort();
    const b = { ranged: i };
    return mo(), Fe.set(r, b), b;
  }
  (y = (h = n.signal) == null ? void 0 : h.addEventListener) == null || y.call(h, "abort", a, { once: !0 });
  let l;
  try {
    l = await s.arrayBuffer();
  } finally {
    (S = (v = n.signal) == null ? void 0 : v.removeEventListener) == null || S.call(v, "abort", a);
  }
  const c = { data: new Uint8Array(l) };
  return Fe.has(r) ? Yn(r, c) : (mo(), Fe.set(r, c)), c;
}
function zl(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < Cl ? null : {
    url: e,
    length: o,
    async fetchRange(i, l) {
      const c = await n(e, { headers: { Range: `bytes=${i}-${l - 1}` } });
      if (c.status !== 206) throw new Error(`读取 PDF 片段失败 (${c.status})`);
      return new Uint8Array(await c.arrayBuffer());
    }
  };
}
const Fl = { file: null, loading: !1, error: "" }, Bl = { file: null, loading: !0, error: "" };
function Hl(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = x(null);
  if ($(() => {
    if (t || !n) return;
    const s = Fe.get(n);
    if (s) {
      Yn(n, s);
      return;
    }
    const i = new AbortController();
    return Ir(n, void 0, { signal: i.signal }).then((l) => {
      i.signal.aborted || o({ url: n, file: l, loading: !1, error: "" });
    }).catch((l) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (l == null ? void 0 : l.message) || String(l) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Fl;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = Fe.get(n);
  return a ? { file: a, loading: !1, error: "" } : Bl;
}
async function ts(e, t) {
  es();
  const n = await Ir(kr(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = Nt(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: Za,
    disableAutoFetch: !0
  };
  return await ("ranged" in n ? wn.getDocument({ ...o, range: Qa(n.ranged) }) : wn.getDocument({ ...o, data: n.data })).promise;
}
function jl() {
  const e = () => {
    var r;
    return Oi(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = x(e);
  return $(() => {
    var i, l, c, u;
    const r = () => n(e()), o = (l = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : l.bind(globalThis.history), a = (u = (c = globalThis.history) == null ? void 0 : c.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let s = !1;
    if (o && a)
      try {
        const d = (f) => function(...m) {
          const g = f.apply(this, m);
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
function Ul() {
  const e = jl(), t = U(() => xl(Ya), [e]), n = U(() => Ml(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Wl(e) {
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
  }), f = l.documentId === t ? l.jobId : "", m = u.documentId === t ? u.jobId : "", g = n || f, [h, y] = x({
    jobId: "",
    documentId: ""
  }), v = h.jobId === g ? h.documentId : "", S = t || v, b = !!t && !g, [w, T] = x(null), R = (w == null ? void 0 : w.sessionIdentity) === r && w.documentId === S ? w : null, M = b || !!R, E = _((D) => {
    const k = `${D.documentId || ""}`.trim();
    if (!k || a.current && a.current !== k) return;
    if (!a.current && s.current)
      y({
        jobId: s.current,
        documentId: k
      });
    else if (!a.current)
      return;
    const I = `${D.revision || ""}`.trim() || `${Date.now()}`;
    T({
      documentId: k,
      revision: I,
      sessionIdentity: o.current
    }), i();
  }, []);
  $(() => {
    T((D) => D && D.sessionIdentity !== r ? null : D);
  }, [r]);
  const L = _((D) => {
    switch (D.type) {
      case "resolved-document-job":
        c({ documentId: D.documentId, jobId: D.jobId });
        break;
      case "cleared-resolved-document-job":
        c({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: D.documentId, jobId: D.jobId });
        break;
      case "resolved-job-document":
        y((k) => k.jobId === D.jobId && k.documentId === D.documentId ? k : { jobId: D.jobId, documentId: D.documentId });
        break;
      case "committed-source":
        T({
          documentId: D.documentId,
          revision: D.revision,
          sessionIdentity: D.sessionIdentity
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
    rejectedDocumentJobId: m,
    sessionJobId: g,
    resolvedJobDocument: h,
    setResolvedJobDocument: y,
    jobDocumentId: v,
    documentId: S,
    sourceOnly: b,
    committedDocumentSource: w,
    setCommittedDocumentSource: T,
    activeCommittedDocumentSource: R,
    sourceViewOnly: M,
    refreshCommittedDocument: E,
    applyIdentityEvent: L
  };
}
function ho(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Kl(e) {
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
function po(e, t) {
  return kr(Gn(e, t));
}
function Vl(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function ql(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !Vl(a, t))
      return a.replace(/\.pdf$/i, "");
  }
  return "";
}
function Zn({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: El.progress,
        stage: n,
        percent: e,
        text: t
      },
      Ya.messageTargetOrigin()
    );
  } catch {
  }
}
function In(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), Zn({ percent: t, text: n, stage: r });
}
function Jl(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, l] = x(null), [c, u] = x(null), [d, f] = x(""), [m, g] = x(0), h = d === n ? i : null, y = d === n ? c : null, v = ho(h), S = Yt(v), b = _(() => {
    g((L) => L + 1);
  }, []), w = _((L) => {
    l(L.jobPayload), u(L.manifestPayload), f(L.sessionIdentity);
  }, []), T = _((L) => {
    l(null), u(null), f(L);
  }, []), R = A(""), M = A(""), E = _(async () => {
    const L = o.current;
    if (!L || R.current === L) return;
    const D = et().loadJobPayload;
    if (typeof D != "function") return;
    const k = a.current.value;
    R.current = L;
    try {
      const I = await D(L);
      if (s.current || a.current.value !== k || o.current !== L || !I || typeof I != "object")
        return;
      const P = ho(I);
      l(I), f(r.current), !Yt(P) && M.current === L && (M.current = ""), P === "succeeded" && M.current !== L && (M.current = L, g((C) => C + 1));
    } catch {
    } finally {
      R.current === L && (R.current = "");
    }
  }, []);
  return $(() => {
    M.current = "";
  }, [n]), $(() => {
    if (!t || S || !h) return;
    const L = window.setInterval(() => {
      document.visibilityState !== "hidden" && E();
    }, 1e3);
    return () => window.clearInterval(L);
  }, [S, E, h, t]), {
    jobPayload: i,
    setJobPayload: l,
    manifestPayload: c,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: h,
    scopedManifestPayload: y,
    jobStatus: v,
    jobTerminal: S,
    jobRefreshRevision: m,
    refreshJobArtifacts: b,
    refreshJobStatus: E,
    publishPayload: w,
    clearPayload: T
  };
}
function Qn(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function Gl(e, t) {
  e(t), Qn(t);
}
function Xl(e) {
  const [t, n] = x(e ? "source" : "compare"), r = _((a) => {
    e && a !== "source" || (n(a), Qn(a));
  }, [e]), o = _((a) => {
    Gl(n, a);
  }, []);
  return $(() => (e && document.documentElement.classList.add("reader-source-only"), Qn(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function go(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function Yl(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: go(n.active_job_id),
    activeVersionId: go(n.active_version_id)
  };
}
function Zl(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function Ql(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function ec(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const tc = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function nc(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = tc.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function rc(e) {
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
async function er(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: a, setBoot: s } = e;
  if (!t || a.isInactive())
    return null;
  In(s, r, n, "download");
  const i = await Ir(t, Nt().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (In(s, o, n, "download"), i);
}
async function oc(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  In(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let a = null, s = null;
  t && o.push(
    er({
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
    er({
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
function ac(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function sc({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Wi,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(ac(o.href, t, a)), !0);
}
const Te = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Er = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Te(t[0]), Te(t[1]), Te(t[2])];
};
function Ot([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function ns(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Te(t.index));
  if (n < 0 || !(Te(t.width) > 0) || !(Te(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const l = i, c = Array.isArray(l.rect) ? l.rect.map(Te) : [];
    return c.length === 4 && c[2] > c[0] && c[3] > c[1] ? [{ block: `${l.block || ""}`, rect: c, fill: Er(l.fill) }] : [];
  }), o = yo(t.blocks), a = On(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const l = i, c = `${l.id || ""}`;
    return c ? [{ id: c, cover: On([l.cover])[0] ?? null, rules: On(l.rules), blocks: yo(l.blocks) }] : [];
  });
  return { index: n, width: Te(t.width), height: Te(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function On(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Te) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Er(n.fill) }] : [];
  });
}
function yo(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = Te(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((a) => {
      const s = a, i = (Array.isArray(s.items) ? s.items : []).flatMap((l) => {
        const c = l;
        return typeof c.tex == "string" ? [{
          x: Te(c.x),
          tex: c.tex,
          display: !!c.display,
          w: Te(c.w),
          h: Te(c.h),
          d: Te(c.d),
          ...typeof c.svg == "string" && c.svg ? { svg: c.svg } : {}
        }] : typeof c.t == "string" && c.t ? [{
          x: Te(c.x),
          t: c.t,
          ...c.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof c.font == "string" && c.font ? { font: c.font } : {}
        }] : [];
      });
      return { text: `${s.text || ""}`, x: Te(s.x), baseline: Te(s.baseline), width: Te(s.width), justified: !!s.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Er(n.color), lines: o }];
  });
}
function ic(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = ns(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function lc(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Te(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return ic(a, o);
}
const cc = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), uc = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function dc(e) {
  const t = `${e || ""}`.trim();
  return cc.has(t) ? t : "not_kept";
}
const bo = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, fc = (e) => `RPR ${e}`;
async function tr(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = bo(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: dc(a.reason), generate: i, source: null };
  const l = /* @__PURE__ */ new Map();
  for (const v of Array.isArray(a.pages) ? a.pages : []) {
    const S = v, b = Math.floor(Te(S.index));
    b >= 0 && l.set(b + 1, `${S.url || `${r}/pages/${b}`}`);
  }
  const c = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((v) => {
    const S = v;
    return S.family && S.url ? [{ key: `${S.key || ""}` || void 0, family: fc(`${S.family}`), weight: Te(S.weight) || 400, url: `${S.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((v) => `${v}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((v) => Math.floor(Te(v))) : [], m = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(v) {
      const S = f.indexOf(v - 1);
      return S >= 0 ? S + 1 : null;
    }
  } : null, g = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), y = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(l.keys()),
    fonts: c,
    background: m,
    loadPage(v) {
      const S = l.get(v);
      if (!S) return Promise.resolve(null);
      let b = g.get(v);
      return b || (b = n(S).then(async (w) => w.ok ? ns(bo(await w.json())) : null).catch(() => null), g.set(v, b)), b;
    },
    loadMath(v) {
      let S = h.get(v);
      return S || (S = n(`${r}/${v.replace(/^\/+/, "")}`).then(async (b) => b.ok ? b.text() : null).catch(() => null), h.set(v, S)), S;
    },
    async loadFont(v) {
      const S = await n(v.url);
      if (!S.ok) throw new Error(`字体 HTTP ${S.status}`);
      return S.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: y };
}
function mc(e, t = fetch) {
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
function rs(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const vo = /* @__PURE__ */ new Set();
async function hc(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (vo.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), vo.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function os(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await hc(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function pc() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const gc = 5e3, yc = 360;
function as() {
  try {
    const e = co.fetchProtected;
    return {
      apiPrefix: co.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? kr(t) : t, n))
    };
  } catch {
    return null;
  }
}
function bc(e, t) {
  const [n, r] = x({ status: "idle" }), [o, a] = x(0), s = A(pc()).current, i = A(as()).current;
  $(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const g = await lc(s);
        d = g ? mc(g) : null;
      } else {
        const g = await tr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!g.source) {
          if (u) {
            const h = uc.has(g.reason || "");
            r((y) => y.status === "generating" || h ? { status: "generating" } : { status: "unavailable", reason: g.reason || "not_kept", generate: g.generate });
          }
          return;
        }
        d = g.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, m = await os(f.fonts, (g) => f.loadFont(g));
      if (u) {
        if (!m) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: rs(f.fonts) });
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
  return $(() => {
    if (n.status !== "generating" || !i) return;
    let u = 0;
    const d = setInterval(() => {
      if (u += 1, u > yc) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      tr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((m) => m + 1));
      }).catch(() => {
      });
    }, gc);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: c };
}
const vc = 3e3, wc = ["erase", "tables"];
function Sc(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function Tc(e) {
  return !!(e && e.fonts.length && wc.every((t) => e.features.has(t)));
}
async function kc(e, { signal: t, waitMs: n = vc } = {}) {
  const r = as();
  if (!e || !r || Sc()) return null;
  const o = (async () => {
    const l = (await tr(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !Tc(l) || t != null && t.aborted ? null : await os(l.fonts, (u) => l.loadFont(u)) ? { source: l, fontFamily: rs(l.fonts) } : null;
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
const cn = {
  regions: null,
  metadata: null
};
function Ic(e) {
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
    switchSessionMode: m,
    jobRefreshRevision: g,
    sessionEpochRef: h,
    closingRef: y,
    activeLoadAbortRef: v
  } = e, [S, b] = x(""), [w, T] = x(""), [R, M] = x(null), [E, L] = x(null), [D, k] = x(null), [I, P] = x(!1), [C, F] = x(""), [W, j] = x([]), [te, ie] = x(!1), [ne, ue] = x(() => ({
    source: null,
    translated: null
  })), [re, Se] = x(
    cn
  ), [pe, de] = x({
    loading: !0,
    percent: 4,
    text: Je.boot,
    stage: "progress",
    failed: !1
  });
  return $(() => {
    const we = new AbortController(), Le = h.current.value, z = rc({
      sessionEpochRef: h,
      closingRef: y,
      abort: we,
      sessionEpoch: Le
    });
    v.current = we;
    const K = et();
    if (y.current)
      return we.abort(), () => {
        v.current === we && (v.current = null);
      };
    let Z = !1;
    function le(ae, he) {
      z.markFailed(), ie(!0), de({
        loading: !1,
        percent: 100,
        text: ae,
        stage: "failed",
        failed: !0
      }), Zn({ percent: 100, text: he, stage: "failed" });
    }
    function ce() {
      P(!0), Z || ie(!0), de({
        loading: !1,
        percent: 100,
        text: Je.ready,
        stage: "ready",
        failed: !1
      }), Zn({ percent: 100, text: Je.ready, stage: "ready" });
    }
    function Q() {
      return c != null && c.documentId ? po(
        c.documentId,
        c.revision
      ) : kl() ? Il : K.resolveResourceUrl(Gn(r));
    }
    async function fe() {
      var oe;
      let ae = { activeJobId: "", activeVersionId: "" };
      try {
        const O = await ((oe = K.fetchDocument) == null ? void 0 : oe.call(K, r));
        O && (ae = Yl(O));
      } catch {
      }
      const he = Zl({
        link: ae,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!c
      });
      if (he.kind === "follow-active-job") {
        if (z.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: he.jobId
        }), he.activeVersionId ? (c || u({
          type: "committed-source",
          documentId: r,
          revision: he.activeVersionId,
          sessionIdentity: l
        }), m("source")) : m("compare");
        return;
      }
      if (he.kind === "open-committed-source") {
        if (z.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: he.revision,
          sessionIdentity: l
        }), m("source");
        return;
      }
      const Ee = Q();
      if (z.isInactive()) return;
      b(Ee), T(""), F(""), f(l);
      const B = await er({
        url: Ee,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: z,
        setBoot: de
      });
      if (!z.isInactive()) {
        if (!B) {
          le("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        M(B), ce();
      }
    }
    async function Me() {
      var X;
      const ae = !c, he = !!(ae && K.loadSessionSnapshot && K.loadReaderOptionalArtifacts), Ee = he ? K.loadReaderOptionalArtifacts(t) : null, B = await ((X = K.loadSessionSnapshot) == null ? void 0 : X.call(K, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: c,
        includeOptionalArtifacts: ae && !he
      })), oe = B ? {
        jobPayload: B.sourcePayload,
        manifestPayload: B.manifestPayload,
        readerMetadata: B.readerMetadata,
        regionsPayload: B.regions,
        readerErrors: B.readerErrors
      } : await K.loadReaderPayload(t, {
        includeOptionalArtifacts: ae
      });
      if (z.isInactive()) return;
      let O = null;
      if (n && !r)
        if (B && B.linkedDocument !== void 0)
          O = B.linkedDocument;
        else {
          try {
            O = await K.fetchDocumentByJobId(uo, t);
          } catch {
          }
          if (z.isInactive()) return;
        }
      const V = Kl(oe.jobPayload) || `${(O == null ? void 0 : O.document_id) || ""}`.trim();
      V && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: V
      });
      const se = Ql({
        payloadDocumentId: V,
        linkedActiveJobId: `${(O == null ? void 0 : O.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(O == null ? void 0 : O.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!c
      });
      if (se.kind === "restore-committed-source") {
        if (z.isInactive()) return;
        u({
          type: "committed-source",
          documentId: se.documentId,
          revision: se.revision,
          sessionIdentity: l
        }), m("source");
        return;
      }
      const me = K.resolveReaderSourcePdf(oe.manifestPayload), xe = K.resolveReaderTranslatedPdfUrl(oe.jobPayload, oe.manifestPayload), Ae = typeof me == "string" ? me : K.resolveReaderArtifactUrl(me), Ne = r || V, Oe = c != null && c.documentId ? po(
        c.documentId,
        c.revision
      ) : Ae || (Ne ? K.resolveResourceUrl(Gn(Ne)) : ""), He = c ? "" : xe || "";
      b(Oe || ""), T(He), F(ql(oe.jobPayload, t)), d({
        jobPayload: oe.jobPayload || null,
        manifestPayload: oe.manifestPayload || null,
        sessionIdentity: l
      });
      let tt = null;
      const ct = () => (tt = He ? kc(t, { signal: z.signal }) : Promise.resolve(null), oc({
        sourceFinal: Oe || "",
        translatedFinal: tt.then((ee) => ee ? "" : He),
        fence: z,
        setBoot: de
      })), ut = !!(Oe || He), qe = Ee && ut ? ct() : null;
      qe == null || qe.catch(() => {
      });
      const H = (ee) => {
        z.isInactive() || (j(c ? [] : za(ee.regionsPayload)), ue(c ? { source: null, translated: null } : Fi(ee.readerMetadata)), Se(c ? cn : ee.readerErrors ?? cn), ie(!0));
      };
      if (Ee ? (Z = !0, Ee.then(H)) : H(oe), !ut) {
        le(Je.failed, Je.failed);
        return;
      }
      const J = await (qe ?? ct());
      if (J.status !== "inactive") {
        if (J.status === "incomplete") {
          le("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        M(J.sourceBytes), L(J.translatedBytes), k(await tt ?? null), ce();
      }
    }
    async function ge() {
      P(!1), M(null), L(null), k(null), j([]), ie(!1), ue({ source: null, translated: null }), Se(cn), In(de, 8, Je.metadata, "metadata");
      try {
        if (s) {
          await fe();
          return;
        }
        if (!t) {
          le(Je.failed, Je.failed);
          return;
        }
        await Me();
      } catch (ae) {
        if (z.isClosedOrStale() || (ae == null ? void 0 : ae.name) === "AbortError") return;
        z.markFailed();
        const he = Number(ae == null ? void 0 : ae.status), Ee = `${(ae == null ? void 0 : ae.reason) || ""}`, B = nc({ status: he, reason: Ee, sessionJobId: t });
        if (B && (await sc({
          apiPrefix: uo,
          documentId: B,
          expiredJobId: t
        }) || z.isClosedOrStale()))
          return;
        if (ec({
          status: he,
          reason: Ee,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), m("source");
          return;
        }
        const oe = ae instanceof Error ? ae.message : Je.failed;
        le(oe, oe);
      }
    }
    return ge(), () => {
      we.abort(), v.current === we && (v.current = null);
    };
  }, [t, r, o, a, s, i, c, g, n, l, u, d, f, m]), {
    sourceUrl: S,
    translatedUrl: w,
    sourceFile: R,
    translatedFile: E,
    translatedLayout: D,
    assetsReady: I,
    title: C,
    regions: W,
    regionsSettled: te,
    readerMetadata: ne,
    readerErrors: re,
    boot: pe
  };
}
function Ec() {
  const e = A(!1), t = A(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = Ul(), s = A({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = A(a), l = A(""), c = A(""), u = A(() => {
  }), d = _(() => u.current(), []), f = Wl({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: a,
    sessionIdentityRef: i,
    documentIdRef: l,
    sessionJobIdRef: c,
    switchToSourceMode: d
  }), {
    sessionJobId: m,
    documentId: g,
    sourceOnly: h,
    sourceViewOnly: y
  } = f, { mode: v, setMode: S, switchSessionMode: b } = Xl(y);
  u.current = () => {
    b("source");
  }, i.current = a, l.current = g, c.current = m;
  const w = Jl({
    sessionJobId: m,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: c,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: T,
    scopedManifestPayload: R,
    jobStatus: M,
    jobTerminal: E,
    jobRefreshRevision: L,
    refreshJobArtifacts: D,
    refreshJobStatus: k
  } = w, I = Ic({
    sessionJobId: m,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: h,
    locationKey: n,
    sessionIdentity: a,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: w.publishPayload,
    clearPayload: w.clearPayload,
    switchSessionMode: b,
    jobRefreshRevision: L,
    sessionEpochRef: s,
    closingRef: e,
    activeLoadAbortRef: t
  }), P = _(() => {
    var F;
    e.current = !0, (F = t.current) == null || F.abort();
  }, []), C = U(
    () => ({
      fetchProtected: et().fetchProtected,
      jobId: m,
      jobPayload: T,
      manifestPayload: R,
      sourceUrl: I.sourceUrl,
      translatedUrl: I.translatedUrl,
      sourceOnly: y
    }),
    [m, T, R, I.sourceUrl, I.translatedUrl, y]
  );
  return {
    jobId: m,
    jobStatus: M,
    workflow: `${(T == null ? void 0 : T.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: E,
    documentId: g,
    sessionIdentity: a,
    sourceOnly: h,
    mode: v,
    setMode: S,
    sourceUrl: I.sourceUrl,
    translatedUrl: I.translatedUrl,
    sourceFile: I.sourceFile,
    translatedFile: I.translatedFile,
    translatedLayout: I.translatedLayout,
    assetsReady: I.assetsReady,
    boot: I.boot,
    title: I.title,
    regions: I.regions,
    regionsSettled: I.regionsSettled,
    readerMetadata: I.readerMetadata,
    readerErrors: I.readerErrors,
    download: C,
    refreshJobArtifacts: D,
    refreshJobStatus: k,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: P
  };
}
const Pc = 160, Rc = 8, Mc = 0;
function xc() {
  const e = A(null), [t, n] = x(null), [r, o] = x(Mc), a = _((s) => {
    e.current = s, n(s);
  }, []);
  return $(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (c) => {
      !Number.isFinite(c) || c < Pc || o((u) => Math.abs(u - c) < Rc ? u : c);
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
function Ac(e) {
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
const zn = { source: 0, translated: 0 };
function Nc(e, t) {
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
    pages: zn
  })), [m, g] = x(() => ({ identity: c, tick: 0 })), h = d.identity === c ? d.pages : zn, y = m.identity === c ? m.tick : 0, v = Ac({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!l || !!e.translatedHtml
  }), { primaryPane: S } = v, b = _((k, I) => {
    u.current === c && f((P) => {
      const C = P.identity === c ? P.pages : zn;
      return C[I] === k && P.identity === c ? P : {
        identity: c,
        pages: { ...C, [I]: k }
      };
    });
  }, [c]), w = A(null), T = _(() => {
    w.current && clearTimeout(w.current);
    const k = c;
    w.current = setTimeout(() => {
      w.current = null, u.current === k && g((I) => ({
        identity: k,
        tick: I.identity === k ? I.tick + 1 : 1
      }));
    }, 60);
  }, [c]);
  $(() => (w.current && (clearTimeout(w.current), w.current = null), f((k) => k.identity === c && k.pages.source === 0 && k.pages.translated === 0 ? k : { identity: c, pages: { source: 0, translated: 0 } }), g((k) => k.identity === c && k.tick === 0 ? k : { identity: c, tick: 0 }), () => {
    w.current && (clearTimeout(w.current), w.current = null);
  }), [c]);
  const R = U(
    () => Math.max(h.source, h.translated),
    [h]
  ), M = S === "translated" ? h.translated : h.source || h.translated, E = t == null ? void 0 : t.userZoom, L = t == null ? void 0 : t.shellWidth, D = `${c}-${y}-${E}-${n}-${h.source}-${h.translated}-${L}`;
  return {
    ...v,
    numPagesByPane: h,
    hudNumPages: R,
    primaryNumPages: M,
    metricsTick: y,
    onNumPages: b,
    onMetrics: T,
    rowSyncRevision: D
  };
}
const Re = "data-reader-page", Ie = "data-reader-pane", Pr = "data-natural-height", ss = "reader-react-root", is = "reader-react-grid", ls = "reader-react-scroll-shell", on = "reader-react-pdf-pane", cs = "reader-react-pdf-page", En = "reader-react-pdf-page-placeholder", Rr = "reader-react-pdf-page-slot";
function Pn(e, t) {
  const n = e != null ? `[${Re}="${e}"]` : `[${Re}]`;
  return t ? `${n}[${Ie}="${t}"]` : n;
}
function Mr() {
  return `.${Rr}[${Re}]`;
}
function Rn(e) {
  return Number(e.getAttribute(Re));
}
const us = 0.25, Mn = 1, _c = 0.05, an = 0.5, Lc = 16, Cc = 8, ds = Lc + Cc, $c = 720;
function Rt() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function fs(e) {
  return Number.isFinite(e) && e < $c;
}
function Et(e, t = Number.POSITIVE_INFINITY) {
  return fs(t) && (e === "source" || e === "translated") ? Mn : an;
}
function Ze(e) {
  return Number.isFinite(e) ? Math.min(Mn, Math.max(us, e)) : an;
}
function Zt(e, t) {
  const n = Ze(Number(e) + t * _c);
  return Math.round(n * 100) / 100;
}
function Dc(e) {
  return Math.round(Ze(e) * 100);
}
function ms(e) {
  const n = (Number(e) || 0) - ds;
  return Math.max(160, Math.floor(n));
}
function Oc(e, t = an) {
  const n = Ze(t);
  return ms((Number(e) || 0) * n);
}
function zc(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${Ie}]`)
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
const Fc = 8;
function Bc(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Fc ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const hs = 200, Hc = [
  "markdown"
], jc = Hc;
function ps(e) {
  return jc.includes(e);
}
const Uc = "retainpdf:reader:view:v1:", wo = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), Wc = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function gs() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function nr(e) {
  return `${e || ""}`.trim();
}
function Kc({
  documentId: e,
  jobId: t
}) {
  const n = nr(e);
  if (n) return `document:${n}`;
  const r = nr(t);
  return r ? `job:${r}` : "";
}
function ys(e) {
  const t = nr(e);
  return t ? `${Uc}${t}` : "";
}
function Vc(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function qc(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!wo.has(t) || !wo.has(n) || t === n))
    return { left: t, right: n };
}
function Jc(e) {
  return e === null ? null : ps(e) ? e : void 0;
}
function Gc(e) {
  return Wc.has(e) ? e : void 0;
}
function bs(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = Vc(t.anchor), r = Number(t.zoom), o = Gc(t.mode), a = qc(t.splitLayout), s = Jc(t.assistantPanel);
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
function Ve(e, t = gs()) {
  const n = ys(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? bs(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function _n(e, t, n = gs()) {
  const r = ys(e);
  if (!r || !n) return null;
  const o = Ve(e, n), a = bs({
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
function Xc(e, t, n = "") {
  var f;
  const [r, o] = x(() => {
    var m;
    return ((m = Ve(n)) == null ? void 0 : m.zoom) ?? Et(e, Rt());
  }), a = A(r), s = A(n);
  a.current = r;
  const i = A(1), l = A(((f = Ve(n)) == null ? void 0 : f.zoom) !== void 0);
  $(() => {
    var h;
    if (s.current === n) return;
    s.current = n;
    const m = (h = Ve(n)) == null ? void 0 : h.zoom;
    l.current = m !== void 0;
    const g = m ?? Et(e, Rt());
    i.current = 1, a.current = g, o(g);
  }, [e, n]), $(() => {
    if (l.current) return;
    const m = Et(e, Rt()), g = a.current;
    Math.abs(m - g) < 5e-4 || (i.current = 1, a.current = m, o(m));
  }, [e]);
  const c = _((m, g) => {
    const h = Ze(m), y = a.current;
    Math.abs(h - y) < 5e-4 || (i.current = (g == null ? void 0 : g.keepScroll) === !1 ? 1 : h / (y || 1), a.current = h, l.current = !0, _n(s.current, { zoom: h }), o(h));
  }, []), u = _((m) => {
    c(Zt(a.current, m));
  }, [c]), d = _((m) => {
    c(Et(m));
  }, [c]);
  return De(() => {
    const m = i.current;
    Math.abs(m - 1) < 1e-3 || (i.current = 1, zc(t == null ? void 0 : t.current, m));
  }, [r, t]), { userZoom: r, onZoomChange: c, stepZoom: u, resetZoom: d };
}
const Yc = 160, Zc = 3e-3, So = 50, Qc = 16, eu = 800;
function tu(e, t = 0) {
  const n = t === 1 ? Qc : t === 2 ? eu : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-So, Math.min(So, r));
  return Math.exp(-o * Zc);
}
function nu(e, t, n = 0) {
  return Ze(e * tu(t, n));
}
function ru(e) {
  return Math.round(Ze(e) * 100) / 100;
}
function ou(e, t, n) {
  const r = Ze(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return Ze(t) / r;
  const a = (o + ds) / r;
  return ms(a * Ze(t)) / o;
}
function au(e) {
  return Array.from(e.querySelectorAll(Mr()));
}
function su(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function iu(e, t, n) {
  let r = null;
  for (const s of au(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const l = su(i, t, n);
    if ((!r || l < r.distance) && (r = { el: s, rect: i, distance: l }), l === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: a } = r;
  return {
    page: o.getAttribute(Re) || "",
    pane: o.getAttribute(Ie) || "",
    fracX: (t - a.left) / a.width,
    fracY: (n - a.top) / a.height,
    clientX: t,
    clientY: n,
    pageWidth: a.width
  };
}
function lu(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function vs(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${Mr()}[${Re}="${t.page}"][${Ie}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (lu(n, e).scrollLeft += a);
}
function cu(e, t, n, r) {
  const o = e.querySelector(`.${is}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const a = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - a.left}px ${r - a.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function zt(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const uu = 600, du = 1e3;
function fu(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || vs(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || c();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const l = r.setTimeout(() => c(), du);
  function c() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(l);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return c;
}
function mu(e, t, n) {
  const r = A(t);
  r.current = t;
  const o = A(n);
  o.current = n;
  const a = A(null), s = A(null), i = A(null);
  $(() => {
    if (!e) return;
    const l = () => {
      const u = a.current;
      if (a.current = null, !u) return;
      const d = ru(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        zt(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, zt(f.grid));
      }, uu), s.current = f, o.current(d, { keepScroll: !1 });
    }, c = (u) => {
      var m, g;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (m = i.current) == null || m.call(i), i.current = null;
        const h = s.current;
        h && (h.fallback && clearTimeout(h.fallback), s.current = null, zt(h.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: iu(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = nu(d.target, u.deltaY, u.deltaMode);
      const f = ou(d.start, d.target, ((g = d.anchor) == null ? void 0 : g.pageWidth) ?? 0);
      d.grid = cu(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(l, Yc);
    };
    return e.addEventListener("wheel", c, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", c);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), zt((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), De(() => {
    var c;
    const l = s.current;
    l && (s.current = null, l.fallback && clearTimeout(l.fallback), zt(l.grid), !(!e || !l.anchor) && (vs(e, l.anchor), (c = i.current) == null || c.call(i), i.current = fu(e, l.anchor)));
  }, [t, e]);
}
function hu(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = A(t), a = A(n), s = A(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: _((l) => {
    l !== o.current && (s.current(), a.current(l));
  }, []) };
}
const xr = 56;
function ws(e, t = xr) {
  return e.getBoundingClientRect().top + t;
}
function Ss(e, t) {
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
  const o = Rn(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const a = n.getBoundingClientRect(), s = a.height > 0 ? a.height : 1, i = Math.min(1, Math.max(0, (t - a.top) / s));
  return { el: n, page: o, fraction: i };
}
function Jt(e, t, n = xr) {
  if (!e)
    return null;
  const r = Pn(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = ws(e, n), i = Ss(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function _t(e, t, n = "auto", r, o = xr) {
  if (!e || !t)
    return !1;
  const a = Math.max(1, Math.floor(Number(t.page) || 1)), s = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(Pn(a, r))), i || (i = e.querySelector(Pn(a))), !i)
    return !1;
  const l = e.getBoundingClientRect(), c = i.getBoundingClientRect();
  if (l.height <= 0 || c.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = c.height > 0 ? c.height : i.offsetHeight, d = e.scrollTop + (c.top - l.top), f = Math.max(0, d + s * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function pu(e, t, n = "smooth", r) {
  return _t(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function rr(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let a = !1, s = !1;
  const i = [], l = () => {
    var u;
    if (a) return;
    _t(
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
function gu(e, t, n) {
  return rr(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function xn(e, t) {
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
function yu(e, t, n = !0, r = "", o) {
  const [a, s] = x(1);
  return $(() => {
    if (!n || t <= 0) {
      s(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let l = !1, c = null, u = 0;
    const d = Pn(void 0, o), f = () => {
      if (l) return;
      const h = Array.from(i.querySelectorAll(d));
      if (!h.length)
        return;
      const y = ws(i), v = Ss(h, y);
      v && s(v.page);
    }, m = () => {
      l || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, g = () => {
      if (l) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        c = setTimeout(g, 120);
        return;
      }
      f(), i.addEventListener("scroll", m, { passive: !0 });
    };
    return g(), () => {
      l = !0, c && clearTimeout(c), u && cancelAnimationFrame(u), i.removeEventListener("scroll", m);
    };
  }, [e, t, n, r, o]), a;
}
const bu = `canvas, .react-pdf__Page, .${cs}, .${En}`, To = /* @__PURE__ */ new WeakMap();
function vu(e) {
  const t = Number(e.getAttribute(Pr));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = To.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(bu), To.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function wu(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function Su(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(Mr()).forEach((r) => {
    const o = Rn(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = vu(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function Tu(e, t, n = "", r) {
  const [o, a] = x(() => /* @__PURE__ */ new Map()), s = A(o), i = A(r);
  return i.current = r, De(() => {
    if (!t) {
      s.current.size !== 0 && (s.current = /* @__PURE__ */ new Map(), a(s.current));
      return;
    }
    let l = !1, c = 0, u = !1, d = !1;
    const f = () => {
      var T;
      if (l) return;
      const b = e.current;
      if (!b) return;
      const w = Su(b);
      wu(s.current, w) || (s.current = w, a(w)), u && !d && (d = !0, (T = i.current) == null || T.call(i));
    }, m = () => {
      cancelAnimationFrame(c), c = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    m();
    const g = window.setTimeout(m, 100), h = window.setTimeout(() => {
      u = !0, m();
    }, 300), y = window.setTimeout(m, 700), v = e.current;
    let S = null;
    return v && typeof ResizeObserver < "u" && (S = new ResizeObserver(() => m()), S.observe(v)), () => {
      l = !0, cancelAnimationFrame(c), window.clearTimeout(g), window.clearTimeout(h), window.clearTimeout(y), S == null || S.disconnect();
    };
  }, [e, t, n]), o;
}
const ku = [0, 48, 140, 320, 560], Iu = 700, Eu = [80, 200, 400], Pu = 500, Ru = 50, Mu = /* @__PURE__ */ new Set([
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
]), xu = 180, ko = [0, 48, 140, 320, 700, 1200];
function Au(e, t) {
  var I;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = A(
    ((I = Ve(a)) == null ? void 0 : I.anchor) || { page: 1, fraction: 0 }
  ), l = A(null), c = A(!1), u = A(r), d = A(null), f = A(null), m = A(null), g = A(null), h = A(a), y = A(""), v = A(n);
  v.current = n;
  const S = _(() => {
    var P;
    (P = d.current) == null || P.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), b = _(() => {
    !c.current && l.current == null || (S(), m.current != null && (clearTimeout(m.current), m.current = null), l.current = null, c.current = !1);
  }, [S]), w = _((P = !1) => {
    g.current != null && (clearTimeout(g.current), g.current = null);
    const C = () => {
      g.current = null, _n(h.current, {
        anchor: je(i.current)
      });
    };
    P ? C() : g.current = setTimeout(C, xu);
  }, []), T = _((P) => {
    i.current = je(P), l.current = null, m.current != null && clearTimeout(m.current), m.current = setTimeout(() => {
      m.current = null, c.current = !1;
    }, Ru);
  }, []);
  $(() => {
    if (!o)
      return;
    let P = !1, C = null, F = null, W = null;
    const j = () => {
      if (P) return;
      const te = e.current;
      if (!te) {
        W = setTimeout(j, 50);
        return;
      }
      C = te, F = () => {
        if (c.current)
          return;
        const ie = Jt(C, v.current);
        ie && (i.current = ie, w());
      }, C.addEventListener("scroll", F, { passive: !0 }), c.current || F();
    };
    return j(), () => {
      P = !0, W != null && clearTimeout(W), C && F && C.removeEventListener("scroll", F);
    };
  }, [o, r, n, e, w]), $(() => {
    if (!o) return;
    const P = e.current;
    if (!P) return;
    const C = (F) => {
      F.metaKey || F.ctrlKey || F.altKey || Mu.has(F.key) && b();
    };
    return P.addEventListener("wheel", b, { passive: !0 }), P.addEventListener("touchmove", b, { passive: !0 }), window.addEventListener("keydown", C), () => {
      P.removeEventListener("wheel", b), P.removeEventListener("touchmove", b), window.removeEventListener("keydown", C);
    };
  }, [o, e, b]), De(() => {
    var C;
    if (h.current === a) return;
    w(!0), S(), m.current != null && (clearTimeout(m.current), m.current = null), h.current = a, y.current = "";
    const P = (C = Ve(a)) == null ? void 0 : C.anchor;
    i.current = P ? je(P) : { page: 1, fraction: 0 }, l.current = null, c.current = !!a, u.current = r;
  }, [a, r, w, S]), $(() => {
    var C;
    if (!o || !s || !a || y.current === a) return;
    y.current = a;
    const P = je(
      ((C = Ve(a)) == null ? void 0 : C.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = P, l.current = P, c.current = !0, S(), d.current = rr(
      () => e.current,
      P,
      {
        behavior: "auto",
        pane: v.current,
        delaysMs: ko,
        onDone: () => T(P)
      }
    ), f.current = setTimeout(() => {
      f.current = null, T(P);
    }, Math.max(...ko) + 160), () => S();
  }, [o, s, a, e, T, S]), $(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      c.current = !1, l.current = null, S();
      return;
    }
    const P = l.current ? je(l.current) : je(i.current);
    return c.current = !0, l.current = P, i.current = P, S(), d.current = rr(
      () => e.current,
      P,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: ku,
        onDone: () => T(P)
      }
    ), f.current = setTimeout(() => {
      f.current = null, T(P);
    }, Iu), () => {
      S();
    };
  }, [r, o, n, e, T, S]), $(() => () => {
    S(), m.current != null && (clearTimeout(m.current), m.current = null), w(!0);
  }, [S, w]);
  const R = _(() => {
    const P = Jt(
      e.current,
      v.current
    );
    return je(P || i.current);
  }, [e]), M = _(() => {
    c.current = !0;
    const P = Jt(
      e.current,
      v.current
    ), C = je(P ?? i.current);
    return i.current = C, l.current = C, w(), C;
  }, [e, w]), E = _((P, C, F) => {
    const W = F || v.current, j = xn(P, C || 1), te = { page: j, fraction: 0 };
    i.current = te, c.current = !0, l.current = te, w(), S(), pu(e.current, j, "smooth", W), d.current = gu(
      () => e.current,
      j,
      {
        behavior: "auto",
        pane: W,
        delaysMs: Eu,
        onDone: () => T(te)
      }
    ), f.current = setTimeout(() => {
      f.current = null, T(te);
    }, Pu);
  }, [e, T, S, w]), L = _(() => je(i.current), []), D = _(() => c.current, []), k = _(() => {
    if (!c.current || !l.current)
      return;
    const P = je(l.current);
    _t(
      e.current,
      P,
      "auto",
      v.current
    );
  }, [e]);
  return {
    lockFromShell: R,
    beginModeSwitch: M,
    goToPage: E,
    getAnchor: L,
    isRestoring: D,
    repinIfRestoring: k
  };
}
function Nu(e, t) {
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
function Ts(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const _u = [0, 80, 200, 400, 800], Lu = 120, Cu = 400;
function $u(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: l, documentId: c, regionsSettled: u = !0 } = e, d = A(a);
  d.current = a;
  const f = A(s);
  f.current = s;
  const m = A(i);
  m.current = i;
  const g = A(n);
  g.current = n, $(() => {
    var w, T;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const h = Rl(), y = Nu(h, f.current);
    if (y == null && (h != null && h.blockId) && !u) return;
    const v = Ts(h, y, { jobId: l, documentId: c });
    if (t.current === v)
      return;
    if (y == null) {
      t.current = v, (w = g.current) == null || w.call(g);
      return;
    }
    t.current = v, h && ((T = m.current) == null || T.call(m, h, y));
    const S = [];
    let b = 0;
    for (const R of _u)
      b = Math.max(b, R), S.push(
        setTimeout(() => {
          d.current(y);
        }, R)
      );
    return S.push(
      setTimeout(() => {
        var R;
        (R = g.current) == null || R.call(g);
      }, b + Lu)
    ), () => {
      for (const R of S) clearTimeout(R);
    };
  }, [r, o, l, c, t, u]);
}
function Du(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Ou(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = Cu,
    jobId: i,
    documentId: l,
    applyReaderSearch: c
  } = e, u = A(a);
  u.current = a;
  const d = A(c);
  d.current = c;
  const f = A(0);
  $(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const m = setTimeout(() => {
      var v;
      const g = ((v = globalThis.location) == null ? void 0 : v.search) || "", h = zi(g, o, u.current);
      if (f.current = o, h === null) return;
      const y = `${new URLSearchParams(h).get("block_id") || ""}`.trim();
      t.current = Ts(
        { blockId: y },
        o,
        { jobId: i, documentId: l }
      ), (d.current || Du)(h);
    }, s);
    return () => clearTimeout(m);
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
function zu(e) {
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
  $u(a, t, o), Ou(e, t, n);
}
const Ft = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Fu(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function Io(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function ks(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = Io(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = Io(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function Bu(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = ks(r, t, n);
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
function Hu(e) {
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
function ju(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function Uu(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Wu(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function Ku(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Eo = [250, 500, 1e3, 2e3, 4e3], Fn = [80, 160, 320, 640, 1e3, 1500], Po = [250, 500, 1e3, 2e3, 4e3, 5e3];
function or(e, t) {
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
function Ar(e) {
  return Ki(e) ? `${e.code || ""}`.trim() : "";
}
function un(e, t) {
  const n = Ar(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function Vu(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const l = await o.fetchPage(e, t.page_idx, { signal: r });
      if (ks(n.pagesByPage.get(t.page_idx), t, l) !== "retry")
        return l;
      a = Vi(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (l) {
      if ((l == null ? void 0 : l.name) === "AbortError") throw l;
      a = l;
      const c = Ar(l);
      if (c && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(c)) throw l;
    }
    const i = Fn[Math.min(s, Fn.length - 1)];
    if (await or(i, r), s >= Fn.length + 2) throw a;
  }
}
function qu({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = x(Ft), s = A(o), i = A("");
  s.current = o;
  const l = `${e || ""}`.trim(), c = `${t || ""}`.trim().toLowerCase(), u = Yt(c) ? c : "";
  return $(() => {
    if (!n || !l) {
      i.current = "", s.current = Ft, a(Ft);
      return;
    }
    const d = r === void 0 ? Pl() : r, f = i.current === l;
    if (i.current = l, !d) {
      const b = {
        ...f ? s.current : Ft,
        connection: u ? "terminal" : "unavailable",
        jobStatus: c,
        error: "实时译文暂不可用"
      };
      s.current = b, a(b);
      return;
    }
    const m = new AbortController();
    let g = !1;
    const h = {
      ...f ? s.current : Ft,
      connection: u ? "terminal" : "connecting",
      jobStatus: c,
      error: ""
    };
    s.current = h, a(h);
    const y = (b) => {
      m.signal.aborted || a((w) => {
        const T = b(w);
        return s.current = T, T;
      });
    }, v = async () => {
      let b = 0;
      for (; !m.signal.aborted; )
        try {
          const w = await d.fetchLayout(l, { signal: m.signal });
          g = !0, y((T) => ({
            ...T,
            layoutByPage: Fu(w),
            jobStatus: c,
            error: ""
          }));
          return;
        } catch (w) {
          if ((w == null ? void 0 : w.name) === "AbortError") return;
          const T = Ar(w);
          if (!(T === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !T)) {
            y((M) => ({
              ...M,
              connection: u ? "terminal" : "unavailable",
              jobStatus: c,
              error: un(w, "实时译文暂不可用")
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
            error: un(w, "正在等待 OCR 版面数据")
          })), await or(Eo[Math.min(b, Eo.length - 1)], m.signal).catch(() => {
          }), b += 1;
        }
    };
    return (async () => {
      if (await v(), !g || m.signal.aborted) return;
      let b = 0;
      for (; !m.signal.aborted; ) {
        u || y((w) => ({
          ...w,
          connection: w.lastSeq > 0 ? "reconnecting" : "connecting",
          jobStatus: c,
          // 保留已有错误：首页还没提交（lastSeq 为 0）时恰恰是最容易出错的阶段，
          // 此前这里把它清成空串，UI 于是一直显示「连接中」，用户看到的是
          // "正在努力"，实际可能已经在反复失败。
          error: w.error
        }));
        try {
          await d.streamEvents(l, {
            afterSeq: s.current.lastSeq,
            signal: m.signal,
            onEvent: async (w) => {
              if (w.seq <= s.current.lastSeq) return;
              let T;
              try {
                T = await Vu(
                  l,
                  w,
                  s.current,
                  m.signal,
                  d
                );
              } catch (R) {
                if ((R == null ? void 0 : R.name) === "AbortError" || m.signal.aborted) throw R;
                y((M) => ({
                  ...M,
                  lastSeq: Math.max(M.lastSeq, w.seq),
                  error: un(R, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              y((R) => {
                const M = Bu(R, w, T);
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
        } catch (w) {
          if ((w == null ? void 0 : w.name) === "AbortError" || m.signal.aborted) return;
          y((T) => ({
            ...T,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: c,
            error: un(w, "实时译文连接已中断，正在重连")
          }));
        }
        if (m.signal.aborted) return;
        if (u) {
          y((w) => ({
            ...w,
            connection: "terminal",
            jobStatus: c
          }));
          return;
        }
        await or(Po[Math.min(b, Po.length - 1)], m.signal).catch(() => {
        }), b += 1;
      }
    })(), () => m.abort();
  }, [n, r, l, u]), o;
}
function Ju(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), l = Number(s.count) || 0;
    i && l > 0 && o.set(i, l);
  }
  return o;
}
function Gu(e, t = !0) {
  const [n, r] = x(() => /* @__PURE__ */ new Map());
  return $(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = et().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(Ju(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const Xu = 4500;
function Yu(e) {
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
const Zu = /* @__PURE__ */ new Set(["book", "translate"]);
function Is(e) {
  return !!(e.jobId && e.sourceUrl && Zu.has(e.workflow));
}
function Qu(e) {
  return !!(Is(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function ed() {
  const e = Ec(), t = Is({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = Qu({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = A({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !Yt(o) && (r.current.running = !0);
  const a = qu({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: l, bindShell: c } = xc(), u = Gu(e.jobId, !e.sourceOnly), d = Kc({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: m, onZoomChange: g } = Xc(e.mode, s, d);
  mu(i, m, g);
  const h = Nc(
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
    { userZoom: m, shellWidth: l, identityKey: f }
  ), {
    beginModeSwitch: y,
    goToPage: v,
    repinIfRestoring: S
  } = Au(s, {
    primaryPane: h.primaryPane,
    mode: e.mode,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: h.primaryNumPages > 0
  });
  $(() => {
    S();
  }, [l, S]);
  const b = Tu(
    s,
    h.compareMode,
    h.rowSyncRevision,
    S
  ), w = yu(
    s,
    h.primaryNumPages,
    !e.boot.loading,
    `${e.mode}-${m}-${h.metricsTick}`,
    h.primaryPane
  ), T = _((j, te) => {
    var ne, ue;
    const ie = Math.max(
      Number(h.hudNumPages) || 0,
      Number(h.primaryNumPages) || 0,
      Number((ne = h.numPagesByPane) == null ? void 0 : ne.source) || 0,
      Number((ue = h.numPagesByPane) == null ? void 0 : ue.translated) || 0
    );
    v(j, ie, te);
  }, [v, h.hudNumPages, h.primaryNumPages, h.numPagesByPane]), [R, M] = x(null), E = A(null), L = _((j) => {
    E.current && clearTimeout(E.current), M(j), j && (E.current = setTimeout(() => M(null), Xu));
  }, []);
  $(() => () => {
    E.current && clearTimeout(E.current);
  }, []);
  const D = _((j) => {
    const te = Dn(e.regions, j);
    return te ? io(te, h.primaryPane).page : null;
  }, [e.regions, h.primaryPane]), k = _((j, te) => {
    const ie = te || h.primaryPane, ne = typeof j == "object" && j ? `${j.block_id || ""}`.trim() : "", ue = typeof j == "object" && j ? `${j.image_url || ""}`.trim() : "", re = typeof j == "object" && j ? j.page_idx != null ? Number(j.page_idx) + 1 : j.page != null ? Number(j.page) : null : typeof j == "number" ? j + 1 : null, Se = Bi(e.regions, ue, re) || Dn(e.regions, ne) || (typeof j == "object" ? Hi(e.regions, j) : null);
    let pe = Se ? io(Se, ie).page : null;
    pe == null && (pe = Yu(j)), !(pe == null || pe < 1) && (L(Se), T(pe, ie));
  }, [L, T, h.primaryPane, e.regions]);
  zu({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: h.hudNumPages || 0,
    currentPage: w,
    goToPage: T,
    resolveBlockPage: D,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (j) => {
      L(Dn(e.regions, j.blockId));
    }
  });
  const { setModeKeepingPage: I } = hu({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: y
  });
  $(() => {
    L(null);
  }, [f, L]);
  const P = !e.boot.loading && !e.boot.failed, C = U(() => ({ bindShell: c, shellEl: i, shellWidth: l, shellRef: s }), [c, i, l, s]), F = U(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), W = U(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: m,
    onZoomChange: g,
    shell: C,
    panes: h,
    sessionFiles: F,
    rowHeights: b,
    goToPage: T,
    activeRegion: R,
    jumpToAnchor: k,
    setModeKeepingPage: I,
    download: e.download,
    showHud: P,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, C, h, F, b, T, R, k, I, P, m, g, d, a, n, u]);
  return U(() => ({
    ...W,
    currentPage: w
  }), [W, w]);
}
const td = [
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
], nd = [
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
function rd(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of td)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function od(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const ad = ".reader-notes-panel";
function sd(e) {
  return e instanceof Element ? !!e.closest(ad) : !1;
}
function id(e) {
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
  $(() => {
    if (!u)
      return;
    const d = (f) => {
      if (f.defaultPrevented || f.metaKey || f.ctrlKey || f.altKey || od(f.target) || sd(f.target))
        return;
      const m = f.key, g = rd(m);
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
              a(Zt(o, 1));
              return;
            case "zoom-out":
              a(Zt(o, -1));
              return;
            case "zoom-reset":
              a(Et(t, Rt()));
              return;
            case "next-page":
              l(xn(s + 1, i));
              return;
            case "prev-page":
              l(xn(s - 1, i));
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
const _e = { size: 16, strokeWidth: 1.75 }, Ro = { size: 12, strokeWidth: 1.75 }, ld = "retainpdf:soft-reader-close";
function cd() {
  return new URL("./index.html", window.location.href).href;
}
function ud() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: ld },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function dd(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function fd() {
  if (!(typeof window > "u") && !ud()) {
    if (dd(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(cd());
  }
}
function md({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ p("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function hd({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ N(md, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), fd();
  }, children: [
    /* @__PURE__ */ p(Fa, { className: "reader-close-home-icon", ..._e, "aria-hidden": !0 }),
    /* @__PURE__ */ p("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const pd = 3e3, gd = 8;
async function yd(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function bd(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function vd(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = pd;
  const r = [], o = (s, i, l) => {
    const c = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = bd(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const m = l ? `${l}.${u}` : `${u}`, g = { id: m, title: f, page: null, level: i, children: [] };
      r.push({ node: g, dest: d.dest }), c.push(g), i < gd && Array.isArray(d.items) && d.items.length && (g.children = o(d.items, i + 1, m));
    }
    return c;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await yd(e, i);
  })), a;
}
function Es(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function wd(e, t) {
  let n = null;
  for (const r of Es(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const at = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), Sd = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, Td = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, kd = {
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
}, Mo = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function Id(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => Mo(o ?? a ?? "", Sd)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => Mo(o ?? a ?? "", Td)).replace(/\\([a-zA-Z]+)/gu, (r, o) => kd[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function Ed(e) {
  return at(e.translatedBlockText) || at(e.translated.text) || at(e.source.text);
}
const Pd = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function Rd(e) {
  const t = [];
  for (const n of e) {
    if (!Pd(n)) continue;
    const r = Id(Ed(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    a && a.text === r && a.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const Md = 24, xd = 60;
function xo(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Md), o = Math.min(e.length, n + t.length + xd), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function Ad(e, t, n = 200) {
  const r = at(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = at(a.translatedBlockText) || at(a.translated.text), l = i ? xo(i, r) : null, c = l ?? xo(at(a.source.text), r);
    if (c && (o.push({ itemId: a.itemId, page: s, side: l ? "translated" : "source", ...c }), o.length >= n))
      break;
  }
  return o;
}
function dn(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function Wt(e, t) {
  const n = at(t).toLowerCase();
  if (!n || !e) return dn(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${dn(e.slice(a, s))}<mark class="reader-find-mark">${dn(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + dn(e.slice(a));
}
function Nd(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const _d = /^data-[a-z0-9-]+$/;
function Ao(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Ld(e, t, n = "") {
  if (!t.length) return Wt(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += Wt(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([l]) => _d.test(l)).map(([l, c]) => ` ${l}="${Ao(c)}"`).join("");
    o += `<mark class="${Ao(s.className)}"${i}>${Wt(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + Wt(e.slice(a), n);
}
function ke(e) {
  return typeof e == "string" ? e : "";
}
function Cd(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function $d(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Dd(e) {
  return {
    source: ke(e == null ? void 0 : e.source_text) || ke(e == null ? void 0 : e.unit_source_text),
    translated: ke(e == null ? void 0 : e.protected_translated_text) || ke(e == null ? void 0 : e.translated_text)
  };
}
const Od = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function Ps(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function zd(e) {
  const t = Ps(e).sort((r, o) => ke(r.ts).localeCompare(ke(o.ts)));
  return t.length ? [
    { text: ke(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: ke(r.new_text),
      label: Od[ke(r.source)] || ke(r.source) || "修订",
      ts: ke(r.ts),
      reason: ke(r.reason)
    }))
  ].reverse() : [];
}
function Fd(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Bd(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return ke(r.finished_at) || ke(n.finished_at) || "";
}
function Hd(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = Ps(e).sort((a, s) => ke(a.ts).localeCompare(ke(s.ts)));
  for (const a of o) {
    const s = new Date(ke(a.ts)).getTime(), i = ke(a.reader_item_id) || ke(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, ke(a.new_text));
  }
  return n;
}
const jd = {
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
function Ud(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = jd[ke(n.kind)] || ke(n.kind) || "问题", o = ke(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const Wd = /* @__PURE__ */ new Set(["text", "formula"]);
function Nr(e) {
  return Wd.has(e);
}
function Rs(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || Nr(ze(n));
}
function Kd(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !Nr(ze(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const Vd = 300, qd = 72;
function Jd(e, t) {
  if (e.width >= Vd && e.height >= qd)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const Gd = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function Xd(e, t, n) {
  return e.flatMap((r) => {
    if (!Gd.has(ze(r.region))) return [];
    const o = lt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function No(e, t, n) {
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
async function Yd(e) {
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
const Zd = "reader-text-hover-copy", Qd = "reader-text-hover-edit", ef = "reader-text-hover-zoom", tf = "reader-text-hover-id";
function nf(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const Ms = "reader-text-hover-tools";
function fn({
  className: e,
  state: t,
  label: n,
  title: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ p(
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
const rf = 26, of = 220;
function af(e, t = of) {
  return e.height < rf * 2 || e.width < t;
}
function sf({ state: e }) {
  return /* @__PURE__ */ p(e === "copied" ? Sr : e === "failed" ? vt : Ba, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 });
}
function lf({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [l, c] = x("idle"), [u, d] = x("idle"), [f] = x(() => nf()), m = A([]), g = (e == null ? void 0 : e.itemId) || "";
  if ($(() => {
    c("idle"), d("idle");
    const T = m.current;
    return () => {
      T.forEach((R) => window.clearTimeout(R)), m.current = [];
    };
  }, [g]), !e) return null;
  const h = ji(e.highlight.region, t), y = ze(e.highlight.region), v = (T, R) => async (M) => {
    M.preventDefault(), M.stopPropagation();
    const E = await Yd(T);
    R(E ? "copied" : "failed"), m.current.push(window.setTimeout(() => R("idle"), 1200));
  }, S = y === "formula" ? "复制 LaTeX" : "复制", b = a || e.rect, w = s || (af(b) ? "outside" : "inside");
  return /* @__PURE__ */ p("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ p(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": y,
      style: b,
      children: /* @__PURE__ */ N(
        "div",
        {
          className: Ms,
          "data-placement": w,
          style: w === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ p(
              fn,
              {
                className: tf,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: v(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && Nr(y) ? /* @__PURE__ */ p(
              fn,
              {
                className: Qd,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (T) => {
                  T.preventDefault(), T.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ p(Tn, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null,
            h ? /* @__PURE__ */ p(
              fn,
              {
                className: Zd,
                state: l,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: l === "copied" ? "已复制" : l === "failed" ? "复制失败" : S,
                onClick: v(h, c),
                children: /* @__PURE__ */ p(sf, { state: l })
              }
            ) : null,
            o ? /* @__PURE__ */ p(
              fn,
              {
                className: ef,
                state: "idle",
                label: "放大看这一块",
                title: y === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (T) => {
                  T.preventDefault(), T.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ p(Ji, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function cf(e, t) {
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
function uf(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = lt(
      cf(e, a),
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
const df = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', ff = 256, Bt = /* @__PURE__ */ new Map();
function mf(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function xs(e) {
  const t = `${e || ""}`, { text: n, slots: r } = bl(t, { bareLatex: !0 }), o = mf(n), a = vl(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = Bt.get(t);
  if (!s && (s = wl(o, r), Bt.set(t, s), Bt.size > ff)) {
    const i = Bt.keys().next().value;
    i !== void 0 && Bt.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function Bn(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function Xe(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function hf(e, t) {
  const n = e.typography, r = Xe(t) || 1, o = Xe(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = Bn(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, l = Math.max(5.5 * r, Math.min(s, i * r)), c = Xe(n == null ? void 0 : n.fit_min_font_size_pt), u = Xe(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (c || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : l
  ), m = o ? o * r : l, g = Xe(n == null ? void 0 : n.leading_em), h = [
    Xe(n == null ? void 0 : n.padding_top_pt) || 0,
    Xe(n == null ? void 0 : n.padding_right_pt) || 0,
    Xe(n == null ? void 0 : n.padding_bottom_pt) || 0,
    Xe(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((y) => y * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || df,
    fontSizePx: Math.max(d, Math.min(f, m)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: g ? 1 + g : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (Bn(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : Bn(e.kind) ? "center" : "justify",
    padding: h,
    exact: !!o
  };
}
function pf(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: a } = r, s = /* @__PURE__ */ new Map(), i = (d) => {
    const f = s.get(d);
    if (f !== void 0) return f;
    const { width: m, height: g } = e(d), h = m <= t + 0.5 && g <= n + 0.5;
    return s.set(d, h), h;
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
const gf = 512, Ht = /* @__PURE__ */ new Map();
let ar = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  ar += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  ar += 1;
}));
function yf(e, t, n, r) {
  return [
    ar,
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
function _r({ item: e, pageScale: t }) {
  const n = A(null), r = U(
    () => xs(e.translatedText),
    [e.translatedText]
  ), [o, a] = x(r.fallbackHtml), s = U(
    () => hf(e, t),
    [e, t]
  );
  $(() => {
    let d = !0;
    return a(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && a(f);
    }), () => {
      d = !1;
    };
  }, [r]), De(() => {
    const d = n.current;
    if (!d) return;
    const [f, m, g, h] = s.padding, y = Math.max(1, e.rect.width - h - m), v = Math.max(1, e.rect.height - f - g), S = yf(o, y, v, s);
    let b = Ht.get(S);
    if (b === void 0 && (b = pf(
      (w) => (d.style.fontSize = `${w}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      y,
      v,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), Ht.set(S, b), Ht.size > gf)) {
      const w = Ht.keys().next().value;
      w !== void 0 && Ht.delete(w);
    }
    d.style.fontSize = `${b.toFixed(2)}px`;
  }, [o, e.rect.height, e.rect.width, s]);
  const [i, l, c, u] = s.padding;
  return /* @__PURE__ */ p(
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
      children: /* @__PURE__ */ p(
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
function bf({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = U(
    () => uf(e, t, n, r),
    [r, e, t, n]
  );
  return o.length ? /* @__PURE__ */ p(
    "div",
    {
      className: "reader-live-translation-overlay",
      "data-live-translation-page": e == null ? void 0 : e.page_idx,
      "data-live-translation-generation": t == null ? void 0 : t.generation,
      "aria-hidden": "true",
      children: o.map((a) => /* @__PURE__ */ p(
        _r,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const vf = nn(bf);
function wf({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((a) => t.has(a.itemId) && a.itemId !== r);
  return o.length ? /* @__PURE__ */ p("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((a) => {
    const s = a.highlight.pageSize.width;
    return /* @__PURE__ */ N("div", { className: "reader-edited-block", "data-reader-edited-id": a.itemId, children: [
      /* @__PURE__ */ p(
        _r,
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
      /* @__PURE__ */ p("span", { className: "reader-edited-badge", style: { left: a.rect.left, top: a.rect.top }, children: "待排版" })
    ] }, a.itemId);
  }) }) : null;
}
const Sf = nn(wf), As = 24, rt = As * 2 + 4, Ye = 24, Tf = 4, kf = 6, pt = (e) => e.left + e.width, it = (e) => e.top + e.height;
function Kt(e, t) {
  const n = Math.min(pt(e), pt(t)) - Math.max(e.left, t.left), r = Math.min(it(e), it(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const _o = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= pt(t) && r >= t.top && r <= it(t);
}, If = (e) => e.height > 40 && e.height > e.width * 2.5;
function Ef(e, t, n) {
  if (!t.length || e.height < Ye || e.width < n + 8) return null;
  const r = Math.max(...t.map(it)), o = pt(e) - 4 - n;
  for (const a of [r, it(e) - 2]) {
    const s = Math.max(e.top, a - Ye), i = { left: o, top: s, width: n, height: Ye };
    if (!t.some((l) => Kt(i, l) > 0)) return s - e.top;
  }
  return null;
}
function Pf(e, t) {
  const n = [], r = (a) => {
    const s = As + Tf, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: pt(e), top: i, width: s, height: rt } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: rt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - Ye - 3, width: rt, height: Ye + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: it(e), width: rt, height: Ye + 3 } }), r(!0);
  const o = Ef(e, t, rt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: pt(e) - 4 - rt, top: e.top + o, width: rt, height: Ye } }), n;
}
function Rf(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((S) => S.width > 0 && S.height > 0 && !If(S)), i = s.filter((S) => _o(S, t)), l = s.filter((S) => !_o(S, t)), c = n.filter((S) => S !== t && Kt(S, t) < t.width * t.height * 0.5), u = Pf(t, i).filter(({ box: S, overhang: b }) => {
    const w = b ? kf : 0;
    return S.left >= -w && pt(S) <= r + w && S.top >= 0 && it(S) <= o;
  }), d = ({ placement: S, tailTop: b }) => b === void 0 ? { placement: S } : { placement: S, tailTop: b }, f = ({ box: S }) => !l.some((b) => Kt(S, b) > 0), m = u.filter((S) => S.placement !== "tail"), g = m.find((S) => f(S) && !c.some((b) => Kt(S.box, b) > 0));
  if (g) return d(g);
  const h = m.find(f) || u.find((S) => S.placement === "tail" && f(S));
  if (h) return d(h);
  let y = null, v = Number.POSITIVE_INFINITY;
  for (const S of u) {
    const b = l.reduce((w, T) => w + Kt(S.box, T), 0);
    b < v && (y = S, v = b);
  }
  return y ? d(y) : { placement: "outside" };
}
function Mf(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - Ye - 3 : it(r);
  return t >= r.left - 4 && t <= r.left + rt + 4 && n >= a && n <= a + Ye + 3;
}
const Hn = (e) => e.left + e.width, jn = (e) => e.top + e.height;
function xf(e, t, n = 3, r = 6) {
  let o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const c of t) {
    if (c.width <= 0 || c.height <= 0) continue;
    const u = c.left + c.width / 2, d = c.top + c.height / 2;
    u < e.left || u > Hn(e) || d < e.top || d > jn(e) || (o = Math.min(o, c.left), a = Math.min(a, c.top), s = Math.max(s, Hn(c)), i = Math.max(i, jn(c)));
  }
  if (!Number.isFinite(o)) return e;
  const l = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, a - n),
    width: 0,
    height: 0
  };
  return l.width = Math.min(Hn(e) + r, s + n) - l.left, l.height = Math.min(jn(e) + r, i + n) - l.top, l.width * l.height < e.width * e.height * 0.3 && l.height < 24 ? e : l;
}
function Af(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function Nf(e, t, n, r) {
  const [o, a] = x(null);
  return De(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? Af(s) : [], l = ze(t.highlight.region) === "figure", c = i.length && !l ? xf(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: c, ...Rf({ frame: c, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function _f({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = x(null), [i, l] = x(!1), [c, u] = x([]), [d, f] = x(""), [m, g] = x(""), [h, y] = x(!1), [v, S] = x(null), [b, w] = x([]), T = r.drafts, R = r.generation, M = _(async (k, I) => {
    if (e)
      try {
        u(zd(await e.fetchRevisions(k, I)));
      } catch {
        u([]);
      }
  }, [e]);
  $(() => {
    if (s(null), u([]), S(null), w([]), g(""), !e || !t || !n) return;
    let k = !1;
    return l(!0), e.loadItem(t, n).then((I) => {
      if (k) return;
      const P = I == null ? void 0 : I.item;
      if (!P) throw new Error("找不到这一段的译文。");
      const C = `${(I == null ? void 0 : I.item_id) || n}`, { source: F, translated: W } = Dd(P);
      s({ readerItemId: n, itemId: C, source: F, current: W }), f(T.get(n) ?? W);
    }).catch((I) => {
      k || S({ tone: "error", message: (I == null ? void 0 : I.message) || "读取这段译文失败。" });
    }).finally(() => {
      k || l(!1);
    }), M(t, n), () => {
      k = !0;
    };
  }, [e, t, n, M]);
  const E = _((k) => {
    f(k), n && T.set(n, k);
  }, [n, T]), L = _(async (k, I) => {
    if (!e || !a || h) return !1;
    const P = k ?? d;
    if (!P.trim()) return !1;
    y(!0), S(null), w([]);
    try {
      const C = await e.revise(t, a.itemId, {
        translated_text: P,
        source: "user",
        reason: (I ?? m).trim() || "在阅读页手动修改",
        ...R.current != null ? { expected_generation: R.current } : {}
      }), F = Number(C == null ? void 0 : C.generation);
      return Number.isFinite(F) && (R.current = F), T.delete(a.readerItemId), s({ ...a, current: P }), f(P), g(""), (C == null ? void 0 : C.changed) === !1 ? S({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, P), S({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), M(t, a.readerItemId), !0;
    } catch (C) {
      const F = C;
      return (F == null ? void 0 : F.reason) === "generation_mismatch" && (R.current = null), S({ tone: "error", message: (F == null ? void 0 : F.message) || "保存失败，请稍后再试。" }), w(Ud(F == null ? void 0 : F.issues)), !1;
    } finally {
      y(!1);
    }
  }, [e, a, h, d, m, t, o, M, T, R]), D = _(() => {
    n && T.delete(n);
  }, [n, T]);
  return {
    loading: i,
    loaded: (a == null ? void 0 : a.readerItemId) === n ? a : null,
    history: c,
    draft: d,
    setDraft: E,
    reason: m,
    setReason: g,
    saving: h,
    status: v,
    issues: b,
    save: L,
    discardDraft: D
  };
}
const Ns = "reader-inline-edit";
function Lf({ text: e }) {
  const [t, n] = x("");
  return $(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = xs(e);
      n(a.fallbackHtml), a.richHtml.then((s) => {
        r && n(s);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ N("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ p("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ p("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function Cf({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var D;
  const s = e.itemId, i = _f({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [l, c] = x(!1), [u, d] = x(!1), f = A(null), m = Jd(e.rect, t), g = U(() => Kd(o), [o]), h = g.indexOf(s), { loaded: y } = i, v = i.saving || i.loading, S = n.blockedReason, b = !y || i.draft === y.current, { close: w, select: T } = n, R = _((k) => {
    const I = g[h + k];
    I && (T(I), a == null || a(I));
  }, [g, h, T, a]), M = _(() => {
    i.discardDraft(), w();
  }, [i, w]), E = _(async (k, I) => {
    await i.save(k, I) && w();
  }, [i, w]);
  $(() => {
    const k = (I) => {
      !I.altKey || I.key !== "ArrowUp" && I.key !== "ArrowDown" || (I.preventDefault(), R(I.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", k), () => window.removeEventListener("keydown", k);
  }, [R]), De(() => {
    const k = f.current;
    if (!k) return;
    k.style.height = "auto";
    const I = m.mode === "inline" ? m.minHeight : 0;
    k.style.height = `${Math.max(I, k.scrollHeight + 2)}px`;
  }, [i.draft, y, m.mode, m.mode === "inline" ? m.minHeight : 0]);
  const L = m.mode === "inline" ? { left: m.left, top: m.top, width: m.width } : { left: m.left, width: m.width, top: m.top, bottom: m.bottom };
  return /* @__PURE__ */ N(Pe, { children: [
    m.mode === "popout" ? /* @__PURE__ */ p("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ N(
      "div",
      {
        className: `${Ns} is-${m.mode}`,
        style: L,
        role: "group",
        "aria-label": `改第 ${((D = n.target) == null ? void 0 : D.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
        "data-inline-edit-mode": m.mode,
        onPointerDown: (k) => k.stopPropagation(),
        children: [
          r && (y != null && y.source) ? /* @__PURE__ */ p(
            G,
            {
              className: `reader-inline-edit-source${l ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: l ? "收起原文" : "展开原文",
              onClick: () => c((k) => !k),
              children: y.source
            }
          ) : null,
          S ? /* @__PURE__ */ p("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: S }) : null,
          i.loading ? /* @__PURE__ */ p("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          y ? /* @__PURE__ */ p(
            yl,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: v || !!S,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (k) => i.setDraft(k.target.value),
              onKeyDown: (k) => {
                k.key === "Enter" && (k.metaKey || k.ctrlKey) ? (k.preventDefault(), b || E()) : k.key === "Escape" && (k.preventDefault(), M());
              }
            }
          ) : null,
          y ? /* @__PURE__ */ p(Lf, { text: i.draft }) : null,
          /* @__PURE__ */ N("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ p(ft, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: h <= 0, onClick: () => R(-1), children: /* @__PURE__ */ p(Gi, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ p(ft, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: h < 0 || h >= g.length - 1, onClick: () => R(1), children: /* @__PURE__ */ p(kn, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ p(
              Tr,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: v || !!S || !y,
                onChange: (k) => i.setReason(k.target.value),
                onKeyDown: (k) => {
                  k.key === "Enter" ? (k.preventDefault(), b || E()) : k.key === "Escape" && (k.preventDefault(), M());
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ N(
              G,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((k) => !k),
                children: [
                  /* @__PURE__ */ p(Xi, { size: 13, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ p(G, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: M, children: "取消" }),
            /* @__PURE__ */ p(
              G,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: v || !!S || b || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  E();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ p("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ p("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((k) => /* @__PURE__ */ p("li", { children: k }, k)) }) : null,
          u && y && i.history.length ? /* @__PURE__ */ p("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((k, I) => {
            const P = k.text === y.current, C = [Fd(k.ts), k.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ N("li", { "data-block-edit-history": k.label, "data-current": P ? "true" : void 0, children: [
              /* @__PURE__ */ N("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ N("span", { children: [
                  C,
                  P ? "（现在用的）" : "",
                  k.reason ? ` · ${k.reason}` : ""
                ] }),
                P ? null : /* @__PURE__ */ p(
                  G,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: v || !!S,
                    onClick: () => {
                      E(k.text, `回到「${C.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ p("p", { className: "reader-inline-edit-history-text", children: k.text })
            ] }, `${k.ts}:${I}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const Lo = 6e3;
function _s(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function Ls(e, t, n, r) {
  const o = e.width * t.width, a = e.height * t.height;
  let s = n * r / Math.max(1, o);
  const i = Math.max(o, a) * s;
  return i > Lo && (s *= Lo / i), {
    scale: s,
    offsetX: -e.left * t.width * s,
    offsetY: -e.top * t.height * s,
    canvasWidth: Math.max(1, Math.round(o * s)),
    canvasHeight: Math.max(1, Math.round(a * s)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (a / Math.max(1, o)))
  };
}
function Ln({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: a
}) {
  const s = A(null), [i, l] = x({ status: "loading", cssHeight: 0 }), c = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return $(() => {
    let u = !1, d = null;
    return l((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const m = f.getViewport({ scale: 1 }), g = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), h = Ls(n, m, r, g), y = s.current, v = y == null ? void 0 : y.getContext("2d");
        if (!y || !v) return;
        y.width = h.canvasWidth, y.height = h.canvasHeight, l({ status: "loading", cssHeight: h.cssHeight });
        const S = f.getViewport({ scale: h.scale, offsetX: h.offsetX, offsetY: h.offsetY }), b = f.render({ canvasContext: v, viewport: S });
        d = b, await b.promise, u || l({ status: "ready", cssHeight: h.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && l((m) => ({ status: "error", cssHeight: m.cssHeight }));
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
        /* @__PURE__ */ p("canvas", { ref: s, role: "img", "aria-label": a ?? `第 ${t} 页的一块`, style: { width: r, height: i.cssHeight || void 0 } }),
        i.status === "error" ? /* @__PURE__ */ p("p", { className: "reader-region-canvas-error", children: "这一块没画出来。" }) : null
      ]
    }
  );
}
const $f = 1600, Cn = { left: 0, top: 0, width: 1, height: 1 };
function Cs(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function Df(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (c) => Math.min(1, Math.max(0, (c - e.left) / e.width)), o = (c) => Math.min(1, Math.max(0, (c - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), l = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || l - i < 0.02 ? null : { left: a, top: i, width: s - a, height: l - i };
}
async function Of(e, t, n = Cn, r = $f) {
  const o = await e.getPage(t), a = Ls(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, Cs(s);
}
async function zf(e, t = Cn) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), Cs(s);
}
function Ff(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function $s(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const jt = /* @__PURE__ */ new Map(), Bf = 512;
function Co(e) {
  let t = jt.get(e);
  if (!t && (t = Sl(e, !1).then($s), jt.set(e, t), jt.size > Bf)) {
    const n = jt.keys().next().value;
    n !== void 0 && jt.delete(n);
  }
  return t;
}
function Hf(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const $o = "rgb(40, 110, 215)", jf = 70, Uf = 1400, Wf = 520, Kf = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function Vf(e) {
  if (Kf() || typeof e.animate != "function") return;
  const t = Hf(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: $o }, { color: $o, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function qf(e, t, n) {
  return !t || !n ? Co(e) : n(t).then((r) => $s(r) ?? Co(e));
}
function Jf({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: l = "", textMarks: c }) {
  const u = U(() => {
    const y = /* @__PURE__ */ new Map(), v = [...e.blocks, ...e.tables.flatMap((S) => S.blocks)];
    for (const S of v) for (const b of S.lines) for (const w of b.items) "tex" in w && y.set(w.tex, w.svg);
    return [...y];
  }, [e]), [d, f] = x(() => /* @__PURE__ */ new Map());
  $(() => {
    let y = !0;
    return Promise.all(u.map(async ([v, S]) => [v, await qf(v, S, s)])).then((v) => {
      y && f(new Map(v));
    }), () => {
      y = !1;
    };
  }, [u, s]);
  const m = Date.now() - o < 1500, g = A(null);
  $(() => {
    const y = g.current;
    if (!a || !y || typeof IntersectionObserver > "u") return;
    const v = [...y.querySelectorAll(".reader-layout-block")];
    for (const w of v) w.removeAttribute("data-risen");
    const S = /* @__PURE__ */ new Set(), b = new IntersectionObserver((w) => {
      for (const T of w) {
        if (!T.isIntersecting) continue;
        const R = T.target;
        R.setAttribute("data-risen", "run"), b.unobserve(R);
        const M = R.querySelectorAll(".reader-layout-line").length, E = setTimeout(() => {
          S.delete(E), R.setAttribute("data-risen", "done");
        }, Math.min(M * jf, Uf) + Wf + 100);
        S.add(E);
      }
    }, { threshold: 0.2 });
    for (const w of v) b.observe(w);
    return () => {
      b.disconnect();
      for (const w of S) clearTimeout(w);
    };
  }, [a, e]);
  const h = (y) => {
    var v;
    `${((v = globalThis.getSelection) == null ? void 0 : v.call(globalThis)) || ""}`.trim() || Vf(y.currentTarget);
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
        e.erase.map((y, v) => /* @__PURE__ */ p("rect", { x: y.rect[0], y: y.rect[1], width: y.rect[2] - y.rect[0], height: y.rect[3] - y.rect[1], fill: Ot(y.fill) }, `erase:${v}`)),
        e.covers.map((y, v) => /* @__PURE__ */ p(
          "rect",
          {
            x: y.rect[0],
            y: y.rect[1],
            width: y.rect[2] - y.rect[0],
            height: y.rect[3] - y.rect[1],
            fill: Ot(y.fill)
          },
          `${y.block}:${v}`
        )),
        e.tables.flatMap((y) => [
          ...(y.cover ? [y.cover] : []).map((v) => /* @__PURE__ */ p("rect", { x: v.rect[0], y: v.rect[1], width: v.rect[2] - v.rect[0], height: v.rect[3] - v.rect[1], fill: Ot(v.fill) }, `${y.id}:cover`)),
          ...y.rules.map((v, S) => /* @__PURE__ */ p("rect", { x: v.rect[0], y: v.rect[1], width: v.rect[2] - v.rect[0], height: v.rect[3] - v.rect[1], fill: Ot(v.fill) }, `${y.id}:rule:${S}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((y) => y.blocks)].map((y, v) => {
          const S = Ot(y.color);
          return /* @__PURE__ */ p(
            "g",
            {
              className: `reader-layout-block${m ? " is-arriving" : ""}`,
              "data-html-block": y.id,
              fill: S,
              fontSize: y.fontSize,
              fontWeight: y.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": v, color: S },
              children: y.lines.map((b, w) => /* @__PURE__ */ N("g", { className: "reader-layout-line", style: { "--l": w }, children: [
                l ? Gf(b, l).map(([T, R], M) => /* @__PURE__ */ p(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: T,
                    y: b.baseline - y.fontSize * 0.9,
                    width: R - T,
                    height: y.fontSize * 1.2,
                    rx: y.fontSize * 0.15
                  },
                  `find:${M}`
                )) : null,
                b.items.map((T, R) => {
                  const M = `${w}:${R}`;
                  if ("tex" in T) {
                    const E = d.get(T.tex), L = y.fontSize;
                    return E ? /* @__PURE__ */ p(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: T.x,
                        y: b.baseline - T.h * L,
                        width: Math.max(0.01, T.w * L),
                        height: Math.max(0.01, (T.h + T.d) * L),
                        viewBox: E.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": T.tex,
                        "data-baseline": b.baseline,
                        onClick: h,
                        dangerouslySetInnerHTML: { __html: E.inner }
                      },
                      M
                    ) : null;
                  }
                  return /* @__PURE__ */ p(
                    "text",
                    {
                      x: T.x,
                      y: b.baseline,
                      lang: T.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: T.font && (i != null && i.get(T.font)) ? `"${i.get(T.font)}", ${r}` : void 0,
                      children: T.t
                    },
                    M
                  );
                }),
                c ? Xf(b, c).map(({ mark: T, x0: R, x1: M }, E) => /* @__PURE__ */ N(
                  "g",
                  {
                    className: T.className,
                    ...T.attrs ?? {},
                    children: [
                      /* @__PURE__ */ p("rect", { className: "reader-layout-mark-hit", x: R, y: b.baseline - y.fontSize * 0.9, width: M - R, height: y.fontSize * 1.2 }),
                      /* @__PURE__ */ p("line", { className: "reader-layout-mark-line", x1: R, x2: M, y1: b.baseline + y.fontSize * 0.18, y2: b.baseline + y.fontSize * 0.18 })
                    ]
                  },
                  `mark:${E}`
                )) : null
              ] }, w))
            },
            `${y.id}:${o}:${a ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function Gf(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Lr(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(Ds(e, s, s + n.length));
  return a;
}
function Lr(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function Ds(e, t, n) {
  const { starts: r } = Lr(e), o = (s) => {
    const i = e.items[s + 1], l = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, l.x);
  }, a = (s) => {
    let i = 0;
    for (let l = 0; l < r.length; l += 1) r[l] <= s && (i = l);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function Xf(e, t) {
  if (!e.items.length) return [];
  const { text: n } = Lr(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = Ds(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function Cr({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: l, textMarks: c, coverWhileLoading: u = !1 }) {
  var b;
  const [d, f] = x(null), m = e.pages.has(t);
  $(() => {
    if (!m) return;
    let w = !0;
    return e.loadPage(t).then((T) => {
      w && f({ source: e, page: t, data: T });
    }), () => {
      w = !1;
    };
  }, [e, t, m]);
  const g = U(() => new Map(e.fonts.flatMap((w) => w.key ? [[w.key, w.family]] : [])), [e]), h = U(() => (w) => e.loadMath(w), [e]);
  if (!m) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ p("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const v = d.data;
  if (!v) return null;
  const S = ((b = e.background) == null ? void 0 : b.pageFor(t)) ?? null;
  return /* @__PURE__ */ N(Pe, { children: [
    i && S ? /* @__PURE__ */ p(Ln, { pdf: i, page: S, region: Cn, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ p(
      Jf,
      {
        page: v,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: a,
        charRise: s,
        loadMath: h,
        fontByKey: g,
        findTerm: l,
        textMarks: c
      }
    )
  ] });
}
const Os = rn(null), zs = rn(null);
function Yf({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ p(Os.Provider, { value: e, children: /* @__PURE__ */ p(zs.Provider, { value: t, children: n }) });
}
function Ue() {
  return mt(Os);
}
function $r() {
  return mt(zs);
}
const Fs = 1.414;
function Zf({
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
  hoveredRegionId: m,
  onHoverRegion: g,
  liveTranslationLayout: h,
  liveTranslationPage: y,
  showLiveTranslation: v = r === "source",
  liveTranslationMissing: S = !1
}) {
  var he, Ee;
  const b = Ue(), w = b == null ? void 0 : b.revisedBlocks, T = b == null ? void 0 : b.blockEdit, R = T == null ? void 0 : T.pendingEdits, M = b == null ? void 0 : b.editBlock, E = (b == null ? void 0 : b.findTerm) || "", L = r === "translated" ? "translated" : b != null && b.compareVersion ? "compare" : "source", D = r === "translated" ? (b == null ? void 0 : b.translatedLayout) ?? null : null, k = !!(D != null && D.source.pages.has(e)), I = b == null ? void 0 : b.textMarks, P = U(
    () => I ? ({ str: B }) => Ld(B, I(B), E) : E ? ({ str: B }) => Wt(B, E) : void 0,
    [E, I]
  ), C = A(l ?? Fs), [F, W] = x(C.current);
  $(() => {
    l != null && Math.abs(l - C.current) >= 1e-3 && (C.current = l, W(l));
  }, [l]);
  const j = A(u);
  j.current = u;
  const te = A(null), ie = A((B) => {
    var oe;
    te.current = B, (oe = j.current) == null || oe.call(j, B);
  }).current, ne = A(null), ue = A(`${t}@${n}`);
  De(() => {
    const B = `${t}@${n}`;
    ue.current !== B && (ue.current = B, o && em(te.current, ne.current));
  }, [o, n, t]), $(() => {
    o || Un(ne.current);
  }, [o]), $(() => () => Un(ne.current), []);
  const re = Math.max(120, Math.floor(t * F)), Se = Math.max(re, Math.ceil(s || 0)), pe = lt(d, t, re), de = U(
    () => Xd(f, t, re),
    [re, f, t]
  ), [we, Le] = x(null), z = typeof g == "function", K = z ? m ?? null : we, Z = (B) => {
    z ? B !== (m ?? null) && (g == null || g(B)) : Le((oe) => oe === B ? oe : B);
  }, le = U(
    () => de.find((B) => B.itemId === K) || null,
    [K, de]
  ), ce = r === "translated" && ((he = T == null ? void 0 : T.target) == null ? void 0 : he.itemId) || "", Q = U(
    () => ce && de.find((B) => B.itemId === ce) || null,
    [ce, de]
  ), fe = Nf(te, o ? le : null, de, t), Me = (B) => {
    var me, xe, Ae, Ne;
    if (B.pointerType === "touch") return;
    if (b != null && b.pointerTaken) {
      Z(null);
      return;
    }
    if (B.buttons !== 0) {
      Z(null);
      return;
    }
    if ((xe = (me = B.target) == null ? void 0 : me.closest) != null && xe.call(me, `.${Ms}`) || (Ne = (Ae = B.target) == null ? void 0 : Ae.closest) != null && Ne.call(Ae, `.${Ns}`)) return;
    const oe = B.currentTarget.getBoundingClientRect(), O = B.clientX - oe.left, V = B.clientY - oe.top;
    if (Mf(fe, O, V)) return;
    const se = No(de, O, V);
    Z((se == null ? void 0 : se.itemId) || null);
  }, ge = (B) => {
    if (B.pointerType === "mouse") return;
    const oe = B.currentTarget.getBoundingClientRect(), O = No(
      de,
      B.clientX - oe.left,
      B.clientY - oe.top
    );
    Z((O == null ? void 0 : O.itemId) || null);
  }, ae = (B) => {
    !Number.isFinite(B) || B <= 0 || Math.abs(C.current - B) < 1e-3 || (C.current = B, W(B), c == null || c(e, B));
  };
  return /* @__PURE__ */ N(
    "div",
    {
      ref: ie,
      [Re]: e,
      [Ie]: r,
      [Pr]: re,
      className: Rr,
      onPointerMoveCapture: Me,
      onPointerDown: ge,
      onDoubleClick: (B) => {
        const oe = b == null ? void 0 : b.zoomBlock;
        !oe || b != null && b.pointerTaken || !le || ze(le.highlight.region) === "figure" && (B.preventDefault(), oe(le.itemId));
      },
      onPointerLeave: (B) => {
        B.pointerType === "mouse" && Z(null);
      },
      style: {
        width: t,
        height: Se,
        minHeight: Se
      },
      children: [
        o ? /* @__PURE__ */ p(
          Ni,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !k,
            customTextRenderer: P,
            renderAnnotationLayer: !1,
            className: cs,
            loading: /* @__PURE__ */ p(
              "div",
              {
                className: En,
                style: { width: t, height: re }
              }
            ),
            onLoadSuccess: (B) => {
              try {
                const oe = B.getViewport({ scale: 1 });
                if (oe.width > 0) {
                  const O = oe.height / oe.width;
                  ae(O);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              Un(ne.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ p(
          "div",
          {
            className: En,
            style: { width: t, height: re },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ p("div", { ref: ne, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        pe ? /* @__PURE__ */ p(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: pe,
            "aria-hidden": "true"
          }
        ) : null,
        o && a && v ? /* @__PURE__ */ p(
          vf,
          {
            layoutPage: h,
            pageState: y,
            width: t,
            height: re
          }
        ) : null,
        o && v && S ? /* @__PURE__ */ p("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (R != null && R.size) ? /* @__PURE__ */ p(Sf, { targets: de, edits: R, width: t, excludeId: Q == null ? void 0 : Q.itemId }) : null,
        o && Q && T ? /* @__PURE__ */ p(
          Cf,
          {
            target: Q,
            page: { width: t, height: re },
            edit: T,
            showSource: !!(b != null && b.editShowsSource),
            regions: b == null ? void 0 : b.regions,
            jumpToBlock: b == null ? void 0 : b.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (w != null && w.size) ? /* @__PURE__ */ p("div", { className: "reader-revised-markers", "aria-hidden": "true", children: de.filter((B) => w.has(B.itemId)).map((B) => /* @__PURE__ */ p(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": B.itemId,
            style: { left: B.rect.left, top: B.rect.top, height: B.rect.height }
          },
          B.itemId
        )) }) : null,
        o && D && k ? /* @__PURE__ */ p(
          Cr,
          {
            source: D.source,
            page: e,
            width: t,
            height: re,
            fontFamily: D.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: E,
            textMarks: I,
            coverWhileLoading: !0
          }
        ) : null,
        (Ee = b == null ? void 0 : b.pageLayers) == null ? void 0 : Ee.map((B) => /* @__PURE__ */ p(An, { children: B.render({ page: e, width: t, height: re, pane: L, active: o }) }, B.id)),
        /* @__PURE__ */ p(
          lf,
          {
            target: o && !(b != null && b.pointerTaken) && (le == null ? void 0 : le.itemId) !== (Q == null ? void 0 : Q.itemId) ? le : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: le && (w == null ? void 0 : w.get(le.itemId)) || 0,
            onEdit: M,
            onZoom: b == null ? void 0 : b.zoomBlock,
            frameRect: fe == null ? void 0 : fe.rect,
            placement: fe == null ? void 0 : fe.placement,
            tailTop: fe == null ? void 0 : fe.tailTop
          }
        )
      ]
    }
  );
}
const Qf = nn(Zf);
function em(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function Un(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const Wn = 5, tm = "120% 0px", nm = 120, rm = "25% 0px";
let Do = 1;
const Oo = /* @__PURE__ */ new WeakMap();
function om(e) {
  if (!e) return 0;
  const t = Oo.get(e);
  if (t) return t;
  const n = Do;
  return Do += 1, Oo.set(e, n), n;
}
function am() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const sm = xi(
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
    onDocument: m,
    onLoadError: g,
    onNumPagesChange: h,
    activeRegion: y = null,
    regions: v = [],
    readerMetadata: S = null,
    hoveredRegionId: b = null,
    onHoverRegion: w,
    liveTranslation: T,
    showLiveTranslation: R = t === "source",
    liveTranslationPendingLabel: M = "",
    paneAction: E
  }, L) {
    es();
    const { file: D, loading: k, error: I } = Hl(n, r), P = `${n}\0${om(D)}`, C = A(P);
    C.current = P;
    const F = U(() => {
      const H = $l(D);
      return H ? "ranged" in H ? { range: Qa(H.ranged) } : H : null;
    }, [D, n]), [W, j] = x(0), [te, ie] = x(""), [ne, ue] = x(null), [re, Se] = x(480), pe = A(null), de = A(0), we = U(() => am(), []), Le = U(() => ({
      cMapUrl: Nt().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: Nt().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Za,
      disableAutoFetch: !0
    }), []);
    wr(L, () => ne, [ne]), $(() => {
      const H = (Y) => {
        de.current = Y, Se(Y);
      }, J = (Y) => {
        const q = Bc(Y, de.current);
        if (q !== "ignore") {
          if (pe.current && clearTimeout(pe.current), q === "immediate") {
            H(Y);
            return;
          }
          pe.current = setTimeout(() => H(Y), hs);
        }
      }, X = !!(l && l >= 80);
      J(X ? l : (i == null ? void 0 : i.clientWidth) || 0);
      const ye = !X && i && typeof ResizeObserver < "u" ? new ResizeObserver((Y) => {
        var q, be;
        J(((be = (q = Y[0]) == null ? void 0 : q.contentRect) == null ? void 0 : be.width) ?? i.clientWidth);
      }) : null;
      return ye && i && ye.observe(i), () => {
        ye == null || ye.disconnect(), pe.current && clearTimeout(pe.current);
      };
    }, [l, i, a]);
    const z = U(
      () => Oc(re, o),
      [re, o]
    ), [K, Z] = x(() => /* @__PURE__ */ new Map()), [le, ce] = x(() => /* @__PURE__ */ new Set()), [Q, fe] = x(() => /* @__PURE__ */ new Set()), Me = A(/* @__PURE__ */ new Map()), ge = A(null), ae = A(null), [he, Ee] = x(() => /* @__PURE__ */ new Set()), B = A(/* @__PURE__ */ new Map()), oe = _((H, J) => {
      Z((X) => {
        if (X.get(H) === J) return X;
        const ee = new Map(X);
        return ee.set(H, J), ee;
      });
    }, []), O = _((H, J) => {
      const X = Me.current, ee = X.get(H), ye = [ge.current, ae.current];
      if (ee)
        for (const Y of ye)
          try {
            Y == null || Y.unobserve(ee);
          } catch {
          }
      if (J) {
        X.set(H, J);
        for (const Y of ye)
          try {
            Y == null || Y.observe(J);
          } catch {
          }
      } else
        X.delete(H);
    }, []), V = A(/* @__PURE__ */ new Map()), se = _((H) => {
      const J = V.current;
      let X = J.get(H);
      return X || (X = (ee) => O(H, ee), J.set(H, X)), X;
    }, [O]);
    $(() => {
      if (typeof IntersectionObserver > "u") return;
      const H = B.current, J = new IntersectionObserver(
        (X) => {
          const ee = [], ye = [];
          for (const Y of X) {
            const q = Y.target, be = Rn(q);
            Number.isFinite(be) && (Y.isIntersecting ? ee : ye).push(be);
          }
          if ((ee.length || ye.length) && ce((Y) => {
            let q = null;
            for (const be of ee)
              Y.has(be) || (q = q || new Set(Y), q.add(be));
            for (const be of ye)
              Y.has(be) && (q = q || new Set(Y), q.delete(be));
            return q || Y;
          }), ee.length) {
            for (const Y of ee) {
              const q = H.get(Y);
              q && (clearTimeout(q), H.delete(Y));
            }
            fe((Y) => {
              let q = null;
              for (const be of ee)
                Y.has(be) || (q = q || new Set(Y), q.add(be));
              return q || Y;
            });
          }
          for (const Y of ye)
            H.has(Y) || H.set(Y, setTimeout(() => {
              H.delete(Y), fe((q) => {
                if (!q.has(Y)) return q;
                const be = new Set(q);
                return be.delete(Y), be;
              });
            }, nm));
        },
        { root: i, rootMargin: tm, threshold: 0 }
      );
      ge.current = J;
      for (const X of Me.current.values())
        try {
          J.observe(X);
        } catch {
        }
      return () => {
        J.disconnect(), ge.current === J && (ge.current = null);
        for (const X of H.values()) clearTimeout(X);
        H.clear();
      };
    }, [i]), $(() => {
      if (typeof IntersectionObserver > "u") return;
      const H = new IntersectionObserver(
        (J) => {
          Ee((X) => {
            let ee = null;
            for (const ye of J) {
              const Y = Rn(ye.target);
              !Number.isFinite(Y) || ye.isIntersecting === X.has(Y) || (ee = ee || new Set(X), ye.isIntersecting ? ee.add(Y) : ee.delete(Y));
            }
            return ee || X;
          });
        },
        { root: i, rootMargin: rm, threshold: 0 }
      );
      ae.current = H;
      for (const J of Me.current.values())
        try {
          H.observe(J);
        } catch {
        }
      return () => {
        H.disconnect(), ae.current === H && (ae.current = null);
      };
    }, [i]);
    const me = !!i && typeof IntersectionObserver < "u";
    De(() => {
      j(0), ie(""), ce(/* @__PURE__ */ new Set()), fe(/* @__PURE__ */ new Set()), Z(/* @__PURE__ */ new Map()), Me.current.clear();
      const H = B.current;
      for (const J of H.values()) clearTimeout(J);
      H.clear(), h == null || h(0, t);
    }, [P, h, t]);
    const xe = _(
      (H) => {
        if (C.current !== P) return;
        const J = H.numPages;
        j(J), ie(""), h == null || h(J, t), d == null || d({ numPages: J, pane: t }), m && typeof H.getPage == "function" && m(H, t), f && typeof H.getOutline == "function" && vd(H).then((X) => {
          C.current === P && f(X, t);
        }, () => {
        });
      },
      [P, d, f, m, h, t]
    ), Ae = _(
      (H) => {
        if (C.current !== P) return;
        const J = (H == null ? void 0 : H.message) || "PDF 解析失败";
        ie(J), j(0), h == null || h(0, t), g == null || g(H, t);
      },
      [P, g, h, t]
    ), Ne = U(
      () => W > 0 ? Array.from({ length: W }, (H, J) => J + 1) : [],
      [W]
    );
    $(() => {
      typeof IntersectionObserver < "u" || fe(new Set(Ne));
    }, [Ne]);
    const Oe = U(
      () => ht(y, S, t),
      [y, S, t]
    ), He = U(() => {
      const H = /* @__PURE__ */ new Map();
      for (const J of v) {
        const X = ht(J, S, t);
        if (!X) continue;
        const ee = H.get(X.box.page) || [];
        ee.push(X), H.set(X.box.page, ee);
      }
      return H;
    }, [t, S, v]), tt = U(() => {
      const H = /* @__PURE__ */ new Set();
      if (!b) return H;
      for (const [J, X] of He)
        X.some((ee) => ee.itemId === b) && H.add(J);
      return H;
    }, [b, He]), ct = U(() => {
      if (W === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Ne);
      if (le.size === 0) {
        const X = Math.min(W, Wn * 2 + 1);
        return new Set(Array.from({ length: X }, (ee, ye) => ye + 1));
      }
      const J = /* @__PURE__ */ new Set();
      for (const X of le)
        for (let ee = -Wn; ee <= Wn; ee++) {
          const ye = X + ee;
          ye >= 1 && ye <= W && J.add(ye);
        }
      return J;
    }, [W, Ne, i, a, le]), ut = !n || !!I || !!te, qe = n && (I || te) || s;
    return /* @__PURE__ */ N(
      "section",
      {
        ref: ue,
        className: `reader-panel ${on}${a ? "" : " is-hidden"}`,
        [Ie]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (T == null ? void 0 : T.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          E ? /* @__PURE__ */ p("div", { className: "reader-react-pdf-pane-action", children: E }) : null,
          M ? /* @__PURE__ */ N("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ p("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ p("span", { children: M })
          ] }) : null,
          ut && !k ? /* @__PURE__ */ p("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: qe }) : null,
          k ? /* @__PURE__ */ p("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          F && !I ? /* @__PURE__ */ p("div", { className: "reader-viewer-wrap reader-react-pdf-wrap", children: /* @__PURE__ */ p(
            _i,
            {
              file: F,
              loading: null,
              error: null,
              options: Le,
              onLoadSuccess: xe,
              onLoadError: Ae,
              className: "reader-react-pdf-document",
              children: Ne.map((H) => {
                if (ct.has(H))
                  return /* @__PURE__ */ p(
                    Qf,
                    {
                      pane: t,
                      pageNumber: H,
                      width: z,
                      devicePixelRatio: we,
                      active: Q.has(H),
                      textLayer: !me || he.has(H),
                      syncedMinHeight: (c == null ? void 0 : c.get(H)) || 0,
                      onMetrics: u,
                      cachedAspect: K.get(H),
                      onAspectChange: oe,
                      sentinelRef: se(H),
                      regionHighlight: (Oe == null ? void 0 : Oe.box.page) === H ? Oe : null,
                      regionTargets: He.get(H),
                      hoveredRegionId: b && tt.has(H) ? b : null,
                      onHoverRegion: w,
                      liveTranslationLayout: T == null ? void 0 : T.layoutByPage.get(H - 1),
                      liveTranslationPage: T == null ? void 0 : T.pagesByPage.get(H - 1),
                      showLiveTranslation: R,
                      liveTranslationMissing: Uu(T, H - 1)
                    },
                    `${t}-${H}`
                  );
                const X = K.get(H) ?? Fs, ee = Math.max(120, Math.floor(z * X)), ye = Math.max(ee, Math.ceil((c == null ? void 0 : c.get(H)) || 0));
                return /* @__PURE__ */ p(
                  "div",
                  {
                    ref: se(H),
                    [Re]: H,
                    [Ie]: t,
                    [Pr]: ee,
                    className: `${Rr} is-placeholder`,
                    style: {
                      width: z,
                      height: ye,
                      minHeight: ye
                    },
                    children: /* @__PURE__ */ p(
                      "div",
                      {
                        className: En,
                        style: { width: z, height: ee },
                        "aria-hidden": !0
                      }
                    )
                  },
                  `${t}-${H}`
                );
              })
            },
            P
          ) }) : null
        ]
      }
    );
  }
), zo = nn(sm), im = 2e3, lm = 6, cm = 500, Fo = "reader-react-resizing";
function um(e, t) {
  const n = A(null), r = A(null);
  De(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const w = dm(e), T = Jt(e, w);
      if (!T) return;
      s = { pane: w, progress: T, started: performance.now() };
    }
    const { pane: i, progress: l, started: c } = s;
    let u = 0, d = null, f = e.scrollHeight, m = f, g = 0, h = c;
    const y = /* @__PURE__ */ new WeakMap(), v = typeof ResizeObserver > "u" ? null : new ResizeObserver((w) => {
      let T = !1;
      for (const R of w) {
        const M = Math.round(R.contentRect.height);
        y.has(R.target) && y.get(R.target) !== M && (T = !0), y.set(R.target, M);
      }
      T && _t(e, l, "auto", i);
    }), S = () => {
      var w;
      d && clearTimeout(d), cancelAnimationFrame(u), v == null || v.disconnect(), e.classList.remove(Fo);
      for (const T of Bo) e.removeEventListener(T, S);
      ((w = r.current) == null ? void 0 : w.stop) === S && (r.current = null);
    }, b = () => {
      _t(e, l, "auto", i);
      const w = e.scrollHeight;
      g = w === m ? g + 1 : 0, m = w;
      const T = performance.now() - h;
      g >= lm && (w !== f || T > cm) || T > im ? S() : u = requestAnimationFrame(b);
    };
    for (const w of Bo) e.addEventListener(w, S, { passive: !0 });
    for (const w of Array.from(e.children)) v == null || v.observe(w);
    e.classList.add(Fo), r.current = { ...s, stop: S }, d = setTimeout(() => {
      d = null, h = performance.now(), f = e.scrollHeight, m = f, g = 0, u = requestAnimationFrame(b);
    }, hs);
  }, [e, t]), $(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function dm(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Re}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Ie) || null;
  }
  return null;
}
const Bo = ["wheel", "touchstart", "keydown", "pointerdown"];
function fm(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function mm(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(on)) && ((n = e.hasAttribute) != null && n.call(e, Ie)));
}
function hm(e, t) {
  $(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!mm(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${on}[${Ie}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const l = fm(a, i);
        if (l === null || Math.abs(i.scrollLeft - l) < 1) continue;
        const c = i.scrollLeft;
        i.scrollLeft = l, Math.abs(i.scrollLeft - c) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function pm(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), l = t - i, c = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: l * c };
}
function gm(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const Ho = 12;
function Dr(e) {
  return Array.from(e.querySelectorAll(`.${on}[${Ie}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function ym(e) {
  const t = e.getBoundingClientRect();
  return Dr(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute(Ie) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function bm(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function vm(e, t) {
  return e ? Dr(e).find((n) => n.getAttribute(Ie) === t) ?? null : null;
}
function wm({ shellEl: e }) {
  const [t, n] = x([]), r = A(0), o = _(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = ym(e);
      n((i) => bm(i, s) ? i : s);
    }));
  }, [e]);
  $(() => {
    if (!e) return;
    o();
    const s = e.ownerDocument.defaultView;
    e.addEventListener("scroll", o, { capture: !0, passive: !0 });
    const i = s && typeof s.ResizeObserver < "u" ? new s.ResizeObserver(o) : null, l = () => {
      if (i) {
        i.disconnect(), i.observe(e);
        for (const d of Dr(e))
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
  return a.length ? /* @__PURE__ */ p("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ p(Sm, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function Sm({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - Ho * 2), r = pm(e, n), o = A(null);
  if (!r) return null;
  const a = (f) => {
    const m = vm(t, e.pane);
    m && (m.scrollLeft = f);
  }, s = (f) => {
    var m, g;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (g = (m = f.currentTarget).setPointerCapture) == null || g.call(m, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const m = o.current;
    !m || m.pointerId !== f.pointerId || a(m.startScroll + gm(e, n, r.size, f.clientX - m.startX));
  }, l = (f) => {
    var m, g, h;
    ((m = o.current) == null ? void 0 : m.pointerId) === f.pointerId && (o.current = null, (h = (g = f.currentTarget).releasePointerCapture) == null || h.call(g, f.pointerId));
  }, c = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const m = f.currentTarget.getBoundingClientRect(), g = f.clientX - m.left, h = e.width * 0.8;
    a(e.scrollLeft + (g < r.offset ? -h : h));
  }, u = e.pane === "translated" ? "译文栏左右滚动" : "原文栏左右滚动", d = Math.max(0, e.scrollWidth - e.width);
  return /* @__PURE__ */ p(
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
      style: { left: e.left + Ho, width: n },
      onPointerDown: c,
      children: /* @__PURE__ */ p(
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
function Bs(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Tm(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function km({ compare: e, onDone: t }) {
  return /* @__PURE__ */ N("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ p("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ p("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var s;
      const r = n.versionId === e.readingVersionId, o = ((s = e.compared) == null ? void 0 : s.versionId) === n.versionId, a = e.loading === n.versionId;
      return /* @__PURE__ */ p("li", { children: /* @__PURE__ */ N(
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
            /* @__PURE__ */ p("span", { className: "reader-version-compare-name", children: n.name }),
            /* @__PURE__ */ p("span", { className: "reader-version-compare-time", children: Bs(n.createdAt) }),
            r ? /* @__PURE__ */ p("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ p(Sr, { size: 14, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ p(Yi, { size: 14, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ p("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ N("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ N(
        G,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ p(Ha, { size: 13, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ N(
        G,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ p(Zi, { size: 13, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function jo({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = Tm(t), a = [e === "compare" ? "对比" : "正在读", r, Bs(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ N("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ p("em", { children: "RetainPDF" }),
    /* @__PURE__ */ p("strong", { children: o }),
    /* @__PURE__ */ p("span", { children: a })
  ] });
}
function Im({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = x({ source: null, translated: null });
  return De(() => {
    if (!e) return;
    const a = () => {
      const i = e.getBoundingClientRect(), l = (c) => {
        const u = e.querySelector(`[${Ie}="${c}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: l("source"), translated: l("translated") });
    };
    a();
    const s = typeof ResizeObserver > "u" ? null : new ResizeObserver(a);
    return s == null || s.observe(e), e.querySelectorAll(`[${Ie}]`).forEach((i) => s == null ? void 0 : s.observe(i)), window.addEventListener("resize", a), e.addEventListener("scroll", a, { passive: !0 }), () => {
      s == null || s.disconnect(), window.removeEventListener("resize", a), e.removeEventListener("scroll", a);
    };
  }, [e]), /* @__PURE__ */ N("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ p("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ p(jo, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ p("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ p(jo, { role: "reading", ...n }) }) : null
  ] });
}
const Em = () => () => {
}, Uo = () => null;
function Pm({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function Rm(e, t, n = e * 2) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : e * 2 : e;
}
function Mm(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function xm(e) {
  const t = Ue(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    liveTranslation: o,
    paneComposition: a
  } = e, s = (a == null ? void 0 : a.visibleMode) ?? e.mode ?? "compare", i = (a == null ? void 0 : a.compareMode) ?? e.compareMode ?? s === "compare", l = (a == null ? void 0 : a.showSource) ?? e.showSource ?? !0, c = (a == null ? void 0 : a.showTranslated) ?? e.showTranslated ?? (s === "compare" || s === "translated"), u = (a == null ? void 0 : a.overlayOnSource) ?? e.overlayOnSource ?? !1, d = e.bindShell ?? (t == null ? void 0 : t.bindShell), f = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, m = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? an, g = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, h = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), y = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, v = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, S = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, b = (t == null ? void 0 : t.compareVersion) ?? null, w = (b == null ? void 0 : b.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", T = (t == null ? void 0 : t.translatedLayout) ?? null, R = T ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", M = b ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, E = T ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, L = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), D = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), k = t == null ? void 0 : t.onPdfOutline, I = t == null ? void 0 : t.onPdfDocument, P = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), C = e.regions ?? (t == null ? void 0 : t.regions) ?? [], F = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), W = (t == null ? void 0 : t.regionHover) ?? null, [j, te] = x(null), ie = Nn(
    W ? W.subscribe : Em,
    W ? () => W.get().itemId : Uo,
    W ? () => W.get().itemId : Uo
  ), ne = W ? ie : j, ue = _((de) => {
    W ? W.set(de, "pdf") : te(de);
  }, [W]), re = Pm({
    mode: s,
    compareMode: i,
    showSource: l,
    showTranslated: c,
    markdownSplit: n,
    overlayOnSource: u
  }), pe = Number.isFinite(g) && g > 0 ? Rm(
    g,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    (n || r) && !re.compareMode,
    typeof document > "u" ? g * 2 : document.documentElement.clientWidth
  ) : null;
  return um(f, pe), hm(f, re.compareMode), /* @__PURE__ */ N(
    "div",
    {
      ref: d,
      className: ls,
      "data-reader-region-count": C.length,
      "data-reader-structured-region-count": C.filter(Ui).length,
      "data-reader-metadata-ready": F ? "true" : "false",
      children: [
        /* @__PURE__ */ N(
          "main",
          {
            className: `${is} reader-mode-${re.mode}`,
            "data-reader-mode": re.compareMode ? s : n ? "markdown-split" : r ? "assistant-split" : s,
            children: [
              y ? /* @__PURE__ */ p(
                zo,
                {
                  pane: "source",
                  url: w,
                  preloadedFile: M,
                  userZoom: m,
                  visible: re.showSource,
                  scrollRoot: f,
                  pageWidthOverride: pe,
                  rowHeights: re.compareMode ? h : void 0,
                  onMetrics: L,
                  emptyLabel: S ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                  onNumPagesChange: D,
                  onOutline: b ? void 0 : k,
                  onDocument: b ? void 0 : I,
                  activeRegion: P,
                  regions: (b == null ? void 0 : b.regions) ?? C,
                  readerMetadata: F,
                  hoveredRegionId: ne,
                  onHoverRegion: ue,
                  liveTranslation: u ? o : void 0,
                  showLiveTranslation: u,
                  liveTranslationPendingLabel: u ? Mm(o) : "",
                  paneAction: u && re.showTranslated ? /* @__PURE__ */ N(Pe, { children: [
                    e.sourcePaneAction,
                    /* @__PURE__ */ p(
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
              v ? /* @__PURE__ */ p(
                zo,
                {
                  pane: "translated",
                  url: R,
                  preloadedFile: E,
                  userZoom: m,
                  visible: re.showTranslated,
                  scrollRoot: f,
                  pageWidthOverride: pe,
                  rowHeights: re.compareMode ? h : void 0,
                  onMetrics: L,
                  emptyLabel: "暂无译文 PDF",
                  onNumPagesChange: D,
                  onOutline: T ? void 0 : k,
                  onDocument: T ? void 0 : I,
                  activeRegion: P,
                  regions: C,
                  readerMetadata: F,
                  hoveredRegionId: ne,
                  onHoverRegion: ue,
                  liveTranslation: void 0,
                  showLiveTranslation: !1
                },
                T ? "translated-html" : "translated"
              ) : null
            ]
          }
        ),
        /* @__PURE__ */ p(wm, { shellEl: f }),
        b ? /* @__PURE__ */ p(Im, { shellEl: f, left: b.left, right: b.right }) : null
      ]
    }
  );
}
const Am = 72, mn = 1500, Nm = 2e3, _m = 1200;
function Lm(e, t) {
  return e - t < Am;
}
function Cm(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function $m(e, t) {
  const [n, r] = x(!0), o = A(null), a = A(!1), s = A(!1), i = _(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), l = _((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, s.current || r(!1);
    }, u);
  }, [i]);
  $(() => {
    var w;
    const u = (w = e.current) == null ? void 0 : w.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, m = (T) => {
      T.pointerType !== "touch" && (Lm(T.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, l(mn)));
    }, g = () => {
      a.current && (a.current = !1, l(mn));
    }, h = (T) => {
      s.current = T.target instanceof Element && Cm(T.target), s.current && (i(), r(!0));
    }, y = (T) => {
      var E;
      const R = T.relatedTarget;
      if (R instanceof Node && ((E = e.current) != null && E.contains(R))) return;
      const M = s.current;
      s.current = !1, M && !a.current && l(mn);
    }, v = () => {
      a.current || (r(!0), l(mn));
    }, S = () => {
      s.current = !1;
    }, b = e.current;
    return l(Nm), b == null || b.addEventListener("focusin", h), b == null || b.addEventListener("focusout", y), b == null || b.addEventListener("pointerdown", S), u.addEventListener("scroll", v, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", m, { passive: !0 }), u.addEventListener("pointerleave", g), window.addEventListener("resize", f), () => {
      i(), b == null || b.removeEventListener("focusin", h), b == null || b.removeEventListener("focusout", y), b == null || b.removeEventListener("pointerdown", S), u.removeEventListener("scroll", v, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", m), u.removeEventListener("pointerleave", g), window.removeEventListener("resize", f);
    };
  }, [e, i, l]);
  const c = A(t);
  return $(() => {
    c.current !== t && (c.current = t, !a.current && (r(!0), l(_m)));
  }, [t, l]), n;
}
const Dm = [
  { id: "source", label: "原文", Icon: ja },
  { id: "compare", label: "对照", Icon: Ua },
  { id: "translated", label: "译文", Icon: Wa }
];
function Om(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function zm(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Fm(e) {
  const t = Ue(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, l = a ? Om(a.state) : "", c = A(null), u = $m(c, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ N("header", { className: "reader-workspace-bar", ref: c, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ p("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ p("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ p("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ N("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ p("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Dm.map(({ id: d, label: f, Icon: m }) => {
          const g = n === d, h = zm({
            id: d,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!a
          });
          return /* @__PURE__ */ N(An, { children: [
            /* @__PURE__ */ p(
              "button",
              {
                type: "button",
                className: `reader-workspace-tab${g ? " is-active" : ""}`,
                role: "tab",
                "aria-selected": g,
                "aria-label": f,
                title: h ? `${f} 需要文档任务` : f,
                disabled: h,
                onClick: () => o(d),
                children: /* @__PURE__ */ p(m, { ..._e, "aria-hidden": !0 })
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
                /* @__PURE__ */ p(Qi, { ..._e, "aria-hidden": !0 }),
                /* @__PURE__ */ p("span", { className: "reader-live-translation-toggle-label", children: l })
              ]
            }
          ),
          a.latestPage && a.onJumpToLatest && a.latestPage !== a.currentPage ? /* @__PURE__ */ N(
            G,
            {
              className: "reader-live-translation-toggle reader-live-jump",
              "aria-label": `跳到最新译好的第 ${a.latestPage} 页`,
              title: `跳到最新译好的第 ${a.latestPage} 页`,
              onClick: a.onJumpToLatest,
              children: [
                /* @__PURE__ */ p(el, { ..._e, "aria-hidden": !0 }),
                /* @__PURE__ */ p("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
              ]
            }
          ) : null
        ] }) : s ? /* @__PURE__ */ p("div", { className: "reader-live-strip", children: /* @__PURE__ */ N(
          G,
          {
            className: "reader-live-translation-toggle is-done",
            title: "翻译完成，左右对照看最终译文",
            onClick: s.onOpenCompare,
            children: [
              /* @__PURE__ */ p(tl, { ..._e, "aria-hidden": !0 }),
              /* @__PURE__ */ p("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ p("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const Hs = [];
function Bm() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = Hs;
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
function Wo(e, t) {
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
function Hm(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function jm(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Um(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Wm(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function Km(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Vm(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function qm(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const $n = rn(null), js = rn(null);
function Jm({ api: e, store: t, children: n }) {
  const r = U(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ p($n.Provider, { value: r, children: n });
}
function $t() {
  const e = mt($n);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const Gm = () => () => {
}, Ko = () => Hs;
function Xm(e) {
  return Nn(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Us() {
  var t;
  const e = (t = mt($n)) == null ? void 0 : t.store;
  return Nn((e == null ? void 0 : e.subscribe) ?? Gm, (e == null ? void 0 : e.getSnapshot) ?? Ko, (e == null ? void 0 : e.getSnapshot) ?? Ko);
}
function sn(e) {
  var a;
  const t = (a = mt($n)) == null ? void 0 : a.store, n = mt(js);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  $(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), $(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class Ym extends Ai {
  constructor() {
    super(...arguments);
    ro(this, "state", { failed: !1 });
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
const Zm = nn(function({ extensions: t }) {
  return /* @__PURE__ */ p(Pe, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ p(Ym, { id: n, children: /* @__PURE__ */ p(Qm, { id: n, title: r, children: /* @__PURE__ */ p(o, {}) }) }, n)) });
});
function Qm({ id: e, title: t, children: n }) {
  const r = U(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ p(js.Provider, { value: r, children: n });
}
function eh({
  marks: e,
  page: t,
  height: n,
  onOpen: r
}) {
  const o = e.filter((a) => a.anchor.page === t);
  return o.length ? /* @__PURE__ */ p("div", { className: "reader-ask-marks", "aria-label": "这一页问过的地方", children: o.map((a) => {
    var i;
    const s = a.title || a.anchor.selection || a.anchor.sourceText || `第 ${t} 页`;
    return /* @__PURE__ */ p(
      G,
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
const th = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, Vo = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function nh(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(th, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => rh(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function rh(e) {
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
    t += Vo.test(o) || Vo.test(a) ? r : ` ${r}`;
  }
  return t;
}
const oh = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function qo(e) {
  return oh.test(e);
}
function ah(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function sh(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const l = e[i];
    return !!l && l.line === n.line && (qo(l.text) || ah(l.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) qo(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function ih(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? Jo(s) : null;
    i && lh(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = Jo(a), i = s.bottom - s.top, l = [...a].sort((u, d) => u.left - d.left);
    let c = null;
    for (const u of l)
      c && u.left - c.right <= i * 2 ? c.right = Math.max(c.right, u.right) : (c && o.push(c), c = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    c && o.push(c);
  }
  return o;
}
function Jo(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function lh(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const sr = ".textLayer, .reader-layout-page, .reader-html-page", hn = ".reader-layout-page", Go = "svg.reader-layout-math";
function ir(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function ch(e) {
  var t, n;
  return ((t = ir(e.startContainer)) == null ? void 0 : t.closest(sr)) ?? ((n = ir(e.endContainer)) == null ? void 0 : n.closest(sr)) ?? null;
}
const uh = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, dh = /^[\p{Script=Latin}\p{N}(\[$]/u;
function fh(e, t) {
  var s, i, l;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const c of t.querySelectorAll(`text, ${Go}`)) {
    if (!e.intersectsNode(c)) continue;
    let u, d = Number(c.getAttribute("x")), f, m;
    if (c.matches(Go))
      u = `$${c.getAttribute("data-tex") || ""}$`, m = c.getAttribute("data-baseline"), f = d + Number(c.getAttribute("width") || 0);
    else {
      const h = c.textContent || "", y = c.firstChild;
      let v = 0, S = h.length;
      y && y === e.startContainer && (v = e.startOffset), y && y === e.endContainer && (S = e.endOffset), u = h.slice(v, S), m = c.getAttribute("y");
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
    else if (r !== null && m !== r) n += `
`;
    else if (n && Number.isFinite(a) && Number.isFinite(d)) {
      const h = Number((l = c.closest("[font-size]")) == null ? void 0 : l.getAttribute("font-size")) || 10;
      d - a > h * 0.2 && uh.test(n) && dh.test(u) && (n += " ");
    }
    n += u, r = m, o = g, a = f;
  }
  return n;
}
function mh(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = ir(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(hn)) ?? (n != null && n.querySelector(hn) ? n : null);
  if (r) {
    const o = r.matches(hn) ? [r] : [...r.querySelectorAll(hn)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => fh(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Ws(e) {
  return nh(mh(e));
}
const hh = 4e3;
function ph(e, t, n) {
  if (e.length) {
    const o = wd(e, n), a = o ? Es(e).find((s) => s.id === o) : null;
    if (a) return a.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function Xo(e) {
  var a, s;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${Re}]`)) ?? null;
  return r ? { text: Ws(e).slice(0, hh), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function gh(e, t, n, r, o) {
  let a = null, s = 0.15;
  for (const i of e) {
    const l = ht(i, t, n);
    if (!l || l.box.page !== r) continue;
    const c = lt(l, 1, 1);
    if (!c) continue;
    const u = o.y < c.top ? c.top - o.y : o.y > c.top + c.height ? o.y - c.top - c.height : 0, d = o.x < c.left ? c.left - o.x : o.x > c.left + c.width ? o.x - c.left - c.width : 0, f = u + d * 0.25;
    (f < s || f === 0 && a === null) && (a = i, s = f);
  }
  return a;
}
function yh({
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
  const l = Number(e.getAttribute(Re)) || 0;
  if (l < 1) return null;
  const c = e.getAttribute(Ie) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, m = (r ? a.find((g) => g.itemId === r) ?? null : null) ?? (d ? gh(a, i, c, l, d) : null);
  return {
    pane: c,
    page: l,
    itemId: (m == null ? void 0 : m.itemId) ?? null,
    selection: o,
    sourceText: `${(m == null ? void 0 : m.source.text) || (m == null ? void 0 : m.markdown) || ""}`.trim(),
    translatedText: `${(m == null ? void 0 : m.translatedBlockText) || (m == null ? void 0 : m.translated.text) || ""}`.trim(),
    section: ph(s, a, (m == null ? void 0 : m.source.page) ?? l),
    point: d
  };
}
function bh(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Re}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(Re)) || 0, i = (o.closest(`[${Ie}]`) ?? o).getAttribute(Ie) === "translated" ? "translated" : "source", l = o.querySelector("canvas");
    if (a && l) return { page: a, pane: i, canvas: l, slot: o };
  }
  return null;
}
function vh({ onDone: e, onCancel: t }) {
  const [n, r] = x(null), o = A(null), a = A(null);
  $(() => {
    const l = (c) => {
      c.key === "Escape" && (c.preventDefault(), c.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", l, !0), () => window.removeEventListener("keydown", l, !0);
  }, [t]);
  const s = (l, c) => {
    const u = a.current;
    u && (u.style.pointerEvents = "none");
    try {
      return bh(l, c);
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
        const d = Df(c.canvas.getBoundingClientRect(), u, { x: l.clientX, y: l.clientY });
        d && e({ page: c.page, pane: c.pane, region: d, canvas: c.canvas, point: { x: u.x, y: u.y, target: c.slot } });
      },
      children: [
        /* @__PURE__ */ p("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ p("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const Yo = 5e4, wh = 2e4;
function Kn(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function Zb(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function Sh(e, t = null) {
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
function Th(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function kh(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function Qb(e, t) {
  var r;
  const n = kh(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function ev(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function Ih(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Eh(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Eh(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Ph(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = Ih(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: Th(o.selection, n),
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
function Rh(e, t, n, r) {
  var c, u, d;
  const o = ((d = (u = (c = e.context) == null ? void 0 : c.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, l = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: Kn(e.question.text, Yo), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: Kn(e.answer.text, Yo),
      thought: e.answer.thought ? Kn(e.answer.thought, wh) : null,
      usage: l,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function Mh(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function xh(e, t) {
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
function Nh(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const _h = 50, Vn = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function Lh() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function Zo(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function Ch({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = x(!1), [i, l] = x(Vn), [c, u] = x(!1), [d, f] = x(""), [m, g] = x("idle"), [h, y] = x(null), [v, S] = x([]), b = _((z) => {
    y(z), S([]);
  }, []), w = _((z) => S((K) => [...K, z].slice(-2)), []), [T, R] = x(() => /* @__PURE__ */ new Map()), M = A(/* @__PURE__ */ new Set()), E = A(/* @__PURE__ */ new Map()), L = (z) => {
    if (!z) return null;
    const K = E.current.get(z);
    return K || (D.current.records.some((Z) => Z.message_id === z) ? z : null);
  }, D = A(i);
  D.current = i;
  const k = A(t);
  k.current = t;
  const I = A(0), P = _(async (z, K, Z, le = []) => {
    if (!r) return;
    const ce = await r.messages(z.conversation_id, { limit: _h, ...Z ? { beforeSeq: Z } : {} }), Q = [...ce.messages, ...le];
    I.current += 1, l({
      conversation: z,
      main: K ?? z,
      records: Q,
      compactions: ce.compactions || [],
      hasMore: ce.has_more,
      key: `${z.conversation_id}:${I.current}`,
      initial: Ph(Q, ce.compactions || [], k.current.documentId)
    });
  }, [r]), C = _(async () => {
    s(!0);
    const z = D.current.conversation;
    if (!(!r || (z == null ? void 0 : z.kind) === "main" && z.status !== "archived")) {
      u(!0), f("");
      try {
        const K = await r.main(k.current.documentId || void 0);
        await P(K, K);
      } catch (K) {
        f(K instanceof Error ? K.message : String(K));
      } finally {
        u(!1);
      }
    }
  }, [r, P]), F = _((z) => {
    b(z), C();
  }, [C]), W = A(t.documentId);
  $(() => {
    W.current !== t.documentId && (W.current = t.documentId, D.current = Vn, l(Vn), b(null), R(/* @__PURE__ */ new Map()), E.current.clear(), a && C());
  }, [t.documentId, a, C]);
  const j = _(async () => {
    const z = D.current, K = z.records[0];
    if (!(!z.conversation || !K || !z.hasMore)) {
      u(!0);
      try {
        await P(z.conversation, z.main, K.seq, z.records);
      } finally {
        u(!1);
      }
    }
  }, [P]), te = _(async (z) => {
    const Z = D.current.conversation;
    if (!r || !Z) return;
    for (const ge of z.memoryIds) M.current.add(ge);
    let le = z.memoryIds;
    if (!le.length && o && z.startedAt) {
      const ge = xh(
        await o.list({ source_conversation_id: Z.conversation_id, created_after: Mh(z.startedAt) }).catch(() => []),
        M.current
      );
      for (const he of ge) M.current.add(he.id);
      le = ge.map((he) => he.id);
      const ae = z.answerId;
      ge.length && ae && R((he) => new Map(he).set(ae, ge));
    }
    const ce = Rh({ ...z, memoryIds: le }, k.current.documentId, Lh(), L(z.editedFrom));
    let Q;
    try {
      Q = await r.append(Z.conversation_id, ce);
    } catch (ge) {
      if (Z.kind !== "side" || !/ask_conversation_not_open/.test(Zo(ge))) throw ge;
      await r.reopen(Z.conversation_id), Q = await r.append(Z.conversation_id, ce);
    }
    const [fe, Me] = Q.messages;
    z.questionId && fe && E.current.set(z.questionId, fe.message_id), z.answerId && Me && E.current.set(z.answerId, Me.message_id), l((ge) => {
      var ae;
      return ((ae = ge.conversation) == null ? void 0 : ae.conversation_id) === Z.conversation_id ? { ...ge, conversation: Q.conversation, records: [...ge.records, ...Q.messages] } : ge;
    }), n == null || n(Q.messages), Q.compaction_due && Z.kind === "main" && r.compact(Z.conversation_id).catch(() => {
    });
  }, [r, o, n]), ie = _(async (z) => {
    const K = D.current.conversation, Z = L(z);
    if (!r || !K || !Z) return null;
    try {
      await r.supersede(K.conversation_id, Z);
    } catch (Q) {
      if (!/ask_message_superseded/.test(Zo(Q))) throw Q;
    }
    const le = D.current.records.find((Q) => Q.message_id === Z), ce = D.current.records.findIndex((Q) => Q.message_id === Z);
    return l((Q) => ({ ...Q, records: Q.records.map((fe, Me) => Me >= ce && ce >= 0 && !fe.superseded_at ? { ...fe, superseded_at: "now" } : fe) })), (le == null ? void 0 : le.selection) ?? null;
  }, [r]), ne = _((z) => {
    te(z).catch((K) => f(`这一轮没存上：${K instanceof Error ? K.message : String(K)}`));
  }, [te]), ue = _(async (z) => {
    var le;
    const K = D.current, Z = K.main;
    if (!(!r || !Z || ((le = K.conversation) == null ? void 0 : le.kind) !== "main")) {
      f("");
      try {
        const ce = Ah(K.records, z), Q = await r.fork({
          parent_id: Z.conversation_id,
          ...ce ? { forked_from_message_id: ce } : {},
          title: Nh(z.text),
          ...k.current.documentId ? { document_id: k.current.documentId } : {}
        });
        await P(Q, Z);
      } catch (ce) {
        f(`开不了副对话：${ce instanceof Error ? ce.message : String(ce)}`);
      }
    }
  }, [r, P]), re = _(async (z) => {
    const K = D.current.main;
    if (r)
      try {
        await P(await r.get(z), K);
      } catch (Z) {
        f(`打不开副对话：${Z instanceof Error ? Z.message : String(Z)}`);
      }
  }, [r, P]), Se = _(async () => {
    const z = D.current.main;
    z && await P(z, z).catch(() => {
    });
  }, [P]), pe = _(async () => {
    const z = D.current.conversation;
    if (!(!r || (z == null ? void 0 : z.kind) !== "side")) {
      g("busy");
      try {
        await r.close(z.conversation_id), g("idle"), await Se();
      } catch {
        g("failed");
      }
    }
  }, [r, Se]), de = _(async () => r != null && r.archived ? r.archived(k.current.documentId) : [], [r]), we = _(async (z) => {
    f(""), b(null);
    try {
      await P(z, D.current.main);
    } catch (K) {
      f(`打不开这个对话：${K instanceof Error ? K.message : String(K)}`);
    }
  }, [P, b]), Le = _(async () => {
    const z = D.current.main;
    if (!r || !z) return;
    await r.archive(z.conversation_id);
    const K = await r.main(k.current.documentId || void 0);
    await P(K, K);
  }, [r, P]);
  return {
    visible: a,
    view: i,
    loading: c,
    error: d,
    pending: h,
    setPending: b,
    extras: v,
    addExtra: w,
    closingSide: m,
    notices: T,
    persistent: !!r,
    openMain: C,
    ask: F,
    close: _(() => s(!1), []),
    loadEarlier: j,
    onTurn: ne,
    rewrite: ie,
    fork: ue,
    openSide: re,
    backToMain: Se,
    closeSide: pe,
    archiveMain: Le,
    listArchived: de,
    viewArchived: we,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function Qo(e, t, n) {
  var l;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((l = r == null ? void 0 : r.item_ids) == null ? void 0 : l[0]) ?? null, i = Sh({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function $h({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = x([]), s = A(0), i = A(r);
  i.current = r;
  const l = () => (s.current += 1, s.current);
  $(() => {
    var m, g;
    if (a([]), !e || !t) return;
    let d = !1;
    const f = (h) => {
      !d && h.length && a((y) => [...y, ...h]);
    };
    return (m = e.threads) == null || m.list(t).then(
      (h) => f(h.map((y) => ({ key: l(), anchor: y.anchor, threadId: y.threadId, title: y.title }))),
      () => {
      }
    ), (g = e.conversations) == null || g.bookMessages(t).then(
      (h) => f(h.map((y) => Qo(y, l(), i.current)).filter((y) => !!y)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const c = _((d) => {
    const f = d.filter((m) => !m.document_id || m.document_id === t).map((m) => Qo(m, l(), i.current)).filter((m) => !!m);
    f.length && a((m) => [...m.filter((g) => !f.some((h) => h.messageId === g.messageId)), ...f]);
  }, [t]), u = _((d) => a((f) => f.filter((m) => m.key !== d)), []);
  return { marks: o, addRecords: c, removeMark: u };
}
const Dh = Da(() => import("./ReaderAskPanel-AoYNzLxS.js"));
function Oh({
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
  pdfDocuments: m,
  loadTranslatedPdf: g,
  currentPage: h,
  visibleMode: y,
  activePanel: v = null,
  panelHost: S = null
}) {
  const b = U(() => ({ documentId: t, jobId: n, versionId: r }), [t, n, r]), w = _((O, V, se) => {
    const me = O ? o.find((Ne) => Ne.itemId === O) : null, xe = me ? ht(me, a, V) : null, Ae = xe && xe.box.page === se ? lt(xe, 1, 1) : null;
    return Ae ? { x: Ae.left, y: Ae.top } : null;
  }, [o, a]), T = $h({ port: e, documentId: t, resetKey: l, pointOf: w }), R = Ch({ port: e, book: b, onAppended: T.addRecords }), [M, E] = x(null), L = _(
    (O, V, se, me) => yh({
      pageElement: (O == null ? void 0 : O.closest(`[${Re}]`)) ?? null,
      clientX: V,
      clientY: se,
      itemId: i(),
      selection: me,
      regions: o,
      bookmarks: s,
      metadata: a
    }),
    [i, o, s, a]
  ), D = _(() => {
    var V;
    const O = Xo(((V = globalThis.getSelection) == null ? void 0 : V.call(globalThis)) ?? null);
    return !O.text || !O.element || !O.rect ? null : L(O.element, O.rect.left + O.rect.width / 2, O.rect.top + O.rect.height / 2, O.text);
  }, [L]), k = _((O) => {
    E(null), R.ask(O);
  }, [R.ask]);
  $(() => {
    if (!e) return;
    const O = (V) => {
      var xe;
      if (V.key !== "?" || V.metaKey || V.ctrlKey || V.altKey || V.defaultPrevented) return;
      const se = V.target;
      if ((xe = se == null ? void 0 : se.closest) != null && xe.call(se, "input, textarea, select, [contenteditable='true']")) return;
      const me = D();
      me && (V.preventDefault(), V.stopImmediatePropagation(), k(me));
    };
    return window.addEventListener("keydown", O, !0), () => window.removeEventListener("keydown", O, !0);
  }, [e, D, k]);
  const I = A(m);
  I.current = m;
  const P = A(g);
  P.current = g;
  const C = _(async ({ page: O, pane: V, region: se, canvas: me }) => {
    var Ne;
    const xe = I.current[V] ?? (V === "translated" ? await ((Ne = P.current) == null ? void 0 : Ne.call(P)) ?? null : null);
    let Ae;
    if (xe)
      Ae = await Of(xe, O, se);
    else {
      const Oe = me ?? document.querySelector(`[${Ie}="${V}"] [${Re}="${O}"] canvas`);
      if (!Oe) throw new Error(`第 ${O} 页还没画出来，翻到那一页再试`);
      Ae = await zf(Oe, se);
    }
    return new File([Ae], Ff(O, se), { type: "image/png" });
  }, []), [F, W] = x(null), j = A(R.pending);
  j.current = R.pending;
  const te = U(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ p(nl, { size: 15, "aria-hidden": !0 }),
    run: () => {
      const O = j.current, V = (O == null ? void 0 : O.pane) || (y === "translated" ? "translated" : "source");
      return C({ page: (O == null ? void 0 : O.page) || h() || 1, pane: V, region: Cn });
    }
  }], [C, h, y]), [ie, ne] = x(!1), [ue, re] = x(""), Se = _(async (O) => {
    ne(!1), re("");
    try {
      const V = await C(O), se = L(O.point.target, O.point.x, O.point.y, "");
      W((me) => ({ id: ((me == null ? void 0 : me.id) || 0) + 1, files: [V] })), se ? k({ ...se, itemId: null, sourceText: "", translatedText: "" }) : R.openMain();
    } catch (V) {
      re(V instanceof Error ? V.message : String(V));
    }
  }, [C, L, k]), pe = _(() => ne(!1), []), de = _(() => {
    re(""), ne((O) => !O);
  }, []), we = _(async (O) => {
    if (O.threadId && (e != null && e.threads) && t) {
      try {
        const V = await e.threads.get(t, O.threadId);
        E({ anchor: V.anchor || O.anchor, messages: V.messages || [], mark: O });
      } catch {
        E({ anchor: O.anchor, messages: [], mark: O });
      }
      return;
    }
    E(null), R.openMain();
  }, [e, t, R.openMain]), Le = _((O) => {
    var me;
    if (!e) return [];
    const V = Xo(((me = globalThis.getSelection) == null ? void 0 : me.call(globalThis)) ?? null), se = L(O.target, O.clientX, O.clientY, V.element ? V.text : "");
    return se ? [{
      key: "ask",
      label: se.selection ? "问这段" : "在这里提问",
      hint: se.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: se.selection ? "提问" : void 0,
      onSelect: () => k(se)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        re(""), ne(!0);
      }
    }] : [];
  }, [e, L, k]), z = M ? {
    anchor: M.anchor,
    messages: M.messages,
    onClose: () => E(null),
    onDelete: e != null && e.threads && M.mark.threadId ? () => {
      e.threads.remove(t, M.mark.threadId).catch(() => {
      }), T.removeMark(M.mark.key), E(null);
    } : void 0
  } : null, K = U(() => d ? (O, V) => {
    d(O, V ?? void 0), requestAnimationFrame(() => f(O, "translated"));
  } : null, [d, f]), Z = _((O) => Rs(o, O), [o]), [le, ce] = x(0), Q = _(({ mode: O, width: V }) => {
    ce(O === "dock" ? Math.round(V) : 0);
  }, []), fe = !R.persistent || !!R.view.conversation || !!R.error, [Me, ge] = x(0);
  $(() => {
    if (!R.visible) return;
    ge(h());
    let O = 0;
    const V = () => {
      window.clearTimeout(O), O = window.setTimeout(() => ge(h()), 200);
    };
    return document.addEventListener("scroll", V, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", V, { capture: !0 }), window.clearTimeout(O);
    };
  }, [R.visible, h]);
  const ae = e && (R.visible && fe || M) ? /* @__PURE__ */ p($a, { fallback: null, children: /* @__PURE__ */ p(
    Dh,
    {
      port: e,
      jobId: n,
      book: b,
      ask: R,
      legacy: z,
      onShowSelection: ({ page: O, pane: V }) => c(O, V),
      onJumpToPage: (O) => c(O),
      pageCount: u,
      onLayout: Q,
      dockTaken: v !== null,
      dockHost: S,
      onEditBlock: K,
      canEditBlock: Z,
      attachTools: te,
      attachRequest: F,
      reading: Me > 0 ? { page: Me, pane: y === "translated" ? "translated" : "source" } : null
    }
  ) }) : null, he = ie || ue ? /* @__PURE__ */ N(Pe, { children: [
    ie ? /* @__PURE__ */ p(vh, { onDone: (O) => void Se(O), onCancel: pe }) : null,
    ue ? /* @__PURE__ */ N("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => re(""), children: [
      "截图没成：",
      ue
    ] }) : null
  ] }) : null, Ee = R.visible && fe || !!M, B = R.close, oe = _(() => {
    if (Ee) {
      E(null), B();
      return;
    }
    R.openMain();
  }, [Ee, B, R.openMain]);
  return { marks: T.marks, onMark: we, menuItems: Le, panel: ae, overlay: he, cropping: ie, toggleCrop: de, open: R.openMain, toggle: oe, showing: Ee, reserveRight: Ee ? le : 0, enabled: !!e };
}
const zh = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function Fh() {
  const e = $t(), t = U(() => {
    try {
      return et().ask ?? null;
    } catch {
      return null;
    }
  }, []), n = Oh({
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
  }), { marks: r, onMark: o, menuItems: a, panel: s, overlay: i, cropping: l, toggleCrop: c, enabled: u, toggle: d, showing: f, reserveRight: m } = n, g = U(() => u ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: Ka,
      pressed: f,
      onClick: d
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: rl,
      place: "bottom",
      pressed: l,
      onClick: c
    }],
    menuItems: a,
    pageLayer: r.length ? ({ page: h, height: y }) => /* @__PURE__ */ p(eh, { marks: r, page: h, height: y, onOpen: o }) : void 0,
    shortcuts: zh,
    reserveRight: m,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: l
  } : {}, [u, a, r, o, d, f, m, l, c]);
  return sn(g), /* @__PURE__ */ N(Pe, { children: [
    s,
    i
  ] });
}
const Bh = { id: "ask", title: "提问", Component: Fh };
function lr() {
  try {
    return et().translationVersions ?? null;
  } catch {
    return null;
  }
}
function Hh(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function jh(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function Uh(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function Wh({ documentId: e, jobId: t }) {
  const [n, r] = x([]), [o, a] = x(null);
  $(() => {
    r([]);
    const i = lr();
    if (!i || !e) return;
    let l = !1;
    return i.list(e).then((c) => {
      l || (r(c.versions), a(c.currentVersionId));
    }).catch(() => {
    }), () => {
      l = !0;
    };
  }, [e, t]);
  const s = jh(n, t, o);
  return U(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function Kh({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = x(null), [s, i] = x(""), [l, c] = x(""), u = A(0);
  $(() => {
    u.current += 1, a(null), i(""), c("");
  }, [e, t]);
  const d = _((g) => {
    const h = lr(), y = n.find((S) => S.versionId === g);
    if (!h || !y || !e) return;
    const v = ++u.current;
    i(g), c(""), (async () => {
      const S = et(), b = await h.resolveJob(e, g);
      if (!b) throw new Error("这一份还没有能读的译文。");
      const w = await S.loadReaderPayload(b, { includeOptionalArtifacts: !0 }), T = S.resolveReaderTranslatedPdfUrl(w.jobPayload, w.manifestPayload);
      if (!T) throw new Error("这一份没有译文 PDF。");
      return { versionId: g, name: y.name, jobId: b, url: T, regions: Hh(za(w.regionsPayload)) };
    })().then((S) => {
      v === u.current && a(S);
    }).catch((S) => {
      v === u.current && c((S == null ? void 0 : S.message) || "这一份打不开。");
    }).finally(() => {
      v === u.current && i("");
    });
  }, [e, n]), f = _(() => {
    u.current += 1, a(null), i(""), c("");
  }, []), m = _(async () => {
    var y, v;
    const g = lr();
    if (!g || !o || !e) return;
    try {
      await g.select(e, o.versionId);
    } catch (S) {
      c((S == null ? void 0 : S.message) || "换不过去，请稍后再试。");
      return;
    }
    const h = (y = globalThis.location) == null ? void 0 : y.href;
    h && ((v = globalThis.history) == null || v.replaceState(globalThis.history.state, "", Uh(h, o.jobId))), a(null);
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
    adopt: m
  }), [n, r, o, s, l, d, f, m]);
}
function Vh(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: ol,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ p(km, { compare: e, onDone: t })
  } : null;
}
function qh(e) {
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
function Jh() {
  var i;
  const e = $t(), t = Kh({
    documentId: e.documentId,
    jobId: e.jobId,
    versions: e.translationVersions,
    readingVersionId: e.versionId || ""
  }), { visibleMode: n, setWorkspace: r } = e, o = ((i = t.compared) == null ? void 0 : i.url) || "";
  $(() => {
    o && n !== "compare" && r("compare");
  }, [o]);
  const a = t.clear;
  $(() => {
    n !== "compare" && a();
  }, [n, a]);
  const s = U(() => {
    const l = Vh(t);
    return { toolbarItems: l ? [l] : [], comparedDocument: qh(t) };
  }, [t]);
  return sn(s), null;
}
const Gh = { id: "compare", title: "对比版本", Component: Jh }, Xh = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', pn = 1.5;
function Yh(e, t) {
  const n = ze(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function Zh(e) {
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
function Qh({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: l } = U(() => {
    var f;
    const c = [];
    let u = 0;
    const d = [...r].sort((m, g) => (m.readingOrder ?? 0) - (g.readingOrder ?? 0));
    for (const m of d) {
      const g = Yh(m, a);
      if (!g) continue;
      const h = ht(m, o, "source");
      if (!h || h.box.page !== e) continue;
      const y = lt(h, t, n);
      !y || y.width < 2 || y.height < 2 || (!u && ((f = h.pageSize) != null && f.width) && (u = t / h.pageSize.width), c.push({
        order: c.length,
        item: {
          itemId: m.itemId,
          translatedText: g.content,
          status: "html",
          kind: g.kind,
          sourceText: m.source.text || "",
          typography: a === "source" && g.kind !== "display_formula" ? { font_family: Xh } : void 0,
          rect: {
            left: y.left - pn,
            top: y.top - pn,
            width: y.width + pn * 2,
            height: y.height + pn * 2
          },
          changedAtSeq: s,
          changedNow: Date.now() - s < 1500
        }
      }));
    }
    return { items: c, scale: u || 1 };
  }, [r, o, a, e, t, n, s]);
  return i.length ? /* @__PURE__ */ p("div", { className: "reader-html-page", "data-html-page": e, "data-html-text": a, children: i.map(({ item: c, order: u }) => /* @__PURE__ */ p(
    "div",
    {
      className: "reader-html-block",
      "data-html-block": c.itemId,
      "data-html-kind": c.kind,
      style: { "--reader-html-order": u },
      children: /* @__PURE__ */ p(_r, { item: c, pageScale: l })
    },
    `${c.itemId}:${c.changedAtSeq}`
  )) }) : null;
}
const ep = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], ea = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function tp() {
  var R;
  const e = $t(), [t, n] = x(null), [r, o] = x(0), [a, s] = x(!1), i = U(() => Zh(e.regions), [e.regions]), l = bc(e.jobId, t === "translated"), c = l.status === "ready" ? l : null, { generateNow: u } = l, d = l.status === "unavailable" ? l : null, f = l.status === "generating", m = ((R = c == null ? void 0 : c.source.background) == null ? void 0 : R.url) || "", [g, h] = x(null);
  $(() => {
    if (h(null), !m) return;
    const M = new AbortController();
    return ts(m, M.signal).then((E) => {
      !M.signal.aborted && E && h(E);
    }).catch((E) => {
      M.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", E);
    }), () => M.abort();
  }, [m]);
  const y = !e.sourceOnly, { metadata: v, visibleMode: S, setWorkspace: b, translatedPane: w } = e, T = U(() => {
    const M = (E) => {
      n(E), o(Date.now()), E && S === "translated" && b("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? c ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: al,
        pressed: !!t,
        popup: (E) => /* @__PURE__ */ N("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          ep.filter((L) => L.value !== "translated" || y).map((L) => /* @__PURE__ */ p(
            G,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === L.value,
              title: L.hint,
              onClick: () => {
                M(L.value), E();
              },
              children: L.label
            },
            L.label
          )),
          t === "translated" && d ? /* @__PURE__ */ N(Pe, { children: [
            /* @__PURE__ */ p("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ N("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              ea[d.reason] || ea.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ p(
              G,
              {
                className: "reader-html-page-choice",
                title: "照排版引擎重新排一次版面（不重新翻译、不花钱），排好自动换上，和译文 PDF 一样",
                onClick: () => {
                  u(), E();
                },
                children: "生成 HTML 排版"
              }
            ) : null
          ] }) : null,
          t === "translated" && f ? /* @__PURE__ */ N(Pe, { children: [
            /* @__PURE__ */ p("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ p("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          w.canHtml ? /* @__PURE__ */ N(Pe, { children: [
            /* @__PURE__ */ p("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ p(
              G,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": w.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  w.setUsePdf(!w.usePdf), E();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          c ? /* @__PURE__ */ N(Pe, { children: [
            /* @__PURE__ */ p("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ p(
              G,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": a,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  s((L) => !L), t || M("translated"), E();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ p("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: E, width: L, height: D, pane: k, active: I }) => !I || k !== "source" ? null : t === "translated" && c ? /* @__PURE__ */ p(
        Cr,
        {
          source: c.source,
          page: E,
          width: L,
          height: D,
          fontFamily: c.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: g
        }
      ) : /* @__PURE__ */ p(
        Qh,
        {
          page: E,
          width: L,
          height: D,
          regions: i.get(E) ?? [],
          metadata: v,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, v, y, S, b, c, a, d, f, u, g, w]);
  return sn(T), null;
}
const np = { id: "html-page", title: "HTML 页", Component: tp }, Ks = [
  { key: "danger", label: "红" },
  { key: "accent", label: "墨" },
  { key: "ok", label: "绿" },
  { key: "gold", label: "黄" }
], ta = { pen: 35e-4, highlighter: 0.018 }, na = 0.015, cr = "retainpdf.reader.ink.v1:";
function ra(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(cr + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function rp(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(cr + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(cr + e);
    } catch {
    }
}
function op(e, t, n, r, o, a) {
  const s = na * na;
  return e.filter((i) => Vs(i, t, n) && i.points.some(([l, c]) => (l - r) ** 2 + ((c - o) * a) ** 2 <= s)).map((i) => i.id);
}
function Vs(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function ap(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function sp(e) {
  const [t, n] = x(null), [r, o] = x(Ks[0].key), [a, s] = x(() => ra(e)), i = A(a), l = A([]);
  $(() => {
    const h = ra(e);
    i.current = h, s(h), l.current = [];
  }, [e]);
  const c = _((h) => {
    i.current = h, s(h), rp(e, h);
  }, [e]), u = _((h) => {
    const y = i.current, v = h(y);
    v !== y && (l.current = [...l.current.slice(-49), y], c(v));
  }, [c]), d = _((h) => {
    h.points.length < 1 || u((y) => [...y, { ...h, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` }]);
  }, [u]), f = _((h) => {
    h.length && u((y) => y.filter((v) => !h.includes(v.id)));
  }, [u]), m = _((h) => {
    u((y) => y.some((v) => v.page === h) ? y.filter((v) => v.page !== h) : y);
  }, [u]), g = _(() => {
    const h = l.current.pop();
    h && c(h);
  }, [c]);
  return U(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, erase: f, undo: g, clearPage: m }),
    [t, r, a, d, f, g, m]
  );
}
const ip = [
  { tool: "pen", label: "画笔", Icon: Tn },
  { tool: "highlighter", label: "荧光笔", Icon: sl },
  { tool: "eraser", label: "橡皮", Icon: il }
];
function lp(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function cp({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ N(Pe, { children: [
    ip.map(({ tool: o, label: a, Icon: s }) => /* @__PURE__ */ p(
      G,
      {
        className: "reader-ink-tool",
        "aria-label": a,
        title: a,
        "aria-pressed": e.tool === o,
        "data-ink-tool": o,
        onClick: () => {
          e.setTool(e.tool === o ? null : o), r();
        },
        children: /* @__PURE__ */ p(s, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      },
      o
    )),
    /* @__PURE__ */ p("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    Ks.map((o) => /* @__PURE__ */ p(
      G,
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
        children: /* @__PURE__ */ p("span", { "aria-hidden": !0 })
      },
      o.key
    )),
    /* @__PURE__ */ p("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ p(G, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ p(ll, { size: 17, strokeWidth: 2, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ p(
      G,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ p(cl, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ p(
      G,
      {
        className: "reader-ink-tool",
        "aria-label": "退出画笔",
        title: "退出画笔（Esc）",
        "data-ink-exit": "true",
        onClick: () => {
          e.setTool(null), r();
        },
        children: /* @__PURE__ */ p(vt, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function oa({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ p("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ p(cp, { ink: e, page: t, onPick: n }) });
}
function up(e) {
  const t = A(e);
  t.current = e, $(() => {
    const n = (r) => {
      if (lp(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const dp = "reader-ink-layer";
function fp(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function aa({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ p(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: fp(e.points, t, n),
      style: { stroke: `var(--${e.color})`, strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function mp({ page: e, pane: t, width: n, height: r, ink: o }) {
  const [a, s] = x(null), i = A(!1), l = o.strokes.filter((h) => Vs(h, e, t)), c = !!o.tool;
  if (!c && !l.length) return null;
  const u = (h) => {
    const y = h.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (h.clientX - y.left) / Math.max(1, y.width))),
      Math.min(1, Math.max(0, (h.clientY - y.top) / Math.max(1, y.height)))
    ];
  }, d = (h, y) => o.erase(op(o.strokes, e, t, h, y, r / Math.max(1, n))), f = (h) => {
    if (!o.tool || h.button !== 0) return;
    h.preventDefault(), h.stopPropagation(), h.currentTarget.setPointerCapture(h.pointerId), i.current = !0;
    const [y, v] = u(h);
    o.tool === "eraser" ? d(y, v) : s([[y, v]]);
  }, m = (h) => {
    if (!i.current || !o.tool) return;
    h.stopPropagation();
    const [y, v] = u(h);
    o.tool === "eraser" ? d(y, v) : s((S) => S ? ap(S, y, v) : [[y, v]]);
  }, g = (h) => {
    i.current && (i.current = !1, h.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: o.color, width: ta[o.tool], points: a }), s(null));
  };
  return /* @__PURE__ */ N(
    "svg",
    {
      className: dp,
      "data-ink-active": c ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      onPointerDown: f,
      onPointerMove: m,
      onPointerUp: g,
      onPointerCancel: g,
      children: [
        l.map((h) => /* @__PURE__ */ p(aa, { stroke: h, width: n, height: r }, h.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ p(aa, { stroke: { tool: o.tool, color: o.color, width: ta[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const hp = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function pp(e) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Tn,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ N("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ p(Tn, { ..._e }),
        /* @__PURE__ */ p("span", { className: "reader-ink-dot", style: { background: `var(--${e.color})` } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (t) => /* @__PURE__ */ p(oa, { ink: e, onPick: t })
    }],
    menuSection: ({ page: t, close: n }) => /* @__PURE__ */ p(oa, { ink: e, page: t, onPick: n }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: t, pane: n, width: r, height: o, active: a }) => a ? /* @__PURE__ */ p(mp, { page: t, pane: n, width: r, height: o, ink: e }) : null,
    takesPointer: !!e.tool,
    shortcuts: hp
  };
}
function gp() {
  const e = $t(), t = sp(e.resetKey);
  up(t);
  const n = U(() => pp(t), [t]);
  return sn(n), null;
}
const yp = { id: "ink", title: "画笔", Component: gp };
function bp(e) {
  const t = A(!1);
  return e && (t.current = !0), t.current;
}
const vp = Da(() => import("./ReaderMarkdownPanel-BLK4zlOu.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), qs = { id: "markdown", label: "Markdown", short: "MD", Icon: ul, needsJob: !0 };
function wp() {
  const e = $t(), t = e.activePanel === qs.id;
  if (!bp(t)) return null;
  const r = /* @__PURE__ */ p($a, { fallback: null, children: /* @__PURE__ */ p(vp, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? Tl(r, e.panelHost) : r;
}
const Sp = {
  id: "markdown",
  title: "Markdown",
  Component: wp,
  panels: [qs]
}, Js = "reader-xref", ur = "data-xref", Vt = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, Tp = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${Vt})`), kp = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function dr(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function Ip(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function Ep(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function Pp(e, t, n) {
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
function Rp(e, t, n) {
  return (e.find((o) => ze(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function Mp(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = ze(r), s = Ep(r);
    if (a === "formula") {
      for (const g of s.matchAll(kp)) {
        const h = dr(g[1]);
        h && n({ key: `equation:${h}`, kind: "equation", label: h, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = Tp.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const c = Ip(i[1]), u = dr(i[2]), d = Pp(e, o, c), f = [...d.map((g) => g.itemId), r.itemId], m = new Map(e.map((g, h) => [g.itemId, h]));
    f.sort((g, h) => (m.get(g) ?? 0) - (m.get(h) ?? 0)), n({ key: `${c}:${u}`, kind: c, label: u, itemId: Rp(d, r, c), itemIds: f, captionId: r.itemId });
  }), t;
}
const xp = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${Vt})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${Vt})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${Vt})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${Vt})\s*[）)]`, "g"), kind: () => "equation" }
];
function Ap(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of xp) {
    o.lastIndex = 0;
    for (const s of e.matchAll(o)) {
      const i = s.length > 2 ? s[1] : "", l = dr(s[s.length - 1]), c = `${a(i)}:${l}`;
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
function Np(e, t) {
  return Ap(e, t).map((n) => ({ start: n.start, end: n.end, className: Js, attrs: { [ur]: n.key } }));
}
const _p = { figure: "图", table: "表", equation: "式" };
function sa(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${_p[e.kind]} ${e.label}`;
}
const ia = { figure: "图", table: "表", formula: "公式", text: "文字" }, nt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function Lp(e, t, n) {
  const r = ht(e, t, n), o = r ? lt(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = _s({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function Cp(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, l = null;
  for (const u of e) {
    const d = ht(u, t, n), f = d ? lt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, l = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !l) return null;
  const c = _s({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: c, aspect: c.height * l.height / Math.max(1e-6, c.width * l.width) };
}
function $p(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function Dp(e, t) {
  const n = (o) => {
    const a = ze(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function Op({
  itemId: e,
  regions: t,
  metadata: n,
  documents: r,
  panes: o,
  translatedLayout: a = null,
  onNavigate: s,
  onClose: i
}) {
  var D;
  const l = t.find((k) => k.itemId === e) ?? null, c = U(() => l ? Dp(t, l) : [], [t, l]), u = l ? c.indexOf(l) : -1, [d, f] = x(nt.indexOf(1)), m = nt[d], g = A(null), [h, y] = x(0);
  De(() => {
    const k = g.current;
    if (!k) return;
    const I = () => y(k.clientWidth);
    I();
    const P = typeof ResizeObserver == "function" ? new ResizeObserver(I) : null;
    return P == null || P.observe(k), () => P == null ? void 0 : P.disconnect();
  }, []);
  const v = _((k) => {
    const I = c[u + k];
    I && s(I.itemId);
  }, [c, u, s]);
  $(() => {
    const k = (I) => {
      if (I.key === "Escape")
        I.preventDefault(), i();
      else if (I.key === "ArrowLeft")
        I.preventDefault(), v(-1);
      else if (I.key === "ArrowRight")
        I.preventDefault(), v(1);
      else if (I.key === "+" || I.key === "=")
        I.preventDefault(), f((P) => Math.min(nt.length - 1, P + 1));
      else if (I.key === "-" || I.key === "_")
        I.preventDefault(), f((P) => Math.max(0, P - 1));
      else if (I.key === "0")
        I.preventDefault(), f(nt.indexOf(1));
      else
        return;
      I.stopPropagation();
    };
    return window.addEventListener("keydown", k, !0), () => window.removeEventListener("keydown", k, !0);
  }, [i, v]), $(() => {
    const k = g.current;
    if (!k) return;
    const I = (P) => {
      !P.ctrlKey && !P.metaKey || (P.preventDefault(), f((C) => Math.max(0, Math.min(nt.length - 1, C + (P.deltaY < 0 ? 1 : -1)))));
    };
    return k.addEventListener("wheel", I, { passive: !1 }), () => k.removeEventListener("wheel", I);
  }, []);
  const S = A(null);
  if (!l) return null;
  const b = ze(l), w = o.map((k) => ({
    pane: k,
    pdf: (k === "translated" && a ? r.source : r[k]) ?? null,
    where: Lp(l, n, k)
  })).filter((k) => !!(k.pdf && k.where)), T = 16, R = typeof window > "u" ? 800 : window.innerHeight, M = Math.min(880, R * 0.9) - 56 - 32 - (w.length > 1 ? 26 : 0), E = w.length ? $p(Math.max(120, (h - T * (w.length - 1) - 32) / w.length), M, w.map((k) => k.where.aspect)) : 0, L = ((D = w[0]) == null ? void 0 : D.where.page) ?? l.source.page;
  return /* @__PURE__ */ N("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${ia[b] ?? "这一块"}`, children: [
    /* @__PURE__ */ p("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ N("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ N("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ N("span", { className: "reader-zoom-title", children: [
          ia[b] ?? "这一块",
          " · 第 ",
          L,
          " 页"
        ] }),
        /* @__PURE__ */ p("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${c.length}` : "" }),
        /* @__PURE__ */ N("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ p(ft, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => v(-1), children: /* @__PURE__ */ p(Fa, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ p(ft, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= c.length - 1, onClick: () => v(1), children: /* @__PURE__ */ p(Va, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ p(ft, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((k) => Math.max(0, k - 1)), children: /* @__PURE__ */ p(qa, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ N(G, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(nt.indexOf(1)), children: [
            Math.round(m * 100),
            "%"
          ] }),
          /* @__PURE__ */ p(ft, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === nt.length - 1, onClick: () => f((k) => Math.min(nt.length - 1, k + 1)), children: /* @__PURE__ */ p(Ja, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ p(ft, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ p(vt, { size: 16, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ p(
        "div",
        {
          ref: g,
          className: "reader-zoom-body",
          onPointerDown: (k) => {
            const I = g.current;
            !I || k.button !== 0 || (S.current = { x: k.clientX, y: k.clientY, left: I.scrollLeft, top: I.scrollTop }, I.setPointerCapture(k.pointerId));
          },
          onPointerMove: (k) => {
            const I = g.current, P = S.current;
            !I || !P || (I.scrollLeft = P.left - (k.clientX - P.x), I.scrollTop = P.top - (k.clientY - P.y));
          },
          onPointerUp: () => {
            S.current = null;
          },
          children: w.length && h ? /* @__PURE__ */ p("div", { className: "reader-zoom-columns", style: { gap: T }, children: w.map(({ pane: k, pdf: I, where: P }) => /* @__PURE__ */ N("figure", { className: "reader-zoom-column", children: [
            w.length > 1 ? /* @__PURE__ */ p("figcaption", { children: k === "source" ? "原文" : "译文" }) : null,
            k === "translated" && a ? /* @__PURE__ */ p(Gs, { layout: a, pdf: I, where: P, cssWidth: E * m }) : /* @__PURE__ */ p(
              Ln,
              {
                className: "reader-zoom-canvas",
                pdf: I,
                page: P.page,
                region: P.fraction,
                cssWidth: E * m,
                label: `${k === "source" ? "原文" : "译文"}第 ${P.page} 页`
              }
            )
          ] }, k)) }) : /* @__PURE__ */ p("p", { className: "reader-zoom-empty", children: h ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Gs({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ N("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ p(Ln, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ p(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ p(
          Cr,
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
const zp = 380, Fp = 320, Tt = 8;
function Bp(e, t, n) {
  const r = Math.max(Tt, Math.min(e.left, n.width - t.width - Tt)), o = e.bottom + Tt, a = o + t.height <= n.height - Tt ? o : Math.max(Tt, e.top - Tt - t.height);
  return { left: r, top: a };
}
function Hp({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const a = e.target.itemIds.map((m) => t.find((g) => g.itemId === m)).filter((m) => !!m);
  if (!a.length) return null;
  const s = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const m of s) {
    const g = m === "translated" && !r.translated ? o : null, h = g ? r.source : r[m], y = h ? Cp(a, n, m) : null;
    if (h && y) {
      i = { pdf: h, where: y, layout: g };
      break;
    }
  }
  if (!i) return null;
  const l = Math.round(Math.min(zp, Fp / Math.max(0.05, i.where.aspect))), c = Math.round(l * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = Bp(e.anchor, { width: Math.max(l, 160) + 16, height: c + 16 }, u);
  return /* @__PURE__ */ N("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ N("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ p("span", { children: sa(e.target) }),
      /* @__PURE__ */ N("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ p(Gs, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: l }) : /* @__PURE__ */ p(Ln, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: l, label: sa(e.target) })
  ] });
}
const jp = 250;
function Up(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function Wp(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function Kp(e) {
  var n;
  const t = e;
  return !!((n = t == null ? void 0 : t.closest) != null && n.call(t, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function Vp({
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
    const { shellEl: m, primaryPane: g } = u.current;
    return Jt(m, g);
  }, []);
  $(() => {
    if (!e) return;
    const m = (b) => {
      var w, T;
      return (T = (w = b.target) == null ? void 0 : w.closest) == null ? void 0 : T.call(w, `.${Js}`);
    }, g = () => {
      c.current != null && window.clearTimeout(c.current), c.current = null;
    }, h = (b) => {
      var M;
      const w = m(b);
      if (!w) return;
      const T = u.current.index.get(w.getAttribute(ur) || "");
      if (!T) return;
      const R = ((M = w.closest("[data-reader-pane]")) == null ? void 0 : M.getAttribute("data-reader-pane")) || u.current.primaryPane;
      g(), c.current = window.setTimeout(() => {
        const E = w.getBoundingClientRect();
        a({ target: T, pane: R, anchor: { left: E.left, top: E.top, right: E.right, bottom: E.bottom } });
      }, jp);
    }, y = (b) => {
      const w = m(b);
      !w || w.contains(b.relatedTarget) || (g(), a(null));
    }, v = (b) => {
      var E, L;
      const w = m(b);
      if (!w || b.button !== 0 || b.metaKey || b.ctrlKey || b.shiftKey || `${((E = window.getSelection) == null ? void 0 : E.call(window)) || ""}`.trim()) return;
      const T = u.current.index.get(w.getAttribute(ur) || "");
      if (!T) return;
      b.preventDefault(), b.stopPropagation(), g(), a(null);
      const R = ((L = w.closest("[data-reader-pane]")) == null ? void 0 : L.getAttribute("data-reader-pane")) || u.current.primaryPane, M = d();
      M && i((D) => Up(D, M)), u.current.follow(T, R);
    }, S = () => {
      g(), a(null);
    };
    return e.addEventListener("pointerover", h), e.addEventListener("pointerout", y), e.addEventListener("click", v, !0), e.addEventListener("scroll", S, { passive: !0 }), () => {
      g(), e.removeEventListener("pointerover", h), e.removeEventListener("pointerout", y), e.removeEventListener("click", v, !0), e.removeEventListener("scroll", S);
    };
  }, [e, d]);
  const f = _((m) => {
    const g = d();
    if (!g) return !1;
    const h = Wp(l.current, g, m);
    if (!h) return !1;
    const { shellEl: y, primaryPane: v } = u.current;
    return _t(y, h.to, "auto", v) ? (i(h.history), !0) : !1;
  }, [d]);
  return $(() => {
    const m = (g) => {
      if (!g.altKey || g.metaKey || g.ctrlKey || g.shiftKey || g.defaultPrevented || g.key !== "ArrowLeft" && g.key !== "ArrowRight" || Kp(g.target)) return;
      f(g.key === "ArrowLeft" ? "back" : "forward") && g.preventDefault();
    };
    return window.addEventListener("keydown", m), () => window.removeEventListener("keydown", m);
  }, [f]), {
    preview: o,
    closePreview: _(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: _(() => f("back"), [f])
  };
}
const qp = [
  { keys: "Alt+←", desc: "点了引用跳过去以后，回到原处" },
  { keys: "Alt+→", desc: "再跳回去" }
];
function Jp() {
  const e = $t(), t = U(() => Mp(e.regions), [e.regions]), { jumpToBlock: n } = e, r = _((s, i) => n(s.itemId, i), [n]), o = Vp({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = U(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => Np(s, t) : void 0,
    shortcuts: qp
  }), [t]);
  return sn(a), /* @__PURE__ */ N(Pe, { children: [
    o.preview ? /* @__PURE__ */ p(Hp, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ N(G, { className: "reader-xref-back", title: "回到跳之前读到的地方（Alt+←）", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ p(dl, { size: 14, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const Gp = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: Jp }, Or = [yp, Sp, Gh, Gp, Bh, np];
function zr(e = Or) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function Xp(e) {
  const t = Ue(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ p(Pe, { children: (e.tabs ?? zr()).map(({ id: s, label: i, Icon: l, needsJob: c }) => {
    const u = n === s, d = c && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ p(
      "button",
      {
        type: "button",
        className: "reader-panel-toggle",
        "aria-label": f,
        "aria-pressed": u,
        title: d ? `${i} 需打开任务阅读` : i,
        disabled: d,
        onClick: () => u ? a() : o(s),
        children: /* @__PURE__ */ p(l, { className: "reader-close-home-icon", ..._e, "aria-hidden": !0 })
      },
      s
    );
  }) });
}
function Yp(e) {
  const t = Ue(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = zr().map(({ id: l, label: c, short: u, Icon: d, needsJob: f }) => ({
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
    /* @__PURE__ */ p("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: l, label: c, Icon: u, disabled: d, selected: f, badge: m, onClick: g }) => /* @__PURE__ */ N(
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
          /* @__PURE__ */ p(u, { size: 15, strokeWidth: 2.15, "aria-hidden": !0 }),
          /* @__PURE__ */ p("span", { className: "reader-assistant-dock-tab-label", children: c }),
          m ? /* @__PURE__ */ p("span", { className: "reader-assistant-dock-badge", children: m }) : null
        ]
      },
      l
    )) }),
    /* @__PURE__ */ p(
      "button",
      {
        type: "button",
        className: "reader-assistant-dock-close",
        "aria-label": "关闭阅读辅助面板",
        title: "关闭辅助面板",
        onClick: s,
        children: /* @__PURE__ */ p(vt, { size: 16, strokeWidth: 2.25, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function Zp(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function Qp(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function eg(e) {
  return e / 100 * window.innerHeight;
}
function tg(e) {
  return e / 100 * window.innerWidth;
}
function ng(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function qt({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, a] = ng(n);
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
      r = Qp(t, o);
      break;
    }
    case "em": {
      r = Zp(t, o);
      break;
    }
    case "vh": {
      r = eg(o);
      break;
    }
    case "vw": {
      r = tg(o);
      break;
    }
  }
  return r;
}
function $e(e) {
  return parseFloat(e.toFixed(3));
}
function Lt({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function fr(e) {
  const { panels: t } = e, n = Lt({ group: e });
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
      const u = qt({
        groupSize: n,
        panelElement: o,
        styleProp: a.collapsedSize
      });
      s = $e(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = qt({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = $e(u / n * 100);
    }
    let l = 0;
    if (a.minSize !== void 0) {
      const u = qt({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      l = $e(u / n * 100);
    }
    let c = 100;
    if (a.maxSize !== void 0) {
      const u = qt({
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
function ve(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function mr(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? rg : og
  );
}
function rg(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function og(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Xs(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function Ys(e, t) {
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
function ag({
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
    const { x: i, y: l } = Ys(r, s), c = e === "horizontal" ? i : l;
    c < a && (a = c, o = s);
  }
  return ve(o, "No rect found"), o;
}
let gn;
function sg() {
  return gn === void 0 && (typeof matchMedia == "function" ? gn = !!matchMedia("(pointer:coarse)").matches : gn = !1), gn;
}
function Zs(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = mr(
    n,
    Array.from(t.children).filter(Xs).map((g) => ({ element: g }))
  ).map(({ element: g }) => g), s = [];
  let i = !1, l = !1, c = -1, u = -1, d = 0, f, m = [];
  {
    let g = -1;
    for (const h of a)
      h.hasAttribute("data-panel") && (g++, h.hasAttribute("data-disabled") || (d++, c === -1 && (c = g), u = g));
  }
  if (d > 1) {
    let g = -1;
    for (const h of a)
      if (h.hasAttribute("data-panel")) {
        g++;
        const y = r.find(
          (v) => v.element === h
        );
        if (y) {
          if (f) {
            const v = f.element.getBoundingClientRect(), S = h.getBoundingClientRect();
            let b;
            if (l) {
              const w = n === "horizontal" ? new DOMRect(
                v.right,
                v.top,
                0,
                v.height
              ) : new DOMRect(
                v.left,
                v.bottom,
                v.width,
                0
              ), T = n === "horizontal" ? new DOMRect(S.left, S.top, 0, S.height) : new DOMRect(S.left, S.top, S.width, 0);
              switch (m.length) {
                case 0: {
                  b = [
                    w,
                    T
                  ];
                  break;
                }
                case 1: {
                  const R = m[0], M = ag({
                    orientation: n,
                    rects: [v, S],
                    targetRect: R.element.getBoundingClientRect()
                  });
                  b = [
                    R,
                    M === v ? T : w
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
                  v.right,
                  S.top,
                  S.left - v.right,
                  S.height
                ) : new DOMRect(
                  S.left,
                  v.bottom,
                  S.width,
                  S.top - v.bottom
                )
              ];
            for (const w of b) {
              let T = "width" in w ? w : w.element.getBoundingClientRect();
              const R = sg() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (T.width < R) {
                const E = R - T.width;
                T = new DOMRect(
                  T.x - E / 2,
                  T.y,
                  T.width + E,
                  T.height
                );
              }
              if (T.height < R) {
                const E = R - T.height;
                T = new DOMRect(
                  T.x,
                  T.y - E / 2,
                  T.width,
                  T.height + E
                );
              }
              const M = g <= c || g > u;
              !i && !M && s.push({
                group: e,
                groupSize: Lt({ group: e }),
                panels: [f, y],
                separator: "width" in w ? void 0 : w,
                rect: T
              }), i = !1;
            }
          }
          l = !1, f = y, m = [];
        }
      } else if (h.hasAttribute("data-separator")) {
        h.ariaDisabled !== null && (i = !0);
        const y = o.find(
          (v) => v.element === h
        );
        y ? m.push(y) : (f = void 0, m = []);
      } else
        l = !0;
  }
  return s;
}
var ot;
class Qs {
  constructor() {
    ao(this, ot, {});
  }
  addListener(t, n) {
    const r = Dt(this, ot)[t];
    return r === void 0 ? Dt(this, ot)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = Dt(this, ot)[t];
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
    so(this, ot, {});
  }
  removeListener(t, n) {
    const r = Dt(this, ot)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
ot = new WeakMap();
let Mt = {
  cursorFlags: 0,
  state: "inactive"
};
const Fr = new Qs();
function gt() {
  return Mt;
}
function ig(e) {
  return Fr.addListener("change", e);
}
function lg(e) {
  const t = Mt, n = { ...Mt };
  n.cursorFlags = e, Mt = n, Fr.emit("change", {
    prev: t,
    next: n
  });
}
function xt(e) {
  const t = Mt;
  Mt = e, Fr.emit("change", {
    prev: t,
    next: e
  });
}
const cg = (e) => e, qn = () => {
}, ei = 1, ti = 2, ni = 4, ri = 8, la = 3, ca = 12;
let yn;
function ua() {
  return yn === void 0 && (yn = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (yn = !0)), yn;
}
function ug({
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
        if (e && ua()) {
          const a = (e & ei) !== 0, s = (e & ti) !== 0, i = (e & ni) !== 0, l = (e & ri) !== 0;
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
    return ua() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const da = /* @__PURE__ */ new WeakMap();
function Br(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = da.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = gt();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = ug({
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
  da.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let Ke = /* @__PURE__ */ new Map();
const oi = new Qs();
function dg(e) {
  Ke = new Map(Ke), Ke.delete(e);
}
function fa(e, t) {
  for (const [n] of Ke)
    if (n.id === e)
      return n;
}
function st(e, t) {
  for (const [n, r] of Ke)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function wt() {
  return Ke;
}
function Hr(e, t) {
  return oi.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function Qe(e, t, n) {
  const r = Ke.get(e);
  Ke = new Map(Ke), Ke.set(e, t), oi.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function ai(e) {
  const t = gt();
  let n = !1;
  switch (t.state) {
    case "active":
      xt({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (Br(e), n = !0, t.hitRegions.forEach((r) => {
        const o = st(r.group.id, !0);
        Qe(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function ma(e) {
  e.defaultPrevented || ai(e.currentTarget);
}
function fg(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = Ys(n, a.rect);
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
function mg(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function hg(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: ga(e),
    b: ga(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  ve(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: pa(ha(n.a)),
    b: pa(ha(n.b))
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
const pg = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function gg(e) {
  const t = getComputedStyle(si(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function yg(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || gg(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || pg.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function ha(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (ve(n, "Missing node"), yg(n)) return n;
  }
  return null;
}
function pa(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function ga(e) {
  const t = [];
  for (; e; )
    t.push(e), e = si(e);
  return t;
}
function si(e) {
  const { parentNode: t } = e;
  return mg(t) ? t.host : t;
}
function bg(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function vg({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Xs(n) || n.contains(e) || e.contains(n))
    return !0;
  if (hg(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (bg(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function jr(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const a = Zs(o), s = fg(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && vg({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function wg(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function Ce(e, t, n = 0) {
  return Math.abs($e(e) - $e(t)) <= n;
}
function We(e, t) {
  return Ce(e, t) ? 0 : e > t ? 1 : -1;
}
function Pt({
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
  if (We(r, l) < 0)
    if (a) {
      const c = (o + l) / 2;
      We(r, c) < 0 ? r = o : r = l;
    } else
      r = l;
  return r = Math.min(i, r), r = $e(r), r;
}
function Qt({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: a
}) {
  if (Ce(e, 0))
    return t;
  const s = a === "imperative-api", i = Object.values(t), l = Object.values(o), c = [...i], [u, d] = r;
  ve(u != null, "Invalid first pivot index"), ve(d != null, "Invalid second pivot index");
  let f = 0;
  switch (a) {
    case "keyboard": {
      {
        const h = e < 0 ? d : u, y = n[h];
        ve(
          y,
          `Panel constraints not found for index ${h}`
        );
        const {
          collapsedSize: v = 0,
          collapsible: S,
          minSize: b = 0
        } = y;
        if (S) {
          const w = i[h];
          if (ve(
            w != null,
            `Previous layout not found for panel index ${h}`
          ), Ce(w, v)) {
            const T = b - w;
            We(T, Math.abs(e)) > 0 && (e = e < 0 ? 0 - T : T);
          }
        }
      }
      {
        const h = e < 0 ? u : d, y = n[h];
        ve(
          y,
          `No panel constraints found for index ${h}`
        );
        const {
          collapsedSize: v = 0,
          collapsible: S,
          minSize: b = 0
        } = y;
        if (S) {
          const w = i[h];
          if (ve(
            w != null,
            `Previous layout not found for panel index ${h}`
          ), Ce(w, b)) {
            const T = w - v;
            We(T, Math.abs(e)) > 0 && (e = e < 0 ? 0 - T : T);
          }
        }
      }
      break;
    }
    default: {
      const h = e < 0 ? d : u, y = n[h];
      ve(
        y,
        `Panel constraints not found for index ${h}`
      );
      const v = i[h], { collapsible: S, collapsedSize: b, minSize: w } = y;
      if (S && We(v, w) < 0)
        if (e > 0) {
          const T = w - b, R = T / 2, M = v + e;
          We(M, w) < 0 && (e = We(e, R) <= 0 ? 0 : T);
        } else {
          const T = w - b, R = 100 - T / 2, M = v - e;
          We(M, w) < 0 && (e = We(100 + e, R) > 0 ? 0 : -T);
        }
      break;
    }
  }
  {
    const h = e < 0 ? 1 : -1;
    let y = e < 0 ? d : u, v = 0;
    for (; ; ) {
      const b = i[y];
      ve(
        b != null,
        `Previous layout not found for panel index ${y}`
      );
      const w = Pt({
        overrideDisabledPanels: s,
        panelConstraints: n[y],
        prevSize: b,
        size: 100
      }) - b;
      if (v += w, y += h, y < 0 || y >= n.length)
        break;
    }
    const S = Math.min(Math.abs(e), Math.abs(v));
    e = e < 0 ? 0 - S : S;
  }
  {
    let h = e < 0 ? u : d;
    for (; h >= 0 && h < n.length; ) {
      const y = Math.abs(e) - Math.abs(f), v = i[h];
      ve(
        v != null,
        `Previous layout not found for panel index ${h}`
      );
      const S = v - y, b = Pt({
        overrideDisabledPanels: s,
        panelConstraints: n[h],
        prevSize: v,
        size: S
      });
      if (!Ce(v, b) && (f += v - b, c[h] = b, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? h-- : h++;
    }
  }
  if (wg(l, c))
    return o;
  {
    const h = e < 0 ? d : u, y = i[h];
    ve(
      y != null,
      `Previous layout not found for panel index ${h}`
    );
    const v = y + f, S = Pt({
      overrideDisabledPanels: s,
      panelConstraints: n[h],
      prevSize: y,
      size: v
    });
    if (c[h] = S, !Ce(S, v)) {
      let b = v - S, w = e < 0 ? d : u;
      for (; w >= 0 && w < n.length; ) {
        const T = c[w];
        ve(
          T != null,
          `Previous layout not found for panel index ${w}`
        );
        const R = T + b, M = Pt({
          overrideDisabledPanels: s,
          panelConstraints: n[w],
          prevSize: T,
          size: R
        });
        if (Ce(T, M) || (b -= M - T, c[w] = M), Ce(b, 0))
          break;
        e > 0 ? w-- : w++;
      }
    }
  }
  const m = Object.values(c).reduce(
    (h, y) => y + h,
    0
  );
  if (!Ce(m, 100, 0.1))
    return o;
  const g = Object.keys(o);
  return c.reduce((h, y, v) => (h[g[v]] = y, h), {});
}
function yt(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || We(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function bt({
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
  if (!Ce(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      ve(l != null, `No layout data found for index ${i}`);
      const c = 100 / o * l;
      r[i] = c;
    }
  let a = 0;
  for (let i = 0; i < t.length; i++) {
    const l = n[i];
    ve(l != null, `No layout data found for index ${i}`);
    const c = r[i];
    ve(c != null, `No layout data found for index ${i}`);
    const u = Pt({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: l,
      size: c
    });
    c != u && (a += c - u, r[i] = u);
  }
  if (!Ce(a, 0))
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      ve(l != null, `No layout data found for index ${i}`);
      const c = l + a, u = Pt({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: l,
        size: c
      });
      if (l !== u && (a -= u - l, r[i] = u, Ce(a, 0)))
        break;
    }
  const s = Object.keys(e);
  return r.reduce((i, l, c) => (i[s[c]] = l, i), {});
}
function ii({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const l = wt();
    for (const [
      c,
      {
        defaultLayoutDeferred: u,
        derivedPanelConstraints: d,
        layout: f,
        groupSize: m,
        separatorToPanels: g
      }
    ] of l)
      if (c.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: c,
          groupSize: m,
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
    const f = a(), m = c.findIndex((y) => y.id === t), g = m === 0, h = m === c.length - 1;
    if (h && l < f && (g || c.slice(0, m).every((y, v) => {
      const S = d[v];
      return (S == null ? void 0 : S.collapsible) && Ce(S.collapsedSize, u[S.panelId]);
    }))) {
      const y = c.slice(0, m).reduce((v, S) => v + u[S.id], 0);
      return {
        ...u,
        [t]: $e(100 - y)
      };
    }
    return Qt({
      delta: h ? f - l : l - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: h ? [m - 1, m] : [m, m + 1],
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
      groupSize: m,
      layout: g,
      separatorToPanels: h
    } = n(), y = s({
      nextSize: l,
      panels: f.panels,
      prevLayout: g,
      derivedPanelConstraints: d
    }), v = bt({
      layout: y,
      panelConstraints: d
    });
    yt(g, v) || Qe(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: m,
      layout: v,
      separatorToPanels: h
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
        let m = d.expandToSize ?? u;
        m === 0 && (m = 1), i(m);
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
      return l && Ce(c, u);
    },
    resize: (l) => {
      const { group: c } = n(), { element: u } = o(), d = Lt({ group: c }), f = qt({
        groupSize: d,
        panelElement: u,
        styleProp: l
      }), m = $e(f / d * 100);
      i(m);
    }
  };
}
function ya(e) {
  if (e.defaultPrevented)
    return;
  const t = wt();
  jr(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = ii({
          groupId: n.group.id,
          panelId: r.id
        });
        a && o !== void 0 && (a.resize(o), e.preventDefault());
      }
    }
  });
}
function bn(e) {
  const t = wt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function li({
  groupId: e
}) {
  const t = () => {
    const n = wt();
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
      } = t(), c = bt({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (yt(i, c) || Qe(a, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: s,
        layout: c,
        separatorToPanels: l
      }), c);
    }
  };
}
function dt(e, t) {
  const n = bn(e), r = st(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  ve(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  ve(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = li({ groupId: n.id }).getLayout(), l = Qt({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: s,
    prevLayout: i,
    trigger: "keyboard"
  }), c = bt({
    layout: l,
    panelConstraints: r.derivedPanelConstraints
  });
  yt(i, c) || Qe(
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
function ba(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = bn(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && dt(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && dt(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && dt(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && dt(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), dt(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = bn(t), o = st(r.id, !0), { derivedPanelConstraints: a, layout: s, separatorToPanels: i } = o, l = r.separators.find(
          (f) => f.element === t
        );
        ve(l, "Matching separator not found");
        const c = i.get(l);
        ve(c, "Matching panels not found");
        const u = c[0], d = a.find(
          (f) => f.panelId === u.id
        );
        if (ve(d, "Panel metadata not found"), d.collapsible) {
          const f = s[u.id], m = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          dt(t, m - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = bn(t).separators.map(
          (s) => s.element
        ), o = Array.from(r).findIndex(
          (s) => s === e.currentTarget
        );
        ve(o !== null, "Index not found");
        const a = e.shiftKey ? o > 0 ? o - 1 : r.length - 1 : o + 1 < r.length ? o + 1 : 0;
        r[a].focus({
          preventScroll: !0
        });
        break;
      }
      case "Home": {
        e.preventDefault(), dt(t, -100);
        break;
      }
    }
}
function va(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = wt(), n = jr(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((a) => {
    a.separator && (o || (o = !0, a.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const s = t.get(a.group);
    s && r.set(a.group, s.layout);
  }), xt({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function ci({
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
    const { group: u, groupSize: d } = c, { orientation: f, panels: m } = u, { disableCursor: g } = u.mutableState;
    let h = 0;
    a ? f === "horizontal" ? h = (t.clientX - a.x) / d * 100 : h = (t.clientY - a.y) / d * 100 : f === "horizontal" ? h = t.clientX < 0 ? -100 : 100 : h = t.clientY < 0 ? -100 : 100;
    const y = r.get(u), v = o.get(u);
    if (!y || !v)
      return;
    const {
      defaultLayoutDeferred: S,
      derivedPanelConstraints: b,
      groupSize: w,
      layout: T,
      separatorToPanels: R
    } = v;
    if (b && T && R) {
      const M = Qt({
        delta: h,
        initialLayout: y,
        panelConstraints: b,
        pivotIndices: c.panels.map((E) => m.indexOf(E)),
        prevLayout: T,
        trigger: "mouse-or-touch"
      });
      if (yt(M, T)) {
        if (h !== 0 && !g)
          switch (f) {
            case "horizontal": {
              i |= h < 0 ? ei : ti;
              break;
            }
            case "vertical": {
              i |= h < 0 ? ni : ri;
              break;
            }
          }
      } else
        Qe(c.group, {
          defaultLayoutDeferred: S,
          derivedPanelConstraints: b,
          groupSize: w,
          layout: M,
          separatorToPanels: R
        });
    }
  });
  let l = 0;
  t.movementX === 0 ? l |= s & la : l |= i & la, t.movementY === 0 ? l |= s & ca : l |= i & ca, lg(l), Br(e);
}
function wa(e) {
  const t = wt(), n = gt();
  switch (n.state) {
    case "active":
      ci({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Sa(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = gt(), n = wt();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        xt({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((a) => {
          const s = st(a.group.id, !0);
          Qe(a.group, s, {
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
      ci({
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
      const a = jr(e, n);
      a.length === 0 ? t.state !== "inactive" && xt({
        cursorFlags: 0,
        state: "inactive"
      }) : xt({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), Br(e.currentTarget);
      break;
    }
  }
}
function Ta(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (gt().state) {
      case "hover":
        xt({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function ka(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || ai(e.currentTarget) && e.preventDefault();
}
function Ia(e) {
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
function Sg(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((l) => l.element === t);
  if (!r || !r.onResize)
    return;
  const o = Lt({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: $e(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function Tg(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function kg({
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
        const m = f / 100 * n, g = $e(
          m / t * 100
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
function Ig(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const kt = /* @__PURE__ */ new Map();
function Eg(e) {
  let t = !0;
  ve(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((g) => {
    for (const h of g) {
      const { borderBoxSize: y, target: v } = h;
      if (v === e.element) {
        if (t) {
          const S = Lt({ group: e });
          if (S === 0)
            return;
          const b = st(e.id);
          if (!b)
            return;
          const w = fr(e), T = b.defaultLayoutDeferred ? Ia(w) : b.layout, R = kg({
            group: e,
            nextGroupSize: S,
            prevGroupSize: b.groupSize,
            prevLayout: T
          }), M = bt({
            layout: R,
            panelConstraints: w
          });
          if (!b.defaultLayoutDeferred && yt(b.layout, M) && Tg(
            b.derivedPanelConstraints,
            w
          ) && b.groupSize === S)
            return;
          Qe(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: w,
            groupSize: S,
            layout: M,
            separatorToPanels: b.separatorToPanels
          });
        }
      } else
        Sg(e, v, y);
    }
  });
  a.observe(e.element), e.panels.forEach((g) => {
    ve(
      !r.has(g.id),
      `Panel ids must be unique; id "${g.id}" was used more than once`
    ), r.add(g.id), g.onResize && a.observe(g.element);
  });
  const s = Lt({ group: e }), i = fr(e), l = e.panels.map(({ id: g }) => g).join(",");
  let c = e.mutableState.defaultLayout;
  c && (Ig(e.panels, c) || (c = void 0));
  const u = e.mutableState.layouts[l] ?? c ?? Ia(i), d = bt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  kt.set(
    f,
    (kt.get(f) ?? 0) + 1
  );
  const m = /* @__PURE__ */ new Map();
  return Zs(e).forEach((g) => {
    g.separator && m.set(g.separator, g.panels);
  }), Qe(e, {
    defaultLayoutDeferred: s === 0,
    derivedPanelConstraints: i,
    groupSize: s,
    layout: d,
    separatorToPanels: m
  }), e.separators.forEach((g) => {
    ve(
      !o.has(g.id),
      `Separator ids must be unique; id "${g.id}" was used more than once`
    ), o.add(g.id), g.element.addEventListener("keydown", ba);
  }), kt.get(f) === 1 && (f.addEventListener("contextmenu", ma, !0), f.addEventListener("dblclick", ya, !0), f.addEventListener("pointerdown", va, !0), f.addEventListener("pointerleave", wa), f.addEventListener("pointermove", Sa), f.addEventListener("pointerout", Ta), f.addEventListener("pointerup", ka, !0)), function() {
    t = !1, kt.set(
      f,
      Math.max(0, (kt.get(f) ?? 0) - 1)
    ), dg(e), e.separators.forEach((g) => {
      g.element.removeEventListener("keydown", ba);
    }), kt.get(f) || (f.removeEventListener(
      "contextmenu",
      ma,
      !0
    ), f.removeEventListener(
      "dblclick",
      ya,
      !0
    ), f.removeEventListener(
      "pointerdown",
      va,
      !0
    ), f.removeEventListener("pointerleave", wa), f.removeEventListener("pointermove", Sa), f.removeEventListener("pointerout", Ta), f.removeEventListener("pointerup", ka, !0)), a.disconnect();
  };
}
function Pg() {
  const [e, t] = x({}), n = _(() => t({}), []);
  return [e, n];
}
function Ur(e) {
  const t = Oa();
  return `${e ?? t}`;
}
const St = typeof window < "u" ? De : $;
function Gt(e) {
  const t = A(e);
  return St(() => {
    t.current = e;
  }, [e]), _(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function Wr(...e) {
  return Gt((t) => {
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
function Kr(e) {
  const t = A({ ...e });
  return St(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const ui = rn(null);
function Rg(e, t) {
  const n = A({
    getLayout: () => ({}),
    setLayout: cg
  });
  wr(t, () => n.current, []), St(() => {
    Object.assign(
      n.current,
      li({ groupId: e })
    );
  });
}
function di({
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
  ...m
}) {
  const g = A({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), h = Gt((k) => {
    yt(g.current.onLayoutChange, k) || (g.current.onLayoutChange = k, l == null || l(k));
  }), y = Gt(
    (k, I) => {
      yt(g.current.onLayoutChanged, k) || (g.current.onLayoutChanged = k, c == null || c(k, { isUserInteraction: I }));
    }
  ), v = Ur(i), S = A(null), [b, w] = Pg(), T = A({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), R = Wr(S, a);
  Rg(v, s);
  const M = Gt(
    (k, I) => {
      const P = gt(), C = fa(k), F = st(k);
      if (F) {
        let W = !1;
        switch (P.state) {
          case "active": {
            W = P.hitRegions.some(
              (j) => j.group === C
            );
            break;
          }
        }
        return {
          flexGrow: F.layout[I] ?? 1,
          pointerEvents: W ? "none" : void 0
        };
      }
      if (n != null && n[I])
        return {
          flexGrow: n == null ? void 0 : n[I]
        };
    }
  ), E = Kr({
    defaultLayout: n,
    disableCursor: r
  }), L = U(
    () => ({
      get disableCursor() {
        return !!E.disableCursor;
      },
      getPanelStyles: M,
      id: v,
      orientation: u,
      registerPanel: (k) => {
        const I = T.current;
        return I.panels = mr(u, [
          ...I.panels,
          k
        ]), w(), () => {
          I.panels = I.panels.filter(
            (P) => P !== k
          ), w();
        };
      },
      registerSeparator: (k) => {
        const I = T.current;
        return I.separators = mr(u, [
          ...I.separators,
          k
        ]), w(), () => {
          I.separators = I.separators.filter(
            (P) => P !== k
          ), w();
        };
      },
      updatePanelProps: (k, { disabled: I }) => {
        const P = T.current.panels.find(
          (W) => W.id === k
        );
        P && (P.panelConstraints.disabled = I);
        const C = fa(v), F = st(v);
        C && F && Qe(C, {
          ...F,
          derivedPanelConstraints: fr(C)
        });
      },
      updateSeparatorProps: (k, {
        disabled: I,
        disableDoubleClick: P
      }) => {
        const C = T.current.separators.find(
          (F) => F.id === k
        );
        C && (C.disabled = I, C.disableDoubleClick = P);
      }
    }),
    [M, v, w, u, E]
  ), D = A(null);
  return St(() => {
    const k = S.current;
    if (k === null)
      return;
    const I = T.current;
    let P;
    if (E.defaultLayout !== void 0 && Object.keys(E.defaultLayout).length === I.panels.length) {
      P = {};
      for (const ne of I.panels) {
        const ue = E.defaultLayout[ne.id];
        ue !== void 0 && (P[ne.id] = ue);
      }
    }
    const C = {
      disabled: !!o,
      element: k,
      id: v,
      mutableState: {
        defaultLayout: P,
        disableCursor: !!E.disableCursor,
        expandedPanelSizes: T.current.lastExpandedPanelSizes,
        layouts: T.current.layouts
      },
      orientation: u,
      panels: I.panels,
      resizeTargetMinimumSize: I.resizeTargetMinimumSize,
      separators: I.separators
    };
    D.current = C;
    const F = Eg(C), { defaultLayoutDeferred: W, derivedPanelConstraints: j, layout: te } = st(C.id, !0);
    !W && j.length > 0 && (h(te), y(te, !1));
    const ie = Hr(v, (ne) => {
      const { defaultLayoutDeferred: ue, derivedPanelConstraints: re, layout: Se } = ne.next;
      if (ue || re.length === 0)
        return;
      const pe = C.panels.map(({ id: we }) => we).join(",");
      C.mutableState.layouts[pe] = Se, re.forEach((we) => {
        if (we.collapsible) {
          const { layout: Le } = ne.prev ?? {};
          if (Le) {
            const z = Ce(
              we.collapsedSize,
              Se[we.panelId]
            ), K = Ce(
              we.collapsedSize,
              Le[we.panelId]
            );
            z && !K && (C.mutableState.expandedPanelSizes[we.panelId] = Le[we.panelId]);
          }
        }
      });
      const de = gt().state !== "active";
      h(Se), de && y(Se, ne.isUserInteraction);
    });
    return () => {
      D.current = null, F(), ie();
    };
  }, [
    o,
    v,
    y,
    h,
    u,
    b,
    E
  ]), $(() => {
    const k = D.current;
    k && (k.mutableState.defaultLayout = n, k.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ p(ui.Provider, { value: L, children: /* @__PURE__ */ p(
    "div",
    {
      ...m,
      className: t,
      "data-group": !0,
      "data-testid": v,
      id: v,
      ref: R,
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
di.displayName = "Group";
function Vr() {
  const e = mt(ui);
  return ve(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function Mg(e, t) {
  const { id: n } = Vr(), r = A({
    collapse: qn,
    expand: qn,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: qn
  });
  wr(t, () => r.current, []), St(() => {
    Object.assign(
      r.current,
      ii({ groupId: n, panelId: e })
    );
  });
}
function hr({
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
  style: m,
  ...g
}) {
  const h = !!l, y = Ur(l), v = Kr({
    disabled: a
  }), S = A(null), b = Wr(S, s), {
    getPanelStyles: w,
    id: T,
    orientation: R,
    registerPanel: M,
    updatePanelProps: E
  } = Vr(), L = d !== null, D = Gt(
    (C, F, W) => {
      d == null || d(C, l, W);
    }
  );
  St(() => {
    const C = S.current;
    if (C !== null) {
      const F = {
        element: C,
        id: y,
        idIsStable: h,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: L ? D : void 0,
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
    L,
    y,
    h,
    c,
    u,
    D,
    M,
    v
  ]), $(() => {
    E(y, { disabled: a });
  }, [a, y, E]), Mg(y, f);
  const k = () => {
    const C = w(T, y);
    if (C)
      return JSON.stringify(C);
  }, I = Nn(
    (C) => Hr(T, C),
    k,
    k
  );
  let P;
  return I ? P = JSON.parse(I) : o !== void 0 ? P = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : P = { flexGrow: 1 }, /* @__PURE__ */ p(
    "div",
    {
      ...g,
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": y,
      id: y,
      ref: b,
      style: {
        ...xg,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...P
      },
      children: /* @__PURE__ */ p(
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
            touchAction: R === "horizontal" ? "pan-y" : "pan-x"
          },
          children: e
        }
      )
    }
  );
}
hr.displayName = "Panel";
const xg = {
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
function Ag({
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
    a = bt({
      layout: Qt({
        delta: c - s,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = bt({
      layout: Qt({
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
function fi({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const l = Ur(a), c = Kr({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = x({}), [f, m] = x("inactive"), [g, h] = x(!1), y = A(null), v = Wr(y, o), {
    disableCursor: S,
    id: b,
    orientation: w,
    registerSeparator: T,
    updateSeparatorProps: R
  } = Vr(), M = w === "horizontal" ? "vertical" : "horizontal";
  St(() => {
    const D = y.current;
    if (D !== null) {
      const k = {
        disabled: c.disabled,
        disableDoubleClick: c.disableDoubleClick,
        element: D,
        id: l
      }, I = T(k), P = ig(
        (F) => {
          m(
            F.next.state !== "inactive" && F.next.hitRegions.some(
              (W) => W.separator === k
            ) ? F.next.state : "inactive"
          );
        }
      ), C = Hr(
        b,
        (F) => {
          const { derivedPanelConstraints: W, layout: j, separatorToPanels: te } = F.next, ie = te.get(k);
          if (ie) {
            const ne = ie[0], ue = ie.indexOf(ne);
            d(
              Ag({
                layout: j,
                panelConstraints: W,
                panelId: ne.id,
                panelIndex: ue
              })
            );
          }
        }
      );
      return () => {
        P(), C(), I();
      };
    }
  }, [b, l, T, c]), $(() => {
    R(l, { disabled: n, disableDoubleClick: r });
  }, [n, r, l, R]);
  let E;
  n && !S && (E = "not-allowed");
  let L;
  if (n)
    L = "disabled";
  else
    switch (f) {
      case "active": {
        L = "active";
        break;
      }
      default:
        g ? L = "focus" : L = f;
    }
  return /* @__PURE__ */ p(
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
      "data-separator": L,
      "data-testid": l,
      id: l,
      onBlur: () => h(!1),
      onFocus: () => h(!0),
      ref: v,
      role: "separator",
      style: {
        flexBasis: "auto",
        cursor: E,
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
fi.displayName = "Separator";
const qr = 30, Jr = 65, en = 50, Ng = 100 - Jr, _g = 100 - qr;
function Lg(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(Jr, Math.max(qr, t)) : en;
}
function Gr(e) {
  return 100 - e;
}
function It(e) {
  return `${e}%`;
}
const Xr = "reader-document", tn = "reader-assistant", mi = "retainpdf.reader.ai-split-layout.v1", Cg = {
  [Xr]: Gr(en),
  [tn]: en
};
function Yr(e) {
  const t = Lg(e == null ? void 0 : e[tn]);
  return {
    [Xr]: Gr(t),
    [tn]: t
  };
}
function $g() {
  try {
    const e = JSON.parse(localStorage.getItem(mi) || "null");
    return Yr(e);
  } catch {
    return Cg;
  }
}
function Dg(e) {
  try {
    localStorage.setItem(mi, JSON.stringify(Yr(e)));
  } catch {
  }
}
function Jn(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = Yr(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[tn]}vw`
  );
}
function Og() {
  const e = A(null), [t] = x($g);
  De(() => {
    const o = e.current;
    return Jn(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = _((o) => {
    Jn(e.current, o);
  }, []), r = _((o, a) => {
    Jn(e.current, o), a.isUserInteraction && Dg(o);
  }, []);
  return /* @__PURE__ */ N(
    di,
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
        /* @__PURE__ */ p(
          hr,
          {
            id: Xr,
            defaultSize: It(Gr(en)),
            minSize: It(Ng),
            maxSize: It(_g)
          }
        ),
        /* @__PURE__ */ p(
          fi,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ p("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ p(
          hr,
          {
            id: tn,
            defaultSize: It(en),
            minSize: It(qr),
            maxSize: It(Jr)
          }
        )
      ]
    }
  );
}
function zg({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = x(!1);
  if ($(() => {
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
    n ? /* @__PURE__ */ p(G, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
    /* @__PURE__ */ p(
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
function Fg({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ p(zg, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ N(Pe, { children: [
    e ? /* @__PURE__ */ p("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ N("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ p("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ p("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ p(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ N("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ p("span", { className: "reader-react-error-text", children: n }),
      s ? /* @__PURE__ */ p(G, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: s, children: "重试" }) : null
    ] }) : null
  ] });
}
function Bg(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Hg() {
  const [e, t] = x(!1), n = Oa(), r = A(null), o = Us(), a = U(() => [...nd, ...qm(o)], [o]);
  return $(() => {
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
  }, [e]), $(() => {
    const s = (i) => {
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || Bg(i.target)) return;
      const l = i.key;
      if (l === "?" || l === "h" || l === "H" || l === "/") {
        if (l === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((c) => !c);
      }
    };
    return window.addEventListener("keydown", s), () => window.removeEventListener("keydown", s);
  }, []), /* @__PURE__ */ N("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
    /* @__PURE__ */ p(
      "button",
      {
        type: "button",
        className: `reader-react-hud-btn reader-react-shortcuts-btn${e ? " is-active" : ""}`,
        "aria-label": "快捷键说明",
        "aria-expanded": e,
        "aria-controls": n,
        title: "快捷键（H 或 ?）",
        onClick: () => t((s) => !s),
        children: /* @__PURE__ */ p(fl, { ..._e, "aria-hidden": !0 })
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
            /* @__PURE__ */ p("strong", { children: "快捷键" }),
            /* @__PURE__ */ p(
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
          /* @__PURE__ */ p("div", { className: "reader-react-shortcuts-body", children: a.map((s) => /* @__PURE__ */ N("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ p("h3", { children: s.title }),
            /* @__PURE__ */ p("ul", { children: s.items.map((i) => /* @__PURE__ */ N("li", { children: [
              /* @__PURE__ */ p("kbd", { children: i.keys }),
              /* @__PURE__ */ p("span", { children: i.desc })
            ] }, `${s.title}-${i.keys}`)) })
          ] }, s.title)) }),
          /* @__PURE__ */ p("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const jg = ["source", "sideBySide", "translated"], Ug = { source: "", translated: "", sideBySide: "" };
function Wg(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = Sn(e.sourceUrl), n = Sn(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return Nl({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function Kg(e) {
  const [t, n] = x(() => /* @__PURE__ */ new Set()), r = U(
    () => e ? Wg(e) : Ug,
    [e]
  ), o = U(
    () => jg.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = _(async (s) => {
    if (!e) return;
    const i = Sn(r[s]);
    if (!(!i || t.has(s)))
      try {
        const l = e.jobId ? Al(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await _l(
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
        Ll(c), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const Vg = {
  source: ja,
  sideBySide: Ua,
  translated: Wa
}, qg = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function Jg(e) {
  const t = Ue(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = Kg(n), i = A(null);
  return $(() => {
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
      /* @__PURE__ */ p(ml, { ..._e, "aria-hidden": !0 }),
      /* @__PURE__ */ p("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ p("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((l) => {
      const c = $i[l], u = Sn(r[l]), d = a.has(l), f = !!u && !d, m = f ? "" : Di(l, r), g = Vg[l];
      return /* @__PURE__ */ N(
        "button",
        {
          type: "button",
          id: `reader-download-${l}`,
          className: `reader-download-action${d ? " is-busy" : ""}`,
          disabled: !f,
          "aria-label": f ? `下载${c.label}` : m,
          onClick: () => {
            i.current && (i.current.open = !1), s(l);
          },
          children: [
            /* @__PURE__ */ p(g, { ..._e, "aria-hidden": !0 }),
            /* @__PURE__ */ N("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ N("span", { className: "reader-download-action-label", children: [
                qg[l],
                " PDF"
              ] }),
              m ? /* @__PURE__ */ p("span", { className: "reader-download-action-reason", children: m }) : null
            ] })
          ]
        },
        l
      );
    }) })
  ] });
}
const Gg = "retainpdf:reader:bookmarks:v1:", Xg = 200;
function Zr() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function hi(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Gg}${t}` : "";
}
function Yg(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function Xt(e, t = Zr()) {
  const n = hi(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = Yg(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const pr = /* @__PURE__ */ new Set();
function Zg(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return pr.add(n), () => {
    pr.delete(n);
  };
}
function gr(e, t, n) {
  const r = hi(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, Xg);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...pr]) a(e);
  return o;
}
function Qg(e, t, n = "", { storage: r = Zr(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = Xt(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? gr(e, a.filter((i) => i.page !== s), r) : gr(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function ey(e, t, n = Zr()) {
  return gr(e, Xt(e, n).filter((r) => r.page !== t), n);
}
function ty(e, t) {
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
function pi(e, t) {
  const [n, r] = x(() => Xt(e));
  $(() => (r(Xt(e)), Zg(e, () => r(Xt(e)))), [e]);
  const o = _((s) => {
    r(Qg(e, s, ty(t, s)));
  }, [e, t]), a = _((s) => r(ey(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
const ny = "retainpdf:reader:favorites:v1:", ry = 500, Qr = 2e3;
function eo() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function gi(e) {
  const t = `${e || ""}`.trim();
  return t ? `${ny}${t}` : "";
}
function oy(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, Qr), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function At(e, t = eo()) {
  const n = gi(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = oy(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const yr = /* @__PURE__ */ new Set();
function ay(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return yr.add(n), () => {
    yr.delete(n);
  };
}
function yi(e, t, n) {
  const r = gi(e), o = t.slice(0, ry);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...yr]) a(e);
  return o;
}
function to(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, Qr);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function bi(e, t, { storage: n = eo(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = iy } = {}) {
  const a = At(e, n), s = `${t.text || ""}`.trim().slice(0, Qr), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || to(a, s, i) ? a : yi(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function sy(e, t, n = eo()) {
  return yi(e, At(e, n).filter((r) => r.id !== t), n);
}
function iy() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function vi(e) {
  const [t, n] = x(() => At(e));
  $(() => (n(At(e)), ay(e, () => n(At(e)))), [e]);
  const r = _(
    (a) => n(bi(e, a)),
    [e]
  ), o = _((a) => n(sy(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
function ly({ filled: e }) {
  return /* @__PURE__ */ p(hl, { ..._e, fill: e ? "currentColor" : "none", "aria-hidden": !0 });
}
function cy({ scope: e, currentPage: t, numPages: n, regions: r }) {
  const { bookmarks: o, toggle: a } = pi(e, r);
  if (!e || n <= 0) return null;
  const s = Math.min(Math.max(t, 1), n), i = o.some((l) => l.page === s);
  return /* @__PURE__ */ N("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: [
    /* @__PURE__ */ p(
      "button",
      {
        type: "button",
        className: `reader-react-hud-btn reader-bookmark-mark${i ? " is-marked" : ""}`,
        "aria-pressed": i,
        "aria-label": i ? `取消第 ${s} 页的书签` : `给第 ${s} 页加书签`,
        title: i ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
        onClick: () => a(s),
        children: /* @__PURE__ */ p(ly, { filled: i })
      }
    ),
    /* @__PURE__ */ p(uy, { scope: e })
  ] });
}
function uy({ scope: e }) {
  var l;
  const [t, n] = x(!1), r = A(null), { favorites: o, remove: a } = vi(e), s = (l = Ue()) == null ? void 0 : l.goToPage;
  $(() => {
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
    /* @__PURE__ */ p(
      G,
      {
        className: "reader-react-hud-btn reader-favorites-toggle",
        "aria-expanded": t,
        "aria-haspopup": "dialog",
        "aria-label": i ? `收藏（${i} 段）` : "收藏",
        title: i ? `收藏的段落（${i} 段）` : "收藏：书页上选一段字，点浮条上的「收藏」",
        onClick: () => n((c) => !c),
        children: /* @__PURE__ */ p(Ga, { ..._e, fill: i ? "currentColor" : "none", "aria-hidden": !0 })
      }
    ),
    t ? /* @__PURE__ */ N("div", { className: "reader-favorites-card reader-floating-surface", role: "dialog", "aria-label": "收藏", children: [
      /* @__PURE__ */ N("strong", { children: [
        "收藏",
        i ? /* @__PURE__ */ p("span", { className: "reader-favorites-count", children: i }) : null
      ] }),
      i ? /* @__PURE__ */ p("ul", { className: "reader-favorites-list", children: o.map((c) => /* @__PURE__ */ N("li", { children: [
        /* @__PURE__ */ N(
          G,
          {
            className: "reader-favorites-jump",
            title: `翻到第 ${c.page} 页`,
            onClick: () => {
              s == null || s(c.page, c.pane), n(!1);
            },
            children: [
              /* @__PURE__ */ p("span", { className: "reader-favorites-text", children: c.text }),
              /* @__PURE__ */ N("span", { className: "reader-favorites-page", children: [
                "p.",
                c.page,
                c.pane === "translated" ? " · 译文" : ""
              ] })
            ]
          }
        ),
        /* @__PURE__ */ p(
          G,
          {
            className: "reader-favorites-remove",
            "aria-label": `删掉第 ${c.page} 页这段收藏`,
            title: "删掉",
            onClick: () => a(c.id),
            children: /* @__PURE__ */ p(vt, { size: 13, "aria-hidden": !0 })
          }
        )
      ] }, c.id)) }) : /* @__PURE__ */ p("p", { children: "还没有收藏。在书页上选一段字，点浮条上的「收藏」（或右键「收藏这段」），就收在这里，随时翻回来。" })
    ] }) : null
  ] });
}
function dy(e) {
  const t = Ue(), n = $r(), { mode: r = "compare", modeControls: o } = e, a = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? an, s = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, l = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, c = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = Dc(a), d = a > us + 1e-3, f = a < Mn - 1e-3, m = Et(r, Rt()), g = m >= Mn ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", [h, y] = x(!1), [v, S] = x(`${i}`);
  $(() => {
    h || S(`${Math.min(Math.max(i, 1), Math.max(l, 1))}`);
  }, [i, l, h]);
  const b = () => {
    if (y(!1), !c || l <= 0)
      return;
    const w = Number(`${v}`.trim());
    c(xn(w, l));
  };
  return /* @__PURE__ */ N("footer", { className: "reader-bottombar", "data-reader-hud": "true", children: [
    /* @__PURE__ */ N("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ p(
        cy,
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
      o ? /* @__PURE__ */ p("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ p("div", { className: "reader-react-hud-group", "aria-label": "页码", children: h ? /* @__PURE__ */ N(
        "form",
        {
          className: "reader-react-hud-page-form",
          onSubmit: (w) => {
            w.preventDefault(), b();
          },
          children: [
            /* @__PURE__ */ p(
              "input",
              {
                className: "reader-react-hud-page-input",
                type: "text",
                inputMode: "numeric",
                pattern: "[0-9]*",
                "aria-label": "跳转到页码",
                value: v,
                autoFocus: !0,
                onChange: (w) => S(w.target.value.replace(/[^\d]/g, "")),
                onBlur: b,
                onKeyDown: (w) => {
                  w.key === "Escape" && (w.preventDefault(), y(!1), S(`${i}`));
                }
              }
            ),
            /* @__PURE__ */ N("span", { className: "reader-react-hud-page-suffix", children: [
              "/ ",
              l || "—"
            ] })
          ]
        }
      ) : /* @__PURE__ */ p(
        "button",
        {
          type: "button",
          className: "reader-react-hud-page reader-react-hud-page-btn",
          "aria-label": l > 0 ? `跳转页码，当前第 ${i} 页，共 ${l} 页` : "页码",
          title: l > 0 ? "点击输入页码跳转" : void 0,
          disabled: !c || l <= 0,
          onClick: () => {
            !c || l <= 0 || (S(`${i}`), y(!0));
          },
          children: l > 0 ? `${Math.min(i, l)} / ${l}` : "—"
        }
      ) }),
      e.searchSlot ? /* @__PURE__ */ p("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      t != null && t.toggleDocDark ? /* @__PURE__ */ p("div", { className: "reader-react-hud-group", "aria-label": "显示", children: /* @__PURE__ */ p(
        G,
        {
          className: "reader-react-hud-btn reader-react-hud-doc-dark",
          "aria-pressed": t.docDark ? "true" : "false",
          "aria-label": t.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
          title: t.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
          onClick: t.toggleDocDark,
          children: /* @__PURE__ */ p(pl, { ..._e, "aria-hidden": !0 })
        }
      ) }) : null,
      /* @__PURE__ */ N("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
        /* @__PURE__ */ p(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "缩小",
            disabled: !d,
            onClick: () => s(Zt(a, -1)),
            children: /* @__PURE__ */ p(qa, { ..._e, "aria-hidden": !0 })
          }
        ),
        /* @__PURE__ */ N(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn reader-react-hud-zoom-label",
            "aria-label": `${u}%，点击${g}`,
            title: g,
            onClick: () => s(m),
            children: [
              u,
              "%"
            ]
          }
        ),
        /* @__PURE__ */ p(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "放大",
            disabled: !f,
            onClick: () => s(Zt(a, 1)),
            children: /* @__PURE__ */ p(Ja, { ..._e, "aria-hidden": !0 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ N("div", { className: "reader-bottombar-end", children: [
      e.toolsSlot,
      /* @__PURE__ */ p("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", children: /* @__PURE__ */ p(Hg, {}) })
    ] })
  ] });
}
function Ea(e) {
  var t, n;
  return ps(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function fy(e) {
  const [t, n] = x(() => ({
    scope: e,
    panel: Ea(Ve(e))
  }));
  $(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Ea(Ve(e))
    });
  }, [e]), $(() => {
    t.scope === e && _n(t.scope, {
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
const br = "download-toast";
function my({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const a = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ N("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ N("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ p("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ p("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ p("div", { className: "download-toast-track", children: /* @__PURE__ */ p("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${a}%` } }) }),
    /* @__PURE__ */ p("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function hy(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: a = NaN,
    tone: s = "progress"
  } = e;
  if (!t) {
    Xn.dismiss(br);
    return;
  }
  Xn.custom(
    () => /* @__PURE__ */ p(my, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: br, duration: 1 / 0 }
  );
}
function py() {
  const e = _((t) => {
    t && (t.setState = hy, t.hide = () => Xn.dismiss(br));
  }, []);
  return /* @__PURE__ */ N(Pe, { children: [
    /* @__PURE__ */ p(qi, { position: "bottom-right" }),
    /* @__PURE__ */ p("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Pa = { itemId: null, origin: null };
function gy() {
  let e = Pa;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? Pa : { itemId: n, origin: r };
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
const Ra = ["ask"];
function yy(e) {
  const t = (n) => {
    const r = Ra.indexOf(n.id);
    return r < 0 ? Ra.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
function vr({
  place: e,
  active: t = null,
  extensions: n = Or
}) {
  const r = e === "side" ? yy(n) : n, [o, a] = x(null), s = Us(), i = (f) => {
    var m;
    return (((m = s.find((g) => g.id === f)) == null ? void 0 : m.contribution.toolbarItems) ?? []).filter((g) => (g.place ?? "side") === e);
  }, l = () => a(null), c = (() => {
    if (!o) return null;
    for (const { id: f } of r)
      for (const m of i(f)) {
        if (`${f}:${m.key}:popup` === o && m.popup) return m.popup(l);
        if (`${f}:${m.key}:dropdown` === o && m.dropdown) return m.dropdown(l);
      }
    return null;
  })(), u = A(null);
  $(() => {
    if (!o) return;
    const f = (g) => {
      var h;
      (h = u.current) != null && h.contains(g.target) || l();
    }, m = (g) => {
      g.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", f, !0), document.addEventListener("keydown", m), () => {
      document.removeEventListener("pointerdown", f, !0), document.removeEventListener("keydown", m);
    };
  }, [o]);
  const d = r.map((f) => {
    const m = i(f.id), g = e === "side" ? zr([f]) : [];
    return !m.length && !g.length ? null : /* @__PURE__ */ N(An, { children: [
      m.map((h) => {
        const y = `${f.id}:${h.key}`, v = h.Icon;
        return /* @__PURE__ */ N("span", { className: "reader-bar-tool-group", "data-has-dropdown": h.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ p(
            G,
            {
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": h.label,
              title: h.title || h.label,
              "aria-pressed": !!h.pressed || o === `${y}:popup`,
              "aria-expanded": h.popup ? o === `${y}:popup` : void 0,
              "data-bar-tool": h.key,
              onClick: () => {
                var S;
                if (h.popup) {
                  a((b) => b === `${y}:popup` ? null : `${y}:popup`);
                  return;
                }
                (S = h.onClick) == null || S.call(h), l();
              },
              children: e === "compare" ? /* @__PURE__ */ p(kn, { ...Ro, "aria-hidden": !0 }) : h.mark ?? /* @__PURE__ */ p(v, { ..._e, "aria-hidden": !0 })
            }
          ),
          h.dropdown ? /* @__PURE__ */ p(
            G,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${h.label}：选项`,
              title: `${h.label}的选项`,
              "aria-expanded": o === `${y}:dropdown`,
              "data-bar-tool-caret": h.key,
              onClick: () => a((S) => S === `${y}:dropdown` ? null : `${y}:dropdown`),
              children: /* @__PURE__ */ p(kn, { ...Ro, "aria-hidden": !0 })
            }
          ) : null
        ] }, y);
      }),
      g.length ? /* @__PURE__ */ p(Xp, { active: t, tabs: g }) : null
    ] }, f.id);
  }).filter(Boolean);
  return d.length ? /* @__PURE__ */ N("div", { className: `reader-bar-tools is-${e}`, ref: u, role: "group", "aria-label": e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    d,
    c ? /* @__PURE__ */ p("div", { className: "reader-bar-tools-popup", children: c }) : null
  ] }) : null;
}
const Ma = { search: "搜索", bookmarks: "书签", issues: "待改" }, by = [];
function vy({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ N("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ N(G, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ p(Xa, { ..._e, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ p("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function wy({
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
  const f = ((M = Ue()) == null ? void 0 : M.regions) ?? by, m = U(() => Ad(f, s), [f, s]), [g, h] = x(-1);
  $(() => h(-1), [s]);
  const y = A(null), v = A(null), S = A(n);
  S.current = n, $(() => {
    if (l) return;
    const E = (D) => {
      var I, P;
      const k = D.target;
      !k || (I = v.current) != null && I.contains(k) || (P = k.closest) != null && P.call(k, ".reader-finder-toggles, [data-finder-toggle]") || S.current();
    }, L = (D) => {
      D.key === "Escape" && S.current();
    };
    return document.addEventListener("pointerdown", E, !0), document.addEventListener("keydown", L), () => {
      document.removeEventListener("pointerdown", E, !0), document.removeEventListener("keydown", L);
    };
  }, [l]);
  const b = A(null);
  $(() => {
    var E;
    e === "search" && ((E = y.current) == null || E.focus());
  }, [e, i]), $(() => {
    var E, L, D;
    e === "search" && g >= 0 && ((D = (L = (E = b.current) == null ? void 0 : E.querySelector('[aria-current="true"]')) == null ? void 0 : L.scrollIntoView) == null || D.call(L, { block: "nearest" }));
  }, [e, g]);
  const w = (E) => {
    const L = m[E];
    L && (h(E), r(L.itemId));
  }, T = ["search", ...c ? ["bookmarks"] : [], ...u ? ["issues"] : []], R = T.includes(e) ? e : "search";
  return /* @__PURE__ */ N("aside", { ref: v, className: "reader-finder", "data-finder-tab": R, "data-pinned": l ? "true" : void 0, "aria-label": `左栏：${Ma[R]}`, children: [
    /* @__PURE__ */ N("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ p("div", { className: "reader-finder-tabs", role: "tablist", children: T.map((E) => /* @__PURE__ */ N(G, { className: "reader-finder-tab", role: "tab", "aria-selected": R === E, onClick: () => t(E), children: [
        Ma[E],
        E === "issues" && d ? /* @__PURE__ */ p("span", { className: "reader-finder-tab-count", children: d }) : null
      ] }, E)) }),
      /* @__PURE__ */ p(G, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ p(vt, { size: 16, strokeWidth: 2.1, "aria-hidden": !0 }) })
    ] }),
    R === "bookmarks" ? c : R === "issues" ? u : null,
    R !== "search" ? null : /* @__PURE__ */ N(Pe, { children: [
      /* @__PURE__ */ N("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ p(
          Tr,
          {
            ref: y,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (E) => a(E.target.value),
            onKeyDown: (E) => {
              E.key === "Enter" ? (E.preventDefault(), w(Nd(g, m.length, E.shiftKey))) : E.key === "Escape" && (E.preventDefault(), l ? E.currentTarget.blur() : n()), E.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ p("p", { className: "reader-finder-count", "aria-live": "polite", children: m.length === 0 ? "没有找到" : `${g >= 0 ? `第 ${g + 1} / ` : ""}${m.length >= 200 ? "200+ 处，只列前 200 处" : `${m.length} 处`}${g < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ p("ol", { ref: b, className: "reader-finder-list", children: m.map((E, L) => /* @__PURE__ */ p("li", { children: /* @__PURE__ */ N(G, { className: "reader-finder-entry is-hit", "aria-current": L === g ? "true" : void 0, onClick: () => w(L), children: [
        /* @__PURE__ */ N("span", { className: "reader-finder-entry-text", children: [
          E.snippet.slice(0, E.at),
          /* @__PURE__ */ p("mark", { children: E.snippet.slice(E.at, E.at + E.length) }),
          E.snippet.slice(E.at + E.length)
        ] }),
        /* @__PURE__ */ p("span", { className: "reader-finder-entry-page", children: E.page })
      ] }) }, E.itemId)) })
    ] })
  ] });
}
function wi(e, t = []) {
  for (const n of e)
    t.push(n), wi(n.children, t);
  return t;
}
const Sy = 24, Ut = 28, xa = 15;
function Si(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function Ty(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: wi(o.children).map((a) => ({ id: a.id, title: a.title, page: a.page, depth: a.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, a = n[n.length - 1];
    r.level > 1 && a ? a.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function ky(e, t) {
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
function Iy(e, t) {
  const n = Si(e) > Sy, r = Math.max(1, Math.ceil(e.length / Ut)), o = [];
  if (e.forEach((i, l) => {
    const c = i.id === t.chapterId;
    if (!(l % r !== 0 && !c) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : c ? "chapter" : "" }), !(n && !c)))
      for (const u of i.children)
        u.depth > 2 && !c || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= Ut) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(Ut / 2)), o.length - Ut);
  return o.slice(s, s + Ut);
}
function Ey(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
const Py = [];
function Aa({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a }) {
  var D, k;
  const s = ((D = Ue()) == null ? void 0 : D.regions) ?? Py, i = ((k = $r()) == null ? void 0 : k.currentPage) ?? 1, l = U(() => Ty(e, Rd(s)), [e, s]), c = U(() => ky(l, i), [l, i]), u = U(() => Iy(l, c), [l, c]), d = Si(l), [f, m] = x(""), g = U(() => Ey(l, f), [l, f]), [h, y] = x(() => /* @__PURE__ */ new Set()), v = A(null), S = A(!1), b = () => {
    c.chapterId && !h.has(c.chapterId) && y((I) => new Set(I).add(c.chapterId)), S.current = !0;
  };
  if ($(() => {
    (r || o) && b();
  }, [r, o]), De(() => {
    var I, P, C;
    S.current && (S.current = !1, (C = (P = (I = v.current) == null ? void 0 : I.querySelector('[aria-current="location"]')) == null ? void 0 : P.scrollIntoView) == null || C.call(P, { block: "center" }));
  }), !l.length) return null;
  const w = (I) => y((P) => {
    const C = new Set(P);
    return C.has(I) ? C.delete(I) : C.add(I), C;
  }), T = (I, P) => {
    y((C) => C.has(P) ? C : new Set(C).add(P)), I.itemId ? n(I.itemId) : I.page !== null && t(I.page);
  }, R = !!f.trim(), M = (I, P) => /* @__PURE__ */ N(
    G,
    {
      className: "reader-toc-entry",
      "data-depth": Math.min(I.depth, 3),
      "aria-current": I.id === c.nodeId ? "location" : void 0,
      disabled: !I.itemId && I.page === null,
      title: I.page === null ? "这条书签没有指到页" : `${I.title}（第 ${I.page} 页）`,
      onClick: () => T(I, P),
      children: [
        /* @__PURE__ */ p("span", { className: "reader-toc-title", children: I.title }),
        I.page !== null ? /* @__PURE__ */ N("span", { className: "reader-toc-page", children: [
          "p.",
          I.page
        ] }) : null
      ]
    }
  ), E = r ? "取消固定" : "固定在左边", L = /* @__PURE__ */ N(Pe, { children: [
    /* @__PURE__ */ N("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ p("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ p(G, { className: "reader-toc-pin", "aria-label": E, title: E, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ p(gl, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ p(Ha, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) })
    ] }),
    d > xa ? /* @__PURE__ */ N("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ p(Xa, { size: 13, "aria-hidden": !0 }),
      /* @__PURE__ */ p(
        Tr,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: f,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (I) => m(I.target.value),
          onKeyDown: (I) => {
            I.stopPropagation(), I.key === "Escape" && (f ? m("") : (I.currentTarget.blur(), r && !o && (a == null || a(!1))));
          }
        }
      ),
      f ? /* @__PURE__ */ p(G, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => m(""), children: /* @__PURE__ */ p(vt, { size: 12, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ p("div", { className: "reader-toc-list", ref: v, children: g.length ? g.map((I) => {
      const P = R || h.has(I.id);
      return /* @__PURE__ */ N("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ N("div", { className: "reader-toc-chapter-row", children: [
          I.children.length ? /* @__PURE__ */ p(
            G,
            {
              className: "reader-toc-caret",
              "aria-expanded": P,
              "aria-label": `${P ? "收起" : "展开"}「${I.title}」`,
              onClick: () => w(I.id),
              children: P ? /* @__PURE__ */ p(kn, { size: 12, "aria-hidden": !0 }) : /* @__PURE__ */ p(Va, { size: 12, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ p("span", { className: "reader-toc-caret-space" }),
          M(I, I.id)
        ] }),
        P ? I.children.map((C) => /* @__PURE__ */ p("div", { children: M(C, I.id) }, C.id)) : null
      ] }, I.id);
    }) : /* @__PURE__ */ p("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ p("nav", { className: "reader-toc-dock", "aria-label": "目录", children: L }) : /* @__PURE__ */ N(
    "nav",
    {
      className: "reader-toc-minimap",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : b,
      onKeyDown: (I) => {
        r && I.key === "Escape" && (a == null || a(!1));
      },
      onFocus: (I) => {
        !r && !I.currentTarget.contains(I.relatedTarget) && b();
      },
      children: [
        /* @__PURE__ */ p("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((I) => /* @__PURE__ */ p("span", { className: "reader-toc-bar", "data-kind": I.kind, "data-state": I.state || void 0, "aria-hidden": !0 }, I.id)) }),
        /* @__PURE__ */ p("div", { className: "reader-toc-card", "data-compact": d <= xa ? "true" : void 0, children: L })
      ]
    }
  );
}
function Ry({ active: e }) {
  return /* @__PURE__ */ N("div", { className: "reader-side-rail", role: "toolbar", "aria-orientation": "vertical", "aria-label": "面板和下载", children: [
    /* @__PURE__ */ p(vr, { place: "side", active: e }),
    /* @__PURE__ */ p("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ p(Jg, {})
  ] });
}
const My = ".textLayer", Na = 8, xy = 34, Ay = 56;
function Ny(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function vn(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = ch(n);
  if (!r) return null;
  const o = Ws(e);
  if (!o) return null;
  const a = r.closest(`[${Re}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(Re)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(Ie)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function Ti(e) {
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
const ki = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function _y(e) {
  const t = vn();
  if (!t) return [];
  const n = [{ key: "copy", label: "复制", hint: ki ? "⌘C" : "Ctrl+C", onSelect: () => {
    Ti(t.text);
  } }];
  if (e) {
    const r = to(At(e), t.text, t.page);
    n.push({
      key: "favorite",
      label: r ? "已收藏（在左下角「收藏」里）" : "收藏这段",
      onSelect: () => {
        bi(e, t);
      }
    });
  }
  return n;
}
function Ly(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Cy(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function $y(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function _a(e, t) {
  const n = Ny(e), r = n == null ? void 0 : n.closest(My), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = Ly(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), l = a.slice(i, Math.min(a.length, s + 61)), c = sh(Cy(l), s - i);
  if (!c) return null;
  const u = $y(l[t === "start" ? c[0] : c[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Dy(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = _a(t.startContainer, "start"), r = _a(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function Oy(e) {
  var i;
  if (!e || e.isCollapsed || !e.rangeCount) return [];
  const t = e.getRangeAt(0), n = t.commonAncestorContainer, r = n.nodeType === 3 ? [n] : (() => {
    const l = [], c = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let u = c.nextNode(); u; u = c.nextNode()) t.intersectsNode(u) && l.push(u);
    return l;
  })(), o = [], a = /* @__PURE__ */ new Map();
  for (const l of r) {
    const c = (i = l.parentElement) == null ? void 0 : i.closest(sr);
    if (!c) continue;
    const u = c.closest(`.${on}`) ?? c;
    let d = a.get(u);
    d || (d = u.getBoundingClientRect(), a.set(u, d));
    const f = document.createRange();
    if (f.selectNodeContents(l), l === t.startContainer && f.setStart(l, t.startOffset), l === t.endContainer && f.setEnd(l, t.endOffset), !!f.toString().trim())
      for (const m of f.getClientRects()) {
        const g = Math.max(m.left, d.left), h = Math.min(m.right, d.right);
        h - g > 0.5 && o.push({ left: g, top: m.top, right: h, bottom: m.bottom });
      }
  }
  const s = n.nodeType === 1 ? n : n.parentElement;
  for (const l of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!t.intersectsNode(l)) continue;
    const c = l.getBoundingClientRect();
    c.width > 0.5 && o.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return ih(o);
}
function zy({ scope: e, menuItemsAt: t }) {
  const n = A(null), r = A(!1), o = A(!1), a = A(0), s = A(t);
  s.current = t;
  const [i, l] = x(null), c = A(null), u = _(() => {
    var R;
    a.current = 0;
    const f = n.current;
    if (!f) return;
    const m = ((R = globalThis.getSelection) == null ? void 0 : R.call(globalThis)) ?? null, g = Oy(m), h = f.getBoundingClientRect();
    for (; f.children.length > g.length; ) f.lastElementChild.remove();
    if (g.forEach((M, E) => {
      const L = f.children[E] ?? f.appendChild(document.createElement("div"));
      L.className = "reader-selection-band", L.style.left = `${M.left - h.left}px`, L.style.top = `${M.top - h.top}px`, L.style.width = `${M.right - M.left}px`, L.style.height = `${M.bottom - M.top}px`;
    }), !r.current) return;
    const y = vn(m);
    if (!y || !g.length) {
      r.current = !1, l(null);
      return;
    }
    const v = g[0], S = g[g.length - 1], b = (Math.min(...g.map((M) => M.left)) + Math.max(...g.map((M) => M.right))) / 2 - h.left, w = v.top - h.top - Na - xy, T = w >= Ay ? w : S.bottom - h.top + Na;
    l((M) => {
      var k;
      const E = M && M.text === y.text ? M.actions : s.current({
        target: y.layer,
        clientX: (v.left + v.right) / 2,
        clientY: (v.top + v.bottom) / 2,
        page: y.page
      }).filter((I) => I.inSelectionBar), L = ((k = c.current) == null ? void 0 : k.offsetWidth) || 220, D = Math.min(Math.max(b, L / 2 + 8), h.width - L / 2 - 8);
      return M && M.text === y.text && Math.abs(M.left - D) < 0.5 && Math.abs(M.top - T) < 0.5 ? M : { left: D, top: T, text: y.text, page: y.page, pane: y.pane, actions: E };
    });
  }, []), d = _(() => {
    a.current || (a.current = requestAnimationFrame(u));
  }, [u]);
  return $(() => {
    const f = n.current, m = f == null ? void 0 : f.parentElement, g = f == null ? void 0 : f.closest(`.${ss}`);
    if (!f || !m) return;
    const h = () => {
      g && delete g.dataset.selectPane;
    }, y = (w) => {
      var M, E, L;
      const T = w.target;
      if (T && ((M = c.current) != null && M.contains(T))) return;
      r.current = !1, l(null);
      const R = (L = (E = T == null ? void 0 : T.closest) == null ? void 0 : E.call(T, `[${Re}][${Ie}]`)) == null ? void 0 : L.getAttribute(Ie);
      o.current = !!R && w.button === 0, g && R && w.button === 0 && (g.dataset.selectPane = R);
    }, v = (w) => {
      var M;
      h();
      const T = o.current;
      if (o.current = !1, w.button !== 0 || !T) return;
      const R = ((M = globalThis.getSelection) == null ? void 0 : M.call(globalThis)) ?? null;
      vn(R) && (Dy(R), r.current = !0, d());
    }, S = (w) => {
      const T = vn();
      !T || !w.clipboardData || (w.clipboardData.setData("text/plain", T.text), w.preventDefault());
    }, b = (w) => {
      w.key === "Escape" && r.current && (r.current = !1, l(null));
    };
    return m.addEventListener("pointerdown", y, !0), window.addEventListener("pointerup", v), window.addEventListener("pointercancel", h), document.addEventListener("selectionchange", d), document.addEventListener("copy", S), document.addEventListener("keydown", b), m.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      h(), a.current && cancelAnimationFrame(a.current), m.removeEventListener("pointerdown", y, !0), window.removeEventListener("pointerup", v), window.removeEventListener("pointercancel", h), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", S), document.removeEventListener("keydown", b), m.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ N(Pe, { children: [
    /* @__PURE__ */ p("div", { className: "reader-selection-paint", ref: n, "aria-hidden": "true" }),
    i ? /* @__PURE__ */ p(
      Fy,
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
function Fy({ bar: e, scope: t, onDone: n, ref: r }) {
  const { favorites: o, add: a } = vi(t), s = !!t && !!to(o, e.text, e.page), [i, l] = x(!1);
  return $(() => {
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
          G,
          {
            className: "reader-selection-action",
            title: ki ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              Ti(e.text).then((c) => l(c));
            },
            children: [
              i ? /* @__PURE__ */ p(Sr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ p(Ba, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ p("span", { children: i ? "已复制" : "复制" })
            ]
          }
        ),
        t ? /* @__PURE__ */ N(
          G,
          {
            className: "reader-selection-action",
            "aria-pressed": s,
            title: s ? "已收藏，在左下角「收藏」（星）里" : "收藏这段，在左下角「收藏」（星）里翻回来",
            onClick: () => {
              s || a({ text: e.text, page: e.page, pane: e.pane });
            },
            children: [
              /* @__PURE__ */ p(Ga, { size: 14, strokeWidth: 1.75, fill: s ? "currentColor" : "none", "aria-hidden": !0 }),
              /* @__PURE__ */ p("span", { children: s ? "已收藏" : "收藏" })
            ]
          }
        ) : null,
        e.actions.map((c) => /* @__PURE__ */ N(
          G,
          {
            className: "reader-selection-action",
            title: c.hint ? `${c.label}（${c.hint}）` : c.label,
            onClick: () => {
              n(), c.onSelect();
            },
            children: [
              /* @__PURE__ */ p(Ka, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ p("span", { children: c.inSelectionBar })
            ]
          },
          c.key
        ))
      ]
    }
  );
}
function By(e) {
  const [t, n] = x([]);
  return $(() => {
    n((s) => s.length ? [] : s);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = et().loadIssues;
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
function Hy(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const jy = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, Uy = ["failed", "content", "layout"];
function Wy(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Ky(e, t, n) {
  const r = By(e), [o, a] = x(-1);
  $(() => a(-1), [r]);
  const s = _((l) => {
    const c = r[l];
    !c || !n || (a(l), n(c.readerItemId));
  }, [r, n]), i = A({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, $(() => {
    const l = (c) => {
      if (c.key.toLowerCase() !== "n" || c.metaKey || c.ctrlKey || c.altKey || Wy(c.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: m } = i.current, g = Hy(u, d, f, c.shiftKey);
      g < 0 || (c.preventDefault(), m(g));
    };
    return document.addEventListener("keydown", l), () => document.removeEventListener("keydown", l);
  }, []), { issues: r, last: o, goTo: s };
}
function Vy(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function qy(e) {
  var r;
  if (e.shiftKey || Vy(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${ls}`))) return null;
  const n = Number((r = t.closest(`[${Re}]`)) == null ? void 0 : r.getAttribute(Re)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function Jy({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = A(null);
  if ($(() => {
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
    n.length ? /* @__PURE__ */ p("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((l) => /* @__PURE__ */ N(
      G,
      {
        className: "reader-ink-menu-action",
        role: "menuitem",
        title: l.hint,
        onClick: () => {
          l.onSelect(), t();
        },
        children: [
          l.label,
          l.hint ? /* @__PURE__ */ p("kbd", { children: l.hint }) : null
        ]
      },
      l.key
    )) }) : null,
    r.map((l) => /* @__PURE__ */ p(An, { children: l.render({ page: e.page, close: t }) }, l.id))
  ] });
}
function Gy({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ p("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ N("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ p("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ p(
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
const Ii = "retainpdf:reader:doc-theme:v1", La = "data-reader-doc";
function Ei() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Xy(e = Ei()) {
  try {
    return (e == null ? void 0 : e.getItem(Ii)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function Yy(e, t = Ei()) {
  try {
    t == null || t.setItem(Ii, e);
  } catch {
  }
}
function Ca(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(La, "dark") : t.removeAttribute(La));
}
function Zy() {
  const [e, t] = x(() => Xy());
  $(() => {
    Ca(e);
  }, [e]), $(() => () => Ca("light"), []);
  const n = _(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return Yy(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function Qy({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = pi(e, t);
  return a.length ? /* @__PURE__ */ p("ol", { className: "reader-finder-list reader-bookmark-list", children: a.map((i) => /* @__PURE__ */ N("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ N(
      G,
      {
        className: "reader-finder-entry reader-bookmark-jump",
        "aria-current": i.page === n ? "location" : void 0,
        onClick: () => o(r > 0 ? Math.min(i.page, r) : i.page),
        children: [
          /* @__PURE__ */ p("span", { className: "reader-finder-entry-text", children: i.label || `第 ${i.page} 页` }),
          /* @__PURE__ */ p("span", { className: "reader-finder-entry-page", children: i.page })
        ]
      }
    ),
    /* @__PURE__ */ p(G, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => s(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ p("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function eb({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ N("div", { className: "reader-issues", children: [
    /* @__PURE__ */ p("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    Uy.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ N("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ N("h4", { children: [
          jy[o],
          /* @__PURE__ */ p("span", { children: a.length })
        ] }),
        /* @__PURE__ */ p("ol", { children: a.map(({ issue: s, index: i }) => /* @__PURE__ */ p("li", { children: /* @__PURE__ */ N(G, { className: "reader-issues-item", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ p("span", { className: "reader-issues-title", children: s.title }),
          /* @__PURE__ */ N("span", { className: "reader-issues-page", children: [
            "第 ",
            s.page,
            " 页"
          ] }),
          s.detail ? /* @__PURE__ */ p("span", { className: "reader-issues-detail", children: s.detail }) : null
        ] }) }, `${s.kind}:${s.readerItemId}`)) })
      ] }, o) : null;
    })
  ] });
}
function tb({ state: e, bookmarkScope: t, issues: n }) {
  const { finder: r, setFinder: o, findQuery: a, setFindQuery: s, findTerm: i, findFocus: l, jumpFromFinder: c, jumpToPageFromFinder: u, pinned: d } = e, f = Ue(), m = $r(), g = (m == null ? void 0 : m.currentPage) ?? 1, h = n.issues.length;
  return /* @__PURE__ */ p(Pe, { children: r ? /* @__PURE__ */ p(
    wy,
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
      bookmarkPane: t ? /* @__PURE__ */ p(
        Qy,
        {
          scope: t,
          regions: f == null ? void 0 : f.regions,
          currentPage: g,
          numPages: (m == null ? void 0 : m.numPages) ?? 0,
          onJumpPage: u
        }
      ) : void 0,
      issuesPane: h ? /* @__PURE__ */ p(eb, { nav: n }) : void 0,
      issueCount: h
    }
  ) : null });
}
function nb({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ p(Pe, { children: n ? /* @__PURE__ */ p(
    Op,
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
function rb(e) {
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
const ob = 720;
function ab(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= ob;
}
function sb(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function ib(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = x(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = rb({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), l = Hu({
    hasOverlayContent: s,
    connection: e.liveTranslation.connection,
    showSource: i.showSource,
    liveTranslationVisible: o,
    assistantOpen: t
  }), c = i.sourceViewOnly, u = i.visibleMode;
  $(() => {
    a(!1);
  }, [e.viewStateKey]), $(() => {
    e.session.jobTerminal && a(!1);
  }, [e.session.jobTerminal]);
  const d = A(null);
  return $(() => {
    d.current !== e.viewStateKey && Wu({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: c,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, c]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: l, sourceViewOnly: c, visiblePdfMode: u };
}
function lb(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = ju(e.liveTranslation), i = _(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [l, c] = x(null);
  $(() => {
    a === "compare" && e.session.jobTerminal && c(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = l !== e.viewStateKey && Ku({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: a
  }), d = U(() => r.sourcePaneToggle ? /* @__PURE__ */ p(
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
function cb() {
  const [e] = x(Bm), t = Xm(e), n = Km(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function ub(e, t, n) {
  const r = A(e);
  $(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function db(e, t, {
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
  panelHost: m = null
}) {
  const { session: g, panes: h } = e, y = A(e.currentPage);
  y.current = e.currentPage;
  const v = _(() => y.current, []), S = U(() => ({
    documentId: g.documentId || "",
    jobId: g.jobId,
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: g.regions,
    metadata: g.readerMetadata,
    bookmarks: r,
    pageCount: h.hudNumPages || 0,
    resetKey: e.viewStateKey,
    hoveredItemId: () => o.get().itemId,
    goToPage: e.goToPage,
    sourceOnly: e.sourceOnly,
    activePanel: a,
    closePanel: s,
    panelHost: m,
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
    h.hudNumPages,
    e.viewStateKey,
    o,
    e.goToPage,
    e.sourceOnly,
    a,
    s,
    i,
    l,
    c,
    e.shell.shellEl,
    e.panes.primaryPane,
    u,
    d,
    m,
    f
  ]), { contributionStore: b, contributions: w, reserveRight: T } = t, R = U(() => Hm(w), [w]), M = U(() => Vm(w), [w]), E = U(() => Wm(w), [w]), L = U(() => jm(w), [w]), D = Um(w);
  return { readerApi: S, contributionStore: b, contributions: w, pageLayers: R, compareVersion: M, textMarks: E, menuSections: L, pointerTakenId: D, reserveRight: T };
}
function fb() {
  try {
    return et().translationEdit ?? null;
  } catch {
    return null;
  }
}
const mb = "这本书正在处理（翻译或排版），处理完才能改。", hb = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function pb({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = fb(), s = `${e || ""}`.trim(), i = !!(a && s && r), l = Cd(s), c = !t || Yt(t), u = Bd(n), [d, f] = x(""), [m, g] = x(null), [h, y] = x(() => /* @__PURE__ */ new Map()), [v, S] = x(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [b, w] = x(() => /* @__PURE__ */ new Map()), [T, R] = x({ phase: "idle" }), M = A({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  $(() => {
    g(null), M.drafts.clear(), M.generation.current = null, w(/* @__PURE__ */ new Map()), R({ phase: "idle" });
  }, [s]), $(() => {
    if (f(""), !i || l || !a) return;
    let F = !1;
    return a.resolveOwnerJobId(s).then((W) => {
      F || f(`${W || s}`.trim() || s);
    }).catch(() => {
      F || f(s);
    }), () => {
      F = !0;
    };
  }, [i, l, a, s]), $(() => {
    if (y(/* @__PURE__ */ new Map()), !a || !d || !u || !c) return;
    let F = !1;
    return a.fetchRevisions(d).then((W) => {
      F || y(Hd(W, u));
    }).catch(() => {
    }), () => {
      F = !0;
    };
  }, [a, d, u, c]);
  const E = T.phase === "running" && T.seenActive;
  $(() => {
    if (T.phase === "running") {
      if (!c) {
        E || R({ phase: "running", seenActive: !0 });
        return;
      }
      E && R(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [T.phase, E, c, t]);
  const L = U(() => {
    const F = new Map(h);
    if (v.renderedAt === u)
      for (const [W, j] of v.edits) F.set(W, j);
    return F;
  }, [h, v, u]), D = _((F) => {
    const W = `${F || ""}`.trim();
    W && g({ itemId: W, page: $d(W) });
  }, []), k = _(() => g(null), []), I = _((F, W) => {
    S((j) => {
      const te = new Map(j.renderedAt === u ? j.edits : []);
      return te.set(F, W), { renderedAt: u, edits: te };
    }), w((j) => new Map(j).set(F, (j.get(F) || 0) + 1));
  }, [u]), P = _(async () => {
    if (!(!a || !s || T.phase === "submitting" || T.phase === "running")) {
      R({ phase: "submitting" });
      try {
        await a.rerender(s), R({ phase: "running", seenActive: !1 }), await o();
      } catch (F) {
        R({ phase: "failed", message: (F == null ? void 0 : F.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, T.phase, o]), C = l ? hb : !c || T.phase === "running" || T.phase === "submitting" ? mb : "";
  return U(() => ({
    available: i,
    blockedReason: C,
    port: a,
    ownerJobId: d,
    target: m,
    select: D,
    close: k,
    memory: M,
    pendingEdits: L,
    savedCounts: b,
    markSaved: I,
    rerender: T,
    startRerender: P
  }), [i, C, a, d, m, D, k, M, L, b, I, T, P]);
}
function gb(e, t) {
  $(() => {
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
function yb(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = pb({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, l = r.regions, c = a.memory.drafts, u = _((f, m) => {
    Rs(l, f) && (t === "source" && i("compare"), m != null && m.trim() && c.set(f, m), s(f));
  }, [l, s, t, i, c]);
  gb(a.available ? u : null, n);
  const d = U(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [m, g] of a.savedCounts) f.set(m, (f.get(m) || 0) + g);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const bb = "reader-finder-input";
function vb(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function wb(e, t = typeof window > "u" ? null : window) {
  $(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!vb(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(bb) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const Pi = "retainpdf.reader.sidebar.v1", Sb = ["search", "bookmarks", "issues"], Tb = 900;
function kb() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Pi)) || "{}");
    return { tab: Sb.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function Ib(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Pi, JSON.stringify(e));
  } catch {
  }
}
function Eb() {
  const e = `(min-width: ${Tb}px)`, [t, n] = x(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
  return $(() => {
    var a;
    if (typeof window > "u" || !window.matchMedia) return;
    const r = window.matchMedia(e), o = () => n(r.matches);
    return o(), (a = r.addEventListener) == null || a.call(r, "change", o), () => {
      var s;
      return (s = r.removeEventListener) == null ? void 0 : s.call(r, "change", o);
    };
  }, [e]), t;
}
function Pb(e) {
  const [t] = x(kb), [n, r] = x(null), [o, a] = x(t.tab), i = Eb(), l = _((T) => {
    r(T), T && a(T);
  }, []);
  $(() => {
    Ib({ tab: n || o });
  }, [n, o]);
  const c = _(() => r((T) => T ? null : o), [o]), u = _((T) => {
    r((R) => R === T ? null : T), a(T);
  }, []), [d, f] = x(""), [m, g] = x("");
  $(() => {
    const T = d.replace(/\s+/gu, " ").trim(), R = window.setTimeout(() => g(T), T ? 150 : 0);
    return () => window.clearTimeout(R);
  }, [d]);
  const [h, y] = x(0), v = _(() => {
    l("search"), y((T) => T + 1);
  }, [l]);
  wb(v);
  const S = _(() => {
    i || r(null);
  }, [i]), b = _((T) => {
    e.jumpToAnchor({ block_id: T }), S();
  }, [e.jumpToAnchor, S]), w = _((T) => {
    e.goToPage(T), S();
  }, [e.goToPage, S]);
  return {
    finder: n,
    setFinder: l,
    toggleFinder: u,
    toggleSidebar: c,
    pinned: i,
    findQuery: d,
    setFindQuery: f,
    findTerm: m,
    findFocus: h,
    jumpFromFinder: b,
    jumpToPageFromFinder: w
  };
}
function Rb(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : fs(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function Mb(e, t) {
  return t === null || e !== t;
}
function xb(e, t) {
  const { boot: n } = e, r = A(null), o = A(null);
  $(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = Ve(e.viewStateKey), s = Rb({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: Rt()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      Mb(e.mode, o.current) && (o.current = null, _n(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const Ab = [];
function Nb(e) {
  const { sessionFiles: t } = e, [n, r] = x({}), o = A({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = _((y, v) => {
    r((S) => ({ ...S, [v]: { url: o.current[v], nodes: y } }));
  }, []), s = U(() => {
    const y = n.source;
    if (y && y.url === t.sourceUrl && y.nodes.length) return y.nodes;
    const v = n.translated;
    return v && v.url === t.translatedUrl && v.nodes.length ? v.nodes : Ab;
  }, [n, t.sourceUrl, t.translatedUrl]), i = A({}), [l, c] = x(0), u = _((y, v) => {
    i.current[v] = { url: o.current[v], pdf: y }, c((S) => S + 1);
  }, []), [d, f] = x(null), m = _((y) => f(y), []), g = _(() => f(null), []);
  $(() => f(null), [e.viewStateKey]);
  const h = U(() => {
    const y = (v, S) => {
      const b = i.current[v];
      return b && b.url === S ? b.pdf : null;
    };
    return { source: y("source", t.sourceUrl), translated: y("translated", t.translatedUrl) };
  }, [l, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: m, closeZoom: g, zoomDocuments: h };
}
function _b() {
  const e = ed(), { boot: t, panes: n, session: r } = e, o = fy(e.viewStateKey), a = o.panel, s = o.setPanel, i = a !== null, l = cb(), { reserveRight: c } = l, u = i || c > 0, d = Pb(e), { finder: f, findTerm: m } = d, g = !!f && d.pinned, [h, y] = x(!1), v = h && d.pinned, S = _(() => {
    s(null);
  }, []);
  ub(c, a, S);
  const { liveTranslationVisible: b, setLiveTranslationVisible: w, paneComposition: T, liveToggles: R, sourceViewOnly: M, visiblePdfMode: E } = ib(
    e,
    i,
    ab(e.shell.shellWidth, u || g || v)
  );
  xb(e, M);
  const L = a || (e.mode === "compare" ? "compare" : "reading"), { docDark: D, toggleDocDark: k } = Zy();
  id({
    toggleDocDark: k,
    mode: E,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    currentPage: e.currentPage,
    numPages: n.hudNumPages,
    goToPage: e.goToPage,
    enabled: e.showHud
  });
  const { latestLivePage: I, jumpToLatestLivePage: P, offerCompletion: C, setCompletionDismissedKey: F, sourcePaneAction: W } = lb(e, {
    liveTranslationVisible: b,
    setLiveTranslationVisible: w,
    liveToggles: R,
    sourceViewOnly: M,
    visiblePdfMode: E
  }), j = _((q) => {
    const be = sb(q, e.liveTranslationAvailable);
    be !== null && w(be), e.setModeKeepingPage(q);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), te = _((q) => {
    s(q);
  }, []), [ie] = x(gy), ne = _((q) => e.jumpToAnchor({ block_id: q }), [e.jumpToAnchor]), ue = Ky(e.sourceOnly ? "" : r.jobId, e.currentPage, ne), [re, Se] = x(null), pe = _((q, be) => e.jumpToAnchor({ block_id: q }, be), [e.jumpToAnchor]), { bookmarks: de, onPdfOutline: we, onPdfDocument: Le, zoomItem: z, setZoomItem: K, zoomBlock: Z, closeZoom: le, zoomDocuments: ce } = Nb(e), { blockEdit: Q, editBlock: fe, revisedBlocks: Me } = yb(e, E, ie), [ge, ae] = x(null), he = _(() => ae(null), []), Ee = Wh({ documentId: r.documentId, jobId: r.jobId }), [B, oe] = x(!1), O = B ? null : r.translatedLayout, V = e.sessionFiles.translatedUrl, se = A(null), me = _(() => {
    var q;
    if (!V) return Promise.resolve(null);
    if (((q = se.current) == null ? void 0 : q.url) !== V) {
      const be = ts(V).catch((ln) => (console.warn("[reader] 译文 PDF 没读到：", ln), se.current = null, null));
      se.current = { url: V, promise: be };
    }
    return se.current.promise;
  }, [V]), xe = U(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: B,
      setUsePdf: oe,
      layout: O,
      loadPdf: me
    }),
    [r.translatedLayout, B, O, me]
  ), {
    readerApi: Ae,
    contributionStore: Ne,
    contributions: Oe,
    pageLayers: He,
    compareVersion: tt,
    textMarks: ct,
    menuSections: ut,
    pointerTakenId: qe
  } = db(e, l, {
    translationVersions: Ee,
    bookmarks: de,
    regionHover: ie,
    assistantPanel: a,
    closeAssistant: S,
    visiblePdfMode: E,
    changeWorkspace: j,
    jumpToBlockIn: pe,
    zoomDocuments: ce,
    editBlock: Q.available && !Q.blockedReason ? fe : null,
    translatedPane: xe,
    panelHost: re
  }), H = !!qe, [J, X] = x([]), ee = U(() => ({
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
    revisedBlocks: Me,
    onPdfOutline: we,
    onPdfDocument: Le,
    zoomBlock: Z,
    textMarks: ct,
    pageLayers: He,
    editBlock: Q.available ? fe : void 0,
    blockEdit: Q,
    editShowsSource: E !== "compare",
    findTerm: f === "search" ? m : "",
    compareVersion: tt,
    translatedLayout: O,
    pointerTaken: H,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: M,
    download: e.download,
    goToPage: e.goToPage,
    assistant: { select: te, close: S },
    docDark: D,
    toggleDocDark: k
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
    Me,
    we,
    Le,
    Z,
    ct,
    He,
    Q,
    fe,
    E,
    f,
    m,
    tt,
    O,
    H,
    e.sourceOnly,
    M,
    e.download,
    e.goToPage,
    te,
    S,
    D,
    k
  ]), ye = U(() => ({
    currentPage: e.currentPage,
    numPages: n.hudNumPages
  }), [e.currentPage, n.hudNumPages]), Y = [
    ss,
    `is-workspace-${L}`,
    i ? "is-assistant-open" : "",
    f ? "is-finder-open" : "",
    g ? "is-sidebar-pinned" : "",
    v ? "is-toc-docked" : "",
    T.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ p(Jm, { api: Ae, store: Ne, children: /* @__PURE__ */ p(Yf, { value: ee, hud: ye, children: /* @__PURE__ */ N(
    "div",
    {
      className: Y,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": L,
      "data-pointer-taken": qe || void 0,
      onContextMenu: (q) => {
        const be = qy(q);
        if (!be) return;
        const ln = [
          ..._y(e.viewStateKey),
          ...Wo(Oe, { target: q.target, clientX: q.clientX, clientY: q.clientY, page: be.page })
        ];
        !ln.length && !ut.length || (q.preventDefault(), X(ln), ae(be));
      },
      children: [
        /* @__PURE__ */ N("div", { className: "reader-workspace", children: [
          v ? /* @__PURE__ */ p(Aa, { bookmarks: de, onJumpPage: e.goToPage, onJumpBlock: ne, pinned: !0, docked: !0, onPinChange: y }) : null,
          /* @__PURE__ */ p(tb, { state: d, bookmarkScope: e.viewStateKey, issues: ue }),
          /* @__PURE__ */ N("div", { className: "reader-stage", children: [
            /* @__PURE__ */ p(
              Fm,
              {
                mode: E,
                documentReady: !!r.jobId,
                sourceViewOnly: M,
                onModeChange: j,
                compareExtra: /* @__PURE__ */ p(vr, { place: "compare" }),
                liveTranslation: R.topBarPill ? {
                  visible: b,
                  state: e.liveTranslation,
                  onToggle: () => w((q) => !q),
                  latestPage: b ? I : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: P
                } : null,
                completion: C ? {
                  onOpenCompare: () => {
                    F(e.viewStateKey), j("compare");
                  }
                } : null,
                start: /* @__PURE__ */ p(hd, { onBeforeClose: r.prepareClose })
              }
            ),
            v ? null : /* @__PURE__ */ p(Aa, { bookmarks: de, onJumpPage: e.goToPage, onJumpBlock: ne, pinned: h, onPinChange: y }),
            /* @__PURE__ */ p(Ry, { active: a }),
            /* @__PURE__ */ p(zy, { scope: e.viewStateKey, menuItemsAt: (q) => Wo(Oe, q) }),
            /* @__PURE__ */ p(xm, { paneComposition: T, markdownSplit: i, assistantSplit: u, liveTranslation: e.liveTranslation, sourcePaneAction: W }),
            /* @__PURE__ */ p(Fg, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ p(
              dy,
              {
                mode: E,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ p(vy, { open: f, onToggle: d.toggleSidebar, issueCount: ue.issues.length }),
                leftSlot: /* @__PURE__ */ p(Gy, { edit: Q }),
                toolsSlot: /* @__PURE__ */ p(vr, { place: "bottom" })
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
                /* @__PURE__ */ p(Yp, { active: a }),
                /* @__PURE__ */ p("div", { className: "reader-dock-body", ref: Se })
              ]
            }
          )
        ] }),
        i ? /* @__PURE__ */ p(Og, {}) : null,
        /* @__PURE__ */ p(
          nb,
          {
            session: r,
            zoomDocuments: ce,
            translatedLayout: O,
            zoomItem: z,
            setZoomItem: K,
            closeZoom: le,
            visiblePdfMode: E
          }
        ),
        /* @__PURE__ */ p(Jy, { menu: ge, onClose: he, actions: J, sections: ut }),
        /* @__PURE__ */ p(Zm, { extensions: Or }),
        /* @__PURE__ */ p(py, {})
      ]
    }
  ) }) });
}
function tv() {
  return /* @__PURE__ */ p(_b, {});
}
export {
  tv as R,
  _b as a,
  Zb as b,
  Qb as c,
  Sh as d,
  kh as e,
  co as f,
  Yb as g,
  Gb as h,
  Xb as r,
  ev as s,
  Ue as u
};
//# sourceMappingURL=ReaderApp-BizGSqa8.js.map

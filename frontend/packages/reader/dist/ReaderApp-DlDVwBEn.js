var Mi = Object.defineProperty;
var no = (e) => {
  throw TypeError(e);
};
var xi = (e, t, n) => t in e ? Mi(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var ro = (e, t, n) => xi(e, typeof t != "symbol" ? t + "" : t, n), oo = (e, t, n) => t.has(e) || no("Cannot " + n);
var Dt = (e, t, n) => (oo(e, t, "read from private field"), n ? n.call(e) : t.get(e)), ao = (e, t, n) => t.has(e) ? no("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), so = (e, t, n, r) => (oo(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as N, jsx as p, Fragment as Re } from "react/jsx-runtime";
import { useState as x, useEffect as D, useMemo as W, useCallback as _, useRef as A, useLayoutEffect as Fe, memo as nn, createContext as rn, useContext as mt, Fragment as An, forwardRef as Ai, useImperativeHandle as wr, useSyncExternalStore as Nn, Component as Ni, Suspense as $a, lazy as Da, useId as Oa } from "react";
import { pdfjs as wn, Page as _i, Document as Li } from "react-pdf";
import { getReaderAdapters as We, requireAdapter as Ct } from "./adapters.js";
import { resolveReaderDownloadName as Ci, resolveReaderDownloadUrls as $i, READER_PROGRESS_COPY as Ye, trimString as Sn, READER_DOWNLOAD_ACTIONS as Di, disabledReason as Oi } from "./runtime/state.js";
import { r as zi, b as Fi } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as Gn, isFinishedJobStatus as Yt } from "@retainpdf/domain/job";
import { n as za, d as Bi, f as Dn, k as io, b as Hi, c as ji, j as He, p as ut, g as Ui, l as ht, i as Wi } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as Ki } from "@retainpdf/api/documents";
import { isReaderTransportError as Vi, createReaderTransportError as qi } from "./contracts.js";
import { toast as Xn, Toaster as Ji } from "sonner";
import { ChevronLeft as Fa, PenLine as Tn, ZoomIn as Gi, Check as Sr, X as vt, Copy as Ba, ChevronUp as Xi, ChevronDown as kn, History as Yi, LoaderCircle as Zi, Pin as Ha, LogOut as Qi, FileText as ja, Columns2 as Ua, Languages as Wa, Radio as el, ArrowDownToLine as tl, CheckCircle2 as nl, FileImage as rl, MessageCircle as Ka, Scan as ol, GitCompareArrows as al, CodeXml as sl, Highlighter as il, Eraser as ll, Undo2 as cl, Trash2 as ul, BookText as dl, ChevronRight as Va, Minus as qa, Plus as Ja, ArrowLeft as fl, CircleHelp as ml, Download as hl, Bookmark as pl, Star as Ga, Contrast as gl, Search as Xa, PinOff as yl } from "lucide-react";
import { Button as Z, Textarea as bl, IconButton as ft, Input as Tr } from "@retainpdf/ui";
import { e as vl, m as wl, a as Sl, c as Tl } from "./markdown-math-B8jhIfTG.js";
import { createPortal as kl } from "react-dom";
const Il = (...e) => {
  var t, n;
  return ((n = (t = We()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, El = "", Pl = Object.freeze({
  progress: "retainpdf-reader-progress"
}), kr = (e) => {
  var t, n;
  return ((n = (t = We()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, Zb = (...e) => {
  var n;
  return (((n = We()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, Qb = () => {
  var e, t;
  return ((t = (e = We()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, Ze = () => Ct("defaultReaderDataPort"), lo = () => Ct("defaultReaderPageConfigPort"), co = {
  get apiPrefix() {
    return Ze().apiPrefix;
  },
  fetchProtected: (...e) => Ze().fetchProtected(...e),
  loadMarkdownPayload: (e) => Ze().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => Ze().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => Ze().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => Ze().loadJobPayload(e),
  loadReaderPayload: (e, t) => Ze().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => Ze().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return Ze().liveTranslation;
  }
}, Ya = {
  messageTargetOrigin: () => lo().messageTargetOrigin(),
  readerJobId: () => lo().readerJobId()
}, Rl = () => {
  var e;
  return ((e = We()) == null ? void 0 : e.liveTranslation) ?? null;
}, Nt = () => {
  var t;
  const e = We();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, rt = () => {
  const e = We();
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
}, Ml = (...e) => {
  var t, n;
  return ((n = (t = We()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, xl = () => {
  var e, t;
  return ((t = (e = We()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, Al = (...e) => {
  var t, n;
  return ((n = (t = We()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, Nl = (...e) => {
  var t, n;
  return ((n = (t = We()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Ci(...e);
}, _l = (...e) => {
  var t, n;
  return ((n = (t = We()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? $i(...e);
}, Ll = (...e) => Ct("downloadProtectedResource")(...e), Cl = (...e) => Ct("failDownloadToast")(...e), ev = (e, t) => Ct("resolveMarkdownAssetUrl")(e, t), uo = "/api/v1", Za = 2 * 1024 * 1024;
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
const $l = 48 * 1024 * 1024;
function Dl(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Ol = 2, Ue = /* @__PURE__ */ new Map();
function Yn(e, t) {
  Ue.delete(e), Ue.set(e, t);
}
function mo(e) {
  if (Ue.size < Ol) return;
  const t = Ue.keys().next().value;
  t && Ue.delete(t);
}
async function zl(e) {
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
  if (Ue.has(r)) {
    const b = Ue.get(r);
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
    const w = await zl(s);
    throw w && (b.reason = w), b;
  }
  const i = Fl(r, s, t);
  if (i) {
    o.abort();
    const b = { ranged: i };
    return mo(), Ue.set(r, b), b;
  }
  (y = (h = n.signal) == null ? void 0 : h.addEventListener) == null || y.call(h, "abort", a, { once: !0 });
  let l;
  try {
    l = await s.arrayBuffer();
  } finally {
    (S = (v = n.signal) == null ? void 0 : v.removeEventListener) == null || S.call(v, "abort", a);
  }
  const c = { data: new Uint8Array(l) };
  return Ue.has(r) ? Yn(r, c) : (mo(), Ue.set(r, c)), c;
}
function Fl(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < $l ? null : {
    url: e,
    length: o,
    async fetchRange(i, l) {
      const c = await n(e, { headers: { Range: `bytes=${i}-${l - 1}` } });
      if (c.status !== 206) throw new Error(`读取 PDF 片段失败 (${c.status})`);
      return new Uint8Array(await c.arrayBuffer());
    }
  };
}
const Bl = { file: null, loading: !1, error: "" }, Hl = { file: null, loading: !0, error: "" };
function jl(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = x(null);
  if (D(() => {
    if (t || !n) return;
    const s = Ue.get(n);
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
  if (!n) return Bl;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = Ue.get(n);
  return a ? { file: a, loading: !1, error: "" } : Hl;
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
function Ul() {
  const e = () => {
    var r;
    return zi(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = x(e);
  return D(() => {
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
function Wl() {
  const e = Ul(), t = W(() => Al(Ya), [e]), n = W(() => xl(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Kl(e) {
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
  }), v = h.jobId === g ? h.documentId : "", S = t || v, b = !!t && !g, [w, T] = x(null), E = (w == null ? void 0 : w.sessionIdentity) === r && w.documentId === S ? w : null, M = b || !!E, P = _(($) => {
    const I = `${$.documentId || ""}`.trim();
    if (!I || a.current && a.current !== I) return;
    if (!a.current && s.current)
      y({
        jobId: s.current,
        documentId: I
      });
    else if (!a.current)
      return;
    const k = `${$.revision || ""}`.trim() || `${Date.now()}`;
    T({
      documentId: I,
      revision: k,
      sessionIdentity: o.current
    }), i();
  }, []);
  D(() => {
    T(($) => $ && $.sessionIdentity !== r ? null : $);
  }, [r]);
  const L = _(($) => {
    switch ($.type) {
      case "resolved-document-job":
        c({ documentId: $.documentId, jobId: $.jobId });
        break;
      case "cleared-resolved-document-job":
        c({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: $.documentId, jobId: $.jobId });
        break;
      case "resolved-job-document":
        y((I) => I.jobId === $.jobId && I.documentId === $.documentId ? I : { jobId: $.jobId, documentId: $.documentId });
        break;
      case "committed-source":
        T({
          documentId: $.documentId,
          revision: $.revision,
          sessionIdentity: $.sessionIdentity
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
    activeCommittedDocumentSource: E,
    sourceViewOnly: M,
    refreshCommittedDocument: P,
    applyIdentityEvent: L
  };
}
function ho(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Vl(e) {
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
function ql(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function Jl(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !ql(a, t))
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
        type: Pl.progress,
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
function Gl(e) {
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
  }, []), E = A(""), M = A(""), P = _(async () => {
    const L = o.current;
    if (!L || E.current === L) return;
    const $ = rt().loadJobPayload;
    if (typeof $ != "function") return;
    const I = a.current.value;
    E.current = L;
    try {
      const k = await $(L);
      if (s.current || a.current.value !== I || o.current !== L || !k || typeof k != "object")
        return;
      const R = ho(k);
      l(k), f(r.current), !Yt(R) && M.current === L && (M.current = ""), R === "succeeded" && M.current !== L && (M.current = L, g((C) => C + 1));
    } catch {
    } finally {
      E.current === L && (E.current = "");
    }
  }, []);
  return D(() => {
    M.current = "";
  }, [n]), D(() => {
    if (!t || S || !h) return;
    const L = window.setInterval(() => {
      document.visibilityState !== "hidden" && P();
    }, 1e3);
    return () => window.clearInterval(L);
  }, [S, P, h, t]), {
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
    refreshJobStatus: P,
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
function Xl(e, t) {
  e(t), Qn(t);
}
function Yl(e) {
  const [t, n] = x(e ? "source" : "compare"), r = _((a) => {
    e && a !== "source" || (n(a), Qn(a));
  }, [e]), o = _((a) => {
    Xl(n, a);
  }, []);
  return D(() => (e && document.documentElement.classList.add("reader-source-only"), Qn(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function go(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function Zl(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: go(n.active_job_id),
    activeVersionId: go(n.active_version_id)
  };
}
function Ql(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function ec(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function tc(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const nc = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function rc(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = nc.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function oc(e) {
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
async function ac(e) {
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
function sc(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function ic({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Ki,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(sc(o.href, t, a)), !0);
}
const Ie = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Er = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Ie(t[0]), Ie(t[1]), Ie(t[2])];
};
function Ot([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function ns(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Ie(t.index));
  if (n < 0 || !(Ie(t.width) > 0) || !(Ie(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const l = i, c = Array.isArray(l.rect) ? l.rect.map(Ie) : [];
    return c.length === 4 && c[2] > c[0] && c[3] > c[1] ? [{ block: `${l.block || ""}`, rect: c, fill: Er(l.fill) }] : [];
  }), o = yo(t.blocks), a = On(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const l = i, c = `${l.id || ""}`;
    return c ? [{ id: c, cover: On([l.cover])[0] ?? null, rules: On(l.rules), blocks: yo(l.blocks) }] : [];
  });
  return { index: n, width: Ie(t.width), height: Ie(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function On(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Ie) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Er(n.fill) }] : [];
  });
}
function yo(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = Ie(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((a) => {
      const s = a, i = (Array.isArray(s.items) ? s.items : []).flatMap((l) => {
        const c = l;
        return typeof c.tex == "string" ? [{
          x: Ie(c.x),
          tex: c.tex,
          display: !!c.display,
          w: Ie(c.w),
          h: Ie(c.h),
          d: Ie(c.d),
          ...typeof c.svg == "string" && c.svg ? { svg: c.svg } : {}
        }] : typeof c.t == "string" && c.t ? [{
          x: Ie(c.x),
          t: c.t,
          ...c.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof c.font == "string" && c.font ? { font: c.font } : {}
        }] : [];
      });
      return { text: `${s.text || ""}`, x: Ie(s.x), baseline: Ie(s.baseline), width: Ie(s.width), justified: !!s.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Er(n.color), lines: o }];
  });
}
function lc(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = ns(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function cc(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Ie(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return lc(a, o);
}
const uc = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), dc = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function fc(e) {
  const t = `${e || ""}`.trim();
  return uc.has(t) ? t : "not_kept";
}
const bo = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, mc = (e) => `RPR ${e}`;
async function tr(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = bo(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: fc(a.reason), generate: i, source: null };
  const l = /* @__PURE__ */ new Map();
  for (const v of Array.isArray(a.pages) ? a.pages : []) {
    const S = v, b = Math.floor(Ie(S.index));
    b >= 0 && l.set(b + 1, `${S.url || `${r}/pages/${b}`}`);
  }
  const c = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((v) => {
    const S = v;
    return S.family && S.url ? [{ key: `${S.key || ""}` || void 0, family: mc(`${S.family}`), weight: Ie(S.weight) || 400, url: `${S.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((v) => `${v}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((v) => Math.floor(Ie(v))) : [], m = d != null && d.url ? {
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
function hc(e, t = fetch) {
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
async function pc(e, t) {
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
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await pc(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function gc() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const yc = 5e3, bc = 360;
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
function vc(e, t) {
  const [n, r] = x({ status: "idle" }), [o, a] = x(0), s = A(gc()).current, i = A(as()).current;
  D(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const g = await cc(s);
        d = g ? hc(g) : null;
      } else {
        const g = await tr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!g.source) {
          if (u) {
            const h = dc.has(g.reason || "");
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
  return D(() => {
    if (n.status !== "generating" || !i) return;
    let u = 0;
    const d = setInterval(() => {
      if (u += 1, u > bc) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      tr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((m) => m + 1));
      }).catch(() => {
      });
    }, yc);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: c };
}
const wc = 3e3, Sc = ["erase", "tables"];
function Tc(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function kc(e) {
  return !!(e && e.fonts.length && Sc.every((t) => e.features.has(t)));
}
async function Ic(e, { signal: t, waitMs: n = wc } = {}) {
  const r = as();
  if (!e || !r || Tc()) return null;
  const o = (async () => {
    const l = (await tr(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !kc(l) || t != null && t.aborted ? null : await os(l.fonts, (u) => l.loadFont(u)) ? { source: l, fontFamily: rs(l.fonts) } : null;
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
function Ec(e) {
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
  } = e, [S, b] = x(""), [w, T] = x(""), [E, M] = x(null), [P, L] = x(null), [$, I] = x(null), [k, R] = x(!1), [C, z] = x(""), [j, U] = x([]), [re, se] = x(!1), [oe, he] = x(() => ({
    source: null,
    translated: null
  })), [le, Se] = x(
    cn
  ), [fe, de] = x({
    loading: !0,
    percent: 4,
    text: Ye.boot,
    stage: "progress",
    failed: !1
  });
  return D(() => {
    const me = new AbortController(), xe = h.current.value, ue = oc({
      sessionEpochRef: h,
      closingRef: y,
      abort: me,
      sessionEpoch: xe
    });
    v.current = me;
    const O = rt();
    if (y.current)
      return me.abort(), () => {
        v.current === me && (v.current = null);
      };
    let V = !1;
    function K(G, ge) {
      ue.markFailed(), se(!0), de({
        loading: !1,
        percent: 100,
        text: G,
        stage: "failed",
        failed: !0
      }), Zn({ percent: 100, text: ge, stage: "failed" });
    }
    function pe() {
      R(!0), V || se(!0), de({
        loading: !1,
        percent: 100,
        text: Ye.ready,
        stage: "ready",
        failed: !1
      }), Zn({ percent: 100, text: Ye.ready, stage: "ready" });
    }
    function ie() {
      return c != null && c.documentId ? po(
        c.documentId,
        c.revision
      ) : Il() ? El : O.resolveResourceUrl(Gn(r));
    }
    async function X() {
      var ae;
      let G = { activeJobId: "", activeVersionId: "" };
      try {
        const ce = await ((ae = O.fetchDocument) == null ? void 0 : ae.call(O, r));
        ce && (G = Zl(ce));
      } catch {
      }
      const ge = Ql({
        link: G,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!c
      });
      if (ge.kind === "follow-active-job") {
        if (ue.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: ge.jobId
        }), ge.activeVersionId ? (c || u({
          type: "committed-source",
          documentId: r,
          revision: ge.activeVersionId,
          sessionIdentity: l
        }), m("source")) : m("compare");
        return;
      }
      if (ge.kind === "open-committed-source") {
        if (ue.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: ge.revision,
          sessionIdentity: l
        }), m("source");
        return;
      }
      const Te = ie();
      if (ue.isInactive()) return;
      b(Te), T(""), z(""), f(l);
      const H = await er({
        url: Te,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: ue,
        setBoot: de
      });
      if (!ue.isInactive()) {
        if (!H) {
          K("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        M(H), pe();
      }
    }
    async function ke() {
      var Q;
      const G = !c, ge = !!(G && O.loadSessionSnapshot && O.loadReaderOptionalArtifacts), Te = ge ? O.loadReaderOptionalArtifacts(t) : null, H = await ((Q = O.loadSessionSnapshot) == null ? void 0 : Q.call(O, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: c,
        includeOptionalArtifacts: G && !ge
      })), ae = H ? {
        jobPayload: H.sourcePayload,
        manifestPayload: H.manifestPayload,
        readerMetadata: H.readerMetadata,
        regionsPayload: H.regions,
        readerErrors: H.readerErrors
      } : await O.loadReaderPayload(t, {
        includeOptionalArtifacts: G
      });
      if (ue.isInactive()) return;
      let ce = null;
      if (n && !r)
        if (H && H.linkedDocument !== void 0)
          ce = H.linkedDocument;
        else {
          try {
            ce = await O.fetchDocumentByJobId(uo, t);
          } catch {
          }
          if (ue.isInactive()) return;
        }
      const _e = Vl(ae.jobPayload) || `${(ce == null ? void 0 : ce.document_id) || ""}`.trim();
      _e && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: _e
      });
      const Le = ec({
        payloadDocumentId: _e,
        linkedActiveJobId: `${(ce == null ? void 0 : ce.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(ce == null ? void 0 : ce.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!c
      });
      if (Le.kind === "restore-committed-source") {
        if (ue.isInactive()) return;
        u({
          type: "committed-source",
          documentId: Le.documentId,
          revision: Le.revision,
          sessionIdentity: l
        }), m("source");
        return;
      }
      const Ae = O.resolveReaderSourcePdf(ae.manifestPayload), Ke = O.resolveReaderTranslatedPdfUrl(ae.jobPayload, ae.manifestPayload), je = typeof Ae == "string" ? Ae : O.resolveReaderArtifactUrl(Ae), F = r || _e, q = c != null && c.documentId ? po(
        c.documentId,
        c.revision
      ) : je || (F ? O.resolveResourceUrl(Gn(F)) : ""), te = c ? "" : Ke || "";
      b(q || ""), T(te), z(Jl(ae.jobPayload, t)), d({
        jobPayload: ae.jobPayload || null,
        manifestPayload: ae.manifestPayload || null,
        sessionIdentity: l
      });
      let we = null;
      const Ce = () => (we = te ? Ic(t, { signal: ue.signal }) : Promise.resolve(null), ac({
        sourceFinal: q || "",
        translatedFinal: we.then((ne) => ne ? "" : te),
        fence: ue,
        setBoot: de
      })), Oe = !!(q || te), Be = Te && Oe ? Ce() : null;
      Be == null || Be.catch(() => {
      });
      const B = (ne) => {
        ue.isInactive() || (U(c ? [] : za(ne.regionsPayload)), he(c ? { source: null, translated: null } : Bi(ne.readerMetadata)), Se(c ? cn : ne.readerErrors ?? cn), se(!0));
      };
      if (Te ? (V = !0, Te.then(B)) : B(ae), !Oe) {
        K(Ye.failed, Ye.failed);
        return;
      }
      const Y = await (Be ?? Ce());
      if (Y.status !== "inactive") {
        if (Y.status === "incomplete") {
          K("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        M(Y.sourceBytes), L(Y.translatedBytes), I(await we ?? null), pe();
      }
    }
    async function Ne() {
      R(!1), M(null), L(null), I(null), U([]), se(!1), he({ source: null, translated: null }), Se(cn), In(de, 8, Ye.metadata, "metadata");
      try {
        if (s) {
          await X();
          return;
        }
        if (!t) {
          K(Ye.failed, Ye.failed);
          return;
        }
        await ke();
      } catch (G) {
        if (ue.isClosedOrStale() || (G == null ? void 0 : G.name) === "AbortError") return;
        ue.markFailed();
        const ge = Number(G == null ? void 0 : G.status), Te = `${(G == null ? void 0 : G.reason) || ""}`, H = rc({ status: ge, reason: Te, sessionJobId: t });
        if (H && (await ic({
          apiPrefix: uo,
          documentId: H,
          expiredJobId: t
        }) || ue.isClosedOrStale()))
          return;
        if (tc({
          status: ge,
          reason: Te,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), m("source");
          return;
        }
        const ae = G instanceof Error ? G.message : Ye.failed;
        K(ae, ae);
      }
    }
    return Ne(), () => {
      me.abort(), v.current === me && (v.current = null);
    };
  }, [t, r, o, a, s, i, c, g, n, l, u, d, f, m]), {
    sourceUrl: S,
    translatedUrl: w,
    sourceFile: E,
    translatedFile: P,
    translatedLayout: $,
    assetsReady: k,
    title: C,
    regions: j,
    regionsSettled: re,
    readerMetadata: oe,
    readerErrors: le,
    boot: fe
  };
}
function Pc() {
  const e = A(!1), t = A(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = Wl(), s = A({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = A(a), l = A(""), c = A(""), u = A(() => {
  }), d = _(() => u.current(), []), f = Kl({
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
  } = f, { mode: v, setMode: S, switchSessionMode: b } = Yl(y);
  u.current = () => {
    b("source");
  }, i.current = a, l.current = g, c.current = m;
  const w = Gl({
    sessionJobId: m,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: c,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: T,
    scopedManifestPayload: E,
    jobStatus: M,
    jobTerminal: P,
    jobRefreshRevision: L,
    refreshJobArtifacts: $,
    refreshJobStatus: I
  } = w, k = Ec({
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
  }), R = _(() => {
    var z;
    e.current = !0, (z = t.current) == null || z.abort();
  }, []), C = W(
    () => ({
      fetchProtected: rt().fetchProtected,
      jobId: m,
      jobPayload: T,
      manifestPayload: E,
      sourceUrl: k.sourceUrl,
      translatedUrl: k.translatedUrl,
      sourceOnly: y
    }),
    [m, T, E, k.sourceUrl, k.translatedUrl, y]
  );
  return {
    jobId: m,
    jobStatus: M,
    workflow: `${(T == null ? void 0 : T.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: P,
    documentId: g,
    sessionIdentity: a,
    sourceOnly: h,
    mode: v,
    setMode: S,
    sourceUrl: k.sourceUrl,
    translatedUrl: k.translatedUrl,
    sourceFile: k.sourceFile,
    translatedFile: k.translatedFile,
    translatedLayout: k.translatedLayout,
    assetsReady: k.assetsReady,
    boot: k.boot,
    title: k.title,
    regions: k.regions,
    regionsSettled: k.regionsSettled,
    readerMetadata: k.readerMetadata,
    readerErrors: k.readerErrors,
    download: C,
    refreshJobArtifacts: $,
    refreshJobStatus: I,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: R
  };
}
const Rc = 160, Mc = 8, xc = 0;
function Ac() {
  const e = A(null), [t, n] = x(null), [r, o] = x(xc), a = _((s) => {
    e.current = s, n(s);
  }, []);
  return D(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (c) => {
      !Number.isFinite(c) || c < Rc || o((u) => Math.abs(u - c) < Mc ? u : c);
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
function Nc(e) {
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
function _c(e, t) {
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
  })), [m, g] = x(() => ({ identity: c, tick: 0 })), h = d.identity === c ? d.pages : zn, y = m.identity === c ? m.tick : 0, v = Nc({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!l || !!e.translatedHtml
  }), { primaryPane: S } = v, b = _((I, k) => {
    u.current === c && f((R) => {
      const C = R.identity === c ? R.pages : zn;
      return C[k] === I && R.identity === c ? R : {
        identity: c,
        pages: { ...C, [k]: I }
      };
    });
  }, [c]), w = A(null), T = _(() => {
    w.current && clearTimeout(w.current);
    const I = c;
    w.current = setTimeout(() => {
      w.current = null, u.current === I && g((k) => ({
        identity: I,
        tick: k.identity === I ? k.tick + 1 : 1
      }));
    }, 60);
  }, [c]);
  D(() => (w.current && (clearTimeout(w.current), w.current = null), f((I) => I.identity === c && I.pages.source === 0 && I.pages.translated === 0 ? I : { identity: c, pages: { source: 0, translated: 0 } }), g((I) => I.identity === c && I.tick === 0 ? I : { identity: c, tick: 0 }), () => {
    w.current && (clearTimeout(w.current), w.current = null);
  }), [c]);
  const E = W(
    () => Math.max(h.source, h.translated),
    [h]
  ), M = S === "translated" ? h.translated : h.source || h.translated, P = t == null ? void 0 : t.userZoom, L = t == null ? void 0 : t.shellWidth, $ = `${c}-${y}-${P}-${n}-${h.source}-${h.translated}-${L}`;
  return {
    ...v,
    numPagesByPane: h,
    hudNumPages: E,
    primaryNumPages: M,
    metricsTick: y,
    onNumPages: b,
    onMetrics: T,
    rowSyncRevision: $
  };
}
const Me = "data-reader-page", Pe = "data-reader-pane", Pr = "data-natural-height", ss = "reader-react-root", is = "reader-react-grid", ls = "reader-react-scroll-shell", on = "reader-react-pdf-pane", cs = "reader-react-pdf-page", En = "reader-react-pdf-page-placeholder", Rr = "reader-react-pdf-page-slot";
function Pn(e, t) {
  const n = e != null ? `[${Me}="${e}"]` : `[${Me}]`;
  return t ? `${n}[${Pe}="${t}"]` : n;
}
function Mr() {
  return `.${Rr}[${Me}]`;
}
function Rn(e) {
  return Number(e.getAttribute(Me));
}
const us = 0.25, Mn = 1, Lc = 0.05, an = 0.5, Cc = 16, $c = 8, ds = Cc + $c, Dc = 720;
function Rt() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function fs(e) {
  return Number.isFinite(e) && e < Dc;
}
function Et(e, t = Number.POSITIVE_INFINITY) {
  return fs(t) && (e === "source" || e === "translated") ? Mn : an;
}
function tt(e) {
  return Number.isFinite(e) ? Math.min(Mn, Math.max(us, e)) : an;
}
function Zt(e, t) {
  const n = tt(Number(e) + t * Lc);
  return Math.round(n * 100) / 100;
}
function Oc(e) {
  return Math.round(tt(e) * 100);
}
function ms(e) {
  const n = (Number(e) || 0) - ds;
  return Math.max(160, Math.floor(n));
}
function zc(e, t = an) {
  const n = tt(t);
  return ms((Number(e) || 0) * n);
}
function Fc(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${Pe}]`)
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
const Bc = 8;
function Hc(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Bc ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const hs = 200, jc = [
  "markdown"
], Uc = jc;
function ps(e) {
  return Uc.includes(e);
}
const Wc = "retainpdf:reader:view:v1:", wo = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), Kc = /* @__PURE__ */ new Set([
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
function Vc({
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
  return t ? `${Wc}${t}` : "";
}
function qc(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function Jc(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!wo.has(t) || !wo.has(n) || t === n))
    return { left: t, right: n };
}
function Gc(e) {
  return e === null ? null : ps(e) ? e : void 0;
}
function Xc(e) {
  return Kc.has(e) ? e : void 0;
}
function bs(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = qc(t.anchor), r = Number(t.zoom), o = Xc(t.mode), a = Jc(t.splitLayout), s = Gc(t.assistantPanel);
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
function Xe(e, t = gs()) {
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
  const o = Xe(e, n), a = bs({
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
function Yc(e, t, n = "") {
  var f;
  const [r, o] = x(() => {
    var m;
    return ((m = Xe(n)) == null ? void 0 : m.zoom) ?? Et(e, Rt());
  }), a = A(r), s = A(n);
  a.current = r;
  const i = A(1), l = A(((f = Xe(n)) == null ? void 0 : f.zoom) !== void 0);
  D(() => {
    var h;
    if (s.current === n) return;
    s.current = n;
    const m = (h = Xe(n)) == null ? void 0 : h.zoom;
    l.current = m !== void 0;
    const g = m ?? Et(e, Rt());
    i.current = 1, a.current = g, o(g);
  }, [e, n]), D(() => {
    if (l.current) return;
    const m = Et(e, Rt()), g = a.current;
    Math.abs(m - g) < 5e-4 || (i.current = 1, a.current = m, o(m));
  }, [e]);
  const c = _((m, g) => {
    const h = tt(m), y = a.current;
    Math.abs(h - y) < 5e-4 || (i.current = (g == null ? void 0 : g.keepScroll) === !1 ? 1 : h / (y || 1), a.current = h, l.current = !0, _n(s.current, { zoom: h }), o(h));
  }, []), u = _((m) => {
    c(Zt(a.current, m));
  }, [c]), d = _((m) => {
    c(Et(m));
  }, [c]);
  return Fe(() => {
    const m = i.current;
    Math.abs(m - 1) < 1e-3 || (i.current = 1, Fc(t == null ? void 0 : t.current, m));
  }, [r, t]), { userZoom: r, onZoomChange: c, stepZoom: u, resetZoom: d };
}
const Zc = 160, Qc = 3e-3, So = 50, eu = 16, tu = 800;
function nu(e, t = 0) {
  const n = t === 1 ? eu : t === 2 ? tu : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-So, Math.min(So, r));
  return Math.exp(-o * Qc);
}
function ru(e, t, n = 0) {
  return tt(e * nu(t, n));
}
function ou(e) {
  return Math.round(tt(e) * 100) / 100;
}
function au(e, t, n) {
  const r = tt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return tt(t) / r;
  const a = (o + ds) / r;
  return ms(a * tt(t)) / o;
}
function su(e) {
  return Array.from(e.querySelectorAll(Mr()));
}
function iu(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function lu(e, t, n) {
  let r = null;
  for (const s of su(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const l = iu(i, t, n);
    if ((!r || l < r.distance) && (r = { el: s, rect: i, distance: l }), l === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: a } = r;
  return {
    page: o.getAttribute(Me) || "",
    pane: o.getAttribute(Pe) || "",
    fracX: (t - a.left) / a.width,
    fracY: (n - a.top) / a.height,
    clientX: t,
    clientY: n,
    pageWidth: a.width
  };
}
function cu(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function vs(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${Mr()}[${Me}="${t.page}"][${Pe}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (cu(n, e).scrollLeft += a);
}
function uu(e, t, n, r) {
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
const du = 600, fu = 1e3;
function mu(e, t) {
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
  const l = r.setTimeout(() => c(), fu);
  function c() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(l);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return c;
}
function hu(e, t, n) {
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
      const d = ou(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        zt(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, zt(f.grid));
      }, du), s.current = f, o.current(d, { keepScroll: !1 });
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
          anchor: lu(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = ru(d.target, u.deltaY, u.deltaMode);
      const f = au(d.start, d.target, ((g = d.anchor) == null ? void 0 : g.pageWidth) ?? 0);
      d.grid = uu(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(l, Zc);
    };
    return e.addEventListener("wheel", c, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", c);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), zt((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Fe(() => {
    var c;
    const l = s.current;
    l && (s.current = null, l.fallback && clearTimeout(l.fallback), zt(l.grid), !(!e || !l.anchor) && (vs(e, l.anchor), (c = i.current) == null || c.call(i), i.current = mu(e, l.anchor)));
  }, [t, e]);
}
function pu(e) {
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
function gu(e, t, n = "smooth", r) {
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
function yu(e, t, n) {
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
function Ve(e) {
  return {
    page: Math.max(1, Math.floor(Number(e.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(e.fraction) || 0))
  };
}
function bu(e, t, n = !0, r = "", o) {
  const [a, s] = x(1);
  return D(() => {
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
const vu = `canvas, .react-pdf__Page, .${cs}, .${En}`, To = /* @__PURE__ */ new WeakMap();
function wu(e) {
  const t = Number(e.getAttribute(Pr));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = To.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(vu), To.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function Su(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function Tu(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(Mr()).forEach((r) => {
    const o = Rn(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = wu(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function ku(e, t, n = "", r) {
  const [o, a] = x(() => /* @__PURE__ */ new Map()), s = A(o), i = A(r);
  return i.current = r, Fe(() => {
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
      const w = Tu(b);
      Su(s.current, w) || (s.current = w, a(w)), u && !d && (d = !0, (T = i.current) == null || T.call(i));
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
const Iu = [0, 48, 140, 320, 560], Eu = 700, Pu = [80, 200, 400], Ru = 500, Mu = 50, xu = /* @__PURE__ */ new Set([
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
]), Au = 180, ko = [0, 48, 140, 320, 700, 1200];
function Nu(e, t) {
  var k;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = A(
    ((k = Xe(a)) == null ? void 0 : k.anchor) || { page: 1, fraction: 0 }
  ), l = A(null), c = A(!1), u = A(r), d = A(null), f = A(null), m = A(null), g = A(null), h = A(a), y = A(""), v = A(n);
  v.current = n;
  const S = _(() => {
    var R;
    (R = d.current) == null || R.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), b = _(() => {
    !c.current && l.current == null || (S(), m.current != null && (clearTimeout(m.current), m.current = null), l.current = null, c.current = !1);
  }, [S]), w = _((R = !1) => {
    g.current != null && (clearTimeout(g.current), g.current = null);
    const C = () => {
      g.current = null, _n(h.current, {
        anchor: Ve(i.current)
      });
    };
    R ? C() : g.current = setTimeout(C, Au);
  }, []), T = _((R) => {
    i.current = Ve(R), l.current = null, m.current != null && clearTimeout(m.current), m.current = setTimeout(() => {
      m.current = null, c.current = !1;
    }, Mu);
  }, []);
  D(() => {
    if (!o)
      return;
    let R = !1, C = null, z = null, j = null;
    const U = () => {
      if (R) return;
      const re = e.current;
      if (!re) {
        j = setTimeout(U, 50);
        return;
      }
      C = re, z = () => {
        if (c.current)
          return;
        const se = Jt(C, v.current);
        se && (i.current = se, w());
      }, C.addEventListener("scroll", z, { passive: !0 }), c.current || z();
    };
    return U(), () => {
      R = !0, j != null && clearTimeout(j), C && z && C.removeEventListener("scroll", z);
    };
  }, [o, r, n, e, w]), D(() => {
    if (!o) return;
    const R = e.current;
    if (!R) return;
    const C = (z) => {
      z.metaKey || z.ctrlKey || z.altKey || xu.has(z.key) && b();
    };
    return R.addEventListener("wheel", b, { passive: !0 }), R.addEventListener("touchmove", b, { passive: !0 }), window.addEventListener("keydown", C), () => {
      R.removeEventListener("wheel", b), R.removeEventListener("touchmove", b), window.removeEventListener("keydown", C);
    };
  }, [o, e, b]), Fe(() => {
    var C;
    if (h.current === a) return;
    w(!0), S(), m.current != null && (clearTimeout(m.current), m.current = null), h.current = a, y.current = "";
    const R = (C = Xe(a)) == null ? void 0 : C.anchor;
    i.current = R ? Ve(R) : { page: 1, fraction: 0 }, l.current = null, c.current = !!a, u.current = r;
  }, [a, r, w, S]), D(() => {
    var C;
    if (!o || !s || !a || y.current === a) return;
    y.current = a;
    const R = Ve(
      ((C = Xe(a)) == null ? void 0 : C.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = R, l.current = R, c.current = !0, S(), d.current = rr(
      () => e.current,
      R,
      {
        behavior: "auto",
        pane: v.current,
        delaysMs: ko,
        onDone: () => T(R)
      }
    ), f.current = setTimeout(() => {
      f.current = null, T(R);
    }, Math.max(...ko) + 160), () => S();
  }, [o, s, a, e, T, S]), D(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      c.current = !1, l.current = null, S();
      return;
    }
    const R = l.current ? Ve(l.current) : Ve(i.current);
    return c.current = !0, l.current = R, i.current = R, S(), d.current = rr(
      () => e.current,
      R,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Iu,
        onDone: () => T(R)
      }
    ), f.current = setTimeout(() => {
      f.current = null, T(R);
    }, Eu), () => {
      S();
    };
  }, [r, o, n, e, T, S]), D(() => () => {
    S(), m.current != null && (clearTimeout(m.current), m.current = null), w(!0);
  }, [S, w]);
  const E = _(() => {
    const R = Jt(
      e.current,
      v.current
    );
    return Ve(R || i.current);
  }, [e]), M = _(() => {
    c.current = !0;
    const R = Jt(
      e.current,
      v.current
    ), C = Ve(R ?? i.current);
    return i.current = C, l.current = C, w(), C;
  }, [e, w]), P = _((R, C, z) => {
    const j = z || v.current, U = xn(R, C || 1), re = { page: U, fraction: 0 };
    i.current = re, c.current = !0, l.current = re, w(), S(), gu(e.current, U, "smooth", j), d.current = yu(
      () => e.current,
      U,
      {
        behavior: "auto",
        pane: j,
        delaysMs: Pu,
        onDone: () => T(re)
      }
    ), f.current = setTimeout(() => {
      f.current = null, T(re);
    }, Ru);
  }, [e, T, S, w]), L = _(() => Ve(i.current), []), $ = _(() => c.current, []), I = _(() => {
    if (!c.current || !l.current)
      return;
    const R = Ve(l.current);
    _t(
      e.current,
      R,
      "auto",
      v.current
    );
  }, [e]);
  return {
    lockFromShell: E,
    beginModeSwitch: M,
    goToPage: P,
    getAnchor: L,
    isRestoring: $,
    repinIfRestoring: I
  };
}
function _u(e, t) {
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
const Lu = [0, 80, 200, 400, 800], Cu = 120, $u = 400;
function Du(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: l, documentId: c, regionsSettled: u = !0 } = e, d = A(a);
  d.current = a;
  const f = A(s);
  f.current = s;
  const m = A(i);
  m.current = i;
  const g = A(n);
  g.current = n, D(() => {
    var w, T;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const h = Ml(), y = _u(h, f.current);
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
    for (const E of Lu)
      b = Math.max(b, E), S.push(
        setTimeout(() => {
          d.current(y);
        }, E)
      );
    return S.push(
      setTimeout(() => {
        var E;
        (E = g.current) == null || E.call(g);
      }, b + Cu)
    ), () => {
      for (const E of S) clearTimeout(E);
    };
  }, [r, o, l, c, t, u]);
}
function Ou(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function zu(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = $u,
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
    const m = setTimeout(() => {
      var v;
      const g = ((v = globalThis.location) == null ? void 0 : v.search) || "", h = Fi(g, o, u.current);
      if (f.current = o, h === null) return;
      const y = `${new URLSearchParams(h).get("block_id") || ""}`.trim();
      t.current = Ts(
        { blockId: y },
        o,
        { jobId: i, documentId: l }
      ), (d.current || Ou)(h);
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
function Fu(e) {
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
  Du(a, t, o), zu(e, t, n);
}
const Ft = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Bu(e) {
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
function Hu(e, t, n) {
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
function ju(e) {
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
function Uu(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function Wu(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Ku(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function Vu(e) {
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
  return Vi(e) ? `${e.code || ""}`.trim() : "";
}
function un(e, t) {
  const n = Ar(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function qu(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const l = await o.fetchPage(e, t.page_idx, { signal: r });
      if (ks(n.pagesByPage.get(t.page_idx), t, l) !== "retry")
        return l;
      a = qi(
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
function Ju({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = x(Ft), s = A(o), i = A("");
  s.current = o;
  const l = `${e || ""}`.trim(), c = `${t || ""}`.trim().toLowerCase(), u = Yt(c) ? c : "";
  return D(() => {
    if (!n || !l) {
      i.current = "", s.current = Ft, a(Ft);
      return;
    }
    const d = r === void 0 ? Rl() : r, f = i.current === l;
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
            layoutByPage: Bu(w),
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
                T = await qu(
                  l,
                  w,
                  s.current,
                  m.signal,
                  d
                );
              } catch (E) {
                if ((E == null ? void 0 : E.name) === "AbortError" || m.signal.aborted) throw E;
                y((M) => ({
                  ...M,
                  lastSeq: Math.max(M.lastSeq, w.seq),
                  error: un(E, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              y((E) => {
                const M = Hu(E, w, T);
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
function Gu(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), l = Number(s.count) || 0;
    i && l > 0 && o.set(i, l);
  }
  return o;
}
function Xu(e, t = !0) {
  const [n, r] = x(() => /* @__PURE__ */ new Map());
  return D(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = rt().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(Gu(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const Yu = 4500;
function Zu(e) {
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
const Qu = /* @__PURE__ */ new Set(["book", "translate"]);
function Is(e) {
  return !!(e.jobId && e.sourceUrl && Qu.has(e.workflow));
}
function ed(e) {
  return !!(Is(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function td() {
  const e = Pc(), t = Is({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = ed({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = A({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !Yt(o) && (r.current.running = !0);
  const a = Ju({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: l, bindShell: c } = Ac(), u = Xu(e.jobId, !e.sourceOnly), d = Vc({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: m, onZoomChange: g } = Yc(e.mode, s, d);
  hu(i, m, g);
  const h = _c(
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
  } = Nu(s, {
    primaryPane: h.primaryPane,
    mode: e.mode,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: h.primaryNumPages > 0
  });
  D(() => {
    S();
  }, [l, S]);
  const b = ku(
    s,
    h.compareMode,
    h.rowSyncRevision,
    S
  ), w = bu(
    s,
    h.primaryNumPages,
    !e.boot.loading,
    `${e.mode}-${m}-${h.metricsTick}`,
    h.primaryPane
  ), T = _((U, re) => {
    var oe, he;
    const se = Math.max(
      Number(h.hudNumPages) || 0,
      Number(h.primaryNumPages) || 0,
      Number((oe = h.numPagesByPane) == null ? void 0 : oe.source) || 0,
      Number((he = h.numPagesByPane) == null ? void 0 : he.translated) || 0
    );
    v(U, se, re);
  }, [v, h.hudNumPages, h.primaryNumPages, h.numPagesByPane]), [E, M] = x(null), P = A(null), L = _((U) => {
    P.current && clearTimeout(P.current), M(U), U && (P.current = setTimeout(() => M(null), Yu));
  }, []);
  D(() => () => {
    P.current && clearTimeout(P.current);
  }, []);
  const $ = _((U) => {
    const re = Dn(e.regions, U);
    return re ? io(re, h.primaryPane).page : null;
  }, [e.regions, h.primaryPane]), I = _((U, re) => {
    const se = re || h.primaryPane, oe = typeof U == "object" && U ? `${U.block_id || ""}`.trim() : "", he = typeof U == "object" && U ? `${U.image_url || ""}`.trim() : "", le = typeof U == "object" && U ? U.page_idx != null ? Number(U.page_idx) + 1 : U.page != null ? Number(U.page) : null : typeof U == "number" ? U + 1 : null, Se = Hi(e.regions, he, le) || Dn(e.regions, oe) || (typeof U == "object" ? ji(e.regions, U) : null);
    let fe = Se ? io(Se, se).page : null;
    fe == null && (fe = Zu(U)), !(fe == null || fe < 1) && (L(Se), T(fe, se));
  }, [L, T, h.primaryPane, e.regions]);
  Fu({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: h.hudNumPages || 0,
    currentPage: w,
    goToPage: T,
    resolveBlockPage: $,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (U) => {
      L(Dn(e.regions, U.blockId));
    }
  });
  const { setModeKeepingPage: k } = pu({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: y
  });
  D(() => {
    L(null);
  }, [f, L]);
  const R = !e.boot.loading && !e.boot.failed, C = W(() => ({ bindShell: c, shellEl: i, shellWidth: l, shellRef: s }), [c, i, l, s]), z = W(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), j = W(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: m,
    onZoomChange: g,
    shell: C,
    panes: h,
    sessionFiles: z,
    rowHeights: b,
    goToPage: T,
    activeRegion: E,
    jumpToAnchor: I,
    setModeKeepingPage: k,
    download: e.download,
    showHud: R,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, C, h, z, b, T, E, I, k, R, m, g, d, a, n, u]);
  return W(() => ({
    ...j,
    currentPage: w
  }), [j, w]);
}
const nd = [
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
], rd = [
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
function od(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of nd)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function ad(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const sd = ".reader-notes-panel";
function id(e) {
  return e instanceof Element ? !!e.closest(sd) : !1;
}
function ld(e) {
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
      if (f.defaultPrevented || f.metaKey || f.ctrlKey || f.altKey || ad(f.target) || id(f.target))
        return;
      const m = f.key, g = od(m);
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
const $e = { size: 16, strokeWidth: 1.75 }, Ro = { size: 12, strokeWidth: 1.75 }, cd = "retainpdf:soft-reader-close";
function ud() {
  return new URL("./index.html", window.location.href).href;
}
function dd() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: cd },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function fd(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function md() {
  if (!(typeof window > "u") && !dd()) {
    if (fd(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(ud());
  }
}
function hd({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ p("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function pd({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ N(hd, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), md();
  }, children: [
    /* @__PURE__ */ p(Fa, { className: "reader-close-home-icon", ...$e, "aria-hidden": !0 }),
    /* @__PURE__ */ p("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const gd = 3e3, yd = 8;
async function bd(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function vd(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function wd(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = gd;
  const r = [], o = (s, i, l) => {
    const c = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = vd(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const m = l ? `${l}.${u}` : `${u}`, g = { id: m, title: f, page: null, level: i, children: [] };
      r.push({ node: g, dest: d.dest }), c.push(g), i < yd && Array.isArray(d.items) && d.items.length && (g.children = o(d.items, i + 1, m));
    }
    return c;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await bd(e, i);
  })), a;
}
function Es(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function Sd(e, t) {
  let n = null;
  for (const r of Es(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const it = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), Td = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, kd = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Id = {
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
function Ed(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => Mo(o ?? a ?? "", Td)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => Mo(o ?? a ?? "", kd)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Id[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function Pd(e) {
  return it(e.translatedBlockText) || it(e.translated.text) || it(e.source.text);
}
const Rd = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function Md(e) {
  const t = [];
  for (const n of e) {
    if (!Rd(n)) continue;
    const r = Ed(Pd(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    a && a.text === r && a.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const xd = 24, Ad = 60;
function xo(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - xd), o = Math.min(e.length, n + t.length + Ad), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function Nd(e, t, n = 200) {
  const r = it(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = it(a.translatedBlockText) || it(a.translated.text), l = i ? xo(i, r) : null, c = l ?? xo(it(a.source.text), r);
    if (c && (o.push({ itemId: a.itemId, page: s, side: l ? "translated" : "source", ...c }), o.length >= n))
      break;
  }
  return o;
}
function dn(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function Wt(e, t) {
  const n = it(t).toLowerCase();
  if (!n || !e) return dn(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${dn(e.slice(a, s))}<mark class="reader-find-mark">${dn(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + dn(e.slice(a));
}
function _d(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Ld = /^data-[a-z0-9-]+$/;
function Ao(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Cd(e, t, n = "") {
  if (!t.length) return Wt(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += Wt(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([l]) => Ld.test(l)).map(([l, c]) => ` ${l}="${Ao(c)}"`).join("");
    o += `<mark class="${Ao(s.className)}"${i}>${Wt(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + Wt(e.slice(a), n);
}
function Ee(e) {
  return typeof e == "string" ? e : "";
}
function $d(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function Dd(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Od(e) {
  return {
    source: Ee(e == null ? void 0 : e.source_text) || Ee(e == null ? void 0 : e.unit_source_text),
    translated: Ee(e == null ? void 0 : e.protected_translated_text) || Ee(e == null ? void 0 : e.translated_text)
  };
}
const zd = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function Ps(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Fd(e) {
  const t = Ps(e).sort((r, o) => Ee(r.ts).localeCompare(Ee(o.ts)));
  return t.length ? [
    { text: Ee(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Ee(r.new_text),
      label: zd[Ee(r.source)] || Ee(r.source) || "修订",
      ts: Ee(r.ts),
      reason: Ee(r.reason)
    }))
  ].reverse() : [];
}
function Bd(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Hd(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Ee(r.finished_at) || Ee(n.finished_at) || "";
}
function jd(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = Ps(e).sort((a, s) => Ee(a.ts).localeCompare(Ee(s.ts)));
  for (const a of o) {
    const s = new Date(Ee(a.ts)).getTime(), i = Ee(a.reader_item_id) || Ee(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, Ee(a.new_text));
  }
  return n;
}
const Ud = {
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
function Wd(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Ud[Ee(n.kind)] || Ee(n.kind) || "问题", o = Ee(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const Kd = /* @__PURE__ */ new Set(["text", "formula"]);
function Nr(e) {
  return Kd.has(e);
}
function Rs(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || Nr(He(n));
}
function Vd(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !Nr(He(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const qd = 300, Jd = 72;
function Gd(e, t) {
  if (e.width >= qd && e.height >= Jd)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const Xd = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function Yd(e, t, n) {
  return e.flatMap((r) => {
    if (!Xd.has(He(r.region))) return [];
    const o = ut(r, t, n);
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
async function Zd(e) {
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
const Qd = "reader-text-hover-copy", ef = "reader-text-hover-edit", tf = "reader-text-hover-zoom", nf = "reader-text-hover-id";
function rf(e = typeof window > "u" ? "" : window.location.search) {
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
const of = 26, af = 220;
function sf(e, t = af) {
  return e.height < of * 2 || e.width < t;
}
function lf({ state: e }) {
  return /* @__PURE__ */ p(e === "copied" ? Sr : e === "failed" ? vt : Ba, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 });
}
function cf({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [l, c] = x("idle"), [u, d] = x("idle"), [f] = x(() => rf()), m = A([]), g = (e == null ? void 0 : e.itemId) || "";
  if (D(() => {
    c("idle"), d("idle");
    const T = m.current;
    return () => {
      T.forEach((E) => window.clearTimeout(E)), m.current = [];
    };
  }, [g]), !e) return null;
  const h = Ui(e.highlight.region, t), y = He(e.highlight.region), v = (T, E) => async (M) => {
    M.preventDefault(), M.stopPropagation();
    const P = await Zd(T);
    E(P ? "copied" : "failed"), m.current.push(window.setTimeout(() => E("idle"), 1200));
  }, S = y === "formula" ? "复制 LaTeX" : "复制", b = a || e.rect, w = s || (sf(b) ? "outside" : "inside");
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
                className: nf,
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
                className: ef,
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
                className: Qd,
                state: l,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: l === "copied" ? "已复制" : l === "failed" ? "复制失败" : S,
                onClick: v(h, c),
                children: /* @__PURE__ */ p(lf, { state: l })
              }
            ) : null,
            o ? /* @__PURE__ */ p(
              fn,
              {
                className: tf,
                state: "idle",
                label: "放大看这一块",
                title: y === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (T) => {
                  T.preventDefault(), T.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ p(Gi, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function uf(e, t) {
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
function df(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = ut(
      uf(e, a),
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
const ff = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', mf = 256, Bt = /* @__PURE__ */ new Map();
function hf(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function xs(e) {
  const t = `${e || ""}`, { text: n, slots: r } = vl(t, { bareLatex: !0 }), o = hf(n), a = wl(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = Bt.get(t);
  if (!s && (s = Sl(o, r), Bt.set(t, s), Bt.size > mf)) {
    const i = Bt.keys().next().value;
    i !== void 0 && Bt.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function Bn(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function Qe(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function pf(e, t) {
  const n = e.typography, r = Qe(t) || 1, o = Qe(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = Bn(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, l = Math.max(5.5 * r, Math.min(s, i * r)), c = Qe(n == null ? void 0 : n.fit_min_font_size_pt), u = Qe(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (c || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : l
  ), m = o ? o * r : l, g = Qe(n == null ? void 0 : n.leading_em), h = [
    Qe(n == null ? void 0 : n.padding_top_pt) || 0,
    Qe(n == null ? void 0 : n.padding_right_pt) || 0,
    Qe(n == null ? void 0 : n.padding_bottom_pt) || 0,
    Qe(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((y) => y * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || ff,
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
function gf(e, t, n, r) {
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
const yf = 512, Ht = /* @__PURE__ */ new Map();
let ar = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  ar += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  ar += 1;
}));
function bf(e, t, n, r) {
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
  const n = A(null), r = W(
    () => xs(e.translatedText),
    [e.translatedText]
  ), [o, a] = x(r.fallbackHtml), s = W(
    () => pf(e, t),
    [e, t]
  );
  D(() => {
    let d = !0;
    return a(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && a(f);
    }), () => {
      d = !1;
    };
  }, [r]), Fe(() => {
    const d = n.current;
    if (!d) return;
    const [f, m, g, h] = s.padding, y = Math.max(1, e.rect.width - h - m), v = Math.max(1, e.rect.height - f - g), S = bf(o, y, v, s);
    let b = Ht.get(S);
    if (b === void 0 && (b = gf(
      (w) => (d.style.fontSize = `${w}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      y,
      v,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), Ht.set(S, b), Ht.size > yf)) {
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
function vf({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = W(
    () => df(e, t, n, r),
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
const wf = nn(vf);
function Sf({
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
            kind: He(a.highlight.region),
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
const Tf = nn(Sf), As = 24, at = As * 2 + 4, et = 24, kf = 4, If = 6, pt = (e) => e.left + e.width, ct = (e) => e.top + e.height;
function Kt(e, t) {
  const n = Math.min(pt(e), pt(t)) - Math.max(e.left, t.left), r = Math.min(ct(e), ct(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const _o = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= pt(t) && r >= t.top && r <= ct(t);
}, Ef = (e) => e.height > 40 && e.height > e.width * 2.5;
function Pf(e, t, n) {
  if (!t.length || e.height < et || e.width < n + 8) return null;
  const r = Math.max(...t.map(ct)), o = pt(e) - 4 - n;
  for (const a of [r, ct(e) - 2]) {
    const s = Math.max(e.top, a - et), i = { left: o, top: s, width: n, height: et };
    if (!t.some((l) => Kt(i, l) > 0)) return s - e.top;
  }
  return null;
}
function Rf(e, t) {
  const n = [], r = (a) => {
    const s = As + kf, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: pt(e), top: i, width: s, height: at } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: at } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - et - 3, width: at, height: et + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: ct(e), width: at, height: et + 3 } }), r(!0);
  const o = Pf(e, t, at);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: pt(e) - 4 - at, top: e.top + o, width: at, height: et } }), n;
}
function Mf(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((S) => S.width > 0 && S.height > 0 && !Ef(S)), i = s.filter((S) => _o(S, t)), l = s.filter((S) => !_o(S, t)), c = n.filter((S) => S !== t && Kt(S, t) < t.width * t.height * 0.5), u = Rf(t, i).filter(({ box: S, overhang: b }) => {
    const w = b ? If : 0;
    return S.left >= -w && pt(S) <= r + w && S.top >= 0 && ct(S) <= o;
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
function xf(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - et - 3 : ct(r);
  return t >= r.left - 4 && t <= r.left + at + 4 && n >= a && n <= a + et + 3;
}
const Hn = (e) => e.left + e.width, jn = (e) => e.top + e.height;
function Af(e, t, n = 3, r = 6) {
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
function Nf(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function _f(e, t, n, r) {
  const [o, a] = x(null);
  return Fe(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? Nf(s) : [], l = He(t.highlight.region) === "figure", c = i.length && !l ? Af(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: c, ...Mf({ frame: c, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function Lf({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = x(null), [i, l] = x(!1), [c, u] = x([]), [d, f] = x(""), [m, g] = x(""), [h, y] = x(!1), [v, S] = x(null), [b, w] = x([]), T = r.drafts, E = r.generation, M = _(async (I, k) => {
    if (e)
      try {
        u(Fd(await e.fetchRevisions(I, k)));
      } catch {
        u([]);
      }
  }, [e]);
  D(() => {
    if (s(null), u([]), S(null), w([]), g(""), !e || !t || !n) return;
    let I = !1;
    return l(!0), e.loadItem(t, n).then((k) => {
      if (I) return;
      const R = k == null ? void 0 : k.item;
      if (!R) throw new Error("找不到这一段的译文。");
      const C = `${(k == null ? void 0 : k.item_id) || n}`, { source: z, translated: j } = Od(R);
      s({ readerItemId: n, itemId: C, source: z, current: j }), f(T.get(n) ?? j);
    }).catch((k) => {
      I || S({ tone: "error", message: (k == null ? void 0 : k.message) || "读取这段译文失败。" });
    }).finally(() => {
      I || l(!1);
    }), M(t, n), () => {
      I = !0;
    };
  }, [e, t, n, M]);
  const P = _((I) => {
    f(I), n && T.set(n, I);
  }, [n, T]), L = _(async (I, k) => {
    if (!e || !a || h) return !1;
    const R = I ?? d;
    if (!R.trim()) return !1;
    y(!0), S(null), w([]);
    try {
      const C = await e.revise(t, a.itemId, {
        translated_text: R,
        source: "user",
        reason: (k ?? m).trim() || "在阅读页手动修改",
        ...E.current != null ? { expected_generation: E.current } : {}
      }), z = Number(C == null ? void 0 : C.generation);
      return Number.isFinite(z) && (E.current = z), T.delete(a.readerItemId), s({ ...a, current: R }), f(R), g(""), (C == null ? void 0 : C.changed) === !1 ? S({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, R), S({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), M(t, a.readerItemId), !0;
    } catch (C) {
      const z = C;
      return (z == null ? void 0 : z.reason) === "generation_mismatch" && (E.current = null), S({ tone: "error", message: (z == null ? void 0 : z.message) || "保存失败，请稍后再试。" }), w(Wd(z == null ? void 0 : z.issues)), !1;
    } finally {
      y(!1);
    }
  }, [e, a, h, d, m, t, o, M, T, E]), $ = _(() => {
    n && T.delete(n);
  }, [n, T]);
  return {
    loading: i,
    loaded: (a == null ? void 0 : a.readerItemId) === n ? a : null,
    history: c,
    draft: d,
    setDraft: P,
    reason: m,
    setReason: g,
    saving: h,
    status: v,
    issues: b,
    save: L,
    discardDraft: $
  };
}
const Ns = "reader-inline-edit";
function Cf({ text: e }) {
  const [t, n] = x("");
  return D(() => {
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
function $f({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var $;
  const s = e.itemId, i = Lf({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [l, c] = x(!1), [u, d] = x(!1), f = A(null), m = Gd(e.rect, t), g = W(() => Vd(o), [o]), h = g.indexOf(s), { loaded: y } = i, v = i.saving || i.loading, S = n.blockedReason, b = !y || i.draft === y.current, { close: w, select: T } = n, E = _((I) => {
    const k = g[h + I];
    k && (T(k), a == null || a(k));
  }, [g, h, T, a]), M = _(() => {
    i.discardDraft(), w();
  }, [i, w]), P = _(async (I, k) => {
    await i.save(I, k) && w();
  }, [i, w]);
  D(() => {
    const I = (k) => {
      !k.altKey || k.key !== "ArrowUp" && k.key !== "ArrowDown" || (k.preventDefault(), E(k.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", I), () => window.removeEventListener("keydown", I);
  }, [E]), Fe(() => {
    const I = f.current;
    if (!I) return;
    I.style.height = "auto";
    const k = m.mode === "inline" ? m.minHeight : 0;
    I.style.height = `${Math.max(k, I.scrollHeight + 2)}px`;
  }, [i.draft, y, m.mode, m.mode === "inline" ? m.minHeight : 0]);
  const L = m.mode === "inline" ? { left: m.left, top: m.top, width: m.width } : { left: m.left, width: m.width, top: m.top, bottom: m.bottom };
  return /* @__PURE__ */ N(Re, { children: [
    m.mode === "popout" ? /* @__PURE__ */ p("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ N(
      "div",
      {
        className: `${Ns} is-${m.mode}`,
        style: L,
        role: "group",
        "aria-label": `改第 ${(($ = n.target) == null ? void 0 : $.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
        "data-inline-edit-mode": m.mode,
        onPointerDown: (I) => I.stopPropagation(),
        children: [
          r && (y != null && y.source) ? /* @__PURE__ */ p(
            Z,
            {
              className: `reader-inline-edit-source${l ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: l ? "收起原文" : "展开原文",
              onClick: () => c((I) => !I),
              children: y.source
            }
          ) : null,
          S ? /* @__PURE__ */ p("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: S }) : null,
          i.loading ? /* @__PURE__ */ p("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          y ? /* @__PURE__ */ p(
            bl,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: v || !!S,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (I) => i.setDraft(I.target.value),
              onKeyDown: (I) => {
                I.key === "Enter" && (I.metaKey || I.ctrlKey) ? (I.preventDefault(), b || P()) : I.key === "Escape" && (I.preventDefault(), M());
              }
            }
          ) : null,
          y ? /* @__PURE__ */ p(Cf, { text: i.draft }) : null,
          /* @__PURE__ */ N("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ p(ft, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: h <= 0, onClick: () => E(-1), children: /* @__PURE__ */ p(Xi, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ p(ft, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: h < 0 || h >= g.length - 1, onClick: () => E(1), children: /* @__PURE__ */ p(kn, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ p(
              Tr,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: v || !!S || !y,
                onChange: (I) => i.setReason(I.target.value),
                onKeyDown: (I) => {
                  I.key === "Enter" ? (I.preventDefault(), b || P()) : I.key === "Escape" && (I.preventDefault(), M());
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ N(
              Z,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((I) => !I),
                children: [
                  /* @__PURE__ */ p(Yi, { size: 13, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ p(Z, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: M, children: "取消" }),
            /* @__PURE__ */ p(
              Z,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: v || !!S || b || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  P();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ p("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ p("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((I) => /* @__PURE__ */ p("li", { children: I }, I)) }) : null,
          u && y && i.history.length ? /* @__PURE__ */ p("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((I, k) => {
            const R = I.text === y.current, C = [Bd(I.ts), I.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ N("li", { "data-block-edit-history": I.label, "data-current": R ? "true" : void 0, children: [
              /* @__PURE__ */ N("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ N("span", { children: [
                  C,
                  R ? "（现在用的）" : "",
                  I.reason ? ` · ${I.reason}` : ""
                ] }),
                R ? null : /* @__PURE__ */ p(
                  Z,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: v || !!S,
                    onClick: () => {
                      P(I.text, `回到「${C.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ p("p", { className: "reader-inline-edit-history-text", children: I.text })
            ] }, `${I.ts}:${k}`);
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
  return D(() => {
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
const Df = 1600, Cn = { left: 0, top: 0, width: 1, height: 1 };
function Cs(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function Of(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (c) => Math.min(1, Math.max(0, (c - e.left) / e.width)), o = (c) => Math.min(1, Math.max(0, (c - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), l = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || l - i < 0.02 ? null : { left: a, top: i, width: s - a, height: l - i };
}
async function zf(e, t, n = Cn, r = Df) {
  const o = await e.getPage(t), a = Ls(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, Cs(s);
}
async function Ff(e, t = Cn) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), Cs(s);
}
function Bf(e, t) {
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
const jt = /* @__PURE__ */ new Map(), Hf = 512;
function Co(e) {
  let t = jt.get(e);
  if (!t && (t = Tl(e, !1).then($s), jt.set(e, t), jt.size > Hf)) {
    const n = jt.keys().next().value;
    n !== void 0 && jt.delete(n);
  }
  return t;
}
function jf(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const $o = "rgb(40, 110, 215)", Uf = 70, Wf = 1400, Kf = 520, Vf = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function qf(e) {
  if (Vf() || typeof e.animate != "function") return;
  const t = jf(e), n = Math.min(220, 1200 / Math.max(1, t.length));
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
function Jf(e, t, n) {
  return !t || !n ? Co(e) : n(t).then((r) => $s(r) ?? Co(e));
}
function Gf({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: l = "", textMarks: c }) {
  const u = W(() => {
    const y = /* @__PURE__ */ new Map(), v = [...e.blocks, ...e.tables.flatMap((S) => S.blocks)];
    for (const S of v) for (const b of S.lines) for (const w of b.items) "tex" in w && y.set(w.tex, w.svg);
    return [...y];
  }, [e]), [d, f] = x(() => /* @__PURE__ */ new Map());
  D(() => {
    let y = !0;
    return Promise.all(u.map(async ([v, S]) => [v, await Jf(v, S, s)])).then((v) => {
      y && f(new Map(v));
    }), () => {
      y = !1;
    };
  }, [u, s]);
  const m = Date.now() - o < 1500, g = A(null);
  D(() => {
    const y = g.current;
    if (!a || !y || typeof IntersectionObserver > "u") return;
    const v = [...y.querySelectorAll(".reader-layout-block")];
    for (const w of v) w.removeAttribute("data-risen");
    const S = /* @__PURE__ */ new Set(), b = new IntersectionObserver((w) => {
      for (const T of w) {
        if (!T.isIntersecting) continue;
        const E = T.target;
        E.setAttribute("data-risen", "run"), b.unobserve(E);
        const M = E.querySelectorAll(".reader-layout-line").length, P = setTimeout(() => {
          S.delete(P), E.setAttribute("data-risen", "done");
        }, Math.min(M * Uf, Wf) + Kf + 100);
        S.add(P);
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
    `${((v = globalThis.getSelection) == null ? void 0 : v.call(globalThis)) || ""}`.trim() || qf(y.currentTarget);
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
                l ? Xf(b, l).map(([T, E], M) => /* @__PURE__ */ p(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: T,
                    y: b.baseline - y.fontSize * 0.9,
                    width: E - T,
                    height: y.fontSize * 1.2,
                    rx: y.fontSize * 0.15
                  },
                  `find:${M}`
                )) : null,
                b.items.map((T, E) => {
                  const M = `${w}:${E}`;
                  if ("tex" in T) {
                    const P = d.get(T.tex), L = y.fontSize;
                    return P ? /* @__PURE__ */ p(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: T.x,
                        y: b.baseline - T.h * L,
                        width: Math.max(0.01, T.w * L),
                        height: Math.max(0.01, (T.h + T.d) * L),
                        viewBox: P.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": T.tex,
                        "data-baseline": b.baseline,
                        onClick: h,
                        dangerouslySetInnerHTML: { __html: P.inner }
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
                c ? Yf(b, c).map(({ mark: T, x0: E, x1: M }, P) => /* @__PURE__ */ N(
                  "g",
                  {
                    className: T.className,
                    ...T.attrs ?? {},
                    children: [
                      /* @__PURE__ */ p("rect", { className: "reader-layout-mark-hit", x: E, y: b.baseline - y.fontSize * 0.9, width: M - E, height: y.fontSize * 1.2 }),
                      /* @__PURE__ */ p("line", { className: "reader-layout-mark-line", x1: E, x2: M, y1: b.baseline + y.fontSize * 0.18, y2: b.baseline + y.fontSize * 0.18 })
                    ]
                  },
                  `mark:${P}`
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
function Xf(e, t) {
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
function Yf(e, t) {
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
  D(() => {
    if (!m) return;
    let w = !0;
    return e.loadPage(t).then((T) => {
      w && f({ source: e, page: t, data: T });
    }), () => {
      w = !1;
    };
  }, [e, t, m]);
  const g = W(() => new Map(e.fonts.flatMap((w) => w.key ? [[w.key, w.family]] : [])), [e]), h = W(() => (w) => e.loadMath(w), [e]);
  if (!m) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ p("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const v = d.data;
  if (!v) return null;
  const S = ((b = e.background) == null ? void 0 : b.pageFor(t)) ?? null;
  return /* @__PURE__ */ N(Re, { children: [
    i && S ? /* @__PURE__ */ p(Ln, { pdf: i, page: S, region: Cn, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ p(
      Gf,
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
function Zf({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ p(Os.Provider, { value: e, children: /* @__PURE__ */ p(zs.Provider, { value: t, children: n }) });
}
function qe() {
  return mt(Os);
}
function $r() {
  return mt(zs);
}
const Fs = 1.414;
function Qf({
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
  var ge, Te;
  const b = qe(), w = b == null ? void 0 : b.revisedBlocks, T = b == null ? void 0 : b.blockEdit, E = T == null ? void 0 : T.pendingEdits, M = b == null ? void 0 : b.editBlock, P = (b == null ? void 0 : b.findTerm) || "", L = r === "translated" ? "translated" : b != null && b.compareVersion ? "compare" : "source", $ = r === "translated" ? (b == null ? void 0 : b.translatedLayout) ?? null : null, I = !!($ != null && $.source.pages.has(e)), k = b == null ? void 0 : b.textMarks, R = W(
    () => k ? ({ str: H }) => Cd(H, k(H), P) : P ? ({ str: H }) => Wt(H, P) : void 0,
    [P, k]
  ), C = A(l ?? Fs), [z, j] = x(C.current);
  D(() => {
    l != null && Math.abs(l - C.current) >= 1e-3 && (C.current = l, j(l));
  }, [l]);
  const U = A(u);
  U.current = u;
  const re = A(null), se = A((H) => {
    var ae;
    re.current = H, (ae = U.current) == null || ae.call(U, H);
  }).current, oe = A(null), he = A(`${t}@${n}`);
  Fe(() => {
    const H = `${t}@${n}`;
    he.current !== H && (he.current = H, o && tm(re.current, oe.current));
  }, [o, n, t]), D(() => {
    o || Un(oe.current);
  }, [o]), D(() => () => Un(oe.current), []);
  const le = Math.max(120, Math.floor(t * z)), Se = Math.max(le, Math.ceil(s || 0)), fe = ut(d, t, le), de = W(
    () => Yd(f, t, le),
    [le, f, t]
  ), [me, xe] = x(null), ue = typeof g == "function", O = ue ? m ?? null : me, V = (H) => {
    ue ? H !== (m ?? null) && (g == null || g(H)) : xe((ae) => ae === H ? ae : H);
  }, K = W(
    () => de.find((H) => H.itemId === O) || null,
    [O, de]
  ), pe = r === "translated" && ((ge = T == null ? void 0 : T.target) == null ? void 0 : ge.itemId) || "", ie = W(
    () => pe && de.find((H) => H.itemId === pe) || null,
    [pe, de]
  ), X = _f(re, o ? K : null, de, t), ke = (H) => {
    var Ae, Ke, je, F;
    if (H.pointerType === "touch") return;
    if (b != null && b.pointerTaken) {
      V(null);
      return;
    }
    if (H.buttons !== 0) {
      V(null);
      return;
    }
    if ((Ke = (Ae = H.target) == null ? void 0 : Ae.closest) != null && Ke.call(Ae, `.${Ms}`) || (F = (je = H.target) == null ? void 0 : je.closest) != null && F.call(je, `.${Ns}`)) return;
    const ae = H.currentTarget.getBoundingClientRect(), ce = H.clientX - ae.left, _e = H.clientY - ae.top;
    if (xf(X, ce, _e)) return;
    const Le = No(de, ce, _e);
    V((Le == null ? void 0 : Le.itemId) || null);
  }, Ne = (H) => {
    if (H.pointerType === "mouse") return;
    const ae = H.currentTarget.getBoundingClientRect(), ce = No(
      de,
      H.clientX - ae.left,
      H.clientY - ae.top
    );
    V((ce == null ? void 0 : ce.itemId) || null);
  }, G = (H) => {
    !Number.isFinite(H) || H <= 0 || Math.abs(C.current - H) < 1e-3 || (C.current = H, j(H), c == null || c(e, H));
  };
  return /* @__PURE__ */ N(
    "div",
    {
      ref: se,
      [Me]: e,
      [Pe]: r,
      [Pr]: le,
      className: Rr,
      onPointerMoveCapture: ke,
      onPointerDown: Ne,
      onDoubleClick: (H) => {
        const ae = b == null ? void 0 : b.zoomBlock;
        !ae || b != null && b.pointerTaken || !K || He(K.highlight.region) === "figure" && (H.preventDefault(), ae(K.itemId));
      },
      onPointerLeave: (H) => {
        H.pointerType === "mouse" && V(null);
      },
      style: {
        width: t,
        height: Se,
        minHeight: Se
      },
      children: [
        o ? /* @__PURE__ */ p(
          _i,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !I,
            customTextRenderer: R,
            renderAnnotationLayer: !1,
            className: cs,
            loading: /* @__PURE__ */ p(
              "div",
              {
                className: En,
                style: { width: t, height: le }
              }
            ),
            onLoadSuccess: (H) => {
              try {
                const ae = H.getViewport({ scale: 1 });
                if (ae.width > 0) {
                  const ce = ae.height / ae.width;
                  G(ce);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              Un(oe.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ p(
          "div",
          {
            className: En,
            style: { width: t, height: le },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ p("div", { ref: oe, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        fe ? /* @__PURE__ */ p(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: fe,
            "aria-hidden": "true"
          }
        ) : null,
        o && a && v ? /* @__PURE__ */ p(
          wf,
          {
            layoutPage: h,
            pageState: y,
            width: t,
            height: le
          }
        ) : null,
        o && v && S ? /* @__PURE__ */ p("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (E != null && E.size) ? /* @__PURE__ */ p(Tf, { targets: de, edits: E, width: t, excludeId: ie == null ? void 0 : ie.itemId }) : null,
        o && ie && T ? /* @__PURE__ */ p(
          $f,
          {
            target: ie,
            page: { width: t, height: le },
            edit: T,
            showSource: !!(b != null && b.editShowsSource),
            regions: b == null ? void 0 : b.regions,
            jumpToBlock: b == null ? void 0 : b.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (w != null && w.size) ? /* @__PURE__ */ p("div", { className: "reader-revised-markers", "aria-hidden": "true", children: de.filter((H) => w.has(H.itemId)).map((H) => /* @__PURE__ */ p(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": H.itemId,
            style: { left: H.rect.left, top: H.rect.top, height: H.rect.height }
          },
          H.itemId
        )) }) : null,
        o && $ && I ? /* @__PURE__ */ p(
          Cr,
          {
            source: $.source,
            page: e,
            width: t,
            height: le,
            fontFamily: $.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: P,
            textMarks: k,
            coverWhileLoading: !0
          }
        ) : null,
        (Te = b == null ? void 0 : b.pageLayers) == null ? void 0 : Te.map((H) => /* @__PURE__ */ p(An, { children: H.render({ page: e, width: t, height: le, pane: L, active: o }) }, H.id)),
        /* @__PURE__ */ p(
          cf,
          {
            target: o && !(b != null && b.pointerTaken) && (K == null ? void 0 : K.itemId) !== (ie == null ? void 0 : ie.itemId) ? K : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: K && (w == null ? void 0 : w.get(K.itemId)) || 0,
            onEdit: M,
            onZoom: b == null ? void 0 : b.zoomBlock,
            frameRect: X == null ? void 0 : X.rect,
            placement: X == null ? void 0 : X.placement,
            tailTop: X == null ? void 0 : X.tailTop
          }
        )
      ]
    }
  );
}
const em = nn(Qf);
function tm(e, t) {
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
const Wn = 5, nm = "120% 0px", rm = 120, om = "25% 0px";
let Do = 1;
const Oo = /* @__PURE__ */ new WeakMap();
function am(e) {
  if (!e) return 0;
  const t = Oo.get(e);
  if (t) return t;
  const n = Do;
  return Do += 1, Oo.set(e, n), n;
}
function sm() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const im = Ai(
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
    showLiveTranslation: E = t === "source",
    liveTranslationPendingLabel: M = "",
    paneAction: P
  }, L) {
    es();
    const { file: $, loading: I, error: k } = jl(n, r), R = `${n}\0${am($)}`, C = A(R);
    C.current = R;
    const z = W(() => {
      const B = Dl($);
      return B ? "ranged" in B ? { range: Qa(B.ranged) } : B : null;
    }, [$, n]), [j, U] = x(0), [re, se] = x(""), [oe, he] = x(null), [le, Se] = x(480), fe = A(null), de = A(0), me = W(() => sm(), []), xe = W(() => ({
      cMapUrl: Nt().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: Nt().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Za,
      disableAutoFetch: !0
    }), []);
    wr(L, () => oe, [oe]), D(() => {
      const B = (ee) => {
        de.current = ee, Se(ee);
      }, Y = (ee) => {
        const J = Hc(ee, de.current);
        if (J !== "ignore") {
          if (fe.current && clearTimeout(fe.current), J === "immediate") {
            B(ee);
            return;
          }
          fe.current = setTimeout(() => B(ee), hs);
        }
      }, Q = !!(l && l >= 80);
      Y(Q ? l : (i == null ? void 0 : i.clientWidth) || 0);
      const ye = !Q && i && typeof ResizeObserver < "u" ? new ResizeObserver((ee) => {
        var J, be;
        Y(((be = (J = ee[0]) == null ? void 0 : J.contentRect) == null ? void 0 : be.width) ?? i.clientWidth);
      }) : null;
      return ye && i && ye.observe(i), () => {
        ye == null || ye.disconnect(), fe.current && clearTimeout(fe.current);
      };
    }, [l, i, a]);
    const ue = W(
      () => zc(le, o),
      [le, o]
    ), [O, V] = x(() => /* @__PURE__ */ new Map()), [K, pe] = x(() => /* @__PURE__ */ new Set()), [ie, X] = x(() => /* @__PURE__ */ new Set()), ke = A(/* @__PURE__ */ new Map()), Ne = A(null), G = A(null), [ge, Te] = x(() => /* @__PURE__ */ new Set()), H = A(/* @__PURE__ */ new Map()), ae = _((B, Y) => {
      V((Q) => {
        if (Q.get(B) === Y) return Q;
        const ne = new Map(Q);
        return ne.set(B, Y), ne;
      });
    }, []), ce = _((B, Y) => {
      const Q = ke.current, ne = Q.get(B), ye = [Ne.current, G.current];
      if (ne)
        for (const ee of ye)
          try {
            ee == null || ee.unobserve(ne);
          } catch {
          }
      if (Y) {
        Q.set(B, Y);
        for (const ee of ye)
          try {
            ee == null || ee.observe(Y);
          } catch {
          }
      } else
        Q.delete(B);
    }, []), _e = A(/* @__PURE__ */ new Map()), Le = _((B) => {
      const Y = _e.current;
      let Q = Y.get(B);
      return Q || (Q = (ne) => ce(B, ne), Y.set(B, Q)), Q;
    }, [ce]);
    D(() => {
      if (typeof IntersectionObserver > "u") return;
      const B = H.current, Y = new IntersectionObserver(
        (Q) => {
          const ne = [], ye = [];
          for (const ee of Q) {
            const J = ee.target, be = Rn(J);
            Number.isFinite(be) && (ee.isIntersecting ? ne : ye).push(be);
          }
          if ((ne.length || ye.length) && pe((ee) => {
            let J = null;
            for (const be of ne)
              ee.has(be) || (J = J || new Set(ee), J.add(be));
            for (const be of ye)
              ee.has(be) && (J = J || new Set(ee), J.delete(be));
            return J || ee;
          }), ne.length) {
            for (const ee of ne) {
              const J = B.get(ee);
              J && (clearTimeout(J), B.delete(ee));
            }
            X((ee) => {
              let J = null;
              for (const be of ne)
                ee.has(be) || (J = J || new Set(ee), J.add(be));
              return J || ee;
            });
          }
          for (const ee of ye)
            B.has(ee) || B.set(ee, setTimeout(() => {
              B.delete(ee), X((J) => {
                if (!J.has(ee)) return J;
                const be = new Set(J);
                return be.delete(ee), be;
              });
            }, rm));
        },
        { root: i, rootMargin: nm, threshold: 0 }
      );
      Ne.current = Y;
      for (const Q of ke.current.values())
        try {
          Y.observe(Q);
        } catch {
        }
      return () => {
        Y.disconnect(), Ne.current === Y && (Ne.current = null);
        for (const Q of B.values()) clearTimeout(Q);
        B.clear();
      };
    }, [i]), D(() => {
      if (typeof IntersectionObserver > "u") return;
      const B = new IntersectionObserver(
        (Y) => {
          Te((Q) => {
            let ne = null;
            for (const ye of Y) {
              const ee = Rn(ye.target);
              !Number.isFinite(ee) || ye.isIntersecting === Q.has(ee) || (ne = ne || new Set(Q), ye.isIntersecting ? ne.add(ee) : ne.delete(ee));
            }
            return ne || Q;
          });
        },
        { root: i, rootMargin: om, threshold: 0 }
      );
      G.current = B;
      for (const Y of ke.current.values())
        try {
          B.observe(Y);
        } catch {
        }
      return () => {
        B.disconnect(), G.current === B && (G.current = null);
      };
    }, [i]);
    const Ae = !!i && typeof IntersectionObserver < "u";
    Fe(() => {
      U(0), se(""), pe(/* @__PURE__ */ new Set()), X(/* @__PURE__ */ new Set()), V(/* @__PURE__ */ new Map()), ke.current.clear();
      const B = H.current;
      for (const Y of B.values()) clearTimeout(Y);
      B.clear(), h == null || h(0, t);
    }, [R, h, t]);
    const Ke = _(
      (B) => {
        if (C.current !== R) return;
        const Y = B.numPages;
        U(Y), se(""), h == null || h(Y, t), d == null || d({ numPages: Y, pane: t }), m && typeof B.getPage == "function" && m(B, t), f && typeof B.getOutline == "function" && wd(B).then((Q) => {
          C.current === R && f(Q, t);
        }, () => {
        });
      },
      [R, d, f, m, h, t]
    ), je = _(
      (B) => {
        if (C.current !== R) return;
        const Y = (B == null ? void 0 : B.message) || "PDF 解析失败";
        se(Y), U(0), h == null || h(0, t), g == null || g(B, t);
      },
      [R, g, h, t]
    ), F = W(
      () => j > 0 ? Array.from({ length: j }, (B, Y) => Y + 1) : [],
      [j]
    );
    D(() => {
      typeof IntersectionObserver < "u" || X(new Set(F));
    }, [F]);
    const q = W(
      () => ht(y, S, t),
      [y, S, t]
    ), te = W(() => {
      const B = /* @__PURE__ */ new Map();
      for (const Y of v) {
        const Q = ht(Y, S, t);
        if (!Q) continue;
        const ne = B.get(Q.box.page) || [];
        ne.push(Q), B.set(Q.box.page, ne);
      }
      return B;
    }, [t, S, v]), we = W(() => {
      const B = /* @__PURE__ */ new Set();
      if (!b) return B;
      for (const [Y, Q] of te)
        Q.some((ne) => ne.itemId === b) && B.add(Y);
      return B;
    }, [b, te]), Ce = W(() => {
      if (j === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(F);
      if (K.size === 0) {
        const Q = Math.min(j, Wn * 2 + 1);
        return new Set(Array.from({ length: Q }, (ne, ye) => ye + 1));
      }
      const Y = /* @__PURE__ */ new Set();
      for (const Q of K)
        for (let ne = -Wn; ne <= Wn; ne++) {
          const ye = Q + ne;
          ye >= 1 && ye <= j && Y.add(ye);
        }
      return Y;
    }, [j, F, i, a, K]), Oe = !n || !!k || !!re, Be = n && (k || re) || s;
    return /* @__PURE__ */ N(
      "section",
      {
        ref: he,
        className: `reader-panel ${on}${a ? "" : " is-hidden"}`,
        [Pe]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (T == null ? void 0 : T.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          P ? /* @__PURE__ */ p("div", { className: "reader-react-pdf-pane-action", children: P }) : null,
          M ? /* @__PURE__ */ N("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ p("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ p("span", { children: M })
          ] }) : null,
          Oe && !I ? /* @__PURE__ */ p("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: Be }) : null,
          I ? /* @__PURE__ */ p("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          z && !k ? /* @__PURE__ */ p("div", { className: "reader-viewer-wrap reader-react-pdf-wrap", children: /* @__PURE__ */ p(
            Li,
            {
              file: z,
              loading: null,
              error: null,
              options: xe,
              onLoadSuccess: Ke,
              onLoadError: je,
              className: "reader-react-pdf-document",
              children: F.map((B) => {
                if (Ce.has(B))
                  return /* @__PURE__ */ p(
                    em,
                    {
                      pane: t,
                      pageNumber: B,
                      width: ue,
                      devicePixelRatio: me,
                      active: ie.has(B),
                      textLayer: !Ae || ge.has(B),
                      syncedMinHeight: (c == null ? void 0 : c.get(B)) || 0,
                      onMetrics: u,
                      cachedAspect: O.get(B),
                      onAspectChange: ae,
                      sentinelRef: Le(B),
                      regionHighlight: (q == null ? void 0 : q.box.page) === B ? q : null,
                      regionTargets: te.get(B),
                      hoveredRegionId: b && we.has(B) ? b : null,
                      onHoverRegion: w,
                      liveTranslationLayout: T == null ? void 0 : T.layoutByPage.get(B - 1),
                      liveTranslationPage: T == null ? void 0 : T.pagesByPage.get(B - 1),
                      showLiveTranslation: E,
                      liveTranslationMissing: Wu(T, B - 1)
                    },
                    `${t}-${B}`
                  );
                const Q = O.get(B) ?? Fs, ne = Math.max(120, Math.floor(ue * Q)), ye = Math.max(ne, Math.ceil((c == null ? void 0 : c.get(B)) || 0));
                return /* @__PURE__ */ p(
                  "div",
                  {
                    ref: Le(B),
                    [Me]: B,
                    [Pe]: t,
                    [Pr]: ne,
                    className: `${Rr} is-placeholder`,
                    style: {
                      width: ue,
                      height: ye,
                      minHeight: ye
                    },
                    children: /* @__PURE__ */ p(
                      "div",
                      {
                        className: En,
                        style: { width: ue, height: ne },
                        "aria-hidden": !0
                      }
                    )
                  },
                  `${t}-${B}`
                );
              })
            },
            R
          ) }) : null
        ]
      }
    );
  }
), zo = nn(im), lm = 2e3, cm = 6, um = 500, Fo = "reader-react-resizing";
function dm(e, t) {
  const n = A(null), r = A(null);
  Fe(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const w = fm(e), T = Jt(e, w);
      if (!T) return;
      s = { pane: w, progress: T, started: performance.now() };
    }
    const { pane: i, progress: l, started: c } = s;
    let u = 0, d = null, f = e.scrollHeight, m = f, g = 0, h = c;
    const y = /* @__PURE__ */ new WeakMap(), v = typeof ResizeObserver > "u" ? null : new ResizeObserver((w) => {
      let T = !1;
      for (const E of w) {
        const M = Math.round(E.contentRect.height);
        y.has(E.target) && y.get(E.target) !== M && (T = !0), y.set(E.target, M);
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
      g >= cm && (w !== f || T > um) || T > lm ? S() : u = requestAnimationFrame(b);
    };
    for (const w of Bo) e.addEventListener(w, S, { passive: !0 });
    for (const w of Array.from(e.children)) v == null || v.observe(w);
    e.classList.add(Fo), r.current = { ...s, stop: S }, d = setTimeout(() => {
      d = null, h = performance.now(), f = e.scrollHeight, m = f, g = 0, u = requestAnimationFrame(b);
    }, hs);
  }, [e, t]), D(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function fm(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Me}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Pe) || null;
  }
  return null;
}
const Bo = ["wheel", "touchstart", "keydown", "pointerdown"];
function mm(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function hm(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(on)) && ((n = e.hasAttribute) != null && n.call(e, Pe)));
}
function pm(e, t) {
  D(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!hm(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${on}[${Pe}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const l = mm(a, i);
        if (l === null || Math.abs(i.scrollLeft - l) < 1) continue;
        const c = i.scrollLeft;
        i.scrollLeft = l, Math.abs(i.scrollLeft - c) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function gm(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), l = t - i, c = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: l * c };
}
function ym(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const Ho = 12;
function Dr(e) {
  return Array.from(e.querySelectorAll(`.${on}[${Pe}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function bm(e) {
  const t = e.getBoundingClientRect();
  return Dr(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute(Pe) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function vm(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function wm(e, t) {
  return e ? Dr(e).find((n) => n.getAttribute(Pe) === t) ?? null : null;
}
function Sm({ shellEl: e }) {
  const [t, n] = x([]), r = A(0), o = _(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = bm(e);
      n((i) => vm(i, s) ? i : s);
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
  return a.length ? /* @__PURE__ */ p("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ p(Tm, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function Tm({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - Ho * 2), r = gm(e, n), o = A(null);
  if (!r) return null;
  const a = (f) => {
    const m = wm(t, e.pane);
    m && (m.scrollLeft = f);
  }, s = (f) => {
    var m, g;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (g = (m = f.currentTarget).setPointerCapture) == null || g.call(m, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const m = o.current;
    !m || m.pointerId !== f.pointerId || a(m.startScroll + ym(e, n, r.size, f.clientX - m.startX));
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
function km(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function Im({ compare: e, onDone: t }) {
  return /* @__PURE__ */ N("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ p("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ p("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var s;
      const r = n.versionId === e.readingVersionId, o = ((s = e.compared) == null ? void 0 : s.versionId) === n.versionId, a = e.loading === n.versionId;
      return /* @__PURE__ */ p("li", { children: /* @__PURE__ */ N(
        Z,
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
            a ? /* @__PURE__ */ p(Zi, { size: 14, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ p("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ N("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ N(
        Z,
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
        Z,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ p(Qi, { size: 13, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function jo({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = km(t), a = [e === "compare" ? "对比" : "正在读", r, Bs(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ N("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ p("em", { children: "RetainPDF" }),
    /* @__PURE__ */ p("strong", { children: o }),
    /* @__PURE__ */ p("span", { children: a })
  ] });
}
function Em({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = x({ source: null, translated: null });
  return Fe(() => {
    if (!e) return;
    const a = () => {
      const i = e.getBoundingClientRect(), l = (c) => {
        const u = e.querySelector(`[${Pe}="${c}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: l("source"), translated: l("translated") });
    };
    a();
    const s = typeof ResizeObserver > "u" ? null : new ResizeObserver(a);
    return s == null || s.observe(e), e.querySelectorAll(`[${Pe}]`).forEach((i) => s == null ? void 0 : s.observe(i)), window.addEventListener("resize", a), e.addEventListener("scroll", a, { passive: !0 }), () => {
      s == null || s.disconnect(), window.removeEventListener("resize", a), e.removeEventListener("scroll", a);
    };
  }, [e]), /* @__PURE__ */ N("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ p("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ p(jo, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ p("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ p(jo, { role: "reading", ...n }) }) : null
  ] });
}
const Pm = () => () => {
}, Uo = () => null;
function Rm({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function Mm(e, t, n = e * 2) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : e * 2 : e;
}
function xm(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function Am(e) {
  const t = qe(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    liveTranslation: o,
    paneComposition: a
  } = e, s = (a == null ? void 0 : a.visibleMode) ?? e.mode ?? "compare", i = (a == null ? void 0 : a.compareMode) ?? e.compareMode ?? s === "compare", l = (a == null ? void 0 : a.showSource) ?? e.showSource ?? !0, c = (a == null ? void 0 : a.showTranslated) ?? e.showTranslated ?? (s === "compare" || s === "translated"), u = (a == null ? void 0 : a.overlayOnSource) ?? e.overlayOnSource ?? !1, d = e.bindShell ?? (t == null ? void 0 : t.bindShell), f = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, m = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? an, g = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, h = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), y = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, v = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, S = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, b = (t == null ? void 0 : t.compareVersion) ?? null, w = (b == null ? void 0 : b.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", T = (t == null ? void 0 : t.translatedLayout) ?? null, E = T ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", M = b ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, P = T ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, L = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), $ = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), I = t == null ? void 0 : t.onPdfOutline, k = t == null ? void 0 : t.onPdfDocument, R = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), C = e.regions ?? (t == null ? void 0 : t.regions) ?? [], z = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), j = (t == null ? void 0 : t.regionHover) ?? null, [U, re] = x(null), se = Nn(
    j ? j.subscribe : Pm,
    j ? () => j.get().itemId : Uo,
    j ? () => j.get().itemId : Uo
  ), oe = j ? se : U, he = _((de) => {
    j ? j.set(de, "pdf") : re(de);
  }, [j]), le = Rm({
    mode: s,
    compareMode: i,
    showSource: l,
    showTranslated: c,
    markdownSplit: n,
    overlayOnSource: u
  }), fe = Number.isFinite(g) && g > 0 ? Mm(
    g,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    (n || r) && !le.compareMode,
    typeof document > "u" ? g * 2 : document.documentElement.clientWidth
  ) : null;
  return dm(f, fe), pm(f, le.compareMode), /* @__PURE__ */ N(
    "div",
    {
      ref: d,
      className: ls,
      "data-reader-region-count": C.length,
      "data-reader-structured-region-count": C.filter(Wi).length,
      "data-reader-metadata-ready": z ? "true" : "false",
      children: [
        /* @__PURE__ */ N(
          "main",
          {
            className: `${is} reader-mode-${le.mode}`,
            "data-reader-mode": le.compareMode ? s : n ? "markdown-split" : r ? "assistant-split" : s,
            children: [
              y ? /* @__PURE__ */ p(
                zo,
                {
                  pane: "source",
                  url: w,
                  preloadedFile: M,
                  userZoom: m,
                  visible: le.showSource,
                  scrollRoot: f,
                  pageWidthOverride: fe,
                  rowHeights: le.compareMode ? h : void 0,
                  onMetrics: L,
                  emptyLabel: S ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                  onNumPagesChange: $,
                  onOutline: b ? void 0 : I,
                  onDocument: b ? void 0 : k,
                  activeRegion: R,
                  regions: (b == null ? void 0 : b.regions) ?? C,
                  readerMetadata: z,
                  hoveredRegionId: oe,
                  onHoverRegion: he,
                  liveTranslation: u ? o : void 0,
                  showLiveTranslation: u,
                  liveTranslationPendingLabel: u ? xm(o) : "",
                  paneAction: u && le.showTranslated ? /* @__PURE__ */ N(Re, { children: [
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
                  url: E,
                  preloadedFile: P,
                  userZoom: m,
                  visible: le.showTranslated,
                  scrollRoot: f,
                  pageWidthOverride: fe,
                  rowHeights: le.compareMode ? h : void 0,
                  onMetrics: L,
                  emptyLabel: "暂无译文 PDF",
                  onNumPagesChange: $,
                  onOutline: T ? void 0 : I,
                  onDocument: T ? void 0 : k,
                  activeRegion: R,
                  regions: C,
                  readerMetadata: z,
                  hoveredRegionId: oe,
                  onHoverRegion: he,
                  liveTranslation: void 0,
                  showLiveTranslation: !1
                },
                T ? "translated-html" : "translated"
              ) : null
            ]
          }
        ),
        /* @__PURE__ */ p(Sm, { shellEl: f }),
        b ? /* @__PURE__ */ p(Em, { shellEl: f, left: b.left, right: b.right }) : null
      ]
    }
  );
}
const Nm = 72, mn = 1500, _m = 2e3, Lm = 1200;
function Cm(e, t) {
  return e - t < Nm;
}
function $m(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Dm(e, t) {
  const [n, r] = x(!0), o = A(null), a = A(!1), s = A(!1), i = _(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), l = _((u) => {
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
    }, m = (T) => {
      T.pointerType !== "touch" && (Cm(T.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, l(mn)));
    }, g = () => {
      a.current && (a.current = !1, l(mn));
    }, h = (T) => {
      s.current = T.target instanceof Element && $m(T.target), s.current && (i(), r(!0));
    }, y = (T) => {
      var P;
      const E = T.relatedTarget;
      if (E instanceof Node && ((P = e.current) != null && P.contains(E))) return;
      const M = s.current;
      s.current = !1, M && !a.current && l(mn);
    }, v = () => {
      a.current || (r(!0), l(mn));
    }, S = () => {
      s.current = !1;
    }, b = e.current;
    return l(_m), b == null || b.addEventListener("focusin", h), b == null || b.addEventListener("focusout", y), b == null || b.addEventListener("pointerdown", S), u.addEventListener("scroll", v, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", m, { passive: !0 }), u.addEventListener("pointerleave", g), window.addEventListener("resize", f), () => {
      i(), b == null || b.removeEventListener("focusin", h), b == null || b.removeEventListener("focusout", y), b == null || b.removeEventListener("pointerdown", S), u.removeEventListener("scroll", v, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", m), u.removeEventListener("pointerleave", g), window.removeEventListener("resize", f);
    };
  }, [e, i, l]);
  const c = A(t);
  return D(() => {
    c.current !== t && (c.current = t, !a.current && (r(!0), l(Lm)));
  }, [t, l]), n;
}
const Om = [
  { id: "source", label: "原文", Icon: ja },
  { id: "compare", label: "对照", Icon: Ua },
  { id: "translated", label: "译文", Icon: Wa }
];
function zm(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function Fm(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Bm(e) {
  const t = qe(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, l = a ? zm(a.state) : "", c = A(null), u = Dm(c, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ N("header", { className: "reader-workspace-bar", ref: c, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ p("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ p("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ p("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ N("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ p("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Om.map(({ id: d, label: f, Icon: m }) => {
          const g = n === d, h = Fm({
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
                children: /* @__PURE__ */ p(m, { ...$e, "aria-hidden": !0 })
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
                /* @__PURE__ */ p(el, { ...$e, "aria-hidden": !0 }),
                /* @__PURE__ */ p("span", { className: "reader-live-translation-toggle-label", children: l })
              ]
            }
          ),
          a.latestPage && a.onJumpToLatest && a.latestPage !== a.currentPage ? /* @__PURE__ */ N(
            Z,
            {
              className: "reader-live-translation-toggle reader-live-jump",
              "aria-label": `跳到最新译好的第 ${a.latestPage} 页`,
              title: `跳到最新译好的第 ${a.latestPage} 页`,
              onClick: a.onJumpToLatest,
              children: [
                /* @__PURE__ */ p(tl, { ...$e, "aria-hidden": !0 }),
                /* @__PURE__ */ p("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
              ]
            }
          ) : null
        ] }) : s ? /* @__PURE__ */ p("div", { className: "reader-live-strip", children: /* @__PURE__ */ N(
          Z,
          {
            className: "reader-live-translation-toggle is-done",
            title: "翻译完成，左右对照看最终译文",
            onClick: s.onOpenCompare,
            children: [
              /* @__PURE__ */ p(nl, { ...$e, "aria-hidden": !0 }),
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
function Hm() {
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
function jm(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Um(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Wm(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Km(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function Vm(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function qm(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function Jm(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const $n = rn(null), js = rn(null);
function Gm({ api: e, store: t, children: n }) {
  const r = W(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ p($n.Provider, { value: r, children: n });
}
function $t() {
  const e = mt($n);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const Xm = () => () => {
}, Ko = () => Hs;
function Ym(e) {
  return Nn(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Us() {
  var t;
  const e = (t = mt($n)) == null ? void 0 : t.store;
  return Nn((e == null ? void 0 : e.subscribe) ?? Xm, (e == null ? void 0 : e.getSnapshot) ?? Ko, (e == null ? void 0 : e.getSnapshot) ?? Ko);
}
function sn(e) {
  var a;
  const t = (a = mt($n)) == null ? void 0 : a.store, n = mt(js);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  D(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), D(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class Zm extends Ni {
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
const Qm = nn(function({ extensions: t }) {
  return /* @__PURE__ */ p(Re, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ p(Zm, { id: n, children: /* @__PURE__ */ p(eh, { id: n, title: r, children: /* @__PURE__ */ p(o, {}) }) }, n)) });
});
function eh({ id: e, title: t, children: n }) {
  const r = W(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ p(js.Provider, { value: r, children: n });
}
function th({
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
      Z,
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
const nh = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, Vo = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function rh(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(nh, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => oh(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function oh(e) {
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
const ah = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function qo(e) {
  return ah.test(e);
}
function sh(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function ih(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const l = e[i];
    return !!l && l.line === n.line && (qo(l.text) || sh(l.text));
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
function lh(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? Jo(s) : null;
    i && ch(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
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
function ch(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const sr = ".textLayer, .reader-layout-page, .reader-html-page", hn = ".reader-layout-page", Go = "svg.reader-layout-math";
function ir(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function uh(e) {
  var t, n;
  return ((t = ir(e.startContainer)) == null ? void 0 : t.closest(sr)) ?? ((n = ir(e.endContainer)) == null ? void 0 : n.closest(sr)) ?? null;
}
const dh = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, fh = /^[\p{Script=Latin}\p{N}(\[$]/u;
function mh(e, t) {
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
      d - a > h * 0.2 && dh.test(n) && fh.test(u) && (n += " ");
    }
    n += u, r = m, o = g, a = f;
  }
  return n;
}
function hh(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = ir(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(hn)) ?? (n != null && n.querySelector(hn) ? n : null);
  if (r) {
    const o = r.matches(hn) ? [r] : [...r.querySelectorAll(hn)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => mh(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Ws(e) {
  return rh(hh(e));
}
const ph = 4e3;
function gh(e, t, n) {
  if (e.length) {
    const o = Sd(e, n), a = o ? Es(e).find((s) => s.id === o) : null;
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
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${Me}]`)) ?? null;
  return r ? { text: Ws(e).slice(0, ph), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function yh(e, t, n, r, o) {
  let a = null, s = 0.15;
  for (const i of e) {
    const l = ht(i, t, n);
    if (!l || l.box.page !== r) continue;
    const c = ut(l, 1, 1);
    if (!c) continue;
    const u = o.y < c.top ? c.top - o.y : o.y > c.top + c.height ? o.y - c.top - c.height : 0, d = o.x < c.left ? c.left - o.x : o.x > c.left + c.width ? o.x - c.left - c.width : 0, f = u + d * 0.25;
    (f < s || f === 0 && a === null) && (a = i, s = f);
  }
  return a;
}
function bh({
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
  const l = Number(e.getAttribute(Me)) || 0;
  if (l < 1) return null;
  const c = e.getAttribute(Pe) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, m = (r ? a.find((g) => g.itemId === r) ?? null : null) ?? (d ? yh(a, i, c, l, d) : null);
  return {
    pane: c,
    page: l,
    itemId: (m == null ? void 0 : m.itemId) ?? null,
    selection: o,
    sourceText: `${(m == null ? void 0 : m.source.text) || (m == null ? void 0 : m.markdown) || ""}`.trim(),
    translatedText: `${(m == null ? void 0 : m.translatedBlockText) || (m == null ? void 0 : m.translated.text) || ""}`.trim(),
    section: gh(s, a, (m == null ? void 0 : m.source.page) ?? l),
    point: d
  };
}
function vh(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Me}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(Me)) || 0, i = (o.closest(`[${Pe}]`) ?? o).getAttribute(Pe) === "translated" ? "translated" : "source", l = o.querySelector("canvas");
    if (a && l) return { page: a, pane: i, canvas: l, slot: o };
  }
  return null;
}
function wh({ onDone: e, onCancel: t }) {
  const [n, r] = x(null), o = A(null), a = A(null);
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
      return vh(l, c);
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
        const d = Of(c.canvas.getBoundingClientRect(), u, { x: l.clientX, y: l.clientY });
        d && e({ page: c.page, pane: c.pane, region: d, canvas: c.canvas, point: { x: u.x, y: u.y, target: c.slot } });
      },
      children: [
        /* @__PURE__ */ p("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ p("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const Yo = 5e4, Sh = 2e4;
function Kn(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function tv(e, t) {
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
function kh(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function Ih(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function nv(e, t) {
  var r;
  const n = Ih(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function rv(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function Eh(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Ph(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Ph(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Rh(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = Eh(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: kh(o.selection, n),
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
    { ...i, role: "user", text: Kn(e.question.text, Yo), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: Kn(e.answer.text, Yo),
      thought: e.answer.thought ? Kn(e.answer.thought, Sh) : null,
      usage: l,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function xh(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function Ah(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function Nh(e, t) {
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
const Lh = 50, Ks = 2, Vn = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function Ch() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function Zo(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function $h({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = x(!1), [i, l] = x(Vn), [c, u] = x(!1), [d, f] = x(""), [m, g] = x("idle"), [h, y] = x(null), [v, S] = x([]), b = _((O) => {
    y(O), S([]);
  }, []), w = _((O) => S((V) => [...V, O].slice(-Ks)), []), [T, E] = x(() => /* @__PURE__ */ new Map()), M = A(/* @__PURE__ */ new Set()), P = A(/* @__PURE__ */ new Map()), L = (O) => {
    if (!O) return null;
    const V = P.current.get(O);
    return V || ($.current.records.some((K) => K.message_id === O) ? O : null);
  }, $ = A(i);
  $.current = i;
  const I = A(t);
  I.current = t;
  const k = A(0), R = _(async (O, V, K, pe = []) => {
    if (!r) return;
    const ie = await r.messages(O.conversation_id, { limit: Lh, ...K ? { beforeSeq: K } : {} }), X = [...ie.messages, ...pe];
    k.current += 1;
    const ke = {
      conversation: O,
      main: V ?? O,
      records: X,
      compactions: ie.compactions || [],
      hasMore: ie.has_more,
      key: `${O.conversation_id}:${k.current}`,
      initial: Rh(X, ie.compactions || [], I.current.documentId)
    };
    $.current = ke, l(ke);
  }, [r]), C = _(async () => {
    s(!0);
    const O = $.current.conversation;
    if (!(!r || (O == null ? void 0 : O.kind) === "main" && O.status !== "archived")) {
      u(!0), f("");
      try {
        const V = await r.main(I.current.documentId || void 0);
        await R(V, V);
      } catch (V) {
        f(V instanceof Error ? V.message : String(V));
      } finally {
        u(!1);
      }
    }
  }, [r, R]), z = _((O) => {
    b(O), C();
  }, [C]), j = A(t.documentId);
  D(() => {
    j.current !== t.documentId && (j.current = t.documentId, $.current = Vn, l(Vn), b(null), E(/* @__PURE__ */ new Map()), P.current.clear(), a && C());
  }, [t.documentId, a, C]);
  const U = _(async () => {
    const O = $.current, V = O.records[0];
    if (!(!O.conversation || !V || !O.hasMore)) {
      u(!0);
      try {
        await R(O.conversation, O.main, V.seq, O.records);
      } finally {
        u(!1);
      }
    }
  }, [R]), re = _(async (O) => {
    const V = () => $.current.records.some((K) => K.message_id === O);
    for (let K = 0; K < 20 && !V() && $.current.hasMore; K += 1) await U();
    for (const [K, pe] of P.current) if (pe === O) return K;
    return V() ? O : null;
  }, [U]), se = _(async (O) => {
    const K = $.current.conversation;
    if (!r || !K) return;
    for (const G of O.memoryIds) M.current.add(G);
    let pe = O.memoryIds;
    if (!pe.length && o && O.startedAt) {
      const G = Ah(
        await o.list({ source_conversation_id: K.conversation_id, created_after: xh(O.startedAt) }).catch(() => []),
        M.current
      );
      for (const Te of G) M.current.add(Te.id);
      pe = G.map((Te) => Te.id);
      const ge = O.answerId;
      G.length && ge && E((Te) => new Map(Te).set(ge, G));
    }
    const ie = Mh({ ...O, memoryIds: pe }, I.current.documentId, Ch(), L(O.editedFrom));
    let X;
    try {
      X = await r.append(K.conversation_id, ie);
    } catch (G) {
      if (K.kind !== "side" || !/ask_conversation_not_open/.test(Zo(G))) throw G;
      await r.reopen(K.conversation_id), X = await r.append(K.conversation_id, ie);
    }
    const [ke, Ne] = X.messages;
    O.questionId && ke && P.current.set(O.questionId, ke.message_id), O.answerId && Ne && P.current.set(O.answerId, Ne.message_id), l((G) => {
      var ge;
      return ((ge = G.conversation) == null ? void 0 : ge.conversation_id) === K.conversation_id ? { ...G, conversation: X.conversation, records: [...G.records, ...X.messages] } : G;
    }), n == null || n(X.messages), X.compaction_due && K.kind === "main" && r.compact(K.conversation_id).catch(() => {
    });
  }, [r, o, n]), oe = _(async (O) => {
    const V = $.current.conversation, K = L(O);
    if (!r || !V || !K) return null;
    try {
      await r.supersede(V.conversation_id, K);
    } catch (X) {
      if (!/ask_message_superseded/.test(Zo(X))) throw X;
    }
    const pe = $.current.records.find((X) => X.message_id === K), ie = $.current.records.findIndex((X) => X.message_id === K);
    return l((X) => ({ ...X, records: X.records.map((ke, Ne) => Ne >= ie && ie >= 0 && !ke.superseded_at ? { ...ke, superseded_at: "now" } : ke) })), (pe == null ? void 0 : pe.selection) ?? null;
  }, [r]), he = _((O) => {
    se(O).catch((V) => f(`这一轮没存上：${V instanceof Error ? V.message : String(V)}`));
  }, [se]), le = _(async (O) => {
    var pe;
    const V = $.current, K = V.main;
    if (!(!r || !K || ((pe = V.conversation) == null ? void 0 : pe.kind) !== "main")) {
      f("");
      try {
        const ie = Nh(V.records, O), X = await r.fork({
          parent_id: K.conversation_id,
          ...ie ? { forked_from_message_id: ie } : {},
          title: _h(O.text),
          ...I.current.documentId ? { document_id: I.current.documentId } : {}
        });
        await R(X, K);
      } catch (ie) {
        f(`开不了副对话：${ie instanceof Error ? ie.message : String(ie)}`);
      }
    }
  }, [r, R]), Se = _(async (O) => {
    const V = $.current.main;
    if (r)
      try {
        await R(await r.get(O), V);
      } catch (K) {
        f(`打不开副对话：${K instanceof Error ? K.message : String(K)}`);
      }
  }, [r, R]), fe = _(async () => {
    const O = $.current.main;
    O && await R(O, O).catch(() => {
    });
  }, [R]), de = _(async () => {
    const O = $.current.conversation;
    if (!(!r || (O == null ? void 0 : O.kind) !== "side")) {
      g("busy");
      try {
        await r.close(O.conversation_id), g("idle"), await fe();
      } catch {
        g("failed");
      }
    }
  }, [r, fe]), me = _(async () => r != null && r.archived ? r.archived(I.current.documentId) : [], [r]), xe = _(async (O) => {
    f(""), b(null);
    try {
      await R(O, $.current.main);
    } catch (V) {
      f(`打不开这个对话：${V instanceof Error ? V.message : String(V)}`);
    }
  }, [R, b]), ue = _(async () => {
    const O = $.current.main;
    if (!r || !O) return;
    await r.archive(O.conversation_id);
    const V = await r.main(I.current.documentId || void 0);
    await R(V, V);
  }, [r, R]);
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
    ask: z,
    close: _(() => s(!1), []),
    loadEarlier: U,
    locate: re,
    onTurn: he,
    rewrite: oe,
    fork: le,
    openSide: Se,
    backToMain: fe,
    closeSide: de,
    archiveMain: ue,
    listArchived: me,
    viewArchived: xe,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function Qo(e, t, n) {
  var l;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((l = r == null ? void 0 : r.item_ids) == null ? void 0 : l[0]) ?? null, i = Th({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function Dh({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = x([]), s = A(0), i = A(r);
  i.current = r;
  const l = () => (s.current += 1, s.current);
  D(() => {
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
const Oh = Da(() => import("./ReaderAskPanel-D7pXWLSM.js"));
function zh({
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
  const b = W(() => ({ documentId: t, jobId: n, versionId: r }), [t, n, r]), w = _((F, q, te) => {
    const we = F ? o.find((Be) => Be.itemId === F) : null, Ce = we ? ht(we, a, q) : null, Oe = Ce && Ce.box.page === te ? ut(Ce, 1, 1) : null;
    return Oe ? { x: Oe.left, y: Oe.top } : null;
  }, [o, a]), T = Dh({ port: e, documentId: t, resetKey: l, pointOf: w }), E = $h({ port: e, book: b, onAppended: T.addRecords }), [M, P] = x(null), L = _(
    (F, q, te, we) => bh({
      pageElement: (F == null ? void 0 : F.closest(`[${Me}]`)) ?? null,
      clientX: q,
      clientY: te,
      itemId: i(),
      selection: we,
      regions: o,
      bookmarks: s,
      metadata: a
    }),
    [i, o, s, a]
  ), $ = _(() => {
    var q;
    const F = Xo(((q = globalThis.getSelection) == null ? void 0 : q.call(globalThis)) ?? null);
    return !F.text || !F.element || !F.rect ? null : L(F.element, F.rect.left + F.rect.width / 2, F.rect.top + F.rect.height / 2, F.text);
  }, [L]), [I, k] = x(null), [R, C] = x(null), z = A({ visible: E.visible, pending: E.pending, legacy: M });
  z.current = { visible: E.visible, pending: E.pending, legacy: M };
  const j = _((F) => {
    const { visible: q, pending: te, legacy: we } = z.current;
    if (q && !we && te && !Fh(te, F)) {
      k(F);
      return;
    }
    k(null), P(null), E.ask(F);
  }, [E.ask]);
  D(() => {
    (!E.pending || !E.visible) && k(null);
  }, [E.pending, E.visible]);
  const U = W(() => I ? {
    label: Bh(I),
    replace: () => {
      k(null), E.setPending(I);
    },
    ...E.extras.length < Ks ? {
      add: () => {
        k(null), E.addExtra(I);
      }
    } : {},
    dismiss: () => k(null)
  } : null, [I, E.extras.length, E.setPending, E.addExtra]);
  D(() => {
    if (!e) return;
    const F = (q) => {
      var Ce;
      if (q.key !== "?" || q.metaKey || q.ctrlKey || q.altKey || q.defaultPrevented) return;
      const te = q.target;
      if ((Ce = te == null ? void 0 : te.closest) != null && Ce.call(te, "input, textarea, select, [contenteditable='true']")) return;
      const we = $();
      we && (q.preventDefault(), q.stopImmediatePropagation(), j(we));
    };
    return window.addEventListener("keydown", F, !0), () => window.removeEventListener("keydown", F, !0);
  }, [e, $, j]);
  const re = A(m);
  re.current = m;
  const se = A(g);
  se.current = g;
  const oe = _(async ({ page: F, pane: q, region: te, canvas: we }) => {
    var Be;
    const Ce = re.current[q] ?? (q === "translated" ? await ((Be = se.current) == null ? void 0 : Be.call(se)) ?? null : null);
    let Oe;
    if (Ce)
      Oe = await zf(Ce, F, te);
    else {
      const B = we ?? document.querySelector(`[${Pe}="${q}"] [${Me}="${F}"] canvas`);
      if (!B) throw new Error(`第 ${F} 页还没画出来，翻到那一页再试`);
      Oe = await Ff(B, te);
    }
    return new File([Oe], Bf(F, te), { type: "image/png" });
  }, []), [he, le] = x(null), Se = A(E.pending);
  Se.current = E.pending;
  const fe = W(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ p(rl, { size: 15, "aria-hidden": !0 }),
    run: () => {
      const F = Se.current, q = (F == null ? void 0 : F.pane) || (y === "translated" ? "translated" : "source");
      return oe({ page: (F == null ? void 0 : F.page) || h() || 1, pane: q, region: Cn });
    }
  }], [oe, h, y]), [de, me] = x(!1), [xe, ue] = x(""), O = _(async (F) => {
    me(!1), ue("");
    try {
      const q = await oe(F), te = L(F.point.target, F.point.x, F.point.y, "");
      le((we) => ({ id: ((we == null ? void 0 : we.id) || 0) + 1, files: [q] })), te ? j({ ...te, itemId: null, sourceText: "", translatedText: "" }) : E.openMain();
    } catch (q) {
      ue(q instanceof Error ? q.message : String(q));
    }
  }, [oe, L, j]), V = _(() => me(!1), []), K = _(() => {
    ue(""), me((F) => !F);
  }, []), pe = _(async (F) => {
    if (F.threadId && (e != null && e.threads) && t) {
      try {
        const te = await e.threads.get(t, F.threadId);
        P({ anchor: te.anchor || F.anchor, messages: te.messages || [], mark: F });
      } catch {
        P({ anchor: F.anchor, messages: [], mark: F });
      }
      return;
    }
    P(null), await E.openMain();
    const q = F.messageId ? await E.locate(F.messageId) : null;
    q && C((te) => ({ id: q, serial: ((te == null ? void 0 : te.serial) || 0) + 1 }));
  }, [e, t, E.openMain, E.locate]), ie = _((F) => {
    var we;
    if (!e) return [];
    const q = Xo(((we = globalThis.getSelection) == null ? void 0 : we.call(globalThis)) ?? null), te = L(F.target, F.clientX, F.clientY, q.element ? q.text : "");
    return te ? [{
      key: "ask",
      label: te.selection ? "问这段" : "在这里提问",
      hint: te.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: te.selection ? "提问" : void 0,
      onSelect: () => j(te)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        ue(""), me(!0);
      }
    }] : [];
  }, [e, L, j]), X = M ? {
    anchor: M.anchor,
    messages: M.messages,
    onClose: () => P(null),
    onDelete: e != null && e.threads && M.mark.threadId ? () => {
      e.threads.remove(t, M.mark.threadId).catch(() => {
      }), T.removeMark(M.mark.key), P(null);
    } : void 0
  } : null, ke = W(() => d ? (F, q) => {
    d(F, q ?? void 0), requestAnimationFrame(() => f(F, "translated"));
  } : null, [d, f]), Ne = _((F) => Rs(o, F), [o]), [G, ge] = x(0), Te = _(({ mode: F, width: q }) => {
    ge(F === "dock" ? Math.round(q) : 0);
  }, []), H = !E.persistent || !!E.view.conversation || !!E.error, [ae, ce] = x(0);
  D(() => {
    if (!E.visible) return;
    ce(h());
    let F = 0;
    const q = () => {
      window.clearTimeout(F), F = window.setTimeout(() => ce(h()), 200);
    };
    return document.addEventListener("scroll", q, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", q, { capture: !0 }), window.clearTimeout(F);
    };
  }, [E.visible, h]);
  const _e = e && (E.visible && H || M) ? /* @__PURE__ */ p($a, { fallback: null, children: /* @__PURE__ */ p(
    Oh,
    {
      port: e,
      jobId: n,
      book: b,
      ask: E,
      legacy: X,
      onShowSelection: ({ page: F, pane: q }) => c(F, q),
      onJumpToPage: (F) => c(F),
      pageCount: u,
      onLayout: Te,
      dockTaken: v !== null,
      dockHost: S,
      onEditBlock: ke,
      canEditBlock: Ne,
      attachTools: fe,
      attachRequest: he,
      reading: ae > 0 ? { page: ae, pane: y === "translated" ? "translated" : "source" } : null,
      contextOffer: U,
      focusMessage: R
    }
  ) }) : null, Le = de || xe ? /* @__PURE__ */ N(Re, { children: [
    de ? /* @__PURE__ */ p(wh, { onDone: (F) => void O(F), onCancel: V }) : null,
    xe ? /* @__PURE__ */ N("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => ue(""), children: [
      "截图没成：",
      xe
    ] }) : null
  ] }) : null, Ae = E.visible && H || !!M, Ke = E.close, je = _(() => {
    if (Ae) {
      P(null), Ke();
      return;
    }
    E.openMain();
  }, [Ae, Ke, E.openMain]);
  return { marks: T.marks, onMark: pe, menuItems: ie, panel: _e, overlay: Le, cropping: de, toggleCrop: K, open: E.openMain, toggle: je, showing: Ae, reserveRight: Ae ? G : 0, enabled: !!e };
}
function Fh(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function Bh(e) {
  const t = [...e.selection].length;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : "这一块"}`;
}
const Hh = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function jh() {
  const e = $t(), t = W(() => {
    try {
      return rt().ask ?? null;
    } catch {
      return null;
    }
  }, []), n = zh({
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
  }), { marks: r, onMark: o, menuItems: a, panel: s, overlay: i, cropping: l, toggleCrop: c, enabled: u, toggle: d, showing: f, reserveRight: m } = n, g = W(() => u ? {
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
      Icon: ol,
      place: "bottom",
      pressed: l,
      onClick: c
    }],
    menuItems: a,
    pageLayer: r.length ? ({ page: h, height: y }) => /* @__PURE__ */ p(th, { marks: r, page: h, height: y, onOpen: o }) : void 0,
    shortcuts: Hh,
    reserveRight: m,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: l
  } : {}, [u, a, r, o, d, f, m, l, c]);
  return sn(g), /* @__PURE__ */ N(Re, { children: [
    s,
    i
  ] });
}
const Uh = { id: "ask", title: "提问", Component: jh };
function lr() {
  try {
    return rt().translationVersions ?? null;
  } catch {
    return null;
  }
}
function Wh(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function Kh(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function Vh(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function qh({ documentId: e, jobId: t }) {
  const [n, r] = x([]), [o, a] = x(null);
  D(() => {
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
  const s = Kh(n, t, o);
  return W(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function Jh({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = x(null), [s, i] = x(""), [l, c] = x(""), u = A(0);
  D(() => {
    u.current += 1, a(null), i(""), c("");
  }, [e, t]);
  const d = _((g) => {
    const h = lr(), y = n.find((S) => S.versionId === g);
    if (!h || !y || !e) return;
    const v = ++u.current;
    i(g), c(""), (async () => {
      const S = rt(), b = await h.resolveJob(e, g);
      if (!b) throw new Error("这一份还没有能读的译文。");
      const w = await S.loadReaderPayload(b, { includeOptionalArtifacts: !0 }), T = S.resolveReaderTranslatedPdfUrl(w.jobPayload, w.manifestPayload);
      if (!T) throw new Error("这一份没有译文 PDF。");
      return { versionId: g, name: y.name, jobId: b, url: T, regions: Wh(za(w.regionsPayload)) };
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
    h && ((v = globalThis.history) == null || v.replaceState(globalThis.history.state, "", Vh(h, o.jobId))), a(null);
  }, [o, e]);
  return W(() => ({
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
function Gh(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: al,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ p(Im, { compare: e, onDone: t })
  } : null;
}
function Xh(e) {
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
function Yh() {
  var i;
  const e = $t(), t = Jh({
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
    const l = Gh(t);
    return { toolbarItems: l ? [l] : [], comparedDocument: Xh(t) };
  }, [t]);
  return sn(s), null;
}
const Zh = { id: "compare", title: "对比版本", Component: Yh }, Qh = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', pn = 1.5;
function ep(e, t) {
  const n = He(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function tp(e) {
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
function np({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: l } = W(() => {
    var f;
    const c = [];
    let u = 0;
    const d = [...r].sort((m, g) => (m.readingOrder ?? 0) - (g.readingOrder ?? 0));
    for (const m of d) {
      const g = ep(m, a);
      if (!g) continue;
      const h = ht(m, o, "source");
      if (!h || h.box.page !== e) continue;
      const y = ut(h, t, n);
      !y || y.width < 2 || y.height < 2 || (!u && ((f = h.pageSize) != null && f.width) && (u = t / h.pageSize.width), c.push({
        order: c.length,
        item: {
          itemId: m.itemId,
          translatedText: g.content,
          status: "html",
          kind: g.kind,
          sourceText: m.source.text || "",
          typography: a === "source" && g.kind !== "display_formula" ? { font_family: Qh } : void 0,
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
const rp = [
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
function op() {
  var E;
  const e = $t(), [t, n] = x(null), [r, o] = x(0), [a, s] = x(!1), i = W(() => tp(e.regions), [e.regions]), l = vc(e.jobId, t === "translated"), c = l.status === "ready" ? l : null, { generateNow: u } = l, d = l.status === "unavailable" ? l : null, f = l.status === "generating", m = ((E = c == null ? void 0 : c.source.background) == null ? void 0 : E.url) || "", [g, h] = x(null);
  D(() => {
    if (h(null), !m) return;
    const M = new AbortController();
    return ts(m, M.signal).then((P) => {
      !M.signal.aborted && P && h(P);
    }).catch((P) => {
      M.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", P);
    }), () => M.abort();
  }, [m]);
  const y = !e.sourceOnly, { metadata: v, visibleMode: S, setWorkspace: b, translatedPane: w } = e, T = W(() => {
    const M = (P) => {
      n(P), o(Date.now()), P && S === "translated" && b("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? c ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: sl,
        pressed: !!t,
        popup: (P) => /* @__PURE__ */ N("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          rp.filter((L) => L.value !== "translated" || y).map((L) => /* @__PURE__ */ p(
            Z,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === L.value,
              title: L.hint,
              onClick: () => {
                M(L.value), P();
              },
              children: L.label
            },
            L.label
          )),
          t === "translated" && d ? /* @__PURE__ */ N(Re, { children: [
            /* @__PURE__ */ p("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ N("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              ea[d.reason] || ea.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ p(
              Z,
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
          t === "translated" && f ? /* @__PURE__ */ N(Re, { children: [
            /* @__PURE__ */ p("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ p("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          w.canHtml ? /* @__PURE__ */ N(Re, { children: [
            /* @__PURE__ */ p("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ p(
              Z,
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
          c ? /* @__PURE__ */ N(Re, { children: [
            /* @__PURE__ */ p("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ p(
              Z,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": a,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  s((L) => !L), t || M("translated"), P();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ p("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: P, width: L, height: $, pane: I, active: k }) => !k || I !== "source" ? null : t === "translated" && c ? /* @__PURE__ */ p(
        Cr,
        {
          source: c.source,
          page: P,
          width: L,
          height: $,
          fontFamily: c.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: g
        }
      ) : /* @__PURE__ */ p(
        np,
        {
          page: P,
          width: L,
          height: $,
          regions: i.get(P) ?? [],
          metadata: v,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, v, y, S, b, c, a, d, f, u, g, w]);
  return sn(T), null;
}
const ap = { id: "html-page", title: "HTML 页", Component: op }, Vs = [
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
function sp(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(cr + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(cr + e);
    } catch {
    }
}
function ip(e, t, n, r, o, a) {
  const s = na * na;
  return e.filter((i) => qs(i, t, n) && i.points.some(([l, c]) => (l - r) ** 2 + ((c - o) * a) ** 2 <= s)).map((i) => i.id);
}
function qs(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function lp(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function cp(e) {
  const [t, n] = x(null), [r, o] = x(Vs[0].key), [a, s] = x(() => ra(e)), i = A(a), l = A([]);
  D(() => {
    const h = ra(e);
    i.current = h, s(h), l.current = [];
  }, [e]);
  const c = _((h) => {
    i.current = h, s(h), sp(e, h);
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
  return W(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, erase: f, undo: g, clearPage: m }),
    [t, r, a, d, f, g, m]
  );
}
const up = [
  { tool: "pen", label: "画笔", Icon: Tn },
  { tool: "highlighter", label: "荧光笔", Icon: il },
  { tool: "eraser", label: "橡皮", Icon: ll }
];
function dp(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function fp({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ N(Re, { children: [
    up.map(({ tool: o, label: a, Icon: s }) => /* @__PURE__ */ p(
      Z,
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
    Vs.map((o) => /* @__PURE__ */ p(
      Z,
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
    /* @__PURE__ */ p(Z, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ p(cl, { size: 17, strokeWidth: 2, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ p(
      Z,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ p(ul, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ p(
      Z,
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
  return /* @__PURE__ */ p("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ p(fp, { ink: e, page: t, onPick: n }) });
}
function mp(e) {
  const t = A(e);
  t.current = e, D(() => {
    const n = (r) => {
      if (dp(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const hp = "reader-ink-layer";
function pp(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function aa({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ p(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: pp(e.points, t, n),
      style: { stroke: `var(--${e.color})`, strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function gp({ page: e, pane: t, width: n, height: r, ink: o }) {
  const [a, s] = x(null), i = A(!1), l = o.strokes.filter((h) => qs(h, e, t)), c = !!o.tool;
  if (!c && !l.length) return null;
  const u = (h) => {
    const y = h.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (h.clientX - y.left) / Math.max(1, y.width))),
      Math.min(1, Math.max(0, (h.clientY - y.top) / Math.max(1, y.height)))
    ];
  }, d = (h, y) => o.erase(ip(o.strokes, e, t, h, y, r / Math.max(1, n))), f = (h) => {
    if (!o.tool || h.button !== 0) return;
    h.preventDefault(), h.stopPropagation(), h.currentTarget.setPointerCapture(h.pointerId), i.current = !0;
    const [y, v] = u(h);
    o.tool === "eraser" ? d(y, v) : s([[y, v]]);
  }, m = (h) => {
    if (!i.current || !o.tool) return;
    h.stopPropagation();
    const [y, v] = u(h);
    o.tool === "eraser" ? d(y, v) : s((S) => S ? lp(S, y, v) : [[y, v]]);
  }, g = (h) => {
    i.current && (i.current = !1, h.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: o.color, width: ta[o.tool], points: a }), s(null));
  };
  return /* @__PURE__ */ N(
    "svg",
    {
      className: hp,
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
const yp = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function bp(e) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Tn,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ N("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ p(Tn, { ...$e }),
        /* @__PURE__ */ p("span", { className: "reader-ink-dot", style: { background: `var(--${e.color})` } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (t) => /* @__PURE__ */ p(oa, { ink: e, onPick: t })
    }],
    menuSection: ({ page: t, close: n }) => /* @__PURE__ */ p(oa, { ink: e, page: t, onPick: n }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: t, pane: n, width: r, height: o, active: a }) => a ? /* @__PURE__ */ p(gp, { page: t, pane: n, width: r, height: o, ink: e }) : null,
    takesPointer: !!e.tool,
    shortcuts: yp
  };
}
function vp() {
  const e = $t(), t = cp(e.resetKey);
  mp(t);
  const n = W(() => bp(t), [t]);
  return sn(n), null;
}
const wp = { id: "ink", title: "画笔", Component: vp };
function Sp(e) {
  const t = A(!1);
  return e && (t.current = !0), t.current;
}
const Tp = Da(() => import("./ReaderMarkdownPanel-20JaP22r.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), Js = { id: "markdown", label: "Markdown", short: "MD", Icon: dl, needsJob: !0 };
function kp() {
  const e = $t(), t = e.activePanel === Js.id;
  if (!Sp(t)) return null;
  const r = /* @__PURE__ */ p($a, { fallback: null, children: /* @__PURE__ */ p(Tp, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? kl(r, e.panelHost) : r;
}
const Ip = {
  id: "markdown",
  title: "Markdown",
  Component: kp,
  panels: [Js]
}, Gs = "reader-xref", ur = "data-xref", Vt = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, Ep = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${Vt})`), Pp = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function dr(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function Rp(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function Mp(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function xp(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const l = He(i);
    return l === "figure" || l === "table" || l === "formula";
  }, a = (i) => {
    const l = [];
    for (let c = t + i; o(e[c]) && l.length < 40; c += i) l.push(e[c]);
    return i < 0 ? l.reverse() : l;
  }, s = a(n === "table" ? 1 : -1);
  return s.length ? s : a(n === "table" ? -1 : 1);
}
function Ap(e, t, n) {
  return (e.find((o) => He(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function Np(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = He(r), s = Mp(r);
    if (a === "formula") {
      for (const g of s.matchAll(Pp)) {
        const h = dr(g[1]);
        h && n({ key: `equation:${h}`, kind: "equation", label: h, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = Ep.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const c = Rp(i[1]), u = dr(i[2]), d = xp(e, o, c), f = [...d.map((g) => g.itemId), r.itemId], m = new Map(e.map((g, h) => [g.itemId, h]));
    f.sort((g, h) => (m.get(g) ?? 0) - (m.get(h) ?? 0)), n({ key: `${c}:${u}`, kind: c, label: u, itemId: Ap(d, r, c), itemIds: f, captionId: r.itemId });
  }), t;
}
const _p = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${Vt})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${Vt})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${Vt})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${Vt})\s*[）)]`, "g"), kind: () => "equation" }
];
function Lp(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of _p) {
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
function Cp(e, t) {
  return Lp(e, t).map((n) => ({ start: n.start, end: n.end, className: Gs, attrs: { [ur]: n.key } }));
}
const $p = { figure: "图", table: "表", equation: "式" };
function sa(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${$p[e.kind]} ${e.label}`;
}
const ia = { figure: "图", table: "表", formula: "公式", text: "文字" }, ot = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function Dp(e, t, n) {
  const r = ht(e, t, n), o = r ? ut(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = _s({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function Op(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, l = null;
  for (const u of e) {
    const d = ht(u, t, n), f = d ? ut(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, l = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !l) return null;
  const c = _s({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: c, aspect: c.height * l.height / Math.max(1e-6, c.width * l.width) };
}
function zp(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function Fp(e, t) {
  const n = (o) => {
    const a = He(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function Bp({
  itemId: e,
  regions: t,
  metadata: n,
  documents: r,
  panes: o,
  translatedLayout: a = null,
  onNavigate: s,
  onClose: i
}) {
  var $;
  const l = t.find((I) => I.itemId === e) ?? null, c = W(() => l ? Fp(t, l) : [], [t, l]), u = l ? c.indexOf(l) : -1, [d, f] = x(ot.indexOf(1)), m = ot[d], g = A(null), [h, y] = x(0);
  Fe(() => {
    const I = g.current;
    if (!I) return;
    const k = () => y(I.clientWidth);
    k();
    const R = typeof ResizeObserver == "function" ? new ResizeObserver(k) : null;
    return R == null || R.observe(I), () => R == null ? void 0 : R.disconnect();
  }, []);
  const v = _((I) => {
    const k = c[u + I];
    k && s(k.itemId);
  }, [c, u, s]);
  D(() => {
    const I = (k) => {
      if (k.key === "Escape")
        k.preventDefault(), i();
      else if (k.key === "ArrowLeft")
        k.preventDefault(), v(-1);
      else if (k.key === "ArrowRight")
        k.preventDefault(), v(1);
      else if (k.key === "+" || k.key === "=")
        k.preventDefault(), f((R) => Math.min(ot.length - 1, R + 1));
      else if (k.key === "-" || k.key === "_")
        k.preventDefault(), f((R) => Math.max(0, R - 1));
      else if (k.key === "0")
        k.preventDefault(), f(ot.indexOf(1));
      else
        return;
      k.stopPropagation();
    };
    return window.addEventListener("keydown", I, !0), () => window.removeEventListener("keydown", I, !0);
  }, [i, v]), D(() => {
    const I = g.current;
    if (!I) return;
    const k = (R) => {
      !R.ctrlKey && !R.metaKey || (R.preventDefault(), f((C) => Math.max(0, Math.min(ot.length - 1, C + (R.deltaY < 0 ? 1 : -1)))));
    };
    return I.addEventListener("wheel", k, { passive: !1 }), () => I.removeEventListener("wheel", k);
  }, []);
  const S = A(null);
  if (!l) return null;
  const b = He(l), w = o.map((I) => ({
    pane: I,
    pdf: (I === "translated" && a ? r.source : r[I]) ?? null,
    where: Dp(l, n, I)
  })).filter((I) => !!(I.pdf && I.where)), T = 16, E = typeof window > "u" ? 800 : window.innerHeight, M = Math.min(880, E * 0.9) - 56 - 32 - (w.length > 1 ? 26 : 0), P = w.length ? zp(Math.max(120, (h - T * (w.length - 1) - 32) / w.length), M, w.map((I) => I.where.aspect)) : 0, L = (($ = w[0]) == null ? void 0 : $.where.page) ?? l.source.page;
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
          /* @__PURE__ */ p(ft, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((I) => Math.max(0, I - 1)), children: /* @__PURE__ */ p(qa, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ N(Z, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(ot.indexOf(1)), children: [
            Math.round(m * 100),
            "%"
          ] }),
          /* @__PURE__ */ p(ft, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === ot.length - 1, onClick: () => f((I) => Math.min(ot.length - 1, I + 1)), children: /* @__PURE__ */ p(Ja, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ p(ft, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ p(vt, { size: 16, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ p(
        "div",
        {
          ref: g,
          className: "reader-zoom-body",
          onPointerDown: (I) => {
            const k = g.current;
            !k || I.button !== 0 || (S.current = { x: I.clientX, y: I.clientY, left: k.scrollLeft, top: k.scrollTop }, k.setPointerCapture(I.pointerId));
          },
          onPointerMove: (I) => {
            const k = g.current, R = S.current;
            !k || !R || (k.scrollLeft = R.left - (I.clientX - R.x), k.scrollTop = R.top - (I.clientY - R.y));
          },
          onPointerUp: () => {
            S.current = null;
          },
          children: w.length && h ? /* @__PURE__ */ p("div", { className: "reader-zoom-columns", style: { gap: T }, children: w.map(({ pane: I, pdf: k, where: R }) => /* @__PURE__ */ N("figure", { className: "reader-zoom-column", children: [
            w.length > 1 ? /* @__PURE__ */ p("figcaption", { children: I === "source" ? "原文" : "译文" }) : null,
            I === "translated" && a ? /* @__PURE__ */ p(Xs, { layout: a, pdf: k, where: R, cssWidth: P * m }) : /* @__PURE__ */ p(
              Ln,
              {
                className: "reader-zoom-canvas",
                pdf: k,
                page: R.page,
                region: R.fraction,
                cssWidth: P * m,
                label: `${I === "source" ? "原文" : "译文"}第 ${R.page} 页`
              }
            )
          ] }, I)) }) : /* @__PURE__ */ p("p", { className: "reader-zoom-empty", children: h ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Xs({ layout: e, pdf: t, where: n, cssWidth: r }) {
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
const Hp = 380, jp = 320, Tt = 8;
function Up(e, t, n) {
  const r = Math.max(Tt, Math.min(e.left, n.width - t.width - Tt)), o = e.bottom + Tt, a = o + t.height <= n.height - Tt ? o : Math.max(Tt, e.top - Tt - t.height);
  return { left: r, top: a };
}
function Wp({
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
    const g = m === "translated" && !r.translated ? o : null, h = g ? r.source : r[m], y = h ? Op(a, n, m) : null;
    if (h && y) {
      i = { pdf: h, where: y, layout: g };
      break;
    }
  }
  if (!i) return null;
  const l = Math.round(Math.min(Hp, jp / Math.max(0.05, i.where.aspect))), c = Math.round(l * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = Up(e.anchor, { width: Math.max(l, 160) + 16, height: c + 16 }, u);
  return /* @__PURE__ */ N("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ N("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ p("span", { children: sa(e.target) }),
      /* @__PURE__ */ N("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ p(Xs, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: l }) : /* @__PURE__ */ p(Ln, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: l, label: sa(e.target) })
  ] });
}
const Kp = 250;
function Vp(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function qp(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function Jp(e) {
  var n;
  const t = e;
  return !!((n = t == null ? void 0 : t.closest) != null && n.call(t, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function Gp({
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
  D(() => {
    if (!e) return;
    const m = (b) => {
      var w, T;
      return (T = (w = b.target) == null ? void 0 : w.closest) == null ? void 0 : T.call(w, `.${Gs}`);
    }, g = () => {
      c.current != null && window.clearTimeout(c.current), c.current = null;
    }, h = (b) => {
      var M;
      const w = m(b);
      if (!w) return;
      const T = u.current.index.get(w.getAttribute(ur) || "");
      if (!T) return;
      const E = ((M = w.closest("[data-reader-pane]")) == null ? void 0 : M.getAttribute("data-reader-pane")) || u.current.primaryPane;
      g(), c.current = window.setTimeout(() => {
        const P = w.getBoundingClientRect();
        a({ target: T, pane: E, anchor: { left: P.left, top: P.top, right: P.right, bottom: P.bottom } });
      }, Kp);
    }, y = (b) => {
      const w = m(b);
      !w || w.contains(b.relatedTarget) || (g(), a(null));
    }, v = (b) => {
      var P, L;
      const w = m(b);
      if (!w || b.button !== 0 || b.metaKey || b.ctrlKey || b.shiftKey || `${((P = window.getSelection) == null ? void 0 : P.call(window)) || ""}`.trim()) return;
      const T = u.current.index.get(w.getAttribute(ur) || "");
      if (!T) return;
      b.preventDefault(), b.stopPropagation(), g(), a(null);
      const E = ((L = w.closest("[data-reader-pane]")) == null ? void 0 : L.getAttribute("data-reader-pane")) || u.current.primaryPane, M = d();
      M && i(($) => Vp($, M)), u.current.follow(T, E);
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
    const h = qp(l.current, g, m);
    if (!h) return !1;
    const { shellEl: y, primaryPane: v } = u.current;
    return _t(y, h.to, "auto", v) ? (i(h.history), !0) : !1;
  }, [d]);
  return D(() => {
    const m = (g) => {
      if (!g.altKey || g.metaKey || g.ctrlKey || g.shiftKey || g.defaultPrevented || g.key !== "ArrowLeft" && g.key !== "ArrowRight" || Jp(g.target)) return;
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
const Xp = [
  { keys: "Alt+←", desc: "点了引用跳过去以后，回到原处" },
  { keys: "Alt+→", desc: "再跳回去" }
];
function Yp() {
  const e = $t(), t = W(() => Np(e.regions), [e.regions]), { jumpToBlock: n } = e, r = _((s, i) => n(s.itemId, i), [n]), o = Gp({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = W(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => Cp(s, t) : void 0,
    shortcuts: Xp
  }), [t]);
  return sn(a), /* @__PURE__ */ N(Re, { children: [
    o.preview ? /* @__PURE__ */ p(Wp, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ N(Z, { className: "reader-xref-back", title: "回到跳之前读到的地方（Alt+←）", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ p(fl, { size: 14, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const Zp = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: Yp }, Or = [wp, Ip, Zh, Zp, Uh, ap];
function zr(e = Or) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function Qp(e) {
  const t = qe(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ p(Re, { children: (e.tabs ?? zr()).map(({ id: s, label: i, Icon: l, needsJob: c }) => {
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
        children: /* @__PURE__ */ p(l, { className: "reader-close-home-icon", ...$e, "aria-hidden": !0 })
      },
      s
    );
  }) });
}
function eg(e) {
  const t = qe(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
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
function tg(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function ng(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function rg(e) {
  return e / 100 * window.innerHeight;
}
function og(e) {
  return e / 100 * window.innerWidth;
}
function ag(e) {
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
  const [o, a] = ag(n);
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
      r = ng(t, o);
      break;
    }
    case "em": {
      r = tg(t, o);
      break;
    }
    case "vh": {
      r = rg(o);
      break;
    }
    case "vw": {
      r = og(o);
      break;
    }
  }
  return r;
}
function ze(e) {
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
      s = ze(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = qt({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = ze(u / n * 100);
    }
    let l = 0;
    if (a.minSize !== void 0) {
      const u = qt({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      l = ze(u / n * 100);
    }
    let c = 100;
    if (a.maxSize !== void 0) {
      const u = qt({
        groupSize: n,
        panelElement: o,
        styleProp: a.maxSize
      });
      c = ze(u / n * 100);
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
    e === "horizontal" ? sg : ig
  );
}
function sg(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function ig(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Ys(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function Zs(e, t) {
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
function lg({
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
    const { x: i, y: l } = Zs(r, s), c = e === "horizontal" ? i : l;
    c < a && (a = c, o = s);
  }
  return ve(o, "No rect found"), o;
}
let gn;
function cg() {
  return gn === void 0 && (typeof matchMedia == "function" ? gn = !!matchMedia("(pointer:coarse)").matches : gn = !1), gn;
}
function Qs(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = mr(
    n,
    Array.from(t.children).filter(Ys).map((g) => ({ element: g }))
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
                  const E = m[0], M = lg({
                    orientation: n,
                    rects: [v, S],
                    targetRect: E.element.getBoundingClientRect()
                  });
                  b = [
                    E,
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
              const E = cg() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (T.width < E) {
                const P = E - T.width;
                T = new DOMRect(
                  T.x - P / 2,
                  T.y,
                  T.width + P,
                  T.height
                );
              }
              if (T.height < E) {
                const P = E - T.height;
                T = new DOMRect(
                  T.x,
                  T.y - P / 2,
                  T.width,
                  T.height + P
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
var st;
class ei {
  constructor() {
    ao(this, st, {});
  }
  addListener(t, n) {
    const r = Dt(this, st)[t];
    return r === void 0 ? Dt(this, st)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = Dt(this, st)[t];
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
    so(this, st, {});
  }
  removeListener(t, n) {
    const r = Dt(this, st)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
st = new WeakMap();
let Mt = {
  cursorFlags: 0,
  state: "inactive"
};
const Fr = new ei();
function gt() {
  return Mt;
}
function ug(e) {
  return Fr.addListener("change", e);
}
function dg(e) {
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
const fg = (e) => e, qn = () => {
}, ti = 1, ni = 2, ri = 4, oi = 8, la = 3, ca = 12;
let yn;
function ua() {
  return yn === void 0 && (yn = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (yn = !0)), yn;
}
function mg({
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
          const a = (e & ti) !== 0, s = (e & ni) !== 0, i = (e & ri) !== 0, l = (e & oi) !== 0;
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
      const o = mg({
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
let Ge = /* @__PURE__ */ new Map();
const ai = new ei();
function hg(e) {
  Ge = new Map(Ge), Ge.delete(e);
}
function fa(e, t) {
  for (const [n] of Ge)
    if (n.id === e)
      return n;
}
function lt(e, t) {
  for (const [n, r] of Ge)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function wt() {
  return Ge;
}
function Hr(e, t) {
  return ai.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function nt(e, t, n) {
  const r = Ge.get(e);
  Ge = new Map(Ge), Ge.set(e, t), ai.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function si(e) {
  const t = gt();
  let n = !1;
  switch (t.state) {
    case "active":
      xt({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (Br(e), n = !0, t.hitRegions.forEach((r) => {
        const o = lt(r.group.id, !0);
        nt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function ma(e) {
  e.defaultPrevented || si(e.currentTarget);
}
function pg(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = Zs(n, a.rect);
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
function gg(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function yg(e, t) {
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
const bg = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function vg(e) {
  const t = getComputedStyle(ii(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function wg(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || vg(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || bg.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function ha(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (ve(n, "Missing node"), wg(n)) return n;
  }
  return null;
}
function pa(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function ga(e) {
  const t = [];
  for (; e; )
    t.push(e), e = ii(e);
  return t;
}
function ii(e) {
  const { parentNode: t } = e;
  return gg(t) ? t.host : t;
}
function Sg(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function Tg({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Ys(n) || n.contains(e) || e.contains(n))
    return !0;
  if (yg(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (Sg(r.getBoundingClientRect(), t))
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
    const a = Qs(o), s = pg(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && Tg({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function kg(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function De(e, t, n = 0) {
  return Math.abs(ze(e) - ze(t)) <= n;
}
function Je(e, t) {
  return De(e, t) ? 0 : e > t ? 1 : -1;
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
  if (Je(r, l) < 0)
    if (a) {
      const c = (o + l) / 2;
      Je(r, c) < 0 ? r = o : r = l;
    } else
      r = l;
  return r = Math.min(i, r), r = ze(r), r;
}
function Qt({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: a
}) {
  if (De(e, 0))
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
          ), De(w, v)) {
            const T = b - w;
            Je(T, Math.abs(e)) > 0 && (e = e < 0 ? 0 - T : T);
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
          ), De(w, b)) {
            const T = w - v;
            Je(T, Math.abs(e)) > 0 && (e = e < 0 ? 0 - T : T);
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
      if (S && Je(v, w) < 0)
        if (e > 0) {
          const T = w - b, E = T / 2, M = v + e;
          Je(M, w) < 0 && (e = Je(e, E) <= 0 ? 0 : T);
        } else {
          const T = w - b, E = 100 - T / 2, M = v - e;
          Je(M, w) < 0 && (e = Je(100 + e, E) > 0 ? 0 : -T);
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
      if (!De(v, b) && (f += v - b, c[h] = b, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? h-- : h++;
    }
  }
  if (kg(l, c))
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
    if (c[h] = S, !De(S, v)) {
      let b = v - S, w = e < 0 ? d : u;
      for (; w >= 0 && w < n.length; ) {
        const T = c[w];
        ve(
          T != null,
          `Previous layout not found for panel index ${w}`
        );
        const E = T + b, M = Pt({
          overrideDisabledPanels: s,
          panelConstraints: n[w],
          prevSize: T,
          size: E
        });
        if (De(T, M) || (b -= M - T, c[w] = M), De(b, 0))
          break;
        e > 0 ? w-- : w++;
      }
    }
  }
  const m = Object.values(c).reduce(
    (h, y) => y + h,
    0
  );
  if (!De(m, 100, 0.1))
    return o;
  const g = Object.keys(o);
  return c.reduce((h, y, v) => (h[g[v]] = y, h), {});
}
function yt(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || Je(e[n], t[n]) !== 0)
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
  if (!De(o, 100) && r.length > 0)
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
  if (!De(a, 0))
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      ve(l != null, `No layout data found for index ${i}`);
      const c = l + a, u = Pt({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: l,
        size: c
      });
      if (l !== u && (a -= u - l, r[i] = u, De(a, 0)))
        break;
    }
  const s = Object.keys(e);
  return r.reduce((i, l, c) => (i[s[c]] = l, i), {});
}
function li({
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
      return (S == null ? void 0 : S.collapsible) && De(S.collapsedSize, u[S.panelId]);
    }))) {
      const y = c.slice(0, m).reduce((v, S) => v + u[S.id], 0);
      return {
        ...u,
        [t]: ze(100 - y)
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
    yt(g, v) || nt(f, {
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
      return l && De(c, u);
    },
    resize: (l) => {
      const { group: c } = n(), { element: u } = o(), d = Lt({ group: c }), f = qt({
        groupSize: d,
        panelElement: u,
        styleProp: l
      }), m = ze(f / d * 100);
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
        const o = r.panelConstraints.defaultSize, a = li({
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
function ci({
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
      return r ? i : (yt(i, c) || nt(a, {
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
  const n = bn(e), r = lt(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  ve(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  ve(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = ci({ groupId: n.id }).getLayout(), l = Qt({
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
  yt(i, c) || nt(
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
        const r = bn(t), o = lt(r.id, !0), { derivedPanelConstraints: a, layout: s, separatorToPanels: i } = o, l = r.separators.find(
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
function ui({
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
      separatorToPanels: E
    } = v;
    if (b && T && E) {
      const M = Qt({
        delta: h,
        initialLayout: y,
        panelConstraints: b,
        pivotIndices: c.panels.map((P) => m.indexOf(P)),
        prevLayout: T,
        trigger: "mouse-or-touch"
      });
      if (yt(M, T)) {
        if (h !== 0 && !g)
          switch (f) {
            case "horizontal": {
              i |= h < 0 ? ti : ni;
              break;
            }
            case "vertical": {
              i |= h < 0 ? ri : oi;
              break;
            }
          }
      } else
        nt(c.group, {
          defaultLayoutDeferred: S,
          derivedPanelConstraints: b,
          groupSize: w,
          layout: M,
          separatorToPanels: E
        });
    }
  });
  let l = 0;
  t.movementX === 0 ? l |= s & la : l |= i & la, t.movementY === 0 ? l |= s & ca : l |= i & ca, dg(l), Br(e);
}
function wa(e) {
  const t = wt(), n = gt();
  switch (n.state) {
    case "active":
      ui({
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
          const s = lt(a.group.id, !0);
          nt(a.group, s, {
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
      ui({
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
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || si(e.currentTarget) && e.preventDefault();
}
function Ia(e) {
  let t = 0, n = 0;
  const r = {};
  for (const a of e)
    if (a.defaultSize !== void 0) {
      t++;
      const s = ze(a.defaultSize);
      n += s, r[a.panelId] = s;
    } else
      r[a.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const a = ze((100 - n) / o);
    for (const s of e)
      s.defaultSize === void 0 && (r[s.panelId] = a);
  }
  return r;
}
function Ig(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((l) => l.element === t);
  if (!r || !r.onResize)
    return;
  const o = Lt({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: ze(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function Eg(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function Pg({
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
        const m = f / 100 * n, g = ze(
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
      u[d] = ze(
        f / a * c
      );
    }
  else {
    const d = ze(
      c / l.length
    );
    for (const f of l)
      u[f] = d;
  }
  return u;
}
function Rg(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const kt = /* @__PURE__ */ new Map();
function Mg(e) {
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
          const b = lt(e.id);
          if (!b)
            return;
          const w = fr(e), T = b.defaultLayoutDeferred ? Ia(w) : b.layout, E = Pg({
            group: e,
            nextGroupSize: S,
            prevGroupSize: b.groupSize,
            prevLayout: T
          }), M = bt({
            layout: E,
            panelConstraints: w
          });
          if (!b.defaultLayoutDeferred && yt(b.layout, M) && Eg(
            b.derivedPanelConstraints,
            w
          ) && b.groupSize === S)
            return;
          nt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: w,
            groupSize: S,
            layout: M,
            separatorToPanels: b.separatorToPanels
          });
        }
      } else
        Ig(e, v, y);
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
  c && (Rg(e.panels, c) || (c = void 0));
  const u = e.mutableState.layouts[l] ?? c ?? Ia(i), d = bt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  kt.set(
    f,
    (kt.get(f) ?? 0) + 1
  );
  const m = /* @__PURE__ */ new Map();
  return Qs(e).forEach((g) => {
    g.separator && m.set(g.separator, g.panels);
  }), nt(e, {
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
    ), hg(e), e.separators.forEach((g) => {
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
function xg() {
  const [e, t] = x({}), n = _(() => t({}), []);
  return [e, n];
}
function Ur(e) {
  const t = Oa();
  return `${e ?? t}`;
}
const St = typeof window < "u" ? Fe : D;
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
const di = rn(null);
function Ag(e, t) {
  const n = A({
    getLayout: () => ({}),
    setLayout: fg
  });
  wr(t, () => n.current, []), St(() => {
    Object.assign(
      n.current,
      ci({ groupId: e })
    );
  });
}
function fi({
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
  }), h = Gt((I) => {
    yt(g.current.onLayoutChange, I) || (g.current.onLayoutChange = I, l == null || l(I));
  }), y = Gt(
    (I, k) => {
      yt(g.current.onLayoutChanged, I) || (g.current.onLayoutChanged = I, c == null || c(I, { isUserInteraction: k }));
    }
  ), v = Ur(i), S = A(null), [b, w] = xg(), T = A({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), E = Wr(S, a);
  Ag(v, s);
  const M = Gt(
    (I, k) => {
      const R = gt(), C = fa(I), z = lt(I);
      if (z) {
        let j = !1;
        switch (R.state) {
          case "active": {
            j = R.hitRegions.some(
              (U) => U.group === C
            );
            break;
          }
        }
        return {
          flexGrow: z.layout[k] ?? 1,
          pointerEvents: j ? "none" : void 0
        };
      }
      if (n != null && n[k])
        return {
          flexGrow: n == null ? void 0 : n[k]
        };
    }
  ), P = Kr({
    defaultLayout: n,
    disableCursor: r
  }), L = W(
    () => ({
      get disableCursor() {
        return !!P.disableCursor;
      },
      getPanelStyles: M,
      id: v,
      orientation: u,
      registerPanel: (I) => {
        const k = T.current;
        return k.panels = mr(u, [
          ...k.panels,
          I
        ]), w(), () => {
          k.panels = k.panels.filter(
            (R) => R !== I
          ), w();
        };
      },
      registerSeparator: (I) => {
        const k = T.current;
        return k.separators = mr(u, [
          ...k.separators,
          I
        ]), w(), () => {
          k.separators = k.separators.filter(
            (R) => R !== I
          ), w();
        };
      },
      updatePanelProps: (I, { disabled: k }) => {
        const R = T.current.panels.find(
          (j) => j.id === I
        );
        R && (R.panelConstraints.disabled = k);
        const C = fa(v), z = lt(v);
        C && z && nt(C, {
          ...z,
          derivedPanelConstraints: fr(C)
        });
      },
      updateSeparatorProps: (I, {
        disabled: k,
        disableDoubleClick: R
      }) => {
        const C = T.current.separators.find(
          (z) => z.id === I
        );
        C && (C.disabled = k, C.disableDoubleClick = R);
      }
    }),
    [M, v, w, u, P]
  ), $ = A(null);
  return St(() => {
    const I = S.current;
    if (I === null)
      return;
    const k = T.current;
    let R;
    if (P.defaultLayout !== void 0 && Object.keys(P.defaultLayout).length === k.panels.length) {
      R = {};
      for (const oe of k.panels) {
        const he = P.defaultLayout[oe.id];
        he !== void 0 && (R[oe.id] = he);
      }
    }
    const C = {
      disabled: !!o,
      element: I,
      id: v,
      mutableState: {
        defaultLayout: R,
        disableCursor: !!P.disableCursor,
        expandedPanelSizes: T.current.lastExpandedPanelSizes,
        layouts: T.current.layouts
      },
      orientation: u,
      panels: k.panels,
      resizeTargetMinimumSize: k.resizeTargetMinimumSize,
      separators: k.separators
    };
    $.current = C;
    const z = Mg(C), { defaultLayoutDeferred: j, derivedPanelConstraints: U, layout: re } = lt(C.id, !0);
    !j && U.length > 0 && (h(re), y(re, !1));
    const se = Hr(v, (oe) => {
      const { defaultLayoutDeferred: he, derivedPanelConstraints: le, layout: Se } = oe.next;
      if (he || le.length === 0)
        return;
      const fe = C.panels.map(({ id: me }) => me).join(",");
      C.mutableState.layouts[fe] = Se, le.forEach((me) => {
        if (me.collapsible) {
          const { layout: xe } = oe.prev ?? {};
          if (xe) {
            const ue = De(
              me.collapsedSize,
              Se[me.panelId]
            ), O = De(
              me.collapsedSize,
              xe[me.panelId]
            );
            ue && !O && (C.mutableState.expandedPanelSizes[me.panelId] = xe[me.panelId]);
          }
        }
      });
      const de = gt().state !== "active";
      h(Se), de && y(Se, oe.isUserInteraction);
    });
    return () => {
      $.current = null, z(), se();
    };
  }, [
    o,
    v,
    y,
    h,
    u,
    b,
    P
  ]), D(() => {
    const I = $.current;
    I && (I.mutableState.defaultLayout = n, I.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ p(di.Provider, { value: L, children: /* @__PURE__ */ p(
    "div",
    {
      ...m,
      className: t,
      "data-group": !0,
      "data-testid": v,
      id: v,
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
fi.displayName = "Group";
function Vr() {
  const e = mt(di);
  return ve(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function Ng(e, t) {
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
      li({ groupId: n, panelId: e })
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
    orientation: E,
    registerPanel: M,
    updatePanelProps: P
  } = Vr(), L = d !== null, $ = Gt(
    (C, z, j) => {
      d == null || d(C, l, j);
    }
  );
  St(() => {
    const C = S.current;
    if (C !== null) {
      const z = {
        element: C,
        id: y,
        idIsStable: h,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: L ? $ : void 0,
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
      return M(z);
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
    $,
    M,
    v
  ]), D(() => {
    P(y, { disabled: a });
  }, [a, y, P]), Ng(y, f);
  const I = () => {
    const C = w(T, y);
    if (C)
      return JSON.stringify(C);
  }, k = Nn(
    (C) => Hr(T, C),
    I,
    I
  );
  let R;
  return k ? R = JSON.parse(k) : o !== void 0 ? R = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : R = { flexGrow: 1 }, /* @__PURE__ */ p(
    "div",
    {
      ...g,
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": y,
      id: y,
      ref: b,
      style: {
        ..._g,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...R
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
            touchAction: E === "horizontal" ? "pan-y" : "pan-x"
          },
          children: e
        }
      )
    }
  );
}
hr.displayName = "Panel";
const _g = {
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
function Lg({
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
function mi({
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
    updateSeparatorProps: E
  } = Vr(), M = w === "horizontal" ? "vertical" : "horizontal";
  St(() => {
    const $ = y.current;
    if ($ !== null) {
      const I = {
        disabled: c.disabled,
        disableDoubleClick: c.disableDoubleClick,
        element: $,
        id: l
      }, k = T(I), R = ug(
        (z) => {
          m(
            z.next.state !== "inactive" && z.next.hitRegions.some(
              (j) => j.separator === I
            ) ? z.next.state : "inactive"
          );
        }
      ), C = Hr(
        b,
        (z) => {
          const { derivedPanelConstraints: j, layout: U, separatorToPanels: re } = z.next, se = re.get(I);
          if (se) {
            const oe = se[0], he = se.indexOf(oe);
            d(
              Lg({
                layout: U,
                panelConstraints: j,
                panelId: oe.id,
                panelIndex: he
              })
            );
          }
        }
      );
      return () => {
        R(), C(), k();
      };
    }
  }, [b, l, T, c]), D(() => {
    E(l, { disabled: n, disableDoubleClick: r });
  }, [n, r, l, E]);
  let P;
  n && !S && (P = "not-allowed");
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
mi.displayName = "Separator";
const qr = 30, Jr = 65, en = 50, Cg = 100 - Jr, $g = 100 - qr;
function Dg(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(Jr, Math.max(qr, t)) : en;
}
function Gr(e) {
  return 100 - e;
}
function It(e) {
  return `${e}%`;
}
const Xr = "reader-document", tn = "reader-assistant", hi = "retainpdf.reader.ai-split-layout.v1", Og = {
  [Xr]: Gr(en),
  [tn]: en
};
function Yr(e) {
  const t = Dg(e == null ? void 0 : e[tn]);
  return {
    [Xr]: Gr(t),
    [tn]: t
  };
}
function zg() {
  try {
    const e = JSON.parse(localStorage.getItem(hi) || "null");
    return Yr(e);
  } catch {
    return Og;
  }
}
function Fg(e) {
  try {
    localStorage.setItem(hi, JSON.stringify(Yr(e)));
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
function Bg() {
  const e = A(null), [t] = x(zg);
  Fe(() => {
    const o = e.current;
    return Jn(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = _((o) => {
    Jn(e.current, o);
  }, []), r = _((o, a) => {
    Jn(e.current, o), a.isUserInteraction && Fg(o);
  }, []);
  return /* @__PURE__ */ N(
    fi,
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
            minSize: It(Cg),
            maxSize: It($g)
          }
        ),
        /* @__PURE__ */ p(
          mi,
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
function Hg({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = x(!1);
  if (D(() => {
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
    n ? /* @__PURE__ */ p(Z, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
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
function jg({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ p(Hg, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ N(Re, { children: [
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
      s ? /* @__PURE__ */ p(Z, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: s, children: "重试" }) : null
    ] }) : null
  ] });
}
function Ug(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Wg() {
  const [e, t] = x(!1), n = Oa(), r = A(null), o = Us(), a = W(() => [...rd, ...Jm(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || Ug(i.target)) return;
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
        children: /* @__PURE__ */ p(ml, { ...$e, "aria-hidden": !0 })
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
const Kg = ["source", "sideBySide", "translated"], Vg = { source: "", translated: "", sideBySide: "" };
function qg(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = Sn(e.sourceUrl), n = Sn(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return _l({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function Jg(e) {
  const [t, n] = x(() => /* @__PURE__ */ new Set()), r = W(
    () => e ? qg(e) : Vg,
    [e]
  ), o = W(
    () => Kg.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = _(async (s) => {
    if (!e) return;
    const i = Sn(r[s]);
    if (!(!i || t.has(s)))
      try {
        const l = e.jobId ? Nl(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await Ll(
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
        Cl(c), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const Gg = {
  source: ja,
  sideBySide: Ua,
  translated: Wa
}, Xg = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function Yg(e) {
  const t = qe(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = Jg(n), i = A(null);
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
  }, []), /* @__PURE__ */ N("details", { ref: i, className: "reader-download-actions", children: [
    /* @__PURE__ */ N("summary", { className: "reader-download-trigger", "aria-label": "下载 PDF", title: "下载 PDF", children: [
      /* @__PURE__ */ p(hl, { ...$e, "aria-hidden": !0 }),
      /* @__PURE__ */ p("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ p("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((l) => {
      const c = Di[l], u = Sn(r[l]), d = a.has(l), f = !!u && !d, m = f ? "" : Oi(l, r), g = Gg[l];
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
            /* @__PURE__ */ p(g, { ...$e, "aria-hidden": !0 }),
            /* @__PURE__ */ N("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ N("span", { className: "reader-download-action-label", children: [
                Xg[l],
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
const Zg = "retainpdf:reader:bookmarks:v1:", Qg = 200;
function Zr() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function pi(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Zg}${t}` : "";
}
function ey(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function Xt(e, t = Zr()) {
  const n = pi(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = ey(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const pr = /* @__PURE__ */ new Set();
function ty(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return pr.add(n), () => {
    pr.delete(n);
  };
}
function gr(e, t, n) {
  const r = pi(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, Qg);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...pr]) a(e);
  return o;
}
function ny(e, t, n = "", { storage: r = Zr(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = Xt(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? gr(e, a.filter((i) => i.page !== s), r) : gr(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function ry(e, t, n = Zr()) {
  return gr(e, Xt(e, n).filter((r) => r.page !== t), n);
}
function oy(e, t) {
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
function gi(e, t) {
  const [n, r] = x(() => Xt(e));
  D(() => (r(Xt(e)), ty(e, () => r(Xt(e)))), [e]);
  const o = _((s) => {
    r(ny(e, s, oy(t, s)));
  }, [e, t]), a = _((s) => r(ry(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
const ay = "retainpdf:reader:favorites:v1:", sy = 500, Qr = 2e3;
function eo() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function yi(e) {
  const t = `${e || ""}`.trim();
  return t ? `${ay}${t}` : "";
}
function iy(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, Qr), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function At(e, t = eo()) {
  const n = yi(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = iy(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const yr = /* @__PURE__ */ new Set();
function ly(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return yr.add(n), () => {
    yr.delete(n);
  };
}
function bi(e, t, n) {
  const r = yi(e), o = t.slice(0, sy);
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
function vi(e, t, { storage: n = eo(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = uy } = {}) {
  const a = At(e, n), s = `${t.text || ""}`.trim().slice(0, Qr), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || to(a, s, i) ? a : bi(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function cy(e, t, n = eo()) {
  return bi(e, At(e, n).filter((r) => r.id !== t), n);
}
function uy() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function wi(e) {
  const [t, n] = x(() => At(e));
  D(() => (n(At(e)), ly(e, () => n(At(e)))), [e]);
  const r = _(
    (a) => n(vi(e, a)),
    [e]
  ), o = _((a) => n(cy(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
function dy({ filled: e }) {
  return /* @__PURE__ */ p(pl, { ...$e, fill: e ? "currentColor" : "none", "aria-hidden": !0 });
}
function fy({ scope: e, currentPage: t, numPages: n, regions: r }) {
  const { bookmarks: o, toggle: a } = gi(e, r);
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
        children: /* @__PURE__ */ p(dy, { filled: i })
      }
    ),
    /* @__PURE__ */ p(my, { scope: e })
  ] });
}
function my({ scope: e }) {
  var l;
  const [t, n] = x(!1), r = A(null), { favorites: o, remove: a } = wi(e), s = (l = qe()) == null ? void 0 : l.goToPage;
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
  return /* @__PURE__ */ N("span", { className: "reader-favorites", ref: r, children: [
    /* @__PURE__ */ p(
      Z,
      {
        className: "reader-react-hud-btn reader-favorites-toggle",
        "aria-expanded": t,
        "aria-haspopup": "dialog",
        "aria-label": i ? `收藏（${i} 段）` : "收藏",
        title: i ? `收藏的段落（${i} 段）` : "收藏：书页上选一段字，点浮条上的「收藏」",
        onClick: () => n((c) => !c),
        children: /* @__PURE__ */ p(Ga, { ...$e, fill: i ? "currentColor" : "none", "aria-hidden": !0 })
      }
    ),
    t ? /* @__PURE__ */ N("div", { className: "reader-favorites-card reader-floating-surface", role: "dialog", "aria-label": "收藏", children: [
      /* @__PURE__ */ N("strong", { children: [
        "收藏",
        i ? /* @__PURE__ */ p("span", { className: "reader-favorites-count", children: i }) : null
      ] }),
      i ? /* @__PURE__ */ p("ul", { className: "reader-favorites-list", children: o.map((c) => /* @__PURE__ */ N("li", { children: [
        /* @__PURE__ */ N(
          Z,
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
          Z,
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
function hy(e) {
  const t = qe(), n = $r(), { mode: r = "compare", modeControls: o } = e, a = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? an, s = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, l = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, c = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = Oc(a), d = a > us + 1e-3, f = a < Mn - 1e-3, m = Et(r, Rt()), g = m >= Mn ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", [h, y] = x(!1), [v, S] = x(`${i}`);
  D(() => {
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
        fy,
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
        Z,
        {
          className: "reader-react-hud-btn reader-react-hud-doc-dark",
          "aria-pressed": t.docDark ? "true" : "false",
          "aria-label": t.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
          title: t.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
          onClick: t.toggleDocDark,
          children: /* @__PURE__ */ p(gl, { ...$e, "aria-hidden": !0 })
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
            children: /* @__PURE__ */ p(qa, { ...$e, "aria-hidden": !0 })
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
            children: /* @__PURE__ */ p(Ja, { ...$e, "aria-hidden": !0 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ N("div", { className: "reader-bottombar-end", children: [
      e.toolsSlot,
      /* @__PURE__ */ p("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", children: /* @__PURE__ */ p(Wg, {}) })
    ] })
  ] });
}
function Ea(e) {
  var t, n;
  return ps(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function py(e) {
  const [t, n] = x(() => ({
    scope: e,
    panel: Ea(Xe(e))
  }));
  D(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Ea(Xe(e))
    });
  }, [e]), D(() => {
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
function gy({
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
function yy(e = {}) {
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
    () => /* @__PURE__ */ p(gy, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: br, duration: 1 / 0 }
  );
}
function by() {
  const e = _((t) => {
    t && (t.setState = yy, t.hide = () => Xn.dismiss(br));
  }, []);
  return /* @__PURE__ */ N(Re, { children: [
    /* @__PURE__ */ p(Ji, { position: "bottom-right" }),
    /* @__PURE__ */ p("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Pa = { itemId: null, origin: null };
function vy() {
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
function wy(e) {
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
  const r = e === "side" ? wy(n) : n, [o, a] = x(null), s = Us(), i = (f) => {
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
  D(() => {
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
            Z,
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
              children: e === "compare" ? /* @__PURE__ */ p(kn, { ...Ro, "aria-hidden": !0 }) : h.mark ?? /* @__PURE__ */ p(v, { ...$e, "aria-hidden": !0 })
            }
          ),
          h.dropdown ? /* @__PURE__ */ p(
            Z,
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
      g.length ? /* @__PURE__ */ p(Qp, { active: t, tabs: g }) : null
    ] }, f.id);
  }).filter(Boolean);
  return d.length ? /* @__PURE__ */ N("div", { className: `reader-bar-tools is-${e}`, ref: u, role: "group", "aria-label": e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    d,
    c ? /* @__PURE__ */ p("div", { className: "reader-bar-tools-popup", children: c }) : null
  ] }) : null;
}
const Ma = { search: "搜索", bookmarks: "书签", issues: "待改" }, Sy = [];
function Ty({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ N("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ N(Z, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ p(Xa, { ...$e, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ p("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function ky({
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
  const f = ((M = qe()) == null ? void 0 : M.regions) ?? Sy, m = W(() => Nd(f, s), [f, s]), [g, h] = x(-1);
  D(() => h(-1), [s]);
  const y = A(null), v = A(null), S = A(n);
  S.current = n, D(() => {
    if (l) return;
    const P = ($) => {
      var k, R;
      const I = $.target;
      !I || (k = v.current) != null && k.contains(I) || (R = I.closest) != null && R.call(I, ".reader-finder-toggles, [data-finder-toggle]") || S.current();
    }, L = ($) => {
      $.key === "Escape" && S.current();
    };
    return document.addEventListener("pointerdown", P, !0), document.addEventListener("keydown", L), () => {
      document.removeEventListener("pointerdown", P, !0), document.removeEventListener("keydown", L);
    };
  }, [l]);
  const b = A(null);
  D(() => {
    var P;
    e === "search" && ((P = y.current) == null || P.focus());
  }, [e, i]), D(() => {
    var P, L, $;
    e === "search" && g >= 0 && (($ = (L = (P = b.current) == null ? void 0 : P.querySelector('[aria-current="true"]')) == null ? void 0 : L.scrollIntoView) == null || $.call(L, { block: "nearest" }));
  }, [e, g]);
  const w = (P) => {
    const L = m[P];
    L && (h(P), r(L.itemId));
  }, T = ["search", ...c ? ["bookmarks"] : [], ...u ? ["issues"] : []], E = T.includes(e) ? e : "search";
  return /* @__PURE__ */ N("aside", { ref: v, className: "reader-finder", "data-finder-tab": E, "data-pinned": l ? "true" : void 0, "aria-label": `左栏：${Ma[E]}`, children: [
    /* @__PURE__ */ N("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ p("div", { className: "reader-finder-tabs", role: "tablist", children: T.map((P) => /* @__PURE__ */ N(Z, { className: "reader-finder-tab", role: "tab", "aria-selected": E === P, onClick: () => t(P), children: [
        Ma[P],
        P === "issues" && d ? /* @__PURE__ */ p("span", { className: "reader-finder-tab-count", children: d }) : null
      ] }, P)) }),
      /* @__PURE__ */ p(Z, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ p(vt, { size: 16, strokeWidth: 2.1, "aria-hidden": !0 }) })
    ] }),
    E === "bookmarks" ? c : E === "issues" ? u : null,
    E !== "search" ? null : /* @__PURE__ */ N(Re, { children: [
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
            onChange: (P) => a(P.target.value),
            onKeyDown: (P) => {
              P.key === "Enter" ? (P.preventDefault(), w(_d(g, m.length, P.shiftKey))) : P.key === "Escape" && (P.preventDefault(), l ? P.currentTarget.blur() : n()), P.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ p("p", { className: "reader-finder-count", "aria-live": "polite", children: m.length === 0 ? "没有找到" : `${g >= 0 ? `第 ${g + 1} / ` : ""}${m.length >= 200 ? "200+ 处，只列前 200 处" : `${m.length} 处`}${g < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ p("ol", { ref: b, className: "reader-finder-list", children: m.map((P, L) => /* @__PURE__ */ p("li", { children: /* @__PURE__ */ N(Z, { className: "reader-finder-entry is-hit", "aria-current": L === g ? "true" : void 0, onClick: () => w(L), children: [
        /* @__PURE__ */ N("span", { className: "reader-finder-entry-text", children: [
          P.snippet.slice(0, P.at),
          /* @__PURE__ */ p("mark", { children: P.snippet.slice(P.at, P.at + P.length) }),
          P.snippet.slice(P.at + P.length)
        ] }),
        /* @__PURE__ */ p("span", { className: "reader-finder-entry-page", children: P.page })
      ] }) }, P.itemId)) })
    ] })
  ] });
}
function Si(e, t = []) {
  for (const n of e)
    t.push(n), Si(n.children, t);
  return t;
}
const Iy = 24, Ut = 28, xa = 15;
function Ti(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function Ey(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: Si(o.children).map((a) => ({ id: a.id, title: a.title, page: a.page, depth: a.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, a = n[n.length - 1];
    r.level > 1 && a ? a.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function Py(e, t) {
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
function Ry(e, t) {
  const n = Ti(e) > Iy, r = Math.max(1, Math.ceil(e.length / Ut)), o = [];
  if (e.forEach((i, l) => {
    const c = i.id === t.chapterId;
    if (!(l % r !== 0 && !c) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : c ? "chapter" : "" }), !(n && !c)))
      for (const u of i.children)
        u.depth > 2 && !c || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= Ut) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(Ut / 2)), o.length - Ut);
  return o.slice(s, s + Ut);
}
function My(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
const xy = [];
function Aa({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a }) {
  var $, I;
  const s = (($ = qe()) == null ? void 0 : $.regions) ?? xy, i = ((I = $r()) == null ? void 0 : I.currentPage) ?? 1, l = W(() => Ey(e, Md(s)), [e, s]), c = W(() => Py(l, i), [l, i]), u = W(() => Ry(l, c), [l, c]), d = Ti(l), [f, m] = x(""), g = W(() => My(l, f), [l, f]), [h, y] = x(() => /* @__PURE__ */ new Set()), v = A(null), S = A(!1), b = () => {
    c.chapterId && !h.has(c.chapterId) && y((k) => new Set(k).add(c.chapterId)), S.current = !0;
  };
  if (D(() => {
    (r || o) && b();
  }, [r, o]), Fe(() => {
    var k, R, C;
    S.current && (S.current = !1, (C = (R = (k = v.current) == null ? void 0 : k.querySelector('[aria-current="location"]')) == null ? void 0 : R.scrollIntoView) == null || C.call(R, { block: "center" }));
  }), !l.length) return null;
  const w = (k) => y((R) => {
    const C = new Set(R);
    return C.has(k) ? C.delete(k) : C.add(k), C;
  }), T = (k, R) => {
    y((C) => C.has(R) ? C : new Set(C).add(R)), k.itemId ? n(k.itemId) : k.page !== null && t(k.page);
  }, E = !!f.trim(), M = (k, R) => /* @__PURE__ */ N(
    Z,
    {
      className: "reader-toc-entry",
      "data-depth": Math.min(k.depth, 3),
      "aria-current": k.id === c.nodeId ? "location" : void 0,
      disabled: !k.itemId && k.page === null,
      title: k.page === null ? "这条书签没有指到页" : `${k.title}（第 ${k.page} 页）`,
      onClick: () => T(k, R),
      children: [
        /* @__PURE__ */ p("span", { className: "reader-toc-title", children: k.title }),
        k.page !== null ? /* @__PURE__ */ N("span", { className: "reader-toc-page", children: [
          "p.",
          k.page
        ] }) : null
      ]
    }
  ), P = r ? "取消固定" : "固定在左边", L = /* @__PURE__ */ N(Re, { children: [
    /* @__PURE__ */ N("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ p("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ p(Z, { className: "reader-toc-pin", "aria-label": P, title: P, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ p(yl, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ p(Ha, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) })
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
          onChange: (k) => m(k.target.value),
          onKeyDown: (k) => {
            k.stopPropagation(), k.key === "Escape" && (f ? m("") : (k.currentTarget.blur(), r && !o && (a == null || a(!1))));
          }
        }
      ),
      f ? /* @__PURE__ */ p(Z, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => m(""), children: /* @__PURE__ */ p(vt, { size: 12, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ p("div", { className: "reader-toc-list", ref: v, children: g.length ? g.map((k) => {
      const R = E || h.has(k.id);
      return /* @__PURE__ */ N("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ N("div", { className: "reader-toc-chapter-row", children: [
          k.children.length ? /* @__PURE__ */ p(
            Z,
            {
              className: "reader-toc-caret",
              "aria-expanded": R,
              "aria-label": `${R ? "收起" : "展开"}「${k.title}」`,
              onClick: () => w(k.id),
              children: R ? /* @__PURE__ */ p(kn, { size: 12, "aria-hidden": !0 }) : /* @__PURE__ */ p(Va, { size: 12, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ p("span", { className: "reader-toc-caret-space" }),
          M(k, k.id)
        ] }),
        R ? k.children.map((C) => /* @__PURE__ */ p("div", { children: M(C, k.id) }, C.id)) : null
      ] }, k.id);
    }) : /* @__PURE__ */ p("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ p("nav", { className: "reader-toc-dock", "aria-label": "目录", children: L }) : /* @__PURE__ */ N(
    "nav",
    {
      className: "reader-toc-minimap",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : b,
      onKeyDown: (k) => {
        r && k.key === "Escape" && (a == null || a(!1));
      },
      onFocus: (k) => {
        !r && !k.currentTarget.contains(k.relatedTarget) && b();
      },
      children: [
        /* @__PURE__ */ p("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((k) => /* @__PURE__ */ p("span", { className: "reader-toc-bar", "data-kind": k.kind, "data-state": k.state || void 0, "aria-hidden": !0 }, k.id)) }),
        /* @__PURE__ */ p("div", { className: "reader-toc-card", "data-compact": d <= xa ? "true" : void 0, children: L })
      ]
    }
  );
}
function Ay({ active: e }) {
  return /* @__PURE__ */ N("div", { className: "reader-side-rail", role: "toolbar", "aria-orientation": "vertical", "aria-label": "面板和下载", children: [
    /* @__PURE__ */ p(vr, { place: "side", active: e }),
    /* @__PURE__ */ p("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ p(Yg, {})
  ] });
}
const Ny = ".textLayer", Na = 8, _y = 34, Ly = 56;
function Cy(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function vn(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = uh(n);
  if (!r) return null;
  const o = Ws(e);
  if (!o) return null;
  const a = r.closest(`[${Me}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(Me)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(Pe)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function ki(e) {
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
const Ii = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function $y(e) {
  const t = vn();
  if (!t) return [];
  const n = [{ key: "copy", label: "复制", hint: Ii ? "⌘C" : "Ctrl+C", onSelect: () => {
    ki(t.text);
  } }];
  if (e) {
    const r = to(At(e), t.text, t.page);
    n.push({
      key: "favorite",
      label: r ? "已收藏（在左下角「收藏」里）" : "收藏这段",
      onSelect: () => {
        vi(e, t);
      }
    });
  }
  return n;
}
function Dy(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Oy(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function zy(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function _a(e, t) {
  const n = Cy(e), r = n == null ? void 0 : n.closest(Ny), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = Dy(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), l = a.slice(i, Math.min(a.length, s + 61)), c = ih(Oy(l), s - i);
  if (!c) return null;
  const u = zy(l[t === "start" ? c[0] : c[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Fy(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = _a(t.startContainer, "start"), r = _a(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function By(e) {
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
  return lh(o);
}
function Hy({ scope: e, menuItemsAt: t }) {
  const n = A(null), r = A(!1), o = A(!1), a = A(0), s = A(t);
  s.current = t;
  const [i, l] = x(null), c = A(null), u = _(() => {
    var E;
    a.current = 0;
    const f = n.current;
    if (!f) return;
    const m = ((E = globalThis.getSelection) == null ? void 0 : E.call(globalThis)) ?? null, g = By(m), h = f.getBoundingClientRect();
    for (; f.children.length > g.length; ) f.lastElementChild.remove();
    if (g.forEach((M, P) => {
      const L = f.children[P] ?? f.appendChild(document.createElement("div"));
      L.className = "reader-selection-band", L.style.left = `${M.left - h.left}px`, L.style.top = `${M.top - h.top}px`, L.style.width = `${M.right - M.left}px`, L.style.height = `${M.bottom - M.top}px`;
    }), !r.current) return;
    const y = vn(m);
    if (!y || !g.length) {
      r.current = !1, l(null);
      return;
    }
    const v = g[0], S = g[g.length - 1], b = (Math.min(...g.map((M) => M.left)) + Math.max(...g.map((M) => M.right))) / 2 - h.left, w = v.top - h.top - Na - _y, T = w >= Ly ? w : S.bottom - h.top + Na;
    l((M) => {
      var I;
      const P = M && M.text === y.text ? M.actions : s.current({
        target: y.layer,
        clientX: (v.left + v.right) / 2,
        clientY: (v.top + v.bottom) / 2,
        page: y.page
      }).filter((k) => k.inSelectionBar), L = ((I = c.current) == null ? void 0 : I.offsetWidth) || 220, $ = Math.min(Math.max(b, L / 2 + 8), h.width - L / 2 - 8);
      return M && M.text === y.text && Math.abs(M.left - $) < 0.5 && Math.abs(M.top - T) < 0.5 ? M : { left: $, top: T, text: y.text, page: y.page, pane: y.pane, actions: P };
    });
  }, []), d = _(() => {
    a.current || (a.current = requestAnimationFrame(u));
  }, [u]);
  return D(() => {
    const f = n.current, m = f == null ? void 0 : f.parentElement, g = f == null ? void 0 : f.closest(`.${ss}`);
    if (!f || !m) return;
    const h = () => {
      g && delete g.dataset.selectPane;
    }, y = (w) => {
      var M, P, L;
      const T = w.target;
      if (T && ((M = c.current) != null && M.contains(T))) return;
      r.current = !1, l(null);
      const E = (L = (P = T == null ? void 0 : T.closest) == null ? void 0 : P.call(T, `[${Me}][${Pe}]`)) == null ? void 0 : L.getAttribute(Pe);
      o.current = !!E && w.button === 0, g && E && w.button === 0 && (g.dataset.selectPane = E);
    }, v = (w) => {
      var M;
      h();
      const T = o.current;
      if (o.current = !1, w.button !== 0 || !T) return;
      const E = ((M = globalThis.getSelection) == null ? void 0 : M.call(globalThis)) ?? null;
      vn(E) && (Fy(E), r.current = !0, d());
    }, S = (w) => {
      const T = vn();
      !T || !w.clipboardData || (w.clipboardData.setData("text/plain", T.text), w.preventDefault());
    }, b = (w) => {
      w.key === "Escape" && r.current && (r.current = !1, l(null));
    };
    return m.addEventListener("pointerdown", y, !0), window.addEventListener("pointerup", v), window.addEventListener("pointercancel", h), document.addEventListener("selectionchange", d), document.addEventListener("copy", S), document.addEventListener("keydown", b), m.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      h(), a.current && cancelAnimationFrame(a.current), m.removeEventListener("pointerdown", y, !0), window.removeEventListener("pointerup", v), window.removeEventListener("pointercancel", h), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", S), document.removeEventListener("keydown", b), m.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ N(Re, { children: [
    /* @__PURE__ */ p("div", { className: "reader-selection-paint", ref: n, "aria-hidden": "true" }),
    i ? /* @__PURE__ */ p(
      jy,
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
function jy({ bar: e, scope: t, onDone: n, ref: r }) {
  const { favorites: o, add: a } = wi(t), s = !!t && !!to(o, e.text, e.page), [i, l] = x(!1);
  return D(() => {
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
          Z,
          {
            className: "reader-selection-action",
            title: Ii ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              ki(e.text).then((c) => l(c));
            },
            children: [
              i ? /* @__PURE__ */ p(Sr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ p(Ba, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ p("span", { children: i ? "已复制" : "复制" })
            ]
          }
        ),
        t ? /* @__PURE__ */ N(
          Z,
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
          Z,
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
function Uy(e) {
  const [t, n] = x([]);
  return D(() => {
    n((s) => s.length ? [] : s);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = rt().loadIssues;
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
function Wy(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const Ky = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, Vy = ["failed", "content", "layout"];
function qy(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Jy(e, t, n) {
  const r = Uy(e), [o, a] = x(-1);
  D(() => a(-1), [r]);
  const s = _((l) => {
    const c = r[l];
    !c || !n || (a(l), n(c.readerItemId));
  }, [r, n]), i = A({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, D(() => {
    const l = (c) => {
      if (c.key.toLowerCase() !== "n" || c.metaKey || c.ctrlKey || c.altKey || qy(c.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: m } = i.current, g = Wy(u, d, f, c.shiftKey);
      g < 0 || (c.preventDefault(), m(g));
    };
    return document.addEventListener("keydown", l), () => document.removeEventListener("keydown", l);
  }, []), { issues: r, last: o, goTo: s };
}
function Gy(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Xy(e) {
  var r;
  if (e.shiftKey || Gy(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${ls}`))) return null;
  const n = Number((r = t.closest(`[${Me}]`)) == null ? void 0 : r.getAttribute(Me)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function Yy({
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
  return /* @__PURE__ */ N("div", { ref: o, className: "reader-ink-menu", style: { left: s, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ p("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((l) => /* @__PURE__ */ N(
      Z,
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
function Zy({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ p("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ N("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ p("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ p(
      Z,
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
const Ei = "retainpdf:reader:doc-theme:v1", La = "data-reader-doc";
function Pi() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Qy(e = Pi()) {
  try {
    return (e == null ? void 0 : e.getItem(Ei)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function eb(e, t = Pi()) {
  try {
    t == null || t.setItem(Ei, e);
  } catch {
  }
}
function Ca(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(La, "dark") : t.removeAttribute(La));
}
function tb() {
  const [e, t] = x(() => Qy());
  D(() => {
    Ca(e);
  }, [e]), D(() => () => Ca("light"), []);
  const n = _(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return eb(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function nb({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = gi(e, t);
  return a.length ? /* @__PURE__ */ p("ol", { className: "reader-finder-list reader-bookmark-list", children: a.map((i) => /* @__PURE__ */ N("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ N(
      Z,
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
    /* @__PURE__ */ p(Z, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => s(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ p("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function rb({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ N("div", { className: "reader-issues", children: [
    /* @__PURE__ */ p("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    Vy.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ N("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ N("h4", { children: [
          Ky[o],
          /* @__PURE__ */ p("span", { children: a.length })
        ] }),
        /* @__PURE__ */ p("ol", { children: a.map(({ issue: s, index: i }) => /* @__PURE__ */ p("li", { children: /* @__PURE__ */ N(Z, { className: "reader-issues-item", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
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
function ob({ state: e, bookmarkScope: t, issues: n }) {
  const { finder: r, setFinder: o, findQuery: a, setFindQuery: s, findTerm: i, findFocus: l, jumpFromFinder: c, jumpToPageFromFinder: u, pinned: d } = e, f = qe(), m = $r(), g = (m == null ? void 0 : m.currentPage) ?? 1, h = n.issues.length;
  return /* @__PURE__ */ p(Re, { children: r ? /* @__PURE__ */ p(
    ky,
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
        nb,
        {
          scope: t,
          regions: f == null ? void 0 : f.regions,
          currentPage: g,
          numPages: (m == null ? void 0 : m.numPages) ?? 0,
          onJumpPage: u
        }
      ) : void 0,
      issuesPane: h ? /* @__PURE__ */ p(rb, { nav: n }) : void 0,
      issueCount: h
    }
  ) : null });
}
function ab({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ p(Re, { children: n ? /* @__PURE__ */ p(
    Bp,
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
function sb(e) {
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
const ib = 720;
function lb(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= ib;
}
function cb(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function ub(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = x(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = sb({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), l = ju({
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
    d.current !== e.viewStateKey && Ku({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: c,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, c]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: l, sourceViewOnly: c, visiblePdfMode: u };
}
function db(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = Uu(e.liveTranslation), i = _(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [l, c] = x(null);
  D(() => {
    a === "compare" && e.session.jobTerminal && c(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = l !== e.viewStateKey && Vu({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: a
  }), d = W(() => r.sourcePaneToggle ? /* @__PURE__ */ p(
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
function fb() {
  const [e] = x(Hm), t = Ym(e), n = Vm(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function mb(e, t, n) {
  const r = A(e);
  D(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function hb(e, t, {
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
  const v = _(() => y.current, []), S = W(() => ({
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
  ]), { contributionStore: b, contributions: w, reserveRight: T } = t, E = W(() => jm(w), [w]), M = W(() => qm(w), [w]), P = W(() => Km(w), [w]), L = W(() => Um(w), [w]), $ = Wm(w);
  return { readerApi: S, contributionStore: b, contributions: w, pageLayers: E, compareVersion: M, textMarks: P, menuSections: L, pointerTakenId: $, reserveRight: T };
}
function pb() {
  try {
    return rt().translationEdit ?? null;
  } catch {
    return null;
  }
}
const gb = "这本书正在处理（翻译或排版），处理完才能改。", yb = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function bb({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = pb(), s = `${e || ""}`.trim(), i = !!(a && s && r), l = $d(s), c = !t || Yt(t), u = Hd(n), [d, f] = x(""), [m, g] = x(null), [h, y] = x(() => /* @__PURE__ */ new Map()), [v, S] = x(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [b, w] = x(() => /* @__PURE__ */ new Map()), [T, E] = x({ phase: "idle" }), M = A({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  D(() => {
    g(null), M.drafts.clear(), M.generation.current = null, w(/* @__PURE__ */ new Map()), E({ phase: "idle" });
  }, [s]), D(() => {
    if (f(""), !i || l || !a) return;
    let z = !1;
    return a.resolveOwnerJobId(s).then((j) => {
      z || f(`${j || s}`.trim() || s);
    }).catch(() => {
      z || f(s);
    }), () => {
      z = !0;
    };
  }, [i, l, a, s]), D(() => {
    if (y(/* @__PURE__ */ new Map()), !a || !d || !u || !c) return;
    let z = !1;
    return a.fetchRevisions(d).then((j) => {
      z || y(jd(j, u));
    }).catch(() => {
    }), () => {
      z = !0;
    };
  }, [a, d, u, c]);
  const P = T.phase === "running" && T.seenActive;
  D(() => {
    if (T.phase === "running") {
      if (!c) {
        P || E({ phase: "running", seenActive: !0 });
        return;
      }
      P && E(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [T.phase, P, c, t]);
  const L = W(() => {
    const z = new Map(h);
    if (v.renderedAt === u)
      for (const [j, U] of v.edits) z.set(j, U);
    return z;
  }, [h, v, u]), $ = _((z) => {
    const j = `${z || ""}`.trim();
    j && g({ itemId: j, page: Dd(j) });
  }, []), I = _(() => g(null), []), k = _((z, j) => {
    S((U) => {
      const re = new Map(U.renderedAt === u ? U.edits : []);
      return re.set(z, j), { renderedAt: u, edits: re };
    }), w((U) => new Map(U).set(z, (U.get(z) || 0) + 1));
  }, [u]), R = _(async () => {
    if (!(!a || !s || T.phase === "submitting" || T.phase === "running")) {
      E({ phase: "submitting" });
      try {
        await a.rerender(s), E({ phase: "running", seenActive: !1 }), await o();
      } catch (z) {
        E({ phase: "failed", message: (z == null ? void 0 : z.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, T.phase, o]), C = l ? yb : !c || T.phase === "running" || T.phase === "submitting" ? gb : "";
  return W(() => ({
    available: i,
    blockedReason: C,
    port: a,
    ownerJobId: d,
    target: m,
    select: $,
    close: I,
    memory: M,
    pendingEdits: L,
    savedCounts: b,
    markSaved: k,
    rerender: T,
    startRerender: R
  }), [i, C, a, d, m, $, I, M, L, b, k, T, R]);
}
function vb(e, t) {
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
function wb(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = bb({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, l = r.regions, c = a.memory.drafts, u = _((f, m) => {
    Rs(l, f) && (t === "source" && i("compare"), m != null && m.trim() && c.set(f, m), s(f));
  }, [l, s, t, i, c]);
  vb(a.available ? u : null, n);
  const d = W(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [m, g] of a.savedCounts) f.set(m, (f.get(m) || 0) + g);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const Sb = "reader-finder-input";
function Tb(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function kb(e, t = typeof window > "u" ? null : window) {
  D(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!Tb(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(Sb) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const Ri = "retainpdf.reader.sidebar.v1", Ib = ["search", "bookmarks", "issues"], Eb = 900;
function Pb() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Ri)) || "{}");
    return { tab: Ib.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function Rb(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Ri, JSON.stringify(e));
  } catch {
  }
}
function Mb() {
  const e = `(min-width: ${Eb}px)`, [t, n] = x(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function xb(e) {
  const [t] = x(Pb), [n, r] = x(null), [o, a] = x(t.tab), i = Mb(), l = _((T) => {
    r(T), T && a(T);
  }, []);
  D(() => {
    Rb({ tab: n || o });
  }, [n, o]);
  const c = _(() => r((T) => T ? null : o), [o]), u = _((T) => {
    r((E) => E === T ? null : T), a(T);
  }, []), [d, f] = x(""), [m, g] = x("");
  D(() => {
    const T = d.replace(/\s+/gu, " ").trim(), E = window.setTimeout(() => g(T), T ? 150 : 0);
    return () => window.clearTimeout(E);
  }, [d]);
  const [h, y] = x(0), v = _(() => {
    l("search"), y((T) => T + 1);
  }, [l]);
  kb(v);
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
function Ab(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : fs(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function Nb(e, t) {
  return t === null || e !== t;
}
function _b(e, t) {
  const { boot: n } = e, r = A(null), o = A(null);
  D(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = Xe(e.viewStateKey), s = Ab({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: Rt()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      Nb(e.mode, o.current) && (o.current = null, _n(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const Lb = [];
function Cb(e) {
  const { sessionFiles: t } = e, [n, r] = x({}), o = A({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = _((y, v) => {
    r((S) => ({ ...S, [v]: { url: o.current[v], nodes: y } }));
  }, []), s = W(() => {
    const y = n.source;
    if (y && y.url === t.sourceUrl && y.nodes.length) return y.nodes;
    const v = n.translated;
    return v && v.url === t.translatedUrl && v.nodes.length ? v.nodes : Lb;
  }, [n, t.sourceUrl, t.translatedUrl]), i = A({}), [l, c] = x(0), u = _((y, v) => {
    i.current[v] = { url: o.current[v], pdf: y }, c((S) => S + 1);
  }, []), [d, f] = x(null), m = _((y) => f(y), []), g = _(() => f(null), []);
  D(() => f(null), [e.viewStateKey]);
  const h = W(() => {
    const y = (v, S) => {
      const b = i.current[v];
      return b && b.url === S ? b.pdf : null;
    };
    return { source: y("source", t.sourceUrl), translated: y("translated", t.translatedUrl) };
  }, [l, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: m, closeZoom: g, zoomDocuments: h };
}
function $b() {
  const e = td(), { boot: t, panes: n, session: r } = e, o = py(e.viewStateKey), a = o.panel, s = o.setPanel, i = a !== null, l = fb(), { reserveRight: c } = l, u = i || c > 0, d = xb(e), { finder: f, findTerm: m } = d, g = !!f && d.pinned, [h, y] = x(!1), v = h && d.pinned, S = _(() => {
    s(null);
  }, []);
  mb(c, a, S);
  const { liveTranslationVisible: b, setLiveTranslationVisible: w, paneComposition: T, liveToggles: E, sourceViewOnly: M, visiblePdfMode: P } = ub(
    e,
    i,
    lb(e.shell.shellWidth, u || g || v)
  );
  _b(e, M);
  const L = a || (e.mode === "compare" ? "compare" : "reading"), { docDark: $, toggleDocDark: I } = tb();
  ld({
    toggleDocDark: I,
    mode: P,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    currentPage: e.currentPage,
    numPages: n.hudNumPages,
    goToPage: e.goToPage,
    enabled: e.showHud
  });
  const { latestLivePage: k, jumpToLatestLivePage: R, offerCompletion: C, setCompletionDismissedKey: z, sourcePaneAction: j } = db(e, {
    liveTranslationVisible: b,
    setLiveTranslationVisible: w,
    liveToggles: E,
    sourceViewOnly: M,
    visiblePdfMode: P
  }), U = _((J) => {
    const be = cb(J, e.liveTranslationAvailable);
    be !== null && w(be), e.setModeKeepingPage(J);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), re = _((J) => {
    s(J);
  }, []), [se] = x(vy), oe = _((J) => e.jumpToAnchor({ block_id: J }), [e.jumpToAnchor]), he = Jy(e.sourceOnly ? "" : r.jobId, e.currentPage, oe), [le, Se] = x(null), fe = _((J, be) => e.jumpToAnchor({ block_id: J }, be), [e.jumpToAnchor]), { bookmarks: de, onPdfOutline: me, onPdfDocument: xe, zoomItem: ue, setZoomItem: O, zoomBlock: V, closeZoom: K, zoomDocuments: pe } = Cb(e), { blockEdit: ie, editBlock: X, revisedBlocks: ke } = wb(e, P, se), [Ne, G] = x(null), ge = _(() => G(null), []), Te = qh({ documentId: r.documentId, jobId: r.jobId }), [H, ae] = x(!1), ce = H ? null : r.translatedLayout, _e = e.sessionFiles.translatedUrl, Le = A(null), Ae = _(() => {
    var J;
    if (!_e) return Promise.resolve(null);
    if (((J = Le.current) == null ? void 0 : J.url) !== _e) {
      const be = ts(_e).catch((ln) => (console.warn("[reader] 译文 PDF 没读到：", ln), Le.current = null, null));
      Le.current = { url: _e, promise: be };
    }
    return Le.current.promise;
  }, [_e]), Ke = W(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: H,
      setUsePdf: ae,
      layout: ce,
      loadPdf: Ae
    }),
    [r.translatedLayout, H, ce, Ae]
  ), {
    readerApi: je,
    contributionStore: F,
    contributions: q,
    pageLayers: te,
    compareVersion: we,
    textMarks: Ce,
    menuSections: Oe,
    pointerTakenId: Be
  } = hb(e, l, {
    translationVersions: Te,
    bookmarks: de,
    regionHover: se,
    assistantPanel: a,
    closeAssistant: S,
    visiblePdfMode: P,
    changeWorkspace: U,
    jumpToBlockIn: fe,
    zoomDocuments: pe,
    editBlock: ie.available && !ie.blockedReason ? X : null,
    translatedPane: Ke,
    panelHost: le
  }), B = !!Be, [Y, Q] = x([]), ne = W(() => ({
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
    regionHover: se,
    jumpToBlock: oe,
    revisedBlocks: ke,
    onPdfOutline: me,
    onPdfDocument: xe,
    zoomBlock: V,
    textMarks: Ce,
    pageLayers: te,
    editBlock: ie.available ? X : void 0,
    blockEdit: ie,
    editShowsSource: P !== "compare",
    findTerm: f === "search" ? m : "",
    compareVersion: we,
    translatedLayout: ce,
    pointerTaken: B,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: M,
    download: e.download,
    goToPage: e.goToPage,
    assistant: { select: re, close: S },
    docDark: $,
    toggleDocDark: I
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
    se,
    oe,
    ke,
    me,
    xe,
    V,
    Ce,
    te,
    ie,
    X,
    P,
    f,
    m,
    we,
    ce,
    B,
    e.sourceOnly,
    M,
    e.download,
    e.goToPage,
    re,
    S,
    $,
    I
  ]), ye = W(() => ({
    currentPage: e.currentPage,
    numPages: n.hudNumPages
  }), [e.currentPage, n.hudNumPages]), ee = [
    ss,
    `is-workspace-${L}`,
    i ? "is-assistant-open" : "",
    f ? "is-finder-open" : "",
    g ? "is-sidebar-pinned" : "",
    v ? "is-toc-docked" : "",
    T.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ p(Gm, { api: je, store: F, children: /* @__PURE__ */ p(Zf, { value: ne, hud: ye, children: /* @__PURE__ */ N(
    "div",
    {
      className: ee,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": L,
      "data-pointer-taken": Be || void 0,
      onContextMenu: (J) => {
        const be = Xy(J);
        if (!be) return;
        const ln = [
          ...$y(e.viewStateKey),
          ...Wo(q, { target: J.target, clientX: J.clientX, clientY: J.clientY, page: be.page })
        ];
        !ln.length && !Oe.length || (J.preventDefault(), Q(ln), G(be));
      },
      children: [
        /* @__PURE__ */ N("div", { className: "reader-workspace", children: [
          v ? /* @__PURE__ */ p(Aa, { bookmarks: de, onJumpPage: e.goToPage, onJumpBlock: oe, pinned: !0, docked: !0, onPinChange: y }) : null,
          /* @__PURE__ */ p(ob, { state: d, bookmarkScope: e.viewStateKey, issues: he }),
          /* @__PURE__ */ N("div", { className: "reader-stage", children: [
            /* @__PURE__ */ p(
              Bm,
              {
                mode: P,
                documentReady: !!r.jobId,
                sourceViewOnly: M,
                onModeChange: U,
                compareExtra: /* @__PURE__ */ p(vr, { place: "compare" }),
                liveTranslation: E.topBarPill ? {
                  visible: b,
                  state: e.liveTranslation,
                  onToggle: () => w((J) => !J),
                  latestPage: b ? k : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: R
                } : null,
                completion: C ? {
                  onOpenCompare: () => {
                    z(e.viewStateKey), U("compare");
                  }
                } : null,
                start: /* @__PURE__ */ p(pd, { onBeforeClose: r.prepareClose })
              }
            ),
            v ? null : /* @__PURE__ */ p(Aa, { bookmarks: de, onJumpPage: e.goToPage, onJumpBlock: oe, pinned: h, onPinChange: y }),
            /* @__PURE__ */ p(Ay, { active: a }),
            /* @__PURE__ */ p(Hy, { scope: e.viewStateKey, menuItemsAt: (J) => Wo(q, J) }),
            /* @__PURE__ */ p(Am, { paneComposition: T, markdownSplit: i, assistantSplit: u, liveTranslation: e.liveTranslation, sourcePaneAction: j }),
            /* @__PURE__ */ p(jg, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ p(
              hy,
              {
                mode: P,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ p(Ty, { open: f, onToggle: d.toggleSidebar, issueCount: he.issues.length }),
                leftSlot: /* @__PURE__ */ p(Zy, { edit: ie }),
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
                /* @__PURE__ */ p(eg, { active: a }),
                /* @__PURE__ */ p("div", { className: "reader-dock-body", ref: Se })
              ]
            }
          )
        ] }),
        i ? /* @__PURE__ */ p(Bg, {}) : null,
        /* @__PURE__ */ p(
          ab,
          {
            session: r,
            zoomDocuments: pe,
            translatedLayout: ce,
            zoomItem: ue,
            setZoomItem: O,
            closeZoom: K,
            visiblePdfMode: P
          }
        ),
        /* @__PURE__ */ p(Yy, { menu: Ne, onClose: ge, actions: Y, sections: Oe }),
        /* @__PURE__ */ p(Qm, { extensions: Or }),
        /* @__PURE__ */ p(by, {})
      ]
    }
  ) }) });
}
function ov() {
  return /* @__PURE__ */ p($b, {});
}
export {
  ov as R,
  $b as a,
  tv as b,
  nv as c,
  Th as d,
  Ih as e,
  co as f,
  ev as g,
  Zb as h,
  Qb as r,
  rv as s,
  qe as u
};
//# sourceMappingURL=ReaderApp-DlDVwBEn.js.map

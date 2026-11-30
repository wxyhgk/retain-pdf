var Bi = Object.defineProperty;
var lo = (e) => {
  throw TypeError(e);
};
var Hi = (e, t, n) => t in e ? Bi(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var co = (e, t, n) => Hi(e, typeof t != "symbol" ? t + "" : t, n), uo = (e, t, n) => t.has(e) || lo("Cannot " + n);
var Ot = (e, t, n) => (uo(e, t, "read from private field"), n ? n.call(e) : t.get(e)), fo = (e, t, n) => t.has(e) ? lo("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), mo = (e, t, n, r) => (uo(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as N, jsx as h, Fragment as ve } from "react/jsx-runtime";
import { useState as x, useEffect as O, useMemo as K, useCallback as A, useRef as _, useLayoutEffect as Ce, memo as an, createContext as sn, useContext as pt, Fragment as Ln, forwardRef as ji, useImperativeHandle as Er, useSyncExternalStore as Cn, Component as Ui, Suspense as Ha, lazy as ja, useId as Ua } from "react";
import { pdfjs as Tn, Page as Wi, Document as Ki } from "react-pdf";
import { getReaderAdapters as He, requireAdapter as $t } from "./adapters.js";
import { resolveReaderDownloadName as Vi, resolveReaderDownloadUrls as qi, READER_PROGRESS_COPY as Ze, trimString as En, READER_DOWNLOAD_ACTIONS as Ji, disabledReason as Gi } from "./runtime/state.js";
import { r as Xi, b as Yi } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as Qn, isFinishedJobStatus as Qt } from "@retainpdf/domain/job";
import { n as Wa, d as Zi, f as Fn, k as ho, b as Qi, c as el, j as ze, p as dt, g as tl, l as gt, i as nl } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as rl } from "@retainpdf/api/documents";
import { isReaderTransportError as ol, createReaderTransportError as al } from "./contracts.js";
import { toast as er, Toaster as sl } from "sonner";
import { ChevronLeft as Ka, PenLine as In, ZoomIn as il, Check as Ir, X as ft, Copy as Va, ChevronUp as ll, ChevronDown as Pn, History as cl, LoaderCircle as ul, Pin as qa, LogOut as dl, FileText as Ja, Columns2 as Ga, Languages as Xa, Radio as fl, ArrowDownToLine as ml, CheckCircle2 as hl, NotebookPen as Pr, StickyNote as Ya, MessageSquareText as pl, Trash2 as Za, Pencil as gl, FileImage as yl, MessageCircle as Qa, Scan as bl, GitCompareArrows as vl, CodeXml as wl, Highlighter as Sl, Eraser as kl, Undo2 as Tl, BookText as El, ChevronRight as es, Minus as ts, Plus as ns, ArrowLeft as Il, CircleHelp as Pl, Download as Rl, Bookmark as Ml, Star as rs, Contrast as xl, Search as os, PinOff as Nl } from "lucide-react";
import { Button as Y, Textarea as as, IconButton as ht, Input as Rr } from "@retainpdf/ui";
import { e as ss, m as Al, a as is, c as _l } from "./markdown-math-B8jhIfTG.js";
import { createPortal as Ll } from "react-dom";
const Cl = (...e) => {
  var t, n;
  return ((n = (t = He()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, $l = "", Dl = Object.freeze({
  progress: "retainpdf-reader-progress"
}), Mr = (e) => {
  var t, n;
  return ((n = (t = He()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, vv = (...e) => {
  var n;
  return (((n = He()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, wv = () => {
  var e, t;
  return ((t = (e = He()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, Qe = () => $t("defaultReaderDataPort"), po = () => $t("defaultReaderPageConfigPort"), go = {
  get apiPrefix() {
    return Qe().apiPrefix;
  },
  fetchProtected: (...e) => Qe().fetchProtected(...e),
  loadMarkdownPayload: (e) => Qe().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => Qe().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => Qe().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => Qe().loadJobPayload(e),
  loadReaderPayload: (e, t) => Qe().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => Qe().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return Qe().liveTranslation;
  }
}, ls = {
  messageTargetOrigin: () => po().messageTargetOrigin(),
  readerJobId: () => po().readerJobId()
}, Ol = () => {
  var e;
  return ((e = He()) == null ? void 0 : e.liveTranslation) ?? null;
}, _t = () => {
  var t;
  const e = He();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, ot = () => {
  const e = He();
  if (e != null && e.sessionData) return e.sessionData;
  const t = e == null ? void 0 : e.defaultReaderDataPort;
  if (!t) throw new Error("Reader adapter missing: defaultReaderDataPort (call setReaderAdapters)");
  return {
    loadReaderPayload: t.loadReaderPayload,
    // 旧宿主 / 测试替身可能没有这个方法：缺了就是 undefined，session 照旧一并加载。
    loadReaderOptionalArtifacts: t.loadReaderOptionalArtifacts,
    loadJobPayload: t.loadJobPayload,
    fetchDocumentByJobId: (...n) => $t("fetchDocumentByJobId")(...n),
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
}, zl = (...e) => {
  var t, n;
  return ((n = (t = He()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, Fl = () => {
  var e, t;
  return ((t = (e = He()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, Bl = (...e) => {
  var t, n;
  return ((n = (t = He()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, Hl = (...e) => {
  var t, n;
  return ((n = (t = He()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Vi(...e);
}, jl = (...e) => {
  var t, n;
  return ((n = (t = He()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? qi(...e);
}, Ul = (...e) => $t("downloadProtectedResource")(...e), Wl = (...e) => $t("failDownloadToast")(...e), Sv = (e, t) => $t("resolveMarkdownAssetUrl")(e, t), yo = "/api/v1", cs = 2 * 1024 * 1024;
function us(e) {
  const t = new Tn.PDFDataRangeTransport(e.length, null);
  return t.requestDataRange = (n, r) => {
    e.fetchRange(n, r).then(
      (o) => t.onDataRange(n, o),
      () => {
        t.abort();
      }
    );
  }, t;
}
let bo = !1;
function ds() {
  if (bo)
    return;
  const e = _t().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Tn.GlobalWorkerOptions.workerSrc = e, bo = !0);
}
const Kl = 48 * 1024 * 1024;
function Vl(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const ql = 2, Be = /* @__PURE__ */ new Map();
function tr(e, t) {
  Be.delete(e), Be.set(e, t);
}
function vo(e) {
  if (Be.size < ql) return;
  const t = Be.keys().next().value;
  t && Be.delete(t);
}
async function Jl(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function xr(e, t = _t().fetchProtected, n = {}) {
  var u, d, f, m, g, p, y, S, w;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Be.has(r)) {
    const b = Be.get(r);
    return tr(r, b), b;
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
    const v = await Jl(s);
    throw v && (b.reason = v), b;
  }
  const i = Gl(r, s, t);
  if (i) {
    o.abort();
    const b = { ranged: i };
    return vo(), Be.set(r, b), b;
  }
  (y = (p = n.signal) == null ? void 0 : p.addEventListener) == null || y.call(p, "abort", a, { once: !0 });
  let l;
  try {
    l = await s.arrayBuffer();
  } finally {
    (w = (S = n.signal) == null ? void 0 : S.removeEventListener) == null || w.call(S, "abort", a);
  }
  const c = { data: new Uint8Array(l) };
  return Be.has(r) ? tr(r, c) : (vo(), Be.set(r, c)), c;
}
function Gl(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < Kl ? null : {
    url: e,
    length: o,
    async fetchRange(i, l) {
      const c = await n(e, { headers: { Range: `bytes=${i}-${l - 1}` } });
      if (c.status !== 206) throw new Error(`读取 PDF 片段失败 (${c.status})`);
      return new Uint8Array(await c.arrayBuffer());
    }
  };
}
const Xl = { file: null, loading: !1, error: "" }, Yl = { file: null, loading: !0, error: "" };
function Zl(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = x(null);
  if (O(() => {
    if (t || !n) return;
    const s = Be.get(n);
    if (s) {
      tr(n, s);
      return;
    }
    const i = new AbortController();
    return xr(n, void 0, { signal: i.signal }).then((l) => {
      i.signal.aborted || o({ url: n, file: l, loading: !1, error: "" });
    }).catch((l) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (l == null ? void 0 : l.message) || String(l) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Xl;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = Be.get(n);
  return a ? { file: a, loading: !1, error: "" } : Yl;
}
async function fs(e, t) {
  ds();
  const n = await xr(Mr(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = _t(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: cs,
    disableAutoFetch: !0
  };
  return await ("ranged" in n ? Tn.getDocument({ ...o, range: us(n.ranged) }) : Tn.getDocument({ ...o, data: n.data })).promise;
}
function Ql() {
  const e = () => {
    var r;
    return Xi(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = x(e);
  return O(() => {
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
function ec() {
  const e = Ql(), t = K(() => Bl(ls), [e]), n = K(() => Fl(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function tc(e) {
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
  }), f = l.documentId === t ? l.jobId : "", m = u.documentId === t ? u.jobId : "", g = n || f, [p, y] = x({
    jobId: "",
    documentId: ""
  }), S = p.jobId === g ? p.documentId : "", w = t || S, b = !!t && !g, [v, k] = x(null), I = (v == null ? void 0 : v.sessionIdentity) === r && v.documentId === w ? v : null, M = b || !!I, P = A((D) => {
    const E = `${D.documentId || ""}`.trim();
    if (!E || a.current && a.current !== E) return;
    if (!a.current && s.current)
      y({
        jobId: s.current,
        documentId: E
      });
    else if (!a.current)
      return;
    const T = `${D.revision || ""}`.trim() || `${Date.now()}`;
    k({
      documentId: E,
      revision: T,
      sessionIdentity: o.current
    }), i();
  }, []);
  O(() => {
    k((D) => D && D.sessionIdentity !== r ? null : D);
  }, [r]);
  const $ = A((D) => {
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
        y((E) => E.jobId === D.jobId && E.documentId === D.documentId ? E : { jobId: D.jobId, documentId: D.documentId });
        break;
      case "committed-source":
        k({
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
    resolvedJobDocument: p,
    setResolvedJobDocument: y,
    jobDocumentId: S,
    documentId: w,
    sourceOnly: b,
    committedDocumentSource: v,
    setCommittedDocumentSource: k,
    activeCommittedDocumentSource: I,
    sourceViewOnly: M,
    refreshCommittedDocument: P,
    applyIdentityEvent: $
  };
}
function wo(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function nc(e) {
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
function So(e, t) {
  return Mr(Qn(e, t));
}
function rc(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function oc(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !rc(a, t))
      return a.replace(/\.pdf$/i, "");
  }
  return "";
}
function nr({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: Dl.progress,
        stage: n,
        percent: e,
        text: t
      },
      ls.messageTargetOrigin()
    );
  } catch {
  }
}
function Rn(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), nr({ percent: t, text: n, stage: r });
}
function ac(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, l] = x(null), [c, u] = x(null), [d, f] = x(""), [m, g] = x(0), p = d === n ? i : null, y = d === n ? c : null, S = wo(p), w = Qt(S), b = A(() => {
    g(($) => $ + 1);
  }, []), v = A(($) => {
    l($.jobPayload), u($.manifestPayload), f($.sessionIdentity);
  }, []), k = A(($) => {
    l(null), u(null), f($);
  }, []), I = _(""), M = _(""), P = A(async () => {
    const $ = o.current;
    if (!$ || I.current === $) return;
    const D = ot().loadJobPayload;
    if (typeof D != "function") return;
    const E = a.current.value;
    I.current = $;
    try {
      const T = await D($);
      if (s.current || a.current.value !== E || o.current !== $ || !T || typeof T != "object")
        return;
      const R = wo(T);
      l(T), f(r.current), !Qt(R) && M.current === $ && (M.current = ""), R === "succeeded" && M.current !== $ && (M.current = $, g((C) => C + 1));
    } catch {
    } finally {
      I.current === $ && (I.current = "");
    }
  }, []);
  return O(() => {
    M.current = "";
  }, [n]), O(() => {
    if (!t || w || !p) return;
    const $ = window.setInterval(() => {
      document.visibilityState !== "hidden" && P();
    }, 1e3);
    return () => window.clearInterval($);
  }, [w, P, p, t]), {
    jobPayload: i,
    setJobPayload: l,
    manifestPayload: c,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: p,
    scopedManifestPayload: y,
    jobStatus: S,
    jobTerminal: w,
    jobRefreshRevision: m,
    refreshJobArtifacts: b,
    refreshJobStatus: P,
    publishPayload: v,
    clearPayload: k
  };
}
function rr(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function sc(e, t) {
  e(t), rr(t);
}
function ic(e) {
  const [t, n] = x(e ? "source" : "compare"), r = A((a) => {
    e && a !== "source" || (n(a), rr(a));
  }, [e]), o = A((a) => {
    sc(n, a);
  }, []);
  return O(() => (e && document.documentElement.classList.add("reader-source-only"), rr(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function ko(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function lc(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: ko(n.active_job_id),
    activeVersionId: ko(n.active_version_id)
  };
}
function cc(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function uc(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function dc(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const fc = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function mc(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = fc.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function hc(e) {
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
async function or(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: a, setBoot: s } = e;
  if (!t || a.isInactive())
    return null;
  Rn(s, r, n, "download");
  const i = await xr(t, _t().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (Rn(s, o, n, "download"), i);
}
async function pc(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Rn(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let a = null, s = null;
  t && o.push(
    or({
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
    or({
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
function gc(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function yc({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = rl,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(gc(o.href, t, a)), !0);
}
const Se = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Nr = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Se(t[0]), Se(t[1]), Se(t[2])];
};
function zt([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function ms(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Se(t.index));
  if (n < 0 || !(Se(t.width) > 0) || !(Se(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const l = i, c = Array.isArray(l.rect) ? l.rect.map(Se) : [];
    return c.length === 4 && c[2] > c[0] && c[3] > c[1] ? [{ block: `${l.block || ""}`, rect: c, fill: Nr(l.fill) }] : [];
  }), o = To(t.blocks), a = Bn(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const l = i, c = `${l.id || ""}`;
    return c ? [{ id: c, cover: Bn([l.cover])[0] ?? null, rules: Bn(l.rules), blocks: To(l.blocks) }] : [];
  });
  return { index: n, width: Se(t.width), height: Se(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function Bn(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Se) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Nr(n.fill) }] : [];
  });
}
function To(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = Se(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((a) => {
      const s = a, i = (Array.isArray(s.items) ? s.items : []).flatMap((l) => {
        const c = l;
        return typeof c.tex == "string" ? [{
          x: Se(c.x),
          tex: c.tex,
          display: !!c.display,
          w: Se(c.w),
          h: Se(c.h),
          d: Se(c.d),
          ...typeof c.svg == "string" && c.svg ? { svg: c.svg } : {}
        }] : typeof c.t == "string" && c.t ? [{
          x: Se(c.x),
          t: c.t,
          ...c.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof c.font == "string" && c.font ? { font: c.font } : {}
        }] : [];
      });
      return { text: `${s.text || ""}`, x: Se(s.x), baseline: Se(s.baseline), width: Se(s.width), justified: !!s.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Nr(n.color), lines: o }];
  });
}
function bc(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = ms(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function vc(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Se(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return bc(a, o);
}
const wc = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), Sc = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function kc(e) {
  const t = `${e || ""}`.trim();
  return wc.has(t) ? t : "not_kept";
}
const Eo = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, Tc = (e) => `RPR ${e}`;
async function ar(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = Eo(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: kc(a.reason), generate: i, source: null };
  const l = /* @__PURE__ */ new Map();
  for (const S of Array.isArray(a.pages) ? a.pages : []) {
    const w = S, b = Math.floor(Se(w.index));
    b >= 0 && l.set(b + 1, `${w.url || `${r}/pages/${b}`}`);
  }
  const c = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((S) => {
    const w = S;
    return w.family && w.url ? [{ key: `${w.key || ""}` || void 0, family: Tc(`${w.family}`), weight: Se(w.weight) || 400, url: `${w.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((S) => `${S}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((S) => Math.floor(Se(S))) : [], m = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(S) {
      const w = f.indexOf(S - 1);
      return w >= 0 ? w + 1 : null;
    }
  } : null, g = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), y = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(l.keys()),
    fonts: c,
    background: m,
    loadPage(S) {
      const w = l.get(S);
      if (!w) return Promise.resolve(null);
      let b = g.get(S);
      return b || (b = n(w).then(async (v) => v.ok ? ms(Eo(await v.json())) : null).catch(() => null), g.set(S, b)), b;
    },
    loadMath(S) {
      let w = p.get(S);
      return w || (w = n(`${r}/${S.replace(/^\/+/, "")}`).then(async (b) => b.ok ? b.text() : null).catch(() => null), p.set(S, w)), w;
    },
    async loadFont(S) {
      const w = await n(S.url);
      if (!w.ok) throw new Error(`字体 HTTP ${w.status}`);
      return w.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: y };
}
function Ec(e, t = fetch) {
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
function hs(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const Io = /* @__PURE__ */ new Set();
async function Ic(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (Io.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), Io.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function ps(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await Ic(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function Pc() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const Rc = 5e3, Mc = 360;
function gs() {
  try {
    const e = go.fetchProtected;
    return {
      apiPrefix: go.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? Mr(t) : t, n))
    };
  } catch {
    return null;
  }
}
function xc(e, t) {
  const [n, r] = x({ status: "idle" }), [o, a] = x(0), s = _(Pc()).current, i = _(gs()).current;
  O(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const g = await vc(s);
        d = g ? Ec(g) : null;
      } else {
        const g = await ar(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!g.source) {
          if (u) {
            const p = Sc.has(g.reason || "");
            r((y) => y.status === "generating" || p ? { status: "generating" } : { status: "unavailable", reason: g.reason || "not_kept", generate: g.generate });
          }
          return;
        }
        d = g.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, m = await ps(f.fonts, (g) => f.loadFont(g));
      if (u) {
        if (!m) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: hs(f.fonts) });
      }
    })().catch((d) => {
      console.warn("[render-layout] 版面没读到：", d), u && r({ status: "unavailable", reason: "failed", generate: null });
    }), () => {
      u = !1;
    };
  }, [s, t, e, i, o]);
  const l = n.status === "unavailable" ? n.generate : null, c = A(() => {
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
  return O(() => {
    if (n.status !== "generating" || !i) return;
    let u = 0;
    const d = setInterval(() => {
      if (u += 1, u > Mc) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      ar(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((m) => m + 1));
      }).catch(() => {
      });
    }, Rc);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: c };
}
const Nc = 3e3, Ac = ["erase", "tables"];
function _c(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function Lc(e) {
  return !!(e && e.fonts.length && Ac.every((t) => e.features.has(t)));
}
async function Cc(e, { signal: t, waitMs: n = Nc } = {}) {
  const r = gs();
  if (!e || !r || _c()) return null;
  const o = (async () => {
    const l = (await ar(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !Lc(l) || t != null && t.aborted ? null : await ps(l.fonts, (u) => l.loadFont(u)) ? { source: l, fontFamily: hs(l.fonts) } : null;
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
const dn = {
  regions: null,
  metadata: null
};
function $c(e) {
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
    sessionEpochRef: p,
    closingRef: y,
    activeLoadAbortRef: S
  } = e, [w, b] = x(""), [v, k] = x(""), [I, M] = x(null), [P, $] = x(null), [D, E] = x(null), [T, R] = x(!1), [C, B] = x(""), [V, W] = x([]), [te, ne] = x(!1), [se, de] = x(() => ({
    source: null,
    translated: null
  })), [re, ye] = x(
    dn
  ), [fe, ue] = x({
    loading: !0,
    percent: 4,
    text: Ze.boot,
    stage: "progress",
    failed: !1
  });
  return O(() => {
    const pe = new AbortController(), xe = p.current.value, ce = hc({
      sessionEpochRef: p,
      closingRef: y,
      abort: pe,
      sessionEpoch: xe
    });
    S.current = pe;
    const F = ot();
    if (y.current)
      return pe.abort(), () => {
        S.current === pe && (S.current = null);
      };
    let X = !1;
    function G(Z, he) {
      ce.markFailed(), ne(!0), ue({
        loading: !1,
        percent: 100,
        text: Z,
        stage: "failed",
        failed: !0
      }), nr({ percent: 100, text: he, stage: "failed" });
    }
    function me() {
      R(!0), X || ne(!0), ue({
        loading: !1,
        percent: 100,
        text: Ze.ready,
        stage: "ready",
        failed: !1
      }), nr({ percent: 100, text: Ze.ready, stage: "ready" });
    }
    function oe() {
      return c != null && c.documentId ? So(
        c.documentId,
        c.revision
      ) : Cl() ? $l : F.resolveResourceUrl(Qn(r));
    }
    async function ee() {
      var ae;
      let Z = { activeJobId: "", activeVersionId: "" };
      try {
        const le = await ((ae = F.fetchDocument) == null ? void 0 : ae.call(F, r));
        le && (Z = lc(le));
      } catch {
      }
      const he = cc({
        link: Z,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!c
      });
      if (he.kind === "follow-active-job") {
        if (ce.isInactive()) return;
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
        if (ce.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: he.revision,
          sessionIdentity: l
        }), m("source");
        return;
      }
      const be = oe();
      if (ce.isInactive()) return;
      b(be), k(""), B(""), f(l);
      const j = await or({
        url: be,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: ce,
        setBoot: ue
      });
      if (!ce.isInactive()) {
        if (!j) {
          G("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        M(j), me();
      }
    }
    async function we() {
      var L;
      const Z = !c, he = !!(Z && F.loadSessionSnapshot && F.loadReaderOptionalArtifacts), be = he ? F.loadReaderOptionalArtifacts(t) : null, j = await ((L = F.loadSessionSnapshot) == null ? void 0 : L.call(F, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: c,
        includeOptionalArtifacts: Z && !he
      })), ae = j ? {
        jobPayload: j.sourcePayload,
        manifestPayload: j.manifestPayload,
        readerMetadata: j.readerMetadata,
        regionsPayload: j.regions,
        readerErrors: j.readerErrors
      } : await F.loadReaderPayload(t, {
        includeOptionalArtifacts: Z
      });
      if (ce.isInactive()) return;
      let le = null;
      if (n && !r)
        if (j && j.linkedDocument !== void 0)
          le = j.linkedDocument;
        else {
          try {
            le = await F.fetchDocumentByJobId(yo, t);
          } catch {
          }
          if (ce.isInactive()) return;
        }
      const Pe = nc(ae.jobPayload) || `${(le == null ? void 0 : le.document_id) || ""}`.trim();
      Pe && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Pe
      });
      const Re = uc({
        payloadDocumentId: Pe,
        linkedActiveJobId: `${(le == null ? void 0 : le.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(le == null ? void 0 : le.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!c
      });
      if (Re.kind === "restore-committed-source") {
        if (ce.isInactive()) return;
        u({
          type: "committed-source",
          documentId: Re.documentId,
          revision: Re.revision,
          sessionIdentity: l
        }), m("source");
        return;
      }
      const _e = F.resolveReaderSourcePdf(ae.manifestPayload), We = F.resolveReaderTranslatedPdfUrl(ae.jobPayload, ae.manifestPayload), Fe = typeof _e == "string" ? _e : F.resolveReaderArtifactUrl(_e), Ne = r || Pe, $e = c != null && c.documentId ? So(
        c.documentId,
        c.revision
      ) : Fe || (Ne ? F.resolveResourceUrl(Qn(Ne)) : ""), De = c ? "" : We || "";
      b($e || ""), k(De), B(oc(ae.jobPayload, t)), d({
        jobPayload: ae.jobPayload || null,
        manifestPayload: ae.manifestPayload || null,
        sessionIdentity: l
      });
      let Ke = null;
      const Ge = () => (Ke = De ? Cc(t, { signal: ce.signal }) : Promise.resolve(null), pc({
        sourceFinal: $e || "",
        translatedFinal: Ke.then((z) => z ? "" : De),
        fence: ce,
        setBoot: ue
      })), Xe = !!($e || De), Oe = be && Xe ? Ge() : null;
      Oe == null || Oe.catch(() => {
      });
      const H = (z) => {
        ce.isInactive() || (W(c ? [] : Wa(z.regionsPayload)), de(c ? { source: null, translated: null } : Zi(z.readerMetadata)), ye(c ? dn : z.readerErrors ?? dn), ne(!0));
      };
      if (be ? (X = !0, be.then(H)) : H(ae), !Xe) {
        G(Ze.failed, Ze.failed);
        return;
      }
      const Q = await (Oe ?? Ge());
      if (Q.status !== "inactive") {
        if (Q.status === "incomplete") {
          G("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        M(Q.sourceBytes), $(Q.translatedBytes), E(await Ke ?? null), me();
      }
    }
    async function Ie() {
      R(!1), M(null), $(null), E(null), W([]), ne(!1), de({ source: null, translated: null }), ye(dn), Rn(ue, 8, Ze.metadata, "metadata");
      try {
        if (s) {
          await ee();
          return;
        }
        if (!t) {
          G(Ze.failed, Ze.failed);
          return;
        }
        await we();
      } catch (Z) {
        if (ce.isClosedOrStale() || (Z == null ? void 0 : Z.name) === "AbortError") return;
        ce.markFailed();
        const he = Number(Z == null ? void 0 : Z.status), be = `${(Z == null ? void 0 : Z.reason) || ""}`, j = mc({ status: he, reason: be, sessionJobId: t });
        if (j && (await yc({
          apiPrefix: yo,
          documentId: j,
          expiredJobId: t
        }) || ce.isClosedOrStale()))
          return;
        if (dc({
          status: he,
          reason: be,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), m("source");
          return;
        }
        const ae = Z instanceof Error ? Z.message : Ze.failed;
        G(ae, ae);
      }
    }
    return Ie(), () => {
      pe.abort(), S.current === pe && (S.current = null);
    };
  }, [t, r, o, a, s, i, c, g, n, l, u, d, f, m]), {
    sourceUrl: w,
    translatedUrl: v,
    sourceFile: I,
    translatedFile: P,
    translatedLayout: D,
    assetsReady: T,
    title: C,
    regions: V,
    regionsSettled: te,
    readerMetadata: se,
    readerErrors: re,
    boot: fe
  };
}
function Dc() {
  const e = _(!1), t = _(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = ec(), s = _({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = _(a), l = _(""), c = _(""), u = _(() => {
  }), d = A(() => u.current(), []), f = tc({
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
    sourceOnly: p,
    sourceViewOnly: y
  } = f, { mode: S, setMode: w, switchSessionMode: b } = ic(y);
  u.current = () => {
    b("source");
  }, i.current = a, l.current = g, c.current = m;
  const v = ac({
    sessionJobId: m,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: c,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: k,
    scopedManifestPayload: I,
    jobStatus: M,
    jobTerminal: P,
    jobRefreshRevision: $,
    refreshJobArtifacts: D,
    refreshJobStatus: E
  } = v, T = $c({
    sessionJobId: m,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: p,
    locationKey: n,
    sessionIdentity: a,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: v.publishPayload,
    clearPayload: v.clearPayload,
    switchSessionMode: b,
    jobRefreshRevision: $,
    sessionEpochRef: s,
    closingRef: e,
    activeLoadAbortRef: t
  }), R = A(() => {
    var B;
    e.current = !0, (B = t.current) == null || B.abort();
  }, []), C = K(
    () => ({
      fetchProtected: ot().fetchProtected,
      jobId: m,
      jobPayload: k,
      manifestPayload: I,
      sourceUrl: T.sourceUrl,
      translatedUrl: T.translatedUrl,
      sourceOnly: y
    }),
    [m, k, I, T.sourceUrl, T.translatedUrl, y]
  );
  return {
    jobId: m,
    jobStatus: M,
    workflow: `${(k == null ? void 0 : k.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: P,
    documentId: g,
    sessionIdentity: a,
    sourceOnly: p,
    mode: S,
    setMode: w,
    sourceUrl: T.sourceUrl,
    translatedUrl: T.translatedUrl,
    sourceFile: T.sourceFile,
    translatedFile: T.translatedFile,
    translatedLayout: T.translatedLayout,
    assetsReady: T.assetsReady,
    boot: T.boot,
    title: T.title,
    regions: T.regions,
    regionsSettled: T.regionsSettled,
    readerMetadata: T.readerMetadata,
    readerErrors: T.readerErrors,
    download: C,
    refreshJobArtifacts: D,
    refreshJobStatus: E,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: R
  };
}
const Oc = 160, zc = 8, Fc = 0;
function Bc() {
  const e = _(null), [t, n] = x(null), [r, o] = x(Fc), a = A((s) => {
    e.current = s, n(s);
  }, []);
  return O(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (c) => {
      !Number.isFinite(c) || c < Oc || o((u) => Math.abs(u - c) < zc ? u : c);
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
function Hc(e) {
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
const Hn = { source: 0, translated: 0 };
function jc(e, t) {
  const {
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    sourceUrl: a,
    translatedUrl: s,
    sourceFile: i,
    translatedFile: l
  } = e, c = `${(t == null ? void 0 : t.identityKey) || ""}\0${a}\0${s}`, u = _(c);
  u.current = c;
  const [d, f] = x(() => ({
    identity: c,
    pages: Hn
  })), [m, g] = x(() => ({ identity: c, tick: 0 })), p = d.identity === c ? d.pages : Hn, y = m.identity === c ? m.tick : 0, S = Hc({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!l || !!e.translatedHtml
  }), { primaryPane: w } = S, b = A((E, T) => {
    u.current === c && f((R) => {
      const C = R.identity === c ? R.pages : Hn;
      return C[T] === E && R.identity === c ? R : {
        identity: c,
        pages: { ...C, [T]: E }
      };
    });
  }, [c]), v = _(null), k = A(() => {
    v.current && clearTimeout(v.current);
    const E = c;
    v.current = setTimeout(() => {
      v.current = null, u.current === E && g((T) => ({
        identity: E,
        tick: T.identity === E ? T.tick + 1 : 1
      }));
    }, 60);
  }, [c]);
  O(() => (v.current && (clearTimeout(v.current), v.current = null), f((E) => E.identity === c && E.pages.source === 0 && E.pages.translated === 0 ? E : { identity: c, pages: { source: 0, translated: 0 } }), g((E) => E.identity === c && E.tick === 0 ? E : { identity: c, tick: 0 }), () => {
    v.current && (clearTimeout(v.current), v.current = null);
  }), [c]);
  const I = K(
    () => Math.max(p.source, p.translated),
    [p]
  ), M = w === "translated" ? p.translated : p.source || p.translated, P = t == null ? void 0 : t.userZoom, $ = t == null ? void 0 : t.shellWidth, D = `${c}-${y}-${P}-${n}-${p.source}-${p.translated}-${$}`;
  return {
    ...S,
    numPagesByPane: p,
    hudNumPages: I,
    primaryNumPages: M,
    metricsTick: y,
    onNumPages: b,
    onMetrics: k,
    rowSyncRevision: D
  };
}
const Ee = "data-reader-page", Te = "data-reader-pane", Ar = "data-natural-height", ys = "reader-react-root", bs = "reader-react-grid", vs = "reader-react-scroll-shell", ln = "reader-react-pdf-pane", ws = "reader-react-pdf-page", Mn = "reader-react-pdf-page-placeholder", _r = "reader-react-pdf-page-slot";
function xn(e, t) {
  const n = e != null ? `[${Ee}="${e}"]` : `[${Ee}]`;
  return t ? `${n}[${Te}="${t}"]` : n;
}
function Lr() {
  return `.${_r}[${Ee}]`;
}
function Nn(e) {
  return Number(e.getAttribute(Ee));
}
const Ss = 0.25, An = 1, Uc = 0.05, cn = 0.5, Wc = 16, Kc = 8, ks = Wc + Kc, Vc = 720;
function Mt() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Ts(e) {
  return Number.isFinite(e) && e < Vc;
}
function Pt(e, t = Number.POSITIVE_INFINITY) {
  return Ts(t) && (e === "source" || e === "translated") ? An : cn;
}
function nt(e) {
  return Number.isFinite(e) ? Math.min(An, Math.max(Ss, e)) : cn;
}
function en(e, t) {
  const n = nt(Number(e) + t * Uc);
  return Math.round(n * 100) / 100;
}
function qc(e) {
  return Math.round(nt(e) * 100);
}
function Es(e) {
  const n = (Number(e) || 0) - ks;
  return Math.max(160, Math.floor(n));
}
function Jc(e, t = cn) {
  const n = nt(t);
  return Es((Number(e) || 0) * n);
}
function Gc(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${Te}]`)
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
const Xc = 8;
function Yc(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Xc ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Is = 200, Zc = [
  "markdown"
], Qc = Zc;
function Ps(e) {
  return Qc.includes(e);
}
const eu = "retainpdf:reader:view:v1:", Po = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), tu = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function Rs() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function sr(e) {
  return `${e || ""}`.trim();
}
function nu({
  documentId: e,
  jobId: t
}) {
  const n = sr(e);
  if (n) return `document:${n}`;
  const r = sr(t);
  return r ? `job:${r}` : "";
}
function Ms(e) {
  const t = sr(e);
  return t ? `${eu}${t}` : "";
}
function ru(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function ou(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!Po.has(t) || !Po.has(n) || t === n))
    return { left: t, right: n };
}
function au(e) {
  return e === null ? null : Ps(e) ? e : void 0;
}
function su(e) {
  return tu.has(e) ? e : void 0;
}
function xs(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = ru(t.anchor), r = Number(t.zoom), o = su(t.mode), a = ou(t.splitLayout), s = au(t.assistantPanel);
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
function Je(e, t = Rs()) {
  const n = Ms(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? xs(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function $n(e, t, n = Rs()) {
  const r = Ms(e);
  if (!r || !n) return null;
  const o = Je(e, n), a = xs({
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
function iu(e, t, n = "") {
  var f;
  const [r, o] = x(() => {
    var m;
    return ((m = Je(n)) == null ? void 0 : m.zoom) ?? Pt(e, Mt());
  }), a = _(r), s = _(n);
  a.current = r;
  const i = _(1), l = _(((f = Je(n)) == null ? void 0 : f.zoom) !== void 0);
  O(() => {
    var p;
    if (s.current === n) return;
    s.current = n;
    const m = (p = Je(n)) == null ? void 0 : p.zoom;
    l.current = m !== void 0;
    const g = m ?? Pt(e, Mt());
    i.current = 1, a.current = g, o(g);
  }, [e, n]), O(() => {
    if (l.current) return;
    const m = Pt(e, Mt()), g = a.current;
    Math.abs(m - g) < 5e-4 || (i.current = 1, a.current = m, o(m));
  }, [e]);
  const c = A((m, g) => {
    const p = nt(m), y = a.current;
    Math.abs(p - y) < 5e-4 || (i.current = (g == null ? void 0 : g.keepScroll) === !1 ? 1 : p / (y || 1), a.current = p, l.current = !0, $n(s.current, { zoom: p }), o(p));
  }, []), u = A((m) => {
    c(en(a.current, m));
  }, [c]), d = A((m) => {
    c(Pt(m));
  }, [c]);
  return Ce(() => {
    const m = i.current;
    Math.abs(m - 1) < 1e-3 || (i.current = 1, Gc(t == null ? void 0 : t.current, m));
  }, [r, t]), { userZoom: r, onZoomChange: c, stepZoom: u, resetZoom: d };
}
const lu = 160, cu = 3e-3, Ro = 50, uu = 16, du = 800;
function fu(e, t = 0) {
  const n = t === 1 ? uu : t === 2 ? du : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Ro, Math.min(Ro, r));
  return Math.exp(-o * cu);
}
function mu(e, t, n = 0) {
  return nt(e * fu(t, n));
}
function hu(e) {
  return Math.round(nt(e) * 100) / 100;
}
function pu(e, t, n) {
  const r = nt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return nt(t) / r;
  const a = (o + ks) / r;
  return Es(a * nt(t)) / o;
}
function gu(e) {
  return Array.from(e.querySelectorAll(Lr()));
}
function yu(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function bu(e, t, n) {
  let r = null;
  for (const s of gu(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const l = yu(i, t, n);
    if ((!r || l < r.distance) && (r = { el: s, rect: i, distance: l }), l === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: a } = r;
  return {
    page: o.getAttribute(Ee) || "",
    pane: o.getAttribute(Te) || "",
    fracX: (t - a.left) / a.width,
    fracY: (n - a.top) / a.height,
    clientX: t,
    clientY: n,
    pageWidth: a.width
  };
}
function vu(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function Ns(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${Lr()}[${Ee}="${t.page}"][${Te}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (vu(n, e).scrollLeft += a);
}
function wu(e, t, n, r) {
  const o = e.querySelector(`.${bs}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const a = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - a.left}px ${r - a.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function Ft(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const Su = 600, ku = 1e3;
function Tu(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || Ns(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || c();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const l = r.setTimeout(() => c(), ku);
  function c() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(l);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return c;
}
function Eu(e, t, n) {
  const r = _(t);
  r.current = t;
  const o = _(n);
  o.current = n;
  const a = _(null), s = _(null), i = _(null);
  O(() => {
    if (!e) return;
    const l = () => {
      const u = a.current;
      if (a.current = null, !u) return;
      const d = hu(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        Ft(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, Ft(f.grid));
      }, Su), s.current = f, o.current(d, { keepScroll: !1 });
    }, c = (u) => {
      var m, g;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (m = i.current) == null || m.call(i), i.current = null;
        const p = s.current;
        p && (p.fallback && clearTimeout(p.fallback), s.current = null, Ft(p.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: bu(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = mu(d.target, u.deltaY, u.deltaMode);
      const f = pu(d.start, d.target, ((g = d.anchor) == null ? void 0 : g.pageWidth) ?? 0);
      d.grid = wu(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(l, lu);
    };
    return e.addEventListener("wheel", c, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", c);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), Ft((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Ce(() => {
    var c;
    const l = s.current;
    l && (s.current = null, l.fallback && clearTimeout(l.fallback), Ft(l.grid), !(!e || !l.anchor) && (Ns(e, l.anchor), (c = i.current) == null || c.call(i), i.current = Tu(e, l.anchor)));
  }, [t, e]);
}
function Iu(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = _(t), a = _(n), s = _(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: A((l) => {
    l !== o.current && (s.current(), a.current(l));
  }, []) };
}
const Cr = 56;
function As(e, t = Cr) {
  return e.getBoundingClientRect().top + t;
}
function _s(e, t) {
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
  const o = Nn(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const a = n.getBoundingClientRect(), s = a.height > 0 ? a.height : 1, i = Math.min(1, Math.max(0, (t - a.top) / s));
  return { el: n, page: o, fraction: i };
}
function Gt(e, t, n = Cr) {
  if (!e)
    return null;
  const r = xn(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = As(e, n), i = _s(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Lt(e, t, n = "auto", r, o = Cr) {
  if (!e || !t)
    return !1;
  const a = Math.max(1, Math.floor(Number(t.page) || 1)), s = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(xn(a, r))), i || (i = e.querySelector(xn(a))), !i)
    return !1;
  const l = e.getBoundingClientRect(), c = i.getBoundingClientRect();
  if (l.height <= 0 || c.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = c.height > 0 ? c.height : i.offsetHeight, d = e.scrollTop + (c.top - l.top), f = Math.max(0, d + s * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function Pu(e, t, n = "smooth", r) {
  return Lt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function ir(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let a = !1, s = !1;
  const i = [], l = () => {
    var u;
    if (a) return;
    Lt(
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
function Ru(e, t, n) {
  return ir(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function _n(e, t) {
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
function Mu(e, t, n = !0, r = "", o) {
  const [a, s] = x(1);
  return O(() => {
    if (!n || t <= 0) {
      s(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let l = !1, c = null, u = 0;
    const d = xn(void 0, o), f = () => {
      if (l) return;
      const p = Array.from(i.querySelectorAll(d));
      if (!p.length)
        return;
      const y = As(i), S = _s(p, y);
      S && s(S.page);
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
const xu = `canvas, .react-pdf__Page, .${ws}, .${Mn}`, Mo = /* @__PURE__ */ new WeakMap();
function Nu(e) {
  const t = Number(e.getAttribute(Ar));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = Mo.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(xu), Mo.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function Au(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function _u(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(Lr()).forEach((r) => {
    const o = Nn(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = Nu(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function Lu(e, t, n = "", r) {
  const [o, a] = x(() => /* @__PURE__ */ new Map()), s = _(o), i = _(r);
  return i.current = r, Ce(() => {
    if (!t) {
      s.current.size !== 0 && (s.current = /* @__PURE__ */ new Map(), a(s.current));
      return;
    }
    let l = !1, c = 0, u = !1, d = !1;
    const f = () => {
      var k;
      if (l) return;
      const b = e.current;
      if (!b) return;
      const v = _u(b);
      Au(s.current, v) || (s.current = v, a(v)), u && !d && (d = !0, (k = i.current) == null || k.call(i));
    }, m = () => {
      cancelAnimationFrame(c), c = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    m();
    const g = window.setTimeout(m, 100), p = window.setTimeout(() => {
      u = !0, m();
    }, 300), y = window.setTimeout(m, 700), S = e.current;
    let w = null;
    return S && typeof ResizeObserver < "u" && (w = new ResizeObserver(() => m()), w.observe(S)), () => {
      l = !0, cancelAnimationFrame(c), window.clearTimeout(g), window.clearTimeout(p), window.clearTimeout(y), w == null || w.disconnect();
    };
  }, [e, t, n]), o;
}
const Cu = [0, 48, 140, 320, 560], $u = 700, Du = [80, 200, 400], Ou = 500, zu = 50, Fu = /* @__PURE__ */ new Set([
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
]), Bu = 180, xo = [0, 48, 140, 320, 700, 1200];
function Hu(e, t) {
  var T;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = _(
    ((T = Je(a)) == null ? void 0 : T.anchor) || { page: 1, fraction: 0 }
  ), l = _(null), c = _(!1), u = _(r), d = _(null), f = _(null), m = _(null), g = _(null), p = _(a), y = _(""), S = _(n);
  S.current = n;
  const w = A(() => {
    var R;
    (R = d.current) == null || R.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), b = A(() => {
    !c.current && l.current == null || (w(), m.current != null && (clearTimeout(m.current), m.current = null), l.current = null, c.current = !1);
  }, [w]), v = A((R = !1) => {
    g.current != null && (clearTimeout(g.current), g.current = null);
    const C = () => {
      g.current = null, $n(p.current, {
        anchor: je(i.current)
      });
    };
    R ? C() : g.current = setTimeout(C, Bu);
  }, []), k = A((R) => {
    i.current = je(R), l.current = null, m.current != null && clearTimeout(m.current), m.current = setTimeout(() => {
      m.current = null, c.current = !1;
    }, zu);
  }, []);
  O(() => {
    if (!o)
      return;
    let R = !1, C = null, B = null, V = null;
    const W = () => {
      if (R) return;
      const te = e.current;
      if (!te) {
        V = setTimeout(W, 50);
        return;
      }
      C = te, B = () => {
        if (c.current)
          return;
        const ne = Gt(C, S.current);
        ne && (i.current = ne, v());
      }, C.addEventListener("scroll", B, { passive: !0 }), c.current || B();
    };
    return W(), () => {
      R = !0, V != null && clearTimeout(V), C && B && C.removeEventListener("scroll", B);
    };
  }, [o, r, n, e, v]), O(() => {
    if (!o) return;
    const R = e.current;
    if (!R) return;
    const C = (B) => {
      B.metaKey || B.ctrlKey || B.altKey || Fu.has(B.key) && b();
    };
    return R.addEventListener("wheel", b, { passive: !0 }), R.addEventListener("touchmove", b, { passive: !0 }), window.addEventListener("keydown", C), () => {
      R.removeEventListener("wheel", b), R.removeEventListener("touchmove", b), window.removeEventListener("keydown", C);
    };
  }, [o, e, b]), Ce(() => {
    var C;
    if (p.current === a) return;
    v(!0), w(), m.current != null && (clearTimeout(m.current), m.current = null), p.current = a, y.current = "";
    const R = (C = Je(a)) == null ? void 0 : C.anchor;
    i.current = R ? je(R) : { page: 1, fraction: 0 }, l.current = null, c.current = !!a, u.current = r;
  }, [a, r, v, w]), O(() => {
    var C;
    if (!o || !s || !a || y.current === a) return;
    y.current = a;
    const R = je(
      ((C = Je(a)) == null ? void 0 : C.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = R, l.current = R, c.current = !0, w(), d.current = ir(
      () => e.current,
      R,
      {
        behavior: "auto",
        pane: S.current,
        delaysMs: xo,
        onDone: () => k(R)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(R);
    }, Math.max(...xo) + 160), () => w();
  }, [o, s, a, e, k, w]), O(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      c.current = !1, l.current = null, w();
      return;
    }
    const R = l.current ? je(l.current) : je(i.current);
    return c.current = !0, l.current = R, i.current = R, w(), d.current = ir(
      () => e.current,
      R,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Cu,
        onDone: () => k(R)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(R);
    }, $u), () => {
      w();
    };
  }, [r, o, n, e, k, w]), O(() => () => {
    w(), m.current != null && (clearTimeout(m.current), m.current = null), v(!0);
  }, [w, v]);
  const I = A(() => {
    const R = Gt(
      e.current,
      S.current
    );
    return je(R || i.current);
  }, [e]), M = A(() => {
    c.current = !0;
    const R = Gt(
      e.current,
      S.current
    ), C = je(R ?? i.current);
    return i.current = C, l.current = C, v(), C;
  }, [e, v]), P = A((R, C, B) => {
    const V = B || S.current, W = _n(R, C || 1), te = { page: W, fraction: 0 };
    i.current = te, c.current = !0, l.current = te, v(), w(), Pu(e.current, W, "smooth", V), d.current = Ru(
      () => e.current,
      W,
      {
        behavior: "auto",
        pane: V,
        delaysMs: Du,
        onDone: () => k(te)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(te);
    }, Ou);
  }, [e, k, w, v]), $ = A(() => je(i.current), []), D = A(() => c.current, []), E = A(() => {
    if (!c.current || !l.current)
      return;
    const R = je(l.current);
    Lt(
      e.current,
      R,
      "auto",
      S.current
    );
  }, [e]);
  return {
    lockFromShell: I,
    beginModeSwitch: M,
    goToPage: P,
    getAnchor: $,
    isRestoring: D,
    repinIfRestoring: E
  };
}
function ju(e, t) {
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
function Ls(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const Uu = [0, 80, 200, 400, 800], Wu = 120, Ku = 400;
function Vu(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: l, documentId: c, regionsSettled: u = !0 } = e, d = _(a);
  d.current = a;
  const f = _(s);
  f.current = s;
  const m = _(i);
  m.current = i;
  const g = _(n);
  g.current = n, O(() => {
    var v, k;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const p = zl(), y = ju(p, f.current);
    if (y == null && (p != null && p.blockId) && !u) return;
    const S = Ls(p, y, { jobId: l, documentId: c });
    if (t.current === S)
      return;
    if (y == null) {
      t.current = S, (v = g.current) == null || v.call(g);
      return;
    }
    t.current = S, p && ((k = m.current) == null || k.call(m, p, y));
    const w = [];
    let b = 0;
    for (const I of Uu)
      b = Math.max(b, I), w.push(
        setTimeout(() => {
          d.current(y);
        }, I)
      );
    return w.push(
      setTimeout(() => {
        var I;
        (I = g.current) == null || I.call(g);
      }, b + Wu)
    ), () => {
      for (const I of w) clearTimeout(I);
    };
  }, [r, o, l, c, t, u]);
}
function qu(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Ju(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = Ku,
    jobId: i,
    documentId: l,
    applyReaderSearch: c
  } = e, u = _(a);
  u.current = a;
  const d = _(c);
  d.current = c;
  const f = _(0);
  O(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const m = setTimeout(() => {
      var S;
      const g = ((S = globalThis.location) == null ? void 0 : S.search) || "", p = Yi(g, o, u.current);
      if (f.current = o, p === null) return;
      const y = `${new URLSearchParams(p).get("block_id") || ""}`.trim();
      t.current = Ls(
        { blockId: y },
        o,
        { jobId: i, documentId: l }
      ), (d.current || qu)(p);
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
function Gu(e) {
  const t = _(""), [n, r] = x(!1), o = A(() => r(!0), []), a = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  Vu(a, t, o), Ju(e, t, n);
}
const Bt = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Xu(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function No(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function Cs(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = No(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = No(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function Yu(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = Cs(r, t, n);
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
function Zu(e) {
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
function Qu(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function ed(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function td(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function nd(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Ao = [250, 500, 1e3, 2e3, 4e3], jn = [80, 160, 320, 640, 1e3, 1500], _o = [250, 500, 1e3, 2e3, 4e3, 5e3];
function lr(e, t) {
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
function $r(e) {
  return ol(e) ? `${e.code || ""}`.trim() : "";
}
function fn(e, t) {
  const n = $r(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function rd(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const l = await o.fetchPage(e, t.page_idx, { signal: r });
      if (Cs(n.pagesByPage.get(t.page_idx), t, l) !== "retry")
        return l;
      a = al(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (l) {
      if ((l == null ? void 0 : l.name) === "AbortError") throw l;
      a = l;
      const c = $r(l);
      if (c && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(c)) throw l;
    }
    const i = jn[Math.min(s, jn.length - 1)];
    if (await lr(i, r), s >= jn.length + 2) throw a;
  }
}
function od({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = x(Bt), s = _(o), i = _("");
  s.current = o;
  const l = `${e || ""}`.trim(), c = `${t || ""}`.trim().toLowerCase(), u = Qt(c) ? c : "";
  return O(() => {
    if (!n || !l) {
      i.current = "", s.current = Bt, a(Bt);
      return;
    }
    const d = r === void 0 ? Ol() : r, f = i.current === l;
    if (i.current = l, !d) {
      const b = {
        ...f ? s.current : Bt,
        connection: u ? "terminal" : "unavailable",
        jobStatus: c,
        error: "实时译文暂不可用"
      };
      s.current = b, a(b);
      return;
    }
    const m = new AbortController();
    let g = !1;
    const p = {
      ...f ? s.current : Bt,
      connection: u ? "terminal" : "connecting",
      jobStatus: c,
      error: ""
    };
    s.current = p, a(p);
    const y = (b) => {
      m.signal.aborted || a((v) => {
        const k = b(v);
        return s.current = k, k;
      });
    }, S = async () => {
      let b = 0;
      for (; !m.signal.aborted; )
        try {
          const v = await d.fetchLayout(l, { signal: m.signal });
          g = !0, y((k) => ({
            ...k,
            layoutByPage: Xu(v),
            jobStatus: c,
            error: ""
          }));
          return;
        } catch (v) {
          if ((v == null ? void 0 : v.name) === "AbortError") return;
          const k = $r(v);
          if (!(k === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !k)) {
            y((M) => ({
              ...M,
              connection: u ? "terminal" : "unavailable",
              jobStatus: c,
              error: fn(v, "实时译文暂不可用")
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
            error: fn(v, "正在等待 OCR 版面数据")
          })), await lr(Ao[Math.min(b, Ao.length - 1)], m.signal).catch(() => {
          }), b += 1;
        }
    };
    return (async () => {
      if (await S(), !g || m.signal.aborted) return;
      let b = 0;
      for (; !m.signal.aborted; ) {
        u || y((v) => ({
          ...v,
          connection: v.lastSeq > 0 ? "reconnecting" : "connecting",
          jobStatus: c,
          // 保留已有错误：首页还没提交（lastSeq 为 0）时恰恰是最容易出错的阶段，
          // 此前这里把它清成空串，UI 于是一直显示「连接中」，用户看到的是
          // "正在努力"，实际可能已经在反复失败。
          error: v.error
        }));
        try {
          await d.streamEvents(l, {
            afterSeq: s.current.lastSeq,
            signal: m.signal,
            onEvent: async (v) => {
              if (v.seq <= s.current.lastSeq) return;
              let k;
              try {
                k = await rd(
                  l,
                  v,
                  s.current,
                  m.signal,
                  d
                );
              } catch (I) {
                if ((I == null ? void 0 : I.name) === "AbortError" || m.signal.aborted) throw I;
                y((M) => ({
                  ...M,
                  lastSeq: Math.max(M.lastSeq, v.seq),
                  error: fn(I, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              y((I) => {
                const M = Yu(I, v, k);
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
        } catch (v) {
          if ((v == null ? void 0 : v.name) === "AbortError" || m.signal.aborted) return;
          y((k) => ({
            ...k,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: c,
            error: fn(v, "实时译文连接已中断，正在重连")
          }));
        }
        if (m.signal.aborted) return;
        if (u) {
          y((v) => ({
            ...v,
            connection: "terminal",
            jobStatus: c
          }));
          return;
        }
        await lr(_o[Math.min(b, _o.length - 1)], m.signal).catch(() => {
        }), b += 1;
      }
    })(), () => m.abort();
  }, [n, r, l, u]), o;
}
function ad(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), l = Number(s.count) || 0;
    i && l > 0 && o.set(i, l);
  }
  return o;
}
function sd(e, t = !0) {
  const [n, r] = x(() => /* @__PURE__ */ new Map());
  return O(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = ot().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(ad(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const id = 4500;
function ld(e) {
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
const cd = /* @__PURE__ */ new Set(["book", "translate"]);
function $s(e) {
  return !!(e.jobId && e.sourceUrl && cd.has(e.workflow));
}
function ud(e) {
  return !!($s(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function dd() {
  const e = Dc(), t = $s({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = ud({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = _({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !Qt(o) && (r.current.running = !0);
  const a = od({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: l, bindShell: c } = Bc(), u = sd(e.jobId, !e.sourceOnly), d = nu({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: m, onZoomChange: g } = iu(e.mode, s, d);
  Eu(i, m, g);
  const p = jc(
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
    goToPage: S,
    repinIfRestoring: w
  } = Hu(s, {
    primaryPane: p.primaryPane,
    mode: e.mode,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: p.primaryNumPages > 0
  });
  O(() => {
    w();
  }, [l, w]);
  const b = Lu(
    s,
    p.compareMode,
    p.rowSyncRevision,
    w
  ), v = Mu(
    s,
    p.primaryNumPages,
    !e.boot.loading,
    `${e.mode}-${m}-${p.metricsTick}`,
    p.primaryPane
  ), k = A((W, te) => {
    var se, de;
    const ne = Math.max(
      Number(p.hudNumPages) || 0,
      Number(p.primaryNumPages) || 0,
      Number((se = p.numPagesByPane) == null ? void 0 : se.source) || 0,
      Number((de = p.numPagesByPane) == null ? void 0 : de.translated) || 0
    );
    S(W, ne, te);
  }, [S, p.hudNumPages, p.primaryNumPages, p.numPagesByPane]), [I, M] = x(null), P = _(null), $ = A((W) => {
    P.current && clearTimeout(P.current), M(W), W && (P.current = setTimeout(() => M(null), id));
  }, []);
  O(() => () => {
    P.current && clearTimeout(P.current);
  }, []);
  const D = A((W) => {
    const te = Fn(e.regions, W);
    return te ? ho(te, p.primaryPane).page : null;
  }, [e.regions, p.primaryPane]), E = A((W, te) => {
    const ne = te || p.primaryPane, se = typeof W == "object" && W ? `${W.block_id || ""}`.trim() : "", de = typeof W == "object" && W ? `${W.image_url || ""}`.trim() : "", re = typeof W == "object" && W ? W.page_idx != null ? Number(W.page_idx) + 1 : W.page != null ? Number(W.page) : null : typeof W == "number" ? W + 1 : null, ye = Qi(e.regions, de, re) || Fn(e.regions, se) || (typeof W == "object" ? el(e.regions, W) : null);
    let fe = ye ? ho(ye, ne).page : null;
    fe == null && (fe = ld(W)), !(fe == null || fe < 1) && ($(ye), k(fe, ne));
  }, [$, k, p.primaryPane, e.regions]);
  Gu({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: p.hudNumPages || 0,
    currentPage: v,
    goToPage: k,
    resolveBlockPage: D,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (W) => {
      $(Fn(e.regions, W.blockId));
    }
  });
  const { setModeKeepingPage: T } = Iu({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: y
  });
  O(() => {
    $(null);
  }, [f, $]);
  const R = !e.boot.loading && !e.boot.failed, C = K(() => ({ bindShell: c, shellEl: i, shellWidth: l, shellRef: s }), [c, i, l, s]), B = K(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), V = K(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: m,
    onZoomChange: g,
    shell: C,
    panes: p,
    sessionFiles: B,
    rowHeights: b,
    goToPage: k,
    activeRegion: I,
    jumpToAnchor: E,
    setModeKeepingPage: T,
    download: e.download,
    showHud: R,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, C, p, B, b, k, I, E, T, R, m, g, d, a, n, u]);
  return K(() => ({
    ...V,
    currentPage: v
  }), [V, v]);
}
const fd = [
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
], md = [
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
function hd(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of fd)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function pd(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const gd = ".reader-notes-panel";
function yd(e) {
  return e instanceof Element ? !!e.closest(gd) : !1;
}
function bd(e) {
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
  O(() => {
    if (!u)
      return;
    const d = (f) => {
      if (f.defaultPrevented || f.metaKey || f.ctrlKey || f.altKey || pd(f.target) || yd(f.target))
        return;
      const m = f.key, g = hd(m);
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
              a(en(o, 1));
              return;
            case "zoom-out":
              a(en(o, -1));
              return;
            case "zoom-reset":
              a(Pt(t, Mt()));
              return;
            case "next-page":
              l(_n(s + 1, i));
              return;
            case "prev-page":
              l(_n(s - 1, i));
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
const Me = { size: 16, strokeWidth: 1.75 }, Lo = { size: 12, strokeWidth: 1.75 }, vd = "retainpdf:soft-reader-close";
function wd() {
  return new URL("./index.html", window.location.href).href;
}
function Sd() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: vd },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function kd(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function Td() {
  if (!(typeof window > "u") && !Sd()) {
    if (kd(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(wd());
  }
}
function Ed({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function Id({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ N(Ed, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), Td();
  }, children: [
    /* @__PURE__ */ h(Ka, { className: "reader-close-home-icon", ...Me, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const Pd = 3e3, Rd = 8;
async function Md(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function xd(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function Nd(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = Pd;
  const r = [], o = (s, i, l) => {
    const c = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = xd(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const m = l ? `${l}.${u}` : `${u}`, g = { id: m, title: f, page: null, level: i, children: [] };
      r.push({ node: g, dest: d.dest }), c.push(g), i < Rd && Array.isArray(d.items) && d.items.length && (g.children = o(d.items, i + 1, m));
    }
    return c;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await Md(e, i);
  })), a;
}
function Ds(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function Ad(e, t) {
  let n = null;
  for (const r of Ds(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const lt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), _d = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, Ld = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Cd = {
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
}, Co = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function $d(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => Co(o ?? a ?? "", _d)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => Co(o ?? a ?? "", Ld)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Cd[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function Dd(e) {
  return lt(e.translatedBlockText) || lt(e.translated.text) || lt(e.source.text);
}
const Od = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function zd(e) {
  const t = [];
  for (const n of e) {
    if (!Od(n)) continue;
    const r = $d(Dd(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    a && a.text === r && a.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const Fd = 24, Bd = 60;
function $o(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Fd), o = Math.min(e.length, n + t.length + Bd), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function Hd(e, t, n = 200) {
  const r = lt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = lt(a.translatedBlockText) || lt(a.translated.text), l = i ? $o(i, r) : null, c = l ?? $o(lt(a.source.text), r);
    if (c && (o.push({ itemId: a.itemId, page: s, side: l ? "translated" : "source", ...c }), o.length >= n))
      break;
  }
  return o;
}
function mn(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function Kt(e, t) {
  const n = lt(t).toLowerCase();
  if (!n || !e) return mn(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${mn(e.slice(a, s))}<mark class="reader-find-mark">${mn(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + mn(e.slice(a));
}
function jd(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Ud = /^data-[a-z0-9-]+$/;
function Do(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Wd(e, t, n = "") {
  if (!t.length) return Kt(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += Kt(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([l]) => Ud.test(l)).map(([l, c]) => ` ${l}="${Do(c)}"`).join("");
    o += `<mark class="${Do(s.className)}"${i}>${Kt(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + Kt(e.slice(a), n);
}
function ke(e) {
  return typeof e == "string" ? e : "";
}
function Kd(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function Vd(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function qd(e) {
  return {
    source: ke(e == null ? void 0 : e.source_text) || ke(e == null ? void 0 : e.unit_source_text),
    translated: ke(e == null ? void 0 : e.protected_translated_text) || ke(e == null ? void 0 : e.translated_text)
  };
}
const Jd = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function Os(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Gd(e) {
  const t = Os(e).sort((r, o) => ke(r.ts).localeCompare(ke(o.ts)));
  return t.length ? [
    { text: ke(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: ke(r.new_text),
      label: Jd[ke(r.source)] || ke(r.source) || "修订",
      ts: ke(r.ts),
      reason: ke(r.reason)
    }))
  ].reverse() : [];
}
function Xd(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Yd(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return ke(r.finished_at) || ke(n.finished_at) || "";
}
function Zd(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = Os(e).sort((a, s) => ke(a.ts).localeCompare(ke(s.ts)));
  for (const a of o) {
    const s = new Date(ke(a.ts)).getTime(), i = ke(a.reader_item_id) || ke(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, ke(a.new_text));
  }
  return n;
}
const Qd = {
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
function ef(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Qd[ke(n.kind)] || ke(n.kind) || "问题", o = ke(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const tf = /* @__PURE__ */ new Set(["text", "formula"]);
function Dr(e) {
  return tf.has(e);
}
function zs(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || Dr(ze(n));
}
function nf(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !Dr(ze(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const rf = 300, of = 72;
function af(e, t) {
  if (e.width >= rf && e.height >= of)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const sf = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function lf(e, t, n) {
  return e.flatMap((r) => {
    if (!sf.has(ze(r.region))) return [];
    const o = dt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function Oo(e, t, n) {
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
async function cf(e) {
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
const uf = "reader-text-hover-copy", df = "reader-text-hover-edit", ff = "reader-text-hover-zoom", mf = "reader-text-hover-id";
function hf(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const Fs = "reader-text-hover-tools";
function hn({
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
const pf = 26, gf = 220;
function yf(e, t = gf) {
  return e.height < pf * 2 || e.width < t;
}
function bf({ state: e }) {
  return /* @__PURE__ */ h(e === "copied" ? Ir : e === "failed" ? ft : Va, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 });
}
function vf({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [l, c] = x("idle"), [u, d] = x("idle"), [f] = x(() => hf()), m = _([]), g = (e == null ? void 0 : e.itemId) || "";
  if (O(() => {
    c("idle"), d("idle");
    const k = m.current;
    return () => {
      k.forEach((I) => window.clearTimeout(I)), m.current = [];
    };
  }, [g]), !e) return null;
  const p = tl(e.highlight.region, t), y = ze(e.highlight.region), S = (k, I) => async (M) => {
    M.preventDefault(), M.stopPropagation();
    const P = await cf(k);
    I(P ? "copied" : "failed"), m.current.push(window.setTimeout(() => I("idle"), 1200));
  }, w = y === "formula" ? "复制 LaTeX" : "复制", b = a || e.rect, v = s || (yf(b) ? "outside" : "inside");
  return /* @__PURE__ */ h("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ h(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": y,
      style: b,
      children: /* @__PURE__ */ N(
        "div",
        {
          className: Fs,
          "data-placement": v,
          style: v === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ h(
              hn,
              {
                className: mf,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: S(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && Dr(y) ? /* @__PURE__ */ h(
              hn,
              {
                className: df,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ h(In, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null,
            p ? /* @__PURE__ */ h(
              hn,
              {
                className: uf,
                state: l,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: l === "copied" ? "已复制" : l === "failed" ? "复制失败" : w,
                onClick: S(p, c),
                children: /* @__PURE__ */ h(bf, { state: l })
              }
            ) : null,
            o ? /* @__PURE__ */ h(
              hn,
              {
                className: ff,
                state: "idle",
                label: "放大看这一块",
                title: y === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ h(il, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function wf(e, t) {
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
function Sf(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = dt(
      wf(e, a),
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
const kf = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', Tf = 256, Ht = /* @__PURE__ */ new Map();
function Ef(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function Bs(e) {
  const t = `${e || ""}`, { text: n, slots: r } = ss(t, { bareLatex: !0 }), o = Ef(n), a = Al(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = Ht.get(t);
  if (!s && (s = is(o, r), Ht.set(t, s), Ht.size > Tf)) {
    const i = Ht.keys().next().value;
    i !== void 0 && Ht.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function Un(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function et(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function If(e, t) {
  const n = e.typography, r = et(t) || 1, o = et(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = Un(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, l = Math.max(5.5 * r, Math.min(s, i * r)), c = et(n == null ? void 0 : n.fit_min_font_size_pt), u = et(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (c || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : l
  ), m = o ? o * r : l, g = et(n == null ? void 0 : n.leading_em), p = [
    et(n == null ? void 0 : n.padding_top_pt) || 0,
    et(n == null ? void 0 : n.padding_right_pt) || 0,
    et(n == null ? void 0 : n.padding_bottom_pt) || 0,
    et(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((y) => y * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || kf,
    fontSizePx: Math.max(d, Math.min(f, m)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: g ? 1 + g : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (Un(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : Un(e.kind) ? "center" : "justify",
    padding: p,
    exact: !!o
  };
}
function Pf(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: a } = r, s = /* @__PURE__ */ new Map(), i = (d) => {
    const f = s.get(d);
    if (f !== void 0) return f;
    const { width: m, height: g } = e(d), p = m <= t + 0.5 && g <= n + 0.5;
    return s.set(d, p), p;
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
const Rf = 512, jt = /* @__PURE__ */ new Map();
let cr = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  cr += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  cr += 1;
}));
function Mf(e, t, n, r) {
  return [
    cr,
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
function Or({ item: e, pageScale: t }) {
  const n = _(null), r = K(
    () => Bs(e.translatedText),
    [e.translatedText]
  ), [o, a] = x(r.fallbackHtml), s = K(
    () => If(e, t),
    [e, t]
  );
  O(() => {
    let d = !0;
    return a(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && a(f);
    }), () => {
      d = !1;
    };
  }, [r]), Ce(() => {
    const d = n.current;
    if (!d) return;
    const [f, m, g, p] = s.padding, y = Math.max(1, e.rect.width - p - m), S = Math.max(1, e.rect.height - f - g), w = Mf(o, y, S, s);
    let b = jt.get(w);
    if (b === void 0 && (b = Pf(
      (v) => (d.style.fontSize = `${v}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      y,
      S,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), jt.set(w, b), jt.size > Rf)) {
      const v = jt.keys().next().value;
      v !== void 0 && jt.delete(v);
    }
    d.style.fontSize = `${b.toFixed(2)}px`;
  }, [o, e.rect.height, e.rect.width, s]);
  const [i, l, c, u] = s.padding;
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
        padding: `${i}px ${l}px ${c}px ${u}px`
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
function xf({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = K(
    () => Sf(e, t, n, r),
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
        Or,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const Nf = an(xf);
function Af({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((a) => t.has(a.itemId) && a.itemId !== r);
  return o.length ? /* @__PURE__ */ h("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((a) => {
    const s = a.highlight.pageSize.width;
    return /* @__PURE__ */ N("div", { className: "reader-edited-block", "data-reader-edited-id": a.itemId, children: [
      /* @__PURE__ */ h(
        Or,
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
      /* @__PURE__ */ h("span", { className: "reader-edited-badge", style: { left: a.rect.left, top: a.rect.top }, children: "待排版" })
    ] }, a.itemId);
  }) }) : null;
}
const _f = an(Af), Hs = 24, st = Hs * 2 + 4, tt = 24, Lf = 4, Cf = 6, yt = (e) => e.left + e.width, ut = (e) => e.top + e.height;
function Vt(e, t) {
  const n = Math.min(yt(e), yt(t)) - Math.max(e.left, t.left), r = Math.min(ut(e), ut(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const zo = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= yt(t) && r >= t.top && r <= ut(t);
}, $f = (e) => e.height > 40 && e.height > e.width * 2.5;
function Df(e, t, n) {
  if (!t.length || e.height < tt || e.width < n + 8) return null;
  const r = Math.max(...t.map(ut)), o = yt(e) - 4 - n;
  for (const a of [r, ut(e) - 2]) {
    const s = Math.max(e.top, a - tt), i = { left: o, top: s, width: n, height: tt };
    if (!t.some((l) => Vt(i, l) > 0)) return s - e.top;
  }
  return null;
}
function Of(e, t) {
  const n = [], r = (a) => {
    const s = Hs + Lf, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: yt(e), top: i, width: s, height: st } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: st } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - tt - 3, width: st, height: tt + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: ut(e), width: st, height: tt + 3 } }), r(!0);
  const o = Df(e, t, st);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: yt(e) - 4 - st, top: e.top + o, width: st, height: tt } }), n;
}
function zf(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((w) => w.width > 0 && w.height > 0 && !$f(w)), i = s.filter((w) => zo(w, t)), l = s.filter((w) => !zo(w, t)), c = n.filter((w) => w !== t && Vt(w, t) < t.width * t.height * 0.5), u = Of(t, i).filter(({ box: w, overhang: b }) => {
    const v = b ? Cf : 0;
    return w.left >= -v && yt(w) <= r + v && w.top >= 0 && ut(w) <= o;
  }), d = ({ placement: w, tailTop: b }) => b === void 0 ? { placement: w } : { placement: w, tailTop: b }, f = ({ box: w }) => !l.some((b) => Vt(w, b) > 0), m = u.filter((w) => w.placement !== "tail"), g = m.find((w) => f(w) && !c.some((b) => Vt(w.box, b) > 0));
  if (g) return d(g);
  const p = m.find(f) || u.find((w) => w.placement === "tail" && f(w));
  if (p) return d(p);
  let y = null, S = Number.POSITIVE_INFINITY;
  for (const w of u) {
    const b = l.reduce((v, k) => v + Vt(w.box, k), 0);
    b < S && (y = w, S = b);
  }
  return y ? d(y) : { placement: "outside" };
}
function Ff(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - tt - 3 : ut(r);
  return t >= r.left - 4 && t <= r.left + st + 4 && n >= a && n <= a + tt + 3;
}
const Wn = (e) => e.left + e.width, Kn = (e) => e.top + e.height;
function Bf(e, t, n = 3, r = 6) {
  let o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const c of t) {
    if (c.width <= 0 || c.height <= 0) continue;
    const u = c.left + c.width / 2, d = c.top + c.height / 2;
    u < e.left || u > Wn(e) || d < e.top || d > Kn(e) || (o = Math.min(o, c.left), a = Math.min(a, c.top), s = Math.max(s, Wn(c)), i = Math.max(i, Kn(c)));
  }
  if (!Number.isFinite(o)) return e;
  const l = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, a - n),
    width: 0,
    height: 0
  };
  return l.width = Math.min(Wn(e) + r, s + n) - l.left, l.height = Math.min(Kn(e) + r, i + n) - l.top, l.width * l.height < e.width * e.height * 0.3 && l.height < 24 ? e : l;
}
function Hf(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function jf(e, t, n, r) {
  const [o, a] = x(null);
  return Ce(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? Hf(s) : [], l = ze(t.highlight.region) === "figure", c = i.length && !l ? Bf(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: c, ...zf({ frame: c, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function Uf({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = x(null), [i, l] = x(!1), [c, u] = x([]), [d, f] = x(""), [m, g] = x(""), [p, y] = x(!1), [S, w] = x(null), [b, v] = x([]), k = r.drafts, I = r.generation, M = A(async (E, T) => {
    if (e)
      try {
        u(Gd(await e.fetchRevisions(E, T)));
      } catch {
        u([]);
      }
  }, [e]);
  O(() => {
    if (s(null), u([]), w(null), v([]), g(""), !e || !t || !n) return;
    let E = !1;
    return l(!0), e.loadItem(t, n).then((T) => {
      if (E) return;
      const R = T == null ? void 0 : T.item;
      if (!R) throw new Error("找不到这一段的译文。");
      const C = `${(T == null ? void 0 : T.item_id) || n}`, { source: B, translated: V } = qd(R);
      s({ readerItemId: n, itemId: C, source: B, current: V }), f(k.get(n) ?? V);
    }).catch((T) => {
      E || w({ tone: "error", message: (T == null ? void 0 : T.message) || "读取这段译文失败。" });
    }).finally(() => {
      E || l(!1);
    }), M(t, n), () => {
      E = !0;
    };
  }, [e, t, n, M]);
  const P = A((E) => {
    f(E), n && k.set(n, E);
  }, [n, k]), $ = A(async (E, T) => {
    if (!e || !a || p) return !1;
    const R = E ?? d;
    if (!R.trim()) return !1;
    y(!0), w(null), v([]);
    try {
      const C = await e.revise(t, a.itemId, {
        translated_text: R,
        source: "user",
        reason: (T ?? m).trim() || "在阅读页手动修改",
        ...I.current != null ? { expected_generation: I.current } : {}
      }), B = Number(C == null ? void 0 : C.generation);
      return Number.isFinite(B) && (I.current = B), k.delete(a.readerItemId), s({ ...a, current: R }), f(R), g(""), (C == null ? void 0 : C.changed) === !1 ? w({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, R), w({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), M(t, a.readerItemId), !0;
    } catch (C) {
      const B = C;
      return (B == null ? void 0 : B.reason) === "generation_mismatch" && (I.current = null), w({ tone: "error", message: (B == null ? void 0 : B.message) || "保存失败，请稍后再试。" }), v(ef(B == null ? void 0 : B.issues)), !1;
    } finally {
      y(!1);
    }
  }, [e, a, p, d, m, t, o, M, k, I]), D = A(() => {
    n && k.delete(n);
  }, [n, k]);
  return {
    loading: i,
    loaded: (a == null ? void 0 : a.readerItemId) === n ? a : null,
    history: c,
    draft: d,
    setDraft: P,
    reason: m,
    setReason: g,
    saving: p,
    status: S,
    issues: b,
    save: $,
    discardDraft: D
  };
}
const js = "reader-inline-edit";
function Wf({ text: e }) {
  const [t, n] = x("");
  return O(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = Bs(e);
      n(a.fallbackHtml), a.richHtml.then((s) => {
        r && n(s);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ N("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ h("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ h("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function Kf({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var D;
  const s = e.itemId, i = Uf({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [l, c] = x(!1), [u, d] = x(!1), f = _(null), m = af(e.rect, t), g = K(() => nf(o), [o]), p = g.indexOf(s), { loaded: y } = i, S = i.saving || i.loading, w = n.blockedReason, b = !y || i.draft === y.current, { close: v, select: k } = n, I = A((E) => {
    const T = g[p + E];
    T && (k(T), a == null || a(T));
  }, [g, p, k, a]), M = A(() => {
    i.discardDraft(), v();
  }, [i, v]), P = A(async (E, T) => {
    await i.save(E, T) && v();
  }, [i, v]);
  O(() => {
    const E = (T) => {
      !T.altKey || T.key !== "ArrowUp" && T.key !== "ArrowDown" || (T.preventDefault(), I(T.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", E), () => window.removeEventListener("keydown", E);
  }, [I]), Ce(() => {
    const E = f.current;
    if (!E) return;
    E.style.height = "auto";
    const T = m.mode === "inline" ? m.minHeight : 0;
    E.style.height = `${Math.max(T, E.scrollHeight + 2)}px`;
  }, [i.draft, y, m.mode, m.mode === "inline" ? m.minHeight : 0]);
  const $ = m.mode === "inline" ? { left: m.left, top: m.top, width: m.width } : { left: m.left, width: m.width, top: m.top, bottom: m.bottom };
  return /* @__PURE__ */ N(ve, { children: [
    m.mode === "popout" ? /* @__PURE__ */ h("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ N(
      "div",
      {
        className: `${js} is-${m.mode}`,
        style: $,
        role: "group",
        "aria-label": `改第 ${((D = n.target) == null ? void 0 : D.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
        "data-inline-edit-mode": m.mode,
        onPointerDown: (E) => E.stopPropagation(),
        children: [
          r && (y != null && y.source) ? /* @__PURE__ */ h(
            Y,
            {
              className: `reader-inline-edit-source${l ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: l ? "收起原文" : "展开原文",
              onClick: () => c((E) => !E),
              children: y.source
            }
          ) : null,
          w ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: w }) : null,
          i.loading ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          y ? /* @__PURE__ */ h(
            as,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: S || !!w,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (E) => i.setDraft(E.target.value),
              onKeyDown: (E) => {
                E.key === "Enter" && (E.metaKey || E.ctrlKey) ? (E.preventDefault(), b || P()) : E.key === "Escape" && (E.preventDefault(), M());
              }
            }
          ) : null,
          y ? /* @__PURE__ */ h(Wf, { text: i.draft }) : null,
          /* @__PURE__ */ N("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h(ht, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: p <= 0, onClick: () => I(-1), children: /* @__PURE__ */ h(ll, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(ht, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: p < 0 || p >= g.length - 1, onClick: () => I(1), children: /* @__PURE__ */ h(Pn, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              Rr,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: S || !!w || !y,
                onChange: (E) => i.setReason(E.target.value),
                onKeyDown: (E) => {
                  E.key === "Enter" ? (E.preventDefault(), b || P()) : E.key === "Escape" && (E.preventDefault(), M());
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ N(
              Y,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((E) => !E),
                children: [
                  /* @__PURE__ */ h(cl, { size: 13, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ h(Y, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: M, children: "取消" }),
            /* @__PURE__ */ h(
              Y,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: S || !!w || b || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  P();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ h("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ h("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((E) => /* @__PURE__ */ h("li", { children: E }, E)) }) : null,
          u && y && i.history.length ? /* @__PURE__ */ h("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((E, T) => {
            const R = E.text === y.current, C = [Xd(E.ts), E.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ N("li", { "data-block-edit-history": E.label, "data-current": R ? "true" : void 0, children: [
              /* @__PURE__ */ N("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ N("span", { children: [
                  C,
                  R ? "（现在用的）" : "",
                  E.reason ? ` · ${E.reason}` : ""
                ] }),
                R ? null : /* @__PURE__ */ h(
                  Y,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: S || !!w,
                    onClick: () => {
                      P(E.text, `回到「${C.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ h("p", { className: "reader-inline-edit-history-text", children: E.text })
            ] }, `${E.ts}:${T}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const Fo = 6e3;
function Us(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function Ws(e, t, n, r) {
  const o = e.width * t.width, a = e.height * t.height;
  let s = n * r / Math.max(1, o);
  const i = Math.max(o, a) * s;
  return i > Fo && (s *= Fo / i), {
    scale: s,
    offsetX: -e.left * t.width * s,
    offsetY: -e.top * t.height * s,
    canvasWidth: Math.max(1, Math.round(o * s)),
    canvasHeight: Math.max(1, Math.round(a * s)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (a / Math.max(1, o)))
  };
}
function Dn({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: a
}) {
  const s = _(null), [i, l] = x({ status: "loading", cssHeight: 0 }), c = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return O(() => {
    let u = !1, d = null;
    return l((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const m = f.getViewport({ scale: 1 }), g = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), p = Ws(n, m, r, g), y = s.current, S = y == null ? void 0 : y.getContext("2d");
        if (!y || !S) return;
        y.width = p.canvasWidth, y.height = p.canvasHeight, l({ status: "loading", cssHeight: p.cssHeight });
        const w = f.getViewport({ scale: p.scale, offsetX: p.offsetX, offsetY: p.offsetY }), b = f.render({ canvasContext: S, viewport: w });
        d = b, await b.promise, u || l({ status: "ready", cssHeight: p.cssHeight });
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
        /* @__PURE__ */ h("canvas", { ref: s, role: "img", "aria-label": a ?? `第 ${t} 页的一块`, style: { width: r, height: i.cssHeight || void 0 } }),
        i.status === "error" ? /* @__PURE__ */ h("p", { className: "reader-region-canvas-error", children: "这一块没画出来。" }) : null
      ]
    }
  );
}
const Vf = 1600, On = { left: 0, top: 0, width: 1, height: 1 };
function Ks(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function qf(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (c) => Math.min(1, Math.max(0, (c - e.left) / e.width)), o = (c) => Math.min(1, Math.max(0, (c - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), l = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || l - i < 0.02 ? null : { left: a, top: i, width: s - a, height: l - i };
}
async function Jf(e, t, n = On, r = Vf) {
  const o = await e.getPage(t), a = Ws(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, Ks(s);
}
async function Gf(e, t = On) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), Ks(s);
}
function Xf(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function Vs(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const Ut = /* @__PURE__ */ new Map(), Yf = 512;
function Bo(e) {
  let t = Ut.get(e);
  if (!t && (t = _l(e, !1).then(Vs), Ut.set(e, t), Ut.size > Yf)) {
    const n = Ut.keys().next().value;
    n !== void 0 && Ut.delete(n);
  }
  return t;
}
function Zf(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const Ho = "rgb(40, 110, 215)", Qf = 70, em = 1400, tm = 520, nm = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function rm(e) {
  if (nm() || typeof e.animate != "function") return;
  const t = Zf(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: Ho }, { color: Ho, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function om(e, t, n) {
  return !t || !n ? Bo(e) : n(t).then((r) => Vs(r) ?? Bo(e));
}
function am({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: l = "", textMarks: c }) {
  const u = K(() => {
    const y = /* @__PURE__ */ new Map(), S = [...e.blocks, ...e.tables.flatMap((w) => w.blocks)];
    for (const w of S) for (const b of w.lines) for (const v of b.items) "tex" in v && y.set(v.tex, v.svg);
    return [...y];
  }, [e]), [d, f] = x(() => /* @__PURE__ */ new Map());
  O(() => {
    let y = !0;
    return Promise.all(u.map(async ([S, w]) => [S, await om(S, w, s)])).then((S) => {
      y && f(new Map(S));
    }), () => {
      y = !1;
    };
  }, [u, s]);
  const m = Date.now() - o < 1500, g = _(null);
  O(() => {
    const y = g.current;
    if (!a || !y || typeof IntersectionObserver > "u") return;
    const S = [...y.querySelectorAll(".reader-layout-block")];
    for (const v of S) v.removeAttribute("data-risen");
    const w = /* @__PURE__ */ new Set(), b = new IntersectionObserver((v) => {
      for (const k of v) {
        if (!k.isIntersecting) continue;
        const I = k.target;
        I.setAttribute("data-risen", "run"), b.unobserve(I);
        const M = I.querySelectorAll(".reader-layout-line").length, P = setTimeout(() => {
          w.delete(P), I.setAttribute("data-risen", "done");
        }, Math.min(M * Qf, em) + tm + 100);
        w.add(P);
      }
    }, { threshold: 0.2 });
    for (const v of S) b.observe(v);
    return () => {
      b.disconnect();
      for (const v of w) clearTimeout(v);
    };
  }, [a, e]);
  const p = (y) => {
    var S;
    `${((S = globalThis.getSelection) == null ? void 0 : S.call(globalThis)) || ""}`.trim() || rm(y.currentTarget);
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
        e.erase.map((y, S) => /* @__PURE__ */ h("rect", { x: y.rect[0], y: y.rect[1], width: y.rect[2] - y.rect[0], height: y.rect[3] - y.rect[1], fill: zt(y.fill) }, `erase:${S}`)),
        e.covers.map((y, S) => /* @__PURE__ */ h(
          "rect",
          {
            x: y.rect[0],
            y: y.rect[1],
            width: y.rect[2] - y.rect[0],
            height: y.rect[3] - y.rect[1],
            fill: zt(y.fill)
          },
          `${y.block}:${S}`
        )),
        e.tables.flatMap((y) => [
          ...(y.cover ? [y.cover] : []).map((S) => /* @__PURE__ */ h("rect", { x: S.rect[0], y: S.rect[1], width: S.rect[2] - S.rect[0], height: S.rect[3] - S.rect[1], fill: zt(S.fill) }, `${y.id}:cover`)),
          ...y.rules.map((S, w) => /* @__PURE__ */ h("rect", { x: S.rect[0], y: S.rect[1], width: S.rect[2] - S.rect[0], height: S.rect[3] - S.rect[1], fill: zt(S.fill) }, `${y.id}:rule:${w}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((y) => y.blocks)].map((y, S) => {
          const w = zt(y.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${m ? " is-arriving" : ""}`,
              "data-html-block": y.id,
              fill: w,
              fontSize: y.fontSize,
              fontWeight: y.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": S, color: w },
              children: y.lines.map((b, v) => /* @__PURE__ */ N("g", { className: "reader-layout-line", style: { "--l": v }, children: [
                l ? sm(b, l).map(([k, I], M) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: k,
                    y: b.baseline - y.fontSize * 0.9,
                    width: I - k,
                    height: y.fontSize * 1.2,
                    rx: y.fontSize * 0.15
                  },
                  `find:${M}`
                )) : null,
                b.items.map((k, I) => {
                  const M = `${v}:${I}`;
                  if ("tex" in k) {
                    const P = d.get(k.tex), $ = y.fontSize;
                    return P ? /* @__PURE__ */ h(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: k.x,
                        y: b.baseline - k.h * $,
                        width: Math.max(0.01, k.w * $),
                        height: Math.max(0.01, (k.h + k.d) * $),
                        viewBox: P.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": k.tex,
                        "data-baseline": b.baseline,
                        onClick: p,
                        dangerouslySetInnerHTML: { __html: P.inner }
                      },
                      M
                    ) : null;
                  }
                  return /* @__PURE__ */ h(
                    "text",
                    {
                      x: k.x,
                      y: b.baseline,
                      lang: k.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: k.font && (i != null && i.get(k.font)) ? `"${i.get(k.font)}", ${r}` : void 0,
                      children: k.t
                    },
                    M
                  );
                }),
                c ? im(b, c).map(({ mark: k, x0: I, x1: M }, P) => /* @__PURE__ */ N(
                  "g",
                  {
                    className: k.className,
                    ...k.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: I, y: b.baseline - y.fontSize * 0.9, width: M - I, height: y.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: I, x2: M, y1: b.baseline + y.fontSize * 0.18, y2: b.baseline + y.fontSize * 0.18 })
                    ]
                  },
                  `mark:${P}`
                )) : null
              ] }, v))
            },
            `${y.id}:${o}:${a ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function sm(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = zr(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(qs(e, s, s + n.length));
  return a;
}
function zr(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function qs(e, t, n) {
  const { starts: r } = zr(e), o = (s) => {
    const i = e.items[s + 1], l = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, l.x);
  }, a = (s) => {
    let i = 0;
    for (let l = 0; l < r.length; l += 1) r[l] <= s && (i = l);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function im(e, t) {
  if (!e.items.length) return [];
  const { text: n } = zr(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = qs(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function Fr({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: l, textMarks: c, coverWhileLoading: u = !1 }) {
  var b;
  const [d, f] = x(null), m = e.pages.has(t);
  O(() => {
    if (!m) return;
    let v = !0;
    return e.loadPage(t).then((k) => {
      v && f({ source: e, page: t, data: k });
    }), () => {
      v = !1;
    };
  }, [e, t, m]);
  const g = K(() => new Map(e.fonts.flatMap((v) => v.key ? [[v.key, v.family]] : [])), [e]), p = K(() => (v) => e.loadMath(v), [e]);
  if (!m) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const S = d.data;
  if (!S) return null;
  const w = ((b = e.background) == null ? void 0 : b.pageFor(t)) ?? null;
  return /* @__PURE__ */ N(ve, { children: [
    i && w ? /* @__PURE__ */ h(Dn, { pdf: i, page: w, region: On, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      am,
      {
        page: S,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: a,
        charRise: s,
        loadMath: p,
        fontByKey: g,
        findTerm: l,
        textMarks: c
      }
    )
  ] });
}
const Js = sn(null), Gs = sn(null);
function lm({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(Js.Provider, { value: e, children: /* @__PURE__ */ h(Gs.Provider, { value: t, children: n }) });
}
function Ue() {
  return pt(Js);
}
function Br() {
  return pt(Gs);
}
const Xs = 1.414;
function cm({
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
  liveTranslationLayout: p,
  liveTranslationPage: y,
  showLiveTranslation: S = r === "source",
  liveTranslationMissing: w = !1
}) {
  var he, be;
  const b = Ue(), v = b == null ? void 0 : b.revisedBlocks, k = b == null ? void 0 : b.blockEdit, I = k == null ? void 0 : k.pendingEdits, M = b == null ? void 0 : b.editBlock, P = (b == null ? void 0 : b.findTerm) || "", $ = r === "translated" ? "translated" : b != null && b.compareVersion ? "compare" : "source", D = r === "translated" ? (b == null ? void 0 : b.translatedLayout) ?? null : null, E = !!(D != null && D.source.pages.has(e)), T = b == null ? void 0 : b.textMarks, R = K(
    () => T ? ({ str: j }) => Wd(j, T(j), P) : P ? ({ str: j }) => Kt(j, P) : void 0,
    [P, T]
  ), C = _(l ?? Xs), [B, V] = x(C.current);
  O(() => {
    l != null && Math.abs(l - C.current) >= 1e-3 && (C.current = l, V(l));
  }, [l]);
  const W = _(u);
  W.current = u;
  const te = _(null), ne = _((j) => {
    var ae;
    te.current = j, (ae = W.current) == null || ae.call(W, j);
  }).current, se = _(null), de = _(`${t}@${n}`);
  Ce(() => {
    const j = `${t}@${n}`;
    de.current !== j && (de.current = j, o && dm(te.current, se.current));
  }, [o, n, t]), O(() => {
    o || Vn(se.current);
  }, [o]), O(() => () => Vn(se.current), []);
  const re = Math.max(120, Math.floor(t * B)), ye = Math.max(re, Math.ceil(s || 0)), fe = dt(d, t, re), ue = K(
    () => lf(f, t, re),
    [re, f, t]
  ), [pe, xe] = x(null), ce = typeof g == "function", F = ce ? m ?? null : pe, X = (j) => {
    ce ? j !== (m ?? null) && (g == null || g(j)) : xe((ae) => ae === j ? ae : j);
  }, G = K(
    () => ue.find((j) => j.itemId === F) || null,
    [F, ue]
  ), me = r === "translated" && ((he = k == null ? void 0 : k.target) == null ? void 0 : he.itemId) || "", oe = K(
    () => me && ue.find((j) => j.itemId === me) || null,
    [me, ue]
  ), ee = jf(te, o ? G : null, ue, t), we = (j) => {
    var _e, We, Fe, Ne;
    if (j.pointerType === "touch") return;
    if (b != null && b.pointerTaken) {
      X(null);
      return;
    }
    if (j.buttons !== 0) {
      X(null);
      return;
    }
    if ((We = (_e = j.target) == null ? void 0 : _e.closest) != null && We.call(_e, `.${Fs}`) || (Ne = (Fe = j.target) == null ? void 0 : Fe.closest) != null && Ne.call(Fe, `.${js}`)) return;
    const ae = j.currentTarget.getBoundingClientRect(), le = j.clientX - ae.left, Pe = j.clientY - ae.top;
    if (Ff(ee, le, Pe)) return;
    const Re = Oo(ue, le, Pe);
    X((Re == null ? void 0 : Re.itemId) || null);
  }, Ie = (j) => {
    if (j.pointerType === "mouse") return;
    const ae = j.currentTarget.getBoundingClientRect(), le = Oo(
      ue,
      j.clientX - ae.left,
      j.clientY - ae.top
    );
    X((le == null ? void 0 : le.itemId) || null);
  }, Z = (j) => {
    !Number.isFinite(j) || j <= 0 || Math.abs(C.current - j) < 1e-3 || (C.current = j, V(j), c == null || c(e, j));
  };
  return /* @__PURE__ */ N(
    "div",
    {
      ref: ne,
      [Ee]: e,
      [Te]: r,
      [Ar]: re,
      className: _r,
      onPointerMoveCapture: we,
      onPointerDown: Ie,
      onDoubleClick: (j) => {
        const ae = b == null ? void 0 : b.zoomBlock;
        !ae || b != null && b.pointerTaken || !G || ze(G.highlight.region) === "figure" && (j.preventDefault(), ae(G.itemId));
      },
      onPointerLeave: (j) => {
        j.pointerType === "mouse" && X(null);
      },
      style: {
        width: t,
        height: ye,
        minHeight: ye
      },
      children: [
        o ? /* @__PURE__ */ h(
          Wi,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !E,
            customTextRenderer: R,
            renderAnnotationLayer: !1,
            className: ws,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: Mn,
                style: { width: t, height: re }
              }
            ),
            onLoadSuccess: (j) => {
              try {
                const ae = j.getViewport({ scale: 1 });
                if (ae.width > 0) {
                  const le = ae.height / ae.width;
                  Z(le);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              Vn(se.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: Mn,
            style: { width: t, height: re },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ h("div", { ref: se, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        fe ? /* @__PURE__ */ h(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: fe,
            "aria-hidden": "true"
          }
        ) : null,
        o && a && S ? /* @__PURE__ */ h(
          Nf,
          {
            layoutPage: p,
            pageState: y,
            width: t,
            height: re
          }
        ) : null,
        o && S && w ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (I != null && I.size) ? /* @__PURE__ */ h(_f, { targets: ue, edits: I, width: t, excludeId: oe == null ? void 0 : oe.itemId }) : null,
        o && oe && k ? /* @__PURE__ */ h(
          Kf,
          {
            target: oe,
            page: { width: t, height: re },
            edit: k,
            showSource: !!(b != null && b.editShowsSource),
            regions: b == null ? void 0 : b.regions,
            jumpToBlock: b == null ? void 0 : b.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (v != null && v.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: ue.filter((j) => v.has(j.itemId)).map((j) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": j.itemId,
            style: { left: j.rect.left, top: j.rect.top, height: j.rect.height }
          },
          j.itemId
        )) }) : null,
        o && D && E ? /* @__PURE__ */ h(
          Fr,
          {
            source: D.source,
            page: e,
            width: t,
            height: re,
            fontFamily: D.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: P,
            textMarks: T,
            coverWhileLoading: !0
          }
        ) : null,
        (be = b == null ? void 0 : b.pageLayers) == null ? void 0 : be.map((j) => /* @__PURE__ */ h(Ln, { children: j.render({ page: e, width: t, height: re, pane: $, active: o }) }, j.id)),
        /* @__PURE__ */ h(
          vf,
          {
            target: o && !(b != null && b.pointerTaken) && (G == null ? void 0 : G.itemId) !== (oe == null ? void 0 : oe.itemId) ? G : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: G && (v == null ? void 0 : v.get(G.itemId)) || 0,
            onEdit: M,
            onZoom: b == null ? void 0 : b.zoomBlock,
            frameRect: ee == null ? void 0 : ee.rect,
            placement: ee == null ? void 0 : ee.placement,
            tailTop: ee == null ? void 0 : ee.tailTop
          }
        )
      ]
    }
  );
}
const um = an(cm);
function dm(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function Vn(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const qn = 5, fm = "120% 0px", mm = 120, hm = "25% 0px";
let jo = 1;
const Uo = /* @__PURE__ */ new WeakMap();
function pm(e) {
  if (!e) return 0;
  const t = Uo.get(e);
  if (t) return t;
  const n = jo;
  return jo += 1, Uo.set(e, n), n;
}
function gm() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const ym = ji(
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
    onNumPagesChange: p,
    activeRegion: y = null,
    regions: S = [],
    readerMetadata: w = null,
    hoveredRegionId: b = null,
    onHoverRegion: v,
    liveTranslation: k,
    showLiveTranslation: I = t === "source",
    liveTranslationPendingLabel: M = "",
    paneAction: P
  }, $) {
    ds();
    const { file: D, loading: E, error: T } = Zl(n, r), R = `${n}\0${pm(D)}`, C = _(R);
    C.current = R;
    const B = K(() => {
      const H = Vl(D);
      return H ? "ranged" in H ? { range: us(H.ranged) } : H : null;
    }, [D, n]), [V, W] = x(0), [te, ne] = x(""), [se, de] = x(null), [re, ye] = x(480), fe = _(null), ue = _(0), pe = K(() => gm(), []), xe = K(() => ({
      cMapUrl: _t().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: _t().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: cs,
      disableAutoFetch: !0
    }), []);
    Er($, () => se, [se]), O(() => {
      const H = (U) => {
        ue.current = U, ye(U);
      }, Q = (U) => {
        const q = Yc(U, ue.current);
        if (q !== "ignore") {
          if (fe.current && clearTimeout(fe.current), q === "immediate") {
            H(U);
            return;
          }
          fe.current = setTimeout(() => H(U), Is);
        }
      }, L = !!(l && l >= 80);
      Q(L ? l : (i == null ? void 0 : i.clientWidth) || 0);
      const J = !L && i && typeof ResizeObserver < "u" ? new ResizeObserver((U) => {
        var q, ie;
        Q(((ie = (q = U[0]) == null ? void 0 : q.contentRect) == null ? void 0 : ie.width) ?? i.clientWidth);
      }) : null;
      return J && i && J.observe(i), () => {
        J == null || J.disconnect(), fe.current && clearTimeout(fe.current);
      };
    }, [l, i, a]);
    const ce = K(
      () => Jc(re, o),
      [re, o]
    ), [F, X] = x(() => /* @__PURE__ */ new Map()), [G, me] = x(() => /* @__PURE__ */ new Set()), [oe, ee] = x(() => /* @__PURE__ */ new Set()), we = _(/* @__PURE__ */ new Map()), Ie = _(null), Z = _(null), [he, be] = x(() => /* @__PURE__ */ new Set()), j = _(/* @__PURE__ */ new Map()), ae = A((H, Q) => {
      X((L) => {
        if (L.get(H) === Q) return L;
        const z = new Map(L);
        return z.set(H, Q), z;
      });
    }, []), le = A((H, Q) => {
      const L = we.current, z = L.get(H), J = [Ie.current, Z.current];
      if (z)
        for (const U of J)
          try {
            U == null || U.unobserve(z);
          } catch {
          }
      if (Q) {
        L.set(H, Q);
        for (const U of J)
          try {
            U == null || U.observe(Q);
          } catch {
          }
      } else
        L.delete(H);
    }, []), Pe = _(/* @__PURE__ */ new Map()), Re = A((H) => {
      const Q = Pe.current;
      let L = Q.get(H);
      return L || (L = (z) => le(H, z), Q.set(H, L)), L;
    }, [le]);
    O(() => {
      if (typeof IntersectionObserver > "u") return;
      const H = j.current, Q = new IntersectionObserver(
        (L) => {
          const z = [], J = [];
          for (const U of L) {
            const q = U.target, ie = Nn(q);
            Number.isFinite(ie) && (U.isIntersecting ? z : J).push(ie);
          }
          if ((z.length || J.length) && me((U) => {
            let q = null;
            for (const ie of z)
              U.has(ie) || (q = q || new Set(U), q.add(ie));
            for (const ie of J)
              U.has(ie) && (q = q || new Set(U), q.delete(ie));
            return q || U;
          }), z.length) {
            for (const U of z) {
              const q = H.get(U);
              q && (clearTimeout(q), H.delete(U));
            }
            ee((U) => {
              let q = null;
              for (const ie of z)
                U.has(ie) || (q = q || new Set(U), q.add(ie));
              return q || U;
            });
          }
          for (const U of J)
            H.has(U) || H.set(U, setTimeout(() => {
              H.delete(U), ee((q) => {
                if (!q.has(U)) return q;
                const ie = new Set(q);
                return ie.delete(U), ie;
              });
            }, mm));
        },
        { root: i, rootMargin: fm, threshold: 0 }
      );
      Ie.current = Q;
      for (const L of we.current.values())
        try {
          Q.observe(L);
        } catch {
        }
      return () => {
        Q.disconnect(), Ie.current === Q && (Ie.current = null);
        for (const L of H.values()) clearTimeout(L);
        H.clear();
      };
    }, [i]), O(() => {
      if (typeof IntersectionObserver > "u") return;
      const H = new IntersectionObserver(
        (Q) => {
          be((L) => {
            let z = null;
            for (const J of Q) {
              const U = Nn(J.target);
              !Number.isFinite(U) || J.isIntersecting === L.has(U) || (z = z || new Set(L), J.isIntersecting ? z.add(U) : z.delete(U));
            }
            return z || L;
          });
        },
        { root: i, rootMargin: hm, threshold: 0 }
      );
      Z.current = H;
      for (const Q of we.current.values())
        try {
          H.observe(Q);
        } catch {
        }
      return () => {
        H.disconnect(), Z.current === H && (Z.current = null);
      };
    }, [i]);
    const _e = !!i && typeof IntersectionObserver < "u";
    Ce(() => {
      W(0), ne(""), me(/* @__PURE__ */ new Set()), ee(/* @__PURE__ */ new Set()), X(/* @__PURE__ */ new Map()), we.current.clear();
      const H = j.current;
      for (const Q of H.values()) clearTimeout(Q);
      H.clear(), p == null || p(0, t);
    }, [R, p, t]);
    const We = A(
      (H) => {
        if (C.current !== R) return;
        const Q = H.numPages;
        W(Q), ne(""), p == null || p(Q, t), d == null || d({ numPages: Q, pane: t }), m && typeof H.getPage == "function" && m(H, t), f && typeof H.getOutline == "function" && Nd(H).then((L) => {
          C.current === R && f(L, t);
        }, () => {
        });
      },
      [R, d, f, m, p, t]
    ), Fe = A(
      (H) => {
        if (C.current !== R) return;
        const Q = (H == null ? void 0 : H.message) || "PDF 解析失败";
        ne(Q), W(0), p == null || p(0, t), g == null || g(H, t);
      },
      [R, g, p, t]
    ), Ne = K(
      () => V > 0 ? Array.from({ length: V }, (H, Q) => Q + 1) : [],
      [V]
    );
    O(() => {
      typeof IntersectionObserver < "u" || ee(new Set(Ne));
    }, [Ne]);
    const $e = K(
      () => gt(y, w, t),
      [y, w, t]
    ), De = K(() => {
      const H = /* @__PURE__ */ new Map();
      for (const Q of S) {
        const L = gt(Q, w, t);
        if (!L) continue;
        const z = H.get(L.box.page) || [];
        z.push(L), H.set(L.box.page, z);
      }
      return H;
    }, [t, w, S]), Ke = K(() => {
      const H = /* @__PURE__ */ new Set();
      if (!b) return H;
      for (const [Q, L] of De)
        L.some((z) => z.itemId === b) && H.add(Q);
      return H;
    }, [b, De]), Ge = K(() => {
      if (V === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Ne);
      if (G.size === 0) {
        const L = Math.min(V, qn * 2 + 1);
        return new Set(Array.from({ length: L }, (z, J) => J + 1));
      }
      const Q = /* @__PURE__ */ new Set();
      for (const L of G)
        for (let z = -qn; z <= qn; z++) {
          const J = L + z;
          J >= 1 && J <= V && Q.add(J);
        }
      return Q;
    }, [V, Ne, i, a, G]), Xe = !n || !!T || !!te, Oe = n && (T || te) || s;
    return /* @__PURE__ */ N(
      "section",
      {
        ref: de,
        className: `reader-panel ${ln}${a ? "" : " is-hidden"}`,
        [Te]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (k == null ? void 0 : k.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          P ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: P }) : null,
          M ? /* @__PURE__ */ N("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: M })
          ] }) : null,
          Xe && !E ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: Oe }) : null,
          E ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          B && !T ? /* @__PURE__ */ h("div", { className: "reader-viewer-wrap reader-react-pdf-wrap", children: /* @__PURE__ */ h(
            Ki,
            {
              file: B,
              loading: null,
              error: null,
              options: xe,
              onLoadSuccess: We,
              onLoadError: Fe,
              className: "reader-react-pdf-document",
              children: Ne.map((H) => {
                if (Ge.has(H))
                  return /* @__PURE__ */ h(
                    um,
                    {
                      pane: t,
                      pageNumber: H,
                      width: ce,
                      devicePixelRatio: pe,
                      active: oe.has(H),
                      textLayer: !_e || he.has(H),
                      syncedMinHeight: (c == null ? void 0 : c.get(H)) || 0,
                      onMetrics: u,
                      cachedAspect: F.get(H),
                      onAspectChange: ae,
                      sentinelRef: Re(H),
                      regionHighlight: ($e == null ? void 0 : $e.box.page) === H ? $e : null,
                      regionTargets: De.get(H),
                      hoveredRegionId: b && Ke.has(H) ? b : null,
                      onHoverRegion: v,
                      liveTranslationLayout: k == null ? void 0 : k.layoutByPage.get(H - 1),
                      liveTranslationPage: k == null ? void 0 : k.pagesByPage.get(H - 1),
                      showLiveTranslation: I,
                      liveTranslationMissing: ed(k, H - 1)
                    },
                    `${t}-${H}`
                  );
                const L = F.get(H) ?? Xs, z = Math.max(120, Math.floor(ce * L)), J = Math.max(z, Math.ceil((c == null ? void 0 : c.get(H)) || 0));
                return /* @__PURE__ */ h(
                  "div",
                  {
                    ref: Re(H),
                    [Ee]: H,
                    [Te]: t,
                    [Ar]: z,
                    className: `${_r} is-placeholder`,
                    style: {
                      width: ce,
                      height: J,
                      minHeight: J
                    },
                    children: /* @__PURE__ */ h(
                      "div",
                      {
                        className: Mn,
                        style: { width: ce, height: z },
                        "aria-hidden": !0
                      }
                    )
                  },
                  `${t}-${H}`
                );
              })
            },
            R
          ) }) : null
        ]
      }
    );
  }
), Wo = an(ym), bm = 2e3, vm = 6, wm = 500, Ko = "reader-react-resizing";
function Sm(e, t) {
  const n = _(null), r = _(null);
  Ce(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const v = km(e), k = Gt(e, v);
      if (!k) return;
      s = { pane: v, progress: k, started: performance.now() };
    }
    const { pane: i, progress: l, started: c } = s;
    let u = 0, d = null, f = e.scrollHeight, m = f, g = 0, p = c;
    const y = /* @__PURE__ */ new WeakMap(), S = typeof ResizeObserver > "u" ? null : new ResizeObserver((v) => {
      let k = !1;
      for (const I of v) {
        const M = Math.round(I.contentRect.height);
        y.has(I.target) && y.get(I.target) !== M && (k = !0), y.set(I.target, M);
      }
      k && Lt(e, l, "auto", i);
    }), w = () => {
      var v;
      d && clearTimeout(d), cancelAnimationFrame(u), S == null || S.disconnect(), e.classList.remove(Ko);
      for (const k of Vo) e.removeEventListener(k, w);
      ((v = r.current) == null ? void 0 : v.stop) === w && (r.current = null);
    }, b = () => {
      Lt(e, l, "auto", i);
      const v = e.scrollHeight;
      g = v === m ? g + 1 : 0, m = v;
      const k = performance.now() - p;
      g >= vm && (v !== f || k > wm) || k > bm ? w() : u = requestAnimationFrame(b);
    };
    for (const v of Vo) e.addEventListener(v, w, { passive: !0 });
    for (const v of Array.from(e.children)) S == null || S.observe(v);
    e.classList.add(Ko), r.current = { ...s, stop: w }, d = setTimeout(() => {
      d = null, p = performance.now(), f = e.scrollHeight, m = f, g = 0, u = requestAnimationFrame(b);
    }, Is);
  }, [e, t]), O(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function km(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Ee}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Te) || null;
  }
  return null;
}
const Vo = ["wheel", "touchstart", "keydown", "pointerdown"];
function Tm(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function Em(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(ln)) && ((n = e.hasAttribute) != null && n.call(e, Te)));
}
function Im(e, t) {
  O(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!Em(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${ln}[${Te}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const l = Tm(a, i);
        if (l === null || Math.abs(i.scrollLeft - l) < 1) continue;
        const c = i.scrollLeft;
        i.scrollLeft = l, Math.abs(i.scrollLeft - c) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function Pm(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), l = t - i, c = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: l * c };
}
function Rm(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const qo = 12;
function Hr(e) {
  return Array.from(e.querySelectorAll(`.${ln}[${Te}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function Mm(e) {
  const t = e.getBoundingClientRect();
  return Hr(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute(Te) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function xm(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function Nm(e, t) {
  return e ? Hr(e).find((n) => n.getAttribute(Te) === t) ?? null : null;
}
function Am({ shellEl: e }) {
  const [t, n] = x([]), r = _(0), o = A(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = Mm(e);
      n((i) => xm(i, s) ? i : s);
    }));
  }, [e]);
  O(() => {
    if (!e) return;
    o();
    const s = e.ownerDocument.defaultView;
    e.addEventListener("scroll", o, { capture: !0, passive: !0 });
    const i = s && typeof s.ResizeObserver < "u" ? new s.ResizeObserver(o) : null, l = () => {
      if (i) {
        i.disconnect(), i.observe(e);
        for (const d of Hr(e))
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
  return a.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ h(_m, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function _m({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - qo * 2), r = Pm(e, n), o = _(null);
  if (!r) return null;
  const a = (f) => {
    const m = Nm(t, e.pane);
    m && (m.scrollLeft = f);
  }, s = (f) => {
    var m, g;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (g = (m = f.currentTarget).setPointerCapture) == null || g.call(m, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const m = o.current;
    !m || m.pointerId !== f.pointerId || a(m.startScroll + Rm(e, n, r.size, f.clientX - m.startX));
  }, l = (f) => {
    var m, g, p;
    ((m = o.current) == null ? void 0 : m.pointerId) === f.pointerId && (o.current = null, (p = (g = f.currentTarget).releasePointerCapture) == null || p.call(g, f.pointerId));
  }, c = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const m = f.currentTarget.getBoundingClientRect(), g = f.clientX - m.left, p = e.width * 0.8;
    a(e.scrollLeft + (g < r.offset ? -p : p));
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
      style: { left: e.left + qo, width: n },
      onPointerDown: c,
      children: /* @__PURE__ */ h(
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
function Ys(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Lm(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function Cm({ compare: e, onDone: t }) {
  return /* @__PURE__ */ N("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ h("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ h("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var s;
      const r = n.versionId === e.readingVersionId, o = ((s = e.compared) == null ? void 0 : s.versionId) === n.versionId, a = e.loading === n.versionId;
      return /* @__PURE__ */ h("li", { children: /* @__PURE__ */ N(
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: Ys(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(Ir, { size: 14, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ h(ul, { size: 14, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ h("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ N("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ N(
        Y,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ h(qa, { size: 13, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ N(
        Y,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ h(dl, { size: 13, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function Jo({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = Lm(t), a = [e === "compare" ? "对比" : "正在读", r, Ys(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ N("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: a })
  ] });
}
function $m({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = x({ source: null, translated: null });
  return Ce(() => {
    if (!e) return;
    const a = () => {
      const i = e.getBoundingClientRect(), l = (c) => {
        const u = e.querySelector(`[${Te}="${c}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: l("source"), translated: l("translated") });
    };
    a();
    const s = typeof ResizeObserver > "u" ? null : new ResizeObserver(a);
    return s == null || s.observe(e), e.querySelectorAll(`[${Te}]`).forEach((i) => s == null ? void 0 : s.observe(i)), window.addEventListener("resize", a), e.addEventListener("scroll", a, { passive: !0 }), () => {
      s == null || s.disconnect(), window.removeEventListener("resize", a), e.removeEventListener("scroll", a);
    };
  }, [e]), /* @__PURE__ */ N("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(Jo, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(Jo, { role: "reading", ...n }) }) : null
  ] });
}
const Dm = () => () => {
}, Go = () => null;
function Om({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function zm(e, t, n = e * 2) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : e * 2 : e;
}
function Fm(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function Bm(e) {
  const t = Ue(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    liveTranslation: o,
    paneComposition: a
  } = e, s = (a == null ? void 0 : a.visibleMode) ?? e.mode ?? "compare", i = (a == null ? void 0 : a.compareMode) ?? e.compareMode ?? s === "compare", l = (a == null ? void 0 : a.showSource) ?? e.showSource ?? !0, c = (a == null ? void 0 : a.showTranslated) ?? e.showTranslated ?? (s === "compare" || s === "translated"), u = (a == null ? void 0 : a.overlayOnSource) ?? e.overlayOnSource ?? !1, d = e.bindShell ?? (t == null ? void 0 : t.bindShell), f = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, m = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? cn, g = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, p = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), y = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, S = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, w = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, b = (t == null ? void 0 : t.compareVersion) ?? null, v = (b == null ? void 0 : b.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", k = (t == null ? void 0 : t.translatedLayout) ?? null, I = k ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", M = b ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, P = k ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, $ = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), D = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), E = t == null ? void 0 : t.onPdfOutline, T = t == null ? void 0 : t.onPdfDocument, R = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), C = e.regions ?? (t == null ? void 0 : t.regions) ?? [], B = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), V = (t == null ? void 0 : t.regionHover) ?? null, [W, te] = x(null), ne = Cn(
    V ? V.subscribe : Dm,
    V ? () => V.get().itemId : Go,
    V ? () => V.get().itemId : Go
  ), se = V ? ne : W, de = A((ue) => {
    V ? V.set(ue, "pdf") : te(ue);
  }, [V]), re = Om({
    mode: s,
    compareMode: i,
    showSource: l,
    showTranslated: c,
    markdownSplit: n,
    overlayOnSource: u
  }), fe = Number.isFinite(g) && g > 0 ? zm(
    g,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    (n || r) && !re.compareMode,
    typeof document > "u" ? g * 2 : document.documentElement.clientWidth
  ) : null;
  return Sm(f, fe), Im(f, re.compareMode), /* @__PURE__ */ N(
    "div",
    {
      ref: d,
      className: vs,
      "data-reader-region-count": C.length,
      "data-reader-structured-region-count": C.filter(nl).length,
      "data-reader-metadata-ready": B ? "true" : "false",
      children: [
        /* @__PURE__ */ N(
          "main",
          {
            className: `${bs} reader-mode-${re.mode}`,
            "data-reader-mode": re.compareMode ? s : n ? "markdown-split" : r ? "assistant-split" : s,
            children: [
              y ? /* @__PURE__ */ h(
                Wo,
                {
                  pane: "source",
                  url: v,
                  preloadedFile: M,
                  userZoom: m,
                  visible: re.showSource,
                  scrollRoot: f,
                  pageWidthOverride: fe,
                  rowHeights: re.compareMode ? p : void 0,
                  onMetrics: $,
                  emptyLabel: w ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                  onNumPagesChange: D,
                  onOutline: b ? void 0 : E,
                  onDocument: b ? void 0 : T,
                  activeRegion: R,
                  regions: (b == null ? void 0 : b.regions) ?? C,
                  readerMetadata: B,
                  hoveredRegionId: se,
                  onHoverRegion: de,
                  liveTranslation: u ? o : void 0,
                  showLiveTranslation: u,
                  liveTranslationPendingLabel: u ? Fm(o) : "",
                  paneAction: u && re.showTranslated ? /* @__PURE__ */ N(ve, { children: [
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
                b ? `compare:${b.url}` : "source"
              ) : null,
              S ? /* @__PURE__ */ h(
                Wo,
                {
                  pane: "translated",
                  url: I,
                  preloadedFile: P,
                  userZoom: m,
                  visible: re.showTranslated,
                  scrollRoot: f,
                  pageWidthOverride: fe,
                  rowHeights: re.compareMode ? p : void 0,
                  onMetrics: $,
                  emptyLabel: "暂无译文 PDF",
                  onNumPagesChange: D,
                  onOutline: k ? void 0 : E,
                  onDocument: k ? void 0 : T,
                  activeRegion: R,
                  regions: C,
                  readerMetadata: B,
                  hoveredRegionId: se,
                  onHoverRegion: de,
                  liveTranslation: void 0,
                  showLiveTranslation: !1
                },
                k ? "translated-html" : "translated"
              ) : null
            ]
          }
        ),
        /* @__PURE__ */ h(Am, { shellEl: f }),
        b ? /* @__PURE__ */ h($m, { shellEl: f, left: b.left, right: b.right }) : null
      ]
    }
  );
}
const Hm = 72, pn = 1500, jm = 2e3, Um = 1200;
function Wm(e, t) {
  return e - t < Hm;
}
function Km(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Vm(e, t) {
  const [n, r] = x(!0), o = _(null), a = _(!1), s = _(!1), i = A(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), l = A((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, s.current || r(!1);
    }, u);
  }, [i]);
  O(() => {
    var v;
    const u = (v = e.current) == null ? void 0 : v.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, m = (k) => {
      k.pointerType !== "touch" && (Wm(k.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, l(pn)));
    }, g = () => {
      a.current && (a.current = !1, l(pn));
    }, p = (k) => {
      s.current = k.target instanceof Element && Km(k.target), s.current && (i(), r(!0));
    }, y = (k) => {
      var P;
      const I = k.relatedTarget;
      if (I instanceof Node && ((P = e.current) != null && P.contains(I))) return;
      const M = s.current;
      s.current = !1, M && !a.current && l(pn);
    }, S = () => {
      a.current || (r(!0), l(pn));
    }, w = () => {
      s.current = !1;
    }, b = e.current;
    return l(jm), b == null || b.addEventListener("focusin", p), b == null || b.addEventListener("focusout", y), b == null || b.addEventListener("pointerdown", w), u.addEventListener("scroll", S, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", m, { passive: !0 }), u.addEventListener("pointerleave", g), window.addEventListener("resize", f), () => {
      i(), b == null || b.removeEventListener("focusin", p), b == null || b.removeEventListener("focusout", y), b == null || b.removeEventListener("pointerdown", w), u.removeEventListener("scroll", S, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", m), u.removeEventListener("pointerleave", g), window.removeEventListener("resize", f);
    };
  }, [e, i, l]);
  const c = _(t);
  return O(() => {
    c.current !== t && (c.current = t, !a.current && (r(!0), l(Um)));
  }, [t, l]), n;
}
const qm = [
  { id: "source", label: "原文", Icon: Ja },
  { id: "compare", label: "对照", Icon: Ga },
  { id: "translated", label: "译文", Icon: Xa }
];
function Jm(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function Gm(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Xm(e) {
  const t = Ue(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, l = a ? Jm(a.state) : "", c = _(null), u = Vm(c, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ N("header", { className: "reader-workspace-bar", ref: c, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ N("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: qm.map(({ id: d, label: f, Icon: m }) => {
          const g = n === d, p = Gm({
            id: d,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!a
          });
          return /* @__PURE__ */ N(Ln, { children: [
            /* @__PURE__ */ h(
              "button",
              {
                type: "button",
                className: `reader-workspace-tab${g ? " is-active" : ""}`,
                role: "tab",
                "aria-selected": g,
                "aria-label": f,
                title: p ? `${f} 需要文档任务` : f,
                disabled: p,
                onClick: () => o(d),
                children: /* @__PURE__ */ h(m, { ...Me, "aria-hidden": !0 })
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
                /* @__PURE__ */ h(fl, { ...Me, "aria-hidden": !0 }),
                /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: l })
              ]
            }
          ),
          a.latestPage && a.onJumpToLatest && a.latestPage !== a.currentPage ? /* @__PURE__ */ N(
            Y,
            {
              className: "reader-live-translation-toggle reader-live-jump",
              "aria-label": `跳到最新译好的第 ${a.latestPage} 页`,
              title: `跳到最新译好的第 ${a.latestPage} 页`,
              onClick: a.onJumpToLatest,
              children: [
                /* @__PURE__ */ h(ml, { ...Me, "aria-hidden": !0 }),
                /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
              ]
            }
          ) : null
        ] }) : s ? /* @__PURE__ */ h("div", { className: "reader-live-strip", children: /* @__PURE__ */ N(
          Y,
          {
            className: "reader-live-translation-toggle is-done",
            title: "翻译完成，左右对照看最终译文",
            onClick: s.onOpenCompare,
            children: [
              /* @__PURE__ */ h(hl, { ...Me, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const Zs = [];
function Ym() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = Zs;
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
function Xo(e, t) {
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
function Zm(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Qm(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function eh(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function th(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function nh(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function rh(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function oh(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const zn = sn(null), Qs = sn(null);
function ah({ api: e, store: t, children: n }) {
  const r = K(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(zn.Provider, { value: r, children: n });
}
function Dt() {
  const e = pt(zn);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const sh = () => () => {
}, Yo = () => Zs;
function ih(e) {
  return Cn(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function ei() {
  var t;
  const e = (t = pt(zn)) == null ? void 0 : t.store;
  return Cn((e == null ? void 0 : e.subscribe) ?? sh, (e == null ? void 0 : e.getSnapshot) ?? Yo, (e == null ? void 0 : e.getSnapshot) ?? Yo);
}
function un(e) {
  var a;
  const t = (a = pt(zn)) == null ? void 0 : a.store, n = pt(Qs);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  O(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), O(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class lh extends Ui {
  constructor() {
    super(...arguments);
    co(this, "state", { failed: !1 });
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
const ch = an(function({ extensions: t }) {
  return /* @__PURE__ */ h(ve, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(lh, { id: n, children: /* @__PURE__ */ h(uh, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function uh({ id: e, title: t, children: n }) {
  const r = K(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(Qs.Provider, { value: r, children: n });
}
function dh({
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
      Y,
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
const Zo = 5e4, fh = 2e4;
function Jn(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function kv(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function mh(e, t = null) {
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
function hh(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function ti(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function Tv(e, t) {
  var r;
  const n = ti(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function Ev(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function ph(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? gh(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function gh(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function yh(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = ph(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: hh(o.selection, n),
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
function bh(e, t, n, r) {
  var c, u, d;
  const o = ((d = (u = (c = e.context) == null ? void 0 : c.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, l = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: Jn(e.question.text, Zo), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: Jn(e.answer.text, Zo),
      thought: e.answer.thought ? Jn(e.answer.thought, fh) : null,
      usage: l,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function vh(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function wh(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function Sh(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function kh(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const Xt = "draft";
function Gn(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function tn(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Th({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = x([]), [a, s] = x(null), [i, l] = x(null), [c, u] = x(""), d = _(t);
  d.current = t, O(() => {
    if (o([]), s(null), l(null), u(""), !e || !t) return;
    let w = !0;
    return e.list(t).then(
      (b) => {
        w && o(Gn(b));
      },
      (b) => {
        w && u(b instanceof Error ? b.message : String(b));
      }
    ), () => {
      w = !1;
    };
  }, [e, t, n]);
  const f = (w) => {
    throw u(w instanceof Error ? w.message : String(w)), w;
  }, m = A(async (w, b, v) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const k = await e.create({ documentId: d.current, anchor: w, body: b, ...v ? { source: v } : {} }).catch(f);
    return o((I) => Gn([...I.filter((M) => M.id !== k.id), k])), k;
  }, [e]), g = A(async (w, b) => {
    if (!e) return;
    if (w === Xt) {
      if (!i) return;
      const k = await m(i, b);
      l(null), s({ id: k.id, editing: !1 });
      return;
    }
    u("");
    const v = await e.update(d.current, w, { body: b }).catch(f);
    o((k) => Gn(k.map((I) => I.id === v.id ? v : I))), s({ id: v.id, editing: !1 });
  }, [e, i, m]), p = A(async (w) => {
    if (w === Xt) {
      l(null), s(null);
      return;
    }
    e && (u(""), await e.remove(d.current, w).catch(f), o((b) => b.filter((v) => v.id !== w)), s((b) => (b == null ? void 0 : b.id) === w ? null : b));
  }, [e]), y = A((w) => {
    l(w), s({ id: Xt, editing: !0 });
  }, []), S = A(() => {
    s(null), l(null);
  }, []);
  return { enabled: !!e, notes: r, open: a, setOpen: s, draft: i, error: c, setError: u, create: m, save: g, remove: p, startDraft: y, close: S };
}
function Eh(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function Ih(e, t, n) {
  var o;
  const r = ti(e);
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
function Ph({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(Pr, { size: 13, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function Rh({ saved: e, onShow: t, onDone: n }) {
  return O(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ N(ve, { children: [
    /* @__PURE__ */ h(Pr, { size: 13, "aria-hidden": !0 }),
    /* @__PURE__ */ N("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ h(Y, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ N("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
function Mh({ notes: e, onPick: t }) {
  return e.notes.length ? /* @__PURE__ */ h("ul", { className: "reader-notes-list", "aria-label": "这本书的笔记", children: e.notes.map((n) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ N(Y, { className: "reader-notes-row", onClick: () => t(n), title: tn(n.body, 120), children: [
    /* @__PURE__ */ h("span", { className: "reader-notes-page", children: n.anchor.page }),
    /* @__PURE__ */ h("span", { className: "reader-notes-title", children: tn(n.body) })
  ] }) }, n.id)) }) : /* @__PURE__ */ h("p", { className: "reader-notes-empty", children: "还没有笔记。AI 回答底下点「存成笔记」，或者书页上右键「在这里记一笔」。" });
}
let gn = null;
function xh() {
  return gn || (gn = import("marked").catch((e) => {
    throw gn = null, e;
  })), gn;
}
function Nh(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function Ah(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, Nh(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var l;
    const s = a.getAttribute("src") || "", i = ((l = r.resolveAssetUrl) == null ? void 0 : l.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function _h({ body: e }) {
  const t = _(null);
  return O(() => {
    const n = t.current;
    if (!n) return;
    let r = !0;
    return n.textContent = e, (async () => {
      try {
        const { marked: o } = await xh(), { text: a, slots: s } = ss(e, { bareLatex: !0 }), i = String(o.parse(a, { async: !1 })), l = s.length ? await is(i, s) : i;
        r && Ah(n, l, "");
      } catch {
      }
    })(), () => {
      r = !1;
    };
  }, [e]), /* @__PURE__ */ h("div", { ref: t, className: "reader-note-body" });
}
function Lh({ note: e, anchor: t, editing: n, notes: r, onBack: o }) {
  const a = (e == null ? void 0 : e.id) ?? Xt, [s, i] = x((e == null ? void 0 : e.body) ?? ""), [l, c] = x(!1), [u, d] = x(!1);
  O(() => i((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
  const f = async (m) => {
    c(!0);
    try {
      await m();
    } catch {
    } finally {
      c(!1);
    }
  };
  return /* @__PURE__ */ N(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${tn(e.body)}` : "记一笔",
      onPointerDown: (m) => m.stopPropagation(),
      onKeyDown: (m) => {
        m.key === "Escape" && (m.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ N("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(Ya, { size: 13, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(Y, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(ft, { size: 13, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ N("form", { className: "reader-note-edit", onSubmit: (m) => {
          m.preventDefault(), s.trim() && f(() => r.save(a, s.trim()));
        }, children: [
          /* @__PURE__ */ h(
            as,
            {
              autoFocus: !0,
              rows: 5,
              value: s,
              placeholder: "记点什么（Markdown，公式写 $…$）",
              "aria-label": "笔记正文",
              onChange: (m) => i(m.target.value),
              onKeyDown: (m) => {
                m.key === "Enter" && (m.metaKey || m.ctrlKey) && (m.preventDefault(), s.trim() && f(() => r.save(a, s.trim())));
              }
            }
          ),
          /* @__PURE__ */ N("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ h(Y, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: a, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ h(Y, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !s.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ N(ve, { children: [
          /* @__PURE__ */ h(_h, { body: e.body }),
          /* @__PURE__ */ N("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ N(Y, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(pl, { size: 13, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            u ? /* @__PURE__ */ N(ve, { children: [
              /* @__PURE__ */ h("span", { className: "reader-note-confirm", children: "删掉这条？" }),
              /* @__PURE__ */ h(Y, { variant: "ghost", size: "sm", onClick: () => d(!1), children: "不删" }),
              /* @__PURE__ */ h(Y, { variant: "danger", size: "sm", pending: l, onClick: () => void f(() => r.remove(e.id)), children: "删" })
            ] }) : /* @__PURE__ */ N(ve, { children: [
              /* @__PURE__ */ h(Y, { className: "reader-note-icon", "aria-label": "删掉这条笔记", title: "删掉", onClick: () => d(!0), children: /* @__PURE__ */ h(Za, { size: 13, "aria-hidden": !0 }) }),
              /* @__PURE__ */ h(Y, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(gl, { size: 13, "aria-hidden": !0 }) })
            ] })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function Ch({ notes: e, page: t, height: n, onBack: r, pane: o, single: a = !0 }) {
  const s = e.notes.filter((u) => u.anchor.page === t), i = e.draft && e.draft.page === t ? e.draft : null;
  if (!s.length && !i) return null;
  const l = (u) => {
    var d;
    return Math.round((((d = u.point) == null ? void 0 : d.y) ?? 0.04) * n);
  }, c = [
    ...s.map((u) => ({ note: u, anchor: u.anchor, id: u.id })),
    ...i ? [{ note: null, anchor: i, id: Xt }] : []
  ];
  return /* @__PURE__ */ h("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: c.map(({ note: u, anchor: d, id: f }) => {
    var g, p;
    const m = ((g = e.open) == null ? void 0 : g.id) === f;
    return /* @__PURE__ */ N("div", { className: "reader-note-pin-slot", style: { top: l(d) }, "data-open": m ? "true" : void 0, children: [
      /* @__PURE__ */ h(
        Y,
        {
          className: "reader-note-pin",
          "data-draft": u ? void 0 : "true",
          "aria-expanded": m,
          "aria-label": u ? `笔记：${tn(u.body)}` : "正在记的这一笔",
          title: u ? tn(u.body, 80) : "正在记的这一笔",
          onPointerDown: (y) => y.stopPropagation(),
          onClick: () => m ? e.close() : e.setOpen({ id: f, editing: !u }),
          children: /* @__PURE__ */ h(Ya, { size: 12, "aria-hidden": !0 })
        }
      ),
      m && (a || !o || o === d.pane) ? /* @__PURE__ */ h(Lh, { note: u, anchor: d, editing: ((p = e.open) == null ? void 0 : p.editing) ?? !1, notes: e, onBack: r }) : null
    ] }, f);
  }) });
}
const $h = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, Qo = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function Dh(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace($h, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => Oh(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function Oh(e) {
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
    t += Qo.test(o) || Qo.test(a) ? r : ` ${r}`;
  }
  return t;
}
const zh = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function ea(e) {
  return zh.test(e);
}
function Fh(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function Bh(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const l = e[i];
    return !!l && l.line === n.line && (ea(l.text) || Fh(l.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) ea(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function Hh(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? ta(s) : null;
    i && jh(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = ta(a), i = s.bottom - s.top, l = [...a].sort((u, d) => u.left - d.left);
    let c = null;
    for (const u of l)
      c && u.left - c.right <= i * 2 ? c.right = Math.max(c.right, u.right) : (c && o.push(c), c = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    c && o.push(c);
  }
  return o;
}
function ta(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function jh(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const ur = ".textLayer, .reader-layout-page, .reader-html-page", yn = ".reader-layout-page", na = "svg.reader-layout-math";
function dr(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Uh(e) {
  var t, n;
  return ((t = dr(e.startContainer)) == null ? void 0 : t.closest(ur)) ?? ((n = dr(e.endContainer)) == null ? void 0 : n.closest(ur)) ?? null;
}
const Wh = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, Kh = /^[\p{Script=Latin}\p{N}(\[$]/u;
function Vh(e, t) {
  var s, i, l;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const c of t.querySelectorAll(`text, ${na}`)) {
    if (!e.intersectsNode(c)) continue;
    let u, d = Number(c.getAttribute("x")), f, m;
    if (c.matches(na))
      u = `$${c.getAttribute("data-tex") || ""}$`, m = c.getAttribute("data-baseline"), f = d + Number(c.getAttribute("width") || 0);
    else {
      const p = c.textContent || "", y = c.firstChild;
      let S = 0, w = p.length;
      y && y === e.startContainer && (S = e.startOffset), y && y === e.endContainer && (w = e.endOffset), u = p.slice(S, w), m = c.getAttribute("y");
      let b = 0;
      try {
        b = ((s = c.getComputedTextLength) == null ? void 0 : s.call(c)) || 0;
      } catch {
        b = 0;
      }
      f = d + b, S > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const g = ((i = c.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && g !== o) n += `

`;
    else if (r !== null && m !== r) n += `
`;
    else if (n && Number.isFinite(a) && Number.isFinite(d)) {
      const p = Number((l = c.closest("[font-size]")) == null ? void 0 : l.getAttribute("font-size")) || 10;
      d - a > p * 0.2 && Wh.test(n) && Kh.test(u) && (n += " ");
    }
    n += u, r = m, o = g, a = f;
  }
  return n;
}
function qh(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = dr(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(yn)) ?? (n != null && n.querySelector(yn) ? n : null);
  if (r) {
    const o = r.matches(yn) ? [r] : [...r.querySelectorAll(yn)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => Vh(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function ni(e) {
  return Dh(qh(e));
}
const Jh = 4e3;
function Gh(e, t, n) {
  if (e.length) {
    const o = Ad(e, n), a = o ? Ds(e).find((s) => s.id === o) : null;
    if (a) return a.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function ra(e) {
  var a, s;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${Ee}]`)) ?? null;
  return r ? { text: ni(e).slice(0, Jh), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function Xh(e, t, n, r, o) {
  let a = null, s = 0.15;
  for (const i of e) {
    const l = gt(i, t, n);
    if (!l || l.box.page !== r) continue;
    const c = dt(l, 1, 1);
    if (!c) continue;
    const u = o.y < c.top ? c.top - o.y : o.y > c.top + c.height ? o.y - c.top - c.height : 0, d = o.x < c.left ? c.left - o.x : o.x > c.left + c.width ? o.x - c.left - c.width : 0, f = u + d * 0.25;
    (f < s || f === 0 && a === null) && (a = i, s = f);
  }
  return a;
}
function Yh({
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
  const l = Number(e.getAttribute(Ee)) || 0;
  if (l < 1) return null;
  const c = e.getAttribute(Te) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, m = (r ? a.find((g) => g.itemId === r) ?? null : null) ?? (d ? Xh(a, i, c, l, d) : null);
  return {
    pane: c,
    page: l,
    itemId: (m == null ? void 0 : m.itemId) ?? null,
    selection: o,
    sourceText: `${(m == null ? void 0 : m.source.text) || (m == null ? void 0 : m.markdown) || ""}`.trim(),
    translatedText: `${(m == null ? void 0 : m.translatedBlockText) || (m == null ? void 0 : m.translated.text) || ""}`.trim(),
    section: Gh(s, a, (m == null ? void 0 : m.source.page) ?? l),
    point: d
  };
}
function Zh(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Ee}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(Ee)) || 0, i = (o.closest(`[${Te}]`) ?? o).getAttribute(Te) === "translated" ? "translated" : "source", l = o.querySelector("canvas");
    if (a && l) return { page: a, pane: i, canvas: l, slot: o };
  }
  return null;
}
function Qh({ onDone: e, onCancel: t }) {
  const [n, r] = x(null), o = _(null), a = _(null);
  O(() => {
    const l = (c) => {
      c.key === "Escape" && (c.preventDefault(), c.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", l, !0), () => window.removeEventListener("keydown", l, !0);
  }, [t]);
  const s = (l, c) => {
    const u = a.current;
    u && (u.style.pointerEvents = "none");
    try {
      return Zh(l, c);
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
        const d = qf(c.canvas.getBoundingClientRect(), u, { x: l.clientX, y: l.clientY });
        d && e({ page: c.page, pane: c.pane, region: d, canvas: c.canvas, point: { x: u.x, y: u.y, target: c.slot } });
      },
      children: [
        /* @__PURE__ */ h("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ h("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const ep = 50, ri = 2, Xn = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function tp() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function oa(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function np({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = x(!1), [i, l] = x(Xn), [c, u] = x(!1), [d, f] = x(""), [m, g] = x("idle"), [p, y] = x(null), [S, w] = x([]), b = A((F) => {
    y(F), w([]);
  }, []), v = A((F) => w((X) => [...X, F].slice(-ri)), []), [k, I] = x(() => /* @__PURE__ */ new Map()), M = _(/* @__PURE__ */ new Set()), P = _(/* @__PURE__ */ new Map()), $ = (F) => {
    if (!F) return null;
    const X = P.current.get(F);
    return X || (D.current.records.some((G) => G.message_id === F) ? F : null);
  }, D = _(i);
  D.current = i;
  const E = _(t);
  E.current = t;
  const T = _(0), R = A(async (F, X, G, me = []) => {
    if (!r) return;
    const oe = await r.messages(F.conversation_id, { limit: ep, ...G ? { beforeSeq: G } : {} }), ee = [...oe.messages, ...me];
    T.current += 1;
    const we = {
      conversation: F,
      main: X ?? F,
      records: ee,
      compactions: oe.compactions || [],
      hasMore: oe.has_more,
      key: `${F.conversation_id}:${T.current}`,
      initial: yh(ee, oe.compactions || [], E.current.documentId)
    };
    D.current = we, l(we);
  }, [r]), C = A(async () => {
    s(!0);
    const F = D.current.conversation;
    if (!(!r || (F == null ? void 0 : F.kind) === "main" && F.status !== "archived")) {
      u(!0), f("");
      try {
        const X = await r.main(E.current.documentId || void 0);
        await R(X, X);
      } catch (X) {
        f(X instanceof Error ? X.message : String(X));
      } finally {
        u(!1);
      }
    }
  }, [r, R]), B = A((F) => {
    b(F), C();
  }, [C]), V = _(t.documentId);
  O(() => {
    V.current !== t.documentId && (V.current = t.documentId, D.current = Xn, l(Xn), b(null), I(/* @__PURE__ */ new Map()), P.current.clear(), a && C());
  }, [t.documentId, a, C]);
  const W = A(async () => {
    const F = D.current, X = F.records[0];
    if (!(!F.conversation || !X || !F.hasMore)) {
      u(!0);
      try {
        await R(F.conversation, F.main, X.seq, F.records);
      } finally {
        u(!1);
      }
    }
  }, [R]), te = A(async (F) => {
    const X = () => D.current.records.some((G) => G.message_id === F);
    for (let G = 0; G < 20 && !X() && D.current.hasMore; G += 1) await W();
    for (const [G, me] of P.current) if (me === F) return G;
    return X() ? F : null;
  }, [W]), ne = A(async (F) => {
    const G = D.current.conversation;
    if (!r || !G) return;
    for (const Z of F.memoryIds) M.current.add(Z);
    let me = F.memoryIds;
    if (!me.length && o && F.startedAt) {
      const Z = wh(
        await o.list({ source_conversation_id: G.conversation_id, created_after: vh(F.startedAt) }).catch(() => []),
        M.current
      );
      for (const be of Z) M.current.add(be.id);
      me = Z.map((be) => be.id);
      const he = F.answerId;
      Z.length && he && I((be) => new Map(be).set(he, Z));
    }
    const oe = bh({ ...F, memoryIds: me }, E.current.documentId, tp(), $(F.editedFrom));
    let ee;
    try {
      ee = await r.append(G.conversation_id, oe);
    } catch (Z) {
      if (G.kind !== "side" || !/ask_conversation_not_open/.test(oa(Z))) throw Z;
      await r.reopen(G.conversation_id), ee = await r.append(G.conversation_id, oe);
    }
    const [we, Ie] = ee.messages;
    F.questionId && we && P.current.set(F.questionId, we.message_id), F.answerId && Ie && P.current.set(F.answerId, Ie.message_id), l((Z) => {
      var he;
      return ((he = Z.conversation) == null ? void 0 : he.conversation_id) === G.conversation_id ? { ...Z, conversation: ee.conversation, records: [...Z.records, ...ee.messages] } : Z;
    }), n == null || n(ee.messages), ee.compaction_due && G.kind === "main" && r.compact(G.conversation_id).catch(() => {
    });
  }, [r, o, n]), se = A(async (F) => {
    const X = D.current.conversation, G = $(F);
    if (!r || !X || !G) return null;
    try {
      await r.supersede(X.conversation_id, G);
    } catch (ee) {
      if (!/ask_message_superseded/.test(oa(ee))) throw ee;
    }
    const me = D.current.records.find((ee) => ee.message_id === G), oe = D.current.records.findIndex((ee) => ee.message_id === G);
    return l((ee) => ({ ...ee, records: ee.records.map((we, Ie) => Ie >= oe && oe >= 0 && !we.superseded_at ? { ...we, superseded_at: "now" } : we) })), (me == null ? void 0 : me.selection) ?? null;
  }, [r]), de = A((F) => {
    ne(F).catch((X) => f(`这一轮没存上：${X instanceof Error ? X.message : String(X)}`));
  }, [ne]), re = A(async (F) => {
    var me;
    const X = D.current, G = X.main;
    if (!(!r || !G || ((me = X.conversation) == null ? void 0 : me.kind) !== "main")) {
      f("");
      try {
        const oe = Sh(X.records, F), ee = await r.fork({
          parent_id: G.conversation_id,
          ...oe ? { forked_from_message_id: oe } : {},
          title: kh(F.text),
          ...E.current.documentId ? { document_id: E.current.documentId } : {}
        });
        await R(ee, G);
      } catch (oe) {
        f(`开不了副对话：${oe instanceof Error ? oe.message : String(oe)}`);
      }
    }
  }, [r, R]), ye = A(async (F) => {
    const X = D.current.main;
    if (r)
      try {
        await R(await r.get(F), X);
      } catch (G) {
        f(`打不开副对话：${G instanceof Error ? G.message : String(G)}`);
      }
  }, [r, R]), fe = A(async () => {
    const F = D.current.main;
    F && await R(F, F).catch(() => {
    });
  }, [R]), ue = A(async () => {
    const F = D.current.conversation;
    if (!(!r || (F == null ? void 0 : F.kind) !== "side")) {
      g("busy");
      try {
        await r.close(F.conversation_id), g("idle"), await fe();
      } catch {
        g("failed");
      }
    }
  }, [r, fe]), pe = A(async () => r != null && r.archived ? r.archived(E.current.documentId) : [], [r]), xe = A(async (F) => {
    f(""), b(null);
    try {
      await R(F, D.current.main);
    } catch (X) {
      f(`打不开这个对话：${X instanceof Error ? X.message : String(X)}`);
    }
  }, [R, b]), ce = A(async () => {
    const F = D.current.main;
    if (!r || !F) return;
    await r.archive(F.conversation_id);
    const X = await r.main(E.current.documentId || void 0);
    await R(X, X);
  }, [r, R]);
  return {
    visible: a,
    view: i,
    loading: c,
    error: d,
    pending: p,
    setPending: b,
    extras: S,
    addExtra: v,
    closingSide: m,
    notices: k,
    persistent: !!r,
    openMain: C,
    ask: B,
    close: A(() => s(!1), []),
    loadEarlier: W,
    locate: te,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: $,
    onTurn: de,
    rewrite: se,
    fork: re,
    openSide: ye,
    backToMain: fe,
    closeSide: ue,
    archiveMain: ce,
    listArchived: pe,
    viewArchived: xe,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function aa(e, t, n) {
  var l;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((l = r == null ? void 0 : r.item_ids) == null ? void 0 : l[0]) ?? null, i = mh({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function rp({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = x([]), s = _(0), i = _(r);
  i.current = r;
  const l = () => (s.current += 1, s.current);
  O(() => {
    var m, g;
    if (a([]), !e || !t) return;
    let d = !1;
    const f = (p) => {
      !d && p.length && a((y) => [...y, ...p]);
    };
    return (m = e.threads) == null || m.list(t).then(
      (p) => f(p.map((y) => ({ key: l(), anchor: y.anchor, threadId: y.threadId, title: y.title }))),
      () => {
      }
    ), (g = e.conversations) == null || g.bookMessages(t).then(
      (p) => f(p.map((y) => aa(y, l(), i.current)).filter((y) => !!y)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const c = A((d) => {
    const f = d.filter((m) => !m.document_id || m.document_id === t).map((m) => aa(m, l(), i.current)).filter((m) => !!m);
    f.length && a((m) => [...m.filter((g) => !f.some((p) => p.messageId === g.messageId)), ...f]);
  }, [t]), u = A((d) => a((f) => f.filter((m) => m.key !== d)), []);
  return { marks: o, addRecords: c, removeMark: u };
}
const op = ja(() => import("./ReaderAskPanel-2EKT81B7.js"));
function ap({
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
  currentPage: p,
  visibleMode: y,
  activePanel: S = null,
  panelHost: w = null
}) {
  const b = K(() => ({ documentId: t, jobId: n, versionId: r }), [t, n, r]), v = A((L, z, J) => {
    const U = L ? o.find((Ye) => Ye.itemId === L) : null, q = U ? gt(U, a, z) : null, ie = q && q.box.page === J ? dt(q, 1, 1) : null;
    return ie ? { x: ie.left, y: ie.top } : null;
  }, [o, a]), k = rp({ port: e, documentId: t, resetKey: l, pointOf: v }), I = np({ port: e, book: b, onAppended: k.addRecords }), M = Th({ port: (e == null ? void 0 : e.notes) ?? null, documentId: t, resetKey: l }), [P, $] = x(null), [D, E] = x(null), T = A(
    (L, z, J, U) => Yh({
      pageElement: (L == null ? void 0 : L.closest(`[${Ee}]`)) ?? null,
      clientX: z,
      clientY: J,
      itemId: i(),
      selection: U,
      regions: o,
      bookmarks: s,
      metadata: a
    }),
    [i, o, s, a]
  ), R = A(() => {
    var z;
    const L = ra(((z = globalThis.getSelection) == null ? void 0 : z.call(globalThis)) ?? null);
    return !L.text || !L.element || !L.rect ? null : T(L.element, L.rect.left + L.rect.width / 2, L.rect.top + L.rect.height / 2, L.text);
  }, [T]), [C, B] = x(null), [V, W] = x(null), te = _({ visible: I.visible, pending: I.pending, legacy: D });
  te.current = { visible: I.visible, pending: I.pending, legacy: D };
  const ne = A((L) => {
    const { visible: z, pending: J, legacy: U } = te.current;
    if (z && !U && J && !sp(J, L)) {
      B(L);
      return;
    }
    B(null), E(null), I.ask(L);
  }, [I.ask]);
  O(() => {
    (!I.pending || !I.visible) && B(null);
  }, [I.pending, I.visible]);
  const se = K(() => C ? {
    label: ip(C),
    replace: () => {
      B(null), I.setPending(C);
    },
    ...I.extras.length < ri ? {
      add: () => {
        B(null), I.addExtra(C);
      }
    } : {},
    dismiss: () => B(null)
  } : null, [C, I.extras.length, I.setPending, I.addExtra]);
  O(() => {
    if (!e) return;
    const L = (z) => {
      var q;
      if (z.key !== "?" || z.metaKey || z.ctrlKey || z.altKey || z.defaultPrevented) return;
      const J = z.target;
      if ((q = J == null ? void 0 : J.closest) != null && q.call(J, "input, textarea, select, [contenteditable='true']")) return;
      const U = R();
      U && (z.preventDefault(), z.stopImmediatePropagation(), ne(U));
    };
    return window.addEventListener("keydown", L, !0), () => window.removeEventListener("keydown", L, !0);
  }, [e, R, ne]);
  const de = _(m);
  de.current = m;
  const re = _(g);
  re.current = g;
  const ye = A(async ({ page: L, pane: z, region: J, canvas: U }) => {
    var Ye;
    const q = de.current[z] ?? (z === "translated" ? await ((Ye = re.current) == null ? void 0 : Ye.call(re)) ?? null : null);
    let ie;
    if (q)
      ie = await Jf(q, L, J);
    else {
      const io = U ?? document.querySelector(`[${Te}="${z}"] [${Ee}="${L}"] canvas`);
      if (!io) throw new Error(`第 ${L} 页还没画出来，翻到那一页再试`);
      ie = await Gf(io, J);
    }
    return new File([ie], Xf(L, J), { type: "image/png" });
  }, []), [fe, ue] = x(null), pe = _(I.pending);
  pe.current = I.pending;
  const xe = K(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(yl, { size: 15, "aria-hidden": !0 }),
    run: () => {
      const L = pe.current, z = (L == null ? void 0 : L.pane) || (y === "translated" ? "translated" : "source");
      return ye({ page: (L == null ? void 0 : L.page) || p() || 1, pane: z, region: On });
    }
  }], [ye, p, y]), [ce, F] = x(!1), [X, G] = x(""), me = A(async (L) => {
    F(!1), G("");
    try {
      const z = await ye(L), J = T(L.point.target, L.point.x, L.point.y, "");
      ue((U) => ({ id: ((U == null ? void 0 : U.id) || 0) + 1, files: [z] })), J ? ne({ ...J, itemId: null, sourceText: "", translatedText: "" }) : I.openMain();
    } catch (z) {
      G(z instanceof Error ? z.message : String(z));
    }
  }, [ye, T, ne]), oe = A(() => F(!1), []), ee = A(() => {
    G(""), F((L) => !L);
  }, []), we = A(async (L) => {
    if (L.threadId && (e != null && e.threads) && t) {
      try {
        const z = await e.threads.get(t, L.threadId);
        E({ anchor: z.anchor || L.anchor, messages: z.messages || [], mark: L });
      } catch {
        E({ anchor: L.anchor, messages: [], mark: L });
      }
      return;
    }
    await Ie(L.messageId);
  }, [e, t]), Ie = async (L) => {
    E(null), await I.openMain();
    const z = L ? await I.locate(L) : null;
    z && W((J) => ({ id: z, serial: ((J == null ? void 0 : J.serial) || 0) + 1 }));
  }, Z = _(Ie);
  Z.current = Ie;
  const he = A((L) => {
    var z;
    return void Z.current((z = L.source) == null ? void 0 : z.messageId);
  }, []), be = K(() => M.enabled ? Ph({
    anchorOf: (L) => Ih(L, v, y === "translated" ? "translated" : "source"),
    sourceOf: (L) => {
      var U;
      const z = (U = I.view.conversation) == null ? void 0 : U.conversation_id, J = L ? I.storedIdOf(L) : null;
      return z && J ? { conversationId: z, messageId: J } : null;
    },
    save: (L, z, J) => {
      M.create(L, z, J).then(
        (U) => $((q) => ({ note: U, error: "", serial: ((q == null ? void 0 : q.serial) || 0) + 1 })),
        (U) => $((q) => ({ note: null, error: U instanceof Error ? U.message : String(U), serial: ((q == null ? void 0 : q.serial) || 0) + 1 }))
      );
    }
  }) : null, [M.enabled, M.create, v, y, I.view.conversation, I.storedIdOf]), j = A((L) => {
    c(L.anchor.page, L.anchor.pane), M.setOpen({ id: L.id, editing: !1 }), $(null);
  }, [c, M.setOpen]), ae = A((L) => {
    var U;
    if (!e) return [];
    const z = ra(((U = globalThis.getSelection) == null ? void 0 : U.call(globalThis)) ?? null), J = T(L.target, L.clientX, L.clientY, z.element ? z.text : "");
    return J ? [{
      key: "ask",
      label: J.selection ? "问这段" : "在这里提问",
      hint: J.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: J.selection ? "提问" : void 0,
      onSelect: () => ne(J)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        G(""), F(!0);
      }
    }, ...M.enabled ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => M.startDraft(Eh(J, r))
    }] : []] : [];
  }, [e, T, ne, M.enabled, M.startDraft, r]), le = D ? {
    anchor: D.anchor,
    messages: D.messages,
    onClose: () => E(null),
    onDelete: e != null && e.threads && D.mark.threadId ? () => {
      e.threads.remove(t, D.mark.threadId).catch(() => {
      }), k.removeMark(D.mark.key), E(null);
    } : void 0
  } : null, Pe = K(() => d ? (L, z) => {
    d(L, z ?? void 0), requestAnimationFrame(() => f(L, "translated"));
  } : null, [d, f]), Re = A((L) => zs(o, L), [o]), [_e, We] = x(0), Fe = A(({ mode: L, width: z }) => {
    We(L === "dock" ? Math.round(z) : 0);
  }, []), Ne = !I.persistent || !!I.view.conversation || !!I.error, [$e, De] = x(0);
  O(() => {
    if (!I.visible) return;
    De(p());
    let L = 0;
    const z = () => {
      window.clearTimeout(L), L = window.setTimeout(() => De(p()), 200);
    };
    return document.addEventListener("scroll", z, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", z, { capture: !0 }), window.clearTimeout(L);
    };
  }, [I.visible, p]);
  const Ke = e && (I.visible && Ne || D) ? /* @__PURE__ */ h(Ha, { fallback: null, children: /* @__PURE__ */ h(
    op,
    {
      port: e,
      jobId: n,
      book: b,
      ask: I,
      legacy: le,
      onShowSelection: ({ page: L, pane: z }) => c(L, z),
      onJumpToPage: (L) => c(L),
      pageCount: u,
      onLayout: Fe,
      dockTaken: S !== null,
      dockHost: w,
      onEditBlock: Pe,
      canEditBlock: Re,
      attachTools: xe,
      attachRequest: fe,
      reading: $e > 0 ? { page: $e, pane: y === "translated" ? "translated" : "source" } : null,
      contextOffer: se,
      focusMessage: V,
      extraAnswerActions: be ? [be] : void 0
    }
  ) }) : null, Ge = A(() => $(null), []), Xe = ce || X || P ? /* @__PURE__ */ N(ve, { children: [
    ce ? /* @__PURE__ */ h(Qh, { onDone: (L) => void me(L), onCancel: oe }) : null,
    X ? /* @__PURE__ */ N("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => G(""), children: [
      "截图没成：",
      X
    ] }) : null,
    /* @__PURE__ */ h(Rh, { saved: P, onShow: j, onDone: Ge })
  ] }) : null, Oe = I.visible && Ne || !!D, H = I.close, Q = A(() => {
    if (Oe) {
      E(null), H();
      return;
    }
    I.openMain();
  }, [Oe, H, I.openMain]);
  return { marks: k.marks, onMark: we, menuItems: ae, panel: Ke, overlay: Xe, cropping: ce, toggleCrop: ee, open: I.openMain, toggle: Q, showing: Oe, reserveRight: Oe ? _e : 0, enabled: !!e, notes: M, showNote: j, backToConversation: he };
}
function sp(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function ip(e) {
  const t = [...e.selection].length;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : "这一块"}`;
}
const lp = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function cp() {
  const e = Dt(), t = K(() => {
    try {
      return ot().ask ?? null;
    } catch {
      return null;
    }
  }, []), n = ap({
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
  }), { marks: r, onMark: o, menuItems: a, panel: s, overlay: i, cropping: l, toggleCrop: c, enabled: u, toggle: d, showing: f, reserveRight: m, notes: g, showNote: p, backToConversation: y } = n, S = g.enabled, w = K(() => u ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: Qa,
      pressed: f,
      onClick: d
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: bl,
      place: "bottom",
      pressed: l,
      onClick: c
    }, ...S ? [{
      // 底栏左边收藏旁边：这本书的笔记（2026-11-29，存库），点开往上弹列表，点一条翻过去打开。
      key: "notes",
      label: "笔记",
      title: g.notes.length ? `笔记（${g.notes.length} 条）` : "笔记：AI 回答底下「存成笔记」，或书页上右键「在这里记一笔」",
      Icon: Pr,
      place: "bottom",
      popup: (b) => /* @__PURE__ */ h(Mh, { notes: g, onPick: (v) => {
        b(), p(v);
      } })
    }] : []],
    menuItems: a,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: r.length || g.notes.length || g.draft ? ({ page: b, height: v, pane: k }) => /* @__PURE__ */ N(ve, { children: [
      r.length ? /* @__PURE__ */ h(dh, { marks: r, page: b, height: v, onOpen: o }) : null,
      S ? /* @__PURE__ */ h(Ch, { notes: g, page: b, height: v, onBack: y, pane: k, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: lp,
    reserveRight: m,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: l
  } : {}, [u, a, r, o, d, f, m, l, c, S, g, p, y, e.visibleMode]);
  return un(w), /* @__PURE__ */ N(ve, { children: [
    s,
    i
  ] });
}
const up = { id: "ask", title: "提问", Component: cp };
function fr() {
  try {
    return ot().translationVersions ?? null;
  } catch {
    return null;
  }
}
function dp(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function fp(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function mp(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function hp({ documentId: e, jobId: t }) {
  const [n, r] = x([]), [o, a] = x(null);
  O(() => {
    r([]);
    const i = fr();
    if (!i || !e) return;
    let l = !1;
    return i.list(e).then((c) => {
      l || (r(c.versions), a(c.currentVersionId));
    }).catch(() => {
    }), () => {
      l = !0;
    };
  }, [e, t]);
  const s = fp(n, t, o);
  return K(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function pp({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = x(null), [s, i] = x(""), [l, c] = x(""), u = _(0);
  O(() => {
    u.current += 1, a(null), i(""), c("");
  }, [e, t]);
  const d = A((g) => {
    const p = fr(), y = n.find((w) => w.versionId === g);
    if (!p || !y || !e) return;
    const S = ++u.current;
    i(g), c(""), (async () => {
      const w = ot(), b = await p.resolveJob(e, g);
      if (!b) throw new Error("这一份还没有能读的译文。");
      const v = await w.loadReaderPayload(b, { includeOptionalArtifacts: !0 }), k = w.resolveReaderTranslatedPdfUrl(v.jobPayload, v.manifestPayload);
      if (!k) throw new Error("这一份没有译文 PDF。");
      return { versionId: g, name: y.name, jobId: b, url: k, regions: dp(Wa(v.regionsPayload)) };
    })().then((w) => {
      S === u.current && a(w);
    }).catch((w) => {
      S === u.current && c((w == null ? void 0 : w.message) || "这一份打不开。");
    }).finally(() => {
      S === u.current && i("");
    });
  }, [e, n]), f = A(() => {
    u.current += 1, a(null), i(""), c("");
  }, []), m = A(async () => {
    var y, S;
    const g = fr();
    if (!g || !o || !e) return;
    try {
      await g.select(e, o.versionId);
    } catch (w) {
      c((w == null ? void 0 : w.message) || "换不过去，请稍后再试。");
      return;
    }
    const p = (y = globalThis.location) == null ? void 0 : y.href;
    p && ((S = globalThis.history) == null || S.replaceState(globalThis.history.state, "", mp(p, o.jobId))), a(null);
  }, [o, e]);
  return K(() => ({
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
function gp(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: vl,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(Cm, { compare: e, onDone: t })
  } : null;
}
function yp(e) {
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
function bp() {
  var i;
  const e = Dt(), t = pp({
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
  const s = K(() => {
    const l = gp(t);
    return { toolbarItems: l ? [l] : [], comparedDocument: yp(t) };
  }, [t]);
  return un(s), null;
}
const vp = { id: "compare", title: "对比版本", Component: bp }, wp = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', bn = 1.5;
function Sp(e, t) {
  const n = ze(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function kp(e) {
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
function Tp({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: l } = K(() => {
    var f;
    const c = [];
    let u = 0;
    const d = [...r].sort((m, g) => (m.readingOrder ?? 0) - (g.readingOrder ?? 0));
    for (const m of d) {
      const g = Sp(m, a);
      if (!g) continue;
      const p = gt(m, o, "source");
      if (!p || p.box.page !== e) continue;
      const y = dt(p, t, n);
      !y || y.width < 2 || y.height < 2 || (!u && ((f = p.pageSize) != null && f.width) && (u = t / p.pageSize.width), c.push({
        order: c.length,
        item: {
          itemId: m.itemId,
          translatedText: g.content,
          status: "html",
          kind: g.kind,
          sourceText: m.source.text || "",
          typography: a === "source" && g.kind !== "display_formula" ? { font_family: wp } : void 0,
          rect: {
            left: y.left - bn,
            top: y.top - bn,
            width: y.width + bn * 2,
            height: y.height + bn * 2
          },
          changedAtSeq: s,
          changedNow: Date.now() - s < 1500
        }
      }));
    }
    return { items: c, scale: u || 1 };
  }, [r, o, a, e, t, n, s]);
  return i.length ? /* @__PURE__ */ h("div", { className: "reader-html-page", "data-html-page": e, "data-html-text": a, children: i.map(({ item: c, order: u }) => /* @__PURE__ */ h(
    "div",
    {
      className: "reader-html-block",
      "data-html-block": c.itemId,
      "data-html-kind": c.kind,
      style: { "--reader-html-order": u },
      children: /* @__PURE__ */ h(Or, { item: c, pageScale: l })
    },
    `${c.itemId}:${c.changedAtSeq}`
  )) }) : null;
}
const Ep = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], sa = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function Ip() {
  var I;
  const e = Dt(), [t, n] = x(null), [r, o] = x(0), [a, s] = x(!1), i = K(() => kp(e.regions), [e.regions]), l = xc(e.jobId, t === "translated"), c = l.status === "ready" ? l : null, { generateNow: u } = l, d = l.status === "unavailable" ? l : null, f = l.status === "generating", m = ((I = c == null ? void 0 : c.source.background) == null ? void 0 : I.url) || "", [g, p] = x(null);
  O(() => {
    if (p(null), !m) return;
    const M = new AbortController();
    return fs(m, M.signal).then((P) => {
      !M.signal.aborted && P && p(P);
    }).catch((P) => {
      M.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", P);
    }), () => M.abort();
  }, [m]);
  const y = !e.sourceOnly, { metadata: S, visibleMode: w, setWorkspace: b, translatedPane: v } = e, k = K(() => {
    const M = (P) => {
      n(P), o(Date.now()), P && w === "translated" && b("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? c ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: wl,
        pressed: !!t,
        popup: (P) => /* @__PURE__ */ N("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          Ep.filter(($) => $.value !== "translated" || y).map(($) => /* @__PURE__ */ h(
            Y,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === $.value,
              title: $.hint,
              onClick: () => {
                M($.value), P();
              },
              children: $.label
            },
            $.label
          )),
          t === "translated" && d ? /* @__PURE__ */ N(ve, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ N("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              sa[d.reason] || sa.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ h(
              Y,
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
          t === "translated" && f ? /* @__PURE__ */ N(ve, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          v.canHtml ? /* @__PURE__ */ N(ve, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              Y,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": v.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  v.setUsePdf(!v.usePdf), P();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          c ? /* @__PURE__ */ N(ve, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              Y,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": a,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  s(($) => !$), t || M("translated"), P();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: P, width: $, height: D, pane: E, active: T }) => !T || E !== "source" ? null : t === "translated" && c ? /* @__PURE__ */ h(
        Fr,
        {
          source: c.source,
          page: P,
          width: $,
          height: D,
          fontFamily: c.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: g
        }
      ) : /* @__PURE__ */ h(
        Tp,
        {
          page: P,
          width: $,
          height: D,
          regions: i.get(P) ?? [],
          metadata: S,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, S, y, w, b, c, a, d, f, u, g, v]);
  return un(k), null;
}
const Pp = { id: "html-page", title: "HTML 页", Component: Ip }, oi = [
  { key: "danger", label: "红" },
  { key: "accent", label: "墨" },
  { key: "ok", label: "绿" },
  { key: "gold", label: "黄" }
], ia = { pen: 35e-4, highlighter: 0.018 }, la = 0.015, mr = "retainpdf.reader.ink.v1:";
function ca(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(mr + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function Rp(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(mr + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(mr + e);
    } catch {
    }
}
function Mp(e, t, n, r, o, a) {
  const s = la * la;
  return e.filter((i) => ai(i, t, n) && i.points.some(([l, c]) => (l - r) ** 2 + ((c - o) * a) ** 2 <= s)).map((i) => i.id);
}
function ai(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function xp(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function Np(e) {
  const [t, n] = x(null), [r, o] = x(oi[0].key), [a, s] = x(() => ca(e)), i = _(a), l = _([]);
  O(() => {
    const p = ca(e);
    i.current = p, s(p), l.current = [];
  }, [e]);
  const c = A((p) => {
    i.current = p, s(p), Rp(e, p);
  }, [e]), u = A((p) => {
    const y = i.current, S = p(y);
    S !== y && (l.current = [...l.current.slice(-49), y], c(S));
  }, [c]), d = A((p) => {
    p.points.length < 1 || u((y) => [...y, { ...p, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` }]);
  }, [u]), f = A((p) => {
    p.length && u((y) => y.filter((S) => !p.includes(S.id)));
  }, [u]), m = A((p) => {
    u((y) => y.some((S) => S.page === p) ? y.filter((S) => S.page !== p) : y);
  }, [u]), g = A(() => {
    const p = l.current.pop();
    p && c(p);
  }, [c]);
  return K(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, erase: f, undo: g, clearPage: m }),
    [t, r, a, d, f, g, m]
  );
}
const Ap = [
  { tool: "pen", label: "画笔", Icon: In },
  { tool: "highlighter", label: "荧光笔", Icon: Sl },
  { tool: "eraser", label: "橡皮", Icon: kl }
];
function _p(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Lp({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ N(ve, { children: [
    Ap.map(({ tool: o, label: a, Icon: s }) => /* @__PURE__ */ h(
      Y,
      {
        className: "reader-ink-tool",
        "aria-label": a,
        title: a,
        "aria-pressed": e.tool === o,
        "data-ink-tool": o,
        onClick: () => {
          e.setTool(e.tool === o ? null : o), r();
        },
        children: /* @__PURE__ */ h(s, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      },
      o
    )),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    oi.map((o) => /* @__PURE__ */ h(
      Y,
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
        children: /* @__PURE__ */ h("span", { "aria-hidden": !0 })
      },
      o.key
    )),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(Y, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(Tl, { size: 17, strokeWidth: 2, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ h(
      Y,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ h(Za, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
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
        children: /* @__PURE__ */ h(ft, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function ua({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(Lp, { ink: e, page: t, onPick: n }) });
}
function Cp(e) {
  const t = _(e);
  t.current = e, O(() => {
    const n = (r) => {
      if (_p(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const $p = "reader-ink-layer";
function Dp(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function da({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: Dp(e.points, t, n),
      style: { stroke: `var(--${e.color})`, strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function Op({ page: e, pane: t, width: n, height: r, ink: o }) {
  const [a, s] = x(null), i = _(!1), l = o.strokes.filter((p) => ai(p, e, t)), c = !!o.tool;
  if (!c && !l.length) return null;
  const u = (p) => {
    const y = p.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (p.clientX - y.left) / Math.max(1, y.width))),
      Math.min(1, Math.max(0, (p.clientY - y.top) / Math.max(1, y.height)))
    ];
  }, d = (p, y) => o.erase(Mp(o.strokes, e, t, p, y, r / Math.max(1, n))), f = (p) => {
    if (!o.tool || p.button !== 0) return;
    p.preventDefault(), p.stopPropagation(), p.currentTarget.setPointerCapture(p.pointerId), i.current = !0;
    const [y, S] = u(p);
    o.tool === "eraser" ? d(y, S) : s([[y, S]]);
  }, m = (p) => {
    if (!i.current || !o.tool) return;
    p.stopPropagation();
    const [y, S] = u(p);
    o.tool === "eraser" ? d(y, S) : s((w) => w ? xp(w, y, S) : [[y, S]]);
  }, g = (p) => {
    i.current && (i.current = !1, p.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: o.color, width: ia[o.tool], points: a }), s(null));
  };
  return /* @__PURE__ */ N(
    "svg",
    {
      className: $p,
      "data-ink-active": c ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      onPointerDown: f,
      onPointerMove: m,
      onPointerUp: g,
      onPointerCancel: g,
      children: [
        l.map((p) => /* @__PURE__ */ h(da, { stroke: p, width: n, height: r }, p.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(da, { stroke: { tool: o.tool, color: o.color, width: ia[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const zp = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function Fp(e) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: In,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ N("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h(In, { ...Me }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: `var(--${e.color})` } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (t) => /* @__PURE__ */ h(ua, { ink: e, onPick: t })
    }],
    menuSection: ({ page: t, close: n }) => /* @__PURE__ */ h(ua, { ink: e, page: t, onPick: n }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: t, pane: n, width: r, height: o, active: a }) => a ? /* @__PURE__ */ h(Op, { page: t, pane: n, width: r, height: o, ink: e }) : null,
    takesPointer: !!e.tool,
    shortcuts: zp
  };
}
function Bp() {
  const e = Dt(), t = Np(e.resetKey);
  Cp(t);
  const n = K(() => Fp(t), [t]);
  return un(n), null;
}
const Hp = { id: "ink", title: "画笔", Component: Bp };
function jp(e) {
  const t = _(!1);
  return e && (t.current = !0), t.current;
}
const Up = ja(() => import("./ReaderMarkdownPanel-DkYDnAhq.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), si = { id: "markdown", label: "Markdown", short: "MD", Icon: El, needsJob: !0 };
function Wp() {
  const e = Dt(), t = e.activePanel === si.id;
  if (!jp(t)) return null;
  const r = /* @__PURE__ */ h(Ha, { fallback: null, children: /* @__PURE__ */ h(Up, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? Ll(r, e.panelHost) : r;
}
const Kp = {
  id: "markdown",
  title: "Markdown",
  Component: Wp,
  panels: [si]
}, ii = "reader-xref", hr = "data-xref", qt = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, Vp = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${qt})`), qp = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function pr(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function Jp(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function Gp(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function Xp(e, t, n) {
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
function Yp(e, t, n) {
  return (e.find((o) => ze(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function Zp(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = ze(r), s = Gp(r);
    if (a === "formula") {
      for (const g of s.matchAll(qp)) {
        const p = pr(g[1]);
        p && n({ key: `equation:${p}`, kind: "equation", label: p, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = Vp.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const c = Jp(i[1]), u = pr(i[2]), d = Xp(e, o, c), f = [...d.map((g) => g.itemId), r.itemId], m = new Map(e.map((g, p) => [g.itemId, p]));
    f.sort((g, p) => (m.get(g) ?? 0) - (m.get(p) ?? 0)), n({ key: `${c}:${u}`, kind: c, label: u, itemId: Yp(d, r, c), itemIds: f, captionId: r.itemId });
  }), t;
}
const Qp = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${qt})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${qt})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${qt})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${qt})\s*[）)]`, "g"), kind: () => "equation" }
];
function eg(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of Qp) {
    o.lastIndex = 0;
    for (const s of e.matchAll(o)) {
      const i = s.length > 2 ? s[1] : "", l = pr(s[s.length - 1]), c = `${a(i)}:${l}`;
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
function tg(e, t) {
  return eg(e, t).map((n) => ({ start: n.start, end: n.end, className: ii, attrs: { [hr]: n.key } }));
}
const ng = { figure: "图", table: "表", equation: "式" };
function fa(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${ng[e.kind]} ${e.label}`;
}
const ma = { figure: "图", table: "表", formula: "公式", text: "文字" }, at = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function rg(e, t, n) {
  const r = gt(e, t, n), o = r ? dt(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = Us({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function og(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, l = null;
  for (const u of e) {
    const d = gt(u, t, n), f = d ? dt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, l = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !l) return null;
  const c = Us({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: c, aspect: c.height * l.height / Math.max(1e-6, c.width * l.width) };
}
function ag(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function sg(e, t) {
  const n = (o) => {
    const a = ze(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function ig({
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
  const l = t.find((E) => E.itemId === e) ?? null, c = K(() => l ? sg(t, l) : [], [t, l]), u = l ? c.indexOf(l) : -1, [d, f] = x(at.indexOf(1)), m = at[d], g = _(null), [p, y] = x(0);
  Ce(() => {
    const E = g.current;
    if (!E) return;
    const T = () => y(E.clientWidth);
    T();
    const R = typeof ResizeObserver == "function" ? new ResizeObserver(T) : null;
    return R == null || R.observe(E), () => R == null ? void 0 : R.disconnect();
  }, []);
  const S = A((E) => {
    const T = c[u + E];
    T && s(T.itemId);
  }, [c, u, s]);
  O(() => {
    const E = (T) => {
      if (T.key === "Escape")
        T.preventDefault(), i();
      else if (T.key === "ArrowLeft")
        T.preventDefault(), S(-1);
      else if (T.key === "ArrowRight")
        T.preventDefault(), S(1);
      else if (T.key === "+" || T.key === "=")
        T.preventDefault(), f((R) => Math.min(at.length - 1, R + 1));
      else if (T.key === "-" || T.key === "_")
        T.preventDefault(), f((R) => Math.max(0, R - 1));
      else if (T.key === "0")
        T.preventDefault(), f(at.indexOf(1));
      else
        return;
      T.stopPropagation();
    };
    return window.addEventListener("keydown", E, !0), () => window.removeEventListener("keydown", E, !0);
  }, [i, S]), O(() => {
    const E = g.current;
    if (!E) return;
    const T = (R) => {
      !R.ctrlKey && !R.metaKey || (R.preventDefault(), f((C) => Math.max(0, Math.min(at.length - 1, C + (R.deltaY < 0 ? 1 : -1)))));
    };
    return E.addEventListener("wheel", T, { passive: !1 }), () => E.removeEventListener("wheel", T);
  }, []);
  const w = _(null);
  if (!l) return null;
  const b = ze(l), v = o.map((E) => ({
    pane: E,
    pdf: (E === "translated" && a ? r.source : r[E]) ?? null,
    where: rg(l, n, E)
  })).filter((E) => !!(E.pdf && E.where)), k = 16, I = typeof window > "u" ? 800 : window.innerHeight, M = Math.min(880, I * 0.9) - 56 - 32 - (v.length > 1 ? 26 : 0), P = v.length ? ag(Math.max(120, (p - k * (v.length - 1) - 32) / v.length), M, v.map((E) => E.where.aspect)) : 0, $ = ((D = v[0]) == null ? void 0 : D.where.page) ?? l.source.page;
  return /* @__PURE__ */ N("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${ma[b] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ N("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ N("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ N("span", { className: "reader-zoom-title", children: [
          ma[b] ?? "这一块",
          " · 第 ",
          $,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${c.length}` : "" }),
        /* @__PURE__ */ N("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h(ht, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => S(-1), children: /* @__PURE__ */ h(Ka, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(ht, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= c.length - 1, onClick: () => S(1), children: /* @__PURE__ */ h(es, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(ht, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((E) => Math.max(0, E - 1)), children: /* @__PURE__ */ h(ts, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ N(Y, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(at.indexOf(1)), children: [
            Math.round(m * 100),
            "%"
          ] }),
          /* @__PURE__ */ h(ht, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === at.length - 1, onClick: () => f((E) => Math.min(at.length - 1, E + 1)), children: /* @__PURE__ */ h(ns, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(ht, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(ft, { size: 16, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ h(
        "div",
        {
          ref: g,
          className: "reader-zoom-body",
          onPointerDown: (E) => {
            const T = g.current;
            !T || E.button !== 0 || (w.current = { x: E.clientX, y: E.clientY, left: T.scrollLeft, top: T.scrollTop }, T.setPointerCapture(E.pointerId));
          },
          onPointerMove: (E) => {
            const T = g.current, R = w.current;
            !T || !R || (T.scrollLeft = R.left - (E.clientX - R.x), T.scrollTop = R.top - (E.clientY - R.y));
          },
          onPointerUp: () => {
            w.current = null;
          },
          children: v.length && p ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: k }, children: v.map(({ pane: E, pdf: T, where: R }) => /* @__PURE__ */ N("figure", { className: "reader-zoom-column", children: [
            v.length > 1 ? /* @__PURE__ */ h("figcaption", { children: E === "source" ? "原文" : "译文" }) : null,
            E === "translated" && a ? /* @__PURE__ */ h(li, { layout: a, pdf: T, where: R, cssWidth: P * m }) : /* @__PURE__ */ h(
              Dn,
              {
                className: "reader-zoom-canvas",
                pdf: T,
                page: R.page,
                region: R.fraction,
                cssWidth: P * m,
                label: `${E === "source" ? "原文" : "译文"}第 ${R.page} 页`
              }
            )
          ] }, E)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: p ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function li({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ N("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(Dn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ h(
          Fr,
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
const lg = 380, cg = 320, Tt = 8;
function ug(e, t, n) {
  const r = Math.max(Tt, Math.min(e.left, n.width - t.width - Tt)), o = e.bottom + Tt, a = o + t.height <= n.height - Tt ? o : Math.max(Tt, e.top - Tt - t.height);
  return { left: r, top: a };
}
function dg({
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
    const g = m === "translated" && !r.translated ? o : null, p = g ? r.source : r[m], y = p ? og(a, n, m) : null;
    if (p && y) {
      i = { pdf: p, where: y, layout: g };
      break;
    }
  }
  if (!i) return null;
  const l = Math.round(Math.min(lg, cg / Math.max(0.05, i.where.aspect))), c = Math.round(l * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = ug(e.anchor, { width: Math.max(l, 160) + 16, height: c + 16 }, u);
  return /* @__PURE__ */ N("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ N("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: fa(e.target) }),
      /* @__PURE__ */ N("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(li, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: l }) : /* @__PURE__ */ h(Dn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: l, label: fa(e.target) })
  ] });
}
const fg = 250;
function mg(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function hg(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function pg(e) {
  var n;
  const t = e;
  return !!((n = t == null ? void 0 : t.closest) != null && n.call(t, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function gg({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, a] = x(null), [s, i] = x({ back: [], forward: [] }), l = _(s);
  l.current = s;
  const c = _(null), u = _({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = A(() => {
    const { shellEl: m, primaryPane: g } = u.current;
    return Gt(m, g);
  }, []);
  O(() => {
    if (!e) return;
    const m = (b) => {
      var v, k;
      return (k = (v = b.target) == null ? void 0 : v.closest) == null ? void 0 : k.call(v, `.${ii}`);
    }, g = () => {
      c.current != null && window.clearTimeout(c.current), c.current = null;
    }, p = (b) => {
      var M;
      const v = m(b);
      if (!v) return;
      const k = u.current.index.get(v.getAttribute(hr) || "");
      if (!k) return;
      const I = ((M = v.closest("[data-reader-pane]")) == null ? void 0 : M.getAttribute("data-reader-pane")) || u.current.primaryPane;
      g(), c.current = window.setTimeout(() => {
        const P = v.getBoundingClientRect();
        a({ target: k, pane: I, anchor: { left: P.left, top: P.top, right: P.right, bottom: P.bottom } });
      }, fg);
    }, y = (b) => {
      const v = m(b);
      !v || v.contains(b.relatedTarget) || (g(), a(null));
    }, S = (b) => {
      var P, $;
      const v = m(b);
      if (!v || b.button !== 0 || b.metaKey || b.ctrlKey || b.shiftKey || `${((P = window.getSelection) == null ? void 0 : P.call(window)) || ""}`.trim()) return;
      const k = u.current.index.get(v.getAttribute(hr) || "");
      if (!k) return;
      b.preventDefault(), b.stopPropagation(), g(), a(null);
      const I = (($ = v.closest("[data-reader-pane]")) == null ? void 0 : $.getAttribute("data-reader-pane")) || u.current.primaryPane, M = d();
      M && i((D) => mg(D, M)), u.current.follow(k, I);
    }, w = () => {
      g(), a(null);
    };
    return e.addEventListener("pointerover", p), e.addEventListener("pointerout", y), e.addEventListener("click", S, !0), e.addEventListener("scroll", w, { passive: !0 }), () => {
      g(), e.removeEventListener("pointerover", p), e.removeEventListener("pointerout", y), e.removeEventListener("click", S, !0), e.removeEventListener("scroll", w);
    };
  }, [e, d]);
  const f = A((m) => {
    const g = d();
    if (!g) return !1;
    const p = hg(l.current, g, m);
    if (!p) return !1;
    const { shellEl: y, primaryPane: S } = u.current;
    return Lt(y, p.to, "auto", S) ? (i(p.history), !0) : !1;
  }, [d]);
  return O(() => {
    const m = (g) => {
      if (!g.altKey || g.metaKey || g.ctrlKey || g.shiftKey || g.defaultPrevented || g.key !== "ArrowLeft" && g.key !== "ArrowRight" || pg(g.target)) return;
      f(g.key === "ArrowLeft" ? "back" : "forward") && g.preventDefault();
    };
    return window.addEventListener("keydown", m), () => window.removeEventListener("keydown", m);
  }, [f]), {
    preview: o,
    closePreview: A(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: A(() => f("back"), [f])
  };
}
const yg = [
  { keys: "Alt+←", desc: "点了引用跳过去以后，回到原处" },
  { keys: "Alt+→", desc: "再跳回去" }
];
function bg() {
  const e = Dt(), t = K(() => Zp(e.regions), [e.regions]), { jumpToBlock: n } = e, r = A((s, i) => n(s.itemId, i), [n]), o = gg({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = K(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => tg(s, t) : void 0,
    shortcuts: yg
  }), [t]);
  return un(a), /* @__PURE__ */ N(ve, { children: [
    o.preview ? /* @__PURE__ */ h(dg, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ N(Y, { className: "reader-xref-back", title: "回到跳之前读到的地方（Alt+←）", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ h(Il, { size: 14, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const vg = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: bg }, jr = [Hp, Kp, vp, vg, up, Pp];
function Ur(e = jr) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function wg(e) {
  const t = Ue(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(ve, { children: (e.tabs ?? Ur()).map(({ id: s, label: i, Icon: l, needsJob: c }) => {
    const u = n === s, d = c && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ h(
      "button",
      {
        type: "button",
        className: "reader-panel-toggle",
        "aria-label": f,
        "aria-pressed": u,
        title: d ? `${i} 需打开任务阅读` : i,
        disabled: d,
        onClick: () => u ? a() : o(s),
        children: /* @__PURE__ */ h(l, { className: "reader-close-home-icon", ...Me, "aria-hidden": !0 })
      },
      s
    );
  }) });
}
function Sg(e) {
  const t = Ue(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = Ur().map(({ id: l, label: c, short: u, Icon: d, needsJob: f }) => ({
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
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: l, label: c, Icon: u, disabled: d, selected: f, badge: m, onClick: g }) => /* @__PURE__ */ N(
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
          /* @__PURE__ */ h(u, { size: 15, strokeWidth: 2.15, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { className: "reader-assistant-dock-tab-label", children: c }),
          m ? /* @__PURE__ */ h("span", { className: "reader-assistant-dock-badge", children: m }) : null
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
        onClick: s,
        children: /* @__PURE__ */ h(ft, { size: 16, strokeWidth: 2.25, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function kg(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function Tg(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function Eg(e) {
  return e / 100 * window.innerHeight;
}
function Ig(e) {
  return e / 100 * window.innerWidth;
}
function Pg(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function Jt({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, a] = Pg(n);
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
      r = Tg(t, o);
      break;
    }
    case "em": {
      r = kg(t, o);
      break;
    }
    case "vh": {
      r = Eg(o);
      break;
    }
    case "vw": {
      r = Ig(o);
      break;
    }
  }
  return r;
}
function Le(e) {
  return parseFloat(e.toFixed(3));
}
function Ct({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function gr(e) {
  const { panels: t } = e, n = Ct({ group: e });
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
      const u = Jt({
        groupSize: n,
        panelElement: o,
        styleProp: a.collapsedSize
      });
      s = Le(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = Jt({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = Le(u / n * 100);
    }
    let l = 0;
    if (a.minSize !== void 0) {
      const u = Jt({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      l = Le(u / n * 100);
    }
    let c = 100;
    if (a.maxSize !== void 0) {
      const u = Jt({
        groupSize: n,
        panelElement: o,
        styleProp: a.maxSize
      });
      c = Le(u / n * 100);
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
function ge(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function yr(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? Rg : Mg
  );
}
function Rg(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function Mg(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function ci(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function ui(e, t) {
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
function xg({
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
    const { x: i, y: l } = ui(r, s), c = e === "horizontal" ? i : l;
    c < a && (a = c, o = s);
  }
  return ge(o, "No rect found"), o;
}
let vn;
function Ng() {
  return vn === void 0 && (typeof matchMedia == "function" ? vn = !!matchMedia("(pointer:coarse)").matches : vn = !1), vn;
}
function di(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = yr(
    n,
    Array.from(t.children).filter(ci).map((g) => ({ element: g }))
  ).map(({ element: g }) => g), s = [];
  let i = !1, l = !1, c = -1, u = -1, d = 0, f, m = [];
  {
    let g = -1;
    for (const p of a)
      p.hasAttribute("data-panel") && (g++, p.hasAttribute("data-disabled") || (d++, c === -1 && (c = g), u = g));
  }
  if (d > 1) {
    let g = -1;
    for (const p of a)
      if (p.hasAttribute("data-panel")) {
        g++;
        const y = r.find(
          (S) => S.element === p
        );
        if (y) {
          if (f) {
            const S = f.element.getBoundingClientRect(), w = p.getBoundingClientRect();
            let b;
            if (l) {
              const v = n === "horizontal" ? new DOMRect(
                S.right,
                S.top,
                0,
                S.height
              ) : new DOMRect(
                S.left,
                S.bottom,
                S.width,
                0
              ), k = n === "horizontal" ? new DOMRect(w.left, w.top, 0, w.height) : new DOMRect(w.left, w.top, w.width, 0);
              switch (m.length) {
                case 0: {
                  b = [
                    v,
                    k
                  ];
                  break;
                }
                case 1: {
                  const I = m[0], M = xg({
                    orientation: n,
                    rects: [S, w],
                    targetRect: I.element.getBoundingClientRect()
                  });
                  b = [
                    I,
                    M === S ? k : v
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
                  S.right,
                  w.top,
                  w.left - S.right,
                  w.height
                ) : new DOMRect(
                  w.left,
                  S.bottom,
                  w.width,
                  w.top - S.bottom
                )
              ];
            for (const v of b) {
              let k = "width" in v ? v : v.element.getBoundingClientRect();
              const I = Ng() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (k.width < I) {
                const P = I - k.width;
                k = new DOMRect(
                  k.x - P / 2,
                  k.y,
                  k.width + P,
                  k.height
                );
              }
              if (k.height < I) {
                const P = I - k.height;
                k = new DOMRect(
                  k.x,
                  k.y - P / 2,
                  k.width,
                  k.height + P
                );
              }
              const M = g <= c || g > u;
              !i && !M && s.push({
                group: e,
                groupSize: Ct({ group: e }),
                panels: [f, y],
                separator: "width" in v ? void 0 : v,
                rect: k
              }), i = !1;
            }
          }
          l = !1, f = y, m = [];
        }
      } else if (p.hasAttribute("data-separator")) {
        p.ariaDisabled !== null && (i = !0);
        const y = o.find(
          (S) => S.element === p
        );
        y ? m.push(y) : (f = void 0, m = []);
      } else
        l = !0;
  }
  return s;
}
var it;
class fi {
  constructor() {
    fo(this, it, {});
  }
  addListener(t, n) {
    const r = Ot(this, it)[t];
    return r === void 0 ? Ot(this, it)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = Ot(this, it)[t];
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
    mo(this, it, {});
  }
  removeListener(t, n) {
    const r = Ot(this, it)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
it = new WeakMap();
let xt = {
  cursorFlags: 0,
  state: "inactive"
};
const Wr = new fi();
function bt() {
  return xt;
}
function Ag(e) {
  return Wr.addListener("change", e);
}
function _g(e) {
  const t = xt, n = { ...xt };
  n.cursorFlags = e, xt = n, Wr.emit("change", {
    prev: t,
    next: n
  });
}
function Nt(e) {
  const t = xt;
  xt = e, Wr.emit("change", {
    prev: t,
    next: e
  });
}
const Lg = (e) => e, Yn = () => {
}, mi = 1, hi = 2, pi = 4, gi = 8, ha = 3, pa = 12;
let wn;
function ga() {
  return wn === void 0 && (wn = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (wn = !0)), wn;
}
function Cg({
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
        if (e && ga()) {
          const a = (e & mi) !== 0, s = (e & hi) !== 0, i = (e & pi) !== 0, l = (e & gi) !== 0;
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
    return ga() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const ya = /* @__PURE__ */ new WeakMap();
function Kr(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = ya.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = bt();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = Cg({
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
  ya.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let qe = /* @__PURE__ */ new Map();
const yi = new fi();
function $g(e) {
  qe = new Map(qe), qe.delete(e);
}
function ba(e, t) {
  for (const [n] of qe)
    if (n.id === e)
      return n;
}
function ct(e, t) {
  for (const [n, r] of qe)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function St() {
  return qe;
}
function Vr(e, t) {
  return yi.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function rt(e, t, n) {
  const r = qe.get(e);
  qe = new Map(qe), qe.set(e, t), yi.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function bi(e) {
  const t = bt();
  let n = !1;
  switch (t.state) {
    case "active":
      Nt({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (Kr(e), n = !0, t.hitRegions.forEach((r) => {
        const o = ct(r.group.id, !0);
        rt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function va(e) {
  e.defaultPrevented || bi(e.currentTarget);
}
function Dg(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = ui(n, a.rect);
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
function Og(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function zg(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: ka(e),
    b: ka(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  ge(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Sa(wa(n.a)),
    b: Sa(wa(n.b))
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
const Fg = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function Bg(e) {
  const t = getComputedStyle(vi(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function Hg(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || Bg(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || Fg.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function wa(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (ge(n, "Missing node"), Hg(n)) return n;
  }
  return null;
}
function Sa(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function ka(e) {
  const t = [];
  for (; e; )
    t.push(e), e = vi(e);
  return t;
}
function vi(e) {
  const { parentNode: t } = e;
  return Og(t) ? t.host : t;
}
function jg(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function Ug({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!ci(n) || n.contains(e) || e.contains(n))
    return !0;
  if (zg(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (jg(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function qr(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const a = di(o), s = Dg(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && Ug({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function Wg(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function Ae(e, t, n = 0) {
  return Math.abs(Le(e) - Le(t)) <= n;
}
function Ve(e, t) {
  return Ae(e, t) ? 0 : e > t ? 1 : -1;
}
function Rt({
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
  if (Ve(r, l) < 0)
    if (a) {
      const c = (o + l) / 2;
      Ve(r, c) < 0 ? r = o : r = l;
    } else
      r = l;
  return r = Math.min(i, r), r = Le(r), r;
}
function nn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: a
}) {
  if (Ae(e, 0))
    return t;
  const s = a === "imperative-api", i = Object.values(t), l = Object.values(o), c = [...i], [u, d] = r;
  ge(u != null, "Invalid first pivot index"), ge(d != null, "Invalid second pivot index");
  let f = 0;
  switch (a) {
    case "keyboard": {
      {
        const p = e < 0 ? d : u, y = n[p];
        ge(
          y,
          `Panel constraints not found for index ${p}`
        );
        const {
          collapsedSize: S = 0,
          collapsible: w,
          minSize: b = 0
        } = y;
        if (w) {
          const v = i[p];
          if (ge(
            v != null,
            `Previous layout not found for panel index ${p}`
          ), Ae(v, S)) {
            const k = b - v;
            Ve(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      {
        const p = e < 0 ? u : d, y = n[p];
        ge(
          y,
          `No panel constraints found for index ${p}`
        );
        const {
          collapsedSize: S = 0,
          collapsible: w,
          minSize: b = 0
        } = y;
        if (w) {
          const v = i[p];
          if (ge(
            v != null,
            `Previous layout not found for panel index ${p}`
          ), Ae(v, b)) {
            const k = v - S;
            Ve(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      break;
    }
    default: {
      const p = e < 0 ? d : u, y = n[p];
      ge(
        y,
        `Panel constraints not found for index ${p}`
      );
      const S = i[p], { collapsible: w, collapsedSize: b, minSize: v } = y;
      if (w && Ve(S, v) < 0)
        if (e > 0) {
          const k = v - b, I = k / 2, M = S + e;
          Ve(M, v) < 0 && (e = Ve(e, I) <= 0 ? 0 : k);
        } else {
          const k = v - b, I = 100 - k / 2, M = S - e;
          Ve(M, v) < 0 && (e = Ve(100 + e, I) > 0 ? 0 : -k);
        }
      break;
    }
  }
  {
    const p = e < 0 ? 1 : -1;
    let y = e < 0 ? d : u, S = 0;
    for (; ; ) {
      const b = i[y];
      ge(
        b != null,
        `Previous layout not found for panel index ${y}`
      );
      const v = Rt({
        overrideDisabledPanels: s,
        panelConstraints: n[y],
        prevSize: b,
        size: 100
      }) - b;
      if (S += v, y += p, y < 0 || y >= n.length)
        break;
    }
    const w = Math.min(Math.abs(e), Math.abs(S));
    e = e < 0 ? 0 - w : w;
  }
  {
    let p = e < 0 ? u : d;
    for (; p >= 0 && p < n.length; ) {
      const y = Math.abs(e) - Math.abs(f), S = i[p];
      ge(
        S != null,
        `Previous layout not found for panel index ${p}`
      );
      const w = S - y, b = Rt({
        overrideDisabledPanels: s,
        panelConstraints: n[p],
        prevSize: S,
        size: w
      });
      if (!Ae(S, b) && (f += S - b, c[p] = b, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? p-- : p++;
    }
  }
  if (Wg(l, c))
    return o;
  {
    const p = e < 0 ? d : u, y = i[p];
    ge(
      y != null,
      `Previous layout not found for panel index ${p}`
    );
    const S = y + f, w = Rt({
      overrideDisabledPanels: s,
      panelConstraints: n[p],
      prevSize: y,
      size: S
    });
    if (c[p] = w, !Ae(w, S)) {
      let b = S - w, v = e < 0 ? d : u;
      for (; v >= 0 && v < n.length; ) {
        const k = c[v];
        ge(
          k != null,
          `Previous layout not found for panel index ${v}`
        );
        const I = k + b, M = Rt({
          overrideDisabledPanels: s,
          panelConstraints: n[v],
          prevSize: k,
          size: I
        });
        if (Ae(k, M) || (b -= M - k, c[v] = M), Ae(b, 0))
          break;
        e > 0 ? v-- : v++;
      }
    }
  }
  const m = Object.values(c).reduce(
    (p, y) => y + p,
    0
  );
  if (!Ae(m, 100, 0.1))
    return o;
  const g = Object.keys(o);
  return c.reduce((p, y, S) => (p[g[S]] = y, p), {});
}
function vt(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || Ve(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function wt({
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
  if (!Ae(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      ge(l != null, `No layout data found for index ${i}`);
      const c = 100 / o * l;
      r[i] = c;
    }
  let a = 0;
  for (let i = 0; i < t.length; i++) {
    const l = n[i];
    ge(l != null, `No layout data found for index ${i}`);
    const c = r[i];
    ge(c != null, `No layout data found for index ${i}`);
    const u = Rt({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: l,
      size: c
    });
    c != u && (a += c - u, r[i] = u);
  }
  if (!Ae(a, 0))
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      ge(l != null, `No layout data found for index ${i}`);
      const c = l + a, u = Rt({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: l,
        size: c
      });
      if (l !== u && (a -= u - l, r[i] = u, Ae(a, 0)))
        break;
    }
  const s = Object.keys(e);
  return r.reduce((i, l, c) => (i[s[c]] = l, i), {});
}
function wi({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const l = St();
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
    const f = a(), m = c.findIndex((y) => y.id === t), g = m === 0, p = m === c.length - 1;
    if (p && l < f && (g || c.slice(0, m).every((y, S) => {
      const w = d[S];
      return (w == null ? void 0 : w.collapsible) && Ae(w.collapsedSize, u[w.panelId]);
    }))) {
      const y = c.slice(0, m).reduce((S, w) => S + u[w.id], 0);
      return {
        ...u,
        [t]: Le(100 - y)
      };
    }
    return nn({
      delta: p ? f - l : l - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: p ? [m - 1, m] : [m, m + 1],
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
      separatorToPanels: p
    } = n(), y = s({
      nextSize: l,
      panels: f.panels,
      prevLayout: g,
      derivedPanelConstraints: d
    }), S = wt({
      layout: y,
      panelConstraints: d
    });
    vt(g, S) || rt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: m,
      layout: S,
      separatorToPanels: p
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
      return l && Ae(c, u);
    },
    resize: (l) => {
      const { group: c } = n(), { element: u } = o(), d = Ct({ group: c }), f = Jt({
        groupSize: d,
        panelElement: u,
        styleProp: l
      }), m = Le(f / d * 100);
      i(m);
    }
  };
}
function Ta(e) {
  if (e.defaultPrevented)
    return;
  const t = St();
  qr(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = wi({
          groupId: n.group.id,
          panelId: r.id
        });
        a && o !== void 0 && (a.resize(o), e.preventDefault());
      }
    }
  });
}
function Sn(e) {
  const t = St();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function Si({
  groupId: e
}) {
  const t = () => {
    const n = St();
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
      } = t(), c = wt({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (vt(i, c) || rt(a, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: s,
        layout: c,
        separatorToPanels: l
      }), c);
    }
  };
}
function mt(e, t) {
  const n = Sn(e), r = ct(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  ge(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  ge(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = Si({ groupId: n.id }).getLayout(), l = nn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: s,
    prevLayout: i,
    trigger: "keyboard"
  }), c = wt({
    layout: l,
    panelConstraints: r.derivedPanelConstraints
  });
  vt(i, c) || rt(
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
function Ea(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = Sn(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && mt(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && mt(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && mt(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && mt(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), mt(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = Sn(t), o = ct(r.id, !0), { derivedPanelConstraints: a, layout: s, separatorToPanels: i } = o, l = r.separators.find(
          (f) => f.element === t
        );
        ge(l, "Matching separator not found");
        const c = i.get(l);
        ge(c, "Matching panels not found");
        const u = c[0], d = a.find(
          (f) => f.panelId === u.id
        );
        if (ge(d, "Panel metadata not found"), d.collapsible) {
          const f = s[u.id], m = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          mt(t, m - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = Sn(t).separators.map(
          (s) => s.element
        ), o = Array.from(r).findIndex(
          (s) => s === e.currentTarget
        );
        ge(o !== null, "Index not found");
        const a = e.shiftKey ? o > 0 ? o - 1 : r.length - 1 : o + 1 < r.length ? o + 1 : 0;
        r[a].focus({
          preventScroll: !0
        });
        break;
      }
      case "Home": {
        e.preventDefault(), mt(t, -100);
        break;
      }
    }
}
function Ia(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = St(), n = qr(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((a) => {
    a.separator && (o || (o = !0, a.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const s = t.get(a.group);
    s && r.set(a.group, s.layout);
  }), Nt({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function ki({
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
    let p = 0;
    a ? f === "horizontal" ? p = (t.clientX - a.x) / d * 100 : p = (t.clientY - a.y) / d * 100 : f === "horizontal" ? p = t.clientX < 0 ? -100 : 100 : p = t.clientY < 0 ? -100 : 100;
    const y = r.get(u), S = o.get(u);
    if (!y || !S)
      return;
    const {
      defaultLayoutDeferred: w,
      derivedPanelConstraints: b,
      groupSize: v,
      layout: k,
      separatorToPanels: I
    } = S;
    if (b && k && I) {
      const M = nn({
        delta: p,
        initialLayout: y,
        panelConstraints: b,
        pivotIndices: c.panels.map((P) => m.indexOf(P)),
        prevLayout: k,
        trigger: "mouse-or-touch"
      });
      if (vt(M, k)) {
        if (p !== 0 && !g)
          switch (f) {
            case "horizontal": {
              i |= p < 0 ? mi : hi;
              break;
            }
            case "vertical": {
              i |= p < 0 ? pi : gi;
              break;
            }
          }
      } else
        rt(c.group, {
          defaultLayoutDeferred: w,
          derivedPanelConstraints: b,
          groupSize: v,
          layout: M,
          separatorToPanels: I
        });
    }
  });
  let l = 0;
  t.movementX === 0 ? l |= s & ha : l |= i & ha, t.movementY === 0 ? l |= s & pa : l |= i & pa, _g(l), Kr(e);
}
function Pa(e) {
  const t = St(), n = bt();
  switch (n.state) {
    case "active":
      ki({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Ra(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = bt(), n = St();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        Nt({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((a) => {
          const s = ct(a.group.id, !0);
          rt(a.group, s, {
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
      ki({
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
      const a = qr(e, n);
      a.length === 0 ? t.state !== "inactive" && Nt({
        cursorFlags: 0,
        state: "inactive"
      }) : Nt({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), Kr(e.currentTarget);
      break;
    }
  }
}
function Ma(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (bt().state) {
      case "hover":
        Nt({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function xa(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || bi(e.currentTarget) && e.preventDefault();
}
function Na(e) {
  let t = 0, n = 0;
  const r = {};
  for (const a of e)
    if (a.defaultSize !== void 0) {
      t++;
      const s = Le(a.defaultSize);
      n += s, r[a.panelId] = s;
    } else
      r[a.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const a = Le((100 - n) / o);
    for (const s of e)
      s.defaultSize === void 0 && (r[s.panelId] = a);
  }
  return r;
}
function Kg(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((l) => l.element === t);
  if (!r || !r.onResize)
    return;
  const o = Ct({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: Le(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function Vg(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function qg({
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
        const m = f / 100 * n, g = Le(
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
      u[d] = Le(
        f / a * c
      );
    }
  else {
    const d = Le(
      c / l.length
    );
    for (const f of l)
      u[f] = d;
  }
  return u;
}
function Jg(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Et = /* @__PURE__ */ new Map();
function Gg(e) {
  let t = !0;
  ge(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((g) => {
    for (const p of g) {
      const { borderBoxSize: y, target: S } = p;
      if (S === e.element) {
        if (t) {
          const w = Ct({ group: e });
          if (w === 0)
            return;
          const b = ct(e.id);
          if (!b)
            return;
          const v = gr(e), k = b.defaultLayoutDeferred ? Na(v) : b.layout, I = qg({
            group: e,
            nextGroupSize: w,
            prevGroupSize: b.groupSize,
            prevLayout: k
          }), M = wt({
            layout: I,
            panelConstraints: v
          });
          if (!b.defaultLayoutDeferred && vt(b.layout, M) && Vg(
            b.derivedPanelConstraints,
            v
          ) && b.groupSize === w)
            return;
          rt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: v,
            groupSize: w,
            layout: M,
            separatorToPanels: b.separatorToPanels
          });
        }
      } else
        Kg(e, S, y);
    }
  });
  a.observe(e.element), e.panels.forEach((g) => {
    ge(
      !r.has(g.id),
      `Panel ids must be unique; id "${g.id}" was used more than once`
    ), r.add(g.id), g.onResize && a.observe(g.element);
  });
  const s = Ct({ group: e }), i = gr(e), l = e.panels.map(({ id: g }) => g).join(",");
  let c = e.mutableState.defaultLayout;
  c && (Jg(e.panels, c) || (c = void 0));
  const u = e.mutableState.layouts[l] ?? c ?? Na(i), d = wt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Et.set(
    f,
    (Et.get(f) ?? 0) + 1
  );
  const m = /* @__PURE__ */ new Map();
  return di(e).forEach((g) => {
    g.separator && m.set(g.separator, g.panels);
  }), rt(e, {
    defaultLayoutDeferred: s === 0,
    derivedPanelConstraints: i,
    groupSize: s,
    layout: d,
    separatorToPanels: m
  }), e.separators.forEach((g) => {
    ge(
      !o.has(g.id),
      `Separator ids must be unique; id "${g.id}" was used more than once`
    ), o.add(g.id), g.element.addEventListener("keydown", Ea);
  }), Et.get(f) === 1 && (f.addEventListener("contextmenu", va, !0), f.addEventListener("dblclick", Ta, !0), f.addEventListener("pointerdown", Ia, !0), f.addEventListener("pointerleave", Pa), f.addEventListener("pointermove", Ra), f.addEventListener("pointerout", Ma), f.addEventListener("pointerup", xa, !0)), function() {
    t = !1, Et.set(
      f,
      Math.max(0, (Et.get(f) ?? 0) - 1)
    ), $g(e), e.separators.forEach((g) => {
      g.element.removeEventListener("keydown", Ea);
    }), Et.get(f) || (f.removeEventListener(
      "contextmenu",
      va,
      !0
    ), f.removeEventListener(
      "dblclick",
      Ta,
      !0
    ), f.removeEventListener(
      "pointerdown",
      Ia,
      !0
    ), f.removeEventListener("pointerleave", Pa), f.removeEventListener("pointermove", Ra), f.removeEventListener("pointerout", Ma), f.removeEventListener("pointerup", xa, !0)), a.disconnect();
  };
}
function Xg() {
  const [e, t] = x({}), n = A(() => t({}), []);
  return [e, n];
}
function Jr(e) {
  const t = Ua();
  return `${e ?? t}`;
}
const kt = typeof window < "u" ? Ce : O;
function Yt(e) {
  const t = _(e);
  return kt(() => {
    t.current = e;
  }, [e]), A(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function Gr(...e) {
  return Yt((t) => {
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
function Xr(e) {
  const t = _({ ...e });
  return kt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const Ti = sn(null);
function Yg(e, t) {
  const n = _({
    getLayout: () => ({}),
    setLayout: Lg
  });
  Er(t, () => n.current, []), kt(() => {
    Object.assign(
      n.current,
      Si({ groupId: e })
    );
  });
}
function Ei({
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
  const g = _({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), p = Yt((E) => {
    vt(g.current.onLayoutChange, E) || (g.current.onLayoutChange = E, l == null || l(E));
  }), y = Yt(
    (E, T) => {
      vt(g.current.onLayoutChanged, E) || (g.current.onLayoutChanged = E, c == null || c(E, { isUserInteraction: T }));
    }
  ), S = Jr(i), w = _(null), [b, v] = Xg(), k = _({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), I = Gr(w, a);
  Yg(S, s);
  const M = Yt(
    (E, T) => {
      const R = bt(), C = ba(E), B = ct(E);
      if (B) {
        let V = !1;
        switch (R.state) {
          case "active": {
            V = R.hitRegions.some(
              (W) => W.group === C
            );
            break;
          }
        }
        return {
          flexGrow: B.layout[T] ?? 1,
          pointerEvents: V ? "none" : void 0
        };
      }
      if (n != null && n[T])
        return {
          flexGrow: n == null ? void 0 : n[T]
        };
    }
  ), P = Xr({
    defaultLayout: n,
    disableCursor: r
  }), $ = K(
    () => ({
      get disableCursor() {
        return !!P.disableCursor;
      },
      getPanelStyles: M,
      id: S,
      orientation: u,
      registerPanel: (E) => {
        const T = k.current;
        return T.panels = yr(u, [
          ...T.panels,
          E
        ]), v(), () => {
          T.panels = T.panels.filter(
            (R) => R !== E
          ), v();
        };
      },
      registerSeparator: (E) => {
        const T = k.current;
        return T.separators = yr(u, [
          ...T.separators,
          E
        ]), v(), () => {
          T.separators = T.separators.filter(
            (R) => R !== E
          ), v();
        };
      },
      updatePanelProps: (E, { disabled: T }) => {
        const R = k.current.panels.find(
          (V) => V.id === E
        );
        R && (R.panelConstraints.disabled = T);
        const C = ba(S), B = ct(S);
        C && B && rt(C, {
          ...B,
          derivedPanelConstraints: gr(C)
        });
      },
      updateSeparatorProps: (E, {
        disabled: T,
        disableDoubleClick: R
      }) => {
        const C = k.current.separators.find(
          (B) => B.id === E
        );
        C && (C.disabled = T, C.disableDoubleClick = R);
      }
    }),
    [M, S, v, u, P]
  ), D = _(null);
  return kt(() => {
    const E = w.current;
    if (E === null)
      return;
    const T = k.current;
    let R;
    if (P.defaultLayout !== void 0 && Object.keys(P.defaultLayout).length === T.panels.length) {
      R = {};
      for (const se of T.panels) {
        const de = P.defaultLayout[se.id];
        de !== void 0 && (R[se.id] = de);
      }
    }
    const C = {
      disabled: !!o,
      element: E,
      id: S,
      mutableState: {
        defaultLayout: R,
        disableCursor: !!P.disableCursor,
        expandedPanelSizes: k.current.lastExpandedPanelSizes,
        layouts: k.current.layouts
      },
      orientation: u,
      panels: T.panels,
      resizeTargetMinimumSize: T.resizeTargetMinimumSize,
      separators: T.separators
    };
    D.current = C;
    const B = Gg(C), { defaultLayoutDeferred: V, derivedPanelConstraints: W, layout: te } = ct(C.id, !0);
    !V && W.length > 0 && (p(te), y(te, !1));
    const ne = Vr(S, (se) => {
      const { defaultLayoutDeferred: de, derivedPanelConstraints: re, layout: ye } = se.next;
      if (de || re.length === 0)
        return;
      const fe = C.panels.map(({ id: pe }) => pe).join(",");
      C.mutableState.layouts[fe] = ye, re.forEach((pe) => {
        if (pe.collapsible) {
          const { layout: xe } = se.prev ?? {};
          if (xe) {
            const ce = Ae(
              pe.collapsedSize,
              ye[pe.panelId]
            ), F = Ae(
              pe.collapsedSize,
              xe[pe.panelId]
            );
            ce && !F && (C.mutableState.expandedPanelSizes[pe.panelId] = xe[pe.panelId]);
          }
        }
      });
      const ue = bt().state !== "active";
      p(ye), ue && y(ye, se.isUserInteraction);
    });
    return () => {
      D.current = null, B(), ne();
    };
  }, [
    o,
    S,
    y,
    p,
    u,
    b,
    P
  ]), O(() => {
    const E = D.current;
    E && (E.mutableState.defaultLayout = n, E.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(Ti.Provider, { value: $, children: /* @__PURE__ */ h(
    "div",
    {
      ...m,
      className: t,
      "data-group": !0,
      "data-testid": S,
      id: S,
      ref: I,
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
Ei.displayName = "Group";
function Yr() {
  const e = pt(Ti);
  return ge(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function Zg(e, t) {
  const { id: n } = Yr(), r = _({
    collapse: Yn,
    expand: Yn,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: Yn
  });
  Er(t, () => r.current, []), kt(() => {
    Object.assign(
      r.current,
      wi({ groupId: n, panelId: e })
    );
  });
}
function br({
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
  const p = !!l, y = Jr(l), S = Xr({
    disabled: a
  }), w = _(null), b = Gr(w, s), {
    getPanelStyles: v,
    id: k,
    orientation: I,
    registerPanel: M,
    updatePanelProps: P
  } = Yr(), $ = d !== null, D = Yt(
    (C, B, V) => {
      d == null || d(C, l, V);
    }
  );
  kt(() => {
    const C = w.current;
    if (C !== null) {
      const B = {
        element: C,
        id: y,
        idIsStable: p,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: $ ? D : void 0,
        panelConstraints: {
          groupResizeBehavior: i,
          collapsedSize: n,
          collapsible: r,
          defaultSize: o,
          disabled: S.disabled,
          maxSize: c,
          minSize: u
        }
      };
      return M(B);
    }
  }, [
    i,
    n,
    r,
    o,
    $,
    y,
    p,
    c,
    u,
    D,
    M,
    S
  ]), O(() => {
    P(y, { disabled: a });
  }, [a, y, P]), Zg(y, f);
  const E = () => {
    const C = v(k, y);
    if (C)
      return JSON.stringify(C);
  }, T = Cn(
    (C) => Vr(k, C),
    E,
    E
  );
  let R;
  return T ? R = JSON.parse(T) : o !== void 0 ? R = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : R = { flexGrow: 1 }, /* @__PURE__ */ h(
    "div",
    {
      ...g,
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": y,
      id: y,
      ref: b,
      style: {
        ...Qg,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...R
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
            touchAction: I === "horizontal" ? "pan-y" : "pan-x"
          },
          children: e
        }
      )
    }
  );
}
br.displayName = "Panel";
const Qg = {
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
function ey({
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
    a = wt({
      layout: nn({
        delta: c - s,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = wt({
      layout: nn({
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
function Ii({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const l = Jr(a), c = Xr({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = x({}), [f, m] = x("inactive"), [g, p] = x(!1), y = _(null), S = Gr(y, o), {
    disableCursor: w,
    id: b,
    orientation: v,
    registerSeparator: k,
    updateSeparatorProps: I
  } = Yr(), M = v === "horizontal" ? "vertical" : "horizontal";
  kt(() => {
    const D = y.current;
    if (D !== null) {
      const E = {
        disabled: c.disabled,
        disableDoubleClick: c.disableDoubleClick,
        element: D,
        id: l
      }, T = k(E), R = Ag(
        (B) => {
          m(
            B.next.state !== "inactive" && B.next.hitRegions.some(
              (V) => V.separator === E
            ) ? B.next.state : "inactive"
          );
        }
      ), C = Vr(
        b,
        (B) => {
          const { derivedPanelConstraints: V, layout: W, separatorToPanels: te } = B.next, ne = te.get(E);
          if (ne) {
            const se = ne[0], de = ne.indexOf(se);
            d(
              ey({
                layout: W,
                panelConstraints: V,
                panelId: se.id,
                panelIndex: de
              })
            );
          }
        }
      );
      return () => {
        R(), C(), T();
      };
    }
  }, [b, l, k, c]), O(() => {
    I(l, { disabled: n, disableDoubleClick: r });
  }, [n, r, l, I]);
  let P;
  n && !w && (P = "not-allowed");
  let $;
  if (n)
    $ = "disabled";
  else
    switch (f) {
      case "active": {
        $ = "active";
        break;
      }
      default:
        g ? $ = "focus" : $ = f;
    }
  return /* @__PURE__ */ h(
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
      "data-separator": $,
      "data-testid": l,
      id: l,
      onBlur: () => p(!1),
      onFocus: () => p(!0),
      ref: S,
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
Ii.displayName = "Separator";
const Zr = 30, Qr = 65, rn = 50, ty = 100 - Qr, ny = 100 - Zr;
function ry(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(Qr, Math.max(Zr, t)) : rn;
}
function eo(e) {
  return 100 - e;
}
function It(e) {
  return `${e}%`;
}
const to = "reader-document", on = "reader-assistant", Pi = "retainpdf.reader.ai-split-layout.v1", oy = {
  [to]: eo(rn),
  [on]: rn
};
function no(e) {
  const t = ry(e == null ? void 0 : e[on]);
  return {
    [to]: eo(t),
    [on]: t
  };
}
function ay() {
  try {
    const e = JSON.parse(localStorage.getItem(Pi) || "null");
    return no(e);
  } catch {
    return oy;
  }
}
function sy(e) {
  try {
    localStorage.setItem(Pi, JSON.stringify(no(e)));
  } catch {
  }
}
function Zn(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = no(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[on]}vw`
  );
}
function iy() {
  const e = _(null), [t] = x(ay);
  Ce(() => {
    const o = e.current;
    return Zn(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = A((o) => {
    Zn(e.current, o);
  }, []), r = A((o, a) => {
    Zn(e.current, o), a.isUserInteraction && sy(o);
  }, []);
  return /* @__PURE__ */ N(
    Ei,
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
          br,
          {
            id: to,
            defaultSize: It(eo(rn)),
            minSize: It(ty),
            maxSize: It(ny)
          }
        ),
        /* @__PURE__ */ h(
          Ii,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          br,
          {
            id: on,
            defaultSize: It(rn),
            minSize: It(Zr),
            maxSize: It(Qr)
          }
        )
      ]
    }
  );
}
function ly({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = x(!1);
  if (O(() => {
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
function cy({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ h(ly, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ N(ve, { children: [
    e ? /* @__PURE__ */ h("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ N("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ h(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ N("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ h("span", { className: "reader-react-error-text", children: n }),
      s ? /* @__PURE__ */ h(Y, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: s, children: "重试" }) : null
    ] }) : null
  ] });
}
function uy(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function dy() {
  const [e, t] = x(!1), n = Ua(), r = _(null), o = ei(), a = K(() => [...md, ...oh(o)], [o]);
  return O(() => {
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
  }, [e]), O(() => {
    const s = (i) => {
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || uy(i.target)) return;
      const l = i.key;
      if (l === "?" || l === "h" || l === "H" || l === "/") {
        if (l === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((c) => !c);
      }
    };
    return window.addEventListener("keydown", s), () => window.removeEventListener("keydown", s);
  }, []), /* @__PURE__ */ N("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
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
        children: /* @__PURE__ */ h(Pl, { ...Me, "aria-hidden": !0 })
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
          /* @__PURE__ */ h("div", { className: "reader-react-shortcuts-body", children: a.map((s) => /* @__PURE__ */ N("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ h("h3", { children: s.title }),
            /* @__PURE__ */ h("ul", { children: s.items.map((i) => /* @__PURE__ */ N("li", { children: [
              /* @__PURE__ */ h("kbd", { children: i.keys }),
              /* @__PURE__ */ h("span", { children: i.desc })
            ] }, `${s.title}-${i.keys}`)) })
          ] }, s.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const fy = ["source", "sideBySide", "translated"], my = { source: "", translated: "", sideBySide: "" };
function hy(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = En(e.sourceUrl), n = En(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return jl({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function py(e) {
  const [t, n] = x(() => /* @__PURE__ */ new Set()), r = K(
    () => e ? hy(e) : my,
    [e]
  ), o = K(
    () => fy.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = A(async (s) => {
    if (!e) return;
    const i = En(r[s]);
    if (!(!i || t.has(s)))
      try {
        const l = e.jobId ? Hl(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await Ul(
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
        Wl(c), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const gy = {
  source: Ja,
  sideBySide: Ga,
  translated: Xa
}, yy = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function by(e) {
  const t = Ue(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = py(n), i = _(null);
  return O(() => {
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
      /* @__PURE__ */ h(Rl, { ...Me, "aria-hidden": !0 }),
      /* @__PURE__ */ h("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((l) => {
      const c = Ji[l], u = En(r[l]), d = a.has(l), f = !!u && !d, m = f ? "" : Gi(l, r), g = gy[l];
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
            /* @__PURE__ */ h(g, { ...Me, "aria-hidden": !0 }),
            /* @__PURE__ */ N("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ N("span", { className: "reader-download-action-label", children: [
                yy[l],
                " PDF"
              ] }),
              m ? /* @__PURE__ */ h("span", { className: "reader-download-action-reason", children: m }) : null
            ] })
          ]
        },
        l
      );
    }) })
  ] });
}
const vy = "retainpdf:reader:bookmarks:v1:", wy = 200;
function ro() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Ri(e) {
  const t = `${e || ""}`.trim();
  return t ? `${vy}${t}` : "";
}
function Sy(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function Zt(e, t = ro()) {
  const n = Ri(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = Sy(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const vr = /* @__PURE__ */ new Set();
function ky(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return vr.add(n), () => {
    vr.delete(n);
  };
}
function wr(e, t, n) {
  const r = Ri(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, wy);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...vr]) a(e);
  return o;
}
function Ty(e, t, n = "", { storage: r = ro(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = Zt(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? wr(e, a.filter((i) => i.page !== s), r) : wr(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function Ey(e, t, n = ro()) {
  return wr(e, Zt(e, n).filter((r) => r.page !== t), n);
}
function Iy(e, t) {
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
function Mi(e, t) {
  const [n, r] = x(() => Zt(e));
  O(() => (r(Zt(e)), ky(e, () => r(Zt(e)))), [e]);
  const o = A((s) => {
    r(Ty(e, s, Iy(t, s)));
  }, [e, t]), a = A((s) => r(Ey(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
const Py = "retainpdf:reader:favorites:v1:", Ry = 500, oo = 2e3;
function ao() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function xi(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Py}${t}` : "";
}
function My(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, oo), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function At(e, t = ao()) {
  const n = xi(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = My(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const Sr = /* @__PURE__ */ new Set();
function xy(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Sr.add(n), () => {
    Sr.delete(n);
  };
}
function Ni(e, t, n) {
  const r = xi(e), o = t.slice(0, Ry);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Sr]) a(e);
  return o;
}
function so(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, oo);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function Ai(e, t, { storage: n = ao(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Ay } = {}) {
  const a = At(e, n), s = `${t.text || ""}`.trim().slice(0, oo), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || so(a, s, i) ? a : Ni(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function Ny(e, t, n = ao()) {
  return Ni(e, At(e, n).filter((r) => r.id !== t), n);
}
function Ay() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function _i(e) {
  const [t, n] = x(() => At(e));
  O(() => (n(At(e)), xy(e, () => n(At(e)))), [e]);
  const r = A(
    (a) => n(Ai(e, a)),
    [e]
  ), o = A((a) => n(Ny(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
function _y({ filled: e }) {
  return /* @__PURE__ */ h(Ml, { ...Me, fill: e ? "currentColor" : "none", "aria-hidden": !0 });
}
function Ly({ scope: e, currentPage: t, numPages: n, regions: r }) {
  const { bookmarks: o, toggle: a } = Mi(e, r);
  if (!e || n <= 0) return null;
  const s = Math.min(Math.max(t, 1), n), i = o.some((l) => l.page === s);
  return /* @__PURE__ */ N("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: [
    /* @__PURE__ */ h(
      "button",
      {
        type: "button",
        className: `reader-react-hud-btn reader-bookmark-mark${i ? " is-marked" : ""}`,
        "aria-pressed": i,
        "aria-label": i ? `取消第 ${s} 页的书签` : `给第 ${s} 页加书签`,
        title: i ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
        onClick: () => a(s),
        children: /* @__PURE__ */ h(_y, { filled: i })
      }
    ),
    /* @__PURE__ */ h(Cy, { scope: e })
  ] });
}
function Cy({ scope: e }) {
  var l;
  const [t, n] = x(!1), r = _(null), { favorites: o, remove: a } = _i(e), s = (l = Ue()) == null ? void 0 : l.goToPage;
  O(() => {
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
    /* @__PURE__ */ h(
      Y,
      {
        className: "reader-react-hud-btn reader-favorites-toggle",
        "aria-expanded": t,
        "aria-haspopup": "dialog",
        "aria-label": i ? `收藏（${i} 段）` : "收藏",
        title: i ? `收藏的段落（${i} 段）` : "收藏：书页上选一段字，点浮条上的「收藏」",
        onClick: () => n((c) => !c),
        children: /* @__PURE__ */ h(rs, { ...Me, fill: i ? "currentColor" : "none", "aria-hidden": !0 })
      }
    ),
    t ? /* @__PURE__ */ N("div", { className: "reader-favorites-card reader-floating-surface", role: "dialog", "aria-label": "收藏", children: [
      /* @__PURE__ */ N("strong", { children: [
        "收藏",
        i ? /* @__PURE__ */ h("span", { className: "reader-favorites-count", children: i }) : null
      ] }),
      i ? /* @__PURE__ */ h("ul", { className: "reader-favorites-list", children: o.map((c) => /* @__PURE__ */ N("li", { children: [
        /* @__PURE__ */ N(
          Y,
          {
            className: "reader-favorites-jump",
            title: `翻到第 ${c.page} 页`,
            onClick: () => {
              s == null || s(c.page, c.pane), n(!1);
            },
            children: [
              /* @__PURE__ */ h("span", { className: "reader-favorites-text", children: c.text }),
              /* @__PURE__ */ N("span", { className: "reader-favorites-page", children: [
                "p.",
                c.page,
                c.pane === "translated" ? " · 译文" : ""
              ] })
            ]
          }
        ),
        /* @__PURE__ */ h(
          Y,
          {
            className: "reader-favorites-remove",
            "aria-label": `删掉第 ${c.page} 页这段收藏`,
            title: "删掉",
            onClick: () => a(c.id),
            children: /* @__PURE__ */ h(ft, { size: 13, "aria-hidden": !0 })
          }
        )
      ] }, c.id)) }) : /* @__PURE__ */ h("p", { children: "还没有收藏。在书页上选一段字，点浮条上的「收藏」（或右键「收藏这段」），就收在这里，随时翻回来。" })
    ] }) : null
  ] });
}
function $y(e) {
  const t = Ue(), n = Br(), { mode: r = "compare", modeControls: o } = e, a = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? cn, s = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, l = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, c = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = qc(a), d = a > Ss + 1e-3, f = a < An - 1e-3, m = Pt(r, Mt()), g = m >= An ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", [p, y] = x(!1), [S, w] = x(`${i}`);
  O(() => {
    p || w(`${Math.min(Math.max(i, 1), Math.max(l, 1))}`);
  }, [i, l, p]);
  const b = () => {
    if (y(!1), !c || l <= 0)
      return;
    const v = Number(`${S}`.trim());
    c(_n(v, l));
  };
  return /* @__PURE__ */ N("footer", { className: "reader-bottombar", "data-reader-hud": "true", children: [
    /* @__PURE__ */ N("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        Ly,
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
      o ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "页码", children: p ? /* @__PURE__ */ N(
        "form",
        {
          className: "reader-react-hud-page-form",
          onSubmit: (v) => {
            v.preventDefault(), b();
          },
          children: [
            /* @__PURE__ */ h(
              "input",
              {
                className: "reader-react-hud-page-input",
                type: "text",
                inputMode: "numeric",
                pattern: "[0-9]*",
                "aria-label": "跳转到页码",
                value: S,
                autoFocus: !0,
                onChange: (v) => w(v.target.value.replace(/[^\d]/g, "")),
                onBlur: b,
                onKeyDown: (v) => {
                  v.key === "Escape" && (v.preventDefault(), y(!1), w(`${i}`));
                }
              }
            ),
            /* @__PURE__ */ N("span", { className: "reader-react-hud-page-suffix", children: [
              "/ ",
              l || "—"
            ] })
          ]
        }
      ) : /* @__PURE__ */ h(
        "button",
        {
          type: "button",
          className: "reader-react-hud-page reader-react-hud-page-btn",
          "aria-label": l > 0 ? `跳转页码，当前第 ${i} 页，共 ${l} 页` : "页码",
          title: l > 0 ? "点击输入页码跳转" : void 0,
          disabled: !c || l <= 0,
          onClick: () => {
            !c || l <= 0 || (w(`${i}`), y(!0));
          },
          children: l > 0 ? `${Math.min(i, l)} / ${l}` : "—"
        }
      ) }),
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      t != null && t.toggleDocDark ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "显示", children: /* @__PURE__ */ h(
        Y,
        {
          className: "reader-react-hud-btn reader-react-hud-doc-dark",
          "aria-pressed": t.docDark ? "true" : "false",
          "aria-label": t.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
          title: t.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
          onClick: t.toggleDocDark,
          children: /* @__PURE__ */ h(xl, { ...Me, "aria-hidden": !0 })
        }
      ) }) : null,
      /* @__PURE__ */ N("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
        /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "缩小",
            disabled: !d,
            onClick: () => s(en(a, -1)),
            children: /* @__PURE__ */ h(ts, { ...Me, "aria-hidden": !0 })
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
        /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "放大",
            disabled: !f,
            onClick: () => s(en(a, 1)),
            children: /* @__PURE__ */ h(ns, { ...Me, "aria-hidden": !0 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ N("div", { className: "reader-bottombar-end", children: [
      e.toolsSlot,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", children: /* @__PURE__ */ h(dy, {}) })
    ] })
  ] });
}
function Aa(e) {
  var t, n;
  return Ps(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function Dy(e) {
  const [t, n] = x(() => ({
    scope: e,
    panel: Aa(Je(e))
  }));
  O(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Aa(Je(e))
    });
  }, [e]), O(() => {
    t.scope === e && $n(t.scope, {
      assistantPanel: t.panel,
      // 旧的自由两栏布局已经没有写入者了，恢复时只当迁移来源读一次。
      splitLayout: null
    });
  }, [t, e]);
  const r = A((o) => {
    n((a) => ({
      scope: a.scope,
      panel: typeof o == "function" ? o(a.panel) : o
    }));
  }, []);
  return { panel: t.panel, scope: t.scope, setPanel: r };
}
const kr = "download-toast";
function Oy({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const a = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ N("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ N("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ h("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ h("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ h("div", { className: "download-toast-track", children: /* @__PURE__ */ h("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${a}%` } }) }),
    /* @__PURE__ */ h("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function zy(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: a = NaN,
    tone: s = "progress"
  } = e;
  if (!t) {
    er.dismiss(kr);
    return;
  }
  er.custom(
    () => /* @__PURE__ */ h(Oy, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: kr, duration: 1 / 0 }
  );
}
function Fy() {
  const e = A((t) => {
    t && (t.setState = zy, t.hide = () => er.dismiss(kr));
  }, []);
  return /* @__PURE__ */ N(ve, { children: [
    /* @__PURE__ */ h(sl, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const _a = { itemId: null, origin: null };
function By() {
  let e = _a;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? _a : { itemId: n, origin: r };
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
const La = ["ask"];
function Hy(e) {
  const t = (n) => {
    const r = La.indexOf(n.id);
    return r < 0 ? La.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
function Tr({
  place: e,
  active: t = null,
  extensions: n = jr
}) {
  const r = e === "side" ? Hy(n) : n, [o, a] = x(null), s = ei(), i = (f) => {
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
  })(), u = _(null);
  O(() => {
    if (!o) return;
    const f = (g) => {
      var p;
      (p = u.current) != null && p.contains(g.target) || l();
    }, m = (g) => {
      g.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", f, !0), document.addEventListener("keydown", m), () => {
      document.removeEventListener("pointerdown", f, !0), document.removeEventListener("keydown", m);
    };
  }, [o]);
  const d = r.map((f) => {
    const m = i(f.id), g = e === "side" ? Ur([f]) : [];
    return !m.length && !g.length ? null : /* @__PURE__ */ N(Ln, { children: [
      m.map((p) => {
        const y = `${f.id}:${p.key}`, S = p.Icon;
        return /* @__PURE__ */ N("span", { className: "reader-bar-tool-group", "data-has-dropdown": p.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ h(
            Y,
            {
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": p.label,
              title: p.title || p.label,
              "aria-pressed": !!p.pressed || o === `${y}:popup`,
              "aria-expanded": p.popup ? o === `${y}:popup` : void 0,
              "data-bar-tool": p.key,
              onClick: () => {
                var w;
                if (p.popup) {
                  a((b) => b === `${y}:popup` ? null : `${y}:popup`);
                  return;
                }
                (w = p.onClick) == null || w.call(p), l();
              },
              children: e === "compare" ? /* @__PURE__ */ h(Pn, { ...Lo, "aria-hidden": !0 }) : p.mark ?? /* @__PURE__ */ h(S, { ...Me, "aria-hidden": !0 })
            }
          ),
          p.dropdown ? /* @__PURE__ */ h(
            Y,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${p.label}：选项`,
              title: `${p.label}的选项`,
              "aria-expanded": o === `${y}:dropdown`,
              "data-bar-tool-caret": p.key,
              onClick: () => a((w) => w === `${y}:dropdown` ? null : `${y}:dropdown`),
              children: /* @__PURE__ */ h(Pn, { ...Lo, "aria-hidden": !0 })
            }
          ) : null
        ] }, y);
      }),
      g.length ? /* @__PURE__ */ h(wg, { active: t, tabs: g }) : null
    ] }, f.id);
  }).filter(Boolean);
  return d.length ? /* @__PURE__ */ N("div", { className: `reader-bar-tools is-${e}`, ref: u, role: "group", "aria-label": e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    d,
    c ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: c }) : null
  ] }) : null;
}
const Ca = { search: "搜索", bookmarks: "书签", issues: "待改" }, jy = [];
function Uy({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ N("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ N(Y, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ h(os, { ...Me, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ h("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function Wy({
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
  const f = ((M = Ue()) == null ? void 0 : M.regions) ?? jy, m = K(() => Hd(f, s), [f, s]), [g, p] = x(-1);
  O(() => p(-1), [s]);
  const y = _(null), S = _(null), w = _(n);
  w.current = n, O(() => {
    if (l) return;
    const P = (D) => {
      var T, R;
      const E = D.target;
      !E || (T = S.current) != null && T.contains(E) || (R = E.closest) != null && R.call(E, ".reader-finder-toggles, [data-finder-toggle]") || w.current();
    }, $ = (D) => {
      D.key === "Escape" && w.current();
    };
    return document.addEventListener("pointerdown", P, !0), document.addEventListener("keydown", $), () => {
      document.removeEventListener("pointerdown", P, !0), document.removeEventListener("keydown", $);
    };
  }, [l]);
  const b = _(null);
  O(() => {
    var P;
    e === "search" && ((P = y.current) == null || P.focus());
  }, [e, i]), O(() => {
    var P, $, D;
    e === "search" && g >= 0 && ((D = ($ = (P = b.current) == null ? void 0 : P.querySelector('[aria-current="true"]')) == null ? void 0 : $.scrollIntoView) == null || D.call($, { block: "nearest" }));
  }, [e, g]);
  const v = (P) => {
    const $ = m[P];
    $ && (p(P), r($.itemId));
  }, k = ["search", ...c ? ["bookmarks"] : [], ...u ? ["issues"] : []], I = k.includes(e) ? e : "search";
  return /* @__PURE__ */ N("aside", { ref: S, className: "reader-finder", "data-finder-tab": I, "data-pinned": l ? "true" : void 0, "aria-label": `左栏：${Ca[I]}`, children: [
    /* @__PURE__ */ N("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: k.map((P) => /* @__PURE__ */ N(Y, { className: "reader-finder-tab", role: "tab", "aria-selected": I === P, onClick: () => t(P), children: [
        Ca[P],
        P === "issues" && d ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: d }) : null
      ] }, P)) }),
      /* @__PURE__ */ h(Y, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(ft, { size: 16, strokeWidth: 2.1, "aria-hidden": !0 }) })
    ] }),
    I === "bookmarks" ? c : I === "issues" ? u : null,
    I !== "search" ? null : /* @__PURE__ */ N(ve, { children: [
      /* @__PURE__ */ N("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          Rr,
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
              P.key === "Enter" ? (P.preventDefault(), v(jd(g, m.length, P.shiftKey))) : P.key === "Escape" && (P.preventDefault(), l ? P.currentTarget.blur() : n()), P.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: m.length === 0 ? "没有找到" : `${g >= 0 ? `第 ${g + 1} / ` : ""}${m.length >= 200 ? "200+ 处，只列前 200 处" : `${m.length} 处`}${g < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: b, className: "reader-finder-list", children: m.map((P, $) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ N(Y, { className: "reader-finder-entry is-hit", "aria-current": $ === g ? "true" : void 0, onClick: () => v($), children: [
        /* @__PURE__ */ N("span", { className: "reader-finder-entry-text", children: [
          P.snippet.slice(0, P.at),
          /* @__PURE__ */ h("mark", { children: P.snippet.slice(P.at, P.at + P.length) }),
          P.snippet.slice(P.at + P.length)
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: P.page })
      ] }) }, P.itemId)) })
    ] })
  ] });
}
function Li(e, t = []) {
  for (const n of e)
    t.push(n), Li(n.children, t);
  return t;
}
const Ky = 24, Wt = 28, $a = 15;
function Ci(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function Vy(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: Li(o.children).map((a) => ({ id: a.id, title: a.title, page: a.page, depth: a.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, a = n[n.length - 1];
    r.level > 1 && a ? a.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function qy(e, t) {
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
function Jy(e, t) {
  const n = Ci(e) > Ky, r = Math.max(1, Math.ceil(e.length / Wt)), o = [];
  if (e.forEach((i, l) => {
    const c = i.id === t.chapterId;
    if (!(l % r !== 0 && !c) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : c ? "chapter" : "" }), !(n && !c)))
      for (const u of i.children)
        u.depth > 2 && !c || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= Wt) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(Wt / 2)), o.length - Wt);
  return o.slice(s, s + Wt);
}
function Gy(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
const Xy = [];
function Da({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a }) {
  var D, E;
  const s = ((D = Ue()) == null ? void 0 : D.regions) ?? Xy, i = ((E = Br()) == null ? void 0 : E.currentPage) ?? 1, l = K(() => Vy(e, zd(s)), [e, s]), c = K(() => qy(l, i), [l, i]), u = K(() => Jy(l, c), [l, c]), d = Ci(l), [f, m] = x(""), g = K(() => Gy(l, f), [l, f]), [p, y] = x(() => /* @__PURE__ */ new Set()), S = _(null), w = _(!1), b = () => {
    c.chapterId && !p.has(c.chapterId) && y((T) => new Set(T).add(c.chapterId)), w.current = !0;
  };
  if (O(() => {
    (r || o) && b();
  }, [r, o]), Ce(() => {
    var T, R, C;
    w.current && (w.current = !1, (C = (R = (T = S.current) == null ? void 0 : T.querySelector('[aria-current="location"]')) == null ? void 0 : R.scrollIntoView) == null || C.call(R, { block: "center" }));
  }), !l.length) return null;
  const v = (T) => y((R) => {
    const C = new Set(R);
    return C.has(T) ? C.delete(T) : C.add(T), C;
  }), k = (T, R) => {
    y((C) => C.has(R) ? C : new Set(C).add(R)), T.itemId ? n(T.itemId) : T.page !== null && t(T.page);
  }, I = !!f.trim(), M = (T, R) => /* @__PURE__ */ N(
    Y,
    {
      className: "reader-toc-entry",
      "data-depth": Math.min(T.depth, 3),
      "aria-current": T.id === c.nodeId ? "location" : void 0,
      disabled: !T.itemId && T.page === null,
      title: T.page === null ? "这条书签没有指到页" : `${T.title}（第 ${T.page} 页）`,
      onClick: () => k(T, R),
      children: [
        /* @__PURE__ */ h("span", { className: "reader-toc-title", children: T.title }),
        T.page !== null ? /* @__PURE__ */ N("span", { className: "reader-toc-page", children: [
          "p.",
          T.page
        ] }) : null
      ]
    }
  ), P = r ? "取消固定" : "固定在左边", $ = /* @__PURE__ */ N(ve, { children: [
    /* @__PURE__ */ N("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ h(Y, { className: "reader-toc-pin", "aria-label": P, title: P, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ h(Nl, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ h(qa, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) })
    ] }),
    d > $a ? /* @__PURE__ */ N("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(os, { size: 13, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        Rr,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: f,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (T) => m(T.target.value),
          onKeyDown: (T) => {
            T.stopPropagation(), T.key === "Escape" && (f ? m("") : (T.currentTarget.blur(), r && !o && (a == null || a(!1))));
          }
        }
      ),
      f ? /* @__PURE__ */ h(Y, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => m(""), children: /* @__PURE__ */ h(ft, { size: 12, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: S, children: g.length ? g.map((T) => {
      const R = I || p.has(T.id);
      return /* @__PURE__ */ N("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ N("div", { className: "reader-toc-chapter-row", children: [
          T.children.length ? /* @__PURE__ */ h(
            Y,
            {
              className: "reader-toc-caret",
              "aria-expanded": R,
              "aria-label": `${R ? "收起" : "展开"}「${T.title}」`,
              onClick: () => v(T.id),
              children: R ? /* @__PURE__ */ h(Pn, { size: 12, "aria-hidden": !0 }) : /* @__PURE__ */ h(es, { size: 12, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          M(T, T.id)
        ] }),
        R ? T.children.map((C) => /* @__PURE__ */ h("div", { children: M(C, T.id) }, C.id)) : null
      ] }, T.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h("nav", { className: "reader-toc-dock", "aria-label": "目录", children: $ }) : /* @__PURE__ */ N(
    "nav",
    {
      className: "reader-toc-minimap",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : b,
      onKeyDown: (T) => {
        r && T.key === "Escape" && (a == null || a(!1));
      },
      onFocus: (T) => {
        !r && !T.currentTarget.contains(T.relatedTarget) && b();
      },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((T) => /* @__PURE__ */ h("span", { className: "reader-toc-bar", "data-kind": T.kind, "data-state": T.state || void 0, "aria-hidden": !0 }, T.id)) }),
        /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": d <= $a ? "true" : void 0, children: $ })
      ]
    }
  );
}
function Yy({ active: e }) {
  return /* @__PURE__ */ N("div", { className: "reader-side-rail", role: "toolbar", "aria-orientation": "vertical", "aria-label": "面板和下载", children: [
    /* @__PURE__ */ h(Tr, { place: "side", active: e }),
    /* @__PURE__ */ h("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(by, {})
  ] });
}
const Zy = ".textLayer", Oa = 8, Qy = 34, eb = 56;
function tb(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function kn(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Uh(n);
  if (!r) return null;
  const o = ni(e);
  if (!o) return null;
  const a = r.closest(`[${Ee}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(Ee)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(Te)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function $i(e) {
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
const Di = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function nb(e) {
  const t = kn();
  if (!t) return [];
  const n = [{ key: "copy", label: "复制", hint: Di ? "⌘C" : "Ctrl+C", onSelect: () => {
    $i(t.text);
  } }];
  if (e) {
    const r = so(At(e), t.text, t.page);
    n.push({
      key: "favorite",
      label: r ? "已收藏（在左下角「收藏」里）" : "收藏这段",
      onSelect: () => {
        Ai(e, t);
      }
    });
  }
  return n;
}
function rb(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function ob(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function ab(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function za(e, t) {
  const n = tb(e), r = n == null ? void 0 : n.closest(Zy), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = rb(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), l = a.slice(i, Math.min(a.length, s + 61)), c = Bh(ob(l), s - i);
  if (!c) return null;
  const u = ab(l[t === "start" ? c[0] : c[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function sb(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = za(t.startContainer, "start"), r = za(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function ib(e) {
  var i;
  if (!e || e.isCollapsed || !e.rangeCount) return [];
  const t = e.getRangeAt(0), n = t.commonAncestorContainer, r = n.nodeType === 3 ? [n] : (() => {
    const l = [], c = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let u = c.nextNode(); u; u = c.nextNode()) t.intersectsNode(u) && l.push(u);
    return l;
  })(), o = [], a = /* @__PURE__ */ new Map();
  for (const l of r) {
    const c = (i = l.parentElement) == null ? void 0 : i.closest(ur);
    if (!c) continue;
    const u = c.closest(`.${ln}`) ?? c;
    let d = a.get(u);
    d || (d = u.getBoundingClientRect(), a.set(u, d));
    const f = document.createRange();
    if (f.selectNodeContents(l), l === t.startContainer && f.setStart(l, t.startOffset), l === t.endContainer && f.setEnd(l, t.endOffset), !!f.toString().trim())
      for (const m of f.getClientRects()) {
        const g = Math.max(m.left, d.left), p = Math.min(m.right, d.right);
        p - g > 0.5 && o.push({ left: g, top: m.top, right: p, bottom: m.bottom });
      }
  }
  const s = n.nodeType === 1 ? n : n.parentElement;
  for (const l of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!t.intersectsNode(l)) continue;
    const c = l.getBoundingClientRect();
    c.width > 0.5 && o.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return Hh(o);
}
function lb({ scope: e, menuItemsAt: t }) {
  const n = _(null), r = _(!1), o = _(!1), a = _(0), s = _(t);
  s.current = t;
  const [i, l] = x(null), c = _(null), u = A(() => {
    var I;
    a.current = 0;
    const f = n.current;
    if (!f) return;
    const m = ((I = globalThis.getSelection) == null ? void 0 : I.call(globalThis)) ?? null, g = ib(m), p = f.getBoundingClientRect();
    for (; f.children.length > g.length; ) f.lastElementChild.remove();
    if (g.forEach((M, P) => {
      const $ = f.children[P] ?? f.appendChild(document.createElement("div"));
      $.className = "reader-selection-band", $.style.left = `${M.left - p.left}px`, $.style.top = `${M.top - p.top}px`, $.style.width = `${M.right - M.left}px`, $.style.height = `${M.bottom - M.top}px`;
    }), !r.current) return;
    const y = kn(m);
    if (!y || !g.length) {
      r.current = !1, l(null);
      return;
    }
    const S = g[0], w = g[g.length - 1], b = (Math.min(...g.map((M) => M.left)) + Math.max(...g.map((M) => M.right))) / 2 - p.left, v = S.top - p.top - Oa - Qy, k = v >= eb ? v : w.bottom - p.top + Oa;
    l((M) => {
      var E;
      const P = M && M.text === y.text ? M.actions : s.current({
        target: y.layer,
        clientX: (S.left + S.right) / 2,
        clientY: (S.top + S.bottom) / 2,
        page: y.page
      }).filter((T) => T.inSelectionBar), $ = ((E = c.current) == null ? void 0 : E.offsetWidth) || 220, D = Math.min(Math.max(b, $ / 2 + 8), p.width - $ / 2 - 8);
      return M && M.text === y.text && Math.abs(M.left - D) < 0.5 && Math.abs(M.top - k) < 0.5 ? M : { left: D, top: k, text: y.text, page: y.page, pane: y.pane, actions: P };
    });
  }, []), d = A(() => {
    a.current || (a.current = requestAnimationFrame(u));
  }, [u]);
  return O(() => {
    const f = n.current, m = f == null ? void 0 : f.parentElement, g = f == null ? void 0 : f.closest(`.${ys}`);
    if (!f || !m) return;
    const p = () => {
      g && delete g.dataset.selectPane;
    }, y = (v) => {
      var M, P, $;
      const k = v.target;
      if (k && ((M = c.current) != null && M.contains(k))) return;
      r.current = !1, l(null);
      const I = ($ = (P = k == null ? void 0 : k.closest) == null ? void 0 : P.call(k, `[${Ee}][${Te}]`)) == null ? void 0 : $.getAttribute(Te);
      o.current = !!I && v.button === 0, g && I && v.button === 0 && (g.dataset.selectPane = I);
    }, S = (v) => {
      var M;
      p();
      const k = o.current;
      if (o.current = !1, v.button !== 0 || !k) return;
      const I = ((M = globalThis.getSelection) == null ? void 0 : M.call(globalThis)) ?? null;
      kn(I) && (sb(I), r.current = !0, d());
    }, w = (v) => {
      const k = kn();
      !k || !v.clipboardData || (v.clipboardData.setData("text/plain", k.text), v.preventDefault());
    }, b = (v) => {
      v.key === "Escape" && r.current && (r.current = !1, l(null));
    };
    return m.addEventListener("pointerdown", y, !0), window.addEventListener("pointerup", S), window.addEventListener("pointercancel", p), document.addEventListener("selectionchange", d), document.addEventListener("copy", w), document.addEventListener("keydown", b), m.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      p(), a.current && cancelAnimationFrame(a.current), m.removeEventListener("pointerdown", y, !0), window.removeEventListener("pointerup", S), window.removeEventListener("pointercancel", p), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", w), document.removeEventListener("keydown", b), m.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ N(ve, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: n, "aria-hidden": "true" }),
    i ? /* @__PURE__ */ h(
      cb,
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
function cb({ bar: e, scope: t, onDone: n, ref: r }) {
  const { favorites: o, add: a } = _i(t), s = !!t && !!so(o, e.text, e.page), [i, l] = x(!1);
  return O(() => {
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
          Y,
          {
            className: "reader-selection-action",
            title: Di ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              $i(e.text).then((c) => l(c));
            },
            children: [
              i ? /* @__PURE__ */ h(Ir, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ h(Va, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: i ? "已复制" : "复制" })
            ]
          }
        ),
        t ? /* @__PURE__ */ N(
          Y,
          {
            className: "reader-selection-action",
            "aria-pressed": s,
            title: s ? "已收藏，在左下角「收藏」（星）里" : "收藏这段，在左下角「收藏」（星）里翻回来",
            onClick: () => {
              s || a({ text: e.text, page: e.page, pane: e.pane });
            },
            children: [
              /* @__PURE__ */ h(rs, { size: 14, strokeWidth: 1.75, fill: s ? "currentColor" : "none", "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: s ? "已收藏" : "收藏" })
            ]
          }
        ) : null,
        e.actions.map((c) => /* @__PURE__ */ N(
          Y,
          {
            className: "reader-selection-action",
            title: c.hint ? `${c.label}（${c.hint}）` : c.label,
            onClick: () => {
              n(), c.onSelect();
            },
            children: [
              /* @__PURE__ */ h(Qa, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: c.inSelectionBar })
            ]
          },
          c.key
        ))
      ]
    }
  );
}
function ub(e) {
  const [t, n] = x([]);
  return O(() => {
    n((s) => s.length ? [] : s);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = ot().loadIssues;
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
function db(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const fb = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, mb = ["failed", "content", "layout"];
function hb(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function pb(e, t, n) {
  const r = ub(e), [o, a] = x(-1);
  O(() => a(-1), [r]);
  const s = A((l) => {
    const c = r[l];
    !c || !n || (a(l), n(c.readerItemId));
  }, [r, n]), i = _({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, O(() => {
    const l = (c) => {
      if (c.key.toLowerCase() !== "n" || c.metaKey || c.ctrlKey || c.altKey || hb(c.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: m } = i.current, g = db(u, d, f, c.shiftKey);
      g < 0 || (c.preventDefault(), m(g));
    };
    return document.addEventListener("keydown", l), () => document.removeEventListener("keydown", l);
  }, []), { issues: r, last: o, goTo: s };
}
function gb(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function yb(e) {
  var r;
  if (e.shiftKey || gb(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${vs}`))) return null;
  const n = Number((r = t.closest(`[${Ee}]`)) == null ? void 0 : r.getAttribute(Ee)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function bb({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = _(null);
  if (O(() => {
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
    n.length ? /* @__PURE__ */ h("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((l) => /* @__PURE__ */ N(
      Y,
      {
        className: "reader-ink-menu-action",
        role: "menuitem",
        title: l.hint,
        onClick: () => {
          l.onSelect(), t();
        },
        children: [
          l.label,
          l.hint ? /* @__PURE__ */ h("kbd", { children: l.hint }) : null
        ]
      },
      l.key
    )) }) : null,
    r.map((l) => /* @__PURE__ */ h(Ln, { children: l.render({ page: e.page, close: t }) }, l.id))
  ] });
}
function vb({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ h("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ N("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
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
const Oi = "retainpdf:reader:doc-theme:v1", Fa = "data-reader-doc";
function zi() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function wb(e = zi()) {
  try {
    return (e == null ? void 0 : e.getItem(Oi)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function Sb(e, t = zi()) {
  try {
    t == null || t.setItem(Oi, e);
  } catch {
  }
}
function Ba(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(Fa, "dark") : t.removeAttribute(Fa));
}
function kb() {
  const [e, t] = x(() => wb());
  O(() => {
    Ba(e);
  }, [e]), O(() => () => Ba("light"), []);
  const n = A(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return Sb(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function Tb({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = Mi(e, t);
  return a.length ? /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-bookmark-list", children: a.map((i) => /* @__PURE__ */ N("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ N(
      Y,
      {
        className: "reader-finder-entry reader-bookmark-jump",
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
function Eb({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ N("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    mb.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ N("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ N("h4", { children: [
          fb[o],
          /* @__PURE__ */ h("span", { children: a.length })
        ] }),
        /* @__PURE__ */ h("ol", { children: a.map(({ issue: s, index: i }) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ N(Y, { className: "reader-issues-item", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ h("span", { className: "reader-issues-title", children: s.title }),
          /* @__PURE__ */ N("span", { className: "reader-issues-page", children: [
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
function Ib({ state: e, bookmarkScope: t, issues: n }) {
  const { finder: r, setFinder: o, findQuery: a, setFindQuery: s, findTerm: i, findFocus: l, jumpFromFinder: c, jumpToPageFromFinder: u, pinned: d } = e, f = Ue(), m = Br(), g = (m == null ? void 0 : m.currentPage) ?? 1, p = n.issues.length;
  return /* @__PURE__ */ h(ve, { children: r ? /* @__PURE__ */ h(
    Wy,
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
      bookmarkPane: t ? /* @__PURE__ */ h(
        Tb,
        {
          scope: t,
          regions: f == null ? void 0 : f.regions,
          currentPage: g,
          numPages: (m == null ? void 0 : m.numPages) ?? 0,
          onJumpPage: u
        }
      ) : void 0,
      issuesPane: p ? /* @__PURE__ */ h(Eb, { nav: n }) : void 0,
      issueCount: p
    }
  ) : null });
}
function Pb({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ h(ve, { children: n ? /* @__PURE__ */ h(
    ig,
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
function Rb(e) {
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
const Mb = 720;
function xb(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= Mb;
}
function Nb(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function Ab(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = x(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = Rb({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), l = Zu({
    hasOverlayContent: s,
    connection: e.liveTranslation.connection,
    showSource: i.showSource,
    liveTranslationVisible: o,
    assistantOpen: t
  }), c = i.sourceViewOnly, u = i.visibleMode;
  O(() => {
    a(!1);
  }, [e.viewStateKey]), O(() => {
    e.session.jobTerminal && a(!1);
  }, [e.session.jobTerminal]);
  const d = _(null);
  return O(() => {
    d.current !== e.viewStateKey && td({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: c,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, c]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: l, sourceViewOnly: c, visiblePdfMode: u };
}
function _b(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = Qu(e.liveTranslation), i = A(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [l, c] = x(null);
  O(() => {
    a === "compare" && e.session.jobTerminal && c(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = l !== e.viewStateKey && nd({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: a
  }), d = K(() => r.sourcePaneToggle ? /* @__PURE__ */ h(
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
function Lb() {
  const [e] = x(Ym), t = ih(e), n = nh(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function Cb(e, t, n) {
  const r = _(e);
  O(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function $b(e, t, {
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
  const { session: g, panes: p } = e, y = _(e.currentPage);
  y.current = e.currentPage;
  const S = A(() => y.current, []), w = K(() => ({
    documentId: g.documentId || "",
    jobId: g.jobId,
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: g.regions,
    metadata: g.readerMetadata,
    bookmarks: r,
    pageCount: p.hudNumPages || 0,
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
    currentPage: S,
    translatedPane: f
  }), [
    g.documentId,
    g.jobId,
    n,
    g.regions,
    g.readerMetadata,
    r,
    p.hudNumPages,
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
  ]), { contributionStore: b, contributions: v, reserveRight: k } = t, I = K(() => Zm(v), [v]), M = K(() => rh(v), [v]), P = K(() => th(v), [v]), $ = K(() => Qm(v), [v]), D = eh(v);
  return { readerApi: w, contributionStore: b, contributions: v, pageLayers: I, compareVersion: M, textMarks: P, menuSections: $, pointerTakenId: D, reserveRight: k };
}
function Db() {
  try {
    return ot().translationEdit ?? null;
  } catch {
    return null;
  }
}
const Ob = "这本书正在处理（翻译或排版），处理完才能改。", zb = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function Fb({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = Db(), s = `${e || ""}`.trim(), i = !!(a && s && r), l = Kd(s), c = !t || Qt(t), u = Yd(n), [d, f] = x(""), [m, g] = x(null), [p, y] = x(() => /* @__PURE__ */ new Map()), [S, w] = x(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [b, v] = x(() => /* @__PURE__ */ new Map()), [k, I] = x({ phase: "idle" }), M = _({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  O(() => {
    g(null), M.drafts.clear(), M.generation.current = null, v(/* @__PURE__ */ new Map()), I({ phase: "idle" });
  }, [s]), O(() => {
    if (f(""), !i || l || !a) return;
    let B = !1;
    return a.resolveOwnerJobId(s).then((V) => {
      B || f(`${V || s}`.trim() || s);
    }).catch(() => {
      B || f(s);
    }), () => {
      B = !0;
    };
  }, [i, l, a, s]), O(() => {
    if (y(/* @__PURE__ */ new Map()), !a || !d || !u || !c) return;
    let B = !1;
    return a.fetchRevisions(d).then((V) => {
      B || y(Zd(V, u));
    }).catch(() => {
    }), () => {
      B = !0;
    };
  }, [a, d, u, c]);
  const P = k.phase === "running" && k.seenActive;
  O(() => {
    if (k.phase === "running") {
      if (!c) {
        P || I({ phase: "running", seenActive: !0 });
        return;
      }
      P && I(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [k.phase, P, c, t]);
  const $ = K(() => {
    const B = new Map(p);
    if (S.renderedAt === u)
      for (const [V, W] of S.edits) B.set(V, W);
    return B;
  }, [p, S, u]), D = A((B) => {
    const V = `${B || ""}`.trim();
    V && g({ itemId: V, page: Vd(V) });
  }, []), E = A(() => g(null), []), T = A((B, V) => {
    w((W) => {
      const te = new Map(W.renderedAt === u ? W.edits : []);
      return te.set(B, V), { renderedAt: u, edits: te };
    }), v((W) => new Map(W).set(B, (W.get(B) || 0) + 1));
  }, [u]), R = A(async () => {
    if (!(!a || !s || k.phase === "submitting" || k.phase === "running")) {
      I({ phase: "submitting" });
      try {
        await a.rerender(s), I({ phase: "running", seenActive: !1 }), await o();
      } catch (B) {
        I({ phase: "failed", message: (B == null ? void 0 : B.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, k.phase, o]), C = l ? zb : !c || k.phase === "running" || k.phase === "submitting" ? Ob : "";
  return K(() => ({
    available: i,
    blockedReason: C,
    port: a,
    ownerJobId: d,
    target: m,
    select: D,
    close: E,
    memory: M,
    pendingEdits: $,
    savedCounts: b,
    markSaved: T,
    rerender: k,
    startRerender: R
  }), [i, C, a, d, m, D, E, M, $, b, T, k, R]);
}
function Bb(e, t) {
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
function Hb(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = Fb({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, l = r.regions, c = a.memory.drafts, u = A((f, m) => {
    zs(l, f) && (t === "source" && i("compare"), m != null && m.trim() && c.set(f, m), s(f));
  }, [l, s, t, i, c]);
  Bb(a.available ? u : null, n);
  const d = K(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [m, g] of a.savedCounts) f.set(m, (f.get(m) || 0) + g);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const jb = "reader-finder-input";
function Ub(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function Wb(e, t = typeof window > "u" ? null : window) {
  O(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!Ub(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(jb) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const Fi = "retainpdf.reader.sidebar.v1", Kb = ["search", "bookmarks", "issues"], Vb = 900;
function qb() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Fi)) || "{}");
    return { tab: Kb.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function Jb(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Fi, JSON.stringify(e));
  } catch {
  }
}
function Gb() {
  const e = `(min-width: ${Vb}px)`, [t, n] = x(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function Xb(e) {
  const [t] = x(qb), [n, r] = x(null), [o, a] = x(t.tab), i = Gb(), l = A((k) => {
    r(k), k && a(k);
  }, []);
  O(() => {
    Jb({ tab: n || o });
  }, [n, o]);
  const c = A(() => r((k) => k ? null : o), [o]), u = A((k) => {
    r((I) => I === k ? null : k), a(k);
  }, []), [d, f] = x(""), [m, g] = x("");
  O(() => {
    const k = d.replace(/\s+/gu, " ").trim(), I = window.setTimeout(() => g(k), k ? 150 : 0);
    return () => window.clearTimeout(I);
  }, [d]);
  const [p, y] = x(0), S = A(() => {
    l("search"), y((k) => k + 1);
  }, [l]);
  Wb(S);
  const w = A(() => {
    i || r(null);
  }, [i]), b = A((k) => {
    e.jumpToAnchor({ block_id: k }), w();
  }, [e.jumpToAnchor, w]), v = A((k) => {
    e.goToPage(k), w();
  }, [e.goToPage, w]);
  return {
    finder: n,
    setFinder: l,
    toggleFinder: u,
    toggleSidebar: c,
    pinned: i,
    findQuery: d,
    setFindQuery: f,
    findTerm: m,
    findFocus: p,
    jumpFromFinder: b,
    jumpToPageFromFinder: v
  };
}
function Yb(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Ts(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function Zb(e, t) {
  return t === null || e !== t;
}
function Qb(e, t) {
  const { boot: n } = e, r = _(null), o = _(null);
  O(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = Je(e.viewStateKey), s = Yb({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: Mt()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      Zb(e.mode, o.current) && (o.current = null, $n(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const ev = [];
function tv(e) {
  const { sessionFiles: t } = e, [n, r] = x({}), o = _({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = A((y, S) => {
    r((w) => ({ ...w, [S]: { url: o.current[S], nodes: y } }));
  }, []), s = K(() => {
    const y = n.source;
    if (y && y.url === t.sourceUrl && y.nodes.length) return y.nodes;
    const S = n.translated;
    return S && S.url === t.translatedUrl && S.nodes.length ? S.nodes : ev;
  }, [n, t.sourceUrl, t.translatedUrl]), i = _({}), [l, c] = x(0), u = A((y, S) => {
    i.current[S] = { url: o.current[S], pdf: y }, c((w) => w + 1);
  }, []), [d, f] = x(null), m = A((y) => f(y), []), g = A(() => f(null), []);
  O(() => f(null), [e.viewStateKey]);
  const p = K(() => {
    const y = (S, w) => {
      const b = i.current[S];
      return b && b.url === w ? b.pdf : null;
    };
    return { source: y("source", t.sourceUrl), translated: y("translated", t.translatedUrl) };
  }, [l, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: m, closeZoom: g, zoomDocuments: p };
}
function nv() {
  const e = dd(), { boot: t, panes: n, session: r } = e, o = Dy(e.viewStateKey), a = o.panel, s = o.setPanel, i = a !== null, l = Lb(), { reserveRight: c } = l, u = i || c > 0, d = Xb(e), { finder: f, findTerm: m } = d, g = !!f && d.pinned, [p, y] = x(!1), S = p && d.pinned, w = A(() => {
    s(null);
  }, []);
  Cb(c, a, w);
  const { liveTranslationVisible: b, setLiveTranslationVisible: v, paneComposition: k, liveToggles: I, sourceViewOnly: M, visiblePdfMode: P } = Ab(
    e,
    i,
    xb(e.shell.shellWidth, u || g || S)
  );
  Qb(e, M);
  const $ = a || (e.mode === "compare" ? "compare" : "reading"), { docDark: D, toggleDocDark: E } = kb();
  bd({
    toggleDocDark: E,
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
  const { latestLivePage: T, jumpToLatestLivePage: R, offerCompletion: C, setCompletionDismissedKey: B, sourcePaneAction: V } = _b(e, {
    liveTranslationVisible: b,
    setLiveTranslationVisible: v,
    liveToggles: I,
    sourceViewOnly: M,
    visiblePdfMode: P
  }), W = A((q) => {
    const ie = Nb(q, e.liveTranslationAvailable);
    ie !== null && v(ie), e.setModeKeepingPage(q);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), te = A((q) => {
    s(q);
  }, []), [ne] = x(By), se = A((q) => e.jumpToAnchor({ block_id: q }), [e.jumpToAnchor]), de = pb(e.sourceOnly ? "" : r.jobId, e.currentPage, se), [re, ye] = x(null), fe = A((q, ie) => e.jumpToAnchor({ block_id: q }, ie), [e.jumpToAnchor]), { bookmarks: ue, onPdfOutline: pe, onPdfDocument: xe, zoomItem: ce, setZoomItem: F, zoomBlock: X, closeZoom: G, zoomDocuments: me } = tv(e), { blockEdit: oe, editBlock: ee, revisedBlocks: we } = Hb(e, P, ne), [Ie, Z] = x(null), he = A(() => Z(null), []), be = hp({ documentId: r.documentId, jobId: r.jobId }), [j, ae] = x(!1), le = j ? null : r.translatedLayout, Pe = e.sessionFiles.translatedUrl, Re = _(null), _e = A(() => {
    var q;
    if (!Pe) return Promise.resolve(null);
    if (((q = Re.current) == null ? void 0 : q.url) !== Pe) {
      const ie = fs(Pe).catch((Ye) => (console.warn("[reader] 译文 PDF 没读到：", Ye), Re.current = null, null));
      Re.current = { url: Pe, promise: ie };
    }
    return Re.current.promise;
  }, [Pe]), We = K(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: j,
      setUsePdf: ae,
      layout: le,
      loadPdf: _e
    }),
    [r.translatedLayout, j, le, _e]
  ), {
    readerApi: Fe,
    contributionStore: Ne,
    contributions: $e,
    pageLayers: De,
    compareVersion: Ke,
    textMarks: Ge,
    menuSections: Xe,
    pointerTakenId: Oe
  } = $b(e, l, {
    translationVersions: be,
    bookmarks: ue,
    regionHover: ne,
    assistantPanel: a,
    closeAssistant: w,
    visiblePdfMode: P,
    changeWorkspace: W,
    jumpToBlockIn: fe,
    zoomDocuments: me,
    editBlock: oe.available && !oe.blockedReason ? ee : null,
    translatedPane: We,
    panelHost: re
  }), H = !!Oe, [Q, L] = x([]), z = K(() => ({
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
    regionHover: ne,
    jumpToBlock: se,
    revisedBlocks: we,
    onPdfOutline: pe,
    onPdfDocument: xe,
    zoomBlock: X,
    textMarks: Ge,
    pageLayers: De,
    editBlock: oe.available ? ee : void 0,
    blockEdit: oe,
    editShowsSource: P !== "compare",
    findTerm: f === "search" ? m : "",
    compareVersion: Ke,
    translatedLayout: le,
    pointerTaken: H,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: M,
    download: e.download,
    goToPage: e.goToPage,
    assistant: { select: te, close: w },
    docDark: D,
    toggleDocDark: E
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
    ne,
    se,
    we,
    pe,
    xe,
    X,
    Ge,
    De,
    oe,
    ee,
    P,
    f,
    m,
    Ke,
    le,
    H,
    e.sourceOnly,
    M,
    e.download,
    e.goToPage,
    te,
    w,
    D,
    E
  ]), J = K(() => ({
    currentPage: e.currentPage,
    numPages: n.hudNumPages
  }), [e.currentPage, n.hudNumPages]), U = [
    ys,
    `is-workspace-${$}`,
    i ? "is-assistant-open" : "",
    f ? "is-finder-open" : "",
    g ? "is-sidebar-pinned" : "",
    S ? "is-toc-docked" : "",
    k.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ h(ah, { api: Fe, store: Ne, children: /* @__PURE__ */ h(lm, { value: z, hud: J, children: /* @__PURE__ */ N(
    "div",
    {
      className: U,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": $,
      "data-pointer-taken": Oe || void 0,
      onContextMenu: (q) => {
        const ie = yb(q);
        if (!ie) return;
        const Ye = [
          ...nb(e.viewStateKey),
          ...Xo($e, { target: q.target, clientX: q.clientX, clientY: q.clientY, page: ie.page })
        ];
        !Ye.length && !Xe.length || (q.preventDefault(), L(Ye), Z(ie));
      },
      children: [
        /* @__PURE__ */ N("div", { className: "reader-workspace", children: [
          S ? /* @__PURE__ */ h(Da, { bookmarks: ue, onJumpPage: e.goToPage, onJumpBlock: se, pinned: !0, docked: !0, onPinChange: y }) : null,
          /* @__PURE__ */ h(Ib, { state: d, bookmarkScope: e.viewStateKey, issues: de }),
          /* @__PURE__ */ N("div", { className: "reader-stage", children: [
            /* @__PURE__ */ h(
              Xm,
              {
                mode: P,
                documentReady: !!r.jobId,
                sourceViewOnly: M,
                onModeChange: W,
                compareExtra: /* @__PURE__ */ h(Tr, { place: "compare" }),
                liveTranslation: I.topBarPill ? {
                  visible: b,
                  state: e.liveTranslation,
                  onToggle: () => v((q) => !q),
                  latestPage: b ? T : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: R
                } : null,
                completion: C ? {
                  onOpenCompare: () => {
                    B(e.viewStateKey), W("compare");
                  }
                } : null,
                start: /* @__PURE__ */ h(Id, { onBeforeClose: r.prepareClose })
              }
            ),
            S ? null : /* @__PURE__ */ h(Da, { bookmarks: ue, onJumpPage: e.goToPage, onJumpBlock: se, pinned: p, onPinChange: y }),
            /* @__PURE__ */ h(Yy, { active: a }),
            /* @__PURE__ */ h(lb, { scope: e.viewStateKey, menuItemsAt: (q) => Xo($e, q) }),
            /* @__PURE__ */ h(Bm, { paneComposition: k, markdownSplit: i, assistantSplit: u, liveTranslation: e.liveTranslation, sourcePaneAction: V }),
            /* @__PURE__ */ h(cy, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ h(
              $y,
              {
                mode: P,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ h(Uy, { open: f, onToggle: d.toggleSidebar, issueCount: de.issues.length }),
                leftSlot: /* @__PURE__ */ h(vb, { edit: oe }),
                toolsSlot: /* @__PURE__ */ h(Tr, { place: "bottom" })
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
                /* @__PURE__ */ h(Sg, { active: a }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: ye })
              ]
            }
          )
        ] }),
        i ? /* @__PURE__ */ h(iy, {}) : null,
        /* @__PURE__ */ h(
          Pb,
          {
            session: r,
            zoomDocuments: me,
            translatedLayout: le,
            zoomItem: ce,
            setZoomItem: F,
            closeZoom: G,
            visiblePdfMode: P
          }
        ),
        /* @__PURE__ */ h(bb, { menu: Ie, onClose: he, actions: Q, sections: Xe }),
        /* @__PURE__ */ h(ch, { extensions: jr }),
        /* @__PURE__ */ h(Fy, {})
      ]
    }
  ) }) });
}
function Iv() {
  return /* @__PURE__ */ h(nv, {});
}
export {
  Iv as R,
  nv as a,
  kv as b,
  Tv as c,
  mh as d,
  ti as e,
  go as f,
  Sv as g,
  vv as h,
  xh as l,
  Ah as m,
  wv as r,
  Ev as s,
  Ue as u
};
//# sourceMappingURL=ReaderApp-BLqq81EM.js.map

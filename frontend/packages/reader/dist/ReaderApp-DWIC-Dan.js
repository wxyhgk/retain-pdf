var Bl = Object.defineProperty;
var ms = (e) => {
  throw TypeError(e);
};
var Hl = (e, t, n) => t in e ? Bl(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var ot = (e, t, n) => Hl(e, typeof t != "symbol" ? t + "" : t, n), ps = (e, t, n) => t.has(e) || ms("Cannot " + n);
var rn = (e, t, n) => (ps(e, t, "read from private field"), n ? n.call(e) : t.get(e)), gs = (e, t, n) => t.has(e) ? ms("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), ys = (e, t, n, r) => (ps(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as $, jsx as g, Fragment as Te } from "react/jsx-runtime";
import { useState as N, useEffect as D, useMemo as K, useCallback as _, useRef as A, useLayoutEffect as _e, memo as Qt, createContext as en, useContext as xt, Fragment as ar, forwardRef as Ul, useImperativeHandle as po, useSyncExternalStore as Dt, Component as jl, Suspense as go, lazy as yo, useId as ui } from "react";
import { pdfjs as Tn, Page as Wl, Document as Kl } from "react-pdf";
import { requireAdapter as tn, getReaderAdapters as Je } from "./adapters.js";
import { resolveReaderDownloadName as ql, resolveReaderDownloadUrls as Vl, READER_PROGRESS_COPY as ft, trimString as Zn, READER_DOWNLOAD_ACTIONS as Xl, disabledReason as Jl } from "./runtime/state.js";
import { r as Yl, b as Gl } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as Dr, isFinishedJobStatus as En } from "@retainpdf/domain/job";
import { n as di, d as Zl, f as pr, k as bs, b as Ql, c as eu, j as qe, p as lt, g as tu, l as ct, i as fi } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as nu } from "@retainpdf/api/documents";
import { isReaderTransportError as ru, createReaderTransportError as ou } from "./contracts.js";
import { toast as Or, Toaster as su } from "sonner";
import { ChevronLeft as bo, PenLine as Fr, ZoomIn as au, Check as wo, X as bt, Copy as vo, ChevronUp as iu, ChevronDown as Qn, History as cu, LoaderCircle as lu, Pin as hi, LogOut as uu, FileText as mi, Columns2 as ko, Languages as pi, Radio as du, ArrowDownToLine as fu, CheckCircle2 as hu, StickyNote as So, MessageSquareText as mu, Trash2 as ir, Pencil as pu, NotebookPen as To, FileImage as gu, MessageCircle as gi, Scan as yu, GitCompareArrows as bu, Highlighter as wu, MessageSquarePlus as yi, CodeXml as vu, Undo2 as bi, BookText as ku, ChevronRight as Eo, Minus as wi, Plus as vi, ArrowLeft as Su, Play as Tu, Activity as Eu, CircleHelp as xu, Download as Pu, Bookmark as Mu, BookOpen as Ru, Contrast as Iu, Search as ki, PinOff as Au, Layers as Nu, Redo2 as _u, LampDesk as Lu } from "lucide-react";
import { Button as ee, Textarea as xo, IconButton as It, Input as Po, SegmentedControl as Cu } from "@retainpdf/ui";
import { e as Si, m as $u, a as Ti, c as Du } from "./markdown-math-B8jhIfTG.js";
import { createPortal as Mo } from "react-dom";
const Ou = (...e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, Fu = "", zu = Object.freeze({
  progress: "retainpdf-reader-progress"
}), Ro = (e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, QS = (...e) => {
  var n;
  return (((n = Je()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, eT = () => {
  var e, t;
  return ((t = (e = Je()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, ht = () => tn("defaultReaderDataPort"), ws = () => tn("defaultReaderPageConfigPort"), vs = {
  get apiPrefix() {
    return ht().apiPrefix;
  },
  fetchProtected: (...e) => ht().fetchProtected(...e),
  loadMarkdownPayload: (e) => ht().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => ht().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => ht().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => ht().loadJobPayload(e),
  loadReaderPayload: (e, t) => ht().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => ht().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return ht().liveTranslation;
  }
}, Ei = {
  messageTargetOrigin: () => ws().messageTargetOrigin(),
  readerJobId: () => ws().readerJobId()
}, xi = () => {
  var e;
  return ((e = Je()) == null ? void 0 : e.liveTranslation) ?? null;
}, Gt = () => {
  var t;
  const e = Je();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, et = () => {
  const e = Je();
  if (e != null && e.sessionData) return e.sessionData;
  const t = e == null ? void 0 : e.defaultReaderDataPort;
  if (!t) throw new Error("Reader adapter missing: defaultReaderDataPort (call setReaderAdapters)");
  return {
    loadReaderPayload: t.loadReaderPayload,
    // 旧宿主 / 测试替身可能没有这个方法：缺了就是 undefined，session 照旧一并加载。
    loadReaderOptionalArtifacts: t.loadReaderOptionalArtifacts,
    loadJobPayload: t.loadJobPayload,
    fetchDocumentByJobId: (...n) => tn("fetchDocumentByJobId")(...n),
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
}, Bu = (...e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, Hu = () => {
  var e, t;
  return ((t = (e = Je()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, Uu = (...e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, ju = (...e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? ql(...e);
}, Wu = (...e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Vl(...e);
}, Ku = (...e) => tn("downloadProtectedResource")(...e), qu = (...e) => tn("failDownloadToast")(...e), tT = (e, t) => tn("resolveMarkdownAssetUrl")(e, t), ks = "/api/v1", Pi = 2 * 1024 * 1024, Vu = [500, 2e3];
function Mi(e, { onFailure: t, retryDelays: n = Vu } = {}) {
  const r = new Tn.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
  let s = !1, a = !1;
  const i = async (c, l) => {
    for (let u = 0; ; u += 1) {
      let d;
      try {
        d = await e.fetchRange(c, l);
      } catch (f) {
        if (s) return;
        if (u < n.length) {
          if (await new Promise((p) => setTimeout(p, n[u])), s) return;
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
let Ss = !1;
function Ri() {
  if (Ss)
    return;
  const e = Gt().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Tn.GlobalWorkerOptions.workerSrc = e, Ss = !0);
}
const Xu = 48 * 1024 * 1024;
function Ju(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Yu = 2, Xe = /* @__PURE__ */ new Map();
function zr(e, t) {
  Xe.delete(e), Xe.set(e, t);
}
function Ts(e) {
  if (Xe.size < Yu) return;
  const t = Xe.keys().next().value;
  t && Xe.delete(t);
}
async function Gu(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function Io(e, t = Gt().fetchProtected, n = {}) {
  var u, d, f, p, v, y, m, b, w;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Xe.has(r)) {
    const h = Xe.get(r);
    return zr(r, h), h;
  }
  const o = new AbortController(), s = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", s, { once: !0 });
  let a;
  try {
    a = await t(r, { signal: o.signal });
  } finally {
    (v = (p = n.signal) == null ? void 0 : p.removeEventListener) == null || v.call(p, "abort", s);
  }
  if (!a.ok) {
    const h = new Error(`读取 PDF 失败 (${a.status})`);
    h.status = a.status;
    const k = await Gu(a);
    throw k && (h.reason = k), h;
  }
  const i = Zu(r, a, t);
  if (i) {
    o.abort();
    const h = { ranged: i };
    return Ts(), Xe.set(r, h), h;
  }
  (m = (y = n.signal) == null ? void 0 : y.addEventListener) == null || m.call(y, "abort", s, { once: !0 });
  let c;
  try {
    c = await a.arrayBuffer();
  } finally {
    (w = (b = n.signal) == null ? void 0 : b.removeEventListener) == null || w.call(b, "abort", s);
  }
  const l = { data: new Uint8Array(c) };
  return Xe.has(r) ? zr(r, l) : (Ts(), Xe.set(r, l)), l;
}
function Zu(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), s = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), a = `${r.get("content-encoding") || ""}`.trim();
  return !s || a || !Number.isFinite(o) || o < Xu ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const Qu = { file: null, loading: !1, error: "" }, ed = { file: null, loading: !0, error: "" };
function td(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = N(null);
  if (D(() => {
    if (t || !n) return;
    const a = Xe.get(n);
    if (a) {
      zr(n, a);
      return;
    }
    const i = new AbortController();
    return Io(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Qu;
  if ((r == null ? void 0 : r.url) === n) return r;
  const s = Xe.get(n);
  return s ? { file: s, loading: !1, error: "" } : ed;
}
async function Ii(e, t) {
  Ri();
  const n = await Io(Ro(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = Gt(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: Pi,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await Tn.getDocument({ ...o, data: n.data }).promise;
  let s = () => {
  };
  const a = new Promise((c, l) => s = l);
  a.catch(() => {
  });
  const i = Tn.getDocument({ ...o, range: Mi(n.ranged, { onFailure: (c) => s(c) }) });
  try {
    return await Promise.race([i.promise, a]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function nd() {
  const e = () => {
    var r;
    return Yl(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = N(e);
  return D(() => {
    var i, c, l, u;
    const r = () => n(e()), o = (c = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : c.bind(globalThis.history), s = (u = (l = globalThis.history) == null ? void 0 : l.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let a = !1;
    if (o && s)
      try {
        const d = (f) => function(...p) {
          const v = f.apply(this, p);
          return r(), globalThis.dispatchEvent(new Event("pushstate")), globalThis.dispatchEvent(new Event("replacestate")), globalThis.dispatchEvent(new Event("locationchange")), v;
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
function rd() {
  const e = nd(), t = K(() => Uu(Ei), [e]), n = K(() => Hu(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function od(e) {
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
  }), f = c.documentId === t ? c.jobId : "", p = u.documentId === t ? u.jobId : "", v = n || f, [y, m] = N({
    jobId: "",
    documentId: ""
  }), b = y.jobId === v ? y.documentId : "", w = t || b, h = !!t && !v, [k, S] = N(null), P = (k == null ? void 0 : k.sessionIdentity) === r && k.documentId === w ? k : null, T = h || !!P, I = _((L) => {
    const x = `${L.documentId || ""}`.trim();
    if (!x || s.current && s.current !== x) return;
    if (!s.current && a.current)
      m({
        jobId: a.current,
        documentId: x
      });
    else if (!s.current)
      return;
    const E = `${L.revision || ""}`.trim() || `${Date.now()}`;
    S({
      documentId: x,
      revision: E,
      sessionIdentity: o.current
    }), i();
  }, []);
  D(() => {
    S((L) => L && L.sessionIdentity !== r ? null : L);
  }, [r]);
  const M = _((L) => {
    switch (L.type) {
      case "resolved-document-job":
        l({ documentId: L.documentId, jobId: L.jobId });
        break;
      case "cleared-resolved-document-job":
        l({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: L.documentId, jobId: L.jobId });
        break;
      case "resolved-job-document":
        m((x) => x.jobId === L.jobId && x.documentId === L.documentId ? x : { jobId: L.jobId, documentId: L.documentId });
        break;
      case "committed-source":
        S({
          documentId: L.documentId,
          revision: L.revision,
          sessionIdentity: L.sessionIdentity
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
    rejectedDocumentJobId: p,
    sessionJobId: v,
    resolvedJobDocument: y,
    setResolvedJobDocument: m,
    jobDocumentId: b,
    documentId: w,
    sourceOnly: h,
    committedDocumentSource: k,
    setCommittedDocumentSource: S,
    activeCommittedDocumentSource: P,
    sourceViewOnly: T,
    refreshCommittedDocument: I,
    applyIdentityEvent: M
  };
}
function Es(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function sd(e) {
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
function xs(e, t) {
  return Ro(Dr(e, t));
}
function ad(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function id(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const s = `${o || ""}`.trim();
    if (s && !ad(s, t))
      return s.replace(/\.pdf$/i, "");
  }
  return "";
}
function Br({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: zu.progress,
        stage: n,
        percent: e,
        text: t
      },
      Ei.messageTargetOrigin()
    );
  } catch {
  }
}
function er(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), Br({ percent: t, text: n, stage: r });
}
function cd(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: s,
    closingRef: a
  } = e, [i, c] = N(null), [l, u] = N(null), [d, f] = N(""), [p, v] = N(0), y = d === n ? i : null, m = d === n ? l : null, b = Es(y), w = En(b), h = _(() => {
    v((M) => M + 1);
  }, []), k = _((M) => {
    c(M.jobPayload), u(M.manifestPayload), f(M.sessionIdentity);
  }, []), S = _((M) => {
    c(null), u(null), f(M);
  }, []), P = A(""), T = A(""), I = _(async () => {
    const M = o.current;
    if (!M || P.current === M) return;
    const L = et().loadJobPayload;
    if (typeof L != "function") return;
    const x = s.current.value;
    P.current = M;
    try {
      const E = await L(M);
      if (a.current || s.current.value !== x || o.current !== M || !E || typeof E != "object")
        return;
      const R = Es(E);
      c(E), f(r.current), !En(R) && T.current === M && (T.current = ""), R === "succeeded" && T.current !== M && (T.current = M, v((C) => C + 1));
    } catch {
    } finally {
      P.current === M && (P.current = "");
    }
  }, []);
  return D(() => {
    T.current = "";
  }, [n]), D(() => {
    if (!t || w || !y) return;
    const M = window.setInterval(() => {
      document.visibilityState !== "hidden" && I();
    }, 1e3);
    return () => window.clearInterval(M);
  }, [w, I, y, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: y,
    scopedManifestPayload: m,
    jobStatus: b,
    jobTerminal: w,
    jobRefreshRevision: p,
    refreshJobArtifacts: h,
    refreshJobStatus: I,
    publishPayload: k,
    clearPayload: S
  };
}
function Hr(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function ld(e, t) {
  e(t), Hr(t);
}
function ud(e) {
  const [t, n] = N(e ? "source" : "compare"), r = _((s) => {
    e && s !== "source" || (n(s), Hr(s));
  }, [e]), o = _((s) => {
    ld(n, s);
  }, []);
  return D(() => (e && document.documentElement.classList.add("reader-source-only"), Hr(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Ps(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function dd(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Ps(n.active_job_id),
    activeVersionId: Ps(n.active_version_id)
  };
}
function fd(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function hd(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: s
  } = e;
  return t && r && n === o && !s ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function md(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const pd = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function gd(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = pd.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function yd(e) {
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
async function Ur(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: s, setBoot: a } = e;
  if (!t || s.isInactive())
    return null;
  er(a, r, n, "download");
  const i = await Io(t, Gt().fetchProtected, {
    signal: s.signal
  });
  return s.isInactive() ? null : (er(a, o, n, "download"), i);
}
async function bd(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  er(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let s = null, a = null;
  t && o.push(
    Ur({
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
    Ur({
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
function wd(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function vd({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = nu,
  location: o = globalThis.location
}) {
  let s;
  try {
    const a = await r(e, t);
    s = `${(a == null ? void 0 : a.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return s === n || !o ? !1 : (o.replace(wd(o.href, t, s)), !0);
}
function kd(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Re = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Ao = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Re(t[0]), Re(t[1]), Re(t[2])];
};
function on([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (s) => Math.round(Math.min(255, Math.max(0, s * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function Ai(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Re(t.index));
  if (n < 0 || !(Re(t.width) > 0) || !(Re(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(Re) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: Ao(c.fill) }] : [];
  }), o = Ms(t.blocks), s = gr(t.erase), a = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: gr([c.cover])[0] ?? null, rules: gr(c.rules), blocks: Ms(c.blocks) }] : [];
  });
  return { index: n, width: Re(t.width), height: Re(t.height), covers: r, blocks: o, erase: s, tables: a };
}
function gr(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Re) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Ao(n.fill) }] : [];
  });
}
function Ms(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = Re(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((s) => {
      const a = s, i = (Array.isArray(a.items) ? a.items : []).flatMap((c) => {
        const l = c;
        return typeof l.tex == "string" ? [{
          x: Re(l.x),
          tex: l.tex,
          display: !!l.display,
          w: Re(l.w),
          h: Re(l.h),
          d: Re(l.d),
          ...typeof l.svg == "string" && l.svg ? { svg: l.svg } : {}
        }] : typeof l.t == "string" && l.t ? [{
          x: Re(l.x),
          t: l.t,
          ...l.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof l.font == "string" && l.font ? { font: l.font } : {}
        }] : [];
      });
      return { text: `${a.text || ""}`, x: Re(a.x), baseline: Re(a.baseline), width: Re(a.width), justified: !!a.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Ao(n.color), lines: o }];
  });
}
function Sd(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const s = Ai(o);
    s && r.set(s.index + 1, s);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function Td(e, t = fetch) {
  var a;
  const n = new URL(e, (a = globalThis.location) == null ? void 0 : a.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Re(i.weight) || 400, url: new URL(i.url, n).href }] : []), s = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return Sd(s, o);
}
const Ed = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), xd = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function Pd(e) {
  const t = `${e || ""}`.trim();
  return Ed.has(t) ? t : "not_kept";
}
const Rs = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, Md = (e) => `RPR ${e}`;
async function jr(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const s = Rs(await o.json()) ?? {}, a = s.generate && typeof s.generate == "object" ? s.generate : null, i = a && a.url ? { method: `${a.method || "POST"}`, url: `${a.url}`, body: a.body ?? null } : null;
  if (!s.available) return { available: !1, reason: Pd(s.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const b of Array.isArray(s.pages) ? s.pages : []) {
    const w = b, h = Math.floor(Re(w.index));
    h >= 0 && c.set(h + 1, `${w.url || `${r}/pages/${h}`}`);
  }
  const l = (Array.isArray(s.fonts) ? s.fonts : []).flatMap((b) => {
    const w = b;
    return w.family && w.url ? [{ key: `${w.key || ""}` || void 0, family: Md(`${w.family}`), weight: Re(w.weight) || 400, url: `${w.url}` }] : [];
  }), u = new Set((Array.isArray(s.features) ? s.features : []).map((b) => `${b}`)), d = !u.has("erase") && s.background && typeof s.background == "object" ? s.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((b) => Math.floor(Re(b))) : [], p = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(b) {
      const w = f.indexOf(b - 1);
      return w >= 0 ? w + 1 : null;
    }
  } : null, v = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Map(), m = {
    schema: `${s.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: p,
    loadPage(b) {
      const w = c.get(b);
      if (!w) return Promise.resolve(null);
      let h = v.get(b);
      return h || (h = n(w).then(async (k) => k.ok ? Ai(Rs(await k.json())) : null).catch(() => null), v.set(b, h)), h;
    },
    loadMath(b) {
      let w = y.get(b);
      return w || (w = n(`${r}/${b.replace(/^\/+/, "")}`).then(async (h) => h.ok ? h.text() : null).catch(() => null), y.set(b, w)), w;
    },
    async loadFont(b) {
      const w = await n(b.url);
      if (!w.ok) throw new Error(`字体 HTTP ${w.status}`);
      return w.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: m };
}
function Rd(e, t = fetch) {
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
function Ni(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const Is = /* @__PURE__ */ new Set();
async function Id(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (Is.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), Is.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function _i(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (s) => ({ font: s, ok: await Id(s, t) })));
  return !!n && r.every(({ font: s, ok: a }) => a || s.family !== n);
}
function Ad() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const Nd = 5e3, _d = 360;
function Li() {
  try {
    const e = vs.fetchProtected;
    return {
      apiPrefix: vs.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? Ro(t) : t, n))
    };
  } catch {
    return null;
  }
}
function Ld(e, t) {
  const [n, r] = N({ status: "idle" }), [o, s] = N(0), a = A(Ad()).current, i = A(Li()).current;
  D(() => {
    if (!a && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (a) {
        const v = await Td(a);
        d = v ? Rd(v) : null;
      } else {
        const v = await jr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!v.source) {
          if (u) {
            const y = xd.has(v.reason || "");
            r((m) => m.status === "generating" || y ? { status: "generating" } : { status: "unavailable", reason: v.reason || "not_kept", generate: v.generate });
          }
          return;
        }
        d = v.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, p = await _i(f.fonts, (v) => f.loadFont(v));
      if (u) {
        if (!p) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: Ni(f.fonts) });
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
      if (u += 1, u > _d) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      jr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), s((p) => p + 1));
      }).catch(() => {
      });
    }, Nd);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const Cd = 3e3, $d = ["erase", "tables"];
function Dd(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function Od(e) {
  return !!(e && e.fonts.length && $d.every((t) => e.features.has(t)));
}
async function Fd(e, { signal: t, waitMs: n = Cd } = {}) {
  const r = Li();
  if (!e || !r || Dd()) return null;
  const o = (async () => {
    const c = (await jr(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !Od(c) || t != null && t.aborted ? null : await _i(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: Ni(c.fonts) } : null;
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
const Ln = {
  regions: null,
  metadata: null
};
function zd(e) {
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
    switchSessionMode: p,
    jobRefreshRevision: v,
    sessionEpochRef: y,
    closingRef: m,
    activeLoadAbortRef: b
  } = e, [w, h] = N(""), [k, S] = N(""), [P, T] = N(null), [I, M] = N(null), [L, x] = N(null), [E, R] = N(!1), [C, O] = N(""), [W, ae] = N([]), [ne, oe] = N(!1), [he, X] = N(() => ({
    source: null,
    translated: null
  })), [G, ve] = N(
    Ln
  ), [H, F] = N({
    loading: !0,
    percent: 4,
    text: ft.boot,
    stage: "progress",
    failed: !1
  });
  return D(() => {
    const V = new AbortController(), me = y.current.value, se = yd({
      sessionEpochRef: y,
      closingRef: m,
      abort: V,
      sessionEpoch: me
    });
    b.current = V;
    const le = et();
    if (m.current)
      return V.abort(), () => {
        b.current === V && (b.current = null);
      };
    let ie = !1;
    function B(re, ge) {
      se.markFailed(), oe(!0), F({
        loading: !1,
        percent: 100,
        text: re,
        stage: "failed",
        failed: !0
      }), Br({ percent: 100, text: ge, stage: "failed" });
    }
    function Z() {
      R(!0), ie || oe(!0), F({
        loading: !1,
        percent: 100,
        text: ft.ready,
        stage: "ready",
        failed: !1
      }), Br({ percent: 100, text: ft.ready, stage: "ready" });
    }
    function J() {
      return l != null && l.documentId ? xs(
        l.documentId,
        l.revision
      ) : Ou() ? Fu : le.resolveResourceUrl(Dr(r));
    }
    async function ce() {
      var Q;
      let re = { activeJobId: "", activeVersionId: "" };
      try {
        const be = await ((Q = le.fetchDocument) == null ? void 0 : Q.call(le, r));
        be && (re = dd(be));
      } catch {
      }
      const ge = fd({
        link: re,
        rejectedDocumentJobId: s,
        hasCommittedSource: !!l
      });
      if (ge.kind === "follow-active-job") {
        if (se.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: ge.jobId
        }), ge.activeVersionId ? (l || u({
          type: "committed-source",
          documentId: r,
          revision: ge.activeVersionId,
          sessionIdentity: c
        }), p("source")) : p("compare");
        return;
      }
      if (ge.kind === "open-committed-source") {
        if (se.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: ge.revision,
          sessionIdentity: c
        }), p("source");
        return;
      }
      const ue = J();
      if (se.isInactive()) return;
      h(ue), S(""), O(""), f(c);
      const U = await Ur({
        url: ue,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: se,
        setBoot: F
      });
      if (!se.isInactive()) {
        if (!U) {
          B("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        T(U), Z();
      }
    }
    async function pe() {
      var Ke;
      const re = !l, ge = !!(re && le.loadSessionSnapshot && le.loadReaderOptionalArtifacts), ue = ge ? le.loadReaderOptionalArtifacts(t) : null, U = await ((Ke = le.loadSessionSnapshot) == null ? void 0 : Ke.call(le, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: re && !ge
      })), Q = U ? {
        jobPayload: U.sourcePayload,
        manifestPayload: U.manifestPayload,
        readerMetadata: U.readerMetadata,
        regionsPayload: U.regions,
        readerErrors: U.readerErrors
      } : await le.loadReaderPayload(t, {
        includeOptionalArtifacts: re
      });
      if (se.isInactive()) return;
      let be = null;
      if (n && !r)
        if (U && U.linkedDocument !== void 0)
          be = U.linkedDocument;
        else {
          try {
            be = await le.fetchDocumentByJobId(ks, t);
          } catch {
          }
          if (se.isInactive()) return;
        }
      const $e = sd(Q.jobPayload) || `${(be == null ? void 0 : be.document_id) || ""}`.trim();
      $e && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: $e
      });
      const ze = hd({
        payloadDocumentId: $e,
        linkedActiveJobId: `${(be == null ? void 0 : be.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(be == null ? void 0 : be.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (ze.kind === "restore-committed-source") {
        if (se.isInactive()) return;
        u({
          type: "committed-source",
          documentId: ze.documentId,
          revision: ze.revision,
          sessionIdentity: c
        }), p("source");
        return;
      }
      const Ne = le.resolveReaderSourcePdf(Q.manifestPayload), je = le.resolveReaderTranslatedPdfUrl(Q.jobPayload, Q.manifestPayload), We = typeof Ne == "string" ? Ne : le.resolveReaderArtifactUrl(Ne), Ve = r || $e, nt = l != null && l.documentId ? xs(
        l.documentId,
        l.revision
      ) : We || (Ve ? le.resolveResourceUrl(Dr(Ve)) : ""), Ye = l ? "" : je || "";
      h(nt || ""), S(Ye), O(id(Q.jobPayload, t)), d({
        jobPayload: Q.jobPayload || null,
        manifestPayload: Q.manifestPayload || null,
        sessionIdentity: c
      });
      let rt = null;
      const Ge = () => (rt = Ye ? Fd(t, { signal: se.signal }) : Promise.resolve(null), bd({
        sourceFinal: nt || "",
        translatedFinal: rt.then((ye) => ye ? "" : Ye),
        fence: se,
        setBoot: F
      })), dt = !!(nt || Ye), Le = ue && dt ? Ge() : null;
      Le == null || Le.catch(() => {
      });
      const Be = (ye) => {
        se.isInactive() || (ae(l ? [] : di(ye.regionsPayload)), X(l ? { source: null, translated: null } : Zl(ye.readerMetadata)), ve(l ? Ln : ye.readerErrors ?? Ln), oe(!0));
      };
      if (ue ? (ie = !0, ue.then(Be)) : Be(Q), !dt) {
        B(ft.failed, ft.failed);
        return;
      }
      const He = await (Le ?? Ge());
      if (He.status !== "inactive") {
        if (He.status === "incomplete") {
          B("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        T(He.sourceBytes), M(He.translatedBytes), x(await rt ?? null), Z();
      }
    }
    async function Y() {
      R(!1), T(null), M(null), x(null), ae([]), oe(!1), X({ source: null, translated: null }), ve(Ln), er(F, 8, ft.metadata, "metadata");
      try {
        if (a) {
          await ce();
          return;
        }
        if (!t) {
          B(ft.failed, ft.failed);
          return;
        }
        await pe();
      } catch (re) {
        if (se.isClosedOrStale() || (re == null ? void 0 : re.name) === "AbortError") return;
        se.markFailed();
        const ge = Number(re == null ? void 0 : re.status), ue = `${(re == null ? void 0 : re.reason) || ""}`, U = gd({ status: ge, reason: ue, sessionJobId: t });
        if (U && (await vd({
          apiPrefix: ks,
          documentId: U,
          expiredJobId: t
        }) || se.isClosedOrStale()))
          return;
        if (md({
          status: ge,
          reason: ue,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), p("source");
          return;
        }
        const Q = re instanceof Error ? re.message : ft.failed;
        B(Q, Q);
      }
    }
    return Y(), () => {
      V.abort(), b.current === V && (b.current = null);
    };
  }, [t, r, o, s, a, i, l, v, n, c, u, d, f, p]), {
    sourceUrl: w,
    translatedUrl: k,
    sourceFile: P,
    translatedFile: I,
    translatedLayout: L,
    assetsReady: E,
    title: C,
    regions: W,
    regionsSettled: ne,
    readerMetadata: he,
    readerErrors: G,
    boot: H
  };
}
function Bd() {
  const e = A(!1), t = A(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: s } = rd(), a = A({ identity: "", value: 0 });
  a.current.identity !== s && (a.current = {
    identity: s,
    value: a.current.value + 1
  }, e.current = !1);
  const i = A(s), c = A(""), l = A(""), u = A(() => {
  }), d = _(() => u.current(), []), f = od({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: s,
    sessionIdentityRef: i,
    documentIdRef: c,
    sessionJobIdRef: l,
    switchToSourceMode: d
  }), {
    sessionJobId: p,
    documentId: v,
    sourceOnly: y,
    sourceViewOnly: m
  } = f, { mode: b, setMode: w, switchSessionMode: h } = ud(m);
  u.current = () => {
    h("source");
  }, i.current = s, c.current = v, l.current = p;
  const k = cd({
    sessionJobId: p,
    sessionIdentity: s,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: a,
    closingRef: e
  }), {
    scopedJobPayload: S,
    scopedManifestPayload: P,
    jobStatus: T,
    jobTerminal: I,
    jobRefreshRevision: M,
    refreshJobArtifacts: L,
    refreshJobStatus: x
  } = k, E = zd({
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
    publishPayload: k.publishPayload,
    clearPayload: k.clearPayload,
    switchSessionMode: h,
    jobRefreshRevision: M,
    sessionEpochRef: a,
    closingRef: e,
    activeLoadAbortRef: t
  }), R = _(() => {
    var O;
    e.current = !0, (O = t.current) == null || O.abort();
  }, []), C = K(
    () => ({
      fetchProtected: et().fetchProtected,
      jobId: p,
      jobPayload: S,
      manifestPayload: P,
      sourceUrl: E.sourceUrl,
      translatedUrl: E.translatedUrl,
      sourceOnly: m
    }),
    [p, S, P, E.sourceUrl, E.translatedUrl, m]
  );
  return {
    jobId: p,
    jobStatus: T,
    workflow: `${(S == null ? void 0 : S.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: I,
    documentId: v,
    sessionIdentity: s,
    sourceOnly: y,
    mode: b,
    setMode: w,
    sourceUrl: E.sourceUrl,
    translatedUrl: E.translatedUrl,
    sourceFile: E.sourceFile,
    translatedFile: E.translatedFile,
    translatedLayout: E.translatedLayout,
    assetsReady: E.assetsReady,
    boot: E.boot,
    title: E.title,
    regions: E.regions,
    regionsSettled: E.regionsSettled,
    readerMetadata: E.readerMetadata,
    readerErrors: E.readerErrors,
    download: C,
    refreshJobArtifacts: L,
    refreshJobStatus: x,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: R
  };
}
const Hd = 160, Ud = 8, jd = 0;
function Wd() {
  const e = A(null), [t, n] = N(null), [r, o] = N(jd), s = _((a) => {
    e.current = a, n(a);
  }, []);
  return D(() => {
    const a = t;
    if (!a || typeof ResizeObserver > "u")
      return;
    const i = (l) => {
      !Number.isFinite(l) || l < Hd || o((u) => Math.abs(u - l) < Ud ? u : l);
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
function Kd(e) {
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
const yr = { source: 0, translated: 0 };
function qd(e, t) {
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
    pages: yr
  })), [p, v] = N(() => ({ identity: l, tick: 0 })), y = d.identity === l ? d.pages : yr, m = p.identity === l ? p.tick : 0, b = Kd({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!s,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: w } = b, h = _((x, E) => {
    u.current === l && f((R) => {
      const C = R.identity === l ? R.pages : yr;
      return C[E] === x && R.identity === l ? R : {
        identity: l,
        pages: { ...C, [E]: x }
      };
    });
  }, [l]), k = A(null), S = _(() => {
    k.current && clearTimeout(k.current);
    const x = l;
    k.current = setTimeout(() => {
      k.current = null, u.current === x && v((E) => ({
        identity: x,
        tick: E.identity === x ? E.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  D(() => (k.current && (clearTimeout(k.current), k.current = null), f((x) => x.identity === l && x.pages.source === 0 && x.pages.translated === 0 ? x : { identity: l, pages: { source: 0, translated: 0 } }), v((x) => x.identity === l && x.tick === 0 ? x : { identity: l, tick: 0 }), () => {
    k.current && (clearTimeout(k.current), k.current = null);
  }), [l]);
  const P = K(
    () => Math.max(y.source, y.translated),
    [y]
  ), T = w === "translated" ? y.translated : y.source || y.translated, I = t == null ? void 0 : t.userZoom, M = t == null ? void 0 : t.shellWidth, L = `${l}-${m}-${I}-${n}-${y.source}-${y.translated}-${M}`;
  return {
    ...b,
    numPagesByPane: y,
    hudNumPages: P,
    primaryNumPages: T,
    metricsTick: m,
    onNumPages: h,
    onMetrics: S,
    rowSyncRevision: L
  };
}
const Me = "data-reader-page", xe = "data-reader-pane", cr = "data-natural-height", Ci = "reader-react-root", $i = "reader-react-grid", Di = "reader-react-scroll-shell", nn = "reader-react-pdf-pane", Oi = "reader-react-pdf-page", tr = "reader-react-pdf-page-placeholder", No = "reader-react-pdf-page-slot";
function nr(e, t) {
  const n = e != null ? `[${Me}="${e}"]` : `[${Me}]`;
  return t ? `${n}[${xe}="${t}"]` : n;
}
function _o() {
  return `.${No}[${Me}]`;
}
function rr(e) {
  return Number(e.getAttribute(Me));
}
const Fi = 0.25, or = 1, Vd = 0.05, Nn = 0.5, Xd = 16, Jd = 8, zi = Xd + Jd, Yd = 720;
function Kt() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Bi(e) {
  return Number.isFinite(e) && e < Yd;
}
function jt(e, t = Number.POSITIVE_INFINITY) {
  return Bi(t) && (e === "source" || e === "translated") ? or : Nn;
}
function gt(e) {
  return Number.isFinite(e) ? Math.min(or, Math.max(Fi, e)) : Nn;
}
function xn(e, t) {
  const n = gt(Number(e) + t * Vd);
  return Math.round(n * 100) / 100;
}
function Gd(e) {
  return Math.round(gt(e) * 100);
}
function Hi(e) {
  const n = (Number(e) || 0) - zi;
  return Math.max(160, Math.floor(n));
}
function Zd(e, t = Nn) {
  const n = gt(t);
  return Hi((Number(e) || 0) * n);
}
function Qd(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${xe}]`)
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
const ef = 8;
function tf(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < ef ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Ui = 200, Lo = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], As = "wove";
function nf(e) {
  var t;
  return (t = Lo.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const rf = 960;
function of(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function sf(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < rf ? "off" : e;
}
function hn(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function af(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Ns(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), s = af(hn(e, n) + t, n);
  return Math.min(o, Math.max(1, s));
}
const cf = [
  "markdown",
  "annotations"
], lf = cf;
function ji(e) {
  return lf.includes(e);
}
const uf = "retainpdf:reader:view:v1:", _s = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), df = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function Wi() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Wr(e) {
  return `${e || ""}`.trim();
}
function ff({
  documentId: e,
  jobId: t
}) {
  const n = Wr(e);
  if (n) return `document:${n}`;
  const r = Wr(t);
  return r ? `job:${r}` : "";
}
function Ki(e) {
  const t = Wr(e);
  return t ? `${uf}${t}` : "";
}
function hf(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function mf(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!_s.has(t) || !_s.has(n) || t === n))
    return { left: t, right: n };
}
function pf(e) {
  return e === null ? null : ji(e) ? e : void 0;
}
function gf(e) {
  return df.has(e) ? e : void 0;
}
function qi(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = hf(t.anchor), r = Number(t.zoom), o = gf(t.mode), s = of(t.spread), a = nf(t.bookPaper), i = mf(t.splitLayout), c = pf(t.assistantPanel);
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
function Fe(e, t = Wi()) {
  const n = Ki(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? qi(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function At(e, t, n = Wi()) {
  const r = Ki(e);
  if (!r || !n) return null;
  const o = Fe(e, n), s = qi({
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
function yf(e, t, n = "") {
  var f;
  const [r, o] = N(() => {
    var p;
    return ((p = Fe(n)) == null ? void 0 : p.zoom) ?? jt(e, Kt());
  }), s = A(r), a = A(n);
  s.current = r;
  const i = A(1), c = A(((f = Fe(n)) == null ? void 0 : f.zoom) !== void 0);
  D(() => {
    var y;
    if (a.current === n) return;
    a.current = n;
    const p = (y = Fe(n)) == null ? void 0 : y.zoom;
    c.current = p !== void 0;
    const v = p ?? jt(e, Kt());
    i.current = 1, s.current = v, o(v);
  }, [e, n]), D(() => {
    if (c.current) return;
    const p = jt(e, Kt()), v = s.current;
    Math.abs(p - v) < 5e-4 || (i.current = 1, s.current = p, o(p));
  }, [e]);
  const l = _((p, v) => {
    const y = gt(p), m = s.current;
    Math.abs(y - m) < 5e-4 || (i.current = (v == null ? void 0 : v.keepScroll) === !1 ? 1 : y / (m || 1), s.current = y, c.current = !0, At(a.current, { zoom: y }), o(y));
  }, []), u = _((p) => {
    l(xn(s.current, p));
  }, [l]), d = _((p) => {
    l(jt(p));
  }, [l]);
  return _e(() => {
    const p = i.current;
    Math.abs(p - 1) < 1e-3 || (i.current = 1, Qd(t == null ? void 0 : t.current, p));
  }, [r, t]), { userZoom: r, onZoomChange: l, stepZoom: u, resetZoom: d };
}
function bf(e, t) {
  const [n, r] = N(() => {
    var u;
    return ((u = Fe(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = A(n === "off" ? "cover" : n), s = A(e), a = A(n);
  a.current = n;
  const i = A(t);
  i.current = t, D(() => {
    var d;
    if (s.current === e) return;
    s.current = e;
    const u = ((d = Fe(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const c = _((u) => {
    var d;
    u !== a.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), a.current = u, At(s.current, { spread: u }), r(u));
  }, []), l = _(() => {
    c(a.current === "off" ? o.current : "off");
  }, [c]);
  return { spread: n, setSpread: c, toggleSpread: l };
}
const wf = 160, vf = 3e-3, Ls = 50, kf = 16, Sf = 800;
function Tf(e, t = 0) {
  const n = t === 1 ? kf : t === 2 ? Sf : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Ls, Math.min(Ls, r));
  return Math.exp(-o * vf);
}
function Ef(e, t, n = 0) {
  return gt(e * Tf(t, n));
}
function xf(e) {
  return Math.round(gt(e) * 100) / 100;
}
function Pf(e, t, n) {
  const r = gt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return gt(t) / r;
  const s = (o + zi) / r;
  return Hi(s * gt(t)) / o;
}
function Mf(e) {
  return Array.from(e.querySelectorAll(_o()));
}
function Rf(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function If(e, t, n) {
  let r = null;
  for (const a of Mf(e)) {
    const i = a.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = Rf(i, t, n);
    if ((!r || c < r.distance) && (r = { el: a, rect: i, distance: c }), c === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: s } = r;
  return {
    page: o.getAttribute(Me) || "",
    pane: o.getAttribute(xe) || "",
    fracX: (t - s.left) / s.width,
    fracY: (n - s.top) / s.height,
    clientX: t,
    clientY: n,
    pageWidth: s.width
  };
}
function Af(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function Vi(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${_o()}[${Me}="${t.page}"][${xe}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, s = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(s) >= 0.5 && (Af(n, e).scrollLeft += s);
}
function Nf(e, t, n, r) {
  const o = e.querySelector(`.${$i}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const s = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - s.left}px ${r - s.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function sn(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const _f = 600, Lf = 1e3;
function Cf(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const s = new r.ResizeObserver(() => {
    o || Vi(e, t);
  });
  s.observe(n);
  const a = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, a, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), Lf);
  function l() {
    if (!o) {
      o = !0, s.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, a, { capture: !0 });
    }
  }
  return l;
}
function $f(e, t, n) {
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
      const d = xf(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        sn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        a.current === f && (a.current = null, sn(f.grid));
      }, _f), a.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var p, v;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = s.current;
      if (!d) {
        (p = i.current) == null || p.call(i), i.current = null;
        const y = a.current;
        y && (y.fallback && clearTimeout(y.fallback), a.current = null, sn(y.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: If(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, s.current = d;
      }
      d.target = Ef(d.target, u.deltaY, u.deltaMode);
      const f = Pf(d.start, d.target, ((v = d.anchor) == null ? void 0 : v.pageWidth) ?? 0);
      d.grid = Nf(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, wf);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = s.current;
      s.current = null, u != null && u.timer && clearTimeout(u.timer), sn((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), _e(() => {
    var l;
    const c = a.current;
    c && (a.current = null, c.fallback && clearTimeout(c.fallback), sn(c.grid), !(!e || !c.anchor) && (Vi(e, c.anchor), (l = i.current) == null || l.call(i), i.current = Cf(e, c.anchor)));
  }, [t, e]);
}
function Df(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = A(t), s = A(n), a = A(r);
  return o.current = t, s.current = n, a.current = r, { setModeKeepingPage: _((c) => {
    c !== o.current && (a.current(), s.current(c));
  }, []) };
}
const Co = 56;
function Xi(e, t = Co) {
  return e.getBoundingClientRect().top + t;
}
function Ji(e, t) {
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
  const o = rr(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const s = n.getBoundingClientRect(), a = s.height > 0 ? s.height : 1, i = Math.min(1, Math.max(0, (t - s.top) / a));
  return { el: n, page: o, fraction: i };
}
function qt(e, t, n = Co) {
  if (!e)
    return null;
  const r = nr(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const a = Xi(e, n), i = Ji(o, a);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Nt(e, t, n = "auto", r, o = Co) {
  if (!e || !t)
    return !1;
  const s = Math.max(1, Math.floor(Number(t.page) || 1)), a = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(nr(s, r))), i || (i = e.querySelector(nr(s))), !i)
    return !1;
  const c = e.getBoundingClientRect(), l = i.getBoundingClientRect();
  if (c.height <= 0 || l.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = l.height > 0 ? l.height : i.offsetHeight, d = e.scrollTop + (l.top - c.top), f = Math.max(0, d + a * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function Of(e, t, n = "smooth", r) {
  return Nt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function Kr(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let s = !1, a = !1;
  const i = [], c = () => {
    var u;
    if (s) return;
    Nt(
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
function Ff(e, t, n) {
  return Kr(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function Yi(e, t) {
  if (!Number.isFinite(e))
    return 1;
  const n = Math.max(1, Math.floor(e));
  return !Number.isFinite(t) || t <= 0 ? n : Math.min(t, n);
}
function Ze(e) {
  return {
    page: Math.max(1, Math.floor(Number(e.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(e.fraction) || 0))
  };
}
function zf(e, t, n = !0, r = "", o) {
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
    const d = nr(void 0, o), f = () => {
      if (c) return;
      const y = Array.from(i.querySelectorAll(d));
      if (!y.length)
        return;
      const m = Xi(i), b = Ji(y, m);
      b && a(b.page);
    }, p = () => {
      c || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, v = () => {
      if (c) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        l = setTimeout(v, 120);
        return;
      }
      f(), i.addEventListener("scroll", p, { passive: !0 });
    };
    return v(), () => {
      c = !0, l && clearTimeout(l), u && cancelAnimationFrame(u), i.removeEventListener("scroll", p);
    };
  }, [e, t, n, r, o]), s;
}
const Bf = `canvas, .react-pdf__Page, .${Oi}, .${tr}`, Cs = /* @__PURE__ */ new WeakMap();
function Hf(e) {
  const t = Number(e.getAttribute(cr));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = Cs.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(Bf), Cs.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function Uf(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function jf(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(_o()).forEach((r) => {
    const o = rr(r);
    if (!Number.isFinite(o) || o < 1) return;
    const s = Hf(r);
    if (s <= 0) return;
    const a = t.get(o) || { height: 0, count: 0 };
    a.height = Math.max(a.height, s), a.count += 1, t.set(o, a);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function Wf(e, t, n = "", r) {
  const [o, s] = N(() => /* @__PURE__ */ new Map()), a = A(o), i = A(r);
  return i.current = r, _e(() => {
    if (!t) {
      a.current.size !== 0 && (a.current = /* @__PURE__ */ new Map(), s(a.current));
      return;
    }
    let c = !1, l = 0, u = !1, d = !1;
    const f = () => {
      var S;
      if (c) return;
      const h = e.current;
      if (!h) return;
      const k = jf(h);
      Uf(a.current, k) || (a.current = k, s(k)), u && !d && (d = !0, (S = i.current) == null || S.call(i));
    }, p = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    p();
    const v = window.setTimeout(p, 100), y = window.setTimeout(() => {
      u = !0, p();
    }, 300), m = window.setTimeout(p, 700), b = e.current;
    let w = null;
    return b && typeof ResizeObserver < "u" && (w = new ResizeObserver(() => p()), w.observe(b)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(v), window.clearTimeout(y), window.clearTimeout(m), w == null || w.disconnect();
    };
  }, [e, t, n]), o;
}
const Kf = [0, 48, 140, 320, 560], qf = 700, Vf = [80, 200, 400], Xf = 500, Jf = 50, Yf = /* @__PURE__ */ new Set([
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
]), Gf = 180, $s = [0, 48, 140, 320, 700, 1200];
function Zf(e, t) {
  var E;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: s = "",
    restoreReady: a = !0
  } = t, i = A(
    ((E = Fe(s)) == null ? void 0 : E.anchor) || { page: 1, fraction: 0 }
  ), c = A(null), l = A(!1), u = A(r), d = A(null), f = A(null), p = A(null), v = A(null), y = A(s), m = A(""), b = A(n);
  b.current = n;
  const w = _(() => {
    var R;
    (R = d.current) == null || R.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), h = _(() => {
    !l.current && c.current == null || (w(), p.current != null && (clearTimeout(p.current), p.current = null), c.current = null, l.current = !1);
  }, [w]), k = _((R = !1) => {
    v.current != null && (clearTimeout(v.current), v.current = null);
    const C = () => {
      v.current = null, At(y.current, {
        anchor: Ze(i.current)
      });
    };
    R ? C() : v.current = setTimeout(C, Gf);
  }, []), S = _((R) => {
    i.current = Ze(R), c.current = null, p.current != null && clearTimeout(p.current), p.current = setTimeout(() => {
      p.current = null, l.current = !1;
    }, Jf);
  }, []);
  D(() => {
    if (!o)
      return;
    let R = !1, C = null, O = null, W = null;
    const ae = () => {
      if (R) return;
      const ne = e.current;
      if (!ne) {
        W = setTimeout(ae, 50);
        return;
      }
      C = ne, O = () => {
        if (l.current)
          return;
        const oe = qt(C, b.current);
        oe && (i.current = oe, k());
      }, C.addEventListener("scroll", O, { passive: !0 }), l.current || O();
    };
    return ae(), () => {
      R = !0, W != null && clearTimeout(W), C && O && C.removeEventListener("scroll", O);
    };
  }, [o, r, n, e, k]), D(() => {
    if (!o) return;
    const R = e.current;
    if (!R) return;
    const C = (O) => {
      O.metaKey || O.ctrlKey || O.altKey || Yf.has(O.key) && h();
    };
    return R.addEventListener("wheel", h, { passive: !0 }), R.addEventListener("touchmove", h, { passive: !0 }), window.addEventListener("keydown", C), () => {
      R.removeEventListener("wheel", h), R.removeEventListener("touchmove", h), window.removeEventListener("keydown", C);
    };
  }, [o, e, h]), _e(() => {
    var C;
    if (y.current === s) return;
    k(!0), w(), p.current != null && (clearTimeout(p.current), p.current = null), y.current = s, m.current = "";
    const R = (C = Fe(s)) == null ? void 0 : C.anchor;
    i.current = R ? Ze(R) : { page: 1, fraction: 0 }, c.current = null, l.current = !!s, u.current = r;
  }, [s, r, k, w]), D(() => {
    var C;
    if (!o || !a || !s || m.current === s) return;
    m.current = s;
    const R = Ze(
      ((C = Fe(s)) == null ? void 0 : C.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = R, c.current = R, l.current = !0, w(), d.current = Kr(
      () => e.current,
      R,
      {
        behavior: "auto",
        pane: b.current,
        delaysMs: $s,
        onDone: () => S(R)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(R);
    }, Math.max(...$s) + 160), () => w();
  }, [o, a, s, e, S, w]), D(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, w();
      return;
    }
    const R = c.current ? Ze(c.current) : Ze(i.current);
    return l.current = !0, c.current = R, i.current = R, w(), d.current = Kr(
      () => e.current,
      R,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Kf,
        onDone: () => S(R)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(R);
    }, qf), () => {
      w();
    };
  }, [r, o, n, e, S, w]), D(() => () => {
    w(), p.current != null && (clearTimeout(p.current), p.current = null), k(!0);
  }, [w, k]);
  const P = _(() => {
    const R = qt(
      e.current,
      b.current
    );
    return Ze(R || i.current);
  }, [e]), T = _(() => {
    l.current = !0;
    const R = qt(
      e.current,
      b.current
    ), C = Ze(R ?? i.current);
    return i.current = C, c.current = C, k(), C;
  }, [e, k]), I = _((R, C, O) => {
    const W = O || b.current, ae = Yi(R, C || 1), ne = { page: ae, fraction: 0 };
    i.current = ne, l.current = !0, c.current = ne, k(), w(), Of(e.current, ae, "smooth", W), d.current = Ff(
      () => e.current,
      ae,
      {
        behavior: "auto",
        pane: W,
        delaysMs: Vf,
        onDone: () => S(ne)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(ne);
    }, Xf);
  }, [e, S, w, k]), M = _(() => Ze(i.current), []), L = _(() => l.current, []), x = _(() => {
    if (!l.current || !c.current)
      return;
    const R = Ze(c.current);
    Nt(
      e.current,
      R,
      "auto",
      b.current
    );
  }, [e]);
  return {
    lockFromShell: P,
    beginModeSwitch: T,
    goToPage: I,
    getAnchor: M,
    isRestoring: L,
    repinIfRestoring: x
  };
}
function Qf(e, t) {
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
function Gi(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), s = `j:${r}:d:${o}`;
  return t == null ? `${s}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${s}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const eh = [0, 80, 200, 400, 800], th = 120, nh = 400;
function rh(e, t, n) {
  const { enabled: r, numPages: o, goToPage: s, resolveBlockPage: a, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = A(s);
  d.current = s;
  const f = A(a);
  f.current = a;
  const p = A(i);
  p.current = i;
  const v = A(n);
  v.current = n, D(() => {
    var k, S;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const y = Bu(), m = Qf(y, f.current);
    if (m == null && (y != null && y.blockId) && !u) return;
    const b = Gi(y, m, { jobId: c, documentId: l });
    if (t.current === b)
      return;
    if (m == null) {
      t.current = b, (k = v.current) == null || k.call(v);
      return;
    }
    t.current = b, y && ((S = p.current) == null || S.call(p, y, m));
    const w = [];
    let h = 0;
    for (const P of eh)
      h = Math.max(h, P), w.push(
        setTimeout(() => {
          d.current(m);
        }, P)
      );
    return w.push(
      setTimeout(() => {
        var P;
        (P = v.current) == null || P.call(v);
      }, h + th)
    ), () => {
      for (const P of w) clearTimeout(P);
    };
  }, [r, o, c, l, t, u]);
}
function oh(e) {
  var s;
  const t = globalThis.window;
  if (!t || typeof ((s = t.history) == null ? void 0 : s.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function sh(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: s,
    syncDebounceMs: a = nh,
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
    const p = setTimeout(() => {
      var b;
      const v = ((b = globalThis.location) == null ? void 0 : b.search) || "", y = Gl(v, o, u.current);
      if (f.current = o, y === null) return;
      const m = `${new URLSearchParams(y).get("block_id") || ""}`.trim();
      t.current = Gi(
        { blockId: m },
        o,
        { jobId: i, documentId: c }
      ), (d.current || oh)(y);
    }, a);
    return () => clearTimeout(p);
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
function ah(e) {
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
  rh(s, t, o), sh(e, t, n);
}
const an = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function ih(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function Ds(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function Zi(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = Ds(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = Ds(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function ch(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = Zi(r, t, n);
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
function lh(e) {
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
function uh(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function dh(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function fh(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function hh(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Os = [250, 500, 1e3, 2e3, 4e3], br = [80, 160, 320, 640, 1e3, 1500], Fs = [250, 500, 1e3, 2e3, 4e3, 5e3];
function qr(e, t) {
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
function $o(e) {
  return ru(e) ? `${e.code || ""}`.trim() : "";
}
function Cn(e, t) {
  const n = $o(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function mh(e, t, n, r, o) {
  let s = null;
  for (let a = 0; ; a += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (Zi(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      s = ou(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      s = c;
      const l = $o(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = br[Math.min(a, br.length - 1)];
    if (await qr(i, r), a >= br.length + 2) throw s;
  }
}
function ph({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, s] = N(an), a = A(o), i = A("");
  a.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = En(l) ? l : "";
  return D(() => {
    if (!n || !c) {
      i.current = "", a.current = an, s(an);
      return;
    }
    const d = r === void 0 ? xi() : r, f = i.current === c;
    if (i.current = c, !d) {
      const h = {
        ...f ? a.current : an,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      a.current = h, s(h);
      return;
    }
    const p = new AbortController();
    let v = !1;
    const y = {
      ...f ? a.current : an,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    a.current = y, s(y);
    const m = (h) => {
      p.signal.aborted || s((k) => {
        const S = h(k);
        return a.current = S, S;
      });
    }, b = async () => {
      let h = 0;
      for (; !p.signal.aborted; )
        try {
          const k = await d.fetchLayout(c, { signal: p.signal });
          v = !0, m((S) => ({
            ...S,
            layoutByPage: ih(k),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (k) {
          if ((k == null ? void 0 : k.name) === "AbortError") return;
          const S = $o(k);
          if (!(S === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !S)) {
            m((T) => ({
              ...T,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: Cn(k, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            m((T) => ({
              ...T,
              connection: "terminal",
              jobStatus: l,
              error: ""
            }));
            return;
          }
          m((T) => ({
            ...T,
            connection: "connecting",
            jobStatus: l,
            error: Cn(k, "正在等待 OCR 版面数据")
          })), await qr(Os[Math.min(h, Os.length - 1)], p.signal).catch(() => {
          }), h += 1;
        }
    };
    return (async () => {
      if (await b(), !v || p.signal.aborted) return;
      let h = 0;
      for (; !p.signal.aborted; ) {
        u || m((k) => ({
          ...k,
          connection: k.lastSeq > 0 ? "reconnecting" : "connecting",
          jobStatus: l,
          // 保留已有错误：首页还没提交（lastSeq 为 0）时恰恰是最容易出错的阶段，
          // 此前这里把它清成空串，UI 于是一直显示「连接中」，用户看到的是
          // "正在努力"，实际可能已经在反复失败。
          error: k.error
        }));
        try {
          await d.streamEvents(c, {
            afterSeq: a.current.lastSeq,
            signal: p.signal,
            onEvent: async (k) => {
              if (k.seq <= a.current.lastSeq) return;
              let S;
              try {
                S = await mh(
                  c,
                  k,
                  a.current,
                  p.signal,
                  d
                );
              } catch (P) {
                if ((P == null ? void 0 : P.name) === "AbortError" || p.signal.aborted) throw P;
                m((T) => ({
                  ...T,
                  lastSeq: Math.max(T.lastSeq, k.seq),
                  error: Cn(P, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              m((P) => {
                const T = ch(P, k, S);
                return u ? {
                  ...T,
                  connection: "terminal",
                  jobStatus: l
                } : {
                  ...T,
                  jobStatus: l
                };
              }), h = 0;
            }
          });
        } catch (k) {
          if ((k == null ? void 0 : k.name) === "AbortError" || p.signal.aborted) return;
          m((S) => ({
            ...S,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: Cn(k, "实时译文连接已中断，正在重连")
          }));
        }
        if (p.signal.aborted) return;
        if (u) {
          m((k) => ({
            ...k,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await qr(Fs[Math.min(h, Fs.length - 1)], p.signal).catch(() => {
        }), h += 1;
      }
    })(), () => p.abort();
  }, [n, r, c, u]), o;
}
function gh(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const s of r) {
    const a = s || {}, i = `${a.value ?? ""}`.trim(), c = Number(a.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function yh(e, t = !0) {
  const [n, r] = N(() => /* @__PURE__ */ new Map());
  return D(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const s = et().fetchRevisionGroups;
    if (!s) return;
    let a = !1;
    return s(o).then((i) => {
      !a && i && r(gh(i));
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]), n;
}
const bh = 4500;
function wh(e) {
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
const vh = /* @__PURE__ */ new Set(["book", "translate"]);
function Qi(e) {
  return !!(e.jobId && e.sourceUrl && vh.has(e.workflow));
}
function kh(e) {
  return !!(Qi(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function Sh() {
  const e = Bd(), t = Qi({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = kh({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = A({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !En(o) && (r.current.running = !0);
  const s = ph({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: a, shellEl: i, shellWidth: c, bindShell: l } = Wd(), u = yh(e.jobId, !e.sourceOnly), d = ff({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: p, onZoomChange: v } = yf(e.mode, a, d);
  $f(i, p, v);
  const y = qd(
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
    { userZoom: p, shellWidth: c, identityKey: f }
  ), m = A(null), { spread: b, toggleSpread: w } = bf(d, () => {
    var G;
    return (G = m.current) == null ? void 0 : G.call(m);
  }), h = sf(b, y.compareMode, c), k = h === "off" ? e.mode : `${e.mode}:${h}`, {
    beginModeSwitch: S,
    goToPage: P,
    repinIfRestoring: T
  } = Zf(a, {
    primaryPane: y.primaryPane,
    mode: k,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: y.primaryNumPages > 0
  });
  m.current = S, D(() => {
    T();
  }, [c, T]);
  const I = Wf(
    a,
    y.compareMode,
    y.rowSyncRevision,
    T
  ), M = zf(
    a,
    y.primaryNumPages,
    !e.boot.loading,
    `${k}-${p}-${y.metricsTick}`,
    y.primaryPane
  ), L = _((G, ve) => {
    var F, V;
    const H = Math.max(
      Number(y.hudNumPages) || 0,
      Number(y.primaryNumPages) || 0,
      Number((F = y.numPagesByPane) == null ? void 0 : F.source) || 0,
      Number((V = y.numPagesByPane) == null ? void 0 : V.translated) || 0
    );
    P(G, H, ve);
  }, [P, y.hudNumPages, y.primaryNumPages, y.numPagesByPane]), [x, E] = N(null), R = A(null), C = _((G) => {
    R.current && clearTimeout(R.current), E(G), G && (R.current = setTimeout(() => E(null), bh));
  }, []);
  D(() => () => {
    R.current && clearTimeout(R.current);
  }, []);
  const O = _((G) => {
    const ve = pr(e.regions, G);
    return ve ? bs(ve, y.primaryPane).page : null;
  }, [e.regions, y.primaryPane]), W = _((G, ve) => {
    const H = ve || y.primaryPane, F = typeof G == "object" && G ? `${G.block_id || ""}`.trim() : "", V = typeof G == "object" && G ? `${G.image_url || ""}`.trim() : "", me = typeof G == "object" && G ? G.page_idx != null ? Number(G.page_idx) + 1 : G.page != null ? Number(G.page) : null : typeof G == "number" ? G + 1 : null, se = Ql(e.regions, V, me) || pr(e.regions, F) || (typeof G == "object" ? eu(e.regions, G) : null);
    let le = se ? bs(se, H).page : null;
    le == null && (le = wh(G)), !(le == null || le < 1) && (C(se), L(le, H));
  }, [C, L, y.primaryPane, e.regions]);
  ah({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: y.hudNumPages || 0,
    currentPage: M,
    goToPage: L,
    resolveBlockPage: O,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (G) => {
      C(pr(e.regions, G.blockId));
    }
  });
  const { setModeKeepingPage: ae } = Df({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: S
  });
  D(() => {
    C(null);
  }, [f, C]);
  const ne = !e.boot.loading && !e.boot.failed, oe = K(() => ({ bindShell: l, shellEl: i, shellWidth: c, shellRef: a }), [l, i, c, a]), he = K(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), X = K(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: p,
    onZoomChange: v,
    spread: b,
    layoutSpread: h,
    toggleSpread: w,
    shell: oe,
    panes: y,
    sessionFiles: he,
    rowHeights: I,
    goToPage: L,
    activeRegion: x,
    jumpToAnchor: W,
    setModeKeepingPage: ae,
    download: e.download,
    showHud: ne,
    viewStateKey: d,
    liveTranslation: s,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, oe, y, he, I, L, x, W, ae, ne, p, v, b, h, w, d, s, n, u]);
  return K(() => ({
    ...X,
    currentPage: M
  }), [X, M]);
}
const Th = [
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
], Eh = [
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
function xh(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of Th)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function Ph(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const Mh = ".reader-notes-panel";
function ec(e) {
  return e instanceof Element ? !!e.closest(Mh) : !1;
}
function Rh(e) {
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
    enabled: p = !0
  } = e;
  D(() => {
    if (!p)
      return;
    const v = (y) => {
      var w, h;
      if (y.defaultPrevented || y.metaKey || y.ctrlKey || y.altKey || Ph(y.target) || ec(y.target))
        return;
      const m = y.key, b = xh(m);
      if (b) {
        if (b.mode) {
          if (n && b.mode !== "source")
            return;
          y.preventDefault(), r(b.mode);
          return;
        }
        if (b.action === "spread") {
          if (!d || t === "compare" || y.repeat) return;
          y.preventDefault(), d();
          return;
        }
        if (b.action === "doc-dark") {
          if (!l || y.repeat) return;
          y.preventDefault(), l();
          return;
        }
        if (!(b.requiresPages && i <= 0)) {
          if (y.preventDefault(), f && b.action.startsWith("zoom-")) {
            b.action === "zoom-reset" ? (w = f.current) == null || w.zoomReset() : (h = f.current) == null || h.zoomBy(b.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (b.action) {
            case "zoom-in":
              s(xn(o, 1));
              return;
            case "zoom-out":
              s(xn(o, -1));
              return;
            case "zoom-reset":
              s(jt(t, Kt()));
              return;
            case "next-page":
              c(Ns(a, 1, u, i));
              return;
            case "prev-page":
              c(Ns(a, -1, u, i));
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
    p,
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
const Pe = { size: 16, strokeWidth: 1.75 }, zs = { size: 12, strokeWidth: 1.75 }, Ih = "retainpdf:soft-reader-close";
function Ah() {
  return new URL("./index.html", window.location.href).href;
}
function Nh() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: Ih },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function _h(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function Lh() {
  if (!(typeof window > "u") && !Nh()) {
    if (_h(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(Ah());
  }
}
function Ch({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: s
}) {
  return /* @__PURE__ */ g("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: s });
}
function $h({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ $(Ch, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), Lh();
  }, children: [
    /* @__PURE__ */ g(bo, { className: "reader-close-home-icon", ...Pe, "aria-hidden": !0 }),
    /* @__PURE__ */ g("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const Dh = 3e3, Oh = 8;
async function Fh(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function zh(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function Bh(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = Dh;
  const r = [], o = (a, i, c) => {
    const l = [];
    for (let u = 0; u < a.length && n > 0; u += 1) {
      const d = a[u], f = zh(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const p = c ? `${c}.${u}` : `${u}`, v = { id: p, title: f, page: null, level: i, children: [] };
      r.push({ node: v, dest: d.dest }), l.push(v), i < Oh && Array.isArray(d.items) && d.items.length && (v.children = o(d.items, i + 1, p));
    }
    return l;
  }, s = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: a, dest: i }) => {
    a.page = await Fh(e, i);
  })), s;
}
function tc(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function Hh(e, t) {
  let n = null;
  for (const r of tc(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const Tt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), Uh = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, jh = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Wh = {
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
}, Bs = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function Kh(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, s) => Bs(o ?? s ?? "", Uh)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, s) => Bs(o ?? s ?? "", jh)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Wh[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function qh(e) {
  return Tt(e.translatedBlockText) || Tt(e.translated.text) || Tt(e.source.text);
}
const Vh = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function Xh(e) {
  const t = [];
  for (const n of e) {
    if (!Vh(n)) continue;
    const r = Kh(qh(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const s = t[t.length - 1];
    s && s.text === r && s.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const Jh = 24, Yh = 60;
function Hs(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Jh), o = Math.min(e.length, n + t.length + Yh), s = r > 0 ? "…" : "";
  return { snippet: `${s}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: s.length + n - r, length: t.length };
}
function Gh(e, t, n = 200) {
  const r = Tt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const s of e) {
    const a = Number(s.source.page);
    if (!Number.isFinite(a) || a < 1) continue;
    const i = Tt(s.translatedBlockText) || Tt(s.translated.text), c = i ? Hs(i, r) : null, l = c ?? Hs(Tt(s.source.text), r);
    if (l && (o.push({ itemId: s.itemId, page: a, side: c ? "translated" : "source", ...l }), o.length >= n))
      break;
  }
  return o;
}
function $n(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function mn(e, t) {
  const n = Tt(t).toLowerCase();
  if (!n || !e) return $n(e || "");
  const r = e.toLowerCase();
  let o = "", s = 0;
  for (let a = r.indexOf(n); a >= 0; a = r.indexOf(n, a + n.length))
    o += `${$n(e.slice(s, a))}<mark class="reader-find-mark">${$n(e.slice(a, a + n.length))}</mark>`, s = a + n.length;
  return o + $n(e.slice(s));
}
function Zh(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Qh = /^data-[a-z0-9-]+$/;
function Us(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function em(e, t, n = "") {
  if (!t.length) return mn(e, n);
  const r = t.filter((a) => a.end > a.start && a.start >= 0 && a.end <= e.length).map((a, i) => ({ mark: a, order: i })).sort((a, i) => a.mark.start - i.mark.start || a.order - i.order).map(({ mark: a }) => a);
  let o = "", s = 0;
  for (const a of r) {
    if (a.start < s) continue;
    o += mn(e.slice(s, a.start), n);
    const i = Object.entries(a.attrs ?? {}).filter(([c]) => Qh.test(c)).map(([c, l]) => ` ${c}="${Us(l)}"`).join("");
    o += `<mark class="${Us(a.className)}"${i}>${mn(e.slice(a.start, a.end), n)}</mark>`, s = a.end;
  }
  return o + mn(e.slice(s), n);
}
function Ie(e) {
  return typeof e == "string" ? e : "";
}
function tm(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function nm(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function rm(e) {
  return {
    source: Ie(e == null ? void 0 : e.source_text) || Ie(e == null ? void 0 : e.unit_source_text),
    translated: Ie(e == null ? void 0 : e.protected_translated_text) || Ie(e == null ? void 0 : e.translated_text)
  };
}
const om = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function nc(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function sm(e) {
  const t = nc(e).sort((r, o) => Ie(r.ts).localeCompare(Ie(o.ts)));
  return t.length ? [
    { text: Ie(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Ie(r.new_text),
      label: om[Ie(r.source)] || Ie(r.source) || "修订",
      ts: Ie(r.ts),
      reason: Ie(r.reason)
    }))
  ].reverse() : [];
}
function am(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function im(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Ie(r.finished_at) || Ie(n.finished_at) || "";
}
function cm(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = nc(e).sort((s, a) => Ie(s.ts).localeCompare(Ie(a.ts)));
  for (const s of o) {
    const a = new Date(Ie(s.ts)).getTime(), i = Ie(s.reader_item_id) || Ie(s.item_id);
    !i || Number.isNaN(a) || a <= r || n.set(i, Ie(s.new_text));
  }
  return n;
}
const lm = {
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
function um(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = lm[Ie(n.kind)] || Ie(n.kind) || "问题", o = Ie(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const dm = /* @__PURE__ */ new Set(["text", "formula"]);
function Do(e) {
  return dm.has(e);
}
function rc(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || Do(qe(n));
}
function fm(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !Do(qe(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const hm = 300, mm = 72;
function pm(e, t) {
  if (e.width >= hm && e.height >= mm)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, s = e.top + e.height + o;
  return t.height - s >= 260 ? { mode: "popout", left: r, width: n, top: s } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const gm = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function ym(e, t, n) {
  return e.flatMap((r) => {
    if (!gm.has(qe(r.region))) return [];
    const o = lt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function js(e, t, n) {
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
async function bm(e) {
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
const wm = "reader-text-hover-copy", vm = "reader-text-hover-edit", km = "reader-text-hover-zoom", Sm = "reader-text-hover-id";
function Tm(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const oc = "reader-text-hover-tools";
function Dn({
  className: e,
  state: t,
  label: n,
  title: r,
  onClick: o,
  children: s
}) {
  return /* @__PURE__ */ g(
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
const Em = 26, xm = 220;
function Pm(e, t = xm) {
  return e.height < Em * 2 || e.width < t;
}
function Mm({ state: e }) {
  return /* @__PURE__ */ g(e === "copied" ? wo : e === "failed" ? bt : vo, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 });
}
function Rm({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: s,
  placement: a,
  tailTop: i = 0
}) {
  const [c, l] = N("idle"), [u, d] = N("idle"), [f] = N(() => Tm()), p = A([]), v = (e == null ? void 0 : e.itemId) || "";
  if (D(() => {
    l("idle"), d("idle");
    const S = p.current;
    return () => {
      S.forEach((P) => window.clearTimeout(P)), p.current = [];
    };
  }, [v]), !e) return null;
  const y = tu(e.highlight.region, t), m = qe(e.highlight.region), b = (S, P) => async (T) => {
    T.preventDefault(), T.stopPropagation();
    const I = await bm(S);
    P(I ? "copied" : "failed"), p.current.push(window.setTimeout(() => P("idle"), 1200));
  }, w = m === "formula" ? "复制 LaTeX" : "复制", h = s || e.rect, k = a || (Pm(h) ? "outside" : "inside");
  return /* @__PURE__ */ g("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ g(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": m,
      style: h,
      children: /* @__PURE__ */ $(
        "div",
        {
          className: oc,
          "data-placement": k,
          style: k === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ g(
              Dn,
              {
                className: Sm,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: b(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && Do(m) ? /* @__PURE__ */ g(
              Dn,
              {
                className: vm,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ g(Fr, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null,
            y ? /* @__PURE__ */ g(
              Dn,
              {
                className: wm,
                state: c,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: c === "copied" ? "已复制" : c === "failed" ? "复制失败" : w,
                onClick: b(y, l),
                children: /* @__PURE__ */ g(Mm, { state: c })
              }
            ) : null,
            o ? /* @__PURE__ */ g(
              Dn,
              {
                className: km,
                state: "idle",
                label: "放大看这一块",
                title: m === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ g(au, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function Im(e, t) {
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
function Am(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const s of e.blocks) {
    const a = t.itemsById.get(s.item_id);
    if (!(a != null && a.translated_text)) continue;
    const i = lt(
      Im(e, s),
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
const Nm = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', _m = 256, cn = /* @__PURE__ */ new Map();
function Lm(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function sc(e) {
  const t = `${e || ""}`, { text: n, slots: r } = Si(t, { bareLatex: !0 }), o = Lm(n), s = $u(o, r);
  if (!r.length)
    return { fallbackHtml: s, richHtml: Promise.resolve(s), hasMath: !1 };
  let a = cn.get(t);
  if (!a && (a = Ti(o, r), cn.set(t, a), cn.size > _m)) {
    const i = cn.keys().next().value;
    i !== void 0 && cn.delete(i);
  }
  return { fallbackHtml: s, richHtml: a, hasMath: !0 };
}
function wr(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function mt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function Cm(e, t) {
  const n = e.typography, r = mt(t) || 1, o = mt(n == null ? void 0 : n.font_size_pt), s = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), a = e.rect.height / Math.max(1.28, s * 1.18), i = wr(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(a, i * r)), l = mt(n == null ? void 0 : n.fit_min_font_size_pt), u = mt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), p = o ? o * r : c, v = mt(n == null ? void 0 : n.leading_em), y = [
    mt(n == null ? void 0 : n.padding_top_pt) || 0,
    mt(n == null ? void 0 : n.padding_right_pt) || 0,
    mt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    mt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((m) => m * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || Nm,
    fontSizePx: Math.max(d, Math.min(f, p)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: v ? 1 + v : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (wr(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : wr(e.kind) ? "center" : "justify",
    padding: y,
    exact: !!o
  };
}
function $m(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: s } = r, a = /* @__PURE__ */ new Map(), i = (d) => {
    const f = a.get(d);
    if (f !== void 0) return f;
    const { width: p, height: v } = e(d), y = p <= t + 0.5 && v <= n + 0.5;
    return a.set(d, y), y;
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
const Dm = 512, ln = /* @__PURE__ */ new Map();
let Vr = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Vr += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Vr += 1;
}));
function Om(e, t, n, r) {
  return [
    Vr,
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
function Oo({ item: e, pageScale: t }) {
  const n = A(null), r = K(
    () => sc(e.translatedText),
    [e.translatedText]
  ), [o, s] = N(r.fallbackHtml), a = K(
    () => Cm(e, t),
    [e, t]
  );
  D(() => {
    let d = !0;
    return s(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && s(f);
    }), () => {
      d = !1;
    };
  }, [r]), _e(() => {
    const d = n.current;
    if (!d) return;
    const [f, p, v, y] = a.padding, m = Math.max(1, e.rect.width - y - p), b = Math.max(1, e.rect.height - f - v), w = Om(o, m, b, a);
    let h = ln.get(w);
    if (h === void 0 && (h = $m(
      (k) => (d.style.fontSize = `${k}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      m,
      b,
      {
        minFontSizePx: a.minFontSizePx,
        maxFontSizePx: a.maxFontSizePx,
        requestedFontSizePx: a.fontSizePx,
        exact: a.exact
      }
    ), ln.set(w, h), ln.size > Dm)) {
      const k = ln.keys().next().value;
      k !== void 0 && ln.delete(k);
    }
    d.style.fontSize = `${h.toFixed(2)}px`;
  }, [o, e.rect.height, e.rect.width, a]);
  const [i, c, l, u] = a.padding;
  return /* @__PURE__ */ g(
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
      children: /* @__PURE__ */ g(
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
function Fm({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = K(
    () => Am(e, t, n, r),
    [r, e, t, n]
  );
  return o.length ? /* @__PURE__ */ g(
    "div",
    {
      className: "reader-live-translation-overlay",
      "data-live-translation-page": e == null ? void 0 : e.page_idx,
      "data-live-translation-generation": t == null ? void 0 : t.generation,
      "aria-hidden": "true",
      children: o.map((s) => /* @__PURE__ */ g(
        Oo,
        {
          item: s,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${s.itemId}:${s.changedAtSeq}`
      ))
    }
  ) : null;
}
const zm = Qt(Fm);
function Bm({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((s) => t.has(s.itemId) && s.itemId !== r);
  return o.length ? /* @__PURE__ */ g("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((s) => {
    const a = s.highlight.pageSize.width;
    return /* @__PURE__ */ $("div", { className: "reader-edited-block", "data-reader-edited-id": s.itemId, children: [
      /* @__PURE__ */ g(
        Oo,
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
      /* @__PURE__ */ g("span", { className: "reader-edited-badge", style: { left: s.rect.left, top: s.rect.top }, children: "待排版" })
    ] }, s.itemId);
  }) }) : null;
}
const Hm = Qt(Bm), ac = 24, kt = ac * 2 + 4, pt = 24, Um = 4, jm = 6, _t = (e) => e.left + e.width, Pt = (e) => e.top + e.height;
function pn(e, t) {
  const n = Math.min(_t(e), _t(t)) - Math.max(e.left, t.left), r = Math.min(Pt(e), Pt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Ws = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= _t(t) && r >= t.top && r <= Pt(t);
}, Wm = (e) => e.height > 40 && e.height > e.width * 2.5;
function Km(e, t, n) {
  if (!t.length || e.height < pt || e.width < n + 8) return null;
  const r = Math.max(...t.map(Pt)), o = _t(e) - 4 - n;
  for (const s of [r, Pt(e) - 2]) {
    const a = Math.max(e.top, s - pt), i = { left: o, top: a, width: n, height: pt };
    if (!t.some((c) => pn(i, c) > 0)) return a - e.top;
  }
  return null;
}
function qm(e, t) {
  const n = [], r = (s) => {
    const a = ac + Um, i = e.top - 2;
    n.push({ placement: "side-right", overhang: s, box: { left: _t(e), top: i, width: a, height: kt } }), n.push({ placement: "side-left", overhang: s, box: { left: e.left - a, top: i, width: a, height: kt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - pt - 3, width: kt, height: pt + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: Pt(e), width: kt, height: pt + 3 } }), r(!0);
  const o = Km(e, t, kt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: _t(e) - 4 - kt, top: e.top + o, width: kt, height: pt } }), n;
}
function Vm(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: s = [] } = e, a = s.filter((w) => w.width > 0 && w.height > 0 && !Wm(w)), i = a.filter((w) => Ws(w, t)), c = a.filter((w) => !Ws(w, t)), l = n.filter((w) => w !== t && pn(w, t) < t.width * t.height * 0.5), u = qm(t, i).filter(({ box: w, overhang: h }) => {
    const k = h ? jm : 0;
    return w.left >= -k && _t(w) <= r + k && w.top >= 0 && Pt(w) <= o;
  }), d = ({ placement: w, tailTop: h }) => h === void 0 ? { placement: w } : { placement: w, tailTop: h }, f = ({ box: w }) => !c.some((h) => pn(w, h) > 0), p = u.filter((w) => w.placement !== "tail"), v = p.find((w) => f(w) && !l.some((h) => pn(w.box, h) > 0));
  if (v) return d(v);
  const y = p.find(f) || u.find((w) => w.placement === "tail" && f(w));
  if (y) return d(y);
  let m = null, b = Number.POSITIVE_INFINITY;
  for (const w of u) {
    const h = c.reduce((k, S) => k + pn(w.box, S), 0);
    h < b && (m = w, b = h);
  }
  return m ? d(m) : { placement: "outside" };
}
function Xm(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const s = o === "outside" ? r.top - pt - 3 : Pt(r);
  return t >= r.left - 4 && t <= r.left + kt + 4 && n >= s && n <= s + pt + 3;
}
const vr = (e) => e.left + e.width, kr = (e) => e.top + e.height;
function Jm(e, t, n = 3, r = 6) {
  let o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > vr(e) || d < e.top || d > kr(e) || (o = Math.min(o, l.left), s = Math.min(s, l.top), a = Math.max(a, vr(l)), i = Math.max(i, kr(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, s - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(vr(e) + r, a + n) - c.left, c.height = Math.min(kr(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function Ym(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function Gm(e, t, n, r) {
  const [o, s] = N(null);
  return _e(() => {
    if (!t) {
      s(null);
      return;
    }
    const a = e.current, i = a ? Ym(a) : [], c = qe(t.highlight.region) === "figure", l = i.length && !c ? Jm(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (a == null ? void 0 : a.clientHeight) || Number.POSITIVE_INFINITY;
    s({ rect: l, ...Vm({ frame: l, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function ic(e) {
  return e.isComposing || e.keyCode === 229;
}
function Zm({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [s, a] = N(null), [i, c] = N(!1), [l, u] = N([]), [d, f] = N(""), [p, v] = N(""), [y, m] = N(!1), [b, w] = N(null), [h, k] = N([]), S = r.drafts, P = r.generation, T = _(async (x, E) => {
    if (e)
      try {
        u(sm(await e.fetchRevisions(x, E)));
      } catch {
        u([]);
      }
  }, [e]);
  D(() => {
    if (a(null), u([]), w(null), k([]), v(""), !e || !t || !n) return;
    let x = !1;
    return c(!0), e.loadItem(t, n).then((E) => {
      if (x) return;
      const R = E == null ? void 0 : E.item;
      if (!R) throw new Error("找不到这一段的译文。");
      const C = `${(E == null ? void 0 : E.item_id) || n}`, { source: O, translated: W } = rm(R);
      a({ readerItemId: n, itemId: C, source: O, current: W }), f(S.get(n) ?? W);
    }).catch((E) => {
      x || w({ tone: "error", message: (E == null ? void 0 : E.message) || "读取这段译文失败。" });
    }).finally(() => {
      x || c(!1);
    }), T(t, n), () => {
      x = !0;
    };
  }, [e, t, n, T]);
  const I = _((x) => {
    f(x), n && S.set(n, x);
  }, [n, S]), M = _(async (x, E) => {
    if (!e || !s || y) return !1;
    const R = x ?? d;
    if (!R.trim()) return !1;
    m(!0), w(null), k([]);
    try {
      const C = await e.revise(t, s.itemId, {
        translated_text: R,
        source: "user",
        reason: (E ?? p).trim() || "在阅读页手动修改",
        ...P.current != null ? { expected_generation: P.current } : {}
      }), O = Number(C == null ? void 0 : C.generation);
      return Number.isFinite(O) && (P.current = O), S.delete(s.readerItemId), a({ ...s, current: R }), f(R), v(""), (C == null ? void 0 : C.changed) === !1 ? w({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(s.readerItemId, R), w({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), T(t, s.readerItemId), !0;
    } catch (C) {
      const O = C;
      return (O == null ? void 0 : O.reason) === "generation_mismatch" && (P.current = null), w({ tone: "error", message: (O == null ? void 0 : O.message) || "保存失败，请稍后再试。" }), k(um(O == null ? void 0 : O.issues)), !1;
    } finally {
      m(!1);
    }
  }, [e, s, y, d, p, t, o, T, S, P]), L = _(() => {
    n && S.delete(n);
  }, [n, S]);
  return {
    loading: i,
    loaded: (s == null ? void 0 : s.readerItemId) === n ? s : null,
    history: l,
    draft: d,
    setDraft: I,
    reason: p,
    setReason: v,
    saving: y,
    status: b,
    issues: h,
    save: M,
    discardDraft: L
  };
}
const cc = "reader-inline-edit";
function Qm({ text: e }) {
  const [t, n] = N("");
  return D(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const s = sc(e);
      n(s.fallbackHtml), s.richHtml.then((a) => {
        r && n(a);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ $("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ g("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ g("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function ep({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: s
}) {
  var L;
  const a = e.itemId, i = Zm({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: a,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = N(!1), [u, d] = N(!1), f = A(null), p = pm(e.rect, t), v = K(() => fm(o), [o]), y = v.indexOf(a), { loaded: m } = i, b = i.saving || i.loading, w = n.blockedReason, h = !m || i.draft === m.current, { close: k, select: S } = n, P = _((x) => {
    const E = v[y + x];
    E && (S(E), s == null || s(E));
  }, [v, y, S, s]), T = _(() => {
    i.discardDraft(), k();
  }, [i, k]), I = _(async (x, E) => {
    await i.save(x, E) && k();
  }, [i, k]);
  D(() => {
    const x = (E) => {
      !E.altKey || E.key !== "ArrowUp" && E.key !== "ArrowDown" || (E.preventDefault(), P(E.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", x), () => window.removeEventListener("keydown", x);
  }, [P]), _e(() => {
    const x = f.current;
    if (!x) return;
    x.style.height = "auto";
    const E = p.mode === "inline" ? p.minHeight : 0;
    x.style.height = `${Math.max(E, x.scrollHeight + 2)}px`;
  }, [i.draft, m, p.mode, p.mode === "inline" ? p.minHeight : 0]);
  const M = p.mode === "inline" ? { left: p.left, top: p.top, width: p.width } : { left: p.left, width: p.width, top: p.top, bottom: p.bottom };
  return /* @__PURE__ */ $(Te, { children: [
    p.mode === "popout" ? /* @__PURE__ */ g("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ $(
      "div",
      {
        className: `${cc} is-${p.mode}`,
        style: M,
        role: "group",
        "aria-label": `改第 ${((L = n.target) == null ? void 0 : L.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": a,
        "data-inline-edit-mode": p.mode,
        onPointerDown: (x) => x.stopPropagation(),
        children: [
          r && (m != null && m.source) ? /* @__PURE__ */ g(
            ee,
            {
              className: `reader-inline-edit-source${c ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: c ? "收起原文" : "展开原文",
              onClick: () => l((x) => !x),
              children: m.source
            }
          ) : null,
          w ? /* @__PURE__ */ g("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: w }) : null,
          i.loading ? /* @__PURE__ */ g("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          m ? /* @__PURE__ */ g(
            xo,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: b || !!w,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (x) => i.setDraft(x.target.value),
              onKeyDown: (x) => {
                x.key === "Enter" && (x.metaKey || x.ctrlKey) ? (x.preventDefault(), h || I()) : x.key === "Escape" && (x.preventDefault(), T());
              }
            }
          ) : null,
          m ? /* @__PURE__ */ g(Qm, { text: i.draft }) : null,
          /* @__PURE__ */ $("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ g(It, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: y <= 0, onClick: () => P(-1), children: /* @__PURE__ */ g(iu, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ g(It, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: y < 0 || y >= v.length - 1, onClick: () => P(1), children: /* @__PURE__ */ g(Qn, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ g(
              Po,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: b || !!w || !m,
                onChange: (x) => i.setReason(x.target.value),
                onKeyDown: (x) => {
                  ic(x.nativeEvent) || (x.key === "Enter" ? (x.preventDefault(), h || I()) : x.key === "Escape" && (x.preventDefault(), T()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ $(
              ee,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((x) => !x),
                children: [
                  /* @__PURE__ */ g(cu, { size: 13, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ g(ee, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: T, children: "取消" }),
            /* @__PURE__ */ g(
              ee,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: b || !!w || h || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  I();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ g("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ g("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((x) => /* @__PURE__ */ g("li", { children: x }, x)) }) : null,
          u && m && i.history.length ? /* @__PURE__ */ g("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((x, E) => {
            const R = x.text === m.current, C = [am(x.ts), x.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ $("li", { "data-block-edit-history": x.label, "data-current": R ? "true" : void 0, children: [
              /* @__PURE__ */ $("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ $("span", { children: [
                  C,
                  R ? "（现在用的）" : "",
                  x.reason ? ` · ${x.reason}` : ""
                ] }),
                R ? null : /* @__PURE__ */ g(
                  ee,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: b || !!w,
                    onClick: () => {
                      I(x.text, `回到「${C.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ g("p", { className: "reader-inline-edit-history-text", children: x.text })
            ] }, `${x.ts}:${E}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const Ks = 6e3;
function lc(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), s = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: s - r };
}
function uc(e, t, n, r) {
  const o = e.width * t.width, s = e.height * t.height;
  let a = n * r / Math.max(1, o);
  const i = Math.max(o, s) * a;
  return i > Ks && (a *= Ks / i), {
    scale: a,
    offsetX: -e.left * t.width * a,
    offsetY: -e.top * t.height * a,
    canvasWidth: Math.max(1, Math.round(o * a)),
    canvasHeight: Math.max(1, Math.round(s * a)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (s / Math.max(1, o)))
  };
}
function _n({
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
        const p = f.getViewport({ scale: 1 }), v = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), y = uc(n, p, r, v), m = a.current, b = m == null ? void 0 : m.getContext("2d");
        if (!m || !b) return;
        m.width = y.canvasWidth, m.height = y.canvasHeight, c({ status: "loading", cssHeight: y.cssHeight });
        const w = f.getViewport({ scale: y.scale, offsetX: y.offsetX, offsetY: y.offsetY }), h = f.render({ canvasContext: b, viewport: w });
        d = h, await h.promise, u || c({ status: "ready", cssHeight: y.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && c((p) => ({ status: "error", cssHeight: p.cssHeight }));
      }
    })(), () => {
      u = !0, d == null || d.cancel();
    };
  }, [e, l]), /* @__PURE__ */ $(
    "div",
    {
      className: `reader-region-canvas${o ? ` ${o}` : ""}`,
      "data-status": i.status,
      style: { width: r, height: i.cssHeight || void 0 },
      children: [
        /* @__PURE__ */ g("canvas", { ref: a, role: "img", "aria-label": s ?? `第 ${t} 页的一块`, style: { width: r, height: i.cssHeight || void 0 } }),
        i.status === "error" ? /* @__PURE__ */ g("p", { className: "reader-region-canvas-error", children: "这一块没画出来。" }) : null
      ]
    }
  );
}
const tp = 1600, lr = { left: 0, top: 0, width: 1, height: 1 };
function dc(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function np(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), s = Math.min(r(t.x), r(n.x)), a = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return a - s < 0.02 || c - i < 0.02 ? null : { left: s, top: i, width: a - s, height: c - i };
}
async function rp(e, t, n = lr, r = tp) {
  const o = await e.getPage(t), s = uc(n, o.getViewport({ scale: 1 }), r, 1), a = document.createElement("canvas");
  a.width = s.canvasWidth, a.height = s.canvasHeight;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, a.width, a.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: s.scale, offsetX: s.offsetX, offsetY: s.offsetY }) }).promise, dc(a);
}
async function op(e, t = lr) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), s = Math.max(1, Math.round(t.height * e.height)), a = document.createElement("canvas");
  a.width = o, a.height = s;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, s, 0, 0, o, s), dc(a);
}
function sp(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function fc(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const un = /* @__PURE__ */ new Map(), ap = 512;
function qs(e) {
  let t = un.get(e);
  if (!t && (t = Du(e, !1).then(fc), un.set(e, t), un.size > ap)) {
    const n = un.keys().next().value;
    n !== void 0 && un.delete(n);
  }
  return t;
}
function ip(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const Vs = "rgb(40, 110, 215)", cp = 70, lp = 1400, up = 520, dp = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function fp(e) {
  if (dp() || typeof e.animate != "function") return;
  const t = ip(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var s;
    (s = r.animate) == null || s.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: Vs }, { color: Vs, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function hp(e, t, n) {
  return !t || !n ? qs(e) : n(t).then((r) => fc(r) ?? qs(e));
}
function mp({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: s = !1, loadMath: a, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = K(() => {
    const m = /* @__PURE__ */ new Map(), b = [...e.blocks, ...e.tables.flatMap((w) => w.blocks)];
    for (const w of b) for (const h of w.lines) for (const k of h.items) "tex" in k && m.set(k.tex, k.svg);
    return [...m];
  }, [e]), [d, f] = N(() => /* @__PURE__ */ new Map());
  D(() => {
    let m = !0;
    return Promise.all(u.map(async ([b, w]) => [b, await hp(b, w, a)])).then((b) => {
      m && f(new Map(b));
    }), () => {
      m = !1;
    };
  }, [u, a]);
  const p = Date.now() - o < 1500, v = A(null);
  D(() => {
    const m = v.current;
    if (!s || !m || typeof IntersectionObserver > "u") return;
    const b = [...m.querySelectorAll(".reader-layout-block")];
    for (const k of b) k.removeAttribute("data-risen");
    const w = /* @__PURE__ */ new Set(), h = new IntersectionObserver((k) => {
      for (const S of k) {
        if (!S.isIntersecting) continue;
        const P = S.target;
        P.setAttribute("data-risen", "run"), h.unobserve(P);
        const T = P.querySelectorAll(".reader-layout-line").length, I = setTimeout(() => {
          w.delete(I), P.setAttribute("data-risen", "done");
        }, Math.min(T * cp, lp) + up + 100);
        w.add(I);
      }
    }, { threshold: 0.2 });
    for (const k of b) h.observe(k);
    return () => {
      h.disconnect();
      for (const k of w) clearTimeout(k);
    };
  }, [s, e]);
  const y = (m) => {
    var b;
    `${((b = globalThis.getSelection) == null ? void 0 : b.call(globalThis)) || ""}`.trim() || fp(m.currentTarget);
  };
  return /* @__PURE__ */ $(
    "svg",
    {
      ref: v,
      className: `reader-layout-page${s ? " is-char-rise" : ""}`,
      "data-html-page": e.index + 1,
      viewBox: `0 0 ${e.width} ${e.height}`,
      width: t,
      height: n,
      preserveAspectRatio: "none",
      style: { fontFamily: r },
      children: [
        e.erase.map((m, b) => /* @__PURE__ */ g("rect", { x: m.rect[0], y: m.rect[1], width: m.rect[2] - m.rect[0], height: m.rect[3] - m.rect[1], fill: on(m.fill) }, `erase:${b}`)),
        e.covers.map((m, b) => /* @__PURE__ */ g(
          "rect",
          {
            x: m.rect[0],
            y: m.rect[1],
            width: m.rect[2] - m.rect[0],
            height: m.rect[3] - m.rect[1],
            fill: on(m.fill)
          },
          `${m.block}:${b}`
        )),
        e.tables.flatMap((m) => [
          ...(m.cover ? [m.cover] : []).map((b) => /* @__PURE__ */ g("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: on(b.fill) }, `${m.id}:cover`)),
          ...m.rules.map((b, w) => /* @__PURE__ */ g("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: on(b.fill) }, `${m.id}:rule:${w}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((m) => m.blocks)].map((m, b) => {
          const w = on(m.color);
          return /* @__PURE__ */ g(
            "g",
            {
              className: `reader-layout-block${p ? " is-arriving" : ""}`,
              "data-html-block": m.id,
              fill: w,
              fontSize: m.fontSize,
              fontWeight: m.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": b, color: w },
              children: m.lines.map((h, k) => /* @__PURE__ */ $("g", { className: "reader-layout-line", style: { "--l": k }, children: [
                c ? pp(h, c).map(([S, P], T) => /* @__PURE__ */ g(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: S,
                    y: h.baseline - m.fontSize * 0.9,
                    width: P - S,
                    height: m.fontSize * 1.2,
                    rx: m.fontSize * 0.15
                  },
                  `find:${T}`
                )) : null,
                h.items.map((S, P) => {
                  const T = `${k}:${P}`;
                  if ("tex" in S) {
                    const I = d.get(S.tex);
                    if (!I) return null;
                    const M = kd(S, h.baseline, m.fontSize);
                    return /* @__PURE__ */ g(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: S.x,
                        y: M.y,
                        width: M.width,
                        height: M.height,
                        viewBox: I.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": S.tex,
                        "data-baseline": h.baseline,
                        onClick: y,
                        dangerouslySetInnerHTML: { __html: I.inner }
                      },
                      T
                    );
                  }
                  return /* @__PURE__ */ g(
                    "text",
                    {
                      x: S.x,
                      y: h.baseline,
                      lang: S.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: S.font && (i != null && i.get(S.font)) ? `"${i.get(S.font)}", ${r}` : void 0,
                      children: S.t
                    },
                    T
                  );
                }),
                l ? gp(h, l).map(({ mark: S, x0: P, x1: T }, I) => /* @__PURE__ */ $(
                  "g",
                  {
                    className: S.className,
                    ...S.attrs ?? {},
                    children: [
                      /* @__PURE__ */ g("rect", { className: "reader-layout-mark-hit", x: P, y: h.baseline - m.fontSize * 0.9, width: T - P, height: m.fontSize * 1.2 }),
                      /* @__PURE__ */ g("line", { className: "reader-layout-mark-line", x1: P, x2: T, y1: h.baseline + m.fontSize * 0.18, y2: h.baseline + m.fontSize * 0.18 })
                    ]
                  },
                  `mark:${I}`
                )) : null
              ] }, k))
            },
            `${m.id}:${o}:${s ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function pp(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Fo(e), o = r.toLowerCase(), s = [];
  for (let a = o.indexOf(n); a >= 0; a = o.indexOf(n, a + n.length))
    s.push(hc(e, a, a + n.length));
  return s;
}
function Fo(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function hc(e, t, n) {
  const { starts: r } = Fo(e), o = (a) => {
    const i = e.items[a + 1], c = e.items[a];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, s = (a) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= a && (i = c);
    return i;
  };
  return [e.items[s(t)].x, o(s(Math.max(t, n - 1)))];
}
function gp(e, t) {
  if (!e.items.length) return [];
  const { text: n } = Fo(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, s] = hc(e, r.start, r.end);
    return { mark: r, x0: o, x1: s };
  });
}
function zo({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: s, charRise: a, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var h;
  const [d, f] = N(null), p = e.pages.has(t);
  D(() => {
    if (!p) return;
    let k = !0;
    return e.loadPage(t).then((S) => {
      k && f({ source: e, page: t, data: S });
    }), () => {
      k = !1;
    };
  }, [e, t, p]);
  const v = K(() => new Map(e.fonts.flatMap((k) => k.key ? [[k.key, k.family]] : [])), [e]), y = K(() => (k) => e.loadMath(k), [e]);
  if (!p) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ g("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const b = d.data;
  if (!b) return null;
  const w = ((h = e.background) == null ? void 0 : h.pageFor(t)) ?? null;
  return /* @__PURE__ */ $(Te, { children: [
    i && w ? /* @__PURE__ */ g(_n, { pdf: i, page: w, region: lr, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ g(
      mp,
      {
        page: b,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: s,
        charRise: a,
        loadMath: y,
        fontByKey: v,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const mc = en(null), pc = en(null);
function yp({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ g(mc.Provider, { value: e, children: /* @__PURE__ */ g(pc.Provider, { value: t, children: n }) });
}
function ut() {
  return xt(mc);
}
function ur() {
  return xt(pc);
}
const gc = 1.414;
function bp({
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
  hoveredRegionId: p,
  onHoverRegion: v,
  liveTranslationLayout: y,
  liveTranslationPage: m,
  showLiveTranslation: b = r === "source",
  liveTranslationMissing: w = !1
}) {
  var ge, ue;
  const h = ut(), k = h == null ? void 0 : h.revisedBlocks, S = h == null ? void 0 : h.blockEdit, P = S == null ? void 0 : S.pendingEdits, T = h == null ? void 0 : h.editBlock, I = (h == null ? void 0 : h.findTerm) || "", M = r === "translated" ? "translated" : h != null && h.compareVersion ? "compare" : "source", L = r === "translated" ? (h == null ? void 0 : h.translatedLayout) ?? null : null, x = !!(L != null && L.source.pages.has(e)), E = h == null ? void 0 : h.textMarks, R = K(
    () => E ? ({ str: U }) => em(U, E(U), I) : I ? ({ str: U }) => mn(U, I) : void 0,
    [I, E]
  ), C = A(c ?? gc), [O, W] = N(C.current);
  D(() => {
    c != null && Math.abs(c - C.current) >= 1e-3 && (C.current = c, W(c));
  }, [c]);
  const ae = A(u);
  ae.current = u;
  const ne = A(null), oe = A((U) => {
    var Q;
    ne.current = U, (Q = ae.current) == null || Q.call(ae, U);
  }).current, he = A(null), X = A(`${t}@${n}`);
  _e(() => {
    const U = `${t}@${n}`;
    X.current !== U && (X.current = U, o && vp(ne.current, he.current));
  }, [o, n, t]), D(() => {
    o || Sr(he.current);
  }, [o]), D(() => () => Sr(he.current), []);
  const G = Math.max(120, Math.floor(t * O)), ve = Math.max(G, Math.ceil(a || 0)), H = lt(d, t, G), F = K(
    () => ym(f, t, G),
    [G, f, t]
  ), [V, me] = N(null), se = typeof v == "function", le = se ? p ?? null : V, ie = (U) => {
    se ? U !== (p ?? null) && (v == null || v(U)) : me((Q) => Q === U ? Q : U);
  }, B = K(
    () => F.find((U) => U.itemId === le) || null,
    [le, F]
  ), Z = r === "translated" && ((ge = S == null ? void 0 : S.target) == null ? void 0 : ge.itemId) || "", J = K(
    () => Z && F.find((U) => U.itemId === Z) || null,
    [Z, F]
  ), ce = Gm(ne, o ? B : null, F, t), pe = (U) => {
    var Ne, je, We, Ve;
    if (U.pointerType === "touch") return;
    if (h != null && h.pointerTaken) {
      ie(null);
      return;
    }
    if (U.buttons !== 0) {
      ie(null);
      return;
    }
    if ((je = (Ne = U.target) == null ? void 0 : Ne.closest) != null && je.call(Ne, `.${oc}`) || (Ve = (We = U.target) == null ? void 0 : We.closest) != null && Ve.call(We, `.${cc}`)) return;
    const Q = U.currentTarget.getBoundingClientRect(), be = U.clientX - Q.left, $e = U.clientY - Q.top;
    if (Xm(ce, be, $e)) return;
    const ze = js(F, be, $e);
    ie((ze == null ? void 0 : ze.itemId) || null);
  }, Y = (U) => {
    if (U.pointerType === "mouse") return;
    const Q = U.currentTarget.getBoundingClientRect(), be = js(
      F,
      U.clientX - Q.left,
      U.clientY - Q.top
    );
    ie((be == null ? void 0 : be.itemId) || null);
  }, re = (U) => {
    !Number.isFinite(U) || U <= 0 || Math.abs(C.current - U) < 1e-3 || (C.current = U, W(U), l == null || l(e, U));
  };
  return /* @__PURE__ */ $(
    "div",
    {
      ref: oe,
      [Me]: e,
      [xe]: r,
      [cr]: G,
      className: No,
      onPointerMoveCapture: pe,
      onPointerDown: Y,
      onDoubleClick: (U) => {
        const Q = h == null ? void 0 : h.zoomBlock;
        !Q || h != null && h.pointerTaken || !B || qe(B.highlight.region) === "figure" && (U.preventDefault(), Q(B.itemId));
      },
      onPointerLeave: (U) => {
        U.pointerType === "mouse" && ie(null);
      },
      style: {
        width: t,
        height: ve,
        minHeight: ve
      },
      children: [
        o ? /* @__PURE__ */ g(
          Wl,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: s && !x,
            customTextRenderer: R,
            renderAnnotationLayer: !1,
            className: Oi,
            loading: /* @__PURE__ */ g(
              "div",
              {
                className: tr,
                style: { width: t, height: G }
              }
            ),
            onLoadSuccess: (U) => {
              try {
                const Q = U.getViewport({ scale: 1 });
                if (Q.width > 0) {
                  const be = Q.height / Q.width;
                  re(be);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              Sr(he.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ g(
          "div",
          {
            className: tr,
            style: { width: t, height: G },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ g("div", { ref: he, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        H ? /* @__PURE__ */ g(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: H,
            "aria-hidden": "true"
          }
        ) : null,
        o && s && b ? /* @__PURE__ */ g(
          zm,
          {
            layoutPage: y,
            pageState: m,
            width: t,
            height: G
          }
        ) : null,
        o && b && w ? /* @__PURE__ */ g("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (P != null && P.size) ? /* @__PURE__ */ g(Hm, { targets: F, edits: P, width: t, excludeId: J == null ? void 0 : J.itemId }) : null,
        o && J && S ? /* @__PURE__ */ g(
          ep,
          {
            target: J,
            page: { width: t, height: G },
            edit: S,
            showSource: !!(h != null && h.editShowsSource),
            regions: h == null ? void 0 : h.regions,
            jumpToBlock: h == null ? void 0 : h.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (k != null && k.size) ? /* @__PURE__ */ g("div", { className: "reader-revised-markers", "aria-hidden": "true", children: F.filter((U) => k.has(U.itemId)).map((U) => /* @__PURE__ */ g(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": U.itemId,
            style: { left: U.rect.left, top: U.rect.top, height: U.rect.height }
          },
          U.itemId
        )) }) : null,
        o && L && x ? /* @__PURE__ */ g(
          zo,
          {
            source: L.source,
            page: e,
            width: t,
            height: G,
            fontFamily: L.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: I,
            textMarks: E,
            coverWhileLoading: !0
          }
        ) : null,
        (ue = h == null ? void 0 : h.pageLayers) == null ? void 0 : ue.map((U) => /* @__PURE__ */ g(ar, { children: U.render({ page: e, width: t, height: G, pane: M, active: o }) }, U.id)),
        /* @__PURE__ */ g(
          Rm,
          {
            target: o && !(h != null && h.pointerTaken) && (B == null ? void 0 : B.itemId) !== (J == null ? void 0 : J.itemId) ? B : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: B && (k == null ? void 0 : k.get(B.itemId)) || 0,
            onEdit: T,
            onZoom: h == null ? void 0 : h.zoomBlock,
            frameRect: ce == null ? void 0 : ce.rect,
            placement: ce == null ? void 0 : ce.placement,
            tailTop: ce == null ? void 0 : ce.tailTop
          }
        )
      ]
    }
  );
}
const wp = Qt(bp);
function vp(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function Sr(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const Tr = 5, kp = "120% 0px", Sp = 120, Tp = "25% 0px";
let Xs = 1;
const Js = /* @__PURE__ */ new WeakMap();
function Ep(e) {
  if (!e) return 0;
  const t = Js.get(e);
  if (t) return t;
  const n = Xs;
  return Xs += 1, Js.set(e, n), n;
}
function xp() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const Pp = Ul(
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
    onOutline: p,
    onDocument: v,
    onMissingPart: y,
    onLoadError: m,
    onNumPagesChange: b,
    activeRegion: w = null,
    regions: h = [],
    readerMetadata: k = null,
    hoveredRegionId: S = null,
    onHoverRegion: P,
    liveTranslation: T,
    showLiveTranslation: I = t === "source",
    liveTranslationPendingLabel: M = "",
    paneAction: L
  }, x) {
    Ri();
    const { file: E, loading: R, error: C } = td(n, r), O = `${n}\0${Ep(E)}`, W = A(O);
    W.current = O;
    const [ae, ne] = N(null), oe = K(() => {
      const z = Ju(E);
      if (!z) return null;
      if ("ranged" in z) {
        const q = Mi(z.ranged, {
          onFailure: () => ne({ identity: O, retry: q.retry })
        });
        return { range: q };
      }
      return z;
    }, [E, n]), he = (ae == null ? void 0 : ae.identity) === O ? ae : null, [X, G] = N(0), ve = X > 0;
    D(() => {
      if (!(!he || !y))
        return y(t, { opened: ve, retry: () => {
          ne(null), he.retry();
        } }), () => y(t, null);
    }, [he, y, ve, t]);
    const [H, F] = N(""), [V, me] = N(null), [se, le] = N(480), ie = A(null), B = A(0), Z = K(() => xp(), []), J = K(() => ({
      cMapUrl: Gt().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: Gt().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Pi,
      disableAutoFetch: !0
    }), []);
    po(x, () => V, [V]), D(() => {
      const z = (de) => {
        B.current = de, le(de);
      }, q = (de) => {
        const Se = tf(de, B.current);
        if (Se !== "ignore") {
          if (ie.current && clearTimeout(ie.current), Se === "immediate") {
            z(de);
            return;
          }
          ie.current = setTimeout(() => z(de), Ui);
        }
      }, te = !!(c && c >= 80);
      q(te ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const ke = !te && i && typeof ResizeObserver < "u" ? new ResizeObserver((de) => {
        var Se, Ae;
        q(((Ae = (Se = de[0]) == null ? void 0 : Se.contentRect) == null ? void 0 : Ae.width) ?? i.clientWidth);
      }) : null;
      return ke && i && ke.observe(i), () => {
        ke == null || ke.disconnect(), ie.current && clearTimeout(ie.current);
      };
    }, [c, i, s]);
    const ce = K(
      () => Zd(se, o),
      [se, o]
    ), [pe, Y] = N(() => /* @__PURE__ */ new Map()), [re, ge] = N(() => /* @__PURE__ */ new Set()), [ue, U] = N(() => /* @__PURE__ */ new Set()), Q = A(/* @__PURE__ */ new Map()), be = A(null), $e = A(null), [ze, Ne] = N(() => /* @__PURE__ */ new Set()), je = A(/* @__PURE__ */ new Map()), We = _((z, q) => {
      Y((te) => {
        if (te.get(z) === q) return te;
        const fe = new Map(te);
        return fe.set(z, q), fe;
      });
    }, []), Ve = _((z, q) => {
      const te = Q.current, fe = te.get(z), ke = [be.current, $e.current];
      if (fe)
        for (const de of ke)
          try {
            de == null || de.unobserve(fe);
          } catch {
          }
      if (q) {
        te.set(z, q);
        for (const de of ke)
          try {
            de == null || de.observe(q);
          } catch {
          }
      } else
        te.delete(z);
    }, []), nt = A(/* @__PURE__ */ new Map()), Ye = _((z) => {
      const q = nt.current;
      let te = q.get(z);
      return te || (te = (fe) => Ve(z, fe), q.set(z, te)), te;
    }, [Ve]);
    D(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = je.current, q = new IntersectionObserver(
        (te) => {
          const fe = [], ke = [];
          for (const de of te) {
            const Se = de.target, Ae = rr(Se);
            Number.isFinite(Ae) && (de.isIntersecting ? fe : ke).push(Ae);
          }
          if ((fe.length || ke.length) && ge((de) => {
            let Se = null;
            for (const Ae of fe)
              de.has(Ae) || (Se = Se || new Set(de), Se.add(Ae));
            for (const Ae of ke)
              de.has(Ae) && (Se = Se || new Set(de), Se.delete(Ae));
            return Se || de;
          }), fe.length) {
            for (const de of fe) {
              const Se = z.get(de);
              Se && (clearTimeout(Se), z.delete(de));
            }
            U((de) => {
              let Se = null;
              for (const Ae of fe)
                de.has(Ae) || (Se = Se || new Set(de), Se.add(Ae));
              return Se || de;
            });
          }
          for (const de of ke)
            z.has(de) || z.set(de, setTimeout(() => {
              z.delete(de), U((Se) => {
                if (!Se.has(de)) return Se;
                const Ae = new Set(Se);
                return Ae.delete(de), Ae;
              });
            }, Sp));
        },
        { root: i, rootMargin: kp, threshold: 0 }
      );
      be.current = q;
      for (const te of Q.current.values())
        try {
          q.observe(te);
        } catch {
        }
      return () => {
        q.disconnect(), be.current === q && (be.current = null);
        for (const te of z.values()) clearTimeout(te);
        z.clear();
      };
    }, [i]), D(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = new IntersectionObserver(
        (q) => {
          Ne((te) => {
            let fe = null;
            for (const ke of q) {
              const de = rr(ke.target);
              !Number.isFinite(de) || ke.isIntersecting === te.has(de) || (fe = fe || new Set(te), ke.isIntersecting ? fe.add(de) : fe.delete(de));
            }
            return fe || te;
          });
        },
        { root: i, rootMargin: Tp, threshold: 0 }
      );
      $e.current = z;
      for (const q of Q.current.values())
        try {
          z.observe(q);
        } catch {
        }
      return () => {
        z.disconnect(), $e.current === z && ($e.current = null);
      };
    }, [i]);
    const rt = !!i && typeof IntersectionObserver < "u";
    _e(() => {
      G(0), F(""), ge(/* @__PURE__ */ new Set()), U(/* @__PURE__ */ new Set()), Y(/* @__PURE__ */ new Map()), Q.current.clear();
      const z = je.current;
      for (const q of z.values()) clearTimeout(q);
      z.clear(), b == null || b(0, t);
    }, [O, b, t]);
    const Ge = _(
      (z) => {
        if (W.current !== O) return;
        const q = z.numPages;
        G(q), F(""), b == null || b(q, t), f == null || f({ numPages: q, pane: t }), v && typeof z.getPage == "function" && v(z, t), p && typeof z.getOutline == "function" && Bh(z).then((te) => {
          W.current === O && p(te, t);
        }, () => {
        });
      },
      [O, f, p, v, b, t]
    ), dt = _(
      (z) => {
        if (W.current !== O) return;
        const q = (z == null ? void 0 : z.message) || "PDF 解析失败";
        F(q), G(0), b == null || b(0, t), m == null || m(z, t);
      },
      [O, m, b, t]
    ), Le = K(
      () => X > 0 ? Array.from({ length: X }, (z, q) => q + 1) : [],
      [X]
    );
    D(() => {
      typeof IntersectionObserver < "u" || U(new Set(Le));
    }, [Le]);
    const Be = K(
      () => ct(w, k, t),
      [w, k, t]
    ), He = K(() => {
      const z = /* @__PURE__ */ new Map();
      for (const q of h) {
        const te = ct(q, k, t);
        if (!te) continue;
        const fe = z.get(te.box.page) || [];
        fe.push(te), z.set(te.box.page, fe);
      }
      return z;
    }, [t, k, h]), Ke = K(() => {
      const z = /* @__PURE__ */ new Set();
      if (!S) return z;
      for (const [q, te] of He)
        te.some((fe) => fe.itemId === S) && z.add(q);
      return z;
    }, [S, He]), ye = K(() => {
      if (X === 0) return /* @__PURE__ */ new Set();
      if (!s) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Le);
      if (re.size === 0) {
        const fe = Math.min(X, Tr * 2 + 1);
        return new Set(Array.from({ length: fe }, (ke, de) => de + 1));
      }
      const q = /* @__PURE__ */ new Set(), te = l === "off" ? Tr : Tr * 2;
      for (const fe of re)
        for (let ke = -te; ke <= te; ke++) {
          const de = fe + ke;
          de >= 1 && de <= X && q.add(de);
        }
      return q;
    }, [X, Le, i, s, re, l]), zt = !n || !!C || !!H, j = n && (C || H) || a;
    return /* @__PURE__ */ $(
      "section",
      {
        ref: me,
        className: `reader-panel ${nn}${s ? "" : " is-hidden"}`,
        [xe]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": s ? "true" : "false",
        "data-live-translation-status": (T == null ? void 0 : T.jobStatus) || void 0,
        "aria-hidden": s ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          L ? /* @__PURE__ */ g("div", { className: "reader-react-pdf-pane-action", children: L }) : null,
          M ? /* @__PURE__ */ $("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ g("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ g("span", { children: M })
          ] }) : null,
          zt && !R ? /* @__PURE__ */ g("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: j }) : null,
          R ? /* @__PURE__ */ g("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          oe && !C ? /* @__PURE__ */ g(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${ce}px` },
              children: /* @__PURE__ */ g(
                Kl,
                {
                  file: oe,
                  loading: null,
                  error: null,
                  options: J,
                  onLoadSuccess: Ge,
                  onLoadError: dt,
                  className: "reader-react-pdf-document",
                  children: Le.map((z) => {
                    if (ye.has(z))
                      return /* @__PURE__ */ g(
                        wp,
                        {
                          pane: t,
                          pageNumber: z,
                          width: ce,
                          devicePixelRatio: Z,
                          active: ue.has(z),
                          textLayer: !rt || ze.has(z),
                          syncedMinHeight: (u == null ? void 0 : u.get(z)) || 0,
                          onMetrics: d,
                          cachedAspect: pe.get(z),
                          onAspectChange: We,
                          sentinelRef: Ye(z),
                          regionHighlight: (Be == null ? void 0 : Be.box.page) === z ? Be : null,
                          regionTargets: He.get(z),
                          hoveredRegionId: S && Ke.has(z) ? S : null,
                          onHoverRegion: P,
                          liveTranslationLayout: T == null ? void 0 : T.layoutByPage.get(z - 1),
                          liveTranslationPage: T == null ? void 0 : T.pagesByPage.get(z - 1),
                          showLiveTranslation: I,
                          liveTranslationMissing: dh(T, z - 1)
                        },
                        `${t}-${z}`
                      );
                    const te = pe.get(z) ?? gc, fe = Math.max(120, Math.floor(ce * te)), ke = Math.max(fe, Math.ceil((u == null ? void 0 : u.get(z)) || 0));
                    return /* @__PURE__ */ g(
                      "div",
                      {
                        ref: Ye(z),
                        [Me]: z,
                        [xe]: t,
                        [cr]: fe,
                        className: `${No} is-placeholder`,
                        style: {
                          width: ce,
                          height: ke,
                          minHeight: ke
                        },
                        children: /* @__PURE__ */ g(
                          "div",
                          {
                            className: tr,
                            style: { width: ce, height: fe },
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
), Ys = Qt(Pp), Mp = 2e3, Rp = 6, Ip = 500, Gs = "reader-react-resizing";
function Ap(e, t) {
  const n = A(null), r = A(null);
  _e(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const s = r.current;
    s == null || s.stop();
    let a = s ? { pane: s.pane, progress: s.progress, started: s.started } : null;
    if (!a) {
      const k = Np(e), S = qt(e, k);
      if (!S) return;
      a = { pane: k, progress: S, started: performance.now() };
    }
    const { pane: i, progress: c, started: l } = a;
    let u = 0, d = null, f = e.scrollHeight, p = f, v = 0, y = l;
    const m = /* @__PURE__ */ new WeakMap(), b = typeof ResizeObserver > "u" ? null : new ResizeObserver((k) => {
      let S = !1;
      for (const P of k) {
        const T = Math.round(P.contentRect.height);
        m.has(P.target) && m.get(P.target) !== T && (S = !0), m.set(P.target, T);
      }
      S && Nt(e, c, "auto", i);
    }), w = () => {
      var k;
      d && clearTimeout(d), cancelAnimationFrame(u), b == null || b.disconnect(), e.classList.remove(Gs);
      for (const S of Zs) e.removeEventListener(S, w);
      ((k = r.current) == null ? void 0 : k.stop) === w && (r.current = null);
    }, h = () => {
      Nt(e, c, "auto", i);
      const k = e.scrollHeight;
      v = k === p ? v + 1 : 0, p = k;
      const S = performance.now() - y;
      v >= Rp && (k !== f || S > Ip) || S > Mp ? w() : u = requestAnimationFrame(h);
    };
    for (const k of Zs) e.addEventListener(k, w, { passive: !0 });
    for (const k of Array.from(e.children)) b == null || b.observe(k);
    e.classList.add(Gs), r.current = { ...a, stop: w }, d = setTimeout(() => {
      d = null, y = performance.now(), f = e.scrollHeight, p = f, v = 0, u = requestAnimationFrame(h);
    }, Ui);
  }, [e, t]), D(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function Np(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Me}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(xe) || null;
  }
  return null;
}
const Zs = ["wheel", "touchstart", "keydown", "pointerdown"], _p = 3;
function yc(e, t) {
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
      if (Math.hypot(l, u) < _p) return;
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
function Lp(e) {
  D(() => {
    if (e)
      return yc(e, (t) => {
        var s;
        const n = ((s = t.closest) == null ? void 0 : s.call(t, `.${nn}`)) ?? null, r = { top: e.scrollTop, left: (n == null ? void 0 : n.scrollLeft) ?? 0 }, o = t.closest("[data-ink-active]");
        return {
          cursor: o ? getComputedStyle(o).cursor : "grabbing",
          move: (a, i) => {
            e.scrollTop = r.top - i, n && (n.scrollLeft = r.left - a);
          }
        };
      });
  }, [e]);
}
function Cp(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function $p(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(nn)) && ((n = e.hasAttribute) != null && n.call(e, xe)));
}
function Dp(e, t) {
  D(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const s = o.target;
      if (!$p(s) || s.classList.contains("is-hidden")) return;
      if (n.has(s)) {
        n.delete(s);
        return;
      }
      const a = Array.from(e.querySelectorAll(`.${nn}[${xe}]`));
      for (const i of a) {
        if (i === s || i.classList.contains("is-hidden")) continue;
        const c = Cp(s, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function Op(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: s } = e, a = o - r;
  if (!(t > 0) || !(r > 0) || a <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, s / a));
  return { size: i, offset: c * l };
}
function Fp(e, t, n, r) {
  const o = t - n, s = e.scrollWidth - e.width;
  return o <= 0 || s <= 0 ? 0 : r * s / o;
}
const Qs = 12;
function Bo(e) {
  return Array.from(e.querySelectorAll(`.${nn}[${xe}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function zp(e) {
  const t = e.getBoundingClientRect();
  return Bo(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute(xe) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function Bp(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function Hp(e, t) {
  return e ? Bo(e).find((n) => n.getAttribute(xe) === t) ?? null : null;
}
function Up({ shellEl: e }) {
  const [t, n] = N([]), r = A(0), o = _(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const a = zp(e);
      n((i) => Bp(i, a) ? i : a);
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
        for (const d of Bo(e))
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
  return s.length ? /* @__PURE__ */ g("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: s.map((a) => /* @__PURE__ */ g(jp, { metrics: a, shellEl: e }, a.pane)) }) : null;
}
function jp({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - Qs * 2), r = Op(e, n), o = A(null);
  if (!r) return null;
  const s = (f) => {
    const p = Hp(t, e.pane);
    p && (p.scrollLeft = f);
  }, a = (f) => {
    var p, v;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (v = (p = f.currentTarget).setPointerCapture) == null || v.call(p, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const p = o.current;
    !p || p.pointerId !== f.pointerId || s(p.startScroll + Fp(e, n, r.size, f.clientX - p.startX));
  }, c = (f) => {
    var p, v, y;
    ((p = o.current) == null ? void 0 : p.pointerId) === f.pointerId && (o.current = null, (y = (v = f.currentTarget).releasePointerCapture) == null || y.call(v, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const p = f.currentTarget.getBoundingClientRect(), v = f.clientX - p.left, y = e.width * 0.8;
    s(e.scrollLeft + (v < r.offset ? -y : y));
  }, u = e.pane === "translated" ? "译文栏左右滚动" : "原文栏左右滚动", d = Math.max(0, e.scrollWidth - e.width);
  return /* @__PURE__ */ g(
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
      style: { left: e.left + Qs, width: n },
      onPointerDown: l,
      children: /* @__PURE__ */ g(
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
function bc(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Wp(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function Kp({ compare: e, onDone: t }) {
  return /* @__PURE__ */ $("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ g("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ g("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var a;
      const r = n.versionId === e.readingVersionId, o = ((a = e.compared) == null ? void 0 : a.versionId) === n.versionId, s = e.loading === n.versionId;
      return /* @__PURE__ */ g("li", { children: /* @__PURE__ */ $(
        ee,
        {
          className: "reader-version-compare-item",
          "data-version-id": n.versionId,
          "aria-current": o ? "true" : void 0,
          disabled: r,
          onClick: () => {
            e.choose(n.versionId), t();
          },
          children: [
            /* @__PURE__ */ g("span", { className: "reader-version-compare-name", children: n.name }),
            /* @__PURE__ */ g("span", { className: "reader-version-compare-time", children: bc(n.createdAt) }),
            r ? /* @__PURE__ */ g("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ g(wo, { size: 14, "aria-hidden": !0 }) : null,
            s ? /* @__PURE__ */ g(lu, { size: 14, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ g("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ $("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ $(
        ee,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ g(hi, { size: 13, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ $(
        ee,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ g(uu, { size: 13, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function ea({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = Wp(t), s = [e === "compare" ? "对比" : "正在读", r, bc(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ $("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ g("em", { children: "RetainPDF" }),
    /* @__PURE__ */ g("strong", { children: o }),
    /* @__PURE__ */ g("span", { children: s })
  ] });
}
function qp({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = N({ source: null, translated: null });
  return _e(() => {
    if (!e) return;
    const s = () => {
      const i = e.getBoundingClientRect(), c = (l) => {
        const u = e.querySelector(`[${xe}="${l}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: c("source"), translated: c("translated") });
    };
    s();
    const a = typeof ResizeObserver > "u" ? null : new ResizeObserver(s);
    return a == null || a.observe(e), e.querySelectorAll(`[${xe}]`).forEach((i) => a == null ? void 0 : a.observe(i)), window.addEventListener("resize", s), e.addEventListener("scroll", s, { passive: !0 }), () => {
      a == null || a.disconnect(), window.removeEventListener("resize", s), e.removeEventListener("scroll", s);
    };
  }, [e]), /* @__PURE__ */ $("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ g("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ g(ea, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ g("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ g(ea, { role: "reading", ...n }) }) : null
  ] });
}
const Vp = () => () => {
}, ta = () => null;
function Xp({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: s = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function Jp(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function Yp(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function Gp(e) {
  const t = ut(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: s,
    paneComposition: a
  } = e, i = (a == null ? void 0 : a.visibleMode) ?? e.mode ?? "compare", c = (a == null ? void 0 : a.compareMode) ?? e.compareMode ?? i === "compare", l = (a == null ? void 0 : a.showSource) ?? e.showSource ?? !0, u = (a == null ? void 0 : a.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (a == null ? void 0 : a.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), p = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, v = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Nn, y = c ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", m = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, b = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), w = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, h = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, k = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, S = (t == null ? void 0 : t.compareVersion) ?? null, P = (S == null ? void 0 : S.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", T = (t == null ? void 0 : t.translatedLayout) ?? null, I = T ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", M = S ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, L = T ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, x = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), E = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), R = t == null ? void 0 : t.onPdfOutline, C = t == null ? void 0 : t.onPdfDocument, O = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), W = e.regions ?? (t == null ? void 0 : t.regions) ?? [], ae = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), ne = (t == null ? void 0 : t.regionHover) ?? null, [oe, he] = N(null), X = Dt(
    ne ? ne.subscribe : Vp,
    ne ? () => ne.get().itemId : ta,
    ne ? () => ne.get().itemId : ta
  ), G = ne ? X : oe, ve = _((B) => {
    ne ? ne.set(B, "pdf") : he(B);
  }, [ne]), H = Xp({
    mode: i,
    compareMode: c,
    showSource: l,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), V = Number.isFinite(m) && m > 0 ? Jp(
    m,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !H.compareMode && y === "off",
    typeof document > "u" ? m * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  Ap(p, V), Dp(p, H.compareMode), Lp(p);
  const [me, se] = N({}), le = _((B, Z) => {
    se((J) => ({ ...J, [B]: Z }));
  }, []), ie = [H.showSource && me.source, H.showTranslated && me.translated].filter((B) => !!B);
  return /* @__PURE__ */ $(Te, { children: [
    /* @__PURE__ */ $(
      "div",
      {
        ref: f,
        className: Di,
        "data-reader-region-count": W.length,
        "data-reader-structured-region-count": W.filter(fi).length,
        "data-reader-metadata-ready": ae ? "true" : "false",
        children: [
          /* @__PURE__ */ $(
            "main",
            {
              className: `${$i} reader-mode-${H.mode}`,
              "data-reader-mode": H.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                w ? /* @__PURE__ */ g(
                  Ys,
                  {
                    pane: "source",
                    url: P,
                    preloadedFile: M,
                    userZoom: v,
                    visible: H.showSource,
                    scrollRoot: p,
                    pageWidthOverride: V,
                    spread: y,
                    rowHeights: H.compareMode ? b : void 0,
                    onMetrics: x,
                    emptyLabel: k ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: E,
                    onOutline: S ? void 0 : R,
                    onDocument: S ? void 0 : C,
                    onMissingPart: le,
                    activeRegion: O,
                    regions: (S == null ? void 0 : S.regions) ?? W,
                    readerMetadata: ae,
                    hoveredRegionId: G,
                    onHoverRegion: ve,
                    liveTranslation: d ? s : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? Yp(s) : "",
                    paneAction: d && H.showTranslated ? /* @__PURE__ */ $(Te, { children: [
                      e.sourcePaneAction,
                      /* @__PURE__ */ g(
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
                h ? /* @__PURE__ */ g(
                  Ys,
                  {
                    pane: "translated",
                    url: I,
                    preloadedFile: L,
                    userZoom: v,
                    visible: H.showTranslated,
                    scrollRoot: p,
                    pageWidthOverride: V,
                    spread: y,
                    rowHeights: H.compareMode ? b : void 0,
                    onMetrics: x,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: E,
                    onOutline: T ? void 0 : R,
                    onDocument: T ? void 0 : C,
                    onMissingPart: le,
                    activeRegion: O,
                    regions: W,
                    readerMetadata: ae,
                    hoveredRegionId: G,
                    onHoverRegion: ve,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  T ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ g(Up, { shellEl: p }),
          S ? /* @__PURE__ */ g(qp, { shellEl: p, left: S.left, right: S.right }) : null
        ]
      }
    ),
    ie.length ? /* @__PURE__ */ $("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ g("span", { children: ie.every((B) => B.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ g(ee, { variant: "ghost", size: "sm", onClick: () => ie.forEach((B) => B.retry()), children: "重试" })
    ] }) : null
  ] });
}
const Zp = 72, On = 1500, Qp = 2e3, eg = 1200;
function tg(e, t) {
  return e - t < Zp;
}
function ng(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function rg(e, t) {
  const [n, r] = N(!0), o = A(null), s = A(!1), a = A(!1), i = _(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = _((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, a.current || r(!1);
    }, u);
  }, [i]);
  D(() => {
    var k;
    const u = (k = e.current) == null ? void 0 : k.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, p = (S) => {
      S.pointerType !== "touch" && (tg(S.clientY, d) ? s.current || (s.current = !0, i(), r(!0)) : s.current && (s.current = !1, c(On)));
    }, v = () => {
      s.current && (s.current = !1, c(On));
    }, y = (S) => {
      a.current = S.target instanceof Element && ng(S.target), a.current && (i(), r(!0));
    }, m = (S) => {
      var I;
      const P = S.relatedTarget;
      if (P instanceof Node && ((I = e.current) != null && I.contains(P))) return;
      const T = a.current;
      a.current = !1, T && !s.current && c(On);
    }, b = () => {
      s.current || (r(!0), c(On));
    }, w = () => {
      a.current = !1;
    }, h = e.current;
    return c(Qp), h == null || h.addEventListener("focusin", y), h == null || h.addEventListener("focusout", m), h == null || h.addEventListener("pointerdown", w), u.addEventListener("scroll", b, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", p, { passive: !0 }), u.addEventListener("pointerleave", v), window.addEventListener("resize", f), () => {
      i(), h == null || h.removeEventListener("focusin", y), h == null || h.removeEventListener("focusout", m), h == null || h.removeEventListener("pointerdown", w), u.removeEventListener("scroll", b, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", p), u.removeEventListener("pointerleave", v), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = A(t);
  return D(() => {
    l.current !== t && (l.current = t, !s.current && (r(!0), c(eg)));
  }, [t, c]), n;
}
const og = [
  { id: "source", label: "原文", Icon: mi },
  { id: "compare", label: "对照", Icon: ko },
  { id: "translated", label: "译文", Icon: pi }
];
function sg(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function ag(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function ig(e) {
  const t = ut(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: s = null,
    completion: a = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, c = s ? sg(s.state) : "", l = A(null), u = rg(l, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ $("header", { className: "reader-workspace-bar", ref: l, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ g("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ g("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ g("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ $("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ g("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: og.map(({ id: d, label: f, Icon: p }) => {
          const v = n === d, y = ag({
            id: d,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!s
          });
          return /* @__PURE__ */ $(ar, { children: [
            /* @__PURE__ */ g(
              "button",
              {
                type: "button",
                className: `reader-workspace-tab${v ? " is-active" : ""}`,
                role: "tab",
                "aria-selected": v,
                "aria-label": f,
                title: y ? `${f} 需要文档任务` : f,
                disabled: y,
                onClick: () => o(d),
                children: /* @__PURE__ */ g(p, { ...Pe, "aria-hidden": !0 })
              }
            ),
            d === "compare" ? e.compareExtra : null
          ] }, d);
        }) }),
        s ? /* @__PURE__ */ $("div", { className: "reader-live-strip", children: [
          /* @__PURE__ */ $(
            "button",
            {
              type: "button",
              className: `reader-live-translation-toggle is-${s.state.connection}${s.visible ? " is-active" : ""}`,
              "aria-pressed": s.visible,
              "aria-label": s.visible ? "隐藏实时译文" : "显示实时译文",
              title: s.state.error || `${c}，${s.visible ? "点一下看原文" : "点一下叠上译文"}`,
              onClick: s.onToggle,
              children: [
                /* @__PURE__ */ g(du, { ...Pe, "aria-hidden": !0 }),
                /* @__PURE__ */ g("span", { className: "reader-live-translation-toggle-label", children: c })
              ]
            }
          ),
          s.latestPage && s.onJumpToLatest && s.latestPage !== s.currentPage ? /* @__PURE__ */ $(
            ee,
            {
              className: "reader-live-translation-toggle reader-live-jump",
              "aria-label": `跳到最新译好的第 ${s.latestPage} 页`,
              title: `跳到最新译好的第 ${s.latestPage} 页`,
              onClick: s.onJumpToLatest,
              children: [
                /* @__PURE__ */ g(fu, { ...Pe, "aria-hidden": !0 }),
                /* @__PURE__ */ g("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
              ]
            }
          ) : null
        ] }) : a ? /* @__PURE__ */ g("div", { className: "reader-live-strip", children: /* @__PURE__ */ $(
          ee,
          {
            className: "reader-live-translation-toggle is-done",
            title: "翻译完成，左右对照看最终译文",
            onClick: a.onOpenCompare,
            children: [
              /* @__PURE__ */ g(hu, { ...Pe, "aria-hidden": !0 }),
              /* @__PURE__ */ g("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ g("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const wc = [];
function cg() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = wc;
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
function na(e, t) {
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
function lg(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function ug(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function dg(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function fg(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (s) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, s), [];
    }
  }) : null;
}
function hg(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function mg(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function pg(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const dr = en(null), vc = en(null);
function gg({ api: e, store: t, children: n }) {
  const r = K(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ g(dr.Provider, { value: r, children: n });
}
function tt() {
  const e = xt(dr);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const yg = () => () => {
}, ra = () => wc;
function bg(e) {
  return Dt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Ho() {
  var t;
  const e = (t = xt(dr)) == null ? void 0 : t.store;
  return Dt((e == null ? void 0 : e.subscribe) ?? yg, (e == null ? void 0 : e.getSnapshot) ?? ra, (e == null ? void 0 : e.getSnapshot) ?? ra);
}
function Mt(e) {
  var s;
  const t = (s = xt(dr)) == null ? void 0 : s.store, n = xt(vc);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  D(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), D(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class wg extends jl {
  constructor() {
    super(...arguments);
    ot(this, "state", { failed: !1 });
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
const vg = Qt(function({ extensions: t }) {
  return /* @__PURE__ */ g(Te, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ g(wg, { id: n, children: /* @__PURE__ */ g(kg, { id: n, title: r, children: /* @__PURE__ */ g(o, {}) }) }, n)) });
});
function kg({ id: e, title: t, children: n }) {
  const r = K(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ g(vc.Provider, { value: r, children: n });
}
function Sg({
  marks: e,
  page: t,
  height: n,
  onOpen: r
}) {
  const o = e.filter((s) => s.anchor.page === t);
  return o.length ? /* @__PURE__ */ g("div", { className: "reader-ask-marks", "aria-label": "这一页问过的地方", children: o.map((s) => {
    var i;
    const a = s.title || s.anchor.selection || s.anchor.sourceText || `第 ${t} 页`;
    return /* @__PURE__ */ g(
      ee,
      {
        className: "reader-ask-mark",
        style: { top: Math.round((((i = s.anchor.point) == null ? void 0 : i.y) ?? 0) * n) },
        "aria-label": `打开在这里的提问：${a.slice(0, 40)}`,
        title: `在这里问过：${a.slice(0, 80)}`,
        onPointerDown: (c) => c.stopPropagation(),
        onClick: () => r(s),
        children: "?"
      },
      s.key
    );
  }) }) : null;
}
const Vt = "draft";
function Fn(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function Xr(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Tg({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = N([]), [s, a] = N(null), [i, c] = N(null), [l, u] = N(""), [d, f] = N({ status: "loading", message: "" }), [p, v] = N(0), y = _(() => v((L) => L + 1), []), m = A(t);
  m.current = t;
  const b = A(r);
  b.current = r, D(() => {
    if (o([]), a(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let L = !0;
    return e.list(t).then(
      (x) => {
        L && (o(Fn(x)), f({ status: "ready", message: "" }));
      },
      (x) => {
        if (!L) return;
        const E = x instanceof Error ? x.message : String(x);
        u(E), f({ status: "failed", message: E });
      }
    ), () => {
      L = !1;
    };
  }, [e, t, n, p]);
  const w = (L) => {
    throw u(L instanceof Error ? L.message : String(L)), L;
  }, h = _(async (L, x, E) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const R = await e.create({ documentId: t, anchor: L, body: x, ...E ? { source: E } : {} }).catch(w);
    return m.current === t && o((C) => Fn([...C.filter((O) => O.id !== R.id), R])), R;
  }, [e, t]), k = _(async (L, x) => {
    if (!e) return null;
    u("");
    const E = await e.update(t, L, { body: x }).catch(w);
    return m.current === t && o((R) => Fn(R.map((C) => C.id === E.id ? E : C))), E;
  }, [e, t]), S = _(async (L, x) => {
    if (e) {
      if (L === Vt) {
        if (!i) return;
        const E = await h(i, x);
        c(null), a({ id: E.id, editing: !1 });
        return;
      }
      await k(L, x), a({ id: L, editing: !1 });
    }
  }, [e, i, h, k]), P = _(async (L) => {
    if (L === Vt) {
      c(null), a(null);
      return;
    }
    e && (u(""), await e.remove(t, L).catch(w), o((x) => x.filter((E) => E.id !== L)), a((x) => (x == null ? void 0 : x.id) === L ? null : x));
  }, [e, t]), T = _(async (L, x) => {
    const E = b.current.find((C) => C.id === L);
    if (!e || !E) return;
    const R = (C) => o((O) => Fn(O.map((W) => W.id === L ? { ...W, anchor: C } : W)));
    u(""), R(x);
    try {
      await e.update(t, L, { anchor: x });
    } catch (C) {
      if (m.current !== t) return;
      R(E.anchor), u(`便签没挪成：${C instanceof Error ? C.message : String(C)}`);
    }
  }, [e, t]), I = _((L) => {
    c(L), a({ id: Vt, editing: !0 });
  }, []), M = _(() => {
    a(null), c(null);
  }, []);
  return K(
    () => ({
      enabled: !!e,
      notes: r,
      open: s,
      setOpen: a,
      draft: i,
      error: l,
      setError: u,
      load: d,
      reload: y,
      create: h,
      save: S,
      updateBody: k,
      move: T,
      remove: P,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: P,
      startDraft: I,
      close: M
    }),
    [e, r, s, i, l, d, y, h, S, k, T, P, I, M]
  );
}
const Eg = "retainpdf:reader:favorites:v1:", xg = 500, Uo = 2e3;
function jo() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function kc(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Eg}${t}` : "";
}
function Pg(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, Uo), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function bn(e, t = jo()) {
  const n = kc(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), s = [];
    for (const a of Array.isArray(r) ? r : []) {
      const i = Pg(a);
      i && !o.has(i.id) && (o.add(i.id), s.push(i));
    }
    return s;
  } catch {
    return [];
  }
}
const Jr = /* @__PURE__ */ new Set();
function Mg(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Jr.add(n), () => {
    Jr.delete(n);
  };
}
function Sc(e, t, n) {
  const r = kc(e), o = t.slice(0, xg);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...Jr]) s(e);
  return o;
}
function Rg(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, Uo);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function Ig(e, t, { storage: n = jo(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Ng } = {}) {
  const s = bn(e, n), a = `${t.text || ""}`.trim().slice(0, Uo), i = Math.floor(Number(t.page));
  return !a || !Number.isFinite(i) || i < 1 || Rg(s, a, i) ? s : Sc(e, [{ id: o(), text: a, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...s], n);
}
function Ag(e, t, n = jo()) {
  return Sc(e, bn(e, n).filter((r) => r.id !== t), n);
}
function Ng() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function _g(e) {
  const [t, n] = N(() => bn(e));
  D(() => (n(bn(e)), Mg(e, () => n(bn(e)))), [e]);
  const r = _(
    (s) => n(Ig(e, s)),
    [e]
  ), o = _((s) => n(Ag(e, s)), [e]);
  return { favorites: t, add: r, remove: o };
}
const zn = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function Lg(e, t) {
  const [n, r] = N([]), [o, s] = N(""), [a, i] = N({ status: "loading", message: "" }), [c, l] = N(0), u = _(() => l((v) => v + 1), []), d = A(0);
  D(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let v = !1;
    return e.list(t).then(
      (y) => {
        v || (r(y), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (y) => {
        if (v) return;
        const m = (y == null ? void 0 : y.status) === 404;
        i(m ? { status: "ready", message: "" } : { status: "failed", message: zn(y) }), m || s(`高亮没读出来：${zn(y)}`);
      }
    ), () => {
      v = !0;
    };
  }, [e, t, c]), D(() => {
    if (!o) return;
    const v = setTimeout(() => s(""), 4e3);
    return () => clearTimeout(v);
  }, [o]);
  const f = _(async (v) => {
    if (!e || !t) return null;
    d.current += 1;
    const y = { ...v, id: `pending-${d.current}`, createdAt: "" };
    r((m) => [...m, y]);
    try {
      const m = await e.create(t, v);
      return r((b) => b.map((w) => w.id === y.id ? m : w)), m;
    } catch (m) {
      return r((b) => b.filter((w) => w.id !== y.id)), s(zn(m)), null;
    }
  }, [e, t]), p = _(async (v) => {
    if (!e || !t || v.startsWith("pending-")) return !1;
    let y;
    r((m) => (y = m.find((b) => b.id === v), m.filter((b) => b.id !== v)));
    try {
      return await e.remove(t, v), !0;
    } catch (m) {
      return (m == null ? void 0 : m.missing) === "highlight" ? !0 : (y && r((b) => [...b, y]), s(zn(m)), !1);
    }
  }, [e, t]);
  return K(() => ({ highlights: n, add: f, remove: p, error: o, load: a, reload: u }), [n, f, p, o, a, u]);
}
const wn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function Tc(e, t) {
  const n = wn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === wn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function Ec(e) {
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
function Cg({ highlights: e, notes: t, favorites: n = [] }) {
  var a;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && Tc(u, i)) ?? null;
    return c && r.add(c.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((l = i.rects[0]) == null ? void 0 : l.y) ?? 0,
      quote: wn(i.text),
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
      quote: wn(i.anchor.selectedText),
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
      quote: wn(i.text),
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
function nT(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const s = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((a) => s.includes(a));
  });
}
function $g(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function Dg(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function rT(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of $g(e)) {
    n.push(`## 第 ${r} 页`);
    for (const s of o) n.push(Dg(s));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const oT = "page", Og = "retainpdf:reader:annotation-draft:v1:", oa = /* @__PURE__ */ new Map();
function Fg(e) {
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
function zg(e) {
  const t = oa.get(e);
  if (t) return t;
  const n = `${Og}${e}:`, r = e ? Fg(n) : /* @__PURE__ */ new Map(), o = {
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
  return oa.set(e, o), o;
}
const Er = (e, t) => e.trim() === t.trim();
function Bg({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: s, updateBody: a, removeNote: i }) {
  const [c, l] = N({}), [u, d] = N({}), f = zg(e), p = A({ documentId: e, annotations: n, notesLoad: r });
  p.current = { documentId: e, annotations: n, notesLoad: r };
  const v = A(/* @__PURE__ */ new Map()), y = A(/* @__PURE__ */ new Map()), m = A(/* @__PURE__ */ new Map()), b = A(/* @__PURE__ */ new Set()), w = _((P) => {
    const { key: T } = P, I = () => y.current.has(T) ? y.current.get(T) : (p.current.annotations.find((E) => E.key === T) ?? P).note, M = async () => {
      const E = f.get(T);
      if (!E || b.current.has(T)) return;
      const R = I(), C = (R == null ? void 0 : R.body) ?? "";
      let O = E.text.trim(), W = !1;
      if (!(Er(O, E.base) && !m.current.has(T)) && !Er(O, C)) {
        if (C.trim() && !Er(C, E.base) && C.trim() !== m.current.get(T) && (O = O ? `${C.trim()}

${O}` : C.trim(), W = !0), R)
          O ? y.current.set(T, await a(R.id, O)) : P.highlight && (await i(R), y.current.set(T, null));
        else if (O && P.highlight) {
          const { status: oe } = p.current.notesLoad;
          if (p.current.documentId === e && oe !== "ready") throw new Error(oe === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          y.current.set(T, await s(Ec(P.highlight), O));
        }
        m.current.set(T, O);
      }
      const ne = f.get(T);
      ne && ne.text !== E.text ? f.set(T, { text: W ? `${O}

${ne.text}` : ne.text, base: O }) : f.set(T, null), W && d((oe) => ({ ...oe, [T]: (oe[T] ?? 0) + 1 }));
    }, L = (v.current.get(T) ?? Promise.resolve()).catch(() => {
    }).then(M).then(
      () => l((E) => {
        if (!(T in E)) return E;
        const { [T]: R, ...C } = E;
        return C;
      }),
      (E) => {
        throw l((R) => ({ ...R, [T]: E instanceof Error ? E.message : String(E) })), E;
      }
    );
    v.current.set(T, L);
    const x = () => {
      v.current.get(T) === L && (v.current.delete(T), y.current.delete(T));
    };
    return L.then(x, x), L;
  }, [e, f, s, a, i]), h = _(async (P) => {
    b.current.add(P.key);
    const T = v.current.get(P.key);
    if (!T) return P.note;
    let I = P.note;
    return await T.catch(() => {
    }).then(() => {
      y.current.has(P.key) && (I = y.current.get(P.key));
    }), I;
  }, []), k = _((P, T) => {
    if (!T) {
      b.current.delete(P);
      return;
    }
    f.set(P, null), l(({ [P]: I, ...M }) => M);
  }, [f]), S = t && o && r.status === "ready";
  return D(() => {
    if (S)
      for (const P of f.keys()) {
        const T = p.current.annotations.find((I) => I.key === P);
        T && w(T).catch(() => {
        });
      }
  }, [S, f]), K(() => ({ drafts: f, failures: c, merges: u, flush: w, close: h, closed: k }), [f, c, u, w, h, k]);
}
const Hg = 6e3;
function Ug(e) {
  const [t, n] = N(null), r = A(0), o = A(e);
  o.current = e, D(() => n(null), [e]), D(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), Hg);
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
const Wo = "annotations", xc = en(null);
function Ko() {
  const e = xt(xc);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function jg() {
  var e;
  try {
    const t = et();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function Wg({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r } = tt(), o = K(jg, []), s = Lg(o.highlights, t), a = Tg({ port: o.notes, documentId: t, resetKey: n }), { favorites: i, add: c, remove: l } = _g(n), u = K(
    () => Cg({ highlights: s.highlights, notes: a.notes, favorites: i }),
    [s.highlights, a.notes, i]
  ), d = A(0), f = A({}), [p, v] = N(null), [y, m] = N(null), { removed: b, offerUndo: w, undo: h } = Ug(n), [k, S] = N("");
  D(() => {
    v(null), m(null), S("");
  }, [n]), D(() => {
    if (!k) return;
    const H = setTimeout(() => S(""), 4e3);
    return () => clearTimeout(H);
  }, [k]);
  const P = _((H, F) => {
    d.current += 1, v({ key: H, from: F, serial: d.current });
  }, []), T = _((H) => {
    const F = `highlight:${H.id}`;
    m(F), P(F, "page"), r(Wo);
  }, [r, P]), I = !!(o.notes && t), { create: M, updateBody: L, remove: x } = a, E = _(async (H) => {
    await x(H.id);
    const F = s.highlights.some((V) => Tc(H, V)) ? "批注" : "笔记";
    w(F, async () => {
      await M(H.anchor, H.body, H.source);
    });
  }, [s.highlights, x, M, w]), R = Bg({
    documentId: t,
    canWrite: I,
    annotations: u,
    notesLoad: a.load,
    highlightsReady: s.load.status === "ready",
    create: M,
    updateBody: L,
    removeNote: E
  }), { add: C, remove: O } = s, { drafts: W, close: ae, closed: ne } = R, oe = _(async (H) => {
    var le;
    const { key: F, highlight: V, favorite: me } = H;
    if (me) {
      l(me.id), w("收藏", async () => c(me));
      return;
    }
    let se = !1;
    try {
      const ie = await ae(H);
      if (!V) {
        ie && await E(ie), se = !0;
        return;
      }
      const B = ((le = W.get(F)) == null ? void 0 : le.text.trim()) || (ie == null ? void 0 : ie.body) || "";
      ie && await x(ie.id);
      const Z = (ie == null ? void 0 : ie.anchor) ?? Ec(V);
      se = await O(V.id);
      let J = !se;
      if (!se && !ie) return;
      w(se ? "高亮" : "批注", async () => {
        const { id: ce, createdAt: pe, ...Y } = V;
        if (!J && !await C(Y)) throw new Error("高亮没存成");
        J = !0, B && await M(Z, B, ie == null ? void 0 : ie.source);
      });
    } catch (ie) {
      throw S(`没删成：${ie instanceof Error ? ie.message : String(ie)}`), ie;
    } finally {
      ne(F, se);
    }
  }, [l, c, E, O, x, C, M, w, W, ae, ne]), he = _(async (H) => {
    const F = u.find(({ note: V }) => (V == null ? void 0 : V.id) === H);
    F != null && F.note ? F.highlight ? await E(F.note) : await oe(F) : await x(H);
  }, [u, x, E, oe]), X = K(() => ({ ...a, remove: he }), [a, he]), G = !!(o.highlights && t), ve = K(
    () => ({ canHighlight: G, canWrite: I, highlights: s, notes: X, annotations: u, focus: p, point: P, editing: y, setEditing: m, annotate: T, saver: R, remove: oe, removed: b, undo: h, problem: k, bridge: f }),
    [G, I, s, X, u, p, P, y, T, R, oe, b, h, k]
  );
  return /* @__PURE__ */ g(xc.Provider, { value: ve, children: e });
}
const Kg = Qt(function({ extensions: t }) {
  return /* @__PURE__ */ g(Wg, { children: /* @__PURE__ */ g(vg, { extensions: t }) });
});
let Bn = null;
function qg() {
  return Bn || (Bn = import("marked").catch((e) => {
    throw Bn = null, e;
  })), Bn;
}
function Vg(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function Xg(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, Vg(o.content), o.content.querySelectorAll("img[src]").forEach((s) => {
    var c;
    const a = s.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, a)) || a;
    s.setAttribute("data-reader-md-src", i), s.setAttribute("loading", "lazy"), s.setAttribute("decoding", "async"), s.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
const Jg = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function Yg(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(Jg, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function Gg({ body: e, onCite: t }) {
  const n = A(null);
  return D(() => {
    const r = n.current;
    if (!r) return;
    let o = !0;
    return r.textContent = e, (async () => {
      try {
        const { marked: s } = await qg(), { text: a, slots: i } = Si(Yg(e), { bareLatex: !0 }), c = String(s.parse(a, { async: !1 })), l = i.length ? await Ti(c, i) : c;
        o && Xg(r, l, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e]), /* @__PURE__ */ g(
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
function Pc({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: s }) {
  const a = (e == null ? void 0 : e.id) ?? Vt, [i, c] = N((e == null ? void 0 : e.body) ?? ""), [l, u] = N(!1);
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
  return /* @__PURE__ */ $(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${Xr(e.body)}` : "记一笔",
      onPointerDown: (f) => f.stopPropagation(),
      onKeyDown: (f) => {
        f.key === "Escape" && (f.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ $("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ g(So, { size: 13, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ g(ee, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ g(bt, { size: 13, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ $("form", { className: "reader-note-edit", onSubmit: (f) => {
          f.preventDefault(), i.trim() && d(() => r.save(a, i.trim()));
        }, children: [
          /* @__PURE__ */ g(
            xo,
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
          /* @__PURE__ */ $("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ g(ee, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: a, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ g(ee, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ $(Te, { children: [
          /* @__PURE__ */ g(Gg, { body: e.body, onCite: s }),
          /* @__PURE__ */ $("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ $(ee, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ g(mu, { size: 13, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ g("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ g(ee, { className: "reader-note-icon", disabled: l, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ g(ir, { size: 13, "aria-hidden": !0 }) }),
            /* @__PURE__ */ g(ee, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ g(pu, { size: 13, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ g("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function Zg({ notes: e, page: t, height: n, onBack: r, onCite: o, pane: s, single: a = !0 }) {
  const i = (f) => f.page === t && (a || !s || s === f.pane), c = e.notes.filter((f) => i(f.anchor)), l = e.draft && i(e.draft) ? e.draft : null;
  if (!c.length && !l) return null;
  const u = (f) => {
    var p;
    return Math.round((((p = f.point) == null ? void 0 : p.y) ?? 0.04) * n);
  }, d = [
    ...c.map((f) => ({ note: f, anchor: f.anchor, id: f.id })),
    ...l ? [{ note: null, anchor: l, id: Vt }] : []
  ];
  return /* @__PURE__ */ g("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: d.map(({ note: f, anchor: p, id: v }) => {
    var m, b;
    const y = ((m = e.open) == null ? void 0 : m.id) === v;
    return /* @__PURE__ */ $("div", { className: "reader-note-pin-slot", style: { top: u(p) }, "data-open": y ? "true" : void 0, children: [
      /* @__PURE__ */ g(
        ee,
        {
          className: "reader-note-pin",
          "data-draft": f ? void 0 : "true",
          "aria-expanded": y,
          "aria-label": f ? `笔记：${Xr(f.body)}` : "正在记的这一笔",
          title: f ? Xr(f.body, 80) : "正在记的这一笔",
          onPointerDown: (w) => w.stopPropagation(),
          onClick: () => y ? e.close() : e.setOpen({ id: v, editing: !f }),
          children: /* @__PURE__ */ g(So, { size: 12, "aria-hidden": !0 })
        }
      ),
      y ? /* @__PURE__ */ g(Pc, { note: f, anchor: p, editing: ((b = e.open) == null ? void 0 : b.editing) ?? !1, notes: e, onBack: r, onCite: o ?? void 0 }) : null
    ] }, v);
  }) });
}
function Mc([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function Qg(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function Rc(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => Mc(o, t));
}
function ey(e, t, n = 0.06) {
  var v, y;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (v = e.sentenceBoxes) != null && v.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, s = r.map((m) => m[3] - m[1]).sort((m, b) => m - b), a = (y = e.sentenceBoxes) != null && y.length ? s[Math.floor(s.length / 2)] : 0;
  let i = Math.min(...r.map((m) => m[1])) - a * 2, c = Math.max(...r.map((m) => m[3])) + a * 2;
  o && (i = Math.max(i, o[1]), c = Math.min(c, o[3]));
  const l = Math.min(...r.map((m) => m[0]), (o == null ? void 0 : o[0]) ?? 1 / 0), u = Math.max(...r.map((m) => m[2]), (o == null ? void 0 : o[2]) ?? -1 / 0);
  if (i /= t.height, c /= t.height, c - i < n) {
    const m = (n - (c - i)) / 2;
    i = Math.max(0, i - m), c = Math.min(1, c + m);
  }
  const d = 0.015, f = Math.max(0, l / t.width - d), p = Math.max(0, i - d);
  return { left: f, top: p, width: Math.min(1, u / t.width + d) - f, height: Math.min(1, c + d) - p };
}
function ty(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const ny = 4200, ry = 314, oy = 1.1;
function sy(e) {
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
function ay({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = N(null);
  D(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const s = r ? ey(t, r) : null;
  if (!t.page || !s || !r) return null;
  const a = Math.min(ry, Math.round(s.width * r.width * oy));
  return /* @__PURE__ */ $("div", { className: "reader-cite-preview", style: { width: a }, children: [
    /* @__PURE__ */ g(_n, { pdf: e, page: t.page, region: s, cssWidth: a, label: `第 ${t.page} 页上的出处` }),
    Rc(t, r).map((i, c) => /* @__PURE__ */ g("span", { className: "reader-cite-preview-box", style: ty(i, s) }, c))
  ] });
}
function iy({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const s = A(null), a = !!(e && e.page === t && (e.pane ?? "source") === n);
  return D(() => {
    var l;
    if (!a) return;
    const i = (l = s.current) == null ? void 0 : l.querySelector("span"), c = setTimeout(() => {
      var u;
      return (u = i == null ? void 0 : i.scrollIntoView) == null ? void 0 : u.call(i, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(c);
  }, [a, e == null ? void 0 : e.serial]), !e || !a ? null : /* @__PURE__ */ g("div", { ref: s, className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((i, c) => /* @__PURE__ */ g("span", { style: { left: i.left * r, top: i.top * o, width: i.width * r, height: i.height * o } }, c)) }, e.serial);
}
function cy({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: s, visibleMode: a = "source" }) {
  const i = A(/* @__PURE__ */ new Map()), [c, l] = N(null), u = (e == null ? void 0 : e.citations) ?? null, d = A(/* @__PURE__ */ new Map()), f = A(() => null);
  f.current = (w) => {
    var k, S;
    const h = w.itemId ? n.find((P) => P.itemId === w.itemId) : null;
    return ((k = ct(h, r, "source")) == null ? void 0 : k.pageSize) ?? ((S = r == null ? void 0 : r.source) == null ? void 0 : S.pages.find((P) => P.page === w.page)) ?? null;
  };
  const p = A(() => null);
  p.current = (w, h) => {
    const k = w.itemId ? n.find((T) => T.itemId === w.itemId) : null, S = ct(k, r, "translated"), P = S && S.box.page === h ? lt(S, 1, 1) : null;
    return P ? [P] : null;
  };
  const v = _(async (w) => {
    const h = f.current(w);
    if (h || !w.page || !s) return h;
    const k = w.page;
    return d.current.has(k) || d.current.set(k, s.getPage(k).then((S) => S.getViewport({ scale: 1 }), () => null)), d.current.get(k);
  }, [s]);
  D(() => {
    if (!c) return;
    const w = setTimeout(() => l(null), ny);
    return () => clearTimeout(w);
  }, [c]), D(() => {
    i.current.clear(), d.current.clear();
  }, [t, s]);
  const y = _((w) => {
    const h = Qg(w, a);
    if (!h) return;
    const { pane: k, page: S } = h;
    o(S, k, "出处");
    const P = Date.now();
    if (k === "translated") {
      const T = p.current(w, S);
      T ? l({ pane: k, page: S, boxes: T, serial: P }) : v(w).then((I) => l({ pane: k, page: S, boxes: I && w.blockBox ? [Mc(w.blockBox, I)] : [], serial: P }));
      return;
    }
    v(w).then((T) => l({ pane: k, page: S, boxes: Rc(w, T), serial: P }));
  }, [o, v, a]), m = _(async (w) => {
    let h = i.current.get(w);
    !h && u && t && ([h] = await u(t, [w]).catch(() => []), h && i.current.set(w, h)), h && y(h);
  }, [u, t, y]);
  return { citations: K(() => u && t ? {
    resolve: async (w) => {
      const h = await u(t, w);
      for (const k of h) i.current.set(k.ref, k);
      return h.map(sy);
    },
    open: (w) => {
      const h = i.current.get(w.ref);
      h && y(h);
    },
    preview: s ? (w) => {
      const h = i.current.get(w.ref);
      return h != null && h.page ? /* @__PURE__ */ g(ay, { pdf: s, citation: h, sizeOf: v }) : null;
    } : void 0
  } : void 0, [u, t, y, s, v]), flash: c, openRef: u && t ? m : null };
}
const ly = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, sa = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function uy(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(ly, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, s) => `${o ? `${o} ` : ""}${s}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => dy(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function dy(e) {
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
    t += sa.test(o) || sa.test(s) ? r : ` ${r}`;
  }
  return t;
}
const fy = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function aa(e) {
  return fy.test(e);
}
function hy(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function my(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (aa(c.text) || hy(c.text));
  };
  if (!r(t)) return null;
  let o = t, s = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(s + 1); ) s += 1;
  let a = !1;
  for (let i = o; i <= s; i += 1) aa(e[i].text) && (a = !0);
  if (!a) return null;
  for (; o < s && !e[o].text.trim(); ) o += 1;
  for (; s > o && !e[s].text.trim(); ) s -= 1;
  return [o, s];
}
function py(e) {
  const t = e.filter((s) => s.right - s.left > 0.5 && s.bottom - s.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((s, a) => (s.top + s.bottom) / 2 - (a.top + a.bottom) / 2), r = [];
  for (const s of n) {
    const a = r.at(-1), i = a ? ia(a) : null;
    i && gy(i, s) >= 0.5 * Math.min(i.bottom - i.top, s.bottom - s.top) ? a.push(s) : r.push([s]);
  }
  const o = [];
  for (const s of r) {
    const a = ia(s), i = a.bottom - a.top, c = [...s].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: a.top, right: u.right, bottom: a.bottom });
    l && o.push(l);
  }
  return o;
}
function ia(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function gy(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const Yr = ".textLayer, .reader-layout-page, .reader-html-page", Hn = ".reader-layout-page", ca = "svg.reader-layout-math";
function Gr(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function yy(e) {
  var t, n;
  return ((t = Gr(e.startContainer)) == null ? void 0 : t.closest(Yr)) ?? ((n = Gr(e.endContainer)) == null ? void 0 : n.closest(Yr)) ?? null;
}
const by = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, wy = /^[\p{Script=Latin}\p{N}(\[$]/u;
function vy(e, t) {
  var a, i, c;
  let n = "", r = null, o = null, s = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${ca}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, p;
    if (l.matches(ca))
      u = `$${l.getAttribute("data-tex") || ""}$`, p = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const y = l.textContent || "", m = l.firstChild;
      let b = 0, w = y.length;
      m && m === e.startContainer && (b = e.startOffset), m && m === e.endContainer && (w = e.endOffset), u = y.slice(b, w), p = l.getAttribute("y");
      let h = 0;
      try {
        h = ((a = l.getComputedTextLength) == null ? void 0 : a.call(l)) || 0;
      } catch {
        h = 0;
      }
      f = d + h, b > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const v = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && v !== o) n += `

`;
    else if (r !== null && p !== r) n += `
`;
    else if (n && Number.isFinite(s) && Number.isFinite(d)) {
      const y = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - s > y * 0.2 && by.test(n) && wy.test(u) && (n += " ");
    }
    n += u, r = p, o = v, s = f;
  }
  return n;
}
function ky(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = Gr(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(Hn)) ?? (n != null && n.querySelector(Hn) ? n : null);
  if (r) {
    const o = r.matches(Hn) ? [r] : [...r.querySelectorAll(Hn)].filter((s) => t.intersectsNode(s));
    if (o.length) return o.map((s) => vy(t, s)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Ic(e) {
  return uy(ky(e));
}
const Sy = 4e3;
function Ty(e, t, n) {
  if (e.length) {
    const o = Hh(e, n), s = o ? tc(e).find((a) => a.id === o) : null;
    if (s) return s.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function la(e) {
  var s, a;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((a = (s = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : s.closest) == null ? void 0 : a.call(s, `[${Me}]`)) ?? null;
  return r ? { text: Ic(e).slice(0, Sy), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function Ac(e, t, n, r, o) {
  let s = null, a = 0.15;
  for (const i of e) {
    const c = ct(i, t, n);
    if (!c || c.box.page !== r) continue;
    const l = lt(c, 1, 1);
    if (!l) continue;
    const u = o.y < l.top ? l.top - o.y : o.y > l.top + l.height ? o.y - l.top - l.height : 0, d = o.x < l.left ? l.left - o.x : o.x > l.left + l.width ? o.x - l.left - l.width : 0, f = u + d * 0.25;
    (f < a || f === 0 && s === null) && (s = i, a = f);
  }
  return s;
}
function Ey({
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
  const c = Number(e.getAttribute(Me)) || 0;
  if (c < 1) return null;
  const l = e.getAttribute(xe) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, p = (r ? s.find((v) => v.itemId === r) ?? null : null) ?? (d ? Ac(s, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (p == null ? void 0 : p.itemId) ?? null,
    selection: o,
    sourceText: `${(p == null ? void 0 : p.source.text) || (p == null ? void 0 : p.markdown) || ""}`.trim(),
    translatedText: `${(p == null ? void 0 : p.translatedBlockText) || (p == null ? void 0 : p.translated.text) || ""}`.trim(),
    section: Ty(a, s, (p == null ? void 0 : p.source.page) ?? c),
    point: d
  };
}
const xy = 50, Zr = 1, Py = 200;
function My(e, t) {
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
function ua(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function da(e, t, n) {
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
const Ry = 8;
function fa(e, t) {
  const n = ua(e), r = ua(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const s = da(n.chars, r, !1), a = da(n.chars, r, !0), i = Math.min(Ry, r.length), c = s.length >= i, l = a.length >= i;
  return c && l && a.start >= s.start ? [n.at[s.start], n.at[a.end - 1] + 1] : c ? [n.at[s.start], e.length] : l ? [0, n.at[a.end - 1] + 1] : null;
}
function ha(e, t, n) {
  const r = e.filter((o) => {
    const s = o[n];
    return s && s[1] > t[0] && s[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function Iy(e, t, n, r, o, s = 0) {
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
    for (const [d, f, p, v] of u.boxes) {
      const y = i < f ? f - i : i > v ? i - v : 0, m = a < d ? d - a : a > p ? a - p : 0, b = y * 4 + m;
      (!c || b < c.distance) && (c = { index: u.index, distance: b });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function Ay(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - Zr), s = Math.min(r, n[1] + Zr);
  if (o <= 1 && s >= r) return e;
  const a = t[o - 1], i = t[s - 1], c = e.sourceText.slice(a.source[0], i.source[1]).trim(), l = a.translated && i.translated && e.translatedText ? e.translatedText.slice(a.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: s, count: r } };
}
function Ny(e, t, n) {
  if (e.selection) {
    const a = fa(e.sourceText, e.selection);
    if (a) return ha(t, a, "source");
    const i = t.every((c) => c.translated) ? fa(e.translatedText, e.selection) : null;
    return i ? ha(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), s = Iy(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return s ? [s, s] : null;
}
const _y = 1200;
function Ly(e, t, n = _y) {
  return Promise.race([Cy(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function Cy(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < Py) return e;
  const s = r.find((a) => a.itemId === e.itemId);
  if (!s || fi(s)) return e;
  try {
    const [a] = await t(n, [e.itemId]), i = a != null && a.found ? a.sentenceCount ?? 0 : 0;
    if (i < 2 + Zr || i > xy || a.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (v, y) => `${e.itemId}#${y + 1}`), l = My(await t(n, c), i);
    if (!l.length) return e;
    const u = a.translatedText === e.translatedText ? l : l.map((v) => ({ ...v, translated: null })), d = ct(s, o, e.pane), f = d ? lt(d, 1, 1) : null, p = Ny(e, u, { blockBox: a.blockBox ?? null, rect: f });
    return p ? Ay(e, u, p) : e;
  } catch {
    return e;
  }
}
function $y(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Me}]`);
    if (!o) continue;
    const s = Number(o.getAttribute(Me)) || 0, i = (o.closest(`[${xe}]`) ?? o).getAttribute(xe) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (s && c) return { page: s, pane: i, canvas: c, slot: o };
  }
  return null;
}
function Dy({ onDone: e, onCancel: t }) {
  const [n, r] = N(null), o = A(null), s = A(null);
  D(() => {
    const c = (l) => {
      l.key === "Escape" && (l.preventDefault(), l.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", c, !0), () => window.removeEventListener("keydown", c, !0);
  }, [t]);
  const a = (c, l) => {
    const u = s.current;
    u && (u.style.pointerEvents = "none");
    try {
      return $y(c, l);
    } finally {
      u && (u.style.pointerEvents = "");
    }
  }, i = n ? { left: Math.min(n.from.x, n.to.x), top: Math.min(n.from.y, n.to.y), width: Math.abs(n.to.x - n.from.x), height: Math.abs(n.to.y - n.from.y) } : null;
  return /* @__PURE__ */ $(
    "div",
    {
      ref: s,
      className: "reader-ask-crop",
      role: "presentation",
      onContextMenu: (c) => {
        c.preventDefault(), t();
      },
      onPointerDown: (c) => {
        var u, d;
        if (c.button !== 0) return;
        const l = a(c.clientX, c.clientY);
        l && (o.current = l, (d = (u = c.currentTarget).setPointerCapture) == null || d.call(u, c.pointerId), r({ from: { x: c.clientX, y: c.clientY }, to: { x: c.clientX, y: c.clientY } }));
      },
      onPointerMove: (c) => {
        n && r({ from: n.from, to: { x: c.clientX, y: c.clientY } });
      },
      onPointerUp: (c) => {
        const l = o.current, u = n == null ? void 0 : n.from;
        if (o.current = null, r(null), !l || !u) return;
        const d = np(l.canvas.getBoundingClientRect(), u, { x: c.clientX, y: c.clientY });
        d && e({ page: l.page, pane: l.pane, region: d, canvas: l.canvas, point: { x: u.x, y: u.y, target: l.slot } });
      },
      children: [
        /* @__PURE__ */ g("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ g("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const ma = 5e4, Oy = 2e4;
function xr(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function sT(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function Fy(e, t = null) {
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
function zy(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function Nc(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function aT(e, t) {
  var r;
  const n = Nc(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function iT(e) {
  var o, s;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((s = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : s.trim()) || null;
}
function By(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((s) => s.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Hy(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Hy(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Uy(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const s = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const a = By(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: zy(o.selection, n),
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
function jy(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, s = (o == null ? void 0 : o.document_id) || t || null, a = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: s, session_id: a }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: xr(e.question.text, ma), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: xr(e.answer.text, ma),
      thought: e.answer.thought ? xr(e.answer.thought, Oy) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function Wy(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function Ky(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function qy(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function Vy(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const Xy = 50, _c = 2, Pr = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function Jy() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function pa(e) {
  var n, r, o, s;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((s = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : s.reason) || (e instanceof Error ? e.message : "")}`;
}
function Yy({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [s, a] = N(!1), [i, c] = N(Pr), [l, u] = N(!1), [d, f] = N(""), [p, v] = N("idle"), [y, m] = N(null), [b, w] = N(0), [h, k] = N([]), S = _((B) => {
    m(B), k([]);
  }, []), P = _((B) => k((Z) => [...Z, B].slice(-_c)), []), [T, I] = N(() => /* @__PURE__ */ new Map()), M = A(/* @__PURE__ */ new Set()), L = A(/* @__PURE__ */ new Map()), x = (B) => {
    if (!B) return null;
    const Z = L.current.get(B);
    return Z || (E.current.records.some((J) => J.message_id === B) ? B : null);
  }, E = A(i);
  E.current = i;
  const R = A(t);
  R.current = t;
  const C = A(0), O = _(async (B, Z, J, ce = []) => {
    if (!r) return;
    const pe = await r.messages(B.conversation_id, { limit: Xy, ...J ? { beforeSeq: J } : {} }), Y = [...pe.messages, ...ce];
    C.current += 1;
    const re = {
      conversation: B,
      main: Z ?? B,
      records: Y,
      compactions: pe.compactions || [],
      hasMore: pe.has_more,
      key: `${B.conversation_id}:${C.current}`,
      initial: Uy(Y, pe.compactions || [], R.current.documentId)
    };
    E.current = re, c(re);
  }, [r]), W = _(async () => {
    a(!0);
    const B = E.current.conversation;
    if (!(!r || (B == null ? void 0 : B.kind) === "main" && B.status !== "archived")) {
      u(!0), f("");
      try {
        const Z = await r.main(R.current.documentId || void 0);
        await O(Z, Z);
      } catch (Z) {
        f(Z instanceof Error ? Z.message : String(Z));
      } finally {
        u(!1);
      }
    }
  }, [r, O]), ae = _((B) => {
    S(B), W();
  }, [W]), ne = A(t.documentId);
  D(() => {
    ne.current !== t.documentId && (ne.current = t.documentId, E.current = Pr, c(Pr), S(null), I(/* @__PURE__ */ new Map()), L.current.clear(), s && W());
  }, [t.documentId, s, W]);
  const oe = _(async () => {
    const B = E.current, Z = B.records[0];
    if (!(!B.conversation || !Z || !B.hasMore)) {
      u(!0);
      try {
        await O(B.conversation, B.main, Z.seq, B.records);
      } finally {
        u(!1);
      }
    }
  }, [O]), he = _(async (B) => {
    const Z = () => E.current.records.some((J) => J.message_id === B);
    for (let J = 0; J < 20 && !Z() && E.current.hasMore; J += 1) await oe();
    for (const [J, ce] of L.current) if (ce === B) return J;
    return Z() ? B : null;
  }, [oe]), X = _(async (B) => {
    const J = E.current.conversation;
    if (!r || !J) return;
    for (const ue of B.memoryIds) M.current.add(ue);
    let ce = B.memoryIds;
    if (!ce.length && o && B.startedAt) {
      const ue = Ky(
        await o.list({ source_conversation_id: J.conversation_id, created_after: Wy(B.startedAt) }).catch(() => []),
        M.current
      );
      for (const Q of ue) M.current.add(Q.id);
      ce = ue.map((Q) => Q.id);
      const U = B.answerId;
      ue.length && U && I((Q) => new Map(Q).set(U, ue));
    }
    const pe = jy({ ...B, memoryIds: ce }, R.current.documentId, Jy(), x(B.editedFrom));
    let Y;
    try {
      Y = await r.append(J.conversation_id, pe);
    } catch (ue) {
      if (J.kind !== "side" || !/ask_conversation_not_open/.test(pa(ue))) throw ue;
      await r.reopen(J.conversation_id), Y = await r.append(J.conversation_id, pe);
    }
    const [re, ge] = Y.messages;
    B.questionId && re && L.current.set(B.questionId, re.message_id), B.answerId && ge && L.current.set(B.answerId, ge.message_id), c((ue) => {
      var U;
      return ((U = ue.conversation) == null ? void 0 : U.conversation_id) === J.conversation_id ? { ...ue, conversation: Y.conversation, records: [...ue.records, ...Y.messages] } : ue;
    }), n == null || n(Y.messages), Y.compaction_due && J.kind === "main" && r.compact(J.conversation_id).then(() => w((ue) => ue + 1), () => {
    });
  }, [r, o, n]), G = _(async (B) => {
    const Z = E.current.conversation, J = x(B);
    if (!r || !Z || !J) return null;
    try {
      await r.supersede(Z.conversation_id, J);
    } catch (Y) {
      if (!/ask_message_superseded/.test(pa(Y))) throw Y;
    }
    const ce = E.current.records.find((Y) => Y.message_id === J), pe = E.current.records.findIndex((Y) => Y.message_id === J);
    return c((Y) => ({ ...Y, records: Y.records.map((re, ge) => ge >= pe && pe >= 0 && !re.superseded_at ? { ...re, superseded_at: "now" } : re) })), (ce == null ? void 0 : ce.selection) ?? null;
  }, [r]), ve = _((B) => {
    X(B).catch((Z) => f(`这一轮没存上：${Z instanceof Error ? Z.message : String(Z)}`));
  }, [X]), H = _(async (B) => {
    var ce;
    const Z = E.current, J = Z.main;
    if (!(!r || !J || ((ce = Z.conversation) == null ? void 0 : ce.kind) !== "main")) {
      f("");
      try {
        const pe = qy(Z.records, B), Y = await r.fork({
          parent_id: J.conversation_id,
          ...pe ? { forked_from_message_id: pe } : {},
          title: Vy(B.text),
          ...R.current.documentId ? { document_id: R.current.documentId } : {}
        });
        await O(Y, J);
      } catch (pe) {
        f(`开不了副对话：${pe instanceof Error ? pe.message : String(pe)}`);
      }
    }
  }, [r, O]), F = _(async (B) => {
    const Z = E.current.main;
    if (r)
      try {
        await O(await r.get(B), Z);
      } catch (J) {
        f(`打不开副对话：${J instanceof Error ? J.message : String(J)}`);
      }
  }, [r, O]), V = _(async () => {
    const B = E.current.main;
    B && await O(B, B).catch(() => {
    });
  }, [O]), me = _(async () => {
    const B = E.current.conversation;
    if (!(!r || (B == null ? void 0 : B.kind) !== "side")) {
      v("busy");
      try {
        await r.close(B.conversation_id), v("idle"), await V();
      } catch {
        v("failed");
      }
    }
  }, [r, V]), se = _(async () => r != null && r.archived ? r.archived(R.current.documentId) : [], [r]), le = _(async (B) => {
    f(""), S(null);
    try {
      await O(B, E.current.main);
    } catch (Z) {
      f(`打不开这个对话：${Z instanceof Error ? Z.message : String(Z)}`);
    }
  }, [O, S]), ie = _(async () => {
    const B = E.current.main;
    if (!r || !B) return;
    await r.archive(B.conversation_id);
    const Z = await r.main(R.current.documentId || void 0);
    await O(Z, Z);
  }, [r, O]);
  return {
    visible: s,
    view: i,
    loading: l,
    error: d,
    pending: y,
    compacted: b,
    setPending: S,
    extras: h,
    addExtra: P,
    closingSide: p,
    notices: T,
    persistent: !!r,
    openMain: W,
    ask: ae,
    close: _(() => a(!1), []),
    loadEarlier: oe,
    locate: he,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: x,
    onTurn: ve,
    rewrite: G,
    fork: H,
    openSide: F,
    backToMain: V,
    closeSide: me,
    archiveMain: ie,
    listArchived: se,
    viewArchived: le,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function ga(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const s = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", a = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = Fy({ item_ids: [], ...r, page: o, pane: s }, n(a, s, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function Gy({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, s] = N([]), a = A(0), i = A(r);
  i.current = r;
  const c = () => (a.current += 1, a.current);
  D(() => {
    var p, v;
    if (s([]), !e || !t) return;
    let d = !1;
    const f = (y) => {
      !d && y.length && s((m) => [...m, ...y]);
    };
    return (p = e.threads) == null || p.list(t).then(
      (y) => f(y.map((m) => ({ key: c(), anchor: m.anchor, threadId: m.threadId, title: m.title }))),
      () => {
      }
    ), (v = e.conversations) == null || v.bookMessages(t).then(
      (y) => f(y.map((m) => ga(m, c(), i.current)).filter((m) => !!m)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = _((d) => {
    const f = d.filter((p) => !p.document_id || p.document_id === t).map((p) => ga(p, c(), i.current)).filter((p) => !!p);
    f.length && s((p) => [...p.filter((v) => !f.some((y) => y.messageId === v.messageId)), ...f]);
  }, [t]), u = _((d) => s((f) => f.filter((p) => p.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function Zy(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function Qy(e, t, n) {
  var o;
  const r = Nc(e);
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
function eb({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ g(To, { size: 13, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const s = e(r), a = (o.selection || o.text).trim();
      s && a && n(s, a, t(o.questionId));
    }
  };
}
function tb({ saved: e, onShow: t, onDone: n }) {
  return D(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ g("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ $(Te, { children: [
    /* @__PURE__ */ g(To, { size: 13, "aria-hidden": !0 }),
    /* @__PURE__ */ $("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ g(ee, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ $("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const nb = yo(() => import("./ReaderAskPanel-zXRrsZSV.js"));
function rb({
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
  jumpToBlock: p,
  pdfDocuments: v,
  loadTranslatedPdf: y,
  currentPage: m,
  visibleMode: b,
  activePanel: w = null,
  panelHost: h = null
}) {
  const k = K(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), S = _((j, z, q) => {
    const te = j ? s.find((de) => de.itemId === j) : null, fe = te ? ct(te, a, z) : null, ke = fe && fe.box.page === q ? lt(fe, 1, 1) : null;
    return ke ? { x: ke.left, y: ke.top } : null;
  }, [s, a]), P = Gy({ port: e, documentId: n, resetKey: l, pointOf: S }), T = Yy({ port: e, book: k, onAppended: P.addRecords }), I = cy({ port: e, jobId: r, regions: s, metadata: a, goToPage: u, pdf: v.source, visibleMode: b }), [M, L] = N(null), [x, E] = N(null), R = _(
    (j, z, q, te) => Ey({
      pageElement: (j == null ? void 0 : j.closest(`[${Me}]`)) ?? null,
      clientX: z,
      clientY: q,
      itemId: c(),
      selection: te,
      regions: s,
      bookmarks: i,
      metadata: a
    }),
    [c, s, i, a]
  ), C = _(() => {
    var z;
    const j = la(((z = globalThis.getSelection) == null ? void 0 : z.call(globalThis)) ?? null);
    return !j.text || !j.element || !j.rect ? null : R(j.element, j.rect.left + j.rect.width / 2, j.rect.top + j.rect.height / 2, j.text);
  }, [R]), [O, W] = N(null), [ae, ne] = N(null), oe = A({ visible: T.visible, pending: T.pending, legacy: x });
  oe.current = { visible: T.visible, pending: T.pending, legacy: x };
  const he = A(0), X = _((j) => {
    const z = ++he.current;
    Ly(j, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then((q) => {
      z === he.current && G(q);
    });
  }, [e, r, s, a, T.ask]), G = (j) => {
    const { visible: z, pending: q, legacy: te } = oe.current;
    if (z && !te && q && !ob(q, j)) {
      W(j);
      return;
    }
    W(null), E(null), T.ask(j);
  };
  D(() => {
    (!T.pending || !T.visible) && W(null);
  }, [T.pending, T.visible]);
  const ve = K(() => O ? {
    label: sb(O),
    replace: () => {
      W(null), T.setPending(O);
    },
    ...T.extras.length < _c ? {
      add: () => {
        W(null), T.addExtra(O);
      }
    } : {},
    dismiss: () => W(null)
  } : null, [O, T.extras.length, T.setPending, T.addExtra]);
  D(() => {
    if (!e) return;
    const j = (z) => {
      var fe;
      if (z.key !== "?" || z.metaKey || z.ctrlKey || z.altKey || z.defaultPrevented) return;
      const q = z.target;
      if ((fe = q == null ? void 0 : q.closest) != null && fe.call(q, "input, textarea, select, [contenteditable='true']")) return;
      const te = C();
      te && (z.preventDefault(), z.stopImmediatePropagation(), X(te));
    };
    return window.addEventListener("keydown", j, !0), () => window.removeEventListener("keydown", j, !0);
  }, [e, C, X]);
  const H = A(v);
  H.current = v;
  const F = A(y);
  F.current = y;
  const V = _(async ({ page: j, pane: z, region: q, canvas: te }) => {
    var de;
    const fe = H.current[z] ?? (z === "translated" ? await ((de = F.current) == null ? void 0 : de.call(F)) ?? null : null);
    let ke;
    if (fe)
      ke = await rp(fe, j, q);
    else {
      const Se = te ?? document.querySelector(`[${xe}="${z}"] [${Me}="${j}"] canvas`);
      if (!Se) throw new Error(`第 ${j} 页还没画出来，翻到那一页再试`);
      ke = await op(Se, q);
    }
    return new File([ke], sp(j, q), { type: "image/png" });
  }, []), [me, se] = N(null), le = A(T.pending);
  le.current = T.pending;
  const ie = K(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ g(gu, { size: 15, "aria-hidden": !0 }),
    run: () => {
      const j = le.current, z = (j == null ? void 0 : j.pane) || (b === "translated" ? "translated" : "source");
      return V({ page: (j == null ? void 0 : j.page) || m() || 1, pane: z, region: lr });
    }
  }], [V, m, b]), [B, Z] = N(!1), [J, ce] = N(""), pe = _(async (j) => {
    Z(!1), ce("");
    try {
      const z = await V(j), q = R(j.point.target, j.point.x, j.point.y, "");
      se((te) => ({ id: ((te == null ? void 0 : te.id) || 0) + 1, files: [z] })), q ? X({ ...q, itemId: null, sourceText: "", translatedText: "" }) : T.openMain();
    } catch (z) {
      ce(z instanceof Error ? z.message : String(z));
    }
  }, [V, R, X]), Y = _(() => Z(!1), []), re = _(() => {
    ce(""), Z((j) => !j);
  }, []), ge = _(async (j) => {
    if (j.threadId && (e != null && e.threads) && n) {
      try {
        const z = await e.threads.get(n, j.threadId);
        E({ anchor: z.anchor || j.anchor, messages: z.messages || [], mark: j });
      } catch {
        E({ anchor: j.anchor, messages: [], mark: j });
      }
      return;
    }
    await ue(j.messageId);
  }, [e, n]), ue = async (j) => {
    E(null), await T.openMain();
    const z = j ? await T.locate(j) : null;
    z && ne((q) => ({ id: z, serial: ((q == null ? void 0 : q.serial) || 0) + 1 }));
  }, U = A(ue);
  U.current = ue;
  const Q = _((j) => {
    var z;
    return void U.current((z = j.source) == null ? void 0 : z.messageId);
  }, []), be = K(() => t.enabled ? eb({
    anchorOf: (j) => Qy(j, S, b === "translated" ? "translated" : "source"),
    sourceOf: (j) => {
      var te;
      const z = (te = T.view.conversation) == null ? void 0 : te.conversation_id, q = j ? T.storedIdOf(j) : null;
      return z && q ? { conversationId: z, messageId: q } : null;
    },
    save: (j, z, q) => {
      t.create(j, z, q).then(
        (te) => L((fe) => ({ note: te, error: "", serial: ((fe == null ? void 0 : fe.serial) || 0) + 1 })),
        (te) => L((fe) => ({ note: null, error: te instanceof Error ? te.message : String(te), serial: ((fe == null ? void 0 : fe.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, S, b, T.view.conversation, T.storedIdOf]), $e = _((j) => {
    u(j.anchor.page, j.anchor.pane, "笔记"), t.setOpen({ id: j.id, editing: !1 }), L(null);
  }, [u, t.setOpen]), ze = _((j) => {
    var te;
    if (!e) return [];
    const z = la(((te = globalThis.getSelection) == null ? void 0 : te.call(globalThis)) ?? null), q = R(j.target, j.clientX, j.clientY, z.element ? z.text : "");
    return q ? [{
      key: "ask",
      label: q.selection ? "问这段" : "在这里提问",
      hint: q.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: q.selection ? "提问" : void 0,
      onSelect: () => X(q)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        ce(""), Z(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !q.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(Zy(q, o))
    }] : []] : [];
  }, [e, R, X, t.enabled, t.startDraft, o]), Ne = x ? {
    anchor: x.anchor,
    messages: x.messages,
    onClose: () => E(null),
    onDelete: e != null && e.threads && x.mark.threadId ? () => {
      e.threads.remove(n, x.mark.threadId).catch(() => {
      }), P.removeMark(x.mark.key), E(null);
    } : void 0
  } : null, je = K(() => f ? (j, z) => {
    f(j, z ?? void 0), requestAnimationFrame(() => p(j, "translated"));
  } : null, [f, p]), We = _((j) => rc(s, j), [s]), [Ve, nt] = N(0), Ye = _(({ mode: j, width: z }) => {
    nt(j === "dock" ? Math.round(z) : 0);
  }, []), rt = !T.persistent || !!T.view.conversation || !!T.error, [Ge, dt] = N(0);
  D(() => {
    if (!T.visible) return;
    dt(m());
    let j = 0;
    const z = () => {
      window.clearTimeout(j), j = window.setTimeout(() => dt(m()), 200);
    };
    return document.addEventListener("scroll", z, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", z, { capture: !0 }), window.clearTimeout(j);
    };
  }, [T.visible, m]);
  const Le = e && (T.visible && rt || x) ? /* @__PURE__ */ g(go, { fallback: null, children: /* @__PURE__ */ g(
    nb,
    {
      port: e,
      jobId: r,
      book: k,
      ask: T,
      legacy: Ne,
      onShowSelection: ({ page: j, pane: z }) => u(j, z, "提问"),
      onJumpToPage: (j) => u(j, void 0, "提问"),
      pageCount: d,
      onLayout: Ye,
      dockTaken: w !== null,
      dockHost: h,
      onEditBlock: je,
      canEditBlock: We,
      attachTools: ie,
      attachRequest: me,
      reading: Ge > 0 ? { page: Ge, pane: b === "translated" ? "translated" : "source" } : null,
      contextOffer: ve,
      focusMessage: ae,
      extraAnswerActions: be ? [be] : void 0,
      citations: I.citations
    }
  ) }) : null, Be = _(() => L(null), []), He = B || J || M ? /* @__PURE__ */ $(Te, { children: [
    B ? /* @__PURE__ */ g(Dy, { onDone: (j) => void pe(j), onCancel: Y }) : null,
    J ? /* @__PURE__ */ $("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => ce(""), children: [
      "截图没成：",
      J
    ] }) : null,
    /* @__PURE__ */ g(tb, { saved: M, onShow: $e, onDone: Be })
  ] }) : null, Ke = T.visible && rt || !!x, ye = T.close, zt = _(() => {
    if (Ke) {
      E(null), ye();
      return;
    }
    T.openMain();
  }, [Ke, ye, T.openMain]);
  return { marks: P.marks, onMark: ge, menuItems: ze, panel: Le, overlay: He, cropping: B, toggleCrop: re, open: T.openMain, toggle: zt, showing: Ke, reserveRight: Ke ? Ve : 0, enabled: !!e, backToConversation: Q, citationFlash: I.flash, openCitation: I.openRef };
}
function ob(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function sb(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const ab = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function ib() {
  const e = tt(), t = K(() => {
    try {
      return et().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r } = Ko(), o = rb({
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
  }), { marks: s, onMark: a, menuItems: i, panel: c, overlay: l, cropping: u, toggleCrop: d, enabled: f, toggle: p, showing: v, reserveRight: y, backToConversation: m, citationFlash: b, openCitation: w } = o, h = n.enabled;
  D(() => (r.current = f ? { backToConversation: m, openCitation: w } : {}, () => {
    r.current = {};
  }), [r, f, m, w]);
  const k = K(() => f ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: gi,
      pressed: v,
      onClick: p
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: yu,
      place: "bottom",
      pressed: u,
      onClick: d
    }],
    menuItems: i,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: s.length || n.notes.length || n.draft || b ? ({ page: S, width: P, height: T, pane: I }) => /* @__PURE__ */ $(Te, { children: [
      /* @__PURE__ */ g(iy, { flash: b, page: S, pane: I, width: P, height: T }),
      s.length ? /* @__PURE__ */ g(Sg, { marks: s, page: S, height: T, onOpen: a }) : null,
      h ? /* @__PURE__ */ g(Zg, { notes: n, page: S, height: T, onBack: m, onCite: w, pane: I, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: ab,
    reserveRight: y,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: u
  } : {}, [f, i, s, a, p, v, y, u, d, h, n, m, e.visibleMode, b, w]);
  return Mt(k), /* @__PURE__ */ $(Te, { children: [
    c,
    l
  ] });
}
const cb = { id: "ask", title: "提问", Component: ib };
function lb({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ $("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ g("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ g(ee, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function Lc(e) {
  const t = A(!1);
  return e && (t.current = !0), t.current;
}
const ub = yo(() => import("./AnnotationsPanel-DNemoa2h.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), Cc = { id: Wo, label: "批注", short: "批注", Icon: To, needsJob: !1, width: 340 };
function db() {
  const e = tt(), t = e.activePanel === Cc.id;
  if (!Lc(t)) return null;
  const r = /* @__PURE__ */ g(go, { fallback: null, children: /* @__PURE__ */ g(ub, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? Mo(r, e.panelHost) : r;
}
function fb() {
  const { activePanel: e, versionId: t } = tt(), { removed: n, undo: r, problem: o, canWrite: s, notes: a, focus: i, bridge: c } = Ko(), l = K(() => s ? {
    book: {
      notes: {
        state: a,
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
  } : {}, [s, a, t, i, c]);
  return Mt(l), /* @__PURE__ */ $(Te, { children: [
    /* @__PURE__ */ g(db, {}),
    /* @__PURE__ */ g(lb, { removed: n, onUndo: r }),
    o && e !== Wo ? /* @__PURE__ */ g("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const hb = {
  id: "annotations",
  title: "批注",
  Component: fb,
  panels: [Cc]
};
function Qr() {
  try {
    return et().translationVersions ?? null;
  } catch {
    return null;
  }
}
function mb(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function pb(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function gb(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function yb({ documentId: e, jobId: t }) {
  const [n, r] = N([]), [o, s] = N(null);
  D(() => {
    r([]);
    const i = Qr();
    if (!i || !e) return;
    let c = !1;
    return i.list(e).then((l) => {
      c || (r(l.versions), s(l.currentVersionId));
    }).catch(() => {
    }), () => {
      c = !0;
    };
  }, [e, t]);
  const a = pb(n, t, o);
  return K(() => ({ versions: n, readingVersionId: a }), [n, a]);
}
function bb({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, s] = N(null), [a, i] = N(""), [c, l] = N(""), u = A(0);
  D(() => {
    u.current += 1, s(null), i(""), l("");
  }, [e, t]);
  const d = _((v) => {
    const y = Qr(), m = n.find((w) => w.versionId === v);
    if (!y || !m || !e) return;
    const b = ++u.current;
    i(v), l(""), (async () => {
      const w = et(), h = await y.resolveJob(e, v);
      if (!h) throw new Error("这一份还没有能读的译文。");
      const k = await w.loadReaderPayload(h, { includeOptionalArtifacts: !0 }), S = w.resolveReaderTranslatedPdfUrl(k.jobPayload, k.manifestPayload);
      if (!S) throw new Error("这一份没有译文 PDF。");
      return { versionId: v, name: m.name, jobId: h, url: S, regions: mb(di(k.regionsPayload)) };
    })().then((w) => {
      b === u.current && s(w);
    }).catch((w) => {
      b === u.current && l((w == null ? void 0 : w.message) || "这一份打不开。");
    }).finally(() => {
      b === u.current && i("");
    });
  }, [e, n]), f = _(() => {
    u.current += 1, s(null), i(""), l("");
  }, []), p = _(async () => {
    var m, b;
    const v = Qr();
    if (!v || !o || !e) return;
    try {
      await v.select(e, o.versionId);
    } catch (w) {
      l((w == null ? void 0 : w.message) || "换不过去，请稍后再试。");
      return;
    }
    const y = (m = globalThis.location) == null ? void 0 : m.href;
    y && ((b = globalThis.history) == null || b.replaceState(globalThis.history.state, "", gb(y, o.jobId))), s(null);
  }, [o, e]);
  return K(() => ({
    available: n.length >= 2,
    versions: n,
    readingVersionId: r,
    compared: o,
    loading: a,
    error: c,
    choose: d,
    clear: f,
    adopt: p
  }), [n, r, o, a, c, d, f, p]);
}
function wb(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: bu,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ g(Kp, { compare: e, onDone: t })
  } : null;
}
function vb(e) {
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
function kb() {
  var i;
  const e = tt(), t = bb({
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
  const a = K(() => {
    const c = wb(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: vb(t) };
  }, [t]);
  return Mt(a), null;
}
const Sb = { id: "compare", title: "对比版本", Component: kb }, eo = "data-page-surface", to = /* @__PURE__ */ new WeakMap();
function Tb(e, t) {
  return to.set(e, t), e.setAttribute(eo, ""), () => {
    to.delete(e), e.removeAttribute(eo);
  };
}
function Pn(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${eo}]`);
  return t ? to.get(t) ?? null : null;
}
function qo(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = Pn(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function $c(e) {
  var i;
  if (!e || e.isCollapsed || !e.rangeCount) return [];
  const t = e.getRangeAt(0), n = t.commonAncestorContainer, r = n.nodeType === 3 ? [n] : (() => {
    const c = [], l = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let u = l.nextNode(); u; u = l.nextNode()) t.intersectsNode(u) && c.push(u);
    return c;
  })(), o = [], s = /* @__PURE__ */ new Map();
  for (const c of r) {
    const l = (i = c.parentElement) == null ? void 0 : i.closest(Yr);
    if (!l) continue;
    const u = l.closest(`.${nn}`) ?? l;
    let d = s.get(u);
    d || (d = u.getBoundingClientRect(), s.set(u, d));
    const f = document.createRange();
    if (f.selectNodeContents(c), c === t.startContainer && f.setStart(c, t.startOffset), c === t.endContainer && f.setEnd(c, t.endOffset), !!f.toString().trim())
      for (const p of f.getClientRects()) {
        const v = Math.max(p.left, d.left), y = Math.min(p.right, d.right);
        y - v > 0.5 && o.push({ left: v, top: p.top, right: y, bottom: p.bottom });
      }
  }
  const a = n.nodeType === 1 ? n : n.parentElement;
  for (const c of (a == null ? void 0 : a.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!t.intersectsNode(c)) continue;
    const l = c.getBoundingClientRect();
    l.width > 0.5 && o.push({ left: l.left, top: l.top, right: l.right, bottom: l.bottom });
  }
  return py(o);
}
const Un = (e) => Math.min(1, Math.max(0, e));
function Eb(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, s = (r.top + r.bottom) / 2, a = t.find((f) => o >= f.left && o <= f.left + f.width && s >= f.top && s <= f.top + f.height);
    if (!a || a.width <= 0 || a.height <= 0) continue;
    const i = Un((r.left - a.left) / a.width), c = Un((r.top - a.top) / a.height), l = { x: i, y: c, w: Un((r.right - a.left) / a.width) - i, h: Un((r.bottom - a.top) / a.height) - c };
    if (l.w <= 0 || l.h <= 0) continue;
    const u = `${a.pane}:${a.page}`, d = n.get(u) ?? { page: a.page, pane: a.pane, rects: [] };
    d.rects.push(l), n.set(u, d);
  }
  return [...n.values()];
}
function Vo(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(cr)) || 0;
  return {
    page: Number(e.getAttribute(Me)) || 0,
    pane: e.getAttribute(xe) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function Dc(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = $c(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${Me}][${xe}]`)) {
    const s = Vo(o);
    s && r.push(s);
  }
  return Eb(n, r);
}
const xb = ".textLayer", ya = 8, Pb = 34, Mb = 56;
function Oc(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function vn(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = yy(n);
  if (!r) return null;
  const o = Ic(e);
  if (!o) return null;
  const s = r.closest(`[${Me}]`);
  return {
    text: o,
    page: Math.max(1, Number(s == null ? void 0 : s.getAttribute(Me)) || 1),
    pane: (s == null ? void 0 : s.getAttribute(xe)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function Xo(e) {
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
const Fc = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function Rb() {
  const e = vn();
  return e ? [{ key: "copy", label: "复制", hint: Fc ? "⌘C" : "Ctrl+C", onSelect: () => {
    Xo(e.text);
  } }] : [];
}
function Ib(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Ab(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), s = o.top + o.height / 2;
    return n && Math.abs(s - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: s, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function Nb(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function ba(e, t) {
  const n = Oc(e), r = n == null ? void 0 : n.closest(xb), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const s = Ib(r), a = s.indexOf(o);
  if (a < 0) return null;
  const i = Math.max(0, a - 60), c = s.slice(i, Math.min(s.length, a + 61)), l = my(Ab(c), a - i);
  if (!l) return null;
  const u = Nb(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function _b(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = ba(t.startContainer, "start"), r = ba(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function Lb({ menuItemsAt: e }) {
  const t = A(null), n = A(!1), r = A(!1), o = A(0), s = A(e);
  s.current = e;
  const [a, i] = N(null), c = A(null), l = _(() => {
    var I;
    o.current = 0;
    const d = t.current;
    if (!d) return;
    const f = ((I = globalThis.getSelection) == null ? void 0 : I.call(globalThis)) ?? null, p = $c(f), v = p.length && f ? Pn(Oc(f.getRangeAt(0).startContainer)) : null, y = v ? p.flatMap((M) => v.project(M) ?? []) : p, m = v ? [] : y, b = d.getBoundingClientRect();
    for (; d.children.length > m.length; ) d.lastElementChild.remove();
    if (m.forEach((M, L) => {
      const x = d.children[L] ?? d.appendChild(document.createElement("div"));
      x.className = "reader-selection-band", x.style.left = `${M.left - b.left}px`, x.style.top = `${M.top - b.top}px`, x.style.width = `${M.right - M.left}px`, x.style.height = `${M.bottom - M.top}px`;
    }), !n.current) return;
    const w = vn(f);
    if (!w || !y.length) {
      n.current = !1, i(null);
      return;
    }
    const h = y[0], k = y[y.length - 1], S = (Math.min(...y.map((M) => M.left)) + Math.max(...y.map((M) => M.right))) / 2 - b.left, P = h.top - b.top - ya - Pb, T = P >= Mb ? P : k.bottom - b.top + ya;
    i((M) => {
      var R;
      const L = M && M.text === w.text ? M.actions : s.current({
        target: w.layer,
        clientX: (p[0].left + p[0].right) / 2,
        clientY: (p[0].top + p[0].bottom) / 2,
        page: w.page
      }).filter((C) => C.inSelectionBar), x = ((R = c.current) == null ? void 0 : R.offsetWidth) || 220, E = Math.min(Math.max(S, x / 2 + 8), b.width - x / 2 - 8);
      return M && M.text === w.text && Math.abs(M.left - E) < 0.5 && Math.abs(M.top - T) < 0.5 ? M : { left: E, top: T, text: w.text, page: w.page, pane: w.pane, actions: L };
    });
  }, []), u = _(() => {
    o.current || (o.current = requestAnimationFrame(l));
  }, [l]);
  return D(() => {
    const d = t.current, f = d == null ? void 0 : d.parentElement, p = d == null ? void 0 : d.closest(`.${Ci}`);
    if (!d || !f) return;
    const v = () => {
      p && delete p.dataset.selectPane;
    }, y = (h) => {
      var P, T, I;
      const k = h.target;
      if (k && ((P = c.current) != null && P.contains(k))) return;
      n.current = !1, i(null);
      const S = (I = (T = k == null ? void 0 : k.closest) == null ? void 0 : T.call(k, `[${Me}][${xe}]`)) == null ? void 0 : I.getAttribute(xe);
      r.current = !!(S || Pn(k)) && h.button === 0, p && S && h.button === 0 && (p.dataset.selectPane = S);
    }, m = (h) => {
      var P;
      v();
      const k = r.current;
      if (r.current = !1, h.button !== 0 || !k) return;
      const S = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null;
      vn(S) && (_b(S), n.current = !0, u());
    }, b = (h) => {
      const k = vn();
      !k || !h.clipboardData || (h.clipboardData.setData("text/plain", k.text), h.preventDefault());
    }, w = (h) => {
      h.key === "Escape" && n.current && (h.stopPropagation(), n.current = !1, i(null));
    };
    return f.addEventListener("pointerdown", y, !0), window.addEventListener("pointerup", m), window.addEventListener("pointercancel", v), document.addEventListener("selectionchange", u), document.addEventListener("copy", b), document.addEventListener("keydown", w), f.addEventListener("scroll", u, { capture: !0, passive: !0 }), window.addEventListener("resize", u), () => {
      v(), o.current && cancelAnimationFrame(o.current), f.removeEventListener("pointerdown", y, !0), window.removeEventListener("pointerup", m), window.removeEventListener("pointercancel", v), document.removeEventListener("selectionchange", u), document.removeEventListener("copy", b), document.removeEventListener("keydown", w), f.removeEventListener("scroll", u, { capture: !0 }), window.removeEventListener("resize", u);
    };
  }, [u]), /* @__PURE__ */ $(Te, { children: [
    /* @__PURE__ */ g("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    a ? /* @__PURE__ */ g(
      Cb,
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
function Cb({ bar: e, onDone: t, ref: n }) {
  const [r, o] = N(!1);
  return D(() => {
    if (!r) return;
    const s = setTimeout(() => o(!1), 1200);
    return () => clearTimeout(s);
  }, [r]), /* @__PURE__ */ $(
    "div",
    {
      ref: n,
      className: "reader-selection-bar",
      role: "toolbar",
      "aria-label": "选中的字",
      style: { left: e.left, top: e.top },
      onPointerDown: (s) => s.preventDefault(),
      children: [
        /* @__PURE__ */ $(
          ee,
          {
            className: "reader-selection-action",
            title: Fc ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              Xo(e.text).then((s) => o(s));
            },
            children: [
              r ? /* @__PURE__ */ g(wo, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ g(vo, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ g("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((s) => {
          const a = s.icon ?? gi;
          return /* @__PURE__ */ $(
            ee,
            {
              className: "reader-selection-action",
              title: s.hint ? `${s.label}（${s.hint}）` : s.label,
              onClick: () => {
                t(), s.onSelect();
              },
              children: [
                /* @__PURE__ */ g(a, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
                /* @__PURE__ */ g("span", { children: s.inSelectionBar })
              ]
            },
            s.key
          );
        })
      ]
    }
  );
}
function jn(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function wa(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const s = e[o];
    if (s.rects.some((a) => t >= a.x - r && t <= a.x + a.w + r && n >= a.y - r && n <= a.y + a.h + r)) return s;
  }
  return null;
}
function $b(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((s) => s.page === t && s.pane === n && s.text.trim() === o) ?? null;
}
const Db = 4e3, Ob = 104;
function zc(e, t) {
  const n = vn();
  if (!n) return null;
  const r = Dc().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, Db), s = r.map((i) => $b(t.highlights, i.page, i.pane, o));
  return { mark: () => {
    var c, l;
    const i = r.map(async (u, d) => {
      const f = u.pane;
      if (s[d]) return s[d];
      const p = u.rects[0], v = Ac(e.regions, e.metadata, f, u.page, { x: p.x + Math.min(p.w, 0.01), y: p.y + p.h / 2 });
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
  }, sames: s, done: s.every(Boolean) };
}
function Fb(e, t, n = null) {
  const r = zc(e, t);
  if (!r) return [];
  const { done: o, mark: s } = r;
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: wu,
    onSelect: () => {
      o || s();
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: yi,
    onSelect: () => void s()[0].then((a) => {
      a && n(a);
    })
  }] : []];
}
function zb({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const s = A(null), a = A(0), c = r !== null && (o.current !== r.serial || a.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return D(() => {
    if (!c) return;
    const u = r.serial;
    if (a.current === u) return;
    const d = setTimeout(() => {
      var f, p, v;
      o.current = u, a.current = u, (v = (p = (f = s.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : p.scrollIntoView) == null || v.call(p, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(d);
  }, [c, r == null ? void 0 : r.serial]), e.length ? /* @__PURE__ */ g("div", { ref: s, className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap((u) => u.rects.map((d, f) => /* @__PURE__ */ g(
    "div",
    {
      className: `reader-highlight is-${u.color}${u.id === c ? " is-pointed" : ""}`,
      style: { left: d.x * t, top: d.y * n, width: d.w * t, height: d.h * n }
    },
    `${u.id}-${f}${u.id === c ? `-${r == null ? void 0 : r.serial}` : ""}`
  ))) }) : null;
}
function Bb({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
  const [o, s] = N(!1);
  return /* @__PURE__ */ $(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (a) => a.preventDefault(),
      children: [
        t ? /* @__PURE__ */ $(ee, { className: "reader-selection-action", title: "给这段写批注", onClick: t, children: [
          /* @__PURE__ */ g(yi, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ $(ee, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          Xo(e.highlight.text).then((a) => {
            s(a), a && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ g(vo, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ $(ee, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ g(ir, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function Hb() {
  const e = tt(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: s, point: a, annotate: i, remove: c } = Ko(), [l, u] = N(null), d = A(0), f = A(!1);
  f.current = !!l;
  const { shellEl: p, versionId: v } = e;
  D(() => {
    if (!p || !r) return;
    const T = p.closest(".reader-stage") ?? p, I = (x) => {
      var ae, ne, oe, he;
      if (x.button !== 0 || ((ne = (ae = globalThis.getSelection) == null ? void 0 : ae.call(globalThis)) == null ? void 0 : ne.isCollapsed) === !1) return;
      const E = qo(x), R = (he = (oe = E.target) == null ? void 0 : oe.closest) == null ? void 0 : he.call(oe, `[${Me}][${xe}]`), C = R ? Vo(R) : null;
      if (!C) {
        Pn(E.target) && u(null);
        return;
      }
      const O = jn(t.highlights, C.page, C.pane, v), W = wa(O, (E.clientX - C.left) / C.width, (E.clientY - C.top) / C.height);
      u(W ? { highlight: W, left: Math.max(Ob, x.clientX), top: Math.max(8, x.clientY - 42) } : null), W && a(`highlight:${W.id}`, "page");
    }, M = () => u(null), L = (x) => {
      x.key !== "Escape" || !f.current || (x.stopPropagation(), M());
    };
    return T.addEventListener("click", I), T.addEventListener("scroll", M, { capture: !0, passive: !0 }), document.addEventListener("keydown", L), () => {
      T.removeEventListener("click", I), T.removeEventListener("scroll", M, { capture: !0 }), document.removeEventListener("keydown", L);
    };
  }, [p, r, t.highlights, v, a]);
  const { highlights: y, add: m, remove: b } = t, { regions: w, metadata: h } = e, k = _(() => Fb({ regions: w, metadata: h, versionId: v }, { highlights: y, add: m }, o ? i : null), [w, h, v, y, m, o, i]), S = K(() => ({
    mark: async () => {
      const T = zc({ regions: w, metadata: h, versionId: v }, { highlights: y, add: m });
      return T ? (await Promise.all(T.mark())).filter((M, L) => !!M && !T.sames[L]) : [];
    },
    at: (T, I, M, L) => wa(jn(y, T, I, v), M, L),
    erasable: ({ id: T }) => !T.startsWith("pending-") && !n.some(({ highlight: I, note: M }) => (I == null ? void 0 : I.id) === T && M),
    remove: ({ id: T }) => b(T),
    restore: ({ id: T, createdAt: I, ...M }) => m(M)
  }), [w, h, v, y, m, b, n]), P = K(() => r ? {
    menuItems: k,
    pageLayer: ({ page: T, pane: I, width: M, height: L, active: x }) => x && I !== "compare" ? /* @__PURE__ */ g(zb, { highlights: jn(y, T, I, v), width: M, height: L, focus: s, shown: d }) : null,
    book: {
      marker: S,
      paint: (T, I) => jn(y, T, I, v).map(({ id: M, rects: L }) => ({
        kind: "highlight",
        id: M,
        rects: L,
        pointed: (s == null ? void 0 : s.from) === "list" && s.key === `highlight:${M}` ? s.serial : void 0
      }))
    }
  } : {}, [r, k, y, v, s, S]);
  return Mt(P), /* @__PURE__ */ $(Te, { children: [
    l ? /* @__PURE__ */ g(
      Bb,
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
    t.error ? /* @__PURE__ */ g("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const Ub = { id: "highlights", title: "高亮", Component: Hb }, jb = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', Wn = 1.5;
function Wb(e, t) {
  const n = qe(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function Kb(e) {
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
function qb({ page: e, width: t, height: n, regions: r, metadata: o, text: s, arrivedAt: a }) {
  const { items: i, scale: c } = K(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((p, v) => (p.readingOrder ?? 0) - (v.readingOrder ?? 0));
    for (const p of d) {
      const v = Wb(p, s);
      if (!v) continue;
      const y = ct(p, o, "source");
      if (!y || y.box.page !== e) continue;
      const m = lt(y, t, n);
      !m || m.width < 2 || m.height < 2 || (!u && ((f = y.pageSize) != null && f.width) && (u = t / y.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: p.itemId,
          translatedText: v.content,
          status: "html",
          kind: v.kind,
          sourceText: p.source.text || "",
          typography: s === "source" && v.kind !== "display_formula" ? { font_family: jb } : void 0,
          rect: {
            left: m.left - Wn,
            top: m.top - Wn,
            width: m.width + Wn * 2,
            height: m.height + Wn * 2
          },
          changedAtSeq: a,
          changedNow: Date.now() - a < 1500
        }
      }));
    }
    return { items: l, scale: u || 1 };
  }, [r, o, s, e, t, n, a]);
  return i.length ? /* @__PURE__ */ g("div", { className: "reader-html-page", "data-html-page": e, "data-html-text": s, children: i.map(({ item: l, order: u }) => /* @__PURE__ */ g(
    "div",
    {
      className: "reader-html-block",
      "data-html-block": l.itemId,
      "data-html-kind": l.kind,
      style: { "--reader-html-order": u },
      children: /* @__PURE__ */ g(Oo, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const Vb = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], va = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function Xb() {
  var P;
  const e = tt(), [t, n] = N(null), [r, o] = N(0), [s, a] = N(!1), i = K(() => Kb(e.regions), [e.regions]), c = Ld(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", p = ((P = l == null ? void 0 : l.source.background) == null ? void 0 : P.url) || "", [v, y] = N(null);
  D(() => {
    if (y(null), !p) return;
    const T = new AbortController();
    return Ii(p, T.signal).then((I) => {
      !T.signal.aborted && I && y(I);
    }).catch((I) => {
      T.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", I);
    }), () => T.abort();
  }, [p]);
  const m = !e.sourceOnly, { metadata: b, visibleMode: w, setWorkspace: h, translatedPane: k } = e, S = K(() => {
    const T = (I) => {
      n(I), o(Date.now()), I && w === "translated" && h("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: vu,
        pressed: !!t,
        popup: (I) => /* @__PURE__ */ $("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          Vb.filter((M) => M.value !== "translated" || m).map((M) => /* @__PURE__ */ g(
            ee,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === M.value,
              title: M.hint,
              onClick: () => {
                T(M.value), I();
              },
              children: M.label
            },
            M.label
          )),
          t === "translated" && d ? /* @__PURE__ */ $(Te, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ $("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              va[d.reason] || va.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ g(
              ee,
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
          t === "translated" && f ? /* @__PURE__ */ $(Te, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ g("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          k.canHtml ? /* @__PURE__ */ $(Te, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ g(
              ee,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": k.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  k.setUsePdf(!k.usePdf), I();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          l ? /* @__PURE__ */ $(Te, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ g(
              ee,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": s,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  a((M) => !M), t || T("translated"), I();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ g("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: I, width: M, height: L, pane: x, active: E }) => !E || x !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ g(
        zo,
        {
          source: l.source,
          page: I,
          width: M,
          height: L,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: s,
          backgroundPdf: v
        }
      ) : /* @__PURE__ */ g(
        qb,
        {
          page: I,
          width: M,
          height: L,
          regions: i.get(I) ?? [],
          metadata: b,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, b, m, w, h, l, s, d, f, u, v, k]);
  return Mt(S), null;
}
const Jb = { id: "html-page", title: "HTML 页", Component: Xb };
function Bc(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function no(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = Bc(e, t), r.fillRect(0, 0, 1, 1);
  const [o, s, a] = r.getImageData(0, 0, 1, 1).data;
  return [o, s, a];
}
const fr = ["danger", "accent", "ok"], Hc = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function hr(e) {
  return e != null && e.tool ? e.tool === "pen" ? fr.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function Uc(e, t) {
  !t || t === hr(e) ? e.setTool(null) : fr.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const jc = (e, t) => fr.includes(e) ? no(`var(--${e})`, t) : [0, 0, 0];
function Yb({ tool: e, picture: t }) {
  const n = A(null);
  return D(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", jc(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ g("canvas", { ref: n, "aria-hidden": !0 });
}
function Wc({ ink: e, titles: t, onPick: n }) {
  const r = hr(e);
  return /* @__PURE__ */ g(Te, { children: Hc.map(({ key: o, picture: s, label: a }) => /* @__PURE__ */ g(
    ee,
    {
      className: "reader-ink-pen",
      "aria-label": a,
      title: (t == null ? void 0 : t[o]) ?? a,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        Uc(e, o), n == null || n();
      },
      children: /* @__PURE__ */ g(Yb, { tool: o, picture: s })
    },
    o
  )) });
}
function Gb(e) {
  const t = hr(e), [n, r] = N(null);
  return D(() => {
    var a;
    const o = (a = Hc.find(({ key: i }) => i === t)) == null ? void 0 : a.picture;
    if (!t || !o) return;
    let s = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, jc(t, document.body))).then((i) => {
      s || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function Zb(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Qb({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ $(Te, { children: [
    /* @__PURE__ */ g(Wc, { ink: e, onPick: r }),
    /* @__PURE__ */ g("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ g(ee, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ g(bi, { size: 17, strokeWidth: 2, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ g(
      ee,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ g(ir, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ g(
      ee,
      {
        className: "reader-ink-tool",
        "aria-label": "退出画笔",
        title: "退出画笔（Esc）",
        "data-ink-exit": "true",
        onClick: () => {
          e.setTool(null), r();
        },
        children: /* @__PURE__ */ g(bt, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function ka({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ g("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ g(Qb, { ink: e, page: t, onPick: n }) });
}
function ew(e) {
  const t = A(e);
  t.current = e, D(() => {
    const n = (r) => {
      if (Zb(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const tw = "danger", ro = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function Kc(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const Sa = 0.015, oo = "retainpdf.reader.ink.v1:";
function Ta(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(oo + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function nw(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(oo + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(oo + e);
    } catch {
    }
}
function qc(e, t, n, r, o, s) {
  const a = Sa * Sa;
  return e.filter((i) => Jo(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * s) ** 2 <= a)).map((i) => i.id);
}
function Jo(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function Vc(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function rw(e) {
  const [t, n] = N(null), [r, o] = N(tw), [s, a] = N(() => Ta(e)), i = A(s), c = A([]);
  D(() => {
    const m = Ta(e);
    i.current = m, a(m), c.current = [];
  }, [e]);
  const l = _((m) => {
    i.current = m, a(m), nw(e, m);
  }, [e]), u = _((m) => {
    const b = i.current, w = m(b);
    w !== b && (c.current = [...c.current.slice(-49), b], l(w));
  }, [l]), d = _((m) => {
    if (m.points.length < 1) return "";
    const b = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((w) => [...w, { ...m, id: b }]), b;
  }, [u]), f = _((m) => {
    u((b) => [...b, ...m.filter((w) => !b.some(({ id: h }) => h === w.id))]);
  }, [u]), p = _((m) => {
    m.length && u((b) => b.filter((w) => !m.includes(w.id)));
  }, [u]), v = _((m) => {
    u((b) => b.some((w) => w.page === m) ? b.filter((w) => w.page !== m) : b);
  }, [u]), y = _(() => {
    const m = c.current.pop();
    m && l(m);
  }, [l]);
  return K(
    () => ({ tool: t, color: r, strokes: s, setTool: n, setColor: o, add: d, restore: f, erase: p, undo: y, clearPage: v }),
    [t, r, s, d, f, p, y, v]
  );
}
const ow = "reader-ink-layer";
function sw(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([s, a]) => `${(s * t).toFixed(1)} ${(a * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function Ea({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ g(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: sw(e.points, t, n),
      style: { stroke: Kc(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function aw({ page: e, pane: t, width: n, height: r, ink: o, cursor: s }) {
  const [a, i] = N(null), c = A(!1), l = o.strokes.filter((b) => Jo(b, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (b) => {
    const w = b.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (b.clientX - w.left) / Math.max(1, w.width))),
      Math.min(1, Math.max(0, (b.clientY - w.top) / Math.max(1, w.height)))
    ];
  }, p = (b, w) => o.erase(qc(o.strokes, e, t, b, w, r / Math.max(1, n))), v = (b) => {
    if (!o.tool || b.button !== 0) return;
    b.preventDefault(), b.stopPropagation(), b.currentTarget.setPointerCapture(b.pointerId), c.current = !0;
    const [w, h] = f(b);
    o.tool === "eraser" ? p(w, h) : i([[w, h]]);
  }, y = (b) => {
    if (!c.current || !o.tool) return;
    b.stopPropagation();
    const [w, h] = f(b);
    o.tool === "eraser" ? p(w, h) : i((k) => k ? Vc(k, w, h) : [[w, h]]);
  }, m = (b) => {
    c.current && (c.current = !1, b.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: ro[o.tool], points: a }), i(null));
  };
  return /* @__PURE__ */ $(
    "svg",
    {
      className: ow,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && s ? { cursor: s } : void 0,
      onPointerDown: v,
      onPointerMove: y,
      onPointerUp: m,
      onPointerCancel: m,
      children: [
        l.map((b) => /* @__PURE__ */ g(Ea, { stroke: b, width: n, height: r }, b.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ g(Ea, { stroke: { tool: o.tool, color: d, width: ro[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const iw = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function cw(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Fr,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ $("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ g(Fr, { ...Pe }),
        /* @__PURE__ */ g("span", { className: "reader-ink-dot", style: { background: Kc(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (n) => /* @__PURE__ */ g(ka, { ink: e, onPick: n })
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ g(ka, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: s, active: a }) => a ? /* @__PURE__ */ g(aw, { page: n, pane: r, width: o, height: s, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => Jo(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: iw
  };
}
function lw() {
  const e = tt(), t = rw(e.resetKey);
  ew(t);
  const n = Gb(t), r = K(() => cw(t, n), [t, n]);
  return Mt(r), null;
}
const uw = { id: "ink", title: "画笔", Component: lw }, dw = yo(() => import("./ReaderMarkdownPanel-D6nXLXu4.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), Xc = { id: "markdown", label: "Markdown", short: "MD", Icon: ku, needsJob: !0 };
function fw() {
  const e = tt(), t = e.activePanel === Xc.id;
  if (!Lc(t)) return null;
  const r = /* @__PURE__ */ g(go, { fallback: null, children: /* @__PURE__ */ g(dw, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? Mo(r, e.panelHost) : r;
}
const hw = {
  id: "markdown",
  title: "Markdown",
  Component: fw,
  panels: [Xc]
}, Jc = "reader-xref", so = "data-xref", gn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, mw = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${gn})`), pw = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function ao(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function gw(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function yw(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function bw(e, t, n) {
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
function ww(e, t, n) {
  return (e.find((o) => qe(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function vw(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const s = qe(r), a = yw(r);
    if (s === "formula") {
      for (const v of a.matchAll(pw)) {
        const y = ao(v[1]);
        y && n({ key: `equation:${y}`, kind: "equation", label: y, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (s !== "text" && s !== "region") return;
    const i = mw.exec(a);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && a.length > 400) return;
    const l = gw(i[1]), u = ao(i[2]), d = bw(e, o, l), f = [...d.map((v) => v.itemId), r.itemId], p = new Map(e.map((v, y) => [v.itemId, y]));
    f.sort((v, y) => (p.get(v) ?? 0) - (p.get(y) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: ww(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const kw = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${gn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${gn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${gn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${gn})\s*[）)]`, "g"), kind: () => "equation" }
];
function Sw(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: s } of kw) {
    o.lastIndex = 0;
    for (const a of e.matchAll(o)) {
      const i = a.length > 2 ? a[1] : "", c = ao(a[a.length - 1]), l = `${s(i)}:${c}`;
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
function Tw(e, t) {
  return Sw(e, t).map((n) => ({ start: n.start, end: n.end, className: Jc, attrs: { [so]: n.key } }));
}
const Ew = { figure: "图", table: "表", equation: "式" };
function xa(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${Ew[e.kind]} ${e.label}`;
}
const Pa = { figure: "图", table: "表", formula: "公式", text: "文字" }, vt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function xw(e, t, n) {
  const r = ct(e, t, n), o = r ? lt(r, 1, 1) : null;
  if (!r || !o) return null;
  const s = lc({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: a, height: i } = r.pageSize;
  return { page: r.box.page, fraction: s, aspect: s.height * i / Math.max(1e-6, s.width * a) };
}
function Pw(e, t, n) {
  let r = 0, o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = ct(u, t, n), f = d ? lt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), s = Math.min(s, f.top), a = Math.max(a, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = lc({ left: o, top: s, width: a - o, height: i - s });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function Mw(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function Rw(e, t) {
  const n = (o) => {
    const s = qe(o);
    return s === "figure" || s === "table" ? "visual" : s;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function Iw({
  itemId: e,
  regions: t,
  metadata: n,
  documents: r,
  panes: o,
  translatedLayout: s = null,
  onNavigate: a,
  onClose: i
}) {
  var L;
  const c = t.find((x) => x.itemId === e) ?? null, l = K(() => c ? Rw(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = N(vt.indexOf(1)), p = vt[d], v = A(null), [y, m] = N(0);
  _e(() => {
    const x = v.current;
    if (!x) return;
    const E = () => m(x.clientWidth);
    E();
    const R = typeof ResizeObserver == "function" ? new ResizeObserver(E) : null;
    return R == null || R.observe(x), () => R == null ? void 0 : R.disconnect();
  }, []);
  const b = _((x) => {
    const E = l[u + x];
    E && a(E.itemId);
  }, [l, u, a]);
  D(() => {
    const x = (E) => {
      if (E.key === "Escape")
        E.preventDefault(), i();
      else if (E.key === "ArrowLeft")
        E.preventDefault(), b(-1);
      else if (E.key === "ArrowRight")
        E.preventDefault(), b(1);
      else if (E.key === "+" || E.key === "=")
        E.preventDefault(), f((R) => Math.min(vt.length - 1, R + 1));
      else if (E.key === "-" || E.key === "_")
        E.preventDefault(), f((R) => Math.max(0, R - 1));
      else if (E.key === "0")
        E.preventDefault(), f(vt.indexOf(1));
      else
        return;
      E.stopPropagation();
    };
    return window.addEventListener("keydown", x, !0), () => window.removeEventListener("keydown", x, !0);
  }, [i, b]), D(() => {
    const x = v.current;
    if (!x) return;
    const E = (R) => {
      !R.ctrlKey && !R.metaKey || (R.preventDefault(), f((C) => Math.max(0, Math.min(vt.length - 1, C + (R.deltaY < 0 ? 1 : -1)))));
    };
    return x.addEventListener("wheel", E, { passive: !1 }), () => x.removeEventListener("wheel", E);
  }, []);
  const w = A(null);
  if (!c) return null;
  const h = qe(c), k = o.map((x) => ({
    pane: x,
    pdf: (x === "translated" && s ? r.source : r[x]) ?? null,
    where: xw(c, n, x)
  })).filter((x) => !!(x.pdf && x.where)), S = 16, P = typeof window > "u" ? 800 : window.innerHeight, T = Math.min(880, P * 0.9) - 56 - 32 - (k.length > 1 ? 26 : 0), I = k.length ? Mw(Math.max(120, (y - S * (k.length - 1) - 32) / k.length), T, k.map((x) => x.where.aspect)) : 0, M = ((L = k[0]) == null ? void 0 : L.where.page) ?? c.source.page;
  return /* @__PURE__ */ $("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${Pa[h] ?? "这一块"}`, children: [
    /* @__PURE__ */ g("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ $("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ $("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ $("span", { className: "reader-zoom-title", children: [
          Pa[h] ?? "这一块",
          " · 第 ",
          M,
          " 页"
        ] }),
        /* @__PURE__ */ g("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ $("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ g(It, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => b(-1), children: /* @__PURE__ */ g(bo, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ g(It, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => b(1), children: /* @__PURE__ */ g(Eo, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ g(It, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((x) => Math.max(0, x - 1)), children: /* @__PURE__ */ g(wi, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ $(ee, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(vt.indexOf(1)), children: [
            Math.round(p * 100),
            "%"
          ] }),
          /* @__PURE__ */ g(It, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === vt.length - 1, onClick: () => f((x) => Math.min(vt.length - 1, x + 1)), children: /* @__PURE__ */ g(vi, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ g(It, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ g(bt, { size: 16, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ g(
        "div",
        {
          ref: v,
          className: "reader-zoom-body",
          onPointerDown: (x) => {
            const E = v.current;
            !E || x.button !== 0 || (w.current = { x: x.clientX, y: x.clientY, left: E.scrollLeft, top: E.scrollTop }, E.setPointerCapture(x.pointerId));
          },
          onPointerMove: (x) => {
            const E = v.current, R = w.current;
            !E || !R || (E.scrollLeft = R.left - (x.clientX - R.x), E.scrollTop = R.top - (x.clientY - R.y));
          },
          onPointerUp: () => {
            w.current = null;
          },
          children: k.length && y ? /* @__PURE__ */ g("div", { className: "reader-zoom-columns", style: { gap: S }, children: k.map(({ pane: x, pdf: E, where: R }) => /* @__PURE__ */ $("figure", { className: "reader-zoom-column", children: [
            k.length > 1 ? /* @__PURE__ */ g("figcaption", { children: x === "source" ? "原文" : "译文" }) : null,
            x === "translated" && s ? /* @__PURE__ */ g(Yc, { layout: s, pdf: E, where: R, cssWidth: I * p }) : /* @__PURE__ */ g(
              _n,
              {
                className: "reader-zoom-canvas",
                pdf: E,
                page: R.page,
                region: R.fraction,
                cssWidth: I * p,
                label: `${x === "source" ? "原文" : "译文"}第 ${R.page} 页`
              }
            )
          ] }, x)) }) : /* @__PURE__ */ g("p", { className: "reader-zoom-empty", children: y ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Yc({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, s = r / Math.max(1e-6, n.fraction.width), a = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ $("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ g(_n, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ g(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * s, top: -n.fraction.top * a, width: s, height: a },
        children: /* @__PURE__ */ g(
          zo,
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
const Aw = 380, Nw = 320, Bt = 8;
function _w(e, t, n) {
  const r = Math.max(Bt, Math.min(e.left, n.width - t.width - Bt)), o = e.bottom + Bt, s = o + t.height <= n.height - Bt ? o : Math.max(Bt, e.top - Bt - t.height);
  return { left: r, top: s };
}
function Lw({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const s = e.target.itemIds.map((p) => t.find((v) => v.itemId === p)).filter((p) => !!p);
  if (!s.length) return null;
  const a = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const p of a) {
    const v = p === "translated" && !r.translated ? o : null, y = v ? r.source : r[p], m = y ? Pw(s, n, p) : null;
    if (y && m) {
      i = { pdf: y, where: m, layout: v };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(Aw, Nw / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = _w(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ $("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ $("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ g("span", { children: xa(e.target) }),
      /* @__PURE__ */ $("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ g(Yc, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ g(_n, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: xa(e.target) })
  ] });
}
const Cw = 250;
function $w(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function Dw(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1), a = n === "back" ? { back: s, forward: [...e.forward, t] } : { back: [...e.back, t], forward: s };
  return { to: o, history: a };
}
function Ow({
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
    const { shellEl: p, primaryPane: v } = u.current;
    return qt(p, v);
  }, []);
  D(() => {
    if (!e) return;
    const p = (h) => {
      var k, S;
      return (S = (k = h.target) == null ? void 0 : k.closest) == null ? void 0 : S.call(k, `.${Jc}`);
    }, v = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, y = (h) => {
      var T;
      const k = p(h);
      if (!k) return;
      const S = u.current.index.get(k.getAttribute(so) || "");
      if (!S) return;
      const P = ((T = k.closest("[data-reader-pane]")) == null ? void 0 : T.getAttribute("data-reader-pane")) || u.current.primaryPane;
      v(), l.current = window.setTimeout(() => {
        const I = k.getBoundingClientRect();
        s({ target: S, pane: P, anchor: { left: I.left, top: I.top, right: I.right, bottom: I.bottom } });
      }, Cw);
    }, m = (h) => {
      const k = p(h);
      !k || k.contains(h.relatedTarget) || (v(), s(null));
    }, b = (h) => {
      var I, M;
      const k = p(h);
      if (!k || h.button !== 0 || h.metaKey || h.ctrlKey || h.shiftKey || `${((I = window.getSelection) == null ? void 0 : I.call(window)) || ""}`.trim()) return;
      const S = u.current.index.get(k.getAttribute(so) || "");
      if (!S) return;
      h.preventDefault(), h.stopPropagation(), v(), s(null);
      const P = ((M = k.closest("[data-reader-pane]")) == null ? void 0 : M.getAttribute("data-reader-pane")) || u.current.primaryPane, T = d();
      T && i((L) => $w(L, T)), u.current.follow(S, P);
    }, w = () => {
      v(), s(null);
    };
    return e.addEventListener("pointerover", y), e.addEventListener("pointerout", m), e.addEventListener("click", b, !0), e.addEventListener("scroll", w, { passive: !0 }), () => {
      v(), e.removeEventListener("pointerover", y), e.removeEventListener("pointerout", m), e.removeEventListener("click", b, !0), e.removeEventListener("scroll", w);
    };
  }, [e, d]);
  const f = _((p) => {
    const v = d();
    if (!v) return !1;
    const y = Dw(c.current, v, p);
    if (!y) return !1;
    const { shellEl: m, primaryPane: b } = u.current;
    return Nt(m, y.to, "auto", b) ? (i(y.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: _(() => s(null), []),
    canGoBack: a.back.length > 0,
    backPage: a.back.length ? a.back[a.back.length - 1].page : null,
    goBack: _(() => f("back"), [f])
  };
}
const Fw = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function zw() {
  const e = tt(), t = K(() => vw(e.regions), [e.regions]), { jumpToBlock: n } = e, r = _((a, i) => n(a.itemId, i, "引用"), [n]), o = Ow({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), s = K(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (a) => Tw(a, t) : void 0,
    shortcuts: Fw
  }), [t]);
  return Mt(s), /* @__PURE__ */ $(Te, { children: [
    o.preview ? /* @__PURE__ */ g(Lw, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ $(ee, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ g(Su, { size: 14, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const Bw = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: zw }, Ma = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), Gc = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, Hw = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function Uw(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function Mr([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function Qe(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, s = { ...o.items };
  for (const a of n) s[a] = r(s[a] ?? Uw(a));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: s } } };
}
function st(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function Ra(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function jw(e) {
  return e.role === "reviewer" ? `审校${Mr(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${Mr(e.range)}` : `翻译${Mr(e.range)}`;
}
function Ww(e, t) {
  var a, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], s = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = s.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...s,
        pages: { ...s.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${Gc[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(l.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        l = Qe(l, r, u.map((d) => d.id), (d) => st(d, n, "排好版，落到书页上", "done", { status: "done" })), l = { ...l, counts: { ...l.counts, done: l.counts.done + u.length } };
      }
      return l;
    }
    case "items_skipped": {
      let c = s;
      for (const { item_id: l, reason: u } of t.items)
        c = Qe(c, r, [l], (d) => st(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return c;
    }
    case "batch_sent": {
      const c = s.batches[t.batch_id], l = { role: t.role, section: t.section ?? null, ids: [...(c == null ? void 0 : c.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${l.section ? `（第 ${l.section} 节）` : ""}`;
      return Qe({ ...s, batches: { ...s.batches, [t.batch_id]: l }, stage: jw(l) }, r, o, (p) => st(
        p,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return Qe(s, r, o.slice(0, 1), (c) => ({ ...c, status: c.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return Qe(s, r, ((a = s.batches[t.batch_id]) == null ? void 0 : a.ids) ?? o, (c) => st(c, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const c = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, l = ((i = s.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = Qe(s, r, t.ok_ids, (f) => st(f, n, l ? `审校看完 · ${c}` : `译好了 · ${c}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = Qe(u, r, d, (f) => st(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = Qe(s, r, o, (u) => st(u, n, `${Hw[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = Qe(s, r, o.slice(0, 1), (l) => st(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? Ra(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = Qe(s, r, o.slice(0, 1), (l) => st(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? Ra(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
    }
    case "item_doubt": {
      const c = Qe(s, r, o.slice(0, 1), (l) => st(l, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...c, counts: { ...c.counts, doubts: c.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...s, thinking: t.text };
    default:
      return s;
  }
}
function Kw(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function qw(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const Vw = Gc, Xw = 1800;
function Jw() {
  let e = Ma, t = [];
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
      a && t.push(s), e = Ww(e, s), o();
    },
    finish() {
      e = Kw(e), o();
    },
    reset(s = !0) {
      e = Ma, s || (t = []), o();
    },
    recorded: () => t
  };
}
function Yw(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let s = 0;
  return r.forEach((a, i) => {
    const c = i ? Math.min(Math.max(a.ts - r[i - 1].ts, 0), Xw) : 0;
    s += c / t, o.push(setTimeout(() => e.push(a, !1), s));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, s + 200)), () => o.forEach(clearTimeout);
}
function Zc(e, t) {
  return Dt(e.subscribe, () => e.get().pages[t]);
}
function Gw(e) {
  return Dt(e.subscribe, e.get);
}
function Zw({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = K(() => Jw(), [r]), s = Dt(o.subscribe, () => o.get().started), [a, i] = N(!0), [c, l] = N(/* @__PURE__ */ new Map()), [u, d] = N(!1), f = A(null), [p, v] = N("");
  D(() => {
    n && v(r);
  }, [n, r]);
  const y = p === r;
  D(() => {
    if (!e || !t || !y) return;
    const b = new AbortController();
    return e.stream(t, { signal: b.signal, onEvent: (w) => o.push(w) }).then(() => {
      b.signal.aborted || o.finish();
    }, () => {
    }), () => b.abort();
  }, [e, t, y, o]), D(() => {
    if (!s || !t) return;
    const b = xi();
    if (!b) return;
    const w = new AbortController();
    return b.fetchLayout(t, { signal: w.signal }).then(
      (h) => l(new Map(h.pages.map((k) => [k.page_idx, k]))),
      () => {
      }
    ), () => w.abort();
  }, [s, t]), D(() => () => {
    var b;
    return (b = f.current) == null ? void 0 : b.call(f);
  }, [o]);
  const m = _((b) => {
    var w;
    (w = f.current) == null || w.call(f), i(!0), d(!0), f.current = Yw(o, b, () => d(!1));
  }, [o]);
  return { store: o, started: s, shown: a, setShown: i, layout: c, replaying: u, replay: m };
}
const Qw = 58;
function ev(e) {
  const [t, n] = N(null);
  return _e(() => {
    if (!e) return;
    const r = () => {
      const s = e.getBoundingClientRect();
      n({ top: s.top + Qw, left: s.left + s.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function tv({ trace: e, shellEl: t, total: n }) {
  const r = Gw(e.store), o = ev(t), [s, a] = N(0);
  if (D(() => {
    r.counts.terms && a((p) => p + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const p of Object.values(r.pages))
    for (const v of Object.values(p.items)) (v.status === "done" || v.status === "skipped" || v.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return Mo(
    /* @__PURE__ */ $(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: { top: o.top, left: o.left },
        children: [
          /* @__PURE__ */ $("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ g("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ g("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ g("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ g("span", { style: { width: `${c}%` } }) }),
            /* @__PURE__ */ $("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              l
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
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ $(Te, { children: [
              /* @__PURE__ */ $(ee, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ g(Tu, { size: 12, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ g(ee, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ g(ee, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ g(bt, { size: 13, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ g("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const nv = 45, rv = 0.9;
function ov() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function sv(e, t = !0) {
  const n = [...e], r = !t || ov() || typeof requestAnimationFrame != "function", [o, s] = N(r ? n.length : 0), a = A(e), i = A(o);
  return D(() => {
    e.startsWith([...a.current].slice(0, i.current).join("")) || (i.current = 0), a.current = e;
    const c = [...e].length;
    if (r) {
      i.current = c, s(c);
      return;
    }
    let l = 0, u = performance.now();
    const d = (f) => {
      const p = (f - u) / 1e3;
      u = f;
      const v = c - i.current, y = Math.max(nv, v / rv);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(y * p))), s(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : s(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const Ia = {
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
function av(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function iv({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = sv(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const s = e.draft.indexOf(n.after);
    return /* @__PURE__ */ $("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, s),
      /* @__PURE__ */ g("del", { children: n.before }),
      /* @__PURE__ */ g("ins", { children: n.after }),
      e.draft.slice(s + n.after.length),
      /* @__PURE__ */ g("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ $("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ g("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function cv({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ $("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ $("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ g("span", { children: "这一段的经历" }),
      /* @__PURE__ */ g(ee, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ g(bt, { size: 13, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ g("ol", { className: "reader-trace-timeline", children: e.history.map((o, s) => /* @__PURE__ */ $("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ g("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ g("span", { children: o.text })
    ] }, s)) })
  ] });
}
function lv({ store: e, pageIdx: t }) {
  const n = Zc(e, t);
  if (!n) return null;
  const { done: r, active: o } = qw(n), s = ["ocr", "translate", "review", "render"], a = r === 4 ? "这一页翻完了" : o ? `这一页正在${Vw[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ $("div", { className: "reader-trace-ring", title: a, "aria-label": a, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ g("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: s.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ g("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ g("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function uv({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [s, a, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: s * n, top: a * n, width: (i - s) * n, height: (c - a) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ $("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && av(t) ? /* @__PURE__ */ g(iv, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ g(ee, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${Ia.skipped} · ${t.note}` : Ia[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ g("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ g(cv, { item: t, onClose: () => o(null) }) : null
  ] });
}
function dv({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, s = Zc(e, o), [a, i] = N(null), c = A(e.get().fxSeq);
  if (D(() => {
    if (!a) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [a]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ $("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ g(uv, { block: d, item: s == null ? void 0 : s.items[d.item_id], scale: l, open: a === d.item_id, onOpen: i }, d.item_id)),
    ((s == null ? void 0 : s.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ g("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ g(lv, { store: e, pageIdx: o })
  ] });
}
function fv() {
  const e = tt(), t = K(() => {
    try {
      return et().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = Zw({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: s, setShown: a, layout: i } = n, c = K(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = K(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: s ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: Eu,
      place: "bottom",
      pressed: s,
      onClick: () => a((u) => !u)
    }],
    pageLayer: s ? ({ page: u, width: d, pane: f, active: p }) => f === "source" && p ? /* @__PURE__ */ g(dv, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, s, a, r, i]);
  return Mt(l), o && s ? /* @__PURE__ */ g(tv, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const hv = { id: "translation-trace", title: "翻译过程", Component: fv }, mr = [uw, hw, hb, Sb, Bw, Ub, cb, hv, Jb];
function Yo(e = mr) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: s, needsJob: a }) => ({ id: n, label: r, short: o, Icon: s, needsJob: a })));
}
function mv(e, t = mr) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function pv(e) {
  const t = ut(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ g(Te, { children: (e.tabs ?? Yo()).map(({ id: a, label: i, Icon: c, needsJob: l }) => {
    const u = n === a, d = l && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        className: "reader-panel-toggle",
        "aria-label": f,
        "aria-pressed": u,
        title: d ? `${i} 需打开任务阅读` : i,
        disabled: d,
        onClick: () => u ? s() : o(a),
        children: /* @__PURE__ */ g(c, { className: "reader-close-home-icon", ...Pe, "aria-hidden": !0 })
      },
      a
    );
  }) });
}
function gv(e) {
  const t = ut(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, s = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = Yo().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
    key: c,
    label: l,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === c,
    badge: r == null ? void 0 : r[c],
    onClick: () => s(c)
  }));
  return n ? /* @__PURE__ */ $("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ g("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: p, onClick: v }) => /* @__PURE__ */ $(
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
          /* @__PURE__ */ g(u, { size: 15, strokeWidth: 2.15, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { className: "reader-assistant-dock-tab-label", children: l }),
          p ? /* @__PURE__ */ g("span", { className: "reader-assistant-dock-badge", children: p }) : null
        ]
      },
      c
    )) }),
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        className: "reader-assistant-dock-close",
        "aria-label": "关闭阅读辅助面板",
        title: "关闭辅助面板",
        onClick: a,
        children: /* @__PURE__ */ g(bt, { size: 16, strokeWidth: 2.25, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function yv(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function bv(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function wv(e) {
  return e / 100 * window.innerHeight;
}
function vv(e) {
  return e / 100 * window.innerWidth;
}
function kv(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function yn({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, s] = kv(n);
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
      r = bv(t, o);
      break;
    }
    case "em": {
      r = yv(t, o);
      break;
    }
    case "vh": {
      r = wv(o);
      break;
    }
    case "vw": {
      r = vv(o);
      break;
    }
  }
  return r;
}
function Ue(e) {
  return parseFloat(e.toFixed(3));
}
function Zt({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function io(e) {
  const { panels: t } = e, n = Zt({ group: e });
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
      const u = yn({
        groupSize: n,
        panelElement: o,
        styleProp: s.collapsedSize
      });
      a = Ue(u / n * 100);
    }
    let i;
    if (s.defaultSize !== void 0) {
      const u = yn({
        groupSize: n,
        panelElement: o,
        styleProp: s.defaultSize
      });
      i = Ue(u / n * 100);
    }
    let c = 0;
    if (s.minSize !== void 0) {
      const u = yn({
        groupSize: n,
        panelElement: o,
        styleProp: s.minSize
      });
      c = Ue(u / n * 100);
    }
    let l = 100;
    if (s.maxSize !== void 0) {
      const u = yn({
        groupSize: n,
        panelElement: o,
        styleProp: s.maxSize
      });
      l = Ue(u / n * 100);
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
function Ee(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function co(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? Sv : Tv
  );
}
function Sv(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function Tv(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Qc(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function el(e, t) {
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
function Ev({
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
    const { x: i, y: c } = el(r, a), l = e === "horizontal" ? i : c;
    l < s && (s = l, o = a);
  }
  return Ee(o, "No rect found"), o;
}
let Kn;
function xv() {
  return Kn === void 0 && (typeof matchMedia == "function" ? Kn = !!matchMedia("(pointer:coarse)").matches : Kn = !1), Kn;
}
function tl(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, s = co(
    n,
    Array.from(t.children).filter(Qc).map((v) => ({ element: v }))
  ).map(({ element: v }) => v), a = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, p = [];
  {
    let v = -1;
    for (const y of s)
      y.hasAttribute("data-panel") && (v++, y.hasAttribute("data-disabled") || (d++, l === -1 && (l = v), u = v));
  }
  if (d > 1) {
    let v = -1;
    for (const y of s)
      if (y.hasAttribute("data-panel")) {
        v++;
        const m = r.find(
          (b) => b.element === y
        );
        if (m) {
          if (f) {
            const b = f.element.getBoundingClientRect(), w = y.getBoundingClientRect();
            let h;
            if (c) {
              const k = n === "horizontal" ? new DOMRect(
                b.right,
                b.top,
                0,
                b.height
              ) : new DOMRect(
                b.left,
                b.bottom,
                b.width,
                0
              ), S = n === "horizontal" ? new DOMRect(w.left, w.top, 0, w.height) : new DOMRect(w.left, w.top, w.width, 0);
              switch (p.length) {
                case 0: {
                  h = [
                    k,
                    S
                  ];
                  break;
                }
                case 1: {
                  const P = p[0], T = Ev({
                    orientation: n,
                    rects: [b, w],
                    targetRect: P.element.getBoundingClientRect()
                  });
                  h = [
                    P,
                    T === b ? S : k
                  ];
                  break;
                }
                default: {
                  h = p;
                  break;
                }
              }
            } else
              p.length ? h = p : h = [
                n === "horizontal" ? new DOMRect(
                  b.right,
                  w.top,
                  w.left - b.right,
                  w.height
                ) : new DOMRect(
                  w.left,
                  b.bottom,
                  w.width,
                  w.top - b.bottom
                )
              ];
            for (const k of h) {
              let S = "width" in k ? k : k.element.getBoundingClientRect();
              const P = xv() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (S.width < P) {
                const I = P - S.width;
                S = new DOMRect(
                  S.x - I / 2,
                  S.y,
                  S.width + I,
                  S.height
                );
              }
              if (S.height < P) {
                const I = P - S.height;
                S = new DOMRect(
                  S.x,
                  S.y - I / 2,
                  S.width,
                  S.height + I
                );
              }
              const T = v <= l || v > u;
              !i && !T && a.push({
                group: e,
                groupSize: Zt({ group: e }),
                panels: [f, m],
                separator: "width" in k ? void 0 : k,
                rect: S
              }), i = !1;
            }
          }
          c = !1, f = m, p = [];
        }
      } else if (y.hasAttribute("data-separator")) {
        y.ariaDisabled !== null && (i = !0);
        const m = o.find(
          (b) => b.element === y
        );
        m ? p.push(m) : (f = void 0, p = []);
      } else
        c = !0;
  }
  return a;
}
var St;
class nl {
  constructor() {
    gs(this, St, {});
  }
  addListener(t, n) {
    const r = rn(this, St)[t];
    return r === void 0 ? rn(this, St)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = rn(this, St)[t];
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
    ys(this, St, {});
  }
  removeListener(t, n) {
    const r = rn(this, St)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
St = new WeakMap();
let Xt = {
  cursorFlags: 0,
  state: "inactive"
};
const Go = new nl();
function Lt() {
  return Xt;
}
function Pv(e) {
  return Go.addListener("change", e);
}
function Mv(e) {
  const t = Xt, n = { ...Xt };
  n.cursorFlags = e, Xt = n, Go.emit("change", {
    prev: t,
    next: n
  });
}
function Jt(e) {
  const t = Xt;
  Xt = e, Go.emit("change", {
    prev: t,
    next: e
  });
}
const Rv = (e) => e, Rr = () => {
}, rl = 1, ol = 2, sl = 4, al = 8, Aa = 3, Na = 12;
let qn;
function _a() {
  return qn === void 0 && (qn = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (qn = !0)), qn;
}
function Iv({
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
        if (e && _a()) {
          const s = (e & rl) !== 0, a = (e & ol) !== 0, i = (e & sl) !== 0, c = (e & al) !== 0;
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
    return _a() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const La = /* @__PURE__ */ new WeakMap();
function Zo(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = La.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = Lt();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = Iv({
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
  La.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let it = /* @__PURE__ */ new Map();
const il = new nl();
function Av(e) {
  it = new Map(it), it.delete(e);
}
function Ca(e, t) {
  for (const [n] of it)
    if (n.id === e)
      return n;
}
function Et(e, t) {
  for (const [n, r] of it)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function Ot() {
  return it;
}
function Qo(e, t) {
  return il.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function yt(e, t, n) {
  const r = it.get(e);
  it = new Map(it), it.set(e, t), il.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function cl(e) {
  const t = Lt();
  let n = !1;
  switch (t.state) {
    case "active":
      Jt({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (Zo(e), n = !0, t.hitRegions.forEach((r) => {
        const o = Et(r.group.id, !0);
        yt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function $a(e) {
  e.defaultPrevented || cl(e.currentTarget);
}
function Nv(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const s of t) {
    const a = el(n, s.rect);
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
function _v(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function Lv(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: Fa(e),
    b: Fa(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Ee(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Oa(Da(n.a)),
    b: Oa(Da(n.b))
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
const Cv = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function $v(e) {
  const t = getComputedStyle(ll(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function Dv(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || $v(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || Cv.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function Da(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Ee(n, "Missing node"), Dv(n)) return n;
  }
  return null;
}
function Oa(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function Fa(e) {
  const t = [];
  for (; e; )
    t.push(e), e = ll(e);
  return t;
}
function ll(e) {
  const { parentNode: t } = e;
  return _v(t) ? t.host : t;
}
function Ov(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function Fv({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Qc(n) || n.contains(e) || e.contains(n))
    return !0;
  if (Lv(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (Ov(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function es(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const s = tl(o), a = Nv(o.orientation, s, {
      x: e.clientX,
      y: e.clientY
    });
    a && a.distance.x <= 0 && a.distance.y <= 0 && Fv({
      groupElement: o.element,
      hitRegion: a.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(a.hitRegion);
  }), n;
}
function zv(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function De(e, t, n = 0) {
  return Math.abs(Ue(e) - Ue(t)) <= n;
}
function at(e, t) {
  return De(e, t) ? 0 : e > t ? 1 : -1;
}
function Wt({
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
  if (at(r, c) < 0)
    if (s) {
      const l = (o + c) / 2;
      at(r, l) < 0 ? r = o : r = c;
    } else
      r = c;
  return r = Math.min(i, r), r = Ue(r), r;
}
function Mn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: s
}) {
  if (De(e, 0))
    return t;
  const a = s === "imperative-api", i = Object.values(t), c = Object.values(o), l = [...i], [u, d] = r;
  Ee(u != null, "Invalid first pivot index"), Ee(d != null, "Invalid second pivot index");
  let f = 0;
  switch (s) {
    case "keyboard": {
      {
        const y = e < 0 ? d : u, m = n[y];
        Ee(
          m,
          `Panel constraints not found for index ${y}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: w,
          minSize: h = 0
        } = m;
        if (w) {
          const k = i[y];
          if (Ee(
            k != null,
            `Previous layout not found for panel index ${y}`
          ), De(k, b)) {
            const S = h - k;
            at(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      {
        const y = e < 0 ? u : d, m = n[y];
        Ee(
          m,
          `No panel constraints found for index ${y}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: w,
          minSize: h = 0
        } = m;
        if (w) {
          const k = i[y];
          if (Ee(
            k != null,
            `Previous layout not found for panel index ${y}`
          ), De(k, h)) {
            const S = k - b;
            at(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      break;
    }
    default: {
      const y = e < 0 ? d : u, m = n[y];
      Ee(
        m,
        `Panel constraints not found for index ${y}`
      );
      const b = i[y], { collapsible: w, collapsedSize: h, minSize: k } = m;
      if (w && at(b, k) < 0)
        if (e > 0) {
          const S = k - h, P = S / 2, T = b + e;
          at(T, k) < 0 && (e = at(e, P) <= 0 ? 0 : S);
        } else {
          const S = k - h, P = 100 - S / 2, T = b - e;
          at(T, k) < 0 && (e = at(100 + e, P) > 0 ? 0 : -S);
        }
      break;
    }
  }
  {
    const y = e < 0 ? 1 : -1;
    let m = e < 0 ? d : u, b = 0;
    for (; ; ) {
      const h = i[m];
      Ee(
        h != null,
        `Previous layout not found for panel index ${m}`
      );
      const k = Wt({
        overrideDisabledPanels: a,
        panelConstraints: n[m],
        prevSize: h,
        size: 100
      }) - h;
      if (b += k, m += y, m < 0 || m >= n.length)
        break;
    }
    const w = Math.min(Math.abs(e), Math.abs(b));
    e = e < 0 ? 0 - w : w;
  }
  {
    let y = e < 0 ? u : d;
    for (; y >= 0 && y < n.length; ) {
      const m = Math.abs(e) - Math.abs(f), b = i[y];
      Ee(
        b != null,
        `Previous layout not found for panel index ${y}`
      );
      const w = b - m, h = Wt({
        overrideDisabledPanels: a,
        panelConstraints: n[y],
        prevSize: b,
        size: w
      });
      if (!De(b, h) && (f += b - h, l[y] = h, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? y-- : y++;
    }
  }
  if (zv(c, l))
    return o;
  {
    const y = e < 0 ? d : u, m = i[y];
    Ee(
      m != null,
      `Previous layout not found for panel index ${y}`
    );
    const b = m + f, w = Wt({
      overrideDisabledPanels: a,
      panelConstraints: n[y],
      prevSize: m,
      size: b
    });
    if (l[y] = w, !De(w, b)) {
      let h = b - w, k = e < 0 ? d : u;
      for (; k >= 0 && k < n.length; ) {
        const S = l[k];
        Ee(
          S != null,
          `Previous layout not found for panel index ${k}`
        );
        const P = S + h, T = Wt({
          overrideDisabledPanels: a,
          panelConstraints: n[k],
          prevSize: S,
          size: P
        });
        if (De(S, T) || (h -= T - S, l[k] = T), De(h, 0))
          break;
        e > 0 ? k-- : k++;
      }
    }
  }
  const p = Object.values(l).reduce(
    (y, m) => m + y,
    0
  );
  if (!De(p, 100, 0.1))
    return o;
  const v = Object.keys(o);
  return l.reduce((y, m, b) => (y[v[b]] = m, y), {});
}
function Ct(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || at(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function $t({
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
  if (!De(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      Ee(c != null, `No layout data found for index ${i}`);
      const l = 100 / o * c;
      r[i] = l;
    }
  let s = 0;
  for (let i = 0; i < t.length; i++) {
    const c = n[i];
    Ee(c != null, `No layout data found for index ${i}`);
    const l = r[i];
    Ee(l != null, `No layout data found for index ${i}`);
    const u = Wt({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: c,
      size: l
    });
    l != u && (s += l - u, r[i] = u);
  }
  if (!De(s, 0))
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      Ee(c != null, `No layout data found for index ${i}`);
      const l = c + s, u = Wt({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: c,
        size: l
      });
      if (c !== u && (s -= u - c, r[i] = u, De(s, 0)))
        break;
    }
  const a = Object.keys(e);
  return r.reduce((i, c, l) => (i[a[l]] = c, i), {});
}
function ul({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const c = Ot();
    for (const [
      l,
      {
        defaultLayoutDeferred: u,
        derivedPanelConstraints: d,
        layout: f,
        groupSize: p,
        separatorToPanels: v
      }
    ] of c)
      if (l.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: l,
          groupSize: p,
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
    const f = s(), p = l.findIndex((m) => m.id === t), v = p === 0, y = p === l.length - 1;
    if (y && c < f && (v || l.slice(0, p).every((m, b) => {
      const w = d[b];
      return (w == null ? void 0 : w.collapsible) && De(w.collapsedSize, u[w.panelId]);
    }))) {
      const m = l.slice(0, p).reduce((b, w) => b + u[w.id], 0);
      return {
        ...u,
        [t]: Ue(100 - m)
      };
    }
    return Mn({
      delta: y ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: y ? [p - 1, p] : [p, p + 1],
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
      groupSize: p,
      layout: v,
      separatorToPanels: y
    } = n(), m = a({
      nextSize: c,
      panels: f.panels,
      prevLayout: v,
      derivedPanelConstraints: d
    }), b = $t({
      layout: m,
      panelConstraints: d
    });
    Ct(v, b) || yt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: p,
      layout: b,
      separatorToPanels: y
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
        let p = d.expandToSize ?? u;
        p === 0 && (p = 1), i(p);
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
      return c && De(l, u);
    },
    resize: (c) => {
      const { group: l } = n(), { element: u } = o(), d = Zt({ group: l }), f = yn({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), p = Ue(f / d * 100);
      i(p);
    }
  };
}
function za(e) {
  if (e.defaultPrevented)
    return;
  const t = Ot();
  es(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, s = ul({
          groupId: n.group.id,
          panelId: r.id
        });
        s && o !== void 0 && (s.resize(o), e.preventDefault());
      }
    }
  });
}
function Gn(e) {
  const t = Ot();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function dl({
  groupId: e
}) {
  const t = () => {
    const n = Ot();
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
      } = t(), l = $t({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (Ct(i, l) || yt(s, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: a,
        layout: l,
        separatorToPanels: c
      }), l);
    }
  };
}
function Rt(e, t) {
  const n = Gn(e), r = Et(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  Ee(o, "Matching separator not found");
  const s = r.separatorToPanels.get(o);
  Ee(s, "Matching panels not found");
  const a = s.map((u) => n.panels.indexOf(u)), i = dl({ groupId: n.id }).getLayout(), c = Mn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: a,
    prevLayout: i,
    trigger: "keyboard"
  }), l = $t({
    layout: c,
    panelConstraints: r.derivedPanelConstraints
  });
  Ct(i, l) || yt(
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
function Ba(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = Gn(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && Rt(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && Rt(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && Rt(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && Rt(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), Rt(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = Gn(t), o = Et(r.id, !0), { derivedPanelConstraints: s, layout: a, separatorToPanels: i } = o, c = r.separators.find(
          (f) => f.element === t
        );
        Ee(c, "Matching separator not found");
        const l = i.get(c);
        Ee(l, "Matching panels not found");
        const u = l[0], d = s.find(
          (f) => f.panelId === u.id
        );
        if (Ee(d, "Panel metadata not found"), d.collapsible) {
          const f = a[u.id], p = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          Rt(t, p - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = Gn(t).separators.map(
          (a) => a.element
        ), o = Array.from(r).findIndex(
          (a) => a === e.currentTarget
        );
        Ee(o !== null, "Index not found");
        const s = e.shiftKey ? o > 0 ? o - 1 : r.length - 1 : o + 1 < r.length ? o + 1 : 0;
        r[s].focus({
          preventScroll: !0
        });
        break;
      }
      case "Home": {
        e.preventDefault(), Rt(t, -100);
        break;
      }
    }
}
function Ha(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Ot(), n = es(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((s) => {
    s.separator && (o || (o = !0, s.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const a = t.get(s.group);
    a && r.set(s.group, a.layout);
  }), Jt({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function fl({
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
    const { group: u, groupSize: d } = l, { orientation: f, panels: p } = u, { disableCursor: v } = u.mutableState;
    let y = 0;
    s ? f === "horizontal" ? y = (t.clientX - s.x) / d * 100 : y = (t.clientY - s.y) / d * 100 : f === "horizontal" ? y = t.clientX < 0 ? -100 : 100 : y = t.clientY < 0 ? -100 : 100;
    const m = r.get(u), b = o.get(u);
    if (!m || !b)
      return;
    const {
      defaultLayoutDeferred: w,
      derivedPanelConstraints: h,
      groupSize: k,
      layout: S,
      separatorToPanels: P
    } = b;
    if (h && S && P) {
      const T = Mn({
        delta: y,
        initialLayout: m,
        panelConstraints: h,
        pivotIndices: l.panels.map((I) => p.indexOf(I)),
        prevLayout: S,
        trigger: "mouse-or-touch"
      });
      if (Ct(T, S)) {
        if (y !== 0 && !v)
          switch (f) {
            case "horizontal": {
              i |= y < 0 ? rl : ol;
              break;
            }
            case "vertical": {
              i |= y < 0 ? sl : al;
              break;
            }
          }
      } else
        yt(l.group, {
          defaultLayoutDeferred: w,
          derivedPanelConstraints: h,
          groupSize: k,
          layout: T,
          separatorToPanels: P
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= a & Aa : c |= i & Aa, t.movementY === 0 ? c |= a & Na : c |= i & Na, Mv(c), Zo(e);
}
function Ua(e) {
  const t = Ot(), n = Lt();
  switch (n.state) {
    case "active":
      fl({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function ja(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = Lt(), n = Ot();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        Jt({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((s) => {
          const a = Et(s.group.id, !0);
          yt(s.group, a, {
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
      fl({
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
      const s = es(e, n);
      s.length === 0 ? t.state !== "inactive" && Jt({
        cursorFlags: 0,
        state: "inactive"
      }) : Jt({
        cursorFlags: 0,
        hitRegions: s,
        state: "hover"
      }), Zo(e.currentTarget);
      break;
    }
  }
}
function Wa(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (Lt().state) {
      case "hover":
        Jt({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function Ka(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || cl(e.currentTarget) && e.preventDefault();
}
function qa(e) {
  let t = 0, n = 0;
  const r = {};
  for (const s of e)
    if (s.defaultSize !== void 0) {
      t++;
      const a = Ue(s.defaultSize);
      n += a, r[s.panelId] = a;
    } else
      r[s.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const s = Ue((100 - n) / o);
    for (const a of e)
      a.defaultSize === void 0 && (r[a.panelId] = s);
  }
  return r;
}
function Bv(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((c) => c.element === t);
  if (!r || !r.onResize)
    return;
  const o = Zt({ group: e }), s = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, a = r.mutableValues.prevSize, i = {
    asPercentage: Ue(s / o * 100),
    inPixels: s
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, a);
}
function Hv(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function Uv({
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
        const p = f / 100 * n, v = Ue(
          p / t * 100
        );
        i.set(d.id, v), o += v;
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
      u[d] = Ue(
        f / s * l
      );
    }
  else {
    const d = Ue(
      l / c.length
    );
    for (const f of c)
      u[f] = d;
  }
  return u;
}
function jv(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Ht = /* @__PURE__ */ new Map();
function Wv(e) {
  let t = !0;
  Ee(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = new n((v) => {
    for (const y of v) {
      const { borderBoxSize: m, target: b } = y;
      if (b === e.element) {
        if (t) {
          const w = Zt({ group: e });
          if (w === 0)
            return;
          const h = Et(e.id);
          if (!h)
            return;
          const k = io(e), S = h.defaultLayoutDeferred ? qa(k) : h.layout, P = Uv({
            group: e,
            nextGroupSize: w,
            prevGroupSize: h.groupSize,
            prevLayout: S
          }), T = $t({
            layout: P,
            panelConstraints: k
          });
          if (!h.defaultLayoutDeferred && Ct(h.layout, T) && Hv(
            h.derivedPanelConstraints,
            k
          ) && h.groupSize === w)
            return;
          yt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: k,
            groupSize: w,
            layout: T,
            separatorToPanels: h.separatorToPanels
          });
        }
      } else
        Bv(e, b, m);
    }
  });
  s.observe(e.element), e.panels.forEach((v) => {
    Ee(
      !r.has(v.id),
      `Panel ids must be unique; id "${v.id}" was used more than once`
    ), r.add(v.id), v.onResize && s.observe(v.element);
  });
  const a = Zt({ group: e }), i = io(e), c = e.panels.map(({ id: v }) => v).join(",");
  let l = e.mutableState.defaultLayout;
  l && (jv(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? qa(i), d = $t({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Ht.set(
    f,
    (Ht.get(f) ?? 0) + 1
  );
  const p = /* @__PURE__ */ new Map();
  return tl(e).forEach((v) => {
    v.separator && p.set(v.separator, v.panels);
  }), yt(e, {
    defaultLayoutDeferred: a === 0,
    derivedPanelConstraints: i,
    groupSize: a,
    layout: d,
    separatorToPanels: p
  }), e.separators.forEach((v) => {
    Ee(
      !o.has(v.id),
      `Separator ids must be unique; id "${v.id}" was used more than once`
    ), o.add(v.id), v.element.addEventListener("keydown", Ba);
  }), Ht.get(f) === 1 && (f.addEventListener("contextmenu", $a, !0), f.addEventListener("dblclick", za, !0), f.addEventListener("pointerdown", Ha, !0), f.addEventListener("pointerleave", Ua), f.addEventListener("pointermove", ja), f.addEventListener("pointerout", Wa), f.addEventListener("pointerup", Ka, !0)), function() {
    t = !1, Ht.set(
      f,
      Math.max(0, (Ht.get(f) ?? 0) - 1)
    ), Av(e), e.separators.forEach((v) => {
      v.element.removeEventListener("keydown", Ba);
    }), Ht.get(f) || (f.removeEventListener(
      "contextmenu",
      $a,
      !0
    ), f.removeEventListener(
      "dblclick",
      za,
      !0
    ), f.removeEventListener(
      "pointerdown",
      Ha,
      !0
    ), f.removeEventListener("pointerleave", Ua), f.removeEventListener("pointermove", ja), f.removeEventListener("pointerout", Wa), f.removeEventListener("pointerup", Ka, !0)), s.disconnect();
  };
}
function Kv() {
  const [e, t] = N({}), n = _(() => t({}), []);
  return [e, n];
}
function ts(e) {
  const t = ui();
  return `${e ?? t}`;
}
const Ft = typeof window < "u" ? _e : D;
function kn(e) {
  const t = A(e);
  return Ft(() => {
    t.current = e;
  }, [e]), _(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function ns(...e) {
  return kn((t) => {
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
function rs(e) {
  const t = A({ ...e });
  return Ft(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const hl = en(null);
function qv(e, t) {
  const n = A({
    getLayout: () => ({}),
    setLayout: Rv
  });
  po(t, () => n.current, []), Ft(() => {
    Object.assign(
      n.current,
      dl({ groupId: e })
    );
  });
}
function ml({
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
  ...p
}) {
  const v = A({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), y = kn((x) => {
    Ct(v.current.onLayoutChange, x) || (v.current.onLayoutChange = x, c == null || c(x));
  }), m = kn(
    (x, E) => {
      Ct(v.current.onLayoutChanged, x) || (v.current.onLayoutChanged = x, l == null || l(x, { isUserInteraction: E }));
    }
  ), b = ts(i), w = A(null), [h, k] = Kv(), S = A({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), P = ns(w, s);
  qv(b, a);
  const T = kn(
    (x, E) => {
      const R = Lt(), C = Ca(x), O = Et(x);
      if (O) {
        let W = !1;
        switch (R.state) {
          case "active": {
            W = R.hitRegions.some(
              (ae) => ae.group === C
            );
            break;
          }
        }
        return {
          flexGrow: O.layout[E] ?? 1,
          pointerEvents: W ? "none" : void 0
        };
      }
      if (n != null && n[E])
        return {
          flexGrow: n == null ? void 0 : n[E]
        };
    }
  ), I = rs({
    defaultLayout: n,
    disableCursor: r
  }), M = K(
    () => ({
      get disableCursor() {
        return !!I.disableCursor;
      },
      getPanelStyles: T,
      id: b,
      orientation: u,
      registerPanel: (x) => {
        const E = S.current;
        return E.panels = co(u, [
          ...E.panels,
          x
        ]), k(), () => {
          E.panels = E.panels.filter(
            (R) => R !== x
          ), k();
        };
      },
      registerSeparator: (x) => {
        const E = S.current;
        return E.separators = co(u, [
          ...E.separators,
          x
        ]), k(), () => {
          E.separators = E.separators.filter(
            (R) => R !== x
          ), k();
        };
      },
      updatePanelProps: (x, { disabled: E }) => {
        const R = S.current.panels.find(
          (W) => W.id === x
        );
        R && (R.panelConstraints.disabled = E);
        const C = Ca(b), O = Et(b);
        C && O && yt(C, {
          ...O,
          derivedPanelConstraints: io(C)
        });
      },
      updateSeparatorProps: (x, {
        disabled: E,
        disableDoubleClick: R
      }) => {
        const C = S.current.separators.find(
          (O) => O.id === x
        );
        C && (C.disabled = E, C.disableDoubleClick = R);
      }
    }),
    [T, b, k, u, I]
  ), L = A(null);
  return Ft(() => {
    const x = w.current;
    if (x === null)
      return;
    const E = S.current;
    let R;
    if (I.defaultLayout !== void 0 && Object.keys(I.defaultLayout).length === E.panels.length) {
      R = {};
      for (const he of E.panels) {
        const X = I.defaultLayout[he.id];
        X !== void 0 && (R[he.id] = X);
      }
    }
    const C = {
      disabled: !!o,
      element: x,
      id: b,
      mutableState: {
        defaultLayout: R,
        disableCursor: !!I.disableCursor,
        expandedPanelSizes: S.current.lastExpandedPanelSizes,
        layouts: S.current.layouts
      },
      orientation: u,
      panels: E.panels,
      resizeTargetMinimumSize: E.resizeTargetMinimumSize,
      separators: E.separators
    };
    L.current = C;
    const O = Wv(C), { defaultLayoutDeferred: W, derivedPanelConstraints: ae, layout: ne } = Et(C.id, !0);
    !W && ae.length > 0 && (y(ne), m(ne, !1));
    const oe = Qo(b, (he) => {
      const { defaultLayoutDeferred: X, derivedPanelConstraints: G, layout: ve } = he.next;
      if (X || G.length === 0)
        return;
      const H = C.panels.map(({ id: V }) => V).join(",");
      C.mutableState.layouts[H] = ve, G.forEach((V) => {
        if (V.collapsible) {
          const { layout: me } = he.prev ?? {};
          if (me) {
            const se = De(
              V.collapsedSize,
              ve[V.panelId]
            ), le = De(
              V.collapsedSize,
              me[V.panelId]
            );
            se && !le && (C.mutableState.expandedPanelSizes[V.panelId] = me[V.panelId]);
          }
        }
      });
      const F = Lt().state !== "active";
      y(ve), F && m(ve, he.isUserInteraction);
    });
    return () => {
      L.current = null, O(), oe();
    };
  }, [
    o,
    b,
    m,
    y,
    u,
    h,
    I
  ]), D(() => {
    const x = L.current;
    x && (x.mutableState.defaultLayout = n, x.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ g(hl.Provider, { value: M, children: /* @__PURE__ */ g(
    "div",
    {
      ...p,
      className: t,
      "data-group": !0,
      "data-testid": b,
      id: b,
      ref: P,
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
ml.displayName = "Group";
function os() {
  const e = xt(hl);
  return Ee(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function Vv(e, t) {
  const { id: n } = os(), r = A({
    collapse: Rr,
    expand: Rr,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: Rr
  });
  po(t, () => r.current, []), Ft(() => {
    Object.assign(
      r.current,
      ul({ groupId: n, panelId: e })
    );
  });
}
function lo({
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
  style: p,
  ...v
}) {
  const y = !!c, m = ts(c), b = rs({
    disabled: s
  }), w = A(null), h = ns(w, a), {
    getPanelStyles: k,
    id: S,
    orientation: P,
    registerPanel: T,
    updatePanelProps: I
  } = os(), M = d !== null, L = kn(
    (C, O, W) => {
      d == null || d(C, c, W);
    }
  );
  Ft(() => {
    const C = w.current;
    if (C !== null) {
      const O = {
        element: C,
        id: m,
        idIsStable: y,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: M ? L : void 0,
        panelConstraints: {
          groupResizeBehavior: i,
          collapsedSize: n,
          collapsible: r,
          defaultSize: o,
          disabled: b.disabled,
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
    M,
    m,
    y,
    l,
    u,
    L,
    T,
    b
  ]), D(() => {
    I(m, { disabled: s });
  }, [s, m, I]), Vv(m, f);
  const x = () => {
    const C = k(S, m);
    if (C)
      return JSON.stringify(C);
  }, E = Dt(
    (C) => Qo(S, C),
    x,
    x
  );
  let R;
  return E ? R = JSON.parse(E) : o !== void 0 ? R = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : R = { flexGrow: 1 }, /* @__PURE__ */ g(
    "div",
    {
      ...v,
      "data-disabled": s || void 0,
      "data-panel": !0,
      "data-testid": m,
      id: m,
      ref: h,
      style: {
        ...Xv,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...R
      },
      children: /* @__PURE__ */ g(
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
            touchAction: P === "horizontal" ? "pan-y" : "pan-x"
          },
          children: e
        }
      )
    }
  );
}
lo.displayName = "Panel";
const Xv = {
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
function Jv({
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
    s = $t({
      layout: Mn({
        delta: l - a,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = $t({
      layout: Mn({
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
function pl({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: s,
  style: a,
  ...i
}) {
  const c = ts(s), l = rs({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = N({}), [f, p] = N("inactive"), [v, y] = N(!1), m = A(null), b = ns(m, o), {
    disableCursor: w,
    id: h,
    orientation: k,
    registerSeparator: S,
    updateSeparatorProps: P
  } = os(), T = k === "horizontal" ? "vertical" : "horizontal";
  Ft(() => {
    const L = m.current;
    if (L !== null) {
      const x = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: L,
        id: c
      }, E = S(x), R = Pv(
        (O) => {
          p(
            O.next.state !== "inactive" && O.next.hitRegions.some(
              (W) => W.separator === x
            ) ? O.next.state : "inactive"
          );
        }
      ), C = Qo(
        h,
        (O) => {
          const { derivedPanelConstraints: W, layout: ae, separatorToPanels: ne } = O.next, oe = ne.get(x);
          if (oe) {
            const he = oe[0], X = oe.indexOf(he);
            d(
              Jv({
                layout: ae,
                panelConstraints: W,
                panelId: he.id,
                panelIndex: X
              })
            );
          }
        }
      );
      return () => {
        R(), C(), E();
      };
    }
  }, [h, c, S, l]), D(() => {
    P(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, P]);
  let I;
  n && !w && (I = "not-allowed");
  let M;
  if (n)
    M = "disabled";
  else
    switch (f) {
      case "active": {
        M = "active";
        break;
      }
      default:
        v ? M = "focus" : M = f;
    }
  return /* @__PURE__ */ g(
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
      "data-separator": M,
      "data-testid": c,
      id: c,
      onBlur: () => y(!1),
      onFocus: () => y(!0),
      ref: b,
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
pl.displayName = "Separator";
const ss = 30, as = 65, Rn = 50, Yv = 100 - as, Gv = 100 - ss;
function Zv(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(as, Math.max(ss, t)) : Rn;
}
function is(e) {
  return 100 - e;
}
function Ut(e) {
  return `${e}%`;
}
const cs = "reader-document", In = "reader-assistant", gl = "retainpdf.reader.ai-split-layout.v1", Qv = {
  [cs]: is(Rn),
  [In]: Rn
};
function ls(e) {
  const t = Zv(e == null ? void 0 : e[In]);
  return {
    [cs]: is(t),
    [In]: t
  };
}
function e0() {
  try {
    const e = JSON.parse(localStorage.getItem(gl) || "null");
    return ls(e);
  } catch {
    return Qv;
  }
}
function t0(e) {
  try {
    localStorage.setItem(gl, JSON.stringify(ls(e)));
  } catch {
  }
}
function Ir(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = ls(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[In]}vw`
  );
}
function n0() {
  const e = A(null), [t] = N(e0);
  _e(() => {
    const o = e.current;
    return Ir(o, t), () => {
      var s;
      (s = o == null ? void 0 : o.closest(".reader-react-root")) == null || s.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = _((o) => {
    Ir(e.current, o);
  }, []), r = _((o, s) => {
    Ir(e.current, o), s.isUserInteraction && t0(o);
  }, []);
  return /* @__PURE__ */ $(
    ml,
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
        /* @__PURE__ */ g(
          lo,
          {
            id: cs,
            defaultSize: Ut(is(Rn)),
            minSize: Ut(Yv),
            maxSize: Ut(Gv)
          }
        ),
        /* @__PURE__ */ g(
          pl,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ g("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ g(
          lo,
          {
            id: In,
            defaultSize: Ut(Rn),
            minSize: Ut(ss),
            maxSize: Ut(as)
          }
        )
      ]
    }
  );
}
function r0({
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
  return /* @__PURE__ */ $("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ $("span", { className: "reader-error-notice-text", children: [
      s.join("、"),
      "加载失败，正文仍可正常阅读。"
    ] }),
    n ? /* @__PURE__ */ g(ee, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
    /* @__PURE__ */ g(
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
function o0({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: s = !1,
  onRetry: a
}) {
  return !e && !t ? /* @__PURE__ */ g(r0, { regionsFailed: o, metadataFailed: s, onRetry: a }) : /* @__PURE__ */ $(Te, { children: [
    e ? /* @__PURE__ */ g("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ $("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ g("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ g("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ g(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ $("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ g("span", { className: "reader-react-error-text", children: n }),
      a ? /* @__PURE__ */ g(ee, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: a, children: "重试" }) : null
    ] }) : null
  ] });
}
function s0(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function a0() {
  const [e, t] = N(!1), n = ui(), r = A(null), o = Ho(), s = K(() => [...Eh, ...pg(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || s0(i.target)) return;
      const c = i.key;
      if (c === "?" || c === "h" || c === "H" || c === "/") {
        if (c === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((l) => !l);
      }
    };
    return window.addEventListener("keydown", a), () => window.removeEventListener("keydown", a);
  }, []), /* @__PURE__ */ $("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        className: `reader-react-hud-btn reader-react-shortcuts-btn${e ? " is-active" : ""}`,
        "aria-label": "快捷键说明",
        "aria-expanded": e,
        "aria-controls": n,
        title: "快捷键（H 或 ?）",
        onClick: () => t((a) => !a),
        children: /* @__PURE__ */ g(xu, { ...Pe, "aria-hidden": !0 })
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
            /* @__PURE__ */ g("strong", { children: "快捷键" }),
            /* @__PURE__ */ g(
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
          /* @__PURE__ */ g("div", { className: "reader-react-shortcuts-body", children: s.map((a) => /* @__PURE__ */ $("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ g("h3", { children: a.title }),
            /* @__PURE__ */ g("ul", { children: a.items.map((i) => /* @__PURE__ */ $("li", { children: [
              /* @__PURE__ */ g("kbd", { children: i.keys }),
              /* @__PURE__ */ g("span", { children: i.desc })
            ] }, `${a.title}-${i.keys}`)) })
          ] }, a.title)) }),
          /* @__PURE__ */ g("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const i0 = ["source", "sideBySide", "translated"], c0 = { source: "", translated: "", sideBySide: "" };
function l0(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = Zn(e.sourceUrl), n = Zn(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return Wu({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function u0(e) {
  const [t, n] = N(() => /* @__PURE__ */ new Set()), r = K(
    () => e ? l0(e) : c0,
    [e]
  ), o = K(
    () => i0.filter((a) => !(e != null && e.sourceOnly && a !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), s = _(async (a) => {
    if (!e) return;
    const i = Zn(r[a]);
    if (!(!i || t.has(a)))
      try {
        const c = e.jobId ? ju(a, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${a}.pdf`;
        await Ku(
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
        qu(l), n((u) => {
          const d = new Set(u);
          return d.delete(a), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: s };
}
const d0 = {
  source: mi,
  sideBySide: ko,
  translated: pi
}, f0 = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function h0(e) {
  const t = ut(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: s, handleDownload: a } = u0(n), i = A(null);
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
  }, []), /* @__PURE__ */ $("details", { ref: i, className: "reader-download-actions", children: [
    /* @__PURE__ */ $("summary", { className: "reader-download-trigger", "aria-label": "下载 PDF", title: "下载 PDF", children: [
      /* @__PURE__ */ g(Pu, { ...Pe, "aria-hidden": !0 }),
      /* @__PURE__ */ g("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ g("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((c) => {
      const l = Xl[c], u = Zn(r[c]), d = s.has(c), f = !!u && !d, p = f ? "" : Jl(c, r), v = d0[c];
      return /* @__PURE__ */ $(
        "button",
        {
          type: "button",
          id: `reader-download-${c}`,
          className: `reader-download-action${d ? " is-busy" : ""}`,
          disabled: !f,
          "aria-label": f ? `下载${l.label}` : p,
          onClick: () => {
            i.current && (i.current.open = !1), a(c);
          },
          children: [
            /* @__PURE__ */ g(v, { ...Pe, "aria-hidden": !0 }),
            /* @__PURE__ */ $("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ $("span", { className: "reader-download-action-label", children: [
                f0[c],
                " PDF"
              ] }),
              p ? /* @__PURE__ */ g("span", { className: "reader-download-action-reason", children: p }) : null
            ] })
          ]
        },
        c
      );
    }) })
  ] });
}
const m0 = "retainpdf:reader:bookmarks:v1:", p0 = 200;
function us() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function yl(e) {
  const t = `${e || ""}`.trim();
  return t ? `${m0}${t}` : "";
}
function g0(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function Sn(e, t = us()) {
  const n = yl(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const s of Array.isArray(r) ? r : []) {
      const a = g0(s);
      a && !o.has(a.page) && o.set(a.page, a);
    }
    return [...o.values()].sort((s, a) => s.page - a.page);
  } catch {
    return [];
  }
}
const uo = /* @__PURE__ */ new Set();
function y0(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return uo.add(n), () => {
    uo.delete(n);
  };
}
function fo(e, t, n) {
  const r = yl(e), o = [...t].sort((s, a) => s.page - a.page).slice(0, p0);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...uo]) s(e);
  return o;
}
function b0(e, t, n = "", { storage: r = us(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const s = Sn(e, r), a = Math.floor(Number(t));
  return !Number.isFinite(a) || a < 1 ? s : s.some((i) => i.page === a) ? fo(e, s.filter((i) => i.page !== a), r) : fo(e, [...s, { page: a, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function w0(e, t, n = us()) {
  return fo(e, Sn(e, n).filter((r) => r.page !== t), n);
}
function v0(e, t) {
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
function bl(e, t) {
  const [n, r] = N(() => Sn(e));
  D(() => (r(Sn(e)), y0(e, () => r(Sn(e)))), [e]);
  const o = _((a) => {
    r(b0(e, a, v0(t, a)));
  }, [e, t]), s = _((a) => r(w0(e, a)), [e]);
  return { bookmarks: n, toggle: o, remove: s };
}
function k0({ filled: e }) {
  return /* @__PURE__ */ g(Mu, { ...Pe, fill: e ? "currentColor" : "none", "aria-hidden": !0 });
}
function S0({ scope: e, currentPage: t, numPages: n, regions: r }) {
  const { bookmarks: o, toggle: s } = bl(e, r);
  if (!e || n <= 0) return null;
  const a = Math.min(Math.max(t, 1), n), i = o.some((c) => c.page === a);
  return /* @__PURE__ */ g("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ g(
    "button",
    {
      type: "button",
      className: `reader-react-hud-btn reader-bookmark-mark${i ? " is-marked" : ""}`,
      "aria-pressed": i,
      "aria-label": i ? `取消第 ${a} 页的书签` : `给第 ${a} 页加书签`,
      title: i ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => s(a),
      children: /* @__PURE__ */ g(k0, { filled: i })
    }
  ) });
}
function T0(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function E0(e) {
  var S;
  const t = ut(), n = ur(), { mode: r = "compare", modeControls: o } = e, s = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Nn, a = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, c = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, l = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = (S = e.book) != null && S.on ? e.book : null, d = u ? Math.round(u.zoom * 100) : Gd(s), f = u ? u.zoom > 0.86 : s > Fi + 1e-3, p = u ? u.zoom < 3.99 : s < or - 1e-3, v = jt(r, Kt()), y = u ? "恢复整本刚好放下" : v >= or ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", [m, b] = N(!1), [w, h] = N(`${i}`);
  D(() => {
    m || h(`${Math.min(Math.max(i, 1), Math.max(c, 1))}`);
  }, [i, c, m]);
  const k = () => {
    if (b(!1), !l || c <= 0)
      return;
    const P = Number(`${w}`.trim());
    l(Yi(P, c));
  };
  return /* @__PURE__ */ $("footer", { className: "reader-bottombar", "data-reader-hud": "true", "data-reader-book-open": u ? "true" : void 0, children: [
    /* @__PURE__ */ $("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ g(
        S0,
        {
          scope: e.bookmarkScope,
          currentPage: i,
          numPages: c,
          regions: t == null ? void 0 : t.regions
        }
      ) : null,
      e.leftSlot
    ] }),
    /* @__PURE__ */ $("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ g("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ $("div", { className: "reader-react-hud-group", "aria-label": "页码", children: [
        u ? /* @__PURE__ */ g(ee, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: "往前翻（←）", disabled: i <= 1, onClick: () => u.onTurn(-1), children: /* @__PURE__ */ g(bo, { ...Pe, "aria-hidden": !0 }) }) : null,
        m ? /* @__PURE__ */ $(
          "form",
          {
            className: "reader-react-hud-page-form",
            onSubmit: (P) => {
              P.preventDefault(), k();
            },
            children: [
              /* @__PURE__ */ g(
                "input",
                {
                  className: "reader-react-hud-page-input",
                  type: "text",
                  inputMode: "numeric",
                  pattern: "[0-9]*",
                  "aria-label": "跳转到页码",
                  value: w,
                  autoFocus: !0,
                  onChange: (P) => h(P.target.value.replace(/[^\d]/g, "")),
                  onBlur: k,
                  onKeyDown: (P) => {
                    P.key === "Escape" && (P.preventDefault(), b(!1), h(`${i}`));
                  }
                }
              ),
              /* @__PURE__ */ $("span", { className: "reader-react-hud-page-suffix", children: [
                "/ ",
                c || "—"
              ] })
            ]
          }
        ) : /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            className: "reader-react-hud-page reader-react-hud-page-btn",
            "aria-label": c > 0 ? `跳转页码，当前第 ${i} 页，共 ${c} 页` : "页码",
            title: c > 0 ? "点击输入页码跳转" : void 0,
            disabled: !l || c <= 0,
            onClick: () => {
              !l || c <= 0 || (h(`${i}`), b(!0));
            },
            children: c > 0 ? `${Math.min(i, c)}${u && u.pageTo > i ? `–${u.pageTo}` : ""} / ${c}` : "—"
          }
        ),
        u ? /* @__PURE__ */ g(ee, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: "往后翻（→）", disabled: u.pageTo >= c, onClick: () => u.onTurn(1), children: /* @__PURE__ */ g(Eo, { ...Pe, "aria-hidden": !0 }) }) : null
      ] }),
      u == null ? void 0 : u.tray,
      e.searchSlot ? /* @__PURE__ */ g("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      t != null && t.toggleDocDark || e.spread || e.book ? /* @__PURE__ */ $("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
        e.spread ? /* @__PURE__ */ g(
          ee,
          {
            className: "reader-react-hud-btn reader-react-hud-spread",
            "aria-pressed": e.spread.on && e.spread.available && !u ? "true" : "false",
            "aria-label": "双页",
            title: u ? "双页：换回上下滚，一行放两页（S）" : T0(e.spread),
            disabled: !e.spread.available,
            onClick: e.spread.onToggle,
            children: /* @__PURE__ */ g(ko, { ...Pe, "aria-hidden": !0 })
          }
        ) : null,
        e.book ? /* @__PURE__ */ g(
          ee,
          {
            className: "reader-react-hud-btn reader-react-hud-book",
            "aria-pressed": u ? "true" : "false",
            "aria-label": "书本",
            title: e.book.available ? u ? "书本：开着，再点一下换回上下滚" : "书本：摊开的书，抓着页角翻" : "书本：对照已经是两栏，切到原文或译文再用",
            disabled: !e.book.available,
            onClick: e.book.onToggle,
            children: /* @__PURE__ */ g(Ru, { ...Pe, "aria-hidden": !0 })
          }
        ) : null,
        t != null && t.toggleDocDark ? /* @__PURE__ */ g(
          ee,
          {
            className: "reader-react-hud-btn reader-react-hud-doc-dark",
            "aria-pressed": t.docDark ? "true" : "false",
            "aria-label": t.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
            title: u ? "深色文档：书本里还不能用" : t.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
            disabled: !!u,
            onClick: t.toggleDocDark,
            children: /* @__PURE__ */ g(Iu, { ...Pe, "aria-hidden": !0 })
          }
        ) : null
      ] }) : null,
      /* @__PURE__ */ $("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "缩小",
            disabled: !f,
            onClick: () => u ? u.onZoom(-1) : a(xn(s, -1)),
            children: /* @__PURE__ */ g(wi, { ...Pe, "aria-hidden": !0 })
          }
        ),
        /* @__PURE__ */ $(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn reader-react-hud-zoom-label",
            "aria-label": `${d}%，点击${y}`,
            title: y,
            onClick: () => u ? u.onZoomReset() : a(v),
            children: [
              d,
              "%"
            ]
          }
        ),
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "放大",
            disabled: !p,
            onClick: () => u ? u.onZoom(1) : a(xn(s, 1)),
            children: /* @__PURE__ */ g(vi, { ...Pe, "aria-hidden": !0 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ $("div", { className: "reader-bottombar-end", children: [
      e.toolsSlot,
      /* @__PURE__ */ g("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", children: /* @__PURE__ */ g(a0, {}) })
    ] })
  ] });
}
function Va(e) {
  var t, n;
  return ji(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function x0(e) {
  const [t, n] = N(() => ({
    scope: e,
    panel: Va(Fe(e))
  }));
  D(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Va(Fe(e))
    });
  }, [e]), D(() => {
    t.scope === e && At(t.scope, {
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
const ho = "download-toast";
function P0({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const s = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ $("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ $("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ g("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ g("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ g("div", { className: "download-toast-track", children: /* @__PURE__ */ g("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${s}%` } }) }),
    /* @__PURE__ */ g("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function M0(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: s = NaN,
    tone: a = "progress"
  } = e;
  if (!t) {
    Or.dismiss(ho);
    return;
  }
  Or.custom(
    () => /* @__PURE__ */ g(P0, { title: n, status: r, meta: o, percent: s, tone: a }),
    { id: ho, duration: 1 / 0 }
  );
}
function R0() {
  const e = _((t) => {
    t && (t.setState = M0, t.hide = () => Or.dismiss(ho));
  }, []);
  return /* @__PURE__ */ $(Te, { children: [
    /* @__PURE__ */ g(su, { position: "bottom-right" }),
    /* @__PURE__ */ g("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Xa = { itemId: null, origin: null };
function I0() {
  let e = Xa;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? Xa : { itemId: n, origin: r };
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
const Ja = ["ask"];
function A0(e) {
  const t = (n) => {
    const r = Ja.indexOf(n.id);
    return r < 0 ? Ja.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
function mo({
  place: e,
  active: t = null,
  extensions: n = mr,
  without: r,
  off: o
}) {
  const s = e === "side" ? A0(n) : n, [a, i] = N(null), c = Ho(), l = (v) => {
    var y;
    return (((y = c.find((m) => m.id === v)) == null ? void 0 : y.contribution.toolbarItems) ?? []).filter((m) => (m.place ?? "side") === e && !(r != null && r.includes(m.key)));
  }, u = () => i(null), d = (() => {
    if (!a) return null;
    for (const { id: v } of s)
      for (const y of l(v)) {
        if (`${v}:${y.key}:popup` === a && y.popup) return y.popup(u);
        if (`${v}:${y.key}:dropdown` === a && y.dropdown) return y.dropdown(u);
      }
    return null;
  })(), f = A(null);
  D(() => {
    if (!a) return;
    const v = (m) => {
      var b;
      (b = f.current) != null && b.contains(m.target) || u();
    }, y = (m) => {
      m.key === "Escape" && u();
    };
    return document.addEventListener("pointerdown", v, !0), document.addEventListener("keydown", y), () => {
      document.removeEventListener("pointerdown", v, !0), document.removeEventListener("keydown", y);
    };
  }, [a]);
  const p = s.map((v) => {
    const y = l(v.id), m = e === "side" ? Yo([v]) : [];
    return !y.length && !m.length ? null : /* @__PURE__ */ $(ar, { children: [
      y.map((b) => {
        const w = `${v.id}:${b.key}`, h = b.Icon;
        return /* @__PURE__ */ $("span", { className: "reader-bar-tool-group", "data-has-dropdown": b.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ g(
            ee,
            {
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": b.label,
              title: (o == null ? void 0 : o[b.key]) ?? (b.title || b.label),
              disabled: !!(o != null && o[b.key]),
              "aria-pressed": !!b.pressed || a === `${w}:popup`,
              "aria-expanded": b.popup ? a === `${w}:popup` : void 0,
              "data-bar-tool": b.key,
              onClick: () => {
                var k;
                if (b.popup) {
                  i((S) => S === `${w}:popup` ? null : `${w}:popup`);
                  return;
                }
                (k = b.onClick) == null || k.call(b), u();
              },
              children: e === "compare" ? /* @__PURE__ */ g(Qn, { ...zs, "aria-hidden": !0 }) : b.mark ?? /* @__PURE__ */ g(h, { ...Pe, "aria-hidden": !0 })
            }
          ),
          b.dropdown ? /* @__PURE__ */ g(
            ee,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${b.label}：选项`,
              title: `${b.label}的选项`,
              "aria-expanded": a === `${w}:dropdown`,
              "data-bar-tool-caret": b.key,
              onClick: () => i((k) => k === `${w}:dropdown` ? null : `${w}:dropdown`),
              children: /* @__PURE__ */ g(Qn, { ...zs, "aria-hidden": !0 })
            }
          ) : null
        ] }, w);
      }),
      m.length ? /* @__PURE__ */ g(pv, { active: t, tabs: m }) : null
    ] }, v.id);
  }).filter(Boolean);
  return p.length ? /* @__PURE__ */ $("div", { className: `reader-bar-tools is-${e}`, ref: f, role: "group", "aria-label": e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    p,
    d ? /* @__PURE__ */ g("div", { className: "reader-bar-tools-popup", children: d }) : null
  ] }) : null;
}
const Ya = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, N0 = [];
function _0({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ $("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ $(ee, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ g(ki, { ...Pe, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ g("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function L0({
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
  const p = ((I = ut()) == null ? void 0 : I.regions) ?? N0, v = K(() => Gh(p, a), [p, a]), [y, m] = N(-1);
  D(() => m(-1), [a]);
  const b = A(null), w = A(null), h = A(n);
  h.current = n, D(() => {
    if (c) return;
    const M = (x) => {
      var R, C;
      const E = x.target;
      !E || (R = w.current) != null && R.contains(E) || (C = E.closest) != null && C.call(E, ".reader-finder-toggles, [data-finder-toggle]") || h.current();
    }, L = (x) => {
      x.key === "Escape" && h.current();
    };
    return document.addEventListener("pointerdown", M, !0), document.addEventListener("keydown", L), () => {
      document.removeEventListener("pointerdown", M, !0), document.removeEventListener("keydown", L);
    };
  }, [c]);
  const k = A(null);
  D(() => {
    var M;
    e === "search" && ((M = b.current) == null || M.focus());
  }, [e, i]), D(() => {
    var M, L, x;
    e === "search" && y >= 0 && ((x = (L = (M = k.current) == null ? void 0 : M.querySelector('[aria-current="true"]')) == null ? void 0 : L.scrollIntoView) == null || x.call(L, { block: "nearest" }));
  }, [e, y]);
  const S = (M) => {
    const L = v[M];
    L && (m(M), r(L.itemId));
  }, P = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], T = P.includes(e) ? e : "search";
  return /* @__PURE__ */ $("aside", { ref: w, className: "reader-finder", "data-finder-tab": T, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${Ya[T]}`, children: [
    /* @__PURE__ */ $("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ g("div", { className: "reader-finder-tabs", role: "tablist", children: P.map((M) => /* @__PURE__ */ $(ee, { className: "reader-finder-tab", role: "tab", "aria-selected": T === M, onClick: () => t(M), children: [
        Ya[M],
        M === "issues" && f ? /* @__PURE__ */ g("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, M)) }),
      /* @__PURE__ */ g(ee, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ g(bt, { size: 16, strokeWidth: 2.1, "aria-hidden": !0 }) })
    ] }),
    T === "bookmarks" ? l : T === "visited" ? u : T === "issues" ? d : null,
    T !== "search" ? null : /* @__PURE__ */ $(Te, { children: [
      /* @__PURE__ */ $("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ g(
          Po,
          {
            ref: b,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (M) => s(M.target.value),
            onKeyDown: (M) => {
              ic(M.nativeEvent) || (M.key === "Enter" ? (M.preventDefault(), S(Zh(y, v.length, M.shiftKey))) : M.key === "Escape" && (M.preventDefault(), c ? M.currentTarget.blur() : n())), M.stopPropagation();
            }
          }
        ),
        a ? /* @__PURE__ */ g("p", { className: "reader-finder-count", "aria-live": "polite", children: v.length === 0 ? "没有找到" : `${y >= 0 ? `第 ${y + 1} / ` : ""}${v.length >= 200 ? "200+ 处，只列前 200 处" : `${v.length} 处`}${y < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ g("ol", { ref: k, className: "reader-finder-list", children: v.map((M, L) => /* @__PURE__ */ g("li", { children: /* @__PURE__ */ $(ee, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": L === y ? "true" : void 0, onClick: () => S(L), children: [
        /* @__PURE__ */ $("span", { className: "reader-finder-entry-text", children: [
          M.snippet.slice(0, M.at),
          /* @__PURE__ */ g("mark", { children: M.snippet.slice(M.at, M.at + M.length) }),
          M.snippet.slice(M.at + M.length)
        ] }),
        /* @__PURE__ */ g("span", { className: "reader-finder-entry-page", children: M.page })
      ] }) }, M.itemId)) })
    ] })
  ] });
}
function wl(e, t = []) {
  for (const n of e)
    t.push(n), wl(n.children, t);
  return t;
}
const C0 = 24, dn = 28, Ga = 15;
function vl(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function $0(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: wl(o.children).map((s) => ({ id: s.id, title: s.title, page: s.page, depth: s.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, s = n[n.length - 1];
    r.level > 1 && s ? s.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function D0(e, t) {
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
function O0(e, t) {
  const n = vl(e) > C0, r = Math.max(1, Math.ceil(e.length / dn)), o = [];
  if (e.forEach((i, c) => {
    const l = i.id === t.chapterId;
    if (!(c % r !== 0 && !l) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : l ? "chapter" : "" }), !(n && !l)))
      for (const u of i.children)
        u.depth > 2 && !l || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= dn) return o;
  const s = Math.max(0, o.findIndex((i) => i.state === "current")), a = Math.min(Math.max(0, s - Math.floor(dn / 2)), o.length - dn);
  return o.slice(a, a + dn);
}
function F0(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const s = o.title.toLowerCase().includes(n), a = o.children.filter((i) => i.title.toLowerCase().includes(n));
    s ? r.push(o) : a.length && r.push({ ...o, children: a });
  }
  return r;
}
const z0 = [];
function Za({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: s }) {
  var L, x;
  const a = ((L = ut()) == null ? void 0 : L.regions) ?? z0, i = ((x = ur()) == null ? void 0 : x.currentPage) ?? 1, c = K(() => $0(e, Xh(a)), [e, a]), l = K(() => D0(c, i), [c, i]), u = K(() => O0(c, l), [c, l]), d = vl(c), [f, p] = N(""), v = K(() => F0(c, f), [c, f]), [y, m] = N(() => /* @__PURE__ */ new Set()), b = A(null), w = A(!1), h = () => {
    l.chapterId && !y.has(l.chapterId) && m((E) => new Set(E).add(l.chapterId)), w.current = !0;
  };
  if (D(() => {
    (r || o) && h();
  }, [r, o]), _e(() => {
    var E, R, C;
    w.current && (w.current = !1, (C = (R = (E = b.current) == null ? void 0 : E.querySelector('[aria-current="location"]')) == null ? void 0 : R.scrollIntoView) == null || C.call(R, { block: "center" }));
  }), !c.length) return null;
  const k = (E) => m((R) => {
    const C = new Set(R);
    return C.has(E) ? C.delete(E) : C.add(E), C;
  }), S = (E, R) => {
    m((C) => C.has(R) ? C : new Set(C).add(R)), E.itemId ? n(E.itemId) : E.page !== null && t(E.page);
  }, P = !!f.trim(), T = (E, R) => /* @__PURE__ */ $(
    ee,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(E.depth, 3),
      "aria-current": E.id === l.nodeId ? "location" : void 0,
      disabled: !E.itemId && E.page === null,
      title: E.page === null ? "这条书签没有指到页" : `${E.title}（第 ${E.page} 页）`,
      onClick: () => S(E, R),
      children: [
        /* @__PURE__ */ g("span", { className: "reader-toc-title", children: E.title }),
        E.page !== null ? /* @__PURE__ */ $("span", { className: "reader-toc-page", children: [
          "p.",
          E.page
        ] }) : null
      ]
    }
  ), I = r ? "取消固定" : "固定在左边", M = /* @__PURE__ */ $(Te, { children: [
    /* @__PURE__ */ $("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ g("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ g(ee, { className: "reader-toc-pin", "aria-label": I, title: I, "aria-pressed": r, onClick: () => s == null ? void 0 : s(!r), children: r ? /* @__PURE__ */ g(Au, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ g(hi, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) })
    ] }),
    d > Ga ? /* @__PURE__ */ $("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ g(ki, { size: 13, "aria-hidden": !0 }),
      /* @__PURE__ */ g(
        Po,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: f,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (E) => p(E.target.value),
          onKeyDown: (E) => {
            E.stopPropagation(), E.key === "Escape" && (f ? p("") : (E.currentTarget.blur(), r && !o && (s == null || s(!1))));
          }
        }
      ),
      f ? /* @__PURE__ */ g(ee, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => p(""), children: /* @__PURE__ */ g(bt, { size: 12, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ g("div", { className: "reader-toc-list", ref: b, children: v.length ? v.map((E) => {
      const R = P || y.has(E.id);
      return /* @__PURE__ */ $("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ $("div", { className: "reader-toc-chapter-row", children: [
          E.children.length ? /* @__PURE__ */ g(
            ee,
            {
              className: "reader-toc-caret",
              "aria-expanded": R,
              "aria-label": `${R ? "收起" : "展开"}「${E.title}」`,
              onClick: () => k(E.id),
              children: R ? /* @__PURE__ */ g(Qn, { size: 12, "aria-hidden": !0 }) : /* @__PURE__ */ g(Eo, { size: 12, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ g("span", { className: "reader-toc-caret-space" }),
          T(E, E.id)
        ] }),
        R ? E.children.map((C) => /* @__PURE__ */ g("div", { children: T(C, E.id) }, C.id)) : null
      ] }, E.id);
    }) : /* @__PURE__ */ g("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ g("nav", { className: "reader-toc-dock", "aria-label": "目录", children: M }) : /* @__PURE__ */ $(
    "nav",
    {
      className: "reader-toc-minimap",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : h,
      onKeyDown: (E) => {
        r && E.key === "Escape" && (s == null || s(!1));
      },
      onFocus: (E) => {
        !r && !E.currentTarget.contains(E.relatedTarget) && h();
      },
      children: [
        /* @__PURE__ */ g("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((E) => /* @__PURE__ */ g("span", { className: "reader-toc-bar", "data-kind": E.kind, "data-state": E.state || void 0, "aria-hidden": !0 }, E.id)) }),
        /* @__PURE__ */ g("div", { className: "reader-toc-card", "data-compact": d <= Ga ? "true" : void 0, children: M })
      ]
    }
  );
}
function B0({ active: e }) {
  return /* @__PURE__ */ $("div", { className: "reader-side-rail", role: "toolbar", "aria-orientation": "vertical", "aria-label": "面板和下载", children: [
    /* @__PURE__ */ g(mo, { place: "side", active: e }),
    /* @__PURE__ */ g("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ g(h0, {})
  ] });
}
function H0(e) {
  const [t, n] = N([]);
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
function U0(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let s = e.length - 1; s >= 0; s -= 1) if (e[s].page <= n) return s;
    return e.length - 1;
  }
  const o = e.findIndex((s) => s.page >= n);
  return o >= 0 ? o : 0;
}
const j0 = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, W0 = ["failed", "content", "layout"];
function K0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function q0(e, t, n) {
  const r = H0(e), [o, s] = N(-1);
  D(() => s(-1), [r]);
  const a = _((c) => {
    const l = r[c];
    !l || !n || (s(c), n(l.readerItemId));
  }, [r, n]), i = A({ issues: r, last: o, currentPage: t, goTo: a });
  return i.current = { issues: r, last: o, currentPage: t, goTo: a }, D(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || K0(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: p } = i.current, v = U0(u, d, f, l.shiftKey);
      v < 0 || (l.preventDefault(), p(v));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: a };
}
function V0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function X0(e) {
  var r, o;
  if (e.shiftKey || V0(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Di}`)) && !Pn(t)) return null;
  const n = Number((o = (r = qo(e).target) == null ? void 0 : r.closest(`[${Me}]`)) == null ? void 0 : o.getAttribute(Me)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function J0({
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
  }, [e, t]), !e) return null;
  const s = 380, a = Math.max(8, Math.min(e.x, (globalThis.innerWidth || s) - s - 8)), i = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (n.length ? 40 : 0)));
  return /* @__PURE__ */ $("div", { ref: o, className: "reader-ink-menu", style: { left: a, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ g("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((c) => /* @__PURE__ */ $(
      ee,
      {
        className: "reader-ink-menu-action",
        role: "menuitem",
        title: c.hint,
        onClick: () => {
          c.onSelect(), t();
        },
        children: [
          c.label,
          c.hint ? /* @__PURE__ */ g("kbd", { children: c.hint }) : null
        ]
      },
      c.key
    )) }) : null,
    r.map((c) => /* @__PURE__ */ g(ar, { children: c.render({ page: e.page, close: t }) }, c.id))
  ] });
}
function Y0({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ g("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ $("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ g("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ g(
      ee,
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
const kl = "retainpdf:reader:doc-theme:v1", Qa = "data-reader-doc";
function Sl() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function G0(e = Sl()) {
  try {
    return (e == null ? void 0 : e.getItem(kl)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function Z0(e, t = Sl()) {
  try {
    t == null || t.setItem(kl, e);
  } catch {
  }
}
function ei(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(Qa, "dark") : t.removeAttribute(Qa));
}
function Q0() {
  const [e, t] = N(() => G0());
  D(() => {
    ei(e);
  }, [e]), D(() => () => ei("light"), []);
  const n = _(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return Z0(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function ek({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: s, remove: a } = bl(e, t);
  return s.length ? /* @__PURE__ */ g("ol", { className: "reader-finder-list reader-bookmark-list", children: s.map((i) => /* @__PURE__ */ $("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ $(
      ee,
      {
        className: "reader-finder-entry reader-bookmark-jump",
        "data-reader-peek": "",
        "aria-current": i.page === n ? "location" : void 0,
        onClick: () => o(r > 0 ? Math.min(i.page, r) : i.page),
        children: [
          /* @__PURE__ */ g("span", { className: "reader-finder-entry-text", children: i.label || `第 ${i.page} 页` }),
          /* @__PURE__ */ g("span", { className: "reader-finder-entry-page", children: i.page })
        ]
      }
    ),
    /* @__PURE__ */ g(ee, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => a(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ g("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function tk({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ $("div", { className: "reader-issues", children: [
    /* @__PURE__ */ g("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    W0.map((o) => {
      const s = t.map((a, i) => ({ issue: a, index: i })).filter(({ issue: a }) => a.kind === o);
      return s.length ? /* @__PURE__ */ $("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ $("h4", { children: [
          j0[o],
          /* @__PURE__ */ g("span", { children: s.length })
        ] }),
        /* @__PURE__ */ g("ol", { children: s.map(({ issue: a, index: i }) => /* @__PURE__ */ g("li", { children: /* @__PURE__ */ $(ee, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ g("span", { className: "reader-issues-title", children: a.title }),
          /* @__PURE__ */ $("span", { className: "reader-issues-page", children: [
            "第 ",
            a.page,
            " 页"
          ] }),
          a.detail ? /* @__PURE__ */ g("span", { className: "reader-issues-detail", children: a.detail }) : null
        ] }) }, `${a.kind}:${a.readerItemId}`)) })
      ] }, o) : null;
    })
  ] });
}
function nk(e, t) {
  let n = "";
  const r = (o) => {
    for (const s of o)
      s.page != null && s.page <= t && (n = s.title), r(s.children);
  };
  return r(e), n;
}
function rk(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function ok({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ $("div", { className: "reader-visited", children: [
    /* @__PURE__ */ g("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ g("ol", { className: "reader-finder-list reader-visited-list", children: e.map((s) => {
      const a = nk(t, s.page);
      return /* @__PURE__ */ g("li", { className: s.page === n ? "is-current" : "", children: /* @__PURE__ */ $(
        ee,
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
                rk(s.at, o)
              ] })
            ] }),
            /* @__PURE__ */ g("span", { className: "reader-finder-entry-page", children: s.page })
          ]
        }
      ) }, `${s.page}:${s.at}`);
    }) })
  ] });
}
function sk({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: s, setFinder: a, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: p } = e, v = ut(), y = ur(), m = (y == null ? void 0 : y.currentPage) ?? 1, b = n.issues.length;
  return /* @__PURE__ */ g(Te, { children: s ? /* @__PURE__ */ g(
    L0,
    {
      tab: s,
      onTab: a,
      onClose: () => a(null),
      onJump: d,
      query: i,
      onQuery: c,
      term: l,
      focusSignal: u,
      pinned: p,
      bookmarkPane: t ? /* @__PURE__ */ g(
        ek,
        {
          scope: t,
          regions: v == null ? void 0 : v.regions,
          currentPage: m,
          numPages: (y == null ? void 0 : y.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ g(
        ok,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: m,
          onVisit: (w) => {
            r.mark("去过"), r.restore(w);
          }
        }
      ) : void 0,
      issuesPane: b ? /* @__PURE__ */ g(tk, { nav: n }) : void 0,
      issueCount: b
    }
  ) : null });
}
function ak({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: s,
  translatedLayout: a = null
}) {
  return /* @__PURE__ */ g(Te, { children: n ? /* @__PURE__ */ g(
    Iw,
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
function ik(e) {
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
const ck = 720;
function lk(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= ck;
}
function uk(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function dk(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, s] = N(!1), a = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = ik({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: a,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = lh({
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
    d.current !== e.viewStateKey && fh({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, s(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: s, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function fk(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: s }) {
  const a = uh(e.liveTranslation), i = _(() => {
    a && e.goToPage(a, "source");
  }, [e.goToPage, a]), [c, l] = N(null);
  D(() => {
    s === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, s]);
  const u = c !== e.viewStateKey && hh({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: s
  }), d = K(() => r.sourcePaneToggle ? /* @__PURE__ */ g(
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
function hk() {
  const [e] = N(cg), t = bg(e), n = hg(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function mk(e, t, n) {
  const r = A(e);
  D(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function pk(e, t, {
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
  translatedPane: p,
  panelHost: v = null,
  goToPage: y
}) {
  const { session: m, panes: b } = e, w = A(e.currentPage);
  w.current = e.currentPage;
  const h = _(() => w.current, []), k = K(() => ({
    documentId: m.documentId || "",
    jobId: m.jobId,
    title: m.title || "",
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: m.regions,
    metadata: m.readerMetadata,
    bookmarks: r,
    pageCount: b.hudNumPages || 0,
    resetKey: e.viewStateKey,
    hoveredItemId: () => o.get().itemId,
    goToPage: y ?? e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: s,
    closePanel: a,
    openPanel: i,
    panelHost: v,
    visibleMode: c,
    setWorkspace: l,
    jumpToBlock: u,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: d,
    editBlock: f,
    currentPage: h,
    translatedPane: p
  }), [
    m.documentId,
    m.jobId,
    m.title,
    n,
    m.regions,
    m.readerMetadata,
    r,
    b.hudNumPages,
    e.viewStateKey,
    o,
    e.goToPage,
    y,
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
    v,
    p
  ]), { contributionStore: S, contributions: P, reserveRight: T } = t, I = K(() => lg(P), [P]), M = K(() => mg(P), [P]), L = K(() => fg(P), [P]), x = K(() => ug(P), [P]), E = dg(P);
  return { readerApi: k, contributionStore: S, contributions: P, pageLayers: I, compareVersion: M, textMarks: L, menuSections: x, pointerTakenId: E, reserveRight: T };
}
function gk() {
  try {
    return et().translationEdit ?? null;
  } catch {
    return null;
  }
}
const yk = "这本书正在处理（翻译或排版），处理完才能改。", bk = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function wk({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const s = gk(), a = `${e || ""}`.trim(), i = !!(s && a && r), c = tm(a), l = !t || En(t), u = im(n), [d, f] = N(""), [p, v] = N(null), [y, m] = N(() => /* @__PURE__ */ new Map()), [b, w] = N(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [h, k] = N(() => /* @__PURE__ */ new Map()), [S, P] = N({ phase: "idle" }), T = A({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  D(() => {
    v(null), T.drafts.clear(), T.generation.current = null, k(/* @__PURE__ */ new Map()), P({ phase: "idle" });
  }, [a]), D(() => {
    if (f(""), !i || c || !s) return;
    let O = !1;
    return s.resolveOwnerJobId(a).then((W) => {
      O || f(`${W || a}`.trim() || a);
    }).catch(() => {
      O || f(a);
    }), () => {
      O = !0;
    };
  }, [i, c, s, a]), D(() => {
    if (m(/* @__PURE__ */ new Map()), !s || !d || !u || !l) return;
    let O = !1;
    return s.fetchRevisions(d).then((W) => {
      O || m(cm(W, u));
    }).catch(() => {
    }), () => {
      O = !0;
    };
  }, [s, d, u, l]);
  const I = S.phase === "running" && S.seenActive;
  D(() => {
    if (S.phase === "running") {
      if (!l) {
        I || P({ phase: "running", seenActive: !0 });
        return;
      }
      I && P(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [S.phase, I, l, t]);
  const M = K(() => {
    const O = new Map(y);
    if (b.renderedAt === u)
      for (const [W, ae] of b.edits) O.set(W, ae);
    return O;
  }, [y, b, u]), L = _((O) => {
    const W = `${O || ""}`.trim();
    W && v({ itemId: W, page: nm(W) });
  }, []), x = _(() => v(null), []), E = _((O, W) => {
    w((ae) => {
      const ne = new Map(ae.renderedAt === u ? ae.edits : []);
      return ne.set(O, W), { renderedAt: u, edits: ne };
    }), k((ae) => new Map(ae).set(O, (ae.get(O) || 0) + 1));
  }, [u]), R = _(async () => {
    if (!(!s || !a || S.phase === "submitting" || S.phase === "running")) {
      P({ phase: "submitting" });
      try {
        await s.rerender(a), P({ phase: "running", seenActive: !1 }), await o();
      } catch (O) {
        P({ phase: "failed", message: (O == null ? void 0 : O.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [s, a, S.phase, o]), C = c ? bk : !l || S.phase === "running" || S.phase === "submitting" ? yk : "";
  return K(() => ({
    available: i,
    blockedReason: C,
    port: s,
    ownerJobId: d,
    target: p,
    select: L,
    close: x,
    memory: T,
    pendingEdits: M,
    savedCounts: h,
    markSaved: E,
    rerender: S,
    startRerender: R
  }), [i, C, s, d, p, L, x, T, M, h, E, S, R]);
}
function vk(e, t) {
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
function kk(e, t, n) {
  const { session: r, sessionFiles: o } = e, s = wk({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), a = s.select, i = e.setModeKeepingPage, c = r.regions, l = s.memory.drafts, u = _((f, p) => {
    rc(c, f) && (t === "source" && i("compare"), p != null && p.trim() && l.set(f, p), a(f));
  }, [c, a, t, i, l]);
  vk(s.available ? u : null, n);
  const d = K(() => {
    if (!s.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [p, v] of s.savedCounts) f.set(p, (f.get(p) || 0) + v);
    return f;
  }, [e.revisedBlocks, s.savedCounts]);
  return { blockEdit: s, editBlock: u, revisedBlocks: d };
}
const Sk = "reader-finder-input";
function Tk(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function Ek(e, t = typeof window > "u" ? null : window) {
  D(() => {
    if (!t) return;
    const n = (r) => {
      var s, a;
      if (!Tk(r)) return;
      const o = (s = t.document) == null ? void 0 : s.activeElement;
      (a = o == null ? void 0 : o.classList) != null && a.contains(Sk) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const Tl = "retainpdf.reader.sidebar.v1", xk = ["search", "bookmarks", "visited", "issues"], Pk = 900;
function Mk() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Tl)) || "{}");
    return { tab: xk.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function Rk(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Tl, JSON.stringify(e));
  } catch {
  }
}
function Ik() {
  const e = `(min-width: ${Pk}px)`, [t, n] = N(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function Ak(e, t) {
  const [n] = N(Mk), [r, o] = N(null), [s, a] = N(n.tab), c = Ik(), l = _((P) => {
    o(P), P && a(P);
  }, []);
  D(() => {
    Rk({ tab: r || s });
  }, [r, s]);
  const u = _(() => o((P) => P ? null : s), [s]), d = _((P) => {
    o((T) => T === P ? null : P), a(P);
  }, []), [f, p] = N(""), [v, y] = N("");
  D(() => {
    const P = f.replace(/\s+/gu, " ").trim(), T = window.setTimeout(() => y(P), P ? 150 : 0);
    return () => window.clearTimeout(T);
  }, [f]);
  const [m, b] = N(0), w = _(() => {
    l("search"), b((P) => P + 1);
  }, [l]);
  Ek(w);
  const h = _(() => {
    c || o(null);
  }, [c]), k = _((P) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: P }), h();
  }, [e.jumpToAnchor, h, t]), S = _((P) => {
    t == null || t("书签"), e.goToPage(P), h();
  }, [e.goToPage, h, t]);
  return {
    finder: r,
    setFinder: l,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: c,
    findQuery: f,
    setFindQuery: p,
    findTerm: v,
    findFocus: m,
    jumpFromFinder: k,
    jumpToPageFromFinder: S
  };
}
const Nk = 1500, _k = 30, Lk = 450, ti = { back: [], forward: [], visited: [] };
function El(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, _k);
}
function Ck(e, t, n) {
  const r = El(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function $k(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: s, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: s }
  };
}
function Dk(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function Ok({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = N(ti), s = A({ shellEl: e, pane: t, history: r });
  s.current = { shellEl: e, pane: t, history: r };
  const a = A(0), i = A(0), c = A(null);
  D(() => {
    o(ti), a.current = 0;
  }, [n]), D(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = _(() => qt(s.current.shellEl, s.current.pane), []), u = _((y) => Nt(s.current.shellEl, y, "auto", s.current.pane), []), d = _((y) => {
    if (i.current) return;
    const m = l();
    if (!m) return;
    const b = Date.now(), w = b - a.current < Nk;
    a.current = b, o((h) => Ck(h, { ...m, at: b, source: "跳走前" }, w)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const h = l();
      h && !i.current && o((k) => ({ ...k, visited: El(k.visited, { ...h, at: Date.now(), source: y }) }));
    }, Lk);
  }, [l]), f = _((y, m) => (...b) => {
    d(y), m(...b);
  }, [d]), p = _((y) => {
    const m = l();
    if (!m) return !1;
    const b = $k(s.current.history, { ...m, at: Date.now(), source: "跳走前" }, y);
    return !b || !u(b.to) ? !1 : (a.current = 0, o(b.history), !0);
  }, [l, u]);
  D(() => {
    const y = (m) => {
      !m.altKey || m.metaKey || m.ctrlKey || m.shiftKey || m.defaultPrevented || m.key !== "ArrowLeft" && m.key !== "ArrowRight" || Dk(m.target) || p(m.key === "ArrowLeft" ? "back" : "forward") && m.preventDefault();
    };
    return window.addEventListener("keydown", y), () => window.removeEventListener("keydown", y);
  }, [p]);
  const v = _(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: p, here: l, restore: u, pause: v };
}
const Fk = 250, zk = 6, Bk = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function Hk(e) {
  const [t, n] = N(null), r = A(e);
  return r.current = e, D(() => {
    let o = null, s = null, a = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), s = null, !a) return;
      const { from: m, release: b } = a;
      a = null;
      let w = 0;
      const h = () => {
        if (!r.current.restore(m) && w < 6) {
          w += 1, requestAnimationFrame(h);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(m), b();
        });
      };
      h(), n(null), i = !0, c != null && window.clearTimeout(c), c = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (m) => {
      var w, h;
      if (m.button !== 0 || m.pointerType === "touch" || m.metaKey || m.ctrlKey || m.shiftKey || m.altKey) return;
      const b = (h = (w = m.target) == null ? void 0 : w.closest) == null ? void 0 : h.call(w, Bk);
      b && (b.classList.contains("reader-xref") && m.preventDefault(), s = { x: m.clientX, y: m.clientY, target: b }, l(), o = window.setTimeout(() => {
        var P, T;
        o = null;
        const k = r.current.here();
        if (!s || !k) return;
        const S = r.current.pause();
        a = { from: k, release: S }, n(k.page), (T = (P = window.getSelection) == null ? void 0 : P.call(window)) == null || T.removeAllRanges(), s.target.click();
      }, Fk));
    }, f = (m) => {
      !s || a || Math.hypot(m.clientX - s.x, m.clientY - s.y) > zk && (l(), s = null);
    }, p = () => {
      a ? u() : (l(), s = null);
    }, v = (m) => {
      i && (i = !1, m.preventDefault(), m.stopPropagation());
    }, y = (m) => {
      m.key === "Escape" && a && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", p, !0), window.addEventListener("pointercancel", p, !0), window.addEventListener("blur", p), window.addEventListener("click", v, !0), window.addEventListener("keydown", y, !0), () => {
      l(), c != null && window.clearTimeout(c), a == null || a.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", p, !0), window.removeEventListener("pointercancel", p, !0), window.removeEventListener("blur", p), window.removeEventListener("click", v, !0), window.removeEventListener("keydown", y, !0);
    };
  }, []), { peekingFrom: t };
}
function Uk({ page: e }) {
  return e ? /* @__PURE__ */ $("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function jk(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Bi(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function Wk(e, t) {
  return t === null || e !== t;
}
function Kk(e, t) {
  const { boot: n } = e, r = A(null), o = A(null);
  D(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const s = Fe(e.viewStateKey), a = jk({
          savedMode: s == null ? void 0 : s.mode,
          sourceViewOnly: t,
          viewportWidth: Kt()
        });
        o.current = a.auto ? a.mode : null, a.mode && a.mode !== e.mode && e.setModeKeepingPage(a.mode);
        return;
      }
      Wk(e.mode, o.current) && (o.current = null, At(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const qk = [];
function Vk(e) {
  const { sessionFiles: t } = e, [n, r] = N({}), o = A({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const s = _((m, b) => {
    r((w) => ({ ...w, [b]: { url: o.current[b], nodes: m } }));
  }, []), a = K(() => {
    const m = n.source;
    if (m && m.url === t.sourceUrl && m.nodes.length) return m.nodes;
    const b = n.translated;
    return b && b.url === t.translatedUrl && b.nodes.length ? b.nodes : qk;
  }, [n, t.sourceUrl, t.translatedUrl]), i = A({}), [c, l] = N(0), u = _((m, b) => {
    i.current[b] = { url: o.current[b], pdf: m }, l((w) => w + 1);
  }, []), [d, f] = N(null), p = _((m) => f(m), []), v = _(() => f(null), []);
  D(() => f(null), [e.viewStateKey]);
  const y = K(() => {
    const m = (b, w) => {
      const h = i.current[b];
      return h && h.url === w ? h.pdf : null;
    };
    return { source: m("source", t.sourceUrl), translated: m("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: a, onPdfOutline: s, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: p, closeZoom: v, zoomDocuments: y };
}
const Xk = Lo.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ $(Te, { children: [
    /* @__PURE__ */ g("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
}));
function Jk({ paper: e, onPaper: t }) {
  const [n, r] = N(!1), o = A(null);
  return D(() => {
    if (!n) return;
    const s = (i) => {
      var c;
      i.target instanceof Node && ((c = o.current) != null && c.contains(i.target)) || r(!1);
    }, a = (i) => {
      i.key === "Escape" && (i.preventDefault(), i.stopImmediatePropagation(), r(!1));
    };
    return document.addEventListener("pointerdown", s, !0), window.addEventListener("keydown", a, !0), () => {
      document.removeEventListener("pointerdown", s, !0), window.removeEventListener("keydown", a, !0);
    };
  }, [n]), /* @__PURE__ */ $("div", { ref: o, className: "reader-book-paper", children: [
    /* @__PURE__ */ g(ee, { className: "reader-react-hud-btn", "aria-label": "纸", title: "换一种纸", "aria-expanded": n, "aria-pressed": n, onClick: () => r((s) => !s), children: /* @__PURE__ */ g(Nu, { ...Pe, "aria-hidden": !0 }) }),
    n ? /* @__PURE__ */ g("div", { className: "reader-book-paper-panel reader-floating-surface", children: /* @__PURE__ */ g(Cu, { label: "纸", value: e, options: Xk, columns: Lo.length, onChange: t }) }) : null
  ] });
}
function xl() {
  const e = Ho();
  return K(() => {
    var n, r, o;
    const t = e.flatMap(({ contribution: s }) => s.book ?? []);
    return {
      ink: ((n = t.find((s) => s.ink)) == null ? void 0 : n.ink) ?? null,
      marker: ((r = t.find((s) => s.marker)) == null ? void 0 : r.marker) ?? null,
      notes: ((o = t.find((s) => s.notes)) == null ? void 0 : o.notes) ?? null,
      paint: (s, a) => t.flatMap((i) => {
        var c;
        return [...((c = i.paint) == null ? void 0 : c.call(i, s, a)) ?? []];
      })
    };
  }, [e]);
}
const Yk = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function Gk({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: s, paper: a, onPaper: i }) {
  const { ink: c, notes: l } = xl();
  return c ? /* @__PURE__ */ $("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ g(Wc, { ink: c, titles: Yk }),
    t || !l ? null : /* @__PURE__ */ g(ee, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => s(!o), children: /* @__PURE__ */ g(So, { ...Pe, "aria-hidden": !0 }) }),
    /* @__PURE__ */ g(ee, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ g(bi, { ...Pe, "aria-hidden": !0 }) }),
    /* @__PURE__ */ g(ee, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ g(_u, { ...Pe, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ g(ee, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ g(Lu, { ...Pe, "aria-hidden": !0 }) }),
    /* @__PURE__ */ g(Jk, { paper: a, onPaper: i })
  ] }) : null;
}
const Zk = 120, ni = 12, Qk = [
  ".reader-workspace-start",
  ".reader-workspace-tabs",
  ".reader-side-rail",
  ".reader-book-tray",
  ".reader-bottombar",
  ".reader-bottombar-start",
  ".reader-bottombar-center",
  ".reader-bottombar-end"
].join(", ");
function Vn(e, t, n) {
  let r = 0;
  for (let o = 0; o < e.length; o++) {
    const [s, a] = e[o], [i, c] = e[(o + 1) % e.length], l = Math.sign((i - s) * (n - a) - (c - a) * (t - s));
    if (l && r && l !== r) return !1;
    r || (r = l);
  }
  return r !== 0;
}
function eS(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > ni && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > ni) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, s = e.top + (e.bottom - e.top) * r / 8;
    if (Vn(t, o, e.top) || Vn(t, o, e.bottom) || Vn(t, e.left, s) || Vn(t, e.right, s)) return !0;
  }
  return !1;
}
function tS(e, t, n) {
  const r = () => e.querySelectorAll(Qk);
  let o;
  const s = () => {
    o = void 0;
    const a = n();
    if (!a) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, eS(f, a.book, a.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(s, Zk));
    },
    stop: () => {
      clearTimeout(o);
      for (const a of r()) a.removeAttribute("data-over");
    }
  };
}
const nS = 5, Ar = [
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
];
function rS({ stage: e, ink: t, lit: n, onLamp: r, pad: o, sheet: s, onSheet: a, onFrame: i }) {
  const c = A(null), l = A(null), u = s ? "pad" : hr(t);
  D(() => {
    const h = () => {
      var S, P;
      const k = new Map((((S = e.current) == null ? void 0 : S.desk.spots()) ?? []).map((T) => [T.key, T]));
      for (const T of ((P = c.current) == null ? void 0 : P.querySelectorAll("[data-desk]")) ?? []) {
        const I = k.get(T.dataset.desk ?? "");
        if (T.hidden = !I, !I) continue;
        const M = `translate(${(I.x - I.w / 2).toFixed(1)}px, ${(I.y - I.h / 2).toFixed(1)}px) rotate(${I.turn.toFixed(3)}rad)`;
        T.style.transform !== M && Object.assign(T.style, { transform: M, width: `${I.w.toFixed(1)}px`, height: `${I.h.toFixed(1)}px` });
      }
    };
    return h(), i(h);
  }, [i, e, o]), D(() => {
    var h;
    return (h = e.current) == null ? void 0 : h.desk.lay(o);
  }, [e, o]), D(() => {
    var h, k;
    (h = e.current) == null || h.desk.hold(u), (t == null ? void 0 : t.tool) === "pen" && u !== t.color && ((k = e.current) != null && k.desk.on) && t.setColor("danger");
  }, [e, u, t]), D(() => {
    const h = () => {
      var M;
      const S = c.current;
      if (!S) return;
      const [P, T, I] = no("var(--bg)", S);
      (M = e.current) == null || M.desk.dress(Object.fromEntries(fr.map((L) => [L, no(`var(--${L})`, S)])), P + T + I < 300);
    };
    h();
    const k = new MutationObserver(h);
    return k.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), () => k.disconnect();
  }, [e]);
  const d = (h) => {
    if (h === "lamp" || h === "shade") {
      r();
      return;
    }
    if (h === "pad") {
      a(!s);
      return;
    }
    a(!1), t && Uc(t, h === "cup" ? null : h);
  }, f = (h) => {
    const k = c.current.getBoundingClientRect();
    return [h.clientX - k.left, h.clientY - k.top];
  }, p = (h) => (k) => {
    var M;
    const S = (M = e.current) == null ? void 0 : M.desk;
    if (k.button > 0 || !S) return;
    k.currentTarget.setPointerCapture(k.pointerId);
    const [P, T] = f(k), I = S.footOf(h);
    l.current = { thing: h, x: P, y: T, dx: I[0] - P, dy: I[1] - T, moved: !1 };
  }, v = (h) => {
    var T, I, M;
    const k = l.current, [S, P] = f(h);
    if (!k || !h.buttons) {
      const L = b(h.currentTarget.dataset.desk ?? "", [S, P]);
      h.currentTarget.title = w(L), (T = e.current) == null || T.desk.hover(L);
      return;
    }
    !k.moved && Math.hypot(S - k.x, P - k.y) < nS || (k.moved = !0, (I = c.current) == null || I.setAttribute("data-dragging", "true"), (M = e.current) == null || M.desk.drag(k.thing, S + k.dx, P + k.dy));
  }, y = () => {
    var h, k, S;
    (h = c.current) == null || h.removeAttribute("data-dragging"), (k = l.current) != null && k.moved && ((S = e.current) == null || S.desk.settle(l.current.thing));
  }, m = (h) => () => {
    const k = l.current;
    l.current = null, k != null && k.moved || d(k ? b(h, [k.x, k.y]) : h);
  }, b = (h, [k, S]) => {
    var P, T;
    return ((P = Ar.find((I) => I.key === h)) == null ? void 0 : P.thing) === "cup" ? ((T = e.current) == null ? void 0 : T.desk.penAt(k, S)) ?? h : h;
  }, w = (h) => {
    var k;
    return h === "lamp" || h === "shade" ? n ? "关灯（按住能挪）" : "开灯（按住能挪）" : u && (h === u || h === "cup") ? "放回去（Esc）" : ((k = Ar.find((S) => S.key === h)) == null ? void 0 : k.title) ?? "";
  };
  return /* @__PURE__ */ g("div", { ref: c, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: Ar.filter(({ thing: h }) => h === "pad" ? o : t || h === "lamp").map(({ key: h, thing: k, label: S }) => /* @__PURE__ */ g(
    ee,
    {
      hidden: !0,
      className: "reader-book-thing",
      "data-desk": h,
      "aria-label": S || void 0,
      "aria-hidden": S ? void 0 : !0,
      tabIndex: S ? void 0 : -1,
      "aria-pressed": k === "lamp" ? n : h === "cup" ? void 0 : u === h,
      title: w(h),
      onPointerDown: p(k),
      onPointerMove: v,
      onPointerUp: y,
      onPointerCancel: y,
      onPointerLeave: () => {
        var T;
        return (T = e.current) == null ? void 0 : T.desk.hover(null);
      },
      onClick: m(h)
    },
    h
  )) });
}
const Oe = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, Xn = 0.03, oS = 5e-3, Nr = { wide: 0.03, high: 0.034 }, Pl = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', ds = (e) => !e.source && !e.anchor.selectedText, sS = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function Ml(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const aS = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function Rl(e, t, n = (Oe.wide - 2 * Oe.pad) / Oe.font, r = Oe.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(aS) ?? []) {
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
const An = (e, t, n) => Math.min(Math.max(e, t), Math.max(t, n));
function Il(e, t, n) {
  const r = (2 * Oe.pad + Math.max(Oe.minLines, t) * Oe.font * Oe.line) / n, o = e ?? { x: 1 - Oe.wide / 2 - 0.02, y: 0.04 };
  return { x: An(o.x - Oe.wide / 2, 0, 1 - Oe.wide), y: An(o.y, 0, 1 - r), w: Oe.wide, h: r };
}
function Al(e, t, n) {
  const r = Nr.high / t;
  return { x: n ? 1 - Nr.wide : 0, y: An(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: Nr.wide, h: r };
}
function iS({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: s = null, moved: a = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (a == null ? void 0 : a.id) === u.id;
    if (u.id === s || (d ? a.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!ds(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: Al(u.anchor.point, n, r), ...f });
      continue;
    }
    const p = Rl(Ml(u.body), o), v = Il(d ? a : u.anchor.point, p.length, n), y = c(u.id), m = y > 0 ? { up: y, box: { ...v, h: Math.max(oS / n, v.h * Math.cos(y * Math.PI / 2)) } } : { box: v, corner: { x: v.x + v.w - Xn, y: v.y + v.h - Xn / n, w: Xn, h: Xn / n } };
    l.push({ id: u.id, kind: "sheet", lines: p, ...m, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function cS(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: s }) => {
    const a = r === "tab" || s ? 0.012 : 0;
    return t >= o.x - a && t <= o.x + o.w + a && n >= o.y - a && n <= o.y + o.h + a;
  }) ?? null;
}
function lS({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function uS(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: An(e.x, 0, 1), y: An(e.y, 0, 1) },
    selectedText: ""
  };
}
let Jn;
const Yn = /* @__PURE__ */ new Map();
function Nl(e) {
  const t = Yn.get(e);
  if (t !== void 0) return t;
  if (Jn ?? (Jn = document.createElement("canvas").getContext("2d")), !Jn) return [...e].length;
  Jn.font = `100px ${Pl}`;
  const n = Jn.measureText(e).width / 100;
  return Yn.size > 5e3 && Yn.clear(), Yn.set(e, n), n;
}
const ri = 900;
class dS {
  constructor(t, n, r) {
    ot(this, "pages", /* @__PURE__ */ new Map());
    ot(this, "wanted", "");
    ot(this, "serial", 0);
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
      this.host.insertBefore(s.slot, (a == null ? void 0 : a.slot) ?? null), s.slot.style.left = `${o % 2 * (ri + 40)}px`, s.pieces = hS(s.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = ri / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), s = document.createElement("div");
    s.className = "reader-book-flat-page", s.setAttribute(Me, `${t}`), s.setAttribute(xe, this.pane), s.style.width = `${o.width}px`, s.style.height = `${o.height}px`;
    const a = document.createElement("div");
    a.className = "textLayer", a.style.setProperty("--scale-factor", `${r}`), s.append(a);
    const i = await n.getTextContent();
    return await new Tn.TextLayer({ textContentSource: i, container: a, viewport: o }).render(), { page: t, slot: s, width: o.width, height: o.height, pieces: [] };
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
    return i ? { node: i.node, offset: mS(i.node, o.slot.getBoundingClientRect().left + s) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [s, a] = fS(o.node.data, o.offset);
    return { start: { node: o.node, offset: s }, end: { node: o.node, offset: a } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function fS(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: s, isWordLike: a } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < s + o.length) return a === !1 && !o.trim() ? [s, s] : [s, s + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function oi(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function hS(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const s = o.parentElement.getBoundingClientRect();
    s.width < 0.5 || n.push({ node: o, left: s.left - t.left, top: s.top - t.top, right: s.right - t.left, bottom: s.bottom - t.top });
  }
  return n;
}
function mS(e, t) {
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
const pS = 420, _r = 3, si = 9, gS = 34;
class yS {
  constructor(t, n, r, o) {
    ot(this, "doing", null);
    /** 正在画的这一笔（还没收进笔迹）。 */
    ot(this, "live", null);
    /** 刚才那一下拖过：跟着来的 click 不算点。 */
    ot(this, "dragged", !1);
    /** 上一次选字用的是手指（画把手）。 */
    ot(this, "touch", !1);
    ot(this, "start", [0, 0]);
    this.stage = t, this.text = n, this.tools = r, this.changed = o;
  }
  /** 荧光笔正顺着字走：选区画成黄的。 */
  get marking() {
    var t;
    return ((t = this.doing) == null ? void 0 : t.kind) === "select" && this.doing.mark;
  }
  down(t) {
    if (this.dragged = !1, this.start = [t.clientX, t.clientY], this.doing) {
      const f = this.doing.kind === "maybe" ? this.doing.down : null, p = this.doing.kind === "draw";
      if (this.doing.kind !== "maybe" && !p || (this.drop(), p)) return;
      f && this.stage.pointerDown(f), this.stage.pointerDown(t);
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
    const c = this.stage.inTheAir && !i || this.stage.pointers.size ? null : this.stage.spotAt(t.clientX, t.clientY);
    if (c && (o != null && o.sheet)) {
      fn(), this.doing = { kind: "stick", id: a };
      return;
    }
    const l = c && !s ? o == null ? void 0 : o.at(c) : null;
    if (c && l) {
      fn(), this.doing = { kind: "note", id: a, note: l, flip: !!l.up || lS(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
      return;
    }
    if (c && s && n) {
      if (fn(), s === "eraser") {
        this.doing = { kind: "erase", id: a, strokes: [], highlights: [] }, this.erase(c);
        return;
      }
      if (s === "highlighter" && r && this.text.onText(c.page, c.x, c.y)) {
        const f = this.text.wordAt(c.page, c.x, c.y);
        if (f) {
          this.doing = { kind: "select", id: a, page: c.page, from: f, words: !0, mark: !0 }, Lr(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: a, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: s, color: s === "highlighter" ? "gold" : n.color, width: ro[s], points: [[c.x, c.y]] } }, this.changed();
      return;
    }
    if (!s) {
      const f = t.pointerType !== "mouse" ? this.gripAt(t.clientX, t.clientY) : null;
      if (f) {
        this.doing = { kind: "select", id: a, ...f, words: !1, mark: !1 };
        return;
      }
    }
    const u = fn(), d = c && !s && this.text.onText(c.page, c.x, c.y) ? this.text.caretAt(c.page, c.x, c.y) : null;
    if (c && d) {
      const f = { kind: "maybe", id: a, down: t, page: c.page, from: d, quiet: u };
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), pS)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > _r && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? _r : si)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    if (n.kind === "stick" || n.kind === "idle") return;
    if (n.kind === "note") {
      const s = t.pointerType === "mouse" ? _r : si;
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
        s.points = Vc(s.points, ai(r.x), ai(r.y)), this.changed();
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
      const o = this.stage.spotAt(t.clientX, t.clientY), { marker: s, pane: a } = this.tools(), i = o && (s == null ? void 0 : s.at(o.page, a, o.x, o.y));
      if (r || n.quiet || i) return;
      this.stage.pointerDown(n.down), this.stage.pointerUp(t);
      return;
    }
    if (this.doing = null, n.kind === "stick" || n.kind === "note" || n.kind === "idle") {
      this.dragged = !0;
      const { notes: o } = this.tools();
      n.kind === "note" && n.moved ? r ? o == null || o.drag(null) : o == null || o.drop() : n.kind === "note" && !r && (o == null || o[n.flip ? "flip" : "open"](n.note.id));
      const s = n.kind === "stick" && !r ? this.stage.spotAt(t.clientX, t.clientY) : null;
      s && (o == null || o.stick(s));
      return;
    }
    if (n.kind === "select") {
      const { marker: o } = this.tools();
      n.mark && !r && o ? this.mark(o) : (n.mark || r) && fn();
    }
    n.kind === "draw" && this.finishStroke(!r), n.kind === "erase" && this.finishErase(n), this.changed();
  }
  /** 离开书本、换了书：手里的都放下。 */
  drop() {
    var t, n, r;
    ((t = this.doing) == null ? void 0 : t.kind) === "maybe" && clearTimeout(this.doing.timer), ((n = this.doing) == null ? void 0 : n.kind) === "note" && ((r = this.tools().notes) == null || r.drag(null)), this.doing = null, this.live && (this.live = null, this.changed());
  }
  /** 鼠标在字上：光标换成选字的，页角也不翘起来。 */
  hover(t) {
    const { stage: n } = this, { style: r } = n.app.canvas, { ink: o, marker: s, pane: a, notes: i } = this.tools(), c = !!(o != null && o.tool || i != null && i.sheet);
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
    !l || !this.text.onText(l.page, l.x, l.y) || (n.hover.target = 0, r.cursor = s != null && s.at(l.page, a, l.x, l.y) ? "pointer" : "text");
  }
  /** 手指按住不动：选上那个词。 */
  hold(t) {
    var r;
    if (((r = this.doing) == null ? void 0 : r.kind) !== "maybe") return;
    const n = this.text.wordAt(t.page, t.x, t.y);
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, Lr(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), s = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!s) return;
    const a = oi(s.start, n.from.start) ? s.start : n.from.start, i = oi(n.from.end, s.end) ? s.end : n.from.end;
    Lr(a, i);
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
      const p = l.node.parentElement.getBoundingClientRect(), v = f.slot.getBoundingClientRect(), y = document.createRange();
      y.setStart(l.node, l.offset), y.collapse(!0);
      const m = y.getBoundingClientRect().left || p.right, b = this.stage.pointOf(f.page, (m - v.left) / f.width, ((l === s ? p.top : p.bottom) - v.top) / f.height);
      if (b && Math.hypot(b[0] - t, b[1] - n) < gS) return { page: f.page, from: { start: u, end: u } };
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
    const s = this.text.slotOf(t.page), a = qc(n.strokes, t.page, o, t.x, t.y, s ? s.height / s.width : 1.414);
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
const ai = (e) => Math.min(1, Math.max(0, e));
function Lr(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function fn() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const bS = 206, Yt = 10, _l = 60;
function wS({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: s } = t, { open: a, draft: i, error: c, setError: l } = s;
  D(() => {
    if (!c || a) return;
    const p = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(p);
  }, [c, a, l]);
  const u = a ? s.notes.find((p) => p.id === a.id) ?? null : null, d = (a == null ? void 0 : a.id) === Vt ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!a || !d) return c ? /* @__PURE__ */ g("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return a.editing ? /* @__PURE__ */ g(kS, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, a.id) : u ? /* @__PURE__ */ g(vS, { ...f, sheet: ds(u), children: /* @__PURE__ */ g(Pc, { note: u, anchor: d, editing: !1, notes: s, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function Ll(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const s = r ? Il(t.point, n, o) : Al(t.point, o, e.onRightHand(t.page)), a = e.pointOf(t.page, s.x, s.y), i = e.pointOf(t.page, s.x + s.w, s.y);
  return a && i ? { x: a[0], y: a[1], w: Math.hypot(i[0] - a[0], i[1] - a[1]) } : null;
}
const sr = (e, t, n) => Math.max(t, Math.min(e, n));
function vS({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const s = A(null);
  return _e(() => {
    const a = () => {
      const l = s.current, u = Ll(e.current, t, Oe.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const p = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${sr(p, Yt, d.clientWidth - l.offsetWidth - Yt)}px`, l.style.top = `${sr(u.y, Yt, d.clientHeight - l.offsetHeight - _l)}px`;
    };
    a();
    const i = new ResizeObserver(a);
    s.current && i.observe(s.current);
    const c = n(a);
    return () => {
      i.disconnect(), c();
    };
  }, [e, t, n, r]), /* @__PURE__ */ g("div", { ref: s, className: "reader-book-note", children: o });
}
function kS({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: s, shown: a }) {
  const { state: i } = o, c = A(null), l = A(null), [u, d] = N((r == null ? void 0 : r.body) ?? ""), f = A(!1), p = A(!1), v = A(r);
  v.current = r;
  const y = A({ text: u, state: i, shown: a });
  y.current = { text: u, state: i, shown: a };
  const m = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: h, state: k } = y.current, S = h.trim();
    try {
      if (!r && S) {
        let { id: P } = await k.create(t, S);
        s.push({ undo: () => k.drop(P), redo: async () => {
          ({ id: P } = await k.create(t, S));
        } });
      } else r && !S ? await k.remove(r.id) : r && S !== r.body && await k.updateBody(r.id, S);
      p.current || k.close();
    } catch {
      f.current = !1;
    }
  }, b = A(m);
  b.current = m;
  const w = A(!1);
  return D(() => {
    a ? w.current = !0 : w.current && b.current();
  }, [a]), D(() => (p.current = !1, () => {
    var h;
    p.current = !0, y.current.text.trim() !== (((h = v.current) == null ? void 0 : h.body) ?? "") && b.current();
  }), []), _e(() => {
    const h = l.current;
    h && (h.style.height = "0", h.style.height = `${h.scrollHeight}px`);
  }, [u]), _e(() => {
    const h = Rl(Ml((r == null ? void 0 : r.body) ?? ""), Nl).length;
    let k = !0;
    const S = () => {
      var R, C, O;
      const I = c.current, M = I == null ? void 0 : I.parentElement, L = Ll(e.current, t, h, !0);
      if (!I || !M || (I.style.visibility = L ? "" : "hidden", !L)) return;
      const x = Math.max(L.w, bS);
      if (I.style.width = `${x}px`, I.style.fontSize = `${x / Oe.wide * Oe.font}px`, I.style.left = `${sr(L.x + (L.w - x) / 2, Yt, M.clientWidth - x - Yt)}px`, I.style.top = `${sr(L.y, Yt, M.clientHeight - I.offsetHeight - _l)}px`, !k) return;
      k = !1, I.style.setProperty("--from", `${L.w / x}`), (R = l.current) == null || R.focus({ preventScroll: !0 });
      const E = ((C = l.current) == null ? void 0 : C.value.length) ?? 0;
      (O = l.current) == null || O.setSelectionRange(E, E);
    };
    S();
    const P = new ResizeObserver(S);
    c.current && P.observe(c.current);
    const T = n(S);
    return () => {
      P.disconnect(), T();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ $(
    "div",
    {
      ref: c,
      className: "reader-book-sticky",
      style: { fontFamily: Pl },
      role: "dialog",
      "aria-label": r ? "便签" : "新便签",
      onPointerDown: (h) => h.stopPropagation(),
      onMouseDown: (h) => {
        h.target === h.currentTarget && h.preventDefault();
      },
      onContextMenu: (h) => h.stopPropagation(),
      onWheel: (h) => h.stopPropagation(),
      children: [
        /* @__PURE__ */ g(
          xo,
          {
            ref: l,
            rows: Oe.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (h) => d(h.target.value),
            onBlur: (h) => {
              var k;
              (k = c.current) != null && k.contains(h.relatedTarget) || m();
            },
            onKeyDown: (h) => {
              h.key !== "Escape" && !(h.key === "Enter" && (h.metaKey || h.ctrlKey)) || (h.preventDefault(), h.stopPropagation(), m());
            }
          }
        ),
        r ? /* @__PURE__ */ g(ee, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (h) => h.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ g(ir, { size: 13, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ g("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const Cl = "retainpdf.reader.notes-up.v1", SS = 260;
function TS() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Cl)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function ES(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Cl, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function xS(e) {
  var m, b;
  const t = A(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, s = A(null), [a] = N(TS), i = A(/* @__PURE__ */ new Map()), c = _((w, h) => {
    if ((a.get(w) ?? 0) === h) return;
    cancelAnimationFrame(i.current.get(w) ?? 0);
    const k = a.get(w) ?? 0, S = performance.now(), P = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : SS, T = () => {
      const I = P ? Math.min(1, (performance.now() - S) / P) : 1, M = k + (h - k) * I * I * (3 - 2 * I);
      M > 0 ? a.set(w, M) : a.delete(w), I < 1 ? i.current.set(w, requestAnimationFrame(T)) : (i.current.delete(w), ES([...a.keys()])), t.current.refresh();
    };
    T();
  }, [a]);
  D(() => () => {
    for (const w of i.current.values()) cancelAnimationFrame(w);
  }, []);
  const l = (m = e.notes) == null ? void 0 : m.pointed;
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
    const w = (h) => {
      h.key === "Escape" && (h.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", w, !0), () => window.removeEventListener("keydown", w, !0);
  }, [r, o]);
  const f = !!((b = e.notes) != null && b.state.open && !e.notes.state.open.editing);
  D(() => {
    var h;
    if (!f) return;
    if (r) {
      (h = t.current.notes) == null || h.state.close();
      return;
    }
    const w = (k) => {
      var S;
      k.key !== "Escape" || k.defaultPrevented || (k.preventDefault(), k.stopImmediatePropagation(), (S = t.current.notes) == null || S.state.close());
    };
    return window.addEventListener("keydown", w, !0), () => window.removeEventListener("keydown", w, !0);
  }, [f, r]);
  const p = _((w, h = () => !1) => {
    var I;
    const { notes: k, stage: S } = t.current, P = (I = S.current) == null ? void 0 : I.aspectOf(w);
    if (!k || !P) return [];
    const { open: T } = k.state;
    return iS({
      notes: k.state.notes,
      page: w,
      aspect: P,
      right: S.current.onRightHand(w),
      measure: Nl,
      hidden: T != null && T.editing ? T.id : null,
      moved: s.current,
      up: (M) => a.get(M) ?? 0,
      pointed: k.pointed && h(k.pointed.serial) ? k.pointed : null
    });
  }, [a]), v = K(() => ({
    at: (w) => cS(p(w.page), w.x, w.y),
    leave: () => {
      var h, k, S;
      const w = (h = t.current.notes) == null ? void 0 : h.state;
      return w != null && w.open ? (w.open.editing ? (S = (k = document.activeElement) == null ? void 0 : k.blur) == null || S.call(k) : w.close(), !0) : !1;
    },
    open: (w) => {
      var S;
      const h = (S = t.current.notes) == null ? void 0 : S.state, k = h == null ? void 0 : h.notes.find((P) => P.id === w);
      k && h.setOpen({ id: w, editing: ds(k) && !sS(k.body) });
    },
    flip: (w) => c(w, a.get(w) ? 0 : 1),
    stick: (w) => {
      const { notes: h, pane: k, setSheet: S } = t.current;
      S(!1), h == null || h.state.startDraft(uS(w, k, h.versionId));
    },
    drag: (w) => {
      s.current = w, t.current.refresh();
    },
    drop: () => {
      var M, L;
      const w = s.current, { notes: h, history: k } = t.current, S = w && ((M = h == null ? void 0 : h.state.notes.find((x) => x.id === w.id)) == null ? void 0 : M.anchor), P = w && ((L = p(w.page).find((x) => x.id === w.id)) == null ? void 0 : L.box);
      if (s.current = null, !w || !S || !P) {
        t.current.refresh();
        return;
      }
      const T = { ...S, page: w.page, itemId: null, point: { x: P.x + P.w / 2, y: P.y } }, I = (x) => {
        var E;
        return (E = t.current.notes) == null ? void 0 : E.state.move(w.id, x);
      };
      I(T), k.push({ undo: () => I(S), redo: () => I(T) });
    }
  }), [p, c, a]), y = _(() => t.current.notes ? { ...v, sheet: t.current.sheet } : null, [v]);
  return { on: p, forHand: y };
}
const ii = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), ci = 1600;
function Cr(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function PS(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, s) => s + 1), r = await Promise.all(n.map(async (o) => {
    const { width: s, height: a } = (await e.getPage(o)).getViewport({ scale: 1 });
    return s / a;
  }));
  return r.sort((o, s) => o - s)[Math.floor(r.length / 2)];
}
function MS({ book: e }) {
  var ve;
  const t = ((ve = ur()) == null ? void 0 : ve.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: s, lit: a, sheet: i, setSheet: c, toggleLamp: l, onDesk: u, onLit: d, onPage: f, onZoom: p, page: v, pageTo: y, paper: m } = e, b = A(null), w = A(null), h = A(null), k = A(null), S = xl(), P = A({ tools: S, history: s, pane: r });
  P.current = { tools: S, history: s, pane: r };
  const T = A(/* @__PURE__ */ new Set()), I = _((H) => (T.current.add(H), () => {
    T.current.delete(H);
  }), []), M = A({ serial: 0, over: 0 }), L = A(null), x = A(null), E = A(e.page);
  E.current = e.page;
  const R = A(m);
  R.current = m;
  const [C, O] = N("loading"), W = _((H) => (H !== M.current.serial && (M.current = { serial: H, over: performance.now() + ci }, setTimeout(() => ae.current(), ci + 20)), performance.now() < M.current.over), []), ae = A(() => {
  }), { on: ne, forHand: oe } = xS({ notes: S.notes, ink: S.ink, pane: r, history: s, sheet: i, setSheet: c, stage: x, refresh: () => ae.current() }), he = _(() => {
    var Z;
    const H = x.current, F = L.current;
    if (!H || !F) return;
    const V = k.current, me = w.current, se = ((Z = globalThis.getSelection) == null ? void 0 : Z.call(globalThis)) ?? null, ie = !!(me && (se != null && se.rangeCount) && !se.isCollapsed && me.contains(se.getRangeAt(0).startContainer)) ? Dc(se) : [], B = V != null && V.marking ? "mark" : "pick";
    H.setMarks((J) => {
      var ue, U;
      const ce = ne(J, W), pe = P.current.tools.paint(J, P.current.pane).map((Q) => Q.kind === "highlight" && Q.pointed && !W(Q.pointed) ? { ...Q, pointed: void 0 } : Q);
      ((ue = V == null ? void 0 : V.live) == null ? void 0 : ue.page) === J && pe.push({ kind: "stroke", id: `live-${V.live.stroke.points.length}`, ...V.live.stroke });
      const Y = (U = ie.find((Q) => Q.page === J)) == null ? void 0 : U.rects;
      if (!pe.length && !Y && !ce.length) return null;
      const re = !!(V != null && V.touch && !V.marking && ie.length === 1), ge = JSON.stringify([
        pe.map((Q) => Q.kind === "highlight" ? [Q.id, Q.pointed ?? 0, Q.rects.length] : [Q.id, Q.color, Q.points.length]),
        (Y == null ? void 0 : Y.map((Q) => [Q.x, Q.y, Q.w, Q.h].map((be) => +be.toFixed(5)))) ?? null,
        B,
        re,
        ce
      ]);
      return { paints: pe, notes: ce, selection: Y ? { rects: Y, tone: B, ends: re } : null, key: ge };
    }, (J) => Bc(`var(--${J})`, F));
  }, [ne, W]);
  ae.current = he, D(() => {
    const H = L.current;
    if (!H || !n || t < 1) return;
    let F = null, V = !1;
    O("loading");
    const me = ii(H.clientWidth), se = new ResizeObserver(() => {
      Object.assign(me, ii(H.clientWidth)), F == null || F.resize();
    }), le = tS(b.current.parentElement, H, () => F && {
      book: F.outline(),
      things: F.desk.spots().map(({ x: Y, y: re, w: ge, h: ue }) => ({ left: Y - ge / 2, right: Y + ge / 2, top: re - ue / 2, bottom: re + ue / 2 }))
    }), ie = () => F == null ? void 0 : F.setBackground(getComputedStyle(H).backgroundColor), B = new MutationObserver(ie);
    (async () => {
      const [{ BookStage: Y }, re] = await Promise.all([import("./book-stage-DV-bdsvv.js"), PS(n, t)]);
      if (V) return;
      F = x.current = new Y({
        canvas: H,
        pdf: n,
        numPages: t,
        aspect: re,
        room: me,
        onPage: f,
        onZoom: p,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var ue;
          return (ue = b.current) == null ? void 0 : ue.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const ue of T.current) ue();
          u(!!(F != null && F.desk.on)), d(!!(F != null && F.desk.lit)), le.check();
        },
        page: E.current,
        paper: R.current,
        background: getComputedStyle(H).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const ge = h.current = new dS(w.current, P.current.pane, n);
      k.current = new yS(F, ge, () => ({
        notes: oe(),
        ink: P.current.tools.ink,
        marker: P.current.tools.marker,
        history: P.current.history,
        pane: P.current.pane
      }), he), o.current = {
        goToPage: (ue) => F == null ? void 0 : F.goToPage(ue),
        turn: (ue) => F == null ? void 0 : F.turn(ue),
        zoomBy: (ue) => F == null ? void 0 : F.zoomBy(ue),
        zoomReset: () => F == null ? void 0 : F.zoomReset(),
        toggleLamp: () => F == null ? void 0 : F.desk.toggleLamp()
      }, F.reportAgain(), he(), se.observe(H), B.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), O("ready");
    })().catch((Y) => {
      V || (console.warn("[reader] 书本没打开：", Y), O("failed"));
    });
    const Z = (Y) => {
      Y.preventDefault();
      const { deltaX: re, deltaY: ge, deltaMode: ue, ctrlKey: U, metaKey: Q } = Y;
      F == null || F.wheel({ ...Cr(Y, H), deltaX: re, deltaY: ge, deltaMode: ue, ctrlKey: U, metaKey: Q });
    }, J = (Y) => {
      var ge;
      if (Y.defaultPrevented || Y.metaKey || Y.ctrlKey || Y.altKey || Y.shiftKey || Y.key !== "ArrowLeft" && Y.key !== "ArrowRight") return;
      const re = Y.target;
      (ge = re == null ? void 0 : re.closest) != null && ge.call(re, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || ec(re) || (Y.preventDefault(), F == null || F.turn(Y.key === "ArrowRight" ? 1 : -1));
    }, ce = b.current;
    ce == null || ce.addEventListener("wheel", Z, { passive: !1 });
    const pe = ce ? yc(ce, () => {
      if (!(F != null && F.zoomed) || F.pointers.size) return null;
      const Y = F.takeHold();
      return { move: (re, ge) => F == null ? void 0 : F.carry(Y, re, ge), cursor: F.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", J), () => {
      var Y, re;
      V = !0, se.disconnect(), B.disconnect(), le.stop(), ce == null || ce.removeEventListener("wheel", Z), pe == null || pe(), window.removeEventListener("keydown", J), o.current = null, (Y = k.current) == null || Y.drop(), k.current = null, (re = h.current) == null || re.clear(), h.current = null, x.current = null, F == null || F.dispose();
    };
  }, [n, t, o, u, d, f, p, he, oe]), D(() => {
    var H;
    C === "ready" && ((H = x.current) == null || H.setPaper(m));
  }, [C, m]), D(() => {
    var H;
    C === "ready" && ((H = h.current) == null || H.show(v === y ? [v] : [v, y]).catch(() => {
    }));
  }, [C, v, y, n]), D(he, [he, S, C]), D(() => {
    let H = 0;
    const F = () => {
      cancelAnimationFrame(H), H = requestAnimationFrame(he);
    };
    return document.addEventListener("selectionchange", F), () => {
      cancelAnimationFrame(H), document.removeEventListener("selectionchange", F);
    };
  }, [he]), D(() => {
    const H = b.current;
    if (H)
      return Tb(H, {
        flatten: (F, V) => {
          var Z, J;
          const me = L.current, se = me == null ? void 0 : me.getBoundingClientRect(), le = se && ((Z = x.current) == null ? void 0 : Z.spotAt(F - se.left, V - se.top)), ie = le && ((J = h.current) == null ? void 0 : J.slotOf(le.page));
          if (!ie) return null;
          const B = ie.slot.getBoundingClientRect();
          return { target: ie.slot, clientX: B.left + le.x * B.width, clientY: B.top + le.y * B.height };
        },
        project: (F) => {
          var Z, J, ce;
          const V = [...((Z = w.current) == null ? void 0 : Z.children) ?? []].find((pe) => {
            const Y = pe.getBoundingClientRect();
            return F.left < Y.right && F.right > Y.left;
          }), me = V && Vo(V), se = (J = L.current) == null ? void 0 : J.getBoundingClientRect();
          if (!me || !se) return null;
          const le = [];
          for (const pe of [F.left, F.right])
            for (const Y of [F.top, F.bottom]) {
              const re = (ce = x.current) == null ? void 0 : ce.pointOf(me.page, (pe - me.left) / me.width, (Y - me.top) / me.height);
              if (!re) return null;
              le.push(re);
            }
          const ie = le.map((pe) => pe[0] + se.left), B = le.map((pe) => pe[1] + se.top);
          return { left: Math.min(...ie), right: Math.max(...ie), top: Math.min(...B), bottom: Math.max(...B) };
        }
      });
  }, []), D(() => {
    const H = L.current, F = (V) => {
      var me;
      (me = k.current) != null && me.dragged && V.stopPropagation();
    };
    return H == null || H.addEventListener("click", F), () => H == null ? void 0 : H.removeEventListener("click", F);
  }, [n]);
  const X = (H) => (F) => {
    var ce;
    const V = k.current;
    if (!V || F.button > 0) return;
    if (H === "down" && F.currentTarget.setPointerCapture(F.pointerId), F.pointerType === "touch") {
      const { clientX: pe, clientY: Y } = Cr(F, F.currentTarget);
      (ce = x.current) == null || ce.desk.point(H === "up" ? null : [pe, Y]);
    }
    const { pointerId: me, pointerType: se, buttons: le, width: ie, height: B, timeStamp: Z, type: J } = F;
    V[H]({ pointerId: me, pointerType: se, buttons: le, width: ie, height: B, timeStamp: Z, type: J, ...Cr(F, F.currentTarget) });
  };
  return /* @__PURE__ */ $("div", { ref: b, className: "reader-book", "data-reader-book": C, onPointerMoveCapture: (H) => {
    var V, me;
    const F = H.pointerType === "touch" ? null : (V = L.current) == null ? void 0 : V.getBoundingClientRect();
    F && ((me = x.current) == null || me.desk.point([H.clientX - F.left, H.clientY - F.top]));
  }, onPointerLeave: () => {
    var H, F;
    !((H = S.ink) != null && H.tool) && !i && ((F = x.current) == null || F.desk.point(null));
  }, children: [
    /* @__PURE__ */ g(
      "canvas",
      {
        ref: L,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: X("down"),
        onMouseDown: (H) => {
          var F;
          (F = k.current) != null && F.dragged && H.preventDefault();
        },
        onPointerMove: X("move"),
        onPointerUp: X("up"),
        onPointerCancel: X("up")
      },
      li(n)
    ),
    C === "ready" ? /* @__PURE__ */ g(rS, { stage: x, ink: S.ink, lit: a, onLamp: l, pad: !!S.notes, sheet: i, onSheet: c, onFrame: I }, `desk-${li(n)}`) : null,
    C === "ready" && S.notes ? /* @__PURE__ */ g(wS, { stage: x, notes: S.notes, history: s, pages: [v, y], onFrame: I }) : null,
    /* @__PURE__ */ g("div", { ref: w, className: "reader-book-flat" }),
    C === "ready" ? null : /* @__PURE__ */ g("p", { className: "reader-book-note", role: "status", children: C === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const $r = /* @__PURE__ */ new WeakMap();
let RS = 1;
function li(e) {
  return e ? ($r.has(e) || $r.set(e, RS++), $r.get(e)) : 0;
}
function IS(e, t) {
  const n = A([]), r = A([]), o = A(Promise.resolve()), [, s] = N(0), a = _(() => s((p) => p + 1), []);
  D(() => {
    n.current = [], r.current = [], a();
  }, [t, a]);
  const i = _((p) => {
    n.current = [...n.current.slice(-49), p], r.current = [], a();
  }, [a]), c = _((p, v, y) => {
    const m = p.current.pop();
    m && (v.current.push(m), o.current = o.current.then(() => m[y]()).catch(() => {
    }), a());
  }, [a]), l = _(() => c(n, r, "undo"), [c]), u = _(() => c(r, n, "redo"), [c]);
  D(() => {
    if (!e) return;
    const p = (v) => {
      !(v.metaKey || v.ctrlKey) || v.altKey || v.key.toLowerCase() !== "z" || v.target instanceof Element && v.target.closest("input, textarea, select, [contenteditable='true']") || !(v.shiftKey ? r : n).current.length || (v.preventDefault(), v.stopImmediatePropagation(), v.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", p, !0), () => window.removeEventListener("keydown", p, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return K(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const AS = 350, NS = 300, _S = 1200;
function LS({ persistenceKey: e, available: t, pane: n, documents: r, loadTranslatedPdf: o, currentPage: s, goToPage: a, handle: i }) {
  const [c, l] = N(() => {
    var X;
    return ((X = Fe(e)) == null ? void 0 : X.book) === !0;
  });
  D(() => {
    var X;
    return l(((X = Fe(e)) == null ? void 0 : X.book) === !0);
  }, [e]);
  const u = c && t, [d, f] = N(() => {
    var X;
    return ((X = Fe(e)) == null ? void 0 : X.bookPaper) ?? As;
  });
  D(() => {
    var X;
    return f(((X = Fe(e)) == null ? void 0 : X.bookPaper) ?? As);
  }, [e]);
  const p = _((X) => {
    At(e, { bookPaper: X }), f(X);
  }, [e]), [v, y] = N(s), m = A(v);
  m.current = v;
  const [b, w] = N(s), [h, k] = N(1), [S, P] = N(!1), [T, I] = N(!1), [M, L] = N(!1);
  D(() => L(!1), [u, n, e]);
  const x = _(() => {
    var X;
    return (X = i.current) == null ? void 0 : X.toggleLamp();
  }, [i]), E = IS(u, `${e}:${n}`), R = A({ page: s, goToPage: a, syncedAt: -1 / 0 });
  R.current.page = s, R.current.goToPage = a;
  const C = A(void 0), O = _((X) => {
    X ? (y(R.current.page), k(1)) : C.current && (clearTimeout(C.current), C.current = void 0, y((G) => (queueMicrotask(() => R.current.goToPage(G)), G))), At(e, { book: X }), l(X);
  }, [e]), W = _(() => O(!c), [O, c]), ae = _((X, G) => {
    y(X), w(G);
    const ve = hn(X, "cover") === hn(m.current, "cover");
    m.current = X, !ve && (clearTimeout(C.current), C.current = setTimeout(() => {
      C.current = void 0, hn(X, "cover") !== hn(R.current.page, "cover") && (R.current.syncedAt = performance.now(), R.current.goToPage(X));
    }, AS));
  }, []);
  D(() => () => clearTimeout(C.current), []), D(() => {
    if (!u) return;
    i.current || y(s);
    const X = setTimeout(() => {
      var G;
      C.current || performance.now() - R.current.syncedAt < _S || (G = i.current) == null || G.goToPage(s);
    }, NS);
    return () => clearTimeout(X);
  }, [s, u, i]);
  const ne = r[n], [oe, he] = N(null);
  return D(() => {
    if (he(null), !u || ne || n !== "translated") return;
    let X = !1;
    return o().then((G) => {
      X || he(G);
    }), () => {
      X = !0;
    };
  }, [u, ne, n, o]), K(
    () => ({ on: u, pane: n, pdf: ne ?? oe, page: v, pageTo: Math.max(v, b), zoom: h, desk: S, lit: T, sheet: M, setSheet: L, paper: d, setPaper: p, history: E, handle: i, setOn: O, toggle: W, toggleLamp: x, onPage: ae, onZoom: k, onDesk: P, onLit: I }),
    [u, n, ne, oe, v, b, h, S, T, M, d, p, E, i, O, W, x, ae]
  );
}
const CS = ["ink"], $S = { crop: "截图：书本里还不能用" };
function DS() {
  const e = Sh(), { boot: t, panes: n, session: r } = e, o = Ok({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: s } = o, a = Hk(o), i = A(null), c = _((we, Ce, wt = "跳转") => {
    var hs;
    s(wt), (hs = i.current) == null || hs.goToPage(we), e.goToPage(we, Ce);
  }, [s, e.goToPage]), l = _((we, Ce, wt = "跳转") => {
    s(wt), e.jumpToAnchor({ block_id: we }, Ce);
  }, [s, e.jumpToAnchor]), u = _((we) => c(we, void 0, "目录"), [c]), d = _((we) => l(we, void 0, "目录"), [l]), f = _((we) => c(we, void 0, "页码"), [c]), p = x0(e.viewStateKey), v = p.panel, y = p.setPanel, m = v !== null, b = hk(), { reserveRight: w } = b, h = m || w > 0, k = v ? mv(v) : 0, S = m ? k : w, P = Ak(e, s), { finder: T, findTerm: I } = P, M = !!T && P.pinned, [L, x] = N(!1), E = L && P.pinned, R = _(() => {
    y(null);
  }, []);
  mk(w, v, R);
  const { liveTranslationVisible: C, setLiveTranslationVisible: O, paneComposition: W, liveToggles: ae, sourceViewOnly: ne, visiblePdfMode: oe } = dk(
    e,
    m,
    lk(e.shell.shellWidth, h || M || E)
  );
  Kk(e, ne);
  const he = v || (e.mode === "compare" ? "compare" : "reading"), { docDark: X, toggleDocDark: G } = Q0(), { latestLivePage: ve, jumpToLatestLivePage: H, offerCompletion: F, setCompletionDismissedKey: V, sourcePaneAction: me } = fk(e, {
    liveTranslationVisible: C,
    setLiveTranslationVisible: O,
    liveToggles: ae,
    sourceViewOnly: ne,
    visiblePdfMode: oe
  }), se = _((we) => {
    const Ce = uk(we, e.liveTranslationAvailable);
    Ce !== null && O(Ce), e.setModeKeepingPage(we);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), le = _((we) => {
    y(we);
  }, []), [ie] = N(I0), B = _((we) => e.jumpToAnchor({ block_id: we }), [e.jumpToAnchor]), Z = _((we) => l(we, void 0, "待改"), [l]), J = q0(e.sourceOnly ? "" : r.jobId, e.currentPage, Z), [ce, pe] = N(null), Y = l, { bookmarks: re, onPdfOutline: ge, onPdfDocument: ue, zoomItem: U, setZoomItem: Q, zoomBlock: be, closeZoom: $e, zoomDocuments: ze } = Vk(e), { blockEdit: Ne, editBlock: je, revisedBlocks: We } = kk(e, oe, ie), [Ve, nt] = N(null), Ye = _(() => nt(null), []), rt = yb({ documentId: r.documentId, jobId: r.jobId }), [Ge, dt] = N(!1), Le = Ge ? null : r.translatedLayout, Be = e.sessionFiles.translatedUrl, He = A(null), Ke = _(() => {
    var we;
    if (!Be) return Promise.resolve(null);
    if (((we = He.current) == null ? void 0 : we.url) !== Be) {
      const Ce = Ii(Be).catch((wt) => (console.warn("[reader] 译文 PDF 没读到：", wt), He.current = null, null));
      He.current = { url: Be, promise: Ce };
    }
    return He.current.promise;
  }, [Be]), ye = LS({
    persistenceKey: e.viewStateKey,
    available: oe !== "compare" && e.showHud,
    pane: oe === "translated" ? "translated" : "source",
    documents: ze,
    loadTranslatedPdf: Ke,
    currentPage: e.currentPage,
    goToPage: e.goToPage,
    handle: i
  }), zt = _(() => {
    ye.on && ye.setOn(!1), (!ye.on || e.spread === "off") && e.toggleSpread();
  }, [ye, e.spread, e.toggleSpread]);
  Rh({
    toggleDocDark: ye.on ? void 0 : G,
    mode: oe,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    zoomBook: ye.on ? i : void 0,
    currentPage: ye.on ? ye.page : e.currentPage,
    numPages: n.hudNumPages,
    goToPage: f,
    spread: ye.on ? "cover" : e.layoutSpread,
    toggleSpread: zt,
    enabled: e.showHud
  });
  const j = K(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: Ge,
      setUsePdf: dt,
      layout: Le,
      loadPdf: Ke
    }),
    [r.translatedLayout, Ge, Le, Ke]
  ), {
    readerApi: z,
    contributionStore: q,
    contributions: te,
    pageLayers: fe,
    compareVersion: ke,
    textMarks: de,
    menuSections: Se,
    pointerTakenId: Ae
  } = pk(e, b, {
    translationVersions: rt,
    bookmarks: re,
    regionHover: ie,
    assistantPanel: v,
    closeAssistant: R,
    openAssistant: le,
    visiblePdfMode: oe,
    changeWorkspace: se,
    jumpToBlockIn: Y,
    zoomDocuments: ze,
    editBlock: Ne.available && !Ne.blockedReason ? je : null,
    translatedPane: j,
    panelHost: ce,
    goToPage: c
  }), fs = !!Ae, [$l, Dl] = N([]), Ol = K(() => ({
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
    regionHover: ie,
    jumpToBlock: B,
    revisedBlocks: We,
    onPdfOutline: ge,
    onPdfDocument: ue,
    zoomBlock: be,
    textMarks: de,
    pageLayers: fe,
    editBlock: Ne.available ? je : void 0,
    blockEdit: Ne,
    editShowsSource: oe !== "compare",
    findTerm: T === "search" ? I : "",
    compareVersion: ke,
    translatedLayout: Le,
    pointerTaken: fs,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: ne,
    download: e.download,
    goToPage: f,
    assistant: { select: le, close: R },
    docDark: X,
    toggleDocDark: G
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
    ie,
    B,
    We,
    ge,
    ue,
    be,
    de,
    fe,
    Ne,
    je,
    oe,
    T,
    I,
    ke,
    Le,
    fs,
    e.sourceOnly,
    ne,
    e.download,
    f,
    le,
    R,
    X,
    G
  ]), Fl = K(() => ({
    currentPage: ye.on ? ye.page : e.currentPage,
    numPages: n.hudNumPages
  }), [ye.on, ye.page, e.currentPage, n.hudNumPages]), zl = [
    Ci,
    `is-workspace-${he}`,
    m ? "is-assistant-open" : "",
    T ? "is-finder-open" : "",
    M ? "is-sidebar-pinned" : "",
    E ? "is-toc-docked" : "",
    W.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ g(gg, { api: z, store: q, children: /* @__PURE__ */ g(yp, { value: Ol, hud: Fl, children: /* @__PURE__ */ $(
    "div",
    {
      className: zl,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": he,
      "data-pointer-taken": Ae || void 0,
      onContextMenu: (we) => {
        const Ce = X0(we);
        if (!Ce) return;
        const wt = [
          ...Rb(),
          ...na(te, { ...qo(we), page: Ce.page })
        ];
        !wt.length && !Se.length || (we.preventDefault(), Dl(wt), nt(Ce));
      },
      children: [
        /* @__PURE__ */ $("div", { className: "reader-workspace", children: [
          E ? /* @__PURE__ */ g(Za, { bookmarks: re, onJumpPage: u, onJumpBlock: d, pinned: !0, docked: !0, onPinChange: x }) : null,
          /* @__PURE__ */ g(sk, { state: P, bookmarkScope: e.viewStateKey, issues: J, journal: o, outline: re }),
          /* @__PURE__ */ $("div", { className: "reader-stage", children: [
            /* @__PURE__ */ g(
              ig,
              {
                mode: oe,
                documentReady: !!r.jobId,
                sourceViewOnly: ne,
                onModeChange: se,
                compareExtra: /* @__PURE__ */ g(mo, { place: "compare" }),
                liveTranslation: ae.topBarPill ? {
                  visible: C,
                  state: e.liveTranslation,
                  onToggle: () => O((we) => !we),
                  latestPage: C ? ve : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: H
                } : null,
                completion: F ? {
                  onOpenCompare: () => {
                    V(e.viewStateKey), se("compare");
                  }
                } : null,
                start: /* @__PURE__ */ g($h, { onBeforeClose: r.prepareClose })
              }
            ),
            E ? null : /* @__PURE__ */ g(Za, { bookmarks: re, onJumpPage: u, onJumpBlock: d, pinned: L, onPinChange: x }),
            /* @__PURE__ */ g(B0, { active: v }),
            /* @__PURE__ */ g(Lb, { menuItemsAt: (we) => na(te, we) }),
            /* @__PURE__ */ g(
              Gp,
              {
                paneComposition: W,
                markdownSplit: m,
                assistantSplit: h,
                fixedPanelWidth: k,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: me
              }
            ),
            ye.on ? /* @__PURE__ */ g(MS, { book: ye }) : null,
            /* @__PURE__ */ g(o0, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ g(
              E0,
              {
                mode: oe,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ g(_0, { open: T, onToggle: P.toggleSidebar, issueCount: J.issues.length }),
                leftSlot: /* @__PURE__ */ g(Y0, { edit: Ne }),
                toolsSlot: /* @__PURE__ */ g(mo, { place: "bottom", without: ye.on ? CS : void 0, off: ye.on ? $S : void 0 }),
                spread: { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: oe !== "compare", onToggle: zt },
                book: {
                  on: ye.on,
                  available: oe !== "compare",
                  zoom: ye.zoom,
                  pageTo: ye.pageTo,
                  tray: /* @__PURE__ */ g(Gk, { history: ye.history, desk: ye.desk, lit: ye.lit, onLamp: ye.toggleLamp, sheet: ye.sheet, onSheet: ye.setSheet, paper: ye.paper, onPaper: ye.setPaper }),
                  onTurn: (we) => {
                    var Ce;
                    return (Ce = i.current) == null ? void 0 : Ce.turn(we);
                  },
                  onToggle: ye.toggle,
                  onZoom: (we) => {
                    var Ce;
                    return (Ce = i.current) == null ? void 0 : Ce.zoomBy(we);
                  },
                  onZoomReset: () => {
                    var we;
                    return (we = i.current) == null ? void 0 : we.zoomReset();
                  }
                }
              }
            )
          ] }),
          /* @__PURE__ */ $(
            "aside",
            {
              className: "reader-dock",
              hidden: !h,
              "data-dock": S ? "extension" : m ? "panel" : void 0,
              style: S ? { "--reader-dock-width": `${S}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ g(gv, { active: v }),
                /* @__PURE__ */ g("div", { className: "reader-dock-body", ref: pe })
              ]
            }
          )
        ] }),
        m && !k ? /* @__PURE__ */ g(n0, {}) : null,
        /* @__PURE__ */ g(
          ak,
          {
            session: r,
            zoomDocuments: ze,
            translatedLayout: Le,
            zoomItem: U,
            setZoomItem: Q,
            closeZoom: $e,
            visiblePdfMode: oe
          }
        ),
        /* @__PURE__ */ g(J0, { menu: Ve, onClose: Ye, actions: $l, sections: Se }),
        /* @__PURE__ */ g(Kg, { extensions: mr }),
        /* @__PURE__ */ g(R0, {}),
        /* @__PURE__ */ g(Uk, { page: a.peekingFrom })
      ]
    }
  ) }) });
}
function cT() {
  return /* @__PURE__ */ g(DS, {});
}
export {
  ro as I,
  Gg as N,
  oT as P,
  cT as R,
  DS as a,
  sT as b,
  aT as c,
  Fy as d,
  Nc as e,
  Dg as f,
  $g as g,
  Ko as h,
  ic as i,
  nT as j,
  rT as k,
  vs as l,
  qg as m,
  Xg as n,
  tT as o,
  QS as p,
  ut as q,
  eT as r,
  iT as s,
  Oe as t,
  tt as u,
  Pl as v
};
//# sourceMappingURL=ReaderApp-DWIC-Dan.js.map

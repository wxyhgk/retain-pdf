var Jc = Object.defineProperty;
var ws = (e) => {
  throw TypeError(e);
};
var Gc = (e, t, n) => t in e ? Jc(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var st = (e, t, n) => Gc(e, typeof t != "symbol" ? t + "" : t, n), vs = (e, t, n) => t.has(e) || ws("Cannot " + n);
var on = (e, t, n) => (vs(e, t, "read from private field"), n ? n.call(e) : t.get(e)), ks = (e, t, n) => t.has(e) ? ws("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), Ss = (e, t, n, r) => (vs(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as $, jsx as h, Fragment as Re } from "react/jsx-runtime";
import { useState as _, useEffect as D, useMemo as K, useCallback as L, useRef as I, useLayoutEffect as Oe, memo as en, createContext as tn, useContext as xt, Fragment as ir, forwardRef as Zc, useImperativeHandle as bo, useSyncExternalStore as Dt, Component as Qc, Suspense as wo, lazy as vo, useId as yi } from "react";
import { pdfjs as Tn, Page as eu, Document as tu } from "react-pdf";
import { requireAdapter as nn, getReaderAdapters as Ge } from "./adapters.js";
import { resolveReaderDownloadName as nu, resolveReaderDownloadUrls as ru, READER_PROGRESS_COPY as ft, trimString as Qn, READER_DOWNLOAD_ACTIONS as ou, disabledReason as su } from "./runtime/state.js";
import { r as au, b as iu } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as zr, isFinishedJobStatus as En } from "@retainpdf/domain/job";
import { n as bi, d as lu, f as gr, k as Ts, b as cu, c as uu, j as Ye, p as ut, g as du, l as ct, i as wi } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as fu } from "@retainpdf/api/documents";
import { isReaderTransportError as hu, createReaderTransportError as mu } from "./contracts.js";
import { toast as Br, Toaster as pu } from "sonner";
import { ChevronLeft as ko, PenLine as Hr, ZoomIn as gu, Check as So, X as bt, Copy as To, ChevronUp as yu, ChevronDown as er, History as bu, LoaderCircle as wu, Pin as vi, LogOut as vu, FileText as ki, Columns2 as Eo, Languages as Si, Radio as ku, ArrowDownToLine as Su, CheckCircle2 as Tu, StickyNote as xo, MessageSquareText as Eu, Trash2 as lr, Pencil as xu, NotebookPen as Po, FileImage as Pu, MessageCircle as Ti, Scan as Mu, GitCompareArrows as Ru, Highlighter as Iu, MessageSquarePlus as Ei, CodeXml as Au, Undo2 as xi, BookText as Nu, ChevronRight as Mo, Minus as Pi, Plus as Mi, ArrowLeft as _u, Play as Lu, Activity as Cu, CircleHelp as $u, Download as Du, Bookmark as Ou, BookOpen as Fu, Contrast as zu, Search as Ri, PinOff as Bu, Layers as Hu, Redo2 as Uu, LampDesk as ju, Book as Wu } from "lucide-react";
import { Button as X, Textarea as Ro, IconButton as It, Input as Io, SegmentedControl as yr } from "@retainpdf/ui";
import { e as Ii, m as Ku, a as Ai, c as qu } from "./markdown-math-B8jhIfTG.js";
import { createPortal as Ao } from "react-dom";
const Vu = (...e) => {
  var t, n;
  return ((n = (t = Ge()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, Xu = "", Yu = Object.freeze({
  progress: "retainpdf-reader-progress"
}), No = (e) => {
  var t, n;
  return ((n = (t = Ge()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, fT = (...e) => {
  var n;
  return (((n = Ge()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, hT = () => {
  var e, t;
  return ((t = (e = Ge()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, ht = () => nn("defaultReaderDataPort"), Es = () => nn("defaultReaderPageConfigPort"), xs = {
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
}, Ni = {
  messageTargetOrigin: () => Es().messageTargetOrigin(),
  readerJobId: () => Es().readerJobId()
}, _i = () => {
  var e;
  return ((e = Ge()) == null ? void 0 : e.liveTranslation) ?? null;
}, Zt = () => {
  var t;
  const e = Ge();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, Ze = () => {
  const e = Ge();
  if (e != null && e.sessionData) return e.sessionData;
  const t = e == null ? void 0 : e.defaultReaderDataPort;
  if (!t) throw new Error("Reader adapter missing: defaultReaderDataPort (call setReaderAdapters)");
  return {
    loadReaderPayload: t.loadReaderPayload,
    // 旧宿主 / 测试替身可能没有这个方法：缺了就是 undefined，session 照旧一并加载。
    loadReaderOptionalArtifacts: t.loadReaderOptionalArtifacts,
    loadJobPayload: t.loadJobPayload,
    fetchDocumentByJobId: (...n) => nn("fetchDocumentByJobId")(...n),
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
}, Ju = (...e) => {
  var t, n;
  return ((n = (t = Ge()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, Gu = () => {
  var e, t;
  return ((t = (e = Ge()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, Zu = (...e) => {
  var t, n;
  return ((n = (t = Ge()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, Qu = (...e) => {
  var t, n;
  return ((n = (t = Ge()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? nu(...e);
}, ed = (...e) => {
  var t, n;
  return ((n = (t = Ge()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? ru(...e);
}, td = (...e) => nn("downloadProtectedResource")(...e), nd = (...e) => nn("failDownloadToast")(...e), mT = (e, t) => nn("resolveMarkdownAssetUrl")(e, t), Ps = "/api/v1", Li = 2 * 1024 * 1024, rd = [500, 2e3];
function Ci(e, { onFailure: t, retryDelays: n = rd } = {}) {
  const r = new Tn.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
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
let Ms = !1;
function $i() {
  if (Ms)
    return;
  const e = Zt().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Tn.GlobalWorkerOptions.workerSrc = e, Ms = !0);
}
const od = 48 * 1024 * 1024;
function sd(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const ad = 2, Je = /* @__PURE__ */ new Map();
function Ur(e, t) {
  Je.delete(e), Je.set(e, t);
}
function Rs(e) {
  if (Je.size < ad) return;
  const t = Je.keys().next().value;
  t && Je.delete(t);
}
async function id(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function _o(e, t = Zt().fetchProtected, n = {}) {
  var u, d, f, p, v, g, m, y, b;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Je.has(r)) {
    const w = Je.get(r);
    return Ur(r, w), w;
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
    const w = new Error(`读取 PDF 失败 (${a.status})`);
    w.status = a.status;
    const k = await id(a);
    throw k && (w.reason = k), w;
  }
  const i = ld(r, a, t);
  if (i) {
    o.abort();
    const w = { ranged: i };
    return Rs(), Je.set(r, w), w;
  }
  (m = (g = n.signal) == null ? void 0 : g.addEventListener) == null || m.call(g, "abort", s, { once: !0 });
  let l;
  try {
    l = await a.arrayBuffer();
  } finally {
    (b = (y = n.signal) == null ? void 0 : y.removeEventListener) == null || b.call(y, "abort", s);
  }
  const c = { data: new Uint8Array(l) };
  return Je.has(r) ? Ur(r, c) : (Rs(), Je.set(r, c)), c;
}
function ld(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), s = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), a = `${r.get("content-encoding") || ""}`.trim();
  return !s || a || !Number.isFinite(o) || o < od ? null : {
    url: e,
    length: o,
    async fetchRange(i, l) {
      const c = await n(e, { headers: { Range: `bytes=${i}-${l - 1}` } });
      if (c.status !== 206) throw new Error(`读取 PDF 片段失败 (${c.status})`);
      return new Uint8Array(await c.arrayBuffer());
    }
  };
}
const cd = { file: null, loading: !1, error: "" }, ud = { file: null, loading: !0, error: "" };
function dd(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = _(null);
  if (D(() => {
    if (t || !n) return;
    const a = Je.get(n);
    if (a) {
      Ur(n, a);
      return;
    }
    const i = new AbortController();
    return _o(n, void 0, { signal: i.signal }).then((l) => {
      i.signal.aborted || o({ url: n, file: l, loading: !1, error: "" });
    }).catch((l) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (l == null ? void 0 : l.message) || String(l) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return cd;
  if ((r == null ? void 0 : r.url) === n) return r;
  const s = Je.get(n);
  return s ? { file: s, loading: !1, error: "" } : ud;
}
async function Di(e, t) {
  $i();
  const n = await _o(No(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = Zt(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: Li,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await Tn.getDocument({ ...o, data: n.data }).promise;
  let s = () => {
  };
  const a = new Promise((l, c) => s = c);
  a.catch(() => {
  });
  const i = Tn.getDocument({ ...o, range: Ci(n.ranged, { onFailure: (l) => s(l) }) });
  try {
    return await Promise.race([i.promise, a]);
  } catch (l) {
    throw i.destroy().catch(() => {
    }), l;
  }
}
function fd() {
  const e = () => {
    var r;
    return au(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = _(e);
  return D(() => {
    var i, l, c, u;
    const r = () => n(e()), o = (l = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : l.bind(globalThis.history), s = (u = (c = globalThis.history) == null ? void 0 : c.replaceState) == null ? void 0 : u.bind(globalThis.history);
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
function hd() {
  const e = fd(), t = K(() => Zu(Ni), [e]), n = K(() => Gu(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function md(e) {
  const {
    routeDocumentId: t,
    jobId: n,
    sessionIdentity: r,
    sessionIdentityRef: o,
    documentIdRef: s,
    sessionJobIdRef: a,
    switchToSourceMode: i
  } = e, [l, c] = _({
    documentId: "",
    jobId: ""
  }), [u, d] = _({
    documentId: "",
    jobId: ""
  }), f = l.documentId === t ? l.jobId : "", p = u.documentId === t ? u.jobId : "", v = n || f, [g, m] = _({
    jobId: "",
    documentId: ""
  }), y = g.jobId === v ? g.documentId : "", b = t || y, w = !!t && !v, [k, S] = _(null), P = (k == null ? void 0 : k.sessionIdentity) === r && k.documentId === b ? k : null, T = w || !!P, R = L((C) => {
    const x = `${C.documentId || ""}`.trim();
    if (!x || s.current && s.current !== x) return;
    if (!s.current && a.current)
      m({
        jobId: a.current,
        documentId: x
      });
    else if (!s.current)
      return;
    const E = `${C.revision || ""}`.trim() || `${Date.now()}`;
    S({
      documentId: x,
      revision: E,
      sessionIdentity: o.current
    }), i();
  }, []);
  D(() => {
    S((C) => C && C.sessionIdentity !== r ? null : C);
  }, [r]);
  const M = L((C) => {
    switch (C.type) {
      case "resolved-document-job":
        c({ documentId: C.documentId, jobId: C.jobId });
        break;
      case "cleared-resolved-document-job":
        c({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: C.documentId, jobId: C.jobId });
        break;
      case "resolved-job-document":
        m((x) => x.jobId === C.jobId && x.documentId === C.documentId ? x : { jobId: C.jobId, documentId: C.documentId });
        break;
      case "committed-source":
        S({
          documentId: C.documentId,
          revision: C.revision,
          sessionIdentity: C.sessionIdentity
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
    sessionJobId: v,
    resolvedJobDocument: g,
    setResolvedJobDocument: m,
    jobDocumentId: y,
    documentId: b,
    sourceOnly: w,
    committedDocumentSource: k,
    setCommittedDocumentSource: S,
    activeCommittedDocumentSource: P,
    sourceViewOnly: T,
    refreshCommittedDocument: R,
    applyIdentityEvent: M
  };
}
function Is(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function pd(e) {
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
function As(e, t) {
  return No(zr(e, t));
}
function Oi(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function gd(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const s = `${o || ""}`.trim();
    if (s && !Oi(s, t))
      return s.replace(/\.pdf$/i, "");
  }
  return "";
}
function jr({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: Yu.progress,
        stage: n,
        percent: e,
        text: t
      },
      Ni.messageTargetOrigin()
    );
  } catch {
  }
}
function tr(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), jr({ percent: t, text: n, stage: r });
}
function yd(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: s,
    closingRef: a
  } = e, [i, l] = _(null), [c, u] = _(null), [d, f] = _(""), [p, v] = _(0), g = d === n ? i : null, m = d === n ? c : null, y = Is(g), b = En(y), w = L(() => {
    v((M) => M + 1);
  }, []), k = L((M) => {
    l(M.jobPayload), u(M.manifestPayload), f(M.sessionIdentity);
  }, []), S = L((M) => {
    l(null), u(null), f(M);
  }, []), P = I(""), T = I(""), R = L(async () => {
    const M = o.current;
    if (!M || P.current === M) return;
    const C = Ze().loadJobPayload;
    if (typeof C != "function") return;
    const x = s.current.value;
    P.current = M;
    try {
      const E = await C(M);
      if (a.current || s.current.value !== x || o.current !== M || !E || typeof E != "object")
        return;
      const A = Is(E);
      l(E), f(r.current), !En(A) && T.current === M && (T.current = ""), A === "succeeded" && T.current !== M && (T.current = M, v((O) => O + 1));
    } catch {
    } finally {
      P.current === M && (P.current = "");
    }
  }, []);
  return D(() => {
    T.current = "";
  }, [n]), D(() => {
    if (!t || b || !g) return;
    const M = window.setInterval(() => {
      document.visibilityState !== "hidden" && R();
    }, 1e3);
    return () => window.clearInterval(M);
  }, [b, R, g, t]), {
    jobPayload: i,
    setJobPayload: l,
    manifestPayload: c,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: g,
    scopedManifestPayload: m,
    jobStatus: y,
    jobTerminal: b,
    jobRefreshRevision: p,
    refreshJobArtifacts: w,
    refreshJobStatus: R,
    publishPayload: k,
    clearPayload: S
  };
}
function Wr(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function bd(e, t) {
  e(t), Wr(t);
}
function wd(e) {
  const [t, n] = _(e ? "source" : "compare"), r = L((s) => {
    e && s !== "source" || (n(s), Wr(s));
  }, [e]), o = L((s) => {
    bd(n, s);
  }, []);
  return D(() => (e && document.documentElement.classList.add("reader-source-only"), Wr(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Ns(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function vd(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Ns(n.active_job_id),
    activeVersionId: Ns(n.active_version_id)
  };
}
function kd(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function Sd(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: s
  } = e;
  return t && r && n === o && !s ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function Td(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const Ed = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function xd(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = Ed.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function Pd(e) {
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
async function Kr(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: s, setBoot: a } = e;
  if (!t || s.isInactive())
    return null;
  tr(a, r, n, "download");
  const i = await _o(t, Zt().fetchProtected, {
    signal: s.signal
  });
  return s.isInactive() ? null : (tr(a, o, n, "download"), i);
}
async function Md(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  tr(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let s = null, a = null;
  t && o.push(
    Kr({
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
    Kr({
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
function Rd(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function Id({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = fu,
  location: o = globalThis.location
}) {
  let s;
  try {
    const a = await r(e, t);
    s = `${(a == null ? void 0 : a.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return s === n || !o ? !1 : (o.replace(Rd(o.href, t, s)), !0);
}
function Ad(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Ce = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Lo = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Ce(t[0]), Ce(t[1]), Ce(t[2])];
};
function sn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (s) => Math.round(Math.min(255, Math.max(0, s * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function Fi(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Ce(t.index));
  if (n < 0 || !(Ce(t.width) > 0) || !(Ce(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const l = i, c = Array.isArray(l.rect) ? l.rect.map(Ce) : [];
    return c.length === 4 && c[2] > c[0] && c[3] > c[1] ? [{ block: `${l.block || ""}`, rect: c, fill: Lo(l.fill) }] : [];
  }), o = _s(t.blocks), s = br(t.erase), a = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const l = i, c = `${l.id || ""}`;
    return c ? [{ id: c, cover: br([l.cover])[0] ?? null, rules: br(l.rules), blocks: _s(l.blocks) }] : [];
  });
  return { index: n, width: Ce(t.width), height: Ce(t.height), covers: r, blocks: o, erase: s, tables: a };
}
function br(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Ce) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Lo(n.fill) }] : [];
  });
}
function _s(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = Ce(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((s) => {
      const a = s, i = (Array.isArray(a.items) ? a.items : []).flatMap((l) => {
        const c = l;
        return typeof c.tex == "string" ? [{
          x: Ce(c.x),
          tex: c.tex,
          display: !!c.display,
          w: Ce(c.w),
          h: Ce(c.h),
          d: Ce(c.d),
          ...typeof c.svg == "string" && c.svg ? { svg: c.svg } : {}
        }] : typeof c.t == "string" && c.t ? [{
          x: Ce(c.x),
          t: c.t,
          ...c.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof c.font == "string" && c.font ? { font: c.font } : {}
        }] : [];
      });
      return { text: `${a.text || ""}`, x: Ce(a.x), baseline: Ce(a.baseline), width: Ce(a.width), justified: !!a.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Lo(n.color), lines: o }];
  });
}
function Nd(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const s = Fi(o);
    s && r.set(s.index + 1, s);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function _d(e, t = fetch) {
  var a;
  const n = new URL(e, (a = globalThis.location) == null ? void 0 : a.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Ce(i.weight) || 400, url: new URL(i.url, n).href }] : []), s = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return Nd(s, o);
}
const Ld = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), Cd = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function $d(e) {
  const t = `${e || ""}`.trim();
  return Ld.has(t) ? t : "not_kept";
}
const Ls = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, Dd = (e) => `RPR ${e}`;
async function qr(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const s = Ls(await o.json()) ?? {}, a = s.generate && typeof s.generate == "object" ? s.generate : null, i = a && a.url ? { method: `${a.method || "POST"}`, url: `${a.url}`, body: a.body ?? null } : null;
  if (!s.available) return { available: !1, reason: $d(s.reason), generate: i, source: null };
  const l = /* @__PURE__ */ new Map();
  for (const y of Array.isArray(s.pages) ? s.pages : []) {
    const b = y, w = Math.floor(Ce(b.index));
    w >= 0 && l.set(w + 1, `${b.url || `${r}/pages/${w}`}`);
  }
  const c = (Array.isArray(s.fonts) ? s.fonts : []).flatMap((y) => {
    const b = y;
    return b.family && b.url ? [{ key: `${b.key || ""}` || void 0, family: Dd(`${b.family}`), weight: Ce(b.weight) || 400, url: `${b.url}` }] : [];
  }), u = new Set((Array.isArray(s.features) ? s.features : []).map((y) => `${y}`)), d = !u.has("erase") && s.background && typeof s.background == "object" ? s.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((y) => Math.floor(Ce(y))) : [], p = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(y) {
      const b = f.indexOf(y - 1);
      return b >= 0 ? b + 1 : null;
    }
  } : null, v = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map(), m = {
    schema: `${s.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(l.keys()),
    fonts: c,
    background: p,
    loadPage(y) {
      const b = l.get(y);
      if (!b) return Promise.resolve(null);
      let w = v.get(y);
      return w || (w = n(b).then(async (k) => k.ok ? Fi(Ls(await k.json())) : null).catch(() => null), v.set(y, w)), w;
    },
    loadMath(y) {
      let b = g.get(y);
      return b || (b = n(`${r}/${y.replace(/^\/+/, "")}`).then(async (w) => w.ok ? w.text() : null).catch(() => null), g.set(y, b)), b;
    },
    async loadFont(y) {
      const b = await n(y.url);
      if (!b.ok) throw new Error(`字体 HTTP ${b.status}`);
      return b.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: m };
}
function Od(e, t = fetch) {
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
function zi(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const Cs = /* @__PURE__ */ new Set();
async function Fd(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (Cs.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), Cs.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Bi(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (s) => ({ font: s, ok: await Fd(s, t) })));
  return !!n && r.every(({ font: s, ok: a }) => a || s.family !== n);
}
function zd() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const Bd = 5e3, Hd = 360;
function Hi() {
  try {
    const e = xs.fetchProtected;
    return {
      apiPrefix: xs.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? No(t) : t, n))
    };
  } catch {
    return null;
  }
}
function Ud(e, t) {
  const [n, r] = _({ status: "idle" }), [o, s] = _(0), a = I(zd()).current, i = I(Hi()).current;
  D(() => {
    if (!a && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (a) {
        const v = await _d(a);
        d = v ? Od(v) : null;
      } else {
        const v = await qr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!v.source) {
          if (u) {
            const g = Cd.has(v.reason || "");
            r((m) => m.status === "generating" || g ? { status: "generating" } : { status: "unavailable", reason: v.reason || "not_kept", generate: v.generate });
          }
          return;
        }
        d = v.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, p = await Bi(f.fonts, (v) => f.loadFont(v));
      if (u) {
        if (!p) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: zi(f.fonts) });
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
      if (u += 1, u > Hd) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      qr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), s((p) => p + 1));
      }).catch(() => {
      });
    }, Bd);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: c };
}
const jd = 3e3, Wd = ["erase", "tables"];
function Kd(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function qd(e) {
  return !!(e && e.fonts.length && Wd.every((t) => e.features.has(t)));
}
async function Vd(e, { signal: t, waitMs: n = jd } = {}) {
  const r = Hi();
  if (!e || !r || Kd()) return null;
  const o = (async () => {
    const l = (await qr(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !qd(l) || t != null && t.aborted ? null : await Bi(l.fonts, (u) => l.loadFont(u)) ? { source: l, fontFamily: zi(l.fonts) } : null;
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
function Xd(e) {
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
    jobRefreshRevision: v,
    sessionEpochRef: g,
    closingRef: m,
    activeLoadAbortRef: y
  } = e, [b, w] = _(""), [k, S] = _(""), [P, T] = _(null), [R, M] = _(null), [C, x] = _(null), [E, A] = _(!1), [O, F] = _(""), [U, ne] = _([]), [Z, ee] = _(!1), [re, pe] = _(() => ({
    source: null,
    translated: null
  })), [Y, ve] = _(
    Ln
  ), [se, te] = _({
    loading: !0,
    percent: 4,
    text: ft.boot,
    stage: "progress",
    failed: !1
  });
  return D(() => {
    const J = new AbortController(), Ee = g.current.value, me = Pd({
      sessionEpochRef: g,
      closingRef: m,
      abort: J,
      sessionEpoch: Ee
    });
    y.current = J;
    const ge = Ze();
    if (m.current)
      return J.abort(), () => {
        y.current === J && (y.current = null);
      };
    let ce = !1;
    function H(oe, be) {
      me.markFailed(), ee(!0), te({
        loading: !1,
        percent: 100,
        text: oe,
        stage: "failed",
        failed: !0
      }), jr({ percent: 100, text: be, stage: "failed" });
    }
    function B() {
      A(!0), ce || ee(!0), te({
        loading: !1,
        percent: 100,
        text: ft.ready,
        stage: "ready",
        failed: !1
      }), jr({ percent: 100, text: ft.ready, stage: "ready" });
    }
    function N() {
      return c != null && c.documentId ? As(
        c.documentId,
        c.revision
      ) : Vu() ? Xu : ge.resolveResourceUrl(zr(r));
    }
    async function q() {
      var Q;
      let oe = { activeJobId: "", activeVersionId: "" };
      try {
        const he = await ((Q = ge.fetchDocument) == null ? void 0 : Q.call(ge, r));
        he && (oe = vd(he));
      } catch {
      }
      const be = kd({
        link: oe,
        rejectedDocumentJobId: s,
        hasCommittedSource: !!c
      });
      if (be.kind === "follow-active-job") {
        if (me.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: be.jobId
        }), be.activeVersionId ? (c || u({
          type: "committed-source",
          documentId: r,
          revision: be.activeVersionId,
          sessionIdentity: l
        }), p("source")) : p("compare");
        return;
      }
      if (be.kind === "open-committed-source") {
        if (me.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: be.revision,
          sessionIdentity: l
        }), p("source");
        return;
      }
      const fe = N();
      if (me.isInactive()) return;
      w(fe), S(""), F(""), f(l);
      const j = await Kr({
        url: fe,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: me,
        setBoot: te
      });
      if (!me.isInactive()) {
        if (!j) {
          H("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        T(j), B();
      }
    }
    async function ie() {
      var Xe;
      const oe = !c, be = !!(oe && ge.loadSessionSnapshot && ge.loadReaderOptionalArtifacts), fe = be ? ge.loadReaderOptionalArtifacts(t) : null, j = await ((Xe = ge.loadSessionSnapshot) == null ? void 0 : Xe.call(ge, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: c,
        includeOptionalArtifacts: oe && !be
      })), Q = j ? {
        jobPayload: j.sourcePayload,
        manifestPayload: j.manifestPayload,
        readerMetadata: j.readerMetadata,
        regionsPayload: j.regions,
        readerErrors: j.readerErrors
      } : await ge.loadReaderPayload(t, {
        includeOptionalArtifacts: oe
      });
      if (me.isInactive()) return;
      let he = null;
      if (n && !r)
        if (j && j.linkedDocument !== void 0)
          he = j.linkedDocument;
        else {
          try {
            he = await ge.fetchDocumentByJobId(Ps, t);
          } catch {
          }
          if (me.isInactive()) return;
        }
      const Te = pd(Q.jobPayload) || `${(he == null ? void 0 : he.document_id) || ""}`.trim();
      Te && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Te
      });
      const le = Sd({
        payloadDocumentId: Te,
        linkedActiveJobId: `${(he == null ? void 0 : he.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(he == null ? void 0 : he.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!c
      });
      if (le.kind === "restore-committed-source") {
        if (me.isInactive()) return;
        u({
          type: "committed-source",
          documentId: le.documentId,
          revision: le.revision,
          sessionIdentity: l
        }), p("source");
        return;
      }
      const we = ge.resolveReaderSourcePdf(Q.manifestPayload), Ae = ge.resolveReaderTranslatedPdfUrl(Q.jobPayload, Q.manifestPayload), xe = typeof we == "string" ? we : ge.resolveReaderArtifactUrl(we), Be = r || Te, Pe = c != null && c.documentId ? As(
        c.documentId,
        c.revision
      ) : xe || (Be ? ge.resolveResourceUrl(zr(Be)) : ""), Ve = c ? "" : Ae || "";
      w(Pe || ""), S(Ve), F(gd(Q.jobPayload, t)), d({
        jobPayload: Q.jobPayload || null,
        manifestPayload: Q.manifestPayload || null,
        sessionIdentity: l
      });
      let ot = null;
      const Qe = () => (ot = Ve ? Vd(t, { signal: me.signal }) : Promise.resolve(null), Md({
        sourceFinal: Pe || "",
        translatedFinal: ot.then((ye) => ye ? "" : Ve),
        fence: me,
        setBoot: te
      })), dt = !!(Pe || Ve), Fe = fe && dt ? Qe() : null;
      Fe == null || Fe.catch(() => {
      });
      const We = (ye) => {
        me.isInactive() || (ne(c ? [] : bi(ye.regionsPayload)), pe(c ? { source: null, translated: null } : lu(ye.readerMetadata)), ve(c ? Ln : ye.readerErrors ?? Ln), ee(!0));
      };
      if (fe ? (ce = !0, fe.then(We)) : We(Q), !dt) {
        H(ft.failed, ft.failed);
        return;
      }
      const Ke = await (Fe ?? Qe());
      if (Ke.status !== "inactive") {
        if (Ke.status === "incomplete") {
          H("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        T(Ke.sourceBytes), M(Ke.translatedBytes), x(await ot ?? null), B();
      }
    }
    async function ue() {
      A(!1), T(null), M(null), x(null), ne([]), ee(!1), pe({ source: null, translated: null }), ve(Ln), tr(te, 8, ft.metadata, "metadata");
      try {
        if (a) {
          await q();
          return;
        }
        if (!t) {
          H(ft.failed, ft.failed);
          return;
        }
        await ie();
      } catch (oe) {
        if (me.isClosedOrStale() || (oe == null ? void 0 : oe.name) === "AbortError") return;
        me.markFailed();
        const be = Number(oe == null ? void 0 : oe.status), fe = `${(oe == null ? void 0 : oe.reason) || ""}`, j = xd({ status: be, reason: fe, sessionJobId: t });
        if (j && (await Id({
          apiPrefix: Ps,
          documentId: j,
          expiredJobId: t
        }) || me.isClosedOrStale()))
          return;
        if (Td({
          status: be,
          reason: fe,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), p("source");
          return;
        }
        const Q = oe instanceof Error ? oe.message : ft.failed;
        H(Q, Q);
      }
    }
    return ue(), () => {
      J.abort(), y.current === J && (y.current = null);
    };
  }, [t, r, o, s, a, i, c, v, n, l, u, d, f, p]), {
    sourceUrl: b,
    translatedUrl: k,
    sourceFile: P,
    translatedFile: R,
    translatedLayout: C,
    assetsReady: E,
    title: O,
    regions: U,
    regionsSettled: Z,
    readerMetadata: re,
    readerErrors: Y,
    boot: se
  };
}
function Yd() {
  const e = I(!1), t = I(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: s } = hd(), a = I({ identity: "", value: 0 });
  a.current.identity !== s && (a.current = {
    identity: s,
    value: a.current.value + 1
  }, e.current = !1);
  const i = I(s), l = I(""), c = I(""), u = I(() => {
  }), d = L(() => u.current(), []), f = md({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: s,
    sessionIdentityRef: i,
    documentIdRef: l,
    sessionJobIdRef: c,
    switchToSourceMode: d
  }), {
    sessionJobId: p,
    documentId: v,
    sourceOnly: g,
    sourceViewOnly: m
  } = f, { mode: y, setMode: b, switchSessionMode: w } = wd(m);
  u.current = () => {
    w("source");
  }, i.current = s, l.current = v, c.current = p;
  const k = yd({
    sessionJobId: p,
    sessionIdentity: s,
    sessionIdentityRef: i,
    sessionJobIdRef: c,
    sessionEpochRef: a,
    closingRef: e
  }), {
    scopedJobPayload: S,
    scopedManifestPayload: P,
    jobStatus: T,
    jobTerminal: R,
    jobRefreshRevision: M,
    refreshJobArtifacts: C,
    refreshJobStatus: x
  } = k, E = Xd({
    sessionJobId: p,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: g,
    locationKey: n,
    sessionIdentity: s,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: k.publishPayload,
    clearPayload: k.clearPayload,
    switchSessionMode: w,
    jobRefreshRevision: M,
    sessionEpochRef: a,
    closingRef: e,
    activeLoadAbortRef: t
  }), A = L(() => {
    var F;
    e.current = !0, (F = t.current) == null || F.abort();
  }, []), O = K(
    () => ({
      fetchProtected: Ze().fetchProtected,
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
    jobTerminal: R,
    documentId: v,
    sessionIdentity: s,
    sourceOnly: g,
    mode: y,
    setMode: b,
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
    download: O,
    refreshJobArtifacts: C,
    refreshJobStatus: x,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: A
  };
}
const Jd = 160, Gd = 8, Zd = 0;
function Qd() {
  const e = I(null), [t, n] = _(null), [r, o] = _(Zd), s = L((a) => {
    e.current = a, n(a);
  }, []);
  return D(() => {
    const a = t;
    if (!a || typeof ResizeObserver > "u")
      return;
    const i = (c) => {
      !Number.isFinite(c) || c < Jd || o((u) => Math.abs(u - c) < Gd ? u : c);
    }, l = new ResizeObserver((c) => {
      var u, d;
      i(((d = (u = c[0]) == null ? void 0 : u.contentRect) == null ? void 0 : d.width) ?? a.clientWidth);
    });
    return l.observe(a), i(a.clientWidth), () => l.disconnect();
  }, [t]), {
    shellRef: e,
    shellEl: t,
    shellWidth: r,
    bindShell: s
  };
}
function ef(e) {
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
const wr = { source: 0, translated: 0 };
function tf(e, t) {
  const {
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    sourceUrl: s,
    translatedUrl: a,
    sourceFile: i,
    translatedFile: l
  } = e, c = `${(t == null ? void 0 : t.identityKey) || ""}\0${s}\0${a}`, u = I(c);
  u.current = c;
  const [d, f] = _(() => ({
    identity: c,
    pages: wr
  })), [p, v] = _(() => ({ identity: c, tick: 0 })), g = d.identity === c ? d.pages : wr, m = p.identity === c ? p.tick : 0, y = ef({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!s,
    hasTranslated: !!l || !!e.translatedHtml
  }), { primaryPane: b } = y, w = L((x, E) => {
    u.current === c && f((A) => {
      const O = A.identity === c ? A.pages : wr;
      return O[E] === x && A.identity === c ? A : {
        identity: c,
        pages: { ...O, [E]: x }
      };
    });
  }, [c]), k = I(null), S = L(() => {
    k.current && clearTimeout(k.current);
    const x = c;
    k.current = setTimeout(() => {
      k.current = null, u.current === x && v((E) => ({
        identity: x,
        tick: E.identity === x ? E.tick + 1 : 1
      }));
    }, 60);
  }, [c]);
  D(() => (k.current && (clearTimeout(k.current), k.current = null), f((x) => x.identity === c && x.pages.source === 0 && x.pages.translated === 0 ? x : { identity: c, pages: { source: 0, translated: 0 } }), v((x) => x.identity === c && x.tick === 0 ? x : { identity: c, tick: 0 }), () => {
    k.current && (clearTimeout(k.current), k.current = null);
  }), [c]);
  const P = K(
    () => Math.max(g.source, g.translated),
    [g]
  ), T = b === "translated" ? g.translated : g.source || g.translated, R = t == null ? void 0 : t.userZoom, M = t == null ? void 0 : t.shellWidth, C = `${c}-${m}-${R}-${n}-${g.source}-${g.translated}-${M}`;
  return {
    ...y,
    numPagesByPane: g,
    hudNumPages: P,
    primaryNumPages: T,
    metricsTick: m,
    onNumPages: w,
    onMetrics: S,
    rowSyncRevision: C
  };
}
const Le = "data-reader-page", _e = "data-reader-pane", cr = "data-natural-height", Ui = "reader-react-root", ji = "reader-react-grid", Wi = "reader-react-scroll-shell", rn = "reader-react-pdf-pane", Ki = "reader-react-pdf-page", nr = "reader-react-pdf-page-placeholder", Co = "reader-react-pdf-page-slot";
function rr(e, t) {
  const n = e != null ? `[${Le}="${e}"]` : `[${Le}]`;
  return t ? `${n}[${_e}="${t}"]` : n;
}
function $o() {
  return `.${Co}[${Le}]`;
}
function or(e) {
  return Number(e.getAttribute(Le));
}
const qi = 0.25, sr = 1, nf = 0.05, Nn = 0.5, rf = 16, of = 8, Vi = rf + of, sf = 720;
function qt() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Xi(e) {
  return Number.isFinite(e) && e < sf;
}
function Wt(e, t = Number.POSITIVE_INFINITY) {
  return Xi(t) && (e === "source" || e === "translated") ? sr : Nn;
}
function gt(e) {
  return Number.isFinite(e) ? Math.min(sr, Math.max(qi, e)) : Nn;
}
function xn(e, t) {
  const n = gt(Number(e) + t * nf);
  return Math.round(n * 100) / 100;
}
function af(e) {
  return Math.round(gt(e) * 100);
}
function Yi(e) {
  const n = (Number(e) || 0) - Vi;
  return Math.max(160, Math.floor(n));
}
function lf(e, t = Nn) {
  const n = gt(t);
  return Yi((Number(e) || 0) * n);
}
function cf(e, t) {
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
const uf = 8;
function df(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < uf ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Ji = 200, Do = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], $s = "wove";
function ff(e) {
  var t;
  return (t = Do.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const hf = 960;
function mf(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function pf(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < hf ? "off" : e;
}
function hn(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function gf(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Ds(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), s = gf(hn(e, n) + t, n);
  return Math.min(o, Math.max(1, s));
}
const yf = [
  "markdown",
  "annotations"
], bf = yf;
function Gi(e) {
  return bf.includes(e);
}
const wf = "retainpdf:reader:view:v1:", Os = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), vf = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function Zi() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Vr(e) {
  return `${e || ""}`.trim();
}
function kf({
  documentId: e,
  jobId: t
}) {
  const n = Vr(e);
  if (n) return `document:${n}`;
  const r = Vr(t);
  return r ? `job:${r}` : "";
}
function Qi(e) {
  const t = Vr(e);
  return t ? `${wf}${t}` : "";
}
function Sf(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function Tf(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!Os.has(t) || !Os.has(n) || t === n))
    return { left: t, right: n };
}
function Ef(e) {
  return e === null ? null : Gi(e) ? e : void 0;
}
function xf(e) {
  return vf.has(e) ? e : void 0;
}
function el(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = Sf(t.anchor), r = Number(t.zoom), o = xf(t.mode), s = mf(t.spread), a = ff(t.bookPaper), i = Tf(t.splitLayout), l = Ef(t.assistantPanel);
  return {
    schema: "retainpdf_reader_view_v1",
    ...n ? { anchor: n } : {},
    ...Number.isFinite(r) ? { zoom: Math.max(0.25, Math.min(1, r)) } : {},
    ...o !== void 0 ? { mode: o } : {},
    ...s !== void 0 ? { spread: s } : {},
    ...t.book === !0 ? { book: !0 } : {},
    ...a ? { bookPaper: a } : {},
    ...i !== void 0 ? { splitLayout: i } : {},
    ...l !== void 0 ? { assistantPanel: l } : {},
    updatedAt: Number.isFinite(Number(t.updatedAt)) ? Number(t.updatedAt) : 0
  };
}
function je(e, t = Zi()) {
  const n = Qi(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? el(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function At(e, t, n = Zi()) {
  const r = Qi(e);
  if (!r || !n) return null;
  const o = je(e, n), s = el({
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
function Pf(e, t, n = "") {
  var f;
  const [r, o] = _(() => {
    var p;
    return ((p = je(n)) == null ? void 0 : p.zoom) ?? Wt(e, qt());
  }), s = I(r), a = I(n);
  s.current = r;
  const i = I(1), l = I(((f = je(n)) == null ? void 0 : f.zoom) !== void 0);
  D(() => {
    var g;
    if (a.current === n) return;
    a.current = n;
    const p = (g = je(n)) == null ? void 0 : g.zoom;
    l.current = p !== void 0;
    const v = p ?? Wt(e, qt());
    i.current = 1, s.current = v, o(v);
  }, [e, n]), D(() => {
    if (l.current) return;
    const p = Wt(e, qt()), v = s.current;
    Math.abs(p - v) < 5e-4 || (i.current = 1, s.current = p, o(p));
  }, [e]);
  const c = L((p, v) => {
    const g = gt(p), m = s.current;
    Math.abs(g - m) < 5e-4 || (i.current = (v == null ? void 0 : v.keepScroll) === !1 ? 1 : g / (m || 1), s.current = g, l.current = !0, At(a.current, { zoom: g }), o(g));
  }, []), u = L((p) => {
    c(xn(s.current, p));
  }, [c]), d = L((p) => {
    c(Wt(p));
  }, [c]);
  return Oe(() => {
    const p = i.current;
    Math.abs(p - 1) < 1e-3 || (i.current = 1, cf(t == null ? void 0 : t.current, p));
  }, [r, t]), { userZoom: r, onZoomChange: c, stepZoom: u, resetZoom: d };
}
function Mf(e, t) {
  const [n, r] = _(() => {
    var u;
    return ((u = je(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = I(n === "off" ? "cover" : n), s = I(e), a = I(n);
  a.current = n;
  const i = I(t);
  i.current = t, D(() => {
    var d;
    if (s.current === e) return;
    s.current = e;
    const u = ((d = je(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const l = L((u) => {
    var d;
    u !== a.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), a.current = u, At(s.current, { spread: u }), r(u));
  }, []), c = L(() => {
    l(a.current === "off" ? o.current : "off");
  }, [l]);
  return { spread: n, setSpread: l, toggleSpread: c };
}
const Rf = 160, If = 3e-3, Fs = 50, Af = 16, Nf = 800;
function _f(e, t = 0) {
  const n = t === 1 ? Af : t === 2 ? Nf : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Fs, Math.min(Fs, r));
  return Math.exp(-o * If);
}
function Lf(e, t, n = 0) {
  return gt(e * _f(t, n));
}
function Cf(e) {
  return Math.round(gt(e) * 100) / 100;
}
function $f(e, t, n) {
  const r = gt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return gt(t) / r;
  const s = (o + Vi) / r;
  return Yi(s * gt(t)) / o;
}
function Df(e) {
  return Array.from(e.querySelectorAll($o()));
}
function Of(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function Ff(e, t, n) {
  let r = null;
  for (const a of Df(e)) {
    const i = a.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const l = Of(i, t, n);
    if ((!r || l < r.distance) && (r = { el: a, rect: i, distance: l }), l === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: s } = r;
  return {
    page: o.getAttribute(Le) || "",
    pane: o.getAttribute(_e) || "",
    fracX: (t - s.left) / s.width,
    fracY: (n - s.top) / s.height,
    clientX: t,
    clientY: n,
    pageWidth: s.width
  };
}
function zf(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function tl(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${$o()}[${Le}="${t.page}"][${_e}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, s = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(s) >= 0.5 && (zf(n, e).scrollLeft += s);
}
function Bf(e, t, n, r) {
  const o = e.querySelector(`.${ji}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const s = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - s.left}px ${r - s.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function an(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const Hf = 600, Uf = 1e3;
function jf(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const s = new r.ResizeObserver(() => {
    o || tl(e, t);
  });
  s.observe(n);
  const a = (u) => {
    u.type === "wheel" && u.ctrlKey || c();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, a, { capture: !0, passive: !0 });
  const l = r.setTimeout(() => c(), Uf);
  function c() {
    if (!o) {
      o = !0, s.disconnect(), r == null || r.clearTimeout(l);
      for (const u of i) r == null || r.removeEventListener(u, a, { capture: !0 });
    }
  }
  return c;
}
function Wf(e, t, n) {
  const r = I(t);
  r.current = t;
  const o = I(n);
  o.current = n;
  const s = I(null), a = I(null), i = I(null);
  D(() => {
    if (!e) return;
    const l = () => {
      const u = s.current;
      if (s.current = null, !u) return;
      const d = Cf(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        an(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        a.current === f && (a.current = null, an(f.grid));
      }, Hf), a.current = f, o.current(d, { keepScroll: !1 });
    }, c = (u) => {
      var p, v;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = s.current;
      if (!d) {
        (p = i.current) == null || p.call(i), i.current = null;
        const g = a.current;
        g && (g.fallback && clearTimeout(g.fallback), a.current = null, an(g.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: Ff(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, s.current = d;
      }
      d.target = Lf(d.target, u.deltaY, u.deltaMode);
      const f = $f(d.start, d.target, ((v = d.anchor) == null ? void 0 : v.pageWidth) ?? 0);
      d.grid = Bf(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(l, Rf);
    };
    return e.addEventListener("wheel", c, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", c);
      const u = s.current;
      s.current = null, u != null && u.timer && clearTimeout(u.timer), an((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Oe(() => {
    var c;
    const l = a.current;
    l && (a.current = null, l.fallback && clearTimeout(l.fallback), an(l.grid), !(!e || !l.anchor) && (tl(e, l.anchor), (c = i.current) == null || c.call(i), i.current = jf(e, l.anchor)));
  }, [t, e]);
}
function Kf(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = I(t), s = I(n), a = I(r);
  return o.current = t, s.current = n, a.current = r, { setModeKeepingPage: L((l) => {
    l !== o.current && (a.current(), s.current(l));
  }, []) };
}
const Oo = 56;
function nl(e, t = Oo) {
  return e.getBoundingClientRect().top + t;
}
function rl(e, t) {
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
  const o = or(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const s = n.getBoundingClientRect(), a = s.height > 0 ? s.height : 1, i = Math.min(1, Math.max(0, (t - s.top) / a));
  return { el: n, page: o, fraction: i };
}
function Vt(e, t, n = Oo) {
  if (!e)
    return null;
  const r = rr(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const a = nl(e, n), i = rl(o, a);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Nt(e, t, n = "auto", r, o = Oo) {
  if (!e || !t)
    return !1;
  const s = Math.max(1, Math.floor(Number(t.page) || 1)), a = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(rr(s, r))), i || (i = e.querySelector(rr(s))), !i)
    return !1;
  const l = e.getBoundingClientRect(), c = i.getBoundingClientRect();
  if (l.height <= 0 || c.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = c.height > 0 ? c.height : i.offsetHeight, d = e.scrollTop + (c.top - l.top), f = Math.max(0, d + a * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function qf(e, t, n = "smooth", r) {
  return Nt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function Xr(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let s = !1, a = !1;
  const i = [], l = () => {
    var u;
    if (s) return;
    Nt(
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
function Vf(e, t, n) {
  return Xr(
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
function et(e) {
  return {
    page: Math.max(1, Math.floor(Number(e.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(e.fraction) || 0))
  };
}
function Xf(e, t, n = !0, r = "", o) {
  const [s, a] = _(1);
  return D(() => {
    if (!n || t <= 0) {
      a(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let l = !1, c = null, u = 0;
    const d = rr(void 0, o), f = () => {
      if (l) return;
      const g = Array.from(i.querySelectorAll(d));
      if (!g.length)
        return;
      const m = nl(i), y = rl(g, m);
      y && a(y.page);
    }, p = () => {
      l || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, v = () => {
      if (l) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        c = setTimeout(v, 120);
        return;
      }
      f(), i.addEventListener("scroll", p, { passive: !0 });
    };
    return v(), () => {
      l = !0, c && clearTimeout(c), u && cancelAnimationFrame(u), i.removeEventListener("scroll", p);
    };
  }, [e, t, n, r, o]), s;
}
const Yf = `canvas, .react-pdf__Page, .${Ki}, .${nr}`, zs = /* @__PURE__ */ new WeakMap();
function Jf(e) {
  const t = Number(e.getAttribute(cr));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = zs.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(Yf), zs.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function Gf(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function Zf(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll($o()).forEach((r) => {
    const o = or(r);
    if (!Number.isFinite(o) || o < 1) return;
    const s = Jf(r);
    if (s <= 0) return;
    const a = t.get(o) || { height: 0, count: 0 };
    a.height = Math.max(a.height, s), a.count += 1, t.set(o, a);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function Qf(e, t, n = "", r) {
  const [o, s] = _(() => /* @__PURE__ */ new Map()), a = I(o), i = I(r);
  return i.current = r, Oe(() => {
    if (!t) {
      a.current.size !== 0 && (a.current = /* @__PURE__ */ new Map(), s(a.current));
      return;
    }
    let l = !1, c = 0, u = !1, d = !1;
    const f = () => {
      var S;
      if (l) return;
      const w = e.current;
      if (!w) return;
      const k = Zf(w);
      Gf(a.current, k) || (a.current = k, s(k)), u && !d && (d = !0, (S = i.current) == null || S.call(i));
    }, p = () => {
      cancelAnimationFrame(c), c = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    p();
    const v = window.setTimeout(p, 100), g = window.setTimeout(() => {
      u = !0, p();
    }, 300), m = window.setTimeout(p, 700), y = e.current;
    let b = null;
    return y && typeof ResizeObserver < "u" && (b = new ResizeObserver(() => p()), b.observe(y)), () => {
      l = !0, cancelAnimationFrame(c), window.clearTimeout(v), window.clearTimeout(g), window.clearTimeout(m), b == null || b.disconnect();
    };
  }, [e, t, n]), o;
}
const eh = [0, 48, 140, 320, 560], th = 700, nh = [80, 200, 400], rh = 500, oh = 50, sh = /* @__PURE__ */ new Set([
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
]), ah = 180, Bs = [0, 48, 140, 320, 700, 1200];
function ih(e, t) {
  var E;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: s = "",
    restoreReady: a = !0
  } = t, i = I(
    ((E = je(s)) == null ? void 0 : E.anchor) || { page: 1, fraction: 0 }
  ), l = I(null), c = I(!1), u = I(r), d = I(null), f = I(null), p = I(null), v = I(null), g = I(s), m = I(""), y = I(n);
  y.current = n;
  const b = L(() => {
    var A;
    (A = d.current) == null || A.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), w = L(() => {
    !c.current && l.current == null || (b(), p.current != null && (clearTimeout(p.current), p.current = null), l.current = null, c.current = !1);
  }, [b]), k = L((A = !1) => {
    v.current != null && (clearTimeout(v.current), v.current = null);
    const O = () => {
      v.current = null, At(g.current, {
        anchor: et(i.current)
      });
    };
    A ? O() : v.current = setTimeout(O, ah);
  }, []), S = L((A) => {
    i.current = et(A), l.current = null, p.current != null && clearTimeout(p.current), p.current = setTimeout(() => {
      p.current = null, c.current = !1;
    }, oh);
  }, []);
  D(() => {
    if (!o)
      return;
    let A = !1, O = null, F = null, U = null;
    const ne = () => {
      if (A) return;
      const Z = e.current;
      if (!Z) {
        U = setTimeout(ne, 50);
        return;
      }
      O = Z, F = () => {
        if (c.current)
          return;
        const ee = Vt(O, y.current);
        ee && (i.current = ee, k());
      }, O.addEventListener("scroll", F, { passive: !0 }), c.current || F();
    };
    return ne(), () => {
      A = !0, U != null && clearTimeout(U), O && F && O.removeEventListener("scroll", F);
    };
  }, [o, r, n, e, k]), D(() => {
    if (!o) return;
    const A = e.current;
    if (!A) return;
    const O = (F) => {
      F.metaKey || F.ctrlKey || F.altKey || sh.has(F.key) && w();
    };
    return A.addEventListener("wheel", w, { passive: !0 }), A.addEventListener("touchmove", w, { passive: !0 }), window.addEventListener("keydown", O), () => {
      A.removeEventListener("wheel", w), A.removeEventListener("touchmove", w), window.removeEventListener("keydown", O);
    };
  }, [o, e, w]), Oe(() => {
    var O;
    if (g.current === s) return;
    k(!0), b(), p.current != null && (clearTimeout(p.current), p.current = null), g.current = s, m.current = "";
    const A = (O = je(s)) == null ? void 0 : O.anchor;
    i.current = A ? et(A) : { page: 1, fraction: 0 }, l.current = null, c.current = !!s, u.current = r;
  }, [s, r, k, b]), D(() => {
    var O;
    if (!o || !a || !s || m.current === s) return;
    m.current = s;
    const A = et(
      ((O = je(s)) == null ? void 0 : O.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = A, l.current = A, c.current = !0, b(), d.current = Xr(
      () => e.current,
      A,
      {
        behavior: "auto",
        pane: y.current,
        delaysMs: Bs,
        onDone: () => S(A)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(A);
    }, Math.max(...Bs) + 160), () => b();
  }, [o, a, s, e, S, b]), D(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      c.current = !1, l.current = null, b();
      return;
    }
    const A = l.current ? et(l.current) : et(i.current);
    return c.current = !0, l.current = A, i.current = A, b(), d.current = Xr(
      () => e.current,
      A,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: eh,
        onDone: () => S(A)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(A);
    }, th), () => {
      b();
    };
  }, [r, o, n, e, S, b]), D(() => () => {
    b(), p.current != null && (clearTimeout(p.current), p.current = null), k(!0);
  }, [b, k]);
  const P = L(() => {
    const A = Vt(
      e.current,
      y.current
    );
    return et(A || i.current);
  }, [e]), T = L(() => {
    c.current = !0;
    const A = Vt(
      e.current,
      y.current
    ), O = et(A ?? i.current);
    return i.current = O, l.current = O, k(), O;
  }, [e, k]), R = L((A, O, F) => {
    const U = F || y.current, ne = ol(A, O || 1), Z = { page: ne, fraction: 0 };
    i.current = Z, c.current = !0, l.current = Z, k(), b(), qf(e.current, ne, "smooth", U), d.current = Vf(
      () => e.current,
      ne,
      {
        behavior: "auto",
        pane: U,
        delaysMs: nh,
        onDone: () => S(Z)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(Z);
    }, rh);
  }, [e, S, b, k]), M = L(() => et(i.current), []), C = L(() => c.current, []), x = L(() => {
    if (!c.current || !l.current)
      return;
    const A = et(l.current);
    Nt(
      e.current,
      A,
      "auto",
      y.current
    );
  }, [e]);
  return {
    lockFromShell: P,
    beginModeSwitch: T,
    goToPage: R,
    getAnchor: M,
    isRestoring: C,
    repinIfRestoring: x
  };
}
function lh(e, t) {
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
const ch = [0, 80, 200, 400, 800], uh = 120, dh = 400;
function fh(e, t, n) {
  const { enabled: r, numPages: o, goToPage: s, resolveBlockPage: a, onAnchorApplied: i, jobId: l, documentId: c, regionsSettled: u = !0 } = e, d = I(s);
  d.current = s;
  const f = I(a);
  f.current = a;
  const p = I(i);
  p.current = i;
  const v = I(n);
  v.current = n, D(() => {
    var k, S;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const g = Ju(), m = lh(g, f.current);
    if (m == null && (g != null && g.blockId) && !u) return;
    const y = sl(g, m, { jobId: l, documentId: c });
    if (t.current === y)
      return;
    if (m == null) {
      t.current = y, (k = v.current) == null || k.call(v);
      return;
    }
    t.current = y, g && ((S = p.current) == null || S.call(p, g, m));
    const b = [];
    let w = 0;
    for (const P of ch)
      w = Math.max(w, P), b.push(
        setTimeout(() => {
          d.current(m);
        }, P)
      );
    return b.push(
      setTimeout(() => {
        var P;
        (P = v.current) == null || P.call(v);
      }, w + uh)
    ), () => {
      for (const P of b) clearTimeout(P);
    };
  }, [r, o, l, c, t, u]);
}
function hh(e) {
  var s;
  const t = globalThis.window;
  if (!t || typeof ((s = t.history) == null ? void 0 : s.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function mh(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: s,
    syncDebounceMs: a = dh,
    jobId: i,
    documentId: l,
    applyReaderSearch: c
  } = e, u = I(s);
  u.current = s;
  const d = I(c);
  d.current = c;
  const f = I(0);
  D(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const p = setTimeout(() => {
      var y;
      const v = ((y = globalThis.location) == null ? void 0 : y.search) || "", g = iu(v, o, u.current);
      if (f.current = o, g === null) return;
      const m = `${new URLSearchParams(g).get("block_id") || ""}`.trim();
      t.current = sl(
        { blockId: m },
        o,
        { jobId: i, documentId: l }
      ), (d.current || hh)(g);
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
function ph(e) {
  const t = I(""), [n, r] = _(!1), o = L(() => r(!0), []), s = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  fh(s, t, o), mh(e, t, n);
}
const ln = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function gh(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function Hs(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function al(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = Hs(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = Hs(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function yh(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = al(r, t, n);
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
function bh(e) {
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
function wh(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function vh(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function kh(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function Sh(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Us = [250, 500, 1e3, 2e3, 4e3], vr = [80, 160, 320, 640, 1e3, 1500], js = [250, 500, 1e3, 2e3, 4e3, 5e3];
function Yr(e, t) {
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
function Fo(e) {
  return hu(e) ? `${e.code || ""}`.trim() : "";
}
function Cn(e, t) {
  const n = Fo(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function Th(e, t, n, r, o) {
  let s = null;
  for (let a = 0; ; a += 1) {
    try {
      const l = await o.fetchPage(e, t.page_idx, { signal: r });
      if (al(n.pagesByPage.get(t.page_idx), t, l) !== "retry")
        return l;
      s = mu(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (l) {
      if ((l == null ? void 0 : l.name) === "AbortError") throw l;
      s = l;
      const c = Fo(l);
      if (c && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(c)) throw l;
    }
    const i = vr[Math.min(a, vr.length - 1)];
    if (await Yr(i, r), a >= vr.length + 2) throw s;
  }
}
function Eh({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, s] = _(ln), a = I(o), i = I("");
  a.current = o;
  const l = `${e || ""}`.trim(), c = `${t || ""}`.trim().toLowerCase(), u = En(c) ? c : "";
  return D(() => {
    if (!n || !l) {
      i.current = "", a.current = ln, s(ln);
      return;
    }
    const d = r === void 0 ? _i() : r, f = i.current === l;
    if (i.current = l, !d) {
      const w = {
        ...f ? a.current : ln,
        connection: u ? "terminal" : "unavailable",
        jobStatus: c,
        error: "实时译文暂不可用"
      };
      a.current = w, s(w);
      return;
    }
    const p = new AbortController();
    let v = !1;
    const g = {
      ...f ? a.current : ln,
      connection: u ? "terminal" : "connecting",
      jobStatus: c,
      error: ""
    };
    a.current = g, s(g);
    const m = (w) => {
      p.signal.aborted || s((k) => {
        const S = w(k);
        return a.current = S, S;
      });
    }, y = async () => {
      let w = 0;
      for (; !p.signal.aborted; )
        try {
          const k = await d.fetchLayout(l, { signal: p.signal });
          v = !0, m((S) => ({
            ...S,
            layoutByPage: gh(k),
            jobStatus: c,
            error: ""
          }));
          return;
        } catch (k) {
          if ((k == null ? void 0 : k.name) === "AbortError") return;
          const S = Fo(k);
          if (!(S === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !S)) {
            m((T) => ({
              ...T,
              connection: u ? "terminal" : "unavailable",
              jobStatus: c,
              error: Cn(k, "实时译文暂不可用")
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
            error: Cn(k, "正在等待 OCR 版面数据")
          })), await Yr(Us[Math.min(w, Us.length - 1)], p.signal).catch(() => {
          }), w += 1;
        }
    };
    return (async () => {
      if (await y(), !v || p.signal.aborted) return;
      let w = 0;
      for (; !p.signal.aborted; ) {
        u || m((k) => ({
          ...k,
          connection: k.lastSeq > 0 ? "reconnecting" : "connecting",
          jobStatus: c,
          // 保留已有错误：首页还没提交（lastSeq 为 0）时恰恰是最容易出错的阶段，
          // 此前这里把它清成空串，UI 于是一直显示「连接中」，用户看到的是
          // "正在努力"，实际可能已经在反复失败。
          error: k.error
        }));
        try {
          await d.streamEvents(l, {
            afterSeq: a.current.lastSeq,
            signal: p.signal,
            onEvent: async (k) => {
              if (k.seq <= a.current.lastSeq) return;
              let S;
              try {
                S = await Th(
                  l,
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
                const T = yh(P, k, S);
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
        } catch (k) {
          if ((k == null ? void 0 : k.name) === "AbortError" || p.signal.aborted) return;
          m((S) => ({
            ...S,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: c,
            error: Cn(k, "实时译文连接已中断，正在重连")
          }));
        }
        if (p.signal.aborted) return;
        if (u) {
          m((k) => ({
            ...k,
            connection: "terminal",
            jobStatus: c
          }));
          return;
        }
        await Yr(js[Math.min(w, js.length - 1)], p.signal).catch(() => {
        }), w += 1;
      }
    })(), () => p.abort();
  }, [n, r, l, u]), o;
}
function xh(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const s of r) {
    const a = s || {}, i = `${a.value ?? ""}`.trim(), l = Number(a.count) || 0;
    i && l > 0 && o.set(i, l);
  }
  return o;
}
function Ph(e, t = !0) {
  const [n, r] = _(() => /* @__PURE__ */ new Map());
  return D(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const s = Ze().fetchRevisionGroups;
    if (!s) return;
    let a = !1;
    return s(o).then((i) => {
      !a && i && r(xh(i));
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]), n;
}
const Mh = 4500;
function Rh(e) {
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
const Ih = /* @__PURE__ */ new Set(["book", "translate"]);
function il(e) {
  return !!(e.jobId && e.sourceUrl && Ih.has(e.workflow));
}
function Ah(e) {
  return !!(il(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function Nh() {
  const e = Yd(), t = il({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = Ah({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = I({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !En(o) && (r.current.running = !0);
  const s = Eh({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: a, shellEl: i, shellWidth: l, bindShell: c } = Qd(), u = Ph(e.jobId, !e.sourceOnly), d = kf({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: p, onZoomChange: v } = Pf(e.mode, a, d);
  Wf(i, p, v);
  const g = tf(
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
    { userZoom: p, shellWidth: l, identityKey: f }
  ), m = I(null), { spread: y, toggleSpread: b } = Mf(d, () => {
    var Y;
    return (Y = m.current) == null ? void 0 : Y.call(m);
  }), w = pf(y, g.compareMode, l), k = w === "off" ? e.mode : `${e.mode}:${w}`, {
    beginModeSwitch: S,
    goToPage: P,
    repinIfRestoring: T
  } = ih(a, {
    primaryPane: g.primaryPane,
    mode: k,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: g.primaryNumPages > 0
  });
  m.current = S, D(() => {
    T();
  }, [l, T]);
  const R = Qf(
    a,
    g.compareMode,
    g.rowSyncRevision,
    T
  ), M = Xf(
    a,
    g.primaryNumPages,
    !e.boot.loading,
    `${k}-${p}-${g.metricsTick}`,
    g.primaryPane
  ), C = L((Y, ve) => {
    var te, J;
    const se = Math.max(
      Number(g.hudNumPages) || 0,
      Number(g.primaryNumPages) || 0,
      Number((te = g.numPagesByPane) == null ? void 0 : te.source) || 0,
      Number((J = g.numPagesByPane) == null ? void 0 : J.translated) || 0
    );
    P(Y, se, ve);
  }, [P, g.hudNumPages, g.primaryNumPages, g.numPagesByPane]), [x, E] = _(null), A = I(null), O = L((Y) => {
    A.current && clearTimeout(A.current), E(Y), Y && (A.current = setTimeout(() => E(null), Mh));
  }, []);
  D(() => () => {
    A.current && clearTimeout(A.current);
  }, []);
  const F = L((Y) => {
    const ve = gr(e.regions, Y);
    return ve ? Ts(ve, g.primaryPane).page : null;
  }, [e.regions, g.primaryPane]), U = L((Y, ve) => {
    const se = ve || g.primaryPane, te = typeof Y == "object" && Y ? `${Y.block_id || ""}`.trim() : "", J = typeof Y == "object" && Y ? `${Y.image_url || ""}`.trim() : "", Ee = typeof Y == "object" && Y ? Y.page_idx != null ? Number(Y.page_idx) + 1 : Y.page != null ? Number(Y.page) : null : typeof Y == "number" ? Y + 1 : null, me = cu(e.regions, J, Ee) || gr(e.regions, te) || (typeof Y == "object" ? uu(e.regions, Y) : null);
    let ge = me ? Ts(me, se).page : null;
    ge == null && (ge = Rh(Y)), !(ge == null || ge < 1) && (O(me), C(ge, se));
  }, [O, C, g.primaryPane, e.regions]);
  ph({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: g.hudNumPages || 0,
    currentPage: M,
    goToPage: C,
    resolveBlockPage: F,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (Y) => {
      O(gr(e.regions, Y.blockId));
    }
  });
  const { setModeKeepingPage: ne } = Kf({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: S
  });
  D(() => {
    O(null);
  }, [f, O]);
  const Z = !e.boot.loading && !e.boot.failed, ee = K(() => ({ bindShell: c, shellEl: i, shellWidth: l, shellRef: a }), [c, i, l, a]), re = K(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), pe = K(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: p,
    onZoomChange: v,
    spread: y,
    layoutSpread: w,
    toggleSpread: b,
    shell: ee,
    panes: g,
    sessionFiles: re,
    rowHeights: R,
    goToPage: C,
    activeRegion: x,
    jumpToAnchor: U,
    setModeKeepingPage: ne,
    download: e.download,
    showHud: Z,
    viewStateKey: d,
    liveTranslation: s,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, ee, g, re, R, C, x, U, ne, Z, p, v, y, w, b, d, s, n, u]);
  return K(() => ({
    ...pe,
    currentPage: M
  }), [pe, M]);
}
const _h = [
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
], Lh = [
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
function Ch(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of _h)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function $h(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const Dh = ".reader-notes-panel";
function ll(e) {
  return e instanceof Element ? !!e.closest(Dh) : !1;
}
function Oh(e) {
  const {
    mode: t,
    sourceOnly: n,
    setMode: r,
    userZoom: o,
    onZoomChange: s,
    currentPage: a,
    numPages: i,
    goToPage: l,
    toggleDocDark: c,
    spread: u = "off",
    toggleSpread: d,
    zoomBook: f,
    enabled: p = !0
  } = e;
  D(() => {
    if (!p)
      return;
    const v = (g) => {
      var b, w;
      if (g.defaultPrevented || g.metaKey || g.ctrlKey || g.altKey || $h(g.target) || ll(g.target))
        return;
      const m = g.key, y = Ch(m);
      if (y) {
        if (y.mode) {
          if (n && y.mode !== "source")
            return;
          g.preventDefault(), r(y.mode);
          return;
        }
        if (y.action === "spread") {
          if (!d || t === "compare" || g.repeat) return;
          g.preventDefault(), d();
          return;
        }
        if (y.action === "doc-dark") {
          if (!c || g.repeat) return;
          g.preventDefault(), c();
          return;
        }
        if (!(y.requiresPages && i <= 0)) {
          if (g.preventDefault(), f && y.action.startsWith("zoom-")) {
            y.action === "zoom-reset" ? (b = f.current) == null || b.zoomReset() : (w = f.current) == null || w.zoomBy(y.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (y.action) {
            case "zoom-in":
              s(xn(o, 1));
              return;
            case "zoom-out":
              s(xn(o, -1));
              return;
            case "zoom-reset":
              s(Wt(t, qt()));
              return;
            case "next-page":
              l(Ds(a, 1, u, i));
              return;
            case "prev-page":
              l(Ds(a, -1, u, i));
              return;
            case "first-page":
              l(1);
              return;
            case "last-page":
              l(i);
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
    l,
    c,
    u,
    d,
    f
  ]);
}
const Ne = { size: 16, strokeWidth: 1.75 }, Ws = { size: 12, strokeWidth: 1.75 }, Fh = "retainpdf:soft-reader-close";
function zh() {
  return new URL("./index.html", window.location.href).href;
}
function Bh() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: Fh },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function Hh(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function Uh() {
  if (!(typeof window > "u") && !Bh()) {
    if (Hh(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(zh());
  }
}
function jh({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: s
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: s });
}
function Wh({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ $(jh, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), Uh();
  }, children: [
    /* @__PURE__ */ h(ko, { className: "reader-close-home-icon", ...Ne, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const Kh = 3e3, qh = 8;
async function Vh(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function Xh(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function Yh(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = Kh;
  const r = [], o = (a, i, l) => {
    const c = [];
    for (let u = 0; u < a.length && n > 0; u += 1) {
      const d = a[u], f = Xh(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const p = l ? `${l}.${u}` : `${u}`, v = { id: p, title: f, page: null, level: i, children: [] };
      r.push({ node: v, dest: d.dest }), c.push(v), i < qh && Array.isArray(d.items) && d.items.length && (v.children = o(d.items, i + 1, p));
    }
    return c;
  }, s = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: a, dest: i }) => {
    a.page = await Vh(e, i);
  })), s;
}
function cl(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function Jh(e, t) {
  let n = null;
  for (const r of cl(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const Tt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), Gh = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, Zh = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Qh = {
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
function em(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, s) => Ks(o ?? s ?? "", Gh)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, s) => Ks(o ?? s ?? "", Zh)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Qh[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function tm(e) {
  return Tt(e.translatedBlockText) || Tt(e.translated.text) || Tt(e.source.text);
}
const nm = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function rm(e) {
  const t = [];
  for (const n of e) {
    if (!nm(n)) continue;
    const r = em(tm(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const s = t[t.length - 1];
    s && s.text === r && s.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const om = 24, sm = 60;
function qs(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - om), o = Math.min(e.length, n + t.length + sm), s = r > 0 ? "…" : "";
  return { snippet: `${s}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: s.length + n - r, length: t.length };
}
function am(e, t, n = 200) {
  const r = Tt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const s of e) {
    const a = Number(s.source.page);
    if (!Number.isFinite(a) || a < 1) continue;
    const i = Tt(s.translatedBlockText) || Tt(s.translated.text), l = i ? qs(i, r) : null, c = l ?? qs(Tt(s.source.text), r);
    if (c && (o.push({ itemId: s.itemId, page: a, side: l ? "translated" : "source", ...c }), o.length >= n))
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
function im(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const lm = /^data-[a-z0-9-]+$/;
function Vs(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function cm(e, t, n = "") {
  if (!t.length) return mn(e, n);
  const r = t.filter((a) => a.end > a.start && a.start >= 0 && a.end <= e.length).map((a, i) => ({ mark: a, order: i })).sort((a, i) => a.mark.start - i.mark.start || a.order - i.order).map(({ mark: a }) => a);
  let o = "", s = 0;
  for (const a of r) {
    if (a.start < s) continue;
    o += mn(e.slice(s, a.start), n);
    const i = Object.entries(a.attrs ?? {}).filter(([l]) => lm.test(l)).map(([l, c]) => ` ${l}="${Vs(c)}"`).join("");
    o += `<mark class="${Vs(a.className)}"${i}>${mn(e.slice(a.start, a.end), n)}</mark>`, s = a.end;
  }
  return o + mn(e.slice(s), n);
}
function $e(e) {
  return typeof e == "string" ? e : "";
}
function um(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function dm(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function fm(e) {
  return {
    source: $e(e == null ? void 0 : e.source_text) || $e(e == null ? void 0 : e.unit_source_text),
    translated: $e(e == null ? void 0 : e.protected_translated_text) || $e(e == null ? void 0 : e.translated_text)
  };
}
const hm = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function ul(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function mm(e) {
  const t = ul(e).sort((r, o) => $e(r.ts).localeCompare($e(o.ts)));
  return t.length ? [
    { text: $e(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: $e(r.new_text),
      label: hm[$e(r.source)] || $e(r.source) || "修订",
      ts: $e(r.ts),
      reason: $e(r.reason)
    }))
  ].reverse() : [];
}
function pm(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function gm(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return $e(r.finished_at) || $e(n.finished_at) || "";
}
function ym(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = ul(e).sort((s, a) => $e(s.ts).localeCompare($e(a.ts)));
  for (const s of o) {
    const a = new Date($e(s.ts)).getTime(), i = $e(s.reader_item_id) || $e(s.item_id);
    !i || Number.isNaN(a) || a <= r || n.set(i, $e(s.new_text));
  }
  return n;
}
const bm = {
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
function wm(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = bm[$e(n.kind)] || $e(n.kind) || "问题", o = $e(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const vm = /* @__PURE__ */ new Set(["text", "formula"]);
function zo(e) {
  return vm.has(e);
}
function dl(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || zo(Ye(n));
}
function km(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !zo(Ye(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const Sm = 300, Tm = 72;
function Em(e, t) {
  if (e.width >= Sm && e.height >= Tm)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, s = e.top + e.height + o;
  return t.height - s >= 260 ? { mode: "popout", left: r, width: n, top: s } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const xm = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function Pm(e, t, n) {
  return e.flatMap((r) => {
    if (!xm.has(Ye(r.region))) return [];
    const o = ut(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function Xs(e, t, n) {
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
async function Mm(e) {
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
const Rm = "reader-text-hover-copy", Im = "reader-text-hover-edit", Am = "reader-text-hover-zoom", Nm = "reader-text-hover-id";
function _m(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const fl = "reader-text-hover-tools";
function Dn({
  className: e,
  state: t,
  label: n,
  title: r,
  onClick: o,
  children: s
}) {
  return /* @__PURE__ */ h(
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
const Lm = 26, Cm = 220;
function $m(e, t = Cm) {
  return e.height < Lm * 2 || e.width < t;
}
function Dm({ state: e }) {
  return /* @__PURE__ */ h(e === "copied" ? So : e === "failed" ? bt : To, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 });
}
function Om({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: s,
  placement: a,
  tailTop: i = 0
}) {
  const [l, c] = _("idle"), [u, d] = _("idle"), [f] = _(() => _m()), p = I([]), v = (e == null ? void 0 : e.itemId) || "";
  if (D(() => {
    c("idle"), d("idle");
    const S = p.current;
    return () => {
      S.forEach((P) => window.clearTimeout(P)), p.current = [];
    };
  }, [v]), !e) return null;
  const g = du(e.highlight.region, t), m = Ye(e.highlight.region), y = (S, P) => async (T) => {
    T.preventDefault(), T.stopPropagation();
    const R = await Mm(S);
    P(R ? "copied" : "failed"), p.current.push(window.setTimeout(() => P("idle"), 1200));
  }, b = m === "formula" ? "复制 LaTeX" : "复制", w = s || e.rect, k = a || ($m(w) ? "outside" : "inside");
  return /* @__PURE__ */ h("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ h(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": m,
      style: w,
      children: /* @__PURE__ */ $(
        "div",
        {
          className: fl,
          "data-placement": k,
          style: k === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ h(
              Dn,
              {
                className: Nm,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: y(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && zo(m) ? /* @__PURE__ */ h(
              Dn,
              {
                className: Im,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ h(Hr, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null,
            g ? /* @__PURE__ */ h(
              Dn,
              {
                className: Rm,
                state: l,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: l === "copied" ? "已复制" : l === "failed" ? "复制失败" : b,
                onClick: y(g, c),
                children: /* @__PURE__ */ h(Dm, { state: l })
              }
            ) : null,
            o ? /* @__PURE__ */ h(
              Dn,
              {
                className: Am,
                state: "idle",
                label: "放大看这一块",
                title: m === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ h(gu, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function Fm(e, t) {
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
function zm(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const s of e.blocks) {
    const a = t.itemsById.get(s.item_id);
    if (!(a != null && a.translated_text)) continue;
    const i = ut(
      Fm(e, s),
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
const Bm = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', Hm = 256, cn = /* @__PURE__ */ new Map();
function Um(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function hl(e) {
  const t = `${e || ""}`, { text: n, slots: r } = Ii(t, { bareLatex: !0 }), o = Um(n), s = Ku(o, r);
  if (!r.length)
    return { fallbackHtml: s, richHtml: Promise.resolve(s), hasMath: !1 };
  let a = cn.get(t);
  if (!a && (a = Ai(o, r), cn.set(t, a), cn.size > Hm)) {
    const i = cn.keys().next().value;
    i !== void 0 && cn.delete(i);
  }
  return { fallbackHtml: s, richHtml: a, hasMath: !0 };
}
function kr(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function mt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function jm(e, t) {
  const n = e.typography, r = mt(t) || 1, o = mt(n == null ? void 0 : n.font_size_pt), s = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), a = e.rect.height / Math.max(1.28, s * 1.18), i = kr(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, l = Math.max(5.5 * r, Math.min(a, i * r)), c = mt(n == null ? void 0 : n.fit_min_font_size_pt), u = mt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (c || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : l
  ), p = o ? o * r : l, v = mt(n == null ? void 0 : n.leading_em), g = [
    mt(n == null ? void 0 : n.padding_top_pt) || 0,
    mt(n == null ? void 0 : n.padding_right_pt) || 0,
    mt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    mt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((m) => m * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || Bm,
    fontSizePx: Math.max(d, Math.min(f, p)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: v ? 1 + v : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (kr(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : kr(e.kind) ? "center" : "justify",
    padding: g,
    exact: !!o
  };
}
function Wm(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: s } = r, a = /* @__PURE__ */ new Map(), i = (d) => {
    const f = a.get(d);
    if (f !== void 0) return f;
    const { width: p, height: v } = e(d), g = p <= t + 0.5 && v <= n + 0.5;
    return a.set(d, g), g;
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
const Km = 512, un = /* @__PURE__ */ new Map();
let Jr = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Jr += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Jr += 1;
}));
function qm(e, t, n, r) {
  return [
    Jr,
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
function Bo({ item: e, pageScale: t }) {
  const n = I(null), r = K(
    () => hl(e.translatedText),
    [e.translatedText]
  ), [o, s] = _(r.fallbackHtml), a = K(
    () => jm(e, t),
    [e, t]
  );
  D(() => {
    let d = !0;
    return s(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && s(f);
    }), () => {
      d = !1;
    };
  }, [r]), Oe(() => {
    const d = n.current;
    if (!d) return;
    const [f, p, v, g] = a.padding, m = Math.max(1, e.rect.width - g - p), y = Math.max(1, e.rect.height - f - v), b = qm(o, m, y, a);
    let w = un.get(b);
    if (w === void 0 && (w = Wm(
      (k) => (d.style.fontSize = `${k}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      m,
      y,
      {
        minFontSizePx: a.minFontSizePx,
        maxFontSizePx: a.maxFontSizePx,
        requestedFontSizePx: a.fontSizePx,
        exact: a.exact
      }
    ), un.set(b, w), un.size > Km)) {
      const k = un.keys().next().value;
      k !== void 0 && un.delete(k);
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
function Vm({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = K(
    () => zm(e, t, n, r),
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
        Bo,
        {
          item: s,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${s.itemId}:${s.changedAtSeq}`
      ))
    }
  ) : null;
}
const Xm = en(Vm);
function Ym({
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
        Bo,
        {
          item: {
            itemId: s.itemId,
            translatedText: t.get(s.itemId) || "",
            status: "edited",
            kind: Ye(s.highlight.region),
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
const Jm = en(Ym), ml = 24, kt = ml * 2 + 4, pt = 24, Gm = 4, Zm = 6, _t = (e) => e.left + e.width, Pt = (e) => e.top + e.height;
function pn(e, t) {
  const n = Math.min(_t(e), _t(t)) - Math.max(e.left, t.left), r = Math.min(Pt(e), Pt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Ys = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= _t(t) && r >= t.top && r <= Pt(t);
}, Qm = (e) => e.height > 40 && e.height > e.width * 2.5;
function ep(e, t, n) {
  if (!t.length || e.height < pt || e.width < n + 8) return null;
  const r = Math.max(...t.map(Pt)), o = _t(e) - 4 - n;
  for (const s of [r, Pt(e) - 2]) {
    const a = Math.max(e.top, s - pt), i = { left: o, top: a, width: n, height: pt };
    if (!t.some((l) => pn(i, l) > 0)) return a - e.top;
  }
  return null;
}
function tp(e, t) {
  const n = [], r = (s) => {
    const a = ml + Gm, i = e.top - 2;
    n.push({ placement: "side-right", overhang: s, box: { left: _t(e), top: i, width: a, height: kt } }), n.push({ placement: "side-left", overhang: s, box: { left: e.left - a, top: i, width: a, height: kt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - pt - 3, width: kt, height: pt + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: Pt(e), width: kt, height: pt + 3 } }), r(!0);
  const o = ep(e, t, kt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: _t(e) - 4 - kt, top: e.top + o, width: kt, height: pt } }), n;
}
function np(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: s = [] } = e, a = s.filter((b) => b.width > 0 && b.height > 0 && !Qm(b)), i = a.filter((b) => Ys(b, t)), l = a.filter((b) => !Ys(b, t)), c = n.filter((b) => b !== t && pn(b, t) < t.width * t.height * 0.5), u = tp(t, i).filter(({ box: b, overhang: w }) => {
    const k = w ? Zm : 0;
    return b.left >= -k && _t(b) <= r + k && b.top >= 0 && Pt(b) <= o;
  }), d = ({ placement: b, tailTop: w }) => w === void 0 ? { placement: b } : { placement: b, tailTop: w }, f = ({ box: b }) => !l.some((w) => pn(b, w) > 0), p = u.filter((b) => b.placement !== "tail"), v = p.find((b) => f(b) && !c.some((w) => pn(b.box, w) > 0));
  if (v) return d(v);
  const g = p.find(f) || u.find((b) => b.placement === "tail" && f(b));
  if (g) return d(g);
  let m = null, y = Number.POSITIVE_INFINITY;
  for (const b of u) {
    const w = l.reduce((k, S) => k + pn(b.box, S), 0);
    w < y && (m = b, y = w);
  }
  return m ? d(m) : { placement: "outside" };
}
function rp(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const s = o === "outside" ? r.top - pt - 3 : Pt(r);
  return t >= r.left - 4 && t <= r.left + kt + 4 && n >= s && n <= s + pt + 3;
}
const Sr = (e) => e.left + e.width, Tr = (e) => e.top + e.height;
function op(e, t, n = 3, r = 6) {
  let o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0;
  for (const c of t) {
    if (c.width <= 0 || c.height <= 0) continue;
    const u = c.left + c.width / 2, d = c.top + c.height / 2;
    u < e.left || u > Sr(e) || d < e.top || d > Tr(e) || (o = Math.min(o, c.left), s = Math.min(s, c.top), a = Math.max(a, Sr(c)), i = Math.max(i, Tr(c)));
  }
  if (!Number.isFinite(o)) return e;
  const l = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, s - n),
    width: 0,
    height: 0
  };
  return l.width = Math.min(Sr(e) + r, a + n) - l.left, l.height = Math.min(Tr(e) + r, i + n) - l.top, l.width * l.height < e.width * e.height * 0.3 && l.height < 24 ? e : l;
}
function sp(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function ap(e, t, n, r) {
  const [o, s] = _(null);
  return Oe(() => {
    if (!t) {
      s(null);
      return;
    }
    const a = e.current, i = a ? sp(a) : [], l = Ye(t.highlight.region) === "figure", c = i.length && !l ? op(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (a == null ? void 0 : a.clientHeight) || Number.POSITIVE_INFINITY;
    s({ rect: c, ...np({ frame: c, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function pl(e) {
  return e.isComposing || e.keyCode === 229;
}
function ip({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [s, a] = _(null), [i, l] = _(!1), [c, u] = _([]), [d, f] = _(""), [p, v] = _(""), [g, m] = _(!1), [y, b] = _(null), [w, k] = _([]), S = r.drafts, P = r.generation, T = L(async (x, E) => {
    if (e)
      try {
        u(mm(await e.fetchRevisions(x, E)));
      } catch {
        u([]);
      }
  }, [e]);
  D(() => {
    if (a(null), u([]), b(null), k([]), v(""), !e || !t || !n) return;
    let x = !1;
    return l(!0), e.loadItem(t, n).then((E) => {
      if (x) return;
      const A = E == null ? void 0 : E.item;
      if (!A) throw new Error("找不到这一段的译文。");
      const O = `${(E == null ? void 0 : E.item_id) || n}`, { source: F, translated: U } = fm(A);
      a({ readerItemId: n, itemId: O, source: F, current: U }), f(S.get(n) ?? U);
    }).catch((E) => {
      x || b({ tone: "error", message: (E == null ? void 0 : E.message) || "读取这段译文失败。" });
    }).finally(() => {
      x || l(!1);
    }), T(t, n), () => {
      x = !0;
    };
  }, [e, t, n, T]);
  const R = L((x) => {
    f(x), n && S.set(n, x);
  }, [n, S]), M = L(async (x, E) => {
    if (!e || !s || g) return !1;
    const A = x ?? d;
    if (!A.trim()) return !1;
    m(!0), b(null), k([]);
    try {
      const O = await e.revise(t, s.itemId, {
        translated_text: A,
        source: "user",
        reason: (E ?? p).trim() || "在阅读页手动修改",
        ...P.current != null ? { expected_generation: P.current } : {}
      }), F = Number(O == null ? void 0 : O.generation);
      return Number.isFinite(F) && (P.current = F), S.delete(s.readerItemId), a({ ...s, current: A }), f(A), v(""), (O == null ? void 0 : O.changed) === !1 ? b({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(s.readerItemId, A), b({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), T(t, s.readerItemId), !0;
    } catch (O) {
      const F = O;
      return (F == null ? void 0 : F.reason) === "generation_mismatch" && (P.current = null), b({ tone: "error", message: (F == null ? void 0 : F.message) || "保存失败，请稍后再试。" }), k(wm(F == null ? void 0 : F.issues)), !1;
    } finally {
      m(!1);
    }
  }, [e, s, g, d, p, t, o, T, S, P]), C = L(() => {
    n && S.delete(n);
  }, [n, S]);
  return {
    loading: i,
    loaded: (s == null ? void 0 : s.readerItemId) === n ? s : null,
    history: c,
    draft: d,
    setDraft: R,
    reason: p,
    setReason: v,
    saving: g,
    status: y,
    issues: w,
    save: M,
    discardDraft: C
  };
}
const gl = "reader-inline-edit";
function lp({ text: e }) {
  const [t, n] = _("");
  return D(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const s = hl(e);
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
function cp({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: s
}) {
  var C;
  const a = e.itemId, i = ip({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: a,
    memory: n.memory,
    onSaved: n.markSaved
  }), [l, c] = _(!1), [u, d] = _(!1), f = I(null), p = Em(e.rect, t), v = K(() => km(o), [o]), g = v.indexOf(a), { loaded: m } = i, y = i.saving || i.loading, b = n.blockedReason, w = !m || i.draft === m.current, { close: k, select: S } = n, P = L((x) => {
    const E = v[g + x];
    E && (S(E), s == null || s(E));
  }, [v, g, S, s]), T = L(() => {
    i.discardDraft(), k();
  }, [i, k]), R = L(async (x, E) => {
    await i.save(x, E) && k();
  }, [i, k]);
  D(() => {
    const x = (E) => {
      !E.altKey || E.key !== "ArrowUp" && E.key !== "ArrowDown" || (E.preventDefault(), P(E.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", x), () => window.removeEventListener("keydown", x);
  }, [P]), Oe(() => {
    const x = f.current;
    if (!x) return;
    x.style.height = "auto";
    const E = p.mode === "inline" ? p.minHeight : 0;
    x.style.height = `${Math.max(E, x.scrollHeight + 2)}px`;
  }, [i.draft, m, p.mode, p.mode === "inline" ? p.minHeight : 0]);
  const M = p.mode === "inline" ? { left: p.left, top: p.top, width: p.width } : { left: p.left, width: p.width, top: p.top, bottom: p.bottom };
  return /* @__PURE__ */ $(Re, { children: [
    p.mode === "popout" ? /* @__PURE__ */ h("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ $(
      "div",
      {
        className: `${gl} is-${p.mode}`,
        style: M,
        role: "group",
        "aria-label": `改第 ${((C = n.target) == null ? void 0 : C.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": a,
        "data-inline-edit-mode": p.mode,
        onPointerDown: (x) => x.stopPropagation(),
        children: [
          r && (m != null && m.source) ? /* @__PURE__ */ h(
            X,
            {
              className: `reader-inline-edit-source${l ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: l ? "收起原文" : "展开原文",
              onClick: () => c((x) => !x),
              children: m.source
            }
          ) : null,
          b ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: b }) : null,
          i.loading ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          m ? /* @__PURE__ */ h(
            Ro,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: y || !!b,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (x) => i.setDraft(x.target.value),
              onKeyDown: (x) => {
                x.key === "Enter" && (x.metaKey || x.ctrlKey) ? (x.preventDefault(), w || R()) : x.key === "Escape" && (x.preventDefault(), T());
              }
            }
          ) : null,
          m ? /* @__PURE__ */ h(lp, { text: i.draft }) : null,
          /* @__PURE__ */ $("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h(It, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: g <= 0, onClick: () => P(-1), children: /* @__PURE__ */ h(yu, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(It, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: g < 0 || g >= v.length - 1, onClick: () => P(1), children: /* @__PURE__ */ h(er, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              Io,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: y || !!b || !m,
                onChange: (x) => i.setReason(x.target.value),
                onKeyDown: (x) => {
                  pl(x.nativeEvent) || (x.key === "Enter" ? (x.preventDefault(), w || R()) : x.key === "Escape" && (x.preventDefault(), T()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ $(
              X,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((x) => !x),
                children: [
                  /* @__PURE__ */ h(bu, { size: 13, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ h(X, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: T, children: "取消" }),
            /* @__PURE__ */ h(
              X,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: y || !!b || w || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  R();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ h("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ h("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((x) => /* @__PURE__ */ h("li", { children: x }, x)) }) : null,
          u && m && i.history.length ? /* @__PURE__ */ h("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((x, E) => {
            const A = x.text === m.current, O = [pm(x.ts), x.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ $("li", { "data-block-edit-history": x.label, "data-current": A ? "true" : void 0, children: [
              /* @__PURE__ */ $("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ $("span", { children: [
                  O,
                  A ? "（现在用的）" : "",
                  x.reason ? ` · ${x.reason}` : ""
                ] }),
                A ? null : /* @__PURE__ */ h(
                  X,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: y || !!b,
                    onClick: () => {
                      R(x.text, `回到「${O.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ h("p", { className: "reader-inline-edit-history-text", children: x.text })
            ] }, `${x.ts}:${E}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const Js = 6e3;
function yl(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), s = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: s - r };
}
function bl(e, t, n, r) {
  const o = e.width * t.width, s = e.height * t.height;
  let a = n * r / Math.max(1, o);
  const i = Math.max(o, s) * a;
  return i > Js && (a *= Js / i), {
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
  const a = I(null), [i, l] = _({ status: "loading", cssHeight: 0 }), c = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return D(() => {
    let u = !1, d = null;
    return l((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const p = f.getViewport({ scale: 1 }), v = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), g = bl(n, p, r, v), m = a.current, y = m == null ? void 0 : m.getContext("2d");
        if (!m || !y) return;
        m.width = g.canvasWidth, m.height = g.canvasHeight, l({ status: "loading", cssHeight: g.cssHeight });
        const b = f.getViewport({ scale: g.scale, offsetX: g.offsetX, offsetY: g.offsetY }), w = f.render({ canvasContext: y, viewport: b });
        d = w, await w.promise, u || l({ status: "ready", cssHeight: g.cssHeight });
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
const up = 1600, ur = { left: 0, top: 0, width: 1, height: 1 };
function wl(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function dp(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (c) => Math.min(1, Math.max(0, (c - e.left) / e.width)), o = (c) => Math.min(1, Math.max(0, (c - e.top) / e.height)), s = Math.min(r(t.x), r(n.x)), a = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), l = Math.max(o(t.y), o(n.y));
  return a - s < 0.02 || l - i < 0.02 ? null : { left: s, top: i, width: a - s, height: l - i };
}
async function fp(e, t, n = ur, r = up) {
  const o = await e.getPage(t), s = bl(n, o.getViewport({ scale: 1 }), r, 1), a = document.createElement("canvas");
  a.width = s.canvasWidth, a.height = s.canvasHeight;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, a.width, a.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: s.scale, offsetX: s.offsetX, offsetY: s.offsetY }) }).promise, wl(a);
}
async function hp(e, t = ur) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), s = Math.max(1, Math.round(t.height * e.height)), a = document.createElement("canvas");
  a.width = o, a.height = s;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, s, 0, 0, o, s), wl(a);
}
function mp(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function vl(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const dn = /* @__PURE__ */ new Map(), pp = 512;
function Gs(e) {
  let t = dn.get(e);
  if (!t && (t = qu(e, !1).then(vl), dn.set(e, t), dn.size > pp)) {
    const n = dn.keys().next().value;
    n !== void 0 && dn.delete(n);
  }
  return t;
}
function gp(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const Zs = "rgb(40, 110, 215)", yp = 70, bp = 1400, wp = 520, vp = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function kp(e) {
  if (vp() || typeof e.animate != "function") return;
  const t = gp(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var s;
    (s = r.animate) == null || s.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: Zs }, { color: Zs, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function Sp(e, t, n) {
  return !t || !n ? Gs(e) : n(t).then((r) => vl(r) ?? Gs(e));
}
function Tp({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: s = !1, loadMath: a, fontByKey: i, findTerm: l = "", textMarks: c }) {
  const u = K(() => {
    const m = /* @__PURE__ */ new Map(), y = [...e.blocks, ...e.tables.flatMap((b) => b.blocks)];
    for (const b of y) for (const w of b.lines) for (const k of w.items) "tex" in k && m.set(k.tex, k.svg);
    return [...m];
  }, [e]), [d, f] = _(() => /* @__PURE__ */ new Map());
  D(() => {
    let m = !0;
    return Promise.all(u.map(async ([y, b]) => [y, await Sp(y, b, a)])).then((y) => {
      m && f(new Map(y));
    }), () => {
      m = !1;
    };
  }, [u, a]);
  const p = Date.now() - o < 1500, v = I(null);
  D(() => {
    const m = v.current;
    if (!s || !m || typeof IntersectionObserver > "u") return;
    const y = [...m.querySelectorAll(".reader-layout-block")];
    for (const k of y) k.removeAttribute("data-risen");
    const b = /* @__PURE__ */ new Set(), w = new IntersectionObserver((k) => {
      for (const S of k) {
        if (!S.isIntersecting) continue;
        const P = S.target;
        P.setAttribute("data-risen", "run"), w.unobserve(P);
        const T = P.querySelectorAll(".reader-layout-line").length, R = setTimeout(() => {
          b.delete(R), P.setAttribute("data-risen", "done");
        }, Math.min(T * yp, bp) + wp + 100);
        b.add(R);
      }
    }, { threshold: 0.2 });
    for (const k of y) w.observe(k);
    return () => {
      w.disconnect();
      for (const k of b) clearTimeout(k);
    };
  }, [s, e]);
  const g = (m) => {
    var y;
    `${((y = globalThis.getSelection) == null ? void 0 : y.call(globalThis)) || ""}`.trim() || kp(m.currentTarget);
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
        e.erase.map((m, y) => /* @__PURE__ */ h("rect", { x: m.rect[0], y: m.rect[1], width: m.rect[2] - m.rect[0], height: m.rect[3] - m.rect[1], fill: sn(m.fill) }, `erase:${y}`)),
        e.covers.map((m, y) => /* @__PURE__ */ h(
          "rect",
          {
            x: m.rect[0],
            y: m.rect[1],
            width: m.rect[2] - m.rect[0],
            height: m.rect[3] - m.rect[1],
            fill: sn(m.fill)
          },
          `${m.block}:${y}`
        )),
        e.tables.flatMap((m) => [
          ...(m.cover ? [m.cover] : []).map((y) => /* @__PURE__ */ h("rect", { x: y.rect[0], y: y.rect[1], width: y.rect[2] - y.rect[0], height: y.rect[3] - y.rect[1], fill: sn(y.fill) }, `${m.id}:cover`)),
          ...m.rules.map((y, b) => /* @__PURE__ */ h("rect", { x: y.rect[0], y: y.rect[1], width: y.rect[2] - y.rect[0], height: y.rect[3] - y.rect[1], fill: sn(y.fill) }, `${m.id}:rule:${b}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((m) => m.blocks)].map((m, y) => {
          const b = sn(m.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${p ? " is-arriving" : ""}`,
              "data-html-block": m.id,
              fill: b,
              fontSize: m.fontSize,
              fontWeight: m.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": y, color: b },
              children: m.lines.map((w, k) => /* @__PURE__ */ $("g", { className: "reader-layout-line", style: { "--l": k }, children: [
                l ? Ep(w, l).map(([S, P], T) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: S,
                    y: w.baseline - m.fontSize * 0.9,
                    width: P - S,
                    height: m.fontSize * 1.2,
                    rx: m.fontSize * 0.15
                  },
                  `find:${T}`
                )) : null,
                w.items.map((S, P) => {
                  const T = `${k}:${P}`;
                  if ("tex" in S) {
                    const R = d.get(S.tex);
                    if (!R) return null;
                    const M = Ad(S, w.baseline, m.fontSize);
                    return /* @__PURE__ */ h(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: S.x,
                        y: M.y,
                        width: M.width,
                        height: M.height,
                        viewBox: R.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": S.tex,
                        "data-baseline": w.baseline,
                        onClick: g,
                        dangerouslySetInnerHTML: { __html: R.inner }
                      },
                      T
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
                    T
                  );
                }),
                c ? xp(w, c).map(({ mark: S, x0: P, x1: T }, R) => /* @__PURE__ */ $(
                  "g",
                  {
                    className: S.className,
                    ...S.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: P, y: w.baseline - m.fontSize * 0.9, width: T - P, height: m.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: P, x2: T, y1: w.baseline + m.fontSize * 0.18, y2: w.baseline + m.fontSize * 0.18 })
                    ]
                  },
                  `mark:${R}`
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
function Ep(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Ho(e), o = r.toLowerCase(), s = [];
  for (let a = o.indexOf(n); a >= 0; a = o.indexOf(n, a + n.length))
    s.push(kl(e, a, a + n.length));
  return s;
}
function Ho(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function kl(e, t, n) {
  const { starts: r } = Ho(e), o = (a) => {
    const i = e.items[a + 1], l = e.items[a];
    return i ? i.x : Math.max(e.x + e.width, l.x);
  }, s = (a) => {
    let i = 0;
    for (let l = 0; l < r.length; l += 1) r[l] <= a && (i = l);
    return i;
  };
  return [e.items[s(t)].x, o(s(Math.max(t, n - 1)))];
}
function xp(e, t) {
  if (!e.items.length) return [];
  const { text: n } = Ho(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, s] = kl(e, r.start, r.end);
    return { mark: r, x0: o, x1: s };
  });
}
function Uo({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: s, charRise: a, backgroundPdf: i, findTerm: l, textMarks: c, coverWhileLoading: u = !1 }) {
  var w;
  const [d, f] = _(null), p = e.pages.has(t);
  D(() => {
    if (!p) return;
    let k = !0;
    return e.loadPage(t).then((S) => {
      k && f({ source: e, page: t, data: S });
    }), () => {
      k = !1;
    };
  }, [e, t, p]);
  const v = K(() => new Map(e.fonts.flatMap((k) => k.key ? [[k.key, k.family]] : [])), [e]), g = K(() => (k) => e.loadMath(k), [e]);
  if (!p) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const y = d.data;
  if (!y) return null;
  const b = ((w = e.background) == null ? void 0 : w.pageFor(t)) ?? null;
  return /* @__PURE__ */ $(Re, { children: [
    i && b ? /* @__PURE__ */ h(_n, { pdf: i, page: b, region: ur, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      Tp,
      {
        page: y,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: s,
        charRise: a,
        loadMath: g,
        fontByKey: v,
        findTerm: l,
        textMarks: c
      }
    )
  ] });
}
const Sl = tn(null), Tl = tn(null);
function Pp({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(Sl.Provider, { value: e, children: /* @__PURE__ */ h(Tl.Provider, { value: t, children: n }) });
}
function nt() {
  return xt(Sl);
}
function dr() {
  return xt(Tl);
}
const El = 1.414;
function Mp({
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
  onHoverRegion: v,
  liveTranslationLayout: g,
  liveTranslationPage: m,
  showLiveTranslation: y = r === "source",
  liveTranslationMissing: b = !1
}) {
  var be, fe;
  const w = nt(), k = w == null ? void 0 : w.revisedBlocks, S = w == null ? void 0 : w.blockEdit, P = S == null ? void 0 : S.pendingEdits, T = w == null ? void 0 : w.editBlock, R = (w == null ? void 0 : w.findTerm) || "", M = r === "translated" ? "translated" : w != null && w.compareVersion ? "compare" : "source", C = r === "translated" ? (w == null ? void 0 : w.translatedLayout) ?? null : null, x = !!(C != null && C.source.pages.has(e)), E = w == null ? void 0 : w.textMarks, A = K(
    () => E ? ({ str: j }) => cm(j, E(j), R) : R ? ({ str: j }) => mn(j, R) : void 0,
    [R, E]
  ), O = I(l ?? El), [F, U] = _(O.current);
  D(() => {
    l != null && Math.abs(l - O.current) >= 1e-3 && (O.current = l, U(l));
  }, [l]);
  const ne = I(u);
  ne.current = u;
  const Z = I(null), ee = I((j) => {
    var Q;
    Z.current = j, (Q = ne.current) == null || Q.call(ne, j);
  }).current, re = I(null), pe = I(`${t}@${n}`);
  Oe(() => {
    const j = `${t}@${n}`;
    pe.current !== j && (pe.current = j, o && Ip(Z.current, re.current));
  }, [o, n, t]), D(() => {
    o || Er(re.current);
  }, [o]), D(() => () => Er(re.current), []);
  const Y = Math.max(120, Math.floor(t * F)), ve = Math.max(Y, Math.ceil(a || 0)), se = ut(d, t, Y), te = K(
    () => Pm(f, t, Y),
    [Y, f, t]
  ), [J, Ee] = _(null), me = typeof v == "function", ge = me ? p ?? null : J, ce = (j) => {
    me ? j !== (p ?? null) && (v == null || v(j)) : Ee((Q) => Q === j ? Q : j);
  }, H = K(
    () => te.find((j) => j.itemId === ge) || null,
    [ge, te]
  ), B = r === "translated" && ((be = S == null ? void 0 : S.target) == null ? void 0 : be.itemId) || "", N = K(
    () => B && te.find((j) => j.itemId === B) || null,
    [B, te]
  ), q = ap(Z, o ? H : null, te, t), ie = (j) => {
    var we, Ae, xe, Be;
    if (j.pointerType === "touch") return;
    if (w != null && w.pointerTaken) {
      ce(null);
      return;
    }
    if (j.buttons !== 0) {
      ce(null);
      return;
    }
    if ((Ae = (we = j.target) == null ? void 0 : we.closest) != null && Ae.call(we, `.${fl}`) || (Be = (xe = j.target) == null ? void 0 : xe.closest) != null && Be.call(xe, `.${gl}`)) return;
    const Q = j.currentTarget.getBoundingClientRect(), he = j.clientX - Q.left, Te = j.clientY - Q.top;
    if (rp(q, he, Te)) return;
    const le = Xs(te, he, Te);
    ce((le == null ? void 0 : le.itemId) || null);
  }, ue = (j) => {
    if (j.pointerType === "mouse") return;
    const Q = j.currentTarget.getBoundingClientRect(), he = Xs(
      te,
      j.clientX - Q.left,
      j.clientY - Q.top
    );
    ce((he == null ? void 0 : he.itemId) || null);
  }, oe = (j) => {
    !Number.isFinite(j) || j <= 0 || Math.abs(O.current - j) < 1e-3 || (O.current = j, U(j), c == null || c(e, j));
  };
  return /* @__PURE__ */ $(
    "div",
    {
      ref: ee,
      [Le]: e,
      [_e]: r,
      [cr]: Y,
      className: Co,
      onPointerMoveCapture: ie,
      onPointerDown: ue,
      onDoubleClick: (j) => {
        const Q = w == null ? void 0 : w.zoomBlock;
        !Q || w != null && w.pointerTaken || !H || Ye(H.highlight.region) === "figure" && (j.preventDefault(), Q(H.itemId));
      },
      onPointerLeave: (j) => {
        j.pointerType === "mouse" && ce(null);
      },
      style: {
        width: t,
        height: ve,
        minHeight: ve
      },
      children: [
        o ? /* @__PURE__ */ h(
          eu,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: s && !x,
            customTextRenderer: A,
            renderAnnotationLayer: !1,
            className: Ki,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: nr,
                style: { width: t, height: Y }
              }
            ),
            onLoadSuccess: (j) => {
              try {
                const Q = j.getViewport({ scale: 1 });
                if (Q.width > 0) {
                  const he = Q.height / Q.width;
                  oe(he);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              Er(re.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: nr,
            style: { width: t, height: Y },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ h("div", { ref: re, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        se ? /* @__PURE__ */ h(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: se,
            "aria-hidden": "true"
          }
        ) : null,
        o && s && y ? /* @__PURE__ */ h(
          Xm,
          {
            layoutPage: g,
            pageState: m,
            width: t,
            height: Y
          }
        ) : null,
        o && y && b ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (P != null && P.size) ? /* @__PURE__ */ h(Jm, { targets: te, edits: P, width: t, excludeId: N == null ? void 0 : N.itemId }) : null,
        o && N && S ? /* @__PURE__ */ h(
          cp,
          {
            target: N,
            page: { width: t, height: Y },
            edit: S,
            showSource: !!(w != null && w.editShowsSource),
            regions: w == null ? void 0 : w.regions,
            jumpToBlock: w == null ? void 0 : w.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (k != null && k.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: te.filter((j) => k.has(j.itemId)).map((j) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": j.itemId,
            style: { left: j.rect.left, top: j.rect.top, height: j.rect.height }
          },
          j.itemId
        )) }) : null,
        o && C && x ? /* @__PURE__ */ h(
          Uo,
          {
            source: C.source,
            page: e,
            width: t,
            height: Y,
            fontFamily: C.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: R,
            textMarks: E,
            coverWhileLoading: !0
          }
        ) : null,
        (fe = w == null ? void 0 : w.pageLayers) == null ? void 0 : fe.map((j) => /* @__PURE__ */ h(ir, { children: j.render({ page: e, width: t, height: Y, pane: M, active: o }) }, j.id)),
        /* @__PURE__ */ h(
          Om,
          {
            target: o && !(w != null && w.pointerTaken) && (H == null ? void 0 : H.itemId) !== (N == null ? void 0 : N.itemId) ? H : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: H && (k == null ? void 0 : k.get(H.itemId)) || 0,
            onEdit: T,
            onZoom: w == null ? void 0 : w.zoomBlock,
            frameRect: q == null ? void 0 : q.rect,
            placement: q == null ? void 0 : q.placement,
            tailTop: q == null ? void 0 : q.tailTop
          }
        )
      ]
    }
  );
}
const Rp = en(Mp);
function Ip(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function Er(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const xr = 5, Ap = "120% 0px", Np = 120, _p = "25% 0px";
let Qs = 1;
const ea = /* @__PURE__ */ new WeakMap();
function Lp(e) {
  if (!e) return 0;
  const t = ea.get(e);
  if (t) return t;
  const n = Qs;
  return Qs += 1, ea.set(e, n), n;
}
function Cp() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const $p = Zc(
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
    onDocument: v,
    onMissingPart: g,
    onLoadError: m,
    onNumPagesChange: y,
    activeRegion: b = null,
    regions: w = [],
    readerMetadata: k = null,
    hoveredRegionId: S = null,
    onHoverRegion: P,
    liveTranslation: T,
    showLiveTranslation: R = t === "source",
    liveTranslationPendingLabel: M = "",
    paneAction: C
  }, x) {
    $i();
    const { file: E, loading: A, error: O } = dd(n, r), F = `${n}\0${Lp(E)}`, U = I(F);
    U.current = F;
    const [ne, Z] = _(null), ee = K(() => {
      const z = sd(E);
      if (!z) return null;
      if ("ranged" in z) {
        const V = Ci(z.ranged, {
          onFailure: () => Z({ identity: F, retry: V.retry })
        });
        return { range: V };
      }
      return z;
    }, [E, n]), re = (ne == null ? void 0 : ne.identity) === F ? ne : null, [pe, Y] = _(0), ve = pe > 0;
    D(() => {
      if (!(!re || !g))
        return g(t, { opened: ve, retry: () => {
          Z(null), re.retry();
        } }), () => g(t, null);
    }, [re, g, ve, t]);
    const [se, te] = _(""), [J, Ee] = _(null), [me, ge] = _(480), ce = I(null), H = I(0), B = K(() => Cp(), []), N = K(() => ({
      cMapUrl: Zt().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: Zt().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Li,
      disableAutoFetch: !0
    }), []);
    bo(x, () => J, [J]), D(() => {
      const z = (ae) => {
        H.current = ae, ge(ae);
      }, V = (ae) => {
        const Me = df(ae, H.current);
        if (Me !== "ignore") {
          if (ce.current && clearTimeout(ce.current), Me === "immediate") {
            z(ae);
            return;
          }
          ce.current = setTimeout(() => z(ae), Ji);
        }
      }, G = !!(l && l >= 80);
      V(G ? l : (i == null ? void 0 : i.clientWidth) || 0);
      const Se = !G && i && typeof ResizeObserver < "u" ? new ResizeObserver((ae) => {
        var Me, De;
        V(((De = (Me = ae[0]) == null ? void 0 : Me.contentRect) == null ? void 0 : De.width) ?? i.clientWidth);
      }) : null;
      return Se && i && Se.observe(i), () => {
        Se == null || Se.disconnect(), ce.current && clearTimeout(ce.current);
      };
    }, [l, i, s]);
    const q = K(
      () => lf(me, o),
      [me, o]
    ), [ie, ue] = _(() => /* @__PURE__ */ new Map()), [oe, be] = _(() => /* @__PURE__ */ new Set()), [fe, j] = _(() => /* @__PURE__ */ new Set()), Q = I(/* @__PURE__ */ new Map()), he = I(null), Te = I(null), [le, we] = _(() => /* @__PURE__ */ new Set()), Ae = I(/* @__PURE__ */ new Map()), xe = L((z, V) => {
      ue((G) => {
        if (G.get(z) === V) return G;
        const de = new Map(G);
        return de.set(z, V), de;
      });
    }, []), Be = L((z, V) => {
      const G = Q.current, de = G.get(z), Se = [he.current, Te.current];
      if (de)
        for (const ae of Se)
          try {
            ae == null || ae.unobserve(de);
          } catch {
          }
      if (V) {
        G.set(z, V);
        for (const ae of Se)
          try {
            ae == null || ae.observe(V);
          } catch {
          }
      } else
        G.delete(z);
    }, []), Pe = I(/* @__PURE__ */ new Map()), Ve = L((z) => {
      const V = Pe.current;
      let G = V.get(z);
      return G || (G = (de) => Be(z, de), V.set(z, G)), G;
    }, [Be]);
    D(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = Ae.current, V = new IntersectionObserver(
        (G) => {
          const de = [], Se = [];
          for (const ae of G) {
            const Me = ae.target, De = or(Me);
            Number.isFinite(De) && (ae.isIntersecting ? de : Se).push(De);
          }
          if ((de.length || Se.length) && be((ae) => {
            let Me = null;
            for (const De of de)
              ae.has(De) || (Me = Me || new Set(ae), Me.add(De));
            for (const De of Se)
              ae.has(De) && (Me = Me || new Set(ae), Me.delete(De));
            return Me || ae;
          }), de.length) {
            for (const ae of de) {
              const Me = z.get(ae);
              Me && (clearTimeout(Me), z.delete(ae));
            }
            j((ae) => {
              let Me = null;
              for (const De of de)
                ae.has(De) || (Me = Me || new Set(ae), Me.add(De));
              return Me || ae;
            });
          }
          for (const ae of Se)
            z.has(ae) || z.set(ae, setTimeout(() => {
              z.delete(ae), j((Me) => {
                if (!Me.has(ae)) return Me;
                const De = new Set(Me);
                return De.delete(ae), De;
              });
            }, Np));
        },
        { root: i, rootMargin: Ap, threshold: 0 }
      );
      he.current = V;
      for (const G of Q.current.values())
        try {
          V.observe(G);
        } catch {
        }
      return () => {
        V.disconnect(), he.current === V && (he.current = null);
        for (const G of z.values()) clearTimeout(G);
        z.clear();
      };
    }, [i]), D(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = new IntersectionObserver(
        (V) => {
          we((G) => {
            let de = null;
            for (const Se of V) {
              const ae = or(Se.target);
              !Number.isFinite(ae) || Se.isIntersecting === G.has(ae) || (de = de || new Set(G), Se.isIntersecting ? de.add(ae) : de.delete(ae));
            }
            return de || G;
          });
        },
        { root: i, rootMargin: _p, threshold: 0 }
      );
      Te.current = z;
      for (const V of Q.current.values())
        try {
          z.observe(V);
        } catch {
        }
      return () => {
        z.disconnect(), Te.current === z && (Te.current = null);
      };
    }, [i]);
    const ot = !!i && typeof IntersectionObserver < "u";
    Oe(() => {
      Y(0), te(""), be(/* @__PURE__ */ new Set()), j(/* @__PURE__ */ new Set()), ue(/* @__PURE__ */ new Map()), Q.current.clear();
      const z = Ae.current;
      for (const V of z.values()) clearTimeout(V);
      z.clear(), y == null || y(0, t);
    }, [F, y, t]);
    const Qe = L(
      (z) => {
        if (U.current !== F) return;
        const V = z.numPages;
        Y(V), te(""), y == null || y(V, t), f == null || f({ numPages: V, pane: t }), v && typeof z.getPage == "function" && v(z, t), p && typeof z.getOutline == "function" && Yh(z).then((G) => {
          U.current === F && p(G, t);
        }, () => {
        });
      },
      [F, f, p, v, y, t]
    ), dt = L(
      (z) => {
        if (U.current !== F) return;
        const V = (z == null ? void 0 : z.message) || "PDF 解析失败";
        te(V), Y(0), y == null || y(0, t), m == null || m(z, t);
      },
      [F, m, y, t]
    ), Fe = K(
      () => pe > 0 ? Array.from({ length: pe }, (z, V) => V + 1) : [],
      [pe]
    );
    D(() => {
      typeof IntersectionObserver < "u" || j(new Set(Fe));
    }, [Fe]);
    const We = K(
      () => ct(b, k, t),
      [b, k, t]
    ), Ke = K(() => {
      const z = /* @__PURE__ */ new Map();
      for (const V of w) {
        const G = ct(V, k, t);
        if (!G) continue;
        const de = z.get(G.box.page) || [];
        de.push(G), z.set(G.box.page, de);
      }
      return z;
    }, [t, k, w]), Xe = K(() => {
      const z = /* @__PURE__ */ new Set();
      if (!S) return z;
      for (const [V, G] of Ke)
        G.some((de) => de.itemId === S) && z.add(V);
      return z;
    }, [S, Ke]), ye = K(() => {
      if (pe === 0) return /* @__PURE__ */ new Set();
      if (!s) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Fe);
      if (oe.size === 0) {
        const de = Math.min(pe, xr * 2 + 1);
        return new Set(Array.from({ length: de }, (Se, ae) => ae + 1));
      }
      const V = /* @__PURE__ */ new Set(), G = c === "off" ? xr : xr * 2;
      for (const de of oe)
        for (let Se = -G; Se <= G; Se++) {
          const ae = de + Se;
          ae >= 1 && ae <= pe && V.add(ae);
        }
      return V;
    }, [pe, Fe, i, s, oe, c]), zt = !n || !!O || !!se, W = n && (O || se) || a;
    return /* @__PURE__ */ $(
      "section",
      {
        ref: Ee,
        className: `reader-panel ${rn}${s ? "" : " is-hidden"}`,
        [_e]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": s ? "true" : "false",
        "data-live-translation-status": (T == null ? void 0 : T.jobStatus) || void 0,
        "aria-hidden": s ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          C ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: C }) : null,
          M ? /* @__PURE__ */ $("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: M })
          ] }) : null,
          zt && !A ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: W }) : null,
          A ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          ee && !O ? /* @__PURE__ */ h(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": c === "off" ? void 0 : c,
              style: c === "off" ? void 0 : { "--reader-spread-page-width": `${q}px` },
              children: /* @__PURE__ */ h(
                tu,
                {
                  file: ee,
                  loading: null,
                  error: null,
                  options: N,
                  onLoadSuccess: Qe,
                  onLoadError: dt,
                  className: "reader-react-pdf-document",
                  children: Fe.map((z) => {
                    if (ye.has(z))
                      return /* @__PURE__ */ h(
                        Rp,
                        {
                          pane: t,
                          pageNumber: z,
                          width: q,
                          devicePixelRatio: B,
                          active: fe.has(z),
                          textLayer: !ot || le.has(z),
                          syncedMinHeight: (u == null ? void 0 : u.get(z)) || 0,
                          onMetrics: d,
                          cachedAspect: ie.get(z),
                          onAspectChange: xe,
                          sentinelRef: Ve(z),
                          regionHighlight: (We == null ? void 0 : We.box.page) === z ? We : null,
                          regionTargets: Ke.get(z),
                          hoveredRegionId: S && Xe.has(z) ? S : null,
                          onHoverRegion: P,
                          liveTranslationLayout: T == null ? void 0 : T.layoutByPage.get(z - 1),
                          liveTranslationPage: T == null ? void 0 : T.pagesByPage.get(z - 1),
                          showLiveTranslation: R,
                          liveTranslationMissing: vh(T, z - 1)
                        },
                        `${t}-${z}`
                      );
                    const G = ie.get(z) ?? El, de = Math.max(120, Math.floor(q * G)), Se = Math.max(de, Math.ceil((u == null ? void 0 : u.get(z)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: Ve(z),
                        [Le]: z,
                        [_e]: t,
                        [cr]: de,
                        className: `${Co} is-placeholder`,
                        style: {
                          width: q,
                          height: Se,
                          minHeight: Se
                        },
                        children: /* @__PURE__ */ h(
                          "div",
                          {
                            className: nr,
                            style: { width: q, height: de },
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
), ta = en($p), Dp = 2e3, Op = 6, Fp = 500, na = "reader-react-resizing";
function zp(e, t) {
  const n = I(null), r = I(null);
  Oe(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const s = r.current;
    s == null || s.stop();
    let a = s ? { pane: s.pane, progress: s.progress, started: s.started } : null;
    if (!a) {
      const k = Bp(e), S = Vt(e, k);
      if (!S) return;
      a = { pane: k, progress: S, started: performance.now() };
    }
    const { pane: i, progress: l, started: c } = a;
    let u = 0, d = null, f = e.scrollHeight, p = f, v = 0, g = c;
    const m = /* @__PURE__ */ new WeakMap(), y = typeof ResizeObserver > "u" ? null : new ResizeObserver((k) => {
      let S = !1;
      for (const P of k) {
        const T = Math.round(P.contentRect.height);
        m.has(P.target) && m.get(P.target) !== T && (S = !0), m.set(P.target, T);
      }
      S && Nt(e, l, "auto", i);
    }), b = () => {
      var k;
      d && clearTimeout(d), cancelAnimationFrame(u), y == null || y.disconnect(), e.classList.remove(na);
      for (const S of ra) e.removeEventListener(S, b);
      ((k = r.current) == null ? void 0 : k.stop) === b && (r.current = null);
    }, w = () => {
      Nt(e, l, "auto", i);
      const k = e.scrollHeight;
      v = k === p ? v + 1 : 0, p = k;
      const S = performance.now() - g;
      v >= Op && (k !== f || S > Fp) || S > Dp ? b() : u = requestAnimationFrame(w);
    };
    for (const k of ra) e.addEventListener(k, b, { passive: !0 });
    for (const k of Array.from(e.children)) y == null || y.observe(k);
    e.classList.add(na), r.current = { ...a, stop: b }, d = setTimeout(() => {
      d = null, g = performance.now(), f = e.scrollHeight, p = f, v = 0, u = requestAnimationFrame(w);
    }, Ji);
  }, [e, t]), D(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function Bp(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Le}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(_e) || null;
  }
  return null;
}
const ra = ["wheel", "touchstart", "keydown", "pointerdown"], Hp = 3;
function xl(e, t) {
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
      if (Math.hypot(c, u) < Hp) return;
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
function Up(e) {
  D(() => {
    if (e)
      return xl(e, (t) => {
        var s;
        const n = ((s = t.closest) == null ? void 0 : s.call(t, `.${rn}`)) ?? null, r = { top: e.scrollTop, left: (n == null ? void 0 : n.scrollLeft) ?? 0 }, o = t.closest("[data-ink-active]");
        return {
          cursor: o ? getComputedStyle(o).cursor : "grabbing",
          move: (a, i) => {
            e.scrollTop = r.top - i, n && (n.scrollLeft = r.left - a);
          }
        };
      });
  }, [e]);
}
function jp(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function Wp(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(rn)) && ((n = e.hasAttribute) != null && n.call(e, _e)));
}
function Kp(e, t) {
  D(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const s = o.target;
      if (!Wp(s) || s.classList.contains("is-hidden")) return;
      if (n.has(s)) {
        n.delete(s);
        return;
      }
      const a = Array.from(e.querySelectorAll(`.${rn}[${_e}]`));
      for (const i of a) {
        if (i === s || i.classList.contains("is-hidden")) continue;
        const l = jp(s, i);
        if (l === null || Math.abs(i.scrollLeft - l) < 1) continue;
        const c = i.scrollLeft;
        i.scrollLeft = l, Math.abs(i.scrollLeft - c) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function qp(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: s } = e, a = o - r;
  if (!(t > 0) || !(r > 0) || a <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), l = t - i, c = Math.min(1, Math.max(0, s / a));
  return { size: i, offset: l * c };
}
function Vp(e, t, n, r) {
  const o = t - n, s = e.scrollWidth - e.width;
  return o <= 0 || s <= 0 ? 0 : r * s / o;
}
const oa = 12;
function jo(e) {
  return Array.from(e.querySelectorAll(`.${rn}[${_e}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function Xp(e) {
  const t = e.getBoundingClientRect();
  return jo(e).map((n) => {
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
function Yp(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function Jp(e, t) {
  return e ? jo(e).find((n) => n.getAttribute(_e) === t) ?? null : null;
}
function Gp({ shellEl: e }) {
  const [t, n] = _([]), r = I(0), o = L(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const a = Xp(e);
      n((i) => Yp(i, a) ? i : a);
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
        for (const d of jo(e))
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
  return s.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: s.map((a) => /* @__PURE__ */ h(Zp, { metrics: a, shellEl: e }, a.pane)) }) : null;
}
function Zp({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - oa * 2), r = qp(e, n), o = I(null);
  if (!r) return null;
  const s = (f) => {
    const p = Jp(t, e.pane);
    p && (p.scrollLeft = f);
  }, a = (f) => {
    var p, v;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (v = (p = f.currentTarget).setPointerCapture) == null || v.call(p, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const p = o.current;
    !p || p.pointerId !== f.pointerId || s(p.startScroll + Vp(e, n, r.size, f.clientX - p.startX));
  }, l = (f) => {
    var p, v, g;
    ((p = o.current) == null ? void 0 : p.pointerId) === f.pointerId && (o.current = null, (g = (v = f.currentTarget).releasePointerCapture) == null || g.call(v, f.pointerId));
  }, c = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const p = f.currentTarget.getBoundingClientRect(), v = f.clientX - p.left, g = e.width * 0.8;
    s(e.scrollLeft + (v < r.offset ? -g : g));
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
      style: { left: e.left + oa, width: n },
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
function Pl(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Qp(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function eg({ compare: e, onDone: t }) {
  return /* @__PURE__ */ $("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ h("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ h("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var a;
      const r = n.versionId === e.readingVersionId, o = ((a = e.compared) == null ? void 0 : a.versionId) === n.versionId, s = e.loading === n.versionId;
      return /* @__PURE__ */ h("li", { children: /* @__PURE__ */ $(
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-name", children: n.name }),
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: Pl(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(So, { size: 14, "aria-hidden": !0 }) : null,
            s ? /* @__PURE__ */ h(wu, { size: 14, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ h("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ $("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ $(
        X,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ h(vi, { size: 13, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ $(
        X,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ h(vu, { size: 13, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function sa({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = Qp(t), s = [e === "compare" ? "对比" : "正在读", r, Pl(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ $("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: s })
  ] });
}
function tg({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = _({ source: null, translated: null });
  return Oe(() => {
    if (!e) return;
    const s = () => {
      const i = e.getBoundingClientRect(), l = (c) => {
        const u = e.querySelector(`[${_e}="${c}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: l("source"), translated: l("translated") });
    };
    s();
    const a = typeof ResizeObserver > "u" ? null : new ResizeObserver(s);
    return a == null || a.observe(e), e.querySelectorAll(`[${_e}]`).forEach((i) => a == null ? void 0 : a.observe(i)), window.addEventListener("resize", s), e.addEventListener("scroll", s, { passive: !0 }), () => {
      a == null || a.disconnect(), window.removeEventListener("resize", s), e.removeEventListener("scroll", s);
    };
  }, [e]), /* @__PURE__ */ $("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(sa, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(sa, { role: "reading", ...n }) }) : null
  ] });
}
const ng = () => () => {
}, aa = () => null;
function rg({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: s = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function og(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function sg(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function ag(e) {
  const t = nt(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: s,
    paneComposition: a
  } = e, i = (a == null ? void 0 : a.visibleMode) ?? e.mode ?? "compare", l = (a == null ? void 0 : a.compareMode) ?? e.compareMode ?? i === "compare", c = (a == null ? void 0 : a.showSource) ?? e.showSource ?? !0, u = (a == null ? void 0 : a.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (a == null ? void 0 : a.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), p = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, v = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Nn, g = l ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", m = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, y = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), b = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, w = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, k = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, S = (t == null ? void 0 : t.compareVersion) ?? null, P = (S == null ? void 0 : S.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", T = (t == null ? void 0 : t.translatedLayout) ?? null, R = T ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", M = S ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, C = T ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, x = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), E = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), A = t == null ? void 0 : t.onPdfOutline, O = t == null ? void 0 : t.onPdfDocument, F = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), U = e.regions ?? (t == null ? void 0 : t.regions) ?? [], ne = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), Z = (t == null ? void 0 : t.regionHover) ?? null, [ee, re] = _(null), pe = Dt(
    Z ? Z.subscribe : ng,
    Z ? () => Z.get().itemId : aa,
    Z ? () => Z.get().itemId : aa
  ), Y = Z ? pe : ee, ve = L((H) => {
    Z ? Z.set(H, "pdf") : re(H);
  }, [Z]), se = rg({
    mode: i,
    compareMode: l,
    showSource: c,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), J = Number.isFinite(m) && m > 0 ? og(
    m,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !se.compareMode && g === "off",
    typeof document > "u" ? m * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  zp(p, J), Kp(p, se.compareMode), Up(p);
  const [Ee, me] = _({}), ge = L((H, B) => {
    me((N) => ({ ...N, [H]: B }));
  }, []), ce = [se.showSource && Ee.source, se.showTranslated && Ee.translated].filter((H) => !!H);
  return /* @__PURE__ */ $(Re, { children: [
    /* @__PURE__ */ $(
      "div",
      {
        ref: f,
        className: Wi,
        "data-reader-region-count": U.length,
        "data-reader-structured-region-count": U.filter(wi).length,
        "data-reader-metadata-ready": ne ? "true" : "false",
        children: [
          /* @__PURE__ */ $(
            "main",
            {
              className: `${ji} reader-mode-${se.mode}`,
              "data-reader-mode": se.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                b ? /* @__PURE__ */ h(
                  ta,
                  {
                    pane: "source",
                    url: P,
                    preloadedFile: M,
                    userZoom: v,
                    visible: se.showSource,
                    scrollRoot: p,
                    pageWidthOverride: J,
                    spread: g,
                    rowHeights: se.compareMode ? y : void 0,
                    onMetrics: x,
                    emptyLabel: k ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: E,
                    onOutline: S ? void 0 : A,
                    onDocument: S ? void 0 : O,
                    onMissingPart: ge,
                    activeRegion: F,
                    regions: (S == null ? void 0 : S.regions) ?? U,
                    readerMetadata: ne,
                    hoveredRegionId: Y,
                    onHoverRegion: ve,
                    liveTranslation: d ? s : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? sg(s) : "",
                    paneAction: d && se.showTranslated ? /* @__PURE__ */ $(Re, { children: [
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
                  ta,
                  {
                    pane: "translated",
                    url: R,
                    preloadedFile: C,
                    userZoom: v,
                    visible: se.showTranslated,
                    scrollRoot: p,
                    pageWidthOverride: J,
                    spread: g,
                    rowHeights: se.compareMode ? y : void 0,
                    onMetrics: x,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: E,
                    onOutline: T ? void 0 : A,
                    onDocument: T ? void 0 : O,
                    onMissingPart: ge,
                    activeRegion: F,
                    regions: U,
                    readerMetadata: ne,
                    hoveredRegionId: Y,
                    onHoverRegion: ve,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  T ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ h(Gp, { shellEl: p }),
          S ? /* @__PURE__ */ h(tg, { shellEl: p, left: S.left, right: S.right }) : null
        ]
      }
    ),
    ce.length ? /* @__PURE__ */ $("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ h("span", { children: ce.every((H) => H.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ h(X, { variant: "ghost", size: "sm", onClick: () => ce.forEach((H) => H.retry()), children: "重试" })
    ] }) : null
  ] });
}
const ig = 72, On = 1500, lg = 2e3, cg = 1200;
function ug(e, t) {
  return e - t < ig;
}
function dg(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function fg(e, t) {
  const [n, r] = _(!0), o = I(null), s = I(!1), a = I(!1), i = L(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), l = L((u) => {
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
      S.pointerType !== "touch" && (ug(S.clientY, d) ? s.current || (s.current = !0, i(), r(!0)) : s.current && (s.current = !1, l(On)));
    }, v = () => {
      s.current && (s.current = !1, l(On));
    }, g = (S) => {
      a.current = S.target instanceof Element && dg(S.target), a.current && (i(), r(!0));
    }, m = (S) => {
      var R;
      const P = S.relatedTarget;
      if (P instanceof Node && ((R = e.current) != null && R.contains(P))) return;
      const T = a.current;
      a.current = !1, T && !s.current && l(On);
    }, y = () => {
      s.current || (r(!0), l(On));
    }, b = () => {
      a.current = !1;
    }, w = e.current;
    return l(lg), w == null || w.addEventListener("focusin", g), w == null || w.addEventListener("focusout", m), w == null || w.addEventListener("pointerdown", b), u.addEventListener("scroll", y, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", p, { passive: !0 }), u.addEventListener("pointerleave", v), window.addEventListener("resize", f), () => {
      i(), w == null || w.removeEventListener("focusin", g), w == null || w.removeEventListener("focusout", m), w == null || w.removeEventListener("pointerdown", b), u.removeEventListener("scroll", y, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", p), u.removeEventListener("pointerleave", v), window.removeEventListener("resize", f);
    };
  }, [e, i, l]);
  const c = I(t);
  return D(() => {
    c.current !== t && (c.current = t, !s.current && (r(!0), l(cg)));
  }, [t, l]), n;
}
const hg = [
  { id: "source", label: "原文", Icon: ki },
  { id: "compare", label: "对照", Icon: Eo },
  { id: "translated", label: "译文", Icon: Si }
];
function mg(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function pg(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function gg(e) {
  const t = nt(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: s = null,
    completion: a = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, l = s ? mg(s.state) : "", c = I(null), u = fg(c, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ $("header", { className: "reader-workspace-bar", ref: c, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ $("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: hg.map(({ id: d, label: f, Icon: p }) => {
          const v = n === d, g = pg({
            id: d,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!s
          });
          return /* @__PURE__ */ $(ir, { children: [
            /* @__PURE__ */ h(
              "button",
              {
                type: "button",
                className: `reader-workspace-tab${v ? " is-active" : ""}`,
                role: "tab",
                "aria-selected": v,
                "aria-label": f,
                title: g ? `${f} 需要文档任务` : f,
                disabled: g,
                onClick: () => o(d),
                children: /* @__PURE__ */ h(p, { ...Ne, "aria-hidden": !0 })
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
              title: s.state.error || `${l}，${s.visible ? "点一下看原文" : "点一下叠上译文"}`,
              onClick: s.onToggle,
              children: [
                /* @__PURE__ */ h(ku, { ...Ne, "aria-hidden": !0 }),
                /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: l })
              ]
            }
          ),
          s.latestPage && s.onJumpToLatest && s.latestPage !== s.currentPage ? /* @__PURE__ */ $(
            X,
            {
              className: "reader-live-translation-toggle reader-live-jump",
              "aria-label": `跳到最新译好的第 ${s.latestPage} 页`,
              title: `跳到最新译好的第 ${s.latestPage} 页`,
              onClick: s.onJumpToLatest,
              children: [
                /* @__PURE__ */ h(Su, { ...Ne, "aria-hidden": !0 }),
                /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
              ]
            }
          ) : null
        ] }) : a ? /* @__PURE__ */ h("div", { className: "reader-live-strip", children: /* @__PURE__ */ $(
          X,
          {
            className: "reader-live-translation-toggle is-done",
            title: "翻译完成，左右对照看最终译文",
            onClick: a.onOpenCompare,
            children: [
              /* @__PURE__ */ h(Tu, { ...Ne, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const Ml = [];
function yg() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = Ml;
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
function ia(e, t) {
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
function bg(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function wg(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function vg(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function kg(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (s) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, s), [];
    }
  }) : null;
}
function Sg(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Tg(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function Eg(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const fr = tn(null), Rl = tn(null);
function xg({ api: e, store: t, children: n }) {
  const r = K(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(fr.Provider, { value: r, children: n });
}
function rt() {
  const e = xt(fr);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const Pg = () => () => {
}, la = () => Ml;
function Mg(e) {
  return Dt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Wo() {
  var t;
  const e = (t = xt(fr)) == null ? void 0 : t.store;
  return Dt((e == null ? void 0 : e.subscribe) ?? Pg, (e == null ? void 0 : e.getSnapshot) ?? la, (e == null ? void 0 : e.getSnapshot) ?? la);
}
function Mt(e) {
  var s;
  const t = (s = xt(fr)) == null ? void 0 : s.store, n = xt(Rl);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  D(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), D(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class Rg extends Qc {
  constructor() {
    super(...arguments);
    st(this, "state", { failed: !1 });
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
const Ig = en(function({ extensions: t }) {
  return /* @__PURE__ */ h(Re, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(Rg, { id: n, children: /* @__PURE__ */ h(Ag, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function Ag({ id: e, title: t, children: n }) {
  const r = K(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(Rl.Provider, { value: r, children: n });
}
function Ng({
  marks: e,
  page: t,
  height: n,
  onOpen: r
}) {
  const o = e.filter((s) => s.anchor.page === t);
  return o.length ? /* @__PURE__ */ h("div", { className: "reader-ask-marks", "aria-label": "这一页问过的地方", children: o.map((s) => {
    var i;
    const a = s.title || s.anchor.selection || s.anchor.sourceText || `第 ${t} 页`;
    return /* @__PURE__ */ h(
      X,
      {
        className: "reader-ask-mark",
        style: { top: Math.round((((i = s.anchor.point) == null ? void 0 : i.y) ?? 0) * n) },
        "aria-label": `打开在这里的提问：${a.slice(0, 40)}`,
        title: `在这里问过：${a.slice(0, 80)}`,
        onPointerDown: (l) => l.stopPropagation(),
        onClick: () => r(s),
        children: "?"
      },
      s.key
    );
  }) }) : null;
}
const Xt = "draft";
function Fn(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function Gr(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function _g({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = _([]), [s, a] = _(null), [i, l] = _(null), [c, u] = _(""), [d, f] = _({ status: "loading", message: "" }), [p, v] = _(0), g = L(() => v((C) => C + 1), []), m = I(t);
  m.current = t;
  const y = I(r);
  y.current = r, D(() => {
    if (o([]), a(null), l(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let C = !0;
    return e.list(t).then(
      (x) => {
        C && (o(Fn(x)), f({ status: "ready", message: "" }));
      },
      (x) => {
        if (!C) return;
        const E = x instanceof Error ? x.message : String(x);
        u(E), f({ status: "failed", message: E });
      }
    ), () => {
      C = !1;
    };
  }, [e, t, n, p]);
  const b = (C) => {
    throw u(C instanceof Error ? C.message : String(C)), C;
  }, w = L(async (C, x, E) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const A = await e.create({ documentId: t, anchor: C, body: x, ...E ? { source: E } : {} }).catch(b);
    return m.current === t && o((O) => Fn([...O.filter((F) => F.id !== A.id), A])), A;
  }, [e, t]), k = L(async (C, x) => {
    if (!e) return null;
    u("");
    const E = await e.update(t, C, { body: x }).catch(b);
    return m.current === t && o((A) => Fn(A.map((O) => O.id === E.id ? E : O))), E;
  }, [e, t]), S = L(async (C, x) => {
    if (e) {
      if (C === Xt) {
        if (!i) return;
        const E = await w(i, x);
        l(null), a({ id: E.id, editing: !1 });
        return;
      }
      await k(C, x), a({ id: C, editing: !1 });
    }
  }, [e, i, w, k]), P = L(async (C) => {
    if (C === Xt) {
      l(null), a(null);
      return;
    }
    e && (u(""), await e.remove(t, C).catch(b), o((x) => x.filter((E) => E.id !== C)), a((x) => (x == null ? void 0 : x.id) === C ? null : x));
  }, [e, t]), T = L(async (C, x) => {
    const E = y.current.find((O) => O.id === C);
    if (!e || !E) return;
    const A = (O) => o((F) => Fn(F.map((U) => U.id === C ? { ...U, anchor: O } : U)));
    u(""), A(x);
    try {
      await e.update(t, C, { anchor: x });
    } catch (O) {
      if (m.current !== t) return;
      A(E.anchor), u(`便签没挪成：${O instanceof Error ? O.message : String(O)}`);
    }
  }, [e, t]), R = L((C) => {
    l(C), a({ id: Xt, editing: !0 });
  }, []), M = L(() => {
    a(null), l(null);
  }, []);
  return K(
    () => ({
      enabled: !!e,
      notes: r,
      open: s,
      setOpen: a,
      draft: i,
      error: c,
      setError: u,
      load: d,
      reload: g,
      create: w,
      save: S,
      updateBody: k,
      move: T,
      remove: P,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: P,
      startDraft: R,
      close: M
    }),
    [e, r, s, i, c, d, g, w, S, k, T, P, R, M]
  );
}
const Lg = "retainpdf:reader:favorites:v1:", Cg = 500, Ko = 2e3;
function qo() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Il(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Lg}${t}` : "";
}
function $g(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, Ko), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function bn(e, t = qo()) {
  const n = Il(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), s = [];
    for (const a of Array.isArray(r) ? r : []) {
      const i = $g(a);
      i && !o.has(i.id) && (o.add(i.id), s.push(i));
    }
    return s;
  } catch {
    return [];
  }
}
const Zr = /* @__PURE__ */ new Set();
function Dg(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Zr.add(n), () => {
    Zr.delete(n);
  };
}
function Al(e, t, n) {
  const r = Il(e), o = t.slice(0, Cg);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...Zr]) s(e);
  return o;
}
function Og(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, Ko);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function Fg(e, t, { storage: n = qo(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Bg } = {}) {
  const s = bn(e, n), a = `${t.text || ""}`.trim().slice(0, Ko), i = Math.floor(Number(t.page));
  return !a || !Number.isFinite(i) || i < 1 || Og(s, a, i) ? s : Al(e, [{ id: o(), text: a, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...s], n);
}
function zg(e, t, n = qo()) {
  return Al(e, bn(e, n).filter((r) => r.id !== t), n);
}
function Bg() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function Hg(e) {
  const [t, n] = _(() => bn(e));
  D(() => (n(bn(e)), Dg(e, () => n(bn(e)))), [e]);
  const r = L(
    (s) => n(Fg(e, s)),
    [e]
  ), o = L((s) => n(zg(e, s)), [e]);
  return { favorites: t, add: r, remove: o };
}
const zn = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function Ug(e, t) {
  const [n, r] = _([]), [o, s] = _(""), [a, i] = _({ status: "loading", message: "" }), [l, c] = _(0), u = L(() => c((v) => v + 1), []), d = I(0);
  D(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let v = !1;
    return e.list(t).then(
      (g) => {
        v || (r(g), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (g) => {
        if (v) return;
        const m = (g == null ? void 0 : g.status) === 404;
        i(m ? { status: "ready", message: "" } : { status: "failed", message: zn(g) }), m || s(`高亮没读出来：${zn(g)}`);
      }
    ), () => {
      v = !0;
    };
  }, [e, t, l]), D(() => {
    if (!o) return;
    const v = setTimeout(() => s(""), 4e3);
    return () => clearTimeout(v);
  }, [o]);
  const f = L(async (v) => {
    if (!e || !t) return null;
    d.current += 1;
    const g = { ...v, id: `pending-${d.current}`, createdAt: "" };
    r((m) => [...m, g]);
    try {
      const m = await e.create(t, v);
      return r((y) => y.map((b) => b.id === g.id ? m : b)), m;
    } catch (m) {
      return r((y) => y.filter((b) => b.id !== g.id)), s(zn(m)), null;
    }
  }, [e, t]), p = L(async (v) => {
    if (!e || !t || v.startsWith("pending-")) return !1;
    let g;
    r((m) => (g = m.find((y) => y.id === v), m.filter((y) => y.id !== v)));
    try {
      return await e.remove(t, v), !0;
    } catch (m) {
      return (m == null ? void 0 : m.missing) === "highlight" ? !0 : (g && r((y) => [...y, g]), s(zn(m)), !1);
    }
  }, [e, t]);
  return K(() => ({ highlights: n, add: f, remove: p, error: o, load: a, reload: u }), [n, f, p, o, a, u]);
}
const wn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function Nl(e, t) {
  const n = wn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === wn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function _l(e) {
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
function jg({ highlights: e, notes: t, favorites: n = [] }) {
  var a;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var c;
    const l = t.find((u) => !r.has(u.id) && Nl(u, i)) ?? null;
    return l && r.add(l.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((c = i.rects[0]) == null ? void 0 : c.y) ?? 0,
      quote: wn(i.text),
      body: (l == null ? void 0 : l.body) ?? "",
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
    var l, c, u;
    return ((l = i.highlight) == null ? void 0 : l.createdAt) || ((c = i.note) == null ? void 0 : c.createdAt) || ((u = i.favorite) == null ? void 0 : u.createdAt) || "";
  };
  return o.sort((i, l) => i.page - l.page || i.y - l.y || s(i).localeCompare(s(l)));
}
function pT(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const s = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((a) => s.includes(a));
  });
}
function Wg(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function Kg(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function gT(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of Wg(e)) {
    n.push(`## 第 ${r} 页`);
    for (const s of o) n.push(Kg(s));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const yT = "page", qg = "retainpdf:reader:annotation-draft:v1:", ca = /* @__PURE__ */ new Map();
function Vg(e) {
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
function Xg(e) {
  const t = ca.get(e);
  if (t) return t;
  const n = `${qg}${e}:`, r = e ? Vg(n) : /* @__PURE__ */ new Map(), o = {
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
  return ca.set(e, o), o;
}
const Pr = (e, t) => e.trim() === t.trim();
function Yg({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: s, updateBody: a, removeNote: i }) {
  const [l, c] = _({}), [u, d] = _({}), f = Xg(e), p = I({ documentId: e, annotations: n, notesLoad: r });
  p.current = { documentId: e, annotations: n, notesLoad: r };
  const v = I(/* @__PURE__ */ new Map()), g = I(/* @__PURE__ */ new Map()), m = I(/* @__PURE__ */ new Map()), y = I(/* @__PURE__ */ new Set()), b = L((P) => {
    const { key: T } = P, R = () => g.current.has(T) ? g.current.get(T) : (p.current.annotations.find((E) => E.key === T) ?? P).note, M = async () => {
      const E = f.get(T);
      if (!E || y.current.has(T)) return;
      const A = R(), O = (A == null ? void 0 : A.body) ?? "";
      let F = E.text.trim(), U = !1;
      if (!(Pr(F, E.base) && !m.current.has(T)) && !Pr(F, O)) {
        if (O.trim() && !Pr(O, E.base) && O.trim() !== m.current.get(T) && (F = F ? `${O.trim()}

${F}` : O.trim(), U = !0), A)
          F ? g.current.set(T, await a(A.id, F)) : P.highlight && (await i(A), g.current.set(T, null));
        else if (F && P.highlight) {
          const { status: ee } = p.current.notesLoad;
          if (p.current.documentId === e && ee !== "ready") throw new Error(ee === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          g.current.set(T, await s(_l(P.highlight), F));
        }
        m.current.set(T, F);
      }
      const Z = f.get(T);
      Z && Z.text !== E.text ? f.set(T, { text: U ? `${F}

${Z.text}` : Z.text, base: F }) : f.set(T, null), U && d((ee) => ({ ...ee, [T]: (ee[T] ?? 0) + 1 }));
    }, C = (v.current.get(T) ?? Promise.resolve()).catch(() => {
    }).then(M).then(
      () => c((E) => {
        if (!(T in E)) return E;
        const { [T]: A, ...O } = E;
        return O;
      }),
      (E) => {
        throw c((A) => ({ ...A, [T]: E instanceof Error ? E.message : String(E) })), E;
      }
    );
    v.current.set(T, C);
    const x = () => {
      v.current.get(T) === C && (v.current.delete(T), g.current.delete(T));
    };
    return C.then(x, x), C;
  }, [e, f, s, a, i]), w = L(async (P) => {
    y.current.add(P.key);
    const T = v.current.get(P.key);
    if (!T) return P.note;
    let R = P.note;
    return await T.catch(() => {
    }).then(() => {
      g.current.has(P.key) && (R = g.current.get(P.key));
    }), R;
  }, []), k = L((P, T) => {
    if (!T) {
      y.current.delete(P);
      return;
    }
    f.set(P, null), c(({ [P]: R, ...M }) => M);
  }, [f]), S = t && o && r.status === "ready";
  return D(() => {
    if (S)
      for (const P of f.keys()) {
        const T = p.current.annotations.find((R) => R.key === P);
        T && b(T).catch(() => {
        });
      }
  }, [S, f]), K(() => ({ drafts: f, failures: l, merges: u, flush: b, close: w, closed: k }), [f, l, u, b, w, k]);
}
const Jg = 6e3;
function Gg(e) {
  const [t, n] = _(null), r = I(0), o = I(e);
  o.current = e, D(() => n(null), [e]), D(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), Jg);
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
const Vo = "annotations", Ll = tn(null);
function Xo() {
  const e = xt(Ll);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function Zg() {
  var e;
  try {
    const t = Ze();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function Qg({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r } = rt(), o = K(Zg, []), s = Ug(o.highlights, t), a = _g({ port: o.notes, documentId: t, resetKey: n }), { favorites: i, add: l, remove: c } = Hg(n), u = K(
    () => jg({ highlights: s.highlights, notes: a.notes, favorites: i }),
    [s.highlights, a.notes, i]
  ), d = I(0), f = I({}), [p, v] = _(null), [g, m] = _(null), { removed: y, offerUndo: b, undo: w } = Gg(n), [k, S] = _("");
  D(() => {
    v(null), m(null), S("");
  }, [n]), D(() => {
    if (!k) return;
    const se = setTimeout(() => S(""), 4e3);
    return () => clearTimeout(se);
  }, [k]);
  const P = L((se, te) => {
    d.current += 1, v({ key: se, from: te, serial: d.current });
  }, []), T = L((se) => {
    const te = `highlight:${se.id}`;
    m(te), P(te, "page"), r(Vo);
  }, [r, P]), R = !!(o.notes && t), { create: M, updateBody: C, remove: x } = a, E = L(async (se) => {
    await x(se.id);
    const te = s.highlights.some((J) => Nl(se, J)) ? "批注" : "笔记";
    b(te, async () => {
      await M(se.anchor, se.body, se.source);
    });
  }, [s.highlights, x, M, b]), A = Yg({
    documentId: t,
    canWrite: R,
    annotations: u,
    notesLoad: a.load,
    highlightsReady: s.load.status === "ready",
    create: M,
    updateBody: C,
    removeNote: E
  }), { add: O, remove: F } = s, { drafts: U, close: ne, closed: Z } = A, ee = L(async (se) => {
    var ge;
    const { key: te, highlight: J, favorite: Ee } = se;
    if (Ee) {
      c(Ee.id), b("收藏", async () => l(Ee));
      return;
    }
    let me = !1;
    try {
      const ce = await ne(se);
      if (!J) {
        ce && await E(ce), me = !0;
        return;
      }
      const H = ((ge = U.get(te)) == null ? void 0 : ge.text.trim()) || (ce == null ? void 0 : ce.body) || "";
      ce && await x(ce.id);
      const B = (ce == null ? void 0 : ce.anchor) ?? _l(J);
      me = await F(J.id);
      let N = !me;
      if (!me && !ce) return;
      b(me ? "高亮" : "批注", async () => {
        const { id: q, createdAt: ie, ...ue } = J;
        if (!N && !await O(ue)) throw new Error("高亮没存成");
        N = !0, H && await M(B, H, ce == null ? void 0 : ce.source);
      });
    } catch (ce) {
      throw S(`没删成：${ce instanceof Error ? ce.message : String(ce)}`), ce;
    } finally {
      Z(te, me);
    }
  }, [c, l, E, F, x, O, M, b, U, ne, Z]), re = L(async (se) => {
    const te = u.find(({ note: J }) => (J == null ? void 0 : J.id) === se);
    te != null && te.note ? te.highlight ? await E(te.note) : await ee(te) : await x(se);
  }, [u, x, E, ee]), pe = K(() => ({ ...a, remove: re }), [a, re]), Y = !!(o.highlights && t), ve = K(
    () => ({ canHighlight: Y, canWrite: R, highlights: s, notes: pe, annotations: u, focus: p, point: P, editing: g, setEditing: m, annotate: T, saver: A, remove: ee, removed: y, undo: w, problem: k, bridge: f }),
    [Y, R, s, pe, u, p, P, g, T, A, ee, y, w, k]
  );
  return /* @__PURE__ */ h(Ll.Provider, { value: ve, children: e });
}
const ey = en(function({ extensions: t }) {
  return /* @__PURE__ */ h(Qg, { children: /* @__PURE__ */ h(Ig, { extensions: t }) });
});
let Bn = null;
function ty() {
  return Bn || (Bn = import("marked").catch((e) => {
    throw Bn = null, e;
  })), Bn;
}
function ny(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function ry(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, ny(o.content), o.content.querySelectorAll("img[src]").forEach((s) => {
    var l;
    const a = s.getAttribute("src") || "", i = ((l = r.resolveAssetUrl) == null ? void 0 : l.call(r, n, a)) || a;
    s.setAttribute("data-reader-md-src", i), s.setAttribute("loading", "lazy"), s.setAttribute("decoding", "async"), s.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
const oy = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function sy(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(oy, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function ay({ body: e, onCite: t }) {
  const n = I(null);
  return D(() => {
    const r = n.current;
    if (!r) return;
    let o = !0;
    return r.textContent = e, (async () => {
      try {
        const { marked: s } = await ty(), { text: a, slots: i } = Ii(sy(e), { bareLatex: !0 }), l = String(s.parse(a, { async: !1 })), c = i.length ? await Ai(l, i) : l;
        o && ry(r, c, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e]), /* @__PURE__ */ h(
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
function Cl({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: s }) {
  const a = (e == null ? void 0 : e.id) ?? Xt, [i, l] = _((e == null ? void 0 : e.body) ?? ""), [c, u] = _(!1);
  D(() => l((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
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
      "aria-label": e ? `笔记：${Gr(e.body)}` : "记一笔",
      onPointerDown: (f) => f.stopPropagation(),
      onKeyDown: (f) => {
        f.key === "Escape" && (f.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ $("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(xo, { size: 13, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(X, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(bt, { size: 13, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ $("form", { className: "reader-note-edit", onSubmit: (f) => {
          f.preventDefault(), i.trim() && d(() => r.save(a, i.trim()));
        }, children: [
          /* @__PURE__ */ h(
            Ro,
            {
              autoFocus: !0,
              rows: 5,
              value: i,
              placeholder: "记点什么（Markdown，公式写 $…$）",
              "aria-label": "笔记正文",
              onChange: (f) => l(f.target.value),
              onKeyDown: (f) => {
                f.key === "Enter" && (f.metaKey || f.ctrlKey) && (f.preventDefault(), i.trim() && d(() => r.save(a, i.trim())));
              }
            }
          ),
          /* @__PURE__ */ $("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ h(X, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: a, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ h(X, { type: "submit", variant: "primary", size: "sm", pending: c, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ $(Re, { children: [
          /* @__PURE__ */ h(ay, { body: e.body, onCite: s }),
          /* @__PURE__ */ $("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ $(X, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(Eu, { size: 13, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ h(X, { className: "reader-note-icon", disabled: c, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ h(lr, { size: 13, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(X, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(xu, { size: 13, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function iy({ notes: e, page: t, height: n, onBack: r, onCite: o, pane: s, single: a = !0 }) {
  const i = (f) => f.page === t && (a || !s || s === f.pane), l = e.notes.filter((f) => i(f.anchor)), c = e.draft && i(e.draft) ? e.draft : null;
  if (!l.length && !c) return null;
  const u = (f) => {
    var p;
    return Math.round((((p = f.point) == null ? void 0 : p.y) ?? 0.04) * n);
  }, d = [
    ...l.map((f) => ({ note: f, anchor: f.anchor, id: f.id })),
    ...c ? [{ note: null, anchor: c, id: Xt }] : []
  ];
  return /* @__PURE__ */ h("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: d.map(({ note: f, anchor: p, id: v }) => {
    var m, y;
    const g = ((m = e.open) == null ? void 0 : m.id) === v;
    return /* @__PURE__ */ $("div", { className: "reader-note-pin-slot", style: { top: u(p) }, "data-open": g ? "true" : void 0, children: [
      /* @__PURE__ */ h(
        X,
        {
          className: "reader-note-pin",
          "data-draft": f ? void 0 : "true",
          "aria-expanded": g,
          "aria-label": f ? `笔记：${Gr(f.body)}` : "正在记的这一笔",
          title: f ? Gr(f.body, 80) : "正在记的这一笔",
          onPointerDown: (b) => b.stopPropagation(),
          onClick: () => g ? e.close() : e.setOpen({ id: v, editing: !f }),
          children: /* @__PURE__ */ h(xo, { size: 12, "aria-hidden": !0 })
        }
      ),
      g ? /* @__PURE__ */ h(Cl, { note: f, anchor: p, editing: ((y = e.open) == null ? void 0 : y.editing) ?? !1, notes: e, onBack: r, onCite: o ?? void 0 }) : null
    ] }, v);
  }) });
}
function $l([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function ly(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function Dl(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => $l(o, t));
}
function cy(e, t, n = 0.06) {
  var v, g;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (v = e.sentenceBoxes) != null && v.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, s = r.map((m) => m[3] - m[1]).sort((m, y) => m - y), a = (g = e.sentenceBoxes) != null && g.length ? s[Math.floor(s.length / 2)] : 0;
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
function uy(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const dy = 4200, fy = 314, hy = 1.1;
function my(e) {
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
function py({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = _(null);
  D(() => {
    let i = !0;
    return n(t).then((l) => {
      i && o(l);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const s = r ? cy(t, r) : null;
  if (!t.page || !s || !r) return null;
  const a = Math.min(fy, Math.round(s.width * r.width * hy));
  return /* @__PURE__ */ $("div", { className: "reader-cite-preview", style: { width: a }, children: [
    /* @__PURE__ */ h(_n, { pdf: e, page: t.page, region: s, cssWidth: a, label: `第 ${t.page} 页上的出处` }),
    Dl(t, r).map((i, l) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: uy(i, s) }, l))
  ] });
}
function gy({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const s = I(null), a = !!(e && e.page === t && (e.pane ?? "source") === n);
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
function yy({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: s, visibleMode: a = "source" }) {
  const i = I(/* @__PURE__ */ new Map()), [l, c] = _(null), u = (e == null ? void 0 : e.citations) ?? null, d = I(/* @__PURE__ */ new Map()), f = I(() => null);
  f.current = (b) => {
    var k, S;
    const w = b.itemId ? n.find((P) => P.itemId === b.itemId) : null;
    return ((k = ct(w, r, "source")) == null ? void 0 : k.pageSize) ?? ((S = r == null ? void 0 : r.source) == null ? void 0 : S.pages.find((P) => P.page === b.page)) ?? null;
  };
  const p = I(() => null);
  p.current = (b, w) => {
    const k = b.itemId ? n.find((T) => T.itemId === b.itemId) : null, S = ct(k, r, "translated"), P = S && S.box.page === w ? ut(S, 1, 1) : null;
    return P ? [P] : null;
  };
  const v = L(async (b) => {
    const w = f.current(b);
    if (w || !b.page || !s) return w;
    const k = b.page;
    return d.current.has(k) || d.current.set(k, s.getPage(k).then((S) => S.getViewport({ scale: 1 }), () => null)), d.current.get(k);
  }, [s]);
  D(() => {
    if (!l) return;
    const b = setTimeout(() => c(null), dy);
    return () => clearTimeout(b);
  }, [l]), D(() => {
    i.current.clear(), d.current.clear();
  }, [t, s]);
  const g = L((b) => {
    const w = ly(b, a);
    if (!w) return;
    const { pane: k, page: S } = w;
    o(S, k, "出处");
    const P = Date.now();
    if (k === "translated") {
      const T = p.current(b, S);
      T ? c({ pane: k, page: S, boxes: T, serial: P }) : v(b).then((R) => c({ pane: k, page: S, boxes: R && b.blockBox ? [$l(b.blockBox, R)] : [], serial: P }));
      return;
    }
    v(b).then((T) => c({ pane: k, page: S, boxes: Dl(b, T), serial: P }));
  }, [o, v, a]), m = L(async (b) => {
    let w = i.current.get(b);
    !w && u && t && ([w] = await u(t, [b]).catch(() => []), w && i.current.set(b, w)), w && g(w);
  }, [u, t, g]);
  return { citations: K(() => u && t ? {
    resolve: async (b) => {
      const w = await u(t, b);
      for (const k of w) i.current.set(k.ref, k);
      return w.map(my);
    },
    open: (b) => {
      const w = i.current.get(b.ref);
      w && g(w);
    },
    preview: s ? (b) => {
      const w = i.current.get(b.ref);
      return w != null && w.page ? /* @__PURE__ */ h(py, { pdf: s, citation: w, sizeOf: v }) : null;
    } : void 0
  } : void 0, [u, t, g, s, v]), flash: l, openRef: u && t ? m : null };
}
const by = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, ua = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function wy(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(by, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, s) => `${o ? `${o} ` : ""}${s}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => vy(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function vy(e) {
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
    t += ua.test(o) || ua.test(s) ? r : ` ${r}`;
  }
  return t;
}
const ky = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function da(e) {
  return ky.test(e);
}
function Sy(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function Ty(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const l = e[i];
    return !!l && l.line === n.line && (da(l.text) || Sy(l.text));
  };
  if (!r(t)) return null;
  let o = t, s = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(s + 1); ) s += 1;
  let a = !1;
  for (let i = o; i <= s; i += 1) da(e[i].text) && (a = !0);
  if (!a) return null;
  for (; o < s && !e[o].text.trim(); ) o += 1;
  for (; s > o && !e[s].text.trim(); ) s -= 1;
  return [o, s];
}
function Ey(e) {
  const t = e.filter((s) => s.right - s.left > 0.5 && s.bottom - s.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((s, a) => (s.top + s.bottom) / 2 - (a.top + a.bottom) / 2), r = [];
  for (const s of n) {
    const a = r.at(-1), i = a ? fa(a) : null;
    i && xy(i, s) >= 0.5 * Math.min(i.bottom - i.top, s.bottom - s.top) ? a.push(s) : r.push([s]);
  }
  const o = [];
  for (const s of r) {
    const a = fa(s), i = a.bottom - a.top, l = [...s].sort((u, d) => u.left - d.left);
    let c = null;
    for (const u of l)
      c && u.left - c.right <= i * 2 ? c.right = Math.max(c.right, u.right) : (c && o.push(c), c = { left: u.left, top: a.top, right: u.right, bottom: a.bottom });
    c && o.push(c);
  }
  return o;
}
function fa(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function xy(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const Qr = ".textLayer, .reader-layout-page, .reader-html-page", Hn = ".reader-layout-page", ha = "svg.reader-layout-math";
function eo(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Py(e) {
  var t, n;
  return ((t = eo(e.startContainer)) == null ? void 0 : t.closest(Qr)) ?? ((n = eo(e.endContainer)) == null ? void 0 : n.closest(Qr)) ?? null;
}
const My = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, Ry = /^[\p{Script=Latin}\p{N}(\[$]/u;
function Iy(e, t) {
  var a, i, l;
  let n = "", r = null, o = null, s = Number.NaN;
  for (const c of t.querySelectorAll(`text, ${ha}`)) {
    if (!e.intersectsNode(c)) continue;
    let u, d = Number(c.getAttribute("x")), f, p;
    if (c.matches(ha))
      u = `$${c.getAttribute("data-tex") || ""}$`, p = c.getAttribute("data-baseline"), f = d + Number(c.getAttribute("width") || 0);
    else {
      const g = c.textContent || "", m = c.firstChild;
      let y = 0, b = g.length;
      m && m === e.startContainer && (y = e.startOffset), m && m === e.endContainer && (b = e.endOffset), u = g.slice(y, b), p = c.getAttribute("y");
      let w = 0;
      try {
        w = ((a = c.getComputedTextLength) == null ? void 0 : a.call(c)) || 0;
      } catch {
        w = 0;
      }
      f = d + w, y > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const v = ((i = c.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && v !== o) n += `

`;
    else if (r !== null && p !== r) n += `
`;
    else if (n && Number.isFinite(s) && Number.isFinite(d)) {
      const g = Number((l = c.closest("[font-size]")) == null ? void 0 : l.getAttribute("font-size")) || 10;
      d - s > g * 0.2 && My.test(n) && Ry.test(u) && (n += " ");
    }
    n += u, r = p, o = v, s = f;
  }
  return n;
}
function Ay(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = eo(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(Hn)) ?? (n != null && n.querySelector(Hn) ? n : null);
  if (r) {
    const o = r.matches(Hn) ? [r] : [...r.querySelectorAll(Hn)].filter((s) => t.intersectsNode(s));
    if (o.length) return o.map((s) => Iy(t, s)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Ol(e) {
  return wy(Ay(e));
}
const Ny = 4e3;
function _y(e, t, n) {
  if (e.length) {
    const o = Jh(e, n), s = o ? cl(e).find((a) => a.id === o) : null;
    if (s) return s.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function ma(e) {
  var s, a;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((a = (s = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : s.closest) == null ? void 0 : a.call(s, `[${Le}]`)) ?? null;
  return r ? { text: Ol(e).slice(0, Ny), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function Fl(e, t, n, r, o) {
  let s = null, a = 0.15;
  for (const i of e) {
    const l = ct(i, t, n);
    if (!l || l.box.page !== r) continue;
    const c = ut(l, 1, 1);
    if (!c) continue;
    const u = o.y < c.top ? c.top - o.y : o.y > c.top + c.height ? o.y - c.top - c.height : 0, d = o.x < c.left ? c.left - o.x : o.x > c.left + c.width ? o.x - c.left - c.width : 0, f = u + d * 0.25;
    (f < a || f === 0 && s === null) && (s = i, a = f);
  }
  return s;
}
function Ly({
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
  const l = Number(e.getAttribute(Le)) || 0;
  if (l < 1) return null;
  const c = e.getAttribute(_e) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, p = (r ? s.find((v) => v.itemId === r) ?? null : null) ?? (d ? Fl(s, i, c, l, d) : null);
  return {
    pane: c,
    page: l,
    itemId: (p == null ? void 0 : p.itemId) ?? null,
    selection: o,
    sourceText: `${(p == null ? void 0 : p.source.text) || (p == null ? void 0 : p.markdown) || ""}`.trim(),
    translatedText: `${(p == null ? void 0 : p.translatedBlockText) || (p == null ? void 0 : p.translated.text) || ""}`.trim(),
    section: _y(a, s, (p == null ? void 0 : p.source.page) ?? l),
    point: d
  };
}
const Cy = 50, to = 1, $y = 200;
function Dy(e, t) {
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
function pa(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function ga(e, t, n) {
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
const Oy = 8;
function ya(e, t) {
  const n = pa(e), r = pa(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const s = ga(n.chars, r, !1), a = ga(n.chars, r, !0), i = Math.min(Oy, r.length), l = s.length >= i, c = a.length >= i;
  return l && c && a.start >= s.start ? [n.at[s.start], n.at[a.end - 1] + 1] : l ? [n.at[s.start], e.length] : c ? [0, n.at[a.end - 1] + 1] : null;
}
function ba(e, t, n) {
  const r = e.filter((o) => {
    const s = o[n];
    return s && s[1] > t[0] && s[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function Fy(e, t, n, r, o, s = 0) {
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
    for (const [d, f, p, v] of u.boxes) {
      const g = i < f ? f - i : i > v ? i - v : 0, m = a < d ? d - a : a > p ? a - p : 0, y = g * 4 + m;
      (!l || y < l.distance) && (l = { index: u.index, distance: y });
    }
  return (l == null ? void 0 : l.index) ?? null;
}
function zy(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - to), s = Math.min(r, n[1] + to);
  if (o <= 1 && s >= r) return e;
  const a = t[o - 1], i = t[s - 1], l = e.sourceText.slice(a.source[0], i.source[1]).trim(), c = a.translated && i.translated && e.translatedText ? e.translatedText.slice(a.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: l, translatedText: c, sentences: { from: o, to: s, count: r } };
}
function By(e, t, n) {
  if (e.selection) {
    const a = ya(e.sourceText, e.selection);
    if (a) return ba(t, a, "source");
    const i = t.every((l) => l.translated) ? ya(e.translatedText, e.selection) : null;
    return i ? ba(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), s = Fy(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return s ? [s, s] : null;
}
const Hy = 1200;
function Uy(e, t, n = Hy) {
  return Promise.race([jy(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function jy(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < $y) return e;
  const s = r.find((a) => a.itemId === e.itemId);
  if (!s || wi(s)) return e;
  try {
    const [a] = await t(n, [e.itemId]), i = a != null && a.found ? a.sentenceCount ?? 0 : 0;
    if (i < 2 + to || i > Cy || a.sourceText !== e.sourceText) return e;
    const l = Array.from({ length: i }, (v, g) => `${e.itemId}#${g + 1}`), c = Dy(await t(n, l), i);
    if (!c.length) return e;
    const u = a.translatedText === e.translatedText ? c : c.map((v) => ({ ...v, translated: null })), d = ct(s, o, e.pane), f = d ? ut(d, 1, 1) : null, p = By(e, u, { blockBox: a.blockBox ?? null, rect: f });
    return p ? zy(e, u, p) : e;
  } catch {
    return e;
  }
}
function Wy(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Le}]`);
    if (!o) continue;
    const s = Number(o.getAttribute(Le)) || 0, i = (o.closest(`[${_e}]`) ?? o).getAttribute(_e) === "translated" ? "translated" : "source", l = o.querySelector("canvas");
    if (s && l) return { page: s, pane: i, canvas: l, slot: o };
  }
  return null;
}
function Ky({ onDone: e, onCancel: t }) {
  const [n, r] = _(null), o = I(null), s = I(null);
  D(() => {
    const l = (c) => {
      c.key === "Escape" && (c.preventDefault(), c.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", l, !0), () => window.removeEventListener("keydown", l, !0);
  }, [t]);
  const a = (l, c) => {
    const u = s.current;
    u && (u.style.pointerEvents = "none");
    try {
      return Wy(l, c);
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
      onContextMenu: (l) => {
        l.preventDefault(), t();
      },
      onPointerDown: (l) => {
        var u, d;
        if (l.button !== 0) return;
        const c = a(l.clientX, l.clientY);
        c && (o.current = c, (d = (u = l.currentTarget).setPointerCapture) == null || d.call(u, l.pointerId), r({ from: { x: l.clientX, y: l.clientY }, to: { x: l.clientX, y: l.clientY } }));
      },
      onPointerMove: (l) => {
        n && r({ from: n.from, to: { x: l.clientX, y: l.clientY } });
      },
      onPointerUp: (l) => {
        const c = o.current, u = n == null ? void 0 : n.from;
        if (o.current = null, r(null), !c || !u) return;
        const d = dp(c.canvas.getBoundingClientRect(), u, { x: l.clientX, y: l.clientY });
        d && e({ page: c.page, pane: c.pane, region: d, canvas: c.canvas, point: { x: u.x, y: u.y, target: c.slot } });
      },
      children: [
        /* @__PURE__ */ h("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ h("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const wa = 5e4, qy = 2e4;
function Mr(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function bT(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function Vy(e, t = null) {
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
function Xy(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function zl(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function wT(e, t) {
  var r;
  const n = zl(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function vT(e) {
  var o, s;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((s = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : s.trim()) || null;
}
function Yy(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((s) => s.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Jy(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Jy(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Gy(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const s = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const a = Yy(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: Xy(o.selection, n),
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
function Zy(e, t, n, r) {
  var c, u, d;
  const o = ((d = (u = (c = e.context) == null ? void 0 : c.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, s = (o == null ? void 0 : o.document_id) || t || null, a = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: s, session_id: a }, l = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: Mr(e.question.text, wa), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: Mr(e.answer.text, wa),
      thought: e.answer.thought ? Mr(e.answer.thought, qy) : null,
      usage: l,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function Qy(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function eb(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function tb(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function nb(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const rb = 50, Bl = 2, Rr = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function ob() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function va(e) {
  var n, r, o, s;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((s = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : s.reason) || (e instanceof Error ? e.message : "")}`;
}
function sb({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [s, a] = _(!1), [i, l] = _(Rr), [c, u] = _(!1), [d, f] = _(""), [p, v] = _("idle"), [g, m] = _(null), [y, b] = _(0), [w, k] = _([]), S = L((H) => {
    m(H), k([]);
  }, []), P = L((H) => k((B) => [...B, H].slice(-Bl)), []), [T, R] = _(() => /* @__PURE__ */ new Map()), M = I(/* @__PURE__ */ new Set()), C = I(/* @__PURE__ */ new Map()), x = (H) => {
    if (!H) return null;
    const B = C.current.get(H);
    return B || (E.current.records.some((N) => N.message_id === H) ? H : null);
  }, E = I(i);
  E.current = i;
  const A = I(t);
  A.current = t;
  const O = I(0), F = L(async (H, B, N, q = []) => {
    if (!r) return;
    const ie = await r.messages(H.conversation_id, { limit: rb, ...N ? { beforeSeq: N } : {} }), ue = [...ie.messages, ...q];
    O.current += 1;
    const oe = {
      conversation: H,
      main: B ?? H,
      records: ue,
      compactions: ie.compactions || [],
      hasMore: ie.has_more,
      key: `${H.conversation_id}:${O.current}`,
      initial: Gy(ue, ie.compactions || [], A.current.documentId)
    };
    E.current = oe, l(oe);
  }, [r]), U = L(async () => {
    a(!0);
    const H = E.current.conversation;
    if (!(!r || (H == null ? void 0 : H.kind) === "main" && H.status !== "archived")) {
      u(!0), f("");
      try {
        const B = await r.main(A.current.documentId || void 0);
        await F(B, B);
      } catch (B) {
        f(B instanceof Error ? B.message : String(B));
      } finally {
        u(!1);
      }
    }
  }, [r, F]), ne = L((H) => {
    S(H), U();
  }, [U]), Z = I(t.documentId);
  D(() => {
    Z.current !== t.documentId && (Z.current = t.documentId, E.current = Rr, l(Rr), S(null), R(/* @__PURE__ */ new Map()), C.current.clear(), s && U());
  }, [t.documentId, s, U]);
  const ee = L(async () => {
    const H = E.current, B = H.records[0];
    if (!(!H.conversation || !B || !H.hasMore)) {
      u(!0);
      try {
        await F(H.conversation, H.main, B.seq, H.records);
      } finally {
        u(!1);
      }
    }
  }, [F]), re = L(async (H) => {
    const B = () => E.current.records.some((N) => N.message_id === H);
    for (let N = 0; N < 20 && !B() && E.current.hasMore; N += 1) await ee();
    for (const [N, q] of C.current) if (q === H) return N;
    return B() ? H : null;
  }, [ee]), pe = L(async (H) => {
    const N = E.current.conversation;
    if (!r || !N) return;
    for (const fe of H.memoryIds) M.current.add(fe);
    let q = H.memoryIds;
    if (!q.length && o && H.startedAt) {
      const fe = eb(
        await o.list({ source_conversation_id: N.conversation_id, created_after: Qy(H.startedAt) }).catch(() => []),
        M.current
      );
      for (const Q of fe) M.current.add(Q.id);
      q = fe.map((Q) => Q.id);
      const j = H.answerId;
      fe.length && j && R((Q) => new Map(Q).set(j, fe));
    }
    const ie = Zy({ ...H, memoryIds: q }, A.current.documentId, ob(), x(H.editedFrom));
    let ue;
    try {
      ue = await r.append(N.conversation_id, ie);
    } catch (fe) {
      if (N.kind !== "side" || !/ask_conversation_not_open/.test(va(fe))) throw fe;
      await r.reopen(N.conversation_id), ue = await r.append(N.conversation_id, ie);
    }
    const [oe, be] = ue.messages;
    H.questionId && oe && C.current.set(H.questionId, oe.message_id), H.answerId && be && C.current.set(H.answerId, be.message_id), l((fe) => {
      var j;
      return ((j = fe.conversation) == null ? void 0 : j.conversation_id) === N.conversation_id ? { ...fe, conversation: ue.conversation, records: [...fe.records, ...ue.messages] } : fe;
    }), n == null || n(ue.messages), ue.compaction_due && N.kind === "main" && r.compact(N.conversation_id).then(() => b((fe) => fe + 1), () => {
    });
  }, [r, o, n]), Y = L(async (H) => {
    const B = E.current.conversation, N = x(H);
    if (!r || !B || !N) return null;
    try {
      await r.supersede(B.conversation_id, N);
    } catch (ue) {
      if (!/ask_message_superseded/.test(va(ue))) throw ue;
    }
    const q = E.current.records.find((ue) => ue.message_id === N), ie = E.current.records.findIndex((ue) => ue.message_id === N);
    return l((ue) => ({ ...ue, records: ue.records.map((oe, be) => be >= ie && ie >= 0 && !oe.superseded_at ? { ...oe, superseded_at: "now" } : oe) })), (q == null ? void 0 : q.selection) ?? null;
  }, [r]), ve = L((H) => {
    pe(H).catch((B) => f(`这一轮没存上：${B instanceof Error ? B.message : String(B)}`));
  }, [pe]), se = L(async (H) => {
    var q;
    const B = E.current, N = B.main;
    if (!(!r || !N || ((q = B.conversation) == null ? void 0 : q.kind) !== "main")) {
      f("");
      try {
        const ie = tb(B.records, H), ue = await r.fork({
          parent_id: N.conversation_id,
          ...ie ? { forked_from_message_id: ie } : {},
          title: nb(H.text),
          ...A.current.documentId ? { document_id: A.current.documentId } : {}
        });
        await F(ue, N);
      } catch (ie) {
        f(`开不了副对话：${ie instanceof Error ? ie.message : String(ie)}`);
      }
    }
  }, [r, F]), te = L(async (H) => {
    const B = E.current.main;
    if (r)
      try {
        await F(await r.get(H), B);
      } catch (N) {
        f(`打不开副对话：${N instanceof Error ? N.message : String(N)}`);
      }
  }, [r, F]), J = L(async () => {
    const H = E.current.main;
    H && await F(H, H).catch(() => {
    });
  }, [F]), Ee = L(async () => {
    const H = E.current.conversation;
    if (!(!r || (H == null ? void 0 : H.kind) !== "side")) {
      v("busy");
      try {
        await r.close(H.conversation_id), v("idle"), await J();
      } catch {
        v("failed");
      }
    }
  }, [r, J]), me = L(async () => r != null && r.archived ? r.archived(A.current.documentId) : [], [r]), ge = L(async (H) => {
    f(""), S(null);
    try {
      await F(H, E.current.main);
    } catch (B) {
      f(`打不开这个对话：${B instanceof Error ? B.message : String(B)}`);
    }
  }, [F, S]), ce = L(async () => {
    const H = E.current.main;
    if (!r || !H) return;
    await r.archive(H.conversation_id);
    const B = await r.main(A.current.documentId || void 0);
    await F(B, B);
  }, [r, F]);
  return {
    visible: s,
    view: i,
    loading: c,
    error: d,
    pending: g,
    compacted: y,
    setPending: S,
    extras: w,
    addExtra: P,
    closingSide: p,
    notices: T,
    persistent: !!r,
    openMain: U,
    ask: ne,
    close: L(() => a(!1), []),
    loadEarlier: ee,
    locate: re,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: x,
    onTurn: ve,
    rewrite: Y,
    fork: se,
    openSide: te,
    backToMain: J,
    closeSide: Ee,
    archiveMain: ce,
    listArchived: me,
    viewArchived: ge,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function ka(e, t, n) {
  var l;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const s = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", a = ((l = r == null ? void 0 : r.item_ids) == null ? void 0 : l[0]) ?? null, i = Vy({ item_ids: [], ...r, page: o, pane: s }, n(a, s, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function ab({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, s] = _([]), a = I(0), i = I(r);
  i.current = r;
  const l = () => (a.current += 1, a.current);
  D(() => {
    var p, v;
    if (s([]), !e || !t) return;
    let d = !1;
    const f = (g) => {
      !d && g.length && s((m) => [...m, ...g]);
    };
    return (p = e.threads) == null || p.list(t).then(
      (g) => f(g.map((m) => ({ key: l(), anchor: m.anchor, threadId: m.threadId, title: m.title }))),
      () => {
      }
    ), (v = e.conversations) == null || v.bookMessages(t).then(
      (g) => f(g.map((m) => ka(m, l(), i.current)).filter((m) => !!m)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const c = L((d) => {
    const f = d.filter((p) => !p.document_id || p.document_id === t).map((p) => ka(p, l(), i.current)).filter((p) => !!p);
    f.length && s((p) => [...p.filter((v) => !f.some((g) => g.messageId === v.messageId)), ...f]);
  }, [t]), u = L((d) => s((f) => f.filter((p) => p.key !== d)), []);
  return { marks: o, addRecords: c, removeMark: u };
}
function ib(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function lb(e, t, n) {
  var o;
  const r = zl(e);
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
function cb({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(Po, { size: 13, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const s = e(r), a = (o.selection || o.text).trim();
      s && a && n(s, a, t(o.questionId));
    }
  };
}
function ub({ saved: e, onShow: t, onDone: n }) {
  return D(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ $(Re, { children: [
    /* @__PURE__ */ h(Po, { size: 13, "aria-hidden": !0 }),
    /* @__PURE__ */ $("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ h(X, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ $("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const db = vo(() => import("./ReaderAskPanel-V8CrF_oM.js"));
function fb({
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
  pdfDocuments: v,
  loadTranslatedPdf: g,
  currentPage: m,
  visibleMode: y,
  activePanel: b = null,
  panelHost: w = null
}) {
  const k = K(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), S = L((W, z, V) => {
    const G = W ? s.find((ae) => ae.itemId === W) : null, de = G ? ct(G, a, z) : null, Se = de && de.box.page === V ? ut(de, 1, 1) : null;
    return Se ? { x: Se.left, y: Se.top } : null;
  }, [s, a]), P = ab({ port: e, documentId: n, resetKey: c, pointOf: S }), T = sb({ port: e, book: k, onAppended: P.addRecords }), R = yy({ port: e, jobId: r, regions: s, metadata: a, goToPage: u, pdf: v.source, visibleMode: y }), [M, C] = _(null), [x, E] = _(null), A = L(
    (W, z, V, G) => Ly({
      pageElement: (W == null ? void 0 : W.closest(`[${Le}]`)) ?? null,
      clientX: z,
      clientY: V,
      itemId: l(),
      selection: G,
      regions: s,
      bookmarks: i,
      metadata: a
    }),
    [l, s, i, a]
  ), O = L(() => {
    var z;
    const W = ma(((z = globalThis.getSelection) == null ? void 0 : z.call(globalThis)) ?? null);
    return !W.text || !W.element || !W.rect ? null : A(W.element, W.rect.left + W.rect.width / 2, W.rect.top + W.rect.height / 2, W.text);
  }, [A]), [F, U] = _(null), [ne, Z] = _(null), ee = I({ visible: T.visible, pending: T.pending, legacy: x });
  ee.current = { visible: T.visible, pending: T.pending, legacy: x };
  const re = I(0), pe = L((W) => {
    const z = ++re.current;
    Uy(W, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then((V) => {
      z === re.current && Y(V);
    });
  }, [e, r, s, a, T.ask]), Y = (W) => {
    const { visible: z, pending: V, legacy: G } = ee.current;
    if (z && !G && V && !hb(V, W)) {
      U(W);
      return;
    }
    U(null), E(null), T.ask(W);
  };
  D(() => {
    (!T.pending || !T.visible) && U(null);
  }, [T.pending, T.visible]);
  const ve = K(() => F ? {
    label: mb(F),
    replace: () => {
      U(null), T.setPending(F);
    },
    ...T.extras.length < Bl ? {
      add: () => {
        U(null), T.addExtra(F);
      }
    } : {},
    dismiss: () => U(null)
  } : null, [F, T.extras.length, T.setPending, T.addExtra]);
  D(() => {
    if (!e) return;
    const W = (z) => {
      var de;
      if (z.key !== "?" || z.metaKey || z.ctrlKey || z.altKey || z.defaultPrevented) return;
      const V = z.target;
      if ((de = V == null ? void 0 : V.closest) != null && de.call(V, "input, textarea, select, [contenteditable='true']")) return;
      const G = O();
      G && (z.preventDefault(), z.stopImmediatePropagation(), pe(G));
    };
    return window.addEventListener("keydown", W, !0), () => window.removeEventListener("keydown", W, !0);
  }, [e, O, pe]);
  const se = I(v);
  se.current = v;
  const te = I(g);
  te.current = g;
  const J = L(async ({ page: W, pane: z, region: V, canvas: G }) => {
    var ae;
    const de = se.current[z] ?? (z === "translated" ? await ((ae = te.current) == null ? void 0 : ae.call(te)) ?? null : null);
    let Se;
    if (de)
      Se = await fp(de, W, V);
    else {
      const Me = G ?? document.querySelector(`[${_e}="${z}"] [${Le}="${W}"] canvas`);
      if (!Me) throw new Error(`第 ${W} 页还没画出来，翻到那一页再试`);
      Se = await hp(Me, V);
    }
    return new File([Se], mp(W, V), { type: "image/png" });
  }, []), [Ee, me] = _(null), ge = I(T.pending);
  ge.current = T.pending;
  const ce = K(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(Pu, { size: 15, "aria-hidden": !0 }),
    run: () => {
      const W = ge.current, z = (W == null ? void 0 : W.pane) || (y === "translated" ? "translated" : "source");
      return J({ page: (W == null ? void 0 : W.page) || m() || 1, pane: z, region: ur });
    }
  }], [J, m, y]), [H, B] = _(!1), [N, q] = _(""), ie = L(async (W) => {
    B(!1), q("");
    try {
      const z = await J(W), V = A(W.point.target, W.point.x, W.point.y, "");
      me((G) => ({ id: ((G == null ? void 0 : G.id) || 0) + 1, files: [z] })), V ? pe({ ...V, itemId: null, sourceText: "", translatedText: "" }) : T.openMain();
    } catch (z) {
      q(z instanceof Error ? z.message : String(z));
    }
  }, [J, A, pe]), ue = L(() => B(!1), []), oe = L(() => {
    q(""), B((W) => !W);
  }, []), be = L(async (W) => {
    if (W.threadId && (e != null && e.threads) && n) {
      try {
        const z = await e.threads.get(n, W.threadId);
        E({ anchor: z.anchor || W.anchor, messages: z.messages || [], mark: W });
      } catch {
        E({ anchor: W.anchor, messages: [], mark: W });
      }
      return;
    }
    await fe(W.messageId);
  }, [e, n]), fe = async (W) => {
    E(null), await T.openMain();
    const z = W ? await T.locate(W) : null;
    z && Z((V) => ({ id: z, serial: ((V == null ? void 0 : V.serial) || 0) + 1 }));
  }, j = I(fe);
  j.current = fe;
  const Q = L((W) => {
    var z;
    return void j.current((z = W.source) == null ? void 0 : z.messageId);
  }, []), he = K(() => t.enabled ? cb({
    anchorOf: (W) => lb(W, S, y === "translated" ? "translated" : "source"),
    sourceOf: (W) => {
      var G;
      const z = (G = T.view.conversation) == null ? void 0 : G.conversation_id, V = W ? T.storedIdOf(W) : null;
      return z && V ? { conversationId: z, messageId: V } : null;
    },
    save: (W, z, V) => {
      t.create(W, z, V).then(
        (G) => C((de) => ({ note: G, error: "", serial: ((de == null ? void 0 : de.serial) || 0) + 1 })),
        (G) => C((de) => ({ note: null, error: G instanceof Error ? G.message : String(G), serial: ((de == null ? void 0 : de.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, S, y, T.view.conversation, T.storedIdOf]), Te = L((W) => {
    u(W.anchor.page, W.anchor.pane, "笔记"), t.setOpen({ id: W.id, editing: !1 }), C(null);
  }, [u, t.setOpen]), le = L((W) => {
    var G;
    if (!e) return [];
    const z = ma(((G = globalThis.getSelection) == null ? void 0 : G.call(globalThis)) ?? null), V = A(W.target, W.clientX, W.clientY, z.element ? z.text : "");
    return V ? [{
      key: "ask",
      label: V.selection ? "问这段" : "在这里提问",
      hint: V.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: V.selection ? "提问" : void 0,
      onSelect: () => pe(V)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        q(""), B(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !V.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(ib(V, o))
    }] : []] : [];
  }, [e, A, pe, t.enabled, t.startDraft, o]), we = x ? {
    anchor: x.anchor,
    messages: x.messages,
    onClose: () => E(null),
    onDelete: e != null && e.threads && x.mark.threadId ? () => {
      e.threads.remove(n, x.mark.threadId).catch(() => {
      }), P.removeMark(x.mark.key), E(null);
    } : void 0
  } : null, Ae = K(() => f ? (W, z) => {
    f(W, z ?? void 0), requestAnimationFrame(() => p(W, "translated"));
  } : null, [f, p]), xe = L((W) => dl(s, W), [s]), [Be, Pe] = _(0), Ve = L(({ mode: W, width: z }) => {
    Pe(W === "dock" ? Math.round(z) : 0);
  }, []), ot = !T.persistent || !!T.view.conversation || !!T.error, [Qe, dt] = _(0);
  D(() => {
    if (!T.visible) return;
    dt(m());
    let W = 0;
    const z = () => {
      window.clearTimeout(W), W = window.setTimeout(() => dt(m()), 200);
    };
    return document.addEventListener("scroll", z, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", z, { capture: !0 }), window.clearTimeout(W);
    };
  }, [T.visible, m]);
  const Fe = e && (T.visible && ot || x) ? /* @__PURE__ */ h(wo, { fallback: null, children: /* @__PURE__ */ h(
    db,
    {
      port: e,
      jobId: r,
      book: k,
      ask: T,
      legacy: we,
      onShowSelection: ({ page: W, pane: z }) => u(W, z, "提问"),
      onJumpToPage: (W) => u(W, void 0, "提问"),
      pageCount: d,
      onLayout: Ve,
      dockTaken: b !== null,
      dockHost: w,
      onEditBlock: Ae,
      canEditBlock: xe,
      attachTools: ce,
      attachRequest: Ee,
      reading: Qe > 0 ? { page: Qe, pane: y === "translated" ? "translated" : "source" } : null,
      contextOffer: ve,
      focusMessage: ne,
      extraAnswerActions: he ? [he] : void 0,
      citations: R.citations
    }
  ) }) : null, We = L(() => C(null), []), Ke = H || N || M ? /* @__PURE__ */ $(Re, { children: [
    H ? /* @__PURE__ */ h(Ky, { onDone: (W) => void ie(W), onCancel: ue }) : null,
    N ? /* @__PURE__ */ $("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => q(""), children: [
      "截图没成：",
      N
    ] }) : null,
    /* @__PURE__ */ h(ub, { saved: M, onShow: Te, onDone: We })
  ] }) : null, Xe = T.visible && ot || !!x, ye = T.close, zt = L(() => {
    if (Xe) {
      E(null), ye();
      return;
    }
    T.openMain();
  }, [Xe, ye, T.openMain]);
  return { marks: P.marks, onMark: be, menuItems: le, panel: Fe, overlay: Ke, cropping: H, toggleCrop: oe, open: T.openMain, toggle: zt, showing: Xe, reserveRight: Xe ? Be : 0, enabled: !!e, backToConversation: Q, citationFlash: R.flash, openCitation: R.openRef };
}
function hb(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function mb(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const pb = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function gb() {
  const e = rt(), t = K(() => {
    try {
      return Ze().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r } = Xo(), o = fb({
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
  }), { marks: s, onMark: a, menuItems: i, panel: l, overlay: c, cropping: u, toggleCrop: d, enabled: f, toggle: p, showing: v, reserveRight: g, backToConversation: m, citationFlash: y, openCitation: b } = o, w = n.enabled;
  D(() => (r.current = f ? { backToConversation: m, openCitation: b } : {}, () => {
    r.current = {};
  }), [r, f, m, b]);
  const k = K(() => f ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: Ti,
      pressed: v,
      onClick: p
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Mu,
      place: "bottom",
      pressed: u,
      onClick: d
    }],
    menuItems: i,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: s.length || n.notes.length || n.draft || y ? ({ page: S, width: P, height: T, pane: R }) => /* @__PURE__ */ $(Re, { children: [
      /* @__PURE__ */ h(gy, { flash: y, page: S, pane: R, width: P, height: T }),
      s.length ? /* @__PURE__ */ h(Ng, { marks: s, page: S, height: T, onOpen: a }) : null,
      w ? /* @__PURE__ */ h(iy, { notes: n, page: S, height: T, onBack: m, onCite: b, pane: R, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: pb,
    reserveRight: g,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: u
  } : {}, [f, i, s, a, p, v, g, u, d, w, n, m, e.visibleMode, y, b]);
  return Mt(k), /* @__PURE__ */ $(Re, { children: [
    l,
    c
  ] });
}
const yb = { id: "ask", title: "提问", Component: gb };
function bb({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ $("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ h("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ h(X, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function Hl(e) {
  const t = I(!1);
  return e && (t.current = !0), t.current;
}
const wb = vo(() => import("./AnnotationsPanel-EGeuEBHg.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), Ul = { id: Vo, label: "批注", short: "批注", Icon: Po, needsJob: !1, width: 340 };
function vb() {
  const e = rt(), t = e.activePanel === Ul.id;
  if (!Hl(t)) return null;
  const r = /* @__PURE__ */ h(wo, { fallback: null, children: /* @__PURE__ */ h(wb, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? Ao(r, e.panelHost) : r;
}
function kb() {
  const { activePanel: e, versionId: t } = rt(), { removed: n, undo: r, problem: o, canWrite: s, notes: a, focus: i, bridge: l } = Xo(), c = K(() => s ? {
    book: {
      notes: {
        state: a,
        versionId: t,
        pointed: (i == null ? void 0 : i.from) === "list" && i.key.startsWith("note:") ? { id: i.key.slice(5), serial: i.serial } : null,
        onBack: (u) => {
          var d, f;
          return (f = (d = l.current).backToConversation) == null ? void 0 : f.call(d, u);
        },
        onCite: (u) => {
          var d, f;
          return (f = (d = l.current).openCitation) == null ? void 0 : f.call(d, u);
        }
      }
    }
  } : {}, [s, a, t, i, l]);
  return Mt(c), /* @__PURE__ */ $(Re, { children: [
    /* @__PURE__ */ h(vb, {}),
    /* @__PURE__ */ h(bb, { removed: n, onUndo: r }),
    o && e !== Vo ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const Sb = {
  id: "annotations",
  title: "批注",
  Component: kb,
  panels: [Ul]
};
function no() {
  try {
    return Ze().translationVersions ?? null;
  } catch {
    return null;
  }
}
function Tb(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function Eb(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function xb(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function Pb({ documentId: e, jobId: t }) {
  const [n, r] = _([]), [o, s] = _(null);
  D(() => {
    r([]);
    const i = no();
    if (!i || !e) return;
    let l = !1;
    return i.list(e).then((c) => {
      l || (r(c.versions), s(c.currentVersionId));
    }).catch(() => {
    }), () => {
      l = !0;
    };
  }, [e, t]);
  const a = Eb(n, t, o);
  return K(() => ({ versions: n, readingVersionId: a }), [n, a]);
}
function Mb({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, s] = _(null), [a, i] = _(""), [l, c] = _(""), u = I(0);
  D(() => {
    u.current += 1, s(null), i(""), c("");
  }, [e, t]);
  const d = L((v) => {
    const g = no(), m = n.find((b) => b.versionId === v);
    if (!g || !m || !e) return;
    const y = ++u.current;
    i(v), c(""), (async () => {
      const b = Ze(), w = await g.resolveJob(e, v);
      if (!w) throw new Error("这一份还没有能读的译文。");
      const k = await b.loadReaderPayload(w, { includeOptionalArtifacts: !0 }), S = b.resolveReaderTranslatedPdfUrl(k.jobPayload, k.manifestPayload);
      if (!S) throw new Error("这一份没有译文 PDF。");
      return { versionId: v, name: m.name, jobId: w, url: S, regions: Tb(bi(k.regionsPayload)) };
    })().then((b) => {
      y === u.current && s(b);
    }).catch((b) => {
      y === u.current && c((b == null ? void 0 : b.message) || "这一份打不开。");
    }).finally(() => {
      y === u.current && i("");
    });
  }, [e, n]), f = L(() => {
    u.current += 1, s(null), i(""), c("");
  }, []), p = L(async () => {
    var m, y;
    const v = no();
    if (!v || !o || !e) return;
    try {
      await v.select(e, o.versionId);
    } catch (b) {
      c((b == null ? void 0 : b.message) || "换不过去，请稍后再试。");
      return;
    }
    const g = (m = globalThis.location) == null ? void 0 : m.href;
    g && ((y = globalThis.history) == null || y.replaceState(globalThis.history.state, "", xb(g, o.jobId))), s(null);
  }, [o, e]);
  return K(() => ({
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
function Rb(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: Ru,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(eg, { compare: e, onDone: t })
  } : null;
}
function Ib(e) {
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
function Ab() {
  var i;
  const e = rt(), t = Mb({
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
    const l = Rb(t);
    return { toolbarItems: l ? [l] : [], comparedDocument: Ib(t) };
  }, [t]);
  return Mt(a), null;
}
const Nb = { id: "compare", title: "对比版本", Component: Ab }, ro = "data-page-surface", oo = /* @__PURE__ */ new WeakMap();
function _b(e, t) {
  return oo.set(e, t), e.setAttribute(ro, ""), () => {
    oo.delete(e), e.removeAttribute(ro);
  };
}
function Pn(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${ro}]`);
  return t ? oo.get(t) ?? null : null;
}
function Yo(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = Pn(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function jl(e) {
  var i;
  if (!e || e.isCollapsed || !e.rangeCount) return [];
  const t = e.getRangeAt(0), n = t.commonAncestorContainer, r = n.nodeType === 3 ? [n] : (() => {
    const l = [], c = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let u = c.nextNode(); u; u = c.nextNode()) t.intersectsNode(u) && l.push(u);
    return l;
  })(), o = [], s = /* @__PURE__ */ new Map();
  for (const l of r) {
    const c = (i = l.parentElement) == null ? void 0 : i.closest(Qr);
    if (!c) continue;
    const u = c.closest(`.${rn}`) ?? c;
    let d = s.get(u);
    d || (d = u.getBoundingClientRect(), s.set(u, d));
    const f = document.createRange();
    if (f.selectNodeContents(l), l === t.startContainer && f.setStart(l, t.startOffset), l === t.endContainer && f.setEnd(l, t.endOffset), !!f.toString().trim())
      for (const p of f.getClientRects()) {
        const v = Math.max(p.left, d.left), g = Math.min(p.right, d.right);
        g - v > 0.5 && o.push({ left: v, top: p.top, right: g, bottom: p.bottom });
      }
  }
  const a = n.nodeType === 1 ? n : n.parentElement;
  for (const l of (a == null ? void 0 : a.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!t.intersectsNode(l)) continue;
    const c = l.getBoundingClientRect();
    c.width > 0.5 && o.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return Ey(o);
}
const Un = (e) => Math.min(1, Math.max(0, e));
function Lb(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, s = (r.top + r.bottom) / 2, a = t.find((f) => o >= f.left && o <= f.left + f.width && s >= f.top && s <= f.top + f.height);
    if (!a || a.width <= 0 || a.height <= 0) continue;
    const i = Un((r.left - a.left) / a.width), l = Un((r.top - a.top) / a.height), c = { x: i, y: l, w: Un((r.right - a.left) / a.width) - i, h: Un((r.bottom - a.top) / a.height) - l };
    if (c.w <= 0 || c.h <= 0) continue;
    const u = `${a.pane}:${a.page}`, d = n.get(u) ?? { page: a.page, pane: a.pane, rects: [] };
    d.rects.push(c), n.set(u, d);
  }
  return [...n.values()];
}
function Jo(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(cr)) || 0;
  return {
    page: Number(e.getAttribute(Le)) || 0,
    pane: e.getAttribute(_e) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function Wl(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = jl(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${Le}][${_e}]`)) {
    const s = Jo(o);
    s && r.push(s);
  }
  return Lb(n, r);
}
const Cb = ".textLayer", Sa = 8, $b = 34, Db = 56;
function Kl(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function vn(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Py(n);
  if (!r) return null;
  const o = Ol(e);
  if (!o) return null;
  const s = r.closest(`[${Le}]`);
  return {
    text: o,
    page: Math.max(1, Number(s == null ? void 0 : s.getAttribute(Le)) || 1),
    pane: (s == null ? void 0 : s.getAttribute(_e)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function Go(e) {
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
const ql = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function Ob() {
  const e = vn();
  return e ? [{ key: "copy", label: "复制", hint: ql ? "⌘C" : "Ctrl+C", onSelect: () => {
    Go(e.text);
  } }] : [];
}
function Fb(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function zb(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), s = o.top + o.height / 2;
    return n && Math.abs(s - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: s, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function Bb(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function Ta(e, t) {
  const n = Kl(e), r = n == null ? void 0 : n.closest(Cb), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const s = Fb(r), a = s.indexOf(o);
  if (a < 0) return null;
  const i = Math.max(0, a - 60), l = s.slice(i, Math.min(s.length, a + 61)), c = Ty(zb(l), a - i);
  if (!c) return null;
  const u = Bb(l[t === "start" ? c[0] : c[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Hb(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = Ta(t.startContainer, "start"), r = Ta(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function Ub({ menuItemsAt: e }) {
  const t = I(null), n = I(!1), r = I(!1), o = I(0), s = I(e);
  s.current = e;
  const [a, i] = _(null), l = I(null), c = L(() => {
    var R;
    o.current = 0;
    const d = t.current;
    if (!d) return;
    const f = ((R = globalThis.getSelection) == null ? void 0 : R.call(globalThis)) ?? null, p = jl(f), v = p.length && f ? Pn(Kl(f.getRangeAt(0).startContainer)) : null, g = v ? p.flatMap((M) => v.project(M) ?? []) : p, m = v ? [] : g, y = d.getBoundingClientRect();
    for (; d.children.length > m.length; ) d.lastElementChild.remove();
    if (m.forEach((M, C) => {
      const x = d.children[C] ?? d.appendChild(document.createElement("div"));
      x.className = "reader-selection-band", x.style.left = `${M.left - y.left}px`, x.style.top = `${M.top - y.top}px`, x.style.width = `${M.right - M.left}px`, x.style.height = `${M.bottom - M.top}px`;
    }), !n.current) return;
    const b = vn(f);
    if (!b || !g.length) {
      n.current = !1, i(null);
      return;
    }
    const w = g[0], k = g[g.length - 1], S = (Math.min(...g.map((M) => M.left)) + Math.max(...g.map((M) => M.right))) / 2 - y.left, P = w.top - y.top - Sa - $b, T = P >= Db ? P : k.bottom - y.top + Sa;
    i((M) => {
      var A;
      const C = M && M.text === b.text ? M.actions : s.current({
        target: b.layer,
        clientX: (p[0].left + p[0].right) / 2,
        clientY: (p[0].top + p[0].bottom) / 2,
        page: b.page
      }).filter((O) => O.inSelectionBar), x = ((A = l.current) == null ? void 0 : A.offsetWidth) || 220, E = Math.min(Math.max(S, x / 2 + 8), y.width - x / 2 - 8);
      return M && M.text === b.text && Math.abs(M.left - E) < 0.5 && Math.abs(M.top - T) < 0.5 ? M : { left: E, top: T, text: b.text, page: b.page, pane: b.pane, actions: C };
    });
  }, []), u = L(() => {
    o.current || (o.current = requestAnimationFrame(c));
  }, [c]);
  return D(() => {
    const d = t.current, f = d == null ? void 0 : d.parentElement, p = d == null ? void 0 : d.closest(`.${Ui}`);
    if (!d || !f) return;
    const v = () => {
      p && delete p.dataset.selectPane;
    }, g = (w) => {
      var P, T, R;
      const k = w.target;
      if (k && ((P = l.current) != null && P.contains(k))) return;
      n.current = !1, i(null);
      const S = (R = (T = k == null ? void 0 : k.closest) == null ? void 0 : T.call(k, `[${Le}][${_e}]`)) == null ? void 0 : R.getAttribute(_e);
      r.current = !!(S || Pn(k)) && w.button === 0, p && S && w.button === 0 && (p.dataset.selectPane = S);
    }, m = (w) => {
      var P;
      v();
      const k = r.current;
      if (r.current = !1, w.button !== 0 || !k) return;
      const S = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null;
      vn(S) && (Hb(S), n.current = !0, u());
    }, y = (w) => {
      const k = vn();
      !k || !w.clipboardData || (w.clipboardData.setData("text/plain", k.text), w.preventDefault());
    }, b = (w) => {
      w.key === "Escape" && n.current && (w.stopPropagation(), n.current = !1, i(null));
    };
    return f.addEventListener("pointerdown", g, !0), window.addEventListener("pointerup", m), window.addEventListener("pointercancel", v), document.addEventListener("selectionchange", u), document.addEventListener("copy", y), document.addEventListener("keydown", b), f.addEventListener("scroll", u, { capture: !0, passive: !0 }), window.addEventListener("resize", u), () => {
      v(), o.current && cancelAnimationFrame(o.current), f.removeEventListener("pointerdown", g, !0), window.removeEventListener("pointerup", m), window.removeEventListener("pointercancel", v), document.removeEventListener("selectionchange", u), document.removeEventListener("copy", y), document.removeEventListener("keydown", b), f.removeEventListener("scroll", u, { capture: !0 }), window.removeEventListener("resize", u);
    };
  }, [u]), /* @__PURE__ */ $(Re, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    a ? /* @__PURE__ */ h(
      jb,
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
function jb({ bar: e, onDone: t, ref: n }) {
  const [r, o] = _(!1);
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
          X,
          {
            className: "reader-selection-action",
            title: ql ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              Go(e.text).then((s) => o(s));
            },
            children: [
              r ? /* @__PURE__ */ h(So, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ h(To, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((s) => {
          const a = s.icon ?? Ti;
          return /* @__PURE__ */ $(
            X,
            {
              className: "reader-selection-action",
              title: s.hint ? `${s.label}（${s.hint}）` : s.label,
              onClick: () => {
                t(), s.onSelect();
              },
              children: [
                /* @__PURE__ */ h(a, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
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
function jn(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function Ea(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const s = e[o];
    if (s.rects.some((a) => t >= a.x - r && t <= a.x + a.w + r && n >= a.y - r && n <= a.y + a.h + r)) return s;
  }
  return null;
}
function Wb(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((s) => s.page === t && s.pane === n && s.text.trim() === o) ?? null;
}
const Kb = 4e3, qb = 104;
function Vl(e, t) {
  const n = vn();
  if (!n) return null;
  const r = Wl().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, Kb), s = r.map((i) => Wb(t.highlights, i.page, i.pane, o));
  return { mark: () => {
    var l, c;
    const i = r.map(async (u, d) => {
      const f = u.pane;
      if (s[d]) return s[d];
      const p = u.rects[0], v = Fl(e.regions, e.metadata, f, u.page, { x: p.x + Math.min(p.w, 0.01), y: p.y + p.h / 2 });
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
    return (c = (l = globalThis.getSelection) == null ? void 0 : l.call(globalThis)) == null || c.removeAllRanges(), i;
  }, sames: s, done: s.every(Boolean) };
}
function Vb(e, t, n = null) {
  const r = Vl(e, t);
  if (!r) return [];
  const { done: o, mark: s } = r;
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: Iu,
    onSelect: () => {
      o || s();
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: Ei,
    onSelect: () => void s()[0].then((a) => {
      a && n(a);
    })
  }] : []];
}
function Xb({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var c;
  const s = I(null), a = I(0), l = r !== null && (o.current !== r.serial || a.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (c = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : c.id : void 0;
  return D(() => {
    if (!l) return;
    const u = r.serial;
    if (a.current === u) return;
    const d = setTimeout(() => {
      var f, p, v;
      o.current = u, a.current = u, (v = (p = (f = s.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : p.scrollIntoView) == null || v.call(p, { block: "center", behavior: "smooth" });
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
function Yb({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
  const [o, s] = _(!1);
  return /* @__PURE__ */ $(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (a) => a.preventDefault(),
      children: [
        t ? /* @__PURE__ */ $(X, { className: "reader-selection-action", title: "给这段写批注", onClick: t, children: [
          /* @__PURE__ */ h(Ei, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ $(X, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          Go(e.highlight.text).then((a) => {
            s(a), a && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ h(To, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ $(X, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ h(lr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function Jb() {
  const e = rt(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: s, point: a, annotate: i, remove: l } = Xo(), [c, u] = _(null), d = I(0), f = I(!1);
  f.current = !!c;
  const { shellEl: p, versionId: v } = e;
  D(() => {
    if (!p || !r) return;
    const T = p.closest(".reader-stage") ?? p, R = (x) => {
      var ne, Z, ee, re;
      if (x.button !== 0 || ((Z = (ne = globalThis.getSelection) == null ? void 0 : ne.call(globalThis)) == null ? void 0 : Z.isCollapsed) === !1) return;
      const E = Yo(x), A = (re = (ee = E.target) == null ? void 0 : ee.closest) == null ? void 0 : re.call(ee, `[${Le}][${_e}]`), O = A ? Jo(A) : null;
      if (!O) {
        Pn(E.target) && u(null);
        return;
      }
      const F = jn(t.highlights, O.page, O.pane, v), U = Ea(F, (E.clientX - O.left) / O.width, (E.clientY - O.top) / O.height);
      u(U ? { highlight: U, left: Math.max(qb, x.clientX), top: Math.max(8, x.clientY - 42) } : null), U && a(`highlight:${U.id}`, "page");
    }, M = () => u(null), C = (x) => {
      x.key !== "Escape" || !f.current || (x.stopPropagation(), M());
    };
    return T.addEventListener("click", R), T.addEventListener("scroll", M, { capture: !0, passive: !0 }), document.addEventListener("keydown", C), () => {
      T.removeEventListener("click", R), T.removeEventListener("scroll", M, { capture: !0 }), document.removeEventListener("keydown", C);
    };
  }, [p, r, t.highlights, v, a]);
  const { highlights: g, add: m, remove: y } = t, { regions: b, metadata: w } = e, k = L(() => Vb({ regions: b, metadata: w, versionId: v }, { highlights: g, add: m }, o ? i : null), [b, w, v, g, m, o, i]), S = K(() => ({
    mark: async () => {
      const T = Vl({ regions: b, metadata: w, versionId: v }, { highlights: g, add: m });
      return T ? (await Promise.all(T.mark())).filter((M, C) => !!M && !T.sames[C]) : [];
    },
    at: (T, R, M, C) => Ea(jn(g, T, R, v), M, C),
    erasable: ({ id: T }) => !T.startsWith("pending-") && !n.some(({ highlight: R, note: M }) => (R == null ? void 0 : R.id) === T && M),
    remove: ({ id: T }) => y(T),
    restore: ({ id: T, createdAt: R, ...M }) => m(M)
  }), [b, w, v, g, m, y, n]), P = K(() => r ? {
    menuItems: k,
    pageLayer: ({ page: T, pane: R, width: M, height: C, active: x }) => x && R !== "compare" ? /* @__PURE__ */ h(Xb, { highlights: jn(g, T, R, v), width: M, height: C, focus: s, shown: d }) : null,
    book: {
      marker: S,
      paint: (T, R) => jn(g, T, R, v).map(({ id: M, rects: C }) => ({
        kind: "highlight",
        id: M,
        rects: C,
        pointed: (s == null ? void 0 : s.from) === "list" && s.key === `highlight:${M}` ? s.serial : void 0
      }))
    }
  } : {}, [r, k, g, v, s, S]);
  return Mt(P), /* @__PURE__ */ $(Re, { children: [
    c ? /* @__PURE__ */ h(
      Yb,
      {
        picked: c,
        onClose: () => u(null),
        onAnnotate: o ? () => {
          u(null), i(c.highlight);
        } : null,
        onRemove: () => {
          u(null);
          const T = n.find(({ highlight: R }) => (R == null ? void 0 : R.id) === c.highlight.id);
          T && l(T).catch(() => {
          });
        }
      }
    ) : null,
    t.error ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const Gb = { id: "highlights", title: "高亮", Component: Jb }, Zb = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', Wn = 1.5;
function Qb(e, t) {
  const n = Ye(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function ew(e) {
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
function tw({ page: e, width: t, height: n, regions: r, metadata: o, text: s, arrivedAt: a }) {
  const { items: i, scale: l } = K(() => {
    var f;
    const c = [];
    let u = 0;
    const d = [...r].sort((p, v) => (p.readingOrder ?? 0) - (v.readingOrder ?? 0));
    for (const p of d) {
      const v = Qb(p, s);
      if (!v) continue;
      const g = ct(p, o, "source");
      if (!g || g.box.page !== e) continue;
      const m = ut(g, t, n);
      !m || m.width < 2 || m.height < 2 || (!u && ((f = g.pageSize) != null && f.width) && (u = t / g.pageSize.width), c.push({
        order: c.length,
        item: {
          itemId: p.itemId,
          translatedText: v.content,
          status: "html",
          kind: v.kind,
          sourceText: p.source.text || "",
          typography: s === "source" && v.kind !== "display_formula" ? { font_family: Zb } : void 0,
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
    return { items: c, scale: u || 1 };
  }, [r, o, s, e, t, n, a]);
  return i.length ? /* @__PURE__ */ h("div", { className: "reader-html-page", "data-html-page": e, "data-html-text": s, children: i.map(({ item: c, order: u }) => /* @__PURE__ */ h(
    "div",
    {
      className: "reader-html-block",
      "data-html-block": c.itemId,
      "data-html-kind": c.kind,
      style: { "--reader-html-order": u },
      children: /* @__PURE__ */ h(Bo, { item: c, pageScale: l })
    },
    `${c.itemId}:${c.changedAtSeq}`
  )) }) : null;
}
const nw = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], xa = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function rw() {
  var P;
  const e = rt(), [t, n] = _(null), [r, o] = _(0), [s, a] = _(!1), i = K(() => ew(e.regions), [e.regions]), l = Ud(e.jobId, t === "translated"), c = l.status === "ready" ? l : null, { generateNow: u } = l, d = l.status === "unavailable" ? l : null, f = l.status === "generating", p = ((P = c == null ? void 0 : c.source.background) == null ? void 0 : P.url) || "", [v, g] = _(null);
  D(() => {
    if (g(null), !p) return;
    const T = new AbortController();
    return Di(p, T.signal).then((R) => {
      !T.signal.aborted && R && g(R);
    }).catch((R) => {
      T.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", R);
    }), () => T.abort();
  }, [p]);
  const m = !e.sourceOnly, { metadata: y, visibleMode: b, setWorkspace: w, translatedPane: k } = e, S = K(() => {
    const T = (R) => {
      n(R), o(Date.now()), R && b === "translated" && w("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? c ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: Au,
        pressed: !!t,
        popup: (R) => /* @__PURE__ */ $("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          nw.filter((M) => M.value !== "translated" || m).map((M) => /* @__PURE__ */ h(
            X,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === M.value,
              title: M.hint,
              onClick: () => {
                T(M.value), R();
              },
              children: M.label
            },
            M.label
          )),
          t === "translated" && d ? /* @__PURE__ */ $(Re, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ $("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              xa[d.reason] || xa.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ h(
              X,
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
          t === "translated" && f ? /* @__PURE__ */ $(Re, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          k.canHtml ? /* @__PURE__ */ $(Re, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              X,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": k.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  k.setUsePdf(!k.usePdf), R();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          c ? /* @__PURE__ */ $(Re, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              X,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": s,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  a((M) => !M), t || T("translated"), R();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: R, width: M, height: C, pane: x, active: E }) => !E || x !== "source" ? null : t === "translated" && c ? /* @__PURE__ */ h(
        Uo,
        {
          source: c.source,
          page: R,
          width: M,
          height: C,
          fontFamily: c.fontFamily,
          arrivedAt: r,
          charRise: s,
          backgroundPdf: v
        }
      ) : /* @__PURE__ */ h(
        tw,
        {
          page: R,
          width: M,
          height: C,
          regions: i.get(R) ?? [],
          metadata: y,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, y, m, b, w, c, s, d, f, u, v, k]);
  return Mt(S), null;
}
const ow = { id: "html-page", title: "HTML 页", Component: rw };
function Xl(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function so(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = Xl(e, t), r.fillRect(0, 0, 1, 1);
  const [o, s, a] = r.getImageData(0, 0, 1, 1).data;
  return [o, s, a];
}
const hr = ["danger", "accent", "ok"], Yl = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function mr(e) {
  return e != null && e.tool ? e.tool === "pen" ? hr.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function Jl(e, t) {
  !t || t === mr(e) ? e.setTool(null) : hr.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const Gl = (e, t) => hr.includes(e) ? so(`var(--${e})`, t) : [0, 0, 0];
function sw({ tool: e, picture: t }) {
  const n = I(null);
  return D(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", Gl(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ h("canvas", { ref: n, "aria-hidden": !0 });
}
function Zl({ ink: e, titles: t, onPick: n }) {
  const r = mr(e);
  return /* @__PURE__ */ h(Re, { children: Yl.map(({ key: o, picture: s, label: a }) => /* @__PURE__ */ h(
    X,
    {
      className: "reader-ink-pen",
      "aria-label": a,
      title: (t == null ? void 0 : t[o]) ?? a,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        Jl(e, o), n == null || n();
      },
      children: /* @__PURE__ */ h(sw, { tool: o, picture: s })
    },
    o
  )) });
}
function aw(e) {
  const t = mr(e), [n, r] = _(null);
  return D(() => {
    var a;
    const o = (a = Yl.find(({ key: i }) => i === t)) == null ? void 0 : a.picture;
    if (!t || !o) return;
    let s = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, Gl(t, document.body))).then((i) => {
      s || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function iw(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function lw({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ $(Re, { children: [
    /* @__PURE__ */ h(Zl, { ink: e, onPick: r }),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(X, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(xi, { size: 17, strokeWidth: 2, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ h(
      X,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ h(lr, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ h(
      X,
      {
        className: "reader-ink-tool",
        "aria-label": "退出画笔",
        title: "退出画笔（Esc）",
        "data-ink-exit": "true",
        onClick: () => {
          e.setTool(null), r();
        },
        children: /* @__PURE__ */ h(bt, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function Pa({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(lw, { ink: e, page: t, onPick: n }) });
}
function cw(e) {
  const t = I(e);
  t.current = e, D(() => {
    const n = (r) => {
      if (iw(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const uw = "danger", ao = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function Ql(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const Ma = 0.015, io = "retainpdf.reader.ink.v1:";
function Ra(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(io + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function dw(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(io + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(io + e);
    } catch {
    }
}
function ec(e, t, n, r, o, s) {
  const a = Ma * Ma;
  return e.filter((i) => Zo(i, t, n) && i.points.some(([l, c]) => (l - r) ** 2 + ((c - o) * s) ** 2 <= a)).map((i) => i.id);
}
function Zo(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function tc(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function fw(e) {
  const [t, n] = _(null), [r, o] = _(uw), [s, a] = _(() => Ra(e)), i = I(s), l = I([]);
  D(() => {
    const m = Ra(e);
    i.current = m, a(m), l.current = [];
  }, [e]);
  const c = L((m) => {
    i.current = m, a(m), dw(e, m);
  }, [e]), u = L((m) => {
    const y = i.current, b = m(y);
    b !== y && (l.current = [...l.current.slice(-49), y], c(b));
  }, [c]), d = L((m) => {
    if (m.points.length < 1) return "";
    const y = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((b) => [...b, { ...m, id: y }]), y;
  }, [u]), f = L((m) => {
    u((y) => [...y, ...m.filter((b) => !y.some(({ id: w }) => w === b.id))]);
  }, [u]), p = L((m) => {
    m.length && u((y) => y.filter((b) => !m.includes(b.id)));
  }, [u]), v = L((m) => {
    u((y) => y.some((b) => b.page === m) ? y.filter((b) => b.page !== m) : y);
  }, [u]), g = L(() => {
    const m = l.current.pop();
    m && c(m);
  }, [c]);
  return K(
    () => ({ tool: t, color: r, strokes: s, setTool: n, setColor: o, add: d, restore: f, erase: p, undo: g, clearPage: v }),
    [t, r, s, d, f, p, g, v]
  );
}
const hw = "reader-ink-layer";
function mw(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([s, a]) => `${(s * t).toFixed(1)} ${(a * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function Ia({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: mw(e.points, t, n),
      style: { stroke: Ql(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function pw({ page: e, pane: t, width: n, height: r, ink: o, cursor: s }) {
  const [a, i] = _(null), l = I(!1), c = o.strokes.filter((y) => Zo(y, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !c.length) return null;
  const f = (y) => {
    const b = y.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (y.clientX - b.left) / Math.max(1, b.width))),
      Math.min(1, Math.max(0, (y.clientY - b.top) / Math.max(1, b.height)))
    ];
  }, p = (y, b) => o.erase(ec(o.strokes, e, t, y, b, r / Math.max(1, n))), v = (y) => {
    if (!o.tool || y.button !== 0) return;
    y.preventDefault(), y.stopPropagation(), y.currentTarget.setPointerCapture(y.pointerId), l.current = !0;
    const [b, w] = f(y);
    o.tool === "eraser" ? p(b, w) : i([[b, w]]);
  }, g = (y) => {
    if (!l.current || !o.tool) return;
    y.stopPropagation();
    const [b, w] = f(y);
    o.tool === "eraser" ? p(b, w) : i((k) => k ? tc(k, b, w) : [[b, w]]);
  }, m = (y) => {
    l.current && (l.current = !1, y.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: ao[o.tool], points: a }), i(null));
  };
  return /* @__PURE__ */ $(
    "svg",
    {
      className: hw,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && s ? { cursor: s } : void 0,
      onPointerDown: v,
      onPointerMove: g,
      onPointerUp: m,
      onPointerCancel: m,
      children: [
        c.map((y) => /* @__PURE__ */ h(Ia, { stroke: y, width: n, height: r }, y.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(Ia, { stroke: { tool: o.tool, color: d, width: ao[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const gw = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function yw(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Hr,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ $("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h(Hr, { ...Ne }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: Ql(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (n) => /* @__PURE__ */ h(Pa, { ink: e, onPick: n })
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ h(Pa, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: s, active: a }) => a ? /* @__PURE__ */ h(pw, { page: n, pane: r, width: o, height: s, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => Zo(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: gw
  };
}
function bw() {
  const e = rt(), t = fw(e.resetKey);
  cw(t);
  const n = aw(t), r = K(() => yw(t, n), [t, n]);
  return Mt(r), null;
}
const ww = { id: "ink", title: "画笔", Component: bw }, vw = vo(() => import("./ReaderMarkdownPanel-CZ52558_.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), nc = { id: "markdown", label: "Markdown", short: "MD", Icon: Nu, needsJob: !0 };
function kw() {
  const e = rt(), t = e.activePanel === nc.id;
  if (!Hl(t)) return null;
  const r = /* @__PURE__ */ h(wo, { fallback: null, children: /* @__PURE__ */ h(vw, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? Ao(r, e.panelHost) : r;
}
const Sw = {
  id: "markdown",
  title: "Markdown",
  Component: kw,
  panels: [nc]
}, rc = "reader-xref", lo = "data-xref", gn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, Tw = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${gn})`), Ew = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function co(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function xw(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function Pw(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function Mw(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const l = Ye(i);
    return l === "figure" || l === "table" || l === "formula";
  }, s = (i) => {
    const l = [];
    for (let c = t + i; o(e[c]) && l.length < 40; c += i) l.push(e[c]);
    return i < 0 ? l.reverse() : l;
  }, a = s(n === "table" ? 1 : -1);
  return a.length ? a : s(n === "table" ? -1 : 1);
}
function Rw(e, t, n) {
  return (e.find((o) => Ye(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function Iw(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const s = Ye(r), a = Pw(r);
    if (s === "formula") {
      for (const v of a.matchAll(Ew)) {
        const g = co(v[1]);
        g && n({ key: `equation:${g}`, kind: "equation", label: g, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (s !== "text" && s !== "region") return;
    const i = Tw.exec(a);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && a.length > 400) return;
    const c = xw(i[1]), u = co(i[2]), d = Mw(e, o, c), f = [...d.map((v) => v.itemId), r.itemId], p = new Map(e.map((v, g) => [v.itemId, g]));
    f.sort((v, g) => (p.get(v) ?? 0) - (p.get(g) ?? 0)), n({ key: `${c}:${u}`, kind: c, label: u, itemId: Rw(d, r, c), itemIds: f, captionId: r.itemId });
  }), t;
}
const Aw = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${gn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${gn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${gn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${gn})\s*[）)]`, "g"), kind: () => "equation" }
];
function Nw(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: s } of Aw) {
    o.lastIndex = 0;
    for (const a of e.matchAll(o)) {
      const i = a.length > 2 ? a[1] : "", l = co(a[a.length - 1]), c = `${s(i)}:${l}`;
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
function _w(e, t) {
  return Nw(e, t).map((n) => ({ start: n.start, end: n.end, className: rc, attrs: { [lo]: n.key } }));
}
const Lw = { figure: "图", table: "表", equation: "式" };
function Aa(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${Lw[e.kind]} ${e.label}`;
}
const Na = { figure: "图", table: "表", formula: "公式", text: "文字" }, vt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function Cw(e, t, n) {
  const r = ct(e, t, n), o = r ? ut(r, 1, 1) : null;
  if (!r || !o) return null;
  const s = yl({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: a, height: i } = r.pageSize;
  return { page: r.box.page, fraction: s, aspect: s.height * i / Math.max(1e-6, s.width * a) };
}
function $w(e, t, n) {
  let r = 0, o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0, l = null;
  for (const u of e) {
    const d = ct(u, t, n), f = d ? ut(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, l = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), s = Math.min(s, f.top), a = Math.max(a, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !l) return null;
  const c = yl({ left: o, top: s, width: a - o, height: i - s });
  return { page: r, fraction: c, aspect: c.height * l.height / Math.max(1e-6, c.width * l.width) };
}
function Dw(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function Ow(e, t) {
  const n = (o) => {
    const s = Ye(o);
    return s === "figure" || s === "table" ? "visual" : s;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function Fw({
  itemId: e,
  regions: t,
  metadata: n,
  documents: r,
  panes: o,
  translatedLayout: s = null,
  onNavigate: a,
  onClose: i
}) {
  var C;
  const l = t.find((x) => x.itemId === e) ?? null, c = K(() => l ? Ow(t, l) : [], [t, l]), u = l ? c.indexOf(l) : -1, [d, f] = _(vt.indexOf(1)), p = vt[d], v = I(null), [g, m] = _(0);
  Oe(() => {
    const x = v.current;
    if (!x) return;
    const E = () => m(x.clientWidth);
    E();
    const A = typeof ResizeObserver == "function" ? new ResizeObserver(E) : null;
    return A == null || A.observe(x), () => A == null ? void 0 : A.disconnect();
  }, []);
  const y = L((x) => {
    const E = c[u + x];
    E && a(E.itemId);
  }, [c, u, a]);
  D(() => {
    const x = (E) => {
      if (E.key === "Escape")
        E.preventDefault(), i();
      else if (E.key === "ArrowLeft")
        E.preventDefault(), y(-1);
      else if (E.key === "ArrowRight")
        E.preventDefault(), y(1);
      else if (E.key === "+" || E.key === "=")
        E.preventDefault(), f((A) => Math.min(vt.length - 1, A + 1));
      else if (E.key === "-" || E.key === "_")
        E.preventDefault(), f((A) => Math.max(0, A - 1));
      else if (E.key === "0")
        E.preventDefault(), f(vt.indexOf(1));
      else
        return;
      E.stopPropagation();
    };
    return window.addEventListener("keydown", x, !0), () => window.removeEventListener("keydown", x, !0);
  }, [i, y]), D(() => {
    const x = v.current;
    if (!x) return;
    const E = (A) => {
      !A.ctrlKey && !A.metaKey || (A.preventDefault(), f((O) => Math.max(0, Math.min(vt.length - 1, O + (A.deltaY < 0 ? 1 : -1)))));
    };
    return x.addEventListener("wheel", E, { passive: !1 }), () => x.removeEventListener("wheel", E);
  }, []);
  const b = I(null);
  if (!l) return null;
  const w = Ye(l), k = o.map((x) => ({
    pane: x,
    pdf: (x === "translated" && s ? r.source : r[x]) ?? null,
    where: Cw(l, n, x)
  })).filter((x) => !!(x.pdf && x.where)), S = 16, P = typeof window > "u" ? 800 : window.innerHeight, T = Math.min(880, P * 0.9) - 56 - 32 - (k.length > 1 ? 26 : 0), R = k.length ? Dw(Math.max(120, (g - S * (k.length - 1) - 32) / k.length), T, k.map((x) => x.where.aspect)) : 0, M = ((C = k[0]) == null ? void 0 : C.where.page) ?? l.source.page;
  return /* @__PURE__ */ $("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${Na[w] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ $("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ $("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ $("span", { className: "reader-zoom-title", children: [
          Na[w] ?? "这一块",
          " · 第 ",
          M,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${c.length}` : "" }),
        /* @__PURE__ */ $("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h(It, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => y(-1), children: /* @__PURE__ */ h(ko, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(It, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= c.length - 1, onClick: () => y(1), children: /* @__PURE__ */ h(Mo, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(It, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((x) => Math.max(0, x - 1)), children: /* @__PURE__ */ h(Pi, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ $(X, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(vt.indexOf(1)), children: [
            Math.round(p * 100),
            "%"
          ] }),
          /* @__PURE__ */ h(It, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === vt.length - 1, onClick: () => f((x) => Math.min(vt.length - 1, x + 1)), children: /* @__PURE__ */ h(Mi, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(It, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(bt, { size: 16, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ h(
        "div",
        {
          ref: v,
          className: "reader-zoom-body",
          onPointerDown: (x) => {
            const E = v.current;
            !E || x.button !== 0 || (b.current = { x: x.clientX, y: x.clientY, left: E.scrollLeft, top: E.scrollTop }, E.setPointerCapture(x.pointerId));
          },
          onPointerMove: (x) => {
            const E = v.current, A = b.current;
            !E || !A || (E.scrollLeft = A.left - (x.clientX - A.x), E.scrollTop = A.top - (x.clientY - A.y));
          },
          onPointerUp: () => {
            b.current = null;
          },
          children: k.length && g ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: S }, children: k.map(({ pane: x, pdf: E, where: A }) => /* @__PURE__ */ $("figure", { className: "reader-zoom-column", children: [
            k.length > 1 ? /* @__PURE__ */ h("figcaption", { children: x === "source" ? "原文" : "译文" }) : null,
            x === "translated" && s ? /* @__PURE__ */ h(oc, { layout: s, pdf: E, where: A, cssWidth: R * p }) : /* @__PURE__ */ h(
              _n,
              {
                className: "reader-zoom-canvas",
                pdf: E,
                page: A.page,
                region: A.fraction,
                cssWidth: R * p,
                label: `${x === "source" ? "原文" : "译文"}第 ${A.page} 页`
              }
            )
          ] }, x)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: g ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function oc({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, s = r / Math.max(1e-6, n.fraction.width), a = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ $("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(_n, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * s, top: -n.fraction.top * a, width: s, height: a },
        children: /* @__PURE__ */ h(
          Uo,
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
const zw = 380, Bw = 320, Bt = 8;
function Hw(e, t, n) {
  const r = Math.max(Bt, Math.min(e.left, n.width - t.width - Bt)), o = e.bottom + Bt, s = o + t.height <= n.height - Bt ? o : Math.max(Bt, e.top - Bt - t.height);
  return { left: r, top: s };
}
function Uw({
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
    const v = p === "translated" && !r.translated ? o : null, g = v ? r.source : r[p], m = g ? $w(s, n, p) : null;
    if (g && m) {
      i = { pdf: g, where: m, layout: v };
      break;
    }
  }
  if (!i) return null;
  const l = Math.round(Math.min(zw, Bw / Math.max(0.05, i.where.aspect))), c = Math.round(l * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = Hw(e.anchor, { width: Math.max(l, 160) + 16, height: c + 16 }, u);
  return /* @__PURE__ */ $("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ $("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: Aa(e.target) }),
      /* @__PURE__ */ $("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(oc, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: l }) : /* @__PURE__ */ h(_n, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: l, label: Aa(e.target) })
  ] });
}
const jw = 250;
function Ww(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function Kw(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1), a = n === "back" ? { back: s, forward: [...e.forward, t] } : { back: [...e.back, t], forward: s };
  return { to: o, history: a };
}
function qw({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, s] = _(null), [a, i] = _({ back: [], forward: [] }), l = I(a);
  l.current = a;
  const c = I(null), u = I({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = L(() => {
    const { shellEl: p, primaryPane: v } = u.current;
    return Vt(p, v);
  }, []);
  D(() => {
    if (!e) return;
    const p = (w) => {
      var k, S;
      return (S = (k = w.target) == null ? void 0 : k.closest) == null ? void 0 : S.call(k, `.${rc}`);
    }, v = () => {
      c.current != null && window.clearTimeout(c.current), c.current = null;
    }, g = (w) => {
      var T;
      const k = p(w);
      if (!k) return;
      const S = u.current.index.get(k.getAttribute(lo) || "");
      if (!S) return;
      const P = ((T = k.closest("[data-reader-pane]")) == null ? void 0 : T.getAttribute("data-reader-pane")) || u.current.primaryPane;
      v(), c.current = window.setTimeout(() => {
        const R = k.getBoundingClientRect();
        s({ target: S, pane: P, anchor: { left: R.left, top: R.top, right: R.right, bottom: R.bottom } });
      }, jw);
    }, m = (w) => {
      const k = p(w);
      !k || k.contains(w.relatedTarget) || (v(), s(null));
    }, y = (w) => {
      var R, M;
      const k = p(w);
      if (!k || w.button !== 0 || w.metaKey || w.ctrlKey || w.shiftKey || `${((R = window.getSelection) == null ? void 0 : R.call(window)) || ""}`.trim()) return;
      const S = u.current.index.get(k.getAttribute(lo) || "");
      if (!S) return;
      w.preventDefault(), w.stopPropagation(), v(), s(null);
      const P = ((M = k.closest("[data-reader-pane]")) == null ? void 0 : M.getAttribute("data-reader-pane")) || u.current.primaryPane, T = d();
      T && i((C) => Ww(C, T)), u.current.follow(S, P);
    }, b = () => {
      v(), s(null);
    };
    return e.addEventListener("pointerover", g), e.addEventListener("pointerout", m), e.addEventListener("click", y, !0), e.addEventListener("scroll", b, { passive: !0 }), () => {
      v(), e.removeEventListener("pointerover", g), e.removeEventListener("pointerout", m), e.removeEventListener("click", y, !0), e.removeEventListener("scroll", b);
    };
  }, [e, d]);
  const f = L((p) => {
    const v = d();
    if (!v) return !1;
    const g = Kw(l.current, v, p);
    if (!g) return !1;
    const { shellEl: m, primaryPane: y } = u.current;
    return Nt(m, g.to, "auto", y) ? (i(g.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: L(() => s(null), []),
    canGoBack: a.back.length > 0,
    backPage: a.back.length ? a.back[a.back.length - 1].page : null,
    goBack: L(() => f("back"), [f])
  };
}
const Vw = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function Xw() {
  const e = rt(), t = K(() => Iw(e.regions), [e.regions]), { jumpToBlock: n } = e, r = L((a, i) => n(a.itemId, i, "引用"), [n]), o = qw({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), s = K(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (a) => _w(a, t) : void 0,
    shortcuts: Vw
  }), [t]);
  return Mt(s), /* @__PURE__ */ $(Re, { children: [
    o.preview ? /* @__PURE__ */ h(Uw, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ $(X, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ h(_u, { size: 14, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const Yw = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: Xw }, _a = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), sc = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, Jw = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function Gw(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function Ir([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function tt(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, s = { ...o.items };
  for (const a of n) s[a] = r(s[a] ?? Gw(a));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: s } } };
}
function at(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function La(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function Zw(e) {
  return e.role === "reviewer" ? `审校${Ir(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${Ir(e.range)}` : `翻译${Ir(e.range)}`;
}
function Qw(e, t) {
  var a, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], s = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const l = s.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let c = {
        ...s,
        pages: { ...s.pages, [r]: { ...l, steps: { ...l.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (c = { ...c, stage: `${sc[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(c.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        c = tt(c, r, u.map((d) => d.id), (d) => at(d, n, "排好版，落到书页上", "done", { status: "done" })), c = { ...c, counts: { ...c.counts, done: c.counts.done + u.length } };
      }
      return c;
    }
    case "items_skipped": {
      let l = s;
      for (const { item_id: c, reason: u } of t.items)
        l = tt(l, r, [c], (d) => at(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return l;
    }
    case "batch_sent": {
      const l = s.batches[t.batch_id], c = { role: t.role, section: t.section ?? null, ids: [...(l == null ? void 0 : l.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${c.section ? `（第 ${c.section} 节）` : ""}`;
      return tt({ ...s, batches: { ...s.batches, [t.batch_id]: c }, stage: Zw(c) }, r, o, (p) => at(
        p,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return tt(s, r, o.slice(0, 1), (l) => ({ ...l, status: l.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return tt(s, r, ((a = s.batches[t.batch_id]) == null ? void 0 : a.ids) ?? o, (l) => at(l, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const l = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, c = ((i = s.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = tt(s, r, t.ok_ids, (f) => at(f, n, c ? `审校看完 · ${l}` : `译好了 · ${l}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = tt(u, r, d, (f) => at(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const l = t.route === "keep_origin" || t.route === "dead_letter", c = tt(s, r, o, (u) => at(u, n, `${Jw[t.route]}：${t.reason}`, l ? "kept" : "retry", {
        status: l ? "kept" : "retry",
        note: l ? t.reason : u.note
      }));
      return { ...c, counts: { ...c.counts, retries: c.counts.retries + (l ? 0 : o.length) } };
    }
    case "term_learned": {
      let l = tt(s, r, o.slice(0, 1), (c) => at(c, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...c.terms, { source: t.source, target: t.target }] }));
      return l = { ...l, counts: { ...l.counts, terms: l.counts.terms + 1 } }, o[0] ? La(l, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : l;
    }
    case "review_change": {
      let l = tt(s, r, o.slice(0, 1), (c) => at(c, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: c.draft.includes(t.before) ? c.draft.replace(t.before, t.after) : c.draft,
        edits: [...c.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return l = { ...l, counts: { ...l.counts, edits: l.counts.edits + 1 } }, o[0] ? La(l, r, { kind: "edit", itemId: o[0], text: t.reason }) : l;
    }
    case "item_doubt": {
      const l = tt(s, r, o.slice(0, 1), (c) => at(c, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...l, counts: { ...l.counts, doubts: l.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...s, thinking: t.text };
    default:
      return s;
  }
}
function ev(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function tv(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const nv = sc, rv = 1800;
function ov() {
  let e = _a, t = [];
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
      a && t.push(s), e = Qw(e, s), o();
    },
    finish() {
      e = ev(e), o();
    },
    reset(s = !0) {
      e = _a, s || (t = []), o();
    },
    recorded: () => t
  };
}
function sv(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let s = 0;
  return r.forEach((a, i) => {
    const l = i ? Math.min(Math.max(a.ts - r[i - 1].ts, 0), rv) : 0;
    s += l / t, o.push(setTimeout(() => e.push(a, !1), s));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, s + 200)), () => o.forEach(clearTimeout);
}
function ac(e, t) {
  return Dt(e.subscribe, () => e.get().pages[t]);
}
function av(e) {
  return Dt(e.subscribe, e.get);
}
function iv({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = K(() => ov(), [r]), s = Dt(o.subscribe, () => o.get().started), [a, i] = _(!0), [l, c] = _(/* @__PURE__ */ new Map()), [u, d] = _(!1), f = I(null), [p, v] = _("");
  D(() => {
    n && v(r);
  }, [n, r]);
  const g = p === r;
  D(() => {
    if (!e || !t || !g) return;
    const y = new AbortController();
    return e.stream(t, { signal: y.signal, onEvent: (b) => o.push(b) }).then(() => {
      y.signal.aborted || o.finish();
    }, () => {
    }), () => y.abort();
  }, [e, t, g, o]), D(() => {
    if (!s || !t) return;
    const y = _i();
    if (!y) return;
    const b = new AbortController();
    return y.fetchLayout(t, { signal: b.signal }).then(
      (w) => c(new Map(w.pages.map((k) => [k.page_idx, k]))),
      () => {
      }
    ), () => b.abort();
  }, [s, t]), D(() => () => {
    var y;
    return (y = f.current) == null ? void 0 : y.call(f);
  }, [o]);
  const m = L((y) => {
    var b;
    (b = f.current) == null || b.call(f), i(!0), d(!0), f.current = sv(o, y, () => d(!1));
  }, [o]);
  return { store: o, started: s, shown: a, setShown: i, layout: l, replaying: u, replay: m };
}
const lv = 58;
function cv(e) {
  const [t, n] = _(null);
  return Oe(() => {
    if (!e) return;
    const r = () => {
      const s = e.getBoundingClientRect();
      n({ top: s.top + lv, left: s.left + s.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function uv({ trace: e, shellEl: t, total: n }) {
  const r = av(e.store), o = cv(t), [s, a] = _(0);
  if (D(() => {
    r.counts.terms && a((p) => p + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const p of Object.values(r.pages))
    for (const v of Object.values(p.items)) (v.status === "done" || v.status === "skipped" || v.status === "kept") && (i += 1);
  const l = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: c, edits: u, doubts: d, retries: f } = r.counts;
  return Ao(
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
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ $(Re, { children: [
              /* @__PURE__ */ $(X, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ h(Lu, { size: 12, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ h(X, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ h(X, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ h(bt, { size: 13, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ h("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const dv = 45, fv = 0.9;
function hv() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function mv(e, t = !0) {
  const n = [...e], r = !t || hv() || typeof requestAnimationFrame != "function", [o, s] = _(r ? n.length : 0), a = I(e), i = I(o);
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
      const v = l - i.current, g = Math.max(dv, v / fv);
      i.current = Math.min(l, i.current + Math.max(1, Math.round(g * p))), s(i.current), i.current < l && (c = requestAnimationFrame(d));
    };
    return i.current < l ? c = requestAnimationFrame(d) : s(l), () => cancelAnimationFrame(c);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const Ca = {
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
function pv(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function gv({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = mv(e.draft, !n), o = { fontSize: `${t}px` };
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
function yv({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ $("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ $("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ h("span", { children: "这一段的经历" }),
      /* @__PURE__ */ h(X, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ h(bt, { size: 13, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("ol", { className: "reader-trace-timeline", children: e.history.map((o, s) => /* @__PURE__ */ $("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ h("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ h("span", { children: o.text })
    ] }, s)) })
  ] });
}
function bv({ store: e, pageIdx: t }) {
  const n = ac(e, t);
  if (!n) return null;
  const { done: r, active: o } = tv(n), s = ["ocr", "translate", "review", "render"], a = r === 4 ? "这一页翻完了" : o ? `这一页正在${nv[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ $("div", { className: "reader-trace-ring", title: a, "aria-label": a, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: s.map((i, l) => {
      const c = n.steps[i], u = (l * 90 + 6 - 90) * (Math.PI / 180), d = (l * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": c ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function wv({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [s, a, i, l] = e.bbox, c = (t == null ? void 0 : t.status) ?? "queued", u = { left: s * n, top: a * n, width: (i - s) * n, height: (l - a) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ $("div", { className: "reader-trace-block", "data-state": c, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && pv(t) ? /* @__PURE__ */ h(gv, { item: t, fontPx: d }) : null,
    t && c !== "queued" ? /* @__PURE__ */ h(X, { className: "reader-trace-tag", "data-state": c, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: c === "skipped" && t.note ? `${Ca.skipped} · ${t.note}` : Ca[c] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(yv, { item: t, onClose: () => o(null) }) : null
  ] });
}
function vv({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, s = ac(e, o), [a, i] = _(null), l = I(e.get().fxSeq);
  if (D(() => {
    if (!a) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [a]), !t) return null;
  const c = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ $("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(wv, { block: d, item: s == null ? void 0 : s.items[d.item_id], scale: c, open: a === d.item_id, onOpen: i }, d.item_id)),
    ((s == null ? void 0 : s.fx) ?? []).filter((d) => d.id > l.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * c, top: f.bbox[1] * c }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(bv, { store: e, pageIdx: o })
  ] });
}
function kv() {
  const e = rt(), t = K(() => {
    try {
      return Ze().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = iv({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: s, setShown: a, layout: i } = n, l = K(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), c = K(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: s ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: Cu,
      place: "bottom",
      pressed: s,
      onClick: () => a((u) => !u)
    }],
    pageLayer: s ? ({ page: u, width: d, pane: f, active: p }) => f === "source" && p ? /* @__PURE__ */ h(vv, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, s, a, r, i]);
  return Mt(c), o && s ? /* @__PURE__ */ h(uv, { trace: n, shellEl: e.shellEl, total: l }) : null;
}
const Sv = { id: "translation-trace", title: "翻译过程", Component: kv }, pr = [ww, Sw, Sb, Nb, Yw, Gb, yb, Sv, ow];
function Qo(e = pr) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: s, needsJob: a }) => ({ id: n, label: r, short: o, Icon: s, needsJob: a })));
}
function Tv(e, t = pr) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function Ev(e) {
  const t = nt(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(Re, { children: (e.tabs ?? Qo()).map(({ id: a, label: i, Icon: l, needsJob: c }) => {
    const u = n === a, d = c && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ h(
      "button",
      {
        type: "button",
        className: "reader-panel-toggle",
        "aria-label": f,
        "aria-pressed": u,
        title: d ? `${i} 需打开任务阅读` : i,
        disabled: d,
        onClick: () => u ? s() : o(a),
        children: /* @__PURE__ */ h(l, { className: "reader-close-home-icon", ...Ne, "aria-hidden": !0 })
      },
      a
    );
  }) });
}
function xv(e) {
  const t = nt(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, s = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = Qo().map(({ id: l, label: c, short: u, Icon: d, needsJob: f }) => ({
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
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: l, label: c, Icon: u, disabled: d, selected: f, badge: p, onClick: v }) => /* @__PURE__ */ $(
      "button",
      {
        type: "button",
        role: "tab",
        "aria-selected": f,
        className: `reader-assistant-dock-tab${f ? " is-active" : ""}`,
        title: d ? `${c} 需打开任务阅读` : c,
        disabled: d,
        onClick: v,
        children: [
          /* @__PURE__ */ h(u, { size: 15, strokeWidth: 2.15, "aria-hidden": !0 }),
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
        children: /* @__PURE__ */ h(bt, { size: 16, strokeWidth: 2.25, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function Pv(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function Mv(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function Rv(e) {
  return e / 100 * window.innerHeight;
}
function Iv(e) {
  return e / 100 * window.innerWidth;
}
function Av(e) {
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
  const [o, s] = Av(n);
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
      r = Mv(t, o);
      break;
    }
    case "em": {
      r = Pv(t, o);
      break;
    }
    case "vh": {
      r = Rv(o);
      break;
    }
    case "vw": {
      r = Iv(o);
      break;
    }
  }
  return r;
}
function qe(e) {
  return parseFloat(e.toFixed(3));
}
function Qt({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function uo(e) {
  const { panels: t } = e, n = Qt({ group: e });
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
      a = qe(u / n * 100);
    }
    let i;
    if (s.defaultSize !== void 0) {
      const u = yn({
        groupSize: n,
        panelElement: o,
        styleProp: s.defaultSize
      });
      i = qe(u / n * 100);
    }
    let l = 0;
    if (s.minSize !== void 0) {
      const u = yn({
        groupSize: n,
        panelElement: o,
        styleProp: s.minSize
      });
      l = qe(u / n * 100);
    }
    let c = 100;
    if (s.maxSize !== void 0) {
      const u = yn({
        groupSize: n,
        panelElement: o,
        styleProp: s.maxSize
      });
      c = qe(u / n * 100);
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
function Ie(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function fo(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? Nv : _v
  );
}
function Nv(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function _v(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function ic(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function lc(e, t) {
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
function Lv({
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
    const { x: i, y: l } = lc(r, a), c = e === "horizontal" ? i : l;
    c < s && (s = c, o = a);
  }
  return Ie(o, "No rect found"), o;
}
let Kn;
function Cv() {
  return Kn === void 0 && (typeof matchMedia == "function" ? Kn = !!matchMedia("(pointer:coarse)").matches : Kn = !1), Kn;
}
function cc(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, s = fo(
    n,
    Array.from(t.children).filter(ic).map((v) => ({ element: v }))
  ).map(({ element: v }) => v), a = [];
  let i = !1, l = !1, c = -1, u = -1, d = 0, f, p = [];
  {
    let v = -1;
    for (const g of s)
      g.hasAttribute("data-panel") && (v++, g.hasAttribute("data-disabled") || (d++, c === -1 && (c = v), u = v));
  }
  if (d > 1) {
    let v = -1;
    for (const g of s)
      if (g.hasAttribute("data-panel")) {
        v++;
        const m = r.find(
          (y) => y.element === g
        );
        if (m) {
          if (f) {
            const y = f.element.getBoundingClientRect(), b = g.getBoundingClientRect();
            let w;
            if (l) {
              const k = n === "horizontal" ? new DOMRect(
                y.right,
                y.top,
                0,
                y.height
              ) : new DOMRect(
                y.left,
                y.bottom,
                y.width,
                0
              ), S = n === "horizontal" ? new DOMRect(b.left, b.top, 0, b.height) : new DOMRect(b.left, b.top, b.width, 0);
              switch (p.length) {
                case 0: {
                  w = [
                    k,
                    S
                  ];
                  break;
                }
                case 1: {
                  const P = p[0], T = Lv({
                    orientation: n,
                    rects: [y, b],
                    targetRect: P.element.getBoundingClientRect()
                  });
                  w = [
                    P,
                    T === y ? S : k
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
                  y.right,
                  b.top,
                  b.left - y.right,
                  b.height
                ) : new DOMRect(
                  b.left,
                  y.bottom,
                  b.width,
                  b.top - y.bottom
                )
              ];
            for (const k of w) {
              let S = "width" in k ? k : k.element.getBoundingClientRect();
              const P = Cv() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (S.width < P) {
                const R = P - S.width;
                S = new DOMRect(
                  S.x - R / 2,
                  S.y,
                  S.width + R,
                  S.height
                );
              }
              if (S.height < P) {
                const R = P - S.height;
                S = new DOMRect(
                  S.x,
                  S.y - R / 2,
                  S.width,
                  S.height + R
                );
              }
              const T = v <= c || v > u;
              !i && !T && a.push({
                group: e,
                groupSize: Qt({ group: e }),
                panels: [f, m],
                separator: "width" in k ? void 0 : k,
                rect: S
              }), i = !1;
            }
          }
          l = !1, f = m, p = [];
        }
      } else if (g.hasAttribute("data-separator")) {
        g.ariaDisabled !== null && (i = !0);
        const m = o.find(
          (y) => y.element === g
        );
        m ? p.push(m) : (f = void 0, p = []);
      } else
        l = !0;
  }
  return a;
}
var St;
class uc {
  constructor() {
    ks(this, St, {});
  }
  addListener(t, n) {
    const r = on(this, St)[t];
    return r === void 0 ? on(this, St)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = on(this, St)[t];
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
    Ss(this, St, {});
  }
  removeListener(t, n) {
    const r = on(this, St)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
St = new WeakMap();
let Yt = {
  cursorFlags: 0,
  state: "inactive"
};
const es = new uc();
function Lt() {
  return Yt;
}
function $v(e) {
  return es.addListener("change", e);
}
function Dv(e) {
  const t = Yt, n = { ...Yt };
  n.cursorFlags = e, Yt = n, es.emit("change", {
    prev: t,
    next: n
  });
}
function Jt(e) {
  const t = Yt;
  Yt = e, es.emit("change", {
    prev: t,
    next: e
  });
}
const Ov = (e) => e, Ar = () => {
}, dc = 1, fc = 2, hc = 4, mc = 8, $a = 3, Da = 12;
let qn;
function Oa() {
  return qn === void 0 && (qn = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (qn = !0)), qn;
}
function Fv({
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
        if (e && Oa()) {
          const s = (e & dc) !== 0, a = (e & fc) !== 0, i = (e & hc) !== 0, l = (e & mc) !== 0;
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
    return Oa() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const Fa = /* @__PURE__ */ new WeakMap();
function ts(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = Fa.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = Lt();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = Fv({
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
  Fa.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let lt = /* @__PURE__ */ new Map();
const pc = new uc();
function zv(e) {
  lt = new Map(lt), lt.delete(e);
}
function za(e, t) {
  for (const [n] of lt)
    if (n.id === e)
      return n;
}
function Et(e, t) {
  for (const [n, r] of lt)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function Ot() {
  return lt;
}
function ns(e, t) {
  return pc.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function yt(e, t, n) {
  const r = lt.get(e);
  lt = new Map(lt), lt.set(e, t), pc.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function gc(e) {
  const t = Lt();
  let n = !1;
  switch (t.state) {
    case "active":
      Jt({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (ts(e), n = !0, t.hitRegions.forEach((r) => {
        const o = Et(r.group.id, !0);
        yt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Ba(e) {
  e.defaultPrevented || gc(e.currentTarget);
}
function Bv(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const s of t) {
    const a = lc(n, s.rect);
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
function Hv(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function Uv(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: ja(e),
    b: ja(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Ie(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Ua(Ha(n.a)),
    b: Ua(Ha(n.b))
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
const jv = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function Wv(e) {
  const t = getComputedStyle(yc(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function Kv(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || Wv(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || jv.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function Ha(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Ie(n, "Missing node"), Kv(n)) return n;
  }
  return null;
}
function Ua(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function ja(e) {
  const t = [];
  for (; e; )
    t.push(e), e = yc(e);
  return t;
}
function yc(e) {
  const { parentNode: t } = e;
  return Hv(t) ? t.host : t;
}
function qv(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function Vv({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!ic(n) || n.contains(e) || e.contains(n))
    return !0;
  if (Uv(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (qv(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function rs(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const s = cc(o), a = Bv(o.orientation, s, {
      x: e.clientX,
      y: e.clientY
    });
    a && a.distance.x <= 0 && a.distance.y <= 0 && Vv({
      groupElement: o.element,
      hitRegion: a.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(a.hitRegion);
  }), n;
}
function Xv(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function He(e, t, n = 0) {
  return Math.abs(qe(e) - qe(t)) <= n;
}
function it(e, t) {
  return He(e, t) ? 0 : e > t ? 1 : -1;
}
function Kt({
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
  if (it(r, l) < 0)
    if (s) {
      const c = (o + l) / 2;
      it(r, c) < 0 ? r = o : r = l;
    } else
      r = l;
  return r = Math.min(i, r), r = qe(r), r;
}
function Mn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: s
}) {
  if (He(e, 0))
    return t;
  const a = s === "imperative-api", i = Object.values(t), l = Object.values(o), c = [...i], [u, d] = r;
  Ie(u != null, "Invalid first pivot index"), Ie(d != null, "Invalid second pivot index");
  let f = 0;
  switch (s) {
    case "keyboard": {
      {
        const g = e < 0 ? d : u, m = n[g];
        Ie(
          m,
          `Panel constraints not found for index ${g}`
        );
        const {
          collapsedSize: y = 0,
          collapsible: b,
          minSize: w = 0
        } = m;
        if (b) {
          const k = i[g];
          if (Ie(
            k != null,
            `Previous layout not found for panel index ${g}`
          ), He(k, y)) {
            const S = w - k;
            it(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      {
        const g = e < 0 ? u : d, m = n[g];
        Ie(
          m,
          `No panel constraints found for index ${g}`
        );
        const {
          collapsedSize: y = 0,
          collapsible: b,
          minSize: w = 0
        } = m;
        if (b) {
          const k = i[g];
          if (Ie(
            k != null,
            `Previous layout not found for panel index ${g}`
          ), He(k, w)) {
            const S = k - y;
            it(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      break;
    }
    default: {
      const g = e < 0 ? d : u, m = n[g];
      Ie(
        m,
        `Panel constraints not found for index ${g}`
      );
      const y = i[g], { collapsible: b, collapsedSize: w, minSize: k } = m;
      if (b && it(y, k) < 0)
        if (e > 0) {
          const S = k - w, P = S / 2, T = y + e;
          it(T, k) < 0 && (e = it(e, P) <= 0 ? 0 : S);
        } else {
          const S = k - w, P = 100 - S / 2, T = y - e;
          it(T, k) < 0 && (e = it(100 + e, P) > 0 ? 0 : -S);
        }
      break;
    }
  }
  {
    const g = e < 0 ? 1 : -1;
    let m = e < 0 ? d : u, y = 0;
    for (; ; ) {
      const w = i[m];
      Ie(
        w != null,
        `Previous layout not found for panel index ${m}`
      );
      const k = Kt({
        overrideDisabledPanels: a,
        panelConstraints: n[m],
        prevSize: w,
        size: 100
      }) - w;
      if (y += k, m += g, m < 0 || m >= n.length)
        break;
    }
    const b = Math.min(Math.abs(e), Math.abs(y));
    e = e < 0 ? 0 - b : b;
  }
  {
    let g = e < 0 ? u : d;
    for (; g >= 0 && g < n.length; ) {
      const m = Math.abs(e) - Math.abs(f), y = i[g];
      Ie(
        y != null,
        `Previous layout not found for panel index ${g}`
      );
      const b = y - m, w = Kt({
        overrideDisabledPanels: a,
        panelConstraints: n[g],
        prevSize: y,
        size: b
      });
      if (!He(y, w) && (f += y - w, c[g] = w, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? g-- : g++;
    }
  }
  if (Xv(l, c))
    return o;
  {
    const g = e < 0 ? d : u, m = i[g];
    Ie(
      m != null,
      `Previous layout not found for panel index ${g}`
    );
    const y = m + f, b = Kt({
      overrideDisabledPanels: a,
      panelConstraints: n[g],
      prevSize: m,
      size: y
    });
    if (c[g] = b, !He(b, y)) {
      let w = y - b, k = e < 0 ? d : u;
      for (; k >= 0 && k < n.length; ) {
        const S = c[k];
        Ie(
          S != null,
          `Previous layout not found for panel index ${k}`
        );
        const P = S + w, T = Kt({
          overrideDisabledPanels: a,
          panelConstraints: n[k],
          prevSize: S,
          size: P
        });
        if (He(S, T) || (w -= T - S, c[k] = T), He(w, 0))
          break;
        e > 0 ? k-- : k++;
      }
    }
  }
  const p = Object.values(c).reduce(
    (g, m) => m + g,
    0
  );
  if (!He(p, 100, 0.1))
    return o;
  const v = Object.keys(o);
  return c.reduce((g, m, y) => (g[v[y]] = m, g), {});
}
function Ct(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || it(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function $t({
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
  if (!He(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      Ie(l != null, `No layout data found for index ${i}`);
      const c = 100 / o * l;
      r[i] = c;
    }
  let s = 0;
  for (let i = 0; i < t.length; i++) {
    const l = n[i];
    Ie(l != null, `No layout data found for index ${i}`);
    const c = r[i];
    Ie(c != null, `No layout data found for index ${i}`);
    const u = Kt({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: l,
      size: c
    });
    c != u && (s += c - u, r[i] = u);
  }
  if (!He(s, 0))
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      Ie(l != null, `No layout data found for index ${i}`);
      const c = l + s, u = Kt({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: l,
        size: c
      });
      if (l !== u && (s -= u - l, r[i] = u, He(s, 0)))
        break;
    }
  const a = Object.keys(e);
  return r.reduce((i, l, c) => (i[a[c]] = l, i), {});
}
function bc({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const l = Ot();
    for (const [
      c,
      {
        defaultLayoutDeferred: u,
        derivedPanelConstraints: d,
        layout: f,
        groupSize: p,
        separatorToPanels: v
      }
    ] of l)
      if (c.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: c,
          groupSize: p,
          layout: f,
          separatorToPanels: v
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
    const f = s(), p = c.findIndex((m) => m.id === t), v = p === 0, g = p === c.length - 1;
    if (g && l < f && (v || c.slice(0, p).every((m, y) => {
      const b = d[y];
      return (b == null ? void 0 : b.collapsible) && He(b.collapsedSize, u[b.panelId]);
    }))) {
      const m = c.slice(0, p).reduce((y, b) => y + u[b.id], 0);
      return {
        ...u,
        [t]: qe(100 - m)
      };
    }
    return Mn({
      delta: g ? f - l : l - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: g ? [p - 1, p] : [p, p + 1],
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
      layout: v,
      separatorToPanels: g
    } = n(), m = a({
      nextSize: l,
      panels: f.panels,
      prevLayout: v,
      derivedPanelConstraints: d
    }), y = $t({
      layout: m,
      panelConstraints: d
    });
    Ct(v, y) || yt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: p,
      layout: y,
      separatorToPanels: g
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
      return l && He(c, u);
    },
    resize: (l) => {
      const { group: c } = n(), { element: u } = o(), d = Qt({ group: c }), f = yn({
        groupSize: d,
        panelElement: u,
        styleProp: l
      }), p = qe(f / d * 100);
      i(p);
    }
  };
}
function Wa(e) {
  if (e.defaultPrevented)
    return;
  const t = Ot();
  rs(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, s = bc({
          groupId: n.group.id,
          panelId: r.id
        });
        s && o !== void 0 && (s.resize(o), e.preventDefault());
      }
    }
  });
}
function Zn(e) {
  const t = Ot();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function wc({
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
        separatorToPanels: l
      } = t(), c = $t({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (Ct(i, c) || yt(s, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: a,
        layout: c,
        separatorToPanels: l
      }), c);
    }
  };
}
function Rt(e, t) {
  const n = Zn(e), r = Et(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  Ie(o, "Matching separator not found");
  const s = r.separatorToPanels.get(o);
  Ie(s, "Matching panels not found");
  const a = s.map((u) => n.panels.indexOf(u)), i = wc({ groupId: n.id }).getLayout(), l = Mn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: a,
    prevLayout: i,
    trigger: "keyboard"
  }), c = $t({
    layout: l,
    panelConstraints: r.derivedPanelConstraints
  });
  Ct(i, c) || yt(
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
function Ka(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = Zn(t);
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
        const r = Zn(t), o = Et(r.id, !0), { derivedPanelConstraints: s, layout: a, separatorToPanels: i } = o, l = r.separators.find(
          (f) => f.element === t
        );
        Ie(l, "Matching separator not found");
        const c = i.get(l);
        Ie(c, "Matching panels not found");
        const u = c[0], d = s.find(
          (f) => f.panelId === u.id
        );
        if (Ie(d, "Panel metadata not found"), d.collapsible) {
          const f = a[u.id], p = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          Rt(t, p - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = Zn(t).separators.map(
          (a) => a.element
        ), o = Array.from(r).findIndex(
          (a) => a === e.currentTarget
        );
        Ie(o !== null, "Index not found");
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
function qa(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Ot(), n = rs(e, t), r = /* @__PURE__ */ new Map();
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
function vc({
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
    const { group: u, groupSize: d } = c, { orientation: f, panels: p } = u, { disableCursor: v } = u.mutableState;
    let g = 0;
    s ? f === "horizontal" ? g = (t.clientX - s.x) / d * 100 : g = (t.clientY - s.y) / d * 100 : f === "horizontal" ? g = t.clientX < 0 ? -100 : 100 : g = t.clientY < 0 ? -100 : 100;
    const m = r.get(u), y = o.get(u);
    if (!m || !y)
      return;
    const {
      defaultLayoutDeferred: b,
      derivedPanelConstraints: w,
      groupSize: k,
      layout: S,
      separatorToPanels: P
    } = y;
    if (w && S && P) {
      const T = Mn({
        delta: g,
        initialLayout: m,
        panelConstraints: w,
        pivotIndices: c.panels.map((R) => p.indexOf(R)),
        prevLayout: S,
        trigger: "mouse-or-touch"
      });
      if (Ct(T, S)) {
        if (g !== 0 && !v)
          switch (f) {
            case "horizontal": {
              i |= g < 0 ? dc : fc;
              break;
            }
            case "vertical": {
              i |= g < 0 ? hc : mc;
              break;
            }
          }
      } else
        yt(c.group, {
          defaultLayoutDeferred: b,
          derivedPanelConstraints: w,
          groupSize: k,
          layout: T,
          separatorToPanels: P
        });
    }
  });
  let l = 0;
  t.movementX === 0 ? l |= a & $a : l |= i & $a, t.movementY === 0 ? l |= a & Da : l |= i & Da, Dv(l), ts(e);
}
function Va(e) {
  const t = Ot(), n = Lt();
  switch (n.state) {
    case "active":
      vc({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Xa(e) {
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
      vc({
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
      const s = rs(e, n);
      s.length === 0 ? t.state !== "inactive" && Jt({
        cursorFlags: 0,
        state: "inactive"
      }) : Jt({
        cursorFlags: 0,
        hitRegions: s,
        state: "hover"
      }), ts(e.currentTarget);
      break;
    }
  }
}
function Ya(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (Lt().state) {
      case "hover":
        Jt({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function Ja(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || gc(e.currentTarget) && e.preventDefault();
}
function Ga(e) {
  let t = 0, n = 0;
  const r = {};
  for (const s of e)
    if (s.defaultSize !== void 0) {
      t++;
      const a = qe(s.defaultSize);
      n += a, r[s.panelId] = a;
    } else
      r[s.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const s = qe((100 - n) / o);
    for (const a of e)
      a.defaultSize === void 0 && (r[a.panelId] = s);
  }
  return r;
}
function Yv(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((l) => l.element === t);
  if (!r || !r.onResize)
    return;
  const o = Qt({ group: e }), s = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, a = r.mutableValues.prevSize, i = {
    asPercentage: qe(s / o * 100),
    inPixels: s
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, a);
}
function Jv(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function Gv({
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
        const p = f / 100 * n, v = qe(
          p / t * 100
        );
        i.set(d.id, v), o += v;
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
      u[d] = qe(
        f / s * c
      );
    }
  else {
    const d = qe(
      c / l.length
    );
    for (const f of l)
      u[f] = d;
  }
  return u;
}
function Zv(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Ht = /* @__PURE__ */ new Map();
function Qv(e) {
  let t = !0;
  Ie(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = new n((v) => {
    for (const g of v) {
      const { borderBoxSize: m, target: y } = g;
      if (y === e.element) {
        if (t) {
          const b = Qt({ group: e });
          if (b === 0)
            return;
          const w = Et(e.id);
          if (!w)
            return;
          const k = uo(e), S = w.defaultLayoutDeferred ? Ga(k) : w.layout, P = Gv({
            group: e,
            nextGroupSize: b,
            prevGroupSize: w.groupSize,
            prevLayout: S
          }), T = $t({
            layout: P,
            panelConstraints: k
          });
          if (!w.defaultLayoutDeferred && Ct(w.layout, T) && Jv(
            w.derivedPanelConstraints,
            k
          ) && w.groupSize === b)
            return;
          yt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: k,
            groupSize: b,
            layout: T,
            separatorToPanels: w.separatorToPanels
          });
        }
      } else
        Yv(e, y, m);
    }
  });
  s.observe(e.element), e.panels.forEach((v) => {
    Ie(
      !r.has(v.id),
      `Panel ids must be unique; id "${v.id}" was used more than once`
    ), r.add(v.id), v.onResize && s.observe(v.element);
  });
  const a = Qt({ group: e }), i = uo(e), l = e.panels.map(({ id: v }) => v).join(",");
  let c = e.mutableState.defaultLayout;
  c && (Zv(e.panels, c) || (c = void 0));
  const u = e.mutableState.layouts[l] ?? c ?? Ga(i), d = $t({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Ht.set(
    f,
    (Ht.get(f) ?? 0) + 1
  );
  const p = /* @__PURE__ */ new Map();
  return cc(e).forEach((v) => {
    v.separator && p.set(v.separator, v.panels);
  }), yt(e, {
    defaultLayoutDeferred: a === 0,
    derivedPanelConstraints: i,
    groupSize: a,
    layout: d,
    separatorToPanels: p
  }), e.separators.forEach((v) => {
    Ie(
      !o.has(v.id),
      `Separator ids must be unique; id "${v.id}" was used more than once`
    ), o.add(v.id), v.element.addEventListener("keydown", Ka);
  }), Ht.get(f) === 1 && (f.addEventListener("contextmenu", Ba, !0), f.addEventListener("dblclick", Wa, !0), f.addEventListener("pointerdown", qa, !0), f.addEventListener("pointerleave", Va), f.addEventListener("pointermove", Xa), f.addEventListener("pointerout", Ya), f.addEventListener("pointerup", Ja, !0)), function() {
    t = !1, Ht.set(
      f,
      Math.max(0, (Ht.get(f) ?? 0) - 1)
    ), zv(e), e.separators.forEach((v) => {
      v.element.removeEventListener("keydown", Ka);
    }), Ht.get(f) || (f.removeEventListener(
      "contextmenu",
      Ba,
      !0
    ), f.removeEventListener(
      "dblclick",
      Wa,
      !0
    ), f.removeEventListener(
      "pointerdown",
      qa,
      !0
    ), f.removeEventListener("pointerleave", Va), f.removeEventListener("pointermove", Xa), f.removeEventListener("pointerout", Ya), f.removeEventListener("pointerup", Ja, !0)), s.disconnect();
  };
}
function e0() {
  const [e, t] = _({}), n = L(() => t({}), []);
  return [e, n];
}
function os(e) {
  const t = yi();
  return `${e ?? t}`;
}
const Ft = typeof window < "u" ? Oe : D;
function kn(e) {
  const t = I(e);
  return Ft(() => {
    t.current = e;
  }, [e]), L(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function ss(...e) {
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
function as(e) {
  const t = I({ ...e });
  return Ft(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const kc = tn(null);
function t0(e, t) {
  const n = I({
    getLayout: () => ({}),
    setLayout: Ov
  });
  bo(t, () => n.current, []), Ft(() => {
    Object.assign(
      n.current,
      wc({ groupId: e })
    );
  });
}
function Sc({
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
  const v = I({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), g = kn((x) => {
    Ct(v.current.onLayoutChange, x) || (v.current.onLayoutChange = x, l == null || l(x));
  }), m = kn(
    (x, E) => {
      Ct(v.current.onLayoutChanged, x) || (v.current.onLayoutChanged = x, c == null || c(x, { isUserInteraction: E }));
    }
  ), y = os(i), b = I(null), [w, k] = e0(), S = I({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), P = ss(b, s);
  t0(y, a);
  const T = kn(
    (x, E) => {
      const A = Lt(), O = za(x), F = Et(x);
      if (F) {
        let U = !1;
        switch (A.state) {
          case "active": {
            U = A.hitRegions.some(
              (ne) => ne.group === O
            );
            break;
          }
        }
        return {
          flexGrow: F.layout[E] ?? 1,
          pointerEvents: U ? "none" : void 0
        };
      }
      if (n != null && n[E])
        return {
          flexGrow: n == null ? void 0 : n[E]
        };
    }
  ), R = as({
    defaultLayout: n,
    disableCursor: r
  }), M = K(
    () => ({
      get disableCursor() {
        return !!R.disableCursor;
      },
      getPanelStyles: T,
      id: y,
      orientation: u,
      registerPanel: (x) => {
        const E = S.current;
        return E.panels = fo(u, [
          ...E.panels,
          x
        ]), k(), () => {
          E.panels = E.panels.filter(
            (A) => A !== x
          ), k();
        };
      },
      registerSeparator: (x) => {
        const E = S.current;
        return E.separators = fo(u, [
          ...E.separators,
          x
        ]), k(), () => {
          E.separators = E.separators.filter(
            (A) => A !== x
          ), k();
        };
      },
      updatePanelProps: (x, { disabled: E }) => {
        const A = S.current.panels.find(
          (U) => U.id === x
        );
        A && (A.panelConstraints.disabled = E);
        const O = za(y), F = Et(y);
        O && F && yt(O, {
          ...F,
          derivedPanelConstraints: uo(O)
        });
      },
      updateSeparatorProps: (x, {
        disabled: E,
        disableDoubleClick: A
      }) => {
        const O = S.current.separators.find(
          (F) => F.id === x
        );
        O && (O.disabled = E, O.disableDoubleClick = A);
      }
    }),
    [T, y, k, u, R]
  ), C = I(null);
  return Ft(() => {
    const x = b.current;
    if (x === null)
      return;
    const E = S.current;
    let A;
    if (R.defaultLayout !== void 0 && Object.keys(R.defaultLayout).length === E.panels.length) {
      A = {};
      for (const re of E.panels) {
        const pe = R.defaultLayout[re.id];
        pe !== void 0 && (A[re.id] = pe);
      }
    }
    const O = {
      disabled: !!o,
      element: x,
      id: y,
      mutableState: {
        defaultLayout: A,
        disableCursor: !!R.disableCursor,
        expandedPanelSizes: S.current.lastExpandedPanelSizes,
        layouts: S.current.layouts
      },
      orientation: u,
      panels: E.panels,
      resizeTargetMinimumSize: E.resizeTargetMinimumSize,
      separators: E.separators
    };
    C.current = O;
    const F = Qv(O), { defaultLayoutDeferred: U, derivedPanelConstraints: ne, layout: Z } = Et(O.id, !0);
    !U && ne.length > 0 && (g(Z), m(Z, !1));
    const ee = ns(y, (re) => {
      const { defaultLayoutDeferred: pe, derivedPanelConstraints: Y, layout: ve } = re.next;
      if (pe || Y.length === 0)
        return;
      const se = O.panels.map(({ id: J }) => J).join(",");
      O.mutableState.layouts[se] = ve, Y.forEach((J) => {
        if (J.collapsible) {
          const { layout: Ee } = re.prev ?? {};
          if (Ee) {
            const me = He(
              J.collapsedSize,
              ve[J.panelId]
            ), ge = He(
              J.collapsedSize,
              Ee[J.panelId]
            );
            me && !ge && (O.mutableState.expandedPanelSizes[J.panelId] = Ee[J.panelId]);
          }
        }
      });
      const te = Lt().state !== "active";
      g(ve), te && m(ve, re.isUserInteraction);
    });
    return () => {
      C.current = null, F(), ee();
    };
  }, [
    o,
    y,
    m,
    g,
    u,
    w,
    R
  ]), D(() => {
    const x = C.current;
    x && (x.mutableState.defaultLayout = n, x.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(kc.Provider, { value: M, children: /* @__PURE__ */ h(
    "div",
    {
      ...p,
      className: t,
      "data-group": !0,
      "data-testid": y,
      id: y,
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
Sc.displayName = "Group";
function is() {
  const e = xt(kc);
  return Ie(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function n0(e, t) {
  const { id: n } = is(), r = I({
    collapse: Ar,
    expand: Ar,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: Ar
  });
  bo(t, () => r.current, []), Ft(() => {
    Object.assign(
      r.current,
      bc({ groupId: n, panelId: e })
    );
  });
}
function ho({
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
  ...v
}) {
  const g = !!l, m = os(l), y = as({
    disabled: s
  }), b = I(null), w = ss(b, a), {
    getPanelStyles: k,
    id: S,
    orientation: P,
    registerPanel: T,
    updatePanelProps: R
  } = is(), M = d !== null, C = kn(
    (O, F, U) => {
      d == null || d(O, l, U);
    }
  );
  Ft(() => {
    const O = b.current;
    if (O !== null) {
      const F = {
        element: O,
        id: m,
        idIsStable: g,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: M ? C : void 0,
        panelConstraints: {
          groupResizeBehavior: i,
          collapsedSize: n,
          collapsible: r,
          defaultSize: o,
          disabled: y.disabled,
          maxSize: c,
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
    M,
    m,
    g,
    c,
    u,
    C,
    T,
    y
  ]), D(() => {
    R(m, { disabled: s });
  }, [s, m, R]), n0(m, f);
  const x = () => {
    const O = k(S, m);
    if (O)
      return JSON.stringify(O);
  }, E = Dt(
    (O) => ns(S, O),
    x,
    x
  );
  let A;
  return E ? A = JSON.parse(E) : o !== void 0 ? A = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : A = { flexGrow: 1 }, /* @__PURE__ */ h(
    "div",
    {
      ...v,
      "data-disabled": s || void 0,
      "data-panel": !0,
      "data-testid": m,
      id: m,
      ref: w,
      style: {
        ...r0,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...A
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
            touchAction: P === "horizontal" ? "pan-y" : "pan-x"
          },
          children: e
        }
      )
    }
  );
}
ho.displayName = "Panel";
const r0 = {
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
function o0({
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
    s = $t({
      layout: Mn({
        delta: c - a,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = $t({
      layout: Mn({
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
function Tc({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: s,
  style: a,
  ...i
}) {
  const l = os(s), c = as({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = _({}), [f, p] = _("inactive"), [v, g] = _(!1), m = I(null), y = ss(m, o), {
    disableCursor: b,
    id: w,
    orientation: k,
    registerSeparator: S,
    updateSeparatorProps: P
  } = is(), T = k === "horizontal" ? "vertical" : "horizontal";
  Ft(() => {
    const C = m.current;
    if (C !== null) {
      const x = {
        disabled: c.disabled,
        disableDoubleClick: c.disableDoubleClick,
        element: C,
        id: l
      }, E = S(x), A = $v(
        (F) => {
          p(
            F.next.state !== "inactive" && F.next.hitRegions.some(
              (U) => U.separator === x
            ) ? F.next.state : "inactive"
          );
        }
      ), O = ns(
        w,
        (F) => {
          const { derivedPanelConstraints: U, layout: ne, separatorToPanels: Z } = F.next, ee = Z.get(x);
          if (ee) {
            const re = ee[0], pe = ee.indexOf(re);
            d(
              o0({
                layout: ne,
                panelConstraints: U,
                panelId: re.id,
                panelIndex: pe
              })
            );
          }
        }
      );
      return () => {
        A(), O(), E();
      };
    }
  }, [w, l, S, c]), D(() => {
    P(l, { disabled: n, disableDoubleClick: r });
  }, [n, r, l, P]);
  let R;
  n && !b && (R = "not-allowed");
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
      "data-separator": M,
      "data-testid": l,
      id: l,
      onBlur: () => g(!1),
      onFocus: () => g(!0),
      ref: y,
      role: "separator",
      style: {
        flexBasis: "auto",
        cursor: R,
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
Tc.displayName = "Separator";
const ls = 30, cs = 65, Rn = 50, s0 = 100 - cs, a0 = 100 - ls;
function i0(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(cs, Math.max(ls, t)) : Rn;
}
function us(e) {
  return 100 - e;
}
function Ut(e) {
  return `${e}%`;
}
const ds = "reader-document", In = "reader-assistant", Ec = "retainpdf.reader.ai-split-layout.v1", l0 = {
  [ds]: us(Rn),
  [In]: Rn
};
function fs(e) {
  const t = i0(e == null ? void 0 : e[In]);
  return {
    [ds]: us(t),
    [In]: t
  };
}
function c0() {
  try {
    const e = JSON.parse(localStorage.getItem(Ec) || "null");
    return fs(e);
  } catch {
    return l0;
  }
}
function u0(e) {
  try {
    localStorage.setItem(Ec, JSON.stringify(fs(e)));
  } catch {
  }
}
function Nr(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = fs(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[In]}vw`
  );
}
function d0() {
  const e = I(null), [t] = _(c0);
  Oe(() => {
    const o = e.current;
    return Nr(o, t), () => {
      var s;
      (s = o == null ? void 0 : o.closest(".reader-react-root")) == null || s.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = L((o) => {
    Nr(e.current, o);
  }, []), r = L((o, s) => {
    Nr(e.current, o), s.isUserInteraction && u0(o);
  }, []);
  return /* @__PURE__ */ $(
    Sc,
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
          ho,
          {
            id: ds,
            defaultSize: Ut(us(Rn)),
            minSize: Ut(s0),
            maxSize: Ut(a0)
          }
        ),
        /* @__PURE__ */ h(
          Tc,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          ho,
          {
            id: In,
            defaultSize: Ut(Rn),
            minSize: Ut(ls),
            maxSize: Ut(cs)
          }
        )
      ]
    }
  );
}
function f0({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = _(!1);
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
    n ? /* @__PURE__ */ h(X, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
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
function h0({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: s = !1,
  onRetry: a
}) {
  return !e && !t ? /* @__PURE__ */ h(f0, { regionsFailed: o, metadataFailed: s, onRetry: a }) : /* @__PURE__ */ $(Re, { children: [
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
      a ? /* @__PURE__ */ h(X, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: a, children: "重试" }) : null
    ] }) : null
  ] });
}
function m0(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function p0() {
  const [e, t] = _(!1), n = yi(), r = I(null), o = Wo(), s = K(() => [...Lh, ...Eg(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || m0(i.target)) return;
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
        children: /* @__PURE__ */ h($u, { ...Ne, "aria-hidden": !0 })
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
              /* @__PURE__ */ h("kbd", { children: i.keys }),
              /* @__PURE__ */ h("span", { children: i.desc })
            ] }, `${a.title}-${i.keys}`)) })
          ] }, a.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const g0 = ["source", "sideBySide", "translated"], y0 = { source: "", translated: "", sideBySide: "" };
function b0(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = Qn(e.sourceUrl), n = Qn(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return ed({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function w0(e) {
  const [t, n] = _(() => /* @__PURE__ */ new Set()), r = K(
    () => e ? b0(e) : y0,
    [e]
  ), o = K(
    () => g0.filter((a) => !(e != null && e.sourceOnly && a !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), s = L(async (a) => {
    if (!e) return;
    const i = Qn(r[a]);
    if (!(!i || t.has(a)))
      try {
        const l = e.jobId ? Qu(a, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${a}.pdf`;
        await td(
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
        nd(c), n((u) => {
          const d = new Set(u);
          return d.delete(a), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: s };
}
const v0 = {
  source: ki,
  sideBySide: Eo,
  translated: Si
}, k0 = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function S0(e) {
  const t = nt(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: s, handleDownload: a } = w0(n), i = I(null);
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
  }, []), /* @__PURE__ */ $("details", { ref: i, className: "reader-download-actions", children: [
    /* @__PURE__ */ $("summary", { className: "reader-download-trigger", "aria-label": "下载 PDF", title: "下载 PDF", children: [
      /* @__PURE__ */ h(Du, { ...Ne, "aria-hidden": !0 }),
      /* @__PURE__ */ h("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((l) => {
      const c = ou[l], u = Qn(r[l]), d = s.has(l), f = !!u && !d, p = f ? "" : su(l, r), v = v0[l];
      return /* @__PURE__ */ $(
        "button",
        {
          type: "button",
          id: `reader-download-${l}`,
          className: `reader-download-action${d ? " is-busy" : ""}`,
          disabled: !f,
          "aria-label": f ? `下载${c.label}` : p,
          onClick: () => {
            i.current && (i.current.open = !1), a(l);
          },
          children: [
            /* @__PURE__ */ h(v, { ...Ne, "aria-hidden": !0 }),
            /* @__PURE__ */ $("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ $("span", { className: "reader-download-action-label", children: [
                k0[l],
                " PDF"
              ] }),
              p ? /* @__PURE__ */ h("span", { className: "reader-download-action-reason", children: p }) : null
            ] })
          ]
        },
        l
      );
    }) })
  ] });
}
const T0 = "retainpdf:reader:bookmarks:v1:", E0 = 200;
function hs() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function xc(e) {
  const t = `${e || ""}`.trim();
  return t ? `${T0}${t}` : "";
}
function x0(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function Sn(e, t = hs()) {
  const n = xc(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const s of Array.isArray(r) ? r : []) {
      const a = x0(s);
      a && !o.has(a.page) && o.set(a.page, a);
    }
    return [...o.values()].sort((s, a) => s.page - a.page);
  } catch {
    return [];
  }
}
const mo = /* @__PURE__ */ new Set();
function P0(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return mo.add(n), () => {
    mo.delete(n);
  };
}
function po(e, t, n) {
  const r = xc(e), o = [...t].sort((s, a) => s.page - a.page).slice(0, E0);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...mo]) s(e);
  return o;
}
function M0(e, t, n = "", { storage: r = hs(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const s = Sn(e, r), a = Math.floor(Number(t));
  return !Number.isFinite(a) || a < 1 ? s : s.some((i) => i.page === a) ? po(e, s.filter((i) => i.page !== a), r) : po(e, [...s, { page: a, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function R0(e, t, n = hs()) {
  return po(e, Sn(e, n).filter((r) => r.page !== t), n);
}
function Pc(e, t) {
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
function ms(e, t) {
  const [n, r] = _(() => Sn(e));
  D(() => (r(Sn(e)), P0(e, () => r(Sn(e)))), [e]);
  const o = L((a) => {
    r(M0(e, a, Pc(t, a)));
  }, [e, t]), s = L((a) => r(R0(e, a)), [e]);
  return { bookmarks: n, toggle: o, remove: s };
}
function I0({ filled: e }) {
  return /* @__PURE__ */ h(Ou, { ...Ne, fill: e ? "currentColor" : "none", "aria-hidden": !0 });
}
function A0({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o }) {
  const { bookmarks: s, toggle: a } = ms(e, o);
  if (!e || r <= 0) return null;
  const i = Math.min(Math.max(t, 1), r), l = s.find((d) => d.page >= i && d.page <= Math.max(i, n)), c = !!l, u = (l == null ? void 0 : l.page) ?? i;
  return /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ h(
    "button",
    {
      type: "button",
      className: `reader-react-hud-btn reader-bookmark-mark${c ? " is-marked" : ""}`,
      "aria-pressed": c,
      "aria-label": c ? `取消第 ${u} 页的书签` : `给第 ${u} 页加书签`,
      title: c ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => a(u),
      children: /* @__PURE__ */ h(I0, { filled: c })
    }
  ) });
}
function N0(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function _0(e) {
  var S;
  const t = nt(), n = dr(), { mode: r = "compare", modeControls: o } = e, s = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Nn, a = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, l = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, c = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = (S = e.book) != null && S.on ? e.book : null, d = u ? Math.round(u.zoom * 100) : af(s), f = u ? !u.shut && u.zoom > 0.86 : s > qi + 1e-3, p = u ? !u.shut && u.zoom < 3.99 : s < sr - 1e-3, v = Wt(r, qt()), g = u ? "恢复整本刚好放下" : v >= sr ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", [m, y] = _(!1), [b, w] = _(`${i}`);
  D(() => {
    m || w(`${Math.min(Math.max(i, 1), Math.max(l, 1))}`);
  }, [i, l, m]);
  const k = () => {
    if (y(!1), !c || l <= 0)
      return;
    const P = Number(`${b}`.trim());
    c(ol(P, l));
  };
  return /* @__PURE__ */ $("footer", { className: "reader-bottombar", "data-reader-hud": "true", "data-reader-book-open": u ? "true" : void 0, children: [
    /* @__PURE__ */ $("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        A0,
        {
          scope: e.bookmarkScope,
          currentPage: i,
          pageTo: u == null ? void 0 : u.pageTo,
          numPages: l,
          regions: t == null ? void 0 : t.regions
        }
      ) : null,
      e.leftSlot
    ] }),
    /* @__PURE__ */ $("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ $("div", { className: "reader-react-hud-group", "aria-label": "页码", children: [
        u ? /* @__PURE__ */ h(X, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: i <= 1 ? "合上书（←）" : "往前翻（←）", disabled: u.shut, onClick: () => u.onTurn(-1), children: /* @__PURE__ */ h(ko, { ...Ne, "aria-hidden": !0 }) }) : null,
        m ? /* @__PURE__ */ $(
          "form",
          {
            className: "reader-react-hud-page-form",
            onSubmit: (P) => {
              P.preventDefault(), k();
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
                  value: b,
                  autoFocus: !0,
                  onChange: (P) => w(P.target.value.replace(/[^\d]/g, "")),
                  onBlur: k,
                  onKeyDown: (P) => {
                    P.key === "Escape" && (P.preventDefault(), y(!1), w(`${i}`));
                  }
                }
              ),
              /* @__PURE__ */ $("span", { className: "reader-react-hud-page-suffix", children: [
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
            children: l > 0 ? `${Math.min(i, l)}${u && u.pageTo > i ? `–${u.pageTo}` : ""} / ${l}` : "—"
          }
        ),
        u ? /* @__PURE__ */ h(X, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: u.shut ? "翻开（→）" : "往后翻（→）", disabled: !u.shut && u.pageTo >= l, onClick: () => u.onTurn(1), children: /* @__PURE__ */ h(Mo, { ...Ne, "aria-hidden": !0 }) }) : null
      ] }),
      u == null ? void 0 : u.tray,
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      t != null && t.toggleDocDark || e.spread || e.book ? /* @__PURE__ */ $("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
        e.spread ? /* @__PURE__ */ h(
          X,
          {
            className: "reader-react-hud-btn reader-react-hud-spread",
            "aria-pressed": e.spread.on && e.spread.available && !u ? "true" : "false",
            "aria-label": "双页",
            title: u ? "双页：换回上下滚，一行放两页（S）" : N0(e.spread),
            disabled: !e.spread.available,
            onClick: e.spread.onToggle,
            children: /* @__PURE__ */ h(Eo, { ...Ne, "aria-hidden": !0 })
          }
        ) : null,
        e.book ? /* @__PURE__ */ h(
          X,
          {
            className: "reader-react-hud-btn reader-react-hud-book",
            "aria-pressed": u ? "true" : "false",
            "aria-label": "书本",
            title: e.book.available ? u ? "书本：开着，再点一下换回上下滚" : "书本：摊开的书，抓着页角翻" : "书本：对照已经是两栏，切到原文或译文再用",
            disabled: !e.book.available,
            onClick: e.book.onToggle,
            children: /* @__PURE__ */ h(Fu, { ...Ne, "aria-hidden": !0 })
          }
        ) : null,
        t != null && t.toggleDocDark ? /* @__PURE__ */ h(
          X,
          {
            className: "reader-react-hud-btn reader-react-hud-doc-dark",
            "aria-pressed": t.docDark ? "true" : "false",
            "aria-label": t.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
            title: u ? "深色文档：书本里还不能用" : t.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
            disabled: !!u,
            onClick: t.toggleDocDark,
            children: /* @__PURE__ */ h(zu, { ...Ne, "aria-hidden": !0 })
          }
        ) : null
      ] }) : null,
      /* @__PURE__ */ $("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
        /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "缩小",
            disabled: !f,
            onClick: () => u ? u.onZoom(-1) : a(xn(s, -1)),
            children: /* @__PURE__ */ h(Pi, { ...Ne, "aria-hidden": !0 })
          }
        ),
        /* @__PURE__ */ $(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn reader-react-hud-zoom-label",
            "aria-label": `${d}%，点击${g}`,
            title: g,
            onClick: () => u ? u.onZoomReset() : a(v),
            children: [
              d,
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
            disabled: !p,
            onClick: () => u ? u.onZoom(1) : a(xn(s, 1)),
            children: /* @__PURE__ */ h(Mi, { ...Ne, "aria-hidden": !0 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ $("div", { className: "reader-bottombar-end", children: [
      e.toolsSlot,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", children: /* @__PURE__ */ h(p0, {}) })
    ] })
  ] });
}
function Za(e) {
  var t, n;
  return Gi(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function L0(e) {
  const [t, n] = _(() => ({
    scope: e,
    panel: Za(je(e))
  }));
  D(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Za(je(e))
    });
  }, [e]), D(() => {
    t.scope === e && At(t.scope, {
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
const go = "download-toast";
function C0({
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
function $0(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: s = NaN,
    tone: a = "progress"
  } = e;
  if (!t) {
    Br.dismiss(go);
    return;
  }
  Br.custom(
    () => /* @__PURE__ */ h(C0, { title: n, status: r, meta: o, percent: s, tone: a }),
    { id: go, duration: 1 / 0 }
  );
}
function D0() {
  const e = L((t) => {
    t && (t.setState = $0, t.hide = () => Br.dismiss(go));
  }, []);
  return /* @__PURE__ */ $(Re, { children: [
    /* @__PURE__ */ h(pu, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Qa = { itemId: null, origin: null };
function O0() {
  let e = Qa;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? Qa : { itemId: n, origin: r };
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
const ei = ["ask"];
function F0(e) {
  const t = (n) => {
    const r = ei.indexOf(n.id);
    return r < 0 ? ei.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
function yo({
  place: e,
  active: t = null,
  extensions: n = pr,
  without: r,
  off: o
}) {
  const s = e === "side" ? F0(n) : n, [a, i] = _(null), l = Wo(), c = (v) => {
    var g;
    return (((g = l.find((m) => m.id === v)) == null ? void 0 : g.contribution.toolbarItems) ?? []).filter((m) => (m.place ?? "side") === e && !(r != null && r.includes(m.key)));
  }, u = () => i(null), d = (() => {
    if (!a) return null;
    for (const { id: v } of s)
      for (const g of c(v)) {
        if (`${v}:${g.key}:popup` === a && g.popup) return g.popup(u);
        if (`${v}:${g.key}:dropdown` === a && g.dropdown) return g.dropdown(u);
      }
    return null;
  })(), f = I(null);
  D(() => {
    if (!a) return;
    const v = (m) => {
      var y;
      (y = f.current) != null && y.contains(m.target) || u();
    }, g = (m) => {
      m.key === "Escape" && u();
    };
    return document.addEventListener("pointerdown", v, !0), document.addEventListener("keydown", g), () => {
      document.removeEventListener("pointerdown", v, !0), document.removeEventListener("keydown", g);
    };
  }, [a]);
  const p = s.map((v) => {
    const g = c(v.id), m = e === "side" ? Qo([v]) : [];
    return !g.length && !m.length ? null : /* @__PURE__ */ $(ir, { children: [
      g.map((y) => {
        const b = `${v.id}:${y.key}`, w = y.Icon;
        return /* @__PURE__ */ $("span", { className: "reader-bar-tool-group", "data-has-dropdown": y.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ h(
            X,
            {
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": y.label,
              title: (o == null ? void 0 : o[y.key]) ?? (y.title || y.label),
              disabled: !!(o != null && o[y.key]),
              "aria-pressed": !!y.pressed || a === `${b}:popup`,
              "aria-expanded": y.popup ? a === `${b}:popup` : void 0,
              "data-bar-tool": y.key,
              onClick: () => {
                var k;
                if (y.popup) {
                  i((S) => S === `${b}:popup` ? null : `${b}:popup`);
                  return;
                }
                (k = y.onClick) == null || k.call(y), u();
              },
              children: e === "compare" ? /* @__PURE__ */ h(er, { ...Ws, "aria-hidden": !0 }) : y.mark ?? /* @__PURE__ */ h(w, { ...Ne, "aria-hidden": !0 })
            }
          ),
          y.dropdown ? /* @__PURE__ */ h(
            X,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${y.label}：选项`,
              title: `${y.label}的选项`,
              "aria-expanded": a === `${b}:dropdown`,
              "data-bar-tool-caret": y.key,
              onClick: () => i((k) => k === `${b}:dropdown` ? null : `${b}:dropdown`),
              children: /* @__PURE__ */ h(er, { ...Ws, "aria-hidden": !0 })
            }
          ) : null
        ] }, b);
      }),
      m.length ? /* @__PURE__ */ h(Ev, { active: t, tabs: m }) : null
    ] }, v.id);
  }).filter(Boolean);
  return p.length ? /* @__PURE__ */ $("div", { className: `reader-bar-tools is-${e}`, ref: f, role: "group", "aria-label": e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    p,
    d ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: d }) : null
  ] }) : null;
}
const ti = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, z0 = [];
function B0({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ $("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ $(X, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ h(Ri, { ...Ne, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ h("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function H0({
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
  var R;
  const p = ((R = nt()) == null ? void 0 : R.regions) ?? z0, v = K(() => am(p, a), [p, a]), [g, m] = _(-1);
  D(() => m(-1), [a]);
  const y = I(null), b = I(null), w = I(n);
  w.current = n, D(() => {
    if (l) return;
    const M = (x) => {
      var A, O;
      const E = x.target;
      !E || (A = b.current) != null && A.contains(E) || (O = E.closest) != null && O.call(E, ".reader-finder-toggles, [data-finder-toggle]") || w.current();
    }, C = (x) => {
      x.key === "Escape" && w.current();
    };
    return document.addEventListener("pointerdown", M, !0), document.addEventListener("keydown", C), () => {
      document.removeEventListener("pointerdown", M, !0), document.removeEventListener("keydown", C);
    };
  }, [l]);
  const k = I(null);
  D(() => {
    var M;
    e === "search" && ((M = y.current) == null || M.focus());
  }, [e, i]), D(() => {
    var M, C, x;
    e === "search" && g >= 0 && ((x = (C = (M = k.current) == null ? void 0 : M.querySelector('[aria-current="true"]')) == null ? void 0 : C.scrollIntoView) == null || x.call(C, { block: "nearest" }));
  }, [e, g]);
  const S = (M) => {
    const C = v[M];
    C && (m(M), r(C.itemId));
  }, P = ["search", ...c ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], T = P.includes(e) ? e : "search";
  return /* @__PURE__ */ $("aside", { ref: b, className: "reader-finder", "data-finder-tab": T, "data-pinned": l ? "true" : void 0, "aria-label": `左栏：${ti[T]}`, children: [
    /* @__PURE__ */ $("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: P.map((M) => /* @__PURE__ */ $(X, { className: "reader-finder-tab", role: "tab", "aria-selected": T === M, onClick: () => t(M), children: [
        ti[M],
        M === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, M)) }),
      /* @__PURE__ */ h(X, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(bt, { size: 16, strokeWidth: 2.1, "aria-hidden": !0 }) })
    ] }),
    T === "bookmarks" ? c : T === "visited" ? u : T === "issues" ? d : null,
    T !== "search" ? null : /* @__PURE__ */ $(Re, { children: [
      /* @__PURE__ */ $("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          Io,
          {
            ref: y,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (M) => s(M.target.value),
            onKeyDown: (M) => {
              pl(M.nativeEvent) || (M.key === "Enter" ? (M.preventDefault(), S(im(g, v.length, M.shiftKey))) : M.key === "Escape" && (M.preventDefault(), l ? M.currentTarget.blur() : n())), M.stopPropagation();
            }
          }
        ),
        a ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: v.length === 0 ? "没有找到" : `${g >= 0 ? `第 ${g + 1} / ` : ""}${v.length >= 200 ? "200+ 处，只列前 200 处" : `${v.length} 处`}${g < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: k, className: "reader-finder-list", children: v.map((M, C) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ $(X, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": C === g ? "true" : void 0, onClick: () => S(C), children: [
        /* @__PURE__ */ $("span", { className: "reader-finder-entry-text", children: [
          M.snippet.slice(0, M.at),
          /* @__PURE__ */ h("mark", { children: M.snippet.slice(M.at, M.at + M.length) }),
          M.snippet.slice(M.at + M.length)
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: M.page })
      ] }) }, M.itemId)) })
    ] })
  ] });
}
function Mc(e, t = []) {
  for (const n of e)
    t.push(n), Mc(n.children, t);
  return t;
}
const U0 = 24, fn = 28, ni = 15;
function Rc(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function j0(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: Mc(o.children).map((s) => ({ id: s.id, title: s.title, page: s.page, depth: s.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, s = n[n.length - 1];
    r.level > 1 && s ? s.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function W0(e, t) {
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
function K0(e, t) {
  const n = Rc(e) > U0, r = Math.max(1, Math.ceil(e.length / fn)), o = [];
  if (e.forEach((i, l) => {
    const c = i.id === t.chapterId;
    if (!(l % r !== 0 && !c) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : c ? "chapter" : "" }), !(n && !c)))
      for (const u of i.children)
        u.depth > 2 && !c || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= fn) return o;
  const s = Math.max(0, o.findIndex((i) => i.state === "current")), a = Math.min(Math.max(0, s - Math.floor(fn / 2)), o.length - fn);
  return o.slice(a, a + fn);
}
function q0(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const s = o.title.toLowerCase().includes(n), a = o.children.filter((i) => i.title.toLowerCase().includes(n));
    s ? r.push(o) : a.length && r.push({ ...o, children: a });
  }
  return r;
}
const V0 = [];
function ri({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: s }) {
  var C, x;
  const a = ((C = nt()) == null ? void 0 : C.regions) ?? V0, i = ((x = dr()) == null ? void 0 : x.currentPage) ?? 1, l = K(() => j0(e, rm(a)), [e, a]), c = K(() => W0(l, i), [l, i]), u = K(() => K0(l, c), [l, c]), d = Rc(l), [f, p] = _(""), v = K(() => q0(l, f), [l, f]), [g, m] = _(() => /* @__PURE__ */ new Set()), y = I(null), b = I(!1), w = () => {
    c.chapterId && !g.has(c.chapterId) && m((E) => new Set(E).add(c.chapterId)), b.current = !0;
  };
  if (D(() => {
    (r || o) && w();
  }, [r, o]), Oe(() => {
    var E, A, O;
    b.current && (b.current = !1, (O = (A = (E = y.current) == null ? void 0 : E.querySelector('[aria-current="location"]')) == null ? void 0 : A.scrollIntoView) == null || O.call(A, { block: "center" }));
  }), !l.length) return null;
  const k = (E) => m((A) => {
    const O = new Set(A);
    return O.has(E) ? O.delete(E) : O.add(E), O;
  }), S = (E, A) => {
    m((O) => O.has(A) ? O : new Set(O).add(A)), E.itemId ? n(E.itemId) : E.page !== null && t(E.page);
  }, P = !!f.trim(), T = (E, A) => /* @__PURE__ */ $(
    X,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(E.depth, 3),
      "aria-current": E.id === c.nodeId ? "location" : void 0,
      disabled: !E.itemId && E.page === null,
      title: E.page === null ? "这条书签没有指到页" : `${E.title}（第 ${E.page} 页）`,
      onClick: () => S(E, A),
      children: [
        /* @__PURE__ */ h("span", { className: "reader-toc-title", children: E.title }),
        E.page !== null ? /* @__PURE__ */ $("span", { className: "reader-toc-page", children: [
          "p.",
          E.page
        ] }) : null
      ]
    }
  ), R = r ? "取消固定" : "固定在左边", M = /* @__PURE__ */ $(Re, { children: [
    /* @__PURE__ */ $("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ h(X, { className: "reader-toc-pin", "aria-label": R, title: R, "aria-pressed": r, onClick: () => s == null ? void 0 : s(!r), children: r ? /* @__PURE__ */ h(Bu, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ h(vi, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) })
    ] }),
    d > ni ? /* @__PURE__ */ $("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(Ri, { size: 13, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        Io,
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
      f ? /* @__PURE__ */ h(X, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => p(""), children: /* @__PURE__ */ h(bt, { size: 12, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: y, children: v.length ? v.map((E) => {
      const A = P || g.has(E.id);
      return /* @__PURE__ */ $("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ $("div", { className: "reader-toc-chapter-row", children: [
          E.children.length ? /* @__PURE__ */ h(
            X,
            {
              className: "reader-toc-caret",
              "aria-expanded": A,
              "aria-label": `${A ? "收起" : "展开"}「${E.title}」`,
              onClick: () => k(E.id),
              children: A ? /* @__PURE__ */ h(er, { size: 12, "aria-hidden": !0 }) : /* @__PURE__ */ h(Mo, { size: 12, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          T(E, E.id)
        ] }),
        A ? E.children.map((O) => /* @__PURE__ */ h("div", { children: T(O, E.id) }, O.id)) : null
      ] }, E.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h("nav", { className: "reader-toc-dock", "aria-label": "目录", children: M }) : /* @__PURE__ */ $(
    "nav",
    {
      className: "reader-toc-minimap",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : w,
      onKeyDown: (E) => {
        r && E.key === "Escape" && (s == null || s(!1));
      },
      onFocus: (E) => {
        !r && !E.currentTarget.contains(E.relatedTarget) && w();
      },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((E) => /* @__PURE__ */ h("span", { className: "reader-toc-bar", "data-kind": E.kind, "data-state": E.state || void 0, "aria-hidden": !0 }, E.id)) }),
        /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": d <= ni ? "true" : void 0, children: M })
      ]
    }
  );
}
function X0({ active: e }) {
  return /* @__PURE__ */ $("div", { className: "reader-side-rail", role: "toolbar", "aria-orientation": "vertical", "aria-label": "面板和下载", children: [
    /* @__PURE__ */ h(yo, { place: "side", active: e }),
    /* @__PURE__ */ h("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(S0, {})
  ] });
}
function Y0(e) {
  const [t, n] = _([]);
  return D(() => {
    n((a) => a.length ? [] : a);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = Ze().loadIssues;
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
function J0(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let s = e.length - 1; s >= 0; s -= 1) if (e[s].page <= n) return s;
    return e.length - 1;
  }
  const o = e.findIndex((s) => s.page >= n);
  return o >= 0 ? o : 0;
}
const G0 = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, Z0 = ["failed", "content", "layout"];
function Q0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function ek(e, t, n) {
  const r = Y0(e), [o, s] = _(-1);
  D(() => s(-1), [r]);
  const a = L((l) => {
    const c = r[l];
    !c || !n || (s(l), n(c.readerItemId));
  }, [r, n]), i = I({ issues: r, last: o, currentPage: t, goTo: a });
  return i.current = { issues: r, last: o, currentPage: t, goTo: a }, D(() => {
    const l = (c) => {
      if (c.key.toLowerCase() !== "n" || c.metaKey || c.ctrlKey || c.altKey || Q0(c.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: p } = i.current, v = J0(u, d, f, c.shiftKey);
      v < 0 || (c.preventDefault(), p(v));
    };
    return document.addEventListener("keydown", l), () => document.removeEventListener("keydown", l);
  }, []), { issues: r, last: o, goTo: a };
}
function tk(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function nk(e) {
  var r, o;
  if (e.shiftKey || tk(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Wi}`)) && !Pn(t)) return null;
  const n = Number((o = (r = Yo(e).target) == null ? void 0 : r.closest(`[${Le}]`)) == null ? void 0 : o.getAttribute(Le)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function rk({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = I(null);
  if (D(() => {
    if (!e) return;
    const l = (u) => {
      var d;
      (d = o.current) != null && d.contains(u.target) || t();
    }, c = (u) => {
      u.key === "Escape" && (u.stopPropagation(), t());
    };
    return document.addEventListener("pointerdown", l, !0), document.addEventListener("keydown", c), () => {
      document.removeEventListener("pointerdown", l, !0), document.removeEventListener("keydown", c);
    };
  }, [e, t]), !e) return null;
  const s = 380, a = Math.max(8, Math.min(e.x, (globalThis.innerWidth || s) - s - 8)), i = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (n.length ? 40 : 0)));
  return /* @__PURE__ */ $("div", { ref: o, className: "reader-ink-menu", style: { left: a, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ h("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((l) => /* @__PURE__ */ $(
      X,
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
    r.map((l) => /* @__PURE__ */ h(ir, { children: l.render({ page: e.page, close: t }) }, l.id))
  ] });
}
function ok({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ h("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ $("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ h("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ h(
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
const Ic = "retainpdf:reader:doc-theme:v1", oi = "data-reader-doc";
function Ac() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function sk(e = Ac()) {
  try {
    return (e == null ? void 0 : e.getItem(Ic)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function ak(e, t = Ac()) {
  try {
    t == null || t.setItem(Ic, e);
  } catch {
  }
}
function si(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(oi, "dark") : t.removeAttribute(oi));
}
function ik() {
  const [e, t] = _(() => sk());
  D(() => {
    si(e);
  }, [e]), D(() => () => si("light"), []);
  const n = L(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return ak(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function lk({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: s, remove: a } = ms(e, t);
  return s.length ? /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-bookmark-list", children: s.map((i) => /* @__PURE__ */ $("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ $(
      X,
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
    /* @__PURE__ */ h(X, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => a(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ h("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function ck({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ $("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    Z0.map((o) => {
      const s = t.map((a, i) => ({ issue: a, index: i })).filter(({ issue: a }) => a.kind === o);
      return s.length ? /* @__PURE__ */ $("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ $("h4", { children: [
          G0[o],
          /* @__PURE__ */ h("span", { children: s.length })
        ] }),
        /* @__PURE__ */ h("ol", { children: s.map(({ issue: a, index: i }) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ $(X, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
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
function uk(e, t) {
  let n = "";
  const r = (o) => {
    for (const s of o)
      s.page != null && s.page <= t && (n = s.title), r(s.children);
  };
  return r(e), n;
}
function dk(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function fk({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ $("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((s) => {
      const a = uk(t, s.page);
      return /* @__PURE__ */ h("li", { className: s.page === n ? "is-current" : "", children: /* @__PURE__ */ $(
        X,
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
                dk(s.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: s.page })
          ]
        }
      ) }, `${s.page}:${s.at}`);
    }) })
  ] });
}
function hk({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: s, setFinder: a, findQuery: i, setFindQuery: l, findTerm: c, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: p } = e, v = nt(), g = dr(), m = (g == null ? void 0 : g.currentPage) ?? 1, y = n.issues.length;
  return /* @__PURE__ */ h(Re, { children: s ? /* @__PURE__ */ h(
    H0,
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
        lk,
        {
          scope: t,
          regions: v == null ? void 0 : v.regions,
          currentPage: m,
          numPages: (g == null ? void 0 : g.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        fk,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: m,
          onVisit: (b) => {
            r.mark("去过"), r.restore(b);
          }
        }
      ) : void 0,
      issuesPane: y ? /* @__PURE__ */ h(ck, { nav: n }) : void 0,
      issueCount: y
    }
  ) : null });
}
function mk({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: s,
  translatedLayout: a = null
}) {
  return /* @__PURE__ */ h(Re, { children: n ? /* @__PURE__ */ h(
    Fw,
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
function pk(e) {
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
const gk = 720;
function yk(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= gk;
}
function bk(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function wk(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, s] = _(!1), a = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = pk({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: a,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), l = bh({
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
  const d = I(null);
  return D(() => {
    d.current !== e.viewStateKey && kh({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: c,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, s(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, c]), { liveTranslationVisible: o, setLiveTranslationVisible: s, paneComposition: i, liveToggles: l, sourceViewOnly: c, visiblePdfMode: u };
}
function vk(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: s }) {
  const a = wh(e.liveTranslation), i = L(() => {
    a && e.goToPage(a, "source");
  }, [e.goToPage, a]), [l, c] = _(null);
  D(() => {
    s === "compare" && e.session.jobTerminal && c(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, s]);
  const u = l !== e.viewStateKey && Sh({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: s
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
  return { latestLivePage: a, jumpToLatestLivePage: i, offerCompletion: u, setCompletionDismissedKey: c, sourcePaneAction: d };
}
function kk() {
  const [e] = _(yg), t = Mg(e), n = Sg(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function Sk(e, t, n) {
  const r = I(e);
  D(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function Tk(e, t, {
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
  panelHost: v = null,
  goToPage: g
}) {
  const { session: m, panes: y } = e, b = I(e.currentPage);
  b.current = e.currentPage;
  const w = L(() => b.current, []), k = K(() => ({
    documentId: m.documentId || "",
    jobId: m.jobId,
    title: m.title || "",
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: m.regions,
    metadata: m.readerMetadata,
    bookmarks: r,
    pageCount: y.hudNumPages || 0,
    resetKey: e.viewStateKey,
    hoveredItemId: () => o.get().itemId,
    goToPage: g ?? e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: s,
    closePanel: a,
    openPanel: i,
    panelHost: v,
    visibleMode: l,
    setWorkspace: c,
    jumpToBlock: u,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: d,
    editBlock: f,
    currentPage: w,
    translatedPane: p
  }), [
    m.documentId,
    m.jobId,
    m.title,
    n,
    m.regions,
    m.readerMetadata,
    r,
    y.hudNumPages,
    e.viewStateKey,
    o,
    e.goToPage,
    g,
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
    v,
    p
  ]), { contributionStore: S, contributions: P, reserveRight: T } = t, R = K(() => bg(P), [P]), M = K(() => Tg(P), [P]), C = K(() => kg(P), [P]), x = K(() => wg(P), [P]), E = vg(P);
  return { readerApi: k, contributionStore: S, contributions: P, pageLayers: R, compareVersion: M, textMarks: C, menuSections: x, pointerTakenId: E, reserveRight: T };
}
function Ek() {
  try {
    return Ze().translationEdit ?? null;
  } catch {
    return null;
  }
}
const xk = "这本书正在处理（翻译或排版），处理完才能改。", Pk = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function Mk({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const s = Ek(), a = `${e || ""}`.trim(), i = !!(s && a && r), l = um(a), c = !t || En(t), u = gm(n), [d, f] = _(""), [p, v] = _(null), [g, m] = _(() => /* @__PURE__ */ new Map()), [y, b] = _(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [w, k] = _(() => /* @__PURE__ */ new Map()), [S, P] = _({ phase: "idle" }), T = I({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  D(() => {
    v(null), T.drafts.clear(), T.generation.current = null, k(/* @__PURE__ */ new Map()), P({ phase: "idle" });
  }, [a]), D(() => {
    if (f(""), !i || l || !s) return;
    let F = !1;
    return s.resolveOwnerJobId(a).then((U) => {
      F || f(`${U || a}`.trim() || a);
    }).catch(() => {
      F || f(a);
    }), () => {
      F = !0;
    };
  }, [i, l, s, a]), D(() => {
    if (m(/* @__PURE__ */ new Map()), !s || !d || !u || !c) return;
    let F = !1;
    return s.fetchRevisions(d).then((U) => {
      F || m(ym(U, u));
    }).catch(() => {
    }), () => {
      F = !0;
    };
  }, [s, d, u, c]);
  const R = S.phase === "running" && S.seenActive;
  D(() => {
    if (S.phase === "running") {
      if (!c) {
        R || P({ phase: "running", seenActive: !0 });
        return;
      }
      R && P(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [S.phase, R, c, t]);
  const M = K(() => {
    const F = new Map(g);
    if (y.renderedAt === u)
      for (const [U, ne] of y.edits) F.set(U, ne);
    return F;
  }, [g, y, u]), C = L((F) => {
    const U = `${F || ""}`.trim();
    U && v({ itemId: U, page: dm(U) });
  }, []), x = L(() => v(null), []), E = L((F, U) => {
    b((ne) => {
      const Z = new Map(ne.renderedAt === u ? ne.edits : []);
      return Z.set(F, U), { renderedAt: u, edits: Z };
    }), k((ne) => new Map(ne).set(F, (ne.get(F) || 0) + 1));
  }, [u]), A = L(async () => {
    if (!(!s || !a || S.phase === "submitting" || S.phase === "running")) {
      P({ phase: "submitting" });
      try {
        await s.rerender(a), P({ phase: "running", seenActive: !1 }), await o();
      } catch (F) {
        P({ phase: "failed", message: (F == null ? void 0 : F.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [s, a, S.phase, o]), O = l ? Pk : !c || S.phase === "running" || S.phase === "submitting" ? xk : "";
  return K(() => ({
    available: i,
    blockedReason: O,
    port: s,
    ownerJobId: d,
    target: p,
    select: C,
    close: x,
    memory: T,
    pendingEdits: M,
    savedCounts: w,
    markSaved: E,
    rerender: S,
    startRerender: A
  }), [i, O, s, d, p, C, x, T, M, w, E, S, A]);
}
function Rk(e, t) {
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
function Ik(e, t, n) {
  const { session: r, sessionFiles: o } = e, s = Mk({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), a = s.select, i = e.setModeKeepingPage, l = r.regions, c = s.memory.drafts, u = L((f, p) => {
    dl(l, f) && (t === "source" && i("compare"), p != null && p.trim() && c.set(f, p), a(f));
  }, [l, a, t, i, c]);
  Rk(s.available ? u : null, n);
  const d = K(() => {
    if (!s.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [p, v] of s.savedCounts) f.set(p, (f.get(p) || 0) + v);
    return f;
  }, [e.revisedBlocks, s.savedCounts]);
  return { blockEdit: s, editBlock: u, revisedBlocks: d };
}
const Ak = "reader-finder-input";
function Nk(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function _k(e, t = typeof window > "u" ? null : window) {
  D(() => {
    if (!t) return;
    const n = (r) => {
      var s, a;
      if (!Nk(r)) return;
      const o = (s = t.document) == null ? void 0 : s.activeElement;
      (a = o == null ? void 0 : o.classList) != null && a.contains(Ak) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const Nc = "retainpdf.reader.sidebar.v1", Lk = ["search", "bookmarks", "visited", "issues"], Ck = 900;
function $k() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Nc)) || "{}");
    return { tab: Lk.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function Dk(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Nc, JSON.stringify(e));
  } catch {
  }
}
function Ok() {
  const e = `(min-width: ${Ck}px)`, [t, n] = _(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function Fk(e, t) {
  const [n] = _($k), [r, o] = _(null), [s, a] = _(n.tab), l = Ok(), c = L((P) => {
    o(P), P && a(P);
  }, []);
  D(() => {
    Dk({ tab: r || s });
  }, [r, s]);
  const u = L(() => o((P) => P ? null : s), [s]), d = L((P) => {
    o((T) => T === P ? null : P), a(P);
  }, []), [f, p] = _(""), [v, g] = _("");
  D(() => {
    const P = f.replace(/\s+/gu, " ").trim(), T = window.setTimeout(() => g(P), P ? 150 : 0);
    return () => window.clearTimeout(T);
  }, [f]);
  const [m, y] = _(0), b = L(() => {
    c("search"), y((P) => P + 1);
  }, [c]);
  _k(b);
  const w = L(() => {
    l || o(null);
  }, [l]), k = L((P) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: P }), w();
  }, [e.jumpToAnchor, w, t]), S = L((P) => {
    t == null || t("书签"), e.goToPage(P), w();
  }, [e.goToPage, w, t]);
  return {
    finder: r,
    setFinder: c,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: l,
    findQuery: f,
    setFindQuery: p,
    findTerm: v,
    findFocus: m,
    jumpFromFinder: k,
    jumpToPageFromFinder: S
  };
}
const zk = 1500, Bk = 30, Hk = 450, ai = { back: [], forward: [], visited: [] };
function _c(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, Bk);
}
function Uk(e, t, n) {
  const r = _c(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function jk(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: s, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: s }
  };
}
function Wk(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function Kk({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = _(ai), s = I({ shellEl: e, pane: t, history: r });
  s.current = { shellEl: e, pane: t, history: r };
  const a = I(0), i = I(0), l = I(null);
  D(() => {
    o(ai), a.current = 0;
  }, [n]), D(() => () => {
    l.current != null && window.clearTimeout(l.current);
  }, []);
  const c = L(() => Vt(s.current.shellEl, s.current.pane), []), u = L((g) => Nt(s.current.shellEl, g, "auto", s.current.pane), []), d = L((g) => {
    if (i.current) return;
    const m = c();
    if (!m) return;
    const y = Date.now(), b = y - a.current < zk;
    a.current = y, o((w) => Uk(w, { ...m, at: y, source: "跳走前" }, b)), l.current != null && window.clearTimeout(l.current), l.current = window.setTimeout(() => {
      l.current = null;
      const w = c();
      w && !i.current && o((k) => ({ ...k, visited: _c(k.visited, { ...w, at: Date.now(), source: g }) }));
    }, Hk);
  }, [c]), f = L((g, m) => (...y) => {
    d(g), m(...y);
  }, [d]), p = L((g) => {
    const m = c();
    if (!m) return !1;
    const y = jk(s.current.history, { ...m, at: Date.now(), source: "跳走前" }, g);
    return !y || !u(y.to) ? !1 : (a.current = 0, o(y.history), !0);
  }, [c, u]);
  D(() => {
    const g = (m) => {
      !m.altKey || m.metaKey || m.ctrlKey || m.shiftKey || m.defaultPrevented || m.key !== "ArrowLeft" && m.key !== "ArrowRight" || Wk(m.target) || p(m.key === "ArrowLeft" ? "back" : "forward") && m.preventDefault();
    };
    return window.addEventListener("keydown", g), () => window.removeEventListener("keydown", g);
  }, [p]);
  const v = L(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: p, here: c, restore: u, pause: v };
}
const qk = 250, Vk = 6, Xk = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function Yk(e) {
  const [t, n] = _(null), r = I(e);
  return r.current = e, D(() => {
    let o = null, s = null, a = null, i = !1, l = null;
    const c = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (c(), s = null, !a) return;
      const { from: m, release: y } = a;
      a = null;
      let b = 0;
      const w = () => {
        if (!r.current.restore(m) && b < 6) {
          b += 1, requestAnimationFrame(w);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(m), y();
        });
      };
      w(), n(null), i = !0, l != null && window.clearTimeout(l), l = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (m) => {
      var b, w;
      if (m.button !== 0 || m.pointerType === "touch" || m.metaKey || m.ctrlKey || m.shiftKey || m.altKey) return;
      const y = (w = (b = m.target) == null ? void 0 : b.closest) == null ? void 0 : w.call(b, Xk);
      y && (y.classList.contains("reader-xref") && m.preventDefault(), s = { x: m.clientX, y: m.clientY, target: y }, c(), o = window.setTimeout(() => {
        var P, T;
        o = null;
        const k = r.current.here();
        if (!s || !k) return;
        const S = r.current.pause();
        a = { from: k, release: S }, n(k.page), (T = (P = window.getSelection) == null ? void 0 : P.call(window)) == null || T.removeAllRanges(), s.target.click();
      }, qk));
    }, f = (m) => {
      !s || a || Math.hypot(m.clientX - s.x, m.clientY - s.y) > Vk && (c(), s = null);
    }, p = () => {
      a ? u() : (c(), s = null);
    }, v = (m) => {
      i && (i = !1, m.preventDefault(), m.stopPropagation());
    }, g = (m) => {
      m.key === "Escape" && a && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", p, !0), window.addEventListener("pointercancel", p, !0), window.addEventListener("blur", p), window.addEventListener("click", v, !0), window.addEventListener("keydown", g, !0), () => {
      c(), l != null && window.clearTimeout(l), a == null || a.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", p, !0), window.removeEventListener("pointercancel", p, !0), window.removeEventListener("blur", p), window.removeEventListener("click", v, !0), window.removeEventListener("keydown", g, !0);
    };
  }, []), { peekingFrom: t };
}
function Jk({ page: e }) {
  return e ? /* @__PURE__ */ $("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function Gk(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Xi(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function Zk(e, t) {
  return t === null || e !== t;
}
function Qk(e, t) {
  const { boot: n } = e, r = I(null), o = I(null);
  D(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const s = je(e.viewStateKey), a = Gk({
          savedMode: s == null ? void 0 : s.mode,
          sourceViewOnly: t,
          viewportWidth: qt()
        });
        o.current = a.auto ? a.mode : null, a.mode && a.mode !== e.mode && e.setModeKeepingPage(a.mode);
        return;
      }
      Zk(e.mode, o.current) && (o.current = null, At(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const eS = [];
function tS(e) {
  const { sessionFiles: t } = e, [n, r] = _({}), o = I({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const s = L((m, y) => {
    r((b) => ({ ...b, [y]: { url: o.current[y], nodes: m } }));
  }, []), a = K(() => {
    const m = n.source;
    if (m && m.url === t.sourceUrl && m.nodes.length) return m.nodes;
    const y = n.translated;
    return y && y.url === t.translatedUrl && y.nodes.length ? y.nodes : eS;
  }, [n, t.sourceUrl, t.translatedUrl]), i = I({}), [l, c] = _(0), u = L((m, y) => {
    i.current[y] = { url: o.current[y], pdf: m }, c((b) => b + 1);
  }, []), [d, f] = _(null), p = L((m) => f(m), []), v = L(() => f(null), []);
  D(() => f(null), [e.viewStateKey]);
  const g = K(() => {
    const m = (y, b) => {
      const w = i.current[y];
      return w && w.url === b ? w.pdf : null;
    };
    return { source: m("source", t.sourceUrl), translated: m("translated", t.translatedUrl) };
  }, [l, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: a, onPdfOutline: s, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: p, closeZoom: v, zoomDocuments: g };
}
const Lc = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], ps = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], kT = (e) => {
  var t;
  return ((t = Lc.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, ST = (e) => {
  var t;
  return ((t = ps.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, nS = Do.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ $(Re, { children: [
    /* @__PURE__ */ h("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), ii = Lc.map(({ key: e, label: t }) => ({ value: e, label: t })), li = ps.map(({ key: e, label: t }) => ({ value: e, label: t }));
function rS({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
  const [s, a] = _(!1), i = I(null);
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
    /* @__PURE__ */ h(X, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": s, "aria-pressed": s, onClick: () => a((l) => !l), children: /* @__PURE__ */ h(Hu, { ...Ne, "aria-hidden": !0 }) }),
    s ? /* @__PURE__ */ $("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ h(yr, { label: "纸", value: e, options: nS, columns: Do.length, onChange: t }),
      /* @__PURE__ */ $("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ h(yr, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: ii, columns: ii.length, onChange: (l) => o({ window: l }) }),
        /* @__PURE__ */ h(yr, { label: "灯", value: r ? n.lamp : "", options: li, columns: li.length, onChange: (l) => o({ lamp: l }) })
      ] })
    ] }) : null
  ] });
}
function Cc() {
  const e = Wo();
  return K(() => {
    var n, r, o;
    const t = e.flatMap(({ contribution: s }) => s.book ?? []);
    return {
      ink: ((n = t.find((s) => s.ink)) == null ? void 0 : n.ink) ?? null,
      marker: ((r = t.find((s) => s.marker)) == null ? void 0 : r.marker) ?? null,
      notes: ((o = t.find((s) => s.notes)) == null ? void 0 : o.notes) ?? null,
      paint: (s, a) => t.flatMap((i) => {
        var l;
        return [...((l = i.paint) == null ? void 0 : l.call(i, s, a)) ?? []];
      })
    };
  }, [e]);
}
const oS = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function sS({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: s, light: a, onLight: i, paper: l, onPaper: c, shut: u, onShut: d }) {
  const { ink: f, notes: p } = Cc();
  return f ? /* @__PURE__ */ $("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ h(Zl, { ink: f, titles: oS }),
    t || !p ? null : /* @__PURE__ */ h(X, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => s(!o), children: /* @__PURE__ */ h(xo, { ...Ne, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(X, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ h(xi, { ...Ne, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(X, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ h(Uu, { ...Ne, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ h(X, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ h(ju, { ...Ne, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(rS, { paper: l, onPaper: c, light: a, lit: n, onLight: i }),
    /* @__PURE__ */ h(X, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ h(Wu, { ...Ne, "aria-hidden": !0 }) })
  ] }) : null;
}
const aS = 120, ci = 12, iS = [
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
    const [s, a] = e[o], [i, l] = e[(o + 1) % e.length], c = Math.sign((i - s) * (n - a) - (l - a) * (t - s));
    if (c && r && c !== r) return !1;
    r || (r = c);
  }
  return r !== 0;
}
function lS(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > ci && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > ci) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, s = e.top + (e.bottom - e.top) * r / 8;
    if (Vn(t, o, e.top) || Vn(t, o, e.bottom) || Vn(t, e.left, s) || Vn(t, e.right, s)) return !0;
  }
  return !1;
}
function cS(e, t, n) {
  const r = () => e.querySelectorAll(iS);
  let o;
  const s = () => {
    o = void 0;
    const a = n();
    if (!a) return;
    const { left: i, top: l } = t.getBoundingClientRect(), c = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - l, right: d.right - i, bottom: d.bottom - l };
      return [u, lS(f, a.book, a.things)];
    });
    for (const [u, d] of c) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(s, aS));
    },
    stop: () => {
      clearTimeout(o);
      for (const a of r()) a.removeAttribute("data-over");
    }
  };
}
const uS = 5, _r = [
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
], ui = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };
function dS({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: s, sheet: a, onSheet: i, onFrame: l }) {
  const c = I(null), u = I(null), d = a ? "pad" : mr(t);
  D(() => {
    const k = () => {
      var P, T;
      const S = new Map((((P = e.current) == null ? void 0 : P.desk.spots()) ?? []).map((R) => [R.key, R]));
      for (const R of ((T = c.current) == null ? void 0 : T.querySelectorAll("[data-desk]")) ?? []) {
        const M = S.get(R.dataset.desk ?? "");
        if (R.hidden = !M, !M) continue;
        const C = `translate(${(M.x - M.w / 2).toFixed(1)}px, ${(M.y - M.h / 2).toFixed(1)}px) rotate(${M.turn.toFixed(3)}rad)`;
        R.style.transform !== C && Object.assign(R.style, { transform: C, width: `${M.w.toFixed(1)}px`, height: `${M.h.toFixed(1)}px` });
      }
    };
    return k(), l(k);
  }, [l, e, s]), D(() => {
    var k;
    return (k = e.current) == null ? void 0 : k.desk.lay(s);
  }, [e, s]), D(() => {
    var k, S;
    (k = e.current) == null || k.desk.hold(d), (t == null ? void 0 : t.tool) === "pen" && d !== t.color && ((S = e.current) != null && S.desk.on) && t.setColor("danger");
  }, [e, d, t]), D(() => {
    const k = () => {
      var C;
      const P = c.current;
      if (!P) return;
      const [T, R, M] = so("var(--bg)", P);
      (C = e.current) == null || C.desk.dress(Object.fromEntries(hr.map((x) => [x, so(`var(--${x})`, P)])), T + R + M < 300);
    };
    k();
    const S = new MutationObserver(k);
    return S.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), () => S.disconnect();
  }, [e]);
  const f = (k) => {
    if (k === "lamp" || k === "shade") {
      o();
      return;
    }
    if (k === "pad") {
      i(!a);
      return;
    }
    i(!1), t && Jl(t, k === "cup" ? null : k);
  }, p = (k) => {
    const S = c.current.getBoundingClientRect();
    return [k.clientX - S.left, k.clientY - S.top];
  }, v = (k) => (S) => {
    var C;
    const P = (C = e.current) == null ? void 0 : C.desk;
    if (S.button > 0 || !P) return;
    S.currentTarget.setPointerCapture(S.pointerId);
    const [T, R] = p(S), M = P.footOf(k);
    u.current = { thing: k, x: T, y: R, dx: M[0] - T, dy: M[1] - R, moved: !1 };
  }, g = (k) => {
    var R, M, C;
    const S = u.current, [P, T] = p(k);
    if (!S || !k.buttons) {
      const x = b(k.currentTarget.dataset.desk ?? "", [P, T]);
      k.currentTarget.title = w(x), (R = e.current) == null || R.desk.hover(x);
      return;
    }
    !S.moved && Math.hypot(P - S.x, T - S.y) < uS || (S.moved = !0, (M = c.current) == null || M.setAttribute("data-dragging", "true"), (C = e.current) == null || C.desk.drag(S.thing, P + S.dx, T + S.dy));
  }, m = () => {
    var k, S, P;
    (k = c.current) == null || k.removeAttribute("data-dragging"), (S = u.current) != null && S.moved && ((P = e.current) == null || P.desk.settle(u.current.thing));
  }, y = (k) => () => {
    const S = u.current;
    u.current = null, S != null && S.moved || f(S ? b(k, [S.x, S.y]) : k);
  }, b = (k, [S, P]) => {
    var T, R;
    return ((T = _r.find((M) => M.key === k)) == null ? void 0 : T.thing) === "cup" ? ((R = e.current) == null ? void 0 : R.desk.penAt(S, P)) ?? k : k;
  }, w = (k) => {
    var S;
    return k === "lamp" || k === "shade" ? `${n ? ui[r][1] : ui[r][0]}（按住能挪）` : d && (k === d || k === "cup") ? "放回去（Esc）" : ((S = _r.find((P) => P.key === k)) == null ? void 0 : S.title) ?? "";
  };
  return /* @__PURE__ */ h("div", { ref: c, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: _r.filter(({ thing: k }) => k === "pad" ? s : t || k === "lamp").map(({ key: k, thing: S, label: P }) => {
    var R;
    const T = S === "lamp";
    return /* @__PURE__ */ h(
      X,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": k,
        "aria-label": k === "lamp" ? (R = ps.find((M) => M.key === r)) == null ? void 0 : R.label : P || void 0,
        "aria-hidden": P ? void 0 : !0,
        tabIndex: P ? void 0 : -1,
        "aria-pressed": T ? n : k === "cup" ? void 0 : d === k,
        title: w(k),
        onPointerDown: v(S),
        onPointerMove: g,
        onPointerUp: m,
        onPointerCancel: m,
        onPointerLeave: () => {
          var M;
          return (M = e.current) == null ? void 0 : M.desk.hover(null);
        },
        onClick: y(k)
      },
      k
    );
  }) });
}
function fS({ stage: e, onFrame: t }) {
  var u;
  const n = (u = nt()) == null ? void 0 : u.regions, [r, o] = _(null);
  if (D(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [s, a, i, l] = r.line, c = Pc(n, r.page);
  return /* @__PURE__ */ $("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ h("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - s, l - a), transform: `translate(${s}px, ${a}px) rotate(${Math.atan2(s - i, l - a)}rad)` } }),
    /* @__PURE__ */ $("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ h("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      c ? /* @__PURE__ */ h("span", { children: c }) : null
    ] })
  ] });
}
function hS({ stage: e, bookmarks: t, onFrame: n }) {
  const r = I(null), o = t.map(({ page: a }) => a).join();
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
      X,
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
const Ue = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, Xn = 0.03, mS = 5e-3, Lr = { wide: 0.03, high: 0.034 }, $c = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', gs = (e) => !e.source && !e.anchor.selectedText, pS = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function Dc(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const gS = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function Oc(e, t, n = (Ue.wide - 2 * Ue.pad) / Ue.font, r = Ue.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let l = "";
    for (const c of i.match(gS) ?? []) {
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
const An = (e, t, n) => Math.min(Math.max(e, t), Math.max(t, n));
function Fc(e, t, n) {
  const r = (2 * Ue.pad + Math.max(Ue.minLines, t) * Ue.font * Ue.line) / n, o = e ?? { x: 1 - Ue.wide / 2 - 0.02, y: 0.04 };
  return { x: An(o.x - Ue.wide / 2, 0, 1 - Ue.wide), y: An(o.y, 0, 1 - r), w: Ue.wide, h: r };
}
function zc(e, t, n) {
  const r = Lr.high / t;
  return { x: n ? 1 - Lr.wide : 0, y: An(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: Lr.wide, h: r };
}
function yS({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: s = null, moved: a = null, pointed: i = null, up: l = () => 0 }) {
  const c = [];
  for (const u of e) {
    const d = (a == null ? void 0 : a.id) === u.id;
    if (u.id === s || (d ? a.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!gs(u)) {
      c.push({ id: u.id, kind: "tab", lines: [], box: zc(u.anchor.point, n, r), ...f });
      continue;
    }
    const p = Oc(Dc(u.body), o), v = Fc(d ? a : u.anchor.point, p.length, n), g = l(u.id), m = g > 0 ? { up: g, box: { ...v, h: Math.max(mS / n, v.h * Math.cos(g * Math.PI / 2)) } } : { box: v, corner: { x: v.x + v.w - Xn, y: v.y + v.h - Xn / n, w: Xn, h: Xn / n } };
    c.push({ id: u.id, kind: "sheet", lines: p, ...m, ...d ? { lifted: d } : {}, ...f });
  }
  return c.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function bS(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: s }) => {
    const a = r === "tab" || s ? 0.012 : 0;
    return t >= o.x - a && t <= o.x + o.w + a && n >= o.y - a && n <= o.y + o.h + a;
  }) ?? null;
}
function wS({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function vS(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: An(e.x, 0, 1), y: An(e.y, 0, 1) },
    selectedText: ""
  };
}
let Yn;
const Jn = /* @__PURE__ */ new Map();
function Bc(e) {
  const t = Jn.get(e);
  if (t !== void 0) return t;
  if (Yn ?? (Yn = document.createElement("canvas").getContext("2d")), !Yn) return [...e].length;
  Yn.font = `100px ${$c}`;
  const n = Yn.measureText(e).width / 100;
  return Jn.size > 5e3 && Jn.clear(), Jn.set(e, n), n;
}
const di = 900;
class kS {
  constructor(t, n, r) {
    st(this, "pages", /* @__PURE__ */ new Map());
    st(this, "wanted", "");
    st(this, "serial", 0);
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
      this.host.insertBefore(s.slot, (a == null ? void 0 : a.slot) ?? null), s.slot.style.left = `${o % 2 * (di + 40)}px`, s.pieces = TS(s.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = di / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), s = document.createElement("div");
    s.className = "reader-book-flat-page", s.setAttribute(Le, `${t}`), s.setAttribute(_e, this.pane), s.style.width = `${o.width}px`, s.style.height = `${o.height}px`;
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
      const l = i.bottom - i.top;
      return s >= i.left - l && s <= i.right + l && a >= i.top - 0.6 * l && a <= i.bottom + 0.6 * l;
    });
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
    return i ? { node: i.node, offset: ES(i.node, o.slot.getBoundingClientRect().left + s) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [s, a] = SS(o.node.data, o.offset);
    return { start: { node: o.node, offset: s }, end: { node: o.node, offset: a } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function SS(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: s, isWordLike: a } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < s + o.length) return a === !1 && !o.trim() ? [s, s] : [s, s + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function fi(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function TS(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const s = o.parentElement.getBoundingClientRect();
    s.width < 0.5 || n.push({ node: o, left: s.left - t.left, top: s.top - t.top, right: s.right - t.left, bottom: s.bottom - t.top });
  }
  return n;
}
function ES(e, t) {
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
const xS = 420, Cr = 3, $r = 9, Hc = 5, PS = 16, MS = 28, RS = 34, hi = (e) => e.pointerType === "mouse" ? Hc : PS;
class IS {
  constructor(t, n, r, o) {
    st(this, "doing", null);
    /** 正在画的这一笔（还没收进笔迹）。 */
    st(this, "live", null);
    /** 刚才那一下拖过：跟着来的 click 不算点。 */
    st(this, "dragged", !1);
    /** 上一次选字用的是手指（画把手）。 */
    st(this, "touch", !1);
    st(this, "start", [0, 0]);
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
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], hi(t))) {
      jt(), this.doing = { kind: "edge", id: a, down: t };
      return;
    }
    const l = this.stage.inTheAir && !i || this.stage.pointers.size ? null : this.stage.spotAt(t.clientX, t.clientY);
    if (l && (o != null && o.sheet)) {
      jt(), this.doing = { kind: "stick", id: a };
      return;
    }
    const c = l && !s ? o == null ? void 0 : o.at(l) : null;
    if (l && c) {
      jt(), this.doing = { kind: "note", id: a, note: c, flip: !!c.up || wS(c, l.x, l.y), grab: [l.x - c.box.x - c.box.w / 2, l.y - c.box.y], moved: !1 };
      return;
    }
    if (l && s && n) {
      if (jt(), s === "eraser") {
        this.doing = { kind: "erase", id: a, strokes: [], highlights: [] }, this.erase(l);
        return;
      }
      if (s === "highlighter" && r && this.text.onText(l.page, l.x, l.y)) {
        const f = this.text.wordAt(l.page, l.x, l.y);
        if (f) {
          this.doing = { kind: "select", id: a, page: l.page, from: f, words: !0, mark: !0 }, Dr(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: a, page: l.page }, this.live = { page: l.page, stroke: { pane: this.tools().pane, tool: s, color: s === "highlighter" ? "gold" : n.color, width: ao[s], points: [[l.x, l.y]] } }, this.changed();
      return;
    }
    if (!s) {
      const f = t.pointerType !== "mouse" ? this.gripAt(t.clientX, t.clientY) : null;
      if (f) {
        this.doing = { kind: "select", id: a, ...f, words: !1, mark: !1 };
        return;
      }
    }
    const u = jt(), d = l && !s && this.text.onText(l.page, l.x, l.y) ? this.text.caretAt(l.page, l.x, l.y) : null;
    if (l && d) {
      const f = { kind: "maybe", id: a, down: t, page: l.page, from: d, quiet: u };
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(l), xS)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > Cr && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? Cr : $r)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "edge") {
      if (this.stage.pointEdge([t.clientX, t.clientY], hi(t), MS) || !this.stage.hitPage(t.clientX, t.clientY)) return;
      this.doing = null, this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    if (n.kind === "stick" || n.kind === "idle" || n.kind === "cover") return;
    if (n.kind === "note") {
      const s = t.pointerType === "mouse" ? Cr : $r;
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
        s.points = tc(s.points, mi(r.x), mi(r.y)), this.changed();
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
    if (this.doing = null, n.kind === "edge") {
      const { edge: o } = this.stage;
      this.dragged = !0, this.stage.pointEdge(null), o && !r && this.stage.goToPage(o.page);
      return;
    }
    if (n.kind === "cover") {
      const o = Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]);
      !r && o <= $r && this.stage.onCover(t.clientX, t.clientY) && this.stage.unshut(), this.dragged = !0;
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
      n.mark && !r && o ? this.mark(o) : (n.mark || r) && jt();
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
    if (n.pointEdge([t.clientX, t.clientY], Hc)) {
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
    !c || !this.text.onText(c.page, c.x, c.y) || (n.hover.target = 0, r.cursor = s != null && s.at(c.page, a, c.x, c.y) ? "pointer" : "text");
  }
  /** 手指按住不动：选上那个词。 */
  hold(t) {
    var r;
    if (((r = this.doing) == null ? void 0 : r.kind) !== "maybe") return;
    const n = this.text.wordAt(t.page, t.x, t.y);
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, Dr(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), s = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!s) return;
    const a = fi(s.start, n.from.start) ? s.start : n.from.start, i = fi(n.from.end, s.end) ? s.end : n.from.end;
    Dr(a, i);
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
      const p = c.node.parentElement.getBoundingClientRect(), v = f.slot.getBoundingClientRect(), g = document.createRange();
      g.setStart(c.node, c.offset), g.collapse(!0);
      const m = g.getBoundingClientRect().left || p.right, y = this.stage.pointOf(f.page, (m - v.left) / f.width, ((c === s ? p.top : p.bottom) - v.top) / f.height);
      if (y && Math.hypot(y[0] - t, y[1] - n) < RS) return { page: f.page, from: { start: u, end: u } };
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
    const s = this.text.slotOf(t.page), a = ec(n.strokes, t.page, o, t.x, t.y, s ? s.height / s.width : 1.414);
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
const mi = (e) => Math.min(1, Math.max(0, e));
function Dr(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function jt() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const AS = 206, Gt = 10, Uc = 60;
function NS({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: s } = t, { open: a, draft: i, error: l, setError: c } = s;
  D(() => {
    if (!l || a) return;
    const p = setTimeout(() => c(""), 5e3);
    return () => clearTimeout(p);
  }, [l, a, c]);
  const u = a ? s.notes.find((p) => p.id === a.id) ?? null : null, d = (a == null ? void 0 : a.id) === Xt ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!a || !d) return l ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: l }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return a.editing ? /* @__PURE__ */ h(LS, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, a.id) : u ? /* @__PURE__ */ h(_S, { ...f, sheet: gs(u), children: /* @__PURE__ */ h(Cl, { note: u, anchor: d, editing: !1, notes: s, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function jc(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const s = r ? Fc(t.point, n, o) : zc(t.point, o, e.onRightHand(t.page)), a = e.pointOf(t.page, s.x, s.y), i = e.pointOf(t.page, s.x + s.w, s.y);
  return a && i ? { x: a[0], y: a[1], w: Math.hypot(i[0] - a[0], i[1] - a[1]) } : null;
}
const ar = (e, t, n) => Math.max(t, Math.min(e, n));
function _S({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const s = I(null);
  return Oe(() => {
    const a = () => {
      const c = s.current, u = jc(e.current, t, Ue.minLines, r), d = c == null ? void 0 : c.parentElement;
      if (!c || !d || (c.style.visibility = u ? "" : "hidden", !u)) return;
      const p = e.current.onRightHand(t.page) ? u.x - c.offsetWidth - 8 : u.x + u.w + 8;
      c.style.left = `${ar(p, Gt, d.clientWidth - c.offsetWidth - Gt)}px`, c.style.top = `${ar(u.y, Gt, d.clientHeight - c.offsetHeight - Uc)}px`;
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
function LS({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: s, shown: a }) {
  const { state: i } = o, l = I(null), c = I(null), [u, d] = _((r == null ? void 0 : r.body) ?? ""), f = I(!1), p = I(!1), v = I(r);
  v.current = r;
  const g = I({ text: u, state: i, shown: a });
  g.current = { text: u, state: i, shown: a };
  const m = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: w, state: k } = g.current, S = w.trim();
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
  }, y = I(m);
  y.current = m;
  const b = I(!1);
  return D(() => {
    a ? b.current = !0 : b.current && y.current();
  }, [a]), D(() => (p.current = !1, () => {
    var w;
    p.current = !0, g.current.text.trim() !== (((w = v.current) == null ? void 0 : w.body) ?? "") && y.current();
  }), []), Oe(() => {
    const w = c.current;
    w && (w.style.height = "0", w.style.height = `${w.scrollHeight}px`);
  }, [u]), Oe(() => {
    const w = Oc(Dc((r == null ? void 0 : r.body) ?? ""), Bc).length;
    let k = !0;
    const S = () => {
      var A, O, F;
      const R = l.current, M = R == null ? void 0 : R.parentElement, C = jc(e.current, t, w, !0);
      if (!R || !M || (R.style.visibility = C ? "" : "hidden", !C)) return;
      const x = Math.max(C.w, AS);
      if (R.style.width = `${x}px`, R.style.fontSize = `${x / Ue.wide * Ue.font}px`, R.style.left = `${ar(C.x + (C.w - x) / 2, Gt, M.clientWidth - x - Gt)}px`, R.style.top = `${ar(C.y, Gt, M.clientHeight - R.offsetHeight - Uc)}px`, !k) return;
      k = !1, R.style.setProperty("--from", `${C.w / x}`), (A = c.current) == null || A.focus({ preventScroll: !0 });
      const E = ((O = c.current) == null ? void 0 : O.value.length) ?? 0;
      (F = c.current) == null || F.setSelectionRange(E, E);
    };
    S();
    const P = new ResizeObserver(S);
    l.current && P.observe(l.current);
    const T = n(S);
    return () => {
      P.disconnect(), T();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ $(
    "div",
    {
      ref: l,
      className: "reader-book-sticky",
      style: { fontFamily: $c },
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
          Ro,
          {
            ref: c,
            rows: Ue.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (w) => d(w.target.value),
            onBlur: (w) => {
              var k;
              (k = l.current) != null && k.contains(w.relatedTarget) || m();
            },
            onKeyDown: (w) => {
              w.key !== "Escape" && !(w.key === "Enter" && (w.metaKey || w.ctrlKey)) || (w.preventDefault(), w.stopPropagation(), m());
            }
          }
        ),
        r ? /* @__PURE__ */ h(X, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (w) => w.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ h(lr, { size: 13, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const Wc = "retainpdf.reader.notes-up.v1", CS = 260;
function $S() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Wc)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function DS(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Wc, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function OS(e) {
  var m, y;
  const t = I(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, s = I(null), [a] = _($S), i = I(/* @__PURE__ */ new Map()), l = L((b, w) => {
    if ((a.get(b) ?? 0) === w) return;
    cancelAnimationFrame(i.current.get(b) ?? 0);
    const k = a.get(b) ?? 0, S = performance.now(), P = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : CS, T = () => {
      const R = P ? Math.min(1, (performance.now() - S) / P) : 1, M = k + (w - k) * R * R * (3 - 2 * R);
      M > 0 ? a.set(b, M) : a.delete(b), R < 1 ? i.current.set(b, requestAnimationFrame(T)) : (i.current.delete(b), DS([...a.keys()])), t.current.refresh();
    };
    T();
  }, [a]);
  D(() => () => {
    for (const b of i.current.values()) cancelAnimationFrame(b);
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
    const b = (w) => {
      w.key === "Escape" && (w.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", b, !0), () => window.removeEventListener("keydown", b, !0);
  }, [r, o]);
  const f = !!((y = e.notes) != null && y.state.open && !e.notes.state.open.editing);
  D(() => {
    var w;
    if (!f) return;
    if (r) {
      (w = t.current.notes) == null || w.state.close();
      return;
    }
    const b = (k) => {
      var S;
      k.key !== "Escape" || k.defaultPrevented || (k.preventDefault(), k.stopImmediatePropagation(), (S = t.current.notes) == null || S.state.close());
    };
    return window.addEventListener("keydown", b, !0), () => window.removeEventListener("keydown", b, !0);
  }, [f, r]);
  const p = L((b, w = () => !1) => {
    var R;
    const { notes: k, stage: S } = t.current, P = (R = S.current) == null ? void 0 : R.aspectOf(b);
    if (!k || !P) return [];
    const { open: T } = k.state;
    return yS({
      notes: k.state.notes,
      page: b,
      aspect: P,
      right: S.current.onRightHand(b),
      measure: Bc,
      hidden: T != null && T.editing ? T.id : null,
      moved: s.current,
      up: (M) => a.get(M) ?? 0,
      pointed: k.pointed && w(k.pointed.serial) ? k.pointed : null
    });
  }, [a]), v = K(() => ({
    at: (b) => bS(p(b.page), b.x, b.y),
    leave: () => {
      var w, k, S;
      const b = (w = t.current.notes) == null ? void 0 : w.state;
      return b != null && b.open ? (b.open.editing ? (S = (k = document.activeElement) == null ? void 0 : k.blur) == null || S.call(k) : b.close(), !0) : !1;
    },
    open: (b) => {
      var S;
      const w = (S = t.current.notes) == null ? void 0 : S.state, k = w == null ? void 0 : w.notes.find((P) => P.id === b);
      k && w.setOpen({ id: b, editing: gs(k) && !pS(k.body) });
    },
    flip: (b) => l(b, a.get(b) ? 0 : 1),
    stick: (b) => {
      const { notes: w, pane: k, setSheet: S } = t.current;
      S(!1), w == null || w.state.startDraft(vS(b, k, w.versionId));
    },
    drag: (b) => {
      s.current = b, t.current.refresh();
    },
    drop: () => {
      var M, C;
      const b = s.current, { notes: w, history: k } = t.current, S = b && ((M = w == null ? void 0 : w.state.notes.find((x) => x.id === b.id)) == null ? void 0 : M.anchor), P = b && ((C = p(b.page).find((x) => x.id === b.id)) == null ? void 0 : C.box);
      if (s.current = null, !b || !S || !P) {
        t.current.refresh();
        return;
      }
      const T = { ...S, page: b.page, itemId: null, point: { x: P.x + P.w / 2, y: P.y } }, R = (x) => {
        var E;
        return (E = t.current.notes) == null ? void 0 : E.state.move(b.id, x);
      };
      R(T), k.push({ undo: () => R(S), redo: () => R(T) });
    }
  }), [p, l, a]), g = L(() => t.current.notes ? { ...v, sheet: t.current.sheet } : null, [v]);
  return { on: p, forHand: g };
}
const pi = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), gi = 1600;
function Or(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function FS(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, s) => s + 1), r = await Promise.all(n.map(async (o) => {
    const { width: s, height: a } = (await e.getPage(o)).getViewport({ scale: 1 });
    return s / a;
  }));
  return r.sort((o, s) => o - s)[Math.floor(r.length / 2)];
}
function zS({ book: e }) {
  var ce, H;
  const t = ((ce = dr()) == null ? void 0 : ce.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: s, lit: a, sheet: i, setSheet: l, toggleLamp: c, lamp: u, onDesk: d, onLight: f, onPage: p, onZoom: v, page: g, pageTo: m, paper: y, title: b, shut: w, onShut: k } = e, { bookmarks: S } = ms(e.scope), P = I(null), T = I(null), R = I(null), M = I(null), C = Cc(), x = I({ tools: C, history: s, pane: r });
  x.current = { tools: C, history: s, pane: r };
  const E = I(/* @__PURE__ */ new Set()), A = L((B) => (E.current.add(B), () => {
    E.current.delete(B);
  }), []), O = I({ serial: 0, over: 0 }), F = I(null), U = I(null), ne = I(e.page);
  ne.current = e.page;
  const Z = I(y);
  Z.current = y;
  const ee = I(b);
  ee.current = b;
  const [re, pe] = _("loading"), Y = L((B) => (B !== O.current.serial && (O.current = { serial: B, over: performance.now() + gi }, setTimeout(() => ve.current(), gi + 20)), performance.now() < O.current.over), []), ve = I(() => {
  }), { on: se, forHand: te } = OS({ notes: C.notes, ink: C.ink, pane: r, history: s, sheet: i, setSheet: l, stage: U, refresh: () => ve.current() }), J = L(() => {
    var j;
    const B = U.current, N = F.current;
    if (!B || !N) return;
    const q = M.current, ie = T.current, ue = ((j = globalThis.getSelection) == null ? void 0 : j.call(globalThis)) ?? null, be = !!(ie && (ue != null && ue.rangeCount) && !ue.isCollapsed && ie.contains(ue.getRangeAt(0).startContainer)) ? Wl(ue) : [], fe = q != null && q.marking ? "mark" : "pick";
    B.setMarks((Q) => {
      var xe, Be;
      const he = se(Q, Y), Te = x.current.tools.paint(Q, x.current.pane).map((Pe) => Pe.kind === "highlight" && Pe.pointed && !Y(Pe.pointed) ? { ...Pe, pointed: void 0 } : Pe);
      ((xe = q == null ? void 0 : q.live) == null ? void 0 : xe.page) === Q && Te.push({ kind: "stroke", id: `live-${q.live.stroke.points.length}`, ...q.live.stroke });
      const le = (Be = be.find((Pe) => Pe.page === Q)) == null ? void 0 : Be.rects;
      if (!Te.length && !le && !he.length) return null;
      const we = !!(q != null && q.touch && !q.marking && be.length === 1), Ae = JSON.stringify([
        Te.map((Pe) => Pe.kind === "highlight" ? [Pe.id, Pe.pointed ?? 0, Pe.rects.length] : [Pe.id, Pe.color, Pe.points.length]),
        (le == null ? void 0 : le.map((Pe) => [Pe.x, Pe.y, Pe.w, Pe.h].map((Ve) => +Ve.toFixed(5)))) ?? null,
        fe,
        we,
        he
      ]);
      return { paints: Te, notes: he, selection: le ? { rects: le, tone: fe, ends: we } : null, key: Ae };
    }, (Q) => Xl(`var(--${Q})`, N));
  }, [se, Y]);
  ve.current = J, D(() => {
    const B = F.current;
    if (!B || !n || t < 1) return;
    let N = null, q = !1;
    pe("loading");
    const ie = pi(B.clientWidth), ue = new ResizeObserver(() => {
      Object.assign(ie, pi(B.clientWidth)), N == null || N.resize();
    }), oe = cS(P.current.parentElement, B, () => N && {
      book: N.outline(),
      things: N.desk.spots().map(({ x: le, y: we, w: Ae, h: xe }) => ({ left: le - Ae / 2, right: le + Ae / 2, top: we - xe / 2, bottom: we + xe / 2 }))
    }), be = () => N == null ? void 0 : N.setBackground(getComputedStyle(B).backgroundColor), fe = new MutationObserver(be);
    (async () => {
      const [{ BookStage: le }, we] = await Promise.all([import("./book-stage-6zyqbVyy.js"), FS(n, t)]);
      if (q) return;
      N = U.current = new le({
        canvas: B,
        pdf: n,
        numPages: t,
        aspect: we,
        room: ie,
        onPage: p,
        onZoom: v,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var xe;
          return (xe = P.current) == null ? void 0 : xe.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const xe of E.current) xe();
          d(!!(N != null && N.desk.on)), N && f({ lit: N.desk.lit, lamp: N.desk.lamp, window: N.desk.window }), oe.check();
        },
        page: ne.current,
        onShut: k,
        paper: Z.current,
        title: ee.current,
        bookId: e.scope,
        background: getComputedStyle(B).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const Ae = R.current = new kS(T.current, x.current.pane, n);
      M.current = new IS(N, Ae, () => ({
        notes: te(),
        ink: x.current.tools.ink,
        marker: x.current.tools.marker,
        history: x.current.history,
        pane: x.current.pane
      }), J), o.current = {
        goToPage: (xe) => N == null ? void 0 : N.goToPage(xe),
        turn: (xe) => N == null ? void 0 : N.turn(xe),
        zoomBy: (xe) => N == null ? void 0 : N.zoomBy(xe),
        zoomReset: () => N == null ? void 0 : N.zoomReset(),
        toggleLamp: () => N == null ? void 0 : N.desk.toggleLamp(),
        setLight: (xe) => N == null ? void 0 : N.desk.setLight(xe),
        toggleShut: () => (N == null ? void 0 : N.phase) === "shut" || (N == null ? void 0 : N.phase) === "closing" ? N.unshut() : N == null ? void 0 : N.shut()
      }, N.reportAgain(), J(), ue.observe(B), fe.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), pe("ready");
    })().catch((le) => {
      q || (console.warn("[reader] 书本没打开：", le), pe("failed"));
    });
    const j = (le) => {
      le.preventDefault();
      const { deltaX: we, deltaY: Ae, deltaMode: xe, ctrlKey: Be, metaKey: Pe } = le;
      N == null || N.wheel({ ...Or(le, B), deltaX: we, deltaY: Ae, deltaMode: xe, ctrlKey: Be, metaKey: Pe });
    }, Q = (le) => {
      var Ae;
      if (le.defaultPrevented || le.metaKey || le.ctrlKey || le.altKey || le.shiftKey || le.key !== "ArrowLeft" && le.key !== "ArrowRight") return;
      const we = le.target;
      (Ae = we == null ? void 0 : we.closest) != null && Ae.call(we, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || ll(we) || (le.preventDefault(), N == null || N.turn(le.key === "ArrowRight" ? 1 : -1));
    }, he = P.current;
    he == null || he.addEventListener("wheel", j, { passive: !1 });
    const Te = he ? xl(he, () => {
      if (!(N != null && N.zoomed) || N.pointers.size) return null;
      const le = N.takeHold();
      return { move: (we, Ae) => N == null ? void 0 : N.carry(le, we, Ae), cursor: N.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", Q), () => {
      var le, we;
      q = !0, ue.disconnect(), fe.disconnect(), oe.stop(), he == null || he.removeEventListener("wheel", j), Te == null || Te(), window.removeEventListener("keydown", Q), o.current = null, k(!1), (le = M.current) == null || le.drop(), M.current = null, (we = R.current) == null || we.clear(), R.current = null, U.current = null, N == null || N.dispose();
    };
  }, [n, t, o, d, f, p, k, v, J, te, e.scope]), D(() => {
    var B;
    re === "ready" && ((B = U.current) == null || B.setPaper(y));
  }, [re, y]), D(() => {
    var B;
    re === "ready" && ((B = U.current) == null || B.setTitle(b));
  }, [re, b]);
  const Ee = (H = C.ink) == null ? void 0 : H.setTool;
  D(() => {
    var B, N, q;
    w && ((B = M.current) == null || B.drop(), Ee == null || Ee(null), l(!1), R.current && ((q = (N = globalThis.getSelection) == null ? void 0 : N.call(globalThis)) == null || q.removeAllRanges()));
  }, [w, Ee, l]), D(() => {
    var B;
    re === "ready" && ((B = R.current) == null || B.show(g === m ? [g] : [g, m]).catch(() => {
    }));
  }, [re, g, m, n]), D(J, [J, C, re]), D(() => {
    let B = 0;
    const N = () => {
      cancelAnimationFrame(B), B = requestAnimationFrame(J);
    };
    return document.addEventListener("selectionchange", N), () => {
      cancelAnimationFrame(B), document.removeEventListener("selectionchange", N);
    };
  }, [J]), D(() => {
    const B = P.current;
    if (B)
      return _b(B, {
        flatten: (N, q) => {
          var j, Q;
          const ie = F.current, ue = ie == null ? void 0 : ie.getBoundingClientRect(), oe = ue && ((j = U.current) == null ? void 0 : j.spotAt(N - ue.left, q - ue.top)), be = oe && ((Q = R.current) == null ? void 0 : Q.slotOf(oe.page));
          if (!be) return null;
          const fe = be.slot.getBoundingClientRect();
          return { target: be.slot, clientX: fe.left + oe.x * fe.width, clientY: fe.top + oe.y * fe.height };
        },
        project: (N) => {
          var j, Q, he;
          const q = [...((j = T.current) == null ? void 0 : j.children) ?? []].find((Te) => {
            const le = Te.getBoundingClientRect();
            return N.left < le.right && N.right > le.left;
          }), ie = q && Jo(q), ue = (Q = F.current) == null ? void 0 : Q.getBoundingClientRect();
          if (!ie || !ue) return null;
          const oe = [];
          for (const Te of [N.left, N.right])
            for (const le of [N.top, N.bottom]) {
              const we = (he = U.current) == null ? void 0 : he.pointOf(ie.page, (Te - ie.left) / ie.width, (le - ie.top) / ie.height);
              if (!we) return null;
              oe.push(we);
            }
          const be = oe.map((Te) => Te[0] + ue.left), fe = oe.map((Te) => Te[1] + ue.top);
          return { left: Math.min(...be), right: Math.max(...be), top: Math.min(...fe), bottom: Math.max(...fe) };
        }
      });
  }, []), D(() => {
    const B = F.current, N = (q) => {
      var ie;
      (ie = M.current) != null && ie.dragged && q.stopPropagation();
    };
    return B == null || B.addEventListener("click", N), () => B == null ? void 0 : B.removeEventListener("click", N);
  }, [n]);
  const me = (B) => (N) => {
    var he;
    const q = M.current;
    if (!q || N.button > 0) return;
    if (B === "down" && N.currentTarget.setPointerCapture(N.pointerId), N.pointerType === "touch") {
      const { clientX: Te, clientY: le } = Or(N, N.currentTarget);
      (he = U.current) == null || he.desk.point(B === "up" ? null : [Te, le]);
    }
    const { pointerId: ie, pointerType: ue, buttons: oe, width: be, height: fe, timeStamp: j, type: Q } = N;
    q[B]({ pointerId: ie, pointerType: ue, buttons: oe, width: be, height: fe, timeStamp: j, type: Q, ...Or(N, N.currentTarget) });
  };
  return /* @__PURE__ */ $("div", { ref: P, className: "reader-book", "data-reader-book": re, onPointerMoveCapture: (B) => {
    var q, ie;
    const N = B.pointerType === "touch" ? null : (q = F.current) == null ? void 0 : q.getBoundingClientRect();
    N && ((ie = U.current) == null || ie.desk.point([B.clientX - N.left, B.clientY - N.top]));
  }, onPointerLeave: () => {
    var B, N;
    !((B = C.ink) != null && B.tool) && !i && ((N = U.current) == null || N.desk.point(null));
  }, children: [
    /* @__PURE__ */ h(
      "canvas",
      {
        ref: F,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": w ? `书本，合着，读到第 ${e.page} 页` : `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: me("down"),
        onMouseDown: (B) => {
          var N;
          (N = M.current) != null && N.dragged && B.preventDefault();
        },
        onPointerMove: me("move"),
        onPointerUp: me("up"),
        onPointerCancel: me("up"),
        onPointerLeave: () => {
          var B;
          return (B = M.current) == null ? void 0 : B.leave();
        }
      },
      Gn(n)
    ),
    re === "ready" ? /* @__PURE__ */ h(hS, { stage: U, bookmarks: S, onFrame: A }, `flags-${Gn(n)}`) : null,
    re === "ready" ? /* @__PURE__ */ h(dS, { stage: U, ink: C.ink, lit: a, lamp: u, onLamp: c, pad: !!C.notes, sheet: i, onSheet: l, onFrame: A }, `desk-${Gn(n)}`) : null,
    re === "ready" ? /* @__PURE__ */ h(fS, { stage: U, onFrame: A }, `edge-${Gn(n)}`) : null,
    re === "ready" && C.notes ? /* @__PURE__ */ h(NS, { stage: U, notes: C.notes, history: s, pages: [g, m], onFrame: A }) : null,
    /* @__PURE__ */ h("div", { ref: T, className: "reader-book-flat" }),
    re === "ready" ? null : /* @__PURE__ */ h("p", { className: "reader-book-note", role: "status", children: re === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const Fr = /* @__PURE__ */ new WeakMap();
let BS = 1;
function Gn(e) {
  return e ? (Fr.has(e) || Fr.set(e, BS++), Fr.get(e)) : 0;
}
function HS(e, t = "", n = "") {
  const [r, o] = _({ documentId: "", title: "" });
  D(() => {
    var i, l;
    if (!e || !t) return;
    let a = !1;
    return Promise.resolve((l = (i = Ze()).fetchDocument) == null ? void 0 : l.call(i, t)).then((c) => {
      a || o({ documentId: t, title: `${(c == null ? void 0 : c.title) || ""}`.trim() });
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]);
  const s = r.documentId === t ? r.title : "";
  return (Oi(s) ? n : s).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function US(e, t) {
  const n = I([]), r = I([]), o = I(Promise.resolve()), [, s] = _(0), a = L(() => s((p) => p + 1), []);
  D(() => {
    n.current = [], r.current = [], a();
  }, [t, a]);
  const i = L((p) => {
    n.current = [...n.current.slice(-49), p], r.current = [], a();
  }, [a]), l = L((p, v, g) => {
    const m = p.current.pop();
    m && (v.current.push(m), o.current = o.current.then(() => m[g]()).catch(() => {
    }), a());
  }, [a]), c = L(() => l(n, r, "undo"), [l]), u = L(() => l(r, n, "redo"), [l]);
  D(() => {
    if (!e) return;
    const p = (v) => {
      !(v.metaKey || v.ctrlKey) || v.altKey || v.key.toLowerCase() !== "z" || v.target instanceof Element && v.target.closest("input, textarea, select, [contenteditable='true']") || !(v.shiftKey ? r : n).current.length || (v.preventDefault(), v.stopImmediatePropagation(), v.shiftKey ? u() : c());
    };
    return window.addEventListener("keydown", p, !0), () => window.removeEventListener("keydown", p, !0);
  }, [e, c, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return K(() => ({ push: i, undo: c, redo: u, canUndo: d, canRedo: f }), [i, c, u, d, f]);
}
const jS = 350, WS = 300, KS = 1200;
function qS({ documentId: e, jobTitle: t, persistenceKey: n, available: r, pane: o, documents: s, loadTranslatedPdf: a, currentPage: i, goToPage: l, handle: c }) {
  const [u, d] = _(() => {
    var N;
    return ((N = je(n)) == null ? void 0 : N.book) === !0;
  });
  D(() => {
    var N;
    return d(((N = je(n)) == null ? void 0 : N.book) === !0);
  }, [n]);
  const f = u && r, p = HS(f, e, t), [v, g] = _(() => {
    var N;
    return ((N = je(n)) == null ? void 0 : N.bookPaper) ?? $s;
  });
  D(() => {
    var N;
    return g(((N = je(n)) == null ? void 0 : N.bookPaper) ?? $s);
  }, [n]);
  const m = L((N) => {
    At(n, { bookPaper: N }), g(N);
  }, [n]), [y, b] = _(i), w = I(y);
  w.current = y;
  const [k, S] = _(i), [P, T] = _(1), [R, M] = _(!1), [C, x] = _(!1), [E, A] = _("desk"), [O, F] = _("day"), [U, ne] = _(!1);
  D(() => ne(!1), [f, o, n]);
  const [Z, ee] = _(!1), re = L(() => {
    var N;
    return (N = c.current) == null ? void 0 : N.toggleShut();
  }, [c]), pe = L(() => {
    var N;
    return (N = c.current) == null ? void 0 : N.toggleLamp();
  }, [c]), Y = L((N) => {
    var q;
    return (q = c.current) == null ? void 0 : q.setLight(N);
  }, [c]), ve = L((N) => {
    x(N.lit), A(N.lamp), F(N.window);
  }, []), se = US(f, `${n}:${o}`), te = I({ page: i, goToPage: l, syncedAt: -1 / 0 });
  te.current.page = i, te.current.goToPage = l;
  const J = I(void 0), Ee = L((N) => {
    N ? (b(te.current.page), T(1)) : J.current && (clearTimeout(J.current), J.current = void 0, b((q) => (queueMicrotask(() => te.current.goToPage(q)), q))), At(n, { book: N }), d(N);
  }, [n]), me = L(() => Ee(!u), [Ee, u]), ge = L((N, q) => {
    b(N), S(q);
    const ie = hn(N, "cover") === hn(w.current, "cover");
    w.current = N, !ie && (clearTimeout(J.current), J.current = setTimeout(() => {
      J.current = void 0, hn(N, "cover") !== hn(te.current.page, "cover") && (te.current.syncedAt = performance.now(), te.current.goToPage(N));
    }, jS));
  }, []);
  D(() => () => clearTimeout(J.current), []), D(() => {
    if (!f) return;
    c.current || b(i);
    const N = setTimeout(() => {
      var q;
      J.current || performance.now() - te.current.syncedAt < KS || (q = c.current) == null || q.goToPage(i);
    }, WS);
    return () => clearTimeout(N);
  }, [i, f, c]);
  const ce = s[o], [H, B] = _(null);
  return D(() => {
    if (B(null), !f || ce || o !== "translated") return;
    let N = !1;
    return a().then((q) => {
      N || B(q);
    }), () => {
      N = !0;
    };
  }, [f, ce, o, a]), K(
    () => ({ on: f, title: p, pane: o, pdf: ce ?? H, page: y, pageTo: Math.max(y, k), zoom: P, desk: R, lit: C, sheet: U, setSheet: ne, shut: Z, onShut: ee, toggleShut: re, scope: n, paper: v, setPaper: m, history: se, handle: c, setOn: Ee, toggle: me, toggleLamp: pe, onPage: ge, onZoom: T, onDesk: M, lamp: E, window: O, setLight: Y, onLight: ve }),
    [f, p, o, ce, H, y, k, P, R, C, U, Z, re, n, v, m, se, c, Ee, me, pe, ge, E, O, Y, ve]
  );
}
const VS = ["ink"], XS = { crop: "截图：书本里还不能用" };
function YS() {
  const e = Nh(), { boot: t, panes: n, session: r } = e, o = Kk({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: s } = o, a = Yk(o), i = I(null), l = L((ke, ze, wt = "跳转") => {
    var bs;
    s(wt), (bs = i.current) == null || bs.goToPage(ke), e.goToPage(ke, ze);
  }, [s, e.goToPage]), c = L((ke, ze, wt = "跳转") => {
    s(wt), e.jumpToAnchor({ block_id: ke }, ze);
  }, [s, e.jumpToAnchor]), u = L((ke) => l(ke, void 0, "目录"), [l]), d = L((ke) => c(ke, void 0, "目录"), [c]), f = L((ke) => l(ke, void 0, "页码"), [l]), p = L0(e.viewStateKey), v = p.panel, g = p.setPanel, m = v !== null, y = kk(), { reserveRight: b } = y, w = m || b > 0, k = v ? Tv(v) : 0, S = m ? k : b, P = Fk(e, s), { finder: T, findTerm: R } = P, M = !!T && P.pinned, [C, x] = _(!1), E = C && P.pinned, A = L(() => {
    g(null);
  }, []);
  Sk(b, v, A);
  const { liveTranslationVisible: O, setLiveTranslationVisible: F, paneComposition: U, liveToggles: ne, sourceViewOnly: Z, visiblePdfMode: ee } = wk(
    e,
    m,
    yk(e.shell.shellWidth, w || M || E)
  );
  Qk(e, Z);
  const re = v || (e.mode === "compare" ? "compare" : "reading"), { docDark: pe, toggleDocDark: Y } = ik(), { latestLivePage: ve, jumpToLatestLivePage: se, offerCompletion: te, setCompletionDismissedKey: J, sourcePaneAction: Ee } = vk(e, {
    liveTranslationVisible: O,
    setLiveTranslationVisible: F,
    liveToggles: ne,
    sourceViewOnly: Z,
    visiblePdfMode: ee
  }), me = L((ke) => {
    const ze = bk(ke, e.liveTranslationAvailable);
    ze !== null && F(ze), e.setModeKeepingPage(ke);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), ge = L((ke) => {
    g(ke);
  }, []), [ce] = _(O0), H = L((ke) => e.jumpToAnchor({ block_id: ke }), [e.jumpToAnchor]), B = L((ke) => c(ke, void 0, "待改"), [c]), N = ek(e.sourceOnly ? "" : r.jobId, e.currentPage, B), [q, ie] = _(null), ue = c, { bookmarks: oe, onPdfOutline: be, onPdfDocument: fe, zoomItem: j, setZoomItem: Q, zoomBlock: he, closeZoom: Te, zoomDocuments: le } = tS(e), { blockEdit: we, editBlock: Ae, revisedBlocks: xe } = Ik(e, ee, ce), [Be, Pe] = _(null), Ve = L(() => Pe(null), []), ot = Pb({ documentId: r.documentId, jobId: r.jobId }), [Qe, dt] = _(!1), Fe = Qe ? null : r.translatedLayout, We = e.sessionFiles.translatedUrl, Ke = I(null), Xe = L(() => {
    var ke;
    if (!We) return Promise.resolve(null);
    if (((ke = Ke.current) == null ? void 0 : ke.url) !== We) {
      const ze = Di(We).catch((wt) => (console.warn("[reader] 译文 PDF 没读到：", wt), Ke.current = null, null));
      Ke.current = { url: We, promise: ze };
    }
    return Ke.current.promise;
  }, [We]), ye = qS({
    documentId: r.documentId,
    jobTitle: r.title || "",
    persistenceKey: e.viewStateKey,
    available: ee !== "compare" && e.showHud,
    pane: ee === "translated" ? "translated" : "source",
    documents: le,
    loadTranslatedPdf: Xe,
    currentPage: e.currentPage,
    goToPage: e.goToPage,
    handle: i
  }), zt = L(() => {
    ye.on && ye.setOn(!1), (!ye.on || e.spread === "off") && e.toggleSpread();
  }, [ye, e.spread, e.toggleSpread]);
  Oh({
    toggleDocDark: ye.on ? void 0 : Y,
    mode: ee,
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
  const W = K(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: Qe,
      setUsePdf: dt,
      layout: Fe,
      loadPdf: Xe
    }),
    [r.translatedLayout, Qe, Fe, Xe]
  ), {
    readerApi: z,
    contributionStore: V,
    contributions: G,
    pageLayers: de,
    compareVersion: Se,
    textMarks: ae,
    menuSections: Me,
    pointerTakenId: De
  } = Tk(e, y, {
    translationVersions: ot,
    bookmarks: oe,
    regionHover: ce,
    assistantPanel: v,
    closeAssistant: A,
    openAssistant: ge,
    visiblePdfMode: ee,
    changeWorkspace: me,
    jumpToBlockIn: ue,
    zoomDocuments: le,
    editBlock: we.available && !we.blockedReason ? Ae : null,
    translatedPane: W,
    panelHost: q,
    goToPage: l
  }), ys = !!De, [Kc, qc] = _([]), Vc = K(() => ({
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
    regionHover: ce,
    jumpToBlock: H,
    revisedBlocks: xe,
    onPdfOutline: be,
    onPdfDocument: fe,
    zoomBlock: he,
    textMarks: ae,
    pageLayers: de,
    editBlock: we.available ? Ae : void 0,
    blockEdit: we,
    editShowsSource: ee !== "compare",
    findTerm: T === "search" ? R : "",
    compareVersion: Se,
    translatedLayout: Fe,
    pointerTaken: ys,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: Z,
    download: e.download,
    goToPage: f,
    assistant: { select: ge, close: A },
    docDark: pe,
    toggleDocDark: Y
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
    ce,
    H,
    xe,
    be,
    fe,
    he,
    ae,
    de,
    we,
    Ae,
    ee,
    T,
    R,
    Se,
    Fe,
    ys,
    e.sourceOnly,
    Z,
    e.download,
    f,
    ge,
    A,
    pe,
    Y
  ]), Xc = K(() => ({
    currentPage: ye.on ? ye.page : e.currentPage,
    numPages: n.hudNumPages
  }), [ye.on, ye.page, e.currentPage, n.hudNumPages]), Yc = [
    Ui,
    `is-workspace-${re}`,
    m ? "is-assistant-open" : "",
    T ? "is-finder-open" : "",
    M ? "is-sidebar-pinned" : "",
    E ? "is-toc-docked" : "",
    U.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ h(xg, { api: z, store: V, children: /* @__PURE__ */ h(Pp, { value: Vc, hud: Xc, children: /* @__PURE__ */ $(
    "div",
    {
      className: Yc,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": re,
      "data-pointer-taken": De || void 0,
      onContextMenu: (ke) => {
        const ze = nk(ke);
        if (!ze) return;
        const wt = [
          ...Ob(),
          ...ia(G, { ...Yo(ke), page: ze.page })
        ];
        !wt.length && !Me.length || (ke.preventDefault(), qc(wt), Pe(ze));
      },
      children: [
        /* @__PURE__ */ $("div", { className: "reader-workspace", children: [
          E ? /* @__PURE__ */ h(ri, { bookmarks: oe, onJumpPage: u, onJumpBlock: d, pinned: !0, docked: !0, onPinChange: x }) : null,
          /* @__PURE__ */ h(hk, { state: P, bookmarkScope: e.viewStateKey, issues: N, journal: o, outline: oe }),
          /* @__PURE__ */ $("div", { className: "reader-stage", children: [
            /* @__PURE__ */ h(
              gg,
              {
                mode: ee,
                documentReady: !!r.jobId,
                sourceViewOnly: Z,
                onModeChange: me,
                compareExtra: /* @__PURE__ */ h(yo, { place: "compare" }),
                liveTranslation: ne.topBarPill ? {
                  visible: O,
                  state: e.liveTranslation,
                  onToggle: () => F((ke) => !ke),
                  latestPage: O ? ve : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: se
                } : null,
                completion: te ? {
                  onOpenCompare: () => {
                    J(e.viewStateKey), me("compare");
                  }
                } : null,
                start: /* @__PURE__ */ h(Wh, { onBeforeClose: r.prepareClose })
              }
            ),
            E ? null : /* @__PURE__ */ h(ri, { bookmarks: oe, onJumpPage: u, onJumpBlock: d, pinned: C, onPinChange: x }),
            /* @__PURE__ */ h(X0, { active: v }),
            /* @__PURE__ */ h(Ub, { menuItemsAt: (ke) => ia(G, ke) }),
            /* @__PURE__ */ h(
              ag,
              {
                paneComposition: U,
                markdownSplit: m,
                assistantSplit: w,
                fixedPanelWidth: k,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: Ee
              }
            ),
            ye.on ? /* @__PURE__ */ h(zS, { book: ye }) : null,
            /* @__PURE__ */ h(h0, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ h(
              _0,
              {
                mode: ee,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ h(B0, { open: T, onToggle: P.toggleSidebar, issueCount: N.issues.length }),
                leftSlot: /* @__PURE__ */ h(ok, { edit: we }),
                toolsSlot: /* @__PURE__ */ h(yo, { place: "bottom", without: ye.on ? VS : void 0, off: ye.on ? XS : void 0 }),
                spread: { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: ee !== "compare", onToggle: zt },
                book: {
                  on: ye.on,
                  available: ee !== "compare",
                  zoom: ye.zoom,
                  pageTo: ye.pageTo,
                  shut: ye.shut,
                  tray: /* @__PURE__ */ h(sS, { history: ye.history, desk: ye.desk, lit: ye.lit, onLamp: ye.toggleLamp, sheet: ye.sheet, onSheet: ye.setSheet, light: { lamp: ye.lamp, window: ye.window }, onLight: ye.setLight, paper: ye.paper, onPaper: ye.setPaper, shut: ye.shut, onShut: ye.toggleShut }),
                  onTurn: (ke) => {
                    var ze;
                    return (ze = i.current) == null ? void 0 : ze.turn(ke);
                  },
                  onToggle: ye.toggle,
                  onZoom: (ke) => {
                    var ze;
                    return (ze = i.current) == null ? void 0 : ze.zoomBy(ke);
                  },
                  onZoomReset: () => {
                    var ke;
                    return (ke = i.current) == null ? void 0 : ke.zoomReset();
                  }
                }
              }
            )
          ] }),
          /* @__PURE__ */ $(
            "aside",
            {
              className: "reader-dock",
              hidden: !w,
              "data-dock": S ? "extension" : m ? "panel" : void 0,
              style: S ? { "--reader-dock-width": `${S}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(xv, { active: v }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: ie })
              ]
            }
          )
        ] }),
        m && !k ? /* @__PURE__ */ h(d0, {}) : null,
        /* @__PURE__ */ h(
          mk,
          {
            session: r,
            zoomDocuments: le,
            translatedLayout: Fe,
            zoomItem: j,
            setZoomItem: Q,
            closeZoom: Te,
            visiblePdfMode: ee
          }
        ),
        /* @__PURE__ */ h(rk, { menu: Be, onClose: Ve, actions: Kc, sections: Me }),
        /* @__PURE__ */ h(ey, { extensions: pr }),
        /* @__PURE__ */ h(D0, {}),
        /* @__PURE__ */ h(Jk, { page: a.peekingFrom })
      ]
    }
  ) }) });
}
function TT() {
  return /* @__PURE__ */ h(YS, {});
}
export {
  ao as I,
  ay as N,
  yT as P,
  TT as R,
  YS as a,
  bT as b,
  wT as c,
  Vy as d,
  zl as e,
  Kg as f,
  Wg as g,
  Xo as h,
  pl as i,
  pT as j,
  gT as k,
  xs as l,
  ty as m,
  ry as n,
  mT as o,
  fT as p,
  nt as q,
  hT as r,
  vT as s,
  em as t,
  rt as u,
  ST as v,
  kT as w,
  Ue as x,
  $c as y
};
//# sourceMappingURL=ReaderApp-DoX3bvfS.js.map

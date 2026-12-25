var jl = Object.defineProperty;
var ys = (e) => {
  throw TypeError(e);
};
var Wl = (e, t, n) => t in e ? jl(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var st = (e, t, n) => Wl(e, typeof t != "symbol" ? t + "" : t, n), bs = (e, t, n) => t.has(e) || ys("Cannot " + n);
var on = (e, t, n) => (bs(e, t, "read from private field"), n ? n.call(e) : t.get(e)), ws = (e, t, n) => t.has(e) ? ys("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), vs = (e, t, n, r) => (bs(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as $, jsx as m, Fragment as xe } from "react/jsx-runtime";
import { useState as N, useEffect as D, useMemo as q, useCallback as _, useRef as A, useLayoutEffect as $e, memo as en, createContext as tn, useContext as xt, Fragment as ir, forwardRef as Kl, useImperativeHandle as yo, useSyncExternalStore as Dt, Component as ql, Suspense as bo, lazy as wo, useId as fi } from "react";
import { pdfjs as Tn, Page as Vl, Document as Xl } from "react-pdf";
import { requireAdapter as nn, getReaderAdapters as Ye } from "./adapters.js";
import { resolveReaderDownloadName as Yl, resolveReaderDownloadUrls as Jl, READER_PROGRESS_COPY as ft, trimString as Qn, READER_DOWNLOAD_ACTIONS as Gl, disabledReason as Zl } from "./runtime/state.js";
import { r as Ql, b as eu } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as Fr, isFinishedJobStatus as En } from "@retainpdf/domain/job";
import { n as hi, d as tu, f as gr, k as ks, b as nu, c as ru, j as qe, p as ut, g as ou, l as lt, i as mi } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as su } from "@retainpdf/api/documents";
import { isReaderTransportError as au, createReaderTransportError as iu } from "./contracts.js";
import { toast as zr, Toaster as cu } from "sonner";
import { ChevronLeft as vo, PenLine as Br, ZoomIn as lu, Check as ko, X as bt, Copy as So, ChevronUp as uu, ChevronDown as er, History as du, LoaderCircle as fu, Pin as pi, LogOut as hu, FileText as gi, Columns2 as To, Languages as yi, Radio as mu, ArrowDownToLine as pu, CheckCircle2 as gu, StickyNote as Eo, MessageSquareText as yu, Trash2 as cr, Pencil as bu, NotebookPen as xo, FileImage as wu, MessageCircle as bi, Scan as vu, GitCompareArrows as ku, Highlighter as Su, MessageSquarePlus as wi, CodeXml as Tu, Undo2 as vi, BookText as Eu, ChevronRight as Po, Minus as ki, Plus as Si, ArrowLeft as xu, Play as Pu, Activity as Mu, CircleHelp as Ru, Download as Iu, Bookmark as Au, BookOpen as Nu, Contrast as _u, Search as Ti, PinOff as Lu, Layers as Cu, Redo2 as $u, LampDesk as Du, Book as Ou } from "lucide-react";
import { Button as Z, Textarea as Mo, IconButton as It, Input as Ro, SegmentedControl as Fu } from "@retainpdf/ui";
import { e as Ei, m as zu, a as xi, c as Bu } from "./markdown-math-B8jhIfTG.js";
import { createPortal as Io } from "react-dom";
const Hu = (...e) => {
  var t, n;
  return ((n = (t = Ye()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, Uu = "", ju = Object.freeze({
  progress: "retainpdf-reader-progress"
}), Ao = (e) => {
  var t, n;
  return ((n = (t = Ye()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, aT = (...e) => {
  var n;
  return (((n = Ye()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, iT = () => {
  var e, t;
  return ((t = (e = Ye()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, ht = () => nn("defaultReaderDataPort"), Ss = () => nn("defaultReaderPageConfigPort"), Ts = {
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
}, Pi = {
  messageTargetOrigin: () => Ss().messageTargetOrigin(),
  readerJobId: () => Ss().readerJobId()
}, Mi = () => {
  var e;
  return ((e = Ye()) == null ? void 0 : e.liveTranslation) ?? null;
}, Zt = () => {
  var t;
  const e = Ye();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, et = () => {
  const e = Ye();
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
}, Wu = (...e) => {
  var t, n;
  return ((n = (t = Ye()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, Ku = () => {
  var e, t;
  return ((t = (e = Ye()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, qu = (...e) => {
  var t, n;
  return ((n = (t = Ye()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, Vu = (...e) => {
  var t, n;
  return ((n = (t = Ye()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Yl(...e);
}, Xu = (...e) => {
  var t, n;
  return ((n = (t = Ye()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Jl(...e);
}, Yu = (...e) => nn("downloadProtectedResource")(...e), Ju = (...e) => nn("failDownloadToast")(...e), cT = (e, t) => nn("resolveMarkdownAssetUrl")(e, t), Es = "/api/v1", Ri = 2 * 1024 * 1024, Gu = [500, 2e3];
function Ii(e, { onFailure: t, retryDelays: n = Gu } = {}) {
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
          if (await new Promise((g) => setTimeout(g, n[u])), s) return;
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
let xs = !1;
function Ai() {
  if (xs)
    return;
  const e = Zt().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Tn.GlobalWorkerOptions.workerSrc = e, xs = !0);
}
const Zu = 48 * 1024 * 1024;
function Qu(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const ed = 2, Xe = /* @__PURE__ */ new Map();
function Hr(e, t) {
  Xe.delete(e), Xe.set(e, t);
}
function Ps(e) {
  if (Xe.size < ed) return;
  const t = Xe.keys().next().value;
  t && Xe.delete(t);
}
async function td(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function No(e, t = Zt().fetchProtected, n = {}) {
  var u, d, f, g, w, y, p, b, v;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Xe.has(r)) {
    const h = Xe.get(r);
    return Hr(r, h), h;
  }
  const o = new AbortController(), s = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", s, { once: !0 });
  let a;
  try {
    a = await t(r, { signal: o.signal });
  } finally {
    (w = (g = n.signal) == null ? void 0 : g.removeEventListener) == null || w.call(g, "abort", s);
  }
  if (!a.ok) {
    const h = new Error(`读取 PDF 失败 (${a.status})`);
    h.status = a.status;
    const k = await td(a);
    throw k && (h.reason = k), h;
  }
  const i = nd(r, a, t);
  if (i) {
    o.abort();
    const h = { ranged: i };
    return Ps(), Xe.set(r, h), h;
  }
  (p = (y = n.signal) == null ? void 0 : y.addEventListener) == null || p.call(y, "abort", s, { once: !0 });
  let c;
  try {
    c = await a.arrayBuffer();
  } finally {
    (v = (b = n.signal) == null ? void 0 : b.removeEventListener) == null || v.call(b, "abort", s);
  }
  const l = { data: new Uint8Array(c) };
  return Xe.has(r) ? Hr(r, l) : (Ps(), Xe.set(r, l)), l;
}
function nd(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), s = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), a = `${r.get("content-encoding") || ""}`.trim();
  return !s || a || !Number.isFinite(o) || o < Zu ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const rd = { file: null, loading: !1, error: "" }, od = { file: null, loading: !0, error: "" };
function sd(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = N(null);
  if (D(() => {
    if (t || !n) return;
    const a = Xe.get(n);
    if (a) {
      Hr(n, a);
      return;
    }
    const i = new AbortController();
    return No(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return rd;
  if ((r == null ? void 0 : r.url) === n) return r;
  const s = Xe.get(n);
  return s ? { file: s, loading: !1, error: "" } : od;
}
async function Ni(e, t) {
  Ai();
  const n = await No(Ao(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = Zt(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: Ri,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await Tn.getDocument({ ...o, data: n.data }).promise;
  let s = () => {
  };
  const a = new Promise((c, l) => s = l);
  a.catch(() => {
  });
  const i = Tn.getDocument({ ...o, range: Ii(n.ranged, { onFailure: (c) => s(c) }) });
  try {
    return await Promise.race([i.promise, a]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function ad() {
  const e = () => {
    var r;
    return Ql(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = N(e);
  return D(() => {
    var i, c, l, u;
    const r = () => n(e()), o = (c = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : c.bind(globalThis.history), s = (u = (l = globalThis.history) == null ? void 0 : l.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let a = !1;
    if (o && s)
      try {
        const d = (f) => function(...g) {
          const w = f.apply(this, g);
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
function id() {
  const e = ad(), t = q(() => qu(Pi), [e]), n = q(() => Ku(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function cd(e) {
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
  }), f = c.documentId === t ? c.jobId : "", g = u.documentId === t ? u.jobId : "", w = n || f, [y, p] = N({
    jobId: "",
    documentId: ""
  }), b = y.jobId === w ? y.documentId : "", v = t || b, h = !!t && !w, [k, S] = N(null), P = (k == null ? void 0 : k.sessionIdentity) === r && k.documentId === v ? k : null, T = h || !!P, R = _((L) => {
    const x = `${L.documentId || ""}`.trim();
    if (!x || s.current && s.current !== x) return;
    if (!s.current && a.current)
      p({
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
        p((x) => x.jobId === L.jobId && x.documentId === L.documentId ? x : { jobId: L.jobId, documentId: L.documentId });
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
    rejectedDocumentJobId: g,
    sessionJobId: w,
    resolvedJobDocument: y,
    setResolvedJobDocument: p,
    jobDocumentId: b,
    documentId: v,
    sourceOnly: h,
    committedDocumentSource: k,
    setCommittedDocumentSource: S,
    activeCommittedDocumentSource: P,
    sourceViewOnly: T,
    refreshCommittedDocument: R,
    applyIdentityEvent: M
  };
}
function Ms(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function ld(e) {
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
function Rs(e, t) {
  return Ao(Fr(e, t));
}
function ud(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function dd(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const s = `${o || ""}`.trim();
    if (s && !ud(s, t))
      return s.replace(/\.pdf$/i, "");
  }
  return "";
}
function Ur({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: ju.progress,
        stage: n,
        percent: e,
        text: t
      },
      Pi.messageTargetOrigin()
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
  }), Ur({ percent: t, text: n, stage: r });
}
function fd(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: s,
    closingRef: a
  } = e, [i, c] = N(null), [l, u] = N(null), [d, f] = N(""), [g, w] = N(0), y = d === n ? i : null, p = d === n ? l : null, b = Ms(y), v = En(b), h = _(() => {
    w((M) => M + 1);
  }, []), k = _((M) => {
    c(M.jobPayload), u(M.manifestPayload), f(M.sessionIdentity);
  }, []), S = _((M) => {
    c(null), u(null), f(M);
  }, []), P = A(""), T = A(""), R = _(async () => {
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
      const I = Ms(E);
      c(E), f(r.current), !En(I) && T.current === M && (T.current = ""), I === "succeeded" && T.current !== M && (T.current = M, w((C) => C + 1));
    } catch {
    } finally {
      P.current === M && (P.current = "");
    }
  }, []);
  return D(() => {
    T.current = "";
  }, [n]), D(() => {
    if (!t || v || !y) return;
    const M = window.setInterval(() => {
      document.visibilityState !== "hidden" && R();
    }, 1e3);
    return () => window.clearInterval(M);
  }, [v, R, y, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: y,
    scopedManifestPayload: p,
    jobStatus: b,
    jobTerminal: v,
    jobRefreshRevision: g,
    refreshJobArtifacts: h,
    refreshJobStatus: R,
    publishPayload: k,
    clearPayload: S
  };
}
function jr(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function hd(e, t) {
  e(t), jr(t);
}
function md(e) {
  const [t, n] = N(e ? "source" : "compare"), r = _((s) => {
    e && s !== "source" || (n(s), jr(s));
  }, [e]), o = _((s) => {
    hd(n, s);
  }, []);
  return D(() => (e && document.documentElement.classList.add("reader-source-only"), jr(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Is(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function pd(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Is(n.active_job_id),
    activeVersionId: Is(n.active_version_id)
  };
}
function gd(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function yd(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: s
  } = e;
  return t && r && n === o && !s ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function bd(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const wd = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function vd(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = wd.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function kd(e) {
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
async function Wr(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: s, setBoot: a } = e;
  if (!t || s.isInactive())
    return null;
  tr(a, r, n, "download");
  const i = await No(t, Zt().fetchProtected, {
    signal: s.signal
  });
  return s.isInactive() ? null : (tr(a, o, n, "download"), i);
}
async function Sd(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  tr(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let s = null, a = null;
  t && o.push(
    Wr({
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
    Wr({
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
function Td(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function Ed({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = su,
  location: o = globalThis.location
}) {
  let s;
  try {
    const a = await r(e, t);
    s = `${(a == null ? void 0 : a.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return s === n || !o ? !1 : (o.replace(Td(o.href, t, s)), !0);
}
function xd(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const _e = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, _o = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [_e(t[0]), _e(t[1]), _e(t[2])];
};
function sn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (s) => Math.round(Math.min(255, Math.max(0, s * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function _i(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(_e(t.index));
  if (n < 0 || !(_e(t.width) > 0) || !(_e(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(_e) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: _o(c.fill) }] : [];
  }), o = As(t.blocks), s = yr(t.erase), a = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: yr([c.cover])[0] ?? null, rules: yr(c.rules), blocks: As(c.blocks) }] : [];
  });
  return { index: n, width: _e(t.width), height: _e(t.height), covers: r, blocks: o, erase: s, tables: a };
}
function yr(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(_e) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: _o(n.fill) }] : [];
  });
}
function As(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = _e(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((s) => {
      const a = s, i = (Array.isArray(a.items) ? a.items : []).flatMap((c) => {
        const l = c;
        return typeof l.tex == "string" ? [{
          x: _e(l.x),
          tex: l.tex,
          display: !!l.display,
          w: _e(l.w),
          h: _e(l.h),
          d: _e(l.d),
          ...typeof l.svg == "string" && l.svg ? { svg: l.svg } : {}
        }] : typeof l.t == "string" && l.t ? [{
          x: _e(l.x),
          t: l.t,
          ...l.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof l.font == "string" && l.font ? { font: l.font } : {}
        }] : [];
      });
      return { text: `${a.text || ""}`, x: _e(a.x), baseline: _e(a.baseline), width: _e(a.width), justified: !!a.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: _o(n.color), lines: o }];
  });
}
function Pd(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const s = _i(o);
    s && r.set(s.index + 1, s);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function Md(e, t = fetch) {
  var a;
  const n = new URL(e, (a = globalThis.location) == null ? void 0 : a.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: _e(i.weight) || 400, url: new URL(i.url, n).href }] : []), s = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return Pd(s, o);
}
const Rd = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), Id = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function Ad(e) {
  const t = `${e || ""}`.trim();
  return Rd.has(t) ? t : "not_kept";
}
const Ns = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, Nd = (e) => `RPR ${e}`;
async function Kr(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const s = Ns(await o.json()) ?? {}, a = s.generate && typeof s.generate == "object" ? s.generate : null, i = a && a.url ? { method: `${a.method || "POST"}`, url: `${a.url}`, body: a.body ?? null } : null;
  if (!s.available) return { available: !1, reason: Ad(s.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const b of Array.isArray(s.pages) ? s.pages : []) {
    const v = b, h = Math.floor(_e(v.index));
    h >= 0 && c.set(h + 1, `${v.url || `${r}/pages/${h}`}`);
  }
  const l = (Array.isArray(s.fonts) ? s.fonts : []).flatMap((b) => {
    const v = b;
    return v.family && v.url ? [{ key: `${v.key || ""}` || void 0, family: Nd(`${v.family}`), weight: _e(v.weight) || 400, url: `${v.url}` }] : [];
  }), u = new Set((Array.isArray(s.features) ? s.features : []).map((b) => `${b}`)), d = !u.has("erase") && s.background && typeof s.background == "object" ? s.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((b) => Math.floor(_e(b))) : [], g = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(b) {
      const v = f.indexOf(b - 1);
      return v >= 0 ? v + 1 : null;
    }
  } : null, w = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Map(), p = {
    schema: `${s.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: g,
    loadPage(b) {
      const v = c.get(b);
      if (!v) return Promise.resolve(null);
      let h = w.get(b);
      return h || (h = n(v).then(async (k) => k.ok ? _i(Ns(await k.json())) : null).catch(() => null), w.set(b, h)), h;
    },
    loadMath(b) {
      let v = y.get(b);
      return v || (v = n(`${r}/${b.replace(/^\/+/, "")}`).then(async (h) => h.ok ? h.text() : null).catch(() => null), y.set(b, v)), v;
    },
    async loadFont(b) {
      const v = await n(b.url);
      if (!v.ok) throw new Error(`字体 HTTP ${v.status}`);
      return v.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: p };
}
function _d(e, t = fetch) {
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
function Li(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const _s = /* @__PURE__ */ new Set();
async function Ld(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (_s.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), _s.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Ci(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (s) => ({ font: s, ok: await Ld(s, t) })));
  return !!n && r.every(({ font: s, ok: a }) => a || s.family !== n);
}
function Cd() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const $d = 5e3, Dd = 360;
function $i() {
  try {
    const e = Ts.fetchProtected;
    return {
      apiPrefix: Ts.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? Ao(t) : t, n))
    };
  } catch {
    return null;
  }
}
function Od(e, t) {
  const [n, r] = N({ status: "idle" }), [o, s] = N(0), a = A(Cd()).current, i = A($i()).current;
  D(() => {
    if (!a && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (a) {
        const w = await Md(a);
        d = w ? _d(w) : null;
      } else {
        const w = await Kr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!w.source) {
          if (u) {
            const y = Id.has(w.reason || "");
            r((p) => p.status === "generating" || y ? { status: "generating" } : { status: "unavailable", reason: w.reason || "not_kept", generate: w.generate });
          }
          return;
        }
        d = w.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, g = await Ci(f.fonts, (w) => f.loadFont(w));
      if (u) {
        if (!g) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: Li(f.fonts) });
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
      if (u += 1, u > Dd) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      Kr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), s((g) => g + 1));
      }).catch(() => {
      });
    }, $d);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const Fd = 3e3, zd = ["erase", "tables"];
function Bd(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function Hd(e) {
  return !!(e && e.fonts.length && zd.every((t) => e.features.has(t)));
}
async function Ud(e, { signal: t, waitMs: n = Fd } = {}) {
  const r = $i();
  if (!e || !r || Bd()) return null;
  const o = (async () => {
    const c = (await Kr(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !Hd(c) || t != null && t.aborted ? null : await Ci(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: Li(c.fonts) } : null;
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
function jd(e) {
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
    switchSessionMode: g,
    jobRefreshRevision: w,
    sessionEpochRef: y,
    closingRef: p,
    activeLoadAbortRef: b
  } = e, [v, h] = N(""), [k, S] = N(""), [P, T] = N(null), [R, M] = N(null), [L, x] = N(null), [E, I] = N(!1), [C, F] = N(""), [j, G] = N([]), [te, re] = N(!1), [me, fe] = N(() => ({
    source: null,
    translated: null
  })), [Q, ge] = N(
    Ln
  ), [K, ne] = N({
    loading: !0,
    percent: 4,
    text: ft.boot,
    stage: "progress",
    failed: !1
  });
  return D(() => {
    const le = new AbortController(), Me = y.current.value, pe = kd({
      sessionEpochRef: y,
      closingRef: p,
      abort: le,
      sessionEpoch: Me
    });
    b.current = le;
    const U = et();
    if (p.current)
      return le.abort(), () => {
        b.current === le && (b.current = null);
      };
    let O = !1;
    function z(ae, he) {
      pe.markFailed(), re(!0), ne({
        loading: !1,
        percent: 100,
        text: ae,
        stage: "failed",
        failed: !0
      }), Ur({ percent: 100, text: he, stage: "failed" });
    }
    function X() {
      I(!0), O || re(!0), ne({
        loading: !1,
        percent: 100,
        text: ft.ready,
        stage: "ready",
        failed: !1
      }), Ur({ percent: 100, text: ft.ready, stage: "ready" });
    }
    function J() {
      return l != null && l.documentId ? Rs(
        l.documentId,
        l.revision
      ) : Hu() ? Uu : U.resolveResourceUrl(Fr(r));
    }
    async function se() {
      var V;
      let ae = { activeJobId: "", activeVersionId: "" };
      try {
        const oe = await ((V = U.fetchDocument) == null ? void 0 : V.call(U, r));
        oe && (ae = pd(oe));
      } catch {
      }
      const he = gd({
        link: ae,
        rejectedDocumentJobId: s,
        hasCommittedSource: !!l
      });
      if (he.kind === "follow-active-job") {
        if (pe.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: he.jobId
        }), he.activeVersionId ? (l || u({
          type: "committed-source",
          documentId: r,
          revision: he.activeVersionId,
          sessionIdentity: c
        }), g("source")) : g("compare");
        return;
      }
      if (he.kind === "open-committed-source") {
        if (pe.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: he.revision,
          sessionIdentity: c
        }), g("source");
        return;
      }
      const ie = J();
      if (pe.isInactive()) return;
      h(ie), S(""), F(""), f(c);
      const H = await Wr({
        url: ie,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: pe,
        setBoot: ne
      });
      if (!pe.isInactive()) {
        if (!H) {
          z("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        T(H), X();
      }
    }
    async function ye() {
      var Ke;
      const ae = !l, he = !!(ae && U.loadSessionSnapshot && U.loadReaderOptionalArtifacts), ie = he ? U.loadReaderOptionalArtifacts(t) : null, H = await ((Ke = U.loadSessionSnapshot) == null ? void 0 : Ke.call(U, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: ae && !he
      })), V = H ? {
        jobPayload: H.sourcePayload,
        manifestPayload: H.manifestPayload,
        readerMetadata: H.readerMetadata,
        regionsPayload: H.regions,
        readerErrors: H.readerErrors
      } : await U.loadReaderPayload(t, {
        includeOptionalArtifacts: ae
      });
      if (pe.isInactive()) return;
      let oe = null;
      if (n && !r)
        if (H && H.linkedDocument !== void 0)
          oe = H.linkedDocument;
        else {
          try {
            oe = await U.fetchDocumentByJobId(Es, t);
          } catch {
          }
          if (pe.isInactive()) return;
        }
      const Ee = ld(V.jobPayload) || `${(oe == null ? void 0 : oe.document_id) || ""}`.trim();
      Ee && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Ee
      });
      const Se = yd({
        payloadDocumentId: Ee,
        linkedActiveJobId: `${(oe == null ? void 0 : oe.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(oe == null ? void 0 : oe.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (Se.kind === "restore-committed-source") {
        if (pe.isInactive()) return;
        u({
          type: "committed-source",
          documentId: Se.documentId,
          revision: Se.revision,
          sessionIdentity: c
        }), g("source");
        return;
      }
      const Ae = U.resolveReaderSourcePdf(V.manifestPayload), ve = U.resolveReaderTranslatedPdfUrl(V.jobPayload, V.manifestPayload), He = typeof Ae == "string" ? Ae : U.resolveReaderArtifactUrl(Ae), Ve = r || Ee, rt = l != null && l.documentId ? Rs(
        l.documentId,
        l.revision
      ) : He || (Ve ? U.resolveResourceUrl(Fr(Ve)) : ""), Je = l ? "" : ve || "";
      h(rt || ""), S(Je), F(dd(V.jobPayload, t)), d({
        jobPayload: V.jobPayload || null,
        manifestPayload: V.manifestPayload || null,
        sessionIdentity: c
      });
      let ot = null;
      const Ge = () => (ot = Je ? Ud(t, { signal: pe.signal }) : Promise.resolve(null), Sd({
        sourceFinal: rt || "",
        translatedFinal: ot.then((be) => be ? "" : Je),
        fence: pe,
        setBoot: ne
      })), dt = !!(rt || Je), De = ie && dt ? Ge() : null;
      De == null || De.catch(() => {
      });
      const Ue = (be) => {
        pe.isInactive() || (G(l ? [] : hi(be.regionsPayload)), fe(l ? { source: null, translated: null } : tu(be.readerMetadata)), ge(l ? Ln : be.readerErrors ?? Ln), re(!0));
      };
      if (ie ? (O = !0, ie.then(Ue)) : Ue(V), !dt) {
        z(ft.failed, ft.failed);
        return;
      }
      const je = await (De ?? Ge());
      if (je.status !== "inactive") {
        if (je.status === "incomplete") {
          z("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        T(je.sourceBytes), M(je.translatedBytes), x(await ot ?? null), X();
      }
    }
    async function de() {
      I(!1), T(null), M(null), x(null), G([]), re(!1), fe({ source: null, translated: null }), ge(Ln), tr(ne, 8, ft.metadata, "metadata");
      try {
        if (a) {
          await se();
          return;
        }
        if (!t) {
          z(ft.failed, ft.failed);
          return;
        }
        await ye();
      } catch (ae) {
        if (pe.isClosedOrStale() || (ae == null ? void 0 : ae.name) === "AbortError") return;
        pe.markFailed();
        const he = Number(ae == null ? void 0 : ae.status), ie = `${(ae == null ? void 0 : ae.reason) || ""}`, H = vd({ status: he, reason: ie, sessionJobId: t });
        if (H && (await Ed({
          apiPrefix: Es,
          documentId: H,
          expiredJobId: t
        }) || pe.isClosedOrStale()))
          return;
        if (bd({
          status: he,
          reason: ie,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), g("source");
          return;
        }
        const V = ae instanceof Error ? ae.message : ft.failed;
        z(V, V);
      }
    }
    return de(), () => {
      le.abort(), b.current === le && (b.current = null);
    };
  }, [t, r, o, s, a, i, l, w, n, c, u, d, f, g]), {
    sourceUrl: v,
    translatedUrl: k,
    sourceFile: P,
    translatedFile: R,
    translatedLayout: L,
    assetsReady: E,
    title: C,
    regions: j,
    regionsSettled: te,
    readerMetadata: me,
    readerErrors: Q,
    boot: K
  };
}
function Wd() {
  const e = A(!1), t = A(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: s } = id(), a = A({ identity: "", value: 0 });
  a.current.identity !== s && (a.current = {
    identity: s,
    value: a.current.value + 1
  }, e.current = !1);
  const i = A(s), c = A(""), l = A(""), u = A(() => {
  }), d = _(() => u.current(), []), f = cd({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: s,
    sessionIdentityRef: i,
    documentIdRef: c,
    sessionJobIdRef: l,
    switchToSourceMode: d
  }), {
    sessionJobId: g,
    documentId: w,
    sourceOnly: y,
    sourceViewOnly: p
  } = f, { mode: b, setMode: v, switchSessionMode: h } = md(p);
  u.current = () => {
    h("source");
  }, i.current = s, c.current = w, l.current = g;
  const k = fd({
    sessionJobId: g,
    sessionIdentity: s,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: a,
    closingRef: e
  }), {
    scopedJobPayload: S,
    scopedManifestPayload: P,
    jobStatus: T,
    jobTerminal: R,
    jobRefreshRevision: M,
    refreshJobArtifacts: L,
    refreshJobStatus: x
  } = k, E = jd({
    sessionJobId: g,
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
  }), I = _(() => {
    var F;
    e.current = !0, (F = t.current) == null || F.abort();
  }, []), C = q(
    () => ({
      fetchProtected: et().fetchProtected,
      jobId: g,
      jobPayload: S,
      manifestPayload: P,
      sourceUrl: E.sourceUrl,
      translatedUrl: E.translatedUrl,
      sourceOnly: p
    }),
    [g, S, P, E.sourceUrl, E.translatedUrl, p]
  );
  return {
    jobId: g,
    jobStatus: T,
    workflow: `${(S == null ? void 0 : S.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: R,
    documentId: w,
    sessionIdentity: s,
    sourceOnly: y,
    mode: b,
    setMode: v,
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
    prepareClose: I
  };
}
const Kd = 160, qd = 8, Vd = 0;
function Xd() {
  const e = A(null), [t, n] = N(null), [r, o] = N(Vd), s = _((a) => {
    e.current = a, n(a);
  }, []);
  return D(() => {
    const a = t;
    if (!a || typeof ResizeObserver > "u")
      return;
    const i = (l) => {
      !Number.isFinite(l) || l < Kd || o((u) => Math.abs(u - l) < qd ? u : l);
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
function Yd(e) {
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
const br = { source: 0, translated: 0 };
function Jd(e, t) {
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
    pages: br
  })), [g, w] = N(() => ({ identity: l, tick: 0 })), y = d.identity === l ? d.pages : br, p = g.identity === l ? g.tick : 0, b = Yd({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!s,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: v } = b, h = _((x, E) => {
    u.current === l && f((I) => {
      const C = I.identity === l ? I.pages : br;
      return C[E] === x && I.identity === l ? I : {
        identity: l,
        pages: { ...C, [E]: x }
      };
    });
  }, [l]), k = A(null), S = _(() => {
    k.current && clearTimeout(k.current);
    const x = l;
    k.current = setTimeout(() => {
      k.current = null, u.current === x && w((E) => ({
        identity: x,
        tick: E.identity === x ? E.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  D(() => (k.current && (clearTimeout(k.current), k.current = null), f((x) => x.identity === l && x.pages.source === 0 && x.pages.translated === 0 ? x : { identity: l, pages: { source: 0, translated: 0 } }), w((x) => x.identity === l && x.tick === 0 ? x : { identity: l, tick: 0 }), () => {
    k.current && (clearTimeout(k.current), k.current = null);
  }), [l]);
  const P = q(
    () => Math.max(y.source, y.translated),
    [y]
  ), T = v === "translated" ? y.translated : y.source || y.translated, R = t == null ? void 0 : t.userZoom, M = t == null ? void 0 : t.shellWidth, L = `${l}-${p}-${R}-${n}-${y.source}-${y.translated}-${M}`;
  return {
    ...b,
    numPagesByPane: y,
    hudNumPages: P,
    primaryNumPages: T,
    metricsTick: p,
    onNumPages: h,
    onMetrics: S,
    rowSyncRevision: L
  };
}
const Ne = "data-reader-page", Ie = "data-reader-pane", lr = "data-natural-height", Di = "reader-react-root", Oi = "reader-react-grid", Fi = "reader-react-scroll-shell", rn = "reader-react-pdf-pane", zi = "reader-react-pdf-page", nr = "reader-react-pdf-page-placeholder", Lo = "reader-react-pdf-page-slot";
function rr(e, t) {
  const n = e != null ? `[${Ne}="${e}"]` : `[${Ne}]`;
  return t ? `${n}[${Ie}="${t}"]` : n;
}
function Co() {
  return `.${Lo}[${Ne}]`;
}
function or(e) {
  return Number(e.getAttribute(Ne));
}
const Bi = 0.25, sr = 1, Gd = 0.05, Nn = 0.5, Zd = 16, Qd = 8, Hi = Zd + Qd, ef = 720;
function qt() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Ui(e) {
  return Number.isFinite(e) && e < ef;
}
function Wt(e, t = Number.POSITIVE_INFINITY) {
  return Ui(t) && (e === "source" || e === "translated") ? sr : Nn;
}
function gt(e) {
  return Number.isFinite(e) ? Math.min(sr, Math.max(Bi, e)) : Nn;
}
function xn(e, t) {
  const n = gt(Number(e) + t * Gd);
  return Math.round(n * 100) / 100;
}
function tf(e) {
  return Math.round(gt(e) * 100);
}
function ji(e) {
  const n = (Number(e) || 0) - Hi;
  return Math.max(160, Math.floor(n));
}
function nf(e, t = Nn) {
  const n = gt(t);
  return ji((Number(e) || 0) * n);
}
function rf(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${Ie}]`)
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
const of = 8;
function sf(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < of ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Wi = 200, $o = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], Ls = "wove";
function af(e) {
  var t;
  return (t = $o.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const cf = 960;
function lf(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function uf(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < cf ? "off" : e;
}
function hn(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function df(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Cs(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), s = df(hn(e, n) + t, n);
  return Math.min(o, Math.max(1, s));
}
const ff = [
  "markdown",
  "annotations"
], hf = ff;
function Ki(e) {
  return hf.includes(e);
}
const mf = "retainpdf:reader:view:v1:", $s = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), pf = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function qi() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function qr(e) {
  return `${e || ""}`.trim();
}
function gf({
  documentId: e,
  jobId: t
}) {
  const n = qr(e);
  if (n) return `document:${n}`;
  const r = qr(t);
  return r ? `job:${r}` : "";
}
function Vi(e) {
  const t = qr(e);
  return t ? `${mf}${t}` : "";
}
function yf(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function bf(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!$s.has(t) || !$s.has(n) || t === n))
    return { left: t, right: n };
}
function wf(e) {
  return e === null ? null : Ki(e) ? e : void 0;
}
function vf(e) {
  return pf.has(e) ? e : void 0;
}
function Xi(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = yf(t.anchor), r = Number(t.zoom), o = vf(t.mode), s = lf(t.spread), a = af(t.bookPaper), i = bf(t.splitLayout), c = wf(t.assistantPanel);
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
function Be(e, t = qi()) {
  const n = Vi(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? Xi(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function At(e, t, n = qi()) {
  const r = Vi(e);
  if (!r || !n) return null;
  const o = Be(e, n), s = Xi({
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
function kf(e, t, n = "") {
  var f;
  const [r, o] = N(() => {
    var g;
    return ((g = Be(n)) == null ? void 0 : g.zoom) ?? Wt(e, qt());
  }), s = A(r), a = A(n);
  s.current = r;
  const i = A(1), c = A(((f = Be(n)) == null ? void 0 : f.zoom) !== void 0);
  D(() => {
    var y;
    if (a.current === n) return;
    a.current = n;
    const g = (y = Be(n)) == null ? void 0 : y.zoom;
    c.current = g !== void 0;
    const w = g ?? Wt(e, qt());
    i.current = 1, s.current = w, o(w);
  }, [e, n]), D(() => {
    if (c.current) return;
    const g = Wt(e, qt()), w = s.current;
    Math.abs(g - w) < 5e-4 || (i.current = 1, s.current = g, o(g));
  }, [e]);
  const l = _((g, w) => {
    const y = gt(g), p = s.current;
    Math.abs(y - p) < 5e-4 || (i.current = (w == null ? void 0 : w.keepScroll) === !1 ? 1 : y / (p || 1), s.current = y, c.current = !0, At(a.current, { zoom: y }), o(y));
  }, []), u = _((g) => {
    l(xn(s.current, g));
  }, [l]), d = _((g) => {
    l(Wt(g));
  }, [l]);
  return $e(() => {
    const g = i.current;
    Math.abs(g - 1) < 1e-3 || (i.current = 1, rf(t == null ? void 0 : t.current, g));
  }, [r, t]), { userZoom: r, onZoomChange: l, stepZoom: u, resetZoom: d };
}
function Sf(e, t) {
  const [n, r] = N(() => {
    var u;
    return ((u = Be(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = A(n === "off" ? "cover" : n), s = A(e), a = A(n);
  a.current = n;
  const i = A(t);
  i.current = t, D(() => {
    var d;
    if (s.current === e) return;
    s.current = e;
    const u = ((d = Be(e)) == null ? void 0 : d.spread) ?? "off";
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
const Tf = 160, Ef = 3e-3, Ds = 50, xf = 16, Pf = 800;
function Mf(e, t = 0) {
  const n = t === 1 ? xf : t === 2 ? Pf : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Ds, Math.min(Ds, r));
  return Math.exp(-o * Ef);
}
function Rf(e, t, n = 0) {
  return gt(e * Mf(t, n));
}
function If(e) {
  return Math.round(gt(e) * 100) / 100;
}
function Af(e, t, n) {
  const r = gt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return gt(t) / r;
  const s = (o + Hi) / r;
  return ji(s * gt(t)) / o;
}
function Nf(e) {
  return Array.from(e.querySelectorAll(Co()));
}
function _f(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function Lf(e, t, n) {
  let r = null;
  for (const a of Nf(e)) {
    const i = a.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = _f(i, t, n);
    if ((!r || c < r.distance) && (r = { el: a, rect: i, distance: c }), c === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: s } = r;
  return {
    page: o.getAttribute(Ne) || "",
    pane: o.getAttribute(Ie) || "",
    fracX: (t - s.left) / s.width,
    fracY: (n - s.top) / s.height,
    clientX: t,
    clientY: n,
    pageWidth: s.width
  };
}
function Cf(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function Yi(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${Co()}[${Ne}="${t.page}"][${Ie}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, s = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(s) >= 0.5 && (Cf(n, e).scrollLeft += s);
}
function $f(e, t, n, r) {
  const o = e.querySelector(`.${Oi}`);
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
const Df = 600, Of = 1e3;
function Ff(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const s = new r.ResizeObserver(() => {
    o || Yi(e, t);
  });
  s.observe(n);
  const a = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, a, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), Of);
  function l() {
    if (!o) {
      o = !0, s.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, a, { capture: !0 });
    }
  }
  return l;
}
function zf(e, t, n) {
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
      const d = If(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        an(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        a.current === f && (a.current = null, an(f.grid));
      }, Df), a.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var g, w;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = s.current;
      if (!d) {
        (g = i.current) == null || g.call(i), i.current = null;
        const y = a.current;
        y && (y.fallback && clearTimeout(y.fallback), a.current = null, an(y.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: Lf(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, s.current = d;
      }
      d.target = Rf(d.target, u.deltaY, u.deltaMode);
      const f = Af(d.start, d.target, ((w = d.anchor) == null ? void 0 : w.pageWidth) ?? 0);
      d.grid = $f(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, Tf);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = s.current;
      s.current = null, u != null && u.timer && clearTimeout(u.timer), an((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), $e(() => {
    var l;
    const c = a.current;
    c && (a.current = null, c.fallback && clearTimeout(c.fallback), an(c.grid), !(!e || !c.anchor) && (Yi(e, c.anchor), (l = i.current) == null || l.call(i), i.current = Ff(e, c.anchor)));
  }, [t, e]);
}
function Bf(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = A(t), s = A(n), a = A(r);
  return o.current = t, s.current = n, a.current = r, { setModeKeepingPage: _((c) => {
    c !== o.current && (a.current(), s.current(c));
  }, []) };
}
const Do = 56;
function Ji(e, t = Do) {
  return e.getBoundingClientRect().top + t;
}
function Gi(e, t) {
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
  const o = or(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const s = n.getBoundingClientRect(), a = s.height > 0 ? s.height : 1, i = Math.min(1, Math.max(0, (t - s.top) / a));
  return { el: n, page: o, fraction: i };
}
function Vt(e, t, n = Do) {
  if (!e)
    return null;
  const r = rr(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const a = Ji(e, n), i = Gi(o, a);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Nt(e, t, n = "auto", r, o = Do) {
  if (!e || !t)
    return !1;
  const s = Math.max(1, Math.floor(Number(t.page) || 1)), a = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(rr(s, r))), i || (i = e.querySelector(rr(s))), !i)
    return !1;
  const c = e.getBoundingClientRect(), l = i.getBoundingClientRect();
  if (c.height <= 0 || l.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = l.height > 0 ? l.height : i.offsetHeight, d = e.scrollTop + (l.top - c.top), f = Math.max(0, d + a * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function Hf(e, t, n = "smooth", r) {
  return Nt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function Vr(e, t, n) {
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
function Uf(e, t, n) {
  return Vr(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function Zi(e, t) {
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
function jf(e, t, n = !0, r = "", o) {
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
    const d = rr(void 0, o), f = () => {
      if (c) return;
      const y = Array.from(i.querySelectorAll(d));
      if (!y.length)
        return;
      const p = Ji(i), b = Gi(y, p);
      b && a(b.page);
    }, g = () => {
      c || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, w = () => {
      if (c) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        l = setTimeout(w, 120);
        return;
      }
      f(), i.addEventListener("scroll", g, { passive: !0 });
    };
    return w(), () => {
      c = !0, l && clearTimeout(l), u && cancelAnimationFrame(u), i.removeEventListener("scroll", g);
    };
  }, [e, t, n, r, o]), s;
}
const Wf = `canvas, .react-pdf__Page, .${zi}, .${nr}`, Os = /* @__PURE__ */ new WeakMap();
function Kf(e) {
  const t = Number(e.getAttribute(lr));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = Os.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(Wf), Os.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function qf(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function Vf(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(Co()).forEach((r) => {
    const o = or(r);
    if (!Number.isFinite(o) || o < 1) return;
    const s = Kf(r);
    if (s <= 0) return;
    const a = t.get(o) || { height: 0, count: 0 };
    a.height = Math.max(a.height, s), a.count += 1, t.set(o, a);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function Xf(e, t, n = "", r) {
  const [o, s] = N(() => /* @__PURE__ */ new Map()), a = A(o), i = A(r);
  return i.current = r, $e(() => {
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
      const k = Vf(h);
      qf(a.current, k) || (a.current = k, s(k)), u && !d && (d = !0, (S = i.current) == null || S.call(i));
    }, g = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    g();
    const w = window.setTimeout(g, 100), y = window.setTimeout(() => {
      u = !0, g();
    }, 300), p = window.setTimeout(g, 700), b = e.current;
    let v = null;
    return b && typeof ResizeObserver < "u" && (v = new ResizeObserver(() => g()), v.observe(b)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(w), window.clearTimeout(y), window.clearTimeout(p), v == null || v.disconnect();
    };
  }, [e, t, n]), o;
}
const Yf = [0, 48, 140, 320, 560], Jf = 700, Gf = [80, 200, 400], Zf = 500, Qf = 50, eh = /* @__PURE__ */ new Set([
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
]), th = 180, Fs = [0, 48, 140, 320, 700, 1200];
function nh(e, t) {
  var E;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: s = "",
    restoreReady: a = !0
  } = t, i = A(
    ((E = Be(s)) == null ? void 0 : E.anchor) || { page: 1, fraction: 0 }
  ), c = A(null), l = A(!1), u = A(r), d = A(null), f = A(null), g = A(null), w = A(null), y = A(s), p = A(""), b = A(n);
  b.current = n;
  const v = _(() => {
    var I;
    (I = d.current) == null || I.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), h = _(() => {
    !l.current && c.current == null || (v(), g.current != null && (clearTimeout(g.current), g.current = null), c.current = null, l.current = !1);
  }, [v]), k = _((I = !1) => {
    w.current != null && (clearTimeout(w.current), w.current = null);
    const C = () => {
      w.current = null, At(y.current, {
        anchor: Ze(i.current)
      });
    };
    I ? C() : w.current = setTimeout(C, th);
  }, []), S = _((I) => {
    i.current = Ze(I), c.current = null, g.current != null && clearTimeout(g.current), g.current = setTimeout(() => {
      g.current = null, l.current = !1;
    }, Qf);
  }, []);
  D(() => {
    if (!o)
      return;
    let I = !1, C = null, F = null, j = null;
    const G = () => {
      if (I) return;
      const te = e.current;
      if (!te) {
        j = setTimeout(G, 50);
        return;
      }
      C = te, F = () => {
        if (l.current)
          return;
        const re = Vt(C, b.current);
        re && (i.current = re, k());
      }, C.addEventListener("scroll", F, { passive: !0 }), l.current || F();
    };
    return G(), () => {
      I = !0, j != null && clearTimeout(j), C && F && C.removeEventListener("scroll", F);
    };
  }, [o, r, n, e, k]), D(() => {
    if (!o) return;
    const I = e.current;
    if (!I) return;
    const C = (F) => {
      F.metaKey || F.ctrlKey || F.altKey || eh.has(F.key) && h();
    };
    return I.addEventListener("wheel", h, { passive: !0 }), I.addEventListener("touchmove", h, { passive: !0 }), window.addEventListener("keydown", C), () => {
      I.removeEventListener("wheel", h), I.removeEventListener("touchmove", h), window.removeEventListener("keydown", C);
    };
  }, [o, e, h]), $e(() => {
    var C;
    if (y.current === s) return;
    k(!0), v(), g.current != null && (clearTimeout(g.current), g.current = null), y.current = s, p.current = "";
    const I = (C = Be(s)) == null ? void 0 : C.anchor;
    i.current = I ? Ze(I) : { page: 1, fraction: 0 }, c.current = null, l.current = !!s, u.current = r;
  }, [s, r, k, v]), D(() => {
    var C;
    if (!o || !a || !s || p.current === s) return;
    p.current = s;
    const I = Ze(
      ((C = Be(s)) == null ? void 0 : C.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = I, c.current = I, l.current = !0, v(), d.current = Vr(
      () => e.current,
      I,
      {
        behavior: "auto",
        pane: b.current,
        delaysMs: Fs,
        onDone: () => S(I)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(I);
    }, Math.max(...Fs) + 160), () => v();
  }, [o, a, s, e, S, v]), D(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, v();
      return;
    }
    const I = c.current ? Ze(c.current) : Ze(i.current);
    return l.current = !0, c.current = I, i.current = I, v(), d.current = Vr(
      () => e.current,
      I,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Yf,
        onDone: () => S(I)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(I);
    }, Jf), () => {
      v();
    };
  }, [r, o, n, e, S, v]), D(() => () => {
    v(), g.current != null && (clearTimeout(g.current), g.current = null), k(!0);
  }, [v, k]);
  const P = _(() => {
    const I = Vt(
      e.current,
      b.current
    );
    return Ze(I || i.current);
  }, [e]), T = _(() => {
    l.current = !0;
    const I = Vt(
      e.current,
      b.current
    ), C = Ze(I ?? i.current);
    return i.current = C, c.current = C, k(), C;
  }, [e, k]), R = _((I, C, F) => {
    const j = F || b.current, G = Zi(I, C || 1), te = { page: G, fraction: 0 };
    i.current = te, l.current = !0, c.current = te, k(), v(), Hf(e.current, G, "smooth", j), d.current = Uf(
      () => e.current,
      G,
      {
        behavior: "auto",
        pane: j,
        delaysMs: Gf,
        onDone: () => S(te)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(te);
    }, Zf);
  }, [e, S, v, k]), M = _(() => Ze(i.current), []), L = _(() => l.current, []), x = _(() => {
    if (!l.current || !c.current)
      return;
    const I = Ze(c.current);
    Nt(
      e.current,
      I,
      "auto",
      b.current
    );
  }, [e]);
  return {
    lockFromShell: P,
    beginModeSwitch: T,
    goToPage: R,
    getAnchor: M,
    isRestoring: L,
    repinIfRestoring: x
  };
}
function rh(e, t) {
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
function Qi(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), s = `j:${r}:d:${o}`;
  return t == null ? `${s}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${s}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const oh = [0, 80, 200, 400, 800], sh = 120, ah = 400;
function ih(e, t, n) {
  const { enabled: r, numPages: o, goToPage: s, resolveBlockPage: a, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = A(s);
  d.current = s;
  const f = A(a);
  f.current = a;
  const g = A(i);
  g.current = i;
  const w = A(n);
  w.current = n, D(() => {
    var k, S;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const y = Wu(), p = rh(y, f.current);
    if (p == null && (y != null && y.blockId) && !u) return;
    const b = Qi(y, p, { jobId: c, documentId: l });
    if (t.current === b)
      return;
    if (p == null) {
      t.current = b, (k = w.current) == null || k.call(w);
      return;
    }
    t.current = b, y && ((S = g.current) == null || S.call(g, y, p));
    const v = [];
    let h = 0;
    for (const P of oh)
      h = Math.max(h, P), v.push(
        setTimeout(() => {
          d.current(p);
        }, P)
      );
    return v.push(
      setTimeout(() => {
        var P;
        (P = w.current) == null || P.call(w);
      }, h + sh)
    ), () => {
      for (const P of v) clearTimeout(P);
    };
  }, [r, o, c, l, t, u]);
}
function ch(e) {
  var s;
  const t = globalThis.window;
  if (!t || typeof ((s = t.history) == null ? void 0 : s.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function lh(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: s,
    syncDebounceMs: a = ah,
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
    const g = setTimeout(() => {
      var b;
      const w = ((b = globalThis.location) == null ? void 0 : b.search) || "", y = eu(w, o, u.current);
      if (f.current = o, y === null) return;
      const p = `${new URLSearchParams(y).get("block_id") || ""}`.trim();
      t.current = Qi(
        { blockId: p },
        o,
        { jobId: i, documentId: c }
      ), (d.current || ch)(y);
    }, a);
    return () => clearTimeout(g);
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
function uh(e) {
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
  ih(s, t, o), lh(e, t, n);
}
const cn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function dh(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function zs(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function ec(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = zs(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = zs(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function fh(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = ec(r, t, n);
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
function hh(e) {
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
function mh(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function ph(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function gh(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function yh(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Bs = [250, 500, 1e3, 2e3, 4e3], wr = [80, 160, 320, 640, 1e3, 1500], Hs = [250, 500, 1e3, 2e3, 4e3, 5e3];
function Xr(e, t) {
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
function Oo(e) {
  return au(e) ? `${e.code || ""}`.trim() : "";
}
function Cn(e, t) {
  const n = Oo(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function bh(e, t, n, r, o) {
  let s = null;
  for (let a = 0; ; a += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (ec(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      s = iu(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      s = c;
      const l = Oo(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = wr[Math.min(a, wr.length - 1)];
    if (await Xr(i, r), a >= wr.length + 2) throw s;
  }
}
function wh({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, s] = N(cn), a = A(o), i = A("");
  a.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = En(l) ? l : "";
  return D(() => {
    if (!n || !c) {
      i.current = "", a.current = cn, s(cn);
      return;
    }
    const d = r === void 0 ? Mi() : r, f = i.current === c;
    if (i.current = c, !d) {
      const h = {
        ...f ? a.current : cn,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      a.current = h, s(h);
      return;
    }
    const g = new AbortController();
    let w = !1;
    const y = {
      ...f ? a.current : cn,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    a.current = y, s(y);
    const p = (h) => {
      g.signal.aborted || s((k) => {
        const S = h(k);
        return a.current = S, S;
      });
    }, b = async () => {
      let h = 0;
      for (; !g.signal.aborted; )
        try {
          const k = await d.fetchLayout(c, { signal: g.signal });
          w = !0, p((S) => ({
            ...S,
            layoutByPage: dh(k),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (k) {
          if ((k == null ? void 0 : k.name) === "AbortError") return;
          const S = Oo(k);
          if (!(S === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !S)) {
            p((T) => ({
              ...T,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: Cn(k, "实时译文暂不可用")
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
            error: Cn(k, "正在等待 OCR 版面数据")
          })), await Xr(Bs[Math.min(h, Bs.length - 1)], g.signal).catch(() => {
          }), h += 1;
        }
    };
    return (async () => {
      if (await b(), !w || g.signal.aborted) return;
      let h = 0;
      for (; !g.signal.aborted; ) {
        u || p((k) => ({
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
            signal: g.signal,
            onEvent: async (k) => {
              if (k.seq <= a.current.lastSeq) return;
              let S;
              try {
                S = await bh(
                  c,
                  k,
                  a.current,
                  g.signal,
                  d
                );
              } catch (P) {
                if ((P == null ? void 0 : P.name) === "AbortError" || g.signal.aborted) throw P;
                p((T) => ({
                  ...T,
                  lastSeq: Math.max(T.lastSeq, k.seq),
                  error: Cn(P, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              p((P) => {
                const T = fh(P, k, S);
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
          if ((k == null ? void 0 : k.name) === "AbortError" || g.signal.aborted) return;
          p((S) => ({
            ...S,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: Cn(k, "实时译文连接已中断，正在重连")
          }));
        }
        if (g.signal.aborted) return;
        if (u) {
          p((k) => ({
            ...k,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await Xr(Hs[Math.min(h, Hs.length - 1)], g.signal).catch(() => {
        }), h += 1;
      }
    })(), () => g.abort();
  }, [n, r, c, u]), o;
}
function vh(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const s of r) {
    const a = s || {}, i = `${a.value ?? ""}`.trim(), c = Number(a.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function kh(e, t = !0) {
  const [n, r] = N(() => /* @__PURE__ */ new Map());
  return D(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const s = et().fetchRevisionGroups;
    if (!s) return;
    let a = !1;
    return s(o).then((i) => {
      !a && i && r(vh(i));
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]), n;
}
const Sh = 4500;
function Th(e) {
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
const Eh = /* @__PURE__ */ new Set(["book", "translate"]);
function tc(e) {
  return !!(e.jobId && e.sourceUrl && Eh.has(e.workflow));
}
function xh(e) {
  return !!(tc(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function Ph() {
  const e = Wd(), t = tc({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = xh({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = A({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !En(o) && (r.current.running = !0);
  const s = wh({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: a, shellEl: i, shellWidth: c, bindShell: l } = Xd(), u = kh(e.jobId, !e.sourceOnly), d = gf({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: g, onZoomChange: w } = kf(e.mode, a, d);
  zf(i, g, w);
  const y = Jd(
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
    { userZoom: g, shellWidth: c, identityKey: f }
  ), p = A(null), { spread: b, toggleSpread: v } = Sf(d, () => {
    var Q;
    return (Q = p.current) == null ? void 0 : Q.call(p);
  }), h = uf(b, y.compareMode, c), k = h === "off" ? e.mode : `${e.mode}:${h}`, {
    beginModeSwitch: S,
    goToPage: P,
    repinIfRestoring: T
  } = nh(a, {
    primaryPane: y.primaryPane,
    mode: k,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: y.primaryNumPages > 0
  });
  p.current = S, D(() => {
    T();
  }, [c, T]);
  const R = Xf(
    a,
    y.compareMode,
    y.rowSyncRevision,
    T
  ), M = jf(
    a,
    y.primaryNumPages,
    !e.boot.loading,
    `${k}-${g}-${y.metricsTick}`,
    y.primaryPane
  ), L = _((Q, ge) => {
    var ne, le;
    const K = Math.max(
      Number(y.hudNumPages) || 0,
      Number(y.primaryNumPages) || 0,
      Number((ne = y.numPagesByPane) == null ? void 0 : ne.source) || 0,
      Number((le = y.numPagesByPane) == null ? void 0 : le.translated) || 0
    );
    P(Q, K, ge);
  }, [P, y.hudNumPages, y.primaryNumPages, y.numPagesByPane]), [x, E] = N(null), I = A(null), C = _((Q) => {
    I.current && clearTimeout(I.current), E(Q), Q && (I.current = setTimeout(() => E(null), Sh));
  }, []);
  D(() => () => {
    I.current && clearTimeout(I.current);
  }, []);
  const F = _((Q) => {
    const ge = gr(e.regions, Q);
    return ge ? ks(ge, y.primaryPane).page : null;
  }, [e.regions, y.primaryPane]), j = _((Q, ge) => {
    const K = ge || y.primaryPane, ne = typeof Q == "object" && Q ? `${Q.block_id || ""}`.trim() : "", le = typeof Q == "object" && Q ? `${Q.image_url || ""}`.trim() : "", Me = typeof Q == "object" && Q ? Q.page_idx != null ? Number(Q.page_idx) + 1 : Q.page != null ? Number(Q.page) : null : typeof Q == "number" ? Q + 1 : null, pe = nu(e.regions, le, Me) || gr(e.regions, ne) || (typeof Q == "object" ? ru(e.regions, Q) : null);
    let U = pe ? ks(pe, K).page : null;
    U == null && (U = Th(Q)), !(U == null || U < 1) && (C(pe), L(U, K));
  }, [C, L, y.primaryPane, e.regions]);
  uh({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: y.hudNumPages || 0,
    currentPage: M,
    goToPage: L,
    resolveBlockPage: F,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (Q) => {
      C(gr(e.regions, Q.blockId));
    }
  });
  const { setModeKeepingPage: G } = Bf({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: S
  });
  D(() => {
    C(null);
  }, [f, C]);
  const te = !e.boot.loading && !e.boot.failed, re = q(() => ({ bindShell: l, shellEl: i, shellWidth: c, shellRef: a }), [l, i, c, a]), me = q(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), fe = q(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: g,
    onZoomChange: w,
    spread: b,
    layoutSpread: h,
    toggleSpread: v,
    shell: re,
    panes: y,
    sessionFiles: me,
    rowHeights: R,
    goToPage: L,
    activeRegion: x,
    jumpToAnchor: j,
    setModeKeepingPage: G,
    download: e.download,
    showHud: te,
    viewStateKey: d,
    liveTranslation: s,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, re, y, me, R, L, x, j, G, te, g, w, b, h, v, d, s, n, u]);
  return q(() => ({
    ...fe,
    currentPage: M
  }), [fe, M]);
}
const Mh = [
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
], Rh = [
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
function Ih(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of Mh)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function Ah(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const Nh = ".reader-notes-panel";
function nc(e) {
  return e instanceof Element ? !!e.closest(Nh) : !1;
}
function _h(e) {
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
    enabled: g = !0
  } = e;
  D(() => {
    if (!g)
      return;
    const w = (y) => {
      var v, h;
      if (y.defaultPrevented || y.metaKey || y.ctrlKey || y.altKey || Ah(y.target) || nc(y.target))
        return;
      const p = y.key, b = Ih(p);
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
            b.action === "zoom-reset" ? (v = f.current) == null || v.zoomReset() : (h = f.current) == null || h.zoomBy(b.action === "zoom-in" ? 1 : -1);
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
              s(Wt(t, qt()));
              return;
            case "next-page":
              c(Cs(a, 1, u, i));
              return;
            case "prev-page":
              c(Cs(a, -1, u, i));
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
    g,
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
const Re = { size: 16, strokeWidth: 1.75 }, Us = { size: 12, strokeWidth: 1.75 }, Lh = "retainpdf:soft-reader-close";
function Ch() {
  return new URL("./index.html", window.location.href).href;
}
function $h() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: Lh },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function Dh(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function Oh() {
  if (!(typeof window > "u") && !$h()) {
    if (Dh(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(Ch());
  }
}
function Fh({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: s
}) {
  return /* @__PURE__ */ m("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: s });
}
function zh({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ $(Fh, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), Oh();
  }, children: [
    /* @__PURE__ */ m(vo, { className: "reader-close-home-icon", ...Re, "aria-hidden": !0 }),
    /* @__PURE__ */ m("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const Bh = 3e3, Hh = 8;
async function Uh(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function jh(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function Wh(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = Bh;
  const r = [], o = (a, i, c) => {
    const l = [];
    for (let u = 0; u < a.length && n > 0; u += 1) {
      const d = a[u], f = jh(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const g = c ? `${c}.${u}` : `${u}`, w = { id: g, title: f, page: null, level: i, children: [] };
      r.push({ node: w, dest: d.dest }), l.push(w), i < Hh && Array.isArray(d.items) && d.items.length && (w.children = o(d.items, i + 1, g));
    }
    return l;
  }, s = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: a, dest: i }) => {
    a.page = await Uh(e, i);
  })), s;
}
function rc(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function Kh(e, t) {
  let n = null;
  for (const r of rc(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const Tt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), qh = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, Vh = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Xh = {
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
}, js = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function Yh(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, s) => js(o ?? s ?? "", qh)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, s) => js(o ?? s ?? "", Vh)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Xh[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function Jh(e) {
  return Tt(e.translatedBlockText) || Tt(e.translated.text) || Tt(e.source.text);
}
const Gh = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function Zh(e) {
  const t = [];
  for (const n of e) {
    if (!Gh(n)) continue;
    const r = Yh(Jh(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const s = t[t.length - 1];
    s && s.text === r && s.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const Qh = 24, em = 60;
function Ws(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Qh), o = Math.min(e.length, n + t.length + em), s = r > 0 ? "…" : "";
  return { snippet: `${s}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: s.length + n - r, length: t.length };
}
function tm(e, t, n = 200) {
  const r = Tt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const s of e) {
    const a = Number(s.source.page);
    if (!Number.isFinite(a) || a < 1) continue;
    const i = Tt(s.translatedBlockText) || Tt(s.translated.text), c = i ? Ws(i, r) : null, l = c ?? Ws(Tt(s.source.text), r);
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
function nm(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const rm = /^data-[a-z0-9-]+$/;
function Ks(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function om(e, t, n = "") {
  if (!t.length) return mn(e, n);
  const r = t.filter((a) => a.end > a.start && a.start >= 0 && a.end <= e.length).map((a, i) => ({ mark: a, order: i })).sort((a, i) => a.mark.start - i.mark.start || a.order - i.order).map(({ mark: a }) => a);
  let o = "", s = 0;
  for (const a of r) {
    if (a.start < s) continue;
    o += mn(e.slice(s, a.start), n);
    const i = Object.entries(a.attrs ?? {}).filter(([c]) => rm.test(c)).map(([c, l]) => ` ${c}="${Ks(l)}"`).join("");
    o += `<mark class="${Ks(a.className)}"${i}>${mn(e.slice(a.start, a.end), n)}</mark>`, s = a.end;
  }
  return o + mn(e.slice(s), n);
}
function Le(e) {
  return typeof e == "string" ? e : "";
}
function sm(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function am(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function im(e) {
  return {
    source: Le(e == null ? void 0 : e.source_text) || Le(e == null ? void 0 : e.unit_source_text),
    translated: Le(e == null ? void 0 : e.protected_translated_text) || Le(e == null ? void 0 : e.translated_text)
  };
}
const cm = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function oc(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function lm(e) {
  const t = oc(e).sort((r, o) => Le(r.ts).localeCompare(Le(o.ts)));
  return t.length ? [
    { text: Le(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Le(r.new_text),
      label: cm[Le(r.source)] || Le(r.source) || "修订",
      ts: Le(r.ts),
      reason: Le(r.reason)
    }))
  ].reverse() : [];
}
function um(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function dm(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Le(r.finished_at) || Le(n.finished_at) || "";
}
function fm(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = oc(e).sort((s, a) => Le(s.ts).localeCompare(Le(a.ts)));
  for (const s of o) {
    const a = new Date(Le(s.ts)).getTime(), i = Le(s.reader_item_id) || Le(s.item_id);
    !i || Number.isNaN(a) || a <= r || n.set(i, Le(s.new_text));
  }
  return n;
}
const hm = {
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
function mm(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = hm[Le(n.kind)] || Le(n.kind) || "问题", o = Le(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const pm = /* @__PURE__ */ new Set(["text", "formula"]);
function Fo(e) {
  return pm.has(e);
}
function sc(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || Fo(qe(n));
}
function gm(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !Fo(qe(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const ym = 300, bm = 72;
function wm(e, t) {
  if (e.width >= ym && e.height >= bm)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, s = e.top + e.height + o;
  return t.height - s >= 260 ? { mode: "popout", left: r, width: n, top: s } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const vm = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function km(e, t, n) {
  return e.flatMap((r) => {
    if (!vm.has(qe(r.region))) return [];
    const o = ut(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function qs(e, t, n) {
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
async function Sm(e) {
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
const Tm = "reader-text-hover-copy", Em = "reader-text-hover-edit", xm = "reader-text-hover-zoom", Pm = "reader-text-hover-id";
function Mm(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const ac = "reader-text-hover-tools";
function Dn({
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
const Rm = 26, Im = 220;
function Am(e, t = Im) {
  return e.height < Rm * 2 || e.width < t;
}
function Nm({ state: e }) {
  return /* @__PURE__ */ m(e === "copied" ? ko : e === "failed" ? bt : So, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 });
}
function _m({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: s,
  placement: a,
  tailTop: i = 0
}) {
  const [c, l] = N("idle"), [u, d] = N("idle"), [f] = N(() => Mm()), g = A([]), w = (e == null ? void 0 : e.itemId) || "";
  if (D(() => {
    l("idle"), d("idle");
    const S = g.current;
    return () => {
      S.forEach((P) => window.clearTimeout(P)), g.current = [];
    };
  }, [w]), !e) return null;
  const y = ou(e.highlight.region, t), p = qe(e.highlight.region), b = (S, P) => async (T) => {
    T.preventDefault(), T.stopPropagation();
    const R = await Sm(S);
    P(R ? "copied" : "failed"), g.current.push(window.setTimeout(() => P("idle"), 1200));
  }, v = p === "formula" ? "复制 LaTeX" : "复制", h = s || e.rect, k = a || (Am(h) ? "outside" : "inside");
  return /* @__PURE__ */ m("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ m(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": p,
      style: h,
      children: /* @__PURE__ */ $(
        "div",
        {
          className: ac,
          "data-placement": k,
          style: k === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ m(
              Dn,
              {
                className: Pm,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: b(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && Fo(p) ? /* @__PURE__ */ m(
              Dn,
              {
                className: Em,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ m(Br, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null,
            y ? /* @__PURE__ */ m(
              Dn,
              {
                className: Tm,
                state: c,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: c === "copied" ? "已复制" : c === "failed" ? "复制失败" : v,
                onClick: b(y, l),
                children: /* @__PURE__ */ m(Nm, { state: c })
              }
            ) : null,
            o ? /* @__PURE__ */ m(
              Dn,
              {
                className: xm,
                state: "idle",
                label: "放大看这一块",
                title: p === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ m(lu, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function Lm(e, t) {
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
function Cm(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const s of e.blocks) {
    const a = t.itemsById.get(s.item_id);
    if (!(a != null && a.translated_text)) continue;
    const i = ut(
      Lm(e, s),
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
const $m = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', Dm = 256, ln = /* @__PURE__ */ new Map();
function Om(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function ic(e) {
  const t = `${e || ""}`, { text: n, slots: r } = Ei(t, { bareLatex: !0 }), o = Om(n), s = zu(o, r);
  if (!r.length)
    return { fallbackHtml: s, richHtml: Promise.resolve(s), hasMath: !1 };
  let a = ln.get(t);
  if (!a && (a = xi(o, r), ln.set(t, a), ln.size > Dm)) {
    const i = ln.keys().next().value;
    i !== void 0 && ln.delete(i);
  }
  return { fallbackHtml: s, richHtml: a, hasMath: !0 };
}
function vr(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function mt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function Fm(e, t) {
  const n = e.typography, r = mt(t) || 1, o = mt(n == null ? void 0 : n.font_size_pt), s = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), a = e.rect.height / Math.max(1.28, s * 1.18), i = vr(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(a, i * r)), l = mt(n == null ? void 0 : n.fit_min_font_size_pt), u = mt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), g = o ? o * r : c, w = mt(n == null ? void 0 : n.leading_em), y = [
    mt(n == null ? void 0 : n.padding_top_pt) || 0,
    mt(n == null ? void 0 : n.padding_right_pt) || 0,
    mt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    mt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((p) => p * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || $m,
    fontSizePx: Math.max(d, Math.min(f, g)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: w ? 1 + w : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (vr(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : vr(e.kind) ? "center" : "justify",
    padding: y,
    exact: !!o
  };
}
function zm(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: s } = r, a = /* @__PURE__ */ new Map(), i = (d) => {
    const f = a.get(d);
    if (f !== void 0) return f;
    const { width: g, height: w } = e(d), y = g <= t + 0.5 && w <= n + 0.5;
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
const Bm = 512, un = /* @__PURE__ */ new Map();
let Yr = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Yr += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Yr += 1;
}));
function Hm(e, t, n, r) {
  return [
    Yr,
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
function zo({ item: e, pageScale: t }) {
  const n = A(null), r = q(
    () => ic(e.translatedText),
    [e.translatedText]
  ), [o, s] = N(r.fallbackHtml), a = q(
    () => Fm(e, t),
    [e, t]
  );
  D(() => {
    let d = !0;
    return s(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && s(f);
    }), () => {
      d = !1;
    };
  }, [r]), $e(() => {
    const d = n.current;
    if (!d) return;
    const [f, g, w, y] = a.padding, p = Math.max(1, e.rect.width - y - g), b = Math.max(1, e.rect.height - f - w), v = Hm(o, p, b, a);
    let h = un.get(v);
    if (h === void 0 && (h = zm(
      (k) => (d.style.fontSize = `${k}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      p,
      b,
      {
        minFontSizePx: a.minFontSizePx,
        maxFontSizePx: a.maxFontSizePx,
        requestedFontSizePx: a.fontSizePx,
        exact: a.exact
      }
    ), un.set(v, h), un.size > Bm)) {
      const k = un.keys().next().value;
      k !== void 0 && un.delete(k);
    }
    d.style.fontSize = `${h.toFixed(2)}px`;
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
function Um({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = q(
    () => Cm(e, t, n, r),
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
        zo,
        {
          item: s,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${s.itemId}:${s.changedAtSeq}`
      ))
    }
  ) : null;
}
const jm = en(Um);
function Wm({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((s) => t.has(s.itemId) && s.itemId !== r);
  return o.length ? /* @__PURE__ */ m("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((s) => {
    const a = s.highlight.pageSize.width;
    return /* @__PURE__ */ $("div", { className: "reader-edited-block", "data-reader-edited-id": s.itemId, children: [
      /* @__PURE__ */ m(
        zo,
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
const Km = en(Wm), cc = 24, kt = cc * 2 + 4, pt = 24, qm = 4, Vm = 6, _t = (e) => e.left + e.width, Pt = (e) => e.top + e.height;
function pn(e, t) {
  const n = Math.min(_t(e), _t(t)) - Math.max(e.left, t.left), r = Math.min(Pt(e), Pt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Vs = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= _t(t) && r >= t.top && r <= Pt(t);
}, Xm = (e) => e.height > 40 && e.height > e.width * 2.5;
function Ym(e, t, n) {
  if (!t.length || e.height < pt || e.width < n + 8) return null;
  const r = Math.max(...t.map(Pt)), o = _t(e) - 4 - n;
  for (const s of [r, Pt(e) - 2]) {
    const a = Math.max(e.top, s - pt), i = { left: o, top: a, width: n, height: pt };
    if (!t.some((c) => pn(i, c) > 0)) return a - e.top;
  }
  return null;
}
function Jm(e, t) {
  const n = [], r = (s) => {
    const a = cc + qm, i = e.top - 2;
    n.push({ placement: "side-right", overhang: s, box: { left: _t(e), top: i, width: a, height: kt } }), n.push({ placement: "side-left", overhang: s, box: { left: e.left - a, top: i, width: a, height: kt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - pt - 3, width: kt, height: pt + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: Pt(e), width: kt, height: pt + 3 } }), r(!0);
  const o = Ym(e, t, kt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: _t(e) - 4 - kt, top: e.top + o, width: kt, height: pt } }), n;
}
function Gm(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: s = [] } = e, a = s.filter((v) => v.width > 0 && v.height > 0 && !Xm(v)), i = a.filter((v) => Vs(v, t)), c = a.filter((v) => !Vs(v, t)), l = n.filter((v) => v !== t && pn(v, t) < t.width * t.height * 0.5), u = Jm(t, i).filter(({ box: v, overhang: h }) => {
    const k = h ? Vm : 0;
    return v.left >= -k && _t(v) <= r + k && v.top >= 0 && Pt(v) <= o;
  }), d = ({ placement: v, tailTop: h }) => h === void 0 ? { placement: v } : { placement: v, tailTop: h }, f = ({ box: v }) => !c.some((h) => pn(v, h) > 0), g = u.filter((v) => v.placement !== "tail"), w = g.find((v) => f(v) && !l.some((h) => pn(v.box, h) > 0));
  if (w) return d(w);
  const y = g.find(f) || u.find((v) => v.placement === "tail" && f(v));
  if (y) return d(y);
  let p = null, b = Number.POSITIVE_INFINITY;
  for (const v of u) {
    const h = c.reduce((k, S) => k + pn(v.box, S), 0);
    h < b && (p = v, b = h);
  }
  return p ? d(p) : { placement: "outside" };
}
function Zm(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const s = o === "outside" ? r.top - pt - 3 : Pt(r);
  return t >= r.left - 4 && t <= r.left + kt + 4 && n >= s && n <= s + pt + 3;
}
const kr = (e) => e.left + e.width, Sr = (e) => e.top + e.height;
function Qm(e, t, n = 3, r = 6) {
  let o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > kr(e) || d < e.top || d > Sr(e) || (o = Math.min(o, l.left), s = Math.min(s, l.top), a = Math.max(a, kr(l)), i = Math.max(i, Sr(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, s - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(kr(e) + r, a + n) - c.left, c.height = Math.min(Sr(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function ep(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function tp(e, t, n, r) {
  const [o, s] = N(null);
  return $e(() => {
    if (!t) {
      s(null);
      return;
    }
    const a = e.current, i = a ? ep(a) : [], c = qe(t.highlight.region) === "figure", l = i.length && !c ? Qm(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (a == null ? void 0 : a.clientHeight) || Number.POSITIVE_INFINITY;
    s({ rect: l, ...Gm({ frame: l, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function lc(e) {
  return e.isComposing || e.keyCode === 229;
}
function np({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [s, a] = N(null), [i, c] = N(!1), [l, u] = N([]), [d, f] = N(""), [g, w] = N(""), [y, p] = N(!1), [b, v] = N(null), [h, k] = N([]), S = r.drafts, P = r.generation, T = _(async (x, E) => {
    if (e)
      try {
        u(lm(await e.fetchRevisions(x, E)));
      } catch {
        u([]);
      }
  }, [e]);
  D(() => {
    if (a(null), u([]), v(null), k([]), w(""), !e || !t || !n) return;
    let x = !1;
    return c(!0), e.loadItem(t, n).then((E) => {
      if (x) return;
      const I = E == null ? void 0 : E.item;
      if (!I) throw new Error("找不到这一段的译文。");
      const C = `${(E == null ? void 0 : E.item_id) || n}`, { source: F, translated: j } = im(I);
      a({ readerItemId: n, itemId: C, source: F, current: j }), f(S.get(n) ?? j);
    }).catch((E) => {
      x || v({ tone: "error", message: (E == null ? void 0 : E.message) || "读取这段译文失败。" });
    }).finally(() => {
      x || c(!1);
    }), T(t, n), () => {
      x = !0;
    };
  }, [e, t, n, T]);
  const R = _((x) => {
    f(x), n && S.set(n, x);
  }, [n, S]), M = _(async (x, E) => {
    if (!e || !s || y) return !1;
    const I = x ?? d;
    if (!I.trim()) return !1;
    p(!0), v(null), k([]);
    try {
      const C = await e.revise(t, s.itemId, {
        translated_text: I,
        source: "user",
        reason: (E ?? g).trim() || "在阅读页手动修改",
        ...P.current != null ? { expected_generation: P.current } : {}
      }), F = Number(C == null ? void 0 : C.generation);
      return Number.isFinite(F) && (P.current = F), S.delete(s.readerItemId), a({ ...s, current: I }), f(I), w(""), (C == null ? void 0 : C.changed) === !1 ? v({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(s.readerItemId, I), v({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), T(t, s.readerItemId), !0;
    } catch (C) {
      const F = C;
      return (F == null ? void 0 : F.reason) === "generation_mismatch" && (P.current = null), v({ tone: "error", message: (F == null ? void 0 : F.message) || "保存失败，请稍后再试。" }), k(mm(F == null ? void 0 : F.issues)), !1;
    } finally {
      p(!1);
    }
  }, [e, s, y, d, g, t, o, T, S, P]), L = _(() => {
    n && S.delete(n);
  }, [n, S]);
  return {
    loading: i,
    loaded: (s == null ? void 0 : s.readerItemId) === n ? s : null,
    history: l,
    draft: d,
    setDraft: R,
    reason: g,
    setReason: w,
    saving: y,
    status: b,
    issues: h,
    save: M,
    discardDraft: L
  };
}
const uc = "reader-inline-edit";
function rp({ text: e }) {
  const [t, n] = N("");
  return D(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const s = ic(e);
      n(s.fallbackHtml), s.richHtml.then((a) => {
        r && n(a);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ $("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ m("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ m("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function op({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: s
}) {
  var L;
  const a = e.itemId, i = np({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: a,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = N(!1), [u, d] = N(!1), f = A(null), g = wm(e.rect, t), w = q(() => gm(o), [o]), y = w.indexOf(a), { loaded: p } = i, b = i.saving || i.loading, v = n.blockedReason, h = !p || i.draft === p.current, { close: k, select: S } = n, P = _((x) => {
    const E = w[y + x];
    E && (S(E), s == null || s(E));
  }, [w, y, S, s]), T = _(() => {
    i.discardDraft(), k();
  }, [i, k]), R = _(async (x, E) => {
    await i.save(x, E) && k();
  }, [i, k]);
  D(() => {
    const x = (E) => {
      !E.altKey || E.key !== "ArrowUp" && E.key !== "ArrowDown" || (E.preventDefault(), P(E.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", x), () => window.removeEventListener("keydown", x);
  }, [P]), $e(() => {
    const x = f.current;
    if (!x) return;
    x.style.height = "auto";
    const E = g.mode === "inline" ? g.minHeight : 0;
    x.style.height = `${Math.max(E, x.scrollHeight + 2)}px`;
  }, [i.draft, p, g.mode, g.mode === "inline" ? g.minHeight : 0]);
  const M = g.mode === "inline" ? { left: g.left, top: g.top, width: g.width } : { left: g.left, width: g.width, top: g.top, bottom: g.bottom };
  return /* @__PURE__ */ $(xe, { children: [
    g.mode === "popout" ? /* @__PURE__ */ m("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ $(
      "div",
      {
        className: `${uc} is-${g.mode}`,
        style: M,
        role: "group",
        "aria-label": `改第 ${((L = n.target) == null ? void 0 : L.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": a,
        "data-inline-edit-mode": g.mode,
        onPointerDown: (x) => x.stopPropagation(),
        children: [
          r && (p != null && p.source) ? /* @__PURE__ */ m(
            Z,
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
            Mo,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: b || !!v,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (x) => i.setDraft(x.target.value),
              onKeyDown: (x) => {
                x.key === "Enter" && (x.metaKey || x.ctrlKey) ? (x.preventDefault(), h || R()) : x.key === "Escape" && (x.preventDefault(), T());
              }
            }
          ) : null,
          p ? /* @__PURE__ */ m(rp, { text: i.draft }) : null,
          /* @__PURE__ */ $("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ m(It, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: y <= 0, onClick: () => P(-1), children: /* @__PURE__ */ m(uu, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m(It, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: y < 0 || y >= w.length - 1, onClick: () => P(1), children: /* @__PURE__ */ m(er, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m(
              Ro,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: b || !!v || !p,
                onChange: (x) => i.setReason(x.target.value),
                onKeyDown: (x) => {
                  lc(x.nativeEvent) || (x.key === "Enter" ? (x.preventDefault(), h || R()) : x.key === "Escape" && (x.preventDefault(), T()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ $(
              Z,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((x) => !x),
                children: [
                  /* @__PURE__ */ m(du, { size: 13, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ m(Z, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: T, children: "取消" }),
            /* @__PURE__ */ m(
              Z,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: b || !!v || h || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  R();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ m("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ m("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((x) => /* @__PURE__ */ m("li", { children: x }, x)) }) : null,
          u && p && i.history.length ? /* @__PURE__ */ m("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((x, E) => {
            const I = x.text === p.current, C = [um(x.ts), x.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ $("li", { "data-block-edit-history": x.label, "data-current": I ? "true" : void 0, children: [
              /* @__PURE__ */ $("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ $("span", { children: [
                  C,
                  I ? "（现在用的）" : "",
                  x.reason ? ` · ${x.reason}` : ""
                ] }),
                I ? null : /* @__PURE__ */ m(
                  Z,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: b || !!v,
                    onClick: () => {
                      R(x.text, `回到「${C.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ m("p", { className: "reader-inline-edit-history-text", children: x.text })
            ] }, `${x.ts}:${E}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const Xs = 6e3;
function dc(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), s = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: s - r };
}
function fc(e, t, n, r) {
  const o = e.width * t.width, s = e.height * t.height;
  let a = n * r / Math.max(1, o);
  const i = Math.max(o, s) * a;
  return i > Xs && (a *= Xs / i), {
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
        const g = f.getViewport({ scale: 1 }), w = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), y = fc(n, g, r, w), p = a.current, b = p == null ? void 0 : p.getContext("2d");
        if (!p || !b) return;
        p.width = y.canvasWidth, p.height = y.canvasHeight, c({ status: "loading", cssHeight: y.cssHeight });
        const v = f.getViewport({ scale: y.scale, offsetX: y.offsetX, offsetY: y.offsetY }), h = f.render({ canvasContext: b, viewport: v });
        d = h, await h.promise, u || c({ status: "ready", cssHeight: y.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && c((g) => ({ status: "error", cssHeight: g.cssHeight }));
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
        /* @__PURE__ */ m("canvas", { ref: a, role: "img", "aria-label": s ?? `第 ${t} 页的一块`, style: { width: r, height: i.cssHeight || void 0 } }),
        i.status === "error" ? /* @__PURE__ */ m("p", { className: "reader-region-canvas-error", children: "这一块没画出来。" }) : null
      ]
    }
  );
}
const sp = 1600, ur = { left: 0, top: 0, width: 1, height: 1 };
function hc(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function ap(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), s = Math.min(r(t.x), r(n.x)), a = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return a - s < 0.02 || c - i < 0.02 ? null : { left: s, top: i, width: a - s, height: c - i };
}
async function ip(e, t, n = ur, r = sp) {
  const o = await e.getPage(t), s = fc(n, o.getViewport({ scale: 1 }), r, 1), a = document.createElement("canvas");
  a.width = s.canvasWidth, a.height = s.canvasHeight;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, a.width, a.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: s.scale, offsetX: s.offsetX, offsetY: s.offsetY }) }).promise, hc(a);
}
async function cp(e, t = ur) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), s = Math.max(1, Math.round(t.height * e.height)), a = document.createElement("canvas");
  a.width = o, a.height = s;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, s, 0, 0, o, s), hc(a);
}
function lp(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function mc(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const dn = /* @__PURE__ */ new Map(), up = 512;
function Ys(e) {
  let t = dn.get(e);
  if (!t && (t = Bu(e, !1).then(mc), dn.set(e, t), dn.size > up)) {
    const n = dn.keys().next().value;
    n !== void 0 && dn.delete(n);
  }
  return t;
}
function dp(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const Js = "rgb(40, 110, 215)", fp = 70, hp = 1400, mp = 520, pp = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function gp(e) {
  if (pp() || typeof e.animate != "function") return;
  const t = dp(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var s;
    (s = r.animate) == null || s.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: Js }, { color: Js, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function yp(e, t, n) {
  return !t || !n ? Ys(e) : n(t).then((r) => mc(r) ?? Ys(e));
}
function bp({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: s = !1, loadMath: a, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = q(() => {
    const p = /* @__PURE__ */ new Map(), b = [...e.blocks, ...e.tables.flatMap((v) => v.blocks)];
    for (const v of b) for (const h of v.lines) for (const k of h.items) "tex" in k && p.set(k.tex, k.svg);
    return [...p];
  }, [e]), [d, f] = N(() => /* @__PURE__ */ new Map());
  D(() => {
    let p = !0;
    return Promise.all(u.map(async ([b, v]) => [b, await yp(b, v, a)])).then((b) => {
      p && f(new Map(b));
    }), () => {
      p = !1;
    };
  }, [u, a]);
  const g = Date.now() - o < 1500, w = A(null);
  D(() => {
    const p = w.current;
    if (!s || !p || typeof IntersectionObserver > "u") return;
    const b = [...p.querySelectorAll(".reader-layout-block")];
    for (const k of b) k.removeAttribute("data-risen");
    const v = /* @__PURE__ */ new Set(), h = new IntersectionObserver((k) => {
      for (const S of k) {
        if (!S.isIntersecting) continue;
        const P = S.target;
        P.setAttribute("data-risen", "run"), h.unobserve(P);
        const T = P.querySelectorAll(".reader-layout-line").length, R = setTimeout(() => {
          v.delete(R), P.setAttribute("data-risen", "done");
        }, Math.min(T * fp, hp) + mp + 100);
        v.add(R);
      }
    }, { threshold: 0.2 });
    for (const k of b) h.observe(k);
    return () => {
      h.disconnect();
      for (const k of v) clearTimeout(k);
    };
  }, [s, e]);
  const y = (p) => {
    var b;
    `${((b = globalThis.getSelection) == null ? void 0 : b.call(globalThis)) || ""}`.trim() || gp(p.currentTarget);
  };
  return /* @__PURE__ */ $(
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
        e.erase.map((p, b) => /* @__PURE__ */ m("rect", { x: p.rect[0], y: p.rect[1], width: p.rect[2] - p.rect[0], height: p.rect[3] - p.rect[1], fill: sn(p.fill) }, `erase:${b}`)),
        e.covers.map((p, b) => /* @__PURE__ */ m(
          "rect",
          {
            x: p.rect[0],
            y: p.rect[1],
            width: p.rect[2] - p.rect[0],
            height: p.rect[3] - p.rect[1],
            fill: sn(p.fill)
          },
          `${p.block}:${b}`
        )),
        e.tables.flatMap((p) => [
          ...(p.cover ? [p.cover] : []).map((b) => /* @__PURE__ */ m("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: sn(b.fill) }, `${p.id}:cover`)),
          ...p.rules.map((b, v) => /* @__PURE__ */ m("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: sn(b.fill) }, `${p.id}:rule:${v}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((p) => p.blocks)].map((p, b) => {
          const v = sn(p.color);
          return /* @__PURE__ */ m(
            "g",
            {
              className: `reader-layout-block${g ? " is-arriving" : ""}`,
              "data-html-block": p.id,
              fill: v,
              fontSize: p.fontSize,
              fontWeight: p.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": b, color: v },
              children: p.lines.map((h, k) => /* @__PURE__ */ $("g", { className: "reader-layout-line", style: { "--l": k }, children: [
                c ? wp(h, c).map(([S, P], T) => /* @__PURE__ */ m(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: S,
                    y: h.baseline - p.fontSize * 0.9,
                    width: P - S,
                    height: p.fontSize * 1.2,
                    rx: p.fontSize * 0.15
                  },
                  `find:${T}`
                )) : null,
                h.items.map((S, P) => {
                  const T = `${k}:${P}`;
                  if ("tex" in S) {
                    const R = d.get(S.tex);
                    if (!R) return null;
                    const M = xd(S, h.baseline, p.fontSize);
                    return /* @__PURE__ */ m(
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
                        "data-baseline": h.baseline,
                        onClick: y,
                        dangerouslySetInnerHTML: { __html: R.inner }
                      },
                      T
                    );
                  }
                  return /* @__PURE__ */ m(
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
                l ? vp(h, l).map(({ mark: S, x0: P, x1: T }, R) => /* @__PURE__ */ $(
                  "g",
                  {
                    className: S.className,
                    ...S.attrs ?? {},
                    children: [
                      /* @__PURE__ */ m("rect", { className: "reader-layout-mark-hit", x: P, y: h.baseline - p.fontSize * 0.9, width: T - P, height: p.fontSize * 1.2 }),
                      /* @__PURE__ */ m("line", { className: "reader-layout-mark-line", x1: P, x2: T, y1: h.baseline + p.fontSize * 0.18, y2: h.baseline + p.fontSize * 0.18 })
                    ]
                  },
                  `mark:${R}`
                )) : null
              ] }, k))
            },
            `${p.id}:${o}:${s ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function wp(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Bo(e), o = r.toLowerCase(), s = [];
  for (let a = o.indexOf(n); a >= 0; a = o.indexOf(n, a + n.length))
    s.push(pc(e, a, a + n.length));
  return s;
}
function Bo(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function pc(e, t, n) {
  const { starts: r } = Bo(e), o = (a) => {
    const i = e.items[a + 1], c = e.items[a];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, s = (a) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= a && (i = c);
    return i;
  };
  return [e.items[s(t)].x, o(s(Math.max(t, n - 1)))];
}
function vp(e, t) {
  if (!e.items.length) return [];
  const { text: n } = Bo(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, s] = pc(e, r.start, r.end);
    return { mark: r, x0: o, x1: s };
  });
}
function Ho({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: s, charRise: a, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var h;
  const [d, f] = N(null), g = e.pages.has(t);
  D(() => {
    if (!g) return;
    let k = !0;
    return e.loadPage(t).then((S) => {
      k && f({ source: e, page: t, data: S });
    }), () => {
      k = !1;
    };
  }, [e, t, g]);
  const w = q(() => new Map(e.fonts.flatMap((k) => k.key ? [[k.key, k.family]] : [])), [e]), y = q(() => (k) => e.loadMath(k), [e]);
  if (!g) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ m("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const b = d.data;
  if (!b) return null;
  const v = ((h = e.background) == null ? void 0 : h.pageFor(t)) ?? null;
  return /* @__PURE__ */ $(xe, { children: [
    i && v ? /* @__PURE__ */ m(_n, { pdf: i, page: v, region: ur, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ m(
      bp,
      {
        page: b,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: s,
        charRise: a,
        loadMath: y,
        fontByKey: w,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const gc = tn(null), yc = tn(null);
function kp({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ m(gc.Provider, { value: e, children: /* @__PURE__ */ m(yc.Provider, { value: t, children: n }) });
}
function tt() {
  return xt(gc);
}
function dr() {
  return xt(yc);
}
const bc = 1.414;
function Sp({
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
  hoveredRegionId: g,
  onHoverRegion: w,
  liveTranslationLayout: y,
  liveTranslationPage: p,
  showLiveTranslation: b = r === "source",
  liveTranslationMissing: v = !1
}) {
  var he, ie;
  const h = tt(), k = h == null ? void 0 : h.revisedBlocks, S = h == null ? void 0 : h.blockEdit, P = S == null ? void 0 : S.pendingEdits, T = h == null ? void 0 : h.editBlock, R = (h == null ? void 0 : h.findTerm) || "", M = r === "translated" ? "translated" : h != null && h.compareVersion ? "compare" : "source", L = r === "translated" ? (h == null ? void 0 : h.translatedLayout) ?? null : null, x = !!(L != null && L.source.pages.has(e)), E = h == null ? void 0 : h.textMarks, I = q(
    () => E ? ({ str: H }) => om(H, E(H), R) : R ? ({ str: H }) => mn(H, R) : void 0,
    [R, E]
  ), C = A(c ?? bc), [F, j] = N(C.current);
  D(() => {
    c != null && Math.abs(c - C.current) >= 1e-3 && (C.current = c, j(c));
  }, [c]);
  const G = A(u);
  G.current = u;
  const te = A(null), re = A((H) => {
    var V;
    te.current = H, (V = G.current) == null || V.call(G, H);
  }).current, me = A(null), fe = A(`${t}@${n}`);
  $e(() => {
    const H = `${t}@${n}`;
    fe.current !== H && (fe.current = H, o && Ep(te.current, me.current));
  }, [o, n, t]), D(() => {
    o || Tr(me.current);
  }, [o]), D(() => () => Tr(me.current), []);
  const Q = Math.max(120, Math.floor(t * F)), ge = Math.max(Q, Math.ceil(a || 0)), K = ut(d, t, Q), ne = q(
    () => km(f, t, Q),
    [Q, f, t]
  ), [le, Me] = N(null), pe = typeof w == "function", U = pe ? g ?? null : le, O = (H) => {
    pe ? H !== (g ?? null) && (w == null || w(H)) : Me((V) => V === H ? V : H);
  }, z = q(
    () => ne.find((H) => H.itemId === U) || null,
    [U, ne]
  ), X = r === "translated" && ((he = S == null ? void 0 : S.target) == null ? void 0 : he.itemId) || "", J = q(
    () => X && ne.find((H) => H.itemId === X) || null,
    [X, ne]
  ), se = tp(te, o ? z : null, ne, t), ye = (H) => {
    var Ae, ve, He, Ve;
    if (H.pointerType === "touch") return;
    if (h != null && h.pointerTaken) {
      O(null);
      return;
    }
    if (H.buttons !== 0) {
      O(null);
      return;
    }
    if ((ve = (Ae = H.target) == null ? void 0 : Ae.closest) != null && ve.call(Ae, `.${ac}`) || (Ve = (He = H.target) == null ? void 0 : He.closest) != null && Ve.call(He, `.${uc}`)) return;
    const V = H.currentTarget.getBoundingClientRect(), oe = H.clientX - V.left, Ee = H.clientY - V.top;
    if (Zm(se, oe, Ee)) return;
    const Se = qs(ne, oe, Ee);
    O((Se == null ? void 0 : Se.itemId) || null);
  }, de = (H) => {
    if (H.pointerType === "mouse") return;
    const V = H.currentTarget.getBoundingClientRect(), oe = qs(
      ne,
      H.clientX - V.left,
      H.clientY - V.top
    );
    O((oe == null ? void 0 : oe.itemId) || null);
  }, ae = (H) => {
    !Number.isFinite(H) || H <= 0 || Math.abs(C.current - H) < 1e-3 || (C.current = H, j(H), l == null || l(e, H));
  };
  return /* @__PURE__ */ $(
    "div",
    {
      ref: re,
      [Ne]: e,
      [Ie]: r,
      [lr]: Q,
      className: Lo,
      onPointerMoveCapture: ye,
      onPointerDown: de,
      onDoubleClick: (H) => {
        const V = h == null ? void 0 : h.zoomBlock;
        !V || h != null && h.pointerTaken || !z || qe(z.highlight.region) === "figure" && (H.preventDefault(), V(z.itemId));
      },
      onPointerLeave: (H) => {
        H.pointerType === "mouse" && O(null);
      },
      style: {
        width: t,
        height: ge,
        minHeight: ge
      },
      children: [
        o ? /* @__PURE__ */ m(
          Vl,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: s && !x,
            customTextRenderer: I,
            renderAnnotationLayer: !1,
            className: zi,
            loading: /* @__PURE__ */ m(
              "div",
              {
                className: nr,
                style: { width: t, height: Q }
              }
            ),
            onLoadSuccess: (H) => {
              try {
                const V = H.getViewport({ scale: 1 });
                if (V.width > 0) {
                  const oe = V.height / V.width;
                  ae(oe);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              Tr(me.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ m(
          "div",
          {
            className: nr,
            style: { width: t, height: Q },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ m("div", { ref: me, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        K ? /* @__PURE__ */ m(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: K,
            "aria-hidden": "true"
          }
        ) : null,
        o && s && b ? /* @__PURE__ */ m(
          jm,
          {
            layoutPage: y,
            pageState: p,
            width: t,
            height: Q
          }
        ) : null,
        o && b && v ? /* @__PURE__ */ m("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (P != null && P.size) ? /* @__PURE__ */ m(Km, { targets: ne, edits: P, width: t, excludeId: J == null ? void 0 : J.itemId }) : null,
        o && J && S ? /* @__PURE__ */ m(
          op,
          {
            target: J,
            page: { width: t, height: Q },
            edit: S,
            showSource: !!(h != null && h.editShowsSource),
            regions: h == null ? void 0 : h.regions,
            jumpToBlock: h == null ? void 0 : h.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (k != null && k.size) ? /* @__PURE__ */ m("div", { className: "reader-revised-markers", "aria-hidden": "true", children: ne.filter((H) => k.has(H.itemId)).map((H) => /* @__PURE__ */ m(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": H.itemId,
            style: { left: H.rect.left, top: H.rect.top, height: H.rect.height }
          },
          H.itemId
        )) }) : null,
        o && L && x ? /* @__PURE__ */ m(
          Ho,
          {
            source: L.source,
            page: e,
            width: t,
            height: Q,
            fontFamily: L.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: R,
            textMarks: E,
            coverWhileLoading: !0
          }
        ) : null,
        (ie = h == null ? void 0 : h.pageLayers) == null ? void 0 : ie.map((H) => /* @__PURE__ */ m(ir, { children: H.render({ page: e, width: t, height: Q, pane: M, active: o }) }, H.id)),
        /* @__PURE__ */ m(
          _m,
          {
            target: o && !(h != null && h.pointerTaken) && (z == null ? void 0 : z.itemId) !== (J == null ? void 0 : J.itemId) ? z : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: z && (k == null ? void 0 : k.get(z.itemId)) || 0,
            onEdit: T,
            onZoom: h == null ? void 0 : h.zoomBlock,
            frameRect: se == null ? void 0 : se.rect,
            placement: se == null ? void 0 : se.placement,
            tailTop: se == null ? void 0 : se.tailTop
          }
        )
      ]
    }
  );
}
const Tp = en(Sp);
function Ep(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function Tr(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const Er = 5, xp = "120% 0px", Pp = 120, Mp = "25% 0px";
let Gs = 1;
const Zs = /* @__PURE__ */ new WeakMap();
function Rp(e) {
  if (!e) return 0;
  const t = Zs.get(e);
  if (t) return t;
  const n = Gs;
  return Gs += 1, Zs.set(e, n), n;
}
function Ip() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const Ap = Kl(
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
    onOutline: g,
    onDocument: w,
    onMissingPart: y,
    onLoadError: p,
    onNumPagesChange: b,
    activeRegion: v = null,
    regions: h = [],
    readerMetadata: k = null,
    hoveredRegionId: S = null,
    onHoverRegion: P,
    liveTranslation: T,
    showLiveTranslation: R = t === "source",
    liveTranslationPendingLabel: M = "",
    paneAction: L
  }, x) {
    Ai();
    const { file: E, loading: I, error: C } = sd(n, r), F = `${n}\0${Rp(E)}`, j = A(F);
    j.current = F;
    const [G, te] = N(null), re = q(() => {
      const B = Qu(E);
      if (!B) return null;
      if ("ranged" in B) {
        const Y = Ii(B.ranged, {
          onFailure: () => te({ identity: F, retry: Y.retry })
        });
        return { range: Y };
      }
      return B;
    }, [E, n]), me = (G == null ? void 0 : G.identity) === F ? G : null, [fe, Q] = N(0), ge = fe > 0;
    D(() => {
      if (!(!me || !y))
        return y(t, { opened: ge, retry: () => {
          te(null), me.retry();
        } }), () => y(t, null);
    }, [me, y, ge, t]);
    const [K, ne] = N(""), [le, Me] = N(null), [pe, U] = N(480), O = A(null), z = A(0), X = q(() => Ip(), []), J = q(() => ({
      cMapUrl: Zt().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: Zt().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Ri,
      disableAutoFetch: !0
    }), []);
    yo(x, () => le, [le]), D(() => {
      const B = (ce) => {
        z.current = ce, U(ce);
      }, Y = (ce) => {
        const Te = sf(ce, z.current);
        if (Te !== "ignore") {
          if (O.current && clearTimeout(O.current), Te === "immediate") {
            B(ce);
            return;
          }
          O.current = setTimeout(() => B(ce), Wi);
        }
      }, ee = !!(c && c >= 80);
      Y(ee ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const ke = !ee && i && typeof ResizeObserver < "u" ? new ResizeObserver((ce) => {
        var Te, Ce;
        Y(((Ce = (Te = ce[0]) == null ? void 0 : Te.contentRect) == null ? void 0 : Ce.width) ?? i.clientWidth);
      }) : null;
      return ke && i && ke.observe(i), () => {
        ke == null || ke.disconnect(), O.current && clearTimeout(O.current);
      };
    }, [c, i, s]);
    const se = q(
      () => nf(pe, o),
      [pe, o]
    ), [ye, de] = N(() => /* @__PURE__ */ new Map()), [ae, he] = N(() => /* @__PURE__ */ new Set()), [ie, H] = N(() => /* @__PURE__ */ new Set()), V = A(/* @__PURE__ */ new Map()), oe = A(null), Ee = A(null), [Se, Ae] = N(() => /* @__PURE__ */ new Set()), ve = A(/* @__PURE__ */ new Map()), He = _((B, Y) => {
      de((ee) => {
        if (ee.get(B) === Y) return ee;
        const ue = new Map(ee);
        return ue.set(B, Y), ue;
      });
    }, []), Ve = _((B, Y) => {
      const ee = V.current, ue = ee.get(B), ke = [oe.current, Ee.current];
      if (ue)
        for (const ce of ke)
          try {
            ce == null || ce.unobserve(ue);
          } catch {
          }
      if (Y) {
        ee.set(B, Y);
        for (const ce of ke)
          try {
            ce == null || ce.observe(Y);
          } catch {
          }
      } else
        ee.delete(B);
    }, []), rt = A(/* @__PURE__ */ new Map()), Je = _((B) => {
      const Y = rt.current;
      let ee = Y.get(B);
      return ee || (ee = (ue) => Ve(B, ue), Y.set(B, ee)), ee;
    }, [Ve]);
    D(() => {
      if (typeof IntersectionObserver > "u") return;
      const B = ve.current, Y = new IntersectionObserver(
        (ee) => {
          const ue = [], ke = [];
          for (const ce of ee) {
            const Te = ce.target, Ce = or(Te);
            Number.isFinite(Ce) && (ce.isIntersecting ? ue : ke).push(Ce);
          }
          if ((ue.length || ke.length) && he((ce) => {
            let Te = null;
            for (const Ce of ue)
              ce.has(Ce) || (Te = Te || new Set(ce), Te.add(Ce));
            for (const Ce of ke)
              ce.has(Ce) && (Te = Te || new Set(ce), Te.delete(Ce));
            return Te || ce;
          }), ue.length) {
            for (const ce of ue) {
              const Te = B.get(ce);
              Te && (clearTimeout(Te), B.delete(ce));
            }
            H((ce) => {
              let Te = null;
              for (const Ce of ue)
                ce.has(Ce) || (Te = Te || new Set(ce), Te.add(Ce));
              return Te || ce;
            });
          }
          for (const ce of ke)
            B.has(ce) || B.set(ce, setTimeout(() => {
              B.delete(ce), H((Te) => {
                if (!Te.has(ce)) return Te;
                const Ce = new Set(Te);
                return Ce.delete(ce), Ce;
              });
            }, Pp));
        },
        { root: i, rootMargin: xp, threshold: 0 }
      );
      oe.current = Y;
      for (const ee of V.current.values())
        try {
          Y.observe(ee);
        } catch {
        }
      return () => {
        Y.disconnect(), oe.current === Y && (oe.current = null);
        for (const ee of B.values()) clearTimeout(ee);
        B.clear();
      };
    }, [i]), D(() => {
      if (typeof IntersectionObserver > "u") return;
      const B = new IntersectionObserver(
        (Y) => {
          Ae((ee) => {
            let ue = null;
            for (const ke of Y) {
              const ce = or(ke.target);
              !Number.isFinite(ce) || ke.isIntersecting === ee.has(ce) || (ue = ue || new Set(ee), ke.isIntersecting ? ue.add(ce) : ue.delete(ce));
            }
            return ue || ee;
          });
        },
        { root: i, rootMargin: Mp, threshold: 0 }
      );
      Ee.current = B;
      for (const Y of V.current.values())
        try {
          B.observe(Y);
        } catch {
        }
      return () => {
        B.disconnect(), Ee.current === B && (Ee.current = null);
      };
    }, [i]);
    const ot = !!i && typeof IntersectionObserver < "u";
    $e(() => {
      Q(0), ne(""), he(/* @__PURE__ */ new Set()), H(/* @__PURE__ */ new Set()), de(/* @__PURE__ */ new Map()), V.current.clear();
      const B = ve.current;
      for (const Y of B.values()) clearTimeout(Y);
      B.clear(), b == null || b(0, t);
    }, [F, b, t]);
    const Ge = _(
      (B) => {
        if (j.current !== F) return;
        const Y = B.numPages;
        Q(Y), ne(""), b == null || b(Y, t), f == null || f({ numPages: Y, pane: t }), w && typeof B.getPage == "function" && w(B, t), g && typeof B.getOutline == "function" && Wh(B).then((ee) => {
          j.current === F && g(ee, t);
        }, () => {
        });
      },
      [F, f, g, w, b, t]
    ), dt = _(
      (B) => {
        if (j.current !== F) return;
        const Y = (B == null ? void 0 : B.message) || "PDF 解析失败";
        ne(Y), Q(0), b == null || b(0, t), p == null || p(B, t);
      },
      [F, p, b, t]
    ), De = q(
      () => fe > 0 ? Array.from({ length: fe }, (B, Y) => Y + 1) : [],
      [fe]
    );
    D(() => {
      typeof IntersectionObserver < "u" || H(new Set(De));
    }, [De]);
    const Ue = q(
      () => lt(v, k, t),
      [v, k, t]
    ), je = q(() => {
      const B = /* @__PURE__ */ new Map();
      for (const Y of h) {
        const ee = lt(Y, k, t);
        if (!ee) continue;
        const ue = B.get(ee.box.page) || [];
        ue.push(ee), B.set(ee.box.page, ue);
      }
      return B;
    }, [t, k, h]), Ke = q(() => {
      const B = /* @__PURE__ */ new Set();
      if (!S) return B;
      for (const [Y, ee] of je)
        ee.some((ue) => ue.itemId === S) && B.add(Y);
      return B;
    }, [S, je]), be = q(() => {
      if (fe === 0) return /* @__PURE__ */ new Set();
      if (!s) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(De);
      if (ae.size === 0) {
        const ue = Math.min(fe, Er * 2 + 1);
        return new Set(Array.from({ length: ue }, (ke, ce) => ce + 1));
      }
      const Y = /* @__PURE__ */ new Set(), ee = l === "off" ? Er : Er * 2;
      for (const ue of ae)
        for (let ke = -ee; ke <= ee; ke++) {
          const ce = ue + ke;
          ce >= 1 && ce <= fe && Y.add(ce);
        }
      return Y;
    }, [fe, De, i, s, ae, l]), zt = !n || !!C || !!K, W = n && (C || K) || a;
    return /* @__PURE__ */ $(
      "section",
      {
        ref: Me,
        className: `reader-panel ${rn}${s ? "" : " is-hidden"}`,
        [Ie]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": s ? "true" : "false",
        "data-live-translation-status": (T == null ? void 0 : T.jobStatus) || void 0,
        "aria-hidden": s ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          L ? /* @__PURE__ */ m("div", { className: "reader-react-pdf-pane-action", children: L }) : null,
          M ? /* @__PURE__ */ $("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ m("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ m("span", { children: M })
          ] }) : null,
          zt && !I ? /* @__PURE__ */ m("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: W }) : null,
          I ? /* @__PURE__ */ m("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          re && !C ? /* @__PURE__ */ m(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${se}px` },
              children: /* @__PURE__ */ m(
                Xl,
                {
                  file: re,
                  loading: null,
                  error: null,
                  options: J,
                  onLoadSuccess: Ge,
                  onLoadError: dt,
                  className: "reader-react-pdf-document",
                  children: De.map((B) => {
                    if (be.has(B))
                      return /* @__PURE__ */ m(
                        Tp,
                        {
                          pane: t,
                          pageNumber: B,
                          width: se,
                          devicePixelRatio: X,
                          active: ie.has(B),
                          textLayer: !ot || Se.has(B),
                          syncedMinHeight: (u == null ? void 0 : u.get(B)) || 0,
                          onMetrics: d,
                          cachedAspect: ye.get(B),
                          onAspectChange: He,
                          sentinelRef: Je(B),
                          regionHighlight: (Ue == null ? void 0 : Ue.box.page) === B ? Ue : null,
                          regionTargets: je.get(B),
                          hoveredRegionId: S && Ke.has(B) ? S : null,
                          onHoverRegion: P,
                          liveTranslationLayout: T == null ? void 0 : T.layoutByPage.get(B - 1),
                          liveTranslationPage: T == null ? void 0 : T.pagesByPage.get(B - 1),
                          showLiveTranslation: R,
                          liveTranslationMissing: ph(T, B - 1)
                        },
                        `${t}-${B}`
                      );
                    const ee = ye.get(B) ?? bc, ue = Math.max(120, Math.floor(se * ee)), ke = Math.max(ue, Math.ceil((u == null ? void 0 : u.get(B)) || 0));
                    return /* @__PURE__ */ m(
                      "div",
                      {
                        ref: Je(B),
                        [Ne]: B,
                        [Ie]: t,
                        [lr]: ue,
                        className: `${Lo} is-placeholder`,
                        style: {
                          width: se,
                          height: ke,
                          minHeight: ke
                        },
                        children: /* @__PURE__ */ m(
                          "div",
                          {
                            className: nr,
                            style: { width: se, height: ue },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${B}`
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
), Qs = en(Ap), Np = 2e3, _p = 6, Lp = 500, ea = "reader-react-resizing";
function Cp(e, t) {
  const n = A(null), r = A(null);
  $e(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const s = r.current;
    s == null || s.stop();
    let a = s ? { pane: s.pane, progress: s.progress, started: s.started } : null;
    if (!a) {
      const k = $p(e), S = Vt(e, k);
      if (!S) return;
      a = { pane: k, progress: S, started: performance.now() };
    }
    const { pane: i, progress: c, started: l } = a;
    let u = 0, d = null, f = e.scrollHeight, g = f, w = 0, y = l;
    const p = /* @__PURE__ */ new WeakMap(), b = typeof ResizeObserver > "u" ? null : new ResizeObserver((k) => {
      let S = !1;
      for (const P of k) {
        const T = Math.round(P.contentRect.height);
        p.has(P.target) && p.get(P.target) !== T && (S = !0), p.set(P.target, T);
      }
      S && Nt(e, c, "auto", i);
    }), v = () => {
      var k;
      d && clearTimeout(d), cancelAnimationFrame(u), b == null || b.disconnect(), e.classList.remove(ea);
      for (const S of ta) e.removeEventListener(S, v);
      ((k = r.current) == null ? void 0 : k.stop) === v && (r.current = null);
    }, h = () => {
      Nt(e, c, "auto", i);
      const k = e.scrollHeight;
      w = k === g ? w + 1 : 0, g = k;
      const S = performance.now() - y;
      w >= _p && (k !== f || S > Lp) || S > Np ? v() : u = requestAnimationFrame(h);
    };
    for (const k of ta) e.addEventListener(k, v, { passive: !0 });
    for (const k of Array.from(e.children)) b == null || b.observe(k);
    e.classList.add(ea), r.current = { ...a, stop: v }, d = setTimeout(() => {
      d = null, y = performance.now(), f = e.scrollHeight, g = f, w = 0, u = requestAnimationFrame(h);
    }, Wi);
  }, [e, t]), D(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function $p(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Ne}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Ie) || null;
  }
  return null;
}
const ta = ["wheel", "touchstart", "keydown", "pointerdown"], Dp = 3;
function wc(e, t) {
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
      if (Math.hypot(l, u) < Dp) return;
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
function Op(e) {
  D(() => {
    if (e)
      return wc(e, (t) => {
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
function Fp(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function zp(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(rn)) && ((n = e.hasAttribute) != null && n.call(e, Ie)));
}
function Bp(e, t) {
  D(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const s = o.target;
      if (!zp(s) || s.classList.contains("is-hidden")) return;
      if (n.has(s)) {
        n.delete(s);
        return;
      }
      const a = Array.from(e.querySelectorAll(`.${rn}[${Ie}]`));
      for (const i of a) {
        if (i === s || i.classList.contains("is-hidden")) continue;
        const c = Fp(s, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function Hp(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: s } = e, a = o - r;
  if (!(t > 0) || !(r > 0) || a <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, s / a));
  return { size: i, offset: c * l };
}
function Up(e, t, n, r) {
  const o = t - n, s = e.scrollWidth - e.width;
  return o <= 0 || s <= 0 ? 0 : r * s / o;
}
const na = 12;
function Uo(e) {
  return Array.from(e.querySelectorAll(`.${rn}[${Ie}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function jp(e) {
  const t = e.getBoundingClientRect();
  return Uo(e).map((n) => {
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
function Wp(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function Kp(e, t) {
  return e ? Uo(e).find((n) => n.getAttribute(Ie) === t) ?? null : null;
}
function qp({ shellEl: e }) {
  const [t, n] = N([]), r = A(0), o = _(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const a = jp(e);
      n((i) => Wp(i, a) ? i : a);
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
        for (const d of Uo(e))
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
  return s.length ? /* @__PURE__ */ m("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: s.map((a) => /* @__PURE__ */ m(Vp, { metrics: a, shellEl: e }, a.pane)) }) : null;
}
function Vp({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - na * 2), r = Hp(e, n), o = A(null);
  if (!r) return null;
  const s = (f) => {
    const g = Kp(t, e.pane);
    g && (g.scrollLeft = f);
  }, a = (f) => {
    var g, w;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (w = (g = f.currentTarget).setPointerCapture) == null || w.call(g, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const g = o.current;
    !g || g.pointerId !== f.pointerId || s(g.startScroll + Up(e, n, r.size, f.clientX - g.startX));
  }, c = (f) => {
    var g, w, y;
    ((g = o.current) == null ? void 0 : g.pointerId) === f.pointerId && (o.current = null, (y = (w = f.currentTarget).releasePointerCapture) == null || y.call(w, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const g = f.currentTarget.getBoundingClientRect(), w = f.clientX - g.left, y = e.width * 0.8;
    s(e.scrollLeft + (w < r.offset ? -y : y));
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
      style: { left: e.left + na, width: n },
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
function vc(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Xp(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function Yp({ compare: e, onDone: t }) {
  return /* @__PURE__ */ $("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ m("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ m("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var a;
      const r = n.versionId === e.readingVersionId, o = ((a = e.compared) == null ? void 0 : a.versionId) === n.versionId, s = e.loading === n.versionId;
      return /* @__PURE__ */ m("li", { children: /* @__PURE__ */ $(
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
            /* @__PURE__ */ m("span", { className: "reader-version-compare-name", children: n.name }),
            /* @__PURE__ */ m("span", { className: "reader-version-compare-time", children: vc(n.createdAt) }),
            r ? /* @__PURE__ */ m("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ m(ko, { size: 14, "aria-hidden": !0 }) : null,
            s ? /* @__PURE__ */ m(fu, { size: 14, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ m("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ $("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ $(
        Z,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ m(pi, { size: 13, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ $(
        Z,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ m(hu, { size: 13, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function ra({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = Xp(t), s = [e === "compare" ? "对比" : "正在读", r, vc(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ $("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ m("em", { children: "RetainPDF" }),
    /* @__PURE__ */ m("strong", { children: o }),
    /* @__PURE__ */ m("span", { children: s })
  ] });
}
function Jp({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = N({ source: null, translated: null });
  return $e(() => {
    if (!e) return;
    const s = () => {
      const i = e.getBoundingClientRect(), c = (l) => {
        const u = e.querySelector(`[${Ie}="${l}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: c("source"), translated: c("translated") });
    };
    s();
    const a = typeof ResizeObserver > "u" ? null : new ResizeObserver(s);
    return a == null || a.observe(e), e.querySelectorAll(`[${Ie}]`).forEach((i) => a == null ? void 0 : a.observe(i)), window.addEventListener("resize", s), e.addEventListener("scroll", s, { passive: !0 }), () => {
      a == null || a.disconnect(), window.removeEventListener("resize", s), e.removeEventListener("scroll", s);
    };
  }, [e]), /* @__PURE__ */ $("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ m("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ m(ra, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ m("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ m(ra, { role: "reading", ...n }) }) : null
  ] });
}
const Gp = () => () => {
}, oa = () => null;
function Zp({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: s = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function Qp(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function eg(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function tg(e) {
  const t = tt(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: s,
    paneComposition: a
  } = e, i = (a == null ? void 0 : a.visibleMode) ?? e.mode ?? "compare", c = (a == null ? void 0 : a.compareMode) ?? e.compareMode ?? i === "compare", l = (a == null ? void 0 : a.showSource) ?? e.showSource ?? !0, u = (a == null ? void 0 : a.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (a == null ? void 0 : a.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), g = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, w = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Nn, y = c ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", p = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, b = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), v = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, h = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, k = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, S = (t == null ? void 0 : t.compareVersion) ?? null, P = (S == null ? void 0 : S.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", T = (t == null ? void 0 : t.translatedLayout) ?? null, R = T ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", M = S ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, L = T ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, x = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), E = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), I = t == null ? void 0 : t.onPdfOutline, C = t == null ? void 0 : t.onPdfDocument, F = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), j = e.regions ?? (t == null ? void 0 : t.regions) ?? [], G = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), te = (t == null ? void 0 : t.regionHover) ?? null, [re, me] = N(null), fe = Dt(
    te ? te.subscribe : Gp,
    te ? () => te.get().itemId : oa,
    te ? () => te.get().itemId : oa
  ), Q = te ? fe : re, ge = _((z) => {
    te ? te.set(z, "pdf") : me(z);
  }, [te]), K = Zp({
    mode: i,
    compareMode: c,
    showSource: l,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), le = Number.isFinite(p) && p > 0 ? Qp(
    p,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !K.compareMode && y === "off",
    typeof document > "u" ? p * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  Cp(g, le), Bp(g, K.compareMode), Op(g);
  const [Me, pe] = N({}), U = _((z, X) => {
    pe((J) => ({ ...J, [z]: X }));
  }, []), O = [K.showSource && Me.source, K.showTranslated && Me.translated].filter((z) => !!z);
  return /* @__PURE__ */ $(xe, { children: [
    /* @__PURE__ */ $(
      "div",
      {
        ref: f,
        className: Fi,
        "data-reader-region-count": j.length,
        "data-reader-structured-region-count": j.filter(mi).length,
        "data-reader-metadata-ready": G ? "true" : "false",
        children: [
          /* @__PURE__ */ $(
            "main",
            {
              className: `${Oi} reader-mode-${K.mode}`,
              "data-reader-mode": K.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                v ? /* @__PURE__ */ m(
                  Qs,
                  {
                    pane: "source",
                    url: P,
                    preloadedFile: M,
                    userZoom: w,
                    visible: K.showSource,
                    scrollRoot: g,
                    pageWidthOverride: le,
                    spread: y,
                    rowHeights: K.compareMode ? b : void 0,
                    onMetrics: x,
                    emptyLabel: k ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: E,
                    onOutline: S ? void 0 : I,
                    onDocument: S ? void 0 : C,
                    onMissingPart: U,
                    activeRegion: F,
                    regions: (S == null ? void 0 : S.regions) ?? j,
                    readerMetadata: G,
                    hoveredRegionId: Q,
                    onHoverRegion: ge,
                    liveTranslation: d ? s : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? eg(s) : "",
                    paneAction: d && K.showTranslated ? /* @__PURE__ */ $(xe, { children: [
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
                h ? /* @__PURE__ */ m(
                  Qs,
                  {
                    pane: "translated",
                    url: R,
                    preloadedFile: L,
                    userZoom: w,
                    visible: K.showTranslated,
                    scrollRoot: g,
                    pageWidthOverride: le,
                    spread: y,
                    rowHeights: K.compareMode ? b : void 0,
                    onMetrics: x,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: E,
                    onOutline: T ? void 0 : I,
                    onDocument: T ? void 0 : C,
                    onMissingPart: U,
                    activeRegion: F,
                    regions: j,
                    readerMetadata: G,
                    hoveredRegionId: Q,
                    onHoverRegion: ge,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  T ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ m(qp, { shellEl: g }),
          S ? /* @__PURE__ */ m(Jp, { shellEl: g, left: S.left, right: S.right }) : null
        ]
      }
    ),
    O.length ? /* @__PURE__ */ $("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ m("span", { children: O.every((z) => z.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ m(Z, { variant: "ghost", size: "sm", onClick: () => O.forEach((z) => z.retry()), children: "重试" })
    ] }) : null
  ] });
}
const ng = 72, On = 1500, rg = 2e3, og = 1200;
function sg(e, t) {
  return e - t < ng;
}
function ag(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function ig(e, t) {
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
    }, g = (S) => {
      S.pointerType !== "touch" && (sg(S.clientY, d) ? s.current || (s.current = !0, i(), r(!0)) : s.current && (s.current = !1, c(On)));
    }, w = () => {
      s.current && (s.current = !1, c(On));
    }, y = (S) => {
      a.current = S.target instanceof Element && ag(S.target), a.current && (i(), r(!0));
    }, p = (S) => {
      var R;
      const P = S.relatedTarget;
      if (P instanceof Node && ((R = e.current) != null && R.contains(P))) return;
      const T = a.current;
      a.current = !1, T && !s.current && c(On);
    }, b = () => {
      s.current || (r(!0), c(On));
    }, v = () => {
      a.current = !1;
    }, h = e.current;
    return c(rg), h == null || h.addEventListener("focusin", y), h == null || h.addEventListener("focusout", p), h == null || h.addEventListener("pointerdown", v), u.addEventListener("scroll", b, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", g, { passive: !0 }), u.addEventListener("pointerleave", w), window.addEventListener("resize", f), () => {
      i(), h == null || h.removeEventListener("focusin", y), h == null || h.removeEventListener("focusout", p), h == null || h.removeEventListener("pointerdown", v), u.removeEventListener("scroll", b, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", g), u.removeEventListener("pointerleave", w), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = A(t);
  return D(() => {
    l.current !== t && (l.current = t, !s.current && (r(!0), c(og)));
  }, [t, c]), n;
}
const cg = [
  { id: "source", label: "原文", Icon: gi },
  { id: "compare", label: "对照", Icon: To },
  { id: "translated", label: "译文", Icon: yi }
];
function lg(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function ug(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function dg(e) {
  const t = tt(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: s = null,
    completion: a = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, c = s ? lg(s.state) : "", l = A(null), u = ig(l, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ $("header", { className: "reader-workspace-bar", ref: l, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ m("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ m("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ m("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ $("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ m("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: cg.map(({ id: d, label: f, Icon: g }) => {
          const w = n === d, y = ug({
            id: d,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!s
          });
          return /* @__PURE__ */ $(ir, { children: [
            /* @__PURE__ */ m(
              "button",
              {
                type: "button",
                className: `reader-workspace-tab${w ? " is-active" : ""}`,
                role: "tab",
                "aria-selected": w,
                "aria-label": f,
                title: y ? `${f} 需要文档任务` : f,
                disabled: y,
                onClick: () => o(d),
                children: /* @__PURE__ */ m(g, { ...Re, "aria-hidden": !0 })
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
                /* @__PURE__ */ m(mu, { ...Re, "aria-hidden": !0 }),
                /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: c })
              ]
            }
          ),
          s.latestPage && s.onJumpToLatest && s.latestPage !== s.currentPage ? /* @__PURE__ */ $(
            Z,
            {
              className: "reader-live-translation-toggle reader-live-jump",
              "aria-label": `跳到最新译好的第 ${s.latestPage} 页`,
              title: `跳到最新译好的第 ${s.latestPage} 页`,
              onClick: s.onJumpToLatest,
              children: [
                /* @__PURE__ */ m(pu, { ...Re, "aria-hidden": !0 }),
                /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
              ]
            }
          ) : null
        ] }) : a ? /* @__PURE__ */ m("div", { className: "reader-live-strip", children: /* @__PURE__ */ $(
          Z,
          {
            className: "reader-live-translation-toggle is-done",
            title: "翻译完成，左右对照看最终译文",
            onClick: a.onOpenCompare,
            children: [
              /* @__PURE__ */ m(gu, { ...Re, "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ m("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const kc = [];
function fg() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = kc;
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
function sa(e, t) {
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
function hg(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function mg(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function pg(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function gg(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (s) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, s), [];
    }
  }) : null;
}
function yg(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function bg(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function wg(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const fr = tn(null), Sc = tn(null);
function vg({ api: e, store: t, children: n }) {
  const r = q(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ m(fr.Provider, { value: r, children: n });
}
function nt() {
  const e = xt(fr);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const kg = () => () => {
}, aa = () => kc;
function Sg(e) {
  return Dt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function jo() {
  var t;
  const e = (t = xt(fr)) == null ? void 0 : t.store;
  return Dt((e == null ? void 0 : e.subscribe) ?? kg, (e == null ? void 0 : e.getSnapshot) ?? aa, (e == null ? void 0 : e.getSnapshot) ?? aa);
}
function Mt(e) {
  var s;
  const t = (s = xt(fr)) == null ? void 0 : s.store, n = xt(Sc);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  D(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), D(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class Tg extends ql {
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
const Eg = en(function({ extensions: t }) {
  return /* @__PURE__ */ m(xe, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ m(Tg, { id: n, children: /* @__PURE__ */ m(xg, { id: n, title: r, children: /* @__PURE__ */ m(o, {}) }) }, n)) });
});
function xg({ id: e, title: t, children: n }) {
  const r = q(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ m(Sc.Provider, { value: r, children: n });
}
function Pg({
  marks: e,
  page: t,
  height: n,
  onOpen: r
}) {
  const o = e.filter((s) => s.anchor.page === t);
  return o.length ? /* @__PURE__ */ m("div", { className: "reader-ask-marks", "aria-label": "这一页问过的地方", children: o.map((s) => {
    var i;
    const a = s.title || s.anchor.selection || s.anchor.sourceText || `第 ${t} 页`;
    return /* @__PURE__ */ m(
      Z,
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
const Xt = "draft";
function Fn(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function Jr(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Mg({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = N([]), [s, a] = N(null), [i, c] = N(null), [l, u] = N(""), [d, f] = N({ status: "loading", message: "" }), [g, w] = N(0), y = _(() => w((L) => L + 1), []), p = A(t);
  p.current = t;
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
  }, [e, t, n, g]);
  const v = (L) => {
    throw u(L instanceof Error ? L.message : String(L)), L;
  }, h = _(async (L, x, E) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const I = await e.create({ documentId: t, anchor: L, body: x, ...E ? { source: E } : {} }).catch(v);
    return p.current === t && o((C) => Fn([...C.filter((F) => F.id !== I.id), I])), I;
  }, [e, t]), k = _(async (L, x) => {
    if (!e) return null;
    u("");
    const E = await e.update(t, L, { body: x }).catch(v);
    return p.current === t && o((I) => Fn(I.map((C) => C.id === E.id ? E : C))), E;
  }, [e, t]), S = _(async (L, x) => {
    if (e) {
      if (L === Xt) {
        if (!i) return;
        const E = await h(i, x);
        c(null), a({ id: E.id, editing: !1 });
        return;
      }
      await k(L, x), a({ id: L, editing: !1 });
    }
  }, [e, i, h, k]), P = _(async (L) => {
    if (L === Xt) {
      c(null), a(null);
      return;
    }
    e && (u(""), await e.remove(t, L).catch(v), o((x) => x.filter((E) => E.id !== L)), a((x) => (x == null ? void 0 : x.id) === L ? null : x));
  }, [e, t]), T = _(async (L, x) => {
    const E = b.current.find((C) => C.id === L);
    if (!e || !E) return;
    const I = (C) => o((F) => Fn(F.map((j) => j.id === L ? { ...j, anchor: C } : j)));
    u(""), I(x);
    try {
      await e.update(t, L, { anchor: x });
    } catch (C) {
      if (p.current !== t) return;
      I(E.anchor), u(`便签没挪成：${C instanceof Error ? C.message : String(C)}`);
    }
  }, [e, t]), R = _((L) => {
    c(L), a({ id: Xt, editing: !0 });
  }, []), M = _(() => {
    a(null), c(null);
  }, []);
  return q(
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
      startDraft: R,
      close: M
    }),
    [e, r, s, i, l, d, y, h, S, k, T, P, R, M]
  );
}
const Rg = "retainpdf:reader:favorites:v1:", Ig = 500, Wo = 2e3;
function Ko() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Tc(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Rg}${t}` : "";
}
function Ag(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, Wo), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function bn(e, t = Ko()) {
  const n = Tc(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), s = [];
    for (const a of Array.isArray(r) ? r : []) {
      const i = Ag(a);
      i && !o.has(i.id) && (o.add(i.id), s.push(i));
    }
    return s;
  } catch {
    return [];
  }
}
const Gr = /* @__PURE__ */ new Set();
function Ng(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Gr.add(n), () => {
    Gr.delete(n);
  };
}
function Ec(e, t, n) {
  const r = Tc(e), o = t.slice(0, Ig);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...Gr]) s(e);
  return o;
}
function _g(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, Wo);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function Lg(e, t, { storage: n = Ko(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = $g } = {}) {
  const s = bn(e, n), a = `${t.text || ""}`.trim().slice(0, Wo), i = Math.floor(Number(t.page));
  return !a || !Number.isFinite(i) || i < 1 || _g(s, a, i) ? s : Ec(e, [{ id: o(), text: a, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...s], n);
}
function Cg(e, t, n = Ko()) {
  return Ec(e, bn(e, n).filter((r) => r.id !== t), n);
}
function $g() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function Dg(e) {
  const [t, n] = N(() => bn(e));
  D(() => (n(bn(e)), Ng(e, () => n(bn(e)))), [e]);
  const r = _(
    (s) => n(Lg(e, s)),
    [e]
  ), o = _((s) => n(Cg(e, s)), [e]);
  return { favorites: t, add: r, remove: o };
}
const zn = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function Og(e, t) {
  const [n, r] = N([]), [o, s] = N(""), [a, i] = N({ status: "loading", message: "" }), [c, l] = N(0), u = _(() => l((w) => w + 1), []), d = A(0);
  D(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let w = !1;
    return e.list(t).then(
      (y) => {
        w || (r(y), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (y) => {
        if (w) return;
        const p = (y == null ? void 0 : y.status) === 404;
        i(p ? { status: "ready", message: "" } : { status: "failed", message: zn(y) }), p || s(`高亮没读出来：${zn(y)}`);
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
    const y = { ...w, id: `pending-${d.current}`, createdAt: "" };
    r((p) => [...p, y]);
    try {
      const p = await e.create(t, w);
      return r((b) => b.map((v) => v.id === y.id ? p : v)), p;
    } catch (p) {
      return r((b) => b.filter((v) => v.id !== y.id)), s(zn(p)), null;
    }
  }, [e, t]), g = _(async (w) => {
    if (!e || !t || w.startsWith("pending-")) return !1;
    let y;
    r((p) => (y = p.find((b) => b.id === w), p.filter((b) => b.id !== w)));
    try {
      return await e.remove(t, w), !0;
    } catch (p) {
      return (p == null ? void 0 : p.missing) === "highlight" ? !0 : (y && r((b) => [...b, y]), s(zn(p)), !1);
    }
  }, [e, t]);
  return q(() => ({ highlights: n, add: f, remove: g, error: o, load: a, reload: u }), [n, f, g, o, a, u]);
}
const wn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function xc(e, t) {
  const n = wn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === wn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function Pc(e) {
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
function Fg({ highlights: e, notes: t, favorites: n = [] }) {
  var a;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && xc(u, i)) ?? null;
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
function lT(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const s = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((a) => s.includes(a));
  });
}
function zg(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function Bg(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function uT(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of zg(e)) {
    n.push(`## 第 ${r} 页`);
    for (const s of o) n.push(Bg(s));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const dT = "page", Hg = "retainpdf:reader:annotation-draft:v1:", ia = /* @__PURE__ */ new Map();
function Ug(e) {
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
function jg(e) {
  const t = ia.get(e);
  if (t) return t;
  const n = `${Hg}${e}:`, r = e ? Ug(n) : /* @__PURE__ */ new Map(), o = {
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
  return ia.set(e, o), o;
}
const xr = (e, t) => e.trim() === t.trim();
function Wg({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: s, updateBody: a, removeNote: i }) {
  const [c, l] = N({}), [u, d] = N({}), f = jg(e), g = A({ documentId: e, annotations: n, notesLoad: r });
  g.current = { documentId: e, annotations: n, notesLoad: r };
  const w = A(/* @__PURE__ */ new Map()), y = A(/* @__PURE__ */ new Map()), p = A(/* @__PURE__ */ new Map()), b = A(/* @__PURE__ */ new Set()), v = _((P) => {
    const { key: T } = P, R = () => y.current.has(T) ? y.current.get(T) : (g.current.annotations.find((E) => E.key === T) ?? P).note, M = async () => {
      const E = f.get(T);
      if (!E || b.current.has(T)) return;
      const I = R(), C = (I == null ? void 0 : I.body) ?? "";
      let F = E.text.trim(), j = !1;
      if (!(xr(F, E.base) && !p.current.has(T)) && !xr(F, C)) {
        if (C.trim() && !xr(C, E.base) && C.trim() !== p.current.get(T) && (F = F ? `${C.trim()}

${F}` : C.trim(), j = !0), I)
          F ? y.current.set(T, await a(I.id, F)) : P.highlight && (await i(I), y.current.set(T, null));
        else if (F && P.highlight) {
          const { status: re } = g.current.notesLoad;
          if (g.current.documentId === e && re !== "ready") throw new Error(re === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          y.current.set(T, await s(Pc(P.highlight), F));
        }
        p.current.set(T, F);
      }
      const te = f.get(T);
      te && te.text !== E.text ? f.set(T, { text: j ? `${F}

${te.text}` : te.text, base: F }) : f.set(T, null), j && d((re) => ({ ...re, [T]: (re[T] ?? 0) + 1 }));
    }, L = (w.current.get(T) ?? Promise.resolve()).catch(() => {
    }).then(M).then(
      () => l((E) => {
        if (!(T in E)) return E;
        const { [T]: I, ...C } = E;
        return C;
      }),
      (E) => {
        throw l((I) => ({ ...I, [T]: E instanceof Error ? E.message : String(E) })), E;
      }
    );
    w.current.set(T, L);
    const x = () => {
      w.current.get(T) === L && (w.current.delete(T), y.current.delete(T));
    };
    return L.then(x, x), L;
  }, [e, f, s, a, i]), h = _(async (P) => {
    b.current.add(P.key);
    const T = w.current.get(P.key);
    if (!T) return P.note;
    let R = P.note;
    return await T.catch(() => {
    }).then(() => {
      y.current.has(P.key) && (R = y.current.get(P.key));
    }), R;
  }, []), k = _((P, T) => {
    if (!T) {
      b.current.delete(P);
      return;
    }
    f.set(P, null), l(({ [P]: R, ...M }) => M);
  }, [f]), S = t && o && r.status === "ready";
  return D(() => {
    if (S)
      for (const P of f.keys()) {
        const T = g.current.annotations.find((R) => R.key === P);
        T && v(T).catch(() => {
        });
      }
  }, [S, f]), q(() => ({ drafts: f, failures: c, merges: u, flush: v, close: h, closed: k }), [f, c, u, v, h, k]);
}
const Kg = 6e3;
function qg(e) {
  const [t, n] = N(null), r = A(0), o = A(e);
  o.current = e, D(() => n(null), [e]), D(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), Kg);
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
const qo = "annotations", Mc = tn(null);
function Vo() {
  const e = xt(Mc);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function Vg() {
  var e;
  try {
    const t = et();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function Xg({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r } = nt(), o = q(Vg, []), s = Og(o.highlights, t), a = Mg({ port: o.notes, documentId: t, resetKey: n }), { favorites: i, add: c, remove: l } = Dg(n), u = q(
    () => Fg({ highlights: s.highlights, notes: a.notes, favorites: i }),
    [s.highlights, a.notes, i]
  ), d = A(0), f = A({}), [g, w] = N(null), [y, p] = N(null), { removed: b, offerUndo: v, undo: h } = qg(n), [k, S] = N("");
  D(() => {
    w(null), p(null), S("");
  }, [n]), D(() => {
    if (!k) return;
    const K = setTimeout(() => S(""), 4e3);
    return () => clearTimeout(K);
  }, [k]);
  const P = _((K, ne) => {
    d.current += 1, w({ key: K, from: ne, serial: d.current });
  }, []), T = _((K) => {
    const ne = `highlight:${K.id}`;
    p(ne), P(ne, "page"), r(qo);
  }, [r, P]), R = !!(o.notes && t), { create: M, updateBody: L, remove: x } = a, E = _(async (K) => {
    await x(K.id);
    const ne = s.highlights.some((le) => xc(K, le)) ? "批注" : "笔记";
    v(ne, async () => {
      await M(K.anchor, K.body, K.source);
    });
  }, [s.highlights, x, M, v]), I = Wg({
    documentId: t,
    canWrite: R,
    annotations: u,
    notesLoad: a.load,
    highlightsReady: s.load.status === "ready",
    create: M,
    updateBody: L,
    removeNote: E
  }), { add: C, remove: F } = s, { drafts: j, close: G, closed: te } = I, re = _(async (K) => {
    var U;
    const { key: ne, highlight: le, favorite: Me } = K;
    if (Me) {
      l(Me.id), v("收藏", async () => c(Me));
      return;
    }
    let pe = !1;
    try {
      const O = await G(K);
      if (!le) {
        O && await E(O), pe = !0;
        return;
      }
      const z = ((U = j.get(ne)) == null ? void 0 : U.text.trim()) || (O == null ? void 0 : O.body) || "";
      O && await x(O.id);
      const X = (O == null ? void 0 : O.anchor) ?? Pc(le);
      pe = await F(le.id);
      let J = !pe;
      if (!pe && !O) return;
      v(pe ? "高亮" : "批注", async () => {
        const { id: se, createdAt: ye, ...de } = le;
        if (!J && !await C(de)) throw new Error("高亮没存成");
        J = !0, z && await M(X, z, O == null ? void 0 : O.source);
      });
    } catch (O) {
      throw S(`没删成：${O instanceof Error ? O.message : String(O)}`), O;
    } finally {
      te(ne, pe);
    }
  }, [l, c, E, F, x, C, M, v, j, G, te]), me = _(async (K) => {
    const ne = u.find(({ note: le }) => (le == null ? void 0 : le.id) === K);
    ne != null && ne.note ? ne.highlight ? await E(ne.note) : await re(ne) : await x(K);
  }, [u, x, E, re]), fe = q(() => ({ ...a, remove: me }), [a, me]), Q = !!(o.highlights && t), ge = q(
    () => ({ canHighlight: Q, canWrite: R, highlights: s, notes: fe, annotations: u, focus: g, point: P, editing: y, setEditing: p, annotate: T, saver: I, remove: re, removed: b, undo: h, problem: k, bridge: f }),
    [Q, R, s, fe, u, g, P, y, T, I, re, b, h, k]
  );
  return /* @__PURE__ */ m(Mc.Provider, { value: ge, children: e });
}
const Yg = en(function({ extensions: t }) {
  return /* @__PURE__ */ m(Xg, { children: /* @__PURE__ */ m(Eg, { extensions: t }) });
});
let Bn = null;
function Jg() {
  return Bn || (Bn = import("marked").catch((e) => {
    throw Bn = null, e;
  })), Bn;
}
function Gg(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function Zg(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, Gg(o.content), o.content.querySelectorAll("img[src]").forEach((s) => {
    var c;
    const a = s.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, a)) || a;
    s.setAttribute("data-reader-md-src", i), s.setAttribute("loading", "lazy"), s.setAttribute("decoding", "async"), s.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
const Qg = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function ey(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(Qg, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function ty({ body: e, onCite: t }) {
  const n = A(null);
  return D(() => {
    const r = n.current;
    if (!r) return;
    let o = !0;
    return r.textContent = e, (async () => {
      try {
        const { marked: s } = await Jg(), { text: a, slots: i } = Ei(ey(e), { bareLatex: !0 }), c = String(s.parse(a, { async: !1 })), l = i.length ? await xi(c, i) : c;
        o && Zg(r, l, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e]), /* @__PURE__ */ m(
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
function Rc({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: s }) {
  const a = (e == null ? void 0 : e.id) ?? Xt, [i, c] = N((e == null ? void 0 : e.body) ?? ""), [l, u] = N(!1);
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
      "aria-label": e ? `笔记：${Jr(e.body)}` : "记一笔",
      onPointerDown: (f) => f.stopPropagation(),
      onKeyDown: (f) => {
        f.key === "Escape" && (f.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ $("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ m(Eo, { size: 13, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ m(Z, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ m(bt, { size: 13, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ $("form", { className: "reader-note-edit", onSubmit: (f) => {
          f.preventDefault(), i.trim() && d(() => r.save(a, i.trim()));
        }, children: [
          /* @__PURE__ */ m(
            Mo,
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
            /* @__PURE__ */ m(Z, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: a, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ m(Z, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ $(xe, { children: [
          /* @__PURE__ */ m(ty, { body: e.body, onCite: s }),
          /* @__PURE__ */ $("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ $(Z, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ m(yu, { size: 13, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ m("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ m(Z, { className: "reader-note-icon", disabled: l, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ m(cr, { size: 13, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m(Z, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ m(bu, { size: 13, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ m("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function ny({ notes: e, page: t, height: n, onBack: r, onCite: o, pane: s, single: a = !0 }) {
  const i = (f) => f.page === t && (a || !s || s === f.pane), c = e.notes.filter((f) => i(f.anchor)), l = e.draft && i(e.draft) ? e.draft : null;
  if (!c.length && !l) return null;
  const u = (f) => {
    var g;
    return Math.round((((g = f.point) == null ? void 0 : g.y) ?? 0.04) * n);
  }, d = [
    ...c.map((f) => ({ note: f, anchor: f.anchor, id: f.id })),
    ...l ? [{ note: null, anchor: l, id: Xt }] : []
  ];
  return /* @__PURE__ */ m("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: d.map(({ note: f, anchor: g, id: w }) => {
    var p, b;
    const y = ((p = e.open) == null ? void 0 : p.id) === w;
    return /* @__PURE__ */ $("div", { className: "reader-note-pin-slot", style: { top: u(g) }, "data-open": y ? "true" : void 0, children: [
      /* @__PURE__ */ m(
        Z,
        {
          className: "reader-note-pin",
          "data-draft": f ? void 0 : "true",
          "aria-expanded": y,
          "aria-label": f ? `笔记：${Jr(f.body)}` : "正在记的这一笔",
          title: f ? Jr(f.body, 80) : "正在记的这一笔",
          onPointerDown: (v) => v.stopPropagation(),
          onClick: () => y ? e.close() : e.setOpen({ id: w, editing: !f }),
          children: /* @__PURE__ */ m(Eo, { size: 12, "aria-hidden": !0 })
        }
      ),
      y ? /* @__PURE__ */ m(Rc, { note: f, anchor: g, editing: ((b = e.open) == null ? void 0 : b.editing) ?? !1, notes: e, onBack: r, onCite: o ?? void 0 }) : null
    ] }, w);
  }) });
}
function Ic([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function ry(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function Ac(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => Ic(o, t));
}
function oy(e, t, n = 0.06) {
  var w, y;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (w = e.sentenceBoxes) != null && w.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, s = r.map((p) => p[3] - p[1]).sort((p, b) => p - b), a = (y = e.sentenceBoxes) != null && y.length ? s[Math.floor(s.length / 2)] : 0;
  let i = Math.min(...r.map((p) => p[1])) - a * 2, c = Math.max(...r.map((p) => p[3])) + a * 2;
  o && (i = Math.max(i, o[1]), c = Math.min(c, o[3]));
  const l = Math.min(...r.map((p) => p[0]), (o == null ? void 0 : o[0]) ?? 1 / 0), u = Math.max(...r.map((p) => p[2]), (o == null ? void 0 : o[2]) ?? -1 / 0);
  if (i /= t.height, c /= t.height, c - i < n) {
    const p = (n - (c - i)) / 2;
    i = Math.max(0, i - p), c = Math.min(1, c + p);
  }
  const d = 0.015, f = Math.max(0, l / t.width - d), g = Math.max(0, i - d);
  return { left: f, top: g, width: Math.min(1, u / t.width + d) - f, height: Math.min(1, c + d) - g };
}
function sy(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const ay = 4200, iy = 314, cy = 1.1;
function ly(e) {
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
function uy({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = N(null);
  D(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const s = r ? oy(t, r) : null;
  if (!t.page || !s || !r) return null;
  const a = Math.min(iy, Math.round(s.width * r.width * cy));
  return /* @__PURE__ */ $("div", { className: "reader-cite-preview", style: { width: a }, children: [
    /* @__PURE__ */ m(_n, { pdf: e, page: t.page, region: s, cssWidth: a, label: `第 ${t.page} 页上的出处` }),
    Ac(t, r).map((i, c) => /* @__PURE__ */ m("span", { className: "reader-cite-preview-box", style: sy(i, s) }, c))
  ] });
}
function dy({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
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
function fy({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: s, visibleMode: a = "source" }) {
  const i = A(/* @__PURE__ */ new Map()), [c, l] = N(null), u = (e == null ? void 0 : e.citations) ?? null, d = A(/* @__PURE__ */ new Map()), f = A(() => null);
  f.current = (v) => {
    var k, S;
    const h = v.itemId ? n.find((P) => P.itemId === v.itemId) : null;
    return ((k = lt(h, r, "source")) == null ? void 0 : k.pageSize) ?? ((S = r == null ? void 0 : r.source) == null ? void 0 : S.pages.find((P) => P.page === v.page)) ?? null;
  };
  const g = A(() => null);
  g.current = (v, h) => {
    const k = v.itemId ? n.find((T) => T.itemId === v.itemId) : null, S = lt(k, r, "translated"), P = S && S.box.page === h ? ut(S, 1, 1) : null;
    return P ? [P] : null;
  };
  const w = _(async (v) => {
    const h = f.current(v);
    if (h || !v.page || !s) return h;
    const k = v.page;
    return d.current.has(k) || d.current.set(k, s.getPage(k).then((S) => S.getViewport({ scale: 1 }), () => null)), d.current.get(k);
  }, [s]);
  D(() => {
    if (!c) return;
    const v = setTimeout(() => l(null), ay);
    return () => clearTimeout(v);
  }, [c]), D(() => {
    i.current.clear(), d.current.clear();
  }, [t, s]);
  const y = _((v) => {
    const h = ry(v, a);
    if (!h) return;
    const { pane: k, page: S } = h;
    o(S, k, "出处");
    const P = Date.now();
    if (k === "translated") {
      const T = g.current(v, S);
      T ? l({ pane: k, page: S, boxes: T, serial: P }) : w(v).then((R) => l({ pane: k, page: S, boxes: R && v.blockBox ? [Ic(v.blockBox, R)] : [], serial: P }));
      return;
    }
    w(v).then((T) => l({ pane: k, page: S, boxes: Ac(v, T), serial: P }));
  }, [o, w, a]), p = _(async (v) => {
    let h = i.current.get(v);
    !h && u && t && ([h] = await u(t, [v]).catch(() => []), h && i.current.set(v, h)), h && y(h);
  }, [u, t, y]);
  return { citations: q(() => u && t ? {
    resolve: async (v) => {
      const h = await u(t, v);
      for (const k of h) i.current.set(k.ref, k);
      return h.map(ly);
    },
    open: (v) => {
      const h = i.current.get(v.ref);
      h && y(h);
    },
    preview: s ? (v) => {
      const h = i.current.get(v.ref);
      return h != null && h.page ? /* @__PURE__ */ m(uy, { pdf: s, citation: h, sizeOf: w }) : null;
    } : void 0
  } : void 0, [u, t, y, s, w]), flash: c, openRef: u && t ? p : null };
}
const hy = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, ca = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function my(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(hy, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, s) => `${o ? `${o} ` : ""}${s}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => py(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function py(e) {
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
    t += ca.test(o) || ca.test(s) ? r : ` ${r}`;
  }
  return t;
}
const gy = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function la(e) {
  return gy.test(e);
}
function yy(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function by(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (la(c.text) || yy(c.text));
  };
  if (!r(t)) return null;
  let o = t, s = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(s + 1); ) s += 1;
  let a = !1;
  for (let i = o; i <= s; i += 1) la(e[i].text) && (a = !0);
  if (!a) return null;
  for (; o < s && !e[o].text.trim(); ) o += 1;
  for (; s > o && !e[s].text.trim(); ) s -= 1;
  return [o, s];
}
function wy(e) {
  const t = e.filter((s) => s.right - s.left > 0.5 && s.bottom - s.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((s, a) => (s.top + s.bottom) / 2 - (a.top + a.bottom) / 2), r = [];
  for (const s of n) {
    const a = r.at(-1), i = a ? ua(a) : null;
    i && vy(i, s) >= 0.5 * Math.min(i.bottom - i.top, s.bottom - s.top) ? a.push(s) : r.push([s]);
  }
  const o = [];
  for (const s of r) {
    const a = ua(s), i = a.bottom - a.top, c = [...s].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: a.top, right: u.right, bottom: a.bottom });
    l && o.push(l);
  }
  return o;
}
function ua(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function vy(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const Zr = ".textLayer, .reader-layout-page, .reader-html-page", Hn = ".reader-layout-page", da = "svg.reader-layout-math";
function Qr(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function ky(e) {
  var t, n;
  return ((t = Qr(e.startContainer)) == null ? void 0 : t.closest(Zr)) ?? ((n = Qr(e.endContainer)) == null ? void 0 : n.closest(Zr)) ?? null;
}
const Sy = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, Ty = /^[\p{Script=Latin}\p{N}(\[$]/u;
function Ey(e, t) {
  var a, i, c;
  let n = "", r = null, o = null, s = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${da}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, g;
    if (l.matches(da))
      u = `$${l.getAttribute("data-tex") || ""}$`, g = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const y = l.textContent || "", p = l.firstChild;
      let b = 0, v = y.length;
      p && p === e.startContainer && (b = e.startOffset), p && p === e.endContainer && (v = e.endOffset), u = y.slice(b, v), g = l.getAttribute("y");
      let h = 0;
      try {
        h = ((a = l.getComputedTextLength) == null ? void 0 : a.call(l)) || 0;
      } catch {
        h = 0;
      }
      f = d + h, b > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const w = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && w !== o) n += `

`;
    else if (r !== null && g !== r) n += `
`;
    else if (n && Number.isFinite(s) && Number.isFinite(d)) {
      const y = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - s > y * 0.2 && Sy.test(n) && Ty.test(u) && (n += " ");
    }
    n += u, r = g, o = w, s = f;
  }
  return n;
}
function xy(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = Qr(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(Hn)) ?? (n != null && n.querySelector(Hn) ? n : null);
  if (r) {
    const o = r.matches(Hn) ? [r] : [...r.querySelectorAll(Hn)].filter((s) => t.intersectsNode(s));
    if (o.length) return o.map((s) => Ey(t, s)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Nc(e) {
  return my(xy(e));
}
const Py = 4e3;
function My(e, t, n) {
  if (e.length) {
    const o = Kh(e, n), s = o ? rc(e).find((a) => a.id === o) : null;
    if (s) return s.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function fa(e) {
  var s, a;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((a = (s = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : s.closest) == null ? void 0 : a.call(s, `[${Ne}]`)) ?? null;
  return r ? { text: Nc(e).slice(0, Py), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function _c(e, t, n, r, o) {
  let s = null, a = 0.15;
  for (const i of e) {
    const c = lt(i, t, n);
    if (!c || c.box.page !== r) continue;
    const l = ut(c, 1, 1);
    if (!l) continue;
    const u = o.y < l.top ? l.top - o.y : o.y > l.top + l.height ? o.y - l.top - l.height : 0, d = o.x < l.left ? l.left - o.x : o.x > l.left + l.width ? o.x - l.left - l.width : 0, f = u + d * 0.25;
    (f < a || f === 0 && s === null) && (s = i, a = f);
  }
  return s;
}
function Ry({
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
  const c = Number(e.getAttribute(Ne)) || 0;
  if (c < 1) return null;
  const l = e.getAttribute(Ie) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, g = (r ? s.find((w) => w.itemId === r) ?? null : null) ?? (d ? _c(s, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (g == null ? void 0 : g.itemId) ?? null,
    selection: o,
    sourceText: `${(g == null ? void 0 : g.source.text) || (g == null ? void 0 : g.markdown) || ""}`.trim(),
    translatedText: `${(g == null ? void 0 : g.translatedBlockText) || (g == null ? void 0 : g.translated.text) || ""}`.trim(),
    section: My(a, s, (g == null ? void 0 : g.source.page) ?? c),
    point: d
  };
}
const Iy = 50, eo = 1, Ay = 200;
function Ny(e, t) {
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
function ha(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function ma(e, t, n) {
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
const _y = 8;
function pa(e, t) {
  const n = ha(e), r = ha(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const s = ma(n.chars, r, !1), a = ma(n.chars, r, !0), i = Math.min(_y, r.length), c = s.length >= i, l = a.length >= i;
  return c && l && a.start >= s.start ? [n.at[s.start], n.at[a.end - 1] + 1] : c ? [n.at[s.start], e.length] : l ? [0, n.at[a.end - 1] + 1] : null;
}
function ga(e, t, n) {
  const r = e.filter((o) => {
    const s = o[n];
    return s && s[1] > t[0] && s[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function Ly(e, t, n, r, o, s = 0) {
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
    for (const [d, f, g, w] of u.boxes) {
      const y = i < f ? f - i : i > w ? i - w : 0, p = a < d ? d - a : a > g ? a - g : 0, b = y * 4 + p;
      (!c || b < c.distance) && (c = { index: u.index, distance: b });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function Cy(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - eo), s = Math.min(r, n[1] + eo);
  if (o <= 1 && s >= r) return e;
  const a = t[o - 1], i = t[s - 1], c = e.sourceText.slice(a.source[0], i.source[1]).trim(), l = a.translated && i.translated && e.translatedText ? e.translatedText.slice(a.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: s, count: r } };
}
function $y(e, t, n) {
  if (e.selection) {
    const a = pa(e.sourceText, e.selection);
    if (a) return ga(t, a, "source");
    const i = t.every((c) => c.translated) ? pa(e.translatedText, e.selection) : null;
    return i ? ga(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), s = Ly(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return s ? [s, s] : null;
}
const Dy = 1200;
function Oy(e, t, n = Dy) {
  return Promise.race([Fy(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function Fy(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < Ay) return e;
  const s = r.find((a) => a.itemId === e.itemId);
  if (!s || mi(s)) return e;
  try {
    const [a] = await t(n, [e.itemId]), i = a != null && a.found ? a.sentenceCount ?? 0 : 0;
    if (i < 2 + eo || i > Iy || a.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (w, y) => `${e.itemId}#${y + 1}`), l = Ny(await t(n, c), i);
    if (!l.length) return e;
    const u = a.translatedText === e.translatedText ? l : l.map((w) => ({ ...w, translated: null })), d = lt(s, o, e.pane), f = d ? ut(d, 1, 1) : null, g = $y(e, u, { blockBox: a.blockBox ?? null, rect: f });
    return g ? Cy(e, u, g) : e;
  } catch {
    return e;
  }
}
function zy(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Ne}]`);
    if (!o) continue;
    const s = Number(o.getAttribute(Ne)) || 0, i = (o.closest(`[${Ie}]`) ?? o).getAttribute(Ie) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (s && c) return { page: s, pane: i, canvas: c, slot: o };
  }
  return null;
}
function By({ onDone: e, onCancel: t }) {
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
      return zy(c, l);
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
        const d = ap(l.canvas.getBoundingClientRect(), u, { x: c.clientX, y: c.clientY });
        d && e({ page: l.page, pane: l.pane, region: d, canvas: l.canvas, point: { x: u.x, y: u.y, target: l.slot } });
      },
      children: [
        /* @__PURE__ */ m("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ m("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const ya = 5e4, Hy = 2e4;
function Pr(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function fT(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function Uy(e, t = null) {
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
function jy(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function Lc(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function hT(e, t) {
  var r;
  const n = Lc(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function mT(e) {
  var o, s;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((s = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : s.trim()) || null;
}
function Wy(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((s) => s.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Ky(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Ky(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function qy(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const s = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const a = Wy(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: jy(o.selection, n),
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
function Vy(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, s = (o == null ? void 0 : o.document_id) || t || null, a = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: s, session_id: a }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: Pr(e.question.text, ya), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: Pr(e.answer.text, ya),
      thought: e.answer.thought ? Pr(e.answer.thought, Hy) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function Xy(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function Yy(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function Jy(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function Gy(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const Zy = 50, Cc = 2, Mr = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function Qy() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function ba(e) {
  var n, r, o, s;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((s = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : s.reason) || (e instanceof Error ? e.message : "")}`;
}
function eb({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [s, a] = N(!1), [i, c] = N(Mr), [l, u] = N(!1), [d, f] = N(""), [g, w] = N("idle"), [y, p] = N(null), [b, v] = N(0), [h, k] = N([]), S = _((z) => {
    p(z), k([]);
  }, []), P = _((z) => k((X) => [...X, z].slice(-Cc)), []), [T, R] = N(() => /* @__PURE__ */ new Map()), M = A(/* @__PURE__ */ new Set()), L = A(/* @__PURE__ */ new Map()), x = (z) => {
    if (!z) return null;
    const X = L.current.get(z);
    return X || (E.current.records.some((J) => J.message_id === z) ? z : null);
  }, E = A(i);
  E.current = i;
  const I = A(t);
  I.current = t;
  const C = A(0), F = _(async (z, X, J, se = []) => {
    if (!r) return;
    const ye = await r.messages(z.conversation_id, { limit: Zy, ...J ? { beforeSeq: J } : {} }), de = [...ye.messages, ...se];
    C.current += 1;
    const ae = {
      conversation: z,
      main: X ?? z,
      records: de,
      compactions: ye.compactions || [],
      hasMore: ye.has_more,
      key: `${z.conversation_id}:${C.current}`,
      initial: qy(de, ye.compactions || [], I.current.documentId)
    };
    E.current = ae, c(ae);
  }, [r]), j = _(async () => {
    a(!0);
    const z = E.current.conversation;
    if (!(!r || (z == null ? void 0 : z.kind) === "main" && z.status !== "archived")) {
      u(!0), f("");
      try {
        const X = await r.main(I.current.documentId || void 0);
        await F(X, X);
      } catch (X) {
        f(X instanceof Error ? X.message : String(X));
      } finally {
        u(!1);
      }
    }
  }, [r, F]), G = _((z) => {
    S(z), j();
  }, [j]), te = A(t.documentId);
  D(() => {
    te.current !== t.documentId && (te.current = t.documentId, E.current = Mr, c(Mr), S(null), R(/* @__PURE__ */ new Map()), L.current.clear(), s && j());
  }, [t.documentId, s, j]);
  const re = _(async () => {
    const z = E.current, X = z.records[0];
    if (!(!z.conversation || !X || !z.hasMore)) {
      u(!0);
      try {
        await F(z.conversation, z.main, X.seq, z.records);
      } finally {
        u(!1);
      }
    }
  }, [F]), me = _(async (z) => {
    const X = () => E.current.records.some((J) => J.message_id === z);
    for (let J = 0; J < 20 && !X() && E.current.hasMore; J += 1) await re();
    for (const [J, se] of L.current) if (se === z) return J;
    return X() ? z : null;
  }, [re]), fe = _(async (z) => {
    const J = E.current.conversation;
    if (!r || !J) return;
    for (const ie of z.memoryIds) M.current.add(ie);
    let se = z.memoryIds;
    if (!se.length && o && z.startedAt) {
      const ie = Yy(
        await o.list({ source_conversation_id: J.conversation_id, created_after: Xy(z.startedAt) }).catch(() => []),
        M.current
      );
      for (const V of ie) M.current.add(V.id);
      se = ie.map((V) => V.id);
      const H = z.answerId;
      ie.length && H && R((V) => new Map(V).set(H, ie));
    }
    const ye = Vy({ ...z, memoryIds: se }, I.current.documentId, Qy(), x(z.editedFrom));
    let de;
    try {
      de = await r.append(J.conversation_id, ye);
    } catch (ie) {
      if (J.kind !== "side" || !/ask_conversation_not_open/.test(ba(ie))) throw ie;
      await r.reopen(J.conversation_id), de = await r.append(J.conversation_id, ye);
    }
    const [ae, he] = de.messages;
    z.questionId && ae && L.current.set(z.questionId, ae.message_id), z.answerId && he && L.current.set(z.answerId, he.message_id), c((ie) => {
      var H;
      return ((H = ie.conversation) == null ? void 0 : H.conversation_id) === J.conversation_id ? { ...ie, conversation: de.conversation, records: [...ie.records, ...de.messages] } : ie;
    }), n == null || n(de.messages), de.compaction_due && J.kind === "main" && r.compact(J.conversation_id).then(() => v((ie) => ie + 1), () => {
    });
  }, [r, o, n]), Q = _(async (z) => {
    const X = E.current.conversation, J = x(z);
    if (!r || !X || !J) return null;
    try {
      await r.supersede(X.conversation_id, J);
    } catch (de) {
      if (!/ask_message_superseded/.test(ba(de))) throw de;
    }
    const se = E.current.records.find((de) => de.message_id === J), ye = E.current.records.findIndex((de) => de.message_id === J);
    return c((de) => ({ ...de, records: de.records.map((ae, he) => he >= ye && ye >= 0 && !ae.superseded_at ? { ...ae, superseded_at: "now" } : ae) })), (se == null ? void 0 : se.selection) ?? null;
  }, [r]), ge = _((z) => {
    fe(z).catch((X) => f(`这一轮没存上：${X instanceof Error ? X.message : String(X)}`));
  }, [fe]), K = _(async (z) => {
    var se;
    const X = E.current, J = X.main;
    if (!(!r || !J || ((se = X.conversation) == null ? void 0 : se.kind) !== "main")) {
      f("");
      try {
        const ye = Jy(X.records, z), de = await r.fork({
          parent_id: J.conversation_id,
          ...ye ? { forked_from_message_id: ye } : {},
          title: Gy(z.text),
          ...I.current.documentId ? { document_id: I.current.documentId } : {}
        });
        await F(de, J);
      } catch (ye) {
        f(`开不了副对话：${ye instanceof Error ? ye.message : String(ye)}`);
      }
    }
  }, [r, F]), ne = _(async (z) => {
    const X = E.current.main;
    if (r)
      try {
        await F(await r.get(z), X);
      } catch (J) {
        f(`打不开副对话：${J instanceof Error ? J.message : String(J)}`);
      }
  }, [r, F]), le = _(async () => {
    const z = E.current.main;
    z && await F(z, z).catch(() => {
    });
  }, [F]), Me = _(async () => {
    const z = E.current.conversation;
    if (!(!r || (z == null ? void 0 : z.kind) !== "side")) {
      w("busy");
      try {
        await r.close(z.conversation_id), w("idle"), await le();
      } catch {
        w("failed");
      }
    }
  }, [r, le]), pe = _(async () => r != null && r.archived ? r.archived(I.current.documentId) : [], [r]), U = _(async (z) => {
    f(""), S(null);
    try {
      await F(z, E.current.main);
    } catch (X) {
      f(`打不开这个对话：${X instanceof Error ? X.message : String(X)}`);
    }
  }, [F, S]), O = _(async () => {
    const z = E.current.main;
    if (!r || !z) return;
    await r.archive(z.conversation_id);
    const X = await r.main(I.current.documentId || void 0);
    await F(X, X);
  }, [r, F]);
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
    closingSide: g,
    notices: T,
    persistent: !!r,
    openMain: j,
    ask: G,
    close: _(() => a(!1), []),
    loadEarlier: re,
    locate: me,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: x,
    onTurn: ge,
    rewrite: Q,
    fork: K,
    openSide: ne,
    backToMain: le,
    closeSide: Me,
    archiveMain: O,
    listArchived: pe,
    viewArchived: U,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function wa(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const s = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", a = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = Uy({ item_ids: [], ...r, page: o, pane: s }, n(a, s, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function tb({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, s] = N([]), a = A(0), i = A(r);
  i.current = r;
  const c = () => (a.current += 1, a.current);
  D(() => {
    var g, w;
    if (s([]), !e || !t) return;
    let d = !1;
    const f = (y) => {
      !d && y.length && s((p) => [...p, ...y]);
    };
    return (g = e.threads) == null || g.list(t).then(
      (y) => f(y.map((p) => ({ key: c(), anchor: p.anchor, threadId: p.threadId, title: p.title }))),
      () => {
      }
    ), (w = e.conversations) == null || w.bookMessages(t).then(
      (y) => f(y.map((p) => wa(p, c(), i.current)).filter((p) => !!p)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = _((d) => {
    const f = d.filter((g) => !g.document_id || g.document_id === t).map((g) => wa(g, c(), i.current)).filter((g) => !!g);
    f.length && s((g) => [...g.filter((w) => !f.some((y) => y.messageId === w.messageId)), ...f]);
  }, [t]), u = _((d) => s((f) => f.filter((g) => g.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function nb(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function rb(e, t, n) {
  var o;
  const r = Lc(e);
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
function ob({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ m(xo, { size: 13, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const s = e(r), a = (o.selection || o.text).trim();
      s && a && n(s, a, t(o.questionId));
    }
  };
}
function sb({ saved: e, onShow: t, onDone: n }) {
  return D(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ m("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ $(xe, { children: [
    /* @__PURE__ */ m(xo, { size: 13, "aria-hidden": !0 }),
    /* @__PURE__ */ $("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ m(Z, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ $("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const ab = wo(() => import("./ReaderAskPanel-CnqBKCJj.js"));
function ib({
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
  jumpToBlock: g,
  pdfDocuments: w,
  loadTranslatedPdf: y,
  currentPage: p,
  visibleMode: b,
  activePanel: v = null,
  panelHost: h = null
}) {
  const k = q(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), S = _((W, B, Y) => {
    const ee = W ? s.find((ce) => ce.itemId === W) : null, ue = ee ? lt(ee, a, B) : null, ke = ue && ue.box.page === Y ? ut(ue, 1, 1) : null;
    return ke ? { x: ke.left, y: ke.top } : null;
  }, [s, a]), P = tb({ port: e, documentId: n, resetKey: l, pointOf: S }), T = eb({ port: e, book: k, onAppended: P.addRecords }), R = fy({ port: e, jobId: r, regions: s, metadata: a, goToPage: u, pdf: w.source, visibleMode: b }), [M, L] = N(null), [x, E] = N(null), I = _(
    (W, B, Y, ee) => Ry({
      pageElement: (W == null ? void 0 : W.closest(`[${Ne}]`)) ?? null,
      clientX: B,
      clientY: Y,
      itemId: c(),
      selection: ee,
      regions: s,
      bookmarks: i,
      metadata: a
    }),
    [c, s, i, a]
  ), C = _(() => {
    var B;
    const W = fa(((B = globalThis.getSelection) == null ? void 0 : B.call(globalThis)) ?? null);
    return !W.text || !W.element || !W.rect ? null : I(W.element, W.rect.left + W.rect.width / 2, W.rect.top + W.rect.height / 2, W.text);
  }, [I]), [F, j] = N(null), [G, te] = N(null), re = A({ visible: T.visible, pending: T.pending, legacy: x });
  re.current = { visible: T.visible, pending: T.pending, legacy: x };
  const me = A(0), fe = _((W) => {
    const B = ++me.current;
    Oy(W, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then((Y) => {
      B === me.current && Q(Y);
    });
  }, [e, r, s, a, T.ask]), Q = (W) => {
    const { visible: B, pending: Y, legacy: ee } = re.current;
    if (B && !ee && Y && !cb(Y, W)) {
      j(W);
      return;
    }
    j(null), E(null), T.ask(W);
  };
  D(() => {
    (!T.pending || !T.visible) && j(null);
  }, [T.pending, T.visible]);
  const ge = q(() => F ? {
    label: lb(F),
    replace: () => {
      j(null), T.setPending(F);
    },
    ...T.extras.length < Cc ? {
      add: () => {
        j(null), T.addExtra(F);
      }
    } : {},
    dismiss: () => j(null)
  } : null, [F, T.extras.length, T.setPending, T.addExtra]);
  D(() => {
    if (!e) return;
    const W = (B) => {
      var ue;
      if (B.key !== "?" || B.metaKey || B.ctrlKey || B.altKey || B.defaultPrevented) return;
      const Y = B.target;
      if ((ue = Y == null ? void 0 : Y.closest) != null && ue.call(Y, "input, textarea, select, [contenteditable='true']")) return;
      const ee = C();
      ee && (B.preventDefault(), B.stopImmediatePropagation(), fe(ee));
    };
    return window.addEventListener("keydown", W, !0), () => window.removeEventListener("keydown", W, !0);
  }, [e, C, fe]);
  const K = A(w);
  K.current = w;
  const ne = A(y);
  ne.current = y;
  const le = _(async ({ page: W, pane: B, region: Y, canvas: ee }) => {
    var ce;
    const ue = K.current[B] ?? (B === "translated" ? await ((ce = ne.current) == null ? void 0 : ce.call(ne)) ?? null : null);
    let ke;
    if (ue)
      ke = await ip(ue, W, Y);
    else {
      const Te = ee ?? document.querySelector(`[${Ie}="${B}"] [${Ne}="${W}"] canvas`);
      if (!Te) throw new Error(`第 ${W} 页还没画出来，翻到那一页再试`);
      ke = await cp(Te, Y);
    }
    return new File([ke], lp(W, Y), { type: "image/png" });
  }, []), [Me, pe] = N(null), U = A(T.pending);
  U.current = T.pending;
  const O = q(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ m(wu, { size: 15, "aria-hidden": !0 }),
    run: () => {
      const W = U.current, B = (W == null ? void 0 : W.pane) || (b === "translated" ? "translated" : "source");
      return le({ page: (W == null ? void 0 : W.page) || p() || 1, pane: B, region: ur });
    }
  }], [le, p, b]), [z, X] = N(!1), [J, se] = N(""), ye = _(async (W) => {
    X(!1), se("");
    try {
      const B = await le(W), Y = I(W.point.target, W.point.x, W.point.y, "");
      pe((ee) => ({ id: ((ee == null ? void 0 : ee.id) || 0) + 1, files: [B] })), Y ? fe({ ...Y, itemId: null, sourceText: "", translatedText: "" }) : T.openMain();
    } catch (B) {
      se(B instanceof Error ? B.message : String(B));
    }
  }, [le, I, fe]), de = _(() => X(!1), []), ae = _(() => {
    se(""), X((W) => !W);
  }, []), he = _(async (W) => {
    if (W.threadId && (e != null && e.threads) && n) {
      try {
        const B = await e.threads.get(n, W.threadId);
        E({ anchor: B.anchor || W.anchor, messages: B.messages || [], mark: W });
      } catch {
        E({ anchor: W.anchor, messages: [], mark: W });
      }
      return;
    }
    await ie(W.messageId);
  }, [e, n]), ie = async (W) => {
    E(null), await T.openMain();
    const B = W ? await T.locate(W) : null;
    B && te((Y) => ({ id: B, serial: ((Y == null ? void 0 : Y.serial) || 0) + 1 }));
  }, H = A(ie);
  H.current = ie;
  const V = _((W) => {
    var B;
    return void H.current((B = W.source) == null ? void 0 : B.messageId);
  }, []), oe = q(() => t.enabled ? ob({
    anchorOf: (W) => rb(W, S, b === "translated" ? "translated" : "source"),
    sourceOf: (W) => {
      var ee;
      const B = (ee = T.view.conversation) == null ? void 0 : ee.conversation_id, Y = W ? T.storedIdOf(W) : null;
      return B && Y ? { conversationId: B, messageId: Y } : null;
    },
    save: (W, B, Y) => {
      t.create(W, B, Y).then(
        (ee) => L((ue) => ({ note: ee, error: "", serial: ((ue == null ? void 0 : ue.serial) || 0) + 1 })),
        (ee) => L((ue) => ({ note: null, error: ee instanceof Error ? ee.message : String(ee), serial: ((ue == null ? void 0 : ue.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, S, b, T.view.conversation, T.storedIdOf]), Ee = _((W) => {
    u(W.anchor.page, W.anchor.pane, "笔记"), t.setOpen({ id: W.id, editing: !1 }), L(null);
  }, [u, t.setOpen]), Se = _((W) => {
    var ee;
    if (!e) return [];
    const B = fa(((ee = globalThis.getSelection) == null ? void 0 : ee.call(globalThis)) ?? null), Y = I(W.target, W.clientX, W.clientY, B.element ? B.text : "");
    return Y ? [{
      key: "ask",
      label: Y.selection ? "问这段" : "在这里提问",
      hint: Y.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: Y.selection ? "提问" : void 0,
      onSelect: () => fe(Y)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        se(""), X(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !Y.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(nb(Y, o))
    }] : []] : [];
  }, [e, I, fe, t.enabled, t.startDraft, o]), Ae = x ? {
    anchor: x.anchor,
    messages: x.messages,
    onClose: () => E(null),
    onDelete: e != null && e.threads && x.mark.threadId ? () => {
      e.threads.remove(n, x.mark.threadId).catch(() => {
      }), P.removeMark(x.mark.key), E(null);
    } : void 0
  } : null, ve = q(() => f ? (W, B) => {
    f(W, B ?? void 0), requestAnimationFrame(() => g(W, "translated"));
  } : null, [f, g]), He = _((W) => sc(s, W), [s]), [Ve, rt] = N(0), Je = _(({ mode: W, width: B }) => {
    rt(W === "dock" ? Math.round(B) : 0);
  }, []), ot = !T.persistent || !!T.view.conversation || !!T.error, [Ge, dt] = N(0);
  D(() => {
    if (!T.visible) return;
    dt(p());
    let W = 0;
    const B = () => {
      window.clearTimeout(W), W = window.setTimeout(() => dt(p()), 200);
    };
    return document.addEventListener("scroll", B, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", B, { capture: !0 }), window.clearTimeout(W);
    };
  }, [T.visible, p]);
  const De = e && (T.visible && ot || x) ? /* @__PURE__ */ m(bo, { fallback: null, children: /* @__PURE__ */ m(
    ab,
    {
      port: e,
      jobId: r,
      book: k,
      ask: T,
      legacy: Ae,
      onShowSelection: ({ page: W, pane: B }) => u(W, B, "提问"),
      onJumpToPage: (W) => u(W, void 0, "提问"),
      pageCount: d,
      onLayout: Je,
      dockTaken: v !== null,
      dockHost: h,
      onEditBlock: ve,
      canEditBlock: He,
      attachTools: O,
      attachRequest: Me,
      reading: Ge > 0 ? { page: Ge, pane: b === "translated" ? "translated" : "source" } : null,
      contextOffer: ge,
      focusMessage: G,
      extraAnswerActions: oe ? [oe] : void 0,
      citations: R.citations
    }
  ) }) : null, Ue = _(() => L(null), []), je = z || J || M ? /* @__PURE__ */ $(xe, { children: [
    z ? /* @__PURE__ */ m(By, { onDone: (W) => void ye(W), onCancel: de }) : null,
    J ? /* @__PURE__ */ $("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => se(""), children: [
      "截图没成：",
      J
    ] }) : null,
    /* @__PURE__ */ m(sb, { saved: M, onShow: Ee, onDone: Ue })
  ] }) : null, Ke = T.visible && ot || !!x, be = T.close, zt = _(() => {
    if (Ke) {
      E(null), be();
      return;
    }
    T.openMain();
  }, [Ke, be, T.openMain]);
  return { marks: P.marks, onMark: he, menuItems: Se, panel: De, overlay: je, cropping: z, toggleCrop: ae, open: T.openMain, toggle: zt, showing: Ke, reserveRight: Ke ? Ve : 0, enabled: !!e, backToConversation: V, citationFlash: R.flash, openCitation: R.openRef };
}
function cb(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function lb(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const ub = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function db() {
  const e = nt(), t = q(() => {
    try {
      return et().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r } = Vo(), o = ib({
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
  }), { marks: s, onMark: a, menuItems: i, panel: c, overlay: l, cropping: u, toggleCrop: d, enabled: f, toggle: g, showing: w, reserveRight: y, backToConversation: p, citationFlash: b, openCitation: v } = o, h = n.enabled;
  D(() => (r.current = f ? { backToConversation: p, openCitation: v } : {}, () => {
    r.current = {};
  }), [r, f, p, v]);
  const k = q(() => f ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: bi,
      pressed: w,
      onClick: g
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: vu,
      place: "bottom",
      pressed: u,
      onClick: d
    }],
    menuItems: i,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: s.length || n.notes.length || n.draft || b ? ({ page: S, width: P, height: T, pane: R }) => /* @__PURE__ */ $(xe, { children: [
      /* @__PURE__ */ m(dy, { flash: b, page: S, pane: R, width: P, height: T }),
      s.length ? /* @__PURE__ */ m(Pg, { marks: s, page: S, height: T, onOpen: a }) : null,
      h ? /* @__PURE__ */ m(ny, { notes: n, page: S, height: T, onBack: p, onCite: v, pane: R, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: ub,
    reserveRight: y,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: u
  } : {}, [f, i, s, a, g, w, y, u, d, h, n, p, e.visibleMode, b, v]);
  return Mt(k), /* @__PURE__ */ $(xe, { children: [
    c,
    l
  ] });
}
const fb = { id: "ask", title: "提问", Component: db };
function hb({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ $("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ m("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ m(Z, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function $c(e) {
  const t = A(!1);
  return e && (t.current = !0), t.current;
}
const mb = wo(() => import("./AnnotationsPanel-3HOw2tsm.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), Dc = { id: qo, label: "批注", short: "批注", Icon: xo, needsJob: !1, width: 340 };
function pb() {
  const e = nt(), t = e.activePanel === Dc.id;
  if (!$c(t)) return null;
  const r = /* @__PURE__ */ m(bo, { fallback: null, children: /* @__PURE__ */ m(mb, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? Io(r, e.panelHost) : r;
}
function gb() {
  const { activePanel: e, versionId: t } = nt(), { removed: n, undo: r, problem: o, canWrite: s, notes: a, focus: i, bridge: c } = Vo(), l = q(() => s ? {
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
  return Mt(l), /* @__PURE__ */ $(xe, { children: [
    /* @__PURE__ */ m(pb, {}),
    /* @__PURE__ */ m(hb, { removed: n, onUndo: r }),
    o && e !== qo ? /* @__PURE__ */ m("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const yb = {
  id: "annotations",
  title: "批注",
  Component: gb,
  panels: [Dc]
};
function to() {
  try {
    return et().translationVersions ?? null;
  } catch {
    return null;
  }
}
function bb(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function wb(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function vb(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function kb({ documentId: e, jobId: t }) {
  const [n, r] = N([]), [o, s] = N(null);
  D(() => {
    r([]);
    const i = to();
    if (!i || !e) return;
    let c = !1;
    return i.list(e).then((l) => {
      c || (r(l.versions), s(l.currentVersionId));
    }).catch(() => {
    }), () => {
      c = !0;
    };
  }, [e, t]);
  const a = wb(n, t, o);
  return q(() => ({ versions: n, readingVersionId: a }), [n, a]);
}
function Sb({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, s] = N(null), [a, i] = N(""), [c, l] = N(""), u = A(0);
  D(() => {
    u.current += 1, s(null), i(""), l("");
  }, [e, t]);
  const d = _((w) => {
    const y = to(), p = n.find((v) => v.versionId === w);
    if (!y || !p || !e) return;
    const b = ++u.current;
    i(w), l(""), (async () => {
      const v = et(), h = await y.resolveJob(e, w);
      if (!h) throw new Error("这一份还没有能读的译文。");
      const k = await v.loadReaderPayload(h, { includeOptionalArtifacts: !0 }), S = v.resolveReaderTranslatedPdfUrl(k.jobPayload, k.manifestPayload);
      if (!S) throw new Error("这一份没有译文 PDF。");
      return { versionId: w, name: p.name, jobId: h, url: S, regions: bb(hi(k.regionsPayload)) };
    })().then((v) => {
      b === u.current && s(v);
    }).catch((v) => {
      b === u.current && l((v == null ? void 0 : v.message) || "这一份打不开。");
    }).finally(() => {
      b === u.current && i("");
    });
  }, [e, n]), f = _(() => {
    u.current += 1, s(null), i(""), l("");
  }, []), g = _(async () => {
    var p, b;
    const w = to();
    if (!w || !o || !e) return;
    try {
      await w.select(e, o.versionId);
    } catch (v) {
      l((v == null ? void 0 : v.message) || "换不过去，请稍后再试。");
      return;
    }
    const y = (p = globalThis.location) == null ? void 0 : p.href;
    y && ((b = globalThis.history) == null || b.replaceState(globalThis.history.state, "", vb(y, o.jobId))), s(null);
  }, [o, e]);
  return q(() => ({
    available: n.length >= 2,
    versions: n,
    readingVersionId: r,
    compared: o,
    loading: a,
    error: c,
    choose: d,
    clear: f,
    adopt: g
  }), [n, r, o, a, c, d, f, g]);
}
function Tb(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: ku,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ m(Yp, { compare: e, onDone: t })
  } : null;
}
function Eb(e) {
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
function xb() {
  var i;
  const e = nt(), t = Sb({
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
  const a = q(() => {
    const c = Tb(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: Eb(t) };
  }, [t]);
  return Mt(a), null;
}
const Pb = { id: "compare", title: "对比版本", Component: xb }, no = "data-page-surface", ro = /* @__PURE__ */ new WeakMap();
function Mb(e, t) {
  return ro.set(e, t), e.setAttribute(no, ""), () => {
    ro.delete(e), e.removeAttribute(no);
  };
}
function Pn(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${no}]`);
  return t ? ro.get(t) ?? null : null;
}
function Xo(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = Pn(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function Oc(e) {
  var i;
  if (!e || e.isCollapsed || !e.rangeCount) return [];
  const t = e.getRangeAt(0), n = t.commonAncestorContainer, r = n.nodeType === 3 ? [n] : (() => {
    const c = [], l = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let u = l.nextNode(); u; u = l.nextNode()) t.intersectsNode(u) && c.push(u);
    return c;
  })(), o = [], s = /* @__PURE__ */ new Map();
  for (const c of r) {
    const l = (i = c.parentElement) == null ? void 0 : i.closest(Zr);
    if (!l) continue;
    const u = l.closest(`.${rn}`) ?? l;
    let d = s.get(u);
    d || (d = u.getBoundingClientRect(), s.set(u, d));
    const f = document.createRange();
    if (f.selectNodeContents(c), c === t.startContainer && f.setStart(c, t.startOffset), c === t.endContainer && f.setEnd(c, t.endOffset), !!f.toString().trim())
      for (const g of f.getClientRects()) {
        const w = Math.max(g.left, d.left), y = Math.min(g.right, d.right);
        y - w > 0.5 && o.push({ left: w, top: g.top, right: y, bottom: g.bottom });
      }
  }
  const a = n.nodeType === 1 ? n : n.parentElement;
  for (const c of (a == null ? void 0 : a.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!t.intersectsNode(c)) continue;
    const l = c.getBoundingClientRect();
    l.width > 0.5 && o.push({ left: l.left, top: l.top, right: l.right, bottom: l.bottom });
  }
  return wy(o);
}
const Un = (e) => Math.min(1, Math.max(0, e));
function Rb(e, t) {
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
function Yo(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(lr)) || 0;
  return {
    page: Number(e.getAttribute(Ne)) || 0,
    pane: e.getAttribute(Ie) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function Fc(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = Oc(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${Ne}][${Ie}]`)) {
    const s = Yo(o);
    s && r.push(s);
  }
  return Rb(n, r);
}
const Ib = ".textLayer", va = 8, Ab = 34, Nb = 56;
function zc(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function vn(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = ky(n);
  if (!r) return null;
  const o = Nc(e);
  if (!o) return null;
  const s = r.closest(`[${Ne}]`);
  return {
    text: o,
    page: Math.max(1, Number(s == null ? void 0 : s.getAttribute(Ne)) || 1),
    pane: (s == null ? void 0 : s.getAttribute(Ie)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function Jo(e) {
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
const Bc = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function _b() {
  const e = vn();
  return e ? [{ key: "copy", label: "复制", hint: Bc ? "⌘C" : "Ctrl+C", onSelect: () => {
    Jo(e.text);
  } }] : [];
}
function Lb(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Cb(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), s = o.top + o.height / 2;
    return n && Math.abs(s - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: s, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function $b(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function ka(e, t) {
  const n = zc(e), r = n == null ? void 0 : n.closest(Ib), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const s = Lb(r), a = s.indexOf(o);
  if (a < 0) return null;
  const i = Math.max(0, a - 60), c = s.slice(i, Math.min(s.length, a + 61)), l = by(Cb(c), a - i);
  if (!l) return null;
  const u = $b(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Db(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = ka(t.startContainer, "start"), r = ka(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function Ob({ menuItemsAt: e }) {
  const t = A(null), n = A(!1), r = A(!1), o = A(0), s = A(e);
  s.current = e;
  const [a, i] = N(null), c = A(null), l = _(() => {
    var R;
    o.current = 0;
    const d = t.current;
    if (!d) return;
    const f = ((R = globalThis.getSelection) == null ? void 0 : R.call(globalThis)) ?? null, g = Oc(f), w = g.length && f ? Pn(zc(f.getRangeAt(0).startContainer)) : null, y = w ? g.flatMap((M) => w.project(M) ?? []) : g, p = w ? [] : y, b = d.getBoundingClientRect();
    for (; d.children.length > p.length; ) d.lastElementChild.remove();
    if (p.forEach((M, L) => {
      const x = d.children[L] ?? d.appendChild(document.createElement("div"));
      x.className = "reader-selection-band", x.style.left = `${M.left - b.left}px`, x.style.top = `${M.top - b.top}px`, x.style.width = `${M.right - M.left}px`, x.style.height = `${M.bottom - M.top}px`;
    }), !n.current) return;
    const v = vn(f);
    if (!v || !y.length) {
      n.current = !1, i(null);
      return;
    }
    const h = y[0], k = y[y.length - 1], S = (Math.min(...y.map((M) => M.left)) + Math.max(...y.map((M) => M.right))) / 2 - b.left, P = h.top - b.top - va - Ab, T = P >= Nb ? P : k.bottom - b.top + va;
    i((M) => {
      var I;
      const L = M && M.text === v.text ? M.actions : s.current({
        target: v.layer,
        clientX: (g[0].left + g[0].right) / 2,
        clientY: (g[0].top + g[0].bottom) / 2,
        page: v.page
      }).filter((C) => C.inSelectionBar), x = ((I = c.current) == null ? void 0 : I.offsetWidth) || 220, E = Math.min(Math.max(S, x / 2 + 8), b.width - x / 2 - 8);
      return M && M.text === v.text && Math.abs(M.left - E) < 0.5 && Math.abs(M.top - T) < 0.5 ? M : { left: E, top: T, text: v.text, page: v.page, pane: v.pane, actions: L };
    });
  }, []), u = _(() => {
    o.current || (o.current = requestAnimationFrame(l));
  }, [l]);
  return D(() => {
    const d = t.current, f = d == null ? void 0 : d.parentElement, g = d == null ? void 0 : d.closest(`.${Di}`);
    if (!d || !f) return;
    const w = () => {
      g && delete g.dataset.selectPane;
    }, y = (h) => {
      var P, T, R;
      const k = h.target;
      if (k && ((P = c.current) != null && P.contains(k))) return;
      n.current = !1, i(null);
      const S = (R = (T = k == null ? void 0 : k.closest) == null ? void 0 : T.call(k, `[${Ne}][${Ie}]`)) == null ? void 0 : R.getAttribute(Ie);
      r.current = !!(S || Pn(k)) && h.button === 0, g && S && h.button === 0 && (g.dataset.selectPane = S);
    }, p = (h) => {
      var P;
      w();
      const k = r.current;
      if (r.current = !1, h.button !== 0 || !k) return;
      const S = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null;
      vn(S) && (Db(S), n.current = !0, u());
    }, b = (h) => {
      const k = vn();
      !k || !h.clipboardData || (h.clipboardData.setData("text/plain", k.text), h.preventDefault());
    }, v = (h) => {
      h.key === "Escape" && n.current && (h.stopPropagation(), n.current = !1, i(null));
    };
    return f.addEventListener("pointerdown", y, !0), window.addEventListener("pointerup", p), window.addEventListener("pointercancel", w), document.addEventListener("selectionchange", u), document.addEventListener("copy", b), document.addEventListener("keydown", v), f.addEventListener("scroll", u, { capture: !0, passive: !0 }), window.addEventListener("resize", u), () => {
      w(), o.current && cancelAnimationFrame(o.current), f.removeEventListener("pointerdown", y, !0), window.removeEventListener("pointerup", p), window.removeEventListener("pointercancel", w), document.removeEventListener("selectionchange", u), document.removeEventListener("copy", b), document.removeEventListener("keydown", v), f.removeEventListener("scroll", u, { capture: !0 }), window.removeEventListener("resize", u);
    };
  }, [u]), /* @__PURE__ */ $(xe, { children: [
    /* @__PURE__ */ m("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    a ? /* @__PURE__ */ m(
      Fb,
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
function Fb({ bar: e, onDone: t, ref: n }) {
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
          Z,
          {
            className: "reader-selection-action",
            title: Bc ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              Jo(e.text).then((s) => o(s));
            },
            children: [
              r ? /* @__PURE__ */ m(ko, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ m(So, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((s) => {
          const a = s.icon ?? bi;
          return /* @__PURE__ */ $(
            Z,
            {
              className: "reader-selection-action",
              title: s.hint ? `${s.label}（${s.hint}）` : s.label,
              onClick: () => {
                t(), s.onSelect();
              },
              children: [
                /* @__PURE__ */ m(a, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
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
function jn(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function Sa(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const s = e[o];
    if (s.rects.some((a) => t >= a.x - r && t <= a.x + a.w + r && n >= a.y - r && n <= a.y + a.h + r)) return s;
  }
  return null;
}
function zb(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((s) => s.page === t && s.pane === n && s.text.trim() === o) ?? null;
}
const Bb = 4e3, Hb = 104;
function Hc(e, t) {
  const n = vn();
  if (!n) return null;
  const r = Fc().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, Bb), s = r.map((i) => zb(t.highlights, i.page, i.pane, o));
  return { mark: () => {
    var c, l;
    const i = r.map(async (u, d) => {
      const f = u.pane;
      if (s[d]) return s[d];
      const g = u.rects[0], w = _c(e.regions, e.metadata, f, u.page, { x: g.x + Math.min(g.w, 0.01), y: g.y + g.h / 2 });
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
function Ub(e, t, n = null) {
  const r = Hc(e, t);
  if (!r) return [];
  const { done: o, mark: s } = r;
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: Su,
    onSelect: () => {
      o || s();
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: wi,
    onSelect: () => void s()[0].then((a) => {
      a && n(a);
    })
  }] : []];
}
function jb({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const s = A(null), a = A(0), c = r !== null && (o.current !== r.serial || a.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return D(() => {
    if (!c) return;
    const u = r.serial;
    if (a.current === u) return;
    const d = setTimeout(() => {
      var f, g, w;
      o.current = u, a.current = u, (w = (g = (f = s.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : g.scrollIntoView) == null || w.call(g, { block: "center", behavior: "smooth" });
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
function Wb({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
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
        t ? /* @__PURE__ */ $(Z, { className: "reader-selection-action", title: "给这段写批注", onClick: t, children: [
          /* @__PURE__ */ m(wi, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ $(Z, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          Jo(e.highlight.text).then((a) => {
            s(a), a && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ m(So, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ $(Z, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ m(cr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function Kb() {
  const e = nt(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: s, point: a, annotate: i, remove: c } = Vo(), [l, u] = N(null), d = A(0), f = A(!1);
  f.current = !!l;
  const { shellEl: g, versionId: w } = e;
  D(() => {
    if (!g || !r) return;
    const T = g.closest(".reader-stage") ?? g, R = (x) => {
      var G, te, re, me;
      if (x.button !== 0 || ((te = (G = globalThis.getSelection) == null ? void 0 : G.call(globalThis)) == null ? void 0 : te.isCollapsed) === !1) return;
      const E = Xo(x), I = (me = (re = E.target) == null ? void 0 : re.closest) == null ? void 0 : me.call(re, `[${Ne}][${Ie}]`), C = I ? Yo(I) : null;
      if (!C) {
        Pn(E.target) && u(null);
        return;
      }
      const F = jn(t.highlights, C.page, C.pane, w), j = Sa(F, (E.clientX - C.left) / C.width, (E.clientY - C.top) / C.height);
      u(j ? { highlight: j, left: Math.max(Hb, x.clientX), top: Math.max(8, x.clientY - 42) } : null), j && a(`highlight:${j.id}`, "page");
    }, M = () => u(null), L = (x) => {
      x.key !== "Escape" || !f.current || (x.stopPropagation(), M());
    };
    return T.addEventListener("click", R), T.addEventListener("scroll", M, { capture: !0, passive: !0 }), document.addEventListener("keydown", L), () => {
      T.removeEventListener("click", R), T.removeEventListener("scroll", M, { capture: !0 }), document.removeEventListener("keydown", L);
    };
  }, [g, r, t.highlights, w, a]);
  const { highlights: y, add: p, remove: b } = t, { regions: v, metadata: h } = e, k = _(() => Ub({ regions: v, metadata: h, versionId: w }, { highlights: y, add: p }, o ? i : null), [v, h, w, y, p, o, i]), S = q(() => ({
    mark: async () => {
      const T = Hc({ regions: v, metadata: h, versionId: w }, { highlights: y, add: p });
      return T ? (await Promise.all(T.mark())).filter((M, L) => !!M && !T.sames[L]) : [];
    },
    at: (T, R, M, L) => Sa(jn(y, T, R, w), M, L),
    erasable: ({ id: T }) => !T.startsWith("pending-") && !n.some(({ highlight: R, note: M }) => (R == null ? void 0 : R.id) === T && M),
    remove: ({ id: T }) => b(T),
    restore: ({ id: T, createdAt: R, ...M }) => p(M)
  }), [v, h, w, y, p, b, n]), P = q(() => r ? {
    menuItems: k,
    pageLayer: ({ page: T, pane: R, width: M, height: L, active: x }) => x && R !== "compare" ? /* @__PURE__ */ m(jb, { highlights: jn(y, T, R, w), width: M, height: L, focus: s, shown: d }) : null,
    book: {
      marker: S,
      paint: (T, R) => jn(y, T, R, w).map(({ id: M, rects: L }) => ({
        kind: "highlight",
        id: M,
        rects: L,
        pointed: (s == null ? void 0 : s.from) === "list" && s.key === `highlight:${M}` ? s.serial : void 0
      }))
    }
  } : {}, [r, k, y, w, s, S]);
  return Mt(P), /* @__PURE__ */ $(xe, { children: [
    l ? /* @__PURE__ */ m(
      Wb,
      {
        picked: l,
        onClose: () => u(null),
        onAnnotate: o ? () => {
          u(null), i(l.highlight);
        } : null,
        onRemove: () => {
          u(null);
          const T = n.find(({ highlight: R }) => (R == null ? void 0 : R.id) === l.highlight.id);
          T && c(T).catch(() => {
          });
        }
      }
    ) : null,
    t.error ? /* @__PURE__ */ m("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const qb = { id: "highlights", title: "高亮", Component: Kb }, Vb = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', Wn = 1.5;
function Xb(e, t) {
  const n = qe(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function Yb(e) {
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
function Jb({ page: e, width: t, height: n, regions: r, metadata: o, text: s, arrivedAt: a }) {
  const { items: i, scale: c } = q(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((g, w) => (g.readingOrder ?? 0) - (w.readingOrder ?? 0));
    for (const g of d) {
      const w = Xb(g, s);
      if (!w) continue;
      const y = lt(g, o, "source");
      if (!y || y.box.page !== e) continue;
      const p = ut(y, t, n);
      !p || p.width < 2 || p.height < 2 || (!u && ((f = y.pageSize) != null && f.width) && (u = t / y.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: g.itemId,
          translatedText: w.content,
          status: "html",
          kind: w.kind,
          sourceText: g.source.text || "",
          typography: s === "source" && w.kind !== "display_formula" ? { font_family: Vb } : void 0,
          rect: {
            left: p.left - Wn,
            top: p.top - Wn,
            width: p.width + Wn * 2,
            height: p.height + Wn * 2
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
      children: /* @__PURE__ */ m(zo, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const Gb = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], Ta = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function Zb() {
  var P;
  const e = nt(), [t, n] = N(null), [r, o] = N(0), [s, a] = N(!1), i = q(() => Yb(e.regions), [e.regions]), c = Od(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", g = ((P = l == null ? void 0 : l.source.background) == null ? void 0 : P.url) || "", [w, y] = N(null);
  D(() => {
    if (y(null), !g) return;
    const T = new AbortController();
    return Ni(g, T.signal).then((R) => {
      !T.signal.aborted && R && y(R);
    }).catch((R) => {
      T.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", R);
    }), () => T.abort();
  }, [g]);
  const p = !e.sourceOnly, { metadata: b, visibleMode: v, setWorkspace: h, translatedPane: k } = e, S = q(() => {
    const T = (R) => {
      n(R), o(Date.now()), R && v === "translated" && h("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: Tu,
        pressed: !!t,
        popup: (R) => /* @__PURE__ */ $("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          Gb.filter((M) => M.value !== "translated" || p).map((M) => /* @__PURE__ */ m(
            Z,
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
          t === "translated" && d ? /* @__PURE__ */ $(xe, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ $("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              Ta[d.reason] || Ta.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ m(
              Z,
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
          t === "translated" && f ? /* @__PURE__ */ $(xe, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          k.canHtml ? /* @__PURE__ */ $(xe, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m(
              Z,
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
          l ? /* @__PURE__ */ $(xe, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m(
              Z,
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
            /* @__PURE__ */ m("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: R, width: M, height: L, pane: x, active: E }) => !E || x !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ m(
        Ho,
        {
          source: l.source,
          page: R,
          width: M,
          height: L,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: s,
          backgroundPdf: w
        }
      ) : /* @__PURE__ */ m(
        Jb,
        {
          page: R,
          width: M,
          height: L,
          regions: i.get(R) ?? [],
          metadata: b,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, b, p, v, h, l, s, d, f, u, w, k]);
  return Mt(S), null;
}
const Qb = { id: "html-page", title: "HTML 页", Component: Zb };
function Uc(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function oo(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = Uc(e, t), r.fillRect(0, 0, 1, 1);
  const [o, s, a] = r.getImageData(0, 0, 1, 1).data;
  return [o, s, a];
}
const hr = ["danger", "accent", "ok"], jc = [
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
function Wc(e, t) {
  !t || t === mr(e) ? e.setTool(null) : hr.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const Kc = (e, t) => hr.includes(e) ? oo(`var(--${e})`, t) : [0, 0, 0];
function ew({ tool: e, picture: t }) {
  const n = A(null);
  return D(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", Kc(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ m("canvas", { ref: n, "aria-hidden": !0 });
}
function qc({ ink: e, titles: t, onPick: n }) {
  const r = mr(e);
  return /* @__PURE__ */ m(xe, { children: jc.map(({ key: o, picture: s, label: a }) => /* @__PURE__ */ m(
    Z,
    {
      className: "reader-ink-pen",
      "aria-label": a,
      title: (t == null ? void 0 : t[o]) ?? a,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        Wc(e, o), n == null || n();
      },
      children: /* @__PURE__ */ m(ew, { tool: o, picture: s })
    },
    o
  )) });
}
function tw(e) {
  const t = mr(e), [n, r] = N(null);
  return D(() => {
    var a;
    const o = (a = jc.find(({ key: i }) => i === t)) == null ? void 0 : a.picture;
    if (!t || !o) return;
    let s = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, Kc(t, document.body))).then((i) => {
      s || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function nw(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function rw({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ $(xe, { children: [
    /* @__PURE__ */ m(qc, { ink: e, onPick: r }),
    /* @__PURE__ */ m("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ m(Z, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ m(vi, { size: 17, strokeWidth: 2, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ m(
      Z,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ m(cr, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ m(
      Z,
      {
        className: "reader-ink-tool",
        "aria-label": "退出画笔",
        title: "退出画笔（Esc）",
        "data-ink-exit": "true",
        onClick: () => {
          e.setTool(null), r();
        },
        children: /* @__PURE__ */ m(bt, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function Ea({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ m("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ m(rw, { ink: e, page: t, onPick: n }) });
}
function ow(e) {
  const t = A(e);
  t.current = e, D(() => {
    const n = (r) => {
      if (nw(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const sw = "danger", so = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function Vc(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const xa = 0.015, ao = "retainpdf.reader.ink.v1:";
function Pa(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(ao + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function aw(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(ao + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(ao + e);
    } catch {
    }
}
function Xc(e, t, n, r, o, s) {
  const a = xa * xa;
  return e.filter((i) => Go(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * s) ** 2 <= a)).map((i) => i.id);
}
function Go(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function Yc(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function iw(e) {
  const [t, n] = N(null), [r, o] = N(sw), [s, a] = N(() => Pa(e)), i = A(s), c = A([]);
  D(() => {
    const p = Pa(e);
    i.current = p, a(p), c.current = [];
  }, [e]);
  const l = _((p) => {
    i.current = p, a(p), aw(e, p);
  }, [e]), u = _((p) => {
    const b = i.current, v = p(b);
    v !== b && (c.current = [...c.current.slice(-49), b], l(v));
  }, [l]), d = _((p) => {
    if (p.points.length < 1) return "";
    const b = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((v) => [...v, { ...p, id: b }]), b;
  }, [u]), f = _((p) => {
    u((b) => [...b, ...p.filter((v) => !b.some(({ id: h }) => h === v.id))]);
  }, [u]), g = _((p) => {
    p.length && u((b) => b.filter((v) => !p.includes(v.id)));
  }, [u]), w = _((p) => {
    u((b) => b.some((v) => v.page === p) ? b.filter((v) => v.page !== p) : b);
  }, [u]), y = _(() => {
    const p = c.current.pop();
    p && l(p);
  }, [l]);
  return q(
    () => ({ tool: t, color: r, strokes: s, setTool: n, setColor: o, add: d, restore: f, erase: g, undo: y, clearPage: w }),
    [t, r, s, d, f, g, y, w]
  );
}
const cw = "reader-ink-layer";
function lw(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([s, a]) => `${(s * t).toFixed(1)} ${(a * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function Ma({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ m(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: lw(e.points, t, n),
      style: { stroke: Vc(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function uw({ page: e, pane: t, width: n, height: r, ink: o, cursor: s }) {
  const [a, i] = N(null), c = A(!1), l = o.strokes.filter((b) => Go(b, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (b) => {
    const v = b.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (b.clientX - v.left) / Math.max(1, v.width))),
      Math.min(1, Math.max(0, (b.clientY - v.top) / Math.max(1, v.height)))
    ];
  }, g = (b, v) => o.erase(Xc(o.strokes, e, t, b, v, r / Math.max(1, n))), w = (b) => {
    if (!o.tool || b.button !== 0) return;
    b.preventDefault(), b.stopPropagation(), b.currentTarget.setPointerCapture(b.pointerId), c.current = !0;
    const [v, h] = f(b);
    o.tool === "eraser" ? g(v, h) : i([[v, h]]);
  }, y = (b) => {
    if (!c.current || !o.tool) return;
    b.stopPropagation();
    const [v, h] = f(b);
    o.tool === "eraser" ? g(v, h) : i((k) => k ? Yc(k, v, h) : [[v, h]]);
  }, p = (b) => {
    c.current && (c.current = !1, b.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: so[o.tool], points: a }), i(null));
  };
  return /* @__PURE__ */ $(
    "svg",
    {
      className: cw,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && s ? { cursor: s } : void 0,
      onPointerDown: w,
      onPointerMove: y,
      onPointerUp: p,
      onPointerCancel: p,
      children: [
        l.map((b) => /* @__PURE__ */ m(Ma, { stroke: b, width: n, height: r }, b.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ m(Ma, { stroke: { tool: o.tool, color: d, width: so[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const dw = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function fw(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Br,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ $("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ m(Br, { ...Re }),
        /* @__PURE__ */ m("span", { className: "reader-ink-dot", style: { background: Vc(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (n) => /* @__PURE__ */ m(Ea, { ink: e, onPick: n })
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ m(Ea, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: s, active: a }) => a ? /* @__PURE__ */ m(uw, { page: n, pane: r, width: o, height: s, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => Go(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: dw
  };
}
function hw() {
  const e = nt(), t = iw(e.resetKey);
  ow(t);
  const n = tw(t), r = q(() => fw(t, n), [t, n]);
  return Mt(r), null;
}
const mw = { id: "ink", title: "画笔", Component: hw }, pw = wo(() => import("./ReaderMarkdownPanel-D1OwyXEy.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), Jc = { id: "markdown", label: "Markdown", short: "MD", Icon: Eu, needsJob: !0 };
function gw() {
  const e = nt(), t = e.activePanel === Jc.id;
  if (!$c(t)) return null;
  const r = /* @__PURE__ */ m(bo, { fallback: null, children: /* @__PURE__ */ m(pw, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? Io(r, e.panelHost) : r;
}
const yw = {
  id: "markdown",
  title: "Markdown",
  Component: gw,
  panels: [Jc]
}, Gc = "reader-xref", io = "data-xref", gn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, bw = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${gn})`), ww = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function co(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function vw(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function kw(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function Sw(e, t, n) {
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
function Tw(e, t, n) {
  return (e.find((o) => qe(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function Ew(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const s = qe(r), a = kw(r);
    if (s === "formula") {
      for (const w of a.matchAll(ww)) {
        const y = co(w[1]);
        y && n({ key: `equation:${y}`, kind: "equation", label: y, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (s !== "text" && s !== "region") return;
    const i = bw.exec(a);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && a.length > 400) return;
    const l = vw(i[1]), u = co(i[2]), d = Sw(e, o, l), f = [...d.map((w) => w.itemId), r.itemId], g = new Map(e.map((w, y) => [w.itemId, y]));
    f.sort((w, y) => (g.get(w) ?? 0) - (g.get(y) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: Tw(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const xw = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${gn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${gn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${gn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${gn})\s*[）)]`, "g"), kind: () => "equation" }
];
function Pw(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: s } of xw) {
    o.lastIndex = 0;
    for (const a of e.matchAll(o)) {
      const i = a.length > 2 ? a[1] : "", c = co(a[a.length - 1]), l = `${s(i)}:${c}`;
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
function Mw(e, t) {
  return Pw(e, t).map((n) => ({ start: n.start, end: n.end, className: Gc, attrs: { [io]: n.key } }));
}
const Rw = { figure: "图", table: "表", equation: "式" };
function Ra(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${Rw[e.kind]} ${e.label}`;
}
const Ia = { figure: "图", table: "表", formula: "公式", text: "文字" }, vt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function Iw(e, t, n) {
  const r = lt(e, t, n), o = r ? ut(r, 1, 1) : null;
  if (!r || !o) return null;
  const s = dc({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: a, height: i } = r.pageSize;
  return { page: r.box.page, fraction: s, aspect: s.height * i / Math.max(1e-6, s.width * a) };
}
function Aw(e, t, n) {
  let r = 0, o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = lt(u, t, n), f = d ? ut(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), s = Math.min(s, f.top), a = Math.max(a, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = dc({ left: o, top: s, width: a - o, height: i - s });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function Nw(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function _w(e, t) {
  const n = (o) => {
    const s = qe(o);
    return s === "figure" || s === "table" ? "visual" : s;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function Lw({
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
  const c = t.find((x) => x.itemId === e) ?? null, l = q(() => c ? _w(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = N(vt.indexOf(1)), g = vt[d], w = A(null), [y, p] = N(0);
  $e(() => {
    const x = w.current;
    if (!x) return;
    const E = () => p(x.clientWidth);
    E();
    const I = typeof ResizeObserver == "function" ? new ResizeObserver(E) : null;
    return I == null || I.observe(x), () => I == null ? void 0 : I.disconnect();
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
        E.preventDefault(), f((I) => Math.min(vt.length - 1, I + 1));
      else if (E.key === "-" || E.key === "_")
        E.preventDefault(), f((I) => Math.max(0, I - 1));
      else if (E.key === "0")
        E.preventDefault(), f(vt.indexOf(1));
      else
        return;
      E.stopPropagation();
    };
    return window.addEventListener("keydown", x, !0), () => window.removeEventListener("keydown", x, !0);
  }, [i, b]), D(() => {
    const x = w.current;
    if (!x) return;
    const E = (I) => {
      !I.ctrlKey && !I.metaKey || (I.preventDefault(), f((C) => Math.max(0, Math.min(vt.length - 1, C + (I.deltaY < 0 ? 1 : -1)))));
    };
    return x.addEventListener("wheel", E, { passive: !1 }), () => x.removeEventListener("wheel", E);
  }, []);
  const v = A(null);
  if (!c) return null;
  const h = qe(c), k = o.map((x) => ({
    pane: x,
    pdf: (x === "translated" && s ? r.source : r[x]) ?? null,
    where: Iw(c, n, x)
  })).filter((x) => !!(x.pdf && x.where)), S = 16, P = typeof window > "u" ? 800 : window.innerHeight, T = Math.min(880, P * 0.9) - 56 - 32 - (k.length > 1 ? 26 : 0), R = k.length ? Nw(Math.max(120, (y - S * (k.length - 1) - 32) / k.length), T, k.map((x) => x.where.aspect)) : 0, M = ((L = k[0]) == null ? void 0 : L.where.page) ?? c.source.page;
  return /* @__PURE__ */ $("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${Ia[h] ?? "这一块"}`, children: [
    /* @__PURE__ */ m("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ $("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ $("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ $("span", { className: "reader-zoom-title", children: [
          Ia[h] ?? "这一块",
          " · 第 ",
          M,
          " 页"
        ] }),
        /* @__PURE__ */ m("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ $("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ m(It, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => b(-1), children: /* @__PURE__ */ m(vo, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(It, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => b(1), children: /* @__PURE__ */ m(Po, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(It, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((x) => Math.max(0, x - 1)), children: /* @__PURE__ */ m(ki, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ $(Z, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(vt.indexOf(1)), children: [
            Math.round(g * 100),
            "%"
          ] }),
          /* @__PURE__ */ m(It, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === vt.length - 1, onClick: () => f((x) => Math.min(vt.length - 1, x + 1)), children: /* @__PURE__ */ m(Si, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(It, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ m(bt, { size: 16, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ m(
        "div",
        {
          ref: w,
          className: "reader-zoom-body",
          onPointerDown: (x) => {
            const E = w.current;
            !E || x.button !== 0 || (v.current = { x: x.clientX, y: x.clientY, left: E.scrollLeft, top: E.scrollTop }, E.setPointerCapture(x.pointerId));
          },
          onPointerMove: (x) => {
            const E = w.current, I = v.current;
            !E || !I || (E.scrollLeft = I.left - (x.clientX - I.x), E.scrollTop = I.top - (x.clientY - I.y));
          },
          onPointerUp: () => {
            v.current = null;
          },
          children: k.length && y ? /* @__PURE__ */ m("div", { className: "reader-zoom-columns", style: { gap: S }, children: k.map(({ pane: x, pdf: E, where: I }) => /* @__PURE__ */ $("figure", { className: "reader-zoom-column", children: [
            k.length > 1 ? /* @__PURE__ */ m("figcaption", { children: x === "source" ? "原文" : "译文" }) : null,
            x === "translated" && s ? /* @__PURE__ */ m(Zc, { layout: s, pdf: E, where: I, cssWidth: R * g }) : /* @__PURE__ */ m(
              _n,
              {
                className: "reader-zoom-canvas",
                pdf: E,
                page: I.page,
                region: I.fraction,
                cssWidth: R * g,
                label: `${x === "source" ? "原文" : "译文"}第 ${I.page} 页`
              }
            )
          ] }, x)) }) : /* @__PURE__ */ m("p", { className: "reader-zoom-empty", children: y ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Zc({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, s = r / Math.max(1e-6, n.fraction.width), a = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ $("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ m(_n, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ m(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * s, top: -n.fraction.top * a, width: s, height: a },
        children: /* @__PURE__ */ m(
          Ho,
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
const Cw = 380, $w = 320, Bt = 8;
function Dw(e, t, n) {
  const r = Math.max(Bt, Math.min(e.left, n.width - t.width - Bt)), o = e.bottom + Bt, s = o + t.height <= n.height - Bt ? o : Math.max(Bt, e.top - Bt - t.height);
  return { left: r, top: s };
}
function Ow({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const s = e.target.itemIds.map((g) => t.find((w) => w.itemId === g)).filter((g) => !!g);
  if (!s.length) return null;
  const a = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const g of a) {
    const w = g === "translated" && !r.translated ? o : null, y = w ? r.source : r[g], p = y ? Aw(s, n, g) : null;
    if (y && p) {
      i = { pdf: y, where: p, layout: w };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(Cw, $w / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = Dw(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ $("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ $("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ m("span", { children: Ra(e.target) }),
      /* @__PURE__ */ $("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ m(Zc, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ m(_n, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: Ra(e.target) })
  ] });
}
const Fw = 250;
function zw(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function Bw(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1), a = n === "back" ? { back: s, forward: [...e.forward, t] } : { back: [...e.back, t], forward: s };
  return { to: o, history: a };
}
function Hw({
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
    const { shellEl: g, primaryPane: w } = u.current;
    return Vt(g, w);
  }, []);
  D(() => {
    if (!e) return;
    const g = (h) => {
      var k, S;
      return (S = (k = h.target) == null ? void 0 : k.closest) == null ? void 0 : S.call(k, `.${Gc}`);
    }, w = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, y = (h) => {
      var T;
      const k = g(h);
      if (!k) return;
      const S = u.current.index.get(k.getAttribute(io) || "");
      if (!S) return;
      const P = ((T = k.closest("[data-reader-pane]")) == null ? void 0 : T.getAttribute("data-reader-pane")) || u.current.primaryPane;
      w(), l.current = window.setTimeout(() => {
        const R = k.getBoundingClientRect();
        s({ target: S, pane: P, anchor: { left: R.left, top: R.top, right: R.right, bottom: R.bottom } });
      }, Fw);
    }, p = (h) => {
      const k = g(h);
      !k || k.contains(h.relatedTarget) || (w(), s(null));
    }, b = (h) => {
      var R, M;
      const k = g(h);
      if (!k || h.button !== 0 || h.metaKey || h.ctrlKey || h.shiftKey || `${((R = window.getSelection) == null ? void 0 : R.call(window)) || ""}`.trim()) return;
      const S = u.current.index.get(k.getAttribute(io) || "");
      if (!S) return;
      h.preventDefault(), h.stopPropagation(), w(), s(null);
      const P = ((M = k.closest("[data-reader-pane]")) == null ? void 0 : M.getAttribute("data-reader-pane")) || u.current.primaryPane, T = d();
      T && i((L) => zw(L, T)), u.current.follow(S, P);
    }, v = () => {
      w(), s(null);
    };
    return e.addEventListener("pointerover", y), e.addEventListener("pointerout", p), e.addEventListener("click", b, !0), e.addEventListener("scroll", v, { passive: !0 }), () => {
      w(), e.removeEventListener("pointerover", y), e.removeEventListener("pointerout", p), e.removeEventListener("click", b, !0), e.removeEventListener("scroll", v);
    };
  }, [e, d]);
  const f = _((g) => {
    const w = d();
    if (!w) return !1;
    const y = Bw(c.current, w, g);
    if (!y) return !1;
    const { shellEl: p, primaryPane: b } = u.current;
    return Nt(p, y.to, "auto", b) ? (i(y.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: _(() => s(null), []),
    canGoBack: a.back.length > 0,
    backPage: a.back.length ? a.back[a.back.length - 1].page : null,
    goBack: _(() => f("back"), [f])
  };
}
const Uw = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function jw() {
  const e = nt(), t = q(() => Ew(e.regions), [e.regions]), { jumpToBlock: n } = e, r = _((a, i) => n(a.itemId, i, "引用"), [n]), o = Hw({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), s = q(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (a) => Mw(a, t) : void 0,
    shortcuts: Uw
  }), [t]);
  return Mt(s), /* @__PURE__ */ $(xe, { children: [
    o.preview ? /* @__PURE__ */ m(Ow, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ $(Z, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ m(xu, { size: 14, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const Ww = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: jw }, Aa = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), Qc = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, Kw = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function qw(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function Rr([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function Qe(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, s = { ...o.items };
  for (const a of n) s[a] = r(s[a] ?? qw(a));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: s } } };
}
function at(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function Na(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function Vw(e) {
  return e.role === "reviewer" ? `审校${Rr(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${Rr(e.range)}` : `翻译${Rr(e.range)}`;
}
function Xw(e, t) {
  var a, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], s = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = s.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...s,
        pages: { ...s.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${Qc[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(l.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        l = Qe(l, r, u.map((d) => d.id), (d) => at(d, n, "排好版，落到书页上", "done", { status: "done" })), l = { ...l, counts: { ...l.counts, done: l.counts.done + u.length } };
      }
      return l;
    }
    case "items_skipped": {
      let c = s;
      for (const { item_id: l, reason: u } of t.items)
        c = Qe(c, r, [l], (d) => at(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return c;
    }
    case "batch_sent": {
      const c = s.batches[t.batch_id], l = { role: t.role, section: t.section ?? null, ids: [...(c == null ? void 0 : c.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${l.section ? `（第 ${l.section} 节）` : ""}`;
      return Qe({ ...s, batches: { ...s.batches, [t.batch_id]: l }, stage: Vw(l) }, r, o, (g) => at(
        g,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return Qe(s, r, o.slice(0, 1), (c) => ({ ...c, status: c.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return Qe(s, r, ((a = s.batches[t.batch_id]) == null ? void 0 : a.ids) ?? o, (c) => at(c, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const c = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, l = ((i = s.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = Qe(s, r, t.ok_ids, (f) => at(f, n, l ? `审校看完 · ${c}` : `译好了 · ${c}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = Qe(u, r, d, (f) => at(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = Qe(s, r, o, (u) => at(u, n, `${Kw[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = Qe(s, r, o.slice(0, 1), (l) => at(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? Na(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = Qe(s, r, o.slice(0, 1), (l) => at(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? Na(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
    }
    case "item_doubt": {
      const c = Qe(s, r, o.slice(0, 1), (l) => at(l, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...c, counts: { ...c.counts, doubts: c.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...s, thinking: t.text };
    default:
      return s;
  }
}
function Yw(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function Jw(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const Gw = Qc, Zw = 1800;
function Qw() {
  let e = Aa, t = [];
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
      a && t.push(s), e = Xw(e, s), o();
    },
    finish() {
      e = Yw(e), o();
    },
    reset(s = !0) {
      e = Aa, s || (t = []), o();
    },
    recorded: () => t
  };
}
function ev(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let s = 0;
  return r.forEach((a, i) => {
    const c = i ? Math.min(Math.max(a.ts - r[i - 1].ts, 0), Zw) : 0;
    s += c / t, o.push(setTimeout(() => e.push(a, !1), s));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, s + 200)), () => o.forEach(clearTimeout);
}
function el(e, t) {
  return Dt(e.subscribe, () => e.get().pages[t]);
}
function tv(e) {
  return Dt(e.subscribe, e.get);
}
function nv({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = q(() => Qw(), [r]), s = Dt(o.subscribe, () => o.get().started), [a, i] = N(!0), [c, l] = N(/* @__PURE__ */ new Map()), [u, d] = N(!1), f = A(null), [g, w] = N("");
  D(() => {
    n && w(r);
  }, [n, r]);
  const y = g === r;
  D(() => {
    if (!e || !t || !y) return;
    const b = new AbortController();
    return e.stream(t, { signal: b.signal, onEvent: (v) => o.push(v) }).then(() => {
      b.signal.aborted || o.finish();
    }, () => {
    }), () => b.abort();
  }, [e, t, y, o]), D(() => {
    if (!s || !t) return;
    const b = Mi();
    if (!b) return;
    const v = new AbortController();
    return b.fetchLayout(t, { signal: v.signal }).then(
      (h) => l(new Map(h.pages.map((k) => [k.page_idx, k]))),
      () => {
      }
    ), () => v.abort();
  }, [s, t]), D(() => () => {
    var b;
    return (b = f.current) == null ? void 0 : b.call(f);
  }, [o]);
  const p = _((b) => {
    var v;
    (v = f.current) == null || v.call(f), i(!0), d(!0), f.current = ev(o, b, () => d(!1));
  }, [o]);
  return { store: o, started: s, shown: a, setShown: i, layout: c, replaying: u, replay: p };
}
const rv = 58;
function ov(e) {
  const [t, n] = N(null);
  return $e(() => {
    if (!e) return;
    const r = () => {
      const s = e.getBoundingClientRect();
      n({ top: s.top + rv, left: s.left + s.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function sv({ trace: e, shellEl: t, total: n }) {
  const r = tv(e.store), o = ov(t), [s, a] = N(0);
  if (D(() => {
    r.counts.terms && a((g) => g + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const g of Object.values(r.pages))
    for (const w of Object.values(g.items)) (w.status === "done" || w.status === "skipped" || w.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return Io(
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
            /* @__PURE__ */ m("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ m("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ m("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ m("span", { style: { width: `${c}%` } }) }),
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
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ $(xe, { children: [
              /* @__PURE__ */ $(Z, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ m(Pu, { size: 12, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ m(Z, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ m(Z, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ m(bt, { size: 13, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ m("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const av = 45, iv = 0.9;
function cv() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function lv(e, t = !0) {
  const n = [...e], r = !t || cv() || typeof requestAnimationFrame != "function", [o, s] = N(r ? n.length : 0), a = A(e), i = A(o);
  return D(() => {
    e.startsWith([...a.current].slice(0, i.current).join("")) || (i.current = 0), a.current = e;
    const c = [...e].length;
    if (r) {
      i.current = c, s(c);
      return;
    }
    let l = 0, u = performance.now();
    const d = (f) => {
      const g = (f - u) / 1e3;
      u = f;
      const w = c - i.current, y = Math.max(av, w / iv);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(y * g))), s(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : s(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const _a = {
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
function uv(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function dv({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = lv(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const s = e.draft.indexOf(n.after);
    return /* @__PURE__ */ $("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, s),
      /* @__PURE__ */ m("del", { children: n.before }),
      /* @__PURE__ */ m("ins", { children: n.after }),
      e.draft.slice(s + n.after.length),
      /* @__PURE__ */ m("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ $("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ m("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function fv({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ $("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ $("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ m("span", { children: "这一段的经历" }),
      /* @__PURE__ */ m(Z, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ m(bt, { size: 13, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ m("ol", { className: "reader-trace-timeline", children: e.history.map((o, s) => /* @__PURE__ */ $("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ m("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ m("span", { children: o.text })
    ] }, s)) })
  ] });
}
function hv({ store: e, pageIdx: t }) {
  const n = el(e, t);
  if (!n) return null;
  const { done: r, active: o } = Jw(n), s = ["ocr", "translate", "review", "render"], a = r === 4 ? "这一页翻完了" : o ? `这一页正在${Gw[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ $("div", { className: "reader-trace-ring", title: a, "aria-label": a, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ m("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: s.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ m("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ m("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function mv({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [s, a, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: s * n, top: a * n, width: (i - s) * n, height: (c - a) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ $("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && uv(t) ? /* @__PURE__ */ m(dv, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ m(Z, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${_a.skipped} · ${t.note}` : _a[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ m("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ m(fv, { item: t, onClose: () => o(null) }) : null
  ] });
}
function pv({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, s = el(e, o), [a, i] = N(null), c = A(e.get().fxSeq);
  if (D(() => {
    if (!a) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [a]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ $("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ m(mv, { block: d, item: s == null ? void 0 : s.items[d.item_id], scale: l, open: a === d.item_id, onOpen: i }, d.item_id)),
    ((s == null ? void 0 : s.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ m("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ m(hv, { store: e, pageIdx: o })
  ] });
}
function gv() {
  const e = nt(), t = q(() => {
    try {
      return et().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = nv({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: s, setShown: a, layout: i } = n, c = q(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = q(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: s ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: Mu,
      place: "bottom",
      pressed: s,
      onClick: () => a((u) => !u)
    }],
    pageLayer: s ? ({ page: u, width: d, pane: f, active: g }) => f === "source" && g ? /* @__PURE__ */ m(pv, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, s, a, r, i]);
  return Mt(l), o && s ? /* @__PURE__ */ m(sv, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const yv = { id: "translation-trace", title: "翻译过程", Component: gv }, pr = [mw, yw, yb, Pb, Ww, qb, fb, yv, Qb];
function Zo(e = pr) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: s, needsJob: a }) => ({ id: n, label: r, short: o, Icon: s, needsJob: a })));
}
function bv(e, t = pr) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function wv(e) {
  const t = tt(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ m(xe, { children: (e.tabs ?? Zo()).map(({ id: a, label: i, Icon: c, needsJob: l }) => {
    const u = n === a, d = l && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ m(
      "button",
      {
        type: "button",
        className: "reader-panel-toggle",
        "aria-label": f,
        "aria-pressed": u,
        title: d ? `${i} 需打开任务阅读` : i,
        disabled: d,
        onClick: () => u ? s() : o(a),
        children: /* @__PURE__ */ m(c, { className: "reader-close-home-icon", ...Re, "aria-hidden": !0 })
      },
      a
    );
  }) });
}
function vv(e) {
  const t = tt(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, s = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = Zo().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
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
    /* @__PURE__ */ m("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: g, onClick: w }) => /* @__PURE__ */ $(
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
          /* @__PURE__ */ m(u, { size: 15, strokeWidth: 2.15, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { className: "reader-assistant-dock-tab-label", children: l }),
          g ? /* @__PURE__ */ m("span", { className: "reader-assistant-dock-badge", children: g }) : null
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
        children: /* @__PURE__ */ m(bt, { size: 16, strokeWidth: 2.25, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function kv(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function Sv(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function Tv(e) {
  return e / 100 * window.innerHeight;
}
function Ev(e) {
  return e / 100 * window.innerWidth;
}
function xv(e) {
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
  const [o, s] = xv(n);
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
      r = Sv(t, o);
      break;
    }
    case "em": {
      r = kv(t, o);
      break;
    }
    case "vh": {
      r = Tv(o);
      break;
    }
    case "vw": {
      r = Ev(o);
      break;
    }
  }
  return r;
}
function We(e) {
  return parseFloat(e.toFixed(3));
}
function Qt({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function lo(e) {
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
      a = We(u / n * 100);
    }
    let i;
    if (s.defaultSize !== void 0) {
      const u = yn({
        groupSize: n,
        panelElement: o,
        styleProp: s.defaultSize
      });
      i = We(u / n * 100);
    }
    let c = 0;
    if (s.minSize !== void 0) {
      const u = yn({
        groupSize: n,
        panelElement: o,
        styleProp: s.minSize
      });
      c = We(u / n * 100);
    }
    let l = 100;
    if (s.maxSize !== void 0) {
      const u = yn({
        groupSize: n,
        panelElement: o,
        styleProp: s.maxSize
      });
      l = We(u / n * 100);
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
function Pe(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function uo(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? Pv : Mv
  );
}
function Pv(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function Mv(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function tl(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function nl(e, t) {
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
function Rv({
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
    const { x: i, y: c } = nl(r, a), l = e === "horizontal" ? i : c;
    l < s && (s = l, o = a);
  }
  return Pe(o, "No rect found"), o;
}
let Kn;
function Iv() {
  return Kn === void 0 && (typeof matchMedia == "function" ? Kn = !!matchMedia("(pointer:coarse)").matches : Kn = !1), Kn;
}
function rl(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, s = uo(
    n,
    Array.from(t.children).filter(tl).map((w) => ({ element: w }))
  ).map(({ element: w }) => w), a = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, g = [];
  {
    let w = -1;
    for (const y of s)
      y.hasAttribute("data-panel") && (w++, y.hasAttribute("data-disabled") || (d++, l === -1 && (l = w), u = w));
  }
  if (d > 1) {
    let w = -1;
    for (const y of s)
      if (y.hasAttribute("data-panel")) {
        w++;
        const p = r.find(
          (b) => b.element === y
        );
        if (p) {
          if (f) {
            const b = f.element.getBoundingClientRect(), v = y.getBoundingClientRect();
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
              ), S = n === "horizontal" ? new DOMRect(v.left, v.top, 0, v.height) : new DOMRect(v.left, v.top, v.width, 0);
              switch (g.length) {
                case 0: {
                  h = [
                    k,
                    S
                  ];
                  break;
                }
                case 1: {
                  const P = g[0], T = Rv({
                    orientation: n,
                    rects: [b, v],
                    targetRect: P.element.getBoundingClientRect()
                  });
                  h = [
                    P,
                    T === b ? S : k
                  ];
                  break;
                }
                default: {
                  h = g;
                  break;
                }
              }
            } else
              g.length ? h = g : h = [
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
            for (const k of h) {
              let S = "width" in k ? k : k.element.getBoundingClientRect();
              const P = Iv() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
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
              const T = w <= l || w > u;
              !i && !T && a.push({
                group: e,
                groupSize: Qt({ group: e }),
                panels: [f, p],
                separator: "width" in k ? void 0 : k,
                rect: S
              }), i = !1;
            }
          }
          c = !1, f = p, g = [];
        }
      } else if (y.hasAttribute("data-separator")) {
        y.ariaDisabled !== null && (i = !0);
        const p = o.find(
          (b) => b.element === y
        );
        p ? g.push(p) : (f = void 0, g = []);
      } else
        c = !0;
  }
  return a;
}
var St;
class ol {
  constructor() {
    ws(this, St, {});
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
    vs(this, St, {});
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
const Qo = new ol();
function Lt() {
  return Yt;
}
function Av(e) {
  return Qo.addListener("change", e);
}
function Nv(e) {
  const t = Yt, n = { ...Yt };
  n.cursorFlags = e, Yt = n, Qo.emit("change", {
    prev: t,
    next: n
  });
}
function Jt(e) {
  const t = Yt;
  Yt = e, Qo.emit("change", {
    prev: t,
    next: e
  });
}
const _v = (e) => e, Ir = () => {
}, sl = 1, al = 2, il = 4, cl = 8, La = 3, Ca = 12;
let qn;
function $a() {
  return qn === void 0 && (qn = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (qn = !0)), qn;
}
function Lv({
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
        if (e && $a()) {
          const s = (e & sl) !== 0, a = (e & al) !== 0, i = (e & il) !== 0, c = (e & cl) !== 0;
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
    return $a() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const Da = /* @__PURE__ */ new WeakMap();
function es(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = Da.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = Lt();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = Lv({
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
  Da.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let ct = /* @__PURE__ */ new Map();
const ll = new ol();
function Cv(e) {
  ct = new Map(ct), ct.delete(e);
}
function Oa(e, t) {
  for (const [n] of ct)
    if (n.id === e)
      return n;
}
function Et(e, t) {
  for (const [n, r] of ct)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function Ot() {
  return ct;
}
function ts(e, t) {
  return ll.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function yt(e, t, n) {
  const r = ct.get(e);
  ct = new Map(ct), ct.set(e, t), ll.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function ul(e) {
  const t = Lt();
  let n = !1;
  switch (t.state) {
    case "active":
      Jt({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (es(e), n = !0, t.hitRegions.forEach((r) => {
        const o = Et(r.group.id, !0);
        yt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Fa(e) {
  e.defaultPrevented || ul(e.currentTarget);
}
function $v(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const s of t) {
    const a = nl(n, s.rect);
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
function Dv(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function Ov(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: Ha(e),
    b: Ha(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Pe(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Ba(za(n.a)),
    b: Ba(za(n.b))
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
const Fv = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function zv(e) {
  const t = getComputedStyle(dl(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function Bv(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || zv(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || Fv.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function za(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Pe(n, "Missing node"), Bv(n)) return n;
  }
  return null;
}
function Ba(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function Ha(e) {
  const t = [];
  for (; e; )
    t.push(e), e = dl(e);
  return t;
}
function dl(e) {
  const { parentNode: t } = e;
  return Dv(t) ? t.host : t;
}
function Hv(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function Uv({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!tl(n) || n.contains(e) || e.contains(n))
    return !0;
  if (Ov(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (Hv(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function ns(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const s = rl(o), a = $v(o.orientation, s, {
      x: e.clientX,
      y: e.clientY
    });
    a && a.distance.x <= 0 && a.distance.y <= 0 && Uv({
      groupElement: o.element,
      hitRegion: a.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(a.hitRegion);
  }), n;
}
function jv(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function Fe(e, t, n = 0) {
  return Math.abs(We(e) - We(t)) <= n;
}
function it(e, t) {
  return Fe(e, t) ? 0 : e > t ? 1 : -1;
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
    minSize: c = 0
  } = t;
  if (a && !e)
    return n;
  if (it(r, c) < 0)
    if (s) {
      const l = (o + c) / 2;
      it(r, l) < 0 ? r = o : r = c;
    } else
      r = c;
  return r = Math.min(i, r), r = We(r), r;
}
function Mn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: s
}) {
  if (Fe(e, 0))
    return t;
  const a = s === "imperative-api", i = Object.values(t), c = Object.values(o), l = [...i], [u, d] = r;
  Pe(u != null, "Invalid first pivot index"), Pe(d != null, "Invalid second pivot index");
  let f = 0;
  switch (s) {
    case "keyboard": {
      {
        const y = e < 0 ? d : u, p = n[y];
        Pe(
          p,
          `Panel constraints not found for index ${y}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: v,
          minSize: h = 0
        } = p;
        if (v) {
          const k = i[y];
          if (Pe(
            k != null,
            `Previous layout not found for panel index ${y}`
          ), Fe(k, b)) {
            const S = h - k;
            it(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      {
        const y = e < 0 ? u : d, p = n[y];
        Pe(
          p,
          `No panel constraints found for index ${y}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: v,
          minSize: h = 0
        } = p;
        if (v) {
          const k = i[y];
          if (Pe(
            k != null,
            `Previous layout not found for panel index ${y}`
          ), Fe(k, h)) {
            const S = k - b;
            it(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      break;
    }
    default: {
      const y = e < 0 ? d : u, p = n[y];
      Pe(
        p,
        `Panel constraints not found for index ${y}`
      );
      const b = i[y], { collapsible: v, collapsedSize: h, minSize: k } = p;
      if (v && it(b, k) < 0)
        if (e > 0) {
          const S = k - h, P = S / 2, T = b + e;
          it(T, k) < 0 && (e = it(e, P) <= 0 ? 0 : S);
        } else {
          const S = k - h, P = 100 - S / 2, T = b - e;
          it(T, k) < 0 && (e = it(100 + e, P) > 0 ? 0 : -S);
        }
      break;
    }
  }
  {
    const y = e < 0 ? 1 : -1;
    let p = e < 0 ? d : u, b = 0;
    for (; ; ) {
      const h = i[p];
      Pe(
        h != null,
        `Previous layout not found for panel index ${p}`
      );
      const k = Kt({
        overrideDisabledPanels: a,
        panelConstraints: n[p],
        prevSize: h,
        size: 100
      }) - h;
      if (b += k, p += y, p < 0 || p >= n.length)
        break;
    }
    const v = Math.min(Math.abs(e), Math.abs(b));
    e = e < 0 ? 0 - v : v;
  }
  {
    let y = e < 0 ? u : d;
    for (; y >= 0 && y < n.length; ) {
      const p = Math.abs(e) - Math.abs(f), b = i[y];
      Pe(
        b != null,
        `Previous layout not found for panel index ${y}`
      );
      const v = b - p, h = Kt({
        overrideDisabledPanels: a,
        panelConstraints: n[y],
        prevSize: b,
        size: v
      });
      if (!Fe(b, h) && (f += b - h, l[y] = h, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? y-- : y++;
    }
  }
  if (jv(c, l))
    return o;
  {
    const y = e < 0 ? d : u, p = i[y];
    Pe(
      p != null,
      `Previous layout not found for panel index ${y}`
    );
    const b = p + f, v = Kt({
      overrideDisabledPanels: a,
      panelConstraints: n[y],
      prevSize: p,
      size: b
    });
    if (l[y] = v, !Fe(v, b)) {
      let h = b - v, k = e < 0 ? d : u;
      for (; k >= 0 && k < n.length; ) {
        const S = l[k];
        Pe(
          S != null,
          `Previous layout not found for panel index ${k}`
        );
        const P = S + h, T = Kt({
          overrideDisabledPanels: a,
          panelConstraints: n[k],
          prevSize: S,
          size: P
        });
        if (Fe(S, T) || (h -= T - S, l[k] = T), Fe(h, 0))
          break;
        e > 0 ? k-- : k++;
      }
    }
  }
  const g = Object.values(l).reduce(
    (y, p) => p + y,
    0
  );
  if (!Fe(g, 100, 0.1))
    return o;
  const w = Object.keys(o);
  return l.reduce((y, p, b) => (y[w[b]] = p, y), {});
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
    (i, c) => i + c,
    0
  );
  if (r.length !== t.length)
    throw Error(
      `Invalid ${t.length} panel layout: ${r.map((i) => `${i}%`).join(", ")}`
    );
  if (!Fe(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      Pe(c != null, `No layout data found for index ${i}`);
      const l = 100 / o * c;
      r[i] = l;
    }
  let s = 0;
  for (let i = 0; i < t.length; i++) {
    const c = n[i];
    Pe(c != null, `No layout data found for index ${i}`);
    const l = r[i];
    Pe(l != null, `No layout data found for index ${i}`);
    const u = Kt({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: c,
      size: l
    });
    l != u && (s += l - u, r[i] = u);
  }
  if (!Fe(s, 0))
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      Pe(c != null, `No layout data found for index ${i}`);
      const l = c + s, u = Kt({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: c,
        size: l
      });
      if (c !== u && (s -= u - c, r[i] = u, Fe(s, 0)))
        break;
    }
  const a = Object.keys(e);
  return r.reduce((i, c, l) => (i[a[l]] = c, i), {});
}
function fl({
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
        groupSize: g,
        separatorToPanels: w
      }
    ] of c)
      if (l.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: l,
          groupSize: g,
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
    const f = s(), g = l.findIndex((p) => p.id === t), w = g === 0, y = g === l.length - 1;
    if (y && c < f && (w || l.slice(0, g).every((p, b) => {
      const v = d[b];
      return (v == null ? void 0 : v.collapsible) && Fe(v.collapsedSize, u[v.panelId]);
    }))) {
      const p = l.slice(0, g).reduce((b, v) => b + u[v.id], 0);
      return {
        ...u,
        [t]: We(100 - p)
      };
    }
    return Mn({
      delta: y ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: y ? [g - 1, g] : [g, g + 1],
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
      groupSize: g,
      layout: w,
      separatorToPanels: y
    } = n(), p = a({
      nextSize: c,
      panels: f.panels,
      prevLayout: w,
      derivedPanelConstraints: d
    }), b = $t({
      layout: p,
      panelConstraints: d
    });
    Ct(w, b) || yt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: g,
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
        let g = d.expandToSize ?? u;
        g === 0 && (g = 1), i(g);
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
      return c && Fe(l, u);
    },
    resize: (c) => {
      const { group: l } = n(), { element: u } = o(), d = Qt({ group: l }), f = yn({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), g = We(f / d * 100);
      i(g);
    }
  };
}
function Ua(e) {
  if (e.defaultPrevented)
    return;
  const t = Ot();
  ns(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, s = fl({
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
function hl({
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
  const n = Zn(e), r = Et(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  Pe(o, "Matching separator not found");
  const s = r.separatorToPanels.get(o);
  Pe(s, "Matching panels not found");
  const a = s.map((u) => n.panels.indexOf(u)), i = hl({ groupId: n.id }).getLayout(), c = Mn({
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
function ja(e) {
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
        const r = Zn(t), o = Et(r.id, !0), { derivedPanelConstraints: s, layout: a, separatorToPanels: i } = o, c = r.separators.find(
          (f) => f.element === t
        );
        Pe(c, "Matching separator not found");
        const l = i.get(c);
        Pe(l, "Matching panels not found");
        const u = l[0], d = s.find(
          (f) => f.panelId === u.id
        );
        if (Pe(d, "Panel metadata not found"), d.collapsible) {
          const f = a[u.id], g = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          Rt(t, g - f);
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
        Pe(o !== null, "Index not found");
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
function Wa(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Ot(), n = ns(e, t), r = /* @__PURE__ */ new Map();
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
function ml({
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
    const { group: u, groupSize: d } = l, { orientation: f, panels: g } = u, { disableCursor: w } = u.mutableState;
    let y = 0;
    s ? f === "horizontal" ? y = (t.clientX - s.x) / d * 100 : y = (t.clientY - s.y) / d * 100 : f === "horizontal" ? y = t.clientX < 0 ? -100 : 100 : y = t.clientY < 0 ? -100 : 100;
    const p = r.get(u), b = o.get(u);
    if (!p || !b)
      return;
    const {
      defaultLayoutDeferred: v,
      derivedPanelConstraints: h,
      groupSize: k,
      layout: S,
      separatorToPanels: P
    } = b;
    if (h && S && P) {
      const T = Mn({
        delta: y,
        initialLayout: p,
        panelConstraints: h,
        pivotIndices: l.panels.map((R) => g.indexOf(R)),
        prevLayout: S,
        trigger: "mouse-or-touch"
      });
      if (Ct(T, S)) {
        if (y !== 0 && !w)
          switch (f) {
            case "horizontal": {
              i |= y < 0 ? sl : al;
              break;
            }
            case "vertical": {
              i |= y < 0 ? il : cl;
              break;
            }
          }
      } else
        yt(l.group, {
          defaultLayoutDeferred: v,
          derivedPanelConstraints: h,
          groupSize: k,
          layout: T,
          separatorToPanels: P
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= a & La : c |= i & La, t.movementY === 0 ? c |= a & Ca : c |= i & Ca, Nv(c), es(e);
}
function Ka(e) {
  const t = Ot(), n = Lt();
  switch (n.state) {
    case "active":
      ml({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function qa(e) {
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
      ml({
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
      const s = ns(e, n);
      s.length === 0 ? t.state !== "inactive" && Jt({
        cursorFlags: 0,
        state: "inactive"
      }) : Jt({
        cursorFlags: 0,
        hitRegions: s,
        state: "hover"
      }), es(e.currentTarget);
      break;
    }
  }
}
function Va(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (Lt().state) {
      case "hover":
        Jt({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function Xa(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || ul(e.currentTarget) && e.preventDefault();
}
function Ya(e) {
  let t = 0, n = 0;
  const r = {};
  for (const s of e)
    if (s.defaultSize !== void 0) {
      t++;
      const a = We(s.defaultSize);
      n += a, r[s.panelId] = a;
    } else
      r[s.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const s = We((100 - n) / o);
    for (const a of e)
      a.defaultSize === void 0 && (r[a.panelId] = s);
  }
  return r;
}
function Wv(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((c) => c.element === t);
  if (!r || !r.onResize)
    return;
  const o = Qt({ group: e }), s = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, a = r.mutableValues.prevSize, i = {
    asPercentage: We(s / o * 100),
    inPixels: s
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, a);
}
function Kv(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function qv({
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
        const g = f / 100 * n, w = We(
          g / t * 100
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
      u[d] = We(
        f / s * l
      );
    }
  else {
    const d = We(
      l / c.length
    );
    for (const f of c)
      u[f] = d;
  }
  return u;
}
function Vv(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Ht = /* @__PURE__ */ new Map();
function Xv(e) {
  let t = !0;
  Pe(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = new n((w) => {
    for (const y of w) {
      const { borderBoxSize: p, target: b } = y;
      if (b === e.element) {
        if (t) {
          const v = Qt({ group: e });
          if (v === 0)
            return;
          const h = Et(e.id);
          if (!h)
            return;
          const k = lo(e), S = h.defaultLayoutDeferred ? Ya(k) : h.layout, P = qv({
            group: e,
            nextGroupSize: v,
            prevGroupSize: h.groupSize,
            prevLayout: S
          }), T = $t({
            layout: P,
            panelConstraints: k
          });
          if (!h.defaultLayoutDeferred && Ct(h.layout, T) && Kv(
            h.derivedPanelConstraints,
            k
          ) && h.groupSize === v)
            return;
          yt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: k,
            groupSize: v,
            layout: T,
            separatorToPanels: h.separatorToPanels
          });
        }
      } else
        Wv(e, b, p);
    }
  });
  s.observe(e.element), e.panels.forEach((w) => {
    Pe(
      !r.has(w.id),
      `Panel ids must be unique; id "${w.id}" was used more than once`
    ), r.add(w.id), w.onResize && s.observe(w.element);
  });
  const a = Qt({ group: e }), i = lo(e), c = e.panels.map(({ id: w }) => w).join(",");
  let l = e.mutableState.defaultLayout;
  l && (Vv(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? Ya(i), d = $t({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Ht.set(
    f,
    (Ht.get(f) ?? 0) + 1
  );
  const g = /* @__PURE__ */ new Map();
  return rl(e).forEach((w) => {
    w.separator && g.set(w.separator, w.panels);
  }), yt(e, {
    defaultLayoutDeferred: a === 0,
    derivedPanelConstraints: i,
    groupSize: a,
    layout: d,
    separatorToPanels: g
  }), e.separators.forEach((w) => {
    Pe(
      !o.has(w.id),
      `Separator ids must be unique; id "${w.id}" was used more than once`
    ), o.add(w.id), w.element.addEventListener("keydown", ja);
  }), Ht.get(f) === 1 && (f.addEventListener("contextmenu", Fa, !0), f.addEventListener("dblclick", Ua, !0), f.addEventListener("pointerdown", Wa, !0), f.addEventListener("pointerleave", Ka), f.addEventListener("pointermove", qa), f.addEventListener("pointerout", Va), f.addEventListener("pointerup", Xa, !0)), function() {
    t = !1, Ht.set(
      f,
      Math.max(0, (Ht.get(f) ?? 0) - 1)
    ), Cv(e), e.separators.forEach((w) => {
      w.element.removeEventListener("keydown", ja);
    }), Ht.get(f) || (f.removeEventListener(
      "contextmenu",
      Fa,
      !0
    ), f.removeEventListener(
      "dblclick",
      Ua,
      !0
    ), f.removeEventListener(
      "pointerdown",
      Wa,
      !0
    ), f.removeEventListener("pointerleave", Ka), f.removeEventListener("pointermove", qa), f.removeEventListener("pointerout", Va), f.removeEventListener("pointerup", Xa, !0)), s.disconnect();
  };
}
function Yv() {
  const [e, t] = N({}), n = _(() => t({}), []);
  return [e, n];
}
function rs(e) {
  const t = fi();
  return `${e ?? t}`;
}
const Ft = typeof window < "u" ? $e : D;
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
function os(...e) {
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
function ss(e) {
  const t = A({ ...e });
  return Ft(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const pl = tn(null);
function Jv(e, t) {
  const n = A({
    getLayout: () => ({}),
    setLayout: _v
  });
  yo(t, () => n.current, []), Ft(() => {
    Object.assign(
      n.current,
      hl({ groupId: e })
    );
  });
}
function gl({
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
  ...g
}) {
  const w = A({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), y = kn((x) => {
    Ct(w.current.onLayoutChange, x) || (w.current.onLayoutChange = x, c == null || c(x));
  }), p = kn(
    (x, E) => {
      Ct(w.current.onLayoutChanged, x) || (w.current.onLayoutChanged = x, l == null || l(x, { isUserInteraction: E }));
    }
  ), b = rs(i), v = A(null), [h, k] = Yv(), S = A({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), P = os(v, s);
  Jv(b, a);
  const T = kn(
    (x, E) => {
      const I = Lt(), C = Oa(x), F = Et(x);
      if (F) {
        let j = !1;
        switch (I.state) {
          case "active": {
            j = I.hitRegions.some(
              (G) => G.group === C
            );
            break;
          }
        }
        return {
          flexGrow: F.layout[E] ?? 1,
          pointerEvents: j ? "none" : void 0
        };
      }
      if (n != null && n[E])
        return {
          flexGrow: n == null ? void 0 : n[E]
        };
    }
  ), R = ss({
    defaultLayout: n,
    disableCursor: r
  }), M = q(
    () => ({
      get disableCursor() {
        return !!R.disableCursor;
      },
      getPanelStyles: T,
      id: b,
      orientation: u,
      registerPanel: (x) => {
        const E = S.current;
        return E.panels = uo(u, [
          ...E.panels,
          x
        ]), k(), () => {
          E.panels = E.panels.filter(
            (I) => I !== x
          ), k();
        };
      },
      registerSeparator: (x) => {
        const E = S.current;
        return E.separators = uo(u, [
          ...E.separators,
          x
        ]), k(), () => {
          E.separators = E.separators.filter(
            (I) => I !== x
          ), k();
        };
      },
      updatePanelProps: (x, { disabled: E }) => {
        const I = S.current.panels.find(
          (j) => j.id === x
        );
        I && (I.panelConstraints.disabled = E);
        const C = Oa(b), F = Et(b);
        C && F && yt(C, {
          ...F,
          derivedPanelConstraints: lo(C)
        });
      },
      updateSeparatorProps: (x, {
        disabled: E,
        disableDoubleClick: I
      }) => {
        const C = S.current.separators.find(
          (F) => F.id === x
        );
        C && (C.disabled = E, C.disableDoubleClick = I);
      }
    }),
    [T, b, k, u, R]
  ), L = A(null);
  return Ft(() => {
    const x = v.current;
    if (x === null)
      return;
    const E = S.current;
    let I;
    if (R.defaultLayout !== void 0 && Object.keys(R.defaultLayout).length === E.panels.length) {
      I = {};
      for (const me of E.panels) {
        const fe = R.defaultLayout[me.id];
        fe !== void 0 && (I[me.id] = fe);
      }
    }
    const C = {
      disabled: !!o,
      element: x,
      id: b,
      mutableState: {
        defaultLayout: I,
        disableCursor: !!R.disableCursor,
        expandedPanelSizes: S.current.lastExpandedPanelSizes,
        layouts: S.current.layouts
      },
      orientation: u,
      panels: E.panels,
      resizeTargetMinimumSize: E.resizeTargetMinimumSize,
      separators: E.separators
    };
    L.current = C;
    const F = Xv(C), { defaultLayoutDeferred: j, derivedPanelConstraints: G, layout: te } = Et(C.id, !0);
    !j && G.length > 0 && (y(te), p(te, !1));
    const re = ts(b, (me) => {
      const { defaultLayoutDeferred: fe, derivedPanelConstraints: Q, layout: ge } = me.next;
      if (fe || Q.length === 0)
        return;
      const K = C.panels.map(({ id: le }) => le).join(",");
      C.mutableState.layouts[K] = ge, Q.forEach((le) => {
        if (le.collapsible) {
          const { layout: Me } = me.prev ?? {};
          if (Me) {
            const pe = Fe(
              le.collapsedSize,
              ge[le.panelId]
            ), U = Fe(
              le.collapsedSize,
              Me[le.panelId]
            );
            pe && !U && (C.mutableState.expandedPanelSizes[le.panelId] = Me[le.panelId]);
          }
        }
      });
      const ne = Lt().state !== "active";
      y(ge), ne && p(ge, me.isUserInteraction);
    });
    return () => {
      L.current = null, F(), re();
    };
  }, [
    o,
    b,
    p,
    y,
    u,
    h,
    R
  ]), D(() => {
    const x = L.current;
    x && (x.mutableState.defaultLayout = n, x.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ m(pl.Provider, { value: M, children: /* @__PURE__ */ m(
    "div",
    {
      ...g,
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
gl.displayName = "Group";
function as() {
  const e = xt(pl);
  return Pe(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function Gv(e, t) {
  const { id: n } = as(), r = A({
    collapse: Ir,
    expand: Ir,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: Ir
  });
  yo(t, () => r.current, []), Ft(() => {
    Object.assign(
      r.current,
      fl({ groupId: n, panelId: e })
    );
  });
}
function fo({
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
  style: g,
  ...w
}) {
  const y = !!c, p = rs(c), b = ss({
    disabled: s
  }), v = A(null), h = os(v, a), {
    getPanelStyles: k,
    id: S,
    orientation: P,
    registerPanel: T,
    updatePanelProps: R
  } = as(), M = d !== null, L = kn(
    (C, F, j) => {
      d == null || d(C, c, j);
    }
  );
  Ft(() => {
    const C = v.current;
    if (C !== null) {
      const F = {
        element: C,
        id: p,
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
      return T(F);
    }
  }, [
    i,
    n,
    r,
    o,
    M,
    p,
    y,
    l,
    u,
    L,
    T,
    b
  ]), D(() => {
    R(p, { disabled: s });
  }, [s, p, R]), Gv(p, f);
  const x = () => {
    const C = k(S, p);
    if (C)
      return JSON.stringify(C);
  }, E = Dt(
    (C) => ts(S, C),
    x,
    x
  );
  let I;
  return E ? I = JSON.parse(E) : o !== void 0 ? I = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : I = { flexGrow: 1 }, /* @__PURE__ */ m(
    "div",
    {
      ...w,
      "data-disabled": s || void 0,
      "data-panel": !0,
      "data-testid": p,
      id: p,
      ref: h,
      style: {
        ...Zv,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...I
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
            ...g,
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
fo.displayName = "Panel";
const Zv = {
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
function Qv({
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
function yl({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: s,
  style: a,
  ...i
}) {
  const c = rs(s), l = ss({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = N({}), [f, g] = N("inactive"), [w, y] = N(!1), p = A(null), b = os(p, o), {
    disableCursor: v,
    id: h,
    orientation: k,
    registerSeparator: S,
    updateSeparatorProps: P
  } = as(), T = k === "horizontal" ? "vertical" : "horizontal";
  Ft(() => {
    const L = p.current;
    if (L !== null) {
      const x = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: L,
        id: c
      }, E = S(x), I = Av(
        (F) => {
          g(
            F.next.state !== "inactive" && F.next.hitRegions.some(
              (j) => j.separator === x
            ) ? F.next.state : "inactive"
          );
        }
      ), C = ts(
        h,
        (F) => {
          const { derivedPanelConstraints: j, layout: G, separatorToPanels: te } = F.next, re = te.get(x);
          if (re) {
            const me = re[0], fe = re.indexOf(me);
            d(
              Qv({
                layout: G,
                panelConstraints: j,
                panelId: me.id,
                panelIndex: fe
              })
            );
          }
        }
      );
      return () => {
        I(), C(), E();
      };
    }
  }, [h, c, S, l]), D(() => {
    P(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, P]);
  let R;
  n && !v && (R = "not-allowed");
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
        w ? M = "focus" : M = f;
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
      "data-separator": M,
      "data-testid": c,
      id: c,
      onBlur: () => y(!1),
      onFocus: () => y(!0),
      ref: b,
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
yl.displayName = "Separator";
const is = 30, cs = 65, Rn = 50, e0 = 100 - cs, t0 = 100 - is;
function n0(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(cs, Math.max(is, t)) : Rn;
}
function ls(e) {
  return 100 - e;
}
function Ut(e) {
  return `${e}%`;
}
const us = "reader-document", In = "reader-assistant", bl = "retainpdf.reader.ai-split-layout.v1", r0 = {
  [us]: ls(Rn),
  [In]: Rn
};
function ds(e) {
  const t = n0(e == null ? void 0 : e[In]);
  return {
    [us]: ls(t),
    [In]: t
  };
}
function o0() {
  try {
    const e = JSON.parse(localStorage.getItem(bl) || "null");
    return ds(e);
  } catch {
    return r0;
  }
}
function s0(e) {
  try {
    localStorage.setItem(bl, JSON.stringify(ds(e)));
  } catch {
  }
}
function Ar(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = ds(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[In]}vw`
  );
}
function a0() {
  const e = A(null), [t] = N(o0);
  $e(() => {
    const o = e.current;
    return Ar(o, t), () => {
      var s;
      (s = o == null ? void 0 : o.closest(".reader-react-root")) == null || s.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = _((o) => {
    Ar(e.current, o);
  }, []), r = _((o, s) => {
    Ar(e.current, o), s.isUserInteraction && s0(o);
  }, []);
  return /* @__PURE__ */ $(
    gl,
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
          fo,
          {
            id: us,
            defaultSize: Ut(ls(Rn)),
            minSize: Ut(e0),
            maxSize: Ut(t0)
          }
        ),
        /* @__PURE__ */ m(
          yl,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ m("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ m(
          fo,
          {
            id: In,
            defaultSize: Ut(Rn),
            minSize: Ut(is),
            maxSize: Ut(cs)
          }
        )
      ]
    }
  );
}
function i0({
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
    n ? /* @__PURE__ */ m(Z, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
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
function c0({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: s = !1,
  onRetry: a
}) {
  return !e && !t ? /* @__PURE__ */ m(i0, { regionsFailed: o, metadataFailed: s, onRetry: a }) : /* @__PURE__ */ $(xe, { children: [
    e ? /* @__PURE__ */ m("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ $("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ m("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ m("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ m(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ $("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ m("span", { className: "reader-react-error-text", children: n }),
      a ? /* @__PURE__ */ m(Z, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: a, children: "重试" }) : null
    ] }) : null
  ] });
}
function l0(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function u0() {
  const [e, t] = N(!1), n = fi(), r = A(null), o = jo(), s = q(() => [...Rh, ...wg(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || l0(i.target)) return;
      const c = i.key;
      if (c === "?" || c === "h" || c === "H" || c === "/") {
        if (c === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((l) => !l);
      }
    };
    return window.addEventListener("keydown", a), () => window.removeEventListener("keydown", a);
  }, []), /* @__PURE__ */ $("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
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
        children: /* @__PURE__ */ m(Ru, { ...Re, "aria-hidden": !0 })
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
          /* @__PURE__ */ m("div", { className: "reader-react-shortcuts-body", children: s.map((a) => /* @__PURE__ */ $("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ m("h3", { children: a.title }),
            /* @__PURE__ */ m("ul", { children: a.items.map((i) => /* @__PURE__ */ $("li", { children: [
              /* @__PURE__ */ m("kbd", { children: i.keys }),
              /* @__PURE__ */ m("span", { children: i.desc })
            ] }, `${a.title}-${i.keys}`)) })
          ] }, a.title)) }),
          /* @__PURE__ */ m("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const d0 = ["source", "sideBySide", "translated"], f0 = { source: "", translated: "", sideBySide: "" };
function h0(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = Qn(e.sourceUrl), n = Qn(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return Xu({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function m0(e) {
  const [t, n] = N(() => /* @__PURE__ */ new Set()), r = q(
    () => e ? h0(e) : f0,
    [e]
  ), o = q(
    () => d0.filter((a) => !(e != null && e.sourceOnly && a !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), s = _(async (a) => {
    if (!e) return;
    const i = Qn(r[a]);
    if (!(!i || t.has(a)))
      try {
        const c = e.jobId ? Vu(a, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${a}.pdf`;
        await Yu(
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
        Ju(l), n((u) => {
          const d = new Set(u);
          return d.delete(a), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: s };
}
const p0 = {
  source: gi,
  sideBySide: To,
  translated: yi
}, g0 = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function y0(e) {
  const t = tt(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: s, handleDownload: a } = m0(n), i = A(null);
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
      /* @__PURE__ */ m(Iu, { ...Re, "aria-hidden": !0 }),
      /* @__PURE__ */ m("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ m("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((c) => {
      const l = Gl[c], u = Qn(r[c]), d = s.has(c), f = !!u && !d, g = f ? "" : Zl(c, r), w = p0[c];
      return /* @__PURE__ */ $(
        "button",
        {
          type: "button",
          id: `reader-download-${c}`,
          className: `reader-download-action${d ? " is-busy" : ""}`,
          disabled: !f,
          "aria-label": f ? `下载${l.label}` : g,
          onClick: () => {
            i.current && (i.current.open = !1), a(c);
          },
          children: [
            /* @__PURE__ */ m(w, { ...Re, "aria-hidden": !0 }),
            /* @__PURE__ */ $("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ $("span", { className: "reader-download-action-label", children: [
                g0[c],
                " PDF"
              ] }),
              g ? /* @__PURE__ */ m("span", { className: "reader-download-action-reason", children: g }) : null
            ] })
          ]
        },
        c
      );
    }) })
  ] });
}
const b0 = "retainpdf:reader:bookmarks:v1:", w0 = 200;
function fs() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function wl(e) {
  const t = `${e || ""}`.trim();
  return t ? `${b0}${t}` : "";
}
function v0(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function Sn(e, t = fs()) {
  const n = wl(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const s of Array.isArray(r) ? r : []) {
      const a = v0(s);
      a && !o.has(a.page) && o.set(a.page, a);
    }
    return [...o.values()].sort((s, a) => s.page - a.page);
  } catch {
    return [];
  }
}
const ho = /* @__PURE__ */ new Set();
function k0(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return ho.add(n), () => {
    ho.delete(n);
  };
}
function mo(e, t, n) {
  const r = wl(e), o = [...t].sort((s, a) => s.page - a.page).slice(0, w0);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...ho]) s(e);
  return o;
}
function S0(e, t, n = "", { storage: r = fs(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const s = Sn(e, r), a = Math.floor(Number(t));
  return !Number.isFinite(a) || a < 1 ? s : s.some((i) => i.page === a) ? mo(e, s.filter((i) => i.page !== a), r) : mo(e, [...s, { page: a, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function T0(e, t, n = fs()) {
  return mo(e, Sn(e, n).filter((r) => r.page !== t), n);
}
function vl(e, t) {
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
function hs(e, t) {
  const [n, r] = N(() => Sn(e));
  D(() => (r(Sn(e)), k0(e, () => r(Sn(e)))), [e]);
  const o = _((a) => {
    r(S0(e, a, vl(t, a)));
  }, [e, t]), s = _((a) => r(T0(e, a)), [e]);
  return { bookmarks: n, toggle: o, remove: s };
}
function E0({ filled: e }) {
  return /* @__PURE__ */ m(Au, { ...Re, fill: e ? "currentColor" : "none", "aria-hidden": !0 });
}
function x0({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o }) {
  const { bookmarks: s, toggle: a } = hs(e, o);
  if (!e || r <= 0) return null;
  const i = Math.min(Math.max(t, 1), r), c = s.find((d) => d.page >= i && d.page <= Math.max(i, n)), l = !!c, u = (c == null ? void 0 : c.page) ?? i;
  return /* @__PURE__ */ m("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ m(
    "button",
    {
      type: "button",
      className: `reader-react-hud-btn reader-bookmark-mark${l ? " is-marked" : ""}`,
      "aria-pressed": l,
      "aria-label": l ? `取消第 ${u} 页的书签` : `给第 ${u} 页加书签`,
      title: l ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => a(u),
      children: /* @__PURE__ */ m(E0, { filled: l })
    }
  ) });
}
function P0(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function M0(e) {
  var S;
  const t = tt(), n = dr(), { mode: r = "compare", modeControls: o } = e, s = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Nn, a = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, c = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, l = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = (S = e.book) != null && S.on ? e.book : null, d = u ? Math.round(u.zoom * 100) : tf(s), f = u ? !u.shut && u.zoom > 0.86 : s > Bi + 1e-3, g = u ? !u.shut && u.zoom < 3.99 : s < sr - 1e-3, w = Wt(r, qt()), y = u ? "恢复整本刚好放下" : w >= sr ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", [p, b] = N(!1), [v, h] = N(`${i}`);
  D(() => {
    p || h(`${Math.min(Math.max(i, 1), Math.max(c, 1))}`);
  }, [i, c, p]);
  const k = () => {
    if (b(!1), !l || c <= 0)
      return;
    const P = Number(`${v}`.trim());
    l(Zi(P, c));
  };
  return /* @__PURE__ */ $("footer", { className: "reader-bottombar", "data-reader-hud": "true", "data-reader-book-open": u ? "true" : void 0, children: [
    /* @__PURE__ */ $("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ m(
        x0,
        {
          scope: e.bookmarkScope,
          currentPage: i,
          pageTo: u == null ? void 0 : u.pageTo,
          numPages: c,
          regions: t == null ? void 0 : t.regions
        }
      ) : null,
      e.leftSlot
    ] }),
    /* @__PURE__ */ $("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ m("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ $("div", { className: "reader-react-hud-group", "aria-label": "页码", children: [
        u ? /* @__PURE__ */ m(Z, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: i <= 1 ? "合上书（←）" : "往前翻（←）", disabled: u.shut, onClick: () => u.onTurn(-1), children: /* @__PURE__ */ m(vo, { ...Re, "aria-hidden": !0 }) }) : null,
        p ? /* @__PURE__ */ $(
          "form",
          {
            className: "reader-react-hud-page-form",
            onSubmit: (P) => {
              P.preventDefault(), k();
            },
            children: [
              /* @__PURE__ */ m(
                "input",
                {
                  className: "reader-react-hud-page-input",
                  type: "text",
                  inputMode: "numeric",
                  pattern: "[0-9]*",
                  "aria-label": "跳转到页码",
                  value: v,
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
        ) : /* @__PURE__ */ m(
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
        u ? /* @__PURE__ */ m(Z, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: u.shut ? "翻开（→）" : "往后翻（→）", disabled: !u.shut && u.pageTo >= c, onClick: () => u.onTurn(1), children: /* @__PURE__ */ m(Po, { ...Re, "aria-hidden": !0 }) }) : null
      ] }),
      u == null ? void 0 : u.tray,
      e.searchSlot ? /* @__PURE__ */ m("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      t != null && t.toggleDocDark || e.spread || e.book ? /* @__PURE__ */ $("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
        e.spread ? /* @__PURE__ */ m(
          Z,
          {
            className: "reader-react-hud-btn reader-react-hud-spread",
            "aria-pressed": e.spread.on && e.spread.available && !u ? "true" : "false",
            "aria-label": "双页",
            title: u ? "双页：换回上下滚，一行放两页（S）" : P0(e.spread),
            disabled: !e.spread.available,
            onClick: e.spread.onToggle,
            children: /* @__PURE__ */ m(To, { ...Re, "aria-hidden": !0 })
          }
        ) : null,
        e.book ? /* @__PURE__ */ m(
          Z,
          {
            className: "reader-react-hud-btn reader-react-hud-book",
            "aria-pressed": u ? "true" : "false",
            "aria-label": "书本",
            title: e.book.available ? u ? "书本：开着，再点一下换回上下滚" : "书本：摊开的书，抓着页角翻" : "书本：对照已经是两栏，切到原文或译文再用",
            disabled: !e.book.available,
            onClick: e.book.onToggle,
            children: /* @__PURE__ */ m(Nu, { ...Re, "aria-hidden": !0 })
          }
        ) : null,
        t != null && t.toggleDocDark ? /* @__PURE__ */ m(
          Z,
          {
            className: "reader-react-hud-btn reader-react-hud-doc-dark",
            "aria-pressed": t.docDark ? "true" : "false",
            "aria-label": t.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
            title: u ? "深色文档：书本里还不能用" : t.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
            disabled: !!u,
            onClick: t.toggleDocDark,
            children: /* @__PURE__ */ m(_u, { ...Re, "aria-hidden": !0 })
          }
        ) : null
      ] }) : null,
      /* @__PURE__ */ $("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
        /* @__PURE__ */ m(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "缩小",
            disabled: !f,
            onClick: () => u ? u.onZoom(-1) : a(xn(s, -1)),
            children: /* @__PURE__ */ m(ki, { ...Re, "aria-hidden": !0 })
          }
        ),
        /* @__PURE__ */ $(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn reader-react-hud-zoom-label",
            "aria-label": `${d}%，点击${y}`,
            title: y,
            onClick: () => u ? u.onZoomReset() : a(w),
            children: [
              d,
              "%"
            ]
          }
        ),
        /* @__PURE__ */ m(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "放大",
            disabled: !g,
            onClick: () => u ? u.onZoom(1) : a(xn(s, 1)),
            children: /* @__PURE__ */ m(Si, { ...Re, "aria-hidden": !0 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ $("div", { className: "reader-bottombar-end", children: [
      e.toolsSlot,
      /* @__PURE__ */ m("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", children: /* @__PURE__ */ m(u0, {}) })
    ] })
  ] });
}
function Ja(e) {
  var t, n;
  return Ki(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function R0(e) {
  const [t, n] = N(() => ({
    scope: e,
    panel: Ja(Be(e))
  }));
  D(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Ja(Be(e))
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
const po = "download-toast";
function I0({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const s = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ $("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ $("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ m("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ m("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ m("div", { className: "download-toast-track", children: /* @__PURE__ */ m("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${s}%` } }) }),
    /* @__PURE__ */ m("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function A0(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: s = NaN,
    tone: a = "progress"
  } = e;
  if (!t) {
    zr.dismiss(po);
    return;
  }
  zr.custom(
    () => /* @__PURE__ */ m(I0, { title: n, status: r, meta: o, percent: s, tone: a }),
    { id: po, duration: 1 / 0 }
  );
}
function N0() {
  const e = _((t) => {
    t && (t.setState = A0, t.hide = () => zr.dismiss(po));
  }, []);
  return /* @__PURE__ */ $(xe, { children: [
    /* @__PURE__ */ m(cu, { position: "bottom-right" }),
    /* @__PURE__ */ m("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Ga = { itemId: null, origin: null };
function _0() {
  let e = Ga;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? Ga : { itemId: n, origin: r };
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
const Za = ["ask"];
function L0(e) {
  const t = (n) => {
    const r = Za.indexOf(n.id);
    return r < 0 ? Za.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
function go({
  place: e,
  active: t = null,
  extensions: n = pr,
  without: r,
  off: o
}) {
  const s = e === "side" ? L0(n) : n, [a, i] = N(null), c = jo(), l = (w) => {
    var y;
    return (((y = c.find((p) => p.id === w)) == null ? void 0 : y.contribution.toolbarItems) ?? []).filter((p) => (p.place ?? "side") === e && !(r != null && r.includes(p.key)));
  }, u = () => i(null), d = (() => {
    if (!a) return null;
    for (const { id: w } of s)
      for (const y of l(w)) {
        if (`${w}:${y.key}:popup` === a && y.popup) return y.popup(u);
        if (`${w}:${y.key}:dropdown` === a && y.dropdown) return y.dropdown(u);
      }
    return null;
  })(), f = A(null);
  D(() => {
    if (!a) return;
    const w = (p) => {
      var b;
      (b = f.current) != null && b.contains(p.target) || u();
    }, y = (p) => {
      p.key === "Escape" && u();
    };
    return document.addEventListener("pointerdown", w, !0), document.addEventListener("keydown", y), () => {
      document.removeEventListener("pointerdown", w, !0), document.removeEventListener("keydown", y);
    };
  }, [a]);
  const g = s.map((w) => {
    const y = l(w.id), p = e === "side" ? Zo([w]) : [];
    return !y.length && !p.length ? null : /* @__PURE__ */ $(ir, { children: [
      y.map((b) => {
        const v = `${w.id}:${b.key}`, h = b.Icon;
        return /* @__PURE__ */ $("span", { className: "reader-bar-tool-group", "data-has-dropdown": b.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ m(
            Z,
            {
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": b.label,
              title: (o == null ? void 0 : o[b.key]) ?? (b.title || b.label),
              disabled: !!(o != null && o[b.key]),
              "aria-pressed": !!b.pressed || a === `${v}:popup`,
              "aria-expanded": b.popup ? a === `${v}:popup` : void 0,
              "data-bar-tool": b.key,
              onClick: () => {
                var k;
                if (b.popup) {
                  i((S) => S === `${v}:popup` ? null : `${v}:popup`);
                  return;
                }
                (k = b.onClick) == null || k.call(b), u();
              },
              children: e === "compare" ? /* @__PURE__ */ m(er, { ...Us, "aria-hidden": !0 }) : b.mark ?? /* @__PURE__ */ m(h, { ...Re, "aria-hidden": !0 })
            }
          ),
          b.dropdown ? /* @__PURE__ */ m(
            Z,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${b.label}：选项`,
              title: `${b.label}的选项`,
              "aria-expanded": a === `${v}:dropdown`,
              "data-bar-tool-caret": b.key,
              onClick: () => i((k) => k === `${v}:dropdown` ? null : `${v}:dropdown`),
              children: /* @__PURE__ */ m(er, { ...Us, "aria-hidden": !0 })
            }
          ) : null
        ] }, v);
      }),
      p.length ? /* @__PURE__ */ m(wv, { active: t, tabs: p }) : null
    ] }, w.id);
  }).filter(Boolean);
  return g.length ? /* @__PURE__ */ $("div", { className: `reader-bar-tools is-${e}`, ref: f, role: "group", "aria-label": e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    g,
    d ? /* @__PURE__ */ m("div", { className: "reader-bar-tools-popup", children: d }) : null
  ] }) : null;
}
const Qa = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, C0 = [];
function $0({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ $("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ $(Z, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ m(Ti, { ...Re, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ m("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function D0({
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
  var R;
  const g = ((R = tt()) == null ? void 0 : R.regions) ?? C0, w = q(() => tm(g, a), [g, a]), [y, p] = N(-1);
  D(() => p(-1), [a]);
  const b = A(null), v = A(null), h = A(n);
  h.current = n, D(() => {
    if (c) return;
    const M = (x) => {
      var I, C;
      const E = x.target;
      !E || (I = v.current) != null && I.contains(E) || (C = E.closest) != null && C.call(E, ".reader-finder-toggles, [data-finder-toggle]") || h.current();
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
    const L = w[M];
    L && (p(M), r(L.itemId));
  }, P = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], T = P.includes(e) ? e : "search";
  return /* @__PURE__ */ $("aside", { ref: v, className: "reader-finder", "data-finder-tab": T, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${Qa[T]}`, children: [
    /* @__PURE__ */ $("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ m("div", { className: "reader-finder-tabs", role: "tablist", children: P.map((M) => /* @__PURE__ */ $(Z, { className: "reader-finder-tab", role: "tab", "aria-selected": T === M, onClick: () => t(M), children: [
        Qa[M],
        M === "issues" && f ? /* @__PURE__ */ m("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, M)) }),
      /* @__PURE__ */ m(Z, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ m(bt, { size: 16, strokeWidth: 2.1, "aria-hidden": !0 }) })
    ] }),
    T === "bookmarks" ? l : T === "visited" ? u : T === "issues" ? d : null,
    T !== "search" ? null : /* @__PURE__ */ $(xe, { children: [
      /* @__PURE__ */ $("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ m(
          Ro,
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
              lc(M.nativeEvent) || (M.key === "Enter" ? (M.preventDefault(), S(nm(y, w.length, M.shiftKey))) : M.key === "Escape" && (M.preventDefault(), c ? M.currentTarget.blur() : n())), M.stopPropagation();
            }
          }
        ),
        a ? /* @__PURE__ */ m("p", { className: "reader-finder-count", "aria-live": "polite", children: w.length === 0 ? "没有找到" : `${y >= 0 ? `第 ${y + 1} / ` : ""}${w.length >= 200 ? "200+ 处，只列前 200 处" : `${w.length} 处`}${y < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ m("ol", { ref: k, className: "reader-finder-list", children: w.map((M, L) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ $(Z, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": L === y ? "true" : void 0, onClick: () => S(L), children: [
        /* @__PURE__ */ $("span", { className: "reader-finder-entry-text", children: [
          M.snippet.slice(0, M.at),
          /* @__PURE__ */ m("mark", { children: M.snippet.slice(M.at, M.at + M.length) }),
          M.snippet.slice(M.at + M.length)
        ] }),
        /* @__PURE__ */ m("span", { className: "reader-finder-entry-page", children: M.page })
      ] }) }, M.itemId)) })
    ] })
  ] });
}
function kl(e, t = []) {
  for (const n of e)
    t.push(n), kl(n.children, t);
  return t;
}
const O0 = 24, fn = 28, ei = 15;
function Sl(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function F0(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: kl(o.children).map((s) => ({ id: s.id, title: s.title, page: s.page, depth: s.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, s = n[n.length - 1];
    r.level > 1 && s ? s.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function z0(e, t) {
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
function B0(e, t) {
  const n = Sl(e) > O0, r = Math.max(1, Math.ceil(e.length / fn)), o = [];
  if (e.forEach((i, c) => {
    const l = i.id === t.chapterId;
    if (!(c % r !== 0 && !l) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : l ? "chapter" : "" }), !(n && !l)))
      for (const u of i.children)
        u.depth > 2 && !l || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= fn) return o;
  const s = Math.max(0, o.findIndex((i) => i.state === "current")), a = Math.min(Math.max(0, s - Math.floor(fn / 2)), o.length - fn);
  return o.slice(a, a + fn);
}
function H0(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const s = o.title.toLowerCase().includes(n), a = o.children.filter((i) => i.title.toLowerCase().includes(n));
    s ? r.push(o) : a.length && r.push({ ...o, children: a });
  }
  return r;
}
const U0 = [];
function ti({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: s }) {
  var L, x;
  const a = ((L = tt()) == null ? void 0 : L.regions) ?? U0, i = ((x = dr()) == null ? void 0 : x.currentPage) ?? 1, c = q(() => F0(e, Zh(a)), [e, a]), l = q(() => z0(c, i), [c, i]), u = q(() => B0(c, l), [c, l]), d = Sl(c), [f, g] = N(""), w = q(() => H0(c, f), [c, f]), [y, p] = N(() => /* @__PURE__ */ new Set()), b = A(null), v = A(!1), h = () => {
    l.chapterId && !y.has(l.chapterId) && p((E) => new Set(E).add(l.chapterId)), v.current = !0;
  };
  if (D(() => {
    (r || o) && h();
  }, [r, o]), $e(() => {
    var E, I, C;
    v.current && (v.current = !1, (C = (I = (E = b.current) == null ? void 0 : E.querySelector('[aria-current="location"]')) == null ? void 0 : I.scrollIntoView) == null || C.call(I, { block: "center" }));
  }), !c.length) return null;
  const k = (E) => p((I) => {
    const C = new Set(I);
    return C.has(E) ? C.delete(E) : C.add(E), C;
  }), S = (E, I) => {
    p((C) => C.has(I) ? C : new Set(C).add(I)), E.itemId ? n(E.itemId) : E.page !== null && t(E.page);
  }, P = !!f.trim(), T = (E, I) => /* @__PURE__ */ $(
    Z,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(E.depth, 3),
      "aria-current": E.id === l.nodeId ? "location" : void 0,
      disabled: !E.itemId && E.page === null,
      title: E.page === null ? "这条书签没有指到页" : `${E.title}（第 ${E.page} 页）`,
      onClick: () => S(E, I),
      children: [
        /* @__PURE__ */ m("span", { className: "reader-toc-title", children: E.title }),
        E.page !== null ? /* @__PURE__ */ $("span", { className: "reader-toc-page", children: [
          "p.",
          E.page
        ] }) : null
      ]
    }
  ), R = r ? "取消固定" : "固定在左边", M = /* @__PURE__ */ $(xe, { children: [
    /* @__PURE__ */ $("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ m("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ m(Z, { className: "reader-toc-pin", "aria-label": R, title: R, "aria-pressed": r, onClick: () => s == null ? void 0 : s(!r), children: r ? /* @__PURE__ */ m(Lu, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ m(pi, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) })
    ] }),
    d > ei ? /* @__PURE__ */ $("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ m(Ti, { size: 13, "aria-hidden": !0 }),
      /* @__PURE__ */ m(
        Ro,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: f,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (E) => g(E.target.value),
          onKeyDown: (E) => {
            E.stopPropagation(), E.key === "Escape" && (f ? g("") : (E.currentTarget.blur(), r && !o && (s == null || s(!1))));
          }
        }
      ),
      f ? /* @__PURE__ */ m(Z, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => g(""), children: /* @__PURE__ */ m(bt, { size: 12, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ m("div", { className: "reader-toc-list", ref: b, children: w.length ? w.map((E) => {
      const I = P || y.has(E.id);
      return /* @__PURE__ */ $("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ $("div", { className: "reader-toc-chapter-row", children: [
          E.children.length ? /* @__PURE__ */ m(
            Z,
            {
              className: "reader-toc-caret",
              "aria-expanded": I,
              "aria-label": `${I ? "收起" : "展开"}「${E.title}」`,
              onClick: () => k(E.id),
              children: I ? /* @__PURE__ */ m(er, { size: 12, "aria-hidden": !0 }) : /* @__PURE__ */ m(Po, { size: 12, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ m("span", { className: "reader-toc-caret-space" }),
          T(E, E.id)
        ] }),
        I ? E.children.map((C) => /* @__PURE__ */ m("div", { children: T(C, E.id) }, C.id)) : null
      ] }, E.id);
    }) : /* @__PURE__ */ m("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ m("nav", { className: "reader-toc-dock", "aria-label": "目录", children: M }) : /* @__PURE__ */ $(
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
        /* @__PURE__ */ m("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((E) => /* @__PURE__ */ m("span", { className: "reader-toc-bar", "data-kind": E.kind, "data-state": E.state || void 0, "aria-hidden": !0 }, E.id)) }),
        /* @__PURE__ */ m("div", { className: "reader-toc-card", "data-compact": d <= ei ? "true" : void 0, children: M })
      ]
    }
  );
}
function j0({ active: e }) {
  return /* @__PURE__ */ $("div", { className: "reader-side-rail", role: "toolbar", "aria-orientation": "vertical", "aria-label": "面板和下载", children: [
    /* @__PURE__ */ m(go, { place: "side", active: e }),
    /* @__PURE__ */ m("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ m(y0, {})
  ] });
}
function W0(e) {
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
function K0(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let s = e.length - 1; s >= 0; s -= 1) if (e[s].page <= n) return s;
    return e.length - 1;
  }
  const o = e.findIndex((s) => s.page >= n);
  return o >= 0 ? o : 0;
}
const q0 = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, V0 = ["failed", "content", "layout"];
function X0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Y0(e, t, n) {
  const r = W0(e), [o, s] = N(-1);
  D(() => s(-1), [r]);
  const a = _((c) => {
    const l = r[c];
    !l || !n || (s(c), n(l.readerItemId));
  }, [r, n]), i = A({ issues: r, last: o, currentPage: t, goTo: a });
  return i.current = { issues: r, last: o, currentPage: t, goTo: a }, D(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || X0(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: g } = i.current, w = K0(u, d, f, l.shiftKey);
      w < 0 || (l.preventDefault(), g(w));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: a };
}
function J0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function G0(e) {
  var r, o;
  if (e.shiftKey || J0(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Fi}`)) && !Pn(t)) return null;
  const n = Number((o = (r = Xo(e).target) == null ? void 0 : r.closest(`[${Ne}]`)) == null ? void 0 : o.getAttribute(Ne)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function Z0({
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
    n.length ? /* @__PURE__ */ m("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((c) => /* @__PURE__ */ $(
      Z,
      {
        className: "reader-ink-menu-action",
        role: "menuitem",
        title: c.hint,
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
    r.map((c) => /* @__PURE__ */ m(ir, { children: c.render({ page: e.page, close: t }) }, c.id))
  ] });
}
function Q0({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ m("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ $("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ m("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ m(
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
const Tl = "retainpdf:reader:doc-theme:v1", ni = "data-reader-doc";
function El() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function ek(e = El()) {
  try {
    return (e == null ? void 0 : e.getItem(Tl)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function tk(e, t = El()) {
  try {
    t == null || t.setItem(Tl, e);
  } catch {
  }
}
function ri(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(ni, "dark") : t.removeAttribute(ni));
}
function nk() {
  const [e, t] = N(() => ek());
  D(() => {
    ri(e);
  }, [e]), D(() => () => ri("light"), []);
  const n = _(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return tk(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function rk({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: s, remove: a } = hs(e, t);
  return s.length ? /* @__PURE__ */ m("ol", { className: "reader-finder-list reader-bookmark-list", children: s.map((i) => /* @__PURE__ */ $("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ $(
      Z,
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
    /* @__PURE__ */ m(Z, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => a(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ m("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function ok({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ $("div", { className: "reader-issues", children: [
    /* @__PURE__ */ m("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    V0.map((o) => {
      const s = t.map((a, i) => ({ issue: a, index: i })).filter(({ issue: a }) => a.kind === o);
      return s.length ? /* @__PURE__ */ $("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ $("h4", { children: [
          q0[o],
          /* @__PURE__ */ m("span", { children: s.length })
        ] }),
        /* @__PURE__ */ m("ol", { children: s.map(({ issue: a, index: i }) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ $(Z, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ m("span", { className: "reader-issues-title", children: a.title }),
          /* @__PURE__ */ $("span", { className: "reader-issues-page", children: [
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
function sk(e, t) {
  let n = "";
  const r = (o) => {
    for (const s of o)
      s.page != null && s.page <= t && (n = s.title), r(s.children);
  };
  return r(e), n;
}
function ak(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function ik({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ $("div", { className: "reader-visited", children: [
    /* @__PURE__ */ m("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ m("ol", { className: "reader-finder-list reader-visited-list", children: e.map((s) => {
      const a = sk(t, s.page);
      return /* @__PURE__ */ m("li", { className: s.page === n ? "is-current" : "", children: /* @__PURE__ */ $(
        Z,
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
                ak(s.at, o)
              ] })
            ] }),
            /* @__PURE__ */ m("span", { className: "reader-finder-entry-page", children: s.page })
          ]
        }
      ) }, `${s.page}:${s.at}`);
    }) })
  ] });
}
function ck({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: s, setFinder: a, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: g } = e, w = tt(), y = dr(), p = (y == null ? void 0 : y.currentPage) ?? 1, b = n.issues.length;
  return /* @__PURE__ */ m(xe, { children: s ? /* @__PURE__ */ m(
    D0,
    {
      tab: s,
      onTab: a,
      onClose: () => a(null),
      onJump: d,
      query: i,
      onQuery: c,
      term: l,
      focusSignal: u,
      pinned: g,
      bookmarkPane: t ? /* @__PURE__ */ m(
        rk,
        {
          scope: t,
          regions: w == null ? void 0 : w.regions,
          currentPage: p,
          numPages: (y == null ? void 0 : y.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ m(
        ik,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: p,
          onVisit: (v) => {
            r.mark("去过"), r.restore(v);
          }
        }
      ) : void 0,
      issuesPane: b ? /* @__PURE__ */ m(ok, { nav: n }) : void 0,
      issueCount: b
    }
  ) : null });
}
function lk({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: s,
  translatedLayout: a = null
}) {
  return /* @__PURE__ */ m(xe, { children: n ? /* @__PURE__ */ m(
    Lw,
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
function uk(e) {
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
const dk = 720;
function fk(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= dk;
}
function hk(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function mk(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, s] = N(!1), a = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = uk({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: a,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = hh({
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
    d.current !== e.viewStateKey && gh({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, s(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: s, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function pk(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: s }) {
  const a = mh(e.liveTranslation), i = _(() => {
    a && e.goToPage(a, "source");
  }, [e.goToPage, a]), [c, l] = N(null);
  D(() => {
    s === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, s]);
  const u = c !== e.viewStateKey && yh({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: s
  }), d = q(() => r.sourcePaneToggle ? /* @__PURE__ */ m(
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
function gk() {
  const [e] = N(fg), t = Sg(e), n = yg(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function yk(e, t, n) {
  const r = A(e);
  D(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function bk(e, t, {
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
  translatedPane: g,
  panelHost: w = null,
  goToPage: y
}) {
  const { session: p, panes: b } = e, v = A(e.currentPage);
  v.current = e.currentPage;
  const h = _(() => v.current, []), k = q(() => ({
    documentId: p.documentId || "",
    jobId: p.jobId,
    title: p.title || "",
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: p.regions,
    metadata: p.readerMetadata,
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
    panelHost: w,
    visibleMode: c,
    setWorkspace: l,
    jumpToBlock: u,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: d,
    editBlock: f,
    currentPage: h,
    translatedPane: g
  }), [
    p.documentId,
    p.jobId,
    p.title,
    n,
    p.regions,
    p.readerMetadata,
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
    w,
    g
  ]), { contributionStore: S, contributions: P, reserveRight: T } = t, R = q(() => hg(P), [P]), M = q(() => bg(P), [P]), L = q(() => gg(P), [P]), x = q(() => mg(P), [P]), E = pg(P);
  return { readerApi: k, contributionStore: S, contributions: P, pageLayers: R, compareVersion: M, textMarks: L, menuSections: x, pointerTakenId: E, reserveRight: T };
}
function wk() {
  try {
    return et().translationEdit ?? null;
  } catch {
    return null;
  }
}
const vk = "这本书正在处理（翻译或排版），处理完才能改。", kk = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function Sk({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const s = wk(), a = `${e || ""}`.trim(), i = !!(s && a && r), c = sm(a), l = !t || En(t), u = dm(n), [d, f] = N(""), [g, w] = N(null), [y, p] = N(() => /* @__PURE__ */ new Map()), [b, v] = N(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [h, k] = N(() => /* @__PURE__ */ new Map()), [S, P] = N({ phase: "idle" }), T = A({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  D(() => {
    w(null), T.drafts.clear(), T.generation.current = null, k(/* @__PURE__ */ new Map()), P({ phase: "idle" });
  }, [a]), D(() => {
    if (f(""), !i || c || !s) return;
    let F = !1;
    return s.resolveOwnerJobId(a).then((j) => {
      F || f(`${j || a}`.trim() || a);
    }).catch(() => {
      F || f(a);
    }), () => {
      F = !0;
    };
  }, [i, c, s, a]), D(() => {
    if (p(/* @__PURE__ */ new Map()), !s || !d || !u || !l) return;
    let F = !1;
    return s.fetchRevisions(d).then((j) => {
      F || p(fm(j, u));
    }).catch(() => {
    }), () => {
      F = !0;
    };
  }, [s, d, u, l]);
  const R = S.phase === "running" && S.seenActive;
  D(() => {
    if (S.phase === "running") {
      if (!l) {
        R || P({ phase: "running", seenActive: !0 });
        return;
      }
      R && P(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [S.phase, R, l, t]);
  const M = q(() => {
    const F = new Map(y);
    if (b.renderedAt === u)
      for (const [j, G] of b.edits) F.set(j, G);
    return F;
  }, [y, b, u]), L = _((F) => {
    const j = `${F || ""}`.trim();
    j && w({ itemId: j, page: am(j) });
  }, []), x = _(() => w(null), []), E = _((F, j) => {
    v((G) => {
      const te = new Map(G.renderedAt === u ? G.edits : []);
      return te.set(F, j), { renderedAt: u, edits: te };
    }), k((G) => new Map(G).set(F, (G.get(F) || 0) + 1));
  }, [u]), I = _(async () => {
    if (!(!s || !a || S.phase === "submitting" || S.phase === "running")) {
      P({ phase: "submitting" });
      try {
        await s.rerender(a), P({ phase: "running", seenActive: !1 }), await o();
      } catch (F) {
        P({ phase: "failed", message: (F == null ? void 0 : F.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [s, a, S.phase, o]), C = c ? kk : !l || S.phase === "running" || S.phase === "submitting" ? vk : "";
  return q(() => ({
    available: i,
    blockedReason: C,
    port: s,
    ownerJobId: d,
    target: g,
    select: L,
    close: x,
    memory: T,
    pendingEdits: M,
    savedCounts: h,
    markSaved: E,
    rerender: S,
    startRerender: I
  }), [i, C, s, d, g, L, x, T, M, h, E, S, I]);
}
function Tk(e, t) {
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
function Ek(e, t, n) {
  const { session: r, sessionFiles: o } = e, s = Sk({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), a = s.select, i = e.setModeKeepingPage, c = r.regions, l = s.memory.drafts, u = _((f, g) => {
    sc(c, f) && (t === "source" && i("compare"), g != null && g.trim() && l.set(f, g), a(f));
  }, [c, a, t, i, l]);
  Tk(s.available ? u : null, n);
  const d = q(() => {
    if (!s.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [g, w] of s.savedCounts) f.set(g, (f.get(g) || 0) + w);
    return f;
  }, [e.revisedBlocks, s.savedCounts]);
  return { blockEdit: s, editBlock: u, revisedBlocks: d };
}
const xk = "reader-finder-input";
function Pk(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function Mk(e, t = typeof window > "u" ? null : window) {
  D(() => {
    if (!t) return;
    const n = (r) => {
      var s, a;
      if (!Pk(r)) return;
      const o = (s = t.document) == null ? void 0 : s.activeElement;
      (a = o == null ? void 0 : o.classList) != null && a.contains(xk) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const xl = "retainpdf.reader.sidebar.v1", Rk = ["search", "bookmarks", "visited", "issues"], Ik = 900;
function Ak() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(xl)) || "{}");
    return { tab: Rk.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function Nk(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(xl, JSON.stringify(e));
  } catch {
  }
}
function _k() {
  const e = `(min-width: ${Ik}px)`, [t, n] = N(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function Lk(e, t) {
  const [n] = N(Ak), [r, o] = N(null), [s, a] = N(n.tab), c = _k(), l = _((P) => {
    o(P), P && a(P);
  }, []);
  D(() => {
    Nk({ tab: r || s });
  }, [r, s]);
  const u = _(() => o((P) => P ? null : s), [s]), d = _((P) => {
    o((T) => T === P ? null : P), a(P);
  }, []), [f, g] = N(""), [w, y] = N("");
  D(() => {
    const P = f.replace(/\s+/gu, " ").trim(), T = window.setTimeout(() => y(P), P ? 150 : 0);
    return () => window.clearTimeout(T);
  }, [f]);
  const [p, b] = N(0), v = _(() => {
    l("search"), b((P) => P + 1);
  }, [l]);
  Mk(v);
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
    setFindQuery: g,
    findTerm: w,
    findFocus: p,
    jumpFromFinder: k,
    jumpToPageFromFinder: S
  };
}
const Ck = 1500, $k = 30, Dk = 450, oi = { back: [], forward: [], visited: [] };
function Pl(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, $k);
}
function Ok(e, t, n) {
  const r = Pl(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function Fk(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: s, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: s }
  };
}
function zk(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function Bk({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = N(oi), s = A({ shellEl: e, pane: t, history: r });
  s.current = { shellEl: e, pane: t, history: r };
  const a = A(0), i = A(0), c = A(null);
  D(() => {
    o(oi), a.current = 0;
  }, [n]), D(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = _(() => Vt(s.current.shellEl, s.current.pane), []), u = _((y) => Nt(s.current.shellEl, y, "auto", s.current.pane), []), d = _((y) => {
    if (i.current) return;
    const p = l();
    if (!p) return;
    const b = Date.now(), v = b - a.current < Ck;
    a.current = b, o((h) => Ok(h, { ...p, at: b, source: "跳走前" }, v)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const h = l();
      h && !i.current && o((k) => ({ ...k, visited: Pl(k.visited, { ...h, at: Date.now(), source: y }) }));
    }, Dk);
  }, [l]), f = _((y, p) => (...b) => {
    d(y), p(...b);
  }, [d]), g = _((y) => {
    const p = l();
    if (!p) return !1;
    const b = Fk(s.current.history, { ...p, at: Date.now(), source: "跳走前" }, y);
    return !b || !u(b.to) ? !1 : (a.current = 0, o(b.history), !0);
  }, [l, u]);
  D(() => {
    const y = (p) => {
      !p.altKey || p.metaKey || p.ctrlKey || p.shiftKey || p.defaultPrevented || p.key !== "ArrowLeft" && p.key !== "ArrowRight" || zk(p.target) || g(p.key === "ArrowLeft" ? "back" : "forward") && p.preventDefault();
    };
    return window.addEventListener("keydown", y), () => window.removeEventListener("keydown", y);
  }, [g]);
  const w = _(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: g, here: l, restore: u, pause: w };
}
const Hk = 250, Uk = 6, jk = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function Wk(e) {
  const [t, n] = N(null), r = A(e);
  return r.current = e, D(() => {
    let o = null, s = null, a = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), s = null, !a) return;
      const { from: p, release: b } = a;
      a = null;
      let v = 0;
      const h = () => {
        if (!r.current.restore(p) && v < 6) {
          v += 1, requestAnimationFrame(h);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(p), b();
        });
      };
      h(), n(null), i = !0, c != null && window.clearTimeout(c), c = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (p) => {
      var v, h;
      if (p.button !== 0 || p.pointerType === "touch" || p.metaKey || p.ctrlKey || p.shiftKey || p.altKey) return;
      const b = (h = (v = p.target) == null ? void 0 : v.closest) == null ? void 0 : h.call(v, jk);
      b && (b.classList.contains("reader-xref") && p.preventDefault(), s = { x: p.clientX, y: p.clientY, target: b }, l(), o = window.setTimeout(() => {
        var P, T;
        o = null;
        const k = r.current.here();
        if (!s || !k) return;
        const S = r.current.pause();
        a = { from: k, release: S }, n(k.page), (T = (P = window.getSelection) == null ? void 0 : P.call(window)) == null || T.removeAllRanges(), s.target.click();
      }, Hk));
    }, f = (p) => {
      !s || a || Math.hypot(p.clientX - s.x, p.clientY - s.y) > Uk && (l(), s = null);
    }, g = () => {
      a ? u() : (l(), s = null);
    }, w = (p) => {
      i && (i = !1, p.preventDefault(), p.stopPropagation());
    }, y = (p) => {
      p.key === "Escape" && a && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", g, !0), window.addEventListener("pointercancel", g, !0), window.addEventListener("blur", g), window.addEventListener("click", w, !0), window.addEventListener("keydown", y, !0), () => {
      l(), c != null && window.clearTimeout(c), a == null || a.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", g, !0), window.removeEventListener("pointercancel", g, !0), window.removeEventListener("blur", g), window.removeEventListener("click", w, !0), window.removeEventListener("keydown", y, !0);
    };
  }, []), { peekingFrom: t };
}
function Kk({ page: e }) {
  return e ? /* @__PURE__ */ $("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function qk(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Ui(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function Vk(e, t) {
  return t === null || e !== t;
}
function Xk(e, t) {
  const { boot: n } = e, r = A(null), o = A(null);
  D(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const s = Be(e.viewStateKey), a = qk({
          savedMode: s == null ? void 0 : s.mode,
          sourceViewOnly: t,
          viewportWidth: qt()
        });
        o.current = a.auto ? a.mode : null, a.mode && a.mode !== e.mode && e.setModeKeepingPage(a.mode);
        return;
      }
      Vk(e.mode, o.current) && (o.current = null, At(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const Yk = [];
function Jk(e) {
  const { sessionFiles: t } = e, [n, r] = N({}), o = A({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const s = _((p, b) => {
    r((v) => ({ ...v, [b]: { url: o.current[b], nodes: p } }));
  }, []), a = q(() => {
    const p = n.source;
    if (p && p.url === t.sourceUrl && p.nodes.length) return p.nodes;
    const b = n.translated;
    return b && b.url === t.translatedUrl && b.nodes.length ? b.nodes : Yk;
  }, [n, t.sourceUrl, t.translatedUrl]), i = A({}), [c, l] = N(0), u = _((p, b) => {
    i.current[b] = { url: o.current[b], pdf: p }, l((v) => v + 1);
  }, []), [d, f] = N(null), g = _((p) => f(p), []), w = _(() => f(null), []);
  D(() => f(null), [e.viewStateKey]);
  const y = q(() => {
    const p = (b, v) => {
      const h = i.current[b];
      return h && h.url === v ? h.pdf : null;
    };
    return { source: p("source", t.sourceUrl), translated: p("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: a, onPdfOutline: s, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: g, closeZoom: w, zoomDocuments: y };
}
const Gk = $o.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ $(xe, { children: [
    /* @__PURE__ */ m("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
}));
function Zk({ paper: e, onPaper: t }) {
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
    /* @__PURE__ */ m(Z, { className: "reader-react-hud-btn", "aria-label": "纸", title: "换一种纸", "aria-expanded": n, "aria-pressed": n, onClick: () => r((s) => !s), children: /* @__PURE__ */ m(Cu, { ...Re, "aria-hidden": !0 }) }),
    n ? /* @__PURE__ */ m("div", { className: "reader-book-paper-panel reader-floating-surface", children: /* @__PURE__ */ m(Fu, { label: "纸", value: e, options: Gk, columns: $o.length, onChange: t }) }) : null
  ] });
}
function Ml() {
  const e = jo();
  return q(() => {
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
const Qk = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function eS({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: s, paper: a, onPaper: i, shut: c, onShut: l }) {
  const { ink: u, notes: d } = Ml();
  return u ? /* @__PURE__ */ $("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ m(qc, { ink: u, titles: Qk }),
    t || !d ? null : /* @__PURE__ */ m(Z, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => s(!o), children: /* @__PURE__ */ m(Eo, { ...Re, "aria-hidden": !0 }) }),
    /* @__PURE__ */ m(Z, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ m(vi, { ...Re, "aria-hidden": !0 }) }),
    /* @__PURE__ */ m(Z, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ m($u, { ...Re, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ m(Z, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ m(Du, { ...Re, "aria-hidden": !0 }) }),
    /* @__PURE__ */ m(Zk, { paper: a, onPaper: i }),
    /* @__PURE__ */ m(Z, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: c ? "翻开" : "合上书", "aria-pressed": c, onClick: l, children: /* @__PURE__ */ m(Ou, { ...Re, "aria-hidden": !0 }) })
  ] }) : null;
}
const tS = 120, si = 12, nS = [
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
function rS(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > si && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > si) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, s = e.top + (e.bottom - e.top) * r / 8;
    if (Vn(t, o, e.top) || Vn(t, o, e.bottom) || Vn(t, e.left, s) || Vn(t, e.right, s)) return !0;
  }
  return !1;
}
function oS(e, t, n) {
  const r = () => e.querySelectorAll(nS);
  let o;
  const s = () => {
    o = void 0;
    const a = n();
    if (!a) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, rS(f, a.book, a.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(s, tS));
    },
    stop: () => {
      clearTimeout(o);
      for (const a of r()) a.removeAttribute("data-over");
    }
  };
}
const sS = 5, Nr = [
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
function aS({ stage: e, ink: t, lit: n, onLamp: r, pad: o, sheet: s, onSheet: a, onFrame: i }) {
  const c = A(null), l = A(null), u = s ? "pad" : mr(t);
  D(() => {
    const h = () => {
      var S, P;
      const k = new Map((((S = e.current) == null ? void 0 : S.desk.spots()) ?? []).map((T) => [T.key, T]));
      for (const T of ((P = c.current) == null ? void 0 : P.querySelectorAll("[data-desk]")) ?? []) {
        const R = k.get(T.dataset.desk ?? "");
        if (T.hidden = !R, !R) continue;
        const M = `translate(${(R.x - R.w / 2).toFixed(1)}px, ${(R.y - R.h / 2).toFixed(1)}px) rotate(${R.turn.toFixed(3)}rad)`;
        T.style.transform !== M && Object.assign(T.style, { transform: M, width: `${R.w.toFixed(1)}px`, height: `${R.h.toFixed(1)}px` });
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
      const [P, T, R] = oo("var(--bg)", S);
      (M = e.current) == null || M.desk.dress(Object.fromEntries(hr.map((L) => [L, oo(`var(--${L})`, S)])), P + T + R < 300);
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
    a(!1), t && Wc(t, h === "cup" ? null : h);
  }, f = (h) => {
    const k = c.current.getBoundingClientRect();
    return [h.clientX - k.left, h.clientY - k.top];
  }, g = (h) => (k) => {
    var M;
    const S = (M = e.current) == null ? void 0 : M.desk;
    if (k.button > 0 || !S) return;
    k.currentTarget.setPointerCapture(k.pointerId);
    const [P, T] = f(k), R = S.footOf(h);
    l.current = { thing: h, x: P, y: T, dx: R[0] - P, dy: R[1] - T, moved: !1 };
  }, w = (h) => {
    var T, R, M;
    const k = l.current, [S, P] = f(h);
    if (!k || !h.buttons) {
      const L = b(h.currentTarget.dataset.desk ?? "", [S, P]);
      h.currentTarget.title = v(L), (T = e.current) == null || T.desk.hover(L);
      return;
    }
    !k.moved && Math.hypot(S - k.x, P - k.y) < sS || (k.moved = !0, (R = c.current) == null || R.setAttribute("data-dragging", "true"), (M = e.current) == null || M.desk.drag(k.thing, S + k.dx, P + k.dy));
  }, y = () => {
    var h, k, S;
    (h = c.current) == null || h.removeAttribute("data-dragging"), (k = l.current) != null && k.moved && ((S = e.current) == null || S.desk.settle(l.current.thing));
  }, p = (h) => () => {
    const k = l.current;
    l.current = null, k != null && k.moved || d(k ? b(h, [k.x, k.y]) : h);
  }, b = (h, [k, S]) => {
    var P, T;
    return ((P = Nr.find((R) => R.key === h)) == null ? void 0 : P.thing) === "cup" ? ((T = e.current) == null ? void 0 : T.desk.penAt(k, S)) ?? h : h;
  }, v = (h) => {
    var k;
    return h === "lamp" || h === "shade" ? n ? "关灯（按住能挪）" : "开灯（按住能挪）" : u && (h === u || h === "cup") ? "放回去（Esc）" : ((k = Nr.find((S) => S.key === h)) == null ? void 0 : k.title) ?? "";
  };
  return /* @__PURE__ */ m("div", { ref: c, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: Nr.filter(({ thing: h }) => h === "pad" ? o : t || h === "lamp").map(({ key: h, thing: k, label: S }) => /* @__PURE__ */ m(
    Z,
    {
      hidden: !0,
      className: "reader-book-thing",
      "data-desk": h,
      "aria-label": S || void 0,
      "aria-hidden": S ? void 0 : !0,
      tabIndex: S ? void 0 : -1,
      "aria-pressed": k === "lamp" ? n : h === "cup" ? void 0 : u === h,
      title: v(h),
      onPointerDown: g(k),
      onPointerMove: w,
      onPointerUp: y,
      onPointerCancel: y,
      onPointerLeave: () => {
        var T;
        return (T = e.current) == null ? void 0 : T.desk.hover(null);
      },
      onClick: p(h)
    },
    h
  )) });
}
function iS({ stage: e, onFrame: t }) {
  var u;
  const n = (u = tt()) == null ? void 0 : u.regions, [r, o] = N(null);
  if (D(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [s, a, i, c] = r.line, l = vl(n, r.page);
  return /* @__PURE__ */ $("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ m("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - s, c - a), transform: `translate(${s}px, ${a}px) rotate(${Math.atan2(s - i, c - a)}rad)` } }),
    /* @__PURE__ */ $("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ m("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      l ? /* @__PURE__ */ m("span", { children: l }) : null
    ] })
  ] });
}
function cS({ stage: e, bookmarks: t, onFrame: n }) {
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
      Z,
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
const ze = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, Xn = 0.03, lS = 5e-3, _r = { wide: 0.03, high: 0.034 }, Rl = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', ms = (e) => !e.source && !e.anchor.selectedText, uS = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function Il(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const dS = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function Al(e, t, n = (ze.wide - 2 * ze.pad) / ze.font, r = ze.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(dS) ?? []) {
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
function Nl(e, t, n) {
  const r = (2 * ze.pad + Math.max(ze.minLines, t) * ze.font * ze.line) / n, o = e ?? { x: 1 - ze.wide / 2 - 0.02, y: 0.04 };
  return { x: An(o.x - ze.wide / 2, 0, 1 - ze.wide), y: An(o.y, 0, 1 - r), w: ze.wide, h: r };
}
function _l(e, t, n) {
  const r = _r.high / t;
  return { x: n ? 1 - _r.wide : 0, y: An(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: _r.wide, h: r };
}
function fS({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: s = null, moved: a = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (a == null ? void 0 : a.id) === u.id;
    if (u.id === s || (d ? a.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!ms(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: _l(u.anchor.point, n, r), ...f });
      continue;
    }
    const g = Al(Il(u.body), o), w = Nl(d ? a : u.anchor.point, g.length, n), y = c(u.id), p = y > 0 ? { up: y, box: { ...w, h: Math.max(lS / n, w.h * Math.cos(y * Math.PI / 2)) } } : { box: w, corner: { x: w.x + w.w - Xn, y: w.y + w.h - Xn / n, w: Xn, h: Xn / n } };
    l.push({ id: u.id, kind: "sheet", lines: g, ...p, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function hS(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: s }) => {
    const a = r === "tab" || s ? 0.012 : 0;
    return t >= o.x - a && t <= o.x + o.w + a && n >= o.y - a && n <= o.y + o.h + a;
  }) ?? null;
}
function mS({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function pS(e, t, n) {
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
function Ll(e) {
  const t = Jn.get(e);
  if (t !== void 0) return t;
  if (Yn ?? (Yn = document.createElement("canvas").getContext("2d")), !Yn) return [...e].length;
  Yn.font = `100px ${Rl}`;
  const n = Yn.measureText(e).width / 100;
  return Jn.size > 5e3 && Jn.clear(), Jn.set(e, n), n;
}
const ai = 900;
class gS {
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
      this.host.insertBefore(s.slot, (a == null ? void 0 : a.slot) ?? null), s.slot.style.left = `${o % 2 * (ai + 40)}px`, s.pieces = bS(s.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = ai / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), s = document.createElement("div");
    s.className = "reader-book-flat-page", s.setAttribute(Ne, `${t}`), s.setAttribute(Ie, this.pane), s.style.width = `${o.width}px`, s.style.height = `${o.height}px`;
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
    return i ? { node: i.node, offset: wS(i.node, o.slot.getBoundingClientRect().left + s) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [s, a] = yS(o.node.data, o.offset);
    return { start: { node: o.node, offset: s }, end: { node: o.node, offset: a } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function yS(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: s, isWordLike: a } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < s + o.length) return a === !1 && !o.trim() ? [s, s] : [s, s + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function ii(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function bS(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const s = o.parentElement.getBoundingClientRect();
    s.width < 0.5 || n.push({ node: o, left: s.left - t.left, top: s.top - t.top, right: s.right - t.left, bottom: s.bottom - t.top });
  }
  return n;
}
function wS(e, t) {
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
const vS = 420, Lr = 3, Cr = 9, Cl = 5, kS = 16, SS = 28, TS = 34, ci = (e) => e.pointerType === "mouse" ? Cl : kS;
class ES {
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
      const f = this.doing.kind === "maybe" || this.doing.kind === "edge" ? this.doing.down : null, g = this.doing.kind === "draw";
      if (!f && !g || (this.drop(), g)) return;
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
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], ci(t))) {
      jt(), this.doing = { kind: "edge", id: a, down: t };
      return;
    }
    const c = this.stage.inTheAir && !i || this.stage.pointers.size ? null : this.stage.spotAt(t.clientX, t.clientY);
    if (c && (o != null && o.sheet)) {
      jt(), this.doing = { kind: "stick", id: a };
      return;
    }
    const l = c && !s ? o == null ? void 0 : o.at(c) : null;
    if (c && l) {
      jt(), this.doing = { kind: "note", id: a, note: l, flip: !!l.up || mS(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
      return;
    }
    if (c && s && n) {
      if (jt(), s === "eraser") {
        this.doing = { kind: "erase", id: a, strokes: [], highlights: [] }, this.erase(c);
        return;
      }
      if (s === "highlighter" && r && this.text.onText(c.page, c.x, c.y)) {
        const f = this.text.wordAt(c.page, c.x, c.y);
        if (f) {
          this.doing = { kind: "select", id: a, page: c.page, from: f, words: !0, mark: !0 }, $r(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: a, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: s, color: s === "highlighter" ? "gold" : n.color, width: so[s], points: [[c.x, c.y]] } }, this.changed();
      return;
    }
    if (!s) {
      const f = t.pointerType !== "mouse" ? this.gripAt(t.clientX, t.clientY) : null;
      if (f) {
        this.doing = { kind: "select", id: a, ...f, words: !1, mark: !1 };
        return;
      }
    }
    const u = jt(), d = c && !s && this.text.onText(c.page, c.x, c.y) ? this.text.caretAt(c.page, c.x, c.y) : null;
    if (c && d) {
      const f = { kind: "maybe", id: a, down: t, page: c.page, from: d, quiet: u };
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), vS)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > Lr && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? Lr : Cr)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "edge") {
      if (this.stage.pointEdge([t.clientX, t.clientY], ci(t), SS) || !this.stage.hitPage(t.clientX, t.clientY)) return;
      this.doing = null, this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    if (n.kind === "stick" || n.kind === "idle" || n.kind === "cover") return;
    if (n.kind === "note") {
      const s = t.pointerType === "mouse" ? Lr : Cr;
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
        s.points = Yc(s.points, li(r.x), li(r.y)), this.changed();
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
      !r && o <= Cr && this.stage.onCover(t.clientX, t.clientY) && this.stage.unshut(), this.dragged = !0;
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
    if (n.pointEdge([t.clientX, t.clientY], Cl)) {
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
    !l || !this.text.onText(l.page, l.x, l.y) || (n.hover.target = 0, r.cursor = s != null && s.at(l.page, a, l.x, l.y) ? "pointer" : "text");
  }
  /** 手指按住不动：选上那个词。 */
  hold(t) {
    var r;
    if (((r = this.doing) == null ? void 0 : r.kind) !== "maybe") return;
    const n = this.text.wordAt(t.page, t.x, t.y);
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, $r(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), s = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!s) return;
    const a = ii(s.start, n.from.start) ? s.start : n.from.start, i = ii(n.from.end, s.end) ? s.end : n.from.end;
    $r(a, i);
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
      const g = l.node.parentElement.getBoundingClientRect(), w = f.slot.getBoundingClientRect(), y = document.createRange();
      y.setStart(l.node, l.offset), y.collapse(!0);
      const p = y.getBoundingClientRect().left || g.right, b = this.stage.pointOf(f.page, (p - w.left) / f.width, ((l === s ? g.top : g.bottom) - w.top) / f.height);
      if (b && Math.hypot(b[0] - t, b[1] - n) < TS) return { page: f.page, from: { start: u, end: u } };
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
    const s = this.text.slotOf(t.page), a = Xc(n.strokes, t.page, o, t.x, t.y, s ? s.height / s.width : 1.414);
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
const li = (e) => Math.min(1, Math.max(0, e));
function $r(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function jt() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const xS = 206, Gt = 10, $l = 60;
function PS({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: s } = t, { open: a, draft: i, error: c, setError: l } = s;
  D(() => {
    if (!c || a) return;
    const g = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(g);
  }, [c, a, l]);
  const u = a ? s.notes.find((g) => g.id === a.id) ?? null : null, d = (a == null ? void 0 : a.id) === Xt ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!a || !d) return c ? /* @__PURE__ */ m("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return a.editing ? /* @__PURE__ */ m(RS, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, a.id) : u ? /* @__PURE__ */ m(MS, { ...f, sheet: ms(u), children: /* @__PURE__ */ m(Rc, { note: u, anchor: d, editing: !1, notes: s, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function Dl(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const s = r ? Nl(t.point, n, o) : _l(t.point, o, e.onRightHand(t.page)), a = e.pointOf(t.page, s.x, s.y), i = e.pointOf(t.page, s.x + s.w, s.y);
  return a && i ? { x: a[0], y: a[1], w: Math.hypot(i[0] - a[0], i[1] - a[1]) } : null;
}
const ar = (e, t, n) => Math.max(t, Math.min(e, n));
function MS({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const s = A(null);
  return $e(() => {
    const a = () => {
      const l = s.current, u = Dl(e.current, t, ze.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const g = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${ar(g, Gt, d.clientWidth - l.offsetWidth - Gt)}px`, l.style.top = `${ar(u.y, Gt, d.clientHeight - l.offsetHeight - $l)}px`;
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
function RS({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: s, shown: a }) {
  const { state: i } = o, c = A(null), l = A(null), [u, d] = N((r == null ? void 0 : r.body) ?? ""), f = A(!1), g = A(!1), w = A(r);
  w.current = r;
  const y = A({ text: u, state: i, shown: a });
  y.current = { text: u, state: i, shown: a };
  const p = async () => {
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
      g.current || k.close();
    } catch {
      f.current = !1;
    }
  }, b = A(p);
  b.current = p;
  const v = A(!1);
  return D(() => {
    a ? v.current = !0 : v.current && b.current();
  }, [a]), D(() => (g.current = !1, () => {
    var h;
    g.current = !0, y.current.text.trim() !== (((h = w.current) == null ? void 0 : h.body) ?? "") && b.current();
  }), []), $e(() => {
    const h = l.current;
    h && (h.style.height = "0", h.style.height = `${h.scrollHeight}px`);
  }, [u]), $e(() => {
    const h = Al(Il((r == null ? void 0 : r.body) ?? ""), Ll).length;
    let k = !0;
    const S = () => {
      var I, C, F;
      const R = c.current, M = R == null ? void 0 : R.parentElement, L = Dl(e.current, t, h, !0);
      if (!R || !M || (R.style.visibility = L ? "" : "hidden", !L)) return;
      const x = Math.max(L.w, xS);
      if (R.style.width = `${x}px`, R.style.fontSize = `${x / ze.wide * ze.font}px`, R.style.left = `${ar(L.x + (L.w - x) / 2, Gt, M.clientWidth - x - Gt)}px`, R.style.top = `${ar(L.y, Gt, M.clientHeight - R.offsetHeight - $l)}px`, !k) return;
      k = !1, R.style.setProperty("--from", `${L.w / x}`), (I = l.current) == null || I.focus({ preventScroll: !0 });
      const E = ((C = l.current) == null ? void 0 : C.value.length) ?? 0;
      (F = l.current) == null || F.setSelectionRange(E, E);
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
      style: { fontFamily: Rl },
      role: "dialog",
      "aria-label": r ? "便签" : "新便签",
      onPointerDown: (h) => h.stopPropagation(),
      onMouseDown: (h) => {
        h.target === h.currentTarget && h.preventDefault();
      },
      onContextMenu: (h) => h.stopPropagation(),
      onWheel: (h) => h.stopPropagation(),
      children: [
        /* @__PURE__ */ m(
          Mo,
          {
            ref: l,
            rows: ze.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (h) => d(h.target.value),
            onBlur: (h) => {
              var k;
              (k = c.current) != null && k.contains(h.relatedTarget) || p();
            },
            onKeyDown: (h) => {
              h.key !== "Escape" && !(h.key === "Enter" && (h.metaKey || h.ctrlKey)) || (h.preventDefault(), h.stopPropagation(), p());
            }
          }
        ),
        r ? /* @__PURE__ */ m(Z, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (h) => h.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ m(cr, { size: 13, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ m("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const Ol = "retainpdf.reader.notes-up.v1", IS = 260;
function AS() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Ol)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function NS(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Ol, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function _S(e) {
  var p, b;
  const t = A(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, s = A(null), [a] = N(AS), i = A(/* @__PURE__ */ new Map()), c = _((v, h) => {
    if ((a.get(v) ?? 0) === h) return;
    cancelAnimationFrame(i.current.get(v) ?? 0);
    const k = a.get(v) ?? 0, S = performance.now(), P = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : IS, T = () => {
      const R = P ? Math.min(1, (performance.now() - S) / P) : 1, M = k + (h - k) * R * R * (3 - 2 * R);
      M > 0 ? a.set(v, M) : a.delete(v), R < 1 ? i.current.set(v, requestAnimationFrame(T)) : (i.current.delete(v), NS([...a.keys()])), t.current.refresh();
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
    const v = (h) => {
      h.key === "Escape" && (h.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", v, !0), () => window.removeEventListener("keydown", v, !0);
  }, [r, o]);
  const f = !!((b = e.notes) != null && b.state.open && !e.notes.state.open.editing);
  D(() => {
    var h;
    if (!f) return;
    if (r) {
      (h = t.current.notes) == null || h.state.close();
      return;
    }
    const v = (k) => {
      var S;
      k.key !== "Escape" || k.defaultPrevented || (k.preventDefault(), k.stopImmediatePropagation(), (S = t.current.notes) == null || S.state.close());
    };
    return window.addEventListener("keydown", v, !0), () => window.removeEventListener("keydown", v, !0);
  }, [f, r]);
  const g = _((v, h = () => !1) => {
    var R;
    const { notes: k, stage: S } = t.current, P = (R = S.current) == null ? void 0 : R.aspectOf(v);
    if (!k || !P) return [];
    const { open: T } = k.state;
    return fS({
      notes: k.state.notes,
      page: v,
      aspect: P,
      right: S.current.onRightHand(v),
      measure: Ll,
      hidden: T != null && T.editing ? T.id : null,
      moved: s.current,
      up: (M) => a.get(M) ?? 0,
      pointed: k.pointed && h(k.pointed.serial) ? k.pointed : null
    });
  }, [a]), w = q(() => ({
    at: (v) => hS(g(v.page), v.x, v.y),
    leave: () => {
      var h, k, S;
      const v = (h = t.current.notes) == null ? void 0 : h.state;
      return v != null && v.open ? (v.open.editing ? (S = (k = document.activeElement) == null ? void 0 : k.blur) == null || S.call(k) : v.close(), !0) : !1;
    },
    open: (v) => {
      var S;
      const h = (S = t.current.notes) == null ? void 0 : S.state, k = h == null ? void 0 : h.notes.find((P) => P.id === v);
      k && h.setOpen({ id: v, editing: ms(k) && !uS(k.body) });
    },
    flip: (v) => c(v, a.get(v) ? 0 : 1),
    stick: (v) => {
      const { notes: h, pane: k, setSheet: S } = t.current;
      S(!1), h == null || h.state.startDraft(pS(v, k, h.versionId));
    },
    drag: (v) => {
      s.current = v, t.current.refresh();
    },
    drop: () => {
      var M, L;
      const v = s.current, { notes: h, history: k } = t.current, S = v && ((M = h == null ? void 0 : h.state.notes.find((x) => x.id === v.id)) == null ? void 0 : M.anchor), P = v && ((L = g(v.page).find((x) => x.id === v.id)) == null ? void 0 : L.box);
      if (s.current = null, !v || !S || !P) {
        t.current.refresh();
        return;
      }
      const T = { ...S, page: v.page, itemId: null, point: { x: P.x + P.w / 2, y: P.y } }, R = (x) => {
        var E;
        return (E = t.current.notes) == null ? void 0 : E.state.move(v.id, x);
      };
      R(T), k.push({ undo: () => R(S), redo: () => R(T) });
    }
  }), [g, c, a]), y = _(() => t.current.notes ? { ...w, sheet: t.current.sheet } : null, [w]);
  return { on: g, forHand: y };
}
const ui = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), di = 1600;
function Dr(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function LS(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, s) => s + 1), r = await Promise.all(n.map(async (o) => {
    const { width: s, height: a } = (await e.getPage(o)).getViewport({ scale: 1 });
    return s / a;
  }));
  return r.sort((o, s) => o - s)[Math.floor(r.length / 2)];
}
function CS({ book: e }) {
  var Me, pe;
  const t = ((Me = dr()) == null ? void 0 : Me.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: s, lit: a, sheet: i, setSheet: c, toggleLamp: l, onDesk: u, onLit: d, onPage: f, onZoom: g, page: w, pageTo: y, paper: p, shut: b, onShut: v } = e, { bookmarks: h } = hs(e.scope), k = A(null), S = A(null), P = A(null), T = A(null), R = Ml(), M = A({ tools: R, history: s, pane: r });
  M.current = { tools: R, history: s, pane: r };
  const L = A(/* @__PURE__ */ new Set()), x = _((U) => (L.current.add(U), () => {
    L.current.delete(U);
  }), []), E = A({ serial: 0, over: 0 }), I = A(null), C = A(null), F = A(e.page);
  F.current = e.page;
  const j = A(p);
  j.current = p;
  const [G, te] = N("loading"), re = _((U) => (U !== E.current.serial && (E.current = { serial: U, over: performance.now() + di }, setTimeout(() => me.current(), di + 20)), performance.now() < E.current.over), []), me = A(() => {
  }), { on: fe, forHand: Q } = _S({ notes: R.notes, ink: R.ink, pane: r, history: s, sheet: i, setSheet: c, stage: C, refresh: () => me.current() }), ge = _(() => {
    var ae;
    const U = C.current, O = I.current;
    if (!U || !O) return;
    const z = T.current, X = S.current, J = ((ae = globalThis.getSelection) == null ? void 0 : ae.call(globalThis)) ?? null, ye = !!(X && (J != null && J.rangeCount) && !J.isCollapsed && X.contains(J.getRangeAt(0).startContainer)) ? Fc(J) : [], de = z != null && z.marking ? "mark" : "pick";
    U.setMarks((he) => {
      var Se, Ae;
      const ie = fe(he, re), H = M.current.tools.paint(he, M.current.pane).map((ve) => ve.kind === "highlight" && ve.pointed && !re(ve.pointed) ? { ...ve, pointed: void 0 } : ve);
      ((Se = z == null ? void 0 : z.live) == null ? void 0 : Se.page) === he && H.push({ kind: "stroke", id: `live-${z.live.stroke.points.length}`, ...z.live.stroke });
      const V = (Ae = ye.find((ve) => ve.page === he)) == null ? void 0 : Ae.rects;
      if (!H.length && !V && !ie.length) return null;
      const oe = !!(z != null && z.touch && !z.marking && ye.length === 1), Ee = JSON.stringify([
        H.map((ve) => ve.kind === "highlight" ? [ve.id, ve.pointed ?? 0, ve.rects.length] : [ve.id, ve.color, ve.points.length]),
        (V == null ? void 0 : V.map((ve) => [ve.x, ve.y, ve.w, ve.h].map((He) => +He.toFixed(5)))) ?? null,
        de,
        oe,
        ie
      ]);
      return { paints: H, notes: ie, selection: V ? { rects: V, tone: de, ends: oe } : null, key: Ee };
    }, (he) => Uc(`var(--${he})`, O));
  }, [fe, re]);
  me.current = ge, D(() => {
    const U = I.current;
    if (!U || !n || t < 1) return;
    let O = null, z = !1;
    te("loading");
    const X = ui(U.clientWidth), J = new ResizeObserver(() => {
      Object.assign(X, ui(U.clientWidth)), O == null || O.resize();
    }), se = oS(k.current.parentElement, U, () => O && {
      book: O.outline(),
      things: O.desk.spots().map(({ x: V, y: oe, w: Ee, h: Se }) => ({ left: V - Ee / 2, right: V + Ee / 2, top: oe - Se / 2, bottom: oe + Se / 2 }))
    }), ye = () => O == null ? void 0 : O.setBackground(getComputedStyle(U).backgroundColor), de = new MutationObserver(ye);
    (async () => {
      const [{ BookStage: V }, oe] = await Promise.all([import("./book-stage-DYjdiYaW.js"), LS(n, t)]);
      if (z) return;
      O = C.current = new V({
        canvas: U,
        pdf: n,
        numPages: t,
        aspect: oe,
        room: X,
        onPage: f,
        onZoom: g,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var Se;
          return (Se = k.current) == null ? void 0 : Se.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const Se of L.current) Se();
          u(!!(O != null && O.desk.on)), d(!!(O != null && O.desk.lit)), se.check();
        },
        page: F.current,
        onShut: v,
        paper: j.current,
        background: getComputedStyle(U).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const Ee = P.current = new gS(S.current, M.current.pane, n);
      T.current = new ES(O, Ee, () => ({
        notes: Q(),
        ink: M.current.tools.ink,
        marker: M.current.tools.marker,
        history: M.current.history,
        pane: M.current.pane
      }), ge), o.current = {
        goToPage: (Se) => O == null ? void 0 : O.goToPage(Se),
        turn: (Se) => O == null ? void 0 : O.turn(Se),
        zoomBy: (Se) => O == null ? void 0 : O.zoomBy(Se),
        zoomReset: () => O == null ? void 0 : O.zoomReset(),
        toggleLamp: () => O == null ? void 0 : O.desk.toggleLamp(),
        toggleShut: () => (O == null ? void 0 : O.phase) === "shut" || (O == null ? void 0 : O.phase) === "closing" ? O.unshut() : O == null ? void 0 : O.shut()
      }, O.reportAgain(), ge(), J.observe(U), de.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), te("ready");
    })().catch((V) => {
      z || (console.warn("[reader] 书本没打开：", V), te("failed"));
    });
    const ae = (V) => {
      V.preventDefault();
      const { deltaX: oe, deltaY: Ee, deltaMode: Se, ctrlKey: Ae, metaKey: ve } = V;
      O == null || O.wheel({ ...Dr(V, U), deltaX: oe, deltaY: Ee, deltaMode: Se, ctrlKey: Ae, metaKey: ve });
    }, he = (V) => {
      var Ee;
      if (V.defaultPrevented || V.metaKey || V.ctrlKey || V.altKey || V.shiftKey || V.key !== "ArrowLeft" && V.key !== "ArrowRight") return;
      const oe = V.target;
      (Ee = oe == null ? void 0 : oe.closest) != null && Ee.call(oe, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || nc(oe) || (V.preventDefault(), O == null || O.turn(V.key === "ArrowRight" ? 1 : -1));
    }, ie = k.current;
    ie == null || ie.addEventListener("wheel", ae, { passive: !1 });
    const H = ie ? wc(ie, () => {
      if (!(O != null && O.zoomed) || O.pointers.size) return null;
      const V = O.takeHold();
      return { move: (oe, Ee) => O == null ? void 0 : O.carry(V, oe, Ee), cursor: O.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", he), () => {
      var V, oe;
      z = !0, J.disconnect(), de.disconnect(), se.stop(), ie == null || ie.removeEventListener("wheel", ae), H == null || H(), window.removeEventListener("keydown", he), o.current = null, v(!1), (V = T.current) == null || V.drop(), T.current = null, (oe = P.current) == null || oe.clear(), P.current = null, C.current = null, O == null || O.dispose();
    };
  }, [n, t, o, u, d, f, v, g, ge, Q]), D(() => {
    var U;
    G === "ready" && ((U = C.current) == null || U.setPaper(p));
  }, [G, p]);
  const K = (pe = R.ink) == null ? void 0 : pe.setTool;
  D(() => {
    var U, O, z;
    b && ((U = T.current) == null || U.drop(), K == null || K(null), c(!1), P.current && ((z = (O = globalThis.getSelection) == null ? void 0 : O.call(globalThis)) == null || z.removeAllRanges()));
  }, [b, K, c]), D(() => {
    var U;
    G === "ready" && ((U = P.current) == null || U.show(w === y ? [w] : [w, y]).catch(() => {
    }));
  }, [G, w, y, n]), D(ge, [ge, R, G]), D(() => {
    let U = 0;
    const O = () => {
      cancelAnimationFrame(U), U = requestAnimationFrame(ge);
    };
    return document.addEventListener("selectionchange", O), () => {
      cancelAnimationFrame(U), document.removeEventListener("selectionchange", O);
    };
  }, [ge]), D(() => {
    const U = k.current;
    if (U)
      return Mb(U, {
        flatten: (O, z) => {
          var ae, he;
          const X = I.current, J = X == null ? void 0 : X.getBoundingClientRect(), se = J && ((ae = C.current) == null ? void 0 : ae.spotAt(O - J.left, z - J.top)), ye = se && ((he = P.current) == null ? void 0 : he.slotOf(se.page));
          if (!ye) return null;
          const de = ye.slot.getBoundingClientRect();
          return { target: ye.slot, clientX: de.left + se.x * de.width, clientY: de.top + se.y * de.height };
        },
        project: (O) => {
          var ae, he, ie;
          const z = [...((ae = S.current) == null ? void 0 : ae.children) ?? []].find((H) => {
            const V = H.getBoundingClientRect();
            return O.left < V.right && O.right > V.left;
          }), X = z && Yo(z), J = (he = I.current) == null ? void 0 : he.getBoundingClientRect();
          if (!X || !J) return null;
          const se = [];
          for (const H of [O.left, O.right])
            for (const V of [O.top, O.bottom]) {
              const oe = (ie = C.current) == null ? void 0 : ie.pointOf(X.page, (H - X.left) / X.width, (V - X.top) / X.height);
              if (!oe) return null;
              se.push(oe);
            }
          const ye = se.map((H) => H[0] + J.left), de = se.map((H) => H[1] + J.top);
          return { left: Math.min(...ye), right: Math.max(...ye), top: Math.min(...de), bottom: Math.max(...de) };
        }
      });
  }, []), D(() => {
    const U = I.current, O = (z) => {
      var X;
      (X = T.current) != null && X.dragged && z.stopPropagation();
    };
    return U == null || U.addEventListener("click", O), () => U == null ? void 0 : U.removeEventListener("click", O);
  }, [n]);
  const ne = (U) => (O) => {
    var ie;
    const z = T.current;
    if (!z || O.button > 0) return;
    if (U === "down" && O.currentTarget.setPointerCapture(O.pointerId), O.pointerType === "touch") {
      const { clientX: H, clientY: V } = Dr(O, O.currentTarget);
      (ie = C.current) == null || ie.desk.point(U === "up" ? null : [H, V]);
    }
    const { pointerId: X, pointerType: J, buttons: se, width: ye, height: de, timeStamp: ae, type: he } = O;
    z[U]({ pointerId: X, pointerType: J, buttons: se, width: ye, height: de, timeStamp: ae, type: he, ...Dr(O, O.currentTarget) });
  };
  return /* @__PURE__ */ $("div", { ref: k, className: "reader-book", "data-reader-book": G, onPointerMoveCapture: (U) => {
    var z, X;
    const O = U.pointerType === "touch" ? null : (z = I.current) == null ? void 0 : z.getBoundingClientRect();
    O && ((X = C.current) == null || X.desk.point([U.clientX - O.left, U.clientY - O.top]));
  }, onPointerLeave: () => {
    var U, O;
    !((U = R.ink) != null && U.tool) && !i && ((O = C.current) == null || O.desk.point(null));
  }, children: [
    /* @__PURE__ */ m(
      "canvas",
      {
        ref: I,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": b ? `书本，合着，读到第 ${e.page} 页` : `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: ne("down"),
        onMouseDown: (U) => {
          var O;
          (O = T.current) != null && O.dragged && U.preventDefault();
        },
        onPointerMove: ne("move"),
        onPointerUp: ne("up"),
        onPointerCancel: ne("up"),
        onPointerLeave: () => {
          var U;
          return (U = T.current) == null ? void 0 : U.leave();
        }
      },
      Gn(n)
    ),
    G === "ready" ? /* @__PURE__ */ m(cS, { stage: C, bookmarks: h, onFrame: x }, `flags-${Gn(n)}`) : null,
    G === "ready" ? /* @__PURE__ */ m(aS, { stage: C, ink: R.ink, lit: a, onLamp: l, pad: !!R.notes, sheet: i, onSheet: c, onFrame: x }, `desk-${Gn(n)}`) : null,
    G === "ready" ? /* @__PURE__ */ m(iS, { stage: C, onFrame: x }, `edge-${Gn(n)}`) : null,
    G === "ready" && R.notes ? /* @__PURE__ */ m(PS, { stage: C, notes: R.notes, history: s, pages: [w, y], onFrame: x }) : null,
    /* @__PURE__ */ m("div", { ref: S, className: "reader-book-flat" }),
    G === "ready" ? null : /* @__PURE__ */ m("p", { className: "reader-book-note", role: "status", children: G === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const Or = /* @__PURE__ */ new WeakMap();
let $S = 1;
function Gn(e) {
  return e ? (Or.has(e) || Or.set(e, $S++), Or.get(e)) : 0;
}
function DS(e, t) {
  const n = A([]), r = A([]), o = A(Promise.resolve()), [, s] = N(0), a = _(() => s((g) => g + 1), []);
  D(() => {
    n.current = [], r.current = [], a();
  }, [t, a]);
  const i = _((g) => {
    n.current = [...n.current.slice(-49), g], r.current = [], a();
  }, [a]), c = _((g, w, y) => {
    const p = g.current.pop();
    p && (w.current.push(p), o.current = o.current.then(() => p[y]()).catch(() => {
    }), a());
  }, [a]), l = _(() => c(n, r, "undo"), [c]), u = _(() => c(r, n, "redo"), [c]);
  D(() => {
    if (!e) return;
    const g = (w) => {
      !(w.metaKey || w.ctrlKey) || w.altKey || w.key.toLowerCase() !== "z" || w.target instanceof Element && w.target.closest("input, textarea, select, [contenteditable='true']") || !(w.shiftKey ? r : n).current.length || (w.preventDefault(), w.stopImmediatePropagation(), w.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", g, !0), () => window.removeEventListener("keydown", g, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return q(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const OS = 350, FS = 300, zS = 1200;
function BS({ persistenceKey: e, available: t, pane: n, documents: r, loadTranslatedPdf: o, currentPage: s, goToPage: a, handle: i }) {
  const [c, l] = N(() => {
    var K;
    return ((K = Be(e)) == null ? void 0 : K.book) === !0;
  });
  D(() => {
    var K;
    return l(((K = Be(e)) == null ? void 0 : K.book) === !0);
  }, [e]);
  const u = c && t, [d, f] = N(() => {
    var K;
    return ((K = Be(e)) == null ? void 0 : K.bookPaper) ?? Ls;
  });
  D(() => {
    var K;
    return f(((K = Be(e)) == null ? void 0 : K.bookPaper) ?? Ls);
  }, [e]);
  const g = _((K) => {
    At(e, { bookPaper: K }), f(K);
  }, [e]), [w, y] = N(s), p = A(w);
  p.current = w;
  const [b, v] = N(s), [h, k] = N(1), [S, P] = N(!1), [T, R] = N(!1), [M, L] = N(!1);
  D(() => L(!1), [u, n, e]);
  const [x, E] = N(!1), I = _(() => {
    var K;
    return (K = i.current) == null ? void 0 : K.toggleShut();
  }, [i]), C = _(() => {
    var K;
    return (K = i.current) == null ? void 0 : K.toggleLamp();
  }, [i]), F = DS(u, `${e}:${n}`), j = A({ page: s, goToPage: a, syncedAt: -1 / 0 });
  j.current.page = s, j.current.goToPage = a;
  const G = A(void 0), te = _((K) => {
    K ? (y(j.current.page), k(1)) : G.current && (clearTimeout(G.current), G.current = void 0, y((ne) => (queueMicrotask(() => j.current.goToPage(ne)), ne))), At(e, { book: K }), l(K);
  }, [e]), re = _(() => te(!c), [te, c]), me = _((K, ne) => {
    y(K), v(ne);
    const le = hn(K, "cover") === hn(p.current, "cover");
    p.current = K, !le && (clearTimeout(G.current), G.current = setTimeout(() => {
      G.current = void 0, hn(K, "cover") !== hn(j.current.page, "cover") && (j.current.syncedAt = performance.now(), j.current.goToPage(K));
    }, OS));
  }, []);
  D(() => () => clearTimeout(G.current), []), D(() => {
    if (!u) return;
    i.current || y(s);
    const K = setTimeout(() => {
      var ne;
      G.current || performance.now() - j.current.syncedAt < zS || (ne = i.current) == null || ne.goToPage(s);
    }, FS);
    return () => clearTimeout(K);
  }, [s, u, i]);
  const fe = r[n], [Q, ge] = N(null);
  return D(() => {
    if (ge(null), !u || fe || n !== "translated") return;
    let K = !1;
    return o().then((ne) => {
      K || ge(ne);
    }), () => {
      K = !0;
    };
  }, [u, fe, n, o]), q(
    () => ({ on: u, pane: n, pdf: fe ?? Q, page: w, pageTo: Math.max(w, b), zoom: h, desk: S, lit: T, sheet: M, setSheet: L, shut: x, onShut: E, toggleShut: I, scope: e, paper: d, setPaper: g, history: F, handle: i, setOn: te, toggle: re, toggleLamp: C, onPage: me, onZoom: k, onDesk: P, onLit: R }),
    [u, n, fe, Q, w, b, h, S, T, M, x, I, e, d, g, F, i, te, re, C, me]
  );
}
const HS = ["ink"], US = { crop: "截图：书本里还不能用" };
function jS() {
  const e = Ph(), { boot: t, panes: n, session: r } = e, o = Bk({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: s } = o, a = Wk(o), i = A(null), c = _((we, Oe, wt = "跳转") => {
    var gs;
    s(wt), (gs = i.current) == null || gs.goToPage(we), e.goToPage(we, Oe);
  }, [s, e.goToPage]), l = _((we, Oe, wt = "跳转") => {
    s(wt), e.jumpToAnchor({ block_id: we }, Oe);
  }, [s, e.jumpToAnchor]), u = _((we) => c(we, void 0, "目录"), [c]), d = _((we) => l(we, void 0, "目录"), [l]), f = _((we) => c(we, void 0, "页码"), [c]), g = R0(e.viewStateKey), w = g.panel, y = g.setPanel, p = w !== null, b = gk(), { reserveRight: v } = b, h = p || v > 0, k = w ? bv(w) : 0, S = p ? k : v, P = Lk(e, s), { finder: T, findTerm: R } = P, M = !!T && P.pinned, [L, x] = N(!1), E = L && P.pinned, I = _(() => {
    y(null);
  }, []);
  yk(v, w, I);
  const { liveTranslationVisible: C, setLiveTranslationVisible: F, paneComposition: j, liveToggles: G, sourceViewOnly: te, visiblePdfMode: re } = mk(
    e,
    p,
    fk(e.shell.shellWidth, h || M || E)
  );
  Xk(e, te);
  const me = w || (e.mode === "compare" ? "compare" : "reading"), { docDark: fe, toggleDocDark: Q } = nk(), { latestLivePage: ge, jumpToLatestLivePage: K, offerCompletion: ne, setCompletionDismissedKey: le, sourcePaneAction: Me } = pk(e, {
    liveTranslationVisible: C,
    setLiveTranslationVisible: F,
    liveToggles: G,
    sourceViewOnly: te,
    visiblePdfMode: re
  }), pe = _((we) => {
    const Oe = hk(we, e.liveTranslationAvailable);
    Oe !== null && F(Oe), e.setModeKeepingPage(we);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), U = _((we) => {
    y(we);
  }, []), [O] = N(_0), z = _((we) => e.jumpToAnchor({ block_id: we }), [e.jumpToAnchor]), X = _((we) => l(we, void 0, "待改"), [l]), J = Y0(e.sourceOnly ? "" : r.jobId, e.currentPage, X), [se, ye] = N(null), de = l, { bookmarks: ae, onPdfOutline: he, onPdfDocument: ie, zoomItem: H, setZoomItem: V, zoomBlock: oe, closeZoom: Ee, zoomDocuments: Se } = Jk(e), { blockEdit: Ae, editBlock: ve, revisedBlocks: He } = Ek(e, re, O), [Ve, rt] = N(null), Je = _(() => rt(null), []), ot = kb({ documentId: r.documentId, jobId: r.jobId }), [Ge, dt] = N(!1), De = Ge ? null : r.translatedLayout, Ue = e.sessionFiles.translatedUrl, je = A(null), Ke = _(() => {
    var we;
    if (!Ue) return Promise.resolve(null);
    if (((we = je.current) == null ? void 0 : we.url) !== Ue) {
      const Oe = Ni(Ue).catch((wt) => (console.warn("[reader] 译文 PDF 没读到：", wt), je.current = null, null));
      je.current = { url: Ue, promise: Oe };
    }
    return je.current.promise;
  }, [Ue]), be = BS({
    persistenceKey: e.viewStateKey,
    available: re !== "compare" && e.showHud,
    pane: re === "translated" ? "translated" : "source",
    documents: Se,
    loadTranslatedPdf: Ke,
    currentPage: e.currentPage,
    goToPage: e.goToPage,
    handle: i
  }), zt = _(() => {
    be.on && be.setOn(!1), (!be.on || e.spread === "off") && e.toggleSpread();
  }, [be, e.spread, e.toggleSpread]);
  _h({
    toggleDocDark: be.on ? void 0 : Q,
    mode: re,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    zoomBook: be.on ? i : void 0,
    currentPage: be.on ? be.page : e.currentPage,
    numPages: n.hudNumPages,
    goToPage: f,
    spread: be.on ? "cover" : e.layoutSpread,
    toggleSpread: zt,
    enabled: e.showHud
  });
  const W = q(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: Ge,
      setUsePdf: dt,
      layout: De,
      loadPdf: Ke
    }),
    [r.translatedLayout, Ge, De, Ke]
  ), {
    readerApi: B,
    contributionStore: Y,
    contributions: ee,
    pageLayers: ue,
    compareVersion: ke,
    textMarks: ce,
    menuSections: Te,
    pointerTakenId: Ce
  } = bk(e, b, {
    translationVersions: ot,
    bookmarks: ae,
    regionHover: O,
    assistantPanel: w,
    closeAssistant: I,
    openAssistant: U,
    visiblePdfMode: re,
    changeWorkspace: pe,
    jumpToBlockIn: de,
    zoomDocuments: Se,
    editBlock: Ae.available && !Ae.blockedReason ? ve : null,
    translatedPane: W,
    panelHost: se,
    goToPage: c
  }), ps = !!Ce, [Fl, zl] = N([]), Bl = q(() => ({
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
    regionHover: O,
    jumpToBlock: z,
    revisedBlocks: He,
    onPdfOutline: he,
    onPdfDocument: ie,
    zoomBlock: oe,
    textMarks: ce,
    pageLayers: ue,
    editBlock: Ae.available ? ve : void 0,
    blockEdit: Ae,
    editShowsSource: re !== "compare",
    findTerm: T === "search" ? R : "",
    compareVersion: ke,
    translatedLayout: De,
    pointerTaken: ps,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: te,
    download: e.download,
    goToPage: f,
    assistant: { select: U, close: I },
    docDark: fe,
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
    O,
    z,
    He,
    he,
    ie,
    oe,
    ce,
    ue,
    Ae,
    ve,
    re,
    T,
    R,
    ke,
    De,
    ps,
    e.sourceOnly,
    te,
    e.download,
    f,
    U,
    I,
    fe,
    Q
  ]), Hl = q(() => ({
    currentPage: be.on ? be.page : e.currentPage,
    numPages: n.hudNumPages
  }), [be.on, be.page, e.currentPage, n.hudNumPages]), Ul = [
    Di,
    `is-workspace-${me}`,
    p ? "is-assistant-open" : "",
    T ? "is-finder-open" : "",
    M ? "is-sidebar-pinned" : "",
    E ? "is-toc-docked" : "",
    j.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ m(vg, { api: B, store: Y, children: /* @__PURE__ */ m(kp, { value: Bl, hud: Hl, children: /* @__PURE__ */ $(
    "div",
    {
      className: Ul,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": me,
      "data-pointer-taken": Ce || void 0,
      onContextMenu: (we) => {
        const Oe = G0(we);
        if (!Oe) return;
        const wt = [
          ..._b(),
          ...sa(ee, { ...Xo(we), page: Oe.page })
        ];
        !wt.length && !Te.length || (we.preventDefault(), zl(wt), rt(Oe));
      },
      children: [
        /* @__PURE__ */ $("div", { className: "reader-workspace", children: [
          E ? /* @__PURE__ */ m(ti, { bookmarks: ae, onJumpPage: u, onJumpBlock: d, pinned: !0, docked: !0, onPinChange: x }) : null,
          /* @__PURE__ */ m(ck, { state: P, bookmarkScope: e.viewStateKey, issues: J, journal: o, outline: ae }),
          /* @__PURE__ */ $("div", { className: "reader-stage", children: [
            /* @__PURE__ */ m(
              dg,
              {
                mode: re,
                documentReady: !!r.jobId,
                sourceViewOnly: te,
                onModeChange: pe,
                compareExtra: /* @__PURE__ */ m(go, { place: "compare" }),
                liveTranslation: G.topBarPill ? {
                  visible: C,
                  state: e.liveTranslation,
                  onToggle: () => F((we) => !we),
                  latestPage: C ? ge : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: K
                } : null,
                completion: ne ? {
                  onOpenCompare: () => {
                    le(e.viewStateKey), pe("compare");
                  }
                } : null,
                start: /* @__PURE__ */ m(zh, { onBeforeClose: r.prepareClose })
              }
            ),
            E ? null : /* @__PURE__ */ m(ti, { bookmarks: ae, onJumpPage: u, onJumpBlock: d, pinned: L, onPinChange: x }),
            /* @__PURE__ */ m(j0, { active: w }),
            /* @__PURE__ */ m(Ob, { menuItemsAt: (we) => sa(ee, we) }),
            /* @__PURE__ */ m(
              tg,
              {
                paneComposition: j,
                markdownSplit: p,
                assistantSplit: h,
                fixedPanelWidth: k,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: Me
              }
            ),
            be.on ? /* @__PURE__ */ m(CS, { book: be }) : null,
            /* @__PURE__ */ m(c0, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ m(
              M0,
              {
                mode: re,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ m($0, { open: T, onToggle: P.toggleSidebar, issueCount: J.issues.length }),
                leftSlot: /* @__PURE__ */ m(Q0, { edit: Ae }),
                toolsSlot: /* @__PURE__ */ m(go, { place: "bottom", without: be.on ? HS : void 0, off: be.on ? US : void 0 }),
                spread: { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: re !== "compare", onToggle: zt },
                book: {
                  on: be.on,
                  available: re !== "compare",
                  zoom: be.zoom,
                  pageTo: be.pageTo,
                  shut: be.shut,
                  tray: /* @__PURE__ */ m(eS, { history: be.history, desk: be.desk, lit: be.lit, onLamp: be.toggleLamp, sheet: be.sheet, onSheet: be.setSheet, paper: be.paper, onPaper: be.setPaper, shut: be.shut, onShut: be.toggleShut }),
                  onTurn: (we) => {
                    var Oe;
                    return (Oe = i.current) == null ? void 0 : Oe.turn(we);
                  },
                  onToggle: be.toggle,
                  onZoom: (we) => {
                    var Oe;
                    return (Oe = i.current) == null ? void 0 : Oe.zoomBy(we);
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
              "data-dock": S ? "extension" : p ? "panel" : void 0,
              style: S ? { "--reader-dock-width": `${S}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ m(vv, { active: w }),
                /* @__PURE__ */ m("div", { className: "reader-dock-body", ref: ye })
              ]
            }
          )
        ] }),
        p && !k ? /* @__PURE__ */ m(a0, {}) : null,
        /* @__PURE__ */ m(
          lk,
          {
            session: r,
            zoomDocuments: Se,
            translatedLayout: De,
            zoomItem: H,
            setZoomItem: V,
            closeZoom: Ee,
            visiblePdfMode: re
          }
        ),
        /* @__PURE__ */ m(Z0, { menu: Ve, onClose: Je, actions: Fl, sections: Te }),
        /* @__PURE__ */ m(Yg, { extensions: pr }),
        /* @__PURE__ */ m(N0, {}),
        /* @__PURE__ */ m(Kk, { page: a.peekingFrom })
      ]
    }
  ) }) });
}
function pT() {
  return /* @__PURE__ */ m(jS, {});
}
export {
  so as I,
  ty as N,
  dT as P,
  pT as R,
  jS as a,
  fT as b,
  hT as c,
  Uy as d,
  Lc as e,
  Bg as f,
  zg as g,
  Vo as h,
  lc as i,
  lT as j,
  uT as k,
  Ts as l,
  Jg as m,
  Zg as n,
  cT as o,
  aT as p,
  tt as q,
  iT as r,
  mT as s,
  ze as t,
  nt as u,
  Rl as v
};
//# sourceMappingURL=ReaderApp-9WJWD6DG.js.map

var Dl = Object.defineProperty;
var fs = (e) => {
  throw TypeError(e);
};
var Ol = (e, t, n) => t in e ? Dl(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var ot = (e, t, n) => Ol(e, typeof t != "symbol" ? t + "" : t, n), hs = (e, t, n) => t.has(e) || fs("Cannot " + n);
var rn = (e, t, n) => (hs(e, t, "read from private field"), n ? n.call(e) : t.get(e)), ms = (e, t, n) => t.has(e) ? fs("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), ps = (e, t, n, r) => (hs(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as C, jsx as g, Fragment as Ee } from "react/jsx-runtime";
import { useState as N, useEffect as D, useMemo as q, useCallback as _, useRef as I, useLayoutEffect as _e, memo as Zt, createContext as Qt, useContext as xt, Fragment as sr, forwardRef as Fl, useImperativeHandle as mo, useSyncExternalStore as $t, Component as zl, Suspense as po, lazy as go, useId as ii } from "react";
import { pdfjs as Tn, Page as Bl, Document as Hl } from "react-pdf";
import { requireAdapter as en, getReaderAdapters as Je } from "./adapters.js";
import { resolveReaderDownloadName as Ul, resolveReaderDownloadUrls as jl, READER_PROGRESS_COPY as ft, trimString as Gn, READER_DOWNLOAD_ACTIONS as Wl, disabledReason as Kl } from "./runtime/state.js";
import { r as ql, b as Vl } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as $r, isFinishedJobStatus as En } from "@retainpdf/domain/job";
import { n as ci, d as Xl, f as mr, k as gs, b as Jl, c as Yl, j as qe, p as lt, g as Gl, l as ct, i as li } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as Zl } from "@retainpdf/api/documents";
import { isReaderTransportError as Ql, createReaderTransportError as eu } from "./contracts.js";
import { toast as Dr, Toaster as tu } from "sonner";
import { ChevronLeft as yo, PenLine as Or, ZoomIn as nu, Check as bo, X as bt, Copy as wo, ChevronUp as ru, ChevronDown as Zn, History as ou, LoaderCircle as su, Pin as ui, LogOut as au, FileText as di, Columns2 as vo, Languages as fi, Radio as iu, ArrowDownToLine as cu, CheckCircle2 as lu, StickyNote as ko, MessageSquareText as uu, Trash2 as ar, Pencil as du, NotebookPen as So, FileImage as fu, MessageCircle as hi, Scan as hu, GitCompareArrows as mu, Highlighter as pu, MessageSquarePlus as mi, CodeXml as gu, Undo2 as pi, BookText as yu, ChevronRight as To, Minus as gi, Plus as yi, ArrowLeft as bu, Play as wu, Activity as vu, CircleHelp as ku, Download as Su, Bookmark as Tu, BookOpen as Eu, Contrast as xu, Search as bi, PinOff as Pu, Redo2 as Mu, LampDesk as Ru } from "lucide-react";
import { Button as ne, Textarea as Eo, IconButton as It, Input as xo } from "@retainpdf/ui";
import { e as wi, m as Iu, a as vi, c as Au } from "./markdown-math-B8jhIfTG.js";
import { createPortal as Po } from "react-dom";
const Nu = (...e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, _u = "", Lu = Object.freeze({
  progress: "retainpdf-reader-progress"
}), Mo = (e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, zS = (...e) => {
  var n;
  return (((n = Je()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, BS = () => {
  var e, t;
  return ((t = (e = Je()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, ht = () => en("defaultReaderDataPort"), ys = () => en("defaultReaderPageConfigPort"), bs = {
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
}, ki = {
  messageTargetOrigin: () => ys().messageTargetOrigin(),
  readerJobId: () => ys().readerJobId()
}, Si = () => {
  var e;
  return ((e = Je()) == null ? void 0 : e.liveTranslation) ?? null;
}, Yt = () => {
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
    fetchDocumentByJobId: (...n) => en("fetchDocumentByJobId")(...n),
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
}, Cu = (...e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, $u = () => {
  var e, t;
  return ((t = (e = Je()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, Du = (...e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, Ou = (...e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Ul(...e);
}, Fu = (...e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? jl(...e);
}, zu = (...e) => en("downloadProtectedResource")(...e), Bu = (...e) => en("failDownloadToast")(...e), HS = (e, t) => en("resolveMarkdownAssetUrl")(e, t), ws = "/api/v1", Ti = 2 * 1024 * 1024, Hu = [500, 2e3];
function Ei(e, { onFailure: t, retryDelays: n = Hu } = {}) {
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
let vs = !1;
function xi() {
  if (vs)
    return;
  const e = Yt().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Tn.GlobalWorkerOptions.workerSrc = e, vs = !0);
}
const Uu = 48 * 1024 * 1024;
function ju(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Wu = 2, Xe = /* @__PURE__ */ new Map();
function Fr(e, t) {
  Xe.delete(e), Xe.set(e, t);
}
function ks(e) {
  if (Xe.size < Wu) return;
  const t = Xe.keys().next().value;
  t && Xe.delete(t);
}
async function Ku(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function Ro(e, t = Yt().fetchProtected, n = {}) {
  var u, d, f, h, b, y, m, w, v;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Xe.has(r)) {
    const p = Xe.get(r);
    return Fr(r, p), p;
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
    const p = new Error(`读取 PDF 失败 (${a.status})`);
    p.status = a.status;
    const k = await Ku(a);
    throw k && (p.reason = k), p;
  }
  const i = qu(r, a, t);
  if (i) {
    o.abort();
    const p = { ranged: i };
    return ks(), Xe.set(r, p), p;
  }
  (m = (y = n.signal) == null ? void 0 : y.addEventListener) == null || m.call(y, "abort", s, { once: !0 });
  let c;
  try {
    c = await a.arrayBuffer();
  } finally {
    (v = (w = n.signal) == null ? void 0 : w.removeEventListener) == null || v.call(w, "abort", s);
  }
  const l = { data: new Uint8Array(c) };
  return Xe.has(r) ? Fr(r, l) : (ks(), Xe.set(r, l)), l;
}
function qu(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), s = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), a = `${r.get("content-encoding") || ""}`.trim();
  return !s || a || !Number.isFinite(o) || o < Uu ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const Vu = { file: null, loading: !1, error: "" }, Xu = { file: null, loading: !0, error: "" };
function Ju(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = N(null);
  if (D(() => {
    if (t || !n) return;
    const a = Xe.get(n);
    if (a) {
      Fr(n, a);
      return;
    }
    const i = new AbortController();
    return Ro(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Vu;
  if ((r == null ? void 0 : r.url) === n) return r;
  const s = Xe.get(n);
  return s ? { file: s, loading: !1, error: "" } : Xu;
}
async function Pi(e, t) {
  xi();
  const n = await Ro(Mo(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = Yt(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: Ti,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await Tn.getDocument({ ...o, data: n.data }).promise;
  let s = () => {
  };
  const a = new Promise((c, l) => s = l);
  a.catch(() => {
  });
  const i = Tn.getDocument({ ...o, range: Ei(n.ranged, { onFailure: (c) => s(c) }) });
  try {
    return await Promise.race([i.promise, a]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function Yu() {
  const e = () => {
    var r;
    return ql(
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
function Gu() {
  const e = Yu(), t = q(() => Du(ki), [e]), n = q(() => $u(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Zu(e) {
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
  }), f = c.documentId === t ? c.jobId : "", h = u.documentId === t ? u.jobId : "", b = n || f, [y, m] = N({
    jobId: "",
    documentId: ""
  }), w = y.jobId === b ? y.documentId : "", v = t || w, p = !!t && !b, [k, S] = N(null), P = (k == null ? void 0 : k.sessionIdentity) === r && k.documentId === v ? k : null, E = p || !!P, A = _((L) => {
    const x = `${L.documentId || ""}`.trim();
    if (!x || s.current && s.current !== x) return;
    if (!s.current && a.current)
      m({
        jobId: a.current,
        documentId: x
      });
    else if (!s.current)
      return;
    const T = `${L.revision || ""}`.trim() || `${Date.now()}`;
    S({
      documentId: x,
      revision: T,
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
    rejectedDocumentJobId: h,
    sessionJobId: b,
    resolvedJobDocument: y,
    setResolvedJobDocument: m,
    jobDocumentId: w,
    documentId: v,
    sourceOnly: p,
    committedDocumentSource: k,
    setCommittedDocumentSource: S,
    activeCommittedDocumentSource: P,
    sourceViewOnly: E,
    refreshCommittedDocument: A,
    applyIdentityEvent: M
  };
}
function Ss(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Qu(e) {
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
function Ts(e, t) {
  return Mo($r(e, t));
}
function ed(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function td(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const s = `${o || ""}`.trim();
    if (s && !ed(s, t))
      return s.replace(/\.pdf$/i, "");
  }
  return "";
}
function zr({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: Lu.progress,
        stage: n,
        percent: e,
        text: t
      },
      ki.messageTargetOrigin()
    );
  } catch {
  }
}
function Qn(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), zr({ percent: t, text: n, stage: r });
}
function nd(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: s,
    closingRef: a
  } = e, [i, c] = N(null), [l, u] = N(null), [d, f] = N(""), [h, b] = N(0), y = d === n ? i : null, m = d === n ? l : null, w = Ss(y), v = En(w), p = _(() => {
    b((M) => M + 1);
  }, []), k = _((M) => {
    c(M.jobPayload), u(M.manifestPayload), f(M.sessionIdentity);
  }, []), S = _((M) => {
    c(null), u(null), f(M);
  }, []), P = I(""), E = I(""), A = _(async () => {
    const M = o.current;
    if (!M || P.current === M) return;
    const L = et().loadJobPayload;
    if (typeof L != "function") return;
    const x = s.current.value;
    P.current = M;
    try {
      const T = await L(M);
      if (a.current || s.current.value !== x || o.current !== M || !T || typeof T != "object")
        return;
      const R = Ss(T);
      c(T), f(r.current), !En(R) && E.current === M && (E.current = ""), R === "succeeded" && E.current !== M && (E.current = M, b(($) => $ + 1));
    } catch {
    } finally {
      P.current === M && (P.current = "");
    }
  }, []);
  return D(() => {
    E.current = "";
  }, [n]), D(() => {
    if (!t || v || !y) return;
    const M = window.setInterval(() => {
      document.visibilityState !== "hidden" && A();
    }, 1e3);
    return () => window.clearInterval(M);
  }, [v, A, y, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: y,
    scopedManifestPayload: m,
    jobStatus: w,
    jobTerminal: v,
    jobRefreshRevision: h,
    refreshJobArtifacts: p,
    refreshJobStatus: A,
    publishPayload: k,
    clearPayload: S
  };
}
function Br(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function rd(e, t) {
  e(t), Br(t);
}
function od(e) {
  const [t, n] = N(e ? "source" : "compare"), r = _((s) => {
    e && s !== "source" || (n(s), Br(s));
  }, [e]), o = _((s) => {
    rd(n, s);
  }, []);
  return D(() => (e && document.documentElement.classList.add("reader-source-only"), Br(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Es(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function sd(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Es(n.active_job_id),
    activeVersionId: Es(n.active_version_id)
  };
}
function ad(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function id(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: s
  } = e;
  return t && r && n === o && !s ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function cd(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const ld = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function ud(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = ld.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function dd(e) {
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
async function Hr(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: s, setBoot: a } = e;
  if (!t || s.isInactive())
    return null;
  Qn(a, r, n, "download");
  const i = await Ro(t, Yt().fetchProtected, {
    signal: s.signal
  });
  return s.isInactive() ? null : (Qn(a, o, n, "download"), i);
}
async function fd(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Qn(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let s = null, a = null;
  t && o.push(
    Hr({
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
    Hr({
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
function hd(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function md({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Zl,
  location: o = globalThis.location
}) {
  let s;
  try {
    const a = await r(e, t);
    s = `${(a == null ? void 0 : a.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return s === n || !o ? !1 : (o.replace(hd(o.href, t, s)), !0);
}
function pd(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Re = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Io = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Re(t[0]), Re(t[1]), Re(t[2])];
};
function on([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (s) => Math.round(Math.min(255, Math.max(0, s * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function Mi(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Re(t.index));
  if (n < 0 || !(Re(t.width) > 0) || !(Re(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(Re) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: Io(c.fill) }] : [];
  }), o = xs(t.blocks), s = pr(t.erase), a = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: pr([c.cover])[0] ?? null, rules: pr(c.rules), blocks: xs(c.blocks) }] : [];
  });
  return { index: n, width: Re(t.width), height: Re(t.height), covers: r, blocks: o, erase: s, tables: a };
}
function pr(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Re) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Io(n.fill) }] : [];
  });
}
function xs(e) {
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
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Io(n.color), lines: o }];
  });
}
function gd(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const s = Mi(o);
    s && r.set(s.index + 1, s);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function yd(e, t = fetch) {
  var a;
  const n = new URL(e, (a = globalThis.location) == null ? void 0 : a.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Re(i.weight) || 400, url: new URL(i.url, n).href }] : []), s = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return gd(s, o);
}
const bd = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), wd = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function vd(e) {
  const t = `${e || ""}`.trim();
  return bd.has(t) ? t : "not_kept";
}
const Ps = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, kd = (e) => `RPR ${e}`;
async function Ur(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const s = Ps(await o.json()) ?? {}, a = s.generate && typeof s.generate == "object" ? s.generate : null, i = a && a.url ? { method: `${a.method || "POST"}`, url: `${a.url}`, body: a.body ?? null } : null;
  if (!s.available) return { available: !1, reason: vd(s.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const w of Array.isArray(s.pages) ? s.pages : []) {
    const v = w, p = Math.floor(Re(v.index));
    p >= 0 && c.set(p + 1, `${v.url || `${r}/pages/${p}`}`);
  }
  const l = (Array.isArray(s.fonts) ? s.fonts : []).flatMap((w) => {
    const v = w;
    return v.family && v.url ? [{ key: `${v.key || ""}` || void 0, family: kd(`${v.family}`), weight: Re(v.weight) || 400, url: `${v.url}` }] : [];
  }), u = new Set((Array.isArray(s.features) ? s.features : []).map((w) => `${w}`)), d = !u.has("erase") && s.background && typeof s.background == "object" ? s.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((w) => Math.floor(Re(w))) : [], h = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(w) {
      const v = f.indexOf(w - 1);
      return v >= 0 ? v + 1 : null;
    }
  } : null, b = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Map(), m = {
    schema: `${s.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: h,
    loadPage(w) {
      const v = c.get(w);
      if (!v) return Promise.resolve(null);
      let p = b.get(w);
      return p || (p = n(v).then(async (k) => k.ok ? Mi(Ps(await k.json())) : null).catch(() => null), b.set(w, p)), p;
    },
    loadMath(w) {
      let v = y.get(w);
      return v || (v = n(`${r}/${w.replace(/^\/+/, "")}`).then(async (p) => p.ok ? p.text() : null).catch(() => null), y.set(w, v)), v;
    },
    async loadFont(w) {
      const v = await n(w.url);
      if (!v.ok) throw new Error(`字体 HTTP ${v.status}`);
      return v.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: m };
}
function Sd(e, t = fetch) {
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
function Ri(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const Ms = /* @__PURE__ */ new Set();
async function Td(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (Ms.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), Ms.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Ii(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (s) => ({ font: s, ok: await Td(s, t) })));
  return !!n && r.every(({ font: s, ok: a }) => a || s.family !== n);
}
function Ed() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const xd = 5e3, Pd = 360;
function Ai() {
  try {
    const e = bs.fetchProtected;
    return {
      apiPrefix: bs.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? Mo(t) : t, n))
    };
  } catch {
    return null;
  }
}
function Md(e, t) {
  const [n, r] = N({ status: "idle" }), [o, s] = N(0), a = I(Ed()).current, i = I(Ai()).current;
  D(() => {
    if (!a && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (a) {
        const b = await yd(a);
        d = b ? Sd(b) : null;
      } else {
        const b = await Ur(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!b.source) {
          if (u) {
            const y = wd.has(b.reason || "");
            r((m) => m.status === "generating" || y ? { status: "generating" } : { status: "unavailable", reason: b.reason || "not_kept", generate: b.generate });
          }
          return;
        }
        d = b.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, h = await Ii(f.fonts, (b) => f.loadFont(b));
      if (u) {
        if (!h) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: Ri(f.fonts) });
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
      if (u += 1, u > Pd) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      Ur(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), s((h) => h + 1));
      }).catch(() => {
      });
    }, xd);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const Rd = 3e3, Id = ["erase", "tables"];
function Ad(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function Nd(e) {
  return !!(e && e.fonts.length && Id.every((t) => e.features.has(t)));
}
async function _d(e, { signal: t, waitMs: n = Rd } = {}) {
  const r = Ai();
  if (!e || !r || Ad()) return null;
  const o = (async () => {
    const c = (await Ur(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !Nd(c) || t != null && t.aborted ? null : await Ii(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: Ri(c.fonts) } : null;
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
function Ld(e) {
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
    sessionEpochRef: y,
    closingRef: m,
    activeLoadAbortRef: w
  } = e, [v, p] = N(""), [k, S] = N(""), [P, E] = N(null), [A, M] = N(null), [L, x] = N(null), [T, R] = N(!1), [$, O] = N(""), [W, ae] = N([]), [U, Q] = N(!1), [pe, me] = N(() => ({
    source: null,
    translated: null
  })), [H, B] = N(
    Ln
  ), [J, G] = N({
    loading: !0,
    percent: 4,
    text: ft.boot,
    stage: "progress",
    failed: !1
  });
  return D(() => {
    const ee = new AbortController(), ge = y.current.value, ce = dd({
      sessionEpochRef: y,
      closingRef: m,
      abort: ee,
      sessionEpoch: ge
    });
    w.current = ee;
    const ie = et();
    if (m.current)
      return ee.abort(), () => {
        w.current === ee && (w.current = null);
      };
    let oe = !1;
    function z(re, ve) {
      ce.markFailed(), Q(!0), G({
        loading: !1,
        percent: 100,
        text: re,
        stage: "failed",
        failed: !0
      }), zr({ percent: 100, text: ve, stage: "failed" });
    }
    function Y() {
      R(!0), oe || Q(!0), G({
        loading: !1,
        percent: 100,
        text: ft.ready,
        stage: "ready",
        failed: !1
      }), zr({ percent: 100, text: ft.ready, stage: "ready" });
    }
    function Z() {
      return l != null && l.documentId ? Ts(
        l.documentId,
        l.revision
      ) : Nu() ? _u : ie.resolveResourceUrl($r(r));
    }
    async function V() {
      var he;
      let re = { activeJobId: "", activeVersionId: "" };
      try {
        const ke = await ((he = ie.fetchDocument) == null ? void 0 : he.call(ie, r));
        ke && (re = sd(ke));
      } catch {
      }
      const ve = ad({
        link: re,
        rejectedDocumentJobId: s,
        hasCommittedSource: !!l
      });
      if (ve.kind === "follow-active-job") {
        if (ce.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: ve.jobId
        }), ve.activeVersionId ? (l || u({
          type: "committed-source",
          documentId: r,
          revision: ve.activeVersionId,
          sessionIdentity: c
        }), h("source")) : h("compare");
        return;
      }
      if (ve.kind === "open-committed-source") {
        if (ce.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: ve.revision,
          sessionIdentity: c
        }), h("source");
        return;
      }
      const se = Z();
      if (ce.isInactive()) return;
      p(se), S(""), O(""), f(c);
      const K = await Hr({
        url: se,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: ce,
        setBoot: G
      });
      if (!ce.isInactive()) {
        if (!K) {
          z("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        E(K), Y();
      }
    }
    async function de() {
      var Ke;
      const re = !l, ve = !!(re && ie.loadSessionSnapshot && ie.loadReaderOptionalArtifacts), se = ve ? ie.loadReaderOptionalArtifacts(t) : null, K = await ((Ke = ie.loadSessionSnapshot) == null ? void 0 : Ke.call(ie, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: re && !ve
      })), he = K ? {
        jobPayload: K.sourcePayload,
        manifestPayload: K.manifestPayload,
        readerMetadata: K.readerMetadata,
        regionsPayload: K.regions,
        readerErrors: K.readerErrors
      } : await ie.loadReaderPayload(t, {
        includeOptionalArtifacts: re
      });
      if (ce.isInactive()) return;
      let ke = null;
      if (n && !r)
        if (K && K.linkedDocument !== void 0)
          ke = K.linkedDocument;
        else {
          try {
            ke = await ie.fetchDocumentByJobId(ws, t);
          } catch {
          }
          if (ce.isInactive()) return;
        }
      const $e = Qu(he.jobPayload) || `${(ke == null ? void 0 : ke.document_id) || ""}`.trim();
      $e && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: $e
      });
      const Fe = id({
        payloadDocumentId: $e,
        linkedActiveJobId: `${(ke == null ? void 0 : ke.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(ke == null ? void 0 : ke.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (Fe.kind === "restore-committed-source") {
        if (ce.isInactive()) return;
        u({
          type: "committed-source",
          documentId: Fe.documentId,
          revision: Fe.revision,
          sessionIdentity: c
        }), h("source");
        return;
      }
      const Ne = ie.resolveReaderSourcePdf(he.manifestPayload), je = ie.resolveReaderTranslatedPdfUrl(he.jobPayload, he.manifestPayload), We = typeof Ne == "string" ? Ne : ie.resolveReaderArtifactUrl(Ne), Ve = r || $e, nt = l != null && l.documentId ? Ts(
        l.documentId,
        l.revision
      ) : We || (Ve ? ie.resolveResourceUrl($r(Ve)) : ""), Ye = l ? "" : je || "";
      p(nt || ""), S(Ye), O(td(he.jobPayload, t)), d({
        jobPayload: he.jobPayload || null,
        manifestPayload: he.manifestPayload || null,
        sessionIdentity: c
      });
      let rt = null;
      const Ge = () => (rt = Ye ? _d(t, { signal: ce.signal }) : Promise.resolve(null), fd({
        sourceFinal: nt || "",
        translatedFinal: rt.then((ye) => ye ? "" : Ye),
        fence: ce,
        setBoot: G
      })), dt = !!(nt || Ye), Le = se && dt ? Ge() : null;
      Le == null || Le.catch(() => {
      });
      const ze = (ye) => {
        ce.isInactive() || (ae(l ? [] : ci(ye.regionsPayload)), me(l ? { source: null, translated: null } : Xl(ye.readerMetadata)), B(l ? Ln : ye.readerErrors ?? Ln), Q(!0));
      };
      if (se ? (oe = !0, se.then(ze)) : ze(he), !dt) {
        z(ft.failed, ft.failed);
        return;
      }
      const Be = await (Le ?? Ge());
      if (Be.status !== "inactive") {
        if (Be.status === "incomplete") {
          z("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        E(Be.sourceBytes), M(Be.translatedBytes), x(await rt ?? null), Y();
      }
    }
    async function fe() {
      R(!1), E(null), M(null), x(null), ae([]), Q(!1), me({ source: null, translated: null }), B(Ln), Qn(G, 8, ft.metadata, "metadata");
      try {
        if (a) {
          await V();
          return;
        }
        if (!t) {
          z(ft.failed, ft.failed);
          return;
        }
        await de();
      } catch (re) {
        if (ce.isClosedOrStale() || (re == null ? void 0 : re.name) === "AbortError") return;
        ce.markFailed();
        const ve = Number(re == null ? void 0 : re.status), se = `${(re == null ? void 0 : re.reason) || ""}`, K = ud({ status: ve, reason: se, sessionJobId: t });
        if (K && (await md({
          apiPrefix: ws,
          documentId: K,
          expiredJobId: t
        }) || ce.isClosedOrStale()))
          return;
        if (cd({
          status: ve,
          reason: se,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), h("source");
          return;
        }
        const he = re instanceof Error ? re.message : ft.failed;
        z(he, he);
      }
    }
    return fe(), () => {
      ee.abort(), w.current === ee && (w.current = null);
    };
  }, [t, r, o, s, a, i, l, b, n, c, u, d, f, h]), {
    sourceUrl: v,
    translatedUrl: k,
    sourceFile: P,
    translatedFile: A,
    translatedLayout: L,
    assetsReady: T,
    title: $,
    regions: W,
    regionsSettled: U,
    readerMetadata: pe,
    readerErrors: H,
    boot: J
  };
}
function Cd() {
  const e = I(!1), t = I(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: s } = Gu(), a = I({ identity: "", value: 0 });
  a.current.identity !== s && (a.current = {
    identity: s,
    value: a.current.value + 1
  }, e.current = !1);
  const i = I(s), c = I(""), l = I(""), u = I(() => {
  }), d = _(() => u.current(), []), f = Zu({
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
    sourceOnly: y,
    sourceViewOnly: m
  } = f, { mode: w, setMode: v, switchSessionMode: p } = od(m);
  u.current = () => {
    p("source");
  }, i.current = s, c.current = b, l.current = h;
  const k = nd({
    sessionJobId: h,
    sessionIdentity: s,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: a,
    closingRef: e
  }), {
    scopedJobPayload: S,
    scopedManifestPayload: P,
    jobStatus: E,
    jobTerminal: A,
    jobRefreshRevision: M,
    refreshJobArtifacts: L,
    refreshJobStatus: x
  } = k, T = Ld({
    sessionJobId: h,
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
    switchSessionMode: p,
    jobRefreshRevision: M,
    sessionEpochRef: a,
    closingRef: e,
    activeLoadAbortRef: t
  }), R = _(() => {
    var O;
    e.current = !0, (O = t.current) == null || O.abort();
  }, []), $ = q(
    () => ({
      fetchProtected: et().fetchProtected,
      jobId: h,
      jobPayload: S,
      manifestPayload: P,
      sourceUrl: T.sourceUrl,
      translatedUrl: T.translatedUrl,
      sourceOnly: m
    }),
    [h, S, P, T.sourceUrl, T.translatedUrl, m]
  );
  return {
    jobId: h,
    jobStatus: E,
    workflow: `${(S == null ? void 0 : S.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: A,
    documentId: b,
    sessionIdentity: s,
    sourceOnly: y,
    mode: w,
    setMode: v,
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
    download: $,
    refreshJobArtifacts: L,
    refreshJobStatus: x,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: R
  };
}
const $d = 160, Dd = 8, Od = 0;
function Fd() {
  const e = I(null), [t, n] = N(null), [r, o] = N(Od), s = _((a) => {
    e.current = a, n(a);
  }, []);
  return D(() => {
    const a = t;
    if (!a || typeof ResizeObserver > "u")
      return;
    const i = (l) => {
      !Number.isFinite(l) || l < $d || o((u) => Math.abs(u - l) < Dd ? u : l);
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
function zd(e) {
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
const gr = { source: 0, translated: 0 };
function Bd(e, t) {
  const {
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    sourceUrl: s,
    translatedUrl: a,
    sourceFile: i,
    translatedFile: c
  } = e, l = `${(t == null ? void 0 : t.identityKey) || ""}\0${s}\0${a}`, u = I(l);
  u.current = l;
  const [d, f] = N(() => ({
    identity: l,
    pages: gr
  })), [h, b] = N(() => ({ identity: l, tick: 0 })), y = d.identity === l ? d.pages : gr, m = h.identity === l ? h.tick : 0, w = zd({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!s,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: v } = w, p = _((x, T) => {
    u.current === l && f((R) => {
      const $ = R.identity === l ? R.pages : gr;
      return $[T] === x && R.identity === l ? R : {
        identity: l,
        pages: { ...$, [T]: x }
      };
    });
  }, [l]), k = I(null), S = _(() => {
    k.current && clearTimeout(k.current);
    const x = l;
    k.current = setTimeout(() => {
      k.current = null, u.current === x && b((T) => ({
        identity: x,
        tick: T.identity === x ? T.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  D(() => (k.current && (clearTimeout(k.current), k.current = null), f((x) => x.identity === l && x.pages.source === 0 && x.pages.translated === 0 ? x : { identity: l, pages: { source: 0, translated: 0 } }), b((x) => x.identity === l && x.tick === 0 ? x : { identity: l, tick: 0 }), () => {
    k.current && (clearTimeout(k.current), k.current = null);
  }), [l]);
  const P = q(
    () => Math.max(y.source, y.translated),
    [y]
  ), E = v === "translated" ? y.translated : y.source || y.translated, A = t == null ? void 0 : t.userZoom, M = t == null ? void 0 : t.shellWidth, L = `${l}-${m}-${A}-${n}-${y.source}-${y.translated}-${M}`;
  return {
    ...w,
    numPagesByPane: y,
    hudNumPages: P,
    primaryNumPages: E,
    metricsTick: m,
    onNumPages: p,
    onMetrics: S,
    rowSyncRevision: L
  };
}
const Me = "data-reader-page", xe = "data-reader-pane", ir = "data-natural-height", Ni = "reader-react-root", _i = "reader-react-grid", Li = "reader-react-scroll-shell", tn = "reader-react-pdf-pane", Ci = "reader-react-pdf-page", er = "reader-react-pdf-page-placeholder", Ao = "reader-react-pdf-page-slot";
function tr(e, t) {
  const n = e != null ? `[${Me}="${e}"]` : `[${Me}]`;
  return t ? `${n}[${xe}="${t}"]` : n;
}
function No() {
  return `.${Ao}[${Me}]`;
}
function nr(e) {
  return Number(e.getAttribute(Me));
}
const $i = 0.25, rr = 1, Hd = 0.05, Nn = 0.5, Ud = 16, jd = 8, Di = Ud + jd, Wd = 720;
function Wt() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Oi(e) {
  return Number.isFinite(e) && e < Wd;
}
function Ut(e, t = Number.POSITIVE_INFINITY) {
  return Oi(t) && (e === "source" || e === "translated") ? rr : Nn;
}
function gt(e) {
  return Number.isFinite(e) ? Math.min(rr, Math.max($i, e)) : Nn;
}
function xn(e, t) {
  const n = gt(Number(e) + t * Hd);
  return Math.round(n * 100) / 100;
}
function Kd(e) {
  return Math.round(gt(e) * 100);
}
function Fi(e) {
  const n = (Number(e) || 0) - Di;
  return Math.max(160, Math.floor(n));
}
function qd(e, t = Nn) {
  const n = gt(t);
  return Fi((Number(e) || 0) * n);
}
function Vd(e, t) {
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
const Xd = 8;
function Jd(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Xd ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const zi = 200, Yd = 960;
function Gd(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function Zd(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < Yd ? "off" : e;
}
function hn(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Qd(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Rs(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), s = Qd(hn(e, n) + t, n);
  return Math.min(o, Math.max(1, s));
}
const ef = [
  "markdown",
  "annotations"
], tf = ef;
function Bi(e) {
  return tf.includes(e);
}
const nf = "retainpdf:reader:view:v1:", Is = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), rf = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function Hi() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function jr(e) {
  return `${e || ""}`.trim();
}
function of({
  documentId: e,
  jobId: t
}) {
  const n = jr(e);
  if (n) return `document:${n}`;
  const r = jr(t);
  return r ? `job:${r}` : "";
}
function Ui(e) {
  const t = jr(e);
  return t ? `${nf}${t}` : "";
}
function sf(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function af(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!Is.has(t) || !Is.has(n) || t === n))
    return { left: t, right: n };
}
function cf(e) {
  return e === null ? null : Bi(e) ? e : void 0;
}
function lf(e) {
  return rf.has(e) ? e : void 0;
}
function ji(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = sf(t.anchor), r = Number(t.zoom), o = lf(t.mode), s = Gd(t.spread), a = af(t.splitLayout), i = cf(t.assistantPanel);
  return {
    schema: "retainpdf_reader_view_v1",
    ...n ? { anchor: n } : {},
    ...Number.isFinite(r) ? { zoom: Math.max(0.25, Math.min(1, r)) } : {},
    ...o !== void 0 ? { mode: o } : {},
    ...s !== void 0 ? { spread: s } : {},
    ...t.book === !0 ? { book: !0 } : {},
    ...a !== void 0 ? { splitLayout: a } : {},
    ...i !== void 0 ? { assistantPanel: i } : {},
    updatedAt: Number.isFinite(Number(t.updatedAt)) ? Number(t.updatedAt) : 0
  };
}
function Ue(e, t = Hi()) {
  const n = Ui(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? ji(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function nn(e, t, n = Hi()) {
  const r = Ui(e);
  if (!r || !n) return null;
  const o = Ue(e, n), s = ji({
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
function uf(e, t, n = "") {
  var f;
  const [r, o] = N(() => {
    var h;
    return ((h = Ue(n)) == null ? void 0 : h.zoom) ?? Ut(e, Wt());
  }), s = I(r), a = I(n);
  s.current = r;
  const i = I(1), c = I(((f = Ue(n)) == null ? void 0 : f.zoom) !== void 0);
  D(() => {
    var y;
    if (a.current === n) return;
    a.current = n;
    const h = (y = Ue(n)) == null ? void 0 : y.zoom;
    c.current = h !== void 0;
    const b = h ?? Ut(e, Wt());
    i.current = 1, s.current = b, o(b);
  }, [e, n]), D(() => {
    if (c.current) return;
    const h = Ut(e, Wt()), b = s.current;
    Math.abs(h - b) < 5e-4 || (i.current = 1, s.current = h, o(h));
  }, [e]);
  const l = _((h, b) => {
    const y = gt(h), m = s.current;
    Math.abs(y - m) < 5e-4 || (i.current = (b == null ? void 0 : b.keepScroll) === !1 ? 1 : y / (m || 1), s.current = y, c.current = !0, nn(a.current, { zoom: y }), o(y));
  }, []), u = _((h) => {
    l(xn(s.current, h));
  }, [l]), d = _((h) => {
    l(Ut(h));
  }, [l]);
  return _e(() => {
    const h = i.current;
    Math.abs(h - 1) < 1e-3 || (i.current = 1, Vd(t == null ? void 0 : t.current, h));
  }, [r, t]), { userZoom: r, onZoomChange: l, stepZoom: u, resetZoom: d };
}
function df(e, t) {
  const [n, r] = N(() => {
    var u;
    return ((u = Ue(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = I(n === "off" ? "cover" : n), s = I(e), a = I(n);
  a.current = n;
  const i = I(t);
  i.current = t, D(() => {
    var d;
    if (s.current === e) return;
    s.current = e;
    const u = ((d = Ue(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const c = _((u) => {
    var d;
    u !== a.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), a.current = u, nn(s.current, { spread: u }), r(u));
  }, []), l = _(() => {
    c(a.current === "off" ? o.current : "off");
  }, [c]);
  return { spread: n, setSpread: c, toggleSpread: l };
}
const ff = 160, hf = 3e-3, As = 50, mf = 16, pf = 800;
function gf(e, t = 0) {
  const n = t === 1 ? mf : t === 2 ? pf : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-As, Math.min(As, r));
  return Math.exp(-o * hf);
}
function yf(e, t, n = 0) {
  return gt(e * gf(t, n));
}
function bf(e) {
  return Math.round(gt(e) * 100) / 100;
}
function wf(e, t, n) {
  const r = gt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return gt(t) / r;
  const s = (o + Di) / r;
  return Fi(s * gt(t)) / o;
}
function vf(e) {
  return Array.from(e.querySelectorAll(No()));
}
function kf(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function Sf(e, t, n) {
  let r = null;
  for (const a of vf(e)) {
    const i = a.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = kf(i, t, n);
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
function Tf(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function Wi(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${No()}[${Me}="${t.page}"][${xe}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, s = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(s) >= 0.5 && (Tf(n, e).scrollLeft += s);
}
function Ef(e, t, n, r) {
  const o = e.querySelector(`.${_i}`);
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
const xf = 600, Pf = 1e3;
function Mf(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const s = new r.ResizeObserver(() => {
    o || Wi(e, t);
  });
  s.observe(n);
  const a = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, a, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), Pf);
  function l() {
    if (!o) {
      o = !0, s.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, a, { capture: !0 });
    }
  }
  return l;
}
function Rf(e, t, n) {
  const r = I(t);
  r.current = t;
  const o = I(n);
  o.current = n;
  const s = I(null), a = I(null), i = I(null);
  D(() => {
    if (!e) return;
    const c = () => {
      const u = s.current;
      if (s.current = null, !u) return;
      const d = bf(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        sn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        a.current === f && (a.current = null, sn(f.grid));
      }, xf), a.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var h, b;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = s.current;
      if (!d) {
        (h = i.current) == null || h.call(i), i.current = null;
        const y = a.current;
        y && (y.fallback && clearTimeout(y.fallback), a.current = null, sn(y.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: Sf(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, s.current = d;
      }
      d.target = yf(d.target, u.deltaY, u.deltaMode);
      const f = wf(d.start, d.target, ((b = d.anchor) == null ? void 0 : b.pageWidth) ?? 0);
      d.grid = Ef(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, ff);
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
    c && (a.current = null, c.fallback && clearTimeout(c.fallback), sn(c.grid), !(!e || !c.anchor) && (Wi(e, c.anchor), (l = i.current) == null || l.call(i), i.current = Mf(e, c.anchor)));
  }, [t, e]);
}
function If(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = I(t), s = I(n), a = I(r);
  return o.current = t, s.current = n, a.current = r, { setModeKeepingPage: _((c) => {
    c !== o.current && (a.current(), s.current(c));
  }, []) };
}
const _o = 56;
function Ki(e, t = _o) {
  return e.getBoundingClientRect().top + t;
}
function qi(e, t) {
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
  const o = nr(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const s = n.getBoundingClientRect(), a = s.height > 0 ? s.height : 1, i = Math.min(1, Math.max(0, (t - s.top) / a));
  return { el: n, page: o, fraction: i };
}
function Kt(e, t, n = _o) {
  if (!e)
    return null;
  const r = tr(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const a = Ki(e, n), i = qi(o, a);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function At(e, t, n = "auto", r, o = _o) {
  if (!e || !t)
    return !1;
  const s = Math.max(1, Math.floor(Number(t.page) || 1)), a = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(tr(s, r))), i || (i = e.querySelector(tr(s))), !i)
    return !1;
  const c = e.getBoundingClientRect(), l = i.getBoundingClientRect();
  if (c.height <= 0 || l.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = l.height > 0 ? l.height : i.offsetHeight, d = e.scrollTop + (l.top - c.top), f = Math.max(0, d + a * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function Af(e, t, n = "smooth", r) {
  return At(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function Wr(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let s = !1, a = !1;
  const i = [], c = () => {
    var u;
    if (s) return;
    At(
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
function Nf(e, t, n) {
  return Wr(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function Vi(e, t) {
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
function _f(e, t, n = !0, r = "", o) {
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
    const d = tr(void 0, o), f = () => {
      if (c) return;
      const y = Array.from(i.querySelectorAll(d));
      if (!y.length)
        return;
      const m = Ki(i), w = qi(y, m);
      w && a(w.page);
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
const Lf = `canvas, .react-pdf__Page, .${Ci}, .${er}`, Ns = /* @__PURE__ */ new WeakMap();
function Cf(e) {
  const t = Number(e.getAttribute(ir));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = Ns.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(Lf), Ns.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function $f(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function Df(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(No()).forEach((r) => {
    const o = nr(r);
    if (!Number.isFinite(o) || o < 1) return;
    const s = Cf(r);
    if (s <= 0) return;
    const a = t.get(o) || { height: 0, count: 0 };
    a.height = Math.max(a.height, s), a.count += 1, t.set(o, a);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function Of(e, t, n = "", r) {
  const [o, s] = N(() => /* @__PURE__ */ new Map()), a = I(o), i = I(r);
  return i.current = r, _e(() => {
    if (!t) {
      a.current.size !== 0 && (a.current = /* @__PURE__ */ new Map(), s(a.current));
      return;
    }
    let c = !1, l = 0, u = !1, d = !1;
    const f = () => {
      var S;
      if (c) return;
      const p = e.current;
      if (!p) return;
      const k = Df(p);
      $f(a.current, k) || (a.current = k, s(k)), u && !d && (d = !0, (S = i.current) == null || S.call(i));
    }, h = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    h();
    const b = window.setTimeout(h, 100), y = window.setTimeout(() => {
      u = !0, h();
    }, 300), m = window.setTimeout(h, 700), w = e.current;
    let v = null;
    return w && typeof ResizeObserver < "u" && (v = new ResizeObserver(() => h()), v.observe(w)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(b), window.clearTimeout(y), window.clearTimeout(m), v == null || v.disconnect();
    };
  }, [e, t, n]), o;
}
const Ff = [0, 48, 140, 320, 560], zf = 700, Bf = [80, 200, 400], Hf = 500, Uf = 50, jf = /* @__PURE__ */ new Set([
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
]), Wf = 180, _s = [0, 48, 140, 320, 700, 1200];
function Kf(e, t) {
  var T;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: s = "",
    restoreReady: a = !0
  } = t, i = I(
    ((T = Ue(s)) == null ? void 0 : T.anchor) || { page: 1, fraction: 0 }
  ), c = I(null), l = I(!1), u = I(r), d = I(null), f = I(null), h = I(null), b = I(null), y = I(s), m = I(""), w = I(n);
  w.current = n;
  const v = _(() => {
    var R;
    (R = d.current) == null || R.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), p = _(() => {
    !l.current && c.current == null || (v(), h.current != null && (clearTimeout(h.current), h.current = null), c.current = null, l.current = !1);
  }, [v]), k = _((R = !1) => {
    b.current != null && (clearTimeout(b.current), b.current = null);
    const $ = () => {
      b.current = null, nn(y.current, {
        anchor: Ze(i.current)
      });
    };
    R ? $() : b.current = setTimeout($, Wf);
  }, []), S = _((R) => {
    i.current = Ze(R), c.current = null, h.current != null && clearTimeout(h.current), h.current = setTimeout(() => {
      h.current = null, l.current = !1;
    }, Uf);
  }, []);
  D(() => {
    if (!o)
      return;
    let R = !1, $ = null, O = null, W = null;
    const ae = () => {
      if (R) return;
      const U = e.current;
      if (!U) {
        W = setTimeout(ae, 50);
        return;
      }
      $ = U, O = () => {
        if (l.current)
          return;
        const Q = Kt($, w.current);
        Q && (i.current = Q, k());
      }, $.addEventListener("scroll", O, { passive: !0 }), l.current || O();
    };
    return ae(), () => {
      R = !0, W != null && clearTimeout(W), $ && O && $.removeEventListener("scroll", O);
    };
  }, [o, r, n, e, k]), D(() => {
    if (!o) return;
    const R = e.current;
    if (!R) return;
    const $ = (O) => {
      O.metaKey || O.ctrlKey || O.altKey || jf.has(O.key) && p();
    };
    return R.addEventListener("wheel", p, { passive: !0 }), R.addEventListener("touchmove", p, { passive: !0 }), window.addEventListener("keydown", $), () => {
      R.removeEventListener("wheel", p), R.removeEventListener("touchmove", p), window.removeEventListener("keydown", $);
    };
  }, [o, e, p]), _e(() => {
    var $;
    if (y.current === s) return;
    k(!0), v(), h.current != null && (clearTimeout(h.current), h.current = null), y.current = s, m.current = "";
    const R = ($ = Ue(s)) == null ? void 0 : $.anchor;
    i.current = R ? Ze(R) : { page: 1, fraction: 0 }, c.current = null, l.current = !!s, u.current = r;
  }, [s, r, k, v]), D(() => {
    var $;
    if (!o || !a || !s || m.current === s) return;
    m.current = s;
    const R = Ze(
      (($ = Ue(s)) == null ? void 0 : $.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = R, c.current = R, l.current = !0, v(), d.current = Wr(
      () => e.current,
      R,
      {
        behavior: "auto",
        pane: w.current,
        delaysMs: _s,
        onDone: () => S(R)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(R);
    }, Math.max(..._s) + 160), () => v();
  }, [o, a, s, e, S, v]), D(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, v();
      return;
    }
    const R = c.current ? Ze(c.current) : Ze(i.current);
    return l.current = !0, c.current = R, i.current = R, v(), d.current = Wr(
      () => e.current,
      R,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Ff,
        onDone: () => S(R)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(R);
    }, zf), () => {
      v();
    };
  }, [r, o, n, e, S, v]), D(() => () => {
    v(), h.current != null && (clearTimeout(h.current), h.current = null), k(!0);
  }, [v, k]);
  const P = _(() => {
    const R = Kt(
      e.current,
      w.current
    );
    return Ze(R || i.current);
  }, [e]), E = _(() => {
    l.current = !0;
    const R = Kt(
      e.current,
      w.current
    ), $ = Ze(R ?? i.current);
    return i.current = $, c.current = $, k(), $;
  }, [e, k]), A = _((R, $, O) => {
    const W = O || w.current, ae = Vi(R, $ || 1), U = { page: ae, fraction: 0 };
    i.current = U, l.current = !0, c.current = U, k(), v(), Af(e.current, ae, "smooth", W), d.current = Nf(
      () => e.current,
      ae,
      {
        behavior: "auto",
        pane: W,
        delaysMs: Bf,
        onDone: () => S(U)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(U);
    }, Hf);
  }, [e, S, v, k]), M = _(() => Ze(i.current), []), L = _(() => l.current, []), x = _(() => {
    if (!l.current || !c.current)
      return;
    const R = Ze(c.current);
    At(
      e.current,
      R,
      "auto",
      w.current
    );
  }, [e]);
  return {
    lockFromShell: P,
    beginModeSwitch: E,
    goToPage: A,
    getAnchor: M,
    isRestoring: L,
    repinIfRestoring: x
  };
}
function qf(e, t) {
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
function Xi(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), s = `j:${r}:d:${o}`;
  return t == null ? `${s}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${s}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const Vf = [0, 80, 200, 400, 800], Xf = 120, Jf = 400;
function Yf(e, t, n) {
  const { enabled: r, numPages: o, goToPage: s, resolveBlockPage: a, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = I(s);
  d.current = s;
  const f = I(a);
  f.current = a;
  const h = I(i);
  h.current = i;
  const b = I(n);
  b.current = n, D(() => {
    var k, S;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const y = Cu(), m = qf(y, f.current);
    if (m == null && (y != null && y.blockId) && !u) return;
    const w = Xi(y, m, { jobId: c, documentId: l });
    if (t.current === w)
      return;
    if (m == null) {
      t.current = w, (k = b.current) == null || k.call(b);
      return;
    }
    t.current = w, y && ((S = h.current) == null || S.call(h, y, m));
    const v = [];
    let p = 0;
    for (const P of Vf)
      p = Math.max(p, P), v.push(
        setTimeout(() => {
          d.current(m);
        }, P)
      );
    return v.push(
      setTimeout(() => {
        var P;
        (P = b.current) == null || P.call(b);
      }, p + Xf)
    ), () => {
      for (const P of v) clearTimeout(P);
    };
  }, [r, o, c, l, t, u]);
}
function Gf(e) {
  var s;
  const t = globalThis.window;
  if (!t || typeof ((s = t.history) == null ? void 0 : s.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Zf(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: s,
    syncDebounceMs: a = Jf,
    jobId: i,
    documentId: c,
    applyReaderSearch: l
  } = e, u = I(s);
  u.current = s;
  const d = I(l);
  d.current = l;
  const f = I(0);
  D(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const h = setTimeout(() => {
      var w;
      const b = ((w = globalThis.location) == null ? void 0 : w.search) || "", y = Vl(b, o, u.current);
      if (f.current = o, y === null) return;
      const m = `${new URLSearchParams(y).get("block_id") || ""}`.trim();
      t.current = Xi(
        { blockId: m },
        o,
        { jobId: i, documentId: c }
      ), (d.current || Gf)(y);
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
function Qf(e) {
  const t = I(""), [n, r] = N(!1), o = _(() => r(!0), []), s = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  Yf(s, t, o), Zf(e, t, n);
}
const an = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function eh(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function Ls(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function Ji(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = Ls(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = Ls(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function th(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = Ji(r, t, n);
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
function nh(e) {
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
function rh(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function oh(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function sh(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function ah(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Cs = [250, 500, 1e3, 2e3, 4e3], yr = [80, 160, 320, 640, 1e3, 1500], $s = [250, 500, 1e3, 2e3, 4e3, 5e3];
function Kr(e, t) {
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
function Lo(e) {
  return Ql(e) ? `${e.code || ""}`.trim() : "";
}
function Cn(e, t) {
  const n = Lo(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function ih(e, t, n, r, o) {
  let s = null;
  for (let a = 0; ; a += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (Ji(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      s = eu(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      s = c;
      const l = Lo(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = yr[Math.min(a, yr.length - 1)];
    if (await Kr(i, r), a >= yr.length + 2) throw s;
  }
}
function ch({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, s] = N(an), a = I(o), i = I("");
  a.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = En(l) ? l : "";
  return D(() => {
    if (!n || !c) {
      i.current = "", a.current = an, s(an);
      return;
    }
    const d = r === void 0 ? Si() : r, f = i.current === c;
    if (i.current = c, !d) {
      const p = {
        ...f ? a.current : an,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      a.current = p, s(p);
      return;
    }
    const h = new AbortController();
    let b = !1;
    const y = {
      ...f ? a.current : an,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    a.current = y, s(y);
    const m = (p) => {
      h.signal.aborted || s((k) => {
        const S = p(k);
        return a.current = S, S;
      });
    }, w = async () => {
      let p = 0;
      for (; !h.signal.aborted; )
        try {
          const k = await d.fetchLayout(c, { signal: h.signal });
          b = !0, m((S) => ({
            ...S,
            layoutByPage: eh(k),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (k) {
          if ((k == null ? void 0 : k.name) === "AbortError") return;
          const S = Lo(k);
          if (!(S === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !S)) {
            m((E) => ({
              ...E,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: Cn(k, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            m((E) => ({
              ...E,
              connection: "terminal",
              jobStatus: l,
              error: ""
            }));
            return;
          }
          m((E) => ({
            ...E,
            connection: "connecting",
            jobStatus: l,
            error: Cn(k, "正在等待 OCR 版面数据")
          })), await Kr(Cs[Math.min(p, Cs.length - 1)], h.signal).catch(() => {
          }), p += 1;
        }
    };
    return (async () => {
      if (await w(), !b || h.signal.aborted) return;
      let p = 0;
      for (; !h.signal.aborted; ) {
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
            signal: h.signal,
            onEvent: async (k) => {
              if (k.seq <= a.current.lastSeq) return;
              let S;
              try {
                S = await ih(
                  c,
                  k,
                  a.current,
                  h.signal,
                  d
                );
              } catch (P) {
                if ((P == null ? void 0 : P.name) === "AbortError" || h.signal.aborted) throw P;
                m((E) => ({
                  ...E,
                  lastSeq: Math.max(E.lastSeq, k.seq),
                  error: Cn(P, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              m((P) => {
                const E = th(P, k, S);
                return u ? {
                  ...E,
                  connection: "terminal",
                  jobStatus: l
                } : {
                  ...E,
                  jobStatus: l
                };
              }), p = 0;
            }
          });
        } catch (k) {
          if ((k == null ? void 0 : k.name) === "AbortError" || h.signal.aborted) return;
          m((S) => ({
            ...S,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: Cn(k, "实时译文连接已中断，正在重连")
          }));
        }
        if (h.signal.aborted) return;
        if (u) {
          m((k) => ({
            ...k,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await Kr($s[Math.min(p, $s.length - 1)], h.signal).catch(() => {
        }), p += 1;
      }
    })(), () => h.abort();
  }, [n, r, c, u]), o;
}
function lh(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const s of r) {
    const a = s || {}, i = `${a.value ?? ""}`.trim(), c = Number(a.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function uh(e, t = !0) {
  const [n, r] = N(() => /* @__PURE__ */ new Map());
  return D(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const s = et().fetchRevisionGroups;
    if (!s) return;
    let a = !1;
    return s(o).then((i) => {
      !a && i && r(lh(i));
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]), n;
}
const dh = 4500;
function fh(e) {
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
const hh = /* @__PURE__ */ new Set(["book", "translate"]);
function Yi(e) {
  return !!(e.jobId && e.sourceUrl && hh.has(e.workflow));
}
function mh(e) {
  return !!(Yi(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function ph() {
  const e = Cd(), t = Yi({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = mh({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = I({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !En(o) && (r.current.running = !0);
  const s = ch({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: a, shellEl: i, shellWidth: c, bindShell: l } = Fd(), u = uh(e.jobId, !e.sourceOnly), d = of({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: h, onZoomChange: b } = uf(e.mode, a, d);
  Rf(i, h, b);
  const y = Bd(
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
  ), m = I(null), { spread: w, toggleSpread: v } = df(d, () => {
    var H;
    return (H = m.current) == null ? void 0 : H.call(m);
  }), p = Zd(w, y.compareMode, c), k = p === "off" ? e.mode : `${e.mode}:${p}`, {
    beginModeSwitch: S,
    goToPage: P,
    repinIfRestoring: E
  } = Kf(a, {
    primaryPane: y.primaryPane,
    mode: k,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: y.primaryNumPages > 0
  });
  m.current = S, D(() => {
    E();
  }, [c, E]);
  const A = Of(
    a,
    y.compareMode,
    y.rowSyncRevision,
    E
  ), M = _f(
    a,
    y.primaryNumPages,
    !e.boot.loading,
    `${k}-${h}-${y.metricsTick}`,
    y.primaryPane
  ), L = _((H, B) => {
    var G, ee;
    const J = Math.max(
      Number(y.hudNumPages) || 0,
      Number(y.primaryNumPages) || 0,
      Number((G = y.numPagesByPane) == null ? void 0 : G.source) || 0,
      Number((ee = y.numPagesByPane) == null ? void 0 : ee.translated) || 0
    );
    P(H, J, B);
  }, [P, y.hudNumPages, y.primaryNumPages, y.numPagesByPane]), [x, T] = N(null), R = I(null), $ = _((H) => {
    R.current && clearTimeout(R.current), T(H), H && (R.current = setTimeout(() => T(null), dh));
  }, []);
  D(() => () => {
    R.current && clearTimeout(R.current);
  }, []);
  const O = _((H) => {
    const B = mr(e.regions, H);
    return B ? gs(B, y.primaryPane).page : null;
  }, [e.regions, y.primaryPane]), W = _((H, B) => {
    const J = B || y.primaryPane, G = typeof H == "object" && H ? `${H.block_id || ""}`.trim() : "", ee = typeof H == "object" && H ? `${H.image_url || ""}`.trim() : "", ge = typeof H == "object" && H ? H.page_idx != null ? Number(H.page_idx) + 1 : H.page != null ? Number(H.page) : null : typeof H == "number" ? H + 1 : null, ce = Jl(e.regions, ee, ge) || mr(e.regions, G) || (typeof H == "object" ? Yl(e.regions, H) : null);
    let ie = ce ? gs(ce, J).page : null;
    ie == null && (ie = fh(H)), !(ie == null || ie < 1) && ($(ce), L(ie, J));
  }, [$, L, y.primaryPane, e.regions]);
  Qf({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: y.hudNumPages || 0,
    currentPage: M,
    goToPage: L,
    resolveBlockPage: O,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (H) => {
      $(mr(e.regions, H.blockId));
    }
  });
  const { setModeKeepingPage: ae } = If({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: S
  });
  D(() => {
    $(null);
  }, [f, $]);
  const U = !e.boot.loading && !e.boot.failed, Q = q(() => ({ bindShell: l, shellEl: i, shellWidth: c, shellRef: a }), [l, i, c, a]), pe = q(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), me = q(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: h,
    onZoomChange: b,
    spread: w,
    layoutSpread: p,
    toggleSpread: v,
    shell: Q,
    panes: y,
    sessionFiles: pe,
    rowHeights: A,
    goToPage: L,
    activeRegion: x,
    jumpToAnchor: W,
    setModeKeepingPage: ae,
    download: e.download,
    showHud: U,
    viewStateKey: d,
    liveTranslation: s,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, Q, y, pe, A, L, x, W, ae, U, h, b, w, p, v, d, s, n, u]);
  return q(() => ({
    ...me,
    currentPage: M
  }), [me, M]);
}
const gh = [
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
], yh = [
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
function bh(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of gh)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function wh(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const vh = ".reader-notes-panel";
function Gi(e) {
  return e instanceof Element ? !!e.closest(vh) : !1;
}
function kh(e) {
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
    const b = (y) => {
      var v, p;
      if (y.defaultPrevented || y.metaKey || y.ctrlKey || y.altKey || wh(y.target) || Gi(y.target))
        return;
      const m = y.key, w = bh(m);
      if (w) {
        if (w.mode) {
          if (n && w.mode !== "source")
            return;
          y.preventDefault(), r(w.mode);
          return;
        }
        if (w.action === "spread") {
          if (!d || t === "compare" || y.repeat) return;
          y.preventDefault(), d();
          return;
        }
        if (w.action === "doc-dark") {
          if (!l || y.repeat) return;
          y.preventDefault(), l();
          return;
        }
        if (!(w.requiresPages && i <= 0)) {
          if (y.preventDefault(), f && w.action.startsWith("zoom-")) {
            w.action === "zoom-reset" ? (v = f.current) == null || v.zoomReset() : (p = f.current) == null || p.zoomBy(w.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (w.action) {
            case "zoom-in":
              s(xn(o, 1));
              return;
            case "zoom-out":
              s(xn(o, -1));
              return;
            case "zoom-reset":
              s(Ut(t, Wt()));
              return;
            case "next-page":
              c(Rs(a, 1, u, i));
              return;
            case "prev-page":
              c(Rs(a, -1, u, i));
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
const Pe = { size: 16, strokeWidth: 1.75 }, Ds = { size: 12, strokeWidth: 1.75 }, Sh = "retainpdf:soft-reader-close";
function Th() {
  return new URL("./index.html", window.location.href).href;
}
function Eh() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: Sh },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function xh(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function Ph() {
  if (!(typeof window > "u") && !Eh()) {
    if (xh(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(Th());
  }
}
function Mh({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: s
}) {
  return /* @__PURE__ */ g("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: s });
}
function Rh({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ C(Mh, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), Ph();
  }, children: [
    /* @__PURE__ */ g(yo, { className: "reader-close-home-icon", ...Pe, "aria-hidden": !0 }),
    /* @__PURE__ */ g("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const Ih = 3e3, Ah = 8;
async function Nh(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function _h(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function Lh(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = Ih;
  const r = [], o = (a, i, c) => {
    const l = [];
    for (let u = 0; u < a.length && n > 0; u += 1) {
      const d = a[u], f = _h(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const h = c ? `${c}.${u}` : `${u}`, b = { id: h, title: f, page: null, level: i, children: [] };
      r.push({ node: b, dest: d.dest }), l.push(b), i < Ah && Array.isArray(d.items) && d.items.length && (b.children = o(d.items, i + 1, h));
    }
    return l;
  }, s = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: a, dest: i }) => {
    a.page = await Nh(e, i);
  })), s;
}
function Zi(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function Ch(e, t) {
  let n = null;
  for (const r of Zi(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const Tt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), $h = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, Dh = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Oh = {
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
}, Os = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function Fh(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, s) => Os(o ?? s ?? "", $h)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, s) => Os(o ?? s ?? "", Dh)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Oh[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function zh(e) {
  return Tt(e.translatedBlockText) || Tt(e.translated.text) || Tt(e.source.text);
}
const Bh = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function Hh(e) {
  const t = [];
  for (const n of e) {
    if (!Bh(n)) continue;
    const r = Fh(zh(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const s = t[t.length - 1];
    s && s.text === r && s.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const Uh = 24, jh = 60;
function Fs(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Uh), o = Math.min(e.length, n + t.length + jh), s = r > 0 ? "…" : "";
  return { snippet: `${s}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: s.length + n - r, length: t.length };
}
function Wh(e, t, n = 200) {
  const r = Tt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const s of e) {
    const a = Number(s.source.page);
    if (!Number.isFinite(a) || a < 1) continue;
    const i = Tt(s.translatedBlockText) || Tt(s.translated.text), c = i ? Fs(i, r) : null, l = c ?? Fs(Tt(s.source.text), r);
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
function Kh(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const qh = /^data-[a-z0-9-]+$/;
function zs(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Vh(e, t, n = "") {
  if (!t.length) return mn(e, n);
  const r = t.filter((a) => a.end > a.start && a.start >= 0 && a.end <= e.length).map((a, i) => ({ mark: a, order: i })).sort((a, i) => a.mark.start - i.mark.start || a.order - i.order).map(({ mark: a }) => a);
  let o = "", s = 0;
  for (const a of r) {
    if (a.start < s) continue;
    o += mn(e.slice(s, a.start), n);
    const i = Object.entries(a.attrs ?? {}).filter(([c]) => qh.test(c)).map(([c, l]) => ` ${c}="${zs(l)}"`).join("");
    o += `<mark class="${zs(a.className)}"${i}>${mn(e.slice(a.start, a.end), n)}</mark>`, s = a.end;
  }
  return o + mn(e.slice(s), n);
}
function Ie(e) {
  return typeof e == "string" ? e : "";
}
function Xh(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function Jh(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Yh(e) {
  return {
    source: Ie(e == null ? void 0 : e.source_text) || Ie(e == null ? void 0 : e.unit_source_text),
    translated: Ie(e == null ? void 0 : e.protected_translated_text) || Ie(e == null ? void 0 : e.translated_text)
  };
}
const Gh = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function Qi(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Zh(e) {
  const t = Qi(e).sort((r, o) => Ie(r.ts).localeCompare(Ie(o.ts)));
  return t.length ? [
    { text: Ie(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Ie(r.new_text),
      label: Gh[Ie(r.source)] || Ie(r.source) || "修订",
      ts: Ie(r.ts),
      reason: Ie(r.reason)
    }))
  ].reverse() : [];
}
function Qh(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function em(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Ie(r.finished_at) || Ie(n.finished_at) || "";
}
function tm(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = Qi(e).sort((s, a) => Ie(s.ts).localeCompare(Ie(a.ts)));
  for (const s of o) {
    const a = new Date(Ie(s.ts)).getTime(), i = Ie(s.reader_item_id) || Ie(s.item_id);
    !i || Number.isNaN(a) || a <= r || n.set(i, Ie(s.new_text));
  }
  return n;
}
const nm = {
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
function rm(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = nm[Ie(n.kind)] || Ie(n.kind) || "问题", o = Ie(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const om = /* @__PURE__ */ new Set(["text", "formula"]);
function Co(e) {
  return om.has(e);
}
function ec(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || Co(qe(n));
}
function sm(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !Co(qe(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const am = 300, im = 72;
function cm(e, t) {
  if (e.width >= am && e.height >= im)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, s = e.top + e.height + o;
  return t.height - s >= 260 ? { mode: "popout", left: r, width: n, top: s } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const lm = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function um(e, t, n) {
  return e.flatMap((r) => {
    if (!lm.has(qe(r.region))) return [];
    const o = lt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function Bs(e, t, n) {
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
async function dm(e) {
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
const fm = "reader-text-hover-copy", hm = "reader-text-hover-edit", mm = "reader-text-hover-zoom", pm = "reader-text-hover-id";
function gm(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const tc = "reader-text-hover-tools";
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
const ym = 26, bm = 220;
function wm(e, t = bm) {
  return e.height < ym * 2 || e.width < t;
}
function vm({ state: e }) {
  return /* @__PURE__ */ g(e === "copied" ? bo : e === "failed" ? bt : wo, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 });
}
function km({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: s,
  placement: a,
  tailTop: i = 0
}) {
  const [c, l] = N("idle"), [u, d] = N("idle"), [f] = N(() => gm()), h = I([]), b = (e == null ? void 0 : e.itemId) || "";
  if (D(() => {
    l("idle"), d("idle");
    const S = h.current;
    return () => {
      S.forEach((P) => window.clearTimeout(P)), h.current = [];
    };
  }, [b]), !e) return null;
  const y = Gl(e.highlight.region, t), m = qe(e.highlight.region), w = (S, P) => async (E) => {
    E.preventDefault(), E.stopPropagation();
    const A = await dm(S);
    P(A ? "copied" : "failed"), h.current.push(window.setTimeout(() => P("idle"), 1200));
  }, v = m === "formula" ? "复制 LaTeX" : "复制", p = s || e.rect, k = a || (wm(p) ? "outside" : "inside");
  return /* @__PURE__ */ g("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ g(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": m,
      style: p,
      children: /* @__PURE__ */ C(
        "div",
        {
          className: tc,
          "data-placement": k,
          style: k === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ g(
              Dn,
              {
                className: pm,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: w(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && Co(m) ? /* @__PURE__ */ g(
              Dn,
              {
                className: hm,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ g(Or, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null,
            y ? /* @__PURE__ */ g(
              Dn,
              {
                className: fm,
                state: c,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: c === "copied" ? "已复制" : c === "failed" ? "复制失败" : v,
                onClick: w(y, l),
                children: /* @__PURE__ */ g(vm, { state: c })
              }
            ) : null,
            o ? /* @__PURE__ */ g(
              Dn,
              {
                className: mm,
                state: "idle",
                label: "放大看这一块",
                title: m === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ g(nu, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function Sm(e, t) {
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
function Tm(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const s of e.blocks) {
    const a = t.itemsById.get(s.item_id);
    if (!(a != null && a.translated_text)) continue;
    const i = lt(
      Sm(e, s),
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
const Em = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', xm = 256, cn = /* @__PURE__ */ new Map();
function Pm(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function nc(e) {
  const t = `${e || ""}`, { text: n, slots: r } = wi(t, { bareLatex: !0 }), o = Pm(n), s = Iu(o, r);
  if (!r.length)
    return { fallbackHtml: s, richHtml: Promise.resolve(s), hasMath: !1 };
  let a = cn.get(t);
  if (!a && (a = vi(o, r), cn.set(t, a), cn.size > xm)) {
    const i = cn.keys().next().value;
    i !== void 0 && cn.delete(i);
  }
  return { fallbackHtml: s, richHtml: a, hasMath: !0 };
}
function br(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function mt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function Mm(e, t) {
  const n = e.typography, r = mt(t) || 1, o = mt(n == null ? void 0 : n.font_size_pt), s = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), a = e.rect.height / Math.max(1.28, s * 1.18), i = br(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(a, i * r)), l = mt(n == null ? void 0 : n.fit_min_font_size_pt), u = mt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), h = o ? o * r : c, b = mt(n == null ? void 0 : n.leading_em), y = [
    mt(n == null ? void 0 : n.padding_top_pt) || 0,
    mt(n == null ? void 0 : n.padding_right_pt) || 0,
    mt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    mt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((m) => m * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || Em,
    fontSizePx: Math.max(d, Math.min(f, h)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: b ? 1 + b : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (br(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : br(e.kind) ? "center" : "justify",
    padding: y,
    exact: !!o
  };
}
function Rm(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: s } = r, a = /* @__PURE__ */ new Map(), i = (d) => {
    const f = a.get(d);
    if (f !== void 0) return f;
    const { width: h, height: b } = e(d), y = h <= t + 0.5 && b <= n + 0.5;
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
const Im = 512, ln = /* @__PURE__ */ new Map();
let qr = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  qr += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  qr += 1;
}));
function Am(e, t, n, r) {
  return [
    qr,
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
function $o({ item: e, pageScale: t }) {
  const n = I(null), r = q(
    () => nc(e.translatedText),
    [e.translatedText]
  ), [o, s] = N(r.fallbackHtml), a = q(
    () => Mm(e, t),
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
    const [f, h, b, y] = a.padding, m = Math.max(1, e.rect.width - y - h), w = Math.max(1, e.rect.height - f - b), v = Am(o, m, w, a);
    let p = ln.get(v);
    if (p === void 0 && (p = Rm(
      (k) => (d.style.fontSize = `${k}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      m,
      w,
      {
        minFontSizePx: a.minFontSizePx,
        maxFontSizePx: a.maxFontSizePx,
        requestedFontSizePx: a.fontSizePx,
        exact: a.exact
      }
    ), ln.set(v, p), ln.size > Im)) {
      const k = ln.keys().next().value;
      k !== void 0 && ln.delete(k);
    }
    d.style.fontSize = `${p.toFixed(2)}px`;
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
function Nm({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = q(
    () => Tm(e, t, n, r),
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
        $o,
        {
          item: s,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${s.itemId}:${s.changedAtSeq}`
      ))
    }
  ) : null;
}
const _m = Zt(Nm);
function Lm({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((s) => t.has(s.itemId) && s.itemId !== r);
  return o.length ? /* @__PURE__ */ g("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((s) => {
    const a = s.highlight.pageSize.width;
    return /* @__PURE__ */ C("div", { className: "reader-edited-block", "data-reader-edited-id": s.itemId, children: [
      /* @__PURE__ */ g(
        $o,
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
const Cm = Zt(Lm), rc = 24, kt = rc * 2 + 4, pt = 24, $m = 4, Dm = 6, Nt = (e) => e.left + e.width, Pt = (e) => e.top + e.height;
function pn(e, t) {
  const n = Math.min(Nt(e), Nt(t)) - Math.max(e.left, t.left), r = Math.min(Pt(e), Pt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Hs = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= Nt(t) && r >= t.top && r <= Pt(t);
}, Om = (e) => e.height > 40 && e.height > e.width * 2.5;
function Fm(e, t, n) {
  if (!t.length || e.height < pt || e.width < n + 8) return null;
  const r = Math.max(...t.map(Pt)), o = Nt(e) - 4 - n;
  for (const s of [r, Pt(e) - 2]) {
    const a = Math.max(e.top, s - pt), i = { left: o, top: a, width: n, height: pt };
    if (!t.some((c) => pn(i, c) > 0)) return a - e.top;
  }
  return null;
}
function zm(e, t) {
  const n = [], r = (s) => {
    const a = rc + $m, i = e.top - 2;
    n.push({ placement: "side-right", overhang: s, box: { left: Nt(e), top: i, width: a, height: kt } }), n.push({ placement: "side-left", overhang: s, box: { left: e.left - a, top: i, width: a, height: kt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - pt - 3, width: kt, height: pt + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: Pt(e), width: kt, height: pt + 3 } }), r(!0);
  const o = Fm(e, t, kt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: Nt(e) - 4 - kt, top: e.top + o, width: kt, height: pt } }), n;
}
function Bm(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: s = [] } = e, a = s.filter((v) => v.width > 0 && v.height > 0 && !Om(v)), i = a.filter((v) => Hs(v, t)), c = a.filter((v) => !Hs(v, t)), l = n.filter((v) => v !== t && pn(v, t) < t.width * t.height * 0.5), u = zm(t, i).filter(({ box: v, overhang: p }) => {
    const k = p ? Dm : 0;
    return v.left >= -k && Nt(v) <= r + k && v.top >= 0 && Pt(v) <= o;
  }), d = ({ placement: v, tailTop: p }) => p === void 0 ? { placement: v } : { placement: v, tailTop: p }, f = ({ box: v }) => !c.some((p) => pn(v, p) > 0), h = u.filter((v) => v.placement !== "tail"), b = h.find((v) => f(v) && !l.some((p) => pn(v.box, p) > 0));
  if (b) return d(b);
  const y = h.find(f) || u.find((v) => v.placement === "tail" && f(v));
  if (y) return d(y);
  let m = null, w = Number.POSITIVE_INFINITY;
  for (const v of u) {
    const p = c.reduce((k, S) => k + pn(v.box, S), 0);
    p < w && (m = v, w = p);
  }
  return m ? d(m) : { placement: "outside" };
}
function Hm(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const s = o === "outside" ? r.top - pt - 3 : Pt(r);
  return t >= r.left - 4 && t <= r.left + kt + 4 && n >= s && n <= s + pt + 3;
}
const wr = (e) => e.left + e.width, vr = (e) => e.top + e.height;
function Um(e, t, n = 3, r = 6) {
  let o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > wr(e) || d < e.top || d > vr(e) || (o = Math.min(o, l.left), s = Math.min(s, l.top), a = Math.max(a, wr(l)), i = Math.max(i, vr(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, s - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(wr(e) + r, a + n) - c.left, c.height = Math.min(vr(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function jm(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function Wm(e, t, n, r) {
  const [o, s] = N(null);
  return _e(() => {
    if (!t) {
      s(null);
      return;
    }
    const a = e.current, i = a ? jm(a) : [], c = qe(t.highlight.region) === "figure", l = i.length && !c ? Um(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (a == null ? void 0 : a.clientHeight) || Number.POSITIVE_INFINITY;
    s({ rect: l, ...Bm({ frame: l, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function oc(e) {
  return e.isComposing || e.keyCode === 229;
}
function Km({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [s, a] = N(null), [i, c] = N(!1), [l, u] = N([]), [d, f] = N(""), [h, b] = N(""), [y, m] = N(!1), [w, v] = N(null), [p, k] = N([]), S = r.drafts, P = r.generation, E = _(async (x, T) => {
    if (e)
      try {
        u(Zh(await e.fetchRevisions(x, T)));
      } catch {
        u([]);
      }
  }, [e]);
  D(() => {
    if (a(null), u([]), v(null), k([]), b(""), !e || !t || !n) return;
    let x = !1;
    return c(!0), e.loadItem(t, n).then((T) => {
      if (x) return;
      const R = T == null ? void 0 : T.item;
      if (!R) throw new Error("找不到这一段的译文。");
      const $ = `${(T == null ? void 0 : T.item_id) || n}`, { source: O, translated: W } = Yh(R);
      a({ readerItemId: n, itemId: $, source: O, current: W }), f(S.get(n) ?? W);
    }).catch((T) => {
      x || v({ tone: "error", message: (T == null ? void 0 : T.message) || "读取这段译文失败。" });
    }).finally(() => {
      x || c(!1);
    }), E(t, n), () => {
      x = !0;
    };
  }, [e, t, n, E]);
  const A = _((x) => {
    f(x), n && S.set(n, x);
  }, [n, S]), M = _(async (x, T) => {
    if (!e || !s || y) return !1;
    const R = x ?? d;
    if (!R.trim()) return !1;
    m(!0), v(null), k([]);
    try {
      const $ = await e.revise(t, s.itemId, {
        translated_text: R,
        source: "user",
        reason: (T ?? h).trim() || "在阅读页手动修改",
        ...P.current != null ? { expected_generation: P.current } : {}
      }), O = Number($ == null ? void 0 : $.generation);
      return Number.isFinite(O) && (P.current = O), S.delete(s.readerItemId), a({ ...s, current: R }), f(R), b(""), ($ == null ? void 0 : $.changed) === !1 ? v({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(s.readerItemId, R), v({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), E(t, s.readerItemId), !0;
    } catch ($) {
      const O = $;
      return (O == null ? void 0 : O.reason) === "generation_mismatch" && (P.current = null), v({ tone: "error", message: (O == null ? void 0 : O.message) || "保存失败，请稍后再试。" }), k(rm(O == null ? void 0 : O.issues)), !1;
    } finally {
      m(!1);
    }
  }, [e, s, y, d, h, t, o, E, S, P]), L = _(() => {
    n && S.delete(n);
  }, [n, S]);
  return {
    loading: i,
    loaded: (s == null ? void 0 : s.readerItemId) === n ? s : null,
    history: l,
    draft: d,
    setDraft: A,
    reason: h,
    setReason: b,
    saving: y,
    status: w,
    issues: p,
    save: M,
    discardDraft: L
  };
}
const sc = "reader-inline-edit";
function qm({ text: e }) {
  const [t, n] = N("");
  return D(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const s = nc(e);
      n(s.fallbackHtml), s.richHtml.then((a) => {
        r && n(a);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ C("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ g("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ g("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function Vm({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: s
}) {
  var L;
  const a = e.itemId, i = Km({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: a,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = N(!1), [u, d] = N(!1), f = I(null), h = cm(e.rect, t), b = q(() => sm(o), [o]), y = b.indexOf(a), { loaded: m } = i, w = i.saving || i.loading, v = n.blockedReason, p = !m || i.draft === m.current, { close: k, select: S } = n, P = _((x) => {
    const T = b[y + x];
    T && (S(T), s == null || s(T));
  }, [b, y, S, s]), E = _(() => {
    i.discardDraft(), k();
  }, [i, k]), A = _(async (x, T) => {
    await i.save(x, T) && k();
  }, [i, k]);
  D(() => {
    const x = (T) => {
      !T.altKey || T.key !== "ArrowUp" && T.key !== "ArrowDown" || (T.preventDefault(), P(T.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", x), () => window.removeEventListener("keydown", x);
  }, [P]), _e(() => {
    const x = f.current;
    if (!x) return;
    x.style.height = "auto";
    const T = h.mode === "inline" ? h.minHeight : 0;
    x.style.height = `${Math.max(T, x.scrollHeight + 2)}px`;
  }, [i.draft, m, h.mode, h.mode === "inline" ? h.minHeight : 0]);
  const M = h.mode === "inline" ? { left: h.left, top: h.top, width: h.width } : { left: h.left, width: h.width, top: h.top, bottom: h.bottom };
  return /* @__PURE__ */ C(Ee, { children: [
    h.mode === "popout" ? /* @__PURE__ */ g("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ C(
      "div",
      {
        className: `${sc} is-${h.mode}`,
        style: M,
        role: "group",
        "aria-label": `改第 ${((L = n.target) == null ? void 0 : L.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": a,
        "data-inline-edit-mode": h.mode,
        onPointerDown: (x) => x.stopPropagation(),
        children: [
          r && (m != null && m.source) ? /* @__PURE__ */ g(
            ne,
            {
              className: `reader-inline-edit-source${c ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: c ? "收起原文" : "展开原文",
              onClick: () => l((x) => !x),
              children: m.source
            }
          ) : null,
          v ? /* @__PURE__ */ g("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: v }) : null,
          i.loading ? /* @__PURE__ */ g("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          m ? /* @__PURE__ */ g(
            Eo,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: w || !!v,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (x) => i.setDraft(x.target.value),
              onKeyDown: (x) => {
                x.key === "Enter" && (x.metaKey || x.ctrlKey) ? (x.preventDefault(), p || A()) : x.key === "Escape" && (x.preventDefault(), E());
              }
            }
          ) : null,
          m ? /* @__PURE__ */ g(qm, { text: i.draft }) : null,
          /* @__PURE__ */ C("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ g(It, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: y <= 0, onClick: () => P(-1), children: /* @__PURE__ */ g(ru, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ g(It, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: y < 0 || y >= b.length - 1, onClick: () => P(1), children: /* @__PURE__ */ g(Zn, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ g(
              xo,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: w || !!v || !m,
                onChange: (x) => i.setReason(x.target.value),
                onKeyDown: (x) => {
                  oc(x.nativeEvent) || (x.key === "Enter" ? (x.preventDefault(), p || A()) : x.key === "Escape" && (x.preventDefault(), E()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ C(
              ne,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((x) => !x),
                children: [
                  /* @__PURE__ */ g(ou, { size: 13, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ g(ne, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: E, children: "取消" }),
            /* @__PURE__ */ g(
              ne,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: w || !!v || p || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  A();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ g("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ g("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((x) => /* @__PURE__ */ g("li", { children: x }, x)) }) : null,
          u && m && i.history.length ? /* @__PURE__ */ g("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((x, T) => {
            const R = x.text === m.current, $ = [Qh(x.ts), x.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ C("li", { "data-block-edit-history": x.label, "data-current": R ? "true" : void 0, children: [
              /* @__PURE__ */ C("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ C("span", { children: [
                  $,
                  R ? "（现在用的）" : "",
                  x.reason ? ` · ${x.reason}` : ""
                ] }),
                R ? null : /* @__PURE__ */ g(
                  ne,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: w || !!v,
                    onClick: () => {
                      A(x.text, `回到「${$.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ g("p", { className: "reader-inline-edit-history-text", children: x.text })
            ] }, `${x.ts}:${T}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const Us = 6e3;
function ac(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), s = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: s - r };
}
function ic(e, t, n, r) {
  const o = e.width * t.width, s = e.height * t.height;
  let a = n * r / Math.max(1, o);
  const i = Math.max(o, s) * a;
  return i > Us && (a *= Us / i), {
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
  const a = I(null), [i, c] = N({ status: "loading", cssHeight: 0 }), l = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return D(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const h = f.getViewport({ scale: 1 }), b = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), y = ic(n, h, r, b), m = a.current, w = m == null ? void 0 : m.getContext("2d");
        if (!m || !w) return;
        m.width = y.canvasWidth, m.height = y.canvasHeight, c({ status: "loading", cssHeight: y.cssHeight });
        const v = f.getViewport({ scale: y.scale, offsetX: y.offsetX, offsetY: y.offsetY }), p = f.render({ canvasContext: w, viewport: v });
        d = p, await p.promise, u || c({ status: "ready", cssHeight: y.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && c((h) => ({ status: "error", cssHeight: h.cssHeight }));
      }
    })(), () => {
      u = !0, d == null || d.cancel();
    };
  }, [e, l]), /* @__PURE__ */ C(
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
const Xm = 1600, cr = { left: 0, top: 0, width: 1, height: 1 };
function cc(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function Jm(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), s = Math.min(r(t.x), r(n.x)), a = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return a - s < 0.02 || c - i < 0.02 ? null : { left: s, top: i, width: a - s, height: c - i };
}
async function Ym(e, t, n = cr, r = Xm) {
  const o = await e.getPage(t), s = ic(n, o.getViewport({ scale: 1 }), r, 1), a = document.createElement("canvas");
  a.width = s.canvasWidth, a.height = s.canvasHeight;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, a.width, a.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: s.scale, offsetX: s.offsetX, offsetY: s.offsetY }) }).promise, cc(a);
}
async function Gm(e, t = cr) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), s = Math.max(1, Math.round(t.height * e.height)), a = document.createElement("canvas");
  a.width = o, a.height = s;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, s, 0, 0, o, s), cc(a);
}
function Zm(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function lc(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const un = /* @__PURE__ */ new Map(), Qm = 512;
function js(e) {
  let t = un.get(e);
  if (!t && (t = Au(e, !1).then(lc), un.set(e, t), un.size > Qm)) {
    const n = un.keys().next().value;
    n !== void 0 && un.delete(n);
  }
  return t;
}
function ep(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const Ws = "rgb(40, 110, 215)", tp = 70, np = 1400, rp = 520, op = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function sp(e) {
  if (op() || typeof e.animate != "function") return;
  const t = ep(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var s;
    (s = r.animate) == null || s.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: Ws }, { color: Ws, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function ap(e, t, n) {
  return !t || !n ? js(e) : n(t).then((r) => lc(r) ?? js(e));
}
function ip({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: s = !1, loadMath: a, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = q(() => {
    const m = /* @__PURE__ */ new Map(), w = [...e.blocks, ...e.tables.flatMap((v) => v.blocks)];
    for (const v of w) for (const p of v.lines) for (const k of p.items) "tex" in k && m.set(k.tex, k.svg);
    return [...m];
  }, [e]), [d, f] = N(() => /* @__PURE__ */ new Map());
  D(() => {
    let m = !0;
    return Promise.all(u.map(async ([w, v]) => [w, await ap(w, v, a)])).then((w) => {
      m && f(new Map(w));
    }), () => {
      m = !1;
    };
  }, [u, a]);
  const h = Date.now() - o < 1500, b = I(null);
  D(() => {
    const m = b.current;
    if (!s || !m || typeof IntersectionObserver > "u") return;
    const w = [...m.querySelectorAll(".reader-layout-block")];
    for (const k of w) k.removeAttribute("data-risen");
    const v = /* @__PURE__ */ new Set(), p = new IntersectionObserver((k) => {
      for (const S of k) {
        if (!S.isIntersecting) continue;
        const P = S.target;
        P.setAttribute("data-risen", "run"), p.unobserve(P);
        const E = P.querySelectorAll(".reader-layout-line").length, A = setTimeout(() => {
          v.delete(A), P.setAttribute("data-risen", "done");
        }, Math.min(E * tp, np) + rp + 100);
        v.add(A);
      }
    }, { threshold: 0.2 });
    for (const k of w) p.observe(k);
    return () => {
      p.disconnect();
      for (const k of v) clearTimeout(k);
    };
  }, [s, e]);
  const y = (m) => {
    var w;
    `${((w = globalThis.getSelection) == null ? void 0 : w.call(globalThis)) || ""}`.trim() || sp(m.currentTarget);
  };
  return /* @__PURE__ */ C(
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
        e.erase.map((m, w) => /* @__PURE__ */ g("rect", { x: m.rect[0], y: m.rect[1], width: m.rect[2] - m.rect[0], height: m.rect[3] - m.rect[1], fill: on(m.fill) }, `erase:${w}`)),
        e.covers.map((m, w) => /* @__PURE__ */ g(
          "rect",
          {
            x: m.rect[0],
            y: m.rect[1],
            width: m.rect[2] - m.rect[0],
            height: m.rect[3] - m.rect[1],
            fill: on(m.fill)
          },
          `${m.block}:${w}`
        )),
        e.tables.flatMap((m) => [
          ...(m.cover ? [m.cover] : []).map((w) => /* @__PURE__ */ g("rect", { x: w.rect[0], y: w.rect[1], width: w.rect[2] - w.rect[0], height: w.rect[3] - w.rect[1], fill: on(w.fill) }, `${m.id}:cover`)),
          ...m.rules.map((w, v) => /* @__PURE__ */ g("rect", { x: w.rect[0], y: w.rect[1], width: w.rect[2] - w.rect[0], height: w.rect[3] - w.rect[1], fill: on(w.fill) }, `${m.id}:rule:${v}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((m) => m.blocks)].map((m, w) => {
          const v = on(m.color);
          return /* @__PURE__ */ g(
            "g",
            {
              className: `reader-layout-block${h ? " is-arriving" : ""}`,
              "data-html-block": m.id,
              fill: v,
              fontSize: m.fontSize,
              fontWeight: m.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": w, color: v },
              children: m.lines.map((p, k) => /* @__PURE__ */ C("g", { className: "reader-layout-line", style: { "--l": k }, children: [
                c ? cp(p, c).map(([S, P], E) => /* @__PURE__ */ g(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: S,
                    y: p.baseline - m.fontSize * 0.9,
                    width: P - S,
                    height: m.fontSize * 1.2,
                    rx: m.fontSize * 0.15
                  },
                  `find:${E}`
                )) : null,
                p.items.map((S, P) => {
                  const E = `${k}:${P}`;
                  if ("tex" in S) {
                    const A = d.get(S.tex);
                    if (!A) return null;
                    const M = pd(S, p.baseline, m.fontSize);
                    return /* @__PURE__ */ g(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: S.x,
                        y: M.y,
                        width: M.width,
                        height: M.height,
                        viewBox: A.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": S.tex,
                        "data-baseline": p.baseline,
                        onClick: y,
                        dangerouslySetInnerHTML: { __html: A.inner }
                      },
                      E
                    );
                  }
                  return /* @__PURE__ */ g(
                    "text",
                    {
                      x: S.x,
                      y: p.baseline,
                      lang: S.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: S.font && (i != null && i.get(S.font)) ? `"${i.get(S.font)}", ${r}` : void 0,
                      children: S.t
                    },
                    E
                  );
                }),
                l ? lp(p, l).map(({ mark: S, x0: P, x1: E }, A) => /* @__PURE__ */ C(
                  "g",
                  {
                    className: S.className,
                    ...S.attrs ?? {},
                    children: [
                      /* @__PURE__ */ g("rect", { className: "reader-layout-mark-hit", x: P, y: p.baseline - m.fontSize * 0.9, width: E - P, height: m.fontSize * 1.2 }),
                      /* @__PURE__ */ g("line", { className: "reader-layout-mark-line", x1: P, x2: E, y1: p.baseline + m.fontSize * 0.18, y2: p.baseline + m.fontSize * 0.18 })
                    ]
                  },
                  `mark:${A}`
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
function cp(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Do(e), o = r.toLowerCase(), s = [];
  for (let a = o.indexOf(n); a >= 0; a = o.indexOf(n, a + n.length))
    s.push(uc(e, a, a + n.length));
  return s;
}
function Do(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function uc(e, t, n) {
  const { starts: r } = Do(e), o = (a) => {
    const i = e.items[a + 1], c = e.items[a];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, s = (a) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= a && (i = c);
    return i;
  };
  return [e.items[s(t)].x, o(s(Math.max(t, n - 1)))];
}
function lp(e, t) {
  if (!e.items.length) return [];
  const { text: n } = Do(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, s] = uc(e, r.start, r.end);
    return { mark: r, x0: o, x1: s };
  });
}
function Oo({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: s, charRise: a, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var p;
  const [d, f] = N(null), h = e.pages.has(t);
  D(() => {
    if (!h) return;
    let k = !0;
    return e.loadPage(t).then((S) => {
      k && f({ source: e, page: t, data: S });
    }), () => {
      k = !1;
    };
  }, [e, t, h]);
  const b = q(() => new Map(e.fonts.flatMap((k) => k.key ? [[k.key, k.family]] : [])), [e]), y = q(() => (k) => e.loadMath(k), [e]);
  if (!h) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ g("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const w = d.data;
  if (!w) return null;
  const v = ((p = e.background) == null ? void 0 : p.pageFor(t)) ?? null;
  return /* @__PURE__ */ C(Ee, { children: [
    i && v ? /* @__PURE__ */ g(_n, { pdf: i, page: v, region: cr, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ g(
      ip,
      {
        page: w,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: s,
        charRise: a,
        loadMath: y,
        fontByKey: b,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const dc = Qt(null), fc = Qt(null);
function up({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ g(dc.Provider, { value: e, children: /* @__PURE__ */ g(fc.Provider, { value: t, children: n }) });
}
function ut() {
  return xt(dc);
}
function lr() {
  return xt(fc);
}
const hc = 1.414;
function dp({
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
  liveTranslationLayout: y,
  liveTranslationPage: m,
  showLiveTranslation: w = r === "source",
  liveTranslationMissing: v = !1
}) {
  var ve, se;
  const p = ut(), k = p == null ? void 0 : p.revisedBlocks, S = p == null ? void 0 : p.blockEdit, P = S == null ? void 0 : S.pendingEdits, E = p == null ? void 0 : p.editBlock, A = (p == null ? void 0 : p.findTerm) || "", M = r === "translated" ? "translated" : p != null && p.compareVersion ? "compare" : "source", L = r === "translated" ? (p == null ? void 0 : p.translatedLayout) ?? null : null, x = !!(L != null && L.source.pages.has(e)), T = p == null ? void 0 : p.textMarks, R = q(
    () => T ? ({ str: K }) => Vh(K, T(K), A) : A ? ({ str: K }) => mn(K, A) : void 0,
    [A, T]
  ), $ = I(c ?? hc), [O, W] = N($.current);
  D(() => {
    c != null && Math.abs(c - $.current) >= 1e-3 && ($.current = c, W(c));
  }, [c]);
  const ae = I(u);
  ae.current = u;
  const U = I(null), Q = I((K) => {
    var he;
    U.current = K, (he = ae.current) == null || he.call(ae, K);
  }).current, pe = I(null), me = I(`${t}@${n}`);
  _e(() => {
    const K = `${t}@${n}`;
    me.current !== K && (me.current = K, o && hp(U.current, pe.current));
  }, [o, n, t]), D(() => {
    o || kr(pe.current);
  }, [o]), D(() => () => kr(pe.current), []);
  const H = Math.max(120, Math.floor(t * O)), B = Math.max(H, Math.ceil(a || 0)), J = lt(d, t, H), G = q(
    () => um(f, t, H),
    [H, f, t]
  ), [ee, ge] = N(null), ce = typeof b == "function", ie = ce ? h ?? null : ee, oe = (K) => {
    ce ? K !== (h ?? null) && (b == null || b(K)) : ge((he) => he === K ? he : K);
  }, z = q(
    () => G.find((K) => K.itemId === ie) || null,
    [ie, G]
  ), Y = r === "translated" && ((ve = S == null ? void 0 : S.target) == null ? void 0 : ve.itemId) || "", Z = q(
    () => Y && G.find((K) => K.itemId === Y) || null,
    [Y, G]
  ), V = Wm(U, o ? z : null, G, t), de = (K) => {
    var Ne, je, We, Ve;
    if (K.pointerType === "touch") return;
    if (p != null && p.pointerTaken) {
      oe(null);
      return;
    }
    if (K.buttons !== 0) {
      oe(null);
      return;
    }
    if ((je = (Ne = K.target) == null ? void 0 : Ne.closest) != null && je.call(Ne, `.${tc}`) || (Ve = (We = K.target) == null ? void 0 : We.closest) != null && Ve.call(We, `.${sc}`)) return;
    const he = K.currentTarget.getBoundingClientRect(), ke = K.clientX - he.left, $e = K.clientY - he.top;
    if (Hm(V, ke, $e)) return;
    const Fe = Bs(G, ke, $e);
    oe((Fe == null ? void 0 : Fe.itemId) || null);
  }, fe = (K) => {
    if (K.pointerType === "mouse") return;
    const he = K.currentTarget.getBoundingClientRect(), ke = Bs(
      G,
      K.clientX - he.left,
      K.clientY - he.top
    );
    oe((ke == null ? void 0 : ke.itemId) || null);
  }, re = (K) => {
    !Number.isFinite(K) || K <= 0 || Math.abs($.current - K) < 1e-3 || ($.current = K, W(K), l == null || l(e, K));
  };
  return /* @__PURE__ */ C(
    "div",
    {
      ref: Q,
      [Me]: e,
      [xe]: r,
      [ir]: H,
      className: Ao,
      onPointerMoveCapture: de,
      onPointerDown: fe,
      onDoubleClick: (K) => {
        const he = p == null ? void 0 : p.zoomBlock;
        !he || p != null && p.pointerTaken || !z || qe(z.highlight.region) === "figure" && (K.preventDefault(), he(z.itemId));
      },
      onPointerLeave: (K) => {
        K.pointerType === "mouse" && oe(null);
      },
      style: {
        width: t,
        height: B,
        minHeight: B
      },
      children: [
        o ? /* @__PURE__ */ g(
          Bl,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: s && !x,
            customTextRenderer: R,
            renderAnnotationLayer: !1,
            className: Ci,
            loading: /* @__PURE__ */ g(
              "div",
              {
                className: er,
                style: { width: t, height: H }
              }
            ),
            onLoadSuccess: (K) => {
              try {
                const he = K.getViewport({ scale: 1 });
                if (he.width > 0) {
                  const ke = he.height / he.width;
                  re(ke);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              kr(pe.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ g(
          "div",
          {
            className: er,
            style: { width: t, height: H },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ g("div", { ref: pe, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        J ? /* @__PURE__ */ g(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: J,
            "aria-hidden": "true"
          }
        ) : null,
        o && s && w ? /* @__PURE__ */ g(
          _m,
          {
            layoutPage: y,
            pageState: m,
            width: t,
            height: H
          }
        ) : null,
        o && w && v ? /* @__PURE__ */ g("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (P != null && P.size) ? /* @__PURE__ */ g(Cm, { targets: G, edits: P, width: t, excludeId: Z == null ? void 0 : Z.itemId }) : null,
        o && Z && S ? /* @__PURE__ */ g(
          Vm,
          {
            target: Z,
            page: { width: t, height: H },
            edit: S,
            showSource: !!(p != null && p.editShowsSource),
            regions: p == null ? void 0 : p.regions,
            jumpToBlock: p == null ? void 0 : p.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (k != null && k.size) ? /* @__PURE__ */ g("div", { className: "reader-revised-markers", "aria-hidden": "true", children: G.filter((K) => k.has(K.itemId)).map((K) => /* @__PURE__ */ g(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": K.itemId,
            style: { left: K.rect.left, top: K.rect.top, height: K.rect.height }
          },
          K.itemId
        )) }) : null,
        o && L && x ? /* @__PURE__ */ g(
          Oo,
          {
            source: L.source,
            page: e,
            width: t,
            height: H,
            fontFamily: L.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: A,
            textMarks: T,
            coverWhileLoading: !0
          }
        ) : null,
        (se = p == null ? void 0 : p.pageLayers) == null ? void 0 : se.map((K) => /* @__PURE__ */ g(sr, { children: K.render({ page: e, width: t, height: H, pane: M, active: o }) }, K.id)),
        /* @__PURE__ */ g(
          km,
          {
            target: o && !(p != null && p.pointerTaken) && (z == null ? void 0 : z.itemId) !== (Z == null ? void 0 : Z.itemId) ? z : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: z && (k == null ? void 0 : k.get(z.itemId)) || 0,
            onEdit: E,
            onZoom: p == null ? void 0 : p.zoomBlock,
            frameRect: V == null ? void 0 : V.rect,
            placement: V == null ? void 0 : V.placement,
            tailTop: V == null ? void 0 : V.tailTop
          }
        )
      ]
    }
  );
}
const fp = Zt(dp);
function hp(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function kr(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const Sr = 5, mp = "120% 0px", pp = 120, gp = "25% 0px";
let Ks = 1;
const qs = /* @__PURE__ */ new WeakMap();
function yp(e) {
  if (!e) return 0;
  const t = qs.get(e);
  if (t) return t;
  const n = Ks;
  return Ks += 1, qs.set(e, n), n;
}
function bp() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const wp = Fl(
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
    onMissingPart: y,
    onLoadError: m,
    onNumPagesChange: w,
    activeRegion: v = null,
    regions: p = [],
    readerMetadata: k = null,
    hoveredRegionId: S = null,
    onHoverRegion: P,
    liveTranslation: E,
    showLiveTranslation: A = t === "source",
    liveTranslationPendingLabel: M = "",
    paneAction: L
  }, x) {
    xi();
    const { file: T, loading: R, error: $ } = Ju(n, r), O = `${n}\0${yp(T)}`, W = I(O);
    W.current = O;
    const [ae, U] = N(null), Q = q(() => {
      const F = ju(T);
      if (!F) return null;
      if ("ranged" in F) {
        const X = Ei(F.ranged, {
          onFailure: () => U({ identity: O, retry: X.retry })
        });
        return { range: X };
      }
      return F;
    }, [T, n]), pe = (ae == null ? void 0 : ae.identity) === O ? ae : null, [me, H] = N(0), B = me > 0;
    D(() => {
      if (!(!pe || !y))
        return y(t, { opened: B, retry: () => {
          U(null), pe.retry();
        } }), () => y(t, null);
    }, [pe, y, B, t]);
    const [J, G] = N(""), [ee, ge] = N(null), [ce, ie] = N(480), oe = I(null), z = I(0), Y = q(() => bp(), []), Z = q(() => ({
      cMapUrl: Yt().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: Yt().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Ti,
      disableAutoFetch: !0
    }), []);
    mo(x, () => ee, [ee]), D(() => {
      const F = (le) => {
        z.current = le, ie(le);
      }, X = (le) => {
        const Se = Jd(le, z.current);
        if (Se !== "ignore") {
          if (oe.current && clearTimeout(oe.current), Se === "immediate") {
            F(le);
            return;
          }
          oe.current = setTimeout(() => F(le), zi);
        }
      }, te = !!(c && c >= 80);
      X(te ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const we = !te && i && typeof ResizeObserver < "u" ? new ResizeObserver((le) => {
        var Se, Ae;
        X(((Ae = (Se = le[0]) == null ? void 0 : Se.contentRect) == null ? void 0 : Ae.width) ?? i.clientWidth);
      }) : null;
      return we && i && we.observe(i), () => {
        we == null || we.disconnect(), oe.current && clearTimeout(oe.current);
      };
    }, [c, i, s]);
    const V = q(
      () => qd(ce, o),
      [ce, o]
    ), [de, fe] = N(() => /* @__PURE__ */ new Map()), [re, ve] = N(() => /* @__PURE__ */ new Set()), [se, K] = N(() => /* @__PURE__ */ new Set()), he = I(/* @__PURE__ */ new Map()), ke = I(null), $e = I(null), [Fe, Ne] = N(() => /* @__PURE__ */ new Set()), je = I(/* @__PURE__ */ new Map()), We = _((F, X) => {
      fe((te) => {
        if (te.get(F) === X) return te;
        const ue = new Map(te);
        return ue.set(F, X), ue;
      });
    }, []), Ve = _((F, X) => {
      const te = he.current, ue = te.get(F), we = [ke.current, $e.current];
      if (ue)
        for (const le of we)
          try {
            le == null || le.unobserve(ue);
          } catch {
          }
      if (X) {
        te.set(F, X);
        for (const le of we)
          try {
            le == null || le.observe(X);
          } catch {
          }
      } else
        te.delete(F);
    }, []), nt = I(/* @__PURE__ */ new Map()), Ye = _((F) => {
      const X = nt.current;
      let te = X.get(F);
      return te || (te = (ue) => Ve(F, ue), X.set(F, te)), te;
    }, [Ve]);
    D(() => {
      if (typeof IntersectionObserver > "u") return;
      const F = je.current, X = new IntersectionObserver(
        (te) => {
          const ue = [], we = [];
          for (const le of te) {
            const Se = le.target, Ae = nr(Se);
            Number.isFinite(Ae) && (le.isIntersecting ? ue : we).push(Ae);
          }
          if ((ue.length || we.length) && ve((le) => {
            let Se = null;
            for (const Ae of ue)
              le.has(Ae) || (Se = Se || new Set(le), Se.add(Ae));
            for (const Ae of we)
              le.has(Ae) && (Se = Se || new Set(le), Se.delete(Ae));
            return Se || le;
          }), ue.length) {
            for (const le of ue) {
              const Se = F.get(le);
              Se && (clearTimeout(Se), F.delete(le));
            }
            K((le) => {
              let Se = null;
              for (const Ae of ue)
                le.has(Ae) || (Se = Se || new Set(le), Se.add(Ae));
              return Se || le;
            });
          }
          for (const le of we)
            F.has(le) || F.set(le, setTimeout(() => {
              F.delete(le), K((Se) => {
                if (!Se.has(le)) return Se;
                const Ae = new Set(Se);
                return Ae.delete(le), Ae;
              });
            }, pp));
        },
        { root: i, rootMargin: mp, threshold: 0 }
      );
      ke.current = X;
      for (const te of he.current.values())
        try {
          X.observe(te);
        } catch {
        }
      return () => {
        X.disconnect(), ke.current === X && (ke.current = null);
        for (const te of F.values()) clearTimeout(te);
        F.clear();
      };
    }, [i]), D(() => {
      if (typeof IntersectionObserver > "u") return;
      const F = new IntersectionObserver(
        (X) => {
          Ne((te) => {
            let ue = null;
            for (const we of X) {
              const le = nr(we.target);
              !Number.isFinite(le) || we.isIntersecting === te.has(le) || (ue = ue || new Set(te), we.isIntersecting ? ue.add(le) : ue.delete(le));
            }
            return ue || te;
          });
        },
        { root: i, rootMargin: gp, threshold: 0 }
      );
      $e.current = F;
      for (const X of he.current.values())
        try {
          F.observe(X);
        } catch {
        }
      return () => {
        F.disconnect(), $e.current === F && ($e.current = null);
      };
    }, [i]);
    const rt = !!i && typeof IntersectionObserver < "u";
    _e(() => {
      H(0), G(""), ve(/* @__PURE__ */ new Set()), K(/* @__PURE__ */ new Set()), fe(/* @__PURE__ */ new Map()), he.current.clear();
      const F = je.current;
      for (const X of F.values()) clearTimeout(X);
      F.clear(), w == null || w(0, t);
    }, [O, w, t]);
    const Ge = _(
      (F) => {
        if (W.current !== O) return;
        const X = F.numPages;
        H(X), G(""), w == null || w(X, t), f == null || f({ numPages: X, pane: t }), b && typeof F.getPage == "function" && b(F, t), h && typeof F.getOutline == "function" && Lh(F).then((te) => {
          W.current === O && h(te, t);
        }, () => {
        });
      },
      [O, f, h, b, w, t]
    ), dt = _(
      (F) => {
        if (W.current !== O) return;
        const X = (F == null ? void 0 : F.message) || "PDF 解析失败";
        G(X), H(0), w == null || w(0, t), m == null || m(F, t);
      },
      [O, m, w, t]
    ), Le = q(
      () => me > 0 ? Array.from({ length: me }, (F, X) => X + 1) : [],
      [me]
    );
    D(() => {
      typeof IntersectionObserver < "u" || K(new Set(Le));
    }, [Le]);
    const ze = q(
      () => ct(v, k, t),
      [v, k, t]
    ), Be = q(() => {
      const F = /* @__PURE__ */ new Map();
      for (const X of p) {
        const te = ct(X, k, t);
        if (!te) continue;
        const ue = F.get(te.box.page) || [];
        ue.push(te), F.set(te.box.page, ue);
      }
      return F;
    }, [t, k, p]), Ke = q(() => {
      const F = /* @__PURE__ */ new Set();
      if (!S) return F;
      for (const [X, te] of Be)
        te.some((ue) => ue.itemId === S) && F.add(X);
      return F;
    }, [S, Be]), ye = q(() => {
      if (me === 0) return /* @__PURE__ */ new Set();
      if (!s) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Le);
      if (re.size === 0) {
        const ue = Math.min(me, Sr * 2 + 1);
        return new Set(Array.from({ length: ue }, (we, le) => le + 1));
      }
      const X = /* @__PURE__ */ new Set(), te = l === "off" ? Sr : Sr * 2;
      for (const ue of re)
        for (let we = -te; we <= te; we++) {
          const le = ue + we;
          le >= 1 && le <= me && X.add(le);
        }
      return X;
    }, [me, Le, i, s, re, l]), Ft = !n || !!$ || !!J, j = n && ($ || J) || a;
    return /* @__PURE__ */ C(
      "section",
      {
        ref: ge,
        className: `reader-panel ${tn}${s ? "" : " is-hidden"}`,
        [xe]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": s ? "true" : "false",
        "data-live-translation-status": (E == null ? void 0 : E.jobStatus) || void 0,
        "aria-hidden": s ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          L ? /* @__PURE__ */ g("div", { className: "reader-react-pdf-pane-action", children: L }) : null,
          M ? /* @__PURE__ */ C("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ g("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ g("span", { children: M })
          ] }) : null,
          Ft && !R ? /* @__PURE__ */ g("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: j }) : null,
          R ? /* @__PURE__ */ g("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          Q && !$ ? /* @__PURE__ */ g(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${V}px` },
              children: /* @__PURE__ */ g(
                Hl,
                {
                  file: Q,
                  loading: null,
                  error: null,
                  options: Z,
                  onLoadSuccess: Ge,
                  onLoadError: dt,
                  className: "reader-react-pdf-document",
                  children: Le.map((F) => {
                    if (ye.has(F))
                      return /* @__PURE__ */ g(
                        fp,
                        {
                          pane: t,
                          pageNumber: F,
                          width: V,
                          devicePixelRatio: Y,
                          active: se.has(F),
                          textLayer: !rt || Fe.has(F),
                          syncedMinHeight: (u == null ? void 0 : u.get(F)) || 0,
                          onMetrics: d,
                          cachedAspect: de.get(F),
                          onAspectChange: We,
                          sentinelRef: Ye(F),
                          regionHighlight: (ze == null ? void 0 : ze.box.page) === F ? ze : null,
                          regionTargets: Be.get(F),
                          hoveredRegionId: S && Ke.has(F) ? S : null,
                          onHoverRegion: P,
                          liveTranslationLayout: E == null ? void 0 : E.layoutByPage.get(F - 1),
                          liveTranslationPage: E == null ? void 0 : E.pagesByPage.get(F - 1),
                          showLiveTranslation: A,
                          liveTranslationMissing: oh(E, F - 1)
                        },
                        `${t}-${F}`
                      );
                    const te = de.get(F) ?? hc, ue = Math.max(120, Math.floor(V * te)), we = Math.max(ue, Math.ceil((u == null ? void 0 : u.get(F)) || 0));
                    return /* @__PURE__ */ g(
                      "div",
                      {
                        ref: Ye(F),
                        [Me]: F,
                        [xe]: t,
                        [ir]: ue,
                        className: `${Ao} is-placeholder`,
                        style: {
                          width: V,
                          height: we,
                          minHeight: we
                        },
                        children: /* @__PURE__ */ g(
                          "div",
                          {
                            className: er,
                            style: { width: V, height: ue },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${F}`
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
), Vs = Zt(wp), vp = 2e3, kp = 6, Sp = 500, Xs = "reader-react-resizing";
function Tp(e, t) {
  const n = I(null), r = I(null);
  _e(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const s = r.current;
    s == null || s.stop();
    let a = s ? { pane: s.pane, progress: s.progress, started: s.started } : null;
    if (!a) {
      const k = Ep(e), S = Kt(e, k);
      if (!S) return;
      a = { pane: k, progress: S, started: performance.now() };
    }
    const { pane: i, progress: c, started: l } = a;
    let u = 0, d = null, f = e.scrollHeight, h = f, b = 0, y = l;
    const m = /* @__PURE__ */ new WeakMap(), w = typeof ResizeObserver > "u" ? null : new ResizeObserver((k) => {
      let S = !1;
      for (const P of k) {
        const E = Math.round(P.contentRect.height);
        m.has(P.target) && m.get(P.target) !== E && (S = !0), m.set(P.target, E);
      }
      S && At(e, c, "auto", i);
    }), v = () => {
      var k;
      d && clearTimeout(d), cancelAnimationFrame(u), w == null || w.disconnect(), e.classList.remove(Xs);
      for (const S of Js) e.removeEventListener(S, v);
      ((k = r.current) == null ? void 0 : k.stop) === v && (r.current = null);
    }, p = () => {
      At(e, c, "auto", i);
      const k = e.scrollHeight;
      b = k === h ? b + 1 : 0, h = k;
      const S = performance.now() - y;
      b >= kp && (k !== f || S > Sp) || S > vp ? v() : u = requestAnimationFrame(p);
    };
    for (const k of Js) e.addEventListener(k, v, { passive: !0 });
    for (const k of Array.from(e.children)) w == null || w.observe(k);
    e.classList.add(Xs), r.current = { ...a, stop: v }, d = setTimeout(() => {
      d = null, y = performance.now(), f = e.scrollHeight, h = f, b = 0, u = requestAnimationFrame(p);
    }, zi);
  }, [e, t]), D(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function Ep(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Me}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(xe) || null;
  }
  return null;
}
const Js = ["wheel", "touchstart", "keydown", "pointerdown"], xp = 3;
function mc(e, t) {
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
      if (Math.hypot(l, u) < xp) return;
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
function Pp(e) {
  D(() => {
    if (e)
      return mc(e, (t) => {
        var s;
        const n = ((s = t.closest) == null ? void 0 : s.call(t, `.${tn}`)) ?? null, r = { top: e.scrollTop, left: (n == null ? void 0 : n.scrollLeft) ?? 0 }, o = t.closest("[data-ink-active]");
        return {
          cursor: o ? getComputedStyle(o).cursor : "grabbing",
          move: (a, i) => {
            e.scrollTop = r.top - i, n && (n.scrollLeft = r.left - a);
          }
        };
      });
  }, [e]);
}
function Mp(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function Rp(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(tn)) && ((n = e.hasAttribute) != null && n.call(e, xe)));
}
function Ip(e, t) {
  D(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const s = o.target;
      if (!Rp(s) || s.classList.contains("is-hidden")) return;
      if (n.has(s)) {
        n.delete(s);
        return;
      }
      const a = Array.from(e.querySelectorAll(`.${tn}[${xe}]`));
      for (const i of a) {
        if (i === s || i.classList.contains("is-hidden")) continue;
        const c = Mp(s, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function Ap(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: s } = e, a = o - r;
  if (!(t > 0) || !(r > 0) || a <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, s / a));
  return { size: i, offset: c * l };
}
function Np(e, t, n, r) {
  const o = t - n, s = e.scrollWidth - e.width;
  return o <= 0 || s <= 0 ? 0 : r * s / o;
}
const Ys = 12;
function Fo(e) {
  return Array.from(e.querySelectorAll(`.${tn}[${xe}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function _p(e) {
  const t = e.getBoundingClientRect();
  return Fo(e).map((n) => {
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
function Lp(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function Cp(e, t) {
  return e ? Fo(e).find((n) => n.getAttribute(xe) === t) ?? null : null;
}
function $p({ shellEl: e }) {
  const [t, n] = N([]), r = I(0), o = _(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const a = _p(e);
      n((i) => Lp(i, a) ? i : a);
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
        for (const d of Fo(e))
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
  return s.length ? /* @__PURE__ */ g("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: s.map((a) => /* @__PURE__ */ g(Dp, { metrics: a, shellEl: e }, a.pane)) }) : null;
}
function Dp({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - Ys * 2), r = Ap(e, n), o = I(null);
  if (!r) return null;
  const s = (f) => {
    const h = Cp(t, e.pane);
    h && (h.scrollLeft = f);
  }, a = (f) => {
    var h, b;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (b = (h = f.currentTarget).setPointerCapture) == null || b.call(h, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const h = o.current;
    !h || h.pointerId !== f.pointerId || s(h.startScroll + Np(e, n, r.size, f.clientX - h.startX));
  }, c = (f) => {
    var h, b, y;
    ((h = o.current) == null ? void 0 : h.pointerId) === f.pointerId && (o.current = null, (y = (b = f.currentTarget).releasePointerCapture) == null || y.call(b, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const h = f.currentTarget.getBoundingClientRect(), b = f.clientX - h.left, y = e.width * 0.8;
    s(e.scrollLeft + (b < r.offset ? -y : y));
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
      style: { left: e.left + Ys, width: n },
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
function pc(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Op(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function Fp({ compare: e, onDone: t }) {
  return /* @__PURE__ */ C("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ g("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ g("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var a;
      const r = n.versionId === e.readingVersionId, o = ((a = e.compared) == null ? void 0 : a.versionId) === n.versionId, s = e.loading === n.versionId;
      return /* @__PURE__ */ g("li", { children: /* @__PURE__ */ C(
        ne,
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
            /* @__PURE__ */ g("span", { className: "reader-version-compare-time", children: pc(n.createdAt) }),
            r ? /* @__PURE__ */ g("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ g(bo, { size: 14, "aria-hidden": !0 }) : null,
            s ? /* @__PURE__ */ g(su, { size: 14, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ g("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ C("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ C(
        ne,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ g(ui, { size: 13, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ C(
        ne,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ g(au, { size: 13, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function Gs({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = Op(t), s = [e === "compare" ? "对比" : "正在读", r, pc(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ C("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ g("em", { children: "RetainPDF" }),
    /* @__PURE__ */ g("strong", { children: o }),
    /* @__PURE__ */ g("span", { children: s })
  ] });
}
function zp({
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
  }, [e]), /* @__PURE__ */ C("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ g("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ g(Gs, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ g("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ g(Gs, { role: "reading", ...n }) }) : null
  ] });
}
const Bp = () => () => {
}, Zs = () => null;
function Hp({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: s = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function Up(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function jp(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function Wp(e) {
  const t = ut(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: s,
    paneComposition: a
  } = e, i = (a == null ? void 0 : a.visibleMode) ?? e.mode ?? "compare", c = (a == null ? void 0 : a.compareMode) ?? e.compareMode ?? i === "compare", l = (a == null ? void 0 : a.showSource) ?? e.showSource ?? !0, u = (a == null ? void 0 : a.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (a == null ? void 0 : a.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), h = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, b = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Nn, y = c ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", m = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, w = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), v = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, p = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, k = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, S = (t == null ? void 0 : t.compareVersion) ?? null, P = (S == null ? void 0 : S.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", E = (t == null ? void 0 : t.translatedLayout) ?? null, A = E ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", M = S ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, L = E ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, x = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), T = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), R = t == null ? void 0 : t.onPdfOutline, $ = t == null ? void 0 : t.onPdfDocument, O = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), W = e.regions ?? (t == null ? void 0 : t.regions) ?? [], ae = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), U = (t == null ? void 0 : t.regionHover) ?? null, [Q, pe] = N(null), me = $t(
    U ? U.subscribe : Bp,
    U ? () => U.get().itemId : Zs,
    U ? () => U.get().itemId : Zs
  ), H = U ? me : Q, B = _((z) => {
    U ? U.set(z, "pdf") : pe(z);
  }, [U]), J = Hp({
    mode: i,
    compareMode: c,
    showSource: l,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), ee = Number.isFinite(m) && m > 0 ? Up(
    m,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !J.compareMode && y === "off",
    typeof document > "u" ? m * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  Tp(h, ee), Ip(h, J.compareMode), Pp(h);
  const [ge, ce] = N({}), ie = _((z, Y) => {
    ce((Z) => ({ ...Z, [z]: Y }));
  }, []), oe = [J.showSource && ge.source, J.showTranslated && ge.translated].filter((z) => !!z);
  return /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ C(
      "div",
      {
        ref: f,
        className: Li,
        "data-reader-region-count": W.length,
        "data-reader-structured-region-count": W.filter(li).length,
        "data-reader-metadata-ready": ae ? "true" : "false",
        children: [
          /* @__PURE__ */ C(
            "main",
            {
              className: `${_i} reader-mode-${J.mode}`,
              "data-reader-mode": J.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                v ? /* @__PURE__ */ g(
                  Vs,
                  {
                    pane: "source",
                    url: P,
                    preloadedFile: M,
                    userZoom: b,
                    visible: J.showSource,
                    scrollRoot: h,
                    pageWidthOverride: ee,
                    spread: y,
                    rowHeights: J.compareMode ? w : void 0,
                    onMetrics: x,
                    emptyLabel: k ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: T,
                    onOutline: S ? void 0 : R,
                    onDocument: S ? void 0 : $,
                    onMissingPart: ie,
                    activeRegion: O,
                    regions: (S == null ? void 0 : S.regions) ?? W,
                    readerMetadata: ae,
                    hoveredRegionId: H,
                    onHoverRegion: B,
                    liveTranslation: d ? s : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? jp(s) : "",
                    paneAction: d && J.showTranslated ? /* @__PURE__ */ C(Ee, { children: [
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
                p ? /* @__PURE__ */ g(
                  Vs,
                  {
                    pane: "translated",
                    url: A,
                    preloadedFile: L,
                    userZoom: b,
                    visible: J.showTranslated,
                    scrollRoot: h,
                    pageWidthOverride: ee,
                    spread: y,
                    rowHeights: J.compareMode ? w : void 0,
                    onMetrics: x,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: T,
                    onOutline: E ? void 0 : R,
                    onDocument: E ? void 0 : $,
                    onMissingPart: ie,
                    activeRegion: O,
                    regions: W,
                    readerMetadata: ae,
                    hoveredRegionId: H,
                    onHoverRegion: B,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  E ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ g($p, { shellEl: h }),
          S ? /* @__PURE__ */ g(zp, { shellEl: h, left: S.left, right: S.right }) : null
        ]
      }
    ),
    oe.length ? /* @__PURE__ */ C("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ g("span", { children: oe.every((z) => z.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ g(ne, { variant: "ghost", size: "sm", onClick: () => oe.forEach((z) => z.retry()), children: "重试" })
    ] }) : null
  ] });
}
const Kp = 72, On = 1500, qp = 2e3, Vp = 1200;
function Xp(e, t) {
  return e - t < Kp;
}
function Jp(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Yp(e, t) {
  const [n, r] = N(!0), o = I(null), s = I(!1), a = I(!1), i = _(() => {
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
    }, h = (S) => {
      S.pointerType !== "touch" && (Xp(S.clientY, d) ? s.current || (s.current = !0, i(), r(!0)) : s.current && (s.current = !1, c(On)));
    }, b = () => {
      s.current && (s.current = !1, c(On));
    }, y = (S) => {
      a.current = S.target instanceof Element && Jp(S.target), a.current && (i(), r(!0));
    }, m = (S) => {
      var A;
      const P = S.relatedTarget;
      if (P instanceof Node && ((A = e.current) != null && A.contains(P))) return;
      const E = a.current;
      a.current = !1, E && !s.current && c(On);
    }, w = () => {
      s.current || (r(!0), c(On));
    }, v = () => {
      a.current = !1;
    }, p = e.current;
    return c(qp), p == null || p.addEventListener("focusin", y), p == null || p.addEventListener("focusout", m), p == null || p.addEventListener("pointerdown", v), u.addEventListener("scroll", w, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", h, { passive: !0 }), u.addEventListener("pointerleave", b), window.addEventListener("resize", f), () => {
      i(), p == null || p.removeEventListener("focusin", y), p == null || p.removeEventListener("focusout", m), p == null || p.removeEventListener("pointerdown", v), u.removeEventListener("scroll", w, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", h), u.removeEventListener("pointerleave", b), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = I(t);
  return D(() => {
    l.current !== t && (l.current = t, !s.current && (r(!0), c(Vp)));
  }, [t, c]), n;
}
const Gp = [
  { id: "source", label: "原文", Icon: di },
  { id: "compare", label: "对照", Icon: vo },
  { id: "translated", label: "译文", Icon: fi }
];
function Zp(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function Qp(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function eg(e) {
  const t = ut(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: s = null,
    completion: a = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, c = s ? Zp(s.state) : "", l = I(null), u = Yp(l, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ C("header", { className: "reader-workspace-bar", ref: l, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ g("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ g("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ g("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ C("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ g("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Gp.map(({ id: d, label: f, Icon: h }) => {
          const b = n === d, y = Qp({
            id: d,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!s
          });
          return /* @__PURE__ */ C(sr, { children: [
            /* @__PURE__ */ g(
              "button",
              {
                type: "button",
                className: `reader-workspace-tab${b ? " is-active" : ""}`,
                role: "tab",
                "aria-selected": b,
                "aria-label": f,
                title: y ? `${f} 需要文档任务` : f,
                disabled: y,
                onClick: () => o(d),
                children: /* @__PURE__ */ g(h, { ...Pe, "aria-hidden": !0 })
              }
            ),
            d === "compare" ? e.compareExtra : null
          ] }, d);
        }) }),
        s ? /* @__PURE__ */ C("div", { className: "reader-live-strip", children: [
          /* @__PURE__ */ C(
            "button",
            {
              type: "button",
              className: `reader-live-translation-toggle is-${s.state.connection}${s.visible ? " is-active" : ""}`,
              "aria-pressed": s.visible,
              "aria-label": s.visible ? "隐藏实时译文" : "显示实时译文",
              title: s.state.error || `${c}，${s.visible ? "点一下看原文" : "点一下叠上译文"}`,
              onClick: s.onToggle,
              children: [
                /* @__PURE__ */ g(iu, { ...Pe, "aria-hidden": !0 }),
                /* @__PURE__ */ g("span", { className: "reader-live-translation-toggle-label", children: c })
              ]
            }
          ),
          s.latestPage && s.onJumpToLatest && s.latestPage !== s.currentPage ? /* @__PURE__ */ C(
            ne,
            {
              className: "reader-live-translation-toggle reader-live-jump",
              "aria-label": `跳到最新译好的第 ${s.latestPage} 页`,
              title: `跳到最新译好的第 ${s.latestPage} 页`,
              onClick: s.onJumpToLatest,
              children: [
                /* @__PURE__ */ g(cu, { ...Pe, "aria-hidden": !0 }),
                /* @__PURE__ */ g("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
              ]
            }
          ) : null
        ] }) : a ? /* @__PURE__ */ g("div", { className: "reader-live-strip", children: /* @__PURE__ */ C(
          ne,
          {
            className: "reader-live-translation-toggle is-done",
            title: "翻译完成，左右对照看最终译文",
            onClick: a.onOpenCompare,
            children: [
              /* @__PURE__ */ g(lu, { ...Pe, "aria-hidden": !0 }),
              /* @__PURE__ */ g("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ g("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const gc = [];
function tg() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = gc;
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
function Qs(e, t) {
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
function ng(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function rg(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function og(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function sg(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (s) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, s), [];
    }
  }) : null;
}
function ag(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function ig(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function cg(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const ur = Qt(null), yc = Qt(null);
function lg({ api: e, store: t, children: n }) {
  const r = q(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ g(ur.Provider, { value: r, children: n });
}
function tt() {
  const e = xt(ur);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const ug = () => () => {
}, ea = () => gc;
function dg(e) {
  return $t(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function zo() {
  var t;
  const e = (t = xt(ur)) == null ? void 0 : t.store;
  return $t((e == null ? void 0 : e.subscribe) ?? ug, (e == null ? void 0 : e.getSnapshot) ?? ea, (e == null ? void 0 : e.getSnapshot) ?? ea);
}
function Mt(e) {
  var s;
  const t = (s = xt(ur)) == null ? void 0 : s.store, n = xt(yc);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  D(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), D(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class fg extends zl {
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
const hg = Zt(function({ extensions: t }) {
  return /* @__PURE__ */ g(Ee, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ g(fg, { id: n, children: /* @__PURE__ */ g(mg, { id: n, title: r, children: /* @__PURE__ */ g(o, {}) }) }, n)) });
});
function mg({ id: e, title: t, children: n }) {
  const r = q(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ g(yc.Provider, { value: r, children: n });
}
function pg({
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
      ne,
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
const qt = "draft";
function Fn(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function Vr(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function gg({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = N([]), [s, a] = N(null), [i, c] = N(null), [l, u] = N(""), [d, f] = N({ status: "loading", message: "" }), [h, b] = N(0), y = _(() => b((L) => L + 1), []), m = I(t);
  m.current = t;
  const w = I(r);
  w.current = r, D(() => {
    if (o([]), a(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let L = !0;
    return e.list(t).then(
      (x) => {
        L && (o(Fn(x)), f({ status: "ready", message: "" }));
      },
      (x) => {
        if (!L) return;
        const T = x instanceof Error ? x.message : String(x);
        u(T), f({ status: "failed", message: T });
      }
    ), () => {
      L = !1;
    };
  }, [e, t, n, h]);
  const v = (L) => {
    throw u(L instanceof Error ? L.message : String(L)), L;
  }, p = _(async (L, x, T) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const R = await e.create({ documentId: t, anchor: L, body: x, ...T ? { source: T } : {} }).catch(v);
    return m.current === t && o(($) => Fn([...$.filter((O) => O.id !== R.id), R])), R;
  }, [e, t]), k = _(async (L, x) => {
    if (!e) return null;
    u("");
    const T = await e.update(t, L, { body: x }).catch(v);
    return m.current === t && o((R) => Fn(R.map(($) => $.id === T.id ? T : $))), T;
  }, [e, t]), S = _(async (L, x) => {
    if (e) {
      if (L === qt) {
        if (!i) return;
        const T = await p(i, x);
        c(null), a({ id: T.id, editing: !1 });
        return;
      }
      await k(L, x), a({ id: L, editing: !1 });
    }
  }, [e, i, p, k]), P = _(async (L) => {
    if (L === qt) {
      c(null), a(null);
      return;
    }
    e && (u(""), await e.remove(t, L).catch(v), o((x) => x.filter((T) => T.id !== L)), a((x) => (x == null ? void 0 : x.id) === L ? null : x));
  }, [e, t]), E = _(async (L, x) => {
    const T = w.current.find(($) => $.id === L);
    if (!e || !T) return;
    const R = ($) => o((O) => Fn(O.map((W) => W.id === L ? { ...W, anchor: $ } : W)));
    u(""), R(x);
    try {
      await e.update(t, L, { anchor: x });
    } catch ($) {
      if (m.current !== t) return;
      R(T.anchor), u(`便签没挪成：${$ instanceof Error ? $.message : String($)}`);
    }
  }, [e, t]), A = _((L) => {
    c(L), a({ id: qt, editing: !0 });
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
      create: p,
      save: S,
      updateBody: k,
      move: E,
      remove: P,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: P,
      startDraft: A,
      close: M
    }),
    [e, r, s, i, l, d, y, p, S, k, E, P, A, M]
  );
}
const yg = "retainpdf:reader:favorites:v1:", bg = 500, Bo = 2e3;
function Ho() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function bc(e) {
  const t = `${e || ""}`.trim();
  return t ? `${yg}${t}` : "";
}
function wg(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, Bo), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function bn(e, t = Ho()) {
  const n = bc(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), s = [];
    for (const a of Array.isArray(r) ? r : []) {
      const i = wg(a);
      i && !o.has(i.id) && (o.add(i.id), s.push(i));
    }
    return s;
  } catch {
    return [];
  }
}
const Xr = /* @__PURE__ */ new Set();
function vg(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Xr.add(n), () => {
    Xr.delete(n);
  };
}
function wc(e, t, n) {
  const r = bc(e), o = t.slice(0, bg);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...Xr]) s(e);
  return o;
}
function kg(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, Bo);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function Sg(e, t, { storage: n = Ho(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Eg } = {}) {
  const s = bn(e, n), a = `${t.text || ""}`.trim().slice(0, Bo), i = Math.floor(Number(t.page));
  return !a || !Number.isFinite(i) || i < 1 || kg(s, a, i) ? s : wc(e, [{ id: o(), text: a, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...s], n);
}
function Tg(e, t, n = Ho()) {
  return wc(e, bn(e, n).filter((r) => r.id !== t), n);
}
function Eg() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function xg(e) {
  const [t, n] = N(() => bn(e));
  D(() => (n(bn(e)), vg(e, () => n(bn(e)))), [e]);
  const r = _(
    (s) => n(Sg(e, s)),
    [e]
  ), o = _((s) => n(Tg(e, s)), [e]);
  return { favorites: t, add: r, remove: o };
}
const zn = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function Pg(e, t) {
  const [n, r] = N([]), [o, s] = N(""), [a, i] = N({ status: "loading", message: "" }), [c, l] = N(0), u = _(() => l((b) => b + 1), []), d = I(0);
  D(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let b = !1;
    return e.list(t).then(
      (y) => {
        b || (r(y), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (y) => {
        if (b) return;
        const m = (y == null ? void 0 : y.status) === 404;
        i(m ? { status: "ready", message: "" } : { status: "failed", message: zn(y) }), m || s(`高亮没读出来：${zn(y)}`);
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
    const y = { ...b, id: `pending-${d.current}`, createdAt: "" };
    r((m) => [...m, y]);
    try {
      const m = await e.create(t, b);
      return r((w) => w.map((v) => v.id === y.id ? m : v)), m;
    } catch (m) {
      return r((w) => w.filter((v) => v.id !== y.id)), s(zn(m)), null;
    }
  }, [e, t]), h = _(async (b) => {
    if (!e || !t || b.startsWith("pending-")) return !1;
    let y;
    r((m) => (y = m.find((w) => w.id === b), m.filter((w) => w.id !== b)));
    try {
      return await e.remove(t, b), !0;
    } catch (m) {
      return (m == null ? void 0 : m.missing) === "highlight" ? !0 : (y && r((w) => [...w, y]), s(zn(m)), !1);
    }
  }, [e, t]);
  return q(() => ({ highlights: n, add: f, remove: h, error: o, load: a, reload: u }), [n, f, h, o, a, u]);
}
const wn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function vc(e, t) {
  const n = wn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === wn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function kc(e) {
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
function Mg({ highlights: e, notes: t, favorites: n = [] }) {
  var a;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && vc(u, i)) ?? null;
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
function US(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const s = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((a) => s.includes(a));
  });
}
function Rg(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function Ig(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function jS(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of Rg(e)) {
    n.push(`## 第 ${r} 页`);
    for (const s of o) n.push(Ig(s));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const WS = "page", Ag = "retainpdf:reader:annotation-draft:v1:", ta = /* @__PURE__ */ new Map();
function Ng(e) {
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
function _g(e) {
  const t = ta.get(e);
  if (t) return t;
  const n = `${Ag}${e}:`, r = e ? Ng(n) : /* @__PURE__ */ new Map(), o = {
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
  return ta.set(e, o), o;
}
const Tr = (e, t) => e.trim() === t.trim();
function Lg({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: s, updateBody: a, removeNote: i }) {
  const [c, l] = N({}), [u, d] = N({}), f = _g(e), h = I({ documentId: e, annotations: n, notesLoad: r });
  h.current = { documentId: e, annotations: n, notesLoad: r };
  const b = I(/* @__PURE__ */ new Map()), y = I(/* @__PURE__ */ new Map()), m = I(/* @__PURE__ */ new Map()), w = I(/* @__PURE__ */ new Set()), v = _((P) => {
    const { key: E } = P, A = () => y.current.has(E) ? y.current.get(E) : (h.current.annotations.find((T) => T.key === E) ?? P).note, M = async () => {
      const T = f.get(E);
      if (!T || w.current.has(E)) return;
      const R = A(), $ = (R == null ? void 0 : R.body) ?? "";
      let O = T.text.trim(), W = !1;
      if (!(Tr(O, T.base) && !m.current.has(E)) && !Tr(O, $)) {
        if ($.trim() && !Tr($, T.base) && $.trim() !== m.current.get(E) && (O = O ? `${$.trim()}

${O}` : $.trim(), W = !0), R)
          O ? y.current.set(E, await a(R.id, O)) : P.highlight && (await i(R), y.current.set(E, null));
        else if (O && P.highlight) {
          const { status: Q } = h.current.notesLoad;
          if (h.current.documentId === e && Q !== "ready") throw new Error(Q === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          y.current.set(E, await s(kc(P.highlight), O));
        }
        m.current.set(E, O);
      }
      const U = f.get(E);
      U && U.text !== T.text ? f.set(E, { text: W ? `${O}

${U.text}` : U.text, base: O }) : f.set(E, null), W && d((Q) => ({ ...Q, [E]: (Q[E] ?? 0) + 1 }));
    }, L = (b.current.get(E) ?? Promise.resolve()).catch(() => {
    }).then(M).then(
      () => l((T) => {
        if (!(E in T)) return T;
        const { [E]: R, ...$ } = T;
        return $;
      }),
      (T) => {
        throw l((R) => ({ ...R, [E]: T instanceof Error ? T.message : String(T) })), T;
      }
    );
    b.current.set(E, L);
    const x = () => {
      b.current.get(E) === L && (b.current.delete(E), y.current.delete(E));
    };
    return L.then(x, x), L;
  }, [e, f, s, a, i]), p = _(async (P) => {
    w.current.add(P.key);
    const E = b.current.get(P.key);
    if (!E) return P.note;
    let A = P.note;
    return await E.catch(() => {
    }).then(() => {
      y.current.has(P.key) && (A = y.current.get(P.key));
    }), A;
  }, []), k = _((P, E) => {
    if (!E) {
      w.current.delete(P);
      return;
    }
    f.set(P, null), l(({ [P]: A, ...M }) => M);
  }, [f]), S = t && o && r.status === "ready";
  return D(() => {
    if (S)
      for (const P of f.keys()) {
        const E = h.current.annotations.find((A) => A.key === P);
        E && v(E).catch(() => {
        });
      }
  }, [S, f]), q(() => ({ drafts: f, failures: c, merges: u, flush: v, close: p, closed: k }), [f, c, u, v, p, k]);
}
const Cg = 6e3;
function $g(e) {
  const [t, n] = N(null), r = I(0), o = I(e);
  o.current = e, D(() => n(null), [e]), D(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), Cg);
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
const Uo = "annotations", Sc = Qt(null);
function jo() {
  const e = xt(Sc);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function Dg() {
  var e;
  try {
    const t = et();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function Og({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r } = tt(), o = q(Dg, []), s = Pg(o.highlights, t), a = gg({ port: o.notes, documentId: t, resetKey: n }), { favorites: i, add: c, remove: l } = xg(n), u = q(
    () => Mg({ highlights: s.highlights, notes: a.notes, favorites: i }),
    [s.highlights, a.notes, i]
  ), d = I(0), f = I({}), [h, b] = N(null), [y, m] = N(null), { removed: w, offerUndo: v, undo: p } = $g(n), [k, S] = N("");
  D(() => {
    b(null), m(null), S("");
  }, [n]), D(() => {
    if (!k) return;
    const J = setTimeout(() => S(""), 4e3);
    return () => clearTimeout(J);
  }, [k]);
  const P = _((J, G) => {
    d.current += 1, b({ key: J, from: G, serial: d.current });
  }, []), E = _((J) => {
    const G = `highlight:${J.id}`;
    m(G), P(G, "page"), r(Uo);
  }, [r, P]), A = !!(o.notes && t), { create: M, updateBody: L, remove: x } = a, T = _(async (J) => {
    await x(J.id);
    const G = s.highlights.some((ee) => vc(J, ee)) ? "批注" : "笔记";
    v(G, async () => {
      await M(J.anchor, J.body, J.source);
    });
  }, [s.highlights, x, M, v]), R = Lg({
    documentId: t,
    canWrite: A,
    annotations: u,
    notesLoad: a.load,
    highlightsReady: s.load.status === "ready",
    create: M,
    updateBody: L,
    removeNote: T
  }), { add: $, remove: O } = s, { drafts: W, close: ae, closed: U } = R, Q = _(async (J) => {
    var ie;
    const { key: G, highlight: ee, favorite: ge } = J;
    if (ge) {
      l(ge.id), v("收藏", async () => c(ge));
      return;
    }
    let ce = !1;
    try {
      const oe = await ae(J);
      if (!ee) {
        oe && await T(oe), ce = !0;
        return;
      }
      const z = ((ie = W.get(G)) == null ? void 0 : ie.text.trim()) || (oe == null ? void 0 : oe.body) || "";
      oe && await x(oe.id);
      const Y = (oe == null ? void 0 : oe.anchor) ?? kc(ee);
      ce = await O(ee.id);
      let Z = !ce;
      if (!ce && !oe) return;
      v(ce ? "高亮" : "批注", async () => {
        const { id: V, createdAt: de, ...fe } = ee;
        if (!Z && !await $(fe)) throw new Error("高亮没存成");
        Z = !0, z && await M(Y, z, oe == null ? void 0 : oe.source);
      });
    } catch (oe) {
      throw S(`没删成：${oe instanceof Error ? oe.message : String(oe)}`), oe;
    } finally {
      U(G, ce);
    }
  }, [l, c, T, O, x, $, M, v, W, ae, U]), pe = _(async (J) => {
    const G = u.find(({ note: ee }) => (ee == null ? void 0 : ee.id) === J);
    G != null && G.note ? G.highlight ? await T(G.note) : await Q(G) : await x(J);
  }, [u, x, T, Q]), me = q(() => ({ ...a, remove: pe }), [a, pe]), H = !!(o.highlights && t), B = q(
    () => ({ canHighlight: H, canWrite: A, highlights: s, notes: me, annotations: u, focus: h, point: P, editing: y, setEditing: m, annotate: E, saver: R, remove: Q, removed: w, undo: p, problem: k, bridge: f }),
    [H, A, s, me, u, h, P, y, E, R, Q, w, p, k]
  );
  return /* @__PURE__ */ g(Sc.Provider, { value: B, children: e });
}
const Fg = Zt(function({ extensions: t }) {
  return /* @__PURE__ */ g(Og, { children: /* @__PURE__ */ g(hg, { extensions: t }) });
});
let Bn = null;
function zg() {
  return Bn || (Bn = import("marked").catch((e) => {
    throw Bn = null, e;
  })), Bn;
}
function Bg(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function Hg(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, Bg(o.content), o.content.querySelectorAll("img[src]").forEach((s) => {
    var c;
    const a = s.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, a)) || a;
    s.setAttribute("data-reader-md-src", i), s.setAttribute("loading", "lazy"), s.setAttribute("decoding", "async"), s.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
const Ug = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function jg(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(Ug, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function Wg({ body: e, onCite: t }) {
  const n = I(null);
  return D(() => {
    const r = n.current;
    if (!r) return;
    let o = !0;
    return r.textContent = e, (async () => {
      try {
        const { marked: s } = await zg(), { text: a, slots: i } = wi(jg(e), { bareLatex: !0 }), c = String(s.parse(a, { async: !1 })), l = i.length ? await vi(c, i) : c;
        o && Hg(r, l, "");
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
function Tc({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: s }) {
  const a = (e == null ? void 0 : e.id) ?? qt, [i, c] = N((e == null ? void 0 : e.body) ?? ""), [l, u] = N(!1);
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
  return /* @__PURE__ */ C(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${Vr(e.body)}` : "记一笔",
      onPointerDown: (f) => f.stopPropagation(),
      onKeyDown: (f) => {
        f.key === "Escape" && (f.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ C("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ g(ko, { size: 13, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ g(ne, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ g(bt, { size: 13, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ C("form", { className: "reader-note-edit", onSubmit: (f) => {
          f.preventDefault(), i.trim() && d(() => r.save(a, i.trim()));
        }, children: [
          /* @__PURE__ */ g(
            Eo,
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
          /* @__PURE__ */ C("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ g(ne, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: a, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ g(ne, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ C(Ee, { children: [
          /* @__PURE__ */ g(Wg, { body: e.body, onCite: s }),
          /* @__PURE__ */ C("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ C(ne, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ g(uu, { size: 13, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ g("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ g(ne, { className: "reader-note-icon", disabled: l, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ g(ar, { size: 13, "aria-hidden": !0 }) }),
            /* @__PURE__ */ g(ne, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ g(du, { size: 13, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ g("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function Kg({ notes: e, page: t, height: n, onBack: r, onCite: o, pane: s, single: a = !0 }) {
  const i = (f) => f.page === t && (a || !s || s === f.pane), c = e.notes.filter((f) => i(f.anchor)), l = e.draft && i(e.draft) ? e.draft : null;
  if (!c.length && !l) return null;
  const u = (f) => {
    var h;
    return Math.round((((h = f.point) == null ? void 0 : h.y) ?? 0.04) * n);
  }, d = [
    ...c.map((f) => ({ note: f, anchor: f.anchor, id: f.id })),
    ...l ? [{ note: null, anchor: l, id: qt }] : []
  ];
  return /* @__PURE__ */ g("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: d.map(({ note: f, anchor: h, id: b }) => {
    var m, w;
    const y = ((m = e.open) == null ? void 0 : m.id) === b;
    return /* @__PURE__ */ C("div", { className: "reader-note-pin-slot", style: { top: u(h) }, "data-open": y ? "true" : void 0, children: [
      /* @__PURE__ */ g(
        ne,
        {
          className: "reader-note-pin",
          "data-draft": f ? void 0 : "true",
          "aria-expanded": y,
          "aria-label": f ? `笔记：${Vr(f.body)}` : "正在记的这一笔",
          title: f ? Vr(f.body, 80) : "正在记的这一笔",
          onPointerDown: (v) => v.stopPropagation(),
          onClick: () => y ? e.close() : e.setOpen({ id: b, editing: !f }),
          children: /* @__PURE__ */ g(ko, { size: 12, "aria-hidden": !0 })
        }
      ),
      y ? /* @__PURE__ */ g(Tc, { note: f, anchor: h, editing: ((w = e.open) == null ? void 0 : w.editing) ?? !1, notes: e, onBack: r, onCite: o ?? void 0 }) : null
    ] }, b);
  }) });
}
function Ec([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function qg(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function xc(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => Ec(o, t));
}
function Vg(e, t, n = 0.06) {
  var b, y;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (b = e.sentenceBoxes) != null && b.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, s = r.map((m) => m[3] - m[1]).sort((m, w) => m - w), a = (y = e.sentenceBoxes) != null && y.length ? s[Math.floor(s.length / 2)] : 0;
  let i = Math.min(...r.map((m) => m[1])) - a * 2, c = Math.max(...r.map((m) => m[3])) + a * 2;
  o && (i = Math.max(i, o[1]), c = Math.min(c, o[3]));
  const l = Math.min(...r.map((m) => m[0]), (o == null ? void 0 : o[0]) ?? 1 / 0), u = Math.max(...r.map((m) => m[2]), (o == null ? void 0 : o[2]) ?? -1 / 0);
  if (i /= t.height, c /= t.height, c - i < n) {
    const m = (n - (c - i)) / 2;
    i = Math.max(0, i - m), c = Math.min(1, c + m);
  }
  const d = 0.015, f = Math.max(0, l / t.width - d), h = Math.max(0, i - d);
  return { left: f, top: h, width: Math.min(1, u / t.width + d) - f, height: Math.min(1, c + d) - h };
}
function Xg(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const Jg = 4200, Yg = 314, Gg = 1.1;
function Zg(e) {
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
function Qg({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = N(null);
  D(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const s = r ? Vg(t, r) : null;
  if (!t.page || !s || !r) return null;
  const a = Math.min(Yg, Math.round(s.width * r.width * Gg));
  return /* @__PURE__ */ C("div", { className: "reader-cite-preview", style: { width: a }, children: [
    /* @__PURE__ */ g(_n, { pdf: e, page: t.page, region: s, cssWidth: a, label: `第 ${t.page} 页上的出处` }),
    xc(t, r).map((i, c) => /* @__PURE__ */ g("span", { className: "reader-cite-preview-box", style: Xg(i, s) }, c))
  ] });
}
function ey({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const s = I(null), a = !!(e && e.page === t && (e.pane ?? "source") === n);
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
function ty({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: s, visibleMode: a = "source" }) {
  const i = I(/* @__PURE__ */ new Map()), [c, l] = N(null), u = (e == null ? void 0 : e.citations) ?? null, d = I(/* @__PURE__ */ new Map()), f = I(() => null);
  f.current = (v) => {
    var k, S;
    const p = v.itemId ? n.find((P) => P.itemId === v.itemId) : null;
    return ((k = ct(p, r, "source")) == null ? void 0 : k.pageSize) ?? ((S = r == null ? void 0 : r.source) == null ? void 0 : S.pages.find((P) => P.page === v.page)) ?? null;
  };
  const h = I(() => null);
  h.current = (v, p) => {
    const k = v.itemId ? n.find((E) => E.itemId === v.itemId) : null, S = ct(k, r, "translated"), P = S && S.box.page === p ? lt(S, 1, 1) : null;
    return P ? [P] : null;
  };
  const b = _(async (v) => {
    const p = f.current(v);
    if (p || !v.page || !s) return p;
    const k = v.page;
    return d.current.has(k) || d.current.set(k, s.getPage(k).then((S) => S.getViewport({ scale: 1 }), () => null)), d.current.get(k);
  }, [s]);
  D(() => {
    if (!c) return;
    const v = setTimeout(() => l(null), Jg);
    return () => clearTimeout(v);
  }, [c]), D(() => {
    i.current.clear(), d.current.clear();
  }, [t, s]);
  const y = _((v) => {
    const p = qg(v, a);
    if (!p) return;
    const { pane: k, page: S } = p;
    o(S, k, "出处");
    const P = Date.now();
    if (k === "translated") {
      const E = h.current(v, S);
      E ? l({ pane: k, page: S, boxes: E, serial: P }) : b(v).then((A) => l({ pane: k, page: S, boxes: A && v.blockBox ? [Ec(v.blockBox, A)] : [], serial: P }));
      return;
    }
    b(v).then((E) => l({ pane: k, page: S, boxes: xc(v, E), serial: P }));
  }, [o, b, a]), m = _(async (v) => {
    let p = i.current.get(v);
    !p && u && t && ([p] = await u(t, [v]).catch(() => []), p && i.current.set(v, p)), p && y(p);
  }, [u, t, y]);
  return { citations: q(() => u && t ? {
    resolve: async (v) => {
      const p = await u(t, v);
      for (const k of p) i.current.set(k.ref, k);
      return p.map(Zg);
    },
    open: (v) => {
      const p = i.current.get(v.ref);
      p && y(p);
    },
    preview: s ? (v) => {
      const p = i.current.get(v.ref);
      return p != null && p.page ? /* @__PURE__ */ g(Qg, { pdf: s, citation: p, sizeOf: b }) : null;
    } : void 0
  } : void 0, [u, t, y, s, b]), flash: c, openRef: u && t ? m : null };
}
const ny = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, na = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function ry(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(ny, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, s) => `${o ? `${o} ` : ""}${s}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => oy(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function oy(e) {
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
    t += na.test(o) || na.test(s) ? r : ` ${r}`;
  }
  return t;
}
const sy = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function ra(e) {
  return sy.test(e);
}
function ay(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function iy(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (ra(c.text) || ay(c.text));
  };
  if (!r(t)) return null;
  let o = t, s = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(s + 1); ) s += 1;
  let a = !1;
  for (let i = o; i <= s; i += 1) ra(e[i].text) && (a = !0);
  if (!a) return null;
  for (; o < s && !e[o].text.trim(); ) o += 1;
  for (; s > o && !e[s].text.trim(); ) s -= 1;
  return [o, s];
}
function cy(e) {
  const t = e.filter((s) => s.right - s.left > 0.5 && s.bottom - s.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((s, a) => (s.top + s.bottom) / 2 - (a.top + a.bottom) / 2), r = [];
  for (const s of n) {
    const a = r.at(-1), i = a ? oa(a) : null;
    i && ly(i, s) >= 0.5 * Math.min(i.bottom - i.top, s.bottom - s.top) ? a.push(s) : r.push([s]);
  }
  const o = [];
  for (const s of r) {
    const a = oa(s), i = a.bottom - a.top, c = [...s].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: a.top, right: u.right, bottom: a.bottom });
    l && o.push(l);
  }
  return o;
}
function oa(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function ly(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const Jr = ".textLayer, .reader-layout-page, .reader-html-page", Hn = ".reader-layout-page", sa = "svg.reader-layout-math";
function Yr(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function uy(e) {
  var t, n;
  return ((t = Yr(e.startContainer)) == null ? void 0 : t.closest(Jr)) ?? ((n = Yr(e.endContainer)) == null ? void 0 : n.closest(Jr)) ?? null;
}
const dy = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, fy = /^[\p{Script=Latin}\p{N}(\[$]/u;
function hy(e, t) {
  var a, i, c;
  let n = "", r = null, o = null, s = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${sa}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, h;
    if (l.matches(sa))
      u = `$${l.getAttribute("data-tex") || ""}$`, h = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const y = l.textContent || "", m = l.firstChild;
      let w = 0, v = y.length;
      m && m === e.startContainer && (w = e.startOffset), m && m === e.endContainer && (v = e.endOffset), u = y.slice(w, v), h = l.getAttribute("y");
      let p = 0;
      try {
        p = ((a = l.getComputedTextLength) == null ? void 0 : a.call(l)) || 0;
      } catch {
        p = 0;
      }
      f = d + p, w > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const b = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && b !== o) n += `

`;
    else if (r !== null && h !== r) n += `
`;
    else if (n && Number.isFinite(s) && Number.isFinite(d)) {
      const y = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - s > y * 0.2 && dy.test(n) && fy.test(u) && (n += " ");
    }
    n += u, r = h, o = b, s = f;
  }
  return n;
}
function my(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = Yr(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(Hn)) ?? (n != null && n.querySelector(Hn) ? n : null);
  if (r) {
    const o = r.matches(Hn) ? [r] : [...r.querySelectorAll(Hn)].filter((s) => t.intersectsNode(s));
    if (o.length) return o.map((s) => hy(t, s)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Pc(e) {
  return ry(my(e));
}
const py = 4e3;
function gy(e, t, n) {
  if (e.length) {
    const o = Ch(e, n), s = o ? Zi(e).find((a) => a.id === o) : null;
    if (s) return s.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function aa(e) {
  var s, a;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((a = (s = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : s.closest) == null ? void 0 : a.call(s, `[${Me}]`)) ?? null;
  return r ? { text: Pc(e).slice(0, py), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function Mc(e, t, n, r, o) {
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
function yy({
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
  const l = e.getAttribute(xe) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, h = (r ? s.find((b) => b.itemId === r) ?? null : null) ?? (d ? Mc(s, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (h == null ? void 0 : h.itemId) ?? null,
    selection: o,
    sourceText: `${(h == null ? void 0 : h.source.text) || (h == null ? void 0 : h.markdown) || ""}`.trim(),
    translatedText: `${(h == null ? void 0 : h.translatedBlockText) || (h == null ? void 0 : h.translated.text) || ""}`.trim(),
    section: gy(a, s, (h == null ? void 0 : h.source.page) ?? c),
    point: d
  };
}
const by = 50, Gr = 1, wy = 200;
function vy(e, t) {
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
function ia(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function ca(e, t, n) {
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
const ky = 8;
function la(e, t) {
  const n = ia(e), r = ia(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const s = ca(n.chars, r, !1), a = ca(n.chars, r, !0), i = Math.min(ky, r.length), c = s.length >= i, l = a.length >= i;
  return c && l && a.start >= s.start ? [n.at[s.start], n.at[a.end - 1] + 1] : c ? [n.at[s.start], e.length] : l ? [0, n.at[a.end - 1] + 1] : null;
}
function ua(e, t, n) {
  const r = e.filter((o) => {
    const s = o[n];
    return s && s[1] > t[0] && s[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function Sy(e, t, n, r, o, s = 0) {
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
      const y = i < f ? f - i : i > b ? i - b : 0, m = a < d ? d - a : a > h ? a - h : 0, w = y * 4 + m;
      (!c || w < c.distance) && (c = { index: u.index, distance: w });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function Ty(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - Gr), s = Math.min(r, n[1] + Gr);
  if (o <= 1 && s >= r) return e;
  const a = t[o - 1], i = t[s - 1], c = e.sourceText.slice(a.source[0], i.source[1]).trim(), l = a.translated && i.translated && e.translatedText ? e.translatedText.slice(a.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: s, count: r } };
}
function Ey(e, t, n) {
  if (e.selection) {
    const a = la(e.sourceText, e.selection);
    if (a) return ua(t, a, "source");
    const i = t.every((c) => c.translated) ? la(e.translatedText, e.selection) : null;
    return i ? ua(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), s = Sy(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return s ? [s, s] : null;
}
const xy = 1200;
function Py(e, t, n = xy) {
  return Promise.race([My(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function My(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < wy) return e;
  const s = r.find((a) => a.itemId === e.itemId);
  if (!s || li(s)) return e;
  try {
    const [a] = await t(n, [e.itemId]), i = a != null && a.found ? a.sentenceCount ?? 0 : 0;
    if (i < 2 + Gr || i > by || a.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (b, y) => `${e.itemId}#${y + 1}`), l = vy(await t(n, c), i);
    if (!l.length) return e;
    const u = a.translatedText === e.translatedText ? l : l.map((b) => ({ ...b, translated: null })), d = ct(s, o, e.pane), f = d ? lt(d, 1, 1) : null, h = Ey(e, u, { blockBox: a.blockBox ?? null, rect: f });
    return h ? Ty(e, u, h) : e;
  } catch {
    return e;
  }
}
function Ry(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Me}]`);
    if (!o) continue;
    const s = Number(o.getAttribute(Me)) || 0, i = (o.closest(`[${xe}]`) ?? o).getAttribute(xe) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (s && c) return { page: s, pane: i, canvas: c, slot: o };
  }
  return null;
}
function Iy({ onDone: e, onCancel: t }) {
  const [n, r] = N(null), o = I(null), s = I(null);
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
      return Ry(c, l);
    } finally {
      u && (u.style.pointerEvents = "");
    }
  }, i = n ? { left: Math.min(n.from.x, n.to.x), top: Math.min(n.from.y, n.to.y), width: Math.abs(n.to.x - n.from.x), height: Math.abs(n.to.y - n.from.y) } : null;
  return /* @__PURE__ */ C(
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
        const d = Jm(l.canvas.getBoundingClientRect(), u, { x: c.clientX, y: c.clientY });
        d && e({ page: l.page, pane: l.pane, region: d, canvas: l.canvas, point: { x: u.x, y: u.y, target: l.slot } });
      },
      children: [
        /* @__PURE__ */ g("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ g("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const da = 5e4, Ay = 2e4;
function Er(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function KS(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function Ny(e, t = null) {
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
function _y(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function Rc(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function qS(e, t) {
  var r;
  const n = Rc(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function VS(e) {
  var o, s;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((s = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : s.trim()) || null;
}
function Ly(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((s) => s.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Cy(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Cy(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function $y(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const s = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const a = Ly(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: _y(o.selection, n),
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
function Dy(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, s = (o == null ? void 0 : o.document_id) || t || null, a = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: s, session_id: a }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: Er(e.question.text, da), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: Er(e.answer.text, da),
      thought: e.answer.thought ? Er(e.answer.thought, Ay) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function Oy(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function Fy(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function zy(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function By(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const Hy = 50, Ic = 2, xr = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function Uy() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function fa(e) {
  var n, r, o, s;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((s = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : s.reason) || (e instanceof Error ? e.message : "")}`;
}
function jy({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [s, a] = N(!1), [i, c] = N(xr), [l, u] = N(!1), [d, f] = N(""), [h, b] = N("idle"), [y, m] = N(null), [w, v] = N(0), [p, k] = N([]), S = _((z) => {
    m(z), k([]);
  }, []), P = _((z) => k((Y) => [...Y, z].slice(-Ic)), []), [E, A] = N(() => /* @__PURE__ */ new Map()), M = I(/* @__PURE__ */ new Set()), L = I(/* @__PURE__ */ new Map()), x = (z) => {
    if (!z) return null;
    const Y = L.current.get(z);
    return Y || (T.current.records.some((Z) => Z.message_id === z) ? z : null);
  }, T = I(i);
  T.current = i;
  const R = I(t);
  R.current = t;
  const $ = I(0), O = _(async (z, Y, Z, V = []) => {
    if (!r) return;
    const de = await r.messages(z.conversation_id, { limit: Hy, ...Z ? { beforeSeq: Z } : {} }), fe = [...de.messages, ...V];
    $.current += 1;
    const re = {
      conversation: z,
      main: Y ?? z,
      records: fe,
      compactions: de.compactions || [],
      hasMore: de.has_more,
      key: `${z.conversation_id}:${$.current}`,
      initial: $y(fe, de.compactions || [], R.current.documentId)
    };
    T.current = re, c(re);
  }, [r]), W = _(async () => {
    a(!0);
    const z = T.current.conversation;
    if (!(!r || (z == null ? void 0 : z.kind) === "main" && z.status !== "archived")) {
      u(!0), f("");
      try {
        const Y = await r.main(R.current.documentId || void 0);
        await O(Y, Y);
      } catch (Y) {
        f(Y instanceof Error ? Y.message : String(Y));
      } finally {
        u(!1);
      }
    }
  }, [r, O]), ae = _((z) => {
    S(z), W();
  }, [W]), U = I(t.documentId);
  D(() => {
    U.current !== t.documentId && (U.current = t.documentId, T.current = xr, c(xr), S(null), A(/* @__PURE__ */ new Map()), L.current.clear(), s && W());
  }, [t.documentId, s, W]);
  const Q = _(async () => {
    const z = T.current, Y = z.records[0];
    if (!(!z.conversation || !Y || !z.hasMore)) {
      u(!0);
      try {
        await O(z.conversation, z.main, Y.seq, z.records);
      } finally {
        u(!1);
      }
    }
  }, [O]), pe = _(async (z) => {
    const Y = () => T.current.records.some((Z) => Z.message_id === z);
    for (let Z = 0; Z < 20 && !Y() && T.current.hasMore; Z += 1) await Q();
    for (const [Z, V] of L.current) if (V === z) return Z;
    return Y() ? z : null;
  }, [Q]), me = _(async (z) => {
    const Z = T.current.conversation;
    if (!r || !Z) return;
    for (const se of z.memoryIds) M.current.add(se);
    let V = z.memoryIds;
    if (!V.length && o && z.startedAt) {
      const se = Fy(
        await o.list({ source_conversation_id: Z.conversation_id, created_after: Oy(z.startedAt) }).catch(() => []),
        M.current
      );
      for (const he of se) M.current.add(he.id);
      V = se.map((he) => he.id);
      const K = z.answerId;
      se.length && K && A((he) => new Map(he).set(K, se));
    }
    const de = Dy({ ...z, memoryIds: V }, R.current.documentId, Uy(), x(z.editedFrom));
    let fe;
    try {
      fe = await r.append(Z.conversation_id, de);
    } catch (se) {
      if (Z.kind !== "side" || !/ask_conversation_not_open/.test(fa(se))) throw se;
      await r.reopen(Z.conversation_id), fe = await r.append(Z.conversation_id, de);
    }
    const [re, ve] = fe.messages;
    z.questionId && re && L.current.set(z.questionId, re.message_id), z.answerId && ve && L.current.set(z.answerId, ve.message_id), c((se) => {
      var K;
      return ((K = se.conversation) == null ? void 0 : K.conversation_id) === Z.conversation_id ? { ...se, conversation: fe.conversation, records: [...se.records, ...fe.messages] } : se;
    }), n == null || n(fe.messages), fe.compaction_due && Z.kind === "main" && r.compact(Z.conversation_id).then(() => v((se) => se + 1), () => {
    });
  }, [r, o, n]), H = _(async (z) => {
    const Y = T.current.conversation, Z = x(z);
    if (!r || !Y || !Z) return null;
    try {
      await r.supersede(Y.conversation_id, Z);
    } catch (fe) {
      if (!/ask_message_superseded/.test(fa(fe))) throw fe;
    }
    const V = T.current.records.find((fe) => fe.message_id === Z), de = T.current.records.findIndex((fe) => fe.message_id === Z);
    return c((fe) => ({ ...fe, records: fe.records.map((re, ve) => ve >= de && de >= 0 && !re.superseded_at ? { ...re, superseded_at: "now" } : re) })), (V == null ? void 0 : V.selection) ?? null;
  }, [r]), B = _((z) => {
    me(z).catch((Y) => f(`这一轮没存上：${Y instanceof Error ? Y.message : String(Y)}`));
  }, [me]), J = _(async (z) => {
    var V;
    const Y = T.current, Z = Y.main;
    if (!(!r || !Z || ((V = Y.conversation) == null ? void 0 : V.kind) !== "main")) {
      f("");
      try {
        const de = zy(Y.records, z), fe = await r.fork({
          parent_id: Z.conversation_id,
          ...de ? { forked_from_message_id: de } : {},
          title: By(z.text),
          ...R.current.documentId ? { document_id: R.current.documentId } : {}
        });
        await O(fe, Z);
      } catch (de) {
        f(`开不了副对话：${de instanceof Error ? de.message : String(de)}`);
      }
    }
  }, [r, O]), G = _(async (z) => {
    const Y = T.current.main;
    if (r)
      try {
        await O(await r.get(z), Y);
      } catch (Z) {
        f(`打不开副对话：${Z instanceof Error ? Z.message : String(Z)}`);
      }
  }, [r, O]), ee = _(async () => {
    const z = T.current.main;
    z && await O(z, z).catch(() => {
    });
  }, [O]), ge = _(async () => {
    const z = T.current.conversation;
    if (!(!r || (z == null ? void 0 : z.kind) !== "side")) {
      b("busy");
      try {
        await r.close(z.conversation_id), b("idle"), await ee();
      } catch {
        b("failed");
      }
    }
  }, [r, ee]), ce = _(async () => r != null && r.archived ? r.archived(R.current.documentId) : [], [r]), ie = _(async (z) => {
    f(""), S(null);
    try {
      await O(z, T.current.main);
    } catch (Y) {
      f(`打不开这个对话：${Y instanceof Error ? Y.message : String(Y)}`);
    }
  }, [O, S]), oe = _(async () => {
    const z = T.current.main;
    if (!r || !z) return;
    await r.archive(z.conversation_id);
    const Y = await r.main(R.current.documentId || void 0);
    await O(Y, Y);
  }, [r, O]);
  return {
    visible: s,
    view: i,
    loading: l,
    error: d,
    pending: y,
    compacted: w,
    setPending: S,
    extras: p,
    addExtra: P,
    closingSide: h,
    notices: E,
    persistent: !!r,
    openMain: W,
    ask: ae,
    close: _(() => a(!1), []),
    loadEarlier: Q,
    locate: pe,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: x,
    onTurn: B,
    rewrite: H,
    fork: J,
    openSide: G,
    backToMain: ee,
    closeSide: ge,
    archiveMain: oe,
    listArchived: ce,
    viewArchived: ie,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function ha(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const s = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", a = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = Ny({ item_ids: [], ...r, page: o, pane: s }, n(a, s, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function Wy({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, s] = N([]), a = I(0), i = I(r);
  i.current = r;
  const c = () => (a.current += 1, a.current);
  D(() => {
    var h, b;
    if (s([]), !e || !t) return;
    let d = !1;
    const f = (y) => {
      !d && y.length && s((m) => [...m, ...y]);
    };
    return (h = e.threads) == null || h.list(t).then(
      (y) => f(y.map((m) => ({ key: c(), anchor: m.anchor, threadId: m.threadId, title: m.title }))),
      () => {
      }
    ), (b = e.conversations) == null || b.bookMessages(t).then(
      (y) => f(y.map((m) => ha(m, c(), i.current)).filter((m) => !!m)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = _((d) => {
    const f = d.filter((h) => !h.document_id || h.document_id === t).map((h) => ha(h, c(), i.current)).filter((h) => !!h);
    f.length && s((h) => [...h.filter((b) => !f.some((y) => y.messageId === b.messageId)), ...f]);
  }, [t]), u = _((d) => s((f) => f.filter((h) => h.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function Ky(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function qy(e, t, n) {
  var o;
  const r = Rc(e);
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
function Vy({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ g(So, { size: 13, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const s = e(r), a = (o.selection || o.text).trim();
      s && a && n(s, a, t(o.questionId));
    }
  };
}
function Xy({ saved: e, onShow: t, onDone: n }) {
  return D(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ g("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ g(So, { size: 13, "aria-hidden": !0 }),
    /* @__PURE__ */ C("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ g(ne, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ C("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const Jy = go(() => import("./ReaderAskPanel-DZo7yjq7.js"));
function Yy({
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
  loadTranslatedPdf: y,
  currentPage: m,
  visibleMode: w,
  activePanel: v = null,
  panelHost: p = null
}) {
  const k = q(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), S = _((j, F, X) => {
    const te = j ? s.find((le) => le.itemId === j) : null, ue = te ? ct(te, a, F) : null, we = ue && ue.box.page === X ? lt(ue, 1, 1) : null;
    return we ? { x: we.left, y: we.top } : null;
  }, [s, a]), P = Wy({ port: e, documentId: n, resetKey: l, pointOf: S }), E = jy({ port: e, book: k, onAppended: P.addRecords }), A = ty({ port: e, jobId: r, regions: s, metadata: a, goToPage: u, pdf: b.source, visibleMode: w }), [M, L] = N(null), [x, T] = N(null), R = _(
    (j, F, X, te) => yy({
      pageElement: (j == null ? void 0 : j.closest(`[${Me}]`)) ?? null,
      clientX: F,
      clientY: X,
      itemId: c(),
      selection: te,
      regions: s,
      bookmarks: i,
      metadata: a
    }),
    [c, s, i, a]
  ), $ = _(() => {
    var F;
    const j = aa(((F = globalThis.getSelection) == null ? void 0 : F.call(globalThis)) ?? null);
    return !j.text || !j.element || !j.rect ? null : R(j.element, j.rect.left + j.rect.width / 2, j.rect.top + j.rect.height / 2, j.text);
  }, [R]), [O, W] = N(null), [ae, U] = N(null), Q = I({ visible: E.visible, pending: E.pending, legacy: x });
  Q.current = { visible: E.visible, pending: E.pending, legacy: x };
  const pe = I(0), me = _((j) => {
    const F = ++pe.current;
    Py(j, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then((X) => {
      F === pe.current && H(X);
    });
  }, [e, r, s, a, E.ask]), H = (j) => {
    const { visible: F, pending: X, legacy: te } = Q.current;
    if (F && !te && X && !Gy(X, j)) {
      W(j);
      return;
    }
    W(null), T(null), E.ask(j);
  };
  D(() => {
    (!E.pending || !E.visible) && W(null);
  }, [E.pending, E.visible]);
  const B = q(() => O ? {
    label: Zy(O),
    replace: () => {
      W(null), E.setPending(O);
    },
    ...E.extras.length < Ic ? {
      add: () => {
        W(null), E.addExtra(O);
      }
    } : {},
    dismiss: () => W(null)
  } : null, [O, E.extras.length, E.setPending, E.addExtra]);
  D(() => {
    if (!e) return;
    const j = (F) => {
      var ue;
      if (F.key !== "?" || F.metaKey || F.ctrlKey || F.altKey || F.defaultPrevented) return;
      const X = F.target;
      if ((ue = X == null ? void 0 : X.closest) != null && ue.call(X, "input, textarea, select, [contenteditable='true']")) return;
      const te = $();
      te && (F.preventDefault(), F.stopImmediatePropagation(), me(te));
    };
    return window.addEventListener("keydown", j, !0), () => window.removeEventListener("keydown", j, !0);
  }, [e, $, me]);
  const J = I(b);
  J.current = b;
  const G = I(y);
  G.current = y;
  const ee = _(async ({ page: j, pane: F, region: X, canvas: te }) => {
    var le;
    const ue = J.current[F] ?? (F === "translated" ? await ((le = G.current) == null ? void 0 : le.call(G)) ?? null : null);
    let we;
    if (ue)
      we = await Ym(ue, j, X);
    else {
      const Se = te ?? document.querySelector(`[${xe}="${F}"] [${Me}="${j}"] canvas`);
      if (!Se) throw new Error(`第 ${j} 页还没画出来，翻到那一页再试`);
      we = await Gm(Se, X);
    }
    return new File([we], Zm(j, X), { type: "image/png" });
  }, []), [ge, ce] = N(null), ie = I(E.pending);
  ie.current = E.pending;
  const oe = q(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ g(fu, { size: 15, "aria-hidden": !0 }),
    run: () => {
      const j = ie.current, F = (j == null ? void 0 : j.pane) || (w === "translated" ? "translated" : "source");
      return ee({ page: (j == null ? void 0 : j.page) || m() || 1, pane: F, region: cr });
    }
  }], [ee, m, w]), [z, Y] = N(!1), [Z, V] = N(""), de = _(async (j) => {
    Y(!1), V("");
    try {
      const F = await ee(j), X = R(j.point.target, j.point.x, j.point.y, "");
      ce((te) => ({ id: ((te == null ? void 0 : te.id) || 0) + 1, files: [F] })), X ? me({ ...X, itemId: null, sourceText: "", translatedText: "" }) : E.openMain();
    } catch (F) {
      V(F instanceof Error ? F.message : String(F));
    }
  }, [ee, R, me]), fe = _(() => Y(!1), []), re = _(() => {
    V(""), Y((j) => !j);
  }, []), ve = _(async (j) => {
    if (j.threadId && (e != null && e.threads) && n) {
      try {
        const F = await e.threads.get(n, j.threadId);
        T({ anchor: F.anchor || j.anchor, messages: F.messages || [], mark: j });
      } catch {
        T({ anchor: j.anchor, messages: [], mark: j });
      }
      return;
    }
    await se(j.messageId);
  }, [e, n]), se = async (j) => {
    T(null), await E.openMain();
    const F = j ? await E.locate(j) : null;
    F && U((X) => ({ id: F, serial: ((X == null ? void 0 : X.serial) || 0) + 1 }));
  }, K = I(se);
  K.current = se;
  const he = _((j) => {
    var F;
    return void K.current((F = j.source) == null ? void 0 : F.messageId);
  }, []), ke = q(() => t.enabled ? Vy({
    anchorOf: (j) => qy(j, S, w === "translated" ? "translated" : "source"),
    sourceOf: (j) => {
      var te;
      const F = (te = E.view.conversation) == null ? void 0 : te.conversation_id, X = j ? E.storedIdOf(j) : null;
      return F && X ? { conversationId: F, messageId: X } : null;
    },
    save: (j, F, X) => {
      t.create(j, F, X).then(
        (te) => L((ue) => ({ note: te, error: "", serial: ((ue == null ? void 0 : ue.serial) || 0) + 1 })),
        (te) => L((ue) => ({ note: null, error: te instanceof Error ? te.message : String(te), serial: ((ue == null ? void 0 : ue.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, S, w, E.view.conversation, E.storedIdOf]), $e = _((j) => {
    u(j.anchor.page, j.anchor.pane, "笔记"), t.setOpen({ id: j.id, editing: !1 }), L(null);
  }, [u, t.setOpen]), Fe = _((j) => {
    var te;
    if (!e) return [];
    const F = aa(((te = globalThis.getSelection) == null ? void 0 : te.call(globalThis)) ?? null), X = R(j.target, j.clientX, j.clientY, F.element ? F.text : "");
    return X ? [{
      key: "ask",
      label: X.selection ? "问这段" : "在这里提问",
      hint: X.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: X.selection ? "提问" : void 0,
      onSelect: () => me(X)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        V(""), Y(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !X.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(Ky(X, o))
    }] : []] : [];
  }, [e, R, me, t.enabled, t.startDraft, o]), Ne = x ? {
    anchor: x.anchor,
    messages: x.messages,
    onClose: () => T(null),
    onDelete: e != null && e.threads && x.mark.threadId ? () => {
      e.threads.remove(n, x.mark.threadId).catch(() => {
      }), P.removeMark(x.mark.key), T(null);
    } : void 0
  } : null, je = q(() => f ? (j, F) => {
    f(j, F ?? void 0), requestAnimationFrame(() => h(j, "translated"));
  } : null, [f, h]), We = _((j) => ec(s, j), [s]), [Ve, nt] = N(0), Ye = _(({ mode: j, width: F }) => {
    nt(j === "dock" ? Math.round(F) : 0);
  }, []), rt = !E.persistent || !!E.view.conversation || !!E.error, [Ge, dt] = N(0);
  D(() => {
    if (!E.visible) return;
    dt(m());
    let j = 0;
    const F = () => {
      window.clearTimeout(j), j = window.setTimeout(() => dt(m()), 200);
    };
    return document.addEventListener("scroll", F, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", F, { capture: !0 }), window.clearTimeout(j);
    };
  }, [E.visible, m]);
  const Le = e && (E.visible && rt || x) ? /* @__PURE__ */ g(po, { fallback: null, children: /* @__PURE__ */ g(
    Jy,
    {
      port: e,
      jobId: r,
      book: k,
      ask: E,
      legacy: Ne,
      onShowSelection: ({ page: j, pane: F }) => u(j, F, "提问"),
      onJumpToPage: (j) => u(j, void 0, "提问"),
      pageCount: d,
      onLayout: Ye,
      dockTaken: v !== null,
      dockHost: p,
      onEditBlock: je,
      canEditBlock: We,
      attachTools: oe,
      attachRequest: ge,
      reading: Ge > 0 ? { page: Ge, pane: w === "translated" ? "translated" : "source" } : null,
      contextOffer: B,
      focusMessage: ae,
      extraAnswerActions: ke ? [ke] : void 0,
      citations: A.citations
    }
  ) }) : null, ze = _(() => L(null), []), Be = z || Z || M ? /* @__PURE__ */ C(Ee, { children: [
    z ? /* @__PURE__ */ g(Iy, { onDone: (j) => void de(j), onCancel: fe }) : null,
    Z ? /* @__PURE__ */ C("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => V(""), children: [
      "截图没成：",
      Z
    ] }) : null,
    /* @__PURE__ */ g(Xy, { saved: M, onShow: $e, onDone: ze })
  ] }) : null, Ke = E.visible && rt || !!x, ye = E.close, Ft = _(() => {
    if (Ke) {
      T(null), ye();
      return;
    }
    E.openMain();
  }, [Ke, ye, E.openMain]);
  return { marks: P.marks, onMark: ve, menuItems: Fe, panel: Le, overlay: Be, cropping: z, toggleCrop: re, open: E.openMain, toggle: Ft, showing: Ke, reserveRight: Ke ? Ve : 0, enabled: !!e, backToConversation: he, citationFlash: A.flash, openCitation: A.openRef };
}
function Gy(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function Zy(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const Qy = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function eb() {
  const e = tt(), t = q(() => {
    try {
      return et().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r } = jo(), o = Yy({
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
  }), { marks: s, onMark: a, menuItems: i, panel: c, overlay: l, cropping: u, toggleCrop: d, enabled: f, toggle: h, showing: b, reserveRight: y, backToConversation: m, citationFlash: w, openCitation: v } = o, p = n.enabled;
  D(() => (r.current = f ? { backToConversation: m, openCitation: v } : {}, () => {
    r.current = {};
  }), [r, f, m, v]);
  const k = q(() => f ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: hi,
      pressed: b,
      onClick: h
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: hu,
      place: "bottom",
      pressed: u,
      onClick: d
    }],
    menuItems: i,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: s.length || n.notes.length || n.draft || w ? ({ page: S, width: P, height: E, pane: A }) => /* @__PURE__ */ C(Ee, { children: [
      /* @__PURE__ */ g(ey, { flash: w, page: S, pane: A, width: P, height: E }),
      s.length ? /* @__PURE__ */ g(pg, { marks: s, page: S, height: E, onOpen: a }) : null,
      p ? /* @__PURE__ */ g(Kg, { notes: n, page: S, height: E, onBack: m, onCite: v, pane: A, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: Qy,
    reserveRight: y,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: u
  } : {}, [f, i, s, a, h, b, y, u, d, p, n, m, e.visibleMode, w, v]);
  return Mt(k), /* @__PURE__ */ C(Ee, { children: [
    c,
    l
  ] });
}
const tb = { id: "ask", title: "提问", Component: eb };
function nb({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ C("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ g("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ g(ne, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function Ac(e) {
  const t = I(!1);
  return e && (t.current = !0), t.current;
}
const rb = go(() => import("./AnnotationsPanel-cR5hTJuP.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), Nc = { id: Uo, label: "批注", short: "批注", Icon: So, needsJob: !1, width: 340 };
function ob() {
  const e = tt(), t = e.activePanel === Nc.id;
  if (!Ac(t)) return null;
  const r = /* @__PURE__ */ g(po, { fallback: null, children: /* @__PURE__ */ g(rb, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? Po(r, e.panelHost) : r;
}
function sb() {
  const { activePanel: e, versionId: t } = tt(), { removed: n, undo: r, problem: o, canWrite: s, notes: a, focus: i, bridge: c } = jo(), l = q(() => s ? {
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
  return Mt(l), /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ g(ob, {}),
    /* @__PURE__ */ g(nb, { removed: n, onUndo: r }),
    o && e !== Uo ? /* @__PURE__ */ g("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const ab = {
  id: "annotations",
  title: "批注",
  Component: sb,
  panels: [Nc]
};
function Zr() {
  try {
    return et().translationVersions ?? null;
  } catch {
    return null;
  }
}
function ib(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function cb(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function lb(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function ub({ documentId: e, jobId: t }) {
  const [n, r] = N([]), [o, s] = N(null);
  D(() => {
    r([]);
    const i = Zr();
    if (!i || !e) return;
    let c = !1;
    return i.list(e).then((l) => {
      c || (r(l.versions), s(l.currentVersionId));
    }).catch(() => {
    }), () => {
      c = !0;
    };
  }, [e, t]);
  const a = cb(n, t, o);
  return q(() => ({ versions: n, readingVersionId: a }), [n, a]);
}
function db({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, s] = N(null), [a, i] = N(""), [c, l] = N(""), u = I(0);
  D(() => {
    u.current += 1, s(null), i(""), l("");
  }, [e, t]);
  const d = _((b) => {
    const y = Zr(), m = n.find((v) => v.versionId === b);
    if (!y || !m || !e) return;
    const w = ++u.current;
    i(b), l(""), (async () => {
      const v = et(), p = await y.resolveJob(e, b);
      if (!p) throw new Error("这一份还没有能读的译文。");
      const k = await v.loadReaderPayload(p, { includeOptionalArtifacts: !0 }), S = v.resolveReaderTranslatedPdfUrl(k.jobPayload, k.manifestPayload);
      if (!S) throw new Error("这一份没有译文 PDF。");
      return { versionId: b, name: m.name, jobId: p, url: S, regions: ib(ci(k.regionsPayload)) };
    })().then((v) => {
      w === u.current && s(v);
    }).catch((v) => {
      w === u.current && l((v == null ? void 0 : v.message) || "这一份打不开。");
    }).finally(() => {
      w === u.current && i("");
    });
  }, [e, n]), f = _(() => {
    u.current += 1, s(null), i(""), l("");
  }, []), h = _(async () => {
    var m, w;
    const b = Zr();
    if (!b || !o || !e) return;
    try {
      await b.select(e, o.versionId);
    } catch (v) {
      l((v == null ? void 0 : v.message) || "换不过去，请稍后再试。");
      return;
    }
    const y = (m = globalThis.location) == null ? void 0 : m.href;
    y && ((w = globalThis.history) == null || w.replaceState(globalThis.history.state, "", lb(y, o.jobId))), s(null);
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
    adopt: h
  }), [n, r, o, a, c, d, f, h]);
}
function fb(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: mu,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ g(Fp, { compare: e, onDone: t })
  } : null;
}
function hb(e) {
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
function mb() {
  var i;
  const e = tt(), t = db({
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
    const c = fb(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: hb(t) };
  }, [t]);
  return Mt(a), null;
}
const pb = { id: "compare", title: "对比版本", Component: mb }, Qr = "data-page-surface", eo = /* @__PURE__ */ new WeakMap();
function gb(e, t) {
  return eo.set(e, t), e.setAttribute(Qr, ""), () => {
    eo.delete(e), e.removeAttribute(Qr);
  };
}
function Pn(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${Qr}]`);
  return t ? eo.get(t) ?? null : null;
}
function Wo(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = Pn(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function _c(e) {
  var i;
  if (!e || e.isCollapsed || !e.rangeCount) return [];
  const t = e.getRangeAt(0), n = t.commonAncestorContainer, r = n.nodeType === 3 ? [n] : (() => {
    const c = [], l = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let u = l.nextNode(); u; u = l.nextNode()) t.intersectsNode(u) && c.push(u);
    return c;
  })(), o = [], s = /* @__PURE__ */ new Map();
  for (const c of r) {
    const l = (i = c.parentElement) == null ? void 0 : i.closest(Jr);
    if (!l) continue;
    const u = l.closest(`.${tn}`) ?? l;
    let d = s.get(u);
    d || (d = u.getBoundingClientRect(), s.set(u, d));
    const f = document.createRange();
    if (f.selectNodeContents(c), c === t.startContainer && f.setStart(c, t.startOffset), c === t.endContainer && f.setEnd(c, t.endOffset), !!f.toString().trim())
      for (const h of f.getClientRects()) {
        const b = Math.max(h.left, d.left), y = Math.min(h.right, d.right);
        y - b > 0.5 && o.push({ left: b, top: h.top, right: y, bottom: h.bottom });
      }
  }
  const a = n.nodeType === 1 ? n : n.parentElement;
  for (const c of (a == null ? void 0 : a.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!t.intersectsNode(c)) continue;
    const l = c.getBoundingClientRect();
    l.width > 0.5 && o.push({ left: l.left, top: l.top, right: l.right, bottom: l.bottom });
  }
  return cy(o);
}
const Un = (e) => Math.min(1, Math.max(0, e));
function yb(e, t) {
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
function Ko(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(ir)) || 0;
  return {
    page: Number(e.getAttribute(Me)) || 0,
    pane: e.getAttribute(xe) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function Lc(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = _c(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${Me}][${xe}]`)) {
    const s = Ko(o);
    s && r.push(s);
  }
  return yb(n, r);
}
const bb = ".textLayer", ma = 8, wb = 34, vb = 56;
function Cc(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function vn(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = uy(n);
  if (!r) return null;
  const o = Pc(e);
  if (!o) return null;
  const s = r.closest(`[${Me}]`);
  return {
    text: o,
    page: Math.max(1, Number(s == null ? void 0 : s.getAttribute(Me)) || 1),
    pane: (s == null ? void 0 : s.getAttribute(xe)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function qo(e) {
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
const $c = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function kb() {
  const e = vn();
  return e ? [{ key: "copy", label: "复制", hint: $c ? "⌘C" : "Ctrl+C", onSelect: () => {
    qo(e.text);
  } }] : [];
}
function Sb(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Tb(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), s = o.top + o.height / 2;
    return n && Math.abs(s - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: s, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function Eb(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function pa(e, t) {
  const n = Cc(e), r = n == null ? void 0 : n.closest(bb), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const s = Sb(r), a = s.indexOf(o);
  if (a < 0) return null;
  const i = Math.max(0, a - 60), c = s.slice(i, Math.min(s.length, a + 61)), l = iy(Tb(c), a - i);
  if (!l) return null;
  const u = Eb(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function xb(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = pa(t.startContainer, "start"), r = pa(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function Pb({ menuItemsAt: e }) {
  const t = I(null), n = I(!1), r = I(!1), o = I(0), s = I(e);
  s.current = e;
  const [a, i] = N(null), c = I(null), l = _(() => {
    var A;
    o.current = 0;
    const d = t.current;
    if (!d) return;
    const f = ((A = globalThis.getSelection) == null ? void 0 : A.call(globalThis)) ?? null, h = _c(f), b = h.length && f ? Pn(Cc(f.getRangeAt(0).startContainer)) : null, y = b ? h.flatMap((M) => b.project(M) ?? []) : h, m = b ? [] : y, w = d.getBoundingClientRect();
    for (; d.children.length > m.length; ) d.lastElementChild.remove();
    if (m.forEach((M, L) => {
      const x = d.children[L] ?? d.appendChild(document.createElement("div"));
      x.className = "reader-selection-band", x.style.left = `${M.left - w.left}px`, x.style.top = `${M.top - w.top}px`, x.style.width = `${M.right - M.left}px`, x.style.height = `${M.bottom - M.top}px`;
    }), !n.current) return;
    const v = vn(f);
    if (!v || !y.length) {
      n.current = !1, i(null);
      return;
    }
    const p = y[0], k = y[y.length - 1], S = (Math.min(...y.map((M) => M.left)) + Math.max(...y.map((M) => M.right))) / 2 - w.left, P = p.top - w.top - ma - wb, E = P >= vb ? P : k.bottom - w.top + ma;
    i((M) => {
      var R;
      const L = M && M.text === v.text ? M.actions : s.current({
        target: v.layer,
        clientX: (h[0].left + h[0].right) / 2,
        clientY: (h[0].top + h[0].bottom) / 2,
        page: v.page
      }).filter(($) => $.inSelectionBar), x = ((R = c.current) == null ? void 0 : R.offsetWidth) || 220, T = Math.min(Math.max(S, x / 2 + 8), w.width - x / 2 - 8);
      return M && M.text === v.text && Math.abs(M.left - T) < 0.5 && Math.abs(M.top - E) < 0.5 ? M : { left: T, top: E, text: v.text, page: v.page, pane: v.pane, actions: L };
    });
  }, []), u = _(() => {
    o.current || (o.current = requestAnimationFrame(l));
  }, [l]);
  return D(() => {
    const d = t.current, f = d == null ? void 0 : d.parentElement, h = d == null ? void 0 : d.closest(`.${Ni}`);
    if (!d || !f) return;
    const b = () => {
      h && delete h.dataset.selectPane;
    }, y = (p) => {
      var P, E, A;
      const k = p.target;
      if (k && ((P = c.current) != null && P.contains(k))) return;
      n.current = !1, i(null);
      const S = (A = (E = k == null ? void 0 : k.closest) == null ? void 0 : E.call(k, `[${Me}][${xe}]`)) == null ? void 0 : A.getAttribute(xe);
      r.current = !!(S || Pn(k)) && p.button === 0, h && S && p.button === 0 && (h.dataset.selectPane = S);
    }, m = (p) => {
      var P;
      b();
      const k = r.current;
      if (r.current = !1, p.button !== 0 || !k) return;
      const S = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null;
      vn(S) && (xb(S), n.current = !0, u());
    }, w = (p) => {
      const k = vn();
      !k || !p.clipboardData || (p.clipboardData.setData("text/plain", k.text), p.preventDefault());
    }, v = (p) => {
      p.key === "Escape" && n.current && (p.stopPropagation(), n.current = !1, i(null));
    };
    return f.addEventListener("pointerdown", y, !0), window.addEventListener("pointerup", m), window.addEventListener("pointercancel", b), document.addEventListener("selectionchange", u), document.addEventListener("copy", w), document.addEventListener("keydown", v), f.addEventListener("scroll", u, { capture: !0, passive: !0 }), window.addEventListener("resize", u), () => {
      b(), o.current && cancelAnimationFrame(o.current), f.removeEventListener("pointerdown", y, !0), window.removeEventListener("pointerup", m), window.removeEventListener("pointercancel", b), document.removeEventListener("selectionchange", u), document.removeEventListener("copy", w), document.removeEventListener("keydown", v), f.removeEventListener("scroll", u, { capture: !0 }), window.removeEventListener("resize", u);
    };
  }, [u]), /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ g("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    a ? /* @__PURE__ */ g(
      Mb,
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
function Mb({ bar: e, onDone: t, ref: n }) {
  const [r, o] = N(!1);
  return D(() => {
    if (!r) return;
    const s = setTimeout(() => o(!1), 1200);
    return () => clearTimeout(s);
  }, [r]), /* @__PURE__ */ C(
    "div",
    {
      ref: n,
      className: "reader-selection-bar",
      role: "toolbar",
      "aria-label": "选中的字",
      style: { left: e.left, top: e.top },
      onPointerDown: (s) => s.preventDefault(),
      children: [
        /* @__PURE__ */ C(
          ne,
          {
            className: "reader-selection-action",
            title: $c ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              qo(e.text).then((s) => o(s));
            },
            children: [
              r ? /* @__PURE__ */ g(bo, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ g(wo, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ g("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((s) => {
          const a = s.icon ?? hi;
          return /* @__PURE__ */ C(
            ne,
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
function ga(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const s = e[o];
    if (s.rects.some((a) => t >= a.x - r && t <= a.x + a.w + r && n >= a.y - r && n <= a.y + a.h + r)) return s;
  }
  return null;
}
function Rb(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((s) => s.page === t && s.pane === n && s.text.trim() === o) ?? null;
}
const Ib = 4e3, Ab = 104;
function Dc(e, t) {
  const n = vn();
  if (!n) return null;
  const r = Lc().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, Ib), s = r.map((i) => Rb(t.highlights, i.page, i.pane, o));
  return { mark: () => {
    var c, l;
    const i = r.map(async (u, d) => {
      const f = u.pane;
      if (s[d]) return s[d];
      const h = u.rects[0], b = Mc(e.regions, e.metadata, f, u.page, { x: h.x + Math.min(h.w, 0.01), y: h.y + h.h / 2 });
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
function Nb(e, t, n = null) {
  const r = Dc(e, t);
  if (!r) return [];
  const { done: o, mark: s } = r;
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: pu,
    onSelect: () => {
      o || s();
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: mi,
    onSelect: () => void s()[0].then((a) => {
      a && n(a);
    })
  }] : []];
}
function _b({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const s = I(null), a = I(0), c = r !== null && (o.current !== r.serial || a.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return D(() => {
    if (!c) return;
    const u = r.serial;
    if (a.current === u) return;
    const d = setTimeout(() => {
      var f, h, b;
      o.current = u, a.current = u, (b = (h = (f = s.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : h.scrollIntoView) == null || b.call(h, { block: "center", behavior: "smooth" });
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
function Lb({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
  const [o, s] = N(!1);
  return /* @__PURE__ */ C(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (a) => a.preventDefault(),
      children: [
        t ? /* @__PURE__ */ C(ne, { className: "reader-selection-action", title: "给这段写批注", onClick: t, children: [
          /* @__PURE__ */ g(mi, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ C(ne, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          qo(e.highlight.text).then((a) => {
            s(a), a && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ g(wo, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ C(ne, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ g(ar, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function Cb() {
  const e = tt(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: s, point: a, annotate: i, remove: c } = jo(), [l, u] = N(null), d = I(0), f = I(!1);
  f.current = !!l;
  const { shellEl: h, versionId: b } = e;
  D(() => {
    if (!h || !r) return;
    const E = h.closest(".reader-stage") ?? h, A = (x) => {
      var ae, U, Q, pe;
      if (x.button !== 0 || ((U = (ae = globalThis.getSelection) == null ? void 0 : ae.call(globalThis)) == null ? void 0 : U.isCollapsed) === !1) return;
      const T = Wo(x), R = (pe = (Q = T.target) == null ? void 0 : Q.closest) == null ? void 0 : pe.call(Q, `[${Me}][${xe}]`), $ = R ? Ko(R) : null;
      if (!$) {
        Pn(T.target) && u(null);
        return;
      }
      const O = jn(t.highlights, $.page, $.pane, b), W = ga(O, (T.clientX - $.left) / $.width, (T.clientY - $.top) / $.height);
      u(W ? { highlight: W, left: Math.max(Ab, x.clientX), top: Math.max(8, x.clientY - 42) } : null), W && a(`highlight:${W.id}`, "page");
    }, M = () => u(null), L = (x) => {
      x.key !== "Escape" || !f.current || (x.stopPropagation(), M());
    };
    return E.addEventListener("click", A), E.addEventListener("scroll", M, { capture: !0, passive: !0 }), document.addEventListener("keydown", L), () => {
      E.removeEventListener("click", A), E.removeEventListener("scroll", M, { capture: !0 }), document.removeEventListener("keydown", L);
    };
  }, [h, r, t.highlights, b, a]);
  const { highlights: y, add: m, remove: w } = t, { regions: v, metadata: p } = e, k = _(() => Nb({ regions: v, metadata: p, versionId: b }, { highlights: y, add: m }, o ? i : null), [v, p, b, y, m, o, i]), S = q(() => ({
    mark: async () => {
      const E = Dc({ regions: v, metadata: p, versionId: b }, { highlights: y, add: m });
      return E ? (await Promise.all(E.mark())).filter((M, L) => !!M && !E.sames[L]) : [];
    },
    at: (E, A, M, L) => ga(jn(y, E, A, b), M, L),
    erasable: ({ id: E }) => !E.startsWith("pending-") && !n.some(({ highlight: A, note: M }) => (A == null ? void 0 : A.id) === E && M),
    remove: ({ id: E }) => w(E),
    restore: ({ id: E, createdAt: A, ...M }) => m(M)
  }), [v, p, b, y, m, w, n]), P = q(() => r ? {
    menuItems: k,
    pageLayer: ({ page: E, pane: A, width: M, height: L, active: x }) => x && A !== "compare" ? /* @__PURE__ */ g(_b, { highlights: jn(y, E, A, b), width: M, height: L, focus: s, shown: d }) : null,
    book: {
      marker: S,
      paint: (E, A) => jn(y, E, A, b).map(({ id: M, rects: L }) => ({
        kind: "highlight",
        id: M,
        rects: L,
        pointed: (s == null ? void 0 : s.from) === "list" && s.key === `highlight:${M}` ? s.serial : void 0
      }))
    }
  } : {}, [r, k, y, b, s, S]);
  return Mt(P), /* @__PURE__ */ C(Ee, { children: [
    l ? /* @__PURE__ */ g(
      Lb,
      {
        picked: l,
        onClose: () => u(null),
        onAnnotate: o ? () => {
          u(null), i(l.highlight);
        } : null,
        onRemove: () => {
          u(null);
          const E = n.find(({ highlight: A }) => (A == null ? void 0 : A.id) === l.highlight.id);
          E && c(E).catch(() => {
          });
        }
      }
    ) : null,
    t.error ? /* @__PURE__ */ g("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const $b = { id: "highlights", title: "高亮", Component: Cb }, Db = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', Wn = 1.5;
function Ob(e, t) {
  const n = qe(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function Fb(e) {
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
function zb({ page: e, width: t, height: n, regions: r, metadata: o, text: s, arrivedAt: a }) {
  const { items: i, scale: c } = q(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((h, b) => (h.readingOrder ?? 0) - (b.readingOrder ?? 0));
    for (const h of d) {
      const b = Ob(h, s);
      if (!b) continue;
      const y = ct(h, o, "source");
      if (!y || y.box.page !== e) continue;
      const m = lt(y, t, n);
      !m || m.width < 2 || m.height < 2 || (!u && ((f = y.pageSize) != null && f.width) && (u = t / y.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: h.itemId,
          translatedText: b.content,
          status: "html",
          kind: b.kind,
          sourceText: h.source.text || "",
          typography: s === "source" && b.kind !== "display_formula" ? { font_family: Db } : void 0,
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
      children: /* @__PURE__ */ g($o, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const Bb = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], ya = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function Hb() {
  var P;
  const e = tt(), [t, n] = N(null), [r, o] = N(0), [s, a] = N(!1), i = q(() => Fb(e.regions), [e.regions]), c = Md(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", h = ((P = l == null ? void 0 : l.source.background) == null ? void 0 : P.url) || "", [b, y] = N(null);
  D(() => {
    if (y(null), !h) return;
    const E = new AbortController();
    return Pi(h, E.signal).then((A) => {
      !E.signal.aborted && A && y(A);
    }).catch((A) => {
      E.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", A);
    }), () => E.abort();
  }, [h]);
  const m = !e.sourceOnly, { metadata: w, visibleMode: v, setWorkspace: p, translatedPane: k } = e, S = q(() => {
    const E = (A) => {
      n(A), o(Date.now()), A && v === "translated" && p("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: gu,
        pressed: !!t,
        popup: (A) => /* @__PURE__ */ C("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          Bb.filter((M) => M.value !== "translated" || m).map((M) => /* @__PURE__ */ g(
            ne,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === M.value,
              title: M.hint,
              onClick: () => {
                E(M.value), A();
              },
              children: M.label
            },
            M.label
          )),
          t === "translated" && d ? /* @__PURE__ */ C(Ee, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ C("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              ya[d.reason] || ya.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ g(
              ne,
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
          t === "translated" && f ? /* @__PURE__ */ C(Ee, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ g("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          k.canHtml ? /* @__PURE__ */ C(Ee, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ g(
              ne,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": k.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  k.setUsePdf(!k.usePdf), A();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          l ? /* @__PURE__ */ C(Ee, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ g(
              ne,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": s,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  a((M) => !M), t || E("translated"), A();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ g("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: A, width: M, height: L, pane: x, active: T }) => !T || x !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ g(
        Oo,
        {
          source: l.source,
          page: A,
          width: M,
          height: L,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: s,
          backgroundPdf: b
        }
      ) : /* @__PURE__ */ g(
        zb,
        {
          page: A,
          width: M,
          height: L,
          regions: i.get(A) ?? [],
          metadata: w,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, w, m, v, p, l, s, d, f, u, b, k]);
  return Mt(S), null;
}
const Ub = { id: "html-page", title: "HTML 页", Component: Hb };
function Oc(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function to(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = Oc(e, t), r.fillRect(0, 0, 1, 1);
  const [o, s, a] = r.getImageData(0, 0, 1, 1).data;
  return [o, s, a];
}
const dr = ["danger", "accent", "ok"], Fc = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function fr(e) {
  return e != null && e.tool ? e.tool === "pen" ? dr.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function zc(e, t) {
  !t || t === fr(e) ? e.setTool(null) : dr.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const Bc = (e, t) => dr.includes(e) ? to(`var(--${e})`, t) : [0, 0, 0];
function jb({ tool: e, picture: t }) {
  const n = I(null);
  return D(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", Bc(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ g("canvas", { ref: n, "aria-hidden": !0 });
}
function Hc({ ink: e, titles: t, onPick: n }) {
  const r = fr(e);
  return /* @__PURE__ */ g(Ee, { children: Fc.map(({ key: o, picture: s, label: a }) => /* @__PURE__ */ g(
    ne,
    {
      className: "reader-ink-pen",
      "aria-label": a,
      title: (t == null ? void 0 : t[o]) ?? a,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        zc(e, o), n == null || n();
      },
      children: /* @__PURE__ */ g(jb, { tool: o, picture: s })
    },
    o
  )) });
}
function Wb(e) {
  const t = fr(e), [n, r] = N(null);
  return D(() => {
    var a;
    const o = (a = Fc.find(({ key: i }) => i === t)) == null ? void 0 : a.picture;
    if (!t || !o) return;
    let s = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, Bc(t, document.body))).then((i) => {
      s || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function Kb(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function qb({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ g(Hc, { ink: e, onPick: r }),
    /* @__PURE__ */ g("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ g(ne, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ g(pi, { size: 17, strokeWidth: 2, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ g(
      ne,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ g(ar, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ g(
      ne,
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
function ba({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ g("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ g(qb, { ink: e, page: t, onPick: n }) });
}
function Vb(e) {
  const t = I(e);
  t.current = e, D(() => {
    const n = (r) => {
      if (Kb(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const Xb = "danger", no = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function Uc(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const wa = 0.015, ro = "retainpdf.reader.ink.v1:";
function va(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(ro + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function Jb(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(ro + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(ro + e);
    } catch {
    }
}
function jc(e, t, n, r, o, s) {
  const a = wa * wa;
  return e.filter((i) => Vo(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * s) ** 2 <= a)).map((i) => i.id);
}
function Vo(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function Wc(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function Yb(e) {
  const [t, n] = N(null), [r, o] = N(Xb), [s, a] = N(() => va(e)), i = I(s), c = I([]);
  D(() => {
    const m = va(e);
    i.current = m, a(m), c.current = [];
  }, [e]);
  const l = _((m) => {
    i.current = m, a(m), Jb(e, m);
  }, [e]), u = _((m) => {
    const w = i.current, v = m(w);
    v !== w && (c.current = [...c.current.slice(-49), w], l(v));
  }, [l]), d = _((m) => {
    if (m.points.length < 1) return "";
    const w = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((v) => [...v, { ...m, id: w }]), w;
  }, [u]), f = _((m) => {
    u((w) => [...w, ...m.filter((v) => !w.some(({ id: p }) => p === v.id))]);
  }, [u]), h = _((m) => {
    m.length && u((w) => w.filter((v) => !m.includes(v.id)));
  }, [u]), b = _((m) => {
    u((w) => w.some((v) => v.page === m) ? w.filter((v) => v.page !== m) : w);
  }, [u]), y = _(() => {
    const m = c.current.pop();
    m && l(m);
  }, [l]);
  return q(
    () => ({ tool: t, color: r, strokes: s, setTool: n, setColor: o, add: d, restore: f, erase: h, undo: y, clearPage: b }),
    [t, r, s, d, f, h, y, b]
  );
}
const Gb = "reader-ink-layer";
function Zb(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([s, a]) => `${(s * t).toFixed(1)} ${(a * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function ka({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ g(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: Zb(e.points, t, n),
      style: { stroke: Uc(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function Qb({ page: e, pane: t, width: n, height: r, ink: o, cursor: s }) {
  const [a, i] = N(null), c = I(!1), l = o.strokes.filter((w) => Vo(w, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (w) => {
    const v = w.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (w.clientX - v.left) / Math.max(1, v.width))),
      Math.min(1, Math.max(0, (w.clientY - v.top) / Math.max(1, v.height)))
    ];
  }, h = (w, v) => o.erase(jc(o.strokes, e, t, w, v, r / Math.max(1, n))), b = (w) => {
    if (!o.tool || w.button !== 0) return;
    w.preventDefault(), w.stopPropagation(), w.currentTarget.setPointerCapture(w.pointerId), c.current = !0;
    const [v, p] = f(w);
    o.tool === "eraser" ? h(v, p) : i([[v, p]]);
  }, y = (w) => {
    if (!c.current || !o.tool) return;
    w.stopPropagation();
    const [v, p] = f(w);
    o.tool === "eraser" ? h(v, p) : i((k) => k ? Wc(k, v, p) : [[v, p]]);
  }, m = (w) => {
    c.current && (c.current = !1, w.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: no[o.tool], points: a }), i(null));
  };
  return /* @__PURE__ */ C(
    "svg",
    {
      className: Gb,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && s ? { cursor: s } : void 0,
      onPointerDown: b,
      onPointerMove: y,
      onPointerUp: m,
      onPointerCancel: m,
      children: [
        l.map((w) => /* @__PURE__ */ g(ka, { stroke: w, width: n, height: r }, w.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ g(ka, { stroke: { tool: o.tool, color: d, width: no[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const ew = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function tw(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Or,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ C("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ g(Or, { ...Pe }),
        /* @__PURE__ */ g("span", { className: "reader-ink-dot", style: { background: Uc(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (n) => /* @__PURE__ */ g(ba, { ink: e, onPick: n })
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ g(ba, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: s, active: a }) => a ? /* @__PURE__ */ g(Qb, { page: n, pane: r, width: o, height: s, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => Vo(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: ew
  };
}
function nw() {
  const e = tt(), t = Yb(e.resetKey);
  Vb(t);
  const n = Wb(t), r = q(() => tw(t, n), [t, n]);
  return Mt(r), null;
}
const rw = { id: "ink", title: "画笔", Component: nw }, ow = go(() => import("./ReaderMarkdownPanel-EdKwwH6B.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), Kc = { id: "markdown", label: "Markdown", short: "MD", Icon: yu, needsJob: !0 };
function sw() {
  const e = tt(), t = e.activePanel === Kc.id;
  if (!Ac(t)) return null;
  const r = /* @__PURE__ */ g(po, { fallback: null, children: /* @__PURE__ */ g(ow, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? Po(r, e.panelHost) : r;
}
const aw = {
  id: "markdown",
  title: "Markdown",
  Component: sw,
  panels: [Kc]
}, qc = "reader-xref", oo = "data-xref", gn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, iw = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${gn})`), cw = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function so(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function lw(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function uw(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function dw(e, t, n) {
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
function fw(e, t, n) {
  return (e.find((o) => qe(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function hw(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const s = qe(r), a = uw(r);
    if (s === "formula") {
      for (const b of a.matchAll(cw)) {
        const y = so(b[1]);
        y && n({ key: `equation:${y}`, kind: "equation", label: y, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (s !== "text" && s !== "region") return;
    const i = iw.exec(a);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && a.length > 400) return;
    const l = lw(i[1]), u = so(i[2]), d = dw(e, o, l), f = [...d.map((b) => b.itemId), r.itemId], h = new Map(e.map((b, y) => [b.itemId, y]));
    f.sort((b, y) => (h.get(b) ?? 0) - (h.get(y) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: fw(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const mw = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${gn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${gn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${gn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${gn})\s*[）)]`, "g"), kind: () => "equation" }
];
function pw(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: s } of mw) {
    o.lastIndex = 0;
    for (const a of e.matchAll(o)) {
      const i = a.length > 2 ? a[1] : "", c = so(a[a.length - 1]), l = `${s(i)}:${c}`;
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
function gw(e, t) {
  return pw(e, t).map((n) => ({ start: n.start, end: n.end, className: qc, attrs: { [oo]: n.key } }));
}
const yw = { figure: "图", table: "表", equation: "式" };
function Sa(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${yw[e.kind]} ${e.label}`;
}
const Ta = { figure: "图", table: "表", formula: "公式", text: "文字" }, vt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function bw(e, t, n) {
  const r = ct(e, t, n), o = r ? lt(r, 1, 1) : null;
  if (!r || !o) return null;
  const s = ac({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: a, height: i } = r.pageSize;
  return { page: r.box.page, fraction: s, aspect: s.height * i / Math.max(1e-6, s.width * a) };
}
function ww(e, t, n) {
  let r = 0, o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = ct(u, t, n), f = d ? lt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), s = Math.min(s, f.top), a = Math.max(a, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = ac({ left: o, top: s, width: a - o, height: i - s });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function vw(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function kw(e, t) {
  const n = (o) => {
    const s = qe(o);
    return s === "figure" || s === "table" ? "visual" : s;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function Sw({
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
  const c = t.find((x) => x.itemId === e) ?? null, l = q(() => c ? kw(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = N(vt.indexOf(1)), h = vt[d], b = I(null), [y, m] = N(0);
  _e(() => {
    const x = b.current;
    if (!x) return;
    const T = () => m(x.clientWidth);
    T();
    const R = typeof ResizeObserver == "function" ? new ResizeObserver(T) : null;
    return R == null || R.observe(x), () => R == null ? void 0 : R.disconnect();
  }, []);
  const w = _((x) => {
    const T = l[u + x];
    T && a(T.itemId);
  }, [l, u, a]);
  D(() => {
    const x = (T) => {
      if (T.key === "Escape")
        T.preventDefault(), i();
      else if (T.key === "ArrowLeft")
        T.preventDefault(), w(-1);
      else if (T.key === "ArrowRight")
        T.preventDefault(), w(1);
      else if (T.key === "+" || T.key === "=")
        T.preventDefault(), f((R) => Math.min(vt.length - 1, R + 1));
      else if (T.key === "-" || T.key === "_")
        T.preventDefault(), f((R) => Math.max(0, R - 1));
      else if (T.key === "0")
        T.preventDefault(), f(vt.indexOf(1));
      else
        return;
      T.stopPropagation();
    };
    return window.addEventListener("keydown", x, !0), () => window.removeEventListener("keydown", x, !0);
  }, [i, w]), D(() => {
    const x = b.current;
    if (!x) return;
    const T = (R) => {
      !R.ctrlKey && !R.metaKey || (R.preventDefault(), f(($) => Math.max(0, Math.min(vt.length - 1, $ + (R.deltaY < 0 ? 1 : -1)))));
    };
    return x.addEventListener("wheel", T, { passive: !1 }), () => x.removeEventListener("wheel", T);
  }, []);
  const v = I(null);
  if (!c) return null;
  const p = qe(c), k = o.map((x) => ({
    pane: x,
    pdf: (x === "translated" && s ? r.source : r[x]) ?? null,
    where: bw(c, n, x)
  })).filter((x) => !!(x.pdf && x.where)), S = 16, P = typeof window > "u" ? 800 : window.innerHeight, E = Math.min(880, P * 0.9) - 56 - 32 - (k.length > 1 ? 26 : 0), A = k.length ? vw(Math.max(120, (y - S * (k.length - 1) - 32) / k.length), E, k.map((x) => x.where.aspect)) : 0, M = ((L = k[0]) == null ? void 0 : L.where.page) ?? c.source.page;
  return /* @__PURE__ */ C("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${Ta[p] ?? "这一块"}`, children: [
    /* @__PURE__ */ g("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ C("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ C("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ C("span", { className: "reader-zoom-title", children: [
          Ta[p] ?? "这一块",
          " · 第 ",
          M,
          " 页"
        ] }),
        /* @__PURE__ */ g("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ C("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ g(It, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => w(-1), children: /* @__PURE__ */ g(yo, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ g(It, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => w(1), children: /* @__PURE__ */ g(To, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ g(It, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((x) => Math.max(0, x - 1)), children: /* @__PURE__ */ g(gi, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ C(ne, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(vt.indexOf(1)), children: [
            Math.round(h * 100),
            "%"
          ] }),
          /* @__PURE__ */ g(It, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === vt.length - 1, onClick: () => f((x) => Math.min(vt.length - 1, x + 1)), children: /* @__PURE__ */ g(yi, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ g(It, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ g(bt, { size: 16, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ g(
        "div",
        {
          ref: b,
          className: "reader-zoom-body",
          onPointerDown: (x) => {
            const T = b.current;
            !T || x.button !== 0 || (v.current = { x: x.clientX, y: x.clientY, left: T.scrollLeft, top: T.scrollTop }, T.setPointerCapture(x.pointerId));
          },
          onPointerMove: (x) => {
            const T = b.current, R = v.current;
            !T || !R || (T.scrollLeft = R.left - (x.clientX - R.x), T.scrollTop = R.top - (x.clientY - R.y));
          },
          onPointerUp: () => {
            v.current = null;
          },
          children: k.length && y ? /* @__PURE__ */ g("div", { className: "reader-zoom-columns", style: { gap: S }, children: k.map(({ pane: x, pdf: T, where: R }) => /* @__PURE__ */ C("figure", { className: "reader-zoom-column", children: [
            k.length > 1 ? /* @__PURE__ */ g("figcaption", { children: x === "source" ? "原文" : "译文" }) : null,
            x === "translated" && s ? /* @__PURE__ */ g(Vc, { layout: s, pdf: T, where: R, cssWidth: A * h }) : /* @__PURE__ */ g(
              _n,
              {
                className: "reader-zoom-canvas",
                pdf: T,
                page: R.page,
                region: R.fraction,
                cssWidth: A * h,
                label: `${x === "source" ? "原文" : "译文"}第 ${R.page} 页`
              }
            )
          ] }, x)) }) : /* @__PURE__ */ g("p", { className: "reader-zoom-empty", children: y ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Vc({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, s = r / Math.max(1e-6, n.fraction.width), a = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ C("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ g(_n, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ g(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * s, top: -n.fraction.top * a, width: s, height: a },
        children: /* @__PURE__ */ g(
          Oo,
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
const Tw = 380, Ew = 320, zt = 8;
function xw(e, t, n) {
  const r = Math.max(zt, Math.min(e.left, n.width - t.width - zt)), o = e.bottom + zt, s = o + t.height <= n.height - zt ? o : Math.max(zt, e.top - zt - t.height);
  return { left: r, top: s };
}
function Pw({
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
    const b = h === "translated" && !r.translated ? o : null, y = b ? r.source : r[h], m = y ? ww(s, n, h) : null;
    if (y && m) {
      i = { pdf: y, where: m, layout: b };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(Tw, Ew / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = xw(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ C("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ C("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ g("span", { children: Sa(e.target) }),
      /* @__PURE__ */ C("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ g(Vc, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ g(_n, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: Sa(e.target) })
  ] });
}
const Mw = 250;
function Rw(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function Iw(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1), a = n === "back" ? { back: s, forward: [...e.forward, t] } : { back: [...e.back, t], forward: s };
  return { to: o, history: a };
}
function Aw({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, s] = N(null), [a, i] = N({ back: [], forward: [] }), c = I(a);
  c.current = a;
  const l = I(null), u = I({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = _(() => {
    const { shellEl: h, primaryPane: b } = u.current;
    return Kt(h, b);
  }, []);
  D(() => {
    if (!e) return;
    const h = (p) => {
      var k, S;
      return (S = (k = p.target) == null ? void 0 : k.closest) == null ? void 0 : S.call(k, `.${qc}`);
    }, b = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, y = (p) => {
      var E;
      const k = h(p);
      if (!k) return;
      const S = u.current.index.get(k.getAttribute(oo) || "");
      if (!S) return;
      const P = ((E = k.closest("[data-reader-pane]")) == null ? void 0 : E.getAttribute("data-reader-pane")) || u.current.primaryPane;
      b(), l.current = window.setTimeout(() => {
        const A = k.getBoundingClientRect();
        s({ target: S, pane: P, anchor: { left: A.left, top: A.top, right: A.right, bottom: A.bottom } });
      }, Mw);
    }, m = (p) => {
      const k = h(p);
      !k || k.contains(p.relatedTarget) || (b(), s(null));
    }, w = (p) => {
      var A, M;
      const k = h(p);
      if (!k || p.button !== 0 || p.metaKey || p.ctrlKey || p.shiftKey || `${((A = window.getSelection) == null ? void 0 : A.call(window)) || ""}`.trim()) return;
      const S = u.current.index.get(k.getAttribute(oo) || "");
      if (!S) return;
      p.preventDefault(), p.stopPropagation(), b(), s(null);
      const P = ((M = k.closest("[data-reader-pane]")) == null ? void 0 : M.getAttribute("data-reader-pane")) || u.current.primaryPane, E = d();
      E && i((L) => Rw(L, E)), u.current.follow(S, P);
    }, v = () => {
      b(), s(null);
    };
    return e.addEventListener("pointerover", y), e.addEventListener("pointerout", m), e.addEventListener("click", w, !0), e.addEventListener("scroll", v, { passive: !0 }), () => {
      b(), e.removeEventListener("pointerover", y), e.removeEventListener("pointerout", m), e.removeEventListener("click", w, !0), e.removeEventListener("scroll", v);
    };
  }, [e, d]);
  const f = _((h) => {
    const b = d();
    if (!b) return !1;
    const y = Iw(c.current, b, h);
    if (!y) return !1;
    const { shellEl: m, primaryPane: w } = u.current;
    return At(m, y.to, "auto", w) ? (i(y.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: _(() => s(null), []),
    canGoBack: a.back.length > 0,
    backPage: a.back.length ? a.back[a.back.length - 1].page : null,
    goBack: _(() => f("back"), [f])
  };
}
const Nw = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function _w() {
  const e = tt(), t = q(() => hw(e.regions), [e.regions]), { jumpToBlock: n } = e, r = _((a, i) => n(a.itemId, i, "引用"), [n]), o = Aw({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), s = q(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (a) => gw(a, t) : void 0,
    shortcuts: Nw
  }), [t]);
  return Mt(s), /* @__PURE__ */ C(Ee, { children: [
    o.preview ? /* @__PURE__ */ g(Pw, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ C(ne, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ g(bu, { size: 14, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const Lw = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: _w }, Ea = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), Xc = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, Cw = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function $w(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function Pr([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function Qe(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, s = { ...o.items };
  for (const a of n) s[a] = r(s[a] ?? $w(a));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: s } } };
}
function st(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function xa(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function Dw(e) {
  return e.role === "reviewer" ? `审校${Pr(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${Pr(e.range)}` : `翻译${Pr(e.range)}`;
}
function Ow(e, t) {
  var a, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], s = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = s.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...s,
        pages: { ...s.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${Xc[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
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
      return Qe({ ...s, batches: { ...s.batches, [t.batch_id]: l }, stage: Dw(l) }, r, o, (h) => st(
        h,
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
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = Qe(s, r, o, (u) => st(u, n, `${Cw[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = Qe(s, r, o.slice(0, 1), (l) => st(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? xa(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = Qe(s, r, o.slice(0, 1), (l) => st(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? xa(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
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
function Fw(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function zw(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const Bw = Xc, Hw = 1800;
function Uw() {
  let e = Ea, t = [];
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
      a && t.push(s), e = Ow(e, s), o();
    },
    finish() {
      e = Fw(e), o();
    },
    reset(s = !0) {
      e = Ea, s || (t = []), o();
    },
    recorded: () => t
  };
}
function jw(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let s = 0;
  return r.forEach((a, i) => {
    const c = i ? Math.min(Math.max(a.ts - r[i - 1].ts, 0), Hw) : 0;
    s += c / t, o.push(setTimeout(() => e.push(a, !1), s));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, s + 200)), () => o.forEach(clearTimeout);
}
function Jc(e, t) {
  return $t(e.subscribe, () => e.get().pages[t]);
}
function Ww(e) {
  return $t(e.subscribe, e.get);
}
function Kw({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = q(() => Uw(), [r]), s = $t(o.subscribe, () => o.get().started), [a, i] = N(!0), [c, l] = N(/* @__PURE__ */ new Map()), [u, d] = N(!1), f = I(null), [h, b] = N("");
  D(() => {
    n && b(r);
  }, [n, r]);
  const y = h === r;
  D(() => {
    if (!e || !t || !y) return;
    const w = new AbortController();
    return e.stream(t, { signal: w.signal, onEvent: (v) => o.push(v) }).then(() => {
      w.signal.aborted || o.finish();
    }, () => {
    }), () => w.abort();
  }, [e, t, y, o]), D(() => {
    if (!s || !t) return;
    const w = Si();
    if (!w) return;
    const v = new AbortController();
    return w.fetchLayout(t, { signal: v.signal }).then(
      (p) => l(new Map(p.pages.map((k) => [k.page_idx, k]))),
      () => {
      }
    ), () => v.abort();
  }, [s, t]), D(() => () => {
    var w;
    return (w = f.current) == null ? void 0 : w.call(f);
  }, [o]);
  const m = _((w) => {
    var v;
    (v = f.current) == null || v.call(f), i(!0), d(!0), f.current = jw(o, w, () => d(!1));
  }, [o]);
  return { store: o, started: s, shown: a, setShown: i, layout: c, replaying: u, replay: m };
}
const qw = 58;
function Vw(e) {
  const [t, n] = N(null);
  return _e(() => {
    if (!e) return;
    const r = () => {
      const s = e.getBoundingClientRect();
      n({ top: s.top + qw, left: s.left + s.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function Xw({ trace: e, shellEl: t, total: n }) {
  const r = Ww(e.store), o = Vw(t), [s, a] = N(0);
  if (D(() => {
    r.counts.terms && a((h) => h + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const h of Object.values(r.pages))
    for (const b of Object.values(h.items)) (b.status === "done" || b.status === "skipped" || b.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return Po(
    /* @__PURE__ */ C(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: { top: o.top, left: o.left },
        children: [
          /* @__PURE__ */ C("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ g("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ g("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ g("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ g("span", { style: { width: `${c}%` } }) }),
            /* @__PURE__ */ C("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              l
            ] }, `terms-${s}`),
            /* @__PURE__ */ C("span", { className: "reader-trace-count", "data-kind": "edit", title: "审校改了几处", children: [
              "改 ",
              u
            ] }),
            d ? /* @__PURE__ */ C("span", { className: "reader-trace-count", "data-kind": "doubt", title: "拿不准的段", children: [
              "拿不准 ",
              d
            ] }) : null,
            f ? /* @__PURE__ */ C("span", { className: "reader-trace-count", "data-kind": "retry", title: "重交了几次", children: [
              "重交 ",
              f
            ] }) : null,
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ C(Ee, { children: [
              /* @__PURE__ */ C(ne, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ g(wu, { size: 12, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ g(ne, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ g(ne, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ g(bt, { size: 13, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ g("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const Jw = 45, Yw = 0.9;
function Gw() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function Zw(e, t = !0) {
  const n = [...e], r = !t || Gw() || typeof requestAnimationFrame != "function", [o, s] = N(r ? n.length : 0), a = I(e), i = I(o);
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
      const b = c - i.current, y = Math.max(Jw, b / Yw);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(y * h))), s(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : s(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const Pa = {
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
function Qw(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function ev({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = Zw(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const s = e.draft.indexOf(n.after);
    return /* @__PURE__ */ C("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, s),
      /* @__PURE__ */ g("del", { children: n.before }),
      /* @__PURE__ */ g("ins", { children: n.after }),
      e.draft.slice(s + n.after.length),
      /* @__PURE__ */ g("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ C("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ g("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function tv({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ C("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ C("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ g("span", { children: "这一段的经历" }),
      /* @__PURE__ */ g(ne, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ g(bt, { size: 13, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ g("ol", { className: "reader-trace-timeline", children: e.history.map((o, s) => /* @__PURE__ */ C("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ g("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ g("span", { children: o.text })
    ] }, s)) })
  ] });
}
function nv({ store: e, pageIdx: t }) {
  const n = Jc(e, t);
  if (!n) return null;
  const { done: r, active: o } = zw(n), s = ["ocr", "translate", "review", "render"], a = r === 4 ? "这一页翻完了" : o ? `这一页正在${Bw[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ C("div", { className: "reader-trace-ring", title: a, "aria-label": a, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ g("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: s.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ g("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ g("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function rv({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [s, a, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: s * n, top: a * n, width: (i - s) * n, height: (c - a) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ C("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && Qw(t) ? /* @__PURE__ */ g(ev, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ g(ne, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${Pa.skipped} · ${t.note}` : Pa[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ g("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ g(tv, { item: t, onClose: () => o(null) }) : null
  ] });
}
function ov({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, s = Jc(e, o), [a, i] = N(null), c = I(e.get().fxSeq);
  if (D(() => {
    if (!a) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [a]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ C("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ g(rv, { block: d, item: s == null ? void 0 : s.items[d.item_id], scale: l, open: a === d.item_id, onOpen: i }, d.item_id)),
    ((s == null ? void 0 : s.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ g("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ g(nv, { store: e, pageIdx: o })
  ] });
}
function sv() {
  const e = tt(), t = q(() => {
    try {
      return et().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = Kw({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: s, setShown: a, layout: i } = n, c = q(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = q(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: s ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: vu,
      place: "bottom",
      pressed: s,
      onClick: () => a((u) => !u)
    }],
    pageLayer: s ? ({ page: u, width: d, pane: f, active: h }) => f === "source" && h ? /* @__PURE__ */ g(ov, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, s, a, r, i]);
  return Mt(l), o && s ? /* @__PURE__ */ g(Xw, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const av = { id: "translation-trace", title: "翻译过程", Component: sv }, hr = [rw, aw, ab, pb, Lw, $b, tb, av, Ub];
function Xo(e = hr) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: s, needsJob: a }) => ({ id: n, label: r, short: o, Icon: s, needsJob: a })));
}
function iv(e, t = hr) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function cv(e) {
  const t = ut(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ g(Ee, { children: (e.tabs ?? Xo()).map(({ id: a, label: i, Icon: c, needsJob: l }) => {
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
function lv(e) {
  const t = ut(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, s = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = Xo().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
    key: c,
    label: l,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === c,
    badge: r == null ? void 0 : r[c],
    onClick: () => s(c)
  }));
  return n ? /* @__PURE__ */ C("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ g("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: h, onClick: b }) => /* @__PURE__ */ C(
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
          /* @__PURE__ */ g(u, { size: 15, strokeWidth: 2.15, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { className: "reader-assistant-dock-tab-label", children: l }),
          h ? /* @__PURE__ */ g("span", { className: "reader-assistant-dock-badge", children: h }) : null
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
function uv(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function dv(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function fv(e) {
  return e / 100 * window.innerHeight;
}
function hv(e) {
  return e / 100 * window.innerWidth;
}
function mv(e) {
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
  const [o, s] = mv(n);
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
      r = dv(t, o);
      break;
    }
    case "em": {
      r = uv(t, o);
      break;
    }
    case "vh": {
      r = fv(o);
      break;
    }
    case "vw": {
      r = hv(o);
      break;
    }
  }
  return r;
}
function He(e) {
  return parseFloat(e.toFixed(3));
}
function Gt({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function ao(e) {
  const { panels: t } = e, n = Gt({ group: e });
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
      a = He(u / n * 100);
    }
    let i;
    if (s.defaultSize !== void 0) {
      const u = yn({
        groupSize: n,
        panelElement: o,
        styleProp: s.defaultSize
      });
      i = He(u / n * 100);
    }
    let c = 0;
    if (s.minSize !== void 0) {
      const u = yn({
        groupSize: n,
        panelElement: o,
        styleProp: s.minSize
      });
      c = He(u / n * 100);
    }
    let l = 100;
    if (s.maxSize !== void 0) {
      const u = yn({
        groupSize: n,
        panelElement: o,
        styleProp: s.maxSize
      });
      l = He(u / n * 100);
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
function Te(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function io(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? pv : gv
  );
}
function pv(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function gv(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Yc(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function Gc(e, t) {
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
function yv({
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
    const { x: i, y: c } = Gc(r, a), l = e === "horizontal" ? i : c;
    l < s && (s = l, o = a);
  }
  return Te(o, "No rect found"), o;
}
let Kn;
function bv() {
  return Kn === void 0 && (typeof matchMedia == "function" ? Kn = !!matchMedia("(pointer:coarse)").matches : Kn = !1), Kn;
}
function Zc(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, s = io(
    n,
    Array.from(t.children).filter(Yc).map((b) => ({ element: b }))
  ).map(({ element: b }) => b), a = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, h = [];
  {
    let b = -1;
    for (const y of s)
      y.hasAttribute("data-panel") && (b++, y.hasAttribute("data-disabled") || (d++, l === -1 && (l = b), u = b));
  }
  if (d > 1) {
    let b = -1;
    for (const y of s)
      if (y.hasAttribute("data-panel")) {
        b++;
        const m = r.find(
          (w) => w.element === y
        );
        if (m) {
          if (f) {
            const w = f.element.getBoundingClientRect(), v = y.getBoundingClientRect();
            let p;
            if (c) {
              const k = n === "horizontal" ? new DOMRect(
                w.right,
                w.top,
                0,
                w.height
              ) : new DOMRect(
                w.left,
                w.bottom,
                w.width,
                0
              ), S = n === "horizontal" ? new DOMRect(v.left, v.top, 0, v.height) : new DOMRect(v.left, v.top, v.width, 0);
              switch (h.length) {
                case 0: {
                  p = [
                    k,
                    S
                  ];
                  break;
                }
                case 1: {
                  const P = h[0], E = yv({
                    orientation: n,
                    rects: [w, v],
                    targetRect: P.element.getBoundingClientRect()
                  });
                  p = [
                    P,
                    E === w ? S : k
                  ];
                  break;
                }
                default: {
                  p = h;
                  break;
                }
              }
            } else
              h.length ? p = h : p = [
                n === "horizontal" ? new DOMRect(
                  w.right,
                  v.top,
                  v.left - w.right,
                  v.height
                ) : new DOMRect(
                  v.left,
                  w.bottom,
                  v.width,
                  v.top - w.bottom
                )
              ];
            for (const k of p) {
              let S = "width" in k ? k : k.element.getBoundingClientRect();
              const P = bv() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (S.width < P) {
                const A = P - S.width;
                S = new DOMRect(
                  S.x - A / 2,
                  S.y,
                  S.width + A,
                  S.height
                );
              }
              if (S.height < P) {
                const A = P - S.height;
                S = new DOMRect(
                  S.x,
                  S.y - A / 2,
                  S.width,
                  S.height + A
                );
              }
              const E = b <= l || b > u;
              !i && !E && a.push({
                group: e,
                groupSize: Gt({ group: e }),
                panels: [f, m],
                separator: "width" in k ? void 0 : k,
                rect: S
              }), i = !1;
            }
          }
          c = !1, f = m, h = [];
        }
      } else if (y.hasAttribute("data-separator")) {
        y.ariaDisabled !== null && (i = !0);
        const m = o.find(
          (w) => w.element === y
        );
        m ? h.push(m) : (f = void 0, h = []);
      } else
        c = !0;
  }
  return a;
}
var St;
class Qc {
  constructor() {
    ms(this, St, {});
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
    ps(this, St, {});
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
let Vt = {
  cursorFlags: 0,
  state: "inactive"
};
const Jo = new Qc();
function _t() {
  return Vt;
}
function wv(e) {
  return Jo.addListener("change", e);
}
function vv(e) {
  const t = Vt, n = { ...Vt };
  n.cursorFlags = e, Vt = n, Jo.emit("change", {
    prev: t,
    next: n
  });
}
function Xt(e) {
  const t = Vt;
  Vt = e, Jo.emit("change", {
    prev: t,
    next: e
  });
}
const kv = (e) => e, Mr = () => {
}, el = 1, tl = 2, nl = 4, rl = 8, Ma = 3, Ra = 12;
let qn;
function Ia() {
  return qn === void 0 && (qn = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (qn = !0)), qn;
}
function Sv({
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
        if (e && Ia()) {
          const s = (e & el) !== 0, a = (e & tl) !== 0, i = (e & nl) !== 0, c = (e & rl) !== 0;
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
    return Ia() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const Aa = /* @__PURE__ */ new WeakMap();
function Yo(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = Aa.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = _t();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = Sv({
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
  Aa.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let it = /* @__PURE__ */ new Map();
const ol = new Qc();
function Tv(e) {
  it = new Map(it), it.delete(e);
}
function Na(e, t) {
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
function Dt() {
  return it;
}
function Go(e, t) {
  return ol.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function yt(e, t, n) {
  const r = it.get(e);
  it = new Map(it), it.set(e, t), ol.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function sl(e) {
  const t = _t();
  let n = !1;
  switch (t.state) {
    case "active":
      Xt({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (Yo(e), n = !0, t.hitRegions.forEach((r) => {
        const o = Et(r.group.id, !0);
        yt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function _a(e) {
  e.defaultPrevented || sl(e.currentTarget);
}
function Ev(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const s of t) {
    const a = Gc(n, s.rect);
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
function xv(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function Pv(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: $a(e),
    b: $a(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Te(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Ca(La(n.a)),
    b: Ca(La(n.b))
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
const Mv = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function Rv(e) {
  const t = getComputedStyle(al(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function Iv(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || Rv(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || Mv.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function La(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Te(n, "Missing node"), Iv(n)) return n;
  }
  return null;
}
function Ca(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function $a(e) {
  const t = [];
  for (; e; )
    t.push(e), e = al(e);
  return t;
}
function al(e) {
  const { parentNode: t } = e;
  return xv(t) ? t.host : t;
}
function Av(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function Nv({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Yc(n) || n.contains(e) || e.contains(n))
    return !0;
  if (Pv(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (Av(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function Zo(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const s = Zc(o), a = Ev(o.orientation, s, {
      x: e.clientX,
      y: e.clientY
    });
    a && a.distance.x <= 0 && a.distance.y <= 0 && Nv({
      groupElement: o.element,
      hitRegion: a.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(a.hitRegion);
  }), n;
}
function _v(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function De(e, t, n = 0) {
  return Math.abs(He(e) - He(t)) <= n;
}
function at(e, t) {
  return De(e, t) ? 0 : e > t ? 1 : -1;
}
function jt({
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
  return r = Math.min(i, r), r = He(r), r;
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
  Te(u != null, "Invalid first pivot index"), Te(d != null, "Invalid second pivot index");
  let f = 0;
  switch (s) {
    case "keyboard": {
      {
        const y = e < 0 ? d : u, m = n[y];
        Te(
          m,
          `Panel constraints not found for index ${y}`
        );
        const {
          collapsedSize: w = 0,
          collapsible: v,
          minSize: p = 0
        } = m;
        if (v) {
          const k = i[y];
          if (Te(
            k != null,
            `Previous layout not found for panel index ${y}`
          ), De(k, w)) {
            const S = p - k;
            at(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      {
        const y = e < 0 ? u : d, m = n[y];
        Te(
          m,
          `No panel constraints found for index ${y}`
        );
        const {
          collapsedSize: w = 0,
          collapsible: v,
          minSize: p = 0
        } = m;
        if (v) {
          const k = i[y];
          if (Te(
            k != null,
            `Previous layout not found for panel index ${y}`
          ), De(k, p)) {
            const S = k - w;
            at(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      break;
    }
    default: {
      const y = e < 0 ? d : u, m = n[y];
      Te(
        m,
        `Panel constraints not found for index ${y}`
      );
      const w = i[y], { collapsible: v, collapsedSize: p, minSize: k } = m;
      if (v && at(w, k) < 0)
        if (e > 0) {
          const S = k - p, P = S / 2, E = w + e;
          at(E, k) < 0 && (e = at(e, P) <= 0 ? 0 : S);
        } else {
          const S = k - p, P = 100 - S / 2, E = w - e;
          at(E, k) < 0 && (e = at(100 + e, P) > 0 ? 0 : -S);
        }
      break;
    }
  }
  {
    const y = e < 0 ? 1 : -1;
    let m = e < 0 ? d : u, w = 0;
    for (; ; ) {
      const p = i[m];
      Te(
        p != null,
        `Previous layout not found for panel index ${m}`
      );
      const k = jt({
        overrideDisabledPanels: a,
        panelConstraints: n[m],
        prevSize: p,
        size: 100
      }) - p;
      if (w += k, m += y, m < 0 || m >= n.length)
        break;
    }
    const v = Math.min(Math.abs(e), Math.abs(w));
    e = e < 0 ? 0 - v : v;
  }
  {
    let y = e < 0 ? u : d;
    for (; y >= 0 && y < n.length; ) {
      const m = Math.abs(e) - Math.abs(f), w = i[y];
      Te(
        w != null,
        `Previous layout not found for panel index ${y}`
      );
      const v = w - m, p = jt({
        overrideDisabledPanels: a,
        panelConstraints: n[y],
        prevSize: w,
        size: v
      });
      if (!De(w, p) && (f += w - p, l[y] = p, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? y-- : y++;
    }
  }
  if (_v(c, l))
    return o;
  {
    const y = e < 0 ? d : u, m = i[y];
    Te(
      m != null,
      `Previous layout not found for panel index ${y}`
    );
    const w = m + f, v = jt({
      overrideDisabledPanels: a,
      panelConstraints: n[y],
      prevSize: m,
      size: w
    });
    if (l[y] = v, !De(v, w)) {
      let p = w - v, k = e < 0 ? d : u;
      for (; k >= 0 && k < n.length; ) {
        const S = l[k];
        Te(
          S != null,
          `Previous layout not found for panel index ${k}`
        );
        const P = S + p, E = jt({
          overrideDisabledPanels: a,
          panelConstraints: n[k],
          prevSize: S,
          size: P
        });
        if (De(S, E) || (p -= E - S, l[k] = E), De(p, 0))
          break;
        e > 0 ? k-- : k++;
      }
    }
  }
  const h = Object.values(l).reduce(
    (y, m) => m + y,
    0
  );
  if (!De(h, 100, 0.1))
    return o;
  const b = Object.keys(o);
  return l.reduce((y, m, w) => (y[b[w]] = m, y), {});
}
function Lt(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || at(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function Ct({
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
      Te(c != null, `No layout data found for index ${i}`);
      const l = 100 / o * c;
      r[i] = l;
    }
  let s = 0;
  for (let i = 0; i < t.length; i++) {
    const c = n[i];
    Te(c != null, `No layout data found for index ${i}`);
    const l = r[i];
    Te(l != null, `No layout data found for index ${i}`);
    const u = jt({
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
      Te(c != null, `No layout data found for index ${i}`);
      const l = c + s, u = jt({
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
function il({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const c = Dt();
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
    const f = s(), h = l.findIndex((m) => m.id === t), b = h === 0, y = h === l.length - 1;
    if (y && c < f && (b || l.slice(0, h).every((m, w) => {
      const v = d[w];
      return (v == null ? void 0 : v.collapsible) && De(v.collapsedSize, u[v.panelId]);
    }))) {
      const m = l.slice(0, h).reduce((w, v) => w + u[v.id], 0);
      return {
        ...u,
        [t]: He(100 - m)
      };
    }
    return Mn({
      delta: y ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: y ? [h - 1, h] : [h, h + 1],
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
      separatorToPanels: y
    } = n(), m = a({
      nextSize: c,
      panels: f.panels,
      prevLayout: b,
      derivedPanelConstraints: d
    }), w = Ct({
      layout: m,
      panelConstraints: d
    });
    Lt(b, w) || yt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: h,
      layout: w,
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
      return c && De(l, u);
    },
    resize: (c) => {
      const { group: l } = n(), { element: u } = o(), d = Gt({ group: l }), f = yn({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), h = He(f / d * 100);
      i(h);
    }
  };
}
function Da(e) {
  if (e.defaultPrevented)
    return;
  const t = Dt();
  Zo(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, s = il({
          groupId: n.group.id,
          panelId: r.id
        });
        s && o !== void 0 && (s.resize(o), e.preventDefault());
      }
    }
  });
}
function Yn(e) {
  const t = Dt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function cl({
  groupId: e
}) {
  const t = () => {
    const n = Dt();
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
      } = t(), l = Ct({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (Lt(i, l) || yt(s, {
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
  const n = Yn(e), r = Et(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  Te(o, "Matching separator not found");
  const s = r.separatorToPanels.get(o);
  Te(s, "Matching panels not found");
  const a = s.map((u) => n.panels.indexOf(u)), i = cl({ groupId: n.id }).getLayout(), c = Mn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: a,
    prevLayout: i,
    trigger: "keyboard"
  }), l = Ct({
    layout: c,
    panelConstraints: r.derivedPanelConstraints
  });
  Lt(i, l) || yt(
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
function Oa(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = Yn(t);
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
        const r = Yn(t), o = Et(r.id, !0), { derivedPanelConstraints: s, layout: a, separatorToPanels: i } = o, c = r.separators.find(
          (f) => f.element === t
        );
        Te(c, "Matching separator not found");
        const l = i.get(c);
        Te(l, "Matching panels not found");
        const u = l[0], d = s.find(
          (f) => f.panelId === u.id
        );
        if (Te(d, "Panel metadata not found"), d.collapsible) {
          const f = a[u.id], h = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          Rt(t, h - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = Yn(t).separators.map(
          (a) => a.element
        ), o = Array.from(r).findIndex(
          (a) => a === e.currentTarget
        );
        Te(o !== null, "Index not found");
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
function Fa(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Dt(), n = Zo(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((s) => {
    s.separator && (o || (o = !0, s.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const a = t.get(s.group);
    a && r.set(s.group, a.layout);
  }), Xt({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function ll({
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
    let y = 0;
    s ? f === "horizontal" ? y = (t.clientX - s.x) / d * 100 : y = (t.clientY - s.y) / d * 100 : f === "horizontal" ? y = t.clientX < 0 ? -100 : 100 : y = t.clientY < 0 ? -100 : 100;
    const m = r.get(u), w = o.get(u);
    if (!m || !w)
      return;
    const {
      defaultLayoutDeferred: v,
      derivedPanelConstraints: p,
      groupSize: k,
      layout: S,
      separatorToPanels: P
    } = w;
    if (p && S && P) {
      const E = Mn({
        delta: y,
        initialLayout: m,
        panelConstraints: p,
        pivotIndices: l.panels.map((A) => h.indexOf(A)),
        prevLayout: S,
        trigger: "mouse-or-touch"
      });
      if (Lt(E, S)) {
        if (y !== 0 && !b)
          switch (f) {
            case "horizontal": {
              i |= y < 0 ? el : tl;
              break;
            }
            case "vertical": {
              i |= y < 0 ? nl : rl;
              break;
            }
          }
      } else
        yt(l.group, {
          defaultLayoutDeferred: v,
          derivedPanelConstraints: p,
          groupSize: k,
          layout: E,
          separatorToPanels: P
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= a & Ma : c |= i & Ma, t.movementY === 0 ? c |= a & Ra : c |= i & Ra, vv(c), Yo(e);
}
function za(e) {
  const t = Dt(), n = _t();
  switch (n.state) {
    case "active":
      ll({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Ba(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = _t(), n = Dt();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        Xt({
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
      ll({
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
      const s = Zo(e, n);
      s.length === 0 ? t.state !== "inactive" && Xt({
        cursorFlags: 0,
        state: "inactive"
      }) : Xt({
        cursorFlags: 0,
        hitRegions: s,
        state: "hover"
      }), Yo(e.currentTarget);
      break;
    }
  }
}
function Ha(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (_t().state) {
      case "hover":
        Xt({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function Ua(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || sl(e.currentTarget) && e.preventDefault();
}
function ja(e) {
  let t = 0, n = 0;
  const r = {};
  for (const s of e)
    if (s.defaultSize !== void 0) {
      t++;
      const a = He(s.defaultSize);
      n += a, r[s.panelId] = a;
    } else
      r[s.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const s = He((100 - n) / o);
    for (const a of e)
      a.defaultSize === void 0 && (r[a.panelId] = s);
  }
  return r;
}
function Lv(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((c) => c.element === t);
  if (!r || !r.onResize)
    return;
  const o = Gt({ group: e }), s = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, a = r.mutableValues.prevSize, i = {
    asPercentage: He(s / o * 100),
    inPixels: s
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, a);
}
function Cv(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function $v({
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
        const h = f / 100 * n, b = He(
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
      u[d] = He(
        f / s * l
      );
    }
  else {
    const d = He(
      l / c.length
    );
    for (const f of c)
      u[f] = d;
  }
  return u;
}
function Dv(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Bt = /* @__PURE__ */ new Map();
function Ov(e) {
  let t = !0;
  Te(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = new n((b) => {
    for (const y of b) {
      const { borderBoxSize: m, target: w } = y;
      if (w === e.element) {
        if (t) {
          const v = Gt({ group: e });
          if (v === 0)
            return;
          const p = Et(e.id);
          if (!p)
            return;
          const k = ao(e), S = p.defaultLayoutDeferred ? ja(k) : p.layout, P = $v({
            group: e,
            nextGroupSize: v,
            prevGroupSize: p.groupSize,
            prevLayout: S
          }), E = Ct({
            layout: P,
            panelConstraints: k
          });
          if (!p.defaultLayoutDeferred && Lt(p.layout, E) && Cv(
            p.derivedPanelConstraints,
            k
          ) && p.groupSize === v)
            return;
          yt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: k,
            groupSize: v,
            layout: E,
            separatorToPanels: p.separatorToPanels
          });
        }
      } else
        Lv(e, w, m);
    }
  });
  s.observe(e.element), e.panels.forEach((b) => {
    Te(
      !r.has(b.id),
      `Panel ids must be unique; id "${b.id}" was used more than once`
    ), r.add(b.id), b.onResize && s.observe(b.element);
  });
  const a = Gt({ group: e }), i = ao(e), c = e.panels.map(({ id: b }) => b).join(",");
  let l = e.mutableState.defaultLayout;
  l && (Dv(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? ja(i), d = Ct({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Bt.set(
    f,
    (Bt.get(f) ?? 0) + 1
  );
  const h = /* @__PURE__ */ new Map();
  return Zc(e).forEach((b) => {
    b.separator && h.set(b.separator, b.panels);
  }), yt(e, {
    defaultLayoutDeferred: a === 0,
    derivedPanelConstraints: i,
    groupSize: a,
    layout: d,
    separatorToPanels: h
  }), e.separators.forEach((b) => {
    Te(
      !o.has(b.id),
      `Separator ids must be unique; id "${b.id}" was used more than once`
    ), o.add(b.id), b.element.addEventListener("keydown", Oa);
  }), Bt.get(f) === 1 && (f.addEventListener("contextmenu", _a, !0), f.addEventListener("dblclick", Da, !0), f.addEventListener("pointerdown", Fa, !0), f.addEventListener("pointerleave", za), f.addEventListener("pointermove", Ba), f.addEventListener("pointerout", Ha), f.addEventListener("pointerup", Ua, !0)), function() {
    t = !1, Bt.set(
      f,
      Math.max(0, (Bt.get(f) ?? 0) - 1)
    ), Tv(e), e.separators.forEach((b) => {
      b.element.removeEventListener("keydown", Oa);
    }), Bt.get(f) || (f.removeEventListener(
      "contextmenu",
      _a,
      !0
    ), f.removeEventListener(
      "dblclick",
      Da,
      !0
    ), f.removeEventListener(
      "pointerdown",
      Fa,
      !0
    ), f.removeEventListener("pointerleave", za), f.removeEventListener("pointermove", Ba), f.removeEventListener("pointerout", Ha), f.removeEventListener("pointerup", Ua, !0)), s.disconnect();
  };
}
function Fv() {
  const [e, t] = N({}), n = _(() => t({}), []);
  return [e, n];
}
function Qo(e) {
  const t = ii();
  return `${e ?? t}`;
}
const Ot = typeof window < "u" ? _e : D;
function kn(e) {
  const t = I(e);
  return Ot(() => {
    t.current = e;
  }, [e]), _(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function es(...e) {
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
function ts(e) {
  const t = I({ ...e });
  return Ot(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const ul = Qt(null);
function zv(e, t) {
  const n = I({
    getLayout: () => ({}),
    setLayout: kv
  });
  mo(t, () => n.current, []), Ot(() => {
    Object.assign(
      n.current,
      cl({ groupId: e })
    );
  });
}
function dl({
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
  const b = I({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), y = kn((x) => {
    Lt(b.current.onLayoutChange, x) || (b.current.onLayoutChange = x, c == null || c(x));
  }), m = kn(
    (x, T) => {
      Lt(b.current.onLayoutChanged, x) || (b.current.onLayoutChanged = x, l == null || l(x, { isUserInteraction: T }));
    }
  ), w = Qo(i), v = I(null), [p, k] = Fv(), S = I({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), P = es(v, s);
  zv(w, a);
  const E = kn(
    (x, T) => {
      const R = _t(), $ = Na(x), O = Et(x);
      if (O) {
        let W = !1;
        switch (R.state) {
          case "active": {
            W = R.hitRegions.some(
              (ae) => ae.group === $
            );
            break;
          }
        }
        return {
          flexGrow: O.layout[T] ?? 1,
          pointerEvents: W ? "none" : void 0
        };
      }
      if (n != null && n[T])
        return {
          flexGrow: n == null ? void 0 : n[T]
        };
    }
  ), A = ts({
    defaultLayout: n,
    disableCursor: r
  }), M = q(
    () => ({
      get disableCursor() {
        return !!A.disableCursor;
      },
      getPanelStyles: E,
      id: w,
      orientation: u,
      registerPanel: (x) => {
        const T = S.current;
        return T.panels = io(u, [
          ...T.panels,
          x
        ]), k(), () => {
          T.panels = T.panels.filter(
            (R) => R !== x
          ), k();
        };
      },
      registerSeparator: (x) => {
        const T = S.current;
        return T.separators = io(u, [
          ...T.separators,
          x
        ]), k(), () => {
          T.separators = T.separators.filter(
            (R) => R !== x
          ), k();
        };
      },
      updatePanelProps: (x, { disabled: T }) => {
        const R = S.current.panels.find(
          (W) => W.id === x
        );
        R && (R.panelConstraints.disabled = T);
        const $ = Na(w), O = Et(w);
        $ && O && yt($, {
          ...O,
          derivedPanelConstraints: ao($)
        });
      },
      updateSeparatorProps: (x, {
        disabled: T,
        disableDoubleClick: R
      }) => {
        const $ = S.current.separators.find(
          (O) => O.id === x
        );
        $ && ($.disabled = T, $.disableDoubleClick = R);
      }
    }),
    [E, w, k, u, A]
  ), L = I(null);
  return Ot(() => {
    const x = v.current;
    if (x === null)
      return;
    const T = S.current;
    let R;
    if (A.defaultLayout !== void 0 && Object.keys(A.defaultLayout).length === T.panels.length) {
      R = {};
      for (const pe of T.panels) {
        const me = A.defaultLayout[pe.id];
        me !== void 0 && (R[pe.id] = me);
      }
    }
    const $ = {
      disabled: !!o,
      element: x,
      id: w,
      mutableState: {
        defaultLayout: R,
        disableCursor: !!A.disableCursor,
        expandedPanelSizes: S.current.lastExpandedPanelSizes,
        layouts: S.current.layouts
      },
      orientation: u,
      panels: T.panels,
      resizeTargetMinimumSize: T.resizeTargetMinimumSize,
      separators: T.separators
    };
    L.current = $;
    const O = Ov($), { defaultLayoutDeferred: W, derivedPanelConstraints: ae, layout: U } = Et($.id, !0);
    !W && ae.length > 0 && (y(U), m(U, !1));
    const Q = Go(w, (pe) => {
      const { defaultLayoutDeferred: me, derivedPanelConstraints: H, layout: B } = pe.next;
      if (me || H.length === 0)
        return;
      const J = $.panels.map(({ id: ee }) => ee).join(",");
      $.mutableState.layouts[J] = B, H.forEach((ee) => {
        if (ee.collapsible) {
          const { layout: ge } = pe.prev ?? {};
          if (ge) {
            const ce = De(
              ee.collapsedSize,
              B[ee.panelId]
            ), ie = De(
              ee.collapsedSize,
              ge[ee.panelId]
            );
            ce && !ie && ($.mutableState.expandedPanelSizes[ee.panelId] = ge[ee.panelId]);
          }
        }
      });
      const G = _t().state !== "active";
      y(B), G && m(B, pe.isUserInteraction);
    });
    return () => {
      L.current = null, O(), Q();
    };
  }, [
    o,
    w,
    m,
    y,
    u,
    p,
    A
  ]), D(() => {
    const x = L.current;
    x && (x.mutableState.defaultLayout = n, x.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ g(ul.Provider, { value: M, children: /* @__PURE__ */ g(
    "div",
    {
      ...h,
      className: t,
      "data-group": !0,
      "data-testid": w,
      id: w,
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
dl.displayName = "Group";
function ns() {
  const e = xt(ul);
  return Te(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function Bv(e, t) {
  const { id: n } = ns(), r = I({
    collapse: Mr,
    expand: Mr,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: Mr
  });
  mo(t, () => r.current, []), Ot(() => {
    Object.assign(
      r.current,
      il({ groupId: n, panelId: e })
    );
  });
}
function co({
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
  const y = !!c, m = Qo(c), w = ts({
    disabled: s
  }), v = I(null), p = es(v, a), {
    getPanelStyles: k,
    id: S,
    orientation: P,
    registerPanel: E,
    updatePanelProps: A
  } = ns(), M = d !== null, L = kn(
    ($, O, W) => {
      d == null || d($, c, W);
    }
  );
  Ot(() => {
    const $ = v.current;
    if ($ !== null) {
      const O = {
        element: $,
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
          disabled: w.disabled,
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
    M,
    m,
    y,
    l,
    u,
    L,
    E,
    w
  ]), D(() => {
    A(m, { disabled: s });
  }, [s, m, A]), Bv(m, f);
  const x = () => {
    const $ = k(S, m);
    if ($)
      return JSON.stringify($);
  }, T = $t(
    ($) => Go(S, $),
    x,
    x
  );
  let R;
  return T ? R = JSON.parse(T) : o !== void 0 ? R = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : R = { flexGrow: 1 }, /* @__PURE__ */ g(
    "div",
    {
      ...b,
      "data-disabled": s || void 0,
      "data-panel": !0,
      "data-testid": m,
      id: m,
      ref: p,
      style: {
        ...Hv,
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
            ...h,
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
co.displayName = "Panel";
const Hv = {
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
function Uv({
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
    s = Ct({
      layout: Mn({
        delta: l - a,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = Ct({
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
function fl({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: s,
  style: a,
  ...i
}) {
  const c = Qo(s), l = ts({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = N({}), [f, h] = N("inactive"), [b, y] = N(!1), m = I(null), w = es(m, o), {
    disableCursor: v,
    id: p,
    orientation: k,
    registerSeparator: S,
    updateSeparatorProps: P
  } = ns(), E = k === "horizontal" ? "vertical" : "horizontal";
  Ot(() => {
    const L = m.current;
    if (L !== null) {
      const x = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: L,
        id: c
      }, T = S(x), R = wv(
        (O) => {
          h(
            O.next.state !== "inactive" && O.next.hitRegions.some(
              (W) => W.separator === x
            ) ? O.next.state : "inactive"
          );
        }
      ), $ = Go(
        p,
        (O) => {
          const { derivedPanelConstraints: W, layout: ae, separatorToPanels: U } = O.next, Q = U.get(x);
          if (Q) {
            const pe = Q[0], me = Q.indexOf(pe);
            d(
              Uv({
                layout: ae,
                panelConstraints: W,
                panelId: pe.id,
                panelIndex: me
              })
            );
          }
        }
      );
      return () => {
        R(), $(), T();
      };
    }
  }, [p, c, S, l]), D(() => {
    P(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, P]);
  let A;
  n && !v && (A = "not-allowed");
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
        b ? M = "focus" : M = f;
    }
  return /* @__PURE__ */ g(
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
      "data-separator": M,
      "data-testid": c,
      id: c,
      onBlur: () => y(!1),
      onFocus: () => y(!0),
      ref: w,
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
fl.displayName = "Separator";
const rs = 30, os = 65, Rn = 50, jv = 100 - os, Wv = 100 - rs;
function Kv(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(os, Math.max(rs, t)) : Rn;
}
function ss(e) {
  return 100 - e;
}
function Ht(e) {
  return `${e}%`;
}
const as = "reader-document", In = "reader-assistant", hl = "retainpdf.reader.ai-split-layout.v1", qv = {
  [as]: ss(Rn),
  [In]: Rn
};
function is(e) {
  const t = Kv(e == null ? void 0 : e[In]);
  return {
    [as]: ss(t),
    [In]: t
  };
}
function Vv() {
  try {
    const e = JSON.parse(localStorage.getItem(hl) || "null");
    return is(e);
  } catch {
    return qv;
  }
}
function Xv(e) {
  try {
    localStorage.setItem(hl, JSON.stringify(is(e)));
  } catch {
  }
}
function Rr(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = is(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[In]}vw`
  );
}
function Jv() {
  const e = I(null), [t] = N(Vv);
  _e(() => {
    const o = e.current;
    return Rr(o, t), () => {
      var s;
      (s = o == null ? void 0 : o.closest(".reader-react-root")) == null || s.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = _((o) => {
    Rr(e.current, o);
  }, []), r = _((o, s) => {
    Rr(e.current, o), s.isUserInteraction && Xv(o);
  }, []);
  return /* @__PURE__ */ C(
    dl,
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
          co,
          {
            id: as,
            defaultSize: Ht(ss(Rn)),
            minSize: Ht(jv),
            maxSize: Ht(Wv)
          }
        ),
        /* @__PURE__ */ g(
          fl,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ g("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ g(
          co,
          {
            id: In,
            defaultSize: Ht(Rn),
            minSize: Ht(rs),
            maxSize: Ht(os)
          }
        )
      ]
    }
  );
}
function Yv({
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
  return /* @__PURE__ */ C("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ C("span", { className: "reader-error-notice-text", children: [
      s.join("、"),
      "加载失败，正文仍可正常阅读。"
    ] }),
    n ? /* @__PURE__ */ g(ne, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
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
function Gv({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: s = !1,
  onRetry: a
}) {
  return !e && !t ? /* @__PURE__ */ g(Yv, { regionsFailed: o, metadataFailed: s, onRetry: a }) : /* @__PURE__ */ C(Ee, { children: [
    e ? /* @__PURE__ */ g("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ C("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ g("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ g("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ g(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ C("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ g("span", { className: "reader-react-error-text", children: n }),
      a ? /* @__PURE__ */ g(ne, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: a, children: "重试" }) : null
    ] }) : null
  ] });
}
function Zv(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Qv() {
  const [e, t] = N(!1), n = ii(), r = I(null), o = zo(), s = q(() => [...yh, ...cg(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || Zv(i.target)) return;
      const c = i.key;
      if (c === "?" || c === "h" || c === "H" || c === "/") {
        if (c === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((l) => !l);
      }
    };
    return window.addEventListener("keydown", a), () => window.removeEventListener("keydown", a);
  }, []), /* @__PURE__ */ C("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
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
        children: /* @__PURE__ */ g(ku, { ...Pe, "aria-hidden": !0 })
      }
    ),
    e ? /* @__PURE__ */ C(
      "div",
      {
        id: n,
        className: "reader-react-shortcuts-panel reader-floating-surface",
        role: "dialog",
        "aria-label": "阅读器快捷键",
        children: [
          /* @__PURE__ */ C("div", { className: "reader-react-shortcuts-head", children: [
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
          /* @__PURE__ */ g("div", { className: "reader-react-shortcuts-body", children: s.map((a) => /* @__PURE__ */ C("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ g("h3", { children: a.title }),
            /* @__PURE__ */ g("ul", { children: a.items.map((i) => /* @__PURE__ */ C("li", { children: [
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
const e0 = ["source", "sideBySide", "translated"], t0 = { source: "", translated: "", sideBySide: "" };
function n0(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = Gn(e.sourceUrl), n = Gn(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return Fu({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function r0(e) {
  const [t, n] = N(() => /* @__PURE__ */ new Set()), r = q(
    () => e ? n0(e) : t0,
    [e]
  ), o = q(
    () => e0.filter((a) => !(e != null && e.sourceOnly && a !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), s = _(async (a) => {
    if (!e) return;
    const i = Gn(r[a]);
    if (!(!i || t.has(a)))
      try {
        const c = e.jobId ? Ou(a, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${a}.pdf`;
        await zu(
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
        Bu(l), n((u) => {
          const d = new Set(u);
          return d.delete(a), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: s };
}
const o0 = {
  source: di,
  sideBySide: vo,
  translated: fi
}, s0 = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function a0(e) {
  const t = ut(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: s, handleDownload: a } = r0(n), i = I(null);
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
  }, []), /* @__PURE__ */ C("details", { ref: i, className: "reader-download-actions", children: [
    /* @__PURE__ */ C("summary", { className: "reader-download-trigger", "aria-label": "下载 PDF", title: "下载 PDF", children: [
      /* @__PURE__ */ g(Su, { ...Pe, "aria-hidden": !0 }),
      /* @__PURE__ */ g("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ g("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((c) => {
      const l = Wl[c], u = Gn(r[c]), d = s.has(c), f = !!u && !d, h = f ? "" : Kl(c, r), b = o0[c];
      return /* @__PURE__ */ C(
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
            /* @__PURE__ */ g(b, { ...Pe, "aria-hidden": !0 }),
            /* @__PURE__ */ C("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ C("span", { className: "reader-download-action-label", children: [
                s0[c],
                " PDF"
              ] }),
              h ? /* @__PURE__ */ g("span", { className: "reader-download-action-reason", children: h }) : null
            ] })
          ]
        },
        c
      );
    }) })
  ] });
}
const i0 = "retainpdf:reader:bookmarks:v1:", c0 = 200;
function cs() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function ml(e) {
  const t = `${e || ""}`.trim();
  return t ? `${i0}${t}` : "";
}
function l0(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function Sn(e, t = cs()) {
  const n = ml(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const s of Array.isArray(r) ? r : []) {
      const a = l0(s);
      a && !o.has(a.page) && o.set(a.page, a);
    }
    return [...o.values()].sort((s, a) => s.page - a.page);
  } catch {
    return [];
  }
}
const lo = /* @__PURE__ */ new Set();
function u0(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return lo.add(n), () => {
    lo.delete(n);
  };
}
function uo(e, t, n) {
  const r = ml(e), o = [...t].sort((s, a) => s.page - a.page).slice(0, c0);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...lo]) s(e);
  return o;
}
function d0(e, t, n = "", { storage: r = cs(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const s = Sn(e, r), a = Math.floor(Number(t));
  return !Number.isFinite(a) || a < 1 ? s : s.some((i) => i.page === a) ? uo(e, s.filter((i) => i.page !== a), r) : uo(e, [...s, { page: a, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function f0(e, t, n = cs()) {
  return uo(e, Sn(e, n).filter((r) => r.page !== t), n);
}
function h0(e, t) {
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
function pl(e, t) {
  const [n, r] = N(() => Sn(e));
  D(() => (r(Sn(e)), u0(e, () => r(Sn(e)))), [e]);
  const o = _((a) => {
    r(d0(e, a, h0(t, a)));
  }, [e, t]), s = _((a) => r(f0(e, a)), [e]);
  return { bookmarks: n, toggle: o, remove: s };
}
function m0({ filled: e }) {
  return /* @__PURE__ */ g(Tu, { ...Pe, fill: e ? "currentColor" : "none", "aria-hidden": !0 });
}
function p0({ scope: e, currentPage: t, numPages: n, regions: r }) {
  const { bookmarks: o, toggle: s } = pl(e, r);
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
      children: /* @__PURE__ */ g(m0, { filled: i })
    }
  ) });
}
function g0(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function y0(e) {
  var S;
  const t = ut(), n = lr(), { mode: r = "compare", modeControls: o } = e, s = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Nn, a = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, c = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, l = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = (S = e.book) != null && S.on ? e.book : null, d = u ? Math.round(u.zoom * 100) : Kd(s), f = u ? u.zoom > 0.86 : s > $i + 1e-3, h = u ? u.zoom < 3.99 : s < rr - 1e-3, b = Ut(r, Wt()), y = u ? "恢复整本刚好放下" : b >= rr ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", [m, w] = N(!1), [v, p] = N(`${i}`);
  D(() => {
    m || p(`${Math.min(Math.max(i, 1), Math.max(c, 1))}`);
  }, [i, c, m]);
  const k = () => {
    if (w(!1), !l || c <= 0)
      return;
    const P = Number(`${v}`.trim());
    l(Vi(P, c));
  };
  return /* @__PURE__ */ C("footer", { className: "reader-bottombar", "data-reader-hud": "true", "data-reader-book-open": u ? "true" : void 0, children: [
    /* @__PURE__ */ C("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ g(
        p0,
        {
          scope: e.bookmarkScope,
          currentPage: i,
          numPages: c,
          regions: t == null ? void 0 : t.regions
        }
      ) : null,
      e.leftSlot
    ] }),
    /* @__PURE__ */ C("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ g("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ C("div", { className: "reader-react-hud-group", "aria-label": "页码", children: [
        u ? /* @__PURE__ */ g(ne, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: "往前翻（←）", disabled: i <= 1, onClick: () => u.onTurn(-1), children: /* @__PURE__ */ g(yo, { ...Pe, "aria-hidden": !0 }) }) : null,
        m ? /* @__PURE__ */ C(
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
                  value: v,
                  autoFocus: !0,
                  onChange: (P) => p(P.target.value.replace(/[^\d]/g, "")),
                  onBlur: k,
                  onKeyDown: (P) => {
                    P.key === "Escape" && (P.preventDefault(), w(!1), p(`${i}`));
                  }
                }
              ),
              /* @__PURE__ */ C("span", { className: "reader-react-hud-page-suffix", children: [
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
              !l || c <= 0 || (p(`${i}`), w(!0));
            },
            children: c > 0 ? `${Math.min(i, c)}${u && u.pageTo > i ? `–${u.pageTo}` : ""} / ${c}` : "—"
          }
        ),
        u ? /* @__PURE__ */ g(ne, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: "往后翻（→）", disabled: u.pageTo >= c, onClick: () => u.onTurn(1), children: /* @__PURE__ */ g(To, { ...Pe, "aria-hidden": !0 }) }) : null
      ] }),
      u == null ? void 0 : u.tray,
      e.searchSlot ? /* @__PURE__ */ g("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      t != null && t.toggleDocDark || e.spread || e.book ? /* @__PURE__ */ C("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
        e.spread ? /* @__PURE__ */ g(
          ne,
          {
            className: "reader-react-hud-btn reader-react-hud-spread",
            "aria-pressed": e.spread.on && e.spread.available && !u ? "true" : "false",
            "aria-label": "双页",
            title: u ? "双页：换回上下滚，一行放两页（S）" : g0(e.spread),
            disabled: !e.spread.available,
            onClick: e.spread.onToggle,
            children: /* @__PURE__ */ g(vo, { ...Pe, "aria-hidden": !0 })
          }
        ) : null,
        e.book ? /* @__PURE__ */ g(
          ne,
          {
            className: "reader-react-hud-btn reader-react-hud-book",
            "aria-pressed": u ? "true" : "false",
            "aria-label": "书本",
            title: e.book.available ? u ? "书本：开着，再点一下换回上下滚" : "书本：摊开的书，抓着页角翻" : "书本：对照已经是两栏，切到原文或译文再用",
            disabled: !e.book.available,
            onClick: e.book.onToggle,
            children: /* @__PURE__ */ g(Eu, { ...Pe, "aria-hidden": !0 })
          }
        ) : null,
        t != null && t.toggleDocDark ? /* @__PURE__ */ g(
          ne,
          {
            className: "reader-react-hud-btn reader-react-hud-doc-dark",
            "aria-pressed": t.docDark ? "true" : "false",
            "aria-label": t.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
            title: u ? "深色文档：书本里还不能用" : t.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
            disabled: !!u,
            onClick: t.toggleDocDark,
            children: /* @__PURE__ */ g(xu, { ...Pe, "aria-hidden": !0 })
          }
        ) : null
      ] }) : null,
      /* @__PURE__ */ C("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "缩小",
            disabled: !f,
            onClick: () => u ? u.onZoom(-1) : a(xn(s, -1)),
            children: /* @__PURE__ */ g(gi, { ...Pe, "aria-hidden": !0 })
          }
        ),
        /* @__PURE__ */ C(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn reader-react-hud-zoom-label",
            "aria-label": `${d}%，点击${y}`,
            title: y,
            onClick: () => u ? u.onZoomReset() : a(b),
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
            disabled: !h,
            onClick: () => u ? u.onZoom(1) : a(xn(s, 1)),
            children: /* @__PURE__ */ g(yi, { ...Pe, "aria-hidden": !0 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ C("div", { className: "reader-bottombar-end", children: [
      e.toolsSlot,
      /* @__PURE__ */ g("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", children: /* @__PURE__ */ g(Qv, {}) })
    ] })
  ] });
}
function Wa(e) {
  var t, n;
  return Bi(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function b0(e) {
  const [t, n] = N(() => ({
    scope: e,
    panel: Wa(Ue(e))
  }));
  D(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Wa(Ue(e))
    });
  }, [e]), D(() => {
    t.scope === e && nn(t.scope, {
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
const fo = "download-toast";
function w0({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const s = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ C("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ C("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ g("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ g("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ g("div", { className: "download-toast-track", children: /* @__PURE__ */ g("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${s}%` } }) }),
    /* @__PURE__ */ g("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function v0(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: s = NaN,
    tone: a = "progress"
  } = e;
  if (!t) {
    Dr.dismiss(fo);
    return;
  }
  Dr.custom(
    () => /* @__PURE__ */ g(w0, { title: n, status: r, meta: o, percent: s, tone: a }),
    { id: fo, duration: 1 / 0 }
  );
}
function k0() {
  const e = _((t) => {
    t && (t.setState = v0, t.hide = () => Dr.dismiss(fo));
  }, []);
  return /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ g(tu, { position: "bottom-right" }),
    /* @__PURE__ */ g("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Ka = { itemId: null, origin: null };
function S0() {
  let e = Ka;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? Ka : { itemId: n, origin: r };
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
const qa = ["ask"];
function T0(e) {
  const t = (n) => {
    const r = qa.indexOf(n.id);
    return r < 0 ? qa.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
function ho({
  place: e,
  active: t = null,
  extensions: n = hr,
  without: r,
  off: o
}) {
  const s = e === "side" ? T0(n) : n, [a, i] = N(null), c = zo(), l = (b) => {
    var y;
    return (((y = c.find((m) => m.id === b)) == null ? void 0 : y.contribution.toolbarItems) ?? []).filter((m) => (m.place ?? "side") === e && !(r != null && r.includes(m.key)));
  }, u = () => i(null), d = (() => {
    if (!a) return null;
    for (const { id: b } of s)
      for (const y of l(b)) {
        if (`${b}:${y.key}:popup` === a && y.popup) return y.popup(u);
        if (`${b}:${y.key}:dropdown` === a && y.dropdown) return y.dropdown(u);
      }
    return null;
  })(), f = I(null);
  D(() => {
    if (!a) return;
    const b = (m) => {
      var w;
      (w = f.current) != null && w.contains(m.target) || u();
    }, y = (m) => {
      m.key === "Escape" && u();
    };
    return document.addEventListener("pointerdown", b, !0), document.addEventListener("keydown", y), () => {
      document.removeEventListener("pointerdown", b, !0), document.removeEventListener("keydown", y);
    };
  }, [a]);
  const h = s.map((b) => {
    const y = l(b.id), m = e === "side" ? Xo([b]) : [];
    return !y.length && !m.length ? null : /* @__PURE__ */ C(sr, { children: [
      y.map((w) => {
        const v = `${b.id}:${w.key}`, p = w.Icon;
        return /* @__PURE__ */ C("span", { className: "reader-bar-tool-group", "data-has-dropdown": w.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ g(
            ne,
            {
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": w.label,
              title: (o == null ? void 0 : o[w.key]) ?? (w.title || w.label),
              disabled: !!(o != null && o[w.key]),
              "aria-pressed": !!w.pressed || a === `${v}:popup`,
              "aria-expanded": w.popup ? a === `${v}:popup` : void 0,
              "data-bar-tool": w.key,
              onClick: () => {
                var k;
                if (w.popup) {
                  i((S) => S === `${v}:popup` ? null : `${v}:popup`);
                  return;
                }
                (k = w.onClick) == null || k.call(w), u();
              },
              children: e === "compare" ? /* @__PURE__ */ g(Zn, { ...Ds, "aria-hidden": !0 }) : w.mark ?? /* @__PURE__ */ g(p, { ...Pe, "aria-hidden": !0 })
            }
          ),
          w.dropdown ? /* @__PURE__ */ g(
            ne,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${w.label}：选项`,
              title: `${w.label}的选项`,
              "aria-expanded": a === `${v}:dropdown`,
              "data-bar-tool-caret": w.key,
              onClick: () => i((k) => k === `${v}:dropdown` ? null : `${v}:dropdown`),
              children: /* @__PURE__ */ g(Zn, { ...Ds, "aria-hidden": !0 })
            }
          ) : null
        ] }, v);
      }),
      m.length ? /* @__PURE__ */ g(cv, { active: t, tabs: m }) : null
    ] }, b.id);
  }).filter(Boolean);
  return h.length ? /* @__PURE__ */ C("div", { className: `reader-bar-tools is-${e}`, ref: f, role: "group", "aria-label": e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    h,
    d ? /* @__PURE__ */ g("div", { className: "reader-bar-tools-popup", children: d }) : null
  ] }) : null;
}
const Va = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, E0 = [];
function x0({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ C("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ C(ne, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ g(bi, { ...Pe, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ g("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function P0({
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
  var A;
  const h = ((A = ut()) == null ? void 0 : A.regions) ?? E0, b = q(() => Wh(h, a), [h, a]), [y, m] = N(-1);
  D(() => m(-1), [a]);
  const w = I(null), v = I(null), p = I(n);
  p.current = n, D(() => {
    if (c) return;
    const M = (x) => {
      var R, $;
      const T = x.target;
      !T || (R = v.current) != null && R.contains(T) || ($ = T.closest) != null && $.call(T, ".reader-finder-toggles, [data-finder-toggle]") || p.current();
    }, L = (x) => {
      x.key === "Escape" && p.current();
    };
    return document.addEventListener("pointerdown", M, !0), document.addEventListener("keydown", L), () => {
      document.removeEventListener("pointerdown", M, !0), document.removeEventListener("keydown", L);
    };
  }, [c]);
  const k = I(null);
  D(() => {
    var M;
    e === "search" && ((M = w.current) == null || M.focus());
  }, [e, i]), D(() => {
    var M, L, x;
    e === "search" && y >= 0 && ((x = (L = (M = k.current) == null ? void 0 : M.querySelector('[aria-current="true"]')) == null ? void 0 : L.scrollIntoView) == null || x.call(L, { block: "nearest" }));
  }, [e, y]);
  const S = (M) => {
    const L = b[M];
    L && (m(M), r(L.itemId));
  }, P = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], E = P.includes(e) ? e : "search";
  return /* @__PURE__ */ C("aside", { ref: v, className: "reader-finder", "data-finder-tab": E, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${Va[E]}`, children: [
    /* @__PURE__ */ C("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ g("div", { className: "reader-finder-tabs", role: "tablist", children: P.map((M) => /* @__PURE__ */ C(ne, { className: "reader-finder-tab", role: "tab", "aria-selected": E === M, onClick: () => t(M), children: [
        Va[M],
        M === "issues" && f ? /* @__PURE__ */ g("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, M)) }),
      /* @__PURE__ */ g(ne, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ g(bt, { size: 16, strokeWidth: 2.1, "aria-hidden": !0 }) })
    ] }),
    E === "bookmarks" ? l : E === "visited" ? u : E === "issues" ? d : null,
    E !== "search" ? null : /* @__PURE__ */ C(Ee, { children: [
      /* @__PURE__ */ C("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ g(
          xo,
          {
            ref: w,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (M) => s(M.target.value),
            onKeyDown: (M) => {
              oc(M.nativeEvent) || (M.key === "Enter" ? (M.preventDefault(), S(Kh(y, b.length, M.shiftKey))) : M.key === "Escape" && (M.preventDefault(), c ? M.currentTarget.blur() : n())), M.stopPropagation();
            }
          }
        ),
        a ? /* @__PURE__ */ g("p", { className: "reader-finder-count", "aria-live": "polite", children: b.length === 0 ? "没有找到" : `${y >= 0 ? `第 ${y + 1} / ` : ""}${b.length >= 200 ? "200+ 处，只列前 200 处" : `${b.length} 处`}${y < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ g("ol", { ref: k, className: "reader-finder-list", children: b.map((M, L) => /* @__PURE__ */ g("li", { children: /* @__PURE__ */ C(ne, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": L === y ? "true" : void 0, onClick: () => S(L), children: [
        /* @__PURE__ */ C("span", { className: "reader-finder-entry-text", children: [
          M.snippet.slice(0, M.at),
          /* @__PURE__ */ g("mark", { children: M.snippet.slice(M.at, M.at + M.length) }),
          M.snippet.slice(M.at + M.length)
        ] }),
        /* @__PURE__ */ g("span", { className: "reader-finder-entry-page", children: M.page })
      ] }) }, M.itemId)) })
    ] })
  ] });
}
function gl(e, t = []) {
  for (const n of e)
    t.push(n), gl(n.children, t);
  return t;
}
const M0 = 24, dn = 28, Xa = 15;
function yl(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function R0(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: gl(o.children).map((s) => ({ id: s.id, title: s.title, page: s.page, depth: s.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, s = n[n.length - 1];
    r.level > 1 && s ? s.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function I0(e, t) {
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
function A0(e, t) {
  const n = yl(e) > M0, r = Math.max(1, Math.ceil(e.length / dn)), o = [];
  if (e.forEach((i, c) => {
    const l = i.id === t.chapterId;
    if (!(c % r !== 0 && !l) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : l ? "chapter" : "" }), !(n && !l)))
      for (const u of i.children)
        u.depth > 2 && !l || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= dn) return o;
  const s = Math.max(0, o.findIndex((i) => i.state === "current")), a = Math.min(Math.max(0, s - Math.floor(dn / 2)), o.length - dn);
  return o.slice(a, a + dn);
}
function N0(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const s = o.title.toLowerCase().includes(n), a = o.children.filter((i) => i.title.toLowerCase().includes(n));
    s ? r.push(o) : a.length && r.push({ ...o, children: a });
  }
  return r;
}
const _0 = [];
function Ja({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: s }) {
  var L, x;
  const a = ((L = ut()) == null ? void 0 : L.regions) ?? _0, i = ((x = lr()) == null ? void 0 : x.currentPage) ?? 1, c = q(() => R0(e, Hh(a)), [e, a]), l = q(() => I0(c, i), [c, i]), u = q(() => A0(c, l), [c, l]), d = yl(c), [f, h] = N(""), b = q(() => N0(c, f), [c, f]), [y, m] = N(() => /* @__PURE__ */ new Set()), w = I(null), v = I(!1), p = () => {
    l.chapterId && !y.has(l.chapterId) && m((T) => new Set(T).add(l.chapterId)), v.current = !0;
  };
  if (D(() => {
    (r || o) && p();
  }, [r, o]), _e(() => {
    var T, R, $;
    v.current && (v.current = !1, ($ = (R = (T = w.current) == null ? void 0 : T.querySelector('[aria-current="location"]')) == null ? void 0 : R.scrollIntoView) == null || $.call(R, { block: "center" }));
  }), !c.length) return null;
  const k = (T) => m((R) => {
    const $ = new Set(R);
    return $.has(T) ? $.delete(T) : $.add(T), $;
  }), S = (T, R) => {
    m(($) => $.has(R) ? $ : new Set($).add(R)), T.itemId ? n(T.itemId) : T.page !== null && t(T.page);
  }, P = !!f.trim(), E = (T, R) => /* @__PURE__ */ C(
    ne,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(T.depth, 3),
      "aria-current": T.id === l.nodeId ? "location" : void 0,
      disabled: !T.itemId && T.page === null,
      title: T.page === null ? "这条书签没有指到页" : `${T.title}（第 ${T.page} 页）`,
      onClick: () => S(T, R),
      children: [
        /* @__PURE__ */ g("span", { className: "reader-toc-title", children: T.title }),
        T.page !== null ? /* @__PURE__ */ C("span", { className: "reader-toc-page", children: [
          "p.",
          T.page
        ] }) : null
      ]
    }
  ), A = r ? "取消固定" : "固定在左边", M = /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ C("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ g("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ g(ne, { className: "reader-toc-pin", "aria-label": A, title: A, "aria-pressed": r, onClick: () => s == null ? void 0 : s(!r), children: r ? /* @__PURE__ */ g(Pu, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ g(ui, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) })
    ] }),
    d > Xa ? /* @__PURE__ */ C("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ g(bi, { size: 13, "aria-hidden": !0 }),
      /* @__PURE__ */ g(
        xo,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: f,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (T) => h(T.target.value),
          onKeyDown: (T) => {
            T.stopPropagation(), T.key === "Escape" && (f ? h("") : (T.currentTarget.blur(), r && !o && (s == null || s(!1))));
          }
        }
      ),
      f ? /* @__PURE__ */ g(ne, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => h(""), children: /* @__PURE__ */ g(bt, { size: 12, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ g("div", { className: "reader-toc-list", ref: w, children: b.length ? b.map((T) => {
      const R = P || y.has(T.id);
      return /* @__PURE__ */ C("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ C("div", { className: "reader-toc-chapter-row", children: [
          T.children.length ? /* @__PURE__ */ g(
            ne,
            {
              className: "reader-toc-caret",
              "aria-expanded": R,
              "aria-label": `${R ? "收起" : "展开"}「${T.title}」`,
              onClick: () => k(T.id),
              children: R ? /* @__PURE__ */ g(Zn, { size: 12, "aria-hidden": !0 }) : /* @__PURE__ */ g(To, { size: 12, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ g("span", { className: "reader-toc-caret-space" }),
          E(T, T.id)
        ] }),
        R ? T.children.map(($) => /* @__PURE__ */ g("div", { children: E($, T.id) }, $.id)) : null
      ] }, T.id);
    }) : /* @__PURE__ */ g("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ g("nav", { className: "reader-toc-dock", "aria-label": "目录", children: M }) : /* @__PURE__ */ C(
    "nav",
    {
      className: "reader-toc-minimap",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : p,
      onKeyDown: (T) => {
        r && T.key === "Escape" && (s == null || s(!1));
      },
      onFocus: (T) => {
        !r && !T.currentTarget.contains(T.relatedTarget) && p();
      },
      children: [
        /* @__PURE__ */ g("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((T) => /* @__PURE__ */ g("span", { className: "reader-toc-bar", "data-kind": T.kind, "data-state": T.state || void 0, "aria-hidden": !0 }, T.id)) }),
        /* @__PURE__ */ g("div", { className: "reader-toc-card", "data-compact": d <= Xa ? "true" : void 0, children: M })
      ]
    }
  );
}
function L0({ active: e }) {
  return /* @__PURE__ */ C("div", { className: "reader-side-rail", role: "toolbar", "aria-orientation": "vertical", "aria-label": "面板和下载", children: [
    /* @__PURE__ */ g(ho, { place: "side", active: e }),
    /* @__PURE__ */ g("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ g(a0, {})
  ] });
}
function C0(e) {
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
function $0(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let s = e.length - 1; s >= 0; s -= 1) if (e[s].page <= n) return s;
    return e.length - 1;
  }
  const o = e.findIndex((s) => s.page >= n);
  return o >= 0 ? o : 0;
}
const D0 = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, O0 = ["failed", "content", "layout"];
function F0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function z0(e, t, n) {
  const r = C0(e), [o, s] = N(-1);
  D(() => s(-1), [r]);
  const a = _((c) => {
    const l = r[c];
    !l || !n || (s(c), n(l.readerItemId));
  }, [r, n]), i = I({ issues: r, last: o, currentPage: t, goTo: a });
  return i.current = { issues: r, last: o, currentPage: t, goTo: a }, D(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || F0(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: h } = i.current, b = $0(u, d, f, l.shiftKey);
      b < 0 || (l.preventDefault(), h(b));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: a };
}
function B0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function H0(e) {
  var r, o;
  if (e.shiftKey || B0(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Li}`)) && !Pn(t)) return null;
  const n = Number((o = (r = Wo(e).target) == null ? void 0 : r.closest(`[${Me}]`)) == null ? void 0 : o.getAttribute(Me)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function U0({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = I(null);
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
  return /* @__PURE__ */ C("div", { ref: o, className: "reader-ink-menu", style: { left: a, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ g("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((c) => /* @__PURE__ */ C(
      ne,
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
    r.map((c) => /* @__PURE__ */ g(sr, { children: c.render({ page: e.page, close: t }) }, c.id))
  ] });
}
function j0({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ g("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ C("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ g("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ g(
      ne,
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
const bl = "retainpdf:reader:doc-theme:v1", Ya = "data-reader-doc";
function wl() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function W0(e = wl()) {
  try {
    return (e == null ? void 0 : e.getItem(bl)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function K0(e, t = wl()) {
  try {
    t == null || t.setItem(bl, e);
  } catch {
  }
}
function Ga(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(Ya, "dark") : t.removeAttribute(Ya));
}
function q0() {
  const [e, t] = N(() => W0());
  D(() => {
    Ga(e);
  }, [e]), D(() => () => Ga("light"), []);
  const n = _(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return K0(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function V0({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: s, remove: a } = pl(e, t);
  return s.length ? /* @__PURE__ */ g("ol", { className: "reader-finder-list reader-bookmark-list", children: s.map((i) => /* @__PURE__ */ C("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ C(
      ne,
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
    /* @__PURE__ */ g(ne, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => a(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ g("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function X0({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ C("div", { className: "reader-issues", children: [
    /* @__PURE__ */ g("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    O0.map((o) => {
      const s = t.map((a, i) => ({ issue: a, index: i })).filter(({ issue: a }) => a.kind === o);
      return s.length ? /* @__PURE__ */ C("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ C("h4", { children: [
          D0[o],
          /* @__PURE__ */ g("span", { children: s.length })
        ] }),
        /* @__PURE__ */ g("ol", { children: s.map(({ issue: a, index: i }) => /* @__PURE__ */ g("li", { children: /* @__PURE__ */ C(ne, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ g("span", { className: "reader-issues-title", children: a.title }),
          /* @__PURE__ */ C("span", { className: "reader-issues-page", children: [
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
function J0(e, t) {
  let n = "";
  const r = (o) => {
    for (const s of o)
      s.page != null && s.page <= t && (n = s.title), r(s.children);
  };
  return r(e), n;
}
function Y0(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function G0({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ C("div", { className: "reader-visited", children: [
    /* @__PURE__ */ g("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ g("ol", { className: "reader-finder-list reader-visited-list", children: e.map((s) => {
      const a = J0(t, s.page);
      return /* @__PURE__ */ g("li", { className: s.page === n ? "is-current" : "", children: /* @__PURE__ */ C(
        ne,
        {
          className: "reader-finder-entry reader-visited-entry",
          "data-reader-peek": "",
          "aria-current": s.page === n ? "location" : void 0,
          onClick: () => r(s),
          children: [
            /* @__PURE__ */ C("span", { className: "reader-finder-entry-text", children: [
              a || `第 ${s.page} 页`,
              /* @__PURE__ */ C("span", { className: "reader-visited-meta", children: [
                s.source === "跳走前" ? "跳走前在读" : `从${s.source}`,
                " · ",
                Y0(s.at, o)
              ] })
            ] }),
            /* @__PURE__ */ g("span", { className: "reader-finder-entry-page", children: s.page })
          ]
        }
      ) }, `${s.page}:${s.at}`);
    }) })
  ] });
}
function Z0({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: s, setFinder: a, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: h } = e, b = ut(), y = lr(), m = (y == null ? void 0 : y.currentPage) ?? 1, w = n.issues.length;
  return /* @__PURE__ */ g(Ee, { children: s ? /* @__PURE__ */ g(
    P0,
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
      bookmarkPane: t ? /* @__PURE__ */ g(
        V0,
        {
          scope: t,
          regions: b == null ? void 0 : b.regions,
          currentPage: m,
          numPages: (y == null ? void 0 : y.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ g(
        G0,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: m,
          onVisit: (v) => {
            r.mark("去过"), r.restore(v);
          }
        }
      ) : void 0,
      issuesPane: w ? /* @__PURE__ */ g(X0, { nav: n }) : void 0,
      issueCount: w
    }
  ) : null });
}
function Q0({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: s,
  translatedLayout: a = null
}) {
  return /* @__PURE__ */ g(Ee, { children: n ? /* @__PURE__ */ g(
    Sw,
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
function ek(e) {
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
const tk = 720;
function nk(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= tk;
}
function rk(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function ok(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, s] = N(!1), a = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = ek({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: a,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = nh({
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
  const d = I(null);
  return D(() => {
    d.current !== e.viewStateKey && sh({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, s(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: s, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function sk(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: s }) {
  const a = rh(e.liveTranslation), i = _(() => {
    a && e.goToPage(a, "source");
  }, [e.goToPage, a]), [c, l] = N(null);
  D(() => {
    s === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, s]);
  const u = c !== e.viewStateKey && ah({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: s
  }), d = q(() => r.sourcePaneToggle ? /* @__PURE__ */ g(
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
function ak() {
  const [e] = N(tg), t = dg(e), n = ag(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function ik(e, t, n) {
  const r = I(e);
  D(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function ck(e, t, {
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
  goToPage: y
}) {
  const { session: m, panes: w } = e, v = I(e.currentPage);
  v.current = e.currentPage;
  const p = _(() => v.current, []), k = q(() => ({
    documentId: m.documentId || "",
    jobId: m.jobId,
    title: m.title || "",
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: m.regions,
    metadata: m.readerMetadata,
    bookmarks: r,
    pageCount: w.hudNumPages || 0,
    resetKey: e.viewStateKey,
    hoveredItemId: () => o.get().itemId,
    goToPage: y ?? e.goToPage,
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
    currentPage: p,
    translatedPane: h
  }), [
    m.documentId,
    m.jobId,
    m.title,
    n,
    m.regions,
    m.readerMetadata,
    r,
    w.hudNumPages,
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
    b,
    h
  ]), { contributionStore: S, contributions: P, reserveRight: E } = t, A = q(() => ng(P), [P]), M = q(() => ig(P), [P]), L = q(() => sg(P), [P]), x = q(() => rg(P), [P]), T = og(P);
  return { readerApi: k, contributionStore: S, contributions: P, pageLayers: A, compareVersion: M, textMarks: L, menuSections: x, pointerTakenId: T, reserveRight: E };
}
function lk() {
  try {
    return et().translationEdit ?? null;
  } catch {
    return null;
  }
}
const uk = "这本书正在处理（翻译或排版），处理完才能改。", dk = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function fk({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const s = lk(), a = `${e || ""}`.trim(), i = !!(s && a && r), c = Xh(a), l = !t || En(t), u = em(n), [d, f] = N(""), [h, b] = N(null), [y, m] = N(() => /* @__PURE__ */ new Map()), [w, v] = N(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [p, k] = N(() => /* @__PURE__ */ new Map()), [S, P] = N({ phase: "idle" }), E = I({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  D(() => {
    b(null), E.drafts.clear(), E.generation.current = null, k(/* @__PURE__ */ new Map()), P({ phase: "idle" });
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
      O || m(tm(W, u));
    }).catch(() => {
    }), () => {
      O = !0;
    };
  }, [s, d, u, l]);
  const A = S.phase === "running" && S.seenActive;
  D(() => {
    if (S.phase === "running") {
      if (!l) {
        A || P({ phase: "running", seenActive: !0 });
        return;
      }
      A && P(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [S.phase, A, l, t]);
  const M = q(() => {
    const O = new Map(y);
    if (w.renderedAt === u)
      for (const [W, ae] of w.edits) O.set(W, ae);
    return O;
  }, [y, w, u]), L = _((O) => {
    const W = `${O || ""}`.trim();
    W && b({ itemId: W, page: Jh(W) });
  }, []), x = _(() => b(null), []), T = _((O, W) => {
    v((ae) => {
      const U = new Map(ae.renderedAt === u ? ae.edits : []);
      return U.set(O, W), { renderedAt: u, edits: U };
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
  }, [s, a, S.phase, o]), $ = c ? dk : !l || S.phase === "running" || S.phase === "submitting" ? uk : "";
  return q(() => ({
    available: i,
    blockedReason: $,
    port: s,
    ownerJobId: d,
    target: h,
    select: L,
    close: x,
    memory: E,
    pendingEdits: M,
    savedCounts: p,
    markSaved: T,
    rerender: S,
    startRerender: R
  }), [i, $, s, d, h, L, x, E, M, p, T, S, R]);
}
function hk(e, t) {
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
function mk(e, t, n) {
  const { session: r, sessionFiles: o } = e, s = fk({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), a = s.select, i = e.setModeKeepingPage, c = r.regions, l = s.memory.drafts, u = _((f, h) => {
    ec(c, f) && (t === "source" && i("compare"), h != null && h.trim() && l.set(f, h), a(f));
  }, [c, a, t, i, l]);
  hk(s.available ? u : null, n);
  const d = q(() => {
    if (!s.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [h, b] of s.savedCounts) f.set(h, (f.get(h) || 0) + b);
    return f;
  }, [e.revisedBlocks, s.savedCounts]);
  return { blockEdit: s, editBlock: u, revisedBlocks: d };
}
const pk = "reader-finder-input";
function gk(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function yk(e, t = typeof window > "u" ? null : window) {
  D(() => {
    if (!t) return;
    const n = (r) => {
      var s, a;
      if (!gk(r)) return;
      const o = (s = t.document) == null ? void 0 : s.activeElement;
      (a = o == null ? void 0 : o.classList) != null && a.contains(pk) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const vl = "retainpdf.reader.sidebar.v1", bk = ["search", "bookmarks", "visited", "issues"], wk = 900;
function vk() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(vl)) || "{}");
    return { tab: bk.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function kk(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(vl, JSON.stringify(e));
  } catch {
  }
}
function Sk() {
  const e = `(min-width: ${wk}px)`, [t, n] = N(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function Tk(e, t) {
  const [n] = N(vk), [r, o] = N(null), [s, a] = N(n.tab), c = Sk(), l = _((P) => {
    o(P), P && a(P);
  }, []);
  D(() => {
    kk({ tab: r || s });
  }, [r, s]);
  const u = _(() => o((P) => P ? null : s), [s]), d = _((P) => {
    o((E) => E === P ? null : P), a(P);
  }, []), [f, h] = N(""), [b, y] = N("");
  D(() => {
    const P = f.replace(/\s+/gu, " ").trim(), E = window.setTimeout(() => y(P), P ? 150 : 0);
    return () => window.clearTimeout(E);
  }, [f]);
  const [m, w] = N(0), v = _(() => {
    l("search"), w((P) => P + 1);
  }, [l]);
  yk(v);
  const p = _(() => {
    c || o(null);
  }, [c]), k = _((P) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: P }), p();
  }, [e.jumpToAnchor, p, t]), S = _((P) => {
    t == null || t("书签"), e.goToPage(P), p();
  }, [e.goToPage, p, t]);
  return {
    finder: r,
    setFinder: l,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: c,
    findQuery: f,
    setFindQuery: h,
    findTerm: b,
    findFocus: m,
    jumpFromFinder: k,
    jumpToPageFromFinder: S
  };
}
const Ek = 1500, xk = 30, Pk = 450, Za = { back: [], forward: [], visited: [] };
function kl(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, xk);
}
function Mk(e, t, n) {
  const r = kl(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function Rk(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: s, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: s }
  };
}
function Ik(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function Ak({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = N(Za), s = I({ shellEl: e, pane: t, history: r });
  s.current = { shellEl: e, pane: t, history: r };
  const a = I(0), i = I(0), c = I(null);
  D(() => {
    o(Za), a.current = 0;
  }, [n]), D(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = _(() => Kt(s.current.shellEl, s.current.pane), []), u = _((y) => At(s.current.shellEl, y, "auto", s.current.pane), []), d = _((y) => {
    if (i.current) return;
    const m = l();
    if (!m) return;
    const w = Date.now(), v = w - a.current < Ek;
    a.current = w, o((p) => Mk(p, { ...m, at: w, source: "跳走前" }, v)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const p = l();
      p && !i.current && o((k) => ({ ...k, visited: kl(k.visited, { ...p, at: Date.now(), source: y }) }));
    }, Pk);
  }, [l]), f = _((y, m) => (...w) => {
    d(y), m(...w);
  }, [d]), h = _((y) => {
    const m = l();
    if (!m) return !1;
    const w = Rk(s.current.history, { ...m, at: Date.now(), source: "跳走前" }, y);
    return !w || !u(w.to) ? !1 : (a.current = 0, o(w.history), !0);
  }, [l, u]);
  D(() => {
    const y = (m) => {
      !m.altKey || m.metaKey || m.ctrlKey || m.shiftKey || m.defaultPrevented || m.key !== "ArrowLeft" && m.key !== "ArrowRight" || Ik(m.target) || h(m.key === "ArrowLeft" ? "back" : "forward") && m.preventDefault();
    };
    return window.addEventListener("keydown", y), () => window.removeEventListener("keydown", y);
  }, [h]);
  const b = _(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: h, here: l, restore: u, pause: b };
}
const Nk = 250, _k = 6, Lk = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function Ck(e) {
  const [t, n] = N(null), r = I(e);
  return r.current = e, D(() => {
    let o = null, s = null, a = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), s = null, !a) return;
      const { from: m, release: w } = a;
      a = null;
      let v = 0;
      const p = () => {
        if (!r.current.restore(m) && v < 6) {
          v += 1, requestAnimationFrame(p);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(m), w();
        });
      };
      p(), n(null), i = !0, c != null && window.clearTimeout(c), c = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (m) => {
      var v, p;
      if (m.button !== 0 || m.pointerType === "touch" || m.metaKey || m.ctrlKey || m.shiftKey || m.altKey) return;
      const w = (p = (v = m.target) == null ? void 0 : v.closest) == null ? void 0 : p.call(v, Lk);
      w && (w.classList.contains("reader-xref") && m.preventDefault(), s = { x: m.clientX, y: m.clientY, target: w }, l(), o = window.setTimeout(() => {
        var P, E;
        o = null;
        const k = r.current.here();
        if (!s || !k) return;
        const S = r.current.pause();
        a = { from: k, release: S }, n(k.page), (E = (P = window.getSelection) == null ? void 0 : P.call(window)) == null || E.removeAllRanges(), s.target.click();
      }, Nk));
    }, f = (m) => {
      !s || a || Math.hypot(m.clientX - s.x, m.clientY - s.y) > _k && (l(), s = null);
    }, h = () => {
      a ? u() : (l(), s = null);
    }, b = (m) => {
      i && (i = !1, m.preventDefault(), m.stopPropagation());
    }, y = (m) => {
      m.key === "Escape" && a && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", h, !0), window.addEventListener("pointercancel", h, !0), window.addEventListener("blur", h), window.addEventListener("click", b, !0), window.addEventListener("keydown", y, !0), () => {
      l(), c != null && window.clearTimeout(c), a == null || a.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", h, !0), window.removeEventListener("pointercancel", h, !0), window.removeEventListener("blur", h), window.removeEventListener("click", b, !0), window.removeEventListener("keydown", y, !0);
    };
  }, []), { peekingFrom: t };
}
function $k({ page: e }) {
  return e ? /* @__PURE__ */ C("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function Dk(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Oi(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function Ok(e, t) {
  return t === null || e !== t;
}
function Fk(e, t) {
  const { boot: n } = e, r = I(null), o = I(null);
  D(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const s = Ue(e.viewStateKey), a = Dk({
          savedMode: s == null ? void 0 : s.mode,
          sourceViewOnly: t,
          viewportWidth: Wt()
        });
        o.current = a.auto ? a.mode : null, a.mode && a.mode !== e.mode && e.setModeKeepingPage(a.mode);
        return;
      }
      Ok(e.mode, o.current) && (o.current = null, nn(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const zk = [];
function Bk(e) {
  const { sessionFiles: t } = e, [n, r] = N({}), o = I({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const s = _((m, w) => {
    r((v) => ({ ...v, [w]: { url: o.current[w], nodes: m } }));
  }, []), a = q(() => {
    const m = n.source;
    if (m && m.url === t.sourceUrl && m.nodes.length) return m.nodes;
    const w = n.translated;
    return w && w.url === t.translatedUrl && w.nodes.length ? w.nodes : zk;
  }, [n, t.sourceUrl, t.translatedUrl]), i = I({}), [c, l] = N(0), u = _((m, w) => {
    i.current[w] = { url: o.current[w], pdf: m }, l((v) => v + 1);
  }, []), [d, f] = N(null), h = _((m) => f(m), []), b = _(() => f(null), []);
  D(() => f(null), [e.viewStateKey]);
  const y = q(() => {
    const m = (w, v) => {
      const p = i.current[w];
      return p && p.url === v ? p.pdf : null;
    };
    return { source: m("source", t.sourceUrl), translated: m("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: a, onPdfOutline: s, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: h, closeZoom: b, zoomDocuments: y };
}
function Sl() {
  const e = zo();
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
const Hk = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function Uk({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: s }) {
  const { ink: a, notes: i } = Sl();
  return a ? /* @__PURE__ */ C("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ g(Hc, { ink: a, titles: Hk }),
    t || !i ? null : /* @__PURE__ */ g(ne, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => s(!o), children: /* @__PURE__ */ g(ko, { ...Pe, "aria-hidden": !0 }) }),
    /* @__PURE__ */ g(ne, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ g(pi, { ...Pe, "aria-hidden": !0 }) }),
    /* @__PURE__ */ g(ne, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ g(Mu, { ...Pe, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ g(ne, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ g(Ru, { ...Pe, "aria-hidden": !0 }) })
  ] }) : null;
}
const jk = 120, Qa = 12, Wk = [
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
function Kk(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > Qa && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > Qa) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, s = e.top + (e.bottom - e.top) * r / 8;
    if (Vn(t, o, e.top) || Vn(t, o, e.bottom) || Vn(t, e.left, s) || Vn(t, e.right, s)) return !0;
  }
  return !1;
}
function qk(e, t, n) {
  const r = () => e.querySelectorAll(Wk);
  let o;
  const s = () => {
    o = void 0;
    const a = n();
    if (!a) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, Kk(f, a.book, a.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(s, jk));
    },
    stop: () => {
      clearTimeout(o);
      for (const a of r()) a.removeAttribute("data-over");
    }
  };
}
const Vk = 5, Ir = [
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
function Xk({ stage: e, ink: t, lit: n, onLamp: r, pad: o, sheet: s, onSheet: a, onFrame: i }) {
  const c = I(null), l = I(null), u = s ? "pad" : fr(t);
  D(() => {
    const p = () => {
      var S, P;
      const k = new Map((((S = e.current) == null ? void 0 : S.desk.spots()) ?? []).map((E) => [E.key, E]));
      for (const E of ((P = c.current) == null ? void 0 : P.querySelectorAll("[data-desk]")) ?? []) {
        const A = k.get(E.dataset.desk ?? "");
        if (E.hidden = !A, !A) continue;
        const M = `translate(${(A.x - A.w / 2).toFixed(1)}px, ${(A.y - A.h / 2).toFixed(1)}px) rotate(${A.turn.toFixed(3)}rad)`;
        E.style.transform !== M && Object.assign(E.style, { transform: M, width: `${A.w.toFixed(1)}px`, height: `${A.h.toFixed(1)}px` });
      }
    };
    return p(), i(p);
  }, [i, e, o]), D(() => {
    var p;
    return (p = e.current) == null ? void 0 : p.desk.lay(o);
  }, [e, o]), D(() => {
    var p, k;
    (p = e.current) == null || p.desk.hold(u), (t == null ? void 0 : t.tool) === "pen" && u !== t.color && ((k = e.current) != null && k.desk.on) && t.setColor("danger");
  }, [e, u, t]), D(() => {
    const p = () => {
      var M;
      const S = c.current;
      if (!S) return;
      const [P, E, A] = to("var(--bg)", S);
      (M = e.current) == null || M.desk.dress(Object.fromEntries(dr.map((L) => [L, to(`var(--${L})`, S)])), P + E + A < 300);
    };
    p();
    const k = new MutationObserver(p);
    return k.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), () => k.disconnect();
  }, [e]);
  const d = (p) => {
    if (p === "lamp" || p === "shade") {
      r();
      return;
    }
    if (p === "pad") {
      a(!s);
      return;
    }
    a(!1), t && zc(t, p === "cup" ? null : p);
  }, f = (p) => {
    const k = c.current.getBoundingClientRect();
    return [p.clientX - k.left, p.clientY - k.top];
  }, h = (p) => (k) => {
    var M;
    const S = (M = e.current) == null ? void 0 : M.desk;
    if (k.button > 0 || !S) return;
    k.currentTarget.setPointerCapture(k.pointerId);
    const [P, E] = f(k), A = S.footOf(p);
    l.current = { thing: p, x: P, y: E, dx: A[0] - P, dy: A[1] - E, moved: !1 };
  }, b = (p) => {
    var E, A, M;
    const k = l.current, [S, P] = f(p);
    if (!k || !p.buttons) {
      const L = w(p.currentTarget.dataset.desk ?? "", [S, P]);
      p.currentTarget.title = v(L), (E = e.current) == null || E.desk.hover(L);
      return;
    }
    !k.moved && Math.hypot(S - k.x, P - k.y) < Vk || (k.moved = !0, (A = c.current) == null || A.setAttribute("data-dragging", "true"), (M = e.current) == null || M.desk.drag(k.thing, S + k.dx, P + k.dy));
  }, y = () => {
    var p, k, S;
    (p = c.current) == null || p.removeAttribute("data-dragging"), (k = l.current) != null && k.moved && ((S = e.current) == null || S.desk.settle(l.current.thing));
  }, m = (p) => () => {
    const k = l.current;
    l.current = null, k != null && k.moved || d(k ? w(p, [k.x, k.y]) : p);
  }, w = (p, [k, S]) => {
    var P, E;
    return ((P = Ir.find((A) => A.key === p)) == null ? void 0 : P.thing) === "cup" ? ((E = e.current) == null ? void 0 : E.desk.penAt(k, S)) ?? p : p;
  }, v = (p) => {
    var k;
    return p === "lamp" || p === "shade" ? n ? "关灯（按住能挪）" : "开灯（按住能挪）" : u && (p === u || p === "cup") ? "放回去（Esc）" : ((k = Ir.find((S) => S.key === p)) == null ? void 0 : k.title) ?? "";
  };
  return /* @__PURE__ */ g("div", { ref: c, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: Ir.filter(({ thing: p }) => p === "pad" ? o : t || p === "lamp").map(({ key: p, thing: k, label: S }) => /* @__PURE__ */ g(
    ne,
    {
      hidden: !0,
      className: "reader-book-thing",
      "data-desk": p,
      "aria-label": S || void 0,
      "aria-hidden": S ? void 0 : !0,
      tabIndex: S ? void 0 : -1,
      "aria-pressed": k === "lamp" ? n : p === "cup" ? void 0 : u === p,
      title: v(p),
      onPointerDown: h(k),
      onPointerMove: b,
      onPointerUp: y,
      onPointerCancel: y,
      onPointerLeave: () => {
        var E;
        return (E = e.current) == null ? void 0 : E.desk.hover(null);
      },
      onClick: m(p)
    },
    p
  )) });
}
const ei = 900;
class Jk {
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
      this.host.insertBefore(s.slot, (a == null ? void 0 : a.slot) ?? null), s.slot.style.left = `${o % 2 * (ei + 40)}px`, s.pieces = Gk(s.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = ei / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), s = document.createElement("div");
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
    return i ? { node: i.node, offset: Zk(i.node, o.slot.getBoundingClientRect().left + s) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [s, a] = Yk(o.node.data, o.offset);
    return { start: { node: o.node, offset: s }, end: { node: o.node, offset: a } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function Yk(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: s, isWordLike: a } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < s + o.length) return a === !1 && !o.trim() ? [s, s] : [s, s + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function ti(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function Gk(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const s = o.parentElement.getBoundingClientRect();
    s.width < 0.5 || n.push({ node: o, left: s.left - t.left, top: s.top - t.top, right: s.right - t.left, bottom: s.bottom - t.top });
  }
  return n;
}
function Zk(e, t) {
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
const Qk = 420, Ar = 3, ni = 9, eS = 34;
class tS {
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
      const f = this.doing.kind === "maybe" ? this.doing.down : null, h = this.doing.kind === "draw";
      if (this.doing.kind !== "maybe" && !h || (this.drop(), h)) return;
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
      fn(), this.doing = { kind: "note", id: a, note: l, grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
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
          this.doing = { kind: "select", id: a, page: c.page, from: f, words: !0, mark: !0 }, Nr(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: a, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: s, color: s === "highlighter" ? "gold" : n.color, width: no[s], points: [[c.x, c.y]] } }, this.changed();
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
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), Qk)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > Ar && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? Ar : ni)) return;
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
      const s = t.pointerType === "mouse" ? Ar : ni;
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
        s.points = Wc(s.points, ri(r.x), ri(r.y)), this.changed();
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
      n.kind === "note" && n.moved ? r ? o == null || o.drag(null) : o == null || o.drop() : n.kind === "note" && !r && (o == null || o.open(n.note.id));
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
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, Nr(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), s = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!s) return;
    const a = ti(s.start, n.from.start) ? s.start : n.from.start, i = ti(n.from.end, s.end) ? s.end : n.from.end;
    Nr(a, i);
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
      const h = l.node.parentElement.getBoundingClientRect(), b = f.slot.getBoundingClientRect(), y = document.createRange();
      y.setStart(l.node, l.offset), y.collapse(!0);
      const m = y.getBoundingClientRect().left || h.right, w = this.stage.pointOf(f.page, (m - b.left) / f.width, ((l === s ? h.top : h.bottom) - b.top) / f.height);
      if (w && Math.hypot(w[0] - t, w[1] - n) < eS) return { page: f.page, from: { start: u, end: u } };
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
    const s = this.text.slotOf(t.page), a = jc(n.strokes, t.page, o, t.x, t.y, s ? s.height / s.width : 1.414);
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
const ri = (e) => Math.min(1, Math.max(0, e));
function Nr(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function fn() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const Oe = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, _r = { wide: 0.03, high: 0.034 }, Tl = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', ls = (e) => !e.source && !e.anchor.selectedText, nS = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function El(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const rS = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function xl(e, t, n = (Oe.wide - 2 * Oe.pad) / Oe.font, r = Oe.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(rS) ?? []) {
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
function Pl(e, t, n) {
  const r = (2 * Oe.pad + Math.max(Oe.minLines, t) * Oe.font * Oe.line) / n, o = e ?? { x: 1 - Oe.wide / 2 - 0.02, y: 0.04 };
  return { x: An(o.x - Oe.wide / 2, 0, 1 - Oe.wide), y: An(o.y, 0, 1 - r), w: Oe.wide, h: r };
}
function Ml(e, t, n) {
  const r = _r.high / t;
  return { x: n ? 1 - _r.wide : 0, y: An(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: _r.wide, h: r };
}
function oS({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: s = null, moved: a = null, pointed: i = null }) {
  const c = [];
  for (const l of e) {
    const u = (a == null ? void 0 : a.id) === l.id;
    if (l.id === s || (u ? a.page : l.anchor.page) !== t) continue;
    const d = (i == null ? void 0 : i.id) === l.id ? { pointed: i.serial } : {};
    if (!ls(l)) {
      c.push({ id: l.id, kind: "tab", lines: [], box: Ml(l.anchor.point, n, r), ...d });
      continue;
    }
    const f = xl(El(l.body), o);
    c.push({ id: l.id, kind: "sheet", lines: f, box: Pl(u ? a : l.anchor.point, f.length, n), ...u ? { lifted: u } : {}, ...d });
  }
  return c.sort((l, u) => Number(l.lifted ?? !1) - Number(u.lifted ?? !1));
}
function sS(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o }) => {
    const s = r === "tab" ? 0.012 : 0;
    return t >= o.x - s && t <= o.x + o.w + s && n >= o.y - s && n <= o.y + o.h + s;
  }) ?? null;
}
function aS(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: An(e.x, 0, 1), y: An(e.y, 0, 1) },
    selectedText: ""
  };
}
let Xn;
const Jn = /* @__PURE__ */ new Map();
function Rl(e) {
  const t = Jn.get(e);
  if (t !== void 0) return t;
  if (Xn ?? (Xn = document.createElement("canvas").getContext("2d")), !Xn) return [...e].length;
  Xn.font = `100px ${Tl}`;
  const n = Xn.measureText(e).width / 100;
  return Jn.size > 5e3 && Jn.clear(), Jn.set(e, n), n;
}
const iS = 206, Jt = 10, Il = 60;
function cS({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: s } = t, { open: a, draft: i, error: c, setError: l } = s;
  D(() => {
    if (!c || a) return;
    const h = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(h);
  }, [c, a, l]);
  const u = a ? s.notes.find((h) => h.id === a.id) ?? null : null, d = (a == null ? void 0 : a.id) === qt ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!a || !d) return c ? /* @__PURE__ */ g("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return a.editing ? /* @__PURE__ */ g(uS, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, a.id) : u ? /* @__PURE__ */ g(lS, { ...f, sheet: ls(u), children: /* @__PURE__ */ g(Tc, { note: u, anchor: d, editing: !1, notes: s, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function Al(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const s = r ? Pl(t.point, n, o) : Ml(t.point, o, e.onRightHand(t.page)), a = e.pointOf(t.page, s.x, s.y), i = e.pointOf(t.page, s.x + s.w, s.y);
  return a && i ? { x: a[0], y: a[1], w: Math.hypot(i[0] - a[0], i[1] - a[1]) } : null;
}
const or = (e, t, n) => Math.max(t, Math.min(e, n));
function lS({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const s = I(null);
  return _e(() => {
    const a = () => {
      const l = s.current, u = Al(e.current, t, Oe.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const h = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${or(h, Jt, d.clientWidth - l.offsetWidth - Jt)}px`, l.style.top = `${or(u.y, Jt, d.clientHeight - l.offsetHeight - Il)}px`;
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
function uS({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: s, shown: a }) {
  const { state: i } = o, c = I(null), l = I(null), [u, d] = N((r == null ? void 0 : r.body) ?? ""), f = I(!1), h = I(!1), b = I(r);
  b.current = r;
  const y = I({ text: u, state: i, shown: a });
  y.current = { text: u, state: i, shown: a };
  const m = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: p, state: k } = y.current, S = p.trim();
    try {
      if (!r && S) {
        let { id: P } = await k.create(t, S);
        s.push({ undo: () => k.drop(P), redo: async () => {
          ({ id: P } = await k.create(t, S));
        } });
      } else r && !S ? await k.remove(r.id) : r && S !== r.body && await k.updateBody(r.id, S);
      h.current || k.close();
    } catch {
      f.current = !1;
    }
  }, w = I(m);
  w.current = m;
  const v = I(!1);
  return D(() => {
    a ? v.current = !0 : v.current && w.current();
  }, [a]), D(() => (h.current = !1, () => {
    var p;
    h.current = !0, y.current.text.trim() !== (((p = b.current) == null ? void 0 : p.body) ?? "") && w.current();
  }), []), _e(() => {
    const p = l.current;
    p && (p.style.height = "0", p.style.height = `${p.scrollHeight}px`);
  }, [u]), _e(() => {
    const p = xl(El((r == null ? void 0 : r.body) ?? ""), Rl).length;
    let k = !0;
    const S = () => {
      var R, $, O;
      const A = c.current, M = A == null ? void 0 : A.parentElement, L = Al(e.current, t, p, !0);
      if (!A || !M || (A.style.visibility = L ? "" : "hidden", !L)) return;
      const x = Math.max(L.w, iS);
      if (A.style.width = `${x}px`, A.style.fontSize = `${x / Oe.wide * Oe.font}px`, A.style.left = `${or(L.x + (L.w - x) / 2, Jt, M.clientWidth - x - Jt)}px`, A.style.top = `${or(L.y, Jt, M.clientHeight - A.offsetHeight - Il)}px`, !k) return;
      k = !1, A.style.setProperty("--from", `${L.w / x}`), (R = l.current) == null || R.focus({ preventScroll: !0 });
      const T = (($ = l.current) == null ? void 0 : $.value.length) ?? 0;
      (O = l.current) == null || O.setSelectionRange(T, T);
    };
    S();
    const P = new ResizeObserver(S);
    c.current && P.observe(c.current);
    const E = n(S);
    return () => {
      P.disconnect(), E();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ C(
    "div",
    {
      ref: c,
      className: "reader-book-sticky",
      style: { fontFamily: Tl },
      role: "dialog",
      "aria-label": r ? "便签" : "新便签",
      onPointerDown: (p) => p.stopPropagation(),
      onMouseDown: (p) => {
        p.target === p.currentTarget && p.preventDefault();
      },
      onContextMenu: (p) => p.stopPropagation(),
      onWheel: (p) => p.stopPropagation(),
      children: [
        /* @__PURE__ */ g(
          Eo,
          {
            ref: l,
            rows: Oe.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (p) => d(p.target.value),
            onBlur: (p) => {
              var k;
              (k = c.current) != null && k.contains(p.relatedTarget) || m();
            },
            onKeyDown: (p) => {
              p.key !== "Escape" && !(p.key === "Enter" && (p.metaKey || p.ctrlKey)) || (p.preventDefault(), p.stopPropagation(), m());
            }
          }
        ),
        r ? /* @__PURE__ */ g(ne, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (p) => p.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ g(ar, { size: 13, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ g("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
function dS(e) {
  var f;
  const t = I(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, s = I(null), a = (n == null ? void 0 : n.tool) ?? null, i = n == null ? void 0 : n.setTool;
  D(() => {
    r && (i == null || i(null));
  }, [r, i]), D(() => {
    a && o(!1);
  }, [a, o]), D(() => {
    if (!r) return;
    const h = (b) => {
      b.key === "Escape" && (b.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", h, !0), () => window.removeEventListener("keydown", h, !0);
  }, [r, o]);
  const c = !!((f = e.notes) != null && f.state.open && !e.notes.state.open.editing);
  D(() => {
    var b;
    if (!c) return;
    if (r) {
      (b = t.current.notes) == null || b.state.close();
      return;
    }
    const h = (y) => {
      var m;
      y.key !== "Escape" || y.defaultPrevented || (y.preventDefault(), y.stopImmediatePropagation(), (m = t.current.notes) == null || m.state.close());
    };
    return window.addEventListener("keydown", h, !0), () => window.removeEventListener("keydown", h, !0);
  }, [c, r]);
  const l = _((h, b = () => !1) => {
    var p;
    const { notes: y, stage: m } = t.current, w = (p = m.current) == null ? void 0 : p.aspectOf(h);
    if (!y || !w) return [];
    const { open: v } = y.state;
    return oS({
      notes: y.state.notes,
      page: h,
      aspect: w,
      right: m.current.onRightHand(h),
      measure: Rl,
      hidden: v != null && v.editing ? v.id : null,
      moved: s.current,
      pointed: y.pointed && b(y.pointed.serial) ? y.pointed : null
    });
  }, []), u = q(() => ({
    at: (h) => sS(l(h.page), h.x, h.y),
    leave: () => {
      var b, y, m;
      const h = (b = t.current.notes) == null ? void 0 : b.state;
      return h != null && h.open ? (h.open.editing ? (m = (y = document.activeElement) == null ? void 0 : y.blur) == null || m.call(y) : h.close(), !0) : !1;
    },
    open: (h) => {
      var m;
      const b = (m = t.current.notes) == null ? void 0 : m.state, y = b == null ? void 0 : b.notes.find((w) => w.id === h);
      y && b.setOpen({ id: h, editing: ls(y) && !nS(y.body) });
    },
    stick: (h) => {
      const { notes: b, pane: y, setSheet: m } = t.current;
      m(!1), b == null || b.state.startDraft(aS(h, y, b.versionId));
    },
    drag: (h) => {
      s.current = h, t.current.refresh();
    },
    drop: () => {
      var k, S;
      const h = s.current, { notes: b, history: y } = t.current, m = h && ((k = b == null ? void 0 : b.state.notes.find((P) => P.id === h.id)) == null ? void 0 : k.anchor), w = h && ((S = l(h.page).find((P) => P.id === h.id)) == null ? void 0 : S.box);
      if (s.current = null, !h || !m || !w) {
        t.current.refresh();
        return;
      }
      const v = { ...m, page: h.page, itemId: null, point: { x: w.x + w.w / 2, y: w.y } }, p = (P) => {
        var E;
        return (E = t.current.notes) == null ? void 0 : E.state.move(h.id, P);
      };
      p(v), y.push({ undo: () => p(m), redo: () => p(v) });
    }
  }), [l]), d = _(() => t.current.notes ? { ...u, sheet: t.current.sheet } : null, [u]);
  return { on: l, forHand: d };
}
const oi = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), si = 1600;
function Lr(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function fS(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, s) => s + 1), r = await Promise.all(n.map(async (o) => {
    const { width: s, height: a } = (await e.getPage(o)).getViewport({ scale: 1 });
    return s / a;
  }));
  return r.sort((o, s) => o - s)[Math.floor(r.length / 2)];
}
function hS({ book: e }) {
  var me;
  const t = ((me = lr()) == null ? void 0 : me.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: s, lit: a, sheet: i, setSheet: c, toggleLamp: l, onDesk: u, onLit: d, onPage: f, onZoom: h, page: b, pageTo: y } = e, m = I(null), w = I(null), v = I(null), p = I(null), k = Sl(), S = I({ tools: k, history: s, pane: r });
  S.current = { tools: k, history: s, pane: r };
  const P = I(/* @__PURE__ */ new Set()), E = _((H) => (P.current.add(H), () => {
    P.current.delete(H);
  }), []), A = I({ serial: 0, over: 0 }), M = I(null), L = I(null), x = I(e.page);
  x.current = e.page;
  const [T, R] = N("loading"), $ = _((H) => (H !== A.current.serial && (A.current = { serial: H, over: performance.now() + si }, setTimeout(() => O.current(), si + 20)), performance.now() < A.current.over), []), O = I(() => {
  }), { on: W, forHand: ae } = dS({ notes: k.notes, ink: k.ink, pane: r, history: s, sheet: i, setSheet: c, stage: L, refresh: () => O.current() }), U = _(() => {
    var oe;
    const H = L.current, B = M.current;
    if (!H || !B) return;
    const J = p.current, G = w.current, ee = ((oe = globalThis.getSelection) == null ? void 0 : oe.call(globalThis)) ?? null, ce = !!(G && (ee != null && ee.rangeCount) && !ee.isCollapsed && G.contains(ee.getRangeAt(0).startContainer)) ? Lc(ee) : [], ie = J != null && J.marking ? "mark" : "pick";
    H.setMarks((z) => {
      var re, ve;
      const Y = W(z, $), Z = S.current.tools.paint(z, S.current.pane).map((se) => se.kind === "highlight" && se.pointed && !$(se.pointed) ? { ...se, pointed: void 0 } : se);
      ((re = J == null ? void 0 : J.live) == null ? void 0 : re.page) === z && Z.push({ kind: "stroke", id: `live-${J.live.stroke.points.length}`, ...J.live.stroke });
      const V = (ve = ce.find((se) => se.page === z)) == null ? void 0 : ve.rects;
      if (!Z.length && !V && !Y.length) return null;
      const de = !!(J != null && J.touch && !J.marking && ce.length === 1), fe = JSON.stringify([
        Z.map((se) => se.kind === "highlight" ? [se.id, se.pointed ?? 0, se.rects.length] : [se.id, se.color, se.points.length]),
        (V == null ? void 0 : V.map((se) => [se.x, se.y, se.w, se.h].map((K) => +K.toFixed(5)))) ?? null,
        ie,
        de,
        Y
      ]);
      return { paints: Z, notes: Y, selection: V ? { rects: V, tone: ie, ends: de } : null, key: fe };
    }, (z) => Oc(`var(--${z})`, B));
  }, [W, $]);
  O.current = U, D(() => {
    const H = M.current;
    if (!H || !n || t < 1) return;
    let B = null, J = !1;
    R("loading");
    const G = oi(H.clientWidth), ee = new ResizeObserver(() => {
      Object.assign(G, oi(H.clientWidth)), B == null || B.resize();
    }), ge = qk(m.current.parentElement, H, () => B && {
      book: B.outline(),
      things: B.desk.spots().map(({ x: V, y: de, w: fe, h: re }) => ({ left: V - fe / 2, right: V + fe / 2, top: de - re / 2, bottom: de + re / 2 }))
    }), ce = () => B == null ? void 0 : B.setBackground(getComputedStyle(H).backgroundColor), ie = new MutationObserver(ce);
    (async () => {
      const [{ BookStage: V }, de] = await Promise.all([import("./book-stage-Ckj3mF3v.js"), fS(n, t)]);
      if (J) return;
      B = L.current = new V({
        canvas: H,
        pdf: n,
        numPages: t,
        aspect: de,
        room: G,
        onPage: f,
        onZoom: h,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var re;
          return (re = m.current) == null ? void 0 : re.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const re of P.current) re();
          u(!!(B != null && B.desk.on)), d(!!(B != null && B.desk.lit)), ge.check();
        },
        page: x.current,
        background: getComputedStyle(H).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const fe = v.current = new Jk(w.current, S.current.pane, n);
      p.current = new tS(B, fe, () => ({
        notes: ae(),
        ink: S.current.tools.ink,
        marker: S.current.tools.marker,
        history: S.current.history,
        pane: S.current.pane
      }), U), o.current = {
        goToPage: (re) => B == null ? void 0 : B.goToPage(re),
        turn: (re) => B == null ? void 0 : B.turn(re),
        zoomBy: (re) => B == null ? void 0 : B.zoomBy(re),
        zoomReset: () => B == null ? void 0 : B.zoomReset(),
        toggleLamp: () => B == null ? void 0 : B.desk.toggleLamp()
      }, B.reportAgain(), U(), ee.observe(H), ie.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), R("ready");
    })().catch((V) => {
      J || (console.warn("[reader] 书本没打开：", V), R("failed"));
    });
    const oe = (V) => {
      V.preventDefault();
      const { deltaX: de, deltaY: fe, deltaMode: re, ctrlKey: ve, metaKey: se } = V;
      B == null || B.wheel({ ...Lr(V, H), deltaX: de, deltaY: fe, deltaMode: re, ctrlKey: ve, metaKey: se });
    }, z = (V) => {
      var fe;
      if (V.defaultPrevented || V.metaKey || V.ctrlKey || V.altKey || V.shiftKey || V.key !== "ArrowLeft" && V.key !== "ArrowRight") return;
      const de = V.target;
      (fe = de == null ? void 0 : de.closest) != null && fe.call(de, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || Gi(de) || (V.preventDefault(), B == null || B.turn(V.key === "ArrowRight" ? 1 : -1));
    }, Y = m.current;
    Y == null || Y.addEventListener("wheel", oe, { passive: !1 });
    const Z = Y ? mc(Y, () => {
      if (!(B != null && B.zoomed) || B.pointers.size) return null;
      const V = B.takeHold();
      return { move: (de, fe) => B == null ? void 0 : B.carry(V, de, fe), cursor: B.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", z), () => {
      var V, de;
      J = !0, ee.disconnect(), ie.disconnect(), ge.stop(), Y == null || Y.removeEventListener("wheel", oe), Z == null || Z(), window.removeEventListener("keydown", z), o.current = null, (V = p.current) == null || V.drop(), p.current = null, (de = v.current) == null || de.clear(), v.current = null, L.current = null, B == null || B.dispose();
    };
  }, [n, t, o, u, d, f, h, U, ae]), D(() => {
    var H;
    T === "ready" && ((H = v.current) == null || H.show(b === y ? [b] : [b, y]).catch(() => {
    }));
  }, [T, b, y, n]), D(U, [U, k, T]), D(() => {
    let H = 0;
    const B = () => {
      cancelAnimationFrame(H), H = requestAnimationFrame(U);
    };
    return document.addEventListener("selectionchange", B), () => {
      cancelAnimationFrame(H), document.removeEventListener("selectionchange", B);
    };
  }, [U]), D(() => {
    const H = m.current;
    if (H)
      return gb(H, {
        flatten: (B, J) => {
          var oe, z;
          const G = M.current, ee = G == null ? void 0 : G.getBoundingClientRect(), ge = ee && ((oe = L.current) == null ? void 0 : oe.spotAt(B - ee.left, J - ee.top)), ce = ge && ((z = v.current) == null ? void 0 : z.slotOf(ge.page));
          if (!ce) return null;
          const ie = ce.slot.getBoundingClientRect();
          return { target: ce.slot, clientX: ie.left + ge.x * ie.width, clientY: ie.top + ge.y * ie.height };
        },
        project: (B) => {
          var oe, z, Y;
          const J = [...((oe = w.current) == null ? void 0 : oe.children) ?? []].find((Z) => {
            const V = Z.getBoundingClientRect();
            return B.left < V.right && B.right > V.left;
          }), G = J && Ko(J), ee = (z = M.current) == null ? void 0 : z.getBoundingClientRect();
          if (!G || !ee) return null;
          const ge = [];
          for (const Z of [B.left, B.right])
            for (const V of [B.top, B.bottom]) {
              const de = (Y = L.current) == null ? void 0 : Y.pointOf(G.page, (Z - G.left) / G.width, (V - G.top) / G.height);
              if (!de) return null;
              ge.push(de);
            }
          const ce = ge.map((Z) => Z[0] + ee.left), ie = ge.map((Z) => Z[1] + ee.top);
          return { left: Math.min(...ce), right: Math.max(...ce), top: Math.min(...ie), bottom: Math.max(...ie) };
        }
      });
  }, []), D(() => {
    const H = M.current, B = (J) => {
      var G;
      (G = p.current) != null && G.dragged && J.stopPropagation();
    };
    return H == null || H.addEventListener("click", B), () => H == null ? void 0 : H.removeEventListener("click", B);
  }, [n]);
  const Q = (H) => (B) => {
    var Y;
    const J = p.current;
    if (!J || B.button > 0) return;
    if (H === "down" && B.currentTarget.setPointerCapture(B.pointerId), B.pointerType === "touch") {
      const { clientX: Z, clientY: V } = Lr(B, B.currentTarget);
      (Y = L.current) == null || Y.desk.point(H === "up" ? null : [Z, V]);
    }
    const { pointerId: G, pointerType: ee, buttons: ge, width: ce, height: ie, timeStamp: oe, type: z } = B;
    J[H]({ pointerId: G, pointerType: ee, buttons: ge, width: ce, height: ie, timeStamp: oe, type: z, ...Lr(B, B.currentTarget) });
  };
  return /* @__PURE__ */ C("div", { ref: m, className: "reader-book", "data-reader-book": T, onPointerMoveCapture: (H) => {
    var J, G;
    const B = H.pointerType === "touch" ? null : (J = M.current) == null ? void 0 : J.getBoundingClientRect();
    B && ((G = L.current) == null || G.desk.point([H.clientX - B.left, H.clientY - B.top]));
  }, onPointerLeave: () => {
    var H, B;
    !((H = k.ink) != null && H.tool) && !i && ((B = L.current) == null || B.desk.point(null));
  }, children: [
    /* @__PURE__ */ g(
      "canvas",
      {
        ref: M,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: Q("down"),
        onMouseDown: (H) => {
          var B;
          (B = p.current) != null && B.dragged && H.preventDefault();
        },
        onPointerMove: Q("move"),
        onPointerUp: Q("up"),
        onPointerCancel: Q("up")
      },
      ai(n)
    ),
    T === "ready" ? /* @__PURE__ */ g(Xk, { stage: L, ink: k.ink, lit: a, onLamp: l, pad: !!k.notes, sheet: i, onSheet: c, onFrame: E }, `desk-${ai(n)}`) : null,
    T === "ready" && k.notes ? /* @__PURE__ */ g(cS, { stage: L, notes: k.notes, history: s, pages: [b, y], onFrame: E }) : null,
    /* @__PURE__ */ g("div", { ref: w, className: "reader-book-flat" }),
    T === "ready" ? null : /* @__PURE__ */ g("p", { className: "reader-book-note", role: "status", children: T === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const Cr = /* @__PURE__ */ new WeakMap();
let mS = 1;
function ai(e) {
  return e ? (Cr.has(e) || Cr.set(e, mS++), Cr.get(e)) : 0;
}
function pS(e, t) {
  const n = I([]), r = I([]), o = I(Promise.resolve()), [, s] = N(0), a = _(() => s((h) => h + 1), []);
  D(() => {
    n.current = [], r.current = [], a();
  }, [t, a]);
  const i = _((h) => {
    n.current = [...n.current.slice(-49), h], r.current = [], a();
  }, [a]), c = _((h, b, y) => {
    const m = h.current.pop();
    m && (b.current.push(m), o.current = o.current.then(() => m[y]()).catch(() => {
    }), a());
  }, [a]), l = _(() => c(n, r, "undo"), [c]), u = _(() => c(r, n, "redo"), [c]);
  D(() => {
    if (!e) return;
    const h = (b) => {
      !(b.metaKey || b.ctrlKey) || b.altKey || b.key.toLowerCase() !== "z" || b.target instanceof Element && b.target.closest("input, textarea, select, [contenteditable='true']") || !(b.shiftKey ? r : n).current.length || (b.preventDefault(), b.stopImmediatePropagation(), b.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", h, !0), () => window.removeEventListener("keydown", h, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return q(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const gS = 350, yS = 300, bS = 1200;
function wS({ persistenceKey: e, available: t, pane: n, documents: r, loadTranslatedPdf: o, currentPage: s, goToPage: a, handle: i }) {
  const [c, l] = N(() => {
    var U;
    return ((U = Ue(e)) == null ? void 0 : U.book) === !0;
  });
  D(() => {
    var U;
    return l(((U = Ue(e)) == null ? void 0 : U.book) === !0);
  }, [e]);
  const u = c && t, [d, f] = N(s), h = I(d);
  h.current = d;
  const [b, y] = N(s), [m, w] = N(1), [v, p] = N(!1), [k, S] = N(!1), [P, E] = N(!1);
  D(() => E(!1), [u, n, e]);
  const A = _(() => {
    var U;
    return (U = i.current) == null ? void 0 : U.toggleLamp();
  }, [i]), M = pS(u, `${e}:${n}`), L = I({ page: s, goToPage: a, syncedAt: -1 / 0 });
  L.current.page = s, L.current.goToPage = a;
  const x = I(void 0), T = _((U) => {
    U ? (f(L.current.page), w(1)) : x.current && (clearTimeout(x.current), x.current = void 0, f((Q) => (queueMicrotask(() => L.current.goToPage(Q)), Q))), nn(e, { book: U }), l(U);
  }, [e]), R = _(() => T(!c), [T, c]), $ = _((U, Q) => {
    f(U), y(Q);
    const pe = hn(U, "cover") === hn(h.current, "cover");
    h.current = U, !pe && (clearTimeout(x.current), x.current = setTimeout(() => {
      x.current = void 0, hn(U, "cover") !== hn(L.current.page, "cover") && (L.current.syncedAt = performance.now(), L.current.goToPage(U));
    }, gS));
  }, []);
  D(() => () => clearTimeout(x.current), []), D(() => {
    if (!u) return;
    i.current || f(s);
    const U = setTimeout(() => {
      var Q;
      x.current || performance.now() - L.current.syncedAt < bS || (Q = i.current) == null || Q.goToPage(s);
    }, yS);
    return () => clearTimeout(U);
  }, [s, u, i]);
  const O = r[n], [W, ae] = N(null);
  return D(() => {
    if (ae(null), !u || O || n !== "translated") return;
    let U = !1;
    return o().then((Q) => {
      U || ae(Q);
    }), () => {
      U = !0;
    };
  }, [u, O, n, o]), q(
    () => ({ on: u, pane: n, pdf: O ?? W, page: d, pageTo: Math.max(d, b), zoom: m, desk: v, lit: k, sheet: P, setSheet: E, history: M, handle: i, setOn: T, toggle: R, toggleLamp: A, onPage: $, onZoom: w, onDesk: p, onLit: S }),
    [u, n, O, W, d, b, m, v, k, P, M, i, T, R, A, $]
  );
}
const vS = ["ink"], kS = { crop: "截图：书本里还不能用" };
function SS() {
  const e = ph(), { boot: t, panes: n, session: r } = e, o = Ak({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: s } = o, a = Ck(o), i = I(null), c = _((be, Ce, wt = "跳转") => {
    var ds;
    s(wt), (ds = i.current) == null || ds.goToPage(be), e.goToPage(be, Ce);
  }, [s, e.goToPage]), l = _((be, Ce, wt = "跳转") => {
    s(wt), e.jumpToAnchor({ block_id: be }, Ce);
  }, [s, e.jumpToAnchor]), u = _((be) => c(be, void 0, "目录"), [c]), d = _((be) => l(be, void 0, "目录"), [l]), f = _((be) => c(be, void 0, "页码"), [c]), h = b0(e.viewStateKey), b = h.panel, y = h.setPanel, m = b !== null, w = ak(), { reserveRight: v } = w, p = m || v > 0, k = b ? iv(b) : 0, S = m ? k : v, P = Tk(e, s), { finder: E, findTerm: A } = P, M = !!E && P.pinned, [L, x] = N(!1), T = L && P.pinned, R = _(() => {
    y(null);
  }, []);
  ik(v, b, R);
  const { liveTranslationVisible: $, setLiveTranslationVisible: O, paneComposition: W, liveToggles: ae, sourceViewOnly: U, visiblePdfMode: Q } = ok(
    e,
    m,
    nk(e.shell.shellWidth, p || M || T)
  );
  Fk(e, U);
  const pe = b || (e.mode === "compare" ? "compare" : "reading"), { docDark: me, toggleDocDark: H } = q0(), { latestLivePage: B, jumpToLatestLivePage: J, offerCompletion: G, setCompletionDismissedKey: ee, sourcePaneAction: ge } = sk(e, {
    liveTranslationVisible: $,
    setLiveTranslationVisible: O,
    liveToggles: ae,
    sourceViewOnly: U,
    visiblePdfMode: Q
  }), ce = _((be) => {
    const Ce = rk(be, e.liveTranslationAvailable);
    Ce !== null && O(Ce), e.setModeKeepingPage(be);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), ie = _((be) => {
    y(be);
  }, []), [oe] = N(S0), z = _((be) => e.jumpToAnchor({ block_id: be }), [e.jumpToAnchor]), Y = _((be) => l(be, void 0, "待改"), [l]), Z = z0(e.sourceOnly ? "" : r.jobId, e.currentPage, Y), [V, de] = N(null), fe = l, { bookmarks: re, onPdfOutline: ve, onPdfDocument: se, zoomItem: K, setZoomItem: he, zoomBlock: ke, closeZoom: $e, zoomDocuments: Fe } = Bk(e), { blockEdit: Ne, editBlock: je, revisedBlocks: We } = mk(e, Q, oe), [Ve, nt] = N(null), Ye = _(() => nt(null), []), rt = ub({ documentId: r.documentId, jobId: r.jobId }), [Ge, dt] = N(!1), Le = Ge ? null : r.translatedLayout, ze = e.sessionFiles.translatedUrl, Be = I(null), Ke = _(() => {
    var be;
    if (!ze) return Promise.resolve(null);
    if (((be = Be.current) == null ? void 0 : be.url) !== ze) {
      const Ce = Pi(ze).catch((wt) => (console.warn("[reader] 译文 PDF 没读到：", wt), Be.current = null, null));
      Be.current = { url: ze, promise: Ce };
    }
    return Be.current.promise;
  }, [ze]), ye = wS({
    persistenceKey: e.viewStateKey,
    available: Q !== "compare" && e.showHud,
    pane: Q === "translated" ? "translated" : "source",
    documents: Fe,
    loadTranslatedPdf: Ke,
    currentPage: e.currentPage,
    goToPage: e.goToPage,
    handle: i
  }), Ft = _(() => {
    ye.on && ye.setOn(!1), (!ye.on || e.spread === "off") && e.toggleSpread();
  }, [ye, e.spread, e.toggleSpread]);
  kh({
    toggleDocDark: ye.on ? void 0 : H,
    mode: Q,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    zoomBook: ye.on ? i : void 0,
    currentPage: ye.on ? ye.page : e.currentPage,
    numPages: n.hudNumPages,
    goToPage: f,
    spread: ye.on ? "cover" : e.layoutSpread,
    toggleSpread: Ft,
    enabled: e.showHud
  });
  const j = q(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: Ge,
      setUsePdf: dt,
      layout: Le,
      loadPdf: Ke
    }),
    [r.translatedLayout, Ge, Le, Ke]
  ), {
    readerApi: F,
    contributionStore: X,
    contributions: te,
    pageLayers: ue,
    compareVersion: we,
    textMarks: le,
    menuSections: Se,
    pointerTakenId: Ae
  } = ck(e, w, {
    translationVersions: rt,
    bookmarks: re,
    regionHover: oe,
    assistantPanel: b,
    closeAssistant: R,
    openAssistant: ie,
    visiblePdfMode: Q,
    changeWorkspace: ce,
    jumpToBlockIn: fe,
    zoomDocuments: Fe,
    editBlock: Ne.available && !Ne.blockedReason ? je : null,
    translatedPane: j,
    panelHost: V,
    goToPage: c
  }), us = !!Ae, [Nl, _l] = N([]), Ll = q(() => ({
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
    regionHover: oe,
    jumpToBlock: z,
    revisedBlocks: We,
    onPdfOutline: ve,
    onPdfDocument: se,
    zoomBlock: ke,
    textMarks: le,
    pageLayers: ue,
    editBlock: Ne.available ? je : void 0,
    blockEdit: Ne,
    editShowsSource: Q !== "compare",
    findTerm: E === "search" ? A : "",
    compareVersion: we,
    translatedLayout: Le,
    pointerTaken: us,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: U,
    download: e.download,
    goToPage: f,
    assistant: { select: ie, close: R },
    docDark: me,
    toggleDocDark: H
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
    oe,
    z,
    We,
    ve,
    se,
    ke,
    le,
    ue,
    Ne,
    je,
    Q,
    E,
    A,
    we,
    Le,
    us,
    e.sourceOnly,
    U,
    e.download,
    f,
    ie,
    R,
    me,
    H
  ]), Cl = q(() => ({
    currentPage: ye.on ? ye.page : e.currentPage,
    numPages: n.hudNumPages
  }), [ye.on, ye.page, e.currentPage, n.hudNumPages]), $l = [
    Ni,
    `is-workspace-${pe}`,
    m ? "is-assistant-open" : "",
    E ? "is-finder-open" : "",
    M ? "is-sidebar-pinned" : "",
    T ? "is-toc-docked" : "",
    W.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ g(lg, { api: F, store: X, children: /* @__PURE__ */ g(up, { value: Ll, hud: Cl, children: /* @__PURE__ */ C(
    "div",
    {
      className: $l,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": pe,
      "data-pointer-taken": Ae || void 0,
      onContextMenu: (be) => {
        const Ce = H0(be);
        if (!Ce) return;
        const wt = [
          ...kb(),
          ...Qs(te, { ...Wo(be), page: Ce.page })
        ];
        !wt.length && !Se.length || (be.preventDefault(), _l(wt), nt(Ce));
      },
      children: [
        /* @__PURE__ */ C("div", { className: "reader-workspace", children: [
          T ? /* @__PURE__ */ g(Ja, { bookmarks: re, onJumpPage: u, onJumpBlock: d, pinned: !0, docked: !0, onPinChange: x }) : null,
          /* @__PURE__ */ g(Z0, { state: P, bookmarkScope: e.viewStateKey, issues: Z, journal: o, outline: re }),
          /* @__PURE__ */ C("div", { className: "reader-stage", children: [
            /* @__PURE__ */ g(
              eg,
              {
                mode: Q,
                documentReady: !!r.jobId,
                sourceViewOnly: U,
                onModeChange: ce,
                compareExtra: /* @__PURE__ */ g(ho, { place: "compare" }),
                liveTranslation: ae.topBarPill ? {
                  visible: $,
                  state: e.liveTranslation,
                  onToggle: () => O((be) => !be),
                  latestPage: $ ? B : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: J
                } : null,
                completion: G ? {
                  onOpenCompare: () => {
                    ee(e.viewStateKey), ce("compare");
                  }
                } : null,
                start: /* @__PURE__ */ g(Rh, { onBeforeClose: r.prepareClose })
              }
            ),
            T ? null : /* @__PURE__ */ g(Ja, { bookmarks: re, onJumpPage: u, onJumpBlock: d, pinned: L, onPinChange: x }),
            /* @__PURE__ */ g(L0, { active: b }),
            /* @__PURE__ */ g(Pb, { menuItemsAt: (be) => Qs(te, be) }),
            /* @__PURE__ */ g(
              Wp,
              {
                paneComposition: W,
                markdownSplit: m,
                assistantSplit: p,
                fixedPanelWidth: k,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: ge
              }
            ),
            ye.on ? /* @__PURE__ */ g(hS, { book: ye }) : null,
            /* @__PURE__ */ g(Gv, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ g(
              y0,
              {
                mode: Q,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ g(x0, { open: E, onToggle: P.toggleSidebar, issueCount: Z.issues.length }),
                leftSlot: /* @__PURE__ */ g(j0, { edit: Ne }),
                toolsSlot: /* @__PURE__ */ g(ho, { place: "bottom", without: ye.on ? vS : void 0, off: ye.on ? kS : void 0 }),
                spread: { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: Q !== "compare", onToggle: Ft },
                book: {
                  on: ye.on,
                  available: Q !== "compare",
                  zoom: ye.zoom,
                  pageTo: ye.pageTo,
                  tray: /* @__PURE__ */ g(Uk, { history: ye.history, desk: ye.desk, lit: ye.lit, onLamp: ye.toggleLamp, sheet: ye.sheet, onSheet: ye.setSheet }),
                  onTurn: (be) => {
                    var Ce;
                    return (Ce = i.current) == null ? void 0 : Ce.turn(be);
                  },
                  onToggle: ye.toggle,
                  onZoom: (be) => {
                    var Ce;
                    return (Ce = i.current) == null ? void 0 : Ce.zoomBy(be);
                  },
                  onZoomReset: () => {
                    var be;
                    return (be = i.current) == null ? void 0 : be.zoomReset();
                  }
                }
              }
            )
          ] }),
          /* @__PURE__ */ C(
            "aside",
            {
              className: "reader-dock",
              hidden: !p,
              "data-dock": S ? "extension" : m ? "panel" : void 0,
              style: S ? { "--reader-dock-width": `${S}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ g(lv, { active: b }),
                /* @__PURE__ */ g("div", { className: "reader-dock-body", ref: de })
              ]
            }
          )
        ] }),
        m && !k ? /* @__PURE__ */ g(Jv, {}) : null,
        /* @__PURE__ */ g(
          Q0,
          {
            session: r,
            zoomDocuments: Fe,
            translatedLayout: Le,
            zoomItem: K,
            setZoomItem: he,
            closeZoom: $e,
            visiblePdfMode: Q
          }
        ),
        /* @__PURE__ */ g(U0, { menu: Ve, onClose: Ye, actions: Nl, sections: Se }),
        /* @__PURE__ */ g(Fg, { extensions: hr }),
        /* @__PURE__ */ g(k0, {}),
        /* @__PURE__ */ g($k, { page: a.peekingFrom })
      ]
    }
  ) }) });
}
function XS() {
  return /* @__PURE__ */ g(SS, {});
}
export {
  no as I,
  Wg as N,
  WS as P,
  XS as R,
  SS as a,
  KS as b,
  qS as c,
  Ny as d,
  Rc as e,
  Ig as f,
  Rg as g,
  jo as h,
  oc as i,
  US as j,
  jS as k,
  bs as l,
  zg as m,
  Hg as n,
  HS as o,
  zS as p,
  ut as q,
  BS as r,
  VS as s,
  Oe as t,
  tt as u,
  Tl as v
};
//# sourceMappingURL=ReaderApp-BILUJYed.js.map

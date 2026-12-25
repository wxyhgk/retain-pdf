var fc = Object.defineProperty;
var ea = (e) => {
  throw TypeError(e);
};
var hc = (e, t, n) => t in e ? fc(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var rt = (e, t, n) => hc(e, typeof t != "symbol" ? t + "" : t, n), ta = (e, t, n) => t.has(e) || ea("Cannot " + n);
var Qt = (e, t, n) => (ta(e, t, "read from private field"), n ? n.call(e) : t.get(e)), na = (e, t, n) => t.has(e) ? ea("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), ra = (e, t, n, r) => (ta(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as C, jsx as m, Fragment as Ee } from "react/jsx-runtime";
import { useState as A, useEffect as D, useMemo as j, useCallback as L, useRef as N, useLayoutEffect as De, memo as Jt, createContext as Yt, useContext as Et, Fragment as Yn, forwardRef as mc, useImperativeHandle as no, useSyncExternalStore as Lt, Component as pc, Suspense as ro, lazy as oo, useId as Xs } from "react";
import { pdfjs as bn, Page as gc, Document as yc } from "react-pdf";
import { requireAdapter as Gt, getReaderAdapters as Xe } from "./adapters.js";
import { resolveReaderDownloadName as bc, resolveReaderDownloadUrls as wc, READER_PROGRESS_COPY as dt, trimString as Un, READER_DOWNLOAD_ACTIONS as vc, disabledReason as kc } from "./runtime/state.js";
import { r as Sc, b as Tc } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as Tr, isFinishedJobStatus as wn } from "@retainpdf/domain/job";
import { n as Js, d as Ec, f as nr, k as oa, b as Pc, c as xc, j as Ke, p as lt, g as Mc, l as it, i as Ys } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as Rc } from "@retainpdf/api/documents";
import { isReaderTransportError as Ic, createReaderTransportError as Ac } from "./contracts.js";
import { toast as Er, Toaster as Nc } from "sonner";
import { ChevronLeft as ao, PenLine as jn, ZoomIn as _c, Check as so, X as yt, Copy as io, ChevronUp as Lc, ChevronDown as Wn, History as Cc, LoaderCircle as $c, Pin as Gs, LogOut as Dc, FileText as Zs, Columns2 as lo, Languages as Qs, Radio as Oc, ArrowDownToLine as Fc, CheckCircle2 as zc, StickyNote as ei, MessageSquareText as Bc, Trash2 as co, Pencil as ti, NotebookPen as uo, FileImage as Hc, MessageCircle as ni, Scan as Uc, GitCompareArrows as jc, Highlighter as ri, MessageSquarePlus as oi, CodeXml as Wc, Eraser as Kc, Undo2 as ai, BookText as qc, ChevronRight as fo, Minus as si, Plus as ii, ArrowLeft as Vc, Play as Xc, Activity as Jc, CircleHelp as Yc, Download as Gc, Bookmark as Zc, BookOpen as Qc, Contrast as eu, Search as li, PinOff as tu, Redo2 as nu, LampDesk as ru } from "lucide-react";
import { Button as Z, Textarea as ci, IconButton as Mt, Input as ho } from "@retainpdf/ui";
import { e as ui, m as ou, a as di, c as au } from "./markdown-math-B8jhIfTG.js";
import { createPortal as mo } from "react-dom";
const su = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, iu = "", lu = Object.freeze({
  progress: "retainpdf-reader-progress"
}), po = (e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, tS = (...e) => {
  var n;
  return (((n = Xe()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, nS = () => {
  var e, t;
  return ((t = (e = Xe()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, ft = () => Gt("defaultReaderDataPort"), aa = () => Gt("defaultReaderPageConfigPort"), sa = {
  get apiPrefix() {
    return ft().apiPrefix;
  },
  fetchProtected: (...e) => ft().fetchProtected(...e),
  loadMarkdownPayload: (e) => ft().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => ft().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => ft().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => ft().loadJobPayload(e),
  loadReaderPayload: (e, t) => ft().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => ft().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return ft().liveTranslation;
  }
}, fi = {
  messageTargetOrigin: () => aa().messageTargetOrigin(),
  readerJobId: () => aa().readerJobId()
}, hi = () => {
  var e;
  return ((e = Xe()) == null ? void 0 : e.liveTranslation) ?? null;
}, Vt = () => {
  var t;
  const e = Xe();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, Qe = () => {
  const e = Xe();
  if (e != null && e.sessionData) return e.sessionData;
  const t = e == null ? void 0 : e.defaultReaderDataPort;
  if (!t) throw new Error("Reader adapter missing: defaultReaderDataPort (call setReaderAdapters)");
  return {
    loadReaderPayload: t.loadReaderPayload,
    // 旧宿主 / 测试替身可能没有这个方法：缺了就是 undefined，session 照旧一并加载。
    loadReaderOptionalArtifacts: t.loadReaderOptionalArtifacts,
    loadJobPayload: t.loadJobPayload,
    fetchDocumentByJobId: (...n) => Gt("fetchDocumentByJobId")(...n),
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
}, cu = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, uu = () => {
  var e, t;
  return ((t = (e = Xe()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, du = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, fu = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? bc(...e);
}, hu = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? wc(...e);
}, mu = (...e) => Gt("downloadProtectedResource")(...e), pu = (...e) => Gt("failDownloadToast")(...e), rS = (e, t) => Gt("resolveMarkdownAssetUrl")(e, t), ia = "/api/v1", mi = 2 * 1024 * 1024, gu = [500, 2e3];
function pi(e, { onFailure: t, retryDelays: n = gu } = {}) {
  const r = new bn.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
  let a = !1, s = !1;
  const i = async (l, c) => {
    for (let u = 0; ; u += 1) {
      let d;
      try {
        d = await e.fetchRange(l, c);
      } catch (f) {
        if (a) return;
        if (u < n.length) {
          if (await new Promise((y) => setTimeout(y, n[u])), a) return;
          continue;
        }
        o.set(l, c), s || (s = !0, t == null || t(f instanceof Error ? f : new Error(String(f))));
        return;
      }
      a || r.onDataRange(l, d);
      return;
    }
  };
  return r.requestDataRange = (l, c) => void i(l, c), r.retry = () => {
    const l = [...o];
    o.clear(), s = !1;
    for (const [c, u] of l) i(c, u);
  }, r.abort = () => {
    a = !0, o.clear();
  }, r;
}
let la = !1;
function gi() {
  if (la)
    return;
  const e = Vt().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (bn.GlobalWorkerOptions.workerSrc = e, la = !0);
}
const yu = 48 * 1024 * 1024;
function bu(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const wu = 2, Ve = /* @__PURE__ */ new Map();
function Pr(e, t) {
  Ve.delete(e), Ve.set(e, t);
}
function ca(e) {
  if (Ve.size < wu) return;
  const t = Ve.keys().next().value;
  t && Ve.delete(t);
}
async function vu(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function go(e, t = Vt().fetchProtected, n = {}) {
  var u, d, f, y, b, p, h, g, w;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Ve.has(r)) {
    const v = Ve.get(r);
    return Pr(r, v), v;
  }
  const o = new AbortController(), a = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", a, { once: !0 });
  let s;
  try {
    s = await t(r, { signal: o.signal });
  } finally {
    (b = (y = n.signal) == null ? void 0 : y.removeEventListener) == null || b.call(y, "abort", a);
  }
  if (!s.ok) {
    const v = new Error(`读取 PDF 失败 (${s.status})`);
    v.status = s.status;
    const k = await vu(s);
    throw k && (v.reason = k), v;
  }
  const i = ku(r, s, t);
  if (i) {
    o.abort();
    const v = { ranged: i };
    return ca(), Ve.set(r, v), v;
  }
  (h = (p = n.signal) == null ? void 0 : p.addEventListener) == null || h.call(p, "abort", a, { once: !0 });
  let l;
  try {
    l = await s.arrayBuffer();
  } finally {
    (w = (g = n.signal) == null ? void 0 : g.removeEventListener) == null || w.call(g, "abort", a);
  }
  const c = { data: new Uint8Array(l) };
  return Ve.has(r) ? Pr(r, c) : (ca(), Ve.set(r, c)), c;
}
function ku(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < yu ? null : {
    url: e,
    length: o,
    async fetchRange(i, l) {
      const c = await n(e, { headers: { Range: `bytes=${i}-${l - 1}` } });
      if (c.status !== 206) throw new Error(`读取 PDF 片段失败 (${c.status})`);
      return new Uint8Array(await c.arrayBuffer());
    }
  };
}
const Su = { file: null, loading: !1, error: "" }, Tu = { file: null, loading: !0, error: "" };
function Eu(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = A(null);
  if (D(() => {
    if (t || !n) return;
    const s = Ve.get(n);
    if (s) {
      Pr(n, s);
      return;
    }
    const i = new AbortController();
    return go(n, void 0, { signal: i.signal }).then((l) => {
      i.signal.aborted || o({ url: n, file: l, loading: !1, error: "" });
    }).catch((l) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (l == null ? void 0 : l.message) || String(l) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Su;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = Ve.get(n);
  return a ? { file: a, loading: !1, error: "" } : Tu;
}
async function yi(e, t) {
  gi();
  const n = await go(po(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = Vt(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: mi,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await bn.getDocument({ ...o, data: n.data }).promise;
  let a = () => {
  };
  const s = new Promise((l, c) => a = c);
  s.catch(() => {
  });
  const i = bn.getDocument({ ...o, range: pi(n.ranged, { onFailure: (l) => a(l) }) });
  try {
    return await Promise.race([i.promise, s]);
  } catch (l) {
    throw i.destroy().catch(() => {
    }), l;
  }
}
function Pu() {
  const e = () => {
    var r;
    return Sc(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = A(e);
  return D(() => {
    var i, l, c, u;
    const r = () => n(e()), o = (l = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : l.bind(globalThis.history), a = (u = (c = globalThis.history) == null ? void 0 : c.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let s = !1;
    if (o && a)
      try {
        const d = (f) => function(...y) {
          const b = f.apply(this, y);
          return r(), globalThis.dispatchEvent(new Event("pushstate")), globalThis.dispatchEvent(new Event("replacestate")), globalThis.dispatchEvent(new Event("locationchange")), b;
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
function xu() {
  const e = Pu(), t = j(() => du(fi), [e]), n = j(() => uu(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Mu(e) {
  const {
    routeDocumentId: t,
    jobId: n,
    sessionIdentity: r,
    sessionIdentityRef: o,
    documentIdRef: a,
    sessionJobIdRef: s,
    switchToSourceMode: i
  } = e, [l, c] = A({
    documentId: "",
    jobId: ""
  }), [u, d] = A({
    documentId: "",
    jobId: ""
  }), f = l.documentId === t ? l.jobId : "", y = u.documentId === t ? u.jobId : "", b = n || f, [p, h] = A({
    jobId: "",
    documentId: ""
  }), g = p.jobId === b ? p.documentId : "", w = t || g, v = !!t && !b, [k, S] = A(null), x = (k == null ? void 0 : k.sessionIdentity) === r && k.documentId === w ? k : null, T = v || !!x, R = L((F) => {
    const P = `${F.documentId || ""}`.trim();
    if (!P || a.current && a.current !== P) return;
    if (!a.current && s.current)
      h({
        jobId: s.current,
        documentId: P
      });
    else if (!a.current)
      return;
    const E = `${F.revision || ""}`.trim() || `${Date.now()}`;
    S({
      documentId: P,
      revision: E,
      sessionIdentity: o.current
    }), i();
  }, []);
  D(() => {
    S((F) => F && F.sessionIdentity !== r ? null : F);
  }, [r]);
  const M = L((F) => {
    switch (F.type) {
      case "resolved-document-job":
        c({ documentId: F.documentId, jobId: F.jobId });
        break;
      case "cleared-resolved-document-job":
        c({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: F.documentId, jobId: F.jobId });
        break;
      case "resolved-job-document":
        h((P) => P.jobId === F.jobId && P.documentId === F.documentId ? P : { jobId: F.jobId, documentId: F.documentId });
        break;
      case "committed-source":
        S({
          documentId: F.documentId,
          revision: F.revision,
          sessionIdentity: F.sessionIdentity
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
    rejectedDocumentJobId: y,
    sessionJobId: b,
    resolvedJobDocument: p,
    setResolvedJobDocument: h,
    jobDocumentId: g,
    documentId: w,
    sourceOnly: v,
    committedDocumentSource: k,
    setCommittedDocumentSource: S,
    activeCommittedDocumentSource: x,
    sourceViewOnly: T,
    refreshCommittedDocument: R,
    applyIdentityEvent: M
  };
}
function ua(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Ru(e) {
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
function da(e, t) {
  return po(Tr(e, t));
}
function Iu(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function Au(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !Iu(a, t))
      return a.replace(/\.pdf$/i, "");
  }
  return "";
}
function xr({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: lu.progress,
        stage: n,
        percent: e,
        text: t
      },
      fi.messageTargetOrigin()
    );
  } catch {
  }
}
function Kn(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), xr({ percent: t, text: n, stage: r });
}
function Nu(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, l] = A(null), [c, u] = A(null), [d, f] = A(""), [y, b] = A(0), p = d === n ? i : null, h = d === n ? c : null, g = ua(p), w = wn(g), v = L(() => {
    b((M) => M + 1);
  }, []), k = L((M) => {
    l(M.jobPayload), u(M.manifestPayload), f(M.sessionIdentity);
  }, []), S = L((M) => {
    l(null), u(null), f(M);
  }, []), x = N(""), T = N(""), R = L(async () => {
    const M = o.current;
    if (!M || x.current === M) return;
    const F = Qe().loadJobPayload;
    if (typeof F != "function") return;
    const P = a.current.value;
    x.current = M;
    try {
      const E = await F(M);
      if (s.current || a.current.value !== P || o.current !== M || !E || typeof E != "object")
        return;
      const I = ua(E);
      l(E), f(r.current), !wn(I) && T.current === M && (T.current = ""), I === "succeeded" && T.current !== M && (T.current = M, b((O) => O + 1));
    } catch {
    } finally {
      x.current === M && (x.current = "");
    }
  }, []);
  return D(() => {
    T.current = "";
  }, [n]), D(() => {
    if (!t || w || !p) return;
    const M = window.setInterval(() => {
      document.visibilityState !== "hidden" && R();
    }, 1e3);
    return () => window.clearInterval(M);
  }, [w, R, p, t]), {
    jobPayload: i,
    setJobPayload: l,
    manifestPayload: c,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: p,
    scopedManifestPayload: h,
    jobStatus: g,
    jobTerminal: w,
    jobRefreshRevision: y,
    refreshJobArtifacts: v,
    refreshJobStatus: R,
    publishPayload: k,
    clearPayload: S
  };
}
function Mr(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function _u(e, t) {
  e(t), Mr(t);
}
function Lu(e) {
  const [t, n] = A(e ? "source" : "compare"), r = L((a) => {
    e && a !== "source" || (n(a), Mr(a));
  }, [e]), o = L((a) => {
    _u(n, a);
  }, []);
  return D(() => (e && document.documentElement.classList.add("reader-source-only"), Mr(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function fa(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function Cu(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: fa(n.active_job_id),
    activeVersionId: fa(n.active_version_id)
  };
}
function $u(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function Du(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function Ou(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const Fu = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function zu(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = Fu.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function Bu(e) {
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
async function Rr(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: a, setBoot: s } = e;
  if (!t || a.isInactive())
    return null;
  Kn(s, r, n, "download");
  const i = await go(t, Vt().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (Kn(s, o, n, "download"), i);
}
async function Hu(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Kn(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let a = null, s = null;
  t && o.push(
    Rr({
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
    Rr({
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
function Uu(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function ju({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Rc,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(Uu(o.href, t, a)), !0);
}
function Wu(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Me = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, yo = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Me(t[0]), Me(t[1]), Me(t[2])];
};
function en([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function bi(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Me(t.index));
  if (n < 0 || !(Me(t.width) > 0) || !(Me(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const l = i, c = Array.isArray(l.rect) ? l.rect.map(Me) : [];
    return c.length === 4 && c[2] > c[0] && c[3] > c[1] ? [{ block: `${l.block || ""}`, rect: c, fill: yo(l.fill) }] : [];
  }), o = ha(t.blocks), a = rr(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const l = i, c = `${l.id || ""}`;
    return c ? [{ id: c, cover: rr([l.cover])[0] ?? null, rules: rr(l.rules), blocks: ha(l.blocks) }] : [];
  });
  return { index: n, width: Me(t.width), height: Me(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function rr(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Me) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: yo(n.fill) }] : [];
  });
}
function ha(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = Me(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((a) => {
      const s = a, i = (Array.isArray(s.items) ? s.items : []).flatMap((l) => {
        const c = l;
        return typeof c.tex == "string" ? [{
          x: Me(c.x),
          tex: c.tex,
          display: !!c.display,
          w: Me(c.w),
          h: Me(c.h),
          d: Me(c.d),
          ...typeof c.svg == "string" && c.svg ? { svg: c.svg } : {}
        }] : typeof c.t == "string" && c.t ? [{
          x: Me(c.x),
          t: c.t,
          ...c.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof c.font == "string" && c.font ? { font: c.font } : {}
        }] : [];
      });
      return { text: `${s.text || ""}`, x: Me(s.x), baseline: Me(s.baseline), width: Me(s.width), justified: !!s.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: yo(n.color), lines: o }];
  });
}
function Ku(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = bi(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function qu(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Me(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return Ku(a, o);
}
const Vu = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), Xu = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function Ju(e) {
  const t = `${e || ""}`.trim();
  return Vu.has(t) ? t : "not_kept";
}
const ma = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, Yu = (e) => `RPR ${e}`;
async function Ir(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = ma(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: Ju(a.reason), generate: i, source: null };
  const l = /* @__PURE__ */ new Map();
  for (const g of Array.isArray(a.pages) ? a.pages : []) {
    const w = g, v = Math.floor(Me(w.index));
    v >= 0 && l.set(v + 1, `${w.url || `${r}/pages/${v}`}`);
  }
  const c = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((g) => {
    const w = g;
    return w.family && w.url ? [{ key: `${w.key || ""}` || void 0, family: Yu(`${w.family}`), weight: Me(w.weight) || 400, url: `${w.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((g) => `${g}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((g) => Math.floor(Me(g))) : [], y = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(g) {
      const w = f.indexOf(g - 1);
      return w >= 0 ? w + 1 : null;
    }
  } : null, b = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), h = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(l.keys()),
    fonts: c,
    background: y,
    loadPage(g) {
      const w = l.get(g);
      if (!w) return Promise.resolve(null);
      let v = b.get(g);
      return v || (v = n(w).then(async (k) => k.ok ? bi(ma(await k.json())) : null).catch(() => null), b.set(g, v)), v;
    },
    loadMath(g) {
      let w = p.get(g);
      return w || (w = n(`${r}/${g.replace(/^\/+/, "")}`).then(async (v) => v.ok ? v.text() : null).catch(() => null), p.set(g, w)), w;
    },
    async loadFont(g) {
      const w = await n(g.url);
      if (!w.ok) throw new Error(`字体 HTTP ${w.status}`);
      return w.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: h };
}
function Gu(e, t = fetch) {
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
function wi(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const pa = /* @__PURE__ */ new Set();
async function Zu(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (pa.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), pa.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function vi(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await Zu(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function Qu() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const ed = 5e3, td = 360;
function ki() {
  try {
    const e = sa.fetchProtected;
    return {
      apiPrefix: sa.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? po(t) : t, n))
    };
  } catch {
    return null;
  }
}
function nd(e, t) {
  const [n, r] = A({ status: "idle" }), [o, a] = A(0), s = N(Qu()).current, i = N(ki()).current;
  D(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const b = await qu(s);
        d = b ? Gu(b) : null;
      } else {
        const b = await Ir(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!b.source) {
          if (u) {
            const p = Xu.has(b.reason || "");
            r((h) => h.status === "generating" || p ? { status: "generating" } : { status: "unavailable", reason: b.reason || "not_kept", generate: b.generate });
          }
          return;
        }
        d = b.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, y = await vi(f.fonts, (b) => f.loadFont(b));
      if (u) {
        if (!y) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: wi(f.fonts) });
      }
    })().catch((d) => {
      console.warn("[render-layout] 版面没读到：", d), u && r({ status: "unavailable", reason: "failed", generate: null });
    }), () => {
      u = !1;
    };
  }, [s, t, e, i, o]);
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
      if (u += 1, u > td) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      Ir(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((y) => y + 1));
      }).catch(() => {
      });
    }, ed);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: c };
}
const rd = 3e3, od = ["erase", "tables"];
function ad(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function sd(e) {
  return !!(e && e.fonts.length && od.every((t) => e.features.has(t)));
}
async function id(e, { signal: t, waitMs: n = rd } = {}) {
  const r = ki();
  if (!e || !r || ad()) return null;
  const o = (async () => {
    const l = (await Ir(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !sd(l) || t != null && t.aborted ? null : await vi(l.fonts, (u) => l.loadFont(u)) ? { source: l, fontFamily: wi(l.fonts) } : null;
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
const Rn = {
  regions: null,
  metadata: null
};
function ld(e) {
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
    switchSessionMode: y,
    jobRefreshRevision: b,
    sessionEpochRef: p,
    closingRef: h,
    activeLoadAbortRef: g
  } = e, [w, v] = A(""), [k, S] = A(""), [x, T] = A(null), [R, M] = A(null), [F, P] = A(null), [E, I] = A(!1), [O, _] = A(""), [$, q] = A([]), [K, X] = A(!1), [ae, ne] = A(() => ({
    source: null,
    translated: null
  })), [J, de] = A(
    Rn
  ), [W, Y] = A({
    loading: !0,
    percent: 4,
    text: dt.boot,
    stage: "progress",
    failed: !1
  });
  return D(() => {
    const G = new AbortController(), ce = p.current.value, se = Bu({
      sessionEpochRef: p,
      closingRef: h,
      abort: G,
      sessionEpoch: ce
    });
    g.current = G;
    const le = Qe();
    if (h.current)
      return G.abort(), () => {
        g.current === G && (g.current = null);
      };
    let ie = !1;
    function B(fe, ke) {
      se.markFailed(), X(!0), Y({
        loading: !1,
        percent: 100,
        text: fe,
        stage: "failed",
        failed: !0
      }), xr({ percent: 100, text: ke, stage: "failed" });
    }
    function ee() {
      I(!0), ie || X(!0), Y({
        loading: !1,
        percent: 100,
        text: dt.ready,
        stage: "ready",
        failed: !1
      }), xr({ percent: 100, text: dt.ready, stage: "ready" });
    }
    function te() {
      return c != null && c.documentId ? da(
        c.documentId,
        c.revision
      ) : su() ? iu : le.resolveResourceUrl(Tr(r));
    }
    async function he() {
      var ue;
      let fe = { activeJobId: "", activeVersionId: "" };
      try {
        const we = await ((ue = le.fetchDocument) == null ? void 0 : ue.call(le, r));
        we && (fe = Cu(we));
      } catch {
      }
      const ke = $u({
        link: fe,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!c
      });
      if (ke.kind === "follow-active-job") {
        if (se.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: ke.jobId
        }), ke.activeVersionId ? (c || u({
          type: "committed-source",
          documentId: r,
          revision: ke.activeVersionId,
          sessionIdentity: l
        }), y("source")) : y("compare");
        return;
      }
      if (ke.kind === "open-committed-source") {
        if (se.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: ke.revision,
          sessionIdentity: l
        }), y("source");
        return;
      }
      const me = te();
      if (se.isInactive()) return;
      v(me), S(""), _(""), f(l);
      const U = await Rr({
        url: me,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: se,
        setBoot: Y
      });
      if (!se.isInactive()) {
        if (!U) {
          B("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        T(U), ee();
      }
    }
    async function Se() {
      var We;
      const fe = !c, ke = !!(fe && le.loadSessionSnapshot && le.loadReaderOptionalArtifacts), me = ke ? le.loadReaderOptionalArtifacts(t) : null, U = await ((We = le.loadSessionSnapshot) == null ? void 0 : We.call(le, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: c,
        includeOptionalArtifacts: fe && !ke
      })), ue = U ? {
        jobPayload: U.sourcePayload,
        manifestPayload: U.manifestPayload,
        readerMetadata: U.readerMetadata,
        regionsPayload: U.regions,
        readerErrors: U.readerErrors
      } : await le.loadReaderPayload(t, {
        includeOptionalArtifacts: fe
      });
      if (se.isInactive()) return;
      let we = null;
      if (n && !r)
        if (U && U.linkedDocument !== void 0)
          we = U.linkedDocument;
        else {
          try {
            we = await le.fetchDocumentByJobId(ia, t);
          } catch {
          }
          if (se.isInactive()) return;
        }
      const Ce = Ru(ue.jobPayload) || `${(we == null ? void 0 : we.document_id) || ""}`.trim();
      Ce && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Ce
      });
      const Oe = Du({
        payloadDocumentId: Ce,
        linkedActiveJobId: `${(we == null ? void 0 : we.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(we == null ? void 0 : we.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!c
      });
      if (Oe.kind === "restore-committed-source") {
        if (se.isInactive()) return;
        u({
          type: "committed-source",
          documentId: Oe.documentId,
          revision: Oe.revision,
          sessionIdentity: l
        }), y("source");
        return;
      }
      const Ne = le.resolveReaderSourcePdf(ue.manifestPayload), Ue = le.resolveReaderTranslatedPdfUrl(ue.jobPayload, ue.manifestPayload), je = typeof Ne == "string" ? Ne : le.resolveReaderArtifactUrl(Ne), qe = r || Ce, tt = c != null && c.documentId ? da(
        c.documentId,
        c.revision
      ) : je || (qe ? le.resolveResourceUrl(Tr(qe)) : ""), Je = c ? "" : Ue || "";
      v(tt || ""), S(Je), _(Au(ue.jobPayload, t)), d({
        jobPayload: ue.jobPayload || null,
        manifestPayload: ue.manifestPayload || null,
        sessionIdentity: l
      });
      let nt = null;
      const Ye = () => (nt = Je ? id(t, { signal: se.signal }) : Promise.resolve(null), Hu({
        sourceFinal: tt || "",
        translatedFinal: nt.then((ge) => ge ? "" : Je),
        fence: se,
        setBoot: Y
      })), ut = !!(tt || Je), _e = me && ut ? Ye() : null;
      _e == null || _e.catch(() => {
      });
      const Fe = (ge) => {
        se.isInactive() || (q(c ? [] : Js(ge.regionsPayload)), ne(c ? { source: null, translated: null } : Ec(ge.readerMetadata)), de(c ? Rn : ge.readerErrors ?? Rn), X(!0));
      };
      if (me ? (ie = !0, me.then(Fe)) : Fe(ue), !ut) {
        B(dt.failed, dt.failed);
        return;
      }
      const ze = await (_e ?? Ye());
      if (ze.status !== "inactive") {
        if (ze.status === "incomplete") {
          B("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        T(ze.sourceBytes), M(ze.translatedBytes), P(await nt ?? null), ee();
      }
    }
    async function be() {
      I(!1), T(null), M(null), P(null), q([]), X(!1), ne({ source: null, translated: null }), de(Rn), Kn(Y, 8, dt.metadata, "metadata");
      try {
        if (s) {
          await he();
          return;
        }
        if (!t) {
          B(dt.failed, dt.failed);
          return;
        }
        await Se();
      } catch (fe) {
        if (se.isClosedOrStale() || (fe == null ? void 0 : fe.name) === "AbortError") return;
        se.markFailed();
        const ke = Number(fe == null ? void 0 : fe.status), me = `${(fe == null ? void 0 : fe.reason) || ""}`, U = zu({ status: ke, reason: me, sessionJobId: t });
        if (U && (await ju({
          apiPrefix: ia,
          documentId: U,
          expiredJobId: t
        }) || se.isClosedOrStale()))
          return;
        if (Ou({
          status: ke,
          reason: me,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), y("source");
          return;
        }
        const ue = fe instanceof Error ? fe.message : dt.failed;
        B(ue, ue);
      }
    }
    return be(), () => {
      G.abort(), g.current === G && (g.current = null);
    };
  }, [t, r, o, a, s, i, c, b, n, l, u, d, f, y]), {
    sourceUrl: w,
    translatedUrl: k,
    sourceFile: x,
    translatedFile: R,
    translatedLayout: F,
    assetsReady: E,
    title: O,
    regions: $,
    regionsSettled: K,
    readerMetadata: ae,
    readerErrors: J,
    boot: W
  };
}
function cd() {
  const e = N(!1), t = N(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = xu(), s = N({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = N(a), l = N(""), c = N(""), u = N(() => {
  }), d = L(() => u.current(), []), f = Mu({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: a,
    sessionIdentityRef: i,
    documentIdRef: l,
    sessionJobIdRef: c,
    switchToSourceMode: d
  }), {
    sessionJobId: y,
    documentId: b,
    sourceOnly: p,
    sourceViewOnly: h
  } = f, { mode: g, setMode: w, switchSessionMode: v } = Lu(h);
  u.current = () => {
    v("source");
  }, i.current = a, l.current = b, c.current = y;
  const k = Nu({
    sessionJobId: y,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: c,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: S,
    scopedManifestPayload: x,
    jobStatus: T,
    jobTerminal: R,
    jobRefreshRevision: M,
    refreshJobArtifacts: F,
    refreshJobStatus: P
  } = k, E = ld({
    sessionJobId: y,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: p,
    locationKey: n,
    sessionIdentity: a,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: k.publishPayload,
    clearPayload: k.clearPayload,
    switchSessionMode: v,
    jobRefreshRevision: M,
    sessionEpochRef: s,
    closingRef: e,
    activeLoadAbortRef: t
  }), I = L(() => {
    var _;
    e.current = !0, (_ = t.current) == null || _.abort();
  }, []), O = j(
    () => ({
      fetchProtected: Qe().fetchProtected,
      jobId: y,
      jobPayload: S,
      manifestPayload: x,
      sourceUrl: E.sourceUrl,
      translatedUrl: E.translatedUrl,
      sourceOnly: h
    }),
    [y, S, x, E.sourceUrl, E.translatedUrl, h]
  );
  return {
    jobId: y,
    jobStatus: T,
    workflow: `${(S == null ? void 0 : S.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: R,
    documentId: b,
    sessionIdentity: a,
    sourceOnly: p,
    mode: g,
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
    download: O,
    refreshJobArtifacts: F,
    refreshJobStatus: P,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: I
  };
}
const ud = 160, dd = 8, fd = 0;
function hd() {
  const e = N(null), [t, n] = A(null), [r, o] = A(fd), a = L((s) => {
    e.current = s, n(s);
  }, []);
  return D(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (c) => {
      !Number.isFinite(c) || c < ud || o((u) => Math.abs(u - c) < dd ? u : c);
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
function md(e) {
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
const or = { source: 0, translated: 0 };
function pd(e, t) {
  const {
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    sourceUrl: a,
    translatedUrl: s,
    sourceFile: i,
    translatedFile: l
  } = e, c = `${(t == null ? void 0 : t.identityKey) || ""}\0${a}\0${s}`, u = N(c);
  u.current = c;
  const [d, f] = A(() => ({
    identity: c,
    pages: or
  })), [y, b] = A(() => ({ identity: c, tick: 0 })), p = d.identity === c ? d.pages : or, h = y.identity === c ? y.tick : 0, g = md({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!l || !!e.translatedHtml
  }), { primaryPane: w } = g, v = L((P, E) => {
    u.current === c && f((I) => {
      const O = I.identity === c ? I.pages : or;
      return O[E] === P && I.identity === c ? I : {
        identity: c,
        pages: { ...O, [E]: P }
      };
    });
  }, [c]), k = N(null), S = L(() => {
    k.current && clearTimeout(k.current);
    const P = c;
    k.current = setTimeout(() => {
      k.current = null, u.current === P && b((E) => ({
        identity: P,
        tick: E.identity === P ? E.tick + 1 : 1
      }));
    }, 60);
  }, [c]);
  D(() => (k.current && (clearTimeout(k.current), k.current = null), f((P) => P.identity === c && P.pages.source === 0 && P.pages.translated === 0 ? P : { identity: c, pages: { source: 0, translated: 0 } }), b((P) => P.identity === c && P.tick === 0 ? P : { identity: c, tick: 0 }), () => {
    k.current && (clearTimeout(k.current), k.current = null);
  }), [c]);
  const x = j(
    () => Math.max(p.source, p.translated),
    [p]
  ), T = w === "translated" ? p.translated : p.source || p.translated, R = t == null ? void 0 : t.userZoom, M = t == null ? void 0 : t.shellWidth, F = `${c}-${h}-${R}-${n}-${p.source}-${p.translated}-${M}`;
  return {
    ...g,
    numPagesByPane: p,
    hudNumPages: x,
    primaryNumPages: T,
    metricsTick: h,
    onNumPages: v,
    onMetrics: S,
    rowSyncRevision: F
  };
}
const xe = "data-reader-page", Pe = "data-reader-pane", Gn = "data-natural-height", Si = "reader-react-root", Ti = "reader-react-grid", Ei = "reader-react-scroll-shell", Pn = "reader-react-pdf-pane", Pi = "reader-react-pdf-page", qn = "reader-react-pdf-page-placeholder", bo = "reader-react-pdf-page-slot";
function Vn(e, t) {
  const n = e != null ? `[${xe}="${e}"]` : `[${xe}]`;
  return t ? `${n}[${Pe}="${t}"]` : n;
}
function wo() {
  return `.${bo}[${xe}]`;
}
function Xn(e) {
  return Number(e.getAttribute(xe));
}
const xi = 0.25, Jn = 1, gd = 0.05, xn = 0.5, yd = 16, bd = 8, Mi = yd + bd, wd = 720;
function jt() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Ri(e) {
  return Number.isFinite(e) && e < wd;
}
function Ht(e, t = Number.POSITIVE_INFINITY) {
  return Ri(t) && (e === "source" || e === "translated") ? Jn : xn;
}
function pt(e) {
  return Number.isFinite(e) ? Math.min(Jn, Math.max(xi, e)) : xn;
}
function vn(e, t) {
  const n = pt(Number(e) + t * gd);
  return Math.round(n * 100) / 100;
}
function vd(e) {
  return Math.round(pt(e) * 100);
}
function Ii(e) {
  const n = (Number(e) || 0) - Mi;
  return Math.max(160, Math.floor(n));
}
function kd(e, t = xn) {
  const n = pt(t);
  return Ii((Number(e) || 0) * n);
}
function Sd(e, t) {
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
const Td = 8;
function Ed(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Td ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Ai = 200, Pd = 960;
function xd(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function Md(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < Pd ? "off" : e;
}
function Ar(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Rd(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function ga(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), a = Rd(Ar(e, n) + t, n);
  return Math.min(o, Math.max(1, a));
}
const Id = [
  "markdown",
  "annotations"
], Ad = Id;
function Ni(e) {
  return Ad.includes(e);
}
const Nd = "retainpdf:reader:view:v1:", ya = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), _d = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function _i() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Nr(e) {
  return `${e || ""}`.trim();
}
function Ld({
  documentId: e,
  jobId: t
}) {
  const n = Nr(e);
  if (n) return `document:${n}`;
  const r = Nr(t);
  return r ? `job:${r}` : "";
}
function Li(e) {
  const t = Nr(e);
  return t ? `${Nd}${t}` : "";
}
function Cd(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function $d(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!ya.has(t) || !ya.has(n) || t === n))
    return { left: t, right: n };
}
function Dd(e) {
  return e === null ? null : Ni(e) ? e : void 0;
}
function Od(e) {
  return _d.has(e) ? e : void 0;
}
function Ci(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = Cd(t.anchor), r = Number(t.zoom), o = Od(t.mode), a = xd(t.spread), s = $d(t.splitLayout), i = Dd(t.assistantPanel);
  return {
    schema: "retainpdf_reader_view_v1",
    ...n ? { anchor: n } : {},
    ...Number.isFinite(r) ? { zoom: Math.max(0.25, Math.min(1, r)) } : {},
    ...o !== void 0 ? { mode: o } : {},
    ...a !== void 0 ? { spread: a } : {},
    ...t.book === !0 ? { book: !0 } : {},
    ...s !== void 0 ? { splitLayout: s } : {},
    ...i !== void 0 ? { assistantPanel: i } : {},
    updatedAt: Number.isFinite(Number(t.updatedAt)) ? Number(t.updatedAt) : 0
  };
}
function He(e, t = _i()) {
  const n = Li(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? Ci(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Zt(e, t, n = _i()) {
  const r = Li(e);
  if (!r || !n) return null;
  const o = He(e, n), a = Ci({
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
function Fd(e, t, n = "") {
  var f;
  const [r, o] = A(() => {
    var y;
    return ((y = He(n)) == null ? void 0 : y.zoom) ?? Ht(e, jt());
  }), a = N(r), s = N(n);
  a.current = r;
  const i = N(1), l = N(((f = He(n)) == null ? void 0 : f.zoom) !== void 0);
  D(() => {
    var p;
    if (s.current === n) return;
    s.current = n;
    const y = (p = He(n)) == null ? void 0 : p.zoom;
    l.current = y !== void 0;
    const b = y ?? Ht(e, jt());
    i.current = 1, a.current = b, o(b);
  }, [e, n]), D(() => {
    if (l.current) return;
    const y = Ht(e, jt()), b = a.current;
    Math.abs(y - b) < 5e-4 || (i.current = 1, a.current = y, o(y));
  }, [e]);
  const c = L((y, b) => {
    const p = pt(y), h = a.current;
    Math.abs(p - h) < 5e-4 || (i.current = (b == null ? void 0 : b.keepScroll) === !1 ? 1 : p / (h || 1), a.current = p, l.current = !0, Zt(s.current, { zoom: p }), o(p));
  }, []), u = L((y) => {
    c(vn(a.current, y));
  }, [c]), d = L((y) => {
    c(Ht(y));
  }, [c]);
  return De(() => {
    const y = i.current;
    Math.abs(y - 1) < 1e-3 || (i.current = 1, Sd(t == null ? void 0 : t.current, y));
  }, [r, t]), { userZoom: r, onZoomChange: c, stepZoom: u, resetZoom: d };
}
function zd(e, t) {
  const [n, r] = A(() => {
    var u;
    return ((u = He(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = N(n === "off" ? "cover" : n), a = N(e), s = N(n);
  s.current = n;
  const i = N(t);
  i.current = t, D(() => {
    var d;
    if (a.current === e) return;
    a.current = e;
    const u = ((d = He(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const l = L((u) => {
    var d;
    u !== s.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), s.current = u, Zt(a.current, { spread: u }), r(u));
  }, []), c = L(() => {
    l(s.current === "off" ? o.current : "off");
  }, [l]);
  return { spread: n, setSpread: l, toggleSpread: c };
}
const Bd = 160, Hd = 3e-3, ba = 50, Ud = 16, jd = 800;
function Wd(e, t = 0) {
  const n = t === 1 ? Ud : t === 2 ? jd : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-ba, Math.min(ba, r));
  return Math.exp(-o * Hd);
}
function Kd(e, t, n = 0) {
  return pt(e * Wd(t, n));
}
function qd(e) {
  return Math.round(pt(e) * 100) / 100;
}
function Vd(e, t, n) {
  const r = pt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return pt(t) / r;
  const a = (o + Mi) / r;
  return Ii(a * pt(t)) / o;
}
function Xd(e) {
  return Array.from(e.querySelectorAll(wo()));
}
function Jd(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function Yd(e, t, n) {
  let r = null;
  for (const s of Xd(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const l = Jd(i, t, n);
    if ((!r || l < r.distance) && (r = { el: s, rect: i, distance: l }), l === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: a } = r;
  return {
    page: o.getAttribute(xe) || "",
    pane: o.getAttribute(Pe) || "",
    fracX: (t - a.left) / a.width,
    fracY: (n - a.top) / a.height,
    clientX: t,
    clientY: n,
    pageWidth: a.width
  };
}
function Gd(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function $i(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${wo()}[${xe}="${t.page}"][${Pe}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (Gd(n, e).scrollLeft += a);
}
function Zd(e, t, n, r) {
  const o = e.querySelector(`.${Ti}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const a = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - a.left}px ${r - a.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function tn(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const Qd = 600, ef = 1e3;
function tf(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || $i(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || c();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const l = r.setTimeout(() => c(), ef);
  function c() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(l);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return c;
}
function nf(e, t, n) {
  const r = N(t);
  r.current = t;
  const o = N(n);
  o.current = n;
  const a = N(null), s = N(null), i = N(null);
  D(() => {
    if (!e) return;
    const l = () => {
      const u = a.current;
      if (a.current = null, !u) return;
      const d = qd(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        tn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, tn(f.grid));
      }, Qd), s.current = f, o.current(d, { keepScroll: !1 });
    }, c = (u) => {
      var y, b;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (y = i.current) == null || y.call(i), i.current = null;
        const p = s.current;
        p && (p.fallback && clearTimeout(p.fallback), s.current = null, tn(p.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: Yd(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = Kd(d.target, u.deltaY, u.deltaMode);
      const f = Vd(d.start, d.target, ((b = d.anchor) == null ? void 0 : b.pageWidth) ?? 0);
      d.grid = Zd(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(l, Bd);
    };
    return e.addEventListener("wheel", c, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", c);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), tn((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), De(() => {
    var c;
    const l = s.current;
    l && (s.current = null, l.fallback && clearTimeout(l.fallback), tn(l.grid), !(!e || !l.anchor) && ($i(e, l.anchor), (c = i.current) == null || c.call(i), i.current = tf(e, l.anchor)));
  }, [t, e]);
}
function rf(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = N(t), a = N(n), s = N(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: L((l) => {
    l !== o.current && (s.current(), a.current(l));
  }, []) };
}
const vo = 56;
function Di(e, t = vo) {
  return e.getBoundingClientRect().top + t;
}
function Oi(e, t) {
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
  const o = Xn(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const a = n.getBoundingClientRect(), s = a.height > 0 ? a.height : 1, i = Math.min(1, Math.max(0, (t - a.top) / s));
  return { el: n, page: o, fraction: i };
}
function Wt(e, t, n = vo) {
  if (!e)
    return null;
  const r = Vn(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = Di(e, n), i = Oi(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Rt(e, t, n = "auto", r, o = vo) {
  if (!e || !t)
    return !1;
  const a = Math.max(1, Math.floor(Number(t.page) || 1)), s = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(Vn(a, r))), i || (i = e.querySelector(Vn(a))), !i)
    return !1;
  const l = e.getBoundingClientRect(), c = i.getBoundingClientRect();
  if (l.height <= 0 || c.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = c.height > 0 ? c.height : i.offsetHeight, d = e.scrollTop + (c.top - l.top), f = Math.max(0, d + s * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function of(e, t, n = "smooth", r) {
  return Rt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function _r(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let a = !1, s = !1;
  const i = [], l = () => {
    var u;
    if (a) return;
    Rt(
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
function af(e, t, n) {
  return _r(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function Fi(e, t) {
  if (!Number.isFinite(e))
    return 1;
  const n = Math.max(1, Math.floor(e));
  return !Number.isFinite(t) || t <= 0 ? n : Math.min(t, n);
}
function Ge(e) {
  return {
    page: Math.max(1, Math.floor(Number(e.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(e.fraction) || 0))
  };
}
function sf(e, t, n = !0, r = "", o) {
  const [a, s] = A(1);
  return D(() => {
    if (!n || t <= 0) {
      s(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let l = !1, c = null, u = 0;
    const d = Vn(void 0, o), f = () => {
      if (l) return;
      const p = Array.from(i.querySelectorAll(d));
      if (!p.length)
        return;
      const h = Di(i), g = Oi(p, h);
      g && s(g.page);
    }, y = () => {
      l || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, b = () => {
      if (l) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        c = setTimeout(b, 120);
        return;
      }
      f(), i.addEventListener("scroll", y, { passive: !0 });
    };
    return b(), () => {
      l = !0, c && clearTimeout(c), u && cancelAnimationFrame(u), i.removeEventListener("scroll", y);
    };
  }, [e, t, n, r, o]), a;
}
const lf = `canvas, .react-pdf__Page, .${Pi}, .${qn}`, wa = /* @__PURE__ */ new WeakMap();
function cf(e) {
  const t = Number(e.getAttribute(Gn));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = wa.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(lf), wa.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function uf(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function df(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(wo()).forEach((r) => {
    const o = Xn(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = cf(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function ff(e, t, n = "", r) {
  const [o, a] = A(() => /* @__PURE__ */ new Map()), s = N(o), i = N(r);
  return i.current = r, De(() => {
    if (!t) {
      s.current.size !== 0 && (s.current = /* @__PURE__ */ new Map(), a(s.current));
      return;
    }
    let l = !1, c = 0, u = !1, d = !1;
    const f = () => {
      var S;
      if (l) return;
      const v = e.current;
      if (!v) return;
      const k = df(v);
      uf(s.current, k) || (s.current = k, a(k)), u && !d && (d = !0, (S = i.current) == null || S.call(i));
    }, y = () => {
      cancelAnimationFrame(c), c = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    y();
    const b = window.setTimeout(y, 100), p = window.setTimeout(() => {
      u = !0, y();
    }, 300), h = window.setTimeout(y, 700), g = e.current;
    let w = null;
    return g && typeof ResizeObserver < "u" && (w = new ResizeObserver(() => y()), w.observe(g)), () => {
      l = !0, cancelAnimationFrame(c), window.clearTimeout(b), window.clearTimeout(p), window.clearTimeout(h), w == null || w.disconnect();
    };
  }, [e, t, n]), o;
}
const hf = [0, 48, 140, 320, 560], mf = 700, pf = [80, 200, 400], gf = 500, yf = 50, bf = /* @__PURE__ */ new Set([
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
]), wf = 180, va = [0, 48, 140, 320, 700, 1200];
function vf(e, t) {
  var E;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = N(
    ((E = He(a)) == null ? void 0 : E.anchor) || { page: 1, fraction: 0 }
  ), l = N(null), c = N(!1), u = N(r), d = N(null), f = N(null), y = N(null), b = N(null), p = N(a), h = N(""), g = N(n);
  g.current = n;
  const w = L(() => {
    var I;
    (I = d.current) == null || I.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), v = L(() => {
    !c.current && l.current == null || (w(), y.current != null && (clearTimeout(y.current), y.current = null), l.current = null, c.current = !1);
  }, [w]), k = L((I = !1) => {
    b.current != null && (clearTimeout(b.current), b.current = null);
    const O = () => {
      b.current = null, Zt(p.current, {
        anchor: Ge(i.current)
      });
    };
    I ? O() : b.current = setTimeout(O, wf);
  }, []), S = L((I) => {
    i.current = Ge(I), l.current = null, y.current != null && clearTimeout(y.current), y.current = setTimeout(() => {
      y.current = null, c.current = !1;
    }, yf);
  }, []);
  D(() => {
    if (!o)
      return;
    let I = !1, O = null, _ = null, $ = null;
    const q = () => {
      if (I) return;
      const K = e.current;
      if (!K) {
        $ = setTimeout(q, 50);
        return;
      }
      O = K, _ = () => {
        if (c.current)
          return;
        const X = Wt(O, g.current);
        X && (i.current = X, k());
      }, O.addEventListener("scroll", _, { passive: !0 }), c.current || _();
    };
    return q(), () => {
      I = !0, $ != null && clearTimeout($), O && _ && O.removeEventListener("scroll", _);
    };
  }, [o, r, n, e, k]), D(() => {
    if (!o) return;
    const I = e.current;
    if (!I) return;
    const O = (_) => {
      _.metaKey || _.ctrlKey || _.altKey || bf.has(_.key) && v();
    };
    return I.addEventListener("wheel", v, { passive: !0 }), I.addEventListener("touchmove", v, { passive: !0 }), window.addEventListener("keydown", O), () => {
      I.removeEventListener("wheel", v), I.removeEventListener("touchmove", v), window.removeEventListener("keydown", O);
    };
  }, [o, e, v]), De(() => {
    var O;
    if (p.current === a) return;
    k(!0), w(), y.current != null && (clearTimeout(y.current), y.current = null), p.current = a, h.current = "";
    const I = (O = He(a)) == null ? void 0 : O.anchor;
    i.current = I ? Ge(I) : { page: 1, fraction: 0 }, l.current = null, c.current = !!a, u.current = r;
  }, [a, r, k, w]), D(() => {
    var O;
    if (!o || !s || !a || h.current === a) return;
    h.current = a;
    const I = Ge(
      ((O = He(a)) == null ? void 0 : O.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = I, l.current = I, c.current = !0, w(), d.current = _r(
      () => e.current,
      I,
      {
        behavior: "auto",
        pane: g.current,
        delaysMs: va,
        onDone: () => S(I)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(I);
    }, Math.max(...va) + 160), () => w();
  }, [o, s, a, e, S, w]), D(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      c.current = !1, l.current = null, w();
      return;
    }
    const I = l.current ? Ge(l.current) : Ge(i.current);
    return c.current = !0, l.current = I, i.current = I, w(), d.current = _r(
      () => e.current,
      I,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: hf,
        onDone: () => S(I)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(I);
    }, mf), () => {
      w();
    };
  }, [r, o, n, e, S, w]), D(() => () => {
    w(), y.current != null && (clearTimeout(y.current), y.current = null), k(!0);
  }, [w, k]);
  const x = L(() => {
    const I = Wt(
      e.current,
      g.current
    );
    return Ge(I || i.current);
  }, [e]), T = L(() => {
    c.current = !0;
    const I = Wt(
      e.current,
      g.current
    ), O = Ge(I ?? i.current);
    return i.current = O, l.current = O, k(), O;
  }, [e, k]), R = L((I, O, _) => {
    const $ = _ || g.current, q = Fi(I, O || 1), K = { page: q, fraction: 0 };
    i.current = K, c.current = !0, l.current = K, k(), w(), of(e.current, q, "smooth", $), d.current = af(
      () => e.current,
      q,
      {
        behavior: "auto",
        pane: $,
        delaysMs: pf,
        onDone: () => S(K)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(K);
    }, gf);
  }, [e, S, w, k]), M = L(() => Ge(i.current), []), F = L(() => c.current, []), P = L(() => {
    if (!c.current || !l.current)
      return;
    const I = Ge(l.current);
    Rt(
      e.current,
      I,
      "auto",
      g.current
    );
  }, [e]);
  return {
    lockFromShell: x,
    beginModeSwitch: T,
    goToPage: R,
    getAnchor: M,
    isRestoring: F,
    repinIfRestoring: P
  };
}
function kf(e, t) {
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
function zi(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const Sf = [0, 80, 200, 400, 800], Tf = 120, Ef = 400;
function Pf(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: l, documentId: c, regionsSettled: u = !0 } = e, d = N(a);
  d.current = a;
  const f = N(s);
  f.current = s;
  const y = N(i);
  y.current = i;
  const b = N(n);
  b.current = n, D(() => {
    var k, S;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const p = cu(), h = kf(p, f.current);
    if (h == null && (p != null && p.blockId) && !u) return;
    const g = zi(p, h, { jobId: l, documentId: c });
    if (t.current === g)
      return;
    if (h == null) {
      t.current = g, (k = b.current) == null || k.call(b);
      return;
    }
    t.current = g, p && ((S = y.current) == null || S.call(y, p, h));
    const w = [];
    let v = 0;
    for (const x of Sf)
      v = Math.max(v, x), w.push(
        setTimeout(() => {
          d.current(h);
        }, x)
      );
    return w.push(
      setTimeout(() => {
        var x;
        (x = b.current) == null || x.call(b);
      }, v + Tf)
    ), () => {
      for (const x of w) clearTimeout(x);
    };
  }, [r, o, l, c, t, u]);
}
function xf(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Mf(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = Ef,
    jobId: i,
    documentId: l,
    applyReaderSearch: c
  } = e, u = N(a);
  u.current = a;
  const d = N(c);
  d.current = c;
  const f = N(0);
  D(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const y = setTimeout(() => {
      var g;
      const b = ((g = globalThis.location) == null ? void 0 : g.search) || "", p = Tc(b, o, u.current);
      if (f.current = o, p === null) return;
      const h = `${new URLSearchParams(p).get("block_id") || ""}`.trim();
      t.current = zi(
        { blockId: h },
        o,
        { jobId: i, documentId: l }
      ), (d.current || xf)(p);
    }, s);
    return () => clearTimeout(y);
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
function Rf(e) {
  const t = N(""), [n, r] = A(!1), o = L(() => r(!0), []), a = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  Pf(a, t, o), Mf(e, t, n);
}
const nn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function If(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function ka(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function Bi(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = ka(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = ka(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function Af(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = Bi(r, t, n);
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
function Nf(e) {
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
function _f(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function Lf(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Cf(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function $f(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Sa = [250, 500, 1e3, 2e3, 4e3], ar = [80, 160, 320, 640, 1e3, 1500], Ta = [250, 500, 1e3, 2e3, 4e3, 5e3];
function Lr(e, t) {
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
function ko(e) {
  return Ic(e) ? `${e.code || ""}`.trim() : "";
}
function In(e, t) {
  const n = ko(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function Df(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const l = await o.fetchPage(e, t.page_idx, { signal: r });
      if (Bi(n.pagesByPage.get(t.page_idx), t, l) !== "retry")
        return l;
      a = Ac(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (l) {
      if ((l == null ? void 0 : l.name) === "AbortError") throw l;
      a = l;
      const c = ko(l);
      if (c && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(c)) throw l;
    }
    const i = ar[Math.min(s, ar.length - 1)];
    if (await Lr(i, r), s >= ar.length + 2) throw a;
  }
}
function Of({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = A(nn), s = N(o), i = N("");
  s.current = o;
  const l = `${e || ""}`.trim(), c = `${t || ""}`.trim().toLowerCase(), u = wn(c) ? c : "";
  return D(() => {
    if (!n || !l) {
      i.current = "", s.current = nn, a(nn);
      return;
    }
    const d = r === void 0 ? hi() : r, f = i.current === l;
    if (i.current = l, !d) {
      const v = {
        ...f ? s.current : nn,
        connection: u ? "terminal" : "unavailable",
        jobStatus: c,
        error: "实时译文暂不可用"
      };
      s.current = v, a(v);
      return;
    }
    const y = new AbortController();
    let b = !1;
    const p = {
      ...f ? s.current : nn,
      connection: u ? "terminal" : "connecting",
      jobStatus: c,
      error: ""
    };
    s.current = p, a(p);
    const h = (v) => {
      y.signal.aborted || a((k) => {
        const S = v(k);
        return s.current = S, S;
      });
    }, g = async () => {
      let v = 0;
      for (; !y.signal.aborted; )
        try {
          const k = await d.fetchLayout(l, { signal: y.signal });
          b = !0, h((S) => ({
            ...S,
            layoutByPage: If(k),
            jobStatus: c,
            error: ""
          }));
          return;
        } catch (k) {
          if ((k == null ? void 0 : k.name) === "AbortError") return;
          const S = ko(k);
          if (!(S === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !S)) {
            h((T) => ({
              ...T,
              connection: u ? "terminal" : "unavailable",
              jobStatus: c,
              error: In(k, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            h((T) => ({
              ...T,
              connection: "terminal",
              jobStatus: c,
              error: ""
            }));
            return;
          }
          h((T) => ({
            ...T,
            connection: "connecting",
            jobStatus: c,
            error: In(k, "正在等待 OCR 版面数据")
          })), await Lr(Sa[Math.min(v, Sa.length - 1)], y.signal).catch(() => {
          }), v += 1;
        }
    };
    return (async () => {
      if (await g(), !b || y.signal.aborted) return;
      let v = 0;
      for (; !y.signal.aborted; ) {
        u || h((k) => ({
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
            afterSeq: s.current.lastSeq,
            signal: y.signal,
            onEvent: async (k) => {
              if (k.seq <= s.current.lastSeq) return;
              let S;
              try {
                S = await Df(
                  l,
                  k,
                  s.current,
                  y.signal,
                  d
                );
              } catch (x) {
                if ((x == null ? void 0 : x.name) === "AbortError" || y.signal.aborted) throw x;
                h((T) => ({
                  ...T,
                  lastSeq: Math.max(T.lastSeq, k.seq),
                  error: In(x, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              h((x) => {
                const T = Af(x, k, S);
                return u ? {
                  ...T,
                  connection: "terminal",
                  jobStatus: c
                } : {
                  ...T,
                  jobStatus: c
                };
              }), v = 0;
            }
          });
        } catch (k) {
          if ((k == null ? void 0 : k.name) === "AbortError" || y.signal.aborted) return;
          h((S) => ({
            ...S,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: c,
            error: In(k, "实时译文连接已中断，正在重连")
          }));
        }
        if (y.signal.aborted) return;
        if (u) {
          h((k) => ({
            ...k,
            connection: "terminal",
            jobStatus: c
          }));
          return;
        }
        await Lr(Ta[Math.min(v, Ta.length - 1)], y.signal).catch(() => {
        }), v += 1;
      }
    })(), () => y.abort();
  }, [n, r, l, u]), o;
}
function Ff(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), l = Number(s.count) || 0;
    i && l > 0 && o.set(i, l);
  }
  return o;
}
function zf(e, t = !0) {
  const [n, r] = A(() => /* @__PURE__ */ new Map());
  return D(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = Qe().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(Ff(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const Bf = 4500;
function Hf(e) {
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
const Uf = /* @__PURE__ */ new Set(["book", "translate"]);
function Hi(e) {
  return !!(e.jobId && e.sourceUrl && Uf.has(e.workflow));
}
function jf(e) {
  return !!(Hi(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function Wf() {
  const e = cd(), t = Hi({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = jf({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = N({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !wn(o) && (r.current.running = !0);
  const a = Of({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: l, bindShell: c } = hd(), u = zf(e.jobId, !e.sourceOnly), d = Ld({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: y, onZoomChange: b } = Fd(e.mode, s, d);
  nf(i, y, b);
  const p = pd(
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
    { userZoom: y, shellWidth: l, identityKey: f }
  ), h = N(null), { spread: g, toggleSpread: w } = zd(d, () => {
    var J;
    return (J = h.current) == null ? void 0 : J.call(h);
  }), v = Md(g, p.compareMode, l), k = v === "off" ? e.mode : `${e.mode}:${v}`, {
    beginModeSwitch: S,
    goToPage: x,
    repinIfRestoring: T
  } = vf(s, {
    primaryPane: p.primaryPane,
    mode: k,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: p.primaryNumPages > 0
  });
  h.current = S, D(() => {
    T();
  }, [l, T]);
  const R = ff(
    s,
    p.compareMode,
    p.rowSyncRevision,
    T
  ), M = sf(
    s,
    p.primaryNumPages,
    !e.boot.loading,
    `${k}-${y}-${p.metricsTick}`,
    p.primaryPane
  ), F = L((J, de) => {
    var Y, G;
    const W = Math.max(
      Number(p.hudNumPages) || 0,
      Number(p.primaryNumPages) || 0,
      Number((Y = p.numPagesByPane) == null ? void 0 : Y.source) || 0,
      Number((G = p.numPagesByPane) == null ? void 0 : G.translated) || 0
    );
    x(J, W, de);
  }, [x, p.hudNumPages, p.primaryNumPages, p.numPagesByPane]), [P, E] = A(null), I = N(null), O = L((J) => {
    I.current && clearTimeout(I.current), E(J), J && (I.current = setTimeout(() => E(null), Bf));
  }, []);
  D(() => () => {
    I.current && clearTimeout(I.current);
  }, []);
  const _ = L((J) => {
    const de = nr(e.regions, J);
    return de ? oa(de, p.primaryPane).page : null;
  }, [e.regions, p.primaryPane]), $ = L((J, de) => {
    const W = de || p.primaryPane, Y = typeof J == "object" && J ? `${J.block_id || ""}`.trim() : "", G = typeof J == "object" && J ? `${J.image_url || ""}`.trim() : "", ce = typeof J == "object" && J ? J.page_idx != null ? Number(J.page_idx) + 1 : J.page != null ? Number(J.page) : null : typeof J == "number" ? J + 1 : null, se = Pc(e.regions, G, ce) || nr(e.regions, Y) || (typeof J == "object" ? xc(e.regions, J) : null);
    let le = se ? oa(se, W).page : null;
    le == null && (le = Hf(J)), !(le == null || le < 1) && (O(se), F(le, W));
  }, [O, F, p.primaryPane, e.regions]);
  Rf({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: p.hudNumPages || 0,
    currentPage: M,
    goToPage: F,
    resolveBlockPage: _,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (J) => {
      O(nr(e.regions, J.blockId));
    }
  });
  const { setModeKeepingPage: q } = rf({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: S
  });
  D(() => {
    O(null);
  }, [f, O]);
  const K = !e.boot.loading && !e.boot.failed, X = j(() => ({ bindShell: c, shellEl: i, shellWidth: l, shellRef: s }), [c, i, l, s]), ae = j(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), ne = j(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: y,
    onZoomChange: b,
    spread: g,
    layoutSpread: v,
    toggleSpread: w,
    shell: X,
    panes: p,
    sessionFiles: ae,
    rowHeights: R,
    goToPage: F,
    activeRegion: P,
    jumpToAnchor: $,
    setModeKeepingPage: q,
    download: e.download,
    showHud: K,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, X, p, ae, R, F, P, $, q, K, y, b, g, v, w, d, a, n, u]);
  return j(() => ({
    ...ne,
    currentPage: M
  }), [ne, M]);
}
const Kf = [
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
], qf = [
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
function Vf(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of Kf)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function Xf(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const Jf = ".reader-notes-panel";
function Ui(e) {
  return e instanceof Element ? !!e.closest(Jf) : !1;
}
function Yf(e) {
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
    spread: u = "off",
    toggleSpread: d,
    zoomBook: f,
    enabled: y = !0
  } = e;
  D(() => {
    if (!y)
      return;
    const b = (p) => {
      var w, v;
      if (p.defaultPrevented || p.metaKey || p.ctrlKey || p.altKey || Xf(p.target) || Ui(p.target))
        return;
      const h = p.key, g = Vf(h);
      if (g) {
        if (g.mode) {
          if (n && g.mode !== "source")
            return;
          p.preventDefault(), r(g.mode);
          return;
        }
        if (g.action === "spread") {
          if (!d || t === "compare" || p.repeat) return;
          p.preventDefault(), d();
          return;
        }
        if (g.action === "doc-dark") {
          if (!c || p.repeat) return;
          p.preventDefault(), c();
          return;
        }
        if (!(g.requiresPages && i <= 0)) {
          if (p.preventDefault(), f && g.action.startsWith("zoom-")) {
            g.action === "zoom-reset" ? (w = f.current) == null || w.zoomReset() : (v = f.current) == null || v.zoomBy(g.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (g.action) {
            case "zoom-in":
              a(vn(o, 1));
              return;
            case "zoom-out":
              a(vn(o, -1));
              return;
            case "zoom-reset":
              a(Ht(t, jt()));
              return;
            case "next-page":
              l(ga(s, 1, u, i));
              return;
            case "prev-page":
              l(ga(s, -1, u, i));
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
    return window.addEventListener("keydown", b), () => window.removeEventListener("keydown", b);
  }, [
    y,
    t,
    n,
    r,
    o,
    a,
    s,
    i,
    l,
    c,
    u,
    d,
    f
  ]);
}
const Ie = { size: 16, strokeWidth: 1.75 }, Ea = { size: 12, strokeWidth: 1.75 }, Gf = "retainpdf:soft-reader-close";
function Zf() {
  return new URL("./index.html", window.location.href).href;
}
function Qf() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: Gf },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function eh(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function th() {
  if (!(typeof window > "u") && !Qf()) {
    if (eh(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(Zf());
  }
}
function nh({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ m("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function rh({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ C(nh, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), th();
  }, children: [
    /* @__PURE__ */ m(ao, { className: "reader-close-home-icon", ...Ie, "aria-hidden": !0 }),
    /* @__PURE__ */ m("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const oh = 3e3, ah = 8;
async function sh(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function ih(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function lh(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = oh;
  const r = [], o = (s, i, l) => {
    const c = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = ih(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const y = l ? `${l}.${u}` : `${u}`, b = { id: y, title: f, page: null, level: i, children: [] };
      r.push({ node: b, dest: d.dest }), c.push(b), i < ah && Array.isArray(d.items) && d.items.length && (b.children = o(d.items, i + 1, y));
    }
    return c;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await sh(e, i);
  })), a;
}
function ji(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function ch(e, t) {
  let n = null;
  for (const r of ji(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const St = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), uh = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, dh = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, fh = {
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
}, Pa = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function hh(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => Pa(o ?? a ?? "", uh)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => Pa(o ?? a ?? "", dh)).replace(/\\([a-zA-Z]+)/gu, (r, o) => fh[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function mh(e) {
  return St(e.translatedBlockText) || St(e.translated.text) || St(e.source.text);
}
const ph = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function gh(e) {
  const t = [];
  for (const n of e) {
    if (!ph(n)) continue;
    const r = hh(mh(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    a && a.text === r && a.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const yh = 24, bh = 60;
function xa(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - yh), o = Math.min(e.length, n + t.length + bh), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function wh(e, t, n = 200) {
  const r = St(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = St(a.translatedBlockText) || St(a.translated.text), l = i ? xa(i, r) : null, c = l ?? xa(St(a.source.text), r);
    if (c && (o.push({ itemId: a.itemId, page: s, side: l ? "translated" : "source", ...c }), o.length >= n))
      break;
  }
  return o;
}
function An(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function ln(e, t) {
  const n = St(t).toLowerCase();
  if (!n || !e) return An(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${An(e.slice(a, s))}<mark class="reader-find-mark">${An(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + An(e.slice(a));
}
function vh(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const kh = /^data-[a-z0-9-]+$/;
function Ma(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Sh(e, t, n = "") {
  if (!t.length) return ln(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += ln(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([l]) => kh.test(l)).map(([l, c]) => ` ${l}="${Ma(c)}"`).join("");
    o += `<mark class="${Ma(s.className)}"${i}>${ln(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + ln(e.slice(a), n);
}
function Re(e) {
  return typeof e == "string" ? e : "";
}
function Th(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function Eh(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Ph(e) {
  return {
    source: Re(e == null ? void 0 : e.source_text) || Re(e == null ? void 0 : e.unit_source_text),
    translated: Re(e == null ? void 0 : e.protected_translated_text) || Re(e == null ? void 0 : e.translated_text)
  };
}
const xh = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function Wi(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Mh(e) {
  const t = Wi(e).sort((r, o) => Re(r.ts).localeCompare(Re(o.ts)));
  return t.length ? [
    { text: Re(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Re(r.new_text),
      label: xh[Re(r.source)] || Re(r.source) || "修订",
      ts: Re(r.ts),
      reason: Re(r.reason)
    }))
  ].reverse() : [];
}
function Rh(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Ih(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Re(r.finished_at) || Re(n.finished_at) || "";
}
function Ah(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = Wi(e).sort((a, s) => Re(a.ts).localeCompare(Re(s.ts)));
  for (const a of o) {
    const s = new Date(Re(a.ts)).getTime(), i = Re(a.reader_item_id) || Re(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, Re(a.new_text));
  }
  return n;
}
const Nh = {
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
function _h(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Nh[Re(n.kind)] || Re(n.kind) || "问题", o = Re(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const Lh = /* @__PURE__ */ new Set(["text", "formula"]);
function So(e) {
  return Lh.has(e);
}
function Ki(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || So(Ke(n));
}
function Ch(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !So(Ke(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const $h = 300, Dh = 72;
function Oh(e, t) {
  if (e.width >= $h && e.height >= Dh)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const Fh = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function zh(e, t, n) {
  return e.flatMap((r) => {
    if (!Fh.has(Ke(r.region))) return [];
    const o = lt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function Ra(e, t, n) {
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
async function Bh(e) {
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
const Hh = "reader-text-hover-copy", Uh = "reader-text-hover-edit", jh = "reader-text-hover-zoom", Wh = "reader-text-hover-id";
function Kh(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const qi = "reader-text-hover-tools";
function Nn({
  className: e,
  state: t,
  label: n,
  title: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ m(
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
const qh = 26, Vh = 220;
function Xh(e, t = Vh) {
  return e.height < qh * 2 || e.width < t;
}
function Jh({ state: e }) {
  return /* @__PURE__ */ m(e === "copied" ? so : e === "failed" ? yt : io, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 });
}
function Yh({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [l, c] = A("idle"), [u, d] = A("idle"), [f] = A(() => Kh()), y = N([]), b = (e == null ? void 0 : e.itemId) || "";
  if (D(() => {
    c("idle"), d("idle");
    const S = y.current;
    return () => {
      S.forEach((x) => window.clearTimeout(x)), y.current = [];
    };
  }, [b]), !e) return null;
  const p = Mc(e.highlight.region, t), h = Ke(e.highlight.region), g = (S, x) => async (T) => {
    T.preventDefault(), T.stopPropagation();
    const R = await Bh(S);
    x(R ? "copied" : "failed"), y.current.push(window.setTimeout(() => x("idle"), 1200));
  }, w = h === "formula" ? "复制 LaTeX" : "复制", v = a || e.rect, k = s || (Xh(v) ? "outside" : "inside");
  return /* @__PURE__ */ m("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ m(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": h,
      style: v,
      children: /* @__PURE__ */ C(
        "div",
        {
          className: qi,
          "data-placement": k,
          style: k === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ m(
              Nn,
              {
                className: Wh,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: g(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && So(h) ? /* @__PURE__ */ m(
              Nn,
              {
                className: Uh,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ m(jn, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null,
            p ? /* @__PURE__ */ m(
              Nn,
              {
                className: Hh,
                state: l,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: l === "copied" ? "已复制" : l === "failed" ? "复制失败" : w,
                onClick: g(p, c),
                children: /* @__PURE__ */ m(Jh, { state: l })
              }
            ) : null,
            o ? /* @__PURE__ */ m(
              Nn,
              {
                className: jh,
                state: "idle",
                label: "放大看这一块",
                title: h === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ m(_c, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function Gh(e, t) {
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
function Zh(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = lt(
      Gh(e, a),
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
const Qh = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', em = 256, rn = /* @__PURE__ */ new Map();
function tm(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function Vi(e) {
  const t = `${e || ""}`, { text: n, slots: r } = ui(t, { bareLatex: !0 }), o = tm(n), a = ou(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = rn.get(t);
  if (!s && (s = di(o, r), rn.set(t, s), rn.size > em)) {
    const i = rn.keys().next().value;
    i !== void 0 && rn.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function sr(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function ht(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function nm(e, t) {
  const n = e.typography, r = ht(t) || 1, o = ht(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = sr(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, l = Math.max(5.5 * r, Math.min(s, i * r)), c = ht(n == null ? void 0 : n.fit_min_font_size_pt), u = ht(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (c || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : l
  ), y = o ? o * r : l, b = ht(n == null ? void 0 : n.leading_em), p = [
    ht(n == null ? void 0 : n.padding_top_pt) || 0,
    ht(n == null ? void 0 : n.padding_right_pt) || 0,
    ht(n == null ? void 0 : n.padding_bottom_pt) || 0,
    ht(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((h) => h * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || Qh,
    fontSizePx: Math.max(d, Math.min(f, y)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: b ? 1 + b : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (sr(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : sr(e.kind) ? "center" : "justify",
    padding: p,
    exact: !!o
  };
}
function rm(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: a } = r, s = /* @__PURE__ */ new Map(), i = (d) => {
    const f = s.get(d);
    if (f !== void 0) return f;
    const { width: y, height: b } = e(d), p = y <= t + 0.5 && b <= n + 0.5;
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
const om = 512, on = /* @__PURE__ */ new Map();
let Cr = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Cr += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Cr += 1;
}));
function am(e, t, n, r) {
  return [
    Cr,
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
function To({ item: e, pageScale: t }) {
  const n = N(null), r = j(
    () => Vi(e.translatedText),
    [e.translatedText]
  ), [o, a] = A(r.fallbackHtml), s = j(
    () => nm(e, t),
    [e, t]
  );
  D(() => {
    let d = !0;
    return a(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && a(f);
    }), () => {
      d = !1;
    };
  }, [r]), De(() => {
    const d = n.current;
    if (!d) return;
    const [f, y, b, p] = s.padding, h = Math.max(1, e.rect.width - p - y), g = Math.max(1, e.rect.height - f - b), w = am(o, h, g, s);
    let v = on.get(w);
    if (v === void 0 && (v = rm(
      (k) => (d.style.fontSize = `${k}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      h,
      g,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), on.set(w, v), on.size > om)) {
      const k = on.keys().next().value;
      k !== void 0 && on.delete(k);
    }
    d.style.fontSize = `${v.toFixed(2)}px`;
  }, [o, e.rect.height, e.rect.width, s]);
  const [i, l, c, u] = s.padding;
  return /* @__PURE__ */ m(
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
      children: /* @__PURE__ */ m(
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
function sm({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = j(
    () => Zh(e, t, n, r),
    [r, e, t, n]
  );
  return o.length ? /* @__PURE__ */ m(
    "div",
    {
      className: "reader-live-translation-overlay",
      "data-live-translation-page": e == null ? void 0 : e.page_idx,
      "data-live-translation-generation": t == null ? void 0 : t.generation,
      "aria-hidden": "true",
      children: o.map((a) => /* @__PURE__ */ m(
        To,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const im = Jt(sm);
function lm({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((a) => t.has(a.itemId) && a.itemId !== r);
  return o.length ? /* @__PURE__ */ m("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((a) => {
    const s = a.highlight.pageSize.width;
    return /* @__PURE__ */ C("div", { className: "reader-edited-block", "data-reader-edited-id": a.itemId, children: [
      /* @__PURE__ */ m(
        To,
        {
          item: {
            itemId: a.itemId,
            translatedText: t.get(a.itemId) || "",
            status: "edited",
            kind: Ke(a.highlight.region),
            sourceText: a.highlight.box.text || "",
            rect: a.rect,
            changedAtSeq: 0,
            changedNow: !1
          },
          pageScale: s > 0 ? n / s : 1
        }
      ),
      /* @__PURE__ */ m("span", { className: "reader-edited-badge", style: { left: a.rect.left, top: a.rect.top }, children: "待排版" })
    ] }, a.itemId);
  }) }) : null;
}
const cm = Jt(lm), Xi = 24, vt = Xi * 2 + 4, mt = 24, um = 4, dm = 6, It = (e) => e.left + e.width, Pt = (e) => e.top + e.height;
function cn(e, t) {
  const n = Math.min(It(e), It(t)) - Math.max(e.left, t.left), r = Math.min(Pt(e), Pt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Ia = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= It(t) && r >= t.top && r <= Pt(t);
}, fm = (e) => e.height > 40 && e.height > e.width * 2.5;
function hm(e, t, n) {
  if (!t.length || e.height < mt || e.width < n + 8) return null;
  const r = Math.max(...t.map(Pt)), o = It(e) - 4 - n;
  for (const a of [r, Pt(e) - 2]) {
    const s = Math.max(e.top, a - mt), i = { left: o, top: s, width: n, height: mt };
    if (!t.some((l) => cn(i, l) > 0)) return s - e.top;
  }
  return null;
}
function mm(e, t) {
  const n = [], r = (a) => {
    const s = Xi + um, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: It(e), top: i, width: s, height: vt } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: vt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - mt - 3, width: vt, height: mt + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: Pt(e), width: vt, height: mt + 3 } }), r(!0);
  const o = hm(e, t, vt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: It(e) - 4 - vt, top: e.top + o, width: vt, height: mt } }), n;
}
function pm(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((w) => w.width > 0 && w.height > 0 && !fm(w)), i = s.filter((w) => Ia(w, t)), l = s.filter((w) => !Ia(w, t)), c = n.filter((w) => w !== t && cn(w, t) < t.width * t.height * 0.5), u = mm(t, i).filter(({ box: w, overhang: v }) => {
    const k = v ? dm : 0;
    return w.left >= -k && It(w) <= r + k && w.top >= 0 && Pt(w) <= o;
  }), d = ({ placement: w, tailTop: v }) => v === void 0 ? { placement: w } : { placement: w, tailTop: v }, f = ({ box: w }) => !l.some((v) => cn(w, v) > 0), y = u.filter((w) => w.placement !== "tail"), b = y.find((w) => f(w) && !c.some((v) => cn(w.box, v) > 0));
  if (b) return d(b);
  const p = y.find(f) || u.find((w) => w.placement === "tail" && f(w));
  if (p) return d(p);
  let h = null, g = Number.POSITIVE_INFINITY;
  for (const w of u) {
    const v = l.reduce((k, S) => k + cn(w.box, S), 0);
    v < g && (h = w, g = v);
  }
  return h ? d(h) : { placement: "outside" };
}
function gm(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - mt - 3 : Pt(r);
  return t >= r.left - 4 && t <= r.left + vt + 4 && n >= a && n <= a + mt + 3;
}
const ir = (e) => e.left + e.width, lr = (e) => e.top + e.height;
function ym(e, t, n = 3, r = 6) {
  let o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const c of t) {
    if (c.width <= 0 || c.height <= 0) continue;
    const u = c.left + c.width / 2, d = c.top + c.height / 2;
    u < e.left || u > ir(e) || d < e.top || d > lr(e) || (o = Math.min(o, c.left), a = Math.min(a, c.top), s = Math.max(s, ir(c)), i = Math.max(i, lr(c)));
  }
  if (!Number.isFinite(o)) return e;
  const l = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, a - n),
    width: 0,
    height: 0
  };
  return l.width = Math.min(ir(e) + r, s + n) - l.left, l.height = Math.min(lr(e) + r, i + n) - l.top, l.width * l.height < e.width * e.height * 0.3 && l.height < 24 ? e : l;
}
function bm(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function wm(e, t, n, r) {
  const [o, a] = A(null);
  return De(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? bm(s) : [], l = Ke(t.highlight.region) === "figure", c = i.length && !l ? ym(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: c, ...pm({ frame: c, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function Ji(e) {
  return e.isComposing || e.keyCode === 229;
}
function vm({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = A(null), [i, l] = A(!1), [c, u] = A([]), [d, f] = A(""), [y, b] = A(""), [p, h] = A(!1), [g, w] = A(null), [v, k] = A([]), S = r.drafts, x = r.generation, T = L(async (P, E) => {
    if (e)
      try {
        u(Mh(await e.fetchRevisions(P, E)));
      } catch {
        u([]);
      }
  }, [e]);
  D(() => {
    if (s(null), u([]), w(null), k([]), b(""), !e || !t || !n) return;
    let P = !1;
    return l(!0), e.loadItem(t, n).then((E) => {
      if (P) return;
      const I = E == null ? void 0 : E.item;
      if (!I) throw new Error("找不到这一段的译文。");
      const O = `${(E == null ? void 0 : E.item_id) || n}`, { source: _, translated: $ } = Ph(I);
      s({ readerItemId: n, itemId: O, source: _, current: $ }), f(S.get(n) ?? $);
    }).catch((E) => {
      P || w({ tone: "error", message: (E == null ? void 0 : E.message) || "读取这段译文失败。" });
    }).finally(() => {
      P || l(!1);
    }), T(t, n), () => {
      P = !0;
    };
  }, [e, t, n, T]);
  const R = L((P) => {
    f(P), n && S.set(n, P);
  }, [n, S]), M = L(async (P, E) => {
    if (!e || !a || p) return !1;
    const I = P ?? d;
    if (!I.trim()) return !1;
    h(!0), w(null), k([]);
    try {
      const O = await e.revise(t, a.itemId, {
        translated_text: I,
        source: "user",
        reason: (E ?? y).trim() || "在阅读页手动修改",
        ...x.current != null ? { expected_generation: x.current } : {}
      }), _ = Number(O == null ? void 0 : O.generation);
      return Number.isFinite(_) && (x.current = _), S.delete(a.readerItemId), s({ ...a, current: I }), f(I), b(""), (O == null ? void 0 : O.changed) === !1 ? w({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, I), w({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), T(t, a.readerItemId), !0;
    } catch (O) {
      const _ = O;
      return (_ == null ? void 0 : _.reason) === "generation_mismatch" && (x.current = null), w({ tone: "error", message: (_ == null ? void 0 : _.message) || "保存失败，请稍后再试。" }), k(_h(_ == null ? void 0 : _.issues)), !1;
    } finally {
      h(!1);
    }
  }, [e, a, p, d, y, t, o, T, S, x]), F = L(() => {
    n && S.delete(n);
  }, [n, S]);
  return {
    loading: i,
    loaded: (a == null ? void 0 : a.readerItemId) === n ? a : null,
    history: c,
    draft: d,
    setDraft: R,
    reason: y,
    setReason: b,
    saving: p,
    status: g,
    issues: v,
    save: M,
    discardDraft: F
  };
}
const Yi = "reader-inline-edit";
function km({ text: e }) {
  const [t, n] = A("");
  return D(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = Vi(e);
      n(a.fallbackHtml), a.richHtml.then((s) => {
        r && n(s);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ C("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ m("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ m("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function Sm({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var F;
  const s = e.itemId, i = vm({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [l, c] = A(!1), [u, d] = A(!1), f = N(null), y = Oh(e.rect, t), b = j(() => Ch(o), [o]), p = b.indexOf(s), { loaded: h } = i, g = i.saving || i.loading, w = n.blockedReason, v = !h || i.draft === h.current, { close: k, select: S } = n, x = L((P) => {
    const E = b[p + P];
    E && (S(E), a == null || a(E));
  }, [b, p, S, a]), T = L(() => {
    i.discardDraft(), k();
  }, [i, k]), R = L(async (P, E) => {
    await i.save(P, E) && k();
  }, [i, k]);
  D(() => {
    const P = (E) => {
      !E.altKey || E.key !== "ArrowUp" && E.key !== "ArrowDown" || (E.preventDefault(), x(E.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", P), () => window.removeEventListener("keydown", P);
  }, [x]), De(() => {
    const P = f.current;
    if (!P) return;
    P.style.height = "auto";
    const E = y.mode === "inline" ? y.minHeight : 0;
    P.style.height = `${Math.max(E, P.scrollHeight + 2)}px`;
  }, [i.draft, h, y.mode, y.mode === "inline" ? y.minHeight : 0]);
  const M = y.mode === "inline" ? { left: y.left, top: y.top, width: y.width } : { left: y.left, width: y.width, top: y.top, bottom: y.bottom };
  return /* @__PURE__ */ C(Ee, { children: [
    y.mode === "popout" ? /* @__PURE__ */ m("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ C(
      "div",
      {
        className: `${Yi} is-${y.mode}`,
        style: M,
        role: "group",
        "aria-label": `改第 ${((F = n.target) == null ? void 0 : F.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
        "data-inline-edit-mode": y.mode,
        onPointerDown: (P) => P.stopPropagation(),
        children: [
          r && (h != null && h.source) ? /* @__PURE__ */ m(
            Z,
            {
              className: `reader-inline-edit-source${l ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: l ? "收起原文" : "展开原文",
              onClick: () => c((P) => !P),
              children: h.source
            }
          ) : null,
          w ? /* @__PURE__ */ m("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: w }) : null,
          i.loading ? /* @__PURE__ */ m("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          h ? /* @__PURE__ */ m(
            ci,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: g || !!w,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (P) => i.setDraft(P.target.value),
              onKeyDown: (P) => {
                P.key === "Enter" && (P.metaKey || P.ctrlKey) ? (P.preventDefault(), v || R()) : P.key === "Escape" && (P.preventDefault(), T());
              }
            }
          ) : null,
          h ? /* @__PURE__ */ m(km, { text: i.draft }) : null,
          /* @__PURE__ */ C("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ m(Mt, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: p <= 0, onClick: () => x(-1), children: /* @__PURE__ */ m(Lc, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m(Mt, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: p < 0 || p >= b.length - 1, onClick: () => x(1), children: /* @__PURE__ */ m(Wn, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m(
              ho,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: g || !!w || !h,
                onChange: (P) => i.setReason(P.target.value),
                onKeyDown: (P) => {
                  Ji(P.nativeEvent) || (P.key === "Enter" ? (P.preventDefault(), v || R()) : P.key === "Escape" && (P.preventDefault(), T()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ C(
              Z,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((P) => !P),
                children: [
                  /* @__PURE__ */ m(Cc, { size: 13, "aria-hidden": !0 }),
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
                disabled: g || !!w || v || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  R();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ m("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ m("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((P) => /* @__PURE__ */ m("li", { children: P }, P)) }) : null,
          u && h && i.history.length ? /* @__PURE__ */ m("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((P, E) => {
            const I = P.text === h.current, O = [Rh(P.ts), P.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ C("li", { "data-block-edit-history": P.label, "data-current": I ? "true" : void 0, children: [
              /* @__PURE__ */ C("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ C("span", { children: [
                  O,
                  I ? "（现在用的）" : "",
                  P.reason ? ` · ${P.reason}` : ""
                ] }),
                I ? null : /* @__PURE__ */ m(
                  Z,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: g || !!w,
                    onClick: () => {
                      R(P.text, `回到「${O.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ m("p", { className: "reader-inline-edit-history-text", children: P.text })
            ] }, `${P.ts}:${E}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const Aa = 6e3;
function Gi(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function Zi(e, t, n, r) {
  const o = e.width * t.width, a = e.height * t.height;
  let s = n * r / Math.max(1, o);
  const i = Math.max(o, a) * s;
  return i > Aa && (s *= Aa / i), {
    scale: s,
    offsetX: -e.left * t.width * s,
    offsetY: -e.top * t.height * s,
    canvasWidth: Math.max(1, Math.round(o * s)),
    canvasHeight: Math.max(1, Math.round(a * s)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (a / Math.max(1, o)))
  };
}
function Mn({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: a
}) {
  const s = N(null), [i, l] = A({ status: "loading", cssHeight: 0 }), c = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return D(() => {
    let u = !1, d = null;
    return l((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const y = f.getViewport({ scale: 1 }), b = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), p = Zi(n, y, r, b), h = s.current, g = h == null ? void 0 : h.getContext("2d");
        if (!h || !g) return;
        h.width = p.canvasWidth, h.height = p.canvasHeight, l({ status: "loading", cssHeight: p.cssHeight });
        const w = f.getViewport({ scale: p.scale, offsetX: p.offsetX, offsetY: p.offsetY }), v = f.render({ canvasContext: g, viewport: w });
        d = v, await v.promise, u || l({ status: "ready", cssHeight: p.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && l((y) => ({ status: "error", cssHeight: y.cssHeight }));
      }
    })(), () => {
      u = !0, d == null || d.cancel();
    };
  }, [e, c]), /* @__PURE__ */ C(
    "div",
    {
      className: `reader-region-canvas${o ? ` ${o}` : ""}`,
      "data-status": i.status,
      style: { width: r, height: i.cssHeight || void 0 },
      children: [
        /* @__PURE__ */ m("canvas", { ref: s, role: "img", "aria-label": a ?? `第 ${t} 页的一块`, style: { width: r, height: i.cssHeight || void 0 } }),
        i.status === "error" ? /* @__PURE__ */ m("p", { className: "reader-region-canvas-error", children: "这一块没画出来。" }) : null
      ]
    }
  );
}
const Tm = 1600, Zn = { left: 0, top: 0, width: 1, height: 1 };
function Qi(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function Em(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (c) => Math.min(1, Math.max(0, (c - e.left) / e.width)), o = (c) => Math.min(1, Math.max(0, (c - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), l = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || l - i < 0.02 ? null : { left: a, top: i, width: s - a, height: l - i };
}
async function Pm(e, t, n = Zn, r = Tm) {
  const o = await e.getPage(t), a = Zi(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, Qi(s);
}
async function xm(e, t = Zn) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), Qi(s);
}
function Mm(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function el(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const an = /* @__PURE__ */ new Map(), Rm = 512;
function Na(e) {
  let t = an.get(e);
  if (!t && (t = au(e, !1).then(el), an.set(e, t), an.size > Rm)) {
    const n = an.keys().next().value;
    n !== void 0 && an.delete(n);
  }
  return t;
}
function Im(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const _a = "rgb(40, 110, 215)", Am = 70, Nm = 1400, _m = 520, Lm = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function Cm(e) {
  if (Lm() || typeof e.animate != "function") return;
  const t = Im(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: _a }, { color: _a, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function $m(e, t, n) {
  return !t || !n ? Na(e) : n(t).then((r) => el(r) ?? Na(e));
}
function Dm({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: l = "", textMarks: c }) {
  const u = j(() => {
    const h = /* @__PURE__ */ new Map(), g = [...e.blocks, ...e.tables.flatMap((w) => w.blocks)];
    for (const w of g) for (const v of w.lines) for (const k of v.items) "tex" in k && h.set(k.tex, k.svg);
    return [...h];
  }, [e]), [d, f] = A(() => /* @__PURE__ */ new Map());
  D(() => {
    let h = !0;
    return Promise.all(u.map(async ([g, w]) => [g, await $m(g, w, s)])).then((g) => {
      h && f(new Map(g));
    }), () => {
      h = !1;
    };
  }, [u, s]);
  const y = Date.now() - o < 1500, b = N(null);
  D(() => {
    const h = b.current;
    if (!a || !h || typeof IntersectionObserver > "u") return;
    const g = [...h.querySelectorAll(".reader-layout-block")];
    for (const k of g) k.removeAttribute("data-risen");
    const w = /* @__PURE__ */ new Set(), v = new IntersectionObserver((k) => {
      for (const S of k) {
        if (!S.isIntersecting) continue;
        const x = S.target;
        x.setAttribute("data-risen", "run"), v.unobserve(x);
        const T = x.querySelectorAll(".reader-layout-line").length, R = setTimeout(() => {
          w.delete(R), x.setAttribute("data-risen", "done");
        }, Math.min(T * Am, Nm) + _m + 100);
        w.add(R);
      }
    }, { threshold: 0.2 });
    for (const k of g) v.observe(k);
    return () => {
      v.disconnect();
      for (const k of w) clearTimeout(k);
    };
  }, [a, e]);
  const p = (h) => {
    var g;
    `${((g = globalThis.getSelection) == null ? void 0 : g.call(globalThis)) || ""}`.trim() || Cm(h.currentTarget);
  };
  return /* @__PURE__ */ C(
    "svg",
    {
      ref: b,
      className: `reader-layout-page${a ? " is-char-rise" : ""}`,
      "data-html-page": e.index + 1,
      viewBox: `0 0 ${e.width} ${e.height}`,
      width: t,
      height: n,
      preserveAspectRatio: "none",
      style: { fontFamily: r },
      children: [
        e.erase.map((h, g) => /* @__PURE__ */ m("rect", { x: h.rect[0], y: h.rect[1], width: h.rect[2] - h.rect[0], height: h.rect[3] - h.rect[1], fill: en(h.fill) }, `erase:${g}`)),
        e.covers.map((h, g) => /* @__PURE__ */ m(
          "rect",
          {
            x: h.rect[0],
            y: h.rect[1],
            width: h.rect[2] - h.rect[0],
            height: h.rect[3] - h.rect[1],
            fill: en(h.fill)
          },
          `${h.block}:${g}`
        )),
        e.tables.flatMap((h) => [
          ...(h.cover ? [h.cover] : []).map((g) => /* @__PURE__ */ m("rect", { x: g.rect[0], y: g.rect[1], width: g.rect[2] - g.rect[0], height: g.rect[3] - g.rect[1], fill: en(g.fill) }, `${h.id}:cover`)),
          ...h.rules.map((g, w) => /* @__PURE__ */ m("rect", { x: g.rect[0], y: g.rect[1], width: g.rect[2] - g.rect[0], height: g.rect[3] - g.rect[1], fill: en(g.fill) }, `${h.id}:rule:${w}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((h) => h.blocks)].map((h, g) => {
          const w = en(h.color);
          return /* @__PURE__ */ m(
            "g",
            {
              className: `reader-layout-block${y ? " is-arriving" : ""}`,
              "data-html-block": h.id,
              fill: w,
              fontSize: h.fontSize,
              fontWeight: h.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": g, color: w },
              children: h.lines.map((v, k) => /* @__PURE__ */ C("g", { className: "reader-layout-line", style: { "--l": k }, children: [
                l ? Om(v, l).map(([S, x], T) => /* @__PURE__ */ m(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: S,
                    y: v.baseline - h.fontSize * 0.9,
                    width: x - S,
                    height: h.fontSize * 1.2,
                    rx: h.fontSize * 0.15
                  },
                  `find:${T}`
                )) : null,
                v.items.map((S, x) => {
                  const T = `${k}:${x}`;
                  if ("tex" in S) {
                    const R = d.get(S.tex);
                    if (!R) return null;
                    const M = Wu(S, v.baseline, h.fontSize);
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
                        "data-baseline": v.baseline,
                        onClick: p,
                        dangerouslySetInnerHTML: { __html: R.inner }
                      },
                      T
                    );
                  }
                  return /* @__PURE__ */ m(
                    "text",
                    {
                      x: S.x,
                      y: v.baseline,
                      lang: S.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: S.font && (i != null && i.get(S.font)) ? `"${i.get(S.font)}", ${r}` : void 0,
                      children: S.t
                    },
                    T
                  );
                }),
                c ? Fm(v, c).map(({ mark: S, x0: x, x1: T }, R) => /* @__PURE__ */ C(
                  "g",
                  {
                    className: S.className,
                    ...S.attrs ?? {},
                    children: [
                      /* @__PURE__ */ m("rect", { className: "reader-layout-mark-hit", x, y: v.baseline - h.fontSize * 0.9, width: T - x, height: h.fontSize * 1.2 }),
                      /* @__PURE__ */ m("line", { className: "reader-layout-mark-line", x1: x, x2: T, y1: v.baseline + h.fontSize * 0.18, y2: v.baseline + h.fontSize * 0.18 })
                    ]
                  },
                  `mark:${R}`
                )) : null
              ] }, k))
            },
            `${h.id}:${o}:${a ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function Om(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Eo(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(tl(e, s, s + n.length));
  return a;
}
function Eo(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function tl(e, t, n) {
  const { starts: r } = Eo(e), o = (s) => {
    const i = e.items[s + 1], l = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, l.x);
  }, a = (s) => {
    let i = 0;
    for (let l = 0; l < r.length; l += 1) r[l] <= s && (i = l);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function Fm(e, t) {
  if (!e.items.length) return [];
  const { text: n } = Eo(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = tl(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function Po({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: l, textMarks: c, coverWhileLoading: u = !1 }) {
  var v;
  const [d, f] = A(null), y = e.pages.has(t);
  D(() => {
    if (!y) return;
    let k = !0;
    return e.loadPage(t).then((S) => {
      k && f({ source: e, page: t, data: S });
    }), () => {
      k = !1;
    };
  }, [e, t, y]);
  const b = j(() => new Map(e.fonts.flatMap((k) => k.key ? [[k.key, k.family]] : [])), [e]), p = j(() => (k) => e.loadMath(k), [e]);
  if (!y) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ m("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const g = d.data;
  if (!g) return null;
  const w = ((v = e.background) == null ? void 0 : v.pageFor(t)) ?? null;
  return /* @__PURE__ */ C(Ee, { children: [
    i && w ? /* @__PURE__ */ m(Mn, { pdf: i, page: w, region: Zn, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ m(
      Dm,
      {
        page: g,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: a,
        charRise: s,
        loadMath: p,
        fontByKey: b,
        findTerm: l,
        textMarks: c
      }
    )
  ] });
}
const nl = Yt(null), rl = Yt(null);
function zm({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ m(nl.Provider, { value: e, children: /* @__PURE__ */ m(rl.Provider, { value: t, children: n }) });
}
function ct() {
  return Et(nl);
}
function Qn() {
  return Et(rl);
}
const ol = 1.414;
function Bm({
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
  hoveredRegionId: y,
  onHoverRegion: b,
  liveTranslationLayout: p,
  liveTranslationPage: h,
  showLiveTranslation: g = r === "source",
  liveTranslationMissing: w = !1
}) {
  var ke, me;
  const v = ct(), k = v == null ? void 0 : v.revisedBlocks, S = v == null ? void 0 : v.blockEdit, x = S == null ? void 0 : S.pendingEdits, T = v == null ? void 0 : v.editBlock, R = (v == null ? void 0 : v.findTerm) || "", M = r === "translated" ? "translated" : v != null && v.compareVersion ? "compare" : "source", F = r === "translated" ? (v == null ? void 0 : v.translatedLayout) ?? null : null, P = !!(F != null && F.source.pages.has(e)), E = v == null ? void 0 : v.textMarks, I = j(
    () => E ? ({ str: U }) => Sh(U, E(U), R) : R ? ({ str: U }) => ln(U, R) : void 0,
    [R, E]
  ), O = N(l ?? ol), [_, $] = A(O.current);
  D(() => {
    l != null && Math.abs(l - O.current) >= 1e-3 && (O.current = l, $(l));
  }, [l]);
  const q = N(u);
  q.current = u;
  const K = N(null), X = N((U) => {
    var ue;
    K.current = U, (ue = q.current) == null || ue.call(q, U);
  }).current, ae = N(null), ne = N(`${t}@${n}`);
  De(() => {
    const U = `${t}@${n}`;
    ne.current !== U && (ne.current = U, o && Um(K.current, ae.current));
  }, [o, n, t]), D(() => {
    o || cr(ae.current);
  }, [o]), D(() => () => cr(ae.current), []);
  const J = Math.max(120, Math.floor(t * _)), de = Math.max(J, Math.ceil(s || 0)), W = lt(d, t, J), Y = j(
    () => zh(f, t, J),
    [J, f, t]
  ), [G, ce] = A(null), se = typeof b == "function", le = se ? y ?? null : G, ie = (U) => {
    se ? U !== (y ?? null) && (b == null || b(U)) : ce((ue) => ue === U ? ue : U);
  }, B = j(
    () => Y.find((U) => U.itemId === le) || null,
    [le, Y]
  ), ee = r === "translated" && ((ke = S == null ? void 0 : S.target) == null ? void 0 : ke.itemId) || "", te = j(
    () => ee && Y.find((U) => U.itemId === ee) || null,
    [ee, Y]
  ), he = wm(K, o ? B : null, Y, t), Se = (U) => {
    var Ne, Ue, je, qe;
    if (U.pointerType === "touch") return;
    if (v != null && v.pointerTaken) {
      ie(null);
      return;
    }
    if (U.buttons !== 0) {
      ie(null);
      return;
    }
    if ((Ue = (Ne = U.target) == null ? void 0 : Ne.closest) != null && Ue.call(Ne, `.${qi}`) || (qe = (je = U.target) == null ? void 0 : je.closest) != null && qe.call(je, `.${Yi}`)) return;
    const ue = U.currentTarget.getBoundingClientRect(), we = U.clientX - ue.left, Ce = U.clientY - ue.top;
    if (gm(he, we, Ce)) return;
    const Oe = Ra(Y, we, Ce);
    ie((Oe == null ? void 0 : Oe.itemId) || null);
  }, be = (U) => {
    if (U.pointerType === "mouse") return;
    const ue = U.currentTarget.getBoundingClientRect(), we = Ra(
      Y,
      U.clientX - ue.left,
      U.clientY - ue.top
    );
    ie((we == null ? void 0 : we.itemId) || null);
  }, fe = (U) => {
    !Number.isFinite(U) || U <= 0 || Math.abs(O.current - U) < 1e-3 || (O.current = U, $(U), c == null || c(e, U));
  };
  return /* @__PURE__ */ C(
    "div",
    {
      ref: X,
      [xe]: e,
      [Pe]: r,
      [Gn]: J,
      className: bo,
      onPointerMoveCapture: Se,
      onPointerDown: be,
      onDoubleClick: (U) => {
        const ue = v == null ? void 0 : v.zoomBlock;
        !ue || v != null && v.pointerTaken || !B || Ke(B.highlight.region) === "figure" && (U.preventDefault(), ue(B.itemId));
      },
      onPointerLeave: (U) => {
        U.pointerType === "mouse" && ie(null);
      },
      style: {
        width: t,
        height: de,
        minHeight: de
      },
      children: [
        o ? /* @__PURE__ */ m(
          gc,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !P,
            customTextRenderer: I,
            renderAnnotationLayer: !1,
            className: Pi,
            loading: /* @__PURE__ */ m(
              "div",
              {
                className: qn,
                style: { width: t, height: J }
              }
            ),
            onLoadSuccess: (U) => {
              try {
                const ue = U.getViewport({ scale: 1 });
                if (ue.width > 0) {
                  const we = ue.height / ue.width;
                  fe(we);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              cr(ae.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ m(
          "div",
          {
            className: qn,
            style: { width: t, height: J },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ m("div", { ref: ae, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        W ? /* @__PURE__ */ m(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: W,
            "aria-hidden": "true"
          }
        ) : null,
        o && a && g ? /* @__PURE__ */ m(
          im,
          {
            layoutPage: p,
            pageState: h,
            width: t,
            height: J
          }
        ) : null,
        o && g && w ? /* @__PURE__ */ m("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (x != null && x.size) ? /* @__PURE__ */ m(cm, { targets: Y, edits: x, width: t, excludeId: te == null ? void 0 : te.itemId }) : null,
        o && te && S ? /* @__PURE__ */ m(
          Sm,
          {
            target: te,
            page: { width: t, height: J },
            edit: S,
            showSource: !!(v != null && v.editShowsSource),
            regions: v == null ? void 0 : v.regions,
            jumpToBlock: v == null ? void 0 : v.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (k != null && k.size) ? /* @__PURE__ */ m("div", { className: "reader-revised-markers", "aria-hidden": "true", children: Y.filter((U) => k.has(U.itemId)).map((U) => /* @__PURE__ */ m(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": U.itemId,
            style: { left: U.rect.left, top: U.rect.top, height: U.rect.height }
          },
          U.itemId
        )) }) : null,
        o && F && P ? /* @__PURE__ */ m(
          Po,
          {
            source: F.source,
            page: e,
            width: t,
            height: J,
            fontFamily: F.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: R,
            textMarks: E,
            coverWhileLoading: !0
          }
        ) : null,
        (me = v == null ? void 0 : v.pageLayers) == null ? void 0 : me.map((U) => /* @__PURE__ */ m(Yn, { children: U.render({ page: e, width: t, height: J, pane: M, active: o }) }, U.id)),
        /* @__PURE__ */ m(
          Yh,
          {
            target: o && !(v != null && v.pointerTaken) && (B == null ? void 0 : B.itemId) !== (te == null ? void 0 : te.itemId) ? B : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: B && (k == null ? void 0 : k.get(B.itemId)) || 0,
            onEdit: T,
            onZoom: v == null ? void 0 : v.zoomBlock,
            frameRect: he == null ? void 0 : he.rect,
            placement: he == null ? void 0 : he.placement,
            tailTop: he == null ? void 0 : he.tailTop
          }
        )
      ]
    }
  );
}
const Hm = Jt(Bm);
function Um(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function cr(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const ur = 5, jm = "120% 0px", Wm = 120, Km = "25% 0px";
let La = 1;
const Ca = /* @__PURE__ */ new WeakMap();
function qm(e) {
  if (!e) return 0;
  const t = Ca.get(e);
  if (t) return t;
  const n = La;
  return La += 1, Ca.set(e, n), n;
}
function Vm() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const Xm = mc(
  function({
    pane: t,
    url: n = "",
    preloadedFile: r = null,
    userZoom: o = 1,
    visible: a = !0,
    emptyLabel: s = "暂无 PDF",
    scrollRoot: i = null,
    pageWidthOverride: l = null,
    spread: c = "off",
    rowHeights: u,
    onMetrics: d,
    onLoadSuccess: f,
    onOutline: y,
    onDocument: b,
    onMissingPart: p,
    onLoadError: h,
    onNumPagesChange: g,
    activeRegion: w = null,
    regions: v = [],
    readerMetadata: k = null,
    hoveredRegionId: S = null,
    onHoverRegion: x,
    liveTranslation: T,
    showLiveTranslation: R = t === "source",
    liveTranslationPendingLabel: M = "",
    paneAction: F
  }, P) {
    gi();
    const { file: E, loading: I, error: O } = Eu(n, r), _ = `${n}\0${qm(E)}`, $ = N(_);
    $.current = _;
    const [q, K] = A(null), X = j(() => {
      const z = bu(E);
      if (!z) return null;
      if ("ranged" in z) {
        const V = pi(z.ranged, {
          onFailure: () => K({ identity: _, retry: V.retry })
        });
        return { range: V };
      }
      return z;
    }, [E, n]), ae = (q == null ? void 0 : q.identity) === _ ? q : null, [ne, J] = A(0), de = ne > 0;
    D(() => {
      if (!(!ae || !p))
        return p(t, { opened: de, retry: () => {
          K(null), ae.retry();
        } }), () => p(t, null);
    }, [ae, p, de, t]);
    const [W, Y] = A(""), [G, ce] = A(null), [se, le] = A(480), ie = N(null), B = N(0), ee = j(() => Vm(), []), te = j(() => ({
      cMapUrl: Vt().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: Vt().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: mi,
      disableAutoFetch: !0
    }), []);
    no(P, () => G, [G]), D(() => {
      const z = (re) => {
        B.current = re, le(re);
      }, V = (re) => {
        const ve = Ed(re, B.current);
        if (ve !== "ignore") {
          if (ie.current && clearTimeout(ie.current), ve === "immediate") {
            z(re);
            return;
          }
          ie.current = setTimeout(() => z(re), Ai);
        }
      }, Q = !!(l && l >= 80);
      V(Q ? l : (i == null ? void 0 : i.clientWidth) || 0);
      const ye = !Q && i && typeof ResizeObserver < "u" ? new ResizeObserver((re) => {
        var ve, Ae;
        V(((Ae = (ve = re[0]) == null ? void 0 : ve.contentRect) == null ? void 0 : Ae.width) ?? i.clientWidth);
      }) : null;
      return ye && i && ye.observe(i), () => {
        ye == null || ye.disconnect(), ie.current && clearTimeout(ie.current);
      };
    }, [l, i, a]);
    const he = j(
      () => kd(se, o),
      [se, o]
    ), [Se, be] = A(() => /* @__PURE__ */ new Map()), [fe, ke] = A(() => /* @__PURE__ */ new Set()), [me, U] = A(() => /* @__PURE__ */ new Set()), ue = N(/* @__PURE__ */ new Map()), we = N(null), Ce = N(null), [Oe, Ne] = A(() => /* @__PURE__ */ new Set()), Ue = N(/* @__PURE__ */ new Map()), je = L((z, V) => {
      be((Q) => {
        if (Q.get(z) === V) return Q;
        const oe = new Map(Q);
        return oe.set(z, V), oe;
      });
    }, []), qe = L((z, V) => {
      const Q = ue.current, oe = Q.get(z), ye = [we.current, Ce.current];
      if (oe)
        for (const re of ye)
          try {
            re == null || re.unobserve(oe);
          } catch {
          }
      if (V) {
        Q.set(z, V);
        for (const re of ye)
          try {
            re == null || re.observe(V);
          } catch {
          }
      } else
        Q.delete(z);
    }, []), tt = N(/* @__PURE__ */ new Map()), Je = L((z) => {
      const V = tt.current;
      let Q = V.get(z);
      return Q || (Q = (oe) => qe(z, oe), V.set(z, Q)), Q;
    }, [qe]);
    D(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = Ue.current, V = new IntersectionObserver(
        (Q) => {
          const oe = [], ye = [];
          for (const re of Q) {
            const ve = re.target, Ae = Xn(ve);
            Number.isFinite(Ae) && (re.isIntersecting ? oe : ye).push(Ae);
          }
          if ((oe.length || ye.length) && ke((re) => {
            let ve = null;
            for (const Ae of oe)
              re.has(Ae) || (ve = ve || new Set(re), ve.add(Ae));
            for (const Ae of ye)
              re.has(Ae) && (ve = ve || new Set(re), ve.delete(Ae));
            return ve || re;
          }), oe.length) {
            for (const re of oe) {
              const ve = z.get(re);
              ve && (clearTimeout(ve), z.delete(re));
            }
            U((re) => {
              let ve = null;
              for (const Ae of oe)
                re.has(Ae) || (ve = ve || new Set(re), ve.add(Ae));
              return ve || re;
            });
          }
          for (const re of ye)
            z.has(re) || z.set(re, setTimeout(() => {
              z.delete(re), U((ve) => {
                if (!ve.has(re)) return ve;
                const Ae = new Set(ve);
                return Ae.delete(re), Ae;
              });
            }, Wm));
        },
        { root: i, rootMargin: jm, threshold: 0 }
      );
      we.current = V;
      for (const Q of ue.current.values())
        try {
          V.observe(Q);
        } catch {
        }
      return () => {
        V.disconnect(), we.current === V && (we.current = null);
        for (const Q of z.values()) clearTimeout(Q);
        z.clear();
      };
    }, [i]), D(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = new IntersectionObserver(
        (V) => {
          Ne((Q) => {
            let oe = null;
            for (const ye of V) {
              const re = Xn(ye.target);
              !Number.isFinite(re) || ye.isIntersecting === Q.has(re) || (oe = oe || new Set(Q), ye.isIntersecting ? oe.add(re) : oe.delete(re));
            }
            return oe || Q;
          });
        },
        { root: i, rootMargin: Km, threshold: 0 }
      );
      Ce.current = z;
      for (const V of ue.current.values())
        try {
          z.observe(V);
        } catch {
        }
      return () => {
        z.disconnect(), Ce.current === z && (Ce.current = null);
      };
    }, [i]);
    const nt = !!i && typeof IntersectionObserver < "u";
    De(() => {
      J(0), Y(""), ke(/* @__PURE__ */ new Set()), U(/* @__PURE__ */ new Set()), be(/* @__PURE__ */ new Map()), ue.current.clear();
      const z = Ue.current;
      for (const V of z.values()) clearTimeout(V);
      z.clear(), g == null || g(0, t);
    }, [_, g, t]);
    const Ye = L(
      (z) => {
        if ($.current !== _) return;
        const V = z.numPages;
        J(V), Y(""), g == null || g(V, t), f == null || f({ numPages: V, pane: t }), b && typeof z.getPage == "function" && b(z, t), y && typeof z.getOutline == "function" && lh(z).then((Q) => {
          $.current === _ && y(Q, t);
        }, () => {
        });
      },
      [_, f, y, b, g, t]
    ), ut = L(
      (z) => {
        if ($.current !== _) return;
        const V = (z == null ? void 0 : z.message) || "PDF 解析失败";
        Y(V), J(0), g == null || g(0, t), h == null || h(z, t);
      },
      [_, h, g, t]
    ), _e = j(
      () => ne > 0 ? Array.from({ length: ne }, (z, V) => V + 1) : [],
      [ne]
    );
    D(() => {
      typeof IntersectionObserver < "u" || U(new Set(_e));
    }, [_e]);
    const Fe = j(
      () => it(w, k, t),
      [w, k, t]
    ), ze = j(() => {
      const z = /* @__PURE__ */ new Map();
      for (const V of v) {
        const Q = it(V, k, t);
        if (!Q) continue;
        const oe = z.get(Q.box.page) || [];
        oe.push(Q), z.set(Q.box.page, oe);
      }
      return z;
    }, [t, k, v]), We = j(() => {
      const z = /* @__PURE__ */ new Set();
      if (!S) return z;
      for (const [V, Q] of ze)
        Q.some((oe) => oe.itemId === S) && z.add(V);
      return z;
    }, [S, ze]), ge = j(() => {
      if (ne === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(_e);
      if (fe.size === 0) {
        const oe = Math.min(ne, ur * 2 + 1);
        return new Set(Array.from({ length: oe }, (ye, re) => re + 1));
      }
      const V = /* @__PURE__ */ new Set(), Q = c === "off" ? ur : ur * 2;
      for (const oe of fe)
        for (let ye = -Q; ye <= Q; ye++) {
          const re = oe + ye;
          re >= 1 && re <= ne && V.add(re);
        }
      return V;
    }, [ne, _e, i, a, fe, c]), Ot = !n || !!O || !!W, H = n && (O || W) || s;
    return /* @__PURE__ */ C(
      "section",
      {
        ref: ce,
        className: `reader-panel ${Pn}${a ? "" : " is-hidden"}`,
        [Pe]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (T == null ? void 0 : T.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          F ? /* @__PURE__ */ m("div", { className: "reader-react-pdf-pane-action", children: F }) : null,
          M ? /* @__PURE__ */ C("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ m("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ m("span", { children: M })
          ] }) : null,
          Ot && !I ? /* @__PURE__ */ m("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: H }) : null,
          I ? /* @__PURE__ */ m("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          X && !O ? /* @__PURE__ */ m(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": c === "off" ? void 0 : c,
              style: c === "off" ? void 0 : { "--reader-spread-page-width": `${he}px` },
              children: /* @__PURE__ */ m(
                yc,
                {
                  file: X,
                  loading: null,
                  error: null,
                  options: te,
                  onLoadSuccess: Ye,
                  onLoadError: ut,
                  className: "reader-react-pdf-document",
                  children: _e.map((z) => {
                    if (ge.has(z))
                      return /* @__PURE__ */ m(
                        Hm,
                        {
                          pane: t,
                          pageNumber: z,
                          width: he,
                          devicePixelRatio: ee,
                          active: me.has(z),
                          textLayer: !nt || Oe.has(z),
                          syncedMinHeight: (u == null ? void 0 : u.get(z)) || 0,
                          onMetrics: d,
                          cachedAspect: Se.get(z),
                          onAspectChange: je,
                          sentinelRef: Je(z),
                          regionHighlight: (Fe == null ? void 0 : Fe.box.page) === z ? Fe : null,
                          regionTargets: ze.get(z),
                          hoveredRegionId: S && We.has(z) ? S : null,
                          onHoverRegion: x,
                          liveTranslationLayout: T == null ? void 0 : T.layoutByPage.get(z - 1),
                          liveTranslationPage: T == null ? void 0 : T.pagesByPage.get(z - 1),
                          showLiveTranslation: R,
                          liveTranslationMissing: Lf(T, z - 1)
                        },
                        `${t}-${z}`
                      );
                    const Q = Se.get(z) ?? ol, oe = Math.max(120, Math.floor(he * Q)), ye = Math.max(oe, Math.ceil((u == null ? void 0 : u.get(z)) || 0));
                    return /* @__PURE__ */ m(
                      "div",
                      {
                        ref: Je(z),
                        [xe]: z,
                        [Pe]: t,
                        [Gn]: oe,
                        className: `${bo} is-placeholder`,
                        style: {
                          width: he,
                          height: ye,
                          minHeight: ye
                        },
                        children: /* @__PURE__ */ m(
                          "div",
                          {
                            className: qn,
                            style: { width: he, height: oe },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${z}`
                    );
                  })
                },
                _
              )
            }
          ) : null
        ]
      }
    );
  }
), $a = Jt(Xm), Jm = 2e3, Ym = 6, Gm = 500, Da = "reader-react-resizing";
function Zm(e, t) {
  const n = N(null), r = N(null);
  De(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const k = Qm(e), S = Wt(e, k);
      if (!S) return;
      s = { pane: k, progress: S, started: performance.now() };
    }
    const { pane: i, progress: l, started: c } = s;
    let u = 0, d = null, f = e.scrollHeight, y = f, b = 0, p = c;
    const h = /* @__PURE__ */ new WeakMap(), g = typeof ResizeObserver > "u" ? null : new ResizeObserver((k) => {
      let S = !1;
      for (const x of k) {
        const T = Math.round(x.contentRect.height);
        h.has(x.target) && h.get(x.target) !== T && (S = !0), h.set(x.target, T);
      }
      S && Rt(e, l, "auto", i);
    }), w = () => {
      var k;
      d && clearTimeout(d), cancelAnimationFrame(u), g == null || g.disconnect(), e.classList.remove(Da);
      for (const S of Oa) e.removeEventListener(S, w);
      ((k = r.current) == null ? void 0 : k.stop) === w && (r.current = null);
    }, v = () => {
      Rt(e, l, "auto", i);
      const k = e.scrollHeight;
      b = k === y ? b + 1 : 0, y = k;
      const S = performance.now() - p;
      b >= Ym && (k !== f || S > Gm) || S > Jm ? w() : u = requestAnimationFrame(v);
    };
    for (const k of Oa) e.addEventListener(k, w, { passive: !0 });
    for (const k of Array.from(e.children)) g == null || g.observe(k);
    e.classList.add(Da), r.current = { ...s, stop: w }, d = setTimeout(() => {
      d = null, p = performance.now(), f = e.scrollHeight, y = f, b = 0, u = requestAnimationFrame(v);
    }, Ai);
  }, [e, t]), D(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function Qm(e) {
  for (const t of Array.from(e.querySelectorAll(`[${xe}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Pe) || null;
  }
  return null;
}
const Oa = ["wheel", "touchstart", "keydown", "pointerdown"];
function ep(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function tp(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(Pn)) && ((n = e.hasAttribute) != null && n.call(e, Pe)));
}
function np(e, t) {
  D(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!tp(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${Pn}[${Pe}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const l = ep(a, i);
        if (l === null || Math.abs(i.scrollLeft - l) < 1) continue;
        const c = i.scrollLeft;
        i.scrollLeft = l, Math.abs(i.scrollLeft - c) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function rp(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), l = t - i, c = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: l * c };
}
function op(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const Fa = 12;
function xo(e) {
  return Array.from(e.querySelectorAll(`.${Pn}[${Pe}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function ap(e) {
  const t = e.getBoundingClientRect();
  return xo(e).map((n) => {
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
function sp(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function ip(e, t) {
  return e ? xo(e).find((n) => n.getAttribute(Pe) === t) ?? null : null;
}
function lp({ shellEl: e }) {
  const [t, n] = A([]), r = N(0), o = L(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = ap(e);
      n((i) => sp(i, s) ? i : s);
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
        for (const d of xo(e))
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
  return a.length ? /* @__PURE__ */ m("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ m(cp, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function cp({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - Fa * 2), r = rp(e, n), o = N(null);
  if (!r) return null;
  const a = (f) => {
    const y = ip(t, e.pane);
    y && (y.scrollLeft = f);
  }, s = (f) => {
    var y, b;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (b = (y = f.currentTarget).setPointerCapture) == null || b.call(y, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const y = o.current;
    !y || y.pointerId !== f.pointerId || a(y.startScroll + op(e, n, r.size, f.clientX - y.startX));
  }, l = (f) => {
    var y, b, p;
    ((y = o.current) == null ? void 0 : y.pointerId) === f.pointerId && (o.current = null, (p = (b = f.currentTarget).releasePointerCapture) == null || p.call(b, f.pointerId));
  }, c = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const y = f.currentTarget.getBoundingClientRect(), b = f.clientX - y.left, p = e.width * 0.8;
    a(e.scrollLeft + (b < r.offset ? -p : p));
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
      style: { left: e.left + Fa, width: n },
      onPointerDown: c,
      children: /* @__PURE__ */ m(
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
function al(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function up(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function dp({ compare: e, onDone: t }) {
  return /* @__PURE__ */ C("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ m("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ m("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var s;
      const r = n.versionId === e.readingVersionId, o = ((s = e.compared) == null ? void 0 : s.versionId) === n.versionId, a = e.loading === n.versionId;
      return /* @__PURE__ */ m("li", { children: /* @__PURE__ */ C(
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
            /* @__PURE__ */ m("span", { className: "reader-version-compare-time", children: al(n.createdAt) }),
            r ? /* @__PURE__ */ m("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ m(so, { size: 14, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ m($c, { size: 14, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ m("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ C("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ C(
        Z,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ m(Gs, { size: 13, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ C(
        Z,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ m(Dc, { size: 13, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function za({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = up(t), a = [e === "compare" ? "对比" : "正在读", r, al(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ C("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ m("em", { children: "RetainPDF" }),
    /* @__PURE__ */ m("strong", { children: o }),
    /* @__PURE__ */ m("span", { children: a })
  ] });
}
function fp({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = A({ source: null, translated: null });
  return De(() => {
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
  }, [e]), /* @__PURE__ */ C("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ m("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ m(za, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ m("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ m(za, { role: "reading", ...n }) }) : null
  ] });
}
const hp = () => () => {
}, Ba = () => null;
function mp({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function pp(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function gp(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function yp(e) {
  const t = ct(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: a,
    paneComposition: s
  } = e, i = (s == null ? void 0 : s.visibleMode) ?? e.mode ?? "compare", l = (s == null ? void 0 : s.compareMode) ?? e.compareMode ?? i === "compare", c = (s == null ? void 0 : s.showSource) ?? e.showSource ?? !0, u = (s == null ? void 0 : s.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (s == null ? void 0 : s.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), y = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, b = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? xn, p = l ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", h = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, g = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), w = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, v = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, k = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, S = (t == null ? void 0 : t.compareVersion) ?? null, x = (S == null ? void 0 : S.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", T = (t == null ? void 0 : t.translatedLayout) ?? null, R = T ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", M = S ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, F = T ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, P = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), E = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), I = t == null ? void 0 : t.onPdfOutline, O = t == null ? void 0 : t.onPdfDocument, _ = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), $ = e.regions ?? (t == null ? void 0 : t.regions) ?? [], q = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), K = (t == null ? void 0 : t.regionHover) ?? null, [X, ae] = A(null), ne = Lt(
    K ? K.subscribe : hp,
    K ? () => K.get().itemId : Ba,
    K ? () => K.get().itemId : Ba
  ), J = K ? ne : X, de = L((B) => {
    K ? K.set(B, "pdf") : ae(B);
  }, [K]), W = mp({
    mode: i,
    compareMode: l,
    showSource: c,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), G = Number.isFinite(h) && h > 0 ? pp(
    h,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !W.compareMode && p === "off",
    typeof document > "u" ? h * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  Zm(y, G), np(y, W.compareMode);
  const [ce, se] = A({}), le = L((B, ee) => {
    se((te) => ({ ...te, [B]: ee }));
  }, []), ie = [W.showSource && ce.source, W.showTranslated && ce.translated].filter((B) => !!B);
  return /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ C(
      "div",
      {
        ref: f,
        className: Ei,
        "data-reader-region-count": $.length,
        "data-reader-structured-region-count": $.filter(Ys).length,
        "data-reader-metadata-ready": q ? "true" : "false",
        children: [
          /* @__PURE__ */ C(
            "main",
            {
              className: `${Ti} reader-mode-${W.mode}`,
              "data-reader-mode": W.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                w ? /* @__PURE__ */ m(
                  $a,
                  {
                    pane: "source",
                    url: x,
                    preloadedFile: M,
                    userZoom: b,
                    visible: W.showSource,
                    scrollRoot: y,
                    pageWidthOverride: G,
                    spread: p,
                    rowHeights: W.compareMode ? g : void 0,
                    onMetrics: P,
                    emptyLabel: k ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: E,
                    onOutline: S ? void 0 : I,
                    onDocument: S ? void 0 : O,
                    onMissingPart: le,
                    activeRegion: _,
                    regions: (S == null ? void 0 : S.regions) ?? $,
                    readerMetadata: q,
                    hoveredRegionId: J,
                    onHoverRegion: de,
                    liveTranslation: d ? a : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? gp(a) : "",
                    paneAction: d && W.showTranslated ? /* @__PURE__ */ C(Ee, { children: [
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
                v ? /* @__PURE__ */ m(
                  $a,
                  {
                    pane: "translated",
                    url: R,
                    preloadedFile: F,
                    userZoom: b,
                    visible: W.showTranslated,
                    scrollRoot: y,
                    pageWidthOverride: G,
                    spread: p,
                    rowHeights: W.compareMode ? g : void 0,
                    onMetrics: P,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: E,
                    onOutline: T ? void 0 : I,
                    onDocument: T ? void 0 : O,
                    onMissingPart: le,
                    activeRegion: _,
                    regions: $,
                    readerMetadata: q,
                    hoveredRegionId: J,
                    onHoverRegion: de,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  T ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ m(lp, { shellEl: y }),
          S ? /* @__PURE__ */ m(fp, { shellEl: y, left: S.left, right: S.right }) : null
        ]
      }
    ),
    ie.length ? /* @__PURE__ */ C("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ m("span", { children: ie.every((B) => B.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ m(Z, { variant: "ghost", size: "sm", onClick: () => ie.forEach((B) => B.retry()), children: "重试" })
    ] }) : null
  ] });
}
const bp = 72, _n = 1500, wp = 2e3, vp = 1200;
function kp(e, t) {
  return e - t < bp;
}
function Sp(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Tp(e, t) {
  const [n, r] = A(!0), o = N(null), a = N(!1), s = N(!1), i = L(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), l = L((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, s.current || r(!1);
    }, u);
  }, [i]);
  D(() => {
    var k;
    const u = (k = e.current) == null ? void 0 : k.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, y = (S) => {
      S.pointerType !== "touch" && (kp(S.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, l(_n)));
    }, b = () => {
      a.current && (a.current = !1, l(_n));
    }, p = (S) => {
      s.current = S.target instanceof Element && Sp(S.target), s.current && (i(), r(!0));
    }, h = (S) => {
      var R;
      const x = S.relatedTarget;
      if (x instanceof Node && ((R = e.current) != null && R.contains(x))) return;
      const T = s.current;
      s.current = !1, T && !a.current && l(_n);
    }, g = () => {
      a.current || (r(!0), l(_n));
    }, w = () => {
      s.current = !1;
    }, v = e.current;
    return l(wp), v == null || v.addEventListener("focusin", p), v == null || v.addEventListener("focusout", h), v == null || v.addEventListener("pointerdown", w), u.addEventListener("scroll", g, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", y, { passive: !0 }), u.addEventListener("pointerleave", b), window.addEventListener("resize", f), () => {
      i(), v == null || v.removeEventListener("focusin", p), v == null || v.removeEventListener("focusout", h), v == null || v.removeEventListener("pointerdown", w), u.removeEventListener("scroll", g, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", y), u.removeEventListener("pointerleave", b), window.removeEventListener("resize", f);
    };
  }, [e, i, l]);
  const c = N(t);
  return D(() => {
    c.current !== t && (c.current = t, !a.current && (r(!0), l(vp)));
  }, [t, l]), n;
}
const Ep = [
  { id: "source", label: "原文", Icon: Zs },
  { id: "compare", label: "对照", Icon: lo },
  { id: "translated", label: "译文", Icon: Qs }
];
function Pp(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function xp(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Mp(e) {
  const t = ct(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, l = a ? Pp(a.state) : "", c = N(null), u = Tp(c, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ C("header", { className: "reader-workspace-bar", ref: c, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ m("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ m("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ m("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ C("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ m("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Ep.map(({ id: d, label: f, Icon: y }) => {
          const b = n === d, p = xp({
            id: d,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!a
          });
          return /* @__PURE__ */ C(Yn, { children: [
            /* @__PURE__ */ m(
              "button",
              {
                type: "button",
                className: `reader-workspace-tab${b ? " is-active" : ""}`,
                role: "tab",
                "aria-selected": b,
                "aria-label": f,
                title: p ? `${f} 需要文档任务` : f,
                disabled: p,
                onClick: () => o(d),
                children: /* @__PURE__ */ m(y, { ...Ie, "aria-hidden": !0 })
              }
            ),
            d === "compare" ? e.compareExtra : null
          ] }, d);
        }) }),
        a ? /* @__PURE__ */ C("div", { className: "reader-live-strip", children: [
          /* @__PURE__ */ C(
            "button",
            {
              type: "button",
              className: `reader-live-translation-toggle is-${a.state.connection}${a.visible ? " is-active" : ""}`,
              "aria-pressed": a.visible,
              "aria-label": a.visible ? "隐藏实时译文" : "显示实时译文",
              title: a.state.error || `${l}，${a.visible ? "点一下看原文" : "点一下叠上译文"}`,
              onClick: a.onToggle,
              children: [
                /* @__PURE__ */ m(Oc, { ...Ie, "aria-hidden": !0 }),
                /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: l })
              ]
            }
          ),
          a.latestPage && a.onJumpToLatest && a.latestPage !== a.currentPage ? /* @__PURE__ */ C(
            Z,
            {
              className: "reader-live-translation-toggle reader-live-jump",
              "aria-label": `跳到最新译好的第 ${a.latestPage} 页`,
              title: `跳到最新译好的第 ${a.latestPage} 页`,
              onClick: a.onJumpToLatest,
              children: [
                /* @__PURE__ */ m(Fc, { ...Ie, "aria-hidden": !0 }),
                /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
              ]
            }
          ) : null
        ] }) : s ? /* @__PURE__ */ m("div", { className: "reader-live-strip", children: /* @__PURE__ */ C(
          Z,
          {
            className: "reader-live-translation-toggle is-done",
            title: "翻译完成，左右对照看最终译文",
            onClick: s.onOpenCompare,
            children: [
              /* @__PURE__ */ m(zc, { ...Ie, "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ m("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const sl = [];
function Rp() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = sl;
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
function Ha(e, t) {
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
function Ip(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Ap(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Np(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function _p(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function Lp(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Cp(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function $p(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const er = Yt(null), il = Yt(null);
function Dp({ api: e, store: t, children: n }) {
  const r = j(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ m(er.Provider, { value: r, children: n });
}
function et() {
  const e = Et(er);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const Op = () => () => {
}, Ua = () => sl;
function Fp(e) {
  return Lt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Mo() {
  var t;
  const e = (t = Et(er)) == null ? void 0 : t.store;
  return Lt((e == null ? void 0 : e.subscribe) ?? Op, (e == null ? void 0 : e.getSnapshot) ?? Ua, (e == null ? void 0 : e.getSnapshot) ?? Ua);
}
function Ct(e) {
  var a;
  const t = (a = Et(er)) == null ? void 0 : a.store, n = Et(il);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  D(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), D(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class zp extends pc {
  constructor() {
    super(...arguments);
    rt(this, "state", { failed: !1 });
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
const Bp = Jt(function({ extensions: t }) {
  return /* @__PURE__ */ m(Ee, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ m(zp, { id: n, children: /* @__PURE__ */ m(Hp, { id: n, title: r, children: /* @__PURE__ */ m(o, {}) }) }, n)) });
});
function Hp({ id: e, title: t, children: n }) {
  const r = j(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ m(il.Provider, { value: r, children: n });
}
function Up({
  marks: e,
  page: t,
  height: n,
  onOpen: r
}) {
  const o = e.filter((a) => a.anchor.page === t);
  return o.length ? /* @__PURE__ */ m("div", { className: "reader-ask-marks", "aria-label": "这一页问过的地方", children: o.map((a) => {
    var i;
    const s = a.title || a.anchor.selection || a.anchor.sourceText || `第 ${t} 页`;
    return /* @__PURE__ */ m(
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
const fn = "draft";
function dr(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function $r(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function jp({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = A([]), [a, s] = A(null), [i, l] = A(null), [c, u] = A(""), [d, f] = A({ status: "loading", message: "" }), [y, b] = A(0), p = L(() => b((R) => R + 1), []), h = N(t);
  h.current = t, D(() => {
    if (o([]), s(null), l(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let R = !0;
    return e.list(t).then(
      (M) => {
        R && (o(dr(M)), f({ status: "ready", message: "" }));
      },
      (M) => {
        if (!R) return;
        const F = M instanceof Error ? M.message : String(M);
        u(F), f({ status: "failed", message: F });
      }
    ), () => {
      R = !1;
    };
  }, [e, t, n, y]);
  const g = (R) => {
    throw u(R instanceof Error ? R.message : String(R)), R;
  }, w = L(async (R, M, F) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const P = await e.create({ documentId: t, anchor: R, body: M, ...F ? { source: F } : {} }).catch(g);
    return h.current === t && o((E) => dr([...E.filter((I) => I.id !== P.id), P])), P;
  }, [e, t]), v = L(async (R, M) => {
    if (!e) return null;
    u("");
    const F = await e.update(t, R, { body: M }).catch(g);
    return h.current === t && o((P) => dr(P.map((E) => E.id === F.id ? F : E))), F;
  }, [e, t]), k = L(async (R, M) => {
    if (e) {
      if (R === fn) {
        if (!i) return;
        const F = await w(i, M);
        l(null), s({ id: F.id, editing: !1 });
        return;
      }
      await v(R, M), s({ id: R, editing: !1 });
    }
  }, [e, i, w, v]), S = L(async (R) => {
    if (R === fn) {
      l(null), s(null);
      return;
    }
    e && (u(""), await e.remove(t, R).catch(g), o((M) => M.filter((F) => F.id !== R)), s((M) => (M == null ? void 0 : M.id) === R ? null : M));
  }, [e, t]), x = L((R) => {
    l(R), s({ id: fn, editing: !0 });
  }, []), T = L(() => {
    s(null), l(null);
  }, []);
  return j(
    () => ({ enabled: !!e, notes: r, open: a, setOpen: s, draft: i, error: c, setError: u, load: d, reload: p, create: w, save: k, updateBody: v, remove: S, startDraft: x, close: T }),
    [e, r, a, i, c, d, p, w, k, v, S, x, T]
  );
}
const Wp = "retainpdf:reader:favorites:v1:", Kp = 500, Ro = 2e3;
function Io() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function ll(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Wp}${t}` : "";
}
function qp(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, Ro), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function hn(e, t = Io()) {
  const n = ll(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = qp(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const Dr = /* @__PURE__ */ new Set();
function Vp(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Dr.add(n), () => {
    Dr.delete(n);
  };
}
function cl(e, t, n) {
  const r = ll(e), o = t.slice(0, Kp);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Dr]) a(e);
  return o;
}
function Xp(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, Ro);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function Jp(e, t, { storage: n = Io(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Gp } = {}) {
  const a = hn(e, n), s = `${t.text || ""}`.trim().slice(0, Ro), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || Xp(a, s, i) ? a : cl(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function Yp(e, t, n = Io()) {
  return cl(e, hn(e, n).filter((r) => r.id !== t), n);
}
function Gp() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function Zp(e) {
  const [t, n] = A(() => hn(e));
  D(() => (n(hn(e)), Vp(e, () => n(hn(e)))), [e]);
  const r = L(
    (a) => n(Jp(e, a)),
    [e]
  ), o = L((a) => n(Yp(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
const Ln = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function Qp(e, t) {
  const [n, r] = A([]), [o, a] = A(""), [s, i] = A({ status: "loading", message: "" }), [l, c] = A(0), u = L(() => c((b) => b + 1), []), d = N(0);
  D(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let b = !1;
    return e.list(t).then(
      (p) => {
        b || (r(p), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (p) => {
        if (b) return;
        const h = (p == null ? void 0 : p.status) === 404;
        i(h ? { status: "ready", message: "" } : { status: "failed", message: Ln(p) }), h || a(`高亮没读出来：${Ln(p)}`);
      }
    ), () => {
      b = !0;
    };
  }, [e, t, l]), D(() => {
    if (!o) return;
    const b = setTimeout(() => a(""), 4e3);
    return () => clearTimeout(b);
  }, [o]);
  const f = L(async (b) => {
    if (!e || !t) return null;
    d.current += 1;
    const p = { ...b, id: `pending-${d.current}`, createdAt: "" };
    r((h) => [...h, p]);
    try {
      const h = await e.create(t, b);
      return r((g) => g.map((w) => w.id === p.id ? h : w)), h;
    } catch (h) {
      return r((g) => g.filter((w) => w.id !== p.id)), a(Ln(h)), null;
    }
  }, [e, t]), y = L(async (b) => {
    if (!e || !t || b.startsWith("pending-")) return !1;
    let p;
    r((h) => (p = h.find((g) => g.id === b), h.filter((g) => g.id !== b)));
    try {
      return await e.remove(t, b), !0;
    } catch (h) {
      return (h == null ? void 0 : h.missing) === "highlight" ? !0 : (p && r((g) => [...g, p]), a(Ln(h)), !1);
    }
  }, [e, t]);
  return j(() => ({ highlights: n, add: f, remove: y, error: o, load: s, reload: u }), [n, f, y, o, s, u]);
}
const mn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function ul(e, t) {
  const n = mn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === mn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function dl(e) {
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
function eg({ highlights: e, notes: t, favorites: n = [] }) {
  var s;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var c;
    const l = t.find((u) => !r.has(u.id) && ul(u, i)) ?? null;
    return l && r.add(l.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((c = i.rects[0]) == null ? void 0 : c.y) ?? 0,
      quote: mn(i.text),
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
      y: ((s = i.anchor.point) == null ? void 0 : s.y) ?? 0,
      quote: mn(i.anchor.selectedText),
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
      quote: mn(i.text),
      body: "",
      highlight: null,
      note: null,
      favorite: i
    });
  const a = (i) => {
    var l, c, u;
    return ((l = i.highlight) == null ? void 0 : l.createdAt) || ((c = i.note) == null ? void 0 : c.createdAt) || ((u = i.favorite) == null ? void 0 : u.createdAt) || "";
  };
  return o.sort((i, l) => i.page - l.page || i.y - l.y || a(i).localeCompare(a(l)));
}
function oS(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const a = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((s) => a.includes(s));
  });
}
function tg(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function ng(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function aS(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of tg(e)) {
    n.push(`## 第 ${r} 页`);
    for (const a of o) n.push(ng(a));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const sS = "page", rg = "retainpdf:reader:annotation-draft:v1:", ja = /* @__PURE__ */ new Map();
function og(e) {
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
function ag(e) {
  const t = ja.get(e);
  if (t) return t;
  const n = `${rg}${e}:`, r = e ? og(n) : /* @__PURE__ */ new Map(), o = {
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
  return ja.set(e, o), o;
}
const fr = (e, t) => e.trim() === t.trim();
function sg({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: a, updateBody: s, removeNote: i }) {
  const [l, c] = A({}), [u, d] = A({}), f = ag(e), y = N({ documentId: e, annotations: n, notesLoad: r });
  y.current = { documentId: e, annotations: n, notesLoad: r };
  const b = N(/* @__PURE__ */ new Map()), p = N(/* @__PURE__ */ new Map()), h = N(/* @__PURE__ */ new Map()), g = N(/* @__PURE__ */ new Set()), w = L((x) => {
    const { key: T } = x, R = () => p.current.has(T) ? p.current.get(T) : (y.current.annotations.find((E) => E.key === T) ?? x).note, M = async () => {
      const E = f.get(T);
      if (!E || g.current.has(T)) return;
      const I = R(), O = (I == null ? void 0 : I.body) ?? "";
      let _ = E.text.trim(), $ = !1;
      if (!(fr(_, E.base) && !h.current.has(T)) && !fr(_, O)) {
        if (O.trim() && !fr(O, E.base) && O.trim() !== h.current.get(T) && (_ = _ ? `${O.trim()}

${_}` : O.trim(), $ = !0), I)
          _ ? p.current.set(T, await s(I.id, _)) : x.highlight && (await i(I), p.current.set(T, null));
        else if (_ && x.highlight) {
          const { status: X } = y.current.notesLoad;
          if (y.current.documentId === e && X !== "ready") throw new Error(X === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          p.current.set(T, await a(dl(x.highlight), _));
        }
        h.current.set(T, _);
      }
      const K = f.get(T);
      K && K.text !== E.text ? f.set(T, { text: $ ? `${_}

${K.text}` : K.text, base: _ }) : f.set(T, null), $ && d((X) => ({ ...X, [T]: (X[T] ?? 0) + 1 }));
    }, F = (b.current.get(T) ?? Promise.resolve()).catch(() => {
    }).then(M).then(
      () => c((E) => {
        if (!(T in E)) return E;
        const { [T]: I, ...O } = E;
        return O;
      }),
      (E) => {
        throw c((I) => ({ ...I, [T]: E instanceof Error ? E.message : String(E) })), E;
      }
    );
    b.current.set(T, F);
    const P = () => {
      b.current.get(T) === F && (b.current.delete(T), p.current.delete(T));
    };
    return F.then(P, P), F;
  }, [e, f, a, s, i]), v = L(async (x) => {
    g.current.add(x.key);
    const T = b.current.get(x.key);
    if (!T) return x.note;
    let R = x.note;
    return await T.catch(() => {
    }).then(() => {
      p.current.has(x.key) && (R = p.current.get(x.key));
    }), R;
  }, []), k = L((x, T) => {
    if (!T) {
      g.current.delete(x);
      return;
    }
    f.set(x, null), c(({ [x]: R, ...M }) => M);
  }, [f]), S = t && o && r.status === "ready";
  return D(() => {
    if (S)
      for (const x of f.keys()) {
        const T = y.current.annotations.find((R) => R.key === x);
        T && w(T).catch(() => {
        });
      }
  }, [S, f]), j(() => ({ drafts: f, failures: l, merges: u, flush: w, close: v, closed: k }), [f, l, u, w, v, k]);
}
const ig = 6e3;
function lg(e) {
  const [t, n] = A(null), r = N(0), o = N(e);
  o.current = e, D(() => n(null), [e]), D(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), ig);
    return () => clearTimeout(i);
  }, [t]);
  const a = L((i, l) => {
    r.current += 1;
    const c = r.current;
    n((u) => u ? { ...u, label: ` ${u.restores.length + 1} 条`, restores: [...u.restores, l], serial: c } : { label: i, restores: [l], failure: "", serial: c });
  }, []), s = L(() => {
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
  return { removed: t, offerUndo: a, undo: s };
}
const Ao = "annotations", fl = Yt(null);
function No() {
  const e = Et(fl);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function cg() {
  var e;
  try {
    const t = Qe();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function ug({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r } = et(), o = j(cg, []), a = Qp(o.highlights, t), s = jp({ port: o.notes, documentId: t, resetKey: n }), { favorites: i, add: l, remove: c } = Zp(n), u = j(
    () => eg({ highlights: a.highlights, notes: s.notes, favorites: i }),
    [a.highlights, s.notes, i]
  ), d = N(0), f = N({}), [y, b] = A(null), [p, h] = A(null), { removed: g, offerUndo: w, undo: v } = lg(n), [k, S] = A("");
  D(() => {
    b(null), h(null), S("");
  }, [n]), D(() => {
    if (!k) return;
    const W = setTimeout(() => S(""), 4e3);
    return () => clearTimeout(W);
  }, [k]);
  const x = L((W, Y) => {
    d.current += 1, b({ key: W, from: Y, serial: d.current });
  }, []), T = L((W) => {
    const Y = `highlight:${W.id}`;
    h(Y), x(Y, "page"), r(Ao);
  }, [r, x]), R = !!(o.notes && t), { create: M, updateBody: F, remove: P } = s, E = L(async (W) => {
    await P(W.id);
    const Y = a.highlights.some((G) => ul(W, G)) ? "批注" : "笔记";
    w(Y, async () => {
      await M(W.anchor, W.body, W.source);
    });
  }, [a.highlights, P, M, w]), I = sg({
    documentId: t,
    canWrite: R,
    annotations: u,
    notesLoad: s.load,
    highlightsReady: a.load.status === "ready",
    create: M,
    updateBody: F,
    removeNote: E
  }), { add: O, remove: _ } = a, { drafts: $, close: q, closed: K } = I, X = L(async (W) => {
    var le;
    const { key: Y, highlight: G, favorite: ce } = W;
    if (ce) {
      c(ce.id), w("收藏", async () => l(ce));
      return;
    }
    let se = !1;
    try {
      const ie = await q(W);
      if (!G) {
        ie && await E(ie), se = !0;
        return;
      }
      const B = ((le = $.get(Y)) == null ? void 0 : le.text.trim()) || (ie == null ? void 0 : ie.body) || "";
      ie && await P(ie.id);
      const ee = (ie == null ? void 0 : ie.anchor) ?? dl(G);
      se = await _(G.id);
      let te = !se;
      if (!se && !ie) return;
      w(se ? "高亮" : "批注", async () => {
        const { id: he, createdAt: Se, ...be } = G;
        if (!te && !await O(be)) throw new Error("高亮没存成");
        te = !0, B && await M(ee, B, ie == null ? void 0 : ie.source);
      });
    } catch (ie) {
      throw S(`没删成：${ie instanceof Error ? ie.message : String(ie)}`), ie;
    } finally {
      K(Y, se);
    }
  }, [c, l, E, _, P, O, M, w, $, q, K]), ae = L(async (W) => {
    const Y = u.find(({ note: G }) => (G == null ? void 0 : G.id) === W);
    Y != null && Y.note ? Y.highlight ? await E(Y.note) : await X(Y) : await P(W);
  }, [u, P, E, X]), ne = j(() => ({ ...s, remove: ae }), [s, ae]), J = !!(o.highlights && t), de = j(
    () => ({ canHighlight: J, canWrite: R, highlights: a, notes: ne, annotations: u, focus: y, point: x, editing: p, setEditing: h, annotate: T, saver: I, remove: X, removed: g, undo: v, problem: k, bridge: f }),
    [J, R, a, ne, u, y, x, p, T, I, X, g, v, k]
  );
  return /* @__PURE__ */ m(fl.Provider, { value: de, children: e });
}
const dg = Jt(function({ extensions: t }) {
  return /* @__PURE__ */ m(ug, { children: /* @__PURE__ */ m(Bp, { extensions: t }) });
});
let Cn = null;
function fg() {
  return Cn || (Cn = import("marked").catch((e) => {
    throw Cn = null, e;
  })), Cn;
}
function hg(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function mg(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, hg(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var l;
    const s = a.getAttribute("src") || "", i = ((l = r.resolveAssetUrl) == null ? void 0 : l.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
const pg = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function gg(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(pg, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function yg({ body: e, onCite: t }) {
  const n = N(null);
  return D(() => {
    const r = n.current;
    if (!r) return;
    let o = !0;
    return r.textContent = e, (async () => {
      try {
        const { marked: a } = await fg(), { text: s, slots: i } = ui(gg(e), { bareLatex: !0 }), l = String(a.parse(s, { async: !1 })), c = i.length ? await di(l, i) : l;
        o && mg(r, c, "");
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
        var a, s, i;
        const o = (i = (s = (a = r.target).closest) == null ? void 0 : s.call(a, "sup.reader-note-cite")) == null ? void 0 : i.getAttribute("data-ref");
        o && t && t(o);
      }
    }
  );
}
function bg({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: a }) {
  const s = (e == null ? void 0 : e.id) ?? fn, [i, l] = A((e == null ? void 0 : e.body) ?? ""), [c, u] = A(!1);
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
  return /* @__PURE__ */ C(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${$r(e.body)}` : "记一笔",
      onPointerDown: (f) => f.stopPropagation(),
      onKeyDown: (f) => {
        f.key === "Escape" && (f.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ C("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ m(ei, { size: 13, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ m(Z, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ m(yt, { size: 13, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ C("form", { className: "reader-note-edit", onSubmit: (f) => {
          f.preventDefault(), i.trim() && d(() => r.save(s, i.trim()));
        }, children: [
          /* @__PURE__ */ m(
            ci,
            {
              autoFocus: !0,
              rows: 5,
              value: i,
              placeholder: "记点什么（Markdown，公式写 $…$）",
              "aria-label": "笔记正文",
              onChange: (f) => l(f.target.value),
              onKeyDown: (f) => {
                f.key === "Enter" && (f.metaKey || f.ctrlKey) && (f.preventDefault(), i.trim() && d(() => r.save(s, i.trim())));
              }
            }
          ),
          /* @__PURE__ */ C("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ m(Z, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: s, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ m(Z, { type: "submit", variant: "primary", size: "sm", pending: c, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ C(Ee, { children: [
          /* @__PURE__ */ m(yg, { body: e.body, onCite: a }),
          /* @__PURE__ */ C("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ C(Z, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ m(Bc, { size: 13, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ m("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ m(Z, { className: "reader-note-icon", disabled: c, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ m(co, { size: 13, "aria-hidden": !0 }) }),
            /* @__PURE__ */ m(Z, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ m(ti, { size: 13, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ m("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function wg({ notes: e, page: t, height: n, onBack: r, onCite: o, pane: a, single: s = !0 }) {
  const i = (f) => f.page === t && (s || !a || a === f.pane), l = e.notes.filter((f) => i(f.anchor)), c = e.draft && i(e.draft) ? e.draft : null;
  if (!l.length && !c) return null;
  const u = (f) => {
    var y;
    return Math.round((((y = f.point) == null ? void 0 : y.y) ?? 0.04) * n);
  }, d = [
    ...l.map((f) => ({ note: f, anchor: f.anchor, id: f.id })),
    ...c ? [{ note: null, anchor: c, id: fn }] : []
  ];
  return /* @__PURE__ */ m("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: d.map(({ note: f, anchor: y, id: b }) => {
    var h, g;
    const p = ((h = e.open) == null ? void 0 : h.id) === b;
    return /* @__PURE__ */ C("div", { className: "reader-note-pin-slot", style: { top: u(y) }, "data-open": p ? "true" : void 0, children: [
      /* @__PURE__ */ m(
        Z,
        {
          className: "reader-note-pin",
          "data-draft": f ? void 0 : "true",
          "aria-expanded": p,
          "aria-label": f ? `笔记：${$r(f.body)}` : "正在记的这一笔",
          title: f ? $r(f.body, 80) : "正在记的这一笔",
          onPointerDown: (w) => w.stopPropagation(),
          onClick: () => p ? e.close() : e.setOpen({ id: b, editing: !f }),
          children: /* @__PURE__ */ m(ei, { size: 12, "aria-hidden": !0 })
        }
      ),
      p ? /* @__PURE__ */ m(bg, { note: f, anchor: y, editing: ((g = e.open) == null ? void 0 : g.editing) ?? !1, notes: e, onBack: r, onCite: o ?? void 0 }) : null
    ] }, b);
  }) });
}
function hl([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function vg(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function ml(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => hl(o, t));
}
function kg(e, t, n = 0.06) {
  var b, p;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (b = e.sentenceBoxes) != null && b.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, a = r.map((h) => h[3] - h[1]).sort((h, g) => h - g), s = (p = e.sentenceBoxes) != null && p.length ? a[Math.floor(a.length / 2)] : 0;
  let i = Math.min(...r.map((h) => h[1])) - s * 2, l = Math.max(...r.map((h) => h[3])) + s * 2;
  o && (i = Math.max(i, o[1]), l = Math.min(l, o[3]));
  const c = Math.min(...r.map((h) => h[0]), (o == null ? void 0 : o[0]) ?? 1 / 0), u = Math.max(...r.map((h) => h[2]), (o == null ? void 0 : o[2]) ?? -1 / 0);
  if (i /= t.height, l /= t.height, l - i < n) {
    const h = (n - (l - i)) / 2;
    i = Math.max(0, i - h), l = Math.min(1, l + h);
  }
  const d = 0.015, f = Math.max(0, c / t.width - d), y = Math.max(0, i - d);
  return { left: f, top: y, width: Math.min(1, u / t.width + d) - f, height: Math.min(1, l + d) - y };
}
function Sg(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const Tg = 4200, Eg = 314, Pg = 1.1;
function xg(e) {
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
function Mg({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = A(null);
  D(() => {
    let i = !0;
    return n(t).then((l) => {
      i && o(l);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const a = r ? kg(t, r) : null;
  if (!t.page || !a || !r) return null;
  const s = Math.min(Eg, Math.round(a.width * r.width * Pg));
  return /* @__PURE__ */ C("div", { className: "reader-cite-preview", style: { width: s }, children: [
    /* @__PURE__ */ m(Mn, { pdf: e, page: t.page, region: a, cssWidth: s, label: `第 ${t.page} 页上的出处` }),
    ml(t, r).map((i, l) => /* @__PURE__ */ m("span", { className: "reader-cite-preview-box", style: Sg(i, a) }, l))
  ] });
}
function Rg({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const a = N(null), s = !!(e && e.page === t && (e.pane ?? "source") === n);
  return D(() => {
    var c;
    if (!s) return;
    const i = (c = a.current) == null ? void 0 : c.querySelector("span"), l = setTimeout(() => {
      var u;
      return (u = i == null ? void 0 : i.scrollIntoView) == null ? void 0 : u.call(i, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(l);
  }, [s, e == null ? void 0 : e.serial]), !e || !s ? null : /* @__PURE__ */ m("div", { ref: a, className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((i, l) => /* @__PURE__ */ m("span", { style: { left: i.left * r, top: i.top * o, width: i.width * r, height: i.height * o } }, l)) }, e.serial);
}
function Ig({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: a, visibleMode: s = "source" }) {
  const i = N(/* @__PURE__ */ new Map()), [l, c] = A(null), u = (e == null ? void 0 : e.citations) ?? null, d = N(/* @__PURE__ */ new Map()), f = N(() => null);
  f.current = (w) => {
    var k, S;
    const v = w.itemId ? n.find((x) => x.itemId === w.itemId) : null;
    return ((k = it(v, r, "source")) == null ? void 0 : k.pageSize) ?? ((S = r == null ? void 0 : r.source) == null ? void 0 : S.pages.find((x) => x.page === w.page)) ?? null;
  };
  const y = N(() => null);
  y.current = (w, v) => {
    const k = w.itemId ? n.find((T) => T.itemId === w.itemId) : null, S = it(k, r, "translated"), x = S && S.box.page === v ? lt(S, 1, 1) : null;
    return x ? [x] : null;
  };
  const b = L(async (w) => {
    const v = f.current(w);
    if (v || !w.page || !a) return v;
    const k = w.page;
    return d.current.has(k) || d.current.set(k, a.getPage(k).then((S) => S.getViewport({ scale: 1 }), () => null)), d.current.get(k);
  }, [a]);
  D(() => {
    if (!l) return;
    const w = setTimeout(() => c(null), Tg);
    return () => clearTimeout(w);
  }, [l]), D(() => {
    i.current.clear(), d.current.clear();
  }, [t, a]);
  const p = L((w) => {
    const v = vg(w, s);
    if (!v) return;
    const { pane: k, page: S } = v;
    o(S, k, "出处");
    const x = Date.now();
    if (k === "translated") {
      const T = y.current(w, S);
      T ? c({ pane: k, page: S, boxes: T, serial: x }) : b(w).then((R) => c({ pane: k, page: S, boxes: R && w.blockBox ? [hl(w.blockBox, R)] : [], serial: x }));
      return;
    }
    b(w).then((T) => c({ pane: k, page: S, boxes: ml(w, T), serial: x }));
  }, [o, b, s]), h = L(async (w) => {
    let v = i.current.get(w);
    !v && u && t && ([v] = await u(t, [w]).catch(() => []), v && i.current.set(w, v)), v && p(v);
  }, [u, t, p]);
  return { citations: j(() => u && t ? {
    resolve: async (w) => {
      const v = await u(t, w);
      for (const k of v) i.current.set(k.ref, k);
      return v.map(xg);
    },
    open: (w) => {
      const v = i.current.get(w.ref);
      v && p(v);
    },
    preview: a ? (w) => {
      const v = i.current.get(w.ref);
      return v != null && v.page ? /* @__PURE__ */ m(Mg, { pdf: a, citation: v, sizeOf: b }) : null;
    } : void 0
  } : void 0, [u, t, p, a, b]), flash: l, openRef: u && t ? h : null };
}
const Ag = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, Wa = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function Ng(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(Ag, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => _g(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function _g(e) {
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
    t += Wa.test(o) || Wa.test(a) ? r : ` ${r}`;
  }
  return t;
}
const Lg = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function Ka(e) {
  return Lg.test(e);
}
function Cg(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function $g(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const l = e[i];
    return !!l && l.line === n.line && (Ka(l.text) || Cg(l.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) Ka(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function Dg(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? qa(s) : null;
    i && Og(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = qa(a), i = s.bottom - s.top, l = [...a].sort((u, d) => u.left - d.left);
    let c = null;
    for (const u of l)
      c && u.left - c.right <= i * 2 ? c.right = Math.max(c.right, u.right) : (c && o.push(c), c = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    c && o.push(c);
  }
  return o;
}
function qa(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function Og(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const Or = ".textLayer, .reader-layout-page, .reader-html-page", $n = ".reader-layout-page", Va = "svg.reader-layout-math";
function Fr(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Fg(e) {
  var t, n;
  return ((t = Fr(e.startContainer)) == null ? void 0 : t.closest(Or)) ?? ((n = Fr(e.endContainer)) == null ? void 0 : n.closest(Or)) ?? null;
}
const zg = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, Bg = /^[\p{Script=Latin}\p{N}(\[$]/u;
function Hg(e, t) {
  var s, i, l;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const c of t.querySelectorAll(`text, ${Va}`)) {
    if (!e.intersectsNode(c)) continue;
    let u, d = Number(c.getAttribute("x")), f, y;
    if (c.matches(Va))
      u = `$${c.getAttribute("data-tex") || ""}$`, y = c.getAttribute("data-baseline"), f = d + Number(c.getAttribute("width") || 0);
    else {
      const p = c.textContent || "", h = c.firstChild;
      let g = 0, w = p.length;
      h && h === e.startContainer && (g = e.startOffset), h && h === e.endContainer && (w = e.endOffset), u = p.slice(g, w), y = c.getAttribute("y");
      let v = 0;
      try {
        v = ((s = c.getComputedTextLength) == null ? void 0 : s.call(c)) || 0;
      } catch {
        v = 0;
      }
      f = d + v, g > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const b = ((i = c.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && b !== o) n += `

`;
    else if (r !== null && y !== r) n += `
`;
    else if (n && Number.isFinite(a) && Number.isFinite(d)) {
      const p = Number((l = c.closest("[font-size]")) == null ? void 0 : l.getAttribute("font-size")) || 10;
      d - a > p * 0.2 && zg.test(n) && Bg.test(u) && (n += " ");
    }
    n += u, r = y, o = b, a = f;
  }
  return n;
}
function Ug(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = Fr(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest($n)) ?? (n != null && n.querySelector($n) ? n : null);
  if (r) {
    const o = r.matches($n) ? [r] : [...r.querySelectorAll($n)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => Hg(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function pl(e) {
  return Ng(Ug(e));
}
const jg = 4e3;
function Wg(e, t, n) {
  if (e.length) {
    const o = ch(e, n), a = o ? ji(e).find((s) => s.id === o) : null;
    if (a) return a.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function Xa(e) {
  var a, s;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${xe}]`)) ?? null;
  return r ? { text: pl(e).slice(0, jg), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function gl(e, t, n, r, o) {
  let a = null, s = 0.15;
  for (const i of e) {
    const l = it(i, t, n);
    if (!l || l.box.page !== r) continue;
    const c = lt(l, 1, 1);
    if (!c) continue;
    const u = o.y < c.top ? c.top - o.y : o.y > c.top + c.height ? o.y - c.top - c.height : 0, d = o.x < c.left ? c.left - o.x : o.x > c.left + c.width ? o.x - c.left - c.width : 0, f = u + d * 0.25;
    (f < s || f === 0 && a === null) && (a = i, s = f);
  }
  return a;
}
function Kg({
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
  const l = Number(e.getAttribute(xe)) || 0;
  if (l < 1) return null;
  const c = e.getAttribute(Pe) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, y = (r ? a.find((b) => b.itemId === r) ?? null : null) ?? (d ? gl(a, i, c, l, d) : null);
  return {
    pane: c,
    page: l,
    itemId: (y == null ? void 0 : y.itemId) ?? null,
    selection: o,
    sourceText: `${(y == null ? void 0 : y.source.text) || (y == null ? void 0 : y.markdown) || ""}`.trim(),
    translatedText: `${(y == null ? void 0 : y.translatedBlockText) || (y == null ? void 0 : y.translated.text) || ""}`.trim(),
    section: Wg(s, a, (y == null ? void 0 : y.source.page) ?? l),
    point: d
  };
}
const qg = 50, zr = 1, Vg = 200;
function Xg(e, t) {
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
function Ja(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function Ya(e, t, n) {
  const r = (i) => {
    const l = n ? t.slice(t.length - i) : t.slice(0, i);
    return n ? e.lastIndexOf(l) : e.indexOf(l);
  };
  let o = 0, a = t.length;
  for (; o < a; ) {
    const i = Math.floor((o + a + 1) / 2);
    r(i) >= 0 ? o = i : a = i - 1;
  }
  const s = o ? r(o) : -1;
  return { start: s, end: s + o, length: o };
}
const Jg = 8;
function Ga(e, t) {
  const n = Ja(e), r = Ja(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const a = Ya(n.chars, r, !1), s = Ya(n.chars, r, !0), i = Math.min(Jg, r.length), l = a.length >= i, c = s.length >= i;
  return l && c && s.start >= a.start ? [n.at[a.start], n.at[s.end - 1] + 1] : l ? [n.at[a.start], e.length] : c ? [0, n.at[s.end - 1] + 1] : null;
}
function Za(e, t, n) {
  const r = e.filter((o) => {
    const a = o[n];
    return a && a[1] > t[0] && a[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function Yg(e, t, n, r, o, a = 0) {
  var c;
  if (!e.length) return null;
  if (n === "translated" && a > 0 && e.every((u) => u.translated)) {
    const u = Math.min(a - 1, Math.max(0, Math.floor(o * a)));
    return ((c = e.find((d) => d.translated[1] > u)) == null ? void 0 : c.index) ?? e[e.length - 1].index;
  }
  if (!t || !e.some((u) => u.boxes.length)) return null;
  const s = t[0] + r * (t[2] - t[0]), i = t[1] + o * (t[3] - t[1]);
  let l = null;
  for (const u of e)
    for (const [d, f, y, b] of u.boxes) {
      const p = i < f ? f - i : i > b ? i - b : 0, h = s < d ? d - s : s > y ? s - y : 0, g = p * 4 + h;
      (!l || g < l.distance) && (l = { index: u.index, distance: g });
    }
  return (l == null ? void 0 : l.index) ?? null;
}
function Gg(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - zr), a = Math.min(r, n[1] + zr);
  if (o <= 1 && a >= r) return e;
  const s = t[o - 1], i = t[a - 1], l = e.sourceText.slice(s.source[0], i.source[1]).trim(), c = s.translated && i.translated && e.translatedText ? e.translatedText.slice(s.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: l, translatedText: c, sentences: { from: o, to: a, count: r } };
}
function Zg(e, t, n) {
  if (e.selection) {
    const s = Ga(e.sourceText, e.selection);
    if (s) return Za(t, s, "source");
    const i = t.every((l) => l.translated) ? Ga(e.translatedText, e.selection) : null;
    return i ? Za(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), a = Yg(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return a ? [a, a] : null;
}
const Qg = 1200;
function ey(e, t, n = Qg) {
  return Promise.race([ty(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function ty(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < Vg) return e;
  const a = r.find((s) => s.itemId === e.itemId);
  if (!a || Ys(a)) return e;
  try {
    const [s] = await t(n, [e.itemId]), i = s != null && s.found ? s.sentenceCount ?? 0 : 0;
    if (i < 2 + zr || i > qg || s.sourceText !== e.sourceText) return e;
    const l = Array.from({ length: i }, (b, p) => `${e.itemId}#${p + 1}`), c = Xg(await t(n, l), i);
    if (!c.length) return e;
    const u = s.translatedText === e.translatedText ? c : c.map((b) => ({ ...b, translated: null })), d = it(a, o, e.pane), f = d ? lt(d, 1, 1) : null, y = Zg(e, u, { blockBox: s.blockBox ?? null, rect: f });
    return y ? Gg(e, u, y) : e;
  } catch {
    return e;
  }
}
function ny(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${xe}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(xe)) || 0, i = (o.closest(`[${Pe}]`) ?? o).getAttribute(Pe) === "translated" ? "translated" : "source", l = o.querySelector("canvas");
    if (a && l) return { page: a, pane: i, canvas: l, slot: o };
  }
  return null;
}
function ry({ onDone: e, onCancel: t }) {
  const [n, r] = A(null), o = N(null), a = N(null);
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
      return ny(l, c);
    } finally {
      u && (u.style.pointerEvents = "");
    }
  }, i = n ? { left: Math.min(n.from.x, n.to.x), top: Math.min(n.from.y, n.to.y), width: Math.abs(n.to.x - n.from.x), height: Math.abs(n.to.y - n.from.y) } : null;
  return /* @__PURE__ */ C(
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
        const d = Em(c.canvas.getBoundingClientRect(), u, { x: l.clientX, y: l.clientY });
        d && e({ page: c.page, pane: c.pane, region: d, canvas: c.canvas, point: { x: u.x, y: u.y, target: c.slot } });
      },
      children: [
        /* @__PURE__ */ m("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ m("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const Qa = 5e4, oy = 2e4;
function hr(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function iS(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function ay(e, t = null) {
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
function sy(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function yl(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function lS(e, t) {
  var r;
  const n = yl(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function cS(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function iy(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? ly(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function ly(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function cy(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = iy(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: sy(o.selection, n),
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
function uy(e, t, n, r) {
  var c, u, d;
  const o = ((d = (u = (c = e.context) == null ? void 0 : c.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, l = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: hr(e.question.text, Qa), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: hr(e.answer.text, Qa),
      thought: e.answer.thought ? hr(e.answer.thought, oy) : null,
      usage: l,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function dy(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function fy(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function hy(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function my(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const py = 50, bl = 2, mr = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function gy() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function es(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function yy({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = A(!1), [i, l] = A(mr), [c, u] = A(!1), [d, f] = A(""), [y, b] = A("idle"), [p, h] = A(null), [g, w] = A(0), [v, k] = A([]), S = L((B) => {
    h(B), k([]);
  }, []), x = L((B) => k((ee) => [...ee, B].slice(-bl)), []), [T, R] = A(() => /* @__PURE__ */ new Map()), M = N(/* @__PURE__ */ new Set()), F = N(/* @__PURE__ */ new Map()), P = (B) => {
    if (!B) return null;
    const ee = F.current.get(B);
    return ee || (E.current.records.some((te) => te.message_id === B) ? B : null);
  }, E = N(i);
  E.current = i;
  const I = N(t);
  I.current = t;
  const O = N(0), _ = L(async (B, ee, te, he = []) => {
    if (!r) return;
    const Se = await r.messages(B.conversation_id, { limit: py, ...te ? { beforeSeq: te } : {} }), be = [...Se.messages, ...he];
    O.current += 1;
    const fe = {
      conversation: B,
      main: ee ?? B,
      records: be,
      compactions: Se.compactions || [],
      hasMore: Se.has_more,
      key: `${B.conversation_id}:${O.current}`,
      initial: cy(be, Se.compactions || [], I.current.documentId)
    };
    E.current = fe, l(fe);
  }, [r]), $ = L(async () => {
    s(!0);
    const B = E.current.conversation;
    if (!(!r || (B == null ? void 0 : B.kind) === "main" && B.status !== "archived")) {
      u(!0), f("");
      try {
        const ee = await r.main(I.current.documentId || void 0);
        await _(ee, ee);
      } catch (ee) {
        f(ee instanceof Error ? ee.message : String(ee));
      } finally {
        u(!1);
      }
    }
  }, [r, _]), q = L((B) => {
    S(B), $();
  }, [$]), K = N(t.documentId);
  D(() => {
    K.current !== t.documentId && (K.current = t.documentId, E.current = mr, l(mr), S(null), R(/* @__PURE__ */ new Map()), F.current.clear(), a && $());
  }, [t.documentId, a, $]);
  const X = L(async () => {
    const B = E.current, ee = B.records[0];
    if (!(!B.conversation || !ee || !B.hasMore)) {
      u(!0);
      try {
        await _(B.conversation, B.main, ee.seq, B.records);
      } finally {
        u(!1);
      }
    }
  }, [_]), ae = L(async (B) => {
    const ee = () => E.current.records.some((te) => te.message_id === B);
    for (let te = 0; te < 20 && !ee() && E.current.hasMore; te += 1) await X();
    for (const [te, he] of F.current) if (he === B) return te;
    return ee() ? B : null;
  }, [X]), ne = L(async (B) => {
    const te = E.current.conversation;
    if (!r || !te) return;
    for (const me of B.memoryIds) M.current.add(me);
    let he = B.memoryIds;
    if (!he.length && o && B.startedAt) {
      const me = fy(
        await o.list({ source_conversation_id: te.conversation_id, created_after: dy(B.startedAt) }).catch(() => []),
        M.current
      );
      for (const ue of me) M.current.add(ue.id);
      he = me.map((ue) => ue.id);
      const U = B.answerId;
      me.length && U && R((ue) => new Map(ue).set(U, me));
    }
    const Se = uy({ ...B, memoryIds: he }, I.current.documentId, gy(), P(B.editedFrom));
    let be;
    try {
      be = await r.append(te.conversation_id, Se);
    } catch (me) {
      if (te.kind !== "side" || !/ask_conversation_not_open/.test(es(me))) throw me;
      await r.reopen(te.conversation_id), be = await r.append(te.conversation_id, Se);
    }
    const [fe, ke] = be.messages;
    B.questionId && fe && F.current.set(B.questionId, fe.message_id), B.answerId && ke && F.current.set(B.answerId, ke.message_id), l((me) => {
      var U;
      return ((U = me.conversation) == null ? void 0 : U.conversation_id) === te.conversation_id ? { ...me, conversation: be.conversation, records: [...me.records, ...be.messages] } : me;
    }), n == null || n(be.messages), be.compaction_due && te.kind === "main" && r.compact(te.conversation_id).then(() => w((me) => me + 1), () => {
    });
  }, [r, o, n]), J = L(async (B) => {
    const ee = E.current.conversation, te = P(B);
    if (!r || !ee || !te) return null;
    try {
      await r.supersede(ee.conversation_id, te);
    } catch (be) {
      if (!/ask_message_superseded/.test(es(be))) throw be;
    }
    const he = E.current.records.find((be) => be.message_id === te), Se = E.current.records.findIndex((be) => be.message_id === te);
    return l((be) => ({ ...be, records: be.records.map((fe, ke) => ke >= Se && Se >= 0 && !fe.superseded_at ? { ...fe, superseded_at: "now" } : fe) })), (he == null ? void 0 : he.selection) ?? null;
  }, [r]), de = L((B) => {
    ne(B).catch((ee) => f(`这一轮没存上：${ee instanceof Error ? ee.message : String(ee)}`));
  }, [ne]), W = L(async (B) => {
    var he;
    const ee = E.current, te = ee.main;
    if (!(!r || !te || ((he = ee.conversation) == null ? void 0 : he.kind) !== "main")) {
      f("");
      try {
        const Se = hy(ee.records, B), be = await r.fork({
          parent_id: te.conversation_id,
          ...Se ? { forked_from_message_id: Se } : {},
          title: my(B.text),
          ...I.current.documentId ? { document_id: I.current.documentId } : {}
        });
        await _(be, te);
      } catch (Se) {
        f(`开不了副对话：${Se instanceof Error ? Se.message : String(Se)}`);
      }
    }
  }, [r, _]), Y = L(async (B) => {
    const ee = E.current.main;
    if (r)
      try {
        await _(await r.get(B), ee);
      } catch (te) {
        f(`打不开副对话：${te instanceof Error ? te.message : String(te)}`);
      }
  }, [r, _]), G = L(async () => {
    const B = E.current.main;
    B && await _(B, B).catch(() => {
    });
  }, [_]), ce = L(async () => {
    const B = E.current.conversation;
    if (!(!r || (B == null ? void 0 : B.kind) !== "side")) {
      b("busy");
      try {
        await r.close(B.conversation_id), b("idle"), await G();
      } catch {
        b("failed");
      }
    }
  }, [r, G]), se = L(async () => r != null && r.archived ? r.archived(I.current.documentId) : [], [r]), le = L(async (B) => {
    f(""), S(null);
    try {
      await _(B, E.current.main);
    } catch (ee) {
      f(`打不开这个对话：${ee instanceof Error ? ee.message : String(ee)}`);
    }
  }, [_, S]), ie = L(async () => {
    const B = E.current.main;
    if (!r || !B) return;
    await r.archive(B.conversation_id);
    const ee = await r.main(I.current.documentId || void 0);
    await _(ee, ee);
  }, [r, _]);
  return {
    visible: a,
    view: i,
    loading: c,
    error: d,
    pending: p,
    compacted: g,
    setPending: S,
    extras: v,
    addExtra: x,
    closingSide: y,
    notices: T,
    persistent: !!r,
    openMain: $,
    ask: q,
    close: L(() => s(!1), []),
    loadEarlier: X,
    locate: ae,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: P,
    onTurn: de,
    rewrite: J,
    fork: W,
    openSide: Y,
    backToMain: G,
    closeSide: ce,
    archiveMain: ie,
    listArchived: se,
    viewArchived: le,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function ts(e, t, n) {
  var l;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((l = r == null ? void 0 : r.item_ids) == null ? void 0 : l[0]) ?? null, i = ay({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function by({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = A([]), s = N(0), i = N(r);
  i.current = r;
  const l = () => (s.current += 1, s.current);
  D(() => {
    var y, b;
    if (a([]), !e || !t) return;
    let d = !1;
    const f = (p) => {
      !d && p.length && a((h) => [...h, ...p]);
    };
    return (y = e.threads) == null || y.list(t).then(
      (p) => f(p.map((h) => ({ key: l(), anchor: h.anchor, threadId: h.threadId, title: h.title }))),
      () => {
      }
    ), (b = e.conversations) == null || b.bookMessages(t).then(
      (p) => f(p.map((h) => ts(h, l(), i.current)).filter((h) => !!h)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const c = L((d) => {
    const f = d.filter((y) => !y.document_id || y.document_id === t).map((y) => ts(y, l(), i.current)).filter((y) => !!y);
    f.length && a((y) => [...y.filter((b) => !f.some((p) => p.messageId === b.messageId)), ...f]);
  }, [t]), u = L((d) => a((f) => f.filter((y) => y.key !== d)), []);
  return { marks: o, addRecords: c, removeMark: u };
}
function wy(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function vy(e, t, n) {
  var o;
  const r = yl(e);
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
function ky({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ m(uo, { size: 13, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function Sy({ saved: e, onShow: t, onDone: n }) {
  return D(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ m("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ m(uo, { size: 13, "aria-hidden": !0 }),
    /* @__PURE__ */ C("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ m(Z, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ C("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const Ty = oo(() => import("./ReaderAskPanel-DoRv10-z.js"));
function Ey({
  port: e,
  notes: t,
  documentId: n,
  jobId: r,
  versionId: o,
  regions: a,
  metadata: s,
  bookmarks: i,
  hoveredItemId: l,
  resetKey: c,
  goToPage: u,
  pageCount: d,
  editBlock: f,
  jumpToBlock: y,
  pdfDocuments: b,
  loadTranslatedPdf: p,
  currentPage: h,
  visibleMode: g,
  activePanel: w = null,
  panelHost: v = null
}) {
  const k = j(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), S = L((H, z, V) => {
    const Q = H ? a.find((re) => re.itemId === H) : null, oe = Q ? it(Q, s, z) : null, ye = oe && oe.box.page === V ? lt(oe, 1, 1) : null;
    return ye ? { x: ye.left, y: ye.top } : null;
  }, [a, s]), x = by({ port: e, documentId: n, resetKey: c, pointOf: S }), T = yy({ port: e, book: k, onAppended: x.addRecords }), R = Ig({ port: e, jobId: r, regions: a, metadata: s, goToPage: u, pdf: b.source, visibleMode: g }), [M, F] = A(null), [P, E] = A(null), I = L(
    (H, z, V, Q) => Kg({
      pageElement: (H == null ? void 0 : H.closest(`[${xe}]`)) ?? null,
      clientX: z,
      clientY: V,
      itemId: l(),
      selection: Q,
      regions: a,
      bookmarks: i,
      metadata: s
    }),
    [l, a, i, s]
  ), O = L(() => {
    var z;
    const H = Xa(((z = globalThis.getSelection) == null ? void 0 : z.call(globalThis)) ?? null);
    return !H.text || !H.element || !H.rect ? null : I(H.element, H.rect.left + H.rect.width / 2, H.rect.top + H.rect.height / 2, H.text);
  }, [I]), [_, $] = A(null), [q, K] = A(null), X = N({ visible: T.visible, pending: T.pending, legacy: P });
  X.current = { visible: T.visible, pending: T.pending, legacy: P };
  const ae = N(0), ne = L((H) => {
    const z = ++ae.current;
    ey(H, { citations: e == null ? void 0 : e.citations, jobId: r, regions: a, metadata: s }).then((V) => {
      z === ae.current && J(V);
    });
  }, [e, r, a, s, T.ask]), J = (H) => {
    const { visible: z, pending: V, legacy: Q } = X.current;
    if (z && !Q && V && !Py(V, H)) {
      $(H);
      return;
    }
    $(null), E(null), T.ask(H);
  };
  D(() => {
    (!T.pending || !T.visible) && $(null);
  }, [T.pending, T.visible]);
  const de = j(() => _ ? {
    label: xy(_),
    replace: () => {
      $(null), T.setPending(_);
    },
    ...T.extras.length < bl ? {
      add: () => {
        $(null), T.addExtra(_);
      }
    } : {},
    dismiss: () => $(null)
  } : null, [_, T.extras.length, T.setPending, T.addExtra]);
  D(() => {
    if (!e) return;
    const H = (z) => {
      var oe;
      if (z.key !== "?" || z.metaKey || z.ctrlKey || z.altKey || z.defaultPrevented) return;
      const V = z.target;
      if ((oe = V == null ? void 0 : V.closest) != null && oe.call(V, "input, textarea, select, [contenteditable='true']")) return;
      const Q = O();
      Q && (z.preventDefault(), z.stopImmediatePropagation(), ne(Q));
    };
    return window.addEventListener("keydown", H, !0), () => window.removeEventListener("keydown", H, !0);
  }, [e, O, ne]);
  const W = N(b);
  W.current = b;
  const Y = N(p);
  Y.current = p;
  const G = L(async ({ page: H, pane: z, region: V, canvas: Q }) => {
    var re;
    const oe = W.current[z] ?? (z === "translated" ? await ((re = Y.current) == null ? void 0 : re.call(Y)) ?? null : null);
    let ye;
    if (oe)
      ye = await Pm(oe, H, V);
    else {
      const ve = Q ?? document.querySelector(`[${Pe}="${z}"] [${xe}="${H}"] canvas`);
      if (!ve) throw new Error(`第 ${H} 页还没画出来，翻到那一页再试`);
      ye = await xm(ve, V);
    }
    return new File([ye], Mm(H, V), { type: "image/png" });
  }, []), [ce, se] = A(null), le = N(T.pending);
  le.current = T.pending;
  const ie = j(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ m(Hc, { size: 15, "aria-hidden": !0 }),
    run: () => {
      const H = le.current, z = (H == null ? void 0 : H.pane) || (g === "translated" ? "translated" : "source");
      return G({ page: (H == null ? void 0 : H.page) || h() || 1, pane: z, region: Zn });
    }
  }], [G, h, g]), [B, ee] = A(!1), [te, he] = A(""), Se = L(async (H) => {
    ee(!1), he("");
    try {
      const z = await G(H), V = I(H.point.target, H.point.x, H.point.y, "");
      se((Q) => ({ id: ((Q == null ? void 0 : Q.id) || 0) + 1, files: [z] })), V ? ne({ ...V, itemId: null, sourceText: "", translatedText: "" }) : T.openMain();
    } catch (z) {
      he(z instanceof Error ? z.message : String(z));
    }
  }, [G, I, ne]), be = L(() => ee(!1), []), fe = L(() => {
    he(""), ee((H) => !H);
  }, []), ke = L(async (H) => {
    if (H.threadId && (e != null && e.threads) && n) {
      try {
        const z = await e.threads.get(n, H.threadId);
        E({ anchor: z.anchor || H.anchor, messages: z.messages || [], mark: H });
      } catch {
        E({ anchor: H.anchor, messages: [], mark: H });
      }
      return;
    }
    await me(H.messageId);
  }, [e, n]), me = async (H) => {
    E(null), await T.openMain();
    const z = H ? await T.locate(H) : null;
    z && K((V) => ({ id: z, serial: ((V == null ? void 0 : V.serial) || 0) + 1 }));
  }, U = N(me);
  U.current = me;
  const ue = L((H) => {
    var z;
    return void U.current((z = H.source) == null ? void 0 : z.messageId);
  }, []), we = j(() => t.enabled ? ky({
    anchorOf: (H) => vy(H, S, g === "translated" ? "translated" : "source"),
    sourceOf: (H) => {
      var Q;
      const z = (Q = T.view.conversation) == null ? void 0 : Q.conversation_id, V = H ? T.storedIdOf(H) : null;
      return z && V ? { conversationId: z, messageId: V } : null;
    },
    save: (H, z, V) => {
      t.create(H, z, V).then(
        (Q) => F((oe) => ({ note: Q, error: "", serial: ((oe == null ? void 0 : oe.serial) || 0) + 1 })),
        (Q) => F((oe) => ({ note: null, error: Q instanceof Error ? Q.message : String(Q), serial: ((oe == null ? void 0 : oe.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, S, g, T.view.conversation, T.storedIdOf]), Ce = L((H) => {
    u(H.anchor.page, H.anchor.pane, "笔记"), t.setOpen({ id: H.id, editing: !1 }), F(null);
  }, [u, t.setOpen]), Oe = L((H) => {
    var Q;
    if (!e) return [];
    const z = Xa(((Q = globalThis.getSelection) == null ? void 0 : Q.call(globalThis)) ?? null), V = I(H.target, H.clientX, H.clientY, z.element ? z.text : "");
    return V ? [{
      key: "ask",
      label: V.selection ? "问这段" : "在这里提问",
      hint: V.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: V.selection ? "提问" : void 0,
      onSelect: () => ne(V)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        he(""), ee(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !V.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(wy(V, o))
    }] : []] : [];
  }, [e, I, ne, t.enabled, t.startDraft, o]), Ne = P ? {
    anchor: P.anchor,
    messages: P.messages,
    onClose: () => E(null),
    onDelete: e != null && e.threads && P.mark.threadId ? () => {
      e.threads.remove(n, P.mark.threadId).catch(() => {
      }), x.removeMark(P.mark.key), E(null);
    } : void 0
  } : null, Ue = j(() => f ? (H, z) => {
    f(H, z ?? void 0), requestAnimationFrame(() => y(H, "translated"));
  } : null, [f, y]), je = L((H) => Ki(a, H), [a]), [qe, tt] = A(0), Je = L(({ mode: H, width: z }) => {
    tt(H === "dock" ? Math.round(z) : 0);
  }, []), nt = !T.persistent || !!T.view.conversation || !!T.error, [Ye, ut] = A(0);
  D(() => {
    if (!T.visible) return;
    ut(h());
    let H = 0;
    const z = () => {
      window.clearTimeout(H), H = window.setTimeout(() => ut(h()), 200);
    };
    return document.addEventListener("scroll", z, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", z, { capture: !0 }), window.clearTimeout(H);
    };
  }, [T.visible, h]);
  const _e = e && (T.visible && nt || P) ? /* @__PURE__ */ m(ro, { fallback: null, children: /* @__PURE__ */ m(
    Ty,
    {
      port: e,
      jobId: r,
      book: k,
      ask: T,
      legacy: Ne,
      onShowSelection: ({ page: H, pane: z }) => u(H, z, "提问"),
      onJumpToPage: (H) => u(H, void 0, "提问"),
      pageCount: d,
      onLayout: Je,
      dockTaken: w !== null,
      dockHost: v,
      onEditBlock: Ue,
      canEditBlock: je,
      attachTools: ie,
      attachRequest: ce,
      reading: Ye > 0 ? { page: Ye, pane: g === "translated" ? "translated" : "source" } : null,
      contextOffer: de,
      focusMessage: q,
      extraAnswerActions: we ? [we] : void 0,
      citations: R.citations
    }
  ) }) : null, Fe = L(() => F(null), []), ze = B || te || M ? /* @__PURE__ */ C(Ee, { children: [
    B ? /* @__PURE__ */ m(ry, { onDone: (H) => void Se(H), onCancel: be }) : null,
    te ? /* @__PURE__ */ C("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => he(""), children: [
      "截图没成：",
      te
    ] }) : null,
    /* @__PURE__ */ m(Sy, { saved: M, onShow: Ce, onDone: Fe })
  ] }) : null, We = T.visible && nt || !!P, ge = T.close, Ot = L(() => {
    if (We) {
      E(null), ge();
      return;
    }
    T.openMain();
  }, [We, ge, T.openMain]);
  return { marks: x.marks, onMark: ke, menuItems: Oe, panel: _e, overlay: ze, cropping: B, toggleCrop: fe, open: T.openMain, toggle: Ot, showing: We, reserveRight: We ? qe : 0, enabled: !!e, backToConversation: ue, citationFlash: R.flash, openCitation: R.openRef };
}
function Py(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function xy(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const My = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function Ry() {
  const e = et(), t = j(() => {
    try {
      return Qe().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r } = No(), o = Ey({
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
  }), { marks: a, onMark: s, menuItems: i, panel: l, overlay: c, cropping: u, toggleCrop: d, enabled: f, toggle: y, showing: b, reserveRight: p, backToConversation: h, citationFlash: g, openCitation: w } = o, v = n.enabled;
  D(() => (r.current = f ? { backToConversation: h, openCitation: w } : {}, () => {
    r.current = {};
  }), [r, f, h, w]);
  const k = j(() => f ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: ni,
      pressed: b,
      onClick: y
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Uc,
      place: "bottom",
      pressed: u,
      onClick: d
    }],
    menuItems: i,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: a.length || n.notes.length || n.draft || g ? ({ page: S, width: x, height: T, pane: R }) => /* @__PURE__ */ C(Ee, { children: [
      /* @__PURE__ */ m(Rg, { flash: g, page: S, pane: R, width: x, height: T }),
      a.length ? /* @__PURE__ */ m(Up, { marks: a, page: S, height: T, onOpen: s }) : null,
      v ? /* @__PURE__ */ m(wg, { notes: n, page: S, height: T, onBack: h, onCite: w, pane: R, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: My,
    reserveRight: p,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: u
  } : {}, [f, i, a, s, y, b, p, u, d, v, n, h, e.visibleMode, g, w]);
  return Ct(k), /* @__PURE__ */ C(Ee, { children: [
    l,
    c
  ] });
}
const Iy = { id: "ask", title: "提问", Component: Ry };
function Ay({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ C("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ m("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ m(Z, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function wl(e) {
  const t = N(!1);
  return e && (t.current = !0), t.current;
}
const Ny = oo(() => import("./AnnotationsPanel-DWm9l2sG.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), vl = { id: Ao, label: "批注", short: "批注", Icon: uo, needsJob: !1, width: 340 };
function _y() {
  const e = et(), t = e.activePanel === vl.id;
  if (!wl(t)) return null;
  const r = /* @__PURE__ */ m(ro, { fallback: null, children: /* @__PURE__ */ m(Ny, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? mo(r, e.panelHost) : r;
}
function Ly() {
  const { activePanel: e } = et(), { removed: t, undo: n, problem: r } = No();
  return /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ m(_y, {}),
    /* @__PURE__ */ m(Ay, { removed: t, onUndo: n }),
    r && e !== Ao ? /* @__PURE__ */ m("div", { className: "reader-highlight-error", role: "status", children: r }) : null
  ] });
}
const Cy = {
  id: "annotations",
  title: "批注",
  Component: Ly,
  panels: [vl]
};
function Br() {
  try {
    return Qe().translationVersions ?? null;
  } catch {
    return null;
  }
}
function $y(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function Dy(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function Oy(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function Fy({ documentId: e, jobId: t }) {
  const [n, r] = A([]), [o, a] = A(null);
  D(() => {
    r([]);
    const i = Br();
    if (!i || !e) return;
    let l = !1;
    return i.list(e).then((c) => {
      l || (r(c.versions), a(c.currentVersionId));
    }).catch(() => {
    }), () => {
      l = !0;
    };
  }, [e, t]);
  const s = Dy(n, t, o);
  return j(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function zy({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = A(null), [s, i] = A(""), [l, c] = A(""), u = N(0);
  D(() => {
    u.current += 1, a(null), i(""), c("");
  }, [e, t]);
  const d = L((b) => {
    const p = Br(), h = n.find((w) => w.versionId === b);
    if (!p || !h || !e) return;
    const g = ++u.current;
    i(b), c(""), (async () => {
      const w = Qe(), v = await p.resolveJob(e, b);
      if (!v) throw new Error("这一份还没有能读的译文。");
      const k = await w.loadReaderPayload(v, { includeOptionalArtifacts: !0 }), S = w.resolveReaderTranslatedPdfUrl(k.jobPayload, k.manifestPayload);
      if (!S) throw new Error("这一份没有译文 PDF。");
      return { versionId: b, name: h.name, jobId: v, url: S, regions: $y(Js(k.regionsPayload)) };
    })().then((w) => {
      g === u.current && a(w);
    }).catch((w) => {
      g === u.current && c((w == null ? void 0 : w.message) || "这一份打不开。");
    }).finally(() => {
      g === u.current && i("");
    });
  }, [e, n]), f = L(() => {
    u.current += 1, a(null), i(""), c("");
  }, []), y = L(async () => {
    var h, g;
    const b = Br();
    if (!b || !o || !e) return;
    try {
      await b.select(e, o.versionId);
    } catch (w) {
      c((w == null ? void 0 : w.message) || "换不过去，请稍后再试。");
      return;
    }
    const p = (h = globalThis.location) == null ? void 0 : h.href;
    p && ((g = globalThis.history) == null || g.replaceState(globalThis.history.state, "", Oy(p, o.jobId))), a(null);
  }, [o, e]);
  return j(() => ({
    available: n.length >= 2,
    versions: n,
    readingVersionId: r,
    compared: o,
    loading: s,
    error: l,
    choose: d,
    clear: f,
    adopt: y
  }), [n, r, o, s, l, d, f, y]);
}
function By(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: jc,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ m(dp, { compare: e, onDone: t })
  } : null;
}
function Hy(e) {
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
function Uy() {
  var i;
  const e = et(), t = zy({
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
  const s = j(() => {
    const l = By(t);
    return { toolbarItems: l ? [l] : [], comparedDocument: Hy(t) };
  }, [t]);
  return Ct(s), null;
}
const jy = { id: "compare", title: "对比版本", Component: Uy }, Hr = "data-page-surface", Ur = /* @__PURE__ */ new WeakMap();
function Wy(e, t) {
  return Ur.set(e, t), e.setAttribute(Hr, ""), () => {
    Ur.delete(e), e.removeAttribute(Hr);
  };
}
function kn(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${Hr}]`);
  return t ? Ur.get(t) ?? null : null;
}
function _o(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = kn(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function kl(e) {
  var i;
  if (!e || e.isCollapsed || !e.rangeCount) return [];
  const t = e.getRangeAt(0), n = t.commonAncestorContainer, r = n.nodeType === 3 ? [n] : (() => {
    const l = [], c = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let u = c.nextNode(); u; u = c.nextNode()) t.intersectsNode(u) && l.push(u);
    return l;
  })(), o = [], a = /* @__PURE__ */ new Map();
  for (const l of r) {
    const c = (i = l.parentElement) == null ? void 0 : i.closest(Or);
    if (!c) continue;
    const u = c.closest(`.${Pn}`) ?? c;
    let d = a.get(u);
    d || (d = u.getBoundingClientRect(), a.set(u, d));
    const f = document.createRange();
    if (f.selectNodeContents(l), l === t.startContainer && f.setStart(l, t.startOffset), l === t.endContainer && f.setEnd(l, t.endOffset), !!f.toString().trim())
      for (const y of f.getClientRects()) {
        const b = Math.max(y.left, d.left), p = Math.min(y.right, d.right);
        p - b > 0.5 && o.push({ left: b, top: y.top, right: p, bottom: y.bottom });
      }
  }
  const s = n.nodeType === 1 ? n : n.parentElement;
  for (const l of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!t.intersectsNode(l)) continue;
    const c = l.getBoundingClientRect();
    c.width > 0.5 && o.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return Dg(o);
}
const Dn = (e) => Math.min(1, Math.max(0, e));
function Ky(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, a = (r.top + r.bottom) / 2, s = t.find((f) => o >= f.left && o <= f.left + f.width && a >= f.top && a <= f.top + f.height);
    if (!s || s.width <= 0 || s.height <= 0) continue;
    const i = Dn((r.left - s.left) / s.width), l = Dn((r.top - s.top) / s.height), c = { x: i, y: l, w: Dn((r.right - s.left) / s.width) - i, h: Dn((r.bottom - s.top) / s.height) - l };
    if (c.w <= 0 || c.h <= 0) continue;
    const u = `${s.pane}:${s.page}`, d = n.get(u) ?? { page: s.page, pane: s.pane, rects: [] };
    d.rects.push(c), n.set(u, d);
  }
  return [...n.values()];
}
function Lo(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(Gn)) || 0;
  return {
    page: Number(e.getAttribute(xe)) || 0,
    pane: e.getAttribute(Pe) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function Sl(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = kl(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${xe}][${Pe}]`)) {
    const a = Lo(o);
    a && r.push(a);
  }
  return Ky(n, r);
}
const qy = ".textLayer", ns = 8, Vy = 34, Xy = 56;
function Tl(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function pn(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Fg(n);
  if (!r) return null;
  const o = pl(e);
  if (!o) return null;
  const a = r.closest(`[${xe}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(xe)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(Pe)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function Co(e) {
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
const El = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function Jy() {
  const e = pn();
  return e ? [{ key: "copy", label: "复制", hint: El ? "⌘C" : "Ctrl+C", onSelect: () => {
    Co(e.text);
  } }] : [];
}
function Yy(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Gy(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function Zy(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function rs(e, t) {
  const n = Tl(e), r = n == null ? void 0 : n.closest(qy), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = Yy(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), l = a.slice(i, Math.min(a.length, s + 61)), c = $g(Gy(l), s - i);
  if (!c) return null;
  const u = Zy(l[t === "start" ? c[0] : c[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Qy(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = rs(t.startContainer, "start"), r = rs(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function eb({ menuItemsAt: e }) {
  const t = N(null), n = N(!1), r = N(!1), o = N(0), a = N(e);
  a.current = e;
  const [s, i] = A(null), l = N(null), c = L(() => {
    var R;
    o.current = 0;
    const d = t.current;
    if (!d) return;
    const f = ((R = globalThis.getSelection) == null ? void 0 : R.call(globalThis)) ?? null, y = kl(f), b = y.length && f ? kn(Tl(f.getRangeAt(0).startContainer)) : null, p = b ? y.flatMap((M) => b.project(M) ?? []) : y, h = b ? [] : p, g = d.getBoundingClientRect();
    for (; d.children.length > h.length; ) d.lastElementChild.remove();
    if (h.forEach((M, F) => {
      const P = d.children[F] ?? d.appendChild(document.createElement("div"));
      P.className = "reader-selection-band", P.style.left = `${M.left - g.left}px`, P.style.top = `${M.top - g.top}px`, P.style.width = `${M.right - M.left}px`, P.style.height = `${M.bottom - M.top}px`;
    }), !n.current) return;
    const w = pn(f);
    if (!w || !p.length) {
      n.current = !1, i(null);
      return;
    }
    const v = p[0], k = p[p.length - 1], S = (Math.min(...p.map((M) => M.left)) + Math.max(...p.map((M) => M.right))) / 2 - g.left, x = v.top - g.top - ns - Vy, T = x >= Xy ? x : k.bottom - g.top + ns;
    i((M) => {
      var I;
      const F = M && M.text === w.text ? M.actions : a.current({
        target: w.layer,
        clientX: (y[0].left + y[0].right) / 2,
        clientY: (y[0].top + y[0].bottom) / 2,
        page: w.page
      }).filter((O) => O.inSelectionBar), P = ((I = l.current) == null ? void 0 : I.offsetWidth) || 220, E = Math.min(Math.max(S, P / 2 + 8), g.width - P / 2 - 8);
      return M && M.text === w.text && Math.abs(M.left - E) < 0.5 && Math.abs(M.top - T) < 0.5 ? M : { left: E, top: T, text: w.text, page: w.page, pane: w.pane, actions: F };
    });
  }, []), u = L(() => {
    o.current || (o.current = requestAnimationFrame(c));
  }, [c]);
  return D(() => {
    const d = t.current, f = d == null ? void 0 : d.parentElement, y = d == null ? void 0 : d.closest(`.${Si}`);
    if (!d || !f) return;
    const b = () => {
      y && delete y.dataset.selectPane;
    }, p = (v) => {
      var x, T, R;
      const k = v.target;
      if (k && ((x = l.current) != null && x.contains(k))) return;
      n.current = !1, i(null);
      const S = (R = (T = k == null ? void 0 : k.closest) == null ? void 0 : T.call(k, `[${xe}][${Pe}]`)) == null ? void 0 : R.getAttribute(Pe);
      r.current = !!(S || kn(k)) && v.button === 0, y && S && v.button === 0 && (y.dataset.selectPane = S);
    }, h = (v) => {
      var x;
      b();
      const k = r.current;
      if (r.current = !1, v.button !== 0 || !k) return;
      const S = ((x = globalThis.getSelection) == null ? void 0 : x.call(globalThis)) ?? null;
      pn(S) && (Qy(S), n.current = !0, u());
    }, g = (v) => {
      const k = pn();
      !k || !v.clipboardData || (v.clipboardData.setData("text/plain", k.text), v.preventDefault());
    }, w = (v) => {
      v.key === "Escape" && n.current && (v.stopPropagation(), n.current = !1, i(null));
    };
    return f.addEventListener("pointerdown", p, !0), window.addEventListener("pointerup", h), window.addEventListener("pointercancel", b), document.addEventListener("selectionchange", u), document.addEventListener("copy", g), document.addEventListener("keydown", w), f.addEventListener("scroll", u, { capture: !0, passive: !0 }), window.addEventListener("resize", u), () => {
      b(), o.current && cancelAnimationFrame(o.current), f.removeEventListener("pointerdown", p, !0), window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", b), document.removeEventListener("selectionchange", u), document.removeEventListener("copy", g), document.removeEventListener("keydown", w), f.removeEventListener("scroll", u, { capture: !0 }), window.removeEventListener("resize", u);
    };
  }, [u]), /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ m("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    s ? /* @__PURE__ */ m(
      tb,
      {
        ref: l,
        bar: s,
        onDone: () => {
          n.current = !1, i(null);
        }
      }
    ) : null
  ] });
}
function tb({ bar: e, onDone: t, ref: n }) {
  const [r, o] = A(!1);
  return D(() => {
    if (!r) return;
    const a = setTimeout(() => o(!1), 1200);
    return () => clearTimeout(a);
  }, [r]), /* @__PURE__ */ C(
    "div",
    {
      ref: n,
      className: "reader-selection-bar",
      role: "toolbar",
      "aria-label": "选中的字",
      style: { left: e.left, top: e.top },
      onPointerDown: (a) => a.preventDefault(),
      children: [
        /* @__PURE__ */ C(
          Z,
          {
            className: "reader-selection-action",
            title: El ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              Co(e.text).then((a) => o(a));
            },
            children: [
              r ? /* @__PURE__ */ m(so, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ m(io, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ m("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((a) => {
          const s = a.icon ?? ni;
          return /* @__PURE__ */ C(
            Z,
            {
              className: "reader-selection-action",
              title: a.hint ? `${a.label}（${a.hint}）` : a.label,
              onClick: () => {
                t(), a.onSelect();
              },
              children: [
                /* @__PURE__ */ m(s, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
                /* @__PURE__ */ m("span", { children: a.inSelectionBar })
              ]
            },
            a.key
          );
        })
      ]
    }
  );
}
function On(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function os(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const a = e[o];
    if (a.rects.some((s) => t >= s.x - r && t <= s.x + s.w + r && n >= s.y - r && n <= s.y + s.h + r)) return a;
  }
  return null;
}
function nb(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((a) => a.page === t && a.pane === n && a.text.trim() === o) ?? null;
}
const rb = 4e3, ob = 104;
function Pl(e, t) {
  const n = pn();
  if (!n) return null;
  const r = Sl().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, rb), a = r.map((i) => nb(t.highlights, i.page, i.pane, o));
  return { mark: () => {
    var l, c;
    const i = r.map(async (u, d) => {
      const f = u.pane;
      if (a[d]) return a[d];
      const y = u.rects[0], b = gl(e.regions, e.metadata, f, u.page, { x: y.x + Math.min(y.w, 0.01), y: y.y + y.h / 2 });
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
    return (c = (l = globalThis.getSelection) == null ? void 0 : l.call(globalThis)) == null || c.removeAllRanges(), i;
  }, sames: a, done: a.every(Boolean) };
}
function ab(e, t, n = null) {
  const r = Pl(e, t);
  if (!r) return [];
  const { done: o, mark: a } = r;
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: ri,
    onSelect: () => {
      o || a();
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: oi,
    onSelect: () => void a()[0].then((s) => {
      s && n(s);
    })
  }] : []];
}
function sb({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var c;
  const a = N(null), s = N(0), l = r !== null && (o.current !== r.serial || s.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (c = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : c.id : void 0;
  return D(() => {
    if (!l) return;
    const u = r.serial;
    if (s.current === u) return;
    const d = setTimeout(() => {
      var f, y, b;
      o.current = u, s.current = u, (b = (y = (f = a.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : y.scrollIntoView) == null || b.call(y, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(d);
  }, [l, r == null ? void 0 : r.serial]), e.length ? /* @__PURE__ */ m("div", { ref: a, className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap((u) => u.rects.map((d, f) => /* @__PURE__ */ m(
    "div",
    {
      className: `reader-highlight is-${u.color}${u.id === l ? " is-pointed" : ""}`,
      style: { left: d.x * t, top: d.y * n, width: d.w * t, height: d.h * n }
    },
    `${u.id}-${f}${u.id === l ? `-${r == null ? void 0 : r.serial}` : ""}`
  ))) }) : null;
}
function ib({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
  const [o, a] = A(!1);
  return /* @__PURE__ */ C(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (s) => s.preventDefault(),
      children: [
        t ? /* @__PURE__ */ C(Z, { className: "reader-selection-action", title: "给这段写批注", onClick: t, children: [
          /* @__PURE__ */ m(oi, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ C(Z, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          Co(e.highlight.text).then((s) => {
            a(s), s && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ m(io, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ C(Z, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ m(co, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function lb() {
  const e = et(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: a, point: s, annotate: i, remove: l } = No(), [c, u] = A(null), d = N(0), f = N(!1);
  f.current = !!c;
  const { shellEl: y, versionId: b } = e;
  D(() => {
    if (!y || !r) return;
    const T = y.closest(".reader-stage") ?? y, R = (P) => {
      var q, K, X, ae;
      if (P.button !== 0 || ((K = (q = globalThis.getSelection) == null ? void 0 : q.call(globalThis)) == null ? void 0 : K.isCollapsed) === !1) return;
      const E = _o(P), I = (ae = (X = E.target) == null ? void 0 : X.closest) == null ? void 0 : ae.call(X, `[${xe}][${Pe}]`), O = I ? Lo(I) : null;
      if (!O) {
        kn(E.target) && u(null);
        return;
      }
      const _ = On(t.highlights, O.page, O.pane, b), $ = os(_, (E.clientX - O.left) / O.width, (E.clientY - O.top) / O.height);
      u($ ? { highlight: $, left: Math.max(ob, P.clientX), top: Math.max(8, P.clientY - 42) } : null), $ && s(`highlight:${$.id}`, "page");
    }, M = () => u(null), F = (P) => {
      P.key !== "Escape" || !f.current || (P.stopPropagation(), M());
    };
    return T.addEventListener("click", R), T.addEventListener("scroll", M, { capture: !0, passive: !0 }), document.addEventListener("keydown", F), () => {
      T.removeEventListener("click", R), T.removeEventListener("scroll", M, { capture: !0 }), document.removeEventListener("keydown", F);
    };
  }, [y, r, t.highlights, b, s]);
  const { highlights: p, add: h, remove: g } = t, { regions: w, metadata: v } = e, k = L(() => ab({ regions: w, metadata: v, versionId: b }, { highlights: p, add: h }, o ? i : null), [w, v, b, p, h, o, i]), S = j(() => ({
    mark: async () => {
      const T = Pl({ regions: w, metadata: v, versionId: b }, { highlights: p, add: h });
      return T ? (await Promise.all(T.mark())).filter((M, F) => !!M && !T.sames[F]) : [];
    },
    at: (T, R, M, F) => os(On(p, T, R, b), M, F),
    erasable: ({ id: T }) => !T.startsWith("pending-") && !n.some(({ highlight: R, note: M }) => (R == null ? void 0 : R.id) === T && M),
    remove: ({ id: T }) => g(T),
    restore: ({ id: T, createdAt: R, ...M }) => h(M)
  }), [w, v, b, p, h, g, n]), x = j(() => r ? {
    menuItems: k,
    pageLayer: ({ page: T, pane: R, width: M, height: F, active: P }) => P && R !== "compare" ? /* @__PURE__ */ m(sb, { highlights: On(p, T, R, b), width: M, height: F, focus: a, shown: d }) : null,
    book: {
      marker: S,
      paint: (T, R) => On(p, T, R, b).map(({ id: M, rects: F }) => ({
        kind: "highlight",
        id: M,
        rects: F,
        pointed: (a == null ? void 0 : a.from) === "list" && a.key === `highlight:${M}` ? a.serial : void 0
      }))
    }
  } : {}, [r, k, p, b, a, S]);
  return Ct(x), /* @__PURE__ */ C(Ee, { children: [
    c ? /* @__PURE__ */ m(
      ib,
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
    t.error ? /* @__PURE__ */ m("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const cb = { id: "highlights", title: "高亮", Component: lb }, ub = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', Fn = 1.5;
function db(e, t) {
  const n = Ke(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function fb(e) {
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
function hb({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: l } = j(() => {
    var f;
    const c = [];
    let u = 0;
    const d = [...r].sort((y, b) => (y.readingOrder ?? 0) - (b.readingOrder ?? 0));
    for (const y of d) {
      const b = db(y, a);
      if (!b) continue;
      const p = it(y, o, "source");
      if (!p || p.box.page !== e) continue;
      const h = lt(p, t, n);
      !h || h.width < 2 || h.height < 2 || (!u && ((f = p.pageSize) != null && f.width) && (u = t / p.pageSize.width), c.push({
        order: c.length,
        item: {
          itemId: y.itemId,
          translatedText: b.content,
          status: "html",
          kind: b.kind,
          sourceText: y.source.text || "",
          typography: a === "source" && b.kind !== "display_formula" ? { font_family: ub } : void 0,
          rect: {
            left: h.left - Fn,
            top: h.top - Fn,
            width: h.width + Fn * 2,
            height: h.height + Fn * 2
          },
          changedAtSeq: s,
          changedNow: Date.now() - s < 1500
        }
      }));
    }
    return { items: c, scale: u || 1 };
  }, [r, o, a, e, t, n, s]);
  return i.length ? /* @__PURE__ */ m("div", { className: "reader-html-page", "data-html-page": e, "data-html-text": a, children: i.map(({ item: c, order: u }) => /* @__PURE__ */ m(
    "div",
    {
      className: "reader-html-block",
      "data-html-block": c.itemId,
      "data-html-kind": c.kind,
      style: { "--reader-html-order": u },
      children: /* @__PURE__ */ m(To, { item: c, pageScale: l })
    },
    `${c.itemId}:${c.changedAtSeq}`
  )) }) : null;
}
const mb = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], as = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function pb() {
  var x;
  const e = et(), [t, n] = A(null), [r, o] = A(0), [a, s] = A(!1), i = j(() => fb(e.regions), [e.regions]), l = nd(e.jobId, t === "translated"), c = l.status === "ready" ? l : null, { generateNow: u } = l, d = l.status === "unavailable" ? l : null, f = l.status === "generating", y = ((x = c == null ? void 0 : c.source.background) == null ? void 0 : x.url) || "", [b, p] = A(null);
  D(() => {
    if (p(null), !y) return;
    const T = new AbortController();
    return yi(y, T.signal).then((R) => {
      !T.signal.aborted && R && p(R);
    }).catch((R) => {
      T.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", R);
    }), () => T.abort();
  }, [y]);
  const h = !e.sourceOnly, { metadata: g, visibleMode: w, setWorkspace: v, translatedPane: k } = e, S = j(() => {
    const T = (R) => {
      n(R), o(Date.now()), R && w === "translated" && v("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? c ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: Wc,
        pressed: !!t,
        popup: (R) => /* @__PURE__ */ C("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          mb.filter((M) => M.value !== "translated" || h).map((M) => /* @__PURE__ */ m(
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
          t === "translated" && d ? /* @__PURE__ */ C(Ee, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ C("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              as[d.reason] || as.not_kept,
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
          t === "translated" && f ? /* @__PURE__ */ C(Ee, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          k.canHtml ? /* @__PURE__ */ C(Ee, { children: [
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
          c ? /* @__PURE__ */ C(Ee, { children: [
            /* @__PURE__ */ m("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ m(
              Z,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": a,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  s((M) => !M), t || T("translated"), R();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ m("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: R, width: M, height: F, pane: P, active: E }) => !E || P !== "source" ? null : t === "translated" && c ? /* @__PURE__ */ m(
        Po,
        {
          source: c.source,
          page: R,
          width: M,
          height: F,
          fontFamily: c.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: b
        }
      ) : /* @__PURE__ */ m(
        hb,
        {
          page: R,
          width: M,
          height: F,
          regions: i.get(R) ?? [],
          metadata: g,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, g, h, w, v, c, a, d, f, u, b, k]);
  return Ct(S), null;
}
const gb = { id: "html-page", title: "HTML 页", Component: pb }, $o = [
  { key: "danger", label: "红" },
  { key: "accent", label: "墨" },
  { key: "ok", label: "绿" },
  { key: "gold", label: "黄" }
], jr = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function yb(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const ss = 0.015, Wr = "retainpdf.reader.ink.v1:";
function is(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(Wr + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function bb(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(Wr + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(Wr + e);
    } catch {
    }
}
function xl(e, t, n, r, o, a) {
  const s = ss * ss;
  return e.filter((i) => Do(i, t, n) && i.points.some(([l, c]) => (l - r) ** 2 + ((c - o) * a) ** 2 <= s)).map((i) => i.id);
}
function Do(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function Ml(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function wb(e) {
  const [t, n] = A(null), [r, o] = A($o[0].key), [a, s] = A(() => is(e)), i = N(a), l = N([]);
  D(() => {
    const h = is(e);
    i.current = h, s(h), l.current = [];
  }, [e]);
  const c = L((h) => {
    i.current = h, s(h), bb(e, h);
  }, [e]), u = L((h) => {
    const g = i.current, w = h(g);
    w !== g && (l.current = [...l.current.slice(-49), g], c(w));
  }, [c]), d = L((h) => {
    if (h.points.length < 1) return "";
    const g = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((w) => [...w, { ...h, id: g }]), g;
  }, [u]), f = L((h) => {
    u((g) => [...g, ...h.filter((w) => !g.some(({ id: v }) => v === w.id))]);
  }, [u]), y = L((h) => {
    h.length && u((g) => g.filter((w) => !h.includes(w.id)));
  }, [u]), b = L((h) => {
    u((g) => g.some((w) => w.page === h) ? g.filter((w) => w.page !== h) : g);
  }, [u]), p = L(() => {
    const h = l.current.pop();
    h && c(h);
  }, [c]);
  return j(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, restore: f, erase: y, undo: p, clearPage: b }),
    [t, r, a, d, f, y, p, b]
  );
}
const vb = [
  { tool: "pen", label: "画笔", Icon: jn },
  { tool: "pencil", label: "铅笔", Icon: ti },
  { tool: "highlighter", label: "荧光笔", Icon: ri },
  { tool: "eraser", label: "橡皮", Icon: Kc }
];
function kb(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Sb({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ C(Ee, { children: [
    vb.map(({ tool: o, label: a, Icon: s }) => /* @__PURE__ */ m(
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
        children: /* @__PURE__ */ m(s, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      },
      o
    )),
    /* @__PURE__ */ m("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    $o.map((o) => /* @__PURE__ */ m(
      Z,
      {
        className: "reader-ink-color",
        "aria-label": `${o.label}色`,
        title: `${o.label}色`,
        "aria-pressed": e.color === o.key,
        "data-ink-color": o.key,
        style: { color: `var(--${o.key})` },
        onClick: () => {
          e.setColor(o.key), (!e.tool || e.tool === "eraser" || e.tool === "pencil") && e.setTool("pen"), r();
        },
        children: /* @__PURE__ */ m("span", { "aria-hidden": !0 })
      },
      o.key
    )),
    /* @__PURE__ */ m("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ m(Z, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ m(ai, { size: 17, strokeWidth: 2, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ m(
      Z,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ m(co, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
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
        children: /* @__PURE__ */ m(yt, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function ls({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ m("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ m(Sb, { ink: e, page: t, onPick: n }) });
}
function Tb(e) {
  const t = N(e);
  t.current = e, D(() => {
    const n = (r) => {
      if (kb(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const Eb = "reader-ink-layer";
function Pb(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function cs({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ m(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: Pb(e.points, t, n),
      style: { stroke: yb(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function xb({ page: e, pane: t, width: n, height: r, ink: o }) {
  const [a, s] = A(null), i = N(!1), l = o.strokes.filter((p) => Do(p, e, t)), c = !!o.tool;
  if (!c && !l.length) return null;
  const u = (p) => {
    const h = p.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (p.clientX - h.left) / Math.max(1, h.width))),
      Math.min(1, Math.max(0, (p.clientY - h.top) / Math.max(1, h.height)))
    ];
  }, d = (p, h) => o.erase(xl(o.strokes, e, t, p, h, r / Math.max(1, n))), f = (p) => {
    if (!o.tool || p.button !== 0) return;
    p.preventDefault(), p.stopPropagation(), p.currentTarget.setPointerCapture(p.pointerId), i.current = !0;
    const [h, g] = u(p);
    o.tool === "eraser" ? d(h, g) : s([[h, g]]);
  }, y = (p) => {
    if (!i.current || !o.tool) return;
    p.stopPropagation();
    const [h, g] = u(p);
    o.tool === "eraser" ? d(h, g) : s((w) => w ? Ml(w, h, g) : [[h, g]]);
  }, b = (p) => {
    i.current && (i.current = !1, p.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: o.color, width: jr[o.tool], points: a }), s(null));
  };
  return /* @__PURE__ */ C(
    "svg",
    {
      className: Eb,
      "data-ink-active": c ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      onPointerDown: f,
      onPointerMove: y,
      onPointerUp: b,
      onPointerCancel: b,
      children: [
        l.map((p) => /* @__PURE__ */ m(cs, { stroke: p, width: n, height: r }, p.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ m(cs, { stroke: { tool: o.tool, color: o.color, width: jr[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const Mb = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function Rb(e) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: jn,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ C("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ m(jn, { ...Ie }),
        /* @__PURE__ */ m("span", { className: "reader-ink-dot", style: { background: `var(--${e.color})` } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (t) => /* @__PURE__ */ m(ls, { ink: e, onPick: t })
    }],
    menuSection: ({ page: t, close: n }) => /* @__PURE__ */ m(ls, { ink: e, page: t, onPick: n }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: t, pane: n, width: r, height: o, active: a }) => a ? /* @__PURE__ */ m(xb, { page: t, pane: n, width: r, height: o, ink: e }) : null,
    book: {
      ink: e,
      paint: (t, n) => e.strokes.filter((r) => Do(r, t, n)).map((r) => ({ kind: "stroke", ...r }))
    },
    takesPointer: !!e.tool,
    shortcuts: Mb
  };
}
function Ib() {
  const e = et(), t = wb(e.resetKey);
  Tb(t);
  const n = j(() => Rb(t), [t]);
  return Ct(n), null;
}
const Ab = { id: "ink", title: "画笔", Component: Ib }, Nb = oo(() => import("./ReaderMarkdownPanel-DJW7hUWX.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), Rl = { id: "markdown", label: "Markdown", short: "MD", Icon: qc, needsJob: !0 };
function _b() {
  const e = et(), t = e.activePanel === Rl.id;
  if (!wl(t)) return null;
  const r = /* @__PURE__ */ m(ro, { fallback: null, children: /* @__PURE__ */ m(Nb, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? mo(r, e.panelHost) : r;
}
const Lb = {
  id: "markdown",
  title: "Markdown",
  Component: _b,
  panels: [Rl]
}, Il = "reader-xref", Kr = "data-xref", un = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, Cb = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${un})`), $b = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function qr(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function Db(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function Ob(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function Fb(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const l = Ke(i);
    return l === "figure" || l === "table" || l === "formula";
  }, a = (i) => {
    const l = [];
    for (let c = t + i; o(e[c]) && l.length < 40; c += i) l.push(e[c]);
    return i < 0 ? l.reverse() : l;
  }, s = a(n === "table" ? 1 : -1);
  return s.length ? s : a(n === "table" ? -1 : 1);
}
function zb(e, t, n) {
  return (e.find((o) => Ke(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function Bb(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = Ke(r), s = Ob(r);
    if (a === "formula") {
      for (const b of s.matchAll($b)) {
        const p = qr(b[1]);
        p && n({ key: `equation:${p}`, kind: "equation", label: p, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = Cb.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const c = Db(i[1]), u = qr(i[2]), d = Fb(e, o, c), f = [...d.map((b) => b.itemId), r.itemId], y = new Map(e.map((b, p) => [b.itemId, p]));
    f.sort((b, p) => (y.get(b) ?? 0) - (y.get(p) ?? 0)), n({ key: `${c}:${u}`, kind: c, label: u, itemId: zb(d, r, c), itemIds: f, captionId: r.itemId });
  }), t;
}
const Hb = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${un})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${un})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${un})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${un})\s*[）)]`, "g"), kind: () => "equation" }
];
function Ub(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of Hb) {
    o.lastIndex = 0;
    for (const s of e.matchAll(o)) {
      const i = s.length > 2 ? s[1] : "", l = qr(s[s.length - 1]), c = `${a(i)}:${l}`;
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
function jb(e, t) {
  return Ub(e, t).map((n) => ({ start: n.start, end: n.end, className: Il, attrs: { [Kr]: n.key } }));
}
const Wb = { figure: "图", table: "表", equation: "式" };
function us(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${Wb[e.kind]} ${e.label}`;
}
const ds = { figure: "图", table: "表", formula: "公式", text: "文字" }, wt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function Kb(e, t, n) {
  const r = it(e, t, n), o = r ? lt(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = Gi({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function qb(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, l = null;
  for (const u of e) {
    const d = it(u, t, n), f = d ? lt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, l = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !l) return null;
  const c = Gi({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: c, aspect: c.height * l.height / Math.max(1e-6, c.width * l.width) };
}
function Vb(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function Xb(e, t) {
  const n = (o) => {
    const a = Ke(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function Jb({
  itemId: e,
  regions: t,
  metadata: n,
  documents: r,
  panes: o,
  translatedLayout: a = null,
  onNavigate: s,
  onClose: i
}) {
  var F;
  const l = t.find((P) => P.itemId === e) ?? null, c = j(() => l ? Xb(t, l) : [], [t, l]), u = l ? c.indexOf(l) : -1, [d, f] = A(wt.indexOf(1)), y = wt[d], b = N(null), [p, h] = A(0);
  De(() => {
    const P = b.current;
    if (!P) return;
    const E = () => h(P.clientWidth);
    E();
    const I = typeof ResizeObserver == "function" ? new ResizeObserver(E) : null;
    return I == null || I.observe(P), () => I == null ? void 0 : I.disconnect();
  }, []);
  const g = L((P) => {
    const E = c[u + P];
    E && s(E.itemId);
  }, [c, u, s]);
  D(() => {
    const P = (E) => {
      if (E.key === "Escape")
        E.preventDefault(), i();
      else if (E.key === "ArrowLeft")
        E.preventDefault(), g(-1);
      else if (E.key === "ArrowRight")
        E.preventDefault(), g(1);
      else if (E.key === "+" || E.key === "=")
        E.preventDefault(), f((I) => Math.min(wt.length - 1, I + 1));
      else if (E.key === "-" || E.key === "_")
        E.preventDefault(), f((I) => Math.max(0, I - 1));
      else if (E.key === "0")
        E.preventDefault(), f(wt.indexOf(1));
      else
        return;
      E.stopPropagation();
    };
    return window.addEventListener("keydown", P, !0), () => window.removeEventListener("keydown", P, !0);
  }, [i, g]), D(() => {
    const P = b.current;
    if (!P) return;
    const E = (I) => {
      !I.ctrlKey && !I.metaKey || (I.preventDefault(), f((O) => Math.max(0, Math.min(wt.length - 1, O + (I.deltaY < 0 ? 1 : -1)))));
    };
    return P.addEventListener("wheel", E, { passive: !1 }), () => P.removeEventListener("wheel", E);
  }, []);
  const w = N(null);
  if (!l) return null;
  const v = Ke(l), k = o.map((P) => ({
    pane: P,
    pdf: (P === "translated" && a ? r.source : r[P]) ?? null,
    where: Kb(l, n, P)
  })).filter((P) => !!(P.pdf && P.where)), S = 16, x = typeof window > "u" ? 800 : window.innerHeight, T = Math.min(880, x * 0.9) - 56 - 32 - (k.length > 1 ? 26 : 0), R = k.length ? Vb(Math.max(120, (p - S * (k.length - 1) - 32) / k.length), T, k.map((P) => P.where.aspect)) : 0, M = ((F = k[0]) == null ? void 0 : F.where.page) ?? l.source.page;
  return /* @__PURE__ */ C("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${ds[v] ?? "这一块"}`, children: [
    /* @__PURE__ */ m("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ C("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ C("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ C("span", { className: "reader-zoom-title", children: [
          ds[v] ?? "这一块",
          " · 第 ",
          M,
          " 页"
        ] }),
        /* @__PURE__ */ m("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${c.length}` : "" }),
        /* @__PURE__ */ C("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ m(Mt, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => g(-1), children: /* @__PURE__ */ m(ao, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(Mt, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= c.length - 1, onClick: () => g(1), children: /* @__PURE__ */ m(fo, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(Mt, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((P) => Math.max(0, P - 1)), children: /* @__PURE__ */ m(si, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ C(Z, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(wt.indexOf(1)), children: [
            Math.round(y * 100),
            "%"
          ] }),
          /* @__PURE__ */ m(Mt, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === wt.length - 1, onClick: () => f((P) => Math.min(wt.length - 1, P + 1)), children: /* @__PURE__ */ m(ii, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ m(Mt, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ m(yt, { size: 16, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ m(
        "div",
        {
          ref: b,
          className: "reader-zoom-body",
          onPointerDown: (P) => {
            const E = b.current;
            !E || P.button !== 0 || (w.current = { x: P.clientX, y: P.clientY, left: E.scrollLeft, top: E.scrollTop }, E.setPointerCapture(P.pointerId));
          },
          onPointerMove: (P) => {
            const E = b.current, I = w.current;
            !E || !I || (E.scrollLeft = I.left - (P.clientX - I.x), E.scrollTop = I.top - (P.clientY - I.y));
          },
          onPointerUp: () => {
            w.current = null;
          },
          children: k.length && p ? /* @__PURE__ */ m("div", { className: "reader-zoom-columns", style: { gap: S }, children: k.map(({ pane: P, pdf: E, where: I }) => /* @__PURE__ */ C("figure", { className: "reader-zoom-column", children: [
            k.length > 1 ? /* @__PURE__ */ m("figcaption", { children: P === "source" ? "原文" : "译文" }) : null,
            P === "translated" && a ? /* @__PURE__ */ m(Al, { layout: a, pdf: E, where: I, cssWidth: R * y }) : /* @__PURE__ */ m(
              Mn,
              {
                className: "reader-zoom-canvas",
                pdf: E,
                page: I.page,
                region: I.fraction,
                cssWidth: R * y,
                label: `${P === "source" ? "原文" : "译文"}第 ${I.page} 页`
              }
            )
          ] }, P)) }) : /* @__PURE__ */ m("p", { className: "reader-zoom-empty", children: p ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Al({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ C("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ m(Mn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ m(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ m(
          Po,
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
const Yb = 380, Gb = 320, Ft = 8;
function Zb(e, t, n) {
  const r = Math.max(Ft, Math.min(e.left, n.width - t.width - Ft)), o = e.bottom + Ft, a = o + t.height <= n.height - Ft ? o : Math.max(Ft, e.top - Ft - t.height);
  return { left: r, top: a };
}
function Qb({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const a = e.target.itemIds.map((y) => t.find((b) => b.itemId === y)).filter((y) => !!y);
  if (!a.length) return null;
  const s = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const y of s) {
    const b = y === "translated" && !r.translated ? o : null, p = b ? r.source : r[y], h = p ? qb(a, n, y) : null;
    if (p && h) {
      i = { pdf: p, where: h, layout: b };
      break;
    }
  }
  if (!i) return null;
  const l = Math.round(Math.min(Yb, Gb / Math.max(0.05, i.where.aspect))), c = Math.round(l * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = Zb(e.anchor, { width: Math.max(l, 160) + 16, height: c + 16 }, u);
  return /* @__PURE__ */ C("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ C("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ m("span", { children: us(e.target) }),
      /* @__PURE__ */ C("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ m(Al, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: l }) : /* @__PURE__ */ m(Mn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: l, label: us(e.target) })
  ] });
}
const ew = 250;
function tw(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function nw(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function rw({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, a] = A(null), [s, i] = A({ back: [], forward: [] }), l = N(s);
  l.current = s;
  const c = N(null), u = N({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = L(() => {
    const { shellEl: y, primaryPane: b } = u.current;
    return Wt(y, b);
  }, []);
  D(() => {
    if (!e) return;
    const y = (v) => {
      var k, S;
      return (S = (k = v.target) == null ? void 0 : k.closest) == null ? void 0 : S.call(k, `.${Il}`);
    }, b = () => {
      c.current != null && window.clearTimeout(c.current), c.current = null;
    }, p = (v) => {
      var T;
      const k = y(v);
      if (!k) return;
      const S = u.current.index.get(k.getAttribute(Kr) || "");
      if (!S) return;
      const x = ((T = k.closest("[data-reader-pane]")) == null ? void 0 : T.getAttribute("data-reader-pane")) || u.current.primaryPane;
      b(), c.current = window.setTimeout(() => {
        const R = k.getBoundingClientRect();
        a({ target: S, pane: x, anchor: { left: R.left, top: R.top, right: R.right, bottom: R.bottom } });
      }, ew);
    }, h = (v) => {
      const k = y(v);
      !k || k.contains(v.relatedTarget) || (b(), a(null));
    }, g = (v) => {
      var R, M;
      const k = y(v);
      if (!k || v.button !== 0 || v.metaKey || v.ctrlKey || v.shiftKey || `${((R = window.getSelection) == null ? void 0 : R.call(window)) || ""}`.trim()) return;
      const S = u.current.index.get(k.getAttribute(Kr) || "");
      if (!S) return;
      v.preventDefault(), v.stopPropagation(), b(), a(null);
      const x = ((M = k.closest("[data-reader-pane]")) == null ? void 0 : M.getAttribute("data-reader-pane")) || u.current.primaryPane, T = d();
      T && i((F) => tw(F, T)), u.current.follow(S, x);
    }, w = () => {
      b(), a(null);
    };
    return e.addEventListener("pointerover", p), e.addEventListener("pointerout", h), e.addEventListener("click", g, !0), e.addEventListener("scroll", w, { passive: !0 }), () => {
      b(), e.removeEventListener("pointerover", p), e.removeEventListener("pointerout", h), e.removeEventListener("click", g, !0), e.removeEventListener("scroll", w);
    };
  }, [e, d]);
  const f = L((y) => {
    const b = d();
    if (!b) return !1;
    const p = nw(l.current, b, y);
    if (!p) return !1;
    const { shellEl: h, primaryPane: g } = u.current;
    return Rt(h, p.to, "auto", g) ? (i(p.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: L(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: L(() => f("back"), [f])
  };
}
const ow = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function aw() {
  const e = et(), t = j(() => Bb(e.regions), [e.regions]), { jumpToBlock: n } = e, r = L((s, i) => n(s.itemId, i, "引用"), [n]), o = rw({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = j(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => jb(s, t) : void 0,
    shortcuts: ow
  }), [t]);
  return Ct(a), /* @__PURE__ */ C(Ee, { children: [
    o.preview ? /* @__PURE__ */ m(Qb, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ C(Z, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ m(Vc, { size: 14, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const sw = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: aw }, fs = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), Nl = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, iw = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function lw(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function pr([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function Ze(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? lw(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function ot(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function hs(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function cw(e) {
  return e.role === "reviewer" ? `审校${pr(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${pr(e.range)}` : `翻译${pr(e.range)}`;
}
function uw(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const l = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let c = {
        ...a,
        pages: { ...a.pages, [r]: { ...l, steps: { ...l.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (c = { ...c, stage: `${Nl[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(c.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        c = Ze(c, r, u.map((d) => d.id), (d) => ot(d, n, "排好版，落到书页上", "done", { status: "done" })), c = { ...c, counts: { ...c.counts, done: c.counts.done + u.length } };
      }
      return c;
    }
    case "items_skipped": {
      let l = a;
      for (const { item_id: c, reason: u } of t.items)
        l = Ze(l, r, [c], (d) => ot(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return l;
    }
    case "batch_sent": {
      const l = a.batches[t.batch_id], c = { role: t.role, section: t.section ?? null, ids: [...(l == null ? void 0 : l.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${c.section ? `（第 ${c.section} 节）` : ""}`;
      return Ze({ ...a, batches: { ...a.batches, [t.batch_id]: c }, stage: cw(c) }, r, o, (y) => ot(
        y,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return Ze(a, r, o.slice(0, 1), (l) => ({ ...l, status: l.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return Ze(a, r, ((s = a.batches[t.batch_id]) == null ? void 0 : s.ids) ?? o, (l) => ot(l, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const l = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, c = ((i = a.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = Ze(a, r, t.ok_ids, (f) => ot(f, n, c ? `审校看完 · ${l}` : `译好了 · ${l}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = Ze(u, r, d, (f) => ot(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const l = t.route === "keep_origin" || t.route === "dead_letter", c = Ze(a, r, o, (u) => ot(u, n, `${iw[t.route]}：${t.reason}`, l ? "kept" : "retry", {
        status: l ? "kept" : "retry",
        note: l ? t.reason : u.note
      }));
      return { ...c, counts: { ...c.counts, retries: c.counts.retries + (l ? 0 : o.length) } };
    }
    case "term_learned": {
      let l = Ze(a, r, o.slice(0, 1), (c) => ot(c, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...c.terms, { source: t.source, target: t.target }] }));
      return l = { ...l, counts: { ...l.counts, terms: l.counts.terms + 1 } }, o[0] ? hs(l, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : l;
    }
    case "review_change": {
      let l = Ze(a, r, o.slice(0, 1), (c) => ot(c, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: c.draft.includes(t.before) ? c.draft.replace(t.before, t.after) : c.draft,
        edits: [...c.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return l = { ...l, counts: { ...l.counts, edits: l.counts.edits + 1 } }, o[0] ? hs(l, r, { kind: "edit", itemId: o[0], text: t.reason }) : l;
    }
    case "item_doubt": {
      const l = Ze(a, r, o.slice(0, 1), (c) => ot(c, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...l, counts: { ...l.counts, doubts: l.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...a, thinking: t.text };
    default:
      return a;
  }
}
function dw(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function fw(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const hw = Nl, mw = 1800;
function pw() {
  let e = fs, t = [];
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
      s && t.push(a), e = uw(e, a), o();
    },
    finish() {
      e = dw(e), o();
    },
    reset(a = !0) {
      e = fs, a || (t = []), o();
    },
    recorded: () => t
  };
}
function gw(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const l = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), mw) : 0;
    a += l / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function _l(e, t) {
  return Lt(e.subscribe, () => e.get().pages[t]);
}
function yw(e) {
  return Lt(e.subscribe, e.get);
}
function bw({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = j(() => pw(), [r]), a = Lt(o.subscribe, () => o.get().started), [s, i] = A(!0), [l, c] = A(/* @__PURE__ */ new Map()), [u, d] = A(!1), f = N(null), [y, b] = A("");
  D(() => {
    n && b(r);
  }, [n, r]);
  const p = y === r;
  D(() => {
    if (!e || !t || !p) return;
    const g = new AbortController();
    return e.stream(t, { signal: g.signal, onEvent: (w) => o.push(w) }).then(() => {
      g.signal.aborted || o.finish();
    }, () => {
    }), () => g.abort();
  }, [e, t, p, o]), D(() => {
    if (!a || !t) return;
    const g = hi();
    if (!g) return;
    const w = new AbortController();
    return g.fetchLayout(t, { signal: w.signal }).then(
      (v) => c(new Map(v.pages.map((k) => [k.page_idx, k]))),
      () => {
      }
    ), () => w.abort();
  }, [a, t]), D(() => () => {
    var g;
    return (g = f.current) == null ? void 0 : g.call(f);
  }, [o]);
  const h = L((g) => {
    var w;
    (w = f.current) == null || w.call(f), i(!0), d(!0), f.current = gw(o, g, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: l, replaying: u, replay: h };
}
const ww = 58;
function vw(e) {
  const [t, n] = A(null);
  return De(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect();
      n({ top: a.top + ww, left: a.left + a.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function kw({ trace: e, shellEl: t, total: n }) {
  const r = yw(e.store), o = vw(t), [a, s] = A(0);
  if (D(() => {
    r.counts.terms && s((y) => y + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const y of Object.values(r.pages))
    for (const b of Object.values(y.items)) (b.status === "done" || b.status === "skipped" || b.status === "kept") && (i += 1);
  const l = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: c, edits: u, doubts: d, retries: f } = r.counts;
  return mo(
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
            /* @__PURE__ */ m("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ m("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ m("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ m("span", { style: { width: `${l}%` } }) }),
            /* @__PURE__ */ C("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              c
            ] }, `terms-${a}`),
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
              /* @__PURE__ */ C(Z, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ m(Xc, { size: 12, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ m(Z, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ m(Z, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ m(yt, { size: 13, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ m("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const Sw = 45, Tw = 0.9;
function Ew() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function Pw(e, t = !0) {
  const n = [...e], r = !t || Ew() || typeof requestAnimationFrame != "function", [o, a] = A(r ? n.length : 0), s = N(e), i = N(o);
  return D(() => {
    e.startsWith([...s.current].slice(0, i.current).join("")) || (i.current = 0), s.current = e;
    const l = [...e].length;
    if (r) {
      i.current = l, a(l);
      return;
    }
    let c = 0, u = performance.now();
    const d = (f) => {
      const y = (f - u) / 1e3;
      u = f;
      const b = l - i.current, p = Math.max(Sw, b / Tw);
      i.current = Math.min(l, i.current + Math.max(1, Math.round(p * y))), a(i.current), i.current < l && (c = requestAnimationFrame(d));
    };
    return i.current < l ? c = requestAnimationFrame(d) : a(l), () => cancelAnimationFrame(c);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const ms = {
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
function xw(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function Mw({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = Pw(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const a = e.draft.indexOf(n.after);
    return /* @__PURE__ */ C("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, a),
      /* @__PURE__ */ m("del", { children: n.before }),
      /* @__PURE__ */ m("ins", { children: n.after }),
      e.draft.slice(a + n.after.length),
      /* @__PURE__ */ m("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ C("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ m("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function Rw({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ C("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ C("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ m("span", { children: "这一段的经历" }),
      /* @__PURE__ */ m(Z, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ m(yt, { size: 13, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ m("ol", { className: "reader-trace-timeline", children: e.history.map((o, a) => /* @__PURE__ */ C("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ m("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ m("span", { children: o.text })
    ] }, a)) })
  ] });
}
function Iw({ store: e, pageIdx: t }) {
  const n = _l(e, t);
  if (!n) return null;
  const { done: r, active: o } = fw(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${hw[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ C("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ m("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, l) => {
      const c = n.steps[i], u = (l * 90 + 6 - 90) * (Math.PI / 180), d = (l * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ m("path", { d: f, "data-step": c ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ m("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function Aw({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, l] = e.bbox, c = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (l - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ C("div", { className: "reader-trace-block", "data-state": c, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && xw(t) ? /* @__PURE__ */ m(Mw, { item: t, fontPx: d }) : null,
    t && c !== "queued" ? /* @__PURE__ */ m(Z, { className: "reader-trace-tag", "data-state": c, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: c === "skipped" && t.note ? `${ms.skipped} · ${t.note}` : ms[c] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ m("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ m(Rw, { item: t, onClose: () => o(null) }) : null
  ] });
}
function Nw({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = _l(e, o), [s, i] = A(null), l = N(e.get().fxSeq);
  if (D(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const c = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ C("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ m(Aw, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: c, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > l.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ m("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * c, top: f.bbox[1] * c }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ m(Iw, { store: e, pageIdx: o })
  ] });
}
function _w() {
  const e = et(), t = j(() => {
    try {
      return Qe().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = bw({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, l = j(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), c = j(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: Jc,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: y }) => f === "source" && y ? /* @__PURE__ */ m(Nw, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return Ct(c), o && a ? /* @__PURE__ */ m(kw, { trace: n, shellEl: e.shellEl, total: l }) : null;
}
const Lw = { id: "translation-trace", title: "翻译过程", Component: _w }, tr = [Ab, Lb, Cy, jy, sw, cb, Iy, Lw, gb];
function Oo(e = tr) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function Cw(e, t = tr) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function $w(e) {
  const t = ct(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ m(Ee, { children: (e.tabs ?? Oo()).map(({ id: s, label: i, Icon: l, needsJob: c }) => {
    const u = n === s, d = c && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ m(
      "button",
      {
        type: "button",
        className: "reader-panel-toggle",
        "aria-label": f,
        "aria-pressed": u,
        title: d ? `${i} 需打开任务阅读` : i,
        disabled: d,
        onClick: () => u ? a() : o(s),
        children: /* @__PURE__ */ m(l, { className: "reader-close-home-icon", ...Ie, "aria-hidden": !0 })
      },
      s
    );
  }) });
}
function Dw(e) {
  const t = ct(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = Oo().map(({ id: l, label: c, short: u, Icon: d, needsJob: f }) => ({
    key: l,
    label: c,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === l,
    badge: r == null ? void 0 : r[l],
    onClick: () => a(l)
  }));
  return n ? /* @__PURE__ */ C("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ m("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: l, label: c, Icon: u, disabled: d, selected: f, badge: y, onClick: b }) => /* @__PURE__ */ C(
      "button",
      {
        type: "button",
        role: "tab",
        "aria-selected": f,
        className: `reader-assistant-dock-tab${f ? " is-active" : ""}`,
        title: d ? `${c} 需打开任务阅读` : c,
        disabled: d,
        onClick: b,
        children: [
          /* @__PURE__ */ m(u, { size: 15, strokeWidth: 2.15, "aria-hidden": !0 }),
          /* @__PURE__ */ m("span", { className: "reader-assistant-dock-tab-label", children: c }),
          y ? /* @__PURE__ */ m("span", { className: "reader-assistant-dock-badge", children: y }) : null
        ]
      },
      l
    )) }),
    /* @__PURE__ */ m(
      "button",
      {
        type: "button",
        className: "reader-assistant-dock-close",
        "aria-label": "关闭阅读辅助面板",
        title: "关闭辅助面板",
        onClick: s,
        children: /* @__PURE__ */ m(yt, { size: 16, strokeWidth: 2.25, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function Ow(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function Fw(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function zw(e) {
  return e / 100 * window.innerHeight;
}
function Bw(e) {
  return e / 100 * window.innerWidth;
}
function Hw(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function dn({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, a] = Hw(n);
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
      r = Fw(t, o);
      break;
    }
    case "em": {
      r = Ow(t, o);
      break;
    }
    case "vh": {
      r = zw(o);
      break;
    }
    case "vw": {
      r = Bw(o);
      break;
    }
  }
  return r;
}
function Be(e) {
  return parseFloat(e.toFixed(3));
}
function Xt({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function Vr(e) {
  const { panels: t } = e, n = Xt({ group: e });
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
      const u = dn({
        groupSize: n,
        panelElement: o,
        styleProp: a.collapsedSize
      });
      s = Be(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = dn({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = Be(u / n * 100);
    }
    let l = 0;
    if (a.minSize !== void 0) {
      const u = dn({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      l = Be(u / n * 100);
    }
    let c = 100;
    if (a.maxSize !== void 0) {
      const u = dn({
        groupSize: n,
        panelElement: o,
        styleProp: a.maxSize
      });
      c = Be(u / n * 100);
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
function Te(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function Xr(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? Uw : jw
  );
}
function Uw(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function jw(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Ll(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function Cl(e, t) {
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
function Ww({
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
    const { x: i, y: l } = Cl(r, s), c = e === "horizontal" ? i : l;
    c < a && (a = c, o = s);
  }
  return Te(o, "No rect found"), o;
}
let zn;
function Kw() {
  return zn === void 0 && (typeof matchMedia == "function" ? zn = !!matchMedia("(pointer:coarse)").matches : zn = !1), zn;
}
function $l(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = Xr(
    n,
    Array.from(t.children).filter(Ll).map((b) => ({ element: b }))
  ).map(({ element: b }) => b), s = [];
  let i = !1, l = !1, c = -1, u = -1, d = 0, f, y = [];
  {
    let b = -1;
    for (const p of a)
      p.hasAttribute("data-panel") && (b++, p.hasAttribute("data-disabled") || (d++, c === -1 && (c = b), u = b));
  }
  if (d > 1) {
    let b = -1;
    for (const p of a)
      if (p.hasAttribute("data-panel")) {
        b++;
        const h = r.find(
          (g) => g.element === p
        );
        if (h) {
          if (f) {
            const g = f.element.getBoundingClientRect(), w = p.getBoundingClientRect();
            let v;
            if (l) {
              const k = n === "horizontal" ? new DOMRect(
                g.right,
                g.top,
                0,
                g.height
              ) : new DOMRect(
                g.left,
                g.bottom,
                g.width,
                0
              ), S = n === "horizontal" ? new DOMRect(w.left, w.top, 0, w.height) : new DOMRect(w.left, w.top, w.width, 0);
              switch (y.length) {
                case 0: {
                  v = [
                    k,
                    S
                  ];
                  break;
                }
                case 1: {
                  const x = y[0], T = Ww({
                    orientation: n,
                    rects: [g, w],
                    targetRect: x.element.getBoundingClientRect()
                  });
                  v = [
                    x,
                    T === g ? S : k
                  ];
                  break;
                }
                default: {
                  v = y;
                  break;
                }
              }
            } else
              y.length ? v = y : v = [
                n === "horizontal" ? new DOMRect(
                  g.right,
                  w.top,
                  w.left - g.right,
                  w.height
                ) : new DOMRect(
                  w.left,
                  g.bottom,
                  w.width,
                  w.top - g.bottom
                )
              ];
            for (const k of v) {
              let S = "width" in k ? k : k.element.getBoundingClientRect();
              const x = Kw() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (S.width < x) {
                const R = x - S.width;
                S = new DOMRect(
                  S.x - R / 2,
                  S.y,
                  S.width + R,
                  S.height
                );
              }
              if (S.height < x) {
                const R = x - S.height;
                S = new DOMRect(
                  S.x,
                  S.y - R / 2,
                  S.width,
                  S.height + R
                );
              }
              const T = b <= c || b > u;
              !i && !T && s.push({
                group: e,
                groupSize: Xt({ group: e }),
                panels: [f, h],
                separator: "width" in k ? void 0 : k,
                rect: S
              }), i = !1;
            }
          }
          l = !1, f = h, y = [];
        }
      } else if (p.hasAttribute("data-separator")) {
        p.ariaDisabled !== null && (i = !0);
        const h = o.find(
          (g) => g.element === p
        );
        h ? y.push(h) : (f = void 0, y = []);
      } else
        l = !0;
  }
  return s;
}
var kt;
class Dl {
  constructor() {
    na(this, kt, {});
  }
  addListener(t, n) {
    const r = Qt(this, kt)[t];
    return r === void 0 ? Qt(this, kt)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = Qt(this, kt)[t];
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
    ra(this, kt, {});
  }
  removeListener(t, n) {
    const r = Qt(this, kt)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
kt = new WeakMap();
let Kt = {
  cursorFlags: 0,
  state: "inactive"
};
const Fo = new Dl();
function At() {
  return Kt;
}
function qw(e) {
  return Fo.addListener("change", e);
}
function Vw(e) {
  const t = Kt, n = { ...Kt };
  n.cursorFlags = e, Kt = n, Fo.emit("change", {
    prev: t,
    next: n
  });
}
function qt(e) {
  const t = Kt;
  Kt = e, Fo.emit("change", {
    prev: t,
    next: e
  });
}
const Xw = (e) => e, gr = () => {
}, Ol = 1, Fl = 2, zl = 4, Bl = 8, ps = 3, gs = 12;
let Bn;
function ys() {
  return Bn === void 0 && (Bn = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (Bn = !0)), Bn;
}
function Jw({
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
        if (e && ys()) {
          const a = (e & Ol) !== 0, s = (e & Fl) !== 0, i = (e & zl) !== 0, l = (e & Bl) !== 0;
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
    return ys() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const bs = /* @__PURE__ */ new WeakMap();
function zo(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = bs.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = At();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = Jw({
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
  bs.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let st = /* @__PURE__ */ new Map();
const Hl = new Dl();
function Yw(e) {
  st = new Map(st), st.delete(e);
}
function ws(e, t) {
  for (const [n] of st)
    if (n.id === e)
      return n;
}
function Tt(e, t) {
  for (const [n, r] of st)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function $t() {
  return st;
}
function Bo(e, t) {
  return Hl.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function gt(e, t, n) {
  const r = st.get(e);
  st = new Map(st), st.set(e, t), Hl.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function Ul(e) {
  const t = At();
  let n = !1;
  switch (t.state) {
    case "active":
      qt({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (zo(e), n = !0, t.hitRegions.forEach((r) => {
        const o = Tt(r.group.id, !0);
        gt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function vs(e) {
  e.defaultPrevented || Ul(e.currentTarget);
}
function Gw(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = Cl(n, a.rect);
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
function Zw(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function Qw(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: Ts(e),
    b: Ts(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Te(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Ss(ks(n.a)),
    b: Ss(ks(n.b))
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
const ev = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function tv(e) {
  const t = getComputedStyle(jl(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function nv(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || tv(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || ev.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function ks(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Te(n, "Missing node"), nv(n)) return n;
  }
  return null;
}
function Ss(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function Ts(e) {
  const t = [];
  for (; e; )
    t.push(e), e = jl(e);
  return t;
}
function jl(e) {
  const { parentNode: t } = e;
  return Zw(t) ? t.host : t;
}
function rv(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function ov({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Ll(n) || n.contains(e) || e.contains(n))
    return !0;
  if (Qw(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (rv(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function Ho(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const a = $l(o), s = Gw(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && ov({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function av(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function $e(e, t, n = 0) {
  return Math.abs(Be(e) - Be(t)) <= n;
}
function at(e, t) {
  return $e(e, t) ? 0 : e > t ? 1 : -1;
}
function Ut({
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
  if (at(r, l) < 0)
    if (a) {
      const c = (o + l) / 2;
      at(r, c) < 0 ? r = o : r = l;
    } else
      r = l;
  return r = Math.min(i, r), r = Be(r), r;
}
function Sn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: a
}) {
  if ($e(e, 0))
    return t;
  const s = a === "imperative-api", i = Object.values(t), l = Object.values(o), c = [...i], [u, d] = r;
  Te(u != null, "Invalid first pivot index"), Te(d != null, "Invalid second pivot index");
  let f = 0;
  switch (a) {
    case "keyboard": {
      {
        const p = e < 0 ? d : u, h = n[p];
        Te(
          h,
          `Panel constraints not found for index ${p}`
        );
        const {
          collapsedSize: g = 0,
          collapsible: w,
          minSize: v = 0
        } = h;
        if (w) {
          const k = i[p];
          if (Te(
            k != null,
            `Previous layout not found for panel index ${p}`
          ), $e(k, g)) {
            const S = v - k;
            at(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      {
        const p = e < 0 ? u : d, h = n[p];
        Te(
          h,
          `No panel constraints found for index ${p}`
        );
        const {
          collapsedSize: g = 0,
          collapsible: w,
          minSize: v = 0
        } = h;
        if (w) {
          const k = i[p];
          if (Te(
            k != null,
            `Previous layout not found for panel index ${p}`
          ), $e(k, v)) {
            const S = k - g;
            at(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      break;
    }
    default: {
      const p = e < 0 ? d : u, h = n[p];
      Te(
        h,
        `Panel constraints not found for index ${p}`
      );
      const g = i[p], { collapsible: w, collapsedSize: v, minSize: k } = h;
      if (w && at(g, k) < 0)
        if (e > 0) {
          const S = k - v, x = S / 2, T = g + e;
          at(T, k) < 0 && (e = at(e, x) <= 0 ? 0 : S);
        } else {
          const S = k - v, x = 100 - S / 2, T = g - e;
          at(T, k) < 0 && (e = at(100 + e, x) > 0 ? 0 : -S);
        }
      break;
    }
  }
  {
    const p = e < 0 ? 1 : -1;
    let h = e < 0 ? d : u, g = 0;
    for (; ; ) {
      const v = i[h];
      Te(
        v != null,
        `Previous layout not found for panel index ${h}`
      );
      const k = Ut({
        overrideDisabledPanels: s,
        panelConstraints: n[h],
        prevSize: v,
        size: 100
      }) - v;
      if (g += k, h += p, h < 0 || h >= n.length)
        break;
    }
    const w = Math.min(Math.abs(e), Math.abs(g));
    e = e < 0 ? 0 - w : w;
  }
  {
    let p = e < 0 ? u : d;
    for (; p >= 0 && p < n.length; ) {
      const h = Math.abs(e) - Math.abs(f), g = i[p];
      Te(
        g != null,
        `Previous layout not found for panel index ${p}`
      );
      const w = g - h, v = Ut({
        overrideDisabledPanels: s,
        panelConstraints: n[p],
        prevSize: g,
        size: w
      });
      if (!$e(g, v) && (f += g - v, c[p] = v, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? p-- : p++;
    }
  }
  if (av(l, c))
    return o;
  {
    const p = e < 0 ? d : u, h = i[p];
    Te(
      h != null,
      `Previous layout not found for panel index ${p}`
    );
    const g = h + f, w = Ut({
      overrideDisabledPanels: s,
      panelConstraints: n[p],
      prevSize: h,
      size: g
    });
    if (c[p] = w, !$e(w, g)) {
      let v = g - w, k = e < 0 ? d : u;
      for (; k >= 0 && k < n.length; ) {
        const S = c[k];
        Te(
          S != null,
          `Previous layout not found for panel index ${k}`
        );
        const x = S + v, T = Ut({
          overrideDisabledPanels: s,
          panelConstraints: n[k],
          prevSize: S,
          size: x
        });
        if ($e(S, T) || (v -= T - S, c[k] = T), $e(v, 0))
          break;
        e > 0 ? k-- : k++;
      }
    }
  }
  const y = Object.values(c).reduce(
    (p, h) => h + p,
    0
  );
  if (!$e(y, 100, 0.1))
    return o;
  const b = Object.keys(o);
  return c.reduce((p, h, g) => (p[b[g]] = h, p), {});
}
function Nt(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || at(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function _t({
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
  if (!$e(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      Te(l != null, `No layout data found for index ${i}`);
      const c = 100 / o * l;
      r[i] = c;
    }
  let a = 0;
  for (let i = 0; i < t.length; i++) {
    const l = n[i];
    Te(l != null, `No layout data found for index ${i}`);
    const c = r[i];
    Te(c != null, `No layout data found for index ${i}`);
    const u = Ut({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: l,
      size: c
    });
    c != u && (a += c - u, r[i] = u);
  }
  if (!$e(a, 0))
    for (let i = 0; i < t.length; i++) {
      const l = r[i];
      Te(l != null, `No layout data found for index ${i}`);
      const c = l + a, u = Ut({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: l,
        size: c
      });
      if (l !== u && (a -= u - l, r[i] = u, $e(a, 0)))
        break;
    }
  const s = Object.keys(e);
  return r.reduce((i, l, c) => (i[s[c]] = l, i), {});
}
function Wl({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const l = $t();
    for (const [
      c,
      {
        defaultLayoutDeferred: u,
        derivedPanelConstraints: d,
        layout: f,
        groupSize: y,
        separatorToPanels: b
      }
    ] of l)
      if (c.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: c,
          groupSize: y,
          layout: f,
          separatorToPanels: b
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
    const f = a(), y = c.findIndex((h) => h.id === t), b = y === 0, p = y === c.length - 1;
    if (p && l < f && (b || c.slice(0, y).every((h, g) => {
      const w = d[g];
      return (w == null ? void 0 : w.collapsible) && $e(w.collapsedSize, u[w.panelId]);
    }))) {
      const h = c.slice(0, y).reduce((g, w) => g + u[w.id], 0);
      return {
        ...u,
        [t]: Be(100 - h)
      };
    }
    return Sn({
      delta: p ? f - l : l - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: p ? [y - 1, y] : [y, y + 1],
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
      groupSize: y,
      layout: b,
      separatorToPanels: p
    } = n(), h = s({
      nextSize: l,
      panels: f.panels,
      prevLayout: b,
      derivedPanelConstraints: d
    }), g = _t({
      layout: h,
      panelConstraints: d
    });
    Nt(b, g) || gt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: y,
      layout: g,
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
        let y = d.expandToSize ?? u;
        y === 0 && (y = 1), i(y);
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
      return l && $e(c, u);
    },
    resize: (l) => {
      const { group: c } = n(), { element: u } = o(), d = Xt({ group: c }), f = dn({
        groupSize: d,
        panelElement: u,
        styleProp: l
      }), y = Be(f / d * 100);
      i(y);
    }
  };
}
function Es(e) {
  if (e.defaultPrevented)
    return;
  const t = $t();
  Ho(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = Wl({
          groupId: n.group.id,
          panelId: r.id
        });
        a && o !== void 0 && (a.resize(o), e.preventDefault());
      }
    }
  });
}
function Hn(e) {
  const t = $t();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function Kl({
  groupId: e
}) {
  const t = () => {
    const n = $t();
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
      } = t(), c = _t({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (Nt(i, c) || gt(a, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: s,
        layout: c,
        separatorToPanels: l
      }), c);
    }
  };
}
function xt(e, t) {
  const n = Hn(e), r = Tt(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  Te(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  Te(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = Kl({ groupId: n.id }).getLayout(), l = Sn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: s,
    prevLayout: i,
    trigger: "keyboard"
  }), c = _t({
    layout: l,
    panelConstraints: r.derivedPanelConstraints
  });
  Nt(i, c) || gt(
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
function Ps(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = Hn(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && xt(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && xt(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && xt(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && xt(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), xt(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = Hn(t), o = Tt(r.id, !0), { derivedPanelConstraints: a, layout: s, separatorToPanels: i } = o, l = r.separators.find(
          (f) => f.element === t
        );
        Te(l, "Matching separator not found");
        const c = i.get(l);
        Te(c, "Matching panels not found");
        const u = c[0], d = a.find(
          (f) => f.panelId === u.id
        );
        if (Te(d, "Panel metadata not found"), d.collapsible) {
          const f = s[u.id], y = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          xt(t, y - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = Hn(t).separators.map(
          (s) => s.element
        ), o = Array.from(r).findIndex(
          (s) => s === e.currentTarget
        );
        Te(o !== null, "Index not found");
        const a = e.shiftKey ? o > 0 ? o - 1 : r.length - 1 : o + 1 < r.length ? o + 1 : 0;
        r[a].focus({
          preventScroll: !0
        });
        break;
      }
      case "Home": {
        e.preventDefault(), xt(t, -100);
        break;
      }
    }
}
function xs(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = $t(), n = Ho(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((a) => {
    a.separator && (o || (o = !0, a.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const s = t.get(a.group);
    s && r.set(a.group, s.layout);
  }), qt({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function ql({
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
    const { group: u, groupSize: d } = c, { orientation: f, panels: y } = u, { disableCursor: b } = u.mutableState;
    let p = 0;
    a ? f === "horizontal" ? p = (t.clientX - a.x) / d * 100 : p = (t.clientY - a.y) / d * 100 : f === "horizontal" ? p = t.clientX < 0 ? -100 : 100 : p = t.clientY < 0 ? -100 : 100;
    const h = r.get(u), g = o.get(u);
    if (!h || !g)
      return;
    const {
      defaultLayoutDeferred: w,
      derivedPanelConstraints: v,
      groupSize: k,
      layout: S,
      separatorToPanels: x
    } = g;
    if (v && S && x) {
      const T = Sn({
        delta: p,
        initialLayout: h,
        panelConstraints: v,
        pivotIndices: c.panels.map((R) => y.indexOf(R)),
        prevLayout: S,
        trigger: "mouse-or-touch"
      });
      if (Nt(T, S)) {
        if (p !== 0 && !b)
          switch (f) {
            case "horizontal": {
              i |= p < 0 ? Ol : Fl;
              break;
            }
            case "vertical": {
              i |= p < 0 ? zl : Bl;
              break;
            }
          }
      } else
        gt(c.group, {
          defaultLayoutDeferred: w,
          derivedPanelConstraints: v,
          groupSize: k,
          layout: T,
          separatorToPanels: x
        });
    }
  });
  let l = 0;
  t.movementX === 0 ? l |= s & ps : l |= i & ps, t.movementY === 0 ? l |= s & gs : l |= i & gs, Vw(l), zo(e);
}
function Ms(e) {
  const t = $t(), n = At();
  switch (n.state) {
    case "active":
      ql({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Rs(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = At(), n = $t();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        qt({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((a) => {
          const s = Tt(a.group.id, !0);
          gt(a.group, s, {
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
      ql({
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
      const a = Ho(e, n);
      a.length === 0 ? t.state !== "inactive" && qt({
        cursorFlags: 0,
        state: "inactive"
      }) : qt({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), zo(e.currentTarget);
      break;
    }
  }
}
function Is(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (At().state) {
      case "hover":
        qt({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function As(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || Ul(e.currentTarget) && e.preventDefault();
}
function Ns(e) {
  let t = 0, n = 0;
  const r = {};
  for (const a of e)
    if (a.defaultSize !== void 0) {
      t++;
      const s = Be(a.defaultSize);
      n += s, r[a.panelId] = s;
    } else
      r[a.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const a = Be((100 - n) / o);
    for (const s of e)
      s.defaultSize === void 0 && (r[s.panelId] = a);
  }
  return r;
}
function sv(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((l) => l.element === t);
  if (!r || !r.onResize)
    return;
  const o = Xt({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: Be(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function iv(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function lv({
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
        const y = f / 100 * n, b = Be(
          y / t * 100
        );
        i.set(d.id, b), o += b;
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
      u[d] = Be(
        f / a * c
      );
    }
  else {
    const d = Be(
      c / l.length
    );
    for (const f of l)
      u[f] = d;
  }
  return u;
}
function cv(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const zt = /* @__PURE__ */ new Map();
function uv(e) {
  let t = !0;
  Te(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((b) => {
    for (const p of b) {
      const { borderBoxSize: h, target: g } = p;
      if (g === e.element) {
        if (t) {
          const w = Xt({ group: e });
          if (w === 0)
            return;
          const v = Tt(e.id);
          if (!v)
            return;
          const k = Vr(e), S = v.defaultLayoutDeferred ? Ns(k) : v.layout, x = lv({
            group: e,
            nextGroupSize: w,
            prevGroupSize: v.groupSize,
            prevLayout: S
          }), T = _t({
            layout: x,
            panelConstraints: k
          });
          if (!v.defaultLayoutDeferred && Nt(v.layout, T) && iv(
            v.derivedPanelConstraints,
            k
          ) && v.groupSize === w)
            return;
          gt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: k,
            groupSize: w,
            layout: T,
            separatorToPanels: v.separatorToPanels
          });
        }
      } else
        sv(e, g, h);
    }
  });
  a.observe(e.element), e.panels.forEach((b) => {
    Te(
      !r.has(b.id),
      `Panel ids must be unique; id "${b.id}" was used more than once`
    ), r.add(b.id), b.onResize && a.observe(b.element);
  });
  const s = Xt({ group: e }), i = Vr(e), l = e.panels.map(({ id: b }) => b).join(",");
  let c = e.mutableState.defaultLayout;
  c && (cv(e.panels, c) || (c = void 0));
  const u = e.mutableState.layouts[l] ?? c ?? Ns(i), d = _t({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  zt.set(
    f,
    (zt.get(f) ?? 0) + 1
  );
  const y = /* @__PURE__ */ new Map();
  return $l(e).forEach((b) => {
    b.separator && y.set(b.separator, b.panels);
  }), gt(e, {
    defaultLayoutDeferred: s === 0,
    derivedPanelConstraints: i,
    groupSize: s,
    layout: d,
    separatorToPanels: y
  }), e.separators.forEach((b) => {
    Te(
      !o.has(b.id),
      `Separator ids must be unique; id "${b.id}" was used more than once`
    ), o.add(b.id), b.element.addEventListener("keydown", Ps);
  }), zt.get(f) === 1 && (f.addEventListener("contextmenu", vs, !0), f.addEventListener("dblclick", Es, !0), f.addEventListener("pointerdown", xs, !0), f.addEventListener("pointerleave", Ms), f.addEventListener("pointermove", Rs), f.addEventListener("pointerout", Is), f.addEventListener("pointerup", As, !0)), function() {
    t = !1, zt.set(
      f,
      Math.max(0, (zt.get(f) ?? 0) - 1)
    ), Yw(e), e.separators.forEach((b) => {
      b.element.removeEventListener("keydown", Ps);
    }), zt.get(f) || (f.removeEventListener(
      "contextmenu",
      vs,
      !0
    ), f.removeEventListener(
      "dblclick",
      Es,
      !0
    ), f.removeEventListener(
      "pointerdown",
      xs,
      !0
    ), f.removeEventListener("pointerleave", Ms), f.removeEventListener("pointermove", Rs), f.removeEventListener("pointerout", Is), f.removeEventListener("pointerup", As, !0)), a.disconnect();
  };
}
function dv() {
  const [e, t] = A({}), n = L(() => t({}), []);
  return [e, n];
}
function Uo(e) {
  const t = Xs();
  return `${e ?? t}`;
}
const Dt = typeof window < "u" ? De : D;
function gn(e) {
  const t = N(e);
  return Dt(() => {
    t.current = e;
  }, [e]), L(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function jo(...e) {
  return gn((t) => {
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
function Wo(e) {
  const t = N({ ...e });
  return Dt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const Vl = Yt(null);
function fv(e, t) {
  const n = N({
    getLayout: () => ({}),
    setLayout: Xw
  });
  no(t, () => n.current, []), Dt(() => {
    Object.assign(
      n.current,
      Kl({ groupId: e })
    );
  });
}
function Xl({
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
  ...y
}) {
  const b = N({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), p = gn((P) => {
    Nt(b.current.onLayoutChange, P) || (b.current.onLayoutChange = P, l == null || l(P));
  }), h = gn(
    (P, E) => {
      Nt(b.current.onLayoutChanged, P) || (b.current.onLayoutChanged = P, c == null || c(P, { isUserInteraction: E }));
    }
  ), g = Uo(i), w = N(null), [v, k] = dv(), S = N({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), x = jo(w, a);
  fv(g, s);
  const T = gn(
    (P, E) => {
      const I = At(), O = ws(P), _ = Tt(P);
      if (_) {
        let $ = !1;
        switch (I.state) {
          case "active": {
            $ = I.hitRegions.some(
              (q) => q.group === O
            );
            break;
          }
        }
        return {
          flexGrow: _.layout[E] ?? 1,
          pointerEvents: $ ? "none" : void 0
        };
      }
      if (n != null && n[E])
        return {
          flexGrow: n == null ? void 0 : n[E]
        };
    }
  ), R = Wo({
    defaultLayout: n,
    disableCursor: r
  }), M = j(
    () => ({
      get disableCursor() {
        return !!R.disableCursor;
      },
      getPanelStyles: T,
      id: g,
      orientation: u,
      registerPanel: (P) => {
        const E = S.current;
        return E.panels = Xr(u, [
          ...E.panels,
          P
        ]), k(), () => {
          E.panels = E.panels.filter(
            (I) => I !== P
          ), k();
        };
      },
      registerSeparator: (P) => {
        const E = S.current;
        return E.separators = Xr(u, [
          ...E.separators,
          P
        ]), k(), () => {
          E.separators = E.separators.filter(
            (I) => I !== P
          ), k();
        };
      },
      updatePanelProps: (P, { disabled: E }) => {
        const I = S.current.panels.find(
          ($) => $.id === P
        );
        I && (I.panelConstraints.disabled = E);
        const O = ws(g), _ = Tt(g);
        O && _ && gt(O, {
          ..._,
          derivedPanelConstraints: Vr(O)
        });
      },
      updateSeparatorProps: (P, {
        disabled: E,
        disableDoubleClick: I
      }) => {
        const O = S.current.separators.find(
          (_) => _.id === P
        );
        O && (O.disabled = E, O.disableDoubleClick = I);
      }
    }),
    [T, g, k, u, R]
  ), F = N(null);
  return Dt(() => {
    const P = w.current;
    if (P === null)
      return;
    const E = S.current;
    let I;
    if (R.defaultLayout !== void 0 && Object.keys(R.defaultLayout).length === E.panels.length) {
      I = {};
      for (const ae of E.panels) {
        const ne = R.defaultLayout[ae.id];
        ne !== void 0 && (I[ae.id] = ne);
      }
    }
    const O = {
      disabled: !!o,
      element: P,
      id: g,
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
    F.current = O;
    const _ = uv(O), { defaultLayoutDeferred: $, derivedPanelConstraints: q, layout: K } = Tt(O.id, !0);
    !$ && q.length > 0 && (p(K), h(K, !1));
    const X = Bo(g, (ae) => {
      const { defaultLayoutDeferred: ne, derivedPanelConstraints: J, layout: de } = ae.next;
      if (ne || J.length === 0)
        return;
      const W = O.panels.map(({ id: G }) => G).join(",");
      O.mutableState.layouts[W] = de, J.forEach((G) => {
        if (G.collapsible) {
          const { layout: ce } = ae.prev ?? {};
          if (ce) {
            const se = $e(
              G.collapsedSize,
              de[G.panelId]
            ), le = $e(
              G.collapsedSize,
              ce[G.panelId]
            );
            se && !le && (O.mutableState.expandedPanelSizes[G.panelId] = ce[G.panelId]);
          }
        }
      });
      const Y = At().state !== "active";
      p(de), Y && h(de, ae.isUserInteraction);
    });
    return () => {
      F.current = null, _(), X();
    };
  }, [
    o,
    g,
    h,
    p,
    u,
    v,
    R
  ]), D(() => {
    const P = F.current;
    P && (P.mutableState.defaultLayout = n, P.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ m(Vl.Provider, { value: M, children: /* @__PURE__ */ m(
    "div",
    {
      ...y,
      className: t,
      "data-group": !0,
      "data-testid": g,
      id: g,
      ref: x,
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
Xl.displayName = "Group";
function Ko() {
  const e = Et(Vl);
  return Te(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function hv(e, t) {
  const { id: n } = Ko(), r = N({
    collapse: gr,
    expand: gr,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: gr
  });
  no(t, () => r.current, []), Dt(() => {
    Object.assign(
      r.current,
      Wl({ groupId: n, panelId: e })
    );
  });
}
function Jr({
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
  style: y,
  ...b
}) {
  const p = !!l, h = Uo(l), g = Wo({
    disabled: a
  }), w = N(null), v = jo(w, s), {
    getPanelStyles: k,
    id: S,
    orientation: x,
    registerPanel: T,
    updatePanelProps: R
  } = Ko(), M = d !== null, F = gn(
    (O, _, $) => {
      d == null || d(O, l, $);
    }
  );
  Dt(() => {
    const O = w.current;
    if (O !== null) {
      const _ = {
        element: O,
        id: h,
        idIsStable: p,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: M ? F : void 0,
        panelConstraints: {
          groupResizeBehavior: i,
          collapsedSize: n,
          collapsible: r,
          defaultSize: o,
          disabled: g.disabled,
          maxSize: c,
          minSize: u
        }
      };
      return T(_);
    }
  }, [
    i,
    n,
    r,
    o,
    M,
    h,
    p,
    c,
    u,
    F,
    T,
    g
  ]), D(() => {
    R(h, { disabled: a });
  }, [a, h, R]), hv(h, f);
  const P = () => {
    const O = k(S, h);
    if (O)
      return JSON.stringify(O);
  }, E = Lt(
    (O) => Bo(S, O),
    P,
    P
  );
  let I;
  return E ? I = JSON.parse(E) : o !== void 0 ? I = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : I = { flexGrow: 1 }, /* @__PURE__ */ m(
    "div",
    {
      ...b,
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": h,
      id: h,
      ref: v,
      style: {
        ...mv,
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
            ...y,
            // Inform the browser that the library is handling touch events for this element
            // but still allow users to scroll content within panels in the non-resizing direction
            // NOTE This is not an inherited style
            // See github.com/bvaughn/react-resizable-panels/issues/662
            touchAction: x === "horizontal" ? "pan-y" : "pan-x"
          },
          children: e
        }
      )
    }
  );
}
Jr.displayName = "Panel";
const mv = {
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
function pv({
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
    a = _t({
      layout: Sn({
        delta: c - s,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = _t({
      layout: Sn({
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
function Jl({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const l = Uo(a), c = Wo({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = A({}), [f, y] = A("inactive"), [b, p] = A(!1), h = N(null), g = jo(h, o), {
    disableCursor: w,
    id: v,
    orientation: k,
    registerSeparator: S,
    updateSeparatorProps: x
  } = Ko(), T = k === "horizontal" ? "vertical" : "horizontal";
  Dt(() => {
    const F = h.current;
    if (F !== null) {
      const P = {
        disabled: c.disabled,
        disableDoubleClick: c.disableDoubleClick,
        element: F,
        id: l
      }, E = S(P), I = qw(
        (_) => {
          y(
            _.next.state !== "inactive" && _.next.hitRegions.some(
              ($) => $.separator === P
            ) ? _.next.state : "inactive"
          );
        }
      ), O = Bo(
        v,
        (_) => {
          const { derivedPanelConstraints: $, layout: q, separatorToPanels: K } = _.next, X = K.get(P);
          if (X) {
            const ae = X[0], ne = X.indexOf(ae);
            d(
              pv({
                layout: q,
                panelConstraints: $,
                panelId: ae.id,
                panelIndex: ne
              })
            );
          }
        }
      );
      return () => {
        I(), O(), E();
      };
    }
  }, [v, l, S, c]), D(() => {
    x(l, { disabled: n, disableDoubleClick: r });
  }, [n, r, l, x]);
  let R;
  n && !w && (R = "not-allowed");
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
      "data-testid": l,
      id: l,
      onBlur: () => p(!1),
      onFocus: () => p(!0),
      ref: g,
      role: "separator",
      style: {
        flexBasis: "auto",
        cursor: R,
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
Jl.displayName = "Separator";
const qo = 30, Vo = 65, Tn = 50, gv = 100 - Vo, yv = 100 - qo;
function bv(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(Vo, Math.max(qo, t)) : Tn;
}
function Xo(e) {
  return 100 - e;
}
function Bt(e) {
  return `${e}%`;
}
const Jo = "reader-document", En = "reader-assistant", Yl = "retainpdf.reader.ai-split-layout.v1", wv = {
  [Jo]: Xo(Tn),
  [En]: Tn
};
function Yo(e) {
  const t = bv(e == null ? void 0 : e[En]);
  return {
    [Jo]: Xo(t),
    [En]: t
  };
}
function vv() {
  try {
    const e = JSON.parse(localStorage.getItem(Yl) || "null");
    return Yo(e);
  } catch {
    return wv;
  }
}
function kv(e) {
  try {
    localStorage.setItem(Yl, JSON.stringify(Yo(e)));
  } catch {
  }
}
function yr(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = Yo(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[En]}vw`
  );
}
function Sv() {
  const e = N(null), [t] = A(vv);
  De(() => {
    const o = e.current;
    return yr(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = L((o) => {
    yr(e.current, o);
  }, []), r = L((o, a) => {
    yr(e.current, o), a.isUserInteraction && kv(o);
  }, []);
  return /* @__PURE__ */ C(
    Xl,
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
          Jr,
          {
            id: Jo,
            defaultSize: Bt(Xo(Tn)),
            minSize: Bt(gv),
            maxSize: Bt(yv)
          }
        ),
        /* @__PURE__ */ m(
          Jl,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ m("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ m(
          Jr,
          {
            id: En,
            defaultSize: Bt(Tn),
            minSize: Bt(qo),
            maxSize: Bt(Vo)
          }
        )
      ]
    }
  );
}
function Tv({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = A(!1);
  if (D(() => {
    !e && !t && o(!1);
  }, [e, t]), r || !e && !t)
    return null;
  const a = [
    e ? "译文区域" : "",
    t ? "阅读元数据" : ""
  ].filter(Boolean);
  return /* @__PURE__ */ C("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ C("span", { className: "reader-error-notice-text", children: [
      a.join("、"),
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
function Ev({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ m(Tv, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ C(Ee, { children: [
    e ? /* @__PURE__ */ m("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ C("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ m("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ m("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ m(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ C("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ m("span", { className: "reader-react-error-text", children: n }),
      s ? /* @__PURE__ */ m(Z, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: s, children: "重试" }) : null
    ] }) : null
  ] });
}
function Pv(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function xv() {
  const [e, t] = A(!1), n = Xs(), r = N(null), o = Mo(), a = j(() => [...qf, ...$p(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || Pv(i.target)) return;
      const l = i.key;
      if (l === "?" || l === "h" || l === "H" || l === "/") {
        if (l === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((c) => !c);
      }
    };
    return window.addEventListener("keydown", s), () => window.removeEventListener("keydown", s);
  }, []), /* @__PURE__ */ C("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
    /* @__PURE__ */ m(
      "button",
      {
        type: "button",
        className: `reader-react-hud-btn reader-react-shortcuts-btn${e ? " is-active" : ""}`,
        "aria-label": "快捷键说明",
        "aria-expanded": e,
        "aria-controls": n,
        title: "快捷键（H 或 ?）",
        onClick: () => t((s) => !s),
        children: /* @__PURE__ */ m(Yc, { ...Ie, "aria-hidden": !0 })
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
          /* @__PURE__ */ m("div", { className: "reader-react-shortcuts-body", children: a.map((s) => /* @__PURE__ */ C("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ m("h3", { children: s.title }),
            /* @__PURE__ */ m("ul", { children: s.items.map((i) => /* @__PURE__ */ C("li", { children: [
              /* @__PURE__ */ m("kbd", { children: i.keys }),
              /* @__PURE__ */ m("span", { children: i.desc })
            ] }, `${s.title}-${i.keys}`)) })
          ] }, s.title)) }),
          /* @__PURE__ */ m("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const Mv = ["source", "sideBySide", "translated"], Rv = { source: "", translated: "", sideBySide: "" };
function Iv(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = Un(e.sourceUrl), n = Un(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return hu({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function Av(e) {
  const [t, n] = A(() => /* @__PURE__ */ new Set()), r = j(
    () => e ? Iv(e) : Rv,
    [e]
  ), o = j(
    () => Mv.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = L(async (s) => {
    if (!e) return;
    const i = Un(r[s]);
    if (!(!i || t.has(s)))
      try {
        const l = e.jobId ? fu(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await mu(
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
        pu(c), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const Nv = {
  source: Zs,
  sideBySide: lo,
  translated: Qs
}, _v = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function Lv(e) {
  const t = ct(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = Av(n), i = N(null);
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
  }, []), /* @__PURE__ */ C("details", { ref: i, className: "reader-download-actions", children: [
    /* @__PURE__ */ C("summary", { className: "reader-download-trigger", "aria-label": "下载 PDF", title: "下载 PDF", children: [
      /* @__PURE__ */ m(Gc, { ...Ie, "aria-hidden": !0 }),
      /* @__PURE__ */ m("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ m("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((l) => {
      const c = vc[l], u = Un(r[l]), d = a.has(l), f = !!u && !d, y = f ? "" : kc(l, r), b = Nv[l];
      return /* @__PURE__ */ C(
        "button",
        {
          type: "button",
          id: `reader-download-${l}`,
          className: `reader-download-action${d ? " is-busy" : ""}`,
          disabled: !f,
          "aria-label": f ? `下载${c.label}` : y,
          onClick: () => {
            i.current && (i.current.open = !1), s(l);
          },
          children: [
            /* @__PURE__ */ m(b, { ...Ie, "aria-hidden": !0 }),
            /* @__PURE__ */ C("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ C("span", { className: "reader-download-action-label", children: [
                _v[l],
                " PDF"
              ] }),
              y ? /* @__PURE__ */ m("span", { className: "reader-download-action-reason", children: y }) : null
            ] })
          ]
        },
        l
      );
    }) })
  ] });
}
const Cv = "retainpdf:reader:bookmarks:v1:", $v = 200;
function Go() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Gl(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Cv}${t}` : "";
}
function Dv(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function yn(e, t = Go()) {
  const n = Gl(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = Dv(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const Yr = /* @__PURE__ */ new Set();
function Ov(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Yr.add(n), () => {
    Yr.delete(n);
  };
}
function Gr(e, t, n) {
  const r = Gl(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, $v);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Yr]) a(e);
  return o;
}
function Fv(e, t, n = "", { storage: r = Go(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = yn(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? Gr(e, a.filter((i) => i.page !== s), r) : Gr(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function zv(e, t, n = Go()) {
  return Gr(e, yn(e, n).filter((r) => r.page !== t), n);
}
function Bv(e, t) {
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
function Zl(e, t) {
  const [n, r] = A(() => yn(e));
  D(() => (r(yn(e)), Ov(e, () => r(yn(e)))), [e]);
  const o = L((s) => {
    r(Fv(e, s, Bv(t, s)));
  }, [e, t]), a = L((s) => r(zv(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
function Hv({ filled: e }) {
  return /* @__PURE__ */ m(Zc, { ...Ie, fill: e ? "currentColor" : "none", "aria-hidden": !0 });
}
function Uv({ scope: e, currentPage: t, numPages: n, regions: r }) {
  const { bookmarks: o, toggle: a } = Zl(e, r);
  if (!e || n <= 0) return null;
  const s = Math.min(Math.max(t, 1), n), i = o.some((l) => l.page === s);
  return /* @__PURE__ */ m("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ m(
    "button",
    {
      type: "button",
      className: `reader-react-hud-btn reader-bookmark-mark${i ? " is-marked" : ""}`,
      "aria-pressed": i,
      "aria-label": i ? `取消第 ${s} 页的书签` : `给第 ${s} 页加书签`,
      title: i ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => a(s),
      children: /* @__PURE__ */ m(Hv, { filled: i })
    }
  ) });
}
function jv(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function Wv(e) {
  var S;
  const t = ct(), n = Qn(), { mode: r = "compare", modeControls: o } = e, a = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? xn, s = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, l = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, c = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = (S = e.book) != null && S.on ? e.book : null, d = u ? Math.round(u.zoom * 100) : vd(a), f = u ? u.zoom > 0.86 : a > xi + 1e-3, y = u ? u.zoom < 3.99 : a < Jn - 1e-3, b = Ht(r, jt()), p = u ? "恢复整本刚好放下" : b >= Jn ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", [h, g] = A(!1), [w, v] = A(`${i}`);
  D(() => {
    h || v(`${Math.min(Math.max(i, 1), Math.max(l, 1))}`);
  }, [i, l, h]);
  const k = () => {
    if (g(!1), !c || l <= 0)
      return;
    const x = Number(`${w}`.trim());
    c(Fi(x, l));
  };
  return /* @__PURE__ */ C("footer", { className: "reader-bottombar", "data-reader-hud": "true", "data-reader-book-open": u ? "true" : void 0, children: [
    /* @__PURE__ */ C("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ m(
        Uv,
        {
          scope: e.bookmarkScope,
          currentPage: i,
          numPages: l,
          regions: t == null ? void 0 : t.regions
        }
      ) : null,
      e.leftSlot
    ] }),
    /* @__PURE__ */ C("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ m("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ C("div", { className: "reader-react-hud-group", "aria-label": "页码", children: [
        u ? /* @__PURE__ */ m(Z, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: "往前翻（←）", disabled: i <= 1, onClick: () => u.onTurn(-1), children: /* @__PURE__ */ m(ao, { ...Ie, "aria-hidden": !0 }) }) : null,
        h ? /* @__PURE__ */ C(
          "form",
          {
            className: "reader-react-hud-page-form",
            onSubmit: (x) => {
              x.preventDefault(), k();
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
                  value: w,
                  autoFocus: !0,
                  onChange: (x) => v(x.target.value.replace(/[^\d]/g, "")),
                  onBlur: k,
                  onKeyDown: (x) => {
                    x.key === "Escape" && (x.preventDefault(), g(!1), v(`${i}`));
                  }
                }
              ),
              /* @__PURE__ */ C("span", { className: "reader-react-hud-page-suffix", children: [
                "/ ",
                l || "—"
              ] })
            ]
          }
        ) : /* @__PURE__ */ m(
          "button",
          {
            type: "button",
            className: "reader-react-hud-page reader-react-hud-page-btn",
            "aria-label": l > 0 ? `跳转页码，当前第 ${i} 页，共 ${l} 页` : "页码",
            title: l > 0 ? "点击输入页码跳转" : void 0,
            disabled: !c || l <= 0,
            onClick: () => {
              !c || l <= 0 || (v(`${i}`), g(!0));
            },
            children: l > 0 ? `${Math.min(i, l)}${u && u.pageTo > i ? `–${u.pageTo}` : ""} / ${l}` : "—"
          }
        ),
        u ? /* @__PURE__ */ m(Z, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: "往后翻（→）", disabled: u.pageTo >= l, onClick: () => u.onTurn(1), children: /* @__PURE__ */ m(fo, { ...Ie, "aria-hidden": !0 }) }) : null
      ] }),
      u == null ? void 0 : u.tray,
      e.searchSlot ? /* @__PURE__ */ m("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      t != null && t.toggleDocDark || e.spread || e.book ? /* @__PURE__ */ C("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
        e.spread ? /* @__PURE__ */ m(
          Z,
          {
            className: "reader-react-hud-btn reader-react-hud-spread",
            "aria-pressed": e.spread.on && e.spread.available && !u ? "true" : "false",
            "aria-label": "双页",
            title: u ? "双页：换回上下滚，一行放两页（S）" : jv(e.spread),
            disabled: !e.spread.available,
            onClick: e.spread.onToggle,
            children: /* @__PURE__ */ m(lo, { ...Ie, "aria-hidden": !0 })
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
            children: /* @__PURE__ */ m(Qc, { ...Ie, "aria-hidden": !0 })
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
            children: /* @__PURE__ */ m(eu, { ...Ie, "aria-hidden": !0 })
          }
        ) : null
      ] }) : null,
      /* @__PURE__ */ C("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
        /* @__PURE__ */ m(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "缩小",
            disabled: !f,
            onClick: () => u ? u.onZoom(-1) : s(vn(a, -1)),
            children: /* @__PURE__ */ m(si, { ...Ie, "aria-hidden": !0 })
          }
        ),
        /* @__PURE__ */ C(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn reader-react-hud-zoom-label",
            "aria-label": `${d}%，点击${p}`,
            title: p,
            onClick: () => u ? u.onZoomReset() : s(b),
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
            disabled: !y,
            onClick: () => u ? u.onZoom(1) : s(vn(a, 1)),
            children: /* @__PURE__ */ m(ii, { ...Ie, "aria-hidden": !0 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ C("div", { className: "reader-bottombar-end", children: [
      e.toolsSlot,
      /* @__PURE__ */ m("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", children: /* @__PURE__ */ m(xv, {}) })
    ] })
  ] });
}
function _s(e) {
  var t, n;
  return Ni(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function Kv(e) {
  const [t, n] = A(() => ({
    scope: e,
    panel: _s(He(e))
  }));
  D(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: _s(He(e))
    });
  }, [e]), D(() => {
    t.scope === e && Zt(t.scope, {
      assistantPanel: t.panel,
      // 旧的自由两栏布局已经没有写入者了，恢复时只当迁移来源读一次。
      splitLayout: null
    });
  }, [t, e]);
  const r = L((o) => {
    n((a) => ({
      scope: a.scope,
      panel: typeof o == "function" ? o(a.panel) : o
    }));
  }, []);
  return { panel: t.panel, scope: t.scope, setPanel: r };
}
const Zr = "download-toast";
function qv({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const a = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ C("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ C("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ m("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ m("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ m("div", { className: "download-toast-track", children: /* @__PURE__ */ m("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${a}%` } }) }),
    /* @__PURE__ */ m("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function Vv(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: a = NaN,
    tone: s = "progress"
  } = e;
  if (!t) {
    Er.dismiss(Zr);
    return;
  }
  Er.custom(
    () => /* @__PURE__ */ m(qv, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: Zr, duration: 1 / 0 }
  );
}
function Xv() {
  const e = L((t) => {
    t && (t.setState = Vv, t.hide = () => Er.dismiss(Zr));
  }, []);
  return /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ m(Nc, { position: "bottom-right" }),
    /* @__PURE__ */ m("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Ls = { itemId: null, origin: null };
function Jv() {
  let e = Ls;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? Ls : { itemId: n, origin: r };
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
const Cs = ["ask"];
function Yv(e) {
  const t = (n) => {
    const r = Cs.indexOf(n.id);
    return r < 0 ? Cs.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
function Qr({
  place: e,
  active: t = null,
  extensions: n = tr,
  without: r,
  off: o
}) {
  const a = e === "side" ? Yv(n) : n, [s, i] = A(null), l = Mo(), c = (b) => {
    var p;
    return (((p = l.find((h) => h.id === b)) == null ? void 0 : p.contribution.toolbarItems) ?? []).filter((h) => (h.place ?? "side") === e && !(r != null && r.includes(h.key)));
  }, u = () => i(null), d = (() => {
    if (!s) return null;
    for (const { id: b } of a)
      for (const p of c(b)) {
        if (`${b}:${p.key}:popup` === s && p.popup) return p.popup(u);
        if (`${b}:${p.key}:dropdown` === s && p.dropdown) return p.dropdown(u);
      }
    return null;
  })(), f = N(null);
  D(() => {
    if (!s) return;
    const b = (h) => {
      var g;
      (g = f.current) != null && g.contains(h.target) || u();
    }, p = (h) => {
      h.key === "Escape" && u();
    };
    return document.addEventListener("pointerdown", b, !0), document.addEventListener("keydown", p), () => {
      document.removeEventListener("pointerdown", b, !0), document.removeEventListener("keydown", p);
    };
  }, [s]);
  const y = a.map((b) => {
    const p = c(b.id), h = e === "side" ? Oo([b]) : [];
    return !p.length && !h.length ? null : /* @__PURE__ */ C(Yn, { children: [
      p.map((g) => {
        const w = `${b.id}:${g.key}`, v = g.Icon;
        return /* @__PURE__ */ C("span", { className: "reader-bar-tool-group", "data-has-dropdown": g.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ m(
            Z,
            {
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": g.label,
              title: (o == null ? void 0 : o[g.key]) ?? (g.title || g.label),
              disabled: !!(o != null && o[g.key]),
              "aria-pressed": !!g.pressed || s === `${w}:popup`,
              "aria-expanded": g.popup ? s === `${w}:popup` : void 0,
              "data-bar-tool": g.key,
              onClick: () => {
                var k;
                if (g.popup) {
                  i((S) => S === `${w}:popup` ? null : `${w}:popup`);
                  return;
                }
                (k = g.onClick) == null || k.call(g), u();
              },
              children: e === "compare" ? /* @__PURE__ */ m(Wn, { ...Ea, "aria-hidden": !0 }) : g.mark ?? /* @__PURE__ */ m(v, { ...Ie, "aria-hidden": !0 })
            }
          ),
          g.dropdown ? /* @__PURE__ */ m(
            Z,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${g.label}：选项`,
              title: `${g.label}的选项`,
              "aria-expanded": s === `${w}:dropdown`,
              "data-bar-tool-caret": g.key,
              onClick: () => i((k) => k === `${w}:dropdown` ? null : `${w}:dropdown`),
              children: /* @__PURE__ */ m(Wn, { ...Ea, "aria-hidden": !0 })
            }
          ) : null
        ] }, w);
      }),
      h.length ? /* @__PURE__ */ m($w, { active: t, tabs: h }) : null
    ] }, b.id);
  }).filter(Boolean);
  return y.length ? /* @__PURE__ */ C("div", { className: `reader-bar-tools is-${e}`, ref: f, role: "group", "aria-label": e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    y,
    d ? /* @__PURE__ */ m("div", { className: "reader-bar-tools-popup", children: d }) : null
  ] }) : null;
}
const $s = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, Gv = [];
function Zv({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ C("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ C(Z, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ m(li, { ...Ie, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ m("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function Qv({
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
  visitedPane: u,
  issuesPane: d,
  issueCount: f = 0
}) {
  var R;
  const y = ((R = ct()) == null ? void 0 : R.regions) ?? Gv, b = j(() => wh(y, s), [y, s]), [p, h] = A(-1);
  D(() => h(-1), [s]);
  const g = N(null), w = N(null), v = N(n);
  v.current = n, D(() => {
    if (l) return;
    const M = (P) => {
      var I, O;
      const E = P.target;
      !E || (I = w.current) != null && I.contains(E) || (O = E.closest) != null && O.call(E, ".reader-finder-toggles, [data-finder-toggle]") || v.current();
    }, F = (P) => {
      P.key === "Escape" && v.current();
    };
    return document.addEventListener("pointerdown", M, !0), document.addEventListener("keydown", F), () => {
      document.removeEventListener("pointerdown", M, !0), document.removeEventListener("keydown", F);
    };
  }, [l]);
  const k = N(null);
  D(() => {
    var M;
    e === "search" && ((M = g.current) == null || M.focus());
  }, [e, i]), D(() => {
    var M, F, P;
    e === "search" && p >= 0 && ((P = (F = (M = k.current) == null ? void 0 : M.querySelector('[aria-current="true"]')) == null ? void 0 : F.scrollIntoView) == null || P.call(F, { block: "nearest" }));
  }, [e, p]);
  const S = (M) => {
    const F = b[M];
    F && (h(M), r(F.itemId));
  }, x = ["search", ...c ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], T = x.includes(e) ? e : "search";
  return /* @__PURE__ */ C("aside", { ref: w, className: "reader-finder", "data-finder-tab": T, "data-pinned": l ? "true" : void 0, "aria-label": `左栏：${$s[T]}`, children: [
    /* @__PURE__ */ C("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ m("div", { className: "reader-finder-tabs", role: "tablist", children: x.map((M) => /* @__PURE__ */ C(Z, { className: "reader-finder-tab", role: "tab", "aria-selected": T === M, onClick: () => t(M), children: [
        $s[M],
        M === "issues" && f ? /* @__PURE__ */ m("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, M)) }),
      /* @__PURE__ */ m(Z, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ m(yt, { size: 16, strokeWidth: 2.1, "aria-hidden": !0 }) })
    ] }),
    T === "bookmarks" ? c : T === "visited" ? u : T === "issues" ? d : null,
    T !== "search" ? null : /* @__PURE__ */ C(Ee, { children: [
      /* @__PURE__ */ C("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ m(
          ho,
          {
            ref: g,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (M) => a(M.target.value),
            onKeyDown: (M) => {
              Ji(M.nativeEvent) || (M.key === "Enter" ? (M.preventDefault(), S(vh(p, b.length, M.shiftKey))) : M.key === "Escape" && (M.preventDefault(), l ? M.currentTarget.blur() : n())), M.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ m("p", { className: "reader-finder-count", "aria-live": "polite", children: b.length === 0 ? "没有找到" : `${p >= 0 ? `第 ${p + 1} / ` : ""}${b.length >= 200 ? "200+ 处，只列前 200 处" : `${b.length} 处`}${p < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ m("ol", { ref: k, className: "reader-finder-list", children: b.map((M, F) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ C(Z, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": F === p ? "true" : void 0, onClick: () => S(F), children: [
        /* @__PURE__ */ C("span", { className: "reader-finder-entry-text", children: [
          M.snippet.slice(0, M.at),
          /* @__PURE__ */ m("mark", { children: M.snippet.slice(M.at, M.at + M.length) }),
          M.snippet.slice(M.at + M.length)
        ] }),
        /* @__PURE__ */ m("span", { className: "reader-finder-entry-page", children: M.page })
      ] }) }, M.itemId)) })
    ] })
  ] });
}
function Ql(e, t = []) {
  for (const n of e)
    t.push(n), Ql(n.children, t);
  return t;
}
const e0 = 24, sn = 28, Ds = 15;
function ec(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function t0(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: Ql(o.children).map((a) => ({ id: a.id, title: a.title, page: a.page, depth: a.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, a = n[n.length - 1];
    r.level > 1 && a ? a.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function n0(e, t) {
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
function r0(e, t) {
  const n = ec(e) > e0, r = Math.max(1, Math.ceil(e.length / sn)), o = [];
  if (e.forEach((i, l) => {
    const c = i.id === t.chapterId;
    if (!(l % r !== 0 && !c) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : c ? "chapter" : "" }), !(n && !c)))
      for (const u of i.children)
        u.depth > 2 && !c || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= sn) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(sn / 2)), o.length - sn);
  return o.slice(s, s + sn);
}
function o0(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
const a0 = [];
function Os({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a }) {
  var F, P;
  const s = ((F = ct()) == null ? void 0 : F.regions) ?? a0, i = ((P = Qn()) == null ? void 0 : P.currentPage) ?? 1, l = j(() => t0(e, gh(s)), [e, s]), c = j(() => n0(l, i), [l, i]), u = j(() => r0(l, c), [l, c]), d = ec(l), [f, y] = A(""), b = j(() => o0(l, f), [l, f]), [p, h] = A(() => /* @__PURE__ */ new Set()), g = N(null), w = N(!1), v = () => {
    c.chapterId && !p.has(c.chapterId) && h((E) => new Set(E).add(c.chapterId)), w.current = !0;
  };
  if (D(() => {
    (r || o) && v();
  }, [r, o]), De(() => {
    var E, I, O;
    w.current && (w.current = !1, (O = (I = (E = g.current) == null ? void 0 : E.querySelector('[aria-current="location"]')) == null ? void 0 : I.scrollIntoView) == null || O.call(I, { block: "center" }));
  }), !l.length) return null;
  const k = (E) => h((I) => {
    const O = new Set(I);
    return O.has(E) ? O.delete(E) : O.add(E), O;
  }), S = (E, I) => {
    h((O) => O.has(I) ? O : new Set(O).add(I)), E.itemId ? n(E.itemId) : E.page !== null && t(E.page);
  }, x = !!f.trim(), T = (E, I) => /* @__PURE__ */ C(
    Z,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(E.depth, 3),
      "aria-current": E.id === c.nodeId ? "location" : void 0,
      disabled: !E.itemId && E.page === null,
      title: E.page === null ? "这条书签没有指到页" : `${E.title}（第 ${E.page} 页）`,
      onClick: () => S(E, I),
      children: [
        /* @__PURE__ */ m("span", { className: "reader-toc-title", children: E.title }),
        E.page !== null ? /* @__PURE__ */ C("span", { className: "reader-toc-page", children: [
          "p.",
          E.page
        ] }) : null
      ]
    }
  ), R = r ? "取消固定" : "固定在左边", M = /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ C("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ m("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ m(Z, { className: "reader-toc-pin", "aria-label": R, title: R, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ m(tu, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ m(Gs, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) })
    ] }),
    d > Ds ? /* @__PURE__ */ C("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ m(li, { size: 13, "aria-hidden": !0 }),
      /* @__PURE__ */ m(
        ho,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: f,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (E) => y(E.target.value),
          onKeyDown: (E) => {
            E.stopPropagation(), E.key === "Escape" && (f ? y("") : (E.currentTarget.blur(), r && !o && (a == null || a(!1))));
          }
        }
      ),
      f ? /* @__PURE__ */ m(Z, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => y(""), children: /* @__PURE__ */ m(yt, { size: 12, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ m("div", { className: "reader-toc-list", ref: g, children: b.length ? b.map((E) => {
      const I = x || p.has(E.id);
      return /* @__PURE__ */ C("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ C("div", { className: "reader-toc-chapter-row", children: [
          E.children.length ? /* @__PURE__ */ m(
            Z,
            {
              className: "reader-toc-caret",
              "aria-expanded": I,
              "aria-label": `${I ? "收起" : "展开"}「${E.title}」`,
              onClick: () => k(E.id),
              children: I ? /* @__PURE__ */ m(Wn, { size: 12, "aria-hidden": !0 }) : /* @__PURE__ */ m(fo, { size: 12, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ m("span", { className: "reader-toc-caret-space" }),
          T(E, E.id)
        ] }),
        I ? E.children.map((O) => /* @__PURE__ */ m("div", { children: T(O, E.id) }, O.id)) : null
      ] }, E.id);
    }) : /* @__PURE__ */ m("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ m("nav", { className: "reader-toc-dock", "aria-label": "目录", children: M }) : /* @__PURE__ */ C(
    "nav",
    {
      className: "reader-toc-minimap",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : v,
      onKeyDown: (E) => {
        r && E.key === "Escape" && (a == null || a(!1));
      },
      onFocus: (E) => {
        !r && !E.currentTarget.contains(E.relatedTarget) && v();
      },
      children: [
        /* @__PURE__ */ m("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((E) => /* @__PURE__ */ m("span", { className: "reader-toc-bar", "data-kind": E.kind, "data-state": E.state || void 0, "aria-hidden": !0 }, E.id)) }),
        /* @__PURE__ */ m("div", { className: "reader-toc-card", "data-compact": d <= Ds ? "true" : void 0, children: M })
      ]
    }
  );
}
function s0({ active: e }) {
  return /* @__PURE__ */ C("div", { className: "reader-side-rail", role: "toolbar", "aria-orientation": "vertical", "aria-label": "面板和下载", children: [
    /* @__PURE__ */ m(Qr, { place: "side", active: e }),
    /* @__PURE__ */ m("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ m(Lv, {})
  ] });
}
function i0(e) {
  const [t, n] = A([]);
  return D(() => {
    n((s) => s.length ? [] : s);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = Qe().loadIssues;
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
function l0(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const c0 = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, u0 = ["failed", "content", "layout"];
function d0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function f0(e, t, n) {
  const r = i0(e), [o, a] = A(-1);
  D(() => a(-1), [r]);
  const s = L((l) => {
    const c = r[l];
    !c || !n || (a(l), n(c.readerItemId));
  }, [r, n]), i = N({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, D(() => {
    const l = (c) => {
      if (c.key.toLowerCase() !== "n" || c.metaKey || c.ctrlKey || c.altKey || d0(c.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: y } = i.current, b = l0(u, d, f, c.shiftKey);
      b < 0 || (c.preventDefault(), y(b));
    };
    return document.addEventListener("keydown", l), () => document.removeEventListener("keydown", l);
  }, []), { issues: r, last: o, goTo: s };
}
function h0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function m0(e) {
  var r, o;
  if (e.shiftKey || h0(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Ei}`)) && !kn(t)) return null;
  const n = Number((o = (r = _o(e).target) == null ? void 0 : r.closest(`[${xe}]`)) == null ? void 0 : o.getAttribute(xe)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function p0({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = N(null);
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
  const a = 380, s = Math.max(8, Math.min(e.x, (globalThis.innerWidth || a) - a - 8)), i = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (n.length ? 40 : 0)));
  return /* @__PURE__ */ C("div", { ref: o, className: "reader-ink-menu", style: { left: s, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ m("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((l) => /* @__PURE__ */ C(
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
          l.hint ? /* @__PURE__ */ m("kbd", { children: l.hint }) : null
        ]
      },
      l.key
    )) }) : null,
    r.map((l) => /* @__PURE__ */ m(Yn, { children: l.render({ page: e.page, close: t }) }, l.id))
  ] });
}
function g0({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ m("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ C("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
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
const tc = "retainpdf:reader:doc-theme:v1", Fs = "data-reader-doc";
function nc() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function y0(e = nc()) {
  try {
    return (e == null ? void 0 : e.getItem(tc)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function b0(e, t = nc()) {
  try {
    t == null || t.setItem(tc, e);
  } catch {
  }
}
function zs(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(Fs, "dark") : t.removeAttribute(Fs));
}
function w0() {
  const [e, t] = A(() => y0());
  D(() => {
    zs(e);
  }, [e]), D(() => () => zs("light"), []);
  const n = L(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return b0(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function v0({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = Zl(e, t);
  return a.length ? /* @__PURE__ */ m("ol", { className: "reader-finder-list reader-bookmark-list", children: a.map((i) => /* @__PURE__ */ C("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ C(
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
    /* @__PURE__ */ m(Z, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => s(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ m("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function k0({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ C("div", { className: "reader-issues", children: [
    /* @__PURE__ */ m("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    u0.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ C("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ C("h4", { children: [
          c0[o],
          /* @__PURE__ */ m("span", { children: a.length })
        ] }),
        /* @__PURE__ */ m("ol", { children: a.map(({ issue: s, index: i }) => /* @__PURE__ */ m("li", { children: /* @__PURE__ */ C(Z, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ m("span", { className: "reader-issues-title", children: s.title }),
          /* @__PURE__ */ C("span", { className: "reader-issues-page", children: [
            "第 ",
            s.page,
            " 页"
          ] }),
          s.detail ? /* @__PURE__ */ m("span", { className: "reader-issues-detail", children: s.detail }) : null
        ] }) }, `${s.kind}:${s.readerItemId}`)) })
      ] }, o) : null;
    })
  ] });
}
function S0(e, t) {
  let n = "";
  const r = (o) => {
    for (const a of o)
      a.page != null && a.page <= t && (n = a.title), r(a.children);
  };
  return r(e), n;
}
function T0(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function E0({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ C("div", { className: "reader-visited", children: [
    /* @__PURE__ */ m("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ m("ol", { className: "reader-finder-list reader-visited-list", children: e.map((a) => {
      const s = S0(t, a.page);
      return /* @__PURE__ */ m("li", { className: a.page === n ? "is-current" : "", children: /* @__PURE__ */ C(
        Z,
        {
          className: "reader-finder-entry reader-visited-entry",
          "data-reader-peek": "",
          "aria-current": a.page === n ? "location" : void 0,
          onClick: () => r(a),
          children: [
            /* @__PURE__ */ C("span", { className: "reader-finder-entry-text", children: [
              s || `第 ${a.page} 页`,
              /* @__PURE__ */ C("span", { className: "reader-visited-meta", children: [
                a.source === "跳走前" ? "跳走前在读" : `从${a.source}`,
                " · ",
                T0(a.at, o)
              ] })
            ] }),
            /* @__PURE__ */ m("span", { className: "reader-finder-entry-page", children: a.page })
          ]
        }
      ) }, `${a.page}:${a.at}`);
    }) })
  ] });
}
function P0({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: a, setFinder: s, findQuery: i, setFindQuery: l, findTerm: c, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: y } = e, b = ct(), p = Qn(), h = (p == null ? void 0 : p.currentPage) ?? 1, g = n.issues.length;
  return /* @__PURE__ */ m(Ee, { children: a ? /* @__PURE__ */ m(
    Qv,
    {
      tab: a,
      onTab: s,
      onClose: () => s(null),
      onJump: d,
      query: i,
      onQuery: l,
      term: c,
      focusSignal: u,
      pinned: y,
      bookmarkPane: t ? /* @__PURE__ */ m(
        v0,
        {
          scope: t,
          regions: b == null ? void 0 : b.regions,
          currentPage: h,
          numPages: (p == null ? void 0 : p.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ m(
        E0,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: h,
          onVisit: (w) => {
            r.mark("去过"), r.restore(w);
          }
        }
      ) : void 0,
      issuesPane: g ? /* @__PURE__ */ m(k0, { nav: n }) : void 0,
      issueCount: g
    }
  ) : null });
}
function x0({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ m(Ee, { children: n ? /* @__PURE__ */ m(
    Jb,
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
function M0(e) {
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
const R0 = 720;
function I0(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= R0;
}
function A0(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function N0(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = A(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = M0({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), l = Nf({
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
  const d = N(null);
  return D(() => {
    d.current !== e.viewStateKey && Cf({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: c,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, c]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: l, sourceViewOnly: c, visiblePdfMode: u };
}
function _0(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = _f(e.liveTranslation), i = L(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [l, c] = A(null);
  D(() => {
    a === "compare" && e.session.jobTerminal && c(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = l !== e.viewStateKey && $f({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: a
  }), d = j(() => r.sourcePaneToggle ? /* @__PURE__ */ m(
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
function L0() {
  const [e] = A(Rp), t = Fp(e), n = Lp(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function C0(e, t, n) {
  const r = N(e);
  D(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function $0(e, t, {
  translationVersions: n,
  bookmarks: r,
  regionHover: o,
  assistantPanel: a,
  closeAssistant: s,
  openAssistant: i,
  visiblePdfMode: l,
  changeWorkspace: c,
  jumpToBlockIn: u,
  zoomDocuments: d,
  editBlock: f,
  translatedPane: y,
  panelHost: b = null,
  goToPage: p
}) {
  const { session: h, panes: g } = e, w = N(e.currentPage);
  w.current = e.currentPage;
  const v = L(() => w.current, []), k = j(() => ({
    documentId: h.documentId || "",
    jobId: h.jobId,
    title: h.title || "",
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: h.regions,
    metadata: h.readerMetadata,
    bookmarks: r,
    pageCount: g.hudNumPages || 0,
    resetKey: e.viewStateKey,
    hoveredItemId: () => o.get().itemId,
    goToPage: p ?? e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: a,
    closePanel: s,
    openPanel: i,
    panelHost: b,
    visibleMode: l,
    setWorkspace: c,
    jumpToBlock: u,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: d,
    editBlock: f,
    currentPage: v,
    translatedPane: y
  }), [
    h.documentId,
    h.jobId,
    h.title,
    n,
    h.regions,
    h.readerMetadata,
    r,
    g.hudNumPages,
    e.viewStateKey,
    o,
    e.goToPage,
    p,
    e.sourceOnly,
    e.liveTranslationAvailable,
    a,
    s,
    i,
    l,
    c,
    u,
    e.shell.shellEl,
    e.panes.primaryPane,
    d,
    f,
    b,
    y
  ]), { contributionStore: S, contributions: x, reserveRight: T } = t, R = j(() => Ip(x), [x]), M = j(() => Cp(x), [x]), F = j(() => _p(x), [x]), P = j(() => Ap(x), [x]), E = Np(x);
  return { readerApi: k, contributionStore: S, contributions: x, pageLayers: R, compareVersion: M, textMarks: F, menuSections: P, pointerTakenId: E, reserveRight: T };
}
function D0() {
  try {
    return Qe().translationEdit ?? null;
  } catch {
    return null;
  }
}
const O0 = "这本书正在处理（翻译或排版），处理完才能改。", F0 = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function z0({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = D0(), s = `${e || ""}`.trim(), i = !!(a && s && r), l = Th(s), c = !t || wn(t), u = Ih(n), [d, f] = A(""), [y, b] = A(null), [p, h] = A(() => /* @__PURE__ */ new Map()), [g, w] = A(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [v, k] = A(() => /* @__PURE__ */ new Map()), [S, x] = A({ phase: "idle" }), T = N({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  D(() => {
    b(null), T.drafts.clear(), T.generation.current = null, k(/* @__PURE__ */ new Map()), x({ phase: "idle" });
  }, [s]), D(() => {
    if (f(""), !i || l || !a) return;
    let _ = !1;
    return a.resolveOwnerJobId(s).then(($) => {
      _ || f(`${$ || s}`.trim() || s);
    }).catch(() => {
      _ || f(s);
    }), () => {
      _ = !0;
    };
  }, [i, l, a, s]), D(() => {
    if (h(/* @__PURE__ */ new Map()), !a || !d || !u || !c) return;
    let _ = !1;
    return a.fetchRevisions(d).then(($) => {
      _ || h(Ah($, u));
    }).catch(() => {
    }), () => {
      _ = !0;
    };
  }, [a, d, u, c]);
  const R = S.phase === "running" && S.seenActive;
  D(() => {
    if (S.phase === "running") {
      if (!c) {
        R || x({ phase: "running", seenActive: !0 });
        return;
      }
      R && x(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [S.phase, R, c, t]);
  const M = j(() => {
    const _ = new Map(p);
    if (g.renderedAt === u)
      for (const [$, q] of g.edits) _.set($, q);
    return _;
  }, [p, g, u]), F = L((_) => {
    const $ = `${_ || ""}`.trim();
    $ && b({ itemId: $, page: Eh($) });
  }, []), P = L(() => b(null), []), E = L((_, $) => {
    w((q) => {
      const K = new Map(q.renderedAt === u ? q.edits : []);
      return K.set(_, $), { renderedAt: u, edits: K };
    }), k((q) => new Map(q).set(_, (q.get(_) || 0) + 1));
  }, [u]), I = L(async () => {
    if (!(!a || !s || S.phase === "submitting" || S.phase === "running")) {
      x({ phase: "submitting" });
      try {
        await a.rerender(s), x({ phase: "running", seenActive: !1 }), await o();
      } catch (_) {
        x({ phase: "failed", message: (_ == null ? void 0 : _.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, S.phase, o]), O = l ? F0 : !c || S.phase === "running" || S.phase === "submitting" ? O0 : "";
  return j(() => ({
    available: i,
    blockedReason: O,
    port: a,
    ownerJobId: d,
    target: y,
    select: F,
    close: P,
    memory: T,
    pendingEdits: M,
    savedCounts: v,
    markSaved: E,
    rerender: S,
    startRerender: I
  }), [i, O, a, d, y, F, P, T, M, v, E, S, I]);
}
function B0(e, t) {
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
function H0(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = z0({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, l = r.regions, c = a.memory.drafts, u = L((f, y) => {
    Ki(l, f) && (t === "source" && i("compare"), y != null && y.trim() && c.set(f, y), s(f));
  }, [l, s, t, i, c]);
  B0(a.available ? u : null, n);
  const d = j(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [y, b] of a.savedCounts) f.set(y, (f.get(y) || 0) + b);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const U0 = "reader-finder-input";
function j0(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function W0(e, t = typeof window > "u" ? null : window) {
  D(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!j0(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(U0) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const rc = "retainpdf.reader.sidebar.v1", K0 = ["search", "bookmarks", "visited", "issues"], q0 = 900;
function V0() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(rc)) || "{}");
    return { tab: K0.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function X0(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(rc, JSON.stringify(e));
  } catch {
  }
}
function J0() {
  const e = `(min-width: ${q0}px)`, [t, n] = A(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function Y0(e, t) {
  const [n] = A(V0), [r, o] = A(null), [a, s] = A(n.tab), l = J0(), c = L((x) => {
    o(x), x && s(x);
  }, []);
  D(() => {
    X0({ tab: r || a });
  }, [r, a]);
  const u = L(() => o((x) => x ? null : a), [a]), d = L((x) => {
    o((T) => T === x ? null : x), s(x);
  }, []), [f, y] = A(""), [b, p] = A("");
  D(() => {
    const x = f.replace(/\s+/gu, " ").trim(), T = window.setTimeout(() => p(x), x ? 150 : 0);
    return () => window.clearTimeout(T);
  }, [f]);
  const [h, g] = A(0), w = L(() => {
    c("search"), g((x) => x + 1);
  }, [c]);
  W0(w);
  const v = L(() => {
    l || o(null);
  }, [l]), k = L((x) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: x }), v();
  }, [e.jumpToAnchor, v, t]), S = L((x) => {
    t == null || t("书签"), e.goToPage(x), v();
  }, [e.goToPage, v, t]);
  return {
    finder: r,
    setFinder: c,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: l,
    findQuery: f,
    setFindQuery: y,
    findTerm: b,
    findFocus: h,
    jumpFromFinder: k,
    jumpToPageFromFinder: S
  };
}
const G0 = 1500, Z0 = 30, Q0 = 450, Bs = { back: [], forward: [], visited: [] };
function oc(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, Z0);
}
function ek(e, t, n) {
  const r = oc(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function tk(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: a, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: a }
  };
}
function nk(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function rk({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = A(Bs), a = N({ shellEl: e, pane: t, history: r });
  a.current = { shellEl: e, pane: t, history: r };
  const s = N(0), i = N(0), l = N(null);
  D(() => {
    o(Bs), s.current = 0;
  }, [n]), D(() => () => {
    l.current != null && window.clearTimeout(l.current);
  }, []);
  const c = L(() => Wt(a.current.shellEl, a.current.pane), []), u = L((p) => Rt(a.current.shellEl, p, "auto", a.current.pane), []), d = L((p) => {
    if (i.current) return;
    const h = c();
    if (!h) return;
    const g = Date.now(), w = g - s.current < G0;
    s.current = g, o((v) => ek(v, { ...h, at: g, source: "跳走前" }, w)), l.current != null && window.clearTimeout(l.current), l.current = window.setTimeout(() => {
      l.current = null;
      const v = c();
      v && !i.current && o((k) => ({ ...k, visited: oc(k.visited, { ...v, at: Date.now(), source: p }) }));
    }, Q0);
  }, [c]), f = L((p, h) => (...g) => {
    d(p), h(...g);
  }, [d]), y = L((p) => {
    const h = c();
    if (!h) return !1;
    const g = tk(a.current.history, { ...h, at: Date.now(), source: "跳走前" }, p);
    return !g || !u(g.to) ? !1 : (s.current = 0, o(g.history), !0);
  }, [c, u]);
  D(() => {
    const p = (h) => {
      !h.altKey || h.metaKey || h.ctrlKey || h.shiftKey || h.defaultPrevented || h.key !== "ArrowLeft" && h.key !== "ArrowRight" || nk(h.target) || y(h.key === "ArrowLeft" ? "back" : "forward") && h.preventDefault();
    };
    return window.addEventListener("keydown", p), () => window.removeEventListener("keydown", p);
  }, [y]);
  const b = L(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: y, here: c, restore: u, pause: b };
}
const ok = 250, ak = 6, sk = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function ik(e) {
  const [t, n] = A(null), r = N(e);
  return r.current = e, D(() => {
    let o = null, a = null, s = null, i = !1, l = null;
    const c = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (c(), a = null, !s) return;
      const { from: h, release: g } = s;
      s = null;
      let w = 0;
      const v = () => {
        if (!r.current.restore(h) && w < 6) {
          w += 1, requestAnimationFrame(v);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(h), g();
        });
      };
      v(), n(null), i = !0, l != null && window.clearTimeout(l), l = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (h) => {
      var w, v;
      if (h.button !== 0 || h.pointerType === "touch" || h.metaKey || h.ctrlKey || h.shiftKey || h.altKey) return;
      const g = (v = (w = h.target) == null ? void 0 : w.closest) == null ? void 0 : v.call(w, sk);
      g && (g.classList.contains("reader-xref") && h.preventDefault(), a = { x: h.clientX, y: h.clientY, target: g }, c(), o = window.setTimeout(() => {
        var x, T;
        o = null;
        const k = r.current.here();
        if (!a || !k) return;
        const S = r.current.pause();
        s = { from: k, release: S }, n(k.page), (T = (x = window.getSelection) == null ? void 0 : x.call(window)) == null || T.removeAllRanges(), a.target.click();
      }, ok));
    }, f = (h) => {
      !a || s || Math.hypot(h.clientX - a.x, h.clientY - a.y) > ak && (c(), a = null);
    }, y = () => {
      s ? u() : (c(), a = null);
    }, b = (h) => {
      i && (i = !1, h.preventDefault(), h.stopPropagation());
    }, p = (h) => {
      h.key === "Escape" && s && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", y, !0), window.addEventListener("pointercancel", y, !0), window.addEventListener("blur", y), window.addEventListener("click", b, !0), window.addEventListener("keydown", p, !0), () => {
      c(), l != null && window.clearTimeout(l), s == null || s.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", y, !0), window.removeEventListener("pointercancel", y, !0), window.removeEventListener("blur", y), window.removeEventListener("click", b, !0), window.removeEventListener("keydown", p, !0);
    };
  }, []), { peekingFrom: t };
}
function lk({ page: e }) {
  return e ? /* @__PURE__ */ C("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function ck(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Ri(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function uk(e, t) {
  return t === null || e !== t;
}
function dk(e, t) {
  const { boot: n } = e, r = N(null), o = N(null);
  D(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = He(e.viewStateKey), s = ck({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: jt()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      uk(e.mode, o.current) && (o.current = null, Zt(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const fk = [];
function hk(e) {
  const { sessionFiles: t } = e, [n, r] = A({}), o = N({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = L((h, g) => {
    r((w) => ({ ...w, [g]: { url: o.current[g], nodes: h } }));
  }, []), s = j(() => {
    const h = n.source;
    if (h && h.url === t.sourceUrl && h.nodes.length) return h.nodes;
    const g = n.translated;
    return g && g.url === t.translatedUrl && g.nodes.length ? g.nodes : fk;
  }, [n, t.sourceUrl, t.translatedUrl]), i = N({}), [l, c] = A(0), u = L((h, g) => {
    i.current[g] = { url: o.current[g], pdf: h }, c((w) => w + 1);
  }, []), [d, f] = A(null), y = L((h) => f(h), []), b = L(() => f(null), []);
  D(() => f(null), [e.viewStateKey]);
  const p = j(() => {
    const h = (g, w) => {
      const v = i.current[g];
      return v && v.url === w ? v.pdf : null;
    };
    return { source: h("source", t.sourceUrl), translated: h("translated", t.translatedUrl) };
  }, [l, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: y, closeZoom: b, zoomDocuments: p };
}
function ac(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function eo(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = ac(e, t), r.fillRect(0, 0, 1, 1);
  const [o, a, s] = r.getImageData(0, 0, 1, 1).data;
  return [o, a, s];
}
function sc() {
  const e = Mo();
  return j(() => {
    var n, r;
    const t = e.flatMap(({ contribution: o }) => o.book ?? []);
    return {
      ink: ((n = t.find((o) => o.ink)) == null ? void 0 : n.ink) ?? null,
      marker: ((r = t.find((o) => o.marker)) == null ? void 0 : r.marker) ?? null,
      paint: (o, a) => t.flatMap((s) => {
        var i;
        return [...((i = s.paint) == null ? void 0 : i.call(s, o, a)) ?? []];
      })
    };
  }, [e]);
}
const mk = [
  { tool: "pen", picture: "pen", label: "钢笔", title: "钢笔" },
  { tool: "pencil", picture: "pencil", label: "铅笔", title: "铅笔" },
  { tool: "highlighter", picture: "marker", label: "荧光笔", title: "荧光笔：顺着字划就是高亮，空白处随手画" },
  { tool: "eraser", picture: "eraser", label: "橡皮", title: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" }
];
function pk({ picture: e, color: t }) {
  const n = N(null);
  return D(() => {
    const r = n.current;
    r && import("./tool-pictures-CG1qoYVo.js").then(({ drawTool: o }) => o(r, e, eo(t, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ m("canvas", { ref: n, "aria-hidden": !0 });
}
function gk({ history: e, desk: t, lit: n, onLamp: r }) {
  const { ink: o } = sc();
  return o ? /* @__PURE__ */ m(Ee, { children: /* @__PURE__ */ C("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    (t ? [] : mk).map(({ tool: a, picture: s, label: i, title: l }) => /* @__PURE__ */ C("span", { className: "reader-book-tool-slot", children: [
      /* @__PURE__ */ m(
        Z,
        {
          className: "reader-book-tool",
          "aria-label": i,
          title: l,
          "aria-pressed": o.tool === a,
          "data-book-tool": a,
          onClick: () => o.setTool(o.tool === a ? null : a),
          children: /* @__PURE__ */ m(pk, { picture: s, color: a === "pen" ? `var(--${o.color})` : a === "pencil" ? "#303034" : "#f4e400" })
        }
      ),
      a === "pen" && o.tool === "pen" ? /* @__PURE__ */ m("span", { className: "reader-book-inks", role: "group", "aria-label": "钢笔颜色", children: $o.map((c) => /* @__PURE__ */ m(
        Z,
        {
          className: "reader-book-ink",
          "aria-label": `${c.label}色`,
          title: `${c.label}色`,
          "aria-pressed": o.color === c.key,
          style: { color: `var(--${c.key})` },
          onClick: () => o.setColor(c.key),
          children: /* @__PURE__ */ m("span", { "aria-hidden": !0 })
        },
        c.key
      )) }) : null
    ] }, a)),
    /* @__PURE__ */ m(Z, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ m(ai, { ...Ie, "aria-hidden": !0 }) }),
    /* @__PURE__ */ m(Z, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ m(nu, { ...Ie, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ m(Z, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ m(ru, { ...Ie, "aria-hidden": !0 }) })
  ] }) }) : null;
}
const yk = 5, br = [
  { key: "cup", thing: "cup", label: "笔筒", title: "笔筒：按住能挪" },
  { key: "lamp", thing: "lamp", label: "台灯", title: "" },
  { key: "shade", thing: "lamp", label: "", title: "" },
  { key: "eraser", thing: "eraser", label: "橡皮", title: "橡皮：擦笔迹和高亮（写了批注的高亮不擦），按住能挪" },
  { key: "pencil", thing: "cup", label: "铅笔", title: "铅笔" },
  { key: "accent", thing: "cup", label: "墨色钢笔", title: "墨色钢笔" },
  { key: "highlighter", thing: "cup", label: "荧光笔", title: "荧光笔：顺着字划就是高亮，空白处随手画" },
  { key: "danger", thing: "cup", label: "红色钢笔", title: "红色钢笔" },
  { key: "ok", thing: "cup", label: "绿色钢笔", title: "绿色钢笔" }
], to = ["danger", "accent", "ok"];
function bk(e) {
  return e != null && e.tool ? e.tool === "pen" ? to.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function wk({ stage: e, ink: t, lit: n, onLamp: r, frame: o }) {
  const a = N(null), s = N(null), i = bk(t);
  D(() => {
    const h = () => {
      var w, v;
      const g = new Map((((w = e.current) == null ? void 0 : w.desk.spots()) ?? []).map((k) => [k.key, k]));
      for (const k of ((v = a.current) == null ? void 0 : v.querySelectorAll("[data-desk]")) ?? []) {
        const S = g.get(k.dataset.desk ?? "");
        if (k.hidden = !S, !S) continue;
        const x = `translate(${(S.x - S.w / 2).toFixed(1)}px, ${(S.y - S.h / 2).toFixed(1)}px) rotate(${S.turn.toFixed(3)}rad)`;
        k.style.transform !== x && Object.assign(k.style, { transform: x, width: `${S.w.toFixed(1)}px`, height: `${S.h.toFixed(1)}px` });
      }
    };
    return o.current = h, h(), () => {
      o.current = null;
    };
  }, [o, e]), D(() => {
    var h, g;
    (h = e.current) == null || h.desk.hold(i), (t == null ? void 0 : t.tool) === "pen" && i !== t.color && ((g = e.current) != null && g.desk.on) && t.setColor("danger");
  }, [e, i, t]), D(() => {
    const h = () => {
      var x;
      const w = a.current;
      if (!w) return;
      const [v, k, S] = eo("var(--bg)", w);
      (x = e.current) == null || x.desk.dress(Object.fromEntries(to.map((T) => [T, eo(`var(--${T})`, w)])), v + k + S < 300);
    };
    h();
    const g = new MutationObserver(h);
    return g.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), () => g.disconnect();
  }, [e]);
  const l = (h) => {
    if (h === "lamp" || h === "shade") {
      r();
      return;
    }
    t && (h === "cup" || h === i ? t.setTool(null) : to.includes(h) ? (t.setColor(h), t.setTool("pen")) : t.setTool(h));
  }, c = (h) => {
    const g = a.current.getBoundingClientRect();
    return [h.clientX - g.left, h.clientY - g.top];
  }, u = (h) => (g) => {
    var x;
    const w = (x = e.current) == null ? void 0 : x.desk;
    if (g.button > 0 || !w) return;
    g.currentTarget.setPointerCapture(g.pointerId);
    const [v, k] = c(g), S = w.footOf(h);
    s.current = { thing: h, x: v, y: k, dx: S[0] - v, dy: S[1] - k, moved: !1 };
  }, d = (h) => {
    var k, S, x;
    const g = s.current, [w, v] = c(h);
    if (!g || !h.buttons) {
      const T = b(h.currentTarget.dataset.desk ?? "", [w, v]);
      h.currentTarget.title = p(T), (k = e.current) == null || k.desk.hover(T);
      return;
    }
    !g.moved && Math.hypot(w - g.x, v - g.y) < yk || (g.moved = !0, (S = a.current) == null || S.setAttribute("data-dragging", "true"), (x = e.current) == null || x.desk.drag(g.thing, w + g.dx, v + g.dy));
  }, f = () => {
    var h, g, w;
    (h = a.current) == null || h.removeAttribute("data-dragging"), (g = s.current) != null && g.moved && ((w = e.current) == null || w.desk.settle());
  }, y = (h) => () => {
    const g = s.current;
    s.current = null, g != null && g.moved || l(g ? b(h, [g.x, g.y]) : h);
  }, b = (h, [g, w]) => {
    var v, k;
    return ((v = br.find((S) => S.key === h)) == null ? void 0 : v.thing) === "cup" ? ((k = e.current) == null ? void 0 : k.desk.penAt(g, w)) ?? h : h;
  }, p = (h) => {
    var g;
    return h === "lamp" || h === "shade" ? n ? "关灯（按住能挪）" : "开灯（按住能挪）" : i && (h === i || h === "cup") ? "放回去（Esc）" : ((g = br.find((w) => w.key === h)) == null ? void 0 : g.title) ?? "";
  };
  return /* @__PURE__ */ m("div", { ref: a, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: br.filter(({ thing: h }) => t || h === "lamp").map(({ key: h, thing: g, label: w }) => /* @__PURE__ */ m(
    Z,
    {
      hidden: !0,
      className: "reader-book-thing",
      "data-desk": h,
      "aria-label": w || void 0,
      "aria-hidden": w ? void 0 : !0,
      tabIndex: w ? void 0 : -1,
      "aria-pressed": g === "lamp" ? n : h === "cup" ? void 0 : i === h,
      title: p(h),
      onPointerDown: u(g),
      onPointerMove: d,
      onPointerUp: f,
      onPointerCancel: f,
      onPointerLeave: () => {
        var k;
        return (k = e.current) == null ? void 0 : k.desk.hover(null);
      },
      onClick: y(h)
    },
    h
  )) });
}
const Hs = 900;
class vk {
  constructor(t, n, r) {
    rt(this, "pages", /* @__PURE__ */ new Map());
    rt(this, "wanted", "");
    rt(this, "serial", 0);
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
      this.host.insertBefore(a.slot, (s == null ? void 0 : s.slot) ?? null), a.slot.style.left = `${o % 2 * (Hs + 40)}px`, a.pieces = Sk(a.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = Hs / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), a = document.createElement("div");
    a.className = "reader-book-flat-page", a.setAttribute(xe, `${t}`), a.setAttribute(Pe, this.pane), a.style.width = `${o.width}px`, a.style.height = `${o.height}px`;
    const s = document.createElement("div");
    s.className = "textLayer", s.style.setProperty("--scale-factor", `${r}`), a.append(s);
    const i = await n.getTextContent();
    return await new bn.TextLayer({ textContentSource: i, container: s, viewport: o }).render(), { page: t, slot: a, width: o.width, height: o.height, pieces: [] };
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
      const l = i.bottom - i.top;
      return a >= i.left - l && a <= i.right + l && s >= i.top - 0.6 * l && s <= i.bottom + 0.6 * l;
    });
  }
  /** 离这一处最近的字缝。同一行里先认近的那一段（双栏时不跳到另一栏），没有同一行的再认上下最近的。 */
  caretAt(t, n, r) {
    const o = this.pages.get(t);
    if (!(o != null && o.pieces.length)) return null;
    const a = n * o.width, s = r * o.height;
    let i = null, l = 1 / 0;
    for (const c of o.pieces) {
      const u = Math.max(0, c.left - a, a - c.right), d = Math.max(0, c.top - s, s - c.bottom), f = d === 0 && u < o.width / 4 ? u / 100 : u + 3 * d;
      f < l && ([i, l] = [c, f]);
    }
    return i ? { node: i.node, offset: Tk(i.node, o.slot.getBoundingClientRect().left + a) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [a, s] = kk(o.node.data, o.offset);
    return { start: { node: o.node, offset: a }, end: { node: o.node, offset: s } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function kk(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: a, isWordLike: s } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < a + o.length) return s === !1 && !o.trim() ? [a, a] : [a, a + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function Us(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function Sk(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const a = o.parentElement.getBoundingClientRect();
    a.width < 0.5 || n.push({ node: o, left: a.left - t.left, top: a.top - t.top, right: a.right - t.left, bottom: a.bottom - t.top });
  }
  return n;
}
function Tk(e, t) {
  var l;
  const n = document.createRange(), r = (c) => (n.setStart(e, 0), n.setEnd(e, c), n.getBoundingClientRect().right);
  let o = 0, a = e.length;
  for (; a - o > 1; ) {
    const c = o + a >> 1;
    r(c) <= t ? o = c : a = c;
  }
  const s = o ? r(o) : ((l = e.parentElement) == null ? void 0 : l.getBoundingClientRect().left) ?? 0, i = t > (s + r(a)) / 2 ? a : o;
  return /[\uDC00-\uDFFF]/.test(e.data[i] ?? "") ? i + 1 : i;
}
const Ek = 420, js = 3, Pk = 9, xk = 34;
class Mk {
  constructor(t, n, r, o) {
    rt(this, "doing", null);
    /** 正在画的这一笔（还没收进笔迹）。 */
    rt(this, "live", null);
    /** 刚才那一下拖过：跟着来的 click 不算点。 */
    rt(this, "dragged", !1);
    /** 上一次选字用的是手指（画把手）。 */
    rt(this, "touch", !1);
    rt(this, "start", [0, 0]);
    this.stage = t, this.text = n, this.tools = r, this.changed = o;
  }
  /** 荧光笔正顺着字走：选区画成黄的。 */
  get marking() {
    var t;
    return ((t = this.doing) == null ? void 0 : t.kind) === "select" && this.doing.mark;
  }
  down(t) {
    if (this.dragged = !1, this.start = [t.clientX, t.clientY], this.doing) {
      const c = this.doing.kind === "maybe" ? this.doing.down : null, u = this.doing.kind === "draw";
      if (this.doing.kind === "select" || this.doing.kind === "erase" || (this.drop(), u)) return;
      c && this.stage.pointerDown(c), this.stage.pointerDown(t);
      return;
    }
    const { ink: n, marker: r } = this.tools(), o = (n == null ? void 0 : n.tool) ?? null, a = this.stage.inTheAir || this.stage.pointers.size ? null : this.stage.spotAt(t.clientX, t.clientY), s = t.pointerId;
    if (a && o && n) {
      if (vr(), o === "eraser") {
        this.doing = { kind: "erase", id: s, strokes: [], highlights: [] }, this.erase(a);
        return;
      }
      if (o === "highlighter" && r && this.text.onText(a.page, a.x, a.y)) {
        const c = this.text.wordAt(a.page, a.x, a.y);
        if (c) {
          this.doing = { kind: "select", id: s, page: a.page, from: c, words: !0, mark: !0 }, wr(c.start, c.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: s, page: a.page }, this.live = { page: a.page, stroke: { pane: this.tools().pane, tool: o, color: o === "highlighter" ? "gold" : n.color, width: jr[o], points: [[a.x, a.y]] } }, this.changed();
      return;
    }
    if (!o) {
      const c = t.pointerType !== "mouse" ? this.gripAt(t.clientX, t.clientY) : null;
      if (c) {
        this.doing = { kind: "select", id: s, ...c, words: !1, mark: !1 };
        return;
      }
    }
    const i = vr(), l = a && !o && this.text.onText(a.page, a.x, a.y) ? this.text.caretAt(a.page, a.x, a.y) : null;
    if (a && l) {
      const c = { kind: "maybe", id: s, down: t, page: a.page, from: l, quiet: i };
      t.pointerType !== "mouse" && (c.timer = setTimeout(() => this.hold(a), Ek)), this.doing = c;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > js && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? js : Pk)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    const r = this.stage.spotAt(t.clientX, t.clientY, n.kind === "draw" ? n.page : null);
    if (r) {
      if (n.kind === "erase") return this.erase(r);
      if (this.live) {
        const { stroke: o } = this.live;
        o.points = Ml(o.points, Ws(r.x), Ws(r.y)), this.changed();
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
    if (this.doing = null, n.kind === "select") {
      const { marker: o } = this.tools();
      n.mark && !r && o ? this.mark(o) : (n.mark || r) && vr();
    }
    n.kind === "draw" && this.finishStroke(!r), n.kind === "erase" && this.finishErase(n), this.changed();
  }
  /** 离开书本、换了书：手里的都放下。 */
  drop() {
    var t;
    ((t = this.doing) == null ? void 0 : t.kind) === "maybe" && clearTimeout(this.doing.timer), this.doing = null, this.live && (this.live = null, this.changed());
  }
  /** 鼠标在字上：光标换成选字的，页角也不翘起来。 */
  hover(t) {
    const { stage: n } = this, { style: r } = n.app.canvas, o = n.inTheAir ? null : n.spotAt(t.clientX, t.clientY), { ink: a, marker: s, pane: i } = this.tools();
    if (a != null && a.tool) {
      r.cursor = n.desk.follows ? "none" : o ? a.tool === "eraser" ? "cell" : "crosshair" : "default", o && (n.hover.target = 0);
      return;
    }
    !o || !this.text.onText(o.page, o.x, o.y) || (n.hover.target = 0, r.cursor = s != null && s.at(o.page, i, o.x, o.y) ? "pointer" : "text");
  }
  /** 手指按住不动：选上那个词。 */
  hold(t) {
    var r;
    if (((r = this.doing) == null ? void 0 : r.kind) !== "maybe") return;
    const n = this.text.wordAt(t.page, t.x, t.y);
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, wr(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), a = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!a) return;
    const s = Us(a.start, n.from.start) ? a.start : n.from.start, i = Us(n.from.end, a.end) ? a.end : n.from.end;
    wr(s, i);
  }
  /** 按在选区的把手上：另一头不动。 */
  gripAt(t, n) {
    var i, l;
    const r = (i = globalThis.getSelection) == null ? void 0 : i.call(globalThis);
    if (!(r != null && r.rangeCount) || r.isCollapsed) return null;
    const o = r.getRangeAt(0);
    if (o.startContainer.nodeType !== 3 || o.endContainer.nodeType !== 3) return null;
    const a = { node: o.startContainer, offset: o.startOffset }, s = { node: o.endContainer, offset: o.endOffset };
    for (const [c, u] of [[s, a], [a, s]]) {
      const d = (l = c.node.parentElement) == null ? void 0 : l.closest(".reader-book-flat-page"), f = d && this.text.pageOfSlot(d);
      if (!f) return null;
      const y = c.node.parentElement.getBoundingClientRect(), b = f.slot.getBoundingClientRect(), p = document.createRange();
      p.setStart(c.node, c.offset), p.collapse(!0);
      const h = p.getBoundingClientRect().left || y.right, g = this.stage.pointOf(f.page, (h - b.left) / f.width, ((c === a ? y.top : y.bottom) - b.top) / f.height);
      if (g && Math.hypot(g[0] - t, g[1] - n) < xk) return { page: f.page, from: { start: u, end: u } };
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
    var l;
    const { ink: n, marker: r, pane: o } = this.tools();
    if (((l = this.doing) == null ? void 0 : l.kind) !== "erase" || !n) return;
    const a = this.text.slotOf(t.page), s = xl(n.strokes, t.page, o, t.x, t.y, a ? a.height / a.width : 1.414);
    if (s.length) {
      const c = new Set(this.doing.strokes.map(({ id: u }) => u));
      this.doing.strokes.push(...n.strokes.filter(({ id: u }) => s.includes(u) && !c.has(u))), n.erase(s);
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
const Ws = (e) => Math.min(1, Math.max(0, e));
function wr(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function vr() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const Ks = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), qs = 1600;
function kr(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function Rk(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, a) => a + 1), r = await Promise.all(n.map(async (o) => {
    const { width: a, height: s } = (await e.getPage(o)).getViewport({ scale: 1 });
    return a / s;
  }));
  return r.sort((o, a) => o - a)[Math.floor(r.length / 2)];
}
function Ik({ book: e }) {
  var O;
  const t = ((O = Qn()) == null ? void 0 : O.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: a, lit: s, toggleLamp: i, onDesk: l, onLit: c, onPage: u, onZoom: d, page: f, pageTo: y } = e, b = N(null), p = N(null), h = N(null), g = N(null), w = sc(), v = N({ tools: w, history: a, pane: r });
  v.current = { tools: w, history: a, pane: r };
  const k = N(null), S = N({ serial: 0, over: 0 }), x = N(null), T = N(null), R = N(e.page);
  R.current = e.page;
  const [M, F] = A("loading"), P = L(() => {
    var de;
    const _ = T.current, $ = x.current;
    if (!_ || !$) return;
    const q = g.current, K = p.current, X = ((de = globalThis.getSelection) == null ? void 0 : de.call(globalThis)) ?? null, ne = !!(K && (X != null && X.rangeCount) && !X.isCollapsed && K.contains(X.getRangeAt(0).startContainer)) ? Sl(X) : [], J = q != null && q.marking ? "mark" : "pick";
    _.setMarks((W) => {
      var le, ie;
      const Y = v.current.tools.paint(W, v.current.pane).map((B) => {
        if (B.kind !== "highlight" || !B.pointed) return B;
        const ee = S.current;
        return B.pointed !== ee.serial && (S.current = { serial: B.pointed, over: performance.now() + qs }, setTimeout(P, qs + 20)), performance.now() < S.current.over ? B : { ...B, pointed: void 0 };
      });
      ((le = q == null ? void 0 : q.live) == null ? void 0 : le.page) === W && Y.push({ kind: "stroke", id: `live-${q.live.stroke.points.length}`, ...q.live.stroke });
      const G = (ie = ne.find((B) => B.page === W)) == null ? void 0 : ie.rects;
      if (!Y.length && !G) return null;
      const ce = !!(q != null && q.touch && !q.marking && ne.length === 1), se = JSON.stringify([
        Y.map((B) => B.kind === "highlight" ? [B.id, B.pointed ?? 0, B.rects.length] : [B.id, B.color, B.points.length]),
        (G == null ? void 0 : G.map((B) => [B.x, B.y, B.w, B.h].map((ee) => +ee.toFixed(5)))) ?? null,
        J,
        ce
      ]);
      return { paints: Y, selection: G ? { rects: G, tone: J, ends: ce } : null, key: se };
    }, (W) => ac(`var(--${W})`, $));
  }, []);
  D(() => {
    const _ = x.current;
    if (!_ || !n || t < 1) return;
    let $ = null, q = !1;
    F("loading");
    const K = Ks(_.clientWidth), X = new ResizeObserver(() => {
      Object.assign(K, Ks(_.clientWidth)), $ == null || $.resize();
    }), ae = () => $ == null ? void 0 : $.setBackground(getComputedStyle(_).backgroundColor), ne = new MutationObserver(ae);
    (async () => {
      const [{ BookStage: W }, Y] = await Promise.all([import("./book-stage-D0zK6Do2.js"), Rk(n, t)]);
      if (q) return;
      $ = T.current = new W({
        canvas: _,
        pdf: n,
        numPages: t,
        aspect: Y,
        room: K,
        onPage: u,
        onZoom: d,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var ce;
          return (ce = b.current) == null ? void 0 : ce.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          var ce;
          (ce = k.current) == null || ce.call(k), l(!!($ != null && $.desk.on)), c(!!($ != null && $.desk.lit));
        },
        page: R.current,
        background: getComputedStyle(_).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const G = h.current = new vk(p.current, v.current.pane, n);
      g.current = new Mk($, G, () => ({
        ink: v.current.tools.ink,
        marker: v.current.tools.marker,
        history: v.current.history,
        pane: v.current.pane
      }), P), o.current = {
        goToPage: (ce) => $ == null ? void 0 : $.goToPage(ce),
        turn: (ce) => $ == null ? void 0 : $.turn(ce),
        zoomBy: (ce) => $ == null ? void 0 : $.zoomBy(ce),
        zoomReset: () => $ == null ? void 0 : $.zoomReset(),
        toggleLamp: () => $ == null ? void 0 : $.desk.toggleLamp()
      }, $.reportAgain(), P(), X.observe(_), ne.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), F("ready");
    })().catch((W) => {
      q || (console.warn("[reader] 书本没打开：", W), F("failed"));
    });
    const J = (W) => {
      W.preventDefault();
      const { deltaX: Y, deltaY: G, deltaMode: ce, ctrlKey: se, metaKey: le } = W;
      $ == null || $.wheel({ ...kr(W, _), deltaX: Y, deltaY: G, deltaMode: ce, ctrlKey: se, metaKey: le });
    }, de = (W) => {
      var G;
      if (W.defaultPrevented || W.metaKey || W.ctrlKey || W.altKey || W.shiftKey || W.key !== "ArrowLeft" && W.key !== "ArrowRight") return;
      const Y = W.target;
      (G = Y == null ? void 0 : Y.closest) != null && G.call(Y, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || Ui(Y) || (W.preventDefault(), $ == null || $.turn(W.key === "ArrowRight" ? 1 : -1));
    };
    return _.addEventListener("wheel", J, { passive: !1 }), window.addEventListener("keydown", de), () => {
      var W, Y;
      q = !0, X.disconnect(), ne.disconnect(), _.removeEventListener("wheel", J), window.removeEventListener("keydown", de), o.current = null, (W = g.current) == null || W.drop(), g.current = null, (Y = h.current) == null || Y.clear(), h.current = null, T.current = null, $ == null || $.dispose();
    };
  }, [n, t, o, l, c, u, d, P]), D(() => {
    var _;
    M === "ready" && ((_ = h.current) == null || _.show(f === y ? [f] : [f, y]).catch(() => {
    }));
  }, [M, f, y, n]), D(P, [P, w, M]), D(() => {
    let _ = 0;
    const $ = () => {
      cancelAnimationFrame(_), _ = requestAnimationFrame(P);
    };
    return document.addEventListener("selectionchange", $), () => {
      cancelAnimationFrame(_), document.removeEventListener("selectionchange", $);
    };
  }, [P]), D(() => {
    const _ = b.current;
    if (_)
      return Wy(_, {
        flatten: ($, q) => {
          var de, W;
          const K = x.current, X = K == null ? void 0 : K.getBoundingClientRect(), ae = X && ((de = T.current) == null ? void 0 : de.spotAt($ - X.left, q - X.top)), ne = ae && ((W = h.current) == null ? void 0 : W.slotOf(ae.page));
          if (!ne) return null;
          const J = ne.slot.getBoundingClientRect();
          return { target: ne.slot, clientX: J.left + ae.x * J.width, clientY: J.top + ae.y * J.height };
        },
        project: ($) => {
          var de, W, Y;
          const q = [...((de = p.current) == null ? void 0 : de.children) ?? []].find((G) => {
            const ce = G.getBoundingClientRect();
            return $.left < ce.right && $.right > ce.left;
          }), K = q && Lo(q), X = (W = x.current) == null ? void 0 : W.getBoundingClientRect();
          if (!K || !X) return null;
          const ae = [];
          for (const G of [$.left, $.right])
            for (const ce of [$.top, $.bottom]) {
              const se = (Y = T.current) == null ? void 0 : Y.pointOf(K.page, (G - K.left) / K.width, (ce - K.top) / K.height);
              if (!se) return null;
              ae.push(se);
            }
          const ne = ae.map((G) => G[0] + X.left), J = ae.map((G) => G[1] + X.top);
          return { left: Math.min(...ne), right: Math.max(...ne), top: Math.min(...J), bottom: Math.max(...J) };
        }
      });
  }, []), D(() => {
    const _ = x.current, $ = (q) => {
      var K;
      (K = g.current) != null && K.dragged && q.stopPropagation();
    };
    return _ == null || _.addEventListener("click", $), () => _ == null ? void 0 : _.removeEventListener("click", $);
  }, [n]);
  const E = (_) => ($) => {
    var Y;
    const q = g.current;
    if (!q || $.button > 0) return;
    if (_ === "down" && $.currentTarget.setPointerCapture($.pointerId), $.pointerType === "touch") {
      const { clientX: G, clientY: ce } = kr($, $.currentTarget);
      (Y = T.current) == null || Y.desk.point(_ === "up" ? null : [G, ce]);
    }
    const { pointerId: K, pointerType: X, buttons: ae, width: ne, height: J, timeStamp: de, type: W } = $;
    q[_]({ pointerId: K, pointerType: X, buttons: ae, width: ne, height: J, timeStamp: de, type: W, ...kr($, $.currentTarget) });
  };
  return /* @__PURE__ */ C("div", { ref: b, className: "reader-book", "data-reader-book": M, onPointerMoveCapture: (_) => {
    var q, K;
    const $ = _.pointerType === "touch" ? null : (q = x.current) == null ? void 0 : q.getBoundingClientRect();
    $ && ((K = T.current) == null || K.desk.point([_.clientX - $.left, _.clientY - $.top]));
  }, children: [
    /* @__PURE__ */ m(
      "canvas",
      {
        ref: x,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: E("down"),
        onPointerMove: E("move"),
        onPointerUp: E("up"),
        onPointerCancel: E("up")
      },
      Vs(n)
    ),
    M === "ready" ? /* @__PURE__ */ m(wk, { stage: T, ink: w.ink, lit: s, onLamp: i, frame: k }, `desk-${Vs(n)}`) : null,
    /* @__PURE__ */ m("div", { ref: p, className: "reader-book-flat" }),
    M === "ready" ? null : /* @__PURE__ */ m("p", { className: "reader-book-note", role: "status", children: M === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const Sr = /* @__PURE__ */ new WeakMap();
let Ak = 1;
function Vs(e) {
  return e ? (Sr.has(e) || Sr.set(e, Ak++), Sr.get(e)) : 0;
}
function Nk(e, t) {
  const n = N([]), r = N([]), o = N(Promise.resolve()), [, a] = A(0), s = L(() => a((y) => y + 1), []);
  D(() => {
    n.current = [], r.current = [], s();
  }, [t, s]);
  const i = L((y) => {
    n.current = [...n.current.slice(-49), y], r.current = [], s();
  }, [s]), l = L((y, b, p) => {
    const h = y.current.pop();
    h && (b.current.push(h), o.current = o.current.then(() => h[p]()).catch(() => {
    }), s());
  }, [s]), c = L(() => l(n, r, "undo"), [l]), u = L(() => l(r, n, "redo"), [l]);
  D(() => {
    if (!e) return;
    const y = (b) => {
      !(b.metaKey || b.ctrlKey) || b.altKey || b.key.toLowerCase() !== "z" || b.target instanceof Element && b.target.closest("input, textarea, select, [contenteditable='true']") || !(b.shiftKey ? r : n).current.length || (b.preventDefault(), b.stopImmediatePropagation(), b.shiftKey ? u() : c());
    };
    return window.addEventListener("keydown", y, !0), () => window.removeEventListener("keydown", y, !0);
  }, [e, c, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return j(() => ({ push: i, undo: c, redo: u, canUndo: d, canRedo: f }), [i, c, u, d, f]);
}
const _k = 350, Lk = 300, Ck = 1200;
function $k({ persistenceKey: e, available: t, pane: n, documents: r, loadTranslatedPdf: o, currentPage: a, goToPage: s, handle: i }) {
  const [l, c] = A(() => {
    var _;
    return ((_ = He(e)) == null ? void 0 : _.book) === !0;
  });
  D(() => {
    var _;
    return c(((_ = He(e)) == null ? void 0 : _.book) === !0);
  }, [e]);
  const u = l && t, [d, f] = A(a), [y, b] = A(a), [p, h] = A(1), [g, w] = A(!1), [v, k] = A(!1), S = L(() => {
    var _;
    return (_ = i.current) == null ? void 0 : _.toggleLamp();
  }, [i]), x = Nk(u, `${e}:${n}`), T = N({ page: a, goToPage: s, syncedAt: 0 });
  T.current.page = a, T.current.goToPage = s;
  const R = N(void 0), M = L((_) => {
    _ ? (f(T.current.page), h(1)) : R.current && (clearTimeout(R.current), R.current = void 0, f(($) => (queueMicrotask(() => T.current.goToPage($)), $))), Zt(e, { book: _ }), c(_);
  }, [e]), F = L(() => M(!l), [M, l]), P = L((_, $) => {
    f(_), b($), clearTimeout(R.current), R.current = setTimeout(() => {
      R.current = void 0, Ar(_, "cover") !== Ar(T.current.page, "cover") && (T.current.syncedAt = performance.now(), T.current.goToPage(_));
    }, _k);
  }, []);
  D(() => () => clearTimeout(R.current), []), D(() => {
    if (!u) return;
    i.current || f(a);
    const _ = setTimeout(() => {
      var $;
      R.current || performance.now() - T.current.syncedAt < Ck || ($ = i.current) == null || $.goToPage(a);
    }, Lk);
    return () => clearTimeout(_);
  }, [a, u, i]);
  const E = r[n], [I, O] = A(null);
  return D(() => {
    if (O(null), !u || E || n !== "translated") return;
    let _ = !1;
    return o().then(($) => {
      _ || O($);
    }), () => {
      _ = !0;
    };
  }, [u, E, n, o]), j(
    () => ({ on: u, pane: n, pdf: E ?? I, page: d, pageTo: Math.max(d, y), zoom: p, desk: g, lit: v, history: x, handle: i, setOn: M, toggle: F, toggleLamp: S, onPage: P, onZoom: h, onDesk: w, onLit: k }),
    [u, n, E, I, d, y, p, g, v, x, i, M, F, S, P]
  );
}
const Dk = ["ink"], Ok = { crop: "截图：书本里还不能用" };
function Fk() {
  const e = Wf(), { boot: t, panes: n, session: r } = e, o = rk({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: a } = o, s = ik(o), i = N(null), l = L((pe, Le, bt = "跳转") => {
    var Qo;
    a(bt), (Qo = i.current) == null || Qo.goToPage(pe), e.goToPage(pe, Le);
  }, [a, e.goToPage]), c = L((pe, Le, bt = "跳转") => {
    a(bt), e.jumpToAnchor({ block_id: pe }, Le);
  }, [a, e.jumpToAnchor]), u = L((pe) => l(pe, void 0, "目录"), [l]), d = L((pe) => c(pe, void 0, "目录"), [c]), f = L((pe) => l(pe, void 0, "页码"), [l]), y = Kv(e.viewStateKey), b = y.panel, p = y.setPanel, h = b !== null, g = L0(), { reserveRight: w } = g, v = h || w > 0, k = b ? Cw(b) : 0, S = h ? k : w, x = Y0(e, a), { finder: T, findTerm: R } = x, M = !!T && x.pinned, [F, P] = A(!1), E = F && x.pinned, I = L(() => {
    p(null);
  }, []);
  C0(w, b, I);
  const { liveTranslationVisible: O, setLiveTranslationVisible: _, paneComposition: $, liveToggles: q, sourceViewOnly: K, visiblePdfMode: X } = N0(
    e,
    h,
    I0(e.shell.shellWidth, v || M || E)
  );
  dk(e, K);
  const ae = b || (e.mode === "compare" ? "compare" : "reading"), { docDark: ne, toggleDocDark: J } = w0(), { latestLivePage: de, jumpToLatestLivePage: W, offerCompletion: Y, setCompletionDismissedKey: G, sourcePaneAction: ce } = _0(e, {
    liveTranslationVisible: O,
    setLiveTranslationVisible: _,
    liveToggles: q,
    sourceViewOnly: K,
    visiblePdfMode: X
  }), se = L((pe) => {
    const Le = A0(pe, e.liveTranslationAvailable);
    Le !== null && _(Le), e.setModeKeepingPage(pe);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), le = L((pe) => {
    p(pe);
  }, []), [ie] = A(Jv), B = L((pe) => e.jumpToAnchor({ block_id: pe }), [e.jumpToAnchor]), ee = L((pe) => c(pe, void 0, "待改"), [c]), te = f0(e.sourceOnly ? "" : r.jobId, e.currentPage, ee), [he, Se] = A(null), be = c, { bookmarks: fe, onPdfOutline: ke, onPdfDocument: me, zoomItem: U, setZoomItem: ue, zoomBlock: we, closeZoom: Ce, zoomDocuments: Oe } = hk(e), { blockEdit: Ne, editBlock: Ue, revisedBlocks: je } = H0(e, X, ie), [qe, tt] = A(null), Je = L(() => tt(null), []), nt = Fy({ documentId: r.documentId, jobId: r.jobId }), [Ye, ut] = A(!1), _e = Ye ? null : r.translatedLayout, Fe = e.sessionFiles.translatedUrl, ze = N(null), We = L(() => {
    var pe;
    if (!Fe) return Promise.resolve(null);
    if (((pe = ze.current) == null ? void 0 : pe.url) !== Fe) {
      const Le = yi(Fe).catch((bt) => (console.warn("[reader] 译文 PDF 没读到：", bt), ze.current = null, null));
      ze.current = { url: Fe, promise: Le };
    }
    return ze.current.promise;
  }, [Fe]), ge = $k({
    persistenceKey: e.viewStateKey,
    available: X !== "compare" && e.showHud,
    pane: X === "translated" ? "translated" : "source",
    documents: Oe,
    loadTranslatedPdf: We,
    currentPage: e.currentPage,
    goToPage: e.goToPage,
    handle: i
  }), Ot = L(() => {
    ge.on && ge.setOn(!1), (!ge.on || e.spread === "off") && e.toggleSpread();
  }, [ge, e.spread, e.toggleSpread]);
  Yf({
    toggleDocDark: ge.on ? void 0 : J,
    mode: X,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    zoomBook: ge.on ? i : void 0,
    currentPage: ge.on ? ge.page : e.currentPage,
    numPages: n.hudNumPages,
    goToPage: f,
    spread: ge.on ? "cover" : e.layoutSpread,
    toggleSpread: Ot,
    enabled: e.showHud
  });
  const H = j(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: Ye,
      setUsePdf: ut,
      layout: _e,
      loadPdf: We
    }),
    [r.translatedLayout, Ye, _e, We]
  ), {
    readerApi: z,
    contributionStore: V,
    contributions: Q,
    pageLayers: oe,
    compareVersion: ye,
    textMarks: re,
    menuSections: ve,
    pointerTakenId: Ae
  } = $0(e, g, {
    translationVersions: nt,
    bookmarks: fe,
    regionHover: ie,
    assistantPanel: b,
    closeAssistant: I,
    openAssistant: le,
    visiblePdfMode: X,
    changeWorkspace: se,
    jumpToBlockIn: be,
    zoomDocuments: Oe,
    editBlock: Ne.available && !Ne.blockedReason ? Ue : null,
    translatedPane: H,
    panelHost: he,
    goToPage: l
  }), Zo = !!Ae, [ic, lc] = A([]), cc = j(() => ({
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
    revisedBlocks: je,
    onPdfOutline: ke,
    onPdfDocument: me,
    zoomBlock: we,
    textMarks: re,
    pageLayers: oe,
    editBlock: Ne.available ? Ue : void 0,
    blockEdit: Ne,
    editShowsSource: X !== "compare",
    findTerm: T === "search" ? R : "",
    compareVersion: ye,
    translatedLayout: _e,
    pointerTaken: Zo,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: K,
    download: e.download,
    goToPage: f,
    assistant: { select: le, close: I },
    docDark: ne,
    toggleDocDark: J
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
    je,
    ke,
    me,
    we,
    re,
    oe,
    Ne,
    Ue,
    X,
    T,
    R,
    ye,
    _e,
    Zo,
    e.sourceOnly,
    K,
    e.download,
    f,
    le,
    I,
    ne,
    J
  ]), uc = j(() => ({
    currentPage: ge.on ? ge.page : e.currentPage,
    numPages: n.hudNumPages
  }), [ge.on, ge.page, e.currentPage, n.hudNumPages]), dc = [
    Si,
    `is-workspace-${ae}`,
    h ? "is-assistant-open" : "",
    T ? "is-finder-open" : "",
    M ? "is-sidebar-pinned" : "",
    E ? "is-toc-docked" : "",
    $.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ m(Dp, { api: z, store: V, children: /* @__PURE__ */ m(zm, { value: cc, hud: uc, children: /* @__PURE__ */ C(
    "div",
    {
      className: dc,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": ae,
      "data-pointer-taken": Ae || void 0,
      onContextMenu: (pe) => {
        const Le = m0(pe);
        if (!Le) return;
        const bt = [
          ...Jy(),
          ...Ha(Q, { ..._o(pe), page: Le.page })
        ];
        !bt.length && !ve.length || (pe.preventDefault(), lc(bt), tt(Le));
      },
      children: [
        /* @__PURE__ */ C("div", { className: "reader-workspace", children: [
          E ? /* @__PURE__ */ m(Os, { bookmarks: fe, onJumpPage: u, onJumpBlock: d, pinned: !0, docked: !0, onPinChange: P }) : null,
          /* @__PURE__ */ m(P0, { state: x, bookmarkScope: e.viewStateKey, issues: te, journal: o, outline: fe }),
          /* @__PURE__ */ C("div", { className: "reader-stage", children: [
            /* @__PURE__ */ m(
              Mp,
              {
                mode: X,
                documentReady: !!r.jobId,
                sourceViewOnly: K,
                onModeChange: se,
                compareExtra: /* @__PURE__ */ m(Qr, { place: "compare" }),
                liveTranslation: q.topBarPill ? {
                  visible: O,
                  state: e.liveTranslation,
                  onToggle: () => _((pe) => !pe),
                  latestPage: O ? de : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: W
                } : null,
                completion: Y ? {
                  onOpenCompare: () => {
                    G(e.viewStateKey), se("compare");
                  }
                } : null,
                start: /* @__PURE__ */ m(rh, { onBeforeClose: r.prepareClose })
              }
            ),
            E ? null : /* @__PURE__ */ m(Os, { bookmarks: fe, onJumpPage: u, onJumpBlock: d, pinned: F, onPinChange: P }),
            /* @__PURE__ */ m(s0, { active: b }),
            /* @__PURE__ */ m(eb, { menuItemsAt: (pe) => Ha(Q, pe) }),
            /* @__PURE__ */ m(
              yp,
              {
                paneComposition: $,
                markdownSplit: h,
                assistantSplit: v,
                fixedPanelWidth: k,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: ce
              }
            ),
            ge.on ? /* @__PURE__ */ m(Ik, { book: ge }) : null,
            /* @__PURE__ */ m(Ev, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ m(
              Wv,
              {
                mode: X,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ m(Zv, { open: T, onToggle: x.toggleSidebar, issueCount: te.issues.length }),
                leftSlot: /* @__PURE__ */ m(g0, { edit: Ne }),
                toolsSlot: /* @__PURE__ */ m(Qr, { place: "bottom", without: ge.on ? Dk : void 0, off: ge.on ? Ok : void 0 }),
                spread: { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: X !== "compare", onToggle: Ot },
                book: {
                  on: ge.on,
                  available: X !== "compare",
                  zoom: ge.zoom,
                  pageTo: ge.pageTo,
                  tray: /* @__PURE__ */ m(gk, { history: ge.history, desk: ge.desk, lit: ge.lit, onLamp: ge.toggleLamp }),
                  onTurn: (pe) => {
                    var Le;
                    return (Le = i.current) == null ? void 0 : Le.turn(pe);
                  },
                  onToggle: ge.toggle,
                  onZoom: (pe) => {
                    var Le;
                    return (Le = i.current) == null ? void 0 : Le.zoomBy(pe);
                  },
                  onZoomReset: () => {
                    var pe;
                    return (pe = i.current) == null ? void 0 : pe.zoomReset();
                  }
                }
              }
            )
          ] }),
          /* @__PURE__ */ C(
            "aside",
            {
              className: "reader-dock",
              hidden: !v,
              "data-dock": S ? "extension" : h ? "panel" : void 0,
              style: S ? { "--reader-dock-width": `${S}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ m(Dw, { active: b }),
                /* @__PURE__ */ m("div", { className: "reader-dock-body", ref: Se })
              ]
            }
          )
        ] }),
        h && !k ? /* @__PURE__ */ m(Sv, {}) : null,
        /* @__PURE__ */ m(
          x0,
          {
            session: r,
            zoomDocuments: Oe,
            translatedLayout: _e,
            zoomItem: U,
            setZoomItem: ue,
            closeZoom: Ce,
            visiblePdfMode: X
          }
        ),
        /* @__PURE__ */ m(p0, { menu: qe, onClose: Je, actions: ic, sections: ve }),
        /* @__PURE__ */ m(dg, { extensions: tr }),
        /* @__PURE__ */ m(Xv, {}),
        /* @__PURE__ */ m(lk, { page: s.peekingFrom })
      ]
    }
  ) }) });
}
function uS() {
  return /* @__PURE__ */ m(Fk, {});
}
export {
  jr as I,
  yg as N,
  sS as P,
  uS as R,
  Fk as a,
  iS as b,
  lS as c,
  ay as d,
  yl as e,
  ng as f,
  tg as g,
  No as h,
  Ji as i,
  oS as j,
  aS as k,
  sa as l,
  fg as m,
  mg as n,
  rS as o,
  tS as p,
  ct as q,
  nS as r,
  cS as s,
  et as u
};
//# sourceMappingURL=ReaderApp-B-dqANd2.js.map

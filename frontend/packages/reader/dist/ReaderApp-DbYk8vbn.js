var yl = Object.defineProperty;
var ta = (e) => {
  throw TypeError(e);
};
var bl = (e, t, n) => t in e ? yl(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var rt = (e, t, n) => bl(e, typeof t != "symbol" ? t + "" : t, n), na = (e, t, n) => t.has(e) || ta("Cannot " + n);
var Qt = (e, t, n) => (na(e, t, "read from private field"), n ? n.call(e) : t.get(e)), ra = (e, t, n) => t.has(e) ? ta("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), oa = (e, t, n, r) => (na(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as C, jsx as p, Fragment as Ee } from "react/jsx-runtime";
import { useState as A, useEffect as D, useMemo as j, useCallback as L, useRef as _, useLayoutEffect as De, memo as Jt, createContext as Yt, useContext as Et, Fragment as Yn, forwardRef as wl, useImperativeHandle as oo, useSyncExternalStore as Lt, Component as vl, Suspense as ao, lazy as so, useId as Ys } from "react";
import { pdfjs as bn, Page as Sl, Document as kl } from "react-pdf";
import { requireAdapter as Gt, getReaderAdapters as Xe } from "./adapters.js";
import { resolveReaderDownloadName as Tl, resolveReaderDownloadUrls as El, READER_PROGRESS_COPY as dt, trimString as jn, READER_DOWNLOAD_ACTIONS as Pl, disabledReason as xl } from "./runtime/state.js";
import { r as Ml, b as Rl } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as Pr, isFinishedJobStatus as wn } from "@retainpdf/domain/job";
import { n as Gs, d as Il, f as or, k as aa, b as Al, c as Nl, j as Ke, p as ct, g as _l, l as it, i as Zs } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as Ll } from "@retainpdf/api/documents";
import { isReaderTransportError as Cl, createReaderTransportError as $l } from "./contracts.js";
import { toast as xr, Toaster as Dl } from "sonner";
import { ChevronLeft as io, PenLine as Mr, ZoomIn as Ol, Check as co, X as yt, Copy as lo, ChevronUp as Fl, ChevronDown as Wn, History as zl, LoaderCircle as Bl, Pin as Qs, LogOut as Hl, FileText as ei, Columns2 as uo, Languages as ti, Radio as Ul, ArrowDownToLine as jl, CheckCircle2 as Wl, StickyNote as ni, MessageSquareText as Kl, Trash2 as fo, Pencil as ql, NotebookPen as ho, FileImage as Vl, MessageCircle as ri, Scan as Xl, GitCompareArrows as Jl, Highlighter as Yl, MessageSquarePlus as oi, CodeXml as Gl, Undo2 as ai, BookText as Zl, ChevronRight as mo, Minus as si, Plus as ii, ArrowLeft as Ql, Play as eu, Activity as tu, CircleHelp as nu, Download as ru, Bookmark as ou, BookOpen as au, Contrast as su, Search as ci, PinOff as iu, Redo2 as cu, LampDesk as lu } from "lucide-react";
import { Button as Q, Textarea as li, IconButton as Mt, Input as po } from "@retainpdf/ui";
import { e as ui, m as uu, a as di, c as du } from "./markdown-math-B8jhIfTG.js";
import { createPortal as go } from "react-dom";
const fu = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, hu = "", mu = Object.freeze({
  progress: "retainpdf-reader-progress"
}), yo = (e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, dk = (...e) => {
  var n;
  return (((n = Xe()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, fk = () => {
  var e, t;
  return ((t = (e = Xe()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, ft = () => Gt("defaultReaderDataPort"), sa = () => Gt("defaultReaderPageConfigPort"), ia = {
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
  messageTargetOrigin: () => sa().messageTargetOrigin(),
  readerJobId: () => sa().readerJobId()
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
}, pu = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, gu = () => {
  var e, t;
  return ((t = (e = Xe()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, yu = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, bu = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Tl(...e);
}, wu = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? El(...e);
}, vu = (...e) => Gt("downloadProtectedResource")(...e), Su = (...e) => Gt("failDownloadToast")(...e), hk = (e, t) => Gt("resolveMarkdownAssetUrl")(e, t), ca = "/api/v1", mi = 2 * 1024 * 1024, ku = [500, 2e3];
function pi(e, { onFailure: t, retryDelays: n = ku } = {}) {
  const r = new bn.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
  let a = !1, s = !1;
  const i = async (c, l) => {
    for (let u = 0; ; u += 1) {
      let d;
      try {
        d = await e.fetchRange(c, l);
      } catch (f) {
        if (a) return;
        if (u < n.length) {
          if (await new Promise((g) => setTimeout(g, n[u])), a) return;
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
let la = !1;
function gi() {
  if (la)
    return;
  const e = Vt().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (bn.GlobalWorkerOptions.workerSrc = e, la = !0);
}
const Tu = 48 * 1024 * 1024;
function Eu(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Pu = 2, Ve = /* @__PURE__ */ new Map();
function Rr(e, t) {
  Ve.delete(e), Ve.set(e, t);
}
function ua(e) {
  if (Ve.size < Pu) return;
  const t = Ve.keys().next().value;
  t && Ve.delete(t);
}
async function xu(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function bo(e, t = Vt().fetchProtected, n = {}) {
  var u, d, f, g, b, y, h, m, w;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Ve.has(r)) {
    const v = Ve.get(r);
    return Rr(r, v), v;
  }
  const o = new AbortController(), a = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", a, { once: !0 });
  let s;
  try {
    s = await t(r, { signal: o.signal });
  } finally {
    (b = (g = n.signal) == null ? void 0 : g.removeEventListener) == null || b.call(g, "abort", a);
  }
  if (!s.ok) {
    const v = new Error(`读取 PDF 失败 (${s.status})`);
    v.status = s.status;
    const S = await xu(s);
    throw S && (v.reason = S), v;
  }
  const i = Mu(r, s, t);
  if (i) {
    o.abort();
    const v = { ranged: i };
    return ua(), Ve.set(r, v), v;
  }
  (h = (y = n.signal) == null ? void 0 : y.addEventListener) == null || h.call(y, "abort", a, { once: !0 });
  let c;
  try {
    c = await s.arrayBuffer();
  } finally {
    (w = (m = n.signal) == null ? void 0 : m.removeEventListener) == null || w.call(m, "abort", a);
  }
  const l = { data: new Uint8Array(c) };
  return Ve.has(r) ? Rr(r, l) : (ua(), Ve.set(r, l)), l;
}
function Mu(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < Tu ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const Ru = { file: null, loading: !1, error: "" }, Iu = { file: null, loading: !0, error: "" };
function Au(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = A(null);
  if (D(() => {
    if (t || !n) return;
    const s = Ve.get(n);
    if (s) {
      Rr(n, s);
      return;
    }
    const i = new AbortController();
    return bo(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Ru;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = Ve.get(n);
  return a ? { file: a, loading: !1, error: "" } : Iu;
}
async function yi(e, t) {
  gi();
  const n = await bo(yo(e), void 0, { signal: t });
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
  const s = new Promise((c, l) => a = l);
  s.catch(() => {
  });
  const i = bn.getDocument({ ...o, range: pi(n.ranged, { onFailure: (c) => a(c) }) });
  try {
    return await Promise.race([i.promise, s]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function Nu() {
  const e = () => {
    var r;
    return Ml(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = A(e);
  return D(() => {
    var i, c, l, u;
    const r = () => n(e()), o = (c = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : c.bind(globalThis.history), a = (u = (l = globalThis.history) == null ? void 0 : l.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let s = !1;
    if (o && a)
      try {
        const d = (f) => function(...g) {
          const b = f.apply(this, g);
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
function _u() {
  const e = Nu(), t = j(() => yu(fi), [e]), n = j(() => gu(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Lu(e) {
  const {
    routeDocumentId: t,
    jobId: n,
    sessionIdentity: r,
    sessionIdentityRef: o,
    documentIdRef: a,
    sessionJobIdRef: s,
    switchToSourceMode: i
  } = e, [c, l] = A({
    documentId: "",
    jobId: ""
  }), [u, d] = A({
    documentId: "",
    jobId: ""
  }), f = c.documentId === t ? c.jobId : "", g = u.documentId === t ? u.jobId : "", b = n || f, [y, h] = A({
    jobId: "",
    documentId: ""
  }), m = y.jobId === b ? y.documentId : "", w = t || m, v = !!t && !b, [S, k] = A(null), x = (S == null ? void 0 : S.sessionIdentity) === r && S.documentId === w ? S : null, T = v || !!x, R = L((F) => {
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
    k({
      documentId: P,
      revision: E,
      sessionIdentity: o.current
    }), i();
  }, []);
  D(() => {
    k((F) => F && F.sessionIdentity !== r ? null : F);
  }, [r]);
  const M = L((F) => {
    switch (F.type) {
      case "resolved-document-job":
        l({ documentId: F.documentId, jobId: F.jobId });
        break;
      case "cleared-resolved-document-job":
        l({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: F.documentId, jobId: F.jobId });
        break;
      case "resolved-job-document":
        h((P) => P.jobId === F.jobId && P.documentId === F.documentId ? P : { jobId: F.jobId, documentId: F.documentId });
        break;
      case "committed-source":
        k({
          documentId: F.documentId,
          revision: F.revision,
          sessionIdentity: F.sessionIdentity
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
    sessionJobId: b,
    resolvedJobDocument: y,
    setResolvedJobDocument: h,
    jobDocumentId: m,
    documentId: w,
    sourceOnly: v,
    committedDocumentSource: S,
    setCommittedDocumentSource: k,
    activeCommittedDocumentSource: x,
    sourceViewOnly: T,
    refreshCommittedDocument: R,
    applyIdentityEvent: M
  };
}
function da(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Cu(e) {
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
function fa(e, t) {
  return yo(Pr(e, t));
}
function $u(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function Du(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !$u(a, t))
      return a.replace(/\.pdf$/i, "");
  }
  return "";
}
function Ir({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: mu.progress,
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
  }), Ir({ percent: t, text: n, stage: r });
}
function Ou(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, c] = A(null), [l, u] = A(null), [d, f] = A(""), [g, b] = A(0), y = d === n ? i : null, h = d === n ? l : null, m = da(y), w = wn(m), v = L(() => {
    b((M) => M + 1);
  }, []), S = L((M) => {
    c(M.jobPayload), u(M.manifestPayload), f(M.sessionIdentity);
  }, []), k = L((M) => {
    c(null), u(null), f(M);
  }, []), x = _(""), T = _(""), R = L(async () => {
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
      const I = da(E);
      c(E), f(r.current), !wn(I) && T.current === M && (T.current = ""), I === "succeeded" && T.current !== M && (T.current = M, b((O) => O + 1));
    } catch {
    } finally {
      x.current === M && (x.current = "");
    }
  }, []);
  return D(() => {
    T.current = "";
  }, [n]), D(() => {
    if (!t || w || !y) return;
    const M = window.setInterval(() => {
      document.visibilityState !== "hidden" && R();
    }, 1e3);
    return () => window.clearInterval(M);
  }, [w, R, y, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: y,
    scopedManifestPayload: h,
    jobStatus: m,
    jobTerminal: w,
    jobRefreshRevision: g,
    refreshJobArtifacts: v,
    refreshJobStatus: R,
    publishPayload: S,
    clearPayload: k
  };
}
function Ar(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function Fu(e, t) {
  e(t), Ar(t);
}
function zu(e) {
  const [t, n] = A(e ? "source" : "compare"), r = L((a) => {
    e && a !== "source" || (n(a), Ar(a));
  }, [e]), o = L((a) => {
    Fu(n, a);
  }, []);
  return D(() => (e && document.documentElement.classList.add("reader-source-only"), Ar(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function ha(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function Bu(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: ha(n.active_job_id),
    activeVersionId: ha(n.active_version_id)
  };
}
function Hu(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function Uu(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function ju(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const Wu = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function Ku(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = Wu.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function qu(e) {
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
async function Nr(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: a, setBoot: s } = e;
  if (!t || a.isInactive())
    return null;
  Kn(s, r, n, "download");
  const i = await bo(t, Vt().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (Kn(s, o, n, "download"), i);
}
async function Vu(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Kn(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let a = null, s = null;
  t && o.push(
    Nr({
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
    Nr({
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
function Xu(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function Ju({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Ll,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(Xu(o.href, t, a)), !0);
}
function Yu(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Me = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, wo = (e) => {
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
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(Me) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: wo(c.fill) }] : [];
  }), o = ma(t.blocks), a = ar(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: ar([c.cover])[0] ?? null, rules: ar(c.rules), blocks: ma(c.blocks) }] : [];
  });
  return { index: n, width: Me(t.width), height: Me(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function ar(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Me) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: wo(n.fill) }] : [];
  });
}
function ma(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = Me(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((a) => {
      const s = a, i = (Array.isArray(s.items) ? s.items : []).flatMap((c) => {
        const l = c;
        return typeof l.tex == "string" ? [{
          x: Me(l.x),
          tex: l.tex,
          display: !!l.display,
          w: Me(l.w),
          h: Me(l.h),
          d: Me(l.d),
          ...typeof l.svg == "string" && l.svg ? { svg: l.svg } : {}
        }] : typeof l.t == "string" && l.t ? [{
          x: Me(l.x),
          t: l.t,
          ...l.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof l.font == "string" && l.font ? { font: l.font } : {}
        }] : [];
      });
      return { text: `${s.text || ""}`, x: Me(s.x), baseline: Me(s.baseline), width: Me(s.width), justified: !!s.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: wo(n.color), lines: o }];
  });
}
function Gu(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = bi(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function Zu(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Me(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return Gu(a, o);
}
const Qu = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), ed = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function td(e) {
  const t = `${e || ""}`.trim();
  return Qu.has(t) ? t : "not_kept";
}
const pa = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, nd = (e) => `RPR ${e}`;
async function _r(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = pa(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: td(a.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const m of Array.isArray(a.pages) ? a.pages : []) {
    const w = m, v = Math.floor(Me(w.index));
    v >= 0 && c.set(v + 1, `${w.url || `${r}/pages/${v}`}`);
  }
  const l = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((m) => {
    const w = m;
    return w.family && w.url ? [{ key: `${w.key || ""}` || void 0, family: nd(`${w.family}`), weight: Me(w.weight) || 400, url: `${w.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((m) => `${m}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((m) => Math.floor(Me(m))) : [], g = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(m) {
      const w = f.indexOf(m - 1);
      return w >= 0 ? w + 1 : null;
    }
  } : null, b = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Map(), h = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: g,
    loadPage(m) {
      const w = c.get(m);
      if (!w) return Promise.resolve(null);
      let v = b.get(m);
      return v || (v = n(w).then(async (S) => S.ok ? bi(pa(await S.json())) : null).catch(() => null), b.set(m, v)), v;
    },
    loadMath(m) {
      let w = y.get(m);
      return w || (w = n(`${r}/${m.replace(/^\/+/, "")}`).then(async (v) => v.ok ? v.text() : null).catch(() => null), y.set(m, w)), w;
    },
    async loadFont(m) {
      const w = await n(m.url);
      if (!w.ok) throw new Error(`字体 HTTP ${w.status}`);
      return w.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: h };
}
function rd(e, t = fetch) {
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
const ga = /* @__PURE__ */ new Set();
async function od(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (ga.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), ga.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function vi(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await od(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function ad() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const sd = 5e3, id = 360;
function Si() {
  try {
    const e = ia.fetchProtected;
    return {
      apiPrefix: ia.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? yo(t) : t, n))
    };
  } catch {
    return null;
  }
}
function cd(e, t) {
  const [n, r] = A({ status: "idle" }), [o, a] = A(0), s = _(ad()).current, i = _(Si()).current;
  D(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const b = await Zu(s);
        d = b ? rd(b) : null;
      } else {
        const b = await _r(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!b.source) {
          if (u) {
            const y = ed.has(b.reason || "");
            r((h) => h.status === "generating" || y ? { status: "generating" } : { status: "unavailable", reason: b.reason || "not_kept", generate: b.generate });
          }
          return;
        }
        d = b.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, g = await vi(f.fonts, (b) => f.loadFont(b));
      if (u) {
        if (!g) {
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
  const c = n.status === "unavailable" ? n.generate : null, l = L(() => {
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
      if (u += 1, u > id) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      _r(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((g) => g + 1));
      }).catch(() => {
      });
    }, sd);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const ld = 3e3, ud = ["erase", "tables"];
function dd(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function fd(e) {
  return !!(e && e.fonts.length && ud.every((t) => e.features.has(t)));
}
async function hd(e, { signal: t, waitMs: n = ld } = {}) {
  const r = Si();
  if (!e || !r || dd()) return null;
  const o = (async () => {
    const c = (await _r(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !fd(c) || t != null && t.aborted ? null : await vi(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: wi(c.fonts) } : null;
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
function md(e) {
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
    switchSessionMode: g,
    jobRefreshRevision: b,
    sessionEpochRef: y,
    closingRef: h,
    activeLoadAbortRef: m
  } = e, [w, v] = A(""), [S, k] = A(""), [x, T] = A(null), [R, M] = A(null), [F, P] = A(null), [E, I] = A(!1), [O, N] = A(""), [$, K] = A([]), [W, V] = A(!1), [ce, ie] = A(() => ({
    source: null,
    translated: null
  })), [X, de] = A(
    Rn
  ), [Z, J] = A({
    loading: !0,
    percent: 4,
    text: dt.boot,
    stage: "progress",
    failed: !1
  });
  return D(() => {
    const Y = new AbortController(), re = y.current.value, te = qu({
      sessionEpochRef: y,
      closingRef: h,
      abort: Y,
      sessionEpoch: re
    });
    m.current = Y;
    const ae = Qe();
    if (h.current)
      return Y.abort(), () => {
        m.current === Y && (m.current = null);
      };
    let ee = !1;
    function B(fe, Se) {
      te.markFailed(), V(!0), J({
        loading: !1,
        percent: 100,
        text: fe,
        stage: "failed",
        failed: !0
      }), Ir({ percent: 100, text: Se, stage: "failed" });
    }
    function ne() {
      I(!0), ee || V(!0), J({
        loading: !1,
        percent: 100,
        text: dt.ready,
        stage: "ready",
        failed: !1
      }), Ir({ percent: 100, text: dt.ready, stage: "ready" });
    }
    function oe() {
      return l != null && l.documentId ? fa(
        l.documentId,
        l.revision
      ) : fu() ? hu : ae.resolveResourceUrl(Pr(r));
    }
    async function he() {
      var ue;
      let fe = { activeJobId: "", activeVersionId: "" };
      try {
        const we = await ((ue = ae.fetchDocument) == null ? void 0 : ue.call(ae, r));
        we && (fe = Bu(we));
      } catch {
      }
      const Se = Hu({
        link: fe,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!l
      });
      if (Se.kind === "follow-active-job") {
        if (te.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: Se.jobId
        }), Se.activeVersionId ? (l || u({
          type: "committed-source",
          documentId: r,
          revision: Se.activeVersionId,
          sessionIdentity: c
        }), g("source")) : g("compare");
        return;
      }
      if (Se.kind === "open-committed-source") {
        if (te.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: Se.revision,
          sessionIdentity: c
        }), g("source");
        return;
      }
      const me = oe();
      if (te.isInactive()) return;
      v(me), k(""), N(""), f(c);
      const U = await Nr({
        url: me,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: te,
        setBoot: J
      });
      if (!te.isInactive()) {
        if (!U) {
          B("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        T(U), ne();
      }
    }
    async function ke() {
      var We;
      const fe = !l, Se = !!(fe && ae.loadSessionSnapshot && ae.loadReaderOptionalArtifacts), me = Se ? ae.loadReaderOptionalArtifacts(t) : null, U = await ((We = ae.loadSessionSnapshot) == null ? void 0 : We.call(ae, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: fe && !Se
      })), ue = U ? {
        jobPayload: U.sourcePayload,
        manifestPayload: U.manifestPayload,
        readerMetadata: U.readerMetadata,
        regionsPayload: U.regions,
        readerErrors: U.readerErrors
      } : await ae.loadReaderPayload(t, {
        includeOptionalArtifacts: fe
      });
      if (te.isInactive()) return;
      let we = null;
      if (n && !r)
        if (U && U.linkedDocument !== void 0)
          we = U.linkedDocument;
        else {
          try {
            we = await ae.fetchDocumentByJobId(ca, t);
          } catch {
          }
          if (te.isInactive()) return;
        }
      const Ce = Cu(ue.jobPayload) || `${(we == null ? void 0 : we.document_id) || ""}`.trim();
      Ce && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Ce
      });
      const Oe = Uu({
        payloadDocumentId: Ce,
        linkedActiveJobId: `${(we == null ? void 0 : we.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(we == null ? void 0 : we.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (Oe.kind === "restore-committed-source") {
        if (te.isInactive()) return;
        u({
          type: "committed-source",
          documentId: Oe.documentId,
          revision: Oe.revision,
          sessionIdentity: c
        }), g("source");
        return;
      }
      const Ne = ae.resolveReaderSourcePdf(ue.manifestPayload), Ue = ae.resolveReaderTranslatedPdfUrl(ue.jobPayload, ue.manifestPayload), je = typeof Ne == "string" ? Ne : ae.resolveReaderArtifactUrl(Ne), qe = r || Ce, tt = l != null && l.documentId ? fa(
        l.documentId,
        l.revision
      ) : je || (qe ? ae.resolveResourceUrl(Pr(qe)) : ""), Je = l ? "" : Ue || "";
      v(tt || ""), k(Je), N(Du(ue.jobPayload, t)), d({
        jobPayload: ue.jobPayload || null,
        manifestPayload: ue.manifestPayload || null,
        sessionIdentity: c
      });
      let nt = null;
      const Ye = () => (nt = Je ? hd(t, { signal: te.signal }) : Promise.resolve(null), Vu({
        sourceFinal: tt || "",
        translatedFinal: nt.then((ge) => ge ? "" : Je),
        fence: te,
        setBoot: J
      })), ut = !!(tt || Je), _e = me && ut ? Ye() : null;
      _e == null || _e.catch(() => {
      });
      const Fe = (ge) => {
        te.isInactive() || (K(l ? [] : Gs(ge.regionsPayload)), ie(l ? { source: null, translated: null } : Il(ge.readerMetadata)), de(l ? Rn : ge.readerErrors ?? Rn), V(!0));
      };
      if (me ? (ee = !0, me.then(Fe)) : Fe(ue), !ut) {
        B(dt.failed, dt.failed);
        return;
      }
      const ze = await (_e ?? Ye());
      if (ze.status !== "inactive") {
        if (ze.status === "incomplete") {
          B("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        T(ze.sourceBytes), M(ze.translatedBytes), P(await nt ?? null), ne();
      }
    }
    async function be() {
      I(!1), T(null), M(null), P(null), K([]), V(!1), ie({ source: null, translated: null }), de(Rn), Kn(J, 8, dt.metadata, "metadata");
      try {
        if (s) {
          await he();
          return;
        }
        if (!t) {
          B(dt.failed, dt.failed);
          return;
        }
        await ke();
      } catch (fe) {
        if (te.isClosedOrStale() || (fe == null ? void 0 : fe.name) === "AbortError") return;
        te.markFailed();
        const Se = Number(fe == null ? void 0 : fe.status), me = `${(fe == null ? void 0 : fe.reason) || ""}`, U = Ku({ status: Se, reason: me, sessionJobId: t });
        if (U && (await Ju({
          apiPrefix: ca,
          documentId: U,
          expiredJobId: t
        }) || te.isClosedOrStale()))
          return;
        if (ju({
          status: Se,
          reason: me,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), g("source");
          return;
        }
        const ue = fe instanceof Error ? fe.message : dt.failed;
        B(ue, ue);
      }
    }
    return be(), () => {
      Y.abort(), m.current === Y && (m.current = null);
    };
  }, [t, r, o, a, s, i, l, b, n, c, u, d, f, g]), {
    sourceUrl: w,
    translatedUrl: S,
    sourceFile: x,
    translatedFile: R,
    translatedLayout: F,
    assetsReady: E,
    title: O,
    regions: $,
    regionsSettled: W,
    readerMetadata: ce,
    readerErrors: X,
    boot: Z
  };
}
function pd() {
  const e = _(!1), t = _(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = _u(), s = _({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = _(a), c = _(""), l = _(""), u = _(() => {
  }), d = L(() => u.current(), []), f = Lu({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: a,
    sessionIdentityRef: i,
    documentIdRef: c,
    sessionJobIdRef: l,
    switchToSourceMode: d
  }), {
    sessionJobId: g,
    documentId: b,
    sourceOnly: y,
    sourceViewOnly: h
  } = f, { mode: m, setMode: w, switchSessionMode: v } = zu(h);
  u.current = () => {
    v("source");
  }, i.current = a, c.current = b, l.current = g;
  const S = Ou({
    sessionJobId: g,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: k,
    scopedManifestPayload: x,
    jobStatus: T,
    jobTerminal: R,
    jobRefreshRevision: M,
    refreshJobArtifacts: F,
    refreshJobStatus: P
  } = S, E = md({
    sessionJobId: g,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: y,
    locationKey: n,
    sessionIdentity: a,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: S.publishPayload,
    clearPayload: S.clearPayload,
    switchSessionMode: v,
    jobRefreshRevision: M,
    sessionEpochRef: s,
    closingRef: e,
    activeLoadAbortRef: t
  }), I = L(() => {
    var N;
    e.current = !0, (N = t.current) == null || N.abort();
  }, []), O = j(
    () => ({
      fetchProtected: Qe().fetchProtected,
      jobId: g,
      jobPayload: k,
      manifestPayload: x,
      sourceUrl: E.sourceUrl,
      translatedUrl: E.translatedUrl,
      sourceOnly: h
    }),
    [g, k, x, E.sourceUrl, E.translatedUrl, h]
  );
  return {
    jobId: g,
    jobStatus: T,
    workflow: `${(k == null ? void 0 : k.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: R,
    documentId: b,
    sessionIdentity: a,
    sourceOnly: y,
    mode: m,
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
const gd = 160, yd = 8, bd = 0;
function wd() {
  const e = _(null), [t, n] = A(null), [r, o] = A(bd), a = L((s) => {
    e.current = s, n(s);
  }, []);
  return D(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (l) => {
      !Number.isFinite(l) || l < gd || o((u) => Math.abs(u - l) < yd ? u : l);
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
function vd(e) {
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
const sr = { source: 0, translated: 0 };
function Sd(e, t) {
  const {
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    sourceUrl: a,
    translatedUrl: s,
    sourceFile: i,
    translatedFile: c
  } = e, l = `${(t == null ? void 0 : t.identityKey) || ""}\0${a}\0${s}`, u = _(l);
  u.current = l;
  const [d, f] = A(() => ({
    identity: l,
    pages: sr
  })), [g, b] = A(() => ({ identity: l, tick: 0 })), y = d.identity === l ? d.pages : sr, h = g.identity === l ? g.tick : 0, m = vd({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: w } = m, v = L((P, E) => {
    u.current === l && f((I) => {
      const O = I.identity === l ? I.pages : sr;
      return O[E] === P && I.identity === l ? I : {
        identity: l,
        pages: { ...O, [E]: P }
      };
    });
  }, [l]), S = _(null), k = L(() => {
    S.current && clearTimeout(S.current);
    const P = l;
    S.current = setTimeout(() => {
      S.current = null, u.current === P && b((E) => ({
        identity: P,
        tick: E.identity === P ? E.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  D(() => (S.current && (clearTimeout(S.current), S.current = null), f((P) => P.identity === l && P.pages.source === 0 && P.pages.translated === 0 ? P : { identity: l, pages: { source: 0, translated: 0 } }), b((P) => P.identity === l && P.tick === 0 ? P : { identity: l, tick: 0 }), () => {
    S.current && (clearTimeout(S.current), S.current = null);
  }), [l]);
  const x = j(
    () => Math.max(y.source, y.translated),
    [y]
  ), T = w === "translated" ? y.translated : y.source || y.translated, R = t == null ? void 0 : t.userZoom, M = t == null ? void 0 : t.shellWidth, F = `${l}-${h}-${R}-${n}-${y.source}-${y.translated}-${M}`;
  return {
    ...m,
    numPagesByPane: y,
    hudNumPages: x,
    primaryNumPages: T,
    metricsTick: h,
    onNumPages: v,
    onMetrics: k,
    rowSyncRevision: F
  };
}
const xe = "data-reader-page", Pe = "data-reader-pane", Gn = "data-natural-height", ki = "reader-react-root", Ti = "reader-react-grid", Ei = "reader-react-scroll-shell", Pn = "reader-react-pdf-pane", Pi = "reader-react-pdf-page", qn = "reader-react-pdf-page-placeholder", vo = "reader-react-pdf-page-slot";
function Vn(e, t) {
  const n = e != null ? `[${xe}="${e}"]` : `[${xe}]`;
  return t ? `${n}[${Pe}="${t}"]` : n;
}
function So() {
  return `.${vo}[${xe}]`;
}
function Xn(e) {
  return Number(e.getAttribute(xe));
}
const xi = 0.25, Jn = 1, kd = 0.05, xn = 0.5, Td = 16, Ed = 8, Mi = Td + Ed, Pd = 720;
function jt() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Ri(e) {
  return Number.isFinite(e) && e < Pd;
}
function Ht(e, t = Number.POSITIVE_INFINITY) {
  return Ri(t) && (e === "source" || e === "translated") ? Jn : xn;
}
function pt(e) {
  return Number.isFinite(e) ? Math.min(Jn, Math.max(xi, e)) : xn;
}
function vn(e, t) {
  const n = pt(Number(e) + t * kd);
  return Math.round(n * 100) / 100;
}
function xd(e) {
  return Math.round(pt(e) * 100);
}
function Ii(e) {
  const n = (Number(e) || 0) - Mi;
  return Math.max(160, Math.floor(n));
}
function Md(e, t = xn) {
  const n = pt(t);
  return Ii((Number(e) || 0) * n);
}
function Rd(e, t) {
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
const Id = 8;
function Ad(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Id ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const Ai = 200, Nd = 960;
function _d(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function Ld(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < Nd ? "off" : e;
}
function Lr(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Cd(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function ya(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), a = Cd(Lr(e, n) + t, n);
  return Math.min(o, Math.max(1, a));
}
const $d = [
  "markdown",
  "annotations"
], Dd = $d;
function Ni(e) {
  return Dd.includes(e);
}
const Od = "retainpdf:reader:view:v1:", ba = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), Fd = /* @__PURE__ */ new Set([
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
function Cr(e) {
  return `${e || ""}`.trim();
}
function zd({
  documentId: e,
  jobId: t
}) {
  const n = Cr(e);
  if (n) return `document:${n}`;
  const r = Cr(t);
  return r ? `job:${r}` : "";
}
function Li(e) {
  const t = Cr(e);
  return t ? `${Od}${t}` : "";
}
function Bd(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function Hd(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!ba.has(t) || !ba.has(n) || t === n))
    return { left: t, right: n };
}
function Ud(e) {
  return e === null ? null : Ni(e) ? e : void 0;
}
function jd(e) {
  return Fd.has(e) ? e : void 0;
}
function Ci(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = Bd(t.anchor), r = Number(t.zoom), o = jd(t.mode), a = _d(t.spread), s = Hd(t.splitLayout), i = Ud(t.assistantPanel);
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
function Wd(e, t, n = "") {
  var f;
  const [r, o] = A(() => {
    var g;
    return ((g = He(n)) == null ? void 0 : g.zoom) ?? Ht(e, jt());
  }), a = _(r), s = _(n);
  a.current = r;
  const i = _(1), c = _(((f = He(n)) == null ? void 0 : f.zoom) !== void 0);
  D(() => {
    var y;
    if (s.current === n) return;
    s.current = n;
    const g = (y = He(n)) == null ? void 0 : y.zoom;
    c.current = g !== void 0;
    const b = g ?? Ht(e, jt());
    i.current = 1, a.current = b, o(b);
  }, [e, n]), D(() => {
    if (c.current) return;
    const g = Ht(e, jt()), b = a.current;
    Math.abs(g - b) < 5e-4 || (i.current = 1, a.current = g, o(g));
  }, [e]);
  const l = L((g, b) => {
    const y = pt(g), h = a.current;
    Math.abs(y - h) < 5e-4 || (i.current = (b == null ? void 0 : b.keepScroll) === !1 ? 1 : y / (h || 1), a.current = y, c.current = !0, Zt(s.current, { zoom: y }), o(y));
  }, []), u = L((g) => {
    l(vn(a.current, g));
  }, [l]), d = L((g) => {
    l(Ht(g));
  }, [l]);
  return De(() => {
    const g = i.current;
    Math.abs(g - 1) < 1e-3 || (i.current = 1, Rd(t == null ? void 0 : t.current, g));
  }, [r, t]), { userZoom: r, onZoomChange: l, stepZoom: u, resetZoom: d };
}
function Kd(e, t) {
  const [n, r] = A(() => {
    var u;
    return ((u = He(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = _(n === "off" ? "cover" : n), a = _(e), s = _(n);
  s.current = n;
  const i = _(t);
  i.current = t, D(() => {
    var d;
    if (a.current === e) return;
    a.current = e;
    const u = ((d = He(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const c = L((u) => {
    var d;
    u !== s.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), s.current = u, Zt(a.current, { spread: u }), r(u));
  }, []), l = L(() => {
    c(s.current === "off" ? o.current : "off");
  }, [c]);
  return { spread: n, setSpread: c, toggleSpread: l };
}
const qd = 160, Vd = 3e-3, wa = 50, Xd = 16, Jd = 800;
function Yd(e, t = 0) {
  const n = t === 1 ? Xd : t === 2 ? Jd : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-wa, Math.min(wa, r));
  return Math.exp(-o * Vd);
}
function Gd(e, t, n = 0) {
  return pt(e * Yd(t, n));
}
function Zd(e) {
  return Math.round(pt(e) * 100) / 100;
}
function Qd(e, t, n) {
  const r = pt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return pt(t) / r;
  const a = (o + Mi) / r;
  return Ii(a * pt(t)) / o;
}
function ef(e) {
  return Array.from(e.querySelectorAll(So()));
}
function tf(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function nf(e, t, n) {
  let r = null;
  for (const s of ef(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = tf(i, t, n);
    if ((!r || c < r.distance) && (r = { el: s, rect: i, distance: c }), c === 0) break;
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
function rf(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function $i(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${So()}[${xe}="${t.page}"][${Pe}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (rf(n, e).scrollLeft += a);
}
function of(e, t, n, r) {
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
const af = 600, sf = 1e3;
function cf(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || $i(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), sf);
  function l() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return l;
}
function lf(e, t, n) {
  const r = _(t);
  r.current = t;
  const o = _(n);
  o.current = n;
  const a = _(null), s = _(null), i = _(null);
  D(() => {
    if (!e) return;
    const c = () => {
      const u = a.current;
      if (a.current = null, !u) return;
      const d = Zd(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        tn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, tn(f.grid));
      }, af), s.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var g, b;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (g = i.current) == null || g.call(i), i.current = null;
        const y = s.current;
        y && (y.fallback && clearTimeout(y.fallback), s.current = null, tn(y.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: nf(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = Gd(d.target, u.deltaY, u.deltaMode);
      const f = Qd(d.start, d.target, ((b = d.anchor) == null ? void 0 : b.pageWidth) ?? 0);
      d.grid = of(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, qd);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), tn((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), De(() => {
    var l;
    const c = s.current;
    c && (s.current = null, c.fallback && clearTimeout(c.fallback), tn(c.grid), !(!e || !c.anchor) && ($i(e, c.anchor), (l = i.current) == null || l.call(i), i.current = cf(e, c.anchor)));
  }, [t, e]);
}
function uf(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = _(t), a = _(n), s = _(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: L((c) => {
    c !== o.current && (s.current(), a.current(c));
  }, []) };
}
const ko = 56;
function Di(e, t = ko) {
  return e.getBoundingClientRect().top + t;
}
function Oi(e, t) {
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
  const o = Xn(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const a = n.getBoundingClientRect(), s = a.height > 0 ? a.height : 1, i = Math.min(1, Math.max(0, (t - a.top) / s));
  return { el: n, page: o, fraction: i };
}
function Wt(e, t, n = ko) {
  if (!e)
    return null;
  const r = Vn(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = Di(e, n), i = Oi(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Rt(e, t, n = "auto", r, o = ko) {
  if (!e || !t)
    return !1;
  const a = Math.max(1, Math.floor(Number(t.page) || 1)), s = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(Vn(a, r))), i || (i = e.querySelector(Vn(a))), !i)
    return !1;
  const c = e.getBoundingClientRect(), l = i.getBoundingClientRect();
  if (c.height <= 0 || l.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = l.height > 0 ? l.height : i.offsetHeight, d = e.scrollTop + (l.top - c.top), f = Math.max(0, d + s * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function df(e, t, n = "smooth", r) {
  return Rt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function $r(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let a = !1, s = !1;
  const i = [], c = () => {
    var u;
    if (a) return;
    Rt(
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
function ff(e, t, n) {
  return $r(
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
function hf(e, t, n = !0, r = "", o) {
  const [a, s] = A(1);
  return D(() => {
    if (!n || t <= 0) {
      s(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let c = !1, l = null, u = 0;
    const d = Vn(void 0, o), f = () => {
      if (c) return;
      const y = Array.from(i.querySelectorAll(d));
      if (!y.length)
        return;
      const h = Di(i), m = Oi(y, h);
      m && s(m.page);
    }, g = () => {
      c || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, b = () => {
      if (c) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        l = setTimeout(b, 120);
        return;
      }
      f(), i.addEventListener("scroll", g, { passive: !0 });
    };
    return b(), () => {
      c = !0, l && clearTimeout(l), u && cancelAnimationFrame(u), i.removeEventListener("scroll", g);
    };
  }, [e, t, n, r, o]), a;
}
const mf = `canvas, .react-pdf__Page, .${Pi}, .${qn}`, va = /* @__PURE__ */ new WeakMap();
function pf(e) {
  const t = Number(e.getAttribute(Gn));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = va.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(mf), va.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function gf(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function yf(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(So()).forEach((r) => {
    const o = Xn(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = pf(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function bf(e, t, n = "", r) {
  const [o, a] = A(() => /* @__PURE__ */ new Map()), s = _(o), i = _(r);
  return i.current = r, De(() => {
    if (!t) {
      s.current.size !== 0 && (s.current = /* @__PURE__ */ new Map(), a(s.current));
      return;
    }
    let c = !1, l = 0, u = !1, d = !1;
    const f = () => {
      var k;
      if (c) return;
      const v = e.current;
      if (!v) return;
      const S = yf(v);
      gf(s.current, S) || (s.current = S, a(S)), u && !d && (d = !0, (k = i.current) == null || k.call(i));
    }, g = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    g();
    const b = window.setTimeout(g, 100), y = window.setTimeout(() => {
      u = !0, g();
    }, 300), h = window.setTimeout(g, 700), m = e.current;
    let w = null;
    return m && typeof ResizeObserver < "u" && (w = new ResizeObserver(() => g()), w.observe(m)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(b), window.clearTimeout(y), window.clearTimeout(h), w == null || w.disconnect();
    };
  }, [e, t, n]), o;
}
const wf = [0, 48, 140, 320, 560], vf = 700, Sf = [80, 200, 400], kf = 500, Tf = 50, Ef = /* @__PURE__ */ new Set([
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
]), Pf = 180, Sa = [0, 48, 140, 320, 700, 1200];
function xf(e, t) {
  var E;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = _(
    ((E = He(a)) == null ? void 0 : E.anchor) || { page: 1, fraction: 0 }
  ), c = _(null), l = _(!1), u = _(r), d = _(null), f = _(null), g = _(null), b = _(null), y = _(a), h = _(""), m = _(n);
  m.current = n;
  const w = L(() => {
    var I;
    (I = d.current) == null || I.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), v = L(() => {
    !l.current && c.current == null || (w(), g.current != null && (clearTimeout(g.current), g.current = null), c.current = null, l.current = !1);
  }, [w]), S = L((I = !1) => {
    b.current != null && (clearTimeout(b.current), b.current = null);
    const O = () => {
      b.current = null, Zt(y.current, {
        anchor: Ge(i.current)
      });
    };
    I ? O() : b.current = setTimeout(O, Pf);
  }, []), k = L((I) => {
    i.current = Ge(I), c.current = null, g.current != null && clearTimeout(g.current), g.current = setTimeout(() => {
      g.current = null, l.current = !1;
    }, Tf);
  }, []);
  D(() => {
    if (!o)
      return;
    let I = !1, O = null, N = null, $ = null;
    const K = () => {
      if (I) return;
      const W = e.current;
      if (!W) {
        $ = setTimeout(K, 50);
        return;
      }
      O = W, N = () => {
        if (l.current)
          return;
        const V = Wt(O, m.current);
        V && (i.current = V, S());
      }, O.addEventListener("scroll", N, { passive: !0 }), l.current || N();
    };
    return K(), () => {
      I = !0, $ != null && clearTimeout($), O && N && O.removeEventListener("scroll", N);
    };
  }, [o, r, n, e, S]), D(() => {
    if (!o) return;
    const I = e.current;
    if (!I) return;
    const O = (N) => {
      N.metaKey || N.ctrlKey || N.altKey || Ef.has(N.key) && v();
    };
    return I.addEventListener("wheel", v, { passive: !0 }), I.addEventListener("touchmove", v, { passive: !0 }), window.addEventListener("keydown", O), () => {
      I.removeEventListener("wheel", v), I.removeEventListener("touchmove", v), window.removeEventListener("keydown", O);
    };
  }, [o, e, v]), De(() => {
    var O;
    if (y.current === a) return;
    S(!0), w(), g.current != null && (clearTimeout(g.current), g.current = null), y.current = a, h.current = "";
    const I = (O = He(a)) == null ? void 0 : O.anchor;
    i.current = I ? Ge(I) : { page: 1, fraction: 0 }, c.current = null, l.current = !!a, u.current = r;
  }, [a, r, S, w]), D(() => {
    var O;
    if (!o || !s || !a || h.current === a) return;
    h.current = a;
    const I = Ge(
      ((O = He(a)) == null ? void 0 : O.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = I, c.current = I, l.current = !0, w(), d.current = $r(
      () => e.current,
      I,
      {
        behavior: "auto",
        pane: m.current,
        delaysMs: Sa,
        onDone: () => k(I)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(I);
    }, Math.max(...Sa) + 160), () => w();
  }, [o, s, a, e, k, w]), D(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, w();
      return;
    }
    const I = c.current ? Ge(c.current) : Ge(i.current);
    return l.current = !0, c.current = I, i.current = I, w(), d.current = $r(
      () => e.current,
      I,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: wf,
        onDone: () => k(I)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(I);
    }, vf), () => {
      w();
    };
  }, [r, o, n, e, k, w]), D(() => () => {
    w(), g.current != null && (clearTimeout(g.current), g.current = null), S(!0);
  }, [w, S]);
  const x = L(() => {
    const I = Wt(
      e.current,
      m.current
    );
    return Ge(I || i.current);
  }, [e]), T = L(() => {
    l.current = !0;
    const I = Wt(
      e.current,
      m.current
    ), O = Ge(I ?? i.current);
    return i.current = O, c.current = O, S(), O;
  }, [e, S]), R = L((I, O, N) => {
    const $ = N || m.current, K = Fi(I, O || 1), W = { page: K, fraction: 0 };
    i.current = W, l.current = !0, c.current = W, S(), w(), df(e.current, K, "smooth", $), d.current = ff(
      () => e.current,
      K,
      {
        behavior: "auto",
        pane: $,
        delaysMs: Sf,
        onDone: () => k(W)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(W);
    }, kf);
  }, [e, k, w, S]), M = L(() => Ge(i.current), []), F = L(() => l.current, []), P = L(() => {
    if (!l.current || !c.current)
      return;
    const I = Ge(c.current);
    Rt(
      e.current,
      I,
      "auto",
      m.current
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
function Mf(e, t) {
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
const Rf = [0, 80, 200, 400, 800], If = 120, Af = 400;
function Nf(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = _(a);
  d.current = a;
  const f = _(s);
  f.current = s;
  const g = _(i);
  g.current = i;
  const b = _(n);
  b.current = n, D(() => {
    var S, k;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const y = pu(), h = Mf(y, f.current);
    if (h == null && (y != null && y.blockId) && !u) return;
    const m = zi(y, h, { jobId: c, documentId: l });
    if (t.current === m)
      return;
    if (h == null) {
      t.current = m, (S = b.current) == null || S.call(b);
      return;
    }
    t.current = m, y && ((k = g.current) == null || k.call(g, y, h));
    const w = [];
    let v = 0;
    for (const x of Rf)
      v = Math.max(v, x), w.push(
        setTimeout(() => {
          d.current(h);
        }, x)
      );
    return w.push(
      setTimeout(() => {
        var x;
        (x = b.current) == null || x.call(b);
      }, v + If)
    ), () => {
      for (const x of w) clearTimeout(x);
    };
  }, [r, o, c, l, t, u]);
}
function _f(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Lf(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = Af,
    jobId: i,
    documentId: c,
    applyReaderSearch: l
  } = e, u = _(a);
  u.current = a;
  const d = _(l);
  d.current = l;
  const f = _(0);
  D(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const g = setTimeout(() => {
      var m;
      const b = ((m = globalThis.location) == null ? void 0 : m.search) || "", y = Rl(b, o, u.current);
      if (f.current = o, y === null) return;
      const h = `${new URLSearchParams(y).get("block_id") || ""}`.trim();
      t.current = zi(
        { blockId: h },
        o,
        { jobId: i, documentId: c }
      ), (d.current || _f)(y);
    }, s);
    return () => clearTimeout(g);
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
function Cf(e) {
  const t = _(""), [n, r] = A(!1), o = L(() => r(!0), []), a = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  Nf(a, t, o), Lf(e, t, n);
}
const nn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function $f(e) {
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
function Df(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = Bi(r, t, n);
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
function Of(e) {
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
function Ff(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function zf(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Bf(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function Hf(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Ta = [250, 500, 1e3, 2e3, 4e3], ir = [80, 160, 320, 640, 1e3, 1500], Ea = [250, 500, 1e3, 2e3, 4e3, 5e3];
function Dr(e, t) {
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
function To(e) {
  return Cl(e) ? `${e.code || ""}`.trim() : "";
}
function In(e, t) {
  const n = To(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function Uf(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (Bi(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      a = $l(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      a = c;
      const l = To(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = ir[Math.min(s, ir.length - 1)];
    if (await Dr(i, r), s >= ir.length + 2) throw a;
  }
}
function jf({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = A(nn), s = _(o), i = _("");
  s.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = wn(l) ? l : "";
  return D(() => {
    if (!n || !c) {
      i.current = "", s.current = nn, a(nn);
      return;
    }
    const d = r === void 0 ? hi() : r, f = i.current === c;
    if (i.current = c, !d) {
      const v = {
        ...f ? s.current : nn,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      s.current = v, a(v);
      return;
    }
    const g = new AbortController();
    let b = !1;
    const y = {
      ...f ? s.current : nn,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    s.current = y, a(y);
    const h = (v) => {
      g.signal.aborted || a((S) => {
        const k = v(S);
        return s.current = k, k;
      });
    }, m = async () => {
      let v = 0;
      for (; !g.signal.aborted; )
        try {
          const S = await d.fetchLayout(c, { signal: g.signal });
          b = !0, h((k) => ({
            ...k,
            layoutByPage: $f(S),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (S) {
          if ((S == null ? void 0 : S.name) === "AbortError") return;
          const k = To(S);
          if (!(k === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !k)) {
            h((T) => ({
              ...T,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: In(S, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            h((T) => ({
              ...T,
              connection: "terminal",
              jobStatus: l,
              error: ""
            }));
            return;
          }
          h((T) => ({
            ...T,
            connection: "connecting",
            jobStatus: l,
            error: In(S, "正在等待 OCR 版面数据")
          })), await Dr(Ta[Math.min(v, Ta.length - 1)], g.signal).catch(() => {
          }), v += 1;
        }
    };
    return (async () => {
      if (await m(), !b || g.signal.aborted) return;
      let v = 0;
      for (; !g.signal.aborted; ) {
        u || h((S) => ({
          ...S,
          connection: S.lastSeq > 0 ? "reconnecting" : "connecting",
          jobStatus: l,
          // 保留已有错误：首页还没提交（lastSeq 为 0）时恰恰是最容易出错的阶段，
          // 此前这里把它清成空串，UI 于是一直显示「连接中」，用户看到的是
          // "正在努力"，实际可能已经在反复失败。
          error: S.error
        }));
        try {
          await d.streamEvents(c, {
            afterSeq: s.current.lastSeq,
            signal: g.signal,
            onEvent: async (S) => {
              if (S.seq <= s.current.lastSeq) return;
              let k;
              try {
                k = await Uf(
                  c,
                  S,
                  s.current,
                  g.signal,
                  d
                );
              } catch (x) {
                if ((x == null ? void 0 : x.name) === "AbortError" || g.signal.aborted) throw x;
                h((T) => ({
                  ...T,
                  lastSeq: Math.max(T.lastSeq, S.seq),
                  error: In(x, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              h((x) => {
                const T = Df(x, S, k);
                return u ? {
                  ...T,
                  connection: "terminal",
                  jobStatus: l
                } : {
                  ...T,
                  jobStatus: l
                };
              }), v = 0;
            }
          });
        } catch (S) {
          if ((S == null ? void 0 : S.name) === "AbortError" || g.signal.aborted) return;
          h((k) => ({
            ...k,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: In(S, "实时译文连接已中断，正在重连")
          }));
        }
        if (g.signal.aborted) return;
        if (u) {
          h((S) => ({
            ...S,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await Dr(Ea[Math.min(v, Ea.length - 1)], g.signal).catch(() => {
        }), v += 1;
      }
    })(), () => g.abort();
  }, [n, r, c, u]), o;
}
function Wf(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), c = Number(s.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function Kf(e, t = !0) {
  const [n, r] = A(() => /* @__PURE__ */ new Map());
  return D(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = Qe().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(Wf(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const qf = 4500;
function Vf(e) {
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
const Xf = /* @__PURE__ */ new Set(["book", "translate"]);
function Hi(e) {
  return !!(e.jobId && e.sourceUrl && Xf.has(e.workflow));
}
function Jf(e) {
  return !!(Hi(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function Yf() {
  const e = pd(), t = Hi({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = Jf({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = _({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !wn(o) && (r.current.running = !0);
  const a = jf({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: c, bindShell: l } = wd(), u = Kf(e.jobId, !e.sourceOnly), d = zd({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: g, onZoomChange: b } = Wd(e.mode, s, d);
  lf(i, g, b);
  const y = Sd(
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
  ), h = _(null), { spread: m, toggleSpread: w } = Kd(d, () => {
    var X;
    return (X = h.current) == null ? void 0 : X.call(h);
  }), v = Ld(m, y.compareMode, c), S = v === "off" ? e.mode : `${e.mode}:${v}`, {
    beginModeSwitch: k,
    goToPage: x,
    repinIfRestoring: T
  } = xf(s, {
    primaryPane: y.primaryPane,
    mode: S,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: y.primaryNumPages > 0
  });
  h.current = k, D(() => {
    T();
  }, [c, T]);
  const R = bf(
    s,
    y.compareMode,
    y.rowSyncRevision,
    T
  ), M = hf(
    s,
    y.primaryNumPages,
    !e.boot.loading,
    `${S}-${g}-${y.metricsTick}`,
    y.primaryPane
  ), F = L((X, de) => {
    var J, Y;
    const Z = Math.max(
      Number(y.hudNumPages) || 0,
      Number(y.primaryNumPages) || 0,
      Number((J = y.numPagesByPane) == null ? void 0 : J.source) || 0,
      Number((Y = y.numPagesByPane) == null ? void 0 : Y.translated) || 0
    );
    x(X, Z, de);
  }, [x, y.hudNumPages, y.primaryNumPages, y.numPagesByPane]), [P, E] = A(null), I = _(null), O = L((X) => {
    I.current && clearTimeout(I.current), E(X), X && (I.current = setTimeout(() => E(null), qf));
  }, []);
  D(() => () => {
    I.current && clearTimeout(I.current);
  }, []);
  const N = L((X) => {
    const de = or(e.regions, X);
    return de ? aa(de, y.primaryPane).page : null;
  }, [e.regions, y.primaryPane]), $ = L((X, de) => {
    const Z = de || y.primaryPane, J = typeof X == "object" && X ? `${X.block_id || ""}`.trim() : "", Y = typeof X == "object" && X ? `${X.image_url || ""}`.trim() : "", re = typeof X == "object" && X ? X.page_idx != null ? Number(X.page_idx) + 1 : X.page != null ? Number(X.page) : null : typeof X == "number" ? X + 1 : null, te = Al(e.regions, Y, re) || or(e.regions, J) || (typeof X == "object" ? Nl(e.regions, X) : null);
    let ae = te ? aa(te, Z).page : null;
    ae == null && (ae = Vf(X)), !(ae == null || ae < 1) && (O(te), F(ae, Z));
  }, [O, F, y.primaryPane, e.regions]);
  Cf({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: y.hudNumPages || 0,
    currentPage: M,
    goToPage: F,
    resolveBlockPage: N,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (X) => {
      O(or(e.regions, X.blockId));
    }
  });
  const { setModeKeepingPage: K } = uf({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: k
  });
  D(() => {
    O(null);
  }, [f, O]);
  const W = !e.boot.loading && !e.boot.failed, V = j(() => ({ bindShell: l, shellEl: i, shellWidth: c, shellRef: s }), [l, i, c, s]), ce = j(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), ie = j(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: g,
    onZoomChange: b,
    spread: m,
    layoutSpread: v,
    toggleSpread: w,
    shell: V,
    panes: y,
    sessionFiles: ce,
    rowHeights: R,
    goToPage: F,
    activeRegion: P,
    jumpToAnchor: $,
    setModeKeepingPage: K,
    download: e.download,
    showHud: W,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, V, y, ce, R, F, P, $, K, W, g, b, m, v, w, d, a, n, u]);
  return j(() => ({
    ...ie,
    currentPage: M
  }), [ie, M]);
}
const Gf = [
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
], Zf = [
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
function Qf(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of Gf)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function eh(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const th = ".reader-notes-panel";
function Ui(e) {
  return e instanceof Element ? !!e.closest(th) : !1;
}
function nh(e) {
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
    enabled: g = !0
  } = e;
  D(() => {
    if (!g)
      return;
    const b = (y) => {
      var w, v;
      if (y.defaultPrevented || y.metaKey || y.ctrlKey || y.altKey || eh(y.target) || Ui(y.target))
        return;
      const h = y.key, m = Qf(h);
      if (m) {
        if (m.mode) {
          if (n && m.mode !== "source")
            return;
          y.preventDefault(), r(m.mode);
          return;
        }
        if (m.action === "spread") {
          if (!d || t === "compare" || y.repeat) return;
          y.preventDefault(), d();
          return;
        }
        if (m.action === "doc-dark") {
          if (!l || y.repeat) return;
          y.preventDefault(), l();
          return;
        }
        if (!(m.requiresPages && i <= 0)) {
          if (y.preventDefault(), f && m.action.startsWith("zoom-")) {
            m.action === "zoom-reset" ? (w = f.current) == null || w.zoomReset() : (v = f.current) == null || v.zoomBy(m.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (m.action) {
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
              c(ya(s, 1, u, i));
              return;
            case "prev-page":
              c(ya(s, -1, u, i));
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
    g,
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
const Ie = { size: 16, strokeWidth: 1.75 }, Pa = { size: 12, strokeWidth: 1.75 }, rh = "retainpdf:soft-reader-close";
function oh() {
  return new URL("./index.html", window.location.href).href;
}
function ah() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: rh },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function sh(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function ih() {
  if (!(typeof window > "u") && !ah()) {
    if (sh(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(oh());
  }
}
function ch({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ p("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function lh({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ C(ch, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), ih();
  }, children: [
    /* @__PURE__ */ p(io, { className: "reader-close-home-icon", ...Ie, "aria-hidden": !0 }),
    /* @__PURE__ */ p("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const uh = 3e3, dh = 8;
async function fh(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function hh(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function mh(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = uh;
  const r = [], o = (s, i, c) => {
    const l = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = hh(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const g = c ? `${c}.${u}` : `${u}`, b = { id: g, title: f, page: null, level: i, children: [] };
      r.push({ node: b, dest: d.dest }), l.push(b), i < dh && Array.isArray(d.items) && d.items.length && (b.children = o(d.items, i + 1, g));
    }
    return l;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await fh(e, i);
  })), a;
}
function ji(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function ph(e, t) {
  let n = null;
  for (const r of ji(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const kt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), gh = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, yh = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, bh = {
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
}, xa = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function wh(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => xa(o ?? a ?? "", gh)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => xa(o ?? a ?? "", yh)).replace(/\\([a-zA-Z]+)/gu, (r, o) => bh[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function vh(e) {
  return kt(e.translatedBlockText) || kt(e.translated.text) || kt(e.source.text);
}
const Sh = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function kh(e) {
  const t = [];
  for (const n of e) {
    if (!Sh(n)) continue;
    const r = wh(vh(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    a && a.text === r && a.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const Th = 24, Eh = 60;
function Ma(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Th), o = Math.min(e.length, n + t.length + Eh), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function Ph(e, t, n = 200) {
  const r = kt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = kt(a.translatedBlockText) || kt(a.translated.text), c = i ? Ma(i, r) : null, l = c ?? Ma(kt(a.source.text), r);
    if (l && (o.push({ itemId: a.itemId, page: s, side: c ? "translated" : "source", ...l }), o.length >= n))
      break;
  }
  return o;
}
function An(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function cn(e, t) {
  const n = kt(t).toLowerCase();
  if (!n || !e) return An(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${An(e.slice(a, s))}<mark class="reader-find-mark">${An(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + An(e.slice(a));
}
function xh(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Mh = /^data-[a-z0-9-]+$/;
function Ra(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Rh(e, t, n = "") {
  if (!t.length) return cn(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += cn(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([c]) => Mh.test(c)).map(([c, l]) => ` ${c}="${Ra(l)}"`).join("");
    o += `<mark class="${Ra(s.className)}"${i}>${cn(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + cn(e.slice(a), n);
}
function Re(e) {
  return typeof e == "string" ? e : "";
}
function Ih(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function Ah(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Nh(e) {
  return {
    source: Re(e == null ? void 0 : e.source_text) || Re(e == null ? void 0 : e.unit_source_text),
    translated: Re(e == null ? void 0 : e.protected_translated_text) || Re(e == null ? void 0 : e.translated_text)
  };
}
const _h = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function Wi(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Lh(e) {
  const t = Wi(e).sort((r, o) => Re(r.ts).localeCompare(Re(o.ts)));
  return t.length ? [
    { text: Re(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Re(r.new_text),
      label: _h[Re(r.source)] || Re(r.source) || "修订",
      ts: Re(r.ts),
      reason: Re(r.reason)
    }))
  ].reverse() : [];
}
function Ch(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function $h(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Re(r.finished_at) || Re(n.finished_at) || "";
}
function Dh(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = Wi(e).sort((a, s) => Re(a.ts).localeCompare(Re(s.ts)));
  for (const a of o) {
    const s = new Date(Re(a.ts)).getTime(), i = Re(a.reader_item_id) || Re(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, Re(a.new_text));
  }
  return n;
}
const Oh = {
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
function Fh(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Oh[Re(n.kind)] || Re(n.kind) || "问题", o = Re(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const zh = /* @__PURE__ */ new Set(["text", "formula"]);
function Eo(e) {
  return zh.has(e);
}
function Ki(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || Eo(Ke(n));
}
function Bh(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !Eo(Ke(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const Hh = 300, Uh = 72;
function jh(e, t) {
  if (e.width >= Hh && e.height >= Uh)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const Wh = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function Kh(e, t, n) {
  return e.flatMap((r) => {
    if (!Wh.has(Ke(r.region))) return [];
    const o = ct(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function Ia(e, t, n) {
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
async function qh(e) {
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
const Vh = "reader-text-hover-copy", Xh = "reader-text-hover-edit", Jh = "reader-text-hover-zoom", Yh = "reader-text-hover-id";
function Gh(e = typeof window > "u" ? "" : window.location.search) {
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
const Zh = 26, Qh = 220;
function em(e, t = Qh) {
  return e.height < Zh * 2 || e.width < t;
}
function tm({ state: e }) {
  return /* @__PURE__ */ p(e === "copied" ? co : e === "failed" ? yt : lo, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 });
}
function nm({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [c, l] = A("idle"), [u, d] = A("idle"), [f] = A(() => Gh()), g = _([]), b = (e == null ? void 0 : e.itemId) || "";
  if (D(() => {
    l("idle"), d("idle");
    const k = g.current;
    return () => {
      k.forEach((x) => window.clearTimeout(x)), g.current = [];
    };
  }, [b]), !e) return null;
  const y = _l(e.highlight.region, t), h = Ke(e.highlight.region), m = (k, x) => async (T) => {
    T.preventDefault(), T.stopPropagation();
    const R = await qh(k);
    x(R ? "copied" : "failed"), g.current.push(window.setTimeout(() => x("idle"), 1200));
  }, w = h === "formula" ? "复制 LaTeX" : "复制", v = a || e.rect, S = s || (em(v) ? "outside" : "inside");
  return /* @__PURE__ */ p("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ p(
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
          "data-placement": S,
          style: S === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ p(
              Nn,
              {
                className: Yh,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: m(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && Eo(h) ? /* @__PURE__ */ p(
              Nn,
              {
                className: Xh,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ p(Mr, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null,
            y ? /* @__PURE__ */ p(
              Nn,
              {
                className: Vh,
                state: c,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: c === "copied" ? "已复制" : c === "failed" ? "复制失败" : w,
                onClick: m(y, l),
                children: /* @__PURE__ */ p(tm, { state: c })
              }
            ) : null,
            o ? /* @__PURE__ */ p(
              Nn,
              {
                className: Jh,
                state: "idle",
                label: "放大看这一块",
                title: h === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ p(Ol, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function rm(e, t) {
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
function om(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = ct(
      rm(e, a),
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
const am = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', sm = 256, rn = /* @__PURE__ */ new Map();
function im(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function Vi(e) {
  const t = `${e || ""}`, { text: n, slots: r } = ui(t, { bareLatex: !0 }), o = im(n), a = uu(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = rn.get(t);
  if (!s && (s = di(o, r), rn.set(t, s), rn.size > sm)) {
    const i = rn.keys().next().value;
    i !== void 0 && rn.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function cr(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function ht(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function cm(e, t) {
  const n = e.typography, r = ht(t) || 1, o = ht(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = cr(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(s, i * r)), l = ht(n == null ? void 0 : n.fit_min_font_size_pt), u = ht(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), g = o ? o * r : c, b = ht(n == null ? void 0 : n.leading_em), y = [
    ht(n == null ? void 0 : n.padding_top_pt) || 0,
    ht(n == null ? void 0 : n.padding_right_pt) || 0,
    ht(n == null ? void 0 : n.padding_bottom_pt) || 0,
    ht(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((h) => h * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || am,
    fontSizePx: Math.max(d, Math.min(f, g)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: b ? 1 + b : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (cr(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : cr(e.kind) ? "center" : "justify",
    padding: y,
    exact: !!o
  };
}
function lm(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: a } = r, s = /* @__PURE__ */ new Map(), i = (d) => {
    const f = s.get(d);
    if (f !== void 0) return f;
    const { width: g, height: b } = e(d), y = g <= t + 0.5 && b <= n + 0.5;
    return s.set(d, y), y;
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
const um = 512, on = /* @__PURE__ */ new Map();
let Or = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Or += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Or += 1;
}));
function dm(e, t, n, r) {
  return [
    Or,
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
function Po({ item: e, pageScale: t }) {
  const n = _(null), r = j(
    () => Vi(e.translatedText),
    [e.translatedText]
  ), [o, a] = A(r.fallbackHtml), s = j(
    () => cm(e, t),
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
    const [f, g, b, y] = s.padding, h = Math.max(1, e.rect.width - y - g), m = Math.max(1, e.rect.height - f - b), w = dm(o, h, m, s);
    let v = on.get(w);
    if (v === void 0 && (v = lm(
      (S) => (d.style.fontSize = `${S}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      h,
      m,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), on.set(w, v), on.size > um)) {
      const S = on.keys().next().value;
      S !== void 0 && on.delete(S);
    }
    d.style.fontSize = `${v.toFixed(2)}px`;
  }, [o, e.rect.height, e.rect.width, s]);
  const [i, c, l, u] = s.padding;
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
        padding: `${i}px ${c}px ${l}px ${u}px`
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
function fm({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = j(
    () => om(e, t, n, r),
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
        Po,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const hm = Jt(fm);
function mm({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((a) => t.has(a.itemId) && a.itemId !== r);
  return o.length ? /* @__PURE__ */ p("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((a) => {
    const s = a.highlight.pageSize.width;
    return /* @__PURE__ */ C("div", { className: "reader-edited-block", "data-reader-edited-id": a.itemId, children: [
      /* @__PURE__ */ p(
        Po,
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
      /* @__PURE__ */ p("span", { className: "reader-edited-badge", style: { left: a.rect.left, top: a.rect.top }, children: "待排版" })
    ] }, a.itemId);
  }) }) : null;
}
const pm = Jt(mm), Xi = 24, vt = Xi * 2 + 4, mt = 24, gm = 4, ym = 6, It = (e) => e.left + e.width, Pt = (e) => e.top + e.height;
function ln(e, t) {
  const n = Math.min(It(e), It(t)) - Math.max(e.left, t.left), r = Math.min(Pt(e), Pt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Aa = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= It(t) && r >= t.top && r <= Pt(t);
}, bm = (e) => e.height > 40 && e.height > e.width * 2.5;
function wm(e, t, n) {
  if (!t.length || e.height < mt || e.width < n + 8) return null;
  const r = Math.max(...t.map(Pt)), o = It(e) - 4 - n;
  for (const a of [r, Pt(e) - 2]) {
    const s = Math.max(e.top, a - mt), i = { left: o, top: s, width: n, height: mt };
    if (!t.some((c) => ln(i, c) > 0)) return s - e.top;
  }
  return null;
}
function vm(e, t) {
  const n = [], r = (a) => {
    const s = Xi + gm, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: It(e), top: i, width: s, height: vt } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: vt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - mt - 3, width: vt, height: mt + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: Pt(e), width: vt, height: mt + 3 } }), r(!0);
  const o = wm(e, t, vt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: It(e) - 4 - vt, top: e.top + o, width: vt, height: mt } }), n;
}
function Sm(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((w) => w.width > 0 && w.height > 0 && !bm(w)), i = s.filter((w) => Aa(w, t)), c = s.filter((w) => !Aa(w, t)), l = n.filter((w) => w !== t && ln(w, t) < t.width * t.height * 0.5), u = vm(t, i).filter(({ box: w, overhang: v }) => {
    const S = v ? ym : 0;
    return w.left >= -S && It(w) <= r + S && w.top >= 0 && Pt(w) <= o;
  }), d = ({ placement: w, tailTop: v }) => v === void 0 ? { placement: w } : { placement: w, tailTop: v }, f = ({ box: w }) => !c.some((v) => ln(w, v) > 0), g = u.filter((w) => w.placement !== "tail"), b = g.find((w) => f(w) && !l.some((v) => ln(w.box, v) > 0));
  if (b) return d(b);
  const y = g.find(f) || u.find((w) => w.placement === "tail" && f(w));
  if (y) return d(y);
  let h = null, m = Number.POSITIVE_INFINITY;
  for (const w of u) {
    const v = c.reduce((S, k) => S + ln(w.box, k), 0);
    v < m && (h = w, m = v);
  }
  return h ? d(h) : { placement: "outside" };
}
function km(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - mt - 3 : Pt(r);
  return t >= r.left - 4 && t <= r.left + vt + 4 && n >= a && n <= a + mt + 3;
}
const lr = (e) => e.left + e.width, ur = (e) => e.top + e.height;
function Tm(e, t, n = 3, r = 6) {
  let o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > lr(e) || d < e.top || d > ur(e) || (o = Math.min(o, l.left), a = Math.min(a, l.top), s = Math.max(s, lr(l)), i = Math.max(i, ur(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, a - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(lr(e) + r, s + n) - c.left, c.height = Math.min(ur(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function Em(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function Pm(e, t, n, r) {
  const [o, a] = A(null);
  return De(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? Em(s) : [], c = Ke(t.highlight.region) === "figure", l = i.length && !c ? Tm(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: l, ...Sm({ frame: l, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function Ji(e) {
  return e.isComposing || e.keyCode === 229;
}
function xm({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = A(null), [i, c] = A(!1), [l, u] = A([]), [d, f] = A(""), [g, b] = A(""), [y, h] = A(!1), [m, w] = A(null), [v, S] = A([]), k = r.drafts, x = r.generation, T = L(async (P, E) => {
    if (e)
      try {
        u(Lh(await e.fetchRevisions(P, E)));
      } catch {
        u([]);
      }
  }, [e]);
  D(() => {
    if (s(null), u([]), w(null), S([]), b(""), !e || !t || !n) return;
    let P = !1;
    return c(!0), e.loadItem(t, n).then((E) => {
      if (P) return;
      const I = E == null ? void 0 : E.item;
      if (!I) throw new Error("找不到这一段的译文。");
      const O = `${(E == null ? void 0 : E.item_id) || n}`, { source: N, translated: $ } = Nh(I);
      s({ readerItemId: n, itemId: O, source: N, current: $ }), f(k.get(n) ?? $);
    }).catch((E) => {
      P || w({ tone: "error", message: (E == null ? void 0 : E.message) || "读取这段译文失败。" });
    }).finally(() => {
      P || c(!1);
    }), T(t, n), () => {
      P = !0;
    };
  }, [e, t, n, T]);
  const R = L((P) => {
    f(P), n && k.set(n, P);
  }, [n, k]), M = L(async (P, E) => {
    if (!e || !a || y) return !1;
    const I = P ?? d;
    if (!I.trim()) return !1;
    h(!0), w(null), S([]);
    try {
      const O = await e.revise(t, a.itemId, {
        translated_text: I,
        source: "user",
        reason: (E ?? g).trim() || "在阅读页手动修改",
        ...x.current != null ? { expected_generation: x.current } : {}
      }), N = Number(O == null ? void 0 : O.generation);
      return Number.isFinite(N) && (x.current = N), k.delete(a.readerItemId), s({ ...a, current: I }), f(I), b(""), (O == null ? void 0 : O.changed) === !1 ? w({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, I), w({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), T(t, a.readerItemId), !0;
    } catch (O) {
      const N = O;
      return (N == null ? void 0 : N.reason) === "generation_mismatch" && (x.current = null), w({ tone: "error", message: (N == null ? void 0 : N.message) || "保存失败，请稍后再试。" }), S(Fh(N == null ? void 0 : N.issues)), !1;
    } finally {
      h(!1);
    }
  }, [e, a, y, d, g, t, o, T, k, x]), F = L(() => {
    n && k.delete(n);
  }, [n, k]);
  return {
    loading: i,
    loaded: (a == null ? void 0 : a.readerItemId) === n ? a : null,
    history: l,
    draft: d,
    setDraft: R,
    reason: g,
    setReason: b,
    saving: y,
    status: m,
    issues: v,
    save: M,
    discardDraft: F
  };
}
const Yi = "reader-inline-edit";
function Mm({ text: e }) {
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
    /* @__PURE__ */ p("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ p("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function Rm({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var F;
  const s = e.itemId, i = xm({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = A(!1), [u, d] = A(!1), f = _(null), g = jh(e.rect, t), b = j(() => Bh(o), [o]), y = b.indexOf(s), { loaded: h } = i, m = i.saving || i.loading, w = n.blockedReason, v = !h || i.draft === h.current, { close: S, select: k } = n, x = L((P) => {
    const E = b[y + P];
    E && (k(E), a == null || a(E));
  }, [b, y, k, a]), T = L(() => {
    i.discardDraft(), S();
  }, [i, S]), R = L(async (P, E) => {
    await i.save(P, E) && S();
  }, [i, S]);
  D(() => {
    const P = (E) => {
      !E.altKey || E.key !== "ArrowUp" && E.key !== "ArrowDown" || (E.preventDefault(), x(E.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", P), () => window.removeEventListener("keydown", P);
  }, [x]), De(() => {
    const P = f.current;
    if (!P) return;
    P.style.height = "auto";
    const E = g.mode === "inline" ? g.minHeight : 0;
    P.style.height = `${Math.max(E, P.scrollHeight + 2)}px`;
  }, [i.draft, h, g.mode, g.mode === "inline" ? g.minHeight : 0]);
  const M = g.mode === "inline" ? { left: g.left, top: g.top, width: g.width } : { left: g.left, width: g.width, top: g.top, bottom: g.bottom };
  return /* @__PURE__ */ C(Ee, { children: [
    g.mode === "popout" ? /* @__PURE__ */ p("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ C(
      "div",
      {
        className: `${Yi} is-${g.mode}`,
        style: M,
        role: "group",
        "aria-label": `改第 ${((F = n.target) == null ? void 0 : F.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
        "data-inline-edit-mode": g.mode,
        onPointerDown: (P) => P.stopPropagation(),
        children: [
          r && (h != null && h.source) ? /* @__PURE__ */ p(
            Q,
            {
              className: `reader-inline-edit-source${c ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: c ? "收起原文" : "展开原文",
              onClick: () => l((P) => !P),
              children: h.source
            }
          ) : null,
          w ? /* @__PURE__ */ p("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: w }) : null,
          i.loading ? /* @__PURE__ */ p("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          h ? /* @__PURE__ */ p(
            li,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: m || !!w,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (P) => i.setDraft(P.target.value),
              onKeyDown: (P) => {
                P.key === "Enter" && (P.metaKey || P.ctrlKey) ? (P.preventDefault(), v || R()) : P.key === "Escape" && (P.preventDefault(), T());
              }
            }
          ) : null,
          h ? /* @__PURE__ */ p(Mm, { text: i.draft }) : null,
          /* @__PURE__ */ C("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ p(Mt, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: y <= 0, onClick: () => x(-1), children: /* @__PURE__ */ p(Fl, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ p(Mt, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: y < 0 || y >= b.length - 1, onClick: () => x(1), children: /* @__PURE__ */ p(Wn, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ p(
              po,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: m || !!w || !h,
                onChange: (P) => i.setReason(P.target.value),
                onKeyDown: (P) => {
                  Ji(P.nativeEvent) || (P.key === "Enter" ? (P.preventDefault(), v || R()) : P.key === "Escape" && (P.preventDefault(), T()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ C(
              Q,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((P) => !P),
                children: [
                  /* @__PURE__ */ p(zl, { size: 13, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ p(Q, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: T, children: "取消" }),
            /* @__PURE__ */ p(
              Q,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: m || !!w || v || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  R();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ p("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ p("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((P) => /* @__PURE__ */ p("li", { children: P }, P)) }) : null,
          u && h && i.history.length ? /* @__PURE__ */ p("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((P, E) => {
            const I = P.text === h.current, O = [Ch(P.ts), P.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ C("li", { "data-block-edit-history": P.label, "data-current": I ? "true" : void 0, children: [
              /* @__PURE__ */ C("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ C("span", { children: [
                  O,
                  I ? "（现在用的）" : "",
                  P.reason ? ` · ${P.reason}` : ""
                ] }),
                I ? null : /* @__PURE__ */ p(
                  Q,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: m || !!w,
                    onClick: () => {
                      R(P.text, `回到「${O.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ p("p", { className: "reader-inline-edit-history-text", children: P.text })
            ] }, `${P.ts}:${E}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const Na = 6e3;
function Gi(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function Zi(e, t, n, r) {
  const o = e.width * t.width, a = e.height * t.height;
  let s = n * r / Math.max(1, o);
  const i = Math.max(o, a) * s;
  return i > Na && (s *= Na / i), {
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
  const s = _(null), [i, c] = A({ status: "loading", cssHeight: 0 }), l = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return D(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const g = f.getViewport({ scale: 1 }), b = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), y = Zi(n, g, r, b), h = s.current, m = h == null ? void 0 : h.getContext("2d");
        if (!h || !m) return;
        h.width = y.canvasWidth, h.height = y.canvasHeight, c({ status: "loading", cssHeight: y.cssHeight });
        const w = f.getViewport({ scale: y.scale, offsetX: y.offsetX, offsetY: y.offsetY }), v = f.render({ canvasContext: m, viewport: w });
        d = v, await v.promise, u || c({ status: "ready", cssHeight: y.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && c((g) => ({ status: "error", cssHeight: g.cssHeight }));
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
        /* @__PURE__ */ p("canvas", { ref: s, role: "img", "aria-label": a ?? `第 ${t} 页的一块`, style: { width: r, height: i.cssHeight || void 0 } }),
        i.status === "error" ? /* @__PURE__ */ p("p", { className: "reader-region-canvas-error", children: "这一块没画出来。" }) : null
      ]
    }
  );
}
const Im = 1600, Zn = { left: 0, top: 0, width: 1, height: 1 };
function Qi(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function Am(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || c - i < 0.02 ? null : { left: a, top: i, width: s - a, height: c - i };
}
async function Nm(e, t, n = Zn, r = Im) {
  const o = await e.getPage(t), a = Zi(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, Qi(s);
}
async function _m(e, t = Zn) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), Qi(s);
}
function Lm(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function ec(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const an = /* @__PURE__ */ new Map(), Cm = 512;
function _a(e) {
  let t = an.get(e);
  if (!t && (t = du(e, !1).then(ec), an.set(e, t), an.size > Cm)) {
    const n = an.keys().next().value;
    n !== void 0 && an.delete(n);
  }
  return t;
}
function $m(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const La = "rgb(40, 110, 215)", Dm = 70, Om = 1400, Fm = 520, zm = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function Bm(e) {
  if (zm() || typeof e.animate != "function") return;
  const t = $m(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: La }, { color: La, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function Hm(e, t, n) {
  return !t || !n ? _a(e) : n(t).then((r) => ec(r) ?? _a(e));
}
function Um({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = j(() => {
    const h = /* @__PURE__ */ new Map(), m = [...e.blocks, ...e.tables.flatMap((w) => w.blocks)];
    for (const w of m) for (const v of w.lines) for (const S of v.items) "tex" in S && h.set(S.tex, S.svg);
    return [...h];
  }, [e]), [d, f] = A(() => /* @__PURE__ */ new Map());
  D(() => {
    let h = !0;
    return Promise.all(u.map(async ([m, w]) => [m, await Hm(m, w, s)])).then((m) => {
      h && f(new Map(m));
    }), () => {
      h = !1;
    };
  }, [u, s]);
  const g = Date.now() - o < 1500, b = _(null);
  D(() => {
    const h = b.current;
    if (!a || !h || typeof IntersectionObserver > "u") return;
    const m = [...h.querySelectorAll(".reader-layout-block")];
    for (const S of m) S.removeAttribute("data-risen");
    const w = /* @__PURE__ */ new Set(), v = new IntersectionObserver((S) => {
      for (const k of S) {
        if (!k.isIntersecting) continue;
        const x = k.target;
        x.setAttribute("data-risen", "run"), v.unobserve(x);
        const T = x.querySelectorAll(".reader-layout-line").length, R = setTimeout(() => {
          w.delete(R), x.setAttribute("data-risen", "done");
        }, Math.min(T * Dm, Om) + Fm + 100);
        w.add(R);
      }
    }, { threshold: 0.2 });
    for (const S of m) v.observe(S);
    return () => {
      v.disconnect();
      for (const S of w) clearTimeout(S);
    };
  }, [a, e]);
  const y = (h) => {
    var m;
    `${((m = globalThis.getSelection) == null ? void 0 : m.call(globalThis)) || ""}`.trim() || Bm(h.currentTarget);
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
        e.erase.map((h, m) => /* @__PURE__ */ p("rect", { x: h.rect[0], y: h.rect[1], width: h.rect[2] - h.rect[0], height: h.rect[3] - h.rect[1], fill: en(h.fill) }, `erase:${m}`)),
        e.covers.map((h, m) => /* @__PURE__ */ p(
          "rect",
          {
            x: h.rect[0],
            y: h.rect[1],
            width: h.rect[2] - h.rect[0],
            height: h.rect[3] - h.rect[1],
            fill: en(h.fill)
          },
          `${h.block}:${m}`
        )),
        e.tables.flatMap((h) => [
          ...(h.cover ? [h.cover] : []).map((m) => /* @__PURE__ */ p("rect", { x: m.rect[0], y: m.rect[1], width: m.rect[2] - m.rect[0], height: m.rect[3] - m.rect[1], fill: en(m.fill) }, `${h.id}:cover`)),
          ...h.rules.map((m, w) => /* @__PURE__ */ p("rect", { x: m.rect[0], y: m.rect[1], width: m.rect[2] - m.rect[0], height: m.rect[3] - m.rect[1], fill: en(m.fill) }, `${h.id}:rule:${w}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((h) => h.blocks)].map((h, m) => {
          const w = en(h.color);
          return /* @__PURE__ */ p(
            "g",
            {
              className: `reader-layout-block${g ? " is-arriving" : ""}`,
              "data-html-block": h.id,
              fill: w,
              fontSize: h.fontSize,
              fontWeight: h.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": m, color: w },
              children: h.lines.map((v, S) => /* @__PURE__ */ C("g", { className: "reader-layout-line", style: { "--l": S }, children: [
                c ? jm(v, c).map(([k, x], T) => /* @__PURE__ */ p(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: k,
                    y: v.baseline - h.fontSize * 0.9,
                    width: x - k,
                    height: h.fontSize * 1.2,
                    rx: h.fontSize * 0.15
                  },
                  `find:${T}`
                )) : null,
                v.items.map((k, x) => {
                  const T = `${S}:${x}`;
                  if ("tex" in k) {
                    const R = d.get(k.tex);
                    if (!R) return null;
                    const M = Yu(k, v.baseline, h.fontSize);
                    return /* @__PURE__ */ p(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: k.x,
                        y: M.y,
                        width: M.width,
                        height: M.height,
                        viewBox: R.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": k.tex,
                        "data-baseline": v.baseline,
                        onClick: y,
                        dangerouslySetInnerHTML: { __html: R.inner }
                      },
                      T
                    );
                  }
                  return /* @__PURE__ */ p(
                    "text",
                    {
                      x: k.x,
                      y: v.baseline,
                      lang: k.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: k.font && (i != null && i.get(k.font)) ? `"${i.get(k.font)}", ${r}` : void 0,
                      children: k.t
                    },
                    T
                  );
                }),
                l ? Wm(v, l).map(({ mark: k, x0: x, x1: T }, R) => /* @__PURE__ */ C(
                  "g",
                  {
                    className: k.className,
                    ...k.attrs ?? {},
                    children: [
                      /* @__PURE__ */ p("rect", { className: "reader-layout-mark-hit", x, y: v.baseline - h.fontSize * 0.9, width: T - x, height: h.fontSize * 1.2 }),
                      /* @__PURE__ */ p("line", { className: "reader-layout-mark-line", x1: x, x2: T, y1: v.baseline + h.fontSize * 0.18, y2: v.baseline + h.fontSize * 0.18 })
                    ]
                  },
                  `mark:${R}`
                )) : null
              ] }, S))
            },
            `${h.id}:${o}:${a ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function jm(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = xo(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(tc(e, s, s + n.length));
  return a;
}
function xo(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function tc(e, t, n) {
  const { starts: r } = xo(e), o = (s) => {
    const i = e.items[s + 1], c = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, a = (s) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= s && (i = c);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function Wm(e, t) {
  if (!e.items.length) return [];
  const { text: n } = xo(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = tc(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function Mo({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var v;
  const [d, f] = A(null), g = e.pages.has(t);
  D(() => {
    if (!g) return;
    let S = !0;
    return e.loadPage(t).then((k) => {
      S && f({ source: e, page: t, data: k });
    }), () => {
      S = !1;
    };
  }, [e, t, g]);
  const b = j(() => new Map(e.fonts.flatMap((S) => S.key ? [[S.key, S.family]] : [])), [e]), y = j(() => (S) => e.loadMath(S), [e]);
  if (!g) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ p("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const m = d.data;
  if (!m) return null;
  const w = ((v = e.background) == null ? void 0 : v.pageFor(t)) ?? null;
  return /* @__PURE__ */ C(Ee, { children: [
    i && w ? /* @__PURE__ */ p(Mn, { pdf: i, page: w, region: Zn, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ p(
      Um,
      {
        page: m,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: a,
        charRise: s,
        loadMath: y,
        fontByKey: b,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const nc = Yt(null), rc = Yt(null);
function Km({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ p(nc.Provider, { value: e, children: /* @__PURE__ */ p(rc.Provider, { value: t, children: n }) });
}
function lt() {
  return Et(nc);
}
function Qn() {
  return Et(rc);
}
const oc = 1.414;
function qm({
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
  hoveredRegionId: g,
  onHoverRegion: b,
  liveTranslationLayout: y,
  liveTranslationPage: h,
  showLiveTranslation: m = r === "source",
  liveTranslationMissing: w = !1
}) {
  var Se, me;
  const v = lt(), S = v == null ? void 0 : v.revisedBlocks, k = v == null ? void 0 : v.blockEdit, x = k == null ? void 0 : k.pendingEdits, T = v == null ? void 0 : v.editBlock, R = (v == null ? void 0 : v.findTerm) || "", M = r === "translated" ? "translated" : v != null && v.compareVersion ? "compare" : "source", F = r === "translated" ? (v == null ? void 0 : v.translatedLayout) ?? null : null, P = !!(F != null && F.source.pages.has(e)), E = v == null ? void 0 : v.textMarks, I = j(
    () => E ? ({ str: U }) => Rh(U, E(U), R) : R ? ({ str: U }) => cn(U, R) : void 0,
    [R, E]
  ), O = _(c ?? oc), [N, $] = A(O.current);
  D(() => {
    c != null && Math.abs(c - O.current) >= 1e-3 && (O.current = c, $(c));
  }, [c]);
  const K = _(u);
  K.current = u;
  const W = _(null), V = _((U) => {
    var ue;
    W.current = U, (ue = K.current) == null || ue.call(K, U);
  }).current, ce = _(null), ie = _(`${t}@${n}`);
  De(() => {
    const U = `${t}@${n}`;
    ie.current !== U && (ie.current = U, o && Xm(W.current, ce.current));
  }, [o, n, t]), D(() => {
    o || dr(ce.current);
  }, [o]), D(() => () => dr(ce.current), []);
  const X = Math.max(120, Math.floor(t * N)), de = Math.max(X, Math.ceil(s || 0)), Z = ct(d, t, X), J = j(
    () => Kh(f, t, X),
    [X, f, t]
  ), [Y, re] = A(null), te = typeof b == "function", ae = te ? g ?? null : Y, ee = (U) => {
    te ? U !== (g ?? null) && (b == null || b(U)) : re((ue) => ue === U ? ue : U);
  }, B = j(
    () => J.find((U) => U.itemId === ae) || null,
    [ae, J]
  ), ne = r === "translated" && ((Se = k == null ? void 0 : k.target) == null ? void 0 : Se.itemId) || "", oe = j(
    () => ne && J.find((U) => U.itemId === ne) || null,
    [ne, J]
  ), he = Pm(W, o ? B : null, J, t), ke = (U) => {
    var Ne, Ue, je, qe;
    if (U.pointerType === "touch") return;
    if (v != null && v.pointerTaken) {
      ee(null);
      return;
    }
    if (U.buttons !== 0) {
      ee(null);
      return;
    }
    if ((Ue = (Ne = U.target) == null ? void 0 : Ne.closest) != null && Ue.call(Ne, `.${qi}`) || (qe = (je = U.target) == null ? void 0 : je.closest) != null && qe.call(je, `.${Yi}`)) return;
    const ue = U.currentTarget.getBoundingClientRect(), we = U.clientX - ue.left, Ce = U.clientY - ue.top;
    if (km(he, we, Ce)) return;
    const Oe = Ia(J, we, Ce);
    ee((Oe == null ? void 0 : Oe.itemId) || null);
  }, be = (U) => {
    if (U.pointerType === "mouse") return;
    const ue = U.currentTarget.getBoundingClientRect(), we = Ia(
      J,
      U.clientX - ue.left,
      U.clientY - ue.top
    );
    ee((we == null ? void 0 : we.itemId) || null);
  }, fe = (U) => {
    !Number.isFinite(U) || U <= 0 || Math.abs(O.current - U) < 1e-3 || (O.current = U, $(U), l == null || l(e, U));
  };
  return /* @__PURE__ */ C(
    "div",
    {
      ref: V,
      [xe]: e,
      [Pe]: r,
      [Gn]: X,
      className: vo,
      onPointerMoveCapture: ke,
      onPointerDown: be,
      onDoubleClick: (U) => {
        const ue = v == null ? void 0 : v.zoomBlock;
        !ue || v != null && v.pointerTaken || !B || Ke(B.highlight.region) === "figure" && (U.preventDefault(), ue(B.itemId));
      },
      onPointerLeave: (U) => {
        U.pointerType === "mouse" && ee(null);
      },
      style: {
        width: t,
        height: de,
        minHeight: de
      },
      children: [
        o ? /* @__PURE__ */ p(
          Sl,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !P,
            customTextRenderer: I,
            renderAnnotationLayer: !1,
            className: Pi,
            loading: /* @__PURE__ */ p(
              "div",
              {
                className: qn,
                style: { width: t, height: X }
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
              dr(ce.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ p(
          "div",
          {
            className: qn,
            style: { width: t, height: X },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ p("div", { ref: ce, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        Z ? /* @__PURE__ */ p(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: Z,
            "aria-hidden": "true"
          }
        ) : null,
        o && a && m ? /* @__PURE__ */ p(
          hm,
          {
            layoutPage: y,
            pageState: h,
            width: t,
            height: X
          }
        ) : null,
        o && m && w ? /* @__PURE__ */ p("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (x != null && x.size) ? /* @__PURE__ */ p(pm, { targets: J, edits: x, width: t, excludeId: oe == null ? void 0 : oe.itemId }) : null,
        o && oe && k ? /* @__PURE__ */ p(
          Rm,
          {
            target: oe,
            page: { width: t, height: X },
            edit: k,
            showSource: !!(v != null && v.editShowsSource),
            regions: v == null ? void 0 : v.regions,
            jumpToBlock: v == null ? void 0 : v.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (S != null && S.size) ? /* @__PURE__ */ p("div", { className: "reader-revised-markers", "aria-hidden": "true", children: J.filter((U) => S.has(U.itemId)).map((U) => /* @__PURE__ */ p(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": U.itemId,
            style: { left: U.rect.left, top: U.rect.top, height: U.rect.height }
          },
          U.itemId
        )) }) : null,
        o && F && P ? /* @__PURE__ */ p(
          Mo,
          {
            source: F.source,
            page: e,
            width: t,
            height: X,
            fontFamily: F.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: R,
            textMarks: E,
            coverWhileLoading: !0
          }
        ) : null,
        (me = v == null ? void 0 : v.pageLayers) == null ? void 0 : me.map((U) => /* @__PURE__ */ p(Yn, { children: U.render({ page: e, width: t, height: X, pane: M, active: o }) }, U.id)),
        /* @__PURE__ */ p(
          nm,
          {
            target: o && !(v != null && v.pointerTaken) && (B == null ? void 0 : B.itemId) !== (oe == null ? void 0 : oe.itemId) ? B : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: B && (S == null ? void 0 : S.get(B.itemId)) || 0,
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
const Vm = Jt(qm);
function Xm(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function dr(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const fr = 5, Jm = "120% 0px", Ym = 120, Gm = "25% 0px";
let Ca = 1;
const $a = /* @__PURE__ */ new WeakMap();
function Zm(e) {
  if (!e) return 0;
  const t = $a.get(e);
  if (t) return t;
  const n = Ca;
  return Ca += 1, $a.set(e, n), n;
}
function Qm() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const ep = wl(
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
    onOutline: g,
    onDocument: b,
    onMissingPart: y,
    onLoadError: h,
    onNumPagesChange: m,
    activeRegion: w = null,
    regions: v = [],
    readerMetadata: S = null,
    hoveredRegionId: k = null,
    onHoverRegion: x,
    liveTranslation: T,
    showLiveTranslation: R = t === "source",
    liveTranslationPendingLabel: M = "",
    paneAction: F
  }, P) {
    gi();
    const { file: E, loading: I, error: O } = Au(n, r), N = `${n}\0${Zm(E)}`, $ = _(N);
    $.current = N;
    const [K, W] = A(null), V = j(() => {
      const z = Eu(E);
      if (!z) return null;
      if ("ranged" in z) {
        const q = pi(z.ranged, {
          onFailure: () => W({ identity: N, retry: q.retry })
        });
        return { range: q };
      }
      return z;
    }, [E, n]), ce = (K == null ? void 0 : K.identity) === N ? K : null, [ie, X] = A(0), de = ie > 0;
    D(() => {
      if (!(!ce || !y))
        return y(t, { opened: de, retry: () => {
          W(null), ce.retry();
        } }), () => y(t, null);
    }, [ce, y, de, t]);
    const [Z, J] = A(""), [Y, re] = A(null), [te, ae] = A(480), ee = _(null), B = _(0), ne = j(() => Qm(), []), oe = j(() => ({
      cMapUrl: Vt().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: Vt().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: mi,
      disableAutoFetch: !0
    }), []);
    oo(P, () => Y, [Y]), D(() => {
      const z = (se) => {
        B.current = se, ae(se);
      }, q = (se) => {
        const ve = Ad(se, B.current);
        if (ve !== "ignore") {
          if (ee.current && clearTimeout(ee.current), ve === "immediate") {
            z(se);
            return;
          }
          ee.current = setTimeout(() => z(se), Ai);
        }
      }, G = !!(c && c >= 80);
      q(G ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const ye = !G && i && typeof ResizeObserver < "u" ? new ResizeObserver((se) => {
        var ve, Ae;
        q(((Ae = (ve = se[0]) == null ? void 0 : ve.contentRect) == null ? void 0 : Ae.width) ?? i.clientWidth);
      }) : null;
      return ye && i && ye.observe(i), () => {
        ye == null || ye.disconnect(), ee.current && clearTimeout(ee.current);
      };
    }, [c, i, a]);
    const he = j(
      () => Md(te, o),
      [te, o]
    ), [ke, be] = A(() => /* @__PURE__ */ new Map()), [fe, Se] = A(() => /* @__PURE__ */ new Set()), [me, U] = A(() => /* @__PURE__ */ new Set()), ue = _(/* @__PURE__ */ new Map()), we = _(null), Ce = _(null), [Oe, Ne] = A(() => /* @__PURE__ */ new Set()), Ue = _(/* @__PURE__ */ new Map()), je = L((z, q) => {
      be((G) => {
        if (G.get(z) === q) return G;
        const le = new Map(G);
        return le.set(z, q), le;
      });
    }, []), qe = L((z, q) => {
      const G = ue.current, le = G.get(z), ye = [we.current, Ce.current];
      if (le)
        for (const se of ye)
          try {
            se == null || se.unobserve(le);
          } catch {
          }
      if (q) {
        G.set(z, q);
        for (const se of ye)
          try {
            se == null || se.observe(q);
          } catch {
          }
      } else
        G.delete(z);
    }, []), tt = _(/* @__PURE__ */ new Map()), Je = L((z) => {
      const q = tt.current;
      let G = q.get(z);
      return G || (G = (le) => qe(z, le), q.set(z, G)), G;
    }, [qe]);
    D(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = Ue.current, q = new IntersectionObserver(
        (G) => {
          const le = [], ye = [];
          for (const se of G) {
            const ve = se.target, Ae = Xn(ve);
            Number.isFinite(Ae) && (se.isIntersecting ? le : ye).push(Ae);
          }
          if ((le.length || ye.length) && Se((se) => {
            let ve = null;
            for (const Ae of le)
              se.has(Ae) || (ve = ve || new Set(se), ve.add(Ae));
            for (const Ae of ye)
              se.has(Ae) && (ve = ve || new Set(se), ve.delete(Ae));
            return ve || se;
          }), le.length) {
            for (const se of le) {
              const ve = z.get(se);
              ve && (clearTimeout(ve), z.delete(se));
            }
            U((se) => {
              let ve = null;
              for (const Ae of le)
                se.has(Ae) || (ve = ve || new Set(se), ve.add(Ae));
              return ve || se;
            });
          }
          for (const se of ye)
            z.has(se) || z.set(se, setTimeout(() => {
              z.delete(se), U((ve) => {
                if (!ve.has(se)) return ve;
                const Ae = new Set(ve);
                return Ae.delete(se), Ae;
              });
            }, Ym));
        },
        { root: i, rootMargin: Jm, threshold: 0 }
      );
      we.current = q;
      for (const G of ue.current.values())
        try {
          q.observe(G);
        } catch {
        }
      return () => {
        q.disconnect(), we.current === q && (we.current = null);
        for (const G of z.values()) clearTimeout(G);
        z.clear();
      };
    }, [i]), D(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = new IntersectionObserver(
        (q) => {
          Ne((G) => {
            let le = null;
            for (const ye of q) {
              const se = Xn(ye.target);
              !Number.isFinite(se) || ye.isIntersecting === G.has(se) || (le = le || new Set(G), ye.isIntersecting ? le.add(se) : le.delete(se));
            }
            return le || G;
          });
        },
        { root: i, rootMargin: Gm, threshold: 0 }
      );
      Ce.current = z;
      for (const q of ue.current.values())
        try {
          z.observe(q);
        } catch {
        }
      return () => {
        z.disconnect(), Ce.current === z && (Ce.current = null);
      };
    }, [i]);
    const nt = !!i && typeof IntersectionObserver < "u";
    De(() => {
      X(0), J(""), Se(/* @__PURE__ */ new Set()), U(/* @__PURE__ */ new Set()), be(/* @__PURE__ */ new Map()), ue.current.clear();
      const z = Ue.current;
      for (const q of z.values()) clearTimeout(q);
      z.clear(), m == null || m(0, t);
    }, [N, m, t]);
    const Ye = L(
      (z) => {
        if ($.current !== N) return;
        const q = z.numPages;
        X(q), J(""), m == null || m(q, t), f == null || f({ numPages: q, pane: t }), b && typeof z.getPage == "function" && b(z, t), g && typeof z.getOutline == "function" && mh(z).then((G) => {
          $.current === N && g(G, t);
        }, () => {
        });
      },
      [N, f, g, b, m, t]
    ), ut = L(
      (z) => {
        if ($.current !== N) return;
        const q = (z == null ? void 0 : z.message) || "PDF 解析失败";
        J(q), X(0), m == null || m(0, t), h == null || h(z, t);
      },
      [N, h, m, t]
    ), _e = j(
      () => ie > 0 ? Array.from({ length: ie }, (z, q) => q + 1) : [],
      [ie]
    );
    D(() => {
      typeof IntersectionObserver < "u" || U(new Set(_e));
    }, [_e]);
    const Fe = j(
      () => it(w, S, t),
      [w, S, t]
    ), ze = j(() => {
      const z = /* @__PURE__ */ new Map();
      for (const q of v) {
        const G = it(q, S, t);
        if (!G) continue;
        const le = z.get(G.box.page) || [];
        le.push(G), z.set(G.box.page, le);
      }
      return z;
    }, [t, S, v]), We = j(() => {
      const z = /* @__PURE__ */ new Set();
      if (!k) return z;
      for (const [q, G] of ze)
        G.some((le) => le.itemId === k) && z.add(q);
      return z;
    }, [k, ze]), ge = j(() => {
      if (ie === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(_e);
      if (fe.size === 0) {
        const le = Math.min(ie, fr * 2 + 1);
        return new Set(Array.from({ length: le }, (ye, se) => se + 1));
      }
      const q = /* @__PURE__ */ new Set(), G = l === "off" ? fr : fr * 2;
      for (const le of fe)
        for (let ye = -G; ye <= G; ye++) {
          const se = le + ye;
          se >= 1 && se <= ie && q.add(se);
        }
      return q;
    }, [ie, _e, i, a, fe, l]), Ot = !n || !!O || !!Z, H = n && (O || Z) || s;
    return /* @__PURE__ */ C(
      "section",
      {
        ref: re,
        className: `reader-panel ${Pn}${a ? "" : " is-hidden"}`,
        [Pe]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (T == null ? void 0 : T.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          F ? /* @__PURE__ */ p("div", { className: "reader-react-pdf-pane-action", children: F }) : null,
          M ? /* @__PURE__ */ C("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ p("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ p("span", { children: M })
          ] }) : null,
          Ot && !I ? /* @__PURE__ */ p("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: H }) : null,
          I ? /* @__PURE__ */ p("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          V && !O ? /* @__PURE__ */ p(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${he}px` },
              children: /* @__PURE__ */ p(
                kl,
                {
                  file: V,
                  loading: null,
                  error: null,
                  options: oe,
                  onLoadSuccess: Ye,
                  onLoadError: ut,
                  className: "reader-react-pdf-document",
                  children: _e.map((z) => {
                    if (ge.has(z))
                      return /* @__PURE__ */ p(
                        Vm,
                        {
                          pane: t,
                          pageNumber: z,
                          width: he,
                          devicePixelRatio: ne,
                          active: me.has(z),
                          textLayer: !nt || Oe.has(z),
                          syncedMinHeight: (u == null ? void 0 : u.get(z)) || 0,
                          onMetrics: d,
                          cachedAspect: ke.get(z),
                          onAspectChange: je,
                          sentinelRef: Je(z),
                          regionHighlight: (Fe == null ? void 0 : Fe.box.page) === z ? Fe : null,
                          regionTargets: ze.get(z),
                          hoveredRegionId: k && We.has(z) ? k : null,
                          onHoverRegion: x,
                          liveTranslationLayout: T == null ? void 0 : T.layoutByPage.get(z - 1),
                          liveTranslationPage: T == null ? void 0 : T.pagesByPage.get(z - 1),
                          showLiveTranslation: R,
                          liveTranslationMissing: zf(T, z - 1)
                        },
                        `${t}-${z}`
                      );
                    const G = ke.get(z) ?? oc, le = Math.max(120, Math.floor(he * G)), ye = Math.max(le, Math.ceil((u == null ? void 0 : u.get(z)) || 0));
                    return /* @__PURE__ */ p(
                      "div",
                      {
                        ref: Je(z),
                        [xe]: z,
                        [Pe]: t,
                        [Gn]: le,
                        className: `${vo} is-placeholder`,
                        style: {
                          width: he,
                          height: ye,
                          minHeight: ye
                        },
                        children: /* @__PURE__ */ p(
                          "div",
                          {
                            className: qn,
                            style: { width: he, height: le },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${z}`
                    );
                  })
                },
                N
              )
            }
          ) : null
        ]
      }
    );
  }
), Da = Jt(ep), tp = 2e3, np = 6, rp = 500, Oa = "reader-react-resizing";
function op(e, t) {
  const n = _(null), r = _(null);
  De(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const S = ap(e), k = Wt(e, S);
      if (!k) return;
      s = { pane: S, progress: k, started: performance.now() };
    }
    const { pane: i, progress: c, started: l } = s;
    let u = 0, d = null, f = e.scrollHeight, g = f, b = 0, y = l;
    const h = /* @__PURE__ */ new WeakMap(), m = typeof ResizeObserver > "u" ? null : new ResizeObserver((S) => {
      let k = !1;
      for (const x of S) {
        const T = Math.round(x.contentRect.height);
        h.has(x.target) && h.get(x.target) !== T && (k = !0), h.set(x.target, T);
      }
      k && Rt(e, c, "auto", i);
    }), w = () => {
      var S;
      d && clearTimeout(d), cancelAnimationFrame(u), m == null || m.disconnect(), e.classList.remove(Oa);
      for (const k of Fa) e.removeEventListener(k, w);
      ((S = r.current) == null ? void 0 : S.stop) === w && (r.current = null);
    }, v = () => {
      Rt(e, c, "auto", i);
      const S = e.scrollHeight;
      b = S === g ? b + 1 : 0, g = S;
      const k = performance.now() - y;
      b >= np && (S !== f || k > rp) || k > tp ? w() : u = requestAnimationFrame(v);
    };
    for (const S of Fa) e.addEventListener(S, w, { passive: !0 });
    for (const S of Array.from(e.children)) m == null || m.observe(S);
    e.classList.add(Oa), r.current = { ...s, stop: w }, d = setTimeout(() => {
      d = null, y = performance.now(), f = e.scrollHeight, g = f, b = 0, u = requestAnimationFrame(v);
    }, Ai);
  }, [e, t]), D(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function ap(e) {
  for (const t of Array.from(e.querySelectorAll(`[${xe}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Pe) || null;
  }
  return null;
}
const Fa = ["wheel", "touchstart", "keydown", "pointerdown"];
function sp(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function ip(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(Pn)) && ((n = e.hasAttribute) != null && n.call(e, Pe)));
}
function cp(e, t) {
  D(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!ip(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${Pn}[${Pe}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const c = sp(a, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function lp(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: c * l };
}
function up(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const za = 12;
function Ro(e) {
  return Array.from(e.querySelectorAll(`.${Pn}[${Pe}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function dp(e) {
  const t = e.getBoundingClientRect();
  return Ro(e).map((n) => {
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
function fp(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function hp(e, t) {
  return e ? Ro(e).find((n) => n.getAttribute(Pe) === t) ?? null : null;
}
function mp({ shellEl: e }) {
  const [t, n] = A([]), r = _(0), o = L(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = dp(e);
      n((i) => fp(i, s) ? i : s);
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
        for (const d of Ro(e))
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
  return a.length ? /* @__PURE__ */ p("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ p(pp, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function pp({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - za * 2), r = lp(e, n), o = _(null);
  if (!r) return null;
  const a = (f) => {
    const g = hp(t, e.pane);
    g && (g.scrollLeft = f);
  }, s = (f) => {
    var g, b;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (b = (g = f.currentTarget).setPointerCapture) == null || b.call(g, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const g = o.current;
    !g || g.pointerId !== f.pointerId || a(g.startScroll + up(e, n, r.size, f.clientX - g.startX));
  }, c = (f) => {
    var g, b, y;
    ((g = o.current) == null ? void 0 : g.pointerId) === f.pointerId && (o.current = null, (y = (b = f.currentTarget).releasePointerCapture) == null || y.call(b, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const g = f.currentTarget.getBoundingClientRect(), b = f.clientX - g.left, y = e.width * 0.8;
    a(e.scrollLeft + (b < r.offset ? -y : y));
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
      style: { left: e.left + za, width: n },
      onPointerDown: l,
      children: /* @__PURE__ */ p(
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
function ac(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function gp(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function yp({ compare: e, onDone: t }) {
  return /* @__PURE__ */ C("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ p("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ p("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var s;
      const r = n.versionId === e.readingVersionId, o = ((s = e.compared) == null ? void 0 : s.versionId) === n.versionId, a = e.loading === n.versionId;
      return /* @__PURE__ */ p("li", { children: /* @__PURE__ */ C(
        Q,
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
            /* @__PURE__ */ p("span", { className: "reader-version-compare-time", children: ac(n.createdAt) }),
            r ? /* @__PURE__ */ p("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ p(co, { size: 14, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ p(Bl, { size: 14, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ p("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ C("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ C(
        Q,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ p(Qs, { size: 13, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ C(
        Q,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ p(Hl, { size: 13, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function Ba({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = gp(t), a = [e === "compare" ? "对比" : "正在读", r, ac(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ C("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ p("em", { children: "RetainPDF" }),
    /* @__PURE__ */ p("strong", { children: o }),
    /* @__PURE__ */ p("span", { children: a })
  ] });
}
function bp({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = A({ source: null, translated: null });
  return De(() => {
    if (!e) return;
    const a = () => {
      const i = e.getBoundingClientRect(), c = (l) => {
        const u = e.querySelector(`[${Pe}="${l}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: c("source"), translated: c("translated") });
    };
    a();
    const s = typeof ResizeObserver > "u" ? null : new ResizeObserver(a);
    return s == null || s.observe(e), e.querySelectorAll(`[${Pe}]`).forEach((i) => s == null ? void 0 : s.observe(i)), window.addEventListener("resize", a), e.addEventListener("scroll", a, { passive: !0 }), () => {
      s == null || s.disconnect(), window.removeEventListener("resize", a), e.removeEventListener("scroll", a);
    };
  }, [e]), /* @__PURE__ */ C("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ p("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ p(Ba, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ p("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ p(Ba, { role: "reading", ...n }) }) : null
  ] });
}
const wp = () => () => {
}, Ha = () => null;
function vp({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function Sp(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function kp(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function Tp(e) {
  const t = lt(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: a,
    paneComposition: s
  } = e, i = (s == null ? void 0 : s.visibleMode) ?? e.mode ?? "compare", c = (s == null ? void 0 : s.compareMode) ?? e.compareMode ?? i === "compare", l = (s == null ? void 0 : s.showSource) ?? e.showSource ?? !0, u = (s == null ? void 0 : s.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (s == null ? void 0 : s.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), g = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, b = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? xn, y = c ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", h = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, m = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), w = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, v = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, S = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, k = (t == null ? void 0 : t.compareVersion) ?? null, x = (k == null ? void 0 : k.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", T = (t == null ? void 0 : t.translatedLayout) ?? null, R = T ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", M = k ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, F = T ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, P = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), E = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), I = t == null ? void 0 : t.onPdfOutline, O = t == null ? void 0 : t.onPdfDocument, N = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), $ = e.regions ?? (t == null ? void 0 : t.regions) ?? [], K = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), W = (t == null ? void 0 : t.regionHover) ?? null, [V, ce] = A(null), ie = Lt(
    W ? W.subscribe : wp,
    W ? () => W.get().itemId : Ha,
    W ? () => W.get().itemId : Ha
  ), X = W ? ie : V, de = L((B) => {
    W ? W.set(B, "pdf") : ce(B);
  }, [W]), Z = vp({
    mode: i,
    compareMode: c,
    showSource: l,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), Y = Number.isFinite(h) && h > 0 ? Sp(
    h,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !Z.compareMode && y === "off",
    typeof document > "u" ? h * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  op(g, Y), cp(g, Z.compareMode);
  const [re, te] = A({}), ae = L((B, ne) => {
    te((oe) => ({ ...oe, [B]: ne }));
  }, []), ee = [Z.showSource && re.source, Z.showTranslated && re.translated].filter((B) => !!B);
  return /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ C(
      "div",
      {
        ref: f,
        className: Ei,
        "data-reader-region-count": $.length,
        "data-reader-structured-region-count": $.filter(Zs).length,
        "data-reader-metadata-ready": K ? "true" : "false",
        children: [
          /* @__PURE__ */ C(
            "main",
            {
              className: `${Ti} reader-mode-${Z.mode}`,
              "data-reader-mode": Z.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                w ? /* @__PURE__ */ p(
                  Da,
                  {
                    pane: "source",
                    url: x,
                    preloadedFile: M,
                    userZoom: b,
                    visible: Z.showSource,
                    scrollRoot: g,
                    pageWidthOverride: Y,
                    spread: y,
                    rowHeights: Z.compareMode ? m : void 0,
                    onMetrics: P,
                    emptyLabel: S ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: E,
                    onOutline: k ? void 0 : I,
                    onDocument: k ? void 0 : O,
                    onMissingPart: ae,
                    activeRegion: N,
                    regions: (k == null ? void 0 : k.regions) ?? $,
                    readerMetadata: K,
                    hoveredRegionId: X,
                    onHoverRegion: de,
                    liveTranslation: d ? a : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? kp(a) : "",
                    paneAction: d && Z.showTranslated ? /* @__PURE__ */ C(Ee, { children: [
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
                  k ? `compare:${k.url}` : "source"
                ) : null,
                v ? /* @__PURE__ */ p(
                  Da,
                  {
                    pane: "translated",
                    url: R,
                    preloadedFile: F,
                    userZoom: b,
                    visible: Z.showTranslated,
                    scrollRoot: g,
                    pageWidthOverride: Y,
                    spread: y,
                    rowHeights: Z.compareMode ? m : void 0,
                    onMetrics: P,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: E,
                    onOutline: T ? void 0 : I,
                    onDocument: T ? void 0 : O,
                    onMissingPart: ae,
                    activeRegion: N,
                    regions: $,
                    readerMetadata: K,
                    hoveredRegionId: X,
                    onHoverRegion: de,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  T ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ p(mp, { shellEl: g }),
          k ? /* @__PURE__ */ p(bp, { shellEl: g, left: k.left, right: k.right }) : null
        ]
      }
    ),
    ee.length ? /* @__PURE__ */ C("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ p("span", { children: ee.every((B) => B.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ p(Q, { variant: "ghost", size: "sm", onClick: () => ee.forEach((B) => B.retry()), children: "重试" })
    ] }) : null
  ] });
}
const Ep = 72, _n = 1500, Pp = 2e3, xp = 1200;
function Mp(e, t) {
  return e - t < Ep;
}
function Rp(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Ip(e, t) {
  const [n, r] = A(!0), o = _(null), a = _(!1), s = _(!1), i = L(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = L((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, s.current || r(!1);
    }, u);
  }, [i]);
  D(() => {
    var S;
    const u = (S = e.current) == null ? void 0 : S.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, g = (k) => {
      k.pointerType !== "touch" && (Mp(k.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, c(_n)));
    }, b = () => {
      a.current && (a.current = !1, c(_n));
    }, y = (k) => {
      s.current = k.target instanceof Element && Rp(k.target), s.current && (i(), r(!0));
    }, h = (k) => {
      var R;
      const x = k.relatedTarget;
      if (x instanceof Node && ((R = e.current) != null && R.contains(x))) return;
      const T = s.current;
      s.current = !1, T && !a.current && c(_n);
    }, m = () => {
      a.current || (r(!0), c(_n));
    }, w = () => {
      s.current = !1;
    }, v = e.current;
    return c(Pp), v == null || v.addEventListener("focusin", y), v == null || v.addEventListener("focusout", h), v == null || v.addEventListener("pointerdown", w), u.addEventListener("scroll", m, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", g, { passive: !0 }), u.addEventListener("pointerleave", b), window.addEventListener("resize", f), () => {
      i(), v == null || v.removeEventListener("focusin", y), v == null || v.removeEventListener("focusout", h), v == null || v.removeEventListener("pointerdown", w), u.removeEventListener("scroll", m, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", g), u.removeEventListener("pointerleave", b), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = _(t);
  return D(() => {
    l.current !== t && (l.current = t, !a.current && (r(!0), c(xp)));
  }, [t, c]), n;
}
const Ap = [
  { id: "source", label: "原文", Icon: ei },
  { id: "compare", label: "对照", Icon: uo },
  { id: "translated", label: "译文", Icon: ti }
];
function Np(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function _p(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Lp(e) {
  const t = lt(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, c = a ? Np(a.state) : "", l = _(null), u = Ip(l, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ C("header", { className: "reader-workspace-bar", ref: l, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ p("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ p("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ p("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ C("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ p("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Ap.map(({ id: d, label: f, Icon: g }) => {
          const b = n === d, y = _p({
            id: d,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!a
          });
          return /* @__PURE__ */ C(Yn, { children: [
            /* @__PURE__ */ p(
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
                children: /* @__PURE__ */ p(g, { ...Ie, "aria-hidden": !0 })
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
              title: a.state.error || `${c}，${a.visible ? "点一下看原文" : "点一下叠上译文"}`,
              onClick: a.onToggle,
              children: [
                /* @__PURE__ */ p(Ul, { ...Ie, "aria-hidden": !0 }),
                /* @__PURE__ */ p("span", { className: "reader-live-translation-toggle-label", children: c })
              ]
            }
          ),
          a.latestPage && a.onJumpToLatest && a.latestPage !== a.currentPage ? /* @__PURE__ */ C(
            Q,
            {
              className: "reader-live-translation-toggle reader-live-jump",
              "aria-label": `跳到最新译好的第 ${a.latestPage} 页`,
              title: `跳到最新译好的第 ${a.latestPage} 页`,
              onClick: a.onJumpToLatest,
              children: [
                /* @__PURE__ */ p(jl, { ...Ie, "aria-hidden": !0 }),
                /* @__PURE__ */ p("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
              ]
            }
          ) : null
        ] }) : s ? /* @__PURE__ */ p("div", { className: "reader-live-strip", children: /* @__PURE__ */ C(
          Q,
          {
            className: "reader-live-translation-toggle is-done",
            title: "翻译完成，左右对照看最终译文",
            onClick: s.onOpenCompare,
            children: [
              /* @__PURE__ */ p(Wl, { ...Ie, "aria-hidden": !0 }),
              /* @__PURE__ */ p("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ p("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const sc = [];
function Cp() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = sc;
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
function Ua(e, t) {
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
function $p(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Dp(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Op(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Fp(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function zp(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Bp(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function Hp(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const er = Yt(null), ic = Yt(null);
function Up({ api: e, store: t, children: n }) {
  const r = j(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ p(er.Provider, { value: r, children: n });
}
function et() {
  const e = Et(er);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const jp = () => () => {
}, ja = () => sc;
function Wp(e) {
  return Lt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Io() {
  var t;
  const e = (t = Et(er)) == null ? void 0 : t.store;
  return Lt((e == null ? void 0 : e.subscribe) ?? jp, (e == null ? void 0 : e.getSnapshot) ?? ja, (e == null ? void 0 : e.getSnapshot) ?? ja);
}
function Ct(e) {
  var a;
  const t = (a = Et(er)) == null ? void 0 : a.store, n = Et(ic);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  D(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), D(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class Kp extends vl {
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
const qp = Jt(function({ extensions: t }) {
  return /* @__PURE__ */ p(Ee, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ p(Kp, { id: n, children: /* @__PURE__ */ p(Vp, { id: n, title: r, children: /* @__PURE__ */ p(o, {}) }) }, n)) });
});
function Vp({ id: e, title: t, children: n }) {
  const r = j(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ p(ic.Provider, { value: r, children: n });
}
function Xp({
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
      Q,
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
const fn = "draft";
function hr(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function Fr(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Jp({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = A([]), [a, s] = A(null), [i, c] = A(null), [l, u] = A(""), [d, f] = A({ status: "loading", message: "" }), [g, b] = A(0), y = L(() => b((R) => R + 1), []), h = _(t);
  h.current = t, D(() => {
    if (o([]), s(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let R = !0;
    return e.list(t).then(
      (M) => {
        R && (o(hr(M)), f({ status: "ready", message: "" }));
      },
      (M) => {
        if (!R) return;
        const F = M instanceof Error ? M.message : String(M);
        u(F), f({ status: "failed", message: F });
      }
    ), () => {
      R = !1;
    };
  }, [e, t, n, g]);
  const m = (R) => {
    throw u(R instanceof Error ? R.message : String(R)), R;
  }, w = L(async (R, M, F) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const P = await e.create({ documentId: t, anchor: R, body: M, ...F ? { source: F } : {} }).catch(m);
    return h.current === t && o((E) => hr([...E.filter((I) => I.id !== P.id), P])), P;
  }, [e, t]), v = L(async (R, M) => {
    if (!e) return null;
    u("");
    const F = await e.update(t, R, { body: M }).catch(m);
    return h.current === t && o((P) => hr(P.map((E) => E.id === F.id ? F : E))), F;
  }, [e, t]), S = L(async (R, M) => {
    if (e) {
      if (R === fn) {
        if (!i) return;
        const F = await w(i, M);
        c(null), s({ id: F.id, editing: !1 });
        return;
      }
      await v(R, M), s({ id: R, editing: !1 });
    }
  }, [e, i, w, v]), k = L(async (R) => {
    if (R === fn) {
      c(null), s(null);
      return;
    }
    e && (u(""), await e.remove(t, R).catch(m), o((M) => M.filter((F) => F.id !== R)), s((M) => (M == null ? void 0 : M.id) === R ? null : M));
  }, [e, t]), x = L((R) => {
    c(R), s({ id: fn, editing: !0 });
  }, []), T = L(() => {
    s(null), c(null);
  }, []);
  return j(
    () => ({ enabled: !!e, notes: r, open: a, setOpen: s, draft: i, error: l, setError: u, load: d, reload: y, create: w, save: S, updateBody: v, remove: k, startDraft: x, close: T }),
    [e, r, a, i, l, d, y, w, S, v, k, x, T]
  );
}
const Yp = "retainpdf:reader:favorites:v1:", Gp = 500, Ao = 2e3;
function No() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function cc(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Yp}${t}` : "";
}
function Zp(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, Ao), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function hn(e, t = No()) {
  const n = cc(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = Zp(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const zr = /* @__PURE__ */ new Set();
function Qp(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return zr.add(n), () => {
    zr.delete(n);
  };
}
function lc(e, t, n) {
  const r = cc(e), o = t.slice(0, Gp);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...zr]) a(e);
  return o;
}
function eg(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, Ao);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function tg(e, t, { storage: n = No(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = rg } = {}) {
  const a = hn(e, n), s = `${t.text || ""}`.trim().slice(0, Ao), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || eg(a, s, i) ? a : lc(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function ng(e, t, n = No()) {
  return lc(e, hn(e, n).filter((r) => r.id !== t), n);
}
function rg() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function og(e) {
  const [t, n] = A(() => hn(e));
  D(() => (n(hn(e)), Qp(e, () => n(hn(e)))), [e]);
  const r = L(
    (a) => n(tg(e, a)),
    [e]
  ), o = L((a) => n(ng(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
const Ln = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function ag(e, t) {
  const [n, r] = A([]), [o, a] = A(""), [s, i] = A({ status: "loading", message: "" }), [c, l] = A(0), u = L(() => l((b) => b + 1), []), d = _(0);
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
        const h = (y == null ? void 0 : y.status) === 404;
        i(h ? { status: "ready", message: "" } : { status: "failed", message: Ln(y) }), h || a(`高亮没读出来：${Ln(y)}`);
      }
    ), () => {
      b = !0;
    };
  }, [e, t, c]), D(() => {
    if (!o) return;
    const b = setTimeout(() => a(""), 4e3);
    return () => clearTimeout(b);
  }, [o]);
  const f = L(async (b) => {
    if (!e || !t) return null;
    d.current += 1;
    const y = { ...b, id: `pending-${d.current}`, createdAt: "" };
    r((h) => [...h, y]);
    try {
      const h = await e.create(t, b);
      return r((m) => m.map((w) => w.id === y.id ? h : w)), h;
    } catch (h) {
      return r((m) => m.filter((w) => w.id !== y.id)), a(Ln(h)), null;
    }
  }, [e, t]), g = L(async (b) => {
    if (!e || !t || b.startsWith("pending-")) return !1;
    let y;
    r((h) => (y = h.find((m) => m.id === b), h.filter((m) => m.id !== b)));
    try {
      return await e.remove(t, b), !0;
    } catch (h) {
      return (h == null ? void 0 : h.missing) === "highlight" ? !0 : (y && r((m) => [...m, y]), a(Ln(h)), !1);
    }
  }, [e, t]);
  return j(() => ({ highlights: n, add: f, remove: g, error: o, load: s, reload: u }), [n, f, g, o, s, u]);
}
const mn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function uc(e, t) {
  const n = mn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === mn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function dc(e) {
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
function sg({ highlights: e, notes: t, favorites: n = [] }) {
  var s;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && uc(u, i)) ?? null;
    return c && r.add(c.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((l = i.rects[0]) == null ? void 0 : l.y) ?? 0,
      quote: mn(i.text),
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
    var c, l, u;
    return ((c = i.highlight) == null ? void 0 : c.createdAt) || ((l = i.note) == null ? void 0 : l.createdAt) || ((u = i.favorite) == null ? void 0 : u.createdAt) || "";
  };
  return o.sort((i, c) => i.page - c.page || i.y - c.y || a(i).localeCompare(a(c)));
}
function mk(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const a = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((s) => a.includes(s));
  });
}
function ig(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function cg(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function pk(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of ig(e)) {
    n.push(`## 第 ${r} 页`);
    for (const a of o) n.push(cg(a));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const gk = "page", lg = "retainpdf:reader:annotation-draft:v1:", Wa = /* @__PURE__ */ new Map();
function ug(e) {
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
function dg(e) {
  const t = Wa.get(e);
  if (t) return t;
  const n = `${lg}${e}:`, r = e ? ug(n) : /* @__PURE__ */ new Map(), o = {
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
  return Wa.set(e, o), o;
}
const mr = (e, t) => e.trim() === t.trim();
function fg({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: a, updateBody: s, removeNote: i }) {
  const [c, l] = A({}), [u, d] = A({}), f = dg(e), g = _({ documentId: e, annotations: n, notesLoad: r });
  g.current = { documentId: e, annotations: n, notesLoad: r };
  const b = _(/* @__PURE__ */ new Map()), y = _(/* @__PURE__ */ new Map()), h = _(/* @__PURE__ */ new Map()), m = _(/* @__PURE__ */ new Set()), w = L((x) => {
    const { key: T } = x, R = () => y.current.has(T) ? y.current.get(T) : (g.current.annotations.find((E) => E.key === T) ?? x).note, M = async () => {
      const E = f.get(T);
      if (!E || m.current.has(T)) return;
      const I = R(), O = (I == null ? void 0 : I.body) ?? "";
      let N = E.text.trim(), $ = !1;
      if (!(mr(N, E.base) && !h.current.has(T)) && !mr(N, O)) {
        if (O.trim() && !mr(O, E.base) && O.trim() !== h.current.get(T) && (N = N ? `${O.trim()}

${N}` : O.trim(), $ = !0), I)
          N ? y.current.set(T, await s(I.id, N)) : x.highlight && (await i(I), y.current.set(T, null));
        else if (N && x.highlight) {
          const { status: V } = g.current.notesLoad;
          if (g.current.documentId === e && V !== "ready") throw new Error(V === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          y.current.set(T, await a(dc(x.highlight), N));
        }
        h.current.set(T, N);
      }
      const W = f.get(T);
      W && W.text !== E.text ? f.set(T, { text: $ ? `${N}

${W.text}` : W.text, base: N }) : f.set(T, null), $ && d((V) => ({ ...V, [T]: (V[T] ?? 0) + 1 }));
    }, F = (b.current.get(T) ?? Promise.resolve()).catch(() => {
    }).then(M).then(
      () => l((E) => {
        if (!(T in E)) return E;
        const { [T]: I, ...O } = E;
        return O;
      }),
      (E) => {
        throw l((I) => ({ ...I, [T]: E instanceof Error ? E.message : String(E) })), E;
      }
    );
    b.current.set(T, F);
    const P = () => {
      b.current.get(T) === F && (b.current.delete(T), y.current.delete(T));
    };
    return F.then(P, P), F;
  }, [e, f, a, s, i]), v = L(async (x) => {
    m.current.add(x.key);
    const T = b.current.get(x.key);
    if (!T) return x.note;
    let R = x.note;
    return await T.catch(() => {
    }).then(() => {
      y.current.has(x.key) && (R = y.current.get(x.key));
    }), R;
  }, []), S = L((x, T) => {
    if (!T) {
      m.current.delete(x);
      return;
    }
    f.set(x, null), l(({ [x]: R, ...M }) => M);
  }, [f]), k = t && o && r.status === "ready";
  return D(() => {
    if (k)
      for (const x of f.keys()) {
        const T = g.current.annotations.find((R) => R.key === x);
        T && w(T).catch(() => {
        });
      }
  }, [k, f]), j(() => ({ drafts: f, failures: c, merges: u, flush: w, close: v, closed: S }), [f, c, u, w, v, S]);
}
const hg = 6e3;
function mg(e) {
  const [t, n] = A(null), r = _(0), o = _(e);
  o.current = e, D(() => n(null), [e]), D(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), hg);
    return () => clearTimeout(i);
  }, [t]);
  const a = L((i, c) => {
    r.current += 1;
    const l = r.current;
    n((u) => u ? { ...u, label: ` ${u.restores.length + 1} 条`, restores: [...u.restores, c], serial: l } : { label: i, restores: [c], failure: "", serial: l });
  }, []), s = L(() => {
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
const _o = "annotations", fc = Yt(null);
function Lo() {
  const e = Et(fc);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function pg() {
  var e;
  try {
    const t = Qe();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function gg({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r } = et(), o = j(pg, []), a = ag(o.highlights, t), s = Jp({ port: o.notes, documentId: t, resetKey: n }), { favorites: i, add: c, remove: l } = og(n), u = j(
    () => sg({ highlights: a.highlights, notes: s.notes, favorites: i }),
    [a.highlights, s.notes, i]
  ), d = _(0), f = _({}), [g, b] = A(null), [y, h] = A(null), { removed: m, offerUndo: w, undo: v } = mg(n), [S, k] = A("");
  D(() => {
    b(null), h(null), k("");
  }, [n]), D(() => {
    if (!S) return;
    const Z = setTimeout(() => k(""), 4e3);
    return () => clearTimeout(Z);
  }, [S]);
  const x = L((Z, J) => {
    d.current += 1, b({ key: Z, from: J, serial: d.current });
  }, []), T = L((Z) => {
    const J = `highlight:${Z.id}`;
    h(J), x(J, "page"), r(_o);
  }, [r, x]), R = !!(o.notes && t), { create: M, updateBody: F, remove: P } = s, E = L(async (Z) => {
    await P(Z.id);
    const J = a.highlights.some((Y) => uc(Z, Y)) ? "批注" : "笔记";
    w(J, async () => {
      await M(Z.anchor, Z.body, Z.source);
    });
  }, [a.highlights, P, M, w]), I = fg({
    documentId: t,
    canWrite: R,
    annotations: u,
    notesLoad: s.load,
    highlightsReady: a.load.status === "ready",
    create: M,
    updateBody: F,
    removeNote: E
  }), { add: O, remove: N } = a, { drafts: $, close: K, closed: W } = I, V = L(async (Z) => {
    var ae;
    const { key: J, highlight: Y, favorite: re } = Z;
    if (re) {
      l(re.id), w("收藏", async () => c(re));
      return;
    }
    let te = !1;
    try {
      const ee = await K(Z);
      if (!Y) {
        ee && await E(ee), te = !0;
        return;
      }
      const B = ((ae = $.get(J)) == null ? void 0 : ae.text.trim()) || (ee == null ? void 0 : ee.body) || "";
      ee && await P(ee.id);
      const ne = (ee == null ? void 0 : ee.anchor) ?? dc(Y);
      te = await N(Y.id);
      let oe = !te;
      if (!te && !ee) return;
      w(te ? "高亮" : "批注", async () => {
        const { id: he, createdAt: ke, ...be } = Y;
        if (!oe && !await O(be)) throw new Error("高亮没存成");
        oe = !0, B && await M(ne, B, ee == null ? void 0 : ee.source);
      });
    } catch (ee) {
      throw k(`没删成：${ee instanceof Error ? ee.message : String(ee)}`), ee;
    } finally {
      W(J, te);
    }
  }, [l, c, E, N, P, O, M, w, $, K, W]), ce = L(async (Z) => {
    const J = u.find(({ note: Y }) => (Y == null ? void 0 : Y.id) === Z);
    J != null && J.note ? J.highlight ? await E(J.note) : await V(J) : await P(Z);
  }, [u, P, E, V]), ie = j(() => ({ ...s, remove: ce }), [s, ce]), X = !!(o.highlights && t), de = j(
    () => ({ canHighlight: X, canWrite: R, highlights: a, notes: ie, annotations: u, focus: g, point: x, editing: y, setEditing: h, annotate: T, saver: I, remove: V, removed: m, undo: v, problem: S, bridge: f }),
    [X, R, a, ie, u, g, x, y, T, I, V, m, v, S]
  );
  return /* @__PURE__ */ p(fc.Provider, { value: de, children: e });
}
const yg = Jt(function({ extensions: t }) {
  return /* @__PURE__ */ p(gg, { children: /* @__PURE__ */ p(qp, { extensions: t }) });
});
let Cn = null;
function bg() {
  return Cn || (Cn = import("marked").catch((e) => {
    throw Cn = null, e;
  })), Cn;
}
function wg(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function vg(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, wg(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var c;
    const s = a.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
const Sg = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function kg(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(Sg, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function Tg({ body: e, onCite: t }) {
  const n = _(null);
  return D(() => {
    const r = n.current;
    if (!r) return;
    let o = !0;
    return r.textContent = e, (async () => {
      try {
        const { marked: a } = await bg(), { text: s, slots: i } = ui(kg(e), { bareLatex: !0 }), c = String(a.parse(s, { async: !1 })), l = i.length ? await di(c, i) : c;
        o && vg(r, l, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e]), /* @__PURE__ */ p(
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
function Eg({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: a }) {
  const s = (e == null ? void 0 : e.id) ?? fn, [i, c] = A((e == null ? void 0 : e.body) ?? ""), [l, u] = A(!1);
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
      "aria-label": e ? `笔记：${Fr(e.body)}` : "记一笔",
      onPointerDown: (f) => f.stopPropagation(),
      onKeyDown: (f) => {
        f.key === "Escape" && (f.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ C("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ p(ni, { size: 13, "aria-hidden": !0 }),
          /* @__PURE__ */ p("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ p(Q, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ p(yt, { size: 13, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ C("form", { className: "reader-note-edit", onSubmit: (f) => {
          f.preventDefault(), i.trim() && d(() => r.save(s, i.trim()));
        }, children: [
          /* @__PURE__ */ p(
            li,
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
          /* @__PURE__ */ C("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ p(Q, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: s, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ p(Q, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ C(Ee, { children: [
          /* @__PURE__ */ p(Tg, { body: e.body, onCite: a }),
          /* @__PURE__ */ C("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ C(Q, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ p(Kl, { size: 13, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ p("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ p(Q, { className: "reader-note-icon", disabled: l, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ p(fo, { size: 13, "aria-hidden": !0 }) }),
            /* @__PURE__ */ p(Q, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ p(ql, { size: 13, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ p("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function Pg({ notes: e, page: t, height: n, onBack: r, onCite: o, pane: a, single: s = !0 }) {
  const i = (f) => f.page === t && (s || !a || a === f.pane), c = e.notes.filter((f) => i(f.anchor)), l = e.draft && i(e.draft) ? e.draft : null;
  if (!c.length && !l) return null;
  const u = (f) => {
    var g;
    return Math.round((((g = f.point) == null ? void 0 : g.y) ?? 0.04) * n);
  }, d = [
    ...c.map((f) => ({ note: f, anchor: f.anchor, id: f.id })),
    ...l ? [{ note: null, anchor: l, id: fn }] : []
  ];
  return /* @__PURE__ */ p("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: d.map(({ note: f, anchor: g, id: b }) => {
    var h, m;
    const y = ((h = e.open) == null ? void 0 : h.id) === b;
    return /* @__PURE__ */ C("div", { className: "reader-note-pin-slot", style: { top: u(g) }, "data-open": y ? "true" : void 0, children: [
      /* @__PURE__ */ p(
        Q,
        {
          className: "reader-note-pin",
          "data-draft": f ? void 0 : "true",
          "aria-expanded": y,
          "aria-label": f ? `笔记：${Fr(f.body)}` : "正在记的这一笔",
          title: f ? Fr(f.body, 80) : "正在记的这一笔",
          onPointerDown: (w) => w.stopPropagation(),
          onClick: () => y ? e.close() : e.setOpen({ id: b, editing: !f }),
          children: /* @__PURE__ */ p(ni, { size: 12, "aria-hidden": !0 })
        }
      ),
      y ? /* @__PURE__ */ p(Eg, { note: f, anchor: g, editing: ((m = e.open) == null ? void 0 : m.editing) ?? !1, notes: e, onBack: r, onCite: o ?? void 0 }) : null
    ] }, b);
  }) });
}
function hc([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function xg(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function mc(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => hc(o, t));
}
function Mg(e, t, n = 0.06) {
  var b, y;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (b = e.sentenceBoxes) != null && b.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, a = r.map((h) => h[3] - h[1]).sort((h, m) => h - m), s = (y = e.sentenceBoxes) != null && y.length ? a[Math.floor(a.length / 2)] : 0;
  let i = Math.min(...r.map((h) => h[1])) - s * 2, c = Math.max(...r.map((h) => h[3])) + s * 2;
  o && (i = Math.max(i, o[1]), c = Math.min(c, o[3]));
  const l = Math.min(...r.map((h) => h[0]), (o == null ? void 0 : o[0]) ?? 1 / 0), u = Math.max(...r.map((h) => h[2]), (o == null ? void 0 : o[2]) ?? -1 / 0);
  if (i /= t.height, c /= t.height, c - i < n) {
    const h = (n - (c - i)) / 2;
    i = Math.max(0, i - h), c = Math.min(1, c + h);
  }
  const d = 0.015, f = Math.max(0, l / t.width - d), g = Math.max(0, i - d);
  return { left: f, top: g, width: Math.min(1, u / t.width + d) - f, height: Math.min(1, c + d) - g };
}
function Rg(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const Ig = 4200, Ag = 314, Ng = 1.1;
function _g(e) {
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
function Lg({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = A(null);
  D(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const a = r ? Mg(t, r) : null;
  if (!t.page || !a || !r) return null;
  const s = Math.min(Ag, Math.round(a.width * r.width * Ng));
  return /* @__PURE__ */ C("div", { className: "reader-cite-preview", style: { width: s }, children: [
    /* @__PURE__ */ p(Mn, { pdf: e, page: t.page, region: a, cssWidth: s, label: `第 ${t.page} 页上的出处` }),
    mc(t, r).map((i, c) => /* @__PURE__ */ p("span", { className: "reader-cite-preview-box", style: Rg(i, a) }, c))
  ] });
}
function Cg({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const a = _(null), s = !!(e && e.page === t && (e.pane ?? "source") === n);
  return D(() => {
    var l;
    if (!s) return;
    const i = (l = a.current) == null ? void 0 : l.querySelector("span"), c = setTimeout(() => {
      var u;
      return (u = i == null ? void 0 : i.scrollIntoView) == null ? void 0 : u.call(i, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(c);
  }, [s, e == null ? void 0 : e.serial]), !e || !s ? null : /* @__PURE__ */ p("div", { ref: a, className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((i, c) => /* @__PURE__ */ p("span", { style: { left: i.left * r, top: i.top * o, width: i.width * r, height: i.height * o } }, c)) }, e.serial);
}
function $g({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: a, visibleMode: s = "source" }) {
  const i = _(/* @__PURE__ */ new Map()), [c, l] = A(null), u = (e == null ? void 0 : e.citations) ?? null, d = _(/* @__PURE__ */ new Map()), f = _(() => null);
  f.current = (w) => {
    var S, k;
    const v = w.itemId ? n.find((x) => x.itemId === w.itemId) : null;
    return ((S = it(v, r, "source")) == null ? void 0 : S.pageSize) ?? ((k = r == null ? void 0 : r.source) == null ? void 0 : k.pages.find((x) => x.page === w.page)) ?? null;
  };
  const g = _(() => null);
  g.current = (w, v) => {
    const S = w.itemId ? n.find((T) => T.itemId === w.itemId) : null, k = it(S, r, "translated"), x = k && k.box.page === v ? ct(k, 1, 1) : null;
    return x ? [x] : null;
  };
  const b = L(async (w) => {
    const v = f.current(w);
    if (v || !w.page || !a) return v;
    const S = w.page;
    return d.current.has(S) || d.current.set(S, a.getPage(S).then((k) => k.getViewport({ scale: 1 }), () => null)), d.current.get(S);
  }, [a]);
  D(() => {
    if (!c) return;
    const w = setTimeout(() => l(null), Ig);
    return () => clearTimeout(w);
  }, [c]), D(() => {
    i.current.clear(), d.current.clear();
  }, [t, a]);
  const y = L((w) => {
    const v = xg(w, s);
    if (!v) return;
    const { pane: S, page: k } = v;
    o(k, S, "出处");
    const x = Date.now();
    if (S === "translated") {
      const T = g.current(w, k);
      T ? l({ pane: S, page: k, boxes: T, serial: x }) : b(w).then((R) => l({ pane: S, page: k, boxes: R && w.blockBox ? [hc(w.blockBox, R)] : [], serial: x }));
      return;
    }
    b(w).then((T) => l({ pane: S, page: k, boxes: mc(w, T), serial: x }));
  }, [o, b, s]), h = L(async (w) => {
    let v = i.current.get(w);
    !v && u && t && ([v] = await u(t, [w]).catch(() => []), v && i.current.set(w, v)), v && y(v);
  }, [u, t, y]);
  return { citations: j(() => u && t ? {
    resolve: async (w) => {
      const v = await u(t, w);
      for (const S of v) i.current.set(S.ref, S);
      return v.map(_g);
    },
    open: (w) => {
      const v = i.current.get(w.ref);
      v && y(v);
    },
    preview: a ? (w) => {
      const v = i.current.get(w.ref);
      return v != null && v.page ? /* @__PURE__ */ p(Lg, { pdf: a, citation: v, sizeOf: b }) : null;
    } : void 0
  } : void 0, [u, t, y, a, b]), flash: c, openRef: u && t ? h : null };
}
const Dg = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, Ka = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function Og(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(Dg, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => Fg(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function Fg(e) {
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
    t += Ka.test(o) || Ka.test(a) ? r : ` ${r}`;
  }
  return t;
}
const zg = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function qa(e) {
  return zg.test(e);
}
function Bg(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function Hg(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (qa(c.text) || Bg(c.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) qa(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function Ug(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? Va(s) : null;
    i && jg(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = Va(a), i = s.bottom - s.top, c = [...a].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    l && o.push(l);
  }
  return o;
}
function Va(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function jg(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const Br = ".textLayer, .reader-layout-page, .reader-html-page", $n = ".reader-layout-page", Xa = "svg.reader-layout-math";
function Hr(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Wg(e) {
  var t, n;
  return ((t = Hr(e.startContainer)) == null ? void 0 : t.closest(Br)) ?? ((n = Hr(e.endContainer)) == null ? void 0 : n.closest(Br)) ?? null;
}
const Kg = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, qg = /^[\p{Script=Latin}\p{N}(\[$]/u;
function Vg(e, t) {
  var s, i, c;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${Xa}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, g;
    if (l.matches(Xa))
      u = `$${l.getAttribute("data-tex") || ""}$`, g = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const y = l.textContent || "", h = l.firstChild;
      let m = 0, w = y.length;
      h && h === e.startContainer && (m = e.startOffset), h && h === e.endContainer && (w = e.endOffset), u = y.slice(m, w), g = l.getAttribute("y");
      let v = 0;
      try {
        v = ((s = l.getComputedTextLength) == null ? void 0 : s.call(l)) || 0;
      } catch {
        v = 0;
      }
      f = d + v, m > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const b = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && b !== o) n += `

`;
    else if (r !== null && g !== r) n += `
`;
    else if (n && Number.isFinite(a) && Number.isFinite(d)) {
      const y = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - a > y * 0.2 && Kg.test(n) && qg.test(u) && (n += " ");
    }
    n += u, r = g, o = b, a = f;
  }
  return n;
}
function Xg(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = Hr(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest($n)) ?? (n != null && n.querySelector($n) ? n : null);
  if (r) {
    const o = r.matches($n) ? [r] : [...r.querySelectorAll($n)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => Vg(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function pc(e) {
  return Og(Xg(e));
}
const Jg = 4e3;
function Yg(e, t, n) {
  if (e.length) {
    const o = ph(e, n), a = o ? ji(e).find((s) => s.id === o) : null;
    if (a) return a.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function Ja(e) {
  var a, s;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${xe}]`)) ?? null;
  return r ? { text: pc(e).slice(0, Jg), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function gc(e, t, n, r, o) {
  let a = null, s = 0.15;
  for (const i of e) {
    const c = it(i, t, n);
    if (!c || c.box.page !== r) continue;
    const l = ct(c, 1, 1);
    if (!l) continue;
    const u = o.y < l.top ? l.top - o.y : o.y > l.top + l.height ? o.y - l.top - l.height : 0, d = o.x < l.left ? l.left - o.x : o.x > l.left + l.width ? o.x - l.left - l.width : 0, f = u + d * 0.25;
    (f < s || f === 0 && a === null) && (a = i, s = f);
  }
  return a;
}
function Gg({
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
  const c = Number(e.getAttribute(xe)) || 0;
  if (c < 1) return null;
  const l = e.getAttribute(Pe) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, g = (r ? a.find((b) => b.itemId === r) ?? null : null) ?? (d ? gc(a, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (g == null ? void 0 : g.itemId) ?? null,
    selection: o,
    sourceText: `${(g == null ? void 0 : g.source.text) || (g == null ? void 0 : g.markdown) || ""}`.trim(),
    translatedText: `${(g == null ? void 0 : g.translatedBlockText) || (g == null ? void 0 : g.translated.text) || ""}`.trim(),
    section: Yg(s, a, (g == null ? void 0 : g.source.page) ?? c),
    point: d
  };
}
const Zg = 50, Ur = 1, Qg = 200;
function ey(e, t) {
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
function Ya(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function Ga(e, t, n) {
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
const ty = 8;
function Za(e, t) {
  const n = Ya(e), r = Ya(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const a = Ga(n.chars, r, !1), s = Ga(n.chars, r, !0), i = Math.min(ty, r.length), c = a.length >= i, l = s.length >= i;
  return c && l && s.start >= a.start ? [n.at[a.start], n.at[s.end - 1] + 1] : c ? [n.at[a.start], e.length] : l ? [0, n.at[s.end - 1] + 1] : null;
}
function Qa(e, t, n) {
  const r = e.filter((o) => {
    const a = o[n];
    return a && a[1] > t[0] && a[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function ny(e, t, n, r, o, a = 0) {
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
    for (const [d, f, g, b] of u.boxes) {
      const y = i < f ? f - i : i > b ? i - b : 0, h = s < d ? d - s : s > g ? s - g : 0, m = y * 4 + h;
      (!c || m < c.distance) && (c = { index: u.index, distance: m });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function ry(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - Ur), a = Math.min(r, n[1] + Ur);
  if (o <= 1 && a >= r) return e;
  const s = t[o - 1], i = t[a - 1], c = e.sourceText.slice(s.source[0], i.source[1]).trim(), l = s.translated && i.translated && e.translatedText ? e.translatedText.slice(s.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: a, count: r } };
}
function oy(e, t, n) {
  if (e.selection) {
    const s = Za(e.sourceText, e.selection);
    if (s) return Qa(t, s, "source");
    const i = t.every((c) => c.translated) ? Za(e.translatedText, e.selection) : null;
    return i ? Qa(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), a = ny(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return a ? [a, a] : null;
}
const ay = 1200;
function sy(e, t, n = ay) {
  return Promise.race([iy(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function iy(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < Qg) return e;
  const a = r.find((s) => s.itemId === e.itemId);
  if (!a || Zs(a)) return e;
  try {
    const [s] = await t(n, [e.itemId]), i = s != null && s.found ? s.sentenceCount ?? 0 : 0;
    if (i < 2 + Ur || i > Zg || s.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (b, y) => `${e.itemId}#${y + 1}`), l = ey(await t(n, c), i);
    if (!l.length) return e;
    const u = s.translatedText === e.translatedText ? l : l.map((b) => ({ ...b, translated: null })), d = it(a, o, e.pane), f = d ? ct(d, 1, 1) : null, g = oy(e, u, { blockBox: s.blockBox ?? null, rect: f });
    return g ? ry(e, u, g) : e;
  } catch {
    return e;
  }
}
function cy(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${xe}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(xe)) || 0, i = (o.closest(`[${Pe}]`) ?? o).getAttribute(Pe) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (a && c) return { page: a, pane: i, canvas: c, slot: o };
  }
  return null;
}
function ly({ onDone: e, onCancel: t }) {
  const [n, r] = A(null), o = _(null), a = _(null);
  D(() => {
    const c = (l) => {
      l.key === "Escape" && (l.preventDefault(), l.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", c, !0), () => window.removeEventListener("keydown", c, !0);
  }, [t]);
  const s = (c, l) => {
    const u = a.current;
    u && (u.style.pointerEvents = "none");
    try {
      return cy(c, l);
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
      onContextMenu: (c) => {
        c.preventDefault(), t();
      },
      onPointerDown: (c) => {
        var u, d;
        if (c.button !== 0) return;
        const l = s(c.clientX, c.clientY);
        l && (o.current = l, (d = (u = c.currentTarget).setPointerCapture) == null || d.call(u, c.pointerId), r({ from: { x: c.clientX, y: c.clientY }, to: { x: c.clientX, y: c.clientY } }));
      },
      onPointerMove: (c) => {
        n && r({ from: n.from, to: { x: c.clientX, y: c.clientY } });
      },
      onPointerUp: (c) => {
        const l = o.current, u = n == null ? void 0 : n.from;
        if (o.current = null, r(null), !l || !u) return;
        const d = Am(l.canvas.getBoundingClientRect(), u, { x: c.clientX, y: c.clientY });
        d && e({ page: l.page, pane: l.pane, region: d, canvas: l.canvas, point: { x: u.x, y: u.y, target: l.slot } });
      },
      children: [
        /* @__PURE__ */ p("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ p("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const es = 5e4, uy = 2e4;
function pr(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function yk(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function dy(e, t = null) {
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
function fy(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function yc(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function bk(e, t) {
  var r;
  const n = yc(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function wk(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function hy(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? my(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function my(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function py(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = hy(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: fy(o.selection, n),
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
function gy(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: pr(e.question.text, es), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: pr(e.answer.text, es),
      thought: e.answer.thought ? pr(e.answer.thought, uy) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function yy(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function by(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function wy(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function vy(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const Sy = 50, bc = 2, gr = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function ky() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function ts(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function Ty({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = A(!1), [i, c] = A(gr), [l, u] = A(!1), [d, f] = A(""), [g, b] = A("idle"), [y, h] = A(null), [m, w] = A(0), [v, S] = A([]), k = L((B) => {
    h(B), S([]);
  }, []), x = L((B) => S((ne) => [...ne, B].slice(-bc)), []), [T, R] = A(() => /* @__PURE__ */ new Map()), M = _(/* @__PURE__ */ new Set()), F = _(/* @__PURE__ */ new Map()), P = (B) => {
    if (!B) return null;
    const ne = F.current.get(B);
    return ne || (E.current.records.some((oe) => oe.message_id === B) ? B : null);
  }, E = _(i);
  E.current = i;
  const I = _(t);
  I.current = t;
  const O = _(0), N = L(async (B, ne, oe, he = []) => {
    if (!r) return;
    const ke = await r.messages(B.conversation_id, { limit: Sy, ...oe ? { beforeSeq: oe } : {} }), be = [...ke.messages, ...he];
    O.current += 1;
    const fe = {
      conversation: B,
      main: ne ?? B,
      records: be,
      compactions: ke.compactions || [],
      hasMore: ke.has_more,
      key: `${B.conversation_id}:${O.current}`,
      initial: py(be, ke.compactions || [], I.current.documentId)
    };
    E.current = fe, c(fe);
  }, [r]), $ = L(async () => {
    s(!0);
    const B = E.current.conversation;
    if (!(!r || (B == null ? void 0 : B.kind) === "main" && B.status !== "archived")) {
      u(!0), f("");
      try {
        const ne = await r.main(I.current.documentId || void 0);
        await N(ne, ne);
      } catch (ne) {
        f(ne instanceof Error ? ne.message : String(ne));
      } finally {
        u(!1);
      }
    }
  }, [r, N]), K = L((B) => {
    k(B), $();
  }, [$]), W = _(t.documentId);
  D(() => {
    W.current !== t.documentId && (W.current = t.documentId, E.current = gr, c(gr), k(null), R(/* @__PURE__ */ new Map()), F.current.clear(), a && $());
  }, [t.documentId, a, $]);
  const V = L(async () => {
    const B = E.current, ne = B.records[0];
    if (!(!B.conversation || !ne || !B.hasMore)) {
      u(!0);
      try {
        await N(B.conversation, B.main, ne.seq, B.records);
      } finally {
        u(!1);
      }
    }
  }, [N]), ce = L(async (B) => {
    const ne = () => E.current.records.some((oe) => oe.message_id === B);
    for (let oe = 0; oe < 20 && !ne() && E.current.hasMore; oe += 1) await V();
    for (const [oe, he] of F.current) if (he === B) return oe;
    return ne() ? B : null;
  }, [V]), ie = L(async (B) => {
    const oe = E.current.conversation;
    if (!r || !oe) return;
    for (const me of B.memoryIds) M.current.add(me);
    let he = B.memoryIds;
    if (!he.length && o && B.startedAt) {
      const me = by(
        await o.list({ source_conversation_id: oe.conversation_id, created_after: yy(B.startedAt) }).catch(() => []),
        M.current
      );
      for (const ue of me) M.current.add(ue.id);
      he = me.map((ue) => ue.id);
      const U = B.answerId;
      me.length && U && R((ue) => new Map(ue).set(U, me));
    }
    const ke = gy({ ...B, memoryIds: he }, I.current.documentId, ky(), P(B.editedFrom));
    let be;
    try {
      be = await r.append(oe.conversation_id, ke);
    } catch (me) {
      if (oe.kind !== "side" || !/ask_conversation_not_open/.test(ts(me))) throw me;
      await r.reopen(oe.conversation_id), be = await r.append(oe.conversation_id, ke);
    }
    const [fe, Se] = be.messages;
    B.questionId && fe && F.current.set(B.questionId, fe.message_id), B.answerId && Se && F.current.set(B.answerId, Se.message_id), c((me) => {
      var U;
      return ((U = me.conversation) == null ? void 0 : U.conversation_id) === oe.conversation_id ? { ...me, conversation: be.conversation, records: [...me.records, ...be.messages] } : me;
    }), n == null || n(be.messages), be.compaction_due && oe.kind === "main" && r.compact(oe.conversation_id).then(() => w((me) => me + 1), () => {
    });
  }, [r, o, n]), X = L(async (B) => {
    const ne = E.current.conversation, oe = P(B);
    if (!r || !ne || !oe) return null;
    try {
      await r.supersede(ne.conversation_id, oe);
    } catch (be) {
      if (!/ask_message_superseded/.test(ts(be))) throw be;
    }
    const he = E.current.records.find((be) => be.message_id === oe), ke = E.current.records.findIndex((be) => be.message_id === oe);
    return c((be) => ({ ...be, records: be.records.map((fe, Se) => Se >= ke && ke >= 0 && !fe.superseded_at ? { ...fe, superseded_at: "now" } : fe) })), (he == null ? void 0 : he.selection) ?? null;
  }, [r]), de = L((B) => {
    ie(B).catch((ne) => f(`这一轮没存上：${ne instanceof Error ? ne.message : String(ne)}`));
  }, [ie]), Z = L(async (B) => {
    var he;
    const ne = E.current, oe = ne.main;
    if (!(!r || !oe || ((he = ne.conversation) == null ? void 0 : he.kind) !== "main")) {
      f("");
      try {
        const ke = wy(ne.records, B), be = await r.fork({
          parent_id: oe.conversation_id,
          ...ke ? { forked_from_message_id: ke } : {},
          title: vy(B.text),
          ...I.current.documentId ? { document_id: I.current.documentId } : {}
        });
        await N(be, oe);
      } catch (ke) {
        f(`开不了副对话：${ke instanceof Error ? ke.message : String(ke)}`);
      }
    }
  }, [r, N]), J = L(async (B) => {
    const ne = E.current.main;
    if (r)
      try {
        await N(await r.get(B), ne);
      } catch (oe) {
        f(`打不开副对话：${oe instanceof Error ? oe.message : String(oe)}`);
      }
  }, [r, N]), Y = L(async () => {
    const B = E.current.main;
    B && await N(B, B).catch(() => {
    });
  }, [N]), re = L(async () => {
    const B = E.current.conversation;
    if (!(!r || (B == null ? void 0 : B.kind) !== "side")) {
      b("busy");
      try {
        await r.close(B.conversation_id), b("idle"), await Y();
      } catch {
        b("failed");
      }
    }
  }, [r, Y]), te = L(async () => r != null && r.archived ? r.archived(I.current.documentId) : [], [r]), ae = L(async (B) => {
    f(""), k(null);
    try {
      await N(B, E.current.main);
    } catch (ne) {
      f(`打不开这个对话：${ne instanceof Error ? ne.message : String(ne)}`);
    }
  }, [N, k]), ee = L(async () => {
    const B = E.current.main;
    if (!r || !B) return;
    await r.archive(B.conversation_id);
    const ne = await r.main(I.current.documentId || void 0);
    await N(ne, ne);
  }, [r, N]);
  return {
    visible: a,
    view: i,
    loading: l,
    error: d,
    pending: y,
    compacted: m,
    setPending: k,
    extras: v,
    addExtra: x,
    closingSide: g,
    notices: T,
    persistent: !!r,
    openMain: $,
    ask: K,
    close: L(() => s(!1), []),
    loadEarlier: V,
    locate: ce,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: P,
    onTurn: de,
    rewrite: X,
    fork: Z,
    openSide: J,
    backToMain: Y,
    closeSide: re,
    archiveMain: ee,
    listArchived: te,
    viewArchived: ae,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function ns(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = dy({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function Ey({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = A([]), s = _(0), i = _(r);
  i.current = r;
  const c = () => (s.current += 1, s.current);
  D(() => {
    var g, b;
    if (a([]), !e || !t) return;
    let d = !1;
    const f = (y) => {
      !d && y.length && a((h) => [...h, ...y]);
    };
    return (g = e.threads) == null || g.list(t).then(
      (y) => f(y.map((h) => ({ key: c(), anchor: h.anchor, threadId: h.threadId, title: h.title }))),
      () => {
      }
    ), (b = e.conversations) == null || b.bookMessages(t).then(
      (y) => f(y.map((h) => ns(h, c(), i.current)).filter((h) => !!h)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = L((d) => {
    const f = d.filter((g) => !g.document_id || g.document_id === t).map((g) => ns(g, c(), i.current)).filter((g) => !!g);
    f.length && a((g) => [...g.filter((b) => !f.some((y) => y.messageId === b.messageId)), ...f]);
  }, [t]), u = L((d) => a((f) => f.filter((g) => g.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function Py(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function xy(e, t, n) {
  var o;
  const r = yc(e);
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
function My({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ p(ho, { size: 13, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function Ry({ saved: e, onShow: t, onDone: n }) {
  return D(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ p("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ p(ho, { size: 13, "aria-hidden": !0 }),
    /* @__PURE__ */ C("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ p(Q, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ C("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const Iy = so(() => import("./ReaderAskPanel-OfvRrY0R.js"));
function Ay({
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
  jumpToBlock: g,
  pdfDocuments: b,
  loadTranslatedPdf: y,
  currentPage: h,
  visibleMode: m,
  activePanel: w = null,
  panelHost: v = null
}) {
  const S = j(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), k = L((H, z, q) => {
    const G = H ? a.find((se) => se.itemId === H) : null, le = G ? it(G, s, z) : null, ye = le && le.box.page === q ? ct(le, 1, 1) : null;
    return ye ? { x: ye.left, y: ye.top } : null;
  }, [a, s]), x = Ey({ port: e, documentId: n, resetKey: l, pointOf: k }), T = Ty({ port: e, book: S, onAppended: x.addRecords }), R = $g({ port: e, jobId: r, regions: a, metadata: s, goToPage: u, pdf: b.source, visibleMode: m }), [M, F] = A(null), [P, E] = A(null), I = L(
    (H, z, q, G) => Gg({
      pageElement: (H == null ? void 0 : H.closest(`[${xe}]`)) ?? null,
      clientX: z,
      clientY: q,
      itemId: c(),
      selection: G,
      regions: a,
      bookmarks: i,
      metadata: s
    }),
    [c, a, i, s]
  ), O = L(() => {
    var z;
    const H = Ja(((z = globalThis.getSelection) == null ? void 0 : z.call(globalThis)) ?? null);
    return !H.text || !H.element || !H.rect ? null : I(H.element, H.rect.left + H.rect.width / 2, H.rect.top + H.rect.height / 2, H.text);
  }, [I]), [N, $] = A(null), [K, W] = A(null), V = _({ visible: T.visible, pending: T.pending, legacy: P });
  V.current = { visible: T.visible, pending: T.pending, legacy: P };
  const ce = _(0), ie = L((H) => {
    const z = ++ce.current;
    sy(H, { citations: e == null ? void 0 : e.citations, jobId: r, regions: a, metadata: s }).then((q) => {
      z === ce.current && X(q);
    });
  }, [e, r, a, s, T.ask]), X = (H) => {
    const { visible: z, pending: q, legacy: G } = V.current;
    if (z && !G && q && !Ny(q, H)) {
      $(H);
      return;
    }
    $(null), E(null), T.ask(H);
  };
  D(() => {
    (!T.pending || !T.visible) && $(null);
  }, [T.pending, T.visible]);
  const de = j(() => N ? {
    label: _y(N),
    replace: () => {
      $(null), T.setPending(N);
    },
    ...T.extras.length < bc ? {
      add: () => {
        $(null), T.addExtra(N);
      }
    } : {},
    dismiss: () => $(null)
  } : null, [N, T.extras.length, T.setPending, T.addExtra]);
  D(() => {
    if (!e) return;
    const H = (z) => {
      var le;
      if (z.key !== "?" || z.metaKey || z.ctrlKey || z.altKey || z.defaultPrevented) return;
      const q = z.target;
      if ((le = q == null ? void 0 : q.closest) != null && le.call(q, "input, textarea, select, [contenteditable='true']")) return;
      const G = O();
      G && (z.preventDefault(), z.stopImmediatePropagation(), ie(G));
    };
    return window.addEventListener("keydown", H, !0), () => window.removeEventListener("keydown", H, !0);
  }, [e, O, ie]);
  const Z = _(b);
  Z.current = b;
  const J = _(y);
  J.current = y;
  const Y = L(async ({ page: H, pane: z, region: q, canvas: G }) => {
    var se;
    const le = Z.current[z] ?? (z === "translated" ? await ((se = J.current) == null ? void 0 : se.call(J)) ?? null : null);
    let ye;
    if (le)
      ye = await Nm(le, H, q);
    else {
      const ve = G ?? document.querySelector(`[${Pe}="${z}"] [${xe}="${H}"] canvas`);
      if (!ve) throw new Error(`第 ${H} 页还没画出来，翻到那一页再试`);
      ye = await _m(ve, q);
    }
    return new File([ye], Lm(H, q), { type: "image/png" });
  }, []), [re, te] = A(null), ae = _(T.pending);
  ae.current = T.pending;
  const ee = j(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ p(Vl, { size: 15, "aria-hidden": !0 }),
    run: () => {
      const H = ae.current, z = (H == null ? void 0 : H.pane) || (m === "translated" ? "translated" : "source");
      return Y({ page: (H == null ? void 0 : H.page) || h() || 1, pane: z, region: Zn });
    }
  }], [Y, h, m]), [B, ne] = A(!1), [oe, he] = A(""), ke = L(async (H) => {
    ne(!1), he("");
    try {
      const z = await Y(H), q = I(H.point.target, H.point.x, H.point.y, "");
      te((G) => ({ id: ((G == null ? void 0 : G.id) || 0) + 1, files: [z] })), q ? ie({ ...q, itemId: null, sourceText: "", translatedText: "" }) : T.openMain();
    } catch (z) {
      he(z instanceof Error ? z.message : String(z));
    }
  }, [Y, I, ie]), be = L(() => ne(!1), []), fe = L(() => {
    he(""), ne((H) => !H);
  }, []), Se = L(async (H) => {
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
    z && W((q) => ({ id: z, serial: ((q == null ? void 0 : q.serial) || 0) + 1 }));
  }, U = _(me);
  U.current = me;
  const ue = L((H) => {
    var z;
    return void U.current((z = H.source) == null ? void 0 : z.messageId);
  }, []), we = j(() => t.enabled ? My({
    anchorOf: (H) => xy(H, k, m === "translated" ? "translated" : "source"),
    sourceOf: (H) => {
      var G;
      const z = (G = T.view.conversation) == null ? void 0 : G.conversation_id, q = H ? T.storedIdOf(H) : null;
      return z && q ? { conversationId: z, messageId: q } : null;
    },
    save: (H, z, q) => {
      t.create(H, z, q).then(
        (G) => F((le) => ({ note: G, error: "", serial: ((le == null ? void 0 : le.serial) || 0) + 1 })),
        (G) => F((le) => ({ note: null, error: G instanceof Error ? G.message : String(G), serial: ((le == null ? void 0 : le.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, k, m, T.view.conversation, T.storedIdOf]), Ce = L((H) => {
    u(H.anchor.page, H.anchor.pane, "笔记"), t.setOpen({ id: H.id, editing: !1 }), F(null);
  }, [u, t.setOpen]), Oe = L((H) => {
    var G;
    if (!e) return [];
    const z = Ja(((G = globalThis.getSelection) == null ? void 0 : G.call(globalThis)) ?? null), q = I(H.target, H.clientX, H.clientY, z.element ? z.text : "");
    return q ? [{
      key: "ask",
      label: q.selection ? "问这段" : "在这里提问",
      hint: q.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: q.selection ? "提问" : void 0,
      onSelect: () => ie(q)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        he(""), ne(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !q.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(Py(q, o))
    }] : []] : [];
  }, [e, I, ie, t.enabled, t.startDraft, o]), Ne = P ? {
    anchor: P.anchor,
    messages: P.messages,
    onClose: () => E(null),
    onDelete: e != null && e.threads && P.mark.threadId ? () => {
      e.threads.remove(n, P.mark.threadId).catch(() => {
      }), x.removeMark(P.mark.key), E(null);
    } : void 0
  } : null, Ue = j(() => f ? (H, z) => {
    f(H, z ?? void 0), requestAnimationFrame(() => g(H, "translated"));
  } : null, [f, g]), je = L((H) => Ki(a, H), [a]), [qe, tt] = A(0), Je = L(({ mode: H, width: z }) => {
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
  const _e = e && (T.visible && nt || P) ? /* @__PURE__ */ p(ao, { fallback: null, children: /* @__PURE__ */ p(
    Iy,
    {
      port: e,
      jobId: r,
      book: S,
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
      attachTools: ee,
      attachRequest: re,
      reading: Ye > 0 ? { page: Ye, pane: m === "translated" ? "translated" : "source" } : null,
      contextOffer: de,
      focusMessage: K,
      extraAnswerActions: we ? [we] : void 0,
      citations: R.citations
    }
  ) }) : null, Fe = L(() => F(null), []), ze = B || oe || M ? /* @__PURE__ */ C(Ee, { children: [
    B ? /* @__PURE__ */ p(ly, { onDone: (H) => void ke(H), onCancel: be }) : null,
    oe ? /* @__PURE__ */ C("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => he(""), children: [
      "截图没成：",
      oe
    ] }) : null,
    /* @__PURE__ */ p(Ry, { saved: M, onShow: Ce, onDone: Fe })
  ] }) : null, We = T.visible && nt || !!P, ge = T.close, Ot = L(() => {
    if (We) {
      E(null), ge();
      return;
    }
    T.openMain();
  }, [We, ge, T.openMain]);
  return { marks: x.marks, onMark: Se, menuItems: Oe, panel: _e, overlay: ze, cropping: B, toggleCrop: fe, open: T.openMain, toggle: Ot, showing: We, reserveRight: We ? qe : 0, enabled: !!e, backToConversation: ue, citationFlash: R.flash, openCitation: R.openRef };
}
function Ny(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function _y(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const Ly = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function Cy() {
  const e = et(), t = j(() => {
    try {
      return Qe().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r } = Lo(), o = Ay({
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
  }), { marks: a, onMark: s, menuItems: i, panel: c, overlay: l, cropping: u, toggleCrop: d, enabled: f, toggle: g, showing: b, reserveRight: y, backToConversation: h, citationFlash: m, openCitation: w } = o, v = n.enabled;
  D(() => (r.current = f ? { backToConversation: h, openCitation: w } : {}, () => {
    r.current = {};
  }), [r, f, h, w]);
  const S = j(() => f ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: ri,
      pressed: b,
      onClick: g
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Xl,
      place: "bottom",
      pressed: u,
      onClick: d
    }],
    menuItems: i,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: a.length || n.notes.length || n.draft || m ? ({ page: k, width: x, height: T, pane: R }) => /* @__PURE__ */ C(Ee, { children: [
      /* @__PURE__ */ p(Cg, { flash: m, page: k, pane: R, width: x, height: T }),
      a.length ? /* @__PURE__ */ p(Xp, { marks: a, page: k, height: T, onOpen: s }) : null,
      v ? /* @__PURE__ */ p(Pg, { notes: n, page: k, height: T, onBack: h, onCite: w, pane: R, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: Ly,
    reserveRight: y,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: u
  } : {}, [f, i, a, s, g, b, y, u, d, v, n, h, e.visibleMode, m, w]);
  return Ct(S), /* @__PURE__ */ C(Ee, { children: [
    c,
    l
  ] });
}
const $y = { id: "ask", title: "提问", Component: Cy };
function Dy({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ C("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ p("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ p(Q, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function wc(e) {
  const t = _(!1);
  return e && (t.current = !0), t.current;
}
const Oy = so(() => import("./AnnotationsPanel-DjmIQnyy.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), vc = { id: _o, label: "批注", short: "批注", Icon: ho, needsJob: !1, width: 340 };
function Fy() {
  const e = et(), t = e.activePanel === vc.id;
  if (!wc(t)) return null;
  const r = /* @__PURE__ */ p(ao, { fallback: null, children: /* @__PURE__ */ p(Oy, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? go(r, e.panelHost) : r;
}
function zy() {
  const { activePanel: e } = et(), { removed: t, undo: n, problem: r } = Lo();
  return /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ p(Fy, {}),
    /* @__PURE__ */ p(Dy, { removed: t, onUndo: n }),
    r && e !== _o ? /* @__PURE__ */ p("div", { className: "reader-highlight-error", role: "status", children: r }) : null
  ] });
}
const By = {
  id: "annotations",
  title: "批注",
  Component: zy,
  panels: [vc]
};
function jr() {
  try {
    return Qe().translationVersions ?? null;
  } catch {
    return null;
  }
}
function Hy(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function Uy(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function jy(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function Wy({ documentId: e, jobId: t }) {
  const [n, r] = A([]), [o, a] = A(null);
  D(() => {
    r([]);
    const i = jr();
    if (!i || !e) return;
    let c = !1;
    return i.list(e).then((l) => {
      c || (r(l.versions), a(l.currentVersionId));
    }).catch(() => {
    }), () => {
      c = !0;
    };
  }, [e, t]);
  const s = Uy(n, t, o);
  return j(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function Ky({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = A(null), [s, i] = A(""), [c, l] = A(""), u = _(0);
  D(() => {
    u.current += 1, a(null), i(""), l("");
  }, [e, t]);
  const d = L((b) => {
    const y = jr(), h = n.find((w) => w.versionId === b);
    if (!y || !h || !e) return;
    const m = ++u.current;
    i(b), l(""), (async () => {
      const w = Qe(), v = await y.resolveJob(e, b);
      if (!v) throw new Error("这一份还没有能读的译文。");
      const S = await w.loadReaderPayload(v, { includeOptionalArtifacts: !0 }), k = w.resolveReaderTranslatedPdfUrl(S.jobPayload, S.manifestPayload);
      if (!k) throw new Error("这一份没有译文 PDF。");
      return { versionId: b, name: h.name, jobId: v, url: k, regions: Hy(Gs(S.regionsPayload)) };
    })().then((w) => {
      m === u.current && a(w);
    }).catch((w) => {
      m === u.current && l((w == null ? void 0 : w.message) || "这一份打不开。");
    }).finally(() => {
      m === u.current && i("");
    });
  }, [e, n]), f = L(() => {
    u.current += 1, a(null), i(""), l("");
  }, []), g = L(async () => {
    var h, m;
    const b = jr();
    if (!b || !o || !e) return;
    try {
      await b.select(e, o.versionId);
    } catch (w) {
      l((w == null ? void 0 : w.message) || "换不过去，请稍后再试。");
      return;
    }
    const y = (h = globalThis.location) == null ? void 0 : h.href;
    y && ((m = globalThis.history) == null || m.replaceState(globalThis.history.state, "", jy(y, o.jobId))), a(null);
  }, [o, e]);
  return j(() => ({
    available: n.length >= 2,
    versions: n,
    readingVersionId: r,
    compared: o,
    loading: s,
    error: c,
    choose: d,
    clear: f,
    adopt: g
  }), [n, r, o, s, c, d, f, g]);
}
function qy(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: Jl,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ p(yp, { compare: e, onDone: t })
  } : null;
}
function Vy(e) {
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
function Xy() {
  var i;
  const e = et(), t = Ky({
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
    const c = qy(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: Vy(t) };
  }, [t]);
  return Ct(s), null;
}
const Jy = { id: "compare", title: "对比版本", Component: Xy }, Wr = "data-page-surface", Kr = /* @__PURE__ */ new WeakMap();
function Yy(e, t) {
  return Kr.set(e, t), e.setAttribute(Wr, ""), () => {
    Kr.delete(e), e.removeAttribute(Wr);
  };
}
function Sn(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${Wr}]`);
  return t ? Kr.get(t) ?? null : null;
}
function Co(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = Sn(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function Sc(e) {
  var i;
  if (!e || e.isCollapsed || !e.rangeCount) return [];
  const t = e.getRangeAt(0), n = t.commonAncestorContainer, r = n.nodeType === 3 ? [n] : (() => {
    const c = [], l = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let u = l.nextNode(); u; u = l.nextNode()) t.intersectsNode(u) && c.push(u);
    return c;
  })(), o = [], a = /* @__PURE__ */ new Map();
  for (const c of r) {
    const l = (i = c.parentElement) == null ? void 0 : i.closest(Br);
    if (!l) continue;
    const u = l.closest(`.${Pn}`) ?? l;
    let d = a.get(u);
    d || (d = u.getBoundingClientRect(), a.set(u, d));
    const f = document.createRange();
    if (f.selectNodeContents(c), c === t.startContainer && f.setStart(c, t.startOffset), c === t.endContainer && f.setEnd(c, t.endOffset), !!f.toString().trim())
      for (const g of f.getClientRects()) {
        const b = Math.max(g.left, d.left), y = Math.min(g.right, d.right);
        y - b > 0.5 && o.push({ left: b, top: g.top, right: y, bottom: g.bottom });
      }
  }
  const s = n.nodeType === 1 ? n : n.parentElement;
  for (const c of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!t.intersectsNode(c)) continue;
    const l = c.getBoundingClientRect();
    l.width > 0.5 && o.push({ left: l.left, top: l.top, right: l.right, bottom: l.bottom });
  }
  return Ug(o);
}
const Dn = (e) => Math.min(1, Math.max(0, e));
function Gy(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, a = (r.top + r.bottom) / 2, s = t.find((f) => o >= f.left && o <= f.left + f.width && a >= f.top && a <= f.top + f.height);
    if (!s || s.width <= 0 || s.height <= 0) continue;
    const i = Dn((r.left - s.left) / s.width), c = Dn((r.top - s.top) / s.height), l = { x: i, y: c, w: Dn((r.right - s.left) / s.width) - i, h: Dn((r.bottom - s.top) / s.height) - c };
    if (l.w <= 0 || l.h <= 0) continue;
    const u = `${s.pane}:${s.page}`, d = n.get(u) ?? { page: s.page, pane: s.pane, rects: [] };
    d.rects.push(l), n.set(u, d);
  }
  return [...n.values()];
}
function $o(e) {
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
function kc(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = Sc(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${xe}][${Pe}]`)) {
    const a = $o(o);
    a && r.push(a);
  }
  return Gy(n, r);
}
const Zy = ".textLayer", rs = 8, Qy = 34, eb = 56;
function Tc(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function pn(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Wg(n);
  if (!r) return null;
  const o = pc(e);
  if (!o) return null;
  const a = r.closest(`[${xe}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(xe)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(Pe)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function Do(e) {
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
const Ec = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function tb() {
  const e = pn();
  return e ? [{ key: "copy", label: "复制", hint: Ec ? "⌘C" : "Ctrl+C", onSelect: () => {
    Do(e.text);
  } }] : [];
}
function nb(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function rb(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function ob(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function os(e, t) {
  const n = Tc(e), r = n == null ? void 0 : n.closest(Zy), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = nb(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), c = a.slice(i, Math.min(a.length, s + 61)), l = Hg(rb(c), s - i);
  if (!l) return null;
  const u = ob(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function ab(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = os(t.startContainer, "start"), r = os(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function sb({ menuItemsAt: e }) {
  const t = _(null), n = _(!1), r = _(!1), o = _(0), a = _(e);
  a.current = e;
  const [s, i] = A(null), c = _(null), l = L(() => {
    var R;
    o.current = 0;
    const d = t.current;
    if (!d) return;
    const f = ((R = globalThis.getSelection) == null ? void 0 : R.call(globalThis)) ?? null, g = Sc(f), b = g.length && f ? Sn(Tc(f.getRangeAt(0).startContainer)) : null, y = b ? g.flatMap((M) => b.project(M) ?? []) : g, h = b ? [] : y, m = d.getBoundingClientRect();
    for (; d.children.length > h.length; ) d.lastElementChild.remove();
    if (h.forEach((M, F) => {
      const P = d.children[F] ?? d.appendChild(document.createElement("div"));
      P.className = "reader-selection-band", P.style.left = `${M.left - m.left}px`, P.style.top = `${M.top - m.top}px`, P.style.width = `${M.right - M.left}px`, P.style.height = `${M.bottom - M.top}px`;
    }), !n.current) return;
    const w = pn(f);
    if (!w || !y.length) {
      n.current = !1, i(null);
      return;
    }
    const v = y[0], S = y[y.length - 1], k = (Math.min(...y.map((M) => M.left)) + Math.max(...y.map((M) => M.right))) / 2 - m.left, x = v.top - m.top - rs - Qy, T = x >= eb ? x : S.bottom - m.top + rs;
    i((M) => {
      var I;
      const F = M && M.text === w.text ? M.actions : a.current({
        target: w.layer,
        clientX: (g[0].left + g[0].right) / 2,
        clientY: (g[0].top + g[0].bottom) / 2,
        page: w.page
      }).filter((O) => O.inSelectionBar), P = ((I = c.current) == null ? void 0 : I.offsetWidth) || 220, E = Math.min(Math.max(k, P / 2 + 8), m.width - P / 2 - 8);
      return M && M.text === w.text && Math.abs(M.left - E) < 0.5 && Math.abs(M.top - T) < 0.5 ? M : { left: E, top: T, text: w.text, page: w.page, pane: w.pane, actions: F };
    });
  }, []), u = L(() => {
    o.current || (o.current = requestAnimationFrame(l));
  }, [l]);
  return D(() => {
    const d = t.current, f = d == null ? void 0 : d.parentElement, g = d == null ? void 0 : d.closest(`.${ki}`);
    if (!d || !f) return;
    const b = () => {
      g && delete g.dataset.selectPane;
    }, y = (v) => {
      var x, T, R;
      const S = v.target;
      if (S && ((x = c.current) != null && x.contains(S))) return;
      n.current = !1, i(null);
      const k = (R = (T = S == null ? void 0 : S.closest) == null ? void 0 : T.call(S, `[${xe}][${Pe}]`)) == null ? void 0 : R.getAttribute(Pe);
      r.current = !!(k || Sn(S)) && v.button === 0, g && k && v.button === 0 && (g.dataset.selectPane = k);
    }, h = (v) => {
      var x;
      b();
      const S = r.current;
      if (r.current = !1, v.button !== 0 || !S) return;
      const k = ((x = globalThis.getSelection) == null ? void 0 : x.call(globalThis)) ?? null;
      pn(k) && (ab(k), n.current = !0, u());
    }, m = (v) => {
      const S = pn();
      !S || !v.clipboardData || (v.clipboardData.setData("text/plain", S.text), v.preventDefault());
    }, w = (v) => {
      v.key === "Escape" && n.current && (v.stopPropagation(), n.current = !1, i(null));
    };
    return f.addEventListener("pointerdown", y, !0), window.addEventListener("pointerup", h), window.addEventListener("pointercancel", b), document.addEventListener("selectionchange", u), document.addEventListener("copy", m), document.addEventListener("keydown", w), f.addEventListener("scroll", u, { capture: !0, passive: !0 }), window.addEventListener("resize", u), () => {
      b(), o.current && cancelAnimationFrame(o.current), f.removeEventListener("pointerdown", y, !0), window.removeEventListener("pointerup", h), window.removeEventListener("pointercancel", b), document.removeEventListener("selectionchange", u), document.removeEventListener("copy", m), document.removeEventListener("keydown", w), f.removeEventListener("scroll", u, { capture: !0 }), window.removeEventListener("resize", u);
    };
  }, [u]), /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ p("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    s ? /* @__PURE__ */ p(
      ib,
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
function ib({ bar: e, onDone: t, ref: n }) {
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
          Q,
          {
            className: "reader-selection-action",
            title: Ec ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              Do(e.text).then((a) => o(a));
            },
            children: [
              r ? /* @__PURE__ */ p(co, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ p(lo, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ p("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((a) => {
          const s = a.icon ?? ri;
          return /* @__PURE__ */ C(
            Q,
            {
              className: "reader-selection-action",
              title: a.hint ? `${a.label}（${a.hint}）` : a.label,
              onClick: () => {
                t(), a.onSelect();
              },
              children: [
                /* @__PURE__ */ p(s, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
                /* @__PURE__ */ p("span", { children: a.inSelectionBar })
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
function as(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const a = e[o];
    if (a.rects.some((s) => t >= s.x - r && t <= s.x + s.w + r && n >= s.y - r && n <= s.y + s.h + r)) return a;
  }
  return null;
}
function cb(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((a) => a.page === t && a.pane === n && a.text.trim() === o) ?? null;
}
const lb = 4e3, ub = 104;
function Pc(e, t) {
  const n = pn();
  if (!n) return null;
  const r = kc().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, lb), a = r.map((i) => cb(t.highlights, i.page, i.pane, o));
  return { mark: () => {
    var c, l;
    const i = r.map(async (u, d) => {
      const f = u.pane;
      if (a[d]) return a[d];
      const g = u.rects[0], b = gc(e.regions, e.metadata, f, u.page, { x: g.x + Math.min(g.w, 0.01), y: g.y + g.h / 2 });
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
  }, sames: a, done: a.every(Boolean) };
}
function db(e, t, n = null) {
  const r = Pc(e, t);
  if (!r) return [];
  const { done: o, mark: a } = r;
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: Yl,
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
function fb({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const a = _(null), s = _(0), c = r !== null && (o.current !== r.serial || s.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return D(() => {
    if (!c) return;
    const u = r.serial;
    if (s.current === u) return;
    const d = setTimeout(() => {
      var f, g, b;
      o.current = u, s.current = u, (b = (g = (f = a.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : g.scrollIntoView) == null || b.call(g, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(d);
  }, [c, r == null ? void 0 : r.serial]), e.length ? /* @__PURE__ */ p("div", { ref: a, className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap((u) => u.rects.map((d, f) => /* @__PURE__ */ p(
    "div",
    {
      className: `reader-highlight is-${u.color}${u.id === c ? " is-pointed" : ""}`,
      style: { left: d.x * t, top: d.y * n, width: d.w * t, height: d.h * n }
    },
    `${u.id}-${f}${u.id === c ? `-${r == null ? void 0 : r.serial}` : ""}`
  ))) }) : null;
}
function hb({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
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
        t ? /* @__PURE__ */ C(Q, { className: "reader-selection-action", title: "给这段写批注", onClick: t, children: [
          /* @__PURE__ */ p(oi, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ p("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ C(Q, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          Do(e.highlight.text).then((s) => {
            a(s), s && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ p(lo, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ p("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ C(Q, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ p(fo, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ p("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function mb() {
  const e = et(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: a, point: s, annotate: i, remove: c } = Lo(), [l, u] = A(null), d = _(0), f = _(!1);
  f.current = !!l;
  const { shellEl: g, versionId: b } = e;
  D(() => {
    if (!g || !r) return;
    const T = g.closest(".reader-stage") ?? g, R = (P) => {
      var K, W, V, ce;
      if (P.button !== 0 || ((W = (K = globalThis.getSelection) == null ? void 0 : K.call(globalThis)) == null ? void 0 : W.isCollapsed) === !1) return;
      const E = Co(P), I = (ce = (V = E.target) == null ? void 0 : V.closest) == null ? void 0 : ce.call(V, `[${xe}][${Pe}]`), O = I ? $o(I) : null;
      if (!O) {
        Sn(E.target) && u(null);
        return;
      }
      const N = On(t.highlights, O.page, O.pane, b), $ = as(N, (E.clientX - O.left) / O.width, (E.clientY - O.top) / O.height);
      u($ ? { highlight: $, left: Math.max(ub, P.clientX), top: Math.max(8, P.clientY - 42) } : null), $ && s(`highlight:${$.id}`, "page");
    }, M = () => u(null), F = (P) => {
      P.key !== "Escape" || !f.current || (P.stopPropagation(), M());
    };
    return T.addEventListener("click", R), T.addEventListener("scroll", M, { capture: !0, passive: !0 }), document.addEventListener("keydown", F), () => {
      T.removeEventListener("click", R), T.removeEventListener("scroll", M, { capture: !0 }), document.removeEventListener("keydown", F);
    };
  }, [g, r, t.highlights, b, s]);
  const { highlights: y, add: h, remove: m } = t, { regions: w, metadata: v } = e, S = L(() => db({ regions: w, metadata: v, versionId: b }, { highlights: y, add: h }, o ? i : null), [w, v, b, y, h, o, i]), k = j(() => ({
    mark: async () => {
      const T = Pc({ regions: w, metadata: v, versionId: b }, { highlights: y, add: h });
      return T ? (await Promise.all(T.mark())).filter((M, F) => !!M && !T.sames[F]) : [];
    },
    at: (T, R, M, F) => as(On(y, T, R, b), M, F),
    erasable: ({ id: T }) => !T.startsWith("pending-") && !n.some(({ highlight: R, note: M }) => (R == null ? void 0 : R.id) === T && M),
    remove: ({ id: T }) => m(T),
    restore: ({ id: T, createdAt: R, ...M }) => h(M)
  }), [w, v, b, y, h, m, n]), x = j(() => r ? {
    menuItems: S,
    pageLayer: ({ page: T, pane: R, width: M, height: F, active: P }) => P && R !== "compare" ? /* @__PURE__ */ p(fb, { highlights: On(y, T, R, b), width: M, height: F, focus: a, shown: d }) : null,
    book: {
      marker: k,
      paint: (T, R) => On(y, T, R, b).map(({ id: M, rects: F }) => ({
        kind: "highlight",
        id: M,
        rects: F,
        pointed: (a == null ? void 0 : a.from) === "list" && a.key === `highlight:${M}` ? a.serial : void 0
      }))
    }
  } : {}, [r, S, y, b, a, k]);
  return Ct(x), /* @__PURE__ */ C(Ee, { children: [
    l ? /* @__PURE__ */ p(
      hb,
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
    t.error ? /* @__PURE__ */ p("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const pb = { id: "highlights", title: "高亮", Component: mb }, gb = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', Fn = 1.5;
function yb(e, t) {
  const n = Ke(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function bb(e) {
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
function wb({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: c } = j(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((g, b) => (g.readingOrder ?? 0) - (b.readingOrder ?? 0));
    for (const g of d) {
      const b = yb(g, a);
      if (!b) continue;
      const y = it(g, o, "source");
      if (!y || y.box.page !== e) continue;
      const h = ct(y, t, n);
      !h || h.width < 2 || h.height < 2 || (!u && ((f = y.pageSize) != null && f.width) && (u = t / y.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: g.itemId,
          translatedText: b.content,
          status: "html",
          kind: b.kind,
          sourceText: g.source.text || "",
          typography: a === "source" && b.kind !== "display_formula" ? { font_family: gb } : void 0,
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
    return { items: l, scale: u || 1 };
  }, [r, o, a, e, t, n, s]);
  return i.length ? /* @__PURE__ */ p("div", { className: "reader-html-page", "data-html-page": e, "data-html-text": a, children: i.map(({ item: l, order: u }) => /* @__PURE__ */ p(
    "div",
    {
      className: "reader-html-block",
      "data-html-block": l.itemId,
      "data-html-kind": l.kind,
      style: { "--reader-html-order": u },
      children: /* @__PURE__ */ p(Po, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const vb = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], ss = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function Sb() {
  var x;
  const e = et(), [t, n] = A(null), [r, o] = A(0), [a, s] = A(!1), i = j(() => bb(e.regions), [e.regions]), c = cd(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", g = ((x = l == null ? void 0 : l.source.background) == null ? void 0 : x.url) || "", [b, y] = A(null);
  D(() => {
    if (y(null), !g) return;
    const T = new AbortController();
    return yi(g, T.signal).then((R) => {
      !T.signal.aborted && R && y(R);
    }).catch((R) => {
      T.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", R);
    }), () => T.abort();
  }, [g]);
  const h = !e.sourceOnly, { metadata: m, visibleMode: w, setWorkspace: v, translatedPane: S } = e, k = j(() => {
    const T = (R) => {
      n(R), o(Date.now()), R && w === "translated" && v("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: Gl,
        pressed: !!t,
        popup: (R) => /* @__PURE__ */ C("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          vb.filter((M) => M.value !== "translated" || h).map((M) => /* @__PURE__ */ p(
            Q,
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
            /* @__PURE__ */ p("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ C("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              ss[d.reason] || ss.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ p(
              Q,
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
            /* @__PURE__ */ p("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ p("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          S.canHtml ? /* @__PURE__ */ C(Ee, { children: [
            /* @__PURE__ */ p("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ p(
              Q,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": S.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  S.setUsePdf(!S.usePdf), R();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          l ? /* @__PURE__ */ C(Ee, { children: [
            /* @__PURE__ */ p("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ p(
              Q,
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
            /* @__PURE__ */ p("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: R, width: M, height: F, pane: P, active: E }) => !E || P !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ p(
        Mo,
        {
          source: l.source,
          page: R,
          width: M,
          height: F,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: b
        }
      ) : /* @__PURE__ */ p(
        wb,
        {
          page: R,
          width: M,
          height: F,
          regions: i.get(R) ?? [],
          metadata: m,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, m, h, w, v, l, a, d, f, u, b, S]);
  return Ct(k), null;
}
const kb = { id: "html-page", title: "HTML 页", Component: Sb };
function xc(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function qr(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = xc(e, t), r.fillRect(0, 0, 1, 1);
  const [o, a, s] = r.getImageData(0, 0, 1, 1).data;
  return [o, a, s];
}
const tr = ["danger", "accent", "ok"], Mc = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function nr(e) {
  return e != null && e.tool ? e.tool === "pen" ? tr.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function Rc(e, t) {
  !t || t === nr(e) ? e.setTool(null) : tr.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const Ic = (e, t) => tr.includes(e) ? qr(`var(--${e})`, t) : [0, 0, 0];
function Tb({ tool: e, picture: t }) {
  const n = _(null);
  return D(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", Ic(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ p("canvas", { ref: n, "aria-hidden": !0 });
}
function Ac({ ink: e, titles: t, onPick: n }) {
  const r = nr(e);
  return /* @__PURE__ */ p(Ee, { children: Mc.map(({ key: o, picture: a, label: s }) => /* @__PURE__ */ p(
    Q,
    {
      className: "reader-ink-pen",
      "aria-label": s,
      title: (t == null ? void 0 : t[o]) ?? s,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        Rc(e, o), n == null || n();
      },
      children: /* @__PURE__ */ p(Tb, { tool: o, picture: a })
    },
    o
  )) });
}
function Eb(e) {
  const t = nr(e), [n, r] = A(null);
  return D(() => {
    var s;
    const o = (s = Mc.find(({ key: i }) => i === t)) == null ? void 0 : s.picture;
    if (!t || !o) return;
    let a = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, Ic(t, document.body))).then((i) => {
      a || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function Pb(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function xb({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ p(Ac, { ink: e, onPick: r }),
    /* @__PURE__ */ p("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ p(Q, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ p(ai, { size: 17, strokeWidth: 2, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ p(
      Q,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ p(fo, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ p(
      Q,
      {
        className: "reader-ink-tool",
        "aria-label": "退出画笔",
        title: "退出画笔（Esc）",
        "data-ink-exit": "true",
        onClick: () => {
          e.setTool(null), r();
        },
        children: /* @__PURE__ */ p(yt, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function is({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ p("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ p(xb, { ink: e, page: t, onPick: n }) });
}
function Mb(e) {
  const t = _(e);
  t.current = e, D(() => {
    const n = (r) => {
      if (Pb(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const Rb = "danger", Vr = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function Nc(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const cs = 0.015, Xr = "retainpdf.reader.ink.v1:";
function ls(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(Xr + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function Ib(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(Xr + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(Xr + e);
    } catch {
    }
}
function _c(e, t, n, r, o, a) {
  const s = cs * cs;
  return e.filter((i) => Oo(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * a) ** 2 <= s)).map((i) => i.id);
}
function Oo(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function Lc(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function Ab(e) {
  const [t, n] = A(null), [r, o] = A(Rb), [a, s] = A(() => ls(e)), i = _(a), c = _([]);
  D(() => {
    const h = ls(e);
    i.current = h, s(h), c.current = [];
  }, [e]);
  const l = L((h) => {
    i.current = h, s(h), Ib(e, h);
  }, [e]), u = L((h) => {
    const m = i.current, w = h(m);
    w !== m && (c.current = [...c.current.slice(-49), m], l(w));
  }, [l]), d = L((h) => {
    if (h.points.length < 1) return "";
    const m = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((w) => [...w, { ...h, id: m }]), m;
  }, [u]), f = L((h) => {
    u((m) => [...m, ...h.filter((w) => !m.some(({ id: v }) => v === w.id))]);
  }, [u]), g = L((h) => {
    h.length && u((m) => m.filter((w) => !h.includes(w.id)));
  }, [u]), b = L((h) => {
    u((m) => m.some((w) => w.page === h) ? m.filter((w) => w.page !== h) : m);
  }, [u]), y = L(() => {
    const h = c.current.pop();
    h && l(h);
  }, [l]);
  return j(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, restore: f, erase: g, undo: y, clearPage: b }),
    [t, r, a, d, f, g, y, b]
  );
}
const Nb = "reader-ink-layer";
function _b(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function us({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ p(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: _b(e.points, t, n),
      style: { stroke: Nc(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function Lb({ page: e, pane: t, width: n, height: r, ink: o, cursor: a }) {
  const [s, i] = A(null), c = _(!1), l = o.strokes.filter((m) => Oo(m, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (m) => {
    const w = m.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (m.clientX - w.left) / Math.max(1, w.width))),
      Math.min(1, Math.max(0, (m.clientY - w.top) / Math.max(1, w.height)))
    ];
  }, g = (m, w) => o.erase(_c(o.strokes, e, t, m, w, r / Math.max(1, n))), b = (m) => {
    if (!o.tool || m.button !== 0) return;
    m.preventDefault(), m.stopPropagation(), m.currentTarget.setPointerCapture(m.pointerId), c.current = !0;
    const [w, v] = f(m);
    o.tool === "eraser" ? g(w, v) : i([[w, v]]);
  }, y = (m) => {
    if (!c.current || !o.tool) return;
    m.stopPropagation();
    const [w, v] = f(m);
    o.tool === "eraser" ? g(w, v) : i((S) => S ? Lc(S, w, v) : [[w, v]]);
  }, h = (m) => {
    c.current && (c.current = !1, m.stopPropagation(), s && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: Vr[o.tool], points: s }), i(null));
  };
  return /* @__PURE__ */ C(
    "svg",
    {
      className: Nb,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && a ? { cursor: a } : void 0,
      onPointerDown: b,
      onPointerMove: y,
      onPointerUp: h,
      onPointerCancel: h,
      children: [
        l.map((m) => /* @__PURE__ */ p(us, { stroke: m, width: n, height: r }, m.id)),
        s && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ p(us, { stroke: { tool: o.tool, color: d, width: Vr[o.tool], points: s }, width: n, height: r }) : null
      ]
    }
  );
}
const Cb = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function $b(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Mr,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ C("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ p(Mr, { ...Ie }),
        /* @__PURE__ */ p("span", { className: "reader-ink-dot", style: { background: Nc(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (n) => /* @__PURE__ */ p(is, { ink: e, onPick: n })
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ p(is, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: a, active: s }) => s ? /* @__PURE__ */ p(Lb, { page: n, pane: r, width: o, height: a, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => Oo(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: Cb
  };
}
function Db() {
  const e = et(), t = Ab(e.resetKey);
  Mb(t);
  const n = Eb(t), r = j(() => $b(t, n), [t, n]);
  return Ct(r), null;
}
const Ob = { id: "ink", title: "画笔", Component: Db }, Fb = so(() => import("./ReaderMarkdownPanel-COw5lFz7.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), Cc = { id: "markdown", label: "Markdown", short: "MD", Icon: Zl, needsJob: !0 };
function zb() {
  const e = et(), t = e.activePanel === Cc.id;
  if (!wc(t)) return null;
  const r = /* @__PURE__ */ p(ao, { fallback: null, children: /* @__PURE__ */ p(Fb, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? go(r, e.panelHost) : r;
}
const Bb = {
  id: "markdown",
  title: "Markdown",
  Component: zb,
  panels: [Cc]
}, $c = "reader-xref", Jr = "data-xref", un = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, Hb = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${un})`), Ub = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function Yr(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function jb(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function Wb(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function Kb(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const c = Ke(i);
    return c === "figure" || c === "table" || c === "formula";
  }, a = (i) => {
    const c = [];
    for (let l = t + i; o(e[l]) && c.length < 40; l += i) c.push(e[l]);
    return i < 0 ? c.reverse() : c;
  }, s = a(n === "table" ? 1 : -1);
  return s.length ? s : a(n === "table" ? -1 : 1);
}
function qb(e, t, n) {
  return (e.find((o) => Ke(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function Vb(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = Ke(r), s = Wb(r);
    if (a === "formula") {
      for (const b of s.matchAll(Ub)) {
        const y = Yr(b[1]);
        y && n({ key: `equation:${y}`, kind: "equation", label: y, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = Hb.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const l = jb(i[1]), u = Yr(i[2]), d = Kb(e, o, l), f = [...d.map((b) => b.itemId), r.itemId], g = new Map(e.map((b, y) => [b.itemId, y]));
    f.sort((b, y) => (g.get(b) ?? 0) - (g.get(y) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: qb(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const Xb = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${un})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${un})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${un})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${un})\s*[）)]`, "g"), kind: () => "equation" }
];
function Jb(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of Xb) {
    o.lastIndex = 0;
    for (const s of e.matchAll(o)) {
      const i = s.length > 2 ? s[1] : "", c = Yr(s[s.length - 1]), l = `${a(i)}:${c}`;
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
function Yb(e, t) {
  return Jb(e, t).map((n) => ({ start: n.start, end: n.end, className: $c, attrs: { [Jr]: n.key } }));
}
const Gb = { figure: "图", table: "表", equation: "式" };
function ds(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${Gb[e.kind]} ${e.label}`;
}
const fs = { figure: "图", table: "表", formula: "公式", text: "文字" }, wt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function Zb(e, t, n) {
  const r = it(e, t, n), o = r ? ct(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = Gi({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function Qb(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = it(u, t, n), f = d ? ct(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = Gi({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function ew(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function tw(e, t) {
  const n = (o) => {
    const a = Ke(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function nw({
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
  const c = t.find((P) => P.itemId === e) ?? null, l = j(() => c ? tw(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = A(wt.indexOf(1)), g = wt[d], b = _(null), [y, h] = A(0);
  De(() => {
    const P = b.current;
    if (!P) return;
    const E = () => h(P.clientWidth);
    E();
    const I = typeof ResizeObserver == "function" ? new ResizeObserver(E) : null;
    return I == null || I.observe(P), () => I == null ? void 0 : I.disconnect();
  }, []);
  const m = L((P) => {
    const E = l[u + P];
    E && s(E.itemId);
  }, [l, u, s]);
  D(() => {
    const P = (E) => {
      if (E.key === "Escape")
        E.preventDefault(), i();
      else if (E.key === "ArrowLeft")
        E.preventDefault(), m(-1);
      else if (E.key === "ArrowRight")
        E.preventDefault(), m(1);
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
  }, [i, m]), D(() => {
    const P = b.current;
    if (!P) return;
    const E = (I) => {
      !I.ctrlKey && !I.metaKey || (I.preventDefault(), f((O) => Math.max(0, Math.min(wt.length - 1, O + (I.deltaY < 0 ? 1 : -1)))));
    };
    return P.addEventListener("wheel", E, { passive: !1 }), () => P.removeEventListener("wheel", E);
  }, []);
  const w = _(null);
  if (!c) return null;
  const v = Ke(c), S = o.map((P) => ({
    pane: P,
    pdf: (P === "translated" && a ? r.source : r[P]) ?? null,
    where: Zb(c, n, P)
  })).filter((P) => !!(P.pdf && P.where)), k = 16, x = typeof window > "u" ? 800 : window.innerHeight, T = Math.min(880, x * 0.9) - 56 - 32 - (S.length > 1 ? 26 : 0), R = S.length ? ew(Math.max(120, (y - k * (S.length - 1) - 32) / S.length), T, S.map((P) => P.where.aspect)) : 0, M = ((F = S[0]) == null ? void 0 : F.where.page) ?? c.source.page;
  return /* @__PURE__ */ C("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${fs[v] ?? "这一块"}`, children: [
    /* @__PURE__ */ p("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ C("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ C("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ C("span", { className: "reader-zoom-title", children: [
          fs[v] ?? "这一块",
          " · 第 ",
          M,
          " 页"
        ] }),
        /* @__PURE__ */ p("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ C("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ p(Mt, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => m(-1), children: /* @__PURE__ */ p(io, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ p(Mt, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => m(1), children: /* @__PURE__ */ p(mo, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ p(Mt, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((P) => Math.max(0, P - 1)), children: /* @__PURE__ */ p(si, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ C(Q, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(wt.indexOf(1)), children: [
            Math.round(g * 100),
            "%"
          ] }),
          /* @__PURE__ */ p(Mt, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === wt.length - 1, onClick: () => f((P) => Math.min(wt.length - 1, P + 1)), children: /* @__PURE__ */ p(ii, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ p(Mt, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ p(yt, { size: 16, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ p(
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
          children: S.length && y ? /* @__PURE__ */ p("div", { className: "reader-zoom-columns", style: { gap: k }, children: S.map(({ pane: P, pdf: E, where: I }) => /* @__PURE__ */ C("figure", { className: "reader-zoom-column", children: [
            S.length > 1 ? /* @__PURE__ */ p("figcaption", { children: P === "source" ? "原文" : "译文" }) : null,
            P === "translated" && a ? /* @__PURE__ */ p(Dc, { layout: a, pdf: E, where: I, cssWidth: R * g }) : /* @__PURE__ */ p(
              Mn,
              {
                className: "reader-zoom-canvas",
                pdf: E,
                page: I.page,
                region: I.fraction,
                cssWidth: R * g,
                label: `${P === "source" ? "原文" : "译文"}第 ${I.page} 页`
              }
            )
          ] }, P)) }) : /* @__PURE__ */ p("p", { className: "reader-zoom-empty", children: y ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Dc({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ C("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ p(Mn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ p(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ p(
          Mo,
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
const rw = 380, ow = 320, Ft = 8;
function aw(e, t, n) {
  const r = Math.max(Ft, Math.min(e.left, n.width - t.width - Ft)), o = e.bottom + Ft, a = o + t.height <= n.height - Ft ? o : Math.max(Ft, e.top - Ft - t.height);
  return { left: r, top: a };
}
function sw({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const a = e.target.itemIds.map((g) => t.find((b) => b.itemId === g)).filter((g) => !!g);
  if (!a.length) return null;
  const s = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const g of s) {
    const b = g === "translated" && !r.translated ? o : null, y = b ? r.source : r[g], h = y ? Qb(a, n, g) : null;
    if (y && h) {
      i = { pdf: y, where: h, layout: b };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(rw, ow / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = aw(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ C("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ C("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ p("span", { children: ds(e.target) }),
      /* @__PURE__ */ C("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ p(Dc, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ p(Mn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: ds(e.target) })
  ] });
}
const iw = 250;
function cw(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function lw(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function uw({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, a] = A(null), [s, i] = A({ back: [], forward: [] }), c = _(s);
  c.current = s;
  const l = _(null), u = _({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = L(() => {
    const { shellEl: g, primaryPane: b } = u.current;
    return Wt(g, b);
  }, []);
  D(() => {
    if (!e) return;
    const g = (v) => {
      var S, k;
      return (k = (S = v.target) == null ? void 0 : S.closest) == null ? void 0 : k.call(S, `.${$c}`);
    }, b = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, y = (v) => {
      var T;
      const S = g(v);
      if (!S) return;
      const k = u.current.index.get(S.getAttribute(Jr) || "");
      if (!k) return;
      const x = ((T = S.closest("[data-reader-pane]")) == null ? void 0 : T.getAttribute("data-reader-pane")) || u.current.primaryPane;
      b(), l.current = window.setTimeout(() => {
        const R = S.getBoundingClientRect();
        a({ target: k, pane: x, anchor: { left: R.left, top: R.top, right: R.right, bottom: R.bottom } });
      }, iw);
    }, h = (v) => {
      const S = g(v);
      !S || S.contains(v.relatedTarget) || (b(), a(null));
    }, m = (v) => {
      var R, M;
      const S = g(v);
      if (!S || v.button !== 0 || v.metaKey || v.ctrlKey || v.shiftKey || `${((R = window.getSelection) == null ? void 0 : R.call(window)) || ""}`.trim()) return;
      const k = u.current.index.get(S.getAttribute(Jr) || "");
      if (!k) return;
      v.preventDefault(), v.stopPropagation(), b(), a(null);
      const x = ((M = S.closest("[data-reader-pane]")) == null ? void 0 : M.getAttribute("data-reader-pane")) || u.current.primaryPane, T = d();
      T && i((F) => cw(F, T)), u.current.follow(k, x);
    }, w = () => {
      b(), a(null);
    };
    return e.addEventListener("pointerover", y), e.addEventListener("pointerout", h), e.addEventListener("click", m, !0), e.addEventListener("scroll", w, { passive: !0 }), () => {
      b(), e.removeEventListener("pointerover", y), e.removeEventListener("pointerout", h), e.removeEventListener("click", m, !0), e.removeEventListener("scroll", w);
    };
  }, [e, d]);
  const f = L((g) => {
    const b = d();
    if (!b) return !1;
    const y = lw(c.current, b, g);
    if (!y) return !1;
    const { shellEl: h, primaryPane: m } = u.current;
    return Rt(h, y.to, "auto", m) ? (i(y.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: L(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: L(() => f("back"), [f])
  };
}
const dw = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function fw() {
  const e = et(), t = j(() => Vb(e.regions), [e.regions]), { jumpToBlock: n } = e, r = L((s, i) => n(s.itemId, i, "引用"), [n]), o = uw({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = j(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => Yb(s, t) : void 0,
    shortcuts: dw
  }), [t]);
  return Ct(a), /* @__PURE__ */ C(Ee, { children: [
    o.preview ? /* @__PURE__ */ p(sw, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ C(Q, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ p(Ql, { size: 14, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const hw = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: fw }, hs = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), Oc = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, mw = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function pw(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function yr([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function Ze(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? pw(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function ot(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function ms(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function gw(e) {
  return e.role === "reviewer" ? `审校${yr(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${yr(e.range)}` : `翻译${yr(e.range)}`;
}
function yw(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...a,
        pages: { ...a.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${Oc[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(l.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        l = Ze(l, r, u.map((d) => d.id), (d) => ot(d, n, "排好版，落到书页上", "done", { status: "done" })), l = { ...l, counts: { ...l.counts, done: l.counts.done + u.length } };
      }
      return l;
    }
    case "items_skipped": {
      let c = a;
      for (const { item_id: l, reason: u } of t.items)
        c = Ze(c, r, [l], (d) => ot(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return c;
    }
    case "batch_sent": {
      const c = a.batches[t.batch_id], l = { role: t.role, section: t.section ?? null, ids: [...(c == null ? void 0 : c.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${l.section ? `（第 ${l.section} 节）` : ""}`;
      return Ze({ ...a, batches: { ...a.batches, [t.batch_id]: l }, stage: gw(l) }, r, o, (g) => ot(
        g,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return Ze(a, r, o.slice(0, 1), (c) => ({ ...c, status: c.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return Ze(a, r, ((s = a.batches[t.batch_id]) == null ? void 0 : s.ids) ?? o, (c) => ot(c, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const c = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, l = ((i = a.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = Ze(a, r, t.ok_ids, (f) => ot(f, n, l ? `审校看完 · ${c}` : `译好了 · ${c}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = Ze(u, r, d, (f) => ot(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = Ze(a, r, o, (u) => ot(u, n, `${mw[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = Ze(a, r, o.slice(0, 1), (l) => ot(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? ms(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = Ze(a, r, o.slice(0, 1), (l) => ot(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? ms(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
    }
    case "item_doubt": {
      const c = Ze(a, r, o.slice(0, 1), (l) => ot(l, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...c, counts: { ...c.counts, doubts: c.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...a, thinking: t.text };
    default:
      return a;
  }
}
function bw(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function ww(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const vw = Oc, Sw = 1800;
function kw() {
  let e = hs, t = [];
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
      s && t.push(a), e = yw(e, a), o();
    },
    finish() {
      e = bw(e), o();
    },
    reset(a = !0) {
      e = hs, a || (t = []), o();
    },
    recorded: () => t
  };
}
function Tw(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const c = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), Sw) : 0;
    a += c / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function Fc(e, t) {
  return Lt(e.subscribe, () => e.get().pages[t]);
}
function Ew(e) {
  return Lt(e.subscribe, e.get);
}
function Pw({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = j(() => kw(), [r]), a = Lt(o.subscribe, () => o.get().started), [s, i] = A(!0), [c, l] = A(/* @__PURE__ */ new Map()), [u, d] = A(!1), f = _(null), [g, b] = A("");
  D(() => {
    n && b(r);
  }, [n, r]);
  const y = g === r;
  D(() => {
    if (!e || !t || !y) return;
    const m = new AbortController();
    return e.stream(t, { signal: m.signal, onEvent: (w) => o.push(w) }).then(() => {
      m.signal.aborted || o.finish();
    }, () => {
    }), () => m.abort();
  }, [e, t, y, o]), D(() => {
    if (!a || !t) return;
    const m = hi();
    if (!m) return;
    const w = new AbortController();
    return m.fetchLayout(t, { signal: w.signal }).then(
      (v) => l(new Map(v.pages.map((S) => [S.page_idx, S]))),
      () => {
      }
    ), () => w.abort();
  }, [a, t]), D(() => () => {
    var m;
    return (m = f.current) == null ? void 0 : m.call(f);
  }, [o]);
  const h = L((m) => {
    var w;
    (w = f.current) == null || w.call(f), i(!0), d(!0), f.current = Tw(o, m, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: c, replaying: u, replay: h };
}
const xw = 58;
function Mw(e) {
  const [t, n] = A(null);
  return De(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect();
      n({ top: a.top + xw, left: a.left + a.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function Rw({ trace: e, shellEl: t, total: n }) {
  const r = Ew(e.store), o = Mw(t), [a, s] = A(0);
  if (D(() => {
    r.counts.terms && s((g) => g + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const g of Object.values(r.pages))
    for (const b of Object.values(g.items)) (b.status === "done" || b.status === "skipped" || b.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return go(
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
            /* @__PURE__ */ p("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ p("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ p("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ p("span", { style: { width: `${c}%` } }) }),
            /* @__PURE__ */ C("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              l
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
              /* @__PURE__ */ C(Q, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ p(eu, { size: 12, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ p(Q, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ p(Q, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ p(yt, { size: 13, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ p("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const Iw = 45, Aw = 0.9;
function Nw() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function _w(e, t = !0) {
  const n = [...e], r = !t || Nw() || typeof requestAnimationFrame != "function", [o, a] = A(r ? n.length : 0), s = _(e), i = _(o);
  return D(() => {
    e.startsWith([...s.current].slice(0, i.current).join("")) || (i.current = 0), s.current = e;
    const c = [...e].length;
    if (r) {
      i.current = c, a(c);
      return;
    }
    let l = 0, u = performance.now();
    const d = (f) => {
      const g = (f - u) / 1e3;
      u = f;
      const b = c - i.current, y = Math.max(Iw, b / Aw);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(y * g))), a(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : a(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const ps = {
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
function Lw(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function Cw({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = _w(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const a = e.draft.indexOf(n.after);
    return /* @__PURE__ */ C("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, a),
      /* @__PURE__ */ p("del", { children: n.before }),
      /* @__PURE__ */ p("ins", { children: n.after }),
      e.draft.slice(a + n.after.length),
      /* @__PURE__ */ p("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ C("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ p("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function $w({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ C("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ C("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ p("span", { children: "这一段的经历" }),
      /* @__PURE__ */ p(Q, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ p(yt, { size: 13, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ p("ol", { className: "reader-trace-timeline", children: e.history.map((o, a) => /* @__PURE__ */ C("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ p("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ p("span", { children: o.text })
    ] }, a)) })
  ] });
}
function Dw({ store: e, pageIdx: t }) {
  const n = Fc(e, t);
  if (!n) return null;
  const { done: r, active: o } = ww(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${vw[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ C("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ p("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ p("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ p("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function Ow({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (c - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ C("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && Lw(t) ? /* @__PURE__ */ p(Cw, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ p(Q, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${ps.skipped} · ${t.note}` : ps[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ p("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ p($w, { item: t, onClose: () => o(null) }) : null
  ] });
}
function Fw({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = Fc(e, o), [s, i] = A(null), c = _(e.get().fxSeq);
  if (D(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ C("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ p(Ow, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: l, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ p("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ p(Dw, { store: e, pageIdx: o })
  ] });
}
function zw() {
  const e = et(), t = j(() => {
    try {
      return Qe().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = Pw({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, c = j(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = j(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: tu,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: g }) => f === "source" && g ? /* @__PURE__ */ p(Fw, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return Ct(l), o && a ? /* @__PURE__ */ p(Rw, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const Bw = { id: "translation-trace", title: "翻译过程", Component: zw }, rr = [Ob, Bb, By, Jy, hw, pb, $y, Bw, kb];
function Fo(e = rr) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function Hw(e, t = rr) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function Uw(e) {
  const t = lt(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ p(Ee, { children: (e.tabs ?? Fo()).map(({ id: s, label: i, Icon: c, needsJob: l }) => {
    const u = n === s, d = l && r, f = u ? `收起${i}` : `打开${i}`;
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
        children: /* @__PURE__ */ p(c, { className: "reader-close-home-icon", ...Ie, "aria-hidden": !0 })
      },
      s
    );
  }) });
}
function jw(e) {
  const t = lt(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = Fo().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
    key: c,
    label: l,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === c,
    badge: r == null ? void 0 : r[c],
    onClick: () => a(c)
  }));
  return n ? /* @__PURE__ */ C("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ p("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: g, onClick: b }) => /* @__PURE__ */ C(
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
          /* @__PURE__ */ p(u, { size: 15, strokeWidth: 2.15, "aria-hidden": !0 }),
          /* @__PURE__ */ p("span", { className: "reader-assistant-dock-tab-label", children: l }),
          g ? /* @__PURE__ */ p("span", { className: "reader-assistant-dock-badge", children: g }) : null
        ]
      },
      c
    )) }),
    /* @__PURE__ */ p(
      "button",
      {
        type: "button",
        className: "reader-assistant-dock-close",
        "aria-label": "关闭阅读辅助面板",
        title: "关闭辅助面板",
        onClick: s,
        children: /* @__PURE__ */ p(yt, { size: 16, strokeWidth: 2.25, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function Ww(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function Kw(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function qw(e) {
  return e / 100 * window.innerHeight;
}
function Vw(e) {
  return e / 100 * window.innerWidth;
}
function Xw(e) {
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
  const [o, a] = Xw(n);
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
      r = Kw(t, o);
      break;
    }
    case "em": {
      r = Ww(t, o);
      break;
    }
    case "vh": {
      r = qw(o);
      break;
    }
    case "vw": {
      r = Vw(o);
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
function Gr(e) {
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
    let c = 0;
    if (a.minSize !== void 0) {
      const u = dn({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      c = Be(u / n * 100);
    }
    let l = 100;
    if (a.maxSize !== void 0) {
      const u = dn({
        groupSize: n,
        panelElement: o,
        styleProp: a.maxSize
      });
      l = Be(u / n * 100);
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
function Te(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function Zr(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? Jw : Yw
  );
}
function Jw(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function Yw(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function zc(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function Bc(e, t) {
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
function Gw({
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
    const { x: i, y: c } = Bc(r, s), l = e === "horizontal" ? i : c;
    l < a && (a = l, o = s);
  }
  return Te(o, "No rect found"), o;
}
let zn;
function Zw() {
  return zn === void 0 && (typeof matchMedia == "function" ? zn = !!matchMedia("(pointer:coarse)").matches : zn = !1), zn;
}
function Hc(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = Zr(
    n,
    Array.from(t.children).filter(zc).map((b) => ({ element: b }))
  ).map(({ element: b }) => b), s = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, g = [];
  {
    let b = -1;
    for (const y of a)
      y.hasAttribute("data-panel") && (b++, y.hasAttribute("data-disabled") || (d++, l === -1 && (l = b), u = b));
  }
  if (d > 1) {
    let b = -1;
    for (const y of a)
      if (y.hasAttribute("data-panel")) {
        b++;
        const h = r.find(
          (m) => m.element === y
        );
        if (h) {
          if (f) {
            const m = f.element.getBoundingClientRect(), w = y.getBoundingClientRect();
            let v;
            if (c) {
              const S = n === "horizontal" ? new DOMRect(
                m.right,
                m.top,
                0,
                m.height
              ) : new DOMRect(
                m.left,
                m.bottom,
                m.width,
                0
              ), k = n === "horizontal" ? new DOMRect(w.left, w.top, 0, w.height) : new DOMRect(w.left, w.top, w.width, 0);
              switch (g.length) {
                case 0: {
                  v = [
                    S,
                    k
                  ];
                  break;
                }
                case 1: {
                  const x = g[0], T = Gw({
                    orientation: n,
                    rects: [m, w],
                    targetRect: x.element.getBoundingClientRect()
                  });
                  v = [
                    x,
                    T === m ? k : S
                  ];
                  break;
                }
                default: {
                  v = g;
                  break;
                }
              }
            } else
              g.length ? v = g : v = [
                n === "horizontal" ? new DOMRect(
                  m.right,
                  w.top,
                  w.left - m.right,
                  w.height
                ) : new DOMRect(
                  w.left,
                  m.bottom,
                  w.width,
                  w.top - m.bottom
                )
              ];
            for (const S of v) {
              let k = "width" in S ? S : S.element.getBoundingClientRect();
              const x = Zw() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (k.width < x) {
                const R = x - k.width;
                k = new DOMRect(
                  k.x - R / 2,
                  k.y,
                  k.width + R,
                  k.height
                );
              }
              if (k.height < x) {
                const R = x - k.height;
                k = new DOMRect(
                  k.x,
                  k.y - R / 2,
                  k.width,
                  k.height + R
                );
              }
              const T = b <= l || b > u;
              !i && !T && s.push({
                group: e,
                groupSize: Xt({ group: e }),
                panels: [f, h],
                separator: "width" in S ? void 0 : S,
                rect: k
              }), i = !1;
            }
          }
          c = !1, f = h, g = [];
        }
      } else if (y.hasAttribute("data-separator")) {
        y.ariaDisabled !== null && (i = !0);
        const h = o.find(
          (m) => m.element === y
        );
        h ? g.push(h) : (f = void 0, g = []);
      } else
        c = !0;
  }
  return s;
}
var St;
class Uc {
  constructor() {
    ra(this, St, {});
  }
  addListener(t, n) {
    const r = Qt(this, St)[t];
    return r === void 0 ? Qt(this, St)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = Qt(this, St)[t];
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
    oa(this, St, {});
  }
  removeListener(t, n) {
    const r = Qt(this, St)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
St = new WeakMap();
let Kt = {
  cursorFlags: 0,
  state: "inactive"
};
const zo = new Uc();
function At() {
  return Kt;
}
function Qw(e) {
  return zo.addListener("change", e);
}
function ev(e) {
  const t = Kt, n = { ...Kt };
  n.cursorFlags = e, Kt = n, zo.emit("change", {
    prev: t,
    next: n
  });
}
function qt(e) {
  const t = Kt;
  Kt = e, zo.emit("change", {
    prev: t,
    next: e
  });
}
const tv = (e) => e, br = () => {
}, jc = 1, Wc = 2, Kc = 4, qc = 8, gs = 3, ys = 12;
let Bn;
function bs() {
  return Bn === void 0 && (Bn = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (Bn = !0)), Bn;
}
function nv({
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
        if (e && bs()) {
          const a = (e & jc) !== 0, s = (e & Wc) !== 0, i = (e & Kc) !== 0, c = (e & qc) !== 0;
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
    return bs() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const ws = /* @__PURE__ */ new WeakMap();
function Bo(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = ws.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = At();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = nv({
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
  ws.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let st = /* @__PURE__ */ new Map();
const Vc = new Uc();
function rv(e) {
  st = new Map(st), st.delete(e);
}
function vs(e, t) {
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
function Ho(e, t) {
  return Vc.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function gt(e, t, n) {
  const r = st.get(e);
  st = new Map(st), st.set(e, t), Vc.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function Xc(e) {
  const t = At();
  let n = !1;
  switch (t.state) {
    case "active":
      qt({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (Bo(e), n = !0, t.hitRegions.forEach((r) => {
        const o = Tt(r.group.id, !0);
        gt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Ss(e) {
  e.defaultPrevented || Xc(e.currentTarget);
}
function ov(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = Bc(n, a.rect);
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
function av(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function sv(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: Es(e),
    b: Es(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Te(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: Ts(ks(n.a)),
    b: Ts(ks(n.b))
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
const iv = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function cv(e) {
  const t = getComputedStyle(Jc(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function lv(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || cv(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || iv.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function ks(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Te(n, "Missing node"), lv(n)) return n;
  }
  return null;
}
function Ts(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function Es(e) {
  const t = [];
  for (; e; )
    t.push(e), e = Jc(e);
  return t;
}
function Jc(e) {
  const { parentNode: t } = e;
  return av(t) ? t.host : t;
}
function uv(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function dv({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!zc(n) || n.contains(e) || e.contains(n))
    return !0;
  if (sv(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (uv(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function Uo(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const a = Hc(o), s = ov(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && dv({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function fv(e, t) {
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
    minSize: c = 0
  } = t;
  if (s && !e)
    return n;
  if (at(r, c) < 0)
    if (a) {
      const l = (o + c) / 2;
      at(r, l) < 0 ? r = o : r = c;
    } else
      r = c;
  return r = Math.min(i, r), r = Be(r), r;
}
function kn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: a
}) {
  if ($e(e, 0))
    return t;
  const s = a === "imperative-api", i = Object.values(t), c = Object.values(o), l = [...i], [u, d] = r;
  Te(u != null, "Invalid first pivot index"), Te(d != null, "Invalid second pivot index");
  let f = 0;
  switch (a) {
    case "keyboard": {
      {
        const y = e < 0 ? d : u, h = n[y];
        Te(
          h,
          `Panel constraints not found for index ${y}`
        );
        const {
          collapsedSize: m = 0,
          collapsible: w,
          minSize: v = 0
        } = h;
        if (w) {
          const S = i[y];
          if (Te(
            S != null,
            `Previous layout not found for panel index ${y}`
          ), $e(S, m)) {
            const k = v - S;
            at(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      {
        const y = e < 0 ? u : d, h = n[y];
        Te(
          h,
          `No panel constraints found for index ${y}`
        );
        const {
          collapsedSize: m = 0,
          collapsible: w,
          minSize: v = 0
        } = h;
        if (w) {
          const S = i[y];
          if (Te(
            S != null,
            `Previous layout not found for panel index ${y}`
          ), $e(S, v)) {
            const k = S - m;
            at(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      break;
    }
    default: {
      const y = e < 0 ? d : u, h = n[y];
      Te(
        h,
        `Panel constraints not found for index ${y}`
      );
      const m = i[y], { collapsible: w, collapsedSize: v, minSize: S } = h;
      if (w && at(m, S) < 0)
        if (e > 0) {
          const k = S - v, x = k / 2, T = m + e;
          at(T, S) < 0 && (e = at(e, x) <= 0 ? 0 : k);
        } else {
          const k = S - v, x = 100 - k / 2, T = m - e;
          at(T, S) < 0 && (e = at(100 + e, x) > 0 ? 0 : -k);
        }
      break;
    }
  }
  {
    const y = e < 0 ? 1 : -1;
    let h = e < 0 ? d : u, m = 0;
    for (; ; ) {
      const v = i[h];
      Te(
        v != null,
        `Previous layout not found for panel index ${h}`
      );
      const S = Ut({
        overrideDisabledPanels: s,
        panelConstraints: n[h],
        prevSize: v,
        size: 100
      }) - v;
      if (m += S, h += y, h < 0 || h >= n.length)
        break;
    }
    const w = Math.min(Math.abs(e), Math.abs(m));
    e = e < 0 ? 0 - w : w;
  }
  {
    let y = e < 0 ? u : d;
    for (; y >= 0 && y < n.length; ) {
      const h = Math.abs(e) - Math.abs(f), m = i[y];
      Te(
        m != null,
        `Previous layout not found for panel index ${y}`
      );
      const w = m - h, v = Ut({
        overrideDisabledPanels: s,
        panelConstraints: n[y],
        prevSize: m,
        size: w
      });
      if (!$e(m, v) && (f += m - v, l[y] = v, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? y-- : y++;
    }
  }
  if (fv(c, l))
    return o;
  {
    const y = e < 0 ? d : u, h = i[y];
    Te(
      h != null,
      `Previous layout not found for panel index ${y}`
    );
    const m = h + f, w = Ut({
      overrideDisabledPanels: s,
      panelConstraints: n[y],
      prevSize: h,
      size: m
    });
    if (l[y] = w, !$e(w, m)) {
      let v = m - w, S = e < 0 ? d : u;
      for (; S >= 0 && S < n.length; ) {
        const k = l[S];
        Te(
          k != null,
          `Previous layout not found for panel index ${S}`
        );
        const x = k + v, T = Ut({
          overrideDisabledPanels: s,
          panelConstraints: n[S],
          prevSize: k,
          size: x
        });
        if ($e(k, T) || (v -= T - k, l[S] = T), $e(v, 0))
          break;
        e > 0 ? S-- : S++;
      }
    }
  }
  const g = Object.values(l).reduce(
    (y, h) => h + y,
    0
  );
  if (!$e(g, 100, 0.1))
    return o;
  const b = Object.keys(o);
  return l.reduce((y, h, m) => (y[b[m]] = h, y), {});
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
    (i, c) => i + c,
    0
  );
  if (r.length !== t.length)
    throw Error(
      `Invalid ${t.length} panel layout: ${r.map((i) => `${i}%`).join(", ")}`
    );
  if (!$e(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      Te(c != null, `No layout data found for index ${i}`);
      const l = 100 / o * c;
      r[i] = l;
    }
  let a = 0;
  for (let i = 0; i < t.length; i++) {
    const c = n[i];
    Te(c != null, `No layout data found for index ${i}`);
    const l = r[i];
    Te(l != null, `No layout data found for index ${i}`);
    const u = Ut({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: c,
      size: l
    });
    l != u && (a += l - u, r[i] = u);
  }
  if (!$e(a, 0))
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      Te(c != null, `No layout data found for index ${i}`);
      const l = c + a, u = Ut({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: c,
        size: l
      });
      if (c !== u && (a -= u - c, r[i] = u, $e(a, 0)))
        break;
    }
  const s = Object.keys(e);
  return r.reduce((i, c, l) => (i[s[l]] = c, i), {});
}
function Yc({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const c = $t();
    for (const [
      l,
      {
        defaultLayoutDeferred: u,
        derivedPanelConstraints: d,
        layout: f,
        groupSize: g,
        separatorToPanels: b
      }
    ] of c)
      if (l.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: l,
          groupSize: g,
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
    const f = a(), g = l.findIndex((h) => h.id === t), b = g === 0, y = g === l.length - 1;
    if (y && c < f && (b || l.slice(0, g).every((h, m) => {
      const w = d[m];
      return (w == null ? void 0 : w.collapsible) && $e(w.collapsedSize, u[w.panelId]);
    }))) {
      const h = l.slice(0, g).reduce((m, w) => m + u[w.id], 0);
      return {
        ...u,
        [t]: Be(100 - h)
      };
    }
    return kn({
      delta: y ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: y ? [g - 1, g] : [g, g + 1],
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
      groupSize: g,
      layout: b,
      separatorToPanels: y
    } = n(), h = s({
      nextSize: c,
      panels: f.panels,
      prevLayout: b,
      derivedPanelConstraints: d
    }), m = _t({
      layout: h,
      panelConstraints: d
    });
    Nt(b, m) || gt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: g,
      layout: m,
      separatorToPanels: y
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
        let g = d.expandToSize ?? u;
        g === 0 && (g = 1), i(g);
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
      return c && $e(l, u);
    },
    resize: (c) => {
      const { group: l } = n(), { element: u } = o(), d = Xt({ group: l }), f = dn({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), g = Be(f / d * 100);
      i(g);
    }
  };
}
function Ps(e) {
  if (e.defaultPrevented)
    return;
  const t = $t();
  Uo(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = Yc({
          groupId: n.group.id,
          panelId: r.id
        });
        a && o !== void 0 && (a.resize(o), e.preventDefault());
      }
    }
  });
}
function Un(e) {
  const t = $t();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function Gc({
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
        separatorToPanels: c
      } = t(), l = _t({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (Nt(i, l) || gt(a, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: s,
        layout: l,
        separatorToPanels: c
      }), l);
    }
  };
}
function xt(e, t) {
  const n = Un(e), r = Tt(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  Te(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  Te(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = Gc({ groupId: n.id }).getLayout(), c = kn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: s,
    prevLayout: i,
    trigger: "keyboard"
  }), l = _t({
    layout: c,
    panelConstraints: r.derivedPanelConstraints
  });
  Nt(i, l) || gt(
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
function xs(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = Un(t);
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
        const r = Un(t), o = Tt(r.id, !0), { derivedPanelConstraints: a, layout: s, separatorToPanels: i } = o, c = r.separators.find(
          (f) => f.element === t
        );
        Te(c, "Matching separator not found");
        const l = i.get(c);
        Te(l, "Matching panels not found");
        const u = l[0], d = a.find(
          (f) => f.panelId === u.id
        );
        if (Te(d, "Panel metadata not found"), d.collapsible) {
          const f = s[u.id], g = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          xt(t, g - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = Un(t).separators.map(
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
function Ms(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = $t(), n = Uo(e, t), r = /* @__PURE__ */ new Map();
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
function Zc({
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
    const { group: u, groupSize: d } = l, { orientation: f, panels: g } = u, { disableCursor: b } = u.mutableState;
    let y = 0;
    a ? f === "horizontal" ? y = (t.clientX - a.x) / d * 100 : y = (t.clientY - a.y) / d * 100 : f === "horizontal" ? y = t.clientX < 0 ? -100 : 100 : y = t.clientY < 0 ? -100 : 100;
    const h = r.get(u), m = o.get(u);
    if (!h || !m)
      return;
    const {
      defaultLayoutDeferred: w,
      derivedPanelConstraints: v,
      groupSize: S,
      layout: k,
      separatorToPanels: x
    } = m;
    if (v && k && x) {
      const T = kn({
        delta: y,
        initialLayout: h,
        panelConstraints: v,
        pivotIndices: l.panels.map((R) => g.indexOf(R)),
        prevLayout: k,
        trigger: "mouse-or-touch"
      });
      if (Nt(T, k)) {
        if (y !== 0 && !b)
          switch (f) {
            case "horizontal": {
              i |= y < 0 ? jc : Wc;
              break;
            }
            case "vertical": {
              i |= y < 0 ? Kc : qc;
              break;
            }
          }
      } else
        gt(l.group, {
          defaultLayoutDeferred: w,
          derivedPanelConstraints: v,
          groupSize: S,
          layout: T,
          separatorToPanels: x
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= s & gs : c |= i & gs, t.movementY === 0 ? c |= s & ys : c |= i & ys, ev(c), Bo(e);
}
function Rs(e) {
  const t = $t(), n = At();
  switch (n.state) {
    case "active":
      Zc({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function Is(e) {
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
      Zc({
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
      const a = Uo(e, n);
      a.length === 0 ? t.state !== "inactive" && qt({
        cursorFlags: 0,
        state: "inactive"
      }) : qt({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), Bo(e.currentTarget);
      break;
    }
  }
}
function As(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (At().state) {
      case "hover":
        qt({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function Ns(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || Xc(e.currentTarget) && e.preventDefault();
}
function _s(e) {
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
function hv(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((c) => c.element === t);
  if (!r || !r.onResize)
    return;
  const o = Xt({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: Be(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function mv(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function pv({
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
        const g = f / 100 * n, b = Be(
          g / t * 100
        );
        i.set(d.id, b), o += b;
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
      u[d] = Be(
        f / a * l
      );
    }
  else {
    const d = Be(
      l / c.length
    );
    for (const f of c)
      u[f] = d;
  }
  return u;
}
function gv(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const zt = /* @__PURE__ */ new Map();
function yv(e) {
  let t = !0;
  Te(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((b) => {
    for (const y of b) {
      const { borderBoxSize: h, target: m } = y;
      if (m === e.element) {
        if (t) {
          const w = Xt({ group: e });
          if (w === 0)
            return;
          const v = Tt(e.id);
          if (!v)
            return;
          const S = Gr(e), k = v.defaultLayoutDeferred ? _s(S) : v.layout, x = pv({
            group: e,
            nextGroupSize: w,
            prevGroupSize: v.groupSize,
            prevLayout: k
          }), T = _t({
            layout: x,
            panelConstraints: S
          });
          if (!v.defaultLayoutDeferred && Nt(v.layout, T) && mv(
            v.derivedPanelConstraints,
            S
          ) && v.groupSize === w)
            return;
          gt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: S,
            groupSize: w,
            layout: T,
            separatorToPanels: v.separatorToPanels
          });
        }
      } else
        hv(e, m, h);
    }
  });
  a.observe(e.element), e.panels.forEach((b) => {
    Te(
      !r.has(b.id),
      `Panel ids must be unique; id "${b.id}" was used more than once`
    ), r.add(b.id), b.onResize && a.observe(b.element);
  });
  const s = Xt({ group: e }), i = Gr(e), c = e.panels.map(({ id: b }) => b).join(",");
  let l = e.mutableState.defaultLayout;
  l && (gv(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? _s(i), d = _t({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  zt.set(
    f,
    (zt.get(f) ?? 0) + 1
  );
  const g = /* @__PURE__ */ new Map();
  return Hc(e).forEach((b) => {
    b.separator && g.set(b.separator, b.panels);
  }), gt(e, {
    defaultLayoutDeferred: s === 0,
    derivedPanelConstraints: i,
    groupSize: s,
    layout: d,
    separatorToPanels: g
  }), e.separators.forEach((b) => {
    Te(
      !o.has(b.id),
      `Separator ids must be unique; id "${b.id}" was used more than once`
    ), o.add(b.id), b.element.addEventListener("keydown", xs);
  }), zt.get(f) === 1 && (f.addEventListener("contextmenu", Ss, !0), f.addEventListener("dblclick", Ps, !0), f.addEventListener("pointerdown", Ms, !0), f.addEventListener("pointerleave", Rs), f.addEventListener("pointermove", Is), f.addEventListener("pointerout", As), f.addEventListener("pointerup", Ns, !0)), function() {
    t = !1, zt.set(
      f,
      Math.max(0, (zt.get(f) ?? 0) - 1)
    ), rv(e), e.separators.forEach((b) => {
      b.element.removeEventListener("keydown", xs);
    }), zt.get(f) || (f.removeEventListener(
      "contextmenu",
      Ss,
      !0
    ), f.removeEventListener(
      "dblclick",
      Ps,
      !0
    ), f.removeEventListener(
      "pointerdown",
      Ms,
      !0
    ), f.removeEventListener("pointerleave", Rs), f.removeEventListener("pointermove", Is), f.removeEventListener("pointerout", As), f.removeEventListener("pointerup", Ns, !0)), a.disconnect();
  };
}
function bv() {
  const [e, t] = A({}), n = L(() => t({}), []);
  return [e, n];
}
function jo(e) {
  const t = Ys();
  return `${e ?? t}`;
}
const Dt = typeof window < "u" ? De : D;
function gn(e) {
  const t = _(e);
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
function Wo(...e) {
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
function Ko(e) {
  const t = _({ ...e });
  return Dt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const Qc = Yt(null);
function wv(e, t) {
  const n = _({
    getLayout: () => ({}),
    setLayout: tv
  });
  oo(t, () => n.current, []), Dt(() => {
    Object.assign(
      n.current,
      Gc({ groupId: e })
    );
  });
}
function el({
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
  ...g
}) {
  const b = _({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), y = gn((P) => {
    Nt(b.current.onLayoutChange, P) || (b.current.onLayoutChange = P, c == null || c(P));
  }), h = gn(
    (P, E) => {
      Nt(b.current.onLayoutChanged, P) || (b.current.onLayoutChanged = P, l == null || l(P, { isUserInteraction: E }));
    }
  ), m = jo(i), w = _(null), [v, S] = bv(), k = _({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), x = Wo(w, a);
  wv(m, s);
  const T = gn(
    (P, E) => {
      const I = At(), O = vs(P), N = Tt(P);
      if (N) {
        let $ = !1;
        switch (I.state) {
          case "active": {
            $ = I.hitRegions.some(
              (K) => K.group === O
            );
            break;
          }
        }
        return {
          flexGrow: N.layout[E] ?? 1,
          pointerEvents: $ ? "none" : void 0
        };
      }
      if (n != null && n[E])
        return {
          flexGrow: n == null ? void 0 : n[E]
        };
    }
  ), R = Ko({
    defaultLayout: n,
    disableCursor: r
  }), M = j(
    () => ({
      get disableCursor() {
        return !!R.disableCursor;
      },
      getPanelStyles: T,
      id: m,
      orientation: u,
      registerPanel: (P) => {
        const E = k.current;
        return E.panels = Zr(u, [
          ...E.panels,
          P
        ]), S(), () => {
          E.panels = E.panels.filter(
            (I) => I !== P
          ), S();
        };
      },
      registerSeparator: (P) => {
        const E = k.current;
        return E.separators = Zr(u, [
          ...E.separators,
          P
        ]), S(), () => {
          E.separators = E.separators.filter(
            (I) => I !== P
          ), S();
        };
      },
      updatePanelProps: (P, { disabled: E }) => {
        const I = k.current.panels.find(
          ($) => $.id === P
        );
        I && (I.panelConstraints.disabled = E);
        const O = vs(m), N = Tt(m);
        O && N && gt(O, {
          ...N,
          derivedPanelConstraints: Gr(O)
        });
      },
      updateSeparatorProps: (P, {
        disabled: E,
        disableDoubleClick: I
      }) => {
        const O = k.current.separators.find(
          (N) => N.id === P
        );
        O && (O.disabled = E, O.disableDoubleClick = I);
      }
    }),
    [T, m, S, u, R]
  ), F = _(null);
  return Dt(() => {
    const P = w.current;
    if (P === null)
      return;
    const E = k.current;
    let I;
    if (R.defaultLayout !== void 0 && Object.keys(R.defaultLayout).length === E.panels.length) {
      I = {};
      for (const ce of E.panels) {
        const ie = R.defaultLayout[ce.id];
        ie !== void 0 && (I[ce.id] = ie);
      }
    }
    const O = {
      disabled: !!o,
      element: P,
      id: m,
      mutableState: {
        defaultLayout: I,
        disableCursor: !!R.disableCursor,
        expandedPanelSizes: k.current.lastExpandedPanelSizes,
        layouts: k.current.layouts
      },
      orientation: u,
      panels: E.panels,
      resizeTargetMinimumSize: E.resizeTargetMinimumSize,
      separators: E.separators
    };
    F.current = O;
    const N = yv(O), { defaultLayoutDeferred: $, derivedPanelConstraints: K, layout: W } = Tt(O.id, !0);
    !$ && K.length > 0 && (y(W), h(W, !1));
    const V = Ho(m, (ce) => {
      const { defaultLayoutDeferred: ie, derivedPanelConstraints: X, layout: de } = ce.next;
      if (ie || X.length === 0)
        return;
      const Z = O.panels.map(({ id: Y }) => Y).join(",");
      O.mutableState.layouts[Z] = de, X.forEach((Y) => {
        if (Y.collapsible) {
          const { layout: re } = ce.prev ?? {};
          if (re) {
            const te = $e(
              Y.collapsedSize,
              de[Y.panelId]
            ), ae = $e(
              Y.collapsedSize,
              re[Y.panelId]
            );
            te && !ae && (O.mutableState.expandedPanelSizes[Y.panelId] = re[Y.panelId]);
          }
        }
      });
      const J = At().state !== "active";
      y(de), J && h(de, ce.isUserInteraction);
    });
    return () => {
      F.current = null, N(), V();
    };
  }, [
    o,
    m,
    h,
    y,
    u,
    v,
    R
  ]), D(() => {
    const P = F.current;
    P && (P.mutableState.defaultLayout = n, P.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ p(Qc.Provider, { value: M, children: /* @__PURE__ */ p(
    "div",
    {
      ...g,
      className: t,
      "data-group": !0,
      "data-testid": m,
      id: m,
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
el.displayName = "Group";
function qo() {
  const e = Et(Qc);
  return Te(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function vv(e, t) {
  const { id: n } = qo(), r = _({
    collapse: br,
    expand: br,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: br
  });
  oo(t, () => r.current, []), Dt(() => {
    Object.assign(
      r.current,
      Yc({ groupId: n, panelId: e })
    );
  });
}
function Qr({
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
  style: g,
  ...b
}) {
  const y = !!c, h = jo(c), m = Ko({
    disabled: a
  }), w = _(null), v = Wo(w, s), {
    getPanelStyles: S,
    id: k,
    orientation: x,
    registerPanel: T,
    updatePanelProps: R
  } = qo(), M = d !== null, F = gn(
    (O, N, $) => {
      d == null || d(O, c, $);
    }
  );
  Dt(() => {
    const O = w.current;
    if (O !== null) {
      const N = {
        element: O,
        id: h,
        idIsStable: y,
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
          disabled: m.disabled,
          maxSize: l,
          minSize: u
        }
      };
      return T(N);
    }
  }, [
    i,
    n,
    r,
    o,
    M,
    h,
    y,
    l,
    u,
    F,
    T,
    m
  ]), D(() => {
    R(h, { disabled: a });
  }, [a, h, R]), vv(h, f);
  const P = () => {
    const O = S(k, h);
    if (O)
      return JSON.stringify(O);
  }, E = Lt(
    (O) => Ho(k, O),
    P,
    P
  );
  let I;
  return E ? I = JSON.parse(E) : o !== void 0 ? I = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : I = { flexGrow: 1 }, /* @__PURE__ */ p(
    "div",
    {
      ...b,
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": h,
      id: h,
      ref: v,
      style: {
        ...Sv,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...I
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
            ...g,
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
Qr.displayName = "Panel";
const Sv = {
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
function kv({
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
    a = _t({
      layout: kn({
        delta: l - s,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = _t({
      layout: kn({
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
function tl({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const c = jo(a), l = Ko({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = A({}), [f, g] = A("inactive"), [b, y] = A(!1), h = _(null), m = Wo(h, o), {
    disableCursor: w,
    id: v,
    orientation: S,
    registerSeparator: k,
    updateSeparatorProps: x
  } = qo(), T = S === "horizontal" ? "vertical" : "horizontal";
  Dt(() => {
    const F = h.current;
    if (F !== null) {
      const P = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: F,
        id: c
      }, E = k(P), I = Qw(
        (N) => {
          g(
            N.next.state !== "inactive" && N.next.hitRegions.some(
              ($) => $.separator === P
            ) ? N.next.state : "inactive"
          );
        }
      ), O = Ho(
        v,
        (N) => {
          const { derivedPanelConstraints: $, layout: K, separatorToPanels: W } = N.next, V = W.get(P);
          if (V) {
            const ce = V[0], ie = V.indexOf(ce);
            d(
              kv({
                layout: K,
                panelConstraints: $,
                panelId: ce.id,
                panelIndex: ie
              })
            );
          }
        }
      );
      return () => {
        I(), O(), E();
      };
    }
  }, [v, c, k, l]), D(() => {
    x(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, x]);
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
  return /* @__PURE__ */ p(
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
      ref: m,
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
tl.displayName = "Separator";
const Vo = 30, Xo = 65, Tn = 50, Tv = 100 - Xo, Ev = 100 - Vo;
function Pv(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(Xo, Math.max(Vo, t)) : Tn;
}
function Jo(e) {
  return 100 - e;
}
function Bt(e) {
  return `${e}%`;
}
const Yo = "reader-document", En = "reader-assistant", nl = "retainpdf.reader.ai-split-layout.v1", xv = {
  [Yo]: Jo(Tn),
  [En]: Tn
};
function Go(e) {
  const t = Pv(e == null ? void 0 : e[En]);
  return {
    [Yo]: Jo(t),
    [En]: t
  };
}
function Mv() {
  try {
    const e = JSON.parse(localStorage.getItem(nl) || "null");
    return Go(e);
  } catch {
    return xv;
  }
}
function Rv(e) {
  try {
    localStorage.setItem(nl, JSON.stringify(Go(e)));
  } catch {
  }
}
function wr(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = Go(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[En]}vw`
  );
}
function Iv() {
  const e = _(null), [t] = A(Mv);
  De(() => {
    const o = e.current;
    return wr(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = L((o) => {
    wr(e.current, o);
  }, []), r = L((o, a) => {
    wr(e.current, o), a.isUserInteraction && Rv(o);
  }, []);
  return /* @__PURE__ */ C(
    el,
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
          Qr,
          {
            id: Yo,
            defaultSize: Bt(Jo(Tn)),
            minSize: Bt(Tv),
            maxSize: Bt(Ev)
          }
        ),
        /* @__PURE__ */ p(
          tl,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ p("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ p(
          Qr,
          {
            id: En,
            defaultSize: Bt(Tn),
            minSize: Bt(Vo),
            maxSize: Bt(Xo)
          }
        )
      ]
    }
  );
}
function Av({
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
    n ? /* @__PURE__ */ p(Q, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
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
function Nv({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ p(Av, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ C(Ee, { children: [
    e ? /* @__PURE__ */ p("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ C("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ p("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ p("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ p(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ C("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ p("span", { className: "reader-react-error-text", children: n }),
      s ? /* @__PURE__ */ p(Q, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: s, children: "重试" }) : null
    ] }) : null
  ] });
}
function _v(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Lv() {
  const [e, t] = A(!1), n = Ys(), r = _(null), o = Io(), a = j(() => [...Zf, ...Hp(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || _v(i.target)) return;
      const c = i.key;
      if (c === "?" || c === "h" || c === "H" || c === "/") {
        if (c === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((l) => !l);
      }
    };
    return window.addEventListener("keydown", s), () => window.removeEventListener("keydown", s);
  }, []), /* @__PURE__ */ C("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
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
        children: /* @__PURE__ */ p(nu, { ...Ie, "aria-hidden": !0 })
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
          /* @__PURE__ */ p("div", { className: "reader-react-shortcuts-body", children: a.map((s) => /* @__PURE__ */ C("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ p("h3", { children: s.title }),
            /* @__PURE__ */ p("ul", { children: s.items.map((i) => /* @__PURE__ */ C("li", { children: [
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
const Cv = ["source", "sideBySide", "translated"], $v = { source: "", translated: "", sideBySide: "" };
function Dv(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = jn(e.sourceUrl), n = jn(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return wu({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function Ov(e) {
  const [t, n] = A(() => /* @__PURE__ */ new Set()), r = j(
    () => e ? Dv(e) : $v,
    [e]
  ), o = j(
    () => Cv.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = L(async (s) => {
    if (!e) return;
    const i = jn(r[s]);
    if (!(!i || t.has(s)))
      try {
        const c = e.jobId ? bu(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await vu(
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
        Su(l), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const Fv = {
  source: ei,
  sideBySide: uo,
  translated: ti
}, zv = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function Bv(e) {
  const t = lt(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = Ov(n), i = _(null);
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
      /* @__PURE__ */ p(ru, { ...Ie, "aria-hidden": !0 }),
      /* @__PURE__ */ p("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ p("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((c) => {
      const l = Pl[c], u = jn(r[c]), d = a.has(c), f = !!u && !d, g = f ? "" : xl(c, r), b = Fv[c];
      return /* @__PURE__ */ C(
        "button",
        {
          type: "button",
          id: `reader-download-${c}`,
          className: `reader-download-action${d ? " is-busy" : ""}`,
          disabled: !f,
          "aria-label": f ? `下载${l.label}` : g,
          onClick: () => {
            i.current && (i.current.open = !1), s(c);
          },
          children: [
            /* @__PURE__ */ p(b, { ...Ie, "aria-hidden": !0 }),
            /* @__PURE__ */ C("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ C("span", { className: "reader-download-action-label", children: [
                zv[c],
                " PDF"
              ] }),
              g ? /* @__PURE__ */ p("span", { className: "reader-download-action-reason", children: g }) : null
            ] })
          ]
        },
        c
      );
    }) })
  ] });
}
const Hv = "retainpdf:reader:bookmarks:v1:", Uv = 200;
function Zo() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function rl(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Hv}${t}` : "";
}
function jv(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function yn(e, t = Zo()) {
  const n = rl(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = jv(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const eo = /* @__PURE__ */ new Set();
function Wv(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return eo.add(n), () => {
    eo.delete(n);
  };
}
function to(e, t, n) {
  const r = rl(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, Uv);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...eo]) a(e);
  return o;
}
function Kv(e, t, n = "", { storage: r = Zo(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = yn(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? to(e, a.filter((i) => i.page !== s), r) : to(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function qv(e, t, n = Zo()) {
  return to(e, yn(e, n).filter((r) => r.page !== t), n);
}
function Vv(e, t) {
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
function ol(e, t) {
  const [n, r] = A(() => yn(e));
  D(() => (r(yn(e)), Wv(e, () => r(yn(e)))), [e]);
  const o = L((s) => {
    r(Kv(e, s, Vv(t, s)));
  }, [e, t]), a = L((s) => r(qv(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
function Xv({ filled: e }) {
  return /* @__PURE__ */ p(ou, { ...Ie, fill: e ? "currentColor" : "none", "aria-hidden": !0 });
}
function Jv({ scope: e, currentPage: t, numPages: n, regions: r }) {
  const { bookmarks: o, toggle: a } = ol(e, r);
  if (!e || n <= 0) return null;
  const s = Math.min(Math.max(t, 1), n), i = o.some((c) => c.page === s);
  return /* @__PURE__ */ p("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ p(
    "button",
    {
      type: "button",
      className: `reader-react-hud-btn reader-bookmark-mark${i ? " is-marked" : ""}`,
      "aria-pressed": i,
      "aria-label": i ? `取消第 ${s} 页的书签` : `给第 ${s} 页加书签`,
      title: i ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => a(s),
      children: /* @__PURE__ */ p(Xv, { filled: i })
    }
  ) });
}
function Yv(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function Gv(e) {
  var k;
  const t = lt(), n = Qn(), { mode: r = "compare", modeControls: o } = e, a = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? xn, s = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, c = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, l = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = (k = e.book) != null && k.on ? e.book : null, d = u ? Math.round(u.zoom * 100) : xd(a), f = u ? u.zoom > 0.86 : a > xi + 1e-3, g = u ? u.zoom < 3.99 : a < Jn - 1e-3, b = Ht(r, jt()), y = u ? "恢复整本刚好放下" : b >= Jn ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", [h, m] = A(!1), [w, v] = A(`${i}`);
  D(() => {
    h || v(`${Math.min(Math.max(i, 1), Math.max(c, 1))}`);
  }, [i, c, h]);
  const S = () => {
    if (m(!1), !l || c <= 0)
      return;
    const x = Number(`${w}`.trim());
    l(Fi(x, c));
  };
  return /* @__PURE__ */ C("footer", { className: "reader-bottombar", "data-reader-hud": "true", "data-reader-book-open": u ? "true" : void 0, children: [
    /* @__PURE__ */ C("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ p(
        Jv,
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
      o ? /* @__PURE__ */ p("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ C("div", { className: "reader-react-hud-group", "aria-label": "页码", children: [
        u ? /* @__PURE__ */ p(Q, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: "往前翻（←）", disabled: i <= 1, onClick: () => u.onTurn(-1), children: /* @__PURE__ */ p(io, { ...Ie, "aria-hidden": !0 }) }) : null,
        h ? /* @__PURE__ */ C(
          "form",
          {
            className: "reader-react-hud-page-form",
            onSubmit: (x) => {
              x.preventDefault(), S();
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
                  value: w,
                  autoFocus: !0,
                  onChange: (x) => v(x.target.value.replace(/[^\d]/g, "")),
                  onBlur: S,
                  onKeyDown: (x) => {
                    x.key === "Escape" && (x.preventDefault(), m(!1), v(`${i}`));
                  }
                }
              ),
              /* @__PURE__ */ C("span", { className: "reader-react-hud-page-suffix", children: [
                "/ ",
                c || "—"
              ] })
            ]
          }
        ) : /* @__PURE__ */ p(
          "button",
          {
            type: "button",
            className: "reader-react-hud-page reader-react-hud-page-btn",
            "aria-label": c > 0 ? `跳转页码，当前第 ${i} 页，共 ${c} 页` : "页码",
            title: c > 0 ? "点击输入页码跳转" : void 0,
            disabled: !l || c <= 0,
            onClick: () => {
              !l || c <= 0 || (v(`${i}`), m(!0));
            },
            children: c > 0 ? `${Math.min(i, c)}${u && u.pageTo > i ? `–${u.pageTo}` : ""} / ${c}` : "—"
          }
        ),
        u ? /* @__PURE__ */ p(Q, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: "往后翻（→）", disabled: u.pageTo >= c, onClick: () => u.onTurn(1), children: /* @__PURE__ */ p(mo, { ...Ie, "aria-hidden": !0 }) }) : null
      ] }),
      u == null ? void 0 : u.tray,
      e.searchSlot ? /* @__PURE__ */ p("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      t != null && t.toggleDocDark || e.spread || e.book ? /* @__PURE__ */ C("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
        e.spread ? /* @__PURE__ */ p(
          Q,
          {
            className: "reader-react-hud-btn reader-react-hud-spread",
            "aria-pressed": e.spread.on && e.spread.available && !u ? "true" : "false",
            "aria-label": "双页",
            title: u ? "双页：换回上下滚，一行放两页（S）" : Yv(e.spread),
            disabled: !e.spread.available,
            onClick: e.spread.onToggle,
            children: /* @__PURE__ */ p(uo, { ...Ie, "aria-hidden": !0 })
          }
        ) : null,
        e.book ? /* @__PURE__ */ p(
          Q,
          {
            className: "reader-react-hud-btn reader-react-hud-book",
            "aria-pressed": u ? "true" : "false",
            "aria-label": "书本",
            title: e.book.available ? u ? "书本：开着，再点一下换回上下滚" : "书本：摊开的书，抓着页角翻" : "书本：对照已经是两栏，切到原文或译文再用",
            disabled: !e.book.available,
            onClick: e.book.onToggle,
            children: /* @__PURE__ */ p(au, { ...Ie, "aria-hidden": !0 })
          }
        ) : null,
        t != null && t.toggleDocDark ? /* @__PURE__ */ p(
          Q,
          {
            className: "reader-react-hud-btn reader-react-hud-doc-dark",
            "aria-pressed": t.docDark ? "true" : "false",
            "aria-label": t.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
            title: u ? "深色文档：书本里还不能用" : t.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
            disabled: !!u,
            onClick: t.toggleDocDark,
            children: /* @__PURE__ */ p(su, { ...Ie, "aria-hidden": !0 })
          }
        ) : null
      ] }) : null,
      /* @__PURE__ */ C("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
        /* @__PURE__ */ p(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "缩小",
            disabled: !f,
            onClick: () => u ? u.onZoom(-1) : s(vn(a, -1)),
            children: /* @__PURE__ */ p(si, { ...Ie, "aria-hidden": !0 })
          }
        ),
        /* @__PURE__ */ C(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn reader-react-hud-zoom-label",
            "aria-label": `${d}%，点击${y}`,
            title: y,
            onClick: () => u ? u.onZoomReset() : s(b),
            children: [
              d,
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
            disabled: !g,
            onClick: () => u ? u.onZoom(1) : s(vn(a, 1)),
            children: /* @__PURE__ */ p(ii, { ...Ie, "aria-hidden": !0 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ C("div", { className: "reader-bottombar-end", children: [
      e.toolsSlot,
      /* @__PURE__ */ p("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", children: /* @__PURE__ */ p(Lv, {}) })
    ] })
  ] });
}
function Ls(e) {
  var t, n;
  return Ni(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function Zv(e) {
  const [t, n] = A(() => ({
    scope: e,
    panel: Ls(He(e))
  }));
  D(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Ls(He(e))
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
const no = "download-toast";
function Qv({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const a = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ C("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ C("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ p("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ p("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ p("div", { className: "download-toast-track", children: /* @__PURE__ */ p("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${a}%` } }) }),
    /* @__PURE__ */ p("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function e0(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: a = NaN,
    tone: s = "progress"
  } = e;
  if (!t) {
    xr.dismiss(no);
    return;
  }
  xr.custom(
    () => /* @__PURE__ */ p(Qv, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: no, duration: 1 / 0 }
  );
}
function t0() {
  const e = L((t) => {
    t && (t.setState = e0, t.hide = () => xr.dismiss(no));
  }, []);
  return /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ p(Dl, { position: "bottom-right" }),
    /* @__PURE__ */ p("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Cs = { itemId: null, origin: null };
function n0() {
  let e = Cs;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? Cs : { itemId: n, origin: r };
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
const $s = ["ask"];
function r0(e) {
  const t = (n) => {
    const r = $s.indexOf(n.id);
    return r < 0 ? $s.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
function ro({
  place: e,
  active: t = null,
  extensions: n = rr,
  without: r,
  off: o
}) {
  const a = e === "side" ? r0(n) : n, [s, i] = A(null), c = Io(), l = (b) => {
    var y;
    return (((y = c.find((h) => h.id === b)) == null ? void 0 : y.contribution.toolbarItems) ?? []).filter((h) => (h.place ?? "side") === e && !(r != null && r.includes(h.key)));
  }, u = () => i(null), d = (() => {
    if (!s) return null;
    for (const { id: b } of a)
      for (const y of l(b)) {
        if (`${b}:${y.key}:popup` === s && y.popup) return y.popup(u);
        if (`${b}:${y.key}:dropdown` === s && y.dropdown) return y.dropdown(u);
      }
    return null;
  })(), f = _(null);
  D(() => {
    if (!s) return;
    const b = (h) => {
      var m;
      (m = f.current) != null && m.contains(h.target) || u();
    }, y = (h) => {
      h.key === "Escape" && u();
    };
    return document.addEventListener("pointerdown", b, !0), document.addEventListener("keydown", y), () => {
      document.removeEventListener("pointerdown", b, !0), document.removeEventListener("keydown", y);
    };
  }, [s]);
  const g = a.map((b) => {
    const y = l(b.id), h = e === "side" ? Fo([b]) : [];
    return !y.length && !h.length ? null : /* @__PURE__ */ C(Yn, { children: [
      y.map((m) => {
        const w = `${b.id}:${m.key}`, v = m.Icon;
        return /* @__PURE__ */ C("span", { className: "reader-bar-tool-group", "data-has-dropdown": m.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ p(
            Q,
            {
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": m.label,
              title: (o == null ? void 0 : o[m.key]) ?? (m.title || m.label),
              disabled: !!(o != null && o[m.key]),
              "aria-pressed": !!m.pressed || s === `${w}:popup`,
              "aria-expanded": m.popup ? s === `${w}:popup` : void 0,
              "data-bar-tool": m.key,
              onClick: () => {
                var S;
                if (m.popup) {
                  i((k) => k === `${w}:popup` ? null : `${w}:popup`);
                  return;
                }
                (S = m.onClick) == null || S.call(m), u();
              },
              children: e === "compare" ? /* @__PURE__ */ p(Wn, { ...Pa, "aria-hidden": !0 }) : m.mark ?? /* @__PURE__ */ p(v, { ...Ie, "aria-hidden": !0 })
            }
          ),
          m.dropdown ? /* @__PURE__ */ p(
            Q,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${m.label}：选项`,
              title: `${m.label}的选项`,
              "aria-expanded": s === `${w}:dropdown`,
              "data-bar-tool-caret": m.key,
              onClick: () => i((S) => S === `${w}:dropdown` ? null : `${w}:dropdown`),
              children: /* @__PURE__ */ p(Wn, { ...Pa, "aria-hidden": !0 })
            }
          ) : null
        ] }, w);
      }),
      h.length ? /* @__PURE__ */ p(Uw, { active: t, tabs: h }) : null
    ] }, b.id);
  }).filter(Boolean);
  return g.length ? /* @__PURE__ */ C("div", { className: `reader-bar-tools is-${e}`, ref: f, role: "group", "aria-label": e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    g,
    d ? /* @__PURE__ */ p("div", { className: "reader-bar-tools-popup", children: d }) : null
  ] }) : null;
}
const Ds = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, o0 = [];
function a0({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ C("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ C(Q, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ p(ci, { ...Ie, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ p("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function s0({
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
  var R;
  const g = ((R = lt()) == null ? void 0 : R.regions) ?? o0, b = j(() => Ph(g, s), [g, s]), [y, h] = A(-1);
  D(() => h(-1), [s]);
  const m = _(null), w = _(null), v = _(n);
  v.current = n, D(() => {
    if (c) return;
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
  }, [c]);
  const S = _(null);
  D(() => {
    var M;
    e === "search" && ((M = m.current) == null || M.focus());
  }, [e, i]), D(() => {
    var M, F, P;
    e === "search" && y >= 0 && ((P = (F = (M = S.current) == null ? void 0 : M.querySelector('[aria-current="true"]')) == null ? void 0 : F.scrollIntoView) == null || P.call(F, { block: "nearest" }));
  }, [e, y]);
  const k = (M) => {
    const F = b[M];
    F && (h(M), r(F.itemId));
  }, x = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], T = x.includes(e) ? e : "search";
  return /* @__PURE__ */ C("aside", { ref: w, className: "reader-finder", "data-finder-tab": T, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${Ds[T]}`, children: [
    /* @__PURE__ */ C("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ p("div", { className: "reader-finder-tabs", role: "tablist", children: x.map((M) => /* @__PURE__ */ C(Q, { className: "reader-finder-tab", role: "tab", "aria-selected": T === M, onClick: () => t(M), children: [
        Ds[M],
        M === "issues" && f ? /* @__PURE__ */ p("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, M)) }),
      /* @__PURE__ */ p(Q, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ p(yt, { size: 16, strokeWidth: 2.1, "aria-hidden": !0 }) })
    ] }),
    T === "bookmarks" ? l : T === "visited" ? u : T === "issues" ? d : null,
    T !== "search" ? null : /* @__PURE__ */ C(Ee, { children: [
      /* @__PURE__ */ C("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ p(
          po,
          {
            ref: m,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (M) => a(M.target.value),
            onKeyDown: (M) => {
              Ji(M.nativeEvent) || (M.key === "Enter" ? (M.preventDefault(), k(xh(y, b.length, M.shiftKey))) : M.key === "Escape" && (M.preventDefault(), c ? M.currentTarget.blur() : n())), M.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ p("p", { className: "reader-finder-count", "aria-live": "polite", children: b.length === 0 ? "没有找到" : `${y >= 0 ? `第 ${y + 1} / ` : ""}${b.length >= 200 ? "200+ 处，只列前 200 处" : `${b.length} 处`}${y < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ p("ol", { ref: S, className: "reader-finder-list", children: b.map((M, F) => /* @__PURE__ */ p("li", { children: /* @__PURE__ */ C(Q, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": F === y ? "true" : void 0, onClick: () => k(F), children: [
        /* @__PURE__ */ C("span", { className: "reader-finder-entry-text", children: [
          M.snippet.slice(0, M.at),
          /* @__PURE__ */ p("mark", { children: M.snippet.slice(M.at, M.at + M.length) }),
          M.snippet.slice(M.at + M.length)
        ] }),
        /* @__PURE__ */ p("span", { className: "reader-finder-entry-page", children: M.page })
      ] }) }, M.itemId)) })
    ] })
  ] });
}
function al(e, t = []) {
  for (const n of e)
    t.push(n), al(n.children, t);
  return t;
}
const i0 = 24, sn = 28, Os = 15;
function sl(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function c0(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: al(o.children).map((a) => ({ id: a.id, title: a.title, page: a.page, depth: a.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, a = n[n.length - 1];
    r.level > 1 && a ? a.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function l0(e, t) {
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
function u0(e, t) {
  const n = sl(e) > i0, r = Math.max(1, Math.ceil(e.length / sn)), o = [];
  if (e.forEach((i, c) => {
    const l = i.id === t.chapterId;
    if (!(c % r !== 0 && !l) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : l ? "chapter" : "" }), !(n && !l)))
      for (const u of i.children)
        u.depth > 2 && !l || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= sn) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(sn / 2)), o.length - sn);
  return o.slice(s, s + sn);
}
function d0(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
const f0 = [];
function Fs({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a }) {
  var F, P;
  const s = ((F = lt()) == null ? void 0 : F.regions) ?? f0, i = ((P = Qn()) == null ? void 0 : P.currentPage) ?? 1, c = j(() => c0(e, kh(s)), [e, s]), l = j(() => l0(c, i), [c, i]), u = j(() => u0(c, l), [c, l]), d = sl(c), [f, g] = A(""), b = j(() => d0(c, f), [c, f]), [y, h] = A(() => /* @__PURE__ */ new Set()), m = _(null), w = _(!1), v = () => {
    l.chapterId && !y.has(l.chapterId) && h((E) => new Set(E).add(l.chapterId)), w.current = !0;
  };
  if (D(() => {
    (r || o) && v();
  }, [r, o]), De(() => {
    var E, I, O;
    w.current && (w.current = !1, (O = (I = (E = m.current) == null ? void 0 : E.querySelector('[aria-current="location"]')) == null ? void 0 : I.scrollIntoView) == null || O.call(I, { block: "center" }));
  }), !c.length) return null;
  const S = (E) => h((I) => {
    const O = new Set(I);
    return O.has(E) ? O.delete(E) : O.add(E), O;
  }), k = (E, I) => {
    h((O) => O.has(I) ? O : new Set(O).add(I)), E.itemId ? n(E.itemId) : E.page !== null && t(E.page);
  }, x = !!f.trim(), T = (E, I) => /* @__PURE__ */ C(
    Q,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(E.depth, 3),
      "aria-current": E.id === l.nodeId ? "location" : void 0,
      disabled: !E.itemId && E.page === null,
      title: E.page === null ? "这条书签没有指到页" : `${E.title}（第 ${E.page} 页）`,
      onClick: () => k(E, I),
      children: [
        /* @__PURE__ */ p("span", { className: "reader-toc-title", children: E.title }),
        E.page !== null ? /* @__PURE__ */ C("span", { className: "reader-toc-page", children: [
          "p.",
          E.page
        ] }) : null
      ]
    }
  ), R = r ? "取消固定" : "固定在左边", M = /* @__PURE__ */ C(Ee, { children: [
    /* @__PURE__ */ C("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ p("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ p(Q, { className: "reader-toc-pin", "aria-label": R, title: R, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ p(iu, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ p(Qs, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) })
    ] }),
    d > Os ? /* @__PURE__ */ C("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ p(ci, { size: 13, "aria-hidden": !0 }),
      /* @__PURE__ */ p(
        po,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: f,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (E) => g(E.target.value),
          onKeyDown: (E) => {
            E.stopPropagation(), E.key === "Escape" && (f ? g("") : (E.currentTarget.blur(), r && !o && (a == null || a(!1))));
          }
        }
      ),
      f ? /* @__PURE__ */ p(Q, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => g(""), children: /* @__PURE__ */ p(yt, { size: 12, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ p("div", { className: "reader-toc-list", ref: m, children: b.length ? b.map((E) => {
      const I = x || y.has(E.id);
      return /* @__PURE__ */ C("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ C("div", { className: "reader-toc-chapter-row", children: [
          E.children.length ? /* @__PURE__ */ p(
            Q,
            {
              className: "reader-toc-caret",
              "aria-expanded": I,
              "aria-label": `${I ? "收起" : "展开"}「${E.title}」`,
              onClick: () => S(E.id),
              children: I ? /* @__PURE__ */ p(Wn, { size: 12, "aria-hidden": !0 }) : /* @__PURE__ */ p(mo, { size: 12, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ p("span", { className: "reader-toc-caret-space" }),
          T(E, E.id)
        ] }),
        I ? E.children.map((O) => /* @__PURE__ */ p("div", { children: T(O, E.id) }, O.id)) : null
      ] }, E.id);
    }) : /* @__PURE__ */ p("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ p("nav", { className: "reader-toc-dock", "aria-label": "目录", children: M }) : /* @__PURE__ */ C(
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
        /* @__PURE__ */ p("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((E) => /* @__PURE__ */ p("span", { className: "reader-toc-bar", "data-kind": E.kind, "data-state": E.state || void 0, "aria-hidden": !0 }, E.id)) }),
        /* @__PURE__ */ p("div", { className: "reader-toc-card", "data-compact": d <= Os ? "true" : void 0, children: M })
      ]
    }
  );
}
function h0({ active: e }) {
  return /* @__PURE__ */ C("div", { className: "reader-side-rail", role: "toolbar", "aria-orientation": "vertical", "aria-label": "面板和下载", children: [
    /* @__PURE__ */ p(ro, { place: "side", active: e }),
    /* @__PURE__ */ p("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ p(Bv, {})
  ] });
}
function m0(e) {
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
function p0(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const g0 = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, y0 = ["failed", "content", "layout"];
function b0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function w0(e, t, n) {
  const r = m0(e), [o, a] = A(-1);
  D(() => a(-1), [r]);
  const s = L((c) => {
    const l = r[c];
    !l || !n || (a(c), n(l.readerItemId));
  }, [r, n]), i = _({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, D(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || b0(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: g } = i.current, b = p0(u, d, f, l.shiftKey);
      b < 0 || (l.preventDefault(), g(b));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: s };
}
function v0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function S0(e) {
  var r, o;
  if (e.shiftKey || v0(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Ei}`)) && !Sn(t)) return null;
  const n = Number((o = (r = Co(e).target) == null ? void 0 : r.closest(`[${xe}]`)) == null ? void 0 : o.getAttribute(xe)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function k0({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = _(null);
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
  const a = 380, s = Math.max(8, Math.min(e.x, (globalThis.innerWidth || a) - a - 8)), i = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (n.length ? 40 : 0)));
  return /* @__PURE__ */ C("div", { ref: o, className: "reader-ink-menu", style: { left: s, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ p("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((c) => /* @__PURE__ */ C(
      Q,
      {
        className: "reader-ink-menu-action",
        role: "menuitem",
        title: c.hint,
        onClick: () => {
          c.onSelect(), t();
        },
        children: [
          c.label,
          c.hint ? /* @__PURE__ */ p("kbd", { children: c.hint }) : null
        ]
      },
      c.key
    )) }) : null,
    r.map((c) => /* @__PURE__ */ p(Yn, { children: c.render({ page: e.page, close: t }) }, c.id))
  ] });
}
function T0({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ p("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ C("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ p("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ p(
      Q,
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
const il = "retainpdf:reader:doc-theme:v1", zs = "data-reader-doc";
function cl() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function E0(e = cl()) {
  try {
    return (e == null ? void 0 : e.getItem(il)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function P0(e, t = cl()) {
  try {
    t == null || t.setItem(il, e);
  } catch {
  }
}
function Bs(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(zs, "dark") : t.removeAttribute(zs));
}
function x0() {
  const [e, t] = A(() => E0());
  D(() => {
    Bs(e);
  }, [e]), D(() => () => Bs("light"), []);
  const n = L(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return P0(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function M0({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = ol(e, t);
  return a.length ? /* @__PURE__ */ p("ol", { className: "reader-finder-list reader-bookmark-list", children: a.map((i) => /* @__PURE__ */ C("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ C(
      Q,
      {
        className: "reader-finder-entry reader-bookmark-jump",
        "data-reader-peek": "",
        "aria-current": i.page === n ? "location" : void 0,
        onClick: () => o(r > 0 ? Math.min(i.page, r) : i.page),
        children: [
          /* @__PURE__ */ p("span", { className: "reader-finder-entry-text", children: i.label || `第 ${i.page} 页` }),
          /* @__PURE__ */ p("span", { className: "reader-finder-entry-page", children: i.page })
        ]
      }
    ),
    /* @__PURE__ */ p(Q, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => s(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ p("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function R0({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ C("div", { className: "reader-issues", children: [
    /* @__PURE__ */ p("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    y0.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ C("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ C("h4", { children: [
          g0[o],
          /* @__PURE__ */ p("span", { children: a.length })
        ] }),
        /* @__PURE__ */ p("ol", { children: a.map(({ issue: s, index: i }) => /* @__PURE__ */ p("li", { children: /* @__PURE__ */ C(Q, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ p("span", { className: "reader-issues-title", children: s.title }),
          /* @__PURE__ */ C("span", { className: "reader-issues-page", children: [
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
function I0(e, t) {
  let n = "";
  const r = (o) => {
    for (const a of o)
      a.page != null && a.page <= t && (n = a.title), r(a.children);
  };
  return r(e), n;
}
function A0(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function N0({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ C("div", { className: "reader-visited", children: [
    /* @__PURE__ */ p("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ p("ol", { className: "reader-finder-list reader-visited-list", children: e.map((a) => {
      const s = I0(t, a.page);
      return /* @__PURE__ */ p("li", { className: a.page === n ? "is-current" : "", children: /* @__PURE__ */ C(
        Q,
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
                A0(a.at, o)
              ] })
            ] }),
            /* @__PURE__ */ p("span", { className: "reader-finder-entry-page", children: a.page })
          ]
        }
      ) }, `${a.page}:${a.at}`);
    }) })
  ] });
}
function _0({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: a, setFinder: s, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: g } = e, b = lt(), y = Qn(), h = (y == null ? void 0 : y.currentPage) ?? 1, m = n.issues.length;
  return /* @__PURE__ */ p(Ee, { children: a ? /* @__PURE__ */ p(
    s0,
    {
      tab: a,
      onTab: s,
      onClose: () => s(null),
      onJump: d,
      query: i,
      onQuery: c,
      term: l,
      focusSignal: u,
      pinned: g,
      bookmarkPane: t ? /* @__PURE__ */ p(
        M0,
        {
          scope: t,
          regions: b == null ? void 0 : b.regions,
          currentPage: h,
          numPages: (y == null ? void 0 : y.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ p(
        N0,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: h,
          onVisit: (w) => {
            r.mark("去过"), r.restore(w);
          }
        }
      ) : void 0,
      issuesPane: m ? /* @__PURE__ */ p(R0, { nav: n }) : void 0,
      issueCount: m
    }
  ) : null });
}
function L0({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ p(Ee, { children: n ? /* @__PURE__ */ p(
    nw,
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
function C0(e) {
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
const $0 = 720;
function D0(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= $0;
}
function O0(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function F0(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = A(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = C0({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = Of({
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
  const d = _(null);
  return D(() => {
    d.current !== e.viewStateKey && Bf({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function z0(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = Ff(e.liveTranslation), i = L(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [c, l] = A(null);
  D(() => {
    a === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = c !== e.viewStateKey && Hf({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: a
  }), d = j(() => r.sourcePaneToggle ? /* @__PURE__ */ p(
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
function B0() {
  const [e] = A(Cp), t = Wp(e), n = zp(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function H0(e, t, n) {
  const r = _(e);
  D(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function U0(e, t, {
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
  translatedPane: g,
  panelHost: b = null,
  goToPage: y
}) {
  const { session: h, panes: m } = e, w = _(e.currentPage);
  w.current = e.currentPage;
  const v = L(() => w.current, []), S = j(() => ({
    documentId: h.documentId || "",
    jobId: h.jobId,
    title: h.title || "",
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: h.regions,
    metadata: h.readerMetadata,
    bookmarks: r,
    pageCount: m.hudNumPages || 0,
    resetKey: e.viewStateKey,
    hoveredItemId: () => o.get().itemId,
    goToPage: y ?? e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: a,
    closePanel: s,
    openPanel: i,
    panelHost: b,
    visibleMode: c,
    setWorkspace: l,
    jumpToBlock: u,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: d,
    editBlock: f,
    currentPage: v,
    translatedPane: g
  }), [
    h.documentId,
    h.jobId,
    h.title,
    n,
    h.regions,
    h.readerMetadata,
    r,
    m.hudNumPages,
    e.viewStateKey,
    o,
    e.goToPage,
    y,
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
    b,
    g
  ]), { contributionStore: k, contributions: x, reserveRight: T } = t, R = j(() => $p(x), [x]), M = j(() => Bp(x), [x]), F = j(() => Fp(x), [x]), P = j(() => Dp(x), [x]), E = Op(x);
  return { readerApi: S, contributionStore: k, contributions: x, pageLayers: R, compareVersion: M, textMarks: F, menuSections: P, pointerTakenId: E, reserveRight: T };
}
function j0() {
  try {
    return Qe().translationEdit ?? null;
  } catch {
    return null;
  }
}
const W0 = "这本书正在处理（翻译或排版），处理完才能改。", K0 = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function q0({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = j0(), s = `${e || ""}`.trim(), i = !!(a && s && r), c = Ih(s), l = !t || wn(t), u = $h(n), [d, f] = A(""), [g, b] = A(null), [y, h] = A(() => /* @__PURE__ */ new Map()), [m, w] = A(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [v, S] = A(() => /* @__PURE__ */ new Map()), [k, x] = A({ phase: "idle" }), T = _({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  D(() => {
    b(null), T.drafts.clear(), T.generation.current = null, S(/* @__PURE__ */ new Map()), x({ phase: "idle" });
  }, [s]), D(() => {
    if (f(""), !i || c || !a) return;
    let N = !1;
    return a.resolveOwnerJobId(s).then(($) => {
      N || f(`${$ || s}`.trim() || s);
    }).catch(() => {
      N || f(s);
    }), () => {
      N = !0;
    };
  }, [i, c, a, s]), D(() => {
    if (h(/* @__PURE__ */ new Map()), !a || !d || !u || !l) return;
    let N = !1;
    return a.fetchRevisions(d).then(($) => {
      N || h(Dh($, u));
    }).catch(() => {
    }), () => {
      N = !0;
    };
  }, [a, d, u, l]);
  const R = k.phase === "running" && k.seenActive;
  D(() => {
    if (k.phase === "running") {
      if (!l) {
        R || x({ phase: "running", seenActive: !0 });
        return;
      }
      R && x(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [k.phase, R, l, t]);
  const M = j(() => {
    const N = new Map(y);
    if (m.renderedAt === u)
      for (const [$, K] of m.edits) N.set($, K);
    return N;
  }, [y, m, u]), F = L((N) => {
    const $ = `${N || ""}`.trim();
    $ && b({ itemId: $, page: Ah($) });
  }, []), P = L(() => b(null), []), E = L((N, $) => {
    w((K) => {
      const W = new Map(K.renderedAt === u ? K.edits : []);
      return W.set(N, $), { renderedAt: u, edits: W };
    }), S((K) => new Map(K).set(N, (K.get(N) || 0) + 1));
  }, [u]), I = L(async () => {
    if (!(!a || !s || k.phase === "submitting" || k.phase === "running")) {
      x({ phase: "submitting" });
      try {
        await a.rerender(s), x({ phase: "running", seenActive: !1 }), await o();
      } catch (N) {
        x({ phase: "failed", message: (N == null ? void 0 : N.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, k.phase, o]), O = c ? K0 : !l || k.phase === "running" || k.phase === "submitting" ? W0 : "";
  return j(() => ({
    available: i,
    blockedReason: O,
    port: a,
    ownerJobId: d,
    target: g,
    select: F,
    close: P,
    memory: T,
    pendingEdits: M,
    savedCounts: v,
    markSaved: E,
    rerender: k,
    startRerender: I
  }), [i, O, a, d, g, F, P, T, M, v, E, k, I]);
}
function V0(e, t) {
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
function X0(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = q0({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, c = r.regions, l = a.memory.drafts, u = L((f, g) => {
    Ki(c, f) && (t === "source" && i("compare"), g != null && g.trim() && l.set(f, g), s(f));
  }, [c, s, t, i, l]);
  V0(a.available ? u : null, n);
  const d = j(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [g, b] of a.savedCounts) f.set(g, (f.get(g) || 0) + b);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const J0 = "reader-finder-input";
function Y0(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function G0(e, t = typeof window > "u" ? null : window) {
  D(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!Y0(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(J0) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const ll = "retainpdf.reader.sidebar.v1", Z0 = ["search", "bookmarks", "visited", "issues"], Q0 = 900;
function eS() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(ll)) || "{}");
    return { tab: Z0.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function tS(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(ll, JSON.stringify(e));
  } catch {
  }
}
function nS() {
  const e = `(min-width: ${Q0}px)`, [t, n] = A(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function rS(e, t) {
  const [n] = A(eS), [r, o] = A(null), [a, s] = A(n.tab), c = nS(), l = L((x) => {
    o(x), x && s(x);
  }, []);
  D(() => {
    tS({ tab: r || a });
  }, [r, a]);
  const u = L(() => o((x) => x ? null : a), [a]), d = L((x) => {
    o((T) => T === x ? null : x), s(x);
  }, []), [f, g] = A(""), [b, y] = A("");
  D(() => {
    const x = f.replace(/\s+/gu, " ").trim(), T = window.setTimeout(() => y(x), x ? 150 : 0);
    return () => window.clearTimeout(T);
  }, [f]);
  const [h, m] = A(0), w = L(() => {
    l("search"), m((x) => x + 1);
  }, [l]);
  G0(w);
  const v = L(() => {
    c || o(null);
  }, [c]), S = L((x) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: x }), v();
  }, [e.jumpToAnchor, v, t]), k = L((x) => {
    t == null || t("书签"), e.goToPage(x), v();
  }, [e.goToPage, v, t]);
  return {
    finder: r,
    setFinder: l,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: c,
    findQuery: f,
    setFindQuery: g,
    findTerm: b,
    findFocus: h,
    jumpFromFinder: S,
    jumpToPageFromFinder: k
  };
}
const oS = 1500, aS = 30, sS = 450, Hs = { back: [], forward: [], visited: [] };
function ul(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, aS);
}
function iS(e, t, n) {
  const r = ul(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function cS(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: a, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: a }
  };
}
function lS(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function uS({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = A(Hs), a = _({ shellEl: e, pane: t, history: r });
  a.current = { shellEl: e, pane: t, history: r };
  const s = _(0), i = _(0), c = _(null);
  D(() => {
    o(Hs), s.current = 0;
  }, [n]), D(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = L(() => Wt(a.current.shellEl, a.current.pane), []), u = L((y) => Rt(a.current.shellEl, y, "auto", a.current.pane), []), d = L((y) => {
    if (i.current) return;
    const h = l();
    if (!h) return;
    const m = Date.now(), w = m - s.current < oS;
    s.current = m, o((v) => iS(v, { ...h, at: m, source: "跳走前" }, w)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const v = l();
      v && !i.current && o((S) => ({ ...S, visited: ul(S.visited, { ...v, at: Date.now(), source: y }) }));
    }, sS);
  }, [l]), f = L((y, h) => (...m) => {
    d(y), h(...m);
  }, [d]), g = L((y) => {
    const h = l();
    if (!h) return !1;
    const m = cS(a.current.history, { ...h, at: Date.now(), source: "跳走前" }, y);
    return !m || !u(m.to) ? !1 : (s.current = 0, o(m.history), !0);
  }, [l, u]);
  D(() => {
    const y = (h) => {
      !h.altKey || h.metaKey || h.ctrlKey || h.shiftKey || h.defaultPrevented || h.key !== "ArrowLeft" && h.key !== "ArrowRight" || lS(h.target) || g(h.key === "ArrowLeft" ? "back" : "forward") && h.preventDefault();
    };
    return window.addEventListener("keydown", y), () => window.removeEventListener("keydown", y);
  }, [g]);
  const b = L(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: g, here: l, restore: u, pause: b };
}
const dS = 250, fS = 6, hS = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function mS(e) {
  const [t, n] = A(null), r = _(e);
  return r.current = e, D(() => {
    let o = null, a = null, s = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), a = null, !s) return;
      const { from: h, release: m } = s;
      s = null;
      let w = 0;
      const v = () => {
        if (!r.current.restore(h) && w < 6) {
          w += 1, requestAnimationFrame(v);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(h), m();
        });
      };
      v(), n(null), i = !0, c != null && window.clearTimeout(c), c = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (h) => {
      var w, v;
      if (h.button !== 0 || h.pointerType === "touch" || h.metaKey || h.ctrlKey || h.shiftKey || h.altKey) return;
      const m = (v = (w = h.target) == null ? void 0 : w.closest) == null ? void 0 : v.call(w, hS);
      m && (m.classList.contains("reader-xref") && h.preventDefault(), a = { x: h.clientX, y: h.clientY, target: m }, l(), o = window.setTimeout(() => {
        var x, T;
        o = null;
        const S = r.current.here();
        if (!a || !S) return;
        const k = r.current.pause();
        s = { from: S, release: k }, n(S.page), (T = (x = window.getSelection) == null ? void 0 : x.call(window)) == null || T.removeAllRanges(), a.target.click();
      }, dS));
    }, f = (h) => {
      !a || s || Math.hypot(h.clientX - a.x, h.clientY - a.y) > fS && (l(), a = null);
    }, g = () => {
      s ? u() : (l(), a = null);
    }, b = (h) => {
      i && (i = !1, h.preventDefault(), h.stopPropagation());
    }, y = (h) => {
      h.key === "Escape" && s && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", g, !0), window.addEventListener("pointercancel", g, !0), window.addEventListener("blur", g), window.addEventListener("click", b, !0), window.addEventListener("keydown", y, !0), () => {
      l(), c != null && window.clearTimeout(c), s == null || s.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", g, !0), window.removeEventListener("pointercancel", g, !0), window.removeEventListener("blur", g), window.removeEventListener("click", b, !0), window.removeEventListener("keydown", y, !0);
    };
  }, []), { peekingFrom: t };
}
function pS({ page: e }) {
  return e ? /* @__PURE__ */ C("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function gS(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Ri(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function yS(e, t) {
  return t === null || e !== t;
}
function bS(e, t) {
  const { boot: n } = e, r = _(null), o = _(null);
  D(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = He(e.viewStateKey), s = gS({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: jt()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      yS(e.mode, o.current) && (o.current = null, Zt(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const wS = [];
function vS(e) {
  const { sessionFiles: t } = e, [n, r] = A({}), o = _({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = L((h, m) => {
    r((w) => ({ ...w, [m]: { url: o.current[m], nodes: h } }));
  }, []), s = j(() => {
    const h = n.source;
    if (h && h.url === t.sourceUrl && h.nodes.length) return h.nodes;
    const m = n.translated;
    return m && m.url === t.translatedUrl && m.nodes.length ? m.nodes : wS;
  }, [n, t.sourceUrl, t.translatedUrl]), i = _({}), [c, l] = A(0), u = L((h, m) => {
    i.current[m] = { url: o.current[m], pdf: h }, l((w) => w + 1);
  }, []), [d, f] = A(null), g = L((h) => f(h), []), b = L(() => f(null), []);
  D(() => f(null), [e.viewStateKey]);
  const y = j(() => {
    const h = (m, w) => {
      const v = i.current[m];
      return v && v.url === w ? v.pdf : null;
    };
    return { source: h("source", t.sourceUrl), translated: h("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: g, closeZoom: b, zoomDocuments: y };
}
function dl() {
  const e = Io();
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
const SS = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function kS({ history: e, desk: t, lit: n, onLamp: r }) {
  const { ink: o } = dl();
  return o ? /* @__PURE__ */ C("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ p(Ac, { ink: o, titles: SS }),
    /* @__PURE__ */ p(Q, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ p(ai, { ...Ie, "aria-hidden": !0 }) }),
    /* @__PURE__ */ p(Q, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ p(cu, { ...Ie, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ p(Q, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ p(lu, { ...Ie, "aria-hidden": !0 }) })
  ] }) : null;
}
const TS = 120, Us = 12, ES = [
  ".reader-workspace-start",
  ".reader-workspace-tabs",
  ".reader-side-rail",
  ".reader-book-tray",
  ".reader-bottombar",
  ".reader-bottombar-start",
  ".reader-bottombar-center",
  ".reader-bottombar-end"
].join(", ");
function Hn(e, t, n) {
  let r = 0;
  for (let o = 0; o < e.length; o++) {
    const [a, s] = e[o], [i, c] = e[(o + 1) % e.length], l = Math.sign((i - a) * (n - s) - (c - s) * (t - a));
    if (l && r && l !== r) return !1;
    r || (r = l);
  }
  return r !== 0;
}
function PS(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > Us && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > Us) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, a = e.top + (e.bottom - e.top) * r / 8;
    if (Hn(t, o, e.top) || Hn(t, o, e.bottom) || Hn(t, e.left, a) || Hn(t, e.right, a)) return !0;
  }
  return !1;
}
function xS(e, t, n) {
  const r = () => e.querySelectorAll(ES);
  let o;
  const a = () => {
    o = void 0;
    const s = n();
    if (!s) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, PS(f, s.book, s.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(a, TS));
    },
    stop: () => {
      clearTimeout(o);
      for (const s of r()) s.removeAttribute("data-over");
    }
  };
}
const MS = 5, vr = [
  { key: "cup", thing: "cup", label: "笔筒", title: "笔筒：按住能挪" },
  { key: "lamp", thing: "lamp", label: "台灯", title: "" },
  { key: "shade", thing: "lamp", label: "", title: "" },
  { key: "eraser", thing: "eraser", label: "橡皮", title: "橡皮：擦笔迹和高亮（写了批注的高亮不擦），按住能挪" },
  { key: "pencil", thing: "cup", label: "铅笔", title: "铅笔" },
  { key: "accent", thing: "cup", label: "墨色钢笔", title: "墨色钢笔" },
  { key: "highlighter", thing: "cup", label: "荧光笔", title: "荧光笔：顺着字划就是高亮，空白处随手画" },
  { key: "danger", thing: "cup", label: "红色钢笔", title: "红色钢笔" },
  { key: "ok", thing: "cup", label: "绿色钢笔", title: "绿色钢笔" }
];
function RS({ stage: e, ink: t, lit: n, onLamp: r, frame: o }) {
  const a = _(null), s = _(null), i = nr(t);
  D(() => {
    const h = () => {
      var w, v;
      const m = new Map((((w = e.current) == null ? void 0 : w.desk.spots()) ?? []).map((S) => [S.key, S]));
      for (const S of ((v = a.current) == null ? void 0 : v.querySelectorAll("[data-desk]")) ?? []) {
        const k = m.get(S.dataset.desk ?? "");
        if (S.hidden = !k, !k) continue;
        const x = `translate(${(k.x - k.w / 2).toFixed(1)}px, ${(k.y - k.h / 2).toFixed(1)}px) rotate(${k.turn.toFixed(3)}rad)`;
        S.style.transform !== x && Object.assign(S.style, { transform: x, width: `${k.w.toFixed(1)}px`, height: `${k.h.toFixed(1)}px` });
      }
    };
    return o.current = h, h(), () => {
      o.current = null;
    };
  }, [o, e]), D(() => {
    var h, m;
    (h = e.current) == null || h.desk.hold(i), (t == null ? void 0 : t.tool) === "pen" && i !== t.color && ((m = e.current) != null && m.desk.on) && t.setColor("danger");
  }, [e, i, t]), D(() => {
    const h = () => {
      var x;
      const w = a.current;
      if (!w) return;
      const [v, S, k] = qr("var(--bg)", w);
      (x = e.current) == null || x.desk.dress(Object.fromEntries(tr.map((T) => [T, qr(`var(--${T})`, w)])), v + S + k < 300);
    };
    h();
    const m = new MutationObserver(h);
    return m.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), () => m.disconnect();
  }, [e]);
  const c = (h) => {
    if (h === "lamp" || h === "shade") {
      r();
      return;
    }
    t && Rc(t, h === "cup" ? null : h);
  }, l = (h) => {
    const m = a.current.getBoundingClientRect();
    return [h.clientX - m.left, h.clientY - m.top];
  }, u = (h) => (m) => {
    var x;
    const w = (x = e.current) == null ? void 0 : x.desk;
    if (m.button > 0 || !w) return;
    m.currentTarget.setPointerCapture(m.pointerId);
    const [v, S] = l(m), k = w.footOf(h);
    s.current = { thing: h, x: v, y: S, dx: k[0] - v, dy: k[1] - S, moved: !1 };
  }, d = (h) => {
    var S, k, x;
    const m = s.current, [w, v] = l(h);
    if (!m || !h.buttons) {
      const T = b(h.currentTarget.dataset.desk ?? "", [w, v]);
      h.currentTarget.title = y(T), (S = e.current) == null || S.desk.hover(T);
      return;
    }
    !m.moved && Math.hypot(w - m.x, v - m.y) < MS || (m.moved = !0, (k = a.current) == null || k.setAttribute("data-dragging", "true"), (x = e.current) == null || x.desk.drag(m.thing, w + m.dx, v + m.dy));
  }, f = () => {
    var h, m, w;
    (h = a.current) == null || h.removeAttribute("data-dragging"), (m = s.current) != null && m.moved && ((w = e.current) == null || w.desk.settle(s.current.thing));
  }, g = (h) => () => {
    const m = s.current;
    s.current = null, m != null && m.moved || c(m ? b(h, [m.x, m.y]) : h);
  }, b = (h, [m, w]) => {
    var v, S;
    return ((v = vr.find((k) => k.key === h)) == null ? void 0 : v.thing) === "cup" ? ((S = e.current) == null ? void 0 : S.desk.penAt(m, w)) ?? h : h;
  }, y = (h) => {
    var m;
    return h === "lamp" || h === "shade" ? n ? "关灯（按住能挪）" : "开灯（按住能挪）" : i && (h === i || h === "cup") ? "放回去（Esc）" : ((m = vr.find((w) => w.key === h)) == null ? void 0 : m.title) ?? "";
  };
  return /* @__PURE__ */ p("div", { ref: a, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: vr.filter(({ thing: h }) => t || h === "lamp").map(({ key: h, thing: m, label: w }) => /* @__PURE__ */ p(
    Q,
    {
      hidden: !0,
      className: "reader-book-thing",
      "data-desk": h,
      "aria-label": w || void 0,
      "aria-hidden": w ? void 0 : !0,
      tabIndex: w ? void 0 : -1,
      "aria-pressed": m === "lamp" ? n : h === "cup" ? void 0 : i === h,
      title: y(h),
      onPointerDown: u(m),
      onPointerMove: d,
      onPointerUp: f,
      onPointerCancel: f,
      onPointerLeave: () => {
        var S;
        return (S = e.current) == null ? void 0 : S.desk.hover(null);
      },
      onClick: g(h)
    },
    h
  )) });
}
function IS(e, t) {
  let n = null;
  const r = (c) => {
    if (c.button !== 1) return;
    c.stopPropagation();
    const l = t();
    !(l != null && l.zoomed) || n || l.pointers.size || (n = { id: c.pointerId, x: c.clientX, y: c.clientY, from: l.takeHold() }, e.setPointerCapture(c.pointerId), e.style.cursor = l.desk.follows ? "none" : "grabbing");
  }, o = (c) => {
    var l;
    c.pointerId === (n == null ? void 0 : n.id) && (c.stopPropagation(), (l = t()) == null || l.carry(n.from, c.clientX - n.x, c.clientY - n.y));
  }, a = (c) => {
    c.pointerId === (n == null ? void 0 : n.id) && (c.stopPropagation(), n = null, e.style.cursor = "");
  }, i = [["pointerdown", r], ["pointermove", o], ["pointerup", a], ["pointercancel", a], ["mousedown", (c) => {
    c.button === 1 && c.preventDefault();
  }]];
  for (const [c, l] of i) e.addEventListener(c, l, !0);
  return () => {
    for (const [c, l] of i) e.removeEventListener(c, l, !0);
  };
}
const js = 900;
class AS {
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
      this.host.insertBefore(a.slot, (s == null ? void 0 : s.slot) ?? null), a.slot.style.left = `${o % 2 * (js + 40)}px`, a.pieces = _S(a.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = js / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), a = document.createElement("div");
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
    return i ? { node: i.node, offset: LS(i.node, o.slot.getBoundingClientRect().left + a) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [a, s] = NS(o.node.data, o.offset);
    return { start: { node: o.node, offset: a }, end: { node: o.node, offset: s } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function NS(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: a, isWordLike: s } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < a + o.length) return s === !1 && !o.trim() ? [a, a] : [a, a + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function Ws(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function _S(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const a = o.parentElement.getBoundingClientRect();
    a.width < 0.5 || n.push({ node: o, left: a.left - t.left, top: a.top - t.top, right: a.right - t.left, bottom: a.bottom - t.top });
  }
  return n;
}
function LS(e, t) {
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
const CS = 420, Ks = 3, $S = 9, DS = 34;
class OS {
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
      const l = this.doing.kind === "maybe" ? this.doing.down : null, u = this.doing.kind === "draw";
      if (this.doing.kind === "select" || this.doing.kind === "erase" || (this.drop(), u)) return;
      l && this.stage.pointerDown(l), this.stage.pointerDown(t);
      return;
    }
    const { ink: n, marker: r } = this.tools(), o = (n == null ? void 0 : n.tool) ?? null, a = this.stage.inTheAir || this.stage.pointers.size ? null : this.stage.spotAt(t.clientX, t.clientY), s = t.pointerId;
    if (a && o && n) {
      if (kr(), o === "eraser") {
        this.doing = { kind: "erase", id: s, strokes: [], highlights: [] }, this.erase(a);
        return;
      }
      if (o === "highlighter" && r && this.text.onText(a.page, a.x, a.y)) {
        const l = this.text.wordAt(a.page, a.x, a.y);
        if (l) {
          this.doing = { kind: "select", id: s, page: a.page, from: l, words: !0, mark: !0 }, Sr(l.start, l.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: s, page: a.page }, this.live = { page: a.page, stroke: { pane: this.tools().pane, tool: o, color: o === "highlighter" ? "gold" : n.color, width: Vr[o], points: [[a.x, a.y]] } }, this.changed();
      return;
    }
    if (!o) {
      const l = t.pointerType !== "mouse" ? this.gripAt(t.clientX, t.clientY) : null;
      if (l) {
        this.doing = { kind: "select", id: s, ...l, words: !1, mark: !1 };
        return;
      }
    }
    const i = kr(), c = a && !o && this.text.onText(a.page, a.x, a.y) ? this.text.caretAt(a.page, a.x, a.y) : null;
    if (a && c) {
      const l = { kind: "maybe", id: s, down: t, page: a.page, from: c, quiet: i };
      t.pointerType !== "mouse" && (l.timer = setTimeout(() => this.hold(a), CS)), this.doing = l;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > Ks && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? Ks : $S)) return;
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
        o.points = Lc(o.points, qs(r.x), qs(r.y)), this.changed();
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
      n.mark && !r && o ? this.mark(o) : (n.mark || r) && kr();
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
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, Sr(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), a = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!a) return;
    const s = Ws(a.start, n.from.start) ? a.start : n.from.start, i = Ws(n.from.end, a.end) ? a.end : n.from.end;
    Sr(s, i);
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
      const g = l.node.parentElement.getBoundingClientRect(), b = f.slot.getBoundingClientRect(), y = document.createRange();
      y.setStart(l.node, l.offset), y.collapse(!0);
      const h = y.getBoundingClientRect().left || g.right, m = this.stage.pointOf(f.page, (h - b.left) / f.width, ((l === a ? g.top : g.bottom) - b.top) / f.height);
      if (m && Math.hypot(m[0] - t, m[1] - n) < DS) return { page: f.page, from: { start: u, end: u } };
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
    const a = this.text.slotOf(t.page), s = _c(n.strokes, t.page, o, t.x, t.y, a ? a.height / a.width : 1.414);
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
const qs = (e) => Math.min(1, Math.max(0, e));
function Sr(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function kr() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const Vs = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), Xs = 1600;
function Tr(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function FS(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, a) => a + 1), r = await Promise.all(n.map(async (o) => {
    const { width: a, height: s } = (await e.getPage(o)).getViewport({ scale: 1 });
    return a / s;
  }));
  return r.sort((o, a) => o - a)[Math.floor(r.length / 2)];
}
function zS({ book: e }) {
  var O;
  const t = ((O = Qn()) == null ? void 0 : O.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: a, lit: s, toggleLamp: i, onDesk: c, onLit: l, onPage: u, onZoom: d, page: f, pageTo: g } = e, b = _(null), y = _(null), h = _(null), m = _(null), w = dl(), v = _({ tools: w, history: a, pane: r });
  v.current = { tools: w, history: a, pane: r };
  const S = _(null), k = _({ serial: 0, over: 0 }), x = _(null), T = _(null), R = _(e.page);
  R.current = e.page;
  const [M, F] = A("loading"), P = L(() => {
    var de;
    const N = T.current, $ = x.current;
    if (!N || !$) return;
    const K = m.current, W = y.current, V = ((de = globalThis.getSelection) == null ? void 0 : de.call(globalThis)) ?? null, ie = !!(W && (V != null && V.rangeCount) && !V.isCollapsed && W.contains(V.getRangeAt(0).startContainer)) ? kc(V) : [], X = K != null && K.marking ? "mark" : "pick";
    N.setMarks((Z) => {
      var ae, ee;
      const J = v.current.tools.paint(Z, v.current.pane).map((B) => {
        if (B.kind !== "highlight" || !B.pointed) return B;
        const ne = k.current;
        return B.pointed !== ne.serial && (k.current = { serial: B.pointed, over: performance.now() + Xs }, setTimeout(P, Xs + 20)), performance.now() < k.current.over ? B : { ...B, pointed: void 0 };
      });
      ((ae = K == null ? void 0 : K.live) == null ? void 0 : ae.page) === Z && J.push({ kind: "stroke", id: `live-${K.live.stroke.points.length}`, ...K.live.stroke });
      const Y = (ee = ie.find((B) => B.page === Z)) == null ? void 0 : ee.rects;
      if (!J.length && !Y) return null;
      const re = !!(K != null && K.touch && !K.marking && ie.length === 1), te = JSON.stringify([
        J.map((B) => B.kind === "highlight" ? [B.id, B.pointed ?? 0, B.rects.length] : [B.id, B.color, B.points.length]),
        (Y == null ? void 0 : Y.map((B) => [B.x, B.y, B.w, B.h].map((ne) => +ne.toFixed(5)))) ?? null,
        X,
        re
      ]);
      return { paints: J, selection: Y ? { rects: Y, tone: X, ends: re } : null, key: te };
    }, (Z) => xc(`var(--${Z})`, $));
  }, []);
  D(() => {
    const N = x.current;
    if (!N || !n || t < 1) return;
    let $ = null, K = !1;
    F("loading");
    const W = Vs(N.clientWidth), V = new ResizeObserver(() => {
      Object.assign(W, Vs(N.clientWidth)), $ == null || $.resize();
    }), ce = xS(b.current.parentElement, N, () => $ && {
      book: $.outline(),
      things: $.desk.spots().map(({ x: re, y: te, w: ae, h: ee }) => ({ left: re - ae / 2, right: re + ae / 2, top: te - ee / 2, bottom: te + ee / 2 }))
    }), ie = () => $ == null ? void 0 : $.setBackground(getComputedStyle(N).backgroundColor), X = new MutationObserver(ie);
    (async () => {
      const [{ BookStage: re }, te] = await Promise.all([import("./book-stage-BNtwurta.js"), FS(n, t)]);
      if (K) return;
      $ = T.current = new re({
        canvas: N,
        pdf: n,
        numPages: t,
        aspect: te,
        room: W,
        onPage: u,
        onZoom: d,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var ee;
          return (ee = b.current) == null ? void 0 : ee.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          var ee;
          (ee = S.current) == null || ee.call(S), c(!!($ != null && $.desk.on)), l(!!($ != null && $.desk.lit)), ce.check();
        },
        page: R.current,
        background: getComputedStyle(N).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const ae = h.current = new AS(y.current, v.current.pane, n);
      m.current = new OS($, ae, () => ({
        ink: v.current.tools.ink,
        marker: v.current.tools.marker,
        history: v.current.history,
        pane: v.current.pane
      }), P), o.current = {
        goToPage: (ee) => $ == null ? void 0 : $.goToPage(ee),
        turn: (ee) => $ == null ? void 0 : $.turn(ee),
        zoomBy: (ee) => $ == null ? void 0 : $.zoomBy(ee),
        zoomReset: () => $ == null ? void 0 : $.zoomReset(),
        toggleLamp: () => $ == null ? void 0 : $.desk.toggleLamp()
      }, $.reportAgain(), P(), V.observe(N), X.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), F("ready");
    })().catch((re) => {
      K || (console.warn("[reader] 书本没打开：", re), F("failed"));
    });
    const de = (re) => {
      re.preventDefault();
      const { deltaX: te, deltaY: ae, deltaMode: ee, ctrlKey: B, metaKey: ne } = re;
      $ == null || $.wheel({ ...Tr(re, N), deltaX: te, deltaY: ae, deltaMode: ee, ctrlKey: B, metaKey: ne });
    }, Z = (re) => {
      var ae;
      if (re.defaultPrevented || re.metaKey || re.ctrlKey || re.altKey || re.shiftKey || re.key !== "ArrowLeft" && re.key !== "ArrowRight") return;
      const te = re.target;
      (ae = te == null ? void 0 : te.closest) != null && ae.call(te, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || Ui(te) || (re.preventDefault(), $ == null || $.turn(re.key === "ArrowRight" ? 1 : -1));
    }, J = b.current;
    J == null || J.addEventListener("wheel", de, { passive: !1 });
    const Y = J ? IS(J, () => $) : null;
    return window.addEventListener("keydown", Z), () => {
      var re, te;
      K = !0, V.disconnect(), X.disconnect(), ce.stop(), J == null || J.removeEventListener("wheel", de), Y == null || Y(), window.removeEventListener("keydown", Z), o.current = null, (re = m.current) == null || re.drop(), m.current = null, (te = h.current) == null || te.clear(), h.current = null, T.current = null, $ == null || $.dispose();
    };
  }, [n, t, o, c, l, u, d, P]), D(() => {
    var N;
    M === "ready" && ((N = h.current) == null || N.show(f === g ? [f] : [f, g]).catch(() => {
    }));
  }, [M, f, g, n]), D(P, [P, w, M]), D(() => {
    let N = 0;
    const $ = () => {
      cancelAnimationFrame(N), N = requestAnimationFrame(P);
    };
    return document.addEventListener("selectionchange", $), () => {
      cancelAnimationFrame(N), document.removeEventListener("selectionchange", $);
    };
  }, [P]), D(() => {
    const N = b.current;
    if (N)
      return Yy(N, {
        flatten: ($, K) => {
          var de, Z;
          const W = x.current, V = W == null ? void 0 : W.getBoundingClientRect(), ce = V && ((de = T.current) == null ? void 0 : de.spotAt($ - V.left, K - V.top)), ie = ce && ((Z = h.current) == null ? void 0 : Z.slotOf(ce.page));
          if (!ie) return null;
          const X = ie.slot.getBoundingClientRect();
          return { target: ie.slot, clientX: X.left + ce.x * X.width, clientY: X.top + ce.y * X.height };
        },
        project: ($) => {
          var de, Z, J;
          const K = [...((de = y.current) == null ? void 0 : de.children) ?? []].find((Y) => {
            const re = Y.getBoundingClientRect();
            return $.left < re.right && $.right > re.left;
          }), W = K && $o(K), V = (Z = x.current) == null ? void 0 : Z.getBoundingClientRect();
          if (!W || !V) return null;
          const ce = [];
          for (const Y of [$.left, $.right])
            for (const re of [$.top, $.bottom]) {
              const te = (J = T.current) == null ? void 0 : J.pointOf(W.page, (Y - W.left) / W.width, (re - W.top) / W.height);
              if (!te) return null;
              ce.push(te);
            }
          const ie = ce.map((Y) => Y[0] + V.left), X = ce.map((Y) => Y[1] + V.top);
          return { left: Math.min(...ie), right: Math.max(...ie), top: Math.min(...X), bottom: Math.max(...X) };
        }
      });
  }, []), D(() => {
    const N = x.current, $ = (K) => {
      var W;
      (W = m.current) != null && W.dragged && K.stopPropagation();
    };
    return N == null || N.addEventListener("click", $), () => N == null ? void 0 : N.removeEventListener("click", $);
  }, [n]);
  const E = (N) => ($) => {
    var J;
    const K = m.current;
    if (!K || $.button > 0) return;
    if (N === "down" && $.currentTarget.setPointerCapture($.pointerId), $.pointerType === "touch") {
      const { clientX: Y, clientY: re } = Tr($, $.currentTarget);
      (J = T.current) == null || J.desk.point(N === "up" ? null : [Y, re]);
    }
    const { pointerId: W, pointerType: V, buttons: ce, width: ie, height: X, timeStamp: de, type: Z } = $;
    K[N]({ pointerId: W, pointerType: V, buttons: ce, width: ie, height: X, timeStamp: de, type: Z, ...Tr($, $.currentTarget) });
  };
  return /* @__PURE__ */ C("div", { ref: b, className: "reader-book", "data-reader-book": M, onPointerMoveCapture: (N) => {
    var K, W;
    const $ = N.pointerType === "touch" ? null : (K = x.current) == null ? void 0 : K.getBoundingClientRect();
    $ && ((W = T.current) == null || W.desk.point([N.clientX - $.left, N.clientY - $.top]));
  }, onPointerLeave: () => {
    var N, $;
    (N = w.ink) != null && N.tool || ($ = T.current) == null || $.desk.point(null);
  }, children: [
    /* @__PURE__ */ p(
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
      Js(n)
    ),
    M === "ready" ? /* @__PURE__ */ p(RS, { stage: T, ink: w.ink, lit: s, onLamp: i, frame: S }, `desk-${Js(n)}`) : null,
    /* @__PURE__ */ p("div", { ref: y, className: "reader-book-flat" }),
    M === "ready" ? null : /* @__PURE__ */ p("p", { className: "reader-book-note", role: "status", children: M === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const Er = /* @__PURE__ */ new WeakMap();
let BS = 1;
function Js(e) {
  return e ? (Er.has(e) || Er.set(e, BS++), Er.get(e)) : 0;
}
function HS(e, t) {
  const n = _([]), r = _([]), o = _(Promise.resolve()), [, a] = A(0), s = L(() => a((g) => g + 1), []);
  D(() => {
    n.current = [], r.current = [], s();
  }, [t, s]);
  const i = L((g) => {
    n.current = [...n.current.slice(-49), g], r.current = [], s();
  }, [s]), c = L((g, b, y) => {
    const h = g.current.pop();
    h && (b.current.push(h), o.current = o.current.then(() => h[y]()).catch(() => {
    }), s());
  }, [s]), l = L(() => c(n, r, "undo"), [c]), u = L(() => c(r, n, "redo"), [c]);
  D(() => {
    if (!e) return;
    const g = (b) => {
      !(b.metaKey || b.ctrlKey) || b.altKey || b.key.toLowerCase() !== "z" || b.target instanceof Element && b.target.closest("input, textarea, select, [contenteditable='true']") || !(b.shiftKey ? r : n).current.length || (b.preventDefault(), b.stopImmediatePropagation(), b.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", g, !0), () => window.removeEventListener("keydown", g, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return j(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const US = 350, jS = 300, WS = 1200;
function KS({ persistenceKey: e, available: t, pane: n, documents: r, loadTranslatedPdf: o, currentPage: a, goToPage: s, handle: i }) {
  const [c, l] = A(() => {
    var N;
    return ((N = He(e)) == null ? void 0 : N.book) === !0;
  });
  D(() => {
    var N;
    return l(((N = He(e)) == null ? void 0 : N.book) === !0);
  }, [e]);
  const u = c && t, [d, f] = A(a), [g, b] = A(a), [y, h] = A(1), [m, w] = A(!1), [v, S] = A(!1), k = L(() => {
    var N;
    return (N = i.current) == null ? void 0 : N.toggleLamp();
  }, [i]), x = HS(u, `${e}:${n}`), T = _({ page: a, goToPage: s, syncedAt: 0 });
  T.current.page = a, T.current.goToPage = s;
  const R = _(void 0), M = L((N) => {
    N ? (f(T.current.page), h(1)) : R.current && (clearTimeout(R.current), R.current = void 0, f(($) => (queueMicrotask(() => T.current.goToPage($)), $))), Zt(e, { book: N }), l(N);
  }, [e]), F = L(() => M(!c), [M, c]), P = L((N, $) => {
    f(N), b($), clearTimeout(R.current), R.current = setTimeout(() => {
      R.current = void 0, Lr(N, "cover") !== Lr(T.current.page, "cover") && (T.current.syncedAt = performance.now(), T.current.goToPage(N));
    }, US);
  }, []);
  D(() => () => clearTimeout(R.current), []), D(() => {
    if (!u) return;
    i.current || f(a);
    const N = setTimeout(() => {
      var $;
      R.current || performance.now() - T.current.syncedAt < WS || ($ = i.current) == null || $.goToPage(a);
    }, jS);
    return () => clearTimeout(N);
  }, [a, u, i]);
  const E = r[n], [I, O] = A(null);
  return D(() => {
    if (O(null), !u || E || n !== "translated") return;
    let N = !1;
    return o().then(($) => {
      N || O($);
    }), () => {
      N = !0;
    };
  }, [u, E, n, o]), j(
    () => ({ on: u, pane: n, pdf: E ?? I, page: d, pageTo: Math.max(d, g), zoom: y, desk: m, lit: v, history: x, handle: i, setOn: M, toggle: F, toggleLamp: k, onPage: P, onZoom: h, onDesk: w, onLit: S }),
    [u, n, E, I, d, g, y, m, v, x, i, M, F, k, P]
  );
}
const qS = ["ink"], VS = { crop: "截图：书本里还不能用" };
function XS() {
  const e = Yf(), { boot: t, panes: n, session: r } = e, o = uS({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: a } = o, s = mS(o), i = _(null), c = L((pe, Le, bt = "跳转") => {
    var ea;
    a(bt), (ea = i.current) == null || ea.goToPage(pe), e.goToPage(pe, Le);
  }, [a, e.goToPage]), l = L((pe, Le, bt = "跳转") => {
    a(bt), e.jumpToAnchor({ block_id: pe }, Le);
  }, [a, e.jumpToAnchor]), u = L((pe) => c(pe, void 0, "目录"), [c]), d = L((pe) => l(pe, void 0, "目录"), [l]), f = L((pe) => c(pe, void 0, "页码"), [c]), g = Zv(e.viewStateKey), b = g.panel, y = g.setPanel, h = b !== null, m = B0(), { reserveRight: w } = m, v = h || w > 0, S = b ? Hw(b) : 0, k = h ? S : w, x = rS(e, a), { finder: T, findTerm: R } = x, M = !!T && x.pinned, [F, P] = A(!1), E = F && x.pinned, I = L(() => {
    y(null);
  }, []);
  H0(w, b, I);
  const { liveTranslationVisible: O, setLiveTranslationVisible: N, paneComposition: $, liveToggles: K, sourceViewOnly: W, visiblePdfMode: V } = F0(
    e,
    h,
    D0(e.shell.shellWidth, v || M || E)
  );
  bS(e, W);
  const ce = b || (e.mode === "compare" ? "compare" : "reading"), { docDark: ie, toggleDocDark: X } = x0(), { latestLivePage: de, jumpToLatestLivePage: Z, offerCompletion: J, setCompletionDismissedKey: Y, sourcePaneAction: re } = z0(e, {
    liveTranslationVisible: O,
    setLiveTranslationVisible: N,
    liveToggles: K,
    sourceViewOnly: W,
    visiblePdfMode: V
  }), te = L((pe) => {
    const Le = O0(pe, e.liveTranslationAvailable);
    Le !== null && N(Le), e.setModeKeepingPage(pe);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), ae = L((pe) => {
    y(pe);
  }, []), [ee] = A(n0), B = L((pe) => e.jumpToAnchor({ block_id: pe }), [e.jumpToAnchor]), ne = L((pe) => l(pe, void 0, "待改"), [l]), oe = w0(e.sourceOnly ? "" : r.jobId, e.currentPage, ne), [he, ke] = A(null), be = l, { bookmarks: fe, onPdfOutline: Se, onPdfDocument: me, zoomItem: U, setZoomItem: ue, zoomBlock: we, closeZoom: Ce, zoomDocuments: Oe } = vS(e), { blockEdit: Ne, editBlock: Ue, revisedBlocks: je } = X0(e, V, ee), [qe, tt] = A(null), Je = L(() => tt(null), []), nt = Wy({ documentId: r.documentId, jobId: r.jobId }), [Ye, ut] = A(!1), _e = Ye ? null : r.translatedLayout, Fe = e.sessionFiles.translatedUrl, ze = _(null), We = L(() => {
    var pe;
    if (!Fe) return Promise.resolve(null);
    if (((pe = ze.current) == null ? void 0 : pe.url) !== Fe) {
      const Le = yi(Fe).catch((bt) => (console.warn("[reader] 译文 PDF 没读到：", bt), ze.current = null, null));
      ze.current = { url: Fe, promise: Le };
    }
    return ze.current.promise;
  }, [Fe]), ge = KS({
    persistenceKey: e.viewStateKey,
    available: V !== "compare" && e.showHud,
    pane: V === "translated" ? "translated" : "source",
    documents: Oe,
    loadTranslatedPdf: We,
    currentPage: e.currentPage,
    goToPage: e.goToPage,
    handle: i
  }), Ot = L(() => {
    ge.on && ge.setOn(!1), (!ge.on || e.spread === "off") && e.toggleSpread();
  }, [ge, e.spread, e.toggleSpread]);
  nh({
    toggleDocDark: ge.on ? void 0 : X,
    mode: V,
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
    contributionStore: q,
    contributions: G,
    pageLayers: le,
    compareVersion: ye,
    textMarks: se,
    menuSections: ve,
    pointerTakenId: Ae
  } = U0(e, m, {
    translationVersions: nt,
    bookmarks: fe,
    regionHover: ee,
    assistantPanel: b,
    closeAssistant: I,
    openAssistant: ae,
    visiblePdfMode: V,
    changeWorkspace: te,
    jumpToBlockIn: be,
    zoomDocuments: Oe,
    editBlock: Ne.available && !Ne.blockedReason ? Ue : null,
    translatedPane: H,
    panelHost: he,
    goToPage: c
  }), Qo = !!Ae, [fl, hl] = A([]), ml = j(() => ({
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
    regionHover: ee,
    jumpToBlock: B,
    revisedBlocks: je,
    onPdfOutline: Se,
    onPdfDocument: me,
    zoomBlock: we,
    textMarks: se,
    pageLayers: le,
    editBlock: Ne.available ? Ue : void 0,
    blockEdit: Ne,
    editShowsSource: V !== "compare",
    findTerm: T === "search" ? R : "",
    compareVersion: ye,
    translatedLayout: _e,
    pointerTaken: Qo,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: W,
    download: e.download,
    goToPage: f,
    assistant: { select: ae, close: I },
    docDark: ie,
    toggleDocDark: X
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
    ee,
    B,
    je,
    Se,
    me,
    we,
    se,
    le,
    Ne,
    Ue,
    V,
    T,
    R,
    ye,
    _e,
    Qo,
    e.sourceOnly,
    W,
    e.download,
    f,
    ae,
    I,
    ie,
    X
  ]), pl = j(() => ({
    currentPage: ge.on ? ge.page : e.currentPage,
    numPages: n.hudNumPages
  }), [ge.on, ge.page, e.currentPage, n.hudNumPages]), gl = [
    ki,
    `is-workspace-${ce}`,
    h ? "is-assistant-open" : "",
    T ? "is-finder-open" : "",
    M ? "is-sidebar-pinned" : "",
    E ? "is-toc-docked" : "",
    $.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ p(Up, { api: z, store: q, children: /* @__PURE__ */ p(Km, { value: ml, hud: pl, children: /* @__PURE__ */ C(
    "div",
    {
      className: gl,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": ce,
      "data-pointer-taken": Ae || void 0,
      onContextMenu: (pe) => {
        const Le = S0(pe);
        if (!Le) return;
        const bt = [
          ...tb(),
          ...Ua(G, { ...Co(pe), page: Le.page })
        ];
        !bt.length && !ve.length || (pe.preventDefault(), hl(bt), tt(Le));
      },
      children: [
        /* @__PURE__ */ C("div", { className: "reader-workspace", children: [
          E ? /* @__PURE__ */ p(Fs, { bookmarks: fe, onJumpPage: u, onJumpBlock: d, pinned: !0, docked: !0, onPinChange: P }) : null,
          /* @__PURE__ */ p(_0, { state: x, bookmarkScope: e.viewStateKey, issues: oe, journal: o, outline: fe }),
          /* @__PURE__ */ C("div", { className: "reader-stage", children: [
            /* @__PURE__ */ p(
              Lp,
              {
                mode: V,
                documentReady: !!r.jobId,
                sourceViewOnly: W,
                onModeChange: te,
                compareExtra: /* @__PURE__ */ p(ro, { place: "compare" }),
                liveTranslation: K.topBarPill ? {
                  visible: O,
                  state: e.liveTranslation,
                  onToggle: () => N((pe) => !pe),
                  latestPage: O ? de : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: Z
                } : null,
                completion: J ? {
                  onOpenCompare: () => {
                    Y(e.viewStateKey), te("compare");
                  }
                } : null,
                start: /* @__PURE__ */ p(lh, { onBeforeClose: r.prepareClose })
              }
            ),
            E ? null : /* @__PURE__ */ p(Fs, { bookmarks: fe, onJumpPage: u, onJumpBlock: d, pinned: F, onPinChange: P }),
            /* @__PURE__ */ p(h0, { active: b }),
            /* @__PURE__ */ p(sb, { menuItemsAt: (pe) => Ua(G, pe) }),
            /* @__PURE__ */ p(
              Tp,
              {
                paneComposition: $,
                markdownSplit: h,
                assistantSplit: v,
                fixedPanelWidth: S,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: re
              }
            ),
            ge.on ? /* @__PURE__ */ p(zS, { book: ge }) : null,
            /* @__PURE__ */ p(Nv, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ p(
              Gv,
              {
                mode: V,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ p(a0, { open: T, onToggle: x.toggleSidebar, issueCount: oe.issues.length }),
                leftSlot: /* @__PURE__ */ p(T0, { edit: Ne }),
                toolsSlot: /* @__PURE__ */ p(ro, { place: "bottom", without: ge.on ? qS : void 0, off: ge.on ? VS : void 0 }),
                spread: { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: V !== "compare", onToggle: Ot },
                book: {
                  on: ge.on,
                  available: V !== "compare",
                  zoom: ge.zoom,
                  pageTo: ge.pageTo,
                  tray: /* @__PURE__ */ p(kS, { history: ge.history, desk: ge.desk, lit: ge.lit, onLamp: ge.toggleLamp }),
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
              "data-dock": k ? "extension" : h ? "panel" : void 0,
              style: k ? { "--reader-dock-width": `${k}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ p(jw, { active: b }),
                /* @__PURE__ */ p("div", { className: "reader-dock-body", ref: ke })
              ]
            }
          )
        ] }),
        h && !S ? /* @__PURE__ */ p(Iv, {}) : null,
        /* @__PURE__ */ p(
          L0,
          {
            session: r,
            zoomDocuments: Oe,
            translatedLayout: _e,
            zoomItem: U,
            setZoomItem: ue,
            closeZoom: Ce,
            visiblePdfMode: V
          }
        ),
        /* @__PURE__ */ p(k0, { menu: qe, onClose: Je, actions: fl, sections: ve }),
        /* @__PURE__ */ p(yg, { extensions: rr }),
        /* @__PURE__ */ p(t0, {}),
        /* @__PURE__ */ p(pS, { page: s.peekingFrom })
      ]
    }
  ) }) });
}
function vk() {
  return /* @__PURE__ */ p(XS, {});
}
export {
  Vr as I,
  Tg as N,
  gk as P,
  vk as R,
  XS as a,
  yk as b,
  bk as c,
  dy as d,
  yc as e,
  cg as f,
  ig as g,
  Lo as h,
  Ji as i,
  mk as j,
  pk as k,
  ia as l,
  bg as m,
  vg as n,
  hk as o,
  dk as p,
  lt as q,
  fk as r,
  wk as s,
  et as u
};
//# sourceMappingURL=ReaderApp-DbYk8vbn.js.map

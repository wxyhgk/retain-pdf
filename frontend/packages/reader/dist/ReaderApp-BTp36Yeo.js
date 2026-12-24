var Lc = Object.defineProperty;
var Ao = (e) => {
  throw TypeError(e);
};
var $c = (e, t, n) => t in e ? Lc(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var No = (e, t, n) => $c(e, typeof t != "symbol" ? t + "" : t, n), _o = (e, t, n) => t.has(e) || Ao("Cannot " + n);
var Yt = (e, t, n) => (_o(e, t, "read from private field"), n ? n.call(e) : t.get(e)), Lo = (e, t, n) => t.has(e) ? Ao("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), $o = (e, t, n, r) => (_o(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as L, jsx as g, Fragment as ke } from "react/jsx-runtime";
import { useState as x, useEffect as C, useMemo as j, useCallback as A, useRef as N, useLayoutEffect as Ce, memo as Vt, createContext as Jt, useContext as Tt, Fragment as Vn, forwardRef as Cc, useImperativeHandle as Hr, useSyncExternalStore as _t, Component as Dc, Suspense as Ur, lazy as jr, useId as ws } from "react";
import { pdfjs as Fn, Page as Oc, Document as Fc } from "react-pdf";
import { requireAdapter as Xt, getReaderAdapters as Xe } from "./adapters.js";
import { resolveReaderDownloadName as zc, resolveReaderDownloadUrls as Bc, READER_PROGRESS_COPY as ut, trimString as zn, READER_DOWNLOAD_ACTIONS as Hc, disabledReason as Uc } from "./runtime/state.js";
import { r as jc, b as Wc } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as mr, isFinishedJobStatus as gn } from "@retainpdf/domain/job";
import { n as Ss, d as Kc, f as Zn, k as Co, b as qc, c as Vc, j as He, p as st, g as Jc, l as at, i as ks } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as Xc } from "@retainpdf/api/documents";
import { isReaderTransportError as Gc, createReaderTransportError as Yc } from "./contracts.js";
import { toast as pr, Toaster as Zc } from "sonner";
import { ChevronLeft as Ts, PenLine as Bn, ZoomIn as Qc, Check as Wr, X as gt, Copy as Kr, ChevronUp as el, ChevronDown as Hn, History as tl, LoaderCircle as nl, Pin as Es, LogOut as rl, FileText as Ps, Columns2 as Ms, Languages as Rs, Radio as ol, ArrowDownToLine as al, CheckCircle2 as sl, StickyNote as xs, MessageSquareText as il, Trash2 as qr, Pencil as cl, NotebookPen as Vr, FileImage as ll, MessageCircle as Is, Scan as ul, GitCompareArrows as dl, Highlighter as As, MessageSquarePlus as Ns, CodeXml as fl, Eraser as hl, Undo2 as ml, BookText as pl, ChevronRight as _s, Minus as Ls, Plus as $s, ArrowLeft as gl, Play as yl, Activity as bl, CircleHelp as vl, Download as wl, Bookmark as Sl, BookOpen as kl, Contrast as Tl, Search as Cs, PinOff as El } from "lucide-react";
import { Button as J, Textarea as Ds, IconButton as Mt, Input as Jr } from "@retainpdf/ui";
import { e as Os, m as Pl, a as Fs, c as Ml } from "./markdown-math-B8jhIfTG.js";
import { createPortal as Xr } from "react-dom";
const Rl = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, xl = "", Il = Object.freeze({
  progress: "retainpdf-reader-progress"
}), Gr = (e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, nS = (...e) => {
  var n;
  return (((n = Xe()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, rS = () => {
  var e, t;
  return ((t = (e = Xe()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, dt = () => Xt("defaultReaderDataPort"), Do = () => Xt("defaultReaderPageConfigPort"), Oo = {
  get apiPrefix() {
    return dt().apiPrefix;
  },
  fetchProtected: (...e) => dt().fetchProtected(...e),
  loadMarkdownPayload: (e) => dt().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => dt().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => dt().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => dt().loadJobPayload(e),
  loadReaderPayload: (e, t) => dt().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => dt().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return dt().liveTranslation;
  }
}, zs = {
  messageTargetOrigin: () => Do().messageTargetOrigin(),
  readerJobId: () => Do().readerJobId()
}, Bs = () => {
  var e;
  return ((e = Xe()) == null ? void 0 : e.liveTranslation) ?? null;
}, Kt = () => {
  var t;
  const e = Xe();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, et = () => {
  const e = Xe();
  if (e != null && e.sessionData) return e.sessionData;
  const t = e == null ? void 0 : e.defaultReaderDataPort;
  if (!t) throw new Error("Reader adapter missing: defaultReaderDataPort (call setReaderAdapters)");
  return {
    loadReaderPayload: t.loadReaderPayload,
    // 旧宿主 / 测试替身可能没有这个方法：缺了就是 undefined，session 照旧一并加载。
    loadReaderOptionalArtifacts: t.loadReaderOptionalArtifacts,
    loadJobPayload: t.loadJobPayload,
    fetchDocumentByJobId: (...n) => Xt("fetchDocumentByJobId")(...n),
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
}, Al = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, Nl = () => {
  var e, t;
  return ((t = (e = Xe()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, _l = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, Ll = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? zc(...e);
}, $l = (...e) => {
  var t, n;
  return ((n = (t = Xe()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Bc(...e);
}, Cl = (...e) => Xt("downloadProtectedResource")(...e), Dl = (...e) => Xt("failDownloadToast")(...e), oS = (e, t) => Xt("resolveMarkdownAssetUrl")(e, t), Fo = "/api/v1", Hs = 2 * 1024 * 1024, Ol = [500, 2e3];
function Us(e, { onFailure: t, retryDelays: n = Ol } = {}) {
  const r = new Fn.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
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
let zo = !1;
function js() {
  if (zo)
    return;
  const e = Kt().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Fn.GlobalWorkerOptions.workerSrc = e, zo = !0);
}
const Fl = 48 * 1024 * 1024;
function zl(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Bl = 2, Ve = /* @__PURE__ */ new Map();
function gr(e, t) {
  Ve.delete(e), Ve.set(e, t);
}
function Bo(e) {
  if (Ve.size < Bl) return;
  const t = Ve.keys().next().value;
  t && Ve.delete(t);
}
async function Hl(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function Yr(e, t = Kt().fetchProtected, n = {}) {
  var u, d, f, m, y, h, p, b, w;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Ve.has(r)) {
    const v = Ve.get(r);
    return gr(r, v), v;
  }
  const o = new AbortController(), a = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", a, { once: !0 });
  let s;
  try {
    s = await t(r, { signal: o.signal });
  } finally {
    (y = (m = n.signal) == null ? void 0 : m.removeEventListener) == null || y.call(m, "abort", a);
  }
  if (!s.ok) {
    const v = new Error(`读取 PDF 失败 (${s.status})`);
    v.status = s.status;
    const S = await Hl(s);
    throw S && (v.reason = S), v;
  }
  const i = Ul(r, s, t);
  if (i) {
    o.abort();
    const v = { ranged: i };
    return Bo(), Ve.set(r, v), v;
  }
  (p = (h = n.signal) == null ? void 0 : h.addEventListener) == null || p.call(h, "abort", a, { once: !0 });
  let c;
  try {
    c = await s.arrayBuffer();
  } finally {
    (w = (b = n.signal) == null ? void 0 : b.removeEventListener) == null || w.call(b, "abort", a);
  }
  const l = { data: new Uint8Array(c) };
  return Ve.has(r) ? gr(r, l) : (Bo(), Ve.set(r, l)), l;
}
function Ul(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < Fl ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const jl = { file: null, loading: !1, error: "" }, Wl = { file: null, loading: !0, error: "" };
function Kl(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = x(null);
  if (C(() => {
    if (t || !n) return;
    const s = Ve.get(n);
    if (s) {
      gr(n, s);
      return;
    }
    const i = new AbortController();
    return Yr(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return jl;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = Ve.get(n);
  return a ? { file: a, loading: !1, error: "" } : Wl;
}
async function Ws(e, t) {
  js();
  const n = await Yr(Gr(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = Kt(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: Hs,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await Fn.getDocument({ ...o, data: n.data }).promise;
  let a = () => {
  };
  const s = new Promise((c, l) => a = l);
  s.catch(() => {
  });
  const i = Fn.getDocument({ ...o, range: Us(n.ranged, { onFailure: (c) => a(c) }) });
  try {
    return await Promise.race([i.promise, s]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function ql() {
  const e = () => {
    var r;
    return jc(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = x(e);
  return C(() => {
    var i, c, l, u;
    const r = () => n(e()), o = (c = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : c.bind(globalThis.history), a = (u = (l = globalThis.history) == null ? void 0 : l.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let s = !1;
    if (o && a)
      try {
        const d = (f) => function(...m) {
          const y = f.apply(this, m);
          return r(), globalThis.dispatchEvent(new Event("pushstate")), globalThis.dispatchEvent(new Event("replacestate")), globalThis.dispatchEvent(new Event("locationchange")), y;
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
function Vl() {
  const e = ql(), t = j(() => _l(zs), [e]), n = j(() => Nl(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Jl(e) {
  const {
    routeDocumentId: t,
    jobId: n,
    sessionIdentity: r,
    sessionIdentityRef: o,
    documentIdRef: a,
    sessionJobIdRef: s,
    switchToSourceMode: i
  } = e, [c, l] = x({
    documentId: "",
    jobId: ""
  }), [u, d] = x({
    documentId: "",
    jobId: ""
  }), f = c.documentId === t ? c.jobId : "", m = u.documentId === t ? u.jobId : "", y = n || f, [h, p] = x({
    jobId: "",
    documentId: ""
  }), b = h.jobId === y ? h.documentId : "", w = t || b, v = !!t && !y, [S, k] = x(null), E = (S == null ? void 0 : S.sessionIdentity) === r && S.documentId === w ? S : null, P = v || !!E, I = A((D) => {
    const M = `${D.documentId || ""}`.trim();
    if (!M || a.current && a.current !== M) return;
    if (!a.current && s.current)
      p({
        jobId: s.current,
        documentId: M
      });
    else if (!a.current)
      return;
    const T = `${D.revision || ""}`.trim() || `${Date.now()}`;
    k({
      documentId: M,
      revision: T,
      sessionIdentity: o.current
    }), i();
  }, []);
  C(() => {
    k((D) => D && D.sessionIdentity !== r ? null : D);
  }, [r]);
  const _ = A((D) => {
    switch (D.type) {
      case "resolved-document-job":
        l({ documentId: D.documentId, jobId: D.jobId });
        break;
      case "cleared-resolved-document-job":
        l({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: D.documentId, jobId: D.jobId });
        break;
      case "resolved-job-document":
        p((M) => M.jobId === D.jobId && M.documentId === D.documentId ? M : { jobId: D.jobId, documentId: D.documentId });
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
    resolvedDocumentJob: c,
    setResolvedDocumentJob: l,
    missingDocumentJob: u,
    setMissingDocumentJob: d,
    documentJobId: f,
    rejectedDocumentJobId: m,
    sessionJobId: y,
    resolvedJobDocument: h,
    setResolvedJobDocument: p,
    jobDocumentId: b,
    documentId: w,
    sourceOnly: v,
    committedDocumentSource: S,
    setCommittedDocumentSource: k,
    activeCommittedDocumentSource: E,
    sourceViewOnly: P,
    refreshCommittedDocument: I,
    applyIdentityEvent: _
  };
}
function Ho(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Xl(e) {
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
function Uo(e, t) {
  return Gr(mr(e, t));
}
function Gl(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function Yl(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !Gl(a, t))
      return a.replace(/\.pdf$/i, "");
  }
  return "";
}
function yr({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: Il.progress,
        stage: n,
        percent: e,
        text: t
      },
      zs.messageTargetOrigin()
    );
  } catch {
  }
}
function Un(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), yr({ percent: t, text: n, stage: r });
}
function Zl(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, c] = x(null), [l, u] = x(null), [d, f] = x(""), [m, y] = x(0), h = d === n ? i : null, p = d === n ? l : null, b = Ho(h), w = gn(b), v = A(() => {
    y((_) => _ + 1);
  }, []), S = A((_) => {
    c(_.jobPayload), u(_.manifestPayload), f(_.sessionIdentity);
  }, []), k = A((_) => {
    c(null), u(null), f(_);
  }, []), E = N(""), P = N(""), I = A(async () => {
    const _ = o.current;
    if (!_ || E.current === _) return;
    const D = et().loadJobPayload;
    if (typeof D != "function") return;
    const M = a.current.value;
    E.current = _;
    try {
      const T = await D(_);
      if (s.current || a.current.value !== M || o.current !== _ || !T || typeof T != "object")
        return;
      const R = Ho(T);
      c(T), f(r.current), !gn(R) && P.current === _ && (P.current = ""), R === "succeeded" && P.current !== _ && (P.current = _, y(($) => $ + 1));
    } catch {
    } finally {
      E.current === _ && (E.current = "");
    }
  }, []);
  return C(() => {
    P.current = "";
  }, [n]), C(() => {
    if (!t || w || !h) return;
    const _ = window.setInterval(() => {
      document.visibilityState !== "hidden" && I();
    }, 1e3);
    return () => window.clearInterval(_);
  }, [w, I, h, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: h,
    scopedManifestPayload: p,
    jobStatus: b,
    jobTerminal: w,
    jobRefreshRevision: m,
    refreshJobArtifacts: v,
    refreshJobStatus: I,
    publishPayload: S,
    clearPayload: k
  };
}
function br(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function Ql(e, t) {
  e(t), br(t);
}
function eu(e) {
  const [t, n] = x(e ? "source" : "compare"), r = A((a) => {
    e && a !== "source" || (n(a), br(a));
  }, [e]), o = A((a) => {
    Ql(n, a);
  }, []);
  return C(() => (e && document.documentElement.classList.add("reader-source-only"), br(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function jo(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function tu(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: jo(n.active_job_id),
    activeVersionId: jo(n.active_version_id)
  };
}
function nu(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function ru(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function ou(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const au = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function su(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = au.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function iu(e) {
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
async function vr(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: a, setBoot: s } = e;
  if (!t || a.isInactive())
    return null;
  Un(s, r, n, "download");
  const i = await Yr(t, Kt().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (Un(s, o, n, "download"), i);
}
async function cu(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Un(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let a = null, s = null;
  t && o.push(
    vr({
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
    vr({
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
function lu(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function uu({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Xc,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(lu(o.href, t, a)), !0);
}
function du(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Pe = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Zr = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Pe(t[0]), Pe(t[1]), Pe(t[2])];
};
function Zt([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function Ks(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Pe(t.index));
  if (n < 0 || !(Pe(t.width) > 0) || !(Pe(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(Pe) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: Zr(c.fill) }] : [];
  }), o = Wo(t.blocks), a = Qn(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: Qn([c.cover])[0] ?? null, rules: Qn(c.rules), blocks: Wo(c.blocks) }] : [];
  });
  return { index: n, width: Pe(t.width), height: Pe(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function Qn(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Pe) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Zr(n.fill) }] : [];
  });
}
function Wo(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = Pe(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((a) => {
      const s = a, i = (Array.isArray(s.items) ? s.items : []).flatMap((c) => {
        const l = c;
        return typeof l.tex == "string" ? [{
          x: Pe(l.x),
          tex: l.tex,
          display: !!l.display,
          w: Pe(l.w),
          h: Pe(l.h),
          d: Pe(l.d),
          ...typeof l.svg == "string" && l.svg ? { svg: l.svg } : {}
        }] : typeof l.t == "string" && l.t ? [{
          x: Pe(l.x),
          t: l.t,
          ...l.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof l.font == "string" && l.font ? { font: l.font } : {}
        }] : [];
      });
      return { text: `${s.text || ""}`, x: Pe(s.x), baseline: Pe(s.baseline), width: Pe(s.width), justified: !!s.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Zr(n.color), lines: o }];
  });
}
function fu(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = Ks(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function hu(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Pe(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return fu(a, o);
}
const mu = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), pu = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function gu(e) {
  const t = `${e || ""}`.trim();
  return mu.has(t) ? t : "not_kept";
}
const Ko = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, yu = (e) => `RPR ${e}`;
async function wr(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = Ko(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: gu(a.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const b of Array.isArray(a.pages) ? a.pages : []) {
    const w = b, v = Math.floor(Pe(w.index));
    v >= 0 && c.set(v + 1, `${w.url || `${r}/pages/${v}`}`);
  }
  const l = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((b) => {
    const w = b;
    return w.family && w.url ? [{ key: `${w.key || ""}` || void 0, family: yu(`${w.family}`), weight: Pe(w.weight) || 400, url: `${w.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((b) => `${b}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((b) => Math.floor(Pe(b))) : [], m = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(b) {
      const w = f.indexOf(b - 1);
      return w >= 0 ? w + 1 : null;
    }
  } : null, y = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), p = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: m,
    loadPage(b) {
      const w = c.get(b);
      if (!w) return Promise.resolve(null);
      let v = y.get(b);
      return v || (v = n(w).then(async (S) => S.ok ? Ks(Ko(await S.json())) : null).catch(() => null), y.set(b, v)), v;
    },
    loadMath(b) {
      let w = h.get(b);
      return w || (w = n(`${r}/${b.replace(/^\/+/, "")}`).then(async (v) => v.ok ? v.text() : null).catch(() => null), h.set(b, w)), w;
    },
    async loadFont(b) {
      const w = await n(b.url);
      if (!w.ok) throw new Error(`字体 HTTP ${w.status}`);
      return w.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: p };
}
function bu(e, t = fetch) {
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
function qs(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const qo = /* @__PURE__ */ new Set();
async function vu(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (qo.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), qo.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Vs(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await vu(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function wu() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const Su = 5e3, ku = 360;
function Js() {
  try {
    const e = Oo.fetchProtected;
    return {
      apiPrefix: Oo.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? Gr(t) : t, n))
    };
  } catch {
    return null;
  }
}
function Tu(e, t) {
  const [n, r] = x({ status: "idle" }), [o, a] = x(0), s = N(wu()).current, i = N(Js()).current;
  C(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const y = await hu(s);
        d = y ? bu(y) : null;
      } else {
        const y = await wr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!y.source) {
          if (u) {
            const h = pu.has(y.reason || "");
            r((p) => p.status === "generating" || h ? { status: "generating" } : { status: "unavailable", reason: y.reason || "not_kept", generate: y.generate });
          }
          return;
        }
        d = y.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, m = await Vs(f.fonts, (y) => f.loadFont(y));
      if (u) {
        if (!m) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: qs(f.fonts) });
      }
    })().catch((d) => {
      console.warn("[render-layout] 版面没读到：", d), u && r({ status: "unavailable", reason: "failed", generate: null });
    }), () => {
      u = !1;
    };
  }, [s, t, e, i, o]);
  const c = n.status === "unavailable" ? n.generate : null, l = A(() => {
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
  return C(() => {
    if (n.status !== "generating" || !i) return;
    let u = 0;
    const d = setInterval(() => {
      if (u += 1, u > ku) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      wr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((m) => m + 1));
      }).catch(() => {
      });
    }, Su);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const Eu = 3e3, Pu = ["erase", "tables"];
function Mu(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function Ru(e) {
  return !!(e && e.fonts.length && Pu.every((t) => e.features.has(t)));
}
async function xu(e, { signal: t, waitMs: n = Eu } = {}) {
  const r = Js();
  if (!e || !r || Mu()) return null;
  const o = (async () => {
    const c = (await wr(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !Ru(c) || t != null && t.aborted ? null : await Vs(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: qs(c.fonts) } : null;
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
const Pn = {
  regions: null,
  metadata: null
};
function Iu(e) {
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
    jobRefreshRevision: y,
    sessionEpochRef: h,
    closingRef: p,
    activeLoadAbortRef: b
  } = e, [w, v] = x(""), [S, k] = x(""), [E, P] = x(null), [I, _] = x(null), [D, M] = x(null), [T, R] = x(!1), [$, O] = x(""), [W, Q] = x([]), [q, se] = x(!1), [fe, ce] = x(() => ({
    source: null,
    translated: null
  })), [V, ye] = x(
    Pn
  ), [ne, ee] = x({
    loading: !0,
    percent: 4,
    text: ut.boot,
    stage: "progress",
    failed: !1
  });
  return C(() => {
    const te = new AbortController(), Te = h.current.value, ie = iu({
      sessionEpochRef: h,
      closingRef: p,
      abort: te,
      sessionEpoch: Te
    });
    b.current = te;
    const oe = et();
    if (p.current)
      return te.abort(), () => {
        b.current === te && (b.current = null);
      };
    let ae = !1;
    function z(ue, ve) {
      ie.markFailed(), se(!0), ee({
        loading: !1,
        percent: 100,
        text: ue,
        stage: "failed",
        failed: !0
      }), yr({ percent: 100, text: ve, stage: "failed" });
    }
    function X() {
      R(!0), ae || se(!0), ee({
        loading: !1,
        percent: 100,
        text: ut.ready,
        stage: "ready",
        failed: !1
      }), yr({ percent: 100, text: ut.ready, stage: "ready" });
    }
    function G() {
      return l != null && l.documentId ? Uo(
        l.documentId,
        l.revision
      ) : Rl() ? xl : oe.resolveResourceUrl(mr(r));
    }
    async function le() {
      var re;
      let ue = { activeJobId: "", activeVersionId: "" };
      try {
        const pe = await ((re = oe.fetchDocument) == null ? void 0 : re.call(oe, r));
        pe && (ue = tu(pe));
      } catch {
      }
      const ve = nu({
        link: ue,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!l
      });
      if (ve.kind === "follow-active-job") {
        if (ie.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: ve.jobId
        }), ve.activeVersionId ? (l || u({
          type: "committed-source",
          documentId: r,
          revision: ve.activeVersionId,
          sessionIdentity: c
        }), m("source")) : m("compare");
        return;
      }
      if (ve.kind === "open-committed-source") {
        if (ie.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: ve.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const he = G();
      if (ie.isInactive()) return;
      v(he), k(""), O(""), f(c);
      const H = await vr({
        url: he,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: ie,
        setBoot: ee
      });
      if (!ie.isInactive()) {
        if (!H) {
          z("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        P(H), X();
      }
    }
    async function we() {
      var Ye;
      const ue = !l, ve = !!(ue && oe.loadSessionSnapshot && oe.loadReaderOptionalArtifacts), he = ve ? oe.loadReaderOptionalArtifacts(t) : null, H = await ((Ye = oe.loadSessionSnapshot) == null ? void 0 : Ye.call(oe, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: ue && !ve
      })), re = H ? {
        jobPayload: H.sourcePayload,
        manifestPayload: H.manifestPayload,
        readerMetadata: H.readerMetadata,
        regionsPayload: H.regions,
        readerErrors: H.readerErrors
      } : await oe.loadReaderPayload(t, {
        includeOptionalArtifacts: ue
      });
      if (ie.isInactive()) return;
      let pe = null;
      if (n && !r)
        if (H && H.linkedDocument !== void 0)
          pe = H.linkedDocument;
        else {
          try {
            pe = await oe.fetchDocumentByJobId(Fo, t);
          } catch {
          }
          if (ie.isInactive()) return;
        }
      const Ne = Xl(re.jobPayload) || `${(pe == null ? void 0 : pe.document_id) || ""}`.trim();
      Ne && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Ne
      });
      const Ie = ru({
        payloadDocumentId: Ne,
        linkedActiveJobId: `${(pe == null ? void 0 : pe.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(pe == null ? void 0 : pe.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (Ie.kind === "restore-committed-source") {
        if (ie.isInactive()) return;
        u({
          type: "committed-source",
          documentId: Ie.documentId,
          revision: Ie.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const Le = oe.resolveReaderSourcePdf(re.manifestPayload), Ue = oe.resolveReaderTranslatedPdfUrl(re.jobPayload, re.manifestPayload), je = typeof Le == "string" ? Le : oe.resolveReaderArtifactUrl(Le), Fe = r || Ne, ct = l != null && l.documentId ? Uo(
        l.documentId,
        l.revision
      ) : je || (Fe ? oe.resolveResourceUrl(mr(Fe)) : ""), Ge = l ? "" : Ue || "";
      v(ct || ""), k(Ge), O(Yl(re.jobPayload, t)), d({
        jobPayload: re.jobPayload || null,
        manifestPayload: re.manifestPayload || null,
        sessionIdentity: c
      });
      let We = null;
      const lt = () => (We = Ge ? xu(t, { signal: ie.signal }) : Promise.resolve(null), cu({
        sourceFinal: ct || "",
        translatedFinal: We.then((Ke) => Ke ? "" : Ge),
        fence: ie,
        setBoot: ee
      })), ze = !!(ct || Ge), Ae = he && ze ? lt() : null;
      Ae == null || Ae.catch(() => {
      });
      const Oe = (Ke) => {
        ie.isInactive() || (Q(l ? [] : Ss(Ke.regionsPayload)), ce(l ? { source: null, translated: null } : Kc(Ke.readerMetadata)), ye(l ? Pn : Ke.readerErrors ?? Pn), se(!0));
      };
      if (he ? (ae = !0, he.then(Oe)) : Oe(re), !ze) {
        z(ut.failed, ut.failed);
        return;
      }
      const Be = await (Ae ?? lt());
      if (Be.status !== "inactive") {
        if (Be.status === "incomplete") {
          z("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        P(Be.sourceBytes), _(Be.translatedBytes), M(await We ?? null), X();
      }
    }
    async function de() {
      R(!1), P(null), _(null), M(null), Q([]), se(!1), ce({ source: null, translated: null }), ye(Pn), Un(ee, 8, ut.metadata, "metadata");
      try {
        if (s) {
          await le();
          return;
        }
        if (!t) {
          z(ut.failed, ut.failed);
          return;
        }
        await we();
      } catch (ue) {
        if (ie.isClosedOrStale() || (ue == null ? void 0 : ue.name) === "AbortError") return;
        ie.markFailed();
        const ve = Number(ue == null ? void 0 : ue.status), he = `${(ue == null ? void 0 : ue.reason) || ""}`, H = su({ status: ve, reason: he, sessionJobId: t });
        if (H && (await uu({
          apiPrefix: Fo,
          documentId: H,
          expiredJobId: t
        }) || ie.isClosedOrStale()))
          return;
        if (ou({
          status: ve,
          reason: he,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), m("source");
          return;
        }
        const re = ue instanceof Error ? ue.message : ut.failed;
        z(re, re);
      }
    }
    return de(), () => {
      te.abort(), b.current === te && (b.current = null);
    };
  }, [t, r, o, a, s, i, l, y, n, c, u, d, f, m]), {
    sourceUrl: w,
    translatedUrl: S,
    sourceFile: E,
    translatedFile: I,
    translatedLayout: D,
    assetsReady: T,
    title: $,
    regions: W,
    regionsSettled: q,
    readerMetadata: fe,
    readerErrors: V,
    boot: ne
  };
}
function Au() {
  const e = N(!1), t = N(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = Vl(), s = N({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = N(a), c = N(""), l = N(""), u = N(() => {
  }), d = A(() => u.current(), []), f = Jl({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: a,
    sessionIdentityRef: i,
    documentIdRef: c,
    sessionJobIdRef: l,
    switchToSourceMode: d
  }), {
    sessionJobId: m,
    documentId: y,
    sourceOnly: h,
    sourceViewOnly: p
  } = f, { mode: b, setMode: w, switchSessionMode: v } = eu(p);
  u.current = () => {
    v("source");
  }, i.current = a, c.current = y, l.current = m;
  const S = Zl({
    sessionJobId: m,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: k,
    scopedManifestPayload: E,
    jobStatus: P,
    jobTerminal: I,
    jobRefreshRevision: _,
    refreshJobArtifacts: D,
    refreshJobStatus: M
  } = S, T = Iu({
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
    publishPayload: S.publishPayload,
    clearPayload: S.clearPayload,
    switchSessionMode: v,
    jobRefreshRevision: _,
    sessionEpochRef: s,
    closingRef: e,
    activeLoadAbortRef: t
  }), R = A(() => {
    var O;
    e.current = !0, (O = t.current) == null || O.abort();
  }, []), $ = j(
    () => ({
      fetchProtected: et().fetchProtected,
      jobId: m,
      jobPayload: k,
      manifestPayload: E,
      sourceUrl: T.sourceUrl,
      translatedUrl: T.translatedUrl,
      sourceOnly: p
    }),
    [m, k, E, T.sourceUrl, T.translatedUrl, p]
  );
  return {
    jobId: m,
    jobStatus: P,
    workflow: `${(k == null ? void 0 : k.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: I,
    documentId: y,
    sessionIdentity: a,
    sourceOnly: h,
    mode: b,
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
    download: $,
    refreshJobArtifacts: D,
    refreshJobStatus: M,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: R
  };
}
const Nu = 160, _u = 8, Lu = 0;
function $u() {
  const e = N(null), [t, n] = x(null), [r, o] = x(Lu), a = A((s) => {
    e.current = s, n(s);
  }, []);
  return C(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (l) => {
      !Number.isFinite(l) || l < Nu || o((u) => Math.abs(u - l) < _u ? u : l);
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
function Cu(e) {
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
const er = { source: 0, translated: 0 };
function Du(e, t) {
  const {
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    sourceUrl: a,
    translatedUrl: s,
    sourceFile: i,
    translatedFile: c
  } = e, l = `${(t == null ? void 0 : t.identityKey) || ""}\0${a}\0${s}`, u = N(l);
  u.current = l;
  const [d, f] = x(() => ({
    identity: l,
    pages: er
  })), [m, y] = x(() => ({ identity: l, tick: 0 })), h = d.identity === l ? d.pages : er, p = m.identity === l ? m.tick : 0, b = Cu({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: w } = b, v = A((M, T) => {
    u.current === l && f((R) => {
      const $ = R.identity === l ? R.pages : er;
      return $[T] === M && R.identity === l ? R : {
        identity: l,
        pages: { ...$, [T]: M }
      };
    });
  }, [l]), S = N(null), k = A(() => {
    S.current && clearTimeout(S.current);
    const M = l;
    S.current = setTimeout(() => {
      S.current = null, u.current === M && y((T) => ({
        identity: M,
        tick: T.identity === M ? T.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  C(() => (S.current && (clearTimeout(S.current), S.current = null), f((M) => M.identity === l && M.pages.source === 0 && M.pages.translated === 0 ? M : { identity: l, pages: { source: 0, translated: 0 } }), y((M) => M.identity === l && M.tick === 0 ? M : { identity: l, tick: 0 }), () => {
    S.current && (clearTimeout(S.current), S.current = null);
  }), [l]);
  const E = j(
    () => Math.max(h.source, h.translated),
    [h]
  ), P = w === "translated" ? h.translated : h.source || h.translated, I = t == null ? void 0 : t.userZoom, _ = t == null ? void 0 : t.shellWidth, D = `${l}-${p}-${I}-${n}-${h.source}-${h.translated}-${_}`;
  return {
    ...b,
    numPagesByPane: h,
    hudNumPages: E,
    primaryNumPages: P,
    metricsTick: p,
    onNumPages: v,
    onMetrics: k,
    rowSyncRevision: D
  };
}
const Re = "data-reader-page", Ee = "data-reader-pane", Jn = "data-natural-height", Xs = "reader-react-root", Gs = "reader-react-grid", Ys = "reader-react-scroll-shell", Sn = "reader-react-pdf-pane", Zs = "reader-react-pdf-page", jn = "reader-react-pdf-page-placeholder", Qr = "reader-react-pdf-page-slot";
function Wn(e, t) {
  const n = e != null ? `[${Re}="${e}"]` : `[${Re}]`;
  return t ? `${n}[${Ee}="${t}"]` : n;
}
function eo() {
  return `.${Qr}[${Re}]`;
}
function Kn(e) {
  return Number(e.getAttribute(Re));
}
const Qs = 0.25, qn = 1, Ou = 0.05, kn = 0.5, Fu = 16, zu = 8, ei = Fu + zu, Bu = 720;
function Ht() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function ti(e) {
  return Number.isFinite(e) && e < Bu;
}
function zt(e, t = Number.POSITIVE_INFINITY) {
  return ti(t) && (e === "source" || e === "translated") ? qn : kn;
}
function mt(e) {
  return Number.isFinite(e) ? Math.min(qn, Math.max(Qs, e)) : kn;
}
function yn(e, t) {
  const n = mt(Number(e) + t * Ou);
  return Math.round(n * 100) / 100;
}
function Hu(e) {
  return Math.round(mt(e) * 100);
}
function ni(e) {
  const n = (Number(e) || 0) - ei;
  return Math.max(160, Math.floor(n));
}
function Uu(e, t = kn) {
  const n = mt(t);
  return ni((Number(e) || 0) * n);
}
function ju(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${Ee}]`)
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
const Wu = 8;
function Ku(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Wu ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const ri = 200, qu = 960;
function Vu(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function Ju(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < qu ? "off" : e;
}
function Xu(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Gu(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Vo(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), a = Gu(Xu(e, n) + t, n);
  return Math.min(o, Math.max(1, a));
}
const Yu = [
  "markdown",
  "annotations"
], Zu = Yu;
function oi(e) {
  return Zu.includes(e);
}
const Qu = "retainpdf:reader:view:v1:", Jo = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), ed = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function ai() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Sr(e) {
  return `${e || ""}`.trim();
}
function td({
  documentId: e,
  jobId: t
}) {
  const n = Sr(e);
  if (n) return `document:${n}`;
  const r = Sr(t);
  return r ? `job:${r}` : "";
}
function si(e) {
  const t = Sr(e);
  return t ? `${Qu}${t}` : "";
}
function nd(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function rd(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!Jo.has(t) || !Jo.has(n) || t === n))
    return { left: t, right: n };
}
function od(e) {
  return e === null ? null : oi(e) ? e : void 0;
}
function ad(e) {
  return ed.has(e) ? e : void 0;
}
function ii(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = nd(t.anchor), r = Number(t.zoom), o = ad(t.mode), a = Vu(t.spread), s = rd(t.splitLayout), i = od(t.assistantPanel);
  return {
    schema: "retainpdf_reader_view_v1",
    ...n ? { anchor: n } : {},
    ...Number.isFinite(r) ? { zoom: Math.max(0.25, Math.min(1, r)) } : {},
    ...o !== void 0 ? { mode: o } : {},
    ...a !== void 0 ? { spread: a } : {},
    ...s !== void 0 ? { splitLayout: s } : {},
    ...i !== void 0 ? { assistantPanel: i } : {},
    updatedAt: Number.isFinite(Number(t.updatedAt)) ? Number(t.updatedAt) : 0
  };
}
function Je(e, t = ai()) {
  const n = si(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? ii(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Tn(e, t, n = ai()) {
  const r = si(e);
  if (!r || !n) return null;
  const o = Je(e, n), a = ii({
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
function sd(e, t, n = "") {
  var f;
  const [r, o] = x(() => {
    var m;
    return ((m = Je(n)) == null ? void 0 : m.zoom) ?? zt(e, Ht());
  }), a = N(r), s = N(n);
  a.current = r;
  const i = N(1), c = N(((f = Je(n)) == null ? void 0 : f.zoom) !== void 0);
  C(() => {
    var h;
    if (s.current === n) return;
    s.current = n;
    const m = (h = Je(n)) == null ? void 0 : h.zoom;
    c.current = m !== void 0;
    const y = m ?? zt(e, Ht());
    i.current = 1, a.current = y, o(y);
  }, [e, n]), C(() => {
    if (c.current) return;
    const m = zt(e, Ht()), y = a.current;
    Math.abs(m - y) < 5e-4 || (i.current = 1, a.current = m, o(m));
  }, [e]);
  const l = A((m, y) => {
    const h = mt(m), p = a.current;
    Math.abs(h - p) < 5e-4 || (i.current = (y == null ? void 0 : y.keepScroll) === !1 ? 1 : h / (p || 1), a.current = h, c.current = !0, Tn(s.current, { zoom: h }), o(h));
  }, []), u = A((m) => {
    l(yn(a.current, m));
  }, [l]), d = A((m) => {
    l(zt(m));
  }, [l]);
  return Ce(() => {
    const m = i.current;
    Math.abs(m - 1) < 1e-3 || (i.current = 1, ju(t == null ? void 0 : t.current, m));
  }, [r, t]), { userZoom: r, onZoomChange: l, stepZoom: u, resetZoom: d };
}
function id(e, t) {
  const [n, r] = x(() => {
    var u;
    return ((u = Je(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = N(n === "off" ? "cover" : n), a = N(e), s = N(n);
  s.current = n;
  const i = N(t);
  i.current = t, C(() => {
    var d;
    if (a.current === e) return;
    a.current = e;
    const u = ((d = Je(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const c = A((u) => {
    var d;
    u !== s.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), s.current = u, Tn(a.current, { spread: u }), r(u));
  }, []), l = A(() => {
    c(s.current === "off" ? o.current : "off");
  }, [c]);
  return { spread: n, setSpread: c, toggleSpread: l };
}
const cd = 160, ld = 3e-3, Xo = 50, ud = 16, dd = 800;
function fd(e, t = 0) {
  const n = t === 1 ? ud : t === 2 ? dd : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Xo, Math.min(Xo, r));
  return Math.exp(-o * ld);
}
function hd(e, t, n = 0) {
  return mt(e * fd(t, n));
}
function md(e) {
  return Math.round(mt(e) * 100) / 100;
}
function pd(e, t, n) {
  const r = mt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return mt(t) / r;
  const a = (o + ei) / r;
  return ni(a * mt(t)) / o;
}
function gd(e) {
  return Array.from(e.querySelectorAll(eo()));
}
function yd(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function bd(e, t, n) {
  let r = null;
  for (const s of gd(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = yd(i, t, n);
    if ((!r || c < r.distance) && (r = { el: s, rect: i, distance: c }), c === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: a } = r;
  return {
    page: o.getAttribute(Re) || "",
    pane: o.getAttribute(Ee) || "",
    fracX: (t - a.left) / a.width,
    fracY: (n - a.top) / a.height,
    clientX: t,
    clientY: n,
    pageWidth: a.width
  };
}
function vd(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function ci(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${eo()}[${Re}="${t.page}"][${Ee}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (vd(n, e).scrollLeft += a);
}
function wd(e, t, n, r) {
  const o = e.querySelector(`.${Gs}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const a = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - a.left}px ${r - a.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function Qt(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const Sd = 600, kd = 1e3;
function Td(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || ci(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), kd);
  function l() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return l;
}
function Ed(e, t, n) {
  const r = N(t);
  r.current = t;
  const o = N(n);
  o.current = n;
  const a = N(null), s = N(null), i = N(null);
  C(() => {
    if (!e) return;
    const c = () => {
      const u = a.current;
      if (a.current = null, !u) return;
      const d = md(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        Qt(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, Qt(f.grid));
      }, Sd), s.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var m, y;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (m = i.current) == null || m.call(i), i.current = null;
        const h = s.current;
        h && (h.fallback && clearTimeout(h.fallback), s.current = null, Qt(h.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: bd(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = hd(d.target, u.deltaY, u.deltaMode);
      const f = pd(d.start, d.target, ((y = d.anchor) == null ? void 0 : y.pageWidth) ?? 0);
      d.grid = wd(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, cd);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), Qt((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Ce(() => {
    var l;
    const c = s.current;
    c && (s.current = null, c.fallback && clearTimeout(c.fallback), Qt(c.grid), !(!e || !c.anchor) && (ci(e, c.anchor), (l = i.current) == null || l.call(i), i.current = Td(e, c.anchor)));
  }, [t, e]);
}
function Pd(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = N(t), a = N(n), s = N(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: A((c) => {
    c !== o.current && (s.current(), a.current(c));
  }, []) };
}
const to = 56;
function li(e, t = to) {
  return e.getBoundingClientRect().top + t;
}
function ui(e, t) {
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
  const o = Kn(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const a = n.getBoundingClientRect(), s = a.height > 0 ? a.height : 1, i = Math.min(1, Math.max(0, (t - a.top) / s));
  return { el: n, page: o, fraction: i };
}
function Ut(e, t, n = to) {
  if (!e)
    return null;
  const r = Wn(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = li(e, n), i = ui(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Rt(e, t, n = "auto", r, o = to) {
  if (!e || !t)
    return !1;
  const a = Math.max(1, Math.floor(Number(t.page) || 1)), s = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(Wn(a, r))), i || (i = e.querySelector(Wn(a))), !i)
    return !1;
  const c = e.getBoundingClientRect(), l = i.getBoundingClientRect();
  if (c.height <= 0 || l.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = l.height > 0 ? l.height : i.offsetHeight, d = e.scrollTop + (l.top - c.top), f = Math.max(0, d + s * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function Md(e, t, n = "smooth", r) {
  return Rt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function kr(e, t, n) {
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
function Rd(e, t, n) {
  return kr(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function di(e, t) {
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
function xd(e, t, n = !0, r = "", o) {
  const [a, s] = x(1);
  return C(() => {
    if (!n || t <= 0) {
      s(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let c = !1, l = null, u = 0;
    const d = Wn(void 0, o), f = () => {
      if (c) return;
      const h = Array.from(i.querySelectorAll(d));
      if (!h.length)
        return;
      const p = li(i), b = ui(h, p);
      b && s(b.page);
    }, m = () => {
      c || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, y = () => {
      if (c) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        l = setTimeout(y, 120);
        return;
      }
      f(), i.addEventListener("scroll", m, { passive: !0 });
    };
    return y(), () => {
      c = !0, l && clearTimeout(l), u && cancelAnimationFrame(u), i.removeEventListener("scroll", m);
    };
  }, [e, t, n, r, o]), a;
}
const Id = `canvas, .react-pdf__Page, .${Zs}, .${jn}`, Go = /* @__PURE__ */ new WeakMap();
function Ad(e) {
  const t = Number(e.getAttribute(Jn));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = Go.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(Id), Go.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function Nd(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function _d(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(eo()).forEach((r) => {
    const o = Kn(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = Ad(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function Ld(e, t, n = "", r) {
  const [o, a] = x(() => /* @__PURE__ */ new Map()), s = N(o), i = N(r);
  return i.current = r, Ce(() => {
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
      const S = _d(v);
      Nd(s.current, S) || (s.current = S, a(S)), u && !d && (d = !0, (k = i.current) == null || k.call(i));
    }, m = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    m();
    const y = window.setTimeout(m, 100), h = window.setTimeout(() => {
      u = !0, m();
    }, 300), p = window.setTimeout(m, 700), b = e.current;
    let w = null;
    return b && typeof ResizeObserver < "u" && (w = new ResizeObserver(() => m()), w.observe(b)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(y), window.clearTimeout(h), window.clearTimeout(p), w == null || w.disconnect();
    };
  }, [e, t, n]), o;
}
const $d = [0, 48, 140, 320, 560], Cd = 700, Dd = [80, 200, 400], Od = 500, Fd = 50, zd = /* @__PURE__ */ new Set([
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
]), Bd = 180, Yo = [0, 48, 140, 320, 700, 1200];
function Hd(e, t) {
  var T;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = N(
    ((T = Je(a)) == null ? void 0 : T.anchor) || { page: 1, fraction: 0 }
  ), c = N(null), l = N(!1), u = N(r), d = N(null), f = N(null), m = N(null), y = N(null), h = N(a), p = N(""), b = N(n);
  b.current = n;
  const w = A(() => {
    var R;
    (R = d.current) == null || R.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), v = A(() => {
    !l.current && c.current == null || (w(), m.current != null && (clearTimeout(m.current), m.current = null), c.current = null, l.current = !1);
  }, [w]), S = A((R = !1) => {
    y.current != null && (clearTimeout(y.current), y.current = null);
    const $ = () => {
      y.current = null, Tn(h.current, {
        anchor: Ze(i.current)
      });
    };
    R ? $() : y.current = setTimeout($, Bd);
  }, []), k = A((R) => {
    i.current = Ze(R), c.current = null, m.current != null && clearTimeout(m.current), m.current = setTimeout(() => {
      m.current = null, l.current = !1;
    }, Fd);
  }, []);
  C(() => {
    if (!o)
      return;
    let R = !1, $ = null, O = null, W = null;
    const Q = () => {
      if (R) return;
      const q = e.current;
      if (!q) {
        W = setTimeout(Q, 50);
        return;
      }
      $ = q, O = () => {
        if (l.current)
          return;
        const se = Ut($, b.current);
        se && (i.current = se, S());
      }, $.addEventListener("scroll", O, { passive: !0 }), l.current || O();
    };
    return Q(), () => {
      R = !0, W != null && clearTimeout(W), $ && O && $.removeEventListener("scroll", O);
    };
  }, [o, r, n, e, S]), C(() => {
    if (!o) return;
    const R = e.current;
    if (!R) return;
    const $ = (O) => {
      O.metaKey || O.ctrlKey || O.altKey || zd.has(O.key) && v();
    };
    return R.addEventListener("wheel", v, { passive: !0 }), R.addEventListener("touchmove", v, { passive: !0 }), window.addEventListener("keydown", $), () => {
      R.removeEventListener("wheel", v), R.removeEventListener("touchmove", v), window.removeEventListener("keydown", $);
    };
  }, [o, e, v]), Ce(() => {
    var $;
    if (h.current === a) return;
    S(!0), w(), m.current != null && (clearTimeout(m.current), m.current = null), h.current = a, p.current = "";
    const R = ($ = Je(a)) == null ? void 0 : $.anchor;
    i.current = R ? Ze(R) : { page: 1, fraction: 0 }, c.current = null, l.current = !!a, u.current = r;
  }, [a, r, S, w]), C(() => {
    var $;
    if (!o || !s || !a || p.current === a) return;
    p.current = a;
    const R = Ze(
      (($ = Je(a)) == null ? void 0 : $.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = R, c.current = R, l.current = !0, w(), d.current = kr(
      () => e.current,
      R,
      {
        behavior: "auto",
        pane: b.current,
        delaysMs: Yo,
        onDone: () => k(R)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(R);
    }, Math.max(...Yo) + 160), () => w();
  }, [o, s, a, e, k, w]), C(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, w();
      return;
    }
    const R = c.current ? Ze(c.current) : Ze(i.current);
    return l.current = !0, c.current = R, i.current = R, w(), d.current = kr(
      () => e.current,
      R,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: $d,
        onDone: () => k(R)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(R);
    }, Cd), () => {
      w();
    };
  }, [r, o, n, e, k, w]), C(() => () => {
    w(), m.current != null && (clearTimeout(m.current), m.current = null), S(!0);
  }, [w, S]);
  const E = A(() => {
    const R = Ut(
      e.current,
      b.current
    );
    return Ze(R || i.current);
  }, [e]), P = A(() => {
    l.current = !0;
    const R = Ut(
      e.current,
      b.current
    ), $ = Ze(R ?? i.current);
    return i.current = $, c.current = $, S(), $;
  }, [e, S]), I = A((R, $, O) => {
    const W = O || b.current, Q = di(R, $ || 1), q = { page: Q, fraction: 0 };
    i.current = q, l.current = !0, c.current = q, S(), w(), Md(e.current, Q, "smooth", W), d.current = Rd(
      () => e.current,
      Q,
      {
        behavior: "auto",
        pane: W,
        delaysMs: Dd,
        onDone: () => k(q)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(q);
    }, Od);
  }, [e, k, w, S]), _ = A(() => Ze(i.current), []), D = A(() => l.current, []), M = A(() => {
    if (!l.current || !c.current)
      return;
    const R = Ze(c.current);
    Rt(
      e.current,
      R,
      "auto",
      b.current
    );
  }, [e]);
  return {
    lockFromShell: E,
    beginModeSwitch: P,
    goToPage: I,
    getAnchor: _,
    isRestoring: D,
    repinIfRestoring: M
  };
}
function Ud(e, t) {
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
function fi(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const jd = [0, 80, 200, 400, 800], Wd = 120, Kd = 400;
function qd(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = N(a);
  d.current = a;
  const f = N(s);
  f.current = s;
  const m = N(i);
  m.current = i;
  const y = N(n);
  y.current = n, C(() => {
    var S, k;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const h = Al(), p = Ud(h, f.current);
    if (p == null && (h != null && h.blockId) && !u) return;
    const b = fi(h, p, { jobId: c, documentId: l });
    if (t.current === b)
      return;
    if (p == null) {
      t.current = b, (S = y.current) == null || S.call(y);
      return;
    }
    t.current = b, h && ((k = m.current) == null || k.call(m, h, p));
    const w = [];
    let v = 0;
    for (const E of jd)
      v = Math.max(v, E), w.push(
        setTimeout(() => {
          d.current(p);
        }, E)
      );
    return w.push(
      setTimeout(() => {
        var E;
        (E = y.current) == null || E.call(y);
      }, v + Wd)
    ), () => {
      for (const E of w) clearTimeout(E);
    };
  }, [r, o, c, l, t, u]);
}
function Vd(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Jd(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = Kd,
    jobId: i,
    documentId: c,
    applyReaderSearch: l
  } = e, u = N(a);
  u.current = a;
  const d = N(l);
  d.current = l;
  const f = N(0);
  C(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const m = setTimeout(() => {
      var b;
      const y = ((b = globalThis.location) == null ? void 0 : b.search) || "", h = Wc(y, o, u.current);
      if (f.current = o, h === null) return;
      const p = `${new URLSearchParams(h).get("block_id") || ""}`.trim();
      t.current = fi(
        { blockId: p },
        o,
        { jobId: i, documentId: c }
      ), (d.current || Vd)(h);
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
function Xd(e) {
  const t = N(""), [n, r] = x(!1), o = A(() => r(!0), []), a = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  qd(a, t, o), Jd(e, t, n);
}
const en = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Gd(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function Zo(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function hi(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = Zo(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = Zo(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function Yd(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = hi(r, t, n);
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
function Zd(e) {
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
function Qd(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function ef(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function tf(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function nf(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Qo = [250, 500, 1e3, 2e3, 4e3], tr = [80, 160, 320, 640, 1e3, 1500], ea = [250, 500, 1e3, 2e3, 4e3, 5e3];
function Tr(e, t) {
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
function no(e) {
  return Gc(e) ? `${e.code || ""}`.trim() : "";
}
function Mn(e, t) {
  const n = no(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function rf(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (hi(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      a = Yc(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      a = c;
      const l = no(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = tr[Math.min(s, tr.length - 1)];
    if (await Tr(i, r), s >= tr.length + 2) throw a;
  }
}
function of({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = x(en), s = N(o), i = N("");
  s.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = gn(l) ? l : "";
  return C(() => {
    if (!n || !c) {
      i.current = "", s.current = en, a(en);
      return;
    }
    const d = r === void 0 ? Bs() : r, f = i.current === c;
    if (i.current = c, !d) {
      const v = {
        ...f ? s.current : en,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      s.current = v, a(v);
      return;
    }
    const m = new AbortController();
    let y = !1;
    const h = {
      ...f ? s.current : en,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    s.current = h, a(h);
    const p = (v) => {
      m.signal.aborted || a((S) => {
        const k = v(S);
        return s.current = k, k;
      });
    }, b = async () => {
      let v = 0;
      for (; !m.signal.aborted; )
        try {
          const S = await d.fetchLayout(c, { signal: m.signal });
          y = !0, p((k) => ({
            ...k,
            layoutByPage: Gd(S),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (S) {
          if ((S == null ? void 0 : S.name) === "AbortError") return;
          const k = no(S);
          if (!(k === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !k)) {
            p((P) => ({
              ...P,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: Mn(S, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            p((P) => ({
              ...P,
              connection: "terminal",
              jobStatus: l,
              error: ""
            }));
            return;
          }
          p((P) => ({
            ...P,
            connection: "connecting",
            jobStatus: l,
            error: Mn(S, "正在等待 OCR 版面数据")
          })), await Tr(Qo[Math.min(v, Qo.length - 1)], m.signal).catch(() => {
          }), v += 1;
        }
    };
    return (async () => {
      if (await b(), !y || m.signal.aborted) return;
      let v = 0;
      for (; !m.signal.aborted; ) {
        u || p((S) => ({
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
            signal: m.signal,
            onEvent: async (S) => {
              if (S.seq <= s.current.lastSeq) return;
              let k;
              try {
                k = await rf(
                  c,
                  S,
                  s.current,
                  m.signal,
                  d
                );
              } catch (E) {
                if ((E == null ? void 0 : E.name) === "AbortError" || m.signal.aborted) throw E;
                p((P) => ({
                  ...P,
                  lastSeq: Math.max(P.lastSeq, S.seq),
                  error: Mn(E, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              p((E) => {
                const P = Yd(E, S, k);
                return u ? {
                  ...P,
                  connection: "terminal",
                  jobStatus: l
                } : {
                  ...P,
                  jobStatus: l
                };
              }), v = 0;
            }
          });
        } catch (S) {
          if ((S == null ? void 0 : S.name) === "AbortError" || m.signal.aborted) return;
          p((k) => ({
            ...k,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: Mn(S, "实时译文连接已中断，正在重连")
          }));
        }
        if (m.signal.aborted) return;
        if (u) {
          p((S) => ({
            ...S,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await Tr(ea[Math.min(v, ea.length - 1)], m.signal).catch(() => {
        }), v += 1;
      }
    })(), () => m.abort();
  }, [n, r, c, u]), o;
}
function af(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), c = Number(s.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function sf(e, t = !0) {
  const [n, r] = x(() => /* @__PURE__ */ new Map());
  return C(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = et().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(af(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const cf = 4500;
function lf(e) {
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
const uf = /* @__PURE__ */ new Set(["book", "translate"]);
function mi(e) {
  return !!(e.jobId && e.sourceUrl && uf.has(e.workflow));
}
function df(e) {
  return !!(mi(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function ff() {
  const e = Au(), t = mi({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = df({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = N({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !gn(o) && (r.current.running = !0);
  const a = of({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: c, bindShell: l } = $u(), u = sf(e.jobId, !e.sourceOnly), d = td({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: m, onZoomChange: y } = sd(e.mode, s, d);
  Ed(i, m, y);
  const h = Du(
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
  ), p = N(null), { spread: b, toggleSpread: w } = id(d, () => {
    var V;
    return (V = p.current) == null ? void 0 : V.call(p);
  }), v = Ju(b, h.compareMode, c), S = v === "off" ? e.mode : `${e.mode}:${v}`, {
    beginModeSwitch: k,
    goToPage: E,
    repinIfRestoring: P
  } = Hd(s, {
    primaryPane: h.primaryPane,
    mode: S,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: h.primaryNumPages > 0
  });
  p.current = k, C(() => {
    P();
  }, [c, P]);
  const I = Ld(
    s,
    h.compareMode,
    h.rowSyncRevision,
    P
  ), _ = xd(
    s,
    h.primaryNumPages,
    !e.boot.loading,
    `${S}-${m}-${h.metricsTick}`,
    h.primaryPane
  ), D = A((V, ye) => {
    var ee, te;
    const ne = Math.max(
      Number(h.hudNumPages) || 0,
      Number(h.primaryNumPages) || 0,
      Number((ee = h.numPagesByPane) == null ? void 0 : ee.source) || 0,
      Number((te = h.numPagesByPane) == null ? void 0 : te.translated) || 0
    );
    E(V, ne, ye);
  }, [E, h.hudNumPages, h.primaryNumPages, h.numPagesByPane]), [M, T] = x(null), R = N(null), $ = A((V) => {
    R.current && clearTimeout(R.current), T(V), V && (R.current = setTimeout(() => T(null), cf));
  }, []);
  C(() => () => {
    R.current && clearTimeout(R.current);
  }, []);
  const O = A((V) => {
    const ye = Zn(e.regions, V);
    return ye ? Co(ye, h.primaryPane).page : null;
  }, [e.regions, h.primaryPane]), W = A((V, ye) => {
    const ne = ye || h.primaryPane, ee = typeof V == "object" && V ? `${V.block_id || ""}`.trim() : "", te = typeof V == "object" && V ? `${V.image_url || ""}`.trim() : "", Te = typeof V == "object" && V ? V.page_idx != null ? Number(V.page_idx) + 1 : V.page != null ? Number(V.page) : null : typeof V == "number" ? V + 1 : null, ie = qc(e.regions, te, Te) || Zn(e.regions, ee) || (typeof V == "object" ? Vc(e.regions, V) : null);
    let oe = ie ? Co(ie, ne).page : null;
    oe == null && (oe = lf(V)), !(oe == null || oe < 1) && ($(ie), D(oe, ne));
  }, [$, D, h.primaryPane, e.regions]);
  Xd({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: h.hudNumPages || 0,
    currentPage: _,
    goToPage: D,
    resolveBlockPage: O,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (V) => {
      $(Zn(e.regions, V.blockId));
    }
  });
  const { setModeKeepingPage: Q } = Pd({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: k
  });
  C(() => {
    $(null);
  }, [f, $]);
  const q = !e.boot.loading && !e.boot.failed, se = j(() => ({ bindShell: l, shellEl: i, shellWidth: c, shellRef: s }), [l, i, c, s]), fe = j(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), ce = j(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: m,
    onZoomChange: y,
    spread: b,
    layoutSpread: v,
    toggleSpread: w,
    shell: se,
    panes: h,
    sessionFiles: fe,
    rowHeights: I,
    goToPage: D,
    activeRegion: M,
    jumpToAnchor: W,
    setModeKeepingPage: Q,
    download: e.download,
    showHud: q,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, se, h, fe, I, D, M, W, Q, q, m, y, b, v, w, d, a, n, u]);
  return j(() => ({
    ...ce,
    currentPage: _
  }), [ce, _]);
}
const hf = [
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
], mf = [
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
function pf(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of hf)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function gf(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const yf = ".reader-notes-panel";
function bf(e) {
  return e instanceof Element ? !!e.closest(yf) : !1;
}
function vf(e) {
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
    enabled: f = !0
  } = e;
  C(() => {
    if (!f)
      return;
    const m = (y) => {
      if (y.defaultPrevented || y.metaKey || y.ctrlKey || y.altKey || gf(y.target) || bf(y.target))
        return;
      const h = y.key, p = pf(h);
      if (p) {
        if (p.mode) {
          if (n && p.mode !== "source")
            return;
          y.preventDefault(), r(p.mode);
          return;
        }
        if (p.action === "spread") {
          if (!d || t === "compare" || y.repeat) return;
          y.preventDefault(), d();
          return;
        }
        if (p.action === "doc-dark") {
          if (!l || y.repeat) return;
          y.preventDefault(), l();
          return;
        }
        if (!(p.requiresPages && i <= 0))
          switch (y.preventDefault(), p.action) {
            case "zoom-in":
              a(yn(o, 1));
              return;
            case "zoom-out":
              a(yn(o, -1));
              return;
            case "zoom-reset":
              a(zt(t, Ht()));
              return;
            case "next-page":
              c(Vo(s, 1, u, i));
              return;
            case "prev-page":
              c(Vo(s, -1, u, i));
              return;
            case "first-page":
              c(1);
              return;
            case "last-page":
              c(i);
              return;
          }
      }
    };
    return window.addEventListener("keydown", m), () => window.removeEventListener("keydown", m);
  }, [
    f,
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
    d
  ]);
}
const _e = { size: 16, strokeWidth: 1.75 }, ta = { size: 12, strokeWidth: 1.75 }, wf = "retainpdf:soft-reader-close";
function Sf() {
  return new URL("./index.html", window.location.href).href;
}
function kf() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: wf },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function Tf(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function Ef() {
  if (!(typeof window > "u") && !kf()) {
    if (Tf(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(Sf());
  }
}
function Pf({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ g("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function Mf({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ L(Pf, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), Ef();
  }, children: [
    /* @__PURE__ */ g(Ts, { className: "reader-close-home-icon", ..._e, "aria-hidden": !0 }),
    /* @__PURE__ */ g("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const Rf = 3e3, xf = 8;
async function If(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function Af(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function Nf(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = Rf;
  const r = [], o = (s, i, c) => {
    const l = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = Af(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const m = c ? `${c}.${u}` : `${u}`, y = { id: m, title: f, page: null, level: i, children: [] };
      r.push({ node: y, dest: d.dest }), l.push(y), i < xf && Array.isArray(d.items) && d.items.length && (y.children = o(d.items, i + 1, m));
    }
    return l;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await If(e, i);
  })), a;
}
function pi(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function _f(e, t) {
  let n = null;
  for (const r of pi(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const St = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), Lf = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, $f = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Cf = {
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
}, na = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function Df(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => na(o ?? a ?? "", Lf)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => na(o ?? a ?? "", $f)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Cf[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function Of(e) {
  return St(e.translatedBlockText) || St(e.translated.text) || St(e.source.text);
}
const Ff = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function zf(e) {
  const t = [];
  for (const n of e) {
    if (!Ff(n)) continue;
    const r = Df(Of(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    a && a.text === r && a.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const Bf = 24, Hf = 60;
function ra(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Bf), o = Math.min(e.length, n + t.length + Hf), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function Uf(e, t, n = 200) {
  const r = St(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = St(a.translatedBlockText) || St(a.translated.text), c = i ? ra(i, r) : null, l = c ?? ra(St(a.source.text), r);
    if (l && (o.push({ itemId: a.itemId, page: s, side: c ? "translated" : "source", ...l }), o.length >= n))
      break;
  }
  return o;
}
function Rn(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function an(e, t) {
  const n = St(t).toLowerCase();
  if (!n || !e) return Rn(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${Rn(e.slice(a, s))}<mark class="reader-find-mark">${Rn(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + Rn(e.slice(a));
}
function jf(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Wf = /^data-[a-z0-9-]+$/;
function oa(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Kf(e, t, n = "") {
  if (!t.length) return an(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += an(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([c]) => Wf.test(c)).map(([c, l]) => ` ${c}="${oa(l)}"`).join("");
    o += `<mark class="${oa(s.className)}"${i}>${an(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + an(e.slice(a), n);
}
function Me(e) {
  return typeof e == "string" ? e : "";
}
function qf(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function Vf(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Jf(e) {
  return {
    source: Me(e == null ? void 0 : e.source_text) || Me(e == null ? void 0 : e.unit_source_text),
    translated: Me(e == null ? void 0 : e.protected_translated_text) || Me(e == null ? void 0 : e.translated_text)
  };
}
const Xf = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function gi(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Gf(e) {
  const t = gi(e).sort((r, o) => Me(r.ts).localeCompare(Me(o.ts)));
  return t.length ? [
    { text: Me(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Me(r.new_text),
      label: Xf[Me(r.source)] || Me(r.source) || "修订",
      ts: Me(r.ts),
      reason: Me(r.reason)
    }))
  ].reverse() : [];
}
function Yf(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Zf(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Me(r.finished_at) || Me(n.finished_at) || "";
}
function Qf(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = gi(e).sort((a, s) => Me(a.ts).localeCompare(Me(s.ts)));
  for (const a of o) {
    const s = new Date(Me(a.ts)).getTime(), i = Me(a.reader_item_id) || Me(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, Me(a.new_text));
  }
  return n;
}
const eh = {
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
function th(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = eh[Me(n.kind)] || Me(n.kind) || "问题", o = Me(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const nh = /* @__PURE__ */ new Set(["text", "formula"]);
function ro(e) {
  return nh.has(e);
}
function yi(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || ro(He(n));
}
function rh(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !ro(He(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const oh = 300, ah = 72;
function sh(e, t) {
  if (e.width >= oh && e.height >= ah)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const ih = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function ch(e, t, n) {
  return e.flatMap((r) => {
    if (!ih.has(He(r.region))) return [];
    const o = st(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function aa(e, t, n) {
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
async function lh(e) {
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
const uh = "reader-text-hover-copy", dh = "reader-text-hover-edit", fh = "reader-text-hover-zoom", hh = "reader-text-hover-id";
function mh(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const bi = "reader-text-hover-tools";
function xn({
  className: e,
  state: t,
  label: n,
  title: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ g(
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
const ph = 26, gh = 220;
function yh(e, t = gh) {
  return e.height < ph * 2 || e.width < t;
}
function bh({ state: e }) {
  return /* @__PURE__ */ g(e === "copied" ? Wr : e === "failed" ? gt : Kr, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 });
}
function vh({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [c, l] = x("idle"), [u, d] = x("idle"), [f] = x(() => mh()), m = N([]), y = (e == null ? void 0 : e.itemId) || "";
  if (C(() => {
    l("idle"), d("idle");
    const k = m.current;
    return () => {
      k.forEach((E) => window.clearTimeout(E)), m.current = [];
    };
  }, [y]), !e) return null;
  const h = Jc(e.highlight.region, t), p = He(e.highlight.region), b = (k, E) => async (P) => {
    P.preventDefault(), P.stopPropagation();
    const I = await lh(k);
    E(I ? "copied" : "failed"), m.current.push(window.setTimeout(() => E("idle"), 1200));
  }, w = p === "formula" ? "复制 LaTeX" : "复制", v = a || e.rect, S = s || (yh(v) ? "outside" : "inside");
  return /* @__PURE__ */ g("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ g(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": p,
      style: v,
      children: /* @__PURE__ */ L(
        "div",
        {
          className: bi,
          "data-placement": S,
          style: S === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ g(
              xn,
              {
                className: hh,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: b(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && ro(p) ? /* @__PURE__ */ g(
              xn,
              {
                className: dh,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ g(Bn, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null,
            h ? /* @__PURE__ */ g(
              xn,
              {
                className: uh,
                state: c,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: c === "copied" ? "已复制" : c === "failed" ? "复制失败" : w,
                onClick: b(h, l),
                children: /* @__PURE__ */ g(bh, { state: c })
              }
            ) : null,
            o ? /* @__PURE__ */ g(
              xn,
              {
                className: fh,
                state: "idle",
                label: "放大看这一块",
                title: p === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ g(Qc, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function wh(e, t) {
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
function Sh(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = st(
      wh(e, a),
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
const kh = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', Th = 256, tn = /* @__PURE__ */ new Map();
function Eh(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function vi(e) {
  const t = `${e || ""}`, { text: n, slots: r } = Os(t, { bareLatex: !0 }), o = Eh(n), a = Pl(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = tn.get(t);
  if (!s && (s = Fs(o, r), tn.set(t, s), tn.size > Th)) {
    const i = tn.keys().next().value;
    i !== void 0 && tn.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function nr(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function ft(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function Ph(e, t) {
  const n = e.typography, r = ft(t) || 1, o = ft(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = nr(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(s, i * r)), l = ft(n == null ? void 0 : n.fit_min_font_size_pt), u = ft(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), m = o ? o * r : c, y = ft(n == null ? void 0 : n.leading_em), h = [
    ft(n == null ? void 0 : n.padding_top_pt) || 0,
    ft(n == null ? void 0 : n.padding_right_pt) || 0,
    ft(n == null ? void 0 : n.padding_bottom_pt) || 0,
    ft(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((p) => p * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || kh,
    fontSizePx: Math.max(d, Math.min(f, m)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: y ? 1 + y : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (nr(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : nr(e.kind) ? "center" : "justify",
    padding: h,
    exact: !!o
  };
}
function Mh(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: a } = r, s = /* @__PURE__ */ new Map(), i = (d) => {
    const f = s.get(d);
    if (f !== void 0) return f;
    const { width: m, height: y } = e(d), h = m <= t + 0.5 && y <= n + 0.5;
    return s.set(d, h), h;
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
const Rh = 512, nn = /* @__PURE__ */ new Map();
let Er = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Er += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Er += 1;
}));
function xh(e, t, n, r) {
  return [
    Er,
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
function oo({ item: e, pageScale: t }) {
  const n = N(null), r = j(
    () => vi(e.translatedText),
    [e.translatedText]
  ), [o, a] = x(r.fallbackHtml), s = j(
    () => Ph(e, t),
    [e, t]
  );
  C(() => {
    let d = !0;
    return a(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && a(f);
    }), () => {
      d = !1;
    };
  }, [r]), Ce(() => {
    const d = n.current;
    if (!d) return;
    const [f, m, y, h] = s.padding, p = Math.max(1, e.rect.width - h - m), b = Math.max(1, e.rect.height - f - y), w = xh(o, p, b, s);
    let v = nn.get(w);
    if (v === void 0 && (v = Mh(
      (S) => (d.style.fontSize = `${S}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      p,
      b,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), nn.set(w, v), nn.size > Rh)) {
      const S = nn.keys().next().value;
      S !== void 0 && nn.delete(S);
    }
    d.style.fontSize = `${v.toFixed(2)}px`;
  }, [o, e.rect.height, e.rect.width, s]);
  const [i, c, l, u] = s.padding;
  return /* @__PURE__ */ g(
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
      children: /* @__PURE__ */ g(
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
function Ih({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = j(
    () => Sh(e, t, n, r),
    [r, e, t, n]
  );
  return o.length ? /* @__PURE__ */ g(
    "div",
    {
      className: "reader-live-translation-overlay",
      "data-live-translation-page": e == null ? void 0 : e.page_idx,
      "data-live-translation-generation": t == null ? void 0 : t.generation,
      "aria-hidden": "true",
      children: o.map((a) => /* @__PURE__ */ g(
        oo,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const Ah = Vt(Ih);
function Nh({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((a) => t.has(a.itemId) && a.itemId !== r);
  return o.length ? /* @__PURE__ */ g("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((a) => {
    const s = a.highlight.pageSize.width;
    return /* @__PURE__ */ L("div", { className: "reader-edited-block", "data-reader-edited-id": a.itemId, children: [
      /* @__PURE__ */ g(
        oo,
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
      /* @__PURE__ */ g("span", { className: "reader-edited-badge", style: { left: a.rect.left, top: a.rect.top }, children: "待排版" })
    ] }, a.itemId);
  }) }) : null;
}
const _h = Vt(Nh), wi = 24, vt = wi * 2 + 4, ht = 24, Lh = 4, $h = 6, xt = (e) => e.left + e.width, Et = (e) => e.top + e.height;
function sn(e, t) {
  const n = Math.min(xt(e), xt(t)) - Math.max(e.left, t.left), r = Math.min(Et(e), Et(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const sa = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= xt(t) && r >= t.top && r <= Et(t);
}, Ch = (e) => e.height > 40 && e.height > e.width * 2.5;
function Dh(e, t, n) {
  if (!t.length || e.height < ht || e.width < n + 8) return null;
  const r = Math.max(...t.map(Et)), o = xt(e) - 4 - n;
  for (const a of [r, Et(e) - 2]) {
    const s = Math.max(e.top, a - ht), i = { left: o, top: s, width: n, height: ht };
    if (!t.some((c) => sn(i, c) > 0)) return s - e.top;
  }
  return null;
}
function Oh(e, t) {
  const n = [], r = (a) => {
    const s = wi + Lh, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: xt(e), top: i, width: s, height: vt } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: vt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - ht - 3, width: vt, height: ht + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: Et(e), width: vt, height: ht + 3 } }), r(!0);
  const o = Dh(e, t, vt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: xt(e) - 4 - vt, top: e.top + o, width: vt, height: ht } }), n;
}
function Fh(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((w) => w.width > 0 && w.height > 0 && !Ch(w)), i = s.filter((w) => sa(w, t)), c = s.filter((w) => !sa(w, t)), l = n.filter((w) => w !== t && sn(w, t) < t.width * t.height * 0.5), u = Oh(t, i).filter(({ box: w, overhang: v }) => {
    const S = v ? $h : 0;
    return w.left >= -S && xt(w) <= r + S && w.top >= 0 && Et(w) <= o;
  }), d = ({ placement: w, tailTop: v }) => v === void 0 ? { placement: w } : { placement: w, tailTop: v }, f = ({ box: w }) => !c.some((v) => sn(w, v) > 0), m = u.filter((w) => w.placement !== "tail"), y = m.find((w) => f(w) && !l.some((v) => sn(w.box, v) > 0));
  if (y) return d(y);
  const h = m.find(f) || u.find((w) => w.placement === "tail" && f(w));
  if (h) return d(h);
  let p = null, b = Number.POSITIVE_INFINITY;
  for (const w of u) {
    const v = c.reduce((S, k) => S + sn(w.box, k), 0);
    v < b && (p = w, b = v);
  }
  return p ? d(p) : { placement: "outside" };
}
function zh(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - ht - 3 : Et(r);
  return t >= r.left - 4 && t <= r.left + vt + 4 && n >= a && n <= a + ht + 3;
}
const rr = (e) => e.left + e.width, or = (e) => e.top + e.height;
function Bh(e, t, n = 3, r = 6) {
  let o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > rr(e) || d < e.top || d > or(e) || (o = Math.min(o, l.left), a = Math.min(a, l.top), s = Math.max(s, rr(l)), i = Math.max(i, or(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, a - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(rr(e) + r, s + n) - c.left, c.height = Math.min(or(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function Hh(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function Uh(e, t, n, r) {
  const [o, a] = x(null);
  return Ce(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? Hh(s) : [], c = He(t.highlight.region) === "figure", l = i.length && !c ? Bh(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: l, ...Fh({ frame: l, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function Si(e) {
  return e.isComposing || e.keyCode === 229;
}
function jh({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = x(null), [i, c] = x(!1), [l, u] = x([]), [d, f] = x(""), [m, y] = x(""), [h, p] = x(!1), [b, w] = x(null), [v, S] = x([]), k = r.drafts, E = r.generation, P = A(async (M, T) => {
    if (e)
      try {
        u(Gf(await e.fetchRevisions(M, T)));
      } catch {
        u([]);
      }
  }, [e]);
  C(() => {
    if (s(null), u([]), w(null), S([]), y(""), !e || !t || !n) return;
    let M = !1;
    return c(!0), e.loadItem(t, n).then((T) => {
      if (M) return;
      const R = T == null ? void 0 : T.item;
      if (!R) throw new Error("找不到这一段的译文。");
      const $ = `${(T == null ? void 0 : T.item_id) || n}`, { source: O, translated: W } = Jf(R);
      s({ readerItemId: n, itemId: $, source: O, current: W }), f(k.get(n) ?? W);
    }).catch((T) => {
      M || w({ tone: "error", message: (T == null ? void 0 : T.message) || "读取这段译文失败。" });
    }).finally(() => {
      M || c(!1);
    }), P(t, n), () => {
      M = !0;
    };
  }, [e, t, n, P]);
  const I = A((M) => {
    f(M), n && k.set(n, M);
  }, [n, k]), _ = A(async (M, T) => {
    if (!e || !a || h) return !1;
    const R = M ?? d;
    if (!R.trim()) return !1;
    p(!0), w(null), S([]);
    try {
      const $ = await e.revise(t, a.itemId, {
        translated_text: R,
        source: "user",
        reason: (T ?? m).trim() || "在阅读页手动修改",
        ...E.current != null ? { expected_generation: E.current } : {}
      }), O = Number($ == null ? void 0 : $.generation);
      return Number.isFinite(O) && (E.current = O), k.delete(a.readerItemId), s({ ...a, current: R }), f(R), y(""), ($ == null ? void 0 : $.changed) === !1 ? w({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, R), w({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), P(t, a.readerItemId), !0;
    } catch ($) {
      const O = $;
      return (O == null ? void 0 : O.reason) === "generation_mismatch" && (E.current = null), w({ tone: "error", message: (O == null ? void 0 : O.message) || "保存失败，请稍后再试。" }), S(th(O == null ? void 0 : O.issues)), !1;
    } finally {
      p(!1);
    }
  }, [e, a, h, d, m, t, o, P, k, E]), D = A(() => {
    n && k.delete(n);
  }, [n, k]);
  return {
    loading: i,
    loaded: (a == null ? void 0 : a.readerItemId) === n ? a : null,
    history: l,
    draft: d,
    setDraft: I,
    reason: m,
    setReason: y,
    saving: h,
    status: b,
    issues: v,
    save: _,
    discardDraft: D
  };
}
const ki = "reader-inline-edit";
function Wh({ text: e }) {
  const [t, n] = x("");
  return C(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = vi(e);
      n(a.fallbackHtml), a.richHtml.then((s) => {
        r && n(s);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ L("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ g("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ g("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function Kh({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var D;
  const s = e.itemId, i = jh({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = x(!1), [u, d] = x(!1), f = N(null), m = sh(e.rect, t), y = j(() => rh(o), [o]), h = y.indexOf(s), { loaded: p } = i, b = i.saving || i.loading, w = n.blockedReason, v = !p || i.draft === p.current, { close: S, select: k } = n, E = A((M) => {
    const T = y[h + M];
    T && (k(T), a == null || a(T));
  }, [y, h, k, a]), P = A(() => {
    i.discardDraft(), S();
  }, [i, S]), I = A(async (M, T) => {
    await i.save(M, T) && S();
  }, [i, S]);
  C(() => {
    const M = (T) => {
      !T.altKey || T.key !== "ArrowUp" && T.key !== "ArrowDown" || (T.preventDefault(), E(T.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", M), () => window.removeEventListener("keydown", M);
  }, [E]), Ce(() => {
    const M = f.current;
    if (!M) return;
    M.style.height = "auto";
    const T = m.mode === "inline" ? m.minHeight : 0;
    M.style.height = `${Math.max(T, M.scrollHeight + 2)}px`;
  }, [i.draft, p, m.mode, m.mode === "inline" ? m.minHeight : 0]);
  const _ = m.mode === "inline" ? { left: m.left, top: m.top, width: m.width } : { left: m.left, width: m.width, top: m.top, bottom: m.bottom };
  return /* @__PURE__ */ L(ke, { children: [
    m.mode === "popout" ? /* @__PURE__ */ g("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ L(
      "div",
      {
        className: `${ki} is-${m.mode}`,
        style: _,
        role: "group",
        "aria-label": `改第 ${((D = n.target) == null ? void 0 : D.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
        "data-inline-edit-mode": m.mode,
        onPointerDown: (M) => M.stopPropagation(),
        children: [
          r && (p != null && p.source) ? /* @__PURE__ */ g(
            J,
            {
              className: `reader-inline-edit-source${c ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: c ? "收起原文" : "展开原文",
              onClick: () => l((M) => !M),
              children: p.source
            }
          ) : null,
          w ? /* @__PURE__ */ g("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: w }) : null,
          i.loading ? /* @__PURE__ */ g("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          p ? /* @__PURE__ */ g(
            Ds,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: b || !!w,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (M) => i.setDraft(M.target.value),
              onKeyDown: (M) => {
                M.key === "Enter" && (M.metaKey || M.ctrlKey) ? (M.preventDefault(), v || I()) : M.key === "Escape" && (M.preventDefault(), P());
              }
            }
          ) : null,
          p ? /* @__PURE__ */ g(Wh, { text: i.draft }) : null,
          /* @__PURE__ */ L("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ g(Mt, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: h <= 0, onClick: () => E(-1), children: /* @__PURE__ */ g(el, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ g(Mt, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: h < 0 || h >= y.length - 1, onClick: () => E(1), children: /* @__PURE__ */ g(Hn, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ g(
              Jr,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: b || !!w || !p,
                onChange: (M) => i.setReason(M.target.value),
                onKeyDown: (M) => {
                  Si(M.nativeEvent) || (M.key === "Enter" ? (M.preventDefault(), v || I()) : M.key === "Escape" && (M.preventDefault(), P()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ L(
              J,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((M) => !M),
                children: [
                  /* @__PURE__ */ g(tl, { size: 13, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ g(J, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: P, children: "取消" }),
            /* @__PURE__ */ g(
              J,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: b || !!w || v || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  I();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ g("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ g("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((M) => /* @__PURE__ */ g("li", { children: M }, M)) }) : null,
          u && p && i.history.length ? /* @__PURE__ */ g("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((M, T) => {
            const R = M.text === p.current, $ = [Yf(M.ts), M.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ L("li", { "data-block-edit-history": M.label, "data-current": R ? "true" : void 0, children: [
              /* @__PURE__ */ L("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ L("span", { children: [
                  $,
                  R ? "（现在用的）" : "",
                  M.reason ? ` · ${M.reason}` : ""
                ] }),
                R ? null : /* @__PURE__ */ g(
                  J,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: b || !!w,
                    onClick: () => {
                      I(M.text, `回到「${$.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ g("p", { className: "reader-inline-edit-history-text", children: M.text })
            ] }, `${M.ts}:${T}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const ia = 6e3;
function Ti(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function Ei(e, t, n, r) {
  const o = e.width * t.width, a = e.height * t.height;
  let s = n * r / Math.max(1, o);
  const i = Math.max(o, a) * s;
  return i > ia && (s *= ia / i), {
    scale: s,
    offsetX: -e.left * t.width * s,
    offsetY: -e.top * t.height * s,
    canvasWidth: Math.max(1, Math.round(o * s)),
    canvasHeight: Math.max(1, Math.round(a * s)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (a / Math.max(1, o)))
  };
}
function En({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: a
}) {
  const s = N(null), [i, c] = x({ status: "loading", cssHeight: 0 }), l = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return C(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const m = f.getViewport({ scale: 1 }), y = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), h = Ei(n, m, r, y), p = s.current, b = p == null ? void 0 : p.getContext("2d");
        if (!p || !b) return;
        p.width = h.canvasWidth, p.height = h.canvasHeight, c({ status: "loading", cssHeight: h.cssHeight });
        const w = f.getViewport({ scale: h.scale, offsetX: h.offsetX, offsetY: h.offsetY }), v = f.render({ canvasContext: b, viewport: w });
        d = v, await v.promise, u || c({ status: "ready", cssHeight: h.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && c((m) => ({ status: "error", cssHeight: m.cssHeight }));
      }
    })(), () => {
      u = !0, d == null || d.cancel();
    };
  }, [e, l]), /* @__PURE__ */ L(
    "div",
    {
      className: `reader-region-canvas${o ? ` ${o}` : ""}`,
      "data-status": i.status,
      style: { width: r, height: i.cssHeight || void 0 },
      children: [
        /* @__PURE__ */ g("canvas", { ref: s, role: "img", "aria-label": a ?? `第 ${t} 页的一块`, style: { width: r, height: i.cssHeight || void 0 } }),
        i.status === "error" ? /* @__PURE__ */ g("p", { className: "reader-region-canvas-error", children: "这一块没画出来。" }) : null
      ]
    }
  );
}
const qh = 1600, Xn = { left: 0, top: 0, width: 1, height: 1 };
function Pi(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function Vh(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || c - i < 0.02 ? null : { left: a, top: i, width: s - a, height: c - i };
}
async function Jh(e, t, n = Xn, r = qh) {
  const o = await e.getPage(t), a = Ei(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, Pi(s);
}
async function Xh(e, t = Xn) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), Pi(s);
}
function Gh(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function Mi(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const rn = /* @__PURE__ */ new Map(), Yh = 512;
function ca(e) {
  let t = rn.get(e);
  if (!t && (t = Ml(e, !1).then(Mi), rn.set(e, t), rn.size > Yh)) {
    const n = rn.keys().next().value;
    n !== void 0 && rn.delete(n);
  }
  return t;
}
function Zh(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const la = "rgb(40, 110, 215)", Qh = 70, em = 1400, tm = 520, nm = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function rm(e) {
  if (nm() || typeof e.animate != "function") return;
  const t = Zh(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: la }, { color: la, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function om(e, t, n) {
  return !t || !n ? ca(e) : n(t).then((r) => Mi(r) ?? ca(e));
}
function am({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = j(() => {
    const p = /* @__PURE__ */ new Map(), b = [...e.blocks, ...e.tables.flatMap((w) => w.blocks)];
    for (const w of b) for (const v of w.lines) for (const S of v.items) "tex" in S && p.set(S.tex, S.svg);
    return [...p];
  }, [e]), [d, f] = x(() => /* @__PURE__ */ new Map());
  C(() => {
    let p = !0;
    return Promise.all(u.map(async ([b, w]) => [b, await om(b, w, s)])).then((b) => {
      p && f(new Map(b));
    }), () => {
      p = !1;
    };
  }, [u, s]);
  const m = Date.now() - o < 1500, y = N(null);
  C(() => {
    const p = y.current;
    if (!a || !p || typeof IntersectionObserver > "u") return;
    const b = [...p.querySelectorAll(".reader-layout-block")];
    for (const S of b) S.removeAttribute("data-risen");
    const w = /* @__PURE__ */ new Set(), v = new IntersectionObserver((S) => {
      for (const k of S) {
        if (!k.isIntersecting) continue;
        const E = k.target;
        E.setAttribute("data-risen", "run"), v.unobserve(E);
        const P = E.querySelectorAll(".reader-layout-line").length, I = setTimeout(() => {
          w.delete(I), E.setAttribute("data-risen", "done");
        }, Math.min(P * Qh, em) + tm + 100);
        w.add(I);
      }
    }, { threshold: 0.2 });
    for (const S of b) v.observe(S);
    return () => {
      v.disconnect();
      for (const S of w) clearTimeout(S);
    };
  }, [a, e]);
  const h = (p) => {
    var b;
    `${((b = globalThis.getSelection) == null ? void 0 : b.call(globalThis)) || ""}`.trim() || rm(p.currentTarget);
  };
  return /* @__PURE__ */ L(
    "svg",
    {
      ref: y,
      className: `reader-layout-page${a ? " is-char-rise" : ""}`,
      "data-html-page": e.index + 1,
      viewBox: `0 0 ${e.width} ${e.height}`,
      width: t,
      height: n,
      preserveAspectRatio: "none",
      style: { fontFamily: r },
      children: [
        e.erase.map((p, b) => /* @__PURE__ */ g("rect", { x: p.rect[0], y: p.rect[1], width: p.rect[2] - p.rect[0], height: p.rect[3] - p.rect[1], fill: Zt(p.fill) }, `erase:${b}`)),
        e.covers.map((p, b) => /* @__PURE__ */ g(
          "rect",
          {
            x: p.rect[0],
            y: p.rect[1],
            width: p.rect[2] - p.rect[0],
            height: p.rect[3] - p.rect[1],
            fill: Zt(p.fill)
          },
          `${p.block}:${b}`
        )),
        e.tables.flatMap((p) => [
          ...(p.cover ? [p.cover] : []).map((b) => /* @__PURE__ */ g("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: Zt(b.fill) }, `${p.id}:cover`)),
          ...p.rules.map((b, w) => /* @__PURE__ */ g("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: Zt(b.fill) }, `${p.id}:rule:${w}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((p) => p.blocks)].map((p, b) => {
          const w = Zt(p.color);
          return /* @__PURE__ */ g(
            "g",
            {
              className: `reader-layout-block${m ? " is-arriving" : ""}`,
              "data-html-block": p.id,
              fill: w,
              fontSize: p.fontSize,
              fontWeight: p.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": b, color: w },
              children: p.lines.map((v, S) => /* @__PURE__ */ L("g", { className: "reader-layout-line", style: { "--l": S }, children: [
                c ? sm(v, c).map(([k, E], P) => /* @__PURE__ */ g(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: k,
                    y: v.baseline - p.fontSize * 0.9,
                    width: E - k,
                    height: p.fontSize * 1.2,
                    rx: p.fontSize * 0.15
                  },
                  `find:${P}`
                )) : null,
                v.items.map((k, E) => {
                  const P = `${S}:${E}`;
                  if ("tex" in k) {
                    const I = d.get(k.tex);
                    if (!I) return null;
                    const _ = du(k, v.baseline, p.fontSize);
                    return /* @__PURE__ */ g(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: k.x,
                        y: _.y,
                        width: _.width,
                        height: _.height,
                        viewBox: I.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": k.tex,
                        "data-baseline": v.baseline,
                        onClick: h,
                        dangerouslySetInnerHTML: { __html: I.inner }
                      },
                      P
                    );
                  }
                  return /* @__PURE__ */ g(
                    "text",
                    {
                      x: k.x,
                      y: v.baseline,
                      lang: k.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: k.font && (i != null && i.get(k.font)) ? `"${i.get(k.font)}", ${r}` : void 0,
                      children: k.t
                    },
                    P
                  );
                }),
                l ? im(v, l).map(({ mark: k, x0: E, x1: P }, I) => /* @__PURE__ */ L(
                  "g",
                  {
                    className: k.className,
                    ...k.attrs ?? {},
                    children: [
                      /* @__PURE__ */ g("rect", { className: "reader-layout-mark-hit", x: E, y: v.baseline - p.fontSize * 0.9, width: P - E, height: p.fontSize * 1.2 }),
                      /* @__PURE__ */ g("line", { className: "reader-layout-mark-line", x1: E, x2: P, y1: v.baseline + p.fontSize * 0.18, y2: v.baseline + p.fontSize * 0.18 })
                    ]
                  },
                  `mark:${I}`
                )) : null
              ] }, S))
            },
            `${p.id}:${o}:${a ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function sm(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = ao(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(Ri(e, s, s + n.length));
  return a;
}
function ao(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function Ri(e, t, n) {
  const { starts: r } = ao(e), o = (s) => {
    const i = e.items[s + 1], c = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, a = (s) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= s && (i = c);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function im(e, t) {
  if (!e.items.length) return [];
  const { text: n } = ao(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = Ri(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function so({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var v;
  const [d, f] = x(null), m = e.pages.has(t);
  C(() => {
    if (!m) return;
    let S = !0;
    return e.loadPage(t).then((k) => {
      S && f({ source: e, page: t, data: k });
    }), () => {
      S = !1;
    };
  }, [e, t, m]);
  const y = j(() => new Map(e.fonts.flatMap((S) => S.key ? [[S.key, S.family]] : [])), [e]), h = j(() => (S) => e.loadMath(S), [e]);
  if (!m) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ g("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const b = d.data;
  if (!b) return null;
  const w = ((v = e.background) == null ? void 0 : v.pageFor(t)) ?? null;
  return /* @__PURE__ */ L(ke, { children: [
    i && w ? /* @__PURE__ */ g(En, { pdf: i, page: w, region: Xn, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ g(
      am,
      {
        page: b,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: a,
        charRise: s,
        loadMath: h,
        fontByKey: y,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const xi = Jt(null), Ii = Jt(null);
function cm({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ g(xi.Provider, { value: e, children: /* @__PURE__ */ g(Ii.Provider, { value: t, children: n }) });
}
function it() {
  return Tt(xi);
}
function io() {
  return Tt(Ii);
}
const Ai = 1.414;
function lm({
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
  onHoverRegion: y,
  liveTranslationLayout: h,
  liveTranslationPage: p,
  showLiveTranslation: b = r === "source",
  liveTranslationMissing: w = !1
}) {
  var ve, he;
  const v = it(), S = v == null ? void 0 : v.revisedBlocks, k = v == null ? void 0 : v.blockEdit, E = k == null ? void 0 : k.pendingEdits, P = v == null ? void 0 : v.editBlock, I = (v == null ? void 0 : v.findTerm) || "", _ = r === "translated" ? "translated" : v != null && v.compareVersion ? "compare" : "source", D = r === "translated" ? (v == null ? void 0 : v.translatedLayout) ?? null : null, M = !!(D != null && D.source.pages.has(e)), T = v == null ? void 0 : v.textMarks, R = j(
    () => T ? ({ str: H }) => Kf(H, T(H), I) : I ? ({ str: H }) => an(H, I) : void 0,
    [I, T]
  ), $ = N(c ?? Ai), [O, W] = x($.current);
  C(() => {
    c != null && Math.abs(c - $.current) >= 1e-3 && ($.current = c, W(c));
  }, [c]);
  const Q = N(u);
  Q.current = u;
  const q = N(null), se = N((H) => {
    var re;
    q.current = H, (re = Q.current) == null || re.call(Q, H);
  }).current, fe = N(null), ce = N(`${t}@${n}`);
  Ce(() => {
    const H = `${t}@${n}`;
    ce.current !== H && (ce.current = H, o && dm(q.current, fe.current));
  }, [o, n, t]), C(() => {
    o || ar(fe.current);
  }, [o]), C(() => () => ar(fe.current), []);
  const V = Math.max(120, Math.floor(t * O)), ye = Math.max(V, Math.ceil(s || 0)), ne = st(d, t, V), ee = j(
    () => ch(f, t, V),
    [V, f, t]
  ), [te, Te] = x(null), ie = typeof y == "function", oe = ie ? m ?? null : te, ae = (H) => {
    ie ? H !== (m ?? null) && (y == null || y(H)) : Te((re) => re === H ? re : H);
  }, z = j(
    () => ee.find((H) => H.itemId === oe) || null,
    [oe, ee]
  ), X = r === "translated" && ((ve = k == null ? void 0 : k.target) == null ? void 0 : ve.itemId) || "", G = j(
    () => X && ee.find((H) => H.itemId === X) || null,
    [X, ee]
  ), le = Uh(q, o ? z : null, ee, t), we = (H) => {
    var Le, Ue, je, Fe;
    if (H.pointerType === "touch") return;
    if (v != null && v.pointerTaken) {
      ae(null);
      return;
    }
    if (H.buttons !== 0) {
      ae(null);
      return;
    }
    if ((Ue = (Le = H.target) == null ? void 0 : Le.closest) != null && Ue.call(Le, `.${bi}`) || (Fe = (je = H.target) == null ? void 0 : je.closest) != null && Fe.call(je, `.${ki}`)) return;
    const re = H.currentTarget.getBoundingClientRect(), pe = H.clientX - re.left, Ne = H.clientY - re.top;
    if (zh(le, pe, Ne)) return;
    const Ie = aa(ee, pe, Ne);
    ae((Ie == null ? void 0 : Ie.itemId) || null);
  }, de = (H) => {
    if (H.pointerType === "mouse") return;
    const re = H.currentTarget.getBoundingClientRect(), pe = aa(
      ee,
      H.clientX - re.left,
      H.clientY - re.top
    );
    ae((pe == null ? void 0 : pe.itemId) || null);
  }, ue = (H) => {
    !Number.isFinite(H) || H <= 0 || Math.abs($.current - H) < 1e-3 || ($.current = H, W(H), l == null || l(e, H));
  };
  return /* @__PURE__ */ L(
    "div",
    {
      ref: se,
      [Re]: e,
      [Ee]: r,
      [Jn]: V,
      className: Qr,
      onPointerMoveCapture: we,
      onPointerDown: de,
      onDoubleClick: (H) => {
        const re = v == null ? void 0 : v.zoomBlock;
        !re || v != null && v.pointerTaken || !z || He(z.highlight.region) === "figure" && (H.preventDefault(), re(z.itemId));
      },
      onPointerLeave: (H) => {
        H.pointerType === "mouse" && ae(null);
      },
      style: {
        width: t,
        height: ye,
        minHeight: ye
      },
      children: [
        o ? /* @__PURE__ */ g(
          Oc,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !M,
            customTextRenderer: R,
            renderAnnotationLayer: !1,
            className: Zs,
            loading: /* @__PURE__ */ g(
              "div",
              {
                className: jn,
                style: { width: t, height: V }
              }
            ),
            onLoadSuccess: (H) => {
              try {
                const re = H.getViewport({ scale: 1 });
                if (re.width > 0) {
                  const pe = re.height / re.width;
                  ue(pe);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              ar(fe.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ g(
          "div",
          {
            className: jn,
            style: { width: t, height: V },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ g("div", { ref: fe, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        ne ? /* @__PURE__ */ g(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: ne,
            "aria-hidden": "true"
          }
        ) : null,
        o && a && b ? /* @__PURE__ */ g(
          Ah,
          {
            layoutPage: h,
            pageState: p,
            width: t,
            height: V
          }
        ) : null,
        o && b && w ? /* @__PURE__ */ g("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (E != null && E.size) ? /* @__PURE__ */ g(_h, { targets: ee, edits: E, width: t, excludeId: G == null ? void 0 : G.itemId }) : null,
        o && G && k ? /* @__PURE__ */ g(
          Kh,
          {
            target: G,
            page: { width: t, height: V },
            edit: k,
            showSource: !!(v != null && v.editShowsSource),
            regions: v == null ? void 0 : v.regions,
            jumpToBlock: v == null ? void 0 : v.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (S != null && S.size) ? /* @__PURE__ */ g("div", { className: "reader-revised-markers", "aria-hidden": "true", children: ee.filter((H) => S.has(H.itemId)).map((H) => /* @__PURE__ */ g(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": H.itemId,
            style: { left: H.rect.left, top: H.rect.top, height: H.rect.height }
          },
          H.itemId
        )) }) : null,
        o && D && M ? /* @__PURE__ */ g(
          so,
          {
            source: D.source,
            page: e,
            width: t,
            height: V,
            fontFamily: D.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: I,
            textMarks: T,
            coverWhileLoading: !0
          }
        ) : null,
        (he = v == null ? void 0 : v.pageLayers) == null ? void 0 : he.map((H) => /* @__PURE__ */ g(Vn, { children: H.render({ page: e, width: t, height: V, pane: _, active: o }) }, H.id)),
        /* @__PURE__ */ g(
          vh,
          {
            target: o && !(v != null && v.pointerTaken) && (z == null ? void 0 : z.itemId) !== (G == null ? void 0 : G.itemId) ? z : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: z && (S == null ? void 0 : S.get(z.itemId)) || 0,
            onEdit: P,
            onZoom: v == null ? void 0 : v.zoomBlock,
            frameRect: le == null ? void 0 : le.rect,
            placement: le == null ? void 0 : le.placement,
            tailTop: le == null ? void 0 : le.tailTop
          }
        )
      ]
    }
  );
}
const um = Vt(lm);
function dm(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function ar(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const sr = 5, fm = "120% 0px", hm = 120, mm = "25% 0px";
let ua = 1;
const da = /* @__PURE__ */ new WeakMap();
function pm(e) {
  if (!e) return 0;
  const t = da.get(e);
  if (t) return t;
  const n = ua;
  return ua += 1, da.set(e, n), n;
}
function gm() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const ym = Cc(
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
    onDocument: y,
    onMissingPart: h,
    onLoadError: p,
    onNumPagesChange: b,
    activeRegion: w = null,
    regions: v = [],
    readerMetadata: S = null,
    hoveredRegionId: k = null,
    onHoverRegion: E,
    liveTranslation: P,
    showLiveTranslation: I = t === "source",
    liveTranslationPendingLabel: _ = "",
    paneAction: D
  }, M) {
    js();
    const { file: T, loading: R, error: $ } = Kl(n, r), O = `${n}\0${pm(T)}`, W = N(O);
    W.current = O;
    const [Q, q] = x(null), se = j(() => {
      const F = zl(T);
      if (!F) return null;
      if ("ranged" in F) {
        const U = Us(F.ranged, {
          onFailure: () => q({ identity: O, retry: U.retry })
        });
        return { range: U };
      }
      return F;
    }, [T, n]), fe = (Q == null ? void 0 : Q.identity) === O ? Q : null, [ce, V] = x(0), ye = ce > 0;
    C(() => {
      if (!(!fe || !h))
        return h(t, { opened: ye, retry: () => {
          q(null), fe.retry();
        } }), () => h(t, null);
    }, [fe, h, ye, t]);
    const [ne, ee] = x(""), [te, Te] = x(null), [ie, oe] = x(480), ae = N(null), z = N(0), X = j(() => gm(), []), G = j(() => ({
      cMapUrl: Kt().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: Kt().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Hs,
      disableAutoFetch: !0
    }), []);
    Hr(M, () => te, [te]), C(() => {
      const F = (Y) => {
        z.current = Y, oe(Y);
      }, U = (Y) => {
        const ge = Ku(Y, z.current);
        if (ge !== "ignore") {
          if (ae.current && clearTimeout(ae.current), ge === "immediate") {
            F(Y);
            return;
          }
          ae.current = setTimeout(() => F(Y), ri);
        }
      }, K = !!(c && c >= 80);
      U(K ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const me = !K && i && typeof ResizeObserver < "u" ? new ResizeObserver((Y) => {
        var ge, xe;
        U(((xe = (ge = Y[0]) == null ? void 0 : ge.contentRect) == null ? void 0 : xe.width) ?? i.clientWidth);
      }) : null;
      return me && i && me.observe(i), () => {
        me == null || me.disconnect(), ae.current && clearTimeout(ae.current);
      };
    }, [c, i, a]);
    const le = j(
      () => Uu(ie, o),
      [ie, o]
    ), [we, de] = x(() => /* @__PURE__ */ new Map()), [ue, ve] = x(() => /* @__PURE__ */ new Set()), [he, H] = x(() => /* @__PURE__ */ new Set()), re = N(/* @__PURE__ */ new Map()), pe = N(null), Ne = N(null), [Ie, Le] = x(() => /* @__PURE__ */ new Set()), Ue = N(/* @__PURE__ */ new Map()), je = A((F, U) => {
      de((K) => {
        if (K.get(F) === U) return K;
        const Z = new Map(K);
        return Z.set(F, U), Z;
      });
    }, []), Fe = A((F, U) => {
      const K = re.current, Z = K.get(F), me = [pe.current, Ne.current];
      if (Z)
        for (const Y of me)
          try {
            Y == null || Y.unobserve(Z);
          } catch {
          }
      if (U) {
        K.set(F, U);
        for (const Y of me)
          try {
            Y == null || Y.observe(U);
          } catch {
          }
      } else
        K.delete(F);
    }, []), ct = N(/* @__PURE__ */ new Map()), Ge = A((F) => {
      const U = ct.current;
      let K = U.get(F);
      return K || (K = (Z) => Fe(F, Z), U.set(F, K)), K;
    }, [Fe]);
    C(() => {
      if (typeof IntersectionObserver > "u") return;
      const F = Ue.current, U = new IntersectionObserver(
        (K) => {
          const Z = [], me = [];
          for (const Y of K) {
            const ge = Y.target, xe = Kn(ge);
            Number.isFinite(xe) && (Y.isIntersecting ? Z : me).push(xe);
          }
          if ((Z.length || me.length) && ve((Y) => {
            let ge = null;
            for (const xe of Z)
              Y.has(xe) || (ge = ge || new Set(Y), ge.add(xe));
            for (const xe of me)
              Y.has(xe) && (ge = ge || new Set(Y), ge.delete(xe));
            return ge || Y;
          }), Z.length) {
            for (const Y of Z) {
              const ge = F.get(Y);
              ge && (clearTimeout(ge), F.delete(Y));
            }
            H((Y) => {
              let ge = null;
              for (const xe of Z)
                Y.has(xe) || (ge = ge || new Set(Y), ge.add(xe));
              return ge || Y;
            });
          }
          for (const Y of me)
            F.has(Y) || F.set(Y, setTimeout(() => {
              F.delete(Y), H((ge) => {
                if (!ge.has(Y)) return ge;
                const xe = new Set(ge);
                return xe.delete(Y), xe;
              });
            }, hm));
        },
        { root: i, rootMargin: fm, threshold: 0 }
      );
      pe.current = U;
      for (const K of re.current.values())
        try {
          U.observe(K);
        } catch {
        }
      return () => {
        U.disconnect(), pe.current === U && (pe.current = null);
        for (const K of F.values()) clearTimeout(K);
        F.clear();
      };
    }, [i]), C(() => {
      if (typeof IntersectionObserver > "u") return;
      const F = new IntersectionObserver(
        (U) => {
          Le((K) => {
            let Z = null;
            for (const me of U) {
              const Y = Kn(me.target);
              !Number.isFinite(Y) || me.isIntersecting === K.has(Y) || (Z = Z || new Set(K), me.isIntersecting ? Z.add(Y) : Z.delete(Y));
            }
            return Z || K;
          });
        },
        { root: i, rootMargin: mm, threshold: 0 }
      );
      Ne.current = F;
      for (const U of re.current.values())
        try {
          F.observe(U);
        } catch {
        }
      return () => {
        F.disconnect(), Ne.current === F && (Ne.current = null);
      };
    }, [i]);
    const We = !!i && typeof IntersectionObserver < "u";
    Ce(() => {
      V(0), ee(""), ve(/* @__PURE__ */ new Set()), H(/* @__PURE__ */ new Set()), de(/* @__PURE__ */ new Map()), re.current.clear();
      const F = Ue.current;
      for (const U of F.values()) clearTimeout(U);
      F.clear(), b == null || b(0, t);
    }, [O, b, t]);
    const lt = A(
      (F) => {
        if (W.current !== O) return;
        const U = F.numPages;
        V(U), ee(""), b == null || b(U, t), f == null || f({ numPages: U, pane: t }), y && typeof F.getPage == "function" && y(F, t), m && typeof F.getOutline == "function" && Nf(F).then((K) => {
          W.current === O && m(K, t);
        }, () => {
        });
      },
      [O, f, m, y, b, t]
    ), ze = A(
      (F) => {
        if (W.current !== O) return;
        const U = (F == null ? void 0 : F.message) || "PDF 解析失败";
        ee(U), V(0), b == null || b(0, t), p == null || p(F, t);
      },
      [O, p, b, t]
    ), Ae = j(
      () => ce > 0 ? Array.from({ length: ce }, (F, U) => U + 1) : [],
      [ce]
    );
    C(() => {
      typeof IntersectionObserver < "u" || H(new Set(Ae));
    }, [Ae]);
    const Oe = j(
      () => at(w, S, t),
      [w, S, t]
    ), Be = j(() => {
      const F = /* @__PURE__ */ new Map();
      for (const U of v) {
        const K = at(U, S, t);
        if (!K) continue;
        const Z = F.get(K.box.page) || [];
        Z.push(K), F.set(K.box.page, Z);
      }
      return F;
    }, [t, S, v]), Ye = j(() => {
      const F = /* @__PURE__ */ new Set();
      if (!k) return F;
      for (const [U, K] of Be)
        K.some((Z) => Z.itemId === k) && F.add(U);
      return F;
    }, [k, Be]), Ke = j(() => {
      if (ce === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Ae);
      if (ue.size === 0) {
        const Z = Math.min(ce, sr * 2 + 1);
        return new Set(Array.from({ length: Z }, (me, Y) => Y + 1));
      }
      const U = /* @__PURE__ */ new Set(), K = l === "off" ? sr : sr * 2;
      for (const Z of ue)
        for (let me = -K; me <= K; me++) {
          const Y = Z + me;
          Y >= 1 && Y <= ce && U.add(Y);
        }
      return U;
    }, [ce, Ae, i, a, ue, l]), Gt = !n || !!$ || !!ne, B = n && ($ || ne) || s;
    return /* @__PURE__ */ L(
      "section",
      {
        ref: Te,
        className: `reader-panel ${Sn}${a ? "" : " is-hidden"}`,
        [Ee]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (P == null ? void 0 : P.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          D ? /* @__PURE__ */ g("div", { className: "reader-react-pdf-pane-action", children: D }) : null,
          _ ? /* @__PURE__ */ L("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ g("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ g("span", { children: _ })
          ] }) : null,
          Gt && !R ? /* @__PURE__ */ g("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: B }) : null,
          R ? /* @__PURE__ */ g("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          se && !$ ? /* @__PURE__ */ g(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${le}px` },
              children: /* @__PURE__ */ g(
                Fc,
                {
                  file: se,
                  loading: null,
                  error: null,
                  options: G,
                  onLoadSuccess: lt,
                  onLoadError: ze,
                  className: "reader-react-pdf-document",
                  children: Ae.map((F) => {
                    if (Ke.has(F))
                      return /* @__PURE__ */ g(
                        um,
                        {
                          pane: t,
                          pageNumber: F,
                          width: le,
                          devicePixelRatio: X,
                          active: he.has(F),
                          textLayer: !We || Ie.has(F),
                          syncedMinHeight: (u == null ? void 0 : u.get(F)) || 0,
                          onMetrics: d,
                          cachedAspect: we.get(F),
                          onAspectChange: je,
                          sentinelRef: Ge(F),
                          regionHighlight: (Oe == null ? void 0 : Oe.box.page) === F ? Oe : null,
                          regionTargets: Be.get(F),
                          hoveredRegionId: k && Ye.has(F) ? k : null,
                          onHoverRegion: E,
                          liveTranslationLayout: P == null ? void 0 : P.layoutByPage.get(F - 1),
                          liveTranslationPage: P == null ? void 0 : P.pagesByPage.get(F - 1),
                          showLiveTranslation: I,
                          liveTranslationMissing: ef(P, F - 1)
                        },
                        `${t}-${F}`
                      );
                    const K = we.get(F) ?? Ai, Z = Math.max(120, Math.floor(le * K)), me = Math.max(Z, Math.ceil((u == null ? void 0 : u.get(F)) || 0));
                    return /* @__PURE__ */ g(
                      "div",
                      {
                        ref: Ge(F),
                        [Re]: F,
                        [Ee]: t,
                        [Jn]: Z,
                        className: `${Qr} is-placeholder`,
                        style: {
                          width: le,
                          height: me,
                          minHeight: me
                        },
                        children: /* @__PURE__ */ g(
                          "div",
                          {
                            className: jn,
                            style: { width: le, height: Z },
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
), fa = Vt(ym), bm = 2e3, vm = 6, wm = 500, ha = "reader-react-resizing";
function Sm(e, t) {
  const n = N(null), r = N(null);
  Ce(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const S = km(e), k = Ut(e, S);
      if (!k) return;
      s = { pane: S, progress: k, started: performance.now() };
    }
    const { pane: i, progress: c, started: l } = s;
    let u = 0, d = null, f = e.scrollHeight, m = f, y = 0, h = l;
    const p = /* @__PURE__ */ new WeakMap(), b = typeof ResizeObserver > "u" ? null : new ResizeObserver((S) => {
      let k = !1;
      for (const E of S) {
        const P = Math.round(E.contentRect.height);
        p.has(E.target) && p.get(E.target) !== P && (k = !0), p.set(E.target, P);
      }
      k && Rt(e, c, "auto", i);
    }), w = () => {
      var S;
      d && clearTimeout(d), cancelAnimationFrame(u), b == null || b.disconnect(), e.classList.remove(ha);
      for (const k of ma) e.removeEventListener(k, w);
      ((S = r.current) == null ? void 0 : S.stop) === w && (r.current = null);
    }, v = () => {
      Rt(e, c, "auto", i);
      const S = e.scrollHeight;
      y = S === m ? y + 1 : 0, m = S;
      const k = performance.now() - h;
      y >= vm && (S !== f || k > wm) || k > bm ? w() : u = requestAnimationFrame(v);
    };
    for (const S of ma) e.addEventListener(S, w, { passive: !0 });
    for (const S of Array.from(e.children)) b == null || b.observe(S);
    e.classList.add(ha), r.current = { ...s, stop: w }, d = setTimeout(() => {
      d = null, h = performance.now(), f = e.scrollHeight, m = f, y = 0, u = requestAnimationFrame(v);
    }, ri);
  }, [e, t]), C(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function km(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Re}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Ee) || null;
  }
  return null;
}
const ma = ["wheel", "touchstart", "keydown", "pointerdown"];
function Tm(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function Em(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(Sn)) && ((n = e.hasAttribute) != null && n.call(e, Ee)));
}
function Pm(e, t) {
  C(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!Em(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${Sn}[${Ee}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const c = Tm(a, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function Mm(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: c * l };
}
function Rm(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const pa = 12;
function co(e) {
  return Array.from(e.querySelectorAll(`.${Sn}[${Ee}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function xm(e) {
  const t = e.getBoundingClientRect();
  return co(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute(Ee) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function Im(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function Am(e, t) {
  return e ? co(e).find((n) => n.getAttribute(Ee) === t) ?? null : null;
}
function Nm({ shellEl: e }) {
  const [t, n] = x([]), r = N(0), o = A(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = xm(e);
      n((i) => Im(i, s) ? i : s);
    }));
  }, [e]);
  C(() => {
    if (!e) return;
    o();
    const s = e.ownerDocument.defaultView;
    e.addEventListener("scroll", o, { capture: !0, passive: !0 });
    const i = s && typeof s.ResizeObserver < "u" ? new s.ResizeObserver(o) : null, c = () => {
      if (i) {
        i.disconnect(), i.observe(e);
        for (const d of co(e))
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
  return a.length ? /* @__PURE__ */ g("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ g(_m, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function _m({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - pa * 2), r = Mm(e, n), o = N(null);
  if (!r) return null;
  const a = (f) => {
    const m = Am(t, e.pane);
    m && (m.scrollLeft = f);
  }, s = (f) => {
    var m, y;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (y = (m = f.currentTarget).setPointerCapture) == null || y.call(m, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const m = o.current;
    !m || m.pointerId !== f.pointerId || a(m.startScroll + Rm(e, n, r.size, f.clientX - m.startX));
  }, c = (f) => {
    var m, y, h;
    ((m = o.current) == null ? void 0 : m.pointerId) === f.pointerId && (o.current = null, (h = (y = f.currentTarget).releasePointerCapture) == null || h.call(y, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const m = f.currentTarget.getBoundingClientRect(), y = f.clientX - m.left, h = e.width * 0.8;
    a(e.scrollLeft + (y < r.offset ? -h : h));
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
      style: { left: e.left + pa, width: n },
      onPointerDown: l,
      children: /* @__PURE__ */ g(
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
function Ni(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Lm(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function $m({ compare: e, onDone: t }) {
  return /* @__PURE__ */ L("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ g("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ g("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var s;
      const r = n.versionId === e.readingVersionId, o = ((s = e.compared) == null ? void 0 : s.versionId) === n.versionId, a = e.loading === n.versionId;
      return /* @__PURE__ */ g("li", { children: /* @__PURE__ */ L(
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
            /* @__PURE__ */ g("span", { className: "reader-version-compare-name", children: n.name }),
            /* @__PURE__ */ g("span", { className: "reader-version-compare-time", children: Ni(n.createdAt) }),
            r ? /* @__PURE__ */ g("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ g(Wr, { size: 14, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ g(nl, { size: 14, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ g("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ L("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ L(
        J,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ g(Es, { size: 13, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ L(
        J,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ g(rl, { size: 13, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function ga({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = Lm(t), a = [e === "compare" ? "对比" : "正在读", r, Ni(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ L("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ g("em", { children: "RetainPDF" }),
    /* @__PURE__ */ g("strong", { children: o }),
    /* @__PURE__ */ g("span", { children: a })
  ] });
}
function Cm({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = x({ source: null, translated: null });
  return Ce(() => {
    if (!e) return;
    const a = () => {
      const i = e.getBoundingClientRect(), c = (l) => {
        const u = e.querySelector(`[${Ee}="${l}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: c("source"), translated: c("translated") });
    };
    a();
    const s = typeof ResizeObserver > "u" ? null : new ResizeObserver(a);
    return s == null || s.observe(e), e.querySelectorAll(`[${Ee}]`).forEach((i) => s == null ? void 0 : s.observe(i)), window.addEventListener("resize", a), e.addEventListener("scroll", a, { passive: !0 }), () => {
      s == null || s.disconnect(), window.removeEventListener("resize", a), e.removeEventListener("scroll", a);
    };
  }, [e]), /* @__PURE__ */ L("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ g("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ g(ga, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ g("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ g(ga, { role: "reading", ...n }) }) : null
  ] });
}
const Dm = () => () => {
}, ya = () => null;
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
function Fm(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function zm(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function Bm(e) {
  const t = it(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: a,
    paneComposition: s
  } = e, i = (s == null ? void 0 : s.visibleMode) ?? e.mode ?? "compare", c = (s == null ? void 0 : s.compareMode) ?? e.compareMode ?? i === "compare", l = (s == null ? void 0 : s.showSource) ?? e.showSource ?? !0, u = (s == null ? void 0 : s.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (s == null ? void 0 : s.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), m = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, y = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? kn, h = c ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", p = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, b = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), w = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, v = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, S = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, k = (t == null ? void 0 : t.compareVersion) ?? null, E = (k == null ? void 0 : k.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", P = (t == null ? void 0 : t.translatedLayout) ?? null, I = P ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", _ = k ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, D = P ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, M = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), T = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), R = t == null ? void 0 : t.onPdfOutline, $ = t == null ? void 0 : t.onPdfDocument, O = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), W = e.regions ?? (t == null ? void 0 : t.regions) ?? [], Q = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), q = (t == null ? void 0 : t.regionHover) ?? null, [se, fe] = x(null), ce = _t(
    q ? q.subscribe : Dm,
    q ? () => q.get().itemId : ya,
    q ? () => q.get().itemId : ya
  ), V = q ? ce : se, ye = A((z) => {
    q ? q.set(z, "pdf") : fe(z);
  }, [q]), ne = Om({
    mode: i,
    compareMode: c,
    showSource: l,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), te = Number.isFinite(p) && p > 0 ? Fm(
    p,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !ne.compareMode && h === "off",
    typeof document > "u" ? p * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  Sm(m, te), Pm(m, ne.compareMode);
  const [Te, ie] = x({}), oe = A((z, X) => {
    ie((G) => ({ ...G, [z]: X }));
  }, []), ae = [ne.showSource && Te.source, ne.showTranslated && Te.translated].filter((z) => !!z);
  return /* @__PURE__ */ L(ke, { children: [
    /* @__PURE__ */ L(
      "div",
      {
        ref: f,
        className: Ys,
        "data-reader-region-count": W.length,
        "data-reader-structured-region-count": W.filter(ks).length,
        "data-reader-metadata-ready": Q ? "true" : "false",
        children: [
          /* @__PURE__ */ L(
            "main",
            {
              className: `${Gs} reader-mode-${ne.mode}`,
              "data-reader-mode": ne.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                w ? /* @__PURE__ */ g(
                  fa,
                  {
                    pane: "source",
                    url: E,
                    preloadedFile: _,
                    userZoom: y,
                    visible: ne.showSource,
                    scrollRoot: m,
                    pageWidthOverride: te,
                    spread: h,
                    rowHeights: ne.compareMode ? b : void 0,
                    onMetrics: M,
                    emptyLabel: S ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: T,
                    onOutline: k ? void 0 : R,
                    onDocument: k ? void 0 : $,
                    onMissingPart: oe,
                    activeRegion: O,
                    regions: (k == null ? void 0 : k.regions) ?? W,
                    readerMetadata: Q,
                    hoveredRegionId: V,
                    onHoverRegion: ye,
                    liveTranslation: d ? a : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? zm(a) : "",
                    paneAction: d && ne.showTranslated ? /* @__PURE__ */ L(ke, { children: [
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
                  k ? `compare:${k.url}` : "source"
                ) : null,
                v ? /* @__PURE__ */ g(
                  fa,
                  {
                    pane: "translated",
                    url: I,
                    preloadedFile: D,
                    userZoom: y,
                    visible: ne.showTranslated,
                    scrollRoot: m,
                    pageWidthOverride: te,
                    spread: h,
                    rowHeights: ne.compareMode ? b : void 0,
                    onMetrics: M,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: T,
                    onOutline: P ? void 0 : R,
                    onDocument: P ? void 0 : $,
                    onMissingPart: oe,
                    activeRegion: O,
                    regions: W,
                    readerMetadata: Q,
                    hoveredRegionId: V,
                    onHoverRegion: ye,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  P ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ g(Nm, { shellEl: m }),
          k ? /* @__PURE__ */ g(Cm, { shellEl: m, left: k.left, right: k.right }) : null
        ]
      }
    ),
    ae.length ? /* @__PURE__ */ L("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ g("span", { children: ae.every((z) => z.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ g(J, { variant: "ghost", size: "sm", onClick: () => ae.forEach((z) => z.retry()), children: "重试" })
    ] }) : null
  ] });
}
const Hm = 72, In = 1500, Um = 2e3, jm = 1200;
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
function qm(e, t) {
  const [n, r] = x(!0), o = N(null), a = N(!1), s = N(!1), i = A(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = A((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, s.current || r(!1);
    }, u);
  }, [i]);
  C(() => {
    var S;
    const u = (S = e.current) == null ? void 0 : S.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, m = (k) => {
      k.pointerType !== "touch" && (Wm(k.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, c(In)));
    }, y = () => {
      a.current && (a.current = !1, c(In));
    }, h = (k) => {
      s.current = k.target instanceof Element && Km(k.target), s.current && (i(), r(!0));
    }, p = (k) => {
      var I;
      const E = k.relatedTarget;
      if (E instanceof Node && ((I = e.current) != null && I.contains(E))) return;
      const P = s.current;
      s.current = !1, P && !a.current && c(In);
    }, b = () => {
      a.current || (r(!0), c(In));
    }, w = () => {
      s.current = !1;
    }, v = e.current;
    return c(Um), v == null || v.addEventListener("focusin", h), v == null || v.addEventListener("focusout", p), v == null || v.addEventListener("pointerdown", w), u.addEventListener("scroll", b, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", m, { passive: !0 }), u.addEventListener("pointerleave", y), window.addEventListener("resize", f), () => {
      i(), v == null || v.removeEventListener("focusin", h), v == null || v.removeEventListener("focusout", p), v == null || v.removeEventListener("pointerdown", w), u.removeEventListener("scroll", b, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", m), u.removeEventListener("pointerleave", y), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = N(t);
  return C(() => {
    l.current !== t && (l.current = t, !a.current && (r(!0), c(jm)));
  }, [t, c]), n;
}
const Vm = [
  { id: "source", label: "原文", Icon: Ps },
  { id: "compare", label: "对照", Icon: Ms },
  { id: "translated", label: "译文", Icon: Rs }
];
function Jm(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function Xm(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Gm(e) {
  const t = it(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, c = a ? Jm(a.state) : "", l = N(null), u = qm(l, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ L("header", { className: "reader-workspace-bar", ref: l, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ g("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ g("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ g("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ L("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ g("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Vm.map(({ id: d, label: f, Icon: m }) => {
          const y = n === d, h = Xm({
            id: d,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!a
          });
          return /* @__PURE__ */ L(Vn, { children: [
            /* @__PURE__ */ g(
              "button",
              {
                type: "button",
                className: `reader-workspace-tab${y ? " is-active" : ""}`,
                role: "tab",
                "aria-selected": y,
                "aria-label": f,
                title: h ? `${f} 需要文档任务` : f,
                disabled: h,
                onClick: () => o(d),
                children: /* @__PURE__ */ g(m, { ..._e, "aria-hidden": !0 })
              }
            ),
            d === "compare" ? e.compareExtra : null
          ] }, d);
        }) }),
        a ? /* @__PURE__ */ L("div", { className: "reader-live-strip", children: [
          /* @__PURE__ */ L(
            "button",
            {
              type: "button",
              className: `reader-live-translation-toggle is-${a.state.connection}${a.visible ? " is-active" : ""}`,
              "aria-pressed": a.visible,
              "aria-label": a.visible ? "隐藏实时译文" : "显示实时译文",
              title: a.state.error || `${c}，${a.visible ? "点一下看原文" : "点一下叠上译文"}`,
              onClick: a.onToggle,
              children: [
                /* @__PURE__ */ g(ol, { ..._e, "aria-hidden": !0 }),
                /* @__PURE__ */ g("span", { className: "reader-live-translation-toggle-label", children: c })
              ]
            }
          ),
          a.latestPage && a.onJumpToLatest && a.latestPage !== a.currentPage ? /* @__PURE__ */ L(
            J,
            {
              className: "reader-live-translation-toggle reader-live-jump",
              "aria-label": `跳到最新译好的第 ${a.latestPage} 页`,
              title: `跳到最新译好的第 ${a.latestPage} 页`,
              onClick: a.onJumpToLatest,
              children: [
                /* @__PURE__ */ g(al, { ..._e, "aria-hidden": !0 }),
                /* @__PURE__ */ g("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
              ]
            }
          ) : null
        ] }) : s ? /* @__PURE__ */ g("div", { className: "reader-live-strip", children: /* @__PURE__ */ L(
          J,
          {
            className: "reader-live-translation-toggle is-done",
            title: "翻译完成，左右对照看最终译文",
            onClick: s.onOpenCompare,
            children: [
              /* @__PURE__ */ g(sl, { ..._e, "aria-hidden": !0 }),
              /* @__PURE__ */ g("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ g("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const _i = [];
function Ym() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = _i;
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
function ba(e, t) {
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
function ep(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function tp(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function np(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function rp(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function op(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Gn = Jt(null), Li = Jt(null);
function ap({ api: e, store: t, children: n }) {
  const r = j(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ g(Gn.Provider, { value: r, children: n });
}
function tt() {
  const e = Tt(Gn);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const sp = () => () => {
}, va = () => _i;
function ip(e) {
  return _t(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function $i() {
  var t;
  const e = (t = Tt(Gn)) == null ? void 0 : t.store;
  return _t((e == null ? void 0 : e.subscribe) ?? sp, (e == null ? void 0 : e.getSnapshot) ?? va, (e == null ? void 0 : e.getSnapshot) ?? va);
}
function Lt(e) {
  var a;
  const t = (a = Tt(Gn)) == null ? void 0 : a.store, n = Tt(Li);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  C(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), C(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class cp extends Dc {
  constructor() {
    super(...arguments);
    No(this, "state", { failed: !1 });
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
const lp = Vt(function({ extensions: t }) {
  return /* @__PURE__ */ g(ke, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ g(cp, { id: n, children: /* @__PURE__ */ g(up, { id: n, title: r, children: /* @__PURE__ */ g(o, {}) }) }, n)) });
});
function up({ id: e, title: t, children: n }) {
  const r = j(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ g(Li.Provider, { value: r, children: n });
}
function dp({
  marks: e,
  page: t,
  height: n,
  onOpen: r
}) {
  const o = e.filter((a) => a.anchor.page === t);
  return o.length ? /* @__PURE__ */ g("div", { className: "reader-ask-marks", "aria-label": "这一页问过的地方", children: o.map((a) => {
    var i;
    const s = a.title || a.anchor.selection || a.anchor.sourceText || `第 ${t} 页`;
    return /* @__PURE__ */ g(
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
const un = "draft";
function ir(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function Pr(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function fp({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = x([]), [a, s] = x(null), [i, c] = x(null), [l, u] = x(""), [d, f] = x({ status: "loading", message: "" }), [m, y] = x(0), h = A(() => y((I) => I + 1), []), p = N(t);
  p.current = t, C(() => {
    if (o([]), s(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let I = !0;
    return e.list(t).then(
      (_) => {
        I && (o(ir(_)), f({ status: "ready", message: "" }));
      },
      (_) => {
        if (!I) return;
        const D = _ instanceof Error ? _.message : String(_);
        u(D), f({ status: "failed", message: D });
      }
    ), () => {
      I = !1;
    };
  }, [e, t, n, m]);
  const b = (I) => {
    throw u(I instanceof Error ? I.message : String(I)), I;
  }, w = A(async (I, _, D) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const M = await e.create({ documentId: t, anchor: I, body: _, ...D ? { source: D } : {} }).catch(b);
    return p.current === t && o((T) => ir([...T.filter((R) => R.id !== M.id), M])), M;
  }, [e, t]), v = A(async (I, _) => {
    if (!e) return null;
    u("");
    const D = await e.update(t, I, { body: _ }).catch(b);
    return p.current === t && o((M) => ir(M.map((T) => T.id === D.id ? D : T))), D;
  }, [e, t]), S = A(async (I, _) => {
    if (e) {
      if (I === un) {
        if (!i) return;
        const D = await w(i, _);
        c(null), s({ id: D.id, editing: !1 });
        return;
      }
      await v(I, _), s({ id: I, editing: !1 });
    }
  }, [e, i, w, v]), k = A(async (I) => {
    if (I === un) {
      c(null), s(null);
      return;
    }
    e && (u(""), await e.remove(t, I).catch(b), o((_) => _.filter((D) => D.id !== I)), s((_) => (_ == null ? void 0 : _.id) === I ? null : _));
  }, [e, t]), E = A((I) => {
    c(I), s({ id: un, editing: !0 });
  }, []), P = A(() => {
    s(null), c(null);
  }, []);
  return j(
    () => ({ enabled: !!e, notes: r, open: a, setOpen: s, draft: i, error: l, setError: u, load: d, reload: h, create: w, save: S, updateBody: v, remove: k, startDraft: E, close: P }),
    [e, r, a, i, l, d, h, w, S, v, k, E, P]
  );
}
const hp = "retainpdf:reader:favorites:v1:", mp = 500, lo = 2e3;
function uo() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Ci(e) {
  const t = `${e || ""}`.trim();
  return t ? `${hp}${t}` : "";
}
function pp(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, lo), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function dn(e, t = uo()) {
  const n = Ci(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = pp(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const Mr = /* @__PURE__ */ new Set();
function gp(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Mr.add(n), () => {
    Mr.delete(n);
  };
}
function Di(e, t, n) {
  const r = Ci(e), o = t.slice(0, mp);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Mr]) a(e);
  return o;
}
function yp(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, lo);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function bp(e, t, { storage: n = uo(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = wp } = {}) {
  const a = dn(e, n), s = `${t.text || ""}`.trim().slice(0, lo), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || yp(a, s, i) ? a : Di(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function vp(e, t, n = uo()) {
  return Di(e, dn(e, n).filter((r) => r.id !== t), n);
}
function wp() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function Sp(e) {
  const [t, n] = x(() => dn(e));
  C(() => (n(dn(e)), gp(e, () => n(dn(e)))), [e]);
  const r = A(
    (a) => n(bp(e, a)),
    [e]
  ), o = A((a) => n(vp(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
const An = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function kp(e, t) {
  const [n, r] = x([]), [o, a] = x(""), [s, i] = x({ status: "loading", message: "" }), [c, l] = x(0), u = A(() => l((y) => y + 1), []), d = N(0);
  C(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let y = !1;
    return e.list(t).then(
      (h) => {
        y || (r(h), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (h) => {
        if (y) return;
        const p = (h == null ? void 0 : h.status) === 404;
        i(p ? { status: "ready", message: "" } : { status: "failed", message: An(h) }), p || a(`高亮没读出来：${An(h)}`);
      }
    ), () => {
      y = !0;
    };
  }, [e, t, c]), C(() => {
    if (!o) return;
    const y = setTimeout(() => a(""), 4e3);
    return () => clearTimeout(y);
  }, [o]);
  const f = A(async (y) => {
    if (!e || !t) return null;
    d.current += 1;
    const h = { ...y, id: `pending-${d.current}`, createdAt: "" };
    r((p) => [...p, h]);
    try {
      const p = await e.create(t, y);
      return r((b) => b.map((w) => w.id === h.id ? p : w)), p;
    } catch (p) {
      return r((b) => b.filter((w) => w.id !== h.id)), a(An(p)), null;
    }
  }, [e, t]), m = A(async (y) => {
    if (!e || !t || y.startsWith("pending-")) return !1;
    let h;
    r((p) => (h = p.find((b) => b.id === y), p.filter((b) => b.id !== y)));
    try {
      return await e.remove(t, y), !0;
    } catch (p) {
      return (p == null ? void 0 : p.missing) === "highlight" ? !0 : (h && r((b) => [...b, h]), a(An(p)), !1);
    }
  }, [e, t]);
  return j(() => ({ highlights: n, add: f, remove: m, error: o, load: s, reload: u }), [n, f, m, o, s, u]);
}
const fn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function Oi(e, t) {
  const n = fn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === fn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function Fi(e) {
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
function Tp({ highlights: e, notes: t, favorites: n = [] }) {
  var s;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && Oi(u, i)) ?? null;
    return c && r.add(c.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((l = i.rects[0]) == null ? void 0 : l.y) ?? 0,
      quote: fn(i.text),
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
      quote: fn(i.anchor.selectedText),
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
      quote: fn(i.text),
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
function aS(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const a = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((s) => a.includes(s));
  });
}
function Ep(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function Pp(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function sS(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of Ep(e)) {
    n.push(`## 第 ${r} 页`);
    for (const a of o) n.push(Pp(a));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const iS = "page", Mp = "retainpdf:reader:annotation-draft:v1:", wa = /* @__PURE__ */ new Map();
function Rp(e) {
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
function xp(e) {
  const t = wa.get(e);
  if (t) return t;
  const n = `${Mp}${e}:`, r = e ? Rp(n) : /* @__PURE__ */ new Map(), o = {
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
  return wa.set(e, o), o;
}
const cr = (e, t) => e.trim() === t.trim();
function Ip({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: a, updateBody: s, removeNote: i }) {
  const [c, l] = x({}), [u, d] = x({}), f = xp(e), m = N({ documentId: e, annotations: n, notesLoad: r });
  m.current = { documentId: e, annotations: n, notesLoad: r };
  const y = N(/* @__PURE__ */ new Map()), h = N(/* @__PURE__ */ new Map()), p = N(/* @__PURE__ */ new Map()), b = N(/* @__PURE__ */ new Set()), w = A((E) => {
    const { key: P } = E, I = () => h.current.has(P) ? h.current.get(P) : (m.current.annotations.find((T) => T.key === P) ?? E).note, _ = async () => {
      const T = f.get(P);
      if (!T || b.current.has(P)) return;
      const R = I(), $ = (R == null ? void 0 : R.body) ?? "";
      let O = T.text.trim(), W = !1;
      if (!(cr(O, T.base) && !p.current.has(P)) && !cr(O, $)) {
        if ($.trim() && !cr($, T.base) && $.trim() !== p.current.get(P) && (O = O ? `${$.trim()}

${O}` : $.trim(), W = !0), R)
          O ? h.current.set(P, await s(R.id, O)) : E.highlight && (await i(R), h.current.set(P, null));
        else if (O && E.highlight) {
          const { status: se } = m.current.notesLoad;
          if (m.current.documentId === e && se !== "ready") throw new Error(se === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          h.current.set(P, await a(Fi(E.highlight), O));
        }
        p.current.set(P, O);
      }
      const q = f.get(P);
      q && q.text !== T.text ? f.set(P, { text: W ? `${O}

${q.text}` : q.text, base: O }) : f.set(P, null), W && d((se) => ({ ...se, [P]: (se[P] ?? 0) + 1 }));
    }, D = (y.current.get(P) ?? Promise.resolve()).catch(() => {
    }).then(_).then(
      () => l((T) => {
        if (!(P in T)) return T;
        const { [P]: R, ...$ } = T;
        return $;
      }),
      (T) => {
        throw l((R) => ({ ...R, [P]: T instanceof Error ? T.message : String(T) })), T;
      }
    );
    y.current.set(P, D);
    const M = () => {
      y.current.get(P) === D && (y.current.delete(P), h.current.delete(P));
    };
    return D.then(M, M), D;
  }, [e, f, a, s, i]), v = A(async (E) => {
    b.current.add(E.key);
    const P = y.current.get(E.key);
    if (!P) return E.note;
    let I = E.note;
    return await P.catch(() => {
    }).then(() => {
      h.current.has(E.key) && (I = h.current.get(E.key));
    }), I;
  }, []), S = A((E, P) => {
    if (!P) {
      b.current.delete(E);
      return;
    }
    f.set(E, null), l(({ [E]: I, ..._ }) => _);
  }, [f]), k = t && o && r.status === "ready";
  return C(() => {
    if (k)
      for (const E of f.keys()) {
        const P = m.current.annotations.find((I) => I.key === E);
        P && w(P).catch(() => {
        });
      }
  }, [k, f]), j(() => ({ drafts: f, failures: c, merges: u, flush: w, close: v, closed: S }), [f, c, u, w, v, S]);
}
const Ap = 6e3;
function Np(e) {
  const [t, n] = x(null), r = N(0), o = N(e);
  o.current = e, C(() => n(null), [e]), C(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), Ap);
    return () => clearTimeout(i);
  }, [t]);
  const a = A((i, c) => {
    r.current += 1;
    const l = r.current;
    n((u) => u ? { ...u, label: ` ${u.restores.length + 1} 条`, restores: [...u.restores, c], serial: l } : { label: i, restores: [c], failure: "", serial: l });
  }, []), s = A(() => {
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
const fo = "annotations", zi = Jt(null);
function ho() {
  const e = Tt(zi);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function _p() {
  var e;
  try {
    const t = et();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function Lp({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r } = tt(), o = j(_p, []), a = kp(o.highlights, t), s = fp({ port: o.notes, documentId: t, resetKey: n }), { favorites: i, add: c, remove: l } = Sp(n), u = j(
    () => Tp({ highlights: a.highlights, notes: s.notes, favorites: i }),
    [a.highlights, s.notes, i]
  ), d = N(0), f = N({}), [m, y] = x(null), [h, p] = x(null), { removed: b, offerUndo: w, undo: v } = Np(n), [S, k] = x("");
  C(() => {
    y(null), p(null), k("");
  }, [n]), C(() => {
    if (!S) return;
    const ne = setTimeout(() => k(""), 4e3);
    return () => clearTimeout(ne);
  }, [S]);
  const E = A((ne, ee) => {
    d.current += 1, y({ key: ne, from: ee, serial: d.current });
  }, []), P = A((ne) => {
    const ee = `highlight:${ne.id}`;
    p(ee), E(ee, "page"), r(fo);
  }, [r, E]), I = !!(o.notes && t), { create: _, updateBody: D, remove: M } = s, T = A(async (ne) => {
    await M(ne.id);
    const ee = a.highlights.some((te) => Oi(ne, te)) ? "批注" : "笔记";
    w(ee, async () => {
      await _(ne.anchor, ne.body, ne.source);
    });
  }, [a.highlights, M, _, w]), R = Ip({
    documentId: t,
    canWrite: I,
    annotations: u,
    notesLoad: s.load,
    highlightsReady: a.load.status === "ready",
    create: _,
    updateBody: D,
    removeNote: T
  }), { add: $, remove: O } = a, { drafts: W, close: Q, closed: q } = R, se = A(async (ne) => {
    var oe;
    const { key: ee, highlight: te, favorite: Te } = ne;
    if (Te) {
      l(Te.id), w("收藏", async () => c(Te));
      return;
    }
    let ie = !1;
    try {
      const ae = await Q(ne);
      if (!te) {
        ae && await T(ae), ie = !0;
        return;
      }
      const z = ((oe = W.get(ee)) == null ? void 0 : oe.text.trim()) || (ae == null ? void 0 : ae.body) || "";
      ae && await M(ae.id);
      const X = (ae == null ? void 0 : ae.anchor) ?? Fi(te);
      ie = await O(te.id);
      let G = !ie;
      if (!ie && !ae) return;
      w(ie ? "高亮" : "批注", async () => {
        const { id: le, createdAt: we, ...de } = te;
        if (!G && !await $(de)) throw new Error("高亮没存成");
        G = !0, z && await _(X, z, ae == null ? void 0 : ae.source);
      });
    } catch (ae) {
      throw k(`没删成：${ae instanceof Error ? ae.message : String(ae)}`), ae;
    } finally {
      q(ee, ie);
    }
  }, [l, c, T, O, M, $, _, w, W, Q, q]), fe = A(async (ne) => {
    const ee = u.find(({ note: te }) => (te == null ? void 0 : te.id) === ne);
    ee != null && ee.note ? ee.highlight ? await T(ee.note) : await se(ee) : await M(ne);
  }, [u, M, T, se]), ce = j(() => ({ ...s, remove: fe }), [s, fe]), V = !!(o.highlights && t), ye = j(
    () => ({ canHighlight: V, canWrite: I, highlights: a, notes: ce, annotations: u, focus: m, point: E, editing: h, setEditing: p, annotate: P, saver: R, remove: se, removed: b, undo: v, problem: S, bridge: f }),
    [V, I, a, ce, u, m, E, h, P, R, se, b, v, S]
  );
  return /* @__PURE__ */ g(zi.Provider, { value: ye, children: e });
}
const $p = Vt(function({ extensions: t }) {
  return /* @__PURE__ */ g(Lp, { children: /* @__PURE__ */ g(lp, { extensions: t }) });
});
let Nn = null;
function Cp() {
  return Nn || (Nn = import("marked").catch((e) => {
    throw Nn = null, e;
  })), Nn;
}
function Dp(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function Op(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, Dp(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var c;
    const s = a.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
const Fp = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function zp(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(Fp, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function Bp({ body: e, onCite: t }) {
  const n = N(null);
  return C(() => {
    const r = n.current;
    if (!r) return;
    let o = !0;
    return r.textContent = e, (async () => {
      try {
        const { marked: a } = await Cp(), { text: s, slots: i } = Os(zp(e), { bareLatex: !0 }), c = String(a.parse(s, { async: !1 })), l = i.length ? await Fs(c, i) : c;
        o && Op(r, l, "");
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
        var a, s, i;
        const o = (i = (s = (a = r.target).closest) == null ? void 0 : s.call(a, "sup.reader-note-cite")) == null ? void 0 : i.getAttribute("data-ref");
        o && t && t(o);
      }
    }
  );
}
function Hp({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: a }) {
  const s = (e == null ? void 0 : e.id) ?? un, [i, c] = x((e == null ? void 0 : e.body) ?? ""), [l, u] = x(!1);
  C(() => c((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
  const d = async (f) => {
    u(!0);
    try {
      await f();
    } catch {
    } finally {
      u(!1);
    }
  };
  return /* @__PURE__ */ L(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${Pr(e.body)}` : "记一笔",
      onPointerDown: (f) => f.stopPropagation(),
      onKeyDown: (f) => {
        f.key === "Escape" && (f.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ L("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ g(xs, { size: 13, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ g(J, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ g(gt, { size: 13, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ L("form", { className: "reader-note-edit", onSubmit: (f) => {
          f.preventDefault(), i.trim() && d(() => r.save(s, i.trim()));
        }, children: [
          /* @__PURE__ */ g(
            Ds,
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
          /* @__PURE__ */ L("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ g(J, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: s, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ g(J, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ L(ke, { children: [
          /* @__PURE__ */ g(Bp, { body: e.body, onCite: a }),
          /* @__PURE__ */ L("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ L(J, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ g(il, { size: 13, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ g("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ g(J, { className: "reader-note-icon", disabled: l, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ g(qr, { size: 13, "aria-hidden": !0 }) }),
            /* @__PURE__ */ g(J, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ g(cl, { size: 13, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ g("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function Up({ notes: e, page: t, height: n, onBack: r, onCite: o, pane: a, single: s = !0 }) {
  const i = (f) => f.page === t && (s || !a || a === f.pane), c = e.notes.filter((f) => i(f.anchor)), l = e.draft && i(e.draft) ? e.draft : null;
  if (!c.length && !l) return null;
  const u = (f) => {
    var m;
    return Math.round((((m = f.point) == null ? void 0 : m.y) ?? 0.04) * n);
  }, d = [
    ...c.map((f) => ({ note: f, anchor: f.anchor, id: f.id })),
    ...l ? [{ note: null, anchor: l, id: un }] : []
  ];
  return /* @__PURE__ */ g("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: d.map(({ note: f, anchor: m, id: y }) => {
    var p, b;
    const h = ((p = e.open) == null ? void 0 : p.id) === y;
    return /* @__PURE__ */ L("div", { className: "reader-note-pin-slot", style: { top: u(m) }, "data-open": h ? "true" : void 0, children: [
      /* @__PURE__ */ g(
        J,
        {
          className: "reader-note-pin",
          "data-draft": f ? void 0 : "true",
          "aria-expanded": h,
          "aria-label": f ? `笔记：${Pr(f.body)}` : "正在记的这一笔",
          title: f ? Pr(f.body, 80) : "正在记的这一笔",
          onPointerDown: (w) => w.stopPropagation(),
          onClick: () => h ? e.close() : e.setOpen({ id: y, editing: !f }),
          children: /* @__PURE__ */ g(xs, { size: 12, "aria-hidden": !0 })
        }
      ),
      h ? /* @__PURE__ */ g(Hp, { note: f, anchor: m, editing: ((b = e.open) == null ? void 0 : b.editing) ?? !1, notes: e, onBack: r, onCite: o ?? void 0 }) : null
    ] }, y);
  }) });
}
function Bi([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function jp(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function Hi(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => Bi(o, t));
}
function Wp(e, t, n = 0.06) {
  var y, h;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (y = e.sentenceBoxes) != null && y.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, a = r.map((p) => p[3] - p[1]).sort((p, b) => p - b), s = (h = e.sentenceBoxes) != null && h.length ? a[Math.floor(a.length / 2)] : 0;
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
function Kp(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const qp = 4200, Vp = 314, Jp = 1.1;
function Xp(e) {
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
function Gp({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = x(null);
  C(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const a = r ? Wp(t, r) : null;
  if (!t.page || !a || !r) return null;
  const s = Math.min(Vp, Math.round(a.width * r.width * Jp));
  return /* @__PURE__ */ L("div", { className: "reader-cite-preview", style: { width: s }, children: [
    /* @__PURE__ */ g(En, { pdf: e, page: t.page, region: a, cssWidth: s, label: `第 ${t.page} 页上的出处` }),
    Hi(t, r).map((i, c) => /* @__PURE__ */ g("span", { className: "reader-cite-preview-box", style: Kp(i, a) }, c))
  ] });
}
function Yp({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const a = N(null), s = !!(e && e.page === t && (e.pane ?? "source") === n);
  return C(() => {
    var l;
    if (!s) return;
    const i = (l = a.current) == null ? void 0 : l.querySelector("span"), c = setTimeout(() => {
      var u;
      return (u = i == null ? void 0 : i.scrollIntoView) == null ? void 0 : u.call(i, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(c);
  }, [s, e == null ? void 0 : e.serial]), !e || !s ? null : /* @__PURE__ */ g("div", { ref: a, className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((i, c) => /* @__PURE__ */ g("span", { style: { left: i.left * r, top: i.top * o, width: i.width * r, height: i.height * o } }, c)) }, e.serial);
}
function Zp({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: a, visibleMode: s = "source" }) {
  const i = N(/* @__PURE__ */ new Map()), [c, l] = x(null), u = (e == null ? void 0 : e.citations) ?? null, d = N(/* @__PURE__ */ new Map()), f = N(() => null);
  f.current = (w) => {
    var S, k;
    const v = w.itemId ? n.find((E) => E.itemId === w.itemId) : null;
    return ((S = at(v, r, "source")) == null ? void 0 : S.pageSize) ?? ((k = r == null ? void 0 : r.source) == null ? void 0 : k.pages.find((E) => E.page === w.page)) ?? null;
  };
  const m = N(() => null);
  m.current = (w, v) => {
    const S = w.itemId ? n.find((P) => P.itemId === w.itemId) : null, k = at(S, r, "translated"), E = k && k.box.page === v ? st(k, 1, 1) : null;
    return E ? [E] : null;
  };
  const y = A(async (w) => {
    const v = f.current(w);
    if (v || !w.page || !a) return v;
    const S = w.page;
    return d.current.has(S) || d.current.set(S, a.getPage(S).then((k) => k.getViewport({ scale: 1 }), () => null)), d.current.get(S);
  }, [a]);
  C(() => {
    if (!c) return;
    const w = setTimeout(() => l(null), qp);
    return () => clearTimeout(w);
  }, [c]), C(() => {
    i.current.clear(), d.current.clear();
  }, [t, a]);
  const h = A((w) => {
    const v = jp(w, s);
    if (!v) return;
    const { pane: S, page: k } = v;
    o(k, S, "出处");
    const E = Date.now();
    if (S === "translated") {
      const P = m.current(w, k);
      P ? l({ pane: S, page: k, boxes: P, serial: E }) : y(w).then((I) => l({ pane: S, page: k, boxes: I && w.blockBox ? [Bi(w.blockBox, I)] : [], serial: E }));
      return;
    }
    y(w).then((P) => l({ pane: S, page: k, boxes: Hi(w, P), serial: E }));
  }, [o, y, s]), p = A(async (w) => {
    let v = i.current.get(w);
    !v && u && t && ([v] = await u(t, [w]).catch(() => []), v && i.current.set(w, v)), v && h(v);
  }, [u, t, h]);
  return { citations: j(() => u && t ? {
    resolve: async (w) => {
      const v = await u(t, w);
      for (const S of v) i.current.set(S.ref, S);
      return v.map(Xp);
    },
    open: (w) => {
      const v = i.current.get(w.ref);
      v && h(v);
    },
    preview: a ? (w) => {
      const v = i.current.get(w.ref);
      return v != null && v.page ? /* @__PURE__ */ g(Gp, { pdf: a, citation: v, sizeOf: y }) : null;
    } : void 0
  } : void 0, [u, t, h, a, y]), flash: c, openRef: u && t ? p : null };
}
const Qp = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, Sa = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function eg(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(Qp, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => tg(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function tg(e) {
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
    t += Sa.test(o) || Sa.test(a) ? r : ` ${r}`;
  }
  return t;
}
const ng = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function ka(e) {
  return ng.test(e);
}
function rg(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function og(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (ka(c.text) || rg(c.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) ka(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function ag(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? Ta(s) : null;
    i && sg(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = Ta(a), i = s.bottom - s.top, c = [...a].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    l && o.push(l);
  }
  return o;
}
function Ta(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function sg(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const Rr = ".textLayer, .reader-layout-page, .reader-html-page", _n = ".reader-layout-page", Ea = "svg.reader-layout-math";
function xr(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function ig(e) {
  var t, n;
  return ((t = xr(e.startContainer)) == null ? void 0 : t.closest(Rr)) ?? ((n = xr(e.endContainer)) == null ? void 0 : n.closest(Rr)) ?? null;
}
const cg = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, lg = /^[\p{Script=Latin}\p{N}(\[$]/u;
function ug(e, t) {
  var s, i, c;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${Ea}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, m;
    if (l.matches(Ea))
      u = `$${l.getAttribute("data-tex") || ""}$`, m = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const h = l.textContent || "", p = l.firstChild;
      let b = 0, w = h.length;
      p && p === e.startContainer && (b = e.startOffset), p && p === e.endContainer && (w = e.endOffset), u = h.slice(b, w), m = l.getAttribute("y");
      let v = 0;
      try {
        v = ((s = l.getComputedTextLength) == null ? void 0 : s.call(l)) || 0;
      } catch {
        v = 0;
      }
      f = d + v, b > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const y = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && y !== o) n += `

`;
    else if (r !== null && m !== r) n += `
`;
    else if (n && Number.isFinite(a) && Number.isFinite(d)) {
      const h = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - a > h * 0.2 && cg.test(n) && lg.test(u) && (n += " ");
    }
    n += u, r = m, o = y, a = f;
  }
  return n;
}
function dg(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = xr(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(_n)) ?? (n != null && n.querySelector(_n) ? n : null);
  if (r) {
    const o = r.matches(_n) ? [r] : [...r.querySelectorAll(_n)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => ug(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Ui(e) {
  return eg(dg(e));
}
const fg = 4e3;
function hg(e, t, n) {
  if (e.length) {
    const o = _f(e, n), a = o ? pi(e).find((s) => s.id === o) : null;
    if (a) return a.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function Pa(e) {
  var a, s;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${Re}]`)) ?? null;
  return r ? { text: Ui(e).slice(0, fg), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function ji(e, t, n, r, o) {
  let a = null, s = 0.15;
  for (const i of e) {
    const c = at(i, t, n);
    if (!c || c.box.page !== r) continue;
    const l = st(c, 1, 1);
    if (!l) continue;
    const u = o.y < l.top ? l.top - o.y : o.y > l.top + l.height ? o.y - l.top - l.height : 0, d = o.x < l.left ? l.left - o.x : o.x > l.left + l.width ? o.x - l.left - l.width : 0, f = u + d * 0.25;
    (f < s || f === 0 && a === null) && (a = i, s = f);
  }
  return a;
}
function mg({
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
  const c = Number(e.getAttribute(Re)) || 0;
  if (c < 1) return null;
  const l = e.getAttribute(Ee) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, m = (r ? a.find((y) => y.itemId === r) ?? null : null) ?? (d ? ji(a, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (m == null ? void 0 : m.itemId) ?? null,
    selection: o,
    sourceText: `${(m == null ? void 0 : m.source.text) || (m == null ? void 0 : m.markdown) || ""}`.trim(),
    translatedText: `${(m == null ? void 0 : m.translatedBlockText) || (m == null ? void 0 : m.translated.text) || ""}`.trim(),
    section: hg(s, a, (m == null ? void 0 : m.source.page) ?? c),
    point: d
  };
}
const pg = 50, Ir = 1, gg = 200;
function yg(e, t) {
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
function Ma(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function Ra(e, t, n) {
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
const bg = 8;
function xa(e, t) {
  const n = Ma(e), r = Ma(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const a = Ra(n.chars, r, !1), s = Ra(n.chars, r, !0), i = Math.min(bg, r.length), c = a.length >= i, l = s.length >= i;
  return c && l && s.start >= a.start ? [n.at[a.start], n.at[s.end - 1] + 1] : c ? [n.at[a.start], e.length] : l ? [0, n.at[s.end - 1] + 1] : null;
}
function Ia(e, t, n) {
  const r = e.filter((o) => {
    const a = o[n];
    return a && a[1] > t[0] && a[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function vg(e, t, n, r, o, a = 0) {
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
    for (const [d, f, m, y] of u.boxes) {
      const h = i < f ? f - i : i > y ? i - y : 0, p = s < d ? d - s : s > m ? s - m : 0, b = h * 4 + p;
      (!c || b < c.distance) && (c = { index: u.index, distance: b });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function wg(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - Ir), a = Math.min(r, n[1] + Ir);
  if (o <= 1 && a >= r) return e;
  const s = t[o - 1], i = t[a - 1], c = e.sourceText.slice(s.source[0], i.source[1]).trim(), l = s.translated && i.translated && e.translatedText ? e.translatedText.slice(s.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: a, count: r } };
}
function Sg(e, t, n) {
  if (e.selection) {
    const s = xa(e.sourceText, e.selection);
    if (s) return Ia(t, s, "source");
    const i = t.every((c) => c.translated) ? xa(e.translatedText, e.selection) : null;
    return i ? Ia(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), a = vg(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return a ? [a, a] : null;
}
const kg = 1200;
function Tg(e, t, n = kg) {
  return Promise.race([Eg(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function Eg(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < gg) return e;
  const a = r.find((s) => s.itemId === e.itemId);
  if (!a || ks(a)) return e;
  try {
    const [s] = await t(n, [e.itemId]), i = s != null && s.found ? s.sentenceCount ?? 0 : 0;
    if (i < 2 + Ir || i > pg || s.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (y, h) => `${e.itemId}#${h + 1}`), l = yg(await t(n, c), i);
    if (!l.length) return e;
    const u = s.translatedText === e.translatedText ? l : l.map((y) => ({ ...y, translated: null })), d = at(a, o, e.pane), f = d ? st(d, 1, 1) : null, m = Sg(e, u, { blockBox: s.blockBox ?? null, rect: f });
    return m ? wg(e, u, m) : e;
  } catch {
    return e;
  }
}
function Pg(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Re}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(Re)) || 0, i = (o.closest(`[${Ee}]`) ?? o).getAttribute(Ee) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (a && c) return { page: a, pane: i, canvas: c, slot: o };
  }
  return null;
}
function Mg({ onDone: e, onCancel: t }) {
  const [n, r] = x(null), o = N(null), a = N(null);
  C(() => {
    const c = (l) => {
      l.key === "Escape" && (l.preventDefault(), l.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", c, !0), () => window.removeEventListener("keydown", c, !0);
  }, [t]);
  const s = (c, l) => {
    const u = a.current;
    u && (u.style.pointerEvents = "none");
    try {
      return Pg(c, l);
    } finally {
      u && (u.style.pointerEvents = "");
    }
  }, i = n ? { left: Math.min(n.from.x, n.to.x), top: Math.min(n.from.y, n.to.y), width: Math.abs(n.to.x - n.from.x), height: Math.abs(n.to.y - n.from.y) } : null;
  return /* @__PURE__ */ L(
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
        const d = Vh(l.canvas.getBoundingClientRect(), u, { x: c.clientX, y: c.clientY });
        d && e({ page: l.page, pane: l.pane, region: d, canvas: l.canvas, point: { x: u.x, y: u.y, target: l.slot } });
      },
      children: [
        /* @__PURE__ */ g("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ g("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const Aa = 5e4, Rg = 2e4;
function lr(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function cS(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function xg(e, t = null) {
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
function Ig(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function Wi(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function lS(e, t) {
  var r;
  const n = Wi(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function uS(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function Ag(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Ng(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Ng(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function _g(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = Ag(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: Ig(o.selection, n),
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
function Lg(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: lr(e.question.text, Aa), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: lr(e.answer.text, Aa),
      thought: e.answer.thought ? lr(e.answer.thought, Rg) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function $g(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function Cg(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function Dg(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function Og(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const Fg = 50, Ki = 2, ur = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function zg() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function Na(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function Bg({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = x(!1), [i, c] = x(ur), [l, u] = x(!1), [d, f] = x(""), [m, y] = x("idle"), [h, p] = x(null), [b, w] = x(0), [v, S] = x([]), k = A((z) => {
    p(z), S([]);
  }, []), E = A((z) => S((X) => [...X, z].slice(-Ki)), []), [P, I] = x(() => /* @__PURE__ */ new Map()), _ = N(/* @__PURE__ */ new Set()), D = N(/* @__PURE__ */ new Map()), M = (z) => {
    if (!z) return null;
    const X = D.current.get(z);
    return X || (T.current.records.some((G) => G.message_id === z) ? z : null);
  }, T = N(i);
  T.current = i;
  const R = N(t);
  R.current = t;
  const $ = N(0), O = A(async (z, X, G, le = []) => {
    if (!r) return;
    const we = await r.messages(z.conversation_id, { limit: Fg, ...G ? { beforeSeq: G } : {} }), de = [...we.messages, ...le];
    $.current += 1;
    const ue = {
      conversation: z,
      main: X ?? z,
      records: de,
      compactions: we.compactions || [],
      hasMore: we.has_more,
      key: `${z.conversation_id}:${$.current}`,
      initial: _g(de, we.compactions || [], R.current.documentId)
    };
    T.current = ue, c(ue);
  }, [r]), W = A(async () => {
    s(!0);
    const z = T.current.conversation;
    if (!(!r || (z == null ? void 0 : z.kind) === "main" && z.status !== "archived")) {
      u(!0), f("");
      try {
        const X = await r.main(R.current.documentId || void 0);
        await O(X, X);
      } catch (X) {
        f(X instanceof Error ? X.message : String(X));
      } finally {
        u(!1);
      }
    }
  }, [r, O]), Q = A((z) => {
    k(z), W();
  }, [W]), q = N(t.documentId);
  C(() => {
    q.current !== t.documentId && (q.current = t.documentId, T.current = ur, c(ur), k(null), I(/* @__PURE__ */ new Map()), D.current.clear(), a && W());
  }, [t.documentId, a, W]);
  const se = A(async () => {
    const z = T.current, X = z.records[0];
    if (!(!z.conversation || !X || !z.hasMore)) {
      u(!0);
      try {
        await O(z.conversation, z.main, X.seq, z.records);
      } finally {
        u(!1);
      }
    }
  }, [O]), fe = A(async (z) => {
    const X = () => T.current.records.some((G) => G.message_id === z);
    for (let G = 0; G < 20 && !X() && T.current.hasMore; G += 1) await se();
    for (const [G, le] of D.current) if (le === z) return G;
    return X() ? z : null;
  }, [se]), ce = A(async (z) => {
    const G = T.current.conversation;
    if (!r || !G) return;
    for (const he of z.memoryIds) _.current.add(he);
    let le = z.memoryIds;
    if (!le.length && o && z.startedAt) {
      const he = Cg(
        await o.list({ source_conversation_id: G.conversation_id, created_after: $g(z.startedAt) }).catch(() => []),
        _.current
      );
      for (const re of he) _.current.add(re.id);
      le = he.map((re) => re.id);
      const H = z.answerId;
      he.length && H && I((re) => new Map(re).set(H, he));
    }
    const we = Lg({ ...z, memoryIds: le }, R.current.documentId, zg(), M(z.editedFrom));
    let de;
    try {
      de = await r.append(G.conversation_id, we);
    } catch (he) {
      if (G.kind !== "side" || !/ask_conversation_not_open/.test(Na(he))) throw he;
      await r.reopen(G.conversation_id), de = await r.append(G.conversation_id, we);
    }
    const [ue, ve] = de.messages;
    z.questionId && ue && D.current.set(z.questionId, ue.message_id), z.answerId && ve && D.current.set(z.answerId, ve.message_id), c((he) => {
      var H;
      return ((H = he.conversation) == null ? void 0 : H.conversation_id) === G.conversation_id ? { ...he, conversation: de.conversation, records: [...he.records, ...de.messages] } : he;
    }), n == null || n(de.messages), de.compaction_due && G.kind === "main" && r.compact(G.conversation_id).then(() => w((he) => he + 1), () => {
    });
  }, [r, o, n]), V = A(async (z) => {
    const X = T.current.conversation, G = M(z);
    if (!r || !X || !G) return null;
    try {
      await r.supersede(X.conversation_id, G);
    } catch (de) {
      if (!/ask_message_superseded/.test(Na(de))) throw de;
    }
    const le = T.current.records.find((de) => de.message_id === G), we = T.current.records.findIndex((de) => de.message_id === G);
    return c((de) => ({ ...de, records: de.records.map((ue, ve) => ve >= we && we >= 0 && !ue.superseded_at ? { ...ue, superseded_at: "now" } : ue) })), (le == null ? void 0 : le.selection) ?? null;
  }, [r]), ye = A((z) => {
    ce(z).catch((X) => f(`这一轮没存上：${X instanceof Error ? X.message : String(X)}`));
  }, [ce]), ne = A(async (z) => {
    var le;
    const X = T.current, G = X.main;
    if (!(!r || !G || ((le = X.conversation) == null ? void 0 : le.kind) !== "main")) {
      f("");
      try {
        const we = Dg(X.records, z), de = await r.fork({
          parent_id: G.conversation_id,
          ...we ? { forked_from_message_id: we } : {},
          title: Og(z.text),
          ...R.current.documentId ? { document_id: R.current.documentId } : {}
        });
        await O(de, G);
      } catch (we) {
        f(`开不了副对话：${we instanceof Error ? we.message : String(we)}`);
      }
    }
  }, [r, O]), ee = A(async (z) => {
    const X = T.current.main;
    if (r)
      try {
        await O(await r.get(z), X);
      } catch (G) {
        f(`打不开副对话：${G instanceof Error ? G.message : String(G)}`);
      }
  }, [r, O]), te = A(async () => {
    const z = T.current.main;
    z && await O(z, z).catch(() => {
    });
  }, [O]), Te = A(async () => {
    const z = T.current.conversation;
    if (!(!r || (z == null ? void 0 : z.kind) !== "side")) {
      y("busy");
      try {
        await r.close(z.conversation_id), y("idle"), await te();
      } catch {
        y("failed");
      }
    }
  }, [r, te]), ie = A(async () => r != null && r.archived ? r.archived(R.current.documentId) : [], [r]), oe = A(async (z) => {
    f(""), k(null);
    try {
      await O(z, T.current.main);
    } catch (X) {
      f(`打不开这个对话：${X instanceof Error ? X.message : String(X)}`);
    }
  }, [O, k]), ae = A(async () => {
    const z = T.current.main;
    if (!r || !z) return;
    await r.archive(z.conversation_id);
    const X = await r.main(R.current.documentId || void 0);
    await O(X, X);
  }, [r, O]);
  return {
    visible: a,
    view: i,
    loading: l,
    error: d,
    pending: h,
    compacted: b,
    setPending: k,
    extras: v,
    addExtra: E,
    closingSide: m,
    notices: P,
    persistent: !!r,
    openMain: W,
    ask: Q,
    close: A(() => s(!1), []),
    loadEarlier: se,
    locate: fe,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: M,
    onTurn: ye,
    rewrite: V,
    fork: ne,
    openSide: ee,
    backToMain: te,
    closeSide: Te,
    archiveMain: ae,
    listArchived: ie,
    viewArchived: oe,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function _a(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = xg({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function Hg({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = x([]), s = N(0), i = N(r);
  i.current = r;
  const c = () => (s.current += 1, s.current);
  C(() => {
    var m, y;
    if (a([]), !e || !t) return;
    let d = !1;
    const f = (h) => {
      !d && h.length && a((p) => [...p, ...h]);
    };
    return (m = e.threads) == null || m.list(t).then(
      (h) => f(h.map((p) => ({ key: c(), anchor: p.anchor, threadId: p.threadId, title: p.title }))),
      () => {
      }
    ), (y = e.conversations) == null || y.bookMessages(t).then(
      (h) => f(h.map((p) => _a(p, c(), i.current)).filter((p) => !!p)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = A((d) => {
    const f = d.filter((m) => !m.document_id || m.document_id === t).map((m) => _a(m, c(), i.current)).filter((m) => !!m);
    f.length && a((m) => [...m.filter((y) => !f.some((h) => h.messageId === y.messageId)), ...f]);
  }, [t]), u = A((d) => a((f) => f.filter((m) => m.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function Ug(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function jg(e, t, n) {
  var o;
  const r = Wi(e);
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
function Wg({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ g(Vr, { size: 13, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function Kg({ saved: e, onShow: t, onDone: n }) {
  return C(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ g("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ L(ke, { children: [
    /* @__PURE__ */ g(Vr, { size: 13, "aria-hidden": !0 }),
    /* @__PURE__ */ L("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ g(J, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ L("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const qg = jr(() => import("./ReaderAskPanel-Bg5d_Nw6.js"));
function Vg({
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
  pdfDocuments: y,
  loadTranslatedPdf: h,
  currentPage: p,
  visibleMode: b,
  activePanel: w = null,
  panelHost: v = null
}) {
  const S = j(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), k = A((B, F, U) => {
    const K = B ? a.find((Y) => Y.itemId === B) : null, Z = K ? at(K, s, F) : null, me = Z && Z.box.page === U ? st(Z, 1, 1) : null;
    return me ? { x: me.left, y: me.top } : null;
  }, [a, s]), E = Hg({ port: e, documentId: n, resetKey: l, pointOf: k }), P = Bg({ port: e, book: S, onAppended: E.addRecords }), I = Zp({ port: e, jobId: r, regions: a, metadata: s, goToPage: u, pdf: y.source, visibleMode: b }), [_, D] = x(null), [M, T] = x(null), R = A(
    (B, F, U, K) => mg({
      pageElement: (B == null ? void 0 : B.closest(`[${Re}]`)) ?? null,
      clientX: F,
      clientY: U,
      itemId: c(),
      selection: K,
      regions: a,
      bookmarks: i,
      metadata: s
    }),
    [c, a, i, s]
  ), $ = A(() => {
    var F;
    const B = Pa(((F = globalThis.getSelection) == null ? void 0 : F.call(globalThis)) ?? null);
    return !B.text || !B.element || !B.rect ? null : R(B.element, B.rect.left + B.rect.width / 2, B.rect.top + B.rect.height / 2, B.text);
  }, [R]), [O, W] = x(null), [Q, q] = x(null), se = N({ visible: P.visible, pending: P.pending, legacy: M });
  se.current = { visible: P.visible, pending: P.pending, legacy: M };
  const fe = N(0), ce = A((B) => {
    const F = ++fe.current;
    Tg(B, { citations: e == null ? void 0 : e.citations, jobId: r, regions: a, metadata: s }).then((U) => {
      F === fe.current && V(U);
    });
  }, [e, r, a, s, P.ask]), V = (B) => {
    const { visible: F, pending: U, legacy: K } = se.current;
    if (F && !K && U && !Jg(U, B)) {
      W(B);
      return;
    }
    W(null), T(null), P.ask(B);
  };
  C(() => {
    (!P.pending || !P.visible) && W(null);
  }, [P.pending, P.visible]);
  const ye = j(() => O ? {
    label: Xg(O),
    replace: () => {
      W(null), P.setPending(O);
    },
    ...P.extras.length < Ki ? {
      add: () => {
        W(null), P.addExtra(O);
      }
    } : {},
    dismiss: () => W(null)
  } : null, [O, P.extras.length, P.setPending, P.addExtra]);
  C(() => {
    if (!e) return;
    const B = (F) => {
      var Z;
      if (F.key !== "?" || F.metaKey || F.ctrlKey || F.altKey || F.defaultPrevented) return;
      const U = F.target;
      if ((Z = U == null ? void 0 : U.closest) != null && Z.call(U, "input, textarea, select, [contenteditable='true']")) return;
      const K = $();
      K && (F.preventDefault(), F.stopImmediatePropagation(), ce(K));
    };
    return window.addEventListener("keydown", B, !0), () => window.removeEventListener("keydown", B, !0);
  }, [e, $, ce]);
  const ne = N(y);
  ne.current = y;
  const ee = N(h);
  ee.current = h;
  const te = A(async ({ page: B, pane: F, region: U, canvas: K }) => {
    var Y;
    const Z = ne.current[F] ?? (F === "translated" ? await ((Y = ee.current) == null ? void 0 : Y.call(ee)) ?? null : null);
    let me;
    if (Z)
      me = await Jh(Z, B, U);
    else {
      const ge = K ?? document.querySelector(`[${Ee}="${F}"] [${Re}="${B}"] canvas`);
      if (!ge) throw new Error(`第 ${B} 页还没画出来，翻到那一页再试`);
      me = await Xh(ge, U);
    }
    return new File([me], Gh(B, U), { type: "image/png" });
  }, []), [Te, ie] = x(null), oe = N(P.pending);
  oe.current = P.pending;
  const ae = j(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ g(ll, { size: 15, "aria-hidden": !0 }),
    run: () => {
      const B = oe.current, F = (B == null ? void 0 : B.pane) || (b === "translated" ? "translated" : "source");
      return te({ page: (B == null ? void 0 : B.page) || p() || 1, pane: F, region: Xn });
    }
  }], [te, p, b]), [z, X] = x(!1), [G, le] = x(""), we = A(async (B) => {
    X(!1), le("");
    try {
      const F = await te(B), U = R(B.point.target, B.point.x, B.point.y, "");
      ie((K) => ({ id: ((K == null ? void 0 : K.id) || 0) + 1, files: [F] })), U ? ce({ ...U, itemId: null, sourceText: "", translatedText: "" }) : P.openMain();
    } catch (F) {
      le(F instanceof Error ? F.message : String(F));
    }
  }, [te, R, ce]), de = A(() => X(!1), []), ue = A(() => {
    le(""), X((B) => !B);
  }, []), ve = A(async (B) => {
    if (B.threadId && (e != null && e.threads) && n) {
      try {
        const F = await e.threads.get(n, B.threadId);
        T({ anchor: F.anchor || B.anchor, messages: F.messages || [], mark: B });
      } catch {
        T({ anchor: B.anchor, messages: [], mark: B });
      }
      return;
    }
    await he(B.messageId);
  }, [e, n]), he = async (B) => {
    T(null), await P.openMain();
    const F = B ? await P.locate(B) : null;
    F && q((U) => ({ id: F, serial: ((U == null ? void 0 : U.serial) || 0) + 1 }));
  }, H = N(he);
  H.current = he;
  const re = A((B) => {
    var F;
    return void H.current((F = B.source) == null ? void 0 : F.messageId);
  }, []), pe = j(() => t.enabled ? Wg({
    anchorOf: (B) => jg(B, k, b === "translated" ? "translated" : "source"),
    sourceOf: (B) => {
      var K;
      const F = (K = P.view.conversation) == null ? void 0 : K.conversation_id, U = B ? P.storedIdOf(B) : null;
      return F && U ? { conversationId: F, messageId: U } : null;
    },
    save: (B, F, U) => {
      t.create(B, F, U).then(
        (K) => D((Z) => ({ note: K, error: "", serial: ((Z == null ? void 0 : Z.serial) || 0) + 1 })),
        (K) => D((Z) => ({ note: null, error: K instanceof Error ? K.message : String(K), serial: ((Z == null ? void 0 : Z.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, k, b, P.view.conversation, P.storedIdOf]), Ne = A((B) => {
    u(B.anchor.page, B.anchor.pane, "笔记"), t.setOpen({ id: B.id, editing: !1 }), D(null);
  }, [u, t.setOpen]), Ie = A((B) => {
    var K;
    if (!e) return [];
    const F = Pa(((K = globalThis.getSelection) == null ? void 0 : K.call(globalThis)) ?? null), U = R(B.target, B.clientX, B.clientY, F.element ? F.text : "");
    return U ? [{
      key: "ask",
      label: U.selection ? "问这段" : "在这里提问",
      hint: U.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: U.selection ? "提问" : void 0,
      onSelect: () => ce(U)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        le(""), X(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !U.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(Ug(U, o))
    }] : []] : [];
  }, [e, R, ce, t.enabled, t.startDraft, o]), Le = M ? {
    anchor: M.anchor,
    messages: M.messages,
    onClose: () => T(null),
    onDelete: e != null && e.threads && M.mark.threadId ? () => {
      e.threads.remove(n, M.mark.threadId).catch(() => {
      }), E.removeMark(M.mark.key), T(null);
    } : void 0
  } : null, Ue = j(() => f ? (B, F) => {
    f(B, F ?? void 0), requestAnimationFrame(() => m(B, "translated"));
  } : null, [f, m]), je = A((B) => yi(a, B), [a]), [Fe, ct] = x(0), Ge = A(({ mode: B, width: F }) => {
    ct(B === "dock" ? Math.round(F) : 0);
  }, []), We = !P.persistent || !!P.view.conversation || !!P.error, [lt, ze] = x(0);
  C(() => {
    if (!P.visible) return;
    ze(p());
    let B = 0;
    const F = () => {
      window.clearTimeout(B), B = window.setTimeout(() => ze(p()), 200);
    };
    return document.addEventListener("scroll", F, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", F, { capture: !0 }), window.clearTimeout(B);
    };
  }, [P.visible, p]);
  const Ae = e && (P.visible && We || M) ? /* @__PURE__ */ g(Ur, { fallback: null, children: /* @__PURE__ */ g(
    qg,
    {
      port: e,
      jobId: r,
      book: S,
      ask: P,
      legacy: Le,
      onShowSelection: ({ page: B, pane: F }) => u(B, F, "提问"),
      onJumpToPage: (B) => u(B, void 0, "提问"),
      pageCount: d,
      onLayout: Ge,
      dockTaken: w !== null,
      dockHost: v,
      onEditBlock: Ue,
      canEditBlock: je,
      attachTools: ae,
      attachRequest: Te,
      reading: lt > 0 ? { page: lt, pane: b === "translated" ? "translated" : "source" } : null,
      contextOffer: ye,
      focusMessage: Q,
      extraAnswerActions: pe ? [pe] : void 0,
      citations: I.citations
    }
  ) }) : null, Oe = A(() => D(null), []), Be = z || G || _ ? /* @__PURE__ */ L(ke, { children: [
    z ? /* @__PURE__ */ g(Mg, { onDone: (B) => void we(B), onCancel: de }) : null,
    G ? /* @__PURE__ */ L("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => le(""), children: [
      "截图没成：",
      G
    ] }) : null,
    /* @__PURE__ */ g(Kg, { saved: _, onShow: Ne, onDone: Oe })
  ] }) : null, Ye = P.visible && We || !!M, Ke = P.close, Gt = A(() => {
    if (Ye) {
      T(null), Ke();
      return;
    }
    P.openMain();
  }, [Ye, Ke, P.openMain]);
  return { marks: E.marks, onMark: ve, menuItems: Ie, panel: Ae, overlay: Be, cropping: z, toggleCrop: ue, open: P.openMain, toggle: Gt, showing: Ye, reserveRight: Ye ? Fe : 0, enabled: !!e, backToConversation: re, citationFlash: I.flash, openCitation: I.openRef };
}
function Jg(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function Xg(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const Gg = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function Yg() {
  const e = tt(), t = j(() => {
    try {
      return et().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r } = ho(), o = Vg({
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
  }), { marks: a, onMark: s, menuItems: i, panel: c, overlay: l, cropping: u, toggleCrop: d, enabled: f, toggle: m, showing: y, reserveRight: h, backToConversation: p, citationFlash: b, openCitation: w } = o, v = n.enabled;
  C(() => (r.current = f ? { backToConversation: p, openCitation: w } : {}, () => {
    r.current = {};
  }), [r, f, p, w]);
  const S = j(() => f ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: Is,
      pressed: y,
      onClick: m
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: ul,
      place: "bottom",
      pressed: u,
      onClick: d
    }],
    menuItems: i,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: a.length || n.notes.length || n.draft || b ? ({ page: k, width: E, height: P, pane: I }) => /* @__PURE__ */ L(ke, { children: [
      /* @__PURE__ */ g(Yp, { flash: b, page: k, pane: I, width: E, height: P }),
      a.length ? /* @__PURE__ */ g(dp, { marks: a, page: k, height: P, onOpen: s }) : null,
      v ? /* @__PURE__ */ g(Up, { notes: n, page: k, height: P, onBack: p, onCite: w, pane: I, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: Gg,
    reserveRight: h,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: u
  } : {}, [f, i, a, s, m, y, h, u, d, v, n, p, e.visibleMode, b, w]);
  return Lt(S), /* @__PURE__ */ L(ke, { children: [
    c,
    l
  ] });
}
const Zg = { id: "ask", title: "提问", Component: Yg };
function Qg({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ g("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ g(J, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function qi(e) {
  const t = N(!1);
  return e && (t.current = !0), t.current;
}
const ey = jr(() => import("./AnnotationsPanel-Csnd_nhC.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), Vi = { id: fo, label: "批注", short: "批注", Icon: Vr, needsJob: !1, width: 340 };
function ty() {
  const e = tt(), t = e.activePanel === Vi.id;
  if (!qi(t)) return null;
  const r = /* @__PURE__ */ g(Ur, { fallback: null, children: /* @__PURE__ */ g(ey, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? Xr(r, e.panelHost) : r;
}
function ny() {
  const { activePanel: e } = tt(), { removed: t, undo: n, problem: r } = ho();
  return /* @__PURE__ */ L(ke, { children: [
    /* @__PURE__ */ g(ty, {}),
    /* @__PURE__ */ g(Qg, { removed: t, onUndo: n }),
    r && e !== fo ? /* @__PURE__ */ g("div", { className: "reader-highlight-error", role: "status", children: r }) : null
  ] });
}
const ry = {
  id: "annotations",
  title: "批注",
  Component: ny,
  panels: [Vi]
};
function Ar() {
  try {
    return et().translationVersions ?? null;
  } catch {
    return null;
  }
}
function oy(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function ay(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function sy(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function iy({ documentId: e, jobId: t }) {
  const [n, r] = x([]), [o, a] = x(null);
  C(() => {
    r([]);
    const i = Ar();
    if (!i || !e) return;
    let c = !1;
    return i.list(e).then((l) => {
      c || (r(l.versions), a(l.currentVersionId));
    }).catch(() => {
    }), () => {
      c = !0;
    };
  }, [e, t]);
  const s = ay(n, t, o);
  return j(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function cy({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = x(null), [s, i] = x(""), [c, l] = x(""), u = N(0);
  C(() => {
    u.current += 1, a(null), i(""), l("");
  }, [e, t]);
  const d = A((y) => {
    const h = Ar(), p = n.find((w) => w.versionId === y);
    if (!h || !p || !e) return;
    const b = ++u.current;
    i(y), l(""), (async () => {
      const w = et(), v = await h.resolveJob(e, y);
      if (!v) throw new Error("这一份还没有能读的译文。");
      const S = await w.loadReaderPayload(v, { includeOptionalArtifacts: !0 }), k = w.resolveReaderTranslatedPdfUrl(S.jobPayload, S.manifestPayload);
      if (!k) throw new Error("这一份没有译文 PDF。");
      return { versionId: y, name: p.name, jobId: v, url: k, regions: oy(Ss(S.regionsPayload)) };
    })().then((w) => {
      b === u.current && a(w);
    }).catch((w) => {
      b === u.current && l((w == null ? void 0 : w.message) || "这一份打不开。");
    }).finally(() => {
      b === u.current && i("");
    });
  }, [e, n]), f = A(() => {
    u.current += 1, a(null), i(""), l("");
  }, []), m = A(async () => {
    var p, b;
    const y = Ar();
    if (!y || !o || !e) return;
    try {
      await y.select(e, o.versionId);
    } catch (w) {
      l((w == null ? void 0 : w.message) || "换不过去，请稍后再试。");
      return;
    }
    const h = (p = globalThis.location) == null ? void 0 : p.href;
    h && ((b = globalThis.history) == null || b.replaceState(globalThis.history.state, "", sy(h, o.jobId))), a(null);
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
    adopt: m
  }), [n, r, o, s, c, d, f, m]);
}
function ly(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: dl,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ g($m, { compare: e, onDone: t })
  } : null;
}
function uy(e) {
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
function dy() {
  var i;
  const e = tt(), t = cy({
    documentId: e.documentId,
    jobId: e.jobId,
    versions: e.translationVersions,
    readingVersionId: e.versionId || ""
  }), { visibleMode: n, setWorkspace: r } = e, o = ((i = t.compared) == null ? void 0 : i.url) || "";
  C(() => {
    o && n !== "compare" && r("compare");
  }, [o]);
  const a = t.clear;
  C(() => {
    n !== "compare" && a();
  }, [n, a]);
  const s = j(() => {
    const c = ly(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: uy(t) };
  }, [t]);
  return Lt(s), null;
}
const fy = { id: "compare", title: "对比版本", Component: dy };
function Ji(e) {
  var i;
  if (!e || e.isCollapsed || !e.rangeCount) return [];
  const t = e.getRangeAt(0), n = t.commonAncestorContainer, r = n.nodeType === 3 ? [n] : (() => {
    const c = [], l = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let u = l.nextNode(); u; u = l.nextNode()) t.intersectsNode(u) && c.push(u);
    return c;
  })(), o = [], a = /* @__PURE__ */ new Map();
  for (const c of r) {
    const l = (i = c.parentElement) == null ? void 0 : i.closest(Rr);
    if (!l) continue;
    const u = l.closest(`.${Sn}`) ?? l;
    let d = a.get(u);
    d || (d = u.getBoundingClientRect(), a.set(u, d));
    const f = document.createRange();
    if (f.selectNodeContents(c), c === t.startContainer && f.setStart(c, t.startOffset), c === t.endContainer && f.setEnd(c, t.endOffset), !!f.toString().trim())
      for (const m of f.getClientRects()) {
        const y = Math.max(m.left, d.left), h = Math.min(m.right, d.right);
        h - y > 0.5 && o.push({ left: y, top: m.top, right: h, bottom: m.bottom });
      }
  }
  const s = n.nodeType === 1 ? n : n.parentElement;
  for (const c of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!t.intersectsNode(c)) continue;
    const l = c.getBoundingClientRect();
    l.width > 0.5 && o.push({ left: l.left, top: l.top, right: l.right, bottom: l.bottom });
  }
  return ag(o);
}
const Ln = (e) => Math.min(1, Math.max(0, e));
function hy(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, a = (r.top + r.bottom) / 2, s = t.find((f) => o >= f.left && o <= f.left + f.width && a >= f.top && a <= f.top + f.height);
    if (!s || s.width <= 0 || s.height <= 0) continue;
    const i = Ln((r.left - s.left) / s.width), c = Ln((r.top - s.top) / s.height), l = { x: i, y: c, w: Ln((r.right - s.left) / s.width) - i, h: Ln((r.bottom - s.top) / s.height) - c };
    if (l.w <= 0 || l.h <= 0) continue;
    const u = `${s.pane}:${s.page}`, d = n.get(u) ?? { page: s.page, pane: s.pane, rects: [] };
    d.rects.push(l), n.set(u, d);
  }
  return [...n.values()];
}
function Xi(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(Jn)) || 0;
  return {
    page: Number(e.getAttribute(Re)) || 0,
    pane: e.getAttribute(Ee) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function my(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = Ji(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${Re}][${Ee}]`)) {
    const a = Xi(o);
    a && r.push(a);
  }
  return hy(n, r);
}
const py = ".textLayer", La = 8, gy = 34, yy = 56;
function by(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function hn(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = ig(n);
  if (!r) return null;
  const o = Ui(e);
  if (!o) return null;
  const a = r.closest(`[${Re}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(Re)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(Ee)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function mo(e) {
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
const Gi = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function vy() {
  const e = hn();
  return e ? [{ key: "copy", label: "复制", hint: Gi ? "⌘C" : "Ctrl+C", onSelect: () => {
    mo(e.text);
  } }] : [];
}
function wy(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Sy(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function ky(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function $a(e, t) {
  const n = by(e), r = n == null ? void 0 : n.closest(py), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = wy(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), c = a.slice(i, Math.min(a.length, s + 61)), l = og(Sy(c), s - i);
  if (!l) return null;
  const u = ky(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function Ty(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = $a(t.startContainer, "start"), r = $a(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function Ey({ menuItemsAt: e }) {
  const t = N(null), n = N(!1), r = N(!1), o = N(0), a = N(e);
  a.current = e;
  const [s, i] = x(null), c = N(null), l = A(() => {
    var k;
    o.current = 0;
    const d = t.current;
    if (!d) return;
    const f = ((k = globalThis.getSelection) == null ? void 0 : k.call(globalThis)) ?? null, m = Ji(f), y = d.getBoundingClientRect();
    for (; d.children.length > m.length; ) d.lastElementChild.remove();
    if (m.forEach((E, P) => {
      const I = d.children[P] ?? d.appendChild(document.createElement("div"));
      I.className = "reader-selection-band", I.style.left = `${E.left - y.left}px`, I.style.top = `${E.top - y.top}px`, I.style.width = `${E.right - E.left}px`, I.style.height = `${E.bottom - E.top}px`;
    }), !n.current) return;
    const h = hn(f);
    if (!h || !m.length) {
      n.current = !1, i(null);
      return;
    }
    const p = m[0], b = m[m.length - 1], w = (Math.min(...m.map((E) => E.left)) + Math.max(...m.map((E) => E.right))) / 2 - y.left, v = p.top - y.top - La - gy, S = v >= yy ? v : b.bottom - y.top + La;
    i((E) => {
      var D;
      const P = E && E.text === h.text ? E.actions : a.current({
        target: h.layer,
        clientX: (p.left + p.right) / 2,
        clientY: (p.top + p.bottom) / 2,
        page: h.page
      }).filter((M) => M.inSelectionBar), I = ((D = c.current) == null ? void 0 : D.offsetWidth) || 220, _ = Math.min(Math.max(w, I / 2 + 8), y.width - I / 2 - 8);
      return E && E.text === h.text && Math.abs(E.left - _) < 0.5 && Math.abs(E.top - S) < 0.5 ? E : { left: _, top: S, text: h.text, page: h.page, pane: h.pane, actions: P };
    });
  }, []), u = A(() => {
    o.current || (o.current = requestAnimationFrame(l));
  }, [l]);
  return C(() => {
    const d = t.current, f = d == null ? void 0 : d.parentElement, m = d == null ? void 0 : d.closest(`.${Xs}`);
    if (!d || !f) return;
    const y = () => {
      m && delete m.dataset.selectPane;
    }, h = (v) => {
      var E, P, I;
      const S = v.target;
      if (S && ((E = c.current) != null && E.contains(S))) return;
      n.current = !1, i(null);
      const k = (I = (P = S == null ? void 0 : S.closest) == null ? void 0 : P.call(S, `[${Re}][${Ee}]`)) == null ? void 0 : I.getAttribute(Ee);
      r.current = !!k && v.button === 0, m && k && v.button === 0 && (m.dataset.selectPane = k);
    }, p = (v) => {
      var E;
      y();
      const S = r.current;
      if (r.current = !1, v.button !== 0 || !S) return;
      const k = ((E = globalThis.getSelection) == null ? void 0 : E.call(globalThis)) ?? null;
      hn(k) && (Ty(k), n.current = !0, u());
    }, b = (v) => {
      const S = hn();
      !S || !v.clipboardData || (v.clipboardData.setData("text/plain", S.text), v.preventDefault());
    }, w = (v) => {
      v.key === "Escape" && n.current && (v.stopPropagation(), n.current = !1, i(null));
    };
    return f.addEventListener("pointerdown", h, !0), window.addEventListener("pointerup", p), window.addEventListener("pointercancel", y), document.addEventListener("selectionchange", u), document.addEventListener("copy", b), document.addEventListener("keydown", w), f.addEventListener("scroll", u, { capture: !0, passive: !0 }), window.addEventListener("resize", u), () => {
      y(), o.current && cancelAnimationFrame(o.current), f.removeEventListener("pointerdown", h, !0), window.removeEventListener("pointerup", p), window.removeEventListener("pointercancel", y), document.removeEventListener("selectionchange", u), document.removeEventListener("copy", b), document.removeEventListener("keydown", w), f.removeEventListener("scroll", u, { capture: !0 }), window.removeEventListener("resize", u);
    };
  }, [u]), /* @__PURE__ */ L(ke, { children: [
    /* @__PURE__ */ g("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    s ? /* @__PURE__ */ g(
      Py,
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
function Py({ bar: e, onDone: t, ref: n }) {
  const [r, o] = x(!1);
  return C(() => {
    if (!r) return;
    const a = setTimeout(() => o(!1), 1200);
    return () => clearTimeout(a);
  }, [r]), /* @__PURE__ */ L(
    "div",
    {
      ref: n,
      className: "reader-selection-bar",
      role: "toolbar",
      "aria-label": "选中的字",
      style: { left: e.left, top: e.top },
      onPointerDown: (a) => a.preventDefault(),
      children: [
        /* @__PURE__ */ L(
          J,
          {
            className: "reader-selection-action",
            title: Gi ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              mo(e.text).then((a) => o(a));
            },
            children: [
              r ? /* @__PURE__ */ g(Wr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ g(Kr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ g("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((a) => {
          const s = a.icon ?? Is;
          return /* @__PURE__ */ L(
            J,
            {
              className: "reader-selection-action",
              title: a.hint ? `${a.label}（${a.hint}）` : a.label,
              onClick: () => {
                t(), a.onSelect();
              },
              children: [
                /* @__PURE__ */ g(s, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
                /* @__PURE__ */ g("span", { children: a.inSelectionBar })
              ]
            },
            a.key
          );
        })
      ]
    }
  );
}
function Ca(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function My(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const a = e[o];
    if (a.rects.some((s) => t >= s.x - r && t <= s.x + s.w + r && n >= s.y - r && n <= s.y + s.h + r)) return a;
  }
  return null;
}
function Da(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((a) => a.page === t && a.pane === n && a.text.trim() === o) ?? null;
}
const Ry = 4e3, xy = 104;
function Iy(e, t, n = null) {
  const r = hn();
  if (!r) return [];
  const o = my().filter((c) => c.pane === "source" || c.pane === "translated");
  if (!o.length) return [];
  const a = r.text.slice(0, Ry), s = o.every((c) => Da(t.highlights, c.page, c.pane, a)), i = async () => {
    var l, u;
    const c = o.map((d) => {
      const f = d.pane, m = Da(t.highlights, d.page, f, a);
      if (m) return m;
      const y = d.rects[0], h = ji(e.regions, e.metadata, f, d.page, { x: y.x + Math.min(y.w, 0.01), y: y.y + y.h / 2 });
      return t.add({
        page: d.page,
        pane: f,
        versionId: f === "translated" ? e.versionId : null,
        itemId: (h == null ? void 0 : h.itemId) ?? null,
        rects: d.rects.slice(0, 200),
        text: a,
        color: "yellow"
      });
    });
    return (u = (l = globalThis.getSelection) == null ? void 0 : l.call(globalThis)) == null || u.removeAllRanges(), await c[0] ?? null;
  };
  return [{
    key: "highlight",
    label: s ? "已高亮" : "高亮这段",
    inSelectionBar: s ? void 0 : "高亮",
    icon: As,
    onSelect: () => {
      s || i();
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: Ns,
    onSelect: () => void i().then((c) => {
      c && n(c);
    })
  }] : []];
}
function Ay({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const a = N(null), s = N(0), c = r !== null && (o.current !== r.serial || s.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return C(() => {
    if (!c) return;
    const u = r.serial;
    if (s.current === u) return;
    const d = setTimeout(() => {
      var f, m, y;
      o.current = u, s.current = u, (y = (m = (f = a.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : m.scrollIntoView) == null || y.call(m, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(d);
  }, [c, r == null ? void 0 : r.serial]), e.length ? /* @__PURE__ */ g("div", { ref: a, className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap((u) => u.rects.map((d, f) => /* @__PURE__ */ g(
    "div",
    {
      className: `reader-highlight is-${u.color}${u.id === c ? " is-pointed" : ""}`,
      style: { left: d.x * t, top: d.y * n, width: d.w * t, height: d.h * n }
    },
    `${u.id}-${f}${u.id === c ? `-${r == null ? void 0 : r.serial}` : ""}`
  ))) }) : null;
}
function Ny({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
  const [o, a] = x(!1);
  return /* @__PURE__ */ L(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (s) => s.preventDefault(),
      children: [
        t ? /* @__PURE__ */ L(J, { className: "reader-selection-action", title: "给这段写批注", onClick: t, children: [
          /* @__PURE__ */ g(Ns, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ L(J, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          mo(e.highlight.text).then((s) => {
            a(s), s && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ g(Kr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ L(J, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ g(qr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function _y() {
  const e = tt(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: a, point: s, annotate: i, remove: c } = ho(), [l, u] = x(null), d = N(0), f = N(!1);
  f.current = !!l;
  const { shellEl: m, versionId: y } = e;
  C(() => {
    if (!m || !r) return;
    const k = (I) => {
      var R, $, O, W;
      if (I.button !== 0 || !(($ = (R = globalThis.getSelection) == null ? void 0 : R.call(globalThis)) != null && $.isCollapsed)) return;
      const _ = (W = (O = I.target) == null ? void 0 : O.closest) == null ? void 0 : W.call(O, `[${Re}][${Ee}]`), D = _ ? Xi(_) : null;
      if (!D) return;
      const M = Ca(t.highlights, D.page, D.pane, y), T = My(M, (I.clientX - D.left) / D.width, (I.clientY - D.top) / D.height);
      u(T ? { highlight: T, left: Math.max(xy, I.clientX), top: Math.max(8, I.clientY - 42) } : null), T && s(`highlight:${T.id}`, "page");
    }, E = () => u(null), P = (I) => {
      I.key !== "Escape" || !f.current || (I.stopPropagation(), E());
    };
    return m.addEventListener("click", k), m.addEventListener("scroll", E, { passive: !0 }), document.addEventListener("keydown", P), () => {
      m.removeEventListener("click", k), m.removeEventListener("scroll", E), document.removeEventListener("keydown", P);
    };
  }, [m, r, t.highlights, y, s]);
  const { highlights: h, add: p } = t, { regions: b, metadata: w } = e, v = A(() => Iy({ regions: b, metadata: w, versionId: y }, { highlights: h, add: p }, o ? i : null), [b, w, y, h, p, o, i]), S = j(() => r ? {
    menuItems: v,
    pageLayer: ({ page: k, pane: E, width: P, height: I, active: _ }) => _ && E !== "compare" ? /* @__PURE__ */ g(Ay, { highlights: Ca(h, k, E, y), width: P, height: I, focus: a, shown: d }) : null
  } : {}, [r, v, h, y, a]);
  return Lt(S), /* @__PURE__ */ L(ke, { children: [
    l ? /* @__PURE__ */ g(
      Ny,
      {
        picked: l,
        onClose: () => u(null),
        onAnnotate: o ? () => {
          u(null), i(l.highlight);
        } : null,
        onRemove: () => {
          u(null);
          const k = n.find(({ highlight: E }) => (E == null ? void 0 : E.id) === l.highlight.id);
          k && c(k).catch(() => {
          });
        }
      }
    ) : null,
    t.error ? /* @__PURE__ */ g("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const Ly = { id: "highlights", title: "高亮", Component: _y }, $y = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', $n = 1.5;
function Cy(e, t) {
  const n = He(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function Dy(e) {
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
function Oy({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: c } = j(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((m, y) => (m.readingOrder ?? 0) - (y.readingOrder ?? 0));
    for (const m of d) {
      const y = Cy(m, a);
      if (!y) continue;
      const h = at(m, o, "source");
      if (!h || h.box.page !== e) continue;
      const p = st(h, t, n);
      !p || p.width < 2 || p.height < 2 || (!u && ((f = h.pageSize) != null && f.width) && (u = t / h.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: m.itemId,
          translatedText: y.content,
          status: "html",
          kind: y.kind,
          sourceText: m.source.text || "",
          typography: a === "source" && y.kind !== "display_formula" ? { font_family: $y } : void 0,
          rect: {
            left: p.left - $n,
            top: p.top - $n,
            width: p.width + $n * 2,
            height: p.height + $n * 2
          },
          changedAtSeq: s,
          changedNow: Date.now() - s < 1500
        }
      }));
    }
    return { items: l, scale: u || 1 };
  }, [r, o, a, e, t, n, s]);
  return i.length ? /* @__PURE__ */ g("div", { className: "reader-html-page", "data-html-page": e, "data-html-text": a, children: i.map(({ item: l, order: u }) => /* @__PURE__ */ g(
    "div",
    {
      className: "reader-html-block",
      "data-html-block": l.itemId,
      "data-html-kind": l.kind,
      style: { "--reader-html-order": u },
      children: /* @__PURE__ */ g(oo, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const Fy = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], Oa = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function zy() {
  var E;
  const e = tt(), [t, n] = x(null), [r, o] = x(0), [a, s] = x(!1), i = j(() => Dy(e.regions), [e.regions]), c = Tu(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", m = ((E = l == null ? void 0 : l.source.background) == null ? void 0 : E.url) || "", [y, h] = x(null);
  C(() => {
    if (h(null), !m) return;
    const P = new AbortController();
    return Ws(m, P.signal).then((I) => {
      !P.signal.aborted && I && h(I);
    }).catch((I) => {
      P.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", I);
    }), () => P.abort();
  }, [m]);
  const p = !e.sourceOnly, { metadata: b, visibleMode: w, setWorkspace: v, translatedPane: S } = e, k = j(() => {
    const P = (I) => {
      n(I), o(Date.now()), I && w === "translated" && v("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: fl,
        pressed: !!t,
        popup: (I) => /* @__PURE__ */ L("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          Fy.filter((_) => _.value !== "translated" || p).map((_) => /* @__PURE__ */ g(
            J,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === _.value,
              title: _.hint,
              onClick: () => {
                P(_.value), I();
              },
              children: _.label
            },
            _.label
          )),
          t === "translated" && d ? /* @__PURE__ */ L(ke, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ L("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              Oa[d.reason] || Oa.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ g(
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
          t === "translated" && f ? /* @__PURE__ */ L(ke, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ g("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          S.canHtml ? /* @__PURE__ */ L(ke, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ g(
              J,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": S.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  S.setUsePdf(!S.usePdf), I();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          l ? /* @__PURE__ */ L(ke, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ g(
              J,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": a,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  s((_) => !_), t || P("translated"), I();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ g("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: I, width: _, height: D, pane: M, active: T }) => !T || M !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ g(
        so,
        {
          source: l.source,
          page: I,
          width: _,
          height: D,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: y
        }
      ) : /* @__PURE__ */ g(
        Oy,
        {
          page: I,
          width: _,
          height: D,
          regions: i.get(I) ?? [],
          metadata: b,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, b, p, w, v, l, a, d, f, u, y, S]);
  return Lt(k), null;
}
const By = { id: "html-page", title: "HTML 页", Component: zy }, Yi = [
  { key: "danger", label: "红" },
  { key: "accent", label: "墨" },
  { key: "ok", label: "绿" },
  { key: "gold", label: "黄" }
], Fa = { pen: 35e-4, highlighter: 0.018 }, za = 0.015, Nr = "retainpdf.reader.ink.v1:";
function Ba(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(Nr + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function Hy(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(Nr + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(Nr + e);
    } catch {
    }
}
function Uy(e, t, n, r, o, a) {
  const s = za * za;
  return e.filter((i) => Zi(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * a) ** 2 <= s)).map((i) => i.id);
}
function Zi(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function jy(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function Wy(e) {
  const [t, n] = x(null), [r, o] = x(Yi[0].key), [a, s] = x(() => Ba(e)), i = N(a), c = N([]);
  C(() => {
    const h = Ba(e);
    i.current = h, s(h), c.current = [];
  }, [e]);
  const l = A((h) => {
    i.current = h, s(h), Hy(e, h);
  }, [e]), u = A((h) => {
    const p = i.current, b = h(p);
    b !== p && (c.current = [...c.current.slice(-49), p], l(b));
  }, [l]), d = A((h) => {
    h.points.length < 1 || u((p) => [...p, { ...h, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` }]);
  }, [u]), f = A((h) => {
    h.length && u((p) => p.filter((b) => !h.includes(b.id)));
  }, [u]), m = A((h) => {
    u((p) => p.some((b) => b.page === h) ? p.filter((b) => b.page !== h) : p);
  }, [u]), y = A(() => {
    const h = c.current.pop();
    h && l(h);
  }, [l]);
  return j(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, erase: f, undo: y, clearPage: m }),
    [t, r, a, d, f, y, m]
  );
}
const Ky = [
  { tool: "pen", label: "画笔", Icon: Bn },
  { tool: "highlighter", label: "荧光笔", Icon: As },
  { tool: "eraser", label: "橡皮", Icon: hl }
];
function qy(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Vy({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ L(ke, { children: [
    Ky.map(({ tool: o, label: a, Icon: s }) => /* @__PURE__ */ g(
      J,
      {
        className: "reader-ink-tool",
        "aria-label": a,
        title: a,
        "aria-pressed": e.tool === o,
        "data-ink-tool": o,
        onClick: () => {
          e.setTool(e.tool === o ? null : o), r();
        },
        children: /* @__PURE__ */ g(s, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      },
      o
    )),
    /* @__PURE__ */ g("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    Yi.map((o) => /* @__PURE__ */ g(
      J,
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
        children: /* @__PURE__ */ g("span", { "aria-hidden": !0 })
      },
      o.key
    )),
    /* @__PURE__ */ g("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ g(J, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ g(ml, { size: 17, strokeWidth: 2, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ g(
      J,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ g(qr, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ g(
      J,
      {
        className: "reader-ink-tool",
        "aria-label": "退出画笔",
        title: "退出画笔（Esc）",
        "data-ink-exit": "true",
        onClick: () => {
          e.setTool(null), r();
        },
        children: /* @__PURE__ */ g(gt, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function Ha({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ g("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ g(Vy, { ink: e, page: t, onPick: n }) });
}
function Jy(e) {
  const t = N(e);
  t.current = e, C(() => {
    const n = (r) => {
      if (qy(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const Xy = "reader-ink-layer";
function Gy(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function Ua({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ g(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: Gy(e.points, t, n),
      style: { stroke: `var(--${e.color})`, strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function Yy({ page: e, pane: t, width: n, height: r, ink: o }) {
  const [a, s] = x(null), i = N(!1), c = o.strokes.filter((h) => Zi(h, e, t)), l = !!o.tool;
  if (!l && !c.length) return null;
  const u = (h) => {
    const p = h.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (h.clientX - p.left) / Math.max(1, p.width))),
      Math.min(1, Math.max(0, (h.clientY - p.top) / Math.max(1, p.height)))
    ];
  }, d = (h, p) => o.erase(Uy(o.strokes, e, t, h, p, r / Math.max(1, n))), f = (h) => {
    if (!o.tool || h.button !== 0) return;
    h.preventDefault(), h.stopPropagation(), h.currentTarget.setPointerCapture(h.pointerId), i.current = !0;
    const [p, b] = u(h);
    o.tool === "eraser" ? d(p, b) : s([[p, b]]);
  }, m = (h) => {
    if (!i.current || !o.tool) return;
    h.stopPropagation();
    const [p, b] = u(h);
    o.tool === "eraser" ? d(p, b) : s((w) => w ? jy(w, p, b) : [[p, b]]);
  }, y = (h) => {
    i.current && (i.current = !1, h.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: o.color, width: Fa[o.tool], points: a }), s(null));
  };
  return /* @__PURE__ */ L(
    "svg",
    {
      className: Xy,
      "data-ink-active": l ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      onPointerDown: f,
      onPointerMove: m,
      onPointerUp: y,
      onPointerCancel: y,
      children: [
        c.map((h) => /* @__PURE__ */ g(Ua, { stroke: h, width: n, height: r }, h.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ g(Ua, { stroke: { tool: o.tool, color: o.color, width: Fa[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const Zy = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function Qy(e) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Bn,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ L("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ g(Bn, { ..._e }),
        /* @__PURE__ */ g("span", { className: "reader-ink-dot", style: { background: `var(--${e.color})` } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (t) => /* @__PURE__ */ g(Ha, { ink: e, onPick: t })
    }],
    menuSection: ({ page: t, close: n }) => /* @__PURE__ */ g(Ha, { ink: e, page: t, onPick: n }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: t, pane: n, width: r, height: o, active: a }) => a ? /* @__PURE__ */ g(Yy, { page: t, pane: n, width: r, height: o, ink: e }) : null,
    takesPointer: !!e.tool,
    shortcuts: Zy
  };
}
function eb() {
  const e = tt(), t = Wy(e.resetKey);
  Jy(t);
  const n = j(() => Qy(t), [t]);
  return Lt(n), null;
}
const tb = { id: "ink", title: "画笔", Component: eb }, nb = jr(() => import("./ReaderMarkdownPanel-CoPkr1kg.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), Qi = { id: "markdown", label: "Markdown", short: "MD", Icon: pl, needsJob: !0 };
function rb() {
  const e = tt(), t = e.activePanel === Qi.id;
  if (!qi(t)) return null;
  const r = /* @__PURE__ */ g(Ur, { fallback: null, children: /* @__PURE__ */ g(nb, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? Xr(r, e.panelHost) : r;
}
const ob = {
  id: "markdown",
  title: "Markdown",
  Component: rb,
  panels: [Qi]
}, ec = "reader-xref", _r = "data-xref", cn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, ab = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${cn})`), sb = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function Lr(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function ib(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function cb(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function lb(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const c = He(i);
    return c === "figure" || c === "table" || c === "formula";
  }, a = (i) => {
    const c = [];
    for (let l = t + i; o(e[l]) && c.length < 40; l += i) c.push(e[l]);
    return i < 0 ? c.reverse() : c;
  }, s = a(n === "table" ? 1 : -1);
  return s.length ? s : a(n === "table" ? -1 : 1);
}
function ub(e, t, n) {
  return (e.find((o) => He(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function db(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = He(r), s = cb(r);
    if (a === "formula") {
      for (const y of s.matchAll(sb)) {
        const h = Lr(y[1]);
        h && n({ key: `equation:${h}`, kind: "equation", label: h, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = ab.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const l = ib(i[1]), u = Lr(i[2]), d = lb(e, o, l), f = [...d.map((y) => y.itemId), r.itemId], m = new Map(e.map((y, h) => [y.itemId, h]));
    f.sort((y, h) => (m.get(y) ?? 0) - (m.get(h) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: ub(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const fb = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${cn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${cn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${cn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${cn})\s*[）)]`, "g"), kind: () => "equation" }
];
function hb(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of fb) {
    o.lastIndex = 0;
    for (const s of e.matchAll(o)) {
      const i = s.length > 2 ? s[1] : "", c = Lr(s[s.length - 1]), l = `${a(i)}:${c}`;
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
function mb(e, t) {
  return hb(e, t).map((n) => ({ start: n.start, end: n.end, className: ec, attrs: { [_r]: n.key } }));
}
const pb = { figure: "图", table: "表", equation: "式" };
function ja(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${pb[e.kind]} ${e.label}`;
}
const Wa = { figure: "图", table: "表", formula: "公式", text: "文字" }, bt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function gb(e, t, n) {
  const r = at(e, t, n), o = r ? st(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = Ti({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function yb(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = at(u, t, n), f = d ? st(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = Ti({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function bb(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function vb(e, t) {
  const n = (o) => {
    const a = He(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function wb({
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
  const c = t.find((M) => M.itemId === e) ?? null, l = j(() => c ? vb(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = x(bt.indexOf(1)), m = bt[d], y = N(null), [h, p] = x(0);
  Ce(() => {
    const M = y.current;
    if (!M) return;
    const T = () => p(M.clientWidth);
    T();
    const R = typeof ResizeObserver == "function" ? new ResizeObserver(T) : null;
    return R == null || R.observe(M), () => R == null ? void 0 : R.disconnect();
  }, []);
  const b = A((M) => {
    const T = l[u + M];
    T && s(T.itemId);
  }, [l, u, s]);
  C(() => {
    const M = (T) => {
      if (T.key === "Escape")
        T.preventDefault(), i();
      else if (T.key === "ArrowLeft")
        T.preventDefault(), b(-1);
      else if (T.key === "ArrowRight")
        T.preventDefault(), b(1);
      else if (T.key === "+" || T.key === "=")
        T.preventDefault(), f((R) => Math.min(bt.length - 1, R + 1));
      else if (T.key === "-" || T.key === "_")
        T.preventDefault(), f((R) => Math.max(0, R - 1));
      else if (T.key === "0")
        T.preventDefault(), f(bt.indexOf(1));
      else
        return;
      T.stopPropagation();
    };
    return window.addEventListener("keydown", M, !0), () => window.removeEventListener("keydown", M, !0);
  }, [i, b]), C(() => {
    const M = y.current;
    if (!M) return;
    const T = (R) => {
      !R.ctrlKey && !R.metaKey || (R.preventDefault(), f(($) => Math.max(0, Math.min(bt.length - 1, $ + (R.deltaY < 0 ? 1 : -1)))));
    };
    return M.addEventListener("wheel", T, { passive: !1 }), () => M.removeEventListener("wheel", T);
  }, []);
  const w = N(null);
  if (!c) return null;
  const v = He(c), S = o.map((M) => ({
    pane: M,
    pdf: (M === "translated" && a ? r.source : r[M]) ?? null,
    where: gb(c, n, M)
  })).filter((M) => !!(M.pdf && M.where)), k = 16, E = typeof window > "u" ? 800 : window.innerHeight, P = Math.min(880, E * 0.9) - 56 - 32 - (S.length > 1 ? 26 : 0), I = S.length ? bb(Math.max(120, (h - k * (S.length - 1) - 32) / S.length), P, S.map((M) => M.where.aspect)) : 0, _ = ((D = S[0]) == null ? void 0 : D.where.page) ?? c.source.page;
  return /* @__PURE__ */ L("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${Wa[v] ?? "这一块"}`, children: [
    /* @__PURE__ */ g("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ L("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ L("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ L("span", { className: "reader-zoom-title", children: [
          Wa[v] ?? "这一块",
          " · 第 ",
          _,
          " 页"
        ] }),
        /* @__PURE__ */ g("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ L("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ g(Mt, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => b(-1), children: /* @__PURE__ */ g(Ts, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ g(Mt, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => b(1), children: /* @__PURE__ */ g(_s, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ g(Mt, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((M) => Math.max(0, M - 1)), children: /* @__PURE__ */ g(Ls, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ L(J, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(bt.indexOf(1)), children: [
            Math.round(m * 100),
            "%"
          ] }),
          /* @__PURE__ */ g(Mt, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === bt.length - 1, onClick: () => f((M) => Math.min(bt.length - 1, M + 1)), children: /* @__PURE__ */ g($s, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ g(Mt, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ g(gt, { size: 16, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ g(
        "div",
        {
          ref: y,
          className: "reader-zoom-body",
          onPointerDown: (M) => {
            const T = y.current;
            !T || M.button !== 0 || (w.current = { x: M.clientX, y: M.clientY, left: T.scrollLeft, top: T.scrollTop }, T.setPointerCapture(M.pointerId));
          },
          onPointerMove: (M) => {
            const T = y.current, R = w.current;
            !T || !R || (T.scrollLeft = R.left - (M.clientX - R.x), T.scrollTop = R.top - (M.clientY - R.y));
          },
          onPointerUp: () => {
            w.current = null;
          },
          children: S.length && h ? /* @__PURE__ */ g("div", { className: "reader-zoom-columns", style: { gap: k }, children: S.map(({ pane: M, pdf: T, where: R }) => /* @__PURE__ */ L("figure", { className: "reader-zoom-column", children: [
            S.length > 1 ? /* @__PURE__ */ g("figcaption", { children: M === "source" ? "原文" : "译文" }) : null,
            M === "translated" && a ? /* @__PURE__ */ g(tc, { layout: a, pdf: T, where: R, cssWidth: I * m }) : /* @__PURE__ */ g(
              En,
              {
                className: "reader-zoom-canvas",
                pdf: T,
                page: R.page,
                region: R.fraction,
                cssWidth: I * m,
                label: `${M === "source" ? "原文" : "译文"}第 ${R.page} 页`
              }
            )
          ] }, M)) }) : /* @__PURE__ */ g("p", { className: "reader-zoom-empty", children: h ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function tc({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ L("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ g(En, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ g(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ g(
          so,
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
const Sb = 380, kb = 320, Dt = 8;
function Tb(e, t, n) {
  const r = Math.max(Dt, Math.min(e.left, n.width - t.width - Dt)), o = e.bottom + Dt, a = o + t.height <= n.height - Dt ? o : Math.max(Dt, e.top - Dt - t.height);
  return { left: r, top: a };
}
function Eb({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const a = e.target.itemIds.map((m) => t.find((y) => y.itemId === m)).filter((m) => !!m);
  if (!a.length) return null;
  const s = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const m of s) {
    const y = m === "translated" && !r.translated ? o : null, h = y ? r.source : r[m], p = h ? yb(a, n, m) : null;
    if (h && p) {
      i = { pdf: h, where: p, layout: y };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(Sb, kb / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = Tb(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ L("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ L("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ g("span", { children: ja(e.target) }),
      /* @__PURE__ */ L("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ g(tc, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ g(En, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: ja(e.target) })
  ] });
}
const Pb = 250;
function Mb(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function Rb(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function xb({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, a] = x(null), [s, i] = x({ back: [], forward: [] }), c = N(s);
  c.current = s;
  const l = N(null), u = N({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = A(() => {
    const { shellEl: m, primaryPane: y } = u.current;
    return Ut(m, y);
  }, []);
  C(() => {
    if (!e) return;
    const m = (v) => {
      var S, k;
      return (k = (S = v.target) == null ? void 0 : S.closest) == null ? void 0 : k.call(S, `.${ec}`);
    }, y = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, h = (v) => {
      var P;
      const S = m(v);
      if (!S) return;
      const k = u.current.index.get(S.getAttribute(_r) || "");
      if (!k) return;
      const E = ((P = S.closest("[data-reader-pane]")) == null ? void 0 : P.getAttribute("data-reader-pane")) || u.current.primaryPane;
      y(), l.current = window.setTimeout(() => {
        const I = S.getBoundingClientRect();
        a({ target: k, pane: E, anchor: { left: I.left, top: I.top, right: I.right, bottom: I.bottom } });
      }, Pb);
    }, p = (v) => {
      const S = m(v);
      !S || S.contains(v.relatedTarget) || (y(), a(null));
    }, b = (v) => {
      var I, _;
      const S = m(v);
      if (!S || v.button !== 0 || v.metaKey || v.ctrlKey || v.shiftKey || `${((I = window.getSelection) == null ? void 0 : I.call(window)) || ""}`.trim()) return;
      const k = u.current.index.get(S.getAttribute(_r) || "");
      if (!k) return;
      v.preventDefault(), v.stopPropagation(), y(), a(null);
      const E = ((_ = S.closest("[data-reader-pane]")) == null ? void 0 : _.getAttribute("data-reader-pane")) || u.current.primaryPane, P = d();
      P && i((D) => Mb(D, P)), u.current.follow(k, E);
    }, w = () => {
      y(), a(null);
    };
    return e.addEventListener("pointerover", h), e.addEventListener("pointerout", p), e.addEventListener("click", b, !0), e.addEventListener("scroll", w, { passive: !0 }), () => {
      y(), e.removeEventListener("pointerover", h), e.removeEventListener("pointerout", p), e.removeEventListener("click", b, !0), e.removeEventListener("scroll", w);
    };
  }, [e, d]);
  const f = A((m) => {
    const y = d();
    if (!y) return !1;
    const h = Rb(c.current, y, m);
    if (!h) return !1;
    const { shellEl: p, primaryPane: b } = u.current;
    return Rt(p, h.to, "auto", b) ? (i(h.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: A(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: A(() => f("back"), [f])
  };
}
const Ib = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function Ab() {
  const e = tt(), t = j(() => db(e.regions), [e.regions]), { jumpToBlock: n } = e, r = A((s, i) => n(s.itemId, i, "引用"), [n]), o = xb({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = j(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => mb(s, t) : void 0,
    shortcuts: Ib
  }), [t]);
  return Lt(a), /* @__PURE__ */ L(ke, { children: [
    o.preview ? /* @__PURE__ */ g(Eb, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ L(J, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ g(gl, { size: 14, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const Nb = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: Ab }, Ka = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), nc = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, _b = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function Lb(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function dr([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function Qe(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? Lb(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function nt(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function qa(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function $b(e) {
  return e.role === "reviewer" ? `审校${dr(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${dr(e.range)}` : `翻译${dr(e.range)}`;
}
function Cb(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...a,
        pages: { ...a.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${nc[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(l.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        l = Qe(l, r, u.map((d) => d.id), (d) => nt(d, n, "排好版，落到书页上", "done", { status: "done" })), l = { ...l, counts: { ...l.counts, done: l.counts.done + u.length } };
      }
      return l;
    }
    case "items_skipped": {
      let c = a;
      for (const { item_id: l, reason: u } of t.items)
        c = Qe(c, r, [l], (d) => nt(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return c;
    }
    case "batch_sent": {
      const c = a.batches[t.batch_id], l = { role: t.role, section: t.section ?? null, ids: [...(c == null ? void 0 : c.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${l.section ? `（第 ${l.section} 节）` : ""}`;
      return Qe({ ...a, batches: { ...a.batches, [t.batch_id]: l }, stage: $b(l) }, r, o, (m) => nt(
        m,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return Qe(a, r, o.slice(0, 1), (c) => ({ ...c, status: c.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return Qe(a, r, ((s = a.batches[t.batch_id]) == null ? void 0 : s.ids) ?? o, (c) => nt(c, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const c = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, l = ((i = a.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = Qe(a, r, t.ok_ids, (f) => nt(f, n, l ? `审校看完 · ${c}` : `译好了 · ${c}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = Qe(u, r, d, (f) => nt(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = Qe(a, r, o, (u) => nt(u, n, `${_b[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = Qe(a, r, o.slice(0, 1), (l) => nt(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? qa(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = Qe(a, r, o.slice(0, 1), (l) => nt(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? qa(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
    }
    case "item_doubt": {
      const c = Qe(a, r, o.slice(0, 1), (l) => nt(l, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...c, counts: { ...c.counts, doubts: c.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...a, thinking: t.text };
    default:
      return a;
  }
}
function Db(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function Ob(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const Fb = nc, zb = 1800;
function Bb() {
  let e = Ka, t = [];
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
      s && t.push(a), e = Cb(e, a), o();
    },
    finish() {
      e = Db(e), o();
    },
    reset(a = !0) {
      e = Ka, a || (t = []), o();
    },
    recorded: () => t
  };
}
function Hb(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const c = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), zb) : 0;
    a += c / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function rc(e, t) {
  return _t(e.subscribe, () => e.get().pages[t]);
}
function Ub(e) {
  return _t(e.subscribe, e.get);
}
function jb({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = j(() => Bb(), [r]), a = _t(o.subscribe, () => o.get().started), [s, i] = x(!0), [c, l] = x(/* @__PURE__ */ new Map()), [u, d] = x(!1), f = N(null), [m, y] = x("");
  C(() => {
    n && y(r);
  }, [n, r]);
  const h = m === r;
  C(() => {
    if (!e || !t || !h) return;
    const b = new AbortController();
    return e.stream(t, { signal: b.signal, onEvent: (w) => o.push(w) }).then(() => {
      b.signal.aborted || o.finish();
    }, () => {
    }), () => b.abort();
  }, [e, t, h, o]), C(() => {
    if (!a || !t) return;
    const b = Bs();
    if (!b) return;
    const w = new AbortController();
    return b.fetchLayout(t, { signal: w.signal }).then(
      (v) => l(new Map(v.pages.map((S) => [S.page_idx, S]))),
      () => {
      }
    ), () => w.abort();
  }, [a, t]), C(() => () => {
    var b;
    return (b = f.current) == null ? void 0 : b.call(f);
  }, [o]);
  const p = A((b) => {
    var w;
    (w = f.current) == null || w.call(f), i(!0), d(!0), f.current = Hb(o, b, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: c, replaying: u, replay: p };
}
const Wb = 58;
function Kb(e) {
  const [t, n] = x(null);
  return Ce(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect();
      n({ top: a.top + Wb, left: a.left + a.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function qb({ trace: e, shellEl: t, total: n }) {
  const r = Ub(e.store), o = Kb(t), [a, s] = x(0);
  if (C(() => {
    r.counts.terms && s((m) => m + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const m of Object.values(r.pages))
    for (const y of Object.values(m.items)) (y.status === "done" || y.status === "skipped" || y.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return Xr(
    /* @__PURE__ */ L(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: { top: o.top, left: o.left },
        children: [
          /* @__PURE__ */ L("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ g("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ g("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ g("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ g("span", { style: { width: `${c}%` } }) }),
            /* @__PURE__ */ L("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              l
            ] }, `terms-${a}`),
            /* @__PURE__ */ L("span", { className: "reader-trace-count", "data-kind": "edit", title: "审校改了几处", children: [
              "改 ",
              u
            ] }),
            d ? /* @__PURE__ */ L("span", { className: "reader-trace-count", "data-kind": "doubt", title: "拿不准的段", children: [
              "拿不准 ",
              d
            ] }) : null,
            f ? /* @__PURE__ */ L("span", { className: "reader-trace-count", "data-kind": "retry", title: "重交了几次", children: [
              "重交 ",
              f
            ] }) : null,
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ L(ke, { children: [
              /* @__PURE__ */ L(J, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ g(yl, { size: 12, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ g(J, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ g(J, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ g(gt, { size: 13, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ g("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const Vb = 45, Jb = 0.9;
function Xb() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function Gb(e, t = !0) {
  const n = [...e], r = !t || Xb() || typeof requestAnimationFrame != "function", [o, a] = x(r ? n.length : 0), s = N(e), i = N(o);
  return C(() => {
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
      const y = c - i.current, h = Math.max(Vb, y / Jb);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(h * m))), a(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : a(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const Va = {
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
function Yb(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function Zb({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = Gb(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const a = e.draft.indexOf(n.after);
    return /* @__PURE__ */ L("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, a),
      /* @__PURE__ */ g("del", { children: n.before }),
      /* @__PURE__ */ g("ins", { children: n.after }),
      e.draft.slice(a + n.after.length),
      /* @__PURE__ */ g("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ L("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ g("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function Qb({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ L("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ L("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ g("span", { children: "这一段的经历" }),
      /* @__PURE__ */ g(J, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ g(gt, { size: 13, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ g("ol", { className: "reader-trace-timeline", children: e.history.map((o, a) => /* @__PURE__ */ L("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ g("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ g("span", { children: o.text })
    ] }, a)) })
  ] });
}
function ev({ store: e, pageIdx: t }) {
  const n = rc(e, t);
  if (!n) return null;
  const { done: r, active: o } = Ob(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${Fb[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ L("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ g("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ g("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ g("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function tv({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (c - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ L("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && Yb(t) ? /* @__PURE__ */ g(Zb, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ g(J, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${Va.skipped} · ${t.note}` : Va[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ g("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ g(Qb, { item: t, onClose: () => o(null) }) : null
  ] });
}
function nv({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = rc(e, o), [s, i] = x(null), c = N(e.get().fxSeq);
  if (C(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ L("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ g(tv, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: l, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ g("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ g(ev, { store: e, pageIdx: o })
  ] });
}
function rv() {
  const e = tt(), t = j(() => {
    try {
      return et().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = jb({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, c = j(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = j(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: bl,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: m }) => f === "source" && m ? /* @__PURE__ */ g(nv, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return Lt(l), o && a ? /* @__PURE__ */ g(qb, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const ov = { id: "translation-trace", title: "翻译过程", Component: rv }, Yn = [tb, ob, ry, fy, Nb, Ly, Zg, ov, By];
function po(e = Yn) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function av(e, t = Yn) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function sv(e) {
  const t = it(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ g(ke, { children: (e.tabs ?? po()).map(({ id: s, label: i, Icon: c, needsJob: l }) => {
    const u = n === s, d = l && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        className: "reader-panel-toggle",
        "aria-label": f,
        "aria-pressed": u,
        title: d ? `${i} 需打开任务阅读` : i,
        disabled: d,
        onClick: () => u ? a() : o(s),
        children: /* @__PURE__ */ g(c, { className: "reader-close-home-icon", ..._e, "aria-hidden": !0 })
      },
      s
    );
  }) });
}
function iv(e) {
  const t = it(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = po().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
    key: c,
    label: l,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === c,
    badge: r == null ? void 0 : r[c],
    onClick: () => a(c)
  }));
  return n ? /* @__PURE__ */ L("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ g("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: m, onClick: y }) => /* @__PURE__ */ L(
      "button",
      {
        type: "button",
        role: "tab",
        "aria-selected": f,
        className: `reader-assistant-dock-tab${f ? " is-active" : ""}`,
        title: d ? `${l} 需打开任务阅读` : l,
        disabled: d,
        onClick: y,
        children: [
          /* @__PURE__ */ g(u, { size: 15, strokeWidth: 2.15, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { className: "reader-assistant-dock-tab-label", children: l }),
          m ? /* @__PURE__ */ g("span", { className: "reader-assistant-dock-badge", children: m }) : null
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
        onClick: s,
        children: /* @__PURE__ */ g(gt, { size: 16, strokeWidth: 2.25, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function cv(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function lv(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function uv(e) {
  return e / 100 * window.innerHeight;
}
function dv(e) {
  return e / 100 * window.innerWidth;
}
function fv(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function ln({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, a] = fv(n);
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
      r = lv(t, o);
      break;
    }
    case "em": {
      r = cv(t, o);
      break;
    }
    case "vh": {
      r = uv(o);
      break;
    }
    case "vw": {
      r = dv(o);
      break;
    }
  }
  return r;
}
function De(e) {
  return parseFloat(e.toFixed(3));
}
function qt({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function $r(e) {
  const { panels: t } = e, n = qt({ group: e });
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
      const u = ln({
        groupSize: n,
        panelElement: o,
        styleProp: a.collapsedSize
      });
      s = De(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = ln({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = De(u / n * 100);
    }
    let c = 0;
    if (a.minSize !== void 0) {
      const u = ln({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      c = De(u / n * 100);
    }
    let l = 100;
    if (a.maxSize !== void 0) {
      const u = ln({
        groupSize: n,
        panelElement: o,
        styleProp: a.maxSize
      });
      l = De(u / n * 100);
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
function Se(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function Cr(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? hv : mv
  );
}
function hv(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function mv(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function oc(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function ac(e, t) {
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
function pv({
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
    const { x: i, y: c } = ac(r, s), l = e === "horizontal" ? i : c;
    l < a && (a = l, o = s);
  }
  return Se(o, "No rect found"), o;
}
let Cn;
function gv() {
  return Cn === void 0 && (typeof matchMedia == "function" ? Cn = !!matchMedia("(pointer:coarse)").matches : Cn = !1), Cn;
}
function sc(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = Cr(
    n,
    Array.from(t.children).filter(oc).map((y) => ({ element: y }))
  ).map(({ element: y }) => y), s = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, m = [];
  {
    let y = -1;
    for (const h of a)
      h.hasAttribute("data-panel") && (y++, h.hasAttribute("data-disabled") || (d++, l === -1 && (l = y), u = y));
  }
  if (d > 1) {
    let y = -1;
    for (const h of a)
      if (h.hasAttribute("data-panel")) {
        y++;
        const p = r.find(
          (b) => b.element === h
        );
        if (p) {
          if (f) {
            const b = f.element.getBoundingClientRect(), w = h.getBoundingClientRect();
            let v;
            if (c) {
              const S = n === "horizontal" ? new DOMRect(
                b.right,
                b.top,
                0,
                b.height
              ) : new DOMRect(
                b.left,
                b.bottom,
                b.width,
                0
              ), k = n === "horizontal" ? new DOMRect(w.left, w.top, 0, w.height) : new DOMRect(w.left, w.top, w.width, 0);
              switch (m.length) {
                case 0: {
                  v = [
                    S,
                    k
                  ];
                  break;
                }
                case 1: {
                  const E = m[0], P = pv({
                    orientation: n,
                    rects: [b, w],
                    targetRect: E.element.getBoundingClientRect()
                  });
                  v = [
                    E,
                    P === b ? k : S
                  ];
                  break;
                }
                default: {
                  v = m;
                  break;
                }
              }
            } else
              m.length ? v = m : v = [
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
            for (const S of v) {
              let k = "width" in S ? S : S.element.getBoundingClientRect();
              const E = gv() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (k.width < E) {
                const I = E - k.width;
                k = new DOMRect(
                  k.x - I / 2,
                  k.y,
                  k.width + I,
                  k.height
                );
              }
              if (k.height < E) {
                const I = E - k.height;
                k = new DOMRect(
                  k.x,
                  k.y - I / 2,
                  k.width,
                  k.height + I
                );
              }
              const P = y <= l || y > u;
              !i && !P && s.push({
                group: e,
                groupSize: qt({ group: e }),
                panels: [f, p],
                separator: "width" in S ? void 0 : S,
                rect: k
              }), i = !1;
            }
          }
          c = !1, f = p, m = [];
        }
      } else if (h.hasAttribute("data-separator")) {
        h.ariaDisabled !== null && (i = !0);
        const p = o.find(
          (b) => b.element === h
        );
        p ? m.push(p) : (f = void 0, m = []);
      } else
        c = !0;
  }
  return s;
}
var wt;
class ic {
  constructor() {
    Lo(this, wt, {});
  }
  addListener(t, n) {
    const r = Yt(this, wt)[t];
    return r === void 0 ? Yt(this, wt)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = Yt(this, wt)[t];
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
    $o(this, wt, {});
  }
  removeListener(t, n) {
    const r = Yt(this, wt)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
wt = new WeakMap();
let jt = {
  cursorFlags: 0,
  state: "inactive"
};
const go = new ic();
function It() {
  return jt;
}
function yv(e) {
  return go.addListener("change", e);
}
function bv(e) {
  const t = jt, n = { ...jt };
  n.cursorFlags = e, jt = n, go.emit("change", {
    prev: t,
    next: n
  });
}
function Wt(e) {
  const t = jt;
  jt = e, go.emit("change", {
    prev: t,
    next: e
  });
}
const vv = (e) => e, fr = () => {
}, cc = 1, lc = 2, uc = 4, dc = 8, Ja = 3, Xa = 12;
let Dn;
function Ga() {
  return Dn === void 0 && (Dn = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (Dn = !0)), Dn;
}
function wv({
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
        if (e && Ga()) {
          const a = (e & cc) !== 0, s = (e & lc) !== 0, i = (e & uc) !== 0, c = (e & dc) !== 0;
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
    return Ga() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const Ya = /* @__PURE__ */ new WeakMap();
function yo(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = Ya.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = It();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = wv({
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
  Ya.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let ot = /* @__PURE__ */ new Map();
const fc = new ic();
function Sv(e) {
  ot = new Map(ot), ot.delete(e);
}
function Za(e, t) {
  for (const [n] of ot)
    if (n.id === e)
      return n;
}
function kt(e, t) {
  for (const [n, r] of ot)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function $t() {
  return ot;
}
function bo(e, t) {
  return fc.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function pt(e, t, n) {
  const r = ot.get(e);
  ot = new Map(ot), ot.set(e, t), fc.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function hc(e) {
  const t = It();
  let n = !1;
  switch (t.state) {
    case "active":
      Wt({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (yo(e), n = !0, t.hitRegions.forEach((r) => {
        const o = kt(r.group.id, !0);
        pt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Qa(e) {
  e.defaultPrevented || hc(e.currentTarget);
}
function kv(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = ac(n, a.rect);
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
function Tv(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function Ev(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: ns(e),
    b: ns(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Se(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: ts(es(n.a)),
    b: ts(es(n.b))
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
const Pv = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function Mv(e) {
  const t = getComputedStyle(mc(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function Rv(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || Mv(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || Pv.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function es(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Se(n, "Missing node"), Rv(n)) return n;
  }
  return null;
}
function ts(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function ns(e) {
  const t = [];
  for (; e; )
    t.push(e), e = mc(e);
  return t;
}
function mc(e) {
  const { parentNode: t } = e;
  return Tv(t) ? t.host : t;
}
function xv(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function Iv({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!oc(n) || n.contains(e) || e.contains(n))
    return !0;
  if (Ev(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (xv(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function vo(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const a = sc(o), s = kv(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && Iv({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function Av(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function $e(e, t, n = 0) {
  return Math.abs(De(e) - De(t)) <= n;
}
function rt(e, t) {
  return $e(e, t) ? 0 : e > t ? 1 : -1;
}
function Bt({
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
  if (rt(r, c) < 0)
    if (a) {
      const l = (o + c) / 2;
      rt(r, l) < 0 ? r = o : r = c;
    } else
      r = c;
  return r = Math.min(i, r), r = De(r), r;
}
function bn({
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
  Se(u != null, "Invalid first pivot index"), Se(d != null, "Invalid second pivot index");
  let f = 0;
  switch (a) {
    case "keyboard": {
      {
        const h = e < 0 ? d : u, p = n[h];
        Se(
          p,
          `Panel constraints not found for index ${h}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: w,
          minSize: v = 0
        } = p;
        if (w) {
          const S = i[h];
          if (Se(
            S != null,
            `Previous layout not found for panel index ${h}`
          ), $e(S, b)) {
            const k = v - S;
            rt(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      {
        const h = e < 0 ? u : d, p = n[h];
        Se(
          p,
          `No panel constraints found for index ${h}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: w,
          minSize: v = 0
        } = p;
        if (w) {
          const S = i[h];
          if (Se(
            S != null,
            `Previous layout not found for panel index ${h}`
          ), $e(S, v)) {
            const k = S - b;
            rt(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      break;
    }
    default: {
      const h = e < 0 ? d : u, p = n[h];
      Se(
        p,
        `Panel constraints not found for index ${h}`
      );
      const b = i[h], { collapsible: w, collapsedSize: v, minSize: S } = p;
      if (w && rt(b, S) < 0)
        if (e > 0) {
          const k = S - v, E = k / 2, P = b + e;
          rt(P, S) < 0 && (e = rt(e, E) <= 0 ? 0 : k);
        } else {
          const k = S - v, E = 100 - k / 2, P = b - e;
          rt(P, S) < 0 && (e = rt(100 + e, E) > 0 ? 0 : -k);
        }
      break;
    }
  }
  {
    const h = e < 0 ? 1 : -1;
    let p = e < 0 ? d : u, b = 0;
    for (; ; ) {
      const v = i[p];
      Se(
        v != null,
        `Previous layout not found for panel index ${p}`
      );
      const S = Bt({
        overrideDisabledPanels: s,
        panelConstraints: n[p],
        prevSize: v,
        size: 100
      }) - v;
      if (b += S, p += h, p < 0 || p >= n.length)
        break;
    }
    const w = Math.min(Math.abs(e), Math.abs(b));
    e = e < 0 ? 0 - w : w;
  }
  {
    let h = e < 0 ? u : d;
    for (; h >= 0 && h < n.length; ) {
      const p = Math.abs(e) - Math.abs(f), b = i[h];
      Se(
        b != null,
        `Previous layout not found for panel index ${h}`
      );
      const w = b - p, v = Bt({
        overrideDisabledPanels: s,
        panelConstraints: n[h],
        prevSize: b,
        size: w
      });
      if (!$e(b, v) && (f += b - v, l[h] = v, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? h-- : h++;
    }
  }
  if (Av(c, l))
    return o;
  {
    const h = e < 0 ? d : u, p = i[h];
    Se(
      p != null,
      `Previous layout not found for panel index ${h}`
    );
    const b = p + f, w = Bt({
      overrideDisabledPanels: s,
      panelConstraints: n[h],
      prevSize: p,
      size: b
    });
    if (l[h] = w, !$e(w, b)) {
      let v = b - w, S = e < 0 ? d : u;
      for (; S >= 0 && S < n.length; ) {
        const k = l[S];
        Se(
          k != null,
          `Previous layout not found for panel index ${S}`
        );
        const E = k + v, P = Bt({
          overrideDisabledPanels: s,
          panelConstraints: n[S],
          prevSize: k,
          size: E
        });
        if ($e(k, P) || (v -= P - k, l[S] = P), $e(v, 0))
          break;
        e > 0 ? S-- : S++;
      }
    }
  }
  const m = Object.values(l).reduce(
    (h, p) => p + h,
    0
  );
  if (!$e(m, 100, 0.1))
    return o;
  const y = Object.keys(o);
  return l.reduce((h, p, b) => (h[y[b]] = p, h), {});
}
function At(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || rt(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function Nt({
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
      Se(c != null, `No layout data found for index ${i}`);
      const l = 100 / o * c;
      r[i] = l;
    }
  let a = 0;
  for (let i = 0; i < t.length; i++) {
    const c = n[i];
    Se(c != null, `No layout data found for index ${i}`);
    const l = r[i];
    Se(l != null, `No layout data found for index ${i}`);
    const u = Bt({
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
      Se(c != null, `No layout data found for index ${i}`);
      const l = c + a, u = Bt({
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
function pc({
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
        groupSize: m,
        separatorToPanels: y
      }
    ] of c)
      if (l.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: l,
          groupSize: m,
          layout: f,
          separatorToPanels: y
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
    const f = a(), m = l.findIndex((p) => p.id === t), y = m === 0, h = m === l.length - 1;
    if (h && c < f && (y || l.slice(0, m).every((p, b) => {
      const w = d[b];
      return (w == null ? void 0 : w.collapsible) && $e(w.collapsedSize, u[w.panelId]);
    }))) {
      const p = l.slice(0, m).reduce((b, w) => b + u[w.id], 0);
      return {
        ...u,
        [t]: De(100 - p)
      };
    }
    return bn({
      delta: h ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: h ? [m - 1, m] : [m, m + 1],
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
      layout: y,
      separatorToPanels: h
    } = n(), p = s({
      nextSize: c,
      panels: f.panels,
      prevLayout: y,
      derivedPanelConstraints: d
    }), b = Nt({
      layout: p,
      panelConstraints: d
    });
    At(y, b) || pt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: m,
      layout: b,
      separatorToPanels: h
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
      return c && $e(l, u);
    },
    resize: (c) => {
      const { group: l } = n(), { element: u } = o(), d = qt({ group: l }), f = ln({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), m = De(f / d * 100);
      i(m);
    }
  };
}
function rs(e) {
  if (e.defaultPrevented)
    return;
  const t = $t();
  vo(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = pc({
          groupId: n.group.id,
          panelId: r.id
        });
        a && o !== void 0 && (a.resize(o), e.preventDefault());
      }
    }
  });
}
function On(e) {
  const t = $t();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function gc({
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
      } = t(), l = Nt({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (At(i, l) || pt(a, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: s,
        layout: l,
        separatorToPanels: c
      }), l);
    }
  };
}
function Pt(e, t) {
  const n = On(e), r = kt(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  Se(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  Se(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = gc({ groupId: n.id }).getLayout(), c = bn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: s,
    prevLayout: i,
    trigger: "keyboard"
  }), l = Nt({
    layout: c,
    panelConstraints: r.derivedPanelConstraints
  });
  At(i, l) || pt(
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
function os(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = On(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && Pt(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && Pt(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && Pt(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && Pt(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), Pt(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = On(t), o = kt(r.id, !0), { derivedPanelConstraints: a, layout: s, separatorToPanels: i } = o, c = r.separators.find(
          (f) => f.element === t
        );
        Se(c, "Matching separator not found");
        const l = i.get(c);
        Se(l, "Matching panels not found");
        const u = l[0], d = a.find(
          (f) => f.panelId === u.id
        );
        if (Se(d, "Panel metadata not found"), d.collapsible) {
          const f = s[u.id], m = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          Pt(t, m - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = On(t).separators.map(
          (s) => s.element
        ), o = Array.from(r).findIndex(
          (s) => s === e.currentTarget
        );
        Se(o !== null, "Index not found");
        const a = e.shiftKey ? o > 0 ? o - 1 : r.length - 1 : o + 1 < r.length ? o + 1 : 0;
        r[a].focus({
          preventScroll: !0
        });
        break;
      }
      case "Home": {
        e.preventDefault(), Pt(t, -100);
        break;
      }
    }
}
function as(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = $t(), n = vo(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((a) => {
    a.separator && (o || (o = !0, a.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const s = t.get(a.group);
    s && r.set(a.group, s.layout);
  }), Wt({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function yc({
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
    const { group: u, groupSize: d } = l, { orientation: f, panels: m } = u, { disableCursor: y } = u.mutableState;
    let h = 0;
    a ? f === "horizontal" ? h = (t.clientX - a.x) / d * 100 : h = (t.clientY - a.y) / d * 100 : f === "horizontal" ? h = t.clientX < 0 ? -100 : 100 : h = t.clientY < 0 ? -100 : 100;
    const p = r.get(u), b = o.get(u);
    if (!p || !b)
      return;
    const {
      defaultLayoutDeferred: w,
      derivedPanelConstraints: v,
      groupSize: S,
      layout: k,
      separatorToPanels: E
    } = b;
    if (v && k && E) {
      const P = bn({
        delta: h,
        initialLayout: p,
        panelConstraints: v,
        pivotIndices: l.panels.map((I) => m.indexOf(I)),
        prevLayout: k,
        trigger: "mouse-or-touch"
      });
      if (At(P, k)) {
        if (h !== 0 && !y)
          switch (f) {
            case "horizontal": {
              i |= h < 0 ? cc : lc;
              break;
            }
            case "vertical": {
              i |= h < 0 ? uc : dc;
              break;
            }
          }
      } else
        pt(l.group, {
          defaultLayoutDeferred: w,
          derivedPanelConstraints: v,
          groupSize: S,
          layout: P,
          separatorToPanels: E
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= s & Ja : c |= i & Ja, t.movementY === 0 ? c |= s & Xa : c |= i & Xa, bv(c), yo(e);
}
function ss(e) {
  const t = $t(), n = It();
  switch (n.state) {
    case "active":
      yc({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function is(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = It(), n = $t();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        Wt({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((a) => {
          const s = kt(a.group.id, !0);
          pt(a.group, s, {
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
      yc({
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
      const a = vo(e, n);
      a.length === 0 ? t.state !== "inactive" && Wt({
        cursorFlags: 0,
        state: "inactive"
      }) : Wt({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), yo(e.currentTarget);
      break;
    }
  }
}
function cs(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (It().state) {
      case "hover":
        Wt({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function ls(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || hc(e.currentTarget) && e.preventDefault();
}
function us(e) {
  let t = 0, n = 0;
  const r = {};
  for (const a of e)
    if (a.defaultSize !== void 0) {
      t++;
      const s = De(a.defaultSize);
      n += s, r[a.panelId] = s;
    } else
      r[a.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const a = De((100 - n) / o);
    for (const s of e)
      s.defaultSize === void 0 && (r[s.panelId] = a);
  }
  return r;
}
function Nv(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((c) => c.element === t);
  if (!r || !r.onResize)
    return;
  const o = qt({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: De(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function _v(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function Lv({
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
        const m = f / 100 * n, y = De(
          m / t * 100
        );
        i.set(d.id, y), o += y;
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
      u[d] = De(
        f / a * l
      );
    }
  else {
    const d = De(
      l / c.length
    );
    for (const f of c)
      u[f] = d;
  }
  return u;
}
function $v(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Ot = /* @__PURE__ */ new Map();
function Cv(e) {
  let t = !0;
  Se(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((y) => {
    for (const h of y) {
      const { borderBoxSize: p, target: b } = h;
      if (b === e.element) {
        if (t) {
          const w = qt({ group: e });
          if (w === 0)
            return;
          const v = kt(e.id);
          if (!v)
            return;
          const S = $r(e), k = v.defaultLayoutDeferred ? us(S) : v.layout, E = Lv({
            group: e,
            nextGroupSize: w,
            prevGroupSize: v.groupSize,
            prevLayout: k
          }), P = Nt({
            layout: E,
            panelConstraints: S
          });
          if (!v.defaultLayoutDeferred && At(v.layout, P) && _v(
            v.derivedPanelConstraints,
            S
          ) && v.groupSize === w)
            return;
          pt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: S,
            groupSize: w,
            layout: P,
            separatorToPanels: v.separatorToPanels
          });
        }
      } else
        Nv(e, b, p);
    }
  });
  a.observe(e.element), e.panels.forEach((y) => {
    Se(
      !r.has(y.id),
      `Panel ids must be unique; id "${y.id}" was used more than once`
    ), r.add(y.id), y.onResize && a.observe(y.element);
  });
  const s = qt({ group: e }), i = $r(e), c = e.panels.map(({ id: y }) => y).join(",");
  let l = e.mutableState.defaultLayout;
  l && ($v(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? us(i), d = Nt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Ot.set(
    f,
    (Ot.get(f) ?? 0) + 1
  );
  const m = /* @__PURE__ */ new Map();
  return sc(e).forEach((y) => {
    y.separator && m.set(y.separator, y.panels);
  }), pt(e, {
    defaultLayoutDeferred: s === 0,
    derivedPanelConstraints: i,
    groupSize: s,
    layout: d,
    separatorToPanels: m
  }), e.separators.forEach((y) => {
    Se(
      !o.has(y.id),
      `Separator ids must be unique; id "${y.id}" was used more than once`
    ), o.add(y.id), y.element.addEventListener("keydown", os);
  }), Ot.get(f) === 1 && (f.addEventListener("contextmenu", Qa, !0), f.addEventListener("dblclick", rs, !0), f.addEventListener("pointerdown", as, !0), f.addEventListener("pointerleave", ss), f.addEventListener("pointermove", is), f.addEventListener("pointerout", cs), f.addEventListener("pointerup", ls, !0)), function() {
    t = !1, Ot.set(
      f,
      Math.max(0, (Ot.get(f) ?? 0) - 1)
    ), Sv(e), e.separators.forEach((y) => {
      y.element.removeEventListener("keydown", os);
    }), Ot.get(f) || (f.removeEventListener(
      "contextmenu",
      Qa,
      !0
    ), f.removeEventListener(
      "dblclick",
      rs,
      !0
    ), f.removeEventListener(
      "pointerdown",
      as,
      !0
    ), f.removeEventListener("pointerleave", ss), f.removeEventListener("pointermove", is), f.removeEventListener("pointerout", cs), f.removeEventListener("pointerup", ls, !0)), a.disconnect();
  };
}
function Dv() {
  const [e, t] = x({}), n = A(() => t({}), []);
  return [e, n];
}
function wo(e) {
  const t = ws();
  return `${e ?? t}`;
}
const Ct = typeof window < "u" ? Ce : C;
function mn(e) {
  const t = N(e);
  return Ct(() => {
    t.current = e;
  }, [e]), A(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function So(...e) {
  return mn((t) => {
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
function ko(e) {
  const t = N({ ...e });
  return Ct(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const bc = Jt(null);
function Ov(e, t) {
  const n = N({
    getLayout: () => ({}),
    setLayout: vv
  });
  Hr(t, () => n.current, []), Ct(() => {
    Object.assign(
      n.current,
      gc({ groupId: e })
    );
  });
}
function vc({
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
  const y = N({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), h = mn((M) => {
    At(y.current.onLayoutChange, M) || (y.current.onLayoutChange = M, c == null || c(M));
  }), p = mn(
    (M, T) => {
      At(y.current.onLayoutChanged, M) || (y.current.onLayoutChanged = M, l == null || l(M, { isUserInteraction: T }));
    }
  ), b = wo(i), w = N(null), [v, S] = Dv(), k = N({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), E = So(w, a);
  Ov(b, s);
  const P = mn(
    (M, T) => {
      const R = It(), $ = Za(M), O = kt(M);
      if (O) {
        let W = !1;
        switch (R.state) {
          case "active": {
            W = R.hitRegions.some(
              (Q) => Q.group === $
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
  ), I = ko({
    defaultLayout: n,
    disableCursor: r
  }), _ = j(
    () => ({
      get disableCursor() {
        return !!I.disableCursor;
      },
      getPanelStyles: P,
      id: b,
      orientation: u,
      registerPanel: (M) => {
        const T = k.current;
        return T.panels = Cr(u, [
          ...T.panels,
          M
        ]), S(), () => {
          T.panels = T.panels.filter(
            (R) => R !== M
          ), S();
        };
      },
      registerSeparator: (M) => {
        const T = k.current;
        return T.separators = Cr(u, [
          ...T.separators,
          M
        ]), S(), () => {
          T.separators = T.separators.filter(
            (R) => R !== M
          ), S();
        };
      },
      updatePanelProps: (M, { disabled: T }) => {
        const R = k.current.panels.find(
          (W) => W.id === M
        );
        R && (R.panelConstraints.disabled = T);
        const $ = Za(b), O = kt(b);
        $ && O && pt($, {
          ...O,
          derivedPanelConstraints: $r($)
        });
      },
      updateSeparatorProps: (M, {
        disabled: T,
        disableDoubleClick: R
      }) => {
        const $ = k.current.separators.find(
          (O) => O.id === M
        );
        $ && ($.disabled = T, $.disableDoubleClick = R);
      }
    }),
    [P, b, S, u, I]
  ), D = N(null);
  return Ct(() => {
    const M = w.current;
    if (M === null)
      return;
    const T = k.current;
    let R;
    if (I.defaultLayout !== void 0 && Object.keys(I.defaultLayout).length === T.panels.length) {
      R = {};
      for (const fe of T.panels) {
        const ce = I.defaultLayout[fe.id];
        ce !== void 0 && (R[fe.id] = ce);
      }
    }
    const $ = {
      disabled: !!o,
      element: M,
      id: b,
      mutableState: {
        defaultLayout: R,
        disableCursor: !!I.disableCursor,
        expandedPanelSizes: k.current.lastExpandedPanelSizes,
        layouts: k.current.layouts
      },
      orientation: u,
      panels: T.panels,
      resizeTargetMinimumSize: T.resizeTargetMinimumSize,
      separators: T.separators
    };
    D.current = $;
    const O = Cv($), { defaultLayoutDeferred: W, derivedPanelConstraints: Q, layout: q } = kt($.id, !0);
    !W && Q.length > 0 && (h(q), p(q, !1));
    const se = bo(b, (fe) => {
      const { defaultLayoutDeferred: ce, derivedPanelConstraints: V, layout: ye } = fe.next;
      if (ce || V.length === 0)
        return;
      const ne = $.panels.map(({ id: te }) => te).join(",");
      $.mutableState.layouts[ne] = ye, V.forEach((te) => {
        if (te.collapsible) {
          const { layout: Te } = fe.prev ?? {};
          if (Te) {
            const ie = $e(
              te.collapsedSize,
              ye[te.panelId]
            ), oe = $e(
              te.collapsedSize,
              Te[te.panelId]
            );
            ie && !oe && ($.mutableState.expandedPanelSizes[te.panelId] = Te[te.panelId]);
          }
        }
      });
      const ee = It().state !== "active";
      h(ye), ee && p(ye, fe.isUserInteraction);
    });
    return () => {
      D.current = null, O(), se();
    };
  }, [
    o,
    b,
    p,
    h,
    u,
    v,
    I
  ]), C(() => {
    const M = D.current;
    M && (M.mutableState.defaultLayout = n, M.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ g(bc.Provider, { value: _, children: /* @__PURE__ */ g(
    "div",
    {
      ...m,
      className: t,
      "data-group": !0,
      "data-testid": b,
      id: b,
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
vc.displayName = "Group";
function To() {
  const e = Tt(bc);
  return Se(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function Fv(e, t) {
  const { id: n } = To(), r = N({
    collapse: fr,
    expand: fr,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: fr
  });
  Hr(t, () => r.current, []), Ct(() => {
    Object.assign(
      r.current,
      pc({ groupId: n, panelId: e })
    );
  });
}
function Dr({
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
  ...y
}) {
  const h = !!c, p = wo(c), b = ko({
    disabled: a
  }), w = N(null), v = So(w, s), {
    getPanelStyles: S,
    id: k,
    orientation: E,
    registerPanel: P,
    updatePanelProps: I
  } = To(), _ = d !== null, D = mn(
    ($, O, W) => {
      d == null || d($, c, W);
    }
  );
  Ct(() => {
    const $ = w.current;
    if ($ !== null) {
      const O = {
        element: $,
        id: p,
        idIsStable: h,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: _ ? D : void 0,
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
      return P(O);
    }
  }, [
    i,
    n,
    r,
    o,
    _,
    p,
    h,
    l,
    u,
    D,
    P,
    b
  ]), C(() => {
    I(p, { disabled: a });
  }, [a, p, I]), Fv(p, f);
  const M = () => {
    const $ = S(k, p);
    if ($)
      return JSON.stringify($);
  }, T = _t(
    ($) => bo(k, $),
    M,
    M
  );
  let R;
  return T ? R = JSON.parse(T) : o !== void 0 ? R = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : R = { flexGrow: 1 }, /* @__PURE__ */ g(
    "div",
    {
      ...y,
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": p,
      id: p,
      ref: v,
      style: {
        ...zv,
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
Dr.displayName = "Panel";
const zv = {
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
function Bv({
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
    a = Nt({
      layout: bn({
        delta: l - s,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = Nt({
      layout: bn({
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
function wc({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const c = wo(a), l = ko({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = x({}), [f, m] = x("inactive"), [y, h] = x(!1), p = N(null), b = So(p, o), {
    disableCursor: w,
    id: v,
    orientation: S,
    registerSeparator: k,
    updateSeparatorProps: E
  } = To(), P = S === "horizontal" ? "vertical" : "horizontal";
  Ct(() => {
    const D = p.current;
    if (D !== null) {
      const M = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: D,
        id: c
      }, T = k(M), R = yv(
        (O) => {
          m(
            O.next.state !== "inactive" && O.next.hitRegions.some(
              (W) => W.separator === M
            ) ? O.next.state : "inactive"
          );
        }
      ), $ = bo(
        v,
        (O) => {
          const { derivedPanelConstraints: W, layout: Q, separatorToPanels: q } = O.next, se = q.get(M);
          if (se) {
            const fe = se[0], ce = se.indexOf(fe);
            d(
              Bv({
                layout: Q,
                panelConstraints: W,
                panelId: fe.id,
                panelIndex: ce
              })
            );
          }
        }
      );
      return () => {
        R(), $(), T();
      };
    }
  }, [v, c, k, l]), C(() => {
    E(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, E]);
  let I;
  n && !w && (I = "not-allowed");
  let _;
  if (n)
    _ = "disabled";
  else
    switch (f) {
      case "active": {
        _ = "active";
        break;
      }
      default:
        y ? _ = "focus" : _ = f;
    }
  return /* @__PURE__ */ g(
    "div",
    {
      ...i,
      "aria-controls": u.valueControls,
      "aria-disabled": n || void 0,
      "aria-orientation": P,
      "aria-valuemax": u.valueMax,
      "aria-valuemin": u.valueMin,
      "aria-valuenow": u.valueNow,
      children: e,
      className: t,
      "data-separator": _,
      "data-testid": c,
      id: c,
      onBlur: () => h(!1),
      onFocus: () => h(!0),
      ref: b,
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
wc.displayName = "Separator";
const Eo = 30, Po = 65, vn = 50, Hv = 100 - Po, Uv = 100 - Eo;
function jv(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(Po, Math.max(Eo, t)) : vn;
}
function Mo(e) {
  return 100 - e;
}
function Ft(e) {
  return `${e}%`;
}
const Ro = "reader-document", wn = "reader-assistant", Sc = "retainpdf.reader.ai-split-layout.v1", Wv = {
  [Ro]: Mo(vn),
  [wn]: vn
};
function xo(e) {
  const t = jv(e == null ? void 0 : e[wn]);
  return {
    [Ro]: Mo(t),
    [wn]: t
  };
}
function Kv() {
  try {
    const e = JSON.parse(localStorage.getItem(Sc) || "null");
    return xo(e);
  } catch {
    return Wv;
  }
}
function qv(e) {
  try {
    localStorage.setItem(Sc, JSON.stringify(xo(e)));
  } catch {
  }
}
function hr(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = xo(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[wn]}vw`
  );
}
function Vv() {
  const e = N(null), [t] = x(Kv);
  Ce(() => {
    const o = e.current;
    return hr(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = A((o) => {
    hr(e.current, o);
  }, []), r = A((o, a) => {
    hr(e.current, o), a.isUserInteraction && qv(o);
  }, []);
  return /* @__PURE__ */ L(
    vc,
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
          Dr,
          {
            id: Ro,
            defaultSize: Ft(Mo(vn)),
            minSize: Ft(Hv),
            maxSize: Ft(Uv)
          }
        ),
        /* @__PURE__ */ g(
          wc,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ g("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ g(
          Dr,
          {
            id: wn,
            defaultSize: Ft(vn),
            minSize: Ft(Eo),
            maxSize: Ft(Po)
          }
        )
      ]
    }
  );
}
function Jv({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = x(!1);
  if (C(() => {
    !e && !t && o(!1);
  }, [e, t]), r || !e && !t)
    return null;
  const a = [
    e ? "译文区域" : "",
    t ? "阅读元数据" : ""
  ].filter(Boolean);
  return /* @__PURE__ */ L("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ L("span", { className: "reader-error-notice-text", children: [
      a.join("、"),
      "加载失败，正文仍可正常阅读。"
    ] }),
    n ? /* @__PURE__ */ g(J, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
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
function Xv({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ g(Jv, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ L(ke, { children: [
    e ? /* @__PURE__ */ g("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ L("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ g("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ g("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ g(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ L("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ g("span", { className: "reader-react-error-text", children: n }),
      s ? /* @__PURE__ */ g(J, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: s, children: "重试" }) : null
    ] }) : null
  ] });
}
function Gv(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Yv() {
  const [e, t] = x(!1), n = ws(), r = N(null), o = $i(), a = j(() => [...mf, ...op(o)], [o]);
  return C(() => {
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
  }, [e]), C(() => {
    const s = (i) => {
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || Gv(i.target)) return;
      const c = i.key;
      if (c === "?" || c === "h" || c === "H" || c === "/") {
        if (c === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((l) => !l);
      }
    };
    return window.addEventListener("keydown", s), () => window.removeEventListener("keydown", s);
  }, []), /* @__PURE__ */ L("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
    /* @__PURE__ */ g(
      "button",
      {
        type: "button",
        className: `reader-react-hud-btn reader-react-shortcuts-btn${e ? " is-active" : ""}`,
        "aria-label": "快捷键说明",
        "aria-expanded": e,
        "aria-controls": n,
        title: "快捷键（H 或 ?）",
        onClick: () => t((s) => !s),
        children: /* @__PURE__ */ g(vl, { ..._e, "aria-hidden": !0 })
      }
    ),
    e ? /* @__PURE__ */ L(
      "div",
      {
        id: n,
        className: "reader-react-shortcuts-panel reader-floating-surface",
        role: "dialog",
        "aria-label": "阅读器快捷键",
        children: [
          /* @__PURE__ */ L("div", { className: "reader-react-shortcuts-head", children: [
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
          /* @__PURE__ */ g("div", { className: "reader-react-shortcuts-body", children: a.map((s) => /* @__PURE__ */ L("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ g("h3", { children: s.title }),
            /* @__PURE__ */ g("ul", { children: s.items.map((i) => /* @__PURE__ */ L("li", { children: [
              /* @__PURE__ */ g("kbd", { children: i.keys }),
              /* @__PURE__ */ g("span", { children: i.desc })
            ] }, `${s.title}-${i.keys}`)) })
          ] }, s.title)) }),
          /* @__PURE__ */ g("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const Zv = ["source", "sideBySide", "translated"], Qv = { source: "", translated: "", sideBySide: "" };
function ew(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = zn(e.sourceUrl), n = zn(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return $l({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function tw(e) {
  const [t, n] = x(() => /* @__PURE__ */ new Set()), r = j(
    () => e ? ew(e) : Qv,
    [e]
  ), o = j(
    () => Zv.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = A(async (s) => {
    if (!e) return;
    const i = zn(r[s]);
    if (!(!i || t.has(s)))
      try {
        const c = e.jobId ? Ll(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await Cl(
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
        Dl(l), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const nw = {
  source: Ps,
  sideBySide: Ms,
  translated: Rs
}, rw = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function ow(e) {
  const t = it(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = tw(n), i = N(null);
  return C(() => {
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
  }, []), /* @__PURE__ */ L("details", { ref: i, className: "reader-download-actions", children: [
    /* @__PURE__ */ L("summary", { className: "reader-download-trigger", "aria-label": "下载 PDF", title: "下载 PDF", children: [
      /* @__PURE__ */ g(wl, { ..._e, "aria-hidden": !0 }),
      /* @__PURE__ */ g("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ g("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((c) => {
      const l = Hc[c], u = zn(r[c]), d = a.has(c), f = !!u && !d, m = f ? "" : Uc(c, r), y = nw[c];
      return /* @__PURE__ */ L(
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
            /* @__PURE__ */ g(y, { ..._e, "aria-hidden": !0 }),
            /* @__PURE__ */ L("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ L("span", { className: "reader-download-action-label", children: [
                rw[c],
                " PDF"
              ] }),
              m ? /* @__PURE__ */ g("span", { className: "reader-download-action-reason", children: m }) : null
            ] })
          ]
        },
        c
      );
    }) })
  ] });
}
const aw = "retainpdf:reader:bookmarks:v1:", sw = 200;
function Io() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function kc(e) {
  const t = `${e || ""}`.trim();
  return t ? `${aw}${t}` : "";
}
function iw(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function pn(e, t = Io()) {
  const n = kc(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = iw(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const Or = /* @__PURE__ */ new Set();
function cw(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Or.add(n), () => {
    Or.delete(n);
  };
}
function Fr(e, t, n) {
  const r = kc(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, sw);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Or]) a(e);
  return o;
}
function lw(e, t, n = "", { storage: r = Io(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = pn(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? Fr(e, a.filter((i) => i.page !== s), r) : Fr(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function uw(e, t, n = Io()) {
  return Fr(e, pn(e, n).filter((r) => r.page !== t), n);
}
function dw(e, t) {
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
function Tc(e, t) {
  const [n, r] = x(() => pn(e));
  C(() => (r(pn(e)), cw(e, () => r(pn(e)))), [e]);
  const o = A((s) => {
    r(lw(e, s, dw(t, s)));
  }, [e, t]), a = A((s) => r(uw(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
function fw({ filled: e }) {
  return /* @__PURE__ */ g(Sl, { ..._e, fill: e ? "currentColor" : "none", "aria-hidden": !0 });
}
function hw({ scope: e, currentPage: t, numPages: n, regions: r }) {
  const { bookmarks: o, toggle: a } = Tc(e, r);
  if (!e || n <= 0) return null;
  const s = Math.min(Math.max(t, 1), n), i = o.some((c) => c.page === s);
  return /* @__PURE__ */ g("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ g(
    "button",
    {
      type: "button",
      className: `reader-react-hud-btn reader-bookmark-mark${i ? " is-marked" : ""}`,
      "aria-pressed": i,
      "aria-label": i ? `取消第 ${s} 页的书签` : `给第 ${s} 页加书签`,
      title: i ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => a(s),
      children: /* @__PURE__ */ g(fw, { filled: i })
    }
  ) });
}
function mw(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function pw(e) {
  const t = it(), n = io(), { mode: r = "compare", modeControls: o } = e, a = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? kn, s = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, c = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, l = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = Hu(a), d = a > Qs + 1e-3, f = a < qn - 1e-3, m = zt(r, Ht()), y = m >= qn ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", [h, p] = x(!1), [b, w] = x(`${i}`);
  C(() => {
    h || w(`${Math.min(Math.max(i, 1), Math.max(c, 1))}`);
  }, [i, c, h]);
  const v = () => {
    if (p(!1), !l || c <= 0)
      return;
    const S = Number(`${b}`.trim());
    l(di(S, c));
  };
  return /* @__PURE__ */ L("footer", { className: "reader-bottombar", "data-reader-hud": "true", children: [
    /* @__PURE__ */ L("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ g(
        hw,
        {
          scope: e.bookmarkScope,
          currentPage: i,
          numPages: c,
          regions: t == null ? void 0 : t.regions
        }
      ) : null,
      e.leftSlot
    ] }),
    /* @__PURE__ */ L("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ g("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ g("div", { className: "reader-react-hud-group", "aria-label": "页码", children: h ? /* @__PURE__ */ L(
        "form",
        {
          className: "reader-react-hud-page-form",
          onSubmit: (S) => {
            S.preventDefault(), v();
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
                value: b,
                autoFocus: !0,
                onChange: (S) => w(S.target.value.replace(/[^\d]/g, "")),
                onBlur: v,
                onKeyDown: (S) => {
                  S.key === "Escape" && (S.preventDefault(), p(!1), w(`${i}`));
                }
              }
            ),
            /* @__PURE__ */ L("span", { className: "reader-react-hud-page-suffix", children: [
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
            !l || c <= 0 || (w(`${i}`), p(!0));
          },
          children: c > 0 ? `${Math.min(i, c)} / ${c}` : "—"
        }
      ) }),
      e.searchSlot ? /* @__PURE__ */ g("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      t != null && t.toggleDocDark || e.spread ? /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
        e.spread ? /* @__PURE__ */ g(
          J,
          {
            className: "reader-react-hud-btn reader-react-hud-spread",
            "aria-pressed": e.spread.on && e.spread.available ? "true" : "false",
            "aria-label": "双页",
            title: mw(e.spread),
            disabled: !e.spread.available,
            onClick: e.spread.onToggle,
            children: /* @__PURE__ */ g(kl, { ..._e, "aria-hidden": !0 })
          }
        ) : null,
        t != null && t.toggleDocDark ? /* @__PURE__ */ g(
          J,
          {
            className: "reader-react-hud-btn reader-react-hud-doc-dark",
            "aria-pressed": t.docDark ? "true" : "false",
            "aria-label": t.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
            title: t.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
            onClick: t.toggleDocDark,
            children: /* @__PURE__ */ g(Tl, { ..._e, "aria-hidden": !0 })
          }
        ) : null
      ] }) : null,
      /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
        /* @__PURE__ */ g(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn",
            "aria-label": "缩小",
            disabled: !d,
            onClick: () => s(yn(a, -1)),
            children: /* @__PURE__ */ g(Ls, { ..._e, "aria-hidden": !0 })
          }
        ),
        /* @__PURE__ */ L(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn reader-react-hud-zoom-label",
            "aria-label": `${u}%，点击${y}`,
            title: y,
            onClick: () => s(m),
            children: [
              u,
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
            disabled: !f,
            onClick: () => s(yn(a, 1)),
            children: /* @__PURE__ */ g($s, { ..._e, "aria-hidden": !0 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ L("div", { className: "reader-bottombar-end", children: [
      e.toolsSlot,
      /* @__PURE__ */ g("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", children: /* @__PURE__ */ g(Yv, {}) })
    ] })
  ] });
}
function ds(e) {
  var t, n;
  return oi(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function gw(e) {
  const [t, n] = x(() => ({
    scope: e,
    panel: ds(Je(e))
  }));
  C(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: ds(Je(e))
    });
  }, [e]), C(() => {
    t.scope === e && Tn(t.scope, {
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
const zr = "download-toast";
function yw({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const a = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ L("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ L("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ g("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ g("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ g("div", { className: "download-toast-track", children: /* @__PURE__ */ g("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${a}%` } }) }),
    /* @__PURE__ */ g("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function bw(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: a = NaN,
    tone: s = "progress"
  } = e;
  if (!t) {
    pr.dismiss(zr);
    return;
  }
  pr.custom(
    () => /* @__PURE__ */ g(yw, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: zr, duration: 1 / 0 }
  );
}
function vw() {
  const e = A((t) => {
    t && (t.setState = bw, t.hide = () => pr.dismiss(zr));
  }, []);
  return /* @__PURE__ */ L(ke, { children: [
    /* @__PURE__ */ g(Zc, { position: "bottom-right" }),
    /* @__PURE__ */ g("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const fs = { itemId: null, origin: null };
function ww() {
  let e = fs;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? fs : { itemId: n, origin: r };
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
const hs = ["ask"];
function Sw(e) {
  const t = (n) => {
    const r = hs.indexOf(n.id);
    return r < 0 ? hs.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
function Br({
  place: e,
  active: t = null,
  extensions: n = Yn
}) {
  const r = e === "side" ? Sw(n) : n, [o, a] = x(null), s = $i(), i = (f) => {
    var m;
    return (((m = s.find((y) => y.id === f)) == null ? void 0 : m.contribution.toolbarItems) ?? []).filter((y) => (y.place ?? "side") === e);
  }, c = () => a(null), l = (() => {
    if (!o) return null;
    for (const { id: f } of r)
      for (const m of i(f)) {
        if (`${f}:${m.key}:popup` === o && m.popup) return m.popup(c);
        if (`${f}:${m.key}:dropdown` === o && m.dropdown) return m.dropdown(c);
      }
    return null;
  })(), u = N(null);
  C(() => {
    if (!o) return;
    const f = (y) => {
      var h;
      (h = u.current) != null && h.contains(y.target) || c();
    }, m = (y) => {
      y.key === "Escape" && c();
    };
    return document.addEventListener("pointerdown", f, !0), document.addEventListener("keydown", m), () => {
      document.removeEventListener("pointerdown", f, !0), document.removeEventListener("keydown", m);
    };
  }, [o]);
  const d = r.map((f) => {
    const m = i(f.id), y = e === "side" ? po([f]) : [];
    return !m.length && !y.length ? null : /* @__PURE__ */ L(Vn, { children: [
      m.map((h) => {
        const p = `${f.id}:${h.key}`, b = h.Icon;
        return /* @__PURE__ */ L("span", { className: "reader-bar-tool-group", "data-has-dropdown": h.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ g(
            J,
            {
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": h.label,
              title: h.title || h.label,
              "aria-pressed": !!h.pressed || o === `${p}:popup`,
              "aria-expanded": h.popup ? o === `${p}:popup` : void 0,
              "data-bar-tool": h.key,
              onClick: () => {
                var w;
                if (h.popup) {
                  a((v) => v === `${p}:popup` ? null : `${p}:popup`);
                  return;
                }
                (w = h.onClick) == null || w.call(h), c();
              },
              children: e === "compare" ? /* @__PURE__ */ g(Hn, { ...ta, "aria-hidden": !0 }) : h.mark ?? /* @__PURE__ */ g(b, { ..._e, "aria-hidden": !0 })
            }
          ),
          h.dropdown ? /* @__PURE__ */ g(
            J,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${h.label}：选项`,
              title: `${h.label}的选项`,
              "aria-expanded": o === `${p}:dropdown`,
              "data-bar-tool-caret": h.key,
              onClick: () => a((w) => w === `${p}:dropdown` ? null : `${p}:dropdown`),
              children: /* @__PURE__ */ g(Hn, { ...ta, "aria-hidden": !0 })
            }
          ) : null
        ] }, p);
      }),
      y.length ? /* @__PURE__ */ g(sv, { active: t, tabs: y }) : null
    ] }, f.id);
  }).filter(Boolean);
  return d.length ? /* @__PURE__ */ L("div", { className: `reader-bar-tools is-${e}`, ref: u, role: "group", "aria-label": e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    d,
    l ? /* @__PURE__ */ g("div", { className: "reader-bar-tools-popup", children: l }) : null
  ] }) : null;
}
const ms = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, kw = [];
function Tw({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ L("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ L(J, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ g(Cs, { ..._e, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ g("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function Ew({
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
  const m = ((I = it()) == null ? void 0 : I.regions) ?? kw, y = j(() => Uf(m, s), [m, s]), [h, p] = x(-1);
  C(() => p(-1), [s]);
  const b = N(null), w = N(null), v = N(n);
  v.current = n, C(() => {
    if (c) return;
    const _ = (M) => {
      var R, $;
      const T = M.target;
      !T || (R = w.current) != null && R.contains(T) || ($ = T.closest) != null && $.call(T, ".reader-finder-toggles, [data-finder-toggle]") || v.current();
    }, D = (M) => {
      M.key === "Escape" && v.current();
    };
    return document.addEventListener("pointerdown", _, !0), document.addEventListener("keydown", D), () => {
      document.removeEventListener("pointerdown", _, !0), document.removeEventListener("keydown", D);
    };
  }, [c]);
  const S = N(null);
  C(() => {
    var _;
    e === "search" && ((_ = b.current) == null || _.focus());
  }, [e, i]), C(() => {
    var _, D, M;
    e === "search" && h >= 0 && ((M = (D = (_ = S.current) == null ? void 0 : _.querySelector('[aria-current="true"]')) == null ? void 0 : D.scrollIntoView) == null || M.call(D, { block: "nearest" }));
  }, [e, h]);
  const k = (_) => {
    const D = y[_];
    D && (p(_), r(D.itemId));
  }, E = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], P = E.includes(e) ? e : "search";
  return /* @__PURE__ */ L("aside", { ref: w, className: "reader-finder", "data-finder-tab": P, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${ms[P]}`, children: [
    /* @__PURE__ */ L("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ g("div", { className: "reader-finder-tabs", role: "tablist", children: E.map((_) => /* @__PURE__ */ L(J, { className: "reader-finder-tab", role: "tab", "aria-selected": P === _, onClick: () => t(_), children: [
        ms[_],
        _ === "issues" && f ? /* @__PURE__ */ g("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, _)) }),
      /* @__PURE__ */ g(J, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ g(gt, { size: 16, strokeWidth: 2.1, "aria-hidden": !0 }) })
    ] }),
    P === "bookmarks" ? l : P === "visited" ? u : P === "issues" ? d : null,
    P !== "search" ? null : /* @__PURE__ */ L(ke, { children: [
      /* @__PURE__ */ L("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ g(
          Jr,
          {
            ref: b,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (_) => a(_.target.value),
            onKeyDown: (_) => {
              Si(_.nativeEvent) || (_.key === "Enter" ? (_.preventDefault(), k(jf(h, y.length, _.shiftKey))) : _.key === "Escape" && (_.preventDefault(), c ? _.currentTarget.blur() : n())), _.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ g("p", { className: "reader-finder-count", "aria-live": "polite", children: y.length === 0 ? "没有找到" : `${h >= 0 ? `第 ${h + 1} / ` : ""}${y.length >= 200 ? "200+ 处，只列前 200 处" : `${y.length} 处`}${h < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ g("ol", { ref: S, className: "reader-finder-list", children: y.map((_, D) => /* @__PURE__ */ g("li", { children: /* @__PURE__ */ L(J, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": D === h ? "true" : void 0, onClick: () => k(D), children: [
        /* @__PURE__ */ L("span", { className: "reader-finder-entry-text", children: [
          _.snippet.slice(0, _.at),
          /* @__PURE__ */ g("mark", { children: _.snippet.slice(_.at, _.at + _.length) }),
          _.snippet.slice(_.at + _.length)
        ] }),
        /* @__PURE__ */ g("span", { className: "reader-finder-entry-page", children: _.page })
      ] }) }, _.itemId)) })
    ] })
  ] });
}
function Ec(e, t = []) {
  for (const n of e)
    t.push(n), Ec(n.children, t);
  return t;
}
const Pw = 24, on = 28, ps = 15;
function Pc(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function Mw(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: Ec(o.children).map((a) => ({ id: a.id, title: a.title, page: a.page, depth: a.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, a = n[n.length - 1];
    r.level > 1 && a ? a.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function Rw(e, t) {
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
function xw(e, t) {
  const n = Pc(e) > Pw, r = Math.max(1, Math.ceil(e.length / on)), o = [];
  if (e.forEach((i, c) => {
    const l = i.id === t.chapterId;
    if (!(c % r !== 0 && !l) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : l ? "chapter" : "" }), !(n && !l)))
      for (const u of i.children)
        u.depth > 2 && !l || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= on) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(on / 2)), o.length - on);
  return o.slice(s, s + on);
}
function Iw(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
const Aw = [];
function gs({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a }) {
  var D, M;
  const s = ((D = it()) == null ? void 0 : D.regions) ?? Aw, i = ((M = io()) == null ? void 0 : M.currentPage) ?? 1, c = j(() => Mw(e, zf(s)), [e, s]), l = j(() => Rw(c, i), [c, i]), u = j(() => xw(c, l), [c, l]), d = Pc(c), [f, m] = x(""), y = j(() => Iw(c, f), [c, f]), [h, p] = x(() => /* @__PURE__ */ new Set()), b = N(null), w = N(!1), v = () => {
    l.chapterId && !h.has(l.chapterId) && p((T) => new Set(T).add(l.chapterId)), w.current = !0;
  };
  if (C(() => {
    (r || o) && v();
  }, [r, o]), Ce(() => {
    var T, R, $;
    w.current && (w.current = !1, ($ = (R = (T = b.current) == null ? void 0 : T.querySelector('[aria-current="location"]')) == null ? void 0 : R.scrollIntoView) == null || $.call(R, { block: "center" }));
  }), !c.length) return null;
  const S = (T) => p((R) => {
    const $ = new Set(R);
    return $.has(T) ? $.delete(T) : $.add(T), $;
  }), k = (T, R) => {
    p(($) => $.has(R) ? $ : new Set($).add(R)), T.itemId ? n(T.itemId) : T.page !== null && t(T.page);
  }, E = !!f.trim(), P = (T, R) => /* @__PURE__ */ L(
    J,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(T.depth, 3),
      "aria-current": T.id === l.nodeId ? "location" : void 0,
      disabled: !T.itemId && T.page === null,
      title: T.page === null ? "这条书签没有指到页" : `${T.title}（第 ${T.page} 页）`,
      onClick: () => k(T, R),
      children: [
        /* @__PURE__ */ g("span", { className: "reader-toc-title", children: T.title }),
        T.page !== null ? /* @__PURE__ */ L("span", { className: "reader-toc-page", children: [
          "p.",
          T.page
        ] }) : null
      ]
    }
  ), I = r ? "取消固定" : "固定在左边", _ = /* @__PURE__ */ L(ke, { children: [
    /* @__PURE__ */ L("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ g("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ g(J, { className: "reader-toc-pin", "aria-label": I, title: I, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ g(El, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ g(Es, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) })
    ] }),
    d > ps ? /* @__PURE__ */ L("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ g(Cs, { size: 13, "aria-hidden": !0 }),
      /* @__PURE__ */ g(
        Jr,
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
      f ? /* @__PURE__ */ g(J, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => m(""), children: /* @__PURE__ */ g(gt, { size: 12, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ g("div", { className: "reader-toc-list", ref: b, children: y.length ? y.map((T) => {
      const R = E || h.has(T.id);
      return /* @__PURE__ */ L("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ L("div", { className: "reader-toc-chapter-row", children: [
          T.children.length ? /* @__PURE__ */ g(
            J,
            {
              className: "reader-toc-caret",
              "aria-expanded": R,
              "aria-label": `${R ? "收起" : "展开"}「${T.title}」`,
              onClick: () => S(T.id),
              children: R ? /* @__PURE__ */ g(Hn, { size: 12, "aria-hidden": !0 }) : /* @__PURE__ */ g(_s, { size: 12, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ g("span", { className: "reader-toc-caret-space" }),
          P(T, T.id)
        ] }),
        R ? T.children.map(($) => /* @__PURE__ */ g("div", { children: P($, T.id) }, $.id)) : null
      ] }, T.id);
    }) : /* @__PURE__ */ g("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ g("nav", { className: "reader-toc-dock", "aria-label": "目录", children: _ }) : /* @__PURE__ */ L(
    "nav",
    {
      className: "reader-toc-minimap",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : v,
      onKeyDown: (T) => {
        r && T.key === "Escape" && (a == null || a(!1));
      },
      onFocus: (T) => {
        !r && !T.currentTarget.contains(T.relatedTarget) && v();
      },
      children: [
        /* @__PURE__ */ g("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((T) => /* @__PURE__ */ g("span", { className: "reader-toc-bar", "data-kind": T.kind, "data-state": T.state || void 0, "aria-hidden": !0 }, T.id)) }),
        /* @__PURE__ */ g("div", { className: "reader-toc-card", "data-compact": d <= ps ? "true" : void 0, children: _ })
      ]
    }
  );
}
function Nw({ active: e }) {
  return /* @__PURE__ */ L("div", { className: "reader-side-rail", role: "toolbar", "aria-orientation": "vertical", "aria-label": "面板和下载", children: [
    /* @__PURE__ */ g(Br, { place: "side", active: e }),
    /* @__PURE__ */ g("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ g(ow, {})
  ] });
}
function _w(e) {
  const [t, n] = x([]);
  return C(() => {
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
function Lw(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const $w = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, Cw = ["failed", "content", "layout"];
function Dw(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Ow(e, t, n) {
  const r = _w(e), [o, a] = x(-1);
  C(() => a(-1), [r]);
  const s = A((c) => {
    const l = r[c];
    !l || !n || (a(c), n(l.readerItemId));
  }, [r, n]), i = N({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, C(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || Dw(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: m } = i.current, y = Lw(u, d, f, l.shiftKey);
      y < 0 || (l.preventDefault(), m(y));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: s };
}
function Fw(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function zw(e) {
  var r;
  if (e.shiftKey || Fw(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Ys}`))) return null;
  const n = Number((r = t.closest(`[${Re}]`)) == null ? void 0 : r.getAttribute(Re)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function Bw({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = N(null);
  if (C(() => {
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
  return /* @__PURE__ */ L("div", { ref: o, className: "reader-ink-menu", style: { left: s, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ g("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((c) => /* @__PURE__ */ L(
      J,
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
    r.map((c) => /* @__PURE__ */ g(Vn, { children: c.render({ page: e.page, close: t }) }, c.id))
  ] });
}
function Hw({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ g("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ L("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ g("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ g(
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
const Mc = "retainpdf:reader:doc-theme:v1", ys = "data-reader-doc";
function Rc() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Uw(e = Rc()) {
  try {
    return (e == null ? void 0 : e.getItem(Mc)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function jw(e, t = Rc()) {
  try {
    t == null || t.setItem(Mc, e);
  } catch {
  }
}
function bs(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(ys, "dark") : t.removeAttribute(ys));
}
function Ww() {
  const [e, t] = x(() => Uw());
  C(() => {
    bs(e);
  }, [e]), C(() => () => bs("light"), []);
  const n = A(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return jw(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function Kw({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = Tc(e, t);
  return a.length ? /* @__PURE__ */ g("ol", { className: "reader-finder-list reader-bookmark-list", children: a.map((i) => /* @__PURE__ */ L("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ L(
      J,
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
    /* @__PURE__ */ g(J, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => s(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ g("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function qw({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ L("div", { className: "reader-issues", children: [
    /* @__PURE__ */ g("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    Cw.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ L("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ L("h4", { children: [
          $w[o],
          /* @__PURE__ */ g("span", { children: a.length })
        ] }),
        /* @__PURE__ */ g("ol", { children: a.map(({ issue: s, index: i }) => /* @__PURE__ */ g("li", { children: /* @__PURE__ */ L(J, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ g("span", { className: "reader-issues-title", children: s.title }),
          /* @__PURE__ */ L("span", { className: "reader-issues-page", children: [
            "第 ",
            s.page,
            " 页"
          ] }),
          s.detail ? /* @__PURE__ */ g("span", { className: "reader-issues-detail", children: s.detail }) : null
        ] }) }, `${s.kind}:${s.readerItemId}`)) })
      ] }, o) : null;
    })
  ] });
}
function Vw(e, t) {
  let n = "";
  const r = (o) => {
    for (const a of o)
      a.page != null && a.page <= t && (n = a.title), r(a.children);
  };
  return r(e), n;
}
function Jw(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function Xw({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ L("div", { className: "reader-visited", children: [
    /* @__PURE__ */ g("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ g("ol", { className: "reader-finder-list reader-visited-list", children: e.map((a) => {
      const s = Vw(t, a.page);
      return /* @__PURE__ */ g("li", { className: a.page === n ? "is-current" : "", children: /* @__PURE__ */ L(
        J,
        {
          className: "reader-finder-entry reader-visited-entry",
          "data-reader-peek": "",
          "aria-current": a.page === n ? "location" : void 0,
          onClick: () => r(a),
          children: [
            /* @__PURE__ */ L("span", { className: "reader-finder-entry-text", children: [
              s || `第 ${a.page} 页`,
              /* @__PURE__ */ L("span", { className: "reader-visited-meta", children: [
                a.source === "跳走前" ? "跳走前在读" : `从${a.source}`,
                " · ",
                Jw(a.at, o)
              ] })
            ] }),
            /* @__PURE__ */ g("span", { className: "reader-finder-entry-page", children: a.page })
          ]
        }
      ) }, `${a.page}:${a.at}`);
    }) })
  ] });
}
function Gw({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: a, setFinder: s, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: m } = e, y = it(), h = io(), p = (h == null ? void 0 : h.currentPage) ?? 1, b = n.issues.length;
  return /* @__PURE__ */ g(ke, { children: a ? /* @__PURE__ */ g(
    Ew,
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
      bookmarkPane: t ? /* @__PURE__ */ g(
        Kw,
        {
          scope: t,
          regions: y == null ? void 0 : y.regions,
          currentPage: p,
          numPages: (h == null ? void 0 : h.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ g(
        Xw,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: p,
          onVisit: (w) => {
            r.mark("去过"), r.restore(w);
          }
        }
      ) : void 0,
      issuesPane: b ? /* @__PURE__ */ g(qw, { nav: n }) : void 0,
      issueCount: b
    }
  ) : null });
}
function Yw({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ g(ke, { children: n ? /* @__PURE__ */ g(
    wb,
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
function Zw(e) {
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
const Qw = 720;
function e0(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= Qw;
}
function t0(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function n0(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = x(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = Zw({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = Zd({
    hasOverlayContent: s,
    connection: e.liveTranslation.connection,
    showSource: i.showSource,
    liveTranslationVisible: o,
    assistantOpen: t
  }), l = i.sourceViewOnly, u = i.visibleMode;
  C(() => {
    a(!1);
  }, [e.viewStateKey]), C(() => {
    e.session.jobTerminal && a(!1);
  }, [e.session.jobTerminal]);
  const d = N(null);
  return C(() => {
    d.current !== e.viewStateKey && tf({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function r0(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = Qd(e.liveTranslation), i = A(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [c, l] = x(null);
  C(() => {
    a === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = c !== e.viewStateKey && nf({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: a
  }), d = j(() => r.sourcePaneToggle ? /* @__PURE__ */ g(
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
function o0() {
  const [e] = x(Ym), t = ip(e), n = np(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function a0(e, t, n) {
  const r = N(e);
  C(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function s0(e, t, {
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
  panelHost: y = null,
  goToPage: h
}) {
  const { session: p, panes: b } = e, w = N(e.currentPage);
  w.current = e.currentPage;
  const v = A(() => w.current, []), S = j(() => ({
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
    goToPage: h ?? e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: a,
    closePanel: s,
    openPanel: i,
    panelHost: y,
    visibleMode: c,
    setWorkspace: l,
    jumpToBlock: u,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: d,
    editBlock: f,
    currentPage: v,
    translatedPane: m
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
    h,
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
    y,
    m
  ]), { contributionStore: k, contributions: E, reserveRight: P } = t, I = j(() => Zm(E), [E]), _ = j(() => rp(E), [E]), D = j(() => tp(E), [E]), M = j(() => Qm(E), [E]), T = ep(E);
  return { readerApi: S, contributionStore: k, contributions: E, pageLayers: I, compareVersion: _, textMarks: D, menuSections: M, pointerTakenId: T, reserveRight: P };
}
function i0() {
  try {
    return et().translationEdit ?? null;
  } catch {
    return null;
  }
}
const c0 = "这本书正在处理（翻译或排版），处理完才能改。", l0 = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function u0({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = i0(), s = `${e || ""}`.trim(), i = !!(a && s && r), c = qf(s), l = !t || gn(t), u = Zf(n), [d, f] = x(""), [m, y] = x(null), [h, p] = x(() => /* @__PURE__ */ new Map()), [b, w] = x(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [v, S] = x(() => /* @__PURE__ */ new Map()), [k, E] = x({ phase: "idle" }), P = N({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  C(() => {
    y(null), P.drafts.clear(), P.generation.current = null, S(/* @__PURE__ */ new Map()), E({ phase: "idle" });
  }, [s]), C(() => {
    if (f(""), !i || c || !a) return;
    let O = !1;
    return a.resolveOwnerJobId(s).then((W) => {
      O || f(`${W || s}`.trim() || s);
    }).catch(() => {
      O || f(s);
    }), () => {
      O = !0;
    };
  }, [i, c, a, s]), C(() => {
    if (p(/* @__PURE__ */ new Map()), !a || !d || !u || !l) return;
    let O = !1;
    return a.fetchRevisions(d).then((W) => {
      O || p(Qf(W, u));
    }).catch(() => {
    }), () => {
      O = !0;
    };
  }, [a, d, u, l]);
  const I = k.phase === "running" && k.seenActive;
  C(() => {
    if (k.phase === "running") {
      if (!l) {
        I || E({ phase: "running", seenActive: !0 });
        return;
      }
      I && E(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [k.phase, I, l, t]);
  const _ = j(() => {
    const O = new Map(h);
    if (b.renderedAt === u)
      for (const [W, Q] of b.edits) O.set(W, Q);
    return O;
  }, [h, b, u]), D = A((O) => {
    const W = `${O || ""}`.trim();
    W && y({ itemId: W, page: Vf(W) });
  }, []), M = A(() => y(null), []), T = A((O, W) => {
    w((Q) => {
      const q = new Map(Q.renderedAt === u ? Q.edits : []);
      return q.set(O, W), { renderedAt: u, edits: q };
    }), S((Q) => new Map(Q).set(O, (Q.get(O) || 0) + 1));
  }, [u]), R = A(async () => {
    if (!(!a || !s || k.phase === "submitting" || k.phase === "running")) {
      E({ phase: "submitting" });
      try {
        await a.rerender(s), E({ phase: "running", seenActive: !1 }), await o();
      } catch (O) {
        E({ phase: "failed", message: (O == null ? void 0 : O.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, k.phase, o]), $ = c ? l0 : !l || k.phase === "running" || k.phase === "submitting" ? c0 : "";
  return j(() => ({
    available: i,
    blockedReason: $,
    port: a,
    ownerJobId: d,
    target: m,
    select: D,
    close: M,
    memory: P,
    pendingEdits: _,
    savedCounts: v,
    markSaved: T,
    rerender: k,
    startRerender: R
  }), [i, $, a, d, m, D, M, P, _, v, T, k, R]);
}
function d0(e, t) {
  C(() => {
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
function f0(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = u0({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, c = r.regions, l = a.memory.drafts, u = A((f, m) => {
    yi(c, f) && (t === "source" && i("compare"), m != null && m.trim() && l.set(f, m), s(f));
  }, [c, s, t, i, l]);
  d0(a.available ? u : null, n);
  const d = j(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [m, y] of a.savedCounts) f.set(m, (f.get(m) || 0) + y);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const h0 = "reader-finder-input";
function m0(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function p0(e, t = typeof window > "u" ? null : window) {
  C(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!m0(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(h0) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const xc = "retainpdf.reader.sidebar.v1", g0 = ["search", "bookmarks", "visited", "issues"], y0 = 900;
function b0() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(xc)) || "{}");
    return { tab: g0.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function v0(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(xc, JSON.stringify(e));
  } catch {
  }
}
function w0() {
  const e = `(min-width: ${y0}px)`, [t, n] = x(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
  return C(() => {
    var a;
    if (typeof window > "u" || !window.matchMedia) return;
    const r = window.matchMedia(e), o = () => n(r.matches);
    return o(), (a = r.addEventListener) == null || a.call(r, "change", o), () => {
      var s;
      return (s = r.removeEventListener) == null ? void 0 : s.call(r, "change", o);
    };
  }, [e]), t;
}
function S0(e, t) {
  const [n] = x(b0), [r, o] = x(null), [a, s] = x(n.tab), c = w0(), l = A((E) => {
    o(E), E && s(E);
  }, []);
  C(() => {
    v0({ tab: r || a });
  }, [r, a]);
  const u = A(() => o((E) => E ? null : a), [a]), d = A((E) => {
    o((P) => P === E ? null : E), s(E);
  }, []), [f, m] = x(""), [y, h] = x("");
  C(() => {
    const E = f.replace(/\s+/gu, " ").trim(), P = window.setTimeout(() => h(E), E ? 150 : 0);
    return () => window.clearTimeout(P);
  }, [f]);
  const [p, b] = x(0), w = A(() => {
    l("search"), b((E) => E + 1);
  }, [l]);
  p0(w);
  const v = A(() => {
    c || o(null);
  }, [c]), S = A((E) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: E }), v();
  }, [e.jumpToAnchor, v, t]), k = A((E) => {
    t == null || t("书签"), e.goToPage(E), v();
  }, [e.goToPage, v, t]);
  return {
    finder: r,
    setFinder: l,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: c,
    findQuery: f,
    setFindQuery: m,
    findTerm: y,
    findFocus: p,
    jumpFromFinder: S,
    jumpToPageFromFinder: k
  };
}
const k0 = 1500, T0 = 30, E0 = 450, vs = { back: [], forward: [], visited: [] };
function Ic(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, T0);
}
function P0(e, t, n) {
  const r = Ic(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function M0(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: a, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: a }
  };
}
function R0(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function x0({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = x(vs), a = N({ shellEl: e, pane: t, history: r });
  a.current = { shellEl: e, pane: t, history: r };
  const s = N(0), i = N(0), c = N(null);
  C(() => {
    o(vs), s.current = 0;
  }, [n]), C(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = A(() => Ut(a.current.shellEl, a.current.pane), []), u = A((h) => Rt(a.current.shellEl, h, "auto", a.current.pane), []), d = A((h) => {
    if (i.current) return;
    const p = l();
    if (!p) return;
    const b = Date.now(), w = b - s.current < k0;
    s.current = b, o((v) => P0(v, { ...p, at: b, source: "跳走前" }, w)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const v = l();
      v && !i.current && o((S) => ({ ...S, visited: Ic(S.visited, { ...v, at: Date.now(), source: h }) }));
    }, E0);
  }, [l]), f = A((h, p) => (...b) => {
    d(h), p(...b);
  }, [d]), m = A((h) => {
    const p = l();
    if (!p) return !1;
    const b = M0(a.current.history, { ...p, at: Date.now(), source: "跳走前" }, h);
    return !b || !u(b.to) ? !1 : (s.current = 0, o(b.history), !0);
  }, [l, u]);
  C(() => {
    const h = (p) => {
      !p.altKey || p.metaKey || p.ctrlKey || p.shiftKey || p.defaultPrevented || p.key !== "ArrowLeft" && p.key !== "ArrowRight" || R0(p.target) || m(p.key === "ArrowLeft" ? "back" : "forward") && p.preventDefault();
    };
    return window.addEventListener("keydown", h), () => window.removeEventListener("keydown", h);
  }, [m]);
  const y = A(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: m, here: l, restore: u, pause: y };
}
const I0 = 250, A0 = 6, N0 = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function _0(e) {
  const [t, n] = x(null), r = N(e);
  return r.current = e, C(() => {
    let o = null, a = null, s = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), a = null, !s) return;
      const { from: p, release: b } = s;
      s = null;
      let w = 0;
      const v = () => {
        if (!r.current.restore(p) && w < 6) {
          w += 1, requestAnimationFrame(v);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(p), b();
        });
      };
      v(), n(null), i = !0, c != null && window.clearTimeout(c), c = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (p) => {
      var w, v;
      if (p.button !== 0 || p.pointerType === "touch" || p.metaKey || p.ctrlKey || p.shiftKey || p.altKey) return;
      const b = (v = (w = p.target) == null ? void 0 : w.closest) == null ? void 0 : v.call(w, N0);
      b && (b.classList.contains("reader-xref") && p.preventDefault(), a = { x: p.clientX, y: p.clientY, target: b }, l(), o = window.setTimeout(() => {
        var E, P;
        o = null;
        const S = r.current.here();
        if (!a || !S) return;
        const k = r.current.pause();
        s = { from: S, release: k }, n(S.page), (P = (E = window.getSelection) == null ? void 0 : E.call(window)) == null || P.removeAllRanges(), a.target.click();
      }, I0));
    }, f = (p) => {
      !a || s || Math.hypot(p.clientX - a.x, p.clientY - a.y) > A0 && (l(), a = null);
    }, m = () => {
      s ? u() : (l(), a = null);
    }, y = (p) => {
      i && (i = !1, p.preventDefault(), p.stopPropagation());
    }, h = (p) => {
      p.key === "Escape" && s && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", m, !0), window.addEventListener("pointercancel", m, !0), window.addEventListener("blur", m), window.addEventListener("click", y, !0), window.addEventListener("keydown", h, !0), () => {
      l(), c != null && window.clearTimeout(c), s == null || s.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", m, !0), window.removeEventListener("pointercancel", m, !0), window.removeEventListener("blur", m), window.removeEventListener("click", y, !0), window.removeEventListener("keydown", h, !0);
    };
  }, []), { peekingFrom: t };
}
function L0({ page: e }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function $0(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : ti(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function C0(e, t) {
  return t === null || e !== t;
}
function D0(e, t) {
  const { boot: n } = e, r = N(null), o = N(null);
  C(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = Je(e.viewStateKey), s = $0({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: Ht()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      C0(e.mode, o.current) && (o.current = null, Tn(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const O0 = [];
function F0(e) {
  const { sessionFiles: t } = e, [n, r] = x({}), o = N({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = A((p, b) => {
    r((w) => ({ ...w, [b]: { url: o.current[b], nodes: p } }));
  }, []), s = j(() => {
    const p = n.source;
    if (p && p.url === t.sourceUrl && p.nodes.length) return p.nodes;
    const b = n.translated;
    return b && b.url === t.translatedUrl && b.nodes.length ? b.nodes : O0;
  }, [n, t.sourceUrl, t.translatedUrl]), i = N({}), [c, l] = x(0), u = A((p, b) => {
    i.current[b] = { url: o.current[b], pdf: p }, l((w) => w + 1);
  }, []), [d, f] = x(null), m = A((p) => f(p), []), y = A(() => f(null), []);
  C(() => f(null), [e.viewStateKey]);
  const h = j(() => {
    const p = (b, w) => {
      const v = i.current[b];
      return v && v.url === w ? v.pdf : null;
    };
    return { source: p("source", t.sourceUrl), translated: p("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: m, closeZoom: y, zoomDocuments: h };
}
function z0() {
  const e = ff(), { boot: t, panes: n, session: r } = e, o = x0({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: a } = o, s = _0(o), i = A((be, qe, yt = "跳转") => {
    a(yt), e.goToPage(be, qe);
  }, [a, e.goToPage]), c = A((be, qe, yt = "跳转") => {
    a(yt), e.jumpToAnchor({ block_id: be }, qe);
  }, [a, e.jumpToAnchor]), l = A((be) => i(be, void 0, "目录"), [i]), u = A((be) => c(be, void 0, "目录"), [c]), d = A((be) => i(be, void 0, "页码"), [i]), f = gw(e.viewStateKey), m = f.panel, y = f.setPanel, h = m !== null, p = o0(), { reserveRight: b } = p, w = h || b > 0, v = m ? av(m) : 0, S = h ? v : b, k = S0(e, a), { finder: E, findTerm: P } = k, I = !!E && k.pinned, [_, D] = x(!1), M = _ && k.pinned, T = A(() => {
    y(null);
  }, []);
  a0(b, m, T);
  const { liveTranslationVisible: R, setLiveTranslationVisible: $, paneComposition: O, liveToggles: W, sourceViewOnly: Q, visiblePdfMode: q } = n0(
    e,
    h,
    e0(e.shell.shellWidth, w || I || M)
  );
  D0(e, Q);
  const se = m || (e.mode === "compare" ? "compare" : "reading"), { docDark: fe, toggleDocDark: ce } = Ww();
  vf({
    toggleDocDark: ce,
    mode: q,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    currentPage: e.currentPage,
    numPages: n.hudNumPages,
    goToPage: d,
    spread: e.layoutSpread,
    toggleSpread: e.toggleSpread,
    enabled: e.showHud
  });
  const { latestLivePage: V, jumpToLatestLivePage: ye, offerCompletion: ne, setCompletionDismissedKey: ee, sourcePaneAction: te } = r0(e, {
    liveTranslationVisible: R,
    setLiveTranslationVisible: $,
    liveToggles: W,
    sourceViewOnly: Q,
    visiblePdfMode: q
  }), Te = A((be) => {
    const qe = t0(be, e.liveTranslationAvailable);
    qe !== null && $(qe), e.setModeKeepingPage(be);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), ie = A((be) => {
    y(be);
  }, []), [oe] = x(ww), ae = A((be) => e.jumpToAnchor({ block_id: be }), [e.jumpToAnchor]), z = A((be) => c(be, void 0, "待改"), [c]), X = Ow(e.sourceOnly ? "" : r.jobId, e.currentPage, z), [G, le] = x(null), we = c, { bookmarks: de, onPdfOutline: ue, onPdfDocument: ve, zoomItem: he, setZoomItem: H, zoomBlock: re, closeZoom: pe, zoomDocuments: Ne } = F0(e), { blockEdit: Ie, editBlock: Le, revisedBlocks: Ue } = f0(e, q, oe), [je, Fe] = x(null), ct = A(() => Fe(null), []), Ge = iy({ documentId: r.documentId, jobId: r.jobId }), [We, lt] = x(!1), ze = We ? null : r.translatedLayout, Ae = e.sessionFiles.translatedUrl, Oe = N(null), Be = A(() => {
    var be;
    if (!Ae) return Promise.resolve(null);
    if (((be = Oe.current) == null ? void 0 : be.url) !== Ae) {
      const qe = Ws(Ae).catch((yt) => (console.warn("[reader] 译文 PDF 没读到：", yt), Oe.current = null, null));
      Oe.current = { url: Ae, promise: qe };
    }
    return Oe.current.promise;
  }, [Ae]), Ye = j(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: We,
      setUsePdf: lt,
      layout: ze,
      loadPdf: Be
    }),
    [r.translatedLayout, We, ze, Be]
  ), {
    readerApi: Ke,
    contributionStore: Gt,
    contributions: B,
    pageLayers: F,
    compareVersion: U,
    textMarks: K,
    menuSections: Z,
    pointerTakenId: me
  } = s0(e, p, {
    translationVersions: Ge,
    bookmarks: de,
    regionHover: oe,
    assistantPanel: m,
    closeAssistant: T,
    openAssistant: ie,
    visiblePdfMode: q,
    changeWorkspace: Te,
    jumpToBlockIn: we,
    zoomDocuments: Ne,
    editBlock: Ie.available && !Ie.blockedReason ? Le : null,
    translatedPane: Ye,
    panelHost: G,
    goToPage: i
  }), Y = !!me, [ge, xe] = x([]), Ac = j(() => ({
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
    jumpToBlock: ae,
    revisedBlocks: Ue,
    onPdfOutline: ue,
    onPdfDocument: ve,
    zoomBlock: re,
    textMarks: K,
    pageLayers: F,
    editBlock: Ie.available ? Le : void 0,
    blockEdit: Ie,
    editShowsSource: q !== "compare",
    findTerm: E === "search" ? P : "",
    compareVersion: U,
    translatedLayout: ze,
    pointerTaken: Y,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: Q,
    download: e.download,
    goToPage: d,
    assistant: { select: ie, close: T },
    docDark: fe,
    toggleDocDark: ce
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
    ae,
    Ue,
    ue,
    ve,
    re,
    K,
    F,
    Ie,
    Le,
    q,
    E,
    P,
    U,
    ze,
    Y,
    e.sourceOnly,
    Q,
    e.download,
    d,
    ie,
    T,
    fe,
    ce
  ]), Nc = j(() => ({
    currentPage: e.currentPage,
    numPages: n.hudNumPages
  }), [e.currentPage, n.hudNumPages]), _c = [
    Xs,
    `is-workspace-${se}`,
    h ? "is-assistant-open" : "",
    E ? "is-finder-open" : "",
    I ? "is-sidebar-pinned" : "",
    M ? "is-toc-docked" : "",
    O.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ g(ap, { api: Ke, store: Gt, children: /* @__PURE__ */ g(cm, { value: Ac, hud: Nc, children: /* @__PURE__ */ L(
    "div",
    {
      className: _c,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": se,
      "data-pointer-taken": me || void 0,
      onContextMenu: (be) => {
        const qe = zw(be);
        if (!qe) return;
        const yt = [
          ...vy(),
          ...ba(B, { target: be.target, clientX: be.clientX, clientY: be.clientY, page: qe.page })
        ];
        !yt.length && !Z.length || (be.preventDefault(), xe(yt), Fe(qe));
      },
      children: [
        /* @__PURE__ */ L("div", { className: "reader-workspace", children: [
          M ? /* @__PURE__ */ g(gs, { bookmarks: de, onJumpPage: l, onJumpBlock: u, pinned: !0, docked: !0, onPinChange: D }) : null,
          /* @__PURE__ */ g(Gw, { state: k, bookmarkScope: e.viewStateKey, issues: X, journal: o, outline: de }),
          /* @__PURE__ */ L("div", { className: "reader-stage", children: [
            /* @__PURE__ */ g(
              Gm,
              {
                mode: q,
                documentReady: !!r.jobId,
                sourceViewOnly: Q,
                onModeChange: Te,
                compareExtra: /* @__PURE__ */ g(Br, { place: "compare" }),
                liveTranslation: W.topBarPill ? {
                  visible: R,
                  state: e.liveTranslation,
                  onToggle: () => $((be) => !be),
                  latestPage: R ? V : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: ye
                } : null,
                completion: ne ? {
                  onOpenCompare: () => {
                    ee(e.viewStateKey), Te("compare");
                  }
                } : null,
                start: /* @__PURE__ */ g(Mf, { onBeforeClose: r.prepareClose })
              }
            ),
            M ? null : /* @__PURE__ */ g(gs, { bookmarks: de, onJumpPage: l, onJumpBlock: u, pinned: _, onPinChange: D }),
            /* @__PURE__ */ g(Nw, { active: m }),
            /* @__PURE__ */ g(Ey, { menuItemsAt: (be) => ba(B, be) }),
            /* @__PURE__ */ g(
              Bm,
              {
                paneComposition: O,
                markdownSplit: h,
                assistantSplit: w,
                fixedPanelWidth: v,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: te
              }
            ),
            /* @__PURE__ */ g(Xv, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ g(
              pw,
              {
                mode: q,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ g(Tw, { open: E, onToggle: k.toggleSidebar, issueCount: X.issues.length }),
                leftSlot: /* @__PURE__ */ g(Hw, { edit: Ie }),
                toolsSlot: /* @__PURE__ */ g(Br, { place: "bottom" }),
                spread: { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: q !== "compare", onToggle: e.toggleSpread }
              }
            )
          ] }),
          /* @__PURE__ */ L(
            "aside",
            {
              className: "reader-dock",
              hidden: !w,
              "data-dock": S ? "extension" : h ? "panel" : void 0,
              style: S ? { "--reader-dock-width": `${S}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ g(iv, { active: m }),
                /* @__PURE__ */ g("div", { className: "reader-dock-body", ref: le })
              ]
            }
          )
        ] }),
        h && !v ? /* @__PURE__ */ g(Vv, {}) : null,
        /* @__PURE__ */ g(
          Yw,
          {
            session: r,
            zoomDocuments: Ne,
            translatedLayout: ze,
            zoomItem: he,
            setZoomItem: H,
            closeZoom: pe,
            visiblePdfMode: q
          }
        ),
        /* @__PURE__ */ g(Bw, { menu: je, onClose: ct, actions: ge, sections: Z }),
        /* @__PURE__ */ g($p, { extensions: Yn }),
        /* @__PURE__ */ g(vw, {}),
        /* @__PURE__ */ g(L0, { page: s.peekingFrom })
      ]
    }
  ) }) });
}
function dS() {
  return /* @__PURE__ */ g(z0, {});
}
export {
  Bp as N,
  iS as P,
  dS as R,
  z0 as a,
  cS as b,
  lS as c,
  xg as d,
  Wi as e,
  Pp as f,
  Ep as g,
  ho as h,
  Si as i,
  aS as j,
  sS as k,
  Oo as l,
  Cp as m,
  Op as n,
  oS as o,
  nS as p,
  it as q,
  rS as r,
  uS as s,
  tt as u
};
//# sourceMappingURL=ReaderApp-BTp36Yeo.js.map

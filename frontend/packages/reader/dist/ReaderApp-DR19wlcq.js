var Hc = Object.defineProperty;
var Co = (e) => {
  throw TypeError(e);
};
var Uc = (e, t, n) => t in e ? Hc(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var Do = (e, t, n) => Uc(e, typeof t != "symbol" ? t + "" : t, n), Oo = (e, t, n) => t.has(e) || Co("Cannot " + n);
var Zt = (e, t, n) => (Oo(e, t, "read from private field"), n ? n.call(e) : t.get(e)), zo = (e, t, n) => t.has(e) ? Co("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), Fo = (e, t, n, r) => (Oo(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as L, jsx as g, Fragment as Te } from "react/jsx-runtime";
import { useState as I, useEffect as $, useMemo as U, useCallback as N, useRef as A, useLayoutEffect as Ce, memo as Jt, createContext as Xt, useContext as Tt, Fragment as Vn, forwardRef as jc, useImperativeHandle as Wr, useSyncExternalStore as _t, Component as Wc, Suspense as Kr, lazy as qr, useId as Ms } from "react";
import { pdfjs as zn, Page as Kc, Document as qc } from "react-pdf";
import { requireAdapter as Gt, getReaderAdapters as Je } from "./adapters.js";
import { resolveReaderDownloadName as Vc, resolveReaderDownloadUrls as Jc, READER_PROGRESS_COPY as ut, trimString as Fn, READER_DOWNLOAD_ACTIONS as Xc, disabledReason as Gc } from "./runtime/state.js";
import { r as Yc, b as Zc } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as gr, isFinishedJobStatus as yn } from "@retainpdf/domain/job";
import { n as Rs, d as Qc, f as Qn, k as Bo, b as el, c as tl, j as Ke, p as it, g as nl, l as st, i as Is } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as rl } from "@retainpdf/api/documents";
import { isReaderTransportError as ol, createReaderTransportError as al } from "./contracts.js";
import { toast as yr, Toaster as sl } from "sonner";
import { ChevronLeft as xs, PenLine as Bn, ZoomIn as il, Check as Vr, X as gt, Copy as Jr, ChevronUp as cl, ChevronDown as Hn, History as ll, LoaderCircle as ul, Pin as As, LogOut as dl, FileText as Ns, Columns2 as Xr, Languages as _s, Radio as fl, ArrowDownToLine as hl, CheckCircle2 as ml, StickyNote as Ls, MessageSquareText as pl, Trash2 as Gr, Pencil as gl, NotebookPen as Yr, FileImage as yl, MessageCircle as $s, Scan as bl, GitCompareArrows as vl, Highlighter as Cs, MessageSquarePlus as Ds, CodeXml as wl, Eraser as Sl, Undo2 as kl, BookText as Tl, ChevronRight as Os, Minus as zs, Plus as Fs, ArrowLeft as El, Play as Pl, Activity as Ml, CircleHelp as Rl, Download as Il, Bookmark as xl, BookOpen as Al, Contrast as Nl, Search as Bs, PinOff as _l } from "lucide-react";
import { Button as V, Textarea as Hs, IconButton as Mt, Input as Zr } from "@retainpdf/ui";
import { e as Us, m as Ll, a as js, c as $l } from "./markdown-math-B8jhIfTG.js";
import { createPortal as Qr } from "react-dom";
const Cl = (...e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, Dl = "", Ol = Object.freeze({
  progress: "retainpdf-reader-progress"
}), eo = (e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, yS = (...e) => {
  var n;
  return (((n = Je()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, bS = () => {
  var e, t;
  return ((t = (e = Je()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, dt = () => Gt("defaultReaderDataPort"), Ho = () => Gt("defaultReaderPageConfigPort"), Uo = {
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
}, Ws = {
  messageTargetOrigin: () => Ho().messageTargetOrigin(),
  readerJobId: () => Ho().readerJobId()
}, Ks = () => {
  var e;
  return ((e = Je()) == null ? void 0 : e.liveTranslation) ?? null;
}, qt = () => {
  var t;
  const e = Je();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, Qe = () => {
  const e = Je();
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
}, zl = (...e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, Fl = () => {
  var e, t;
  return ((t = (e = Je()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, Bl = (...e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, Hl = (...e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Vc(...e);
}, Ul = (...e) => {
  var t, n;
  return ((n = (t = Je()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Jc(...e);
}, jl = (...e) => Gt("downloadProtectedResource")(...e), Wl = (...e) => Gt("failDownloadToast")(...e), vS = (e, t) => Gt("resolveMarkdownAssetUrl")(e, t), jo = "/api/v1", qs = 2 * 1024 * 1024, Kl = [500, 2e3];
function Vs(e, { onFailure: t, retryDelays: n = Kl } = {}) {
  const r = new zn.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
  let a = !1, s = !1;
  const i = async (c, l) => {
    for (let u = 0; ; u += 1) {
      let d;
      try {
        d = await e.fetchRange(c, l);
      } catch (f) {
        if (a) return;
        if (u < n.length) {
          if (await new Promise((p) => setTimeout(p, n[u])), a) return;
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
let Wo = !1;
function Js() {
  if (Wo)
    return;
  const e = qt().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (zn.GlobalWorkerOptions.workerSrc = e, Wo = !0);
}
const ql = 48 * 1024 * 1024;
function Vl(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const Jl = 2, Ve = /* @__PURE__ */ new Map();
function br(e, t) {
  Ve.delete(e), Ve.set(e, t);
}
function Ko(e) {
  if (Ve.size < Jl) return;
  const t = Ve.keys().next().value;
  t && Ve.delete(t);
}
async function Xl(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function to(e, t = qt().fetchProtected, n = {}) {
  var u, d, f, p, y, h, m, b, w;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Ve.has(r)) {
    const v = Ve.get(r);
    return br(r, v), v;
  }
  const o = new AbortController(), a = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", a, { once: !0 });
  let s;
  try {
    s = await t(r, { signal: o.signal });
  } finally {
    (y = (p = n.signal) == null ? void 0 : p.removeEventListener) == null || y.call(p, "abort", a);
  }
  if (!s.ok) {
    const v = new Error(`读取 PDF 失败 (${s.status})`);
    v.status = s.status;
    const S = await Xl(s);
    throw S && (v.reason = S), v;
  }
  const i = Gl(r, s, t);
  if (i) {
    o.abort();
    const v = { ranged: i };
    return Ko(), Ve.set(r, v), v;
  }
  (m = (h = n.signal) == null ? void 0 : h.addEventListener) == null || m.call(h, "abort", a, { once: !0 });
  let c;
  try {
    c = await s.arrayBuffer();
  } finally {
    (w = (b = n.signal) == null ? void 0 : b.removeEventListener) == null || w.call(b, "abort", a);
  }
  const l = { data: new Uint8Array(c) };
  return Ve.has(r) ? br(r, l) : (Ko(), Ve.set(r, l)), l;
}
function Gl(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < ql ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const Yl = { file: null, loading: !1, error: "" }, Zl = { file: null, loading: !0, error: "" };
function Ql(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = I(null);
  if ($(() => {
    if (t || !n) return;
    const s = Ve.get(n);
    if (s) {
      br(n, s);
      return;
    }
    const i = new AbortController();
    return to(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Yl;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = Ve.get(n);
  return a ? { file: a, loading: !1, error: "" } : Zl;
}
async function Xs(e, t) {
  Js();
  const n = await to(eo(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = qt(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: qs,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await zn.getDocument({ ...o, data: n.data }).promise;
  let a = () => {
  };
  const s = new Promise((c, l) => a = l);
  s.catch(() => {
  });
  const i = zn.getDocument({ ...o, range: Vs(n.ranged, { onFailure: (c) => a(c) }) });
  try {
    return await Promise.race([i.promise, s]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function eu() {
  const e = () => {
    var r;
    return Yc(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = I(e);
  return $(() => {
    var i, c, l, u;
    const r = () => n(e()), o = (c = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : c.bind(globalThis.history), a = (u = (l = globalThis.history) == null ? void 0 : l.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let s = !1;
    if (o && a)
      try {
        const d = (f) => function(...p) {
          const y = f.apply(this, p);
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
function tu() {
  const e = eu(), t = U(() => Bl(Ws), [e]), n = U(() => Fl(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function nu(e) {
  const {
    routeDocumentId: t,
    jobId: n,
    sessionIdentity: r,
    sessionIdentityRef: o,
    documentIdRef: a,
    sessionJobIdRef: s,
    switchToSourceMode: i
  } = e, [c, l] = I({
    documentId: "",
    jobId: ""
  }), [u, d] = I({
    documentId: "",
    jobId: ""
  }), f = c.documentId === t ? c.jobId : "", p = u.documentId === t ? u.jobId : "", y = n || f, [h, m] = I({
    jobId: "",
    documentId: ""
  }), b = h.jobId === y ? h.documentId : "", w = t || b, v = !!t && !y, [S, k] = I(null), E = (S == null ? void 0 : S.sessionIdentity) === r && S.documentId === w ? S : null, T = v || !!E, R = N((D) => {
    const M = `${D.documentId || ""}`.trim();
    if (!M || a.current && a.current !== M) return;
    if (!a.current && s.current)
      m({
        jobId: s.current,
        documentId: M
      });
    else if (!a.current)
      return;
    const P = `${D.revision || ""}`.trim() || `${Date.now()}`;
    k({
      documentId: M,
      revision: P,
      sessionIdentity: o.current
    }), i();
  }, []);
  $(() => {
    k((D) => D && D.sessionIdentity !== r ? null : D);
  }, [r]);
  const _ = N((D) => {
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
        m((M) => M.jobId === D.jobId && M.documentId === D.documentId ? M : { jobId: D.jobId, documentId: D.documentId });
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
    rejectedDocumentJobId: p,
    sessionJobId: y,
    resolvedJobDocument: h,
    setResolvedJobDocument: m,
    jobDocumentId: b,
    documentId: w,
    sourceOnly: v,
    committedDocumentSource: S,
    setCommittedDocumentSource: k,
    activeCommittedDocumentSource: E,
    sourceViewOnly: T,
    refreshCommittedDocument: R,
    applyIdentityEvent: _
  };
}
function qo(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function ru(e) {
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
function Vo(e, t) {
  return eo(gr(e, t));
}
function ou(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function au(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !ou(a, t))
      return a.replace(/\.pdf$/i, "");
  }
  return "";
}
function vr({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: Ol.progress,
        stage: n,
        percent: e,
        text: t
      },
      Ws.messageTargetOrigin()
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
  }), vr({ percent: t, text: n, stage: r });
}
function su(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, c] = I(null), [l, u] = I(null), [d, f] = I(""), [p, y] = I(0), h = d === n ? i : null, m = d === n ? l : null, b = qo(h), w = yn(b), v = N(() => {
    y((_) => _ + 1);
  }, []), S = N((_) => {
    c(_.jobPayload), u(_.manifestPayload), f(_.sessionIdentity);
  }, []), k = N((_) => {
    c(null), u(null), f(_);
  }, []), E = A(""), T = A(""), R = N(async () => {
    const _ = o.current;
    if (!_ || E.current === _) return;
    const D = Qe().loadJobPayload;
    if (typeof D != "function") return;
    const M = a.current.value;
    E.current = _;
    try {
      const P = await D(_);
      if (s.current || a.current.value !== M || o.current !== _ || !P || typeof P != "object")
        return;
      const x = qo(P);
      c(P), f(r.current), !yn(x) && T.current === _ && (T.current = ""), x === "succeeded" && T.current !== _ && (T.current = _, y((C) => C + 1));
    } catch {
    } finally {
      E.current === _ && (E.current = "");
    }
  }, []);
  return $(() => {
    T.current = "";
  }, [n]), $(() => {
    if (!t || w || !h) return;
    const _ = window.setInterval(() => {
      document.visibilityState !== "hidden" && R();
    }, 1e3);
    return () => window.clearInterval(_);
  }, [w, R, h, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: h,
    scopedManifestPayload: m,
    jobStatus: b,
    jobTerminal: w,
    jobRefreshRevision: p,
    refreshJobArtifacts: v,
    refreshJobStatus: R,
    publishPayload: S,
    clearPayload: k
  };
}
function wr(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function iu(e, t) {
  e(t), wr(t);
}
function cu(e) {
  const [t, n] = I(e ? "source" : "compare"), r = N((a) => {
    e && a !== "source" || (n(a), wr(a));
  }, [e]), o = N((a) => {
    iu(n, a);
  }, []);
  return $(() => (e && document.documentElement.classList.add("reader-source-only"), wr(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Jo(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function lu(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Jo(n.active_job_id),
    activeVersionId: Jo(n.active_version_id)
  };
}
function uu(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function du(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function fu(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const hu = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function mu(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = hu.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function pu(e) {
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
async function Sr(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: a, setBoot: s } = e;
  if (!t || a.isInactive())
    return null;
  Un(s, r, n, "download");
  const i = await to(t, qt().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (Un(s, o, n, "download"), i);
}
async function gu(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Un(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let a = null, s = null;
  t && o.push(
    Sr({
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
    Sr({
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
function yu(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function bu({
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
  return a === n || !o ? !1 : (o.replace(yu(o.href, t, a)), !0);
}
function vu(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Me = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, no = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Me(t[0]), Me(t[1]), Me(t[2])];
};
function Qt([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function Gs(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Me(t.index));
  if (n < 0 || !(Me(t.width) > 0) || !(Me(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(Me) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: no(c.fill) }] : [];
  }), o = Xo(t.blocks), a = er(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: er([c.cover])[0] ?? null, rules: er(c.rules), blocks: Xo(c.blocks) }] : [];
  });
  return { index: n, width: Me(t.width), height: Me(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function er(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Me) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: no(n.fill) }] : [];
  });
}
function Xo(e) {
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
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: no(n.color), lines: o }];
  });
}
function wu(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = Gs(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function Su(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Me(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return wu(a, o);
}
const ku = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), Tu = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function Eu(e) {
  const t = `${e || ""}`.trim();
  return ku.has(t) ? t : "not_kept";
}
const Go = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, Pu = (e) => `RPR ${e}`;
async function kr(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = Go(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: Eu(a.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const b of Array.isArray(a.pages) ? a.pages : []) {
    const w = b, v = Math.floor(Me(w.index));
    v >= 0 && c.set(v + 1, `${w.url || `${r}/pages/${v}`}`);
  }
  const l = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((b) => {
    const w = b;
    return w.family && w.url ? [{ key: `${w.key || ""}` || void 0, family: Pu(`${w.family}`), weight: Me(w.weight) || 400, url: `${w.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((b) => `${b}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((b) => Math.floor(Me(b))) : [], p = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(b) {
      const w = f.indexOf(b - 1);
      return w >= 0 ? w + 1 : null;
    }
  } : null, y = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), m = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: p,
    loadPage(b) {
      const w = c.get(b);
      if (!w) return Promise.resolve(null);
      let v = y.get(b);
      return v || (v = n(w).then(async (S) => S.ok ? Gs(Go(await S.json())) : null).catch(() => null), y.set(b, v)), v;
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
  return { available: !0, reason: null, generate: i, source: m };
}
function Mu(e, t = fetch) {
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
function Ys(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const Yo = /* @__PURE__ */ new Set();
async function Ru(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (Yo.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), Yo.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Zs(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await Ru(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function Iu() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const xu = 5e3, Au = 360;
function Qs() {
  try {
    const e = Uo.fetchProtected;
    return {
      apiPrefix: Uo.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? eo(t) : t, n))
    };
  } catch {
    return null;
  }
}
function Nu(e, t) {
  const [n, r] = I({ status: "idle" }), [o, a] = I(0), s = A(Iu()).current, i = A(Qs()).current;
  $(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const y = await Su(s);
        d = y ? Mu(y) : null;
      } else {
        const y = await kr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!y.source) {
          if (u) {
            const h = Tu.has(y.reason || "");
            r((m) => m.status === "generating" || h ? { status: "generating" } : { status: "unavailable", reason: y.reason || "not_kept", generate: y.generate });
          }
          return;
        }
        d = y.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, p = await Zs(f.fonts, (y) => f.loadFont(y));
      if (u) {
        if (!p) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: Ys(f.fonts) });
      }
    })().catch((d) => {
      console.warn("[render-layout] 版面没读到：", d), u && r({ status: "unavailable", reason: "failed", generate: null });
    }), () => {
      u = !1;
    };
  }, [s, t, e, i, o]);
  const c = n.status === "unavailable" ? n.generate : null, l = N(() => {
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
  return $(() => {
    if (n.status !== "generating" || !i) return;
    let u = 0;
    const d = setInterval(() => {
      if (u += 1, u > Au) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      kr(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((p) => p + 1));
      }).catch(() => {
      });
    }, xu);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const _u = 3e3, Lu = ["erase", "tables"];
function $u(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function Cu(e) {
  return !!(e && e.fonts.length && Lu.every((t) => e.features.has(t)));
}
async function Du(e, { signal: t, waitMs: n = _u } = {}) {
  const r = Qs();
  if (!e || !r || $u()) return null;
  const o = (async () => {
    const c = (await kr(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !Cu(c) || t != null && t.aborted ? null : await Zs(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: Ys(c.fonts) } : null;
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
function Ou(e) {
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
    switchSessionMode: p,
    jobRefreshRevision: y,
    sessionEpochRef: h,
    closingRef: m,
    activeLoadAbortRef: b
  } = e, [w, v] = I(""), [S, k] = I(""), [E, T] = I(null), [R, _] = I(null), [D, M] = I(null), [P, x] = I(!1), [C, O] = I(""), [W, ne] = I([]), [G, Z] = I(!1), [fe, le] = I(() => ({
    source: null,
    translated: null
  })), [q, be] = I(
    Pn
  ), [re, ee] = I({
    loading: !0,
    percent: 4,
    text: ut.boot,
    stage: "progress",
    failed: !1
  });
  return $(() => {
    const te = new AbortController(), Pe = h.current.value, se = pu({
      sessionEpochRef: h,
      closingRef: m,
      abort: te,
      sessionEpoch: Pe
    });
    b.current = te;
    const ie = Qe();
    if (m.current)
      return te.abort(), () => {
        b.current === te && (b.current = null);
      };
    let ae = !1;
    function F(ce, ve) {
      se.markFailed(), Z(!0), ee({
        loading: !1,
        percent: 100,
        text: ce,
        stage: "failed",
        failed: !0
      }), vr({ percent: 100, text: ve, stage: "failed" });
    }
    function J() {
      x(!0), ae || Z(!0), ee({
        loading: !1,
        percent: 100,
        text: ut.ready,
        stage: "ready",
        failed: !1
      }), vr({ percent: 100, text: ut.ready, stage: "ready" });
    }
    function X() {
      return l != null && l.documentId ? Vo(
        l.documentId,
        l.revision
      ) : Cl() ? Dl : ie.resolveResourceUrl(gr(r));
    }
    async function ue() {
      var oe;
      let ce = { activeJobId: "", activeVersionId: "" };
      try {
        const ge = await ((oe = ie.fetchDocument) == null ? void 0 : oe.call(ie, r));
        ge && (ce = lu(ge));
      } catch {
      }
      const ve = uu({
        link: ce,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!l
      });
      if (ve.kind === "follow-active-job") {
        if (se.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: ve.jobId
        }), ve.activeVersionId ? (l || u({
          type: "committed-source",
          documentId: r,
          revision: ve.activeVersionId,
          sessionIdentity: c
        }), p("source")) : p("compare");
        return;
      }
      if (ve.kind === "open-committed-source") {
        if (se.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: ve.revision,
          sessionIdentity: c
        }), p("source");
        return;
      }
      const de = X();
      if (se.isInactive()) return;
      v(de), k(""), O(""), f(c);
      const H = await Sr({
        url: de,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: se,
        setBoot: ee
      });
      if (!se.isInactive()) {
        if (!H) {
          F("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        T(H), J();
      }
    }
    async function we() {
      var We;
      const ce = !l, ve = !!(ce && ie.loadSessionSnapshot && ie.loadReaderOptionalArtifacts), de = ve ? ie.loadReaderOptionalArtifacts(t) : null, H = await ((We = ie.loadSessionSnapshot) == null ? void 0 : We.call(ie, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: ce && !ve
      })), oe = H ? {
        jobPayload: H.sourcePayload,
        manifestPayload: H.manifestPayload,
        readerMetadata: H.readerMetadata,
        regionsPayload: H.regions,
        readerErrors: H.readerErrors
      } : await ie.loadReaderPayload(t, {
        includeOptionalArtifacts: ce
      });
      if (se.isInactive()) return;
      let ge = null;
      if (n && !r)
        if (H && H.linkedDocument !== void 0)
          ge = H.linkedDocument;
        else {
          try {
            ge = await ie.fetchDocumentByJobId(jo, t);
          } catch {
          }
          if (se.isInactive()) return;
        }
      const Le = ru(oe.jobPayload) || `${(ge == null ? void 0 : ge.document_id) || ""}`.trim();
      Le && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Le
      });
      const De = du({
        payloadDocumentId: Le,
        linkedActiveJobId: `${(ge == null ? void 0 : ge.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(ge == null ? void 0 : ge.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (De.kind === "restore-committed-source") {
        if (se.isInactive()) return;
        u({
          type: "committed-source",
          documentId: De.documentId,
          revision: De.revision,
          sessionIdentity: c
        }), p("source");
        return;
      }
      const Ae = ie.resolveReaderSourcePdf(oe.manifestPayload), Ue = ie.resolveReaderTranslatedPdfUrl(oe.jobPayload, oe.manifestPayload), je = typeof Ae == "string" ? Ae : ie.resolveReaderArtifactUrl(Ae), qe = r || Le, tt = l != null && l.documentId ? Vo(
        l.documentId,
        l.revision
      ) : je || (qe ? ie.resolveResourceUrl(gr(qe)) : ""), Xe = l ? "" : Ue || "";
      v(tt || ""), k(Xe), O(au(oe.jobPayload, t)), d({
        jobPayload: oe.jobPayload || null,
        manifestPayload: oe.manifestPayload || null,
        sessionIdentity: c
      });
      let nt = null;
      const Ge = () => (nt = Xe ? Du(t, { signal: se.signal }) : Promise.resolve(null), gu({
        sourceFinal: tt || "",
        translatedFinal: nt.then((Se) => Se ? "" : Xe),
        fence: se,
        setBoot: ee
      })), lt = !!(tt || Xe), Ne = de && lt ? Ge() : null;
      Ne == null || Ne.catch(() => {
      });
      const Oe = (Se) => {
        se.isInactive() || (ne(l ? [] : Rs(Se.regionsPayload)), le(l ? { source: null, translated: null } : Qc(Se.readerMetadata)), be(l ? Pn : Se.readerErrors ?? Pn), Z(!0));
      };
      if (de ? (ae = !0, de.then(Oe)) : Oe(oe), !lt) {
        F(ut.failed, ut.failed);
        return;
      }
      const ze = await (Ne ?? Ge());
      if (ze.status !== "inactive") {
        if (ze.status === "incomplete") {
          F("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        T(ze.sourceBytes), _(ze.translatedBytes), M(await nt ?? null), J();
      }
    }
    async function pe() {
      x(!1), T(null), _(null), M(null), ne([]), Z(!1), le({ source: null, translated: null }), be(Pn), Un(ee, 8, ut.metadata, "metadata");
      try {
        if (s) {
          await ue();
          return;
        }
        if (!t) {
          F(ut.failed, ut.failed);
          return;
        }
        await we();
      } catch (ce) {
        if (se.isClosedOrStale() || (ce == null ? void 0 : ce.name) === "AbortError") return;
        se.markFailed();
        const ve = Number(ce == null ? void 0 : ce.status), de = `${(ce == null ? void 0 : ce.reason) || ""}`, H = mu({ status: ve, reason: de, sessionJobId: t });
        if (H && (await bu({
          apiPrefix: jo,
          documentId: H,
          expiredJobId: t
        }) || se.isClosedOrStale()))
          return;
        if (fu({
          status: ve,
          reason: de,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), p("source");
          return;
        }
        const oe = ce instanceof Error ? ce.message : ut.failed;
        F(oe, oe);
      }
    }
    return pe(), () => {
      te.abort(), b.current === te && (b.current = null);
    };
  }, [t, r, o, a, s, i, l, y, n, c, u, d, f, p]), {
    sourceUrl: w,
    translatedUrl: S,
    sourceFile: E,
    translatedFile: R,
    translatedLayout: D,
    assetsReady: P,
    title: C,
    regions: W,
    regionsSettled: G,
    readerMetadata: fe,
    readerErrors: q,
    boot: re
  };
}
function zu() {
  const e = A(!1), t = A(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = tu(), s = A({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = A(a), c = A(""), l = A(""), u = A(() => {
  }), d = N(() => u.current(), []), f = nu({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: a,
    sessionIdentityRef: i,
    documentIdRef: c,
    sessionJobIdRef: l,
    switchToSourceMode: d
  }), {
    sessionJobId: p,
    documentId: y,
    sourceOnly: h,
    sourceViewOnly: m
  } = f, { mode: b, setMode: w, switchSessionMode: v } = cu(m);
  u.current = () => {
    v("source");
  }, i.current = a, c.current = y, l.current = p;
  const S = su({
    sessionJobId: p,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: k,
    scopedManifestPayload: E,
    jobStatus: T,
    jobTerminal: R,
    jobRefreshRevision: _,
    refreshJobArtifacts: D,
    refreshJobStatus: M
  } = S, P = Ou({
    sessionJobId: p,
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
  }), x = N(() => {
    var O;
    e.current = !0, (O = t.current) == null || O.abort();
  }, []), C = U(
    () => ({
      fetchProtected: Qe().fetchProtected,
      jobId: p,
      jobPayload: k,
      manifestPayload: E,
      sourceUrl: P.sourceUrl,
      translatedUrl: P.translatedUrl,
      sourceOnly: m
    }),
    [p, k, E, P.sourceUrl, P.translatedUrl, m]
  );
  return {
    jobId: p,
    jobStatus: T,
    workflow: `${(k == null ? void 0 : k.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: R,
    documentId: y,
    sessionIdentity: a,
    sourceOnly: h,
    mode: b,
    setMode: w,
    sourceUrl: P.sourceUrl,
    translatedUrl: P.translatedUrl,
    sourceFile: P.sourceFile,
    translatedFile: P.translatedFile,
    translatedLayout: P.translatedLayout,
    assetsReady: P.assetsReady,
    boot: P.boot,
    title: P.title,
    regions: P.regions,
    regionsSettled: P.regionsSettled,
    readerMetadata: P.readerMetadata,
    readerErrors: P.readerErrors,
    download: C,
    refreshJobArtifacts: D,
    refreshJobStatus: M,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: x
  };
}
const Fu = 160, Bu = 8, Hu = 0;
function Uu() {
  const e = A(null), [t, n] = I(null), [r, o] = I(Hu), a = N((s) => {
    e.current = s, n(s);
  }, []);
  return $(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (l) => {
      !Number.isFinite(l) || l < Fu || o((u) => Math.abs(u - l) < Bu ? u : l);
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
function ju(e) {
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
const tr = { source: 0, translated: 0 };
function Wu(e, t) {
  const {
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    sourceUrl: a,
    translatedUrl: s,
    sourceFile: i,
    translatedFile: c
  } = e, l = `${(t == null ? void 0 : t.identityKey) || ""}\0${a}\0${s}`, u = A(l);
  u.current = l;
  const [d, f] = I(() => ({
    identity: l,
    pages: tr
  })), [p, y] = I(() => ({ identity: l, tick: 0 })), h = d.identity === l ? d.pages : tr, m = p.identity === l ? p.tick : 0, b = ju({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: w } = b, v = N((M, P) => {
    u.current === l && f((x) => {
      const C = x.identity === l ? x.pages : tr;
      return C[P] === M && x.identity === l ? x : {
        identity: l,
        pages: { ...C, [P]: M }
      };
    });
  }, [l]), S = A(null), k = N(() => {
    S.current && clearTimeout(S.current);
    const M = l;
    S.current = setTimeout(() => {
      S.current = null, u.current === M && y((P) => ({
        identity: M,
        tick: P.identity === M ? P.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  $(() => (S.current && (clearTimeout(S.current), S.current = null), f((M) => M.identity === l && M.pages.source === 0 && M.pages.translated === 0 ? M : { identity: l, pages: { source: 0, translated: 0 } }), y((M) => M.identity === l && M.tick === 0 ? M : { identity: l, tick: 0 }), () => {
    S.current && (clearTimeout(S.current), S.current = null);
  }), [l]);
  const E = U(
    () => Math.max(h.source, h.translated),
    [h]
  ), T = w === "translated" ? h.translated : h.source || h.translated, R = t == null ? void 0 : t.userZoom, _ = t == null ? void 0 : t.shellWidth, D = `${l}-${m}-${R}-${n}-${h.source}-${h.translated}-${_}`;
  return {
    ...b,
    numPagesByPane: h,
    hudNumPages: E,
    primaryNumPages: T,
    metricsTick: m,
    onNumPages: v,
    onMetrics: k,
    rowSyncRevision: D
  };
}
const Ie = "data-reader-page", Ee = "data-reader-pane", Jn = "data-natural-height", ei = "reader-react-root", ti = "reader-react-grid", ni = "reader-react-scroll-shell", kn = "reader-react-pdf-pane", ri = "reader-react-pdf-page", jn = "reader-react-pdf-page-placeholder", ro = "reader-react-pdf-page-slot";
function Wn(e, t) {
  const n = e != null ? `[${Ie}="${e}"]` : `[${Ie}]`;
  return t ? `${n}[${Ee}="${t}"]` : n;
}
function oo() {
  return `.${ro}[${Ie}]`;
}
function Kn(e) {
  return Number(e.getAttribute(Ie));
}
const oi = 0.25, qn = 1, Ku = 0.05, Tn = 0.5, qu = 16, Vu = 8, ai = qu + Vu, Ju = 720;
function Ut() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function si(e) {
  return Number.isFinite(e) && e < Ju;
}
function Bt(e, t = Number.POSITIVE_INFINITY) {
  return si(t) && (e === "source" || e === "translated") ? qn : Tn;
}
function mt(e) {
  return Number.isFinite(e) ? Math.min(qn, Math.max(oi, e)) : Tn;
}
function bn(e, t) {
  const n = mt(Number(e) + t * Ku);
  return Math.round(n * 100) / 100;
}
function Xu(e) {
  return Math.round(mt(e) * 100);
}
function ii(e) {
  const n = (Number(e) || 0) - ai;
  return Math.max(160, Math.floor(n));
}
function Gu(e, t = Tn) {
  const n = mt(t);
  return ii((Number(e) || 0) * n);
}
function Yu(e, t) {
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
const Zu = 8;
function Qu(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Zu ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const ci = 200, ed = 960;
function td(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function nd(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < ed ? "off" : e;
}
function Tr(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function rd(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Zo(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), a = rd(Tr(e, n) + t, n);
  return Math.min(o, Math.max(1, a));
}
const od = [
  "markdown",
  "annotations"
], ad = od;
function li(e) {
  return ad.includes(e);
}
const sd = "retainpdf:reader:view:v1:", Qo = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), id = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function ui() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Er(e) {
  return `${e || ""}`.trim();
}
function cd({
  documentId: e,
  jobId: t
}) {
  const n = Er(e);
  if (n) return `document:${n}`;
  const r = Er(t);
  return r ? `job:${r}` : "";
}
function di(e) {
  const t = Er(e);
  return t ? `${sd}${t}` : "";
}
function ld(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function ud(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!Qo.has(t) || !Qo.has(n) || t === n))
    return { left: t, right: n };
}
function dd(e) {
  return e === null ? null : li(e) ? e : void 0;
}
function fd(e) {
  return id.has(e) ? e : void 0;
}
function fi(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = ld(t.anchor), r = Number(t.zoom), o = fd(t.mode), a = td(t.spread), s = ud(t.splitLayout), i = dd(t.assistantPanel);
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
function He(e, t = ui()) {
  const n = di(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? fi(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Yt(e, t, n = ui()) {
  const r = di(e);
  if (!r || !n) return null;
  const o = He(e, n), a = fi({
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
function hd(e, t, n = "") {
  var f;
  const [r, o] = I(() => {
    var p;
    return ((p = He(n)) == null ? void 0 : p.zoom) ?? Bt(e, Ut());
  }), a = A(r), s = A(n);
  a.current = r;
  const i = A(1), c = A(((f = He(n)) == null ? void 0 : f.zoom) !== void 0);
  $(() => {
    var h;
    if (s.current === n) return;
    s.current = n;
    const p = (h = He(n)) == null ? void 0 : h.zoom;
    c.current = p !== void 0;
    const y = p ?? Bt(e, Ut());
    i.current = 1, a.current = y, o(y);
  }, [e, n]), $(() => {
    if (c.current) return;
    const p = Bt(e, Ut()), y = a.current;
    Math.abs(p - y) < 5e-4 || (i.current = 1, a.current = p, o(p));
  }, [e]);
  const l = N((p, y) => {
    const h = mt(p), m = a.current;
    Math.abs(h - m) < 5e-4 || (i.current = (y == null ? void 0 : y.keepScroll) === !1 ? 1 : h / (m || 1), a.current = h, c.current = !0, Yt(s.current, { zoom: h }), o(h));
  }, []), u = N((p) => {
    l(bn(a.current, p));
  }, [l]), d = N((p) => {
    l(Bt(p));
  }, [l]);
  return Ce(() => {
    const p = i.current;
    Math.abs(p - 1) < 1e-3 || (i.current = 1, Yu(t == null ? void 0 : t.current, p));
  }, [r, t]), { userZoom: r, onZoomChange: l, stepZoom: u, resetZoom: d };
}
function md(e, t) {
  const [n, r] = I(() => {
    var u;
    return ((u = He(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = A(n === "off" ? "cover" : n), a = A(e), s = A(n);
  s.current = n;
  const i = A(t);
  i.current = t, $(() => {
    var d;
    if (a.current === e) return;
    a.current = e;
    const u = ((d = He(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const c = N((u) => {
    var d;
    u !== s.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), s.current = u, Yt(a.current, { spread: u }), r(u));
  }, []), l = N(() => {
    c(s.current === "off" ? o.current : "off");
  }, [c]);
  return { spread: n, setSpread: c, toggleSpread: l };
}
const pd = 160, gd = 3e-3, ea = 50, yd = 16, bd = 800;
function vd(e, t = 0) {
  const n = t === 1 ? yd : t === 2 ? bd : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-ea, Math.min(ea, r));
  return Math.exp(-o * gd);
}
function wd(e, t, n = 0) {
  return mt(e * vd(t, n));
}
function Sd(e) {
  return Math.round(mt(e) * 100) / 100;
}
function kd(e, t, n) {
  const r = mt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return mt(t) / r;
  const a = (o + ai) / r;
  return ii(a * mt(t)) / o;
}
function Td(e) {
  return Array.from(e.querySelectorAll(oo()));
}
function Ed(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function Pd(e, t, n) {
  let r = null;
  for (const s of Td(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = Ed(i, t, n);
    if ((!r || c < r.distance) && (r = { el: s, rect: i, distance: c }), c === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: a } = r;
  return {
    page: o.getAttribute(Ie) || "",
    pane: o.getAttribute(Ee) || "",
    fracX: (t - a.left) / a.width,
    fracY: (n - a.top) / a.height,
    clientX: t,
    clientY: n,
    pageWidth: a.width
  };
}
function Md(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function hi(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${oo()}[${Ie}="${t.page}"][${Ee}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (Md(n, e).scrollLeft += a);
}
function Rd(e, t, n, r) {
  const o = e.querySelector(`.${ti}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const a = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - a.left}px ${r - a.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function en(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const Id = 600, xd = 1e3;
function Ad(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || hi(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), xd);
  function l() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return l;
}
function Nd(e, t, n) {
  const r = A(t);
  r.current = t;
  const o = A(n);
  o.current = n;
  const a = A(null), s = A(null), i = A(null);
  $(() => {
    if (!e) return;
    const c = () => {
      const u = a.current;
      if (a.current = null, !u) return;
      const d = Sd(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        en(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, en(f.grid));
      }, Id), s.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var p, y;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (p = i.current) == null || p.call(i), i.current = null;
        const h = s.current;
        h && (h.fallback && clearTimeout(h.fallback), s.current = null, en(h.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: Pd(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = wd(d.target, u.deltaY, u.deltaMode);
      const f = kd(d.start, d.target, ((y = d.anchor) == null ? void 0 : y.pageWidth) ?? 0);
      d.grid = Rd(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, pd);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), en((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Ce(() => {
    var l;
    const c = s.current;
    c && (s.current = null, c.fallback && clearTimeout(c.fallback), en(c.grid), !(!e || !c.anchor) && (hi(e, c.anchor), (l = i.current) == null || l.call(i), i.current = Ad(e, c.anchor)));
  }, [t, e]);
}
function _d(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = A(t), a = A(n), s = A(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: N((c) => {
    c !== o.current && (s.current(), a.current(c));
  }, []) };
}
const ao = 56;
function mi(e, t = ao) {
  return e.getBoundingClientRect().top + t;
}
function pi(e, t) {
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
function jt(e, t, n = ao) {
  if (!e)
    return null;
  const r = Wn(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = mi(e, n), i = pi(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Rt(e, t, n = "auto", r, o = ao) {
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
function Ld(e, t, n = "smooth", r) {
  return Rt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function Pr(e, t, n) {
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
function $d(e, t, n) {
  return Pr(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function gi(e, t) {
  if (!Number.isFinite(e))
    return 1;
  const n = Math.max(1, Math.floor(e));
  return !Number.isFinite(t) || t <= 0 ? n : Math.min(t, n);
}
function Ye(e) {
  return {
    page: Math.max(1, Math.floor(Number(e.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(e.fraction) || 0))
  };
}
function Cd(e, t, n = !0, r = "", o) {
  const [a, s] = I(1);
  return $(() => {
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
      const m = mi(i), b = pi(h, m);
      b && s(b.page);
    }, p = () => {
      c || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, y = () => {
      if (c) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        l = setTimeout(y, 120);
        return;
      }
      f(), i.addEventListener("scroll", p, { passive: !0 });
    };
    return y(), () => {
      c = !0, l && clearTimeout(l), u && cancelAnimationFrame(u), i.removeEventListener("scroll", p);
    };
  }, [e, t, n, r, o]), a;
}
const Dd = `canvas, .react-pdf__Page, .${ri}, .${jn}`, ta = /* @__PURE__ */ new WeakMap();
function Od(e) {
  const t = Number(e.getAttribute(Jn));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = ta.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(Dd), ta.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function zd(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function Fd(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(oo()).forEach((r) => {
    const o = Kn(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = Od(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function Bd(e, t, n = "", r) {
  const [o, a] = I(() => /* @__PURE__ */ new Map()), s = A(o), i = A(r);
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
      const S = Fd(v);
      zd(s.current, S) || (s.current = S, a(S)), u && !d && (d = !0, (k = i.current) == null || k.call(i));
    }, p = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    p();
    const y = window.setTimeout(p, 100), h = window.setTimeout(() => {
      u = !0, p();
    }, 300), m = window.setTimeout(p, 700), b = e.current;
    let w = null;
    return b && typeof ResizeObserver < "u" && (w = new ResizeObserver(() => p()), w.observe(b)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(y), window.clearTimeout(h), window.clearTimeout(m), w == null || w.disconnect();
    };
  }, [e, t, n]), o;
}
const Hd = [0, 48, 140, 320, 560], Ud = 700, jd = [80, 200, 400], Wd = 500, Kd = 50, qd = /* @__PURE__ */ new Set([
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
]), Vd = 180, na = [0, 48, 140, 320, 700, 1200];
function Jd(e, t) {
  var P;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = A(
    ((P = He(a)) == null ? void 0 : P.anchor) || { page: 1, fraction: 0 }
  ), c = A(null), l = A(!1), u = A(r), d = A(null), f = A(null), p = A(null), y = A(null), h = A(a), m = A(""), b = A(n);
  b.current = n;
  const w = N(() => {
    var x;
    (x = d.current) == null || x.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), v = N(() => {
    !l.current && c.current == null || (w(), p.current != null && (clearTimeout(p.current), p.current = null), c.current = null, l.current = !1);
  }, [w]), S = N((x = !1) => {
    y.current != null && (clearTimeout(y.current), y.current = null);
    const C = () => {
      y.current = null, Yt(h.current, {
        anchor: Ye(i.current)
      });
    };
    x ? C() : y.current = setTimeout(C, Vd);
  }, []), k = N((x) => {
    i.current = Ye(x), c.current = null, p.current != null && clearTimeout(p.current), p.current = setTimeout(() => {
      p.current = null, l.current = !1;
    }, Kd);
  }, []);
  $(() => {
    if (!o)
      return;
    let x = !1, C = null, O = null, W = null;
    const ne = () => {
      if (x) return;
      const G = e.current;
      if (!G) {
        W = setTimeout(ne, 50);
        return;
      }
      C = G, O = () => {
        if (l.current)
          return;
        const Z = jt(C, b.current);
        Z && (i.current = Z, S());
      }, C.addEventListener("scroll", O, { passive: !0 }), l.current || O();
    };
    return ne(), () => {
      x = !0, W != null && clearTimeout(W), C && O && C.removeEventListener("scroll", O);
    };
  }, [o, r, n, e, S]), $(() => {
    if (!o) return;
    const x = e.current;
    if (!x) return;
    const C = (O) => {
      O.metaKey || O.ctrlKey || O.altKey || qd.has(O.key) && v();
    };
    return x.addEventListener("wheel", v, { passive: !0 }), x.addEventListener("touchmove", v, { passive: !0 }), window.addEventListener("keydown", C), () => {
      x.removeEventListener("wheel", v), x.removeEventListener("touchmove", v), window.removeEventListener("keydown", C);
    };
  }, [o, e, v]), Ce(() => {
    var C;
    if (h.current === a) return;
    S(!0), w(), p.current != null && (clearTimeout(p.current), p.current = null), h.current = a, m.current = "";
    const x = (C = He(a)) == null ? void 0 : C.anchor;
    i.current = x ? Ye(x) : { page: 1, fraction: 0 }, c.current = null, l.current = !!a, u.current = r;
  }, [a, r, S, w]), $(() => {
    var C;
    if (!o || !s || !a || m.current === a) return;
    m.current = a;
    const x = Ye(
      ((C = He(a)) == null ? void 0 : C.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = x, c.current = x, l.current = !0, w(), d.current = Pr(
      () => e.current,
      x,
      {
        behavior: "auto",
        pane: b.current,
        delaysMs: na,
        onDone: () => k(x)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(x);
    }, Math.max(...na) + 160), () => w();
  }, [o, s, a, e, k, w]), $(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, w();
      return;
    }
    const x = c.current ? Ye(c.current) : Ye(i.current);
    return l.current = !0, c.current = x, i.current = x, w(), d.current = Pr(
      () => e.current,
      x,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Hd,
        onDone: () => k(x)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(x);
    }, Ud), () => {
      w();
    };
  }, [r, o, n, e, k, w]), $(() => () => {
    w(), p.current != null && (clearTimeout(p.current), p.current = null), S(!0);
  }, [w, S]);
  const E = N(() => {
    const x = jt(
      e.current,
      b.current
    );
    return Ye(x || i.current);
  }, [e]), T = N(() => {
    l.current = !0;
    const x = jt(
      e.current,
      b.current
    ), C = Ye(x ?? i.current);
    return i.current = C, c.current = C, S(), C;
  }, [e, S]), R = N((x, C, O) => {
    const W = O || b.current, ne = gi(x, C || 1), G = { page: ne, fraction: 0 };
    i.current = G, l.current = !0, c.current = G, S(), w(), Ld(e.current, ne, "smooth", W), d.current = $d(
      () => e.current,
      ne,
      {
        behavior: "auto",
        pane: W,
        delaysMs: jd,
        onDone: () => k(G)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(G);
    }, Wd);
  }, [e, k, w, S]), _ = N(() => Ye(i.current), []), D = N(() => l.current, []), M = N(() => {
    if (!l.current || !c.current)
      return;
    const x = Ye(c.current);
    Rt(
      e.current,
      x,
      "auto",
      b.current
    );
  }, [e]);
  return {
    lockFromShell: E,
    beginModeSwitch: T,
    goToPage: R,
    getAnchor: _,
    isRestoring: D,
    repinIfRestoring: M
  };
}
function Xd(e, t) {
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
function yi(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const Gd = [0, 80, 200, 400, 800], Yd = 120, Zd = 400;
function Qd(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = A(a);
  d.current = a;
  const f = A(s);
  f.current = s;
  const p = A(i);
  p.current = i;
  const y = A(n);
  y.current = n, $(() => {
    var S, k;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const h = zl(), m = Xd(h, f.current);
    if (m == null && (h != null && h.blockId) && !u) return;
    const b = yi(h, m, { jobId: c, documentId: l });
    if (t.current === b)
      return;
    if (m == null) {
      t.current = b, (S = y.current) == null || S.call(y);
      return;
    }
    t.current = b, h && ((k = p.current) == null || k.call(p, h, m));
    const w = [];
    let v = 0;
    for (const E of Gd)
      v = Math.max(v, E), w.push(
        setTimeout(() => {
          d.current(m);
        }, E)
      );
    return w.push(
      setTimeout(() => {
        var E;
        (E = y.current) == null || E.call(y);
      }, v + Yd)
    ), () => {
      for (const E of w) clearTimeout(E);
    };
  }, [r, o, c, l, t, u]);
}
function ef(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function tf(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = Zd,
    jobId: i,
    documentId: c,
    applyReaderSearch: l
  } = e, u = A(a);
  u.current = a;
  const d = A(l);
  d.current = l;
  const f = A(0);
  $(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const p = setTimeout(() => {
      var b;
      const y = ((b = globalThis.location) == null ? void 0 : b.search) || "", h = Zc(y, o, u.current);
      if (f.current = o, h === null) return;
      const m = `${new URLSearchParams(h).get("block_id") || ""}`.trim();
      t.current = yi(
        { blockId: m },
        o,
        { jobId: i, documentId: c }
      ), (d.current || ef)(h);
    }, s);
    return () => clearTimeout(p);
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
function nf(e) {
  const t = A(""), [n, r] = I(!1), o = N(() => r(!0), []), a = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  Qd(a, t, o), tf(e, t, n);
}
const tn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function rf(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function ra(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function bi(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = ra(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = ra(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function of(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = bi(r, t, n);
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
function af(e) {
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
function sf(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function cf(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function lf(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function uf(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const oa = [250, 500, 1e3, 2e3, 4e3], nr = [80, 160, 320, 640, 1e3, 1500], aa = [250, 500, 1e3, 2e3, 4e3, 5e3];
function Mr(e, t) {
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
function so(e) {
  return ol(e) ? `${e.code || ""}`.trim() : "";
}
function Mn(e, t) {
  const n = so(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function df(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (bi(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      a = al(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      a = c;
      const l = so(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = nr[Math.min(s, nr.length - 1)];
    if (await Mr(i, r), s >= nr.length + 2) throw a;
  }
}
function ff({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = I(tn), s = A(o), i = A("");
  s.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = yn(l) ? l : "";
  return $(() => {
    if (!n || !c) {
      i.current = "", s.current = tn, a(tn);
      return;
    }
    const d = r === void 0 ? Ks() : r, f = i.current === c;
    if (i.current = c, !d) {
      const v = {
        ...f ? s.current : tn,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      s.current = v, a(v);
      return;
    }
    const p = new AbortController();
    let y = !1;
    const h = {
      ...f ? s.current : tn,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    s.current = h, a(h);
    const m = (v) => {
      p.signal.aborted || a((S) => {
        const k = v(S);
        return s.current = k, k;
      });
    }, b = async () => {
      let v = 0;
      for (; !p.signal.aborted; )
        try {
          const S = await d.fetchLayout(c, { signal: p.signal });
          y = !0, m((k) => ({
            ...k,
            layoutByPage: rf(S),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (S) {
          if ((S == null ? void 0 : S.name) === "AbortError") return;
          const k = so(S);
          if (!(k === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !k)) {
            m((T) => ({
              ...T,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: Mn(S, "实时译文暂不可用")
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
            error: Mn(S, "正在等待 OCR 版面数据")
          })), await Mr(oa[Math.min(v, oa.length - 1)], p.signal).catch(() => {
          }), v += 1;
        }
    };
    return (async () => {
      if (await b(), !y || p.signal.aborted) return;
      let v = 0;
      for (; !p.signal.aborted; ) {
        u || m((S) => ({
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
            signal: p.signal,
            onEvent: async (S) => {
              if (S.seq <= s.current.lastSeq) return;
              let k;
              try {
                k = await df(
                  c,
                  S,
                  s.current,
                  p.signal,
                  d
                );
              } catch (E) {
                if ((E == null ? void 0 : E.name) === "AbortError" || p.signal.aborted) throw E;
                m((T) => ({
                  ...T,
                  lastSeq: Math.max(T.lastSeq, S.seq),
                  error: Mn(E, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              m((E) => {
                const T = of(E, S, k);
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
          if ((S == null ? void 0 : S.name) === "AbortError" || p.signal.aborted) return;
          m((k) => ({
            ...k,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: Mn(S, "实时译文连接已中断，正在重连")
          }));
        }
        if (p.signal.aborted) return;
        if (u) {
          m((S) => ({
            ...S,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await Mr(aa[Math.min(v, aa.length - 1)], p.signal).catch(() => {
        }), v += 1;
      }
    })(), () => p.abort();
  }, [n, r, c, u]), o;
}
function hf(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), c = Number(s.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function mf(e, t = !0) {
  const [n, r] = I(() => /* @__PURE__ */ new Map());
  return $(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = Qe().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(hf(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const pf = 4500;
function gf(e) {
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
const yf = /* @__PURE__ */ new Set(["book", "translate"]);
function vi(e) {
  return !!(e.jobId && e.sourceUrl && yf.has(e.workflow));
}
function bf(e) {
  return !!(vi(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function vf() {
  const e = zu(), t = vi({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = bf({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = A({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !yn(o) && (r.current.running = !0);
  const a = ff({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: c, bindShell: l } = Uu(), u = mf(e.jobId, !e.sourceOnly), d = cd({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: p, onZoomChange: y } = hd(e.mode, s, d);
  Nd(i, p, y);
  const h = Wu(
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
  ), m = A(null), { spread: b, toggleSpread: w } = md(d, () => {
    var q;
    return (q = m.current) == null ? void 0 : q.call(m);
  }), v = nd(b, h.compareMode, c), S = v === "off" ? e.mode : `${e.mode}:${v}`, {
    beginModeSwitch: k,
    goToPage: E,
    repinIfRestoring: T
  } = Jd(s, {
    primaryPane: h.primaryPane,
    mode: S,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: h.primaryNumPages > 0
  });
  m.current = k, $(() => {
    T();
  }, [c, T]);
  const R = Bd(
    s,
    h.compareMode,
    h.rowSyncRevision,
    T
  ), _ = Cd(
    s,
    h.primaryNumPages,
    !e.boot.loading,
    `${S}-${p}-${h.metricsTick}`,
    h.primaryPane
  ), D = N((q, be) => {
    var ee, te;
    const re = Math.max(
      Number(h.hudNumPages) || 0,
      Number(h.primaryNumPages) || 0,
      Number((ee = h.numPagesByPane) == null ? void 0 : ee.source) || 0,
      Number((te = h.numPagesByPane) == null ? void 0 : te.translated) || 0
    );
    E(q, re, be);
  }, [E, h.hudNumPages, h.primaryNumPages, h.numPagesByPane]), [M, P] = I(null), x = A(null), C = N((q) => {
    x.current && clearTimeout(x.current), P(q), q && (x.current = setTimeout(() => P(null), pf));
  }, []);
  $(() => () => {
    x.current && clearTimeout(x.current);
  }, []);
  const O = N((q) => {
    const be = Qn(e.regions, q);
    return be ? Bo(be, h.primaryPane).page : null;
  }, [e.regions, h.primaryPane]), W = N((q, be) => {
    const re = be || h.primaryPane, ee = typeof q == "object" && q ? `${q.block_id || ""}`.trim() : "", te = typeof q == "object" && q ? `${q.image_url || ""}`.trim() : "", Pe = typeof q == "object" && q ? q.page_idx != null ? Number(q.page_idx) + 1 : q.page != null ? Number(q.page) : null : typeof q == "number" ? q + 1 : null, se = el(e.regions, te, Pe) || Qn(e.regions, ee) || (typeof q == "object" ? tl(e.regions, q) : null);
    let ie = se ? Bo(se, re).page : null;
    ie == null && (ie = gf(q)), !(ie == null || ie < 1) && (C(se), D(ie, re));
  }, [C, D, h.primaryPane, e.regions]);
  nf({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: h.hudNumPages || 0,
    currentPage: _,
    goToPage: D,
    resolveBlockPage: O,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (q) => {
      C(Qn(e.regions, q.blockId));
    }
  });
  const { setModeKeepingPage: ne } = _d({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: k
  });
  $(() => {
    C(null);
  }, [f, C]);
  const G = !e.boot.loading && !e.boot.failed, Z = U(() => ({ bindShell: l, shellEl: i, shellWidth: c, shellRef: s }), [l, i, c, s]), fe = U(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), le = U(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: p,
    onZoomChange: y,
    spread: b,
    layoutSpread: v,
    toggleSpread: w,
    shell: Z,
    panes: h,
    sessionFiles: fe,
    rowHeights: R,
    goToPage: D,
    activeRegion: M,
    jumpToAnchor: W,
    setModeKeepingPage: ne,
    download: e.download,
    showHud: G,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, Z, h, fe, R, D, M, W, ne, G, p, y, b, v, w, d, a, n, u]);
  return U(() => ({
    ...le,
    currentPage: _
  }), [le, _]);
}
const wf = [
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
], Sf = [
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
function kf(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of wf)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function Tf(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const Ef = ".reader-notes-panel";
function wi(e) {
  return e instanceof Element ? !!e.closest(Ef) : !1;
}
function Pf(e) {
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
    enabled: p = !0
  } = e;
  $(() => {
    if (!p)
      return;
    const y = (h) => {
      var w, v;
      if (h.defaultPrevented || h.metaKey || h.ctrlKey || h.altKey || Tf(h.target) || wi(h.target))
        return;
      const m = h.key, b = kf(m);
      if (b) {
        if (b.mode) {
          if (n && b.mode !== "source")
            return;
          h.preventDefault(), r(b.mode);
          return;
        }
        if (b.action === "spread") {
          if (!d || t === "compare" || h.repeat) return;
          h.preventDefault(), d();
          return;
        }
        if (b.action === "doc-dark") {
          if (!l || h.repeat) return;
          h.preventDefault(), l();
          return;
        }
        if (!(b.requiresPages && i <= 0)) {
          if (h.preventDefault(), f && b.action.startsWith("zoom-")) {
            b.action === "zoom-reset" ? (w = f.current) == null || w.zoomReset() : (v = f.current) == null || v.zoomBy(b.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (b.action) {
            case "zoom-in":
              a(bn(o, 1));
              return;
            case "zoom-out":
              a(bn(o, -1));
              return;
            case "zoom-reset":
              a(Bt(t, Ut()));
              return;
            case "next-page":
              c(Zo(s, 1, u, i));
              return;
            case "prev-page":
              c(Zo(s, -1, u, i));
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
    return window.addEventListener("keydown", y), () => window.removeEventListener("keydown", y);
  }, [
    p,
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
const _e = { size: 16, strokeWidth: 1.75 }, sa = { size: 12, strokeWidth: 1.75 }, Mf = "retainpdf:soft-reader-close";
function Rf() {
  return new URL("./index.html", window.location.href).href;
}
function If() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: Mf },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function xf(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function Af() {
  if (!(typeof window > "u") && !If()) {
    if (xf(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(Rf());
  }
}
function Nf({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ g("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function _f({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ L(Nf, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), Af();
  }, children: [
    /* @__PURE__ */ g(xs, { className: "reader-close-home-icon", ..._e, "aria-hidden": !0 }),
    /* @__PURE__ */ g("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const Lf = 3e3, $f = 8;
async function Cf(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function Df(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function Of(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = Lf;
  const r = [], o = (s, i, c) => {
    const l = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = Df(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const p = c ? `${c}.${u}` : `${u}`, y = { id: p, title: f, page: null, level: i, children: [] };
      r.push({ node: y, dest: d.dest }), l.push(y), i < $f && Array.isArray(d.items) && d.items.length && (y.children = o(d.items, i + 1, p));
    }
    return l;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await Cf(e, i);
  })), a;
}
function Si(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function zf(e, t) {
  let n = null;
  for (const r of Si(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const St = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), Ff = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, Bf = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Hf = {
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
}, ia = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function Uf(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => ia(o ?? a ?? "", Ff)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => ia(o ?? a ?? "", Bf)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Hf[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function jf(e) {
  return St(e.translatedBlockText) || St(e.translated.text) || St(e.source.text);
}
const Wf = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function Kf(e) {
  const t = [];
  for (const n of e) {
    if (!Wf(n)) continue;
    const r = Uf(jf(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    a && a.text === r && a.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const qf = 24, Vf = 60;
function ca(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - qf), o = Math.min(e.length, n + t.length + Vf), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function Jf(e, t, n = 200) {
  const r = St(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = St(a.translatedBlockText) || St(a.translated.text), c = i ? ca(i, r) : null, l = c ?? ca(St(a.source.text), r);
    if (l && (o.push({ itemId: a.itemId, page: s, side: c ? "translated" : "source", ...l }), o.length >= n))
      break;
  }
  return o;
}
function Rn(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function sn(e, t) {
  const n = St(t).toLowerCase();
  if (!n || !e) return Rn(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${Rn(e.slice(a, s))}<mark class="reader-find-mark">${Rn(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + Rn(e.slice(a));
}
function Xf(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Gf = /^data-[a-z0-9-]+$/;
function la(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Yf(e, t, n = "") {
  if (!t.length) return sn(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += sn(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([c]) => Gf.test(c)).map(([c, l]) => ` ${c}="${la(l)}"`).join("");
    o += `<mark class="${la(s.className)}"${i}>${sn(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + sn(e.slice(a), n);
}
function Re(e) {
  return typeof e == "string" ? e : "";
}
function Zf(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function Qf(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function eh(e) {
  return {
    source: Re(e == null ? void 0 : e.source_text) || Re(e == null ? void 0 : e.unit_source_text),
    translated: Re(e == null ? void 0 : e.protected_translated_text) || Re(e == null ? void 0 : e.translated_text)
  };
}
const th = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function ki(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function nh(e) {
  const t = ki(e).sort((r, o) => Re(r.ts).localeCompare(Re(o.ts)));
  return t.length ? [
    { text: Re(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Re(r.new_text),
      label: th[Re(r.source)] || Re(r.source) || "修订",
      ts: Re(r.ts),
      reason: Re(r.reason)
    }))
  ].reverse() : [];
}
function rh(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function oh(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Re(r.finished_at) || Re(n.finished_at) || "";
}
function ah(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = ki(e).sort((a, s) => Re(a.ts).localeCompare(Re(s.ts)));
  for (const a of o) {
    const s = new Date(Re(a.ts)).getTime(), i = Re(a.reader_item_id) || Re(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, Re(a.new_text));
  }
  return n;
}
const sh = {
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
function ih(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = sh[Re(n.kind)] || Re(n.kind) || "问题", o = Re(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const ch = /* @__PURE__ */ new Set(["text", "formula"]);
function io(e) {
  return ch.has(e);
}
function Ti(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || io(Ke(n));
}
function lh(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !io(Ke(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const uh = 300, dh = 72;
function fh(e, t) {
  if (e.width >= uh && e.height >= dh)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const hh = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function mh(e, t, n) {
  return e.flatMap((r) => {
    if (!hh.has(Ke(r.region))) return [];
    const o = it(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function ua(e, t, n) {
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
async function ph(e) {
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
const gh = "reader-text-hover-copy", yh = "reader-text-hover-edit", bh = "reader-text-hover-zoom", vh = "reader-text-hover-id";
function wh(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const Ei = "reader-text-hover-tools";
function In({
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
const Sh = 26, kh = 220;
function Th(e, t = kh) {
  return e.height < Sh * 2 || e.width < t;
}
function Eh({ state: e }) {
  return /* @__PURE__ */ g(e === "copied" ? Vr : e === "failed" ? gt : Jr, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 });
}
function Ph({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [c, l] = I("idle"), [u, d] = I("idle"), [f] = I(() => wh()), p = A([]), y = (e == null ? void 0 : e.itemId) || "";
  if ($(() => {
    l("idle"), d("idle");
    const k = p.current;
    return () => {
      k.forEach((E) => window.clearTimeout(E)), p.current = [];
    };
  }, [y]), !e) return null;
  const h = nl(e.highlight.region, t), m = Ke(e.highlight.region), b = (k, E) => async (T) => {
    T.preventDefault(), T.stopPropagation();
    const R = await ph(k);
    E(R ? "copied" : "failed"), p.current.push(window.setTimeout(() => E("idle"), 1200));
  }, w = m === "formula" ? "复制 LaTeX" : "复制", v = a || e.rect, S = s || (Th(v) ? "outside" : "inside");
  return /* @__PURE__ */ g("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ g(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": m,
      style: v,
      children: /* @__PURE__ */ L(
        "div",
        {
          className: Ei,
          "data-placement": S,
          style: S === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ g(
              In,
              {
                className: vh,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: b(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && io(m) ? /* @__PURE__ */ g(
              In,
              {
                className: yh,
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
              In,
              {
                className: gh,
                state: c,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: c === "copied" ? "已复制" : c === "failed" ? "复制失败" : w,
                onClick: b(h, l),
                children: /* @__PURE__ */ g(Eh, { state: c })
              }
            ) : null,
            o ? /* @__PURE__ */ g(
              In,
              {
                className: bh,
                state: "idle",
                label: "放大看这一块",
                title: m === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (k) => {
                  k.preventDefault(), k.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ g(il, { size: 13, strokeWidth: 2.2, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function Mh(e, t) {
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
function Rh(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = it(
      Mh(e, a),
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
const Ih = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', xh = 256, nn = /* @__PURE__ */ new Map();
function Ah(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function Pi(e) {
  const t = `${e || ""}`, { text: n, slots: r } = Us(t, { bareLatex: !0 }), o = Ah(n), a = Ll(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = nn.get(t);
  if (!s && (s = js(o, r), nn.set(t, s), nn.size > xh)) {
    const i = nn.keys().next().value;
    i !== void 0 && nn.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function rr(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function ft(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function Nh(e, t) {
  const n = e.typography, r = ft(t) || 1, o = ft(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = rr(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(s, i * r)), l = ft(n == null ? void 0 : n.fit_min_font_size_pt), u = ft(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), p = o ? o * r : c, y = ft(n == null ? void 0 : n.leading_em), h = [
    ft(n == null ? void 0 : n.padding_top_pt) || 0,
    ft(n == null ? void 0 : n.padding_right_pt) || 0,
    ft(n == null ? void 0 : n.padding_bottom_pt) || 0,
    ft(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((m) => m * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || Ih,
    fontSizePx: Math.max(d, Math.min(f, p)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: y ? 1 + y : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (rr(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : rr(e.kind) ? "center" : "justify",
    padding: h,
    exact: !!o
  };
}
function _h(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: a } = r, s = /* @__PURE__ */ new Map(), i = (d) => {
    const f = s.get(d);
    if (f !== void 0) return f;
    const { width: p, height: y } = e(d), h = p <= t + 0.5 && y <= n + 0.5;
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
const Lh = 512, rn = /* @__PURE__ */ new Map();
let Rr = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Rr += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Rr += 1;
}));
function $h(e, t, n, r) {
  return [
    Rr,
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
function co({ item: e, pageScale: t }) {
  const n = A(null), r = U(
    () => Pi(e.translatedText),
    [e.translatedText]
  ), [o, a] = I(r.fallbackHtml), s = U(
    () => Nh(e, t),
    [e, t]
  );
  $(() => {
    let d = !0;
    return a(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && a(f);
    }), () => {
      d = !1;
    };
  }, [r]), Ce(() => {
    const d = n.current;
    if (!d) return;
    const [f, p, y, h] = s.padding, m = Math.max(1, e.rect.width - h - p), b = Math.max(1, e.rect.height - f - y), w = $h(o, m, b, s);
    let v = rn.get(w);
    if (v === void 0 && (v = _h(
      (S) => (d.style.fontSize = `${S}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      m,
      b,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), rn.set(w, v), rn.size > Lh)) {
      const S = rn.keys().next().value;
      S !== void 0 && rn.delete(S);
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
function Ch({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = U(
    () => Rh(e, t, n, r),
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
        co,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const Dh = Jt(Ch);
function Oh({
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
        co,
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
      /* @__PURE__ */ g("span", { className: "reader-edited-badge", style: { left: a.rect.left, top: a.rect.top }, children: "待排版" })
    ] }, a.itemId);
  }) }) : null;
}
const zh = Jt(Oh), Mi = 24, vt = Mi * 2 + 4, ht = 24, Fh = 4, Bh = 6, It = (e) => e.left + e.width, Et = (e) => e.top + e.height;
function cn(e, t) {
  const n = Math.min(It(e), It(t)) - Math.max(e.left, t.left), r = Math.min(Et(e), Et(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const da = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= It(t) && r >= t.top && r <= Et(t);
}, Hh = (e) => e.height > 40 && e.height > e.width * 2.5;
function Uh(e, t, n) {
  if (!t.length || e.height < ht || e.width < n + 8) return null;
  const r = Math.max(...t.map(Et)), o = It(e) - 4 - n;
  for (const a of [r, Et(e) - 2]) {
    const s = Math.max(e.top, a - ht), i = { left: o, top: s, width: n, height: ht };
    if (!t.some((c) => cn(i, c) > 0)) return s - e.top;
  }
  return null;
}
function jh(e, t) {
  const n = [], r = (a) => {
    const s = Mi + Fh, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: It(e), top: i, width: s, height: vt } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: vt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - ht - 3, width: vt, height: ht + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: Et(e), width: vt, height: ht + 3 } }), r(!0);
  const o = Uh(e, t, vt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: It(e) - 4 - vt, top: e.top + o, width: vt, height: ht } }), n;
}
function Wh(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((w) => w.width > 0 && w.height > 0 && !Hh(w)), i = s.filter((w) => da(w, t)), c = s.filter((w) => !da(w, t)), l = n.filter((w) => w !== t && cn(w, t) < t.width * t.height * 0.5), u = jh(t, i).filter(({ box: w, overhang: v }) => {
    const S = v ? Bh : 0;
    return w.left >= -S && It(w) <= r + S && w.top >= 0 && Et(w) <= o;
  }), d = ({ placement: w, tailTop: v }) => v === void 0 ? { placement: w } : { placement: w, tailTop: v }, f = ({ box: w }) => !c.some((v) => cn(w, v) > 0), p = u.filter((w) => w.placement !== "tail"), y = p.find((w) => f(w) && !l.some((v) => cn(w.box, v) > 0));
  if (y) return d(y);
  const h = p.find(f) || u.find((w) => w.placement === "tail" && f(w));
  if (h) return d(h);
  let m = null, b = Number.POSITIVE_INFINITY;
  for (const w of u) {
    const v = c.reduce((S, k) => S + cn(w.box, k), 0);
    v < b && (m = w, b = v);
  }
  return m ? d(m) : { placement: "outside" };
}
function Kh(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - ht - 3 : Et(r);
  return t >= r.left - 4 && t <= r.left + vt + 4 && n >= a && n <= a + ht + 3;
}
const or = (e) => e.left + e.width, ar = (e) => e.top + e.height;
function qh(e, t, n = 3, r = 6) {
  let o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > or(e) || d < e.top || d > ar(e) || (o = Math.min(o, l.left), a = Math.min(a, l.top), s = Math.max(s, or(l)), i = Math.max(i, ar(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, a - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(or(e) + r, s + n) - c.left, c.height = Math.min(ar(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function Vh(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function Jh(e, t, n, r) {
  const [o, a] = I(null);
  return Ce(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? Vh(s) : [], c = Ke(t.highlight.region) === "figure", l = i.length && !c ? qh(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: l, ...Wh({ frame: l, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function Ri(e) {
  return e.isComposing || e.keyCode === 229;
}
function Xh({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = I(null), [i, c] = I(!1), [l, u] = I([]), [d, f] = I(""), [p, y] = I(""), [h, m] = I(!1), [b, w] = I(null), [v, S] = I([]), k = r.drafts, E = r.generation, T = N(async (M, P) => {
    if (e)
      try {
        u(nh(await e.fetchRevisions(M, P)));
      } catch {
        u([]);
      }
  }, [e]);
  $(() => {
    if (s(null), u([]), w(null), S([]), y(""), !e || !t || !n) return;
    let M = !1;
    return c(!0), e.loadItem(t, n).then((P) => {
      if (M) return;
      const x = P == null ? void 0 : P.item;
      if (!x) throw new Error("找不到这一段的译文。");
      const C = `${(P == null ? void 0 : P.item_id) || n}`, { source: O, translated: W } = eh(x);
      s({ readerItemId: n, itemId: C, source: O, current: W }), f(k.get(n) ?? W);
    }).catch((P) => {
      M || w({ tone: "error", message: (P == null ? void 0 : P.message) || "读取这段译文失败。" });
    }).finally(() => {
      M || c(!1);
    }), T(t, n), () => {
      M = !0;
    };
  }, [e, t, n, T]);
  const R = N((M) => {
    f(M), n && k.set(n, M);
  }, [n, k]), _ = N(async (M, P) => {
    if (!e || !a || h) return !1;
    const x = M ?? d;
    if (!x.trim()) return !1;
    m(!0), w(null), S([]);
    try {
      const C = await e.revise(t, a.itemId, {
        translated_text: x,
        source: "user",
        reason: (P ?? p).trim() || "在阅读页手动修改",
        ...E.current != null ? { expected_generation: E.current } : {}
      }), O = Number(C == null ? void 0 : C.generation);
      return Number.isFinite(O) && (E.current = O), k.delete(a.readerItemId), s({ ...a, current: x }), f(x), y(""), (C == null ? void 0 : C.changed) === !1 ? w({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, x), w({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), T(t, a.readerItemId), !0;
    } catch (C) {
      const O = C;
      return (O == null ? void 0 : O.reason) === "generation_mismatch" && (E.current = null), w({ tone: "error", message: (O == null ? void 0 : O.message) || "保存失败，请稍后再试。" }), S(ih(O == null ? void 0 : O.issues)), !1;
    } finally {
      m(!1);
    }
  }, [e, a, h, d, p, t, o, T, k, E]), D = N(() => {
    n && k.delete(n);
  }, [n, k]);
  return {
    loading: i,
    loaded: (a == null ? void 0 : a.readerItemId) === n ? a : null,
    history: l,
    draft: d,
    setDraft: R,
    reason: p,
    setReason: y,
    saving: h,
    status: b,
    issues: v,
    save: _,
    discardDraft: D
  };
}
const Ii = "reader-inline-edit";
function Gh({ text: e }) {
  const [t, n] = I("");
  return $(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = Pi(e);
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
function Yh({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var D;
  const s = e.itemId, i = Xh({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = I(!1), [u, d] = I(!1), f = A(null), p = fh(e.rect, t), y = U(() => lh(o), [o]), h = y.indexOf(s), { loaded: m } = i, b = i.saving || i.loading, w = n.blockedReason, v = !m || i.draft === m.current, { close: S, select: k } = n, E = N((M) => {
    const P = y[h + M];
    P && (k(P), a == null || a(P));
  }, [y, h, k, a]), T = N(() => {
    i.discardDraft(), S();
  }, [i, S]), R = N(async (M, P) => {
    await i.save(M, P) && S();
  }, [i, S]);
  $(() => {
    const M = (P) => {
      !P.altKey || P.key !== "ArrowUp" && P.key !== "ArrowDown" || (P.preventDefault(), E(P.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", M), () => window.removeEventListener("keydown", M);
  }, [E]), Ce(() => {
    const M = f.current;
    if (!M) return;
    M.style.height = "auto";
    const P = p.mode === "inline" ? p.minHeight : 0;
    M.style.height = `${Math.max(P, M.scrollHeight + 2)}px`;
  }, [i.draft, m, p.mode, p.mode === "inline" ? p.minHeight : 0]);
  const _ = p.mode === "inline" ? { left: p.left, top: p.top, width: p.width } : { left: p.left, width: p.width, top: p.top, bottom: p.bottom };
  return /* @__PURE__ */ L(Te, { children: [
    p.mode === "popout" ? /* @__PURE__ */ g("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ L(
      "div",
      {
        className: `${Ii} is-${p.mode}`,
        style: _,
        role: "group",
        "aria-label": `改第 ${((D = n.target) == null ? void 0 : D.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
        "data-inline-edit-mode": p.mode,
        onPointerDown: (M) => M.stopPropagation(),
        children: [
          r && (m != null && m.source) ? /* @__PURE__ */ g(
            V,
            {
              className: `reader-inline-edit-source${c ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: c ? "收起原文" : "展开原文",
              onClick: () => l((M) => !M),
              children: m.source
            }
          ) : null,
          w ? /* @__PURE__ */ g("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: w }) : null,
          i.loading ? /* @__PURE__ */ g("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          m ? /* @__PURE__ */ g(
            Hs,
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
                M.key === "Enter" && (M.metaKey || M.ctrlKey) ? (M.preventDefault(), v || R()) : M.key === "Escape" && (M.preventDefault(), T());
              }
            }
          ) : null,
          m ? /* @__PURE__ */ g(Gh, { text: i.draft }) : null,
          /* @__PURE__ */ L("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ g(Mt, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: h <= 0, onClick: () => E(-1), children: /* @__PURE__ */ g(cl, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ g(Mt, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: h < 0 || h >= y.length - 1, onClick: () => E(1), children: /* @__PURE__ */ g(Hn, { size: 14, "aria-hidden": !0 }) }),
            /* @__PURE__ */ g(
              Zr,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: b || !!w || !m,
                onChange: (M) => i.setReason(M.target.value),
                onKeyDown: (M) => {
                  Ri(M.nativeEvent) || (M.key === "Enter" ? (M.preventDefault(), v || R()) : M.key === "Escape" && (M.preventDefault(), T()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ L(
              V,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((M) => !M),
                children: [
                  /* @__PURE__ */ g(ll, { size: 13, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ g(V, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: T, children: "取消" }),
            /* @__PURE__ */ g(
              V,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: b || !!w || v || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  R();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ g("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ g("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((M) => /* @__PURE__ */ g("li", { children: M }, M)) }) : null,
          u && m && i.history.length ? /* @__PURE__ */ g("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((M, P) => {
            const x = M.text === m.current, C = [rh(M.ts), M.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ L("li", { "data-block-edit-history": M.label, "data-current": x ? "true" : void 0, children: [
              /* @__PURE__ */ L("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ L("span", { children: [
                  C,
                  x ? "（现在用的）" : "",
                  M.reason ? ` · ${M.reason}` : ""
                ] }),
                x ? null : /* @__PURE__ */ g(
                  V,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: b || !!w,
                    onClick: () => {
                      R(M.text, `回到「${C.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ g("p", { className: "reader-inline-edit-history-text", children: M.text })
            ] }, `${M.ts}:${P}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const fa = 6e3;
function xi(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function Ai(e, t, n, r) {
  const o = e.width * t.width, a = e.height * t.height;
  let s = n * r / Math.max(1, o);
  const i = Math.max(o, a) * s;
  return i > fa && (s *= fa / i), {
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
  const s = A(null), [i, c] = I({ status: "loading", cssHeight: 0 }), l = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return $(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const p = f.getViewport({ scale: 1 }), y = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), h = Ai(n, p, r, y), m = s.current, b = m == null ? void 0 : m.getContext("2d");
        if (!m || !b) return;
        m.width = h.canvasWidth, m.height = h.canvasHeight, c({ status: "loading", cssHeight: h.cssHeight });
        const w = f.getViewport({ scale: h.scale, offsetX: h.offsetX, offsetY: h.offsetY }), v = f.render({ canvasContext: b, viewport: w });
        d = v, await v.promise, u || c({ status: "ready", cssHeight: h.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && c((p) => ({ status: "error", cssHeight: p.cssHeight }));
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
const Zh = 1600, Xn = { left: 0, top: 0, width: 1, height: 1 };
function Ni(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function Qh(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || c - i < 0.02 ? null : { left: a, top: i, width: s - a, height: c - i };
}
async function em(e, t, n = Xn, r = Zh) {
  const o = await e.getPage(t), a = Ai(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, Ni(s);
}
async function tm(e, t = Xn) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), Ni(s);
}
function nm(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function _i(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const on = /* @__PURE__ */ new Map(), rm = 512;
function ha(e) {
  let t = on.get(e);
  if (!t && (t = $l(e, !1).then(_i), on.set(e, t), on.size > rm)) {
    const n = on.keys().next().value;
    n !== void 0 && on.delete(n);
  }
  return t;
}
function om(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const ma = "rgb(40, 110, 215)", am = 70, sm = 1400, im = 520, cm = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function lm(e) {
  if (cm() || typeof e.animate != "function") return;
  const t = om(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: ma }, { color: ma, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function um(e, t, n) {
  return !t || !n ? ha(e) : n(t).then((r) => _i(r) ?? ha(e));
}
function dm({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = U(() => {
    const m = /* @__PURE__ */ new Map(), b = [...e.blocks, ...e.tables.flatMap((w) => w.blocks)];
    for (const w of b) for (const v of w.lines) for (const S of v.items) "tex" in S && m.set(S.tex, S.svg);
    return [...m];
  }, [e]), [d, f] = I(() => /* @__PURE__ */ new Map());
  $(() => {
    let m = !0;
    return Promise.all(u.map(async ([b, w]) => [b, await um(b, w, s)])).then((b) => {
      m && f(new Map(b));
    }), () => {
      m = !1;
    };
  }, [u, s]);
  const p = Date.now() - o < 1500, y = A(null);
  $(() => {
    const m = y.current;
    if (!a || !m || typeof IntersectionObserver > "u") return;
    const b = [...m.querySelectorAll(".reader-layout-block")];
    for (const S of b) S.removeAttribute("data-risen");
    const w = /* @__PURE__ */ new Set(), v = new IntersectionObserver((S) => {
      for (const k of S) {
        if (!k.isIntersecting) continue;
        const E = k.target;
        E.setAttribute("data-risen", "run"), v.unobserve(E);
        const T = E.querySelectorAll(".reader-layout-line").length, R = setTimeout(() => {
          w.delete(R), E.setAttribute("data-risen", "done");
        }, Math.min(T * am, sm) + im + 100);
        w.add(R);
      }
    }, { threshold: 0.2 });
    for (const S of b) v.observe(S);
    return () => {
      v.disconnect();
      for (const S of w) clearTimeout(S);
    };
  }, [a, e]);
  const h = (m) => {
    var b;
    `${((b = globalThis.getSelection) == null ? void 0 : b.call(globalThis)) || ""}`.trim() || lm(m.currentTarget);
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
        e.erase.map((m, b) => /* @__PURE__ */ g("rect", { x: m.rect[0], y: m.rect[1], width: m.rect[2] - m.rect[0], height: m.rect[3] - m.rect[1], fill: Qt(m.fill) }, `erase:${b}`)),
        e.covers.map((m, b) => /* @__PURE__ */ g(
          "rect",
          {
            x: m.rect[0],
            y: m.rect[1],
            width: m.rect[2] - m.rect[0],
            height: m.rect[3] - m.rect[1],
            fill: Qt(m.fill)
          },
          `${m.block}:${b}`
        )),
        e.tables.flatMap((m) => [
          ...(m.cover ? [m.cover] : []).map((b) => /* @__PURE__ */ g("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: Qt(b.fill) }, `${m.id}:cover`)),
          ...m.rules.map((b, w) => /* @__PURE__ */ g("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: Qt(b.fill) }, `${m.id}:rule:${w}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((m) => m.blocks)].map((m, b) => {
          const w = Qt(m.color);
          return /* @__PURE__ */ g(
            "g",
            {
              className: `reader-layout-block${p ? " is-arriving" : ""}`,
              "data-html-block": m.id,
              fill: w,
              fontSize: m.fontSize,
              fontWeight: m.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": b, color: w },
              children: m.lines.map((v, S) => /* @__PURE__ */ L("g", { className: "reader-layout-line", style: { "--l": S }, children: [
                c ? fm(v, c).map(([k, E], T) => /* @__PURE__ */ g(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: k,
                    y: v.baseline - m.fontSize * 0.9,
                    width: E - k,
                    height: m.fontSize * 1.2,
                    rx: m.fontSize * 0.15
                  },
                  `find:${T}`
                )) : null,
                v.items.map((k, E) => {
                  const T = `${S}:${E}`;
                  if ("tex" in k) {
                    const R = d.get(k.tex);
                    if (!R) return null;
                    const _ = vu(k, v.baseline, m.fontSize);
                    return /* @__PURE__ */ g(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: k.x,
                        y: _.y,
                        width: _.width,
                        height: _.height,
                        viewBox: R.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": k.tex,
                        "data-baseline": v.baseline,
                        onClick: h,
                        dangerouslySetInnerHTML: { __html: R.inner }
                      },
                      T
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
                    T
                  );
                }),
                l ? hm(v, l).map(({ mark: k, x0: E, x1: T }, R) => /* @__PURE__ */ L(
                  "g",
                  {
                    className: k.className,
                    ...k.attrs ?? {},
                    children: [
                      /* @__PURE__ */ g("rect", { className: "reader-layout-mark-hit", x: E, y: v.baseline - m.fontSize * 0.9, width: T - E, height: m.fontSize * 1.2 }),
                      /* @__PURE__ */ g("line", { className: "reader-layout-mark-line", x1: E, x2: T, y1: v.baseline + m.fontSize * 0.18, y2: v.baseline + m.fontSize * 0.18 })
                    ]
                  },
                  `mark:${R}`
                )) : null
              ] }, S))
            },
            `${m.id}:${o}:${a ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function fm(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = lo(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(Li(e, s, s + n.length));
  return a;
}
function lo(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function Li(e, t, n) {
  const { starts: r } = lo(e), o = (s) => {
    const i = e.items[s + 1], c = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, a = (s) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= s && (i = c);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function hm(e, t) {
  if (!e.items.length) return [];
  const { text: n } = lo(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = Li(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function uo({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var v;
  const [d, f] = I(null), p = e.pages.has(t);
  $(() => {
    if (!p) return;
    let S = !0;
    return e.loadPage(t).then((k) => {
      S && f({ source: e, page: t, data: k });
    }), () => {
      S = !1;
    };
  }, [e, t, p]);
  const y = U(() => new Map(e.fonts.flatMap((S) => S.key ? [[S.key, S.family]] : [])), [e]), h = U(() => (S) => e.loadMath(S), [e]);
  if (!p) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ g("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const b = d.data;
  if (!b) return null;
  const w = ((v = e.background) == null ? void 0 : v.pageFor(t)) ?? null;
  return /* @__PURE__ */ L(Te, { children: [
    i && w ? /* @__PURE__ */ g(En, { pdf: i, page: w, region: Xn, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ g(
      dm,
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
const $i = Xt(null), Ci = Xt(null);
function mm({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ g($i.Provider, { value: e, children: /* @__PURE__ */ g(Ci.Provider, { value: t, children: n }) });
}
function ct() {
  return Tt($i);
}
function Gn() {
  return Tt(Ci);
}
const Di = 1.414;
function pm({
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
  hoveredRegionId: p,
  onHoverRegion: y,
  liveTranslationLayout: h,
  liveTranslationPage: m,
  showLiveTranslation: b = r === "source",
  liveTranslationMissing: w = !1
}) {
  var ve, de;
  const v = ct(), S = v == null ? void 0 : v.revisedBlocks, k = v == null ? void 0 : v.blockEdit, E = k == null ? void 0 : k.pendingEdits, T = v == null ? void 0 : v.editBlock, R = (v == null ? void 0 : v.findTerm) || "", _ = r === "translated" ? "translated" : v != null && v.compareVersion ? "compare" : "source", D = r === "translated" ? (v == null ? void 0 : v.translatedLayout) ?? null : null, M = !!(D != null && D.source.pages.has(e)), P = v == null ? void 0 : v.textMarks, x = U(
    () => P ? ({ str: H }) => Yf(H, P(H), R) : R ? ({ str: H }) => sn(H, R) : void 0,
    [R, P]
  ), C = A(c ?? Di), [O, W] = I(C.current);
  $(() => {
    c != null && Math.abs(c - C.current) >= 1e-3 && (C.current = c, W(c));
  }, [c]);
  const ne = A(u);
  ne.current = u;
  const G = A(null), Z = A((H) => {
    var oe;
    G.current = H, (oe = ne.current) == null || oe.call(ne, H);
  }).current, fe = A(null), le = A(`${t}@${n}`);
  Ce(() => {
    const H = `${t}@${n}`;
    le.current !== H && (le.current = H, o && ym(G.current, fe.current));
  }, [o, n, t]), $(() => {
    o || sr(fe.current);
  }, [o]), $(() => () => sr(fe.current), []);
  const q = Math.max(120, Math.floor(t * O)), be = Math.max(q, Math.ceil(s || 0)), re = it(d, t, q), ee = U(
    () => mh(f, t, q),
    [q, f, t]
  ), [te, Pe] = I(null), se = typeof y == "function", ie = se ? p ?? null : te, ae = (H) => {
    se ? H !== (p ?? null) && (y == null || y(H)) : Pe((oe) => oe === H ? oe : H);
  }, F = U(
    () => ee.find((H) => H.itemId === ie) || null,
    [ie, ee]
  ), J = r === "translated" && ((ve = k == null ? void 0 : k.target) == null ? void 0 : ve.itemId) || "", X = U(
    () => J && ee.find((H) => H.itemId === J) || null,
    [J, ee]
  ), ue = Jh(G, o ? F : null, ee, t), we = (H) => {
    var Ae, Ue, je, qe;
    if (H.pointerType === "touch") return;
    if (v != null && v.pointerTaken) {
      ae(null);
      return;
    }
    if (H.buttons !== 0) {
      ae(null);
      return;
    }
    if ((Ue = (Ae = H.target) == null ? void 0 : Ae.closest) != null && Ue.call(Ae, `.${Ei}`) || (qe = (je = H.target) == null ? void 0 : je.closest) != null && qe.call(je, `.${Ii}`)) return;
    const oe = H.currentTarget.getBoundingClientRect(), ge = H.clientX - oe.left, Le = H.clientY - oe.top;
    if (Kh(ue, ge, Le)) return;
    const De = ua(ee, ge, Le);
    ae((De == null ? void 0 : De.itemId) || null);
  }, pe = (H) => {
    if (H.pointerType === "mouse") return;
    const oe = H.currentTarget.getBoundingClientRect(), ge = ua(
      ee,
      H.clientX - oe.left,
      H.clientY - oe.top
    );
    ae((ge == null ? void 0 : ge.itemId) || null);
  }, ce = (H) => {
    !Number.isFinite(H) || H <= 0 || Math.abs(C.current - H) < 1e-3 || (C.current = H, W(H), l == null || l(e, H));
  };
  return /* @__PURE__ */ L(
    "div",
    {
      ref: Z,
      [Ie]: e,
      [Ee]: r,
      [Jn]: q,
      className: ro,
      onPointerMoveCapture: we,
      onPointerDown: pe,
      onDoubleClick: (H) => {
        const oe = v == null ? void 0 : v.zoomBlock;
        !oe || v != null && v.pointerTaken || !F || Ke(F.highlight.region) === "figure" && (H.preventDefault(), oe(F.itemId));
      },
      onPointerLeave: (H) => {
        H.pointerType === "mouse" && ae(null);
      },
      style: {
        width: t,
        height: be,
        minHeight: be
      },
      children: [
        o ? /* @__PURE__ */ g(
          Kc,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !M,
            customTextRenderer: x,
            renderAnnotationLayer: !1,
            className: ri,
            loading: /* @__PURE__ */ g(
              "div",
              {
                className: jn,
                style: { width: t, height: q }
              }
            ),
            onLoadSuccess: (H) => {
              try {
                const oe = H.getViewport({ scale: 1 });
                if (oe.width > 0) {
                  const ge = oe.height / oe.width;
                  ce(ge);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              sr(fe.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ g(
          "div",
          {
            className: jn,
            style: { width: t, height: q },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ g("div", { ref: fe, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        re ? /* @__PURE__ */ g(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: re,
            "aria-hidden": "true"
          }
        ) : null,
        o && a && b ? /* @__PURE__ */ g(
          Dh,
          {
            layoutPage: h,
            pageState: m,
            width: t,
            height: q
          }
        ) : null,
        o && b && w ? /* @__PURE__ */ g("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (E != null && E.size) ? /* @__PURE__ */ g(zh, { targets: ee, edits: E, width: t, excludeId: X == null ? void 0 : X.itemId }) : null,
        o && X && k ? /* @__PURE__ */ g(
          Yh,
          {
            target: X,
            page: { width: t, height: q },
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
          uo,
          {
            source: D.source,
            page: e,
            width: t,
            height: q,
            fontFamily: D.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: R,
            textMarks: P,
            coverWhileLoading: !0
          }
        ) : null,
        (de = v == null ? void 0 : v.pageLayers) == null ? void 0 : de.map((H) => /* @__PURE__ */ g(Vn, { children: H.render({ page: e, width: t, height: q, pane: _, active: o }) }, H.id)),
        /* @__PURE__ */ g(
          Ph,
          {
            target: o && !(v != null && v.pointerTaken) && (F == null ? void 0 : F.itemId) !== (X == null ? void 0 : X.itemId) ? F : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: F && (S == null ? void 0 : S.get(F.itemId)) || 0,
            onEdit: T,
            onZoom: v == null ? void 0 : v.zoomBlock,
            frameRect: ue == null ? void 0 : ue.rect,
            placement: ue == null ? void 0 : ue.placement,
            tailTop: ue == null ? void 0 : ue.tailTop
          }
        )
      ]
    }
  );
}
const gm = Jt(pm);
function ym(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function sr(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const ir = 5, bm = "120% 0px", vm = 120, wm = "25% 0px";
let pa = 1;
const ga = /* @__PURE__ */ new WeakMap();
function Sm(e) {
  if (!e) return 0;
  const t = ga.get(e);
  if (t) return t;
  const n = pa;
  return pa += 1, ga.set(e, n), n;
}
function km() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const Tm = jc(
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
    onOutline: p,
    onDocument: y,
    onMissingPart: h,
    onLoadError: m,
    onNumPagesChange: b,
    activeRegion: w = null,
    regions: v = [],
    readerMetadata: S = null,
    hoveredRegionId: k = null,
    onHoverRegion: E,
    liveTranslation: T,
    showLiveTranslation: R = t === "source",
    liveTranslationPendingLabel: _ = "",
    paneAction: D
  }, M) {
    Js();
    const { file: P, loading: x, error: C } = Ql(n, r), O = `${n}\0${Sm(P)}`, W = A(O);
    W.current = O;
    const [ne, G] = I(null), Z = U(() => {
      const z = Vl(P);
      if (!z) return null;
      if ("ranged" in z) {
        const j = Vs(z.ranged, {
          onFailure: () => G({ identity: O, retry: j.retry })
        });
        return { range: j };
      }
      return z;
    }, [P, n]), fe = (ne == null ? void 0 : ne.identity) === O ? ne : null, [le, q] = I(0), be = le > 0;
    $(() => {
      if (!(!fe || !h))
        return h(t, { opened: be, retry: () => {
          G(null), fe.retry();
        } }), () => h(t, null);
    }, [fe, h, be, t]);
    const [re, ee] = I(""), [te, Pe] = I(null), [se, ie] = I(480), ae = A(null), F = A(0), J = U(() => km(), []), X = U(() => ({
      cMapUrl: qt().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: qt().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: qs,
      disableAutoFetch: !0
    }), []);
    Wr(M, () => te, [te]), $(() => {
      const z = (Y) => {
        F.current = Y, ie(Y);
      }, j = (Y) => {
        const ye = Qu(Y, F.current);
        if (ye !== "ignore") {
          if (ae.current && clearTimeout(ae.current), ye === "immediate") {
            z(Y);
            return;
          }
          ae.current = setTimeout(() => z(Y), ci);
        }
      }, K = !!(c && c >= 80);
      j(K ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const me = !K && i && typeof ResizeObserver < "u" ? new ResizeObserver((Y) => {
        var ye, xe;
        j(((xe = (ye = Y[0]) == null ? void 0 : ye.contentRect) == null ? void 0 : xe.width) ?? i.clientWidth);
      }) : null;
      return me && i && me.observe(i), () => {
        me == null || me.disconnect(), ae.current && clearTimeout(ae.current);
      };
    }, [c, i, a]);
    const ue = U(
      () => Gu(se, o),
      [se, o]
    ), [we, pe] = I(() => /* @__PURE__ */ new Map()), [ce, ve] = I(() => /* @__PURE__ */ new Set()), [de, H] = I(() => /* @__PURE__ */ new Set()), oe = A(/* @__PURE__ */ new Map()), ge = A(null), Le = A(null), [De, Ae] = I(() => /* @__PURE__ */ new Set()), Ue = A(/* @__PURE__ */ new Map()), je = N((z, j) => {
      pe((K) => {
        if (K.get(z) === j) return K;
        const Q = new Map(K);
        return Q.set(z, j), Q;
      });
    }, []), qe = N((z, j) => {
      const K = oe.current, Q = K.get(z), me = [ge.current, Le.current];
      if (Q)
        for (const Y of me)
          try {
            Y == null || Y.unobserve(Q);
          } catch {
          }
      if (j) {
        K.set(z, j);
        for (const Y of me)
          try {
            Y == null || Y.observe(j);
          } catch {
          }
      } else
        K.delete(z);
    }, []), tt = A(/* @__PURE__ */ new Map()), Xe = N((z) => {
      const j = tt.current;
      let K = j.get(z);
      return K || (K = (Q) => qe(z, Q), j.set(z, K)), K;
    }, [qe]);
    $(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = Ue.current, j = new IntersectionObserver(
        (K) => {
          const Q = [], me = [];
          for (const Y of K) {
            const ye = Y.target, xe = Kn(ye);
            Number.isFinite(xe) && (Y.isIntersecting ? Q : me).push(xe);
          }
          if ((Q.length || me.length) && ve((Y) => {
            let ye = null;
            for (const xe of Q)
              Y.has(xe) || (ye = ye || new Set(Y), ye.add(xe));
            for (const xe of me)
              Y.has(xe) && (ye = ye || new Set(Y), ye.delete(xe));
            return ye || Y;
          }), Q.length) {
            for (const Y of Q) {
              const ye = z.get(Y);
              ye && (clearTimeout(ye), z.delete(Y));
            }
            H((Y) => {
              let ye = null;
              for (const xe of Q)
                Y.has(xe) || (ye = ye || new Set(Y), ye.add(xe));
              return ye || Y;
            });
          }
          for (const Y of me)
            z.has(Y) || z.set(Y, setTimeout(() => {
              z.delete(Y), H((ye) => {
                if (!ye.has(Y)) return ye;
                const xe = new Set(ye);
                return xe.delete(Y), xe;
              });
            }, vm));
        },
        { root: i, rootMargin: bm, threshold: 0 }
      );
      ge.current = j;
      for (const K of oe.current.values())
        try {
          j.observe(K);
        } catch {
        }
      return () => {
        j.disconnect(), ge.current === j && (ge.current = null);
        for (const K of z.values()) clearTimeout(K);
        z.clear();
      };
    }, [i]), $(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = new IntersectionObserver(
        (j) => {
          Ae((K) => {
            let Q = null;
            for (const me of j) {
              const Y = Kn(me.target);
              !Number.isFinite(Y) || me.isIntersecting === K.has(Y) || (Q = Q || new Set(K), me.isIntersecting ? Q.add(Y) : Q.delete(Y));
            }
            return Q || K;
          });
        },
        { root: i, rootMargin: wm, threshold: 0 }
      );
      Le.current = z;
      for (const j of oe.current.values())
        try {
          z.observe(j);
        } catch {
        }
      return () => {
        z.disconnect(), Le.current === z && (Le.current = null);
      };
    }, [i]);
    const nt = !!i && typeof IntersectionObserver < "u";
    Ce(() => {
      q(0), ee(""), ve(/* @__PURE__ */ new Set()), H(/* @__PURE__ */ new Set()), pe(/* @__PURE__ */ new Map()), oe.current.clear();
      const z = Ue.current;
      for (const j of z.values()) clearTimeout(j);
      z.clear(), b == null || b(0, t);
    }, [O, b, t]);
    const Ge = N(
      (z) => {
        if (W.current !== O) return;
        const j = z.numPages;
        q(j), ee(""), b == null || b(j, t), f == null || f({ numPages: j, pane: t }), y && typeof z.getPage == "function" && y(z, t), p && typeof z.getOutline == "function" && Of(z).then((K) => {
          W.current === O && p(K, t);
        }, () => {
        });
      },
      [O, f, p, y, b, t]
    ), lt = N(
      (z) => {
        if (W.current !== O) return;
        const j = (z == null ? void 0 : z.message) || "PDF 解析失败";
        ee(j), q(0), b == null || b(0, t), m == null || m(z, t);
      },
      [O, m, b, t]
    ), Ne = U(
      () => le > 0 ? Array.from({ length: le }, (z, j) => j + 1) : [],
      [le]
    );
    $(() => {
      typeof IntersectionObserver < "u" || H(new Set(Ne));
    }, [Ne]);
    const Oe = U(
      () => st(w, S, t),
      [w, S, t]
    ), ze = U(() => {
      const z = /* @__PURE__ */ new Map();
      for (const j of v) {
        const K = st(j, S, t);
        if (!K) continue;
        const Q = z.get(K.box.page) || [];
        Q.push(K), z.set(K.box.page, Q);
      }
      return z;
    }, [t, S, v]), We = U(() => {
      const z = /* @__PURE__ */ new Set();
      if (!k) return z;
      for (const [j, K] of ze)
        K.some((Q) => Q.itemId === k) && z.add(j);
      return z;
    }, [k, ze]), Se = U(() => {
      if (le === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Ne);
      if (ce.size === 0) {
        const Q = Math.min(le, ir * 2 + 1);
        return new Set(Array.from({ length: Q }, (me, Y) => Y + 1));
      }
      const j = /* @__PURE__ */ new Set(), K = l === "off" ? ir : ir * 2;
      for (const Q of ce)
        for (let me = -K; me <= K; me++) {
          const Y = Q + me;
          Y >= 1 && Y <= le && j.add(Y);
        }
      return j;
    }, [le, Ne, i, a, ce, l]), Dt = !n || !!C || !!re, B = n && (C || re) || s;
    return /* @__PURE__ */ L(
      "section",
      {
        ref: Pe,
        className: `reader-panel ${kn}${a ? "" : " is-hidden"}`,
        [Ee]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (T == null ? void 0 : T.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          D ? /* @__PURE__ */ g("div", { className: "reader-react-pdf-pane-action", children: D }) : null,
          _ ? /* @__PURE__ */ L("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ g("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ g("span", { children: _ })
          ] }) : null,
          Dt && !x ? /* @__PURE__ */ g("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: B }) : null,
          x ? /* @__PURE__ */ g("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          Z && !C ? /* @__PURE__ */ g(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${ue}px` },
              children: /* @__PURE__ */ g(
                qc,
                {
                  file: Z,
                  loading: null,
                  error: null,
                  options: X,
                  onLoadSuccess: Ge,
                  onLoadError: lt,
                  className: "reader-react-pdf-document",
                  children: Ne.map((z) => {
                    if (Se.has(z))
                      return /* @__PURE__ */ g(
                        gm,
                        {
                          pane: t,
                          pageNumber: z,
                          width: ue,
                          devicePixelRatio: J,
                          active: de.has(z),
                          textLayer: !nt || De.has(z),
                          syncedMinHeight: (u == null ? void 0 : u.get(z)) || 0,
                          onMetrics: d,
                          cachedAspect: we.get(z),
                          onAspectChange: je,
                          sentinelRef: Xe(z),
                          regionHighlight: (Oe == null ? void 0 : Oe.box.page) === z ? Oe : null,
                          regionTargets: ze.get(z),
                          hoveredRegionId: k && We.has(z) ? k : null,
                          onHoverRegion: E,
                          liveTranslationLayout: T == null ? void 0 : T.layoutByPage.get(z - 1),
                          liveTranslationPage: T == null ? void 0 : T.pagesByPage.get(z - 1),
                          showLiveTranslation: R,
                          liveTranslationMissing: cf(T, z - 1)
                        },
                        `${t}-${z}`
                      );
                    const K = we.get(z) ?? Di, Q = Math.max(120, Math.floor(ue * K)), me = Math.max(Q, Math.ceil((u == null ? void 0 : u.get(z)) || 0));
                    return /* @__PURE__ */ g(
                      "div",
                      {
                        ref: Xe(z),
                        [Ie]: z,
                        [Ee]: t,
                        [Jn]: Q,
                        className: `${ro} is-placeholder`,
                        style: {
                          width: ue,
                          height: me,
                          minHeight: me
                        },
                        children: /* @__PURE__ */ g(
                          "div",
                          {
                            className: jn,
                            style: { width: ue, height: Q },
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
), ya = Jt(Tm), Em = 2e3, Pm = 6, Mm = 500, ba = "reader-react-resizing";
function Rm(e, t) {
  const n = A(null), r = A(null);
  Ce(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const S = Im(e), k = jt(e, S);
      if (!k) return;
      s = { pane: S, progress: k, started: performance.now() };
    }
    const { pane: i, progress: c, started: l } = s;
    let u = 0, d = null, f = e.scrollHeight, p = f, y = 0, h = l;
    const m = /* @__PURE__ */ new WeakMap(), b = typeof ResizeObserver > "u" ? null : new ResizeObserver((S) => {
      let k = !1;
      for (const E of S) {
        const T = Math.round(E.contentRect.height);
        m.has(E.target) && m.get(E.target) !== T && (k = !0), m.set(E.target, T);
      }
      k && Rt(e, c, "auto", i);
    }), w = () => {
      var S;
      d && clearTimeout(d), cancelAnimationFrame(u), b == null || b.disconnect(), e.classList.remove(ba);
      for (const k of va) e.removeEventListener(k, w);
      ((S = r.current) == null ? void 0 : S.stop) === w && (r.current = null);
    }, v = () => {
      Rt(e, c, "auto", i);
      const S = e.scrollHeight;
      y = S === p ? y + 1 : 0, p = S;
      const k = performance.now() - h;
      y >= Pm && (S !== f || k > Mm) || k > Em ? w() : u = requestAnimationFrame(v);
    };
    for (const S of va) e.addEventListener(S, w, { passive: !0 });
    for (const S of Array.from(e.children)) b == null || b.observe(S);
    e.classList.add(ba), r.current = { ...s, stop: w }, d = setTimeout(() => {
      d = null, h = performance.now(), f = e.scrollHeight, p = f, y = 0, u = requestAnimationFrame(v);
    }, ci);
  }, [e, t]), $(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function Im(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Ie}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Ee) || null;
  }
  return null;
}
const va = ["wheel", "touchstart", "keydown", "pointerdown"];
function xm(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function Am(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(kn)) && ((n = e.hasAttribute) != null && n.call(e, Ee)));
}
function Nm(e, t) {
  $(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!Am(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${kn}[${Ee}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const c = xm(a, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function _m(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: c * l };
}
function Lm(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const wa = 12;
function fo(e) {
  return Array.from(e.querySelectorAll(`.${kn}[${Ee}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function $m(e) {
  const t = e.getBoundingClientRect();
  return fo(e).map((n) => {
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
function Cm(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function Dm(e, t) {
  return e ? fo(e).find((n) => n.getAttribute(Ee) === t) ?? null : null;
}
function Om({ shellEl: e }) {
  const [t, n] = I([]), r = A(0), o = N(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = $m(e);
      n((i) => Cm(i, s) ? i : s);
    }));
  }, [e]);
  $(() => {
    if (!e) return;
    o();
    const s = e.ownerDocument.defaultView;
    e.addEventListener("scroll", o, { capture: !0, passive: !0 });
    const i = s && typeof s.ResizeObserver < "u" ? new s.ResizeObserver(o) : null, c = () => {
      if (i) {
        i.disconnect(), i.observe(e);
        for (const d of fo(e))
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
  return a.length ? /* @__PURE__ */ g("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ g(zm, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function zm({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - wa * 2), r = _m(e, n), o = A(null);
  if (!r) return null;
  const a = (f) => {
    const p = Dm(t, e.pane);
    p && (p.scrollLeft = f);
  }, s = (f) => {
    var p, y;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (y = (p = f.currentTarget).setPointerCapture) == null || y.call(p, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const p = o.current;
    !p || p.pointerId !== f.pointerId || a(p.startScroll + Lm(e, n, r.size, f.clientX - p.startX));
  }, c = (f) => {
    var p, y, h;
    ((p = o.current) == null ? void 0 : p.pointerId) === f.pointerId && (o.current = null, (h = (y = f.currentTarget).releasePointerCapture) == null || h.call(y, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const p = f.currentTarget.getBoundingClientRect(), y = f.clientX - p.left, h = e.width * 0.8;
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
      style: { left: e.left + wa, width: n },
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
function Oi(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Fm(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function Bm({ compare: e, onDone: t }) {
  return /* @__PURE__ */ L("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ g("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ g("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var s;
      const r = n.versionId === e.readingVersionId, o = ((s = e.compared) == null ? void 0 : s.versionId) === n.versionId, a = e.loading === n.versionId;
      return /* @__PURE__ */ g("li", { children: /* @__PURE__ */ L(
        V,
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
            /* @__PURE__ */ g("span", { className: "reader-version-compare-time", children: Oi(n.createdAt) }),
            r ? /* @__PURE__ */ g("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ g(Vr, { size: 14, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ g(ul, { size: 14, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ g("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ L("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ L(
        V,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ g(As, { size: 13, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ L(
        V,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ g(dl, { size: 13, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function Sa({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = Fm(t), a = [e === "compare" ? "对比" : "正在读", r, Oi(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ L("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ g("em", { children: "RetainPDF" }),
    /* @__PURE__ */ g("strong", { children: o }),
    /* @__PURE__ */ g("span", { children: a })
  ] });
}
function Hm({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = I({ source: null, translated: null });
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
    r.source ? /* @__PURE__ */ g("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ g(Sa, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ g("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ g(Sa, { role: "reading", ...n }) }) : null
  ] });
}
const Um = () => () => {
}, ka = () => null;
function jm({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function Wm(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function Km(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function qm(e) {
  const t = ct(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: a,
    paneComposition: s
  } = e, i = (s == null ? void 0 : s.visibleMode) ?? e.mode ?? "compare", c = (s == null ? void 0 : s.compareMode) ?? e.compareMode ?? i === "compare", l = (s == null ? void 0 : s.showSource) ?? e.showSource ?? !0, u = (s == null ? void 0 : s.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (s == null ? void 0 : s.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), p = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, y = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Tn, h = c ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", m = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, b = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), w = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, v = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, S = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, k = (t == null ? void 0 : t.compareVersion) ?? null, E = (k == null ? void 0 : k.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", T = (t == null ? void 0 : t.translatedLayout) ?? null, R = T ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", _ = k ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, D = T ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, M = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), P = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), x = t == null ? void 0 : t.onPdfOutline, C = t == null ? void 0 : t.onPdfDocument, O = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), W = e.regions ?? (t == null ? void 0 : t.regions) ?? [], ne = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), G = (t == null ? void 0 : t.regionHover) ?? null, [Z, fe] = I(null), le = _t(
    G ? G.subscribe : Um,
    G ? () => G.get().itemId : ka,
    G ? () => G.get().itemId : ka
  ), q = G ? le : Z, be = N((F) => {
    G ? G.set(F, "pdf") : fe(F);
  }, [G]), re = jm({
    mode: i,
    compareMode: c,
    showSource: l,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), te = Number.isFinite(m) && m > 0 ? Wm(
    m,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !re.compareMode && h === "off",
    typeof document > "u" ? m * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  Rm(p, te), Nm(p, re.compareMode);
  const [Pe, se] = I({}), ie = N((F, J) => {
    se((X) => ({ ...X, [F]: J }));
  }, []), ae = [re.showSource && Pe.source, re.showTranslated && Pe.translated].filter((F) => !!F);
  return /* @__PURE__ */ L(Te, { children: [
    /* @__PURE__ */ L(
      "div",
      {
        ref: f,
        className: ni,
        "data-reader-region-count": W.length,
        "data-reader-structured-region-count": W.filter(Is).length,
        "data-reader-metadata-ready": ne ? "true" : "false",
        children: [
          /* @__PURE__ */ L(
            "main",
            {
              className: `${ti} reader-mode-${re.mode}`,
              "data-reader-mode": re.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                w ? /* @__PURE__ */ g(
                  ya,
                  {
                    pane: "source",
                    url: E,
                    preloadedFile: _,
                    userZoom: y,
                    visible: re.showSource,
                    scrollRoot: p,
                    pageWidthOverride: te,
                    spread: h,
                    rowHeights: re.compareMode ? b : void 0,
                    onMetrics: M,
                    emptyLabel: S ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: P,
                    onOutline: k ? void 0 : x,
                    onDocument: k ? void 0 : C,
                    onMissingPart: ie,
                    activeRegion: O,
                    regions: (k == null ? void 0 : k.regions) ?? W,
                    readerMetadata: ne,
                    hoveredRegionId: q,
                    onHoverRegion: be,
                    liveTranslation: d ? a : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? Km(a) : "",
                    paneAction: d && re.showTranslated ? /* @__PURE__ */ L(Te, { children: [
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
                  ya,
                  {
                    pane: "translated",
                    url: R,
                    preloadedFile: D,
                    userZoom: y,
                    visible: re.showTranslated,
                    scrollRoot: p,
                    pageWidthOverride: te,
                    spread: h,
                    rowHeights: re.compareMode ? b : void 0,
                    onMetrics: M,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: P,
                    onOutline: T ? void 0 : x,
                    onDocument: T ? void 0 : C,
                    onMissingPart: ie,
                    activeRegion: O,
                    regions: W,
                    readerMetadata: ne,
                    hoveredRegionId: q,
                    onHoverRegion: be,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  T ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ g(Om, { shellEl: p }),
          k ? /* @__PURE__ */ g(Hm, { shellEl: p, left: k.left, right: k.right }) : null
        ]
      }
    ),
    ae.length ? /* @__PURE__ */ L("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ g("span", { children: ae.every((F) => F.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ g(V, { variant: "ghost", size: "sm", onClick: () => ae.forEach((F) => F.retry()), children: "重试" })
    ] }) : null
  ] });
}
const Vm = 72, xn = 1500, Jm = 2e3, Xm = 1200;
function Gm(e, t) {
  return e - t < Vm;
}
function Ym(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Zm(e, t) {
  const [n, r] = I(!0), o = A(null), a = A(!1), s = A(!1), i = N(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = N((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, s.current || r(!1);
    }, u);
  }, [i]);
  $(() => {
    var S;
    const u = (S = e.current) == null ? void 0 : S.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, p = (k) => {
      k.pointerType !== "touch" && (Gm(k.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, c(xn)));
    }, y = () => {
      a.current && (a.current = !1, c(xn));
    }, h = (k) => {
      s.current = k.target instanceof Element && Ym(k.target), s.current && (i(), r(!0));
    }, m = (k) => {
      var R;
      const E = k.relatedTarget;
      if (E instanceof Node && ((R = e.current) != null && R.contains(E))) return;
      const T = s.current;
      s.current = !1, T && !a.current && c(xn);
    }, b = () => {
      a.current || (r(!0), c(xn));
    }, w = () => {
      s.current = !1;
    }, v = e.current;
    return c(Jm), v == null || v.addEventListener("focusin", h), v == null || v.addEventListener("focusout", m), v == null || v.addEventListener("pointerdown", w), u.addEventListener("scroll", b, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", p, { passive: !0 }), u.addEventListener("pointerleave", y), window.addEventListener("resize", f), () => {
      i(), v == null || v.removeEventListener("focusin", h), v == null || v.removeEventListener("focusout", m), v == null || v.removeEventListener("pointerdown", w), u.removeEventListener("scroll", b, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", p), u.removeEventListener("pointerleave", y), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = A(t);
  return $(() => {
    l.current !== t && (l.current = t, !a.current && (r(!0), c(Xm)));
  }, [t, c]), n;
}
const Qm = [
  { id: "source", label: "原文", Icon: Ns },
  { id: "compare", label: "对照", Icon: Xr },
  { id: "translated", label: "译文", Icon: _s }
];
function ep(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function tp(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function np(e) {
  const t = ct(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, c = a ? ep(a.state) : "", l = A(null), u = Zm(l, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ L("header", { className: "reader-workspace-bar", ref: l, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ g("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ g("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ g("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ L("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ g("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Qm.map(({ id: d, label: f, Icon: p }) => {
          const y = n === d, h = tp({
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
                children: /* @__PURE__ */ g(p, { ..._e, "aria-hidden": !0 })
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
                /* @__PURE__ */ g(fl, { ..._e, "aria-hidden": !0 }),
                /* @__PURE__ */ g("span", { className: "reader-live-translation-toggle-label", children: c })
              ]
            }
          ),
          a.latestPage && a.onJumpToLatest && a.latestPage !== a.currentPage ? /* @__PURE__ */ L(
            V,
            {
              className: "reader-live-translation-toggle reader-live-jump",
              "aria-label": `跳到最新译好的第 ${a.latestPage} 页`,
              title: `跳到最新译好的第 ${a.latestPage} 页`,
              onClick: a.onJumpToLatest,
              children: [
                /* @__PURE__ */ g(hl, { ..._e, "aria-hidden": !0 }),
                /* @__PURE__ */ g("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
              ]
            }
          ) : null
        ] }) : s ? /* @__PURE__ */ g("div", { className: "reader-live-strip", children: /* @__PURE__ */ L(
          V,
          {
            className: "reader-live-translation-toggle is-done",
            title: "翻译完成，左右对照看最终译文",
            onClick: s.onOpenCompare,
            children: [
              /* @__PURE__ */ g(ml, { ..._e, "aria-hidden": !0 }),
              /* @__PURE__ */ g("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ g("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const zi = [];
function rp() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = zi;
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
function Ta(e, t) {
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
function op(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function ap(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function sp(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function ip(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function cp(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function lp(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function up(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Yn = Xt(null), Fi = Xt(null);
function dp({ api: e, store: t, children: n }) {
  const r = U(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ g(Yn.Provider, { value: r, children: n });
}
function et() {
  const e = Tt(Yn);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const fp = () => () => {
}, Ea = () => zi;
function hp(e) {
  return _t(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Bi() {
  var t;
  const e = (t = Tt(Yn)) == null ? void 0 : t.store;
  return _t((e == null ? void 0 : e.subscribe) ?? fp, (e == null ? void 0 : e.getSnapshot) ?? Ea, (e == null ? void 0 : e.getSnapshot) ?? Ea);
}
function Lt(e) {
  var a;
  const t = (a = Tt(Yn)) == null ? void 0 : a.store, n = Tt(Fi);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  $(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), $(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class mp extends Wc {
  constructor() {
    super(...arguments);
    Do(this, "state", { failed: !1 });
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
const pp = Jt(function({ extensions: t }) {
  return /* @__PURE__ */ g(Te, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ g(mp, { id: n, children: /* @__PURE__ */ g(gp, { id: n, title: r, children: /* @__PURE__ */ g(o, {}) }) }, n)) });
});
function gp({ id: e, title: t, children: n }) {
  const r = U(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ g(Fi.Provider, { value: r, children: n });
}
function yp({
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
      V,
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
const dn = "draft";
function cr(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function Ir(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function bp({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = I([]), [a, s] = I(null), [i, c] = I(null), [l, u] = I(""), [d, f] = I({ status: "loading", message: "" }), [p, y] = I(0), h = N(() => y((R) => R + 1), []), m = A(t);
  m.current = t, $(() => {
    if (o([]), s(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let R = !0;
    return e.list(t).then(
      (_) => {
        R && (o(cr(_)), f({ status: "ready", message: "" }));
      },
      (_) => {
        if (!R) return;
        const D = _ instanceof Error ? _.message : String(_);
        u(D), f({ status: "failed", message: D });
      }
    ), () => {
      R = !1;
    };
  }, [e, t, n, p]);
  const b = (R) => {
    throw u(R instanceof Error ? R.message : String(R)), R;
  }, w = N(async (R, _, D) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const M = await e.create({ documentId: t, anchor: R, body: _, ...D ? { source: D } : {} }).catch(b);
    return m.current === t && o((P) => cr([...P.filter((x) => x.id !== M.id), M])), M;
  }, [e, t]), v = N(async (R, _) => {
    if (!e) return null;
    u("");
    const D = await e.update(t, R, { body: _ }).catch(b);
    return m.current === t && o((M) => cr(M.map((P) => P.id === D.id ? D : P))), D;
  }, [e, t]), S = N(async (R, _) => {
    if (e) {
      if (R === dn) {
        if (!i) return;
        const D = await w(i, _);
        c(null), s({ id: D.id, editing: !1 });
        return;
      }
      await v(R, _), s({ id: R, editing: !1 });
    }
  }, [e, i, w, v]), k = N(async (R) => {
    if (R === dn) {
      c(null), s(null);
      return;
    }
    e && (u(""), await e.remove(t, R).catch(b), o((_) => _.filter((D) => D.id !== R)), s((_) => (_ == null ? void 0 : _.id) === R ? null : _));
  }, [e, t]), E = N((R) => {
    c(R), s({ id: dn, editing: !0 });
  }, []), T = N(() => {
    s(null), c(null);
  }, []);
  return U(
    () => ({ enabled: !!e, notes: r, open: a, setOpen: s, draft: i, error: l, setError: u, load: d, reload: h, create: w, save: S, updateBody: v, remove: k, startDraft: E, close: T }),
    [e, r, a, i, l, d, h, w, S, v, k, E, T]
  );
}
const vp = "retainpdf:reader:favorites:v1:", wp = 500, ho = 2e3;
function mo() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Hi(e) {
  const t = `${e || ""}`.trim();
  return t ? `${vp}${t}` : "";
}
function Sp(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, ho), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function fn(e, t = mo()) {
  const n = Hi(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = Sp(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const xr = /* @__PURE__ */ new Set();
function kp(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return xr.add(n), () => {
    xr.delete(n);
  };
}
function Ui(e, t, n) {
  const r = Hi(e), o = t.slice(0, wp);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...xr]) a(e);
  return o;
}
function Tp(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, ho);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function Ep(e, t, { storage: n = mo(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = Mp } = {}) {
  const a = fn(e, n), s = `${t.text || ""}`.trim().slice(0, ho), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || Tp(a, s, i) ? a : Ui(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function Pp(e, t, n = mo()) {
  return Ui(e, fn(e, n).filter((r) => r.id !== t), n);
}
function Mp() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function Rp(e) {
  const [t, n] = I(() => fn(e));
  $(() => (n(fn(e)), kp(e, () => n(fn(e)))), [e]);
  const r = N(
    (a) => n(Ep(e, a)),
    [e]
  ), o = N((a) => n(Pp(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
const An = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function Ip(e, t) {
  const [n, r] = I([]), [o, a] = I(""), [s, i] = I({ status: "loading", message: "" }), [c, l] = I(0), u = N(() => l((y) => y + 1), []), d = A(0);
  $(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let y = !1;
    return e.list(t).then(
      (h) => {
        y || (r(h), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (h) => {
        if (y) return;
        const m = (h == null ? void 0 : h.status) === 404;
        i(m ? { status: "ready", message: "" } : { status: "failed", message: An(h) }), m || a(`高亮没读出来：${An(h)}`);
      }
    ), () => {
      y = !0;
    };
  }, [e, t, c]), $(() => {
    if (!o) return;
    const y = setTimeout(() => a(""), 4e3);
    return () => clearTimeout(y);
  }, [o]);
  const f = N(async (y) => {
    if (!e || !t) return null;
    d.current += 1;
    const h = { ...y, id: `pending-${d.current}`, createdAt: "" };
    r((m) => [...m, h]);
    try {
      const m = await e.create(t, y);
      return r((b) => b.map((w) => w.id === h.id ? m : w)), m;
    } catch (m) {
      return r((b) => b.filter((w) => w.id !== h.id)), a(An(m)), null;
    }
  }, [e, t]), p = N(async (y) => {
    if (!e || !t || y.startsWith("pending-")) return !1;
    let h;
    r((m) => (h = m.find((b) => b.id === y), m.filter((b) => b.id !== y)));
    try {
      return await e.remove(t, y), !0;
    } catch (m) {
      return (m == null ? void 0 : m.missing) === "highlight" ? !0 : (h && r((b) => [...b, h]), a(An(m)), !1);
    }
  }, [e, t]);
  return U(() => ({ highlights: n, add: f, remove: p, error: o, load: s, reload: u }), [n, f, p, o, s, u]);
}
const hn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function ji(e, t) {
  const n = hn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === hn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function Wi(e) {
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
function xp({ highlights: e, notes: t, favorites: n = [] }) {
  var s;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && ji(u, i)) ?? null;
    return c && r.add(c.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((l = i.rects[0]) == null ? void 0 : l.y) ?? 0,
      quote: hn(i.text),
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
      quote: hn(i.anchor.selectedText),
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
      quote: hn(i.text),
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
function wS(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const a = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((s) => a.includes(s));
  });
}
function Ap(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function Np(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function SS(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of Ap(e)) {
    n.push(`## 第 ${r} 页`);
    for (const a of o) n.push(Np(a));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const kS = "page", _p = "retainpdf:reader:annotation-draft:v1:", Pa = /* @__PURE__ */ new Map();
function Lp(e) {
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
function $p(e) {
  const t = Pa.get(e);
  if (t) return t;
  const n = `${_p}${e}:`, r = e ? Lp(n) : /* @__PURE__ */ new Map(), o = {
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
  return Pa.set(e, o), o;
}
const lr = (e, t) => e.trim() === t.trim();
function Cp({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: a, updateBody: s, removeNote: i }) {
  const [c, l] = I({}), [u, d] = I({}), f = $p(e), p = A({ documentId: e, annotations: n, notesLoad: r });
  p.current = { documentId: e, annotations: n, notesLoad: r };
  const y = A(/* @__PURE__ */ new Map()), h = A(/* @__PURE__ */ new Map()), m = A(/* @__PURE__ */ new Map()), b = A(/* @__PURE__ */ new Set()), w = N((E) => {
    const { key: T } = E, R = () => h.current.has(T) ? h.current.get(T) : (p.current.annotations.find((P) => P.key === T) ?? E).note, _ = async () => {
      const P = f.get(T);
      if (!P || b.current.has(T)) return;
      const x = R(), C = (x == null ? void 0 : x.body) ?? "";
      let O = P.text.trim(), W = !1;
      if (!(lr(O, P.base) && !m.current.has(T)) && !lr(O, C)) {
        if (C.trim() && !lr(C, P.base) && C.trim() !== m.current.get(T) && (O = O ? `${C.trim()}

${O}` : C.trim(), W = !0), x)
          O ? h.current.set(T, await s(x.id, O)) : E.highlight && (await i(x), h.current.set(T, null));
        else if (O && E.highlight) {
          const { status: Z } = p.current.notesLoad;
          if (p.current.documentId === e && Z !== "ready") throw new Error(Z === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          h.current.set(T, await a(Wi(E.highlight), O));
        }
        m.current.set(T, O);
      }
      const G = f.get(T);
      G && G.text !== P.text ? f.set(T, { text: W ? `${O}

${G.text}` : G.text, base: O }) : f.set(T, null), W && d((Z) => ({ ...Z, [T]: (Z[T] ?? 0) + 1 }));
    }, D = (y.current.get(T) ?? Promise.resolve()).catch(() => {
    }).then(_).then(
      () => l((P) => {
        if (!(T in P)) return P;
        const { [T]: x, ...C } = P;
        return C;
      }),
      (P) => {
        throw l((x) => ({ ...x, [T]: P instanceof Error ? P.message : String(P) })), P;
      }
    );
    y.current.set(T, D);
    const M = () => {
      y.current.get(T) === D && (y.current.delete(T), h.current.delete(T));
    };
    return D.then(M, M), D;
  }, [e, f, a, s, i]), v = N(async (E) => {
    b.current.add(E.key);
    const T = y.current.get(E.key);
    if (!T) return E.note;
    let R = E.note;
    return await T.catch(() => {
    }).then(() => {
      h.current.has(E.key) && (R = h.current.get(E.key));
    }), R;
  }, []), S = N((E, T) => {
    if (!T) {
      b.current.delete(E);
      return;
    }
    f.set(E, null), l(({ [E]: R, ..._ }) => _);
  }, [f]), k = t && o && r.status === "ready";
  return $(() => {
    if (k)
      for (const E of f.keys()) {
        const T = p.current.annotations.find((R) => R.key === E);
        T && w(T).catch(() => {
        });
      }
  }, [k, f]), U(() => ({ drafts: f, failures: c, merges: u, flush: w, close: v, closed: S }), [f, c, u, w, v, S]);
}
const Dp = 6e3;
function Op(e) {
  const [t, n] = I(null), r = A(0), o = A(e);
  o.current = e, $(() => n(null), [e]), $(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), Dp);
    return () => clearTimeout(i);
  }, [t]);
  const a = N((i, c) => {
    r.current += 1;
    const l = r.current;
    n((u) => u ? { ...u, label: ` ${u.restores.length + 1} 条`, restores: [...u.restores, c], serial: l } : { label: i, restores: [c], failure: "", serial: l });
  }, []), s = N(() => {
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
const po = "annotations", Ki = Xt(null);
function go() {
  const e = Tt(Ki);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function zp() {
  var e;
  try {
    const t = Qe();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function Fp({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r } = et(), o = U(zp, []), a = Ip(o.highlights, t), s = bp({ port: o.notes, documentId: t, resetKey: n }), { favorites: i, add: c, remove: l } = Rp(n), u = U(
    () => xp({ highlights: a.highlights, notes: s.notes, favorites: i }),
    [a.highlights, s.notes, i]
  ), d = A(0), f = A({}), [p, y] = I(null), [h, m] = I(null), { removed: b, offerUndo: w, undo: v } = Op(n), [S, k] = I("");
  $(() => {
    y(null), m(null), k("");
  }, [n]), $(() => {
    if (!S) return;
    const re = setTimeout(() => k(""), 4e3);
    return () => clearTimeout(re);
  }, [S]);
  const E = N((re, ee) => {
    d.current += 1, y({ key: re, from: ee, serial: d.current });
  }, []), T = N((re) => {
    const ee = `highlight:${re.id}`;
    m(ee), E(ee, "page"), r(po);
  }, [r, E]), R = !!(o.notes && t), { create: _, updateBody: D, remove: M } = s, P = N(async (re) => {
    await M(re.id);
    const ee = a.highlights.some((te) => ji(re, te)) ? "批注" : "笔记";
    w(ee, async () => {
      await _(re.anchor, re.body, re.source);
    });
  }, [a.highlights, M, _, w]), x = Cp({
    documentId: t,
    canWrite: R,
    annotations: u,
    notesLoad: s.load,
    highlightsReady: a.load.status === "ready",
    create: _,
    updateBody: D,
    removeNote: P
  }), { add: C, remove: O } = a, { drafts: W, close: ne, closed: G } = x, Z = N(async (re) => {
    var ie;
    const { key: ee, highlight: te, favorite: Pe } = re;
    if (Pe) {
      l(Pe.id), w("收藏", async () => c(Pe));
      return;
    }
    let se = !1;
    try {
      const ae = await ne(re);
      if (!te) {
        ae && await P(ae), se = !0;
        return;
      }
      const F = ((ie = W.get(ee)) == null ? void 0 : ie.text.trim()) || (ae == null ? void 0 : ae.body) || "";
      ae && await M(ae.id);
      const J = (ae == null ? void 0 : ae.anchor) ?? Wi(te);
      se = await O(te.id);
      let X = !se;
      if (!se && !ae) return;
      w(se ? "高亮" : "批注", async () => {
        const { id: ue, createdAt: we, ...pe } = te;
        if (!X && !await C(pe)) throw new Error("高亮没存成");
        X = !0, F && await _(J, F, ae == null ? void 0 : ae.source);
      });
    } catch (ae) {
      throw k(`没删成：${ae instanceof Error ? ae.message : String(ae)}`), ae;
    } finally {
      G(ee, se);
    }
  }, [l, c, P, O, M, C, _, w, W, ne, G]), fe = N(async (re) => {
    const ee = u.find(({ note: te }) => (te == null ? void 0 : te.id) === re);
    ee != null && ee.note ? ee.highlight ? await P(ee.note) : await Z(ee) : await M(re);
  }, [u, M, P, Z]), le = U(() => ({ ...s, remove: fe }), [s, fe]), q = !!(o.highlights && t), be = U(
    () => ({ canHighlight: q, canWrite: R, highlights: a, notes: le, annotations: u, focus: p, point: E, editing: h, setEditing: m, annotate: T, saver: x, remove: Z, removed: b, undo: v, problem: S, bridge: f }),
    [q, R, a, le, u, p, E, h, T, x, Z, b, v, S]
  );
  return /* @__PURE__ */ g(Ki.Provider, { value: be, children: e });
}
const Bp = Jt(function({ extensions: t }) {
  return /* @__PURE__ */ g(Fp, { children: /* @__PURE__ */ g(pp, { extensions: t }) });
});
let Nn = null;
function Hp() {
  return Nn || (Nn = import("marked").catch((e) => {
    throw Nn = null, e;
  })), Nn;
}
function Up(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function jp(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, Up(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var c;
    const s = a.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
const Wp = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function Kp(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(Wp, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function qp({ body: e, onCite: t }) {
  const n = A(null);
  return $(() => {
    const r = n.current;
    if (!r) return;
    let o = !0;
    return r.textContent = e, (async () => {
      try {
        const { marked: a } = await Hp(), { text: s, slots: i } = Us(Kp(e), { bareLatex: !0 }), c = String(a.parse(s, { async: !1 })), l = i.length ? await js(c, i) : c;
        o && jp(r, l, "");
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
function Vp({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: a }) {
  const s = (e == null ? void 0 : e.id) ?? dn, [i, c] = I((e == null ? void 0 : e.body) ?? ""), [l, u] = I(!1);
  $(() => c((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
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
      "aria-label": e ? `笔记：${Ir(e.body)}` : "记一笔",
      onPointerDown: (f) => f.stopPropagation(),
      onKeyDown: (f) => {
        f.key === "Escape" && (f.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ L("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ g(Ls, { size: 13, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ g(V, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ g(gt, { size: 13, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ L("form", { className: "reader-note-edit", onSubmit: (f) => {
          f.preventDefault(), i.trim() && d(() => r.save(s, i.trim()));
        }, children: [
          /* @__PURE__ */ g(
            Hs,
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
            /* @__PURE__ */ g(V, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: s, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ g(V, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ L(Te, { children: [
          /* @__PURE__ */ g(qp, { body: e.body, onCite: a }),
          /* @__PURE__ */ L("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ L(V, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ g(pl, { size: 13, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ g("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ g(V, { className: "reader-note-icon", disabled: l, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ g(Gr, { size: 13, "aria-hidden": !0 }) }),
            /* @__PURE__ */ g(V, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ g(gl, { size: 13, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ g("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function Jp({ notes: e, page: t, height: n, onBack: r, onCite: o, pane: a, single: s = !0 }) {
  const i = (f) => f.page === t && (s || !a || a === f.pane), c = e.notes.filter((f) => i(f.anchor)), l = e.draft && i(e.draft) ? e.draft : null;
  if (!c.length && !l) return null;
  const u = (f) => {
    var p;
    return Math.round((((p = f.point) == null ? void 0 : p.y) ?? 0.04) * n);
  }, d = [
    ...c.map((f) => ({ note: f, anchor: f.anchor, id: f.id })),
    ...l ? [{ note: null, anchor: l, id: dn }] : []
  ];
  return /* @__PURE__ */ g("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: d.map(({ note: f, anchor: p, id: y }) => {
    var m, b;
    const h = ((m = e.open) == null ? void 0 : m.id) === y;
    return /* @__PURE__ */ L("div", { className: "reader-note-pin-slot", style: { top: u(p) }, "data-open": h ? "true" : void 0, children: [
      /* @__PURE__ */ g(
        V,
        {
          className: "reader-note-pin",
          "data-draft": f ? void 0 : "true",
          "aria-expanded": h,
          "aria-label": f ? `笔记：${Ir(f.body)}` : "正在记的这一笔",
          title: f ? Ir(f.body, 80) : "正在记的这一笔",
          onPointerDown: (w) => w.stopPropagation(),
          onClick: () => h ? e.close() : e.setOpen({ id: y, editing: !f }),
          children: /* @__PURE__ */ g(Ls, { size: 12, "aria-hidden": !0 })
        }
      ),
      h ? /* @__PURE__ */ g(Vp, { note: f, anchor: p, editing: ((b = e.open) == null ? void 0 : b.editing) ?? !1, notes: e, onBack: r, onCite: o ?? void 0 }) : null
    ] }, y);
  }) });
}
function qi([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function Xp(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function Vi(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => qi(o, t));
}
function Gp(e, t, n = 0.06) {
  var y, h;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (y = e.sentenceBoxes) != null && y.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, a = r.map((m) => m[3] - m[1]).sort((m, b) => m - b), s = (h = e.sentenceBoxes) != null && h.length ? a[Math.floor(a.length / 2)] : 0;
  let i = Math.min(...r.map((m) => m[1])) - s * 2, c = Math.max(...r.map((m) => m[3])) + s * 2;
  o && (i = Math.max(i, o[1]), c = Math.min(c, o[3]));
  const l = Math.min(...r.map((m) => m[0]), (o == null ? void 0 : o[0]) ?? 1 / 0), u = Math.max(...r.map((m) => m[2]), (o == null ? void 0 : o[2]) ?? -1 / 0);
  if (i /= t.height, c /= t.height, c - i < n) {
    const m = (n - (c - i)) / 2;
    i = Math.max(0, i - m), c = Math.min(1, c + m);
  }
  const d = 0.015, f = Math.max(0, l / t.width - d), p = Math.max(0, i - d);
  return { left: f, top: p, width: Math.min(1, u / t.width + d) - f, height: Math.min(1, c + d) - p };
}
function Yp(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const Zp = 4200, Qp = 314, eg = 1.1;
function tg(e) {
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
function ng({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = I(null);
  $(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const a = r ? Gp(t, r) : null;
  if (!t.page || !a || !r) return null;
  const s = Math.min(Qp, Math.round(a.width * r.width * eg));
  return /* @__PURE__ */ L("div", { className: "reader-cite-preview", style: { width: s }, children: [
    /* @__PURE__ */ g(En, { pdf: e, page: t.page, region: a, cssWidth: s, label: `第 ${t.page} 页上的出处` }),
    Vi(t, r).map((i, c) => /* @__PURE__ */ g("span", { className: "reader-cite-preview-box", style: Yp(i, a) }, c))
  ] });
}
function rg({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const a = A(null), s = !!(e && e.page === t && (e.pane ?? "source") === n);
  return $(() => {
    var l;
    if (!s) return;
    const i = (l = a.current) == null ? void 0 : l.querySelector("span"), c = setTimeout(() => {
      var u;
      return (u = i == null ? void 0 : i.scrollIntoView) == null ? void 0 : u.call(i, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(c);
  }, [s, e == null ? void 0 : e.serial]), !e || !s ? null : /* @__PURE__ */ g("div", { ref: a, className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((i, c) => /* @__PURE__ */ g("span", { style: { left: i.left * r, top: i.top * o, width: i.width * r, height: i.height * o } }, c)) }, e.serial);
}
function og({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: a, visibleMode: s = "source" }) {
  const i = A(/* @__PURE__ */ new Map()), [c, l] = I(null), u = (e == null ? void 0 : e.citations) ?? null, d = A(/* @__PURE__ */ new Map()), f = A(() => null);
  f.current = (w) => {
    var S, k;
    const v = w.itemId ? n.find((E) => E.itemId === w.itemId) : null;
    return ((S = st(v, r, "source")) == null ? void 0 : S.pageSize) ?? ((k = r == null ? void 0 : r.source) == null ? void 0 : k.pages.find((E) => E.page === w.page)) ?? null;
  };
  const p = A(() => null);
  p.current = (w, v) => {
    const S = w.itemId ? n.find((T) => T.itemId === w.itemId) : null, k = st(S, r, "translated"), E = k && k.box.page === v ? it(k, 1, 1) : null;
    return E ? [E] : null;
  };
  const y = N(async (w) => {
    const v = f.current(w);
    if (v || !w.page || !a) return v;
    const S = w.page;
    return d.current.has(S) || d.current.set(S, a.getPage(S).then((k) => k.getViewport({ scale: 1 }), () => null)), d.current.get(S);
  }, [a]);
  $(() => {
    if (!c) return;
    const w = setTimeout(() => l(null), Zp);
    return () => clearTimeout(w);
  }, [c]), $(() => {
    i.current.clear(), d.current.clear();
  }, [t, a]);
  const h = N((w) => {
    const v = Xp(w, s);
    if (!v) return;
    const { pane: S, page: k } = v;
    o(k, S, "出处");
    const E = Date.now();
    if (S === "translated") {
      const T = p.current(w, k);
      T ? l({ pane: S, page: k, boxes: T, serial: E }) : y(w).then((R) => l({ pane: S, page: k, boxes: R && w.blockBox ? [qi(w.blockBox, R)] : [], serial: E }));
      return;
    }
    y(w).then((T) => l({ pane: S, page: k, boxes: Vi(w, T), serial: E }));
  }, [o, y, s]), m = N(async (w) => {
    let v = i.current.get(w);
    !v && u && t && ([v] = await u(t, [w]).catch(() => []), v && i.current.set(w, v)), v && h(v);
  }, [u, t, h]);
  return { citations: U(() => u && t ? {
    resolve: async (w) => {
      const v = await u(t, w);
      for (const S of v) i.current.set(S.ref, S);
      return v.map(tg);
    },
    open: (w) => {
      const v = i.current.get(w.ref);
      v && h(v);
    },
    preview: a ? (w) => {
      const v = i.current.get(w.ref);
      return v != null && v.page ? /* @__PURE__ */ g(ng, { pdf: a, citation: v, sizeOf: y }) : null;
    } : void 0
  } : void 0, [u, t, h, a, y]), flash: c, openRef: u && t ? m : null };
}
const ag = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, Ma = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function sg(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(ag, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => ig(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function ig(e) {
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
    t += Ma.test(o) || Ma.test(a) ? r : ` ${r}`;
  }
  return t;
}
const cg = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function Ra(e) {
  return cg.test(e);
}
function lg(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function ug(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (Ra(c.text) || lg(c.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) Ra(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function dg(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? Ia(s) : null;
    i && fg(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = Ia(a), i = s.bottom - s.top, c = [...a].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    l && o.push(l);
  }
  return o;
}
function Ia(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function fg(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const Ar = ".textLayer, .reader-layout-page, .reader-html-page", _n = ".reader-layout-page", xa = "svg.reader-layout-math";
function Nr(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function hg(e) {
  var t, n;
  return ((t = Nr(e.startContainer)) == null ? void 0 : t.closest(Ar)) ?? ((n = Nr(e.endContainer)) == null ? void 0 : n.closest(Ar)) ?? null;
}
const mg = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, pg = /^[\p{Script=Latin}\p{N}(\[$]/u;
function gg(e, t) {
  var s, i, c;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${xa}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, p;
    if (l.matches(xa))
      u = `$${l.getAttribute("data-tex") || ""}$`, p = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const h = l.textContent || "", m = l.firstChild;
      let b = 0, w = h.length;
      m && m === e.startContainer && (b = e.startOffset), m && m === e.endContainer && (w = e.endOffset), u = h.slice(b, w), p = l.getAttribute("y");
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
    else if (r !== null && p !== r) n += `
`;
    else if (n && Number.isFinite(a) && Number.isFinite(d)) {
      const h = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - a > h * 0.2 && mg.test(n) && pg.test(u) && (n += " ");
    }
    n += u, r = p, o = y, a = f;
  }
  return n;
}
function yg(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = Nr(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(_n)) ?? (n != null && n.querySelector(_n) ? n : null);
  if (r) {
    const o = r.matches(_n) ? [r] : [...r.querySelectorAll(_n)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => gg(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Ji(e) {
  return sg(yg(e));
}
const bg = 4e3;
function vg(e, t, n) {
  if (e.length) {
    const o = zf(e, n), a = o ? Si(e).find((s) => s.id === o) : null;
    if (a) return a.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function Aa(e) {
  var a, s;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${Ie}]`)) ?? null;
  return r ? { text: Ji(e).slice(0, bg), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function Xi(e, t, n, r, o) {
  let a = null, s = 0.15;
  for (const i of e) {
    const c = st(i, t, n);
    if (!c || c.box.page !== r) continue;
    const l = it(c, 1, 1);
    if (!l) continue;
    const u = o.y < l.top ? l.top - o.y : o.y > l.top + l.height ? o.y - l.top - l.height : 0, d = o.x < l.left ? l.left - o.x : o.x > l.left + l.width ? o.x - l.left - l.width : 0, f = u + d * 0.25;
    (f < s || f === 0 && a === null) && (a = i, s = f);
  }
  return a;
}
function wg({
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
  const c = Number(e.getAttribute(Ie)) || 0;
  if (c < 1) return null;
  const l = e.getAttribute(Ee) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, p = (r ? a.find((y) => y.itemId === r) ?? null : null) ?? (d ? Xi(a, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (p == null ? void 0 : p.itemId) ?? null,
    selection: o,
    sourceText: `${(p == null ? void 0 : p.source.text) || (p == null ? void 0 : p.markdown) || ""}`.trim(),
    translatedText: `${(p == null ? void 0 : p.translatedBlockText) || (p == null ? void 0 : p.translated.text) || ""}`.trim(),
    section: vg(s, a, (p == null ? void 0 : p.source.page) ?? c),
    point: d
  };
}
const Sg = 50, _r = 1, kg = 200;
function Tg(e, t) {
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
function Na(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function _a(e, t, n) {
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
const Eg = 8;
function La(e, t) {
  const n = Na(e), r = Na(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const a = _a(n.chars, r, !1), s = _a(n.chars, r, !0), i = Math.min(Eg, r.length), c = a.length >= i, l = s.length >= i;
  return c && l && s.start >= a.start ? [n.at[a.start], n.at[s.end - 1] + 1] : c ? [n.at[a.start], e.length] : l ? [0, n.at[s.end - 1] + 1] : null;
}
function $a(e, t, n) {
  const r = e.filter((o) => {
    const a = o[n];
    return a && a[1] > t[0] && a[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function Pg(e, t, n, r, o, a = 0) {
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
    for (const [d, f, p, y] of u.boxes) {
      const h = i < f ? f - i : i > y ? i - y : 0, m = s < d ? d - s : s > p ? s - p : 0, b = h * 4 + m;
      (!c || b < c.distance) && (c = { index: u.index, distance: b });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function Mg(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - _r), a = Math.min(r, n[1] + _r);
  if (o <= 1 && a >= r) return e;
  const s = t[o - 1], i = t[a - 1], c = e.sourceText.slice(s.source[0], i.source[1]).trim(), l = s.translated && i.translated && e.translatedText ? e.translatedText.slice(s.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: a, count: r } };
}
function Rg(e, t, n) {
  if (e.selection) {
    const s = La(e.sourceText, e.selection);
    if (s) return $a(t, s, "source");
    const i = t.every((c) => c.translated) ? La(e.translatedText, e.selection) : null;
    return i ? $a(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), a = Pg(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return a ? [a, a] : null;
}
const Ig = 1200;
function xg(e, t, n = Ig) {
  return Promise.race([Ag(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function Ag(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < kg) return e;
  const a = r.find((s) => s.itemId === e.itemId);
  if (!a || Is(a)) return e;
  try {
    const [s] = await t(n, [e.itemId]), i = s != null && s.found ? s.sentenceCount ?? 0 : 0;
    if (i < 2 + _r || i > Sg || s.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (y, h) => `${e.itemId}#${h + 1}`), l = Tg(await t(n, c), i);
    if (!l.length) return e;
    const u = s.translatedText === e.translatedText ? l : l.map((y) => ({ ...y, translated: null })), d = st(a, o, e.pane), f = d ? it(d, 1, 1) : null, p = Rg(e, u, { blockBox: s.blockBox ?? null, rect: f });
    return p ? Mg(e, u, p) : e;
  } catch {
    return e;
  }
}
function Ng(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Ie}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(Ie)) || 0, i = (o.closest(`[${Ee}]`) ?? o).getAttribute(Ee) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (a && c) return { page: a, pane: i, canvas: c, slot: o };
  }
  return null;
}
function _g({ onDone: e, onCancel: t }) {
  const [n, r] = I(null), o = A(null), a = A(null);
  $(() => {
    const c = (l) => {
      l.key === "Escape" && (l.preventDefault(), l.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", c, !0), () => window.removeEventListener("keydown", c, !0);
  }, [t]);
  const s = (c, l) => {
    const u = a.current;
    u && (u.style.pointerEvents = "none");
    try {
      return Ng(c, l);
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
        const d = Qh(l.canvas.getBoundingClientRect(), u, { x: c.clientX, y: c.clientY });
        d && e({ page: l.page, pane: l.pane, region: d, canvas: l.canvas, point: { x: u.x, y: u.y, target: l.slot } });
      },
      children: [
        /* @__PURE__ */ g("p", { className: "reader-ask-crop-hint", children: "在书页上拖出一块，松开就带进提问 · Esc 取消" }),
        i ? /* @__PURE__ */ g("div", { className: "reader-ask-crop-box", style: i }) : null
      ]
    }
  );
}
const Ca = 5e4, Lg = 2e4;
function ur(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function TS(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function $g(e, t = null) {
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
function Cg(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function Gi(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function ES(e, t) {
  var r;
  const n = Gi(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function PS(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function Dg(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? Og(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function Og(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function zg(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = Dg(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: Cg(o.selection, n),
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
function Fg(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: ur(e.question.text, Ca), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: ur(e.answer.text, Ca),
      thought: e.answer.thought ? ur(e.answer.thought, Lg) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function Bg(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function Hg(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function Ug(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function jg(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const Wg = 50, Yi = 2, dr = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function Kg() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function Da(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function qg({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = I(!1), [i, c] = I(dr), [l, u] = I(!1), [d, f] = I(""), [p, y] = I("idle"), [h, m] = I(null), [b, w] = I(0), [v, S] = I([]), k = N((F) => {
    m(F), S([]);
  }, []), E = N((F) => S((J) => [...J, F].slice(-Yi)), []), [T, R] = I(() => /* @__PURE__ */ new Map()), _ = A(/* @__PURE__ */ new Set()), D = A(/* @__PURE__ */ new Map()), M = (F) => {
    if (!F) return null;
    const J = D.current.get(F);
    return J || (P.current.records.some((X) => X.message_id === F) ? F : null);
  }, P = A(i);
  P.current = i;
  const x = A(t);
  x.current = t;
  const C = A(0), O = N(async (F, J, X, ue = []) => {
    if (!r) return;
    const we = await r.messages(F.conversation_id, { limit: Wg, ...X ? { beforeSeq: X } : {} }), pe = [...we.messages, ...ue];
    C.current += 1;
    const ce = {
      conversation: F,
      main: J ?? F,
      records: pe,
      compactions: we.compactions || [],
      hasMore: we.has_more,
      key: `${F.conversation_id}:${C.current}`,
      initial: zg(pe, we.compactions || [], x.current.documentId)
    };
    P.current = ce, c(ce);
  }, [r]), W = N(async () => {
    s(!0);
    const F = P.current.conversation;
    if (!(!r || (F == null ? void 0 : F.kind) === "main" && F.status !== "archived")) {
      u(!0), f("");
      try {
        const J = await r.main(x.current.documentId || void 0);
        await O(J, J);
      } catch (J) {
        f(J instanceof Error ? J.message : String(J));
      } finally {
        u(!1);
      }
    }
  }, [r, O]), ne = N((F) => {
    k(F), W();
  }, [W]), G = A(t.documentId);
  $(() => {
    G.current !== t.documentId && (G.current = t.documentId, P.current = dr, c(dr), k(null), R(/* @__PURE__ */ new Map()), D.current.clear(), a && W());
  }, [t.documentId, a, W]);
  const Z = N(async () => {
    const F = P.current, J = F.records[0];
    if (!(!F.conversation || !J || !F.hasMore)) {
      u(!0);
      try {
        await O(F.conversation, F.main, J.seq, F.records);
      } finally {
        u(!1);
      }
    }
  }, [O]), fe = N(async (F) => {
    const J = () => P.current.records.some((X) => X.message_id === F);
    for (let X = 0; X < 20 && !J() && P.current.hasMore; X += 1) await Z();
    for (const [X, ue] of D.current) if (ue === F) return X;
    return J() ? F : null;
  }, [Z]), le = N(async (F) => {
    const X = P.current.conversation;
    if (!r || !X) return;
    for (const de of F.memoryIds) _.current.add(de);
    let ue = F.memoryIds;
    if (!ue.length && o && F.startedAt) {
      const de = Hg(
        await o.list({ source_conversation_id: X.conversation_id, created_after: Bg(F.startedAt) }).catch(() => []),
        _.current
      );
      for (const oe of de) _.current.add(oe.id);
      ue = de.map((oe) => oe.id);
      const H = F.answerId;
      de.length && H && R((oe) => new Map(oe).set(H, de));
    }
    const we = Fg({ ...F, memoryIds: ue }, x.current.documentId, Kg(), M(F.editedFrom));
    let pe;
    try {
      pe = await r.append(X.conversation_id, we);
    } catch (de) {
      if (X.kind !== "side" || !/ask_conversation_not_open/.test(Da(de))) throw de;
      await r.reopen(X.conversation_id), pe = await r.append(X.conversation_id, we);
    }
    const [ce, ve] = pe.messages;
    F.questionId && ce && D.current.set(F.questionId, ce.message_id), F.answerId && ve && D.current.set(F.answerId, ve.message_id), c((de) => {
      var H;
      return ((H = de.conversation) == null ? void 0 : H.conversation_id) === X.conversation_id ? { ...de, conversation: pe.conversation, records: [...de.records, ...pe.messages] } : de;
    }), n == null || n(pe.messages), pe.compaction_due && X.kind === "main" && r.compact(X.conversation_id).then(() => w((de) => de + 1), () => {
    });
  }, [r, o, n]), q = N(async (F) => {
    const J = P.current.conversation, X = M(F);
    if (!r || !J || !X) return null;
    try {
      await r.supersede(J.conversation_id, X);
    } catch (pe) {
      if (!/ask_message_superseded/.test(Da(pe))) throw pe;
    }
    const ue = P.current.records.find((pe) => pe.message_id === X), we = P.current.records.findIndex((pe) => pe.message_id === X);
    return c((pe) => ({ ...pe, records: pe.records.map((ce, ve) => ve >= we && we >= 0 && !ce.superseded_at ? { ...ce, superseded_at: "now" } : ce) })), (ue == null ? void 0 : ue.selection) ?? null;
  }, [r]), be = N((F) => {
    le(F).catch((J) => f(`这一轮没存上：${J instanceof Error ? J.message : String(J)}`));
  }, [le]), re = N(async (F) => {
    var ue;
    const J = P.current, X = J.main;
    if (!(!r || !X || ((ue = J.conversation) == null ? void 0 : ue.kind) !== "main")) {
      f("");
      try {
        const we = Ug(J.records, F), pe = await r.fork({
          parent_id: X.conversation_id,
          ...we ? { forked_from_message_id: we } : {},
          title: jg(F.text),
          ...x.current.documentId ? { document_id: x.current.documentId } : {}
        });
        await O(pe, X);
      } catch (we) {
        f(`开不了副对话：${we instanceof Error ? we.message : String(we)}`);
      }
    }
  }, [r, O]), ee = N(async (F) => {
    const J = P.current.main;
    if (r)
      try {
        await O(await r.get(F), J);
      } catch (X) {
        f(`打不开副对话：${X instanceof Error ? X.message : String(X)}`);
      }
  }, [r, O]), te = N(async () => {
    const F = P.current.main;
    F && await O(F, F).catch(() => {
    });
  }, [O]), Pe = N(async () => {
    const F = P.current.conversation;
    if (!(!r || (F == null ? void 0 : F.kind) !== "side")) {
      y("busy");
      try {
        await r.close(F.conversation_id), y("idle"), await te();
      } catch {
        y("failed");
      }
    }
  }, [r, te]), se = N(async () => r != null && r.archived ? r.archived(x.current.documentId) : [], [r]), ie = N(async (F) => {
    f(""), k(null);
    try {
      await O(F, P.current.main);
    } catch (J) {
      f(`打不开这个对话：${J instanceof Error ? J.message : String(J)}`);
    }
  }, [O, k]), ae = N(async () => {
    const F = P.current.main;
    if (!r || !F) return;
    await r.archive(F.conversation_id);
    const J = await r.main(x.current.documentId || void 0);
    await O(J, J);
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
    closingSide: p,
    notices: T,
    persistent: !!r,
    openMain: W,
    ask: ne,
    close: N(() => s(!1), []),
    loadEarlier: Z,
    locate: fe,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: M,
    onTurn: be,
    rewrite: q,
    fork: re,
    openSide: ee,
    backToMain: te,
    closeSide: Pe,
    archiveMain: ae,
    listArchived: se,
    viewArchived: ie,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function Oa(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = $g({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function Vg({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = I([]), s = A(0), i = A(r);
  i.current = r;
  const c = () => (s.current += 1, s.current);
  $(() => {
    var p, y;
    if (a([]), !e || !t) return;
    let d = !1;
    const f = (h) => {
      !d && h.length && a((m) => [...m, ...h]);
    };
    return (p = e.threads) == null || p.list(t).then(
      (h) => f(h.map((m) => ({ key: c(), anchor: m.anchor, threadId: m.threadId, title: m.title }))),
      () => {
      }
    ), (y = e.conversations) == null || y.bookMessages(t).then(
      (h) => f(h.map((m) => Oa(m, c(), i.current)).filter((m) => !!m)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = N((d) => {
    const f = d.filter((p) => !p.document_id || p.document_id === t).map((p) => Oa(p, c(), i.current)).filter((p) => !!p);
    f.length && a((p) => [...p.filter((y) => !f.some((h) => h.messageId === y.messageId)), ...f]);
  }, [t]), u = N((d) => a((f) => f.filter((p) => p.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function Jg(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function Xg(e, t, n) {
  var o;
  const r = Gi(e);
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
function Gg({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ g(Yr, { size: 13, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function Yg({ saved: e, onShow: t, onDone: n }) {
  return $(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ g("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ L(Te, { children: [
    /* @__PURE__ */ g(Yr, { size: 13, "aria-hidden": !0 }),
    /* @__PURE__ */ L("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ g(V, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ L("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const Zg = qr(() => import("./ReaderAskPanel-CqsMpxVk.js"));
function Qg({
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
  jumpToBlock: p,
  pdfDocuments: y,
  loadTranslatedPdf: h,
  currentPage: m,
  visibleMode: b,
  activePanel: w = null,
  panelHost: v = null
}) {
  const S = U(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), k = N((B, z, j) => {
    const K = B ? a.find((Y) => Y.itemId === B) : null, Q = K ? st(K, s, z) : null, me = Q && Q.box.page === j ? it(Q, 1, 1) : null;
    return me ? { x: me.left, y: me.top } : null;
  }, [a, s]), E = Vg({ port: e, documentId: n, resetKey: l, pointOf: k }), T = qg({ port: e, book: S, onAppended: E.addRecords }), R = og({ port: e, jobId: r, regions: a, metadata: s, goToPage: u, pdf: y.source, visibleMode: b }), [_, D] = I(null), [M, P] = I(null), x = N(
    (B, z, j, K) => wg({
      pageElement: (B == null ? void 0 : B.closest(`[${Ie}]`)) ?? null,
      clientX: z,
      clientY: j,
      itemId: c(),
      selection: K,
      regions: a,
      bookmarks: i,
      metadata: s
    }),
    [c, a, i, s]
  ), C = N(() => {
    var z;
    const B = Aa(((z = globalThis.getSelection) == null ? void 0 : z.call(globalThis)) ?? null);
    return !B.text || !B.element || !B.rect ? null : x(B.element, B.rect.left + B.rect.width / 2, B.rect.top + B.rect.height / 2, B.text);
  }, [x]), [O, W] = I(null), [ne, G] = I(null), Z = A({ visible: T.visible, pending: T.pending, legacy: M });
  Z.current = { visible: T.visible, pending: T.pending, legacy: M };
  const fe = A(0), le = N((B) => {
    const z = ++fe.current;
    xg(B, { citations: e == null ? void 0 : e.citations, jobId: r, regions: a, metadata: s }).then((j) => {
      z === fe.current && q(j);
    });
  }, [e, r, a, s, T.ask]), q = (B) => {
    const { visible: z, pending: j, legacy: K } = Z.current;
    if (z && !K && j && !ey(j, B)) {
      W(B);
      return;
    }
    W(null), P(null), T.ask(B);
  };
  $(() => {
    (!T.pending || !T.visible) && W(null);
  }, [T.pending, T.visible]);
  const be = U(() => O ? {
    label: ty(O),
    replace: () => {
      W(null), T.setPending(O);
    },
    ...T.extras.length < Yi ? {
      add: () => {
        W(null), T.addExtra(O);
      }
    } : {},
    dismiss: () => W(null)
  } : null, [O, T.extras.length, T.setPending, T.addExtra]);
  $(() => {
    if (!e) return;
    const B = (z) => {
      var Q;
      if (z.key !== "?" || z.metaKey || z.ctrlKey || z.altKey || z.defaultPrevented) return;
      const j = z.target;
      if ((Q = j == null ? void 0 : j.closest) != null && Q.call(j, "input, textarea, select, [contenteditable='true']")) return;
      const K = C();
      K && (z.preventDefault(), z.stopImmediatePropagation(), le(K));
    };
    return window.addEventListener("keydown", B, !0), () => window.removeEventListener("keydown", B, !0);
  }, [e, C, le]);
  const re = A(y);
  re.current = y;
  const ee = A(h);
  ee.current = h;
  const te = N(async ({ page: B, pane: z, region: j, canvas: K }) => {
    var Y;
    const Q = re.current[z] ?? (z === "translated" ? await ((Y = ee.current) == null ? void 0 : Y.call(ee)) ?? null : null);
    let me;
    if (Q)
      me = await em(Q, B, j);
    else {
      const ye = K ?? document.querySelector(`[${Ee}="${z}"] [${Ie}="${B}"] canvas`);
      if (!ye) throw new Error(`第 ${B} 页还没画出来，翻到那一页再试`);
      me = await tm(ye, j);
    }
    return new File([me], nm(B, j), { type: "image/png" });
  }, []), [Pe, se] = I(null), ie = A(T.pending);
  ie.current = T.pending;
  const ae = U(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ g(yl, { size: 15, "aria-hidden": !0 }),
    run: () => {
      const B = ie.current, z = (B == null ? void 0 : B.pane) || (b === "translated" ? "translated" : "source");
      return te({ page: (B == null ? void 0 : B.page) || m() || 1, pane: z, region: Xn });
    }
  }], [te, m, b]), [F, J] = I(!1), [X, ue] = I(""), we = N(async (B) => {
    J(!1), ue("");
    try {
      const z = await te(B), j = x(B.point.target, B.point.x, B.point.y, "");
      se((K) => ({ id: ((K == null ? void 0 : K.id) || 0) + 1, files: [z] })), j ? le({ ...j, itemId: null, sourceText: "", translatedText: "" }) : T.openMain();
    } catch (z) {
      ue(z instanceof Error ? z.message : String(z));
    }
  }, [te, x, le]), pe = N(() => J(!1), []), ce = N(() => {
    ue(""), J((B) => !B);
  }, []), ve = N(async (B) => {
    if (B.threadId && (e != null && e.threads) && n) {
      try {
        const z = await e.threads.get(n, B.threadId);
        P({ anchor: z.anchor || B.anchor, messages: z.messages || [], mark: B });
      } catch {
        P({ anchor: B.anchor, messages: [], mark: B });
      }
      return;
    }
    await de(B.messageId);
  }, [e, n]), de = async (B) => {
    P(null), await T.openMain();
    const z = B ? await T.locate(B) : null;
    z && G((j) => ({ id: z, serial: ((j == null ? void 0 : j.serial) || 0) + 1 }));
  }, H = A(de);
  H.current = de;
  const oe = N((B) => {
    var z;
    return void H.current((z = B.source) == null ? void 0 : z.messageId);
  }, []), ge = U(() => t.enabled ? Gg({
    anchorOf: (B) => Xg(B, k, b === "translated" ? "translated" : "source"),
    sourceOf: (B) => {
      var K;
      const z = (K = T.view.conversation) == null ? void 0 : K.conversation_id, j = B ? T.storedIdOf(B) : null;
      return z && j ? { conversationId: z, messageId: j } : null;
    },
    save: (B, z, j) => {
      t.create(B, z, j).then(
        (K) => D((Q) => ({ note: K, error: "", serial: ((Q == null ? void 0 : Q.serial) || 0) + 1 })),
        (K) => D((Q) => ({ note: null, error: K instanceof Error ? K.message : String(K), serial: ((Q == null ? void 0 : Q.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, k, b, T.view.conversation, T.storedIdOf]), Le = N((B) => {
    u(B.anchor.page, B.anchor.pane, "笔记"), t.setOpen({ id: B.id, editing: !1 }), D(null);
  }, [u, t.setOpen]), De = N((B) => {
    var K;
    if (!e) return [];
    const z = Aa(((K = globalThis.getSelection) == null ? void 0 : K.call(globalThis)) ?? null), j = x(B.target, B.clientX, B.clientY, z.element ? z.text : "");
    return j ? [{
      key: "ask",
      label: j.selection ? "问这段" : "在这里提问",
      hint: j.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: j.selection ? "提问" : void 0,
      onSelect: () => le(j)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        ue(""), J(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !j.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(Jg(j, o))
    }] : []] : [];
  }, [e, x, le, t.enabled, t.startDraft, o]), Ae = M ? {
    anchor: M.anchor,
    messages: M.messages,
    onClose: () => P(null),
    onDelete: e != null && e.threads && M.mark.threadId ? () => {
      e.threads.remove(n, M.mark.threadId).catch(() => {
      }), E.removeMark(M.mark.key), P(null);
    } : void 0
  } : null, Ue = U(() => f ? (B, z) => {
    f(B, z ?? void 0), requestAnimationFrame(() => p(B, "translated"));
  } : null, [f, p]), je = N((B) => Ti(a, B), [a]), [qe, tt] = I(0), Xe = N(({ mode: B, width: z }) => {
    tt(B === "dock" ? Math.round(z) : 0);
  }, []), nt = !T.persistent || !!T.view.conversation || !!T.error, [Ge, lt] = I(0);
  $(() => {
    if (!T.visible) return;
    lt(m());
    let B = 0;
    const z = () => {
      window.clearTimeout(B), B = window.setTimeout(() => lt(m()), 200);
    };
    return document.addEventListener("scroll", z, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", z, { capture: !0 }), window.clearTimeout(B);
    };
  }, [T.visible, m]);
  const Ne = e && (T.visible && nt || M) ? /* @__PURE__ */ g(Kr, { fallback: null, children: /* @__PURE__ */ g(
    Zg,
    {
      port: e,
      jobId: r,
      book: S,
      ask: T,
      legacy: Ae,
      onShowSelection: ({ page: B, pane: z }) => u(B, z, "提问"),
      onJumpToPage: (B) => u(B, void 0, "提问"),
      pageCount: d,
      onLayout: Xe,
      dockTaken: w !== null,
      dockHost: v,
      onEditBlock: Ue,
      canEditBlock: je,
      attachTools: ae,
      attachRequest: Pe,
      reading: Ge > 0 ? { page: Ge, pane: b === "translated" ? "translated" : "source" } : null,
      contextOffer: be,
      focusMessage: ne,
      extraAnswerActions: ge ? [ge] : void 0,
      citations: R.citations
    }
  ) }) : null, Oe = N(() => D(null), []), ze = F || X || _ ? /* @__PURE__ */ L(Te, { children: [
    F ? /* @__PURE__ */ g(_g, { onDone: (B) => void we(B), onCancel: pe }) : null,
    X ? /* @__PURE__ */ L("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => ue(""), children: [
      "截图没成：",
      X
    ] }) : null,
    /* @__PURE__ */ g(Yg, { saved: _, onShow: Le, onDone: Oe })
  ] }) : null, We = T.visible && nt || !!M, Se = T.close, Dt = N(() => {
    if (We) {
      P(null), Se();
      return;
    }
    T.openMain();
  }, [We, Se, T.openMain]);
  return { marks: E.marks, onMark: ve, menuItems: De, panel: Ne, overlay: ze, cropping: F, toggleCrop: ce, open: T.openMain, toggle: Dt, showing: We, reserveRight: We ? qe : 0, enabled: !!e, backToConversation: oe, citationFlash: R.flash, openCitation: R.openRef };
}
function ey(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function ty(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const ny = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function ry() {
  const e = et(), t = U(() => {
    try {
      return Qe().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r } = go(), o = Qg({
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
  }), { marks: a, onMark: s, menuItems: i, panel: c, overlay: l, cropping: u, toggleCrop: d, enabled: f, toggle: p, showing: y, reserveRight: h, backToConversation: m, citationFlash: b, openCitation: w } = o, v = n.enabled;
  $(() => (r.current = f ? { backToConversation: m, openCitation: w } : {}, () => {
    r.current = {};
  }), [r, f, m, w]);
  const S = U(() => f ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: $s,
      pressed: y,
      onClick: p
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: bl,
      place: "bottom",
      pressed: u,
      onClick: d
    }],
    menuItems: i,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: a.length || n.notes.length || n.draft || b ? ({ page: k, width: E, height: T, pane: R }) => /* @__PURE__ */ L(Te, { children: [
      /* @__PURE__ */ g(rg, { flash: b, page: k, pane: R, width: E, height: T }),
      a.length ? /* @__PURE__ */ g(yp, { marks: a, page: k, height: T, onOpen: s }) : null,
      v ? /* @__PURE__ */ g(Jp, { notes: n, page: k, height: T, onBack: m, onCite: w, pane: R, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: ny,
    reserveRight: h,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: u
  } : {}, [f, i, a, s, p, y, h, u, d, v, n, m, e.visibleMode, b, w]);
  return Lt(S), /* @__PURE__ */ L(Te, { children: [
    c,
    l
  ] });
}
const oy = { id: "ask", title: "提问", Component: ry };
function ay({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ g("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ g(V, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function Zi(e) {
  const t = A(!1);
  return e && (t.current = !0), t.current;
}
const sy = qr(() => import("./AnnotationsPanel-Bch4HH8b.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), Qi = { id: po, label: "批注", short: "批注", Icon: Yr, needsJob: !1, width: 340 };
function iy() {
  const e = et(), t = e.activePanel === Qi.id;
  if (!Zi(t)) return null;
  const r = /* @__PURE__ */ g(Kr, { fallback: null, children: /* @__PURE__ */ g(sy, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? Qr(r, e.panelHost) : r;
}
function cy() {
  const { activePanel: e } = et(), { removed: t, undo: n, problem: r } = go();
  return /* @__PURE__ */ L(Te, { children: [
    /* @__PURE__ */ g(iy, {}),
    /* @__PURE__ */ g(ay, { removed: t, onUndo: n }),
    r && e !== po ? /* @__PURE__ */ g("div", { className: "reader-highlight-error", role: "status", children: r }) : null
  ] });
}
const ly = {
  id: "annotations",
  title: "批注",
  Component: cy,
  panels: [Qi]
};
function Lr() {
  try {
    return Qe().translationVersions ?? null;
  } catch {
    return null;
  }
}
function uy(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function dy(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function fy(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function hy({ documentId: e, jobId: t }) {
  const [n, r] = I([]), [o, a] = I(null);
  $(() => {
    r([]);
    const i = Lr();
    if (!i || !e) return;
    let c = !1;
    return i.list(e).then((l) => {
      c || (r(l.versions), a(l.currentVersionId));
    }).catch(() => {
    }), () => {
      c = !0;
    };
  }, [e, t]);
  const s = dy(n, t, o);
  return U(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function my({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = I(null), [s, i] = I(""), [c, l] = I(""), u = A(0);
  $(() => {
    u.current += 1, a(null), i(""), l("");
  }, [e, t]);
  const d = N((y) => {
    const h = Lr(), m = n.find((w) => w.versionId === y);
    if (!h || !m || !e) return;
    const b = ++u.current;
    i(y), l(""), (async () => {
      const w = Qe(), v = await h.resolveJob(e, y);
      if (!v) throw new Error("这一份还没有能读的译文。");
      const S = await w.loadReaderPayload(v, { includeOptionalArtifacts: !0 }), k = w.resolveReaderTranslatedPdfUrl(S.jobPayload, S.manifestPayload);
      if (!k) throw new Error("这一份没有译文 PDF。");
      return { versionId: y, name: m.name, jobId: v, url: k, regions: uy(Rs(S.regionsPayload)) };
    })().then((w) => {
      b === u.current && a(w);
    }).catch((w) => {
      b === u.current && l((w == null ? void 0 : w.message) || "这一份打不开。");
    }).finally(() => {
      b === u.current && i("");
    });
  }, [e, n]), f = N(() => {
    u.current += 1, a(null), i(""), l("");
  }, []), p = N(async () => {
    var m, b;
    const y = Lr();
    if (!y || !o || !e) return;
    try {
      await y.select(e, o.versionId);
    } catch (w) {
      l((w == null ? void 0 : w.message) || "换不过去，请稍后再试。");
      return;
    }
    const h = (m = globalThis.location) == null ? void 0 : m.href;
    h && ((b = globalThis.history) == null || b.replaceState(globalThis.history.state, "", fy(h, o.jobId))), a(null);
  }, [o, e]);
  return U(() => ({
    available: n.length >= 2,
    versions: n,
    readingVersionId: r,
    compared: o,
    loading: s,
    error: c,
    choose: d,
    clear: f,
    adopt: p
  }), [n, r, o, s, c, d, f, p]);
}
function py(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: vl,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ g(Bm, { compare: e, onDone: t })
  } : null;
}
function gy(e) {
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
function yy() {
  var i;
  const e = et(), t = my({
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
    const c = py(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: gy(t) };
  }, [t]);
  return Lt(s), null;
}
const by = { id: "compare", title: "对比版本", Component: yy };
function ec(e) {
  var i;
  if (!e || e.isCollapsed || !e.rangeCount) return [];
  const t = e.getRangeAt(0), n = t.commonAncestorContainer, r = n.nodeType === 3 ? [n] : (() => {
    const c = [], l = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let u = l.nextNode(); u; u = l.nextNode()) t.intersectsNode(u) && c.push(u);
    return c;
  })(), o = [], a = /* @__PURE__ */ new Map();
  for (const c of r) {
    const l = (i = c.parentElement) == null ? void 0 : i.closest(Ar);
    if (!l) continue;
    const u = l.closest(`.${kn}`) ?? l;
    let d = a.get(u);
    d || (d = u.getBoundingClientRect(), a.set(u, d));
    const f = document.createRange();
    if (f.selectNodeContents(c), c === t.startContainer && f.setStart(c, t.startOffset), c === t.endContainer && f.setEnd(c, t.endOffset), !!f.toString().trim())
      for (const p of f.getClientRects()) {
        const y = Math.max(p.left, d.left), h = Math.min(p.right, d.right);
        h - y > 0.5 && o.push({ left: y, top: p.top, right: h, bottom: p.bottom });
      }
  }
  const s = n.nodeType === 1 ? n : n.parentElement;
  for (const c of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!t.intersectsNode(c)) continue;
    const l = c.getBoundingClientRect();
    l.width > 0.5 && o.push({ left: l.left, top: l.top, right: l.right, bottom: l.bottom });
  }
  return dg(o);
}
const Ln = (e) => Math.min(1, Math.max(0, e));
function vy(e, t) {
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
function tc(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(Jn)) || 0;
  return {
    page: Number(e.getAttribute(Ie)) || 0,
    pane: e.getAttribute(Ee) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function wy(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = ec(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${Ie}][${Ee}]`)) {
    const a = tc(o);
    a && r.push(a);
  }
  return vy(n, r);
}
const Sy = ".textLayer", za = 8, ky = 34, Ty = 56;
function Ey(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function mn(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = hg(n);
  if (!r) return null;
  const o = Ji(e);
  if (!o) return null;
  const a = r.closest(`[${Ie}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(Ie)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(Ee)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function yo(e) {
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
const nc = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function Py() {
  const e = mn();
  return e ? [{ key: "copy", label: "复制", hint: nc ? "⌘C" : "Ctrl+C", onSelect: () => {
    yo(e.text);
  } }] : [];
}
function My(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Ry(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function Iy(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function Fa(e, t) {
  const n = Ey(e), r = n == null ? void 0 : n.closest(Sy), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = My(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), c = a.slice(i, Math.min(a.length, s + 61)), l = ug(Ry(c), s - i);
  if (!l) return null;
  const u = Iy(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function xy(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = Fa(t.startContainer, "start"), r = Fa(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function Ay({ menuItemsAt: e }) {
  const t = A(null), n = A(!1), r = A(!1), o = A(0), a = A(e);
  a.current = e;
  const [s, i] = I(null), c = A(null), l = N(() => {
    var k;
    o.current = 0;
    const d = t.current;
    if (!d) return;
    const f = ((k = globalThis.getSelection) == null ? void 0 : k.call(globalThis)) ?? null, p = ec(f), y = d.getBoundingClientRect();
    for (; d.children.length > p.length; ) d.lastElementChild.remove();
    if (p.forEach((E, T) => {
      const R = d.children[T] ?? d.appendChild(document.createElement("div"));
      R.className = "reader-selection-band", R.style.left = `${E.left - y.left}px`, R.style.top = `${E.top - y.top}px`, R.style.width = `${E.right - E.left}px`, R.style.height = `${E.bottom - E.top}px`;
    }), !n.current) return;
    const h = mn(f);
    if (!h || !p.length) {
      n.current = !1, i(null);
      return;
    }
    const m = p[0], b = p[p.length - 1], w = (Math.min(...p.map((E) => E.left)) + Math.max(...p.map((E) => E.right))) / 2 - y.left, v = m.top - y.top - za - ky, S = v >= Ty ? v : b.bottom - y.top + za;
    i((E) => {
      var D;
      const T = E && E.text === h.text ? E.actions : a.current({
        target: h.layer,
        clientX: (m.left + m.right) / 2,
        clientY: (m.top + m.bottom) / 2,
        page: h.page
      }).filter((M) => M.inSelectionBar), R = ((D = c.current) == null ? void 0 : D.offsetWidth) || 220, _ = Math.min(Math.max(w, R / 2 + 8), y.width - R / 2 - 8);
      return E && E.text === h.text && Math.abs(E.left - _) < 0.5 && Math.abs(E.top - S) < 0.5 ? E : { left: _, top: S, text: h.text, page: h.page, pane: h.pane, actions: T };
    });
  }, []), u = N(() => {
    o.current || (o.current = requestAnimationFrame(l));
  }, [l]);
  return $(() => {
    const d = t.current, f = d == null ? void 0 : d.parentElement, p = d == null ? void 0 : d.closest(`.${ei}`);
    if (!d || !f) return;
    const y = () => {
      p && delete p.dataset.selectPane;
    }, h = (v) => {
      var E, T, R;
      const S = v.target;
      if (S && ((E = c.current) != null && E.contains(S))) return;
      n.current = !1, i(null);
      const k = (R = (T = S == null ? void 0 : S.closest) == null ? void 0 : T.call(S, `[${Ie}][${Ee}]`)) == null ? void 0 : R.getAttribute(Ee);
      r.current = !!k && v.button === 0, p && k && v.button === 0 && (p.dataset.selectPane = k);
    }, m = (v) => {
      var E;
      y();
      const S = r.current;
      if (r.current = !1, v.button !== 0 || !S) return;
      const k = ((E = globalThis.getSelection) == null ? void 0 : E.call(globalThis)) ?? null;
      mn(k) && (xy(k), n.current = !0, u());
    }, b = (v) => {
      const S = mn();
      !S || !v.clipboardData || (v.clipboardData.setData("text/plain", S.text), v.preventDefault());
    }, w = (v) => {
      v.key === "Escape" && n.current && (v.stopPropagation(), n.current = !1, i(null));
    };
    return f.addEventListener("pointerdown", h, !0), window.addEventListener("pointerup", m), window.addEventListener("pointercancel", y), document.addEventListener("selectionchange", u), document.addEventListener("copy", b), document.addEventListener("keydown", w), f.addEventListener("scroll", u, { capture: !0, passive: !0 }), window.addEventListener("resize", u), () => {
      y(), o.current && cancelAnimationFrame(o.current), f.removeEventListener("pointerdown", h, !0), window.removeEventListener("pointerup", m), window.removeEventListener("pointercancel", y), document.removeEventListener("selectionchange", u), document.removeEventListener("copy", b), document.removeEventListener("keydown", w), f.removeEventListener("scroll", u, { capture: !0 }), window.removeEventListener("resize", u);
    };
  }, [u]), /* @__PURE__ */ L(Te, { children: [
    /* @__PURE__ */ g("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    s ? /* @__PURE__ */ g(
      Ny,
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
function Ny({ bar: e, onDone: t, ref: n }) {
  const [r, o] = I(!1);
  return $(() => {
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
          V,
          {
            className: "reader-selection-action",
            title: nc ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              yo(e.text).then((a) => o(a));
            },
            children: [
              r ? /* @__PURE__ */ g(Vr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ g(Jr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
              /* @__PURE__ */ g("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((a) => {
          const s = a.icon ?? $s;
          return /* @__PURE__ */ L(
            V,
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
function Ba(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function _y(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const a = e[o];
    if (a.rects.some((s) => t >= s.x - r && t <= s.x + s.w + r && n >= s.y - r && n <= s.y + s.h + r)) return a;
  }
  return null;
}
function Ha(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((a) => a.page === t && a.pane === n && a.text.trim() === o) ?? null;
}
const Ly = 4e3, $y = 104;
function Cy(e, t, n = null) {
  const r = mn();
  if (!r) return [];
  const o = wy().filter((c) => c.pane === "source" || c.pane === "translated");
  if (!o.length) return [];
  const a = r.text.slice(0, Ly), s = o.every((c) => Ha(t.highlights, c.page, c.pane, a)), i = async () => {
    var l, u;
    const c = o.map((d) => {
      const f = d.pane, p = Ha(t.highlights, d.page, f, a);
      if (p) return p;
      const y = d.rects[0], h = Xi(e.regions, e.metadata, f, d.page, { x: y.x + Math.min(y.w, 0.01), y: y.y + y.h / 2 });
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
    icon: Cs,
    onSelect: () => {
      s || i();
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: Ds,
    onSelect: () => void i().then((c) => {
      c && n(c);
    })
  }] : []];
}
function Dy({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const a = A(null), s = A(0), c = r !== null && (o.current !== r.serial || s.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return $(() => {
    if (!c) return;
    const u = r.serial;
    if (s.current === u) return;
    const d = setTimeout(() => {
      var f, p, y;
      o.current = u, s.current = u, (y = (p = (f = a.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : p.scrollIntoView) == null || y.call(p, { block: "center", behavior: "smooth" });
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
function Oy({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
  const [o, a] = I(!1);
  return /* @__PURE__ */ L(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (s) => s.preventDefault(),
      children: [
        t ? /* @__PURE__ */ L(V, { className: "reader-selection-action", title: "给这段写批注", onClick: t, children: [
          /* @__PURE__ */ g(Ds, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ L(V, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          yo(e.highlight.text).then((s) => {
            a(s), s && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ g(Jr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ L(V, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ g(Gr, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }),
          /* @__PURE__ */ g("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function zy() {
  const e = et(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: a, point: s, annotate: i, remove: c } = go(), [l, u] = I(null), d = A(0), f = A(!1);
  f.current = !!l;
  const { shellEl: p, versionId: y } = e;
  $(() => {
    if (!p || !r) return;
    const k = (R) => {
      var x, C, O, W;
      if (R.button !== 0 || !((C = (x = globalThis.getSelection) == null ? void 0 : x.call(globalThis)) != null && C.isCollapsed)) return;
      const _ = (W = (O = R.target) == null ? void 0 : O.closest) == null ? void 0 : W.call(O, `[${Ie}][${Ee}]`), D = _ ? tc(_) : null;
      if (!D) return;
      const M = Ba(t.highlights, D.page, D.pane, y), P = _y(M, (R.clientX - D.left) / D.width, (R.clientY - D.top) / D.height);
      u(P ? { highlight: P, left: Math.max($y, R.clientX), top: Math.max(8, R.clientY - 42) } : null), P && s(`highlight:${P.id}`, "page");
    }, E = () => u(null), T = (R) => {
      R.key !== "Escape" || !f.current || (R.stopPropagation(), E());
    };
    return p.addEventListener("click", k), p.addEventListener("scroll", E, { passive: !0 }), document.addEventListener("keydown", T), () => {
      p.removeEventListener("click", k), p.removeEventListener("scroll", E), document.removeEventListener("keydown", T);
    };
  }, [p, r, t.highlights, y, s]);
  const { highlights: h, add: m } = t, { regions: b, metadata: w } = e, v = N(() => Cy({ regions: b, metadata: w, versionId: y }, { highlights: h, add: m }, o ? i : null), [b, w, y, h, m, o, i]), S = U(() => r ? {
    menuItems: v,
    pageLayer: ({ page: k, pane: E, width: T, height: R, active: _ }) => _ && E !== "compare" ? /* @__PURE__ */ g(Dy, { highlights: Ba(h, k, E, y), width: T, height: R, focus: a, shown: d }) : null
  } : {}, [r, v, h, y, a]);
  return Lt(S), /* @__PURE__ */ L(Te, { children: [
    l ? /* @__PURE__ */ g(
      Oy,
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
const Fy = { id: "highlights", title: "高亮", Component: zy }, By = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', $n = 1.5;
function Hy(e, t) {
  const n = Ke(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function Uy(e) {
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
function jy({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: c } = U(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((p, y) => (p.readingOrder ?? 0) - (y.readingOrder ?? 0));
    for (const p of d) {
      const y = Hy(p, a);
      if (!y) continue;
      const h = st(p, o, "source");
      if (!h || h.box.page !== e) continue;
      const m = it(h, t, n);
      !m || m.width < 2 || m.height < 2 || (!u && ((f = h.pageSize) != null && f.width) && (u = t / h.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: p.itemId,
          translatedText: y.content,
          status: "html",
          kind: y.kind,
          sourceText: p.source.text || "",
          typography: a === "source" && y.kind !== "display_formula" ? { font_family: By } : void 0,
          rect: {
            left: m.left - $n,
            top: m.top - $n,
            width: m.width + $n * 2,
            height: m.height + $n * 2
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
      children: /* @__PURE__ */ g(co, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const Wy = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], Ua = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function Ky() {
  var E;
  const e = et(), [t, n] = I(null), [r, o] = I(0), [a, s] = I(!1), i = U(() => Uy(e.regions), [e.regions]), c = Nu(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", p = ((E = l == null ? void 0 : l.source.background) == null ? void 0 : E.url) || "", [y, h] = I(null);
  $(() => {
    if (h(null), !p) return;
    const T = new AbortController();
    return Xs(p, T.signal).then((R) => {
      !T.signal.aborted && R && h(R);
    }).catch((R) => {
      T.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", R);
    }), () => T.abort();
  }, [p]);
  const m = !e.sourceOnly, { metadata: b, visibleMode: w, setWorkspace: v, translatedPane: S } = e, k = U(() => {
    const T = (R) => {
      n(R), o(Date.now()), R && w === "translated" && v("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: wl,
        pressed: !!t,
        popup: (R) => /* @__PURE__ */ L("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          Wy.filter((_) => _.value !== "translated" || m).map((_) => /* @__PURE__ */ g(
            V,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === _.value,
              title: _.hint,
              onClick: () => {
                T(_.value), R();
              },
              children: _.label
            },
            _.label
          )),
          t === "translated" && d ? /* @__PURE__ */ L(Te, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ L("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              Ua[d.reason] || Ua.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ g(
              V,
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
          t === "translated" && f ? /* @__PURE__ */ L(Te, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ g("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          S.canHtml ? /* @__PURE__ */ L(Te, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ g(
              V,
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
          l ? /* @__PURE__ */ L(Te, { children: [
            /* @__PURE__ */ g("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ g(
              V,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": a,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  s((_) => !_), t || T("translated"), R();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ g("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: R, width: _, height: D, pane: M, active: P }) => !P || M !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ g(
        uo,
        {
          source: l.source,
          page: R,
          width: _,
          height: D,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: y
        }
      ) : /* @__PURE__ */ g(
        jy,
        {
          page: R,
          width: _,
          height: D,
          regions: i.get(R) ?? [],
          metadata: b,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, b, m, w, v, l, a, d, f, u, y, S]);
  return Lt(k), null;
}
const qy = { id: "html-page", title: "HTML 页", Component: Ky }, rc = [
  { key: "danger", label: "红" },
  { key: "accent", label: "墨" },
  { key: "ok", label: "绿" },
  { key: "gold", label: "黄" }
], ja = { pen: 35e-4, highlighter: 0.018 }, Wa = 0.015, $r = "retainpdf.reader.ink.v1:";
function Ka(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem($r + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function Vy(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem($r + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem($r + e);
    } catch {
    }
}
function Jy(e, t, n, r, o, a) {
  const s = Wa * Wa;
  return e.filter((i) => oc(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * a) ** 2 <= s)).map((i) => i.id);
}
function oc(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function Xy(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function Gy(e) {
  const [t, n] = I(null), [r, o] = I(rc[0].key), [a, s] = I(() => Ka(e)), i = A(a), c = A([]);
  $(() => {
    const h = Ka(e);
    i.current = h, s(h), c.current = [];
  }, [e]);
  const l = N((h) => {
    i.current = h, s(h), Vy(e, h);
  }, [e]), u = N((h) => {
    const m = i.current, b = h(m);
    b !== m && (c.current = [...c.current.slice(-49), m], l(b));
  }, [l]), d = N((h) => {
    h.points.length < 1 || u((m) => [...m, { ...h, id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}` }]);
  }, [u]), f = N((h) => {
    h.length && u((m) => m.filter((b) => !h.includes(b.id)));
  }, [u]), p = N((h) => {
    u((m) => m.some((b) => b.page === h) ? m.filter((b) => b.page !== h) : m);
  }, [u]), y = N(() => {
    const h = c.current.pop();
    h && l(h);
  }, [l]);
  return U(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, erase: f, undo: y, clearPage: p }),
    [t, r, a, d, f, y, p]
  );
}
const Yy = [
  { tool: "pen", label: "画笔", Icon: Bn },
  { tool: "highlighter", label: "荧光笔", Icon: Cs },
  { tool: "eraser", label: "橡皮", Icon: Sl }
];
function Zy(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Qy({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ L(Te, { children: [
    Yy.map(({ tool: o, label: a, Icon: s }) => /* @__PURE__ */ g(
      V,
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
    rc.map((o) => /* @__PURE__ */ g(
      V,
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
    /* @__PURE__ */ g(V, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ g(kl, { size: 17, strokeWidth: 2, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ g(
      V,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ g(Gr, { size: 17, strokeWidth: 2, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ g(
      V,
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
function qa({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ g("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ g(Qy, { ink: e, page: t, onPick: n }) });
}
function eb(e) {
  const t = A(e);
  t.current = e, $(() => {
    const n = (r) => {
      if (Zy(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const tb = "reader-ink-layer";
function nb(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function Va({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ g(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: nb(e.points, t, n),
      style: { stroke: `var(--${e.color})`, strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function rb({ page: e, pane: t, width: n, height: r, ink: o }) {
  const [a, s] = I(null), i = A(!1), c = o.strokes.filter((h) => oc(h, e, t)), l = !!o.tool;
  if (!l && !c.length) return null;
  const u = (h) => {
    const m = h.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (h.clientX - m.left) / Math.max(1, m.width))),
      Math.min(1, Math.max(0, (h.clientY - m.top) / Math.max(1, m.height)))
    ];
  }, d = (h, m) => o.erase(Jy(o.strokes, e, t, h, m, r / Math.max(1, n))), f = (h) => {
    if (!o.tool || h.button !== 0) return;
    h.preventDefault(), h.stopPropagation(), h.currentTarget.setPointerCapture(h.pointerId), i.current = !0;
    const [m, b] = u(h);
    o.tool === "eraser" ? d(m, b) : s([[m, b]]);
  }, p = (h) => {
    if (!i.current || !o.tool) return;
    h.stopPropagation();
    const [m, b] = u(h);
    o.tool === "eraser" ? d(m, b) : s((w) => w ? Xy(w, m, b) : [[m, b]]);
  }, y = (h) => {
    i.current && (i.current = !1, h.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: o.color, width: ja[o.tool], points: a }), s(null));
  };
  return /* @__PURE__ */ L(
    "svg",
    {
      className: tb,
      "data-ink-active": l ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      onPointerDown: f,
      onPointerMove: p,
      onPointerUp: y,
      onPointerCancel: y,
      children: [
        c.map((h) => /* @__PURE__ */ g(Va, { stroke: h, width: n, height: r }, h.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ g(Va, { stroke: { tool: o.tool, color: o.color, width: ja[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const ob = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function ab(e) {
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
      dropdown: (t) => /* @__PURE__ */ g(qa, { ink: e, onPick: t })
    }],
    menuSection: ({ page: t, close: n }) => /* @__PURE__ */ g(qa, { ink: e, page: t, onPick: n }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: t, pane: n, width: r, height: o, active: a }) => a ? /* @__PURE__ */ g(rb, { page: t, pane: n, width: r, height: o, ink: e }) : null,
    takesPointer: !!e.tool,
    shortcuts: ob
  };
}
function sb() {
  const e = et(), t = Gy(e.resetKey);
  eb(t);
  const n = U(() => ab(t), [t]);
  return Lt(n), null;
}
const ib = { id: "ink", title: "画笔", Component: sb }, cb = qr(() => import("./ReaderMarkdownPanel-DBLmUGmv.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), ac = { id: "markdown", label: "Markdown", short: "MD", Icon: Tl, needsJob: !0 };
function lb() {
  const e = et(), t = e.activePanel === ac.id;
  if (!Zi(t)) return null;
  const r = /* @__PURE__ */ g(Kr, { fallback: null, children: /* @__PURE__ */ g(cb, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? Qr(r, e.panelHost) : r;
}
const ub = {
  id: "markdown",
  title: "Markdown",
  Component: lb,
  panels: [ac]
}, sc = "reader-xref", Cr = "data-xref", ln = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, db = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${ln})`), fb = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function Dr(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function hb(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function mb(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function pb(e, t, n) {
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
function gb(e, t, n) {
  return (e.find((o) => Ke(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function yb(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = Ke(r), s = mb(r);
    if (a === "formula") {
      for (const y of s.matchAll(fb)) {
        const h = Dr(y[1]);
        h && n({ key: `equation:${h}`, kind: "equation", label: h, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = db.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const l = hb(i[1]), u = Dr(i[2]), d = pb(e, o, l), f = [...d.map((y) => y.itemId), r.itemId], p = new Map(e.map((y, h) => [y.itemId, h]));
    f.sort((y, h) => (p.get(y) ?? 0) - (p.get(h) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: gb(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const bb = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${ln})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${ln})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${ln})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${ln})\s*[）)]`, "g"), kind: () => "equation" }
];
function vb(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of bb) {
    o.lastIndex = 0;
    for (const s of e.matchAll(o)) {
      const i = s.length > 2 ? s[1] : "", c = Dr(s[s.length - 1]), l = `${a(i)}:${c}`;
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
function wb(e, t) {
  return vb(e, t).map((n) => ({ start: n.start, end: n.end, className: sc, attrs: { [Cr]: n.key } }));
}
const Sb = { figure: "图", table: "表", equation: "式" };
function Ja(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${Sb[e.kind]} ${e.label}`;
}
const Xa = { figure: "图", table: "表", formula: "公式", text: "文字" }, bt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function kb(e, t, n) {
  const r = st(e, t, n), o = r ? it(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = xi({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function Tb(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = st(u, t, n), f = d ? it(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = xi({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function Eb(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function Pb(e, t) {
  const n = (o) => {
    const a = Ke(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function Mb({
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
  const c = t.find((M) => M.itemId === e) ?? null, l = U(() => c ? Pb(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = I(bt.indexOf(1)), p = bt[d], y = A(null), [h, m] = I(0);
  Ce(() => {
    const M = y.current;
    if (!M) return;
    const P = () => m(M.clientWidth);
    P();
    const x = typeof ResizeObserver == "function" ? new ResizeObserver(P) : null;
    return x == null || x.observe(M), () => x == null ? void 0 : x.disconnect();
  }, []);
  const b = N((M) => {
    const P = l[u + M];
    P && s(P.itemId);
  }, [l, u, s]);
  $(() => {
    const M = (P) => {
      if (P.key === "Escape")
        P.preventDefault(), i();
      else if (P.key === "ArrowLeft")
        P.preventDefault(), b(-1);
      else if (P.key === "ArrowRight")
        P.preventDefault(), b(1);
      else if (P.key === "+" || P.key === "=")
        P.preventDefault(), f((x) => Math.min(bt.length - 1, x + 1));
      else if (P.key === "-" || P.key === "_")
        P.preventDefault(), f((x) => Math.max(0, x - 1));
      else if (P.key === "0")
        P.preventDefault(), f(bt.indexOf(1));
      else
        return;
      P.stopPropagation();
    };
    return window.addEventListener("keydown", M, !0), () => window.removeEventListener("keydown", M, !0);
  }, [i, b]), $(() => {
    const M = y.current;
    if (!M) return;
    const P = (x) => {
      !x.ctrlKey && !x.metaKey || (x.preventDefault(), f((C) => Math.max(0, Math.min(bt.length - 1, C + (x.deltaY < 0 ? 1 : -1)))));
    };
    return M.addEventListener("wheel", P, { passive: !1 }), () => M.removeEventListener("wheel", P);
  }, []);
  const w = A(null);
  if (!c) return null;
  const v = Ke(c), S = o.map((M) => ({
    pane: M,
    pdf: (M === "translated" && a ? r.source : r[M]) ?? null,
    where: kb(c, n, M)
  })).filter((M) => !!(M.pdf && M.where)), k = 16, E = typeof window > "u" ? 800 : window.innerHeight, T = Math.min(880, E * 0.9) - 56 - 32 - (S.length > 1 ? 26 : 0), R = S.length ? Eb(Math.max(120, (h - k * (S.length - 1) - 32) / S.length), T, S.map((M) => M.where.aspect)) : 0, _ = ((D = S[0]) == null ? void 0 : D.where.page) ?? c.source.page;
  return /* @__PURE__ */ L("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${Xa[v] ?? "这一块"}`, children: [
    /* @__PURE__ */ g("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ L("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ L("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ L("span", { className: "reader-zoom-title", children: [
          Xa[v] ?? "这一块",
          " · 第 ",
          _,
          " 页"
        ] }),
        /* @__PURE__ */ g("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ L("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ g(Mt, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => b(-1), children: /* @__PURE__ */ g(xs, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ g(Mt, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => b(1), children: /* @__PURE__ */ g(Os, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ g(Mt, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((M) => Math.max(0, M - 1)), children: /* @__PURE__ */ g(zs, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ L(V, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(bt.indexOf(1)), children: [
            Math.round(p * 100),
            "%"
          ] }),
          /* @__PURE__ */ g(Mt, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === bt.length - 1, onClick: () => f((M) => Math.min(bt.length - 1, M + 1)), children: /* @__PURE__ */ g(Fs, { size: 16, "aria-hidden": !0 }) }),
          /* @__PURE__ */ g(Mt, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ g(gt, { size: 16, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ g(
        "div",
        {
          ref: y,
          className: "reader-zoom-body",
          onPointerDown: (M) => {
            const P = y.current;
            !P || M.button !== 0 || (w.current = { x: M.clientX, y: M.clientY, left: P.scrollLeft, top: P.scrollTop }, P.setPointerCapture(M.pointerId));
          },
          onPointerMove: (M) => {
            const P = y.current, x = w.current;
            !P || !x || (P.scrollLeft = x.left - (M.clientX - x.x), P.scrollTop = x.top - (M.clientY - x.y));
          },
          onPointerUp: () => {
            w.current = null;
          },
          children: S.length && h ? /* @__PURE__ */ g("div", { className: "reader-zoom-columns", style: { gap: k }, children: S.map(({ pane: M, pdf: P, where: x }) => /* @__PURE__ */ L("figure", { className: "reader-zoom-column", children: [
            S.length > 1 ? /* @__PURE__ */ g("figcaption", { children: M === "source" ? "原文" : "译文" }) : null,
            M === "translated" && a ? /* @__PURE__ */ g(ic, { layout: a, pdf: P, where: x, cssWidth: R * p }) : /* @__PURE__ */ g(
              En,
              {
                className: "reader-zoom-canvas",
                pdf: P,
                page: x.page,
                region: x.fraction,
                cssWidth: R * p,
                label: `${M === "source" ? "原文" : "译文"}第 ${x.page} 页`
              }
            )
          ] }, M)) }) : /* @__PURE__ */ g("p", { className: "reader-zoom-empty", children: h ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function ic({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ L("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ g(En, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ g(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ g(
          uo,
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
const Rb = 380, Ib = 320, Ot = 8;
function xb(e, t, n) {
  const r = Math.max(Ot, Math.min(e.left, n.width - t.width - Ot)), o = e.bottom + Ot, a = o + t.height <= n.height - Ot ? o : Math.max(Ot, e.top - Ot - t.height);
  return { left: r, top: a };
}
function Ab({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const a = e.target.itemIds.map((p) => t.find((y) => y.itemId === p)).filter((p) => !!p);
  if (!a.length) return null;
  const s = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const p of s) {
    const y = p === "translated" && !r.translated ? o : null, h = y ? r.source : r[p], m = h ? Tb(a, n, p) : null;
    if (h && m) {
      i = { pdf: h, where: m, layout: y };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(Rb, Ib / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = xb(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ L("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ L("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ g("span", { children: Ja(e.target) }),
      /* @__PURE__ */ L("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ g(ic, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ g(En, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: Ja(e.target) })
  ] });
}
const Nb = 250;
function _b(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function Lb(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function $b({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, a] = I(null), [s, i] = I({ back: [], forward: [] }), c = A(s);
  c.current = s;
  const l = A(null), u = A({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = N(() => {
    const { shellEl: p, primaryPane: y } = u.current;
    return jt(p, y);
  }, []);
  $(() => {
    if (!e) return;
    const p = (v) => {
      var S, k;
      return (k = (S = v.target) == null ? void 0 : S.closest) == null ? void 0 : k.call(S, `.${sc}`);
    }, y = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, h = (v) => {
      var T;
      const S = p(v);
      if (!S) return;
      const k = u.current.index.get(S.getAttribute(Cr) || "");
      if (!k) return;
      const E = ((T = S.closest("[data-reader-pane]")) == null ? void 0 : T.getAttribute("data-reader-pane")) || u.current.primaryPane;
      y(), l.current = window.setTimeout(() => {
        const R = S.getBoundingClientRect();
        a({ target: k, pane: E, anchor: { left: R.left, top: R.top, right: R.right, bottom: R.bottom } });
      }, Nb);
    }, m = (v) => {
      const S = p(v);
      !S || S.contains(v.relatedTarget) || (y(), a(null));
    }, b = (v) => {
      var R, _;
      const S = p(v);
      if (!S || v.button !== 0 || v.metaKey || v.ctrlKey || v.shiftKey || `${((R = window.getSelection) == null ? void 0 : R.call(window)) || ""}`.trim()) return;
      const k = u.current.index.get(S.getAttribute(Cr) || "");
      if (!k) return;
      v.preventDefault(), v.stopPropagation(), y(), a(null);
      const E = ((_ = S.closest("[data-reader-pane]")) == null ? void 0 : _.getAttribute("data-reader-pane")) || u.current.primaryPane, T = d();
      T && i((D) => _b(D, T)), u.current.follow(k, E);
    }, w = () => {
      y(), a(null);
    };
    return e.addEventListener("pointerover", h), e.addEventListener("pointerout", m), e.addEventListener("click", b, !0), e.addEventListener("scroll", w, { passive: !0 }), () => {
      y(), e.removeEventListener("pointerover", h), e.removeEventListener("pointerout", m), e.removeEventListener("click", b, !0), e.removeEventListener("scroll", w);
    };
  }, [e, d]);
  const f = N((p) => {
    const y = d();
    if (!y) return !1;
    const h = Lb(c.current, y, p);
    if (!h) return !1;
    const { shellEl: m, primaryPane: b } = u.current;
    return Rt(m, h.to, "auto", b) ? (i(h.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: N(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: N(() => f("back"), [f])
  };
}
const Cb = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function Db() {
  const e = et(), t = U(() => yb(e.regions), [e.regions]), { jumpToBlock: n } = e, r = N((s, i) => n(s.itemId, i, "引用"), [n]), o = $b({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = U(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => wb(s, t) : void 0,
    shortcuts: Cb
  }), [t]);
  return Lt(a), /* @__PURE__ */ L(Te, { children: [
    o.preview ? /* @__PURE__ */ g(Ab, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ L(V, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ g(El, { size: 14, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const Ob = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: Db }, Ga = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), cc = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, zb = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function Fb(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function fr([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function Ze(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? Fb(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function rt(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function Ya(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function Bb(e) {
  return e.role === "reviewer" ? `审校${fr(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${fr(e.range)}` : `翻译${fr(e.range)}`;
}
function Hb(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...a,
        pages: { ...a.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${cc[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(l.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        l = Ze(l, r, u.map((d) => d.id), (d) => rt(d, n, "排好版，落到书页上", "done", { status: "done" })), l = { ...l, counts: { ...l.counts, done: l.counts.done + u.length } };
      }
      return l;
    }
    case "items_skipped": {
      let c = a;
      for (const { item_id: l, reason: u } of t.items)
        c = Ze(c, r, [l], (d) => rt(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return c;
    }
    case "batch_sent": {
      const c = a.batches[t.batch_id], l = { role: t.role, section: t.section ?? null, ids: [...(c == null ? void 0 : c.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${l.section ? `（第 ${l.section} 节）` : ""}`;
      return Ze({ ...a, batches: { ...a.batches, [t.batch_id]: l }, stage: Bb(l) }, r, o, (p) => rt(
        p,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return Ze(a, r, o.slice(0, 1), (c) => ({ ...c, status: c.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return Ze(a, r, ((s = a.batches[t.batch_id]) == null ? void 0 : s.ids) ?? o, (c) => rt(c, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const c = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, l = ((i = a.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = Ze(a, r, t.ok_ids, (f) => rt(f, n, l ? `审校看完 · ${c}` : `译好了 · ${c}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = Ze(u, r, d, (f) => rt(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = Ze(a, r, o, (u) => rt(u, n, `${zb[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = Ze(a, r, o.slice(0, 1), (l) => rt(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? Ya(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = Ze(a, r, o.slice(0, 1), (l) => rt(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? Ya(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
    }
    case "item_doubt": {
      const c = Ze(a, r, o.slice(0, 1), (l) => rt(l, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...c, counts: { ...c.counts, doubts: c.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...a, thinking: t.text };
    default:
      return a;
  }
}
function Ub(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function jb(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const Wb = cc, Kb = 1800;
function qb() {
  let e = Ga, t = [];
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
      s && t.push(a), e = Hb(e, a), o();
    },
    finish() {
      e = Ub(e), o();
    },
    reset(a = !0) {
      e = Ga, a || (t = []), o();
    },
    recorded: () => t
  };
}
function Vb(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const c = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), Kb) : 0;
    a += c / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function lc(e, t) {
  return _t(e.subscribe, () => e.get().pages[t]);
}
function Jb(e) {
  return _t(e.subscribe, e.get);
}
function Xb({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = U(() => qb(), [r]), a = _t(o.subscribe, () => o.get().started), [s, i] = I(!0), [c, l] = I(/* @__PURE__ */ new Map()), [u, d] = I(!1), f = A(null), [p, y] = I("");
  $(() => {
    n && y(r);
  }, [n, r]);
  const h = p === r;
  $(() => {
    if (!e || !t || !h) return;
    const b = new AbortController();
    return e.stream(t, { signal: b.signal, onEvent: (w) => o.push(w) }).then(() => {
      b.signal.aborted || o.finish();
    }, () => {
    }), () => b.abort();
  }, [e, t, h, o]), $(() => {
    if (!a || !t) return;
    const b = Ks();
    if (!b) return;
    const w = new AbortController();
    return b.fetchLayout(t, { signal: w.signal }).then(
      (v) => l(new Map(v.pages.map((S) => [S.page_idx, S]))),
      () => {
      }
    ), () => w.abort();
  }, [a, t]), $(() => () => {
    var b;
    return (b = f.current) == null ? void 0 : b.call(f);
  }, [o]);
  const m = N((b) => {
    var w;
    (w = f.current) == null || w.call(f), i(!0), d(!0), f.current = Vb(o, b, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: c, replaying: u, replay: m };
}
const Gb = 58;
function Yb(e) {
  const [t, n] = I(null);
  return Ce(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect();
      n({ top: a.top + Gb, left: a.left + a.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function Zb({ trace: e, shellEl: t, total: n }) {
  const r = Jb(e.store), o = Yb(t), [a, s] = I(0);
  if ($(() => {
    r.counts.terms && s((p) => p + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const p of Object.values(r.pages))
    for (const y of Object.values(p.items)) (y.status === "done" || y.status === "skipped" || y.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return Qr(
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
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ L(Te, { children: [
              /* @__PURE__ */ L(V, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ g(Pl, { size: 12, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ g(V, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ g(V, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ g(gt, { size: 13, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ g("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const Qb = 45, ev = 0.9;
function tv() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function nv(e, t = !0) {
  const n = [...e], r = !t || tv() || typeof requestAnimationFrame != "function", [o, a] = I(r ? n.length : 0), s = A(e), i = A(o);
  return $(() => {
    e.startsWith([...s.current].slice(0, i.current).join("")) || (i.current = 0), s.current = e;
    const c = [...e].length;
    if (r) {
      i.current = c, a(c);
      return;
    }
    let l = 0, u = performance.now();
    const d = (f) => {
      const p = (f - u) / 1e3;
      u = f;
      const y = c - i.current, h = Math.max(Qb, y / ev);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(h * p))), a(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : a(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const Za = {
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
function rv(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function ov({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = nv(e.draft, !n), o = { fontSize: `${t}px` };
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
function av({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ L("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ L("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ g("span", { children: "这一段的经历" }),
      /* @__PURE__ */ g(V, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ g(gt, { size: 13, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ g("ol", { className: "reader-trace-timeline", children: e.history.map((o, a) => /* @__PURE__ */ L("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ g("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ g("span", { children: o.text })
    ] }, a)) })
  ] });
}
function sv({ store: e, pageIdx: t }) {
  const n = lc(e, t);
  if (!n) return null;
  const { done: r, active: o } = jb(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${Wb[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ L("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ g("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ g("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ g("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function iv({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (c - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ L("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && rv(t) ? /* @__PURE__ */ g(ov, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ g(V, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${Za.skipped} · ${t.note}` : Za[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ g("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ g(av, { item: t, onClose: () => o(null) }) : null
  ] });
}
function cv({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = lc(e, o), [s, i] = I(null), c = A(e.get().fxSeq);
  if ($(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ L("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ g(iv, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: l, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ g("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ g(sv, { store: e, pageIdx: o })
  ] });
}
function lv() {
  const e = et(), t = U(() => {
    try {
      return Qe().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = Xb({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, c = U(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = U(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: Ml,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: p }) => f === "source" && p ? /* @__PURE__ */ g(cv, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return Lt(l), o && a ? /* @__PURE__ */ g(Zb, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const uv = { id: "translation-trace", title: "翻译过程", Component: lv }, Zn = [ib, ub, ly, by, Ob, Fy, oy, uv, qy];
function bo(e = Zn) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function dv(e, t = Zn) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function fv(e) {
  const t = ct(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ g(Te, { children: (e.tabs ?? bo()).map(({ id: s, label: i, Icon: c, needsJob: l }) => {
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
function hv(e) {
  const t = ct(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = bo().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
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
    /* @__PURE__ */ g("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: p, onClick: y }) => /* @__PURE__ */ L(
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
        onClick: s,
        children: /* @__PURE__ */ g(gt, { size: 16, strokeWidth: 2.25, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function mv(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function pv(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function gv(e) {
  return e / 100 * window.innerHeight;
}
function yv(e) {
  return e / 100 * window.innerWidth;
}
function bv(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function un({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, a] = bv(n);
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
      r = pv(t, o);
      break;
    }
    case "em": {
      r = mv(t, o);
      break;
    }
    case "vh": {
      r = gv(o);
      break;
    }
    case "vw": {
      r = yv(o);
      break;
    }
  }
  return r;
}
function Be(e) {
  return parseFloat(e.toFixed(3));
}
function Vt({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function Or(e) {
  const { panels: t } = e, n = Vt({ group: e });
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
      const u = un({
        groupSize: n,
        panelElement: o,
        styleProp: a.collapsedSize
      });
      s = Be(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = un({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = Be(u / n * 100);
    }
    let c = 0;
    if (a.minSize !== void 0) {
      const u = un({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      c = Be(u / n * 100);
    }
    let l = 100;
    if (a.maxSize !== void 0) {
      const u = un({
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
function ke(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function zr(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? vv : wv
  );
}
function vv(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function wv(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function uc(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function dc(e, t) {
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
function Sv({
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
    const { x: i, y: c } = dc(r, s), l = e === "horizontal" ? i : c;
    l < a && (a = l, o = s);
  }
  return ke(o, "No rect found"), o;
}
let Cn;
function kv() {
  return Cn === void 0 && (typeof matchMedia == "function" ? Cn = !!matchMedia("(pointer:coarse)").matches : Cn = !1), Cn;
}
function fc(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = zr(
    n,
    Array.from(t.children).filter(uc).map((y) => ({ element: y }))
  ).map(({ element: y }) => y), s = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, p = [];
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
        const m = r.find(
          (b) => b.element === h
        );
        if (m) {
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
              switch (p.length) {
                case 0: {
                  v = [
                    S,
                    k
                  ];
                  break;
                }
                case 1: {
                  const E = p[0], T = Sv({
                    orientation: n,
                    rects: [b, w],
                    targetRect: E.element.getBoundingClientRect()
                  });
                  v = [
                    E,
                    T === b ? k : S
                  ];
                  break;
                }
                default: {
                  v = p;
                  break;
                }
              }
            } else
              p.length ? v = p : v = [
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
              const E = kv() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (k.width < E) {
                const R = E - k.width;
                k = new DOMRect(
                  k.x - R / 2,
                  k.y,
                  k.width + R,
                  k.height
                );
              }
              if (k.height < E) {
                const R = E - k.height;
                k = new DOMRect(
                  k.x,
                  k.y - R / 2,
                  k.width,
                  k.height + R
                );
              }
              const T = y <= l || y > u;
              !i && !T && s.push({
                group: e,
                groupSize: Vt({ group: e }),
                panels: [f, m],
                separator: "width" in S ? void 0 : S,
                rect: k
              }), i = !1;
            }
          }
          c = !1, f = m, p = [];
        }
      } else if (h.hasAttribute("data-separator")) {
        h.ariaDisabled !== null && (i = !0);
        const m = o.find(
          (b) => b.element === h
        );
        m ? p.push(m) : (f = void 0, p = []);
      } else
        c = !0;
  }
  return s;
}
var wt;
class hc {
  constructor() {
    zo(this, wt, {});
  }
  addListener(t, n) {
    const r = Zt(this, wt)[t];
    return r === void 0 ? Zt(this, wt)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = Zt(this, wt)[t];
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
    Fo(this, wt, {});
  }
  removeListener(t, n) {
    const r = Zt(this, wt)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
wt = new WeakMap();
let Wt = {
  cursorFlags: 0,
  state: "inactive"
};
const vo = new hc();
function xt() {
  return Wt;
}
function Tv(e) {
  return vo.addListener("change", e);
}
function Ev(e) {
  const t = Wt, n = { ...Wt };
  n.cursorFlags = e, Wt = n, vo.emit("change", {
    prev: t,
    next: n
  });
}
function Kt(e) {
  const t = Wt;
  Wt = e, vo.emit("change", {
    prev: t,
    next: e
  });
}
const Pv = (e) => e, hr = () => {
}, mc = 1, pc = 2, gc = 4, yc = 8, Qa = 3, es = 12;
let Dn;
function ts() {
  return Dn === void 0 && (Dn = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (Dn = !0)), Dn;
}
function Mv({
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
        if (e && ts()) {
          const a = (e & mc) !== 0, s = (e & pc) !== 0, i = (e & gc) !== 0, c = (e & yc) !== 0;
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
    return ts() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const ns = /* @__PURE__ */ new WeakMap();
function wo(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = ns.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = xt();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = Mv({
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
  ns.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let at = /* @__PURE__ */ new Map();
const bc = new hc();
function Rv(e) {
  at = new Map(at), at.delete(e);
}
function rs(e, t) {
  for (const [n] of at)
    if (n.id === e)
      return n;
}
function kt(e, t) {
  for (const [n, r] of at)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function $t() {
  return at;
}
function So(e, t) {
  return bc.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function pt(e, t, n) {
  const r = at.get(e);
  at = new Map(at), at.set(e, t), bc.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function vc(e) {
  const t = xt();
  let n = !1;
  switch (t.state) {
    case "active":
      Kt({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (wo(e), n = !0, t.hitRegions.forEach((r) => {
        const o = kt(r.group.id, !0);
        pt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function os(e) {
  e.defaultPrevented || vc(e.currentTarget);
}
function Iv(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = dc(n, a.rect);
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
function xv(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function Av(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: is(e),
    b: is(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  ke(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: ss(as(n.a)),
    b: ss(as(n.b))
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
const Nv = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function _v(e) {
  const t = getComputedStyle(wc(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function Lv(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || _v(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || Nv.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function as(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (ke(n, "Missing node"), Lv(n)) return n;
  }
  return null;
}
function ss(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function is(e) {
  const t = [];
  for (; e; )
    t.push(e), e = wc(e);
  return t;
}
function wc(e) {
  const { parentNode: t } = e;
  return xv(t) ? t.host : t;
}
function $v(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function Cv({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!uc(n) || n.contains(e) || e.contains(n))
    return !0;
  if (Av(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if ($v(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function ko(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const a = fc(o), s = Iv(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && Cv({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function Dv(e, t) {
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
function ot(e, t) {
  return $e(e, t) ? 0 : e > t ? 1 : -1;
}
function Ht({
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
  if (ot(r, c) < 0)
    if (a) {
      const l = (o + c) / 2;
      ot(r, l) < 0 ? r = o : r = c;
    } else
      r = c;
  return r = Math.min(i, r), r = Be(r), r;
}
function vn({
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
  ke(u != null, "Invalid first pivot index"), ke(d != null, "Invalid second pivot index");
  let f = 0;
  switch (a) {
    case "keyboard": {
      {
        const h = e < 0 ? d : u, m = n[h];
        ke(
          m,
          `Panel constraints not found for index ${h}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: w,
          minSize: v = 0
        } = m;
        if (w) {
          const S = i[h];
          if (ke(
            S != null,
            `Previous layout not found for panel index ${h}`
          ), $e(S, b)) {
            const k = v - S;
            ot(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      {
        const h = e < 0 ? u : d, m = n[h];
        ke(
          m,
          `No panel constraints found for index ${h}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: w,
          minSize: v = 0
        } = m;
        if (w) {
          const S = i[h];
          if (ke(
            S != null,
            `Previous layout not found for panel index ${h}`
          ), $e(S, v)) {
            const k = S - b;
            ot(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      break;
    }
    default: {
      const h = e < 0 ? d : u, m = n[h];
      ke(
        m,
        `Panel constraints not found for index ${h}`
      );
      const b = i[h], { collapsible: w, collapsedSize: v, minSize: S } = m;
      if (w && ot(b, S) < 0)
        if (e > 0) {
          const k = S - v, E = k / 2, T = b + e;
          ot(T, S) < 0 && (e = ot(e, E) <= 0 ? 0 : k);
        } else {
          const k = S - v, E = 100 - k / 2, T = b - e;
          ot(T, S) < 0 && (e = ot(100 + e, E) > 0 ? 0 : -k);
        }
      break;
    }
  }
  {
    const h = e < 0 ? 1 : -1;
    let m = e < 0 ? d : u, b = 0;
    for (; ; ) {
      const v = i[m];
      ke(
        v != null,
        `Previous layout not found for panel index ${m}`
      );
      const S = Ht({
        overrideDisabledPanels: s,
        panelConstraints: n[m],
        prevSize: v,
        size: 100
      }) - v;
      if (b += S, m += h, m < 0 || m >= n.length)
        break;
    }
    const w = Math.min(Math.abs(e), Math.abs(b));
    e = e < 0 ? 0 - w : w;
  }
  {
    let h = e < 0 ? u : d;
    for (; h >= 0 && h < n.length; ) {
      const m = Math.abs(e) - Math.abs(f), b = i[h];
      ke(
        b != null,
        `Previous layout not found for panel index ${h}`
      );
      const w = b - m, v = Ht({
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
  if (Dv(c, l))
    return o;
  {
    const h = e < 0 ? d : u, m = i[h];
    ke(
      m != null,
      `Previous layout not found for panel index ${h}`
    );
    const b = m + f, w = Ht({
      overrideDisabledPanels: s,
      panelConstraints: n[h],
      prevSize: m,
      size: b
    });
    if (l[h] = w, !$e(w, b)) {
      let v = b - w, S = e < 0 ? d : u;
      for (; S >= 0 && S < n.length; ) {
        const k = l[S];
        ke(
          k != null,
          `Previous layout not found for panel index ${S}`
        );
        const E = k + v, T = Ht({
          overrideDisabledPanels: s,
          panelConstraints: n[S],
          prevSize: k,
          size: E
        });
        if ($e(k, T) || (v -= T - k, l[S] = T), $e(v, 0))
          break;
        e > 0 ? S-- : S++;
      }
    }
  }
  const p = Object.values(l).reduce(
    (h, m) => m + h,
    0
  );
  if (!$e(p, 100, 0.1))
    return o;
  const y = Object.keys(o);
  return l.reduce((h, m, b) => (h[y[b]] = m, h), {});
}
function At(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || ot(e[n], t[n]) !== 0)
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
      ke(c != null, `No layout data found for index ${i}`);
      const l = 100 / o * c;
      r[i] = l;
    }
  let a = 0;
  for (let i = 0; i < t.length; i++) {
    const c = n[i];
    ke(c != null, `No layout data found for index ${i}`);
    const l = r[i];
    ke(l != null, `No layout data found for index ${i}`);
    const u = Ht({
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
      ke(c != null, `No layout data found for index ${i}`);
      const l = c + a, u = Ht({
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
function Sc({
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
        groupSize: p,
        separatorToPanels: y
      }
    ] of c)
      if (l.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: l,
          groupSize: p,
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
    const f = a(), p = l.findIndex((m) => m.id === t), y = p === 0, h = p === l.length - 1;
    if (h && c < f && (y || l.slice(0, p).every((m, b) => {
      const w = d[b];
      return (w == null ? void 0 : w.collapsible) && $e(w.collapsedSize, u[w.panelId]);
    }))) {
      const m = l.slice(0, p).reduce((b, w) => b + u[w.id], 0);
      return {
        ...u,
        [t]: Be(100 - m)
      };
    }
    return vn({
      delta: h ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: h ? [p - 1, p] : [p, p + 1],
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
      groupSize: p,
      layout: y,
      separatorToPanels: h
    } = n(), m = s({
      nextSize: c,
      panels: f.panels,
      prevLayout: y,
      derivedPanelConstraints: d
    }), b = Nt({
      layout: m,
      panelConstraints: d
    });
    At(y, b) || pt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: p,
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
        let p = d.expandToSize ?? u;
        p === 0 && (p = 1), i(p);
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
      const { group: l } = n(), { element: u } = o(), d = Vt({ group: l }), f = un({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), p = Be(f / d * 100);
      i(p);
    }
  };
}
function cs(e) {
  if (e.defaultPrevented)
    return;
  const t = $t();
  ko(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = Sc({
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
function kc({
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
  ke(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  ke(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = kc({ groupId: n.id }).getLayout(), c = vn({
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
function ls(e) {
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
        ke(c, "Matching separator not found");
        const l = i.get(c);
        ke(l, "Matching panels not found");
        const u = l[0], d = a.find(
          (f) => f.panelId === u.id
        );
        if (ke(d, "Panel metadata not found"), d.collapsible) {
          const f = s[u.id], p = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          Pt(t, p - f);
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
        ke(o !== null, "Index not found");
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
function us(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = $t(), n = ko(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((a) => {
    a.separator && (o || (o = !0, a.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const s = t.get(a.group);
    s && r.set(a.group, s.layout);
  }), Kt({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function Tc({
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
    const { group: u, groupSize: d } = l, { orientation: f, panels: p } = u, { disableCursor: y } = u.mutableState;
    let h = 0;
    a ? f === "horizontal" ? h = (t.clientX - a.x) / d * 100 : h = (t.clientY - a.y) / d * 100 : f === "horizontal" ? h = t.clientX < 0 ? -100 : 100 : h = t.clientY < 0 ? -100 : 100;
    const m = r.get(u), b = o.get(u);
    if (!m || !b)
      return;
    const {
      defaultLayoutDeferred: w,
      derivedPanelConstraints: v,
      groupSize: S,
      layout: k,
      separatorToPanels: E
    } = b;
    if (v && k && E) {
      const T = vn({
        delta: h,
        initialLayout: m,
        panelConstraints: v,
        pivotIndices: l.panels.map((R) => p.indexOf(R)),
        prevLayout: k,
        trigger: "mouse-or-touch"
      });
      if (At(T, k)) {
        if (h !== 0 && !y)
          switch (f) {
            case "horizontal": {
              i |= h < 0 ? mc : pc;
              break;
            }
            case "vertical": {
              i |= h < 0 ? gc : yc;
              break;
            }
          }
      } else
        pt(l.group, {
          defaultLayoutDeferred: w,
          derivedPanelConstraints: v,
          groupSize: S,
          layout: T,
          separatorToPanels: E
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= s & Qa : c |= i & Qa, t.movementY === 0 ? c |= s & es : c |= i & es, Ev(c), wo(e);
}
function ds(e) {
  const t = $t(), n = xt();
  switch (n.state) {
    case "active":
      Tc({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function fs(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = xt(), n = $t();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        Kt({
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
      Tc({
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
      const a = ko(e, n);
      a.length === 0 ? t.state !== "inactive" && Kt({
        cursorFlags: 0,
        state: "inactive"
      }) : Kt({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), wo(e.currentTarget);
      break;
    }
  }
}
function hs(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (xt().state) {
      case "hover":
        Kt({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function ms(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || vc(e.currentTarget) && e.preventDefault();
}
function ps(e) {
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
function Ov(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((c) => c.element === t);
  if (!r || !r.onResize)
    return;
  const o = Vt({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: Be(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function zv(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function Fv({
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
        const p = f / 100 * n, y = Be(
          p / t * 100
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
function Bv(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const zt = /* @__PURE__ */ new Map();
function Hv(e) {
  let t = !0;
  ke(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((y) => {
    for (const h of y) {
      const { borderBoxSize: m, target: b } = h;
      if (b === e.element) {
        if (t) {
          const w = Vt({ group: e });
          if (w === 0)
            return;
          const v = kt(e.id);
          if (!v)
            return;
          const S = Or(e), k = v.defaultLayoutDeferred ? ps(S) : v.layout, E = Fv({
            group: e,
            nextGroupSize: w,
            prevGroupSize: v.groupSize,
            prevLayout: k
          }), T = Nt({
            layout: E,
            panelConstraints: S
          });
          if (!v.defaultLayoutDeferred && At(v.layout, T) && zv(
            v.derivedPanelConstraints,
            S
          ) && v.groupSize === w)
            return;
          pt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: S,
            groupSize: w,
            layout: T,
            separatorToPanels: v.separatorToPanels
          });
        }
      } else
        Ov(e, b, m);
    }
  });
  a.observe(e.element), e.panels.forEach((y) => {
    ke(
      !r.has(y.id),
      `Panel ids must be unique; id "${y.id}" was used more than once`
    ), r.add(y.id), y.onResize && a.observe(y.element);
  });
  const s = Vt({ group: e }), i = Or(e), c = e.panels.map(({ id: y }) => y).join(",");
  let l = e.mutableState.defaultLayout;
  l && (Bv(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? ps(i), d = Nt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  zt.set(
    f,
    (zt.get(f) ?? 0) + 1
  );
  const p = /* @__PURE__ */ new Map();
  return fc(e).forEach((y) => {
    y.separator && p.set(y.separator, y.panels);
  }), pt(e, {
    defaultLayoutDeferred: s === 0,
    derivedPanelConstraints: i,
    groupSize: s,
    layout: d,
    separatorToPanels: p
  }), e.separators.forEach((y) => {
    ke(
      !o.has(y.id),
      `Separator ids must be unique; id "${y.id}" was used more than once`
    ), o.add(y.id), y.element.addEventListener("keydown", ls);
  }), zt.get(f) === 1 && (f.addEventListener("contextmenu", os, !0), f.addEventListener("dblclick", cs, !0), f.addEventListener("pointerdown", us, !0), f.addEventListener("pointerleave", ds), f.addEventListener("pointermove", fs), f.addEventListener("pointerout", hs), f.addEventListener("pointerup", ms, !0)), function() {
    t = !1, zt.set(
      f,
      Math.max(0, (zt.get(f) ?? 0) - 1)
    ), Rv(e), e.separators.forEach((y) => {
      y.element.removeEventListener("keydown", ls);
    }), zt.get(f) || (f.removeEventListener(
      "contextmenu",
      os,
      !0
    ), f.removeEventListener(
      "dblclick",
      cs,
      !0
    ), f.removeEventListener(
      "pointerdown",
      us,
      !0
    ), f.removeEventListener("pointerleave", ds), f.removeEventListener("pointermove", fs), f.removeEventListener("pointerout", hs), f.removeEventListener("pointerup", ms, !0)), a.disconnect();
  };
}
function Uv() {
  const [e, t] = I({}), n = N(() => t({}), []);
  return [e, n];
}
function To(e) {
  const t = Ms();
  return `${e ?? t}`;
}
const Ct = typeof window < "u" ? Ce : $;
function pn(e) {
  const t = A(e);
  return Ct(() => {
    t.current = e;
  }, [e]), N(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function Eo(...e) {
  return pn((t) => {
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
function Po(e) {
  const t = A({ ...e });
  return Ct(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const Ec = Xt(null);
function jv(e, t) {
  const n = A({
    getLayout: () => ({}),
    setLayout: Pv
  });
  Wr(t, () => n.current, []), Ct(() => {
    Object.assign(
      n.current,
      kc({ groupId: e })
    );
  });
}
function Pc({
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
  ...p
}) {
  const y = A({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), h = pn((M) => {
    At(y.current.onLayoutChange, M) || (y.current.onLayoutChange = M, c == null || c(M));
  }), m = pn(
    (M, P) => {
      At(y.current.onLayoutChanged, M) || (y.current.onLayoutChanged = M, l == null || l(M, { isUserInteraction: P }));
    }
  ), b = To(i), w = A(null), [v, S] = Uv(), k = A({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), E = Eo(w, a);
  jv(b, s);
  const T = pn(
    (M, P) => {
      const x = xt(), C = rs(M), O = kt(M);
      if (O) {
        let W = !1;
        switch (x.state) {
          case "active": {
            W = x.hitRegions.some(
              (ne) => ne.group === C
            );
            break;
          }
        }
        return {
          flexGrow: O.layout[P] ?? 1,
          pointerEvents: W ? "none" : void 0
        };
      }
      if (n != null && n[P])
        return {
          flexGrow: n == null ? void 0 : n[P]
        };
    }
  ), R = Po({
    defaultLayout: n,
    disableCursor: r
  }), _ = U(
    () => ({
      get disableCursor() {
        return !!R.disableCursor;
      },
      getPanelStyles: T,
      id: b,
      orientation: u,
      registerPanel: (M) => {
        const P = k.current;
        return P.panels = zr(u, [
          ...P.panels,
          M
        ]), S(), () => {
          P.panels = P.panels.filter(
            (x) => x !== M
          ), S();
        };
      },
      registerSeparator: (M) => {
        const P = k.current;
        return P.separators = zr(u, [
          ...P.separators,
          M
        ]), S(), () => {
          P.separators = P.separators.filter(
            (x) => x !== M
          ), S();
        };
      },
      updatePanelProps: (M, { disabled: P }) => {
        const x = k.current.panels.find(
          (W) => W.id === M
        );
        x && (x.panelConstraints.disabled = P);
        const C = rs(b), O = kt(b);
        C && O && pt(C, {
          ...O,
          derivedPanelConstraints: Or(C)
        });
      },
      updateSeparatorProps: (M, {
        disabled: P,
        disableDoubleClick: x
      }) => {
        const C = k.current.separators.find(
          (O) => O.id === M
        );
        C && (C.disabled = P, C.disableDoubleClick = x);
      }
    }),
    [T, b, S, u, R]
  ), D = A(null);
  return Ct(() => {
    const M = w.current;
    if (M === null)
      return;
    const P = k.current;
    let x;
    if (R.defaultLayout !== void 0 && Object.keys(R.defaultLayout).length === P.panels.length) {
      x = {};
      for (const fe of P.panels) {
        const le = R.defaultLayout[fe.id];
        le !== void 0 && (x[fe.id] = le);
      }
    }
    const C = {
      disabled: !!o,
      element: M,
      id: b,
      mutableState: {
        defaultLayout: x,
        disableCursor: !!R.disableCursor,
        expandedPanelSizes: k.current.lastExpandedPanelSizes,
        layouts: k.current.layouts
      },
      orientation: u,
      panels: P.panels,
      resizeTargetMinimumSize: P.resizeTargetMinimumSize,
      separators: P.separators
    };
    D.current = C;
    const O = Hv(C), { defaultLayoutDeferred: W, derivedPanelConstraints: ne, layout: G } = kt(C.id, !0);
    !W && ne.length > 0 && (h(G), m(G, !1));
    const Z = So(b, (fe) => {
      const { defaultLayoutDeferred: le, derivedPanelConstraints: q, layout: be } = fe.next;
      if (le || q.length === 0)
        return;
      const re = C.panels.map(({ id: te }) => te).join(",");
      C.mutableState.layouts[re] = be, q.forEach((te) => {
        if (te.collapsible) {
          const { layout: Pe } = fe.prev ?? {};
          if (Pe) {
            const se = $e(
              te.collapsedSize,
              be[te.panelId]
            ), ie = $e(
              te.collapsedSize,
              Pe[te.panelId]
            );
            se && !ie && (C.mutableState.expandedPanelSizes[te.panelId] = Pe[te.panelId]);
          }
        }
      });
      const ee = xt().state !== "active";
      h(be), ee && m(be, fe.isUserInteraction);
    });
    return () => {
      D.current = null, O(), Z();
    };
  }, [
    o,
    b,
    m,
    h,
    u,
    v,
    R
  ]), $(() => {
    const M = D.current;
    M && (M.mutableState.defaultLayout = n, M.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ g(Ec.Provider, { value: _, children: /* @__PURE__ */ g(
    "div",
    {
      ...p,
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
Pc.displayName = "Group";
function Mo() {
  const e = Tt(Ec);
  return ke(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function Wv(e, t) {
  const { id: n } = Mo(), r = A({
    collapse: hr,
    expand: hr,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: hr
  });
  Wr(t, () => r.current, []), Ct(() => {
    Object.assign(
      r.current,
      Sc({ groupId: n, panelId: e })
    );
  });
}
function Fr({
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
  style: p,
  ...y
}) {
  const h = !!c, m = To(c), b = Po({
    disabled: a
  }), w = A(null), v = Eo(w, s), {
    getPanelStyles: S,
    id: k,
    orientation: E,
    registerPanel: T,
    updatePanelProps: R
  } = Mo(), _ = d !== null, D = pn(
    (C, O, W) => {
      d == null || d(C, c, W);
    }
  );
  Ct(() => {
    const C = w.current;
    if (C !== null) {
      const O = {
        element: C,
        id: m,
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
      return T(O);
    }
  }, [
    i,
    n,
    r,
    o,
    _,
    m,
    h,
    l,
    u,
    D,
    T,
    b
  ]), $(() => {
    R(m, { disabled: a });
  }, [a, m, R]), Wv(m, f);
  const M = () => {
    const C = S(k, m);
    if (C)
      return JSON.stringify(C);
  }, P = _t(
    (C) => So(k, C),
    M,
    M
  );
  let x;
  return P ? x = JSON.parse(P) : o !== void 0 ? x = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : x = { flexGrow: 1 }, /* @__PURE__ */ g(
    "div",
    {
      ...y,
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": m,
      id: m,
      ref: v,
      style: {
        ...Kv,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...x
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
            touchAction: E === "horizontal" ? "pan-y" : "pan-x"
          },
          children: e
        }
      )
    }
  );
}
Fr.displayName = "Panel";
const Kv = {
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
function qv({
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
      layout: vn({
        delta: l - s,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = Nt({
      layout: vn({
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
function Mc({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const c = To(a), l = Po({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = I({}), [f, p] = I("inactive"), [y, h] = I(!1), m = A(null), b = Eo(m, o), {
    disableCursor: w,
    id: v,
    orientation: S,
    registerSeparator: k,
    updateSeparatorProps: E
  } = Mo(), T = S === "horizontal" ? "vertical" : "horizontal";
  Ct(() => {
    const D = m.current;
    if (D !== null) {
      const M = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: D,
        id: c
      }, P = k(M), x = Tv(
        (O) => {
          p(
            O.next.state !== "inactive" && O.next.hitRegions.some(
              (W) => W.separator === M
            ) ? O.next.state : "inactive"
          );
        }
      ), C = So(
        v,
        (O) => {
          const { derivedPanelConstraints: W, layout: ne, separatorToPanels: G } = O.next, Z = G.get(M);
          if (Z) {
            const fe = Z[0], le = Z.indexOf(fe);
            d(
              qv({
                layout: ne,
                panelConstraints: W,
                panelId: fe.id,
                panelIndex: le
              })
            );
          }
        }
      );
      return () => {
        x(), C(), P();
      };
    }
  }, [v, c, k, l]), $(() => {
    E(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, E]);
  let R;
  n && !w && (R = "not-allowed");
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
      "aria-orientation": T,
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
Mc.displayName = "Separator";
const Ro = 30, Io = 65, wn = 50, Vv = 100 - Io, Jv = 100 - Ro;
function Xv(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(Io, Math.max(Ro, t)) : wn;
}
function xo(e) {
  return 100 - e;
}
function Ft(e) {
  return `${e}%`;
}
const Ao = "reader-document", Sn = "reader-assistant", Rc = "retainpdf.reader.ai-split-layout.v1", Gv = {
  [Ao]: xo(wn),
  [Sn]: wn
};
function No(e) {
  const t = Xv(e == null ? void 0 : e[Sn]);
  return {
    [Ao]: xo(t),
    [Sn]: t
  };
}
function Yv() {
  try {
    const e = JSON.parse(localStorage.getItem(Rc) || "null");
    return No(e);
  } catch {
    return Gv;
  }
}
function Zv(e) {
  try {
    localStorage.setItem(Rc, JSON.stringify(No(e)));
  } catch {
  }
}
function mr(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = No(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[Sn]}vw`
  );
}
function Qv() {
  const e = A(null), [t] = I(Yv);
  Ce(() => {
    const o = e.current;
    return mr(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = N((o) => {
    mr(e.current, o);
  }, []), r = N((o, a) => {
    mr(e.current, o), a.isUserInteraction && Zv(o);
  }, []);
  return /* @__PURE__ */ L(
    Pc,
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
          Fr,
          {
            id: Ao,
            defaultSize: Ft(xo(wn)),
            minSize: Ft(Vv),
            maxSize: Ft(Jv)
          }
        ),
        /* @__PURE__ */ g(
          Mc,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ g("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ g(
          Fr,
          {
            id: Sn,
            defaultSize: Ft(wn),
            minSize: Ft(Ro),
            maxSize: Ft(Io)
          }
        )
      ]
    }
  );
}
function ew({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = I(!1);
  if ($(() => {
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
    n ? /* @__PURE__ */ g(V, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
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
function tw({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ g(ew, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ L(Te, { children: [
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
      s ? /* @__PURE__ */ g(V, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: s, children: "重试" }) : null
    ] }) : null
  ] });
}
function nw(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function rw() {
  const [e, t] = I(!1), n = Ms(), r = A(null), o = Bi(), a = U(() => [...Sf, ...up(o)], [o]);
  return $(() => {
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
  }, [e]), $(() => {
    const s = (i) => {
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || nw(i.target)) return;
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
        children: /* @__PURE__ */ g(Rl, { ..._e, "aria-hidden": !0 })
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
const ow = ["source", "sideBySide", "translated"], aw = { source: "", translated: "", sideBySide: "" };
function sw(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = Fn(e.sourceUrl), n = Fn(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return Ul({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function iw(e) {
  const [t, n] = I(() => /* @__PURE__ */ new Set()), r = U(
    () => e ? sw(e) : aw,
    [e]
  ), o = U(
    () => ow.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = N(async (s) => {
    if (!e) return;
    const i = Fn(r[s]);
    if (!(!i || t.has(s)))
      try {
        const c = e.jobId ? Hl(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await jl(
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
        Wl(l), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const cw = {
  source: Ns,
  sideBySide: Xr,
  translated: _s
}, lw = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function uw(e) {
  const t = ct(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = iw(n), i = A(null);
  return $(() => {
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
      /* @__PURE__ */ g(Il, { ..._e, "aria-hidden": !0 }),
      /* @__PURE__ */ g("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ g("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((c) => {
      const l = Xc[c], u = Fn(r[c]), d = a.has(c), f = !!u && !d, p = f ? "" : Gc(c, r), y = cw[c];
      return /* @__PURE__ */ L(
        "button",
        {
          type: "button",
          id: `reader-download-${c}`,
          className: `reader-download-action${d ? " is-busy" : ""}`,
          disabled: !f,
          "aria-label": f ? `下载${l.label}` : p,
          onClick: () => {
            i.current && (i.current.open = !1), s(c);
          },
          children: [
            /* @__PURE__ */ g(y, { ..._e, "aria-hidden": !0 }),
            /* @__PURE__ */ L("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ L("span", { className: "reader-download-action-label", children: [
                lw[c],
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
const dw = "retainpdf:reader:bookmarks:v1:", fw = 200;
function _o() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Ic(e) {
  const t = `${e || ""}`.trim();
  return t ? `${dw}${t}` : "";
}
function hw(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function gn(e, t = _o()) {
  const n = Ic(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = hw(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const Br = /* @__PURE__ */ new Set();
function mw(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Br.add(n), () => {
    Br.delete(n);
  };
}
function Hr(e, t, n) {
  const r = Ic(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, fw);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Br]) a(e);
  return o;
}
function pw(e, t, n = "", { storage: r = _o(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = gn(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? Hr(e, a.filter((i) => i.page !== s), r) : Hr(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function gw(e, t, n = _o()) {
  return Hr(e, gn(e, n).filter((r) => r.page !== t), n);
}
function yw(e, t) {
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
function xc(e, t) {
  const [n, r] = I(() => gn(e));
  $(() => (r(gn(e)), mw(e, () => r(gn(e)))), [e]);
  const o = N((s) => {
    r(pw(e, s, yw(t, s)));
  }, [e, t]), a = N((s) => r(gw(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
function bw({ filled: e }) {
  return /* @__PURE__ */ g(xl, { ..._e, fill: e ? "currentColor" : "none", "aria-hidden": !0 });
}
function vw({ scope: e, currentPage: t, numPages: n, regions: r }) {
  const { bookmarks: o, toggle: a } = xc(e, r);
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
      children: /* @__PURE__ */ g(bw, { filled: i })
    }
  ) });
}
function ww(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function Sw(e) {
  var k;
  const t = ct(), n = Gn(), { mode: r = "compare", modeControls: o } = e, a = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? Tn, s = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, c = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, l = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = (k = e.book) != null && k.on ? e.book : null, d = u ? Math.round(u.zoom * 100) : Xu(a), f = u ? u.zoom > 0.86 : a > oi + 1e-3, p = u ? u.zoom < 3.99 : a < qn - 1e-3, y = Bt(r, Ut()), h = u ? "恢复整本刚好放下" : y >= qn ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", [m, b] = I(!1), [w, v] = I(`${i}`);
  $(() => {
    m || v(`${Math.min(Math.max(i, 1), Math.max(c, 1))}`);
  }, [i, c, m]);
  const S = () => {
    if (b(!1), !l || c <= 0)
      return;
    const E = Number(`${w}`.trim());
    l(gi(E, c));
  };
  return /* @__PURE__ */ L("footer", { className: "reader-bottombar", "data-reader-hud": "true", children: [
    /* @__PURE__ */ L("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ g(
        vw,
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
      /* @__PURE__ */ g("div", { className: "reader-react-hud-group", "aria-label": "页码", children: m ? /* @__PURE__ */ L(
        "form",
        {
          className: "reader-react-hud-page-form",
          onSubmit: (E) => {
            E.preventDefault(), S();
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
                onChange: (E) => v(E.target.value.replace(/[^\d]/g, "")),
                onBlur: S,
                onKeyDown: (E) => {
                  E.key === "Escape" && (E.preventDefault(), b(!1), v(`${i}`));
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
            !l || c <= 0 || (v(`${i}`), b(!0));
          },
          children: c > 0 ? `${Math.min(i, c)} / ${c}` : "—"
        }
      ) }),
      e.searchSlot ? /* @__PURE__ */ g("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      t != null && t.toggleDocDark || e.spread || e.book ? /* @__PURE__ */ L("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
        e.spread ? /* @__PURE__ */ g(
          V,
          {
            className: "reader-react-hud-btn reader-react-hud-spread",
            "aria-pressed": e.spread.on && e.spread.available && !u ? "true" : "false",
            "aria-label": "双页",
            title: u ? "双页：换回上下滚，一行放两页（S）" : ww(e.spread),
            disabled: !e.spread.available,
            onClick: e.spread.onToggle,
            children: /* @__PURE__ */ g(Xr, { ..._e, "aria-hidden": !0 })
          }
        ) : null,
        e.book ? /* @__PURE__ */ g(
          V,
          {
            className: "reader-react-hud-btn reader-react-hud-book",
            "aria-pressed": u ? "true" : "false",
            "aria-label": "书本",
            title: e.book.available ? u ? "书本：开着，再点一下换回上下滚" : "书本：摊开的书，抓着页角翻" : "书本：对照已经是两栏，切到原文或译文再用",
            disabled: !e.book.available,
            onClick: e.book.onToggle,
            children: /* @__PURE__ */ g(Al, { ..._e, "aria-hidden": !0 })
          }
        ) : null,
        t != null && t.toggleDocDark ? /* @__PURE__ */ g(
          V,
          {
            className: "reader-react-hud-btn reader-react-hud-doc-dark",
            "aria-pressed": t.docDark ? "true" : "false",
            "aria-label": t.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
            title: u ? "深色文档：书本里还不能用" : t.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
            disabled: !!u,
            onClick: t.toggleDocDark,
            children: /* @__PURE__ */ g(Nl, { ..._e, "aria-hidden": !0 })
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
            disabled: !f,
            onClick: () => u ? u.onZoom(-1) : s(bn(a, -1)),
            children: /* @__PURE__ */ g(zs, { ..._e, "aria-hidden": !0 })
          }
        ),
        /* @__PURE__ */ L(
          "button",
          {
            type: "button",
            className: "reader-react-hud-btn reader-react-hud-zoom-label",
            "aria-label": `${d}%，点击${h}`,
            title: h,
            onClick: () => u ? u.onZoomReset() : s(y),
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
            onClick: () => u ? u.onZoom(1) : s(bn(a, 1)),
            children: /* @__PURE__ */ g(Fs, { ..._e, "aria-hidden": !0 })
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ L("div", { className: "reader-bottombar-end", children: [
      e.toolsSlot,
      /* @__PURE__ */ g("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", children: /* @__PURE__ */ g(rw, {}) })
    ] })
  ] });
}
function gs(e) {
  var t, n;
  return li(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function kw(e) {
  const [t, n] = I(() => ({
    scope: e,
    panel: gs(He(e))
  }));
  $(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: gs(He(e))
    });
  }, [e]), $(() => {
    t.scope === e && Yt(t.scope, {
      assistantPanel: t.panel,
      // 旧的自由两栏布局已经没有写入者了，恢复时只当迁移来源读一次。
      splitLayout: null
    });
  }, [t, e]);
  const r = N((o) => {
    n((a) => ({
      scope: a.scope,
      panel: typeof o == "function" ? o(a.panel) : o
    }));
  }, []);
  return { panel: t.panel, scope: t.scope, setPanel: r };
}
const Ur = "download-toast";
function Tw({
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
function Ew(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: a = NaN,
    tone: s = "progress"
  } = e;
  if (!t) {
    yr.dismiss(Ur);
    return;
  }
  yr.custom(
    () => /* @__PURE__ */ g(Tw, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: Ur, duration: 1 / 0 }
  );
}
function Pw() {
  const e = N((t) => {
    t && (t.setState = Ew, t.hide = () => yr.dismiss(Ur));
  }, []);
  return /* @__PURE__ */ L(Te, { children: [
    /* @__PURE__ */ g(sl, { position: "bottom-right" }),
    /* @__PURE__ */ g("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const ys = { itemId: null, origin: null };
function Mw() {
  let e = ys;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? ys : { itemId: n, origin: r };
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
const bs = ["ask"];
function Rw(e) {
  const t = (n) => {
    const r = bs.indexOf(n.id);
    return r < 0 ? bs.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
function jr({
  place: e,
  active: t = null,
  extensions: n = Zn
}) {
  const r = e === "side" ? Rw(n) : n, [o, a] = I(null), s = Bi(), i = (f) => {
    var p;
    return (((p = s.find((y) => y.id === f)) == null ? void 0 : p.contribution.toolbarItems) ?? []).filter((y) => (y.place ?? "side") === e);
  }, c = () => a(null), l = (() => {
    if (!o) return null;
    for (const { id: f } of r)
      for (const p of i(f)) {
        if (`${f}:${p.key}:popup` === o && p.popup) return p.popup(c);
        if (`${f}:${p.key}:dropdown` === o && p.dropdown) return p.dropdown(c);
      }
    return null;
  })(), u = A(null);
  $(() => {
    if (!o) return;
    const f = (y) => {
      var h;
      (h = u.current) != null && h.contains(y.target) || c();
    }, p = (y) => {
      y.key === "Escape" && c();
    };
    return document.addEventListener("pointerdown", f, !0), document.addEventListener("keydown", p), () => {
      document.removeEventListener("pointerdown", f, !0), document.removeEventListener("keydown", p);
    };
  }, [o]);
  const d = r.map((f) => {
    const p = i(f.id), y = e === "side" ? bo([f]) : [];
    return !p.length && !y.length ? null : /* @__PURE__ */ L(Vn, { children: [
      p.map((h) => {
        const m = `${f.id}:${h.key}`, b = h.Icon;
        return /* @__PURE__ */ L("span", { className: "reader-bar-tool-group", "data-has-dropdown": h.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ g(
            V,
            {
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": h.label,
              title: h.title || h.label,
              "aria-pressed": !!h.pressed || o === `${m}:popup`,
              "aria-expanded": h.popup ? o === `${m}:popup` : void 0,
              "data-bar-tool": h.key,
              onClick: () => {
                var w;
                if (h.popup) {
                  a((v) => v === `${m}:popup` ? null : `${m}:popup`);
                  return;
                }
                (w = h.onClick) == null || w.call(h), c();
              },
              children: e === "compare" ? /* @__PURE__ */ g(Hn, { ...sa, "aria-hidden": !0 }) : h.mark ?? /* @__PURE__ */ g(b, { ..._e, "aria-hidden": !0 })
            }
          ),
          h.dropdown ? /* @__PURE__ */ g(
            V,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${h.label}：选项`,
              title: `${h.label}的选项`,
              "aria-expanded": o === `${m}:dropdown`,
              "data-bar-tool-caret": h.key,
              onClick: () => a((w) => w === `${m}:dropdown` ? null : `${m}:dropdown`),
              children: /* @__PURE__ */ g(Hn, { ...sa, "aria-hidden": !0 })
            }
          ) : null
        ] }, m);
      }),
      y.length ? /* @__PURE__ */ g(fv, { active: t, tabs: y }) : null
    ] }, f.id);
  }).filter(Boolean);
  return d.length ? /* @__PURE__ */ L("div", { className: `reader-bar-tools is-${e}`, ref: u, role: "group", "aria-label": e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    d,
    l ? /* @__PURE__ */ g("div", { className: "reader-bar-tools-popup", children: l }) : null
  ] }) : null;
}
const vs = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, Iw = [];
function xw({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ L("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ L(V, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ g(Bs, { ..._e, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ g("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function Aw({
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
  const p = ((R = ct()) == null ? void 0 : R.regions) ?? Iw, y = U(() => Jf(p, s), [p, s]), [h, m] = I(-1);
  $(() => m(-1), [s]);
  const b = A(null), w = A(null), v = A(n);
  v.current = n, $(() => {
    if (c) return;
    const _ = (M) => {
      var x, C;
      const P = M.target;
      !P || (x = w.current) != null && x.contains(P) || (C = P.closest) != null && C.call(P, ".reader-finder-toggles, [data-finder-toggle]") || v.current();
    }, D = (M) => {
      M.key === "Escape" && v.current();
    };
    return document.addEventListener("pointerdown", _, !0), document.addEventListener("keydown", D), () => {
      document.removeEventListener("pointerdown", _, !0), document.removeEventListener("keydown", D);
    };
  }, [c]);
  const S = A(null);
  $(() => {
    var _;
    e === "search" && ((_ = b.current) == null || _.focus());
  }, [e, i]), $(() => {
    var _, D, M;
    e === "search" && h >= 0 && ((M = (D = (_ = S.current) == null ? void 0 : _.querySelector('[aria-current="true"]')) == null ? void 0 : D.scrollIntoView) == null || M.call(D, { block: "nearest" }));
  }, [e, h]);
  const k = (_) => {
    const D = y[_];
    D && (m(_), r(D.itemId));
  }, E = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], T = E.includes(e) ? e : "search";
  return /* @__PURE__ */ L("aside", { ref: w, className: "reader-finder", "data-finder-tab": T, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${vs[T]}`, children: [
    /* @__PURE__ */ L("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ g("div", { className: "reader-finder-tabs", role: "tablist", children: E.map((_) => /* @__PURE__ */ L(V, { className: "reader-finder-tab", role: "tab", "aria-selected": T === _, onClick: () => t(_), children: [
        vs[_],
        _ === "issues" && f ? /* @__PURE__ */ g("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, _)) }),
      /* @__PURE__ */ g(V, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ g(gt, { size: 16, strokeWidth: 2.1, "aria-hidden": !0 }) })
    ] }),
    T === "bookmarks" ? l : T === "visited" ? u : T === "issues" ? d : null,
    T !== "search" ? null : /* @__PURE__ */ L(Te, { children: [
      /* @__PURE__ */ L("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ g(
          Zr,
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
              Ri(_.nativeEvent) || (_.key === "Enter" ? (_.preventDefault(), k(Xf(h, y.length, _.shiftKey))) : _.key === "Escape" && (_.preventDefault(), c ? _.currentTarget.blur() : n())), _.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ g("p", { className: "reader-finder-count", "aria-live": "polite", children: y.length === 0 ? "没有找到" : `${h >= 0 ? `第 ${h + 1} / ` : ""}${y.length >= 200 ? "200+ 处，只列前 200 处" : `${y.length} 处`}${h < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ g("ol", { ref: S, className: "reader-finder-list", children: y.map((_, D) => /* @__PURE__ */ g("li", { children: /* @__PURE__ */ L(V, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": D === h ? "true" : void 0, onClick: () => k(D), children: [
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
function Ac(e, t = []) {
  for (const n of e)
    t.push(n), Ac(n.children, t);
  return t;
}
const Nw = 24, an = 28, ws = 15;
function Nc(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function _w(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: Ac(o.children).map((a) => ({ id: a.id, title: a.title, page: a.page, depth: a.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, a = n[n.length - 1];
    r.level > 1 && a ? a.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function Lw(e, t) {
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
function $w(e, t) {
  const n = Nc(e) > Nw, r = Math.max(1, Math.ceil(e.length / an)), o = [];
  if (e.forEach((i, c) => {
    const l = i.id === t.chapterId;
    if (!(c % r !== 0 && !l) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : l ? "chapter" : "" }), !(n && !l)))
      for (const u of i.children)
        u.depth > 2 && !l || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= an) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(an / 2)), o.length - an);
  return o.slice(s, s + an);
}
function Cw(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
const Dw = [];
function Ss({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a }) {
  var D, M;
  const s = ((D = ct()) == null ? void 0 : D.regions) ?? Dw, i = ((M = Gn()) == null ? void 0 : M.currentPage) ?? 1, c = U(() => _w(e, Kf(s)), [e, s]), l = U(() => Lw(c, i), [c, i]), u = U(() => $w(c, l), [c, l]), d = Nc(c), [f, p] = I(""), y = U(() => Cw(c, f), [c, f]), [h, m] = I(() => /* @__PURE__ */ new Set()), b = A(null), w = A(!1), v = () => {
    l.chapterId && !h.has(l.chapterId) && m((P) => new Set(P).add(l.chapterId)), w.current = !0;
  };
  if ($(() => {
    (r || o) && v();
  }, [r, o]), Ce(() => {
    var P, x, C;
    w.current && (w.current = !1, (C = (x = (P = b.current) == null ? void 0 : P.querySelector('[aria-current="location"]')) == null ? void 0 : x.scrollIntoView) == null || C.call(x, { block: "center" }));
  }), !c.length) return null;
  const S = (P) => m((x) => {
    const C = new Set(x);
    return C.has(P) ? C.delete(P) : C.add(P), C;
  }), k = (P, x) => {
    m((C) => C.has(x) ? C : new Set(C).add(x)), P.itemId ? n(P.itemId) : P.page !== null && t(P.page);
  }, E = !!f.trim(), T = (P, x) => /* @__PURE__ */ L(
    V,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(P.depth, 3),
      "aria-current": P.id === l.nodeId ? "location" : void 0,
      disabled: !P.itemId && P.page === null,
      title: P.page === null ? "这条书签没有指到页" : `${P.title}（第 ${P.page} 页）`,
      onClick: () => k(P, x),
      children: [
        /* @__PURE__ */ g("span", { className: "reader-toc-title", children: P.title }),
        P.page !== null ? /* @__PURE__ */ L("span", { className: "reader-toc-page", children: [
          "p.",
          P.page
        ] }) : null
      ]
    }
  ), R = r ? "取消固定" : "固定在左边", _ = /* @__PURE__ */ L(Te, { children: [
    /* @__PURE__ */ L("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ g("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ g(V, { className: "reader-toc-pin", "aria-label": R, title: R, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ g(_l, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) : /* @__PURE__ */ g(As, { size: 14, strokeWidth: 1.75, "aria-hidden": !0 }) })
    ] }),
    d > ws ? /* @__PURE__ */ L("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ g(Bs, { size: 13, "aria-hidden": !0 }),
      /* @__PURE__ */ g(
        Zr,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: f,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (P) => p(P.target.value),
          onKeyDown: (P) => {
            P.stopPropagation(), P.key === "Escape" && (f ? p("") : (P.currentTarget.blur(), r && !o && (a == null || a(!1))));
          }
        }
      ),
      f ? /* @__PURE__ */ g(V, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => p(""), children: /* @__PURE__ */ g(gt, { size: 12, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ g("div", { className: "reader-toc-list", ref: b, children: y.length ? y.map((P) => {
      const x = E || h.has(P.id);
      return /* @__PURE__ */ L("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ L("div", { className: "reader-toc-chapter-row", children: [
          P.children.length ? /* @__PURE__ */ g(
            V,
            {
              className: "reader-toc-caret",
              "aria-expanded": x,
              "aria-label": `${x ? "收起" : "展开"}「${P.title}」`,
              onClick: () => S(P.id),
              children: x ? /* @__PURE__ */ g(Hn, { size: 12, "aria-hidden": !0 }) : /* @__PURE__ */ g(Os, { size: 12, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ g("span", { className: "reader-toc-caret-space" }),
          T(P, P.id)
        ] }),
        x ? P.children.map((C) => /* @__PURE__ */ g("div", { children: T(C, P.id) }, C.id)) : null
      ] }, P.id);
    }) : /* @__PURE__ */ g("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ g("nav", { className: "reader-toc-dock", "aria-label": "目录", children: _ }) : /* @__PURE__ */ L(
    "nav",
    {
      className: "reader-toc-minimap",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : v,
      onKeyDown: (P) => {
        r && P.key === "Escape" && (a == null || a(!1));
      },
      onFocus: (P) => {
        !r && !P.currentTarget.contains(P.relatedTarget) && v();
      },
      children: [
        /* @__PURE__ */ g("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((P) => /* @__PURE__ */ g("span", { className: "reader-toc-bar", "data-kind": P.kind, "data-state": P.state || void 0, "aria-hidden": !0 }, P.id)) }),
        /* @__PURE__ */ g("div", { className: "reader-toc-card", "data-compact": d <= ws ? "true" : void 0, children: _ })
      ]
    }
  );
}
function Ow({ active: e }) {
  return /* @__PURE__ */ L("div", { className: "reader-side-rail", role: "toolbar", "aria-orientation": "vertical", "aria-label": "面板和下载", children: [
    /* @__PURE__ */ g(jr, { place: "side", active: e }),
    /* @__PURE__ */ g("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ g(uw, {})
  ] });
}
function zw(e) {
  const [t, n] = I([]);
  return $(() => {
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
function Fw(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const Bw = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, Hw = ["failed", "content", "layout"];
function Uw(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function jw(e, t, n) {
  const r = zw(e), [o, a] = I(-1);
  $(() => a(-1), [r]);
  const s = N((c) => {
    const l = r[c];
    !l || !n || (a(c), n(l.readerItemId));
  }, [r, n]), i = A({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, $(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || Uw(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: p } = i.current, y = Fw(u, d, f, l.shiftKey);
      y < 0 || (l.preventDefault(), p(y));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: s };
}
function Ww(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Kw(e) {
  var r;
  if (e.shiftKey || Ww(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${ni}`))) return null;
  const n = Number((r = t.closest(`[${Ie}]`)) == null ? void 0 : r.getAttribute(Ie)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function qw({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = A(null);
  if ($(() => {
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
      V,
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
function Vw({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ g("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ L("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ g("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ g(
      V,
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
const _c = "retainpdf:reader:doc-theme:v1", ks = "data-reader-doc";
function Lc() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Jw(e = Lc()) {
  try {
    return (e == null ? void 0 : e.getItem(_c)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function Xw(e, t = Lc()) {
  try {
    t == null || t.setItem(_c, e);
  } catch {
  }
}
function Ts(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(ks, "dark") : t.removeAttribute(ks));
}
function Gw() {
  const [e, t] = I(() => Jw());
  $(() => {
    Ts(e);
  }, [e]), $(() => () => Ts("light"), []);
  const n = N(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return Xw(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function Yw({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = xc(e, t);
  return a.length ? /* @__PURE__ */ g("ol", { className: "reader-finder-list reader-bookmark-list", children: a.map((i) => /* @__PURE__ */ L("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ L(
      V,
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
    /* @__PURE__ */ g(V, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => s(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ g("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function Zw({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ L("div", { className: "reader-issues", children: [
    /* @__PURE__ */ g("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    Hw.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ L("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ L("h4", { children: [
          Bw[o],
          /* @__PURE__ */ g("span", { children: a.length })
        ] }),
        /* @__PURE__ */ g("ol", { children: a.map(({ issue: s, index: i }) => /* @__PURE__ */ g("li", { children: /* @__PURE__ */ L(V, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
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
function Qw(e, t) {
  let n = "";
  const r = (o) => {
    for (const a of o)
      a.page != null && a.page <= t && (n = a.title), r(a.children);
  };
  return r(e), n;
}
function e0(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function t0({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ L("div", { className: "reader-visited", children: [
    /* @__PURE__ */ g("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ g("ol", { className: "reader-finder-list reader-visited-list", children: e.map((a) => {
      const s = Qw(t, a.page);
      return /* @__PURE__ */ g("li", { className: a.page === n ? "is-current" : "", children: /* @__PURE__ */ L(
        V,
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
                e0(a.at, o)
              ] })
            ] }),
            /* @__PURE__ */ g("span", { className: "reader-finder-entry-page", children: a.page })
          ]
        }
      ) }, `${a.page}:${a.at}`);
    }) })
  ] });
}
function n0({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: a, setFinder: s, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: p } = e, y = ct(), h = Gn(), m = (h == null ? void 0 : h.currentPage) ?? 1, b = n.issues.length;
  return /* @__PURE__ */ g(Te, { children: a ? /* @__PURE__ */ g(
    Aw,
    {
      tab: a,
      onTab: s,
      onClose: () => s(null),
      onJump: d,
      query: i,
      onQuery: c,
      term: l,
      focusSignal: u,
      pinned: p,
      bookmarkPane: t ? /* @__PURE__ */ g(
        Yw,
        {
          scope: t,
          regions: y == null ? void 0 : y.regions,
          currentPage: m,
          numPages: (h == null ? void 0 : h.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ g(
        t0,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: m,
          onVisit: (w) => {
            r.mark("去过"), r.restore(w);
          }
        }
      ) : void 0,
      issuesPane: b ? /* @__PURE__ */ g(Zw, { nav: n }) : void 0,
      issueCount: b
    }
  ) : null });
}
function r0({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ g(Te, { children: n ? /* @__PURE__ */ g(
    Mb,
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
function o0(e) {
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
const a0 = 720;
function s0(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= a0;
}
function i0(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function c0(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = I(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = o0({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = af({
    hasOverlayContent: s,
    connection: e.liveTranslation.connection,
    showSource: i.showSource,
    liveTranslationVisible: o,
    assistantOpen: t
  }), l = i.sourceViewOnly, u = i.visibleMode;
  $(() => {
    a(!1);
  }, [e.viewStateKey]), $(() => {
    e.session.jobTerminal && a(!1);
  }, [e.session.jobTerminal]);
  const d = A(null);
  return $(() => {
    d.current !== e.viewStateKey && lf({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function l0(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = sf(e.liveTranslation), i = N(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [c, l] = I(null);
  $(() => {
    a === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = c !== e.viewStateKey && uf({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: a
  }), d = U(() => r.sourcePaneToggle ? /* @__PURE__ */ g(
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
function u0() {
  const [e] = I(rp), t = hp(e), n = cp(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function d0(e, t, n) {
  const r = A(e);
  $(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function f0(e, t, {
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
  translatedPane: p,
  panelHost: y = null,
  goToPage: h
}) {
  const { session: m, panes: b } = e, w = A(e.currentPage);
  w.current = e.currentPage;
  const v = N(() => w.current, []), S = U(() => ({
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
    p
  ]), { contributionStore: k, contributions: E, reserveRight: T } = t, R = U(() => op(E), [E]), _ = U(() => lp(E), [E]), D = U(() => ip(E), [E]), M = U(() => ap(E), [E]), P = sp(E);
  return { readerApi: S, contributionStore: k, contributions: E, pageLayers: R, compareVersion: _, textMarks: D, menuSections: M, pointerTakenId: P, reserveRight: T };
}
function h0() {
  try {
    return Qe().translationEdit ?? null;
  } catch {
    return null;
  }
}
const m0 = "这本书正在处理（翻译或排版），处理完才能改。", p0 = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function g0({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = h0(), s = `${e || ""}`.trim(), i = !!(a && s && r), c = Zf(s), l = !t || yn(t), u = oh(n), [d, f] = I(""), [p, y] = I(null), [h, m] = I(() => /* @__PURE__ */ new Map()), [b, w] = I(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [v, S] = I(() => /* @__PURE__ */ new Map()), [k, E] = I({ phase: "idle" }), T = A({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  $(() => {
    y(null), T.drafts.clear(), T.generation.current = null, S(/* @__PURE__ */ new Map()), E({ phase: "idle" });
  }, [s]), $(() => {
    if (f(""), !i || c || !a) return;
    let O = !1;
    return a.resolveOwnerJobId(s).then((W) => {
      O || f(`${W || s}`.trim() || s);
    }).catch(() => {
      O || f(s);
    }), () => {
      O = !0;
    };
  }, [i, c, a, s]), $(() => {
    if (m(/* @__PURE__ */ new Map()), !a || !d || !u || !l) return;
    let O = !1;
    return a.fetchRevisions(d).then((W) => {
      O || m(ah(W, u));
    }).catch(() => {
    }), () => {
      O = !0;
    };
  }, [a, d, u, l]);
  const R = k.phase === "running" && k.seenActive;
  $(() => {
    if (k.phase === "running") {
      if (!l) {
        R || E({ phase: "running", seenActive: !0 });
        return;
      }
      R && E(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [k.phase, R, l, t]);
  const _ = U(() => {
    const O = new Map(h);
    if (b.renderedAt === u)
      for (const [W, ne] of b.edits) O.set(W, ne);
    return O;
  }, [h, b, u]), D = N((O) => {
    const W = `${O || ""}`.trim();
    W && y({ itemId: W, page: Qf(W) });
  }, []), M = N(() => y(null), []), P = N((O, W) => {
    w((ne) => {
      const G = new Map(ne.renderedAt === u ? ne.edits : []);
      return G.set(O, W), { renderedAt: u, edits: G };
    }), S((ne) => new Map(ne).set(O, (ne.get(O) || 0) + 1));
  }, [u]), x = N(async () => {
    if (!(!a || !s || k.phase === "submitting" || k.phase === "running")) {
      E({ phase: "submitting" });
      try {
        await a.rerender(s), E({ phase: "running", seenActive: !1 }), await o();
      } catch (O) {
        E({ phase: "failed", message: (O == null ? void 0 : O.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, k.phase, o]), C = c ? p0 : !l || k.phase === "running" || k.phase === "submitting" ? m0 : "";
  return U(() => ({
    available: i,
    blockedReason: C,
    port: a,
    ownerJobId: d,
    target: p,
    select: D,
    close: M,
    memory: T,
    pendingEdits: _,
    savedCounts: v,
    markSaved: P,
    rerender: k,
    startRerender: x
  }), [i, C, a, d, p, D, M, T, _, v, P, k, x]);
}
function y0(e, t) {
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
function b0(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = g0({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, c = r.regions, l = a.memory.drafts, u = N((f, p) => {
    Ti(c, f) && (t === "source" && i("compare"), p != null && p.trim() && l.set(f, p), s(f));
  }, [c, s, t, i, l]);
  y0(a.available ? u : null, n);
  const d = U(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [p, y] of a.savedCounts) f.set(p, (f.get(p) || 0) + y);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const v0 = "reader-finder-input";
function w0(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function S0(e, t = typeof window > "u" ? null : window) {
  $(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!w0(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(v0) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const $c = "retainpdf.reader.sidebar.v1", k0 = ["search", "bookmarks", "visited", "issues"], T0 = 900;
function E0() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem($c)) || "{}");
    return { tab: k0.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function P0(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem($c, JSON.stringify(e));
  } catch {
  }
}
function M0() {
  const e = `(min-width: ${T0}px)`, [t, n] = I(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function R0(e, t) {
  const [n] = I(E0), [r, o] = I(null), [a, s] = I(n.tab), c = M0(), l = N((E) => {
    o(E), E && s(E);
  }, []);
  $(() => {
    P0({ tab: r || a });
  }, [r, a]);
  const u = N(() => o((E) => E ? null : a), [a]), d = N((E) => {
    o((T) => T === E ? null : E), s(E);
  }, []), [f, p] = I(""), [y, h] = I("");
  $(() => {
    const E = f.replace(/\s+/gu, " ").trim(), T = window.setTimeout(() => h(E), E ? 150 : 0);
    return () => window.clearTimeout(T);
  }, [f]);
  const [m, b] = I(0), w = N(() => {
    l("search"), b((E) => E + 1);
  }, [l]);
  S0(w);
  const v = N(() => {
    c || o(null);
  }, [c]), S = N((E) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: E }), v();
  }, [e.jumpToAnchor, v, t]), k = N((E) => {
    t == null || t("书签"), e.goToPage(E), v();
  }, [e.goToPage, v, t]);
  return {
    finder: r,
    setFinder: l,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: c,
    findQuery: f,
    setFindQuery: p,
    findTerm: y,
    findFocus: m,
    jumpFromFinder: S,
    jumpToPageFromFinder: k
  };
}
const I0 = 1500, x0 = 30, A0 = 450, Es = { back: [], forward: [], visited: [] };
function Cc(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, x0);
}
function N0(e, t, n) {
  const r = Cc(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function _0(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: a, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: a }
  };
}
function L0(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function $0({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = I(Es), a = A({ shellEl: e, pane: t, history: r });
  a.current = { shellEl: e, pane: t, history: r };
  const s = A(0), i = A(0), c = A(null);
  $(() => {
    o(Es), s.current = 0;
  }, [n]), $(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = N(() => jt(a.current.shellEl, a.current.pane), []), u = N((h) => Rt(a.current.shellEl, h, "auto", a.current.pane), []), d = N((h) => {
    if (i.current) return;
    const m = l();
    if (!m) return;
    const b = Date.now(), w = b - s.current < I0;
    s.current = b, o((v) => N0(v, { ...m, at: b, source: "跳走前" }, w)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const v = l();
      v && !i.current && o((S) => ({ ...S, visited: Cc(S.visited, { ...v, at: Date.now(), source: h }) }));
    }, A0);
  }, [l]), f = N((h, m) => (...b) => {
    d(h), m(...b);
  }, [d]), p = N((h) => {
    const m = l();
    if (!m) return !1;
    const b = _0(a.current.history, { ...m, at: Date.now(), source: "跳走前" }, h);
    return !b || !u(b.to) ? !1 : (s.current = 0, o(b.history), !0);
  }, [l, u]);
  $(() => {
    const h = (m) => {
      !m.altKey || m.metaKey || m.ctrlKey || m.shiftKey || m.defaultPrevented || m.key !== "ArrowLeft" && m.key !== "ArrowRight" || L0(m.target) || p(m.key === "ArrowLeft" ? "back" : "forward") && m.preventDefault();
    };
    return window.addEventListener("keydown", h), () => window.removeEventListener("keydown", h);
  }, [p]);
  const y = N(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: p, here: l, restore: u, pause: y };
}
const C0 = 250, D0 = 6, O0 = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function z0(e) {
  const [t, n] = I(null), r = A(e);
  return r.current = e, $(() => {
    let o = null, a = null, s = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), a = null, !s) return;
      const { from: m, release: b } = s;
      s = null;
      let w = 0;
      const v = () => {
        if (!r.current.restore(m) && w < 6) {
          w += 1, requestAnimationFrame(v);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(m), b();
        });
      };
      v(), n(null), i = !0, c != null && window.clearTimeout(c), c = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (m) => {
      var w, v;
      if (m.button !== 0 || m.pointerType === "touch" || m.metaKey || m.ctrlKey || m.shiftKey || m.altKey) return;
      const b = (v = (w = m.target) == null ? void 0 : w.closest) == null ? void 0 : v.call(w, O0);
      b && (b.classList.contains("reader-xref") && m.preventDefault(), a = { x: m.clientX, y: m.clientY, target: b }, l(), o = window.setTimeout(() => {
        var E, T;
        o = null;
        const S = r.current.here();
        if (!a || !S) return;
        const k = r.current.pause();
        s = { from: S, release: k }, n(S.page), (T = (E = window.getSelection) == null ? void 0 : E.call(window)) == null || T.removeAllRanges(), a.target.click();
      }, C0));
    }, f = (m) => {
      !a || s || Math.hypot(m.clientX - a.x, m.clientY - a.y) > D0 && (l(), a = null);
    }, p = () => {
      s ? u() : (l(), a = null);
    }, y = (m) => {
      i && (i = !1, m.preventDefault(), m.stopPropagation());
    }, h = (m) => {
      m.key === "Escape" && s && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", p, !0), window.addEventListener("pointercancel", p, !0), window.addEventListener("blur", p), window.addEventListener("click", y, !0), window.addEventListener("keydown", h, !0), () => {
      l(), c != null && window.clearTimeout(c), s == null || s.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", p, !0), window.removeEventListener("pointercancel", p, !0), window.removeEventListener("blur", p), window.removeEventListener("click", y, !0), window.removeEventListener("keydown", h, !0);
    };
  }, []), { peekingFrom: t };
}
function F0({ page: e }) {
  return e ? /* @__PURE__ */ L("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function B0(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : si(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function H0(e, t) {
  return t === null || e !== t;
}
function U0(e, t) {
  const { boot: n } = e, r = A(null), o = A(null);
  $(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = He(e.viewStateKey), s = B0({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: Ut()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      H0(e.mode, o.current) && (o.current = null, Yt(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const j0 = [];
function W0(e) {
  const { sessionFiles: t } = e, [n, r] = I({}), o = A({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = N((m, b) => {
    r((w) => ({ ...w, [b]: { url: o.current[b], nodes: m } }));
  }, []), s = U(() => {
    const m = n.source;
    if (m && m.url === t.sourceUrl && m.nodes.length) return m.nodes;
    const b = n.translated;
    return b && b.url === t.translatedUrl && b.nodes.length ? b.nodes : j0;
  }, [n, t.sourceUrl, t.translatedUrl]), i = A({}), [c, l] = I(0), u = N((m, b) => {
    i.current[b] = { url: o.current[b], pdf: m }, l((w) => w + 1);
  }, []), [d, f] = I(null), p = N((m) => f(m), []), y = N(() => f(null), []);
  $(() => f(null), [e.viewStateKey]);
  const h = U(() => {
    const m = (b, w) => {
      const v = i.current[b];
      return v && v.url === w ? v.pdf : null;
    };
    return { source: m("source", t.sourceUrl), translated: m("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: p, closeZoom: y, zoomDocuments: h };
}
const K0 = { top: 60, bottom: 60 };
function Ps(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function q0(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, a) => a + 1), r = await Promise.all(n.map(async (o) => {
    const { width: a, height: s } = (await e.getPage(o)).getViewport({ scale: 1 });
    return a / s;
  }));
  return r.sort((o, a) => o - a)[Math.floor(r.length / 2)];
}
function V0({ book: e }) {
  var f;
  const t = ((f = Gn()) == null ? void 0 : f.numPages) ?? 0, { pdf: n, handle: r, onPage: o, onZoom: a } = e, s = A(null), i = A(null), c = A(e.page);
  c.current = e.page;
  const [l, u] = I("loading");
  $(() => {
    const p = s.current;
    if (!p || !n || t < 1) return;
    let y = null, h = !1;
    u("loading");
    const m = new ResizeObserver(() => y == null ? void 0 : y.resize()), b = () => y == null ? void 0 : y.setBackground(getComputedStyle(p).backgroundColor), w = new MutationObserver(b);
    (async () => {
      const [{ BookStage: k }, E] = await Promise.all([import("./book-stage-DzrEWMKr.js"), q0(n, t)]);
      h || (y = i.current = new k({
        canvas: p,
        pdf: n,
        numPages: t,
        aspect: E,
        room: K0,
        onPage: o,
        onZoom: a,
        page: c.current,
        background: getComputedStyle(p).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      }), r.current = {
        goToPage: (T) => y == null ? void 0 : y.goToPage(T),
        turn: (T) => y == null ? void 0 : y.turn(T),
        zoomBy: (T) => y == null ? void 0 : y.zoomBy(T),
        zoomReset: () => y == null ? void 0 : y.zoomReset()
      }, m.observe(p), w.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), u("ready"));
    })().catch((k) => {
      h || (console.warn("[reader] 书本没打开：", k), u("failed"));
    });
    const v = (k) => {
      k.preventDefault();
      const { deltaX: E, deltaY: T, deltaMode: R, ctrlKey: _, metaKey: D } = k;
      y == null || y.wheel({ ...Ps(k, p), deltaX: E, deltaY: T, deltaMode: R, ctrlKey: _, metaKey: D });
    }, S = (k) => {
      var T;
      if (k.defaultPrevented || k.metaKey || k.ctrlKey || k.altKey || k.shiftKey || k.key !== "ArrowLeft" && k.key !== "ArrowRight") return;
      const E = k.target;
      (T = E == null ? void 0 : E.closest) != null && T.call(E, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || wi(E) || (k.preventDefault(), y == null || y.turn(k.key === "ArrowRight" ? 1 : -1));
    };
    return p.addEventListener("wheel", v, { passive: !1 }), window.addEventListener("keydown", S), () => {
      h = !0, m.disconnect(), w.disconnect(), p.removeEventListener("wheel", v), window.removeEventListener("keydown", S), r.current = null, i.current = null, y == null || y.dispose();
    };
  }, [n, t, r, o, a]);
  const d = (p) => (y) => {
    const h = i.current;
    if (!h || y.button > 0) return;
    p === "pointerDown" && y.currentTarget.setPointerCapture(y.pointerId);
    const { pointerId: m, pointerType: b, buttons: w, width: v, height: S, timeStamp: k, type: E } = y;
    h[p]({ pointerId: m, pointerType: b, buttons: w, width: v, height: S, timeStamp: k, type: E, ...Ps(y, y.currentTarget) });
  };
  return /* @__PURE__ */ L("div", { className: "reader-book", "data-reader-book": l, children: [
    /* @__PURE__ */ g(
      "canvas",
      {
        ref: s,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: d("pointerDown"),
        onPointerMove: d("pointerMove"),
        onPointerUp: d("pointerUp"),
        onPointerCancel: d("pointerUp")
      },
      X0(n)
    ),
    l === "ready" ? null : /* @__PURE__ */ g("p", { className: "reader-book-note", role: "status", children: l === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const pr = /* @__PURE__ */ new WeakMap();
let J0 = 1;
function X0(e) {
  return e ? (pr.has(e) || pr.set(e, J0++), pr.get(e)) : 0;
}
const G0 = 350, Y0 = 300, Z0 = 1200;
function Q0({ persistenceKey: e, available: t, pane: n, documents: r, loadTranslatedPdf: o, currentPage: a, goToPage: s, handle: i }) {
  const [c, l] = I(() => {
    var T;
    return ((T = He(e)) == null ? void 0 : T.book) === !0;
  });
  $(() => {
    var T;
    return l(((T = He(e)) == null ? void 0 : T.book) === !0);
  }, [e]);
  const u = c && t, [d, f] = I(a), [p, y] = I(1), h = A({ page: a, goToPage: s, syncedAt: 0 });
  h.current.page = a, h.current.goToPage = s;
  const m = A(void 0), b = N((T) => {
    T ? (f(h.current.page), y(1)) : m.current && (clearTimeout(m.current), m.current = void 0, f((R) => (queueMicrotask(() => h.current.goToPage(R)), R))), Yt(e, { book: T }), l(T);
  }, [e]), w = N(() => b(!c), [b, c]), v = N((T) => {
    f(T), clearTimeout(m.current), m.current = setTimeout(() => {
      m.current = void 0, Tr(T, "cover") !== Tr(h.current.page, "cover") && (h.current.syncedAt = performance.now(), h.current.goToPage(T));
    }, G0);
  }, []);
  $(() => () => clearTimeout(m.current), []), $(() => {
    if (!u) return;
    i.current || f(a);
    const T = setTimeout(() => {
      var R;
      m.current || performance.now() - h.current.syncedAt < Z0 || (R = i.current) == null || R.goToPage(a);
    }, Y0);
    return () => clearTimeout(T);
  }, [a, u, i]);
  const S = r[n], [k, E] = I(null);
  return $(() => {
    if (E(null), !u || S || n !== "translated") return;
    let T = !1;
    return o().then((R) => {
      T || E(R);
    }), () => {
      T = !0;
    };
  }, [u, S, n, o]), U(
    () => ({ on: u, pdf: S ?? k, page: d, zoom: p, handle: i, setOn: b, toggle: w, onPage: v, onZoom: y }),
    [u, S, k, d, p, i, b, w, v]
  );
}
function eS() {
  const e = vf(), { boot: t, panes: n, session: r } = e, o = $0({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: a } = o, s = z0(o), i = A(null), c = N((he, Fe, yt = "跳转") => {
    var $o;
    a(yt), ($o = i.current) == null || $o.goToPage(he), e.goToPage(he, Fe);
  }, [a, e.goToPage]), l = N((he, Fe, yt = "跳转") => {
    a(yt), e.jumpToAnchor({ block_id: he }, Fe);
  }, [a, e.jumpToAnchor]), u = N((he) => c(he, void 0, "目录"), [c]), d = N((he) => l(he, void 0, "目录"), [l]), f = N((he) => c(he, void 0, "页码"), [c]), p = kw(e.viewStateKey), y = p.panel, h = p.setPanel, m = y !== null, b = u0(), { reserveRight: w } = b, v = m || w > 0, S = y ? dv(y) : 0, k = m ? S : w, E = R0(e, a), { finder: T, findTerm: R } = E, _ = !!T && E.pinned, [D, M] = I(!1), P = D && E.pinned, x = N(() => {
    h(null);
  }, []);
  d0(w, y, x);
  const { liveTranslationVisible: C, setLiveTranslationVisible: O, paneComposition: W, liveToggles: ne, sourceViewOnly: G, visiblePdfMode: Z } = c0(
    e,
    m,
    s0(e.shell.shellWidth, v || _ || P)
  );
  U0(e, G);
  const fe = y || (e.mode === "compare" ? "compare" : "reading"), { docDark: le, toggleDocDark: q } = Gw(), { latestLivePage: be, jumpToLatestLivePage: re, offerCompletion: ee, setCompletionDismissedKey: te, sourcePaneAction: Pe } = l0(e, {
    liveTranslationVisible: C,
    setLiveTranslationVisible: O,
    liveToggles: ne,
    sourceViewOnly: G,
    visiblePdfMode: Z
  }), se = N((he) => {
    const Fe = i0(he, e.liveTranslationAvailable);
    Fe !== null && O(Fe), e.setModeKeepingPage(he);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), ie = N((he) => {
    h(he);
  }, []), [ae] = I(Mw), F = N((he) => e.jumpToAnchor({ block_id: he }), [e.jumpToAnchor]), J = N((he) => l(he, void 0, "待改"), [l]), X = jw(e.sourceOnly ? "" : r.jobId, e.currentPage, J), [ue, we] = I(null), pe = l, { bookmarks: ce, onPdfOutline: ve, onPdfDocument: de, zoomItem: H, setZoomItem: oe, zoomBlock: ge, closeZoom: Le, zoomDocuments: De } = W0(e), { blockEdit: Ae, editBlock: Ue, revisedBlocks: je } = b0(e, Z, ae), [qe, tt] = I(null), Xe = N(() => tt(null), []), nt = hy({ documentId: r.documentId, jobId: r.jobId }), [Ge, lt] = I(!1), Ne = Ge ? null : r.translatedLayout, Oe = e.sessionFiles.translatedUrl, ze = A(null), We = N(() => {
    var he;
    if (!Oe) return Promise.resolve(null);
    if (((he = ze.current) == null ? void 0 : he.url) !== Oe) {
      const Fe = Xs(Oe).catch((yt) => (console.warn("[reader] 译文 PDF 没读到：", yt), ze.current = null, null));
      ze.current = { url: Oe, promise: Fe };
    }
    return ze.current.promise;
  }, [Oe]), Se = Q0({
    persistenceKey: e.viewStateKey,
    available: Z !== "compare" && e.showHud,
    pane: Z === "translated" ? "translated" : "source",
    documents: De,
    loadTranslatedPdf: We,
    currentPage: e.currentPage,
    goToPage: e.goToPage,
    handle: i
  }), Dt = N(() => {
    Se.on && Se.setOn(!1), (!Se.on || e.spread === "off") && e.toggleSpread();
  }, [Se, e.spread, e.toggleSpread]);
  Pf({
    toggleDocDark: Se.on ? void 0 : q,
    mode: Z,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    zoomBook: Se.on ? i : void 0,
    currentPage: Se.on ? Se.page : e.currentPage,
    numPages: n.hudNumPages,
    goToPage: f,
    spread: Se.on ? "cover" : e.layoutSpread,
    toggleSpread: Dt,
    enabled: e.showHud
  });
  const B = U(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: Ge,
      setUsePdf: lt,
      layout: Ne,
      loadPdf: We
    }),
    [r.translatedLayout, Ge, Ne, We]
  ), {
    readerApi: z,
    contributionStore: j,
    contributions: K,
    pageLayers: Q,
    compareVersion: me,
    textMarks: Y,
    menuSections: ye,
    pointerTakenId: xe
  } = f0(e, b, {
    translationVersions: nt,
    bookmarks: ce,
    regionHover: ae,
    assistantPanel: y,
    closeAssistant: x,
    openAssistant: ie,
    visiblePdfMode: Z,
    changeWorkspace: se,
    jumpToBlockIn: pe,
    zoomDocuments: De,
    editBlock: Ae.available && !Ae.blockedReason ? Ue : null,
    translatedPane: B,
    panelHost: ue,
    goToPage: c
  }), Lo = !!xe, [Dc, Oc] = I([]), zc = U(() => ({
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
    regionHover: ae,
    jumpToBlock: F,
    revisedBlocks: je,
    onPdfOutline: ve,
    onPdfDocument: de,
    zoomBlock: ge,
    textMarks: Y,
    pageLayers: Q,
    editBlock: Ae.available ? Ue : void 0,
    blockEdit: Ae,
    editShowsSource: Z !== "compare",
    findTerm: T === "search" ? R : "",
    compareVersion: me,
    translatedLayout: Ne,
    pointerTaken: Lo,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: G,
    download: e.download,
    goToPage: f,
    assistant: { select: ie, close: x },
    docDark: le,
    toggleDocDark: q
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
    ae,
    F,
    je,
    ve,
    de,
    ge,
    Y,
    Q,
    Ae,
    Ue,
    Z,
    T,
    R,
    me,
    Ne,
    Lo,
    e.sourceOnly,
    G,
    e.download,
    f,
    ie,
    x,
    le,
    q
  ]), Fc = U(() => ({
    currentPage: Se.on ? Se.page : e.currentPage,
    numPages: n.hudNumPages
  }), [Se.on, Se.page, e.currentPage, n.hudNumPages]), Bc = [
    ei,
    `is-workspace-${fe}`,
    m ? "is-assistant-open" : "",
    T ? "is-finder-open" : "",
    _ ? "is-sidebar-pinned" : "",
    P ? "is-toc-docked" : "",
    W.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ g(dp, { api: z, store: j, children: /* @__PURE__ */ g(mm, { value: zc, hud: Fc, children: /* @__PURE__ */ L(
    "div",
    {
      className: Bc,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": fe,
      "data-pointer-taken": xe || void 0,
      onContextMenu: (he) => {
        const Fe = Kw(he);
        if (!Fe) return;
        const yt = [
          ...Py(),
          ...Ta(K, { target: he.target, clientX: he.clientX, clientY: he.clientY, page: Fe.page })
        ];
        !yt.length && !ye.length || (he.preventDefault(), Oc(yt), tt(Fe));
      },
      children: [
        /* @__PURE__ */ L("div", { className: "reader-workspace", children: [
          P ? /* @__PURE__ */ g(Ss, { bookmarks: ce, onJumpPage: u, onJumpBlock: d, pinned: !0, docked: !0, onPinChange: M }) : null,
          /* @__PURE__ */ g(n0, { state: E, bookmarkScope: e.viewStateKey, issues: X, journal: o, outline: ce }),
          /* @__PURE__ */ L("div", { className: "reader-stage", children: [
            /* @__PURE__ */ g(
              np,
              {
                mode: Z,
                documentReady: !!r.jobId,
                sourceViewOnly: G,
                onModeChange: se,
                compareExtra: /* @__PURE__ */ g(jr, { place: "compare" }),
                liveTranslation: ne.topBarPill ? {
                  visible: C,
                  state: e.liveTranslation,
                  onToggle: () => O((he) => !he),
                  latestPage: C ? be : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: re
                } : null,
                completion: ee ? {
                  onOpenCompare: () => {
                    te(e.viewStateKey), se("compare");
                  }
                } : null,
                start: /* @__PURE__ */ g(_f, { onBeforeClose: r.prepareClose })
              }
            ),
            P ? null : /* @__PURE__ */ g(Ss, { bookmarks: ce, onJumpPage: u, onJumpBlock: d, pinned: D, onPinChange: M }),
            /* @__PURE__ */ g(Ow, { active: y }),
            /* @__PURE__ */ g(Ay, { menuItemsAt: (he) => Ta(K, he) }),
            /* @__PURE__ */ g(
              qm,
              {
                paneComposition: W,
                markdownSplit: m,
                assistantSplit: v,
                fixedPanelWidth: S,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: Pe
              }
            ),
            Se.on ? /* @__PURE__ */ g(V0, { book: Se }) : null,
            /* @__PURE__ */ g(tw, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ g(
              Sw,
              {
                mode: Z,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ g(xw, { open: T, onToggle: E.toggleSidebar, issueCount: X.issues.length }),
                leftSlot: /* @__PURE__ */ g(Vw, { edit: Ae }),
                toolsSlot: /* @__PURE__ */ g(jr, { place: "bottom" }),
                spread: { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: Z !== "compare", onToggle: Dt },
                book: {
                  on: Se.on,
                  available: Z !== "compare",
                  zoom: Se.zoom,
                  onToggle: Se.toggle,
                  onZoom: (he) => {
                    var Fe;
                    return (Fe = i.current) == null ? void 0 : Fe.zoomBy(he);
                  },
                  onZoomReset: () => {
                    var he;
                    return (he = i.current) == null ? void 0 : he.zoomReset();
                  }
                }
              }
            )
          ] }),
          /* @__PURE__ */ L(
            "aside",
            {
              className: "reader-dock",
              hidden: !v,
              "data-dock": k ? "extension" : m ? "panel" : void 0,
              style: k ? { "--reader-dock-width": `${k}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ g(hv, { active: y }),
                /* @__PURE__ */ g("div", { className: "reader-dock-body", ref: we })
              ]
            }
          )
        ] }),
        m && !S ? /* @__PURE__ */ g(Qv, {}) : null,
        /* @__PURE__ */ g(
          r0,
          {
            session: r,
            zoomDocuments: De,
            translatedLayout: Ne,
            zoomItem: H,
            setZoomItem: oe,
            closeZoom: Le,
            visiblePdfMode: Z
          }
        ),
        /* @__PURE__ */ g(qw, { menu: qe, onClose: Xe, actions: Dc, sections: ye }),
        /* @__PURE__ */ g(Bp, { extensions: Zn }),
        /* @__PURE__ */ g(Pw, {}),
        /* @__PURE__ */ g(F0, { page: s.peekingFrom })
      ]
    }
  ) }) });
}
function MS() {
  return /* @__PURE__ */ g(eS, {});
}
export {
  qp as N,
  kS as P,
  MS as R,
  eS as a,
  TS as b,
  ES as c,
  $g as d,
  Gi as e,
  Np as f,
  Ap as g,
  go as h,
  Ri as i,
  wS as j,
  SS as k,
  Uo as l,
  Hp as m,
  jp as n,
  vS as o,
  yS as p,
  ct as q,
  bS as r,
  PS as s,
  et as u
};
//# sourceMappingURL=ReaderApp-DR19wlcq.js.map

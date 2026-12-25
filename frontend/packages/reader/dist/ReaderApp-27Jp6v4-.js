var su = Object.defineProperty;
var Na = (e) => {
  throw TypeError(e);
};
var iu = (e, t, n) => t in e ? su(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var ct = (e, t, n) => iu(e, typeof t != "symbol" ? t + "" : t, n), _a = (e, t, n) => t.has(e) || Na("Cannot " + n);
var sn = (e, t, n) => (_a(e, t, "read from private field"), n ? n.call(e) : t.get(e)), La = (e, t, n) => t.has(e) ? Na("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), Ca = (e, t, n, r) => (_a(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as D, jsx as h, Fragment as Ie } from "react/jsx-runtime";
import { useState as N, useEffect as O, useMemo as W, useCallback as C, useRef as I, useLayoutEffect as $e, memo as on, createContext as Ot, useContext as wt, Fragment as hr, forwardRef as cu, useImperativeHandle as No, useSyncExternalStore as Ft, Component as lu, Suspense as mr, lazy as pr, useId as Ii } from "react";
import { pdfjs as xn, Page as uu, Document as du } from "react-pdf";
import { requireAdapter as an, getReaderAdapters as Qe } from "./adapters.js";
import { resolveReaderDownloadName as fu, resolveReaderDownloadUrls as hu, READER_PROGRESS_COPY as mt, trimString as or, READER_DOWNLOAD_ACTIONS as mu, disabledReason as pu } from "./runtime/state.js";
import { r as gu, b as yu } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as Gr, isFinishedJobStatus as Pn } from "@retainpdf/domain/job";
import { n as Ai, d as bu, f as Rr, k as $a, b as wu, c as vu, j as Xe, p as st, g as ku, l as at, i as gr, e as Su, r as Tu } from "./reader-regions-BmqHsJ-I.js";
import { fetchDocumentReading as Eu } from "@retainpdf/api/documents";
import { isReaderTransportError as xu, createReaderTransportError as Pu } from "./contracts.js";
import { toast as Zr, Toaster as Mu } from "sonner";
import { BackIcon as Ni, BAR_ICON as ve, EditIcon as _i, ITEM_ICON as Re, EnlargeIcon as Ru, DoneIcon as ar, CloseIcon as ft, CopyIcon as _o, UpIcon as Iu, DownIcon as Au, HistoryIcon as Nu, LoadingIcon as _u, SourceIcon as Li, CompareIcon as Ci, TranslatedIcon as $i, LiveIcon as Lu, ArrowDownIcon as Cu, FinishedIcon as $u, StickyIcon as Lo, SMALL_ICON as yr, AskIcon as Co, DeleteIcon as br, AnnotateIcon as Cn, AttachPageIcon as Du, CropIcon as Ou, VersionsIcon as Fu, HighlightIcon as Bu, HtmlPageIcon as zu, UndoIcon as Di, InkIcon as Da, MarkdownIcon as Hu, PrevIcon as $o, NextIcon as Oi, ZoomOutIcon as Fi, ZoomInIcon as Bi, BoardIcon as zi, PlayIcon as Uu, TraceIcon as ju, HelpIcon as Hi, DownloadIcon as Wu, BookmarkedIcon as Ku, BookmarkIcon as qu, MoreIcon as Vu, CaretIcon as Qr, CARET_ICON as sr, SpreadIcon as Xu, BookIcon as Yu, DocDarkOnIcon as Ju, DocDarkIcon as Gu, SearchIcon as Ui, PinnedIcon as Zu, PinIcon as Qu, CaretRightIcon as ed, PapersIcon as td, RedoIcon as nd, LampIcon as rd, ClosedBookIcon as od } from "@retainpdf/icons";
import { Button as X, Textarea as Do, IconButton as At, Input as Oo, SegmentedControl as Ir } from "@retainpdf/ui";
import { e as ji, m as ad, a as Wi, c as sd } from "./markdown-math-B8jhIfTG.js";
import { createPortal as wr } from "react-dom";
const id = (...e) => {
  var t, n;
  return ((n = (t = Qe()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, cd = "", ld = Object.freeze({
  progress: "retainpdf-reader-progress"
}), Fo = (e) => {
  var t, n;
  return ((n = (t = Qe()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, VT = (...e) => {
  var n;
  return (((n = Qe()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, XT = () => {
  var e, t;
  return ((t = (e = Qe()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, pt = () => an("defaultReaderDataPort"), Oa = () => an("defaultReaderPageConfigPort"), Fa = {
  get apiPrefix() {
    return pt().apiPrefix;
  },
  fetchProtected: (...e) => pt().fetchProtected(...e),
  loadMarkdownPayload: (e) => pt().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => pt().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => pt().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => pt().loadJobPayload(e),
  loadReaderPayload: (e, t) => pt().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => pt().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return pt().liveTranslation;
  }
}, Ki = {
  messageTargetOrigin: () => Oa().messageTargetOrigin(),
  readerJobId: () => Oa().readerJobId()
}, qi = () => {
  var e;
  return ((e = Qe()) == null ? void 0 : e.liveTranslation) ?? null;
}, nn = () => {
  var t;
  const e = Qe();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, Ge = () => {
  const e = Qe();
  if (e != null && e.sessionData) return e.sessionData;
  const t = e == null ? void 0 : e.defaultReaderDataPort;
  if (!t) throw new Error("Reader adapter missing: defaultReaderDataPort (call setReaderAdapters)");
  return {
    loadReaderPayload: t.loadReaderPayload,
    // 旧宿主 / 测试替身可能没有这个方法：缺了就是 undefined，session 照旧一并加载。
    loadReaderOptionalArtifacts: t.loadReaderOptionalArtifacts,
    loadJobPayload: t.loadJobPayload,
    fetchDocumentByJobId: (...n) => an("fetchDocumentByJobId")(...n),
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
}, ud = (...e) => {
  var t, n;
  return ((n = (t = Qe()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, dd = () => {
  var e, t;
  return ((t = (e = Qe()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, fd = (...e) => {
  var t, n;
  return ((n = (t = Qe()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, hd = (...e) => {
  var t, n;
  return ((n = (t = Qe()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? fu(...e);
}, md = (...e) => {
  var t, n;
  return ((n = (t = Qe()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? hu(...e);
}, pd = (...e) => an("downloadProtectedResource")(...e), gd = (...e) => an("failDownloadToast")(...e), YT = (e, t) => an("resolveMarkdownAssetUrl")(e, t), Ba = "/api/v1", Vi = 2 * 1024 * 1024, yd = [500, 2e3];
function Xi(e, { onFailure: t, retryDelays: n = yd } = {}) {
  const r = new xn.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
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
let za = !1;
function Yi() {
  if (za)
    return;
  const e = nn().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (xn.GlobalWorkerOptions.workerSrc = e, za = !0);
}
const bd = 48 * 1024 * 1024;
function wd(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const vd = 2, Ze = /* @__PURE__ */ new Map();
function eo(e, t) {
  Ze.delete(e), Ze.set(e, t);
}
function Ha(e) {
  if (Ze.size < vd) return;
  const t = Ze.keys().next().value;
  t && Ze.delete(t);
}
async function kd(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function Bo(e, t = nn().fetchProtected, n = {}) {
  var u, d, f, m, v, b, p, k, g;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (Ze.has(r)) {
    const y = Ze.get(r);
    return eo(r, y), y;
  }
  const o = new AbortController(), a = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", a, { once: !0 });
  let s;
  try {
    s = await t(r, { signal: o.signal });
  } finally {
    (v = (m = n.signal) == null ? void 0 : m.removeEventListener) == null || v.call(m, "abort", a);
  }
  if (!s.ok) {
    const y = new Error(`读取 PDF 失败 (${s.status})`);
    y.status = s.status;
    const w = await kd(s);
    throw w && (y.reason = w), y;
  }
  const i = Sd(r, s, t);
  if (i) {
    o.abort();
    const y = { ranged: i };
    return Ha(), Ze.set(r, y), y;
  }
  (p = (b = n.signal) == null ? void 0 : b.addEventListener) == null || p.call(b, "abort", a, { once: !0 });
  let c;
  try {
    c = await s.arrayBuffer();
  } finally {
    (g = (k = n.signal) == null ? void 0 : k.removeEventListener) == null || g.call(k, "abort", a);
  }
  const l = { data: new Uint8Array(c) };
  return Ze.has(r) ? eo(r, l) : (Ha(), Ze.set(r, l)), l;
}
function Sd(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < bd ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const Td = { file: null, loading: !1, error: "" }, Ed = { file: null, loading: !0, error: "" };
function xd(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = N(null);
  if (O(() => {
    if (t || !n) return;
    const s = Ze.get(n);
    if (s) {
      eo(n, s);
      return;
    }
    const i = new AbortController();
    return Bo(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Td;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = Ze.get(n);
  return a ? { file: a, loading: !1, error: "" } : Ed;
}
async function Ji(e, t) {
  Yi();
  const n = await Bo(Fo(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = nn(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: Vi,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await xn.getDocument({ ...o, data: n.data }).promise;
  let a = () => {
  };
  const s = new Promise((c, l) => a = l);
  s.catch(() => {
  });
  const i = xn.getDocument({ ...o, range: Xi(n.ranged, { onFailure: (c) => a(c) }) });
  try {
    return await Promise.race([i.promise, s]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function Pd() {
  const e = () => {
    var r;
    return gu(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = N(e);
  return O(() => {
    var i, c, l, u;
    const r = () => n(e()), o = (c = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : c.bind(globalThis.history), a = (u = (l = globalThis.history) == null ? void 0 : l.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let s = !1;
    if (o && a)
      try {
        const d = (f) => function(...m) {
          const v = f.apply(this, m);
          return r(), globalThis.dispatchEvent(new Event("pushstate")), globalThis.dispatchEvent(new Event("replacestate")), globalThis.dispatchEvent(new Event("locationchange")), v;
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
function Md() {
  const e = Pd(), t = W(() => fd(Ki), [e]), n = W(() => dd(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Rd(e) {
  const {
    routeDocumentId: t,
    jobId: n,
    sessionIdentity: r,
    sessionIdentityRef: o,
    documentIdRef: a,
    sessionJobIdRef: s,
    switchToSourceMode: i
  } = e, [c, l] = N({
    documentId: "",
    jobId: ""
  }), [u, d] = N({
    documentId: "",
    jobId: ""
  }), f = c.documentId === t ? c.jobId : "", m = u.documentId === t ? u.jobId : "", v = n || f, [b, p] = N({
    jobId: "",
    documentId: ""
  }), k = b.jobId === v ? b.documentId : "", g = t || k, y = !!t && !v, [w, S] = N(null), P = (w == null ? void 0 : w.sessionIdentity) === r && w.documentId === g ? w : null, T = y || !!P, R = C((L) => {
    const x = `${L.documentId || ""}`.trim();
    if (!x || a.current && a.current !== x) return;
    if (!a.current && s.current)
      p({
        jobId: s.current,
        documentId: x
      });
    else if (!a.current)
      return;
    const E = `${L.revision || ""}`.trim() || `${Date.now()}`;
    S({
      documentId: x,
      revision: E,
      sessionIdentity: o.current
    }), i();
  }, []);
  O(() => {
    S((L) => L && L.sessionIdentity !== r ? null : L);
  }, [r]);
  const M = C((L) => {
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
    rejectedDocumentJobId: m,
    sessionJobId: v,
    resolvedJobDocument: b,
    setResolvedJobDocument: p,
    jobDocumentId: k,
    documentId: g,
    sourceOnly: y,
    committedDocumentSource: w,
    setCommittedDocumentSource: S,
    activeCommittedDocumentSource: P,
    sourceViewOnly: T,
    refreshCommittedDocument: R,
    applyIdentityEvent: M
  };
}
function Ua(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Id(e) {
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
function ja(e, t) {
  return Fo(Gr(e, t));
}
function Gi(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function Ad(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !Gi(a, t))
      return a.replace(/\.pdf$/i, "");
  }
  return "";
}
function to({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: ld.progress,
        stage: n,
        percent: e,
        text: t
      },
      Ki.messageTargetOrigin()
    );
  } catch {
  }
}
function ir(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), to({ percent: t, text: n, stage: r });
}
function Nd(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, c] = N(null), [l, u] = N(null), [d, f] = N(""), [m, v] = N(0), b = d === n ? i : null, p = d === n ? l : null, k = Ua(b), g = Pn(k), y = C(() => {
    v((M) => M + 1);
  }, []), w = C((M) => {
    c(M.jobPayload), u(M.manifestPayload), f(M.sessionIdentity);
  }, []), S = C((M) => {
    c(null), u(null), f(M);
  }, []), P = I(""), T = I(""), R = C(async () => {
    const M = o.current;
    if (!M || P.current === M) return;
    const L = Ge().loadJobPayload;
    if (typeof L != "function") return;
    const x = a.current.value;
    P.current = M;
    try {
      const E = await L(M);
      if (s.current || a.current.value !== x || o.current !== M || !E || typeof E != "object")
        return;
      const A = Ua(E);
      c(E), f(r.current), !Pn(A) && T.current === M && (T.current = ""), A === "succeeded" && T.current !== M && (T.current = M, v(($) => $ + 1));
    } catch {
    } finally {
      P.current === M && (P.current = "");
    }
  }, []);
  return O(() => {
    T.current = "";
  }, [n]), O(() => {
    if (!t || g || !b) return;
    const M = window.setInterval(() => {
      document.visibilityState !== "hidden" && R();
    }, 1e3);
    return () => window.clearInterval(M);
  }, [g, R, b, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: b,
    scopedManifestPayload: p,
    jobStatus: k,
    jobTerminal: g,
    jobRefreshRevision: m,
    refreshJobArtifacts: y,
    refreshJobStatus: R,
    publishPayload: w,
    clearPayload: S
  };
}
function no(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function _d(e, t) {
  e(t), no(t);
}
function Ld(e) {
  const [t, n] = N(e ? "source" : "compare"), r = C((a) => {
    e && a !== "source" || (n(a), no(a));
  }, [e]), o = C((a) => {
    _d(n, a);
  }, []);
  return O(() => (e && document.documentElement.classList.add("reader-source-only"), no(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Wa(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function Cd(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Wa(n.active_job_id),
    activeVersionId: Wa(n.active_version_id)
  };
}
function $d(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function Dd(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function Od(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const Fd = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function Bd(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = Fd.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function zd(e) {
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
async function ro(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: a, setBoot: s } = e;
  if (!t || a.isInactive())
    return null;
  ir(s, r, n, "download");
  const i = await Bo(t, nn().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (ir(s, o, n, "download"), i);
}
async function Hd(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  ir(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let a = null, s = null;
  t && o.push(
    ro({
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
    ro({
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
function Ud(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function jd({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Eu,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(Ud(o.href, t, a)), !0);
}
function Wd(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const De = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, zo = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [De(t[0]), De(t[1]), De(t[2])];
};
function cn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function Zi(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(De(t.index));
  if (n < 0 || !(De(t.width) > 0) || !(De(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(De) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: zo(c.fill) }] : [];
  }), o = Ka(t.blocks), a = Ar(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: Ar([c.cover])[0] ?? null, rules: Ar(c.rules), blocks: Ka(c.blocks) }] : [];
  });
  return { index: n, width: De(t.width), height: De(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function Ar(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(De) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: zo(n.fill) }] : [];
  });
}
function Ka(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = De(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((a) => {
      const s = a, i = (Array.isArray(s.items) ? s.items : []).flatMap((c) => {
        const l = c;
        return typeof l.tex == "string" ? [{
          x: De(l.x),
          tex: l.tex,
          display: !!l.display,
          w: De(l.w),
          h: De(l.h),
          d: De(l.d),
          ...typeof l.svg == "string" && l.svg ? { svg: l.svg } : {}
        }] : typeof l.t == "string" && l.t ? [{
          x: De(l.x),
          t: l.t,
          ...l.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof l.font == "string" && l.font ? { font: l.font } : {}
        }] : [];
      });
      return { text: `${s.text || ""}`, x: De(s.x), baseline: De(s.baseline), width: De(s.width), justified: !!s.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: zo(n.color), lines: o }];
  });
}
function Kd(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = Zi(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function qd(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: De(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return Kd(a, o);
}
const Vd = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), Xd = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function Yd(e) {
  const t = `${e || ""}`.trim();
  return Vd.has(t) ? t : "not_kept";
}
const qa = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, Jd = (e) => `RPR ${e}`;
async function oo(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = qa(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: Yd(a.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const k of Array.isArray(a.pages) ? a.pages : []) {
    const g = k, y = Math.floor(De(g.index));
    y >= 0 && c.set(y + 1, `${g.url || `${r}/pages/${y}`}`);
  }
  const l = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((k) => {
    const g = k;
    return g.family && g.url ? [{ key: `${g.key || ""}` || void 0, family: Jd(`${g.family}`), weight: De(g.weight) || 400, url: `${g.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((k) => `${k}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((k) => Math.floor(De(k))) : [], m = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(k) {
      const g = f.indexOf(k - 1);
      return g >= 0 ? g + 1 : null;
    }
  } : null, v = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new Map(), p = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: m,
    loadPage(k) {
      const g = c.get(k);
      if (!g) return Promise.resolve(null);
      let y = v.get(k);
      return y || (y = n(g).then(async (w) => w.ok ? Zi(qa(await w.json())) : null).catch(() => null), v.set(k, y)), y;
    },
    loadMath(k) {
      let g = b.get(k);
      return g || (g = n(`${r}/${k.replace(/^\/+/, "")}`).then(async (y) => y.ok ? y.text() : null).catch(() => null), b.set(k, g)), g;
    },
    async loadFont(k) {
      const g = await n(k.url);
      if (!g.ok) throw new Error(`字体 HTTP ${g.status}`);
      return g.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: p };
}
function Gd(e, t = fetch) {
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
function Qi(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const Va = /* @__PURE__ */ new Set();
async function Zd(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (Va.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), Va.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function ec(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await Zd(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function Qd() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const ef = 5e3, tf = 360;
function tc() {
  try {
    const e = Fa.fetchProtected;
    return {
      apiPrefix: Fa.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? Fo(t) : t, n))
    };
  } catch {
    return null;
  }
}
function nf(e, t) {
  const [n, r] = N({ status: "idle" }), [o, a] = N(0), s = I(Qd()).current, i = I(tc()).current;
  O(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const v = await qd(s);
        d = v ? Gd(v) : null;
      } else {
        const v = await oo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!v.source) {
          if (u) {
            const b = Xd.has(v.reason || "");
            r((p) => p.status === "generating" || b ? { status: "generating" } : { status: "unavailable", reason: v.reason || "not_kept", generate: v.generate });
          }
          return;
        }
        d = v.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, m = await ec(f.fonts, (v) => f.loadFont(v));
      if (u) {
        if (!m) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: Qi(f.fonts) });
      }
    })().catch((d) => {
      console.warn("[render-layout] 版面没读到：", d), u && r({ status: "unavailable", reason: "failed", generate: null });
    }), () => {
      u = !1;
    };
  }, [s, t, e, i, o]);
  const c = n.status === "unavailable" ? n.generate : null, l = C(() => {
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
  return O(() => {
    if (n.status !== "generating" || !i) return;
    let u = 0;
    const d = setInterval(() => {
      if (u += 1, u > tf) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      oo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((m) => m + 1));
      }).catch(() => {
      });
    }, ef);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const rf = 3e3, of = ["erase", "tables"];
function af(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function sf(e) {
  return !!(e && e.fonts.length && of.every((t) => e.features.has(t)));
}
async function cf(e, { signal: t, waitMs: n = rf } = {}) {
  const r = tc();
  if (!e || !r || af()) return null;
  const o = (async () => {
    const c = (await oo(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !sf(c) || t != null && t.aborted ? null : await ec(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: Qi(c.fonts) } : null;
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
const On = {
  regions: null,
  metadata: null
};
function lf(e) {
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
    jobRefreshRevision: v,
    sessionEpochRef: b,
    closingRef: p,
    activeLoadAbortRef: k
  } = e, [g, y] = N(""), [w, S] = N(""), [P, T] = N(null), [R, M] = N(null), [L, x] = N(null), [E, A] = N(!1), [$, F] = N(""), [U, ne] = N([]), [Z, ee] = N(!1), [re, pe] = N(() => ({
    source: null,
    translated: null
  })), [Y, ke] = N(
    On
  ), [ae, te] = N({
    loading: !0,
    percent: 4,
    text: mt.boot,
    stage: "progress",
    failed: !1
  });
  return O(() => {
    const J = new AbortController(), xe = b.current.value, me = zd({
      sessionEpochRef: b,
      closingRef: p,
      abort: J,
      sessionEpoch: xe
    });
    k.current = J;
    const ge = Ge();
    if (p.current)
      return J.abort(), () => {
        k.current === J && (k.current = null);
      };
    let ce = !1;
    function H(oe, be) {
      me.markFailed(), ee(!0), te({
        loading: !1,
        percent: 100,
        text: oe,
        stage: "failed",
        failed: !0
      }), to({ percent: 100, text: be, stage: "failed" });
    }
    function z() {
      A(!0), ce || ee(!0), te({
        loading: !1,
        percent: 100,
        text: mt.ready,
        stage: "ready",
        failed: !1
      }), to({ percent: 100, text: mt.ready, stage: "ready" });
    }
    function _() {
      return l != null && l.documentId ? ja(
        l.documentId,
        l.revision
      ) : id() ? cd : ge.resolveResourceUrl(Gr(r));
    }
    async function q() {
      var Q;
      let oe = { activeJobId: "", activeVersionId: "" };
      try {
        const de = await ((Q = ge.fetchDocument) == null ? void 0 : Q.call(ge, r));
        de && (oe = Cd(de));
      } catch {
      }
      const be = $d({
        link: oe,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!l
      });
      if (be.kind === "follow-active-job") {
        if (me.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: be.jobId
        }), be.activeVersionId ? (l || u({
          type: "committed-source",
          documentId: r,
          revision: be.activeVersionId,
          sessionIdentity: c
        }), m("source")) : m("compare");
        return;
      }
      if (be.kind === "open-committed-source") {
        if (me.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: be.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const ue = _();
      if (me.isInactive()) return;
      y(ue), S(""), F(""), f(c);
      const j = await ro({
        url: ue,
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
        T(j), z();
      }
    }
    async function se() {
      var Je;
      const oe = !l, be = !!(oe && ge.loadSessionSnapshot && ge.loadReaderOptionalArtifacts), ue = be ? ge.loadReaderOptionalArtifacts(t) : null, j = await ((Je = ge.loadSessionSnapshot) == null ? void 0 : Je.call(ge, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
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
      let de = null;
      if (n && !r)
        if (j && j.linkedDocument !== void 0)
          de = j.linkedDocument;
        else {
          try {
            de = await ge.fetchDocumentByJobId(Ba, t);
          } catch {
          }
          if (me.isInactive()) return;
        }
      const Te = Id(Q.jobPayload) || `${(de == null ? void 0 : de.document_id) || ""}`.trim();
      Te && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: Te
      });
      const ie = Dd({
        payloadDocumentId: Te,
        linkedActiveJobId: `${(de == null ? void 0 : de.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(de == null ? void 0 : de.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (ie.kind === "restore-committed-source") {
        if (me.isInactive()) return;
        u({
          type: "committed-source",
          documentId: ie.documentId,
          revision: ie.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const we = ge.resolveReaderSourcePdf(Q.manifestPayload), _e = ge.resolveReaderTranslatedPdfUrl(Q.jobPayload, Q.manifestPayload), Pe = typeof we == "string" ? we : ge.resolveReaderArtifactUrl(we), He = r || Te, Me = l != null && l.documentId ? ja(
        l.documentId,
        l.revision
      ) : Pe || (He ? ge.resolveResourceUrl(Gr(He)) : ""), Ye = l ? "" : _e || "";
      y(Me || ""), S(Ye), F(Ad(Q.jobPayload, t)), d({
        jobPayload: Q.jobPayload || null,
        manifestPayload: Q.manifestPayload || null,
        sessionIdentity: c
      });
      let it = null;
      const nt = () => (it = Ye ? cf(t, { signal: me.signal }) : Promise.resolve(null), Hd({
        sourceFinal: Me || "",
        translatedFinal: it.then((ye) => ye ? "" : Ye),
        fence: me,
        setBoot: te
      })), ht = !!(Me || Ye), Be = ue && ht ? nt() : null;
      Be == null || Be.catch(() => {
      });
      const Ke = (ye) => {
        me.isInactive() || (ne(l ? [] : Ai(ye.regionsPayload)), pe(l ? { source: null, translated: null } : bu(ye.readerMetadata)), ke(l ? On : ye.readerErrors ?? On), ee(!0));
      };
      if (ue ? (ce = !0, ue.then(Ke)) : Ke(Q), !ht) {
        H(mt.failed, mt.failed);
        return;
      }
      const qe = await (Be ?? nt());
      if (qe.status !== "inactive") {
        if (qe.status === "incomplete") {
          H("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        T(qe.sourceBytes), M(qe.translatedBytes), x(await it ?? null), z();
      }
    }
    async function le() {
      A(!1), T(null), M(null), x(null), ne([]), ee(!1), pe({ source: null, translated: null }), ke(On), ir(te, 8, mt.metadata, "metadata");
      try {
        if (s) {
          await q();
          return;
        }
        if (!t) {
          H(mt.failed, mt.failed);
          return;
        }
        await se();
      } catch (oe) {
        if (me.isClosedOrStale() || (oe == null ? void 0 : oe.name) === "AbortError") return;
        me.markFailed();
        const be = Number(oe == null ? void 0 : oe.status), ue = `${(oe == null ? void 0 : oe.reason) || ""}`, j = Bd({ status: be, reason: ue, sessionJobId: t });
        if (j && (await jd({
          apiPrefix: Ba,
          documentId: j,
          expiredJobId: t
        }) || me.isClosedOrStale()))
          return;
        if (Od({
          status: be,
          reason: ue,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), m("source");
          return;
        }
        const Q = oe instanceof Error ? oe.message : mt.failed;
        H(Q, Q);
      }
    }
    return le(), () => {
      J.abort(), k.current === J && (k.current = null);
    };
  }, [t, r, o, a, s, i, l, v, n, c, u, d, f, m]), {
    sourceUrl: g,
    translatedUrl: w,
    sourceFile: P,
    translatedFile: R,
    translatedLayout: L,
    assetsReady: E,
    title: $,
    regions: U,
    regionsSettled: Z,
    readerMetadata: re,
    readerErrors: Y,
    boot: ae
  };
}
function uf() {
  const e = I(!1), t = I(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = Md(), s = I({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = I(a), c = I(""), l = I(""), u = I(() => {
  }), d = C(() => u.current(), []), f = Rd({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: a,
    sessionIdentityRef: i,
    documentIdRef: c,
    sessionJobIdRef: l,
    switchToSourceMode: d
  }), {
    sessionJobId: m,
    documentId: v,
    sourceOnly: b,
    sourceViewOnly: p
  } = f, { mode: k, setMode: g, switchSessionMode: y } = Ld(p);
  u.current = () => {
    y("source");
  }, i.current = a, c.current = v, l.current = m;
  const w = Nd({
    sessionJobId: m,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: S,
    scopedManifestPayload: P,
    jobStatus: T,
    jobTerminal: R,
    jobRefreshRevision: M,
    refreshJobArtifacts: L,
    refreshJobStatus: x
  } = w, E = lf({
    sessionJobId: m,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: b,
    locationKey: n,
    sessionIdentity: a,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: w.publishPayload,
    clearPayload: w.clearPayload,
    switchSessionMode: y,
    jobRefreshRevision: M,
    sessionEpochRef: s,
    closingRef: e,
    activeLoadAbortRef: t
  }), A = C(() => {
    var F;
    e.current = !0, (F = t.current) == null || F.abort();
  }, []), $ = W(
    () => ({
      fetchProtected: Ge().fetchProtected,
      jobId: m,
      jobPayload: S,
      manifestPayload: P,
      sourceUrl: E.sourceUrl,
      translatedUrl: E.translatedUrl,
      sourceOnly: p
    }),
    [m, S, P, E.sourceUrl, E.translatedUrl, p]
  );
  return {
    jobId: m,
    jobStatus: T,
    workflow: `${(S == null ? void 0 : S.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: R,
    documentId: v,
    sessionIdentity: a,
    sourceOnly: b,
    mode: k,
    setMode: g,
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
    download: $,
    refreshJobArtifacts: L,
    refreshJobStatus: x,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: A
  };
}
const df = 160, ff = 8, hf = 0;
function mf() {
  const e = I(null), [t, n] = N(null), [r, o] = N(hf), a = C((s) => {
    e.current = s, n(s);
  }, []);
  return O(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (l) => {
      !Number.isFinite(l) || l < df || o((u) => Math.abs(u - l) < ff ? u : l);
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
function pf(e) {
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
const Nr = { source: 0, translated: 0 };
function gf(e, t) {
  const {
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    sourceUrl: a,
    translatedUrl: s,
    sourceFile: i,
    translatedFile: c
  } = e, l = `${(t == null ? void 0 : t.identityKey) || ""}\0${a}\0${s}`, u = I(l);
  u.current = l;
  const [d, f] = N(() => ({
    identity: l,
    pages: Nr
  })), [m, v] = N(() => ({ identity: l, tick: 0 })), b = d.identity === l ? d.pages : Nr, p = m.identity === l ? m.tick : 0, k = pf({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: g } = k, y = C((x, E) => {
    u.current === l && f((A) => {
      const $ = A.identity === l ? A.pages : Nr;
      return $[E] === x && A.identity === l ? A : {
        identity: l,
        pages: { ...$, [E]: x }
      };
    });
  }, [l]), w = I(null), S = C(() => {
    w.current && clearTimeout(w.current);
    const x = l;
    w.current = setTimeout(() => {
      w.current = null, u.current === x && v((E) => ({
        identity: x,
        tick: E.identity === x ? E.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  O(() => (w.current && (clearTimeout(w.current), w.current = null), f((x) => x.identity === l && x.pages.source === 0 && x.pages.translated === 0 ? x : { identity: l, pages: { source: 0, translated: 0 } }), v((x) => x.identity === l && x.tick === 0 ? x : { identity: l, tick: 0 }), () => {
    w.current && (clearTimeout(w.current), w.current = null);
  }), [l]);
  const P = W(
    () => Math.max(b.source, b.translated),
    [b]
  ), T = g === "translated" ? b.translated : b.source || b.translated, R = t == null ? void 0 : t.userZoom, M = t == null ? void 0 : t.shellWidth, L = `${l}-${p}-${R}-${n}-${b.source}-${b.translated}-${M}`;
  return {
    ...k,
    numPagesByPane: b,
    hudNumPages: P,
    primaryNumPages: T,
    metricsTick: p,
    onNumPages: y,
    onMetrics: S,
    rowSyncRevision: L
  };
}
const Ce = "data-reader-page", Le = "data-reader-pane", vr = "data-natural-height", nc = "reader-react-root", Ho = "reader-react-grid", rc = "reader-react-scroll-shell", Bt = "reader-react-pdf-pane", oc = "reader-react-pdf-page", cr = "reader-react-pdf-page-placeholder", Uo = "reader-react-pdf-page-slot";
function lr(e, t) {
  const n = e != null ? `[${Ce}="${e}"]` : `[${Ce}]`;
  return t ? `${n}[${Le}="${t}"]` : n;
}
function kr() {
  return `.${Uo}[${Ce}]`;
}
function ur(e) {
  return Number(e.getAttribute(Ce));
}
const ac = 0.25, dr = 1, yf = 0.05, $n = 0.5, bf = 16, wf = 8, sc = bf + wf, vf = 720;
function Yt() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function ic(e) {
  return Number.isFinite(e) && e < vf;
}
function Vt(e, t = Number.POSITIVE_INFINITY) {
  return ic(t) && (e === "source" || e === "translated") ? dr : $n;
}
function bt(e) {
  return Number.isFinite(e) ? Math.min(dr, Math.max(ac, e)) : $n;
}
function Mn(e, t) {
  const n = bt(Number(e) + t * yf);
  return Math.round(n * 100) / 100;
}
function kf(e) {
  return Math.round(bt(e) * 100);
}
function cc(e) {
  const n = (Number(e) || 0) - sc;
  return Math.max(160, Math.floor(n));
}
function Sf(e, t = $n) {
  const n = bt(t);
  return cc((Number(e) || 0) * n);
}
function Tf(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${Le}]`)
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
const Ef = 8;
function xf(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Ef ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const lc = 200, jo = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], Xa = "wove";
function Pf(e) {
  var t;
  return (t = jo.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const Mf = 960;
function Rf(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function If(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < Mf ? "off" : e;
}
function pn(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Af(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Ya(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), a = Af(pn(e, n) + t, n);
  return Math.min(o, Math.max(1, a));
}
const Nf = [
  "markdown",
  "annotations",
  "whiteboard"
], _f = Nf;
function uc(e) {
  return _f.includes(e);
}
const Lf = "retainpdf:reader:view:v1:", Ja = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), Cf = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function dc() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function ao(e) {
  return `${e || ""}`.trim();
}
function $f({
  documentId: e,
  jobId: t
}) {
  const n = ao(e);
  if (n) return `document:${n}`;
  const r = ao(t);
  return r ? `job:${r}` : "";
}
function fc(e) {
  const t = ao(e);
  return t ? `${Lf}${t}` : "";
}
function Df(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function Of(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!Ja.has(t) || !Ja.has(n) || t === n))
    return { left: t, right: n };
}
function Ff(e) {
  return e === null ? null : uc(e) ? e : void 0;
}
function Bf(e) {
  return Cf.has(e) ? e : void 0;
}
function hc(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = Df(t.anchor), r = Number(t.zoom), o = Bf(t.mode), a = Rf(t.spread), s = Pf(t.bookPaper), i = Of(t.splitLayout), c = Ff(t.assistantPanel);
  return {
    schema: "retainpdf_reader_view_v1",
    ...n ? { anchor: n } : {},
    ...Number.isFinite(r) ? { zoom: Math.max(0.25, Math.min(1, r)) } : {},
    ...o !== void 0 ? { mode: o } : {},
    ...a !== void 0 ? { spread: a } : {},
    ...t.book === !0 ? { book: !0 } : {},
    ...s ? { bookPaper: s } : {},
    ...i !== void 0 ? { splitLayout: i } : {},
    ...c !== void 0 ? { assistantPanel: c } : {},
    updatedAt: Number.isFinite(Number(t.updatedAt)) ? Number(t.updatedAt) : 0
  };
}
function We(e, t = dc()) {
  const n = fc(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? hc(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Nt(e, t, n = dc()) {
  const r = fc(e);
  if (!r || !n) return null;
  const o = We(e, n), a = hc({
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
function zf(e, t, n = "") {
  var f;
  const [r, o] = N(() => {
    var m;
    return ((m = We(n)) == null ? void 0 : m.zoom) ?? Vt(e, Yt());
  }), a = I(r), s = I(n);
  a.current = r;
  const i = I(1), c = I(((f = We(n)) == null ? void 0 : f.zoom) !== void 0);
  O(() => {
    var b;
    if (s.current === n) return;
    s.current = n;
    const m = (b = We(n)) == null ? void 0 : b.zoom;
    c.current = m !== void 0;
    const v = m ?? Vt(e, Yt());
    i.current = 1, a.current = v, o(v);
  }, [e, n]), O(() => {
    if (c.current) return;
    const m = Vt(e, Yt()), v = a.current;
    Math.abs(m - v) < 5e-4 || (i.current = 1, a.current = m, o(m));
  }, [e]);
  const l = C((m, v) => {
    const b = bt(m), p = a.current;
    Math.abs(b - p) < 5e-4 || (i.current = (v == null ? void 0 : v.keepScroll) === !1 ? 1 : b / (p || 1), a.current = b, c.current = !0, Nt(s.current, { zoom: b }), o(b));
  }, []), u = C((m) => {
    l(Mn(a.current, m));
  }, [l]), d = C((m) => {
    l(Vt(m));
  }, [l]);
  return $e(() => {
    const m = i.current;
    Math.abs(m - 1) < 1e-3 || (i.current = 1, Tf(t == null ? void 0 : t.current, m));
  }, [r, t]), { userZoom: r, onZoomChange: l, stepZoom: u, resetZoom: d };
}
function Hf(e, t) {
  const [n, r] = N(() => {
    var u;
    return ((u = We(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = I(n === "off" ? "cover" : n), a = I(e), s = I(n);
  s.current = n;
  const i = I(t);
  i.current = t, O(() => {
    var d;
    if (a.current === e) return;
    a.current = e;
    const u = ((d = We(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const c = C((u) => {
    var d;
    u !== s.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), s.current = u, Nt(a.current, { spread: u }), r(u));
  }, []), l = C(() => {
    c(s.current === "off" ? o.current : "off");
  }, [c]);
  return { spread: n, setSpread: c, toggleSpread: l };
}
const Uf = 160, jf = 3e-3, Ga = 50, Wf = 16, Kf = 800;
function qf(e, t = 0) {
  const n = t === 1 ? Wf : t === 2 ? Kf : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Ga, Math.min(Ga, r));
  return Math.exp(-o * jf);
}
function Vf(e, t, n = 0) {
  return bt(e * qf(t, n));
}
function Xf(e) {
  return Math.round(bt(e) * 100) / 100;
}
function Yf(e, t, n) {
  const r = bt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return bt(t) / r;
  const a = (o + sc) / r;
  return cc(a * bt(t)) / o;
}
function Jf(e) {
  return Array.from(e.querySelectorAll(kr()));
}
function Gf(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function Zf(e, t, n) {
  let r = null;
  for (const s of Jf(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = Gf(i, t, n);
    if ((!r || c < r.distance) && (r = { el: s, rect: i, distance: c }), c === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: a } = r;
  return {
    page: o.getAttribute(Ce) || "",
    pane: o.getAttribute(Le) || "",
    fracX: (t - a.left) / a.width,
    fracY: (n - a.top) / a.height,
    clientX: t,
    clientY: n,
    pageWidth: a.width
  };
}
function Qf(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function mc(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${kr()}[${Ce}="${t.page}"][${Le}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (Qf(n, e).scrollLeft += a);
}
function eh(e, t, n, r) {
  const o = e.querySelector(`.${Ho}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const a = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - a.left}px ${r - a.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function ln(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const th = 600, nh = 1e3;
function rh(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || mc(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), nh);
  function l() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return l;
}
function oh(e, t, n) {
  const r = I(t);
  r.current = t;
  const o = I(n);
  o.current = n;
  const a = I(null), s = I(null), i = I(null);
  O(() => {
    if (!e) return;
    const c = () => {
      const u = a.current;
      if (a.current = null, !u) return;
      const d = Xf(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        ln(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, ln(f.grid));
      }, th), s.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var m, v;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (m = i.current) == null || m.call(i), i.current = null;
        const b = s.current;
        b && (b.fallback && clearTimeout(b.fallback), s.current = null, ln(b.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: Zf(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = Vf(d.target, u.deltaY, u.deltaMode);
      const f = Yf(d.start, d.target, ((v = d.anchor) == null ? void 0 : v.pageWidth) ?? 0);
      d.grid = eh(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, Uf);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), ln((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), $e(() => {
    var l;
    const c = s.current;
    c && (s.current = null, c.fallback && clearTimeout(c.fallback), ln(c.grid), !(!e || !c.anchor) && (mc(e, c.anchor), (l = i.current) == null || l.call(i), i.current = rh(e, c.anchor)));
  }, [t, e]);
}
function ah(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = I(t), a = I(n), s = I(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: C((c) => {
    c !== o.current && (s.current(), a.current(c));
  }, []) };
}
const Wo = 56;
function pc(e, t = Wo) {
  return e.getBoundingClientRect().top + t;
}
function gc(e, t) {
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
  const o = ur(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const a = n.getBoundingClientRect(), s = a.height > 0 ? a.height : 1, i = Math.min(1, Math.max(0, (t - a.top) / s));
  return { el: n, page: o, fraction: i };
}
function Jt(e, t, n = Wo) {
  if (!e)
    return null;
  const r = lr(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = pc(e, n), i = gc(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function _t(e, t, n = "auto", r, o = Wo) {
  if (!e || !t)
    return !1;
  const a = Math.max(1, Math.floor(Number(t.page) || 1)), s = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(lr(a, r))), i || (i = e.querySelector(lr(a))), !i)
    return !1;
  const c = e.getBoundingClientRect(), l = i.getBoundingClientRect();
  if (c.height <= 0 || l.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = l.height > 0 ? l.height : i.offsetHeight, d = e.scrollTop + (l.top - c.top), f = Math.max(0, d + s * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function sh(e, t, n = "smooth", r) {
  return _t(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function so(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let a = !1, s = !1;
  const i = [], c = () => {
    var u;
    if (a) return;
    _t(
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
function ih(e, t, n) {
  return so(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function yc(e, t) {
  if (!Number.isFinite(e))
    return 1;
  const n = Math.max(1, Math.floor(e));
  return !Number.isFinite(t) || t <= 0 ? n : Math.min(t, n);
}
function rt(e) {
  return {
    page: Math.max(1, Math.floor(Number(e.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(e.fraction) || 0))
  };
}
function ch(e, t, n = !0, r = "", o) {
  const [a, s] = N(1);
  return O(() => {
    if (!n || t <= 0) {
      s(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let c = !1, l = null, u = 0;
    const d = lr(void 0, o), f = () => {
      if (c) return;
      const b = Array.from(i.querySelectorAll(d));
      if (!b.length)
        return;
      const p = pc(i), k = gc(b, p);
      k && s(k.page);
    }, m = () => {
      c || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, v = () => {
      if (c) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        l = setTimeout(v, 120);
        return;
      }
      f(), i.addEventListener("scroll", m, { passive: !0 });
    };
    return v(), () => {
      c = !0, l && clearTimeout(l), u && cancelAnimationFrame(u), i.removeEventListener("scroll", m);
    };
  }, [e, t, n, r, o]), a;
}
const lh = `canvas, .react-pdf__Page, .${oc}, .${cr}`, Za = /* @__PURE__ */ new WeakMap();
function uh(e) {
  const t = Number(e.getAttribute(vr));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = Za.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(lh), Za.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function dh(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function fh(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(kr()).forEach((r) => {
    const o = ur(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = uh(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function hh(e, t, n = "", r) {
  const [o, a] = N(() => /* @__PURE__ */ new Map()), s = I(o), i = I(r);
  return i.current = r, $e(() => {
    if (!t) {
      s.current.size !== 0 && (s.current = /* @__PURE__ */ new Map(), a(s.current));
      return;
    }
    let c = !1, l = 0, u = !1, d = !1;
    const f = () => {
      var S;
      if (c) return;
      const y = e.current;
      if (!y) return;
      const w = fh(y);
      dh(s.current, w) || (s.current = w, a(w)), u && !d && (d = !0, (S = i.current) == null || S.call(i));
    }, m = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    m();
    const v = window.setTimeout(m, 100), b = window.setTimeout(() => {
      u = !0, m();
    }, 300), p = window.setTimeout(m, 700), k = e.current;
    let g = null;
    return k && typeof ResizeObserver < "u" && (g = new ResizeObserver(() => m()), g.observe(k)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(v), window.clearTimeout(b), window.clearTimeout(p), g == null || g.disconnect();
    };
  }, [e, t, n]), o;
}
const mh = [0, 48, 140, 320, 560], ph = 700, gh = [80, 200, 400], yh = 500, bh = 50, wh = /* @__PURE__ */ new Set([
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
]), vh = 180, Qa = [0, 48, 140, 320, 700, 1200];
function kh(e, t) {
  var E;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = I(
    ((E = We(a)) == null ? void 0 : E.anchor) || { page: 1, fraction: 0 }
  ), c = I(null), l = I(!1), u = I(r), d = I(null), f = I(null), m = I(null), v = I(null), b = I(a), p = I(""), k = I(n);
  k.current = n;
  const g = C(() => {
    var A;
    (A = d.current) == null || A.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), y = C(() => {
    !l.current && c.current == null || (g(), m.current != null && (clearTimeout(m.current), m.current = null), c.current = null, l.current = !1);
  }, [g]), w = C((A = !1) => {
    v.current != null && (clearTimeout(v.current), v.current = null);
    const $ = () => {
      v.current = null, Nt(b.current, {
        anchor: rt(i.current)
      });
    };
    A ? $() : v.current = setTimeout($, vh);
  }, []), S = C((A) => {
    i.current = rt(A), c.current = null, m.current != null && clearTimeout(m.current), m.current = setTimeout(() => {
      m.current = null, l.current = !1;
    }, bh);
  }, []);
  O(() => {
    if (!o)
      return;
    let A = !1, $ = null, F = null, U = null;
    const ne = () => {
      if (A) return;
      const Z = e.current;
      if (!Z) {
        U = setTimeout(ne, 50);
        return;
      }
      $ = Z, F = () => {
        if (l.current)
          return;
        const ee = Jt($, k.current);
        ee && (i.current = ee, w());
      }, $.addEventListener("scroll", F, { passive: !0 }), l.current || F();
    };
    return ne(), () => {
      A = !0, U != null && clearTimeout(U), $ && F && $.removeEventListener("scroll", F);
    };
  }, [o, r, n, e, w]), O(() => {
    if (!o) return;
    const A = e.current;
    if (!A) return;
    const $ = (F) => {
      F.metaKey || F.ctrlKey || F.altKey || wh.has(F.key) && y();
    };
    return A.addEventListener("wheel", y, { passive: !0 }), A.addEventListener("touchmove", y, { passive: !0 }), window.addEventListener("keydown", $), () => {
      A.removeEventListener("wheel", y), A.removeEventListener("touchmove", y), window.removeEventListener("keydown", $);
    };
  }, [o, e, y]), $e(() => {
    var $;
    if (b.current === a) return;
    w(!0), g(), m.current != null && (clearTimeout(m.current), m.current = null), b.current = a, p.current = "";
    const A = ($ = We(a)) == null ? void 0 : $.anchor;
    i.current = A ? rt(A) : { page: 1, fraction: 0 }, c.current = null, l.current = !!a, u.current = r;
  }, [a, r, w, g]), O(() => {
    var $;
    if (!o || !s || !a || p.current === a) return;
    p.current = a;
    const A = rt(
      (($ = We(a)) == null ? void 0 : $.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = A, c.current = A, l.current = !0, g(), d.current = so(
      () => e.current,
      A,
      {
        behavior: "auto",
        pane: k.current,
        delaysMs: Qa,
        onDone: () => S(A)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(A);
    }, Math.max(...Qa) + 160), () => g();
  }, [o, s, a, e, S, g]), O(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, g();
      return;
    }
    const A = c.current ? rt(c.current) : rt(i.current);
    return l.current = !0, c.current = A, i.current = A, g(), d.current = so(
      () => e.current,
      A,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: mh,
        onDone: () => S(A)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(A);
    }, ph), () => {
      g();
    };
  }, [r, o, n, e, S, g]), O(() => () => {
    g(), m.current != null && (clearTimeout(m.current), m.current = null), w(!0);
  }, [g, w]);
  const P = C(() => {
    const A = Jt(
      e.current,
      k.current
    );
    return rt(A || i.current);
  }, [e]), T = C(() => {
    l.current = !0;
    const A = Jt(
      e.current,
      k.current
    ), $ = rt(A ?? i.current);
    return i.current = $, c.current = $, w(), $;
  }, [e, w]), R = C((A, $, F) => {
    const U = F || k.current, ne = yc(A, $ || 1), Z = { page: ne, fraction: 0 };
    i.current = Z, l.current = !0, c.current = Z, w(), g(), sh(e.current, ne, "smooth", U), d.current = ih(
      () => e.current,
      ne,
      {
        behavior: "auto",
        pane: U,
        delaysMs: gh,
        onDone: () => S(Z)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(Z);
    }, yh);
  }, [e, S, g, w]), M = C(() => rt(i.current), []), L = C(() => l.current, []), x = C(() => {
    if (!l.current || !c.current)
      return;
    const A = rt(c.current);
    _t(
      e.current,
      A,
      "auto",
      k.current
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
function Sh(e, t) {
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
function bc(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const Th = [0, 80, 200, 400, 800], Eh = 120, xh = 400;
function Ph(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = I(a);
  d.current = a;
  const f = I(s);
  f.current = s;
  const m = I(i);
  m.current = i;
  const v = I(n);
  v.current = n, O(() => {
    var w, S;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const b = ud(), p = Sh(b, f.current);
    if (p == null && (b != null && b.blockId) && !u) return;
    const k = bc(b, p, { jobId: c, documentId: l });
    if (t.current === k)
      return;
    if (p == null) {
      t.current = k, (w = v.current) == null || w.call(v);
      return;
    }
    t.current = k, b && ((S = m.current) == null || S.call(m, b, p));
    const g = [];
    let y = 0;
    for (const P of Th)
      y = Math.max(y, P), g.push(
        setTimeout(() => {
          d.current(p);
        }, P)
      );
    return g.push(
      setTimeout(() => {
        var P;
        (P = v.current) == null || P.call(v);
      }, y + Eh)
    ), () => {
      for (const P of g) clearTimeout(P);
    };
  }, [r, o, c, l, t, u]);
}
function Mh(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Rh(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = xh,
    jobId: i,
    documentId: c,
    applyReaderSearch: l
  } = e, u = I(a);
  u.current = a;
  const d = I(l);
  d.current = l;
  const f = I(0);
  O(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const m = setTimeout(() => {
      var k;
      const v = ((k = globalThis.location) == null ? void 0 : k.search) || "", b = yu(v, o, u.current);
      if (f.current = o, b === null) return;
      const p = `${new URLSearchParams(b).get("block_id") || ""}`.trim();
      t.current = bc(
        { blockId: p },
        o,
        { jobId: i, documentId: c }
      ), (d.current || Mh)(b);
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
function Ih(e) {
  const t = I(""), [n, r] = N(!1), o = C(() => r(!0), []), a = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  Ph(a, t, o), Rh(e, t, n);
}
const un = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Ah(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function es(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function wc(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = es(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = es(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function Nh(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = wc(r, t, n);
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
function _h(e) {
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
function Lh(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function Ch(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function $h(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function Dh(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const ts = [250, 500, 1e3, 2e3, 4e3], _r = [80, 160, 320, 640, 1e3, 1500], ns = [250, 500, 1e3, 2e3, 4e3, 5e3];
function io(e, t) {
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
function Ko(e) {
  return xu(e) ? `${e.code || ""}`.trim() : "";
}
function Fn(e, t) {
  const n = Ko(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function Oh(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (wc(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      a = Pu(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      a = c;
      const l = Ko(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = _r[Math.min(s, _r.length - 1)];
    if (await io(i, r), s >= _r.length + 2) throw a;
  }
}
function Fh({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = N(un), s = I(o), i = I("");
  s.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = Pn(l) ? l : "";
  return O(() => {
    if (!n || !c) {
      i.current = "", s.current = un, a(un);
      return;
    }
    const d = r === void 0 ? qi() : r, f = i.current === c;
    if (i.current = c, !d) {
      const y = {
        ...f ? s.current : un,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      s.current = y, a(y);
      return;
    }
    const m = new AbortController();
    let v = !1;
    const b = {
      ...f ? s.current : un,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    s.current = b, a(b);
    const p = (y) => {
      m.signal.aborted || a((w) => {
        const S = y(w);
        return s.current = S, S;
      });
    }, k = async () => {
      let y = 0;
      for (; !m.signal.aborted; )
        try {
          const w = await d.fetchLayout(c, { signal: m.signal });
          v = !0, p((S) => ({
            ...S,
            layoutByPage: Ah(w),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (w) {
          if ((w == null ? void 0 : w.name) === "AbortError") return;
          const S = Ko(w);
          if (!(S === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !S)) {
            p((T) => ({
              ...T,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: Fn(w, "实时译文暂不可用")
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
            error: Fn(w, "正在等待 OCR 版面数据")
          })), await io(ts[Math.min(y, ts.length - 1)], m.signal).catch(() => {
          }), y += 1;
        }
    };
    return (async () => {
      if (await k(), !v || m.signal.aborted) return;
      let y = 0;
      for (; !m.signal.aborted; ) {
        u || p((w) => ({
          ...w,
          connection: w.lastSeq > 0 ? "reconnecting" : "connecting",
          jobStatus: l,
          // 保留已有错误：首页还没提交（lastSeq 为 0）时恰恰是最容易出错的阶段，
          // 此前这里把它清成空串，UI 于是一直显示「连接中」，用户看到的是
          // "正在努力"，实际可能已经在反复失败。
          error: w.error
        }));
        try {
          await d.streamEvents(c, {
            afterSeq: s.current.lastSeq,
            signal: m.signal,
            onEvent: async (w) => {
              if (w.seq <= s.current.lastSeq) return;
              let S;
              try {
                S = await Oh(
                  c,
                  w,
                  s.current,
                  m.signal,
                  d
                );
              } catch (P) {
                if ((P == null ? void 0 : P.name) === "AbortError" || m.signal.aborted) throw P;
                p((T) => ({
                  ...T,
                  lastSeq: Math.max(T.lastSeq, w.seq),
                  error: Fn(P, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              p((P) => {
                const T = Nh(P, w, S);
                return u ? {
                  ...T,
                  connection: "terminal",
                  jobStatus: l
                } : {
                  ...T,
                  jobStatus: l
                };
              }), y = 0;
            }
          });
        } catch (w) {
          if ((w == null ? void 0 : w.name) === "AbortError" || m.signal.aborted) return;
          p((S) => ({
            ...S,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: Fn(w, "实时译文连接已中断，正在重连")
          }));
        }
        if (m.signal.aborted) return;
        if (u) {
          p((w) => ({
            ...w,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await io(ns[Math.min(y, ns.length - 1)], m.signal).catch(() => {
        }), y += 1;
      }
    })(), () => m.abort();
  }, [n, r, c, u]), o;
}
function Bh(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), c = Number(s.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function zh(e, t = !0) {
  const [n, r] = N(() => /* @__PURE__ */ new Map());
  return O(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = Ge().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(Bh(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const Hh = 4500;
function Uh(e) {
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
const jh = /* @__PURE__ */ new Set(["book", "translate"]);
function vc(e) {
  return !!(e.jobId && e.sourceUrl && jh.has(e.workflow));
}
function Wh(e) {
  return !!(vc(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function Kh() {
  const e = uf(), t = vc({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = Wh({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = I({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !Pn(o) && (r.current.running = !0);
  const a = Fh({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: c, bindShell: l } = mf(), u = zh(e.jobId, !e.sourceOnly), d = $f({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: m, onZoomChange: v } = zf(e.mode, s, d);
  oh(i, m, v);
  const b = gf(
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
  ), p = I(null), { spread: k, toggleSpread: g } = Hf(d, () => {
    var Y;
    return (Y = p.current) == null ? void 0 : Y.call(p);
  }), y = If(k, b.compareMode, c), w = y === "off" ? e.mode : `${e.mode}:${y}`, {
    beginModeSwitch: S,
    goToPage: P,
    repinIfRestoring: T
  } = kh(s, {
    primaryPane: b.primaryPane,
    mode: w,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: b.primaryNumPages > 0
  });
  p.current = S, O(() => {
    T();
  }, [c, T]);
  const R = hh(
    s,
    b.compareMode,
    b.rowSyncRevision,
    T
  ), M = ch(
    s,
    b.primaryNumPages,
    !e.boot.loading,
    `${w}-${m}-${b.metricsTick}`,
    b.primaryPane
  ), L = C((Y, ke) => {
    var te, J;
    const ae = Math.max(
      Number(b.hudNumPages) || 0,
      Number(b.primaryNumPages) || 0,
      Number((te = b.numPagesByPane) == null ? void 0 : te.source) || 0,
      Number((J = b.numPagesByPane) == null ? void 0 : J.translated) || 0
    );
    P(Y, ae, ke);
  }, [P, b.hudNumPages, b.primaryNumPages, b.numPagesByPane]), [x, E] = N(null), A = I(null), $ = C((Y) => {
    A.current && clearTimeout(A.current), E(Y), Y && (A.current = setTimeout(() => E(null), Hh));
  }, []);
  O(() => () => {
    A.current && clearTimeout(A.current);
  }, []);
  const F = C((Y) => {
    const ke = Rr(e.regions, Y);
    return ke ? $a(ke, b.primaryPane).page : null;
  }, [e.regions, b.primaryPane]), U = C((Y, ke) => {
    const ae = ke || b.primaryPane, te = typeof Y == "object" && Y ? `${Y.block_id || ""}`.trim() : "", J = typeof Y == "object" && Y ? `${Y.image_url || ""}`.trim() : "", xe = typeof Y == "object" && Y ? Y.page_idx != null ? Number(Y.page_idx) + 1 : Y.page != null ? Number(Y.page) : null : typeof Y == "number" ? Y + 1 : null, me = wu(e.regions, J, xe) || Rr(e.regions, te) || (typeof Y == "object" ? vu(e.regions, Y) : null);
    let ge = me ? $a(me, ae).page : null;
    ge == null && (ge = Uh(Y)), !(ge == null || ge < 1) && ($(me), L(ge, ae));
  }, [$, L, b.primaryPane, e.regions]);
  Ih({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: b.hudNumPages || 0,
    currentPage: M,
    goToPage: L,
    resolveBlockPage: F,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (Y) => {
      $(Rr(e.regions, Y.blockId));
    }
  });
  const { setModeKeepingPage: ne } = ah({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: S
  });
  O(() => {
    $(null);
  }, [f, $]);
  const Z = !e.boot.loading && !e.boot.failed, ee = W(() => ({ bindShell: l, shellEl: i, shellWidth: c, shellRef: s }), [l, i, c, s]), re = W(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), pe = W(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: m,
    onZoomChange: v,
    spread: k,
    layoutSpread: y,
    toggleSpread: g,
    shell: ee,
    panes: b,
    sessionFiles: re,
    rowHeights: R,
    goToPage: L,
    activeRegion: x,
    jumpToAnchor: U,
    setModeKeepingPage: ne,
    download: e.download,
    showHud: Z,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, ee, b, re, R, L, x, U, ne, Z, m, v, k, y, g, d, a, n, u]);
  return W(() => ({
    ...pe,
    currentPage: M
  }), [pe, M]);
}
const qh = [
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
], Vh = [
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
function Xh(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of qh)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function Yh(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const Jh = ".reader-notes-panel";
function Rn(e) {
  return e instanceof Element ? !!e.closest(Jh) : !1;
}
function Gh(e) {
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
    enabled: m = !0
  } = e;
  O(() => {
    if (!m)
      return;
    const v = (b) => {
      var g, y;
      if (b.defaultPrevented || b.metaKey || b.ctrlKey || b.altKey || Yh(b.target) || Rn(b.target))
        return;
      const p = b.key, k = Xh(p);
      if (k) {
        if (k.mode) {
          if (n && k.mode !== "source")
            return;
          b.preventDefault(), r(k.mode);
          return;
        }
        if (k.action === "spread") {
          if (!d || t === "compare" || b.repeat) return;
          b.preventDefault(), d();
          return;
        }
        if (k.action === "doc-dark") {
          if (!l || b.repeat) return;
          b.preventDefault(), l();
          return;
        }
        if (!(k.requiresPages && i <= 0)) {
          if (b.preventDefault(), f && k.action.startsWith("zoom-")) {
            k.action === "zoom-reset" ? (g = f.current) == null || g.zoomReset() : (y = f.current) == null || y.zoomBy(k.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (k.action) {
            case "zoom-in":
              a(Mn(o, 1));
              return;
            case "zoom-out":
              a(Mn(o, -1));
              return;
            case "zoom-reset":
              a(Vt(t, Yt()));
              return;
            case "next-page":
              c(Ya(s, 1, u, i));
              return;
            case "prev-page":
              c(Ya(s, -1, u, i));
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
    m,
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
const Zh = "retainpdf:soft-reader-close";
function Qh() {
  return new URL("./index.html", window.location.href).href;
}
function em() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: Zh },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function tm(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function nm() {
  if (!(typeof window > "u") && !em()) {
    if (tm(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(Qh());
  }
}
function rm({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function om({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ D(rm, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), nm();
  }, children: [
    /* @__PURE__ */ h(Ni, { className: "reader-close-home-icon", ...ve, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const am = 3e3, sm = 8;
async function im(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function cm(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function lm(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = am;
  const r = [], o = (s, i, c) => {
    const l = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = cm(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const m = c ? `${c}.${u}` : `${u}`, v = { id: m, title: f, page: null, level: i, children: [] };
      r.push({ node: v, dest: d.dest }), l.push(v), i < sm && Array.isArray(d.items) && d.items.length && (v.children = o(d.items, i + 1, m));
    }
    return l;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await im(e, i);
  })), a;
}
function kc(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function um(e, t) {
  let n = null;
  for (const r of kc(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
const Pt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), dm = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, fm = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, hm = {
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
}, rs = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function mm(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => rs(o ?? a ?? "", dm)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => rs(o ?? a ?? "", fm)).replace(/\\([a-zA-Z]+)/gu, (r, o) => hm[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function pm(e) {
  return Pt(e.translatedBlockText) || Pt(e.translated.text) || Pt(e.source.text);
}
const gm = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function ym(e) {
  const t = [];
  for (const n of e) {
    if (!gm(n)) continue;
    const r = mm(pm(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    a && a.text === r && a.page === o || t.push({ itemId: n.itemId, level: n.headingLevel && n.headingLevel > 1 ? 2 : 1, page: o, text: r });
  }
  return t;
}
const bm = 24, wm = 60;
function os(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - bm), o = Math.min(e.length, n + t.length + wm), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function vm(e, t, n = 200) {
  const r = Pt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = Pt(a.translatedBlockText) || Pt(a.translated.text), c = i ? os(i, r) : null, l = c ?? os(Pt(a.source.text), r);
    if (l && (o.push({ itemId: a.itemId, page: s, side: c ? "translated" : "source", ...l }), o.length >= n))
      break;
  }
  return o;
}
function Bn(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function gn(e, t) {
  const n = Pt(t).toLowerCase();
  if (!n || !e) return Bn(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${Bn(e.slice(a, s))}<mark class="reader-find-mark">${Bn(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + Bn(e.slice(a));
}
function km(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Sm = /^data-[a-z0-9-]+$/;
function as(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Tm(e, t, n = "") {
  if (!t.length) return gn(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += gn(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([c]) => Sm.test(c)).map(([c, l]) => ` ${c}="${as(l)}"`).join("");
    o += `<mark class="${as(s.className)}"${i}>${gn(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + gn(e.slice(a), n);
}
function Oe(e) {
  return typeof e == "string" ? e : "";
}
function Em(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function xm(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Pm(e) {
  return {
    source: Oe(e == null ? void 0 : e.source_text) || Oe(e == null ? void 0 : e.unit_source_text),
    translated: Oe(e == null ? void 0 : e.protected_translated_text) || Oe(e == null ? void 0 : e.translated_text)
  };
}
const Mm = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function Sc(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Rm(e) {
  const t = Sc(e).sort((r, o) => Oe(r.ts).localeCompare(Oe(o.ts)));
  return t.length ? [
    { text: Oe(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Oe(r.new_text),
      label: Mm[Oe(r.source)] || Oe(r.source) || "修订",
      ts: Oe(r.ts),
      reason: Oe(r.reason)
    }))
  ].reverse() : [];
}
function Im(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Am(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Oe(r.finished_at) || Oe(n.finished_at) || "";
}
function Nm(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = Sc(e).sort((a, s) => Oe(a.ts).localeCompare(Oe(s.ts)));
  for (const a of o) {
    const s = new Date(Oe(a.ts)).getTime(), i = Oe(a.reader_item_id) || Oe(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, Oe(a.new_text));
  }
  return n;
}
const _m = {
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
function Lm(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = _m[Oe(n.kind)] || Oe(n.kind) || "问题", o = Oe(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const Cm = /* @__PURE__ */ new Set(["text", "formula"]);
function qo(e) {
  return Cm.has(e);
}
function Tc(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || qo(Xe(n));
}
function $m(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !qo(Xe(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const Dm = 300, Om = 72;
function Fm(e, t) {
  if (e.width >= Dm && e.height >= Om)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const Bm = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function zm(e, t, n) {
  return e.flatMap((r) => {
    if (!Bm.has(Xe(r.region))) return [];
    const o = st(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function ss(e, t, n) {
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
async function Hm(e) {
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
const Um = "reader-text-hover-copy", jm = "reader-text-hover-edit", Wm = "reader-text-hover-zoom", Km = "reader-text-hover-id";
function qm(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const Ec = "reader-text-hover-tools";
function zn({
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
const Vm = 26, Xm = 220;
function Ym(e, t = Xm) {
  return e.height < Vm * 2 || e.width < t;
}
function Jm({ state: e }) {
  return /* @__PURE__ */ h(e === "copied" ? ar : e === "failed" ? ft : _o, { ...Re, "aria-hidden": !0 });
}
function Gm({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [c, l] = N("idle"), [u, d] = N("idle"), [f] = N(() => qm()), m = I([]), v = (e == null ? void 0 : e.itemId) || "";
  if (O(() => {
    l("idle"), d("idle");
    const S = m.current;
    return () => {
      S.forEach((P) => window.clearTimeout(P)), m.current = [];
    };
  }, [v]), !e) return null;
  const b = ku(e.highlight.region, t), p = Xe(e.highlight.region), k = (S, P) => async (T) => {
    T.preventDefault(), T.stopPropagation();
    const R = await Hm(S);
    P(R ? "copied" : "failed"), m.current.push(window.setTimeout(() => P("idle"), 1200));
  }, g = p === "formula" ? "复制 LaTeX" : "复制", y = a || e.rect, w = s || (Ym(y) ? "outside" : "inside");
  return /* @__PURE__ */ h("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ h(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": p,
      style: y,
      children: /* @__PURE__ */ D(
        "div",
        {
          className: Ec,
          "data-placement": w,
          style: w === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ h(
              zn,
              {
                className: Km,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: k(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && qo(p) ? /* @__PURE__ */ h(
              zn,
              {
                className: jm,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ h(_i, { ...Re, "aria-hidden": !0 })
              }
            ) : null,
            b ? /* @__PURE__ */ h(
              zn,
              {
                className: Um,
                state: c,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: c === "copied" ? "已复制" : c === "failed" ? "复制失败" : g,
                onClick: k(b, l),
                children: /* @__PURE__ */ h(Jm, { state: c })
              }
            ) : null,
            o ? /* @__PURE__ */ h(
              zn,
              {
                className: Wm,
                state: "idle",
                label: "放大看这一块",
                title: p === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ h(Ru, { ...Re, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function Zm(e, t) {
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
function Qm(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = st(
      Zm(e, a),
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
const ep = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', tp = 256, dn = /* @__PURE__ */ new Map();
function np(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function xc(e) {
  const t = `${e || ""}`, { text: n, slots: r } = ji(t, { bareLatex: !0 }), o = np(n), a = ad(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = dn.get(t);
  if (!s && (s = Wi(o, r), dn.set(t, s), dn.size > tp)) {
    const i = dn.keys().next().value;
    i !== void 0 && dn.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function Lr(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function gt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function rp(e, t) {
  const n = e.typography, r = gt(t) || 1, o = gt(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = Lr(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(s, i * r)), l = gt(n == null ? void 0 : n.fit_min_font_size_pt), u = gt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), m = o ? o * r : c, v = gt(n == null ? void 0 : n.leading_em), b = [
    gt(n == null ? void 0 : n.padding_top_pt) || 0,
    gt(n == null ? void 0 : n.padding_right_pt) || 0,
    gt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    gt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((p) => p * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || ep,
    fontSizePx: Math.max(d, Math.min(f, m)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: v ? 1 + v : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (Lr(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : Lr(e.kind) ? "center" : "justify",
    padding: b,
    exact: !!o
  };
}
function op(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: a } = r, s = /* @__PURE__ */ new Map(), i = (d) => {
    const f = s.get(d);
    if (f !== void 0) return f;
    const { width: m, height: v } = e(d), b = m <= t + 0.5 && v <= n + 0.5;
    return s.set(d, b), b;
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
const ap = 512, fn = /* @__PURE__ */ new Map();
let co = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  co += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  co += 1;
}));
function sp(e, t, n, r) {
  return [
    co,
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
function Vo({ item: e, pageScale: t }) {
  const n = I(null), r = W(
    () => xc(e.translatedText),
    [e.translatedText]
  ), [o, a] = N(r.fallbackHtml), s = W(
    () => rp(e, t),
    [e, t]
  );
  O(() => {
    let d = !0;
    return a(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && a(f);
    }), () => {
      d = !1;
    };
  }, [r]), $e(() => {
    const d = n.current;
    if (!d) return;
    const [f, m, v, b] = s.padding, p = Math.max(1, e.rect.width - b - m), k = Math.max(1, e.rect.height - f - v), g = sp(o, p, k, s);
    let y = fn.get(g);
    if (y === void 0 && (y = op(
      (w) => (d.style.fontSize = `${w}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      p,
      k,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), fn.set(g, y), fn.size > ap)) {
      const w = fn.keys().next().value;
      w !== void 0 && fn.delete(w);
    }
    d.style.fontSize = `${y.toFixed(2)}px`;
  }, [o, e.rect.height, e.rect.width, s]);
  const [i, c, l, u] = s.padding;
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
        padding: `${i}px ${c}px ${l}px ${u}px`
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
function ip({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = W(
    () => Qm(e, t, n, r),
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
        Vo,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const cp = on(ip);
function lp({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((a) => t.has(a.itemId) && a.itemId !== r);
  return o.length ? /* @__PURE__ */ h("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((a) => {
    const s = a.highlight.pageSize.width;
    return /* @__PURE__ */ D("div", { className: "reader-edited-block", "data-reader-edited-id": a.itemId, children: [
      /* @__PURE__ */ h(
        Vo,
        {
          item: {
            itemId: a.itemId,
            translatedText: t.get(a.itemId) || "",
            status: "edited",
            kind: Xe(a.highlight.region),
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
const up = on(lp), Pc = 24, Et = Pc * 2 + 4, yt = 24, dp = 4, fp = 6, Lt = (e) => e.left + e.width, Rt = (e) => e.top + e.height;
function yn(e, t) {
  const n = Math.min(Lt(e), Lt(t)) - Math.max(e.left, t.left), r = Math.min(Rt(e), Rt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const is = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= Lt(t) && r >= t.top && r <= Rt(t);
}, hp = (e) => e.height > 40 && e.height > e.width * 2.5;
function mp(e, t, n) {
  if (!t.length || e.height < yt || e.width < n + 8) return null;
  const r = Math.max(...t.map(Rt)), o = Lt(e) - 4 - n;
  for (const a of [r, Rt(e) - 2]) {
    const s = Math.max(e.top, a - yt), i = { left: o, top: s, width: n, height: yt };
    if (!t.some((c) => yn(i, c) > 0)) return s - e.top;
  }
  return null;
}
function pp(e, t) {
  const n = [], r = (a) => {
    const s = Pc + dp, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: Lt(e), top: i, width: s, height: Et } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: Et } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - yt - 3, width: Et, height: yt + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: Rt(e), width: Et, height: yt + 3 } }), r(!0);
  const o = mp(e, t, Et);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: Lt(e) - 4 - Et, top: e.top + o, width: Et, height: yt } }), n;
}
function gp(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((g) => g.width > 0 && g.height > 0 && !hp(g)), i = s.filter((g) => is(g, t)), c = s.filter((g) => !is(g, t)), l = n.filter((g) => g !== t && yn(g, t) < t.width * t.height * 0.5), u = pp(t, i).filter(({ box: g, overhang: y }) => {
    const w = y ? fp : 0;
    return g.left >= -w && Lt(g) <= r + w && g.top >= 0 && Rt(g) <= o;
  }), d = ({ placement: g, tailTop: y }) => y === void 0 ? { placement: g } : { placement: g, tailTop: y }, f = ({ box: g }) => !c.some((y) => yn(g, y) > 0), m = u.filter((g) => g.placement !== "tail"), v = m.find((g) => f(g) && !l.some((y) => yn(g.box, y) > 0));
  if (v) return d(v);
  const b = m.find(f) || u.find((g) => g.placement === "tail" && f(g));
  if (b) return d(b);
  let p = null, k = Number.POSITIVE_INFINITY;
  for (const g of u) {
    const y = c.reduce((w, S) => w + yn(g.box, S), 0);
    y < k && (p = g, k = y);
  }
  return p ? d(p) : { placement: "outside" };
}
function yp(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - yt - 3 : Rt(r);
  return t >= r.left - 4 && t <= r.left + Et + 4 && n >= a && n <= a + yt + 3;
}
const Cr = (e) => e.left + e.width, $r = (e) => e.top + e.height;
function bp(e, t, n = 3, r = 6) {
  let o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > Cr(e) || d < e.top || d > $r(e) || (o = Math.min(o, l.left), a = Math.min(a, l.top), s = Math.max(s, Cr(l)), i = Math.max(i, $r(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, a - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(Cr(e) + r, s + n) - c.left, c.height = Math.min($r(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function wp(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function vp(e, t, n, r) {
  const [o, a] = N(null);
  return $e(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? wp(s) : [], c = Xe(t.highlight.region) === "figure", l = i.length && !c ? bp(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: l, ...gp({ frame: l, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function Mc(e) {
  return e.isComposing || e.keyCode === 229;
}
function kp({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = N(null), [i, c] = N(!1), [l, u] = N([]), [d, f] = N(""), [m, v] = N(""), [b, p] = N(!1), [k, g] = N(null), [y, w] = N([]), S = r.drafts, P = r.generation, T = C(async (x, E) => {
    if (e)
      try {
        u(Rm(await e.fetchRevisions(x, E)));
      } catch {
        u([]);
      }
  }, [e]);
  O(() => {
    if (s(null), u([]), g(null), w([]), v(""), !e || !t || !n) return;
    let x = !1;
    return c(!0), e.loadItem(t, n).then((E) => {
      if (x) return;
      const A = E == null ? void 0 : E.item;
      if (!A) throw new Error("找不到这一段的译文。");
      const $ = `${(E == null ? void 0 : E.item_id) || n}`, { source: F, translated: U } = Pm(A);
      s({ readerItemId: n, itemId: $, source: F, current: U }), f(S.get(n) ?? U);
    }).catch((E) => {
      x || g({ tone: "error", message: (E == null ? void 0 : E.message) || "读取这段译文失败。" });
    }).finally(() => {
      x || c(!1);
    }), T(t, n), () => {
      x = !0;
    };
  }, [e, t, n, T]);
  const R = C((x) => {
    f(x), n && S.set(n, x);
  }, [n, S]), M = C(async (x, E) => {
    if (!e || !a || b) return !1;
    const A = x ?? d;
    if (!A.trim()) return !1;
    p(!0), g(null), w([]);
    try {
      const $ = await e.revise(t, a.itemId, {
        translated_text: A,
        source: "user",
        reason: (E ?? m).trim() || "在阅读页手动修改",
        ...P.current != null ? { expected_generation: P.current } : {}
      }), F = Number($ == null ? void 0 : $.generation);
      return Number.isFinite(F) && (P.current = F), S.delete(a.readerItemId), s({ ...a, current: A }), f(A), v(""), ($ == null ? void 0 : $.changed) === !1 ? g({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, A), g({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), T(t, a.readerItemId), !0;
    } catch ($) {
      const F = $;
      return (F == null ? void 0 : F.reason) === "generation_mismatch" && (P.current = null), g({ tone: "error", message: (F == null ? void 0 : F.message) || "保存失败，请稍后再试。" }), w(Lm(F == null ? void 0 : F.issues)), !1;
    } finally {
      p(!1);
    }
  }, [e, a, b, d, m, t, o, T, S, P]), L = C(() => {
    n && S.delete(n);
  }, [n, S]);
  return {
    loading: i,
    loaded: (a == null ? void 0 : a.readerItemId) === n ? a : null,
    history: l,
    draft: d,
    setDraft: R,
    reason: m,
    setReason: v,
    saving: b,
    status: k,
    issues: y,
    save: M,
    discardDraft: L
  };
}
const Rc = "reader-inline-edit";
function Sp({ text: e }) {
  const [t, n] = N("");
  return O(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = xc(e);
      n(a.fallbackHtml), a.richHtml.then((s) => {
        r && n(s);
      });
    }, 250);
    return () => {
      r = !1, window.clearTimeout(o);
    };
  }, [e]), t ? /* @__PURE__ */ D("div", { className: "reader-inline-edit-preview", "data-inline-edit-preview": "true", children: [
    /* @__PURE__ */ h("span", { className: "reader-inline-edit-preview-label", children: "预览" }),
    /* @__PURE__ */ h("div", { className: "reader-live-translation-content", dangerouslySetInnerHTML: { __html: t } })
  ] }) : null;
}
function Tp({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var L;
  const s = e.itemId, i = kp({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = N(!1), [u, d] = N(!1), f = I(null), m = Fm(e.rect, t), v = W(() => $m(o), [o]), b = v.indexOf(s), { loaded: p } = i, k = i.saving || i.loading, g = n.blockedReason, y = !p || i.draft === p.current, { close: w, select: S } = n, P = C((x) => {
    const E = v[b + x];
    E && (S(E), a == null || a(E));
  }, [v, b, S, a]), T = C(() => {
    i.discardDraft(), w();
  }, [i, w]), R = C(async (x, E) => {
    await i.save(x, E) && w();
  }, [i, w]);
  O(() => {
    const x = (E) => {
      !E.altKey || E.key !== "ArrowUp" && E.key !== "ArrowDown" || (E.preventDefault(), P(E.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", x), () => window.removeEventListener("keydown", x);
  }, [P]), $e(() => {
    const x = f.current;
    if (!x) return;
    x.style.height = "auto";
    const E = m.mode === "inline" ? m.minHeight : 0;
    x.style.height = `${Math.max(E, x.scrollHeight + 2)}px`;
  }, [i.draft, p, m.mode, m.mode === "inline" ? m.minHeight : 0]);
  const M = m.mode === "inline" ? { left: m.left, top: m.top, width: m.width } : { left: m.left, width: m.width, top: m.top, bottom: m.bottom };
  return /* @__PURE__ */ D(Ie, { children: [
    m.mode === "popout" ? /* @__PURE__ */ h("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ D(
      "div",
      {
        className: `${Rc} is-${m.mode}`,
        style: M,
        role: "group",
        "aria-label": `改第 ${((L = n.target) == null ? void 0 : L.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
        "data-inline-edit-mode": m.mode,
        onPointerDown: (x) => x.stopPropagation(),
        children: [
          r && (p != null && p.source) ? /* @__PURE__ */ h(
            X,
            {
              className: `reader-inline-edit-source${c ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: c ? "收起原文" : "展开原文",
              onClick: () => l((x) => !x),
              children: p.source
            }
          ) : null,
          g ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: g }) : null,
          i.loading ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          p ? /* @__PURE__ */ h(
            Do,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: k || !!g,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (x) => i.setDraft(x.target.value),
              onKeyDown: (x) => {
                x.key === "Enter" && (x.metaKey || x.ctrlKey) ? (x.preventDefault(), y || R()) : x.key === "Escape" && (x.preventDefault(), T());
              }
            }
          ) : null,
          p ? /* @__PURE__ */ h(Sp, { text: i.draft }) : null,
          /* @__PURE__ */ D("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h(At, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: b <= 0, onClick: () => P(-1), children: /* @__PURE__ */ h(Iu, { ...Re, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(At, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: b < 0 || b >= v.length - 1, onClick: () => P(1), children: /* @__PURE__ */ h(Au, { ...Re, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              Oo,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: k || !!g || !p,
                onChange: (x) => i.setReason(x.target.value),
                onKeyDown: (x) => {
                  Mc(x.nativeEvent) || (x.key === "Enter" ? (x.preventDefault(), y || R()) : x.key === "Escape" && (x.preventDefault(), T()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ D(
              X,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((x) => !x),
                children: [
                  /* @__PURE__ */ h(Nu, { ...Re, "aria-hidden": !0 }),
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
                disabled: k || !!g || y || !i.draft.trim(),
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
          u && p && i.history.length ? /* @__PURE__ */ h("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((x, E) => {
            const A = x.text === p.current, $ = [Im(x.ts), x.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ D("li", { "data-block-edit-history": x.label, "data-current": A ? "true" : void 0, children: [
              /* @__PURE__ */ D("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ D("span", { children: [
                  $,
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
                    disabled: k || !!g,
                    onClick: () => {
                      R(x.text, `回到「${$.replace(" · ", " ")}」那一版`);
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
const cs = 6e3;
function Ic(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function Ac(e, t, n, r) {
  const o = e.width * t.width, a = e.height * t.height;
  let s = n * r / Math.max(1, o);
  const i = Math.max(o, a) * s;
  return i > cs && (s *= cs / i), {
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
  const s = I(null), [i, c] = N({ status: "loading", cssHeight: 0 }), l = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return O(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const m = f.getViewport({ scale: 1 }), v = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), b = Ac(n, m, r, v), p = s.current, k = p == null ? void 0 : p.getContext("2d");
        if (!p || !k) return;
        p.width = b.canvasWidth, p.height = b.canvasHeight, c({ status: "loading", cssHeight: b.cssHeight });
        const g = f.getViewport({ scale: b.scale, offsetX: b.offsetX, offsetY: b.offsetY }), y = f.render({ canvasContext: k, viewport: g });
        d = y, await y.promise, u || c({ status: "ready", cssHeight: b.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && c((m) => ({ status: "error", cssHeight: m.cssHeight }));
      }
    })(), () => {
      u = !0, d == null || d.cancel();
    };
  }, [e, l]), /* @__PURE__ */ D(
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
const Ep = 1600, Sr = { left: 0, top: 0, width: 1, height: 1 };
function Nc(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function xp(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || c - i < 0.02 ? null : { left: a, top: i, width: s - a, height: c - i };
}
async function Pp(e, t, n = Sr, r = Ep) {
  const o = await e.getPage(t), a = Ac(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, Nc(s);
}
async function Mp(e, t = Sr) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), Nc(s);
}
function Rp(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function _c(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const hn = /* @__PURE__ */ new Map(), Ip = 512;
function ls(e) {
  let t = hn.get(e);
  if (!t && (t = sd(e, !1).then(_c), hn.set(e, t), hn.size > Ip)) {
    const n = hn.keys().next().value;
    n !== void 0 && hn.delete(n);
  }
  return t;
}
function Ap(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const us = "rgb(40, 110, 215)", Np = 70, _p = 1400, Lp = 520, Cp = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function $p(e) {
  if (Cp() || typeof e.animate != "function") return;
  const t = Ap(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: us }, { color: us, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function Dp(e, t, n) {
  return !t || !n ? ls(e) : n(t).then((r) => _c(r) ?? ls(e));
}
function Op({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = W(() => {
    const p = /* @__PURE__ */ new Map(), k = [...e.blocks, ...e.tables.flatMap((g) => g.blocks)];
    for (const g of k) for (const y of g.lines) for (const w of y.items) "tex" in w && p.set(w.tex, w.svg);
    return [...p];
  }, [e]), [d, f] = N(() => /* @__PURE__ */ new Map());
  O(() => {
    let p = !0;
    return Promise.all(u.map(async ([k, g]) => [k, await Dp(k, g, s)])).then((k) => {
      p && f(new Map(k));
    }), () => {
      p = !1;
    };
  }, [u, s]);
  const m = Date.now() - o < 1500, v = I(null);
  O(() => {
    const p = v.current;
    if (!a || !p || typeof IntersectionObserver > "u") return;
    const k = [...p.querySelectorAll(".reader-layout-block")];
    for (const w of k) w.removeAttribute("data-risen");
    const g = /* @__PURE__ */ new Set(), y = new IntersectionObserver((w) => {
      for (const S of w) {
        if (!S.isIntersecting) continue;
        const P = S.target;
        P.setAttribute("data-risen", "run"), y.unobserve(P);
        const T = P.querySelectorAll(".reader-layout-line").length, R = setTimeout(() => {
          g.delete(R), P.setAttribute("data-risen", "done");
        }, Math.min(T * Np, _p) + Lp + 100);
        g.add(R);
      }
    }, { threshold: 0.2 });
    for (const w of k) y.observe(w);
    return () => {
      y.disconnect();
      for (const w of g) clearTimeout(w);
    };
  }, [a, e]);
  const b = (p) => {
    var k;
    `${((k = globalThis.getSelection) == null ? void 0 : k.call(globalThis)) || ""}`.trim() || $p(p.currentTarget);
  };
  return /* @__PURE__ */ D(
    "svg",
    {
      ref: v,
      className: `reader-layout-page${a ? " is-char-rise" : ""}`,
      "data-html-page": e.index + 1,
      viewBox: `0 0 ${e.width} ${e.height}`,
      width: t,
      height: n,
      preserveAspectRatio: "none",
      style: { fontFamily: r },
      children: [
        e.erase.map((p, k) => /* @__PURE__ */ h("rect", { x: p.rect[0], y: p.rect[1], width: p.rect[2] - p.rect[0], height: p.rect[3] - p.rect[1], fill: cn(p.fill) }, `erase:${k}`)),
        e.covers.map((p, k) => /* @__PURE__ */ h(
          "rect",
          {
            x: p.rect[0],
            y: p.rect[1],
            width: p.rect[2] - p.rect[0],
            height: p.rect[3] - p.rect[1],
            fill: cn(p.fill)
          },
          `${p.block}:${k}`
        )),
        e.tables.flatMap((p) => [
          ...(p.cover ? [p.cover] : []).map((k) => /* @__PURE__ */ h("rect", { x: k.rect[0], y: k.rect[1], width: k.rect[2] - k.rect[0], height: k.rect[3] - k.rect[1], fill: cn(k.fill) }, `${p.id}:cover`)),
          ...p.rules.map((k, g) => /* @__PURE__ */ h("rect", { x: k.rect[0], y: k.rect[1], width: k.rect[2] - k.rect[0], height: k.rect[3] - k.rect[1], fill: cn(k.fill) }, `${p.id}:rule:${g}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((p) => p.blocks)].map((p, k) => {
          const g = cn(p.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${m ? " is-arriving" : ""}`,
              "data-html-block": p.id,
              fill: g,
              fontSize: p.fontSize,
              fontWeight: p.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": k, color: g },
              children: p.lines.map((y, w) => /* @__PURE__ */ D("g", { className: "reader-layout-line", style: { "--l": w }, children: [
                c ? Fp(y, c).map(([S, P], T) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: S,
                    y: y.baseline - p.fontSize * 0.9,
                    width: P - S,
                    height: p.fontSize * 1.2,
                    rx: p.fontSize * 0.15
                  },
                  `find:${T}`
                )) : null,
                y.items.map((S, P) => {
                  const T = `${w}:${P}`;
                  if ("tex" in S) {
                    const R = d.get(S.tex);
                    if (!R) return null;
                    const M = Wd(S, y.baseline, p.fontSize);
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
                        "data-baseline": y.baseline,
                        onClick: b,
                        dangerouslySetInnerHTML: { __html: R.inner }
                      },
                      T
                    );
                  }
                  return /* @__PURE__ */ h(
                    "text",
                    {
                      x: S.x,
                      y: y.baseline,
                      lang: S.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: S.font && (i != null && i.get(S.font)) ? `"${i.get(S.font)}", ${r}` : void 0,
                      children: S.t
                    },
                    T
                  );
                }),
                l ? Bp(y, l).map(({ mark: S, x0: P, x1: T }, R) => /* @__PURE__ */ D(
                  "g",
                  {
                    className: S.className,
                    ...S.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: P, y: y.baseline - p.fontSize * 0.9, width: T - P, height: p.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: P, x2: T, y1: y.baseline + p.fontSize * 0.18, y2: y.baseline + p.fontSize * 0.18 })
                    ]
                  },
                  `mark:${R}`
                )) : null
              ] }, w))
            },
            `${p.id}:${o}:${a ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function Fp(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Xo(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(Lc(e, s, s + n.length));
  return a;
}
function Xo(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function Lc(e, t, n) {
  const { starts: r } = Xo(e), o = (s) => {
    const i = e.items[s + 1], c = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, a = (s) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= s && (i = c);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function Bp(e, t) {
  if (!e.items.length) return [];
  const { text: n } = Xo(e);
  return t(n).filter((r) => r.end > r.start && r.start >= 0 && r.end <= n.length).map((r) => {
    const [o, a] = Lc(e, r.start, r.end);
    return { mark: r, x0: o, x1: a };
  });
}
function Yo({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var y;
  const [d, f] = N(null), m = e.pages.has(t);
  O(() => {
    if (!m) return;
    let w = !0;
    return e.loadPage(t).then((S) => {
      w && f({ source: e, page: t, data: S });
    }), () => {
      w = !1;
    };
  }, [e, t, m]);
  const v = W(() => new Map(e.fonts.flatMap((w) => w.key ? [[w.key, w.family]] : [])), [e]), b = W(() => (w) => e.loadMath(w), [e]);
  if (!m) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const k = d.data;
  if (!k) return null;
  const g = ((y = e.background) == null ? void 0 : y.pageFor(t)) ?? null;
  return /* @__PURE__ */ D(Ie, { children: [
    i && g ? /* @__PURE__ */ h(Dn, { pdf: i, page: g, region: Sr, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      Op,
      {
        page: k,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: a,
        charRise: s,
        loadMath: b,
        fontByKey: v,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const Cc = Ot(null), $c = Ot(null);
function zp({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(Cc.Provider, { value: e, children: /* @__PURE__ */ h($c.Provider, { value: t, children: n }) });
}
function et() {
  return wt(Cc);
}
function Tr() {
  return wt($c);
}
const Dc = 1.414;
function Hp({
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
  onHoverRegion: v,
  liveTranslationLayout: b,
  liveTranslationPage: p,
  showLiveTranslation: k = r === "source",
  liveTranslationMissing: g = !1
}) {
  var be, ue;
  const y = et(), w = y == null ? void 0 : y.revisedBlocks, S = y == null ? void 0 : y.blockEdit, P = S == null ? void 0 : S.pendingEdits, T = y == null ? void 0 : y.editBlock, R = (y == null ? void 0 : y.findTerm) || "", M = r === "translated" ? "translated" : y != null && y.compareVersion ? "compare" : "source", L = r === "translated" ? (y == null ? void 0 : y.translatedLayout) ?? null : null, x = !!(L != null && L.source.pages.has(e)), E = y == null ? void 0 : y.textMarks, A = W(
    () => E ? ({ str: j }) => Tm(j, E(j), R) : R ? ({ str: j }) => gn(j, R) : void 0,
    [R, E]
  ), $ = I(c ?? Dc), [F, U] = N($.current);
  O(() => {
    c != null && Math.abs(c - $.current) >= 1e-3 && ($.current = c, U(c));
  }, [c]);
  const ne = I(u);
  ne.current = u;
  const Z = I(null), ee = I((j) => {
    var Q;
    Z.current = j, (Q = ne.current) == null || Q.call(ne, j);
  }).current, re = I(null), pe = I(`${t}@${n}`);
  $e(() => {
    const j = `${t}@${n}`;
    pe.current !== j && (pe.current = j, o && jp(Z.current, re.current));
  }, [o, n, t]), O(() => {
    o || Dr(re.current);
  }, [o]), O(() => () => Dr(re.current), []);
  const Y = Math.max(120, Math.floor(t * F)), ke = Math.max(Y, Math.ceil(s || 0)), ae = st(d, t, Y), te = W(
    () => zm(f, t, Y),
    [Y, f, t]
  ), [J, xe] = N(null), me = typeof v == "function", ge = me ? m ?? null : J, ce = (j) => {
    me ? j !== (m ?? null) && (v == null || v(j)) : xe((Q) => Q === j ? Q : j);
  }, H = W(
    () => te.find((j) => j.itemId === ge) || null,
    [ge, te]
  ), z = r === "translated" && ((be = S == null ? void 0 : S.target) == null ? void 0 : be.itemId) || "", _ = W(
    () => z && te.find((j) => j.itemId === z) || null,
    [z, te]
  ), q = vp(Z, o ? H : null, te, t), se = (j) => {
    var we, _e, Pe, He;
    if (j.pointerType === "touch") return;
    if (y != null && y.pointerTaken) {
      ce(null);
      return;
    }
    if (j.buttons !== 0) {
      ce(null);
      return;
    }
    if ((_e = (we = j.target) == null ? void 0 : we.closest) != null && _e.call(we, `.${Ec}`) || (He = (Pe = j.target) == null ? void 0 : Pe.closest) != null && He.call(Pe, `.${Rc}`)) return;
    const Q = j.currentTarget.getBoundingClientRect(), de = j.clientX - Q.left, Te = j.clientY - Q.top;
    if (yp(q, de, Te)) return;
    const ie = ss(te, de, Te);
    ce((ie == null ? void 0 : ie.itemId) || null);
  }, le = (j) => {
    if (j.pointerType === "mouse") return;
    const Q = j.currentTarget.getBoundingClientRect(), de = ss(
      te,
      j.clientX - Q.left,
      j.clientY - Q.top
    );
    ce((de == null ? void 0 : de.itemId) || null);
  }, oe = (j) => {
    !Number.isFinite(j) || j <= 0 || Math.abs($.current - j) < 1e-3 || ($.current = j, U(j), l == null || l(e, j));
  };
  return /* @__PURE__ */ D(
    "div",
    {
      ref: ee,
      [Ce]: e,
      [Le]: r,
      [vr]: Y,
      className: Uo,
      onPointerMoveCapture: se,
      onPointerDown: le,
      onDoubleClick: (j) => {
        const Q = y == null ? void 0 : y.zoomBlock;
        !Q || y != null && y.pointerTaken || !H || Xe(H.highlight.region) === "figure" && (j.preventDefault(), Q(H.itemId));
      },
      onPointerLeave: (j) => {
        j.pointerType === "mouse" && ce(null);
      },
      style: {
        width: t,
        height: ke,
        minHeight: ke
      },
      children: [
        o ? /* @__PURE__ */ h(
          uu,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !x,
            customTextRenderer: A,
            renderAnnotationLayer: !1,
            className: oc,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: cr,
                style: { width: t, height: Y }
              }
            ),
            onLoadSuccess: (j) => {
              try {
                const Q = j.getViewport({ scale: 1 });
                if (Q.width > 0) {
                  const de = Q.height / Q.width;
                  oe(de);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              Dr(re.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: cr,
            style: { width: t, height: Y },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ h("div", { ref: re, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        ae ? /* @__PURE__ */ h(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: ae,
            "aria-hidden": "true"
          }
        ) : null,
        o && a && k ? /* @__PURE__ */ h(
          cp,
          {
            layoutPage: b,
            pageState: p,
            width: t,
            height: Y
          }
        ) : null,
        o && k && g ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (P != null && P.size) ? /* @__PURE__ */ h(up, { targets: te, edits: P, width: t, excludeId: _ == null ? void 0 : _.itemId }) : null,
        o && _ && S ? /* @__PURE__ */ h(
          Tp,
          {
            target: _,
            page: { width: t, height: Y },
            edit: S,
            showSource: !!(y != null && y.editShowsSource),
            regions: y == null ? void 0 : y.regions,
            jumpToBlock: y == null ? void 0 : y.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (w != null && w.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: te.filter((j) => w.has(j.itemId)).map((j) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": j.itemId,
            style: { left: j.rect.left, top: j.rect.top, height: j.rect.height }
          },
          j.itemId
        )) }) : null,
        o && L && x ? /* @__PURE__ */ h(
          Yo,
          {
            source: L.source,
            page: e,
            width: t,
            height: Y,
            fontFamily: L.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: R,
            textMarks: E,
            coverWhileLoading: !0
          }
        ) : null,
        (ue = y == null ? void 0 : y.pageLayers) == null ? void 0 : ue.map((j) => /* @__PURE__ */ h(hr, { children: j.render({ page: e, width: t, height: Y, pane: M, active: o }) }, j.id)),
        /* @__PURE__ */ h(
          Gm,
          {
            target: o && !(y != null && y.pointerTaken) && (H == null ? void 0 : H.itemId) !== (_ == null ? void 0 : _.itemId) ? H : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: H && (w == null ? void 0 : w.get(H.itemId)) || 0,
            onEdit: T,
            onZoom: y == null ? void 0 : y.zoomBlock,
            frameRect: q == null ? void 0 : q.rect,
            placement: q == null ? void 0 : q.placement,
            tailTop: q == null ? void 0 : q.tailTop
          }
        )
      ]
    }
  );
}
const Up = on(Hp);
function jp(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function Dr(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const Or = 5, Wp = "120% 0px", Kp = 120, qp = "25% 0px";
let ds = 1;
const fs = /* @__PURE__ */ new WeakMap();
function Vp(e) {
  if (!e) return 0;
  const t = fs.get(e);
  if (t) return t;
  const n = ds;
  return ds += 1, fs.set(e, n), n;
}
function Xp() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const Yp = cu(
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
    onDocument: v,
    onMissingPart: b,
    onLoadError: p,
    onNumPagesChange: k,
    activeRegion: g = null,
    regions: y = [],
    readerMetadata: w = null,
    hoveredRegionId: S = null,
    onHoverRegion: P,
    liveTranslation: T,
    showLiveTranslation: R = t === "source",
    liveTranslationPendingLabel: M = "",
    paneAction: L
  }, x) {
    Yi();
    const { file: E, loading: A, error: $ } = xd(n, r), F = `${n}\0${Vp(E)}`, U = I(F);
    U.current = F;
    const [ne, Z] = N(null), ee = W(() => {
      const B = wd(E);
      if (!B) return null;
      if ("ranged" in B) {
        const V = Xi(B.ranged, {
          onFailure: () => Z({ identity: F, retry: V.retry })
        });
        return { range: V };
      }
      return B;
    }, [E, n]), re = (ne == null ? void 0 : ne.identity) === F ? ne : null, [pe, Y] = N(0), ke = pe > 0;
    O(() => {
      if (!(!re || !b))
        return b(t, { opened: ke, retry: () => {
          Z(null), re.retry();
        } }), () => b(t, null);
    }, [re, b, ke, t]);
    const [ae, te] = N(""), [J, xe] = N(null), [me, ge] = N(480), ce = I(null), H = I(0), z = W(() => Xp(), []), _ = W(() => ({
      cMapUrl: nn().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: nn().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: Vi,
      disableAutoFetch: !0
    }), []);
    No(x, () => J, [J]), O(() => {
      const B = (he) => {
        H.current = he, ge(he);
      }, V = (he) => {
        const Ae = xf(he, H.current);
        if (Ae !== "ignore") {
          if (ce.current && clearTimeout(ce.current), Ae === "immediate") {
            B(he);
            return;
          }
          ce.current = setTimeout(() => B(he), lc);
        }
      }, G = !!(c && c >= 80);
      V(G ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const Ee = !G && i && typeof ResizeObserver < "u" ? new ResizeObserver((he) => {
        var Ae, Fe;
        V(((Fe = (Ae = he[0]) == null ? void 0 : Ae.contentRect) == null ? void 0 : Fe.width) ?? i.clientWidth);
      }) : null;
      return Ee && i && Ee.observe(i), () => {
        Ee == null || Ee.disconnect(), ce.current && clearTimeout(ce.current);
      };
    }, [c, i, a]);
    const q = W(
      () => Sf(me, o),
      [me, o]
    ), [se, le] = N(() => /* @__PURE__ */ new Map()), [oe, be] = N(() => /* @__PURE__ */ new Set()), [ue, j] = N(() => /* @__PURE__ */ new Set()), Q = I(/* @__PURE__ */ new Map()), de = I(null), Te = I(null), [ie, we] = N(() => /* @__PURE__ */ new Set()), _e = I(/* @__PURE__ */ new Map()), Pe = C((B, V) => {
      le((G) => {
        if (G.get(B) === V) return G;
        const fe = new Map(G);
        return fe.set(B, V), fe;
      });
    }, []), He = C((B, V) => {
      const G = Q.current, fe = G.get(B), Ee = [de.current, Te.current];
      if (fe)
        for (const he of Ee)
          try {
            he == null || he.unobserve(fe);
          } catch {
          }
      if (V) {
        G.set(B, V);
        for (const he of Ee)
          try {
            he == null || he.observe(V);
          } catch {
          }
      } else
        G.delete(B);
    }, []), Me = I(/* @__PURE__ */ new Map()), Ye = C((B) => {
      const V = Me.current;
      let G = V.get(B);
      return G || (G = (fe) => He(B, fe), V.set(B, G)), G;
    }, [He]);
    O(() => {
      if (typeof IntersectionObserver > "u") return;
      const B = _e.current, V = new IntersectionObserver(
        (G) => {
          const fe = [], Ee = [];
          for (const he of G) {
            const Ae = he.target, Fe = ur(Ae);
            Number.isFinite(Fe) && (he.isIntersecting ? fe : Ee).push(Fe);
          }
          if ((fe.length || Ee.length) && be((he) => {
            let Ae = null;
            for (const Fe of fe)
              he.has(Fe) || (Ae = Ae || new Set(he), Ae.add(Fe));
            for (const Fe of Ee)
              he.has(Fe) && (Ae = Ae || new Set(he), Ae.delete(Fe));
            return Ae || he;
          }), fe.length) {
            for (const he of fe) {
              const Ae = B.get(he);
              Ae && (clearTimeout(Ae), B.delete(he));
            }
            j((he) => {
              let Ae = null;
              for (const Fe of fe)
                he.has(Fe) || (Ae = Ae || new Set(he), Ae.add(Fe));
              return Ae || he;
            });
          }
          for (const he of Ee)
            B.has(he) || B.set(he, setTimeout(() => {
              B.delete(he), j((Ae) => {
                if (!Ae.has(he)) return Ae;
                const Fe = new Set(Ae);
                return Fe.delete(he), Fe;
              });
            }, Kp));
        },
        { root: i, rootMargin: Wp, threshold: 0 }
      );
      de.current = V;
      for (const G of Q.current.values())
        try {
          V.observe(G);
        } catch {
        }
      return () => {
        V.disconnect(), de.current === V && (de.current = null);
        for (const G of B.values()) clearTimeout(G);
        B.clear();
      };
    }, [i]), O(() => {
      if (typeof IntersectionObserver > "u") return;
      const B = new IntersectionObserver(
        (V) => {
          we((G) => {
            let fe = null;
            for (const Ee of V) {
              const he = ur(Ee.target);
              !Number.isFinite(he) || Ee.isIntersecting === G.has(he) || (fe = fe || new Set(G), Ee.isIntersecting ? fe.add(he) : fe.delete(he));
            }
            return fe || G;
          });
        },
        { root: i, rootMargin: qp, threshold: 0 }
      );
      Te.current = B;
      for (const V of Q.current.values())
        try {
          B.observe(V);
        } catch {
        }
      return () => {
        B.disconnect(), Te.current === B && (Te.current = null);
      };
    }, [i]);
    const it = !!i && typeof IntersectionObserver < "u";
    $e(() => {
      Y(0), te(""), be(/* @__PURE__ */ new Set()), j(/* @__PURE__ */ new Set()), le(/* @__PURE__ */ new Map()), Q.current.clear();
      const B = _e.current;
      for (const V of B.values()) clearTimeout(V);
      B.clear(), k == null || k(0, t);
    }, [F, k, t]);
    const nt = C(
      (B) => {
        if (U.current !== F) return;
        const V = B.numPages;
        Y(V), te(""), k == null || k(V, t), f == null || f({ numPages: V, pane: t }), v && typeof B.getPage == "function" && v(B, t), m && typeof B.getOutline == "function" && lm(B).then((G) => {
          U.current === F && m(G, t);
        }, () => {
        });
      },
      [F, f, m, v, k, t]
    ), ht = C(
      (B) => {
        if (U.current !== F) return;
        const V = (B == null ? void 0 : B.message) || "PDF 解析失败";
        te(V), Y(0), k == null || k(0, t), p == null || p(B, t);
      },
      [F, p, k, t]
    ), Be = W(
      () => pe > 0 ? Array.from({ length: pe }, (B, V) => V + 1) : [],
      [pe]
    );
    O(() => {
      typeof IntersectionObserver < "u" || j(new Set(Be));
    }, [Be]);
    const Ke = W(
      () => at(g, w, t),
      [g, w, t]
    ), qe = W(() => {
      const B = /* @__PURE__ */ new Map();
      for (const V of y) {
        const G = at(V, w, t);
        if (!G) continue;
        const fe = B.get(G.box.page) || [];
        fe.push(G), B.set(G.box.page, fe);
      }
      return B;
    }, [t, w, y]), Je = W(() => {
      const B = /* @__PURE__ */ new Set();
      if (!S) return B;
      for (const [V, G] of qe)
        G.some((fe) => fe.itemId === S) && B.add(V);
      return B;
    }, [S, qe]), ye = W(() => {
      if (pe === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Be);
      if (oe.size === 0) {
        const fe = Math.min(pe, Or * 2 + 1);
        return new Set(Array.from({ length: fe }, (Ee, he) => he + 1));
      }
      const V = /* @__PURE__ */ new Set(), G = l === "off" ? Or : Or * 2;
      for (const fe of oe)
        for (let Ee = -G; Ee <= G; Ee++) {
          const he = fe + Ee;
          he >= 1 && he <= pe && V.add(he);
        }
      return V;
    }, [pe, Be, i, a, oe, l]), Ut = !n || !!$ || !!ae, K = n && ($ || ae) || s;
    return /* @__PURE__ */ D(
      "section",
      {
        ref: xe,
        className: `reader-panel ${Bt}${a ? "" : " is-hidden"}`,
        [Le]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (T == null ? void 0 : T.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          L ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: L }) : null,
          M ? /* @__PURE__ */ D("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: M })
          ] }) : null,
          Ut && !A ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: K }) : null,
          A ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          ee && !$ ? /* @__PURE__ */ h(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${q}px` },
              children: /* @__PURE__ */ h(
                du,
                {
                  file: ee,
                  loading: null,
                  error: null,
                  options: _,
                  onLoadSuccess: nt,
                  onLoadError: ht,
                  className: "reader-react-pdf-document",
                  children: Be.map((B) => {
                    if (ye.has(B))
                      return /* @__PURE__ */ h(
                        Up,
                        {
                          pane: t,
                          pageNumber: B,
                          width: q,
                          devicePixelRatio: z,
                          active: ue.has(B),
                          textLayer: !it || ie.has(B),
                          syncedMinHeight: (u == null ? void 0 : u.get(B)) || 0,
                          onMetrics: d,
                          cachedAspect: se.get(B),
                          onAspectChange: Pe,
                          sentinelRef: Ye(B),
                          regionHighlight: (Ke == null ? void 0 : Ke.box.page) === B ? Ke : null,
                          regionTargets: qe.get(B),
                          hoveredRegionId: S && Je.has(B) ? S : null,
                          onHoverRegion: P,
                          liveTranslationLayout: T == null ? void 0 : T.layoutByPage.get(B - 1),
                          liveTranslationPage: T == null ? void 0 : T.pagesByPage.get(B - 1),
                          showLiveTranslation: R,
                          liveTranslationMissing: Ch(T, B - 1)
                        },
                        `${t}-${B}`
                      );
                    const G = se.get(B) ?? Dc, fe = Math.max(120, Math.floor(q * G)), Ee = Math.max(fe, Math.ceil((u == null ? void 0 : u.get(B)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: Ye(B),
                        [Ce]: B,
                        [Le]: t,
                        [vr]: fe,
                        className: `${Uo} is-placeholder`,
                        style: {
                          width: q,
                          height: Ee,
                          minHeight: Ee
                        },
                        children: /* @__PURE__ */ h(
                          "div",
                          {
                            className: cr,
                            style: { width: q, height: fe },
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
), hs = on(Yp), Jp = 2e3, Gp = 6, Zp = 500, ms = "reader-react-resizing";
function Qp(e, t) {
  const n = I(null), r = I(null);
  $e(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const w = eg(e), S = Jt(e, w);
      if (!S) return;
      s = { pane: w, progress: S, started: performance.now() };
    }
    const { pane: i, progress: c, started: l } = s;
    let u = 0, d = null, f = e.scrollHeight, m = f, v = 0, b = l;
    const p = /* @__PURE__ */ new WeakMap(), k = typeof ResizeObserver > "u" ? null : new ResizeObserver((w) => {
      let S = !1;
      for (const P of w) {
        const T = Math.round(P.contentRect.height);
        p.has(P.target) && p.get(P.target) !== T && (S = !0), p.set(P.target, T);
      }
      S && _t(e, c, "auto", i);
    }), g = () => {
      var w;
      d && clearTimeout(d), cancelAnimationFrame(u), k == null || k.disconnect(), e.classList.remove(ms);
      for (const S of ps) e.removeEventListener(S, g);
      ((w = r.current) == null ? void 0 : w.stop) === g && (r.current = null);
    }, y = () => {
      _t(e, c, "auto", i);
      const w = e.scrollHeight;
      v = w === m ? v + 1 : 0, m = w;
      const S = performance.now() - b;
      v >= Gp && (w !== f || S > Zp) || S > Jp ? g() : u = requestAnimationFrame(y);
    };
    for (const w of ps) e.addEventListener(w, g, { passive: !0 });
    for (const w of Array.from(e.children)) k == null || k.observe(w);
    e.classList.add(ms), r.current = { ...s, stop: g }, d = setTimeout(() => {
      d = null, b = performance.now(), f = e.scrollHeight, m = f, v = 0, u = requestAnimationFrame(y);
    }, lc);
  }, [e, t]), O(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function eg(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Ce}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Le) || null;
  }
  return null;
}
const ps = ["wheel", "touchstart", "keydown", "pointerdown"], tg = 3;
function Oc(e, t) {
  let n = null;
  const r = (c) => {
    if (c.button !== 1) return;
    c.stopPropagation();
    const l = n ? null : t(c.target);
    l && (n = { id: c.pointerId, x: c.clientX, y: c.clientY, drag: l, moving: !1 });
  }, o = (c) => {
    if (c.pointerId !== (n == null ? void 0 : n.id)) return;
    if (c.stopPropagation(), !(c.buttons & 4)) {
      a(c);
      return;
    }
    const [l, u] = [c.clientX - n.x, c.clientY - n.y];
    if (!n.moving) {
      if (Math.hypot(l, u) < tg) return;
      n.moving = !0, e.setPointerCapture(c.pointerId), e.style.cursor = n.drag.cursor;
    }
    n.drag.move(l, u);
  }, a = (c) => {
    c.pointerId === (n == null ? void 0 : n.id) && (c.stopPropagation(), n = null, e.style.cursor = "");
  }, i = [["pointerdown", r], ["pointermove", o], ["pointerup", a], ["pointercancel", a], ["mousedown", (c) => {
    c.button === 1 && c.preventDefault();
  }]];
  for (const [c, l] of i) e.addEventListener(c, l, !0);
  return () => {
    e.style.cursor = "";
    for (const [c, l] of i) e.removeEventListener(c, l, !0);
  };
}
function ng(e) {
  O(() => {
    if (e)
      return Oc(e, (t) => {
        var a;
        const n = ((a = t.closest) == null ? void 0 : a.call(t, `.${Bt}`)) ?? null, r = { top: e.scrollTop, left: (n == null ? void 0 : n.scrollLeft) ?? 0 }, o = t.closest("[data-ink-active]");
        return {
          cursor: o ? getComputedStyle(o).cursor : "grabbing",
          move: (s, i) => {
            e.scrollTop = r.top - i, n && (n.scrollLeft = r.left - s);
          }
        };
      });
  }, [e]);
}
function rg(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function og(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(Bt)) && ((n = e.hasAttribute) != null && n.call(e, Le)));
}
function ag(e, t) {
  O(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!og(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${Bt}[${Le}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const c = rg(a, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function sg(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: c * l };
}
function ig(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const gs = 12;
function Jo(e) {
  return Array.from(e.querySelectorAll(`.${Bt}[${Le}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function cg(e) {
  const t = e.getBoundingClientRect();
  return Jo(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute(Le) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function lg(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function ug(e, t) {
  return e ? Jo(e).find((n) => n.getAttribute(Le) === t) ?? null : null;
}
function dg({ shellEl: e }) {
  const [t, n] = N([]), r = I(0), o = C(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = cg(e);
      n((i) => lg(i, s) ? i : s);
    }));
  }, [e]);
  O(() => {
    if (!e) return;
    o();
    const s = e.ownerDocument.defaultView;
    e.addEventListener("scroll", o, { capture: !0, passive: !0 });
    const i = s && typeof s.ResizeObserver < "u" ? new s.ResizeObserver(o) : null, c = () => {
      if (i) {
        i.disconnect(), i.observe(e);
        for (const d of Jo(e))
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
  return a.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ h(fg, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function fg({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - gs * 2), r = sg(e, n), o = I(null);
  if (!r) return null;
  const a = (f) => {
    const m = ug(t, e.pane);
    m && (m.scrollLeft = f);
  }, s = (f) => {
    var m, v;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (v = (m = f.currentTarget).setPointerCapture) == null || v.call(m, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const m = o.current;
    !m || m.pointerId !== f.pointerId || a(m.startScroll + ig(e, n, r.size, f.clientX - m.startX));
  }, c = (f) => {
    var m, v, b;
    ((m = o.current) == null ? void 0 : m.pointerId) === f.pointerId && (o.current = null, (b = (v = f.currentTarget).releasePointerCapture) == null || b.call(v, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const m = f.currentTarget.getBoundingClientRect(), v = f.clientX - m.left, b = e.width * 0.8;
    a(e.scrollLeft + (v < r.offset ? -b : b));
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
      style: { left: e.left + gs, width: n },
      onPointerDown: l,
      children: /* @__PURE__ */ h(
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
function Fc(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function hg(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function mg({ compare: e, onDone: t }) {
  return /* @__PURE__ */ D("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ h("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ h("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var s;
      const r = n.versionId === e.readingVersionId, o = ((s = e.compared) == null ? void 0 : s.versionId) === n.versionId, a = e.loading === n.versionId;
      return /* @__PURE__ */ h("li", { children: /* @__PURE__ */ D(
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: Fc(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(ar, { ...Re, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ h(_u, { ...Re, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ h("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ D("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ D(
        X,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ h(ar, { ...Re, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ D(
        X,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ h(ft, { ...Re, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function ys({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = hg(t), a = [e === "compare" ? "对比" : "正在读", r, Fc(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ D("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: a })
  ] });
}
function pg({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = N({ source: null, translated: null });
  return $e(() => {
    if (!e) return;
    const a = () => {
      const i = e.getBoundingClientRect(), c = (l) => {
        const u = e.querySelector(`[${Le}="${l}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: c("source"), translated: c("translated") });
    };
    a();
    const s = typeof ResizeObserver > "u" ? null : new ResizeObserver(a);
    return s == null || s.observe(e), e.querySelectorAll(`[${Le}]`).forEach((i) => s == null ? void 0 : s.observe(i)), window.addEventListener("resize", a), e.addEventListener("scroll", a, { passive: !0 }), () => {
      s == null || s.disconnect(), window.removeEventListener("resize", a), e.removeEventListener("scroll", a);
    };
  }, [e]), /* @__PURE__ */ D("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(ys, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(ys, { role: "reading", ...n }) }) : null
  ] });
}
const gg = () => () => {
}, bs = () => null;
function yg({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function bg(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function wg(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function vg(e) {
  const t = et(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: a,
    paneComposition: s
  } = e, i = (s == null ? void 0 : s.visibleMode) ?? e.mode ?? "compare", c = (s == null ? void 0 : s.compareMode) ?? e.compareMode ?? i === "compare", l = (s == null ? void 0 : s.showSource) ?? e.showSource ?? !0, u = (s == null ? void 0 : s.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (s == null ? void 0 : s.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), m = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, v = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? $n, b = c ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", p = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, k = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), g = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, y = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, w = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, S = (t == null ? void 0 : t.compareVersion) ?? null, P = (S == null ? void 0 : S.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", T = (t == null ? void 0 : t.translatedLayout) ?? null, R = T ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", M = S ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, L = T ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, x = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), E = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), A = t == null ? void 0 : t.onPdfOutline, $ = t == null ? void 0 : t.onPdfDocument, F = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), U = e.regions ?? (t == null ? void 0 : t.regions) ?? [], ne = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), Z = (t == null ? void 0 : t.regionHover) ?? null, [ee, re] = N(null), pe = Ft(
    Z ? Z.subscribe : gg,
    Z ? () => Z.get().itemId : bs,
    Z ? () => Z.get().itemId : bs
  ), Y = Z ? pe : ee, ke = C((H) => {
    Z ? Z.set(H, "pdf") : re(H);
  }, [Z]), ae = yg({
    mode: i,
    compareMode: c,
    showSource: l,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), J = Number.isFinite(p) && p > 0 ? bg(
    p,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !ae.compareMode && b === "off",
    typeof document > "u" ? p * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  Qp(m, J), ag(m, ae.compareMode), ng(m);
  const [xe, me] = N({}), ge = C((H, z) => {
    me((_) => ({ ..._, [H]: z }));
  }, []), ce = [ae.showSource && xe.source, ae.showTranslated && xe.translated].filter((H) => !!H);
  return /* @__PURE__ */ D(Ie, { children: [
    /* @__PURE__ */ D(
      "div",
      {
        ref: f,
        className: rc,
        "data-reader-region-count": U.length,
        "data-reader-structured-region-count": U.filter(gr).length,
        "data-reader-metadata-ready": ne ? "true" : "false",
        children: [
          /* @__PURE__ */ D(
            "main",
            {
              className: `${Ho} reader-mode-${ae.mode}`,
              "data-reader-mode": ae.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                g ? /* @__PURE__ */ h(
                  hs,
                  {
                    pane: "source",
                    url: P,
                    preloadedFile: M,
                    userZoom: v,
                    visible: ae.showSource,
                    scrollRoot: m,
                    pageWidthOverride: J,
                    spread: b,
                    rowHeights: ae.compareMode ? k : void 0,
                    onMetrics: x,
                    emptyLabel: w ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: E,
                    onOutline: S ? void 0 : A,
                    onDocument: S ? void 0 : $,
                    onMissingPart: ge,
                    activeRegion: F,
                    regions: (S == null ? void 0 : S.regions) ?? U,
                    readerMetadata: ne,
                    hoveredRegionId: Y,
                    onHoverRegion: ke,
                    liveTranslation: d ? a : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? wg(a) : "",
                    paneAction: d && ae.showTranslated ? /* @__PURE__ */ D(Ie, { children: [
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
                y ? /* @__PURE__ */ h(
                  hs,
                  {
                    pane: "translated",
                    url: R,
                    preloadedFile: L,
                    userZoom: v,
                    visible: ae.showTranslated,
                    scrollRoot: m,
                    pageWidthOverride: J,
                    spread: b,
                    rowHeights: ae.compareMode ? k : void 0,
                    onMetrics: x,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: E,
                    onOutline: T ? void 0 : A,
                    onDocument: T ? void 0 : $,
                    onMissingPart: ge,
                    activeRegion: F,
                    regions: U,
                    readerMetadata: ne,
                    hoveredRegionId: Y,
                    onHoverRegion: ke,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  T ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ h(dg, { shellEl: m }),
          S ? /* @__PURE__ */ h(pg, { shellEl: m, left: S.left, right: S.right }) : null
        ]
      }
    ),
    ce.length ? /* @__PURE__ */ D("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ h("span", { children: ce.every((H) => H.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ h(X, { variant: "ghost", size: "sm", onClick: () => ce.forEach((H) => H.retry()), children: "重试" })
    ] }) : null
  ] });
}
const kg = 72, Hn = 1500, Sg = 2e3, Tg = 1200;
function Eg(e, t) {
  return e - t < kg;
}
function xg(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Pg(e, t) {
  const [n, r] = N(!0), o = I(null), a = I(!1), s = I(!1), i = C(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = C((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, s.current || r(!1);
    }, u);
  }, [i]);
  O(() => {
    var w;
    const u = (w = e.current) == null ? void 0 : w.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, m = (S) => {
      S.pointerType !== "touch" && (Eg(S.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, c(Hn)));
    }, v = () => {
      a.current && (a.current = !1, c(Hn));
    }, b = (S) => {
      s.current = S.target instanceof Element && xg(S.target), s.current && (i(), r(!0));
    }, p = (S) => {
      var R;
      const P = S.relatedTarget;
      if (P instanceof Node && ((R = e.current) != null && R.contains(P))) return;
      const T = s.current;
      s.current = !1, T && !a.current && c(Hn);
    }, k = () => {
      a.current || (r(!0), c(Hn));
    }, g = () => {
      s.current = !1;
    }, y = e.current;
    return c(Sg), y == null || y.addEventListener("focusin", b), y == null || y.addEventListener("focusout", p), y == null || y.addEventListener("pointerdown", g), u.addEventListener("scroll", k, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", m, { passive: !0 }), u.addEventListener("pointerleave", v), window.addEventListener("resize", f), () => {
      i(), y == null || y.removeEventListener("focusin", b), y == null || y.removeEventListener("focusout", p), y == null || y.removeEventListener("pointerdown", g), u.removeEventListener("scroll", k, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", m), u.removeEventListener("pointerleave", v), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = I(t);
  return O(() => {
    l.current !== t && (l.current = t, !a.current && (r(!0), c(Tg)));
  }, [t, c]), n;
}
const Mg = [
  { id: "source", label: "原文", Icon: Li },
  { id: "compare", label: "对照", Icon: Ci },
  { id: "translated", label: "译文", Icon: $i }
];
function Rg(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function Ig(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Ag(e) {
  const t = et(), {
    mode: n,
    documentReady: r,
    onModeChange: o,
    liveTranslation: a = null,
    completion: s = null
  } = e, i = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, c = a ? Rg(a.state) : "", l = I(null), u = Pg(l, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ D("header", { className: "reader-workspace-bar", ref: l, "data-revealed": u ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ D("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Mg.map(({ id: d, label: f, Icon: m }) => {
          const v = n === d, b = Ig({
            id: d,
            documentReady: r,
            sourceViewOnly: i,
            liveTranslationAvailable: !!a
          });
          return /* @__PURE__ */ D(hr, { children: [
            /* @__PURE__ */ h(
              "button",
              {
                type: "button",
                className: `reader-workspace-tab${v ? " is-active" : ""}`,
                role: "tab",
                "aria-selected": v,
                "aria-label": f,
                title: b ? `${f} 需要文档任务` : f,
                disabled: b,
                onClick: () => o(d),
                children: /* @__PURE__ */ h(m, { ...ve, "aria-hidden": !0 })
              }
            ),
            d === "compare" ? e.compareExtra : null
          ] }, d);
        }) }),
        a ? /* @__PURE__ */ D("div", { className: "reader-live-strip", children: [
          /* @__PURE__ */ D(
            "button",
            {
              type: "button",
              className: `reader-live-translation-toggle is-${a.state.connection}${a.visible ? " is-active" : ""}`,
              "aria-pressed": a.visible,
              "aria-label": a.visible ? "隐藏实时译文" : "显示实时译文",
              title: a.state.error || `${c}，${a.visible ? "点一下看原文" : "点一下叠上译文"}`,
              onClick: a.onToggle,
              children: [
                /* @__PURE__ */ h(Lu, { ...ve, "aria-hidden": !0 }),
                /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: c })
              ]
            }
          ),
          a.latestPage && a.onJumpToLatest && a.latestPage !== a.currentPage ? /* @__PURE__ */ D(
            X,
            {
              className: "reader-live-translation-toggle reader-live-jump",
              "aria-label": `跳到最新译好的第 ${a.latestPage} 页`,
              title: `跳到最新译好的第 ${a.latestPage} 页`,
              onClick: a.onJumpToLatest,
              children: [
                /* @__PURE__ */ h(Cu, { ...ve, "aria-hidden": !0 }),
                /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
              ]
            }
          ) : null
        ] }) : s ? /* @__PURE__ */ h("div", { className: "reader-live-strip", children: /* @__PURE__ */ D(
          X,
          {
            className: "reader-live-translation-toggle is-done",
            title: "翻译完成，左右对照看最终译文",
            onClick: s.onOpenCompare,
            children: [
              /* @__PURE__ */ h($u, { ...ve, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
            ]
          }
        ) }) : null
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
const Bc = [];
function Ng() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = Bc;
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
function ws(e, t) {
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
function _g(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Lg(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Cg(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function $g(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n) => t.flatMap(({ id: r, marks: o }) => {
    try {
      return [...o(n)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${r} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function Dg(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Og(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function Fg(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Er = Ot(null), zc = Ot(null);
function Bg({ api: e, store: t, children: n }) {
  const r = W(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(Er.Provider, { value: r, children: n });
}
function tt() {
  const e = wt(Er);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const zg = () => () => {
}, vs = () => Bc;
function Hg(e) {
  return Ft(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function Go() {
  var t;
  const e = (t = wt(Er)) == null ? void 0 : t.store;
  return Ft((e == null ? void 0 : e.subscribe) ?? zg, (e == null ? void 0 : e.getSnapshot) ?? vs, (e == null ? void 0 : e.getSnapshot) ?? vs);
}
function kt(e) {
  var a;
  const t = (a = wt(Er)) == null ? void 0 : a.store, n = wt(zc);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  O(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), O(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class Ug extends lu {
  constructor() {
    super(...arguments);
    ct(this, "state", { failed: !1 });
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
const jg = on(function({ extensions: t }) {
  return /* @__PURE__ */ h(Ie, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(Ug, { id: n, children: /* @__PURE__ */ h(Wg, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function Wg({ id: e, title: t, children: n }) {
  const r = W(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(zc.Provider, { value: r, children: n });
}
function Kg({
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
      X,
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
const Gt = "draft";
function Un(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function lo(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function qg({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = N([]), [a, s] = N(null), [i, c] = N(null), [l, u] = N(""), [d, f] = N({ status: "loading", message: "" }), [m, v] = N(0), b = C(() => v((L) => L + 1), []), p = I(t);
  p.current = t;
  const k = I(r);
  k.current = r, O(() => {
    if (o([]), s(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let L = !0;
    return e.list(t).then(
      (x) => {
        L && (o(Un(x)), f({ status: "ready", message: "" }));
      },
      (x) => {
        if (!L) return;
        const E = x instanceof Error ? x.message : String(x);
        u(E), f({ status: "failed", message: E });
      }
    ), () => {
      L = !1;
    };
  }, [e, t, n, m]);
  const g = (L) => {
    throw u(L instanceof Error ? L.message : String(L)), L;
  }, y = C(async (L, x, E) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const A = await e.create({ documentId: t, anchor: L, body: x, ...E ? { source: E } : {} }).catch(g);
    return p.current === t && o(($) => Un([...$.filter((F) => F.id !== A.id), A])), A;
  }, [e, t]), w = C(async (L, x) => {
    if (!e) return null;
    u("");
    const E = await e.update(t, L, { body: x }).catch(g);
    return p.current === t && o((A) => Un(A.map(($) => $.id === E.id ? E : $))), E;
  }, [e, t]), S = C(async (L, x) => {
    if (e) {
      if (L === Gt) {
        if (!i) return;
        const E = await y(i, x);
        c(null), s({ id: E.id, editing: !1 });
        return;
      }
      await w(L, x), s({ id: L, editing: !1 });
    }
  }, [e, i, y, w]), P = C(async (L) => {
    if (L === Gt) {
      c(null), s(null);
      return;
    }
    e && (u(""), await e.remove(t, L).catch(g), o((x) => x.filter((E) => E.id !== L)), s((x) => (x == null ? void 0 : x.id) === L ? null : x));
  }, [e, t]), T = C(async (L, x) => {
    const E = k.current.find(($) => $.id === L);
    if (!e || !E) return;
    const A = ($) => o((F) => Un(F.map((U) => U.id === L ? { ...U, anchor: $ } : U)));
    u(""), A(x);
    try {
      await e.update(t, L, { anchor: x });
    } catch ($) {
      if (p.current !== t) return;
      A(E.anchor), u(`便签没挪成：${$ instanceof Error ? $.message : String($)}`);
    }
  }, [e, t]), R = C((L) => {
    c(L), s({ id: Gt, editing: !0 });
  }, []), M = C(() => {
    s(null), c(null);
  }, []);
  return W(
    () => ({
      enabled: !!e,
      notes: r,
      open: a,
      setOpen: s,
      draft: i,
      error: l,
      setError: u,
      load: d,
      reload: b,
      create: y,
      save: S,
      updateBody: w,
      move: T,
      remove: P,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: P,
      startDraft: R,
      close: M
    }),
    [e, r, a, i, l, d, b, y, S, w, T, P, R, M]
  );
}
const Vg = "retainpdf:reader:favorites:v1:", Xg = 500, Zo = 2e3;
function Qo() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Hc(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Vg}${t}` : "";
}
function Yg(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, Zo), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function kn(e, t = Qo()) {
  const n = Hc(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = Yg(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const uo = /* @__PURE__ */ new Set();
function Jg(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return uo.add(n), () => {
    uo.delete(n);
  };
}
function Uc(e, t, n) {
  const r = Hc(e), o = t.slice(0, Xg);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...uo]) a(e);
  return o;
}
function Gg(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, Zo);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function Zg(e, t, { storage: n = Qo(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = ey } = {}) {
  const a = kn(e, n), s = `${t.text || ""}`.trim().slice(0, Zo), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || Gg(a, s, i) ? a : Uc(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function Qg(e, t, n = Qo()) {
  return Uc(e, kn(e, n).filter((r) => r.id !== t), n);
}
function ey() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function ty(e) {
  const [t, n] = N(() => kn(e));
  O(() => (n(kn(e)), Jg(e, () => n(kn(e)))), [e]);
  const r = C(
    (a) => n(Zg(e, a)),
    [e]
  ), o = C((a) => n(Qg(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
const jn = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function ny(e, t) {
  const [n, r] = N([]), [o, a] = N(""), [s, i] = N({ status: "loading", message: "" }), [c, l] = N(0), u = C(() => l((v) => v + 1), []), d = I(0);
  O(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let v = !1;
    return e.list(t).then(
      (b) => {
        v || (r(b), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (b) => {
        if (v) return;
        const p = (b == null ? void 0 : b.status) === 404;
        i(p ? { status: "ready", message: "" } : { status: "failed", message: jn(b) }), p || a(`高亮没读出来：${jn(b)}`);
      }
    ), () => {
      v = !0;
    };
  }, [e, t, c]), O(() => {
    if (!o) return;
    const v = setTimeout(() => a(""), 4e3);
    return () => clearTimeout(v);
  }, [o]);
  const f = C(async (v) => {
    if (!e || !t) return null;
    d.current += 1;
    const b = { ...v, id: `pending-${d.current}`, createdAt: "" };
    r((p) => [...p, b]);
    try {
      const p = await e.create(t, v);
      return r((k) => k.map((g) => g.id === b.id ? p : g)), p;
    } catch (p) {
      return r((k) => k.filter((g) => g.id !== b.id)), a(jn(p)), null;
    }
  }, [e, t]), m = C(async (v) => {
    if (!e || !t || v.startsWith("pending-")) return !1;
    let b;
    r((p) => (b = p.find((k) => k.id === v), p.filter((k) => k.id !== v)));
    try {
      return await e.remove(t, v), !0;
    } catch (p) {
      return (p == null ? void 0 : p.missing) === "highlight" ? !0 : (b && r((k) => [...k, b]), a(jn(p)), !1);
    }
  }, [e, t]);
  return W(() => ({ highlights: n, add: f, remove: m, error: o, load: s, reload: u }), [n, f, m, o, s, u]);
}
const Sn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function jc(e, t) {
  const n = Sn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === Sn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function Wc(e) {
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
function ry({ highlights: e, notes: t, favorites: n = [] }) {
  var s;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && jc(u, i)) ?? null;
    return c && r.add(c.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((l = i.rects[0]) == null ? void 0 : l.y) ?? 0,
      quote: Sn(i.text),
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
      quote: Sn(i.anchor.selectedText),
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
      quote: Sn(i.text),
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
function JT(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const a = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((s) => a.includes(s));
  });
}
function oy(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function ay(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function GT(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of oy(e)) {
    n.push(`## 第 ${r} 页`);
    for (const a of o) n.push(ay(a));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const ZT = "page", sy = "retainpdf:reader:annotation-draft:v1:", ks = /* @__PURE__ */ new Map();
function iy(e) {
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
function cy(e) {
  const t = ks.get(e);
  if (t) return t;
  const n = `${sy}${e}:`, r = e ? iy(n) : /* @__PURE__ */ new Map(), o = {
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
  return ks.set(e, o), o;
}
const Fr = (e, t) => e.trim() === t.trim();
function ly({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: a, updateBody: s, removeNote: i }) {
  const [c, l] = N({}), [u, d] = N({}), f = cy(e), m = I({ documentId: e, annotations: n, notesLoad: r });
  m.current = { documentId: e, annotations: n, notesLoad: r };
  const v = I(/* @__PURE__ */ new Map()), b = I(/* @__PURE__ */ new Map()), p = I(/* @__PURE__ */ new Map()), k = I(/* @__PURE__ */ new Set()), g = C((P) => {
    const { key: T } = P, R = () => b.current.has(T) ? b.current.get(T) : (m.current.annotations.find((E) => E.key === T) ?? P).note, M = async () => {
      const E = f.get(T);
      if (!E || k.current.has(T)) return;
      const A = R(), $ = (A == null ? void 0 : A.body) ?? "";
      let F = E.text.trim(), U = !1;
      if (!(Fr(F, E.base) && !p.current.has(T)) && !Fr(F, $)) {
        if ($.trim() && !Fr($, E.base) && $.trim() !== p.current.get(T) && (F = F ? `${$.trim()}

${F}` : $.trim(), U = !0), A)
          F ? b.current.set(T, await s(A.id, F)) : P.highlight && (await i(A), b.current.set(T, null));
        else if (F && P.highlight) {
          const { status: ee } = m.current.notesLoad;
          if (m.current.documentId === e && ee !== "ready") throw new Error(ee === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          b.current.set(T, await a(Wc(P.highlight), F));
        }
        p.current.set(T, F);
      }
      const Z = f.get(T);
      Z && Z.text !== E.text ? f.set(T, { text: U ? `${F}

${Z.text}` : Z.text, base: F }) : f.set(T, null), U && d((ee) => ({ ...ee, [T]: (ee[T] ?? 0) + 1 }));
    }, L = (v.current.get(T) ?? Promise.resolve()).catch(() => {
    }).then(M).then(
      () => l((E) => {
        if (!(T in E)) return E;
        const { [T]: A, ...$ } = E;
        return $;
      }),
      (E) => {
        throw l((A) => ({ ...A, [T]: E instanceof Error ? E.message : String(E) })), E;
      }
    );
    v.current.set(T, L);
    const x = () => {
      v.current.get(T) === L && (v.current.delete(T), b.current.delete(T));
    };
    return L.then(x, x), L;
  }, [e, f, a, s, i]), y = C(async (P) => {
    k.current.add(P.key);
    const T = v.current.get(P.key);
    if (!T) return P.note;
    let R = P.note;
    return await T.catch(() => {
    }).then(() => {
      b.current.has(P.key) && (R = b.current.get(P.key));
    }), R;
  }, []), w = C((P, T) => {
    if (!T) {
      k.current.delete(P);
      return;
    }
    f.set(P, null), l(({ [P]: R, ...M }) => M);
  }, [f]), S = t && o && r.status === "ready";
  return O(() => {
    if (S)
      for (const P of f.keys()) {
        const T = m.current.annotations.find((R) => R.key === P);
        T && g(T).catch(() => {
        });
      }
  }, [S, f]), W(() => ({ drafts: f, failures: c, merges: u, flush: g, close: y, closed: w }), [f, c, u, g, y, w]);
}
const uy = 6e3;
function dy(e) {
  const [t, n] = N(null), r = I(0), o = I(e);
  o.current = e, O(() => n(null), [e]), O(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), uy);
    return () => clearTimeout(i);
  }, [t]);
  const a = C((i, c) => {
    r.current += 1;
    const l = r.current;
    n((u) => u ? { ...u, label: ` ${u.restores.length + 1} 条`, restores: [...u.restores, c], serial: l } : { label: i, restores: [c], failure: "", serial: l });
  }, []), s = C(() => {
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
const ea = "annotations", Kc = Ot(null);
function ta() {
  const e = wt(Kc);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function fy() {
  var e;
  try {
    const t = Ge();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function hy({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r } = tt(), o = W(fy, []), a = ny(o.highlights, t), s = qg({ port: o.notes, documentId: t, resetKey: n }), { favorites: i, add: c, remove: l } = ty(n), u = W(
    () => ry({ highlights: a.highlights, notes: s.notes, favorites: i }),
    [a.highlights, s.notes, i]
  ), d = I(0), f = I({}), [m, v] = N(null), [b, p] = N(null), { removed: k, offerUndo: g, undo: y } = dy(n), [w, S] = N("");
  O(() => {
    v(null), p(null), S("");
  }, [n]), O(() => {
    if (!w) return;
    const ae = setTimeout(() => S(""), 4e3);
    return () => clearTimeout(ae);
  }, [w]);
  const P = C((ae, te) => {
    d.current += 1, v({ key: ae, from: te, serial: d.current });
  }, []), T = C((ae) => {
    const te = `highlight:${ae.id}`;
    p(te), P(te, "page"), r(ea);
  }, [r, P]), R = !!(o.notes && t), { create: M, updateBody: L, remove: x } = s, E = C(async (ae) => {
    await x(ae.id);
    const te = a.highlights.some((J) => jc(ae, J)) ? "批注" : "笔记";
    g(te, async () => {
      await M(ae.anchor, ae.body, ae.source);
    });
  }, [a.highlights, x, M, g]), A = ly({
    documentId: t,
    canWrite: R,
    annotations: u,
    notesLoad: s.load,
    highlightsReady: a.load.status === "ready",
    create: M,
    updateBody: L,
    removeNote: E
  }), { add: $, remove: F } = a, { drafts: U, close: ne, closed: Z } = A, ee = C(async (ae) => {
    var ge;
    const { key: te, highlight: J, favorite: xe } = ae;
    if (xe) {
      l(xe.id), g("收藏", async () => c(xe));
      return;
    }
    let me = !1;
    try {
      const ce = await ne(ae);
      if (!J) {
        ce && await E(ce), me = !0;
        return;
      }
      const H = ((ge = U.get(te)) == null ? void 0 : ge.text.trim()) || (ce == null ? void 0 : ce.body) || "";
      ce && await x(ce.id);
      const z = (ce == null ? void 0 : ce.anchor) ?? Wc(J);
      me = await F(J.id);
      let _ = !me;
      if (!me && !ce) return;
      g(me ? "高亮" : "批注", async () => {
        const { id: q, createdAt: se, ...le } = J;
        if (!_ && !await $(le)) throw new Error("高亮没存成");
        _ = !0, H && await M(z, H, ce == null ? void 0 : ce.source);
      });
    } catch (ce) {
      throw S(`没删成：${ce instanceof Error ? ce.message : String(ce)}`), ce;
    } finally {
      Z(te, me);
    }
  }, [l, c, E, F, x, $, M, g, U, ne, Z]), re = C(async (ae) => {
    const te = u.find(({ note: J }) => (J == null ? void 0 : J.id) === ae);
    te != null && te.note ? te.highlight ? await E(te.note) : await ee(te) : await x(ae);
  }, [u, x, E, ee]), pe = W(() => ({ ...s, remove: re }), [s, re]), Y = !!(o.highlights && t), ke = W(
    () => ({ canHighlight: Y, canWrite: R, highlights: a, notes: pe, annotations: u, focus: m, point: P, editing: b, setEditing: p, annotate: T, saver: A, remove: ee, removed: k, undo: y, problem: w, bridge: f }),
    [Y, R, a, pe, u, m, P, b, T, A, ee, k, y, w]
  );
  return /* @__PURE__ */ h(Kc.Provider, { value: ke, children: e });
}
const my = on(function({ extensions: t }) {
  return /* @__PURE__ */ h(hy, { children: /* @__PURE__ */ h(jg, { extensions: t }) });
});
let Wn = null;
function py() {
  return Wn || (Wn = import("marked").catch((e) => {
    throw Wn = null, e;
  })), Wn;
}
function gy(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function yy(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, gy(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var c;
    const s = a.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
const by = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function wy(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(by, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function vy({ body: e, onCite: t }) {
  const n = I(null);
  return O(() => {
    const r = n.current;
    if (!r) return;
    let o = !0;
    return r.textContent = e, (async () => {
      try {
        const { marked: a } = await py(), { text: s, slots: i } = ji(wy(e), { bareLatex: !0 }), c = String(a.parse(s, { async: !1 })), l = i.length ? await Wi(c, i) : c;
        o && yy(r, l, "");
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
        var a, s, i;
        const o = (i = (s = (a = r.target).closest) == null ? void 0 : s.call(a, "sup.reader-note-cite")) == null ? void 0 : i.getAttribute("data-ref");
        o && t && t(o);
      }
    }
  );
}
function qc({ note: e, anchor: t, editing: n, notes: r, onBack: o, onCite: a }) {
  const s = (e == null ? void 0 : e.id) ?? Gt, [i, c] = N((e == null ? void 0 : e.body) ?? ""), [l, u] = N(!1);
  O(() => c((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
  const d = async (f) => {
    u(!0);
    try {
      await f();
    } catch {
    } finally {
      u(!1);
    }
  };
  return /* @__PURE__ */ D(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${lo(e.body)}` : "记一笔",
      onPointerDown: (f) => f.stopPropagation(),
      onKeyDown: (f) => {
        f.key === "Escape" && (f.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ D("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(Lo, { ...Re, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(X, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(ft, { ...Re, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ D("form", { className: "reader-note-edit", onSubmit: (f) => {
          f.preventDefault(), i.trim() && d(() => r.save(s, i.trim()));
        }, children: [
          /* @__PURE__ */ h(
            Do,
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
          /* @__PURE__ */ D("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ h(X, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: s, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ h(X, { type: "submit", variant: "primary", size: "sm", pending: l, disabled: !i.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ D(Ie, { children: [
          /* @__PURE__ */ h(vy, { body: e.body, onCite: a }),
          /* @__PURE__ */ D("div", { className: "reader-note-actions", children: [
            e.source && o ? /* @__PURE__ */ D(X, { variant: "ghost", size: "sm", onClick: () => o(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(Co, { ...Re, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            /* @__PURE__ */ h(X, { className: "reader-note-icon", disabled: l, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void d(() => r.remove(e.id)), children: /* @__PURE__ */ h(br, { ...Re, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(X, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(_i, { ...Re, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
function ky({ notes: e, page: t, height: n, onBack: r, onCite: o, pane: a, single: s = !0 }) {
  const i = (f) => f.page === t && (s || !a || a === f.pane), c = e.notes.filter((f) => i(f.anchor)), l = e.draft && i(e.draft) ? e.draft : null;
  if (!c.length && !l) return null;
  const u = (f) => {
    var m;
    return Math.round((((m = f.point) == null ? void 0 : m.y) ?? 0.04) * n);
  }, d = [
    ...c.map((f) => ({ note: f, anchor: f.anchor, id: f.id })),
    ...l ? [{ note: null, anchor: l, id: Gt }] : []
  ];
  return /* @__PURE__ */ h("div", { className: "reader-note-pins", "aria-label": "这一页的笔记", children: d.map(({ note: f, anchor: m, id: v }) => {
    var p, k;
    const b = ((p = e.open) == null ? void 0 : p.id) === v;
    return /* @__PURE__ */ D("div", { className: "reader-note-pin-slot", style: { top: u(m) }, "data-open": b ? "true" : void 0, children: [
      /* @__PURE__ */ h(
        X,
        {
          className: "reader-note-pin",
          "data-draft": f ? void 0 : "true",
          "aria-expanded": b,
          "aria-label": f ? `笔记：${lo(f.body)}` : "正在记的这一笔",
          title: f ? lo(f.body, 80) : "正在记的这一笔",
          onPointerDown: (g) => g.stopPropagation(),
          onClick: () => b ? e.close() : e.setOpen({ id: v, editing: !f }),
          children: /* @__PURE__ */ h(Lo, { ...yr, "aria-hidden": !0 })
        }
      ),
      b ? /* @__PURE__ */ h(qc, { note: f, anchor: m, editing: ((k = e.open) == null ? void 0 : k.editing) ?? !1, notes: e, onBack: r, onCite: o ?? void 0 }) : null
    ] }, v);
  }) });
}
function Vc([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function Sy(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function Xc(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => Vc(o, t));
}
function Ty(e, t, n = 0.06) {
  var v, b;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (v = e.sentenceBoxes) != null && v.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, a = r.map((p) => p[3] - p[1]).sort((p, k) => p - k), s = (b = e.sentenceBoxes) != null && b.length ? a[Math.floor(a.length / 2)] : 0;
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
function Ey(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const xy = 4200, Py = 314, My = 1.1;
function Ry(e) {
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
function Iy({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = N(null);
  O(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const a = r ? Ty(t, r) : null;
  if (!t.page || !a || !r) return null;
  const s = Math.min(Py, Math.round(a.width * r.width * My));
  return /* @__PURE__ */ D("div", { className: "reader-cite-preview", style: { width: s }, children: [
    /* @__PURE__ */ h(Dn, { pdf: e, page: t.page, region: a, cssWidth: s, label: `第 ${t.page} 页上的出处` }),
    Xc(t, r).map((i, c) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: Ey(i, a) }, c))
  ] });
}
function Ay({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const a = I(null), s = !!(e && e.page === t && (e.pane ?? "source") === n);
  return O(() => {
    var l;
    if (!s) return;
    const i = (l = a.current) == null ? void 0 : l.querySelector("span"), c = setTimeout(() => {
      var u;
      return (u = i == null ? void 0 : i.scrollIntoView) == null ? void 0 : u.call(i, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(c);
  }, [s, e == null ? void 0 : e.serial]), !e || !s ? null : /* @__PURE__ */ h("div", { ref: a, className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((i, c) => /* @__PURE__ */ h("span", { style: { left: i.left * r, top: i.top * o, width: i.width * r, height: i.height * o } }, c)) }, e.serial);
}
function Ny({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: a, visibleMode: s = "source" }) {
  const i = I(/* @__PURE__ */ new Map()), [c, l] = N(null), u = (e == null ? void 0 : e.citations) ?? null, d = I(/* @__PURE__ */ new Map()), f = I(() => null);
  f.current = (g) => {
    var w, S;
    const y = g.itemId ? n.find((P) => P.itemId === g.itemId) : null;
    return ((w = at(y, r, "source")) == null ? void 0 : w.pageSize) ?? ((S = r == null ? void 0 : r.source) == null ? void 0 : S.pages.find((P) => P.page === g.page)) ?? null;
  };
  const m = I(() => null);
  m.current = (g, y) => {
    const w = g.itemId ? n.find((T) => T.itemId === g.itemId) : null, S = at(w, r, "translated"), P = S && S.box.page === y ? st(S, 1, 1) : null;
    return P ? [P] : null;
  };
  const v = C(async (g) => {
    const y = f.current(g);
    if (y || !g.page || !a) return y;
    const w = g.page;
    return d.current.has(w) || d.current.set(w, a.getPage(w).then((S) => S.getViewport({ scale: 1 }), () => null)), d.current.get(w);
  }, [a]);
  O(() => {
    if (!c) return;
    const g = setTimeout(() => l(null), xy);
    return () => clearTimeout(g);
  }, [c]), O(() => {
    i.current.clear(), d.current.clear();
  }, [t, a]);
  const b = C((g) => {
    const y = Sy(g, s);
    if (!y) return;
    const { pane: w, page: S } = y;
    o(S, w, "出处");
    const P = Date.now();
    if (w === "translated") {
      const T = m.current(g, S);
      T ? l({ pane: w, page: S, boxes: T, serial: P }) : v(g).then((R) => l({ pane: w, page: S, boxes: R && g.blockBox ? [Vc(g.blockBox, R)] : [], serial: P }));
      return;
    }
    v(g).then((T) => l({ pane: w, page: S, boxes: Xc(g, T), serial: P }));
  }, [o, v, s]), p = C(async (g) => {
    let y = i.current.get(g);
    !y && u && t && ([y] = await u(t, [g]).catch(() => []), y && i.current.set(g, y)), y && b(y);
  }, [u, t, b]);
  return { citations: W(() => u && t ? {
    resolve: async (g) => {
      const y = await u(t, g);
      for (const w of y) i.current.set(w.ref, w);
      return y.map(Ry);
    },
    open: (g) => {
      const y = i.current.get(g.ref);
      y && b(y);
    },
    preview: a ? (g) => {
      const y = i.current.get(g.ref);
      return y != null && y.page ? /* @__PURE__ */ h(Iy, { pdf: a, citation: y, sizeOf: v }) : null;
    } : void 0
  } : void 0, [u, t, b, a, v]), flash: c, openRef: u && t ? p : null };
}
async function na(e, { page: t, pane: n, region: r, canvas: o }) {
  var i;
  const a = e[n] ?? (n === "translated" ? await ((i = e.loadTranslated) == null ? void 0 : i.call(e)) ?? null : null);
  if (a) return Pp(a, t, r);
  const s = o ?? document.querySelector(`[${Le}="${n}"] [${Ce}="${t}"] canvas`);
  if (!s) throw new Error(`第 ${t} 页还没画出来，翻到那一页再试`);
  return Mp(s, r);
}
const _y = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, Ss = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function Ly(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(_y, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => Cy(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function Cy(e) {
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
    t += Ss.test(o) || Ss.test(a) ? r : ` ${r}`;
  }
  return t;
}
const $y = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function Ts(e) {
  return $y.test(e);
}
function Dy(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function Oy(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (Ts(c.text) || Dy(c.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) Ts(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function Fy(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? Es(s) : null;
    i && By(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = Es(a), i = s.bottom - s.top, c = [...a].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    l && o.push(l);
  }
  return o;
}
function Es(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function By(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const fo = ".textLayer, .reader-layout-page, .reader-html-page", Kn = ".reader-layout-page", xs = "svg.reader-layout-math";
function ho(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function zy(e) {
  var t, n;
  return ((t = ho(e.startContainer)) == null ? void 0 : t.closest(fo)) ?? ((n = ho(e.endContainer)) == null ? void 0 : n.closest(fo)) ?? null;
}
const Hy = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, Uy = /^[\p{Script=Latin}\p{N}(\[$]/u;
function jy(e, t) {
  var s, i, c;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${xs}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, m;
    if (l.matches(xs))
      u = `$${l.getAttribute("data-tex") || ""}$`, m = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const b = l.textContent || "", p = l.firstChild;
      let k = 0, g = b.length;
      p && p === e.startContainer && (k = e.startOffset), p && p === e.endContainer && (g = e.endOffset), u = b.slice(k, g), m = l.getAttribute("y");
      let y = 0;
      try {
        y = ((s = l.getComputedTextLength) == null ? void 0 : s.call(l)) || 0;
      } catch {
        y = 0;
      }
      f = d + y, k > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const v = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && v !== o) n += `

`;
    else if (r !== null && m !== r) n += `
`;
    else if (n && Number.isFinite(a) && Number.isFinite(d)) {
      const b = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - a > b * 0.2 && Hy.test(n) && Uy.test(u) && (n += " ");
    }
    n += u, r = m, o = v, a = f;
  }
  return n;
}
function Wy(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = ho(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(Kn)) ?? (n != null && n.querySelector(Kn) ? n : null);
  if (r) {
    const o = r.matches(Kn) ? [r] : [...r.querySelectorAll(Kn)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => jy(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Yc(e) {
  return Ly(Wy(e));
}
const Ky = 4e3;
function qy(e, t, n) {
  if (e.length) {
    const o = um(e, n), a = o ? kc(e).find((s) => s.id === o) : null;
    if (a) return a.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function Ps(e) {
  var a, s;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${Ce}]`)) ?? null;
  return r ? { text: Yc(e).slice(0, Ky), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function ra(e, t, n, r, o) {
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
function Vy({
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
  const c = Number(e.getAttribute(Ce)) || 0;
  if (c < 1) return null;
  const l = e.getAttribute(Le) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, m = (r ? a.find((v) => v.itemId === r) ?? null : null) ?? (d ? ra(a, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (m == null ? void 0 : m.itemId) ?? null,
    selection: o,
    sourceText: `${(m == null ? void 0 : m.source.text) || (m == null ? void 0 : m.markdown) || ""}`.trim(),
    translatedText: `${(m == null ? void 0 : m.translatedBlockText) || (m == null ? void 0 : m.translated.text) || ""}`.trim(),
    section: qy(s, a, (m == null ? void 0 : m.source.page) ?? c),
    point: d
  };
}
const Xy = 50, mo = 1, Yy = 200;
function Jy(e, t) {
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
function Ms(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function Rs(e, t, n) {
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
const Gy = 8;
function Is(e, t) {
  const n = Ms(e), r = Ms(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const a = Rs(n.chars, r, !1), s = Rs(n.chars, r, !0), i = Math.min(Gy, r.length), c = a.length >= i, l = s.length >= i;
  return c && l && s.start >= a.start ? [n.at[a.start], n.at[s.end - 1] + 1] : c ? [n.at[a.start], e.length] : l ? [0, n.at[s.end - 1] + 1] : null;
}
function As(e, t, n) {
  const r = e.filter((o) => {
    const a = o[n];
    return a && a[1] > t[0] && a[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function Zy(e, t, n, r, o, a = 0) {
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
    for (const [d, f, m, v] of u.boxes) {
      const b = i < f ? f - i : i > v ? i - v : 0, p = s < d ? d - s : s > m ? s - m : 0, k = b * 4 + p;
      (!c || k < c.distance) && (c = { index: u.index, distance: k });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function Qy(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - mo), a = Math.min(r, n[1] + mo);
  if (o <= 1 && a >= r) return e;
  const s = t[o - 1], i = t[a - 1], c = e.sourceText.slice(s.source[0], i.source[1]).trim(), l = s.translated && i.translated && e.translatedText ? e.translatedText.slice(s.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: a, count: r } };
}
function eb(e, t, n) {
  if (e.selection) {
    const s = Is(e.sourceText, e.selection);
    if (s) return As(t, s, "source");
    const i = t.every((c) => c.translated) ? Is(e.translatedText, e.selection) : null;
    return i ? As(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), a = Zy(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return a ? [a, a] : null;
}
const tb = 1200;
function nb(e, t, n = tb) {
  return Promise.race([rb(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function rb(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < Yy) return e;
  const a = r.find((s) => s.itemId === e.itemId);
  if (!a || gr(a)) return e;
  try {
    const [s] = await t(n, [e.itemId]), i = s != null && s.found ? s.sentenceCount ?? 0 : 0;
    if (i < 2 + mo || i > Xy || s.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (v, b) => `${e.itemId}#${b + 1}`), l = Jy(await t(n, c), i);
    if (!l.length) return e;
    const u = s.translatedText === e.translatedText ? l : l.map((v) => ({ ...v, translated: null })), d = at(a, o, e.pane), f = d ? st(d, 1, 1) : null, m = eb(e, u, { blockBox: s.blockBox ?? null, rect: f });
    return m ? Qy(e, u, m) : e;
  } catch {
    return e;
  }
}
function ob(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Ce}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(Ce)) || 0, i = (o.closest(`[${Le}]`) ?? o).getAttribute(Le) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (a && c) return { page: a, pane: i, canvas: c, slot: o };
  }
  return null;
}
function Jc({ onDone: e, onCancel: t, then: n = "带进提问" }) {
  const [r, o] = N(null), a = I(null), s = I(null);
  O(() => {
    const l = (u) => {
      u.key === "Escape" && (u.preventDefault(), u.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", l, !0), () => window.removeEventListener("keydown", l, !0);
  }, [t]);
  const i = (l, u) => {
    const d = s.current;
    d && (d.style.pointerEvents = "none");
    try {
      return ob(l, u);
    } finally {
      d && (d.style.pointerEvents = "");
    }
  }, c = r ? { left: Math.min(r.from.x, r.to.x), top: Math.min(r.from.y, r.to.y), width: Math.abs(r.to.x - r.from.x), height: Math.abs(r.to.y - r.from.y) } : null;
  return /* @__PURE__ */ D(
    "div",
    {
      ref: s,
      className: "reader-ask-crop",
      role: "presentation",
      onContextMenu: (l) => {
        l.preventDefault(), t();
      },
      onPointerDown: (l) => {
        var d, f;
        if (l.button !== 0) return;
        const u = i(l.clientX, l.clientY);
        u && (a.current = u, (f = (d = l.currentTarget).setPointerCapture) == null || f.call(d, l.pointerId), o({ from: { x: l.clientX, y: l.clientY }, to: { x: l.clientX, y: l.clientY } }));
      },
      onPointerMove: (l) => {
        r && o({ from: r.from, to: { x: l.clientX, y: l.clientY } });
      },
      onPointerUp: (l) => {
        const u = a.current, d = r == null ? void 0 : r.from;
        if (a.current = null, o(null), !u || !d) return;
        const f = xp(u.canvas.getBoundingClientRect(), d, { x: l.clientX, y: l.clientY });
        f && e({ page: u.page, pane: u.pane, region: f, canvas: u.canvas, point: { x: d.x, y: d.y, target: u.slot } });
      },
      children: [
        /* @__PURE__ */ D("p", { className: "reader-ask-crop-hint", children: [
          "在书页上拖出一块，松开就",
          n,
          " · Esc 取消"
        ] }),
        c ? /* @__PURE__ */ h("div", { className: "reader-ask-crop-box", style: c }) : null
      ]
    }
  );
}
const Ns = 5e4, ab = 2e4;
function Br(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function QT(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function sb(e, t = null) {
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
function ib(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function Gc(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function eE(e, t) {
  var r;
  const n = Gc(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function tE(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function cb(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? lb(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function lb(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function ub(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = cb(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: ib(o.selection, n),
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
function db(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: Br(e.question.text, Ns), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: Br(e.answer.text, Ns),
      thought: e.answer.thought ? Br(e.answer.thought, ab) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function fb(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function hb(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function mb(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function pb(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const gb = 50, Zc = 2, zr = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function yb() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function _s(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function bb({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = N(!1), [i, c] = N(zr), [l, u] = N(!1), [d, f] = N(""), [m, v] = N("idle"), [b, p] = N(null), [k, g] = N(0), [y, w] = N([]), S = C((H) => {
    p(H), w([]);
  }, []), P = C((H) => w((z) => [...z, H].slice(-Zc)), []), [T, R] = N(() => /* @__PURE__ */ new Map()), M = I(/* @__PURE__ */ new Set()), L = I(/* @__PURE__ */ new Map()), x = (H) => {
    if (!H) return null;
    const z = L.current.get(H);
    return z || (E.current.records.some((_) => _.message_id === H) ? H : null);
  }, E = I(i);
  E.current = i;
  const A = I(t);
  A.current = t;
  const $ = I(0), F = C(async (H, z, _, q = []) => {
    if (!r) return;
    const se = await r.messages(H.conversation_id, { limit: gb, ..._ ? { beforeSeq: _ } : {} }), le = [...se.messages, ...q];
    $.current += 1;
    const oe = {
      conversation: H,
      main: z ?? H,
      records: le,
      compactions: se.compactions || [],
      hasMore: se.has_more,
      key: `${H.conversation_id}:${$.current}`,
      initial: ub(le, se.compactions || [], A.current.documentId)
    };
    E.current = oe, c(oe);
  }, [r]), U = C(async () => {
    s(!0);
    const H = E.current.conversation;
    if (!(!r || (H == null ? void 0 : H.kind) === "main" && H.status !== "archived")) {
      u(!0), f("");
      try {
        const z = await r.main(A.current.documentId || void 0);
        await F(z, z);
      } catch (z) {
        f(z instanceof Error ? z.message : String(z));
      } finally {
        u(!1);
      }
    }
  }, [r, F]), ne = C((H) => {
    S(H), U();
  }, [U]), Z = I(t.documentId);
  O(() => {
    Z.current !== t.documentId && (Z.current = t.documentId, E.current = zr, c(zr), S(null), R(/* @__PURE__ */ new Map()), L.current.clear(), a && U());
  }, [t.documentId, a, U]);
  const ee = C(async () => {
    const H = E.current, z = H.records[0];
    if (!(!H.conversation || !z || !H.hasMore)) {
      u(!0);
      try {
        await F(H.conversation, H.main, z.seq, H.records);
      } finally {
        u(!1);
      }
    }
  }, [F]), re = C(async (H) => {
    const z = () => E.current.records.some((_) => _.message_id === H);
    for (let _ = 0; _ < 20 && !z() && E.current.hasMore; _ += 1) await ee();
    for (const [_, q] of L.current) if (q === H) return _;
    return z() ? H : null;
  }, [ee]), pe = C(async (H) => {
    const _ = E.current.conversation;
    if (!r || !_) return;
    for (const ue of H.memoryIds) M.current.add(ue);
    let q = H.memoryIds;
    if (!q.length && o && H.startedAt) {
      const ue = hb(
        await o.list({ source_conversation_id: _.conversation_id, created_after: fb(H.startedAt) }).catch(() => []),
        M.current
      );
      for (const Q of ue) M.current.add(Q.id);
      q = ue.map((Q) => Q.id);
      const j = H.answerId;
      ue.length && j && R((Q) => new Map(Q).set(j, ue));
    }
    const se = db({ ...H, memoryIds: q }, A.current.documentId, yb(), x(H.editedFrom));
    let le;
    try {
      le = await r.append(_.conversation_id, se);
    } catch (ue) {
      if (_.kind !== "side" || !/ask_conversation_not_open/.test(_s(ue))) throw ue;
      await r.reopen(_.conversation_id), le = await r.append(_.conversation_id, se);
    }
    const [oe, be] = le.messages;
    H.questionId && oe && L.current.set(H.questionId, oe.message_id), H.answerId && be && L.current.set(H.answerId, be.message_id), c((ue) => {
      var j;
      return ((j = ue.conversation) == null ? void 0 : j.conversation_id) === _.conversation_id ? { ...ue, conversation: le.conversation, records: [...ue.records, ...le.messages] } : ue;
    }), n == null || n(le.messages), le.compaction_due && _.kind === "main" && r.compact(_.conversation_id).then(() => g((ue) => ue + 1), () => {
    });
  }, [r, o, n]), Y = C(async (H) => {
    const z = E.current.conversation, _ = x(H);
    if (!r || !z || !_) return null;
    try {
      await r.supersede(z.conversation_id, _);
    } catch (le) {
      if (!/ask_message_superseded/.test(_s(le))) throw le;
    }
    const q = E.current.records.find((le) => le.message_id === _), se = E.current.records.findIndex((le) => le.message_id === _);
    return c((le) => ({ ...le, records: le.records.map((oe, be) => be >= se && se >= 0 && !oe.superseded_at ? { ...oe, superseded_at: "now" } : oe) })), (q == null ? void 0 : q.selection) ?? null;
  }, [r]), ke = C((H) => {
    pe(H).catch((z) => f(`这一轮没存上：${z instanceof Error ? z.message : String(z)}`));
  }, [pe]), ae = C(async (H) => {
    var q;
    const z = E.current, _ = z.main;
    if (!(!r || !_ || ((q = z.conversation) == null ? void 0 : q.kind) !== "main")) {
      f("");
      try {
        const se = mb(z.records, H), le = await r.fork({
          parent_id: _.conversation_id,
          ...se ? { forked_from_message_id: se } : {},
          title: pb(H.text),
          ...A.current.documentId ? { document_id: A.current.documentId } : {}
        });
        await F(le, _);
      } catch (se) {
        f(`开不了副对话：${se instanceof Error ? se.message : String(se)}`);
      }
    }
  }, [r, F]), te = C(async (H) => {
    const z = E.current.main;
    if (r)
      try {
        await F(await r.get(H), z);
      } catch (_) {
        f(`打不开副对话：${_ instanceof Error ? _.message : String(_)}`);
      }
  }, [r, F]), J = C(async () => {
    const H = E.current.main;
    H && await F(H, H).catch(() => {
    });
  }, [F]), xe = C(async () => {
    const H = E.current.conversation;
    if (!(!r || (H == null ? void 0 : H.kind) !== "side")) {
      v("busy");
      try {
        await r.close(H.conversation_id), v("idle"), await J();
      } catch {
        v("failed");
      }
    }
  }, [r, J]), me = C(async () => r != null && r.archived ? r.archived(A.current.documentId) : [], [r]), ge = C(async (H) => {
    f(""), S(null);
    try {
      await F(H, E.current.main);
    } catch (z) {
      f(`打不开这个对话：${z instanceof Error ? z.message : String(z)}`);
    }
  }, [F, S]), ce = C(async () => {
    const H = E.current.main;
    if (!r || !H) return;
    await r.archive(H.conversation_id);
    const z = await r.main(A.current.documentId || void 0);
    await F(z, z);
  }, [r, F]);
  return {
    visible: a,
    view: i,
    loading: l,
    error: d,
    pending: b,
    compacted: k,
    setPending: S,
    extras: y,
    addExtra: P,
    closingSide: m,
    notices: T,
    persistent: !!r,
    openMain: U,
    ask: ne,
    close: C(() => s(!1), []),
    loadEarlier: ee,
    locate: re,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: x,
    onTurn: ke,
    rewrite: Y,
    fork: ae,
    openSide: te,
    backToMain: J,
    closeSide: xe,
    archiveMain: ce,
    listArchived: me,
    viewArchived: ge,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function Ls(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = sb({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80) };
}
function wb({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = N([]), s = I(0), i = I(r);
  i.current = r;
  const c = () => (s.current += 1, s.current);
  O(() => {
    var m, v;
    if (a([]), !e || !t) return;
    let d = !1;
    const f = (b) => {
      !d && b.length && a((p) => [...p, ...b]);
    };
    return (m = e.threads) == null || m.list(t).then(
      (b) => f(b.map((p) => ({ key: c(), anchor: p.anchor, threadId: p.threadId, title: p.title }))),
      () => {
      }
    ), (v = e.conversations) == null || v.bookMessages(t).then(
      (b) => f(b.map((p) => Ls(p, c(), i.current)).filter((p) => !!p)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = C((d) => {
    const f = d.filter((m) => !m.document_id || m.document_id === t).map((m) => Ls(m, c(), i.current)).filter((m) => !!m);
    f.length && a((m) => [...m.filter((v) => !f.some((b) => b.messageId === v.messageId)), ...f]);
  }, [t]), u = C((d) => a((f) => f.filter((m) => m.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function vb(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function kb(e, t, n) {
  var o;
  const r = Gc(e);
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
function Sb({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(Cn, { ...Re, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function Tb({ saved: e, onShow: t, onDone: n }) {
  return O(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ D(Ie, { children: [
    /* @__PURE__ */ h(Cn, { ...Re, "aria-hidden": !0 }),
    /* @__PURE__ */ D("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ h(X, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ D("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const Eb = pr(() => import("./ReaderAskPanel-DowUnfq-.js"));
function xb({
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
  pdfDocuments: v,
  loadTranslatedPdf: b,
  currentPage: p,
  visibleMode: k,
  activePanel: g = null,
  panelHost: y = null
}) {
  const w = W(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), S = C((K, B, V) => {
    const G = K ? a.find((he) => he.itemId === K) : null, fe = G ? at(G, s, B) : null, Ee = fe && fe.box.page === V ? st(fe, 1, 1) : null;
    return Ee ? { x: Ee.left, y: Ee.top } : null;
  }, [a, s]), P = wb({ port: e, documentId: n, resetKey: l, pointOf: S }), T = bb({ port: e, book: w, onAppended: P.addRecords }), R = Ny({ port: e, jobId: r, regions: a, metadata: s, goToPage: u, pdf: v.source, visibleMode: k }), [M, L] = N(null), [x, E] = N(null), A = C(
    (K, B, V, G) => Vy({
      pageElement: (K == null ? void 0 : K.closest(`[${Ce}]`)) ?? null,
      clientX: B,
      clientY: V,
      itemId: c(),
      selection: G,
      regions: a,
      bookmarks: i,
      metadata: s
    }),
    [c, a, i, s]
  ), $ = C(() => {
    var B;
    const K = Ps(((B = globalThis.getSelection) == null ? void 0 : B.call(globalThis)) ?? null);
    return !K.text || !K.element || !K.rect ? null : A(K.element, K.rect.left + K.rect.width / 2, K.rect.top + K.rect.height / 2, K.text);
  }, [A]), [F, U] = N(null), [ne, Z] = N(null), ee = I({ visible: T.visible, pending: T.pending, legacy: x });
  ee.current = { visible: T.visible, pending: T.pending, legacy: x };
  const re = I(0), pe = C((K) => {
    const B = ++re.current;
    nb(K, { citations: e == null ? void 0 : e.citations, jobId: r, regions: a, metadata: s }).then((V) => {
      B === re.current && Y(V);
    });
  }, [e, r, a, s, T.ask]), Y = (K) => {
    const { visible: B, pending: V, legacy: G } = ee.current;
    if (B && !G && V && !Pb(V, K)) {
      U(K);
      return;
    }
    U(null), E(null), T.ask(K);
  };
  O(() => {
    (!T.pending || !T.visible) && U(null);
  }, [T.pending, T.visible]);
  const ke = W(() => F ? {
    label: Mb(F),
    replace: () => {
      U(null), T.setPending(F);
    },
    ...T.extras.length < Zc ? {
      add: () => {
        U(null), T.addExtra(F);
      }
    } : {},
    dismiss: () => U(null)
  } : null, [F, T.extras.length, T.setPending, T.addExtra]);
  O(() => {
    if (!e) return;
    const K = (B) => {
      var fe;
      if (B.key !== "?" || B.metaKey || B.ctrlKey || B.altKey || B.defaultPrevented) return;
      const V = B.target;
      if ((fe = V == null ? void 0 : V.closest) != null && fe.call(V, "input, textarea, select, [contenteditable='true']")) return;
      const G = $();
      G && (B.preventDefault(), B.stopImmediatePropagation(), pe(G));
    };
    return window.addEventListener("keydown", K, !0), () => window.removeEventListener("keydown", K, !0);
  }, [e, $, pe]);
  const ae = I(v);
  ae.current = v;
  const te = I(b);
  te.current = b;
  const J = C(async ({ page: K, pane: B, region: V, canvas: G }) => {
    const fe = await na({ ...ae.current, loadTranslated: () => {
      var Ee;
      return ((Ee = te.current) == null ? void 0 : Ee.call(te)) ?? Promise.resolve(null);
    } }, { page: K, pane: B, region: V, canvas: G });
    return new File([fe], Rp(K, V), { type: "image/png" });
  }, []), [xe, me] = N(null), ge = I(T.pending);
  ge.current = T.pending;
  const ce = W(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(Du, { ...Re, "aria-hidden": !0 }),
    run: () => {
      const K = ge.current, B = (K == null ? void 0 : K.pane) || (k === "translated" ? "translated" : "source");
      return J({ page: (K == null ? void 0 : K.page) || p() || 1, pane: B, region: Sr });
    }
  }], [J, p, k]), [H, z] = N(!1), [_, q] = N(""), se = C(async (K) => {
    z(!1), q("");
    try {
      const B = await J(K), V = A(K.point.target, K.point.x, K.point.y, "");
      me((G) => ({ id: ((G == null ? void 0 : G.id) || 0) + 1, files: [B] })), V ? pe({ ...V, itemId: null, sourceText: "", translatedText: "" }) : T.openMain();
    } catch (B) {
      q(B instanceof Error ? B.message : String(B));
    }
  }, [J, A, pe]), le = C(() => z(!1), []), oe = C(() => {
    q(""), z((K) => !K);
  }, []), be = C(async (K) => {
    if (K.threadId && (e != null && e.threads) && n) {
      try {
        const B = await e.threads.get(n, K.threadId);
        E({ anchor: B.anchor || K.anchor, messages: B.messages || [], mark: K });
      } catch {
        E({ anchor: K.anchor, messages: [], mark: K });
      }
      return;
    }
    await ue(K.messageId);
  }, [e, n]), ue = async (K) => {
    E(null), await T.openMain();
    const B = K ? await T.locate(K) : null;
    B && Z((V) => ({ id: B, serial: ((V == null ? void 0 : V.serial) || 0) + 1 }));
  }, j = I(ue);
  j.current = ue;
  const Q = C((K) => {
    var B;
    return void j.current((B = K.source) == null ? void 0 : B.messageId);
  }, []), de = W(() => t.enabled ? Sb({
    anchorOf: (K) => kb(K, S, k === "translated" ? "translated" : "source"),
    sourceOf: (K) => {
      var G;
      const B = (G = T.view.conversation) == null ? void 0 : G.conversation_id, V = K ? T.storedIdOf(K) : null;
      return B && V ? { conversationId: B, messageId: V } : null;
    },
    save: (K, B, V) => {
      t.create(K, B, V).then(
        (G) => L((fe) => ({ note: G, error: "", serial: ((fe == null ? void 0 : fe.serial) || 0) + 1 })),
        (G) => L((fe) => ({ note: null, error: G instanceof Error ? G.message : String(G), serial: ((fe == null ? void 0 : fe.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, S, k, T.view.conversation, T.storedIdOf]), Te = C((K) => {
    u(K.anchor.page, K.anchor.pane, "笔记"), t.setOpen({ id: K.id, editing: !1 }), L(null);
  }, [u, t.setOpen]), ie = C((K) => {
    var G;
    if (!e) return [];
    const B = Ps(((G = globalThis.getSelection) == null ? void 0 : G.call(globalThis)) ?? null), V = A(K.target, K.clientX, K.clientY, B.element ? B.text : "");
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
        q(""), z(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !V.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(vb(V, o))
    }] : []] : [];
  }, [e, A, pe, t.enabled, t.startDraft, o]), we = x ? {
    anchor: x.anchor,
    messages: x.messages,
    onClose: () => E(null),
    onDelete: e != null && e.threads && x.mark.threadId ? () => {
      e.threads.remove(n, x.mark.threadId).catch(() => {
      }), P.removeMark(x.mark.key), E(null);
    } : void 0
  } : null, _e = W(() => f ? (K, B) => {
    f(K, B ?? void 0), requestAnimationFrame(() => m(K, "translated"));
  } : null, [f, m]), Pe = C((K) => Tc(a, K), [a]), [He, Me] = N(0), Ye = C(({ mode: K, width: B }) => {
    Me(K === "dock" ? Math.round(B) : 0);
  }, []), it = !T.persistent || !!T.view.conversation || !!T.error, [nt, ht] = N(0);
  O(() => {
    if (!T.visible) return;
    ht(p());
    let K = 0;
    const B = () => {
      window.clearTimeout(K), K = window.setTimeout(() => ht(p()), 200);
    };
    return document.addEventListener("scroll", B, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", B, { capture: !0 }), window.clearTimeout(K);
    };
  }, [T.visible, p]);
  const Be = e && (T.visible && it || x) ? /* @__PURE__ */ h(mr, { fallback: null, children: /* @__PURE__ */ h(
    Eb,
    {
      port: e,
      jobId: r,
      book: w,
      ask: T,
      legacy: we,
      onShowSelection: ({ page: K, pane: B }) => u(K, B, "提问"),
      onJumpToPage: (K) => u(K, void 0, "提问"),
      pageCount: d,
      onLayout: Ye,
      dockTaken: g !== null,
      dockHost: y,
      onEditBlock: _e,
      canEditBlock: Pe,
      attachTools: ce,
      attachRequest: xe,
      reading: nt > 0 ? { page: nt, pane: k === "translated" ? "translated" : "source" } : null,
      contextOffer: ke,
      focusMessage: ne,
      extraAnswerActions: de ? [de] : void 0,
      citations: R.citations
    }
  ) }) : null, Ke = C(() => L(null), []), qe = H || _ || M ? /* @__PURE__ */ D(Ie, { children: [
    H ? /* @__PURE__ */ h(Jc, { onDone: (K) => void se(K), onCancel: le }) : null,
    _ ? /* @__PURE__ */ D("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => q(""), children: [
      "截图没成：",
      _
    ] }) : null,
    /* @__PURE__ */ h(Tb, { saved: M, onShow: Te, onDone: Ke })
  ] }) : null, Je = T.visible && it || !!x, ye = T.close, Ut = C(() => {
    if (Je) {
      E(null), ye();
      return;
    }
    T.openMain();
  }, [Je, ye, T.openMain]);
  return { marks: P.marks, onMark: be, menuItems: ie, panel: Be, overlay: qe, cropping: H, toggleCrop: oe, open: T.openMain, toggle: Ut, showing: Je, reserveRight: Je ? He : 0, enabled: !!e, backToConversation: Q, citationFlash: R.flash, openCitation: R.openRef };
}
function Pb(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function Mb(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const Rb = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function Ib() {
  const e = tt(), t = W(() => {
    try {
      return Ge().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r } = ta(), o = xb({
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
  }), { marks: a, onMark: s, menuItems: i, panel: c, overlay: l, cropping: u, toggleCrop: d, enabled: f, toggle: m, showing: v, reserveRight: b, backToConversation: p, citationFlash: k, openCitation: g } = o, y = n.enabled;
  O(() => (r.current = f ? { backToConversation: p, openCitation: g } : {}, () => {
    r.current = {};
  }), [r, f, p, g]);
  const w = W(() => f ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: Co,
      pressed: v,
      onClick: m
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Ou,
      place: "bottom",
      pressed: u,
      onClick: d
    }],
    menuItems: i,
    // 左边白边的「?」、右边白边的笔记便签。
    pageLayer: a.length || n.notes.length || n.draft || k ? ({ page: S, width: P, height: T, pane: R }) => /* @__PURE__ */ D(Ie, { children: [
      /* @__PURE__ */ h(Ay, { flash: k, page: S, pane: R, width: P, height: T }),
      a.length ? /* @__PURE__ */ h(Kg, { marks: a, page: S, height: T, onOpen: s }) : null,
      y ? /* @__PURE__ */ h(ky, { notes: n, page: S, height: T, onBack: p, onCite: g, pane: R, single: e.visibleMode !== "compare" }) : null
    ] }) : void 0,
    shortcuts: Rb,
    reserveRight: b,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: u
  } : {}, [f, i, a, s, m, v, b, u, d, y, n, p, e.visibleMode, k, g]);
  return kt(w), /* @__PURE__ */ D(Ie, { children: [
    c,
    l
  ] });
}
const Ab = { id: "ask", title: "提问", Component: Ib };
function Nb({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ D("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ h("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ h(X, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function oa(e) {
  const t = I(!1);
  return e && (t.current = !0), t.current;
}
const _b = pr(() => import("./AnnotationsPanel-DcaBfCi-.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), Qc = { id: ea, label: "批注", short: "批注", Icon: Cn, needsJob: !1, width: 340 };
function Lb() {
  const e = tt(), t = e.activePanel === Qc.id;
  if (!oa(t)) return null;
  const r = /* @__PURE__ */ h(mr, { fallback: null, children: /* @__PURE__ */ h(_b, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? wr(r, e.panelHost) : r;
}
function Cb() {
  const { activePanel: e, versionId: t } = tt(), { removed: n, undo: r, problem: o, canWrite: a, notes: s, focus: i, bridge: c } = ta(), l = W(() => a ? {
    book: {
      notes: {
        state: s,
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
  } : {}, [a, s, t, i, c]);
  return kt(l), /* @__PURE__ */ D(Ie, { children: [
    /* @__PURE__ */ h(Lb, {}),
    /* @__PURE__ */ h(Nb, { removed: n, onUndo: r }),
    o && e !== ea ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const $b = {
  id: "annotations",
  title: "批注",
  Component: Cb,
  panels: [Qc]
};
function po() {
  try {
    return Ge().translationVersions ?? null;
  } catch {
    return null;
  }
}
function Db(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function Ob(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function Fb(e, t) {
  const n = new URL(e);
  return n.searchParams.set("job_id", t), n.searchParams.delete("block_id"), `${n.pathname}${n.search}${n.hash}`;
}
function Bb({ documentId: e, jobId: t }) {
  const [n, r] = N([]), [o, a] = N(null);
  O(() => {
    r([]);
    const i = po();
    if (!i || !e) return;
    let c = !1;
    return i.list(e).then((l) => {
      c || (r(l.versions), a(l.currentVersionId));
    }).catch(() => {
    }), () => {
      c = !0;
    };
  }, [e, t]);
  const s = Ob(n, t, o);
  return W(() => ({ versions: n, readingVersionId: s }), [n, s]);
}
function zb({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = N(null), [s, i] = N(""), [c, l] = N(""), u = I(0);
  O(() => {
    u.current += 1, a(null), i(""), l("");
  }, [e, t]);
  const d = C((v) => {
    const b = po(), p = n.find((g) => g.versionId === v);
    if (!b || !p || !e) return;
    const k = ++u.current;
    i(v), l(""), (async () => {
      const g = Ge(), y = await b.resolveJob(e, v);
      if (!y) throw new Error("这一份还没有能读的译文。");
      const w = await g.loadReaderPayload(y, { includeOptionalArtifacts: !0 }), S = g.resolveReaderTranslatedPdfUrl(w.jobPayload, w.manifestPayload);
      if (!S) throw new Error("这一份没有译文 PDF。");
      return { versionId: v, name: p.name, jobId: y, url: S, regions: Db(Ai(w.regionsPayload)) };
    })().then((g) => {
      k === u.current && a(g);
    }).catch((g) => {
      k === u.current && l((g == null ? void 0 : g.message) || "这一份打不开。");
    }).finally(() => {
      k === u.current && i("");
    });
  }, [e, n]), f = C(() => {
    u.current += 1, a(null), i(""), l("");
  }, []), m = C(async () => {
    var p, k;
    const v = po();
    if (!v || !o || !e) return;
    try {
      await v.select(e, o.versionId);
    } catch (g) {
      l((g == null ? void 0 : g.message) || "换不过去，请稍后再试。");
      return;
    }
    const b = (p = globalThis.location) == null ? void 0 : p.href;
    b && ((k = globalThis.history) == null || k.replaceState(globalThis.history.state, "", Fb(b, o.jobId))), a(null);
  }, [o, e]);
  return W(() => ({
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
function Hb(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: Fu,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(mg, { compare: e, onDone: t })
  } : null;
}
function Ub(e) {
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
function jb() {
  var i;
  const e = tt(), t = zb({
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
  const s = W(() => {
    const c = Hb(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: Ub(t) };
  }, [t]);
  return kt(s), null;
}
const Wb = { id: "compare", title: "对比版本", Component: jb }, go = "data-page-surface", yo = /* @__PURE__ */ new WeakMap();
function Kb(e, t) {
  return yo.set(e, t), e.setAttribute(go, ""), () => {
    yo.delete(e), e.removeAttribute(go);
  };
}
function In(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${go}]`);
  return t ? yo.get(t) ?? null : null;
}
function aa(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = In(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function el(e) {
  var i;
  if (!e || e.isCollapsed || !e.rangeCount) return [];
  const t = e.getRangeAt(0), n = t.commonAncestorContainer, r = n.nodeType === 3 ? [n] : (() => {
    const c = [], l = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
    for (let u = l.nextNode(); u; u = l.nextNode()) t.intersectsNode(u) && c.push(u);
    return c;
  })(), o = [], a = /* @__PURE__ */ new Map();
  for (const c of r) {
    const l = (i = c.parentElement) == null ? void 0 : i.closest(fo);
    if (!l) continue;
    const u = l.closest(`.${Bt}`) ?? l;
    let d = a.get(u);
    d || (d = u.getBoundingClientRect(), a.set(u, d));
    const f = document.createRange();
    if (f.selectNodeContents(c), c === t.startContainer && f.setStart(c, t.startOffset), c === t.endContainer && f.setEnd(c, t.endOffset), !!f.toString().trim())
      for (const m of f.getClientRects()) {
        const v = Math.max(m.left, d.left), b = Math.min(m.right, d.right);
        b - v > 0.5 && o.push({ left: v, top: m.top, right: b, bottom: m.bottom });
      }
  }
  const s = n.nodeType === 1 ? n : n.parentElement;
  for (const c of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!t.intersectsNode(c)) continue;
    const l = c.getBoundingClientRect();
    l.width > 0.5 && o.push({ left: l.left, top: l.top, right: l.right, bottom: l.bottom });
  }
  return Fy(o);
}
const qn = (e) => Math.min(1, Math.max(0, e));
function qb(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, a = (r.top + r.bottom) / 2, s = t.find((f) => o >= f.left && o <= f.left + f.width && a >= f.top && a <= f.top + f.height);
    if (!s || s.width <= 0 || s.height <= 0) continue;
    const i = qn((r.left - s.left) / s.width), c = qn((r.top - s.top) / s.height), l = { x: i, y: c, w: qn((r.right - s.left) / s.width) - i, h: qn((r.bottom - s.top) / s.height) - c };
    if (l.w <= 0 || l.h <= 0) continue;
    const u = `${s.pane}:${s.page}`, d = n.get(u) ?? { page: s.page, pane: s.pane, rects: [] };
    d.rects.push(l), n.set(u, d);
  }
  return [...n.values()];
}
function sa(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(vr)) || 0;
  return {
    page: Number(e.getAttribute(Ce)) || 0,
    pane: e.getAttribute(Le) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function ia(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = el(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${Ce}][${Le}]`)) {
    const a = sa(o);
    a && r.push(a);
  }
  return qb(n, r);
}
const Vb = ".textLayer", Cs = 8, Xb = 34, Yb = 56;
function tl(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Zt(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = zy(n);
  if (!r) return null;
  const o = Yc(e);
  if (!o) return null;
  const a = r.closest(`[${Ce}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(Ce)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(Le)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function ca(e) {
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
const nl = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function Jb() {
  const e = Zt();
  return e ? [{ key: "copy", label: "复制", hint: nl ? "⌘C" : "Ctrl+C", onSelect: () => {
    ca(e.text);
  } }] : [];
}
function Gb(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function Zb(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function Qb(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function $s(e, t) {
  const n = tl(e), r = n == null ? void 0 : n.closest(Vb), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = Gb(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), c = a.slice(i, Math.min(a.length, s + 61)), l = Oy(Zb(c), s - i);
  if (!l) return null;
  const u = Qb(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function ew(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = $s(t.startContainer, "start"), r = $s(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function tw({ menuItemsAt: e }) {
  const t = I(null), n = I(!1), r = I(!1), o = I(0), a = I(e);
  a.current = e;
  const [s, i] = N(null), c = I(null), l = C(() => {
    var R;
    o.current = 0;
    const d = t.current;
    if (!d) return;
    const f = ((R = globalThis.getSelection) == null ? void 0 : R.call(globalThis)) ?? null, m = el(f), v = m.length && f ? In(tl(f.getRangeAt(0).startContainer)) : null, b = v ? m.flatMap((M) => v.project(M) ?? []) : m, p = v ? [] : b, k = d.getBoundingClientRect();
    for (; d.children.length > p.length; ) d.lastElementChild.remove();
    if (p.forEach((M, L) => {
      const x = d.children[L] ?? d.appendChild(document.createElement("div"));
      x.className = "reader-selection-band", x.style.left = `${M.left - k.left}px`, x.style.top = `${M.top - k.top}px`, x.style.width = `${M.right - M.left}px`, x.style.height = `${M.bottom - M.top}px`;
    }), !n.current) return;
    const g = Zt(f);
    if (!g || !b.length) {
      n.current = !1, i(null);
      return;
    }
    const y = b[0], w = b[b.length - 1], S = (Math.min(...b.map((M) => M.left)) + Math.max(...b.map((M) => M.right))) / 2 - k.left, P = y.top - k.top - Cs - Xb, T = P >= Yb ? P : w.bottom - k.top + Cs;
    i((M) => {
      var A;
      const L = M && M.text === g.text ? M.actions : a.current({
        target: g.layer,
        clientX: (m[0].left + m[0].right) / 2,
        clientY: (m[0].top + m[0].bottom) / 2,
        page: g.page
      }).filter(($) => $.inSelectionBar), x = ((A = c.current) == null ? void 0 : A.offsetWidth) || 220, E = Math.min(Math.max(S, x / 2 + 8), k.width - x / 2 - 8);
      return M && M.text === g.text && Math.abs(M.left - E) < 0.5 && Math.abs(M.top - T) < 0.5 ? M : { left: E, top: T, text: g.text, page: g.page, pane: g.pane, actions: L };
    });
  }, []), u = C(() => {
    o.current || (o.current = requestAnimationFrame(l));
  }, [l]);
  return O(() => {
    const d = t.current, f = d == null ? void 0 : d.parentElement, m = d == null ? void 0 : d.closest(`.${nc}`);
    if (!d || !f) return;
    const v = () => {
      m && delete m.dataset.selectPane;
    }, b = (y) => {
      var P, T, R;
      const w = y.target;
      if (w && ((P = c.current) != null && P.contains(w))) return;
      n.current = !1, i(null);
      const S = (R = (T = w == null ? void 0 : w.closest) == null ? void 0 : T.call(w, `[${Ce}][${Le}]`)) == null ? void 0 : R.getAttribute(Le);
      r.current = !!(S || In(w)) && y.button === 0, m && S && y.button === 0 && (m.dataset.selectPane = S);
    }, p = (y) => {
      var P;
      v();
      const w = r.current;
      if (r.current = !1, y.button !== 0 || !w) return;
      const S = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null;
      Zt(S) && (ew(S), n.current = !0, u());
    }, k = (y) => {
      const w = Zt();
      !w || !y.clipboardData || (y.clipboardData.setData("text/plain", w.text), y.preventDefault());
    }, g = (y) => {
      y.key === "Escape" && n.current && (y.stopPropagation(), n.current = !1, i(null));
    };
    return f.addEventListener("pointerdown", b, !0), window.addEventListener("pointerup", p), window.addEventListener("pointercancel", v), document.addEventListener("selectionchange", u), document.addEventListener("copy", k), document.addEventListener("keydown", g), f.addEventListener("scroll", u, { capture: !0, passive: !0 }), window.addEventListener("resize", u), () => {
      v(), o.current && cancelAnimationFrame(o.current), f.removeEventListener("pointerdown", b, !0), window.removeEventListener("pointerup", p), window.removeEventListener("pointercancel", v), document.removeEventListener("selectionchange", u), document.removeEventListener("copy", k), document.removeEventListener("keydown", g), f.removeEventListener("scroll", u, { capture: !0 }), window.removeEventListener("resize", u);
    };
  }, [u]), /* @__PURE__ */ D(Ie, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    s ? /* @__PURE__ */ h(
      nw,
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
function nw({ bar: e, onDone: t, ref: n }) {
  const [r, o] = N(!1);
  return O(() => {
    if (!r) return;
    const a = setTimeout(() => o(!1), 1200);
    return () => clearTimeout(a);
  }, [r]), /* @__PURE__ */ D(
    "div",
    {
      ref: n,
      className: "reader-selection-bar",
      role: "toolbar",
      "aria-label": "选中的字",
      style: { left: e.left, top: e.top },
      onPointerDown: (a) => a.preventDefault(),
      children: [
        /* @__PURE__ */ D(
          X,
          {
            className: "reader-selection-action",
            title: nl ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              ca(e.text).then((a) => o(a));
            },
            children: [
              r ? /* @__PURE__ */ h(ar, { ...Re, "aria-hidden": !0 }) : /* @__PURE__ */ h(_o, { ...Re, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((a) => {
          const s = a.icon ?? Co;
          return /* @__PURE__ */ D(
            X,
            {
              className: "reader-selection-action",
              title: a.disabled ?? (a.hint ? `${a.label}（${a.hint}）` : a.label),
              disabled: !!a.disabled,
              onClick: () => {
                t(), a.onSelect();
              },
              children: [
                /* @__PURE__ */ h(s, { ...Re, "aria-hidden": !0 }),
                /* @__PURE__ */ h("span", { children: a.inSelectionBar })
              ]
            },
            a.key
          );
        })
      ]
    }
  );
}
function Vn(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function Ds(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const a = e[o];
    if (a.rects.some((s) => t >= s.x - r && t <= s.x + s.w + r && n >= s.y - r && n <= s.y + s.h + r)) return a;
  }
  return null;
}
function rw(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((a) => a.page === t && a.pane === n && a.text.trim() === o) ?? null;
}
const ow = 4e3, aw = 104;
function rl(e, t) {
  const n = Zt();
  if (!n) return null;
  const r = ia().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, ow), a = r.map((i) => rw(t.highlights, i.page, i.pane, o));
  return { mark: () => {
    var c, l;
    const i = r.map(async (u, d) => {
      const f = u.pane;
      if (a[d]) return a[d];
      const m = u.rects[0], v = ra(e.regions, e.metadata, f, u.page, { x: m.x + Math.min(m.w, 0.01), y: m.y + m.h / 2 });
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
  }, sames: a, done: a.every(Boolean) };
}
function sw(e, t, n = null) {
  const r = rl(e, t);
  if (!r) return [];
  const { done: o, mark: a } = r;
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: Bu,
    onSelect: () => {
      o || a();
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: Cn,
    onSelect: () => void a()[0].then((s) => {
      s && n(s);
    })
  }] : []];
}
function iw({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const a = I(null), s = I(0), c = r !== null && (o.current !== r.serial || s.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return O(() => {
    if (!c) return;
    const u = r.serial;
    if (s.current === u) return;
    const d = setTimeout(() => {
      var f, m, v;
      o.current = u, s.current = u, (v = (m = (f = a.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : m.scrollIntoView) == null || v.call(m, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(d);
  }, [c, r == null ? void 0 : r.serial]), e.length ? /* @__PURE__ */ h("div", { ref: a, className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap((u) => u.rects.map((d, f) => /* @__PURE__ */ h(
    "div",
    {
      className: `reader-highlight is-${u.color}${u.id === c ? " is-pointed" : ""}`,
      style: { left: d.x * t, top: d.y * n, width: d.w * t, height: d.h * n }
    },
    `${u.id}-${f}${u.id === c ? `-${r == null ? void 0 : r.serial}` : ""}`
  ))) }) : null;
}
function cw({ picked: e, onAnnotate: t, onRemove: n, onClose: r }) {
  const [o, a] = N(!1);
  return /* @__PURE__ */ D(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (s) => s.preventDefault(),
      children: [
        t ? /* @__PURE__ */ D(X, { className: "reader-selection-action", title: "给这段写批注", onClick: t, children: [
          /* @__PURE__ */ h(Cn, { ...Re, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ D(X, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          ca(e.highlight.text).then((s) => {
            a(s), s && setTimeout(r, 600);
          });
        }, children: [
          /* @__PURE__ */ h(_o, { ...Re, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: o ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ D(X, { className: "reader-selection-action", title: "删除这条高亮", onClick: n, children: [
          /* @__PURE__ */ h(br, { ...Re, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function lw() {
  const e = tt(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: a, point: s, annotate: i, remove: c } = ta(), [l, u] = N(null), d = I(0), f = I(!1);
  f.current = !!l;
  const { shellEl: m, versionId: v } = e;
  O(() => {
    if (!m || !r) return;
    const T = m.closest(".reader-stage") ?? m, R = (x) => {
      var ne, Z, ee, re;
      if (x.button !== 0 || ((Z = (ne = globalThis.getSelection) == null ? void 0 : ne.call(globalThis)) == null ? void 0 : Z.isCollapsed) === !1) return;
      const E = aa(x), A = (re = (ee = E.target) == null ? void 0 : ee.closest) == null ? void 0 : re.call(ee, `[${Ce}][${Le}]`), $ = A ? sa(A) : null;
      if (!$) {
        In(E.target) && u(null);
        return;
      }
      const F = Vn(t.highlights, $.page, $.pane, v), U = Ds(F, (E.clientX - $.left) / $.width, (E.clientY - $.top) / $.height);
      u(U ? { highlight: U, left: Math.max(aw, x.clientX), top: Math.max(8, x.clientY - 42) } : null), U && s(`highlight:${U.id}`, "page");
    }, M = () => u(null), L = (x) => {
      x.key !== "Escape" || !f.current || (x.stopPropagation(), M());
    };
    return T.addEventListener("click", R), T.addEventListener("scroll", M, { capture: !0, passive: !0 }), document.addEventListener("keydown", L), () => {
      T.removeEventListener("click", R), T.removeEventListener("scroll", M, { capture: !0 }), document.removeEventListener("keydown", L);
    };
  }, [m, r, t.highlights, v, s]);
  const { highlights: b, add: p, remove: k } = t, { regions: g, metadata: y } = e, w = C(() => sw({ regions: g, metadata: y, versionId: v }, { highlights: b, add: p }, o ? i : null), [g, y, v, b, p, o, i]), S = W(() => ({
    mark: async () => {
      const T = rl({ regions: g, metadata: y, versionId: v }, { highlights: b, add: p });
      return T ? (await Promise.all(T.mark())).filter((M, L) => !!M && !T.sames[L]) : [];
    },
    at: (T, R, M, L) => Ds(Vn(b, T, R, v), M, L),
    erasable: ({ id: T }) => !T.startsWith("pending-") && !n.some(({ highlight: R, note: M }) => (R == null ? void 0 : R.id) === T && M),
    remove: ({ id: T }) => k(T),
    restore: ({ id: T, createdAt: R, ...M }) => p(M)
  }), [g, y, v, b, p, k, n]), P = W(() => r ? {
    menuItems: w,
    pageLayer: ({ page: T, pane: R, width: M, height: L, active: x }) => x && R !== "compare" ? /* @__PURE__ */ h(iw, { highlights: Vn(b, T, R, v), width: M, height: L, focus: a, shown: d }) : null,
    book: {
      marker: S,
      paint: (T, R) => Vn(b, T, R, v).map(({ id: M, rects: L }) => ({
        kind: "highlight",
        id: M,
        rects: L,
        pointed: (a == null ? void 0 : a.from) === "list" && a.key === `highlight:${M}` ? a.serial : void 0
      }))
    }
  } : {}, [r, w, b, v, a, S]);
  return kt(P), /* @__PURE__ */ D(Ie, { children: [
    l ? /* @__PURE__ */ h(
      cw,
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
    t.error ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const uw = { id: "highlights", title: "高亮", Component: lw }, dw = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', Xn = 1.5;
function fw(e, t) {
  const n = Xe(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function hw(e) {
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
function mw({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: c } = W(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((m, v) => (m.readingOrder ?? 0) - (v.readingOrder ?? 0));
    for (const m of d) {
      const v = fw(m, a);
      if (!v) continue;
      const b = at(m, o, "source");
      if (!b || b.box.page !== e) continue;
      const p = st(b, t, n);
      !p || p.width < 2 || p.height < 2 || (!u && ((f = b.pageSize) != null && f.width) && (u = t / b.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: m.itemId,
          translatedText: v.content,
          status: "html",
          kind: v.kind,
          sourceText: m.source.text || "",
          typography: a === "source" && v.kind !== "display_formula" ? { font_family: dw } : void 0,
          rect: {
            left: p.left - Xn,
            top: p.top - Xn,
            width: p.width + Xn * 2,
            height: p.height + Xn * 2
          },
          changedAtSeq: s,
          changedNow: Date.now() - s < 1500
        }
      }));
    }
    return { items: l, scale: u || 1 };
  }, [r, o, a, e, t, n, s]);
  return i.length ? /* @__PURE__ */ h("div", { className: "reader-html-page", "data-html-page": e, "data-html-text": a, children: i.map(({ item: l, order: u }) => /* @__PURE__ */ h(
    "div",
    {
      className: "reader-html-block",
      "data-html-block": l.itemId,
      "data-html-kind": l.kind,
      style: { "--reader-html-order": u },
      children: /* @__PURE__ */ h(Vo, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const pw = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], Os = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function gw() {
  var P;
  const e = tt(), [t, n] = N(null), [r, o] = N(0), [a, s] = N(!1), i = W(() => hw(e.regions), [e.regions]), c = nf(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", m = ((P = l == null ? void 0 : l.source.background) == null ? void 0 : P.url) || "", [v, b] = N(null);
  O(() => {
    if (b(null), !m) return;
    const T = new AbortController();
    return Ji(m, T.signal).then((R) => {
      !T.signal.aborted && R && b(R);
    }).catch((R) => {
      T.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", R);
    }), () => T.abort();
  }, [m]);
  const p = !e.sourceOnly, { metadata: k, visibleMode: g, setWorkspace: y, translatedPane: w } = e, S = W(() => {
    const T = (R) => {
      n(R), o(Date.now()), R && g === "translated" && y("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: zu,
        pressed: !!t,
        popup: (R) => /* @__PURE__ */ D("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          pw.filter((M) => M.value !== "translated" || p).map((M) => /* @__PURE__ */ h(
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
          t === "translated" && d ? /* @__PURE__ */ D(Ie, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ D("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              Os[d.reason] || Os.not_kept,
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
          t === "translated" && f ? /* @__PURE__ */ D(Ie, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          w.canHtml ? /* @__PURE__ */ D(Ie, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              X,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": w.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  w.setUsePdf(!w.usePdf), R();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          l ? /* @__PURE__ */ D(Ie, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              X,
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
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: R, width: M, height: L, pane: x, active: E }) => !E || x !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ h(
        Yo,
        {
          source: l.source,
          page: R,
          width: M,
          height: L,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: v
        }
      ) : /* @__PURE__ */ h(
        mw,
        {
          page: R,
          width: M,
          height: L,
          regions: i.get(R) ?? [],
          metadata: k,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, k, p, g, y, l, a, d, f, u, v, w]);
  return kt(S), null;
}
const yw = { id: "html-page", title: "HTML 页", Component: gw };
function ol(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function bo(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = ol(e, t), r.fillRect(0, 0, 1, 1);
  const [o, a, s] = r.getImageData(0, 0, 1, 1).data;
  return [o, a, s];
}
const xr = ["danger", "accent", "ok"], al = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function Pr(e) {
  return e != null && e.tool ? e.tool === "pen" ? xr.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function sl(e, t) {
  !t || t === Pr(e) ? e.setTool(null) : xr.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const il = (e, t) => xr.includes(e) ? bo(`var(--${e})`, t) : [0, 0, 0];
function bw({ tool: e, picture: t }) {
  const n = I(null);
  return O(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", il(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ h("canvas", { ref: n, "aria-hidden": !0 });
}
function cl({ ink: e, titles: t, onPick: n }) {
  const r = Pr(e);
  return /* @__PURE__ */ h(Ie, { children: al.map(({ key: o, picture: a, label: s }) => /* @__PURE__ */ h(
    X,
    {
      className: "reader-ink-pen",
      "aria-label": s,
      title: (t == null ? void 0 : t[o]) ?? s,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        sl(e, o), n == null || n();
      },
      children: /* @__PURE__ */ h(bw, { tool: o, picture: a })
    },
    o
  )) });
}
function ww(e) {
  const t = Pr(e), [n, r] = N(null);
  return O(() => {
    var s;
    const o = (s = al.find(({ key: i }) => i === t)) == null ? void 0 : s.picture;
    if (!t || !o) return;
    let a = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, il(t, document.body))).then((i) => {
      a || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function vw(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function kw({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ D(Ie, { children: [
    /* @__PURE__ */ h(cl, { ink: e, onPick: r }),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(X, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(Di, { ...ve, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ h(
      X,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ h(br, { ...ve, "aria-hidden": !0 })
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
        children: /* @__PURE__ */ h(ft, { ...ve, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function Fs({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(kw, { ink: e, page: t, onPick: n }) });
}
function Sw(e) {
  const t = I(e);
  t.current = e, O(() => {
    const n = (r) => {
      if (vw(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const Tw = "danger", wo = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function ll(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const Bs = 0.015, vo = "retainpdf.reader.ink.v1:";
function zs(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(vo + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function Ew(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(vo + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(vo + e);
    } catch {
    }
}
function ul(e, t, n, r, o, a) {
  const s = Bs * Bs;
  return e.filter((i) => la(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * a) ** 2 <= s)).map((i) => i.id);
}
function la(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function dl(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function xw(e) {
  const [t, n] = N(null), [r, o] = N(Tw), [a, s] = N(() => zs(e)), i = I(a), c = I([]);
  O(() => {
    const p = zs(e);
    i.current = p, s(p), c.current = [];
  }, [e]);
  const l = C((p) => {
    i.current = p, s(p), Ew(e, p);
  }, [e]), u = C((p) => {
    const k = i.current, g = p(k);
    g !== k && (c.current = [...c.current.slice(-49), k], l(g));
  }, [l]), d = C((p) => {
    if (p.points.length < 1) return "";
    const k = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((g) => [...g, { ...p, id: k }]), k;
  }, [u]), f = C((p) => {
    u((k) => [...k, ...p.filter((g) => !k.some(({ id: y }) => y === g.id))]);
  }, [u]), m = C((p) => {
    p.length && u((k) => k.filter((g) => !p.includes(g.id)));
  }, [u]), v = C((p) => {
    u((k) => k.some((g) => g.page === p) ? k.filter((g) => g.page !== p) : k);
  }, [u]), b = C(() => {
    const p = c.current.pop();
    p && l(p);
  }, [l]);
  return W(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, restore: f, erase: m, undo: b, clearPage: v }),
    [t, r, a, d, f, m, b, v]
  );
}
const Pw = "reader-ink-layer";
function Mw(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function Hs({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: Mw(e.points, t, n),
      style: { stroke: ll(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function Rw({ page: e, pane: t, width: n, height: r, ink: o, cursor: a }) {
  const [s, i] = N(null), c = I(!1), l = o.strokes.filter((k) => la(k, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (k) => {
    const g = k.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (k.clientX - g.left) / Math.max(1, g.width))),
      Math.min(1, Math.max(0, (k.clientY - g.top) / Math.max(1, g.height)))
    ];
  }, m = (k, g) => o.erase(ul(o.strokes, e, t, k, g, r / Math.max(1, n))), v = (k) => {
    if (!o.tool || k.button !== 0) return;
    k.preventDefault(), k.stopPropagation(), k.currentTarget.setPointerCapture(k.pointerId), c.current = !0;
    const [g, y] = f(k);
    o.tool === "eraser" ? m(g, y) : i([[g, y]]);
  }, b = (k) => {
    if (!c.current || !o.tool) return;
    k.stopPropagation();
    const [g, y] = f(k);
    o.tool === "eraser" ? m(g, y) : i((w) => w ? dl(w, g, y) : [[g, y]]);
  }, p = (k) => {
    c.current && (c.current = !1, k.stopPropagation(), s && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: wo[o.tool], points: s }), i(null));
  };
  return /* @__PURE__ */ D(
    "svg",
    {
      className: Pw,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && a ? { cursor: a } : void 0,
      onPointerDown: v,
      onPointerMove: b,
      onPointerUp: p,
      onPointerCancel: p,
      children: [
        l.map((k) => /* @__PURE__ */ h(Hs, { stroke: k, width: n, height: r }, k.id)),
        s && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(Hs, { stroke: { tool: o.tool, color: d, width: wo[o.tool], points: s }, width: n, height: r }) : null
      ]
    }
  );
}
const Iw = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function Aw(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Da,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ D("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h(Da, { ...ve }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: ll(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (n) => /* @__PURE__ */ h(Fs, { ink: e, onPick: n })
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ h(Fs, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: a, active: s }) => s ? /* @__PURE__ */ h(Rw, { page: n, pane: r, width: o, height: a, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => la(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: Iw
  };
}
function Nw() {
  const e = tt(), t = xw(e.resetKey);
  Sw(t);
  const n = ww(t), r = W(() => Aw(t, n), [t, n]);
  return kt(r), null;
}
const _w = { id: "ink", title: "画笔", Component: Nw }, Lw = pr(() => import("./ReaderMarkdownPanel-5jAcDYUY.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), fl = { id: "markdown", label: "Markdown", short: "MD", Icon: Hu, needsJob: !0 };
function Cw() {
  const e = tt(), t = e.activePanel === fl.id;
  if (!oa(t)) return null;
  const r = /* @__PURE__ */ h(mr, { fallback: null, children: /* @__PURE__ */ h(Lw, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? wr(r, e.panelHost) : r;
}
const $w = {
  id: "markdown",
  title: "Markdown",
  Component: Cw,
  panels: [fl]
};
function Dw() {
  let e = [], t = null;
  return {
    put(n) {
      t ? t(n) : e.push(n);
    },
    take(n) {
      t = n;
      const r = e;
      return e = [], r.forEach(n), () => {
        t === n && (t = null);
      };
    }
  };
}
const Us = { figure: "图", table: "表", formula: "公式", text: "文字" }, Tt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function ua(e, t, n) {
  const r = at(e, t, n), o = r ? st(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = Ic({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function Ow(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = at(u, t, n), f = d ? st(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = Ic({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function Fw(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function Bw(e, t) {
  const n = (o) => {
    const a = Xe(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function zw({
  itemId: e,
  regions: t,
  metadata: n,
  documents: r,
  panes: o,
  translatedLayout: a = null,
  onNavigate: s,
  onClose: i
}) {
  var L;
  const c = t.find((x) => x.itemId === e) ?? null, l = W(() => c ? Bw(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = N(Tt.indexOf(1)), m = Tt[d], v = I(null), [b, p] = N(0);
  $e(() => {
    const x = v.current;
    if (!x) return;
    const E = () => p(x.clientWidth);
    E();
    const A = typeof ResizeObserver == "function" ? new ResizeObserver(E) : null;
    return A == null || A.observe(x), () => A == null ? void 0 : A.disconnect();
  }, []);
  const k = C((x) => {
    const E = l[u + x];
    E && s(E.itemId);
  }, [l, u, s]);
  O(() => {
    const x = (E) => {
      if (E.key === "Escape")
        E.preventDefault(), i();
      else if (E.key === "ArrowLeft")
        E.preventDefault(), k(-1);
      else if (E.key === "ArrowRight")
        E.preventDefault(), k(1);
      else if (E.key === "+" || E.key === "=")
        E.preventDefault(), f((A) => Math.min(Tt.length - 1, A + 1));
      else if (E.key === "-" || E.key === "_")
        E.preventDefault(), f((A) => Math.max(0, A - 1));
      else if (E.key === "0")
        E.preventDefault(), f(Tt.indexOf(1));
      else
        return;
      E.stopPropagation();
    };
    return window.addEventListener("keydown", x, !0), () => window.removeEventListener("keydown", x, !0);
  }, [i, k]), O(() => {
    const x = v.current;
    if (!x) return;
    const E = (A) => {
      !A.ctrlKey && !A.metaKey || (A.preventDefault(), f(($) => Math.max(0, Math.min(Tt.length - 1, $ + (A.deltaY < 0 ? 1 : -1)))));
    };
    return x.addEventListener("wheel", E, { passive: !1 }), () => x.removeEventListener("wheel", E);
  }, []);
  const g = I(null);
  if (!c) return null;
  const y = Xe(c), w = o.map((x) => ({
    pane: x,
    pdf: (x === "translated" && a ? r.source : r[x]) ?? null,
    where: ua(c, n, x)
  })).filter((x) => !!(x.pdf && x.where)), S = 16, P = typeof window > "u" ? 800 : window.innerHeight, T = Math.min(880, P * 0.9) - 56 - 32 - (w.length > 1 ? 26 : 0), R = w.length ? Fw(Math.max(120, (b - S * (w.length - 1) - 32) / w.length), T, w.map((x) => x.where.aspect)) : 0, M = ((L = w[0]) == null ? void 0 : L.where.page) ?? c.source.page;
  return /* @__PURE__ */ D("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${Us[y] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ D("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ D("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ D("span", { className: "reader-zoom-title", children: [
          Us[y] ?? "这一块",
          " · 第 ",
          M,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ D("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h(At, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => k(-1), children: /* @__PURE__ */ h($o, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(At, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => k(1), children: /* @__PURE__ */ h(Oi, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(At, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((x) => Math.max(0, x - 1)), children: /* @__PURE__ */ h(Fi, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ D(X, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(Tt.indexOf(1)), children: [
            Math.round(m * 100),
            "%"
          ] }),
          /* @__PURE__ */ h(At, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === Tt.length - 1, onClick: () => f((x) => Math.min(Tt.length - 1, x + 1)), children: /* @__PURE__ */ h(Bi, { ...ve, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(At, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(ft, { ...ve, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ h(
        "div",
        {
          ref: v,
          className: "reader-zoom-body",
          onPointerDown: (x) => {
            const E = v.current;
            !E || x.button !== 0 || (g.current = { x: x.clientX, y: x.clientY, left: E.scrollLeft, top: E.scrollTop }, E.setPointerCapture(x.pointerId));
          },
          onPointerMove: (x) => {
            const E = v.current, A = g.current;
            !E || !A || (E.scrollLeft = A.left - (x.clientX - A.x), E.scrollTop = A.top - (x.clientY - A.y));
          },
          onPointerUp: () => {
            g.current = null;
          },
          children: w.length && b ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: S }, children: w.map(({ pane: x, pdf: E, where: A }) => /* @__PURE__ */ D("figure", { className: "reader-zoom-column", children: [
            w.length > 1 ? /* @__PURE__ */ h("figcaption", { children: x === "source" ? "原文" : "译文" }) : null,
            x === "translated" && a ? /* @__PURE__ */ h(hl, { layout: a, pdf: E, where: A, cssWidth: R * m }) : /* @__PURE__ */ h(
              Dn,
              {
                className: "reader-zoom-canvas",
                pdf: E,
                page: A.page,
                region: A.fraction,
                cssWidth: R * m,
                label: `${x === "source" ? "原文" : "译文"}第 ${A.page} 页`
              }
            )
          ] }, x)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: b ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function hl({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ D("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(Dn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ h(
          Yo,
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
const Hw = 4e3;
function Uw(e, t, n, r, o) {
  let a = null, s = 1 / 0;
  for (const i of e) {
    if (!gr(i)) continue;
    const c = at(i, t, n), l = (c == null ? void 0 : c.box.page) === r ? st(c, 1, 1) : null;
    !l || o.x < l.left || o.x > l.left + l.width || o.y < l.top || o.y > l.top + l.height || l.width * l.height < s && (a = i, s = l.width * l.height);
  }
  return a;
}
function jw(e, { target: t, clientX: n, clientY: r, page: o }) {
  const a = t.closest(`[${Ce}]`);
  if (!a || o < 1) return null;
  const s = a.getAttribute(Le) === "translated" ? "translated" : "source", i = e.regions.find((u) => u.itemId === e.hoveredItemId());
  if (i && gr(i)) return { region: i, pane: s };
  const c = a.getBoundingClientRect();
  if (c.width <= 0 || c.height <= 0) return null;
  const l = Uw(e.regions, e.metadata, s, o, { x: (n - c.left) / c.width, y: (r - c.top) / c.height });
  return l ? { region: l, pane: s } : null;
}
async function Ww(e, t, n) {
  const r = n === "translated" ? e.pdfDocuments.translated ?? await e.translatedPane.loadPdf().catch(() => null) : null, o = r ? "translated" : "source", a = ua(t, e.metadata, o);
  if (!a) throw new Error("这一块在书页上的位置认不出来");
  return na({ source: e.pdfDocuments.source, translated: r }, { page: a.page, pane: o, region: a.fraction });
}
function Kw(e, t, { put: n, teachBlocked: r }) {
  var f, m;
  const o = { key: "whiteboard", label: "放上白板", icon: zi }, a = Zt();
  if (a) {
    const v = a.text.slice(0, Hw), b = (f = ia()[0]) == null ? void 0 : f.rects[0], p = b ? ra(e.regions, e.metadata, a.pane, a.page, { x: b.x + Math.min(b.w, 0.01), y: b.y + b.h / 2 }) : null, k = { page: a.page, pane: a.pane, ...p ? { itemId: p.itemId } : {} }, g = (y) => {
      var w, S;
      (S = (w = globalThis.getSelection) == null ? void 0 : w.call(globalThis)) == null || S.removeAllRanges(), n(y);
    };
    return [
      { ...o, inSelectionBar: "白板", onSelect: () => g({ kind: "quote", text: v, source: k }) },
      { key: "whiteboard-teach", label: "在白板上讲", ...r ? { disabled: r } : {}, onSelect: () => g({ kind: "teach", text: v, source: k }) }
    ];
  }
  const s = jw(e, t);
  if (!s) return [{ ...o, disabled: "选一段字，或对着公式、图、表点右键，就能放上去", onSelect: () => {
  } }];
  const { region: i, pane: c } = s, l = { page: ((m = ua(i, e.metadata, c)) == null ? void 0 : m.page) ?? t.page, pane: c, itemId: i.itemId }, u = () => Ww(e, i, c), d = Xe(i) === "formula" ? Su(Tu(i, "source")) : "";
  return [{ ...o, onSelect: () => n(d ? { kind: "formula", tex: d, source: l, picture: u } : { kind: "picture", source: l, picture: u }) }];
}
const qw = () => {
  var e;
  return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(max-width: 899px)").matches) ?? !1;
}, Vw = pr(() => import("./ReaderWhiteboardPanel-CfAVYxFP.js").then((e) => ({ default: e.ReaderWhiteboardPanel }))), ko = { id: "whiteboard", label: "白板", short: "白板", Icon: zi, needsJob: !1 };
function Xw() {
  const e = tt(), t = e.activePanel === ko.id, n = oa(t), { resetKey: r, regions: o, metadata: a, hoveredItemId: s, pdfDocuments: i, translatedPane: c, openPanel: l } = e, u = W(() => Dw(), [r]), d = W(() => {
    try {
      return Ge().ask ?? null;
    } catch {
      return null;
    }
  }, []), f = C((T) => {
    u.put(T), l(ko.id);
  }, [u, l]), [m, v] = N(!1), b = C(() => v(!1), []);
  O(() => {
    t || v(!1);
  }, [t]);
  const p = ({ page: T, pane: R, region: M, canvas: L }) => {
    v(!1), f({ kind: "picture", source: { page: T, pane: R }, picture: () => na({ ...i, loadTranslated: c.loadPdf }, { page: T, pane: R, region: M, canvas: L }) });
  }, k = W(() => ({
    onCrop: () => v(!0),
    ...t && qw() ? { why: "屏幕窄，白板盖住了书页；在书上对着图点右键也能放" } : {}
  }), [t]), [g, y] = N(""), w = C((T) => Kw({ regions: o, metadata: a, hoveredItemId: s, pdfDocuments: i, translatedPane: c }, T, {
    put: f,
    teachBlocked: d ? "" : "还没接上 AI"
  }), [o, a, s, i, c, f, d]), S = W(() => ({ menuItems: w, takesPointer: m }), [w, m]);
  if (kt(S), !n) return null;
  const P = /* @__PURE__ */ h(mr, { fallback: null, children: /* @__PURE__ */ h(Vw, { open: t, onClose: e.closePanel, inbox: u, askPort: d, crop: k, onUnsaved: y }) });
  return /* @__PURE__ */ D(Ie, { children: [
    e.panelHost ? wr(P, e.panelHost) : P,
    m ? /* @__PURE__ */ h(Jc, { then: "放上白板", onDone: p, onCancel: b }) : null,
    g && !t ? /* @__PURE__ */ D("div", { className: "reader-highlight-error", role: "status", children: [
      "白板没存上：",
      g,
      "。再打开白板会接着存"
    ] }) : null
  ] });
}
const Yw = {
  id: "whiteboard",
  title: "白板",
  Component: Xw,
  panels: [ko]
}, ml = "reader-xref", So = "data-xref", bn = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, Jw = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${bn})`), Gw = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function To(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function Zw(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function Qw(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function ev(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const c = Xe(i);
    return c === "figure" || c === "table" || c === "formula";
  }, a = (i) => {
    const c = [];
    for (let l = t + i; o(e[l]) && c.length < 40; l += i) c.push(e[l]);
    return i < 0 ? c.reverse() : c;
  }, s = a(n === "table" ? 1 : -1);
  return s.length ? s : a(n === "table" ? -1 : 1);
}
function tv(e, t, n) {
  return (e.find((o) => Xe(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function nv(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = Xe(r), s = Qw(r);
    if (a === "formula") {
      for (const v of s.matchAll(Gw)) {
        const b = To(v[1]);
        b && n({ key: `equation:${b}`, kind: "equation", label: b, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = Jw.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const l = Zw(i[1]), u = To(i[2]), d = ev(e, o, l), f = [...d.map((v) => v.itemId), r.itemId], m = new Map(e.map((v, b) => [v.itemId, b]));
    f.sort((v, b) => (m.get(v) ?? 0) - (m.get(b) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: tv(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const rv = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${bn})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${bn})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${bn})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${bn})\s*[）)]`, "g"), kind: () => "equation" }
];
function ov(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of rv) {
    o.lastIndex = 0;
    for (const s of e.matchAll(o)) {
      const i = s.length > 2 ? s[1] : "", c = To(s[s.length - 1]), l = `${a(i)}:${c}`;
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
function av(e, t) {
  return ov(e, t).map((n) => ({ start: n.start, end: n.end, className: ml, attrs: { [So]: n.key } }));
}
const sv = { figure: "图", table: "表", equation: "式" };
function js(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${sv[e.kind]} ${e.label}`;
}
const iv = 380, cv = 320, jt = 8;
function lv(e, t, n) {
  const r = Math.max(jt, Math.min(e.left, n.width - t.width - jt)), o = e.bottom + jt, a = o + t.height <= n.height - jt ? o : Math.max(jt, e.top - jt - t.height);
  return { left: r, top: a };
}
function uv({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const a = e.target.itemIds.map((m) => t.find((v) => v.itemId === m)).filter((m) => !!m);
  if (!a.length) return null;
  const s = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const m of s) {
    const v = m === "translated" && !r.translated ? o : null, b = v ? r.source : r[m], p = b ? Ow(a, n, m) : null;
    if (b && p) {
      i = { pdf: b, where: p, layout: v };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(iv, cv / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = lv(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ D("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ D("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: js(e.target) }),
      /* @__PURE__ */ D("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(hl, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ h(Dn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: js(e.target) })
  ] });
}
const dv = 250;
function fv(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function hv(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function mv({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, a] = N(null), [s, i] = N({ back: [], forward: [] }), c = I(s);
  c.current = s;
  const l = I(null), u = I({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = C(() => {
    const { shellEl: m, primaryPane: v } = u.current;
    return Jt(m, v);
  }, []);
  O(() => {
    if (!e) return;
    const m = (y) => {
      var w, S;
      return (S = (w = y.target) == null ? void 0 : w.closest) == null ? void 0 : S.call(w, `.${ml}`);
    }, v = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, b = (y) => {
      var T;
      const w = m(y);
      if (!w) return;
      const S = u.current.index.get(w.getAttribute(So) || "");
      if (!S) return;
      const P = ((T = w.closest("[data-reader-pane]")) == null ? void 0 : T.getAttribute("data-reader-pane")) || u.current.primaryPane;
      v(), l.current = window.setTimeout(() => {
        const R = w.getBoundingClientRect();
        a({ target: S, pane: P, anchor: { left: R.left, top: R.top, right: R.right, bottom: R.bottom } });
      }, dv);
    }, p = (y) => {
      const w = m(y);
      !w || w.contains(y.relatedTarget) || (v(), a(null));
    }, k = (y) => {
      var R, M;
      const w = m(y);
      if (!w || y.button !== 0 || y.metaKey || y.ctrlKey || y.shiftKey || `${((R = window.getSelection) == null ? void 0 : R.call(window)) || ""}`.trim()) return;
      const S = u.current.index.get(w.getAttribute(So) || "");
      if (!S) return;
      y.preventDefault(), y.stopPropagation(), v(), a(null);
      const P = ((M = w.closest("[data-reader-pane]")) == null ? void 0 : M.getAttribute("data-reader-pane")) || u.current.primaryPane, T = d();
      T && i((L) => fv(L, T)), u.current.follow(S, P);
    }, g = () => {
      v(), a(null);
    };
    return e.addEventListener("pointerover", b), e.addEventListener("pointerout", p), e.addEventListener("click", k, !0), e.addEventListener("scroll", g, { passive: !0 }), () => {
      v(), e.removeEventListener("pointerover", b), e.removeEventListener("pointerout", p), e.removeEventListener("click", k, !0), e.removeEventListener("scroll", g);
    };
  }, [e, d]);
  const f = C((m) => {
    const v = d();
    if (!v) return !1;
    const b = hv(c.current, v, m);
    if (!b) return !1;
    const { shellEl: p, primaryPane: k } = u.current;
    return _t(p, b.to, "auto", k) ? (i(b.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: C(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: C(() => f("back"), [f])
  };
}
const pv = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function gv() {
  const e = tt(), t = W(() => nv(e.regions), [e.regions]), { jumpToBlock: n } = e, r = C((s, i) => n(s.itemId, i, "引用"), [n]), o = mv({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = W(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => av(s, t) : void 0,
    shortcuts: pv
  }), [t]);
  return kt(a), /* @__PURE__ */ D(Ie, { children: [
    o.preview ? /* @__PURE__ */ h(uv, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ D(X, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ h(Ni, { ...Re, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const yv = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: gv }, Ws = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), pl = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, bv = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function wv(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function Hr([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function ot(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? wv(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function lt(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function Ks(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function vv(e) {
  return e.role === "reviewer" ? `审校${Hr(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${Hr(e.range)}` : `翻译${Hr(e.range)}`;
}
function kv(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...a,
        pages: { ...a.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${pl[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(l.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        l = ot(l, r, u.map((d) => d.id), (d) => lt(d, n, "排好版，落到书页上", "done", { status: "done" })), l = { ...l, counts: { ...l.counts, done: l.counts.done + u.length } };
      }
      return l;
    }
    case "items_skipped": {
      let c = a;
      for (const { item_id: l, reason: u } of t.items)
        c = ot(c, r, [l], (d) => lt(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return c;
    }
    case "batch_sent": {
      const c = a.batches[t.batch_id], l = { role: t.role, section: t.section ?? null, ids: [...(c == null ? void 0 : c.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${l.section ? `（第 ${l.section} 节）` : ""}`;
      return ot({ ...a, batches: { ...a.batches, [t.batch_id]: l }, stage: vv(l) }, r, o, (m) => lt(
        m,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return ot(a, r, o.slice(0, 1), (c) => ({ ...c, status: c.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return ot(a, r, ((s = a.batches[t.batch_id]) == null ? void 0 : s.ids) ?? o, (c) => lt(c, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const c = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, l = ((i = a.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = ot(a, r, t.ok_ids, (f) => lt(f, n, l ? `审校看完 · ${c}` : `译好了 · ${c}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = ot(u, r, d, (f) => lt(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = ot(a, r, o, (u) => lt(u, n, `${bv[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = ot(a, r, o.slice(0, 1), (l) => lt(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? Ks(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = ot(a, r, o.slice(0, 1), (l) => lt(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? Ks(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
    }
    case "item_doubt": {
      const c = ot(a, r, o.slice(0, 1), (l) => lt(l, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...c, counts: { ...c.counts, doubts: c.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...a, thinking: t.text };
    default:
      return a;
  }
}
function Sv(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function Tv(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const Ev = pl, xv = 1800;
function Pv() {
  let e = Ws, t = [];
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
      s && t.push(a), e = kv(e, a), o();
    },
    finish() {
      e = Sv(e), o();
    },
    reset(a = !0) {
      e = Ws, a || (t = []), o();
    },
    recorded: () => t
  };
}
function Mv(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const c = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), xv) : 0;
    a += c / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function gl(e, t) {
  return Ft(e.subscribe, () => e.get().pages[t]);
}
function Rv(e) {
  return Ft(e.subscribe, e.get);
}
function Iv({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = W(() => Pv(), [r]), a = Ft(o.subscribe, () => o.get().started), [s, i] = N(!0), [c, l] = N(/* @__PURE__ */ new Map()), [u, d] = N(!1), f = I(null), [m, v] = N("");
  O(() => {
    n && v(r);
  }, [n, r]);
  const b = m === r;
  O(() => {
    if (!e || !t || !b) return;
    const k = new AbortController();
    return e.stream(t, { signal: k.signal, onEvent: (g) => o.push(g) }).then(() => {
      k.signal.aborted || o.finish();
    }, () => {
    }), () => k.abort();
  }, [e, t, b, o]), O(() => {
    if (!a || !t) return;
    const k = qi();
    if (!k) return;
    const g = new AbortController();
    return k.fetchLayout(t, { signal: g.signal }).then(
      (y) => l(new Map(y.pages.map((w) => [w.page_idx, w]))),
      () => {
      }
    ), () => g.abort();
  }, [a, t]), O(() => () => {
    var k;
    return (k = f.current) == null ? void 0 : k.call(f);
  }, [o]);
  const p = C((k) => {
    var g;
    (g = f.current) == null || g.call(f), i(!0), d(!0), f.current = Mv(o, k, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: c, replaying: u, replay: p };
}
const Av = 58;
function Nv(e) {
  const [t, n] = N(null);
  return $e(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect();
      n({ top: a.top + Av, left: a.left + a.width / 2 });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function _v({ trace: e, shellEl: t, total: n }) {
  const r = Rv(e.store), o = Nv(t), [a, s] = N(0);
  if (O(() => {
    r.counts.terms && s((m) => m + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const m of Object.values(r.pages))
    for (const v of Object.values(m.items)) (v.status === "done" || v.status === "skipped" || v.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return wr(
    /* @__PURE__ */ D(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: { top: o.top, left: o.left },
        children: [
          /* @__PURE__ */ D("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ h("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ h("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ h("span", { style: { width: `${c}%` } }) }),
            /* @__PURE__ */ D("span", { className: "reader-trace-count", "data-kind": "term", title: "学到的术语", children: [
              "术语 ",
              l
            ] }, `terms-${a}`),
            /* @__PURE__ */ D("span", { className: "reader-trace-count", "data-kind": "edit", title: "审校改了几处", children: [
              "改 ",
              u
            ] }),
            d ? /* @__PURE__ */ D("span", { className: "reader-trace-count", "data-kind": "doubt", title: "拿不准的段", children: [
              "拿不准 ",
              d
            ] }) : null,
            f ? /* @__PURE__ */ D("span", { className: "reader-trace-count", "data-kind": "retry", title: "重交了几次", children: [
              "重交 ",
              f
            ] }) : null,
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ D(Ie, { children: [
              /* @__PURE__ */ D(X, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ h(Uu, { ...yr, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ h(X, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ h(X, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ h(ft, { ...Re, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ h("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const Lv = 45, Cv = 0.9;
function $v() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function Dv(e, t = !0) {
  const n = [...e], r = !t || $v() || typeof requestAnimationFrame != "function", [o, a] = N(r ? n.length : 0), s = I(e), i = I(o);
  return O(() => {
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
      const v = c - i.current, b = Math.max(Lv, v / Cv);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(b * m))), a(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : a(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const qs = {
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
function Ov(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function Fv({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = Dv(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const a = e.draft.indexOf(n.after);
    return /* @__PURE__ */ D("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, a),
      /* @__PURE__ */ h("del", { children: n.before }),
      /* @__PURE__ */ h("ins", { children: n.after }),
      e.draft.slice(a + n.after.length),
      /* @__PURE__ */ h("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ D("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ h("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function Bv({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ D("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ D("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ h("span", { children: "这一段的经历" }),
      /* @__PURE__ */ h(X, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ h(ft, { ...Re, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("ol", { className: "reader-trace-timeline", children: e.history.map((o, a) => /* @__PURE__ */ D("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ h("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ h("span", { children: o.text })
    ] }, a)) })
  ] });
}
function zv({ store: e, pageIdx: t }) {
  const n = gl(e, t);
  if (!n) return null;
  const { done: r, active: o } = Tv(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${Ev[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ D("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function Hv({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (c - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ D("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && Ov(t) ? /* @__PURE__ */ h(Fv, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ h(X, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${qs.skipped} · ${t.note}` : qs[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(Bv, { item: t, onClose: () => o(null) }) : null
  ] });
}
function Uv({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = gl(e, o), [s, i] = N(null), c = I(e.get().fxSeq);
  if (O(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ D("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(Hv, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: l, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(zv, { store: e, pageIdx: o })
  ] });
}
function jv() {
  const e = tt(), t = W(() => {
    try {
      return Ge().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = Iv({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, c = W(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = W(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: ju,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: m }) => f === "source" && m ? /* @__PURE__ */ h(Uv, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return kt(l), o && a ? /* @__PURE__ */ h(_v, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const Wv = { id: "translation-trace", title: "翻译过程", Component: jv }, Mr = [_w, $w, $b, Wb, yv, uw, Ab, Yw, Wv, yw];
function da(e = Mr) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function Kv(e, t = Mr) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function qv(e) {
  const t = et(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(Ie, { children: (e.tabs ?? da()).map(({ id: s, label: i, Icon: c, needsJob: l }) => {
    const u = n === s, d = l && r, f = u ? `收起${i}` : `打开${i}`;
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
        children: /* @__PURE__ */ h(c, { className: "reader-close-home-icon", ...ve, "aria-hidden": !0 })
      },
      s
    );
  }) });
}
function Vv(e) {
  const t = et(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = da().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
    key: c,
    label: l,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === c,
    badge: r == null ? void 0 : r[c],
    onClick: () => a(c)
  }));
  return n ? /* @__PURE__ */ D("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: m, onClick: v }) => /* @__PURE__ */ D(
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
          /* @__PURE__ */ h(u, { ...Re, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { className: "reader-assistant-dock-tab-label", children: l }),
          m ? /* @__PURE__ */ h("span", { className: "reader-assistant-dock-badge", children: m }) : null
        ]
      },
      c
    )) }),
    /* @__PURE__ */ h(
      "button",
      {
        type: "button",
        className: "reader-assistant-dock-close",
        "aria-label": "关闭阅读辅助面板",
        title: "关闭辅助面板",
        onClick: s,
        children: /* @__PURE__ */ h(ft, { ...ve, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function Xv(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function Yv(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function Jv(e) {
  return e / 100 * window.innerHeight;
}
function Gv(e) {
  return e / 100 * window.innerWidth;
}
function Zv(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function wn({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, a] = Zv(n);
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
      r = Yv(t, o);
      break;
    }
    case "em": {
      r = Xv(t, o);
      break;
    }
    case "vh": {
      r = Jv(o);
      break;
    }
    case "vw": {
      r = Gv(o);
      break;
    }
  }
  return r;
}
function Ve(e) {
  return parseFloat(e.toFixed(3));
}
function rn({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function Eo(e) {
  const { panels: t } = e, n = rn({ group: e });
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
      const u = wn({
        groupSize: n,
        panelElement: o,
        styleProp: a.collapsedSize
      });
      s = Ve(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = wn({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = Ve(u / n * 100);
    }
    let c = 0;
    if (a.minSize !== void 0) {
      const u = wn({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      c = Ve(u / n * 100);
    }
    let l = 100;
    if (a.maxSize !== void 0) {
      const u = wn({
        groupSize: n,
        panelElement: o,
        styleProp: a.maxSize
      });
      l = Ve(u / n * 100);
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
function Ne(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function xo(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? Qv : e0
  );
}
function Qv(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function e0(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function yl(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function bl(e, t) {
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
function t0({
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
    const { x: i, y: c } = bl(r, s), l = e === "horizontal" ? i : c;
    l < a && (a = l, o = s);
  }
  return Ne(o, "No rect found"), o;
}
let Yn;
function n0() {
  return Yn === void 0 && (typeof matchMedia == "function" ? Yn = !!matchMedia("(pointer:coarse)").matches : Yn = !1), Yn;
}
function wl(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = xo(
    n,
    Array.from(t.children).filter(yl).map((v) => ({ element: v }))
  ).map(({ element: v }) => v), s = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, m = [];
  {
    let v = -1;
    for (const b of a)
      b.hasAttribute("data-panel") && (v++, b.hasAttribute("data-disabled") || (d++, l === -1 && (l = v), u = v));
  }
  if (d > 1) {
    let v = -1;
    for (const b of a)
      if (b.hasAttribute("data-panel")) {
        v++;
        const p = r.find(
          (k) => k.element === b
        );
        if (p) {
          if (f) {
            const k = f.element.getBoundingClientRect(), g = b.getBoundingClientRect();
            let y;
            if (c) {
              const w = n === "horizontal" ? new DOMRect(
                k.right,
                k.top,
                0,
                k.height
              ) : new DOMRect(
                k.left,
                k.bottom,
                k.width,
                0
              ), S = n === "horizontal" ? new DOMRect(g.left, g.top, 0, g.height) : new DOMRect(g.left, g.top, g.width, 0);
              switch (m.length) {
                case 0: {
                  y = [
                    w,
                    S
                  ];
                  break;
                }
                case 1: {
                  const P = m[0], T = t0({
                    orientation: n,
                    rects: [k, g],
                    targetRect: P.element.getBoundingClientRect()
                  });
                  y = [
                    P,
                    T === k ? S : w
                  ];
                  break;
                }
                default: {
                  y = m;
                  break;
                }
              }
            } else
              m.length ? y = m : y = [
                n === "horizontal" ? new DOMRect(
                  k.right,
                  g.top,
                  g.left - k.right,
                  g.height
                ) : new DOMRect(
                  g.left,
                  k.bottom,
                  g.width,
                  g.top - k.bottom
                )
              ];
            for (const w of y) {
              let S = "width" in w ? w : w.element.getBoundingClientRect();
              const P = n0() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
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
              const T = v <= l || v > u;
              !i && !T && s.push({
                group: e,
                groupSize: rn({ group: e }),
                panels: [f, p],
                separator: "width" in w ? void 0 : w,
                rect: S
              }), i = !1;
            }
          }
          c = !1, f = p, m = [];
        }
      } else if (b.hasAttribute("data-separator")) {
        b.ariaDisabled !== null && (i = !0);
        const p = o.find(
          (k) => k.element === b
        );
        p ? m.push(p) : (f = void 0, m = []);
      } else
        c = !0;
  }
  return s;
}
var xt;
class vl {
  constructor() {
    La(this, xt, {});
  }
  addListener(t, n) {
    const r = sn(this, xt)[t];
    return r === void 0 ? sn(this, xt)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = sn(this, xt)[t];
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
    Ca(this, xt, {});
  }
  removeListener(t, n) {
    const r = sn(this, xt)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
xt = new WeakMap();
let Qt = {
  cursorFlags: 0,
  state: "inactive"
};
const fa = new vl();
function Ct() {
  return Qt;
}
function r0(e) {
  return fa.addListener("change", e);
}
function o0(e) {
  const t = Qt, n = { ...Qt };
  n.cursorFlags = e, Qt = n, fa.emit("change", {
    prev: t,
    next: n
  });
}
function en(e) {
  const t = Qt;
  Qt = e, fa.emit("change", {
    prev: t,
    next: e
  });
}
const a0 = (e) => e, Ur = () => {
}, kl = 1, Sl = 2, Tl = 4, El = 8, Vs = 3, Xs = 12;
let Jn;
function Ys() {
  return Jn === void 0 && (Jn = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (Jn = !0)), Jn;
}
function s0({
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
        if (e && Ys()) {
          const a = (e & kl) !== 0, s = (e & Sl) !== 0, i = (e & Tl) !== 0, c = (e & El) !== 0;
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
    return Ys() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const Js = /* @__PURE__ */ new WeakMap();
function ha(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = Js.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = Ct();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = s0({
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
  Js.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let dt = /* @__PURE__ */ new Map();
const xl = new vl();
function i0(e) {
  dt = new Map(dt), dt.delete(e);
}
function Gs(e, t) {
  for (const [n] of dt)
    if (n.id === e)
      return n;
}
function Mt(e, t) {
  for (const [n, r] of dt)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function zt() {
  return dt;
}
function ma(e, t) {
  return xl.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function vt(e, t, n) {
  const r = dt.get(e);
  dt = new Map(dt), dt.set(e, t), xl.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function Pl(e) {
  const t = Ct();
  let n = !1;
  switch (t.state) {
    case "active":
      en({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (ha(e), n = !0, t.hitRegions.forEach((r) => {
        const o = Mt(r.group.id, !0);
        vt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Zs(e) {
  e.defaultPrevented || Pl(e.currentTarget);
}
function c0(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = bl(n, a.rect);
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
function l0(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function u0(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: ti(e),
    b: ti(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Ne(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: ei(Qs(n.a)),
    b: ei(Qs(n.b))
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
const d0 = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function f0(e) {
  const t = getComputedStyle(Ml(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function h0(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || f0(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || d0.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function Qs(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Ne(n, "Missing node"), h0(n)) return n;
  }
  return null;
}
function ei(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function ti(e) {
  const t = [];
  for (; e; )
    t.push(e), e = Ml(e);
  return t;
}
function Ml(e) {
  const { parentNode: t } = e;
  return l0(t) ? t.host : t;
}
function m0(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function p0({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!yl(n) || n.contains(e) || e.contains(n))
    return !0;
  if (u0(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (m0(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function pa(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const a = wl(o), s = c0(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && p0({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function g0(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function Ue(e, t, n = 0) {
  return Math.abs(Ve(e) - Ve(t)) <= n;
}
function ut(e, t) {
  return Ue(e, t) ? 0 : e > t ? 1 : -1;
}
function Xt({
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
  if (ut(r, c) < 0)
    if (a) {
      const l = (o + c) / 2;
      ut(r, l) < 0 ? r = o : r = c;
    } else
      r = c;
  return r = Math.min(i, r), r = Ve(r), r;
}
function An({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: a
}) {
  if (Ue(e, 0))
    return t;
  const s = a === "imperative-api", i = Object.values(t), c = Object.values(o), l = [...i], [u, d] = r;
  Ne(u != null, "Invalid first pivot index"), Ne(d != null, "Invalid second pivot index");
  let f = 0;
  switch (a) {
    case "keyboard": {
      {
        const b = e < 0 ? d : u, p = n[b];
        Ne(
          p,
          `Panel constraints not found for index ${b}`
        );
        const {
          collapsedSize: k = 0,
          collapsible: g,
          minSize: y = 0
        } = p;
        if (g) {
          const w = i[b];
          if (Ne(
            w != null,
            `Previous layout not found for panel index ${b}`
          ), Ue(w, k)) {
            const S = y - w;
            ut(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      {
        const b = e < 0 ? u : d, p = n[b];
        Ne(
          p,
          `No panel constraints found for index ${b}`
        );
        const {
          collapsedSize: k = 0,
          collapsible: g,
          minSize: y = 0
        } = p;
        if (g) {
          const w = i[b];
          if (Ne(
            w != null,
            `Previous layout not found for panel index ${b}`
          ), Ue(w, y)) {
            const S = w - k;
            ut(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      break;
    }
    default: {
      const b = e < 0 ? d : u, p = n[b];
      Ne(
        p,
        `Panel constraints not found for index ${b}`
      );
      const k = i[b], { collapsible: g, collapsedSize: y, minSize: w } = p;
      if (g && ut(k, w) < 0)
        if (e > 0) {
          const S = w - y, P = S / 2, T = k + e;
          ut(T, w) < 0 && (e = ut(e, P) <= 0 ? 0 : S);
        } else {
          const S = w - y, P = 100 - S / 2, T = k - e;
          ut(T, w) < 0 && (e = ut(100 + e, P) > 0 ? 0 : -S);
        }
      break;
    }
  }
  {
    const b = e < 0 ? 1 : -1;
    let p = e < 0 ? d : u, k = 0;
    for (; ; ) {
      const y = i[p];
      Ne(
        y != null,
        `Previous layout not found for panel index ${p}`
      );
      const w = Xt({
        overrideDisabledPanels: s,
        panelConstraints: n[p],
        prevSize: y,
        size: 100
      }) - y;
      if (k += w, p += b, p < 0 || p >= n.length)
        break;
    }
    const g = Math.min(Math.abs(e), Math.abs(k));
    e = e < 0 ? 0 - g : g;
  }
  {
    let b = e < 0 ? u : d;
    for (; b >= 0 && b < n.length; ) {
      const p = Math.abs(e) - Math.abs(f), k = i[b];
      Ne(
        k != null,
        `Previous layout not found for panel index ${b}`
      );
      const g = k - p, y = Xt({
        overrideDisabledPanels: s,
        panelConstraints: n[b],
        prevSize: k,
        size: g
      });
      if (!Ue(k, y) && (f += k - y, l[b] = y, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? b-- : b++;
    }
  }
  if (g0(c, l))
    return o;
  {
    const b = e < 0 ? d : u, p = i[b];
    Ne(
      p != null,
      `Previous layout not found for panel index ${b}`
    );
    const k = p + f, g = Xt({
      overrideDisabledPanels: s,
      panelConstraints: n[b],
      prevSize: p,
      size: k
    });
    if (l[b] = g, !Ue(g, k)) {
      let y = k - g, w = e < 0 ? d : u;
      for (; w >= 0 && w < n.length; ) {
        const S = l[w];
        Ne(
          S != null,
          `Previous layout not found for panel index ${w}`
        );
        const P = S + y, T = Xt({
          overrideDisabledPanels: s,
          panelConstraints: n[w],
          prevSize: S,
          size: P
        });
        if (Ue(S, T) || (y -= T - S, l[w] = T), Ue(y, 0))
          break;
        e > 0 ? w-- : w++;
      }
    }
  }
  const m = Object.values(l).reduce(
    (b, p) => p + b,
    0
  );
  if (!Ue(m, 100, 0.1))
    return o;
  const v = Object.keys(o);
  return l.reduce((b, p, k) => (b[v[k]] = p, b), {});
}
function $t(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || ut(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function Dt({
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
  if (!Ue(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      Ne(c != null, `No layout data found for index ${i}`);
      const l = 100 / o * c;
      r[i] = l;
    }
  let a = 0;
  for (let i = 0; i < t.length; i++) {
    const c = n[i];
    Ne(c != null, `No layout data found for index ${i}`);
    const l = r[i];
    Ne(l != null, `No layout data found for index ${i}`);
    const u = Xt({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: c,
      size: l
    });
    l != u && (a += l - u, r[i] = u);
  }
  if (!Ue(a, 0))
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      Ne(c != null, `No layout data found for index ${i}`);
      const l = c + a, u = Xt({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: c,
        size: l
      });
      if (c !== u && (a -= u - c, r[i] = u, Ue(a, 0)))
        break;
    }
  const s = Object.keys(e);
  return r.reduce((i, c, l) => (i[s[l]] = c, i), {});
}
function Rl({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const c = zt();
    for (const [
      l,
      {
        defaultLayoutDeferred: u,
        derivedPanelConstraints: d,
        layout: f,
        groupSize: m,
        separatorToPanels: v
      }
    ] of c)
      if (l.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: l,
          groupSize: m,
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
    const f = a(), m = l.findIndex((p) => p.id === t), v = m === 0, b = m === l.length - 1;
    if (b && c < f && (v || l.slice(0, m).every((p, k) => {
      const g = d[k];
      return (g == null ? void 0 : g.collapsible) && Ue(g.collapsedSize, u[g.panelId]);
    }))) {
      const p = l.slice(0, m).reduce((k, g) => k + u[g.id], 0);
      return {
        ...u,
        [t]: Ve(100 - p)
      };
    }
    return An({
      delta: b ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: b ? [m - 1, m] : [m, m + 1],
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
      layout: v,
      separatorToPanels: b
    } = n(), p = s({
      nextSize: c,
      panels: f.panels,
      prevLayout: v,
      derivedPanelConstraints: d
    }), k = Dt({
      layout: p,
      panelConstraints: d
    });
    $t(v, k) || vt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: m,
      layout: k,
      separatorToPanels: b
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
      return c && Ue(l, u);
    },
    resize: (c) => {
      const { group: l } = n(), { element: u } = o(), d = rn({ group: l }), f = wn({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), m = Ve(f / d * 100);
      i(m);
    }
  };
}
function ni(e) {
  if (e.defaultPrevented)
    return;
  const t = zt();
  pa(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = Rl({
          groupId: n.group.id,
          panelId: r.id
        });
        a && o !== void 0 && (a.resize(o), e.preventDefault());
      }
    }
  });
}
function nr(e) {
  const t = zt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function Il({
  groupId: e
}) {
  const t = () => {
    const n = zt();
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
      } = t(), l = Dt({
        layout: n,
        panelConstraints: o
      });
      return r ? i : ($t(i, l) || vt(a, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: s,
        layout: l,
        separatorToPanels: c
      }), l);
    }
  };
}
function It(e, t) {
  const n = nr(e), r = Mt(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  Ne(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  Ne(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = Il({ groupId: n.id }).getLayout(), c = An({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: s,
    prevLayout: i,
    trigger: "keyboard"
  }), l = Dt({
    layout: c,
    panelConstraints: r.derivedPanelConstraints
  });
  $t(i, l) || vt(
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
function ri(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = nr(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && It(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && It(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && It(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && It(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), It(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = nr(t), o = Mt(r.id, !0), { derivedPanelConstraints: a, layout: s, separatorToPanels: i } = o, c = r.separators.find(
          (f) => f.element === t
        );
        Ne(c, "Matching separator not found");
        const l = i.get(c);
        Ne(l, "Matching panels not found");
        const u = l[0], d = a.find(
          (f) => f.panelId === u.id
        );
        if (Ne(d, "Panel metadata not found"), d.collapsible) {
          const f = s[u.id], m = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          It(t, m - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = nr(t).separators.map(
          (s) => s.element
        ), o = Array.from(r).findIndex(
          (s) => s === e.currentTarget
        );
        Ne(o !== null, "Index not found");
        const a = e.shiftKey ? o > 0 ? o - 1 : r.length - 1 : o + 1 < r.length ? o + 1 : 0;
        r[a].focus({
          preventScroll: !0
        });
        break;
      }
      case "Home": {
        e.preventDefault(), It(t, -100);
        break;
      }
    }
}
function oi(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = zt(), n = pa(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((a) => {
    a.separator && (o || (o = !0, a.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const s = t.get(a.group);
    s && r.set(a.group, s.layout);
  }), en({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function Al({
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
    const { group: u, groupSize: d } = l, { orientation: f, panels: m } = u, { disableCursor: v } = u.mutableState;
    let b = 0;
    a ? f === "horizontal" ? b = (t.clientX - a.x) / d * 100 : b = (t.clientY - a.y) / d * 100 : f === "horizontal" ? b = t.clientX < 0 ? -100 : 100 : b = t.clientY < 0 ? -100 : 100;
    const p = r.get(u), k = o.get(u);
    if (!p || !k)
      return;
    const {
      defaultLayoutDeferred: g,
      derivedPanelConstraints: y,
      groupSize: w,
      layout: S,
      separatorToPanels: P
    } = k;
    if (y && S && P) {
      const T = An({
        delta: b,
        initialLayout: p,
        panelConstraints: y,
        pivotIndices: l.panels.map((R) => m.indexOf(R)),
        prevLayout: S,
        trigger: "mouse-or-touch"
      });
      if ($t(T, S)) {
        if (b !== 0 && !v)
          switch (f) {
            case "horizontal": {
              i |= b < 0 ? kl : Sl;
              break;
            }
            case "vertical": {
              i |= b < 0 ? Tl : El;
              break;
            }
          }
      } else
        vt(l.group, {
          defaultLayoutDeferred: g,
          derivedPanelConstraints: y,
          groupSize: w,
          layout: T,
          separatorToPanels: P
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= s & Vs : c |= i & Vs, t.movementY === 0 ? c |= s & Xs : c |= i & Xs, o0(c), ha(e);
}
function ai(e) {
  const t = zt(), n = Ct();
  switch (n.state) {
    case "active":
      Al({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function si(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = Ct(), n = zt();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        en({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((a) => {
          const s = Mt(a.group.id, !0);
          vt(a.group, s, {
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
      Al({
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
      const a = pa(e, n);
      a.length === 0 ? t.state !== "inactive" && en({
        cursorFlags: 0,
        state: "inactive"
      }) : en({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), ha(e.currentTarget);
      break;
    }
  }
}
function ii(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (Ct().state) {
      case "hover":
        en({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function ci(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || Pl(e.currentTarget) && e.preventDefault();
}
function li(e) {
  let t = 0, n = 0;
  const r = {};
  for (const a of e)
    if (a.defaultSize !== void 0) {
      t++;
      const s = Ve(a.defaultSize);
      n += s, r[a.panelId] = s;
    } else
      r[a.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const a = Ve((100 - n) / o);
    for (const s of e)
      s.defaultSize === void 0 && (r[s.panelId] = a);
  }
  return r;
}
function y0(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((c) => c.element === t);
  if (!r || !r.onResize)
    return;
  const o = rn({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: Ve(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function b0(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function w0({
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
        const m = f / 100 * n, v = Ve(
          m / t * 100
        );
        i.set(d.id, v), o += v;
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
      u[d] = Ve(
        f / a * l
      );
    }
  else {
    const d = Ve(
      l / c.length
    );
    for (const f of c)
      u[f] = d;
  }
  return u;
}
function v0(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Wt = /* @__PURE__ */ new Map();
function k0(e) {
  let t = !0;
  Ne(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((v) => {
    for (const b of v) {
      const { borderBoxSize: p, target: k } = b;
      if (k === e.element) {
        if (t) {
          const g = rn({ group: e });
          if (g === 0)
            return;
          const y = Mt(e.id);
          if (!y)
            return;
          const w = Eo(e), S = y.defaultLayoutDeferred ? li(w) : y.layout, P = w0({
            group: e,
            nextGroupSize: g,
            prevGroupSize: y.groupSize,
            prevLayout: S
          }), T = Dt({
            layout: P,
            panelConstraints: w
          });
          if (!y.defaultLayoutDeferred && $t(y.layout, T) && b0(
            y.derivedPanelConstraints,
            w
          ) && y.groupSize === g)
            return;
          vt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: w,
            groupSize: g,
            layout: T,
            separatorToPanels: y.separatorToPanels
          });
        }
      } else
        y0(e, k, p);
    }
  });
  a.observe(e.element), e.panels.forEach((v) => {
    Ne(
      !r.has(v.id),
      `Panel ids must be unique; id "${v.id}" was used more than once`
    ), r.add(v.id), v.onResize && a.observe(v.element);
  });
  const s = rn({ group: e }), i = Eo(e), c = e.panels.map(({ id: v }) => v).join(",");
  let l = e.mutableState.defaultLayout;
  l && (v0(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? li(i), d = Dt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Wt.set(
    f,
    (Wt.get(f) ?? 0) + 1
  );
  const m = /* @__PURE__ */ new Map();
  return wl(e).forEach((v) => {
    v.separator && m.set(v.separator, v.panels);
  }), vt(e, {
    defaultLayoutDeferred: s === 0,
    derivedPanelConstraints: i,
    groupSize: s,
    layout: d,
    separatorToPanels: m
  }), e.separators.forEach((v) => {
    Ne(
      !o.has(v.id),
      `Separator ids must be unique; id "${v.id}" was used more than once`
    ), o.add(v.id), v.element.addEventListener("keydown", ri);
  }), Wt.get(f) === 1 && (f.addEventListener("contextmenu", Zs, !0), f.addEventListener("dblclick", ni, !0), f.addEventListener("pointerdown", oi, !0), f.addEventListener("pointerleave", ai), f.addEventListener("pointermove", si), f.addEventListener("pointerout", ii), f.addEventListener("pointerup", ci, !0)), function() {
    t = !1, Wt.set(
      f,
      Math.max(0, (Wt.get(f) ?? 0) - 1)
    ), i0(e), e.separators.forEach((v) => {
      v.element.removeEventListener("keydown", ri);
    }), Wt.get(f) || (f.removeEventListener(
      "contextmenu",
      Zs,
      !0
    ), f.removeEventListener(
      "dblclick",
      ni,
      !0
    ), f.removeEventListener(
      "pointerdown",
      oi,
      !0
    ), f.removeEventListener("pointerleave", ai), f.removeEventListener("pointermove", si), f.removeEventListener("pointerout", ii), f.removeEventListener("pointerup", ci, !0)), a.disconnect();
  };
}
function S0() {
  const [e, t] = N({}), n = C(() => t({}), []);
  return [e, n];
}
function ga(e) {
  const t = Ii();
  return `${e ?? t}`;
}
const Ht = typeof window < "u" ? $e : O;
function Tn(e) {
  const t = I(e);
  return Ht(() => {
    t.current = e;
  }, [e]), C(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function ya(...e) {
  return Tn((t) => {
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
function ba(e) {
  const t = I({ ...e });
  return Ht(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const Nl = Ot(null);
function T0(e, t) {
  const n = I({
    getLayout: () => ({}),
    setLayout: a0
  });
  No(t, () => n.current, []), Ht(() => {
    Object.assign(
      n.current,
      Il({ groupId: e })
    );
  });
}
function _l({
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
  const v = I({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), b = Tn((x) => {
    $t(v.current.onLayoutChange, x) || (v.current.onLayoutChange = x, c == null || c(x));
  }), p = Tn(
    (x, E) => {
      $t(v.current.onLayoutChanged, x) || (v.current.onLayoutChanged = x, l == null || l(x, { isUserInteraction: E }));
    }
  ), k = ga(i), g = I(null), [y, w] = S0(), S = I({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), P = ya(g, a);
  T0(k, s);
  const T = Tn(
    (x, E) => {
      const A = Ct(), $ = Gs(x), F = Mt(x);
      if (F) {
        let U = !1;
        switch (A.state) {
          case "active": {
            U = A.hitRegions.some(
              (ne) => ne.group === $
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
  ), R = ba({
    defaultLayout: n,
    disableCursor: r
  }), M = W(
    () => ({
      get disableCursor() {
        return !!R.disableCursor;
      },
      getPanelStyles: T,
      id: k,
      orientation: u,
      registerPanel: (x) => {
        const E = S.current;
        return E.panels = xo(u, [
          ...E.panels,
          x
        ]), w(), () => {
          E.panels = E.panels.filter(
            (A) => A !== x
          ), w();
        };
      },
      registerSeparator: (x) => {
        const E = S.current;
        return E.separators = xo(u, [
          ...E.separators,
          x
        ]), w(), () => {
          E.separators = E.separators.filter(
            (A) => A !== x
          ), w();
        };
      },
      updatePanelProps: (x, { disabled: E }) => {
        const A = S.current.panels.find(
          (U) => U.id === x
        );
        A && (A.panelConstraints.disabled = E);
        const $ = Gs(k), F = Mt(k);
        $ && F && vt($, {
          ...F,
          derivedPanelConstraints: Eo($)
        });
      },
      updateSeparatorProps: (x, {
        disabled: E,
        disableDoubleClick: A
      }) => {
        const $ = S.current.separators.find(
          (F) => F.id === x
        );
        $ && ($.disabled = E, $.disableDoubleClick = A);
      }
    }),
    [T, k, w, u, R]
  ), L = I(null);
  return Ht(() => {
    const x = g.current;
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
    const $ = {
      disabled: !!o,
      element: x,
      id: k,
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
    L.current = $;
    const F = k0($), { defaultLayoutDeferred: U, derivedPanelConstraints: ne, layout: Z } = Mt($.id, !0);
    !U && ne.length > 0 && (b(Z), p(Z, !1));
    const ee = ma(k, (re) => {
      const { defaultLayoutDeferred: pe, derivedPanelConstraints: Y, layout: ke } = re.next;
      if (pe || Y.length === 0)
        return;
      const ae = $.panels.map(({ id: J }) => J).join(",");
      $.mutableState.layouts[ae] = ke, Y.forEach((J) => {
        if (J.collapsible) {
          const { layout: xe } = re.prev ?? {};
          if (xe) {
            const me = Ue(
              J.collapsedSize,
              ke[J.panelId]
            ), ge = Ue(
              J.collapsedSize,
              xe[J.panelId]
            );
            me && !ge && ($.mutableState.expandedPanelSizes[J.panelId] = xe[J.panelId]);
          }
        }
      });
      const te = Ct().state !== "active";
      b(ke), te && p(ke, re.isUserInteraction);
    });
    return () => {
      L.current = null, F(), ee();
    };
  }, [
    o,
    k,
    p,
    b,
    u,
    y,
    R
  ]), O(() => {
    const x = L.current;
    x && (x.mutableState.defaultLayout = n, x.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(Nl.Provider, { value: M, children: /* @__PURE__ */ h(
    "div",
    {
      ...m,
      className: t,
      "data-group": !0,
      "data-testid": k,
      id: k,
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
_l.displayName = "Group";
function wa() {
  const e = wt(Nl);
  return Ne(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function E0(e, t) {
  const { id: n } = wa(), r = I({
    collapse: Ur,
    expand: Ur,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: Ur
  });
  No(t, () => r.current, []), Ht(() => {
    Object.assign(
      r.current,
      Rl({ groupId: n, panelId: e })
    );
  });
}
function Po({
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
  ...v
}) {
  const b = !!c, p = ga(c), k = ba({
    disabled: a
  }), g = I(null), y = ya(g, s), {
    getPanelStyles: w,
    id: S,
    orientation: P,
    registerPanel: T,
    updatePanelProps: R
  } = wa(), M = d !== null, L = Tn(
    ($, F, U) => {
      d == null || d($, c, U);
    }
  );
  Ht(() => {
    const $ = g.current;
    if ($ !== null) {
      const F = {
        element: $,
        id: p,
        idIsStable: b,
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
          disabled: k.disabled,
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
    b,
    l,
    u,
    L,
    T,
    k
  ]), O(() => {
    R(p, { disabled: a });
  }, [a, p, R]), E0(p, f);
  const x = () => {
    const $ = w(S, p);
    if ($)
      return JSON.stringify($);
  }, E = Ft(
    ($) => ma(S, $),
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
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": p,
      id: p,
      ref: y,
      style: {
        ...x0,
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
            ...m,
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
Po.displayName = "Panel";
const x0 = {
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
function P0({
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
    a = Dt({
      layout: An({
        delta: l - s,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = Dt({
      layout: An({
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
function Ll({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const c = ga(a), l = ba({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = N({}), [f, m] = N("inactive"), [v, b] = N(!1), p = I(null), k = ya(p, o), {
    disableCursor: g,
    id: y,
    orientation: w,
    registerSeparator: S,
    updateSeparatorProps: P
  } = wa(), T = w === "horizontal" ? "vertical" : "horizontal";
  Ht(() => {
    const L = p.current;
    if (L !== null) {
      const x = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: L,
        id: c
      }, E = S(x), A = r0(
        (F) => {
          m(
            F.next.state !== "inactive" && F.next.hitRegions.some(
              (U) => U.separator === x
            ) ? F.next.state : "inactive"
          );
        }
      ), $ = ma(
        y,
        (F) => {
          const { derivedPanelConstraints: U, layout: ne, separatorToPanels: Z } = F.next, ee = Z.get(x);
          if (ee) {
            const re = ee[0], pe = ee.indexOf(re);
            d(
              P0({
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
        A(), $(), E();
      };
    }
  }, [y, c, S, l]), O(() => {
    P(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, P]);
  let R;
  n && !g && (R = "not-allowed");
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
      "data-testid": c,
      id: c,
      onBlur: () => b(!1),
      onFocus: () => b(!0),
      ref: k,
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
Ll.displayName = "Separator";
const va = 30, ka = 65, Nn = 50, M0 = 100 - ka, R0 = 100 - va;
function I0(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(ka, Math.max(va, t)) : Nn;
}
function Sa(e) {
  return 100 - e;
}
function Kt(e) {
  return `${e}%`;
}
const Ta = "reader-document", _n = "reader-assistant", Cl = "retainpdf.reader.ai-split-layout.v1", A0 = {
  [Ta]: Sa(Nn),
  [_n]: Nn
};
function Ea(e) {
  const t = I0(e == null ? void 0 : e[_n]);
  return {
    [Ta]: Sa(t),
    [_n]: t
  };
}
function N0() {
  try {
    const e = JSON.parse(localStorage.getItem(Cl) || "null");
    return Ea(e);
  } catch {
    return A0;
  }
}
function _0(e) {
  try {
    localStorage.setItem(Cl, JSON.stringify(Ea(e)));
  } catch {
  }
}
function jr(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = Ea(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[_n]}vw`
  );
}
function L0() {
  const e = I(null), [t] = N(N0);
  $e(() => {
    const o = e.current;
    return jr(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = C((o) => {
    jr(e.current, o);
  }, []), r = C((o, a) => {
    jr(e.current, o), a.isUserInteraction && _0(o);
  }, []);
  return /* @__PURE__ */ D(
    _l,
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
          Po,
          {
            id: Ta,
            defaultSize: Kt(Sa(Nn)),
            minSize: Kt(M0),
            maxSize: Kt(R0)
          }
        ),
        /* @__PURE__ */ h(
          Ll,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          Po,
          {
            id: _n,
            defaultSize: Kt(Nn),
            minSize: Kt(va),
            maxSize: Kt(ka)
          }
        )
      ]
    }
  );
}
function C0({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = N(!1);
  if (O(() => {
    !e && !t && o(!1);
  }, [e, t]), r || !e && !t)
    return null;
  const a = [
    e ? "译文区域" : "",
    t ? "阅读元数据" : ""
  ].filter(Boolean);
  return /* @__PURE__ */ D("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ D("span", { className: "reader-error-notice-text", children: [
      a.join("、"),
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
function $0({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ h(C0, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ D(Ie, { children: [
    e ? /* @__PURE__ */ h("div", { className: "reader-boot-loading", "data-reader-boot-loading": "true", children: /* @__PURE__ */ D("div", { className: "reader-boot-loading-card", children: [
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-text", children: n }),
      /* @__PURE__ */ h("div", { className: "reader-boot-loading-track", children: /* @__PURE__ */ h(
        "span",
        {
          className: "reader-boot-loading-bar",
          style: { width: `${Math.max(0, Math.min(100, r))}%` }
        }
      ) })
    ] }) }) : null,
    t ? /* @__PURE__ */ D("div", { className: "reader-react-error", role: "alert", children: [
      /* @__PURE__ */ h("span", { className: "reader-react-error-text", children: n }),
      s ? /* @__PURE__ */ h(X, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: s, children: "重试" }) : null
    ] }) : null
  ] });
}
function D0(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function O0(e) {
  return e.split(/ · | \/ /).map((t) => ({ text: t, key: /^[^\u4e00-\u9fff]+$/.test(t) || /^[A-Z][a-z]+ ?\+/.test(t) }));
}
function F0() {
  const [e, t] = N(!1), n = Ii(), r = I(null), o = Go(), a = W(() => [...Vh, ...Fg(o)], [o]);
  return O(() => {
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
  }, [e]), O(() => {
    const s = (i) => {
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || D0(i.target)) return;
      const c = i.key;
      if (c === "?" || c === "h" || c === "H" || c === "/") {
        if (c === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((l) => !l);
      }
    };
    return window.addEventListener("keydown", s), () => window.removeEventListener("keydown", s);
  }, []), /* @__PURE__ */ D("div", { className: "reader-react-shortcuts", ref: r, "data-reader-shortcuts": "", children: [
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
        children: /* @__PURE__ */ h(Hi, { ...ve, "aria-hidden": !0 })
      }
    ),
    e ? /* @__PURE__ */ D(
      "div",
      {
        id: n,
        className: "reader-react-shortcuts-panel reader-floating-surface",
        role: "dialog",
        "aria-label": "阅读器快捷键",
        children: [
          /* @__PURE__ */ D("div", { className: "reader-react-shortcuts-head", children: [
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
          /* @__PURE__ */ h("div", { className: "reader-react-shortcuts-body", children: a.map((s) => /* @__PURE__ */ D("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ h("h3", { children: s.title }),
            /* @__PURE__ */ h("ul", { children: s.items.map((i) => /* @__PURE__ */ D("li", { children: [
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-keys", children: O0(i.keys).map(({ text: c, key: l }) => l ? /* @__PURE__ */ h("kbd", { children: c }, c) : /* @__PURE__ */ h("em", { children: c }, c)) }),
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-desc", children: i.desc })
            ] }, `${s.title}-${i.keys}`)) })
          ] }, s.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const B0 = ["source", "sideBySide", "translated"], z0 = { source: "", translated: "", sideBySide: "" };
function H0(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = or(e.sourceUrl), n = or(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return md({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function U0(e) {
  const [t, n] = N(() => /* @__PURE__ */ new Set()), r = W(
    () => e ? H0(e) : z0,
    [e]
  ), o = W(
    () => B0.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = C(async (s) => {
    if (!e) return;
    const i = or(r[s]);
    if (!(!i || t.has(s)))
      try {
        const c = e.jobId ? hd(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await pd(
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
        gd(l), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const j0 = {
  source: Li,
  sideBySide: Ci,
  translated: $i
}, W0 = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function K0(e) {
  const t = et(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = U0(n), i = I(null);
  return O(() => {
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
  }, []), /* @__PURE__ */ D("details", { ref: i, className: "reader-download-actions", children: [
    /* @__PURE__ */ D("summary", { className: "reader-download-trigger", "aria-label": "下载 PDF", title: "下载 PDF", children: [
      /* @__PURE__ */ h(Wu, { ...ve, "aria-hidden": !0 }),
      /* @__PURE__ */ h("span", { className: "reader-download-trigger-label", children: "下载" })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-download-menu", role: "group", "aria-label": "下载 PDF", children: o.map((c) => {
      const l = mu[c], u = or(r[c]), d = a.has(c), f = !!u && !d, m = f ? "" : pu(c, r), v = j0[c];
      return /* @__PURE__ */ D(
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
            /* @__PURE__ */ h(v, { ...ve, "aria-hidden": !0 }),
            /* @__PURE__ */ D("span", { className: "reader-download-action-text", children: [
              /* @__PURE__ */ D("span", { className: "reader-download-action-label", children: [
                W0[c],
                " PDF"
              ] }),
              m ? /* @__PURE__ */ h("span", { className: "reader-download-action-reason", children: m }) : null
            ] })
          ]
        },
        c
      );
    }) })
  ] });
}
const q0 = "retainpdf:reader:bookmarks:v1:", V0 = 200;
function xa() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function $l(e) {
  const t = `${e || ""}`.trim();
  return t ? `${q0}${t}` : "";
}
function X0(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function En(e, t = xa()) {
  const n = $l(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = X0(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const Mo = /* @__PURE__ */ new Set();
function Y0(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Mo.add(n), () => {
    Mo.delete(n);
  };
}
function Ro(e, t, n) {
  const r = $l(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, V0);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Mo]) a(e);
  return o;
}
function J0(e, t, n = "", { storage: r = xa(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = En(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? Ro(e, a.filter((i) => i.page !== s), r) : Ro(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function G0(e, t, n = xa()) {
  return Ro(e, En(e, n).filter((r) => r.page !== t), n);
}
function Dl(e, t) {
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
function Pa(e, t) {
  const [n, r] = N(() => En(e));
  O(() => (r(En(e)), Y0(e, () => r(En(e)))), [e]);
  const o = C((s) => {
    r(J0(e, s, Dl(t, s)));
  }, [e, t]), a = C((s) => r(G0(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
function Z0({ filled: e }) {
  return e ? /* @__PURE__ */ h(Ku, { ...ve, "aria-hidden": !0 }) : /* @__PURE__ */ h(qu, { ...ve, "aria-hidden": !0 });
}
function Q0({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o }) {
  const { bookmarks: a, toggle: s } = Pa(e, o);
  if (!e || r <= 0) return null;
  const i = Math.min(Math.max(t, 1), r), c = a.find((d) => d.page >= i && d.page <= Math.max(i, n)), l = !!c, u = (c == null ? void 0 : c.page) ?? i;
  return /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ h(
    "button",
    {
      type: "button",
      className: `reader-react-hud-btn reader-bookmark-mark${l ? " is-marked" : ""}`,
      "aria-pressed": l,
      "aria-label": l ? `取消第 ${u} 页的书签` : `给第 ${u} 页加书签`,
      title: l ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => s(u),
      children: /* @__PURE__ */ h(Z0, { filled: l })
    }
  ) });
}
function ek({ children: e }) {
  const [t, n] = N(!1), r = I(null), o = () => n(!1);
  return O(() => {
    if (!t) return;
    const a = (i) => {
      var c;
      (c = r.current) != null && c.contains(i.target) || o();
    }, s = (i) => {
      i.key === "Escape" && o();
    };
    return document.addEventListener("pointerdown", a, !0), document.addEventListener("keydown", s), () => {
      document.removeEventListener("pointerdown", a, !0), document.removeEventListener("keydown", s);
    };
  }, [t]), /* @__PURE__ */ D("div", { className: "reader-bar-more", ref: r, children: [
    /* @__PURE__ */ h(X, { className: "reader-react-hud-btn", "aria-label": "更多", title: "更多", "aria-expanded": t, "aria-pressed": t, onClick: () => n((a) => !a), children: /* @__PURE__ */ h(Vu, { ...ve, "aria-hidden": !0 }) }),
    t ? /* @__PURE__ */ h("div", { className: "reader-bar-more-panel reader-floating-surface", role: "group", "aria-label": "更多", children: e(o) }) : null
  ] });
}
function vn({ name: e, note: t, children: n, className: r, ...o }) {
  return e ? /* @__PURE__ */ D(X, { className: `${r ?? ""} reader-bar-more-row`, ...o, children: [
    n,
    /* @__PURE__ */ D("span", { className: "reader-bar-more-text", children: [
      /* @__PURE__ */ h("span", { children: e }),
      t ? /* @__PURE__ */ h("small", { children: t }) : null
    ] })
  ] }) : /* @__PURE__ */ h(X, { className: r, ...o, children: n });
}
const ui = ["ask"];
function tk(e) {
  const t = (n) => {
    const r = ui.indexOf(n.id);
    return r < 0 ? ui.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
const Io = Ot(null), nk = ["ink"];
function rr({
  place: e,
  active: t = null,
  extensions: n = Mr,
  without: r,
  only: o,
  off: a
}) {
  const s = e === "side" ? tk(n) : n, [i, c] = N(null), l = Go(), u = wt(Io), d = e === "bottom" ? u == null ? void 0 : u.part : void 0, f = (g) => !d || nk.includes(g) === (d === "bar"), m = (g) => {
    var y;
    return (((y = l.find((w) => w.id === g)) == null ? void 0 : y.contribution.toolbarItems) ?? []).filter((w) => (w.place ?? "side") === e && !(r != null && r.includes(w.key)) && (!o || o.includes(w.key)) && f(w.key));
  }, v = () => c(null), b = (() => {
    if (!i) return null;
    for (const { id: g } of s)
      for (const y of m(g)) {
        if (`${g}:${y.key}:popup` === i && y.popup) return y.popup(v);
        if (`${g}:${y.key}:dropdown` === i && y.dropdown) return y.dropdown(v);
      }
    return null;
  })(), p = I(null);
  O(() => {
    if (!i) return;
    const g = (w) => {
      var S;
      (S = p.current) != null && S.contains(w.target) || v();
    }, y = (w) => {
      w.key === "Escape" && v();
    };
    return document.addEventListener("pointerdown", g, !0), document.addEventListener("keydown", y), () => {
      document.removeEventListener("pointerdown", g, !0), document.removeEventListener("keydown", y);
    };
  }, [i]);
  const k = s.map((g) => {
    const y = m(g.id), w = e === "side" && !o ? da([g]) : [];
    return !y.length && !w.length ? null : /* @__PURE__ */ D(hr, { children: [
      y.map((S) => {
        var R;
        const P = `${g.id}:${S.key}`, T = S.Icon;
        return /* @__PURE__ */ D("span", { className: "reader-bar-tool-group", "data-has-dropdown": S.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ h(
            vn,
            {
              name: d === "more" ? S.label : void 0,
              note: (R = a == null ? void 0 : a[S.key]) == null ? void 0 : R.split("：").pop(),
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": S.label,
              title: (a == null ? void 0 : a[S.key]) ?? (S.title || S.label),
              disabled: !!(a != null && a[S.key]),
              "aria-pressed": !!S.pressed || i === `${P}:popup`,
              "aria-expanded": S.popup ? i === `${P}:popup` : void 0,
              "data-bar-tool": S.key,
              onClick: () => {
                var M, L;
                if (S.popup) {
                  c((x) => x === `${P}:popup` ? null : `${P}:popup`);
                  return;
                }
                (M = S.onClick) == null || M.call(S), v(), (L = u == null ? void 0 : u.close) == null || L.call(u);
              },
              children: e === "compare" ? /* @__PURE__ */ h(Qr, { ...sr, "aria-hidden": !0 }) : S.mark ?? /* @__PURE__ */ h(T, { ...ve, "aria-hidden": !0 })
            }
          ),
          S.dropdown ? /* @__PURE__ */ h(
            X,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${S.label}：选项`,
              title: `${S.label}的选项`,
              "aria-expanded": i === `${P}:dropdown`,
              "data-bar-tool-caret": S.key,
              onClick: () => c((M) => M === `${P}:dropdown` ? null : `${P}:dropdown`),
              children: /* @__PURE__ */ h(Qr, { ...sr, "aria-hidden": !0 })
            }
          ) : null
        ] }, P);
      }),
      w.length ? /* @__PURE__ */ h(qv, { active: t, tabs: w }) : null
    ] }, g.id);
  }).filter(Boolean);
  return k.length ? /* @__PURE__ */ D("div", { className: `reader-bar-tools is-${e}`, ref: p, role: "group", "aria-label": o ? "提问" : e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    k,
    b ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: b }) : null
  ] }) : null;
}
const rk = 14;
function ok(e, t, n) {
  return t + 2 * (Math.max(e, n) + rk);
}
function ak(e, t, n) {
  if (e < 2 && (t[e] ?? 0) > n) return e + 1;
  for (let r = 0; r < e; r += 1) {
    const o = t[r];
    if (o !== void 0 && o <= n) return r;
  }
  return e;
}
function sk(e, t) {
  const [n, r] = N(0), o = I([]);
  $e(() => {
    o.current = [], r(0);
  }, [t]);
  const a = () => {
    const i = e.current;
    if (!i) return;
    const c = (l) => {
      var u;
      return ((u = i.querySelector(`:scope > .reader-bottombar-${l}`)) == null ? void 0 : u.offsetWidth) ?? 0;
    };
    o.current[n] = ok(c("start"), c("center"), c("end")), r(ak(n, o.current, i.clientWidth));
  }, s = I(a);
  return s.current = a, $e(() => {
    s.current();
  }), $e(() => {
    const i = e.current;
    if (!i || typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => s.current());
    for (const l of [i, ...i.children]) c.observe(l);
    return () => c.disconnect();
  }, [e]), n;
}
function ik(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function ck(e) {
  var E, A;
  const t = et(), n = Tr(), { mode: r = "compare", modeControls: o } = e, a = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? $n, s = e.onZoomChange ?? (t == null ? void 0 : t.onZoomChange) ?? (() => {
  }), i = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, c = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, l = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), u = (E = e.book) != null && E.on ? e.book : null, d = u ? Math.round(u.zoom * 100) : kf(a), f = u ? !u.shut && u.zoom > 0.86 : a > ac + 1e-3, m = u ? !u.shut && u.zoom < 3.99 : a < dr - 1e-3, v = Vt(r, Yt()), b = u ? "恢复整本刚好放下" : v >= dr ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）", p = I(null), k = I(null), g = sk(p, u ? "book" : "pages"), [y, w] = N(!1), [S, P] = N(`${i}`);
  O(() => {
    y || P(`${Math.min(Math.max(i, 1), Math.max(c, 1))}`);
  }, [i, c, y]);
  const T = () => {
    if (w(!1), !l || c <= 0)
      return;
    const $ = Number(`${S}`.trim());
    l(yc($, c));
  }, R = e.spread && !e.spread.available ? "对照已经是两栏" : (A = e.spread) != null && A.on && !e.spread.fits && !u ? "这里太窄，先照单页排" : void 0, M = ($, F) => () => {
    $(), F == null || F();
  }, L = ($) => t != null && t.toggleDocDark || e.spread || e.book ? /* @__PURE__ */ D("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
    e.spread ? /* @__PURE__ */ h(
      vn,
      {
        name: $ ? "双页" : void 0,
        note: R,
        className: "reader-react-hud-btn reader-react-hud-spread",
        "aria-pressed": e.spread.on && e.spread.available && !u ? "true" : "false",
        "aria-label": "双页",
        title: u ? "双页：换回上下滚，一行放两页（S）" : ik(e.spread),
        disabled: !e.spread.available,
        onClick: M(e.spread.onToggle, $),
        children: /* @__PURE__ */ h(Xu, { ...ve, "aria-hidden": !0 })
      }
    ) : null,
    e.book ? /* @__PURE__ */ h(
      vn,
      {
        name: $ ? "书本" : void 0,
        note: e.book.available ? void 0 : "对照已经是两栏",
        className: "reader-react-hud-btn reader-react-hud-book",
        "aria-pressed": u ? "true" : "false",
        "aria-label": "书本",
        title: e.book.available ? u ? "书本：开着，再点一下换回上下滚" : "书本：摊开的书，抓着页角翻" : "书本：对照已经是两栏，切到原文或译文再用",
        disabled: !e.book.available,
        onClick: M(e.book.onToggle, $),
        children: /* @__PURE__ */ h(Yu, { ...ve, "aria-hidden": !0 })
      }
    ) : null,
    t != null && t.toggleDocDark ? /* @__PURE__ */ h(
      vn,
      {
        name: $ ? "深色文档" : void 0,
        note: u ? "书本里还不能用" : void 0,
        className: "reader-react-hud-btn reader-react-hud-doc-dark",
        "aria-pressed": t.docDark ? "true" : "false",
        "aria-label": t.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
        title: u ? "深色文档：书本里还不能用" : t.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
        disabled: !!u,
        onClick: M(t.toggleDocDark, $),
        children: t.docDark ? /* @__PURE__ */ h(Ju, { ...ve, "aria-hidden": !0 }) : /* @__PURE__ */ h(Gu, { ...ve, "aria-hidden": !0 })
      }
    ) : null
  ] }) : null, x = /* @__PURE__ */ D("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
    /* @__PURE__ */ h(
      "button",
      {
        type: "button",
        className: "reader-react-hud-btn",
        "aria-label": "缩小",
        disabled: !f,
        onClick: () => u ? u.onZoom(-1) : s(Mn(a, -1)),
        children: /* @__PURE__ */ h(Fi, { ...ve, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ D(
      "button",
      {
        type: "button",
        className: "reader-react-hud-btn reader-react-hud-zoom-label",
        "aria-label": `${d}%，点击${b}`,
        title: b,
        onClick: () => u ? u.onZoomReset() : s(v),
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
        disabled: !m,
        onClick: () => u ? u.onZoom(1) : s(Mn(a, 1)),
        children: /* @__PURE__ */ h(Bi, { ...ve, "aria-hidden": !0 })
      }
    )
  ] });
  return /* @__PURE__ */ D("footer", { className: "reader-bottombar", ref: p, "data-reader-hud": "true", "data-fit": g, "data-reader-book-open": u ? "true" : void 0, children: [
    /* @__PURE__ */ D("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        Q0,
        {
          scope: e.bookmarkScope,
          currentPage: i,
          pageTo: u == null ? void 0 : u.pageTo,
          numPages: c,
          regions: t == null ? void 0 : t.regions
        }
      ) : null,
      g > 1 ? e.askSlot : null,
      e.leftSlot
    ] }),
    /* @__PURE__ */ D("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ D("div", { className: "reader-react-hud-group", "aria-label": "页码", children: [
        u ? /* @__PURE__ */ h(X, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: i <= 1 ? "合上书（←）" : "往前翻（←）", disabled: u.shut, onClick: () => u.onTurn(-1), children: /* @__PURE__ */ h($o, { ...ve, "aria-hidden": !0 }) }) : null,
        y ? /* @__PURE__ */ D(
          "form",
          {
            className: "reader-react-hud-page-form",
            onSubmit: ($) => {
              $.preventDefault(), T();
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
                  onChange: ($) => P($.target.value.replace(/[^\d]/g, "")),
                  onBlur: T,
                  onKeyDown: ($) => {
                    $.key === "Escape" && ($.preventDefault(), w(!1), P(`${i}`));
                  }
                }
              ),
              /* @__PURE__ */ D("span", { className: "reader-react-hud-page-suffix", children: [
                "/ ",
                c || "—"
              ] })
            ]
          }
        ) : /* @__PURE__ */ h(
          "button",
          {
            type: "button",
            className: "reader-react-hud-page reader-react-hud-page-btn",
            "aria-label": c > 0 ? `跳转页码，当前第 ${i} 页，共 ${c} 页` : "页码",
            title: c > 0 ? "点击输入页码跳转" : void 0,
            disabled: !l || c <= 0,
            onClick: () => {
              !l || c <= 0 || (P(`${i}`), w(!0));
            },
            children: c > 0 ? `${Math.min(i, c)}${u && u.pageTo > i ? `–${u.pageTo}` : ""} / ${c}` : "—"
          }
        ),
        u ? /* @__PURE__ */ h(X, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: u.shut ? "翻开（→）" : "往后翻（→）", disabled: !u.shut && u.pageTo >= c, onClick: () => u.onTurn(1), children: /* @__PURE__ */ h(Oi, { ...ve, "aria-hidden": !0 }) }) : null
      ] }),
      u == null ? void 0 : u.tray,
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      g < 1 ? L() : null,
      g < 2 ? x : null
    ] }),
    /* @__PURE__ */ D("div", { className: "reader-bottombar-end", children: [
      g ? /* @__PURE__ */ h(Io.Provider, { value: { part: "bar" }, children: e.toolsSlot }) : e.toolsSlot,
      g ? /* @__PURE__ */ h(ek, { children: ($) => /* @__PURE__ */ D(Ie, { children: [
        g > 1 ? x : null,
        L($),
        /* @__PURE__ */ h(Io.Provider, { value: { part: "more", close: $ }, children: e.toolsSlot }),
        /* @__PURE__ */ h(vn, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
          var F, U;
          $(), (U = (F = k.current) == null ? void 0 : F.querySelector("button")) == null || U.click();
        }, children: /* @__PURE__ */ h(Hi, { ...ve, "aria-hidden": !0 }) })
      ] }) }) : null,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", ref: k, children: /* @__PURE__ */ h(F0, {}) })
    ] })
  ] });
}
function di(e) {
  var t, n;
  return uc(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function lk(e) {
  const [t, n] = N(() => ({
    scope: e,
    panel: di(We(e))
  }));
  O(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: di(We(e))
    });
  }, [e]), O(() => {
    t.scope === e && Nt(t.scope, {
      assistantPanel: t.panel,
      // 旧的自由两栏布局已经没有写入者了，恢复时只当迁移来源读一次。
      splitLayout: null
    });
  }, [t, e]);
  const r = C((o) => {
    n((a) => ({
      scope: a.scope,
      panel: typeof o == "function" ? o(a.panel) : o
    }));
  }, []);
  return { panel: t.panel, scope: t.scope, setPanel: r };
}
const Ao = "download-toast";
function uk({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const a = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ D("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ D("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ h("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ h("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ h("div", { className: "download-toast-track", children: /* @__PURE__ */ h("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${a}%` } }) }),
    /* @__PURE__ */ h("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function dk(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: a = NaN,
    tone: s = "progress"
  } = e;
  if (!t) {
    Zr.dismiss(Ao);
    return;
  }
  Zr.custom(
    () => /* @__PURE__ */ h(uk, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: Ao, duration: 1 / 0 }
  );
}
function fk() {
  const e = C((t) => {
    t && (t.setState = dk, t.hide = () => Zr.dismiss(Ao));
  }, []);
  return /* @__PURE__ */ D(Ie, { children: [
    /* @__PURE__ */ h(Mu, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const fi = { itemId: null, origin: null };
function hk() {
  let e = fi;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? fi : { itemId: n, origin: r };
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
const hi = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, mk = [];
function pk({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ D("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ D(X, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ h(Ui, { ...ve, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ h("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function gk({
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
  const m = ((R = et()) == null ? void 0 : R.regions) ?? mk, v = W(() => vm(m, s), [m, s]), [b, p] = N(-1);
  O(() => p(-1), [s]);
  const k = I(null), g = I(null), y = I(n);
  y.current = n, O(() => {
    if (c) return;
    const M = (x) => {
      var A, $;
      const E = x.target;
      !E || (A = g.current) != null && A.contains(E) || ($ = E.closest) != null && $.call(E, ".reader-finder-toggles, [data-finder-toggle]") || y.current();
    }, L = (x) => {
      x.key === "Escape" && y.current();
    };
    return document.addEventListener("pointerdown", M, !0), document.addEventListener("keydown", L), () => {
      document.removeEventListener("pointerdown", M, !0), document.removeEventListener("keydown", L);
    };
  }, [c]);
  const w = I(null);
  O(() => {
    var M;
    e === "search" && ((M = k.current) == null || M.focus());
  }, [e, i]), O(() => {
    var M, L, x;
    e === "search" && b >= 0 && ((x = (L = (M = w.current) == null ? void 0 : M.querySelector('[aria-current="true"]')) == null ? void 0 : L.scrollIntoView) == null || x.call(L, { block: "nearest" }));
  }, [e, b]);
  const S = (M) => {
    const L = v[M];
    L && (p(M), r(L.itemId));
  }, P = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], T = P.includes(e) ? e : "search";
  return /* @__PURE__ */ D("aside", { ref: g, className: "reader-finder", "data-finder-tab": T, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${hi[T]}`, children: [
    /* @__PURE__ */ D("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: P.map((M) => /* @__PURE__ */ D(X, { className: "reader-finder-tab", role: "tab", "aria-selected": T === M, onClick: () => t(M), children: [
        hi[M],
        M === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, M)) }),
      /* @__PURE__ */ h(X, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(ft, { ...ve, "aria-hidden": !0 }) })
    ] }),
    T === "bookmarks" ? l : T === "visited" ? u : T === "issues" ? d : null,
    T !== "search" ? null : /* @__PURE__ */ D(Ie, { children: [
      /* @__PURE__ */ D("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          Oo,
          {
            ref: k,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (M) => a(M.target.value),
            onKeyDown: (M) => {
              Mc(M.nativeEvent) || (M.key === "Enter" ? (M.preventDefault(), S(km(b, v.length, M.shiftKey))) : M.key === "Escape" && (M.preventDefault(), c ? M.currentTarget.blur() : n())), M.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: v.length === 0 ? "没有找到" : `${b >= 0 ? `第 ${b + 1} / ` : ""}${v.length >= 200 ? "200+ 处，只列前 200 处" : `${v.length} 处`}${b < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: w, className: "reader-finder-list", children: v.map((M, L) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ D(X, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": L === b ? "true" : void 0, onClick: () => S(L), children: [
        /* @__PURE__ */ D("span", { className: "reader-finder-entry-text", children: [
          M.snippet.slice(0, M.at),
          /* @__PURE__ */ h("mark", { children: M.snippet.slice(M.at, M.at + M.length) }),
          M.snippet.slice(M.at + M.length)
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: M.page })
      ] }) }, M.itemId)) })
    ] })
  ] });
}
function Ol(e, t = []) {
  for (const n of e)
    t.push(n), Ol(n.children, t);
  return t;
}
const yk = 24, mn = 28, mi = 15;
function Fl(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
function bk(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((o) => ({
      id: o.id,
      title: o.title,
      page: o.page,
      depth: 1,
      children: Ol(o.children).map((a) => ({ id: a.id, title: a.title, page: a.page, depth: a.level - o.level + 1 }))
    }));
  const n = [];
  for (const r of t) {
    const o = { id: r.itemId, title: r.text, page: r.page, itemId: r.itemId }, a = n[n.length - 1];
    r.level > 1 && a ? a.children.push({ ...o, depth: 2 }) : n.push({ ...o, depth: 1, children: [] });
  }
  return n;
}
function wk(e, t) {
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
function vk(e, t) {
  const n = Fl(e) > yk, r = Math.max(1, Math.ceil(e.length / mn)), o = [];
  if (e.forEach((i, c) => {
    const l = i.id === t.chapterId;
    if (!(c % r !== 0 && !l) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : l ? "chapter" : "" }), !(n && !l)))
      for (const u of i.children)
        u.depth > 2 && !l || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= mn) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(mn / 2)), o.length - mn);
  return o.slice(s, s + mn);
}
function kk(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
const Sk = [];
function pi({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a }) {
  var L, x;
  const s = ((L = et()) == null ? void 0 : L.regions) ?? Sk, i = ((x = Tr()) == null ? void 0 : x.currentPage) ?? 1, c = W(() => bk(e, ym(s)), [e, s]), l = W(() => wk(c, i), [c, i]), u = W(() => vk(c, l), [c, l]), d = Fl(c), [f, m] = N(""), v = W(() => kk(c, f), [c, f]), [b, p] = N(() => /* @__PURE__ */ new Set()), k = I(null), g = I(!1), y = () => {
    l.chapterId && !b.has(l.chapterId) && p((E) => new Set(E).add(l.chapterId)), g.current = !0;
  };
  if (O(() => {
    (r || o) && y();
  }, [r, o]), $e(() => {
    var E, A, $;
    g.current && (g.current = !1, ($ = (A = (E = k.current) == null ? void 0 : E.querySelector('[aria-current="location"]')) == null ? void 0 : A.scrollIntoView) == null || $.call(A, { block: "center" }));
  }), !c.length) return null;
  const w = (E) => p((A) => {
    const $ = new Set(A);
    return $.has(E) ? $.delete(E) : $.add(E), $;
  }), S = (E, A) => {
    p(($) => $.has(A) ? $ : new Set($).add(A)), E.itemId ? n(E.itemId) : E.page !== null && t(E.page);
  }, P = !!f.trim(), T = (E, A) => /* @__PURE__ */ D(
    X,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(E.depth, 3),
      "aria-current": E.id === l.nodeId ? "location" : void 0,
      disabled: !E.itemId && E.page === null,
      title: E.page === null ? "这条书签没有指到页" : `${E.title}（第 ${E.page} 页）`,
      onClick: () => S(E, A),
      children: [
        /* @__PURE__ */ h("span", { className: "reader-toc-title", children: E.title }),
        E.page !== null ? /* @__PURE__ */ D("span", { className: "reader-toc-page", children: [
          "p.",
          E.page
        ] }) : null
      ]
    }
  ), R = r ? "取消固定" : "固定在左边", M = /* @__PURE__ */ D(Ie, { children: [
    /* @__PURE__ */ D("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ h(X, { className: "reader-toc-pin", "aria-label": R, title: R, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ h(Zu, { ...Re, "aria-hidden": !0 }) : /* @__PURE__ */ h(Qu, { ...Re, "aria-hidden": !0 }) })
    ] }),
    d > mi ? /* @__PURE__ */ D("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(Ui, { ...Re, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        Oo,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: f,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (E) => m(E.target.value),
          onKeyDown: (E) => {
            E.stopPropagation(), E.key === "Escape" && (f ? m("") : (E.currentTarget.blur(), r && !o && (a == null || a(!1))));
          }
        }
      ),
      f ? /* @__PURE__ */ h(X, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => m(""), children: /* @__PURE__ */ h(ft, { ...yr, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: k, children: v.length ? v.map((E) => {
      const A = P || b.has(E.id);
      return /* @__PURE__ */ D("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ D("div", { className: "reader-toc-chapter-row", children: [
          E.children.length ? /* @__PURE__ */ h(
            X,
            {
              className: "reader-toc-caret",
              "aria-expanded": A,
              "aria-label": `${A ? "收起" : "展开"}「${E.title}」`,
              onClick: () => w(E.id),
              children: A ? /* @__PURE__ */ h(Qr, { ...sr, "aria-hidden": !0 }) : /* @__PURE__ */ h(ed, { ...sr, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          T(E, E.id)
        ] }),
        A ? E.children.map(($) => /* @__PURE__ */ h("div", { children: T($, E.id) }, $.id)) : null
      ] }, E.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h("nav", { className: "reader-toc-dock", "aria-label": "目录", children: M }) : /* @__PURE__ */ D(
    "nav",
    {
      className: "reader-toc-minimap",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : y,
      onKeyDown: (E) => {
        r && E.key === "Escape" && (a == null || a(!1));
      },
      onFocus: (E) => {
        !r && !E.currentTarget.contains(E.relatedTarget) && y();
      },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${d} 条（移上去或按 Tab 展开）`, children: u.map((E) => /* @__PURE__ */ h("span", { className: "reader-toc-bar", "data-kind": E.kind, "data-state": E.state || void 0, "aria-hidden": !0 }, E.id)) }),
        /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": d <= mi ? "true" : void 0, children: M })
      ]
    }
  );
}
const Tk = 0.06, Ek = 600;
function xk(e, t, n) {
  return t > 0 && e + t * Tk < n;
}
function Pk(e, t) {
  const [n, r] = N(!1), o = I(0);
  return $e(() => {
    const a = e.current, s = a == null ? void 0 : a.parentElement;
    if (!a || !s) return;
    const i = () => {
      const l = s.getBoundingClientRect();
      if (a.hasAttribute("data-tight") || (o.current = l.right - a.getBoundingClientRect().left), s.querySelector(":scope > .reader-book")) {
        r(l.width <= Ek);
        return;
      }
      const u = [...s.querySelectorAll(kr())].slice(-3).map((f) => f.getBoundingClientRect()), d = Math.max(...u.map((f) => f.right));
      u.length && r(xk(l.right - d, u[0].width, o.current));
    };
    if (i(), typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(i);
    c.observe(s);
    for (const l of s.querySelectorAll(`.${Ho}, .${Bt}`)) c.observe(l);
    return () => c.disconnect();
  }, [e, t]), n;
}
const Mk = 300;
function Rk({ active: e }) {
  const t = et(), n = I(null), r = Pk(n, [t == null ? void 0 : t.userZoom, t == null ? void 0 : t.spread, t == null ? void 0 : t.mountSource, t == null ? void 0 : t.mountTranslated, t == null ? void 0 : t.shellWidth, !!(t != null && t.toggleDocDark)].join()), [o, a] = N(!1), s = I(void 0), i = I(!1), c = r && !o;
  return O(() => {
    if (!r || !o) return;
    const d = () => a(!1), f = (v) => {
      var b;
      (b = n.current) != null && b.contains(v.target) || d();
    }, m = (v) => {
      v.key === "Escape" && d();
    };
    return document.addEventListener("pointerdown", f, !0), document.addEventListener("keydown", m), () => {
      clearTimeout(s.current), document.removeEventListener("pointerdown", f, !0), document.removeEventListener("keydown", m);
    };
  }, [r, o]), /* @__PURE__ */ D(
    "div",
    {
      ref: n,
      className: "reader-side-rail",
      role: "toolbar",
      "aria-orientation": "vertical",
      "aria-label": "面板和下载",
      "data-tight": r ? "true" : void 0,
      "data-folded": c ? "true" : void 0,
      onPointerDown: (d) => {
        i.current = d.pointerType !== "mouse";
      },
      onPointerEnter: r ? (d) => {
        d.pointerType === "mouse" && (clearTimeout(s.current), a(!0));
      } : void 0,
      onPointerLeave: r ? (d) => {
        d.pointerType === "mouse" && (clearTimeout(s.current), s.current = setTimeout(() => {
          var f;
          (f = n.current) != null && f.querySelector("details[open], .reader-bar-tools-popup") || a(!1);
        }, Mk));
      } : void 0,
      onClick: (d) => {
        i.current && o && d.target.closest("button:not([aria-expanded])") && a(!1);
      },
      children: [
        c ? /* @__PURE__ */ h(X, { className: "reader-side-rail-grip", "aria-label": "面板和下载", title: "面板和下载", "aria-expanded": !1, onClick: () => a(!0), children: /* @__PURE__ */ h($o, { ...ve, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ D("div", { className: "reader-side-rail-body", children: [
          /* @__PURE__ */ h(rr, { place: "side", active: e }),
          /* @__PURE__ */ h("span", { className: "reader-side-rail-sep", "aria-hidden": !0 }),
          /* @__PURE__ */ h(K0, {})
        ] })
      ]
    }
  );
}
function Ik(e) {
  const [t, n] = N([]);
  return O(() => {
    n((s) => s.length ? [] : s);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = Ge().loadIssues;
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
function Ak(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const Nk = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, _k = ["failed", "content", "layout"];
function Lk(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Ck(e, t, n) {
  const r = Ik(e), [o, a] = N(-1);
  O(() => a(-1), [r]);
  const s = C((c) => {
    const l = r[c];
    !l || !n || (a(c), n(l.readerItemId));
  }, [r, n]), i = I({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, O(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || Lk(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: m } = i.current, v = Ak(u, d, f, l.shiftKey);
      v < 0 || (l.preventDefault(), m(v));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: s };
}
function $k(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function Dk(e) {
  var r, o;
  if (e.shiftKey || $k(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${rc}`)) && !In(t)) return null;
  const n = Number((o = (r = aa(e).target) == null ? void 0 : r.closest(`[${Ce}]`)) == null ? void 0 : o.getAttribute(Ce)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function Ok({
  menu: e,
  onClose: t,
  actions: n,
  sections: r
}) {
  const o = I(null);
  if (O(() => {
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
  }, [e, t]), $e(() => {
    const c = o.current;
    if (!c) return;
    const l = c.getBoundingClientRect().right - (globalThis.innerWidth - 8);
    l > 0 && (c.style.left = `${Math.max(8, c.offsetLeft - l)}px`);
  }, [e]), !e) return null;
  const a = 380, s = Math.max(8, Math.min(e.x, (globalThis.innerWidth || a) - a - 8)), i = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (n.length ? 40 : 0)));
  return /* @__PURE__ */ D("div", { ref: o, className: "reader-ink-menu", style: { left: s, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ h("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((c) => /* @__PURE__ */ D(
      X,
      {
        className: "reader-ink-menu-action",
        role: "menuitem",
        title: c.disabled ?? c.hint,
        disabled: !!c.disabled,
        onClick: () => {
          c.onSelect(), t();
        },
        children: [
          c.label,
          c.hint ? /* @__PURE__ */ h("kbd", { children: c.hint }) : null
        ]
      },
      c.key
    )) }) : null,
    r.map((c) => /* @__PURE__ */ h(hr, { children: c.render({ page: e.page, close: t }) }, c.id))
  ] });
}
function Fk({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ h("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ D("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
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
const Bl = "retainpdf:reader:doc-theme:v1", gi = "data-reader-doc";
function zl() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Bk(e = zl()) {
  try {
    return (e == null ? void 0 : e.getItem(Bl)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function zk(e, t = zl()) {
  try {
    t == null || t.setItem(Bl, e);
  } catch {
  }
}
function yi(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(gi, "dark") : t.removeAttribute(gi));
}
function Hk() {
  const [e, t] = N(() => Bk());
  O(() => {
    yi(e);
  }, [e]), O(() => () => yi("light"), []);
  const n = C(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return zk(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function Uk({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = Pa(e, t);
  return a.length ? /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-bookmark-list", children: a.map((i) => /* @__PURE__ */ D("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ D(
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
    /* @__PURE__ */ h(X, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => s(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ h("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function jk({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ D("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    _k.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ D("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ D("h4", { children: [
          Nk[o],
          /* @__PURE__ */ h("span", { children: a.length })
        ] }),
        /* @__PURE__ */ h("ol", { children: a.map(({ issue: s, index: i }) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ D(X, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ h("span", { className: "reader-issues-title", children: s.title }),
          /* @__PURE__ */ D("span", { className: "reader-issues-page", children: [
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
function Wk(e, t) {
  let n = "";
  const r = (o) => {
    for (const a of o)
      a.page != null && a.page <= t && (n = a.title), r(a.children);
  };
  return r(e), n;
}
function Kk(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function qk({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ D("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((a) => {
      const s = Wk(t, a.page);
      return /* @__PURE__ */ h("li", { className: a.page === n ? "is-current" : "", children: /* @__PURE__ */ D(
        X,
        {
          className: "reader-finder-entry reader-visited-entry",
          "data-reader-peek": "",
          "aria-current": a.page === n ? "location" : void 0,
          onClick: () => r(a),
          children: [
            /* @__PURE__ */ D("span", { className: "reader-finder-entry-text", children: [
              s || `第 ${a.page} 页`,
              /* @__PURE__ */ D("span", { className: "reader-visited-meta", children: [
                a.source === "跳走前" ? "跳走前在读" : `从${a.source}`,
                " · ",
                Kk(a.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: a.page })
          ]
        }
      ) }, `${a.page}:${a.at}`);
    }) })
  ] });
}
function Vk({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: a, setFinder: s, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: m } = e, v = et(), b = Tr(), p = (b == null ? void 0 : b.currentPage) ?? 1, k = n.issues.length;
  return /* @__PURE__ */ h(Ie, { children: a ? /* @__PURE__ */ h(
    gk,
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
      bookmarkPane: t ? /* @__PURE__ */ h(
        Uk,
        {
          scope: t,
          regions: v == null ? void 0 : v.regions,
          currentPage: p,
          numPages: (b == null ? void 0 : b.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        qk,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: p,
          onVisit: (g) => {
            r.mark("去过"), r.restore(g);
          }
        }
      ) : void 0,
      issuesPane: k ? /* @__PURE__ */ h(jk, { nav: n }) : void 0,
      issueCount: k
    }
  ) : null });
}
function Xk({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ h(Ie, { children: n ? /* @__PURE__ */ h(
    zw,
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
function Yk(e) {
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
const Jk = 720;
function Gk(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= Jk;
}
function Zk(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function Qk(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = N(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = Yk({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = _h({
    hasOverlayContent: s,
    connection: e.liveTranslation.connection,
    showSource: i.showSource,
    liveTranslationVisible: o,
    assistantOpen: t
  }), l = i.sourceViewOnly, u = i.visibleMode;
  O(() => {
    a(!1);
  }, [e.viewStateKey]), O(() => {
    e.session.jobTerminal && a(!1);
  }, [e.session.jobTerminal]);
  const d = I(null);
  return O(() => {
    d.current !== e.viewStateKey && $h({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function eS(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = Lh(e.liveTranslation), i = C(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [c, l] = N(null);
  O(() => {
    a === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = c !== e.viewStateKey && Dh({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: a
  }), d = W(() => r.sourcePaneToggle ? /* @__PURE__ */ h(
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
function tS() {
  const [e] = N(Ng), t = Hg(e), n = Dg(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function nS(e, t, n) {
  const r = I(e);
  O(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function rS(e, t, {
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
  panelHost: v = null,
  goToPage: b
}) {
  const { session: p, panes: k } = e, g = I(e.currentPage);
  g.current = e.currentPage;
  const y = C(() => g.current, []), w = W(() => ({
    documentId: p.documentId || "",
    jobId: p.jobId,
    title: p.title || "",
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: p.regions,
    metadata: p.readerMetadata,
    bookmarks: r,
    pageCount: k.hudNumPages || 0,
    resetKey: e.viewStateKey,
    hoveredItemId: () => o.get().itemId,
    goToPage: b ?? e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: a,
    closePanel: s,
    openPanel: i,
    panelHost: v,
    visibleMode: c,
    setWorkspace: l,
    jumpToBlock: u,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: d,
    editBlock: f,
    currentPage: y,
    translatedPane: m
  }), [
    p.documentId,
    p.jobId,
    p.title,
    n,
    p.regions,
    p.readerMetadata,
    r,
    k.hudNumPages,
    e.viewStateKey,
    o,
    e.goToPage,
    b,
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
    v,
    m
  ]), { contributionStore: S, contributions: P, reserveRight: T } = t, R = W(() => _g(P), [P]), M = W(() => Og(P), [P]), L = W(() => $g(P), [P]), x = W(() => Lg(P), [P]), E = Cg(P);
  return { readerApi: w, contributionStore: S, contributions: P, pageLayers: R, compareVersion: M, textMarks: L, menuSections: x, pointerTakenId: E, reserveRight: T };
}
function oS() {
  try {
    return Ge().translationEdit ?? null;
  } catch {
    return null;
  }
}
const aS = "这本书正在处理（翻译或排版），处理完才能改。", sS = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function iS({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = oS(), s = `${e || ""}`.trim(), i = !!(a && s && r), c = Em(s), l = !t || Pn(t), u = Am(n), [d, f] = N(""), [m, v] = N(null), [b, p] = N(() => /* @__PURE__ */ new Map()), [k, g] = N(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [y, w] = N(() => /* @__PURE__ */ new Map()), [S, P] = N({ phase: "idle" }), T = I({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  O(() => {
    v(null), T.drafts.clear(), T.generation.current = null, w(/* @__PURE__ */ new Map()), P({ phase: "idle" });
  }, [s]), O(() => {
    if (f(""), !i || c || !a) return;
    let F = !1;
    return a.resolveOwnerJobId(s).then((U) => {
      F || f(`${U || s}`.trim() || s);
    }).catch(() => {
      F || f(s);
    }), () => {
      F = !0;
    };
  }, [i, c, a, s]), O(() => {
    if (p(/* @__PURE__ */ new Map()), !a || !d || !u || !l) return;
    let F = !1;
    return a.fetchRevisions(d).then((U) => {
      F || p(Nm(U, u));
    }).catch(() => {
    }), () => {
      F = !0;
    };
  }, [a, d, u, l]);
  const R = S.phase === "running" && S.seenActive;
  O(() => {
    if (S.phase === "running") {
      if (!l) {
        R || P({ phase: "running", seenActive: !0 });
        return;
      }
      R && P(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [S.phase, R, l, t]);
  const M = W(() => {
    const F = new Map(b);
    if (k.renderedAt === u)
      for (const [U, ne] of k.edits) F.set(U, ne);
    return F;
  }, [b, k, u]), L = C((F) => {
    const U = `${F || ""}`.trim();
    U && v({ itemId: U, page: xm(U) });
  }, []), x = C(() => v(null), []), E = C((F, U) => {
    g((ne) => {
      const Z = new Map(ne.renderedAt === u ? ne.edits : []);
      return Z.set(F, U), { renderedAt: u, edits: Z };
    }), w((ne) => new Map(ne).set(F, (ne.get(F) || 0) + 1));
  }, [u]), A = C(async () => {
    if (!(!a || !s || S.phase === "submitting" || S.phase === "running")) {
      P({ phase: "submitting" });
      try {
        await a.rerender(s), P({ phase: "running", seenActive: !1 }), await o();
      } catch (F) {
        P({ phase: "failed", message: (F == null ? void 0 : F.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, S.phase, o]), $ = c ? sS : !l || S.phase === "running" || S.phase === "submitting" ? aS : "";
  return W(() => ({
    available: i,
    blockedReason: $,
    port: a,
    ownerJobId: d,
    target: m,
    select: L,
    close: x,
    memory: T,
    pendingEdits: M,
    savedCounts: y,
    markSaved: E,
    rerender: S,
    startRerender: A
  }), [i, $, a, d, m, L, x, T, M, y, E, S, A]);
}
function cS(e, t) {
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
function lS(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = iS({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, c = r.regions, l = a.memory.drafts, u = C((f, m) => {
    Tc(c, f) && (t === "source" && i("compare"), m != null && m.trim() && l.set(f, m), s(f));
  }, [c, s, t, i, l]);
  cS(a.available ? u : null, n);
  const d = W(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [m, v] of a.savedCounts) f.set(m, (f.get(m) || 0) + v);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
const uS = "reader-finder-input";
function dS(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function fS(e, t = typeof window > "u" ? null : window) {
  O(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!dS(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(uS) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const Hl = "retainpdf.reader.sidebar.v1", hS = ["search", "bookmarks", "visited", "issues"], mS = 900;
function pS() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Hl)) || "{}");
    return { tab: hS.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function gS(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Hl, JSON.stringify(e));
  } catch {
  }
}
function yS() {
  const e = `(min-width: ${mS}px)`, [t, n] = N(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function bS(e, t) {
  const [n] = N(pS), [r, o] = N(null), [a, s] = N(n.tab), c = yS(), l = C((P) => {
    o(P), P && s(P);
  }, []);
  O(() => {
    gS({ tab: r || a });
  }, [r, a]);
  const u = C(() => o((P) => P ? null : a), [a]), d = C((P) => {
    o((T) => T === P ? null : P), s(P);
  }, []), [f, m] = N(""), [v, b] = N("");
  O(() => {
    const P = f.replace(/\s+/gu, " ").trim(), T = window.setTimeout(() => b(P), P ? 150 : 0);
    return () => window.clearTimeout(T);
  }, [f]);
  const [p, k] = N(0), g = C(() => {
    l("search"), k((P) => P + 1);
  }, [l]);
  fS(g);
  const y = C(() => {
    c || o(null);
  }, [c]), w = C((P) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: P }), y();
  }, [e.jumpToAnchor, y, t]), S = C((P) => {
    t == null || t("书签"), e.goToPage(P), y();
  }, [e.goToPage, y, t]);
  return {
    finder: r,
    setFinder: l,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: c,
    findQuery: f,
    setFindQuery: m,
    findTerm: v,
    findFocus: p,
    jumpFromFinder: w,
    jumpToPageFromFinder: S
  };
}
const wS = 1500, vS = 30, kS = 450, bi = { back: [], forward: [], visited: [] };
function Ul(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, vS);
}
function SS(e, t, n) {
  const r = Ul(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function TS(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: a, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: a }
  };
}
function ES(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function xS({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = N(bi), a = I({ shellEl: e, pane: t, history: r });
  a.current = { shellEl: e, pane: t, history: r };
  const s = I(0), i = I(0), c = I(null);
  O(() => {
    o(bi), s.current = 0;
  }, [n]), O(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = C(() => Jt(a.current.shellEl, a.current.pane), []), u = C((b) => _t(a.current.shellEl, b, "auto", a.current.pane), []), d = C((b) => {
    if (i.current) return;
    const p = l();
    if (!p) return;
    const k = Date.now(), g = k - s.current < wS;
    s.current = k, o((y) => SS(y, { ...p, at: k, source: "跳走前" }, g)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const y = l();
      y && !i.current && o((w) => ({ ...w, visited: Ul(w.visited, { ...y, at: Date.now(), source: b }) }));
    }, kS);
  }, [l]), f = C((b, p) => (...k) => {
    d(b), p(...k);
  }, [d]), m = C((b) => {
    const p = l();
    if (!p) return !1;
    const k = TS(a.current.history, { ...p, at: Date.now(), source: "跳走前" }, b);
    return !k || !u(k.to) ? !1 : (s.current = 0, o(k.history), !0);
  }, [l, u]);
  O(() => {
    const b = (p) => {
      !p.altKey || p.metaKey || p.ctrlKey || p.shiftKey || p.defaultPrevented || p.key !== "ArrowLeft" && p.key !== "ArrowRight" || ES(p.target) || m(p.key === "ArrowLeft" ? "back" : "forward") && p.preventDefault();
    };
    return window.addEventListener("keydown", b), () => window.removeEventListener("keydown", b);
  }, [m]);
  const v = C(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: m, here: l, restore: u, pause: v };
}
const PS = 250, MS = 6, RS = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function IS(e) {
  const [t, n] = N(null), r = I(e);
  return r.current = e, O(() => {
    let o = null, a = null, s = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), a = null, !s) return;
      const { from: p, release: k } = s;
      s = null;
      let g = 0;
      const y = () => {
        if (!r.current.restore(p) && g < 6) {
          g += 1, requestAnimationFrame(y);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(p), k();
        });
      };
      y(), n(null), i = !0, c != null && window.clearTimeout(c), c = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (p) => {
      var g, y;
      if (p.button !== 0 || p.pointerType === "touch" || p.metaKey || p.ctrlKey || p.shiftKey || p.altKey) return;
      const k = (y = (g = p.target) == null ? void 0 : g.closest) == null ? void 0 : y.call(g, RS);
      k && (k.classList.contains("reader-xref") && p.preventDefault(), a = { x: p.clientX, y: p.clientY, target: k }, l(), o = window.setTimeout(() => {
        var P, T;
        o = null;
        const w = r.current.here();
        if (!a || !w) return;
        const S = r.current.pause();
        s = { from: w, release: S }, n(w.page), (T = (P = window.getSelection) == null ? void 0 : P.call(window)) == null || T.removeAllRanges(), a.target.click();
      }, PS));
    }, f = (p) => {
      !a || s || Math.hypot(p.clientX - a.x, p.clientY - a.y) > MS && (l(), a = null);
    }, m = () => {
      s ? u() : (l(), a = null);
    }, v = (p) => {
      i && (i = !1, p.preventDefault(), p.stopPropagation());
    }, b = (p) => {
      p.key === "Escape" && s && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", m, !0), window.addEventListener("pointercancel", m, !0), window.addEventListener("blur", m), window.addEventListener("click", v, !0), window.addEventListener("keydown", b, !0), () => {
      l(), c != null && window.clearTimeout(c), s == null || s.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", m, !0), window.removeEventListener("pointercancel", m, !0), window.removeEventListener("blur", m), window.removeEventListener("click", v, !0), window.removeEventListener("keydown", b, !0);
    };
  }, []), { peekingFrom: t };
}
function AS({ page: e }) {
  return e ? /* @__PURE__ */ D("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function NS(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : ic(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function _S(e, t) {
  return t === null || e !== t;
}
function LS(e, t) {
  const { boot: n } = e, r = I(null), o = I(null);
  O(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = We(e.viewStateKey), s = NS({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: Yt()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      _S(e.mode, o.current) && (o.current = null, Nt(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const CS = [];
function $S(e) {
  const { sessionFiles: t } = e, [n, r] = N({}), o = I({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = C((p, k) => {
    r((g) => ({ ...g, [k]: { url: o.current[k], nodes: p } }));
  }, []), s = W(() => {
    const p = n.source;
    if (p && p.url === t.sourceUrl && p.nodes.length) return p.nodes;
    const k = n.translated;
    return k && k.url === t.translatedUrl && k.nodes.length ? k.nodes : CS;
  }, [n, t.sourceUrl, t.translatedUrl]), i = I({}), [c, l] = N(0), u = C((p, k) => {
    i.current[k] = { url: o.current[k], pdf: p }, l((g) => g + 1);
  }, []), [d, f] = N(null), m = C((p) => f(p), []), v = C(() => f(null), []);
  O(() => f(null), [e.viewStateKey]);
  const b = W(() => {
    const p = (k, g) => {
      const y = i.current[k];
      return y && y.url === g ? y.pdf : null;
    };
    return { source: p("source", t.sourceUrl), translated: p("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: m, closeZoom: v, zoomDocuments: b };
}
const jl = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], Ma = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], nE = (e) => {
  var t;
  return ((t = jl.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, rE = (e) => {
  var t;
  return ((t = Ma.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, DS = jo.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ D(Ie, { children: [
    /* @__PURE__ */ h("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), wi = jl.map(({ key: e, label: t }) => ({ value: e, label: t })), vi = Ma.map(({ key: e, label: t }) => ({ value: e, label: t }));
function OS({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
  const [a, s] = N(!1), i = I(null);
  return O(() => {
    if (!a) return;
    const c = (u) => {
      var d;
      u.target instanceof Node && ((d = i.current) != null && d.contains(u.target)) || s(!1);
    }, l = (u) => {
      u.key === "Escape" && (u.preventDefault(), u.stopImmediatePropagation(), s(!1));
    };
    return document.addEventListener("pointerdown", c, !0), window.addEventListener("keydown", l, !0), () => {
      document.removeEventListener("pointerdown", c, !0), window.removeEventListener("keydown", l, !0);
    };
  }, [a]), /* @__PURE__ */ D("div", { ref: i, className: "reader-book-paper", children: [
    /* @__PURE__ */ h(X, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": a, "aria-pressed": a, onClick: () => s((c) => !c), children: /* @__PURE__ */ h(td, { ...ve, "aria-hidden": !0 }) }),
    a ? /* @__PURE__ */ D("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ h(Ir, { label: "纸", value: e, options: DS, columns: jo.length, onChange: t }),
      /* @__PURE__ */ D("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ h(Ir, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: wi, columns: wi.length, onChange: (c) => o({ window: c }) }),
        /* @__PURE__ */ h(Ir, { label: "灯", value: r ? n.lamp : "", options: vi, columns: vi.length, onChange: (c) => o({ lamp: c }) })
      ] })
    ] }) : null
  ] });
}
function Wl() {
  const e = Go();
  return W(() => {
    var n, r, o;
    const t = e.flatMap(({ contribution: a }) => a.book ?? []);
    return {
      ink: ((n = t.find((a) => a.ink)) == null ? void 0 : n.ink) ?? null,
      marker: ((r = t.find((a) => a.marker)) == null ? void 0 : r.marker) ?? null,
      notes: ((o = t.find((a) => a.notes)) == null ? void 0 : o.notes) ?? null,
      paint: (a, s) => t.flatMap((i) => {
        var c;
        return [...((c = i.paint) == null ? void 0 : c.call(i, a, s)) ?? []];
      })
    };
  }, [e]);
}
const FS = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function BS({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: a, light: s, onLight: i, paper: c, onPaper: l, shut: u, onShut: d }) {
  const { ink: f, notes: m } = Wl();
  return f ? /* @__PURE__ */ D("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ h(cl, { ink: f, titles: FS }),
    t || !m ? null : /* @__PURE__ */ h(X, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => a(!o), children: /* @__PURE__ */ h(Lo, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(X, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ h(Di, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(X, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ h(nd, { ...ve, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ h(X, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ h(rd, { ...ve, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(OS, { paper: c, onPaper: l, light: s, lit: n, onLight: i }),
    /* @__PURE__ */ h(X, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ h(od, { ...ve, "aria-hidden": !0 }) })
  ] }) : null;
}
const zS = 120, ki = 12, HS = [
  ".reader-workspace-start",
  ".reader-workspace-tabs",
  ".reader-side-rail",
  ".reader-book-tray",
  ".reader-bottombar",
  ".reader-bottombar-start",
  ".reader-bottombar-center",
  ".reader-bottombar-end"
].join(", ");
function Gn(e, t, n) {
  let r = 0;
  for (let o = 0; o < e.length; o++) {
    const [a, s] = e[o], [i, c] = e[(o + 1) % e.length], l = Math.sign((i - a) * (n - s) - (c - s) * (t - a));
    if (l && r && l !== r) return !1;
    r || (r = l);
  }
  return r !== 0;
}
function US(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > ki && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > ki) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, a = e.top + (e.bottom - e.top) * r / 8;
    if (Gn(t, o, e.top) || Gn(t, o, e.bottom) || Gn(t, e.left, a) || Gn(t, e.right, a)) return !0;
  }
  return !1;
}
function jS(e, t, n) {
  const r = () => e.querySelectorAll(HS);
  let o;
  const a = () => {
    o = void 0;
    const s = n();
    if (!s) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, US(f, s.book, s.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(a, zS));
    },
    stop: () => {
      clearTimeout(o);
      for (const s of r()) s.removeAttribute("data-over");
    }
  };
}
const WS = 5, Wr = [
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
], Si = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };
function KS({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: a, sheet: s, onSheet: i, onFrame: c }) {
  const l = I(null), u = I(null), d = s ? "pad" : Pr(t);
  O(() => {
    const w = () => {
      var P, T;
      const S = new Map((((P = e.current) == null ? void 0 : P.desk.spots()) ?? []).map((R) => [R.key, R]));
      for (const R of ((T = l.current) == null ? void 0 : T.querySelectorAll("[data-desk]")) ?? []) {
        const M = S.get(R.dataset.desk ?? "");
        if (R.hidden = !M, !M) continue;
        const L = `translate(${(M.x - M.w / 2).toFixed(1)}px, ${(M.y - M.h / 2).toFixed(1)}px) rotate(${M.turn.toFixed(3)}rad)`;
        R.style.transform !== L && Object.assign(R.style, { transform: L, width: `${M.w.toFixed(1)}px`, height: `${M.h.toFixed(1)}px` });
      }
    };
    return w(), c(w);
  }, [c, e, a]), O(() => {
    var w;
    return (w = e.current) == null ? void 0 : w.desk.lay(a);
  }, [e, a]), O(() => {
    var w, S;
    (w = e.current) == null || w.desk.hold(d), (t == null ? void 0 : t.tool) === "pen" && d !== t.color && ((S = e.current) != null && S.desk.on) && t.setColor("danger");
  }, [e, d, t]), O(() => {
    const w = () => {
      var L;
      const P = l.current;
      if (!P) return;
      const [T, R, M] = bo("var(--bg)", P);
      (L = e.current) == null || L.desk.dress(Object.fromEntries(xr.map((x) => [x, bo(`var(--${x})`, P)])), T + R + M < 300);
    };
    w();
    const S = new MutationObserver(w);
    return S.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), () => S.disconnect();
  }, [e]);
  const f = (w) => {
    if (w === "lamp" || w === "shade") {
      o();
      return;
    }
    if (w === "pad") {
      i(!s);
      return;
    }
    i(!1), t && sl(t, w === "cup" ? null : w);
  }, m = (w) => {
    const S = l.current.getBoundingClientRect();
    return [w.clientX - S.left, w.clientY - S.top];
  }, v = (w) => (S) => {
    var L;
    const P = (L = e.current) == null ? void 0 : L.desk;
    if (S.button > 0 || !P) return;
    S.currentTarget.setPointerCapture(S.pointerId);
    const [T, R] = m(S), M = P.footOf(w);
    u.current = { thing: w, x: T, y: R, dx: M[0] - T, dy: M[1] - R, moved: !1 };
  }, b = (w) => {
    var R, M, L;
    const S = u.current, [P, T] = m(w);
    if (!S || !w.buttons) {
      const x = g(w.currentTarget.dataset.desk ?? "", [P, T]);
      w.currentTarget.title = y(x), (R = e.current) == null || R.desk.hover(x);
      return;
    }
    !S.moved && Math.hypot(P - S.x, T - S.y) < WS || (S.moved = !0, (M = l.current) == null || M.setAttribute("data-dragging", "true"), (L = e.current) == null || L.desk.drag(S.thing, P + S.dx, T + S.dy));
  }, p = () => {
    var w, S, P;
    (w = l.current) == null || w.removeAttribute("data-dragging"), (S = u.current) != null && S.moved && ((P = e.current) == null || P.desk.settle(u.current.thing));
  }, k = (w) => () => {
    const S = u.current;
    u.current = null, S != null && S.moved || f(S ? g(w, [S.x, S.y]) : w);
  }, g = (w, [S, P]) => {
    var T, R;
    return ((T = Wr.find((M) => M.key === w)) == null ? void 0 : T.thing) === "cup" ? ((R = e.current) == null ? void 0 : R.desk.penAt(S, P)) ?? w : w;
  }, y = (w) => {
    var S;
    return w === "lamp" || w === "shade" ? `${n ? Si[r][1] : Si[r][0]}（按住能挪）` : d && (w === d || w === "cup") ? "放回去（Esc）" : ((S = Wr.find((P) => P.key === w)) == null ? void 0 : S.title) ?? "";
  };
  return /* @__PURE__ */ h("div", { ref: l, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: Wr.filter(({ thing: w }) => w === "pad" ? a : t || w === "lamp").map(({ key: w, thing: S, label: P }) => {
    var R;
    const T = S === "lamp";
    return /* @__PURE__ */ h(
      X,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": w,
        "aria-label": w === "lamp" ? (R = Ma.find((M) => M.key === r)) == null ? void 0 : R.label : P || void 0,
        "aria-hidden": P ? void 0 : !0,
        tabIndex: P ? void 0 : -1,
        "aria-pressed": T ? n : w === "cup" ? void 0 : d === w,
        title: y(w),
        onPointerDown: v(S),
        onPointerMove: b,
        onPointerUp: p,
        onPointerCancel: p,
        onPointerLeave: () => {
          var M;
          return (M = e.current) == null ? void 0 : M.desk.hover(null);
        },
        onClick: k(w)
      },
      w
    );
  }) });
}
function qS({ stage: e, onFrame: t }) {
  var u;
  const n = (u = et()) == null ? void 0 : u.regions, [r, o] = N(null);
  if (O(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [a, s, i, c] = r.line, l = Dl(n, r.page);
  return /* @__PURE__ */ D("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ h("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - a, c - s), transform: `translate(${a}px, ${s}px) rotate(${Math.atan2(a - i, c - s)}rad)` } }),
    /* @__PURE__ */ D("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ h("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      l ? /* @__PURE__ */ h("span", { children: l }) : null
    ] })
  ] });
}
function VS({ stage: e, bookmarks: t, onFrame: n }) {
  const r = I(null), o = t.map(({ page: s }) => s).join();
  O(() => {
    var s;
    (s = e.current) == null || s.setFlags(o ? o.split(",").map(Number) : []);
  }, [e, o]), O(() => {
    const s = () => {
      var i, c;
      for (const l of ((i = r.current) == null ? void 0 : i.querySelectorAll("[data-flag]")) ?? []) {
        const u = (c = e.current) == null ? void 0 : c.flagBox(l.dataset.flag);
        if (l.hidden = !u, !u) continue;
        const d = `translate(${(u.l - 3).toFixed(1)}px, ${(u.t - 3).toFixed(1)}px)`;
        l.style.transform !== d && Object.assign(l.style, { transform: d, width: `${(u.r - u.l + 6).toFixed(1)}px`, height: `${Math.max(0, u.b - u.t + 3).toFixed(1)}px` });
      }
    };
    return s(), n(s);
  }, [e, n, o]);
  const a = (s) => () => {
    var i;
    return (i = e.current) == null ? void 0 : i.raiseFlag(s);
  };
  return /* @__PURE__ */ h("div", { ref: r, className: "reader-book-desk", role: "group", "aria-label": "书签", children: t.map(({ page: s, label: i }) => {
    const c = `b${s}`, l = `第 ${s} 页${i ? ` · ${i}` : ""}`;
    return /* @__PURE__ */ h(
      X,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-flag": c,
        "aria-label": `书签：${l}`,
        title: l,
        onPointerEnter: a(c),
        onPointerLeave: a(null),
        onFocus: a(c),
        onBlur: a(null),
        onClick: () => {
          var u;
          return (u = e.current) == null ? void 0 : u.openAt(s);
        }
      },
      c
    );
  }) });
}
const je = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, Zn = 0.03, XS = 5e-3, Kr = { wide: 0.03, high: 0.034 }, Kl = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', Ra = (e) => !e.source && !e.anchor.selectedText, YS = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function ql(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const JS = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function Vl(e, t, n = (je.wide - 2 * je.pad) / je.font, r = je.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(JS) ?? []) {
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
  const a = o.slice(0, r);
  let s = [...a[r - 1]];
  for (; s.length && t(`${s.join("")}…`) > n; ) s = s.slice(0, -1);
  return a[r - 1] = `${s.join("")}…`, a;
}
const Ln = (e, t, n) => Math.min(Math.max(e, t), Math.max(t, n));
function Xl(e, t, n) {
  const r = (2 * je.pad + Math.max(je.minLines, t) * je.font * je.line) / n, o = e ?? { x: 1 - je.wide / 2 - 0.02, y: 0.04 };
  return { x: Ln(o.x - je.wide / 2, 0, 1 - je.wide), y: Ln(o.y, 0, 1 - r), w: je.wide, h: r };
}
function Yl(e, t, n) {
  const r = Kr.high / t;
  return { x: n ? 1 - Kr.wide : 0, y: Ln(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: Kr.wide, h: r };
}
function GS({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: a = null, moved: s = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (s == null ? void 0 : s.id) === u.id;
    if (u.id === a || (d ? s.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!Ra(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: Yl(u.anchor.point, n, r), ...f });
      continue;
    }
    const m = Vl(ql(u.body), o), v = Xl(d ? s : u.anchor.point, m.length, n), b = c(u.id), p = b > 0 ? { up: b, box: { ...v, h: Math.max(XS / n, v.h * Math.cos(b * Math.PI / 2)) } } : { box: v, corner: { x: v.x + v.w - Zn, y: v.y + v.h - Zn / n, w: Zn, h: Zn / n } };
    l.push({ id: u.id, kind: "sheet", lines: m, ...p, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function ZS(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: a }) => {
    const s = r === "tab" || a ? 0.012 : 0;
    return t >= o.x - s && t <= o.x + o.w + s && n >= o.y - s && n <= o.y + o.h + s;
  }) ?? null;
}
function QS({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function eT(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: Ln(e.x, 0, 1), y: Ln(e.y, 0, 1) },
    selectedText: ""
  };
}
let Qn;
const er = /* @__PURE__ */ new Map();
function Jl(e) {
  const t = er.get(e);
  if (t !== void 0) return t;
  if (Qn ?? (Qn = document.createElement("canvas").getContext("2d")), !Qn) return [...e].length;
  Qn.font = `100px ${Kl}`;
  const n = Qn.measureText(e).width / 100;
  return er.size > 5e3 && er.clear(), er.set(e, n), n;
}
const Ti = 900;
class tT {
  constructor(t, n, r) {
    ct(this, "pages", /* @__PURE__ */ new Map());
    ct(this, "wanted", "");
    ct(this, "serial", 0);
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
      this.host.insertBefore(a.slot, (s == null ? void 0 : s.slot) ?? null), a.slot.style.left = `${o % 2 * (Ti + 40)}px`, a.pieces = rT(a.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = Ti / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), a = document.createElement("div");
    a.className = "reader-book-flat-page", a.setAttribute(Ce, `${t}`), a.setAttribute(Le, this.pane), a.style.width = `${o.width}px`, a.style.height = `${o.height}px`;
    const s = document.createElement("div");
    s.className = "textLayer", s.style.setProperty("--scale-factor", `${r}`), a.append(s);
    const i = await n.getTextContent();
    return await new xn.TextLayer({ textContentSource: i, container: s, viewport: o }).render(), { page: t, slot: a, width: o.width, height: o.height, pieces: [] };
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
    return i ? { node: i.node, offset: oT(i.node, o.slot.getBoundingClientRect().left + a) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [a, s] = nT(o.node.data, o.offset);
    return { start: { node: o.node, offset: a }, end: { node: o.node, offset: s } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function nT(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: a, isWordLike: s } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < a + o.length) return s === !1 && !o.trim() ? [a, a] : [a, a + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function Ei(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function rT(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const a = o.parentElement.getBoundingClientRect();
    a.width < 0.5 || n.push({ node: o, left: a.left - t.left, top: a.top - t.top, right: a.right - t.left, bottom: a.bottom - t.top });
  }
  return n;
}
function oT(e, t) {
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
const aT = 420, qr = 3, Vr = 9, Gl = 5, sT = 16, iT = 28, cT = 34, xi = (e) => e.pointerType === "mouse" ? Gl : sT;
class lT {
  constructor(t, n, r, o) {
    ct(this, "doing", null);
    /** 正在画的这一笔（还没收进笔迹）。 */
    ct(this, "live", null);
    /** 刚才那一下拖过：跟着来的 click 不算点。 */
    ct(this, "dragged", !1);
    /** 上一次选字用的是手指（画把手）。 */
    ct(this, "touch", !1);
    ct(this, "start", [0, 0]);
    this.stage = t, this.text = n, this.tools = r, this.changed = o;
  }
  /** 荧光笔正顺着字走：选区画成黄的。 */
  get marking() {
    var t;
    return ((t = this.doing) == null ? void 0 : t.kind) === "select" && this.doing.mark;
  }
  down(t) {
    if (this.dragged = !1, this.start = [t.clientX, t.clientY], this.doing) {
      const f = this.doing.kind === "maybe" || this.doing.kind === "edge" ? this.doing.down : null, m = this.doing.kind === "draw";
      if (!f && !m || (this.drop(), m)) return;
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
    const a = (n == null ? void 0 : n.tool) ?? null, s = t.pointerId, i = !!(a || o != null && o.sheet);
    if (i && this.stage.flying) {
      this.doing = { kind: "idle", id: s };
      return;
    }
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], xi(t))) {
      qt(), this.doing = { kind: "edge", id: s, down: t };
      return;
    }
    const c = this.stage.inTheAir && !i || this.stage.pointers.size ? null : this.stage.spotAt(t.clientX, t.clientY);
    if (c && (o != null && o.sheet)) {
      qt(), this.doing = { kind: "stick", id: s };
      return;
    }
    const l = c && !a ? o == null ? void 0 : o.at(c) : null;
    if (c && l) {
      qt(), this.doing = { kind: "note", id: s, note: l, flip: !!l.up || QS(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
      return;
    }
    if (c && a && n) {
      if (qt(), a === "eraser") {
        this.doing = { kind: "erase", id: s, strokes: [], highlights: [] }, this.erase(c);
        return;
      }
      if (a === "highlighter" && r && this.text.onText(c.page, c.x, c.y)) {
        const f = this.text.wordAt(c.page, c.x, c.y);
        if (f) {
          this.doing = { kind: "select", id: s, page: c.page, from: f, words: !0, mark: !0 }, Xr(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: s, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: a, color: a === "highlighter" ? "gold" : n.color, width: wo[a], points: [[c.x, c.y]] } }, this.changed();
      return;
    }
    if (!a) {
      const f = t.pointerType !== "mouse" ? this.gripAt(t.clientX, t.clientY) : null;
      if (f) {
        this.doing = { kind: "select", id: s, ...f, words: !1, mark: !1 };
        return;
      }
    }
    const u = qt(), d = c && !a && this.text.onText(c.page, c.x, c.y) ? this.text.caretAt(c.page, c.x, c.y) : null;
    if (c && d) {
      const f = { kind: "maybe", id: s, down: t, page: c.page, from: d, quiet: u };
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), aT)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > qr && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? qr : Vr)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "edge") {
      if (this.stage.pointEdge([t.clientX, t.clientY], xi(t), iT) || !this.stage.hitPage(t.clientX, t.clientY)) return;
      this.doing = null, this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    if (n.kind === "stick" || n.kind === "idle" || n.kind === "cover") return;
    if (n.kind === "note") {
      const a = t.pointerType === "mouse" ? qr : Vr;
      if (n.note.kind !== "sheet" || !n.moved && Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) <= a) return;
      const s = this.stage.spotAt(t.clientX, t.clientY);
      if (!s) return;
      n.moved = !0, (o = this.tools().notes) == null || o.drag({ id: n.note.id, page: s.page, x: s.x - n.grab[0], y: s.y - n.grab[1] });
      return;
    }
    const r = this.stage.spotAt(t.clientX, t.clientY, n.kind === "draw" ? n.page : null);
    if (r) {
      if (n.kind === "erase") return this.erase(r);
      if (this.live) {
        const { stroke: a } = this.live;
        a.points = dl(a.points, Pi(r.x), Pi(r.y)), this.changed();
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
    if (this.doing = null, n.kind === "edge") {
      const { edge: o } = this.stage;
      this.dragged = !0, this.stage.pointEdge(null), o && !r && this.stage.goToPage(o.page);
      return;
    }
    if (n.kind === "cover") {
      const o = Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]);
      !r && o <= Vr && this.stage.onCover(t.clientX, t.clientY) && this.stage.unshut(), this.dragged = !0;
      return;
    }
    if (n.kind === "stick" || n.kind === "note" || n.kind === "idle") {
      this.dragged = !0;
      const { notes: o } = this.tools();
      n.kind === "note" && n.moved ? r ? o == null || o.drag(null) : o == null || o.drop() : n.kind === "note" && !r && (o == null || o[n.flip ? "flip" : "open"](n.note.id));
      const a = n.kind === "stick" && !r ? this.stage.spotAt(t.clientX, t.clientY) : null;
      a && (o == null || o.stick(a));
      return;
    }
    if (n.kind === "select") {
      const { marker: o } = this.tools();
      n.mark && !r && o ? this.mark(o) : (n.mark || r) && qt();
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
    if (n.pointEdge([t.clientX, t.clientY], Gl)) {
      n.hover.target = 0, r.cursor = "pointer";
      return;
    }
    const { ink: o, marker: a, pane: s, notes: i } = this.tools(), c = !!(o != null && o.tool || i != null && i.sheet);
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
    !l || !this.text.onText(l.page, l.x, l.y) || (n.hover.target = 0, r.cursor = a != null && a.at(l.page, s, l.x, l.y) ? "pointer" : "text");
  }
  /** 手指按住不动：选上那个词。 */
  hold(t) {
    var r;
    if (((r = this.doing) == null ? void 0 : r.kind) !== "maybe") return;
    const n = this.text.wordAt(t.page, t.x, t.y);
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, Xr(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), a = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!a) return;
    const s = Ei(a.start, n.from.start) ? a.start : n.from.start, i = Ei(n.from.end, a.end) ? a.end : n.from.end;
    Xr(s, i);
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
      const m = l.node.parentElement.getBoundingClientRect(), v = f.slot.getBoundingClientRect(), b = document.createRange();
      b.setStart(l.node, l.offset), b.collapse(!0);
      const p = b.getBoundingClientRect().left || m.right, k = this.stage.pointOf(f.page, (p - v.left) / f.width, ((l === a ? m.top : m.bottom) - v.top) / f.height);
      if (k && Math.hypot(k[0] - t, k[1] - n) < cT) return { page: f.page, from: { start: u, end: u } };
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
    const a = this.text.slotOf(t.page), s = ul(n.strokes, t.page, o, t.x, t.y, a ? a.height / a.width : 1.414);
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
const Pi = (e) => Math.min(1, Math.max(0, e));
function Xr(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function qt() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const uT = 206, tn = 10, Zl = 60;
function dT({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: a } = t, { open: s, draft: i, error: c, setError: l } = a;
  O(() => {
    if (!c || s) return;
    const m = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(m);
  }, [c, s, l]);
  const u = s ? a.notes.find((m) => m.id === s.id) ?? null : null, d = (s == null ? void 0 : s.id) === Gt ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!s || !d) return c ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return s.editing ? /* @__PURE__ */ h(hT, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, s.id) : u ? /* @__PURE__ */ h(fT, { ...f, sheet: Ra(u), children: /* @__PURE__ */ h(qc, { note: u, anchor: d, editing: !1, notes: a, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function Ql(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const a = r ? Xl(t.point, n, o) : Yl(t.point, o, e.onRightHand(t.page)), s = e.pointOf(t.page, a.x, a.y), i = e.pointOf(t.page, a.x + a.w, a.y);
  return s && i ? { x: s[0], y: s[1], w: Math.hypot(i[0] - s[0], i[1] - s[1]) } : null;
}
const fr = (e, t, n) => Math.max(t, Math.min(e, n));
function fT({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const a = I(null);
  return $e(() => {
    const s = () => {
      const l = a.current, u = Ql(e.current, t, je.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const m = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${fr(m, tn, d.clientWidth - l.offsetWidth - tn)}px`, l.style.top = `${fr(u.y, tn, d.clientHeight - l.offsetHeight - Zl)}px`;
    };
    s();
    const i = new ResizeObserver(s);
    a.current && i.observe(a.current);
    const c = n(s);
    return () => {
      i.disconnect(), c();
    };
  }, [e, t, n, r]), /* @__PURE__ */ h("div", { ref: a, className: "reader-book-note", children: o });
}
function hT({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: a, shown: s }) {
  const { state: i } = o, c = I(null), l = I(null), [u, d] = N((r == null ? void 0 : r.body) ?? ""), f = I(!1), m = I(!1), v = I(r);
  v.current = r;
  const b = I({ text: u, state: i, shown: s });
  b.current = { text: u, state: i, shown: s };
  const p = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: y, state: w } = b.current, S = y.trim();
    try {
      if (!r && S) {
        let { id: P } = await w.create(t, S);
        a.push({ undo: () => w.drop(P), redo: async () => {
          ({ id: P } = await w.create(t, S));
        } });
      } else r && !S ? await w.remove(r.id) : r && S !== r.body && await w.updateBody(r.id, S);
      m.current || w.close();
    } catch {
      f.current = !1;
    }
  }, k = I(p);
  k.current = p;
  const g = I(!1);
  return O(() => {
    s ? g.current = !0 : g.current && k.current();
  }, [s]), O(() => (m.current = !1, () => {
    var y;
    m.current = !0, b.current.text.trim() !== (((y = v.current) == null ? void 0 : y.body) ?? "") && k.current();
  }), []), $e(() => {
    const y = l.current;
    y && (y.style.height = "0", y.style.height = `${y.scrollHeight}px`);
  }, [u]), $e(() => {
    const y = Vl(ql((r == null ? void 0 : r.body) ?? ""), Jl).length;
    let w = !0;
    const S = () => {
      var A, $, F;
      const R = c.current, M = R == null ? void 0 : R.parentElement, L = Ql(e.current, t, y, !0);
      if (!R || !M || (R.style.visibility = L ? "" : "hidden", !L)) return;
      const x = Math.max(L.w, uT);
      if (R.style.width = `${x}px`, R.style.fontSize = `${x / je.wide * je.font}px`, R.style.left = `${fr(L.x + (L.w - x) / 2, tn, M.clientWidth - x - tn)}px`, R.style.top = `${fr(L.y, tn, M.clientHeight - R.offsetHeight - Zl)}px`, !w) return;
      w = !1, R.style.setProperty("--from", `${L.w / x}`), (A = l.current) == null || A.focus({ preventScroll: !0 });
      const E = (($ = l.current) == null ? void 0 : $.value.length) ?? 0;
      (F = l.current) == null || F.setSelectionRange(E, E);
    };
    S();
    const P = new ResizeObserver(S);
    c.current && P.observe(c.current);
    const T = n(S);
    return () => {
      P.disconnect(), T();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ D(
    "div",
    {
      ref: c,
      className: "reader-book-sticky",
      style: { fontFamily: Kl },
      role: "dialog",
      "aria-label": r ? "便签" : "新便签",
      onPointerDown: (y) => y.stopPropagation(),
      onMouseDown: (y) => {
        y.target === y.currentTarget && y.preventDefault();
      },
      onContextMenu: (y) => y.stopPropagation(),
      onWheel: (y) => y.stopPropagation(),
      children: [
        /* @__PURE__ */ h(
          Do,
          {
            ref: l,
            rows: je.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (y) => d(y.target.value),
            onBlur: (y) => {
              var w;
              (w = c.current) != null && w.contains(y.relatedTarget) || p();
            },
            onKeyDown: (y) => {
              y.key !== "Escape" && !(y.key === "Enter" && (y.metaKey || y.ctrlKey)) || (y.preventDefault(), y.stopPropagation(), p());
            }
          }
        ),
        r ? /* @__PURE__ */ h(X, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (y) => y.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ h(br, { ...yr, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const eu = "retainpdf.reader.notes-up.v1", mT = 260;
function pT() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(eu)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function gT(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(eu, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function yT(e) {
  var p, k;
  const t = I(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, a = I(null), [s] = N(pT), i = I(/* @__PURE__ */ new Map()), c = C((g, y) => {
    if ((s.get(g) ?? 0) === y) return;
    cancelAnimationFrame(i.current.get(g) ?? 0);
    const w = s.get(g) ?? 0, S = performance.now(), P = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : mT, T = () => {
      const R = P ? Math.min(1, (performance.now() - S) / P) : 1, M = w + (y - w) * R * R * (3 - 2 * R);
      M > 0 ? s.set(g, M) : s.delete(g), R < 1 ? i.current.set(g, requestAnimationFrame(T)) : (i.current.delete(g), gT([...s.keys()])), t.current.refresh();
    };
    T();
  }, [s]);
  O(() => () => {
    for (const g of i.current.values()) cancelAnimationFrame(g);
  }, []);
  const l = (p = e.notes) == null ? void 0 : p.pointed;
  O(() => {
    l && c(l.id, 0);
  }, [l, c]);
  const u = (n == null ? void 0 : n.tool) ?? null, d = n == null ? void 0 : n.setTool;
  O(() => {
    r && (d == null || d(null));
  }, [r, d]), O(() => {
    u && o(!1);
  }, [u, o]), O(() => {
    if (!r) return;
    const g = (y) => {
      y.key !== "Escape" || Rn(y.target) || (y.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", g, !0), () => window.removeEventListener("keydown", g, !0);
  }, [r, o]);
  const f = !!((k = e.notes) != null && k.state.open && !e.notes.state.open.editing);
  O(() => {
    var y;
    if (!f) return;
    if (r) {
      (y = t.current.notes) == null || y.state.close();
      return;
    }
    const g = (w) => {
      var S;
      w.key !== "Escape" || w.defaultPrevented || Rn(w.target) || (w.preventDefault(), w.stopImmediatePropagation(), (S = t.current.notes) == null || S.state.close());
    };
    return window.addEventListener("keydown", g, !0), () => window.removeEventListener("keydown", g, !0);
  }, [f, r]);
  const m = C((g, y = () => !1) => {
    var R;
    const { notes: w, stage: S } = t.current, P = (R = S.current) == null ? void 0 : R.aspectOf(g);
    if (!w || !P) return [];
    const { open: T } = w.state;
    return GS({
      notes: w.state.notes,
      page: g,
      aspect: P,
      right: S.current.onRightHand(g),
      measure: Jl,
      hidden: T != null && T.editing ? T.id : null,
      moved: a.current,
      up: (M) => s.get(M) ?? 0,
      pointed: w.pointed && y(w.pointed.serial) ? w.pointed : null
    });
  }, [s]), v = W(() => ({
    at: (g) => ZS(m(g.page), g.x, g.y),
    leave: () => {
      var y, w, S;
      const g = (y = t.current.notes) == null ? void 0 : y.state;
      return g != null && g.open ? (g.open.editing ? (S = (w = document.activeElement) == null ? void 0 : w.blur) == null || S.call(w) : g.close(), !0) : !1;
    },
    open: (g) => {
      var S;
      const y = (S = t.current.notes) == null ? void 0 : S.state, w = y == null ? void 0 : y.notes.find((P) => P.id === g);
      w && y.setOpen({ id: g, editing: Ra(w) && !YS(w.body) });
    },
    flip: (g) => c(g, s.get(g) ? 0 : 1),
    stick: (g) => {
      const { notes: y, pane: w, setSheet: S } = t.current;
      S(!1), y == null || y.state.startDraft(eT(g, w, y.versionId));
    },
    drag: (g) => {
      a.current = g, t.current.refresh();
    },
    drop: () => {
      var M, L;
      const g = a.current, { notes: y, history: w } = t.current, S = g && ((M = y == null ? void 0 : y.state.notes.find((x) => x.id === g.id)) == null ? void 0 : M.anchor), P = g && ((L = m(g.page).find((x) => x.id === g.id)) == null ? void 0 : L.box);
      if (a.current = null, !g || !S || !P) {
        t.current.refresh();
        return;
      }
      const T = { ...S, page: g.page, itemId: null, point: { x: P.x + P.w / 2, y: P.y } }, R = (x) => {
        var E;
        return (E = t.current.notes) == null ? void 0 : E.state.move(g.id, x);
      };
      R(T), w.push({ undo: () => R(S), redo: () => R(T) });
    }
  }), [m, c, s]), b = C(() => t.current.notes ? { ...v, sheet: t.current.sheet } : null, [v]);
  return { on: m, forHand: b };
}
const Mi = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), Ri = 1600;
function Yr(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function bT(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, a) => a + 1), r = await Promise.all(n.map(async (o) => {
    const { width: a, height: s } = (await e.getPage(o)).getViewport({ scale: 1 });
    return a / s;
  }));
  return r.sort((o, a) => o - a)[Math.floor(r.length / 2)];
}
function wT({ book: e }) {
  var ce, H;
  const t = ((ce = Tr()) == null ? void 0 : ce.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: a, lit: s, sheet: i, setSheet: c, toggleLamp: l, lamp: u, onDesk: d, onLight: f, onPage: m, onZoom: v, page: b, pageTo: p, paper: k, title: g, shut: y, onShut: w } = e, { bookmarks: S } = Pa(e.scope), P = I(null), T = I(null), R = I(null), M = I(null), L = Wl(), x = I({ tools: L, history: a, pane: r });
  x.current = { tools: L, history: a, pane: r };
  const E = I(/* @__PURE__ */ new Set()), A = C((z) => (E.current.add(z), () => {
    E.current.delete(z);
  }), []), $ = I({ serial: 0, over: 0 }), F = I(null), U = I(null), ne = I(e.page);
  ne.current = e.page;
  const Z = I(k);
  Z.current = k;
  const ee = I(g);
  ee.current = g;
  const [re, pe] = N("loading"), Y = C((z) => (z !== $.current.serial && ($.current = { serial: z, over: performance.now() + Ri }, setTimeout(() => ke.current(), Ri + 20)), performance.now() < $.current.over), []), ke = I(() => {
  }), { on: ae, forHand: te } = yT({ notes: L.notes, ink: L.ink, pane: r, history: a, sheet: i, setSheet: c, stage: U, refresh: () => ke.current() }), J = C(() => {
    var j;
    const z = U.current, _ = F.current;
    if (!z || !_) return;
    const q = M.current, se = T.current, le = ((j = globalThis.getSelection) == null ? void 0 : j.call(globalThis)) ?? null, be = !!(se && (le != null && le.rangeCount) && !le.isCollapsed && se.contains(le.getRangeAt(0).startContainer)) ? ia(le) : [], ue = q != null && q.marking ? "mark" : "pick";
    z.setMarks((Q) => {
      var Pe, He;
      const de = ae(Q, Y), Te = x.current.tools.paint(Q, x.current.pane).map((Me) => Me.kind === "highlight" && Me.pointed && !Y(Me.pointed) ? { ...Me, pointed: void 0 } : Me);
      ((Pe = q == null ? void 0 : q.live) == null ? void 0 : Pe.page) === Q && Te.push({ kind: "stroke", id: `live-${q.live.stroke.points.length}`, ...q.live.stroke });
      const ie = (He = be.find((Me) => Me.page === Q)) == null ? void 0 : He.rects;
      if (!Te.length && !ie && !de.length) return null;
      const we = !!(q != null && q.touch && !q.marking && be.length === 1), _e = JSON.stringify([
        Te.map((Me) => Me.kind === "highlight" ? [Me.id, Me.pointed ?? 0, Me.rects.length] : [Me.id, Me.color, Me.points.length]),
        (ie == null ? void 0 : ie.map((Me) => [Me.x, Me.y, Me.w, Me.h].map((Ye) => +Ye.toFixed(5)))) ?? null,
        ue,
        we,
        de
      ]);
      return { paints: Te, notes: de, selection: ie ? { rects: ie, tone: ue, ends: we } : null, key: _e };
    }, (Q) => ol(`var(--${Q})`, _));
  }, [ae, Y]);
  ke.current = J, O(() => {
    const z = F.current;
    if (!z || !n || t < 1) return;
    let _ = null, q = !1;
    pe("loading");
    const se = Mi(z.clientWidth), le = new ResizeObserver(() => {
      Object.assign(se, Mi(z.clientWidth)), _ == null || _.resize();
    }), oe = jS(P.current.parentElement, z, () => _ && {
      book: _.outline(),
      things: _.desk.spots().map(({ x: ie, y: we, w: _e, h: Pe }) => ({ left: ie - _e / 2, right: ie + _e / 2, top: we - Pe / 2, bottom: we + Pe / 2 }))
    }), be = () => _ == null ? void 0 : _.setBackground(getComputedStyle(z).backgroundColor), ue = new MutationObserver(be);
    (async () => {
      const [{ BookStage: ie }, we] = await Promise.all([import("./book-stage-DWl1myiX.js"), bT(n, t)]);
      if (q) return;
      _ = U.current = new ie({
        canvas: z,
        pdf: n,
        numPages: t,
        aspect: we,
        room: se,
        onPage: m,
        onZoom: v,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var Pe;
          return (Pe = P.current) == null ? void 0 : Pe.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const Pe of E.current) Pe();
          d(!!(_ != null && _.desk.on)), _ && f({ lit: _.desk.lit, lamp: _.desk.lamp, window: _.desk.window }), oe.check();
        },
        page: ne.current,
        onShut: w,
        paper: Z.current,
        title: ee.current,
        bookId: e.scope,
        background: getComputedStyle(z).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const _e = R.current = new tT(T.current, x.current.pane, n);
      M.current = new lT(_, _e, () => ({
        notes: te(),
        ink: x.current.tools.ink,
        marker: x.current.tools.marker,
        history: x.current.history,
        pane: x.current.pane
      }), J), o.current = {
        goToPage: (Pe) => _ == null ? void 0 : _.goToPage(Pe),
        turn: (Pe) => _ == null ? void 0 : _.turn(Pe),
        zoomBy: (Pe) => _ == null ? void 0 : _.zoomBy(Pe),
        zoomReset: () => _ == null ? void 0 : _.zoomReset(),
        toggleLamp: () => _ == null ? void 0 : _.desk.toggleLamp(),
        setLight: (Pe) => _ == null ? void 0 : _.desk.setLight(Pe),
        toggleShut: () => (_ == null ? void 0 : _.phase) === "shut" || (_ == null ? void 0 : _.phase) === "closing" ? _.unshut() : _ == null ? void 0 : _.shut()
      }, _.reportAgain(), J(), le.observe(z), ue.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), pe("ready");
    })().catch((ie) => {
      q || (console.warn("[reader] 书本没打开：", ie), pe("failed"));
    });
    const j = (ie) => {
      ie.preventDefault();
      const { deltaX: we, deltaY: _e, deltaMode: Pe, ctrlKey: He, metaKey: Me } = ie;
      _ == null || _.wheel({ ...Yr(ie, z), deltaX: we, deltaY: _e, deltaMode: Pe, ctrlKey: He, metaKey: Me });
    }, Q = (ie) => {
      var _e;
      if (ie.defaultPrevented || ie.metaKey || ie.ctrlKey || ie.altKey || ie.shiftKey || ie.key !== "ArrowLeft" && ie.key !== "ArrowRight") return;
      const we = ie.target;
      (_e = we == null ? void 0 : we.closest) != null && _e.call(we, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || Rn(we) || (ie.preventDefault(), _ == null || _.turn(ie.key === "ArrowRight" ? 1 : -1));
    }, de = P.current;
    de == null || de.addEventListener("wheel", j, { passive: !1 });
    const Te = de ? Oc(de, () => {
      if (!(_ != null && _.zoomed) || _.pointers.size) return null;
      const ie = _.takeHold();
      return { move: (we, _e) => _ == null ? void 0 : _.carry(ie, we, _e), cursor: _.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", Q), () => {
      var ie, we;
      q = !0, le.disconnect(), ue.disconnect(), oe.stop(), de == null || de.removeEventListener("wheel", j), Te == null || Te(), window.removeEventListener("keydown", Q), o.current = null, w(!1), (ie = M.current) == null || ie.drop(), M.current = null, (we = R.current) == null || we.clear(), R.current = null, U.current = null, _ == null || _.dispose();
    };
  }, [n, t, o, d, f, m, w, v, J, te, e.scope]), O(() => {
    var z;
    re === "ready" && ((z = U.current) == null || z.setPaper(k));
  }, [re, k]), O(() => {
    var z;
    re === "ready" && ((z = U.current) == null || z.setTitle(g));
  }, [re, g]);
  const xe = (H = L.ink) == null ? void 0 : H.setTool;
  O(() => {
    var z, _, q;
    y && ((z = M.current) == null || z.drop(), xe == null || xe(null), c(!1), R.current && ((q = (_ = globalThis.getSelection) == null ? void 0 : _.call(globalThis)) == null || q.removeAllRanges()));
  }, [y, xe, c]), O(() => {
    var z;
    re === "ready" && ((z = R.current) == null || z.show(b === p ? [b] : [b, p]).catch(() => {
    }));
  }, [re, b, p, n]), O(J, [J, L, re]), O(() => {
    let z = 0;
    const _ = () => {
      cancelAnimationFrame(z), z = requestAnimationFrame(J);
    };
    return document.addEventListener("selectionchange", _), () => {
      cancelAnimationFrame(z), document.removeEventListener("selectionchange", _);
    };
  }, [J]), O(() => {
    const z = P.current;
    if (z)
      return Kb(z, {
        flatten: (_, q) => {
          var j, Q;
          const se = F.current, le = se == null ? void 0 : se.getBoundingClientRect(), oe = le && ((j = U.current) == null ? void 0 : j.spotAt(_ - le.left, q - le.top)), be = oe && ((Q = R.current) == null ? void 0 : Q.slotOf(oe.page));
          if (!be) return null;
          const ue = be.slot.getBoundingClientRect();
          return { target: be.slot, clientX: ue.left + oe.x * ue.width, clientY: ue.top + oe.y * ue.height };
        },
        project: (_) => {
          var j, Q, de;
          const q = [...((j = T.current) == null ? void 0 : j.children) ?? []].find((Te) => {
            const ie = Te.getBoundingClientRect();
            return _.left < ie.right && _.right > ie.left;
          }), se = q && sa(q), le = (Q = F.current) == null ? void 0 : Q.getBoundingClientRect();
          if (!se || !le) return null;
          const oe = [];
          for (const Te of [_.left, _.right])
            for (const ie of [_.top, _.bottom]) {
              const we = (de = U.current) == null ? void 0 : de.pointOf(se.page, (Te - se.left) / se.width, (ie - se.top) / se.height);
              if (!we) return null;
              oe.push(we);
            }
          const be = oe.map((Te) => Te[0] + le.left), ue = oe.map((Te) => Te[1] + le.top);
          return { left: Math.min(...be), right: Math.max(...be), top: Math.min(...ue), bottom: Math.max(...ue) };
        }
      });
  }, []), O(() => {
    const z = F.current, _ = (q) => {
      var se;
      (se = M.current) != null && se.dragged && q.stopPropagation();
    };
    return z == null || z.addEventListener("click", _), () => z == null ? void 0 : z.removeEventListener("click", _);
  }, [n]);
  const me = (z) => (_) => {
    var de;
    const q = M.current;
    if (!q || _.button > 0) return;
    if (z === "down" && _.currentTarget.setPointerCapture(_.pointerId), _.pointerType === "touch") {
      const { clientX: Te, clientY: ie } = Yr(_, _.currentTarget);
      (de = U.current) == null || de.desk.point(z === "up" ? null : [Te, ie]);
    }
    const { pointerId: se, pointerType: le, buttons: oe, width: be, height: ue, timeStamp: j, type: Q } = _;
    q[z]({ pointerId: se, pointerType: le, buttons: oe, width: be, height: ue, timeStamp: j, type: Q, ...Yr(_, _.currentTarget) });
  };
  return /* @__PURE__ */ D("div", { ref: P, className: "reader-book", "data-reader-book": re, onPointerMoveCapture: (z) => {
    var q, se;
    const _ = z.pointerType === "touch" ? null : (q = F.current) == null ? void 0 : q.getBoundingClientRect();
    _ && ((se = U.current) == null || se.desk.point([z.clientX - _.left, z.clientY - _.top]));
  }, onPointerLeave: () => {
    var z, _;
    !((z = L.ink) != null && z.tool) && !i && ((_ = U.current) == null || _.desk.point(null));
  }, children: [
    /* @__PURE__ */ h(
      "canvas",
      {
        ref: F,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": y ? `书本，合着，读到第 ${e.page} 页` : `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: me("down"),
        onMouseDown: (z) => {
          var _;
          (_ = M.current) != null && _.dragged && z.preventDefault();
        },
        onPointerMove: me("move"),
        onPointerUp: me("up"),
        onPointerCancel: me("up"),
        onPointerLeave: () => {
          var z;
          return (z = M.current) == null ? void 0 : z.leave();
        }
      },
      tr(n)
    ),
    re === "ready" ? /* @__PURE__ */ h(VS, { stage: U, bookmarks: S, onFrame: A }, `flags-${tr(n)}`) : null,
    re === "ready" ? /* @__PURE__ */ h(KS, { stage: U, ink: L.ink, lit: s, lamp: u, onLamp: l, pad: !!L.notes, sheet: i, onSheet: c, onFrame: A }, `desk-${tr(n)}`) : null,
    re === "ready" ? /* @__PURE__ */ h(qS, { stage: U, onFrame: A }, `edge-${tr(n)}`) : null,
    re === "ready" && L.notes ? /* @__PURE__ */ h(dT, { stage: U, notes: L.notes, history: a, pages: [b, p], onFrame: A }) : null,
    /* @__PURE__ */ h("div", { ref: T, className: "reader-book-flat" }),
    re === "ready" ? null : /* @__PURE__ */ h("p", { className: "reader-book-note", role: "status", children: re === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const Jr = /* @__PURE__ */ new WeakMap();
let vT = 1;
function tr(e) {
  return e ? (Jr.has(e) || Jr.set(e, vT++), Jr.get(e)) : 0;
}
function kT(e, t = "", n = "") {
  const [r, o] = N({ documentId: "", title: "" });
  O(() => {
    var i, c;
    if (!e || !t) return;
    let s = !1;
    return Promise.resolve((c = (i = Ge()).fetchDocument) == null ? void 0 : c.call(i, t)).then((l) => {
      s || o({ documentId: t, title: `${(l == null ? void 0 : l.title) || ""}`.trim() });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]);
  const a = r.documentId === t ? r.title : "";
  return (Gi(a) ? n : a).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function ST(e, t) {
  const n = I([]), r = I([]), o = I(Promise.resolve()), [, a] = N(0), s = C(() => a((m) => m + 1), []);
  O(() => {
    n.current = [], r.current = [], s();
  }, [t, s]);
  const i = C((m) => {
    n.current = [...n.current.slice(-49), m], r.current = [], s();
  }, [s]), c = C((m, v, b) => {
    const p = m.current.pop();
    p && (v.current.push(p), o.current = o.current.then(() => p[b]()).catch(() => {
    }), s());
  }, [s]), l = C(() => c(n, r, "undo"), [c]), u = C(() => c(r, n, "redo"), [c]);
  O(() => {
    if (!e) return;
    const m = (v) => {
      !(v.metaKey || v.ctrlKey) || v.altKey || v.key.toLowerCase() !== "z" || v.target instanceof Element && v.target.closest("input, textarea, select, [contenteditable='true']") || Rn(v.target) || !(v.shiftKey ? r : n).current.length || (v.preventDefault(), v.stopImmediatePropagation(), v.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", m, !0), () => window.removeEventListener("keydown", m, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return W(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const TT = 350, ET = 300, xT = 1200;
function PT({ documentId: e, jobTitle: t, persistenceKey: n, available: r, pane: o, documents: a, loadTranslatedPdf: s, currentPage: i, goToPage: c, handle: l }) {
  const [u, d] = N(() => {
    var _;
    return ((_ = We(n)) == null ? void 0 : _.book) === !0;
  });
  O(() => {
    var _;
    return d(((_ = We(n)) == null ? void 0 : _.book) === !0);
  }, [n]);
  const f = u && r, m = kT(f, e, t), [v, b] = N(() => {
    var _;
    return ((_ = We(n)) == null ? void 0 : _.bookPaper) ?? Xa;
  });
  O(() => {
    var _;
    return b(((_ = We(n)) == null ? void 0 : _.bookPaper) ?? Xa);
  }, [n]);
  const p = C((_) => {
    Nt(n, { bookPaper: _ }), b(_);
  }, [n]), [k, g] = N(i), y = I(k);
  y.current = k;
  const [w, S] = N(i), [P, T] = N(1), [R, M] = N(!1), [L, x] = N(!1), [E, A] = N("desk"), [$, F] = N("day"), [U, ne] = N(!1);
  O(() => ne(!1), [f, o, n]);
  const [Z, ee] = N(!1), re = C(() => {
    var _;
    return (_ = l.current) == null ? void 0 : _.toggleShut();
  }, [l]), pe = C(() => {
    var _;
    return (_ = l.current) == null ? void 0 : _.toggleLamp();
  }, [l]), Y = C((_) => {
    var q;
    return (q = l.current) == null ? void 0 : q.setLight(_);
  }, [l]), ke = C((_) => {
    x(_.lit), A(_.lamp), F(_.window);
  }, []), ae = ST(f, `${n}:${o}`), te = I({ page: i, goToPage: c, syncedAt: -1 / 0 });
  te.current.page = i, te.current.goToPage = c;
  const J = I(void 0), xe = C((_) => {
    _ ? (g(te.current.page), T(1)) : J.current && (clearTimeout(J.current), J.current = void 0, g((q) => (queueMicrotask(() => te.current.goToPage(q)), q))), Nt(n, { book: _ }), d(_);
  }, [n]), me = C(() => xe(!u), [xe, u]), ge = C((_, q) => {
    g(_), S(q);
    const se = pn(_, "cover") === pn(y.current, "cover");
    y.current = _, !se && (clearTimeout(J.current), J.current = setTimeout(() => {
      J.current = void 0, pn(_, "cover") !== pn(te.current.page, "cover") && (te.current.syncedAt = performance.now(), te.current.goToPage(_));
    }, TT));
  }, []);
  O(() => () => clearTimeout(J.current), []), O(() => {
    if (!f) return;
    l.current || g(i);
    const _ = setTimeout(() => {
      var q;
      J.current || performance.now() - te.current.syncedAt < xT || (q = l.current) == null || q.goToPage(i);
    }, ET);
    return () => clearTimeout(_);
  }, [i, f, l]);
  const ce = a[o], [H, z] = N(null);
  return O(() => {
    if (z(null), !f || ce || o !== "translated") return;
    let _ = !1;
    return s().then((q) => {
      _ || z(q);
    }), () => {
      _ = !0;
    };
  }, [f, ce, o, s]), W(
    () => ({ on: f, title: m, pane: o, pdf: ce ?? H, page: k, pageTo: Math.max(k, w), zoom: P, desk: R, lit: L, sheet: U, setSheet: ne, shut: Z, onShut: ee, toggleShut: re, scope: n, paper: v, setPaper: p, history: ae, handle: l, setOn: xe, toggle: me, toggleLamp: pe, onPage: ge, onZoom: T, onDesk: M, lamp: E, window: $, setLight: Y, onLight: ke }),
    [f, m, o, ce, H, k, w, P, R, L, U, Z, re, n, v, p, ae, l, xe, me, pe, ge, E, $, Y, ke]
  );
}
const MT = ["ask"], RT = ["ink"], IT = { crop: "截图：书本里还不能用" };
function AT() {
  const e = Kh(), { boot: t, panes: n, session: r } = e, o = xS({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: a } = o, s = IS(o), i = I(null), c = C((Se, ze, St = "跳转") => {
    var Aa;
    a(St), (Aa = i.current) == null || Aa.goToPage(Se), e.goToPage(Se, ze);
  }, [a, e.goToPage]), l = C((Se, ze, St = "跳转") => {
    a(St), e.jumpToAnchor({ block_id: Se }, ze);
  }, [a, e.jumpToAnchor]), u = C((Se) => c(Se, void 0, "目录"), [c]), d = C((Se) => l(Se, void 0, "目录"), [l]), f = C((Se) => c(Se, void 0, "页码"), [c]), m = lk(e.viewStateKey), v = m.panel, b = m.setPanel, p = v !== null, k = tS(), { reserveRight: g } = k, y = p || g > 0, w = v ? Kv(v) : 0, S = p ? w : g, P = bS(e, a), { finder: T, findTerm: R } = P, M = !!T && P.pinned, [L, x] = N(!1), E = L && P.pinned, A = C(() => {
    b(null);
  }, []);
  nS(g, v, A);
  const { liveTranslationVisible: $, setLiveTranslationVisible: F, paneComposition: U, liveToggles: ne, sourceViewOnly: Z, visiblePdfMode: ee } = Qk(
    e,
    p,
    Gk(e.shell.shellWidth, y || M || E)
  );
  LS(e, Z);
  const re = v || (e.mode === "compare" ? "compare" : "reading"), { docDark: pe, toggleDocDark: Y } = Hk(), { latestLivePage: ke, jumpToLatestLivePage: ae, offerCompletion: te, setCompletionDismissedKey: J, sourcePaneAction: xe } = eS(e, {
    liveTranslationVisible: $,
    setLiveTranslationVisible: F,
    liveToggles: ne,
    sourceViewOnly: Z,
    visiblePdfMode: ee
  }), me = C((Se) => {
    const ze = Zk(Se, e.liveTranslationAvailable);
    ze !== null && F(ze), e.setModeKeepingPage(Se);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), ge = C((Se) => {
    b(Se);
  }, []), [ce] = N(hk), H = C((Se) => e.jumpToAnchor({ block_id: Se }), [e.jumpToAnchor]), z = C((Se) => l(Se, void 0, "待改"), [l]), _ = Ck(e.sourceOnly ? "" : r.jobId, e.currentPage, z), [q, se] = N(null), le = l, { bookmarks: oe, onPdfOutline: be, onPdfDocument: ue, zoomItem: j, setZoomItem: Q, zoomBlock: de, closeZoom: Te, zoomDocuments: ie } = $S(e), { blockEdit: we, editBlock: _e, revisedBlocks: Pe } = lS(e, ee, ce), [He, Me] = N(null), Ye = C(() => Me(null), []), it = Bb({ documentId: r.documentId, jobId: r.jobId }), [nt, ht] = N(!1), Be = nt ? null : r.translatedLayout, Ke = e.sessionFiles.translatedUrl, qe = I(null), Je = C(() => {
    var Se;
    if (!Ke) return Promise.resolve(null);
    if (((Se = qe.current) == null ? void 0 : Se.url) !== Ke) {
      const ze = Ji(Ke).catch((St) => (console.warn("[reader] 译文 PDF 没读到：", St), qe.current = null, null));
      qe.current = { url: Ke, promise: ze };
    }
    return qe.current.promise;
  }, [Ke]), ye = PT({
    documentId: r.documentId,
    jobTitle: r.title || "",
    persistenceKey: e.viewStateKey,
    available: ee !== "compare" && e.showHud,
    pane: ee === "translated" ? "translated" : "source",
    documents: ie,
    loadTranslatedPdf: Je,
    currentPage: e.currentPage,
    goToPage: e.goToPage,
    handle: i
  }), Ut = C(() => {
    ye.on && ye.setOn(!1), (!ye.on || e.spread === "off") && e.toggleSpread();
  }, [ye, e.spread, e.toggleSpread]);
  Gh({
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
    toggleSpread: Ut,
    enabled: e.showHud
  });
  const K = W(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: nt,
      setUsePdf: ht,
      layout: Be,
      loadPdf: Je
    }),
    [r.translatedLayout, nt, Be, Je]
  ), {
    readerApi: B,
    contributionStore: V,
    contributions: G,
    pageLayers: fe,
    compareVersion: Ee,
    textMarks: he,
    menuSections: Ae,
    pointerTakenId: Fe
  } = rS(e, k, {
    translationVersions: it,
    bookmarks: oe,
    regionHover: ce,
    assistantPanel: v,
    closeAssistant: A,
    openAssistant: ge,
    visiblePdfMode: ee,
    changeWorkspace: me,
    jumpToBlockIn: le,
    zoomDocuments: ie,
    editBlock: we.available && !we.blockedReason ? _e : null,
    translatedPane: K,
    panelHost: q,
    goToPage: c
  }), Ia = !!Fe, [tu, nu] = N([]), ru = W(() => ({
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
    revisedBlocks: Pe,
    onPdfOutline: be,
    onPdfDocument: ue,
    zoomBlock: de,
    textMarks: he,
    pageLayers: fe,
    editBlock: we.available ? _e : void 0,
    blockEdit: we,
    editShowsSource: ee !== "compare",
    findTerm: T === "search" ? R : "",
    compareVersion: Ee,
    translatedLayout: Be,
    pointerTaken: Ia,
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
    Pe,
    be,
    ue,
    de,
    he,
    fe,
    we,
    _e,
    ee,
    T,
    R,
    Ee,
    Be,
    Ia,
    e.sourceOnly,
    Z,
    e.download,
    f,
    ge,
    A,
    pe,
    Y
  ]), ou = W(() => ({
    currentPage: ye.on ? ye.page : e.currentPage,
    numPages: n.hudNumPages
  }), [ye.on, ye.page, e.currentPage, n.hudNumPages]), au = [
    nc,
    `is-workspace-${re}`,
    p ? "is-assistant-open" : "",
    T ? "is-finder-open" : "",
    M ? "is-sidebar-pinned" : "",
    E ? "is-toc-docked" : "",
    U.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ h(Bg, { api: B, store: V, children: /* @__PURE__ */ h(zp, { value: ru, hud: ou, children: /* @__PURE__ */ D(
    "div",
    {
      className: au,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": re,
      "data-pointer-taken": Fe || void 0,
      onContextMenu: (Se) => {
        const ze = Dk(Se);
        if (!ze) return;
        const St = [
          ...Jb(),
          ...ws(G, { ...aa(Se), page: ze.page })
        ];
        !St.length && !Ae.length || (Se.preventDefault(), nu(St), Me(ze));
      },
      children: [
        /* @__PURE__ */ D("div", { className: "reader-workspace", children: [
          E ? /* @__PURE__ */ h(pi, { bookmarks: oe, onJumpPage: u, onJumpBlock: d, pinned: !0, docked: !0, onPinChange: x }) : null,
          /* @__PURE__ */ h(Vk, { state: P, bookmarkScope: e.viewStateKey, issues: _, journal: o, outline: oe }),
          /* @__PURE__ */ D("div", { className: "reader-stage", children: [
            /* @__PURE__ */ h(
              Ag,
              {
                mode: ee,
                documentReady: !!r.jobId,
                sourceViewOnly: Z,
                onModeChange: me,
                compareExtra: /* @__PURE__ */ h(rr, { place: "compare" }),
                liveTranslation: ne.topBarPill ? {
                  visible: $,
                  state: e.liveTranslation,
                  onToggle: () => F((Se) => !Se),
                  latestPage: $ ? ke : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: ae
                } : null,
                completion: te ? {
                  onOpenCompare: () => {
                    J(e.viewStateKey), me("compare");
                  }
                } : null,
                start: /* @__PURE__ */ h(om, { onBeforeClose: r.prepareClose })
              }
            ),
            E ? null : /* @__PURE__ */ h(pi, { bookmarks: oe, onJumpPage: u, onJumpBlock: d, pinned: L, onPinChange: x }),
            /* @__PURE__ */ h(Rk, { active: v }),
            /* @__PURE__ */ h(tw, { menuItemsAt: (Se) => ws(G, Se) }),
            /* @__PURE__ */ h(
              vg,
              {
                paneComposition: U,
                markdownSplit: p,
                assistantSplit: y,
                fixedPanelWidth: w,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: xe
              }
            ),
            ye.on ? /* @__PURE__ */ h(wT, { book: ye }) : null,
            /* @__PURE__ */ h($0, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ h(
              ck,
              {
                mode: ee,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ h(pk, { open: T, onToggle: P.toggleSidebar, issueCount: _.issues.length }),
                leftSlot: /* @__PURE__ */ h(Fk, { edit: we }),
                askSlot: /* @__PURE__ */ h(rr, { place: "side", only: MT }),
                toolsSlot: /* @__PURE__ */ h(rr, { place: "bottom", without: ye.on ? RT : void 0, off: ye.on ? IT : void 0 }),
                spread: { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: ee !== "compare", onToggle: Ut },
                book: {
                  on: ye.on,
                  available: ee !== "compare",
                  zoom: ye.zoom,
                  pageTo: ye.pageTo,
                  shut: ye.shut,
                  tray: /* @__PURE__ */ h(BS, { history: ye.history, desk: ye.desk, lit: ye.lit, onLamp: ye.toggleLamp, sheet: ye.sheet, onSheet: ye.setSheet, light: { lamp: ye.lamp, window: ye.window }, onLight: ye.setLight, paper: ye.paper, onPaper: ye.setPaper, shut: ye.shut, onShut: ye.toggleShut }),
                  onTurn: (Se) => {
                    var ze;
                    return (ze = i.current) == null ? void 0 : ze.turn(Se);
                  },
                  onToggle: ye.toggle,
                  onZoom: (Se) => {
                    var ze;
                    return (ze = i.current) == null ? void 0 : ze.zoomBy(Se);
                  },
                  onZoomReset: () => {
                    var Se;
                    return (Se = i.current) == null ? void 0 : Se.zoomReset();
                  }
                }
              }
            )
          ] }),
          /* @__PURE__ */ D(
            "aside",
            {
              className: "reader-dock",
              hidden: !y,
              "data-dock": S ? "extension" : p ? "panel" : void 0,
              style: S ? { "--reader-dock-width": `${S}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(Vv, { active: v }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: se })
              ]
            }
          )
        ] }),
        p && !w ? /* @__PURE__ */ h(L0, {}) : null,
        /* @__PURE__ */ h(
          Xk,
          {
            session: r,
            zoomDocuments: ie,
            translatedLayout: Be,
            zoomItem: j,
            setZoomItem: Q,
            closeZoom: Te,
            visiblePdfMode: ee
          }
        ),
        /* @__PURE__ */ h(Ok, { menu: He, onClose: Ye, actions: tu, sections: Ae }),
        /* @__PURE__ */ h(my, { extensions: Mr }),
        /* @__PURE__ */ h(fk, {}),
        /* @__PURE__ */ h(AS, { page: s.peekingFrom })
      ]
    }
  ) }) });
}
function oE() {
  return /* @__PURE__ */ h(AT, {});
}
export {
  wo as I,
  vy as N,
  ZT as P,
  oE as R,
  AT as a,
  qw as b,
  QT as c,
  eE as d,
  sb as e,
  Gc as f,
  ay as g,
  oy as h,
  Mc as i,
  ta as j,
  JT as k,
  GT as l,
  Fa as m,
  py as n,
  yy as o,
  YT as p,
  VT as q,
  XT as r,
  tE as s,
  et as t,
  tt as u,
  mm as v,
  rE as w,
  nE as x,
  je as y,
  Kl as z
};
//# sourceMappingURL=ReaderApp-27Jp6v4-.js.map

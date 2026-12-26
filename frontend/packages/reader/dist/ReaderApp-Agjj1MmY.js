var tf = Object.defineProperty;
var Ma = (e) => {
  throw TypeError(e);
};
var nf = (e, t, n) => t in e ? tf(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var ut = (e, t, n) => nf(e, typeof t != "symbol" ? t + "" : t, n), xa = (e, t, n) => t.has(e) || Ma("Cannot " + n);
var wn = (e, t, n) => (xa(e, t, "read from private field"), n ? n.call(e) : t.get(e)), Ra = (e, t, n) => t.has(e) ? Ma("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), Pa = (e, t, n, r) => (xa(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as $, jsx as h, Fragment as Ne } from "react/jsx-runtime";
import { useState as N, useEffect as O, useMemo as q, useCallback as L, useRef as I, useLayoutEffect as Ae, memo as mn, createContext as Kt, useContext as St, Fragment as Fr, forwardRef as rf, useImperativeHandle as Rs, useSyncExternalStore as Vt, Component as of, Suspense as Jn, lazy as pn, useId as Hc } from "react";
import { pdfjs as Fn, Page as sf, Document as af } from "react-pdf";
import { requireAdapter as gn, getReaderAdapters as st } from "./adapters.js";
import { resolveReaderDownloadName as cf, resolveReaderDownloadUrls as lf, READER_PROGRESS_COPY as gt, trimString as xr, READER_DOWNLOAD_ACTIONS as uf, disabledReason as df } from "./runtime/state.js";
import { r as ff, b as hf } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as Fo, isFinishedJobStatus as Bn } from "@retainpdf/domain/job";
import { n as Uc, d as mf, f as io, k as Ia, b as pf, c as gf, j as Ye, p as nt, g as yf, l as tt, i as Br, e as jc, r as bf } from "./reader-regions-H_s1GroA.js";
import { fetchDocumentReading as wf } from "@retainpdf/api/documents";
import { isReaderTransportError as vf, createReaderTransportError as kf, versionBeforeStudy as Sf, rememberBeforeStudy as Tf } from "./contracts.js";
import { toast as Bo, Toaster as Ef } from "sonner";
import { BackIcon as Wc, BAR_ICON as Te, EditIcon as qc, ITEM_ICON as we, EnlargeIcon as Mf, DoneIcon as zn, CloseIcon as mt, CopyIcon as zr, UpIcon as xf, DownIcon as Rf, HistoryIcon as Pf, LoadingIcon as If, SourceIcon as Kc, CompareIcon as Vc, TranslatedIcon as Xc, StudyIcon as Nf, LiveIcon as Af, ArrowDownIcon as _f, FinishedIcon as Lf, MoreIcon as Yc, StickyIcon as Jc, AskIcon as Ps, ImportantOnIcon as Gn, ImportantIcon as Hr, DeleteIcon as Ur, AnnotateIcon as Zn, AttachPageIcon as $f, CropIcon as Cf, VersionsIcon as Of, HighlightIcon as Df, HtmlPageIcon as Ff, UndoIcon as Gc, InkIcon as Na, MarkdownIcon as Bf, QuizIcon as zf, PinnedIcon as jr, PinIcon as Zc, SearchIcon as Qc, SMALL_ICON as Wr, CaretIcon as zo, CARET_ICON as Rr, CaretRightIcon as Hf, PrevIcon as Is, NextIcon as el, ZoomOutIcon as tl, PlusIcon as nl, BoardIcon as rl, PlayIcon as Uf, TraceIcon as jf, HelpIcon as ol, BookmarkedIcon as Wf, BookmarkIcon as qf, SpreadIcon as Kf, BookIcon as Vf, DocDarkIcon as Xf, StackIcon as Yf, RedoIcon as Jf, LampIcon as Gf, ClosedBookIcon as Zf } from "@retainpdf/icons";
import { Button as J, Textarea as Qn, IconButton as Ct, Input as er, SegmentedControl as co } from "@retainpdf/ui";
import { e as sl, m as Qf, a as al, c as eh } from "./markdown-math-B8jhIfTG.js";
import { createPortal as yn, flushSync as th } from "react-dom";
import { recordsOf as nh, buildMaterial as rh, createIndexedDbStore as oh } from "@retainpdf/quiz";
const sh = (...e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, ah = "", ih = Object.freeze({
  progress: "retainpdf-reader-progress"
}), Ns = (e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, kP = (...e) => {
  var n;
  return (((n = st()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, SP = () => {
  var e, t;
  return ((t = (e = st()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, yt = () => gn("defaultReaderDataPort"), Aa = () => gn("defaultReaderPageConfigPort"), _a = {
  get apiPrefix() {
    return yt().apiPrefix;
  },
  fetchProtected: (...e) => yt().fetchProtected(...e),
  loadMarkdownPayload: (e) => yt().loadMarkdownPayload(e),
  loadMarkdownSource: (e) => yt().loadMarkdownSource(e),
  loadMarkdownRange: (e, t, n, r, o) => yt().loadMarkdownRange(e, t, n, r, o),
  loadJobPayload: (e) => yt().loadJobPayload(e),
  loadReaderPayload: (e, t) => yt().loadReaderPayload(e, t),
  loadReaderOptionalArtifacts: (e) => yt().loadReaderOptionalArtifacts(e),
  get liveTranslation() {
    return yt().liveTranslation;
  }
}, il = {
  messageTargetOrigin: () => Aa().messageTargetOrigin(),
  readerJobId: () => Aa().readerJobId()
}, cl = () => {
  var e;
  return ((e = st()) == null ? void 0 : e.liveTranslation) ?? null;
}, fn = () => {
  var t;
  const e = st();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, Qe = () => {
  const e = st();
  if (e != null && e.sessionData) return e.sessionData;
  const t = e == null ? void 0 : e.defaultReaderDataPort;
  if (!t) throw new Error("Reader adapter missing: defaultReaderDataPort (call setReaderAdapters)");
  return {
    loadReaderPayload: t.loadReaderPayload,
    // 旧宿主 / 测试替身可能没有这个方法：缺了就是 undefined，session 照旧一并加载。
    loadReaderOptionalArtifacts: t.loadReaderOptionalArtifacts,
    loadJobPayload: t.loadJobPayload,
    fetchDocumentByJobId: (...n) => gn("fetchDocumentByJobId")(...n),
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
}, ch = (...e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, lh = () => {
  var e, t;
  return ((t = (e = st()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, uh = (...e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, dh = (...e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? cf(...e);
}, fh = (...e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? lf(...e);
}, hh = (...e) => gn("downloadProtectedResource")(...e), mh = (...e) => gn("failDownloadToast")(...e), TP = (e, t) => gn("resolveMarkdownAssetUrl")(e, t), La = "/api/v1", ll = 2 * 1024 * 1024, ph = [500, 2e3];
function ul(e, { onFailure: t, retryDelays: n = ph } = {}) {
  const r = new Fn.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
  let s = !1, a = !1;
  const i = async (c, l) => {
    for (let u = 0; ; u += 1) {
      let d;
      try {
        d = await e.fetchRange(c, l);
      } catch (f) {
        if (s) return;
        if (u < n.length) {
          if (await new Promise((m) => setTimeout(m, n[u])), s) return;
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
let $a = !1;
function dl() {
  if ($a)
    return;
  const e = fn().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Fn.GlobalWorkerOptions.workerSrc = e, $a = !0);
}
const gh = 48 * 1024 * 1024;
function yh(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const bh = 2, ot = /* @__PURE__ */ new Map();
function Ho(e, t) {
  ot.delete(e), ot.set(e, t);
}
function Ca(e) {
  if (ot.size < bh) return;
  const t = ot.keys().next().value;
  t && ot.delete(t);
}
async function wh(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function As(e, t = fn().fetchProtected, n = {}) {
  var u, d, f, m, k, b, p, w, y;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (ot.has(r)) {
    const v = ot.get(r);
    return Ho(r, v), v;
  }
  const o = new AbortController(), s = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", s, { once: !0 });
  let a;
  try {
    a = await t(r, { signal: o.signal });
  } finally {
    (k = (m = n.signal) == null ? void 0 : m.removeEventListener) == null || k.call(m, "abort", s);
  }
  if (!a.ok) {
    const v = new Error(`读取 PDF 失败 (${a.status})`);
    v.status = a.status;
    const g = await wh(a);
    throw g && (v.reason = g), v;
  }
  const i = vh(r, a, t);
  if (i) {
    o.abort();
    const v = { ranged: i };
    return Ca(), ot.set(r, v), v;
  }
  (p = (b = n.signal) == null ? void 0 : b.addEventListener) == null || p.call(b, "abort", s, { once: !0 });
  let c;
  try {
    c = await a.arrayBuffer();
  } finally {
    (y = (w = n.signal) == null ? void 0 : w.removeEventListener) == null || y.call(w, "abort", s);
  }
  const l = { data: new Uint8Array(c) };
  return ot.has(r) ? Ho(r, l) : (Ca(), ot.set(r, l)), l;
}
function vh(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), s = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), a = `${r.get("content-encoding") || ""}`.trim();
  return !s || a || !Number.isFinite(o) || o < gh ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const kh = { file: null, loading: !1, error: "" }, Sh = { file: null, loading: !0, error: "" };
function Th(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = N(null);
  if (O(() => {
    if (t || !n) return;
    const a = ot.get(n);
    if (a) {
      Ho(n, a);
      return;
    }
    const i = new AbortController();
    return As(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return kh;
  if ((r == null ? void 0 : r.url) === n) return r;
  const s = ot.get(n);
  return s ? { file: s, loading: !1, error: "" } : Sh;
}
async function fl(e, t) {
  dl();
  const n = await As(Ns(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = fn(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: ll,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await Fn.getDocument({ ...o, data: n.data }).promise;
  let s = () => {
  };
  const a = new Promise((c, l) => s = l);
  a.catch(() => {
  });
  const i = Fn.getDocument({ ...o, range: ul(n.ranged, { onFailure: (c) => s(c) }) });
  try {
    return await Promise.race([i.promise, a]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function Eh() {
  const e = () => {
    var r;
    return ff(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = N(e);
  return O(() => {
    var i, c, l, u;
    const r = () => n(e()), o = (c = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : c.bind(globalThis.history), s = (u = (l = globalThis.history) == null ? void 0 : l.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let a = !1;
    if (o && s)
      try {
        const d = (f) => function(...m) {
          const k = f.apply(this, m);
          return r(), globalThis.dispatchEvent(new Event("pushstate")), globalThis.dispatchEvent(new Event("replacestate")), globalThis.dispatchEvent(new Event("locationchange")), k;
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
function Mh() {
  const e = Eh(), t = q(() => uh(il), [e]), n = q(() => lh(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function xh(e) {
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
  }), f = c.documentId === t ? c.jobId : "", m = u.documentId === t ? u.jobId : "", k = n || f, [b, p] = N({
    jobId: "",
    documentId: ""
  }), w = b.jobId === k ? b.documentId : "", y = t || w, v = !!t && !k, [g, S] = N(null), T = (g == null ? void 0 : g.sessionIdentity) === r && g.documentId === y ? g : null, M = v || !!T, A = L((R) => {
    const E = `${R.documentId || ""}`.trim();
    if (!E || s.current && s.current !== E) return;
    if (!s.current && a.current)
      p({
        jobId: a.current,
        documentId: E
      });
    else if (!s.current)
      return;
    const x = `${R.revision || ""}`.trim() || `${Date.now()}`;
    S({
      documentId: E,
      revision: x,
      sessionIdentity: o.current
    }), i();
  }, []);
  O(() => {
    S((R) => R && R.sessionIdentity !== r ? null : R);
  }, [r]);
  const P = L((R) => {
    switch (R.type) {
      case "resolved-document-job":
        l({ documentId: R.documentId, jobId: R.jobId });
        break;
      case "cleared-resolved-document-job":
        l({ documentId: "", jobId: "" });
        break;
      case "missing-document-job":
        d({ documentId: R.documentId, jobId: R.jobId });
        break;
      case "resolved-job-document":
        p((E) => E.jobId === R.jobId && E.documentId === R.documentId ? E : { jobId: R.jobId, documentId: R.documentId });
        break;
      case "committed-source":
        S({
          documentId: R.documentId,
          revision: R.revision,
          sessionIdentity: R.sessionIdentity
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
    sessionJobId: k,
    resolvedJobDocument: b,
    setResolvedJobDocument: p,
    jobDocumentId: w,
    documentId: y,
    sourceOnly: v,
    committedDocumentSource: g,
    setCommittedDocumentSource: S,
    activeCommittedDocumentSource: T,
    sourceViewOnly: M,
    refreshCommittedDocument: A,
    applyIdentityEvent: P
  };
}
function Oa(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Rh(e) {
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
function Da(e, t) {
  return Ns(Fo(e, t));
}
function hl(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function Ph(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const s = `${o || ""}`.trim();
    if (s && !hl(s, t))
      return s.replace(/\.pdf$/i, "");
  }
  return "";
}
function Uo({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: ih.progress,
        stage: n,
        percent: e,
        text: t
      },
      il.messageTargetOrigin()
    );
  } catch {
  }
}
function Pr(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), Uo({ percent: t, text: n, stage: r });
}
function Ih(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: s,
    closingRef: a
  } = e, [i, c] = N(null), [l, u] = N(null), [d, f] = N(""), [m, k] = N(0), b = d === n ? i : null, p = d === n ? l : null, w = Oa(b), y = Bn(w), v = L(() => {
    k((P) => P + 1);
  }, []), g = L((P) => {
    c(P.jobPayload), u(P.manifestPayload), f(P.sessionIdentity);
  }, []), S = L((P) => {
    c(null), u(null), f(P);
  }, []), T = I(""), M = I(""), A = L(async () => {
    const P = o.current;
    if (!P || T.current === P) return;
    const R = Qe().loadJobPayload;
    if (typeof R != "function") return;
    const E = s.current.value;
    T.current = P;
    try {
      const x = await R(P);
      if (a.current || s.current.value !== E || o.current !== P || !x || typeof x != "object")
        return;
      const _ = Oa(x);
      c(x), f(r.current), !Bn(_) && M.current === P && (M.current = ""), _ === "succeeded" && M.current !== P && (M.current = P, k((D) => D + 1));
    } catch {
    } finally {
      T.current === P && (T.current = "");
    }
  }, []);
  return O(() => {
    M.current = "";
  }, [n]), O(() => {
    if (!t || y || !b) return;
    const P = window.setInterval(() => {
      document.visibilityState !== "hidden" && A();
    }, 1e3);
    return () => window.clearInterval(P);
  }, [y, A, b, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: b,
    scopedManifestPayload: p,
    jobStatus: w,
    jobTerminal: y,
    jobRefreshRevision: m,
    refreshJobArtifacts: v,
    refreshJobStatus: A,
    publishPayload: g,
    clearPayload: S
  };
}
function jo(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function Nh(e, t) {
  e(t), jo(t);
}
function Ah(e) {
  const [t, n] = N(e ? "source" : "compare"), r = L((s) => {
    e && s !== "source" || (n(s), jo(s));
  }, [e]), o = L((s) => {
    Nh(n, s);
  }, []);
  return O(() => (e && document.documentElement.classList.add("reader-source-only"), jo(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Fa(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function _h(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Fa(n.active_job_id),
    activeVersionId: Fa(n.active_version_id)
  };
}
function Lh(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function $h(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: s
  } = e;
  return t && r && n === o && !s ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function Ch(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const Oh = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function Dh(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = Oh.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function Fh(e) {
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
async function Wo(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: s, setBoot: a } = e;
  if (!t || s.isInactive())
    return null;
  Pr(a, r, n, "download");
  const i = await As(t, fn().fetchProtected, {
    signal: s.signal
  });
  return s.isInactive() ? null : (Pr(a, o, n, "download"), i);
}
async function Bh(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Pr(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let s = null, a = null;
  t && o.push(
    Wo({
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
    Wo({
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
function zh(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function Hh({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = wf,
  location: o = globalThis.location
}) {
  let s;
  try {
    const a = await r(e, t);
    s = `${(a == null ? void 0 : a.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return s === n || !o ? !1 : (o.replace(zh(o.href, t, s)), !0);
}
function Uh(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Fe = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, _s = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Fe(t[0]), Fe(t[1]), Fe(t[2])];
};
function vn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (s) => Math.round(Math.min(255, Math.max(0, s * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function ml(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Fe(t.index));
  if (n < 0 || !(Fe(t.width) > 0) || !(Fe(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(Fe) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: _s(c.fill) }] : [];
  }), o = Ba(t.blocks), s = lo(t.erase), a = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: lo([c.cover])[0] ?? null, rules: lo(c.rules), blocks: Ba(c.blocks) }] : [];
  });
  return { index: n, width: Fe(t.width), height: Fe(t.height), covers: r, blocks: o, erase: s, tables: a };
}
function lo(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Fe) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: _s(n.fill) }] : [];
  });
}
function Ba(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = Fe(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((s) => {
      const a = s, i = (Array.isArray(a.items) ? a.items : []).flatMap((c) => {
        const l = c;
        return typeof l.tex == "string" ? [{
          x: Fe(l.x),
          tex: l.tex,
          display: !!l.display,
          w: Fe(l.w),
          h: Fe(l.h),
          d: Fe(l.d),
          ...typeof l.svg == "string" && l.svg ? { svg: l.svg } : {}
        }] : typeof l.t == "string" && l.t ? [{
          x: Fe(l.x),
          t: l.t,
          ...l.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof l.font == "string" && l.font ? { font: l.font } : {}
        }] : [];
      });
      return { text: `${a.text || ""}`, x: Fe(a.x), baseline: Fe(a.baseline), width: Fe(a.width), justified: !!a.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: _s(n.color), lines: o }];
  });
}
function jh(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const s = ml(o);
    s && r.set(s.index + 1, s);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function Wh(e, t = fetch) {
  var a;
  const n = new URL(e, (a = globalThis.location) == null ? void 0 : a.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Fe(i.weight) || 400, url: new URL(i.url, n).href }] : []), s = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return jh(s, o);
}
const qh = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), Kh = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function Vh(e) {
  const t = `${e || ""}`.trim();
  return qh.has(t) ? t : "not_kept";
}
const za = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, Xh = (e) => `RPR ${e}`;
async function qo(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const s = za(await o.json()) ?? {}, a = s.generate && typeof s.generate == "object" ? s.generate : null, i = a && a.url ? { method: `${a.method || "POST"}`, url: `${a.url}`, body: a.body ?? null } : null;
  if (!s.available) return { available: !1, reason: Vh(s.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const w of Array.isArray(s.pages) ? s.pages : []) {
    const y = w, v = Math.floor(Fe(y.index));
    v >= 0 && c.set(v + 1, `${y.url || `${r}/pages/${v}`}`);
  }
  const l = (Array.isArray(s.fonts) ? s.fonts : []).flatMap((w) => {
    const y = w;
    return y.family && y.url ? [{ key: `${y.key || ""}` || void 0, family: Xh(`${y.family}`), weight: Fe(y.weight) || 400, url: `${y.url}` }] : [];
  }), u = new Set((Array.isArray(s.features) ? s.features : []).map((w) => `${w}`)), d = !u.has("erase") && s.background && typeof s.background == "object" ? s.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((w) => Math.floor(Fe(w))) : [], m = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(w) {
      const y = f.indexOf(w - 1);
      return y >= 0 ? y + 1 : null;
    }
  } : null, k = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new Map(), p = {
    schema: `${s.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: m,
    loadPage(w) {
      const y = c.get(w);
      if (!y) return Promise.resolve(null);
      let v = k.get(w);
      return v || (v = n(y).then(async (g) => g.ok ? ml(za(await g.json())) : null).catch(() => null), k.set(w, v)), v;
    },
    loadMath(w) {
      let y = b.get(w);
      return y || (y = n(`${r}/${w.replace(/^\/+/, "")}`).then(async (v) => v.ok ? v.text() : null).catch(() => null), b.set(w, y)), y;
    },
    async loadFont(w) {
      const y = await n(w.url);
      if (!y.ok) throw new Error(`字体 HTTP ${y.status}`);
      return y.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: p };
}
function Yh(e, t = fetch) {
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
function pl(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const Ha = /* @__PURE__ */ new Set();
async function Jh(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (Ha.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), Ha.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function gl(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (s) => ({ font: s, ok: await Jh(s, t) })));
  return !!n && r.every(({ font: s, ok: a }) => a || s.family !== n);
}
function Gh() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const Zh = 5e3, Qh = 360;
function yl() {
  try {
    const e = _a.fetchProtected;
    return {
      apiPrefix: _a.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? Ns(t) : t, n))
    };
  } catch {
    return null;
  }
}
function em(e, t) {
  const [n, r] = N({ status: "idle" }), [o, s] = N(0), a = I(Gh()).current, i = I(yl()).current;
  O(() => {
    if (!a && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (a) {
        const k = await Wh(a);
        d = k ? Yh(k) : null;
      } else {
        const k = await qo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!k.source) {
          if (u) {
            const b = Kh.has(k.reason || "");
            r((p) => p.status === "generating" || b ? { status: "generating" } : { status: "unavailable", reason: k.reason || "not_kept", generate: k.generate });
          }
          return;
        }
        d = k.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, m = await gl(f.fonts, (k) => f.loadFont(k));
      if (u) {
        if (!m) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: pl(f.fonts) });
      }
    })().catch((d) => {
      console.warn("[render-layout] 版面没读到：", d), u && r({ status: "unavailable", reason: "failed", generate: null });
    }), () => {
      u = !1;
    };
  }, [a, t, e, i, o]);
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
  return O(() => {
    if (n.status !== "generating" || !i) return;
    let u = 0;
    const d = setInterval(() => {
      if (u += 1, u > Qh) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      qo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), s((m) => m + 1));
      }).catch(() => {
      });
    }, Zh);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const tm = 3e3, nm = ["erase", "tables"];
function rm(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function om(e) {
  return !!(e && e.fonts.length && nm.every((t) => e.features.has(t)));
}
async function sm(e, { signal: t, waitMs: n = tm } = {}) {
  const r = yl();
  if (!e || !r || rm()) return null;
  const o = (async () => {
    const c = (await qo(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !om(c) || t != null && t.aborted ? null : await gl(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: pl(c.fonts) } : null;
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
const or = {
  regions: null,
  metadata: null
};
function am(e) {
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
    switchSessionMode: m,
    jobRefreshRevision: k,
    sessionEpochRef: b,
    closingRef: p,
    activeLoadAbortRef: w
  } = e, [y, v] = N(""), [g, S] = N(""), [T, M] = N(null), [A, P] = N(null), [R, E] = N(null), [x, _] = N(!1), [D, C] = N(""), [U, K] = N([]), [Y, te] = N(!1), [oe, Q] = N(() => ({
    source: null,
    translated: null
  })), [ue, me] = N(
    or
  ), [ve, G] = N({
    loading: !0,
    percent: 4,
    text: gt.boot,
    stage: "progress",
    failed: !1
  });
  return O(() => {
    const de = new AbortController(), xe = b.current.value, ye = Fh({
      sessionEpochRef: b,
      closingRef: p,
      abort: de,
      sessionEpoch: xe
    });
    w.current = de;
    const ce = Qe();
    if (p.current)
      return de.abort(), () => {
        w.current === de && (w.current = null);
      };
    let ke = !1;
    function W(X, ie) {
      ye.markFailed(), te(!0), G({
        loading: !1,
        percent: 100,
        text: X,
        stage: "failed",
        failed: !0
      }), Uo({ percent: 100, text: ie, stage: "failed" });
    }
    function Z() {
      _(!0), ke || te(!0), G({
        loading: !1,
        percent: 100,
        text: gt.ready,
        stage: "ready",
        failed: !1
      }), Uo({ percent: 100, text: gt.ready, stage: "ready" });
    }
    function se() {
      return l != null && l.documentId ? Da(
        l.documentId,
        l.revision
      ) : sh() ? ah : ce.resolveResourceUrl(Fo(r));
    }
    async function fe() {
      var ee;
      let X = { activeJobId: "", activeVersionId: "" };
      try {
        const re = await ((ee = ce.fetchDocument) == null ? void 0 : ee.call(ce, r));
        re && (X = _h(re));
      } catch {
      }
      const ie = Lh({
        link: X,
        rejectedDocumentJobId: s,
        hasCommittedSource: !!l
      });
      if (ie.kind === "follow-active-job") {
        if (ye.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: ie.jobId
        }), ie.activeVersionId ? (l || u({
          type: "committed-source",
          documentId: r,
          revision: ie.activeVersionId,
          sessionIdentity: c
        }), m("source")) : m("compare");
        return;
      }
      if (ie.kind === "open-committed-source") {
        if (ye.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: ie.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const V = se();
      if (ye.isInactive()) return;
      v(V), S(""), C(""), f(c);
      const z = await Wo({
        url: V,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: ye,
        setBoot: G
      });
      if (!ye.isInactive()) {
        if (!z) {
          W("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        M(z), Z();
      }
    }
    async function B() {
      var Je;
      const X = !l, ie = !!(X && ce.loadSessionSnapshot && ce.loadReaderOptionalArtifacts), V = ie ? ce.loadReaderOptionalArtifacts(t) : null, z = await ((Je = ce.loadSessionSnapshot) == null ? void 0 : Je.call(ce, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: X && !ie
      })), ee = z ? {
        jobPayload: z.sourcePayload,
        manifestPayload: z.manifestPayload,
        readerMetadata: z.readerMetadata,
        regionsPayload: z.regions,
        readerErrors: z.readerErrors
      } : await ce.loadReaderPayload(t, {
        includeOptionalArtifacts: X
      });
      if (ye.isInactive()) return;
      let re = null;
      if (n && !r)
        if (z && z.linkedDocument !== void 0)
          re = z.linkedDocument;
        else {
          try {
            re = await ce.fetchDocumentByJobId(La, t);
          } catch {
          }
          if (ye.isInactive()) return;
        }
      const be = Rh(ee.jobPayload) || `${(re == null ? void 0 : re.document_id) || ""}`.trim();
      be && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: be
      });
      const Ee = $h({
        payloadDocumentId: be,
        linkedActiveJobId: `${(re == null ? void 0 : re.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(re == null ? void 0 : re.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (Ee.kind === "restore-committed-source") {
        if (ye.isInactive()) return;
        u({
          type: "committed-source",
          documentId: Ee.documentId,
          revision: Ee.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const Re = ce.resolveReaderSourcePdf(ee.manifestPayload), he = ce.resolveReaderTranslatedPdfUrl(ee.jobPayload, ee.manifestPayload), le = typeof Re == "string" ? Re : ce.resolveReaderArtifactUrl(Re), Se = r || be, Pe = l != null && l.documentId ? Da(
        l.documentId,
        l.revision
      ) : le || (Se ? ce.resolveResourceUrl(Fo(Se)) : ""), Ie = l ? "" : he || "";
      v(Pe || ""), S(Ie), C(Ph(ee.jobPayload, t)), d({
        jobPayload: ee.jobPayload || null,
        manifestPayload: ee.manifestPayload || null,
        sessionIdentity: c
      });
      let ze = null;
      const _e = () => (ze = Ie ? sm(t, { signal: ye.signal }) : Promise.resolve(null), Bh({
        sourceFinal: Pe || "",
        translatedFinal: ze.then((Ge) => Ge ? "" : Ie),
        fence: ye,
        setBoot: G
      })), rt = !!(Pe || Ie), qe = V && rt ? _e() : null;
      qe == null || qe.catch(() => {
      });
      const it = (Ge) => {
        ye.isInactive() || (K(l ? [] : Uc(Ge.regionsPayload)), Q(l ? { source: null, translated: null } : mf(Ge.readerMetadata)), me(l ? or : Ge.readerErrors ?? or), te(!0));
      };
      if (V ? (ke = !0, V.then(it)) : it(ee), !rt) {
        W(gt.failed, gt.failed);
        return;
      }
      const Ke = await (qe ?? _e());
      if (Ke.status !== "inactive") {
        if (Ke.status === "incomplete") {
          W("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        M(Ke.sourceBytes), P(Ke.translatedBytes), E(await ze ?? null), Z();
      }
    }
    async function F() {
      _(!1), M(null), P(null), E(null), K([]), te(!1), Q({ source: null, translated: null }), me(or), Pr(G, 8, gt.metadata, "metadata");
      try {
        if (a) {
          await fe();
          return;
        }
        if (!t) {
          W(gt.failed, gt.failed);
          return;
        }
        await B();
      } catch (X) {
        if (ye.isClosedOrStale() || (X == null ? void 0 : X.name) === "AbortError") return;
        ye.markFailed();
        const ie = Number(X == null ? void 0 : X.status), V = `${(X == null ? void 0 : X.reason) || ""}`, z = Dh({ status: ie, reason: V, sessionJobId: t });
        if (z && (await Hh({
          apiPrefix: La,
          documentId: z,
          expiredJobId: t
        }) || ye.isClosedOrStale()))
          return;
        if (Ch({
          status: ie,
          reason: V,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), m("source");
          return;
        }
        const ee = X instanceof Error ? X.message : gt.failed;
        W(ee, ee);
      }
    }
    return F(), () => {
      de.abort(), w.current === de && (w.current = null);
    };
  }, [t, r, o, s, a, i, l, k, n, c, u, d, f, m]), {
    sourceUrl: y,
    translatedUrl: g,
    sourceFile: T,
    translatedFile: A,
    translatedLayout: R,
    assetsReady: x,
    title: D,
    regions: U,
    regionsSettled: Y,
    readerMetadata: oe,
    readerErrors: ue,
    boot: ve
  };
}
function im() {
  const e = I(!1), t = I(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: s } = Mh(), a = I({ identity: "", value: 0 });
  a.current.identity !== s && (a.current = {
    identity: s,
    value: a.current.value + 1
  }, e.current = !1);
  const i = I(s), c = I(""), l = I(""), u = I(() => {
  }), d = L(() => u.current(), []), f = xh({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: s,
    sessionIdentityRef: i,
    documentIdRef: c,
    sessionJobIdRef: l,
    switchToSourceMode: d
  }), {
    sessionJobId: m,
    documentId: k,
    sourceOnly: b,
    sourceViewOnly: p
  } = f, { mode: w, setMode: y, switchSessionMode: v } = Ah(p);
  u.current = () => {
    v("source");
  }, i.current = s, c.current = k, l.current = m;
  const g = Ih({
    sessionJobId: m,
    sessionIdentity: s,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: a,
    closingRef: e
  }), {
    scopedJobPayload: S,
    scopedManifestPayload: T,
    jobStatus: M,
    jobTerminal: A,
    jobRefreshRevision: P,
    refreshJobArtifacts: R,
    refreshJobStatus: E
  } = g, x = am({
    sessionJobId: m,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: b,
    locationKey: n,
    sessionIdentity: s,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: g.publishPayload,
    clearPayload: g.clearPayload,
    switchSessionMode: v,
    jobRefreshRevision: P,
    sessionEpochRef: a,
    closingRef: e,
    activeLoadAbortRef: t
  }), _ = L(() => {
    var C;
    e.current = !0, (C = t.current) == null || C.abort();
  }, []), D = q(
    () => ({
      fetchProtected: Qe().fetchProtected,
      jobId: m,
      jobPayload: S,
      manifestPayload: T,
      sourceUrl: x.sourceUrl,
      translatedUrl: x.translatedUrl,
      sourceOnly: p
    }),
    [m, S, T, x.sourceUrl, x.translatedUrl, p]
  );
  return {
    jobId: m,
    jobStatus: M,
    workflow: `${(S == null ? void 0 : S.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: A,
    documentId: k,
    sessionIdentity: s,
    sourceOnly: b,
    mode: w,
    setMode: y,
    sourceUrl: x.sourceUrl,
    translatedUrl: x.translatedUrl,
    sourceFile: x.sourceFile,
    translatedFile: x.translatedFile,
    translatedLayout: x.translatedLayout,
    assetsReady: x.assetsReady,
    boot: x.boot,
    title: x.title,
    regions: x.regions,
    regionsSettled: x.regionsSettled,
    readerMetadata: x.readerMetadata,
    readerErrors: x.readerErrors,
    download: D,
    refreshJobArtifacts: R,
    refreshJobStatus: E,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: _
  };
}
const Ir = 300, cm = 560, lm = 248, um = (e) => e - Ir >= cm;
function dm({ width: e, room: t, pages: n, compare: r = !1 }) {
  if (t <= 0) return { pad: 0, blank: 0 };
  const o = e + t, s = r ? 2 : 1, a = (t + n / 2 - o / (2 * s)) / (1 - 1 / (2 * s)), i = Math.round(Math.max(0, Math.min(t, o - n * s, a)));
  return { pad: i, blank: Math.round(i + Math.max(0, (o - i) / s - n) / 2) };
}
const fm = 160, hm = 8, mm = 0;
function pm(e = !1) {
  const t = I(null), [n, r] = N(null), [o, s] = N(mm), a = L((l) => {
    t.current = l, r(l);
  }, []);
  O(() => {
    const l = n;
    if (!l || typeof ResizeObserver > "u")
      return;
    const u = (f) => {
      !Number.isFinite(f) || f < fm || s((m) => Math.abs(m - f) < hm ? m : f);
    }, d = new ResizeObserver((f) => {
      var m, k;
      u(((k = (m = f[0]) == null ? void 0 : m.contentRect) == null ? void 0 : k.width) ?? l.clientWidth);
    });
    return d.observe(l), u(l.clientWidth), () => d.disconnect();
  }, [n]);
  const i = um(o), c = e && i ? Ir : 0;
  return {
    shellRef: t,
    shellEl: n,
    shellWidth: o - c,
    notesRoom: c,
    notesFit: i,
    bindShell: a
  };
}
function gm(e) {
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
const uo = { source: 0, translated: 0 };
function ym(e, t) {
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
    pages: uo
  })), [m, k] = N(() => ({ identity: l, tick: 0 })), b = d.identity === l ? d.pages : uo, p = m.identity === l ? m.tick : 0, w = gm({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!s,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: y } = w, v = L((E, x) => {
    u.current === l && f((_) => {
      const D = _.identity === l ? _.pages : uo;
      return D[x] === E && _.identity === l ? _ : {
        identity: l,
        pages: { ...D, [x]: E }
      };
    });
  }, [l]), g = I(null), S = L(() => {
    g.current && clearTimeout(g.current);
    const E = l;
    g.current = setTimeout(() => {
      g.current = null, u.current === E && k((x) => ({
        identity: E,
        tick: x.identity === E ? x.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  O(() => (g.current && (clearTimeout(g.current), g.current = null), f((E) => E.identity === l && E.pages.source === 0 && E.pages.translated === 0 ? E : { identity: l, pages: { source: 0, translated: 0 } }), k((E) => E.identity === l && E.tick === 0 ? E : { identity: l, tick: 0 }), () => {
    g.current && (clearTimeout(g.current), g.current = null);
  }), [l]);
  const T = q(
    () => Math.max(b.source, b.translated),
    [b]
  ), M = y === "translated" ? b.translated : b.source || b.translated, A = t == null ? void 0 : t.userZoom, P = t == null ? void 0 : t.shellWidth, R = `${l}-${p}-${A}-${n}-${b.source}-${b.translated}-${P}`;
  return {
    ...w,
    numPagesByPane: b,
    hudNumPages: T,
    primaryNumPages: M,
    metricsTick: p,
    onNumPages: v,
    onMetrics: S,
    rowSyncRevision: R
  };
}
const $e = "data-reader-page", Ce = "data-reader-pane", qr = "data-natural-height", bl = "reader-react-root", Ls = "reader-react-grid", wl = "reader-react-scroll-shell", pt = "reader-react-pdf-pane", vl = "reader-react-pdf-page", Nr = "reader-react-pdf-page-placeholder", $s = "reader-react-pdf-page-slot";
function Ft(e, t) {
  const n = e != null ? `[${$e}="${e}"]` : `[${$e}]`;
  return t ? `${n}[${Ce}="${t}"]` : n;
}
function Kr() {
  return `.${$s}[${$e}]`;
}
function Vr(e) {
  return Number(e.getAttribute($e));
}
const kl = 0.25, Ar = 1, bm = 0.05, tr = 0.5, wm = 16, vm = 8, Sl = wm + vm, km = 720;
function sn() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Tl(e) {
  return Number.isFinite(e) && e < km;
}
function rn(e, t = Number.POSITIVE_INFINITY) {
  return Tl(t) && (e === "source" || e === "translated") ? Ar : tr;
}
function kt(e) {
  return Number.isFinite(e) ? Math.min(Ar, Math.max(kl, e)) : tr;
}
function Hn(e, t) {
  const n = kt(Number(e) + t * bm);
  return Math.round(n * 100) / 100;
}
function Sm(e) {
  return Math.round(kt(e) * 100);
}
function El(e) {
  const n = (Number(e) || 0) - Sl;
  return Math.max(160, Math.floor(n));
}
function Ml(e, t = tr) {
  const n = kt(t);
  return El((Number(e) || 0) * n);
}
function Tm(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${Ce}]`)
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
const Em = 8;
function Mm(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Em ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const xl = 200, Cs = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], Ua = "wove";
function xm(e) {
  var t;
  return (t = Cs.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const Rm = 960;
function Pm(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function Im(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < Rm ? "off" : e;
}
function Rl(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Nm(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function ja(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), s = Nm(Rl(e, n) + t, n);
  return Math.min(o, Math.max(1, s));
}
const Am = [
  "markdown",
  "annotations",
  "whiteboard"
], _m = Am;
function Pl(e) {
  return _m.includes(e);
}
const Lm = "retainpdf:reader:view:v1:", Wa = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), $m = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function Il() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Ko(e) {
  return `${e || ""}`.trim();
}
function Cm({
  documentId: e,
  jobId: t
}) {
  const n = Ko(e);
  if (n) return `document:${n}`;
  const r = Ko(t);
  return r ? `job:${r}` : "";
}
function Nl(e) {
  const t = Ko(e);
  return t ? `${Lm}${t}` : "";
}
function Om(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function Dm(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!Wa.has(t) || !Wa.has(n) || t === n))
    return { left: t, right: n };
}
function Fm(e) {
  return e === null ? null : Pl(e) ? e : void 0;
}
function Bm(e) {
  return $m.has(e) ? e : void 0;
}
function Al(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = Om(t.anchor), r = Number(t.zoom), o = Bm(t.mode), s = Pm(t.spread), a = xm(t.bookPaper), i = Number(t.bookZoom), c = Dm(t.splitLayout), l = Fm(t.assistantPanel);
  return {
    schema: "retainpdf_reader_view_v1",
    ...n ? { anchor: n } : {},
    ...Number.isFinite(r) ? { zoom: Math.max(0.25, Math.min(1, r)) } : {},
    ...o !== void 0 ? { mode: o } : {},
    ...s !== void 0 ? { spread: s } : {},
    ...t.book === !0 ? { book: !0 } : {},
    ...a ? { bookPaper: a } : {},
    ...i > 1 ? { bookZoom: Math.min(4, i) } : {},
    ...c !== void 0 ? { splitLayout: c } : {},
    ...l !== void 0 ? { assistantPanel: l } : {},
    updatedAt: Number.isFinite(Number(t.updatedAt)) ? Number(t.updatedAt) : 0
  };
}
function We(e, t = Il()) {
  const n = Nl(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? Al(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function It(e, t, n = Il()) {
  const r = Nl(e);
  if (!r || !n) return null;
  const o = We(e, n), s = Al({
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
function zm(e, t, n = "") {
  var f;
  const [r, o] = N(() => {
    var m;
    return ((m = We(n)) == null ? void 0 : m.zoom) ?? rn(e, sn());
  }), s = I(r), a = I(n);
  s.current = r;
  const i = I(1), c = I(((f = We(n)) == null ? void 0 : f.zoom) !== void 0);
  O(() => {
    var b;
    if (a.current === n) return;
    a.current = n;
    const m = (b = We(n)) == null ? void 0 : b.zoom;
    c.current = m !== void 0;
    const k = m ?? rn(e, sn());
    i.current = 1, s.current = k, o(k);
  }, [e, n]), O(() => {
    if (c.current) return;
    const m = rn(e, sn()), k = s.current;
    Math.abs(m - k) < 5e-4 || (i.current = 1, s.current = m, o(m));
  }, [e]);
  const l = L((m, k) => {
    const b = kt(m), p = s.current;
    Math.abs(b - p) < 5e-4 || (i.current = (k == null ? void 0 : k.keepScroll) === !1 ? 1 : b / (p || 1), s.current = b, c.current = !0, It(a.current, { zoom: b }), o(b));
  }, []), u = L((m) => {
    l(Hn(s.current, m));
  }, [l]), d = L((m) => {
    l(rn(m));
  }, [l]);
  return Ae(() => {
    const m = i.current;
    Math.abs(m - 1) < 1e-3 || (i.current = 1, Tm(t == null ? void 0 : t.current, m));
  }, [r, t]), { userZoom: r, onZoomChange: l, stepZoom: u, resetZoom: d };
}
function Hm(e, t) {
  const [n, r] = N(() => {
    var u;
    return ((u = We(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = I(n === "off" ? "cover" : n), s = I(e), a = I(n);
  a.current = n;
  const i = I(t);
  i.current = t, O(() => {
    var d;
    if (s.current === e) return;
    s.current = e;
    const u = ((d = We(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const c = L((u) => {
    var d;
    u !== a.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), a.current = u, It(s.current, { spread: u }), r(u));
  }, []), l = L(() => {
    c(a.current === "off" ? o.current : "off");
  }, [c]);
  return { spread: n, setSpread: c, toggleSpread: l };
}
const Um = 160, jm = 3e-3, qa = 50, Wm = 16, qm = 800;
function Km(e, t = 0) {
  const n = t === 1 ? Wm : t === 2 ? qm : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-qa, Math.min(qa, r));
  return Math.exp(-o * jm);
}
function Vm(e, t, n = 0) {
  return kt(e * Km(t, n));
}
function Xm(e) {
  return Math.round(kt(e) * 100) / 100;
}
function Ym(e, t, n) {
  const r = kt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return kt(t) / r;
  const s = (o + Sl) / r;
  return El(s * kt(t)) / o;
}
function Jm(e) {
  return Array.from(e.querySelectorAll(Kr()));
}
function Gm(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function Zm(e, t, n) {
  let r = null;
  for (const a of Jm(e)) {
    const i = a.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = Gm(i, t, n);
    if ((!r || c < r.distance) && (r = { el: a, rect: i, distance: c }), c === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: s } = r;
  return {
    page: o.getAttribute($e) || "",
    pane: o.getAttribute(Ce) || "",
    fracX: (t - s.left) / s.width,
    fracY: (n - s.top) / s.height,
    clientX: t,
    clientY: n,
    pageWidth: s.width
  };
}
function Qm(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function _l(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${Kr()}[${$e}="${t.page}"][${Ce}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, s = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(s) >= 0.5 && (Qm(n, e).scrollLeft += s);
}
function ep(e, t, n, r) {
  const o = e.querySelector(`.${Ls}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const s = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - s.left}px ${r - s.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function kn(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const tp = 600, np = 1e3;
function rp(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const s = new r.ResizeObserver(() => {
    o || _l(e, t);
  });
  s.observe(n);
  const a = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, a, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), np);
  function l() {
    if (!o) {
      o = !0, s.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, a, { capture: !0 });
    }
  }
  return l;
}
function op(e, t, n) {
  const r = I(t);
  r.current = t;
  const o = I(n);
  o.current = n;
  const s = I(null), a = I(null), i = I(null);
  O(() => {
    if (!e) return;
    const c = () => {
      const u = s.current;
      if (s.current = null, !u) return;
      const d = Xm(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        kn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        a.current === f && (a.current = null, kn(f.grid));
      }, tp), a.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var m, k;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = s.current;
      if (!d) {
        (m = i.current) == null || m.call(i), i.current = null;
        const b = a.current;
        b && (b.fallback && clearTimeout(b.fallback), a.current = null, kn(b.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: Zm(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, s.current = d;
      }
      d.target = Vm(d.target, u.deltaY, u.deltaMode);
      const f = Ym(d.start, d.target, ((k = d.anchor) == null ? void 0 : k.pageWidth) ?? 0);
      d.grid = ep(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, Um);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = s.current;
      s.current = null, u != null && u.timer && clearTimeout(u.timer), kn((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Ae(() => {
    var l;
    const c = a.current;
    c && (a.current = null, c.fallback && clearTimeout(c.fallback), kn(c.grid), !(!e || !c.anchor) && (_l(e, c.anchor), (l = i.current) == null || l.call(i), i.current = rp(e, c.anchor)));
  }, [t, e]);
}
function sp(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = I(t), s = I(n), a = I(r);
  return o.current = t, s.current = n, a.current = r, { setModeKeepingPage: L((c) => {
    c !== o.current && (a.current(), s.current(c));
  }, []) };
}
const Os = 56;
function Ll(e, t = Os) {
  return e.getBoundingClientRect().top + t;
}
function $l(e, t) {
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
  const o = Vr(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const s = n.getBoundingClientRect(), a = s.height > 0 ? s.height : 1, i = Math.min(1, Math.max(0, (t - s.top) / a));
  return { el: n, page: o, fraction: i };
}
function an(e, t, n = Os) {
  if (!e)
    return null;
  const r = Ft(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const a = Ll(e, n), i = $l(o, a);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Bt(e, t, n = "auto", r, o = Os) {
  if (!e || !t)
    return !1;
  const s = Math.max(1, Math.floor(Number(t.page) || 1)), a = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(Ft(s, r))), i || (i = e.querySelector(Ft(s))), !i)
    return !1;
  const c = e.getBoundingClientRect(), l = i.getBoundingClientRect();
  if (c.height <= 0 || l.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = l.height > 0 ? l.height : i.offsetHeight, d = e.scrollTop + (l.top - c.top), f = Math.max(0, d + a * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function ap(e, t, n = "smooth", r) {
  return Bt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function Vo(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let s = !1, a = !1;
  const i = [], c = () => {
    var u;
    if (s) return;
    Bt(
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
function ip(e, t, n) {
  return Vo(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function Cl(e, t) {
  if (!Number.isFinite(e))
    return 1;
  const n = Math.max(1, Math.floor(e));
  return !Number.isFinite(t) || t <= 0 ? n : Math.min(t, n);
}
function ct(e) {
  return {
    page: Math.max(1, Math.floor(Number(e.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(e.fraction) || 0))
  };
}
function cp(e, t, n = !0, r = "", o) {
  const [s, a] = N(1);
  return O(() => {
    if (!n || t <= 0) {
      a(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let c = !1, l = null, u = 0;
    const d = Ft(void 0, o), f = () => {
      if (c) return;
      const b = Array.from(i.querySelectorAll(d));
      if (!b.length)
        return;
      const p = Ll(i), w = $l(b, p);
      w && a(w.page);
    }, m = () => {
      c || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, k = () => {
      if (c) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        l = setTimeout(k, 120);
        return;
      }
      f(), i.addEventListener("scroll", m, { passive: !0 });
    };
    return k(), () => {
      c = !0, l && clearTimeout(l), u && cancelAnimationFrame(u), i.removeEventListener("scroll", m);
    };
  }, [e, t, n, r, o]), s;
}
const lp = `canvas, .react-pdf__Page, .${vl}, .${Nr}`, Ka = /* @__PURE__ */ new WeakMap();
function up(e) {
  const t = Number(e.getAttribute(qr));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = Ka.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(lp), Ka.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function dp(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function fp(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(Kr()).forEach((r) => {
    const o = Vr(r);
    if (!Number.isFinite(o) || o < 1) return;
    const s = up(r);
    if (s <= 0) return;
    const a = t.get(o) || { height: 0, count: 0 };
    a.height = Math.max(a.height, s), a.count += 1, t.set(o, a);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function hp(e, t, n = "", r) {
  const [o, s] = N(() => /* @__PURE__ */ new Map()), a = I(o), i = I(r);
  return i.current = r, Ae(() => {
    if (!t) {
      a.current.size !== 0 && (a.current = /* @__PURE__ */ new Map(), s(a.current));
      return;
    }
    let c = !1, l = 0, u = !1, d = !1;
    const f = () => {
      var S;
      if (c) return;
      const v = e.current;
      if (!v) return;
      const g = fp(v);
      dp(a.current, g) || (a.current = g, s(g)), u && !d && (d = !0, (S = i.current) == null || S.call(i));
    }, m = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    m();
    const k = window.setTimeout(m, 100), b = window.setTimeout(() => {
      u = !0, m();
    }, 300), p = window.setTimeout(m, 700), w = e.current;
    let y = null;
    return w && typeof ResizeObserver < "u" && (y = new ResizeObserver(() => m()), y.observe(w)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(k), window.clearTimeout(b), window.clearTimeout(p), y == null || y.disconnect();
    };
  }, [e, t, n]), o;
}
const mp = [0, 48, 140, 320, 560], pp = 700, gp = [80, 200, 400], yp = 500, bp = 50, wp = /* @__PURE__ */ new Set([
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
]), vp = 180, Va = [0, 48, 140, 320, 700, 1200];
function kp(e, t) {
  var x;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: s = "",
    restoreReady: a = !0
  } = t, i = I(
    ((x = We(s)) == null ? void 0 : x.anchor) || { page: 1, fraction: 0 }
  ), c = I(null), l = I(!1), u = I(r), d = I(null), f = I(null), m = I(null), k = I(null), b = I(s), p = I(""), w = I(n);
  w.current = n;
  const y = L(() => {
    var _;
    (_ = d.current) == null || _.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), v = L(() => {
    !l.current && c.current == null || (y(), m.current != null && (clearTimeout(m.current), m.current = null), c.current = null, l.current = !1);
  }, [y]), g = L((_ = !1) => {
    k.current != null && (clearTimeout(k.current), k.current = null);
    const D = () => {
      k.current = null, It(b.current, {
        anchor: ct(i.current)
      });
    };
    _ ? D() : k.current = setTimeout(D, vp);
  }, []), S = L((_) => {
    i.current = ct(_), c.current = null, m.current != null && clearTimeout(m.current), m.current = setTimeout(() => {
      m.current = null, l.current = !1;
    }, bp);
  }, []);
  O(() => {
    if (!o)
      return;
    let _ = !1, D = null, C = null, U = null;
    const K = () => {
      if (_) return;
      const Y = e.current;
      if (!Y) {
        U = setTimeout(K, 50);
        return;
      }
      D = Y, C = () => {
        if (l.current)
          return;
        const te = an(D, w.current);
        te && (i.current = te, g());
      }, D.addEventListener("scroll", C, { passive: !0 }), l.current || C();
    };
    return K(), () => {
      _ = !0, U != null && clearTimeout(U), D && C && D.removeEventListener("scroll", C);
    };
  }, [o, r, n, e, g]), O(() => {
    if (!o) return;
    const _ = e.current;
    if (!_) return;
    const D = (C) => {
      C.metaKey || C.ctrlKey || C.altKey || wp.has(C.key) && v();
    };
    return _.addEventListener("wheel", v, { passive: !0 }), _.addEventListener("touchmove", v, { passive: !0 }), window.addEventListener("keydown", D), () => {
      _.removeEventListener("wheel", v), _.removeEventListener("touchmove", v), window.removeEventListener("keydown", D);
    };
  }, [o, e, v]), Ae(() => {
    var D;
    if (b.current === s) return;
    g(!0), y(), m.current != null && (clearTimeout(m.current), m.current = null), b.current = s, p.current = "";
    const _ = (D = We(s)) == null ? void 0 : D.anchor;
    i.current = _ ? ct(_) : { page: 1, fraction: 0 }, c.current = null, l.current = !!s, u.current = r;
  }, [s, r, g, y]), O(() => {
    var D;
    if (!o || !a || !s || p.current === s) return;
    p.current = s;
    const _ = ct(
      ((D = We(s)) == null ? void 0 : D.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = _, c.current = _, l.current = !0, y(), d.current = Vo(
      () => e.current,
      _,
      {
        behavior: "auto",
        pane: w.current,
        delaysMs: Va,
        onDone: () => S(_)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(_);
    }, Math.max(...Va) + 160), () => y();
  }, [o, a, s, e, S, y]), O(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, y();
      return;
    }
    const _ = c.current ? ct(c.current) : ct(i.current);
    return l.current = !0, c.current = _, i.current = _, y(), d.current = Vo(
      () => e.current,
      _,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: mp,
        onDone: () => S(_)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(_);
    }, pp), () => {
      y();
    };
  }, [r, o, n, e, S, y]), O(() => () => {
    y(), m.current != null && (clearTimeout(m.current), m.current = null), g(!0);
  }, [y, g]);
  const T = L(() => {
    const _ = an(
      e.current,
      w.current
    );
    return ct(_ || i.current);
  }, [e]), M = L(() => {
    l.current = !0;
    const _ = an(
      e.current,
      w.current
    ), D = ct(_ ?? i.current);
    return i.current = D, c.current = D, g(), D;
  }, [e, g]), A = L((_, D, C) => {
    const U = C || w.current, K = Cl(_, D || 1), Y = { page: K, fraction: 0 };
    i.current = Y, l.current = !0, c.current = Y, g(), y(), ap(e.current, K, "smooth", U), d.current = ip(
      () => e.current,
      K,
      {
        behavior: "auto",
        pane: U,
        delaysMs: gp,
        onDone: () => S(Y)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(Y);
    }, yp);
  }, [e, S, y, g]), P = L(() => ct(i.current), []), R = L(() => l.current, []), E = L(() => {
    if (!l.current || !c.current)
      return;
    const _ = ct(c.current);
    Bt(
      e.current,
      _,
      "auto",
      w.current
    );
  }, [e]);
  return {
    lockFromShell: T,
    beginModeSwitch: M,
    goToPage: A,
    getAnchor: P,
    isRestoring: R,
    repinIfRestoring: E
  };
}
function Sp(e, t) {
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
function Ol(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), s = `j:${r}:d:${o}`;
  return t == null ? `${s}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${s}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const Tp = [0, 80, 200, 400, 800], Ep = 120, Mp = 400;
function xp(e, t, n) {
  const { enabled: r, numPages: o, goToPage: s, resolveBlockPage: a, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = I(s);
  d.current = s;
  const f = I(a);
  f.current = a;
  const m = I(i);
  m.current = i;
  const k = I(n);
  k.current = n, O(() => {
    var g, S;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const b = ch(), p = Sp(b, f.current);
    if (p == null && (b != null && b.blockId) && !u) return;
    const w = Ol(b, p, { jobId: c, documentId: l });
    if (t.current === w)
      return;
    if (p == null) {
      t.current = w, (g = k.current) == null || g.call(k);
      return;
    }
    t.current = w, b && ((S = m.current) == null || S.call(m, b, p));
    const y = [];
    let v = 0;
    for (const T of Tp)
      v = Math.max(v, T), y.push(
        setTimeout(() => {
          d.current(p);
        }, T)
      );
    return y.push(
      setTimeout(() => {
        var T;
        (T = k.current) == null || T.call(k);
      }, v + Ep)
    ), () => {
      for (const T of y) clearTimeout(T);
    };
  }, [r, o, c, l, t, u]);
}
function Rp(e) {
  var s;
  const t = globalThis.window;
  if (!t || typeof ((s = t.history) == null ? void 0 : s.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Pp(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: s,
    syncDebounceMs: a = Mp,
    jobId: i,
    documentId: c,
    applyReaderSearch: l
  } = e, u = I(s);
  u.current = s;
  const d = I(l);
  d.current = l;
  const f = I(0);
  O(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const m = setTimeout(() => {
      var w;
      const k = ((w = globalThis.location) == null ? void 0 : w.search) || "", b = hf(k, o, u.current);
      if (f.current = o, b === null) return;
      const p = `${new URLSearchParams(b).get("block_id") || ""}`.trim();
      t.current = Ol(
        { blockId: p },
        o,
        { jobId: i, documentId: c }
      ), (d.current || Rp)(b);
    }, a);
    return () => clearTimeout(m);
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
function Ip(e) {
  const t = I(""), [n, r] = N(!1), o = L(() => r(!0), []), s = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  xp(s, t, o), Pp(e, t, n);
}
const Sn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Np(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function Xa(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function Dl(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = Xa(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = Xa(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function Ap(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = Dl(r, t, n);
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
function _p(e) {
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
function Lp(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function $p(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Cp(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function Op(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Ya = [250, 500, 1e3, 2e3, 4e3], fo = [80, 160, 320, 640, 1e3, 1500], Ja = [250, 500, 1e3, 2e3, 4e3, 5e3];
function Xo(e, t) {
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
function Ds(e) {
  return vf(e) ? `${e.code || ""}`.trim() : "";
}
function sr(e, t) {
  const n = Ds(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function Dp(e, t, n, r, o) {
  let s = null;
  for (let a = 0; ; a += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (Dl(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      s = kf(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      s = c;
      const l = Ds(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = fo[Math.min(a, fo.length - 1)];
    if (await Xo(i, r), a >= fo.length + 2) throw s;
  }
}
function Fp({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, s] = N(Sn), a = I(o), i = I("");
  a.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = Bn(l) ? l : "";
  return O(() => {
    if (!n || !c) {
      i.current = "", a.current = Sn, s(Sn);
      return;
    }
    const d = r === void 0 ? cl() : r, f = i.current === c;
    if (i.current = c, !d) {
      const v = {
        ...f ? a.current : Sn,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      a.current = v, s(v);
      return;
    }
    const m = new AbortController();
    let k = !1;
    const b = {
      ...f ? a.current : Sn,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    a.current = b, s(b);
    const p = (v) => {
      m.signal.aborted || s((g) => {
        const S = v(g);
        return a.current = S, S;
      });
    }, w = async () => {
      let v = 0;
      for (; !m.signal.aborted; )
        try {
          const g = await d.fetchLayout(c, { signal: m.signal });
          k = !0, p((S) => ({
            ...S,
            layoutByPage: Np(g),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (g) {
          if ((g == null ? void 0 : g.name) === "AbortError") return;
          const S = Ds(g);
          if (!(S === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !S)) {
            p((M) => ({
              ...M,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: sr(g, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            p((M) => ({
              ...M,
              connection: "terminal",
              jobStatus: l,
              error: ""
            }));
            return;
          }
          p((M) => ({
            ...M,
            connection: "connecting",
            jobStatus: l,
            error: sr(g, "正在等待 OCR 版面数据")
          })), await Xo(Ya[Math.min(v, Ya.length - 1)], m.signal).catch(() => {
          }), v += 1;
        }
    };
    return (async () => {
      if (await w(), !k || m.signal.aborted) return;
      let v = 0;
      for (; !m.signal.aborted; ) {
        u || p((g) => ({
          ...g,
          connection: g.lastSeq > 0 ? "reconnecting" : "connecting",
          jobStatus: l,
          // 保留已有错误：首页还没提交（lastSeq 为 0）时恰恰是最容易出错的阶段，
          // 此前这里把它清成空串，UI 于是一直显示「连接中」，用户看到的是
          // "正在努力"，实际可能已经在反复失败。
          error: g.error
        }));
        try {
          await d.streamEvents(c, {
            afterSeq: a.current.lastSeq,
            signal: m.signal,
            onEvent: async (g) => {
              if (g.seq <= a.current.lastSeq) return;
              let S;
              try {
                S = await Dp(
                  c,
                  g,
                  a.current,
                  m.signal,
                  d
                );
              } catch (T) {
                if ((T == null ? void 0 : T.name) === "AbortError" || m.signal.aborted) throw T;
                p((M) => ({
                  ...M,
                  lastSeq: Math.max(M.lastSeq, g.seq),
                  error: sr(T, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              p((T) => {
                const M = Ap(T, g, S);
                return u ? {
                  ...M,
                  connection: "terminal",
                  jobStatus: l
                } : {
                  ...M,
                  jobStatus: l
                };
              }), v = 0;
            }
          });
        } catch (g) {
          if ((g == null ? void 0 : g.name) === "AbortError" || m.signal.aborted) return;
          p((S) => ({
            ...S,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: sr(g, "实时译文连接已中断，正在重连")
          }));
        }
        if (m.signal.aborted) return;
        if (u) {
          p((g) => ({
            ...g,
            connection: "terminal",
            jobStatus: l
          }));
          return;
        }
        await Xo(Ja[Math.min(v, Ja.length - 1)], m.signal).catch(() => {
        }), v += 1;
      }
    })(), () => m.abort();
  }, [n, r, c, u]), o;
}
function Bp(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const s of r) {
    const a = s || {}, i = `${a.value ?? ""}`.trim(), c = Number(a.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function zp(e, t = !0) {
  const [n, r] = N(() => /* @__PURE__ */ new Map());
  return O(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const s = Qe().fetchRevisionGroups;
    if (!s) return;
    let a = !1;
    return s(o).then((i) => {
      !a && i && r(Bp(i));
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]), n;
}
const Hp = 4500;
function Up(e) {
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
const jp = /* @__PURE__ */ new Set(["book", "translate"]);
function Fl(e) {
  return !!(e.jobId && e.sourceUrl && jp.has(e.workflow));
}
function Wp(e) {
  return !!(Fl(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function qp(e = !1) {
  const t = im(), n = Fl({
    jobId: t.jobId,
    sourceUrl: t.sourceUrl,
    workflow: t.workflow
  }), r = Wp({
    jobId: t.jobId,
    sourceUrl: t.sourceUrl,
    translatedUrl: t.translatedUrl,
    jobStatus: t.jobStatus,
    workflow: t.workflow
  }), o = I({ jobId: "", running: !1 });
  o.current.jobId !== t.jobId && (o.current = { jobId: t.jobId, running: !1 });
  const s = `${t.jobStatus || ""}`.trim().toLowerCase();
  s && !Bn(s) && (o.current.running = !0);
  const a = Fp({
    jobId: t.jobId,
    jobStatus: t.jobStatus,
    enabled: n && (r || o.current.running)
  }), { shellRef: i, shellEl: c, shellWidth: l, notesRoom: u, notesFit: d, bindShell: f } = pm(e), m = zp(t.jobId, !t.sourceOnly), k = Cm({
    documentId: t.documentId,
    jobId: t.jobId
  }), b = `${k}\0${t.jobId}\0${t.sourceUrl}\0${t.translatedUrl}`, { userZoom: p, onZoomChange: w } = zm(t.mode, i, k);
  op(c, p, w);
  const y = ym(
    {
      mode: t.mode,
      sourceOnly: t.sourceOnly,
      assetsReady: t.assetsReady,
      sourceUrl: t.sourceUrl,
      translatedUrl: t.translatedUrl,
      sourceFile: t.sourceFile,
      translatedFile: t.translatedFile,
      translatedHtml: !!t.translatedLayout
    },
    { userZoom: p, shellWidth: l, identityKey: b }
  ), v = I(null), { spread: g, toggleSpread: S } = Hm(k, () => {
    var G;
    return (G = v.current) == null ? void 0 : G.call(v);
  }), T = Im(g, y.compareMode, l), M = T === "off" ? t.mode : `${t.mode}:${T}`, {
    beginModeSwitch: A,
    goToPage: P,
    repinIfRestoring: R
  } = kp(i, {
    primaryPane: y.primaryPane,
    mode: M,
    enabled: !t.boot.loading,
    persistenceKey: k,
    restoreReady: y.primaryNumPages > 0
  });
  v.current = A, O(() => {
    R();
  }, [l, R]);
  const E = hp(
    i,
    y.compareMode,
    y.rowSyncRevision,
    R
  ), x = cp(
    i,
    y.primaryNumPages,
    !t.boot.loading,
    `${M}-${p}-${y.metricsTick}`,
    y.primaryPane
  ), _ = L((G, de) => {
    var ye, ce;
    const xe = Math.max(
      Number(y.hudNumPages) || 0,
      Number(y.primaryNumPages) || 0,
      Number((ye = y.numPagesByPane) == null ? void 0 : ye.source) || 0,
      Number((ce = y.numPagesByPane) == null ? void 0 : ce.translated) || 0
    );
    P(G, xe, de);
  }, [P, y.hudNumPages, y.primaryNumPages, y.numPagesByPane]), [D, C] = N(null), U = I(null), K = L((G) => {
    U.current && clearTimeout(U.current), C(G), G && (U.current = setTimeout(() => C(null), Hp));
  }, []);
  O(() => () => {
    U.current && clearTimeout(U.current);
  }, []);
  const Y = L((G) => {
    const de = io(t.regions, G);
    return de ? Ia(de, y.primaryPane).page : null;
  }, [t.regions, y.primaryPane]), te = L((G, de) => {
    const xe = de || y.primaryPane, ye = typeof G == "object" && G ? `${G.block_id || ""}`.trim() : "", ce = typeof G == "object" && G ? `${G.image_url || ""}`.trim() : "", ke = typeof G == "object" && G ? G.page_idx != null ? Number(G.page_idx) + 1 : G.page != null ? Number(G.page) : null : typeof G == "number" ? G + 1 : null, W = pf(t.regions, ce, ke) || io(t.regions, ye) || (typeof G == "object" ? gf(t.regions, G) : null);
    let Z = W ? Ia(W, xe).page : null;
    Z == null && (Z = Up(G)), !(Z == null || Z < 1) && (K(W), _(Z, xe));
  }, [K, _, y.primaryPane, t.regions]);
  Ip({
    enabled: !t.boot.loading && !t.boot.failed && t.assetsReady,
    syncEnabled: !t.boot.loading && !t.boot.failed && t.assetsReady,
    numPages: y.hudNumPages || 0,
    currentPage: x,
    goToPage: _,
    resolveBlockPage: Y,
    jobId: t.jobId,
    documentId: t.documentId,
    regionsSettled: t.regionsSettled,
    onAnchorApplied: (G) => {
      K(io(t.regions, G.blockId));
    }
  });
  const { setModeKeepingPage: oe } = sp({
    mode: t.mode,
    setMode: t.setMode,
    beginModeSwitch: A
  });
  O(() => {
    K(null);
  }, [b, K]);
  const Q = !t.boot.loading && !t.boot.failed, ue = q(() => ({ bindShell: f, shellEl: c, shellWidth: l, notesRoom: u, notesFit: d, shellRef: i }), [f, c, l, u, d, i]), me = q(() => ({
    sourceUrl: t.sourceUrl,
    translatedUrl: t.translatedUrl,
    sourceFile: t.sourceFile,
    translatedFile: t.translatedFile
  }), [t.sourceUrl, t.translatedUrl, t.sourceFile, t.translatedFile]), ve = q(() => ({
    session: t,
    boot: t.boot,
    sourceOnly: t.sourceOnly,
    mode: t.mode,
    userZoom: p,
    onZoomChange: w,
    spread: g,
    layoutSpread: T,
    toggleSpread: S,
    shell: ue,
    panes: y,
    sessionFiles: me,
    rowHeights: E,
    goToPage: _,
    activeRegion: D,
    jumpToAnchor: te,
    setModeKeepingPage: oe,
    download: t.download,
    showHud: Q,
    viewStateKey: k,
    liveTranslation: a,
    liveTranslationAvailable: r,
    revisedBlocks: m
  }), [t, ue, y, me, E, _, D, te, oe, Q, p, w, g, T, S, k, a, r, m]);
  return q(() => ({
    ...ve,
    currentPage: x
  }), [ve, x]);
}
const Kp = [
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
], Vp = [
  {
    title: "翻页",
    items: [
      { actions: ["next-page"], keys: "J · ↓ · PgDn", desc: "下一页" },
      { actions: ["prev-page"], keys: "K · ↑ · PgUp", desc: "上一页" },
      { actions: ["first-page", "last-page"], keys: "Home / End", desc: "首页 / 末页" },
      { actions: [], keys: "← · → · 空格", desc: "「书本」里翻页；空格放大时先往下看一屏，Shift+空格往回" },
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
      { actions: ["spread"], keys: "S", desc: "双页（一行两页，「书本」里是摊开看两页；只在原文、译文里，阅读区太窄时照单页排）" }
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
function Xp(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of Kp)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function Yp(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const Jp = ".reader-notes-panel";
function Un(e) {
  return e instanceof Element ? !!e.closest(Jp) : !1;
}
function Gp(e) {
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
    enabled: m = !0
  } = e;
  O(() => {
    if (!m)
      return;
    const k = (b) => {
      var y, v;
      if (b.defaultPrevented || b.metaKey || b.ctrlKey || b.altKey || Yp(b.target) || Un(b.target))
        return;
      const p = b.key, w = Xp(p);
      if (w) {
        if (w.mode) {
          if (n && w.mode !== "source")
            return;
          b.preventDefault(), r(w.mode);
          return;
        }
        if (w.action === "spread") {
          if (!d || t === "compare" || b.repeat) return;
          b.preventDefault(), d();
          return;
        }
        if (w.action === "doc-dark") {
          if (!l || b.repeat) return;
          b.preventDefault(), l();
          return;
        }
        if (!(w.requiresPages && i <= 0)) {
          if (b.preventDefault(), f && w.action.startsWith("zoom-")) {
            w.action === "zoom-reset" ? (y = f.current) == null || y.zoomReset() : (v = f.current) == null || v.zoomBy(w.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (w.action) {
            case "zoom-in":
              s(Hn(o, 1));
              return;
            case "zoom-out":
              s(Hn(o, -1));
              return;
            case "zoom-reset":
              s(rn(t, sn()));
              return;
            case "next-page":
              c(ja(a, 1, u, i));
              return;
            case "prev-page":
              c(ja(a, -1, u, i));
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
    return window.addEventListener("keydown", k), () => window.removeEventListener("keydown", k);
  }, [
    m,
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
const Zp = "retainpdf:soft-reader-close";
function Qp() {
  return new URL("./index.html", window.location.href).href;
}
function eg() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: Zp },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function tg(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function ng() {
  if (!(typeof window > "u") && !eg()) {
    if (tg(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(Qp());
  }
}
function rg({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: s
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: s });
}
function og({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ $(rg, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), ng();
  }, children: [
    /* @__PURE__ */ h(Wc, { className: "reader-close-home-icon", ...Te, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const sg = 3e3, ag = 8;
async function ig(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function cg(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function lg(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = sg;
  const r = [], o = (a, i, c) => {
    const l = [];
    for (let u = 0; u < a.length && n > 0; u += 1) {
      const d = a[u], f = cg(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const m = c ? `${c}.${u}` : `${u}`, k = { id: m, title: f, page: null, level: i, children: [] };
      r.push({ node: k, dest: d.dest }), l.push(k), i < ag && Array.isArray(d.items) && d.items.length && (k.children = o(d.items, i + 1, m));
    }
    return l;
  }, s = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: a, dest: i }) => {
    a.page = await ig(e, i);
  })), s;
}
function Fs(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function ug(e, t) {
  let n = null;
  for (const r of Fs(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
function dg(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const s of e) {
    const a = Vr(s.target);
    if (!Number.isInteger(a) || a < 1) continue;
    const i = t(a);
    i && i !== s.target || n.set(a, s.isIntersecting);
  }
  const r = [], o = [];
  for (const [s, a] of n) (a ? r : o).push(s);
  return { entering: r, leaving: o };
}
const wt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), fg = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, hg = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, mg = {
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
}, Ga = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function Za(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, s) => Ga(o ?? s ?? "", fg)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, s) => Ga(o ?? s ?? "", hg)).replace(/\\([a-zA-Z]+)/gu, (r, o) => mg[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function pg(e) {
  return wt(e.translatedBlockText) || wt(e.translated.text) || wt(e.source.text);
}
const gg = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function yg(e) {
  const t = [];
  for (const n of e) {
    if (!gg(n)) continue;
    const r = Za(pg(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const s = t[t.length - 1];
    if (s && s.text === r && s.page === o) continue;
    const a = Za(wt(n.source.text));
    t.push({
      itemId: n.itemId,
      level: n.headingLevel && n.headingLevel > 1 ? 2 : 1,
      page: o,
      text: r,
      ...a && a !== r ? { original: a } : null
    });
  }
  return t;
}
const bg = 24, wg = 60;
function Qa(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - bg), o = Math.min(e.length, n + t.length + wg), s = r > 0 ? "…" : "";
  return { snippet: `${s}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: s.length + n - r, length: t.length };
}
function vg(e, t, n = 200) {
  const r = wt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const s of e) {
    const a = Number(s.source.page);
    if (!Number.isFinite(a) || a < 1) continue;
    const i = wt(s.translatedBlockText) || wt(s.translated.text), c = i ? Qa(i, r) : null, l = c ?? Qa(wt(s.source.text), r);
    if (l && (o.push({ itemId: s.itemId, page: a, side: c ? "translated" : "source", ...l }), o.length >= n))
      break;
  }
  return o;
}
function ar(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function In(e, t) {
  const n = wt(t).toLowerCase();
  if (!n || !e) return ar(e || "");
  const r = e.toLowerCase();
  let o = "", s = 0;
  for (let a = r.indexOf(n); a >= 0; a = r.indexOf(n, a + n.length))
    o += `${ar(e.slice(s, a))}<mark class="reader-find-mark">${ar(e.slice(a, a + n.length))}</mark>`, s = a + n.length;
  return o + ar(e.slice(s));
}
function kg(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Sg = /^data-[a-z0-9-]+$/;
function ei(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function Tg(e, t, n = "") {
  if (!t.length) return In(e, n);
  const r = t.filter((a) => a.end > a.start && a.start >= 0 && a.end <= e.length).map((a, i) => ({ mark: a, order: i })).sort((a, i) => a.mark.start - i.mark.start || a.order - i.order).map(({ mark: a }) => a);
  let o = "", s = 0;
  for (const a of r) {
    if (a.start < s) continue;
    o += In(e.slice(s, a.start), n);
    const i = Object.entries(a.attrs ?? {}).filter(([c]) => Sg.test(c)).map(([c, l]) => ` ${c}="${ei(l)}"`).join("");
    o += `<mark class="${ei(a.className)}"${i}>${In(e.slice(a.start, a.end), n)}</mark>`, s = a.end;
  }
  return o + In(e.slice(s), n);
}
function Be(e) {
  return typeof e == "string" ? e : "";
}
function Eg(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function Mg(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function xg(e) {
  return {
    source: Be(e == null ? void 0 : e.source_text) || Be(e == null ? void 0 : e.unit_source_text),
    translated: Be(e == null ? void 0 : e.protected_translated_text) || Be(e == null ? void 0 : e.translated_text)
  };
}
const Rg = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function Bl(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Pg(e) {
  const t = Bl(e).sort((r, o) => Be(r.ts).localeCompare(Be(o.ts)));
  return t.length ? [
    { text: Be(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: Be(r.new_text),
      label: Rg[Be(r.source)] || Be(r.source) || "修订",
      ts: Be(r.ts),
      reason: Be(r.reason)
    }))
  ].reverse() : [];
}
function Ig(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Ng(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return Be(r.finished_at) || Be(n.finished_at) || "";
}
function Ag(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = Bl(e).sort((s, a) => Be(s.ts).localeCompare(Be(a.ts)));
  for (const s of o) {
    const a = new Date(Be(s.ts)).getTime(), i = Be(s.reader_item_id) || Be(s.item_id);
    !i || Number.isNaN(a) || a <= r || n.set(i, Be(s.new_text));
  }
  return n;
}
const _g = {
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
function Lg(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = _g[Be(n.kind)] || Be(n.kind) || "问题", o = Be(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const $g = /* @__PURE__ */ new Set(["text", "formula"]);
function Bs(e) {
  return $g.has(e);
}
function zl(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || Bs(Ye(n));
}
function Cg(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !Bs(Ye(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const Og = 300, Dg = 72;
function Fg(e, t) {
  if (e.width >= Og && e.height >= Dg)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, s = e.top + e.height + o;
  return t.height - s >= 260 ? { mode: "popout", left: r, width: n, top: s } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const Hl = "retainpdf:reader:copies:v1:", Ul = 30, Bg = 2e3;
function jl() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function Wl(e) {
  const t = e ?? {}, n = `${t.text || ""}`.trim().slice(0, Bg), r = Math.floor(Number(t.page));
  return n && r >= 1 ? { text: n, page: r, pane: t.pane === "translated" ? "translated" : "source", at: `${t.at || ""}` } : null;
}
function Yo(e, t = jl()) {
  if (!e || !t) return [];
  try {
    const n = JSON.parse(t.getItem(Hl + e) || "[]");
    return Array.isArray(n) ? n.flatMap((r) => Wl(r) ?? []).slice(0, Ul) : [];
  } catch {
    return [];
  }
}
function zg(e, t, { storage: n = jl(), now: r = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const o = Yo(e, n), s = Wl({ ...t, at: r() });
  if (!s) return o;
  const a = [s, ...o.filter(({ text: i, page: c }) => i !== s.text || c !== s.page)].slice(0, Ul);
  try {
    e && (n == null || n.setItem(Hl + e, JSON.stringify(a)));
  } catch {
  }
  return a;
}
const Jo = /* @__PURE__ */ new Set();
function zs(e) {
  for (const t of [...Jo]) t(e);
}
function Hg(e) {
  return Jo.add(e), () => {
    Jo.delete(e);
  };
}
const Ug = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function jg(e, t, n) {
  return e.flatMap((r) => {
    if (!Ug.has(Ye(r.region))) return [];
    const o = nt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function ti(e, t, n) {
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
async function Wg(e) {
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
const qg = "reader-text-hover-copy", Kg = "reader-text-hover-edit", Vg = "reader-text-hover-zoom", Xg = "reader-text-hover-id";
function Yg(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const ql = "reader-text-hover-tools";
function ir({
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
const Jg = 26, Gg = 220;
function Zg(e, t = Gg) {
  return e.height < Jg * 2 || e.width < t;
}
function Qg({ state: e }) {
  return /* @__PURE__ */ h(e === "copied" ? zn : e === "failed" ? mt : zr, { ...we, "aria-hidden": !0 });
}
function ey({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: s,
  placement: a,
  tailTop: i = 0
}) {
  const [c, l] = N("idle"), [u, d] = N("idle"), [f] = N(() => Yg()), m = I([]), k = (e == null ? void 0 : e.itemId) || "";
  if (O(() => {
    l("idle"), d("idle");
    const T = m.current;
    return () => {
      T.forEach((M) => window.clearTimeout(M)), m.current = [];
    };
  }, [k]), !e) return null;
  const b = yf(e.highlight.region, t), p = Ye(e.highlight.region), { page: w } = e.highlight.box, y = (T, M, A = !1) => async (P) => {
    P.preventDefault(), P.stopPropagation();
    const R = await Wg(T);
    R && A && zs({ text: T, page: w, pane: t === "translated" ? "translated" : "source" }), M(R ? "copied" : "failed"), m.current.push(window.setTimeout(() => M("idle"), 1200));
  }, v = p === "formula" ? "复制 LaTeX" : "复制", g = s || e.rect, S = a || (Zg(g) ? "outside" : "inside");
  return /* @__PURE__ */ h("div", { className: "reader-text-hover-layer", children: /* @__PURE__ */ h(
    "div",
    {
      className: "reader-text-hover-frame",
      "data-reader-text-hover-id": e.itemId,
      "data-reader-text-hover-kind": p,
      style: g,
      children: /* @__PURE__ */ $(
        "div",
        {
          className: ql,
          "data-placement": S,
          style: S === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ h(
              ir,
              {
                className: Xg,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: y(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && Bs(p) ? /* @__PURE__ */ h(
              ir,
              {
                className: Kg,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (T) => {
                  T.preventDefault(), T.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ h(qc, { ...we, "aria-hidden": !0 })
              }
            ) : null,
            b ? /* @__PURE__ */ h(
              ir,
              {
                className: qg,
                state: c,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: c === "copied" ? "已复制" : c === "failed" ? "复制失败" : v,
                onClick: y(b, l, !0),
                children: /* @__PURE__ */ h(Qg, { state: c })
              }
            ) : null,
            o ? /* @__PURE__ */ h(
              ir,
              {
                className: Vg,
                state: "idle",
                label: "放大看这一块",
                title: p === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (T) => {
                  T.preventDefault(), T.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ h(Mf, { ...we, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function ty(e, t) {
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
function ny(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const s of e.blocks) {
    const a = t.itemsById.get(s.item_id);
    if (!(a != null && a.translated_text)) continue;
    const i = nt(
      ty(e, s),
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
const ry = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', oy = 256, Tn = /* @__PURE__ */ new Map();
function sy(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function Kl(e) {
  const t = `${e || ""}`, { text: n, slots: r } = sl(t, { bareLatex: !0 }), o = sy(n), s = Qf(o, r);
  if (!r.length)
    return { fallbackHtml: s, richHtml: Promise.resolve(s), hasMath: !1 };
  let a = Tn.get(t);
  if (!a && (a = al(o, r), Tn.set(t, a), Tn.size > oy)) {
    const i = Tn.keys().next().value;
    i !== void 0 && Tn.delete(i);
  }
  return { fallbackHtml: s, richHtml: a, hasMath: !0 };
}
function ho(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function bt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function ay(e, t) {
  const n = e.typography, r = bt(t) || 1, o = bt(n == null ? void 0 : n.font_size_pt), s = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), a = e.rect.height / Math.max(1.28, s * 1.18), i = ho(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(a, i * r)), l = bt(n == null ? void 0 : n.fit_min_font_size_pt), u = bt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), m = o ? o * r : c, k = bt(n == null ? void 0 : n.leading_em), b = [
    bt(n == null ? void 0 : n.padding_top_pt) || 0,
    bt(n == null ? void 0 : n.padding_right_pt) || 0,
    bt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    bt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((p) => p * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || ry,
    fontSizePx: Math.max(d, Math.min(f, m)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: k ? 1 + k : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (ho(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : ho(e.kind) ? "center" : "justify",
    padding: b,
    exact: !!o
  };
}
function iy(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: s } = r, a = /* @__PURE__ */ new Map(), i = (d) => {
    const f = a.get(d);
    if (f !== void 0) return f;
    const { width: m, height: k } = e(d), b = m <= t + 0.5 && k <= n + 0.5;
    return a.set(d, b), b;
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
const cy = 512, En = /* @__PURE__ */ new Map();
let Go = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Go += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Go += 1;
}));
function ly(e, t, n, r) {
  return [
    Go,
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
function Hs({ item: e, pageScale: t }) {
  const n = I(null), r = q(
    () => Kl(e.translatedText),
    [e.translatedText]
  ), [o, s] = N(r.fallbackHtml), a = q(
    () => ay(e, t),
    [e, t]
  );
  O(() => {
    let d = !0;
    return s(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && s(f);
    }), () => {
      d = !1;
    };
  }, [r]), Ae(() => {
    const d = n.current;
    if (!d) return;
    const [f, m, k, b] = a.padding, p = Math.max(1, e.rect.width - b - m), w = Math.max(1, e.rect.height - f - k), y = ly(o, p, w, a);
    let v = En.get(y);
    if (v === void 0 && (v = iy(
      (g) => (d.style.fontSize = `${g}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      p,
      w,
      {
        minFontSizePx: a.minFontSizePx,
        maxFontSizePx: a.maxFontSizePx,
        requestedFontSizePx: a.fontSizePx,
        exact: a.exact
      }
    ), En.set(y, v), En.size > cy)) {
      const g = En.keys().next().value;
      g !== void 0 && En.delete(g);
    }
    d.style.fontSize = `${v.toFixed(2)}px`;
  }, [o, e.rect.height, e.rect.width, a]);
  const [i, c, l, u] = a.padding;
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
        padding: `${i}px ${c}px ${l}px ${u}px`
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
function uy({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = q(
    () => ny(e, t, n, r),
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
        Hs,
        {
          item: s,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${s.itemId}:${s.changedAtSeq}`
      ))
    }
  ) : null;
}
const dy = mn(uy);
function fy({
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
        Hs,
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
const hy = mn(fy), Vl = 24, xt = Vl * 2 + 4, vt = 24, my = 4, py = 6, zt = (e) => e.left + e.width, _t = (e) => e.top + e.height;
function Nn(e, t) {
  const n = Math.min(zt(e), zt(t)) - Math.max(e.left, t.left), r = Math.min(_t(e), _t(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const ni = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= zt(t) && r >= t.top && r <= _t(t);
}, gy = (e) => e.height > 40 && e.height > e.width * 2.5;
function yy(e, t, n) {
  if (!t.length || e.height < vt || e.width < n + 8) return null;
  const r = Math.max(...t.map(_t)), o = zt(e) - 4 - n;
  for (const s of [r, _t(e) - 2]) {
    const a = Math.max(e.top, s - vt), i = { left: o, top: a, width: n, height: vt };
    if (!t.some((c) => Nn(i, c) > 0)) return a - e.top;
  }
  return null;
}
function by(e, t) {
  const n = [], r = (s) => {
    const a = Vl + my, i = e.top - 2;
    n.push({ placement: "side-right", overhang: s, box: { left: zt(e), top: i, width: a, height: xt } }), n.push({ placement: "side-left", overhang: s, box: { left: e.left - a, top: i, width: a, height: xt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - vt - 3, width: xt, height: vt + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: _t(e), width: xt, height: vt + 3 } }), r(!0);
  const o = yy(e, t, xt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: zt(e) - 4 - xt, top: e.top + o, width: xt, height: vt } }), n;
}
function wy(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: s = [] } = e, a = s.filter((y) => y.width > 0 && y.height > 0 && !gy(y)), i = a.filter((y) => ni(y, t)), c = a.filter((y) => !ni(y, t)), l = n.filter((y) => y !== t && Nn(y, t) < t.width * t.height * 0.5), u = by(t, i).filter(({ box: y, overhang: v }) => {
    const g = v ? py : 0;
    return y.left >= -g && zt(y) <= r + g && y.top >= 0 && _t(y) <= o;
  }), d = ({ placement: y, tailTop: v }) => v === void 0 ? { placement: y } : { placement: y, tailTop: v }, f = ({ box: y }) => !c.some((v) => Nn(y, v) > 0), m = u.filter((y) => y.placement !== "tail"), k = m.find((y) => f(y) && !l.some((v) => Nn(y.box, v) > 0));
  if (k) return d(k);
  const b = m.find(f) || u.find((y) => y.placement === "tail" && f(y));
  if (b) return d(b);
  let p = null, w = Number.POSITIVE_INFINITY;
  for (const y of u) {
    const v = c.reduce((g, S) => g + Nn(y.box, S), 0);
    v < w && (p = y, w = v);
  }
  return p ? d(p) : { placement: "outside" };
}
function vy(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const s = o === "outside" ? r.top - vt - 3 : _t(r);
  return t >= r.left - 4 && t <= r.left + xt + 4 && n >= s && n <= s + vt + 3;
}
const mo = (e) => e.left + e.width, po = (e) => e.top + e.height;
function ky(e, t, n = 3, r = 6) {
  let o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > mo(e) || d < e.top || d > po(e) || (o = Math.min(o, l.left), s = Math.min(s, l.top), a = Math.max(a, mo(l)), i = Math.max(i, po(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, s - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(mo(e) + r, a + n) - c.left, c.height = Math.min(po(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function Sy(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function Ty(e, t, n, r) {
  const [o, s] = N(null);
  return Ae(() => {
    if (!t) {
      s(null);
      return;
    }
    const a = e.current, i = a ? Sy(a) : [], c = Ye(t.highlight.region) === "figure", l = i.length && !c ? ky(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (a == null ? void 0 : a.clientHeight) || Number.POSITIVE_INFINITY;
    s({ rect: l, ...wy({ frame: l, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function Xr(e) {
  return e.isComposing || e.keyCode === 229;
}
function Ey({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [s, a] = N(null), [i, c] = N(!1), [l, u] = N([]), [d, f] = N(""), [m, k] = N(""), [b, p] = N(!1), [w, y] = N(null), [v, g] = N([]), S = r.drafts, T = r.generation, M = L(async (E, x) => {
    if (e)
      try {
        u(Pg(await e.fetchRevisions(E, x)));
      } catch {
        u([]);
      }
  }, [e]);
  O(() => {
    if (a(null), u([]), y(null), g([]), k(""), !e || !t || !n) return;
    let E = !1;
    return c(!0), e.loadItem(t, n).then((x) => {
      if (E) return;
      const _ = x == null ? void 0 : x.item;
      if (!_) throw new Error("找不到这一段的译文。");
      const D = `${(x == null ? void 0 : x.item_id) || n}`, { source: C, translated: U } = xg(_);
      a({ readerItemId: n, itemId: D, source: C, current: U }), f(S.get(n) ?? U);
    }).catch((x) => {
      E || y({ tone: "error", message: (x == null ? void 0 : x.message) || "读取这段译文失败。" });
    }).finally(() => {
      E || c(!1);
    }), M(t, n), () => {
      E = !0;
    };
  }, [e, t, n, M]);
  const A = L((E) => {
    f(E), n && S.set(n, E);
  }, [n, S]), P = L(async (E, x) => {
    if (!e || !s || b) return !1;
    const _ = E ?? d;
    if (!_.trim()) return !1;
    p(!0), y(null), g([]);
    try {
      const D = await e.revise(t, s.itemId, {
        translated_text: _,
        source: "user",
        reason: (x ?? m).trim() || "在阅读页手动修改",
        ...T.current != null ? { expected_generation: T.current } : {}
      }), C = Number(D == null ? void 0 : D.generation);
      return Number.isFinite(C) && (T.current = C), S.delete(s.readerItemId), a({ ...s, current: _ }), f(_), k(""), (D == null ? void 0 : D.changed) === !1 ? y({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(s.readerItemId, _), y({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), M(t, s.readerItemId), !0;
    } catch (D) {
      const C = D;
      return (C == null ? void 0 : C.reason) === "generation_mismatch" && (T.current = null), y({ tone: "error", message: (C == null ? void 0 : C.message) || "保存失败，请稍后再试。" }), g(Lg(C == null ? void 0 : C.issues)), !1;
    } finally {
      p(!1);
    }
  }, [e, s, b, d, m, t, o, M, S, T]), R = L(() => {
    n && S.delete(n);
  }, [n, S]);
  return {
    loading: i,
    loaded: (s == null ? void 0 : s.readerItemId) === n ? s : null,
    history: l,
    draft: d,
    setDraft: A,
    reason: m,
    setReason: k,
    saving: b,
    status: w,
    issues: v,
    save: P,
    discardDraft: R
  };
}
const Xl = "reader-inline-edit";
function My({ text: e }) {
  const [t, n] = N("");
  return O(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const s = Kl(e);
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
function xy({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: s
}) {
  var R;
  const a = e.itemId, i = Ey({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: a,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = N(!1), [u, d] = N(!1), f = I(null), m = Fg(e.rect, t), k = q(() => Cg(o), [o]), b = k.indexOf(a), { loaded: p } = i, w = i.saving || i.loading, y = n.blockedReason, v = !p || i.draft === p.current, { close: g, select: S } = n, T = L((E) => {
    const x = k[b + E];
    x && (S(x), s == null || s(x));
  }, [k, b, S, s]), M = L(() => {
    i.discardDraft(), g();
  }, [i, g]), A = L(async (E, x) => {
    await i.save(E, x) && g();
  }, [i, g]);
  O(() => {
    const E = (x) => {
      !x.altKey || x.key !== "ArrowUp" && x.key !== "ArrowDown" || (x.preventDefault(), T(x.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", E), () => window.removeEventListener("keydown", E);
  }, [T]), Ae(() => {
    const E = f.current;
    if (!E) return;
    E.style.height = "auto";
    const x = m.mode === "inline" ? m.minHeight : 0;
    E.style.height = `${Math.max(x, E.scrollHeight + 2)}px`;
  }, [i.draft, p, m.mode, m.mode === "inline" ? m.minHeight : 0]);
  const P = m.mode === "inline" ? { left: m.left, top: m.top, width: m.width } : { left: m.left, width: m.width, top: m.top, bottom: m.bottom };
  return /* @__PURE__ */ $(Ne, { children: [
    m.mode === "popout" ? /* @__PURE__ */ h("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ $(
      "div",
      {
        className: `${Xl} is-${m.mode}`,
        style: P,
        role: "group",
        "aria-label": `改第 ${((R = n.target) == null ? void 0 : R.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": a,
        "data-inline-edit-mode": m.mode,
        onPointerDown: (E) => E.stopPropagation(),
        children: [
          r && (p != null && p.source) ? /* @__PURE__ */ h(
            J,
            {
              className: `reader-inline-edit-source${c ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: c ? "收起原文" : "展开原文",
              onClick: () => l((E) => !E),
              children: p.source
            }
          ) : null,
          y ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: y }) : null,
          i.loading ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          p ? /* @__PURE__ */ h(
            Qn,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: w || !!y,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (E) => i.setDraft(E.target.value),
              onKeyDown: (E) => {
                E.key === "Enter" && (E.metaKey || E.ctrlKey) ? (E.preventDefault(), v || A()) : E.key === "Escape" && (E.preventDefault(), M());
              }
            }
          ) : null,
          p ? /* @__PURE__ */ h(My, { text: i.draft }) : null,
          /* @__PURE__ */ $("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h(Ct, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: b <= 0, onClick: () => T(-1), children: /* @__PURE__ */ h(xf, { ...we, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(Ct, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: b < 0 || b >= k.length - 1, onClick: () => T(1), children: /* @__PURE__ */ h(Rf, { ...we, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              er,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: w || !!y || !p,
                onChange: (E) => i.setReason(E.target.value),
                onKeyDown: (E) => {
                  Xr(E.nativeEvent) || (E.key === "Enter" ? (E.preventDefault(), v || A()) : E.key === "Escape" && (E.preventDefault(), M()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ $(
              J,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((E) => !E),
                children: [
                  /* @__PURE__ */ h(Pf, { ...we, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ h(J, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: M, children: "取消" }),
            /* @__PURE__ */ h(
              J,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: w || !!y || v || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  A();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ h("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ h("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((E) => /* @__PURE__ */ h("li", { children: E }, E)) }) : null,
          u && p && i.history.length ? /* @__PURE__ */ h("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((E, x) => {
            const _ = E.text === p.current, D = [Ig(E.ts), E.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ $("li", { "data-block-edit-history": E.label, "data-current": _ ? "true" : void 0, children: [
              /* @__PURE__ */ $("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ $("span", { children: [
                  D,
                  _ ? "（现在用的）" : "",
                  E.reason ? ` · ${E.reason}` : ""
                ] }),
                _ ? null : /* @__PURE__ */ h(
                  J,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: w || !!y,
                    onClick: () => {
                      A(E.text, `回到「${D.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ h("p", { className: "reader-inline-edit-history-text", children: E.text })
            ] }, `${E.ts}:${x}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const ri = 6e3;
function Yl(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), s = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: s - r };
}
function Jl(e, t, n, r) {
  const o = e.width * t.width, s = e.height * t.height;
  let a = n * r / Math.max(1, o);
  const i = Math.max(o, s) * a;
  return i > ri && (a *= ri / i), {
    scale: a,
    offsetX: -e.left * t.width * a,
    offsetY: -e.top * t.height * a,
    canvasWidth: Math.max(1, Math.round(o * a)),
    canvasHeight: Math.max(1, Math.round(s * a)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (s / Math.max(1, o)))
  };
}
function nr({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: s
}) {
  const a = I(null), [i, c] = N({ status: "loading", cssHeight: 0 }), l = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return O(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const m = f.getViewport({ scale: 1 }), k = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), b = Jl(n, m, r, k), p = a.current, w = p == null ? void 0 : p.getContext("2d");
        if (!p || !w) return;
        p.width = b.canvasWidth, p.height = b.canvasHeight, c({ status: "loading", cssHeight: b.cssHeight });
        const y = f.getViewport({ scale: b.scale, offsetX: b.offsetX, offsetY: b.offsetY }), v = f.render({ canvasContext: w, viewport: y });
        d = v, await v.promise, u || c({ status: "ready", cssHeight: b.cssHeight });
      } catch (f) {
        !u && (f == null ? void 0 : f.name) !== "RenderingCancelledException" && c((m) => ({ status: "error", cssHeight: m.cssHeight }));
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
        /* @__PURE__ */ h("canvas", { ref: a, role: "img", "aria-label": s ?? `第 ${t} 页的一块`, style: { width: r, height: i.cssHeight || void 0 } }),
        i.status === "error" ? /* @__PURE__ */ h("p", { className: "reader-region-canvas-error", children: "这一块没画出来。" }) : null
      ]
    }
  );
}
const Ry = 1600, Yr = { left: 0, top: 0, width: 1, height: 1 };
function Gl(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function Py(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), s = Math.min(r(t.x), r(n.x)), a = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return a - s < 0.02 || c - i < 0.02 ? null : { left: s, top: i, width: a - s, height: c - i };
}
async function Iy(e, t, n = Yr, r = Ry) {
  const o = await e.getPage(t), s = Jl(n, o.getViewport({ scale: 1 }), r, 1), a = document.createElement("canvas");
  a.width = s.canvasWidth, a.height = s.canvasHeight;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, a.width, a.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: s.scale, offsetX: s.offsetX, offsetY: s.offsetY }) }).promise, Gl(a);
}
async function Ny(e, t = Yr) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), s = Math.max(1, Math.round(t.height * e.height)), a = document.createElement("canvas");
  a.width = o, a.height = s;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, s, 0, 0, o, s), Gl(a);
}
function Ay(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function Zl(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const Mn = /* @__PURE__ */ new Map(), _y = 512;
function oi(e) {
  let t = Mn.get(e);
  if (!t && (t = eh(e, !1).then(Zl), Mn.set(e, t), Mn.size > _y)) {
    const n = Mn.keys().next().value;
    n !== void 0 && Mn.delete(n);
  }
  return t;
}
function Ly(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const si = "rgb(40, 110, 215)", $y = 70, Cy = 1400, Oy = 520, Dy = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function Fy(e) {
  if (Dy() || typeof e.animate != "function") return;
  const t = Ly(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var s;
    (s = r.animate) == null || s.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: si }, { color: si, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function By(e, t, n) {
  return !t || !n ? oi(e) : n(t).then((r) => Zl(r) ?? oi(e));
}
function zy({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: s = !1, loadMath: a, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = q(() => {
    const p = /* @__PURE__ */ new Map(), w = [...e.blocks, ...e.tables.flatMap((y) => y.blocks)];
    for (const y of w) for (const v of y.lines) for (const g of v.items) "tex" in g && p.set(g.tex, g.svg);
    return [...p];
  }, [e]), [d, f] = N(() => /* @__PURE__ */ new Map());
  O(() => {
    let p = !0;
    return Promise.all(u.map(async ([w, y]) => [w, await By(w, y, a)])).then((w) => {
      p && f(new Map(w));
    }), () => {
      p = !1;
    };
  }, [u, a]);
  const m = Date.now() - o < 1500, k = I(null);
  O(() => {
    const p = k.current;
    if (!s || !p || typeof IntersectionObserver > "u") return;
    const w = [...p.querySelectorAll(".reader-layout-block")];
    for (const g of w) g.removeAttribute("data-risen");
    const y = /* @__PURE__ */ new Set(), v = new IntersectionObserver((g) => {
      for (const S of g) {
        if (!S.isIntersecting) continue;
        const T = S.target;
        T.setAttribute("data-risen", "run"), v.unobserve(T);
        const M = T.querySelectorAll(".reader-layout-line").length, A = setTimeout(() => {
          y.delete(A), T.setAttribute("data-risen", "done");
        }, Math.min(M * $y, Cy) + Oy + 100);
        y.add(A);
      }
    }, { threshold: 0.2 });
    for (const g of w) v.observe(g);
    return () => {
      v.disconnect();
      for (const g of y) clearTimeout(g);
    };
  }, [s, e]);
  const b = (p) => {
    var w;
    `${((w = globalThis.getSelection) == null ? void 0 : w.call(globalThis)) || ""}`.trim() || Fy(p.currentTarget);
  };
  return /* @__PURE__ */ $(
    "svg",
    {
      ref: k,
      className: `reader-layout-page${s ? " is-char-rise" : ""}`,
      "data-html-page": e.index + 1,
      viewBox: `0 0 ${e.width} ${e.height}`,
      width: t,
      height: n,
      preserveAspectRatio: "none",
      style: { fontFamily: r },
      children: [
        e.erase.map((p, w) => /* @__PURE__ */ h("rect", { x: p.rect[0], y: p.rect[1], width: p.rect[2] - p.rect[0], height: p.rect[3] - p.rect[1], fill: vn(p.fill) }, `erase:${w}`)),
        e.covers.map((p, w) => /* @__PURE__ */ h(
          "rect",
          {
            x: p.rect[0],
            y: p.rect[1],
            width: p.rect[2] - p.rect[0],
            height: p.rect[3] - p.rect[1],
            fill: vn(p.fill)
          },
          `${p.block}:${w}`
        )),
        e.tables.flatMap((p) => [
          ...(p.cover ? [p.cover] : []).map((w) => /* @__PURE__ */ h("rect", { x: w.rect[0], y: w.rect[1], width: w.rect[2] - w.rect[0], height: w.rect[3] - w.rect[1], fill: vn(w.fill) }, `${p.id}:cover`)),
          ...p.rules.map((w, y) => /* @__PURE__ */ h("rect", { x: w.rect[0], y: w.rect[1], width: w.rect[2] - w.rect[0], height: w.rect[3] - w.rect[1], fill: vn(w.fill) }, `${p.id}:rule:${y}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((p) => p.blocks)].map((p, w) => {
          const y = vn(p.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${m ? " is-arriving" : ""}`,
              "data-html-block": p.id,
              fill: y,
              fontSize: p.fontSize,
              fontWeight: p.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": w, color: y },
              children: p.lines.map((v, g) => /* @__PURE__ */ $("g", { className: "reader-layout-line", style: { "--l": g }, children: [
                c ? Hy(v, c).map(([S, T], M) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: S,
                    y: v.baseline - p.fontSize * 0.9,
                    width: T - S,
                    height: p.fontSize * 1.2,
                    rx: p.fontSize * 0.15
                  },
                  `find:${M}`
                )) : null,
                v.items.map((S, T) => {
                  const M = `${g}:${T}`;
                  if ("tex" in S) {
                    const A = d.get(S.tex);
                    if (!A) return null;
                    const P = Uh(S, v.baseline, p.fontSize);
                    return /* @__PURE__ */ h(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: S.x,
                        y: P.y,
                        width: P.width,
                        height: P.height,
                        viewBox: A.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": S.tex,
                        "data-baseline": v.baseline,
                        onClick: b,
                        dangerouslySetInnerHTML: { __html: A.inner }
                      },
                      M
                    );
                  }
                  return /* @__PURE__ */ h(
                    "text",
                    {
                      x: S.x,
                      y: v.baseline,
                      lang: S.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: S.font && (i != null && i.get(S.font)) ? `"${i.get(S.font)}", ${r}` : void 0,
                      children: S.t
                    },
                    M
                  );
                }),
                l ? Uy(v, l, e.index + 1).map(({ mark: S, x0: T, x1: M }, A) => /* @__PURE__ */ $(
                  "g",
                  {
                    className: S.className,
                    ...S.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: T, y: v.baseline - p.fontSize * 0.9, width: M - T, height: p.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: T, x2: M, y1: v.baseline + p.fontSize * 0.18, y2: v.baseline + p.fontSize * 0.18 })
                    ]
                  },
                  `mark:${A}`
                )) : null
              ] }, g))
            },
            `${p.id}:${o}:${s ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function Hy(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Us(e), o = r.toLowerCase(), s = [];
  for (let a = o.indexOf(n); a >= 0; a = o.indexOf(n, a + n.length))
    s.push(Ql(e, a, a + n.length));
  return s;
}
function Us(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function Ql(e, t, n) {
  const { starts: r } = Us(e), o = (a) => {
    const i = e.items[a + 1], c = e.items[a];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, s = (a) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= a && (i = c);
    return i;
  };
  return [e.items[s(t)].x, o(s(Math.max(t, n - 1)))];
}
function Uy(e, t, n) {
  if (!e.items.length) return [];
  const { text: r } = Us(e);
  return t(r, { page: n, pane: "translated" }).filter((o) => o.end > o.start && o.start >= 0 && o.end <= r.length).map((o) => {
    const [s, a] = Ql(e, o.start, o.end);
    return { mark: o, x0: s, x1: a };
  });
}
function js({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: s, charRise: a, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var v;
  const [d, f] = N(null), m = e.pages.has(t);
  O(() => {
    if (!m) return;
    let g = !0;
    return e.loadPage(t).then((S) => {
      g && f({ source: e, page: t, data: S });
    }), () => {
      g = !1;
    };
  }, [e, t, m]);
  const k = q(() => new Map(e.fonts.flatMap((g) => g.key ? [[g.key, g.family]] : [])), [e]), b = q(() => (g) => e.loadMath(g), [e]);
  if (!m) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const w = d.data;
  if (!w) return null;
  const y = ((v = e.background) == null ? void 0 : v.pageFor(t)) ?? null;
  return /* @__PURE__ */ $(Ne, { children: [
    i && y ? /* @__PURE__ */ h(nr, { pdf: i, page: y, region: Yr, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      zy,
      {
        page: w,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: s,
        charRise: a,
        loadMath: b,
        fontByKey: k,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const eu = Kt(null), tu = Kt(null);
function jy({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(eu.Provider, { value: e, children: /* @__PURE__ */ h(tu.Provider, { value: t, children: n }) });
}
function et() {
  return St(eu);
}
function bn() {
  return St(tu);
}
const nu = 1.414;
function Wy({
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
  hoveredRegionId: m,
  onHoverRegion: k,
  liveTranslationLayout: b,
  liveTranslationPage: p,
  showLiveTranslation: w = r === "source",
  liveTranslationMissing: y = !1
}) {
  var ie, V;
  const v = et(), g = v == null ? void 0 : v.revisedBlocks, S = v == null ? void 0 : v.blockEdit, T = S == null ? void 0 : S.pendingEdits, M = v == null ? void 0 : v.editBlock, A = (v == null ? void 0 : v.findTerm) || "", P = r === "translated" ? "translated" : v != null && v.compareVersion ? "compare" : "source", R = r === "translated" ? (v == null ? void 0 : v.translatedLayout) ?? null : null, E = !!(R != null && R.source.pages.has(e)), x = v == null ? void 0 : v.textMarks, _ = q(
    () => x ? ({ str: z }) => Tg(z, x(z, { page: e, pane: P }), A) : A ? ({ str: z }) => In(z, A) : void 0,
    [A, x, e, P]
  ), D = I(c ?? nu), [C, U] = N(D.current);
  O(() => {
    c != null && Math.abs(c - D.current) >= 1e-3 && (D.current = c, U(c));
  }, [c]);
  const K = I(u);
  K.current = u;
  const Y = I(null), te = I((z) => {
    var ee;
    Y.current = z, (ee = K.current) == null || ee.call(K, z);
  }).current, oe = I(null), Q = I(`${t}@${n}`);
  Ae(() => {
    const z = `${t}@${n}`;
    Q.current !== z && (Q.current = z, o && Ky(Y.current, oe.current));
  }, [o, n, t]), O(() => {
    o || go(oe.current);
  }, [o]), O(() => () => go(oe.current), []);
  const ue = Math.max(120, Math.floor(t * C)), me = Math.max(ue, Math.ceil(a || 0)), ve = nt(d, t, ue), G = q(
    () => jg(f, t, ue),
    [ue, f, t]
  ), [de, xe] = N(null), ye = typeof k == "function", ce = ye ? m ?? null : de, ke = (z) => {
    ye ? z !== (m ?? null) && (k == null || k(z)) : xe((ee) => ee === z ? ee : z);
  }, W = q(
    () => G.find((z) => z.itemId === ce) || null,
    [ce, G]
  ), Z = r === "translated" && ((ie = S == null ? void 0 : S.target) == null ? void 0 : ie.itemId) || "", se = q(
    () => Z && G.find((z) => z.itemId === Z) || null,
    [Z, G]
  ), fe = Ty(Y, o ? W : null, G, t), B = (z) => {
    var Re, he, le, Se;
    if (z.pointerType === "touch") return;
    if (v != null && v.pointerTaken) {
      ke(null);
      return;
    }
    if (z.buttons !== 0) {
      ke(null);
      return;
    }
    if ((he = (Re = z.target) == null ? void 0 : Re.closest) != null && he.call(Re, `.${ql}`) || (Se = (le = z.target) == null ? void 0 : le.closest) != null && Se.call(le, `.${Xl}`)) return;
    const ee = z.currentTarget.getBoundingClientRect(), re = z.clientX - ee.left, be = z.clientY - ee.top;
    if (vy(fe, re, be)) return;
    const Ee = ti(G, re, be);
    ke((Ee == null ? void 0 : Ee.itemId) || null);
  }, F = (z) => {
    if (z.pointerType === "mouse") return;
    const ee = z.currentTarget.getBoundingClientRect(), re = ti(
      G,
      z.clientX - ee.left,
      z.clientY - ee.top
    );
    ke((re == null ? void 0 : re.itemId) || null);
  }, X = (z) => {
    !Number.isFinite(z) || z <= 0 || Math.abs(D.current - z) < 1e-3 || (D.current = z, U(z), l == null || l(e, z));
  };
  return /* @__PURE__ */ $(
    "div",
    {
      ref: te,
      [$e]: e,
      [Ce]: r,
      [qr]: ue,
      className: $s,
      onPointerMoveCapture: B,
      onPointerDown: F,
      onDoubleClick: (z) => {
        const ee = v == null ? void 0 : v.zoomBlock;
        !ee || v != null && v.pointerTaken || !W || Ye(W.highlight.region) === "figure" && (z.preventDefault(), ee(W.itemId));
      },
      onPointerLeave: (z) => {
        z.pointerType === "mouse" && ke(null);
      },
      style: {
        width: t,
        height: me,
        minHeight: me
      },
      children: [
        o ? /* @__PURE__ */ h(
          sf,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: s && !E,
            customTextRenderer: _,
            renderAnnotationLayer: !1,
            className: vl,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: Nr,
                style: { width: t, height: ue }
              }
            ),
            onLoadSuccess: (z) => {
              try {
                const ee = z.getViewport({ scale: 1 });
                if (ee.width > 0) {
                  const re = ee.height / ee.width;
                  X(re);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              go(oe.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: Nr,
            style: { width: t, height: ue },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ h("div", { ref: oe, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        ve ? /* @__PURE__ */ h(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: ve,
            "aria-hidden": "true"
          }
        ) : null,
        o && s && w ? /* @__PURE__ */ h(
          dy,
          {
            layoutPage: b,
            pageState: p,
            width: t,
            height: ue
          }
        ) : null,
        o && w && y ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (T != null && T.size) ? /* @__PURE__ */ h(hy, { targets: G, edits: T, width: t, excludeId: se == null ? void 0 : se.itemId }) : null,
        o && se && S ? /* @__PURE__ */ h(
          xy,
          {
            target: se,
            page: { width: t, height: ue },
            edit: S,
            showSource: !!(v != null && v.editShowsSource),
            regions: v == null ? void 0 : v.regions,
            jumpToBlock: v == null ? void 0 : v.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (g != null && g.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: G.filter((z) => g.has(z.itemId)).map((z) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": z.itemId,
            style: { left: z.rect.left, top: z.rect.top, height: z.rect.height }
          },
          z.itemId
        )) }) : null,
        o && R && E ? /* @__PURE__ */ h(
          js,
          {
            source: R.source,
            page: e,
            width: t,
            height: ue,
            fontFamily: R.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: A,
            textMarks: x,
            coverWhileLoading: !0
          }
        ) : null,
        (V = v == null ? void 0 : v.pageLayers) == null ? void 0 : V.map((z) => /* @__PURE__ */ h(Fr, { children: z.render({ page: e, width: t, height: ue, pane: P, active: o }) }, z.id)),
        /* @__PURE__ */ h(
          ey,
          {
            target: o && !(v != null && v.pointerTaken) && (W == null ? void 0 : W.itemId) !== (se == null ? void 0 : se.itemId) ? W : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: W && (g == null ? void 0 : g.get(W.itemId)) || 0,
            onEdit: M,
            onZoom: v == null ? void 0 : v.zoomBlock,
            frameRect: fe == null ? void 0 : fe.rect,
            placement: fe == null ? void 0 : fe.placement,
            tailTop: fe == null ? void 0 : fe.tailTop
          }
        )
      ]
    }
  );
}
const qy = mn(Wy);
function Ky(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function go(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const yo = 5, Vy = "120% 0px", Xy = 120, Yy = "25% 0px";
let ai = 1;
const ii = /* @__PURE__ */ new WeakMap();
function Jy(e) {
  if (!e) return 0;
  const t = ii.get(e);
  if (t) return t;
  const n = ai;
  return ai += 1, ii.set(e, n), n;
}
function Gy() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const Zy = rf(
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
    onOutline: m,
    onDocument: k,
    onMissingPart: b,
    onLoadError: p,
    onNumPagesChange: w,
    activeRegion: y = null,
    regions: v = [],
    readerMetadata: g = null,
    hoveredRegionId: S = null,
    onHoverRegion: T,
    liveTranslation: M,
    showLiveTranslation: A = t === "source",
    liveTranslationPendingLabel: P = "",
    paneAction: R
  }, E) {
    dl();
    const { file: x, loading: _, error: D } = Th(n, r), C = `${n}\0${Jy(x)}`, U = I(C);
    U.current = C;
    const [K, Y] = N(null), te = q(() => {
      const H = yh(x);
      if (!H) return null;
      if ("ranged" in H) {
        const ne = ul(H.ranged, {
          onFailure: () => Y({ identity: C, retry: ne.retry })
        });
        return { range: ne };
      }
      return H;
    }, [x, n]), oe = (K == null ? void 0 : K.identity) === C ? K : null, [Q, ue] = N(0), me = Q > 0;
    O(() => {
      if (!(!oe || !b))
        return b(t, { opened: me, retry: () => {
          Y(null), oe.retry();
        } }), () => b(t, null);
    }, [oe, b, me, t]);
    const [ve, G] = N(""), [de, xe] = N(null), [ye, ce] = N(480), ke = I(null), W = I(0), Z = q(() => Gy(), []), se = q(() => ({
      cMapUrl: fn().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: fn().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: ll,
      disableAutoFetch: !0
    }), []);
    Rs(E, () => de, [de]), O(() => {
      const H = (ge) => {
        W.current = ge, ce(ge);
      }, ne = (ge) => {
        const Oe = Mm(ge, W.current);
        if (Oe !== "ignore") {
          if (ke.current && clearTimeout(ke.current), Oe === "immediate") {
            H(ge);
            return;
          }
          ke.current = setTimeout(() => H(ge), xl);
        }
      }, ae = !!(c && c >= 80);
      ne(ae ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const Le = !ae && i && typeof ResizeObserver < "u" ? new ResizeObserver((ge) => {
        var Oe, je;
        ne(((je = (Oe = ge[0]) == null ? void 0 : Oe.contentRect) == null ? void 0 : je.width) ?? i.clientWidth);
      }) : null;
      return Le && i && Le.observe(i), () => {
        Le == null || Le.disconnect(), ke.current && clearTimeout(ke.current);
      };
    }, [c, i, s]);
    const fe = q(
      () => Ml(ye, o),
      [ye, o]
    ), [B, F] = N(() => /* @__PURE__ */ new Map()), [X, ie] = N(() => /* @__PURE__ */ new Set()), [V, z] = N(() => /* @__PURE__ */ new Set()), ee = I(/* @__PURE__ */ new Map()), re = I(null), be = I(null), [Ee, Re] = N(() => /* @__PURE__ */ new Set()), he = I(/* @__PURE__ */ new Map()), le = L((H, ne) => {
      F((ae) => {
        if (ae.get(H) === ne) return ae;
        const pe = new Map(ae);
        return pe.set(H, ne), pe;
      });
    }, []), Se = L((H, ne) => {
      const ae = ee.current, pe = ae.get(H), Le = [re.current, be.current];
      if (pe)
        for (const ge of Le)
          try {
            ge == null || ge.unobserve(pe);
          } catch {
          }
      if (ne) {
        ae.set(H, ne);
        for (const ge of Le)
          try {
            ge == null || ge.observe(ne);
          } catch {
          }
      } else
        ae.delete(H);
    }, []), Pe = I(/* @__PURE__ */ new Map()), Ie = L((H) => {
      const ne = Pe.current;
      let ae = ne.get(H);
      return ae || (ae = (pe) => Se(H, pe), ne.set(H, ae)), ae;
    }, [Se]);
    O(() => {
      if (typeof IntersectionObserver > "u") return;
      const H = he.current, ne = new IntersectionObserver(
        (ae) => {
          const { entering: pe, leaving: Le } = dg(ae, (ge) => ee.current.get(ge));
          if ((pe.length || Le.length) && ie((ge) => {
            let Oe = null;
            for (const je of pe)
              ge.has(je) || (Oe = Oe || new Set(ge), Oe.add(je));
            for (const je of Le)
              ge.has(je) && (Oe = Oe || new Set(ge), Oe.delete(je));
            return Oe || ge;
          }), pe.length) {
            for (const ge of pe) {
              const Oe = H.get(ge);
              Oe && (clearTimeout(Oe), H.delete(ge));
            }
            z((ge) => {
              let Oe = null;
              for (const je of pe)
                ge.has(je) || (Oe = Oe || new Set(ge), Oe.add(je));
              return Oe || ge;
            });
          }
          for (const ge of Le)
            H.has(ge) || H.set(ge, setTimeout(() => {
              H.delete(ge), z((Oe) => {
                if (!Oe.has(ge)) return Oe;
                const je = new Set(Oe);
                return je.delete(ge), je;
              });
            }, Xy));
        },
        { root: i, rootMargin: Vy, threshold: 0 }
      );
      re.current = ne;
      for (const ae of ee.current.values())
        try {
          ne.observe(ae);
        } catch {
        }
      return () => {
        ne.disconnect(), re.current === ne && (re.current = null);
        for (const ae of H.values()) clearTimeout(ae);
        H.clear();
      };
    }, [i]), O(() => {
      if (typeof IntersectionObserver > "u") return;
      const H = new IntersectionObserver(
        (ne) => {
          Re((ae) => {
            let pe = null;
            for (const Le of ne) {
              const ge = Vr(Le.target);
              !Number.isFinite(ge) || Le.isIntersecting === ae.has(ge) || (pe = pe || new Set(ae), Le.isIntersecting ? pe.add(ge) : pe.delete(ge));
            }
            return pe || ae;
          });
        },
        { root: i, rootMargin: Yy, threshold: 0 }
      );
      be.current = H;
      for (const ne of ee.current.values())
        try {
          H.observe(ne);
        } catch {
        }
      return () => {
        H.disconnect(), be.current === H && (be.current = null);
      };
    }, [i]);
    const ze = !!i && typeof IntersectionObserver < "u";
    Ae(() => {
      ue(0), G(""), ie(/* @__PURE__ */ new Set()), z(/* @__PURE__ */ new Set()), F(/* @__PURE__ */ new Map()), ee.current.clear();
      const H = he.current;
      for (const ne of H.values()) clearTimeout(ne);
      H.clear(), w == null || w(0, t);
    }, [C, w, t]);
    const _e = L(
      (H) => {
        if (U.current !== C) return;
        const ne = H.numPages;
        ue(ne), G(""), w == null || w(ne, t), f == null || f({ numPages: ne, pane: t }), k && typeof H.getPage == "function" && k(H, t), m && typeof H.getOutline == "function" && lg(H).then((ae) => {
          U.current === C && m(ae, t);
        }, () => {
        });
      },
      [C, f, m, k, w, t]
    ), rt = L(
      (H) => {
        if (U.current !== C) return;
        const ne = (H == null ? void 0 : H.message) || "PDF 解析失败";
        G(ne), ue(0), w == null || w(0, t), p == null || p(H, t);
      },
      [C, p, w, t]
    ), qe = q(
      () => Q > 0 ? Array.from({ length: Q }, (H, ne) => ne + 1) : [],
      [Q]
    );
    O(() => {
      typeof IntersectionObserver < "u" || z(new Set(qe));
    }, [qe]);
    const it = q(
      () => tt(y, g, t),
      [y, g, t]
    ), Ke = q(() => {
      const H = /* @__PURE__ */ new Map();
      for (const ne of v) {
        const ae = tt(ne, g, t);
        if (!ae) continue;
        const pe = H.get(ae.box.page) || [];
        pe.push(ae), H.set(ae.box.page, pe);
      }
      return H;
    }, [t, g, v]), Je = q(() => {
      const H = /* @__PURE__ */ new Set();
      if (!S) return H;
      for (const [ne, ae] of Ke)
        ae.some((pe) => pe.itemId === S) && H.add(ne);
      return H;
    }, [S, Ke]), Ge = q(() => {
      if (Q === 0) return /* @__PURE__ */ new Set();
      if (!s) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(qe);
      if (X.size === 0) {
        const pe = Math.min(Q, yo * 2 + 1);
        return new Set(Array.from({ length: pe }, (Le, ge) => ge + 1));
      }
      const ne = /* @__PURE__ */ new Set(), ae = l === "off" ? yo : yo * 2;
      for (const pe of X)
        for (let Le = -ae; Le <= ae; Le++) {
          const ge = pe + Le;
          ge >= 1 && ge <= Q && ne.add(ge);
        }
      return ne;
    }, [Q, qe, i, s, X, l]), Lt = !n || !!D || !!ve, j = n && (D || ve) || a;
    return /* @__PURE__ */ $(
      "section",
      {
        ref: xe,
        className: `reader-panel ${pt}${s ? "" : " is-hidden"}`,
        [Ce]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": s ? "true" : "false",
        "data-live-translation-status": (M == null ? void 0 : M.jobStatus) || void 0,
        "aria-hidden": s ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          R ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: R }) : null,
          P ? /* @__PURE__ */ $("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: P })
          ] }) : null,
          Lt && !_ ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: j }) : null,
          _ ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          te && !D ? /* @__PURE__ */ h(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${fe}px` },
              children: /* @__PURE__ */ h(
                af,
                {
                  file: te,
                  loading: null,
                  error: null,
                  options: se,
                  onLoadSuccess: _e,
                  onLoadError: rt,
                  className: "reader-react-pdf-document",
                  children: qe.map((H) => {
                    if (Ge.has(H))
                      return /* @__PURE__ */ h(
                        qy,
                        {
                          pane: t,
                          pageNumber: H,
                          width: fe,
                          devicePixelRatio: Z,
                          active: V.has(H),
                          textLayer: !ze || Ee.has(H),
                          syncedMinHeight: (u == null ? void 0 : u.get(H)) || 0,
                          onMetrics: d,
                          cachedAspect: B.get(H),
                          onAspectChange: le,
                          sentinelRef: Ie(H),
                          regionHighlight: (it == null ? void 0 : it.box.page) === H ? it : null,
                          regionTargets: Ke.get(H),
                          hoveredRegionId: S && Je.has(H) ? S : null,
                          onHoverRegion: T,
                          liveTranslationLayout: M == null ? void 0 : M.layoutByPage.get(H - 1),
                          liveTranslationPage: M == null ? void 0 : M.pagesByPage.get(H - 1),
                          showLiveTranslation: A,
                          liveTranslationMissing: $p(M, H - 1)
                        },
                        `${t}-${H}`
                      );
                    const ae = B.get(H) ?? nu, pe = Math.max(120, Math.floor(fe * ae)), Le = Math.max(pe, Math.ceil((u == null ? void 0 : u.get(H)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: Ie(H),
                        [$e]: H,
                        [Ce]: t,
                        [qr]: pe,
                        className: `${$s} is-placeholder`,
                        style: {
                          width: fe,
                          height: Le,
                          minHeight: Le
                        },
                        children: /* @__PURE__ */ h(
                          "div",
                          {
                            className: Nr,
                            style: { width: fe, height: pe },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${H}`
                    );
                  })
                },
                C
              )
            }
          ) : null
        ]
      }
    );
  }
), ci = mn(Zy), Qy = 2e3, eb = 6, tb = 500, li = "reader-react-resizing";
function nb(e, t) {
  const n = I(null), r = I(null);
  Ae(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const s = r.current;
    s == null || s.stop();
    let a = s ? { pane: s.pane, progress: s.progress, started: s.started } : null;
    if (!a) {
      const g = rb(e), S = an(e, g);
      if (!S) return;
      a = { pane: g, progress: S, started: performance.now() };
    }
    const { pane: i, progress: c, started: l } = a;
    let u = 0, d = null, f = e.scrollHeight, m = f, k = 0, b = l;
    const p = /* @__PURE__ */ new WeakMap(), w = typeof ResizeObserver > "u" ? null : new ResizeObserver((g) => {
      let S = !1;
      for (const T of g) {
        const M = Math.round(T.contentRect.height);
        p.has(T.target) && p.get(T.target) !== M && (S = !0), p.set(T.target, M);
      }
      S && Bt(e, c, "auto", i);
    }), y = () => {
      var g;
      d && clearTimeout(d), cancelAnimationFrame(u), w == null || w.disconnect(), e.classList.remove(li);
      for (const S of ui) e.removeEventListener(S, y);
      ((g = r.current) == null ? void 0 : g.stop) === y && (r.current = null);
    }, v = () => {
      Bt(e, c, "auto", i);
      const g = e.scrollHeight;
      k = g === m ? k + 1 : 0, m = g;
      const S = performance.now() - b;
      k >= eb && (g !== f || S > tb) || S > Qy ? y() : u = requestAnimationFrame(v);
    };
    for (const g of ui) e.addEventListener(g, y, { passive: !0 });
    for (const g of Array.from(e.children)) w == null || w.observe(g);
    e.classList.add(li), r.current = { ...a, stop: y }, d = setTimeout(() => {
      d = null, b = performance.now(), f = e.scrollHeight, m = f, k = 0, u = requestAnimationFrame(v);
    }, xl);
  }, [e, t]), O(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function rb(e) {
  for (const t of Array.from(e.querySelectorAll(`[${$e}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Ce) || null;
  }
  return null;
}
const ui = ["wheel", "touchstart", "keydown", "pointerdown"], ob = 3;
function ru(e, t) {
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
      if (Math.hypot(l, u) < ob) return;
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
function sb(e) {
  O(() => {
    if (e)
      return ru(e, (t) => {
        var s;
        const n = ((s = t.closest) == null ? void 0 : s.call(t, `.${pt}`)) ?? null, r = { top: e.scrollTop, left: (n == null ? void 0 : n.scrollLeft) ?? 0 }, o = t.closest("[data-ink-active]");
        return {
          cursor: o ? getComputedStyle(o).cursor : "grabbing",
          move: (a, i) => {
            e.scrollTop = r.top - i, n && (n.scrollLeft = r.left - a);
          }
        };
      });
  }, [e]);
}
function ab(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function ib(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(pt)) && ((n = e.hasAttribute) != null && n.call(e, Ce)));
}
function cb(e, t) {
  O(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const s = o.target;
      if (!ib(s) || s.classList.contains("is-hidden")) return;
      if (n.has(s)) {
        n.delete(s);
        return;
      }
      const a = Array.from(e.querySelectorAll(`.${pt}[${Ce}]`));
      for (const i of a) {
        if (i === s || i.classList.contains("is-hidden")) continue;
        const c = ab(s, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function lb(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: s } = e, a = o - r;
  if (!(t > 0) || !(r > 0) || a <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, s / a));
  return { size: i, offset: c * l };
}
function ub(e, t, n, r) {
  const o = t - n, s = e.scrollWidth - e.width;
  return o <= 0 || s <= 0 ? 0 : r * s / o;
}
const di = 12;
function Ws(e) {
  return Array.from(e.querySelectorAll(`.${pt}[${Ce}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function db(e) {
  const t = e.getBoundingClientRect();
  return Ws(e).map((n) => {
    const r = n.getBoundingClientRect();
    return {
      pane: n.getAttribute(Ce) || "",
      left: r.left - t.left,
      width: n.clientWidth,
      scrollWidth: n.scrollWidth,
      scrollLeft: n.scrollLeft
    };
  });
}
function fb(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function hb(e, t) {
  return e ? Ws(e).find((n) => n.getAttribute(Ce) === t) ?? null : null;
}
function mb({ shellEl: e }) {
  const [t, n] = N([]), r = I(0), o = L(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const a = db(e);
      n((i) => fb(i, a) ? i : a);
    }));
  }, [e]);
  O(() => {
    if (!e) return;
    o();
    const a = e.ownerDocument.defaultView;
    e.addEventListener("scroll", o, { capture: !0, passive: !0 });
    const i = a && typeof a.ResizeObserver < "u" ? new a.ResizeObserver(o) : null, c = () => {
      if (i) {
        i.disconnect(), i.observe(e);
        for (const d of Ws(e))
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
  return s.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: s.map((a) => /* @__PURE__ */ h(pb, { metrics: a, shellEl: e }, a.pane)) }) : null;
}
function pb({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - di * 2), r = lb(e, n), o = I(null);
  if (!r) return null;
  const s = (f) => {
    const m = hb(t, e.pane);
    m && (m.scrollLeft = f);
  }, a = (f) => {
    var m, k;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (k = (m = f.currentTarget).setPointerCapture) == null || k.call(m, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const m = o.current;
    !m || m.pointerId !== f.pointerId || s(m.startScroll + ub(e, n, r.size, f.clientX - m.startX));
  }, c = (f) => {
    var m, k, b;
    ((m = o.current) == null ? void 0 : m.pointerId) === f.pointerId && (o.current = null, (b = (k = f.currentTarget).releasePointerCapture) == null || b.call(k, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const m = f.currentTarget.getBoundingClientRect(), k = f.clientX - m.left, b = e.width * 0.8;
    s(e.scrollLeft + (k < r.offset ? -b : b));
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
      style: { left: e.left + di, width: n },
      onPointerDown: l,
      children: /* @__PURE__ */ h(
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
function ou(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function gb(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function yb({ compare: e, onDone: t }) {
  return /* @__PURE__ */ $("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ h("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ h("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var a;
      const r = n.versionId === e.readingVersionId, o = ((a = e.compared) == null ? void 0 : a.versionId) === n.versionId, s = e.loading === n.versionId;
      return /* @__PURE__ */ h("li", { children: /* @__PURE__ */ $(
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-name", children: n.name }),
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: ou(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(zn, { ...we, "aria-hidden": !0 }) : null,
            s ? /* @__PURE__ */ h(If, { ...we, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ h("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ $("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ $(
        J,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ h(zn, { ...we, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ $(
        J,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ h(mt, { ...we, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function fi({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = gb(t), s = [e === "compare" ? "对比" : "正在读", r, ou(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ $("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: s })
  ] });
}
function bb({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = N({ source: null, translated: null });
  return Ae(() => {
    if (!e) return;
    const s = () => {
      const i = e.getBoundingClientRect(), c = (l) => {
        const u = e.querySelector(`[${Ce}="${l}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: c("source"), translated: c("translated") });
    };
    s();
    const a = typeof ResizeObserver > "u" ? null : new ResizeObserver(s);
    return a == null || a.observe(e), e.querySelectorAll(`[${Ce}]`).forEach((i) => a == null ? void 0 : a.observe(i)), window.addEventListener("resize", s), e.addEventListener("scroll", s, { passive: !0 }), () => {
      a == null || a.disconnect(), window.removeEventListener("resize", s), e.removeEventListener("scroll", s);
    };
  }, [e]), /* @__PURE__ */ $("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(fi, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(fi, { role: "reading", ...n }) }) : null
  ] });
}
const wb = () => () => {
}, hi = () => null;
function vb({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: s = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function su(e, t, n = e * 2, r = 0, o = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r + o, n) : e * 2 : o > 0 && e > 0 ? Math.min(e + o, n) : e;
}
function kb(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function Sb(e) {
  const t = et(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    keptWidth: s = 0,
    liveTranslation: a,
    paneComposition: i
  } = e, c = (i == null ? void 0 : i.visibleMode) ?? e.mode ?? "compare", l = (i == null ? void 0 : i.compareMode) ?? e.compareMode ?? c === "compare", u = (i == null ? void 0 : i.showSource) ?? e.showSource ?? !0, d = (i == null ? void 0 : i.showTranslated) ?? e.showTranslated ?? (c === "compare" || c === "translated"), f = (i == null ? void 0 : i.overlayOnSource) ?? e.overlayOnSource ?? !1, m = e.bindShell ?? (t == null ? void 0 : t.bindShell), k = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, b = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? tr, p = l ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", w = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, y = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), v = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, g = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, S = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, T = (t == null ? void 0 : t.compareVersion) ?? null, M = (T == null ? void 0 : T.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", A = (t == null ? void 0 : t.translatedLayout) ?? null, P = A ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", R = T ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, E = A ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, x = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), _ = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), D = t == null ? void 0 : t.onPdfOutline, C = t == null ? void 0 : t.onPdfDocument, U = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), K = e.regions ?? (t == null ? void 0 : t.regions) ?? [], Y = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), te = (t == null ? void 0 : t.regionHover) ?? null, [oe, Q] = N(null), ue = Vt(
    te ? te.subscribe : wb,
    te ? () => te.get().itemId : hi,
    te ? () => te.get().itemId : hi
  ), me = te ? ue : oe, ve = L((Z) => {
    te ? te.set(Z, "pdf") : Q(Z);
  }, [te]), G = vb({
    mode: c,
    compareMode: l,
    showSource: u,
    showTranslated: d,
    markdownSplit: n,
    overlayOnSource: f
  }), xe = Number.isFinite(w) && w > 0 ? su(
    w,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !G.compareMode && p === "off",
    typeof document > "u" ? w * 2 : document.documentElement.clientWidth,
    o,
    // 翻译还在跑时点「对照」只有一栏，也按对照算。
    c !== "compare" && p === "off" ? s : 0
  ) : null;
  nb(k, xe), cb(k, G.compareMode), sb(k);
  const [ye, ce] = N({}), ke = L((Z, se) => {
    ce((fe) => ({ ...fe, [Z]: se }));
  }, []), W = [G.showSource && ye.source, G.showTranslated && ye.translated].filter((Z) => !!Z);
  return /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ $(
      "div",
      {
        ref: m,
        className: wl,
        "data-reader-region-count": K.length,
        "data-reader-structured-region-count": K.filter(Br).length,
        "data-reader-metadata-ready": Y ? "true" : "false",
        children: [
          /* @__PURE__ */ $(
            "main",
            {
              className: `${Ls} reader-mode-${G.mode}`,
              "data-reader-mode": G.compareMode ? c : n ? "markdown-split" : r ? "assistant-split" : c,
              children: [
                v ? /* @__PURE__ */ h(
                  ci,
                  {
                    pane: "source",
                    url: M,
                    preloadedFile: R,
                    userZoom: b,
                    visible: G.showSource,
                    scrollRoot: k,
                    pageWidthOverride: xe,
                    spread: p,
                    rowHeights: G.compareMode ? y : void 0,
                    onMetrics: x,
                    emptyLabel: S ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: _,
                    onOutline: T ? void 0 : D,
                    onDocument: T ? void 0 : C,
                    onMissingPart: ke,
                    activeRegion: U,
                    regions: (T == null ? void 0 : T.regions) ?? K,
                    readerMetadata: Y,
                    hoveredRegionId: me,
                    onHoverRegion: ve,
                    liveTranslation: f ? a : void 0,
                    showLiveTranslation: f,
                    liveTranslationPendingLabel: f ? kb(a) : "",
                    paneAction: f && G.showTranslated ? /* @__PURE__ */ $(Ne, { children: [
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
                  T ? `compare:${T.url}` : "source"
                ) : null,
                g ? /* @__PURE__ */ h(
                  ci,
                  {
                    pane: "translated",
                    url: P,
                    preloadedFile: E,
                    userZoom: b,
                    visible: G.showTranslated,
                    scrollRoot: k,
                    pageWidthOverride: xe,
                    spread: p,
                    rowHeights: G.compareMode ? y : void 0,
                    onMetrics: x,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: _,
                    onOutline: A ? void 0 : D,
                    onDocument: A ? void 0 : C,
                    onMissingPart: ke,
                    activeRegion: U,
                    regions: K,
                    readerMetadata: Y,
                    hoveredRegionId: me,
                    onHoverRegion: ve,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  A ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ h(mb, { shellEl: k }),
          T ? /* @__PURE__ */ h(bb, { shellEl: k, left: T.left, right: T.right }) : null
        ]
      }
    ),
    W.length ? /* @__PURE__ */ $("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ h("span", { children: W.every((Z) => Z.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ h(J, { variant: "ghost", size: "sm", onClick: () => W.forEach((Z) => Z.retry()), children: "重试" })
    ] }) : null
  ] });
}
const Tb = 72, cr = 1500, Eb = 2e3, Mb = 1200;
function xb(e, t) {
  return e - t < Tb;
}
function Rb(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Pb(e, t) {
  const [n, r] = N(!0), o = I(null), s = I(!1), a = I(!1), i = L(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = L((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, a.current || r(!1);
    }, u);
  }, [i]);
  O(() => {
    var g;
    const u = (g = e.current) == null ? void 0 : g.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, m = (S) => {
      S.pointerType !== "touch" && (xb(S.clientY, d) ? s.current || (s.current = !0, i(), r(!0)) : s.current && (s.current = !1, c(cr)));
    }, k = () => {
      s.current && (s.current = !1, c(cr));
    }, b = (S) => {
      a.current = S.target instanceof Element && Rb(S.target), a.current && (i(), r(!0));
    }, p = (S) => {
      var A;
      const T = S.relatedTarget;
      if (T instanceof Node && ((A = e.current) != null && A.contains(T))) return;
      const M = a.current;
      a.current = !1, M && !s.current && c(cr);
    }, w = () => {
      s.current || (r(!0), c(cr));
    }, y = () => {
      a.current = !1;
    }, v = e.current;
    return c(Eb), v == null || v.addEventListener("focusin", b), v == null || v.addEventListener("focusout", p), v == null || v.addEventListener("pointerdown", y), u.addEventListener("scroll", w, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", m, { passive: !0 }), u.addEventListener("pointerleave", k), window.addEventListener("resize", f), () => {
      i(), v == null || v.removeEventListener("focusin", b), v == null || v.removeEventListener("focusout", p), v == null || v.removeEventListener("pointerdown", y), u.removeEventListener("scroll", w, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", m), u.removeEventListener("pointerleave", k), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = I(t);
  return O(() => {
    l.current !== t && (l.current = t, !s.current && (r(!0), c(Mb)));
  }, [t, c]), n;
}
const Ib = [
  { id: "source", label: "原文", Icon: Kc },
  { id: "compare", label: "对照", Icon: Vc },
  { id: "translated", label: "译文", Icon: Xc }
];
function Nb(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function Ab(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function _b({ mode: e, documentReady: t, sourceViewOnly: n = !1, liveTranslation: r = null, onModeChange: o, study: s = null }) {
  const a = !!(s != null && s.on) && e === "translated", i = Ib.map(({ id: c, label: l, Icon: u }) => {
    const d = Ab({ id: c, documentReady: t, sourceViewOnly: n, liveTranslationAvailable: !!r });
    return {
      key: c,
      label: l,
      Icon: u,
      active: e === c && !(c === "translated" && a),
      disabled: d,
      title: d ? `${l} 需要文档任务` : l,
      pick: () => {
        c === "translated" && (s == null || s.choose(!1)), o(c);
      }
    };
  });
  return s && i.push({
    key: "study",
    label: "学习版",
    Icon: Nf,
    active: a,
    disabled: s.busy,
    title: s.error || (s.busy ? "正在换过去…" : "学习版：译文里夹着英文词，点词看意思"),
    pick: () => {
      s.choose(!0), o("translated");
    }
  }), i;
}
function Lb({ liveTranslation: e = null, completion: t = null }) {
  if (e) {
    const n = Nb(e.state);
    return /* @__PURE__ */ $("div", { className: "reader-live-strip", children: [
      /* @__PURE__ */ $(
        "button",
        {
          type: "button",
          className: `reader-live-translation-toggle is-${e.state.connection}${e.visible ? " is-active" : ""}`,
          "aria-pressed": e.visible,
          "aria-label": e.visible ? "隐藏实时译文" : "显示实时译文",
          title: e.state.error || `${n}，${e.visible ? "点一下看原文" : "点一下叠上译文"}`,
          onClick: e.onToggle,
          children: [
            /* @__PURE__ */ h(Af, { ...Te, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: n })
          ]
        }
      ),
      e.latestPage && e.onJumpToLatest && e.latestPage !== e.currentPage ? /* @__PURE__ */ $(
        J,
        {
          className: "reader-live-translation-toggle reader-live-jump",
          "aria-label": `跳到最新译好的第 ${e.latestPage} 页`,
          title: `跳到最新译好的第 ${e.latestPage} 页`,
          onClick: e.onJumpToLatest,
          children: [
            /* @__PURE__ */ h(_f, { ...Te, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
          ]
        }
      ) : null
    ] });
  }
  return t ? /* @__PURE__ */ h("div", { className: "reader-live-strip", children: /* @__PURE__ */ $(
    J,
    {
      className: "reader-live-translation-toggle is-done",
      title: "翻译完成，左右对照看最终译文",
      onClick: t.onOpenCompare,
      children: [
        /* @__PURE__ */ h(Lf, { ...Te, "aria-hidden": !0 }),
        /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
      ]
    }
  ) }) : null;
}
function $b(e) {
  const t = et(), {
    mode: n,
    liveTranslation: r = null,
    completion: o = null
  } = e, s = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, a = I(null), i = Pb(a, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ $("header", { className: "reader-workspace-bar", ref: a, "data-revealed": i ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ $("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: _b({ ...e, sourceViewOnly: s }).map(({ key: c, label: l, Icon: u, active: d, disabled: f, title: m, pick: k }) => /* @__PURE__ */ $(Fr, { children: [
          /* @__PURE__ */ h(
            "button",
            {
              type: "button",
              className: `reader-workspace-tab${d ? " is-active" : ""}`,
              role: "tab",
              "aria-selected": d,
              "aria-label": l,
              title: m,
              disabled: f,
              onClick: k,
              children: /* @__PURE__ */ h(u, { ...Te, "aria-hidden": !0 })
            }
          ),
          c === "compare" ? e.compareExtra : null
        ] }, c)) }),
        /* @__PURE__ */ h(Lb, { liveTranslation: r, completion: o })
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
function Cb({ children: e }) {
  const [t, n] = N(!1), r = I(null), o = () => n(!1);
  return O(() => {
    if (!t) return;
    const s = (i) => {
      var c;
      (c = r.current) != null && c.contains(i.target) || o();
    }, a = (i) => {
      i.key === "Escape" && o();
    };
    return document.addEventListener("pointerdown", s, !0), document.addEventListener("keydown", a), () => {
      document.removeEventListener("pointerdown", s, !0), document.removeEventListener("keydown", a);
    };
  }, [t]), /* @__PURE__ */ $("div", { className: "reader-bar-more", ref: r, children: [
    /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "更多", title: "更多", "aria-expanded": t, "aria-pressed": t, onClick: () => n((s) => !s), children: /* @__PURE__ */ h(Yc, { ...Te, "aria-hidden": !0 }) }),
    t ? /* @__PURE__ */ h("div", { className: "reader-bar-more-panel reader-floating-surface", role: "group", "aria-label": "更多", children: e(o) }) : null
  ] });
}
function Ot({ name: e, note: t, children: n, className: r, ...o }) {
  return e ? /* @__PURE__ */ $(J, { className: `${r ?? ""} reader-bar-more-row`, ...o, children: [
    n,
    /* @__PURE__ */ $("span", { className: "reader-bar-more-text", children: [
      /* @__PURE__ */ h("span", { children: e }),
      t ? /* @__PURE__ */ h("small", { children: t }) : null
    ] })
  ] }) : /* @__PURE__ */ h(J, { className: r, ...o, children: n });
}
const au = [];
function Ob() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = au;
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
function mi(e, t) {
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
function Db(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Fb(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Bb(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function zb(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n, r) => t.flatMap(({ id: o, marks: s }) => {
    try {
      return [...s(n, r)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${o} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function Hb(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Ub(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function jb(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Jr = Kt(null), iu = Kt(null);
function Wb({ api: e, store: t, children: n }) {
  const r = q(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(Jr.Provider, { value: r, children: n });
}
function Ue() {
  const e = St(Jr);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const qb = () => () => {
}, pi = () => au;
function Kb(e) {
  return Vt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function rr() {
  var t;
  const e = (t = St(Jr)) == null ? void 0 : t.store;
  return Vt((e == null ? void 0 : e.subscribe) ?? qb, (e == null ? void 0 : e.getSnapshot) ?? pi, (e == null ? void 0 : e.getSnapshot) ?? pi);
}
function at(e) {
  var s;
  const t = (s = St(Jr)) == null ? void 0 : s.store, n = St(iu);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  O(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), O(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class Vb extends of {
  constructor() {
    super(...arguments);
    ut(this, "state", { failed: !1 });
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
const Xb = mn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Ne, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(Vb, { id: n, children: /* @__PURE__ */ h(Yb, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function Yb({ id: e, title: t, children: n }) {
  const r = q(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(iu.Provider, { value: r, children: n });
}
let lr = null;
function Jb() {
  return lr || (lr = import("marked").catch((e) => {
    throw lr = null, e;
  })), lr;
}
function Gb(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function Zb(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, Gb(o.content), o.content.querySelectorAll("img[src]").forEach((s) => {
    var c;
    const a = s.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, a)) || a;
    s.setAttribute("data-reader-md-src", i), s.setAttribute("loading", "lazy"), s.setAttribute("decoding", "async"), s.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function cu(e, t, { inline: n = !1 } = {}) {
  O(() => {
    const r = e.current;
    if (!r) return;
    let o = !0;
    return r.textContent = t, (async () => {
      try {
        const { marked: s } = await Jb(), { text: a, slots: i } = sl(t, { bareLatex: !0 }), c = String(n ? s.parseInline(a, { async: !1 }) : s.parse(a, { async: !1 })), l = i.length ? await al(c, i) : c;
        o && Zb(r, l, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e, t, n]);
}
const Nt = "draft";
function ur(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function qs(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Qb({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = N([]), [s, a] = N(null), [i, c] = N(null), [l, u] = N(""), [d, f] = N({ status: "loading", message: "" }), [m, k] = N(0), b = L(() => k((E) => E + 1), []), p = I(t);
  p.current = t;
  const w = I(r);
  w.current = r, O(() => {
    if (o([]), a(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let E = !0;
    return e.list(t).then(
      (x) => {
        E && (o(ur(x)), f({ status: "ready", message: "" }));
      },
      (x) => {
        if (!E) return;
        const _ = x instanceof Error ? x.message : String(x);
        u(_), f({ status: "failed", message: _ });
      }
    ), () => {
      E = !1;
    };
  }, [e, t, n, m]);
  const y = (E) => {
    throw u(E instanceof Error ? E.message : String(E)), E;
  }, v = L(async (E, x, _, D = !1) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const C = await e.create({ documentId: t, anchor: E, body: x, ..._ ? { source: _ } : {}, ...D ? { important: D } : {} }).catch(y);
    return p.current === t && o((U) => ur([...U.filter((K) => K.id !== C.id), C])), C;
  }, [e, t]), g = L(async (E, x) => {
    if (!e) return null;
    u("");
    const _ = await e.update(t, E, { body: x }).catch(y);
    return p.current === t && o((D) => ur(D.map((C) => C.id === _.id ? _ : C))), _;
  }, [e, t]), S = L(async (E, x) => {
    if (e) {
      if (E === Nt) {
        if (!i) return;
        const _ = await v(i, x);
        c(null), a({ id: _.id, editing: !1 });
        return;
      }
      await g(E, x), a({ id: E, editing: !1 });
    }
  }, [e, i, v, g]), T = L(async (E) => {
    if (E === Nt) {
      c(null), a(null);
      return;
    }
    e && (u(""), await e.remove(t, E).catch(y), o((x) => x.filter((_) => _.id !== E)), a((x) => (x == null ? void 0 : x.id) === E ? null : x));
  }, [e, t]), M = L(async (E, x) => {
    const _ = w.current.find((C) => C.id === E);
    if (!e || !_) return;
    const D = (C) => o((U) => ur(U.map((K) => K.id === E ? { ...K, anchor: C } : K)));
    u(""), D(x);
    try {
      await e.update(t, E, { anchor: x });
    } catch (C) {
      if (p.current !== t) return;
      D(_.anchor), u(`便签没挪成：${C instanceof Error ? C.message : String(C)}`);
    }
  }, [e, t]), A = L(async (E, x) => {
    if (!e) return;
    const _ = (D) => o((C) => C.map((U) => U.id === E ? { ...U, important: D } : U));
    _(x);
    try {
      await e.update(t, E, { important: x });
    } catch (D) {
      throw _(!x), D;
    }
  }, [e, t]), P = L((E) => {
    c(E), a({ id: Nt, editing: !0 });
  }, []), R = L(() => {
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
      reload: b,
      create: v,
      save: S,
      updateBody: g,
      move: M,
      setImportant: A,
      remove: T,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: T,
      startDraft: P,
      close: R
    }),
    [e, r, s, i, l, d, b, v, S, g, M, A, T, P, R]
  );
}
const ew = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function tw(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(ew, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function Ks({ body: e, onCite: t }) {
  const n = I(null);
  return cu(n, q(() => tw(e), [e])), /* @__PURE__ */ h(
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
function Zo({ note: e, anchor: t, editing: n, notes: r, important: o, onBack: s, onCite: a }) {
  const i = (e == null ? void 0 : e.id) ?? Nt, [c, l] = N((e == null ? void 0 : e.body) ?? ""), [u, d] = N(!1);
  O(() => l((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
  const f = async (m) => {
    d(!0);
    try {
      await m();
    } catch {
    } finally {
      d(!1);
    }
  };
  return /* @__PURE__ */ $(
    "div",
    {
      className: "reader-note-card reader-floating-surface",
      role: "dialog",
      "aria-label": e ? `笔记：${qs(e.body)}` : "记一笔",
      onPointerDown: (m) => m.stopPropagation(),
      onKeyDown: (m) => {
        m.key === "Escape" && (m.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ $("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(Jc, { ...we, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(J, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(mt, { ...we, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ $("form", { className: "reader-note-edit", onSubmit: (m) => {
          m.preventDefault(), c.trim() && f(() => r.save(i, c.trim()));
        }, children: [
          /* @__PURE__ */ h(
            Qn,
            {
              autoFocus: !0,
              rows: 5,
              value: c,
              placeholder: "记点什么（Markdown，公式写 $…$）",
              "aria-label": "笔记正文",
              onChange: (m) => l(m.target.value),
              onKeyDown: (m) => {
                m.key === "Enter" && (m.metaKey || m.ctrlKey) && (m.preventDefault(), c.trim() && f(() => r.save(i, c.trim())));
              }
            }
          ),
          /* @__PURE__ */ $("div", { className: "reader-note-actions", children: [
            /* @__PURE__ */ h(J, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: i, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ h(J, { type: "submit", variant: "primary", size: "sm", pending: u, disabled: !c.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ $(Ne, { children: [
          /* @__PURE__ */ h(Ks, { body: e.body, onCite: a }),
          /* @__PURE__ */ $("div", { className: "reader-note-actions", children: [
            e.source && s ? /* @__PURE__ */ $(J, { variant: "ghost", size: "sm", onClick: () => s(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(Ps, { ...we, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            o ? /* @__PURE__ */ h(J, { className: "reader-note-icon", "aria-pressed": o.on, "aria-label": o.on ? "取消重点" : "标为重点", title: o.on ? "取消重点" : "标为重点", onClick: o.toggle, children: o.on ? /* @__PURE__ */ h(Gn, { ...we, "aria-hidden": !0 }) : /* @__PURE__ */ h(Hr, { ...we, "aria-hidden": !0 }) }) : null,
            /* @__PURE__ */ h(J, { className: "reader-note-icon", disabled: u, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void f(() => r.remove(e.id)), children: /* @__PURE__ */ h(Ur, { ...we, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(J, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(qc, { ...we, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
async function nw(e, t, n) {
  var i, c, l;
  if (n.threadId) {
    const u = await ((i = e.threads) == null ? void 0 : i.get(t, n.threadId));
    return ((l = (c = u == null ? void 0 : u.messages) == null ? void 0 : c.find(({ role: d }) => d === "assistant")) == null ? void 0 : l.text) ?? "";
  }
  if (!n.stored || !e.conversations) return "";
  const { conversationId: r, seq: o } = n.stored, { messages: s } = await e.conversations.messages(r, { beforeSeq: o + 3, limit: 3 }), a = s.filter((u) => u.seq > o).sort((u, d) => u.seq - d.seq)[0];
  return (a == null ? void 0 : a.role) === "assistant" ? a.text : "";
}
const lu = ({ title: e, anchor: t }) => (e || t.selection || t.sourceText || `第 ${t.page} 页`).replace(/\s+/g, " ").trim(), bo = /* @__PURE__ */ new Map();
function rw({ mark: e, port: t, documentId: n, onOpen: r, onCite: o }) {
  const s = `${n}:${e.messageId ?? e.threadId ?? e.key}`, [a, i] = N(() => bo.get(s) ?? null), [c, l] = N("");
  O(() => {
    if (bo.has(s)) return;
    let d = !0;
    return nw(t, n, e).then(
      (f) => {
        f && bo.set(s, f), d && i(f);
      },
      (f) => {
        d && l(f instanceof Error ? f.message : String(f));
      }
    ), () => {
      d = !1;
    };
  }, [s]);
  const u = e.anchor.selection.trim();
  return /* @__PURE__ */ $(Ne, { children: [
    u ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: u }) : null,
    /* @__PURE__ */ h("p", { className: "reader-margin-question", children: lu(e) }),
    a ? /* @__PURE__ */ h("div", { className: "reader-margin-answer", children: /* @__PURE__ */ h(Ks, { body: a, onCite: o ?? void 0 }) }) : null,
    c || a !== null && !a ? /* @__PURE__ */ h("p", { className: "reader-margin-quiet", children: c ? `回答没读出来：${c}` : "这一问没有留下回答" }) : null,
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(J, { className: "reader-margin-word", title: "打开提问窗，滚到这一问", onClick: r, children: "接着问" }) })
  ] });
}
function ow({ marks: e, pointOf: t, port: n, documentId: r, open: o, setOpen: s, onMark: a, onCite: i }) {
  return e.map((c) => {
    var p;
    const { page: l, pane: u, itemId: d, point: f } = c.anchor, m = `ask:${c.messageId ?? c.threadId ?? c.key}`, k = lu(c), b = () => {
      s(null), a(c);
    };
    return {
      key: m,
      kind: "ask",
      page: l,
      pane: u,
      y: ((p = f ?? t(d, u, l)) == null ? void 0 : p.y) ?? 0,
      title: k,
      label: `问过：${k.slice(0, 80)}`,
      open: o === m,
      toggle: (w) => s(w ? m : null),
      body: () => /* @__PURE__ */ h(rw, { mark: c, port: n, documentId: r, onOpen: b, onCite: i }),
      away: b
    };
  });
}
const uu = 34, _r = 222, du = 372, fu = 60, sw = 10, Ln = { from: 44, least: 96, most: 150 }, Qo = Ln.from + Ln.least, aw = 600, es = (e) => e === "wide" || e === "split";
function iw(e, t) {
  const n = Math.floor(e) - Ln.from, r = t ? e - fu >= _r ? Math.min(du, Math.max(_r, Math.floor(e) - Qo)) : uu : 0;
  return n - r >= Ln.least ? Math.min(Ln.most, n - r) : 0;
}
function Er(e, t = "right", n = !1) {
  const r = n && t === "right" && Math.floor(e) - Qo >= _r ? Qo : fu, o = Math.min(du, Math.floor(e) - r);
  return o >= _r ? { room: "wide", side: t, width: o } : Math.floor(e) - sw >= uu ? { room: "slim", side: t, width: 0 } : { room: "none", side: "right", width: 0 };
}
function hu(e, t = !1) {
  const n = e == null ? void 0 : e.closest(`.${pt}`);
  if (!e || !n) return Er(0);
  const r = e.closest(".reader-stage");
  if (r && r.clientWidth > 0 && r.clientWidth <= aw && !e.closest("[data-reader-spread]")) return { room: "split", side: "right", width: 0 };
  const o = e.getBoundingClientRect(), s = n.getBoundingClientRect();
  return !!e.closest("[data-reader-spread]") && o.left + o.width / 2 < s.left + s.width / 2 ? Er(o.left - s.left, "left") : Er(s.right - o.right, "right", t);
}
function gi(e, t = null) {
  const n = /* @__PURE__ */ new Map(), r = (a, i) => {
    let c = i;
    for (const { key: l, at: u, height: d } of a) {
      const f = Math.max(u, c);
      n.set(l, f), c = f + d;
    }
    return c;
  }, o = e.findIndex(({ key: a }) => a === t);
  if (o < 0)
    return r(e, 0), n;
  let s = e[o].at;
  for (const { key: a, at: i, height: c } of e.slice(0, o).reverse())
    s = Math.min(i, s - c), n.set(a, s);
  return s < 0 ? r(e, 0) : r(e.slice(o), e[o].at), n;
}
function cw(e, { at: t, gap: n, open: r }) {
  const o = /* @__PURE__ */ new Map(), s = e.findIndex((l, u) => u > r && l.at + l.height / 2 >= t), a = s < 0 ? e.length : s;
  let i = t;
  for (const { key: l, at: u, height: d } of e.slice(0, a).reverse())
    i = Math.min(u, i - d), o.set(l, i);
  let c = t;
  for (const { key: l, at: u, height: d } of e.slice(a)) {
    const f = Math.max(u, c);
    o.set(l, f + n), c = f + d;
  }
  return o;
}
function lw(e, t, n) {
  if (t.reduce((a, { height: i }) => a + i, 0) > n) return e;
  const o = new Map(e);
  let s = n;
  for (let a = t.length - 1; a >= 0; a -= 1) {
    const { key: i, height: c } = t[a], l = Math.min(o.get(i) ?? 0, s - c);
    o.set(i, l), s = l;
  }
  return o;
}
function uw(e, t, { start: n, lane: r, end: o }) {
  const [s, a] = [Math.round(e) + 0.5, Math.round(t) + 0.5];
  return Math.abs(s - a) < 3 ? `M${n} ${a}H${o}` : `M${n} ${s}H${r}V${a}H${o}`;
}
const dw = "retainpdf:reader:favorites:v1:", fw = 500, Vs = 2e3;
function Xs() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function mu(e) {
  const t = `${e || ""}`.trim();
  return t ? `${dw}${t}` : "";
}
function hw(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, Vs), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function $n(e, t = Xs()) {
  const n = mu(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), s = [];
    for (const a of Array.isArray(r) ? r : []) {
      const i = hw(a);
      i && !o.has(i.id) && (o.add(i.id), s.push(i));
    }
    return s;
  } catch {
    return [];
  }
}
const ts = /* @__PURE__ */ new Set();
function mw(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return ts.add(n), () => {
    ts.delete(n);
  };
}
function pu(e, t, n) {
  const r = mu(e), o = t.slice(0, fw);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...ts]) s(e);
  return o;
}
function pw(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, Vs);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function gw(e, t, { storage: n = Xs(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = bw } = {}) {
  const s = $n(e, n), a = `${t.text || ""}`.trim().slice(0, Vs), i = Math.floor(Number(t.page));
  return !a || !Number.isFinite(i) || i < 1 || pw(s, a, i) ? s : pu(e, [{ id: o(), text: a, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...s], n);
}
function yw(e, t, n = Xs()) {
  return pu(e, $n(e, n).filter((r) => r.id !== t), n);
}
function bw() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function ww(e) {
  const [t, n] = N(() => $n(e));
  O(() => (n($n(e)), mw(e, () => n($n(e)))), [e]);
  const r = L(
    (s) => n(gw(e, s)),
    [e]
  ), o = L((s) => n(yw(e, s)), [e]);
  return { favorites: t, add: r, remove: o };
}
const xn = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function vw(e, t) {
  const [n, r] = N([]), [o, s] = N(""), [a, i] = N({ status: "loading", message: "" }), [c, l] = N(0), u = L(() => l((b) => b + 1), []), d = I(0);
  O(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let b = !1;
    return e.list(t).then(
      (p) => {
        b || (r(p), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (p) => {
        if (b) return;
        const w = (p == null ? void 0 : p.status) === 404;
        i(w ? { status: "ready", message: "" } : { status: "failed", message: xn(p) }), w || s(`高亮没读出来：${xn(p)}`);
      }
    ), () => {
      b = !0;
    };
  }, [e, t, c]), O(() => {
    if (!o) return;
    const b = setTimeout(() => s(""), 4e3);
    return () => clearTimeout(b);
  }, [o]);
  const f = L(async (b) => {
    if (!e || !t) return null;
    d.current += 1;
    const p = { ...b, important: b.important ?? !1, id: `pending-${d.current}`, createdAt: "" };
    r((w) => [...w, p]);
    try {
      const w = await e.create(t, b);
      return r((y) => y.map((v) => v.id === p.id ? w : v)), w;
    } catch (w) {
      return r((y) => y.filter((v) => v.id !== p.id)), s(xn(w)), null;
    }
  }, [e, t]), m = L(async (b, p) => {
    if (!e || !t || b.startsWith("pending-")) return !1;
    const w = (y) => r((v) => v.map((g) => g.id === b ? { ...g, important: y } : g));
    w(p);
    try {
      return await e.update(t, b, { important: p }), !0;
    } catch (y) {
      return w(!p), s(xn(y)), !1;
    }
  }, [e, t]), k = L(async (b) => {
    if (!e || !t || b.startsWith("pending-")) return !1;
    let p;
    r((w) => (p = w.find((y) => y.id === b), w.filter((y) => y.id !== b)));
    try {
      return await e.remove(t, b), !0;
    } catch (w) {
      return (w == null ? void 0 : w.missing) === "highlight" ? !0 : (p && r((y) => [...y, p]), s(xn(w)), !1);
    }
  }, [e, t]);
  return q(() => ({ highlights: n, add: f, setImportant: m, remove: k, error: o, load: a, reload: u }), [n, f, m, k, o, a, u]);
}
const Cn = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function gu(e, t) {
  const n = Cn(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === Cn(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function yu(e) {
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
function kw({ highlights: e, notes: t, favorites: n = [] }) {
  var a;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && gu(u, i)) ?? null;
    return c && r.add(c.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((l = i.rects[0]) == null ? void 0 : l.y) ?? 0,
      quote: Cn(i.text),
      body: (c == null ? void 0 : c.body) ?? "",
      important: i.important === !0 || (c == null ? void 0 : c.important) === !0,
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
      quote: Cn(i.anchor.selectedText),
      body: i.body,
      important: i.important === !0,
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
      quote: Cn(i.text),
      body: "",
      important: !1,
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
function Sw(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const s = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((a) => s.includes(a));
  });
}
function Tw(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function Ew(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function EP(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of Tw(e)) {
    n.push(`## 第 ${r} 页`);
    for (const s of o) n.push(Ew(s));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const MP = "page", Mw = "retainpdf:reader:annotation-draft:v1:", yi = /* @__PURE__ */ new Map();
function xw(e) {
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
function Rw(e) {
  const t = yi.get(e);
  if (t) return t;
  const n = `${Mw}${e}:`, r = e ? xw(n) : /* @__PURE__ */ new Map(), o = {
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
  return yi.set(e, o), o;
}
const wo = (e, t) => e.trim() === t.trim();
function Pw({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: s, updateBody: a, removeNote: i }) {
  const [c, l] = N({}), [u, d] = N({}), f = Rw(e), m = I({ documentId: e, annotations: n, notesLoad: r });
  m.current = { documentId: e, annotations: n, notesLoad: r };
  const k = I(/* @__PURE__ */ new Map()), b = I(/* @__PURE__ */ new Map()), p = I(/* @__PURE__ */ new Map()), w = I(/* @__PURE__ */ new Set()), y = L((T) => {
    const { key: M } = T, A = () => b.current.has(M) ? b.current.get(M) : (m.current.annotations.find((x) => x.key === M) ?? T).note, P = async () => {
      const x = f.get(M);
      if (!x || w.current.has(M)) return;
      const _ = A(), D = (_ == null ? void 0 : _.body) ?? "";
      let C = x.text.trim(), U = !1;
      if (!(wo(C, x.base) && !p.current.has(M)) && !wo(C, D)) {
        if (D.trim() && !wo(D, x.base) && D.trim() !== p.current.get(M) && (C = C ? `${D.trim()}

${C}` : D.trim(), U = !0), _)
          C ? b.current.set(M, await a(_.id, C)) : T.highlight && (await i(_), b.current.set(M, null));
        else if (C && T.highlight) {
          const { status: te } = m.current.notesLoad;
          if (m.current.documentId === e && te !== "ready") throw new Error(te === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          b.current.set(M, await s(yu(T.highlight), C));
        }
        p.current.set(M, C);
      }
      const Y = f.get(M);
      Y && Y.text !== x.text ? f.set(M, { text: U ? `${C}

${Y.text}` : Y.text, base: C }) : f.set(M, null), U && d((te) => ({ ...te, [M]: (te[M] ?? 0) + 1 }));
    }, R = (k.current.get(M) ?? Promise.resolve()).catch(() => {
    }).then(P).then(
      () => l((x) => {
        if (!(M in x)) return x;
        const { [M]: _, ...D } = x;
        return D;
      }),
      (x) => {
        throw l((_) => ({ ..._, [M]: x instanceof Error ? x.message : String(x) })), x;
      }
    );
    k.current.set(M, R);
    const E = () => {
      k.current.get(M) === R && (k.current.delete(M), b.current.delete(M));
    };
    return R.then(E, E), R;
  }, [e, f, s, a, i]), v = L(async (T) => {
    w.current.add(T.key);
    const M = k.current.get(T.key);
    if (!M) return T.note;
    let A = T.note;
    return await M.catch(() => {
    }).then(() => {
      b.current.has(T.key) && (A = b.current.get(T.key));
    }), A;
  }, []), g = L((T, M) => {
    if (!M) {
      w.current.delete(T);
      return;
    }
    f.set(T, null), l(({ [T]: A, ...P }) => P);
  }, [f]), S = t && o && r.status === "ready";
  return O(() => {
    if (S)
      for (const T of f.keys()) {
        const M = m.current.annotations.find((A) => A.key === T);
        M && y(M).catch(() => {
        });
      }
  }, [S, f]), q(() => ({ drafts: f, failures: c, merges: u, flush: y, close: v, closed: g }), [f, c, u, y, v, g]);
}
const Iw = 6e3;
function Nw(e) {
  const [t, n] = N(null), r = I(0), o = I(e);
  o.current = e, O(() => n(null), [e]), O(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), Iw);
    return () => clearTimeout(i);
  }, [t]);
  const s = L((i, c) => {
    r.current += 1;
    const l = r.current;
    n((u) => u ? { ...u, label: ` ${u.restores.length + 1} 条`, restores: [...u.restores, c], serial: l } : { label: i, restores: [c], failure: "", serial: l });
  }, []), a = L(() => {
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
const jn = "annotations", bu = Kt(null);
function Xt() {
  const e = St(bu);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function Aw() {
  var e;
  try {
    const t = Qe();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function _w({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r, activePanel: o, shellEl: s } = Ue(), a = q(Aw, []), i = vw(a.highlights, t), c = Qb({ port: a.notes, documentId: t, resetKey: n }), { favorites: l, add: u, remove: d } = ww(n), f = q(
    () => kw({ highlights: i.highlights, notes: c.notes, favorites: l }),
    [i.highlights, c.notes, l]
  ), m = I(0), k = I({}), [b, p] = N(null), [w, y] = N(null), [v, g] = N(null), { removed: S, offerUndo: T, undo: M } = Nw(n), [A, P] = N(""), [R, E] = N(null), [x, _] = N(!1), D = q(() => ({ host: R, setHost: E, taken: x, setTaken: _ }), [R, x]);
  O(() => {
    p(null), y(null), g(null), P("");
  }, [n]), O(() => {
    if (!A) return;
    const z = setTimeout(() => P(""), 4e3);
    return () => clearTimeout(z);
  }, [A]);
  const C = L((z, ee) => {
    m.current += 1, p({ key: z, from: ee, serial: m.current });
  }, []), { close: U, open: K } = c, Y = L((z) => {
    g(z), z && (U(), y(null));
  }, [U]);
  O(() => {
    (K || w) && g(null);
  }, [K, w]);
  const te = q(() => ({ open: v, setOpen: Y }), [v, Y]), oe = L((z) => {
    var be;
    const ee = `highlight:${z.id}`;
    U(), y(ee);
    const re = (be = s == null ? void 0 : s.closest(".reader-stage")) != null && be.querySelector(":scope > .reader-book") ? null : s;
    o !== jn && re && es(hu(re.querySelector(Ft(z.page, z.pane))).room) || (C(ee, "page"), r(jn));
  }, [r, C, o, s, U]), Q = !!(a.notes && t), { create: ue, updateBody: me, setImportant: ve, remove: G } = c, de = L(async (z) => {
    await G(z.id);
    const ee = i.highlights.some((re) => gu(z, re)) ? "批注" : "笔记";
    T(ee, async () => {
      await ue(z.anchor, z.body, z.source, z.important);
    });
  }, [i.highlights, G, ue, T]), xe = Pw({
    documentId: t,
    canWrite: Q,
    annotations: f,
    notesLoad: c.load,
    highlightsReady: i.load.status === "ready",
    create: ue,
    updateBody: me,
    removeNote: de
  }), { add: ye, setImportant: ce, remove: ke } = i, W = L(async ({ highlight: z, note: ee }, re) => {
    z && z.important !== re && !await ce(z.id, re) || !ee || ee.important === re || z && re || await ve(ee.id, re).catch((be) => P(`没标成：${be instanceof Error ? be.message : String(be)}`));
  }, [ce, ve]), { drafts: Z, close: se, closed: fe } = xe, B = L(async (z) => {
    var Re;
    const { key: ee, highlight: re, favorite: be } = z;
    if (be) {
      d(be.id), T("收藏", async () => u(be));
      return;
    }
    let Ee = !1;
    try {
      const he = await se(z);
      if (!re) {
        he && await de(he), Ee = !0;
        return;
      }
      const le = ((Re = Z.get(ee)) == null ? void 0 : Re.text.trim()) || (he == null ? void 0 : he.body) || "";
      he && await G(he.id);
      const Se = (he == null ? void 0 : he.anchor) ?? yu(re);
      Ee = await ke(re.id);
      let Pe = !Ee;
      if (!Ee && !he) return;
      T(Ee ? "高亮" : "批注", async () => {
        const { id: Ie, createdAt: ze, ..._e } = re;
        if (!Pe && !await ye(_e)) throw new Error("高亮没存成");
        Pe = !0, le && await ue(Se, le, he == null ? void 0 : he.source, he == null ? void 0 : he.important);
      });
    } catch (he) {
      throw P(`没删成：${he instanceof Error ? he.message : String(he)}`), he;
    } finally {
      fe(ee, Ee);
    }
  }, [d, u, de, ke, G, ye, ue, T, Z, se, fe]), F = L(async (z) => {
    const ee = f.find(({ note: re }) => (re == null ? void 0 : re.id) === z);
    ee != null && ee.note ? ee.highlight ? await de(ee.note) : await B(ee) : await G(z);
  }, [f, G, de, B]), X = q(() => ({ ...c, remove: F }), [c, F]), ie = !!(a.highlights && t), V = q(
    () => ({ canHighlight: ie, canWrite: Q, highlights: i, notes: X, annotations: f, focus: b, point: C, editing: w, setEditing: y, annotate: oe, saver: xe, setImportant: W, remove: B, removed: S, undo: M, offerUndo: T, top: D, margin: te, problem: A, bridge: k }),
    [ie, Q, i, X, f, b, C, w, oe, xe, W, B, S, M, T, D, te, A]
  );
  return /* @__PURE__ */ h(bu.Provider, { value: V, children: e });
}
const Lw = mn(function({ extensions: t }) {
  return /* @__PURE__ */ h(_w, { children: /* @__PURE__ */ h(Xb, { extensions: t }) });
});
function wu([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function $w(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function vu(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => wu(o, t));
}
function Cw(e, t, n = 0.06) {
  var k, b;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (k = e.sentenceBoxes) != null && k.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, s = r.map((p) => p[3] - p[1]).sort((p, w) => p - w), a = (b = e.sentenceBoxes) != null && b.length ? s[Math.floor(s.length / 2)] : 0;
  let i = Math.min(...r.map((p) => p[1])) - a * 2, c = Math.max(...r.map((p) => p[3])) + a * 2;
  o && (i = Math.max(i, o[1]), c = Math.min(c, o[3]));
  const l = Math.min(...r.map((p) => p[0]), (o == null ? void 0 : o[0]) ?? 1 / 0), u = Math.max(...r.map((p) => p[2]), (o == null ? void 0 : o[2]) ?? -1 / 0);
  if (i /= t.height, c /= t.height, c - i < n) {
    const p = (n - (c - i)) / 2;
    i = Math.max(0, i - p), c = Math.min(1, c + p);
  }
  const d = 0.015, f = Math.max(0, l / t.width - d), m = Math.max(0, i - d);
  return { left: f, top: m, width: Math.min(1, u / t.width + d) - f, height: Math.min(1, c + d) - m };
}
function Ow(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const Dw = 4200, Fw = 314, Bw = 1.1;
function zw(e) {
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
function Hw({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = N(null);
  O(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const s = r ? Cw(t, r) : null;
  if (!t.page || !s || !r) return null;
  const a = Math.min(Fw, Math.round(s.width * r.width * Bw));
  return /* @__PURE__ */ $("div", { className: "reader-cite-preview", style: { width: a }, children: [
    /* @__PURE__ */ h(nr, { pdf: e, page: t.page, region: s, cssWidth: a, label: `第 ${t.page} 页上的出处` }),
    vu(t, r).map((i, c) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: Ow(i, s) }, c))
  ] });
}
function Uw({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const s = I(null), a = !!(e && e.page === t && (e.pane ?? "source") === n);
  return O(() => {
    var l;
    if (!a) return;
    const i = (l = s.current) == null ? void 0 : l.querySelector("span"), c = setTimeout(() => {
      var u;
      return (u = i == null ? void 0 : i.scrollIntoView) == null ? void 0 : u.call(i, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(c);
  }, [a, e == null ? void 0 : e.serial]), !e || !a ? null : /* @__PURE__ */ h("div", { ref: s, className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((i, c) => /* @__PURE__ */ h("span", { style: { left: i.left * r, top: i.top * o, width: i.width * r, height: i.height * o } }, c)) }, e.serial);
}
function jw({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: s, visibleMode: a = "source" }) {
  const i = I(/* @__PURE__ */ new Map()), [c, l] = N(null), u = (e == null ? void 0 : e.citations) ?? null, d = I(/* @__PURE__ */ new Map()), f = I(() => null);
  f.current = (y) => {
    var g, S;
    const v = y.itemId ? n.find((T) => T.itemId === y.itemId) : null;
    return ((g = tt(v, r, "source")) == null ? void 0 : g.pageSize) ?? ((S = r == null ? void 0 : r.source) == null ? void 0 : S.pages.find((T) => T.page === y.page)) ?? null;
  };
  const m = I(() => null);
  m.current = (y, v) => {
    const g = y.itemId ? n.find((M) => M.itemId === y.itemId) : null, S = tt(g, r, "translated"), T = S && S.box.page === v ? nt(S, 1, 1) : null;
    return T ? [T] : null;
  };
  const k = L(async (y) => {
    const v = f.current(y);
    if (v || !y.page || !s) return v;
    const g = y.page;
    return d.current.has(g) || d.current.set(g, s.getPage(g).then((S) => S.getViewport({ scale: 1 }), () => null)), d.current.get(g);
  }, [s]);
  O(() => {
    if (!c) return;
    const y = setTimeout(() => l(null), Dw);
    return () => clearTimeout(y);
  }, [c]), O(() => {
    i.current.clear(), d.current.clear();
  }, [t, s]);
  const b = L((y) => {
    const v = $w(y, a);
    if (!v) return;
    const { pane: g, page: S } = v;
    o(S, g, "出处");
    const T = Date.now();
    if (g === "translated") {
      const M = m.current(y, S);
      M ? l({ pane: g, page: S, boxes: M, serial: T }) : k(y).then((A) => l({ pane: g, page: S, boxes: A && y.blockBox ? [wu(y.blockBox, A)] : [], serial: T }));
      return;
    }
    k(y).then((M) => l({ pane: g, page: S, boxes: vu(y, M), serial: T }));
  }, [o, k, a]), p = L(async (y) => {
    let v = i.current.get(y);
    !v && u && t && ([v] = await u(t, [y]).catch(() => []), v && i.current.set(y, v)), v && b(v);
  }, [u, t, b]);
  return { citations: q(() => u && t ? {
    resolve: async (y) => {
      const v = await u(t, y);
      for (const g of v) i.current.set(g.ref, g);
      return v.map(zw);
    },
    open: (y) => {
      const v = i.current.get(y.ref);
      v && b(v);
    },
    preview: s ? (y) => {
      const v = i.current.get(y.ref);
      return v != null && v.page ? /* @__PURE__ */ h(Hw, { pdf: s, citation: v, sizeOf: k }) : null;
    } : void 0
  } : void 0, [u, t, b, s, k]), flash: c, openRef: u && t ? p : null };
}
async function Ys(e, { page: t, pane: n, region: r, canvas: o }) {
  var i;
  const s = e[n] ?? (n === "translated" ? await ((i = e.loadTranslated) == null ? void 0 : i.call(e)) ?? null : null);
  if (s) return Iy(s, t, r);
  const a = o ?? document.querySelector(`[${Ce}="${n}"] [${$e}="${t}"] canvas`);
  if (!a) throw new Error(`第 ${t} 页还没画出来，翻到那一页再试`);
  return Ny(a, r);
}
const Ww = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, bi = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function qw(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(Ww, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, s) => `${o ? `${o} ` : ""}${s}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => Kw(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function Kw(e) {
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
    t += bi.test(o) || bi.test(s) ? r : ` ${r}`;
  }
  return t;
}
const Vw = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function wi(e) {
  return Vw.test(e);
}
function Xw(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function Yw(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (wi(c.text) || Xw(c.text));
  };
  if (!r(t)) return null;
  let o = t, s = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(s + 1); ) s += 1;
  let a = !1;
  for (let i = o; i <= s; i += 1) wi(e[i].text) && (a = !0);
  if (!a) return null;
  for (; o < s && !e[o].text.trim(); ) o += 1;
  for (; s > o && !e[s].text.trim(); ) s -= 1;
  return [o, s];
}
function Jw(e) {
  const t = e.filter((s) => s.right - s.left > 0.5 && s.bottom - s.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((s, a) => (s.top + s.bottom) / 2 - (a.top + a.bottom) / 2), r = [];
  for (const s of n) {
    const a = r.at(-1), i = a ? vi(a) : null;
    i && Gw(i, s) >= 0.5 * Math.min(i.bottom - i.top, s.bottom - s.top) ? a.push(s) : r.push([s]);
  }
  const o = [];
  for (const s of r) {
    const a = vi(s), i = a.bottom - a.top, c = [...s].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: a.top, right: u.right, bottom: a.bottom });
    l && o.push(l);
  }
  return o;
}
function vi(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function Gw(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const ns = ".textLayer, .reader-layout-page, .reader-html-page", dr = ".reader-layout-page", ki = "svg.reader-layout-math";
function rs(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Zw(e) {
  var t, n;
  return ((t = rs(e.startContainer)) == null ? void 0 : t.closest(ns)) ?? ((n = rs(e.endContainer)) == null ? void 0 : n.closest(ns)) ?? null;
}
const Qw = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, ev = /^[\p{Script=Latin}\p{N}(\[$]/u;
function tv(e, t) {
  var a, i, c;
  let n = "", r = null, o = null, s = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${ki}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, m;
    if (l.matches(ki))
      u = `$${l.getAttribute("data-tex") || ""}$`, m = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const b = l.textContent || "", p = l.firstChild;
      let w = 0, y = b.length;
      p && p === e.startContainer && (w = e.startOffset), p && p === e.endContainer && (y = e.endOffset), u = b.slice(w, y), m = l.getAttribute("y");
      let v = 0;
      try {
        v = ((a = l.getComputedTextLength) == null ? void 0 : a.call(l)) || 0;
      } catch {
        v = 0;
      }
      f = d + v, w > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const k = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && k !== o) n += `

`;
    else if (r !== null && m !== r) n += `
`;
    else if (n && Number.isFinite(s) && Number.isFinite(d)) {
      const b = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - s > b * 0.2 && Qw.test(n) && ev.test(u) && (n += " ");
    }
    n += u, r = m, o = k, s = f;
  }
  return n;
}
function nv(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = rs(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(dr)) ?? (n != null && n.querySelector(dr) ? n : null);
  if (r) {
    const o = r.matches(dr) ? [r] : [...r.querySelectorAll(dr)].filter((s) => t.intersectsNode(s));
    if (o.length) return o.map((s) => tv(t, s)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function ku(e) {
  return qw(nv(e));
}
const rv = 4e3;
function ov(e, t, n) {
  if (e.length) {
    const o = ug(e, n), s = o ? Fs(e).find((a) => a.id === o) : null;
    if (s) return s.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function Si(e) {
  var s, a;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((a = (s = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : s.closest) == null ? void 0 : a.call(s, `[${$e}]`)) ?? null;
  return r ? { text: ku(e).slice(0, rv), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function Gr(e, t, n, r, o) {
  let s = null, a = 0.15;
  for (const i of e) {
    const c = tt(i, t, n);
    if (!c || c.box.page !== r) continue;
    const l = nt(c, 1, 1);
    if (!l) continue;
    const u = o.y < l.top ? l.top - o.y : o.y > l.top + l.height ? o.y - l.top - l.height : 0, d = o.x < l.left ? l.left - o.x : o.x > l.left + l.width ? o.x - l.left - l.width : 0, f = u + d * 0.25;
    (f < a || f === 0 && s === null) && (s = i, a = f);
  }
  return s;
}
function sv({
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
  const c = Number(e.getAttribute($e)) || 0;
  if (c < 1) return null;
  const l = e.getAttribute(Ce) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, m = (r ? s.find((k) => k.itemId === r) ?? null : null) ?? (d ? Gr(s, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (m == null ? void 0 : m.itemId) ?? null,
    selection: o,
    sourceText: `${(m == null ? void 0 : m.source.text) || (m == null ? void 0 : m.markdown) || ""}`.trim(),
    translatedText: `${(m == null ? void 0 : m.translatedBlockText) || (m == null ? void 0 : m.translated.text) || ""}`.trim(),
    section: ov(a, s, (m == null ? void 0 : m.source.page) ?? c),
    point: d
  };
}
const av = 50, os = 1, iv = 200;
function cv(e, t) {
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
function Ti(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function Ei(e, t, n) {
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
const lv = 8;
function Mi(e, t) {
  const n = Ti(e), r = Ti(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const s = Ei(n.chars, r, !1), a = Ei(n.chars, r, !0), i = Math.min(lv, r.length), c = s.length >= i, l = a.length >= i;
  return c && l && a.start >= s.start ? [n.at[s.start], n.at[a.end - 1] + 1] : c ? [n.at[s.start], e.length] : l ? [0, n.at[a.end - 1] + 1] : null;
}
function xi(e, t, n) {
  const r = e.filter((o) => {
    const s = o[n];
    return s && s[1] > t[0] && s[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function uv(e, t, n, r, o, s = 0) {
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
    for (const [d, f, m, k] of u.boxes) {
      const b = i < f ? f - i : i > k ? i - k : 0, p = a < d ? d - a : a > m ? a - m : 0, w = b * 4 + p;
      (!c || w < c.distance) && (c = { index: u.index, distance: w });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function dv(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - os), s = Math.min(r, n[1] + os);
  if (o <= 1 && s >= r) return e;
  const a = t[o - 1], i = t[s - 1], c = e.sourceText.slice(a.source[0], i.source[1]).trim(), l = a.translated && i.translated && e.translatedText ? e.translatedText.slice(a.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: s, count: r } };
}
function fv(e, t, n) {
  if (e.selection) {
    const a = Mi(e.sourceText, e.selection);
    if (a) return xi(t, a, "source");
    const i = t.every((c) => c.translated) ? Mi(e.translatedText, e.selection) : null;
    return i ? xi(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), s = uv(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return s ? [s, s] : null;
}
const hv = 1200;
function mv(e, t, n = hv) {
  return Promise.race([pv(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function pv(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < iv) return e;
  const s = r.find((a) => a.itemId === e.itemId);
  if (!s || Br(s)) return e;
  try {
    const [a] = await t(n, [e.itemId]), i = a != null && a.found ? a.sentenceCount ?? 0 : 0;
    if (i < 2 + os || i > av || a.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (k, b) => `${e.itemId}#${b + 1}`), l = cv(await t(n, c), i);
    if (!l.length) return e;
    const u = a.translatedText === e.translatedText ? l : l.map((k) => ({ ...k, translated: null })), d = tt(s, o, e.pane), f = d ? nt(d, 1, 1) : null, m = fv(e, u, { blockBox: a.blockBox ?? null, rect: f });
    return m ? dv(e, u, m) : e;
  } catch {
    return e;
  }
}
function gv(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${$e}]`);
    if (!o) continue;
    const s = Number(o.getAttribute($e)) || 0, i = (o.closest(`[${Ce}]`) ?? o).getAttribute(Ce) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (s && c) return { page: s, pane: i, canvas: c, slot: o };
  }
  return null;
}
function Su({ onDone: e, onCancel: t, then: n = "带进提问" }) {
  const [r, o] = N(null), s = I(null), a = I(null);
  O(() => {
    const l = (u) => {
      u.key === "Escape" && (u.preventDefault(), u.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", l, !0), () => window.removeEventListener("keydown", l, !0);
  }, [t]);
  const i = (l, u) => {
    const d = a.current;
    d && (d.style.pointerEvents = "none");
    try {
      return gv(l, u);
    } finally {
      d && (d.style.pointerEvents = "");
    }
  }, c = r ? { left: Math.min(r.from.x, r.to.x), top: Math.min(r.from.y, r.to.y), width: Math.abs(r.to.x - r.from.x), height: Math.abs(r.to.y - r.from.y) } : null;
  return /* @__PURE__ */ $(
    "div",
    {
      ref: a,
      className: "reader-ask-crop",
      role: "presentation",
      onContextMenu: (l) => {
        l.preventDefault(), t();
      },
      onPointerDown: (l) => {
        var d, f;
        if (l.button !== 0) return;
        const u = i(l.clientX, l.clientY);
        u && (s.current = u, (f = (d = l.currentTarget).setPointerCapture) == null || f.call(d, l.pointerId), o({ from: { x: l.clientX, y: l.clientY }, to: { x: l.clientX, y: l.clientY } }));
      },
      onPointerMove: (l) => {
        r && o({ from: r.from, to: { x: l.clientX, y: l.clientY } });
      },
      onPointerUp: (l) => {
        const u = s.current, d = r == null ? void 0 : r.from;
        if (s.current = null, o(null), !u || !d) return;
        const f = Py(u.canvas.getBoundingClientRect(), d, { x: l.clientX, y: l.clientY });
        f && e({ page: u.page, pane: u.pane, region: f, canvas: u.canvas, point: { x: d.x, y: d.y, target: u.slot } });
      },
      children: [
        /* @__PURE__ */ $("p", { className: "reader-ask-crop-hint", children: [
          "在书页上拖出一块，松开就",
          n,
          " · Esc 取消"
        ] }),
        c ? /* @__PURE__ */ h("div", { className: "reader-ask-crop-box", style: c }) : null
      ]
    }
  );
}
const Ri = 5e4, yv = 2e4;
function vo(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function xP(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function bv(e, t = null) {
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
function wv(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function Tu(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function RP(e, t) {
  var r;
  const n = Tu(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function PP(e) {
  var o, s;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((s = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : s.trim()) || null;
}
function vv(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((s) => s.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? kv(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function kv(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Sv(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const s = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const a = vv(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: wv(o.selection, n),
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
function Tv(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, s = (o == null ? void 0 : o.document_id) || t || null, a = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: s, session_id: a }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: vo(e.question.text, Ri), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: vo(e.answer.text, Ri),
      thought: e.answer.thought ? vo(e.answer.thought, yv) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function Ev(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function Mv(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function xv(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function Rv(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const Pv = 50, Eu = 2, ko = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function Iv() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function Pi(e) {
  var n, r, o, s;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((s = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : s.reason) || (e instanceof Error ? e.message : "")}`;
}
function Nv({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [s, a] = N(!1), [i, c] = N(ko), [l, u] = N(!1), [d, f] = N(""), [m, k] = N("idle"), [b, p] = N(null), [w, y] = N(0), [v, g] = N([]), S = L((W) => {
    p(W), g([]);
  }, []), T = L((W) => g((Z) => [...Z, W].slice(-Eu)), []), [M, A] = N(() => /* @__PURE__ */ new Map()), P = I(/* @__PURE__ */ new Set()), R = I(/* @__PURE__ */ new Map()), E = (W) => {
    if (!W) return null;
    const Z = R.current.get(W);
    return Z || (x.current.records.some((se) => se.message_id === W) ? W : null);
  }, x = I(i);
  x.current = i;
  const _ = I(t);
  _.current = t;
  const D = I(0), C = L(async (W, Z, se, fe = []) => {
    if (!r) return;
    const B = await r.messages(W.conversation_id, { limit: Pv, ...se ? { beforeSeq: se } : {} }), F = [...B.messages, ...fe];
    D.current += 1;
    const X = {
      conversation: W,
      main: Z ?? W,
      records: F,
      compactions: B.compactions || [],
      hasMore: B.has_more,
      key: `${W.conversation_id}:${D.current}`,
      initial: Sv(F, B.compactions || [], _.current.documentId)
    };
    x.current = X, c(X);
  }, [r]), U = L(async () => {
    a(!0);
    const W = x.current.conversation;
    if (!(!r || (W == null ? void 0 : W.kind) === "main" && W.status !== "archived")) {
      u(!0), f("");
      try {
        const Z = await r.main(_.current.documentId || void 0);
        await C(Z, Z);
      } catch (Z) {
        f(Z instanceof Error ? Z.message : String(Z));
      } finally {
        u(!1);
      }
    }
  }, [r, C]), K = L((W) => {
    S(W), U();
  }, [U]), Y = I(t.documentId);
  O(() => {
    Y.current !== t.documentId && (Y.current = t.documentId, x.current = ko, c(ko), S(null), A(/* @__PURE__ */ new Map()), R.current.clear(), s && U());
  }, [t.documentId, s, U]);
  const te = L(async () => {
    const W = x.current, Z = W.records[0];
    if (!(!W.conversation || !Z || !W.hasMore)) {
      u(!0);
      try {
        await C(W.conversation, W.main, Z.seq, W.records);
      } finally {
        u(!1);
      }
    }
  }, [C]), oe = L(async (W) => {
    const Z = () => x.current.records.some((se) => se.message_id === W);
    for (let se = 0; se < 20 && !Z() && x.current.hasMore; se += 1) await te();
    for (const [se, fe] of R.current) if (fe === W) return se;
    return Z() ? W : null;
  }, [te]), Q = L(async (W) => {
    const se = x.current.conversation;
    if (!r || !se) return;
    for (const V of W.memoryIds) P.current.add(V);
    let fe = W.memoryIds;
    if (!fe.length && o && W.startedAt) {
      const V = Mv(
        await o.list({ source_conversation_id: se.conversation_id, created_after: Ev(W.startedAt) }).catch(() => []),
        P.current
      );
      for (const ee of V) P.current.add(ee.id);
      fe = V.map((ee) => ee.id);
      const z = W.answerId;
      V.length && z && A((ee) => new Map(ee).set(z, V));
    }
    const B = Tv({ ...W, memoryIds: fe }, _.current.documentId, Iv(), E(W.editedFrom));
    let F;
    try {
      F = await r.append(se.conversation_id, B);
    } catch (V) {
      if (se.kind !== "side" || !/ask_conversation_not_open/.test(Pi(V))) throw V;
      await r.reopen(se.conversation_id), F = await r.append(se.conversation_id, B);
    }
    const [X, ie] = F.messages;
    W.questionId && X && R.current.set(W.questionId, X.message_id), W.answerId && ie && R.current.set(W.answerId, ie.message_id), c((V) => {
      var z;
      return ((z = V.conversation) == null ? void 0 : z.conversation_id) === se.conversation_id ? { ...V, conversation: F.conversation, records: [...V.records, ...F.messages] } : V;
    }), n == null || n(F.messages), F.compaction_due && se.kind === "main" && r.compact(se.conversation_id).then(() => y((V) => V + 1), () => {
    });
  }, [r, o, n]), ue = L(async (W) => {
    const Z = x.current.conversation, se = E(W);
    if (!r || !Z || !se) return null;
    try {
      await r.supersede(Z.conversation_id, se);
    } catch (F) {
      if (!/ask_message_superseded/.test(Pi(F))) throw F;
    }
    const fe = x.current.records.find((F) => F.message_id === se), B = x.current.records.findIndex((F) => F.message_id === se);
    return c((F) => ({ ...F, records: F.records.map((X, ie) => ie >= B && B >= 0 && !X.superseded_at ? { ...X, superseded_at: "now" } : X) })), (fe == null ? void 0 : fe.selection) ?? null;
  }, [r]), me = L((W) => {
    Q(W).catch((Z) => f(`这一轮没存上：${Z instanceof Error ? Z.message : String(Z)}`));
  }, [Q]), ve = L(async (W) => {
    var fe;
    const Z = x.current, se = Z.main;
    if (!(!r || !se || ((fe = Z.conversation) == null ? void 0 : fe.kind) !== "main")) {
      f("");
      try {
        const B = xv(Z.records, W), F = await r.fork({
          parent_id: se.conversation_id,
          ...B ? { forked_from_message_id: B } : {},
          title: Rv(W.text),
          ..._.current.documentId ? { document_id: _.current.documentId } : {}
        });
        await C(F, se);
      } catch (B) {
        f(`开不了副对话：${B instanceof Error ? B.message : String(B)}`);
      }
    }
  }, [r, C]), G = L(async (W) => {
    const Z = x.current.main;
    if (r)
      try {
        await C(await r.get(W), Z);
      } catch (se) {
        f(`打不开副对话：${se instanceof Error ? se.message : String(se)}`);
      }
  }, [r, C]), de = L(async () => {
    const W = x.current.main;
    W && await C(W, W).catch(() => {
    });
  }, [C]), xe = L(async () => {
    const W = x.current.conversation;
    if (!(!r || (W == null ? void 0 : W.kind) !== "side")) {
      k("busy");
      try {
        await r.close(W.conversation_id), k("idle"), await de();
      } catch {
        k("failed");
      }
    }
  }, [r, de]), ye = L(async () => r != null && r.archived ? r.archived(_.current.documentId) : [], [r]), ce = L(async (W) => {
    f(""), S(null);
    try {
      await C(W, x.current.main);
    } catch (Z) {
      f(`打不开这个对话：${Z instanceof Error ? Z.message : String(Z)}`);
    }
  }, [C, S]), ke = L(async () => {
    const W = x.current.main;
    if (!r || !W) return;
    await r.archive(W.conversation_id);
    const Z = await r.main(_.current.documentId || void 0);
    await C(Z, Z);
  }, [r, C]);
  return {
    visible: s,
    view: i,
    loading: l,
    error: d,
    pending: b,
    compacted: w,
    setPending: S,
    extras: v,
    addExtra: T,
    closingSide: m,
    notices: M,
    persistent: !!r,
    openMain: U,
    ask: K,
    close: L(() => a(!1), []),
    loadEarlier: te,
    locate: oe,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: E,
    onTurn: me,
    rewrite: ue,
    fork: ve,
    openSide: G,
    backToMain: de,
    closeSide: xe,
    archiveMain: ke,
    listArchived: ye,
    viewArchived: ce,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function Ii(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const s = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", a = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = bv({ item_ids: [], ...r, page: o, pane: s }, n(a, s, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80), stored: { conversationId: e.conversation_id, seq: e.seq } };
}
function Av({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, s] = N([]), a = I(0), i = I(r);
  i.current = r;
  const c = () => (a.current += 1, a.current);
  O(() => {
    var m, k;
    if (s([]), !e || !t) return;
    let d = !1;
    const f = (b) => {
      !d && b.length && s((p) => [...p, ...b]);
    };
    return (m = e.threads) == null || m.list(t).then(
      (b) => f(b.map((p) => ({ key: c(), anchor: p.anchor, threadId: p.threadId, title: p.title }))),
      () => {
      }
    ), (k = e.conversations) == null || k.bookMessages(t).then(
      (b) => f(b.map((p) => Ii(p, c(), i.current)).filter((p) => !!p)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = L((d) => {
    const f = d.filter((m) => !m.document_id || m.document_id === t).map((m) => Ii(m, c(), i.current)).filter((m) => !!m);
    f.length && s((m) => [...m.filter((k) => !f.some((b) => b.messageId === k.messageId)), ...f]);
  }, [t]), u = L((d) => s((f) => f.filter((m) => m.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function _v(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function Lv(e, t, n) {
  var o;
  const r = Tu(e);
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
function $v({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(Zn, { ...we, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const s = e(r), a = (o.selection || o.text).trim();
      s && a && n(s, a, t(o.questionId));
    }
  };
}
function Cv({ saved: e, onShow: t, onDone: n }) {
  return O(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ h(Zn, { ...we, "aria-hidden": !0 }),
    /* @__PURE__ */ $("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ h(J, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ $("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const Ov = pn(() => import("./ReaderAskPanel-C3PcSe12.js"));
function Dv({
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
  jumpToBlock: m,
  pdfDocuments: k,
  loadTranslatedPdf: b,
  currentPage: p,
  visibleMode: w,
  activePanel: y = null,
  panelHost: v = null
}) {
  const g = q(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), S = L((j, H, ne) => {
    const ae = j ? s.find((ge) => ge.itemId === j) : null, pe = ae ? tt(ae, a, H) : null, Le = pe && pe.box.page === ne ? nt(pe, 1, 1) : null;
    return Le ? { x: Le.left, y: Le.top } : null;
  }, [s, a]), T = Av({ port: e, documentId: n, resetKey: l, pointOf: S }), M = Nv({ port: e, book: g, onAppended: T.addRecords }), A = jw({ port: e, jobId: r, regions: s, metadata: a, goToPage: u, pdf: k.source, visibleMode: w }), [P, R] = N(null), [E, x] = N(null), _ = L(
    (j, H, ne, ae) => sv({
      pageElement: (j == null ? void 0 : j.closest(`[${$e}]`)) ?? null,
      clientX: H,
      clientY: ne,
      itemId: c(),
      selection: ae,
      regions: s,
      bookmarks: i,
      metadata: a
    }),
    [c, s, i, a]
  ), D = L(() => {
    var H;
    const j = Si(((H = globalThis.getSelection) == null ? void 0 : H.call(globalThis)) ?? null);
    return !j.text || !j.element || !j.rect ? null : _(j.element, j.rect.left + j.rect.width / 2, j.rect.top + j.rect.height / 2, j.text);
  }, [_]), [C, U] = N(null), [K, Y] = N(null), te = I({ visible: M.visible, pending: M.pending, legacy: E });
  te.current = { visible: M.visible, pending: M.pending, legacy: E };
  const oe = I(0), Q = L((j) => {
    const H = ++oe.current;
    mv(j, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then((ne) => {
      H === oe.current && ue(ne);
    });
  }, [e, r, s, a, M.ask]), ue = (j) => {
    const { visible: H, pending: ne, legacy: ae } = te.current;
    if (H && !ae && ne && !Fv(ne, j)) {
      U(j);
      return;
    }
    U(null), x(null), M.ask(j);
  };
  O(() => {
    (!M.pending || !M.visible) && U(null);
  }, [M.pending, M.visible]);
  const me = q(() => C ? {
    label: Bv(C),
    replace: () => {
      U(null), M.setPending(C);
    },
    ...M.extras.length < Eu ? {
      add: () => {
        U(null), M.addExtra(C);
      }
    } : {},
    dismiss: () => U(null)
  } : null, [C, M.extras.length, M.setPending, M.addExtra]);
  O(() => {
    if (!e) return;
    const j = (H) => {
      var pe;
      if (H.key !== "?" || H.metaKey || H.ctrlKey || H.altKey || H.defaultPrevented) return;
      const ne = H.target;
      if ((pe = ne == null ? void 0 : ne.closest) != null && pe.call(ne, "input, textarea, select, [contenteditable='true']")) return;
      const ae = D();
      ae && (H.preventDefault(), H.stopImmediatePropagation(), Q(ae));
    };
    return window.addEventListener("keydown", j, !0), () => window.removeEventListener("keydown", j, !0);
  }, [e, D, Q]);
  const ve = I(k);
  ve.current = k;
  const G = I(b);
  G.current = b;
  const de = L(async ({ page: j, pane: H, region: ne, canvas: ae }) => {
    const pe = await Ys({ ...ve.current, loadTranslated: () => {
      var Le;
      return ((Le = G.current) == null ? void 0 : Le.call(G)) ?? Promise.resolve(null);
    } }, { page: j, pane: H, region: ne, canvas: ae });
    return new File([pe], Ay(j, ne), { type: "image/png" });
  }, []), [xe, ye] = N(null), ce = I(M.pending);
  ce.current = M.pending;
  const ke = q(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h($f, { ...we, "aria-hidden": !0 }),
    run: () => {
      const j = ce.current, H = (j == null ? void 0 : j.pane) || (w === "translated" ? "translated" : "source");
      return de({ page: (j == null ? void 0 : j.page) || p() || 1, pane: H, region: Yr });
    }
  }], [de, p, w]), [W, Z] = N(!1), [se, fe] = N(""), B = L(async (j) => {
    Z(!1), fe("");
    try {
      const H = await de(j), ne = _(j.point.target, j.point.x, j.point.y, "");
      ye((ae) => ({ id: ((ae == null ? void 0 : ae.id) || 0) + 1, files: [H] })), ne ? Q({ ...ne, itemId: null, sourceText: "", translatedText: "" }) : M.openMain();
    } catch (H) {
      fe(H instanceof Error ? H.message : String(H));
    }
  }, [de, _, Q]), F = L(() => Z(!1), []), X = L(() => {
    fe(""), Z((j) => !j);
  }, []), ie = L(async (j) => {
    if (j.threadId && (e != null && e.threads) && n) {
      try {
        const H = await e.threads.get(n, j.threadId);
        x({ anchor: H.anchor || j.anchor, messages: H.messages || [], mark: j });
      } catch {
        x({ anchor: j.anchor, messages: [], mark: j });
      }
      return;
    }
    await V(j.messageId);
  }, [e, n]), V = async (j) => {
    x(null), await M.openMain();
    const H = j ? await M.locate(j) : null;
    H && Y((ne) => ({ id: H, serial: ((ne == null ? void 0 : ne.serial) || 0) + 1 }));
  }, z = I(V);
  z.current = V;
  const ee = L((j) => {
    var H;
    return void z.current((H = j.source) == null ? void 0 : H.messageId);
  }, []), re = q(() => t.enabled ? $v({
    anchorOf: (j) => Lv(j, S, w === "translated" ? "translated" : "source"),
    sourceOf: (j) => {
      var ae;
      const H = (ae = M.view.conversation) == null ? void 0 : ae.conversation_id, ne = j ? M.storedIdOf(j) : null;
      return H && ne ? { conversationId: H, messageId: ne } : null;
    },
    save: (j, H, ne) => {
      t.create(j, H, ne).then(
        (ae) => R((pe) => ({ note: ae, error: "", serial: ((pe == null ? void 0 : pe.serial) || 0) + 1 })),
        (ae) => R((pe) => ({ note: null, error: ae instanceof Error ? ae.message : String(ae), serial: ((pe == null ? void 0 : pe.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, S, w, M.view.conversation, M.storedIdOf]), be = L((j) => {
    u(j.anchor.page, j.anchor.pane, "笔记"), t.setOpen({ id: j.id, editing: !1 }), R(null);
  }, [u, t.setOpen]), Ee = L((j) => {
    var ae;
    if (!e) return [];
    const H = Si(((ae = globalThis.getSelection) == null ? void 0 : ae.call(globalThis)) ?? null), ne = _(j.target, j.clientX, j.clientY, H.element ? H.text : "");
    return ne ? [{
      key: "ask",
      label: ne.selection ? "问这段" : "在这里提问",
      hint: ne.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: ne.selection ? "提问" : void 0,
      onSelect: () => Q(ne)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        fe(""), Z(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !ne.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(_v(ne, o))
    }] : []] : [];
  }, [e, _, Q, t.enabled, t.startDraft, o]), Re = E ? {
    anchor: E.anchor,
    messages: E.messages,
    onClose: () => x(null),
    onDelete: e != null && e.threads && E.mark.threadId ? () => {
      e.threads.remove(n, E.mark.threadId).catch(() => {
      }), T.removeMark(E.mark.key), x(null);
    } : void 0
  } : null, he = q(() => f ? (j, H) => {
    f(j, H ?? void 0), requestAnimationFrame(() => m(j, "translated"));
  } : null, [f, m]), le = L((j) => zl(s, j), [s]), [Se, Pe] = N(0), Ie = L(({ mode: j, width: H }) => {
    Pe(j === "dock" ? Math.round(H) : 0);
  }, []), ze = !M.persistent || !!M.view.conversation || !!M.error, [_e, rt] = N(0);
  O(() => {
    if (!M.visible) return;
    rt(p());
    let j = 0;
    const H = () => {
      window.clearTimeout(j), j = window.setTimeout(() => rt(p()), 200);
    };
    return document.addEventListener("scroll", H, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", H, { capture: !0 }), window.clearTimeout(j);
    };
  }, [M.visible, p]);
  const qe = e && (M.visible && ze || E) ? /* @__PURE__ */ h(Jn, { fallback: null, children: /* @__PURE__ */ h(
    Ov,
    {
      port: e,
      jobId: r,
      book: g,
      ask: M,
      legacy: Re,
      onShowSelection: ({ page: j, pane: H }) => u(j, H, "提问"),
      onJumpToPage: (j) => u(j, void 0, "提问"),
      pageCount: d,
      onLayout: Ie,
      dockTaken: y !== null,
      dockHost: v,
      onEditBlock: he,
      canEditBlock: le,
      attachTools: ke,
      attachRequest: xe,
      reading: _e > 0 ? { page: _e, pane: w === "translated" ? "translated" : "source" } : null,
      contextOffer: me,
      focusMessage: K,
      extraAnswerActions: re ? [re] : void 0,
      citations: A.citations
    }
  ) }) : null, it = L(() => R(null), []), Ke = W || se || P ? /* @__PURE__ */ $(Ne, { children: [
    W ? /* @__PURE__ */ h(Su, { onDone: (j) => void B(j), onCancel: F }) : null,
    se ? /* @__PURE__ */ $("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => fe(""), children: [
      "截图没成：",
      se
    ] }) : null,
    /* @__PURE__ */ h(Cv, { saved: P, onShow: be, onDone: it })
  ] }) : null, Je = M.visible && ze || !!E, Ge = M.close, Lt = L(() => {
    if (Je) {
      x(null), Ge();
      return;
    }
    M.openMain();
  }, [Je, Ge, M.openMain]);
  return { marks: T.marks, pointOf: S, onMark: ie, menuItems: Ee, panel: qe, overlay: Ke, cropping: W, toggleCrop: X, open: M.openMain, toggle: Lt, showing: Je, reserveRight: Je ? Se : 0, enabled: !!e, backToConversation: ee, citationFlash: A.flash, openCitation: A.openRef };
}
function Fv(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function Bv(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const zv = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function Hv() {
  const e = Ue(), t = q(() => {
    try {
      return Qe().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r, margin: o } = Xt(), s = Dv({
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
  }), { marks: a, pointOf: i, onMark: c, menuItems: l, panel: u, overlay: d, cropping: f, toggleCrop: m, enabled: k, toggle: b, showing: p, reserveRight: w, backToConversation: y, citationFlash: v, openCitation: g } = s;
  O(() => (r.current = k ? { backToConversation: y, openCitation: g } : {}, () => {
    r.current = {};
  }), [r, k, y, g]);
  const { documentId: S } = e, T = q(
    () => t ? ow({ marks: a, pointOf: i, port: t, documentId: S, open: o.open, setOpen: o.setOpen, onMark: c, onCite: g }) : [],
    [a, i, t, S, o, c, g]
  ), M = q(() => k ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: Ps,
      pressed: p,
      onClick: b
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Cf,
      place: "bottom",
      pressed: f,
      onClick: m
    }],
    menuItems: l,
    margin: T,
    // 点了回答里的出处角标：原文栏那一页上那几句亮几秒（只看译文时是译文栏整段）。
    pageLayer: v ? ({ page: A, width: P, height: R, pane: E }) => /* @__PURE__ */ h(Uw, { flash: v, page: A, pane: E, width: P, height: R }) : void 0,
    shortcuts: zv,
    reserveRight: w,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: f
  } : {}, [k, l, T, b, p, w, f, m, v]);
  return at(M), /* @__PURE__ */ $(Ne, { children: [
    u,
    d
  ] });
}
const Uv = { id: "ask", title: "提问", Component: Hv };
function jv({ entry: e, saver: t, focused: n, onDone: r }) {
  const { drafts: o, flush: s } = t, a = t.failures[e.key], [i, c] = N(() => {
    var f;
    return ((f = o.get(e.key)) == null ? void 0 : f.text) ?? e.body;
  }), l = I({ entry: e, flush: s });
  l.current = { entry: e, flush: s };
  const u = I(!1), d = async (f) => {
    try {
      await s(e), f && !o.get(e.key) && r(e.key);
    } catch {
    }
  };
  return O(() => () => {
    l.current.flush(l.current.entry).catch(() => {
    });
  }, []), /* @__PURE__ */ $("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      Qn,
      {
        autoFocus: n,
        onFocus: (f) => {
          u.current || f.currentTarget.setSelectionRange(i.length, i.length), u.current = !0;
        },
        rows: 3,
        value: i,
        placeholder: "写点什么（Markdown，公式写 $…$）",
        "aria-label": e.highlight ? "批注" : "笔记",
        onChange: (f) => {
          var m;
          c(f.target.value), o.set(e.key, { text: f.target.value, base: ((m = o.get(e.key)) == null ? void 0 : m.base) ?? e.body });
        },
        onBlur: () => void d(document.hasFocus()),
        onKeyDown: (f) => {
          Xr(f.nativeEvent) || (f.key === "Escape" || f.key === "Enter" && (f.metaKey || f.ctrlKey)) && (f.preventDefault(), f.stopPropagation(), d(!0));
        }
      }
    ),
    a ? /* @__PURE__ */ $("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      a
    ] }) : null
  ] });
}
function Wv({ entry: e, writing: t, focused: n, state: r, onDone: o }) {
  var m;
  const { saver: s, setEditing: a, setImportant: i, remove: c, bridge: l, canWrite: u } = r, d = (m = e.note) != null && m.source && l.current.backToConversation ? e.note : null, f = e.quote ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: e.quote }) : null;
  return t ? /* @__PURE__ */ $(Ne, { children: [
    f,
    /* @__PURE__ */ h(jv, { entry: e, saver: s, focused: n, onDone: o }, s.merges[e.key] ?? 0)
  ] }) : /* @__PURE__ */ $(Ne, { children: [
    f,
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-margin-text",
        onClick: (k) => {
          var b, p;
          !u || k.target.closest("a, sup.reader-note-cite") || ((p = (b = globalThis.getSelection) == null ? void 0 : b.call(globalThis)) == null ? void 0 : p.isCollapsed) === !1 || a(e.key);
        },
        children: /* @__PURE__ */ h(Ks, { body: e.body, onCite: (k) => {
          var b, p;
          return (p = (b = l.current).openCitation) == null ? void 0 : p.call(b, k);
        } })
      }
    ),
    /* @__PURE__ */ $("div", { className: "reader-margin-words", children: [
      u ? /* @__PURE__ */ h(J, { className: "reader-margin-word", onClick: () => a(e.key), children: "改" }) : null,
      u ? /* @__PURE__ */ h(J, { className: "reader-margin-word", onClick: () => void i(e, !e.important), children: e.important ? "取消重点" : "标为重点" }) : null,
      /* @__PURE__ */ h(J, { className: "reader-margin-word", onClick: () => void c(e).catch(() => {
      }), children: "删" }),
      d ? /* @__PURE__ */ h(J, { className: "reader-margin-word", title: "打开对话，滚到存这条笔记的那一问", onClick: () => {
        var k, b;
        return (b = (k = l.current).backToConversation) == null ? void 0 : b.call(k, d);
      }, children: "回到对话" }) : null
    ] })
  ] });
}
function qv({ notes: e }) {
  const [t, n] = N(""), r = I(!1), o = async () => {
    if (!r.current) {
      if (!t.trim()) {
        e.close();
        return;
      }
      r.current = !0, await e.save(Nt, t.trim()).catch(() => {
      }), r.current = !1;
    }
  };
  return /* @__PURE__ */ $("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      Qn,
      {
        autoFocus: !0,
        rows: 3,
        value: t,
        placeholder: "写点什么（Markdown，公式写 $…$）",
        "aria-label": "笔记",
        onChange: (s) => n(s.target.value),
        onBlur: () => {
          document.hasFocus() && o();
        },
        onKeyDown: (s) => {
          Xr(s.nativeEvent) || (s.key === "Escape" || s.key === "Enter" && (s.metaKey || s.ctrlKey)) && (s.preventDefault(), s.stopPropagation(), o());
        }
      }
    ),
    e.error ? /* @__PURE__ */ $("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      e.error
    ] }) : null
  ] });
}
function Kv() {
  const { activePanel: e } = Ue(), { annotations: t, notes: n, editing: r, setEditing: o, saver: s, setImportant: a, remove: i, bridge: c, canWrite: l } = Xt(), { open: u, draft: d, setOpen: f, close: m } = n, k = e === jn;
  return q(() => {
    var v;
    if (!l) return [];
    const b = { saver: s, setEditing: o, setImportant: a, remove: i, bridge: c, canWrite: l }, p = (g) => {
      var S, T;
      return (T = (S = c.current).backToConversation) == null ? void 0 : T.call(S, g);
    }, w = (g) => {
      var S, T;
      return (T = (S = c.current).openCitation) == null ? void 0 : T.call(S, g);
    }, y = t.flatMap((g) => {
      var K;
      const { key: S, note: T, page: M, pane: A, y: P } = g, R = !k && r === S, E = !k && !!s.failures[S], x = R || E;
      if (!T && !x) return [];
      const _ = x || !!(T && (u == null ? void 0 : u.id) === T.id), D = () => {
        o((Y) => Y === S ? null : Y), m();
      }, C = T ? qs(T.body, 80) : "正在写", U = (K = g.highlight) == null ? void 0 : K.rects.at(-1);
      return [{
        key: S,
        kind: "note",
        page: M,
        pane: A,
        y: P,
        title: C,
        ...U ? { foot: { x: U.x, y: U.y + U.h } } : null,
        label: `${T ? "笔记" : "批注"}：${C}`,
        open: _,
        toggle: (Y) => {
          Y ? T && (o(null), f({ id: T.id, editing: !1 })) : D();
        },
        body: (Y) => {
          const te = /* @__PURE__ */ h(
            Wv,
            {
              entry: g,
              writing: x,
              focused: R,
              state: b,
              onDone: () => o((oe) => oe === S ? null : oe)
            }
          );
          return Y ? T && !x ? /* @__PURE__ */ h(Zo, { note: T, anchor: T.anchor, editing: (u == null ? void 0 : u.editing) ?? !1, notes: n, important: { on: g.important, toggle: () => void a(g, !g.important) }, onBack: c.current.backToConversation ? p : void 0, onCite: w }) : /* @__PURE__ */ h("div", { className: "reader-note-card reader-floating-surface", children: te }) : te;
        }
      }];
    });
    return d && y.push({
      key: `note:${Nt}`,
      kind: "note",
      page: d.page,
      pane: d.pane,
      y: ((v = d.point) == null ? void 0 : v.y) ?? 0.04,
      title: "正在记",
      label: "正在记的这一笔",
      open: (u == null ? void 0 : u.id) === Nt,
      toggle: (g) => {
        g || m();
      },
      body: (g) => g ? /* @__PURE__ */ h(Zo, { note: null, anchor: d, editing: !0, notes: n }) : /* @__PURE__ */ h(qv, { notes: n })
    }), y;
  }, [t, n, u, d, f, m, r, o, s, a, i, c, l, k]);
}
function Vv({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ $("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ h("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ h(J, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function Js(e) {
  const t = I(!1);
  return e && (t.current = !0), t.current;
}
const Xv = pn(() => import("./AnnotationsPanel-CdLBlnFd.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), Mu = { id: jn, label: "批注", short: "批注", Icon: Zn, needsJob: !1, width: 340 };
function Yv() {
  const e = Ue(), t = e.activePanel === Mu.id;
  if (!Js(t)) return null;
  const r = /* @__PURE__ */ h(Jn, { fallback: null, children: /* @__PURE__ */ h(Xv, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? yn(r, e.panelHost) : r;
}
function Jv() {
  const { activePanel: e, versionId: t } = Ue(), { removed: n, undo: r, problem: o, canWrite: s, notes: a, focus: i, bridge: c } = Xt(), l = Kv(), u = q(() => s ? {
    margin: l,
    book: {
      notes: {
        state: a,
        versionId: t,
        pointed: (i == null ? void 0 : i.from) === "list" && i.key.startsWith("note:") ? { id: i.key.slice(5), serial: i.serial } : null,
        onBack: (d) => {
          var f, m;
          return (m = (f = c.current).backToConversation) == null ? void 0 : m.call(f, d);
        },
        onCite: (d) => {
          var f, m;
          return (m = (f = c.current).openCitation) == null ? void 0 : m.call(f, d);
        }
      }
    }
  } : {}, [s, l, a, t, i, c]);
  return at(u), /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ h(Yv, {}),
    /* @__PURE__ */ h(Vv, { removed: n, onUndo: r }),
    o && e !== jn ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const Gv = {
  id: "annotations",
  title: "批注",
  Component: Jv,
  panels: [Mu]
};
function Lr() {
  try {
    return Qe().translationVersions ?? null;
  } catch {
    return null;
  }
}
function Zv(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function Qv(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function xu(e, t, n) {
  const r = new URL(e);
  return r.searchParams.set("job_id", t), r.searchParams.delete("block_id"), n && r.searchParams.set("page_idx", `${n - 1}`), `${r.pathname}${r.search}${r.hash}`;
}
function e0({ documentId: e, jobId: t }) {
  const [n, r] = N([]), [o, s] = N(null), [a, i] = N(null);
  O(() => {
    r([]), i(null);
    const l = Lr();
    if (!l || !e) return;
    let u = !1;
    return l.list(e).then((d) => {
      u || (r(d.versions), s(d.currentVersionId), i(d.study ?? null));
    }).catch(() => {
    }), () => {
      u = !0;
    };
  }, [e, t]);
  const c = a != null && a.jobIds.includes(t) ? a.versionId : Qv(n, t, o);
  return q(() => ({ versions: n, readingVersionId: c, currentVersionId: o, study: a }), [n, c, o, a]);
}
function t0({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, s] = N(null), [a, i] = N(""), [c, l] = N(""), u = I(0);
  O(() => {
    u.current += 1, s(null), i(""), l("");
  }, [e, t]);
  const d = L((k) => {
    const b = Lr(), p = n.find((y) => y.versionId === k);
    if (!b || !p || !e) return;
    const w = ++u.current;
    i(k), l(""), (async () => {
      const y = Qe(), v = await b.resolveJob(e, k);
      if (!v) throw new Error("这一份还没有能读的译文。");
      const g = await y.loadReaderPayload(v, { includeOptionalArtifacts: !0 }), S = y.resolveReaderTranslatedPdfUrl(g.jobPayload, g.manifestPayload);
      if (!S) throw new Error("这一份没有译文 PDF。");
      return { versionId: k, name: p.name, jobId: v, url: S, regions: Zv(Uc(g.regionsPayload)) };
    })().then((y) => {
      w === u.current && s(y);
    }).catch((y) => {
      w === u.current && l((y == null ? void 0 : y.message) || "这一份打不开。");
    }).finally(() => {
      w === u.current && i("");
    });
  }, [e, n]), f = L(() => {
    u.current += 1, s(null), i(""), l("");
  }, []), m = L(async () => {
    var p, w;
    const k = Lr();
    if (!k || !o || !e) return;
    try {
      await k.select(e, o.versionId);
    } catch (y) {
      l((y == null ? void 0 : y.message) || "换不过去，请稍后再试。");
      return;
    }
    const b = (p = globalThis.location) == null ? void 0 : p.href;
    b && ((w = globalThis.history) == null || w.replaceState(globalThis.history.state, "", xu(b, o.jobId))), s(null);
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
    adopt: m
  }), [n, r, o, a, c, d, f, m]);
}
function n0(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: Of,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(yb, { compare: e, onDone: t })
  } : null;
}
function r0(e) {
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
function o0() {
  var i;
  const e = Ue(), t = t0({
    documentId: e.documentId,
    jobId: e.jobId,
    versions: e.translationVersions,
    readingVersionId: e.versionId || ""
  }), { visibleMode: n, setWorkspace: r } = e, o = ((i = t.compared) == null ? void 0 : i.url) || "";
  O(() => {
    o && n !== "compare" && r("compare");
  }, [o]);
  const s = t.clear;
  O(() => {
    n !== "compare" && s();
  }, [n, s]);
  const a = q(() => {
    const c = n0(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: r0(t) };
  }, [t]);
  return at(a), null;
}
const s0 = { id: "compare", title: "对比版本", Component: o0 }, ss = "data-page-surface", as = /* @__PURE__ */ new WeakMap();
function a0(e, t) {
  return as.set(e, t), e.setAttribute(ss, ""), () => {
    as.delete(e), e.removeAttribute(ss);
  };
}
function Ht(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${ss}]`);
  return t ? as.get(t) ?? null : null;
}
function Wn(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = Ht(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function Ru(e) {
  return !e || e.isCollapsed || !e.rangeCount ? [] : Pu(e.getRangeAt(0));
}
function Pu(e) {
  var a;
  const t = e.commonAncestorContainer, n = t.nodeType === 3 ? [t] : (() => {
    const i = [], c = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let l = c.nextNode(); l; l = c.nextNode()) e.intersectsNode(l) && i.push(l);
    return i;
  })(), r = [], o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const c = (a = i.parentElement) == null ? void 0 : a.closest(ns);
    if (!c) continue;
    const l = c.closest(`.${pt}`) ?? c;
    let u = o.get(l);
    u || (u = l.getBoundingClientRect(), o.set(l, u));
    const d = document.createRange();
    if (d.selectNodeContents(i), i === e.startContainer && d.setStart(i, e.startOffset), i === e.endContainer && d.setEnd(i, e.endOffset), !!d.toString().trim())
      for (const f of d.getClientRects()) {
        const m = Math.max(f.left, u.left), k = Math.min(f.right, u.right);
        k - m > 0.5 && r.push({ left: m, top: f.top, right: k, bottom: f.bottom });
      }
  }
  const s = t.nodeType === 1 ? t : t.parentElement;
  for (const i of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!e.intersectsNode(i)) continue;
    const c = i.getBoundingClientRect();
    c.width > 0.5 && r.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return Jw(r);
}
const fr = (e) => Math.min(1, Math.max(0, e));
function Iu(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, s = (r.top + r.bottom) / 2, a = t.find((f) => o >= f.left && o <= f.left + f.width && s >= f.top && s <= f.top + f.height);
    if (!a || a.width <= 0 || a.height <= 0) continue;
    const i = fr((r.left - a.left) / a.width), c = fr((r.top - a.top) / a.height), l = { x: i, y: c, w: fr((r.right - a.left) / a.width) - i, h: fr((r.bottom - a.top) / a.height) - c };
    if (l.w <= 0 || l.h <= 0) continue;
    const u = `${a.pane}:${a.page}`, d = n.get(u) ?? { page: a.page, pane: a.pane, rects: [] };
    d.rects.push(l), n.set(u, d);
  }
  return [...n.values()];
}
function Ut(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(qr)) || 0;
  return {
    page: Number(e.getAttribute($e)) || 0,
    pane: e.getAttribute(Ce) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function Zr(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = Ru(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${$e}][${Ce}]`)) {
    const s = Ut(o);
    s && r.push(s);
  }
  return Iu(n, r);
}
const Ni = 4, i0 = 0.25;
function c0(e, t, n) {
  const r = [];
  for (const i of [...e].sort((c, l) => c - l)) {
    const c = r[r.length - 1];
    c && i - c.left <= Ni ? c.count += 1 : r.push({ left: i, count: 1 });
  }
  const o = Math.max(0, ...r.map(({ count: i }) => i));
  if (o < 3) return null;
  const s = [];
  for (const { left: i, count: c } of r)
    c < Math.max(3, o * 0.35) || (!s.length || i - s[s.length - 1] > n * i0) && s.push(i);
  const a = s.filter((i) => i <= t + Ni).pop();
  return a === void 0 ? null : { left: a, first: a === s[0] };
}
const l0 = ".textLayer", Ai = 8, u0 = 36, _i = 56, d0 = 56, f0 = 28, h0 = 18, m0 = 54;
function Nu(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Dt(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Zw(n);
  if (!r) return null;
  const o = ku(e);
  if (!o) return null;
  const s = r.closest(`[${$e}]`);
  return {
    text: o,
    page: Math.max(1, Number(s == null ? void 0 : s.getAttribute($e)) || 1),
    pane: (s == null ? void 0 : s.getAttribute(Ce)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function p0(e) {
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
async function Gs({ text: e, page: t, pane: n }) {
  const r = await p0(e);
  return r && zs({ text: e, page: t, pane: n }), r;
}
const Au = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function g0() {
  const e = Dt();
  return e ? [{ key: "copy", label: "复制", hint: Au ? "⌘C" : "Ctrl+C", onSelect: () => {
    Gs(e);
  } }] : [];
}
function y0(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function b0(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), s = o.top + o.height / 2;
    return n && Math.abs(s - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: s, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function w0(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function Li(e, t) {
  const n = Nu(e), r = n == null ? void 0 : n.closest(l0), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const s = y0(r), a = s.indexOf(o);
  if (a < 0) return null;
  const i = Math.max(0, a - 60), c = s.slice(i, Math.min(s.length, a + 61)), l = Yw(b0(c), a - i);
  if (!l) return null;
  const u = w0(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function v0(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = Li(t.startContainer, "start"), r = Li(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function k0(e, t, n) {
  var c, l;
  const r = e.closest(`[${$e}]`), o = r == null ? void 0 : r.closest(`.${pt}`);
  if (!r || !o || r.closest("[data-reader-spread]") || (c = globalThis.matchMedia) != null && c.call(globalThis, "(pointer: coarse)").matches) return null;
  const s = r.getBoundingClientRect();
  if (((l = n.current) == null ? void 0 : l.layer) !== e || Math.abs(n.current.width - s.width) > 1) {
    const u = [...e.querySelectorAll("span, text")].flatMap((d) => {
      const f = d.getBoundingClientRect();
      return f.width > 1 && f.height > 1 ? [f.left - s.left] : [];
    });
    n.current = { layer: e, width: s.width, lefts: u };
  }
  const a = c0(n.current.lefts, t - s.left, s.width);
  if (!(a != null && a.first)) return null;
  const i = s.left + a.left - h0;
  return i - Math.max(s.left, o.getBoundingClientRect().left) >= m0 ? i : null;
}
function S0({ menuItemsAt: e }) {
  const t = I(null), n = I(!1), r = I(!1), o = I(0), s = I(e);
  s.current = e;
  const [a, i] = N(null), c = I(null), l = I(null), u = L(() => {
    var P;
    o.current = 0;
    const f = t.current;
    if (!f) return;
    const m = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null, k = Ru(m), b = k.length && m ? Ht(Nu(m.getRangeAt(0).startContainer)) : null, p = b ? k.flatMap((R) => b.project(R) ?? []) : k, w = b ? [] : p, y = f.getBoundingClientRect();
    for (; f.children.length > w.length; ) f.lastElementChild.remove();
    if (w.forEach((R, E) => {
      const x = f.children[E] ?? f.appendChild(document.createElement("div"));
      x.className = "reader-selection-band", x.style.left = `${R.left - y.left}px`, x.style.top = `${R.top - y.top}px`, x.style.width = `${R.right - R.left}px`, x.style.height = `${R.bottom - R.top}px`;
    }), !n.current) return;
    const v = Dt(m);
    if (!v || !p.length) {
      n.current = !1, i(null);
      return;
    }
    const g = p[0], S = p[p.length - 1], T = (Math.min(...p.map((R) => R.left)) + Math.max(...p.map((R) => R.right))) / 2 - y.left, M = g.top - y.top - Ai - u0, A = b ? null : k0(v.layer, g.left, l);
    i((R) => {
      var D;
      const E = R && R.text === v.text ? R.actions : s.current({
        target: v.layer,
        clientX: (k[0].left + k[0].right) / 2,
        clientY: (k[0].top + k[0].bottom) / 2,
        page: v.page
      }).filter((C) => C.inSelectionBar), x = A !== null;
      let _ = { left: 0, top: 0 };
      if (x) {
        const C = (E.length + 1) * f0, U = (g.top + g.bottom) / 2 - y.top;
        _ = { left: A - y.left, top: Math.min(Math.max(U - C / 2, _i), y.height - C - d0) };
      } else {
        const C = ((D = c.current) == null ? void 0 : D.offsetWidth) || 220;
        _ = { left: Math.min(Math.max(T, C / 2 + 8), y.width - C / 2 - 8), top: M >= _i ? M : S.bottom - y.top + Ai };
      }
      return R && R.text === v.text && R.aside === x && Math.abs(R.left - _.left) < 0.5 && Math.abs(R.top - _.top) < 0.5 ? R : { aside: x, ..._, text: v.text, page: v.page, pane: v.pane, actions: E };
    });
  }, []), d = L(() => {
    o.current || (o.current = requestAnimationFrame(u));
  }, [u]);
  return O(() => {
    const f = t.current, m = f == null ? void 0 : f.parentElement, k = f == null ? void 0 : f.closest(`.${bl}`);
    if (!f || !m) return;
    const b = () => {
      k && delete k.dataset.selectPane;
    }, p = (g) => {
      var M, A, P;
      const S = g.target;
      if (S && ((M = c.current) != null && M.contains(S))) return;
      n.current = !1, i(null);
      const T = (P = (A = S == null ? void 0 : S.closest) == null ? void 0 : A.call(S, `[${$e}][${Ce}]`)) == null ? void 0 : P.getAttribute(Ce);
      r.current = !!(T || Ht(S)) && g.button === 0, k && T && g.button === 0 && (k.dataset.selectPane = T);
    }, w = (g) => {
      var M;
      b();
      const S = r.current;
      if (r.current = !1, g.button !== 0 || !S) return;
      const T = ((M = globalThis.getSelection) == null ? void 0 : M.call(globalThis)) ?? null;
      Dt(T) && (v0(T), n.current = !0, d());
    }, y = (g) => {
      const S = Dt();
      !S || !g.clipboardData || (g.clipboardData.setData("text/plain", S.text), g.preventDefault(), zs({ text: S.text, page: S.page, pane: S.pane }));
    }, v = (g) => {
      g.key === "Escape" && n.current && (g.stopPropagation(), n.current = !1, i(null));
    };
    return m.addEventListener("pointerdown", p, !0), window.addEventListener("pointerup", w), window.addEventListener("pointercancel", b), document.addEventListener("selectionchange", d), document.addEventListener("copy", y), document.addEventListener("keydown", v), m.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      b(), o.current && cancelAnimationFrame(o.current), m.removeEventListener("pointerdown", p, !0), window.removeEventListener("pointerup", w), window.removeEventListener("pointercancel", b), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", y), document.removeEventListener("keydown", v), m.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    a ? /* @__PURE__ */ h(
      T0,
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
function T0({ bar: e, onDone: t, ref: n }) {
  const [r, o] = N(!1);
  return O(() => {
    if (!r) return;
    const s = setTimeout(() => o(!1), 1200);
    return () => clearTimeout(s);
  }, [r]), /* @__PURE__ */ $(
    "div",
    {
      ref: n,
      className: "reader-selection-bar",
      "data-aside": e.aside ? "true" : void 0,
      role: "toolbar",
      "aria-label": "选中的字",
      style: { left: e.left, top: e.top },
      onPointerDown: (s) => s.preventDefault(),
      children: [
        /* @__PURE__ */ $(
          J,
          {
            className: "reader-selection-action",
            title: Au ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              Gs(e).then((s) => o(s));
            },
            children: [
              r ? /* @__PURE__ */ h(zn, { ...we, "aria-hidden": !0 }) : /* @__PURE__ */ h(zr, { ...we, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((s) => {
          const a = s.icon ?? Ps;
          return /* @__PURE__ */ $(
            J,
            {
              className: "reader-selection-action",
              title: s.disabled || (s.hint ? `${s.label}（${s.hint}）` : s.label),
              disabled: !!s.disabled,
              onClick: () => {
                t(), s.onSelect();
              },
              children: [
                /* @__PURE__ */ h(a, { ...we, "aria-hidden": !0 }),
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
function Rn(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function So(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const s = e[o];
    if (s.rects.some((a) => t >= a.x - r && t <= a.x + a.w + r && n >= a.y - r && n <= a.y + a.h + r)) return s;
  }
  return null;
}
function E0(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((s) => s.page === t && s.pane === n && s.text.trim() === o) ?? null;
}
const M0 = 4e3, $i = 146;
function _u(e, t) {
  const n = Dt();
  if (!n) return null;
  const r = Zr().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, M0), s = r.map((i) => E0(t.highlights, i.page, i.pane, o));
  return { mark: (i = !1) => {
    var l, u;
    const c = r.map(async (d, f) => {
      const m = d.pane;
      if (s[f]) return s[f];
      const k = d.rects[0], b = Gr(e.regions, e.metadata, m, d.page, { x: k.x + Math.min(k.w, 0.01), y: k.y + k.h / 2 });
      return t.add({
        page: d.page,
        pane: m,
        versionId: m === "translated" ? e.versionId : null,
        itemId: (b == null ? void 0 : b.itemId) ?? null,
        rects: d.rects.slice(0, 200),
        text: o,
        color: "yellow",
        important: i
      });
    });
    return (u = (l = globalThis.getSelection) == null ? void 0 : l.call(globalThis)) == null || u.removeAllRanges(), c;
  }, sames: s, done: s.every(Boolean) };
}
function x0(e, t, n = null) {
  const r = _u(e, t);
  if (!r) return [];
  const { done: o, mark: s, sames: a } = r, i = a.every((c) => c == null ? void 0 : c.important);
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: Df,
    onSelect: () => {
      o || s();
    }
  }, {
    key: "important",
    label: i ? "取消重点" : "标为重点",
    inSelectionBar: i ? "取消重点" : "重点",
    icon: i ? Gn : Hr,
    onSelect: () => {
      for (const c of s(!0)) c.then((l) => {
        if (l && l.important === i) return t.setImportant(l.id, !i);
      });
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: Zn,
    onSelect: () => void s()[0].then((c) => {
      c && n(c);
    })
  }] : []];
}
function R0({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const s = I(null), a = I(0), c = r !== null && (o.current !== r.serial || a.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return O(() => {
    if (!c) return;
    const u = r.serial;
    if (a.current === u) return;
    const d = setTimeout(() => {
      var f, m, k;
      o.current = u, a.current = u, (k = (m = (f = s.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : m.scrollIntoView) == null || k.call(m, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(d);
  }, [c, r == null ? void 0 : r.serial]), e.length ? /* @__PURE__ */ h("div", { ref: s, className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap((u) => u.rects.map((d, f) => /* @__PURE__ */ h(
    "div",
    {
      className: `reader-highlight is-${u.color}${u.id === c ? " is-pointed" : ""}`,
      style: { left: d.x * t, top: d.y * n, width: d.w * t, height: d.h * n }
    },
    `${u.id}-${f}${u.id === c ? `-${r == null ? void 0 : r.serial}` : ""}`
  ))) }) : null;
}
function P0({ picked: e, important: t, onAnnotate: n, onImportant: r, onRemove: o, onClose: s }) {
  const [a, i] = N(!1);
  return /* @__PURE__ */ $(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (c) => c.preventDefault(),
      children: [
        n ? /* @__PURE__ */ $(J, { className: "reader-selection-action", title: "给这段写批注", onClick: n, children: [
          /* @__PURE__ */ h(Zn, { ...we, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ $(J, { className: "reader-selection-action", title: t ? "不再是重点" : "标成重点：右边的尺子上画一条黄线、写着名字", onClick: r, children: [
          t ? /* @__PURE__ */ h(Gn, { ...we, "aria-hidden": !0 }) : /* @__PURE__ */ h(Hr, { ...we, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: t ? "取消重点" : "重点" })
        ] }),
        /* @__PURE__ */ $(J, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          Gs(e.highlight).then((c) => {
            i(c), c && setTimeout(s, 600);
          });
        }, children: [
          /* @__PURE__ */ h(zr, { ...we, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: a ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ $(J, { className: "reader-selection-action", title: "删除这条高亮", onClick: o, children: [
          /* @__PURE__ */ h(Ur, { ...we, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function I0() {
  const e = Ue(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: s, point: a, annotate: i, setImportant: c, remove: l } = Xt(), [u, d] = N(null), f = I(0), m = I(!1);
  m.current = !!u;
  const { shellEl: k, versionId: b } = e;
  O(() => {
    if (!k || !r) return;
    const R = k.closest(".reader-stage") ?? k, E = (D) => {
      var oe, Q, ue, me;
      if (D.button !== 0 || ((Q = (oe = globalThis.getSelection) == null ? void 0 : oe.call(globalThis)) == null ? void 0 : Q.isCollapsed) === !1) return;
      const C = Wn(D), U = (me = (ue = C.target) == null ? void 0 : ue.closest) == null ? void 0 : me.call(ue, `[${$e}][${Ce}]`), K = U ? Ut(U) : null;
      if (!K) {
        Ht(C.target) && d(null);
        return;
      }
      const Y = Rn(t.highlights, K.page, K.pane, b), te = So(Y, (C.clientX - K.left) / K.width, (C.clientY - K.top) / K.height);
      d(te ? { highlight: te, left: Math.max($i, Math.min(D.clientX, globalThis.innerWidth - $i)), top: Math.max(8, D.clientY - 42) } : null), te && a(`highlight:${te.id}`, "page");
    }, x = () => d(null), _ = (D) => {
      D.key !== "Escape" || !m.current || (D.stopPropagation(), x());
    };
    return R.addEventListener("click", E), R.addEventListener("scroll", x, { capture: !0, passive: !0 }), document.addEventListener("keydown", _), () => {
      R.removeEventListener("click", E), R.removeEventListener("scroll", x, { capture: !0 }), document.removeEventListener("keydown", _);
    };
  }, [k, r, t.highlights, b, a]);
  const { highlights: p, add: w, setImportant: y, remove: v } = t, { regions: g, metadata: S } = e, T = L((R) => {
    var K, Y;
    const E = x0({ regions: g, metadata: S, versionId: b }, { highlights: p, add: w, setImportant: y }, o ? i : null);
    if (E.length) return E;
    const x = Wn(R), _ = (Y = (K = x.target) == null ? void 0 : K.closest) == null ? void 0 : Y.call(K, `[${$e}][${Ce}]`), D = _ ? Ut(_) : null, C = D ? So(Rn(p, D.page, D.pane, b), (x.clientX - D.left) / D.width, (x.clientY - D.top) / D.height) : null, U = C ? n.find(({ highlight: te }) => (te == null ? void 0 : te.id) === C.id) : null;
    return U ? [{
      key: "important",
      label: U.important ? "取消重点" : "标为重点",
      icon: U.important ? Gn : Hr,
      onSelect: () => void c(U, !U.important)
    }] : [];
  }, [g, S, b, p, w, y, o, i, n, c]), M = q(() => ({
    mark: async () => {
      const R = _u({ regions: g, metadata: S, versionId: b }, { highlights: p, add: w });
      return R ? (await Promise.all(R.mark())).filter((x, _) => !!x && !R.sames[_]) : [];
    },
    at: (R, E, x, _) => So(Rn(p, R, E, b), x, _),
    erasable: ({ id: R }) => !R.startsWith("pending-") && !n.some(({ highlight: E, note: x }) => (E == null ? void 0 : E.id) === R && x),
    remove: ({ id: R }) => v(R),
    restore: ({ id: R, createdAt: E, ...x }) => w(x)
  }), [g, S, b, p, w, v, n]), A = q(() => r ? {
    menuItems: T,
    pageLayer: ({ page: R, pane: E, width: x, height: _, active: D }) => D && E !== "compare" ? /* @__PURE__ */ h(R0, { highlights: Rn(p, R, E, b), width: x, height: _, focus: s, shown: f }) : null,
    book: {
      marker: M,
      paint: (R, E) => Rn(p, R, E, b).map(({ id: x, rects: _ }) => ({
        kind: "highlight",
        id: x,
        rects: _,
        pointed: (s == null ? void 0 : s.from) === "list" && s.key === `highlight:${x}` ? s.serial : void 0
      }))
    }
  } : {}, [r, T, p, b, s, M]);
  at(A);
  const P = u ? n.find(({ highlight: R }) => (R == null ? void 0 : R.id) === u.highlight.id) : null;
  return /* @__PURE__ */ $(Ne, { children: [
    u ? /* @__PURE__ */ h(
      P0,
      {
        picked: u,
        important: (P == null ? void 0 : P.important) ?? !1,
        onImportant: () => {
          d(null), P && c(P, !P.important);
        },
        onClose: () => d(null),
        onAnnotate: o ? () => {
          d(null), i(u.highlight);
        } : null,
        onRemove: () => {
          d(null), P && l(P).catch(() => {
          });
        }
      }
    ) : null,
    t.error ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: t.error }) : null
  ] });
}
const N0 = { id: "highlights", title: "高亮", Component: I0 }, A0 = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', hr = 1.5;
function _0(e, t) {
  const n = Ye(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function L0(e) {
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
function $0({ page: e, width: t, height: n, regions: r, metadata: o, text: s, arrivedAt: a }) {
  const { items: i, scale: c } = q(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((m, k) => (m.readingOrder ?? 0) - (k.readingOrder ?? 0));
    for (const m of d) {
      const k = _0(m, s);
      if (!k) continue;
      const b = tt(m, o, "source");
      if (!b || b.box.page !== e) continue;
      const p = nt(b, t, n);
      !p || p.width < 2 || p.height < 2 || (!u && ((f = b.pageSize) != null && f.width) && (u = t / b.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: m.itemId,
          translatedText: k.content,
          status: "html",
          kind: k.kind,
          sourceText: m.source.text || "",
          typography: s === "source" && k.kind !== "display_formula" ? { font_family: A0 } : void 0,
          rect: {
            left: p.left - hr,
            top: p.top - hr,
            width: p.width + hr * 2,
            height: p.height + hr * 2
          },
          changedAtSeq: a,
          changedNow: Date.now() - a < 1500
        }
      }));
    }
    return { items: l, scale: u || 1 };
  }, [r, o, s, e, t, n, a]);
  return i.length ? /* @__PURE__ */ h("div", { className: "reader-html-page", "data-html-page": e, "data-html-text": s, children: i.map(({ item: l, order: u }) => /* @__PURE__ */ h(
    "div",
    {
      className: "reader-html-block",
      "data-html-block": l.itemId,
      "data-html-kind": l.kind,
      style: { "--reader-html-order": u },
      children: /* @__PURE__ */ h(Hs, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const C0 = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], Ci = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function O0() {
  var T;
  const e = Ue(), [t, n] = N(null), [r, o] = N(0), [s, a] = N(!1), i = q(() => L0(e.regions), [e.regions]), c = em(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", m = ((T = l == null ? void 0 : l.source.background) == null ? void 0 : T.url) || "", [k, b] = N(null);
  O(() => {
    if (b(null), !m) return;
    const M = new AbortController();
    return fl(m, M.signal).then((A) => {
      !M.signal.aborted && A && b(A);
    }).catch((A) => {
      M.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", A);
    }), () => M.abort();
  }, [m]);
  const p = !e.sourceOnly, { metadata: w, visibleMode: y, setWorkspace: v, translatedPane: g } = e, S = q(() => {
    const M = (A) => {
      n(A), o(Date.now()), A && y === "translated" && v("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: Ff,
        pressed: !!t,
        popup: (A) => /* @__PURE__ */ $("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          C0.filter((P) => P.value !== "translated" || p).map((P) => /* @__PURE__ */ h(
            J,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === P.value,
              title: P.hint,
              onClick: () => {
                M(P.value), A();
              },
              children: P.label
            },
            P.label
          )),
          t === "translated" && d ? /* @__PURE__ */ $(Ne, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ $("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              Ci[d.reason] || Ci.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ h(
              J,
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
          t === "translated" && f ? /* @__PURE__ */ $(Ne, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          g.canHtml ? /* @__PURE__ */ $(Ne, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              J,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": g.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  g.setUsePdf(!g.usePdf), A();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          l ? /* @__PURE__ */ $(Ne, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              J,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": s,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  a((P) => !P), t || M("translated"), A();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: A, width: P, height: R, pane: E, active: x }) => !x || E !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ h(
        js,
        {
          source: l.source,
          page: A,
          width: P,
          height: R,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: s,
          backgroundPdf: k
        }
      ) : /* @__PURE__ */ h(
        $0,
        {
          page: A,
          width: P,
          height: R,
          regions: i.get(A) ?? [],
          metadata: w,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, w, p, y, v, l, s, d, f, u, k, g]);
  return at(S), null;
}
const D0 = { id: "html-page", title: "HTML 页", Component: O0 };
function Lu(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function is(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = Lu(e, t), r.fillRect(0, 0, 1, 1);
  const [o, s, a] = r.getImageData(0, 0, 1, 1).data;
  return [o, s, a];
}
const Qr = ["danger", "accent", "ok"], $u = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function eo(e) {
  return e != null && e.tool ? e.tool === "pen" ? Qr.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function Cu(e, t) {
  !t || t === eo(e) ? e.setTool(null) : Qr.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const Ou = (e, t) => Qr.includes(e) ? is(`var(--${e})`, t) : [0, 0, 0];
function F0({ tool: e, picture: t }) {
  const n = I(null);
  return O(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", Ou(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ h("canvas", { ref: n, "aria-hidden": !0 });
}
function Du({ ink: e, titles: t, onPick: n }) {
  const r = eo(e);
  return /* @__PURE__ */ h(Ne, { children: $u.map(({ key: o, picture: s, label: a }) => /* @__PURE__ */ h(
    J,
    {
      className: "reader-ink-pen",
      "aria-label": a,
      title: (t == null ? void 0 : t[o]) ?? a,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        Cu(e, o), n == null || n();
      },
      children: /* @__PURE__ */ h(F0, { tool: o, picture: s })
    },
    o
  )) });
}
function B0(e) {
  const t = eo(e), [n, r] = N(null);
  return O(() => {
    var a;
    const o = (a = $u.find(({ key: i }) => i === t)) == null ? void 0 : a.picture;
    if (!t || !o) return;
    let s = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, Ou(t, document.body))).then((i) => {
      s || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function z0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function H0({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ h(Du, { ink: e, onPick: r }),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(J, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(Gc, { ...Te, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ h(
      J,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ h(Ur, { ...Te, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ h(
      J,
      {
        className: "reader-ink-tool",
        "aria-label": "退出画笔",
        title: "退出画笔（Esc）",
        "data-ink-exit": "true",
        onClick: () => {
          e.setTool(null), r();
        },
        children: /* @__PURE__ */ h(mt, { ...Te, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function Oi({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(H0, { ink: e, page: t, onPick: n }) });
}
function U0(e) {
  const t = I(e);
  t.current = e, O(() => {
    const n = (r) => {
      if (z0(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const j0 = "danger", cs = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function Fu(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const Di = 0.015, ls = "retainpdf.reader.ink.v1:";
function Fi(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(ls + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function W0(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(ls + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(ls + e);
    } catch {
    }
}
function Bu(e, t, n, r, o, s) {
  const a = Di * Di;
  return e.filter((i) => Zs(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * s) ** 2 <= a)).map((i) => i.id);
}
function Zs(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function zu(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function q0(e) {
  const [t, n] = N(null), [r, o] = N(j0), [s, a] = N(() => Fi(e)), i = I(s), c = I([]);
  O(() => {
    const p = Fi(e);
    i.current = p, a(p), c.current = [];
  }, [e]);
  const l = L((p) => {
    i.current = p, a(p), W0(e, p);
  }, [e]), u = L((p) => {
    const w = i.current, y = p(w);
    y !== w && (c.current = [...c.current.slice(-49), w], l(y));
  }, [l]), d = L((p) => {
    if (p.points.length < 1) return "";
    const w = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((y) => [...y, { ...p, id: w }]), w;
  }, [u]), f = L((p) => {
    u((w) => [...w, ...p.filter((y) => !w.some(({ id: v }) => v === y.id))]);
  }, [u]), m = L((p) => {
    p.length && u((w) => w.filter((y) => !p.includes(y.id)));
  }, [u]), k = L((p) => {
    u((w) => w.some((y) => y.page === p) ? w.filter((y) => y.page !== p) : w);
  }, [u]), b = L(() => {
    const p = c.current.pop();
    p && l(p);
  }, [l]);
  return q(
    () => ({ tool: t, color: r, strokes: s, setTool: n, setColor: o, add: d, restore: f, erase: m, undo: b, clearPage: k }),
    [t, r, s, d, f, m, b, k]
  );
}
const K0 = "reader-ink-layer";
function V0(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([s, a]) => `${(s * t).toFixed(1)} ${(a * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function Bi({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: V0(e.points, t, n),
      style: { stroke: Fu(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function X0({ page: e, pane: t, width: n, height: r, ink: o, cursor: s }) {
  const [a, i] = N(null), c = I(!1), l = o.strokes.filter((w) => Zs(w, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (w) => {
    const y = w.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (w.clientX - y.left) / Math.max(1, y.width))),
      Math.min(1, Math.max(0, (w.clientY - y.top) / Math.max(1, y.height)))
    ];
  }, m = (w, y) => o.erase(Bu(o.strokes, e, t, w, y, r / Math.max(1, n))), k = (w) => {
    if (!o.tool || w.button !== 0) return;
    w.preventDefault(), w.stopPropagation(), w.currentTarget.setPointerCapture(w.pointerId), c.current = !0;
    const [y, v] = f(w);
    o.tool === "eraser" ? m(y, v) : i([[y, v]]);
  }, b = (w) => {
    if (!c.current || !o.tool) return;
    w.stopPropagation();
    const [y, v] = f(w);
    o.tool === "eraser" ? m(y, v) : i((g) => g ? zu(g, y, v) : [[y, v]]);
  }, p = (w) => {
    c.current && (c.current = !1, w.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: cs[o.tool], points: a }), i(null));
  };
  return /* @__PURE__ */ $(
    "svg",
    {
      className: K0,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && s ? { cursor: s } : void 0,
      onPointerDown: k,
      onPointerMove: b,
      onPointerUp: p,
      onPointerCancel: p,
      children: [
        l.map((w) => /* @__PURE__ */ h(Bi, { stroke: w, width: n, height: r }, w.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(Bi, { stroke: { tool: o.tool, color: d, width: cs[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const Y0 = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function J0(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Na,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ $("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h(Na, { ...Te }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: Fu(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (n) => /* @__PURE__ */ h(Oi, { ink: e, onPick: n })
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ h(Oi, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: s, active: a }) => a ? /* @__PURE__ */ h(X0, { page: n, pane: r, width: o, height: s, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => Zs(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: Y0
  };
}
function G0() {
  const e = Ue(), t = q0(e.resetKey);
  U0(t);
  const n = B0(t), r = q(() => J0(t, n), [t, n]);
  return at(r), null;
}
const Z0 = { id: "ink", title: "画笔", Component: G0 }, Q0 = pn(() => import("./ReaderMarkdownPanel-BXGFToGg.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), Hu = { id: "markdown", label: "Markdown", short: "MD", Icon: Bf, needsJob: !0 };
function ek() {
  const e = Ue(), t = e.activePanel === Hu.id;
  if (!Js(t)) return null;
  const r = /* @__PURE__ */ h(Jn, { fallback: null, children: /* @__PURE__ */ h(Q0, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? yn(r, e.panelHost) : r;
}
const tk = {
  id: "markdown",
  title: "Markdown",
  Component: ek,
  panels: [Hu]
}, nk = /* @__PURE__ */ new Set(["metadata", "table_of_contents", "reference_entry", "page_number", "header", "footer", "page_header", "page_footer", "aside_text", "formula_number"]), rk = /* @__PURE__ */ new Set(["title", "heading", "doc_title", "paragraph_title"]), Uu = (e) => `${e.subType || ""}`.toLowerCase();
function ju(e, t) {
  const n = `${e.source.text || e.markdown || ""}`.trim(), r = t === "translated" && `${e.translatedBlockText || e.translated.text || ""}`.trim() || n;
  return Ye(e) === "formula" && r ? `$$${jc(r)}$$` : r;
}
function ok(e, t) {
  return e.flatMap((n) => {
    const r = Uu(n);
    if (nk.has(r) || Ye(n) === "figure" && !n.source.text.trim()) return [];
    const o = ju(n, t);
    return o ? [{ ref: n.itemId, page: (t === "translated" ? n.translated : n.source).page, text: o, ...rk.has(r) || n.headingLevel ? { heading: !0 } : {} }] : [];
  });
}
function IP(e) {
  return e.map((t) => ({ ref: t.itemId, page: t.source.page, sub: Uu(t) || (t.headingLevel ? "heading" : t.regionType), text: ju(t, "source") }));
}
function Wu(e, t, n) {
  const r = tt(e, t, n), o = r ? nt(r, 1, 1) : null;
  return r && o ? { page: r.box.page, rect: { x: o.left, y: o.top, w: o.width, h: o.height } } : null;
}
function sk(e, t, n) {
  return e.flatMap((r) => n.some(({ page: s, pane: a, rects: i }) => {
    if (a !== "source" && a !== "translated") return !1;
    const c = Wu(r, t, a);
    return (c == null ? void 0 : c.page) === s && i.some((l) => {
      const u = l.y + l.h / 2;
      return u > c.rect.y && u < c.rect.y + c.rect.h && l.x < c.rect.x + c.rect.w && l.x + l.w > c.rect.x;
    });
  }) ? [r.itemId] : []);
}
function Qs(e, { regions: t, metadata: n, visibleMode: r }) {
  const o = e.pane ?? "source", s = r === "compare" ? o : r, a = Wu(t.find((i) => i.itemId === e.ref), n, s);
  return { ref: e.ref, pane: s, page: (a == null ? void 0 : a.page) ?? e.page, box: (a == null ? void 0 : a.rect) ?? null, quote: s === o ? e.quote : "" };
}
function ak(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const o of e) {
    const s = t(o.id);
    if (s === null || !o.sources.length) continue;
    const a = Qs(o.sources[0], n);
    if (!a.box) continue;
    const i = `${a.pane}:${a.ref}`, c = r.get(i) ?? { key: i, page: a.page, pane: a.pane, box: a.box, ids: [], left: 0 };
    s ? c.ids.push(o.id) : c.ids.splice(c.left, 0, o.id), c.left += s ? 0 : 1, r.set(i, c);
  }
  return [...r.values()];
}
function NP(e, t, n) {
  const r = e.length ? Fs(e).flatMap((o) => o.page ? [{ title: o.title, page: o.page, level: o.level }] : []) : t.flatMap((o) => o.headingLevel ? [{ title: o.source.text.replace(/\s+/g, " ").trim(), page: o.source.page, level: o.headingLevel }] : []);
  return r.flatMap((o, s) => {
    if (o.page > n) return [];
    const a = r.slice(s + 1).find((i) => i.level <= o.level);
    return !a || a.page >= n ? [{ title: o.title, from: o.page, to: (a == null ? void 0 : a.page) ?? Number.MAX_SAFE_INTEGER, level: o.level }] : [];
  }).sort((o, s) => s.level - o.level || s.from - o.from).map(({ title: o, from: s, to: a }) => ({ title: o, from: s, to: a }));
}
function ik({ body: e, inline: t = !1, className: n = "" }) {
  const r = I(null);
  return cu(r, e, { inline: t }), /* @__PURE__ */ h("div", { ref: r, className: `reader-quiz-text ${n}`.trim() });
}
const ck = (e) => e.replace(/[*_`$]/g, "").replace(/\s+/g, " ").trim();
function lk({ questions: e, left: t, onAgain: n }) {
  return /* @__PURE__ */ $(Ne, { children: [
    e.map((r, o) => /* @__PURE__ */ $("div", { className: "reader-margin-stem", "data-left": o < t ? "true" : void 0, children: [
      /* @__PURE__ */ h(ik, { inline: !0, body: r.stem }),
      /* @__PURE__ */ h("span", { className: "reader-margin-quiet", children: o < t ? "还不会" : "会了" })
    ] }, r.id)),
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(J, { className: "reader-margin-word", onClick: n, children: "再做一遍" }) })
  ] });
}
function uk({ dots: e, questions: t, open: n, setOpen: r, onOpen: o }) {
  const s = new Map(t.map((a) => [a.id, a]));
  return e.map((a) => {
    var u;
    const i = `quiz:${a.key}`, c = a.ids.flatMap((d) => s.get(d) ?? []), l = () => {
      r(null), o(a);
    };
    return {
      key: i,
      kind: "quiz",
      page: a.page,
      pane: a.pane,
      y: a.box.y,
      title: ck(((u = c[0]) == null ? void 0 : u.stem) ?? ""),
      meta: a.left ? `${a.ids.length > 1 ? `${a.left} 题` : ""}还不会` : "会了",
      label: `做过 ${a.ids.length} 题${a.left ? `，${a.left} 题还不会` : "，都会了"}`,
      open: n === i,
      toggle: (d) => r(d ? i : null),
      body: () => /* @__PURE__ */ h(lk, { questions: c, left: a.left, onAgain: l }),
      away: l
    };
  });
}
function dk({ marks: e, width: t, height: n }) {
  return e.length ? /* @__PURE__ */ h("div", { className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap(({ rects: r }) => r).map((r, o) => /* @__PURE__ */ h("div", { className: "reader-highlight", style: { left: r.x * t, top: r.y * n, width: r.w * t, height: r.h * n } }, o)) }) : null;
}
const mr = { questions: [], attempts: [] }, To = (e) => (e instanceof Error ? e.message : String(e)) || "浏览器没存成";
function Gt(e, t) {
  const n = (r, o = []) => {
    if (!o.length) return r;
    const s = new Set(o.map(({ id: a }) => a));
    return [...r.filter(({ id: a }) => !s.has(a)), ...o];
  };
  return { questions: n(e.questions, t.questions), attempts: n(e.attempts, t.attempts) };
}
function fk(e, t, n) {
  const [r, o] = N(mr), [s, a] = N("loading"), [i, c] = N(""), l = I(mr), u = I(null), d = I(t);
  d.current = t;
  const f = L(async () => {
    if (!(!e || !t)) {
      a("loading");
      try {
        const S = await e.load(t);
        if (d.current !== t) return;
        o((T) => Gt(S, T)), a("ready"), c("");
      } catch (S) {
        if (d.current !== t) return;
        a("failed"), c(`以前的题没读出来：${To(S)}`);
      }
    }
  }, [e, t]);
  O(() => {
    o(mr), c(""), f();
  }, [f]);
  const m = L(() => {
    if (!e || u.current) return;
    const S = l.current;
    !S.questions.length && !S.attempts.length || (l.current = mr, u.current = e.save(S).then(() => {
      u.current = null, !l.current.questions.length && !l.current.attempts.length && c(""), m();
    }, (T) => {
      u.current = null, l.current = Gt(S, l.current), c(`没存下来：${To(T)}`);
    }));
  }, [e]), k = L((S) => {
    o((T) => Gt(T, S)), l.current = Gt(l.current, S), m();
  }, [m]), b = I(r);
  b.current = r;
  const p = L((S) => {
    const T = new Set(S), M = (R) => ({ questions: R.questions.filter(({ id: E }) => !T.has(E)), attempts: R.attempts.filter(({ questionId: E }) => !T.has(E)) }), A = { questions: b.current.questions.filter(({ id: R }) => T.has(R)), attempts: b.current.attempts.filter(({ questionId: R }) => T.has(R)) };
    if (!e || !A.questions.length) return;
    const P = t;
    l.current = M(l.current), o(M), (async () => {
      try {
        await u.current;
        for (const R of S) await e.remove(R);
      } catch (R) {
        if (d.current !== P) return;
        o((E) => Gt(E, A)), c(`没删成：${To(R)}`);
        return;
      }
      d.current === P && n(S.length > 1 ? ` ${S.length} 道题` : "这道题", async () => {
        await e.save(A), d.current === P && o((R) => Gt(A, R));
      });
    })();
  }, [e, t, n]), w = L(() => {
    s === "failed" && f(), m();
  }, [s, f, m]), y = L((S) => k({ questions: [...S] }), [k]), v = L((S) => k({ attempts: [S] }), [k]), g = q(() => nh(r.attempts), [r.attempts]);
  return q(() => ({ ...r, status: s, records: g, problem: i, retry: w, add: y, record: v, remove: p }), [r, s, g, i, w, y, v, p]);
}
const zi = 12, hk = (e, t, n) => Math.max(t, Math.min(e, n));
function AP({ room: e, page: t, source: n, width: r, height: o }) {
  const s = { left: Math.max(e.left, e.right - r), top: Math.max(e.top, e.bottom - o) };
  if (!t) return s;
  const a = hk(n ? (n.top + n.bottom) / 2 - o / 2 : t.top, e.top, s.top), i = t.right + zi;
  if (i + r <= e.right) return { left: i, top: a };
  const c = t.left - zi - r;
  return c >= e.left ? { left: c, top: a } : s;
}
function mk({ room: e, source: t, card: n }) {
  const o = !n || n.left >= t.right || n.right <= t.left ? e.bottom : Math.max(e.top, Math.min(e.bottom, n.top - 8));
  if (t.top >= e.top && t.bottom <= o) return 0;
  const s = Math.max(0, o - e.top - (t.bottom - t.top));
  return t.top - (e.top + Math.min(s / 2, 120));
}
const pk = /[\p{L}\p{N}]/u;
function qu(e) {
  const t = [];
  let n = 0;
  for (const r of e) {
    const o = n + r.length;
    for (const s of r.normalize("NFKC").toLowerCase()) pk.test(s) && t.push({ char: s, start: n, end: o });
    n = o;
  }
  return t;
}
function gk(e) {
  const t = { text: "", at: [] }, n = e.ownerDocument.createTreeWalker(
    e,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  for (let r = n.nextNode(); r; r = n.nextNode())
    for (const { char: o, start: s, end: a } of qu(r.data)) {
      for (let i = 0; i < o.length; i += 1) t.at.push({ node: r, start: s, end: a });
      t.text += o;
    }
  return t;
}
function yk(e) {
  return e.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/).map((t) => qu(t).map(({ char: n }) => n).join("")).filter(Boolean);
}
const pr = 12;
function Eo(e, t, n) {
  const r = e.indexOf(t, n);
  if (r >= 0) return [r, r + t.length];
  if (t.length < pr * 2) return null;
  const o = e.indexOf(t.slice(0, pr), n);
  if (o < 0) return null;
  const s = e.indexOf(t.slice(-pr), o);
  return s >= 0 && s - o < t.length * 1.5 ? [o, s + pr] : null;
}
function bk(e, t, n = () => !0) {
  const r = yk(t);
  if (r.join("").length < 4) return null;
  const { text: o, at: s } = gk(e), [a, ...i] = r;
  for (let c = 0, l = Eo(o, a, c); l; c = l[0] + 1, l = Eo(o, a, c)) {
    let u = l[1];
    for (const f of i) {
      const m = Eo(o, f, u);
      m && m[0] - u < 160 && (u = m[1]);
    }
    const d = e.ownerDocument.createRange();
    if (d.setStart(s[l[0]].node, s[l[0]].start), d.setEnd(s[u - 1].node, s[u - 1].end), n(d)) return d;
  }
  return null;
}
const Hi = 30, wk = 120, Ku = (e) => {
  var t;
  return ((t = e.shellEl) == null ? void 0 : t.closest(".reader-stage")) ?? e.shellEl;
};
function vk(e) {
  var r;
  const t = e.getBoundingClientRect(), n = (r = e.querySelector(".reader-ruler")) == null ? void 0 : r.getBoundingClientRect();
  return { left: t.left + 12, top: t.top + 60, right: n != null && n.width ? n.left - 12 : t.right - 12, bottom: t.bottom - 60 };
}
function Vu(e, t) {
  var r;
  const n = Ku(e);
  return n != null && n.querySelector(":scope > .reader-book") ? n.querySelector(`.reader-book ${Ft(t.page)}`) : ((r = e.shellEl) == null ? void 0 : r.querySelector(Ft(t.page, t.pane))) ?? null;
}
const Ui = (e, t, n) => {
  const r = { left: t.left + n.x * t.width, top: t.top + n.y * t.height, right: t.left + (n.x + n.w) * t.width, bottom: t.top + (n.y + n.h) * t.height }, o = Ht(e);
  return o ? o.project(r) : r;
};
function ji(e, t, n = []) {
  const r = t && Vu(e, t), o = r && Ut(r), s = o && Ui(r, o, { x: 0, y: 0, w: 1, h: 1 });
  if (!s) return null;
  const a = (n.length ? n : t.box ? [t.box] : []).flatMap((i) => Ui(r, o, i) ?? []);
  return {
    page: s,
    source: a.length ? { left: Math.min(...a.map((i) => i.left)), top: Math.min(...a.map((i) => i.top)), right: Math.max(...a.map((i) => i.right)), bottom: Math.max(...a.map((i) => i.bottom)) } : null
  };
}
function kk(e, t) {
  const n = [".reader-layout-page", ".reader-html-page", ".textLayer"].map((i) => e.querySelector(i)).find((i) => {
    var c;
    return (c = i == null ? void 0 : i.textContent) == null ? void 0 : c.trim();
  }), r = n && Ut(e);
  if (!r) return null;
  const o = (i) => {
    var c;
    return ((c = Iu(Pu(i), [r])[0]) == null ? void 0 : c.rects) ?? [];
  }, s = t.box, a = bk(n, t.quote, (i) => {
    const c = o(i)[0];
    return !s || !!(c && c.y + c.h > s.y - 0.01 && c.y < s.y + s.h + 0.01);
  });
  return a ? o(a) : [];
}
function Sk(e) {
  const t = I(e);
  t.current = e;
  const [n, r] = N([]), o = I(0), s = L(() => {
    o.current += 1, r((i) => i.length ? [] : i);
  }, []), a = L(async (i, c) => {
    o.current += 1;
    const l = o.current, u = i.sources.map((k) => Qs(k, t.current)), [d] = u;
    if (!d) return;
    ji(t.current, d) || t.current.goToPage(d.page, d.pane, "复习");
    const f = (k) => {
      var v, g, S;
      const { shellEl: b } = t.current, p = Ku(t.current), w = (v = ji(t.current, d, k)) == null ? void 0 : v.source;
      if (!b || !p || !w || p.querySelector(":scope > .reader-book")) return;
      const y = mk({ room: vk(p), source: w, card: ((g = c()) == null ? void 0 : g.getBoundingClientRect()) ?? null });
      y && ((S = b.scrollTo) == null || S.call(b, { top: b.scrollTop + y, behavior: "smooth" }));
    }, m = u.map(() => null);
    for (let k = 0; k <= Hi; k += 1) {
      const b = k === Hi;
      if (u.forEach((p, w) => {
        if (m[w]) return;
        const y = Vu(t.current, p), v = p.quote && y ? kk(y, p) : p.quote ? null : [];
        if (v === null && !b) return;
        const g = v != null && v.length ? v : p.box ? [p.box] : [], S = y != null && y.closest(".reader-book") ? y.getAttribute(Ce) : p.pane;
        m[w] = { page: p.page, pane: S, rects: g }, w === 0 && requestAnimationFrame(() => {
          o.current === l && f(g);
        });
      }), r(m.filter((p) => !!(p != null && p.rects.length))), m.every(Boolean) || (k === 0 && f([]), await new Promise((p) => setTimeout(p, wk)), o.current !== l)) return;
    }
  }, []);
  return O(() => () => {
    o.current += 1;
  }, []), q(() => ({ marks: n, show: a, clear: s }), [n, a, s]);
}
const Tk = pn(() => import("./QuizCard-B2BCX5cz.js")), Ek = pn(() => import("./QuizReview-CB2OX-pz.js")), Mk = "(max-width: 899px)";
function xk() {
  try {
    const e = Qe();
    return { ask: e.ask ?? null, learning: e.learning === void 0 ? oh() : e.learning };
  } catch {
    return { ask: null, learning: null };
  }
}
function Rk() {
  const e = Ue(), { documentId: t, resetKey: n, regions: r, metadata: o, visibleMode: s, closePanel: a } = e, { offerUndo: i, top: c, margin: l } = Xt(), u = q(xk, []), d = fk(u.learning, t, i), f = Sk(e), [m, k] = N(null), b = I(0);
  O(() => k(null), [n]);
  const p = L((D) => {
    b.current += 1, k({ ...D, serial: b.current });
  }, []), w = L(() => k(null), []), y = L((D) => {
    const C = Dt(), U = C ? Zr() : [], K = D.target.closest(`[${$e}]`), Y = K && Ut(K), te = (C == null ? void 0 : C.pane) ?? ((Y == null ? void 0 : Y.pane) === "translated" ? "translated" : "source");
    let oe = C ? sk(r, o, U) : [];
    if (!oe.length && Y) {
      const Q = Gr(r, o, te, Y.page, { x: (D.clientX - Y.left) / Y.width, y: (D.clientY - Y.top) / Y.height });
      oe = Q ? [Q.itemId] : [];
    }
    return rh(ok(r, te), oe, { pane: te, selection: C == null ? void 0 : C.text });
  }, [r, o]), { questions: v, records: g, status: S } = d, T = !!u.learning, M = L((D) => {
    if (!T || !D.target.closest(`[${$e}]`)) return [];
    const C = r.length ? y(D) : null, U = new Set(C == null ? void 0 : C.focus), K = v.filter((oe) => oe.focus.some((Q) => U.has(Q))), Y = [...K.filter(({ id: oe }) => {
      var Q;
      return ((Q = g.get(oe)) == null ? void 0 : Q.last) !== "right";
    }), ...K.filter(({ id: oe }) => {
      var Q;
      return ((Q = g.get(oe)) == null ? void 0 : Q.last) === "right";
    })].map(({ id: oe }) => oe), te = t ? r.length ? C ? S === "loading" ? "题库还没读好，等一下" : !Y.length && !u.ask ? "这里没有接上 AI，出不了题" : "" : "这里没有认出来的字，出不了题" : "这本书没有识别出段落，出不了题" : "这本书不在书库里，题没有地方存";
    return [{
      key: "quiz",
      label: "考考我",
      inSelectionBar: "考考我",
      icon: zf,
      disabled: te || void 0,
      onSelect: () => {
        var Q, ue;
        if (!C) return;
        const oe = C.blocks.find((me) => me.ref === C.focus[0]);
        (ue = (Q = globalThis.getSelection) == null ? void 0 : Q.call(globalThis)) == null || ue.removeAllRanges(), p({ kind: "ask", ids: Y, material: C, spot: oe ? Qs({ ref: oe.ref, page: oe.page, quote: "", pane: C.pane }, { regions: r, metadata: o, visibleMode: s }) : null });
      }
    }];
  }, [T, t, r, o, s, y, v, g, S, u, p]), A = q(() => ak(v, (D) => {
    const C = g.get(D);
    return C ? C.last === "right" : null;
  }, { regions: r, metadata: o, visibleMode: s }), [v, g, r, o, s]), P = L((D) => p({ kind: "review", ids: D.ids, material: null, spot: null }), [p]), R = q(() => uk({ dots: A, questions: v, open: l.open, setOpen: l.setOpen, onOpen: P }), [A, v, l, P]), { marks: E } = f, x = q(() => ({
    menuItems: M,
    margin: R,
    ...E.length ? {
      pageLayer: ({ page: D, pane: C, width: U, height: K, active: Y }) => Y ? /* @__PURE__ */ h(dk, { marks: E.filter((te) => te.page === D && te.pane === C), width: U, height: K }) : null
    } : {},
    ...E.length ? {
      book: { paint: (D, C) => E.filter((U) => U.page === D && U.pane === C).map(({ rects: U }, K) => ({ kind: "highlight", id: `quiz-${K}`, rects: U })) }
    } : {}
  }), [M, E, R]);
  at(x);
  const _ = L((D) => {
    var C;
    (C = globalThis.matchMedia) != null && C.call(globalThis, Mk).matches && a(), p({ kind: "review", ids: D, material: null, spot: null });
  }, [p, a]);
  return /* @__PURE__ */ $(Jn, { fallback: null, children: [
    m ? /* @__PURE__ */ h(Tk, { session: m, book: d, port: u.ask, source: f, onClose: w }, m.serial) : null,
    c.host && T && t ? yn(/* @__PURE__ */ h(Ek, { book: d, onStart: _, onTaken: c.setTaken }), c.host) : null
  ] });
}
const Pk = { id: "quiz", title: "考考我", Component: Rk }, Ik = "(max-width: 899px)", Wi = () => {
  var e;
  return !!((e = globalThis.matchMedia) != null && e.call(globalThis, Ik).matches);
};
function Nk() {
  const { visibleMode: e, setWorkspace: t, goToPage: n } = Ue();
  return L((r, o, s = "批注") => {
    o && e !== "compare" && e !== o && t(o), n(r, o, s);
  }, [e, t, n]);
}
const Mo = "零一二三四五六七八九";
function Ak(e) {
  const t = /^([一二三四五六七八九])?(十)?([一二三四五六七八九])?$/u.exec(e);
  if (!t || !e) return "";
  const [, n, r, o] = t;
  return r ? String((n ? Mo.indexOf(n) : 1) * 10 + (o ? Mo.indexOf(o) : 0)) : n && !o ? String(Mo.indexOf(n)) : "";
}
const _k = [
  /^第\s*([\d一二三四五六七八九十]+)\s*[章节篇讲部回课编]\s*[:：.、]?\s*/u,
  /^(?:chapter|part|section|lecture|unit)\s+(\d{1,3}|[IVX]{1,5}|[A-Z])(?![\w-])[:.]?\s*/iu,
  /^(?:附录|appendix)\s*([A-Z\d]{1,2})(?![\w-])[:：.、]?\s*/iu,
  /^([一二三四五六七八九十]+)\s*[、.．]\s*/u,
  /^([IVX]{1,5})\.\s+/u,
  /^(\d{1,3})(?:[.．、:：]\s*(?!\d)|\s+)/u
];
function Lk(e) {
  const t = e.trim();
  for (const n of _k) {
    const r = n.exec(t);
    if (!r) continue;
    const o = r[1], s = /^[一二三四五六七八九十]/u.test(o) ? Ak(o) : o.toUpperCase();
    if (s) return { number: s, name: t.slice(r[0].length).trim() };
  }
  return { number: "", name: t };
}
function Xu(e, t = []) {
  for (const n of e)
    t.push(n), Xu(n.children, t);
  return t;
}
const $k = 24, Pn = 28, qi = 15;
function Yu(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
const Ki = (e) => e.replace(/^[\d.\s]+/u, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
function Vi(e, t) {
  const n = Ki(e.title);
  if (!n || e.page === null) return e.title;
  const r = e.page, o = t.find((s) => {
    if (Math.abs(s.page - r) > 1) return !1;
    const a = Ki(s.original ?? s.text);
    return a === n || Math.min(a.length, n.length) >= 16 && (a.startsWith(n) || n.startsWith(a));
  });
  return (o == null ? void 0 : o.text) ?? e.title;
}
function Ck(e) {
  if (!(e.length > 2 && e[0].level === 1 && e.slice(1).every((a) => a.level > 1))) return { entries: e, depth: (a) => e[a].level > 1 ? 2 : 1 };
  const n = e.slice(1), r = n.map((a) => !!Lk(a.text).number), o = r.indexOf(!0), s = r.lastIndexOf(!0);
  return {
    entries: n,
    depth: (a) => /^\d+[.．]\d/u.test(n[a].text) || !r[a] && a > o && a < s && o >= 0 ? 2 : 1
  };
}
function Ok(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((a) => ({
      id: a.id,
      title: Vi(a, t),
      page: a.page,
      depth: 1,
      children: Xu(a.children).map((i) => ({ id: i.id, title: Vi(i, t), page: i.page, depth: i.level - a.level + 1 }))
    }));
  const n = [], { entries: r, depth: o } = Ck(t);
  return r.forEach((s, a) => {
    const i = { id: s.itemId, title: s.text, page: s.page, itemId: s.itemId }, c = n[n.length - 1];
    o(a) > 1 && c ? c.children.push({ ...i, depth: 2 }) : n.push({ ...i, depth: 1, children: [] });
  }), n;
}
function to(e, t) {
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
function Dk(e, t) {
  const n = Yu(e) > $k, r = Math.max(1, Math.ceil(e.length / Pn)), o = [];
  if (e.forEach((i, c) => {
    const l = i.id === t.chapterId;
    if (!(c % r !== 0 && !l) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : l ? "chapter" : "" }), !(n && !l)))
      for (const u of i.children)
        u.depth > 2 && !l || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= Pn) return o;
  const s = Math.max(0, o.findIndex((i) => i.state === "current")), a = Math.min(Math.max(0, s - Math.floor(Pn / 2)), o.length - Pn);
  return o.slice(a, a + Pn);
}
function Fk(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const s = o.title.toLowerCase().includes(n), a = o.children.filter((i) => i.title.toLowerCase().includes(n));
    s ? r.push(o) : a.length && r.push({ ...o, children: a });
  }
  return r;
}
function Bk(e, t) {
  const n = to(e, t);
  return e.flatMap((r) => {
    const o = r.id === n.chapterId;
    if (!o) return [{ node: r, section: !1, open: o, current: !1 }];
    const s = r.children.filter(({ depth: i }) => i <= 2);
    let a = r.id;
    for (const i of r.children)
      if (i.depth <= 2 && (a = i.id), i.id === n.nodeId) break;
    return n.nodeId === r.id && (a = r.id), [
      { node: r, section: !1, open: o, current: a === r.id },
      ...s.map((i) => ({ node: i, section: !0, open: !1, current: i.id === a }))
    ];
  });
}
function zk(e) {
  const t = /^(\d{1,3}(?:[.．]\d{1,3})*)[.．、]?\s+(?=\S)/u.exec(e);
  return t ? /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ h("span", { className: "reader-toc-line-number", children: t[1] }),
    /* @__PURE__ */ h("span", { children: e.slice(t[0].length) })
  ] }) : e;
}
function Hk({ chapters: e, page: t, onJump: n, onUnpin: r }) {
  var i;
  const o = q(() => Bk(e, t), [e, t]), s = (i = o.find((c) => c.current)) == null ? void 0 : i.node.id, a = I(null);
  return O(() => {
    const c = a.current, l = c == null ? void 0 : c.querySelector('[aria-current="location"]');
    if (!c || !l) return;
    const u = l.offsetTop - c.offsetTop;
    (u < c.scrollTop || u + l.offsetHeight > c.scrollTop + c.clientHeight) && (c.scrollTop = u - c.clientHeight / 3);
  }, [s]), /* @__PURE__ */ $("nav", { className: "reader-toc-dock", "aria-label": "目录", children: [
    /* @__PURE__ */ $("div", { className: "reader-toc-dock-head", children: [
      /* @__PURE__ */ h("span", { children: "目录" }),
      /* @__PURE__ */ h(J, { className: "reader-side-pin", "aria-label": "取消固定", title: "取消固定", "aria-pressed": !0, onClick: r, children: /* @__PURE__ */ h(jr, { ...we, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-toc-dock-list", ref: a, children: o.map(({ node: c, section: l, open: u, current: d }) => /* @__PURE__ */ $(
      J,
      {
        className: "reader-toc-line",
        "data-reader-peek": "",
        "data-section": l ? "true" : void 0,
        "data-open": u ? "true" : void 0,
        "aria-current": d ? "location" : void 0,
        disabled: !c.itemId && c.page === null,
        title: c.page === null ? "这条书签没有指到页" : void 0,
        onClick: () => n(c),
        children: [
          /* @__PURE__ */ h("span", { className: "reader-toc-line-title", children: zk(c.title) }),
          c.page !== null ? /* @__PURE__ */ h("span", { className: "reader-toc-line-page", children: c.page }) : null
        ]
      },
      c.id
    )) })
  ] });
}
const Uk = [];
function Ju(e) {
  var n;
  const t = ((n = et()) == null ? void 0 : n.regions) ?? Uk;
  return q(() => Ok(e, yg(t)), [e, t]);
}
function Xi({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: s }) {
  var P;
  const a = ((P = bn()) == null ? void 0 : P.currentPage) ?? 1, i = Ju(e), c = q(() => to(i, a), [i, a]), l = q(() => Dk(i, c), [i, c]), u = Yu(i), [d, f] = N(""), m = q(() => Fk(i, d), [i, d]), [k, b] = N(() => /* @__PURE__ */ new Set()), p = I(null), w = I(!1), y = () => {
    c.chapterId && !k.has(c.chapterId) && b((R) => new Set(R).add(c.chapterId)), w.current = !0;
  };
  if (O(() => {
    r && !o && y();
  }, [r, o]), Ae(() => {
    var R, E, x;
    w.current && (w.current = !1, (x = (E = (R = p.current) == null ? void 0 : R.querySelector('[aria-current="location"]')) == null ? void 0 : E.scrollIntoView) == null || x.call(E, { block: "center" }));
  }), !i.length) return null;
  const v = (R) => b((E) => {
    const x = new Set(E);
    return x.has(R) ? x.delete(R) : x.add(R), x;
  }), g = (R, E) => {
    b((x) => x.has(E) ? x : new Set(x).add(E)), R.itemId ? n(R.itemId) : R.page !== null && t(R.page);
  }, S = !!d.trim(), T = (R, E) => /* @__PURE__ */ $(
    J,
    {
      className: "reader-toc-entry",
      "data-reader-peek": "",
      "data-depth": Math.min(R.depth, 3),
      "aria-current": R.id === c.nodeId ? "location" : void 0,
      disabled: !R.itemId && R.page === null,
      title: R.page === null ? "这条书签没有指到页" : `${R.title}（第 ${R.page} 页）`,
      onClick: () => g(R, E),
      children: [
        /* @__PURE__ */ h("span", { className: "reader-toc-title", children: R.title }),
        R.page !== null ? /* @__PURE__ */ $("span", { className: "reader-toc-page", children: [
          "p.",
          R.page
        ] }) : null
      ]
    }
  ), M = r ? "取消固定" : "固定在左边", A = /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ $("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ h(J, { className: "reader-side-pin", "aria-label": M, title: M, "aria-pressed": r, onClick: () => s == null ? void 0 : s(!r), children: r ? /* @__PURE__ */ h(jr, { ...we, "aria-hidden": !0 }) : /* @__PURE__ */ h(Zc, { ...we, "aria-hidden": !0 }) })
    ] }),
    u > qi ? /* @__PURE__ */ $("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(Qc, { ...we, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        er,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: d,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (R) => f(R.target.value),
          onKeyDown: (R) => {
            R.stopPropagation(), R.key === "Escape" && (d ? f("") : (R.currentTarget.blur(), r && (s == null || s(!1))));
          }
        }
      ),
      d ? /* @__PURE__ */ h(J, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => f(""), children: /* @__PURE__ */ h(mt, { ...Wr, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: p, children: m.length ? m.map((R) => {
      const E = S || k.has(R.id);
      return /* @__PURE__ */ $("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ $("div", { className: "reader-toc-chapter-row", children: [
          R.children.length ? /* @__PURE__ */ h(
            J,
            {
              className: "reader-toc-caret",
              "aria-expanded": E,
              "aria-label": `${E ? "收起" : "展开"}「${R.title}」`,
              onClick: () => v(R.id),
              children: E ? /* @__PURE__ */ h(zo, { ...Rr, "aria-hidden": !0 }) : /* @__PURE__ */ h(Hf, { ...Rr, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          T(R, R.id)
        ] }),
        E ? R.children.map((x) => /* @__PURE__ */ h("div", { children: T(x, R.id) }, x.id)) : null
      ] }, R.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h(Hk, { chapters: i, page: a, onJump: (R) => g(R, R.id), onUnpin: () => s == null ? void 0 : s(!1) }) : /* @__PURE__ */ $(
    "nav",
    {
      className: "reader-toc",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : y,
      onKeyDown: (R) => {
        r && R.key === "Escape" && (s == null || s(!1));
      },
      onFocus: (R) => {
        !r && !R.currentTarget.contains(R.relatedTarget) && y();
      },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${u} 条（移上去或按 Tab 展开）`, children: l.map((R) => /* @__PURE__ */ h("span", { className: "reader-toc-bar", "data-kind": R.kind, "data-state": R.state || void 0, "aria-hidden": !0 }, R.id)) }),
        /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": u <= qi ? "true" : void 0, children: A })
      ]
    }
  );
}
const jk = 0.06, Wk = 600, qk = 34;
function Kk(e, t, n, r = !1) {
  return r ? t > 0 && e < n + qk : t > 0 && e + t * jk < n;
}
function Vk(e, t, n = !1) {
  return Gu(e, t, n).tight;
}
function Gu(e, t, n = !1) {
  const [r, o] = N(!1), [s, a] = N(0), i = I(0);
  return Ae(() => {
    const c = e.current, l = c == null ? void 0 : c.parentElement;
    if (!c || !l) return;
    const u = () => {
      const f = l.getBoundingClientRect();
      if (c.hasAttribute("data-tight") || (i.current = f.right - c.getBoundingClientRect().left), l.querySelector(":scope > .reader-book")) {
        o(f.width <= Wk), a(0);
        return;
      }
      const m = [...l.querySelectorAll(Kr())].slice(-3).map((b) => b.getBoundingClientRect()), k = Math.max(...m.map((b) => b.right));
      m.length && (o(Kk(f.right - k, m[0].width, i.current, n)), a(Math.max(0, Math.floor(f.right - k))));
    };
    if (u(), typeof ResizeObserver > "u") return;
    const d = new ResizeObserver(u);
    d.observe(l);
    for (const f of l.querySelectorAll(`.${Ls}, .${pt}`)) d.observe(f);
    return () => d.disconnect();
  }, [e, t, n]), { tight: r, gutter: s };
}
function Xk(e, t, n) {
  const r = e.map((s) => ({
    key: s.key,
    kind: s.body ? "note" : "highlight",
    page: s.page,
    pane: s.pane,
    y: s.y,
    title: s.body ? n(s.body) : s.quote,
    important: s.important,
    annotation: s
  })), o = t.map(({ key: s, page: a, pane: i, y: c, title: l }) => ({ key: s, kind: "ask", page: a, pane: i, y: c, title: l, important: !1, annotation: null }));
  return [...r, ...o].sort((s, a) => s.page - a.page || s.y - a.y);
}
const us = (e, t, n) => Math.min(n, Math.max(t, e));
function ds(e, t, n) {
  return n > 0 ? us((e - 1 + us(t, 0, 1)) / n, 0, 1) : 0;
}
const Pt = 7, Yk = 4, Zu = ({ page: e, y: t }, n, r) => Math.min(r - 1, Math.floor(ds(e, t, n) * r));
function Jk(e, t, n) {
  const r = Math.floor(n / Pt);
  if (r < 1 || t < 1) return [];
  const o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set();
  for (const i of e) {
    const c = Zu(i, t, r);
    o.set(c, (o.get(c) ?? 0) + 1), i.important && s.add(c);
  }
  const a = Math.max(Yk, ...o.values());
  return [...o].sort(([i], [c]) => i - c).map(([i, c]) => ({ row: i, weight: c / a, important: s.has(i) }));
}
const fs = 20;
function Gk(e, t, n) {
  const r = Math.floor(n / Pt);
  if (r < 1 || t < 1) return [];
  const o = [];
  for (const s of e) {
    if (!s.important) continue;
    const a = Zu(s, t, r), i = o[o.length - 1];
    i && (a - i.row) * Pt < fs ? i.more += 1 : o.push({ entry: s, row: a, more: 0 });
  }
  return o;
}
function Zk(e, t, n) {
  const r = n > 0 ? Pt / n : 0, o = (s) => us(Math.floor(s * t) + 1, 1, Math.max(1, t));
  return { from: o(e - r), to: o(e + r) };
}
const Qk = 5, Yi = { note: 0, ask: 1, highlight: 2 };
function eS(e, { from: t, to: n }) {
  const r = e.filter(({ page: s }) => s >= t && s <= n), o = new Set(r.map((s, a) => ({ entry: s, index: a })).sort((s, a) => Number(a.entry.important) - Number(s.entry.important) || Yi[s.entry.kind] - Yi[a.entry.kind] || s.index - a.index).slice(0, Qk).map(({ entry: s }) => s));
  return { shown: r.filter((s) => o.has(s)), more: r.length - o.size };
}
function tS(e, t, n) {
  const r = e.map((o) => o.page).filter((o) => n > 0 ? o > t : o < t);
  return r.length ? n > 0 ? Math.min(...r) : Math.max(...r) : null;
}
function nS(e, t, n) {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean), o = new Set(Sw(e.flatMap(({ annotation: s }) => s ?? []), "all", n));
  return e.filter(({ kind: s, title: a, important: i, annotation: c }) => (t === "important" ? !i : t !== "all" && t !== s) ? !1 : c ? o.has(c) : r.every((l) => a.toLowerCase().includes(l)));
}
function rS(e, t) {
  const { nodeId: n } = to(e, t);
  if (!n) return "";
  for (const r of e) {
    if (r.id === n) return r.title;
    const o = r.children.find(({ id: s }) => s === n);
    if (o) return o.title;
  }
  return "";
}
function oS(e, t) {
  var o;
  const n = [], r = /* @__PURE__ */ new Map();
  for (const s of e) {
    r.has(s.page) || r.set(s.page, to(t, s.page).chapterId);
    const a = r.get(s.page) ?? "", i = n[n.length - 1];
    (i == null ? void 0 : i.id) === a ? i.entries.push(s) : n.push({ id: a, title: ((o = t.find((c) => c.id === a)) == null ? void 0 : o.title) ?? "", entries: [s] });
  }
  return n;
}
async function sS(e) {
  var n, r;
  try {
    if ((r = (n = globalThis.navigator) == null ? void 0 : n.clipboard) != null && r.writeText)
      return await globalThis.navigator.clipboard.writeText(e), !0;
  } catch {
  }
  const t = document.createElement("textarea");
  t.value = e, t.style.cssText = "position:fixed;top:0;left:-9999px", document.body.append(t), t.select();
  try {
    return document.execCommand("copy");
  } catch {
    return !1;
  } finally {
    t.remove();
  }
}
const aS = { note: "批注", highlight: "高亮", ask: "问过" };
function hs({ kind: e, title: t, page: n, important: r = !1, onOpen: o, children: s }) {
  return /* @__PURE__ */ $("div", { className: "reader-ruler-row", "data-page": n, children: [
    /* @__PURE__ */ $(J, { className: "reader-ruler-entry", title: t, "aria-label": `${e ? `${aS[e]}：` : ""}${t}，第 ${n} 页${r ? "，重点" : ""}`, onClick: o, children: [
      e ? /* @__PURE__ */ h("span", { className: "reader-ruler-mark", "data-kind": e, "aria-hidden": !0 }) : null,
      /* @__PURE__ */ h("span", { className: "reader-ruler-title", children: t }),
      r ? /* @__PURE__ */ h(Gn, { ...Wr, className: "reader-ruler-flag", "aria-hidden": !0 }) : null,
      /* @__PURE__ */ h("span", { className: "reader-ruler-page", children: n })
    ] }),
    s
  ] });
}
const iS = [
  { value: "all", label: "全部" },
  { value: "important", label: "重点" },
  { value: "note", label: "批注" },
  { value: "highlight", label: "高亮" },
  { value: "ask", label: "问过" },
  { value: "copied", label: "最近复制" }
];
function cS({ text: e }) {
  const [t, n] = N(!1);
  return O(() => {
    if (!t) return;
    const r = setTimeout(() => n(!1), 1200);
    return () => clearTimeout(r);
  }, [t]), /* @__PURE__ */ h(J, { className: "reader-ruler-copy", "aria-label": t ? "已复制" : "再复制一次", title: t ? "已复制" : "再复制一次", onClick: () => void sS(e).then(n), children: t ? /* @__PURE__ */ h(zn, { ...we, "aria-hidden": !0 }) : /* @__PURE__ */ h(zr, { ...we, "aria-hidden": !0 }) });
}
function lS({ found: e, copies: t, chapters: n, from: r, query: o, onQuery: s, filter: a, onFilter: i, onOpen: c, onOpenCopy: l, onClose: u }) {
  const d = I(null), f = a === "copied", m = q(() => oS(e, n), [e, n]), k = q(() => {
    const w = o.toLowerCase().split(/\s+/).filter(Boolean);
    return t.filter(({ text: y }) => w.every((v) => y.toLowerCase().includes(v)));
  }, [t, o]), b = f ? k.length : e.length, p = !o.trim() && a === "all";
  return Ae(() => {
    const w = d.current;
    if (!w) return;
    const y = p ? [...w.querySelectorAll("[data-page]")].find((v) => Number(v.dataset.page) >= r) : null;
    w.scrollTop = y ? y.offsetTop - w.offsetTop - 28 : 0;
  }, [p, a, r]), /* @__PURE__ */ $("div", { className: "reader-ruler-card reader-ruler-finder", role: "dialog", "aria-label": "找笔记", children: [
    /* @__PURE__ */ $("div", { className: "reader-ruler-search", children: [
      /* @__PURE__ */ h(
        er,
        {
          autoFocus: !0,
          size: "sm",
          className: "reader-ruler-input",
          value: o,
          placeholder: "找笔记",
          "aria-label": "找笔记",
          onChange: (w) => s(w.target.value),
          onKeyDown: (w) => {
            w.stopPropagation(), w.key === "Escape" && u();
          }
        }
      ),
      /* @__PURE__ */ $("span", { className: "reader-ruler-page", children: [
        b,
        " 处"
      ] })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-ruler-filters", role: "group", "aria-label": "看哪一种", children: iS.map(({ value: w, label: y }) => /* @__PURE__ */ h(J, { className: "reader-ruler-filter", "aria-pressed": a === w, onClick: () => i(w), children: y }, w)) }),
    /* @__PURE__ */ $("div", { className: "reader-ruler-list", ref: d, children: [
      f ? k.map((w) => /* @__PURE__ */ h(hs, { title: w.text.replace(/\s+/g, " "), page: w.page, onOpen: () => l(w), children: /* @__PURE__ */ h(cS, { text: w.text }) }, `${w.page}:${w.text}`)) : m.map((w) => /* @__PURE__ */ $("section", { children: [
        w.title ? /* @__PURE__ */ h("h3", { className: "reader-ruler-chapter", children: w.title }) : null,
        w.entries.map((y) => /* @__PURE__ */ h(hs, { kind: y.kind, title: y.title, page: y.page, important: y.important && a !== "important", onOpen: () => c(y) }, y.key))
      ] }, `${w.id}:${w.entries[0].key}`)),
      b ? null : /* @__PURE__ */ h("p", { className: "reader-ruler-none", children: o.trim() ? "没有对得上的。" : f ? "从书上复制过的会留在这里，只存在这台电脑上。" : "还没有。" })
    ] })
  ] });
}
function uS({ entries: e, spot: t, at: n, chapters: r, onOpen: o, onFind: s, pinned: a = !1, onPin: i }) {
  var f;
  const { shown: c, more: l } = eS(e, t), u = t.from === t.to ? `第 ${t.from} 页` : `第 ${t.from}–${t.to} 页`, d = rS(r, ((f = c[0]) == null ? void 0 : f.page) ?? t.from);
  return /* @__PURE__ */ $("div", { className: "reader-ruler-card", style: { "--at": n }, role: "group", "aria-label": `${u}的笔记`, children: [
    /* @__PURE__ */ $("div", { className: "reader-ruler-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-ruler-section", children: d || u }),
      d ? /* @__PURE__ */ h("span", { className: "reader-ruler-page", children: u }) : null,
      i ? /* @__PURE__ */ h(J, { className: "reader-side-pin", "aria-label": a ? "取消固定" : "固定在右边", title: a ? "取消固定" : "固定在右边", "aria-pressed": a, onClick: i, children: a ? /* @__PURE__ */ h(jr, { ...we, "aria-hidden": !0 }) : /* @__PURE__ */ h(Zc, { ...we, "aria-hidden": !0 }) }) : null
    ] }),
    c.map((m) => /* @__PURE__ */ h(hs, { kind: m.kind, title: m.title, page: m.page, important: m.important, onOpen: () => o(m) }, m.key)),
    /* @__PURE__ */ $("div", { className: "reader-ruler-foot", children: [
      /* @__PURE__ */ h("span", { children: l ? `这几页还有 ${l} 条` : c.length ? "" : "这里没记过" }),
      /* @__PURE__ */ h(J, { className: "reader-ruler-find", onClick: s, children: "找笔记" })
    ] })
  ] });
}
function dS(e) {
  const [t, n] = N(() => Yo(e));
  return O(() => (n(Yo(e)), Hg((r) => n(zg(e, r)))), [e]), t;
}
const fS = 80, hS = 220, gr = { short: 4, long: 17, tightShort: 3, tightLong: 8 };
function mS() {
  const [e, t] = N(null), [n, r] = N(0);
  return Ae(() => {
    if (!e) return;
    const o = () => r(e.clientHeight);
    if (o(), typeof ResizeObserver > "u") return;
    const s = new ResizeObserver(o);
    return s.observe(e), () => s.disconnect();
  }, [e]), [t, n];
}
function pS() {
  var r;
  const { shellEl: e } = Ue(), t = ((r = bn()) == null ? void 0 : r.numPages) ?? 0, n = e == null ? void 0 : e.closest(".reader-stage");
  return n && t > 0 ? yn(/* @__PURE__ */ h(gS, { shell: e, pageCount: t }), n) : null;
}
function gS({ shell: e, pageCount: t }) {
  var fe;
  const { resetKey: n, bookmarks: r, notesPin: o } = Ue(), s = et(), a = ((fe = bn()) == null ? void 0 : fe.currentPage) ?? 1, { annotations: i, point: c, margin: l } = Xt(), u = rr(), d = Ju(r), f = dS(n), m = Nk(), k = q(
    () => Xk(i, u.flatMap(({ contribution: B }) => B.margin ?? []).filter(({ kind: B }) => B === "ask"), (B) => qs(B, 80)),
    [i, u]
  ), [b, p] = N(null), [w, y] = N(""), [v, g] = N("all"), S = (b == null ? void 0 : b.kind) === "find", T = q(() => S ? nS(k, v, w) : k, [S, k, v, w]), M = S && v !== "copied" && (v !== "all" || !!w.trim()), A = I(null), [P, R] = mS(), { tight: E, gutter: x } = Gu(A, [s == null ? void 0 : s.userZoom, s == null ? void 0 : s.spread, s == null ? void 0 : s.mountSource, s == null ? void 0 : s.mountTranslated, s == null ? void 0 : s.shellWidth].join()), _ = q(() => Jk(M ? T : k, t, R), [M, T, k, t, R]), D = u.some(({ contribution: B }) => {
    var F;
    return (F = B.margin) == null ? void 0 : F.length;
  }), C = S || E || o != null && o.on ? 0 : iw(x, D), U = q(() => C ? Gk(k, t, R) : [], [C, k, t, R]), K = (b == null ? void 0 : b.kind) === "spot" ? Zk(b.at, t, R) : null, Y = I(void 0), te = I(0), oe = (B, F) => {
    clearTimeout(Y.current), Y.current = setTimeout(B, F);
  }, Q = L(() => {
    clearTimeout(Y.current), p(null);
  }, []);
  O(() => () => clearTimeout(Y.current), []), O(() => {
    p(null), y(""), g("all");
  }, [n]);
  const ue = !!b;
  O(() => {
    if (!ue) return;
    const B = (X) => {
      var ie;
      (ie = A.current) != null && ie.contains(X.target) || Q();
    }, F = (X) => {
      X.key === "Escape" && (X.stopPropagation(), Q());
    };
    return document.addEventListener("pointerdown", B, !0), document.addEventListener("keydown", F, !0), () => {
      document.removeEventListener("pointerdown", B, !0), document.removeEventListener("keydown", F, !0);
    };
  }, [ue, Q]);
  const me = !k.length && !f.length, ve = (B) => {
    const F = B.currentTarget.getBoundingClientRect();
    return F.height > 0 ? Math.min(1, Math.max(0, (B.clientY - F.top) / F.height)) : 0;
  }, G = (B) => p((F) => me || (F == null ? void 0 : F.kind) === "find" ? F : { kind: "spot", at: B }), de = (B) => {
    te.current = ve(B), B.pointerType !== "mouse" ? B.buttons && G(te.current) : b ? G(te.current) : oe(() => G(te.current), fS);
  }, xe = (B) => {
    B.pointerType === "mouse" && (S ? clearTimeout(Y.current) : oe(() => p((F) => (F == null ? void 0 : F.kind) === "spot" ? null : F), hS));
  }, ye = (B) => {
    if (B.target !== B.currentTarget) return;
    const F = (K == null ? void 0 : K.from) ?? a, X = B.key === "ArrowDown" ? 1 : B.key === "ArrowUp" ? -1 : 0, ie = X ? tS(k, X > 0 ? (K == null ? void 0 : K.to) ?? F : F, X) : null;
    if (X && ie) G(ds(ie, 0.5, t));
    else if (B.key === "Enter") m(F, void 0, "尺子");
    else if (!X) return;
    B.preventDefault(), B.stopPropagation();
  }, ce = L((B) => {
    m(B.page, B.pane, B.kind === "ask" ? "提问" : "批注"), B.annotation ? c(B.key, "list") : l.setOpen(B.key), Wi() && Q();
  }, [m, c, l, Q]), ke = L((B) => {
    m(B.page, B.pane, "尺子"), Wi() && Q();
  }, [m, Q]), [W, Z] = E ? [gr.tightShort, gr.tightLong] : [gr.short, gr.long], se = (b == null ? void 0 : b.kind) === "spot" ? b.at : 0;
  return /* @__PURE__ */ $(
    "aside",
    {
      ref: A,
      className: "reader-ruler",
      "aria-label": "全书的笔记",
      "data-tight": E ? "true" : void 0,
      "data-open": b == null ? void 0 : b.kind,
      onPointerEnter: () => {
        b && clearTimeout(Y.current);
      },
      onPointerLeave: xe,
      onBlur: (B) => {
        !S && !B.currentTarget.contains(B.relatedTarget) && !B.currentTarget.matches(":hover") && Q();
      },
      children: [
        /* @__PURE__ */ $(
          "div",
          {
            ref: P,
            className: "reader-ruler-track",
            role: "slider",
            tabIndex: 0,
            "aria-orientation": "vertical",
            "aria-label": `全书的尺子，记过 ${k.length} 处`,
            "aria-valuemin": 1,
            "aria-valuemax": t,
            "aria-valuenow": (K == null ? void 0 : K.from) ?? a,
            "aria-valuetext": `第 ${(K == null ? void 0 : K.from) ?? a} 页`,
            onPointerMove: de,
            onPointerDown: (B) => {
              var F, X;
              B.pointerType !== "mouse" && ((X = (F = B.currentTarget).setPointerCapture) == null || X.call(F, B.pointerId), G(ve(B)));
            },
            onClick: (B) => {
              if (B.nativeEvent.pointerType === "touch") return;
              const { top: F, height: X } = B.currentTarget.getBoundingClientRect();
              X > 0 && m(Math.min(t, Math.floor(Math.min(1, Math.max(0, (B.clientY - F) / X)) * t) + 1), void 0, "尺子");
            },
            onKeyDown: ye,
            onWheel: (B) => {
              B.ctrlKey || e.scrollBy({ top: B.deltaY });
            },
            children: [
              _.map(({ row: B, weight: F, important: X }) => {
                const ie = (b == null ? void 0 : b.kind) === "spot" && Math.abs((B + 0.5) * Pt - se * R) <= Pt * 2;
                return /* @__PURE__ */ h("span", { className: "reader-ruler-tick", "data-near": ie || M ? "true" : void 0, "data-important": X ? "true" : void 0, style: { top: B * Pt, width: M || X ? Z : W + Math.round((Z - W) * F) }, "aria-hidden": !0 }, B);
              }),
              /* @__PURE__ */ h("span", { className: "reader-ruler-now", style: { top: `${ds(a, 0.5, t) * 100}%` }, "aria-hidden": !0 })
            ]
          }
        ),
        U.map(({ entry: B, row: F, more: X }) => /* @__PURE__ */ $(
          J,
          {
            className: "reader-ruler-name",
            title: X ? `${B.title}（这附近还有 ${X} 条重点）` : B.title,
            "aria-label": `重点：${B.title}，第 ${B.page} 页${X ? `，附近还有 ${X} 条` : ""}`,
            style: { top: Math.max(0, Math.min(R - fs, (F + 0.5) * Pt - fs / 2)), maxWidth: C },
            onClick: () => ce(B),
            children: [
              /* @__PURE__ */ h("span", { className: "reader-ruler-title", children: B.title }),
              X ? /* @__PURE__ */ $("span", { className: "reader-ruler-page", children: [
                "+",
                X
              ] }) : null
            ]
          },
          B.key
        )),
        K ? /* @__PURE__ */ h(uS, { entries: k, spot: K, at: se, chapters: d, onOpen: ce, onFind: () => p({ kind: "find", from: K.from }), pinned: o == null ? void 0 : o.on, onPin: o != null && o.fits ? () => {
          o.set(!o.on), Q();
        } : void 0 }) : null,
        (b == null ? void 0 : b.kind) === "find" ? /* @__PURE__ */ h(lS, { found: T, copies: f, chapters: d, from: b.from, query: w, onQuery: y, filter: v, onFilter: g, onOpen: ce, onOpenCopy: ke, onClose: Q }) : null
      ]
    }
  );
}
function yS() {
  const e = Xt().annotations.some(({ important: t }) => t);
  return at(q(() => ({ rulerNames: e }), [e])), /* @__PURE__ */ h(pS, {});
}
const bS = { id: "ruler", title: "全书的尺子", Component: yS };
function Qu(e, t, n, r) {
  const o = ({ left: a, right: i, top: c, bottom: l }) => n >= a && n <= i && r >= c && r <= l, s = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let a = s.nextNode(); a; a = s.nextNode())
    if (!(!a.parentElement || !o(a.parentElement.getBoundingClientRect())))
      for (const { index: i, 0: c } of a.data.matchAll(t)) {
        const l = document.createRange();
        l.setStart(a, i), l.setEnd(a, i + c.length);
        const u = l.getBoundingClientRect();
        if (o(u)) return { text: c, rect: u };
      }
  return null;
}
const ms = "retainpdf:reader:study-words:v1", wS = 200, vS = 1e3, $r = ({ block_id: e, lemma: t, seen_on: n }) => `${e}|${t}|${n}`;
function Cr() {
  try {
    const e = JSON.parse(localStorage.getItem(ms) || "{}");
    return e && typeof e == "object" && !Array.isArray(e) ? e : {};
  } catch {
    return {};
  }
}
function ed(e) {
  try {
    const t = Object.entries(e).filter(([, { clicks: n, seen: r }]) => n.length || r.length);
    t.length ? localStorage.setItem(ms, JSON.stringify(Object.fromEntries(t))) : localStorage.removeItem(ms);
  } catch {
  }
}
function td(e, { clicks: t = [], seen: n = [] }) {
  const r = Cr(), o = r[e] ?? { clicks: [], seen: [] }, s = new Set(o.seen.map($r));
  r[e] = {
    clicks: [...o.clicks, ...t].slice(-3e3),
    seen: [...o.seen, ...n.filter((a) => !s.has($r(a)))].slice(-3e3)
  }, ed(r);
}
function kS(e, t) {
  const n = Cr(), r = n[e];
  if (!r) return;
  const o = new Set(t.clicks.map(({ click_id: a }) => a)), s = new Set(t.seen.map($r));
  n[e] = { clicks: r.clicks.filter(({ click_id: a }) => !o.has(a)), seen: r.seen.filter((a) => !s.has($r(a))) }, ed(n);
}
let xo = null;
function SS(e) {
  return xo ?? (xo = (async () => {
    for (const t of Object.keys(Cr()))
      for (; ; ) {
        const n = Cr()[t], r = { clicks: (n == null ? void 0 : n.clicks.slice(0, wS)) ?? [], seen: (n == null ? void 0 : n.seen.slice(0, vS)) ?? [] };
        if (!r.clicks.length && !r.seen.length) break;
        try {
          await e.record(t, r);
        } catch (o) {
          const s = Number(o == null ? void 0 : o.status);
          if (!(s >= 400 && s < 500) || [401, 403, 408, 429].includes(s)) return;
          console.warn("[reader] 学习版的记录后端不收，丢掉这一批", o);
        }
        kS(t, r);
      }
  })().finally(() => {
    xo = null;
  })), xo;
}
const nd = "reader-study-word", rd = "data-study-word", TS = 0.06, ES = 1e3, Or = (e) => e.toLowerCase().replace(/\s+/g, " ").trim(), MS = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function xS(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e)
    for (const r of n.studyWords ?? []) {
      const { page: o } = n.translated, s = t.get(o) ?? [];
      s.push({ word: r, region: n, page: o }), t.set(o, s);
    }
  return t;
}
function RS(e) {
  const t = [...new Set(e.map(({ word: n }) => Or(n.word)))].sort((n, r) => r.length - n.length);
  return t.length ? new RegExp(`(?<![A-Za-z])(?:${t.map((n) => MS(n).replace(/ /g, "\\s+")).join("|")})(?![A-Za-z])`, "gi") : null;
}
function PS(e, t) {
  return [...e.matchAll(t)].map((n) => ({
    start: n.index,
    end: n.index + n[0].length,
    className: nd,
    attrs: { [rd]: Or(n[0]) }
  }));
}
function IS(e, t, n, r) {
  let o = null;
  for (const s of e) {
    if (Or(s.word.word) !== Or(n)) continue;
    const a = tt(s.region, t, "translated"), i = a ? nt(a, 1, 1) : null;
    if (!i) continue;
    const c = Math.max(i.left - r.x, r.x - i.left - i.width, 0) + Math.max(i.top - r.y, r.y - i.top - i.height, 0);
    if (c > TS) continue;
    const l = Math.max(1, od(s.region).length), u = i.top + i.height * (s.word.range[0] / l), d = c * 100 + Math.abs(u - r.y);
    (!o || d < o.cost) && (o = { place: s, cost: d });
  }
  return (o == null ? void 0 : o.place) ?? null;
}
function od(e) {
  return e.translatedBlockText ?? e.translated.text;
}
function NS({ region: e, word: t }) {
  const n = od(e), [r, o] = t.range, s = Math.max(...["。", "！", "？", `
`].map((i) => n.lastIndexOf(i, r - 1))) + 1, a = n.slice(o).search(/[。！？\n]/);
  return n.slice(s, a < 0 ? void 0 : o + a + 1).trim().slice(0, ES);
}
const AS = 6e3, Ji = 1e3, _S = 5e3;
function ps() {
  try {
    return Qe().studyWords ?? null;
  } catch {
    return null;
  }
}
function LS(e = /* @__PURE__ */ new Date()) {
  const t = (n) => `${n}`.padStart(2, "0");
  return `${e.getFullYear()}-${t(e.getMonth() + 1)}-${t(e.getDate())}`;
}
function $S(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const { word: o, region: s } of e.get(t) ?? [])
    r.set(`${s.itemId}|${o.lemma}`, { lemma: o.lemma, zh: o.zh, kind: o.kind, page: t, block_id: s.itemId, seen_on: n });
  return [...r.values()];
}
function CS({ documentId: e, index: t, reading: n, currentPage: r }) {
  const o = I(null), s = L(() => {
    o.current !== null && window.clearTimeout(o.current), o.current = null;
    const i = ps();
    i && SS(i);
  }, []), a = L(() => {
    o.current ?? (o.current = window.setTimeout(s, _S));
  }, [s]);
  return O(() => {
    a();
    const i = () => {
      document.visibilityState === "hidden" && s();
    };
    return document.addEventListener("visibilitychange", i), () => {
      document.removeEventListener("visibilitychange", i), s();
    };
  }, [s, a]), O(() => {
    if (!e || !t.size || !n || !ps()) return;
    const i = /* @__PURE__ */ new Set();
    let c = 0, l = 0;
    const u = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const d = r();
      l = d === c ? l + Ji : 0, c = d;
      const f = LS(), m = `${c}|${f}`;
      if (l < AS || i.has(m)) return;
      i.add(m);
      const k = $S(t, c, f);
      k.length && (td(e, { seen: k }), a());
    }, Ji);
    return () => window.clearInterval(u);
  }, [e, t, n, r, a]), a;
}
const gs = 6, Ro = 8;
function OS(e, t, n) {
  const r = e.top - gs - t.height;
  return {
    left: Math.max(Ro, Math.min((e.left + e.right - t.width) / 2, n.width - t.width - Ro)),
    top: r >= Ro ? r : e.bottom + gs
  };
}
function DS({ place: { word: e }, anchor: t }) {
  const n = I(null), [r, o] = N({ left: t.left, top: t.bottom + gs });
  return Ae(() => {
    const s = n.current;
    s && o(OS(t, { width: s.offsetWidth, height: s.offsetHeight }, { width: window.innerWidth }));
  }, [t, e]), /* @__PURE__ */ $("div", { ref: n, className: "reader-study-meaning", role: "status", style: r, children: [
    /* @__PURE__ */ h("strong", { children: e.zh }),
    e.lemma.toLowerCase() === e.word.toLowerCase() ? null : /* @__PURE__ */ h("span", { lang: "en", children: e.lemma })
  ] });
}
function FS() {
  const { regions: e, metadata: t, shellEl: n, documentId: r, versionId: o, visibleMode: s, currentPage: a, resetKey: i } = Ue(), c = q(() => xS(e), [e]), l = q(() => new Map([...c].map(([k, b]) => [k, RS(b)])), [c]), u = CS({ documentId: r, index: c, reading: s !== "source", currentPage: a }), [d, f] = N(null);
  O(() => f(null), [i, c]), O(() => {
    if (!n || !c.size) return;
    const k = (w) => {
      var K, Y, te;
      const y = w.target, v = Ht(y), g = Wn(w), S = (K = g.target) == null ? void 0 : K.closest(`[${$e}]`), T = Number(S == null ? void 0 : S.getAttribute($e)), M = l.get(T), A = v ? null : y == null ? void 0 : y.closest(`.${nd}`), P = A ? { text: A.getAttribute(rd) || "", rect: A.getBoundingClientRect() } : v && (S == null ? void 0 : S.getAttribute(Ce)) === "translated" && M ? Qu(S, M, g.clientX, g.clientY) : null, R = S == null ? void 0 : S.getBoundingClientRect();
      if (!P || !(R != null && R.width) || !R.height || w.button !== 0 || w.metaKey || w.ctrlKey || w.shiftKey || `${((Y = window.getSelection) == null ? void 0 : Y.call(window)) || ""}`.trim()) {
        f(null);
        return;
      }
      const E = IS(c.get(T) ?? [], t, P.text, { x: (g.clientX - R.left) / R.width, y: (g.clientY - R.top) / R.height });
      if (!E || (f({ place: E, anchor: (v == null ? void 0 : v.project(P.rect)) ?? P.rect }), !r || !ps())) return;
      const { word: { lemma: x, word: _, zh: D, kind: C }, region: U } = E;
      td(r, {
        clicks: [{
          click_id: `c_${((te = crypto.randomUUID) == null ? void 0 : te.call(crypto)) ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`,
          translation_version_id: o,
          lemma: x,
          word: _,
          zh: D,
          kind: C,
          page: T,
          block_id: U.itemId,
          sentence: NS(E),
          clicked_at: Date.now()
        }]
      }), u();
    }, b = () => f(null), p = n.closest(".reader-stage") ?? n;
    return p.addEventListener("click", k), n.addEventListener("scroll", b, { passive: !0 }), p.addEventListener("wheel", b, { passive: !0 }), document.addEventListener("keydown", b), () => {
      p.removeEventListener("click", k), n.removeEventListener("scroll", b), p.removeEventListener("wheel", b), document.removeEventListener("keydown", b);
    };
  }, [n, c, l, t, r, o, u]);
  const m = q(() => ({
    textMarks: c.size ? (k, { page: b, pane: p }) => {
      const w = p === "translated" ? l.get(b) : null;
      return w ? PS(k, w) : [];
    } : void 0,
    book: c.size ? { words: (k, b) => b === "translated" ? l.get(k) ?? null : null } : void 0
  }), [c, l]);
  return at(m), d ? /* @__PURE__ */ h(DS, { ...d }) : null;
}
const BS = { id: "study", title: "学习版（点词看意思）", Component: FS };
function zS() {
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
const Gi = { figure: "图", table: "表", formula: "公式", text: "文字" }, Mt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function ea(e, t, n) {
  const r = tt(e, t, n), o = r ? nt(r, 1, 1) : null;
  if (!r || !o) return null;
  const s = Yl({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: a, height: i } = r.pageSize;
  return { page: r.box.page, fraction: s, aspect: s.height * i / Math.max(1e-6, s.width * a) };
}
function HS(e, t, n) {
  let r = 0, o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = tt(u, t, n), f = d ? nt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), s = Math.min(s, f.top), a = Math.max(a, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = Yl({ left: o, top: s, width: a - o, height: i - s });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function US(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function jS(e, t) {
  const n = (o) => {
    const s = Ye(o);
    return s === "figure" || s === "table" ? "visual" : s;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function WS({
  itemId: e,
  regions: t,
  metadata: n,
  documents: r,
  panes: o,
  translatedLayout: s = null,
  onNavigate: a,
  onClose: i
}) {
  var R;
  const c = t.find((E) => E.itemId === e) ?? null, l = q(() => c ? jS(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = N(Mt.indexOf(1)), m = Mt[d], k = I(null), [b, p] = N(0);
  Ae(() => {
    const E = k.current;
    if (!E) return;
    const x = () => p(E.clientWidth);
    x();
    const _ = typeof ResizeObserver == "function" ? new ResizeObserver(x) : null;
    return _ == null || _.observe(E), () => _ == null ? void 0 : _.disconnect();
  }, []);
  const w = L((E) => {
    const x = l[u + E];
    x && a(x.itemId);
  }, [l, u, a]);
  O(() => {
    const E = (x) => {
      if (x.key === "Escape")
        x.preventDefault(), i();
      else if (x.key === "ArrowLeft")
        x.preventDefault(), w(-1);
      else if (x.key === "ArrowRight")
        x.preventDefault(), w(1);
      else if (x.key === "+" || x.key === "=")
        x.preventDefault(), f((_) => Math.min(Mt.length - 1, _ + 1));
      else if (x.key === "-" || x.key === "_")
        x.preventDefault(), f((_) => Math.max(0, _ - 1));
      else if (x.key === "0")
        x.preventDefault(), f(Mt.indexOf(1));
      else
        return;
      x.stopPropagation();
    };
    return window.addEventListener("keydown", E, !0), () => window.removeEventListener("keydown", E, !0);
  }, [i, w]), O(() => {
    const E = k.current;
    if (!E) return;
    const x = (_) => {
      !_.ctrlKey && !_.metaKey || (_.preventDefault(), f((D) => Math.max(0, Math.min(Mt.length - 1, D + (_.deltaY < 0 ? 1 : -1)))));
    };
    return E.addEventListener("wheel", x, { passive: !1 }), () => E.removeEventListener("wheel", x);
  }, []);
  const y = I(null);
  if (!c) return null;
  const v = Ye(c), g = o.map((E) => ({
    pane: E,
    pdf: (E === "translated" && s ? r.source : r[E]) ?? null,
    where: ea(c, n, E)
  })).filter((E) => !!(E.pdf && E.where)), S = 16, T = typeof window > "u" ? 800 : window.innerHeight, M = Math.min(880, T * 0.9) - 56 - 32 - (g.length > 1 ? 26 : 0), A = g.length ? US(Math.max(120, (b - S * (g.length - 1) - 32) / g.length), M, g.map((E) => E.where.aspect)) : 0, P = ((R = g[0]) == null ? void 0 : R.where.page) ?? c.source.page;
  return /* @__PURE__ */ $("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${Gi[v] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ $("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ $("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ $("span", { className: "reader-zoom-title", children: [
          Gi[v] ?? "这一块",
          " · 第 ",
          P,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ $("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h(Ct, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => w(-1), children: /* @__PURE__ */ h(Is, { ...Te, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Ct, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => w(1), children: /* @__PURE__ */ h(el, { ...Te, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Ct, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((E) => Math.max(0, E - 1)), children: /* @__PURE__ */ h(tl, { ...Te, "aria-hidden": !0 }) }),
          /* @__PURE__ */ $(J, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(Mt.indexOf(1)), children: [
            Math.round(m * 100),
            "%"
          ] }),
          /* @__PURE__ */ h(Ct, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === Mt.length - 1, onClick: () => f((E) => Math.min(Mt.length - 1, E + 1)), children: /* @__PURE__ */ h(nl, { ...Te, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Ct, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(mt, { ...Te, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ h(
        "div",
        {
          ref: k,
          className: "reader-zoom-body",
          onPointerDown: (E) => {
            const x = k.current;
            !x || E.button !== 0 || (y.current = { x: E.clientX, y: E.clientY, left: x.scrollLeft, top: x.scrollTop }, x.setPointerCapture(E.pointerId));
          },
          onPointerMove: (E) => {
            const x = k.current, _ = y.current;
            !x || !_ || (x.scrollLeft = _.left - (E.clientX - _.x), x.scrollTop = _.top - (E.clientY - _.y));
          },
          onPointerUp: () => {
            y.current = null;
          },
          children: g.length && b ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: S }, children: g.map(({ pane: E, pdf: x, where: _ }) => /* @__PURE__ */ $("figure", { className: "reader-zoom-column", children: [
            g.length > 1 ? /* @__PURE__ */ h("figcaption", { children: E === "source" ? "原文" : "译文" }) : null,
            E === "translated" && s ? /* @__PURE__ */ h(sd, { layout: s, pdf: x, where: _, cssWidth: A * m }) : /* @__PURE__ */ h(
              nr,
              {
                className: "reader-zoom-canvas",
                pdf: x,
                page: _.page,
                region: _.fraction,
                cssWidth: A * m,
                label: `${E === "source" ? "原文" : "译文"}第 ${_.page} 页`
              }
            )
          ] }, E)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: b ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function sd({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, s = r / Math.max(1e-6, n.fraction.width), a = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ $("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(nr, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * s, top: -n.fraction.top * a, width: s, height: a },
        children: /* @__PURE__ */ h(
          js,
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
const qS = 4e3;
function KS(e, t, n, r, o) {
  let s = null, a = 1 / 0;
  for (const i of e) {
    if (!Br(i)) continue;
    const c = tt(i, t, n), l = (c == null ? void 0 : c.box.page) === r ? nt(c, 1, 1) : null;
    !l || o.x < l.left || o.x > l.left + l.width || o.y < l.top || o.y > l.top + l.height || l.width * l.height < a && (s = i, a = l.width * l.height);
  }
  return s;
}
function VS(e, { target: t, clientX: n, clientY: r, page: o }) {
  const s = t.closest(`[${$e}]`);
  if (!s || o < 1) return null;
  const a = s.getAttribute(Ce) === "translated" ? "translated" : "source", i = e.regions.find((u) => u.itemId === e.hoveredItemId());
  if (i && Br(i)) return { region: i, pane: a };
  const c = s.getBoundingClientRect();
  if (c.width <= 0 || c.height <= 0) return null;
  const l = KS(e.regions, e.metadata, a, o, { x: (n - c.left) / c.width, y: (r - c.top) / c.height });
  return l ? { region: l, pane: a } : null;
}
async function XS(e, t, n) {
  const r = n === "translated" ? e.pdfDocuments.translated ?? await e.translatedPane.loadPdf().catch(() => null) : null, o = r ? "translated" : "source", s = ea(t, e.metadata, o);
  if (!s) throw new Error("这一块在书页上的位置认不出来");
  return Ys({ source: e.pdfDocuments.source, translated: r }, { page: s.page, pane: o, region: s.fraction });
}
function YS(e, t, { put: n, teachBlocked: r }) {
  var f, m;
  const o = { key: "whiteboard", label: "放上白板", icon: rl }, s = Dt();
  if (s) {
    const k = s.text.slice(0, qS), b = (f = Zr()[0]) == null ? void 0 : f.rects[0], p = b ? Gr(e.regions, e.metadata, s.pane, s.page, { x: b.x + Math.min(b.w, 0.01), y: b.y + b.h / 2 }) : null, w = { page: s.page, pane: s.pane, ...p ? { itemId: p.itemId } : {} }, y = (v) => {
      var g, S;
      (S = (g = globalThis.getSelection) == null ? void 0 : g.call(globalThis)) == null || S.removeAllRanges(), n(v);
    };
    return [
      { ...o, inSelectionBar: "白板", onSelect: () => y({ kind: "quote", text: k, source: w }) },
      { key: "whiteboard-teach", label: "在白板上讲", ...r ? { disabled: r } : {}, onSelect: () => y({ kind: "teach", text: k, source: w }) }
    ];
  }
  const a = VS(e, t);
  if (!a) return [{ ...o, disabled: "选一段字，或对着公式、图、表点右键，就能放上去", onSelect: () => {
  } }];
  const { region: i, pane: c } = a, l = { page: ((m = ea(i, e.metadata, c)) == null ? void 0 : m.page) ?? t.page, pane: c, itemId: i.itemId }, u = () => XS(e, i, c), d = Ye(i) === "formula" ? jc(bf(i, "source")) : "";
  return [{ ...o, onSelect: () => n(d ? { kind: "formula", tex: d, source: l, picture: u } : { kind: "picture", source: l, picture: u }) }];
}
const JS = () => {
  var e;
  return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(max-width: 899px)").matches) ?? !1;
}, GS = pn(() => import("./ReaderWhiteboardPanel-Dq7ARz8N.js").then((e) => ({ default: e.ReaderWhiteboardPanel }))), ys = { id: "whiteboard", label: "白板", short: "白板", Icon: rl, needsJob: !1 };
function ZS() {
  const e = Ue(), t = e.activePanel === ys.id, n = Js(t), { resetKey: r, regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: c, openPanel: l } = e, u = q(() => zS(), [r]), d = q(() => {
    try {
      return Qe().ask ?? null;
    } catch {
      return null;
    }
  }, []), f = L((M) => {
    u.put(M), l(ys.id);
  }, [u, l]), [m, k] = N(!1), b = L(() => k(!1), []);
  O(() => {
    t || k(!1);
  }, [t]);
  const p = ({ page: M, pane: A, region: P, canvas: R }) => {
    k(!1), f({ kind: "picture", source: { page: M, pane: A }, picture: () => Ys({ ...i, loadTranslated: c.loadPdf }, { page: M, pane: A, region: P, canvas: R }) });
  }, w = q(() => ({
    onCrop: () => k(!0),
    ...t && JS() ? { why: "屏幕窄，白板盖住了书页；在书上对着图点右键也能放" } : {}
  }), [t]), [y, v] = N(""), g = L((M) => YS({ regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: c }, M, {
    put: f,
    teachBlocked: d ? "" : "还没接上 AI"
  }), [o, s, a, i, c, f, d]), S = q(() => ({ menuItems: g, takesPointer: m }), [g, m]);
  if (at(S), !n) return null;
  const T = /* @__PURE__ */ h(Jn, { fallback: null, children: /* @__PURE__ */ h(GS, { open: t, onClose: e.closePanel, inbox: u, askPort: d, crop: w, onUnsaved: v }) });
  return /* @__PURE__ */ $(Ne, { children: [
    e.panelHost ? yn(T, e.panelHost) : T,
    m ? /* @__PURE__ */ h(Su, { then: "放上白板", onDone: p, onCancel: b }) : null,
    y && !t ? /* @__PURE__ */ $("div", { className: "reader-highlight-error", role: "status", children: [
      "白板没存上：",
      y,
      "。再打开白板会接着存"
    ] }) : null
  ] });
}
const QS = {
  id: "whiteboard",
  title: "白板",
  Component: ZS,
  panels: [ys]
}, ad = "reader-xref", bs = "data-xref", An = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, eT = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${An})`), tT = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function ws(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function nT(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function rT(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function oT(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const c = Ye(i);
    return c === "figure" || c === "table" || c === "formula";
  }, s = (i) => {
    const c = [];
    for (let l = t + i; o(e[l]) && c.length < 40; l += i) c.push(e[l]);
    return i < 0 ? c.reverse() : c;
  }, a = s(n === "table" ? 1 : -1);
  return a.length ? a : s(n === "table" ? -1 : 1);
}
function sT(e, t, n) {
  return (e.find((o) => Ye(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function aT(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const s = Ye(r), a = rT(r);
    if (s === "formula") {
      for (const k of a.matchAll(tT)) {
        const b = ws(k[1]);
        b && n({ key: `equation:${b}`, kind: "equation", label: b, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (s !== "text" && s !== "region") return;
    const i = eT.exec(a);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && a.length > 400) return;
    const l = nT(i[1]), u = ws(i[2]), d = oT(e, o, l), f = [...d.map((k) => k.itemId), r.itemId], m = new Map(e.map((k, b) => [k.itemId, b]));
    f.sort((k, b) => (m.get(k) ?? 0) - (m.get(b) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: sT(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const iT = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${An})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${An})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${An})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${An})\s*[）)]`, "g"), kind: () => "equation" }
];
function cT(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: s } of iT) {
    o.lastIndex = 0;
    for (const a of e.matchAll(o)) {
      const i = a.length > 2 ? a[1] : "", c = ws(a[a.length - 1]), l = `${s(i)}:${c}`;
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
function lT(e, t) {
  return cT(e, t).map((n) => ({ start: n.start, end: n.end, className: ad, attrs: { [bs]: n.key } }));
}
const uT = { figure: "图", table: "表", equation: "式" };
function Zi(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${uT[e.kind]} ${e.label}`;
}
const dT = 380, fT = 320, Zt = 8;
function hT(e, t, n) {
  const r = Math.max(Zt, Math.min(e.left, n.width - t.width - Zt)), o = e.bottom + Zt, s = o + t.height <= n.height - Zt ? o : Math.max(Zt, e.top - Zt - t.height);
  return { left: r, top: s };
}
function mT({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const s = e.target.itemIds.map((m) => t.find((k) => k.itemId === m)).filter((m) => !!m);
  if (!s.length) return null;
  const a = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const m of a) {
    const k = m === "translated" && !r.translated ? o : null, b = k ? r.source : r[m], p = b ? HS(s, n, m) : null;
    if (b && p) {
      i = { pdf: b, where: p, layout: k };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(dT, fT / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = hT(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ $("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ $("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: Zi(e.target) }),
      /* @__PURE__ */ $("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(sd, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ h(nr, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: Zi(e.target) })
  ] });
}
const pT = 250;
function gT(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function yT(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1), a = n === "back" ? { back: s, forward: [...e.forward, t] } : { back: [...e.back, t], forward: s };
  return { to: o, history: a };
}
function bT({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, s] = N(null), [a, i] = N({ back: [], forward: [] }), c = I(a);
  c.current = a;
  const l = I(null), u = I({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = L(() => {
    const { shellEl: m, primaryPane: k } = u.current;
    return an(m, k);
  }, []);
  O(() => {
    if (!e) return;
    const m = (v) => {
      var g, S;
      return (S = (g = v.target) == null ? void 0 : g.closest) == null ? void 0 : S.call(g, `.${ad}`);
    }, k = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, b = (v) => {
      var M;
      const g = m(v);
      if (!g) return;
      const S = u.current.index.get(g.getAttribute(bs) || "");
      if (!S) return;
      const T = ((M = g.closest("[data-reader-pane]")) == null ? void 0 : M.getAttribute("data-reader-pane")) || u.current.primaryPane;
      k(), l.current = window.setTimeout(() => {
        const A = g.getBoundingClientRect();
        s({ target: S, pane: T, anchor: { left: A.left, top: A.top, right: A.right, bottom: A.bottom } });
      }, pT);
    }, p = (v) => {
      const g = m(v);
      !g || g.contains(v.relatedTarget) || (k(), s(null));
    }, w = (v) => {
      var A, P;
      const g = m(v);
      if (!g || v.button !== 0 || v.metaKey || v.ctrlKey || v.shiftKey || `${((A = window.getSelection) == null ? void 0 : A.call(window)) || ""}`.trim()) return;
      const S = u.current.index.get(g.getAttribute(bs) || "");
      if (!S) return;
      v.preventDefault(), v.stopPropagation(), k(), s(null);
      const T = ((P = g.closest("[data-reader-pane]")) == null ? void 0 : P.getAttribute("data-reader-pane")) || u.current.primaryPane, M = d();
      M && i((R) => gT(R, M)), u.current.follow(S, T);
    }, y = () => {
      k(), s(null);
    };
    return e.addEventListener("pointerover", b), e.addEventListener("pointerout", p), e.addEventListener("click", w, !0), e.addEventListener("scroll", y, { passive: !0 }), () => {
      k(), e.removeEventListener("pointerover", b), e.removeEventListener("pointerout", p), e.removeEventListener("click", w, !0), e.removeEventListener("scroll", y);
    };
  }, [e, d]);
  const f = L((m) => {
    const k = d();
    if (!k) return !1;
    const b = yT(c.current, k, m);
    if (!b) return !1;
    const { shellEl: p, primaryPane: w } = u.current;
    return Bt(p, b.to, "auto", w) ? (i(b.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: L(() => s(null), []),
    canGoBack: a.back.length > 0,
    backPage: a.back.length ? a.back[a.back.length - 1].page : null,
    goBack: L(() => f("back"), [f])
  };
}
const wT = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function vT() {
  const e = Ue(), t = q(() => aT(e.regions), [e.regions]), { jumpToBlock: n } = e, r = L((a, i) => n(a.itemId, i, "引用"), [n]), o = bT({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), s = q(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (a) => lT(a, t) : void 0,
    shortcuts: wT
  }), [t]);
  return at(s), /* @__PURE__ */ $(Ne, { children: [
    o.preview ? /* @__PURE__ */ h(mT, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ $(J, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ h(Wc, { ...we, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const kT = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: vT }, Qi = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), id = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, ST = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function TT(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function Po([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function lt(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, s = { ...o.items };
  for (const a of n) s[a] = r(s[a] ?? TT(a));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: s } } };
}
function dt(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function ec(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function ET(e) {
  return e.role === "reviewer" ? `审校${Po(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${Po(e.range)}` : `翻译${Po(e.range)}`;
}
function MT(e, t) {
  var a, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], s = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = s.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...s,
        pages: { ...s.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${id[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(l.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        l = lt(l, r, u.map((d) => d.id), (d) => dt(d, n, "排好版，落到书页上", "done", { status: "done" })), l = { ...l, counts: { ...l.counts, done: l.counts.done + u.length } };
      }
      return l;
    }
    case "items_skipped": {
      let c = s;
      for (const { item_id: l, reason: u } of t.items)
        c = lt(c, r, [l], (d) => dt(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return c;
    }
    case "batch_sent": {
      const c = s.batches[t.batch_id], l = { role: t.role, section: t.section ?? null, ids: [...(c == null ? void 0 : c.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${l.section ? `（第 ${l.section} 节）` : ""}`;
      return lt({ ...s, batches: { ...s.batches, [t.batch_id]: l }, stage: ET(l) }, r, o, (m) => dt(
        m,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return lt(s, r, o.slice(0, 1), (c) => ({ ...c, status: c.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return lt(s, r, ((a = s.batches[t.batch_id]) == null ? void 0 : a.ids) ?? o, (c) => dt(c, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const c = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, l = ((i = s.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = lt(s, r, t.ok_ids, (f) => dt(f, n, l ? `审校看完 · ${c}` : `译好了 · ${c}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = lt(u, r, d, (f) => dt(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = lt(s, r, o, (u) => dt(u, n, `${ST[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = lt(s, r, o.slice(0, 1), (l) => dt(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? ec(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = lt(s, r, o.slice(0, 1), (l) => dt(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? ec(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
    }
    case "item_doubt": {
      const c = lt(s, r, o.slice(0, 1), (l) => dt(l, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...c, counts: { ...c.counts, doubts: c.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...s, thinking: t.text };
    default:
      return s;
  }
}
function xT(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function RT(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const PT = id, IT = 1800;
function NT() {
  let e = Qi, t = [];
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
      a && t.push(s), e = MT(e, s), o();
    },
    finish() {
      e = xT(e), o();
    },
    reset(s = !0) {
      e = Qi, s || (t = []), o();
    },
    recorded: () => t
  };
}
function AT(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let s = 0;
  return r.forEach((a, i) => {
    const c = i ? Math.min(Math.max(a.ts - r[i - 1].ts, 0), IT) : 0;
    s += c / t, o.push(setTimeout(() => e.push(a, !1), s));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, s + 200)), () => o.forEach(clearTimeout);
}
function cd(e, t) {
  return Vt(e.subscribe, () => e.get().pages[t]);
}
function _T(e) {
  return Vt(e.subscribe, e.get);
}
function LT({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = q(() => NT(), [r]), s = Vt(o.subscribe, () => o.get().started), [a, i] = N(!0), [c, l] = N(/* @__PURE__ */ new Map()), [u, d] = N(!1), f = I(null), [m, k] = N("");
  O(() => {
    n && k(r);
  }, [n, r]);
  const b = m === r;
  O(() => {
    if (!e || !t || !b) return;
    const w = new AbortController();
    return e.stream(t, { signal: w.signal, onEvent: (y) => o.push(y) }).then(() => {
      w.signal.aborted || o.finish();
    }, () => {
    }), () => w.abort();
  }, [e, t, b, o]), O(() => {
    if (!s || !t) return;
    const w = cl();
    if (!w) return;
    const y = new AbortController();
    return w.fetchLayout(t, { signal: y.signal }).then(
      (v) => l(new Map(v.pages.map((g) => [g.page_idx, g]))),
      () => {
      }
    ), () => y.abort();
  }, [s, t]), O(() => () => {
    var w;
    return (w = f.current) == null ? void 0 : w.call(f);
  }, [o]);
  const p = L((w) => {
    var y;
    (y = f.current) == null || y.call(f), i(!0), d(!0), f.current = AT(o, w, () => d(!1));
  }, [o]);
  return { store: o, started: s, shown: a, setShown: i, layout: c, replaying: u, replay: p };
}
const $T = 58, CT = 96, OT = 720;
function DT(e) {
  const [t, n] = N(null);
  return Ae(() => {
    if (!e) return;
    const r = () => {
      const s = e.getBoundingClientRect(), a = s.width <= OT ? CT : $T;
      n({ top: s.top + a, left: s.left + s.width / 2, maxWidth: Math.min(720, s.width - 24) });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function FT({ trace: e, shellEl: t, total: n }) {
  const r = _T(e.store), o = DT(t), [s, a] = N(0);
  if (O(() => {
    r.counts.terms && a((m) => m + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const m of Object.values(r.pages))
    for (const k of Object.values(m.items)) (k.status === "done" || k.status === "skipped" || k.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return yn(
    /* @__PURE__ */ $(
      "div",
      {
        className: "reader-trace-hud reader-floating-surface",
        role: "status",
        "aria-label": "翻译过程",
        "data-finished": r.finished ? "true" : void 0,
        style: o,
        children: [
          /* @__PURE__ */ $("div", { className: "reader-trace-hud-row", children: [
            /* @__PURE__ */ h("span", { className: "reader-trace-pulse", "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-trace-stage", children: r.stage || "准备中" }, r.stage),
            /* @__PURE__ */ h("span", { className: "reader-trace-meter", "aria-label": `落定 ${i} / ${n} 段`, title: `落定 ${i} / ${n} 段`, children: /* @__PURE__ */ h("span", { style: { width: `${c}%` } }) }),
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
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ $(Ne, { children: [
              /* @__PURE__ */ $(J, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ h(Uf, { ...Wr, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ h(J, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ h(J, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ h(mt, { ...we, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ h("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const BT = 45, zT = 0.9;
function HT() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function UT(e, t = !0) {
  const n = [...e], r = !t || HT() || typeof requestAnimationFrame != "function", [o, s] = N(r ? n.length : 0), a = I(e), i = I(o);
  return O(() => {
    e.startsWith([...a.current].slice(0, i.current).join("")) || (i.current = 0), a.current = e;
    const c = [...e].length;
    if (r) {
      i.current = c, s(c);
      return;
    }
    let l = 0, u = performance.now();
    const d = (f) => {
      const m = (f - u) / 1e3;
      u = f;
      const k = c - i.current, b = Math.max(BT, k / zT);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(b * m))), s(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : s(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const tc = {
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
function jT(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function WT({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = UT(e.draft, !n), o = { fontSize: `${t}px` };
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
function qT({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ $("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ $("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ h("span", { children: "这一段的经历" }),
      /* @__PURE__ */ h(J, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ h(mt, { ...we, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("ol", { className: "reader-trace-timeline", children: e.history.map((o, s) => /* @__PURE__ */ $("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ h("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ h("span", { children: o.text })
    ] }, s)) })
  ] });
}
function KT({ store: e, pageIdx: t }) {
  const n = cd(e, t);
  if (!n) return null;
  const { done: r, active: o } = RT(n), s = ["ocr", "translate", "review", "render"], a = r === 4 ? "这一页翻完了" : o ? `这一页正在${PT[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ $("div", { className: "reader-trace-ring", title: a, "aria-label": a, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: s.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function VT({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [s, a, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: s * n, top: a * n, width: (i - s) * n, height: (c - a) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ $("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && jT(t) ? /* @__PURE__ */ h(WT, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ h(J, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${tc.skipped} · ${t.note}` : tc[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(qT, { item: t, onClose: () => o(null) }) : null
  ] });
}
function XT({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, s = cd(e, o), [a, i] = N(null), c = I(e.get().fxSeq);
  if (O(() => {
    if (!a) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [a]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ $("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(VT, { block: d, item: s == null ? void 0 : s.items[d.item_id], scale: l, open: a === d.item_id, onOpen: i }, d.item_id)),
    ((s == null ? void 0 : s.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(KT, { store: e, pageIdx: o })
  ] });
}
function YT() {
  const e = Ue(), t = q(() => {
    try {
      return Qe().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = LT({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: s, setShown: a, layout: i } = n, c = q(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = q(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: s ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: jf,
      place: "bottom",
      pressed: s,
      onClick: () => a((u) => !u)
    }],
    pageLayer: s ? ({ page: u, width: d, pane: f, active: m }) => f === "source" && m ? /* @__PURE__ */ h(XT, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, s, a, r, i]);
  return at(l), o && s ? /* @__PURE__ */ h(FT, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const JT = { id: "translation-trace", title: "翻译过程", Component: YT }, no = [Z0, tk, Gv, s0, kT, BS, N0, Uv, Pk, QS, JT, D0, bS];
function ta(e = no) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: s, needsJob: a }) => ({ id: n, label: r, short: o, Icon: s, needsJob: a })));
}
function GT(e, t = no) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function ZT(e) {
  const t = et(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(Ne, { children: (e.tabs ?? ta()).map(({ id: a, label: i, Icon: c, needsJob: l }) => {
    const u = n === a, d = l && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ h(
      Ot,
      {
        name: e.named ? i : void 0,
        note: d ? "需打开任务阅读" : void 0,
        className: "reader-panel-toggle",
        "aria-label": f,
        "aria-pressed": u,
        title: d ? `${i} 需打开任务阅读` : i,
        disabled: d,
        onClick: () => u ? s() : o(a),
        children: /* @__PURE__ */ h(c, { className: "reader-close-home-icon", ...Te, "aria-hidden": !0 })
      },
      a
    );
  }) });
}
function QT(e) {
  const t = et(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, s = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = ta().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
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
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: m, onClick: k }) => /* @__PURE__ */ $(
      "button",
      {
        type: "button",
        role: "tab",
        "aria-selected": f,
        className: `reader-assistant-dock-tab${f ? " is-active" : ""}`,
        title: d ? `${l} 需打开任务阅读` : l,
        disabled: d,
        onClick: k,
        children: [
          /* @__PURE__ */ h(u, { ...we, "aria-hidden": !0 }),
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
        onClick: a,
        children: /* @__PURE__ */ h(mt, { ...Te, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function eE(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function tE(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function nE(e) {
  return e / 100 * window.innerHeight;
}
function rE(e) {
  return e / 100 * window.innerWidth;
}
function oE(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function _n({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, s] = oE(n);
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
      r = tE(t, o);
      break;
    }
    case "em": {
      r = eE(t, o);
      break;
    }
    case "vh": {
      r = nE(o);
      break;
    }
    case "vw": {
      r = rE(o);
      break;
    }
  }
  return r;
}
function Ze(e) {
  return parseFloat(e.toFixed(3));
}
function hn({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function vs(e) {
  const { panels: t } = e, n = hn({ group: e });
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
      const u = _n({
        groupSize: n,
        panelElement: o,
        styleProp: s.collapsedSize
      });
      a = Ze(u / n * 100);
    }
    let i;
    if (s.defaultSize !== void 0) {
      const u = _n({
        groupSize: n,
        panelElement: o,
        styleProp: s.defaultSize
      });
      i = Ze(u / n * 100);
    }
    let c = 0;
    if (s.minSize !== void 0) {
      const u = _n({
        groupSize: n,
        panelElement: o,
        styleProp: s.minSize
      });
      c = Ze(u / n * 100);
    }
    let l = 100;
    if (s.maxSize !== void 0) {
      const u = _n({
        groupSize: n,
        panelElement: o,
        styleProp: s.maxSize
      });
      l = Ze(u / n * 100);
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
function De(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function ks(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? sE : aE
  );
}
function sE(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function aE(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function ld(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function ud(e, t) {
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
function iE({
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
    const { x: i, y: c } = ud(r, a), l = e === "horizontal" ? i : c;
    l < s && (s = l, o = a);
  }
  return De(o, "No rect found"), o;
}
let yr;
function cE() {
  return yr === void 0 && (typeof matchMedia == "function" ? yr = !!matchMedia("(pointer:coarse)").matches : yr = !1), yr;
}
function dd(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, s = ks(
    n,
    Array.from(t.children).filter(ld).map((k) => ({ element: k }))
  ).map(({ element: k }) => k), a = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, m = [];
  {
    let k = -1;
    for (const b of s)
      b.hasAttribute("data-panel") && (k++, b.hasAttribute("data-disabled") || (d++, l === -1 && (l = k), u = k));
  }
  if (d > 1) {
    let k = -1;
    for (const b of s)
      if (b.hasAttribute("data-panel")) {
        k++;
        const p = r.find(
          (w) => w.element === b
        );
        if (p) {
          if (f) {
            const w = f.element.getBoundingClientRect(), y = b.getBoundingClientRect();
            let v;
            if (c) {
              const g = n === "horizontal" ? new DOMRect(
                w.right,
                w.top,
                0,
                w.height
              ) : new DOMRect(
                w.left,
                w.bottom,
                w.width,
                0
              ), S = n === "horizontal" ? new DOMRect(y.left, y.top, 0, y.height) : new DOMRect(y.left, y.top, y.width, 0);
              switch (m.length) {
                case 0: {
                  v = [
                    g,
                    S
                  ];
                  break;
                }
                case 1: {
                  const T = m[0], M = iE({
                    orientation: n,
                    rects: [w, y],
                    targetRect: T.element.getBoundingClientRect()
                  });
                  v = [
                    T,
                    M === w ? S : g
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
                  w.right,
                  y.top,
                  y.left - w.right,
                  y.height
                ) : new DOMRect(
                  y.left,
                  w.bottom,
                  y.width,
                  y.top - w.bottom
                )
              ];
            for (const g of v) {
              let S = "width" in g ? g : g.element.getBoundingClientRect();
              const T = cE() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (S.width < T) {
                const A = T - S.width;
                S = new DOMRect(
                  S.x - A / 2,
                  S.y,
                  S.width + A,
                  S.height
                );
              }
              if (S.height < T) {
                const A = T - S.height;
                S = new DOMRect(
                  S.x,
                  S.y - A / 2,
                  S.width,
                  S.height + A
                );
              }
              const M = k <= l || k > u;
              !i && !M && a.push({
                group: e,
                groupSize: hn({ group: e }),
                panels: [f, p],
                separator: "width" in g ? void 0 : g,
                rect: S
              }), i = !1;
            }
          }
          c = !1, f = p, m = [];
        }
      } else if (b.hasAttribute("data-separator")) {
        b.ariaDisabled !== null && (i = !0);
        const p = o.find(
          (w) => w.element === b
        );
        p ? m.push(p) : (f = void 0, m = []);
      } else
        c = !0;
  }
  return a;
}
var Rt;
class fd {
  constructor() {
    Ra(this, Rt, {});
  }
  addListener(t, n) {
    const r = wn(this, Rt)[t];
    return r === void 0 ? wn(this, Rt)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = wn(this, Rt)[t];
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
    Pa(this, Rt, {});
  }
  removeListener(t, n) {
    const r = wn(this, Rt)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
Rt = new WeakMap();
let cn = {
  cursorFlags: 0,
  state: "inactive"
};
const na = new fd();
function jt() {
  return cn;
}
function lE(e) {
  return na.addListener("change", e);
}
function uE(e) {
  const t = cn, n = { ...cn };
  n.cursorFlags = e, cn = n, na.emit("change", {
    prev: t,
    next: n
  });
}
function ln(e) {
  const t = cn;
  cn = e, na.emit("change", {
    prev: t,
    next: e
  });
}
const dE = (e) => e, Io = () => {
}, hd = 1, md = 2, pd = 4, gd = 8, nc = 3, rc = 12;
let br;
function oc() {
  return br === void 0 && (br = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (br = !0)), br;
}
function fE({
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
        if (e && oc()) {
          const s = (e & hd) !== 0, a = (e & md) !== 0, i = (e & pd) !== 0, c = (e & gd) !== 0;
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
    return oc() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const sc = /* @__PURE__ */ new WeakMap();
function ra(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = sc.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = jt();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = fE({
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
  sc.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let ht = /* @__PURE__ */ new Map();
const yd = new fd();
function hE(e) {
  ht = new Map(ht), ht.delete(e);
}
function ac(e, t) {
  for (const [n] of ht)
    if (n.id === e)
      return n;
}
function At(e, t) {
  for (const [n, r] of ht)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function Yt() {
  return ht;
}
function oa(e, t) {
  return yd.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function Tt(e, t, n) {
  const r = ht.get(e);
  ht = new Map(ht), ht.set(e, t), yd.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function bd(e) {
  const t = jt();
  let n = !1;
  switch (t.state) {
    case "active":
      ln({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (ra(e), n = !0, t.hitRegions.forEach((r) => {
        const o = At(r.group.id, !0);
        Tt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function ic(e) {
  e.defaultPrevented || bd(e.currentTarget);
}
function mE(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const s of t) {
    const a = ud(n, s.rect);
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
function pE(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function gE(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: uc(e),
    b: uc(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  De(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: lc(cc(n.a)),
    b: lc(cc(n.b))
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
const yE = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function bE(e) {
  const t = getComputedStyle(wd(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function wE(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || bE(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || yE.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function cc(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (De(n, "Missing node"), wE(n)) return n;
  }
  return null;
}
function lc(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function uc(e) {
  const t = [];
  for (; e; )
    t.push(e), e = wd(e);
  return t;
}
function wd(e) {
  const { parentNode: t } = e;
  return pE(t) ? t.host : t;
}
function vE(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function kE({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!ld(n) || n.contains(e) || e.contains(n))
    return !0;
  if (gE(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (vE(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function sa(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const s = dd(o), a = mE(o.orientation, s, {
      x: e.clientX,
      y: e.clientY
    });
    a && a.distance.x <= 0 && a.distance.y <= 0 && kE({
      groupElement: o.element,
      hitRegion: a.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(a.hitRegion);
  }), n;
}
function SE(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function Ve(e, t, n = 0) {
  return Math.abs(Ze(e) - Ze(t)) <= n;
}
function ft(e, t) {
  return Ve(e, t) ? 0 : e > t ? 1 : -1;
}
function on({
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
  if (ft(r, c) < 0)
    if (s) {
      const l = (o + c) / 2;
      ft(r, l) < 0 ? r = o : r = c;
    } else
      r = c;
  return r = Math.min(i, r), r = Ze(r), r;
}
function qn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: s
}) {
  if (Ve(e, 0))
    return t;
  const a = s === "imperative-api", i = Object.values(t), c = Object.values(o), l = [...i], [u, d] = r;
  De(u != null, "Invalid first pivot index"), De(d != null, "Invalid second pivot index");
  let f = 0;
  switch (s) {
    case "keyboard": {
      {
        const b = e < 0 ? d : u, p = n[b];
        De(
          p,
          `Panel constraints not found for index ${b}`
        );
        const {
          collapsedSize: w = 0,
          collapsible: y,
          minSize: v = 0
        } = p;
        if (y) {
          const g = i[b];
          if (De(
            g != null,
            `Previous layout not found for panel index ${b}`
          ), Ve(g, w)) {
            const S = v - g;
            ft(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      {
        const b = e < 0 ? u : d, p = n[b];
        De(
          p,
          `No panel constraints found for index ${b}`
        );
        const {
          collapsedSize: w = 0,
          collapsible: y,
          minSize: v = 0
        } = p;
        if (y) {
          const g = i[b];
          if (De(
            g != null,
            `Previous layout not found for panel index ${b}`
          ), Ve(g, v)) {
            const S = g - w;
            ft(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      break;
    }
    default: {
      const b = e < 0 ? d : u, p = n[b];
      De(
        p,
        `Panel constraints not found for index ${b}`
      );
      const w = i[b], { collapsible: y, collapsedSize: v, minSize: g } = p;
      if (y && ft(w, g) < 0)
        if (e > 0) {
          const S = g - v, T = S / 2, M = w + e;
          ft(M, g) < 0 && (e = ft(e, T) <= 0 ? 0 : S);
        } else {
          const S = g - v, T = 100 - S / 2, M = w - e;
          ft(M, g) < 0 && (e = ft(100 + e, T) > 0 ? 0 : -S);
        }
      break;
    }
  }
  {
    const b = e < 0 ? 1 : -1;
    let p = e < 0 ? d : u, w = 0;
    for (; ; ) {
      const v = i[p];
      De(
        v != null,
        `Previous layout not found for panel index ${p}`
      );
      const g = on({
        overrideDisabledPanels: a,
        panelConstraints: n[p],
        prevSize: v,
        size: 100
      }) - v;
      if (w += g, p += b, p < 0 || p >= n.length)
        break;
    }
    const y = Math.min(Math.abs(e), Math.abs(w));
    e = e < 0 ? 0 - y : y;
  }
  {
    let b = e < 0 ? u : d;
    for (; b >= 0 && b < n.length; ) {
      const p = Math.abs(e) - Math.abs(f), w = i[b];
      De(
        w != null,
        `Previous layout not found for panel index ${b}`
      );
      const y = w - p, v = on({
        overrideDisabledPanels: a,
        panelConstraints: n[b],
        prevSize: w,
        size: y
      });
      if (!Ve(w, v) && (f += w - v, l[b] = v, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? b-- : b++;
    }
  }
  if (SE(c, l))
    return o;
  {
    const b = e < 0 ? d : u, p = i[b];
    De(
      p != null,
      `Previous layout not found for panel index ${b}`
    );
    const w = p + f, y = on({
      overrideDisabledPanels: a,
      panelConstraints: n[b],
      prevSize: p,
      size: w
    });
    if (l[b] = y, !Ve(y, w)) {
      let v = w - y, g = e < 0 ? d : u;
      for (; g >= 0 && g < n.length; ) {
        const S = l[g];
        De(
          S != null,
          `Previous layout not found for panel index ${g}`
        );
        const T = S + v, M = on({
          overrideDisabledPanels: a,
          panelConstraints: n[g],
          prevSize: S,
          size: T
        });
        if (Ve(S, M) || (v -= M - S, l[g] = M), Ve(v, 0))
          break;
        e > 0 ? g-- : g++;
      }
    }
  }
  const m = Object.values(l).reduce(
    (b, p) => p + b,
    0
  );
  if (!Ve(m, 100, 0.1))
    return o;
  const k = Object.keys(o);
  return l.reduce((b, p, w) => (b[k[w]] = p, b), {});
}
function Wt(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || ft(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function qt({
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
  if (!Ve(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      De(c != null, `No layout data found for index ${i}`);
      const l = 100 / o * c;
      r[i] = l;
    }
  let s = 0;
  for (let i = 0; i < t.length; i++) {
    const c = n[i];
    De(c != null, `No layout data found for index ${i}`);
    const l = r[i];
    De(l != null, `No layout data found for index ${i}`);
    const u = on({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: c,
      size: l
    });
    l != u && (s += l - u, r[i] = u);
  }
  if (!Ve(s, 0))
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      De(c != null, `No layout data found for index ${i}`);
      const l = c + s, u = on({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: c,
        size: l
      });
      if (c !== u && (s -= u - c, r[i] = u, Ve(s, 0)))
        break;
    }
  const a = Object.keys(e);
  return r.reduce((i, c, l) => (i[a[l]] = c, i), {});
}
function vd({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const c = Yt();
    for (const [
      l,
      {
        defaultLayoutDeferred: u,
        derivedPanelConstraints: d,
        layout: f,
        groupSize: m,
        separatorToPanels: k
      }
    ] of c)
      if (l.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: l,
          groupSize: m,
          layout: f,
          separatorToPanels: k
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
    const f = s(), m = l.findIndex((p) => p.id === t), k = m === 0, b = m === l.length - 1;
    if (b && c < f && (k || l.slice(0, m).every((p, w) => {
      const y = d[w];
      return (y == null ? void 0 : y.collapsible) && Ve(y.collapsedSize, u[y.panelId]);
    }))) {
      const p = l.slice(0, m).reduce((w, y) => w + u[y.id], 0);
      return {
        ...u,
        [t]: Ze(100 - p)
      };
    }
    return qn({
      delta: b ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: b ? [m - 1, m] : [m, m + 1],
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
      groupSize: m,
      layout: k,
      separatorToPanels: b
    } = n(), p = a({
      nextSize: c,
      panels: f.panels,
      prevLayout: k,
      derivedPanelConstraints: d
    }), w = qt({
      layout: p,
      panelConstraints: d
    });
    Wt(k, w) || Tt(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: m,
      layout: w,
      separatorToPanels: b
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
        let m = d.expandToSize ?? u;
        m === 0 && (m = 1), i(m);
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
      return c && Ve(l, u);
    },
    resize: (c) => {
      const { group: l } = n(), { element: u } = o(), d = hn({ group: l }), f = _n({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), m = Ze(f / d * 100);
      i(m);
    }
  };
}
function dc(e) {
  if (e.defaultPrevented)
    return;
  const t = Yt();
  sa(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, s = vd({
          groupId: n.group.id,
          panelId: r.id
        });
        s && o !== void 0 && (s.resize(o), e.preventDefault());
      }
    }
  });
}
function Mr(e) {
  const t = Yt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function kd({
  groupId: e
}) {
  const t = () => {
    const n = Yt();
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
      } = t(), l = qt({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (Wt(i, l) || Tt(s, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: a,
        layout: l,
        separatorToPanels: c
      }), l);
    }
  };
}
function $t(e, t) {
  const n = Mr(e), r = At(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  De(o, "Matching separator not found");
  const s = r.separatorToPanels.get(o);
  De(s, "Matching panels not found");
  const a = s.map((u) => n.panels.indexOf(u)), i = kd({ groupId: n.id }).getLayout(), c = qn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: a,
    prevLayout: i,
    trigger: "keyboard"
  }), l = qt({
    layout: c,
    panelConstraints: r.derivedPanelConstraints
  });
  Wt(i, l) || Tt(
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
function fc(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = Mr(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && $t(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && $t(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && $t(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && $t(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), $t(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = Mr(t), o = At(r.id, !0), { derivedPanelConstraints: s, layout: a, separatorToPanels: i } = o, c = r.separators.find(
          (f) => f.element === t
        );
        De(c, "Matching separator not found");
        const l = i.get(c);
        De(l, "Matching panels not found");
        const u = l[0], d = s.find(
          (f) => f.panelId === u.id
        );
        if (De(d, "Panel metadata not found"), d.collapsible) {
          const f = a[u.id], m = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          $t(t, m - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = Mr(t).separators.map(
          (a) => a.element
        ), o = Array.from(r).findIndex(
          (a) => a === e.currentTarget
        );
        De(o !== null, "Index not found");
        const s = e.shiftKey ? o > 0 ? o - 1 : r.length - 1 : o + 1 < r.length ? o + 1 : 0;
        r[s].focus({
          preventScroll: !0
        });
        break;
      }
      case "Home": {
        e.preventDefault(), $t(t, -100);
        break;
      }
    }
}
function hc(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Yt(), n = sa(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((s) => {
    s.separator && (o || (o = !0, s.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const a = t.get(s.group);
    a && r.set(s.group, a.layout);
  }), ln({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function Sd({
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
    const { group: u, groupSize: d } = l, { orientation: f, panels: m } = u, { disableCursor: k } = u.mutableState;
    let b = 0;
    s ? f === "horizontal" ? b = (t.clientX - s.x) / d * 100 : b = (t.clientY - s.y) / d * 100 : f === "horizontal" ? b = t.clientX < 0 ? -100 : 100 : b = t.clientY < 0 ? -100 : 100;
    const p = r.get(u), w = o.get(u);
    if (!p || !w)
      return;
    const {
      defaultLayoutDeferred: y,
      derivedPanelConstraints: v,
      groupSize: g,
      layout: S,
      separatorToPanels: T
    } = w;
    if (v && S && T) {
      const M = qn({
        delta: b,
        initialLayout: p,
        panelConstraints: v,
        pivotIndices: l.panels.map((A) => m.indexOf(A)),
        prevLayout: S,
        trigger: "mouse-or-touch"
      });
      if (Wt(M, S)) {
        if (b !== 0 && !k)
          switch (f) {
            case "horizontal": {
              i |= b < 0 ? hd : md;
              break;
            }
            case "vertical": {
              i |= b < 0 ? pd : gd;
              break;
            }
          }
      } else
        Tt(l.group, {
          defaultLayoutDeferred: y,
          derivedPanelConstraints: v,
          groupSize: g,
          layout: M,
          separatorToPanels: T
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= a & nc : c |= i & nc, t.movementY === 0 ? c |= a & rc : c |= i & rc, uE(c), ra(e);
}
function mc(e) {
  const t = Yt(), n = jt();
  switch (n.state) {
    case "active":
      Sd({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function pc(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = jt(), n = Yt();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        ln({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((s) => {
          const a = At(s.group.id, !0);
          Tt(s.group, a, {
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
      Sd({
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
      const s = sa(e, n);
      s.length === 0 ? t.state !== "inactive" && ln({
        cursorFlags: 0,
        state: "inactive"
      }) : ln({
        cursorFlags: 0,
        hitRegions: s,
        state: "hover"
      }), ra(e.currentTarget);
      break;
    }
  }
}
function gc(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (jt().state) {
      case "hover":
        ln({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function yc(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || bd(e.currentTarget) && e.preventDefault();
}
function bc(e) {
  let t = 0, n = 0;
  const r = {};
  for (const s of e)
    if (s.defaultSize !== void 0) {
      t++;
      const a = Ze(s.defaultSize);
      n += a, r[s.panelId] = a;
    } else
      r[s.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const s = Ze((100 - n) / o);
    for (const a of e)
      a.defaultSize === void 0 && (r[a.panelId] = s);
  }
  return r;
}
function TE(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((c) => c.element === t);
  if (!r || !r.onResize)
    return;
  const o = hn({ group: e }), s = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, a = r.mutableValues.prevSize, i = {
    asPercentage: Ze(s / o * 100),
    inPixels: s
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, a);
}
function EE(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function ME({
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
        const m = f / 100 * n, k = Ze(
          m / t * 100
        );
        i.set(d.id, k), o += k;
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
      u[d] = Ze(
        f / s * l
      );
    }
  else {
    const d = Ze(
      l / c.length
    );
    for (const f of c)
      u[f] = d;
  }
  return u;
}
function xE(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Qt = /* @__PURE__ */ new Map();
function RE(e) {
  let t = !0;
  De(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = new n((k) => {
    for (const b of k) {
      const { borderBoxSize: p, target: w } = b;
      if (w === e.element) {
        if (t) {
          const y = hn({ group: e });
          if (y === 0)
            return;
          const v = At(e.id);
          if (!v)
            return;
          const g = vs(e), S = v.defaultLayoutDeferred ? bc(g) : v.layout, T = ME({
            group: e,
            nextGroupSize: y,
            prevGroupSize: v.groupSize,
            prevLayout: S
          }), M = qt({
            layout: T,
            panelConstraints: g
          });
          if (!v.defaultLayoutDeferred && Wt(v.layout, M) && EE(
            v.derivedPanelConstraints,
            g
          ) && v.groupSize === y)
            return;
          Tt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: g,
            groupSize: y,
            layout: M,
            separatorToPanels: v.separatorToPanels
          });
        }
      } else
        TE(e, w, p);
    }
  });
  s.observe(e.element), e.panels.forEach((k) => {
    De(
      !r.has(k.id),
      `Panel ids must be unique; id "${k.id}" was used more than once`
    ), r.add(k.id), k.onResize && s.observe(k.element);
  });
  const a = hn({ group: e }), i = vs(e), c = e.panels.map(({ id: k }) => k).join(",");
  let l = e.mutableState.defaultLayout;
  l && (xE(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? bc(i), d = qt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Qt.set(
    f,
    (Qt.get(f) ?? 0) + 1
  );
  const m = /* @__PURE__ */ new Map();
  return dd(e).forEach((k) => {
    k.separator && m.set(k.separator, k.panels);
  }), Tt(e, {
    defaultLayoutDeferred: a === 0,
    derivedPanelConstraints: i,
    groupSize: a,
    layout: d,
    separatorToPanels: m
  }), e.separators.forEach((k) => {
    De(
      !o.has(k.id),
      `Separator ids must be unique; id "${k.id}" was used more than once`
    ), o.add(k.id), k.element.addEventListener("keydown", fc);
  }), Qt.get(f) === 1 && (f.addEventListener("contextmenu", ic, !0), f.addEventListener("dblclick", dc, !0), f.addEventListener("pointerdown", hc, !0), f.addEventListener("pointerleave", mc), f.addEventListener("pointermove", pc), f.addEventListener("pointerout", gc), f.addEventListener("pointerup", yc, !0)), function() {
    t = !1, Qt.set(
      f,
      Math.max(0, (Qt.get(f) ?? 0) - 1)
    ), hE(e), e.separators.forEach((k) => {
      k.element.removeEventListener("keydown", fc);
    }), Qt.get(f) || (f.removeEventListener(
      "contextmenu",
      ic,
      !0
    ), f.removeEventListener(
      "dblclick",
      dc,
      !0
    ), f.removeEventListener(
      "pointerdown",
      hc,
      !0
    ), f.removeEventListener("pointerleave", mc), f.removeEventListener("pointermove", pc), f.removeEventListener("pointerout", gc), f.removeEventListener("pointerup", yc, !0)), s.disconnect();
  };
}
function PE() {
  const [e, t] = N({}), n = L(() => t({}), []);
  return [e, n];
}
function aa(e) {
  const t = Hc();
  return `${e ?? t}`;
}
const Jt = typeof window < "u" ? Ae : O;
function On(e) {
  const t = I(e);
  return Jt(() => {
    t.current = e;
  }, [e]), L(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function ia(...e) {
  return On((t) => {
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
function ca(e) {
  const t = I({ ...e });
  return Jt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const Td = Kt(null);
function IE(e, t) {
  const n = I({
    getLayout: () => ({}),
    setLayout: dE
  });
  Rs(t, () => n.current, []), Jt(() => {
    Object.assign(
      n.current,
      kd({ groupId: e })
    );
  });
}
function Ed({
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
  ...m
}) {
  const k = I({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), b = On((E) => {
    Wt(k.current.onLayoutChange, E) || (k.current.onLayoutChange = E, c == null || c(E));
  }), p = On(
    (E, x) => {
      Wt(k.current.onLayoutChanged, E) || (k.current.onLayoutChanged = E, l == null || l(E, { isUserInteraction: x }));
    }
  ), w = aa(i), y = I(null), [v, g] = PE(), S = I({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), T = ia(y, s);
  IE(w, a);
  const M = On(
    (E, x) => {
      const _ = jt(), D = ac(E), C = At(E);
      if (C) {
        let U = !1;
        switch (_.state) {
          case "active": {
            U = _.hitRegions.some(
              (K) => K.group === D
            );
            break;
          }
        }
        return {
          flexGrow: C.layout[x] ?? 1,
          pointerEvents: U ? "none" : void 0
        };
      }
      if (n != null && n[x])
        return {
          flexGrow: n == null ? void 0 : n[x]
        };
    }
  ), A = ca({
    defaultLayout: n,
    disableCursor: r
  }), P = q(
    () => ({
      get disableCursor() {
        return !!A.disableCursor;
      },
      getPanelStyles: M,
      id: w,
      orientation: u,
      registerPanel: (E) => {
        const x = S.current;
        return x.panels = ks(u, [
          ...x.panels,
          E
        ]), g(), () => {
          x.panels = x.panels.filter(
            (_) => _ !== E
          ), g();
        };
      },
      registerSeparator: (E) => {
        const x = S.current;
        return x.separators = ks(u, [
          ...x.separators,
          E
        ]), g(), () => {
          x.separators = x.separators.filter(
            (_) => _ !== E
          ), g();
        };
      },
      updatePanelProps: (E, { disabled: x }) => {
        const _ = S.current.panels.find(
          (U) => U.id === E
        );
        _ && (_.panelConstraints.disabled = x);
        const D = ac(w), C = At(w);
        D && C && Tt(D, {
          ...C,
          derivedPanelConstraints: vs(D)
        });
      },
      updateSeparatorProps: (E, {
        disabled: x,
        disableDoubleClick: _
      }) => {
        const D = S.current.separators.find(
          (C) => C.id === E
        );
        D && (D.disabled = x, D.disableDoubleClick = _);
      }
    }),
    [M, w, g, u, A]
  ), R = I(null);
  return Jt(() => {
    const E = y.current;
    if (E === null)
      return;
    const x = S.current;
    let _;
    if (A.defaultLayout !== void 0 && Object.keys(A.defaultLayout).length === x.panels.length) {
      _ = {};
      for (const oe of x.panels) {
        const Q = A.defaultLayout[oe.id];
        Q !== void 0 && (_[oe.id] = Q);
      }
    }
    const D = {
      disabled: !!o,
      element: E,
      id: w,
      mutableState: {
        defaultLayout: _,
        disableCursor: !!A.disableCursor,
        expandedPanelSizes: S.current.lastExpandedPanelSizes,
        layouts: S.current.layouts
      },
      orientation: u,
      panels: x.panels,
      resizeTargetMinimumSize: x.resizeTargetMinimumSize,
      separators: x.separators
    };
    R.current = D;
    const C = RE(D), { defaultLayoutDeferred: U, derivedPanelConstraints: K, layout: Y } = At(D.id, !0);
    !U && K.length > 0 && (b(Y), p(Y, !1));
    const te = oa(w, (oe) => {
      const { defaultLayoutDeferred: Q, derivedPanelConstraints: ue, layout: me } = oe.next;
      if (Q || ue.length === 0)
        return;
      const ve = D.panels.map(({ id: de }) => de).join(",");
      D.mutableState.layouts[ve] = me, ue.forEach((de) => {
        if (de.collapsible) {
          const { layout: xe } = oe.prev ?? {};
          if (xe) {
            const ye = Ve(
              de.collapsedSize,
              me[de.panelId]
            ), ce = Ve(
              de.collapsedSize,
              xe[de.panelId]
            );
            ye && !ce && (D.mutableState.expandedPanelSizes[de.panelId] = xe[de.panelId]);
          }
        }
      });
      const G = jt().state !== "active";
      b(me), G && p(me, oe.isUserInteraction);
    });
    return () => {
      R.current = null, C(), te();
    };
  }, [
    o,
    w,
    p,
    b,
    u,
    v,
    A
  ]), O(() => {
    const E = R.current;
    E && (E.mutableState.defaultLayout = n, E.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(Td.Provider, { value: P, children: /* @__PURE__ */ h(
    "div",
    {
      ...m,
      className: t,
      "data-group": !0,
      "data-testid": w,
      id: w,
      ref: T,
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
Ed.displayName = "Group";
function la() {
  const e = St(Td);
  return De(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function NE(e, t) {
  const { id: n } = la(), r = I({
    collapse: Io,
    expand: Io,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: Io
  });
  Rs(t, () => r.current, []), Jt(() => {
    Object.assign(
      r.current,
      vd({ groupId: n, panelId: e })
    );
  });
}
function Ss({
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
  style: m,
  ...k
}) {
  const b = !!c, p = aa(c), w = ca({
    disabled: s
  }), y = I(null), v = ia(y, a), {
    getPanelStyles: g,
    id: S,
    orientation: T,
    registerPanel: M,
    updatePanelProps: A
  } = la(), P = d !== null, R = On(
    (D, C, U) => {
      d == null || d(D, c, U);
    }
  );
  Jt(() => {
    const D = y.current;
    if (D !== null) {
      const C = {
        element: D,
        id: p,
        idIsStable: b,
        mutableValues: {
          expandToSize: void 0,
          prevSize: void 0
        },
        onResize: P ? R : void 0,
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
      return M(C);
    }
  }, [
    i,
    n,
    r,
    o,
    P,
    p,
    b,
    l,
    u,
    R,
    M,
    w
  ]), O(() => {
    A(p, { disabled: s });
  }, [s, p, A]), NE(p, f);
  const E = () => {
    const D = g(S, p);
    if (D)
      return JSON.stringify(D);
  }, x = Vt(
    (D) => oa(S, D),
    E,
    E
  );
  let _;
  return x ? _ = JSON.parse(x) : o !== void 0 ? _ = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : _ = { flexGrow: 1 }, /* @__PURE__ */ h(
    "div",
    {
      ...k,
      "data-disabled": s || void 0,
      "data-panel": !0,
      "data-testid": p,
      id: p,
      ref: v,
      style: {
        ...AE,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ..._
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
            touchAction: T === "horizontal" ? "pan-y" : "pan-x"
          },
          children: e
        }
      )
    }
  );
}
Ss.displayName = "Panel";
const AE = {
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
function _E({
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
    s = qt({
      layout: qn({
        delta: l - a,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = qt({
      layout: qn({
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
function Md({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: s,
  style: a,
  ...i
}) {
  const c = aa(s), l = ca({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = N({}), [f, m] = N("inactive"), [k, b] = N(!1), p = I(null), w = ia(p, o), {
    disableCursor: y,
    id: v,
    orientation: g,
    registerSeparator: S,
    updateSeparatorProps: T
  } = la(), M = g === "horizontal" ? "vertical" : "horizontal";
  Jt(() => {
    const R = p.current;
    if (R !== null) {
      const E = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: R,
        id: c
      }, x = S(E), _ = lE(
        (C) => {
          m(
            C.next.state !== "inactive" && C.next.hitRegions.some(
              (U) => U.separator === E
            ) ? C.next.state : "inactive"
          );
        }
      ), D = oa(
        v,
        (C) => {
          const { derivedPanelConstraints: U, layout: K, separatorToPanels: Y } = C.next, te = Y.get(E);
          if (te) {
            const oe = te[0], Q = te.indexOf(oe);
            d(
              _E({
                layout: K,
                panelConstraints: U,
                panelId: oe.id,
                panelIndex: Q
              })
            );
          }
        }
      );
      return () => {
        _(), D(), x();
      };
    }
  }, [v, c, S, l]), O(() => {
    T(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, T]);
  let A;
  n && !y && (A = "not-allowed");
  let P;
  if (n)
    P = "disabled";
  else
    switch (f) {
      case "active": {
        P = "active";
        break;
      }
      default:
        k ? P = "focus" : P = f;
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
      "data-separator": P,
      "data-testid": c,
      id: c,
      onBlur: () => b(!1),
      onFocus: () => b(!0),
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
Md.displayName = "Separator";
const ua = 30, da = 65, Kn = 50, LE = 100 - da, $E = 100 - ua;
function CE(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(da, Math.max(ua, t)) : Kn;
}
function fa(e) {
  return 100 - e;
}
function en(e) {
  return `${e}%`;
}
const ha = "reader-document", Vn = "reader-assistant", xd = "retainpdf.reader.ai-split-layout.v1", OE = {
  [ha]: fa(Kn),
  [Vn]: Kn
};
function ma(e) {
  const t = CE(e == null ? void 0 : e[Vn]);
  return {
    [ha]: fa(t),
    [Vn]: t
  };
}
function DE() {
  try {
    const e = JSON.parse(localStorage.getItem(xd) || "null");
    return ma(e);
  } catch {
    return OE;
  }
}
function FE(e) {
  try {
    localStorage.setItem(xd, JSON.stringify(ma(e)));
  } catch {
  }
}
function No(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = ma(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[Vn]}vw`
  );
}
function BE() {
  const e = I(null), [t] = N(DE);
  Ae(() => {
    const o = e.current;
    return No(o, t), () => {
      var s;
      (s = o == null ? void 0 : o.closest(".reader-react-root")) == null || s.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = L((o) => {
    No(e.current, o);
  }, []), r = L((o, s) => {
    No(e.current, o), s.isUserInteraction && FE(o);
  }, []);
  return /* @__PURE__ */ $(
    Ed,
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
          Ss,
          {
            id: ha,
            defaultSize: en(fa(Kn)),
            minSize: en(LE),
            maxSize: en($E)
          }
        ),
        /* @__PURE__ */ h(
          Md,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          Ss,
          {
            id: Vn,
            defaultSize: en(Kn),
            minSize: en(ua),
            maxSize: en(da)
          }
        )
      ]
    }
  );
}
function zE({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = N(!1);
  if (O(() => {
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
    n ? /* @__PURE__ */ h(J, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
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
function HE({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: s = !1,
  onRetry: a
}) {
  return !e && !t ? /* @__PURE__ */ h(zE, { regionsFailed: o, metadataFailed: s, onRetry: a }) : /* @__PURE__ */ $(Ne, { children: [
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
      a ? /* @__PURE__ */ h(J, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: a, children: "重试" }) : null
    ] }) : null
  ] });
}
function UE(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function jE(e) {
  return e.split(/ · | \/ /).map((t) => ({ text: t, key: /^[^\u4e00-\u9fff]+$/.test(t) || /^[A-Z][a-z]+ ?\+/.test(t) }));
}
function WE() {
  const [e, t] = N(!1), n = Hc(), r = I(null), o = rr(), s = q(() => [...Vp, ...jb(o)], [o]);
  return O(() => {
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
  }, [e]), O(() => {
    const a = (i) => {
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || UE(i.target)) return;
      const c = i.key;
      if (c === "?" || c === "h" || c === "H" || c === "/") {
        if (c === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((l) => !l);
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
        children: /* @__PURE__ */ h(ol, { ...Te, "aria-hidden": !0 })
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
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-keys", children: jE(i.keys).map(({ text: c, key: l }) => l ? /* @__PURE__ */ h("kbd", { children: c }, c) : /* @__PURE__ */ h("em", { children: c }, c)) }),
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-desc", children: i.desc })
            ] }, `${a.title}-${i.keys}`)) })
          ] }, a.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const qE = ["source", "sideBySide", "translated"], KE = { source: "", translated: "", sideBySide: "" };
function VE(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = xr(e.sourceUrl), n = xr(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return fh({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function XE(e) {
  const [t, n] = N(() => /* @__PURE__ */ new Set()), r = q(
    () => e ? VE(e) : KE,
    [e]
  ), o = q(
    () => qE.filter((a) => !(e != null && e.sourceOnly && a !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), s = L(async (a) => {
    if (!e) return;
    const i = xr(r[a]);
    if (!(!i || t.has(a)))
      try {
        const c = e.jobId ? dh(a, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${a}.pdf`;
        await hh(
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
        mh(l), n((u) => {
          const d = new Set(u);
          return d.delete(a), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: s };
}
const YE = {
  source: Kc,
  sideBySide: Vc,
  translated: Xc
}, JE = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function GE(e) {
  const t = et(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: s, handleDownload: a } = XE(n);
  return /* @__PURE__ */ h("div", { className: "reader-download-actions", role: "group", "aria-label": "下载 PDF", children: o.map((i) => {
    const c = uf[i], l = xr(r[i]), u = s.has(i), d = !!l && !u, f = d ? "" : df(i, r), m = YE[i];
    return /* @__PURE__ */ $(
      "button",
      {
        type: "button",
        id: `reader-download-${i}`,
        className: `reader-download-action${u ? " is-busy" : ""}`,
        disabled: !d,
        "aria-label": d ? `下载${c.label}` : f,
        onClick: () => {
          a(i);
        },
        children: [
          /* @__PURE__ */ h(m, { ...Te, "aria-hidden": !0 }),
          /* @__PURE__ */ $("span", { className: "reader-download-action-text", children: [
            /* @__PURE__ */ $("span", { className: "reader-download-action-label", children: [
              JE[i],
              " PDF"
            ] }),
            f ? /* @__PURE__ */ h("span", { className: "reader-download-action-reason", children: f }) : null
          ] })
        ]
      },
      i
    );
  }) });
}
const ZE = "retainpdf:reader:bookmarks:v1:", QE = 200;
function pa() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Rd(e) {
  const t = `${e || ""}`.trim();
  return t ? `${ZE}${t}` : "";
}
function eM(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function Dn(e, t = pa()) {
  const n = Rd(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const s of Array.isArray(r) ? r : []) {
      const a = eM(s);
      a && !o.has(a.page) && o.set(a.page, a);
    }
    return [...o.values()].sort((s, a) => s.page - a.page);
  } catch {
    return [];
  }
}
const Ts = /* @__PURE__ */ new Set();
function tM(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Ts.add(n), () => {
    Ts.delete(n);
  };
}
function Es(e, t, n) {
  const r = Rd(e), o = [...t].sort((s, a) => s.page - a.page).slice(0, QE);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...Ts]) s(e);
  return o;
}
function nM(e, t, n = "", { storage: r = pa(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const s = Dn(e, r), a = Math.floor(Number(t));
  return !Number.isFinite(a) || a < 1 ? s : s.some((i) => i.page === a) ? Es(e, s.filter((i) => i.page !== a), r) : Es(e, [...s, { page: a, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function rM(e, t, n = pa()) {
  return Es(e, Dn(e, n).filter((r) => r.page !== t), n);
}
function Pd(e, t) {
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
function ro(e, t) {
  const [n, r] = N(() => Dn(e));
  O(() => (r(Dn(e)), tM(e, () => r(Dn(e)))), [e]);
  const o = L((a) => {
    r(nM(e, a, Pd(t, a)));
  }, [e, t]), s = L((a) => r(rM(e, a)), [e]);
  return { bookmarks: n, toggle: o, remove: s };
}
function oM({ filled: e }) {
  return e ? /* @__PURE__ */ h(Wf, { ...Te, "aria-hidden": !0 }) : /* @__PURE__ */ h(qf, { ...Te, "aria-hidden": !0 });
}
function sM({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o }) {
  const { bookmarks: s, toggle: a } = ro(e, o);
  if (!e || r <= 0) return null;
  const i = Math.min(Math.max(t, 1), r), c = s.find((d) => d.page >= i && d.page <= Math.max(i, n)), l = !!c, u = (c == null ? void 0 : c.page) ?? i;
  return /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ h(
    Ot,
    {
      className: `reader-react-hud-btn reader-bookmark-mark${l ? " is-marked" : ""}`,
      "aria-pressed": l,
      "aria-label": l ? `取消第 ${u} 页的书签` : `给第 ${u} 页加书签`,
      title: l ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => a(u),
      children: /* @__PURE__ */ h(oM, { filled: l })
    }
  ) });
}
const wc = ["ask"];
function aM(e) {
  const t = (n) => {
    const r = wc.indexOf(n.id);
    return r < 0 ? wc.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
const Xn = Kt(null), iM = ["ink", "ask"];
function un({
  place: e,
  active: t = null,
  extensions: n = no,
  without: r,
  only: o,
  off: s
}) {
  const a = e === "side" ? aM(n) : n, [i, c] = N(null), l = rr(), u = St(Xn), d = e === "compare" || u == null ? void 0 : u.part, f = (y) => !d || !!o || iM.includes(y) === (d === "bar"), m = (y) => {
    var v;
    return (((v = l.find((g) => g.id === y)) == null ? void 0 : v.contribution.toolbarItems) ?? []).filter((g) => (g.place ?? "side") === e && !(r != null && r.includes(g.key)) && (!o || o.includes(g.key)) && f(g.key));
  }, k = () => c(null), b = (() => {
    if (!i) return null;
    for (const { id: y } of a)
      for (const v of m(y)) {
        if (`${y}:${v.key}:popup` === i && v.popup) return v.popup(k);
        if (`${y}:${v.key}:dropdown` === i && v.dropdown) return v.dropdown(k);
      }
    return null;
  })(), p = I(null);
  O(() => {
    if (!i) return;
    const y = (g) => {
      var S;
      (S = p.current) != null && S.contains(g.target) || k();
    }, v = (g) => {
      g.key === "Escape" && k();
    };
    return document.addEventListener("pointerdown", y, !0), document.addEventListener("keydown", v), () => {
      document.removeEventListener("pointerdown", y, !0), document.removeEventListener("keydown", v);
    };
  }, [i]);
  const w = a.map((y) => {
    const v = m(y.id), g = e === "side" && !o && d !== "bar" ? ta([y]) : [];
    return !v.length && !g.length ? null : /* @__PURE__ */ $(Fr, { children: [
      v.map((S) => {
        var A;
        const T = `${y.id}:${S.key}`, M = S.Icon;
        return /* @__PURE__ */ $("span", { className: "reader-bar-tool-group", "data-has-dropdown": S.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ h(
            Ot,
            {
              name: d === "more" ? S.label : void 0,
              note: (A = s == null ? void 0 : s[S.key]) == null ? void 0 : A.split("：").pop(),
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": S.label,
              title: (s == null ? void 0 : s[S.key]) ?? (S.title || S.label),
              disabled: !!(s != null && s[S.key]),
              "aria-pressed": !!S.pressed || i === `${T}:popup`,
              "aria-expanded": S.popup ? i === `${T}:popup` : void 0,
              "data-bar-tool": S.key,
              onClick: () => {
                var P, R;
                if (S.popup) {
                  c((E) => E === `${T}:popup` ? null : `${T}:popup`);
                  return;
                }
                (P = S.onClick) == null || P.call(S), k(), (R = u == null ? void 0 : u.close) == null || R.call(u);
              },
              children: e === "compare" ? /* @__PURE__ */ h(zo, { ...Rr, "aria-hidden": !0 }) : S.mark ?? /* @__PURE__ */ h(M, { ...Te, "aria-hidden": !0 })
            }
          ),
          S.dropdown ? /* @__PURE__ */ h(
            J,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${S.label}：选项`,
              title: `${S.label}的选项`,
              "aria-expanded": i === `${T}:dropdown`,
              "data-bar-tool-caret": S.key,
              onClick: () => c((P) => P === `${T}:dropdown` ? null : `${T}:dropdown`),
              children: /* @__PURE__ */ h(zo, { ...Rr, "aria-hidden": !0 })
            }
          ) : null
        ] }, T);
      }),
      g.length ? /* @__PURE__ */ h(ZT, { active: t, tabs: g, named: d === "more" }) : null
    ] }, y.id);
  }).filter(Boolean);
  return w.length ? /* @__PURE__ */ $("div", { className: `reader-bar-tools is-${e}`, ref: p, role: "group", "aria-label": o ? "提问" : e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    w,
    b ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: b }) : null
  ] }) : null;
}
function cM(e, t) {
  return e.available ? t ? e.on ? "双页：书摊开看两页（S 换成一页）" : "双页：把书摊开看两页（S）" : e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function vc({ close: e, ...t }) {
  var a, i;
  const n = et(), r = (a = t.book) != null && a.on ? t.book : null;
  if (!(n != null && n.toggleDocDark) && !t.spread && !t.book) return null;
  const o = t.spread && !t.spread.available ? "对照已经是两栏" : (i = t.spread) != null && i.on && !t.spread.fits && !r ? "这里太窄，先照单页排" : void 0, s = (c) => () => {
    c(), e == null || e();
  };
  return /* @__PURE__ */ $("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
    t.spread ? /* @__PURE__ */ h(
      Ot,
      {
        name: e ? "双页" : void 0,
        note: o,
        className: "reader-react-hud-btn reader-react-hud-spread",
        "aria-pressed": t.spread.on && t.spread.available ? "true" : "false",
        "aria-label": "双页",
        title: cM(t.spread, !!r),
        disabled: !t.spread.available,
        onClick: s(t.spread.onToggle),
        children: /* @__PURE__ */ h(Kf, { ...Te, "aria-hidden": !0 })
      }
    ) : null,
    t.book ? /* @__PURE__ */ h(
      Ot,
      {
        name: e ? "书本" : void 0,
        note: t.book.available ? void 0 : "对照已经是两栏",
        className: "reader-react-hud-btn reader-react-hud-book",
        "aria-pressed": r ? "true" : "false",
        "aria-label": "书本",
        title: t.book.available ? r ? "书本：开着，再点一下换回上下滚" : "书本：桌上的一本书，抓着页边翻" : "书本：对照已经是两栏，切到原文或译文再用",
        disabled: !t.book.available,
        onClick: s(t.book.onToggle),
        children: /* @__PURE__ */ h(Vf, { ...Te, "aria-hidden": !0 })
      }
    ) : null,
    n != null && n.toggleDocDark ? /* @__PURE__ */ h(
      Ot,
      {
        name: e ? "深色文档" : void 0,
        note: r ? "书本里还不能用" : void 0,
        className: "reader-react-hud-btn reader-react-hud-doc-dark",
        "aria-pressed": n.docDark ? "true" : "false",
        "aria-label": n.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
        title: r ? "深色文档：书本里还不能用" : n.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
        disabled: !!r,
        onClick: s(n.toggleDocDark),
        children: /* @__PURE__ */ h(Xf, { ...Te, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function lM({ mode: e = "compare", ...t }) {
  var d;
  const n = et(), r = t.userZoom ?? (n == null ? void 0 : n.userZoom) ?? tr, o = t.onZoomChange ?? (n == null ? void 0 : n.onZoomChange) ?? (() => {
  }), s = (d = t.book) != null && d.on ? t.book : null, a = s ? Math.round(s.zoom * 100) : Sm(r), i = s ? !s.shut && s.zoom > 0.86 : r > kl + 1e-3, c = s ? !s.shut && s.zoom < 3.99 : r < Ar - 1e-3, l = rn(e, sn()), u = s ? "恢复刚好放得下" : l >= Ar ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）";
  return /* @__PURE__ */ $("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
    /* @__PURE__ */ h(
      J,
      {
        className: "reader-react-hud-btn",
        "aria-label": "缩小",
        disabled: !i,
        onClick: () => s ? s.onZoom(-1) : o(Hn(r, -1)),
        children: /* @__PURE__ */ h(tl, { ...Te, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ $(
      J,
      {
        className: "reader-react-hud-btn reader-react-hud-zoom-label",
        "aria-label": `${a}%，点击${u}`,
        title: u,
        onClick: () => s ? s.onZoomReset() : o(l),
        children: [
          a,
          "%"
        ]
      }
    ),
    /* @__PURE__ */ h(
      J,
      {
        className: "reader-react-hud-btn",
        "aria-label": "放大",
        disabled: !c,
        onClick: () => s ? s.onZoom(1) : o(Hn(r, 1)),
        children: /* @__PURE__ */ h(nl, { ...Te, "aria-hidden": !0 })
      }
    )
  ] });
}
function uM({ currentPage: e, pageTo: t = e, numPages: n, onGoToPage: r }) {
  const [o, s] = N(!1), [a, i] = N(`${e}`);
  O(() => {
    o || i(`${Math.min(Math.max(e, 1), Math.max(n, 1))}`);
  }, [e, n, o]);
  const c = () => {
    if (s(!1), !r || n <= 0)
      return;
    const l = Number(`${a}`.trim());
    r(Cl(l, n));
  };
  return o ? /* @__PURE__ */ $(
    "form",
    {
      className: "reader-react-hud-page-form",
      onSubmit: (l) => {
        l.preventDefault(), c();
      },
      children: [
        /* @__PURE__ */ h(
          er,
          {
            size: "sm",
            className: "reader-react-hud-page-input",
            type: "text",
            inputMode: "numeric",
            pattern: "[0-9]*",
            "aria-label": "跳转到页码",
            value: a,
            autoFocus: !0,
            onChange: (l) => i(l.target.value.replace(/[^\d]/g, "")),
            onBlur: c,
            onKeyDown: (l) => {
              l.key === "Escape" && (l.preventDefault(), s(!1), i(`${e}`));
            }
          }
        ),
        /* @__PURE__ */ $("span", { className: "reader-react-hud-page-suffix", children: [
          "/ ",
          n || "—"
        ] })
      ]
    }
  ) : /* @__PURE__ */ h(
    J,
    {
      className: "reader-react-hud-page reader-react-hud-page-btn",
      "aria-label": n > 0 ? `跳转页码，当前第 ${e} 页，共 ${n} 页` : "页码",
      title: n > 0 ? "点击输入页码跳转" : void 0,
      disabled: !r || n <= 0,
      onClick: () => {
        !r || n <= 0 || (i(`${e}`), s(!0));
      },
      children: n > 0 ? `${Math.min(e, n)}${t > e ? `–${t}` : ""} / ${n}` : "—"
    }
  );
}
const dM = 14;
function fM(e, t, n) {
  return t + 2 * (Math.max(e, n) + dM);
}
function hM(e, t, n) {
  if (e < 2 && (t[e] ?? 0) > n) return e + 1;
  for (let r = 0; r < e; r += 1) {
    const o = t[r];
    if (o !== void 0 && o <= n) return r;
  }
  return e;
}
function mM(e, t) {
  const [n, r] = N(0), o = I([]);
  Ae(() => {
    o.current = [], r(0);
  }, [t]);
  const s = () => {
    const i = e.current;
    if (!i) return;
    const c = (l) => {
      var u;
      return ((u = i.querySelector(`:scope > .reader-bottombar-${l}`)) == null ? void 0 : u.offsetWidth) ?? 0;
    };
    o.current[n] = fM(c("start"), c("center"), c("end")), r(hM(n, o.current, i.clientWidth));
  }, a = I(s);
  return a.current = s, Ae(() => {
    a.current();
  }), Ae(() => {
    const i = e.current;
    if (!i || typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => a.current());
    for (const l of [i, ...i.children]) c.observe(l);
    return () => c.disconnect();
  }, [e]), n;
}
function pM(e) {
  var m;
  const t = et(), n = bn(), { mode: r = "compare", modeControls: o } = e, s = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, a = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, i = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), c = (m = e.book) != null && m.on ? e.book : null, l = I(null), u = I(null), d = mM(l, c ? "book" : "pages"), f = /* @__PURE__ */ h(lM, { mode: r, userZoom: e.userZoom, onZoomChange: e.onZoomChange, book: e.book });
  return /* @__PURE__ */ $("footer", { className: "reader-bottombar", ref: l, "data-reader-hud": "true", "data-fit": d, "data-reader-book-open": c ? "true" : void 0, children: [
    /* @__PURE__ */ $("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        sM,
        {
          scope: e.bookmarkScope,
          currentPage: s,
          pageTo: c == null ? void 0 : c.pageTo,
          numPages: a,
          regions: t == null ? void 0 : t.regions
        }
      ) : null,
      d > 1 ? e.askSlot : null,
      e.leftSlot
    ] }),
    /* @__PURE__ */ $("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ $("div", { className: "reader-react-hud-group", "aria-label": "页码", children: [
        c ? /* @__PURE__ */ h(J, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: s <= 1 ? "合上书（←）" : "往前翻（←）", disabled: c.shut, onClick: () => c.onTurn(-1), children: /* @__PURE__ */ h(Is, { ...Te, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ h(uM, { currentPage: s, pageTo: c == null ? void 0 : c.pageTo, numPages: a, onGoToPage: i }),
        c ? /* @__PURE__ */ h(J, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: c.shut ? "翻开（→）" : "往后翻（→）", disabled: !c.shut && c.pageTo >= a, onClick: () => c.onTurn(1), children: /* @__PURE__ */ h(el, { ...Te, "aria-hidden": !0 }) }) : null
      ] }),
      c == null ? void 0 : c.tray,
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      d < 1 ? /* @__PURE__ */ h(vc, { spread: e.spread, book: e.book }) : null,
      d < 2 ? f : null
    ] }),
    /* @__PURE__ */ $("div", { className: "reader-bottombar-end", children: [
      d ? /* @__PURE__ */ h(Xn.Provider, { value: { part: "bar" }, children: e.toolsSlot }) : e.toolsSlot,
      d ? /* @__PURE__ */ h(Cb, { children: (k) => /* @__PURE__ */ $(Ne, { children: [
        d > 1 ? f : null,
        /* @__PURE__ */ h(vc, { spread: e.spread, book: e.book, close: k }),
        /* @__PURE__ */ h(Xn.Provider, { value: { part: "more", close: k }, children: e.toolsSlot }),
        /* @__PURE__ */ h(Ot, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
          var b, p;
          k(), (p = (b = u.current) == null ? void 0 : b.querySelector("button")) == null || p.click();
        }, children: /* @__PURE__ */ h(ol, { ...Te, "aria-hidden": !0 }) })
      ] }) }) : null,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", ref: u, children: /* @__PURE__ */ h(WE, {}) })
    ] })
  ] });
}
function kc(e) {
  var t, n;
  return Pl(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function gM(e) {
  const [t, n] = N(() => ({
    scope: e,
    panel: kc(We(e))
  }));
  O(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: kc(We(e))
    });
  }, [e]), O(() => {
    t.scope === e && It(t.scope, {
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
const Ms = "download-toast";
function yM({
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
function bM(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: s = NaN,
    tone: a = "progress"
  } = e;
  if (!t) {
    Bo.dismiss(Ms);
    return;
  }
  Bo.custom(
    () => /* @__PURE__ */ h(yM, { title: n, status: r, meta: o, percent: s, tone: a }),
    { id: Ms, duration: 1 / 0 }
  );
}
function wM() {
  const e = L((t) => {
    t && (t.setState = bM, t.hide = () => Bo.dismiss(Ms));
  }, []);
  return /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ h(Ef, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Sc = { itemId: null, origin: null };
function vM() {
  let e = Sc;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? Sc : { itemId: n, origin: r };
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
const Tc = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, kM = [];
function SM({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ $("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ $(J, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ h(Qc, { ...Te, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ h("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function TM({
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
  const m = ((A = et()) == null ? void 0 : A.regions) ?? kM, k = q(() => vg(m, a), [m, a]), [b, p] = N(-1);
  O(() => p(-1), [a]);
  const w = I(null), y = I(null), v = I(n);
  v.current = n, O(() => {
    if (c) return;
    const P = (E) => {
      var _, D;
      const x = E.target;
      !x || (_ = y.current) != null && _.contains(x) || (D = x.closest) != null && D.call(x, ".reader-finder-toggles, [data-finder-toggle]") || v.current();
    }, R = (E) => {
      E.key === "Escape" && v.current();
    };
    return document.addEventListener("pointerdown", P, !0), document.addEventListener("keydown", R), () => {
      document.removeEventListener("pointerdown", P, !0), document.removeEventListener("keydown", R);
    };
  }, [c]);
  const g = I(null);
  O(() => {
    var P;
    e === "search" && ((P = w.current) == null || P.focus());
  }, [e, i]), O(() => {
    var P, R, E;
    e === "search" && b >= 0 && ((E = (R = (P = g.current) == null ? void 0 : P.querySelector('[aria-current="true"]')) == null ? void 0 : R.scrollIntoView) == null || E.call(R, { block: "nearest" }));
  }, [e, b]);
  const S = (P) => {
    const R = k[P];
    R && (p(P), r(R.itemId));
  }, T = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], M = T.includes(e) ? e : "search";
  return /* @__PURE__ */ $("aside", { ref: y, className: "reader-finder", "data-finder-tab": M, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${Tc[M]}`, children: [
    /* @__PURE__ */ $("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: T.map((P) => /* @__PURE__ */ $(J, { className: "reader-finder-tab", role: "tab", "aria-selected": M === P, onClick: () => t(P), children: [
        Tc[P],
        P === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, P)) }),
      /* @__PURE__ */ h(J, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(mt, { ...Te, "aria-hidden": !0 }) })
    ] }),
    M === "bookmarks" ? l : M === "visited" ? u : M === "issues" ? d : null,
    M !== "search" ? null : /* @__PURE__ */ $(Ne, { children: [
      /* @__PURE__ */ $("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          er,
          {
            ref: w,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (P) => s(P.target.value),
            onKeyDown: (P) => {
              Xr(P.nativeEvent) || (P.key === "Enter" ? (P.preventDefault(), S(kg(b, k.length, P.shiftKey))) : P.key === "Escape" && (P.preventDefault(), c ? P.currentTarget.blur() : n())), P.stopPropagation();
            }
          }
        ),
        a ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: k.length === 0 ? "没有找到" : `${b >= 0 ? `第 ${b + 1} / ` : ""}${k.length >= 200 ? "200+ 处，只列前 200 处" : `${k.length} 处`}${b < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: g, className: "reader-finder-list", children: k.map((P, R) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ $(J, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": R === b ? "true" : void 0, onClick: () => S(R), children: [
        /* @__PURE__ */ $("span", { className: "reader-finder-entry-text", children: [
          P.snippet.slice(0, P.at),
          /* @__PURE__ */ h("mark", { children: P.snippet.slice(P.at, P.at + P.length) }),
          P.snippet.slice(P.at + P.length)
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: P.page })
      ] }) }, P.itemId)) })
    ] })
  ] });
}
const EM = { part: "bar" }, MM = ["ask"];
function xM({ active: e, margins: t = !1 }) {
  const n = et(), r = I(null), o = rr().some(({ contribution: l }) => {
    var u;
    return (u = l.margin) == null ? void 0 : u.length;
  }), s = Vk(r, [n == null ? void 0 : n.userZoom, n == null ? void 0 : n.spread, n == null ? void 0 : n.mountSource, n == null ? void 0 : n.mountTranslated, n == null ? void 0 : n.shellWidth, !!(n != null && n.toggleDocDark)].join(), t && o), [a, i] = N(!1), c = q(() => ({ part: "more", close: () => i(!1) }), []);
  return O(() => {
    if (!a) return;
    const l = () => i(!1), u = (f) => {
      var m;
      (m = r.current) != null && m.contains(f.target) || l();
    }, d = (f) => {
      f.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", u, !0), document.addEventListener("keydown", d), () => {
      document.removeEventListener("pointerdown", u, !0), document.removeEventListener("keydown", d);
    };
  }, [a]), /* @__PURE__ */ $("div", { ref: r, className: "reader-corner-menu", role: "toolbar", "aria-label": "面板和下载", "data-tight": s ? "true" : void 0, "data-open": a ? "true" : void 0, children: [
    s ? null : /* @__PURE__ */ h(Xn.Provider, { value: EM, children: /* @__PURE__ */ h(un, { place: "side", active: e }) }),
    /* @__PURE__ */ h(
      J,
      {
        className: s ? "reader-corner-grip" : "reader-bar-tool reader-corner-more",
        "aria-label": "面板和下载",
        title: s ? "面板和下载" : "批注、Markdown、白板、下载",
        "aria-expanded": a,
        "aria-pressed": a || !!e,
        onClick: () => i((l) => !l),
        children: s ? /* @__PURE__ */ h(Is, { ...Te, "aria-hidden": !0 }) : /* @__PURE__ */ h(Yc, { ...Te, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ $(
      "div",
      {
        className: "reader-bar-more-panel reader-corner-panel reader-floating-surface",
        hidden: !a,
        onClick: (l) => {
          l.target.closest("button:not([aria-expanded])") && i(!1);
        },
        children: [
          /* @__PURE__ */ $(Xn.Provider, { value: c, children: [
            s ? /* @__PURE__ */ h(un, { place: "side", only: MM }) : null,
            /* @__PURE__ */ h(un, { place: "side", active: e })
          ] }),
          /* @__PURE__ */ h("span", { className: "reader-corner-sep", "aria-hidden": !0 }),
          /* @__PURE__ */ h(GE, {})
        ]
      }
    )
  ] });
}
function RM(e) {
  const [t, n] = N([]);
  return O(() => {
    n((a) => a.length ? [] : a);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = Qe().loadIssues;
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
function PM(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let s = e.length - 1; s >= 0; s -= 1) if (e[s].page <= n) return s;
    return e.length - 1;
  }
  const o = e.findIndex((s) => s.page >= n);
  return o >= 0 ? o : 0;
}
const IM = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, NM = ["failed", "content", "layout"];
function AM(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function _M(e, t, n) {
  const r = RM(e), [o, s] = N(-1);
  O(() => s(-1), [r]);
  const a = L((c) => {
    const l = r[c];
    !l || !n || (s(c), n(l.readerItemId));
  }, [r, n]), i = I({ issues: r, last: o, currentPage: t, goTo: a });
  return i.current = { issues: r, last: o, currentPage: t, goTo: a }, O(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || AM(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: m } = i.current, k = PM(u, d, f, l.shiftKey);
      k < 0 || (l.preventDefault(), m(k));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: a };
}
function LM(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function $M(e) {
  var r, o;
  if (e.shiftKey || LM(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${wl}`)) && !Ht(t)) return null;
  const n = Number((o = (r = Wn(e).target) == null ? void 0 : r.closest(`[${$e}]`)) == null ? void 0 : o.getAttribute($e)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function CM({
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
  }, [e, t]), Ae(() => {
    const c = o.current;
    if (!c) return;
    const l = c.getBoundingClientRect().right - (globalThis.innerWidth - 8);
    l > 0 && (c.style.left = `${Math.max(8, c.offsetLeft - l)}px`);
  }, [e]), !e) return null;
  const s = 380, a = Math.max(8, Math.min(e.x, (globalThis.innerWidth || s) - s - 8)), i = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (n.length ? 40 : 0)));
  return /* @__PURE__ */ $("div", { ref: o, className: "reader-ink-menu", style: { left: a, top: i }, "data-ink-menu": "true", children: [
    n.length ? /* @__PURE__ */ h("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": "书页", children: n.map((c) => /* @__PURE__ */ $(
      J,
      {
        className: "reader-ink-menu-action",
        role: "menuitem",
        title: c.disabled || c.hint,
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
    r.map((c) => /* @__PURE__ */ h(Fr, { children: c.render({ page: e.page, close: t }) }, c.id))
  ] });
}
function OM({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ h("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ $("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ h("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ h(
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
const Id = "retainpdf:reader:doc-theme:v1", Ec = "data-reader-doc";
function Nd() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function DM(e = Nd()) {
  try {
    return (e == null ? void 0 : e.getItem(Id)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function FM(e, t = Nd()) {
  try {
    t == null || t.setItem(Id, e);
  } catch {
  }
}
function Mc(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(Ec, "dark") : t.removeAttribute(Ec));
}
function BM() {
  const [e, t] = N(() => DM());
  O(() => {
    Mc(e);
  }, [e]), O(() => () => Mc("light"), []);
  const n = L(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return FM(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function zM({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: s, remove: a } = ro(e, t);
  return s.length ? /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-bookmark-list", children: s.map((i) => /* @__PURE__ */ $("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ $(
      J,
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
    /* @__PURE__ */ h(J, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => a(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ h("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function HM({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ $("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    NM.map((o) => {
      const s = t.map((a, i) => ({ issue: a, index: i })).filter(({ issue: a }) => a.kind === o);
      return s.length ? /* @__PURE__ */ $("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ $("h4", { children: [
          IM[o],
          /* @__PURE__ */ h("span", { children: s.length })
        ] }),
        /* @__PURE__ */ h("ol", { children: s.map(({ issue: a, index: i }) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ $(J, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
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
function UM(e, t) {
  let n = "";
  const r = (o) => {
    for (const s of o)
      s.page != null && s.page <= t && (n = s.title), r(s.children);
  };
  return r(e), n;
}
function jM(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function WM({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ $("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((s) => {
      const a = UM(t, s.page);
      return /* @__PURE__ */ h("li", { className: s.page === n ? "is-current" : "", children: /* @__PURE__ */ $(
        J,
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
                jM(s.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: s.page })
          ]
        }
      ) }, `${s.page}:${s.at}`);
    }) })
  ] });
}
function qM({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: s, setFinder: a, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: m } = e, k = et(), b = bn(), p = (b == null ? void 0 : b.currentPage) ?? 1, w = n.issues.length;
  return /* @__PURE__ */ h(Ne, { children: s ? /* @__PURE__ */ h(
    TM,
    {
      tab: s,
      onTab: a,
      onClose: () => a(null),
      onJump: d,
      query: i,
      onQuery: c,
      term: l,
      focusSignal: u,
      pinned: m,
      bookmarkPane: t ? /* @__PURE__ */ h(
        zM,
        {
          scope: t,
          regions: k == null ? void 0 : k.regions,
          currentPage: p,
          numPages: (b == null ? void 0 : b.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        WM,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: p,
          onVisit: (y) => {
            r.mark("去过"), r.restore(y);
          }
        }
      ) : void 0,
      issuesPane: w ? /* @__PURE__ */ h(HM, { nav: n }) : void 0,
      issueCount: w
    }
  ) : null });
}
function KM({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: s,
  translatedLayout: a = null
}) {
  return /* @__PURE__ */ h(Ne, { children: n ? /* @__PURE__ */ h(
    WS,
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
function VM(e) {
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
const XM = 720;
function YM(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= XM;
}
function JM(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function GM(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, s] = N(!1), a = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = VM({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: a,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = _p({
    hasOverlayContent: a,
    connection: e.liveTranslation.connection,
    showSource: i.showSource,
    liveTranslationVisible: o,
    assistantOpen: t
  }), l = i.sourceViewOnly, u = i.visibleMode;
  O(() => {
    s(!1);
  }, [e.viewStateKey]), O(() => {
    e.session.jobTerminal && s(!1);
  }, [e.session.jobTerminal]);
  const d = I(null);
  return O(() => {
    d.current !== e.viewStateKey && Cp({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, s(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: s, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function ZM(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: s }) {
  const a = Lp(e.liveTranslation), i = L(() => {
    a && e.goToPage(a, "source");
  }, [e.goToPage, a]), [c, l] = N(null);
  O(() => {
    s === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, s]);
  const u = c !== e.viewStateKey && Op({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: s
  }), d = q(() => r.sourcePaneToggle ? /* @__PURE__ */ h(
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
const Ad = 36, xc = 0.2;
function QM(e, t, n) {
  const r = e.map(({ top: i, bottom: c, width: l }) => ({ top: i + (c - i) * xc, bottom: c - (c - i) * xc, width: l })), o = Math.min(n, t + Ad);
  let s = Math.min(t, n), a = 1 / 0;
  for (let i = s; i <= o; i += 1) {
    const c = r.reduce((l, u) => u.top < i && u.bottom > i ? l + u.width : l, 0);
    if (!(c >= a) && (s = i, a = c, !c)) {
      const l = Math.min(...r.filter((u) => u.top >= i).map((u) => u.top), i + 10);
      return Math.min(n, Math.round((i + l) / 2));
    }
  }
  return s;
}
const ex = ".reader-layout-line, .textLayer span:not(.markedContent)";
function tx(e, t) {
  const n = e.getBoundingClientRect();
  return [...e.querySelectorAll(ex)].flatMap((r) => {
    if (r.closest(".reader-split")) return [];
    const o = r.getBoundingClientRect(), s = o.top - n.top, a = o.bottom - n.top;
    return o.width > 0 && a > t - 60 && s < t + 60 + Ad ? [{ top: s, bottom: a, width: o.width }] : [];
  });
}
const _d = 240, nx = 9, rx = 96, ox = 84, Ld = ".reader-margin, .reader-split, .reader-text-hover-layer";
function xs(e) {
  for (const t of e.querySelectorAll("canvas"))
    t.width = 0, t.height = 0;
  e.replaceChildren();
}
function Rc(e, t) {
  xs(t);
  for (const n of e.children) {
    if (n.matches(Ld)) continue;
    const r = n.cloneNode(!0), o = [n, ...n.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement);
    [r, ...r.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement).forEach((a, i) => {
      var c, l;
      (c = o[i]) != null && c.width && o[i].height && ((l = a.getContext("2d")) == null || l.drawImage(o[i], 0, 0));
    }), t.append(r);
  }
}
function sx({ y: e, foot: t, height: n, kind: r, closing: o, children: s, onClose: a, onGap: i }) {
  const c = I(null), l = I(null), u = I(null), [d, f] = N(null), [m, k] = N(0), [b, p] = N({ left: 0, width: 0 }), w = o ? 0 : m;
  Ae(() => {
    var P;
    const g = (P = c.current) == null ? void 0 : P.parentElement, S = g == null ? void 0 : g.closest(".reader-stage");
    if (!g || !S) return;
    const T = t ? t.y * n : e * n + nx;
    f(QM(tx(g, T), T, n));
    const M = g.getBoundingClientRect(), A = S.getBoundingClientRect();
    p({ left: A.left - M.left, width: A.width });
  }, [e, t == null ? void 0 : t.y, n]), Ae(() => {
    const g = l.current;
    if (!g || d === null) return;
    const S = () => k(g.offsetHeight), T = requestAnimationFrame(S);
    if (typeof ResizeObserver > "u") return () => cancelAnimationFrame(T);
    const M = new ResizeObserver(S);
    return M.observe(g), () => {
      cancelAnimationFrame(T), M.disconnect();
    };
  }, [d]), Ae(() => {
    var A;
    const g = (A = c.current) == null ? void 0 : A.parentElement, S = u.current;
    if (!g || !S || d === null) return;
    if (Rc(g, S), typeof MutationObserver > "u") return () => xs(S);
    let T = 0;
    const M = new MutationObserver((P) => {
      T || P.every(({ target: R }) => {
        var E;
        return R === g || ((E = R instanceof Element ? R : R.parentElement) == null ? void 0 : E.closest(Ld));
      }) || (T = requestAnimationFrame(() => {
        T = 0, Rc(g, S);
      }));
    });
    return M.observe(g, { childList: !0, subtree: !0, characterData: !0, attributes: !0, attributeFilter: ["class", "style", "width", "height"] }), () => {
      cancelAnimationFrame(T), M.disconnect(), xs(S);
    };
  }, [d]);
  const y = I(i);
  y.current = i, Ae(() => {
    var S;
    const g = (S = c.current) == null ? void 0 : S.parentElement;
    !g || d === null || (g.style.marginBottom = `calc(var(--reader-sheet-gap, 12px) + ${w}px)`, y.current({ at: d, height: w }));
  }, [d, w]), Ae(() => {
    var S;
    const g = (S = c.current) == null ? void 0 : S.parentElement;
    return () => {
      g == null || g.style.removeProperty("margin-bottom"), y.current(null);
    };
  }, []);
  const v = d !== null && m > 0 && !o;
  return O(() => {
    if (!v) return;
    const g = setTimeout(() => {
      var E, x;
      const S = (E = c.current) == null ? void 0 : E.closest(".reader-react-scroll-shell"), T = (x = l.current) == null ? void 0 : x.getBoundingClientRect();
      if (!S || !T) return;
      const M = S.getBoundingClientRect(), A = T.bottom - (M.bottom - ox), P = T.top - M.top - rx, R = P < 0 ? P : Math.min(A, P);
      (R > 0 || P < 0) && S.scrollBy({ top: R, behavior: "smooth" });
    }, _d);
    return () => clearTimeout(g);
  }, [v]), /* @__PURE__ */ $(
    "div",
    {
      ref: c,
      className: "reader-split",
      "data-kind": r,
      style: { top: d ?? 0, visibility: d === null ? "hidden" : void 0 },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-split-gap", style: { left: b.left, width: b.width, height: w }, children: /* @__PURE__ */ $(
          "div",
          {
            ref: l,
            className: "reader-split-note reader-margin-body",
            onPointerDown: (g) => g.stopPropagation(),
            onKeyDown: (g) => {
              g.key === "Escape" && (g.stopPropagation(), a());
            },
            children: [
              s,
              /* @__PURE__ */ h(J, { className: "reader-margin-word reader-split-close", onClick: a, children: "合上" })
            ]
          }
        ) }),
        t ? /* @__PURE__ */ h("span", { className: "reader-split-notch", "data-flat": w ? void 0 : "true", style: { left: `calc(${t.x * 100}% + 12px)` }, "aria-hidden": !0 }) : null,
        /* @__PURE__ */ h("div", { className: "reader-split-below", style: { height: d === null ? 0 : n - d }, onClick: (g) => {
          g.stopPropagation(), a();
        }, children: /* @__PURE__ */ h("div", { ref: u, className: "reader-split-copy", style: { top: -(d ?? 0), height: n }, inert: !0, "aria-hidden": !0 }) })
      ]
    }
  );
}
const tn = 22, Pc = 3, ax = 14, ix = 8, Ic = { start: -12, lane: 4, end: 21 }, cx = Er(0);
function lx(e, t, n) {
  const [r, o] = N(cx);
  return Ae(() => {
    var l;
    const s = ((l = e.current) == null ? void 0 : l.parentElement) ?? null, a = () => o((u) => {
      const d = hu(s, n);
      return d.room === u.room && d.side === u.side && d.width === u.width ? u : d;
    });
    a();
    const i = s == null ? void 0 : s.closest(`.${pt}`);
    if (!i || typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => th(a));
    return c.observe(i), () => c.disconnect();
  }, [e, t, n]), r;
}
function ux(e) {
  const t = I(null), [n, r] = N(0);
  return Ae(() => {
    const o = t.current;
    if (!o) {
      r(0);
      return;
    }
    const s = () => r(o.offsetHeight);
    if (s(), typeof ResizeObserver > "u") return;
    const a = new ResizeObserver(s);
    return a.observe(o), () => a.disconnect();
  }, [e]), [t, n];
}
function dx(e, t) {
  const [n, r] = N(() => /* @__PURE__ */ new Map()), o = I(() => {
  });
  return o.current = () => {
    var a;
    if (!t) return;
    const s = new Map([...((a = e.current) == null ? void 0 : a.querySelectorAll("[data-margin-key] > .reader-margin-head")) ?? []].map((i) => [i.parentElement.dataset.marginKey, i.offsetHeight]));
    r((i) => i.size === s.size && [...s].every(([c, l]) => i.get(c) === l) ? i : s);
  }, Ae(() => {
    o.current();
  }), O(() => {
    var s, a;
    (a = (s = document.fonts) == null ? void 0 : s.ready) == null || a.then(() => o.current());
  }, []), n;
}
function fx(e, t, n, r) {
  return e.filter((o) => o.page === t && (r || o.pane === n)).sort((o, s) => o.y - s.y);
}
function hx(e) {
  const t = I(null), [, n] = N(0);
  e && (t.current = e);
  const r = !e && t.current !== null;
  return O(() => {
    if (!r) return;
    const o = setTimeout(() => {
      t.current = null, n((s) => s + 1);
    }, _d + 20);
    return () => clearTimeout(o);
  }, [r]), t.current;
}
const mx = 18;
function px(e, t, n, r) {
  const o = I({ entries: n, height: r });
  o.current = { entries: n, height: r }, O(() => {
    var i;
    const s = (i = e.current) == null ? void 0 : i.parentElement;
    if (!t || !s) return;
    const a = (c) => {
      var m, k;
      if (c.target.closest("a, button, input, textarea, .reader-margin, .reader-split") || ((k = (m = globalThis.getSelection) == null ? void 0 : m.call(globalThis)) == null ? void 0 : k.isCollapsed) === !1) return;
      const u = c.clientY - s.getBoundingClientRect().top, d = o.current.entries.find(({ y: b, foot: p }) => u >= b * o.current.height - 2 && u <= Math.max(b * o.current.height + mx, ((p == null ? void 0 : p.y) ?? 0) * o.current.height + 2)), f = o.current.entries.find((b) => b.open);
      !d && !f || (c.stopPropagation(), d && d !== f ? d.toggle(!0) : f == null || f.toggle(!1));
    };
    return s.addEventListener("click", a), () => s.removeEventListener("click", a);
  }, [e, t]);
}
function gx({ entries: e, height: t, width: n, names: r = !1 }) {
  const o = I(null), { room: s, side: a, width: i } = lx(o, n, r), c = e.find((g) => g.open) ?? null, l = s === "wide" ? (c == null ? void 0 : c.key) ?? null : null, [u, d] = ux(l), f = dx(o, s === "wide"), m = s === "split", [k, b] = N(null), p = hx(m ? c : null), [w, y] = N(null);
  px(o, m, e, t);
  const v = q(() => {
    const g = e.map(({ key: T, y: M }) => ({
      key: T,
      at: Math.max(0, Math.round(M * t) - Pc),
      height: T === l ? Math.max(tn, d) + ax : s === "wide" ? Math.max(tn, f.get(T) ?? tn) + ix : tn
    })), S = m && w ? g.findIndex(({ key: T }) => T === (p == null ? void 0 : p.key)) : -1;
    return w && S >= 0 ? cw(g, { at: w.at, gap: w.height, open: S }) : l ? gi(g, l) : lw(gi(g), g, t);
  }, [e, t, l, d, m, w, p == null ? void 0 : p.key, s, f]);
  return /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ $(
      "div",
      {
        ref: o,
        className: "reader-margin",
        role: "group",
        "aria-label": "这一页的旁注",
        "data-room": s,
        "data-side": a,
        "data-open": l ? "true" : void 0,
        style: s === "wide" ? { width: i } : void 0,
        children: [
          s === "wide" ? /* @__PURE__ */ h("svg", { className: "reader-margin-wires", "aria-hidden": !0, children: e.map(({ key: g, y: S }, T) => /* @__PURE__ */ h("path", { "data-open": g === l ? "true" : void 0, "data-over": g === k ? "true" : void 0, d: uw(S * t + tn / 2 - Pc, (v.get(g) ?? 0) + tn / 2, { ...Ic, end: Ic.end - (T > 8 ? 7 : 0) }) }, g)) }) : null,
          e.map((g, S) => {
            const { key: T, kind: M, title: A, meta: P, label: R, away: E, toggle: x } = g, _ = g.open && (es(s) || !E);
            return /* @__PURE__ */ $("div", { className: "reader-margin-item", "data-margin-key": T, "data-kind": M, "data-open": _ ? "true" : void 0, style: { top: v.get(T) }, onPointerEnter: () => b(T), onPointerLeave: () => b(null), children: [
              /* @__PURE__ */ $(
                J,
                {
                  className: "reader-margin-head",
                  "aria-expanded": _,
                  "aria-label": R,
                  title: s === "wide" ? void 0 : R,
                  onPointerDown: (D) => D.stopPropagation(),
                  onClick: () => !es(s) && E ? E() : x(!_),
                  children: [
                    /* @__PURE__ */ h("span", { className: "reader-margin-number", children: S + 1 }),
                    s === "wide" && !_ ? /* @__PURE__ */ $("span", { className: "reader-margin-line", children: [
                      A,
                      P ? /* @__PURE__ */ h("span", { className: "reader-margin-meta", children: P }) : null
                    ] }) : null
                  ]
                }
              ),
              _ && !m ? /* @__PURE__ */ h(
                "div",
                {
                  ref: s === "wide" ? u : void 0,
                  className: "reader-margin-body",
                  onPointerDown: (D) => D.stopPropagation(),
                  onKeyDown: (D) => {
                    D.key === "Escape" && (D.stopPropagation(), x(!1));
                  },
                  children: g.body(s !== "wide")
                }
              ) : null
            ] }, T);
          })
        ]
      }
    ),
    m && p ? /* @__PURE__ */ h(
      sx,
      {
        y: p.y,
        foot: p.foot,
        height: t,
        kind: p.kind,
        closing: !c,
        onClose: () => p.toggle(!1),
        onGap: y,
        children: p.body(!1)
      },
      p.key
    ) : null
  ] });
}
function yx(e, t, n = !1) {
  const r = e.flatMap(({ contribution: s }) => s.margin ?? []);
  if (!r.length) return [];
  const o = !n && e.some(({ contribution: s }) => s.rulerNames);
  return [{
    id: "margin",
    render: ({ page: s, pane: a, width: i, height: c }) => {
      if (n && !t && a === "source") return null;
      const l = fx(r, s, a, t || n);
      return l.length ? /* @__PURE__ */ h(gx, { entries: l, width: i, height: c, names: o }) : null;
    }
  }];
}
function bx({ page: e, onRemove: t }) {
  return /* @__PURE__ */ h(
    J,
    {
      className: "reader-ribbon",
      "aria-label": `取消第 ${e} 页的书签`,
      title: "取消这一页的书签",
      onClick: () => t(e)
    }
  );
}
function wx(e, t) {
  const { bookmarks: n, remove: r } = ro(e);
  return q(() => {
    if (!e || !n.length) return null;
    const o = new Set(n.map(({ page: s }) => s));
    return {
      id: "ribbon",
      render: ({ page: s, pane: a }) => o.has(s) && (t || a === "translated") ? /* @__PURE__ */ h(bx, { page: s, onRemove: r }) : null
    };
  }, [n, r, e, t]);
}
function vx() {
  const [e] = N(Ob), t = Kb(e), n = Hb(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function kx(e, t, n) {
  const r = I(e);
  O(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function Sx(e, t, {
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
  translatedPane: m,
  panelHost: k = null,
  goToPage: b,
  setNotesPinned: p
}) {
  const { session: w, panes: y } = e, v = I(e.currentPage);
  v.current = e.currentPage;
  const g = L(() => v.current, []), S = q(() => ({
    documentId: w.documentId || "",
    jobId: w.jobId,
    title: w.title || "",
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: w.regions,
    metadata: w.readerMetadata,
    bookmarks: r,
    pageCount: y.hudNumPages || 0,
    resetKey: e.viewStateKey,
    hoveredItemId: () => o.get().itemId,
    goToPage: b ?? e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: s,
    closePanel: a,
    openPanel: i,
    panelHost: k,
    notesPin: { on: e.shell.notesRoom > 0, fits: e.shell.notesFit, set: p },
    visibleMode: c,
    setWorkspace: l,
    jumpToBlock: u,
    shellEl: e.shell.shellEl,
    primaryPane: e.panes.primaryPane,
    pdfDocuments: d,
    editBlock: f,
    currentPage: g,
    translatedPane: m
  }), [
    w.documentId,
    w.jobId,
    w.title,
    n,
    w.regions,
    w.readerMetadata,
    r,
    y.hudNumPages,
    e.viewStateKey,
    o,
    e.goToPage,
    b,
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
    k,
    m,
    e.shell.notesRoom,
    e.shell.notesFit,
    p
  ]), { contributionStore: T, contributions: M, reserveRight: A } = t, P = c !== "compare", R = e.shell.notesRoom > 0 && (P || y.mountTranslated), E = wx(e.viewStateKey, P), x = q(
    () => [...Db(M), ...yx(M, P, R), ...E ? [E] : []],
    [M, P, R, E]
  ), _ = q(() => Ub(M), [M]), D = q(() => zb(M), [M]), C = q(() => Fb(M), [M]), U = Bb(M);
  return { readerApi: S, contributionStore: T, contributions: M, pageLayers: x, compareVersion: _, textMarks: D, menuSections: C, pointerTakenId: U, reserveRight: A };
}
function Tx() {
  try {
    return Qe().translationEdit ?? null;
  } catch {
    return null;
  }
}
const Ex = "这本书正在处理（翻译或排版），处理完才能改。", Mx = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function xx({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const s = Tx(), a = `${e || ""}`.trim(), i = !!(s && a && r), c = Eg(a), l = !t || Bn(t), u = Ng(n), [d, f] = N(""), [m, k] = N(null), [b, p] = N(() => /* @__PURE__ */ new Map()), [w, y] = N(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [v, g] = N(() => /* @__PURE__ */ new Map()), [S, T] = N({ phase: "idle" }), M = I({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  O(() => {
    k(null), M.drafts.clear(), M.generation.current = null, g(/* @__PURE__ */ new Map()), T({ phase: "idle" });
  }, [a]), O(() => {
    if (f(""), !i || c || !s) return;
    let C = !1;
    return s.resolveOwnerJobId(a).then((U) => {
      C || f(`${U || a}`.trim() || a);
    }).catch(() => {
      C || f(a);
    }), () => {
      C = !0;
    };
  }, [i, c, s, a]), O(() => {
    if (p(/* @__PURE__ */ new Map()), !s || !d || !u || !l) return;
    let C = !1;
    return s.fetchRevisions(d).then((U) => {
      C || p(Ag(U, u));
    }).catch(() => {
    }), () => {
      C = !0;
    };
  }, [s, d, u, l]);
  const A = S.phase === "running" && S.seenActive;
  O(() => {
    if (S.phase === "running") {
      if (!l) {
        A || T({ phase: "running", seenActive: !0 });
        return;
      }
      A && T(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [S.phase, A, l, t]);
  const P = q(() => {
    const C = new Map(b);
    if (w.renderedAt === u)
      for (const [U, K] of w.edits) C.set(U, K);
    return C;
  }, [b, w, u]), R = L((C) => {
    const U = `${C || ""}`.trim();
    U && k({ itemId: U, page: Mg(U) });
  }, []), E = L(() => k(null), []), x = L((C, U) => {
    y((K) => {
      const Y = new Map(K.renderedAt === u ? K.edits : []);
      return Y.set(C, U), { renderedAt: u, edits: Y };
    }), g((K) => new Map(K).set(C, (K.get(C) || 0) + 1));
  }, [u]), _ = L(async () => {
    if (!(!s || !a || S.phase === "submitting" || S.phase === "running")) {
      T({ phase: "submitting" });
      try {
        await s.rerender(a), T({ phase: "running", seenActive: !1 }), await o();
      } catch (C) {
        T({ phase: "failed", message: (C == null ? void 0 : C.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [s, a, S.phase, o]), D = c ? Mx : !l || S.phase === "running" || S.phase === "submitting" ? Ex : "";
  return q(() => ({
    available: i,
    blockedReason: D,
    port: s,
    ownerJobId: d,
    target: m,
    select: R,
    close: E,
    memory: M,
    pendingEdits: P,
    savedCounts: v,
    markSaved: x,
    rerender: S,
    startRerender: _
  }), [i, D, s, d, m, R, E, M, P, v, x, S, _]);
}
function Rx(e, t) {
  O(() => {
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
function Px(e, t, n) {
  const { session: r, sessionFiles: o } = e, s = xx({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), a = s.select, i = e.setModeKeepingPage, c = r.regions, l = s.memory.drafts, u = L((f, m) => {
    zl(c, f) && (t === "source" && i("compare"), m != null && m.trim() && l.set(f, m), a(f));
  }, [c, a, t, i, l]);
  Rx(s.available ? u : null, n);
  const d = q(() => {
    if (!s.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [m, k] of s.savedCounts) f.set(m, (f.get(m) || 0) + k);
    return f;
  }, [e.revisedBlocks, s.savedCounts]);
  return { blockEdit: s, editBlock: u, revisedBlocks: d };
}
function Ix({ study: e, readingVersionId: t }, n) {
  return !!e && (e.jobIds.includes(n) || t === e.versionId);
}
function Nx({ documentId: e, jobId: t, versions: n, page: r }) {
  const o = I(r);
  o.current = r;
  const { study: s, currentVersionId: a } = n, i = Ix(n, t), [c, l] = N(!1), [u, d] = N(""), f = I(0);
  O(() => {
    f.current += 1, l(!1), d("");
  }, [e, t]);
  const m = L((k) => {
    const b = Lr();
    if (!b || !s || k === i || c) return;
    const p = ++f.current;
    l(!0), d(""), (async () => {
      const y = a !== s.versionId, v = k ? s.versionId : y ? a : Sf(e), g = await b.resolveJob(e, v);
      if (!g) throw new Error(k ? "学习版还没生成好。" : "没有能读的译文。");
      return await b.select(e, v), k && y && Tf(e, a), g;
    })().then((y) => {
      var g, S;
      if (p !== f.current) return;
      l(!1);
      const v = (g = globalThis.location) == null ? void 0 : g.href;
      v && ((S = globalThis.history) == null || S.replaceState(globalThis.history.state, "", xu(v, y, o.current)));
    }).catch((y) => {
      p === f.current && (l(!1), d((y == null ? void 0 : y.message) || "换不过去，请稍后再试。"));
    });
  }, [e, s, a, i, c]);
  return q(() => s ? { on: i, busy: c, error: u, choose: m } : null, [s, i, c, u, m]);
}
const Ax = "reader-finder-input";
function _x(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function Lx(e, t = typeof window > "u" ? null : window) {
  O(() => {
    if (!t) return;
    const n = (r) => {
      var s, a;
      if (!_x(r)) return;
      const o = (s = t.document) == null ? void 0 : s.activeElement;
      (a = o == null ? void 0 : o.classList) != null && a.contains(Ax) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const $d = "retainpdf.reader.sidebar.v1", $x = ["search", "bookmarks", "visited", "issues"], Cx = 900;
function Ox() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem($d)) || "{}");
    return { tab: $x.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function Dx(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem($d, JSON.stringify(e));
  } catch {
  }
}
function Fx() {
  const e = `(min-width: ${Cx}px)`, [t, n] = N(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
  return O(() => {
    var s;
    if (typeof window > "u" || !window.matchMedia) return;
    const r = window.matchMedia(e), o = () => n(r.matches);
    return o(), (s = r.addEventListener) == null || s.call(r, "change", o), () => {
      var a;
      return (a = r.removeEventListener) == null ? void 0 : a.call(r, "change", o);
    };
  }, [e]), t;
}
function Bx(e, t) {
  const [n] = N(Ox), [r, o] = N(null), [s, a] = N(n.tab), c = Fx(), l = L((T) => {
    o(T), T && a(T);
  }, []);
  O(() => {
    Dx({ tab: r || s });
  }, [r, s]);
  const u = L(() => o((T) => T ? null : s), [s]), d = L((T) => {
    o((M) => M === T ? null : T), a(T);
  }, []), [f, m] = N(""), [k, b] = N("");
  O(() => {
    const T = f.replace(/\s+/gu, " ").trim(), M = window.setTimeout(() => b(T), T ? 150 : 0);
    return () => window.clearTimeout(M);
  }, [f]);
  const [p, w] = N(0), y = L(() => {
    l("search"), w((T) => T + 1);
  }, [l]);
  Lx(y);
  const v = L(() => {
    c || o(null);
  }, [c]), g = L((T) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: T }), v();
  }, [e.jumpToAnchor, v, t]), S = L((T) => {
    t == null || t("书签"), e.goToPage(T), v();
  }, [e.goToPage, v, t]);
  return {
    finder: r,
    setFinder: l,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: c,
    findQuery: f,
    setFindQuery: m,
    findTerm: k,
    findFocus: p,
    jumpFromFinder: g,
    jumpToPageFromFinder: S
  };
}
const zx = 1500, Hx = 30, Ux = 450, Nc = { back: [], forward: [], visited: [] };
function Cd(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, Hx);
}
function jx(e, t, n) {
  const r = Cd(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function Wx(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: s, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: s }
  };
}
function qx(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function Kx({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = N(Nc), s = I({ shellEl: e, pane: t, history: r });
  s.current = { shellEl: e, pane: t, history: r };
  const a = I(0), i = I(0), c = I(null);
  O(() => {
    o(Nc), a.current = 0;
  }, [n]), O(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = L(() => an(s.current.shellEl, s.current.pane), []), u = L((b) => Bt(s.current.shellEl, b, "auto", s.current.pane), []), d = L((b) => {
    if (i.current) return;
    const p = l();
    if (!p) return;
    const w = Date.now(), y = w - a.current < zx;
    a.current = w, o((v) => jx(v, { ...p, at: w, source: "跳走前" }, y)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const v = l();
      v && !i.current && o((g) => ({ ...g, visited: Cd(g.visited, { ...v, at: Date.now(), source: b }) }));
    }, Ux);
  }, [l]), f = L((b, p) => (...w) => {
    d(b), p(...w);
  }, [d]), m = L((b) => {
    const p = l();
    if (!p) return !1;
    const w = Wx(s.current.history, { ...p, at: Date.now(), source: "跳走前" }, b);
    return !w || !u(w.to) ? !1 : (a.current = 0, o(w.history), !0);
  }, [l, u]);
  O(() => {
    const b = (p) => {
      !p.altKey || p.metaKey || p.ctrlKey || p.shiftKey || p.defaultPrevented || p.key !== "ArrowLeft" && p.key !== "ArrowRight" || qx(p.target) || m(p.key === "ArrowLeft" ? "back" : "forward") && p.preventDefault();
    };
    return window.addEventListener("keydown", b), () => window.removeEventListener("keydown", b);
  }, [m]);
  const k = L(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: m, here: l, restore: u, pause: k };
}
const Vx = 250, Xx = 6, Yx = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function Jx(e) {
  const [t, n] = N(null), r = I(e);
  return r.current = e, O(() => {
    let o = null, s = null, a = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), s = null, !a) return;
      const { from: p, release: w } = a;
      a = null;
      let y = 0;
      const v = () => {
        if (!r.current.restore(p) && y < 6) {
          y += 1, requestAnimationFrame(v);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(p), w();
        });
      };
      v(), n(null), i = !0, c != null && window.clearTimeout(c), c = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (p) => {
      var y, v;
      if (p.button !== 0 || p.pointerType === "touch" || p.metaKey || p.ctrlKey || p.shiftKey || p.altKey) return;
      const w = (v = (y = p.target) == null ? void 0 : y.closest) == null ? void 0 : v.call(y, Yx);
      w && (w.classList.contains("reader-xref") && p.preventDefault(), s = { x: p.clientX, y: p.clientY, target: w }, l(), o = window.setTimeout(() => {
        var T, M;
        o = null;
        const g = r.current.here();
        if (!s || !g) return;
        const S = r.current.pause();
        a = { from: g, release: S }, n(g.page), (M = (T = window.getSelection) == null ? void 0 : T.call(window)) == null || M.removeAllRanges(), s.target.click();
      }, Vx));
    }, f = (p) => {
      !s || a || Math.hypot(p.clientX - s.x, p.clientY - s.y) > Xx && (l(), s = null);
    }, m = () => {
      a ? u() : (l(), s = null);
    }, k = (p) => {
      i && (i = !1, p.preventDefault(), p.stopPropagation());
    }, b = (p) => {
      p.key === "Escape" && a && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", m, !0), window.addEventListener("pointercancel", m, !0), window.addEventListener("blur", m), window.addEventListener("click", k, !0), window.addEventListener("keydown", b, !0), () => {
      l(), c != null && window.clearTimeout(c), a == null || a.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", m, !0), window.removeEventListener("pointercancel", m, !0), window.removeEventListener("blur", m), window.removeEventListener("click", k, !0), window.removeEventListener("keydown", b, !0);
    };
  }, []), { peekingFrom: t };
}
function Gx({ page: e }) {
  return e ? /* @__PURE__ */ $("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function Zx(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Tl(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function Qx(e, t) {
  return t === null || e !== t;
}
function eR(e, t) {
  const { boot: n } = e, r = I(null), o = I(null);
  O(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const s = We(e.viewStateKey), a = Zx({
          savedMode: s == null ? void 0 : s.mode,
          sourceViewOnly: t,
          viewportWidth: sn()
        });
        o.current = a.auto ? a.mode : null, a.mode && a.mode !== e.mode && e.setModeKeepingPage(a.mode);
        return;
      }
      Qx(e.mode, o.current) && (o.current = null, It(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const tR = [];
function nR(e) {
  const { sessionFiles: t } = e, [n, r] = N({}), o = I({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const s = L((p, w) => {
    r((y) => ({ ...y, [w]: { url: o.current[w], nodes: p } }));
  }, []), a = q(() => {
    const p = n.source;
    if (p && p.url === t.sourceUrl && p.nodes.length) return p.nodes;
    const w = n.translated;
    return w && w.url === t.translatedUrl && w.nodes.length ? w.nodes : tR;
  }, [n, t.sourceUrl, t.translatedUrl]), i = I({}), [c, l] = N(0), u = L((p, w) => {
    i.current[w] = { url: o.current[w], pdf: p }, l((y) => y + 1);
  }, []), [d, f] = N(null), m = L((p) => f(p), []), k = L(() => f(null), []);
  O(() => f(null), [e.viewStateKey]);
  const b = q(() => {
    const p = (w, y) => {
      const v = i.current[w];
      return v && v.url === y ? v.pdf : null;
    };
    return { source: p("source", t.sourceUrl), translated: p("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: a, onPdfOutline: s, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: m, closeZoom: k, zoomDocuments: b };
}
const Od = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], ga = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], _P = (e) => {
  var t;
  return ((t = Od.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, LP = (e) => {
  var t;
  return ((t = ga.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, rR = Cs.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ h("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), Ac = Od.map(({ key: e, label: t }) => ({ value: e, label: t })), _c = ga.map(({ key: e, label: t }) => ({ value: e, label: t }));
function oR({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
  const [s, a] = N(!1), i = I(null);
  return O(() => {
    if (!s) return;
    const c = (u) => {
      var d;
      u.target instanceof Node && ((d = i.current) != null && d.contains(u.target)) || a(!1);
    }, l = (u) => {
      u.key === "Escape" && (u.preventDefault(), u.stopImmediatePropagation(), a(!1));
    };
    return document.addEventListener("pointerdown", c, !0), window.addEventListener("keydown", l, !0), () => {
      document.removeEventListener("pointerdown", c, !0), window.removeEventListener("keydown", l, !0);
    };
  }, [s]), /* @__PURE__ */ $("div", { ref: i, className: "reader-book-paper", children: [
    /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": s, "aria-pressed": s, onClick: () => a((c) => !c), children: /* @__PURE__ */ h(Yf, { ...Te, "aria-hidden": !0 }) }),
    s ? /* @__PURE__ */ $("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ h(co, { label: "纸", value: e, options: rR, columns: Cs.length, onChange: t }),
      /* @__PURE__ */ $("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ h(co, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: Ac, columns: Ac.length, onChange: (c) => o({ window: c }) }),
        /* @__PURE__ */ h(co, { label: "灯", value: r ? n.lamp : "", options: _c, columns: _c.length, onChange: (c) => o({ lamp: c }) })
      ] })
    ] }) : null
  ] });
}
function Dd() {
  const e = rr();
  return q(() => {
    var n, r, o, s;
    const t = e.flatMap(({ contribution: a }) => a.book ?? []);
    return {
      ink: ((n = t.find((a) => a.ink)) == null ? void 0 : n.ink) ?? null,
      marker: ((r = t.find((a) => a.marker)) == null ? void 0 : r.marker) ?? null,
      notes: ((o = t.find((a) => a.notes)) == null ? void 0 : o.notes) ?? null,
      words: ((s = t.find((a) => a.words)) == null ? void 0 : s.words) ?? (() => null),
      paint: (a, i) => t.flatMap((c) => {
        var l;
        return [...((l = c.paint) == null ? void 0 : l.call(c, a, i)) ?? []];
      })
    };
  }, [e]);
}
const sR = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function aR({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: s, light: a, onLight: i, paper: c, onPaper: l, shut: u, onShut: d }) {
  const { ink: f, notes: m } = Dd();
  return f ? /* @__PURE__ */ $("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ h(Du, { ink: f, titles: sR }),
    t || !m ? null : /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => s(!o), children: /* @__PURE__ */ h(Jc, { ...Te, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ h(Gc, { ...Te, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ h(Jf, { ...Te, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ h(Gf, { ...Te, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(oR, { paper: c, onPaper: l, light: a, lit: n, onLight: i }),
    /* @__PURE__ */ h(J, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ h(Zf, { ...Te, "aria-hidden": !0 }) })
  ] }) : null;
}
const iR = 120, Lc = 12, cR = [
  ".reader-workspace-start",
  ".reader-workspace-tabs",
  ".reader-corner-menu",
  ".reader-book-tray",
  ".reader-bottombar",
  ".reader-bottombar-start",
  ".reader-bottombar-center",
  ".reader-bottombar-end"
].join(", ");
function wr(e, t, n) {
  let r = 0;
  for (let o = 0; o < e.length; o++) {
    const [s, a] = e[o], [i, c] = e[(o + 1) % e.length], l = Math.sign((i - s) * (n - a) - (c - a) * (t - s));
    if (l && r && l !== r) return !1;
    r || (r = l);
  }
  return r !== 0;
}
function lR(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > Lc && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > Lc) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, s = e.top + (e.bottom - e.top) * r / 8;
    if (wr(t, o, e.top) || wr(t, o, e.bottom) || wr(t, e.left, s) || wr(t, e.right, s)) return !0;
  }
  return !1;
}
function uR(e, t, n) {
  const r = () => e.querySelectorAll(cR);
  let o;
  const s = () => {
    o = void 0;
    const a = n();
    if (!a) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, lR(f, a.book, a.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(s, iR));
    },
    stop: () => {
      clearTimeout(o);
      for (const a of r()) a.removeAttribute("data-over");
    }
  };
}
const dR = 5, Ao = [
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
], $c = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };
function fR({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: s, sheet: a, onSheet: i, onFrame: c }) {
  const l = I(null), u = I(null), d = a ? "pad" : eo(t);
  O(() => {
    const g = () => {
      var T, M;
      const S = new Map((((T = e.current) == null ? void 0 : T.desk.spots()) ?? []).map((A) => [A.key, A]));
      for (const A of ((M = l.current) == null ? void 0 : M.querySelectorAll("[data-desk]")) ?? []) {
        const P = S.get(A.dataset.desk ?? "");
        if (A.hidden = !P, !P) continue;
        const R = `translate(${(P.x - P.w / 2).toFixed(1)}px, ${(P.y - P.h / 2).toFixed(1)}px) rotate(${P.turn.toFixed(3)}rad)`;
        A.style.transform !== R && Object.assign(A.style, { transform: R, width: `${P.w.toFixed(1)}px`, height: `${P.h.toFixed(1)}px` });
      }
    };
    return g(), c(g);
  }, [c, e, s]), O(() => {
    var g;
    return (g = e.current) == null ? void 0 : g.desk.lay(s);
  }, [e, s]), O(() => {
    var g, S;
    (g = e.current) == null || g.desk.hold(d), (t == null ? void 0 : t.tool) === "pen" && d !== t.color && ((S = e.current) != null && S.desk.on) && t.setColor("danger");
  }, [e, d, t]), O(() => {
    const g = () => {
      var R;
      const T = l.current;
      if (!T) return;
      const [M, A, P] = is("var(--bg)", T);
      (R = e.current) == null || R.desk.dress(Object.fromEntries(Qr.map((E) => [E, is(`var(--${E})`, T)])), M + A + P < 300);
    };
    g();
    const S = new MutationObserver(g);
    return S.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), () => S.disconnect();
  }, [e]);
  const f = (g) => {
    if (g === "lamp" || g === "shade") {
      o();
      return;
    }
    if (g === "pad") {
      i(!a);
      return;
    }
    i(!1), t && Cu(t, g === "cup" ? null : g);
  }, m = (g) => {
    const S = l.current.getBoundingClientRect();
    return [g.clientX - S.left, g.clientY - S.top];
  }, k = (g) => (S) => {
    var R;
    const T = (R = e.current) == null ? void 0 : R.desk;
    if (S.button > 0 || !T) return;
    S.currentTarget.setPointerCapture(S.pointerId);
    const [M, A] = m(S), P = T.footOf(g);
    u.current = { thing: g, x: M, y: A, dx: P[0] - M, dy: P[1] - A, moved: !1 };
  }, b = (g) => {
    var A, P, R;
    const S = u.current, [T, M] = m(g);
    if (!S || !g.buttons) {
      const E = y(g.currentTarget.dataset.desk ?? "", [T, M]);
      g.currentTarget.title = v(E), (A = e.current) == null || A.desk.hover(E);
      return;
    }
    !S.moved && Math.hypot(T - S.x, M - S.y) < dR || (S.moved = !0, (P = l.current) == null || P.setAttribute("data-dragging", "true"), (R = e.current) == null || R.desk.drag(S.thing, T + S.dx, M + S.dy));
  }, p = () => {
    var g, S, T;
    (g = l.current) == null || g.removeAttribute("data-dragging"), (S = u.current) != null && S.moved && ((T = e.current) == null || T.desk.settle(u.current.thing));
  }, w = (g) => () => {
    const S = u.current;
    u.current = null, S != null && S.moved || f(S ? y(g, [S.x, S.y]) : g);
  }, y = (g, [S, T]) => {
    var M, A;
    return ((M = Ao.find((P) => P.key === g)) == null ? void 0 : M.thing) === "cup" ? ((A = e.current) == null ? void 0 : A.desk.penAt(S, T)) ?? g : g;
  }, v = (g) => {
    var S;
    return g === "lamp" || g === "shade" ? `${n ? $c[r][1] : $c[r][0]}（按住能挪）` : d && (g === d || g === "cup") ? "放回去（Esc）" : ((S = Ao.find((T) => T.key === g)) == null ? void 0 : S.title) ?? "";
  };
  return /* @__PURE__ */ h("div", { ref: l, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: Ao.filter(({ thing: g }) => g === "pad" ? s : t || g === "lamp").map(({ key: g, thing: S, label: T }) => {
    var A;
    const M = S === "lamp";
    return /* @__PURE__ */ h(
      J,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": g,
        "aria-label": g === "lamp" ? (A = ga.find((P) => P.key === r)) == null ? void 0 : A.label : T || void 0,
        "aria-hidden": T ? void 0 : !0,
        tabIndex: T ? void 0 : -1,
        "aria-pressed": M ? n : g === "cup" ? void 0 : d === g,
        title: v(g),
        onPointerDown: k(S),
        onPointerMove: b,
        onPointerUp: p,
        onPointerCancel: p,
        onPointerLeave: () => {
          var P;
          return (P = e.current) == null ? void 0 : P.desk.hover(null);
        },
        onClick: w(g)
      },
      g
    );
  }) });
}
function hR({ stage: e, onFrame: t }) {
  var u;
  const n = (u = et()) == null ? void 0 : u.regions, [r, o] = N(null);
  if (O(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [s, a, i, c] = r.line, l = Pd(n, r.page);
  return /* @__PURE__ */ $("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ h("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - s, c - a), transform: `translate(${s}px, ${a}px) rotate(${Math.atan2(s - i, c - a)}rad)` } }),
    /* @__PURE__ */ $("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ h("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      l ? /* @__PURE__ */ h("span", { children: l }) : null
    ] })
  ] });
}
function mR({ stage: e, bookmarks: t, onFrame: n }) {
  const r = I(null), o = t.map(({ page: a }) => a).join();
  O(() => {
    var a;
    (a = e.current) == null || a.setFlags(o ? o.split(",").map(Number) : []);
  }, [e, o]), O(() => {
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
  return /* @__PURE__ */ h("div", { ref: r, className: "reader-book-desk", role: "group", "aria-label": "书签", children: t.map(({ page: a, label: i }) => {
    const c = `b${a}`, l = `第 ${a} 页${i ? ` · ${i}` : ""}`;
    return /* @__PURE__ */ h(
      J,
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
const Xe = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, vr = 0.03, pR = 5e-3, _o = { wide: 0.03, high: 0.034 }, Fd = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', ya = (e) => !e.source && !e.anchor.selectedText, gR = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function Bd(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const yR = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function zd(e, t, n = (Xe.wide - 2 * Xe.pad) / Xe.font, r = Xe.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(yR) ?? []) {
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
const Yn = (e, t, n) => Math.min(Math.max(e, t), Math.max(t, n));
function Hd(e, t, n) {
  const r = (2 * Xe.pad + Math.max(Xe.minLines, t) * Xe.font * Xe.line) / n, o = e ?? { x: 1 - Xe.wide / 2 - 0.02, y: 0.04 };
  return { x: Yn(o.x - Xe.wide / 2, 0, 1 - Xe.wide), y: Yn(o.y, 0, 1 - r), w: Xe.wide, h: r };
}
function Ud(e, t, n) {
  const r = _o.high / t;
  return { x: n ? 1 - _o.wide : 0, y: Yn(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: _o.wide, h: r };
}
function bR({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: s = null, moved: a = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (a == null ? void 0 : a.id) === u.id;
    if (u.id === s || (d ? a.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!ya(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: Ud(u.anchor.point, n, r), ...f });
      continue;
    }
    const m = zd(Bd(u.body), o), k = Hd(d ? a : u.anchor.point, m.length, n), b = c(u.id), p = b > 0 ? { up: b, box: { ...k, h: Math.max(pR / n, k.h * Math.cos(b * Math.PI / 2)) } } : { box: k, corner: { x: k.x + k.w - vr, y: k.y + k.h - vr / n, w: vr, h: vr / n } };
    l.push({ id: u.id, kind: "sheet", lines: m, ...p, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function wR(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: s }) => {
    const a = r === "tab" || s ? 0.012 : 0;
    return t >= o.x - a && t <= o.x + o.w + a && n >= o.y - a && n <= o.y + o.h + a;
  }) ?? null;
}
function vR({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function kR(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: Yn(e.x, 0, 1), y: Yn(e.y, 0, 1) },
    selectedText: ""
  };
}
let kr;
const Sr = /* @__PURE__ */ new Map();
function jd(e) {
  const t = Sr.get(e);
  if (t !== void 0) return t;
  if (kr ?? (kr = document.createElement("canvas").getContext("2d")), !kr) return [...e].length;
  kr.font = `100px ${Fd}`;
  const n = kr.measureText(e).width / 100;
  return Sr.size > 5e3 && Sr.clear(), Sr.set(e, n), n;
}
const Cc = 900;
class SR {
  constructor(t, n, r) {
    ut(this, "pages", /* @__PURE__ */ new Map());
    ut(this, "wanted", "");
    ut(this, "serial", 0);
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
      this.host.insertBefore(s.slot, (a == null ? void 0 : a.slot) ?? null), s.slot.style.left = `${o % 2 * (Cc + 40)}px`, s.pieces = ER(s.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = Cc / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), s = document.createElement("div");
    s.className = "reader-book-flat-page", s.setAttribute($e, `${t}`), s.setAttribute(Ce, this.pane), s.style.width = `${o.width}px`, s.style.height = `${o.height}px`;
    const a = document.createElement("div");
    a.className = "textLayer", a.style.setProperty("--scale-factor", `${r}`), s.append(a);
    const i = await n.getTextContent();
    return await new Fn.TextLayer({ textContentSource: i, container: a, viewport: o }).render(), { page: t, slot: s, width: o.width, height: o.height, pieces: [] };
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
  /** 这一处压着 pattern 认的词。 */
  onWord(t, n, r, o) {
    const s = this.pages.get(t);
    if (!s || !o) return !1;
    const { left: a, top: i } = s.slot.getBoundingClientRect();
    return !!Qu(s.slot, o, a + n * s.width, i + r * s.height);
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
    return i ? { node: i.node, offset: MR(i.node, o.slot.getBoundingClientRect().left + s) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [s, a] = TR(o.node.data, o.offset);
    return { start: { node: o.node, offset: s }, end: { node: o.node, offset: a } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function TR(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: s, isWordLike: a } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < s + o.length) return a === !1 && !o.trim() ? [s, s] : [s, s + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function Oc(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function ER(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const s = o.parentElement.getBoundingClientRect();
    s.width < 0.5 || n.push({ node: o, left: s.left - t.left, top: s.top - t.top, right: s.right - t.left, bottom: s.bottom - t.top });
  }
  return n;
}
function MR(e, t) {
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
const xR = 420, Lo = 3, $o = 9, Wd = 5, RR = 16, PR = 28, IR = 34, Dc = (e) => e.pointerType === "mouse" ? Wd : RR;
class NR {
  constructor(t, n, r, o) {
    ut(this, "doing", null);
    /** 正在画的这一笔（还没收进笔迹）。 */
    ut(this, "live", null);
    /** 刚才那一下拖过：跟着来的 click 不算点。 */
    ut(this, "dragged", !1);
    /** 上一次选字用的是手指（画把手）。 */
    ut(this, "touch", !1);
    ut(this, "start", [0, 0]);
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
    const s = (n == null ? void 0 : n.tool) ?? null, a = t.pointerId, i = !!(s || o != null && o.sheet);
    if (i && this.stage.flying) {
      this.doing = { kind: "idle", id: a };
      return;
    }
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], Dc(t))) {
      nn(), this.doing = { kind: "edge", id: a, down: t };
      return;
    }
    const c = this.stage.inTheAir && !i || this.stage.pointers.size ? null : this.stage.spotAt(t.clientX, t.clientY);
    if (c && (o != null && o.sheet)) {
      nn(), this.doing = { kind: "stick", id: a };
      return;
    }
    const l = c && !s ? o == null ? void 0 : o.at(c) : null;
    if (c && l) {
      nn(), this.doing = { kind: "note", id: a, note: l, flip: !!l.up || vR(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
      return;
    }
    if (c && s && n) {
      if (nn(), s === "eraser") {
        this.doing = { kind: "erase", id: a, strokes: [], highlights: [] }, this.erase(c);
        return;
      }
      if (s === "highlighter" && r && this.text.onText(c.page, c.x, c.y)) {
        const f = this.text.wordAt(c.page, c.x, c.y);
        if (f) {
          this.doing = { kind: "select", id: a, page: c.page, from: f, words: !0, mark: !0 }, Co(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: a, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: s, color: s === "highlighter" ? "gold" : n.color, width: cs[s], points: [[c.x, c.y]] } }, this.changed();
      return;
    }
    if (!s) {
      const f = t.pointerType !== "mouse" ? this.gripAt(t.clientX, t.clientY) : null;
      if (f) {
        this.doing = { kind: "select", id: a, ...f, words: !1, mark: !1 };
        return;
      }
    }
    const u = nn(), d = c && !s && this.text.onText(c.page, c.x, c.y) ? this.text.caretAt(c.page, c.x, c.y) : null;
    if (c && d) {
      const f = { kind: "maybe", id: a, down: t, page: c.page, from: d, quiet: u };
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), xR)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > Lo && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? Lo : $o)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "edge") {
      if (this.stage.pointEdge([t.clientX, t.clientY], Dc(t), PR) || !this.stage.hitPage(t.clientX, t.clientY)) return;
      this.doing = null, this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    if (n.kind === "stick" || n.kind === "idle" || n.kind === "cover") return;
    if (n.kind === "note") {
      const s = t.pointerType === "mouse" ? Lo : $o;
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
        s.points = zu(s.points, Fc(r.x), Fc(r.y)), this.changed();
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
      const o = this.stage.spotAt(t.clientX, t.clientY), { marker: s, pane: a } = this.tools();
      if (r || n.quiet || o && (s != null && s.at(o.page, a, o.x, o.y) || this.onWord(o))) return;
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
      !r && o <= $o && this.stage.onCover(t.clientX, t.clientY) && this.stage.unshut(), this.dragged = !0;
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
      n.mark && !r && o ? this.mark(o) : (n.mark || r) && nn();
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
    if (n.pointEdge([t.clientX, t.clientY], Wd)) {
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
    !l || !this.text.onText(l.page, l.x, l.y) || (n.hover.target = 0, r.cursor = s != null && s.at(l.page, a, l.x, l.y) || this.onWord(l) ? "pointer" : "text");
  }
  /** 点了有反应的词：不翻页。 */
  onWord({ page: t, x: n, y: r }) {
    const { words: o, pane: s } = this.tools();
    return this.text.onWord(t, n, r, o == null ? void 0 : o(t, s));
  }
  /** 手指按住不动：选上那个词。 */
  hold(t) {
    var r;
    if (((r = this.doing) == null ? void 0 : r.kind) !== "maybe") return;
    const n = this.text.wordAt(t.page, t.x, t.y);
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, Co(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), s = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!s) return;
    const a = Oc(s.start, n.from.start) ? s.start : n.from.start, i = Oc(n.from.end, s.end) ? s.end : n.from.end;
    Co(a, i);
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
      const m = l.node.parentElement.getBoundingClientRect(), k = f.slot.getBoundingClientRect(), b = document.createRange();
      b.setStart(l.node, l.offset), b.collapse(!0);
      const p = b.getBoundingClientRect().left || m.right, w = this.stage.pointOf(f.page, (p - k.left) / f.width, ((l === s ? m.top : m.bottom) - k.top) / f.height);
      if (w && Math.hypot(w[0] - t, w[1] - n) < IR) return { page: f.page, from: { start: u, end: u } };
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
    const s = this.text.slotOf(t.page), a = Bu(n.strokes, t.page, o, t.x, t.y, s ? s.height / s.width : 1.414);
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
const Fc = (e) => Math.min(1, Math.max(0, e));
function Co(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function nn() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const AR = 206, dn = 10, qd = 60;
function _R({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: s } = t, { open: a, draft: i, error: c, setError: l } = s;
  O(() => {
    if (!c || a) return;
    const m = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(m);
  }, [c, a, l]);
  const u = a ? s.notes.find((m) => m.id === a.id) ?? null : null, d = (a == null ? void 0 : a.id) === Nt ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!a || !d) return c ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return a.editing ? /* @__PURE__ */ h($R, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, a.id) : u ? /* @__PURE__ */ h(LR, { ...f, sheet: ya(u), children: /* @__PURE__ */ h(Zo, { note: u, anchor: d, editing: !1, notes: s, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function Kd(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const s = r ? Hd(t.point, n, o) : Ud(t.point, o, e.onRightHand(t.page)), a = e.pointOf(t.page, s.x, s.y), i = e.pointOf(t.page, s.x + s.w, s.y);
  return a && i ? { x: a[0], y: a[1], w: Math.hypot(i[0] - a[0], i[1] - a[1]) } : null;
}
const Dr = (e, t, n) => Math.max(t, Math.min(e, n));
function LR({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const s = I(null);
  return Ae(() => {
    const a = () => {
      const l = s.current, u = Kd(e.current, t, Xe.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const m = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${Dr(m, dn, d.clientWidth - l.offsetWidth - dn)}px`, l.style.top = `${Dr(u.y, dn, d.clientHeight - l.offsetHeight - qd)}px`;
    };
    a();
    const i = new ResizeObserver(a);
    s.current && i.observe(s.current);
    const c = n(a);
    return () => {
      i.disconnect(), c();
    };
  }, [e, t, n, r]), /* @__PURE__ */ h("div", { ref: s, className: "reader-book-note", children: o });
}
function $R({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: s, shown: a }) {
  const { state: i } = o, c = I(null), l = I(null), [u, d] = N((r == null ? void 0 : r.body) ?? ""), f = I(!1), m = I(!1), k = I(r);
  k.current = r;
  const b = I({ text: u, state: i, shown: a });
  b.current = { text: u, state: i, shown: a };
  const p = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: v, state: g } = b.current, S = v.trim();
    try {
      if (!r && S) {
        let { id: T } = await g.create(t, S);
        s.push({ undo: () => g.drop(T), redo: async () => {
          ({ id: T } = await g.create(t, S));
        } });
      } else r && !S ? await g.remove(r.id) : r && S !== r.body && await g.updateBody(r.id, S);
      m.current || g.close();
    } catch {
      f.current = !1;
    }
  }, w = I(p);
  w.current = p;
  const y = I(!1);
  return O(() => {
    a ? y.current = !0 : y.current && w.current();
  }, [a]), O(() => (m.current = !1, () => {
    var v;
    m.current = !0, b.current.text.trim() !== (((v = k.current) == null ? void 0 : v.body) ?? "") && w.current();
  }), []), Ae(() => {
    const v = l.current;
    v && (v.style.height = "0", v.style.height = `${v.scrollHeight}px`);
  }, [u]), Ae(() => {
    const v = zd(Bd((r == null ? void 0 : r.body) ?? ""), jd).length;
    let g = !0;
    const S = () => {
      var _, D, C;
      const A = c.current, P = A == null ? void 0 : A.parentElement, R = Kd(e.current, t, v, !0);
      if (!A || !P || (A.style.visibility = R ? "" : "hidden", !R)) return;
      const E = Math.max(R.w, AR);
      if (A.style.width = `${E}px`, A.style.fontSize = `${E / Xe.wide * Xe.font}px`, A.style.left = `${Dr(R.x + (R.w - E) / 2, dn, P.clientWidth - E - dn)}px`, A.style.top = `${Dr(R.y, dn, P.clientHeight - A.offsetHeight - qd)}px`, !g) return;
      g = !1, A.style.setProperty("--from", `${R.w / E}`), (_ = l.current) == null || _.focus({ preventScroll: !0 });
      const x = ((D = l.current) == null ? void 0 : D.value.length) ?? 0;
      (C = l.current) == null || C.setSelectionRange(x, x);
    };
    S();
    const T = new ResizeObserver(S);
    c.current && T.observe(c.current);
    const M = n(S);
    return () => {
      T.disconnect(), M();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ $(
    "div",
    {
      ref: c,
      className: "reader-book-sticky",
      style: { fontFamily: Fd },
      role: "dialog",
      "aria-label": r ? "便签" : "新便签",
      onPointerDown: (v) => v.stopPropagation(),
      onMouseDown: (v) => {
        v.target === v.currentTarget && v.preventDefault();
      },
      onContextMenu: (v) => v.stopPropagation(),
      onWheel: (v) => v.stopPropagation(),
      children: [
        /* @__PURE__ */ h(
          Qn,
          {
            ref: l,
            rows: Xe.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (v) => d(v.target.value),
            onBlur: (v) => {
              var g;
              (g = c.current) != null && g.contains(v.relatedTarget) || p();
            },
            onKeyDown: (v) => {
              v.key !== "Escape" && !(v.key === "Enter" && (v.metaKey || v.ctrlKey)) || (v.preventDefault(), v.stopPropagation(), p());
            }
          }
        ),
        r ? /* @__PURE__ */ h(J, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (v) => v.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ h(Ur, { ...Wr, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const CR = {
  ArrowRight: { dir: 1, turn: !0, far: !1 },
  ArrowLeft: { dir: -1, turn: !0, far: !1 },
  ArrowDown: { dir: 1, turn: !1, far: !1 },
  ArrowUp: { dir: -1, turn: !1, far: !1 },
  PageDown: { dir: 1, turn: !1, far: !0 },
  PageUp: { dir: -1, turn: !1, far: !0 },
  " ": { dir: 1, turn: !1, far: !0 }
};
function OR({ key: e, shiftKey: t, metaKey: n, ctrlKey: r, altKey: o }) {
  const s = CR[e];
  return !s || n || r || o ? null : t ? e === " " ? { ...s, dir: -1 } : null : s;
}
const Vd = "retainpdf.reader.notes-up.v1", DR = 260;
function FR() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Vd)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function BR(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Vd, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function zR(e) {
  var p, w;
  const t = I(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, s = I(null), [a] = N(FR), i = I(/* @__PURE__ */ new Map()), c = L((y, v) => {
    if ((a.get(y) ?? 0) === v) return;
    cancelAnimationFrame(i.current.get(y) ?? 0);
    const g = a.get(y) ?? 0, S = performance.now(), T = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : DR, M = () => {
      const A = T ? Math.min(1, (performance.now() - S) / T) : 1, P = g + (v - g) * A * A * (3 - 2 * A);
      P > 0 ? a.set(y, P) : a.delete(y), A < 1 ? i.current.set(y, requestAnimationFrame(M)) : (i.current.delete(y), BR([...a.keys()])), t.current.refresh();
    };
    M();
  }, [a]);
  O(() => () => {
    for (const y of i.current.values()) cancelAnimationFrame(y);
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
    const y = (v) => {
      v.key !== "Escape" || Un(v.target) || (v.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", y, !0), () => window.removeEventListener("keydown", y, !0);
  }, [r, o]);
  const f = !!((w = e.notes) != null && w.state.open && !e.notes.state.open.editing);
  O(() => {
    var v;
    if (!f) return;
    if (r) {
      (v = t.current.notes) == null || v.state.close();
      return;
    }
    const y = (g) => {
      var S;
      g.key !== "Escape" || g.defaultPrevented || Un(g.target) || (g.preventDefault(), g.stopImmediatePropagation(), (S = t.current.notes) == null || S.state.close());
    };
    return window.addEventListener("keydown", y, !0), () => window.removeEventListener("keydown", y, !0);
  }, [f, r]);
  const m = L((y, v = () => !1) => {
    var A;
    const { notes: g, stage: S } = t.current, T = (A = S.current) == null ? void 0 : A.aspectOf(y);
    if (!g || !T) return [];
    const { open: M } = g.state;
    return bR({
      notes: g.state.notes,
      page: y,
      aspect: T,
      right: S.current.onRightHand(y),
      measure: jd,
      hidden: M != null && M.editing ? M.id : null,
      moved: s.current,
      up: (P) => a.get(P) ?? 0,
      pointed: g.pointed && v(g.pointed.serial) ? g.pointed : null
    });
  }, [a]), k = q(() => ({
    at: (y) => wR(m(y.page), y.x, y.y),
    leave: () => {
      var v, g, S;
      const y = (v = t.current.notes) == null ? void 0 : v.state;
      return y != null && y.open ? (y.open.editing ? (S = (g = document.activeElement) == null ? void 0 : g.blur) == null || S.call(g) : y.close(), !0) : !1;
    },
    open: (y) => {
      var S;
      const v = (S = t.current.notes) == null ? void 0 : S.state, g = v == null ? void 0 : v.notes.find((T) => T.id === y);
      g && v.setOpen({ id: y, editing: ya(g) && !gR(g.body) });
    },
    flip: (y) => c(y, a.get(y) ? 0 : 1),
    stick: (y) => {
      const { notes: v, pane: g, setSheet: S } = t.current;
      S(!1), v == null || v.state.startDraft(kR(y, g, v.versionId));
    },
    drag: (y) => {
      s.current = y, t.current.refresh();
    },
    drop: () => {
      var P, R;
      const y = s.current, { notes: v, history: g } = t.current, S = y && ((P = v == null ? void 0 : v.state.notes.find((E) => E.id === y.id)) == null ? void 0 : P.anchor), T = y && ((R = m(y.page).find((E) => E.id === y.id)) == null ? void 0 : R.box);
      if (s.current = null, !y || !S || !T) {
        t.current.refresh();
        return;
      }
      const M = { ...S, page: y.page, itemId: null, point: { x: T.x + T.w / 2, y: T.y } }, A = (E) => {
        var x;
        return (x = t.current.notes) == null ? void 0 : x.state.move(y.id, E);
      };
      A(M), g.push({ undo: () => A(S), redo: () => A(M) });
    }
  }), [m, c, a]), b = L(() => t.current.notes ? { ...k, sheet: t.current.sheet } : null, [k]);
  return { on: m, forHand: b };
}
const Bc = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), zc = 1600;
function Oo(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function HR(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, s) => s + 1), r = await Promise.all(n.map(async (o) => {
    const { width: s, height: a } = (await e.getPage(o)).getViewport({ scale: 1 });
    return s / a;
  }));
  return r.sort((o, s) => o - s)[Math.floor(r.length / 2)];
}
function UR({ book: e }) {
  var se, fe;
  const t = ((se = bn()) == null ? void 0 : se.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: s, lit: a, sheet: i, setSheet: c, toggleLamp: l, lamp: u, onDesk: d, onLight: f, onPage: m, onZoom: k, page: b, pageTo: p, paper: w, single: y, keptZoom: v, title: g, shut: S, onShut: T } = e, { bookmarks: M } = ro(e.scope), A = I(null), P = I(null), R = I(null), E = I(null), x = Dd(), _ = I({ tools: x, history: s, pane: r });
  _.current = { tools: x, history: s, pane: r };
  const D = I(/* @__PURE__ */ new Set()), C = L((B) => (D.current.add(B), () => {
    D.current.delete(B);
  }), []), U = I({ serial: 0, over: 0 }), K = I(null), Y = I(null), te = I(e.page);
  te.current = e.page;
  const oe = I(w);
  oe.current = w;
  const Q = I(g);
  Q.current = g;
  const ue = I(y);
  ue.current = y;
  const [me, ve] = N("loading"), G = L((B) => (B !== U.current.serial && (U.current = { serial: B, over: performance.now() + zc }, setTimeout(() => de.current(), zc + 20)), performance.now() < U.current.over), []), de = I(() => {
  }), { on: xe, forHand: ye } = zR({ notes: x.notes, ink: x.ink, pane: r, history: s, sheet: i, setSheet: c, stage: Y, refresh: () => de.current() }), ce = L(() => {
    var be;
    const B = Y.current, F = K.current;
    if (!B || !F) return;
    const X = E.current, ie = P.current, V = ((be = globalThis.getSelection) == null ? void 0 : be.call(globalThis)) ?? null, ee = !!(ie && (V != null && V.rangeCount) && !V.isCollapsed && ie.contains(V.getRangeAt(0).startContainer)) ? Zr(V) : [], re = X != null && X.marking ? "mark" : "pick";
    B.setMarks((Ee) => {
      var Ie, ze;
      const Re = xe(Ee, G), he = _.current.tools.paint(Ee, _.current.pane).map((_e) => _e.kind === "highlight" && _e.pointed && !G(_e.pointed) ? { ..._e, pointed: void 0 } : _e);
      ((Ie = X == null ? void 0 : X.live) == null ? void 0 : Ie.page) === Ee && he.push({ kind: "stroke", id: `live-${X.live.stroke.points.length}`, ...X.live.stroke });
      const le = (ze = ee.find((_e) => _e.page === Ee)) == null ? void 0 : ze.rects;
      if (!he.length && !le && !Re.length) return null;
      const Se = !!(X != null && X.touch && !X.marking && ee.length === 1), Pe = JSON.stringify([
        he.map((_e) => _e.kind === "highlight" ? [_e.id, _e.pointed ?? 0, _e.rects.length] : [_e.id, _e.color, _e.points.length]),
        (le == null ? void 0 : le.map((_e) => [_e.x, _e.y, _e.w, _e.h].map((rt) => +rt.toFixed(5)))) ?? null,
        re,
        Se,
        Re
      ]);
      return { paints: he, notes: Re, selection: le ? { rects: le, tone: re, ends: Se } : null, key: Pe };
    }, (Ee) => Lu(`var(--${Ee})`, F));
  }, [xe, G]);
  de.current = ce, O(() => {
    const B = K.current;
    if (!B || !n || t < 1) return;
    let F = null, X = !1;
    ve("loading");
    const ie = Bc(B.clientWidth), V = new ResizeObserver(() => {
      Object.assign(ie, Bc(B.clientWidth)), F == null || F.resize();
    }), z = uR(A.current.parentElement, B, () => F && {
      book: F.outline(),
      things: F.desk.spots().map(({ x: le, y: Se, w: Pe, h: Ie }) => ({ left: le - Pe / 2, right: le + Pe / 2, top: Se - Ie / 2, bottom: Se + Ie / 2 }))
    }), ee = () => F == null ? void 0 : F.setBackground(getComputedStyle(B).backgroundColor), re = new MutationObserver(ee);
    (async () => {
      const [{ BookStage: le }, Se] = await Promise.all([import("./book-stage-x6mbVJp7.js"), HR(n, t)]);
      if (X) return;
      F = Y.current = new le({
        canvas: B,
        pdf: n,
        numPages: t,
        aspect: Se,
        room: ie,
        onPage: m,
        onZoom: k,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var Ie;
          return (Ie = A.current) == null ? void 0 : Ie.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const Ie of D.current) Ie();
          d(!!(F != null && F.desk.on)), F && f({ lit: F.desk.lit, lamp: F.desk.lamp, window: F.desk.window }), z.check();
        },
        page: te.current,
        single: ue.current,
        zoom: v.current,
        onShut: T,
        paper: oe.current,
        title: Q.current,
        bookId: e.scope,
        background: getComputedStyle(B).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const Pe = R.current = new SR(P.current, _.current.pane, n);
      E.current = new NR(F, Pe, () => ({
        notes: ye(),
        ink: _.current.tools.ink,
        marker: _.current.tools.marker,
        words: _.current.tools.words,
        history: _.current.history,
        pane: _.current.pane
      }), ce), o.current = {
        goToPage: (Ie) => F == null ? void 0 : F.goToPage(Ie),
        turn: (Ie) => F == null ? void 0 : F.turn(Ie),
        zoomBy: (Ie) => F == null ? void 0 : F.zoomBy(Ie),
        zoomReset: () => F == null ? void 0 : F.zoomReset(),
        toggleLamp: () => F == null ? void 0 : F.desk.toggleLamp(),
        setLight: (Ie) => F == null ? void 0 : F.desk.setLight(Ie),
        toggleShut: () => (F == null ? void 0 : F.phase) === "shut" || (F == null ? void 0 : F.phase) === "closing" ? F.unshut() : F == null ? void 0 : F.shut()
      }, F.reportAgain(), ce(), V.observe(B), re.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), ve("ready");
    })().catch((le) => {
      X || (console.warn("[reader] 书本没打开：", le), ve("failed"));
    });
    const be = (le) => {
      le.preventDefault();
      const { deltaX: Se, deltaY: Pe, deltaMode: Ie, ctrlKey: ze, metaKey: _e } = le;
      F == null || F.wheel({ ...Oo(le, B), deltaX: Se, deltaY: Pe, deltaMode: Ie, ctrlKey: ze, metaKey: _e });
    }, Ee = (le) => {
      var Ie, ze;
      const Se = OR(le);
      if (le.defaultPrevented || !Se) return;
      const Pe = le.target;
      (Ie = Pe == null ? void 0 : Pe.closest) != null && Ie.call(Pe, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || Un(Pe) || le.key === " " && ((ze = Pe == null ? void 0 : Pe.closest) != null && ze.call(Pe, "button, a, summary, [role='button']")) || (le.preventDefault(), Se.turn ? F == null || F.turn(Se.dir) : F == null || F.readOn(Se.dir, Se.far));
    }, Re = A.current;
    Re == null || Re.addEventListener("wheel", be, { passive: !1 });
    const he = Re ? ru(Re, () => {
      if (!(F != null && F.zoomed) || F.pointers.size) return null;
      const le = F.takeHold();
      return { move: (Se, Pe) => F == null ? void 0 : F.carry(le, Se, Pe), cursor: F.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", Ee), () => {
      var le, Se;
      X = !0, V.disconnect(), re.disconnect(), z.stop(), Re == null || Re.removeEventListener("wheel", be), he == null || he(), window.removeEventListener("keydown", Ee), o.current = null, T(!1), (le = E.current) == null || le.drop(), E.current = null, (Se = R.current) == null || Se.clear(), R.current = null, Y.current = null, F == null || F.dispose();
    };
  }, [n, t, o, d, f, m, T, k, ce, ye, e.scope, v]), O(() => {
    var B;
    me === "ready" && ((B = Y.current) == null || B.setPaper(w));
  }, [me, w]), O(() => {
    var B;
    me === "ready" && ((B = Y.current) == null || B.setTitle(g));
  }, [me, g]), O(() => {
    var B;
    me === "ready" && ((B = Y.current) == null || B.setSingle(y, v.current));
  }, [me, y, v]);
  const ke = (fe = x.ink) == null ? void 0 : fe.setTool;
  O(() => {
    var B, F, X;
    S && ((B = E.current) == null || B.drop(), ke == null || ke(null), c(!1), R.current && ((X = (F = globalThis.getSelection) == null ? void 0 : F.call(globalThis)) == null || X.removeAllRanges()));
  }, [S, ke, c]), O(() => {
    var B;
    me === "ready" && ((B = R.current) == null || B.show(b === p ? [b] : [b, p]).catch(() => {
    }));
  }, [me, b, p, n]), O(ce, [ce, x, me]), O(() => {
    let B = 0;
    const F = () => {
      cancelAnimationFrame(B), B = requestAnimationFrame(ce);
    };
    return document.addEventListener("selectionchange", F), () => {
      cancelAnimationFrame(B), document.removeEventListener("selectionchange", F);
    };
  }, [ce]), O(() => {
    const B = A.current;
    if (B)
      return a0(B, {
        flatten: (F, X) => {
          var be, Ee;
          const ie = K.current, V = ie == null ? void 0 : ie.getBoundingClientRect(), z = V && ((be = Y.current) == null ? void 0 : be.spotAt(F - V.left, X - V.top)), ee = z && ((Ee = R.current) == null ? void 0 : Ee.slotOf(z.page));
          if (!ee) return null;
          const re = ee.slot.getBoundingClientRect();
          return { target: ee.slot, clientX: re.left + z.x * re.width, clientY: re.top + z.y * re.height };
        },
        project: (F) => {
          var be, Ee, Re;
          const X = [...((be = P.current) == null ? void 0 : be.children) ?? []].find((he) => {
            const le = he.getBoundingClientRect();
            return F.left < le.right && F.right > le.left;
          }), ie = X && Ut(X), V = (Ee = K.current) == null ? void 0 : Ee.getBoundingClientRect();
          if (!ie || !V) return null;
          const z = [];
          for (const he of [F.left, F.right])
            for (const le of [F.top, F.bottom]) {
              const Se = (Re = Y.current) == null ? void 0 : Re.pointOf(ie.page, (he - ie.left) / ie.width, (le - ie.top) / ie.height);
              if (!Se) return null;
              z.push(Se);
            }
          const ee = z.map((he) => he[0] + V.left), re = z.map((he) => he[1] + V.top);
          return { left: Math.min(...ee), right: Math.max(...ee), top: Math.min(...re), bottom: Math.max(...re) };
        }
      });
  }, []), O(() => {
    const B = K.current, F = (X) => {
      var ie;
      (ie = E.current) != null && ie.dragged && X.stopPropagation();
    };
    return B == null || B.addEventListener("click", F), () => B == null ? void 0 : B.removeEventListener("click", F);
  }, [n]);
  const W = (B) => (F) => {
    var Re;
    const X = E.current;
    if (!X || F.button > 0) return;
    if (B === "down" && F.currentTarget.setPointerCapture(F.pointerId), F.pointerType === "touch") {
      const { clientX: he, clientY: le } = Oo(F, F.currentTarget);
      (Re = Y.current) == null || Re.desk.point(B === "up" ? null : [he, le]);
    }
    const { pointerId: ie, pointerType: V, buttons: z, width: ee, height: re, timeStamp: be, type: Ee } = F;
    X[B]({ pointerId: ie, pointerType: V, buttons: z, width: ee, height: re, timeStamp: be, type: Ee, ...Oo(F, F.currentTarget) });
  };
  return /* @__PURE__ */ $("div", { ref: A, className: "reader-book", "data-reader-book": me, onPointerMoveCapture: (B) => {
    var X, ie;
    const F = B.pointerType === "touch" ? null : (X = K.current) == null ? void 0 : X.getBoundingClientRect();
    F && ((ie = Y.current) == null || ie.desk.point([B.clientX - F.left, B.clientY - F.top]));
  }, onPointerLeave: () => {
    var B, F;
    !((B = x.ink) != null && B.tool) && !i && ((F = Y.current) == null || F.desk.point(null));
  }, children: [
    /* @__PURE__ */ h(
      "canvas",
      {
        ref: K,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": S ? `书本，合着，读到第 ${e.page} 页` : `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: W("down"),
        onMouseDown: (B) => {
          var F;
          (F = E.current) != null && F.dragged && B.preventDefault();
        },
        onPointerMove: W("move"),
        onPointerUp: W("up"),
        onPointerCancel: W("up"),
        onPointerLeave: () => {
          var B;
          return (B = E.current) == null ? void 0 : B.leave();
        }
      },
      Tr(n)
    ),
    me === "ready" ? /* @__PURE__ */ h(mR, { stage: Y, bookmarks: M, onFrame: C }, `flags-${Tr(n)}`) : null,
    me === "ready" ? /* @__PURE__ */ h(fR, { stage: Y, ink: x.ink, lit: a, lamp: u, onLamp: l, pad: !!x.notes, sheet: i, onSheet: c, onFrame: C }, `desk-${Tr(n)}`) : null,
    me === "ready" ? /* @__PURE__ */ h(hR, { stage: Y, onFrame: C }, `edge-${Tr(n)}`) : null,
    me === "ready" && x.notes ? /* @__PURE__ */ h(_R, { stage: Y, notes: x.notes, history: s, pages: [b, p], onFrame: C }) : null,
    /* @__PURE__ */ h("div", { ref: P, className: "reader-book-flat" }),
    me === "ready" ? null : /* @__PURE__ */ h("p", { className: "reader-book-note", role: "status", children: me === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const Do = /* @__PURE__ */ new WeakMap();
let jR = 1;
function Tr(e) {
  return e ? (Do.has(e) || Do.set(e, jR++), Do.get(e)) : 0;
}
function WR(e, t = "", n = "") {
  const [r, o] = N({ documentId: "", title: "" });
  O(() => {
    var i, c;
    if (!e || !t) return;
    let a = !1;
    return Promise.resolve((c = (i = Qe()).fetchDocument) == null ? void 0 : c.call(i, t)).then((l) => {
      a || o({ documentId: t, title: `${(l == null ? void 0 : l.title) || ""}`.trim() });
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]);
  const s = r.documentId === t ? r.title : "";
  return (hl(s) ? n : s).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function qR(e, t) {
  const n = I([]), r = I([]), o = I(Promise.resolve()), [, s] = N(0), a = L(() => s((m) => m + 1), []);
  O(() => {
    n.current = [], r.current = [], a();
  }, [t, a]);
  const i = L((m) => {
    n.current = [...n.current.slice(-49), m], r.current = [], a();
  }, [a]), c = L((m, k, b) => {
    const p = m.current.pop();
    p && (k.current.push(p), o.current = o.current.then(() => p[b]()).catch(() => {
    }), a());
  }, [a]), l = L(() => c(n, r, "undo"), [c]), u = L(() => c(r, n, "redo"), [c]);
  O(() => {
    if (!e) return;
    const m = (k) => {
      !(k.metaKey || k.ctrlKey) || k.altKey || k.key.toLowerCase() !== "z" || k.target instanceof Element && k.target.closest("input, textarea, select, [contenteditable='true']") || Un(k.target) || !(k.shiftKey ? r : n).current.length || (k.preventDefault(), k.stopImmediatePropagation(), k.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", m, !0), () => window.removeEventListener("keydown", m, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return q(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const KR = 350, VR = 300, XR = 400, YR = 1200;
function JR({ documentId: e, jobTitle: t, persistenceKey: n, available: r, single: o, pane: s, documents: a, loadTranslatedPdf: i, currentPage: c, goToPage: l, handle: u }) {
  const [d, f] = N(() => {
    var V;
    return ((V = We(n)) == null ? void 0 : V.book) === !0;
  });
  O(() => {
    var V;
    return f(((V = We(n)) == null ? void 0 : V.book) === !0);
  }, [n]);
  const m = d && r, k = WR(m, e, t), [b, p] = N(() => {
    var V;
    return ((V = We(n)) == null ? void 0 : V.bookPaper) ?? Ua;
  });
  O(() => {
    var V;
    return p(((V = We(n)) == null ? void 0 : V.bookPaper) ?? Ua);
  }, [n]);
  const w = L((V) => {
    It(n, { bookPaper: V }), p(V);
  }, [n]), [y, v] = N(c), g = I(y);
  g.current = y;
  const [S, T] = N(c), [M, A] = N(1), P = I(1);
  q(() => {
    var V;
    P.current = ((V = We(n)) == null ? void 0 : V.bookZoom) ?? 1;
  }, [n]);
  const R = I(void 0), E = L((V) => {
    A(V), !(!ve.current.single || ve.current.shut) && (P.current = Math.max(1, V), clearTimeout(R.current), R.current = setTimeout(() => It(n, { bookZoom: Math.round(P.current * 100) / 100 }), XR));
  }, [n]), [x, _] = N(!1), [D, C] = N(!1), [U, K] = N("desk"), [Y, te] = N("day"), [oe, Q] = N(!1);
  O(() => Q(!1), [m, s, n]);
  const [ue, me] = N(!1), ve = I({ single: o, shut: !1 });
  ve.current.single = o;
  const G = L((V) => {
    ve.current.shut = V, me(V);
  }, []), de = L(() => {
    var V;
    return (V = u.current) == null ? void 0 : V.toggleShut();
  }, [u]), xe = L(() => {
    var V;
    return (V = u.current) == null ? void 0 : V.toggleLamp();
  }, [u]), ye = L((V) => {
    var z;
    return (z = u.current) == null ? void 0 : z.setLight(V);
  }, [u]), ce = L((V) => {
    C(V.lit), K(V.lamp), te(V.window);
  }, []), ke = qR(m, `${n}:${s}`), W = I({ page: c, goToPage: l, syncedAt: -1 / 0 });
  W.current.page = c, W.current.goToPage = l;
  const Z = I(void 0), se = L((V) => {
    V ? (v(W.current.page), A(1)) : Z.current && (clearTimeout(Z.current), Z.current = void 0, v((z) => (queueMicrotask(() => W.current.goToPage(z)), z))), It(n, { book: V }), f(V);
  }, [n]), fe = L(() => se(!d), [se, d]), B = L((V, z) => {
    v(V), T(z);
    const ee = (be) => Rl(be, ve.current.single ? "off" : "cover"), re = ee(V) === ee(g.current);
    g.current = V, !re && (clearTimeout(Z.current), Z.current = setTimeout(() => {
      Z.current = void 0, ee(V) !== ee(W.current.page) && (W.current.syncedAt = performance.now(), W.current.goToPage(V));
    }, KR));
  }, []);
  O(() => () => clearTimeout(Z.current), []), O(() => {
    if (!m) return;
    u.current || v(c);
    const V = setTimeout(() => {
      var z;
      Z.current || performance.now() - W.current.syncedAt < YR || (z = u.current) == null || z.goToPage(c);
    }, VR);
    return () => clearTimeout(V);
  }, [c, m, u]);
  const F = a[s], [X, ie] = N(null);
  return O(() => {
    if (ie(null), !m || F || s !== "translated") return;
    let V = !1;
    return i().then((z) => {
      V || ie(z);
    }), () => {
      V = !0;
    };
  }, [m, F, s, i]), q(
    () => ({ on: m, single: o, keptZoom: P, title: k, pane: s, pdf: F ?? X, page: y, pageTo: Math.max(y, S), zoom: M, desk: x, lit: D, sheet: oe, setSheet: Q, shut: ue, onShut: G, toggleShut: de, scope: n, paper: b, setPaper: w, history: ke, handle: u, setOn: se, toggle: fe, toggleLamp: xe, onPage: B, onZoom: E, onDesk: _, lamp: U, window: Y, setLight: ye, onLight: ce }),
    [m, o, G, E, k, s, F, X, y, S, M, x, D, oe, ue, de, n, b, w, ke, u, se, fe, xe, B, U, Y, ye, ce]
  );
}
const Xd = "retainpdf:reader:side-pins:v1";
function GR() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Xd)) || "{}");
    return { toc: (t == null ? void 0 : t.toc) === !0, notes: (t == null ? void 0 : t.notes) === !0 };
  } catch {
    return { toc: !1, notes: !1 };
  }
}
function ZR() {
  const [e, t] = N(GR), [n, r] = N(!1);
  O(() => {
    var i;
    try {
      (i = globalThis.localStorage) == null || i.setItem(Xd, JSON.stringify(e));
    } catch {
    }
  }, [e]);
  const o = L((i) => t((c) => ({ ...c, toc: i })), []), s = L((i) => t((c) => ({ ...c, notes: i })), []), a = (i) => i ? { pinned: e.toc, set: o } : { pinned: n, set: r };
  return { notes: e.notes, setNotes: s, tocAt: a };
}
function QR({ onUnpin: e }) {
  return /* @__PURE__ */ $("div", { className: "reader-notes-head", children: [
    /* @__PURE__ */ h("span", { children: "旁注" }),
    /* @__PURE__ */ h(J, { className: "reader-side-pin", "aria-label": "取消固定", title: "取消固定", "aria-pressed": !0, onClick: e, children: /* @__PURE__ */ h(jr, { ...we, "aria-hidden": !0 }) })
  ] });
}
const eP = ["ask"], tP = ["ink"], nP = { crop: "截图：书本里还不能用" };
function rP() {
  var Ta;
  const e = ZR(), t = qp(e.notes), { boot: n, panes: r, session: o } = t, s = Kx({ shellEl: t.shell.shellEl, pane: t.panes.primaryPane, resetKey: t.viewStateKey }), { mark: a } = s, i = Jx(s), c = I(null), l = L((Me, He, Et = "跳转") => {
    var Ea;
    a(Et), (Ea = c.current) == null || Ea.goToPage(Me), t.goToPage(Me, He);
  }, [a, t.goToPage]), u = L((Me, He, Et = "跳转") => {
    a(Et), t.jumpToAnchor({ block_id: Me }, He);
  }, [a, t.jumpToAnchor]), d = L((Me) => l(Me, void 0, "目录"), [l]), f = L((Me) => u(Me, void 0, "目录"), [u]), m = L((Me) => l(Me, void 0, "页码"), [l]), k = gM(t.viewStateKey), b = k.panel, p = k.setPanel, w = b !== null, y = vx(), { reserveRight: v } = y, g = w || v > 0, S = b ? GT(b) : 0, T = w ? S : v, M = Bx(t, a), { finder: A, findTerm: P } = M, R = !!A && M.pinned, { pinned: E, set: x } = e.tocAt(M.pinned), _ = E && M.pinned, { notesRoom: D } = t.shell, C = L(() => {
    p(null);
  }, []);
  kx(v, b, C);
  const { liveTranslationVisible: U, setLiveTranslationVisible: K, paneComposition: Y, liveToggles: te, sourceViewOnly: oe, visiblePdfMode: Q } = GM(
    t,
    w,
    YM(t.shell.shellWidth, g || R || _ || D > 0)
  );
  eR(t, oe);
  const ue = b || (t.mode === "compare" ? "compare" : "reading"), { docDark: me, toggleDocDark: ve } = BM(), { latestLivePage: G, jumpToLatestLivePage: de, offerCompletion: xe, setCompletionDismissedKey: ye, sourcePaneAction: ce } = ZM(t, {
    liveTranslationVisible: U,
    setLiveTranslationVisible: K,
    liveToggles: te,
    sourceViewOnly: oe,
    visiblePdfMode: Q
  }), ke = L((Me) => {
    const He = JM(Me, t.liveTranslationAvailable);
    He !== null && K(He), t.setModeKeepingPage(Me);
  }, [t.liveTranslationAvailable, t.setModeKeepingPage]), W = L((Me) => {
    p(Me);
  }, []), [Z] = N(vM), se = L((Me) => t.jumpToAnchor({ block_id: Me }), [t.jumpToAnchor]), fe = L((Me) => u(Me, void 0, "待改"), [u]), B = _M(t.sourceOnly ? "" : o.jobId, t.currentPage, fe), [F, X] = N(null), ie = u, { bookmarks: V, onPdfOutline: z, onPdfDocument: ee, zoomItem: re, setZoomItem: be, zoomBlock: Ee, closeZoom: Re, zoomDocuments: he } = nR(t), { blockEdit: le, editBlock: Se, revisedBlocks: Pe } = Px(t, Q, Z), [Ie, ze] = N(null), _e = L(() => ze(null), []), rt = e0({ documentId: o.documentId, jobId: o.jobId }), [qe, it] = N(!1), Ke = qe ? null : o.translatedLayout, Je = t.sessionFiles.translatedUrl, Ge = I(null), Lt = L(() => {
    var Me;
    if (!Je) return Promise.resolve(null);
    if (((Me = Ge.current) == null ? void 0 : Me.url) !== Je) {
      const He = fl(Je).catch((Et) => (console.warn("[reader] 译文 PDF 没读到：", Et), Ge.current = null, null));
      Ge.current = { url: Je, promise: He };
    }
    return Ge.current.promise;
  }, [Je]), j = JR({
    documentId: o.documentId,
    jobTitle: o.title || "",
    persistenceKey: t.viewStateKey,
    available: Q !== "compare" && t.showHud,
    single: t.spread === "off",
    pane: Q === "translated" ? "translated" : "source",
    documents: he,
    loadTranslatedPdf: Lt,
    currentPage: t.currentPage,
    goToPage: t.goToPage,
    handle: c
  });
  Gp({
    toggleDocDark: j.on ? void 0 : ve,
    mode: Q,
    sourceOnly: t.sourceOnly,
    setMode: t.setModeKeepingPage,
    userZoom: t.userZoom,
    onZoomChange: t.onZoomChange,
    zoomBook: j.on ? c : void 0,
    currentPage: j.on ? j.page : t.currentPage,
    numPages: r.hudNumPages,
    goToPage: m,
    spread: j.on && !j.single ? "cover" : t.layoutSpread,
    toggleSpread: t.toggleSpread,
    enabled: t.showHud
  });
  const H = q(
    () => ({
      canHtml: !!o.translatedLayout,
      usePdf: qe,
      setUsePdf: it,
      layout: Ke,
      loadPdf: Lt
    }),
    [o.translatedLayout, qe, Ke, Lt]
  ), {
    readerApi: ne,
    contributionStore: ae,
    contributions: pe,
    pageLayers: Le,
    compareVersion: ge,
    textMarks: Oe,
    menuSections: je,
    pointerTakenId: ba
  } = Sx(t, y, {
    translationVersions: rt,
    bookmarks: V,
    regionHover: Z,
    assistantPanel: b,
    closeAssistant: C,
    openAssistant: W,
    visiblePdfMode: Q,
    changeWorkspace: ke,
    jumpToBlockIn: ie,
    zoomDocuments: he,
    editBlock: le.available && !le.blockedReason ? Se : null,
    translatedPane: H,
    panelHost: F,
    goToPage: l,
    setNotesPinned: e.setNotes
  }), wa = !!ba, [Yd, Jd] = N([]), Gd = q(() => ({
    bindShell: t.shell.bindShell,
    shellEl: t.shell.shellEl,
    shellWidth: t.shell.shellWidth,
    userZoom: t.userZoom,
    onZoomChange: t.onZoomChange,
    spread: t.layoutSpread,
    rowHeights: t.rowHeights,
    mountSource: t.panes.mountSource,
    mountTranslated: t.panes.mountTranslated,
    onMetrics: t.panes.onMetrics,
    onNumPagesChange: t.panes.onNumPages,
    sourceUrl: t.sessionFiles.sourceUrl,
    translatedUrl: t.sessionFiles.translatedUrl,
    sourceFile: t.sessionFiles.sourceFile,
    translatedFile: t.sessionFiles.translatedFile,
    regions: o.regions,
    readerMetadata: o.readerMetadata,
    activeRegion: t.activeRegion,
    regionHover: Z,
    jumpToBlock: se,
    revisedBlocks: Pe,
    onPdfOutline: z,
    onPdfDocument: ee,
    zoomBlock: Ee,
    textMarks: Oe,
    pageLayers: Le,
    editBlock: le.available ? Se : void 0,
    blockEdit: le,
    editShowsSource: Q !== "compare",
    findTerm: A === "search" ? P : "",
    compareVersion: ge,
    translatedLayout: Ke,
    pointerTaken: wa,
    sourceOnly: t.sourceOnly,
    sourceViewOnly: oe,
    download: t.download,
    goToPage: m,
    assistant: { select: W, close: C },
    docDark: me,
    toggleDocDark: ve
  }), [
    t.shell,
    t.userZoom,
    t.onZoomChange,
    t.layoutSpread,
    t.rowHeights,
    t.panes,
    t.sessionFiles,
    o.regions,
    o.readerMetadata,
    t.activeRegion,
    Z,
    se,
    Pe,
    z,
    ee,
    Ee,
    Oe,
    Le,
    le,
    Se,
    Q,
    A,
    P,
    ge,
    Ke,
    wa,
    t.sourceOnly,
    oe,
    t.download,
    m,
    W,
    C,
    me,
    ve
  ]), va = q(() => ({
    currentPage: j.on ? j.page : t.currentPage,
    numPages: r.hudNumPages
  }), [j.on, j.page, t.currentPage, r.hudNumPages]), Zd = [
    bl,
    `is-workspace-${ue}`,
    w ? "is-assistant-open" : "",
    A ? "is-finder-open" : "",
    R ? "is-sidebar-pinned" : "",
    _ ? "is-toc-docked" : "",
    _ || D ? "is-one-sheet" : "",
    D ? "is-notes-pinned" : "",
    Y.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" "), ka = D + (_ ? lm : 0), Sa = Q === "compare", oo = Sa || t.layoutSpread !== "off", Qd = su(t.shell.shellWidth, g && !oo, (Ta = globalThis.document) == null ? void 0 : Ta.documentElement.clientWidth, S, oo ? 0 : ka), so = D || (_ && !oo && !g && t.shell.notesFit ? Ir : 0), ao = dm({ width: t.shell.shellWidth + D - so, room: so, pages: Ml(Qd, t.userZoom) * (t.layoutSpread !== "off" ? 2 : 1), compare: Sa }), ef = Nx({ documentId: o.documentId, jobId: o.jobId, versions: rt, page: va.currentPage });
  return /* @__PURE__ */ h(Wb, { api: ne, store: ae, children: /* @__PURE__ */ h(jy, { value: Gd, hud: va, children: /* @__PURE__ */ $(
    "div",
    {
      className: Zd,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": ue,
      "data-pointer-taken": ba || void 0,
      onContextMenu: (Me) => {
        const He = $M(Me);
        if (!He) return;
        const Et = [
          ...g0(),
          ...mi(pe, { ...Wn(Me), page: He.page })
        ];
        !Et.length && !je.length || (Me.preventDefault(), Jd(Et), ze(He));
      },
      children: [
        /* @__PURE__ */ $("div", { className: "reader-workspace", children: [
          _ ? /* @__PURE__ */ h(Xi, { bookmarks: V, onJumpPage: d, onJumpBlock: f, pinned: !0, docked: !0, onPinChange: x }) : null,
          /* @__PURE__ */ h(qM, { state: M, bookmarkScope: t.viewStateKey, issues: B, journal: s, outline: V }),
          /* @__PURE__ */ $("div", { className: "reader-stage", style: so ? { "--reader-notes-pad": `${ao.pad}px`, "--reader-notes-blank": `${ao.blank}px` } : void 0, children: [
            /* @__PURE__ */ h(
              $b,
              {
                mode: Q,
                documentReady: !!o.jobId,
                sourceViewOnly: oe,
                onModeChange: ke,
                compareExtra: /* @__PURE__ */ h(un, { place: "compare" }),
                study: ef,
                liveTranslation: te.topBarPill ? {
                  visible: U,
                  state: t.liveTranslation,
                  onToggle: () => K((Me) => !Me),
                  latestPage: U ? G : null,
                  currentPage: t.currentPage,
                  onJumpToLatest: de
                } : null,
                completion: xe ? {
                  onOpenCompare: () => {
                    ye(t.viewStateKey), ke("compare");
                  }
                } : null,
                start: /* @__PURE__ */ h(og, { onBeforeClose: o.prepareClose })
              }
            ),
            _ ? null : /* @__PURE__ */ h(Xi, { bookmarks: V, onJumpPage: d, onJumpBlock: f, pinned: E, onPinChange: x }),
            D && !j.on && ao.blank >= Ir - 10 ? /* @__PURE__ */ h(QR, { onUnpin: () => e.setNotes(!1) }) : null,
            /* @__PURE__ */ h(xM, { active: b, margins: Q !== "compare" && !j.on }),
            /* @__PURE__ */ h(S0, { menuItemsAt: (Me) => mi(pe, Me) }),
            /* @__PURE__ */ h(
              Sb,
              {
                paneComposition: Y,
                markdownSplit: w,
                assistantSplit: g,
                fixedPanelWidth: S,
                keptWidth: ka,
                liveTranslation: t.liveTranslation,
                sourcePaneAction: ce
              }
            ),
            j.on ? /* @__PURE__ */ h(UR, { book: j }) : null,
            /* @__PURE__ */ h(HE, { loading: n.loading, failed: n.failed, text: n.text, percent: n.percent, regionsError: !!o.readerErrors.regions, metadataError: !!o.readerErrors.metadata, onRetry: o.refreshJobArtifacts }),
            /* @__PURE__ */ h(
              pM,
              {
                mode: Q,
                modeControls: null,
                bookmarkScope: t.viewStateKey,
                startSlot: /* @__PURE__ */ h(SM, { open: A, onToggle: M.toggleSidebar, issueCount: B.issues.length }),
                leftSlot: /* @__PURE__ */ h(OM, { edit: le }),
                askSlot: /* @__PURE__ */ h(un, { place: "side", only: eP }),
                toolsSlot: /* @__PURE__ */ h(un, { place: "bottom", without: j.on ? tP : void 0, off: j.on ? nP : void 0 }),
                spread: { on: t.spread !== "off", fits: t.spread === "off" || t.layoutSpread !== "off", available: Q !== "compare", onToggle: t.toggleSpread },
                book: {
                  on: j.on,
                  available: Q !== "compare",
                  zoom: j.zoom,
                  pageTo: j.pageTo,
                  shut: j.shut,
                  tray: /* @__PURE__ */ h(aR, { history: j.history, desk: j.desk, lit: j.lit, onLamp: j.toggleLamp, sheet: j.sheet, onSheet: j.setSheet, light: { lamp: j.lamp, window: j.window }, onLight: j.setLight, paper: j.paper, onPaper: j.setPaper, shut: j.shut, onShut: j.toggleShut }),
                  onTurn: (Me) => {
                    var He;
                    return (He = c.current) == null ? void 0 : He.turn(Me);
                  },
                  onToggle: j.toggle,
                  onZoom: (Me) => {
                    var He;
                    return (He = c.current) == null ? void 0 : He.zoomBy(Me);
                  },
                  onZoomReset: () => {
                    var Me;
                    return (Me = c.current) == null ? void 0 : Me.zoomReset();
                  }
                }
              }
            )
          ] }),
          /* @__PURE__ */ $(
            "aside",
            {
              className: "reader-dock",
              hidden: !g,
              "data-dock": T ? "extension" : w ? "panel" : void 0,
              style: T ? { "--reader-dock-width": `${T}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(QT, { active: b }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: X })
              ]
            }
          )
        ] }),
        w && !S ? /* @__PURE__ */ h(BE, {}) : null,
        /* @__PURE__ */ h(
          KM,
          {
            session: o,
            zoomDocuments: he,
            translatedLayout: Ke,
            zoomItem: re,
            setZoomItem: be,
            closeZoom: Re,
            visiblePdfMode: Q
          }
        ),
        /* @__PURE__ */ h(CM, { menu: Ie, onClose: _e, actions: Yd, sections: je }),
        /* @__PURE__ */ h(Lw, { extensions: no }),
        /* @__PURE__ */ h(wM, {}),
        /* @__PURE__ */ h(Gx, { page: i.peekingFrom })
      ]
    }
  ) }) });
}
function $P() {
  return /* @__PURE__ */ h(rP, {});
}
export {
  jv as A,
  _a as B,
  Jb as C,
  Zb as D,
  TP as E,
  kP as F,
  et as G,
  Za as H,
  LP as I,
  _P as J,
  Xe as K,
  cs as L,
  Fd as M,
  Ks as N,
  MP as P,
  ik as Q,
  $P as R,
  rP as a,
  ju as b,
  JS as c,
  Qs as d,
  IP as e,
  Ku as f,
  ji as g,
  sS as h,
  Xr as i,
  Ew as j,
  Tw as k,
  Nk as l,
  Xt as m,
  Sw as n,
  Wi as o,
  AP as p,
  EP as q,
  vk as r,
  NP as s,
  xP as t,
  Ue as u,
  RP as v,
  PP as w,
  SP as x,
  bv as y,
  Tu as z
};
//# sourceMappingURL=ReaderApp-Agjj1MmY.js.map

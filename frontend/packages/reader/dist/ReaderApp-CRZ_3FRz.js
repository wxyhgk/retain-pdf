var Hd = Object.defineProperty;
var ys = (e) => {
  throw TypeError(e);
};
var Ud = (e, t, n) => t in e ? Hd(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var lt = (e, t, n) => Ud(e, typeof t != "symbol" ? t + "" : t, n), bs = (e, t, n) => t.has(e) || ys("Cannot " + n);
var wn = (e, t, n) => (bs(e, t, "read from private field"), n ? n.call(e) : t.get(e)), ws = (e, t, n) => t.has(e) ? ys("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), vs = (e, t, n, r) => (bs(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as $, jsx as h, Fragment as Ae } from "react/jsx-runtime";
import { useState as A, useEffect as D, useMemo as W, useCallback as _, useRef as I, useLayoutEffect as Ie, memo as mn, createContext as qt, useContext as St, Fragment as Br, forwardRef as jd, useImperativeHandle as Sa, useSyncExternalStore as Kt, Component as Wd, Suspense as Gn, lazy as pn, useId as Lc } from "react";
import { pdfjs as Fn, Page as qd, Document as Kd } from "react-pdf";
import { requireAdapter as gn, getReaderAdapters as at } from "./adapters.js";
import { resolveReaderDownloadName as Vd, resolveReaderDownloadUrls as Xd, READER_PROGRESS_COPY as gt, trimString as Rr, READER_DOWNLOAD_ACTIONS as Yd, disabledReason as Jd } from "./runtime/state.js";
import { r as Gd, b as Zd } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as Lo, isFinishedJobStatus as zn } from "@retainpdf/domain/job";
import { n as $c, d as Qd, f as no, k as ks, b as ef, c as tf, j as Ke, p as nt, g as nf, l as tt, i as Fr, e as Cc, r as rf } from "./reader-regions-H_s1GroA.js";
import { fetchDocumentReading as of } from "@retainpdf/api/documents";
import { isReaderTransportError as af, createReaderTransportError as sf, versionBeforeStudy as cf, rememberBeforeStudy as lf } from "./contracts.js";
import { toast as $o, Toaster as uf } from "sonner";
import { BackIcon as Oc, BAR_ICON as Te, EditIcon as Dc, ITEM_ICON as Me, EnlargeIcon as df, DoneIcon as Hn, CloseIcon as ht, CopyIcon as zr, UpIcon as ff, DownIcon as hf, HistoryIcon as mf, LoadingIcon as pf, SourceIcon as Bc, CompareIcon as Fc, TranslatedIcon as zc, StudyIcon as gf, LiveIcon as yf, ArrowDownIcon as bf, FinishedIcon as wf, MoreIcon as Hc, StickyIcon as Uc, AskIcon as Ta, ImportantOnIcon as Zn, ImportantIcon as Hr, DeleteIcon as Ur, AnnotateIcon as Qn, AttachPageIcon as vf, CropIcon as kf, VersionsIcon as Sf, HighlightIcon as Tf, HtmlPageIcon as Ef, UndoIcon as jc, InkIcon as Ss, MarkdownIcon as xf, QuizIcon as Mf, PinnedIcon as Rf, PinIcon as Pf, SearchIcon as Wc, SMALL_ICON as jr, CaretIcon as Co, CARET_ICON as Pr, CaretRightIcon as If, PrevIcon as Ea, NextIcon as qc, ZoomOutIcon as Kc, PlusIcon as Vc, BoardIcon as Xc, PlayIcon as Af, TraceIcon as Nf, HelpIcon as Yc, BookmarkedIcon as _f, BookmarkIcon as Lf, SpreadIcon as $f, BookIcon as Cf, DocDarkIcon as Of, StackIcon as Df, RedoIcon as Bf, LampIcon as Ff, ClosedBookIcon as zf } from "@retainpdf/icons";
import { Button as J, Textarea as er, IconButton as Lt, Input as tr, SegmentedControl as ro } from "@retainpdf/ui";
import { e as Jc, m as Hf, a as Gc, c as Uf } from "./markdown-math-B8jhIfTG.js";
import { createPortal as yn, flushSync as jf } from "react-dom";
import { recordsOf as Wf, buildMaterial as qf, createIndexedDbStore as Kf } from "@retainpdf/quiz";
const Vf = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, Xf = "", Yf = Object.freeze({
  progress: "retainpdf-reader-progress"
}), xa = (e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, ZR = (...e) => {
  var n;
  return (((n = at()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, QR = () => {
  var e, t;
  return ((t = (e = at()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, yt = () => gn("defaultReaderDataPort"), Ts = () => gn("defaultReaderPageConfigPort"), Es = {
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
}, Zc = {
  messageTargetOrigin: () => Ts().messageTargetOrigin(),
  readerJobId: () => Ts().readerJobId()
}, Qc = () => {
  var e;
  return ((e = at()) == null ? void 0 : e.liveTranslation) ?? null;
}, fn = () => {
  var t;
  const e = at();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, Je = () => {
  const e = at();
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
}, Jf = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, Gf = () => {
  var e, t;
  return ((t = (e = at()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, Zf = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, Qf = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? Vd(...e);
}, eh = (...e) => {
  var t, n;
  return ((n = (t = at()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? Xd(...e);
}, th = (...e) => gn("downloadProtectedResource")(...e), nh = (...e) => gn("failDownloadToast")(...e), eP = (e, t) => gn("resolveMarkdownAssetUrl")(e, t), xs = "/api/v1", el = 2 * 1024 * 1024, rh = [500, 2e3];
function tl(e, { onFailure: t, retryDelays: n = rh } = {}) {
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
let Ms = !1;
function nl() {
  if (Ms)
    return;
  const e = fn().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (Fn.GlobalWorkerOptions.workerSrc = e, Ms = !0);
}
const oh = 48 * 1024 * 1024;
function ah(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const sh = 2, ot = /* @__PURE__ */ new Map();
function Oo(e, t) {
  ot.delete(e), ot.set(e, t);
}
function Rs(e) {
  if (ot.size < sh) return;
  const t = ot.keys().next().value;
  t && ot.delete(t);
}
async function ih(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function Ma(e, t = fn().fetchProtected, n = {}) {
  var u, d, f, m, w, b, p, k, y;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (ot.has(r)) {
    const v = ot.get(r);
    return Oo(r, v), v;
  }
  const o = new AbortController(), a = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", a, { once: !0 });
  let s;
  try {
    s = await t(r, { signal: o.signal });
  } finally {
    (w = (m = n.signal) == null ? void 0 : m.removeEventListener) == null || w.call(m, "abort", a);
  }
  if (!s.ok) {
    const v = new Error(`读取 PDF 失败 (${s.status})`);
    v.status = s.status;
    const g = await ih(s);
    throw g && (v.reason = g), v;
  }
  const i = ch(r, s, t);
  if (i) {
    o.abort();
    const v = { ranged: i };
    return Rs(), ot.set(r, v), v;
  }
  (p = (b = n.signal) == null ? void 0 : b.addEventListener) == null || p.call(b, "abort", a, { once: !0 });
  let c;
  try {
    c = await s.arrayBuffer();
  } finally {
    (y = (k = n.signal) == null ? void 0 : k.removeEventListener) == null || y.call(k, "abort", a);
  }
  const l = { data: new Uint8Array(c) };
  return ot.has(r) ? Oo(r, l) : (Rs(), ot.set(r, l)), l;
}
function ch(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), a = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), s = `${r.get("content-encoding") || ""}`.trim();
  return !a || s || !Number.isFinite(o) || o < oh ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const lh = { file: null, loading: !1, error: "" }, uh = { file: null, loading: !0, error: "" };
function dh(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = A(null);
  if (D(() => {
    if (t || !n) return;
    const s = ot.get(n);
    if (s) {
      Oo(n, s);
      return;
    }
    const i = new AbortController();
    return Ma(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return lh;
  if ((r == null ? void 0 : r.url) === n) return r;
  const a = ot.get(n);
  return a ? { file: a, loading: !1, error: "" } : uh;
}
async function rl(e, t) {
  nl();
  const n = await Ma(xa(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = fn(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: el,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await Fn.getDocument({ ...o, data: n.data }).promise;
  let a = () => {
  };
  const s = new Promise((c, l) => a = l);
  s.catch(() => {
  });
  const i = Fn.getDocument({ ...o, range: tl(n.ranged, { onFailure: (c) => a(c) }) });
  try {
    return await Promise.race([i.promise, s]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function fh() {
  const e = () => {
    var r;
    return Gd(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = A(e);
  return D(() => {
    var i, c, l, u;
    const r = () => n(e()), o = (c = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : c.bind(globalThis.history), a = (u = (l = globalThis.history) == null ? void 0 : l.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let s = !1;
    if (o && a)
      try {
        const d = (f) => function(...m) {
          const w = f.apply(this, m);
          return r(), globalThis.dispatchEvent(new Event("pushstate")), globalThis.dispatchEvent(new Event("replacestate")), globalThis.dispatchEvent(new Event("locationchange")), w;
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
function hh() {
  const e = fh(), t = W(() => Zf(Zc), [e]), n = W(() => Gf(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function mh(e) {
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
  }), f = c.documentId === t ? c.jobId : "", m = u.documentId === t ? u.jobId : "", w = n || f, [b, p] = A({
    jobId: "",
    documentId: ""
  }), k = b.jobId === w ? b.documentId : "", y = t || k, v = !!t && !w, [g, S] = A(null), T = (g == null ? void 0 : g.sessionIdentity) === r && g.documentId === y ? g : null, x = v || !!T, N = _((R) => {
    const E = `${R.documentId || ""}`.trim();
    if (!E || a.current && a.current !== E) return;
    if (!a.current && s.current)
      p({
        jobId: s.current,
        documentId: E
      });
    else if (!a.current)
      return;
    const M = `${R.revision || ""}`.trim() || `${Date.now()}`;
    S({
      documentId: E,
      revision: M,
      sessionIdentity: o.current
    }), i();
  }, []);
  D(() => {
    S((R) => R && R.sessionIdentity !== r ? null : R);
  }, [r]);
  const P = _((R) => {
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
    sessionJobId: w,
    resolvedJobDocument: b,
    setResolvedJobDocument: p,
    jobDocumentId: k,
    documentId: y,
    sourceOnly: v,
    committedDocumentSource: g,
    setCommittedDocumentSource: S,
    activeCommittedDocumentSource: T,
    sourceViewOnly: x,
    refreshCommittedDocument: N,
    applyIdentityEvent: P
  };
}
function Ps(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function ph(e) {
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
function Is(e, t) {
  return xa(Lo(e, t));
}
function ol(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function gh(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const a = `${o || ""}`.trim();
    if (a && !ol(a, t))
      return a.replace(/\.pdf$/i, "");
  }
  return "";
}
function Do({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: Yf.progress,
        stage: n,
        percent: e,
        text: t
      },
      Zc.messageTargetOrigin()
    );
  } catch {
  }
}
function Ir(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), Do({ percent: t, text: n, stage: r });
}
function yh(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: a,
    closingRef: s
  } = e, [i, c] = A(null), [l, u] = A(null), [d, f] = A(""), [m, w] = A(0), b = d === n ? i : null, p = d === n ? l : null, k = Ps(b), y = zn(k), v = _(() => {
    w((P) => P + 1);
  }, []), g = _((P) => {
    c(P.jobPayload), u(P.manifestPayload), f(P.sessionIdentity);
  }, []), S = _((P) => {
    c(null), u(null), f(P);
  }, []), T = I(""), x = I(""), N = _(async () => {
    const P = o.current;
    if (!P || T.current === P) return;
    const R = Je().loadJobPayload;
    if (typeof R != "function") return;
    const E = a.current.value;
    T.current = P;
    try {
      const M = await R(P);
      if (s.current || a.current.value !== E || o.current !== P || !M || typeof M != "object")
        return;
      const L = Ps(M);
      c(M), f(r.current), !zn(L) && x.current === P && (x.current = ""), L === "succeeded" && x.current !== P && (x.current = P, w((B) => B + 1));
    } catch {
    } finally {
      T.current === P && (T.current = "");
    }
  }, []);
  return D(() => {
    x.current = "";
  }, [n]), D(() => {
    if (!t || y || !b) return;
    const P = window.setInterval(() => {
      document.visibilityState !== "hidden" && N();
    }, 1e3);
    return () => window.clearInterval(P);
  }, [y, N, b, t]), {
    jobPayload: i,
    setJobPayload: c,
    manifestPayload: l,
    setManifestPayload: u,
    payloadSessionIdentity: d,
    setPayloadSessionIdentity: f,
    scopedJobPayload: b,
    scopedManifestPayload: p,
    jobStatus: k,
    jobTerminal: y,
    jobRefreshRevision: m,
    refreshJobArtifacts: v,
    refreshJobStatus: N,
    publishPayload: g,
    clearPayload: S
  };
}
function Bo(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function bh(e, t) {
  e(t), Bo(t);
}
function wh(e) {
  const [t, n] = A(e ? "source" : "compare"), r = _((a) => {
    e && a !== "source" || (n(a), Bo(a));
  }, [e]), o = _((a) => {
    bh(n, a);
  }, []);
  return D(() => (e && document.documentElement.classList.add("reader-source-only"), Bo(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function As(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function vh(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: As(n.active_job_id),
    activeVersionId: As(n.active_version_id)
  };
}
function kh(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function Sh(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: a
  } = e;
  return t && r && n === o && !a ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function Th(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const Eh = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function xh(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = Eh.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function Mh(e) {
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
async function Fo(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: a, setBoot: s } = e;
  if (!t || a.isInactive())
    return null;
  Ir(s, r, n, "download");
  const i = await Ma(t, fn().fetchProtected, {
    signal: a.signal
  });
  return a.isInactive() ? null : (Ir(s, o, n, "download"), i);
}
async function Rh(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Ir(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let a = null, s = null;
  t && o.push(
    Fo({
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
    Fo({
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
function Ph(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function Ih({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = of,
  location: o = globalThis.location
}) {
  let a;
  try {
    const s = await r(e, t);
    a = `${(s == null ? void 0 : s.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return a === n || !o ? !1 : (o.replace(Ph(o.href, t, a)), !0);
}
function Ah(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Oe = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Ra = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Oe(t[0]), Oe(t[1]), Oe(t[2])];
};
function vn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (a) => Math.round(Math.min(255, Math.max(0, a * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function al(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Oe(t.index));
  if (n < 0 || !(Oe(t.width) > 0) || !(Oe(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(Oe) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: Ra(c.fill) }] : [];
  }), o = Ns(t.blocks), a = oo(t.erase), s = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: oo([c.cover])[0] ?? null, rules: oo(c.rules), blocks: Ns(c.blocks) }] : [];
  });
  return { index: n, width: Oe(t.width), height: Oe(t.height), covers: r, blocks: o, erase: a, tables: s };
}
function oo(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Oe) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Ra(n.fill) }] : [];
  });
}
function Ns(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t, r = Oe(n.fontSize);
    if (!(r > 0)) return [];
    const o = (Array.isArray(n.lines) ? n.lines : []).map((a) => {
      const s = a, i = (Array.isArray(s.items) ? s.items : []).flatMap((c) => {
        const l = c;
        return typeof l.tex == "string" ? [{
          x: Oe(l.x),
          tex: l.tex,
          display: !!l.display,
          w: Oe(l.w),
          h: Oe(l.h),
          d: Oe(l.d),
          ...typeof l.svg == "string" && l.svg ? { svg: l.svg } : {}
        }] : typeof l.t == "string" && l.t ? [{
          x: Oe(l.x),
          t: l.t,
          ...l.mode === "dflt" ? { mode: "dflt" } : {},
          ...typeof l.font == "string" && l.font ? { font: l.font } : {}
        }] : [];
      });
      return { text: `${s.text || ""}`, x: Oe(s.x), baseline: Oe(s.baseline), width: Oe(s.width), justified: !!s.justified, items: i };
    });
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Ra(n.color), lines: o }];
  });
}
function Nh(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const a = al(o);
    a && r.set(a.index + 1, a);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function _h(e, t = fetch) {
  var s;
  const n = new URL(e, (s = globalThis.location) == null ? void 0 : s.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Oe(i.weight) || 400, url: new URL(i.url, n).href }] : []), a = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return Nh(a, o);
}
const Lh = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), $h = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function Ch(e) {
  const t = `${e || ""}`.trim();
  return Lh.has(t) ? t : "not_kept";
}
const _s = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, Oh = (e) => `RPR ${e}`;
async function zo(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const a = _s(await o.json()) ?? {}, s = a.generate && typeof a.generate == "object" ? a.generate : null, i = s && s.url ? { method: `${s.method || "POST"}`, url: `${s.url}`, body: s.body ?? null } : null;
  if (!a.available) return { available: !1, reason: Ch(a.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const k of Array.isArray(a.pages) ? a.pages : []) {
    const y = k, v = Math.floor(Oe(y.index));
    v >= 0 && c.set(v + 1, `${y.url || `${r}/pages/${v}`}`);
  }
  const l = (Array.isArray(a.fonts) ? a.fonts : []).flatMap((k) => {
    const y = k;
    return y.family && y.url ? [{ key: `${y.key || ""}` || void 0, family: Oh(`${y.family}`), weight: Oe(y.weight) || 400, url: `${y.url}` }] : [];
  }), u = new Set((Array.isArray(a.features) ? a.features : []).map((k) => `${k}`)), d = !u.has("erase") && a.background && typeof a.background == "object" ? a.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((k) => Math.floor(Oe(k))) : [], m = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(k) {
      const y = f.indexOf(k - 1);
      return y >= 0 ? y + 1 : null;
    }
  } : null, w = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new Map(), p = {
    schema: `${a.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: m,
    loadPage(k) {
      const y = c.get(k);
      if (!y) return Promise.resolve(null);
      let v = w.get(k);
      return v || (v = n(y).then(async (g) => g.ok ? al(_s(await g.json())) : null).catch(() => null), w.set(k, v)), v;
    },
    loadMath(k) {
      let y = b.get(k);
      return y || (y = n(`${r}/${k.replace(/^\/+/, "")}`).then(async (v) => v.ok ? v.text() : null).catch(() => null), b.set(k, y)), y;
    },
    async loadFont(k) {
      const y = await n(k.url);
      if (!y.ok) throw new Error(`字体 HTTP ${y.status}`);
      return y.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: p };
}
function Dh(e, t = fetch) {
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
function sl(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const Ls = /* @__PURE__ */ new Set();
async function Bh(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (Ls.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), Ls.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function il(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (a) => ({ font: a, ok: await Bh(a, t) })));
  return !!n && r.every(({ font: a, ok: s }) => s || a.family !== n);
}
function Fh() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const zh = 5e3, Hh = 360;
function cl() {
  try {
    const e = Es.fetchProtected;
    return {
      apiPrefix: Es.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? xa(t) : t, n))
    };
  } catch {
    return null;
  }
}
function Uh(e, t) {
  const [n, r] = A({ status: "idle" }), [o, a] = A(0), s = I(Fh()).current, i = I(cl()).current;
  D(() => {
    if (!s && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (s) {
        const w = await _h(s);
        d = w ? Dh(w) : null;
      } else {
        const w = await zo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!w.source) {
          if (u) {
            const b = $h.has(w.reason || "");
            r((p) => p.status === "generating" || b ? { status: "generating" } : { status: "unavailable", reason: w.reason || "not_kept", generate: w.generate });
          }
          return;
        }
        d = w.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, m = await il(f.fonts, (w) => f.loadFont(w));
      if (u) {
        if (!m) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: sl(f.fonts) });
      }
    })().catch((d) => {
      console.warn("[render-layout] 版面没读到：", d), u && r({ status: "unavailable", reason: "failed", generate: null });
    }), () => {
      u = !1;
    };
  }, [s, t, e, i, o]);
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
      if (u += 1, u > Hh) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      zo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), a((m) => m + 1));
      }).catch(() => {
      });
    }, zh);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const jh = 3e3, Wh = ["erase", "tables"];
function qh(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function Kh(e) {
  return !!(e && e.fonts.length && Wh.every((t) => e.features.has(t)));
}
async function Vh(e, { signal: t, waitMs: n = jh } = {}) {
  const r = cl();
  if (!e || !r || qh()) return null;
  const o = (async () => {
    const c = (await zo(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !Kh(c) || t != null && t.aborted ? null : await il(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: sl(c.fonts) } : null;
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
const ar = {
  regions: null,
  metadata: null
};
function Xh(e) {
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
    jobRefreshRevision: w,
    sessionEpochRef: b,
    closingRef: p,
    activeLoadAbortRef: k
  } = e, [y, v] = A(""), [g, S] = A(""), [T, x] = A(null), [N, P] = A(null), [R, E] = A(null), [M, L] = A(!1), [B, C] = A(""), [z, K] = A([]), [V, Q] = A(!1), [Z, oe] = A(() => ({
    source: null,
    translated: null
  })), [ee, ve] = A(
    ar
  ), [ge, le] = A({
    loading: !0,
    percent: 4,
    text: gt.boot,
    stage: "progress",
    failed: !1
  });
  return D(() => {
    const ie = new AbortController(), Re = b.current.value, he = Mh({
      sessionEpochRef: b,
      closingRef: p,
      abort: ie,
      sessionEpoch: Re
    });
    k.current = ie;
    const me = Je();
    if (p.current)
      return ie.abort(), () => {
        k.current === ie && (k.current = null);
      };
    let Se = !1;
    function q(se, ye) {
      he.markFailed(), Q(!0), le({
        loading: !1,
        percent: 100,
        text: se,
        stage: "failed",
        failed: !0
      }), Do({ percent: 100, text: ye, stage: "failed" });
    }
    function j() {
      L(!0), Se || Q(!0), le({
        loading: !1,
        percent: 100,
        text: gt.ready,
        stage: "ready",
        failed: !1
      }), Do({ percent: 100, text: gt.ready, stage: "ready" });
    }
    function O() {
      return l != null && l.documentId ? Is(
        l.documentId,
        l.revision
      ) : Vf() ? Xf : me.resolveResourceUrl(Lo(r));
    }
    async function F() {
      var G;
      let se = { activeJobId: "", activeVersionId: "" };
      try {
        const re = await ((G = me.fetchDocument) == null ? void 0 : G.call(me, r));
        re && (se = vh(re));
      } catch {
      }
      const ye = kh({
        link: se,
        rejectedDocumentJobId: a,
        hasCommittedSource: !!l
      });
      if (ye.kind === "follow-active-job") {
        if (he.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: ye.jobId
        }), ye.activeVersionId ? (l || u({
          type: "committed-source",
          documentId: r,
          revision: ye.activeVersionId,
          sessionIdentity: c
        }), m("source")) : m("compare");
        return;
      }
      if (ye.kind === "open-committed-source") {
        if (he.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: ye.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const ue = O();
      if (he.isInactive()) return;
      v(ue), S(""), C(""), f(c);
      const U = await Fo({
        url: ue,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: he,
        setBoot: le
      });
      if (!he.isInactive()) {
        if (!U) {
          q("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        x(U), j();
      }
    }
    async function X() {
      var et;
      const se = !l, ye = !!(se && me.loadSessionSnapshot && me.loadReaderOptionalArtifacts), ue = ye ? me.loadReaderOptionalArtifacts(t) : null, U = await ((et = me.loadSessionSnapshot) == null ? void 0 : et.call(me, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: se && !ye
      })), G = U ? {
        jobPayload: U.sourcePayload,
        manifestPayload: U.manifestPayload,
        readerMetadata: U.readerMetadata,
        regionsPayload: U.regions,
        readerErrors: U.readerErrors
      } : await me.loadReaderPayload(t, {
        includeOptionalArtifacts: se
      });
      if (he.isInactive()) return;
      let re = null;
      if (n && !r)
        if (U && U.linkedDocument !== void 0)
          re = U.linkedDocument;
        else {
          try {
            re = await me.fetchDocumentByJobId(xs, t);
          } catch {
          }
          if (he.isInactive()) return;
        }
      const ke = ph(G.jobPayload) || `${(re == null ? void 0 : re.document_id) || ""}`.trim();
      ke && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: ke
      });
      const ce = Sh({
        payloadDocumentId: ke,
        linkedActiveJobId: `${(re == null ? void 0 : re.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(re == null ? void 0 : re.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (ce.kind === "restore-committed-source") {
        if (he.isInactive()) return;
        u({
          type: "committed-source",
          documentId: ce.documentId,
          revision: ce.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const be = me.resolveReaderSourcePdf(G.manifestPayload), pe = me.resolveReaderTranslatedPdfUrl(G.jobPayload, G.manifestPayload), Ee = typeof be == "string" ? be : me.resolveReaderArtifactUrl(be), Be = r || ke, Pe = l != null && l.documentId ? Is(
        l.documentId,
        l.revision
      ) : Ee || (Be ? me.resolveResourceUrl(Lo(Be)) : ""), Ze = l ? "" : pe || "";
      v(Pe || ""), S(Ze), C(gh(G.jobPayload, t)), d({
        jobPayload: G.jobPayload || null,
        manifestPayload: G.manifestPayload || null,
        sessionIdentity: c
      });
      let rt = null;
      const Qe = () => (rt = Ze ? Vh(t, { signal: he.signal }) : Promise.resolve(null), Rh({
        sourceFinal: Pe || "",
        translatedFinal: rt.then((we) => we ? "" : Ze),
        fence: he,
        setBoot: le
      })), pt = !!(Pe || Ze), Fe = ue && pt ? Qe() : null;
      Fe == null || Fe.catch(() => {
      });
      const Ve = (we) => {
        he.isInactive() || (K(l ? [] : $c(we.regionsPayload)), oe(l ? { source: null, translated: null } : Qd(we.readerMetadata)), ve(l ? ar : we.readerErrors ?? ar), Q(!0));
      };
      if (ue ? (Se = !0, ue.then(Ve)) : Ve(G), !pt) {
        q(gt.failed, gt.failed);
        return;
      }
      const Xe = await (Fe ?? Qe());
      if (Xe.status !== "inactive") {
        if (Xe.status === "incomplete") {
          q("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        x(Xe.sourceBytes), P(Xe.translatedBytes), E(await rt ?? null), j();
      }
    }
    async function te() {
      L(!1), x(null), P(null), E(null), K([]), Q(!1), oe({ source: null, translated: null }), ve(ar), Ir(le, 8, gt.metadata, "metadata");
      try {
        if (s) {
          await F();
          return;
        }
        if (!t) {
          q(gt.failed, gt.failed);
          return;
        }
        await X();
      } catch (se) {
        if (he.isClosedOrStale() || (se == null ? void 0 : se.name) === "AbortError") return;
        he.markFailed();
        const ye = Number(se == null ? void 0 : se.status), ue = `${(se == null ? void 0 : se.reason) || ""}`, U = xh({ status: ye, reason: ue, sessionJobId: t });
        if (U && (await Ih({
          apiPrefix: xs,
          documentId: U,
          expiredJobId: t
        }) || he.isClosedOrStale()))
          return;
        if (Th({
          status: ye,
          reason: ue,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), m("source");
          return;
        }
        const G = se instanceof Error ? se.message : gt.failed;
        q(G, G);
      }
    }
    return te(), () => {
      ie.abort(), k.current === ie && (k.current = null);
    };
  }, [t, r, o, a, s, i, l, w, n, c, u, d, f, m]), {
    sourceUrl: y,
    translatedUrl: g,
    sourceFile: T,
    translatedFile: N,
    translatedLayout: R,
    assetsReady: M,
    title: B,
    regions: z,
    regionsSettled: V,
    readerMetadata: Z,
    readerErrors: ee,
    boot: ge
  };
}
function Yh() {
  const e = I(!1), t = I(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: a } = hh(), s = I({ identity: "", value: 0 });
  s.current.identity !== a && (s.current = {
    identity: a,
    value: s.current.value + 1
  }, e.current = !1);
  const i = I(a), c = I(""), l = I(""), u = I(() => {
  }), d = _(() => u.current(), []), f = mh({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: a,
    sessionIdentityRef: i,
    documentIdRef: c,
    sessionJobIdRef: l,
    switchToSourceMode: d
  }), {
    sessionJobId: m,
    documentId: w,
    sourceOnly: b,
    sourceViewOnly: p
  } = f, { mode: k, setMode: y, switchSessionMode: v } = wh(p);
  u.current = () => {
    v("source");
  }, i.current = a, c.current = w, l.current = m;
  const g = yh({
    sessionJobId: m,
    sessionIdentity: a,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: s,
    closingRef: e
  }), {
    scopedJobPayload: S,
    scopedManifestPayload: T,
    jobStatus: x,
    jobTerminal: N,
    jobRefreshRevision: P,
    refreshJobArtifacts: R,
    refreshJobStatus: E
  } = g, M = Xh({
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
    publishPayload: g.publishPayload,
    clearPayload: g.clearPayload,
    switchSessionMode: v,
    jobRefreshRevision: P,
    sessionEpochRef: s,
    closingRef: e,
    activeLoadAbortRef: t
  }), L = _(() => {
    var C;
    e.current = !0, (C = t.current) == null || C.abort();
  }, []), B = W(
    () => ({
      fetchProtected: Je().fetchProtected,
      jobId: m,
      jobPayload: S,
      manifestPayload: T,
      sourceUrl: M.sourceUrl,
      translatedUrl: M.translatedUrl,
      sourceOnly: p
    }),
    [m, S, T, M.sourceUrl, M.translatedUrl, p]
  );
  return {
    jobId: m,
    jobStatus: x,
    workflow: `${(S == null ? void 0 : S.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: N,
    documentId: w,
    sessionIdentity: a,
    sourceOnly: b,
    mode: k,
    setMode: y,
    sourceUrl: M.sourceUrl,
    translatedUrl: M.translatedUrl,
    sourceFile: M.sourceFile,
    translatedFile: M.translatedFile,
    translatedLayout: M.translatedLayout,
    assetsReady: M.assetsReady,
    boot: M.boot,
    title: M.title,
    regions: M.regions,
    regionsSettled: M.regionsSettled,
    readerMetadata: M.readerMetadata,
    readerErrors: M.readerErrors,
    download: B,
    refreshJobArtifacts: R,
    refreshJobStatus: E,
    refreshCommittedDocument: f.refreshCommittedDocument,
    prepareClose: L
  };
}
const Jh = 160, Gh = 8, Zh = 0;
function Qh() {
  const e = I(null), [t, n] = A(null), [r, o] = A(Zh), a = _((s) => {
    e.current = s, n(s);
  }, []);
  return D(() => {
    const s = t;
    if (!s || typeof ResizeObserver > "u")
      return;
    const i = (l) => {
      !Number.isFinite(l) || l < Jh || o((u) => Math.abs(u - l) < Gh ? u : l);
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
function em(e) {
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
const ao = { source: 0, translated: 0 };
function tm(e, t) {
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
  const [d, f] = A(() => ({
    identity: l,
    pages: ao
  })), [m, w] = A(() => ({ identity: l, tick: 0 })), b = d.identity === l ? d.pages : ao, p = m.identity === l ? m.tick : 0, k = em({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!a,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: y } = k, v = _((E, M) => {
    u.current === l && f((L) => {
      const B = L.identity === l ? L.pages : ao;
      return B[M] === E && L.identity === l ? L : {
        identity: l,
        pages: { ...B, [M]: E }
      };
    });
  }, [l]), g = I(null), S = _(() => {
    g.current && clearTimeout(g.current);
    const E = l;
    g.current = setTimeout(() => {
      g.current = null, u.current === E && w((M) => ({
        identity: E,
        tick: M.identity === E ? M.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  D(() => (g.current && (clearTimeout(g.current), g.current = null), f((E) => E.identity === l && E.pages.source === 0 && E.pages.translated === 0 ? E : { identity: l, pages: { source: 0, translated: 0 } }), w((E) => E.identity === l && E.tick === 0 ? E : { identity: l, tick: 0 }), () => {
    g.current && (clearTimeout(g.current), g.current = null);
  }), [l]);
  const T = W(
    () => Math.max(b.source, b.translated),
    [b]
  ), x = y === "translated" ? b.translated : b.source || b.translated, N = t == null ? void 0 : t.userZoom, P = t == null ? void 0 : t.shellWidth, R = `${l}-${p}-${N}-${n}-${b.source}-${b.translated}-${P}`;
  return {
    ...k,
    numPagesByPane: b,
    hudNumPages: T,
    primaryNumPages: x,
    metricsTick: p,
    onNumPages: v,
    onMetrics: S,
    rowSyncRevision: R
  };
}
const _e = "data-reader-page", Le = "data-reader-pane", Wr = "data-natural-height", ll = "reader-react-root", Pa = "reader-react-grid", ul = "reader-react-scroll-shell", mt = "reader-react-pdf-pane", dl = "reader-react-pdf-page", Ar = "reader-react-pdf-page-placeholder", Ia = "reader-react-pdf-page-slot";
function Ot(e, t) {
  const n = e != null ? `[${_e}="${e}"]` : `[${_e}]`;
  return t ? `${n}[${Le}="${t}"]` : n;
}
function qr() {
  return `.${Ia}[${_e}]`;
}
function Kr(e) {
  return Number(e.getAttribute(_e));
}
const fl = 0.25, Nr = 1, nm = 0.05, nr = 0.5, rm = 16, om = 8, hl = rm + om, am = 720;
function an() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function ml(e) {
  return Number.isFinite(e) && e < am;
}
function rn(e, t = Number.POSITIVE_INFINITY) {
  return ml(t) && (e === "source" || e === "translated") ? Nr : nr;
}
function kt(e) {
  return Number.isFinite(e) ? Math.min(Nr, Math.max(fl, e)) : nr;
}
function Un(e, t) {
  const n = kt(Number(e) + t * nm);
  return Math.round(n * 100) / 100;
}
function sm(e) {
  return Math.round(kt(e) * 100);
}
function pl(e) {
  const n = (Number(e) || 0) - hl;
  return Math.max(160, Math.floor(n));
}
function im(e, t = nr) {
  const n = kt(t);
  return pl((Number(e) || 0) * n);
}
function cm(e, t) {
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
const lm = 8;
function um(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < lm ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const gl = 200, Aa = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], $s = "wove";
function dm(e) {
  var t;
  return (t = Aa.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const fm = 960;
function hm(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function mm(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < fm ? "off" : e;
}
function In(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function pm(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Cs(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), a = pm(In(e, n) + t, n);
  return Math.min(o, Math.max(1, a));
}
const gm = [
  "markdown",
  "annotations",
  "whiteboard"
], ym = gm;
function yl(e) {
  return ym.includes(e);
}
const bm = "retainpdf:reader:view:v1:", Os = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), wm = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function bl() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Ho(e) {
  return `${e || ""}`.trim();
}
function vm({
  documentId: e,
  jobId: t
}) {
  const n = Ho(e);
  if (n) return `document:${n}`;
  const r = Ho(t);
  return r ? `job:${r}` : "";
}
function wl(e) {
  const t = Ho(e);
  return t ? `${bm}${t}` : "";
}
function km(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function Sm(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!Os.has(t) || !Os.has(n) || t === n))
    return { left: t, right: n };
}
function Tm(e) {
  return e === null ? null : yl(e) ? e : void 0;
}
function Em(e) {
  return wm.has(e) ? e : void 0;
}
function vl(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = km(t.anchor), r = Number(t.zoom), o = Em(t.mode), a = hm(t.spread), s = dm(t.bookPaper), i = Sm(t.splitLayout), c = Tm(t.assistantPanel);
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
function qe(e, t = bl()) {
  const n = wl(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? vl(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Dt(e, t, n = bl()) {
  const r = wl(e);
  if (!r || !n) return null;
  const o = qe(e, n), a = vl({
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
function xm(e, t, n = "") {
  var f;
  const [r, o] = A(() => {
    var m;
    return ((m = qe(n)) == null ? void 0 : m.zoom) ?? rn(e, an());
  }), a = I(r), s = I(n);
  a.current = r;
  const i = I(1), c = I(((f = qe(n)) == null ? void 0 : f.zoom) !== void 0);
  D(() => {
    var b;
    if (s.current === n) return;
    s.current = n;
    const m = (b = qe(n)) == null ? void 0 : b.zoom;
    c.current = m !== void 0;
    const w = m ?? rn(e, an());
    i.current = 1, a.current = w, o(w);
  }, [e, n]), D(() => {
    if (c.current) return;
    const m = rn(e, an()), w = a.current;
    Math.abs(m - w) < 5e-4 || (i.current = 1, a.current = m, o(m));
  }, [e]);
  const l = _((m, w) => {
    const b = kt(m), p = a.current;
    Math.abs(b - p) < 5e-4 || (i.current = (w == null ? void 0 : w.keepScroll) === !1 ? 1 : b / (p || 1), a.current = b, c.current = !0, Dt(s.current, { zoom: b }), o(b));
  }, []), u = _((m) => {
    l(Un(a.current, m));
  }, [l]), d = _((m) => {
    l(rn(m));
  }, [l]);
  return Ie(() => {
    const m = i.current;
    Math.abs(m - 1) < 1e-3 || (i.current = 1, cm(t == null ? void 0 : t.current, m));
  }, [r, t]), { userZoom: r, onZoomChange: l, stepZoom: u, resetZoom: d };
}
function Mm(e, t) {
  const [n, r] = A(() => {
    var u;
    return ((u = qe(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = I(n === "off" ? "cover" : n), a = I(e), s = I(n);
  s.current = n;
  const i = I(t);
  i.current = t, D(() => {
    var d;
    if (a.current === e) return;
    a.current = e;
    const u = ((d = qe(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const c = _((u) => {
    var d;
    u !== s.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), s.current = u, Dt(a.current, { spread: u }), r(u));
  }, []), l = _(() => {
    c(s.current === "off" ? o.current : "off");
  }, [c]);
  return { spread: n, setSpread: c, toggleSpread: l };
}
const Rm = 160, Pm = 3e-3, Ds = 50, Im = 16, Am = 800;
function Nm(e, t = 0) {
  const n = t === 1 ? Im : t === 2 ? Am : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Ds, Math.min(Ds, r));
  return Math.exp(-o * Pm);
}
function _m(e, t, n = 0) {
  return kt(e * Nm(t, n));
}
function Lm(e) {
  return Math.round(kt(e) * 100) / 100;
}
function $m(e, t, n) {
  const r = kt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return kt(t) / r;
  const a = (o + hl) / r;
  return pl(a * kt(t)) / o;
}
function Cm(e) {
  return Array.from(e.querySelectorAll(qr()));
}
function Om(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function Dm(e, t, n) {
  let r = null;
  for (const s of Cm(e)) {
    const i = s.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = Om(i, t, n);
    if ((!r || c < r.distance) && (r = { el: s, rect: i, distance: c }), c === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: a } = r;
  return {
    page: o.getAttribute(_e) || "",
    pane: o.getAttribute(Le) || "",
    fracX: (t - a.left) / a.width,
    fracY: (n - a.top) / a.height,
    clientX: t,
    clientY: n,
    pageWidth: a.width
  };
}
function Bm(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function kl(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${qr()}[${_e}="${t.page}"][${Le}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, a = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(a) >= 0.5 && (Bm(n, e).scrollLeft += a);
}
function Fm(e, t, n, r) {
  const o = e.querySelector(`.${Pa}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const a = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - a.left}px ${r - a.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function kn(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const zm = 600, Hm = 1e3;
function Um(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const a = new r.ResizeObserver(() => {
    o || kl(e, t);
  });
  a.observe(n);
  const s = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, s, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), Hm);
  function l() {
    if (!o) {
      o = !0, a.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, s, { capture: !0 });
    }
  }
  return l;
}
function jm(e, t, n) {
  const r = I(t);
  r.current = t;
  const o = I(n);
  o.current = n;
  const a = I(null), s = I(null), i = I(null);
  D(() => {
    if (!e) return;
    const c = () => {
      const u = a.current;
      if (a.current = null, !u) return;
      const d = Lm(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        kn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        s.current === f && (s.current = null, kn(f.grid));
      }, zm), s.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var m, w;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = a.current;
      if (!d) {
        (m = i.current) == null || m.call(i), i.current = null;
        const b = s.current;
        b && (b.fallback && clearTimeout(b.fallback), s.current = null, kn(b.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: Dm(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, a.current = d;
      }
      d.target = _m(d.target, u.deltaY, u.deltaMode);
      const f = $m(d.start, d.target, ((w = d.anchor) == null ? void 0 : w.pageWidth) ?? 0);
      d.grid = Fm(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, Rm);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = a.current;
      a.current = null, u != null && u.timer && clearTimeout(u.timer), kn((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Ie(() => {
    var l;
    const c = s.current;
    c && (s.current = null, c.fallback && clearTimeout(c.fallback), kn(c.grid), !(!e || !c.anchor) && (kl(e, c.anchor), (l = i.current) == null || l.call(i), i.current = Um(e, c.anchor)));
  }, [t, e]);
}
function Wm(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = I(t), a = I(n), s = I(r);
  return o.current = t, a.current = n, s.current = r, { setModeKeepingPage: _((c) => {
    c !== o.current && (s.current(), a.current(c));
  }, []) };
}
const Na = 56;
function Sl(e, t = Na) {
  return e.getBoundingClientRect().top + t;
}
function Tl(e, t) {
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
  const o = Kr(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const a = n.getBoundingClientRect(), s = a.height > 0 ? a.height : 1, i = Math.min(1, Math.max(0, (t - a.top) / s));
  return { el: n, page: o, fraction: i };
}
function sn(e, t, n = Na) {
  if (!e)
    return null;
  const r = Ot(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const s = Sl(e, n), i = Tl(o, s);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Bt(e, t, n = "auto", r, o = Na) {
  if (!e || !t)
    return !1;
  const a = Math.max(1, Math.floor(Number(t.page) || 1)), s = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(Ot(a, r))), i || (i = e.querySelector(Ot(a))), !i)
    return !1;
  const c = e.getBoundingClientRect(), l = i.getBoundingClientRect();
  if (c.height <= 0 || l.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = l.height > 0 ? l.height : i.offsetHeight, d = e.scrollTop + (l.top - c.top), f = Math.max(0, d + s * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function qm(e, t, n = "smooth", r) {
  return Bt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function Uo(e, t, n) {
  const r = (n == null ? void 0 : n.behavior) ?? "auto", o = (n == null ? void 0 : n.delaysMs) ?? [0, 32, 120, 280];
  let a = !1, s = !1;
  const i = [], c = () => {
    var u;
    if (a) return;
    Bt(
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
function Km(e, t, n) {
  return Uo(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function El(e, t) {
  if (!Number.isFinite(e))
    return 1;
  const n = Math.max(1, Math.floor(e));
  return !Number.isFinite(t) || t <= 0 ? n : Math.min(t, n);
}
function it(e) {
  return {
    page: Math.max(1, Math.floor(Number(e.page) || 1)),
    fraction: Math.min(1, Math.max(0, Number(e.fraction) || 0))
  };
}
function Vm(e, t, n = !0, r = "", o) {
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
    const d = Ot(void 0, o), f = () => {
      if (c) return;
      const b = Array.from(i.querySelectorAll(d));
      if (!b.length)
        return;
      const p = Sl(i), k = Tl(b, p);
      k && s(k.page);
    }, m = () => {
      c || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, w = () => {
      if (c) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        l = setTimeout(w, 120);
        return;
      }
      f(), i.addEventListener("scroll", m, { passive: !0 });
    };
    return w(), () => {
      c = !0, l && clearTimeout(l), u && cancelAnimationFrame(u), i.removeEventListener("scroll", m);
    };
  }, [e, t, n, r, o]), a;
}
const Xm = `canvas, .react-pdf__Page, .${dl}, .${Ar}`, Bs = /* @__PURE__ */ new WeakMap();
function Ym(e) {
  const t = Number(e.getAttribute(Wr));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = Bs.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(Xm), Bs.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function Jm(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function Gm(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(qr()).forEach((r) => {
    const o = Kr(r);
    if (!Number.isFinite(o) || o < 1) return;
    const a = Ym(r);
    if (a <= 0) return;
    const s = t.get(o) || { height: 0, count: 0 };
    s.height = Math.max(s.height, a), s.count += 1, t.set(o, s);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function Zm(e, t, n = "", r) {
  const [o, a] = A(() => /* @__PURE__ */ new Map()), s = I(o), i = I(r);
  return i.current = r, Ie(() => {
    if (!t) {
      s.current.size !== 0 && (s.current = /* @__PURE__ */ new Map(), a(s.current));
      return;
    }
    let c = !1, l = 0, u = !1, d = !1;
    const f = () => {
      var S;
      if (c) return;
      const v = e.current;
      if (!v) return;
      const g = Gm(v);
      Jm(s.current, g) || (s.current = g, a(g)), u && !d && (d = !0, (S = i.current) == null || S.call(i));
    }, m = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    m();
    const w = window.setTimeout(m, 100), b = window.setTimeout(() => {
      u = !0, m();
    }, 300), p = window.setTimeout(m, 700), k = e.current;
    let y = null;
    return k && typeof ResizeObserver < "u" && (y = new ResizeObserver(() => m()), y.observe(k)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(w), window.clearTimeout(b), window.clearTimeout(p), y == null || y.disconnect();
    };
  }, [e, t, n]), o;
}
const Qm = [0, 48, 140, 320, 560], ep = 700, tp = [80, 200, 400], np = 500, rp = 50, op = /* @__PURE__ */ new Set([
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
]), ap = 180, Fs = [0, 48, 140, 320, 700, 1200];
function sp(e, t) {
  var M;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: a = "",
    restoreReady: s = !0
  } = t, i = I(
    ((M = qe(a)) == null ? void 0 : M.anchor) || { page: 1, fraction: 0 }
  ), c = I(null), l = I(!1), u = I(r), d = I(null), f = I(null), m = I(null), w = I(null), b = I(a), p = I(""), k = I(n);
  k.current = n;
  const y = _(() => {
    var L;
    (L = d.current) == null || L.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), v = _(() => {
    !l.current && c.current == null || (y(), m.current != null && (clearTimeout(m.current), m.current = null), c.current = null, l.current = !1);
  }, [y]), g = _((L = !1) => {
    w.current != null && (clearTimeout(w.current), w.current = null);
    const B = () => {
      w.current = null, Dt(b.current, {
        anchor: it(i.current)
      });
    };
    L ? B() : w.current = setTimeout(B, ap);
  }, []), S = _((L) => {
    i.current = it(L), c.current = null, m.current != null && clearTimeout(m.current), m.current = setTimeout(() => {
      m.current = null, l.current = !1;
    }, rp);
  }, []);
  D(() => {
    if (!o)
      return;
    let L = !1, B = null, C = null, z = null;
    const K = () => {
      if (L) return;
      const V = e.current;
      if (!V) {
        z = setTimeout(K, 50);
        return;
      }
      B = V, C = () => {
        if (l.current)
          return;
        const Q = sn(B, k.current);
        Q && (i.current = Q, g());
      }, B.addEventListener("scroll", C, { passive: !0 }), l.current || C();
    };
    return K(), () => {
      L = !0, z != null && clearTimeout(z), B && C && B.removeEventListener("scroll", C);
    };
  }, [o, r, n, e, g]), D(() => {
    if (!o) return;
    const L = e.current;
    if (!L) return;
    const B = (C) => {
      C.metaKey || C.ctrlKey || C.altKey || op.has(C.key) && v();
    };
    return L.addEventListener("wheel", v, { passive: !0 }), L.addEventListener("touchmove", v, { passive: !0 }), window.addEventListener("keydown", B), () => {
      L.removeEventListener("wheel", v), L.removeEventListener("touchmove", v), window.removeEventListener("keydown", B);
    };
  }, [o, e, v]), Ie(() => {
    var B;
    if (b.current === a) return;
    g(!0), y(), m.current != null && (clearTimeout(m.current), m.current = null), b.current = a, p.current = "";
    const L = (B = qe(a)) == null ? void 0 : B.anchor;
    i.current = L ? it(L) : { page: 1, fraction: 0 }, c.current = null, l.current = !!a, u.current = r;
  }, [a, r, g, y]), D(() => {
    var B;
    if (!o || !s || !a || p.current === a) return;
    p.current = a;
    const L = it(
      ((B = qe(a)) == null ? void 0 : B.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = L, c.current = L, l.current = !0, y(), d.current = Uo(
      () => e.current,
      L,
      {
        behavior: "auto",
        pane: k.current,
        delaysMs: Fs,
        onDone: () => S(L)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(L);
    }, Math.max(...Fs) + 160), () => y();
  }, [o, s, a, e, S, y]), D(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, y();
      return;
    }
    const L = c.current ? it(c.current) : it(i.current);
    return l.current = !0, c.current = L, i.current = L, y(), d.current = Uo(
      () => e.current,
      L,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Qm,
        onDone: () => S(L)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(L);
    }, ep), () => {
      y();
    };
  }, [r, o, n, e, S, y]), D(() => () => {
    y(), m.current != null && (clearTimeout(m.current), m.current = null), g(!0);
  }, [y, g]);
  const T = _(() => {
    const L = sn(
      e.current,
      k.current
    );
    return it(L || i.current);
  }, [e]), x = _(() => {
    l.current = !0;
    const L = sn(
      e.current,
      k.current
    ), B = it(L ?? i.current);
    return i.current = B, c.current = B, g(), B;
  }, [e, g]), N = _((L, B, C) => {
    const z = C || k.current, K = El(L, B || 1), V = { page: K, fraction: 0 };
    i.current = V, l.current = !0, c.current = V, g(), y(), qm(e.current, K, "smooth", z), d.current = Km(
      () => e.current,
      K,
      {
        behavior: "auto",
        pane: z,
        delaysMs: tp,
        onDone: () => S(V)
      }
    ), f.current = setTimeout(() => {
      f.current = null, S(V);
    }, np);
  }, [e, S, y, g]), P = _(() => it(i.current), []), R = _(() => l.current, []), E = _(() => {
    if (!l.current || !c.current)
      return;
    const L = it(c.current);
    Bt(
      e.current,
      L,
      "auto",
      k.current
    );
  }, [e]);
  return {
    lockFromShell: T,
    beginModeSwitch: x,
    goToPage: N,
    getAnchor: P,
    isRestoring: R,
    repinIfRestoring: E
  };
}
function ip(e, t) {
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
function xl(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), a = `j:${r}:d:${o}`;
  return t == null ? `${a}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${a}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const cp = [0, 80, 200, 400, 800], lp = 120, up = 400;
function dp(e, t, n) {
  const { enabled: r, numPages: o, goToPage: a, resolveBlockPage: s, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = I(a);
  d.current = a;
  const f = I(s);
  f.current = s;
  const m = I(i);
  m.current = i;
  const w = I(n);
  w.current = n, D(() => {
    var g, S;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const b = Jf(), p = ip(b, f.current);
    if (p == null && (b != null && b.blockId) && !u) return;
    const k = xl(b, p, { jobId: c, documentId: l });
    if (t.current === k)
      return;
    if (p == null) {
      t.current = k, (g = w.current) == null || g.call(w);
      return;
    }
    t.current = k, b && ((S = m.current) == null || S.call(m, b, p));
    const y = [];
    let v = 0;
    for (const T of cp)
      v = Math.max(v, T), y.push(
        setTimeout(() => {
          d.current(p);
        }, T)
      );
    return y.push(
      setTimeout(() => {
        var T;
        (T = w.current) == null || T.call(w);
      }, v + lp)
    ), () => {
      for (const T of y) clearTimeout(T);
    };
  }, [r, o, c, l, t, u]);
}
function fp(e) {
  var a;
  const t = globalThis.window;
  if (!t || typeof ((a = t.history) == null ? void 0 : a.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function hp(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: a,
    syncDebounceMs: s = up,
    jobId: i,
    documentId: c,
    applyReaderSearch: l
  } = e, u = I(a);
  u.current = a;
  const d = I(l);
  d.current = l;
  const f = I(0);
  D(() => {
    if (!n || !r || !t.current || !Number.isFinite(o) || o < 1 || f.current === o) return;
    const m = setTimeout(() => {
      var k;
      const w = ((k = globalThis.location) == null ? void 0 : k.search) || "", b = Zd(w, o, u.current);
      if (f.current = o, b === null) return;
      const p = `${new URLSearchParams(b).get("block_id") || ""}`.trim();
      t.current = xl(
        { blockId: p },
        o,
        { jobId: i, documentId: c }
      ), (d.current || fp)(b);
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
function mp(e) {
  const t = I(""), [n, r] = A(!1), o = _(() => r(!0), []), a = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  dp(a, t, o), hp(e, t, n);
}
const Sn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function pp(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function zs(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function Ml(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = zs(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = zs(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function gp(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = Ml(r, t, n);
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
function yp(e) {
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
function bp(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function wp(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function vp(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function kp(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const Hs = [250, 500, 1e3, 2e3, 4e3], so = [80, 160, 320, 640, 1e3, 1500], Us = [250, 500, 1e3, 2e3, 4e3, 5e3];
function jo(e, t) {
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
function _a(e) {
  return af(e) ? `${e.code || ""}`.trim() : "";
}
function sr(e, t) {
  const n = _a(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function Sp(e, t, n, r, o) {
  let a = null;
  for (let s = 0; ; s += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (Ml(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      a = sf(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      a = c;
      const l = _a(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = so[Math.min(s, so.length - 1)];
    if (await jo(i, r), s >= so.length + 2) throw a;
  }
}
function Tp({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, a] = A(Sn), s = I(o), i = I("");
  s.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = zn(l) ? l : "";
  return D(() => {
    if (!n || !c) {
      i.current = "", s.current = Sn, a(Sn);
      return;
    }
    const d = r === void 0 ? Qc() : r, f = i.current === c;
    if (i.current = c, !d) {
      const v = {
        ...f ? s.current : Sn,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      s.current = v, a(v);
      return;
    }
    const m = new AbortController();
    let w = !1;
    const b = {
      ...f ? s.current : Sn,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    s.current = b, a(b);
    const p = (v) => {
      m.signal.aborted || a((g) => {
        const S = v(g);
        return s.current = S, S;
      });
    }, k = async () => {
      let v = 0;
      for (; !m.signal.aborted; )
        try {
          const g = await d.fetchLayout(c, { signal: m.signal });
          w = !0, p((S) => ({
            ...S,
            layoutByPage: pp(g),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (g) {
          if ((g == null ? void 0 : g.name) === "AbortError") return;
          const S = _a(g);
          if (!(S === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !S)) {
            p((x) => ({
              ...x,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: sr(g, "实时译文暂不可用")
            }));
            return;
          }
          if (u) {
            p((x) => ({
              ...x,
              connection: "terminal",
              jobStatus: l,
              error: ""
            }));
            return;
          }
          p((x) => ({
            ...x,
            connection: "connecting",
            jobStatus: l,
            error: sr(g, "正在等待 OCR 版面数据")
          })), await jo(Hs[Math.min(v, Hs.length - 1)], m.signal).catch(() => {
          }), v += 1;
        }
    };
    return (async () => {
      if (await k(), !w || m.signal.aborted) return;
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
            afterSeq: s.current.lastSeq,
            signal: m.signal,
            onEvent: async (g) => {
              if (g.seq <= s.current.lastSeq) return;
              let S;
              try {
                S = await Sp(
                  c,
                  g,
                  s.current,
                  m.signal,
                  d
                );
              } catch (T) {
                if ((T == null ? void 0 : T.name) === "AbortError" || m.signal.aborted) throw T;
                p((x) => ({
                  ...x,
                  lastSeq: Math.max(x.lastSeq, g.seq),
                  error: sr(T, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              p((T) => {
                const x = gp(T, g, S);
                return u ? {
                  ...x,
                  connection: "terminal",
                  jobStatus: l
                } : {
                  ...x,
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
        await jo(Us[Math.min(v, Us.length - 1)], m.signal).catch(() => {
        }), v += 1;
      }
    })(), () => m.abort();
  }, [n, r, c, u]), o;
}
function Ep(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const a of r) {
    const s = a || {}, i = `${s.value ?? ""}`.trim(), c = Number(s.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function xp(e, t = !0) {
  const [n, r] = A(() => /* @__PURE__ */ new Map());
  return D(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const a = Je().fetchRevisionGroups;
    if (!a) return;
    let s = !1;
    return a(o).then((i) => {
      !s && i && r(Ep(i));
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]), n;
}
const Mp = 4500;
function Rp(e) {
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
const Pp = /* @__PURE__ */ new Set(["book", "translate"]);
function Rl(e) {
  return !!(e.jobId && e.sourceUrl && Pp.has(e.workflow));
}
function Ip(e) {
  return !!(Rl(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function Ap() {
  const e = Yh(), t = Rl({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    workflow: e.workflow
  }), n = Ip({
    jobId: e.jobId,
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    jobStatus: e.jobStatus,
    workflow: e.workflow
  }), r = I({ jobId: "", running: !1 });
  r.current.jobId !== e.jobId && (r.current = { jobId: e.jobId, running: !1 });
  const o = `${e.jobStatus || ""}`.trim().toLowerCase();
  o && !zn(o) && (r.current.running = !0);
  const a = Tp({
    jobId: e.jobId,
    jobStatus: e.jobStatus,
    enabled: t && (n || r.current.running)
  }), { shellRef: s, shellEl: i, shellWidth: c, bindShell: l } = Qh(), u = xp(e.jobId, !e.sourceOnly), d = vm({
    documentId: e.documentId,
    jobId: e.jobId
  }), f = `${d}\0${e.jobId}\0${e.sourceUrl}\0${e.translatedUrl}`, { userZoom: m, onZoomChange: w } = xm(e.mode, s, d);
  jm(i, m, w);
  const b = tm(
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
  ), p = I(null), { spread: k, toggleSpread: y } = Mm(d, () => {
    var ee;
    return (ee = p.current) == null ? void 0 : ee.call(p);
  }), v = mm(k, b.compareMode, c), g = v === "off" ? e.mode : `${e.mode}:${v}`, {
    beginModeSwitch: S,
    goToPage: T,
    repinIfRestoring: x
  } = sp(s, {
    primaryPane: b.primaryPane,
    mode: g,
    enabled: !e.boot.loading,
    persistenceKey: d,
    restoreReady: b.primaryNumPages > 0
  });
  p.current = S, D(() => {
    x();
  }, [c, x]);
  const N = Zm(
    s,
    b.compareMode,
    b.rowSyncRevision,
    x
  ), P = Vm(
    s,
    b.primaryNumPages,
    !e.boot.loading,
    `${g}-${m}-${b.metricsTick}`,
    b.primaryPane
  ), R = _((ee, ve) => {
    var le, ie;
    const ge = Math.max(
      Number(b.hudNumPages) || 0,
      Number(b.primaryNumPages) || 0,
      Number((le = b.numPagesByPane) == null ? void 0 : le.source) || 0,
      Number((ie = b.numPagesByPane) == null ? void 0 : ie.translated) || 0
    );
    T(ee, ge, ve);
  }, [T, b.hudNumPages, b.primaryNumPages, b.numPagesByPane]), [E, M] = A(null), L = I(null), B = _((ee) => {
    L.current && clearTimeout(L.current), M(ee), ee && (L.current = setTimeout(() => M(null), Mp));
  }, []);
  D(() => () => {
    L.current && clearTimeout(L.current);
  }, []);
  const C = _((ee) => {
    const ve = no(e.regions, ee);
    return ve ? ks(ve, b.primaryPane).page : null;
  }, [e.regions, b.primaryPane]), z = _((ee, ve) => {
    const ge = ve || b.primaryPane, le = typeof ee == "object" && ee ? `${ee.block_id || ""}`.trim() : "", ie = typeof ee == "object" && ee ? `${ee.image_url || ""}`.trim() : "", Re = typeof ee == "object" && ee ? ee.page_idx != null ? Number(ee.page_idx) + 1 : ee.page != null ? Number(ee.page) : null : typeof ee == "number" ? ee + 1 : null, he = ef(e.regions, ie, Re) || no(e.regions, le) || (typeof ee == "object" ? tf(e.regions, ee) : null);
    let me = he ? ks(he, ge).page : null;
    me == null && (me = Rp(ee)), !(me == null || me < 1) && (B(he), R(me, ge));
  }, [B, R, b.primaryPane, e.regions]);
  mp({
    enabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    syncEnabled: !e.boot.loading && !e.boot.failed && e.assetsReady,
    numPages: b.hudNumPages || 0,
    currentPage: P,
    goToPage: R,
    resolveBlockPage: C,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled,
    onAnchorApplied: (ee) => {
      B(no(e.regions, ee.blockId));
    }
  });
  const { setModeKeepingPage: K } = Wm({
    mode: e.mode,
    setMode: e.setMode,
    beginModeSwitch: S
  });
  D(() => {
    B(null);
  }, [f, B]);
  const V = !e.boot.loading && !e.boot.failed, Q = W(() => ({ bindShell: l, shellEl: i, shellWidth: c, shellRef: s }), [l, i, c, s]), Z = W(() => ({
    sourceUrl: e.sourceUrl,
    translatedUrl: e.translatedUrl,
    sourceFile: e.sourceFile,
    translatedFile: e.translatedFile
  }), [e.sourceUrl, e.translatedUrl, e.sourceFile, e.translatedFile]), oe = W(() => ({
    session: e,
    boot: e.boot,
    sourceOnly: e.sourceOnly,
    mode: e.mode,
    userZoom: m,
    onZoomChange: w,
    spread: k,
    layoutSpread: v,
    toggleSpread: y,
    shell: Q,
    panes: b,
    sessionFiles: Z,
    rowHeights: N,
    goToPage: R,
    activeRegion: E,
    jumpToAnchor: z,
    setModeKeepingPage: K,
    download: e.download,
    showHud: V,
    viewStateKey: d,
    liveTranslation: a,
    liveTranslationAvailable: n,
    revisedBlocks: u
  }), [e, Q, b, Z, N, R, E, z, K, V, m, w, k, v, y, d, a, n, u]);
  return W(() => ({
    ...oe,
    currentPage: P
  }), [oe, P]);
}
const Np = [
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
], _p = [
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
function Lp(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of Np)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function $p(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const Cp = ".reader-notes-panel";
function jn(e) {
  return e instanceof Element ? !!e.closest(Cp) : !1;
}
function Op(e) {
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
  D(() => {
    if (!m)
      return;
    const w = (b) => {
      var y, v;
      if (b.defaultPrevented || b.metaKey || b.ctrlKey || b.altKey || $p(b.target) || jn(b.target))
        return;
      const p = b.key, k = Lp(p);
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
            k.action === "zoom-reset" ? (y = f.current) == null || y.zoomReset() : (v = f.current) == null || v.zoomBy(k.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (k.action) {
            case "zoom-in":
              a(Un(o, 1));
              return;
            case "zoom-out":
              a(Un(o, -1));
              return;
            case "zoom-reset":
              a(rn(t, an()));
              return;
            case "next-page":
              c(Cs(s, 1, u, i));
              return;
            case "prev-page":
              c(Cs(s, -1, u, i));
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
const Dp = "retainpdf:soft-reader-close";
function Bp() {
  return new URL("./index.html", window.location.href).href;
}
function Fp() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: Dp },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function zp(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function Hp() {
  if (!(typeof window > "u") && !Fp()) {
    if (zp(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(Bp());
  }
}
function Up({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: a
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: a });
}
function jp({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ $(Up, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), Hp();
  }, children: [
    /* @__PURE__ */ h(Oc, { className: "reader-close-home-icon", ...Te, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const Wp = 3e3, qp = 8;
async function Kp(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function Vp(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function Xp(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = Wp;
  const r = [], o = (s, i, c) => {
    const l = [];
    for (let u = 0; u < s.length && n > 0; u += 1) {
      const d = s[u], f = Vp(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const m = c ? `${c}.${u}` : `${u}`, w = { id: m, title: f, page: null, level: i, children: [] };
      r.push({ node: w, dest: d.dest }), l.push(w), i < qp && Array.isArray(d.items) && d.items.length && (w.children = o(d.items, i + 1, m));
    }
    return l;
  }, a = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: s, dest: i }) => {
    s.page = await Kp(e, i);
  })), a;
}
function La(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function Yp(e, t) {
  let n = null;
  for (const r of La(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
function Jp(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const a of e) {
    const s = Kr(a.target);
    if (!Number.isInteger(s) || s < 1) continue;
    const i = t(s);
    i && i !== a.target || n.set(s, a.isIntersecting);
  }
  const r = [], o = [];
  for (const [a, s] of n) (s ? r : o).push(a);
  return { entering: r, leaving: o };
}
const wt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), Gp = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, Zp = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Qp = {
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
function Ws(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, a) => js(o ?? a ?? "", Gp)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, a) => js(o ?? a ?? "", Zp)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Qp[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function eg(e) {
  return wt(e.translatedBlockText) || wt(e.translated.text) || wt(e.source.text);
}
const tg = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function ng(e) {
  const t = [];
  for (const n of e) {
    if (!tg(n)) continue;
    const r = Ws(eg(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const a = t[t.length - 1];
    if (a && a.text === r && a.page === o) continue;
    const s = Ws(wt(n.source.text));
    t.push({
      itemId: n.itemId,
      level: n.headingLevel && n.headingLevel > 1 ? 2 : 1,
      page: o,
      text: r,
      ...s && s !== r ? { original: s } : null
    });
  }
  return t;
}
const rg = 24, og = 60;
function qs(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - rg), o = Math.min(e.length, n + t.length + og), a = r > 0 ? "…" : "";
  return { snippet: `${a}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: a.length + n - r, length: t.length };
}
function ag(e, t, n = 200) {
  const r = wt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const a of e) {
    const s = Number(a.source.page);
    if (!Number.isFinite(s) || s < 1) continue;
    const i = wt(a.translatedBlockText) || wt(a.translated.text), c = i ? qs(i, r) : null, l = c ?? qs(wt(a.source.text), r);
    if (l && (o.push({ itemId: a.itemId, page: s, side: c ? "translated" : "source", ...l }), o.length >= n))
      break;
  }
  return o;
}
function ir(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function An(e, t) {
  const n = wt(t).toLowerCase();
  if (!n || !e) return ir(e || "");
  const r = e.toLowerCase();
  let o = "", a = 0;
  for (let s = r.indexOf(n); s >= 0; s = r.indexOf(n, s + n.length))
    o += `${ir(e.slice(a, s))}<mark class="reader-find-mark">${ir(e.slice(s, s + n.length))}</mark>`, a = s + n.length;
  return o + ir(e.slice(a));
}
function sg(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const ig = /^data-[a-z0-9-]+$/;
function Ks(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function cg(e, t, n = "") {
  if (!t.length) return An(e, n);
  const r = t.filter((s) => s.end > s.start && s.start >= 0 && s.end <= e.length).map((s, i) => ({ mark: s, order: i })).sort((s, i) => s.mark.start - i.mark.start || s.order - i.order).map(({ mark: s }) => s);
  let o = "", a = 0;
  for (const s of r) {
    if (s.start < a) continue;
    o += An(e.slice(a, s.start), n);
    const i = Object.entries(s.attrs ?? {}).filter(([c]) => ig.test(c)).map(([c, l]) => ` ${c}="${Ks(l)}"`).join("");
    o += `<mark class="${Ks(s.className)}"${i}>${An(e.slice(s.start, s.end), n)}</mark>`, a = s.end;
  }
  return o + An(e.slice(a), n);
}
function De(e) {
  return typeof e == "string" ? e : "";
}
function lg(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function ug(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function dg(e) {
  return {
    source: De(e == null ? void 0 : e.source_text) || De(e == null ? void 0 : e.unit_source_text),
    translated: De(e == null ? void 0 : e.protected_translated_text) || De(e == null ? void 0 : e.translated_text)
  };
}
const fg = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function Pl(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function hg(e) {
  const t = Pl(e).sort((r, o) => De(r.ts).localeCompare(De(o.ts)));
  return t.length ? [
    { text: De(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: De(r.new_text),
      label: fg[De(r.source)] || De(r.source) || "修订",
      ts: De(r.ts),
      reason: De(r.reason)
    }))
  ].reverse() : [];
}
function mg(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function pg(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return De(r.finished_at) || De(n.finished_at) || "";
}
function gg(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = Pl(e).sort((a, s) => De(a.ts).localeCompare(De(s.ts)));
  for (const a of o) {
    const s = new Date(De(a.ts)).getTime(), i = De(a.reader_item_id) || De(a.item_id);
    !i || Number.isNaN(s) || s <= r || n.set(i, De(a.new_text));
  }
  return n;
}
const yg = {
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
function bg(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = yg[De(n.kind)] || De(n.kind) || "问题", o = De(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const wg = /* @__PURE__ */ new Set(["text", "formula"]);
function $a(e) {
  return wg.has(e);
}
function Il(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || $a(Ke(n));
}
function vg(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !$a(Ke(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const kg = 300, Sg = 72;
function Tg(e, t) {
  if (e.width >= kg && e.height >= Sg)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, a = e.top + e.height + o;
  return t.height - a >= 260 ? { mode: "popout", left: r, width: n, top: a } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const Al = "retainpdf:reader:copies:v1:", Nl = 30, Eg = 2e3;
function _l() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function Ll(e) {
  const t = e ?? {}, n = `${t.text || ""}`.trim().slice(0, Eg), r = Math.floor(Number(t.page));
  return n && r >= 1 ? { text: n, page: r, pane: t.pane === "translated" ? "translated" : "source", at: `${t.at || ""}` } : null;
}
function Wo(e, t = _l()) {
  if (!e || !t) return [];
  try {
    const n = JSON.parse(t.getItem(Al + e) || "[]");
    return Array.isArray(n) ? n.flatMap((r) => Ll(r) ?? []).slice(0, Nl) : [];
  } catch {
    return [];
  }
}
function xg(e, t, { storage: n = _l(), now: r = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const o = Wo(e, n), a = Ll({ ...t, at: r() });
  if (!a) return o;
  const s = [a, ...o.filter(({ text: i, page: c }) => i !== a.text || c !== a.page)].slice(0, Nl);
  try {
    e && (n == null || n.setItem(Al + e, JSON.stringify(s)));
  } catch {
  }
  return s;
}
const qo = /* @__PURE__ */ new Set();
function Ca(e) {
  for (const t of [...qo]) t(e);
}
function Mg(e) {
  return qo.add(e), () => {
    qo.delete(e);
  };
}
const Rg = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function Pg(e, t, n) {
  return e.flatMap((r) => {
    if (!Rg.has(Ke(r.region))) return [];
    const o = nt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function Vs(e, t, n) {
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
async function Ig(e) {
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
const Ag = "reader-text-hover-copy", Ng = "reader-text-hover-edit", _g = "reader-text-hover-zoom", Lg = "reader-text-hover-id";
function $g(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const $l = "reader-text-hover-tools";
function cr({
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
const Cg = 26, Og = 220;
function Dg(e, t = Og) {
  return e.height < Cg * 2 || e.width < t;
}
function Bg({ state: e }) {
  return /* @__PURE__ */ h(e === "copied" ? Hn : e === "failed" ? ht : zr, { ...Me, "aria-hidden": !0 });
}
function Fg({
  target: e,
  pane: t = "source",
  revisedCount: n = 0,
  onEdit: r,
  onZoom: o,
  frameRect: a,
  placement: s,
  tailTop: i = 0
}) {
  const [c, l] = A("idle"), [u, d] = A("idle"), [f] = A(() => $g()), m = I([]), w = (e == null ? void 0 : e.itemId) || "";
  if (D(() => {
    l("idle"), d("idle");
    const T = m.current;
    return () => {
      T.forEach((x) => window.clearTimeout(x)), m.current = [];
    };
  }, [w]), !e) return null;
  const b = nf(e.highlight.region, t), p = Ke(e.highlight.region), { page: k } = e.highlight.box, y = (T, x, N = !1) => async (P) => {
    P.preventDefault(), P.stopPropagation();
    const R = await Ig(T);
    R && N && Ca({ text: T, page: k, pane: t === "translated" ? "translated" : "source" }), x(R ? "copied" : "failed"), m.current.push(window.setTimeout(() => x("idle"), 1200));
  }, v = p === "formula" ? "复制 LaTeX" : "复制", g = a || e.rect, S = s || (Dg(g) ? "outside" : "inside");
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
          className: $l,
          "data-placement": S,
          style: S === "tail" ? { top: i } : void 0,
          children: [
            f ? /* @__PURE__ */ h(
              cr,
              {
                className: Lg,
                state: u,
                label: `复制翻译编号 ${e.itemId}`,
                title: "翻译编号，点击复制",
                onClick: y(e.itemId, d),
                children: u === "copied" ? "已复制编号" : e.itemId
              }
            ) : null,
            t === "translated" && r && $a(p) ? /* @__PURE__ */ h(
              cr,
              {
                className: Ng,
                state: "idle",
                label: "改这段译文",
                title: n > 0 ? `改这段译文（E；改过 ${n} 次）` : "改这段译文（E）",
                onClick: (T) => {
                  T.preventDefault(), T.stopPropagation(), r(e.itemId);
                },
                children: /* @__PURE__ */ h(Dc, { ...Me, "aria-hidden": !0 })
              }
            ) : null,
            b ? /* @__PURE__ */ h(
              cr,
              {
                className: Ag,
                state: c,
                label: t === "translated" ? "复制这段译文" : "复制这段原文",
                title: c === "copied" ? "已复制" : c === "failed" ? "复制失败" : v,
                onClick: y(b, l, !0),
                children: /* @__PURE__ */ h(Bg, { state: c })
              }
            ) : null,
            o ? /* @__PURE__ */ h(
              cr,
              {
                className: _g,
                state: "idle",
                label: "放大看这一块",
                title: p === "figure" ? "放大看（也可以双击图片）" : "放大看",
                onClick: (T) => {
                  T.preventDefault(), T.stopPropagation(), o(e.itemId);
                },
                children: /* @__PURE__ */ h(df, { ...Me, "aria-hidden": !0 })
              }
            ) : null
          ]
        }
      )
    }
  ) });
}
function zg(e, t) {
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
function Hg(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const a of e.blocks) {
    const s = t.itemsById.get(a.item_id);
    if (!(s != null && s.translated_text)) continue;
    const i = nt(
      zg(e, a),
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
const Ug = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', jg = 256, Tn = /* @__PURE__ */ new Map();
function Wg(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function Cl(e) {
  const t = `${e || ""}`, { text: n, slots: r } = Jc(t, { bareLatex: !0 }), o = Wg(n), a = Hf(o, r);
  if (!r.length)
    return { fallbackHtml: a, richHtml: Promise.resolve(a), hasMath: !1 };
  let s = Tn.get(t);
  if (!s && (s = Gc(o, r), Tn.set(t, s), Tn.size > jg)) {
    const i = Tn.keys().next().value;
    i !== void 0 && Tn.delete(i);
  }
  return { fallbackHtml: a, richHtml: s, hasMath: !0 };
}
function io(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function bt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function qg(e, t) {
  const n = e.typography, r = bt(t) || 1, o = bt(n == null ? void 0 : n.font_size_pt), a = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), s = e.rect.height / Math.max(1.28, a * 1.18), i = io(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(s, i * r)), l = bt(n == null ? void 0 : n.fit_min_font_size_pt), u = bt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), m = o ? o * r : c, w = bt(n == null ? void 0 : n.leading_em), b = [
    bt(n == null ? void 0 : n.padding_top_pt) || 0,
    bt(n == null ? void 0 : n.padding_right_pt) || 0,
    bt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    bt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((p) => p * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || Ug,
    fontSizePx: Math.max(d, Math.min(f, m)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: w ? 1 + w : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (io(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : io(e.kind) ? "center" : "justify",
    padding: b,
    exact: !!o
  };
}
function Kg(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: a } = r, s = /* @__PURE__ */ new Map(), i = (d) => {
    const f = s.get(d);
    if (f !== void 0) return f;
    const { width: m, height: w } = e(d), b = m <= t + 0.5 && w <= n + 0.5;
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
const Vg = 512, En = /* @__PURE__ */ new Map();
let Ko = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Ko += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Ko += 1;
}));
function Xg(e, t, n, r) {
  return [
    Ko,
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
function Oa({ item: e, pageScale: t }) {
  const n = I(null), r = W(
    () => Cl(e.translatedText),
    [e.translatedText]
  ), [o, a] = A(r.fallbackHtml), s = W(
    () => qg(e, t),
    [e, t]
  );
  D(() => {
    let d = !0;
    return a(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && a(f);
    }), () => {
      d = !1;
    };
  }, [r]), Ie(() => {
    const d = n.current;
    if (!d) return;
    const [f, m, w, b] = s.padding, p = Math.max(1, e.rect.width - b - m), k = Math.max(1, e.rect.height - f - w), y = Xg(o, p, k, s);
    let v = En.get(y);
    if (v === void 0 && (v = Kg(
      (g) => (d.style.fontSize = `${g}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      p,
      k,
      {
        minFontSizePx: s.minFontSizePx,
        maxFontSizePx: s.maxFontSizePx,
        requestedFontSizePx: s.fontSizePx,
        exact: s.exact
      }
    ), En.set(y, v), En.size > Vg)) {
      const g = En.keys().next().value;
      g !== void 0 && En.delete(g);
    }
    d.style.fontSize = `${v.toFixed(2)}px`;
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
function Yg({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = W(
    () => Hg(e, t, n, r),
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
        Oa,
        {
          item: a,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${a.itemId}:${a.changedAtSeq}`
      ))
    }
  ) : null;
}
const Jg = mn(Yg);
function Gg({
  targets: e,
  edits: t,
  width: n,
  excludeId: r
}) {
  const o = e.filter((a) => t.has(a.itemId) && a.itemId !== r);
  return o.length ? /* @__PURE__ */ h("div", { className: "reader-live-translation-overlay reader-edited-overlay", "aria-hidden": "true", children: o.map((a) => {
    const s = a.highlight.pageSize.width;
    return /* @__PURE__ */ $("div", { className: "reader-edited-block", "data-reader-edited-id": a.itemId, children: [
      /* @__PURE__ */ h(
        Oa,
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
      /* @__PURE__ */ h("span", { className: "reader-edited-badge", style: { left: a.rect.left, top: a.rect.top }, children: "待排版" })
    ] }, a.itemId);
  }) }) : null;
}
const Zg = mn(Gg), Ol = 24, Mt = Ol * 2 + 4, vt = 24, Qg = 4, ey = 6, Ft = (e) => e.left + e.width, Nt = (e) => e.top + e.height;
function Nn(e, t) {
  const n = Math.min(Ft(e), Ft(t)) - Math.max(e.left, t.left), r = Math.min(Nt(e), Nt(t)) - Math.max(e.top, t.top);
  return n > 1 && r > 1 ? n * r : 0;
}
const Xs = (e, t) => {
  const n = e.left + e.width / 2, r = e.top + e.height / 2;
  return n >= t.left && n <= Ft(t) && r >= t.top && r <= Nt(t);
}, ty = (e) => e.height > 40 && e.height > e.width * 2.5;
function ny(e, t, n) {
  if (!t.length || e.height < vt || e.width < n + 8) return null;
  const r = Math.max(...t.map(Nt)), o = Ft(e) - 4 - n;
  for (const a of [r, Nt(e) - 2]) {
    const s = Math.max(e.top, a - vt), i = { left: o, top: s, width: n, height: vt };
    if (!t.some((c) => Nn(i, c) > 0)) return s - e.top;
  }
  return null;
}
function ry(e, t) {
  const n = [], r = (a) => {
    const s = Ol + Qg, i = e.top - 2;
    n.push({ placement: "side-right", overhang: a, box: { left: Ft(e), top: i, width: s, height: Mt } }), n.push({ placement: "side-left", overhang: a, box: { left: e.left - s, top: i, width: s, height: Mt } });
  };
  r(!1), n.push({ placement: "outside", box: { left: e.left - 2, top: e.top - vt - 3, width: Mt, height: vt + 3 } }), n.push({ placement: "below", box: { left: e.left - 2, top: Nt(e), width: Mt, height: vt + 3 } }), r(!0);
  const o = ny(e, t, Mt);
  return o !== null && n.push({ placement: "tail", tailTop: o, box: { left: Ft(e) - 4 - Mt, top: e.top + o, width: Mt, height: vt } }), n;
}
function oy(e) {
  const { frame: t, others: n, pageWidth: r, pageHeight: o, glyphs: a = [] } = e, s = a.filter((y) => y.width > 0 && y.height > 0 && !ty(y)), i = s.filter((y) => Xs(y, t)), c = s.filter((y) => !Xs(y, t)), l = n.filter((y) => y !== t && Nn(y, t) < t.width * t.height * 0.5), u = ry(t, i).filter(({ box: y, overhang: v }) => {
    const g = v ? ey : 0;
    return y.left >= -g && Ft(y) <= r + g && y.top >= 0 && Nt(y) <= o;
  }), d = ({ placement: y, tailTop: v }) => v === void 0 ? { placement: y } : { placement: y, tailTop: v }, f = ({ box: y }) => !c.some((v) => Nn(y, v) > 0), m = u.filter((y) => y.placement !== "tail"), w = m.find((y) => f(y) && !l.some((v) => Nn(y.box, v) > 0));
  if (w) return d(w);
  const b = m.find(f) || u.find((y) => y.placement === "tail" && f(y));
  if (b) return d(b);
  let p = null, k = Number.POSITIVE_INFINITY;
  for (const y of u) {
    const v = c.reduce((g, S) => g + Nn(y.box, S), 0);
    v < k && (p = y, k = v);
  }
  return p ? d(p) : { placement: "outside" };
}
function ay(e, t, n) {
  if (!e) return !1;
  const { rect: r, placement: o } = e;
  if (o !== "outside" && o !== "below") return !1;
  const a = o === "outside" ? r.top - vt - 3 : Nt(r);
  return t >= r.left - 4 && t <= r.left + Mt + 4 && n >= a && n <= a + vt + 3;
}
const co = (e) => e.left + e.width, lo = (e) => e.top + e.height;
function sy(e, t, n = 3, r = 6) {
  let o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > co(e) || d < e.top || d > lo(e) || (o = Math.min(o, l.left), a = Math.min(a, l.top), s = Math.max(s, co(l)), i = Math.max(i, lo(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, a - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(co(e) + r, s + n) - c.left, c.height = Math.min(lo(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function iy(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function cy(e, t, n, r) {
  const [o, a] = A(null);
  return Ie(() => {
    if (!t) {
      a(null);
      return;
    }
    const s = e.current, i = s ? iy(s) : [], c = Ke(t.highlight.region) === "figure", l = i.length && !c ? sy(t.rect, i) : t.rect, u = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect), d = (s == null ? void 0 : s.clientHeight) || Number.POSITIVE_INFINITY;
    a({ rect: l, ...oy({ frame: l, others: u, pageWidth: r, pageHeight: d, glyphs: i }) });
  }, [e, r, t, n]), o && t ? o : null;
}
function Vr(e) {
  return e.isComposing || e.keyCode === 229;
}
function ly({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [a, s] = A(null), [i, c] = A(!1), [l, u] = A([]), [d, f] = A(""), [m, w] = A(""), [b, p] = A(!1), [k, y] = A(null), [v, g] = A([]), S = r.drafts, T = r.generation, x = _(async (E, M) => {
    if (e)
      try {
        u(hg(await e.fetchRevisions(E, M)));
      } catch {
        u([]);
      }
  }, [e]);
  D(() => {
    if (s(null), u([]), y(null), g([]), w(""), !e || !t || !n) return;
    let E = !1;
    return c(!0), e.loadItem(t, n).then((M) => {
      if (E) return;
      const L = M == null ? void 0 : M.item;
      if (!L) throw new Error("找不到这一段的译文。");
      const B = `${(M == null ? void 0 : M.item_id) || n}`, { source: C, translated: z } = dg(L);
      s({ readerItemId: n, itemId: B, source: C, current: z }), f(S.get(n) ?? z);
    }).catch((M) => {
      E || y({ tone: "error", message: (M == null ? void 0 : M.message) || "读取这段译文失败。" });
    }).finally(() => {
      E || c(!1);
    }), x(t, n), () => {
      E = !0;
    };
  }, [e, t, n, x]);
  const N = _((E) => {
    f(E), n && S.set(n, E);
  }, [n, S]), P = _(async (E, M) => {
    if (!e || !a || b) return !1;
    const L = E ?? d;
    if (!L.trim()) return !1;
    p(!0), y(null), g([]);
    try {
      const B = await e.revise(t, a.itemId, {
        translated_text: L,
        source: "user",
        reason: (M ?? m).trim() || "在阅读页手动修改",
        ...T.current != null ? { expected_generation: T.current } : {}
      }), C = Number(B == null ? void 0 : B.generation);
      return Number.isFinite(C) && (T.current = C), S.delete(a.readerItemId), s({ ...a, current: L }), f(L), w(""), (B == null ? void 0 : B.changed) === !1 ? y({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(a.readerItemId, L), y({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), x(t, a.readerItemId), !0;
    } catch (B) {
      const C = B;
      return (C == null ? void 0 : C.reason) === "generation_mismatch" && (T.current = null), y({ tone: "error", message: (C == null ? void 0 : C.message) || "保存失败，请稍后再试。" }), g(bg(C == null ? void 0 : C.issues)), !1;
    } finally {
      p(!1);
    }
  }, [e, a, b, d, m, t, o, x, S, T]), R = _(() => {
    n && S.delete(n);
  }, [n, S]);
  return {
    loading: i,
    loaded: (a == null ? void 0 : a.readerItemId) === n ? a : null,
    history: l,
    draft: d,
    setDraft: N,
    reason: m,
    setReason: w,
    saving: b,
    status: k,
    issues: v,
    save: P,
    discardDraft: R
  };
}
const Dl = "reader-inline-edit";
function uy({ text: e }) {
  const [t, n] = A("");
  return D(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const a = Cl(e);
      n(a.fallbackHtml), a.richHtml.then((s) => {
        r && n(s);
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
function dy({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: a
}) {
  var R;
  const s = e.itemId, i = ly({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: s,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = A(!1), [u, d] = A(!1), f = I(null), m = Tg(e.rect, t), w = W(() => vg(o), [o]), b = w.indexOf(s), { loaded: p } = i, k = i.saving || i.loading, y = n.blockedReason, v = !p || i.draft === p.current, { close: g, select: S } = n, T = _((E) => {
    const M = w[b + E];
    M && (S(M), a == null || a(M));
  }, [w, b, S, a]), x = _(() => {
    i.discardDraft(), g();
  }, [i, g]), N = _(async (E, M) => {
    await i.save(E, M) && g();
  }, [i, g]);
  D(() => {
    const E = (M) => {
      !M.altKey || M.key !== "ArrowUp" && M.key !== "ArrowDown" || (M.preventDefault(), T(M.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", E), () => window.removeEventListener("keydown", E);
  }, [T]), Ie(() => {
    const E = f.current;
    if (!E) return;
    E.style.height = "auto";
    const M = m.mode === "inline" ? m.minHeight : 0;
    E.style.height = `${Math.max(M, E.scrollHeight + 2)}px`;
  }, [i.draft, p, m.mode, m.mode === "inline" ? m.minHeight : 0]);
  const P = m.mode === "inline" ? { left: m.left, top: m.top, width: m.width } : { left: m.left, width: m.width, top: m.top, bottom: m.bottom };
  return /* @__PURE__ */ $(Ae, { children: [
    m.mode === "popout" ? /* @__PURE__ */ h("div", { className: "reader-inline-edit-frame", style: e.rect, "aria-hidden": "true" }) : null,
    /* @__PURE__ */ $(
      "div",
      {
        className: `${Dl} is-${m.mode}`,
        style: P,
        role: "group",
        "aria-label": `改第 ${((R = n.target) == null ? void 0 : R.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": s,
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
            er,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: k || !!y,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (E) => i.setDraft(E.target.value),
              onKeyDown: (E) => {
                E.key === "Enter" && (E.metaKey || E.ctrlKey) ? (E.preventDefault(), v || N()) : E.key === "Escape" && (E.preventDefault(), x());
              }
            }
          ) : null,
          p ? /* @__PURE__ */ h(uy, { text: i.draft }) : null,
          /* @__PURE__ */ $("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h(Lt, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: b <= 0, onClick: () => T(-1), children: /* @__PURE__ */ h(ff, { ...Me, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(Lt, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: b < 0 || b >= w.length - 1, onClick: () => T(1), children: /* @__PURE__ */ h(hf, { ...Me, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              tr,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: k || !!y || !p,
                onChange: (E) => i.setReason(E.target.value),
                onKeyDown: (E) => {
                  Vr(E.nativeEvent) || (E.key === "Enter" ? (E.preventDefault(), v || N()) : E.key === "Escape" && (E.preventDefault(), x()));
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
                  /* @__PURE__ */ h(mf, { ...Me, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ h(J, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: x, children: "取消" }),
            /* @__PURE__ */ h(
              J,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: k || !!y || v || !i.draft.trim(),
                pending: i.saving,
                onClick: () => {
                  N();
                },
                children: "保存"
              }
            )
          ] }),
          i.status ? /* @__PURE__ */ h("p", { className: `reader-inline-edit-status is-${i.status.tone}`, role: i.status.tone === "error" ? "alert" : "status", children: i.status.message }) : null,
          i.issues.length ? /* @__PURE__ */ h("ul", { className: "reader-inline-edit-issues", "data-block-edit-issues": "true", children: i.issues.map((E) => /* @__PURE__ */ h("li", { children: E }, E)) }) : null,
          u && p && i.history.length ? /* @__PURE__ */ h("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((E, M) => {
            const L = E.text === p.current, B = [mg(E.ts), E.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ $("li", { "data-block-edit-history": E.label, "data-current": L ? "true" : void 0, children: [
              /* @__PURE__ */ $("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ $("span", { children: [
                  B,
                  L ? "（现在用的）" : "",
                  E.reason ? ` · ${E.reason}` : ""
                ] }),
                L ? null : /* @__PURE__ */ h(
                  J,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: k || !!y,
                    onClick: () => {
                      N(E.text, `回到「${B.replace(" · ", " ")}」那一版`);
                    },
                    children: "用这版"
                  }
                )
              ] }),
              /* @__PURE__ */ h("p", { className: "reader-inline-edit-history-text", children: E.text })
            ] }, `${E.ts}:${M}`);
          }) }) : null
        ]
      }
    )
  ] });
}
const Ys = 6e3;
function Bl(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), a = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: a - r };
}
function Fl(e, t, n, r) {
  const o = e.width * t.width, a = e.height * t.height;
  let s = n * r / Math.max(1, o);
  const i = Math.max(o, a) * s;
  return i > Ys && (s *= Ys / i), {
    scale: s,
    offsetX: -e.left * t.width * s,
    offsetY: -e.top * t.height * s,
    canvasWidth: Math.max(1, Math.round(o * s)),
    canvasHeight: Math.max(1, Math.round(a * s)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (a / Math.max(1, o)))
  };
}
function rr({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: a
}) {
  const s = I(null), [i, c] = A({ status: "loading", cssHeight: 0 }), l = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return D(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const m = f.getViewport({ scale: 1 }), w = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), b = Fl(n, m, r, w), p = s.current, k = p == null ? void 0 : p.getContext("2d");
        if (!p || !k) return;
        p.width = b.canvasWidth, p.height = b.canvasHeight, c({ status: "loading", cssHeight: b.cssHeight });
        const y = f.getViewport({ scale: b.scale, offsetX: b.offsetX, offsetY: b.offsetY }), v = f.render({ canvasContext: k, viewport: y });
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
        /* @__PURE__ */ h("canvas", { ref: s, role: "img", "aria-label": a ?? `第 ${t} 页的一块`, style: { width: r, height: i.cssHeight || void 0 } }),
        i.status === "error" ? /* @__PURE__ */ h("p", { className: "reader-region-canvas-error", children: "这一块没画出来。" }) : null
      ]
    }
  );
}
const fy = 1600, Xr = { left: 0, top: 0, width: 1, height: 1 };
function zl(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function hy(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), a = Math.min(r(t.x), r(n.x)), s = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return s - a < 0.02 || c - i < 0.02 ? null : { left: a, top: i, width: s - a, height: c - i };
}
async function my(e, t, n = Xr, r = fy) {
  const o = await e.getPage(t), a = Fl(n, o.getViewport({ scale: 1 }), r, 1), s = document.createElement("canvas");
  s.width = a.canvasWidth, s.height = a.canvasHeight;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, s.width, s.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: a.scale, offsetX: a.offsetX, offsetY: a.offsetY }) }).promise, zl(s);
}
async function py(e, t = Xr) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), a = Math.max(1, Math.round(t.height * e.height)), s = document.createElement("canvas");
  s.width = o, s.height = a;
  const i = s.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, a, 0, 0, o, a), zl(s);
}
function gy(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function Hl(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const xn = /* @__PURE__ */ new Map(), yy = 512;
function Js(e) {
  let t = xn.get(e);
  if (!t && (t = Uf(e, !1).then(Hl), xn.set(e, t), xn.size > yy)) {
    const n = xn.keys().next().value;
    n !== void 0 && xn.delete(n);
  }
  return t;
}
function by(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const Gs = "rgb(40, 110, 215)", wy = 70, vy = 1400, ky = 520, Sy = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function Ty(e) {
  if (Sy() || typeof e.animate != "function") return;
  const t = by(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var a;
    (a = r.animate) == null || a.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: Gs }, { color: Gs, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function Ey(e, t, n) {
  return !t || !n ? Js(e) : n(t).then((r) => Hl(r) ?? Js(e));
}
function xy({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: a = !1, loadMath: s, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = W(() => {
    const p = /* @__PURE__ */ new Map(), k = [...e.blocks, ...e.tables.flatMap((y) => y.blocks)];
    for (const y of k) for (const v of y.lines) for (const g of v.items) "tex" in g && p.set(g.tex, g.svg);
    return [...p];
  }, [e]), [d, f] = A(() => /* @__PURE__ */ new Map());
  D(() => {
    let p = !0;
    return Promise.all(u.map(async ([k, y]) => [k, await Ey(k, y, s)])).then((k) => {
      p && f(new Map(k));
    }), () => {
      p = !1;
    };
  }, [u, s]);
  const m = Date.now() - o < 1500, w = I(null);
  D(() => {
    const p = w.current;
    if (!a || !p || typeof IntersectionObserver > "u") return;
    const k = [...p.querySelectorAll(".reader-layout-block")];
    for (const g of k) g.removeAttribute("data-risen");
    const y = /* @__PURE__ */ new Set(), v = new IntersectionObserver((g) => {
      for (const S of g) {
        if (!S.isIntersecting) continue;
        const T = S.target;
        T.setAttribute("data-risen", "run"), v.unobserve(T);
        const x = T.querySelectorAll(".reader-layout-line").length, N = setTimeout(() => {
          y.delete(N), T.setAttribute("data-risen", "done");
        }, Math.min(x * wy, vy) + ky + 100);
        y.add(N);
      }
    }, { threshold: 0.2 });
    for (const g of k) v.observe(g);
    return () => {
      v.disconnect();
      for (const g of y) clearTimeout(g);
    };
  }, [a, e]);
  const b = (p) => {
    var k;
    `${((k = globalThis.getSelection) == null ? void 0 : k.call(globalThis)) || ""}`.trim() || Ty(p.currentTarget);
  };
  return /* @__PURE__ */ $(
    "svg",
    {
      ref: w,
      className: `reader-layout-page${a ? " is-char-rise" : ""}`,
      "data-html-page": e.index + 1,
      viewBox: `0 0 ${e.width} ${e.height}`,
      width: t,
      height: n,
      preserveAspectRatio: "none",
      style: { fontFamily: r },
      children: [
        e.erase.map((p, k) => /* @__PURE__ */ h("rect", { x: p.rect[0], y: p.rect[1], width: p.rect[2] - p.rect[0], height: p.rect[3] - p.rect[1], fill: vn(p.fill) }, `erase:${k}`)),
        e.covers.map((p, k) => /* @__PURE__ */ h(
          "rect",
          {
            x: p.rect[0],
            y: p.rect[1],
            width: p.rect[2] - p.rect[0],
            height: p.rect[3] - p.rect[1],
            fill: vn(p.fill)
          },
          `${p.block}:${k}`
        )),
        e.tables.flatMap((p) => [
          ...(p.cover ? [p.cover] : []).map((k) => /* @__PURE__ */ h("rect", { x: k.rect[0], y: k.rect[1], width: k.rect[2] - k.rect[0], height: k.rect[3] - k.rect[1], fill: vn(k.fill) }, `${p.id}:cover`)),
          ...p.rules.map((k, y) => /* @__PURE__ */ h("rect", { x: k.rect[0], y: k.rect[1], width: k.rect[2] - k.rect[0], height: k.rect[3] - k.rect[1], fill: vn(k.fill) }, `${p.id}:rule:${y}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((p) => p.blocks)].map((p, k) => {
          const y = vn(p.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${m ? " is-arriving" : ""}`,
              "data-html-block": p.id,
              fill: y,
              fontSize: p.fontSize,
              fontWeight: p.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": k, color: y },
              children: p.lines.map((v, g) => /* @__PURE__ */ $("g", { className: "reader-layout-line", style: { "--l": g }, children: [
                c ? My(v, c).map(([S, T], x) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: S,
                    y: v.baseline - p.fontSize * 0.9,
                    width: T - S,
                    height: p.fontSize * 1.2,
                    rx: p.fontSize * 0.15
                  },
                  `find:${x}`
                )) : null,
                v.items.map((S, T) => {
                  const x = `${g}:${T}`;
                  if ("tex" in S) {
                    const N = d.get(S.tex);
                    if (!N) return null;
                    const P = Ah(S, v.baseline, p.fontSize);
                    return /* @__PURE__ */ h(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: S.x,
                        y: P.y,
                        width: P.width,
                        height: P.height,
                        viewBox: N.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": S.tex,
                        "data-baseline": v.baseline,
                        onClick: b,
                        dangerouslySetInnerHTML: { __html: N.inner }
                      },
                      x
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
                    x
                  );
                }),
                l ? Ry(v, l, e.index + 1).map(({ mark: S, x0: T, x1: x }, N) => /* @__PURE__ */ $(
                  "g",
                  {
                    className: S.className,
                    ...S.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: T, y: v.baseline - p.fontSize * 0.9, width: x - T, height: p.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: T, x2: x, y1: v.baseline + p.fontSize * 0.18, y2: v.baseline + p.fontSize * 0.18 })
                    ]
                  },
                  `mark:${N}`
                )) : null
              ] }, g))
            },
            `${p.id}:${o}:${a ? "rise" : ""}`
          );
        })
      ]
    }
  );
}
function My(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Da(e), o = r.toLowerCase(), a = [];
  for (let s = o.indexOf(n); s >= 0; s = o.indexOf(n, s + n.length))
    a.push(Ul(e, s, s + n.length));
  return a;
}
function Da(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function Ul(e, t, n) {
  const { starts: r } = Da(e), o = (s) => {
    const i = e.items[s + 1], c = e.items[s];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, a = (s) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= s && (i = c);
    return i;
  };
  return [e.items[a(t)].x, o(a(Math.max(t, n - 1)))];
}
function Ry(e, t, n) {
  if (!e.items.length) return [];
  const { text: r } = Da(e);
  return t(r, { page: n, pane: "translated" }).filter((o) => o.end > o.start && o.start >= 0 && o.end <= r.length).map((o) => {
    const [a, s] = Ul(e, o.start, o.end);
    return { mark: o, x0: a, x1: s };
  });
}
function Ba({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: a, charRise: s, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var v;
  const [d, f] = A(null), m = e.pages.has(t);
  D(() => {
    if (!m) return;
    let g = !0;
    return e.loadPage(t).then((S) => {
      g && f({ source: e, page: t, data: S });
    }), () => {
      g = !1;
    };
  }, [e, t, m]);
  const w = W(() => new Map(e.fonts.flatMap((g) => g.key ? [[g.key, g.family]] : [])), [e]), b = W(() => (g) => e.loadMath(g), [e]);
  if (!m) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const k = d.data;
  if (!k) return null;
  const y = ((v = e.background) == null ? void 0 : v.pageFor(t)) ?? null;
  return /* @__PURE__ */ $(Ae, { children: [
    i && y ? /* @__PURE__ */ h(rr, { pdf: i, page: y, region: Xr, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      xy,
      {
        page: k,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: a,
        charRise: s,
        loadMath: b,
        fontByKey: w,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const jl = qt(null), Wl = qt(null);
function Py({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(jl.Provider, { value: e, children: /* @__PURE__ */ h(Wl.Provider, { value: t, children: n }) });
}
function Ge() {
  return St(jl);
}
function bn() {
  return St(Wl);
}
const ql = 1.414;
function Iy({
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
  onHoverRegion: w,
  liveTranslationLayout: b,
  liveTranslationPage: p,
  showLiveTranslation: k = r === "source",
  liveTranslationMissing: y = !1
}) {
  var ye, ue;
  const v = Ge(), g = v == null ? void 0 : v.revisedBlocks, S = v == null ? void 0 : v.blockEdit, T = S == null ? void 0 : S.pendingEdits, x = v == null ? void 0 : v.editBlock, N = (v == null ? void 0 : v.findTerm) || "", P = r === "translated" ? "translated" : v != null && v.compareVersion ? "compare" : "source", R = r === "translated" ? (v == null ? void 0 : v.translatedLayout) ?? null : null, E = !!(R != null && R.source.pages.has(e)), M = v == null ? void 0 : v.textMarks, L = W(
    () => M ? ({ str: U }) => cg(U, M(U, { page: e, pane: P }), N) : N ? ({ str: U }) => An(U, N) : void 0,
    [N, M, e, P]
  ), B = I(c ?? ql), [C, z] = A(B.current);
  D(() => {
    c != null && Math.abs(c - B.current) >= 1e-3 && (B.current = c, z(c));
  }, [c]);
  const K = I(u);
  K.current = u;
  const V = I(null), Q = I((U) => {
    var G;
    V.current = U, (G = K.current) == null || G.call(K, U);
  }).current, Z = I(null), oe = I(`${t}@${n}`);
  Ie(() => {
    const U = `${t}@${n}`;
    oe.current !== U && (oe.current = U, o && Ny(V.current, Z.current));
  }, [o, n, t]), D(() => {
    o || uo(Z.current);
  }, [o]), D(() => () => uo(Z.current), []);
  const ee = Math.max(120, Math.floor(t * C)), ve = Math.max(ee, Math.ceil(s || 0)), ge = nt(d, t, ee), le = W(
    () => Pg(f, t, ee),
    [ee, f, t]
  ), [ie, Re] = A(null), he = typeof w == "function", me = he ? m ?? null : ie, Se = (U) => {
    he ? U !== (m ?? null) && (w == null || w(U)) : Re((G) => G === U ? G : U);
  }, q = W(
    () => le.find((U) => U.itemId === me) || null,
    [me, le]
  ), j = r === "translated" && ((ye = S == null ? void 0 : S.target) == null ? void 0 : ye.itemId) || "", O = W(
    () => j && le.find((U) => U.itemId === j) || null,
    [j, le]
  ), F = cy(V, o ? q : null, le, t), X = (U) => {
    var be, pe, Ee, Be;
    if (U.pointerType === "touch") return;
    if (v != null && v.pointerTaken) {
      Se(null);
      return;
    }
    if (U.buttons !== 0) {
      Se(null);
      return;
    }
    if ((pe = (be = U.target) == null ? void 0 : be.closest) != null && pe.call(be, `.${$l}`) || (Be = (Ee = U.target) == null ? void 0 : Ee.closest) != null && Be.call(Ee, `.${Dl}`)) return;
    const G = U.currentTarget.getBoundingClientRect(), re = U.clientX - G.left, ke = U.clientY - G.top;
    if (ay(F, re, ke)) return;
    const ce = Vs(le, re, ke);
    Se((ce == null ? void 0 : ce.itemId) || null);
  }, te = (U) => {
    if (U.pointerType === "mouse") return;
    const G = U.currentTarget.getBoundingClientRect(), re = Vs(
      le,
      U.clientX - G.left,
      U.clientY - G.top
    );
    Se((re == null ? void 0 : re.itemId) || null);
  }, se = (U) => {
    !Number.isFinite(U) || U <= 0 || Math.abs(B.current - U) < 1e-3 || (B.current = U, z(U), l == null || l(e, U));
  };
  return /* @__PURE__ */ $(
    "div",
    {
      ref: Q,
      [_e]: e,
      [Le]: r,
      [Wr]: ee,
      className: Ia,
      onPointerMoveCapture: X,
      onPointerDown: te,
      onDoubleClick: (U) => {
        const G = v == null ? void 0 : v.zoomBlock;
        !G || v != null && v.pointerTaken || !q || Ke(q.highlight.region) === "figure" && (U.preventDefault(), G(q.itemId));
      },
      onPointerLeave: (U) => {
        U.pointerType === "mouse" && Se(null);
      },
      style: {
        width: t,
        height: ve,
        minHeight: ve
      },
      children: [
        o ? /* @__PURE__ */ h(
          qd,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: a && !E,
            customTextRenderer: L,
            renderAnnotationLayer: !1,
            className: dl,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: Ar,
                style: { width: t, height: ee }
              }
            ),
            onLoadSuccess: (U) => {
              try {
                const G = U.getViewport({ scale: 1 });
                if (G.width > 0) {
                  const re = G.height / G.width;
                  se(re);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              uo(Z.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: Ar,
            style: { width: t, height: ee },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ h("div", { ref: Z, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        ge ? /* @__PURE__ */ h(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: ge,
            "aria-hidden": "true"
          }
        ) : null,
        o && a && k ? /* @__PURE__ */ h(
          Jg,
          {
            layoutPage: b,
            pageState: p,
            width: t,
            height: ee
          }
        ) : null,
        o && k && y ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (T != null && T.size) ? /* @__PURE__ */ h(Zg, { targets: le, edits: T, width: t, excludeId: O == null ? void 0 : O.itemId }) : null,
        o && O && S ? /* @__PURE__ */ h(
          dy,
          {
            target: O,
            page: { width: t, height: ee },
            edit: S,
            showSource: !!(v != null && v.editShowsSource),
            regions: v == null ? void 0 : v.regions,
            jumpToBlock: v == null ? void 0 : v.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (g != null && g.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: le.filter((U) => g.has(U.itemId)).map((U) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": U.itemId,
            style: { left: U.rect.left, top: U.rect.top, height: U.rect.height }
          },
          U.itemId
        )) }) : null,
        o && R && E ? /* @__PURE__ */ h(
          Ba,
          {
            source: R.source,
            page: e,
            width: t,
            height: ee,
            fontFamily: R.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: N,
            textMarks: M,
            coverWhileLoading: !0
          }
        ) : null,
        (ue = v == null ? void 0 : v.pageLayers) == null ? void 0 : ue.map((U) => /* @__PURE__ */ h(Br, { children: U.render({ page: e, width: t, height: ee, pane: P, active: o }) }, U.id)),
        /* @__PURE__ */ h(
          Fg,
          {
            target: o && !(v != null && v.pointerTaken) && (q == null ? void 0 : q.itemId) !== (O == null ? void 0 : O.itemId) ? q : null,
            pane: r === "translated" ? "translated" : "source",
            revisedCount: q && (g == null ? void 0 : g.get(q.itemId)) || 0,
            onEdit: x,
            onZoom: v == null ? void 0 : v.zoomBlock,
            frameRect: F == null ? void 0 : F.rect,
            placement: F == null ? void 0 : F.placement,
            tailTop: F == null ? void 0 : F.tailTop
          }
        )
      ]
    }
  );
}
const Ay = mn(Iy);
function Ny(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function uo(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const fo = 5, _y = "120% 0px", Ly = 120, $y = "25% 0px";
let Zs = 1;
const Qs = /* @__PURE__ */ new WeakMap();
function Cy(e) {
  if (!e) return 0;
  const t = Qs.get(e);
  if (t) return t;
  const n = Zs;
  return Zs += 1, Qs.set(e, n), n;
}
function Oy() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const Dy = jd(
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
    onDocument: w,
    onMissingPart: b,
    onLoadError: p,
    onNumPagesChange: k,
    activeRegion: y = null,
    regions: v = [],
    readerMetadata: g = null,
    hoveredRegionId: S = null,
    onHoverRegion: T,
    liveTranslation: x,
    showLiveTranslation: N = t === "source",
    liveTranslationPendingLabel: P = "",
    paneAction: R
  }, E) {
    nl();
    const { file: M, loading: L, error: B } = dh(n, r), C = `${n}\0${Cy(M)}`, z = I(C);
    z.current = C;
    const [K, V] = A(null), Q = W(() => {
      const H = ah(M);
      if (!H) return null;
      if ("ranged" in H) {
        const ne = tl(H.ranged, {
          onFailure: () => V({ identity: C, retry: ne.retry })
        });
        return { range: ne };
      }
      return H;
    }, [M, n]), Z = (K == null ? void 0 : K.identity) === C ? K : null, [oe, ee] = A(0), ve = oe > 0;
    D(() => {
      if (!(!Z || !b))
        return b(t, { opened: ve, retry: () => {
          V(null), Z.retry();
        } }), () => b(t, null);
    }, [Z, b, ve, t]);
    const [ge, le] = A(""), [ie, Re] = A(null), [he, me] = A(480), Se = I(null), q = I(0), j = W(() => Oy(), []), O = W(() => ({
      cMapUrl: fn().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: fn().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: el,
      disableAutoFetch: !0
    }), []);
    Sa(E, () => ie, [ie]), D(() => {
      const H = (fe) => {
        q.current = fe, me(fe);
      }, ne = (fe) => {
        const $e = um(fe, q.current);
        if ($e !== "ignore") {
          if (Se.current && clearTimeout(Se.current), $e === "immediate") {
            H(fe);
            return;
          }
          Se.current = setTimeout(() => H(fe), gl);
        }
      }, ae = !!(c && c >= 80);
      ne(ae ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const Ne = !ae && i && typeof ResizeObserver < "u" ? new ResizeObserver((fe) => {
        var $e, Ue;
        ne(((Ue = ($e = fe[0]) == null ? void 0 : $e.contentRect) == null ? void 0 : Ue.width) ?? i.clientWidth);
      }) : null;
      return Ne && i && Ne.observe(i), () => {
        Ne == null || Ne.disconnect(), Se.current && clearTimeout(Se.current);
      };
    }, [c, i, a]);
    const F = W(
      () => im(he, o),
      [he, o]
    ), [X, te] = A(() => /* @__PURE__ */ new Map()), [se, ye] = A(() => /* @__PURE__ */ new Set()), [ue, U] = A(() => /* @__PURE__ */ new Set()), G = I(/* @__PURE__ */ new Map()), re = I(null), ke = I(null), [ce, be] = A(() => /* @__PURE__ */ new Set()), pe = I(/* @__PURE__ */ new Map()), Ee = _((H, ne) => {
      te((ae) => {
        if (ae.get(H) === ne) return ae;
        const de = new Map(ae);
        return de.set(H, ne), de;
      });
    }, []), Be = _((H, ne) => {
      const ae = G.current, de = ae.get(H), Ne = [re.current, ke.current];
      if (de)
        for (const fe of Ne)
          try {
            fe == null || fe.unobserve(de);
          } catch {
          }
      if (ne) {
        ae.set(H, ne);
        for (const fe of Ne)
          try {
            fe == null || fe.observe(ne);
          } catch {
          }
      } else
        ae.delete(H);
    }, []), Pe = I(/* @__PURE__ */ new Map()), Ze = _((H) => {
      const ne = Pe.current;
      let ae = ne.get(H);
      return ae || (ae = (de) => Be(H, de), ne.set(H, ae)), ae;
    }, [Be]);
    D(() => {
      if (typeof IntersectionObserver > "u") return;
      const H = pe.current, ne = new IntersectionObserver(
        (ae) => {
          const { entering: de, leaving: Ne } = Jp(ae, (fe) => G.current.get(fe));
          if ((de.length || Ne.length) && ye((fe) => {
            let $e = null;
            for (const Ue of de)
              fe.has(Ue) || ($e = $e || new Set(fe), $e.add(Ue));
            for (const Ue of Ne)
              fe.has(Ue) && ($e = $e || new Set(fe), $e.delete(Ue));
            return $e || fe;
          }), de.length) {
            for (const fe of de) {
              const $e = H.get(fe);
              $e && (clearTimeout($e), H.delete(fe));
            }
            U((fe) => {
              let $e = null;
              for (const Ue of de)
                fe.has(Ue) || ($e = $e || new Set(fe), $e.add(Ue));
              return $e || fe;
            });
          }
          for (const fe of Ne)
            H.has(fe) || H.set(fe, setTimeout(() => {
              H.delete(fe), U(($e) => {
                if (!$e.has(fe)) return $e;
                const Ue = new Set($e);
                return Ue.delete(fe), Ue;
              });
            }, Ly));
        },
        { root: i, rootMargin: _y, threshold: 0 }
      );
      re.current = ne;
      for (const ae of G.current.values())
        try {
          ne.observe(ae);
        } catch {
        }
      return () => {
        ne.disconnect(), re.current === ne && (re.current = null);
        for (const ae of H.values()) clearTimeout(ae);
        H.clear();
      };
    }, [i]), D(() => {
      if (typeof IntersectionObserver > "u") return;
      const H = new IntersectionObserver(
        (ne) => {
          be((ae) => {
            let de = null;
            for (const Ne of ne) {
              const fe = Kr(Ne.target);
              !Number.isFinite(fe) || Ne.isIntersecting === ae.has(fe) || (de = de || new Set(ae), Ne.isIntersecting ? de.add(fe) : de.delete(fe));
            }
            return de || ae;
          });
        },
        { root: i, rootMargin: $y, threshold: 0 }
      );
      ke.current = H;
      for (const ne of G.current.values())
        try {
          H.observe(ne);
        } catch {
        }
      return () => {
        H.disconnect(), ke.current === H && (ke.current = null);
      };
    }, [i]);
    const rt = !!i && typeof IntersectionObserver < "u";
    Ie(() => {
      ee(0), le(""), ye(/* @__PURE__ */ new Set()), U(/* @__PURE__ */ new Set()), te(/* @__PURE__ */ new Map()), G.current.clear();
      const H = pe.current;
      for (const ne of H.values()) clearTimeout(ne);
      H.clear(), k == null || k(0, t);
    }, [C, k, t]);
    const Qe = _(
      (H) => {
        if (z.current !== C) return;
        const ne = H.numPages;
        ee(ne), le(""), k == null || k(ne, t), f == null || f({ numPages: ne, pane: t }), w && typeof H.getPage == "function" && w(H, t), m && typeof H.getOutline == "function" && Xp(H).then((ae) => {
          z.current === C && m(ae, t);
        }, () => {
        });
      },
      [C, f, m, w, k, t]
    ), pt = _(
      (H) => {
        if (z.current !== C) return;
        const ne = (H == null ? void 0 : H.message) || "PDF 解析失败";
        le(ne), ee(0), k == null || k(0, t), p == null || p(H, t);
      },
      [C, p, k, t]
    ), Fe = W(
      () => oe > 0 ? Array.from({ length: oe }, (H, ne) => ne + 1) : [],
      [oe]
    );
    D(() => {
      typeof IntersectionObserver < "u" || U(new Set(Fe));
    }, [Fe]);
    const Ve = W(
      () => tt(y, g, t),
      [y, g, t]
    ), Xe = W(() => {
      const H = /* @__PURE__ */ new Map();
      for (const ne of v) {
        const ae = tt(ne, g, t);
        if (!ae) continue;
        const de = H.get(ae.box.page) || [];
        de.push(ae), H.set(ae.box.page, de);
      }
      return H;
    }, [t, g, v]), et = W(() => {
      const H = /* @__PURE__ */ new Set();
      if (!S) return H;
      for (const [ne, ae] of Xe)
        ae.some((de) => de.itemId === S) && H.add(ne);
      return H;
    }, [S, Xe]), we = W(() => {
      if (oe === 0) return /* @__PURE__ */ new Set();
      if (!a) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Fe);
      if (se.size === 0) {
        const de = Math.min(oe, fo * 2 + 1);
        return new Set(Array.from({ length: de }, (Ne, fe) => fe + 1));
      }
      const ne = /* @__PURE__ */ new Set(), ae = l === "off" ? fo : fo * 2;
      for (const de of se)
        for (let Ne = -ae; Ne <= ae; Ne++) {
          const fe = de + Ne;
          fe >= 1 && fe <= oe && ne.add(fe);
        }
      return ne;
    }, [oe, Fe, i, a, se, l]), Jt = !n || !!B || !!ge, Y = n && (B || ge) || s;
    return /* @__PURE__ */ $(
      "section",
      {
        ref: Re,
        className: `reader-panel ${mt}${a ? "" : " is-hidden"}`,
        [Le]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": a ? "true" : "false",
        "data-live-translation-status": (x == null ? void 0 : x.jobStatus) || void 0,
        "aria-hidden": a ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          R ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: R }) : null,
          P ? /* @__PURE__ */ $("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: P })
          ] }) : null,
          Jt && !L ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: Y }) : null,
          L ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          Q && !B ? /* @__PURE__ */ h(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${F}px` },
              children: /* @__PURE__ */ h(
                Kd,
                {
                  file: Q,
                  loading: null,
                  error: null,
                  options: O,
                  onLoadSuccess: Qe,
                  onLoadError: pt,
                  className: "reader-react-pdf-document",
                  children: Fe.map((H) => {
                    if (we.has(H))
                      return /* @__PURE__ */ h(
                        Ay,
                        {
                          pane: t,
                          pageNumber: H,
                          width: F,
                          devicePixelRatio: j,
                          active: ue.has(H),
                          textLayer: !rt || ce.has(H),
                          syncedMinHeight: (u == null ? void 0 : u.get(H)) || 0,
                          onMetrics: d,
                          cachedAspect: X.get(H),
                          onAspectChange: Ee,
                          sentinelRef: Ze(H),
                          regionHighlight: (Ve == null ? void 0 : Ve.box.page) === H ? Ve : null,
                          regionTargets: Xe.get(H),
                          hoveredRegionId: S && et.has(H) ? S : null,
                          onHoverRegion: T,
                          liveTranslationLayout: x == null ? void 0 : x.layoutByPage.get(H - 1),
                          liveTranslationPage: x == null ? void 0 : x.pagesByPage.get(H - 1),
                          showLiveTranslation: N,
                          liveTranslationMissing: wp(x, H - 1)
                        },
                        `${t}-${H}`
                      );
                    const ae = X.get(H) ?? ql, de = Math.max(120, Math.floor(F * ae)), Ne = Math.max(de, Math.ceil((u == null ? void 0 : u.get(H)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: Ze(H),
                        [_e]: H,
                        [Le]: t,
                        [Wr]: de,
                        className: `${Ia} is-placeholder`,
                        style: {
                          width: F,
                          height: Ne,
                          minHeight: Ne
                        },
                        children: /* @__PURE__ */ h(
                          "div",
                          {
                            className: Ar,
                            style: { width: F, height: de },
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
), ei = mn(Dy), By = 2e3, Fy = 6, zy = 500, ti = "reader-react-resizing";
function Hy(e, t) {
  const n = I(null), r = I(null);
  Ie(() => {
    const o = n.current;
    if (n.current = t, !e || o === null || t === null || Math.abs(o - t) < 1) return;
    const a = r.current;
    a == null || a.stop();
    let s = a ? { pane: a.pane, progress: a.progress, started: a.started } : null;
    if (!s) {
      const g = Uy(e), S = sn(e, g);
      if (!S) return;
      s = { pane: g, progress: S, started: performance.now() };
    }
    const { pane: i, progress: c, started: l } = s;
    let u = 0, d = null, f = e.scrollHeight, m = f, w = 0, b = l;
    const p = /* @__PURE__ */ new WeakMap(), k = typeof ResizeObserver > "u" ? null : new ResizeObserver((g) => {
      let S = !1;
      for (const T of g) {
        const x = Math.round(T.contentRect.height);
        p.has(T.target) && p.get(T.target) !== x && (S = !0), p.set(T.target, x);
      }
      S && Bt(e, c, "auto", i);
    }), y = () => {
      var g;
      d && clearTimeout(d), cancelAnimationFrame(u), k == null || k.disconnect(), e.classList.remove(ti);
      for (const S of ni) e.removeEventListener(S, y);
      ((g = r.current) == null ? void 0 : g.stop) === y && (r.current = null);
    }, v = () => {
      Bt(e, c, "auto", i);
      const g = e.scrollHeight;
      w = g === m ? w + 1 : 0, m = g;
      const S = performance.now() - b;
      w >= Fy && (g !== f || S > zy) || S > By ? y() : u = requestAnimationFrame(v);
    };
    for (const g of ni) e.addEventListener(g, y, { passive: !0 });
    for (const g of Array.from(e.children)) k == null || k.observe(g);
    e.classList.add(ti), r.current = { ...s, stop: y }, d = setTimeout(() => {
      d = null, b = performance.now(), f = e.scrollHeight, m = f, w = 0, u = requestAnimationFrame(v);
    }, gl);
  }, [e, t]), D(() => () => {
    var o;
    return (o = r.current) == null ? void 0 : o.stop();
  }, []);
}
function Uy(e) {
  for (const t of Array.from(e.querySelectorAll(`[${_e}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Le) || null;
  }
  return null;
}
const ni = ["wheel", "touchstart", "keydown", "pointerdown"], jy = 3;
function Kl(e, t) {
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
      if (Math.hypot(l, u) < jy) return;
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
function Wy(e) {
  D(() => {
    if (e)
      return Kl(e, (t) => {
        var a;
        const n = ((a = t.closest) == null ? void 0 : a.call(t, `.${mt}`)) ?? null, r = { top: e.scrollTop, left: (n == null ? void 0 : n.scrollLeft) ?? 0 }, o = t.closest("[data-ink-active]");
        return {
          cursor: o ? getComputedStyle(o).cursor : "grabbing",
          move: (s, i) => {
            e.scrollTop = r.top - i, n && (n.scrollLeft = r.left - s);
          }
        };
      });
  }, [e]);
}
function qy(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function Ky(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(mt)) && ((n = e.hasAttribute) != null && n.call(e, Le)));
}
function Vy(e, t) {
  D(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const a = o.target;
      if (!Ky(a) || a.classList.contains("is-hidden")) return;
      if (n.has(a)) {
        n.delete(a);
        return;
      }
      const s = Array.from(e.querySelectorAll(`.${mt}[${Le}]`));
      for (const i of s) {
        if (i === a || i.classList.contains("is-hidden")) continue;
        const c = qy(a, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function Xy(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: a } = e, s = o - r;
  if (!(t > 0) || !(r > 0) || s <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, a / s));
  return { size: i, offset: c * l };
}
function Yy(e, t, n, r) {
  const o = t - n, a = e.scrollWidth - e.width;
  return o <= 0 || a <= 0 ? 0 : r * a / o;
}
const ri = 12;
function Fa(e) {
  return Array.from(e.querySelectorAll(`.${mt}[${Le}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function Jy(e) {
  const t = e.getBoundingClientRect();
  return Fa(e).map((n) => {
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
function Gy(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function Zy(e, t) {
  return e ? Fa(e).find((n) => n.getAttribute(Le) === t) ?? null : null;
}
function Qy({ shellEl: e }) {
  const [t, n] = A([]), r = I(0), o = _(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const s = Jy(e);
      n((i) => Gy(i, s) ? i : s);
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
        for (const d of Fa(e))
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
  return a.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: a.map((s) => /* @__PURE__ */ h(eb, { metrics: s, shellEl: e }, s.pane)) }) : null;
}
function eb({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - ri * 2), r = Xy(e, n), o = I(null);
  if (!r) return null;
  const a = (f) => {
    const m = Zy(t, e.pane);
    m && (m.scrollLeft = f);
  }, s = (f) => {
    var m, w;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (w = (m = f.currentTarget).setPointerCapture) == null || w.call(m, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const m = o.current;
    !m || m.pointerId !== f.pointerId || a(m.startScroll + Yy(e, n, r.size, f.clientX - m.startX));
  }, c = (f) => {
    var m, w, b;
    ((m = o.current) == null ? void 0 : m.pointerId) === f.pointerId && (o.current = null, (b = (w = f.currentTarget).releasePointerCapture) == null || b.call(w, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const m = f.currentTarget.getBoundingClientRect(), w = f.clientX - m.left, b = e.width * 0.8;
    a(e.scrollLeft + (w < r.offset ? -b : b));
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
      style: { left: e.left + ri, width: n },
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
function Vl(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function tb(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function nb({ compare: e, onDone: t }) {
  return /* @__PURE__ */ $("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ h("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ h("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var s;
      const r = n.versionId === e.readingVersionId, o = ((s = e.compared) == null ? void 0 : s.versionId) === n.versionId, a = e.loading === n.versionId;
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: Vl(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(Hn, { ...Me, "aria-hidden": !0 }) : null,
            a ? /* @__PURE__ */ h(pf, { ...Me, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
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
            /* @__PURE__ */ h(Hn, { ...Me, "aria-hidden": !0 }),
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
            /* @__PURE__ */ h(ht, { ...Me, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function oi({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = tb(t), a = [e === "compare" ? "对比" : "正在读", r, Vl(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ $("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: a })
  ] });
}
function rb({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = A({ source: null, translated: null });
  return Ie(() => {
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
  }, [e]), /* @__PURE__ */ $("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(oi, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(oi, { role: "reading", ...n }) }) : null
  ] });
}
const ob = () => () => {
}, ai = () => null;
function ab({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: a = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function sb(e, t, n = e * 2, r = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r, n) : e * 2 : e;
}
function ib(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function cb(e) {
  const t = Ge(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    liveTranslation: a,
    paneComposition: s
  } = e, i = (s == null ? void 0 : s.visibleMode) ?? e.mode ?? "compare", c = (s == null ? void 0 : s.compareMode) ?? e.compareMode ?? i === "compare", l = (s == null ? void 0 : s.showSource) ?? e.showSource ?? !0, u = (s == null ? void 0 : s.showTranslated) ?? e.showTranslated ?? (i === "compare" || i === "translated"), d = (s == null ? void 0 : s.overlayOnSource) ?? e.overlayOnSource ?? !1, f = e.bindShell ?? (t == null ? void 0 : t.bindShell), m = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, w = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? nr, b = c ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", p = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, k = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), y = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, v = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, g = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, S = (t == null ? void 0 : t.compareVersion) ?? null, T = (S == null ? void 0 : S.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", x = (t == null ? void 0 : t.translatedLayout) ?? null, N = x ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", P = S ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, R = x ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, E = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), M = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), L = t == null ? void 0 : t.onPdfOutline, B = t == null ? void 0 : t.onPdfDocument, C = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), z = e.regions ?? (t == null ? void 0 : t.regions) ?? [], K = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), V = (t == null ? void 0 : t.regionHover) ?? null, [Q, Z] = A(null), oe = Kt(
    V ? V.subscribe : ob,
    V ? () => V.get().itemId : ai,
    V ? () => V.get().itemId : ai
  ), ee = V ? oe : Q, ve = _((q) => {
    V ? V.set(q, "pdf") : Z(q);
  }, [V]), ge = ab({
    mode: i,
    compareMode: c,
    showSource: l,
    showTranslated: u,
    markdownSplit: n,
    overlayOnSource: d
  }), ie = Number.isFinite(p) && p > 0 ? sb(
    p,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !ge.compareMode && b === "off",
    typeof document > "u" ? p * 2 : document.documentElement.clientWidth,
    o
  ) : null;
  Hy(m, ie), Vy(m, ge.compareMode), Wy(m);
  const [Re, he] = A({}), me = _((q, j) => {
    he((O) => ({ ...O, [q]: j }));
  }, []), Se = [ge.showSource && Re.source, ge.showTranslated && Re.translated].filter((q) => !!q);
  return /* @__PURE__ */ $(Ae, { children: [
    /* @__PURE__ */ $(
      "div",
      {
        ref: f,
        className: ul,
        "data-reader-region-count": z.length,
        "data-reader-structured-region-count": z.filter(Fr).length,
        "data-reader-metadata-ready": K ? "true" : "false",
        children: [
          /* @__PURE__ */ $(
            "main",
            {
              className: `${Pa} reader-mode-${ge.mode}`,
              "data-reader-mode": ge.compareMode ? i : n ? "markdown-split" : r ? "assistant-split" : i,
              children: [
                y ? /* @__PURE__ */ h(
                  ei,
                  {
                    pane: "source",
                    url: T,
                    preloadedFile: P,
                    userZoom: w,
                    visible: ge.showSource,
                    scrollRoot: m,
                    pageWidthOverride: ie,
                    spread: b,
                    rowHeights: ge.compareMode ? k : void 0,
                    onMetrics: E,
                    emptyLabel: g ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: M,
                    onOutline: S ? void 0 : L,
                    onDocument: S ? void 0 : B,
                    onMissingPart: me,
                    activeRegion: C,
                    regions: (S == null ? void 0 : S.regions) ?? z,
                    readerMetadata: K,
                    hoveredRegionId: ee,
                    onHoverRegion: ve,
                    liveTranslation: d ? a : void 0,
                    showLiveTranslation: d,
                    liveTranslationPendingLabel: d ? ib(a) : "",
                    paneAction: d && ge.showTranslated ? /* @__PURE__ */ $(Ae, { children: [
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
                v ? /* @__PURE__ */ h(
                  ei,
                  {
                    pane: "translated",
                    url: N,
                    preloadedFile: R,
                    userZoom: w,
                    visible: ge.showTranslated,
                    scrollRoot: m,
                    pageWidthOverride: ie,
                    spread: b,
                    rowHeights: ge.compareMode ? k : void 0,
                    onMetrics: E,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: M,
                    onOutline: x ? void 0 : L,
                    onDocument: x ? void 0 : B,
                    onMissingPart: me,
                    activeRegion: C,
                    regions: z,
                    readerMetadata: K,
                    hoveredRegionId: ee,
                    onHoverRegion: ve,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  x ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ h(Qy, { shellEl: m }),
          S ? /* @__PURE__ */ h(rb, { shellEl: m, left: S.left, right: S.right }) : null
        ]
      }
    ),
    Se.length ? /* @__PURE__ */ $("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ h("span", { children: Se.every((q) => q.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ h(J, { variant: "ghost", size: "sm", onClick: () => Se.forEach((q) => q.retry()), children: "重试" })
    ] }) : null
  ] });
}
const lb = 72, lr = 1500, ub = 2e3, db = 1200;
function fb(e, t) {
  return e - t < lb;
}
function hb(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function mb(e, t) {
  const [n, r] = A(!0), o = I(null), a = I(!1), s = I(!1), i = _(() => {
    o.current !== null && (window.clearTimeout(o.current), o.current = null);
  }, []), c = _((u) => {
    i(), o.current = window.setTimeout(() => {
      o.current = null, s.current || r(!1);
    }, u);
  }, [i]);
  D(() => {
    var g;
    const u = (g = e.current) == null ? void 0 : g.parentElement;
    if (!u) return;
    let d = u.getBoundingClientRect().top;
    const f = () => {
      d = u.getBoundingClientRect().top;
    }, m = (S) => {
      S.pointerType !== "touch" && (fb(S.clientY, d) ? a.current || (a.current = !0, i(), r(!0)) : a.current && (a.current = !1, c(lr)));
    }, w = () => {
      a.current && (a.current = !1, c(lr));
    }, b = (S) => {
      s.current = S.target instanceof Element && hb(S.target), s.current && (i(), r(!0));
    }, p = (S) => {
      var N;
      const T = S.relatedTarget;
      if (T instanceof Node && ((N = e.current) != null && N.contains(T))) return;
      const x = s.current;
      s.current = !1, x && !a.current && c(lr);
    }, k = () => {
      a.current || (r(!0), c(lr));
    }, y = () => {
      s.current = !1;
    }, v = e.current;
    return c(ub), v == null || v.addEventListener("focusin", b), v == null || v.addEventListener("focusout", p), v == null || v.addEventListener("pointerdown", y), u.addEventListener("scroll", k, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", m, { passive: !0 }), u.addEventListener("pointerleave", w), window.addEventListener("resize", f), () => {
      i(), v == null || v.removeEventListener("focusin", b), v == null || v.removeEventListener("focusout", p), v == null || v.removeEventListener("pointerdown", y), u.removeEventListener("scroll", k, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", m), u.removeEventListener("pointerleave", w), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = I(t);
  return D(() => {
    l.current !== t && (l.current = t, !a.current && (r(!0), c(db)));
  }, [t, c]), n;
}
const pb = [
  { id: "source", label: "原文", Icon: Bc },
  { id: "compare", label: "对照", Icon: Fc },
  { id: "translated", label: "译文", Icon: zc }
];
function gb(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function yb(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function bb({ mode: e, documentReady: t, sourceViewOnly: n = !1, liveTranslation: r = null, onModeChange: o, study: a = null }) {
  const s = !!(a != null && a.on) && e === "translated", i = pb.map(({ id: c, label: l, Icon: u }) => {
    const d = yb({ id: c, documentReady: t, sourceViewOnly: n, liveTranslationAvailable: !!r });
    return {
      key: c,
      label: l,
      Icon: u,
      active: e === c && !(c === "translated" && s),
      disabled: d,
      title: d ? `${l} 需要文档任务` : l,
      pick: () => {
        c === "translated" && (a == null || a.choose(!1)), o(c);
      }
    };
  });
  return a && i.push({
    key: "study",
    label: "学习版",
    Icon: gf,
    active: s,
    disabled: a.busy,
    title: a.error || (a.busy ? "正在换过去…" : "学习版：译文里夹着英文词，点词看意思"),
    pick: () => {
      a.choose(!0), o("translated");
    }
  }), i;
}
function wb({ liveTranslation: e = null, completion: t = null }) {
  if (e) {
    const n = gb(e.state);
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
            /* @__PURE__ */ h(yf, { ...Te, "aria-hidden": !0 }),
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
            /* @__PURE__ */ h(bf, { ...Te, "aria-hidden": !0 }),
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
        /* @__PURE__ */ h(wf, { ...Te, "aria-hidden": !0 }),
        /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
      ]
    }
  ) }) : null;
}
function vb(e) {
  const t = Ge(), {
    mode: n,
    liveTranslation: r = null,
    completion: o = null
  } = e, a = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, s = I(null), i = mb(s, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ $("header", { className: "reader-workspace-bar", ref: s, "data-revealed": i ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ $("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: bb({ ...e, sourceViewOnly: a }).map(({ key: c, label: l, Icon: u, active: d, disabled: f, title: m, pick: w }) => /* @__PURE__ */ $(Br, { children: [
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
              onClick: w,
              children: /* @__PURE__ */ h(u, { ...Te, "aria-hidden": !0 })
            }
          ),
          c === "compare" ? e.compareExtra : null
        ] }, c)) }),
        /* @__PURE__ */ h(wb, { liveTranslation: r, completion: o })
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
function kb({ children: e }) {
  const [t, n] = A(!1), r = I(null), o = () => n(!1);
  return D(() => {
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
  }, [t]), /* @__PURE__ */ $("div", { className: "reader-bar-more", ref: r, children: [
    /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "更多", title: "更多", "aria-expanded": t, "aria-pressed": t, onClick: () => n((a) => !a), children: /* @__PURE__ */ h(Hc, { ...Te, "aria-hidden": !0 }) }),
    t ? /* @__PURE__ */ h("div", { className: "reader-bar-more-panel reader-floating-surface", role: "group", "aria-label": "更多", children: e(o) }) : null
  ] });
}
function $t({ name: e, note: t, children: n, className: r, ...o }) {
  return e ? /* @__PURE__ */ $(J, { className: `${r ?? ""} reader-bar-more-row`, ...o, children: [
    n,
    /* @__PURE__ */ $("span", { className: "reader-bar-more-text", children: [
      /* @__PURE__ */ h("span", { children: e }),
      t ? /* @__PURE__ */ h("small", { children: t }) : null
    ] })
  ] }) : /* @__PURE__ */ h(J, { className: r, ...o, children: n });
}
const Xl = [];
function Sb() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = Xl;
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
function si(e, t) {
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
function Tb(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Eb(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function xb(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Mb(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n, r) => t.flatMap(({ id: o, marks: a }) => {
    try {
      return [...a(n, r)];
    } catch (s) {
      return console.error(`[reader] 扩展 ${o} 的文字层标记出错`, s), [];
    }
  }) : null;
}
function Rb(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Pb(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function Ib(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Yr = qt(null), Yl = qt(null);
function Ab({ api: e, store: t, children: n }) {
  const r = W(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(Yr.Provider, { value: r, children: n });
}
function He() {
  const e = St(Yr);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const Nb = () => () => {
}, ii = () => Xl;
function _b(e) {
  return Kt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function or() {
  var t;
  const e = (t = St(Yr)) == null ? void 0 : t.store;
  return Kt((e == null ? void 0 : e.subscribe) ?? Nb, (e == null ? void 0 : e.getSnapshot) ?? ii, (e == null ? void 0 : e.getSnapshot) ?? ii);
}
function st(e) {
  var a;
  const t = (a = St(Yr)) == null ? void 0 : a.store, n = St(Yl);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  D(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), D(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class Lb extends Wd {
  constructor() {
    super(...arguments);
    lt(this, "state", { failed: !1 });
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
const $b = mn(function({ extensions: t }) {
  return /* @__PURE__ */ h(Ae, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(Lb, { id: n, children: /* @__PURE__ */ h(Cb, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function Cb({ id: e, title: t, children: n }) {
  const r = W(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(Yl.Provider, { value: r, children: n });
}
let ur = null;
function Ob() {
  return ur || (ur = import("marked").catch((e) => {
    throw ur = null, e;
  })), ur;
}
function Db(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function Bb(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, Db(o.content), o.content.querySelectorAll("img[src]").forEach((a) => {
    var c;
    const s = a.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, s)) || s;
    a.setAttribute("data-reader-md-src", i), a.setAttribute("loading", "lazy"), a.setAttribute("decoding", "async"), a.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function Jl(e, t, { inline: n = !1 } = {}) {
  D(() => {
    const r = e.current;
    if (!r) return;
    let o = !0;
    return r.textContent = t, (async () => {
      try {
        const { marked: a } = await Ob(), { text: s, slots: i } = Jc(t, { bareLatex: !0 }), c = String(n ? a.parseInline(s, { async: !1 }) : a.parse(s, { async: !1 })), l = i.length ? await Gc(c, i) : c;
        o && Bb(r, l, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e, t, n]);
}
const It = "draft";
function dr(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function za(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Fb({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = A([]), [a, s] = A(null), [i, c] = A(null), [l, u] = A(""), [d, f] = A({ status: "loading", message: "" }), [m, w] = A(0), b = _(() => w((E) => E + 1), []), p = I(t);
  p.current = t;
  const k = I(r);
  k.current = r, D(() => {
    if (o([]), s(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let E = !0;
    return e.list(t).then(
      (M) => {
        E && (o(dr(M)), f({ status: "ready", message: "" }));
      },
      (M) => {
        if (!E) return;
        const L = M instanceof Error ? M.message : String(M);
        u(L), f({ status: "failed", message: L });
      }
    ), () => {
      E = !1;
    };
  }, [e, t, n, m]);
  const y = (E) => {
    throw u(E instanceof Error ? E.message : String(E)), E;
  }, v = _(async (E, M, L, B = !1) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const C = await e.create({ documentId: t, anchor: E, body: M, ...L ? { source: L } : {}, ...B ? { important: B } : {} }).catch(y);
    return p.current === t && o((z) => dr([...z.filter((K) => K.id !== C.id), C])), C;
  }, [e, t]), g = _(async (E, M) => {
    if (!e) return null;
    u("");
    const L = await e.update(t, E, { body: M }).catch(y);
    return p.current === t && o((B) => dr(B.map((C) => C.id === L.id ? L : C))), L;
  }, [e, t]), S = _(async (E, M) => {
    if (e) {
      if (E === It) {
        if (!i) return;
        const L = await v(i, M);
        c(null), s({ id: L.id, editing: !1 });
        return;
      }
      await g(E, M), s({ id: E, editing: !1 });
    }
  }, [e, i, v, g]), T = _(async (E) => {
    if (E === It) {
      c(null), s(null);
      return;
    }
    e && (u(""), await e.remove(t, E).catch(y), o((M) => M.filter((L) => L.id !== E)), s((M) => (M == null ? void 0 : M.id) === E ? null : M));
  }, [e, t]), x = _(async (E, M) => {
    const L = k.current.find((C) => C.id === E);
    if (!e || !L) return;
    const B = (C) => o((z) => dr(z.map((K) => K.id === E ? { ...K, anchor: C } : K)));
    u(""), B(M);
    try {
      await e.update(t, E, { anchor: M });
    } catch (C) {
      if (p.current !== t) return;
      B(L.anchor), u(`便签没挪成：${C instanceof Error ? C.message : String(C)}`);
    }
  }, [e, t]), N = _(async (E, M) => {
    if (!e) return;
    const L = (B) => o((C) => C.map((z) => z.id === E ? { ...z, important: B } : z));
    L(M);
    try {
      await e.update(t, E, { important: M });
    } catch (B) {
      throw L(!M), B;
    }
  }, [e, t]), P = _((E) => {
    c(E), s({ id: It, editing: !0 });
  }, []), R = _(() => {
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
      create: v,
      save: S,
      updateBody: g,
      move: x,
      setImportant: N,
      remove: T,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: T,
      startDraft: P,
      close: R
    }),
    [e, r, a, i, l, d, b, v, S, g, x, N, T, P, R]
  );
}
const zb = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function Hb(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(zb, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function Ha({ body: e, onCite: t }) {
  const n = I(null);
  return Jl(n, W(() => Hb(e), [e])), /* @__PURE__ */ h(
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
function Vo({ note: e, anchor: t, editing: n, notes: r, important: o, onBack: a, onCite: s }) {
  const i = (e == null ? void 0 : e.id) ?? It, [c, l] = A((e == null ? void 0 : e.body) ?? ""), [u, d] = A(!1);
  D(() => l((e == null ? void 0 : e.body) ?? ""), [e == null ? void 0 : e.body, n]);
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
      "aria-label": e ? `笔记：${za(e.body)}` : "记一笔",
      onPointerDown: (m) => m.stopPropagation(),
      onKeyDown: (m) => {
        m.key === "Escape" && (m.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ $("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(Uc, { ...Me, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(J, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(ht, { ...Me, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ $("form", { className: "reader-note-edit", onSubmit: (m) => {
          m.preventDefault(), c.trim() && f(() => r.save(i, c.trim()));
        }, children: [
          /* @__PURE__ */ h(
            er,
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
        ] }) : e ? /* @__PURE__ */ $(Ae, { children: [
          /* @__PURE__ */ h(Ha, { body: e.body, onCite: s }),
          /* @__PURE__ */ $("div", { className: "reader-note-actions", children: [
            e.source && a ? /* @__PURE__ */ $(J, { variant: "ghost", size: "sm", onClick: () => a(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(Ta, { ...Me, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            o ? /* @__PURE__ */ h(J, { className: "reader-note-icon", "aria-pressed": o.on, "aria-label": o.on ? "取消重点" : "标为重点", title: o.on ? "取消重点" : "标为重点", onClick: o.toggle, children: o.on ? /* @__PURE__ */ h(Zn, { ...Me, "aria-hidden": !0 }) : /* @__PURE__ */ h(Hr, { ...Me, "aria-hidden": !0 }) }) : null,
            /* @__PURE__ */ h(J, { className: "reader-note-icon", disabled: u, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void f(() => r.remove(e.id)), children: /* @__PURE__ */ h(Ur, { ...Me, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(J, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(Dc, { ...Me, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
async function Ub(e, t, n) {
  var i, c, l;
  if (n.threadId) {
    const u = await ((i = e.threads) == null ? void 0 : i.get(t, n.threadId));
    return ((l = (c = u == null ? void 0 : u.messages) == null ? void 0 : c.find(({ role: d }) => d === "assistant")) == null ? void 0 : l.text) ?? "";
  }
  if (!n.stored || !e.conversations) return "";
  const { conversationId: r, seq: o } = n.stored, { messages: a } = await e.conversations.messages(r, { beforeSeq: o + 3, limit: 3 }), s = a.filter((u) => u.seq > o).sort((u, d) => u.seq - d.seq)[0];
  return (s == null ? void 0 : s.role) === "assistant" ? s.text : "";
}
const Gl = ({ title: e, anchor: t }) => (e || t.selection || t.sourceText || `第 ${t.page} 页`).replace(/\s+/g, " ").trim(), ho = /* @__PURE__ */ new Map();
function jb({ mark: e, port: t, documentId: n, onOpen: r, onCite: o }) {
  const a = `${n}:${e.messageId ?? e.threadId ?? e.key}`, [s, i] = A(() => ho.get(a) ?? null), [c, l] = A("");
  D(() => {
    if (ho.has(a)) return;
    let d = !0;
    return Ub(t, n, e).then(
      (f) => {
        f && ho.set(a, f), d && i(f);
      },
      (f) => {
        d && l(f instanceof Error ? f.message : String(f));
      }
    ), () => {
      d = !1;
    };
  }, [a]);
  const u = e.anchor.selection.trim();
  return /* @__PURE__ */ $(Ae, { children: [
    u ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: u }) : null,
    /* @__PURE__ */ h("p", { className: "reader-margin-question", children: Gl(e) }),
    s ? /* @__PURE__ */ h("div", { className: "reader-margin-answer", children: /* @__PURE__ */ h(Ha, { body: s, onCite: o ?? void 0 }) }) : null,
    c || s !== null && !s ? /* @__PURE__ */ h("p", { className: "reader-margin-quiet", children: c ? `回答没读出来：${c}` : "这一问没有留下回答" }) : null,
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(J, { className: "reader-margin-word", title: "打开提问窗，滚到这一问", onClick: r, children: "接着问" }) })
  ] });
}
function Wb({ marks: e, pointOf: t, port: n, documentId: r, open: o, setOpen: a, onMark: s, onCite: i }) {
  return e.map((c) => {
    var p;
    const { page: l, pane: u, itemId: d, point: f } = c.anchor, m = `ask:${c.messageId ?? c.threadId ?? c.key}`, w = Gl(c), b = () => {
      a(null), s(c);
    };
    return {
      key: m,
      kind: "ask",
      page: l,
      pane: u,
      y: ((p = f ?? t(d, u, l)) == null ? void 0 : p.y) ?? 0,
      title: w,
      label: `问过：${w.slice(0, 80)}`,
      open: o === m,
      toggle: (k) => a(k ? m : null),
      body: () => /* @__PURE__ */ h(jb, { mark: c, port: n, documentId: r, onOpen: b, onCite: i }),
      away: b
    };
  });
}
const Zl = 34, _r = 222, Ql = 372, eu = 60, qb = 10, $n = { from: 44, least: 96, most: 150 }, Xo = $n.from + $n.least, Kb = 600, Yo = (e) => e === "wide" || e === "split";
function Vb(e, t) {
  const n = Math.floor(e) - $n.from, r = t ? e - eu >= _r ? Math.min(Ql, Math.max(_r, Math.floor(e) - Xo)) : Zl : 0;
  return n - r >= $n.least ? Math.min($n.most, n - r) : 0;
}
function xr(e, t = "right", n = !1) {
  const r = n && t === "right" && Math.floor(e) - Xo >= _r ? Xo : eu, o = Math.min(Ql, Math.floor(e) - r);
  return o >= _r ? { room: "wide", side: t, width: o } : Math.floor(e) - qb >= Zl ? { room: "slim", side: t, width: 0 } : { room: "none", side: "right", width: 0 };
}
function tu(e, t = !1) {
  const n = e == null ? void 0 : e.closest(`.${mt}`);
  if (!e || !n) return xr(0);
  const r = e.closest(".reader-stage");
  if (r && r.clientWidth > 0 && r.clientWidth <= Kb && !e.closest("[data-reader-spread]")) return { room: "split", side: "right", width: 0 };
  const o = e.getBoundingClientRect(), a = n.getBoundingClientRect();
  return !!e.closest("[data-reader-spread]") && o.left + o.width / 2 < a.left + a.width / 2 ? xr(o.left - a.left, "left") : xr(a.right - o.right, "right", t);
}
function ci(e, t = null) {
  const n = /* @__PURE__ */ new Map(), r = (s, i) => {
    let c = i;
    for (const { key: l, at: u, height: d } of s) {
      const f = Math.max(u, c);
      n.set(l, f), c = f + d;
    }
    return c;
  }, o = e.findIndex(({ key: s }) => s === t);
  if (o < 0)
    return r(e, 0), n;
  let a = e[o].at;
  for (const { key: s, at: i, height: c } of e.slice(0, o).reverse())
    a = Math.min(i, a - c), n.set(s, a);
  return a < 0 ? r(e, 0) : r(e.slice(o), e[o].at), n;
}
function Xb(e, { at: t, gap: n, open: r }) {
  const o = /* @__PURE__ */ new Map(), a = e.findIndex((l, u) => u > r && l.at + l.height / 2 >= t), s = a < 0 ? e.length : a;
  let i = t;
  for (const { key: l, at: u, height: d } of e.slice(0, s).reverse())
    i = Math.min(u, i - d), o.set(l, i);
  let c = t;
  for (const { key: l, at: u, height: d } of e.slice(s)) {
    const f = Math.max(u, c);
    o.set(l, f + n), c = f + d;
  }
  return o;
}
function Yb(e, t, n) {
  if (t.reduce((s, { height: i }) => s + i, 0) > n) return e;
  const o = new Map(e);
  let a = n;
  for (let s = t.length - 1; s >= 0; s -= 1) {
    const { key: i, height: c } = t[s], l = Math.min(o.get(i) ?? 0, a - c);
    o.set(i, l), a = l;
  }
  return o;
}
function Jb(e, t, { start: n, lane: r, end: o }) {
  const [a, s] = [Math.round(e) + 0.5, Math.round(t) + 0.5];
  return Math.abs(a - s) < 3 ? `M${n} ${s}H${o}` : `M${n} ${a}H${r}V${s}H${o}`;
}
const Gb = "retainpdf:reader:favorites:v1:", Zb = 500, Ua = 2e3;
function ja() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function nu(e) {
  const t = `${e || ""}`.trim();
  return t ? `${Gb}${t}` : "";
}
function Qb(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, Ua), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function Cn(e, t = ja()) {
  const n = nu(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), a = [];
    for (const s of Array.isArray(r) ? r : []) {
      const i = Qb(s);
      i && !o.has(i.id) && (o.add(i.id), a.push(i));
    }
    return a;
  } catch {
    return [];
  }
}
const Jo = /* @__PURE__ */ new Set();
function ew(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Jo.add(n), () => {
    Jo.delete(n);
  };
}
function ru(e, t, n) {
  const r = nu(e), o = t.slice(0, Zb);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...Jo]) a(e);
  return o;
}
function tw(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, Ua);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function nw(e, t, { storage: n = ja(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = ow } = {}) {
  const a = Cn(e, n), s = `${t.text || ""}`.trim().slice(0, Ua), i = Math.floor(Number(t.page));
  return !s || !Number.isFinite(i) || i < 1 || tw(a, s, i) ? a : ru(e, [{ id: o(), text: s, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...a], n);
}
function rw(e, t, n = ja()) {
  return ru(e, Cn(e, n).filter((r) => r.id !== t), n);
}
function ow() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function aw(e) {
  const [t, n] = A(() => Cn(e));
  D(() => (n(Cn(e)), ew(e, () => n(Cn(e)))), [e]);
  const r = _(
    (a) => n(nw(e, a)),
    [e]
  ), o = _((a) => n(rw(e, a)), [e]);
  return { favorites: t, add: r, remove: o };
}
const Mn = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function sw(e, t) {
  const [n, r] = A([]), [o, a] = A(""), [s, i] = A({ status: "loading", message: "" }), [c, l] = A(0), u = _(() => l((b) => b + 1), []), d = I(0);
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
        const k = (p == null ? void 0 : p.status) === 404;
        i(k ? { status: "ready", message: "" } : { status: "failed", message: Mn(p) }), k || a(`高亮没读出来：${Mn(p)}`);
      }
    ), () => {
      b = !0;
    };
  }, [e, t, c]), D(() => {
    if (!o) return;
    const b = setTimeout(() => a(""), 4e3);
    return () => clearTimeout(b);
  }, [o]);
  const f = _(async (b) => {
    if (!e || !t) return null;
    d.current += 1;
    const p = { ...b, important: b.important ?? !1, id: `pending-${d.current}`, createdAt: "" };
    r((k) => [...k, p]);
    try {
      const k = await e.create(t, b);
      return r((y) => y.map((v) => v.id === p.id ? k : v)), k;
    } catch (k) {
      return r((y) => y.filter((v) => v.id !== p.id)), a(Mn(k)), null;
    }
  }, [e, t]), m = _(async (b, p) => {
    if (!e || !t || b.startsWith("pending-")) return !1;
    const k = (y) => r((v) => v.map((g) => g.id === b ? { ...g, important: y } : g));
    k(p);
    try {
      return await e.update(t, b, { important: p }), !0;
    } catch (y) {
      return k(!p), a(Mn(y)), !1;
    }
  }, [e, t]), w = _(async (b) => {
    if (!e || !t || b.startsWith("pending-")) return !1;
    let p;
    r((k) => (p = k.find((y) => y.id === b), k.filter((y) => y.id !== b)));
    try {
      return await e.remove(t, b), !0;
    } catch (k) {
      return (k == null ? void 0 : k.missing) === "highlight" ? !0 : (p && r((y) => [...y, p]), a(Mn(k)), !1);
    }
  }, [e, t]);
  return W(() => ({ highlights: n, add: f, setImportant: m, remove: w, error: o, load: s, reload: u }), [n, f, m, w, o, s, u]);
}
const On = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function ou(e, t) {
  const n = On(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === On(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function au(e) {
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
function iw({ highlights: e, notes: t, favorites: n = [] }) {
  var s;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && ou(u, i)) ?? null;
    return c && r.add(c.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((l = i.rects[0]) == null ? void 0 : l.y) ?? 0,
      quote: On(i.text),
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
      y: ((s = i.anchor.point) == null ? void 0 : s.y) ?? 0,
      quote: On(i.anchor.selectedText),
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
      quote: On(i.text),
      body: "",
      important: !1,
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
function cw(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const a = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((s) => a.includes(s));
  });
}
function lw(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function uw(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function tP(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of lw(e)) {
    n.push(`## 第 ${r} 页`);
    for (const a of o) n.push(uw(a));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const nP = "page", dw = "retainpdf:reader:annotation-draft:v1:", li = /* @__PURE__ */ new Map();
function fw(e) {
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
function hw(e) {
  const t = li.get(e);
  if (t) return t;
  const n = `${dw}${e}:`, r = e ? fw(n) : /* @__PURE__ */ new Map(), o = {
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
  return li.set(e, o), o;
}
const mo = (e, t) => e.trim() === t.trim();
function mw({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: a, updateBody: s, removeNote: i }) {
  const [c, l] = A({}), [u, d] = A({}), f = hw(e), m = I({ documentId: e, annotations: n, notesLoad: r });
  m.current = { documentId: e, annotations: n, notesLoad: r };
  const w = I(/* @__PURE__ */ new Map()), b = I(/* @__PURE__ */ new Map()), p = I(/* @__PURE__ */ new Map()), k = I(/* @__PURE__ */ new Set()), y = _((T) => {
    const { key: x } = T, N = () => b.current.has(x) ? b.current.get(x) : (m.current.annotations.find((M) => M.key === x) ?? T).note, P = async () => {
      const M = f.get(x);
      if (!M || k.current.has(x)) return;
      const L = N(), B = (L == null ? void 0 : L.body) ?? "";
      let C = M.text.trim(), z = !1;
      if (!(mo(C, M.base) && !p.current.has(x)) && !mo(C, B)) {
        if (B.trim() && !mo(B, M.base) && B.trim() !== p.current.get(x) && (C = C ? `${B.trim()}

${C}` : B.trim(), z = !0), L)
          C ? b.current.set(x, await s(L.id, C)) : T.highlight && (await i(L), b.current.set(x, null));
        else if (C && T.highlight) {
          const { status: Q } = m.current.notesLoad;
          if (m.current.documentId === e && Q !== "ready") throw new Error(Q === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          b.current.set(x, await a(au(T.highlight), C));
        }
        p.current.set(x, C);
      }
      const V = f.get(x);
      V && V.text !== M.text ? f.set(x, { text: z ? `${C}

${V.text}` : V.text, base: C }) : f.set(x, null), z && d((Q) => ({ ...Q, [x]: (Q[x] ?? 0) + 1 }));
    }, R = (w.current.get(x) ?? Promise.resolve()).catch(() => {
    }).then(P).then(
      () => l((M) => {
        if (!(x in M)) return M;
        const { [x]: L, ...B } = M;
        return B;
      }),
      (M) => {
        throw l((L) => ({ ...L, [x]: M instanceof Error ? M.message : String(M) })), M;
      }
    );
    w.current.set(x, R);
    const E = () => {
      w.current.get(x) === R && (w.current.delete(x), b.current.delete(x));
    };
    return R.then(E, E), R;
  }, [e, f, a, s, i]), v = _(async (T) => {
    k.current.add(T.key);
    const x = w.current.get(T.key);
    if (!x) return T.note;
    let N = T.note;
    return await x.catch(() => {
    }).then(() => {
      b.current.has(T.key) && (N = b.current.get(T.key));
    }), N;
  }, []), g = _((T, x) => {
    if (!x) {
      k.current.delete(T);
      return;
    }
    f.set(T, null), l(({ [T]: N, ...P }) => P);
  }, [f]), S = t && o && r.status === "ready";
  return D(() => {
    if (S)
      for (const T of f.keys()) {
        const x = m.current.annotations.find((N) => N.key === T);
        x && y(x).catch(() => {
        });
      }
  }, [S, f]), W(() => ({ drafts: f, failures: c, merges: u, flush: y, close: v, closed: g }), [f, c, u, y, v, g]);
}
const pw = 6e3;
function gw(e) {
  const [t, n] = A(null), r = I(0), o = I(e);
  o.current = e, D(() => n(null), [e]), D(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), pw);
    return () => clearTimeout(i);
  }, [t]);
  const a = _((i, c) => {
    r.current += 1;
    const l = r.current;
    n((u) => u ? { ...u, label: ` ${u.restores.length + 1} 条`, restores: [...u.restores, c], serial: l } : { label: i, restores: [c], failure: "", serial: l });
  }, []), s = _(() => {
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
const Wn = "annotations", su = qt(null);
function Vt() {
  const e = St(su);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function yw() {
  var e;
  try {
    const t = Je();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function bw({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r, activePanel: o, shellEl: a } = He(), s = W(yw, []), i = sw(s.highlights, t), c = Fb({ port: s.notes, documentId: t, resetKey: n }), { favorites: l, add: u, remove: d } = aw(n), f = W(
    () => iw({ highlights: i.highlights, notes: c.notes, favorites: l }),
    [i.highlights, c.notes, l]
  ), m = I(0), w = I({}), [b, p] = A(null), [k, y] = A(null), [v, g] = A(null), { removed: S, offerUndo: T, undo: x } = gw(n), [N, P] = A(""), [R, E] = A(null), [M, L] = A(!1), B = W(() => ({ host: R, setHost: E, taken: M, setTaken: L }), [R, M]);
  D(() => {
    p(null), y(null), g(null), P("");
  }, [n]), D(() => {
    if (!N) return;
    const U = setTimeout(() => P(""), 4e3);
    return () => clearTimeout(U);
  }, [N]);
  const C = _((U, G) => {
    m.current += 1, p({ key: U, from: G, serial: m.current });
  }, []), { close: z, open: K } = c, V = _((U) => {
    g(U), U && (z(), y(null));
  }, [z]);
  D(() => {
    (K || k) && g(null);
  }, [K, k]);
  const Q = W(() => ({ open: v, setOpen: V }), [v, V]), Z = _((U) => {
    var ke;
    const G = `highlight:${U.id}`;
    z(), y(G);
    const re = (ke = a == null ? void 0 : a.closest(".reader-stage")) != null && ke.querySelector(":scope > .reader-book") ? null : a;
    o !== Wn && re && Yo(tu(re.querySelector(Ot(U.page, U.pane))).room) || (C(G, "page"), r(Wn));
  }, [r, C, o, a, z]), oe = !!(s.notes && t), { create: ee, updateBody: ve, setImportant: ge, remove: le } = c, ie = _(async (U) => {
    await le(U.id);
    const G = i.highlights.some((re) => ou(U, re)) ? "批注" : "笔记";
    T(G, async () => {
      await ee(U.anchor, U.body, U.source, U.important);
    });
  }, [i.highlights, le, ee, T]), Re = mw({
    documentId: t,
    canWrite: oe,
    annotations: f,
    notesLoad: c.load,
    highlightsReady: i.load.status === "ready",
    create: ee,
    updateBody: ve,
    removeNote: ie
  }), { add: he, setImportant: me, remove: Se } = i, q = _(async ({ highlight: U, note: G }, re) => {
    U && U.important !== re && !await me(U.id, re) || !G || G.important === re || U && re || await ge(G.id, re).catch((ke) => P(`没标成：${ke instanceof Error ? ke.message : String(ke)}`));
  }, [me, ge]), { drafts: j, close: O, closed: F } = Re, X = _(async (U) => {
    var be;
    const { key: G, highlight: re, favorite: ke } = U;
    if (ke) {
      d(ke.id), T("收藏", async () => u(ke));
      return;
    }
    let ce = !1;
    try {
      const pe = await O(U);
      if (!re) {
        pe && await ie(pe), ce = !0;
        return;
      }
      const Ee = ((be = j.get(G)) == null ? void 0 : be.text.trim()) || (pe == null ? void 0 : pe.body) || "";
      pe && await le(pe.id);
      const Be = (pe == null ? void 0 : pe.anchor) ?? au(re);
      ce = await Se(re.id);
      let Pe = !ce;
      if (!ce && !pe) return;
      T(ce ? "高亮" : "批注", async () => {
        const { id: Ze, createdAt: rt, ...Qe } = re;
        if (!Pe && !await he(Qe)) throw new Error("高亮没存成");
        Pe = !0, Ee && await ee(Be, Ee, pe == null ? void 0 : pe.source, pe == null ? void 0 : pe.important);
      });
    } catch (pe) {
      throw P(`没删成：${pe instanceof Error ? pe.message : String(pe)}`), pe;
    } finally {
      F(G, ce);
    }
  }, [d, u, ie, Se, le, he, ee, T, j, O, F]), te = _(async (U) => {
    const G = f.find(({ note: re }) => (re == null ? void 0 : re.id) === U);
    G != null && G.note ? G.highlight ? await ie(G.note) : await X(G) : await le(U);
  }, [f, le, ie, X]), se = W(() => ({ ...c, remove: te }), [c, te]), ye = !!(s.highlights && t), ue = W(
    () => ({ canHighlight: ye, canWrite: oe, highlights: i, notes: se, annotations: f, focus: b, point: C, editing: k, setEditing: y, annotate: Z, saver: Re, setImportant: q, remove: X, removed: S, undo: x, offerUndo: T, top: B, margin: Q, problem: N, bridge: w }),
    [ye, oe, i, se, f, b, C, k, Z, Re, q, X, S, x, T, B, Q, N]
  );
  return /* @__PURE__ */ h(su.Provider, { value: ue, children: e });
}
const ww = mn(function({ extensions: t }) {
  return /* @__PURE__ */ h(bw, { children: /* @__PURE__ */ h($b, { extensions: t }) });
});
function iu([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function vw(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function cu(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => iu(o, t));
}
function kw(e, t, n = 0.06) {
  var w, b;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (w = e.sentenceBoxes) != null && w.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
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
function Sw(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const Tw = 4200, Ew = 314, xw = 1.1;
function Mw(e) {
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
function Rw({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = A(null);
  D(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const a = r ? kw(t, r) : null;
  if (!t.page || !a || !r) return null;
  const s = Math.min(Ew, Math.round(a.width * r.width * xw));
  return /* @__PURE__ */ $("div", { className: "reader-cite-preview", style: { width: s }, children: [
    /* @__PURE__ */ h(rr, { pdf: e, page: t.page, region: a, cssWidth: s, label: `第 ${t.page} 页上的出处` }),
    cu(t, r).map((i, c) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: Sw(i, a) }, c))
  ] });
}
function Pw({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
  const a = I(null), s = !!(e && e.page === t && (e.pane ?? "source") === n);
  return D(() => {
    var l;
    if (!s) return;
    const i = (l = a.current) == null ? void 0 : l.querySelector("span"), c = setTimeout(() => {
      var u;
      return (u = i == null ? void 0 : i.scrollIntoView) == null ? void 0 : u.call(i, { block: "center", behavior: "smooth" });
    }, 120);
    return () => clearTimeout(c);
  }, [s, e == null ? void 0 : e.serial]), !e || !s ? null : /* @__PURE__ */ h("div", { ref: a, className: "reader-cite-flash", "aria-hidden": !0, children: e.boxes.map((i, c) => /* @__PURE__ */ h("span", { style: { left: i.left * r, top: i.top * o, width: i.width * r, height: i.height * o } }, c)) }, e.serial);
}
function Iw({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: a, visibleMode: s = "source" }) {
  const i = I(/* @__PURE__ */ new Map()), [c, l] = A(null), u = (e == null ? void 0 : e.citations) ?? null, d = I(/* @__PURE__ */ new Map()), f = I(() => null);
  f.current = (y) => {
    var g, S;
    const v = y.itemId ? n.find((T) => T.itemId === y.itemId) : null;
    return ((g = tt(v, r, "source")) == null ? void 0 : g.pageSize) ?? ((S = r == null ? void 0 : r.source) == null ? void 0 : S.pages.find((T) => T.page === y.page)) ?? null;
  };
  const m = I(() => null);
  m.current = (y, v) => {
    const g = y.itemId ? n.find((x) => x.itemId === y.itemId) : null, S = tt(g, r, "translated"), T = S && S.box.page === v ? nt(S, 1, 1) : null;
    return T ? [T] : null;
  };
  const w = _(async (y) => {
    const v = f.current(y);
    if (v || !y.page || !a) return v;
    const g = y.page;
    return d.current.has(g) || d.current.set(g, a.getPage(g).then((S) => S.getViewport({ scale: 1 }), () => null)), d.current.get(g);
  }, [a]);
  D(() => {
    if (!c) return;
    const y = setTimeout(() => l(null), Tw);
    return () => clearTimeout(y);
  }, [c]), D(() => {
    i.current.clear(), d.current.clear();
  }, [t, a]);
  const b = _((y) => {
    const v = vw(y, s);
    if (!v) return;
    const { pane: g, page: S } = v;
    o(S, g, "出处");
    const T = Date.now();
    if (g === "translated") {
      const x = m.current(y, S);
      x ? l({ pane: g, page: S, boxes: x, serial: T }) : w(y).then((N) => l({ pane: g, page: S, boxes: N && y.blockBox ? [iu(y.blockBox, N)] : [], serial: T }));
      return;
    }
    w(y).then((x) => l({ pane: g, page: S, boxes: cu(y, x), serial: T }));
  }, [o, w, s]), p = _(async (y) => {
    let v = i.current.get(y);
    !v && u && t && ([v] = await u(t, [y]).catch(() => []), v && i.current.set(y, v)), v && b(v);
  }, [u, t, b]);
  return { citations: W(() => u && t ? {
    resolve: async (y) => {
      const v = await u(t, y);
      for (const g of v) i.current.set(g.ref, g);
      return v.map(Mw);
    },
    open: (y) => {
      const v = i.current.get(y.ref);
      v && b(v);
    },
    preview: a ? (y) => {
      const v = i.current.get(y.ref);
      return v != null && v.page ? /* @__PURE__ */ h(Rw, { pdf: a, citation: v, sizeOf: w }) : null;
    } : void 0
  } : void 0, [u, t, b, a, w]), flash: c, openRef: u && t ? p : null };
}
async function Wa(e, { page: t, pane: n, region: r, canvas: o }) {
  var i;
  const a = e[n] ?? (n === "translated" ? await ((i = e.loadTranslated) == null ? void 0 : i.call(e)) ?? null : null);
  if (a) return my(a, t, r);
  const s = o ?? document.querySelector(`[${Le}="${n}"] [${_e}="${t}"] canvas`);
  if (!s) throw new Error(`第 ${t} 页还没画出来，翻到那一页再试`);
  return py(s, r);
}
const Aw = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, ui = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function Nw(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(Aw, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, a) => `${o ? `${o} ` : ""}${a}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => _w(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function _w(e) {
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
    t += ui.test(o) || ui.test(a) ? r : ` ${r}`;
  }
  return t;
}
const Lw = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function di(e) {
  return Lw.test(e);
}
function $w(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function Cw(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (di(c.text) || $w(c.text));
  };
  if (!r(t)) return null;
  let o = t, a = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(a + 1); ) a += 1;
  let s = !1;
  for (let i = o; i <= a; i += 1) di(e[i].text) && (s = !0);
  if (!s) return null;
  for (; o < a && !e[o].text.trim(); ) o += 1;
  for (; a > o && !e[a].text.trim(); ) a -= 1;
  return [o, a];
}
function Ow(e) {
  const t = e.filter((a) => a.right - a.left > 0.5 && a.bottom - a.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((a, s) => (a.top + a.bottom) / 2 - (s.top + s.bottom) / 2), r = [];
  for (const a of n) {
    const s = r.at(-1), i = s ? fi(s) : null;
    i && Dw(i, a) >= 0.5 * Math.min(i.bottom - i.top, a.bottom - a.top) ? s.push(a) : r.push([a]);
  }
  const o = [];
  for (const a of r) {
    const s = fi(a), i = s.bottom - s.top, c = [...a].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: s.top, right: u.right, bottom: s.bottom });
    l && o.push(l);
  }
  return o;
}
function fi(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function Dw(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const Go = ".textLayer, .reader-layout-page, .reader-html-page", fr = ".reader-layout-page", hi = "svg.reader-layout-math";
function Zo(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Bw(e) {
  var t, n;
  return ((t = Zo(e.startContainer)) == null ? void 0 : t.closest(Go)) ?? ((n = Zo(e.endContainer)) == null ? void 0 : n.closest(Go)) ?? null;
}
const Fw = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, zw = /^[\p{Script=Latin}\p{N}(\[$]/u;
function Hw(e, t) {
  var s, i, c;
  let n = "", r = null, o = null, a = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${hi}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, m;
    if (l.matches(hi))
      u = `$${l.getAttribute("data-tex") || ""}$`, m = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const b = l.textContent || "", p = l.firstChild;
      let k = 0, y = b.length;
      p && p === e.startContainer && (k = e.startOffset), p && p === e.endContainer && (y = e.endOffset), u = b.slice(k, y), m = l.getAttribute("y");
      let v = 0;
      try {
        v = ((s = l.getComputedTextLength) == null ? void 0 : s.call(l)) || 0;
      } catch {
        v = 0;
      }
      f = d + v, k > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const w = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && w !== o) n += `

`;
    else if (r !== null && m !== r) n += `
`;
    else if (n && Number.isFinite(a) && Number.isFinite(d)) {
      const b = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - a > b * 0.2 && Fw.test(n) && zw.test(u) && (n += " ");
    }
    n += u, r = m, o = w, a = f;
  }
  return n;
}
function Uw(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = Zo(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(fr)) ?? (n != null && n.querySelector(fr) ? n : null);
  if (r) {
    const o = r.matches(fr) ? [r] : [...r.querySelectorAll(fr)].filter((a) => t.intersectsNode(a));
    if (o.length) return o.map((a) => Hw(t, a)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function lu(e) {
  return Nw(Uw(e));
}
const jw = 4e3;
function Ww(e, t, n) {
  if (e.length) {
    const o = Yp(e, n), a = o ? La(e).find((s) => s.id === o) : null;
    if (a) return a.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function mi(e) {
  var a, s;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((s = (a = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : a.closest) == null ? void 0 : s.call(a, `[${_e}]`)) ?? null;
  return r ? { text: lu(e).slice(0, jw), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function Jr(e, t, n, r, o) {
  let a = null, s = 0.15;
  for (const i of e) {
    const c = tt(i, t, n);
    if (!c || c.box.page !== r) continue;
    const l = nt(c, 1, 1);
    if (!l) continue;
    const u = o.y < l.top ? l.top - o.y : o.y > l.top + l.height ? o.y - l.top - l.height : 0, d = o.x < l.left ? l.left - o.x : o.x > l.left + l.width ? o.x - l.left - l.width : 0, f = u + d * 0.25;
    (f < s || f === 0 && a === null) && (a = i, s = f);
  }
  return a;
}
function qw({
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
  const c = Number(e.getAttribute(_e)) || 0;
  if (c < 1) return null;
  const l = e.getAttribute(Le) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, m = (r ? a.find((w) => w.itemId === r) ?? null : null) ?? (d ? Jr(a, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (m == null ? void 0 : m.itemId) ?? null,
    selection: o,
    sourceText: `${(m == null ? void 0 : m.source.text) || (m == null ? void 0 : m.markdown) || ""}`.trim(),
    translatedText: `${(m == null ? void 0 : m.translatedBlockText) || (m == null ? void 0 : m.translated.text) || ""}`.trim(),
    section: Ww(s, a, (m == null ? void 0 : m.source.page) ?? c),
    point: d
  };
}
const Kw = 50, Qo = 1, Vw = 200;
function Xw(e, t) {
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
function pi(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function gi(e, t, n) {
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
const Yw = 8;
function yi(e, t) {
  const n = pi(e), r = pi(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const a = gi(n.chars, r, !1), s = gi(n.chars, r, !0), i = Math.min(Yw, r.length), c = a.length >= i, l = s.length >= i;
  return c && l && s.start >= a.start ? [n.at[a.start], n.at[s.end - 1] + 1] : c ? [n.at[a.start], e.length] : l ? [0, n.at[s.end - 1] + 1] : null;
}
function bi(e, t, n) {
  const r = e.filter((o) => {
    const a = o[n];
    return a && a[1] > t[0] && a[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function Jw(e, t, n, r, o, a = 0) {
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
    for (const [d, f, m, w] of u.boxes) {
      const b = i < f ? f - i : i > w ? i - w : 0, p = s < d ? d - s : s > m ? s - m : 0, k = b * 4 + p;
      (!c || k < c.distance) && (c = { index: u.index, distance: k });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function Gw(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - Qo), a = Math.min(r, n[1] + Qo);
  if (o <= 1 && a >= r) return e;
  const s = t[o - 1], i = t[a - 1], c = e.sourceText.slice(s.source[0], i.source[1]).trim(), l = s.translated && i.translated && e.translatedText ? e.translatedText.slice(s.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: a, count: r } };
}
function Zw(e, t, n) {
  if (e.selection) {
    const s = yi(e.sourceText, e.selection);
    if (s) return bi(t, s, "source");
    const i = t.every((c) => c.translated) ? yi(e.translatedText, e.selection) : null;
    return i ? bi(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), a = Jw(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return a ? [a, a] : null;
}
const Qw = 1200;
function ev(e, t, n = Qw) {
  return Promise.race([tv(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function tv(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < Vw) return e;
  const a = r.find((s) => s.itemId === e.itemId);
  if (!a || Fr(a)) return e;
  try {
    const [s] = await t(n, [e.itemId]), i = s != null && s.found ? s.sentenceCount ?? 0 : 0;
    if (i < 2 + Qo || i > Kw || s.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (w, b) => `${e.itemId}#${b + 1}`), l = Xw(await t(n, c), i);
    if (!l.length) return e;
    const u = s.translatedText === e.translatedText ? l : l.map((w) => ({ ...w, translated: null })), d = tt(a, o, e.pane), f = d ? nt(d, 1, 1) : null, m = Zw(e, u, { blockBox: s.blockBox ?? null, rect: f });
    return m ? Gw(e, u, m) : e;
  } catch {
    return e;
  }
}
function nv(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${_e}]`);
    if (!o) continue;
    const a = Number(o.getAttribute(_e)) || 0, i = (o.closest(`[${Le}]`) ?? o).getAttribute(Le) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (a && c) return { page: a, pane: i, canvas: c, slot: o };
  }
  return null;
}
function uu({ onDone: e, onCancel: t, then: n = "带进提问" }) {
  const [r, o] = A(null), a = I(null), s = I(null);
  D(() => {
    const l = (u) => {
      u.key === "Escape" && (u.preventDefault(), u.stopImmediatePropagation(), t());
    };
    return window.addEventListener("keydown", l, !0), () => window.removeEventListener("keydown", l, !0);
  }, [t]);
  const i = (l, u) => {
    const d = s.current;
    d && (d.style.pointerEvents = "none");
    try {
      return nv(l, u);
    } finally {
      d && (d.style.pointerEvents = "");
    }
  }, c = r ? { left: Math.min(r.from.x, r.to.x), top: Math.min(r.from.y, r.to.y), width: Math.abs(r.to.x - r.from.x), height: Math.abs(r.to.y - r.from.y) } : null;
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
        const f = hy(u.canvas.getBoundingClientRect(), d, { x: l.clientX, y: l.clientY });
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
const wi = 5e4, rv = 2e4;
function po(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function rP(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function ov(e, t = null) {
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
function av(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function du(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function oP(e, t) {
  var r;
  const n = du(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function aP(e) {
  var o, a;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((a = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : a.trim()) || null;
}
function sv(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((a) => a.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? iv(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function iv(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function cv(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const a = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const s = sv(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: av(o.selection, n),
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
function lv(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, a = (o == null ? void 0 : o.document_id) || t || null, s = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: a, session_id: s }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: po(e.question.text, wi), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: po(e.answer.text, wi),
      thought: e.answer.thought ? po(e.answer.thought, rv) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function uv(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function dv(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function fv(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function hv(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const mv = 50, fu = 2, go = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function pv() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function vi(e) {
  var n, r, o, a;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((a = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : a.reason) || (e instanceof Error ? e.message : "")}`;
}
function gv({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [a, s] = A(!1), [i, c] = A(go), [l, u] = A(!1), [d, f] = A(""), [m, w] = A("idle"), [b, p] = A(null), [k, y] = A(0), [v, g] = A([]), S = _((q) => {
    p(q), g([]);
  }, []), T = _((q) => g((j) => [...j, q].slice(-fu)), []), [x, N] = A(() => /* @__PURE__ */ new Map()), P = I(/* @__PURE__ */ new Set()), R = I(/* @__PURE__ */ new Map()), E = (q) => {
    if (!q) return null;
    const j = R.current.get(q);
    return j || (M.current.records.some((O) => O.message_id === q) ? q : null);
  }, M = I(i);
  M.current = i;
  const L = I(t);
  L.current = t;
  const B = I(0), C = _(async (q, j, O, F = []) => {
    if (!r) return;
    const X = await r.messages(q.conversation_id, { limit: mv, ...O ? { beforeSeq: O } : {} }), te = [...X.messages, ...F];
    B.current += 1;
    const se = {
      conversation: q,
      main: j ?? q,
      records: te,
      compactions: X.compactions || [],
      hasMore: X.has_more,
      key: `${q.conversation_id}:${B.current}`,
      initial: cv(te, X.compactions || [], L.current.documentId)
    };
    M.current = se, c(se);
  }, [r]), z = _(async () => {
    s(!0);
    const q = M.current.conversation;
    if (!(!r || (q == null ? void 0 : q.kind) === "main" && q.status !== "archived")) {
      u(!0), f("");
      try {
        const j = await r.main(L.current.documentId || void 0);
        await C(j, j);
      } catch (j) {
        f(j instanceof Error ? j.message : String(j));
      } finally {
        u(!1);
      }
    }
  }, [r, C]), K = _((q) => {
    S(q), z();
  }, [z]), V = I(t.documentId);
  D(() => {
    V.current !== t.documentId && (V.current = t.documentId, M.current = go, c(go), S(null), N(/* @__PURE__ */ new Map()), R.current.clear(), a && z());
  }, [t.documentId, a, z]);
  const Q = _(async () => {
    const q = M.current, j = q.records[0];
    if (!(!q.conversation || !j || !q.hasMore)) {
      u(!0);
      try {
        await C(q.conversation, q.main, j.seq, q.records);
      } finally {
        u(!1);
      }
    }
  }, [C]), Z = _(async (q) => {
    const j = () => M.current.records.some((O) => O.message_id === q);
    for (let O = 0; O < 20 && !j() && M.current.hasMore; O += 1) await Q();
    for (const [O, F] of R.current) if (F === q) return O;
    return j() ? q : null;
  }, [Q]), oe = _(async (q) => {
    const O = M.current.conversation;
    if (!r || !O) return;
    for (const ue of q.memoryIds) P.current.add(ue);
    let F = q.memoryIds;
    if (!F.length && o && q.startedAt) {
      const ue = dv(
        await o.list({ source_conversation_id: O.conversation_id, created_after: uv(q.startedAt) }).catch(() => []),
        P.current
      );
      for (const G of ue) P.current.add(G.id);
      F = ue.map((G) => G.id);
      const U = q.answerId;
      ue.length && U && N((G) => new Map(G).set(U, ue));
    }
    const X = lv({ ...q, memoryIds: F }, L.current.documentId, pv(), E(q.editedFrom));
    let te;
    try {
      te = await r.append(O.conversation_id, X);
    } catch (ue) {
      if (O.kind !== "side" || !/ask_conversation_not_open/.test(vi(ue))) throw ue;
      await r.reopen(O.conversation_id), te = await r.append(O.conversation_id, X);
    }
    const [se, ye] = te.messages;
    q.questionId && se && R.current.set(q.questionId, se.message_id), q.answerId && ye && R.current.set(q.answerId, ye.message_id), c((ue) => {
      var U;
      return ((U = ue.conversation) == null ? void 0 : U.conversation_id) === O.conversation_id ? { ...ue, conversation: te.conversation, records: [...ue.records, ...te.messages] } : ue;
    }), n == null || n(te.messages), te.compaction_due && O.kind === "main" && r.compact(O.conversation_id).then(() => y((ue) => ue + 1), () => {
    });
  }, [r, o, n]), ee = _(async (q) => {
    const j = M.current.conversation, O = E(q);
    if (!r || !j || !O) return null;
    try {
      await r.supersede(j.conversation_id, O);
    } catch (te) {
      if (!/ask_message_superseded/.test(vi(te))) throw te;
    }
    const F = M.current.records.find((te) => te.message_id === O), X = M.current.records.findIndex((te) => te.message_id === O);
    return c((te) => ({ ...te, records: te.records.map((se, ye) => ye >= X && X >= 0 && !se.superseded_at ? { ...se, superseded_at: "now" } : se) })), (F == null ? void 0 : F.selection) ?? null;
  }, [r]), ve = _((q) => {
    oe(q).catch((j) => f(`这一轮没存上：${j instanceof Error ? j.message : String(j)}`));
  }, [oe]), ge = _(async (q) => {
    var F;
    const j = M.current, O = j.main;
    if (!(!r || !O || ((F = j.conversation) == null ? void 0 : F.kind) !== "main")) {
      f("");
      try {
        const X = fv(j.records, q), te = await r.fork({
          parent_id: O.conversation_id,
          ...X ? { forked_from_message_id: X } : {},
          title: hv(q.text),
          ...L.current.documentId ? { document_id: L.current.documentId } : {}
        });
        await C(te, O);
      } catch (X) {
        f(`开不了副对话：${X instanceof Error ? X.message : String(X)}`);
      }
    }
  }, [r, C]), le = _(async (q) => {
    const j = M.current.main;
    if (r)
      try {
        await C(await r.get(q), j);
      } catch (O) {
        f(`打不开副对话：${O instanceof Error ? O.message : String(O)}`);
      }
  }, [r, C]), ie = _(async () => {
    const q = M.current.main;
    q && await C(q, q).catch(() => {
    });
  }, [C]), Re = _(async () => {
    const q = M.current.conversation;
    if (!(!r || (q == null ? void 0 : q.kind) !== "side")) {
      w("busy");
      try {
        await r.close(q.conversation_id), w("idle"), await ie();
      } catch {
        w("failed");
      }
    }
  }, [r, ie]), he = _(async () => r != null && r.archived ? r.archived(L.current.documentId) : [], [r]), me = _(async (q) => {
    f(""), S(null);
    try {
      await C(q, M.current.main);
    } catch (j) {
      f(`打不开这个对话：${j instanceof Error ? j.message : String(j)}`);
    }
  }, [C, S]), Se = _(async () => {
    const q = M.current.main;
    if (!r || !q) return;
    await r.archive(q.conversation_id);
    const j = await r.main(L.current.documentId || void 0);
    await C(j, j);
  }, [r, C]);
  return {
    visible: a,
    view: i,
    loading: l,
    error: d,
    pending: b,
    compacted: k,
    setPending: S,
    extras: v,
    addExtra: T,
    closingSide: m,
    notices: x,
    persistent: !!r,
    openMain: z,
    ask: K,
    close: _(() => s(!1), []),
    loadEarlier: Q,
    locate: Z,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: E,
    onTurn: ve,
    rewrite: ee,
    fork: ge,
    openSide: le,
    backToMain: ie,
    closeSide: Re,
    archiveMain: Se,
    listArchived: he,
    viewArchived: me,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function ki(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const a = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", s = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = ov({ item_ids: [], ...r, page: o, pane: a }, n(s, a, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80), stored: { conversationId: e.conversation_id, seq: e.seq } };
}
function yv({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, a] = A([]), s = I(0), i = I(r);
  i.current = r;
  const c = () => (s.current += 1, s.current);
  D(() => {
    var m, w;
    if (a([]), !e || !t) return;
    let d = !1;
    const f = (b) => {
      !d && b.length && a((p) => [...p, ...b]);
    };
    return (m = e.threads) == null || m.list(t).then(
      (b) => f(b.map((p) => ({ key: c(), anchor: p.anchor, threadId: p.threadId, title: p.title }))),
      () => {
      }
    ), (w = e.conversations) == null || w.bookMessages(t).then(
      (b) => f(b.map((p) => ki(p, c(), i.current)).filter((p) => !!p)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = _((d) => {
    const f = d.filter((m) => !m.document_id || m.document_id === t).map((m) => ki(m, c(), i.current)).filter((m) => !!m);
    f.length && a((m) => [...m.filter((w) => !f.some((b) => b.messageId === w.messageId)), ...f]);
  }, [t]), u = _((d) => a((f) => f.filter((m) => m.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function bv(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function wv(e, t, n) {
  var o;
  const r = du(e);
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
function vv({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(Qn, { ...Me, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const a = e(r), s = (o.selection || o.text).trim();
      a && s && n(a, s, t(o.questionId));
    }
  };
}
function kv({ saved: e, onShow: t, onDone: n }) {
  return D(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ $(Ae, { children: [
    /* @__PURE__ */ h(Qn, { ...Me, "aria-hidden": !0 }),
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
const Sv = pn(() => import("./ReaderAskPanel-BXfg-Drt.js"));
function Tv({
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
  pdfDocuments: w,
  loadTranslatedPdf: b,
  currentPage: p,
  visibleMode: k,
  activePanel: y = null,
  panelHost: v = null
}) {
  const g = W(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), S = _((Y, H, ne) => {
    const ae = Y ? a.find((fe) => fe.itemId === Y) : null, de = ae ? tt(ae, s, H) : null, Ne = de && de.box.page === ne ? nt(de, 1, 1) : null;
    return Ne ? { x: Ne.left, y: Ne.top } : null;
  }, [a, s]), T = yv({ port: e, documentId: n, resetKey: l, pointOf: S }), x = gv({ port: e, book: g, onAppended: T.addRecords }), N = Iw({ port: e, jobId: r, regions: a, metadata: s, goToPage: u, pdf: w.source, visibleMode: k }), [P, R] = A(null), [E, M] = A(null), L = _(
    (Y, H, ne, ae) => qw({
      pageElement: (Y == null ? void 0 : Y.closest(`[${_e}]`)) ?? null,
      clientX: H,
      clientY: ne,
      itemId: c(),
      selection: ae,
      regions: a,
      bookmarks: i,
      metadata: s
    }),
    [c, a, i, s]
  ), B = _(() => {
    var H;
    const Y = mi(((H = globalThis.getSelection) == null ? void 0 : H.call(globalThis)) ?? null);
    return !Y.text || !Y.element || !Y.rect ? null : L(Y.element, Y.rect.left + Y.rect.width / 2, Y.rect.top + Y.rect.height / 2, Y.text);
  }, [L]), [C, z] = A(null), [K, V] = A(null), Q = I({ visible: x.visible, pending: x.pending, legacy: E });
  Q.current = { visible: x.visible, pending: x.pending, legacy: E };
  const Z = I(0), oe = _((Y) => {
    const H = ++Z.current;
    ev(Y, { citations: e == null ? void 0 : e.citations, jobId: r, regions: a, metadata: s }).then((ne) => {
      H === Z.current && ee(ne);
    });
  }, [e, r, a, s, x.ask]), ee = (Y) => {
    const { visible: H, pending: ne, legacy: ae } = Q.current;
    if (H && !ae && ne && !Ev(ne, Y)) {
      z(Y);
      return;
    }
    z(null), M(null), x.ask(Y);
  };
  D(() => {
    (!x.pending || !x.visible) && z(null);
  }, [x.pending, x.visible]);
  const ve = W(() => C ? {
    label: xv(C),
    replace: () => {
      z(null), x.setPending(C);
    },
    ...x.extras.length < fu ? {
      add: () => {
        z(null), x.addExtra(C);
      }
    } : {},
    dismiss: () => z(null)
  } : null, [C, x.extras.length, x.setPending, x.addExtra]);
  D(() => {
    if (!e) return;
    const Y = (H) => {
      var de;
      if (H.key !== "?" || H.metaKey || H.ctrlKey || H.altKey || H.defaultPrevented) return;
      const ne = H.target;
      if ((de = ne == null ? void 0 : ne.closest) != null && de.call(ne, "input, textarea, select, [contenteditable='true']")) return;
      const ae = B();
      ae && (H.preventDefault(), H.stopImmediatePropagation(), oe(ae));
    };
    return window.addEventListener("keydown", Y, !0), () => window.removeEventListener("keydown", Y, !0);
  }, [e, B, oe]);
  const ge = I(w);
  ge.current = w;
  const le = I(b);
  le.current = b;
  const ie = _(async ({ page: Y, pane: H, region: ne, canvas: ae }) => {
    const de = await Wa({ ...ge.current, loadTranslated: () => {
      var Ne;
      return ((Ne = le.current) == null ? void 0 : Ne.call(le)) ?? Promise.resolve(null);
    } }, { page: Y, pane: H, region: ne, canvas: ae });
    return new File([de], gy(Y, ne), { type: "image/png" });
  }, []), [Re, he] = A(null), me = I(x.pending);
  me.current = x.pending;
  const Se = W(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(vf, { ...Me, "aria-hidden": !0 }),
    run: () => {
      const Y = me.current, H = (Y == null ? void 0 : Y.pane) || (k === "translated" ? "translated" : "source");
      return ie({ page: (Y == null ? void 0 : Y.page) || p() || 1, pane: H, region: Xr });
    }
  }], [ie, p, k]), [q, j] = A(!1), [O, F] = A(""), X = _(async (Y) => {
    j(!1), F("");
    try {
      const H = await ie(Y), ne = L(Y.point.target, Y.point.x, Y.point.y, "");
      he((ae) => ({ id: ((ae == null ? void 0 : ae.id) || 0) + 1, files: [H] })), ne ? oe({ ...ne, itemId: null, sourceText: "", translatedText: "" }) : x.openMain();
    } catch (H) {
      F(H instanceof Error ? H.message : String(H));
    }
  }, [ie, L, oe]), te = _(() => j(!1), []), se = _(() => {
    F(""), j((Y) => !Y);
  }, []), ye = _(async (Y) => {
    if (Y.threadId && (e != null && e.threads) && n) {
      try {
        const H = await e.threads.get(n, Y.threadId);
        M({ anchor: H.anchor || Y.anchor, messages: H.messages || [], mark: Y });
      } catch {
        M({ anchor: Y.anchor, messages: [], mark: Y });
      }
      return;
    }
    await ue(Y.messageId);
  }, [e, n]), ue = async (Y) => {
    M(null), await x.openMain();
    const H = Y ? await x.locate(Y) : null;
    H && V((ne) => ({ id: H, serial: ((ne == null ? void 0 : ne.serial) || 0) + 1 }));
  }, U = I(ue);
  U.current = ue;
  const G = _((Y) => {
    var H;
    return void U.current((H = Y.source) == null ? void 0 : H.messageId);
  }, []), re = W(() => t.enabled ? vv({
    anchorOf: (Y) => wv(Y, S, k === "translated" ? "translated" : "source"),
    sourceOf: (Y) => {
      var ae;
      const H = (ae = x.view.conversation) == null ? void 0 : ae.conversation_id, ne = Y ? x.storedIdOf(Y) : null;
      return H && ne ? { conversationId: H, messageId: ne } : null;
    },
    save: (Y, H, ne) => {
      t.create(Y, H, ne).then(
        (ae) => R((de) => ({ note: ae, error: "", serial: ((de == null ? void 0 : de.serial) || 0) + 1 })),
        (ae) => R((de) => ({ note: null, error: ae instanceof Error ? ae.message : String(ae), serial: ((de == null ? void 0 : de.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, S, k, x.view.conversation, x.storedIdOf]), ke = _((Y) => {
    u(Y.anchor.page, Y.anchor.pane, "笔记"), t.setOpen({ id: Y.id, editing: !1 }), R(null);
  }, [u, t.setOpen]), ce = _((Y) => {
    var ae;
    if (!e) return [];
    const H = mi(((ae = globalThis.getSelection) == null ? void 0 : ae.call(globalThis)) ?? null), ne = L(Y.target, Y.clientX, Y.clientY, H.element ? H.text : "");
    return ne ? [{
      key: "ask",
      label: ne.selection ? "问这段" : "在这里提问",
      hint: ne.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: ne.selection ? "提问" : void 0,
      onSelect: () => oe(ne)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        F(""), j(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !ne.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(bv(ne, o))
    }] : []] : [];
  }, [e, L, oe, t.enabled, t.startDraft, o]), be = E ? {
    anchor: E.anchor,
    messages: E.messages,
    onClose: () => M(null),
    onDelete: e != null && e.threads && E.mark.threadId ? () => {
      e.threads.remove(n, E.mark.threadId).catch(() => {
      }), T.removeMark(E.mark.key), M(null);
    } : void 0
  } : null, pe = W(() => f ? (Y, H) => {
    f(Y, H ?? void 0), requestAnimationFrame(() => m(Y, "translated"));
  } : null, [f, m]), Ee = _((Y) => Il(a, Y), [a]), [Be, Pe] = A(0), Ze = _(({ mode: Y, width: H }) => {
    Pe(Y === "dock" ? Math.round(H) : 0);
  }, []), rt = !x.persistent || !!x.view.conversation || !!x.error, [Qe, pt] = A(0);
  D(() => {
    if (!x.visible) return;
    pt(p());
    let Y = 0;
    const H = () => {
      window.clearTimeout(Y), Y = window.setTimeout(() => pt(p()), 200);
    };
    return document.addEventListener("scroll", H, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", H, { capture: !0 }), window.clearTimeout(Y);
    };
  }, [x.visible, p]);
  const Fe = e && (x.visible && rt || E) ? /* @__PURE__ */ h(Gn, { fallback: null, children: /* @__PURE__ */ h(
    Sv,
    {
      port: e,
      jobId: r,
      book: g,
      ask: x,
      legacy: be,
      onShowSelection: ({ page: Y, pane: H }) => u(Y, H, "提问"),
      onJumpToPage: (Y) => u(Y, void 0, "提问"),
      pageCount: d,
      onLayout: Ze,
      dockTaken: y !== null,
      dockHost: v,
      onEditBlock: pe,
      canEditBlock: Ee,
      attachTools: Se,
      attachRequest: Re,
      reading: Qe > 0 ? { page: Qe, pane: k === "translated" ? "translated" : "source" } : null,
      contextOffer: ve,
      focusMessage: K,
      extraAnswerActions: re ? [re] : void 0,
      citations: N.citations
    }
  ) }) : null, Ve = _(() => R(null), []), Xe = q || O || P ? /* @__PURE__ */ $(Ae, { children: [
    q ? /* @__PURE__ */ h(uu, { onDone: (Y) => void X(Y), onCancel: te }) : null,
    O ? /* @__PURE__ */ $("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => F(""), children: [
      "截图没成：",
      O
    ] }) : null,
    /* @__PURE__ */ h(kv, { saved: P, onShow: ke, onDone: Ve })
  ] }) : null, et = x.visible && rt || !!E, we = x.close, Jt = _(() => {
    if (et) {
      M(null), we();
      return;
    }
    x.openMain();
  }, [et, we, x.openMain]);
  return { marks: T.marks, pointOf: S, onMark: ye, menuItems: ce, panel: Fe, overlay: Xe, cropping: q, toggleCrop: se, open: x.openMain, toggle: Jt, showing: et, reserveRight: et ? Be : 0, enabled: !!e, backToConversation: G, citationFlash: N.flash, openCitation: N.openRef };
}
function Ev(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function xv(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const Mv = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function Rv() {
  const e = He(), t = W(() => {
    try {
      return Je().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r, margin: o } = Vt(), a = Tv({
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
  }), { marks: s, pointOf: i, onMark: c, menuItems: l, panel: u, overlay: d, cropping: f, toggleCrop: m, enabled: w, toggle: b, showing: p, reserveRight: k, backToConversation: y, citationFlash: v, openCitation: g } = a;
  D(() => (r.current = w ? { backToConversation: y, openCitation: g } : {}, () => {
    r.current = {};
  }), [r, w, y, g]);
  const { documentId: S } = e, T = W(
    () => t ? Wb({ marks: s, pointOf: i, port: t, documentId: S, open: o.open, setOpen: o.setOpen, onMark: c, onCite: g }) : [],
    [s, i, t, S, o, c, g]
  ), x = W(() => w ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: Ta,
      pressed: p,
      onClick: b
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: kf,
      place: "bottom",
      pressed: f,
      onClick: m
    }],
    menuItems: l,
    margin: T,
    // 点了回答里的出处角标：原文栏那一页上那几句亮几秒（只看译文时是译文栏整段）。
    pageLayer: v ? ({ page: N, width: P, height: R, pane: E }) => /* @__PURE__ */ h(Pw, { flash: v, page: N, pane: E, width: P, height: R }) : void 0,
    shortcuts: Mv,
    reserveRight: k,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: f
  } : {}, [w, l, T, b, p, k, f, m, v]);
  return st(x), /* @__PURE__ */ $(Ae, { children: [
    u,
    d
  ] });
}
const Pv = { id: "ask", title: "提问", Component: Rv };
function Iv({ entry: e, saver: t, focused: n, onDone: r }) {
  const { drafts: o, flush: a } = t, s = t.failures[e.key], [i, c] = A(() => {
    var f;
    return ((f = o.get(e.key)) == null ? void 0 : f.text) ?? e.body;
  }), l = I({ entry: e, flush: a });
  l.current = { entry: e, flush: a };
  const u = I(!1), d = async (f) => {
    try {
      await a(e), f && !o.get(e.key) && r(e.key);
    } catch {
    }
  };
  return D(() => () => {
    l.current.flush(l.current.entry).catch(() => {
    });
  }, []), /* @__PURE__ */ $("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      er,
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
          Vr(f.nativeEvent) || (f.key === "Escape" || f.key === "Enter" && (f.metaKey || f.ctrlKey)) && (f.preventDefault(), f.stopPropagation(), d(!0));
        }
      }
    ),
    s ? /* @__PURE__ */ $("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      s
    ] }) : null
  ] });
}
function Av({ entry: e, writing: t, focused: n, state: r, onDone: o }) {
  var m;
  const { saver: a, setEditing: s, setImportant: i, remove: c, bridge: l, canWrite: u } = r, d = (m = e.note) != null && m.source && l.current.backToConversation ? e.note : null, f = e.quote ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: e.quote }) : null;
  return t ? /* @__PURE__ */ $(Ae, { children: [
    f,
    /* @__PURE__ */ h(Iv, { entry: e, saver: a, focused: n, onDone: o }, a.merges[e.key] ?? 0)
  ] }) : /* @__PURE__ */ $(Ae, { children: [
    f,
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-margin-text",
        onClick: (w) => {
          var b, p;
          !u || w.target.closest("a, sup.reader-note-cite") || ((p = (b = globalThis.getSelection) == null ? void 0 : b.call(globalThis)) == null ? void 0 : p.isCollapsed) === !1 || s(e.key);
        },
        children: /* @__PURE__ */ h(Ha, { body: e.body, onCite: (w) => {
          var b, p;
          return (p = (b = l.current).openCitation) == null ? void 0 : p.call(b, w);
        } })
      }
    ),
    /* @__PURE__ */ $("div", { className: "reader-margin-words", children: [
      u ? /* @__PURE__ */ h(J, { className: "reader-margin-word", onClick: () => s(e.key), children: "改" }) : null,
      u ? /* @__PURE__ */ h(J, { className: "reader-margin-word", onClick: () => void i(e, !e.important), children: e.important ? "取消重点" : "标为重点" }) : null,
      /* @__PURE__ */ h(J, { className: "reader-margin-word", onClick: () => void c(e).catch(() => {
      }), children: "删" }),
      d ? /* @__PURE__ */ h(J, { className: "reader-margin-word", title: "打开对话，滚到存这条笔记的那一问", onClick: () => {
        var w, b;
        return (b = (w = l.current).backToConversation) == null ? void 0 : b.call(w, d);
      }, children: "回到对话" }) : null
    ] })
  ] });
}
function Nv({ notes: e }) {
  const [t, n] = A(""), r = I(!1), o = async () => {
    if (!r.current) {
      if (!t.trim()) {
        e.close();
        return;
      }
      r.current = !0, await e.save(It, t.trim()).catch(() => {
      }), r.current = !1;
    }
  };
  return /* @__PURE__ */ $("div", { className: "reader-annotation-editor", children: [
    /* @__PURE__ */ h(
      er,
      {
        autoFocus: !0,
        rows: 3,
        value: t,
        placeholder: "写点什么（Markdown，公式写 $…$）",
        "aria-label": "笔记",
        onChange: (a) => n(a.target.value),
        onBlur: () => {
          document.hasFocus() && o();
        },
        onKeyDown: (a) => {
          Vr(a.nativeEvent) || (a.key === "Escape" || a.key === "Enter" && (a.metaKey || a.ctrlKey)) && (a.preventDefault(), a.stopPropagation(), o());
        }
      }
    ),
    e.error ? /* @__PURE__ */ $("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      e.error
    ] }) : null
  ] });
}
function _v() {
  const { activePanel: e } = He(), { annotations: t, notes: n, editing: r, setEditing: o, saver: a, setImportant: s, remove: i, bridge: c, canWrite: l } = Vt(), { open: u, draft: d, setOpen: f, close: m } = n, w = e === Wn;
  return W(() => {
    var v;
    if (!l) return [];
    const b = { saver: a, setEditing: o, setImportant: s, remove: i, bridge: c, canWrite: l }, p = (g) => {
      var S, T;
      return (T = (S = c.current).backToConversation) == null ? void 0 : T.call(S, g);
    }, k = (g) => {
      var S, T;
      return (T = (S = c.current).openCitation) == null ? void 0 : T.call(S, g);
    }, y = t.flatMap((g) => {
      var K;
      const { key: S, note: T, page: x, pane: N, y: P } = g, R = !w && r === S, E = !w && !!a.failures[S], M = R || E;
      if (!T && !M) return [];
      const L = M || !!(T && (u == null ? void 0 : u.id) === T.id), B = () => {
        o((V) => V === S ? null : V), m();
      }, C = T ? za(T.body, 80) : "正在写", z = (K = g.highlight) == null ? void 0 : K.rects.at(-1);
      return [{
        key: S,
        kind: "note",
        page: x,
        pane: N,
        y: P,
        title: C,
        ...z ? { foot: { x: z.x, y: z.y + z.h } } : null,
        label: `${T ? "笔记" : "批注"}：${C}`,
        open: L,
        toggle: (V) => {
          V ? T && (o(null), f({ id: T.id, editing: !1 })) : B();
        },
        body: (V) => {
          const Q = /* @__PURE__ */ h(
            Av,
            {
              entry: g,
              writing: M,
              focused: R,
              state: b,
              onDone: () => o((Z) => Z === S ? null : Z)
            }
          );
          return V ? T && !M ? /* @__PURE__ */ h(Vo, { note: T, anchor: T.anchor, editing: (u == null ? void 0 : u.editing) ?? !1, notes: n, important: { on: g.important, toggle: () => void s(g, !g.important) }, onBack: c.current.backToConversation ? p : void 0, onCite: k }) : /* @__PURE__ */ h("div", { className: "reader-note-card reader-floating-surface", children: Q }) : Q;
        }
      }];
    });
    return d && y.push({
      key: `note:${It}`,
      kind: "note",
      page: d.page,
      pane: d.pane,
      y: ((v = d.point) == null ? void 0 : v.y) ?? 0.04,
      title: "正在记",
      label: "正在记的这一笔",
      open: (u == null ? void 0 : u.id) === It,
      toggle: (g) => {
        g || m();
      },
      body: (g) => g ? /* @__PURE__ */ h(Vo, { note: null, anchor: d, editing: !0, notes: n }) : /* @__PURE__ */ h(Nv, { notes: n })
    }), y;
  }, [t, n, u, d, f, m, r, o, a, s, i, c, l, w]);
}
function Lv({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ $("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ h("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ h(J, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function qa(e) {
  const t = I(!1);
  return e && (t.current = !0), t.current;
}
const $v = pn(() => import("./AnnotationsPanel-BVLPW3b9.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), hu = { id: Wn, label: "批注", short: "批注", Icon: Qn, needsJob: !1, width: 340 };
function Cv() {
  const e = He(), t = e.activePanel === hu.id;
  if (!qa(t)) return null;
  const r = /* @__PURE__ */ h(Gn, { fallback: null, children: /* @__PURE__ */ h($v, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? yn(r, e.panelHost) : r;
}
function Ov() {
  const { activePanel: e, versionId: t } = He(), { removed: n, undo: r, problem: o, canWrite: a, notes: s, focus: i, bridge: c } = Vt(), l = _v(), u = W(() => a ? {
    margin: l,
    book: {
      notes: {
        state: s,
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
  } : {}, [a, l, s, t, i, c]);
  return st(u), /* @__PURE__ */ $(Ae, { children: [
    /* @__PURE__ */ h(Cv, {}),
    /* @__PURE__ */ h(Lv, { removed: n, onUndo: r }),
    o && e !== Wn ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const Dv = {
  id: "annotations",
  title: "批注",
  Component: Ov,
  panels: [hu]
};
function Lr() {
  try {
    return Je().translationVersions ?? null;
  } catch {
    return null;
  }
}
function Bv(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function Fv(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function mu(e, t, n) {
  const r = new URL(e);
  return r.searchParams.set("job_id", t), r.searchParams.delete("block_id"), n && r.searchParams.set("page_idx", `${n - 1}`), `${r.pathname}${r.search}${r.hash}`;
}
function zv({ documentId: e, jobId: t }) {
  const [n, r] = A([]), [o, a] = A(null), [s, i] = A(null);
  D(() => {
    r([]), i(null);
    const l = Lr();
    if (!l || !e) return;
    let u = !1;
    return l.list(e).then((d) => {
      u || (r(d.versions), a(d.currentVersionId), i(d.study ?? null));
    }).catch(() => {
    }), () => {
      u = !0;
    };
  }, [e, t]);
  const c = s != null && s.jobIds.includes(t) ? s.versionId : Fv(n, t, o);
  return W(() => ({ versions: n, readingVersionId: c, currentVersionId: o, study: s }), [n, c, o, s]);
}
function Hv({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, a] = A(null), [s, i] = A(""), [c, l] = A(""), u = I(0);
  D(() => {
    u.current += 1, a(null), i(""), l("");
  }, [e, t]);
  const d = _((w) => {
    const b = Lr(), p = n.find((y) => y.versionId === w);
    if (!b || !p || !e) return;
    const k = ++u.current;
    i(w), l(""), (async () => {
      const y = Je(), v = await b.resolveJob(e, w);
      if (!v) throw new Error("这一份还没有能读的译文。");
      const g = await y.loadReaderPayload(v, { includeOptionalArtifacts: !0 }), S = y.resolveReaderTranslatedPdfUrl(g.jobPayload, g.manifestPayload);
      if (!S) throw new Error("这一份没有译文 PDF。");
      return { versionId: w, name: p.name, jobId: v, url: S, regions: Bv($c(g.regionsPayload)) };
    })().then((y) => {
      k === u.current && a(y);
    }).catch((y) => {
      k === u.current && l((y == null ? void 0 : y.message) || "这一份打不开。");
    }).finally(() => {
      k === u.current && i("");
    });
  }, [e, n]), f = _(() => {
    u.current += 1, a(null), i(""), l("");
  }, []), m = _(async () => {
    var p, k;
    const w = Lr();
    if (!w || !o || !e) return;
    try {
      await w.select(e, o.versionId);
    } catch (y) {
      l((y == null ? void 0 : y.message) || "换不过去，请稍后再试。");
      return;
    }
    const b = (p = globalThis.location) == null ? void 0 : p.href;
    b && ((k = globalThis.history) == null || k.replaceState(globalThis.history.state, "", mu(b, o.jobId))), a(null);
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
function Uv(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: Sf,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(nb, { compare: e, onDone: t })
  } : null;
}
function jv(e) {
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
function Wv() {
  var i;
  const e = He(), t = Hv({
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
  const s = W(() => {
    const c = Uv(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: jv(t) };
  }, [t]);
  return st(s), null;
}
const qv = { id: "compare", title: "对比版本", Component: Wv }, ea = "data-page-surface", ta = /* @__PURE__ */ new WeakMap();
function Kv(e, t) {
  return ta.set(e, t), e.setAttribute(ea, ""), () => {
    ta.delete(e), e.removeAttribute(ea);
  };
}
function zt(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${ea}]`);
  return t ? ta.get(t) ?? null : null;
}
function qn(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = zt(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function pu(e) {
  return !e || e.isCollapsed || !e.rangeCount ? [] : gu(e.getRangeAt(0));
}
function gu(e) {
  var s;
  const t = e.commonAncestorContainer, n = t.nodeType === 3 ? [t] : (() => {
    const i = [], c = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let l = c.nextNode(); l; l = c.nextNode()) e.intersectsNode(l) && i.push(l);
    return i;
  })(), r = [], o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const c = (s = i.parentElement) == null ? void 0 : s.closest(Go);
    if (!c) continue;
    const l = c.closest(`.${mt}`) ?? c;
    let u = o.get(l);
    u || (u = l.getBoundingClientRect(), o.set(l, u));
    const d = document.createRange();
    if (d.selectNodeContents(i), i === e.startContainer && d.setStart(i, e.startOffset), i === e.endContainer && d.setEnd(i, e.endOffset), !!d.toString().trim())
      for (const f of d.getClientRects()) {
        const m = Math.max(f.left, u.left), w = Math.min(f.right, u.right);
        w - m > 0.5 && r.push({ left: m, top: f.top, right: w, bottom: f.bottom });
      }
  }
  const a = t.nodeType === 1 ? t : t.parentElement;
  for (const i of (a == null ? void 0 : a.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!e.intersectsNode(i)) continue;
    const c = i.getBoundingClientRect();
    c.width > 0.5 && r.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return Ow(r);
}
const hr = (e) => Math.min(1, Math.max(0, e));
function yu(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, a = (r.top + r.bottom) / 2, s = t.find((f) => o >= f.left && o <= f.left + f.width && a >= f.top && a <= f.top + f.height);
    if (!s || s.width <= 0 || s.height <= 0) continue;
    const i = hr((r.left - s.left) / s.width), c = hr((r.top - s.top) / s.height), l = { x: i, y: c, w: hr((r.right - s.left) / s.width) - i, h: hr((r.bottom - s.top) / s.height) - c };
    if (l.w <= 0 || l.h <= 0) continue;
    const u = `${s.pane}:${s.page}`, d = n.get(u) ?? { page: s.page, pane: s.pane, rects: [] };
    d.rects.push(l), n.set(u, d);
  }
  return [...n.values()];
}
function Ht(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(Wr)) || 0;
  return {
    page: Number(e.getAttribute(_e)) || 0,
    pane: e.getAttribute(Le) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function Gr(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = pu(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${_e}][${Le}]`)) {
    const a = Ht(o);
    a && r.push(a);
  }
  return yu(n, r);
}
const Si = 4, Vv = 0.25;
function Xv(e, t, n) {
  const r = [];
  for (const i of [...e].sort((c, l) => c - l)) {
    const c = r[r.length - 1];
    c && i - c.left <= Si ? c.count += 1 : r.push({ left: i, count: 1 });
  }
  const o = Math.max(0, ...r.map(({ count: i }) => i));
  if (o < 3) return null;
  const a = [];
  for (const { left: i, count: c } of r)
    c < Math.max(3, o * 0.35) || (!a.length || i - a[a.length - 1] > n * Vv) && a.push(i);
  const s = a.filter((i) => i <= t + Si).pop();
  return s === void 0 ? null : { left: s, first: s === a[0] };
}
const Yv = ".textLayer", Ti = 8, Jv = 36, Ei = 56, Gv = 56, Zv = 28, Qv = 18, e0 = 54;
function bu(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Ct(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Bw(n);
  if (!r) return null;
  const o = lu(e);
  if (!o) return null;
  const a = r.closest(`[${_e}]`);
  return {
    text: o,
    page: Math.max(1, Number(a == null ? void 0 : a.getAttribute(_e)) || 1),
    pane: (a == null ? void 0 : a.getAttribute(Le)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function t0(e) {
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
async function Ka({ text: e, page: t, pane: n }) {
  const r = await t0(e);
  return r && Ca({ text: e, page: t, pane: n }), r;
}
const wu = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function n0() {
  const e = Ct();
  return e ? [{ key: "copy", label: "复制", hint: wu ? "⌘C" : "Ctrl+C", onSelect: () => {
    Ka(e);
  } }] : [];
}
function r0(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function o0(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), a = o.top + o.height / 2;
    return n && Math.abs(a - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: a, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function a0(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function xi(e, t) {
  const n = bu(e), r = n == null ? void 0 : n.closest(Yv), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const a = r0(r), s = a.indexOf(o);
  if (s < 0) return null;
  const i = Math.max(0, s - 60), c = a.slice(i, Math.min(a.length, s + 61)), l = Cw(o0(c), s - i);
  if (!l) return null;
  const u = a0(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function s0(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = xi(t.startContainer, "start"), r = xi(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function i0(e, t, n) {
  var c, l;
  const r = e.closest(`[${_e}]`), o = r == null ? void 0 : r.closest(`.${mt}`);
  if (!r || !o || r.closest("[data-reader-spread]") || (c = globalThis.matchMedia) != null && c.call(globalThis, "(pointer: coarse)").matches) return null;
  const a = r.getBoundingClientRect();
  if (((l = n.current) == null ? void 0 : l.layer) !== e || Math.abs(n.current.width - a.width) > 1) {
    const u = [...e.querySelectorAll("span, text")].flatMap((d) => {
      const f = d.getBoundingClientRect();
      return f.width > 1 && f.height > 1 ? [f.left - a.left] : [];
    });
    n.current = { layer: e, width: a.width, lefts: u };
  }
  const s = Xv(n.current.lefts, t - a.left, a.width);
  if (!(s != null && s.first)) return null;
  const i = a.left + s.left - Qv;
  return i - Math.max(a.left, o.getBoundingClientRect().left) >= e0 ? i : null;
}
function c0({ menuItemsAt: e }) {
  const t = I(null), n = I(!1), r = I(!1), o = I(0), a = I(e);
  a.current = e;
  const [s, i] = A(null), c = I(null), l = I(null), u = _(() => {
    var P;
    o.current = 0;
    const f = t.current;
    if (!f) return;
    const m = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null, w = pu(m), b = w.length && m ? zt(bu(m.getRangeAt(0).startContainer)) : null, p = b ? w.flatMap((R) => b.project(R) ?? []) : w, k = b ? [] : p, y = f.getBoundingClientRect();
    for (; f.children.length > k.length; ) f.lastElementChild.remove();
    if (k.forEach((R, E) => {
      const M = f.children[E] ?? f.appendChild(document.createElement("div"));
      M.className = "reader-selection-band", M.style.left = `${R.left - y.left}px`, M.style.top = `${R.top - y.top}px`, M.style.width = `${R.right - R.left}px`, M.style.height = `${R.bottom - R.top}px`;
    }), !n.current) return;
    const v = Ct(m);
    if (!v || !p.length) {
      n.current = !1, i(null);
      return;
    }
    const g = p[0], S = p[p.length - 1], T = (Math.min(...p.map((R) => R.left)) + Math.max(...p.map((R) => R.right))) / 2 - y.left, x = g.top - y.top - Ti - Jv, N = b ? null : i0(v.layer, g.left, l);
    i((R) => {
      var B;
      const E = R && R.text === v.text ? R.actions : a.current({
        target: v.layer,
        clientX: (w[0].left + w[0].right) / 2,
        clientY: (w[0].top + w[0].bottom) / 2,
        page: v.page
      }).filter((C) => C.inSelectionBar), M = N !== null;
      let L = { left: 0, top: 0 };
      if (M) {
        const C = (E.length + 1) * Zv, z = (g.top + g.bottom) / 2 - y.top;
        L = { left: N - y.left, top: Math.min(Math.max(z - C / 2, Ei), y.height - C - Gv) };
      } else {
        const C = ((B = c.current) == null ? void 0 : B.offsetWidth) || 220;
        L = { left: Math.min(Math.max(T, C / 2 + 8), y.width - C / 2 - 8), top: x >= Ei ? x : S.bottom - y.top + Ti };
      }
      return R && R.text === v.text && R.aside === M && Math.abs(R.left - L.left) < 0.5 && Math.abs(R.top - L.top) < 0.5 ? R : { aside: M, ...L, text: v.text, page: v.page, pane: v.pane, actions: E };
    });
  }, []), d = _(() => {
    o.current || (o.current = requestAnimationFrame(u));
  }, [u]);
  return D(() => {
    const f = t.current, m = f == null ? void 0 : f.parentElement, w = f == null ? void 0 : f.closest(`.${ll}`);
    if (!f || !m) return;
    const b = () => {
      w && delete w.dataset.selectPane;
    }, p = (g) => {
      var x, N, P;
      const S = g.target;
      if (S && ((x = c.current) != null && x.contains(S))) return;
      n.current = !1, i(null);
      const T = (P = (N = S == null ? void 0 : S.closest) == null ? void 0 : N.call(S, `[${_e}][${Le}]`)) == null ? void 0 : P.getAttribute(Le);
      r.current = !!(T || zt(S)) && g.button === 0, w && T && g.button === 0 && (w.dataset.selectPane = T);
    }, k = (g) => {
      var x;
      b();
      const S = r.current;
      if (r.current = !1, g.button !== 0 || !S) return;
      const T = ((x = globalThis.getSelection) == null ? void 0 : x.call(globalThis)) ?? null;
      Ct(T) && (s0(T), n.current = !0, d());
    }, y = (g) => {
      const S = Ct();
      !S || !g.clipboardData || (g.clipboardData.setData("text/plain", S.text), g.preventDefault(), Ca({ text: S.text, page: S.page, pane: S.pane }));
    }, v = (g) => {
      g.key === "Escape" && n.current && (g.stopPropagation(), n.current = !1, i(null));
    };
    return m.addEventListener("pointerdown", p, !0), window.addEventListener("pointerup", k), window.addEventListener("pointercancel", b), document.addEventListener("selectionchange", d), document.addEventListener("copy", y), document.addEventListener("keydown", v), m.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      b(), o.current && cancelAnimationFrame(o.current), m.removeEventListener("pointerdown", p, !0), window.removeEventListener("pointerup", k), window.removeEventListener("pointercancel", b), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", y), document.removeEventListener("keydown", v), m.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ $(Ae, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    s ? /* @__PURE__ */ h(
      l0,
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
function l0({ bar: e, onDone: t, ref: n }) {
  const [r, o] = A(!1);
  return D(() => {
    if (!r) return;
    const a = setTimeout(() => o(!1), 1200);
    return () => clearTimeout(a);
  }, [r]), /* @__PURE__ */ $(
    "div",
    {
      ref: n,
      className: "reader-selection-bar",
      "data-aside": e.aside ? "true" : void 0,
      role: "toolbar",
      "aria-label": "选中的字",
      style: { left: e.left, top: e.top },
      onPointerDown: (a) => a.preventDefault(),
      children: [
        /* @__PURE__ */ $(
          J,
          {
            className: "reader-selection-action",
            title: wu ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              Ka(e).then((a) => o(a));
            },
            children: [
              r ? /* @__PURE__ */ h(Hn, { ...Me, "aria-hidden": !0 }) : /* @__PURE__ */ h(zr, { ...Me, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((a) => {
          const s = a.icon ?? Ta;
          return /* @__PURE__ */ $(
            J,
            {
              className: "reader-selection-action",
              title: a.disabled || (a.hint ? `${a.label}（${a.hint}）` : a.label),
              disabled: !!a.disabled,
              onClick: () => {
                t(), a.onSelect();
              },
              children: [
                /* @__PURE__ */ h(s, { ...Me, "aria-hidden": !0 }),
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
function Rn(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function yo(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const a = e[o];
    if (a.rects.some((s) => t >= s.x - r && t <= s.x + s.w + r && n >= s.y - r && n <= s.y + s.h + r)) return a;
  }
  return null;
}
function u0(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((a) => a.page === t && a.pane === n && a.text.trim() === o) ?? null;
}
const d0 = 4e3, Mi = 146;
function vu(e, t) {
  const n = Ct();
  if (!n) return null;
  const r = Gr().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, d0), a = r.map((i) => u0(t.highlights, i.page, i.pane, o));
  return { mark: (i = !1) => {
    var l, u;
    const c = r.map(async (d, f) => {
      const m = d.pane;
      if (a[f]) return a[f];
      const w = d.rects[0], b = Jr(e.regions, e.metadata, m, d.page, { x: w.x + Math.min(w.w, 0.01), y: w.y + w.h / 2 });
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
  }, sames: a, done: a.every(Boolean) };
}
function f0(e, t, n = null) {
  const r = vu(e, t);
  if (!r) return [];
  const { done: o, mark: a, sames: s } = r, i = s.every((c) => c == null ? void 0 : c.important);
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: Tf,
    onSelect: () => {
      o || a();
    }
  }, {
    key: "important",
    label: i ? "取消重点" : "标为重点",
    inSelectionBar: i ? "取消重点" : "重点",
    icon: i ? Zn : Hr,
    onSelect: () => {
      for (const c of a(!0)) c.then((l) => {
        if (l && l.important === i) return t.setImportant(l.id, !i);
      });
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: Qn,
    onSelect: () => void a()[0].then((c) => {
      c && n(c);
    })
  }] : []];
}
function h0({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const a = I(null), s = I(0), c = r !== null && (o.current !== r.serial || s.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return D(() => {
    if (!c) return;
    const u = r.serial;
    if (s.current === u) return;
    const d = setTimeout(() => {
      var f, m, w;
      o.current = u, s.current = u, (w = (m = (f = a.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : m.scrollIntoView) == null || w.call(m, { block: "center", behavior: "smooth" });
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
function m0({ picked: e, important: t, onAnnotate: n, onImportant: r, onRemove: o, onClose: a }) {
  const [s, i] = A(!1);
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
          /* @__PURE__ */ h(Qn, { ...Me, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ $(J, { className: "reader-selection-action", title: t ? "不再是重点" : "标成重点：右边的尺子上画一条黄线、写着名字", onClick: r, children: [
          t ? /* @__PURE__ */ h(Zn, { ...Me, "aria-hidden": !0 }) : /* @__PURE__ */ h(Hr, { ...Me, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: t ? "取消重点" : "重点" })
        ] }),
        /* @__PURE__ */ $(J, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          Ka(e.highlight).then((c) => {
            i(c), c && setTimeout(a, 600);
          });
        }, children: [
          /* @__PURE__ */ h(zr, { ...Me, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: s ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ $(J, { className: "reader-selection-action", title: "删除这条高亮", onClick: o, children: [
          /* @__PURE__ */ h(Ur, { ...Me, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function p0() {
  const e = He(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: a, point: s, annotate: i, setImportant: c, remove: l } = Vt(), [u, d] = A(null), f = I(0), m = I(!1);
  m.current = !!u;
  const { shellEl: w, versionId: b } = e;
  D(() => {
    if (!w || !r) return;
    const R = w.closest(".reader-stage") ?? w, E = (B) => {
      var Z, oe, ee, ve;
      if (B.button !== 0 || ((oe = (Z = globalThis.getSelection) == null ? void 0 : Z.call(globalThis)) == null ? void 0 : oe.isCollapsed) === !1) return;
      const C = qn(B), z = (ve = (ee = C.target) == null ? void 0 : ee.closest) == null ? void 0 : ve.call(ee, `[${_e}][${Le}]`), K = z ? Ht(z) : null;
      if (!K) {
        zt(C.target) && d(null);
        return;
      }
      const V = Rn(t.highlights, K.page, K.pane, b), Q = yo(V, (C.clientX - K.left) / K.width, (C.clientY - K.top) / K.height);
      d(Q ? { highlight: Q, left: Math.max(Mi, Math.min(B.clientX, globalThis.innerWidth - Mi)), top: Math.max(8, B.clientY - 42) } : null), Q && s(`highlight:${Q.id}`, "page");
    }, M = () => d(null), L = (B) => {
      B.key !== "Escape" || !m.current || (B.stopPropagation(), M());
    };
    return R.addEventListener("click", E), R.addEventListener("scroll", M, { capture: !0, passive: !0 }), document.addEventListener("keydown", L), () => {
      R.removeEventListener("click", E), R.removeEventListener("scroll", M, { capture: !0 }), document.removeEventListener("keydown", L);
    };
  }, [w, r, t.highlights, b, s]);
  const { highlights: p, add: k, setImportant: y, remove: v } = t, { regions: g, metadata: S } = e, T = _((R) => {
    var K, V;
    const E = f0({ regions: g, metadata: S, versionId: b }, { highlights: p, add: k, setImportant: y }, o ? i : null);
    if (E.length) return E;
    const M = qn(R), L = (V = (K = M.target) == null ? void 0 : K.closest) == null ? void 0 : V.call(K, `[${_e}][${Le}]`), B = L ? Ht(L) : null, C = B ? yo(Rn(p, B.page, B.pane, b), (M.clientX - B.left) / B.width, (M.clientY - B.top) / B.height) : null, z = C ? n.find(({ highlight: Q }) => (Q == null ? void 0 : Q.id) === C.id) : null;
    return z ? [{
      key: "important",
      label: z.important ? "取消重点" : "标为重点",
      icon: z.important ? Zn : Hr,
      onSelect: () => void c(z, !z.important)
    }] : [];
  }, [g, S, b, p, k, y, o, i, n, c]), x = W(() => ({
    mark: async () => {
      const R = vu({ regions: g, metadata: S, versionId: b }, { highlights: p, add: k });
      return R ? (await Promise.all(R.mark())).filter((M, L) => !!M && !R.sames[L]) : [];
    },
    at: (R, E, M, L) => yo(Rn(p, R, E, b), M, L),
    erasable: ({ id: R }) => !R.startsWith("pending-") && !n.some(({ highlight: E, note: M }) => (E == null ? void 0 : E.id) === R && M),
    remove: ({ id: R }) => v(R),
    restore: ({ id: R, createdAt: E, ...M }) => k(M)
  }), [g, S, b, p, k, v, n]), N = W(() => r ? {
    menuItems: T,
    pageLayer: ({ page: R, pane: E, width: M, height: L, active: B }) => B && E !== "compare" ? /* @__PURE__ */ h(h0, { highlights: Rn(p, R, E, b), width: M, height: L, focus: a, shown: f }) : null,
    book: {
      marker: x,
      paint: (R, E) => Rn(p, R, E, b).map(({ id: M, rects: L }) => ({
        kind: "highlight",
        id: M,
        rects: L,
        pointed: (a == null ? void 0 : a.from) === "list" && a.key === `highlight:${M}` ? a.serial : void 0
      }))
    }
  } : {}, [r, T, p, b, a, x]);
  st(N);
  const P = u ? n.find(({ highlight: R }) => (R == null ? void 0 : R.id) === u.highlight.id) : null;
  return /* @__PURE__ */ $(Ae, { children: [
    u ? /* @__PURE__ */ h(
      m0,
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
const g0 = { id: "highlights", title: "高亮", Component: p0 }, y0 = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', mr = 1.5;
function b0(e, t) {
  const n = Ke(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function w0(e) {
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
function v0({ page: e, width: t, height: n, regions: r, metadata: o, text: a, arrivedAt: s }) {
  const { items: i, scale: c } = W(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((m, w) => (m.readingOrder ?? 0) - (w.readingOrder ?? 0));
    for (const m of d) {
      const w = b0(m, a);
      if (!w) continue;
      const b = tt(m, o, "source");
      if (!b || b.box.page !== e) continue;
      const p = nt(b, t, n);
      !p || p.width < 2 || p.height < 2 || (!u && ((f = b.pageSize) != null && f.width) && (u = t / b.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: m.itemId,
          translatedText: w.content,
          status: "html",
          kind: w.kind,
          sourceText: m.source.text || "",
          typography: a === "source" && w.kind !== "display_formula" ? { font_family: y0 } : void 0,
          rect: {
            left: p.left - mr,
            top: p.top - mr,
            width: p.width + mr * 2,
            height: p.height + mr * 2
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
      children: /* @__PURE__ */ h(Oa, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const k0 = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], Ri = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function S0() {
  var T;
  const e = He(), [t, n] = A(null), [r, o] = A(0), [a, s] = A(!1), i = W(() => w0(e.regions), [e.regions]), c = Uh(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", m = ((T = l == null ? void 0 : l.source.background) == null ? void 0 : T.url) || "", [w, b] = A(null);
  D(() => {
    if (b(null), !m) return;
    const x = new AbortController();
    return rl(m, x.signal).then((N) => {
      !x.signal.aborted && N && b(N);
    }).catch((N) => {
      x.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", N);
    }), () => x.abort();
  }, [m]);
  const p = !e.sourceOnly, { metadata: k, visibleMode: y, setWorkspace: v, translatedPane: g } = e, S = W(() => {
    const x = (N) => {
      n(N), o(Date.now()), N && y === "translated" && v("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: Ef,
        pressed: !!t,
        popup: (N) => /* @__PURE__ */ $("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          k0.filter((P) => P.value !== "translated" || p).map((P) => /* @__PURE__ */ h(
            J,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === P.value,
              title: P.hint,
              onClick: () => {
                x(P.value), N();
              },
              children: P.label
            },
            P.label
          )),
          t === "translated" && d ? /* @__PURE__ */ $(Ae, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ $("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              Ri[d.reason] || Ri.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ h(
              J,
              {
                className: "reader-html-page-choice",
                title: "照排版引擎重新排一次版面（不重新翻译、不花钱），排好自动换上，和译文 PDF 一样",
                onClick: () => {
                  u(), N();
                },
                children: "生成 HTML 排版"
              }
            ) : null
          ] }) : null,
          t === "translated" && f ? /* @__PURE__ */ $(Ae, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          g.canHtml ? /* @__PURE__ */ $(Ae, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              J,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": g.usePdf,
                title: "译文栏现在用 HTML 画（原文 PDF 加排版引擎的版面，不下载译文 PDF）；勾上照旧用译文 PDF",
                onClick: () => {
                  g.setUsePdf(!g.usePdf), N();
                },
                children: "译文栏用 PDF"
              }
            )
          ] }) : null,
          l ? /* @__PURE__ */ $(Ae, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              J,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": a,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  s((P) => !P), t || x("translated"), N();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: N, width: P, height: R, pane: E, active: M }) => !M || E !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ h(
        Ba,
        {
          source: l.source,
          page: N,
          width: P,
          height: R,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: a,
          backgroundPdf: w
        }
      ) : /* @__PURE__ */ h(
        v0,
        {
          page: N,
          width: P,
          height: R,
          regions: i.get(N) ?? [],
          metadata: k,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, k, p, y, v, l, a, d, f, u, w, g]);
  return st(S), null;
}
const T0 = { id: "html-page", title: "HTML 页", Component: S0 };
function ku(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function na(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = ku(e, t), r.fillRect(0, 0, 1, 1);
  const [o, a, s] = r.getImageData(0, 0, 1, 1).data;
  return [o, a, s];
}
const Zr = ["danger", "accent", "ok"], Su = [
  { key: "danger", picture: "pen", label: "红色钢笔" },
  { key: "accent", picture: "pen", label: "墨色钢笔" },
  { key: "ok", picture: "pen", label: "绿色钢笔" },
  { key: "pencil", picture: "pencil", label: "铅笔" },
  { key: "highlighter", picture: "highlighter", label: "荧光笔" },
  { key: "eraser", picture: "eraser", label: "橡皮" }
];
function Qr(e) {
  return e != null && e.tool ? e.tool === "pen" ? Zr.includes(e.color) ? e.color : "danger" : e.tool : null;
}
function Tu(e, t) {
  !t || t === Qr(e) ? e.setTool(null) : Zr.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const Eu = (e, t) => Zr.includes(e) ? na(`var(--${e})`, t) : [0, 0, 0];
function E0({ tool: e, picture: t }) {
  const n = I(null);
  return D(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", Eu(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ h("canvas", { ref: n, "aria-hidden": !0 });
}
function xu({ ink: e, titles: t, onPick: n }) {
  const r = Qr(e);
  return /* @__PURE__ */ h(Ae, { children: Su.map(({ key: o, picture: a, label: s }) => /* @__PURE__ */ h(
    J,
    {
      className: "reader-ink-pen",
      "aria-label": s,
      title: (t == null ? void 0 : t[o]) ?? s,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        Tu(e, o), n == null || n();
      },
      children: /* @__PURE__ */ h(E0, { tool: o, picture: a })
    },
    o
  )) });
}
function x0(e) {
  const t = Qr(e), [n, r] = A(null);
  return D(() => {
    var s;
    const o = (s = Su.find(({ key: i }) => i === t)) == null ? void 0 : s.picture;
    if (!t || !o) return;
    let a = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, Eu(t, document.body))).then((i) => {
      a || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function M0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function R0({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ $(Ae, { children: [
    /* @__PURE__ */ h(xu, { ink: e, onPick: r }),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(J, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(jc, { ...Te, "aria-hidden": !0 }) }),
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
        children: /* @__PURE__ */ h(ht, { ...Te, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function Pi({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(R0, { ink: e, page: t, onPick: n }) });
}
function P0(e) {
  const t = I(e);
  t.current = e, D(() => {
    const n = (r) => {
      if (M0(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const I0 = "danger", ra = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function Mu(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const Ii = 0.015, oa = "retainpdf.reader.ink.v1:";
function Ai(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(oa + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function A0(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(oa + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(oa + e);
    } catch {
    }
}
function Ru(e, t, n, r, o, a) {
  const s = Ii * Ii;
  return e.filter((i) => Va(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * a) ** 2 <= s)).map((i) => i.id);
}
function Va(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function Pu(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function N0(e) {
  const [t, n] = A(null), [r, o] = A(I0), [a, s] = A(() => Ai(e)), i = I(a), c = I([]);
  D(() => {
    const p = Ai(e);
    i.current = p, s(p), c.current = [];
  }, [e]);
  const l = _((p) => {
    i.current = p, s(p), A0(e, p);
  }, [e]), u = _((p) => {
    const k = i.current, y = p(k);
    y !== k && (c.current = [...c.current.slice(-49), k], l(y));
  }, [l]), d = _((p) => {
    if (p.points.length < 1) return "";
    const k = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((y) => [...y, { ...p, id: k }]), k;
  }, [u]), f = _((p) => {
    u((k) => [...k, ...p.filter((y) => !k.some(({ id: v }) => v === y.id))]);
  }, [u]), m = _((p) => {
    p.length && u((k) => k.filter((y) => !p.includes(y.id)));
  }, [u]), w = _((p) => {
    u((k) => k.some((y) => y.page === p) ? k.filter((y) => y.page !== p) : k);
  }, [u]), b = _(() => {
    const p = c.current.pop();
    p && l(p);
  }, [l]);
  return W(
    () => ({ tool: t, color: r, strokes: a, setTool: n, setColor: o, add: d, restore: f, erase: m, undo: b, clearPage: w }),
    [t, r, a, d, f, m, b, w]
  );
}
const _0 = "reader-ink-layer";
function L0(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([a, s]) => `${(a * t).toFixed(1)} ${(s * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function Ni({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: L0(e.points, t, n),
      style: { stroke: Mu(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function $0({ page: e, pane: t, width: n, height: r, ink: o, cursor: a }) {
  const [s, i] = A(null), c = I(!1), l = o.strokes.filter((k) => Va(k, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (k) => {
    const y = k.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (k.clientX - y.left) / Math.max(1, y.width))),
      Math.min(1, Math.max(0, (k.clientY - y.top) / Math.max(1, y.height)))
    ];
  }, m = (k, y) => o.erase(Ru(o.strokes, e, t, k, y, r / Math.max(1, n))), w = (k) => {
    if (!o.tool || k.button !== 0) return;
    k.preventDefault(), k.stopPropagation(), k.currentTarget.setPointerCapture(k.pointerId), c.current = !0;
    const [y, v] = f(k);
    o.tool === "eraser" ? m(y, v) : i([[y, v]]);
  }, b = (k) => {
    if (!c.current || !o.tool) return;
    k.stopPropagation();
    const [y, v] = f(k);
    o.tool === "eraser" ? m(y, v) : i((g) => g ? Pu(g, y, v) : [[y, v]]);
  }, p = (k) => {
    c.current && (c.current = !1, k.stopPropagation(), s && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: ra[o.tool], points: s }), i(null));
  };
  return /* @__PURE__ */ $(
    "svg",
    {
      className: _0,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && a ? { cursor: a } : void 0,
      onPointerDown: w,
      onPointerMove: b,
      onPointerUp: p,
      onPointerCancel: p,
      children: [
        l.map((k) => /* @__PURE__ */ h(Ni, { stroke: k, width: n, height: r }, k.id)),
        s && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(Ni, { stroke: { tool: o.tool, color: d, width: ra[o.tool], points: s }, width: n, height: r }) : null
      ]
    }
  );
}
const C0 = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function O0(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: Ss,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ $("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h(Ss, { ...Te }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: Mu(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (n) => /* @__PURE__ */ h(Pi, { ink: e, onPick: n })
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ h(Pi, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: a, active: s }) => s ? /* @__PURE__ */ h($0, { page: n, pane: r, width: o, height: a, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => Va(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: C0
  };
}
function D0() {
  const e = He(), t = N0(e.resetKey);
  P0(t);
  const n = x0(t), r = W(() => O0(t, n), [t, n]);
  return st(r), null;
}
const B0 = { id: "ink", title: "画笔", Component: D0 }, F0 = pn(() => import("./ReaderMarkdownPanel-C6mQLG8g.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), Iu = { id: "markdown", label: "Markdown", short: "MD", Icon: xf, needsJob: !0 };
function z0() {
  const e = He(), t = e.activePanel === Iu.id;
  if (!qa(t)) return null;
  const r = /* @__PURE__ */ h(Gn, { fallback: null, children: /* @__PURE__ */ h(F0, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? yn(r, e.panelHost) : r;
}
const H0 = {
  id: "markdown",
  title: "Markdown",
  Component: z0,
  panels: [Iu]
}, U0 = /* @__PURE__ */ new Set(["metadata", "table_of_contents", "reference_entry", "page_number", "header", "footer", "page_header", "page_footer", "aside_text", "formula_number"]), j0 = /* @__PURE__ */ new Set(["title", "heading", "doc_title", "paragraph_title"]), Au = (e) => `${e.subType || ""}`.toLowerCase();
function Nu(e, t) {
  const n = `${e.source.text || e.markdown || ""}`.trim(), r = t === "translated" && `${e.translatedBlockText || e.translated.text || ""}`.trim() || n;
  return Ke(e) === "formula" && r ? `$$${Cc(r)}$$` : r;
}
function W0(e, t) {
  return e.flatMap((n) => {
    const r = Au(n);
    if (U0.has(r) || Ke(n) === "figure" && !n.source.text.trim()) return [];
    const o = Nu(n, t);
    return o ? [{ ref: n.itemId, page: (t === "translated" ? n.translated : n.source).page, text: o, ...j0.has(r) || n.headingLevel ? { heading: !0 } : {} }] : [];
  });
}
function sP(e) {
  return e.map((t) => ({ ref: t.itemId, page: t.source.page, sub: Au(t) || (t.headingLevel ? "heading" : t.regionType), text: Nu(t, "source") }));
}
function _u(e, t, n) {
  const r = tt(e, t, n), o = r ? nt(r, 1, 1) : null;
  return r && o ? { page: r.box.page, rect: { x: o.left, y: o.top, w: o.width, h: o.height } } : null;
}
function q0(e, t, n) {
  return e.flatMap((r) => n.some(({ page: a, pane: s, rects: i }) => {
    if (s !== "source" && s !== "translated") return !1;
    const c = _u(r, t, s);
    return (c == null ? void 0 : c.page) === a && i.some((l) => {
      const u = l.y + l.h / 2;
      return u > c.rect.y && u < c.rect.y + c.rect.h && l.x < c.rect.x + c.rect.w && l.x + l.w > c.rect.x;
    });
  }) ? [r.itemId] : []);
}
function Xa(e, { regions: t, metadata: n, visibleMode: r }) {
  const o = e.pane ?? "source", a = r === "compare" ? o : r, s = _u(t.find((i) => i.itemId === e.ref), n, a);
  return { ref: e.ref, pane: a, page: (s == null ? void 0 : s.page) ?? e.page, box: (s == null ? void 0 : s.rect) ?? null, quote: a === o ? e.quote : "" };
}
function K0(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const o of e) {
    const a = t(o.id);
    if (a === null || !o.sources.length) continue;
    const s = Xa(o.sources[0], n);
    if (!s.box) continue;
    const i = `${s.pane}:${s.ref}`, c = r.get(i) ?? { key: i, page: s.page, pane: s.pane, box: s.box, ids: [], left: 0 };
    a ? c.ids.push(o.id) : c.ids.splice(c.left, 0, o.id), c.left += a ? 0 : 1, r.set(i, c);
  }
  return [...r.values()];
}
function iP(e, t, n) {
  const r = e.length ? La(e).flatMap((o) => o.page ? [{ title: o.title, page: o.page, level: o.level }] : []) : t.flatMap((o) => o.headingLevel ? [{ title: o.source.text.replace(/\s+/g, " ").trim(), page: o.source.page, level: o.headingLevel }] : []);
  return r.flatMap((o, a) => {
    if (o.page > n) return [];
    const s = r.slice(a + 1).find((i) => i.level <= o.level);
    return !s || s.page >= n ? [{ title: o.title, from: o.page, to: (s == null ? void 0 : s.page) ?? Number.MAX_SAFE_INTEGER, level: o.level }] : [];
  }).sort((o, a) => a.level - o.level || a.from - o.from).map(({ title: o, from: a, to: s }) => ({ title: o, from: a, to: s }));
}
function V0({ body: e, inline: t = !1, className: n = "" }) {
  const r = I(null);
  return Jl(r, e, { inline: t }), /* @__PURE__ */ h("div", { ref: r, className: `reader-quiz-text ${n}`.trim() });
}
const X0 = (e) => e.replace(/[*_`$]/g, "").replace(/\s+/g, " ").trim();
function Y0({ questions: e, left: t, onAgain: n }) {
  return /* @__PURE__ */ $(Ae, { children: [
    e.map((r, o) => /* @__PURE__ */ $("div", { className: "reader-margin-stem", "data-left": o < t ? "true" : void 0, children: [
      /* @__PURE__ */ h(V0, { inline: !0, body: r.stem }),
      /* @__PURE__ */ h("span", { className: "reader-margin-quiet", children: o < t ? "还不会" : "会了" })
    ] }, r.id)),
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(J, { className: "reader-margin-word", onClick: n, children: "再做一遍" }) })
  ] });
}
function J0({ dots: e, questions: t, open: n, setOpen: r, onOpen: o }) {
  const a = new Map(t.map((s) => [s.id, s]));
  return e.map((s) => {
    var u;
    const i = `quiz:${s.key}`, c = s.ids.flatMap((d) => a.get(d) ?? []), l = () => {
      r(null), o(s);
    };
    return {
      key: i,
      kind: "quiz",
      page: s.page,
      pane: s.pane,
      y: s.box.y,
      title: X0(((u = c[0]) == null ? void 0 : u.stem) ?? ""),
      meta: s.left ? `${s.ids.length > 1 ? `${s.left} 题` : ""}还不会` : "会了",
      label: `做过 ${s.ids.length} 题${s.left ? `，${s.left} 题还不会` : "，都会了"}`,
      open: n === i,
      toggle: (d) => r(d ? i : null),
      body: () => /* @__PURE__ */ h(Y0, { questions: c, left: s.left, onAgain: l }),
      away: l
    };
  });
}
function G0({ marks: e, width: t, height: n }) {
  return e.length ? /* @__PURE__ */ h("div", { className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap(({ rects: r }) => r).map((r, o) => /* @__PURE__ */ h("div", { className: "reader-highlight", style: { left: r.x * t, top: r.y * n, width: r.w * t, height: r.h * n } }, o)) }) : null;
}
const pr = { questions: [], attempts: [] }, bo = (e) => (e instanceof Error ? e.message : String(e)) || "浏览器没存成";
function Gt(e, t) {
  const n = (r, o = []) => {
    if (!o.length) return r;
    const a = new Set(o.map(({ id: s }) => s));
    return [...r.filter(({ id: s }) => !a.has(s)), ...o];
  };
  return { questions: n(e.questions, t.questions), attempts: n(e.attempts, t.attempts) };
}
function Z0(e, t, n) {
  const [r, o] = A(pr), [a, s] = A("loading"), [i, c] = A(""), l = I(pr), u = I(null), d = I(t);
  d.current = t;
  const f = _(async () => {
    if (!(!e || !t)) {
      s("loading");
      try {
        const S = await e.load(t);
        if (d.current !== t) return;
        o((T) => Gt(S, T)), s("ready"), c("");
      } catch (S) {
        if (d.current !== t) return;
        s("failed"), c(`以前的题没读出来：${bo(S)}`);
      }
    }
  }, [e, t]);
  D(() => {
    o(pr), c(""), f();
  }, [f]);
  const m = _(() => {
    if (!e || u.current) return;
    const S = l.current;
    !S.questions.length && !S.attempts.length || (l.current = pr, u.current = e.save(S).then(() => {
      u.current = null, !l.current.questions.length && !l.current.attempts.length && c(""), m();
    }, (T) => {
      u.current = null, l.current = Gt(S, l.current), c(`没存下来：${bo(T)}`);
    }));
  }, [e]), w = _((S) => {
    o((T) => Gt(T, S)), l.current = Gt(l.current, S), m();
  }, [m]), b = I(r);
  b.current = r;
  const p = _((S) => {
    const T = new Set(S), x = (R) => ({ questions: R.questions.filter(({ id: E }) => !T.has(E)), attempts: R.attempts.filter(({ questionId: E }) => !T.has(E)) }), N = { questions: b.current.questions.filter(({ id: R }) => T.has(R)), attempts: b.current.attempts.filter(({ questionId: R }) => T.has(R)) };
    if (!e || !N.questions.length) return;
    const P = t;
    l.current = x(l.current), o(x), (async () => {
      try {
        await u.current;
        for (const R of S) await e.remove(R);
      } catch (R) {
        if (d.current !== P) return;
        o((E) => Gt(E, N)), c(`没删成：${bo(R)}`);
        return;
      }
      d.current === P && n(S.length > 1 ? ` ${S.length} 道题` : "这道题", async () => {
        await e.save(N), d.current === P && o((R) => Gt(N, R));
      });
    })();
  }, [e, t, n]), k = _(() => {
    a === "failed" && f(), m();
  }, [a, f, m]), y = _((S) => w({ questions: [...S] }), [w]), v = _((S) => w({ attempts: [S] }), [w]), g = W(() => Wf(r.attempts), [r.attempts]);
  return W(() => ({ ...r, status: a, records: g, problem: i, retry: k, add: y, record: v, remove: p }), [r, a, g, i, k, y, v, p]);
}
const _i = 12, Q0 = (e, t, n) => Math.max(t, Math.min(e, n));
function cP({ room: e, page: t, source: n, width: r, height: o }) {
  const a = { left: Math.max(e.left, e.right - r), top: Math.max(e.top, e.bottom - o) };
  if (!t) return a;
  const s = Q0(n ? (n.top + n.bottom) / 2 - o / 2 : t.top, e.top, a.top), i = t.right + _i;
  if (i + r <= e.right) return { left: i, top: s };
  const c = t.left - _i - r;
  return c >= e.left ? { left: c, top: s } : a;
}
function ek({ room: e, source: t, card: n }) {
  const o = !n || n.left >= t.right || n.right <= t.left ? e.bottom : Math.max(e.top, Math.min(e.bottom, n.top - 8));
  if (t.top >= e.top && t.bottom <= o) return 0;
  const a = Math.max(0, o - e.top - (t.bottom - t.top));
  return t.top - (e.top + Math.min(a / 2, 120));
}
const tk = /[\p{L}\p{N}]/u;
function Lu(e) {
  const t = [];
  let n = 0;
  for (const r of e) {
    const o = n + r.length;
    for (const a of r.normalize("NFKC").toLowerCase()) tk.test(a) && t.push({ char: a, start: n, end: o });
    n = o;
  }
  return t;
}
function nk(e) {
  const t = { text: "", at: [] }, n = e.ownerDocument.createTreeWalker(
    e,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  for (let r = n.nextNode(); r; r = n.nextNode())
    for (const { char: o, start: a, end: s } of Lu(r.data)) {
      for (let i = 0; i < o.length; i += 1) t.at.push({ node: r, start: a, end: s });
      t.text += o;
    }
  return t;
}
function rk(e) {
  return e.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/).map((t) => Lu(t).map(({ char: n }) => n).join("")).filter(Boolean);
}
const gr = 12;
function wo(e, t, n) {
  const r = e.indexOf(t, n);
  if (r >= 0) return [r, r + t.length];
  if (t.length < gr * 2) return null;
  const o = e.indexOf(t.slice(0, gr), n);
  if (o < 0) return null;
  const a = e.indexOf(t.slice(-gr), o);
  return a >= 0 && a - o < t.length * 1.5 ? [o, a + gr] : null;
}
function ok(e, t, n = () => !0) {
  const r = rk(t);
  if (r.join("").length < 4) return null;
  const { text: o, at: a } = nk(e), [s, ...i] = r;
  for (let c = 0, l = wo(o, s, c); l; c = l[0] + 1, l = wo(o, s, c)) {
    let u = l[1];
    for (const f of i) {
      const m = wo(o, f, u);
      m && m[0] - u < 160 && (u = m[1]);
    }
    const d = e.ownerDocument.createRange();
    if (d.setStart(a[l[0]].node, a[l[0]].start), d.setEnd(a[u - 1].node, a[u - 1].end), n(d)) return d;
  }
  return null;
}
const Li = 30, ak = 120, $u = (e) => {
  var t;
  return ((t = e.shellEl) == null ? void 0 : t.closest(".reader-stage")) ?? e.shellEl;
};
function sk(e) {
  var r;
  const t = e.getBoundingClientRect(), n = (r = e.querySelector(".reader-ruler")) == null ? void 0 : r.getBoundingClientRect();
  return { left: t.left + 12, top: t.top + 60, right: n != null && n.width ? n.left - 12 : t.right - 12, bottom: t.bottom - 60 };
}
function Cu(e, t) {
  var r;
  const n = $u(e);
  return n != null && n.querySelector(":scope > .reader-book") ? n.querySelector(`.reader-book ${Ot(t.page)}`) : ((r = e.shellEl) == null ? void 0 : r.querySelector(Ot(t.page, t.pane))) ?? null;
}
const $i = (e, t, n) => {
  const r = { left: t.left + n.x * t.width, top: t.top + n.y * t.height, right: t.left + (n.x + n.w) * t.width, bottom: t.top + (n.y + n.h) * t.height }, o = zt(e);
  return o ? o.project(r) : r;
};
function Ci(e, t, n = []) {
  const r = t && Cu(e, t), o = r && Ht(r), a = o && $i(r, o, { x: 0, y: 0, w: 1, h: 1 });
  if (!a) return null;
  const s = (n.length ? n : t.box ? [t.box] : []).flatMap((i) => $i(r, o, i) ?? []);
  return {
    page: a,
    source: s.length ? { left: Math.min(...s.map((i) => i.left)), top: Math.min(...s.map((i) => i.top)), right: Math.max(...s.map((i) => i.right)), bottom: Math.max(...s.map((i) => i.bottom)) } : null
  };
}
function ik(e, t) {
  const n = [".reader-layout-page", ".reader-html-page", ".textLayer"].map((i) => e.querySelector(i)).find((i) => {
    var c;
    return (c = i == null ? void 0 : i.textContent) == null ? void 0 : c.trim();
  }), r = n && Ht(e);
  if (!r) return null;
  const o = (i) => {
    var c;
    return ((c = yu(gu(i), [r])[0]) == null ? void 0 : c.rects) ?? [];
  }, a = t.box, s = ok(n, t.quote, (i) => {
    const c = o(i)[0];
    return !a || !!(c && c.y + c.h > a.y - 0.01 && c.y < a.y + a.h + 0.01);
  });
  return s ? o(s) : [];
}
function ck(e) {
  const t = I(e);
  t.current = e;
  const [n, r] = A([]), o = I(0), a = _(() => {
    o.current += 1, r((i) => i.length ? [] : i);
  }, []), s = _(async (i, c) => {
    o.current += 1;
    const l = o.current, u = i.sources.map((w) => Xa(w, t.current)), [d] = u;
    if (!d) return;
    Ci(t.current, d) || t.current.goToPage(d.page, d.pane, "复习");
    const f = (w) => {
      var v, g, S;
      const { shellEl: b } = t.current, p = $u(t.current), k = (v = Ci(t.current, d, w)) == null ? void 0 : v.source;
      if (!b || !p || !k || p.querySelector(":scope > .reader-book")) return;
      const y = ek({ room: sk(p), source: k, card: ((g = c()) == null ? void 0 : g.getBoundingClientRect()) ?? null });
      y && ((S = b.scrollTo) == null || S.call(b, { top: b.scrollTop + y, behavior: "smooth" }));
    }, m = u.map(() => null);
    for (let w = 0; w <= Li; w += 1) {
      const b = w === Li;
      if (u.forEach((p, k) => {
        if (m[k]) return;
        const y = Cu(t.current, p), v = p.quote && y ? ik(y, p) : p.quote ? null : [];
        if (v === null && !b) return;
        const g = v != null && v.length ? v : p.box ? [p.box] : [], S = y != null && y.closest(".reader-book") ? y.getAttribute(Le) : p.pane;
        m[k] = { page: p.page, pane: S, rects: g }, k === 0 && requestAnimationFrame(() => {
          o.current === l && f(g);
        });
      }), r(m.filter((p) => !!(p != null && p.rects.length))), m.every(Boolean) || (w === 0 && f([]), await new Promise((p) => setTimeout(p, ak)), o.current !== l)) return;
    }
  }, []);
  return D(() => () => {
    o.current += 1;
  }, []), W(() => ({ marks: n, show: s, clear: a }), [n, s, a]);
}
const lk = pn(() => import("./QuizCard-7MpxD-ps.js")), uk = pn(() => import("./QuizReview-DG9vf0Ol.js")), dk = "(max-width: 899px)";
function fk() {
  try {
    const e = Je();
    return { ask: e.ask ?? null, learning: e.learning === void 0 ? Kf() : e.learning };
  } catch {
    return { ask: null, learning: null };
  }
}
function hk() {
  const e = He(), { documentId: t, resetKey: n, regions: r, metadata: o, visibleMode: a, closePanel: s } = e, { offerUndo: i, top: c, margin: l } = Vt(), u = W(fk, []), d = Z0(u.learning, t, i), f = ck(e), [m, w] = A(null), b = I(0);
  D(() => w(null), [n]);
  const p = _((B) => {
    b.current += 1, w({ ...B, serial: b.current });
  }, []), k = _(() => w(null), []), y = _((B) => {
    const C = Ct(), z = C ? Gr() : [], K = B.target.closest(`[${_e}]`), V = K && Ht(K), Q = (C == null ? void 0 : C.pane) ?? ((V == null ? void 0 : V.pane) === "translated" ? "translated" : "source");
    let Z = C ? q0(r, o, z) : [];
    if (!Z.length && V) {
      const oe = Jr(r, o, Q, V.page, { x: (B.clientX - V.left) / V.width, y: (B.clientY - V.top) / V.height });
      Z = oe ? [oe.itemId] : [];
    }
    return qf(W0(r, Q), Z, { pane: Q, selection: C == null ? void 0 : C.text });
  }, [r, o]), { questions: v, records: g, status: S } = d, T = !!u.learning, x = _((B) => {
    if (!T || !B.target.closest(`[${_e}]`)) return [];
    const C = r.length ? y(B) : null, z = new Set(C == null ? void 0 : C.focus), K = v.filter((Z) => Z.focus.some((oe) => z.has(oe))), V = [...K.filter(({ id: Z }) => {
      var oe;
      return ((oe = g.get(Z)) == null ? void 0 : oe.last) !== "right";
    }), ...K.filter(({ id: Z }) => {
      var oe;
      return ((oe = g.get(Z)) == null ? void 0 : oe.last) === "right";
    })].map(({ id: Z }) => Z), Q = t ? r.length ? C ? S === "loading" ? "题库还没读好，等一下" : !V.length && !u.ask ? "这里没有接上 AI，出不了题" : "" : "这里没有认出来的字，出不了题" : "这本书没有识别出段落，出不了题" : "这本书不在书库里，题没有地方存";
    return [{
      key: "quiz",
      label: "考考我",
      inSelectionBar: "考考我",
      icon: Mf,
      disabled: Q || void 0,
      onSelect: () => {
        var oe, ee;
        if (!C) return;
        const Z = C.blocks.find((ve) => ve.ref === C.focus[0]);
        (ee = (oe = globalThis.getSelection) == null ? void 0 : oe.call(globalThis)) == null || ee.removeAllRanges(), p({ kind: "ask", ids: V, material: C, spot: Z ? Xa({ ref: Z.ref, page: Z.page, quote: "", pane: C.pane }, { regions: r, metadata: o, visibleMode: a }) : null });
      }
    }];
  }, [T, t, r, o, a, y, v, g, S, u, p]), N = W(() => K0(v, (B) => {
    const C = g.get(B);
    return C ? C.last === "right" : null;
  }, { regions: r, metadata: o, visibleMode: a }), [v, g, r, o, a]), P = _((B) => p({ kind: "review", ids: B.ids, material: null, spot: null }), [p]), R = W(() => J0({ dots: N, questions: v, open: l.open, setOpen: l.setOpen, onOpen: P }), [N, v, l, P]), { marks: E } = f, M = W(() => ({
    menuItems: x,
    margin: R,
    ...E.length ? {
      pageLayer: ({ page: B, pane: C, width: z, height: K, active: V }) => V ? /* @__PURE__ */ h(G0, { marks: E.filter((Q) => Q.page === B && Q.pane === C), width: z, height: K }) : null
    } : {},
    ...E.length ? {
      book: { paint: (B, C) => E.filter((z) => z.page === B && z.pane === C).map(({ rects: z }, K) => ({ kind: "highlight", id: `quiz-${K}`, rects: z })) }
    } : {}
  }), [x, E, R]);
  st(M);
  const L = _((B) => {
    var C;
    (C = globalThis.matchMedia) != null && C.call(globalThis, dk).matches && s(), p({ kind: "review", ids: B, material: null, spot: null });
  }, [p, s]);
  return /* @__PURE__ */ $(Gn, { fallback: null, children: [
    m ? /* @__PURE__ */ h(lk, { session: m, book: d, port: u.ask, source: f, onClose: k }, m.serial) : null,
    c.host && T && t ? yn(/* @__PURE__ */ h(uk, { book: d, onStart: L, onTaken: c.setTaken }), c.host) : null
  ] });
}
const mk = { id: "quiz", title: "考考我", Component: hk }, pk = "(max-width: 899px)", Oi = () => {
  var e;
  return !!((e = globalThis.matchMedia) != null && e.call(globalThis, pk).matches);
};
function gk() {
  const { visibleMode: e, setWorkspace: t, goToPage: n } = He();
  return _((r, o, a = "批注") => {
    o && e !== "compare" && e !== o && t(o), n(r, o, a);
  }, [e, t, n]);
}
const vo = "零一二三四五六七八九";
function yk(e) {
  const t = /^([一二三四五六七八九])?(十)?([一二三四五六七八九])?$/u.exec(e);
  if (!t || !e) return "";
  const [, n, r, o] = t;
  return r ? String((n ? vo.indexOf(n) : 1) * 10 + (o ? vo.indexOf(o) : 0)) : n && !o ? String(vo.indexOf(n)) : "";
}
const bk = [
  /^第\s*([\d一二三四五六七八九十]+)\s*[章节篇讲部回课编]\s*[:：.、]?\s*/u,
  /^(?:chapter|part|section|lecture|unit)\s+(\d{1,3}|[IVX]{1,5}|[A-Z])(?![\w-])[:.]?\s*/iu,
  /^(?:附录|appendix)\s*([A-Z\d]{1,2})(?![\w-])[:：.、]?\s*/iu,
  /^([一二三四五六七八九十]+)\s*[、.．]\s*/u,
  /^([IVX]{1,5})\.\s+/u,
  /^(\d{1,3})(?:[.．、:：]\s*(?!\d)|\s+)/u
];
function wk(e) {
  const t = e.trim();
  for (const n of bk) {
    const r = n.exec(t);
    if (!r) continue;
    const o = r[1], a = /^[一二三四五六七八九十]/u.test(o) ? yk(o) : o.toUpperCase();
    if (a) return { number: a, name: t.slice(r[0].length).trim() };
  }
  return { number: "", name: t };
}
function Ou(e, t = []) {
  for (const n of e)
    t.push(n), Ou(n.children, t);
  return t;
}
const vk = 24, Pn = 28, Di = 15;
function Du(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
const Bi = (e) => e.replace(/^[\d.\s]+/u, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
function Fi(e, t) {
  const n = Bi(e.title);
  if (!n || e.page === null) return e.title;
  const r = e.page, o = t.find((a) => {
    if (Math.abs(a.page - r) > 1) return !1;
    const s = Bi(a.original ?? a.text);
    return s === n || Math.min(s.length, n.length) >= 16 && (s.startsWith(n) || n.startsWith(s));
  });
  return (o == null ? void 0 : o.text) ?? e.title;
}
function kk(e) {
  if (!(e.length > 2 && e[0].level === 1 && e.slice(1).every((s) => s.level > 1))) return { entries: e, depth: (s) => e[s].level > 1 ? 2 : 1 };
  const n = e.slice(1), r = n.map((s) => !!wk(s.text).number), o = r.indexOf(!0), a = r.lastIndexOf(!0);
  return {
    entries: n,
    depth: (s) => /^\d+[.．]\d/u.test(n[s].text) || !r[s] && s > o && s < a && o >= 0 ? 2 : 1
  };
}
function Sk(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((s) => ({
      id: s.id,
      title: Fi(s, t),
      page: s.page,
      depth: 1,
      children: Ou(s.children).map((i) => ({ id: i.id, title: Fi(i, t), page: i.page, depth: i.level - s.level + 1 }))
    }));
  const n = [], { entries: r, depth: o } = kk(t);
  return r.forEach((a, s) => {
    const i = { id: a.itemId, title: a.text, page: a.page, itemId: a.itemId }, c = n[n.length - 1];
    o(s) > 1 && c ? c.children.push({ ...i, depth: 2 }) : n.push({ ...i, depth: 1, children: [] });
  }), n;
}
function Ya(e, t) {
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
function Tk(e, t) {
  const n = Du(e) > vk, r = Math.max(1, Math.ceil(e.length / Pn)), o = [];
  if (e.forEach((i, c) => {
    const l = i.id === t.chapterId;
    if (!(c % r !== 0 && !l) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : l ? "chapter" : "" }), !(n && !l)))
      for (const u of i.children)
        u.depth > 2 && !l || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= Pn) return o;
  const a = Math.max(0, o.findIndex((i) => i.state === "current")), s = Math.min(Math.max(0, a - Math.floor(Pn / 2)), o.length - Pn);
  return o.slice(s, s + Pn);
}
function Ek(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const a = o.title.toLowerCase().includes(n), s = o.children.filter((i) => i.title.toLowerCase().includes(n));
    a ? r.push(o) : s.length && r.push({ ...o, children: s });
  }
  return r;
}
const xk = [];
function Bu(e) {
  var n;
  const t = ((n = Ge()) == null ? void 0 : n.regions) ?? xk;
  return W(() => Sk(e, ng(t)), [e, t]);
}
function zi({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: a }) {
  var P;
  const s = ((P = bn()) == null ? void 0 : P.currentPage) ?? 1, i = Bu(e), c = W(() => Ya(i, s), [i, s]), l = W(() => Tk(i, c), [i, c]), u = Du(i), [d, f] = A(""), m = W(() => Ek(i, d), [i, d]), [w, b] = A(() => /* @__PURE__ */ new Set()), p = I(null), k = I(!1), y = () => {
    c.chapterId && !w.has(c.chapterId) && b((R) => new Set(R).add(c.chapterId)), k.current = !0;
  };
  if (D(() => {
    (r || o) && y();
  }, [r, o]), Ie(() => {
    var R, E, M;
    k.current && (k.current = !1, (M = (E = (R = p.current) == null ? void 0 : R.querySelector('[aria-current="location"]')) == null ? void 0 : E.scrollIntoView) == null || M.call(E, { block: "center" }));
  }), !i.length) return null;
  const v = (R) => b((E) => {
    const M = new Set(E);
    return M.has(R) ? M.delete(R) : M.add(R), M;
  }), g = (R, E) => {
    b((M) => M.has(E) ? M : new Set(M).add(E)), R.itemId ? n(R.itemId) : R.page !== null && t(R.page);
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
  ), x = r ? "取消固定" : "固定在左边", N = /* @__PURE__ */ $(Ae, { children: [
    /* @__PURE__ */ $("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ h(J, { className: "reader-toc-pin", "aria-label": x, title: x, "aria-pressed": r, onClick: () => a == null ? void 0 : a(!r), children: r ? /* @__PURE__ */ h(Rf, { ...Me, "aria-hidden": !0 }) : /* @__PURE__ */ h(Pf, { ...Me, "aria-hidden": !0 }) })
    ] }),
    u > Di ? /* @__PURE__ */ $("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(Wc, { ...Me, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        tr,
        {
          size: "sm",
          className: "reader-toc-filter-input",
          value: d,
          placeholder: "过滤章节标题或节号…",
          "aria-label": "过滤目录",
          onChange: (R) => f(R.target.value),
          onKeyDown: (R) => {
            R.stopPropagation(), R.key === "Escape" && (d ? f("") : (R.currentTarget.blur(), r && !o && (a == null || a(!1))));
          }
        }
      ),
      d ? /* @__PURE__ */ h(J, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => f(""), children: /* @__PURE__ */ h(ht, { ...jr, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: p, children: m.length ? m.map((R) => {
      const E = S || w.has(R.id);
      return /* @__PURE__ */ $("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ $("div", { className: "reader-toc-chapter-row", children: [
          R.children.length ? /* @__PURE__ */ h(
            J,
            {
              className: "reader-toc-caret",
              "aria-expanded": E,
              "aria-label": `${E ? "收起" : "展开"}「${R.title}」`,
              onClick: () => v(R.id),
              children: E ? /* @__PURE__ */ h(Co, { ...Pr, "aria-hidden": !0 }) : /* @__PURE__ */ h(If, { ...Pr, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          T(R, R.id)
        ] }),
        E ? R.children.map((M) => /* @__PURE__ */ h("div", { children: T(M, R.id) }, M.id)) : null
      ] }, R.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h("nav", { className: "reader-toc-dock", "aria-label": "目录", children: N }) : /* @__PURE__ */ $(
    "nav",
    {
      className: "reader-toc",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : y,
      onKeyDown: (R) => {
        r && R.key === "Escape" && (a == null || a(!1));
      },
      onFocus: (R) => {
        !r && !R.currentTarget.contains(R.relatedTarget) && y();
      },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${u} 条（移上去或按 Tab 展开）`, children: l.map((R) => /* @__PURE__ */ h("span", { className: "reader-toc-bar", "data-kind": R.kind, "data-state": R.state || void 0, "aria-hidden": !0 }, R.id)) }),
        /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": u <= Di ? "true" : void 0, children: N })
      ]
    }
  );
}
const Mk = 0.06, Rk = 600, Pk = 34;
function Ik(e, t, n, r = !1) {
  return r ? t > 0 && e < n + Pk : t > 0 && e + t * Mk < n;
}
function Ak(e, t, n = !1) {
  return Fu(e, t, n).tight;
}
function Fu(e, t, n = !1) {
  const [r, o] = A(!1), [a, s] = A(0), i = I(0);
  return Ie(() => {
    const c = e.current, l = c == null ? void 0 : c.parentElement;
    if (!c || !l) return;
    const u = () => {
      const f = l.getBoundingClientRect();
      if (c.hasAttribute("data-tight") || (i.current = f.right - c.getBoundingClientRect().left), l.querySelector(":scope > .reader-book")) {
        o(f.width <= Rk), s(0);
        return;
      }
      const m = [...l.querySelectorAll(qr())].slice(-3).map((b) => b.getBoundingClientRect()), w = Math.max(...m.map((b) => b.right));
      m.length && (o(Ik(f.right - w, m[0].width, i.current, n)), s(Math.max(0, Math.floor(f.right - w))));
    };
    if (u(), typeof ResizeObserver > "u") return;
    const d = new ResizeObserver(u);
    d.observe(l);
    for (const f of l.querySelectorAll(`.${Pa}, .${mt}`)) d.observe(f);
    return () => d.disconnect();
  }, [e, t, n]), { tight: r, gutter: a };
}
function Nk(e, t, n) {
  const r = e.map((a) => ({
    key: a.key,
    kind: a.body ? "note" : "highlight",
    page: a.page,
    pane: a.pane,
    y: a.y,
    title: a.body ? n(a.body) : a.quote,
    important: a.important,
    annotation: a
  })), o = t.map(({ key: a, page: s, pane: i, y: c, title: l }) => ({ key: a, kind: "ask", page: s, pane: i, y: c, title: l, important: !1, annotation: null }));
  return [...r, ...o].sort((a, s) => a.page - s.page || a.y - s.y);
}
const aa = (e, t, n) => Math.min(n, Math.max(t, e));
function sa(e, t, n) {
  return n > 0 ? aa((e - 1 + aa(t, 0, 1)) / n, 0, 1) : 0;
}
const Pt = 7, _k = 4, zu = ({ page: e, y: t }, n, r) => Math.min(r - 1, Math.floor(sa(e, t, n) * r));
function Lk(e, t, n) {
  const r = Math.floor(n / Pt);
  if (r < 1 || t < 1) return [];
  const o = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set();
  for (const i of e) {
    const c = zu(i, t, r);
    o.set(c, (o.get(c) ?? 0) + 1), i.important && a.add(c);
  }
  const s = Math.max(_k, ...o.values());
  return [...o].sort(([i], [c]) => i - c).map(([i, c]) => ({ row: i, weight: c / s, important: a.has(i) }));
}
const ia = 20;
function $k(e, t, n) {
  const r = Math.floor(n / Pt);
  if (r < 1 || t < 1) return [];
  const o = [];
  for (const a of e) {
    if (!a.important) continue;
    const s = zu(a, t, r), i = o[o.length - 1];
    i && (s - i.row) * Pt < ia ? i.more += 1 : o.push({ entry: a, row: s, more: 0 });
  }
  return o;
}
function Ck(e, t, n) {
  const r = n > 0 ? Pt / n : 0, o = (a) => aa(Math.floor(a * t) + 1, 1, Math.max(1, t));
  return { from: o(e - r), to: o(e + r) };
}
const Ok = 5, Hi = { note: 0, ask: 1, highlight: 2 };
function Dk(e, { from: t, to: n }) {
  const r = e.filter(({ page: a }) => a >= t && a <= n), o = new Set(r.map((a, s) => ({ entry: a, index: s })).sort((a, s) => Number(s.entry.important) - Number(a.entry.important) || Hi[a.entry.kind] - Hi[s.entry.kind] || a.index - s.index).slice(0, Ok).map(({ entry: a }) => a));
  return { shown: r.filter((a) => o.has(a)), more: r.length - o.size };
}
function Bk(e, t, n) {
  const r = e.map((o) => o.page).filter((o) => n > 0 ? o > t : o < t);
  return r.length ? n > 0 ? Math.min(...r) : Math.max(...r) : null;
}
function Fk(e, t, n) {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean), o = new Set(cw(e.flatMap(({ annotation: a }) => a ?? []), "all", n));
  return e.filter(({ kind: a, title: s, important: i, annotation: c }) => (t === "important" ? !i : t !== "all" && t !== a) ? !1 : c ? o.has(c) : r.every((l) => s.toLowerCase().includes(l)));
}
function zk(e, t) {
  const { nodeId: n } = Ya(e, t);
  if (!n) return "";
  for (const r of e) {
    if (r.id === n) return r.title;
    const o = r.children.find(({ id: a }) => a === n);
    if (o) return o.title;
  }
  return "";
}
function Hk(e, t) {
  var o;
  const n = [], r = /* @__PURE__ */ new Map();
  for (const a of e) {
    r.has(a.page) || r.set(a.page, Ya(t, a.page).chapterId);
    const s = r.get(a.page) ?? "", i = n[n.length - 1];
    (i == null ? void 0 : i.id) === s ? i.entries.push(a) : n.push({ id: s, title: ((o = t.find((c) => c.id === s)) == null ? void 0 : o.title) ?? "", entries: [a] });
  }
  return n;
}
async function Uk(e) {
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
const jk = { note: "批注", highlight: "高亮", ask: "问过" };
function ca({ kind: e, title: t, page: n, important: r = !1, onOpen: o, children: a }) {
  return /* @__PURE__ */ $("div", { className: "reader-ruler-row", "data-page": n, children: [
    /* @__PURE__ */ $(J, { className: "reader-ruler-entry", title: t, "aria-label": `${e ? `${jk[e]}：` : ""}${t}，第 ${n} 页${r ? "，重点" : ""}`, onClick: o, children: [
      e ? /* @__PURE__ */ h("span", { className: "reader-ruler-mark", "data-kind": e, "aria-hidden": !0 }) : null,
      /* @__PURE__ */ h("span", { className: "reader-ruler-title", children: t }),
      r ? /* @__PURE__ */ h(Zn, { ...jr, className: "reader-ruler-flag", "aria-hidden": !0 }) : null,
      /* @__PURE__ */ h("span", { className: "reader-ruler-page", children: n })
    ] }),
    a
  ] });
}
const Wk = [
  { value: "all", label: "全部" },
  { value: "important", label: "重点" },
  { value: "note", label: "批注" },
  { value: "highlight", label: "高亮" },
  { value: "ask", label: "问过" },
  { value: "copied", label: "最近复制" }
];
function qk({ text: e }) {
  const [t, n] = A(!1);
  return D(() => {
    if (!t) return;
    const r = setTimeout(() => n(!1), 1200);
    return () => clearTimeout(r);
  }, [t]), /* @__PURE__ */ h(J, { className: "reader-ruler-copy", "aria-label": t ? "已复制" : "再复制一次", title: t ? "已复制" : "再复制一次", onClick: () => void Uk(e).then(n), children: t ? /* @__PURE__ */ h(Hn, { ...Me, "aria-hidden": !0 }) : /* @__PURE__ */ h(zr, { ...Me, "aria-hidden": !0 }) });
}
function Kk({ found: e, copies: t, chapters: n, from: r, query: o, onQuery: a, filter: s, onFilter: i, onOpen: c, onOpenCopy: l, onClose: u }) {
  const d = I(null), f = s === "copied", m = W(() => Hk(e, n), [e, n]), w = W(() => {
    const k = o.toLowerCase().split(/\s+/).filter(Boolean);
    return t.filter(({ text: y }) => k.every((v) => y.toLowerCase().includes(v)));
  }, [t, o]), b = f ? w.length : e.length, p = !o.trim() && s === "all";
  return Ie(() => {
    const k = d.current;
    if (!k) return;
    const y = p ? [...k.querySelectorAll("[data-page]")].find((v) => Number(v.dataset.page) >= r) : null;
    k.scrollTop = y ? y.offsetTop - k.offsetTop - 28 : 0;
  }, [p, s, r]), /* @__PURE__ */ $("div", { className: "reader-ruler-card reader-ruler-finder", role: "dialog", "aria-label": "找笔记", children: [
    /* @__PURE__ */ $("div", { className: "reader-ruler-search", children: [
      /* @__PURE__ */ h(
        tr,
        {
          autoFocus: !0,
          size: "sm",
          className: "reader-ruler-input",
          value: o,
          placeholder: "找笔记",
          "aria-label": "找笔记",
          onChange: (k) => a(k.target.value),
          onKeyDown: (k) => {
            k.stopPropagation(), k.key === "Escape" && u();
          }
        }
      ),
      /* @__PURE__ */ $("span", { className: "reader-ruler-page", children: [
        b,
        " 处"
      ] })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-ruler-filters", role: "group", "aria-label": "看哪一种", children: Wk.map(({ value: k, label: y }) => /* @__PURE__ */ h(J, { className: "reader-ruler-filter", "aria-pressed": s === k, onClick: () => i(k), children: y }, k)) }),
    /* @__PURE__ */ $("div", { className: "reader-ruler-list", ref: d, children: [
      f ? w.map((k) => /* @__PURE__ */ h(ca, { title: k.text.replace(/\s+/g, " "), page: k.page, onOpen: () => l(k), children: /* @__PURE__ */ h(qk, { text: k.text }) }, `${k.page}:${k.text}`)) : m.map((k) => /* @__PURE__ */ $("section", { children: [
        k.title ? /* @__PURE__ */ h("h3", { className: "reader-ruler-chapter", children: k.title }) : null,
        k.entries.map((y) => /* @__PURE__ */ h(ca, { kind: y.kind, title: y.title, page: y.page, important: y.important && s !== "important", onOpen: () => c(y) }, y.key))
      ] }, `${k.id}:${k.entries[0].key}`)),
      b ? null : /* @__PURE__ */ h("p", { className: "reader-ruler-none", children: o.trim() ? "没有对得上的。" : f ? "从书上复制过的会留在这里，只存在这台电脑上。" : "还没有。" })
    ] })
  ] });
}
function Vk({ entries: e, spot: t, at: n, chapters: r, onOpen: o, onFind: a }) {
  var u;
  const { shown: s, more: i } = Dk(e, t), c = t.from === t.to ? `第 ${t.from} 页` : `第 ${t.from}–${t.to} 页`, l = zk(r, ((u = s[0]) == null ? void 0 : u.page) ?? t.from);
  return /* @__PURE__ */ $("div", { className: "reader-ruler-card", style: { "--at": n }, role: "group", "aria-label": `${c}的笔记`, children: [
    /* @__PURE__ */ $("div", { className: "reader-ruler-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-ruler-section", children: l || c }),
      l ? /* @__PURE__ */ h("span", { className: "reader-ruler-page", children: c }) : null
    ] }),
    s.map((d) => /* @__PURE__ */ h(ca, { kind: d.kind, title: d.title, page: d.page, important: d.important, onOpen: () => o(d) }, d.key)),
    /* @__PURE__ */ $("div", { className: "reader-ruler-foot", children: [
      /* @__PURE__ */ h("span", { children: i ? `这几页还有 ${i} 条` : s.length ? "" : "这里没记过" }),
      /* @__PURE__ */ h(J, { className: "reader-ruler-find", onClick: a, children: "找笔记" })
    ] })
  ] });
}
function Xk(e) {
  const [t, n] = A(() => Wo(e));
  return D(() => (n(Wo(e)), Mg((r) => n(xg(e, r)))), [e]), t;
}
const Yk = 80, Jk = 220, yr = { short: 4, long: 17, tightShort: 3, tightLong: 8 };
function Gk() {
  const [e, t] = A(null), [n, r] = A(0);
  return Ie(() => {
    if (!e) return;
    const o = () => r(e.clientHeight);
    if (o(), typeof ResizeObserver > "u") return;
    const a = new ResizeObserver(o);
    return a.observe(e), () => a.disconnect();
  }, [e]), [t, n];
}
function Zk() {
  var r;
  const { shellEl: e } = He(), t = ((r = bn()) == null ? void 0 : r.numPages) ?? 0, n = e == null ? void 0 : e.closest(".reader-stage");
  return n && t > 0 ? yn(/* @__PURE__ */ h(Qk, { shell: e, pageCount: t }), n) : null;
}
function Qk({ shell: e, pageCount: t }) {
  var O;
  const { resetKey: n, bookmarks: r } = He(), o = Ge(), a = ((O = bn()) == null ? void 0 : O.currentPage) ?? 1, { annotations: s, point: i, margin: c } = Vt(), l = or(), u = Bu(r), d = Xk(n), f = gk(), m = W(
    () => Nk(s, l.flatMap(({ contribution: F }) => F.margin ?? []).filter(({ kind: F }) => F === "ask"), (F) => za(F, 80)),
    [s, l]
  ), [w, b] = A(null), [p, k] = A(""), [y, v] = A("all"), g = (w == null ? void 0 : w.kind) === "find", S = W(() => g ? Fk(m, y, p) : m, [g, m, y, p]), T = g && y !== "copied" && (y !== "all" || !!p.trim()), x = I(null), [N, P] = Gk(), { tight: R, gutter: E } = Fu(x, [o == null ? void 0 : o.userZoom, o == null ? void 0 : o.spread, o == null ? void 0 : o.mountSource, o == null ? void 0 : o.mountTranslated, o == null ? void 0 : o.shellWidth].join()), M = W(() => Lk(T ? S : m, t, P), [T, S, m, t, P]), L = l.some(({ contribution: F }) => {
    var X;
    return (X = F.margin) == null ? void 0 : X.length;
  }), B = g || R ? 0 : Vb(E, L), C = W(() => B ? $k(m, t, P) : [], [B, m, t, P]), z = (w == null ? void 0 : w.kind) === "spot" ? Ck(w.at, t, P) : null, K = I(void 0), V = I(0), Q = (F, X) => {
    clearTimeout(K.current), K.current = setTimeout(F, X);
  }, Z = _(() => {
    clearTimeout(K.current), b(null);
  }, []);
  D(() => () => clearTimeout(K.current), []), D(() => {
    b(null), k(""), v("all");
  }, [n]);
  const oe = !!w;
  D(() => {
    if (!oe) return;
    const F = (te) => {
      var se;
      (se = x.current) != null && se.contains(te.target) || Z();
    }, X = (te) => {
      te.key === "Escape" && (te.stopPropagation(), Z());
    };
    return document.addEventListener("pointerdown", F, !0), document.addEventListener("keydown", X, !0), () => {
      document.removeEventListener("pointerdown", F, !0), document.removeEventListener("keydown", X, !0);
    };
  }, [oe, Z]);
  const ee = !m.length && !d.length, ve = (F) => {
    const X = F.currentTarget.getBoundingClientRect();
    return X.height > 0 ? Math.min(1, Math.max(0, (F.clientY - X.top) / X.height)) : 0;
  }, ge = (F) => b((X) => ee || (X == null ? void 0 : X.kind) === "find" ? X : { kind: "spot", at: F }), le = (F) => {
    V.current = ve(F), F.pointerType !== "mouse" ? F.buttons && ge(V.current) : w ? ge(V.current) : Q(() => ge(V.current), Yk);
  }, ie = (F) => {
    F.pointerType === "mouse" && (g ? clearTimeout(K.current) : Q(() => b((X) => (X == null ? void 0 : X.kind) === "spot" ? null : X), Jk));
  }, Re = (F) => {
    if (F.target !== F.currentTarget) return;
    const X = (z == null ? void 0 : z.from) ?? a, te = F.key === "ArrowDown" ? 1 : F.key === "ArrowUp" ? -1 : 0, se = te ? Bk(m, te > 0 ? (z == null ? void 0 : z.to) ?? X : X, te) : null;
    if (te && se) ge(sa(se, 0.5, t));
    else if (F.key === "Enter") f(X, void 0, "尺子");
    else if (!te) return;
    F.preventDefault(), F.stopPropagation();
  }, he = _((F) => {
    f(F.page, F.pane, F.kind === "ask" ? "提问" : "批注"), F.annotation ? i(F.key, "list") : c.setOpen(F.key), Oi() && Z();
  }, [f, i, c, Z]), me = _((F) => {
    f(F.page, F.pane, "尺子"), Oi() && Z();
  }, [f, Z]), [Se, q] = R ? [yr.tightShort, yr.tightLong] : [yr.short, yr.long], j = (w == null ? void 0 : w.kind) === "spot" ? w.at : 0;
  return /* @__PURE__ */ $(
    "aside",
    {
      ref: x,
      className: "reader-ruler",
      "aria-label": "全书的笔记",
      "data-tight": R ? "true" : void 0,
      "data-open": w == null ? void 0 : w.kind,
      onPointerEnter: () => {
        w && clearTimeout(K.current);
      },
      onPointerLeave: ie,
      onBlur: (F) => {
        !g && !F.currentTarget.contains(F.relatedTarget) && !F.currentTarget.matches(":hover") && Z();
      },
      children: [
        /* @__PURE__ */ $(
          "div",
          {
            ref: N,
            className: "reader-ruler-track",
            role: "slider",
            tabIndex: 0,
            "aria-orientation": "vertical",
            "aria-label": `全书的尺子，记过 ${m.length} 处`,
            "aria-valuemin": 1,
            "aria-valuemax": t,
            "aria-valuenow": (z == null ? void 0 : z.from) ?? a,
            "aria-valuetext": `第 ${(z == null ? void 0 : z.from) ?? a} 页`,
            onPointerMove: le,
            onPointerDown: (F) => {
              var X, te;
              F.pointerType !== "mouse" && ((te = (X = F.currentTarget).setPointerCapture) == null || te.call(X, F.pointerId), ge(ve(F)));
            },
            onClick: (F) => {
              if (F.nativeEvent.pointerType === "touch") return;
              const { top: X, height: te } = F.currentTarget.getBoundingClientRect();
              te > 0 && f(Math.min(t, Math.floor(Math.min(1, Math.max(0, (F.clientY - X) / te)) * t) + 1), void 0, "尺子");
            },
            onKeyDown: Re,
            onWheel: (F) => {
              F.ctrlKey || e.scrollBy({ top: F.deltaY });
            },
            children: [
              M.map(({ row: F, weight: X, important: te }) => {
                const se = (w == null ? void 0 : w.kind) === "spot" && Math.abs((F + 0.5) * Pt - j * P) <= Pt * 2;
                return /* @__PURE__ */ h("span", { className: "reader-ruler-tick", "data-near": se || T ? "true" : void 0, "data-important": te ? "true" : void 0, style: { top: F * Pt, width: T || te ? q : Se + Math.round((q - Se) * X) }, "aria-hidden": !0 }, F);
              }),
              /* @__PURE__ */ h("span", { className: "reader-ruler-now", style: { top: `${sa(a, 0.5, t) * 100}%` }, "aria-hidden": !0 })
            ]
          }
        ),
        C.map(({ entry: F, row: X, more: te }) => /* @__PURE__ */ $(
          J,
          {
            className: "reader-ruler-name",
            title: te ? `${F.title}（这附近还有 ${te} 条重点）` : F.title,
            "aria-label": `重点：${F.title}，第 ${F.page} 页${te ? `，附近还有 ${te} 条` : ""}`,
            style: { top: Math.max(0, Math.min(P - ia, (X + 0.5) * Pt - ia / 2)), maxWidth: B },
            onClick: () => he(F),
            children: [
              /* @__PURE__ */ h("span", { className: "reader-ruler-title", children: F.title }),
              te ? /* @__PURE__ */ $("span", { className: "reader-ruler-page", children: [
                "+",
                te
              ] }) : null
            ]
          },
          F.key
        )),
        z ? /* @__PURE__ */ h(Vk, { entries: m, spot: z, at: j, chapters: u, onOpen: he, onFind: () => b({ kind: "find", from: z.from }) }) : null,
        (w == null ? void 0 : w.kind) === "find" ? /* @__PURE__ */ h(Kk, { found: S, copies: d, chapters: u, from: w.from, query: p, onQuery: k, filter: y, onFilter: v, onOpen: he, onOpenCopy: me, onClose: Z }) : null
      ]
    }
  );
}
function eS() {
  const e = Vt().annotations.some(({ important: t }) => t);
  return st(W(() => ({ rulerNames: e }), [e])), /* @__PURE__ */ h(Zk, {});
}
const tS = { id: "ruler", title: "全书的尺子", Component: eS };
function Hu(e, t, n, r) {
  const o = ({ left: s, right: i, top: c, bottom: l }) => n >= s && n <= i && r >= c && r <= l, a = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let s = a.nextNode(); s; s = a.nextNode())
    if (!(!s.parentElement || !o(s.parentElement.getBoundingClientRect())))
      for (const { index: i, 0: c } of s.data.matchAll(t)) {
        const l = document.createRange();
        l.setStart(s, i), l.setEnd(s, i + c.length);
        const u = l.getBoundingClientRect();
        if (o(u)) return { text: c, rect: u };
      }
  return null;
}
const la = "retainpdf:reader:study-words:v1", nS = 200, rS = 1e3, $r = ({ block_id: e, lemma: t, seen_on: n }) => `${e}|${t}|${n}`;
function Cr() {
  try {
    const e = JSON.parse(localStorage.getItem(la) || "{}");
    return e && typeof e == "object" && !Array.isArray(e) ? e : {};
  } catch {
    return {};
  }
}
function Uu(e) {
  try {
    const t = Object.entries(e).filter(([, { clicks: n, seen: r }]) => n.length || r.length);
    t.length ? localStorage.setItem(la, JSON.stringify(Object.fromEntries(t))) : localStorage.removeItem(la);
  } catch {
  }
}
function ju(e, { clicks: t = [], seen: n = [] }) {
  const r = Cr(), o = r[e] ?? { clicks: [], seen: [] }, a = new Set(o.seen.map($r));
  r[e] = {
    clicks: [...o.clicks, ...t].slice(-3e3),
    seen: [...o.seen, ...n.filter((s) => !a.has($r(s)))].slice(-3e3)
  }, Uu(r);
}
function oS(e, t) {
  const n = Cr(), r = n[e];
  if (!r) return;
  const o = new Set(t.clicks.map(({ click_id: s }) => s)), a = new Set(t.seen.map($r));
  n[e] = { clicks: r.clicks.filter(({ click_id: s }) => !o.has(s)), seen: r.seen.filter((s) => !a.has($r(s))) }, Uu(n);
}
let ko = null;
function aS(e) {
  return ko ?? (ko = (async () => {
    for (const t of Object.keys(Cr()))
      for (; ; ) {
        const n = Cr()[t], r = { clicks: (n == null ? void 0 : n.clicks.slice(0, nS)) ?? [], seen: (n == null ? void 0 : n.seen.slice(0, rS)) ?? [] };
        if (!r.clicks.length && !r.seen.length) break;
        try {
          await e.record(t, r);
        } catch (o) {
          const a = Number(o == null ? void 0 : o.status);
          if (!(a >= 400 && a < 500) || [401, 403, 408, 429].includes(a)) return;
          console.warn("[reader] 学习版的记录后端不收，丢掉这一批", o);
        }
        oS(t, r);
      }
  })().finally(() => {
    ko = null;
  })), ko;
}
const Wu = "reader-study-word", qu = "data-study-word", sS = 0.06, iS = 1e3, Or = (e) => e.toLowerCase().replace(/\s+/g, " ").trim(), cS = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function lS(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e)
    for (const r of n.studyWords ?? []) {
      const { page: o } = n.translated, a = t.get(o) ?? [];
      a.push({ word: r, region: n, page: o }), t.set(o, a);
    }
  return t;
}
function uS(e) {
  const t = [...new Set(e.map(({ word: n }) => Or(n.word)))].sort((n, r) => r.length - n.length);
  return t.length ? new RegExp(`(?<![A-Za-z])(?:${t.map((n) => cS(n).replace(/ /g, "\\s+")).join("|")})(?![A-Za-z])`, "gi") : null;
}
function dS(e, t) {
  return [...e.matchAll(t)].map((n) => ({
    start: n.index,
    end: n.index + n[0].length,
    className: Wu,
    attrs: { [qu]: Or(n[0]) }
  }));
}
function fS(e, t, n, r) {
  let o = null;
  for (const a of e) {
    if (Or(a.word.word) !== Or(n)) continue;
    const s = tt(a.region, t, "translated"), i = s ? nt(s, 1, 1) : null;
    if (!i) continue;
    const c = Math.max(i.left - r.x, r.x - i.left - i.width, 0) + Math.max(i.top - r.y, r.y - i.top - i.height, 0);
    if (c > sS) continue;
    const l = Math.max(1, Ku(a.region).length), u = i.top + i.height * (a.word.range[0] / l), d = c * 100 + Math.abs(u - r.y);
    (!o || d < o.cost) && (o = { place: a, cost: d });
  }
  return (o == null ? void 0 : o.place) ?? null;
}
function Ku(e) {
  return e.translatedBlockText ?? e.translated.text;
}
function hS({ region: e, word: t }) {
  const n = Ku(e), [r, o] = t.range, a = Math.max(...["。", "！", "？", `
`].map((i) => n.lastIndexOf(i, r - 1))) + 1, s = n.slice(o).search(/[。！？\n]/);
  return n.slice(a, s < 0 ? void 0 : o + s + 1).trim().slice(0, iS);
}
const mS = 6e3, Ui = 1e3, pS = 5e3;
function ua() {
  try {
    return Je().studyWords ?? null;
  } catch {
    return null;
  }
}
function gS(e = /* @__PURE__ */ new Date()) {
  const t = (n) => `${n}`.padStart(2, "0");
  return `${e.getFullYear()}-${t(e.getMonth() + 1)}-${t(e.getDate())}`;
}
function yS(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const { word: o, region: a } of e.get(t) ?? [])
    r.set(`${a.itemId}|${o.lemma}`, { lemma: o.lemma, zh: o.zh, kind: o.kind, page: t, block_id: a.itemId, seen_on: n });
  return [...r.values()];
}
function bS({ documentId: e, index: t, reading: n, currentPage: r }) {
  const o = I(null), a = _(() => {
    o.current !== null && window.clearTimeout(o.current), o.current = null;
    const i = ua();
    i && aS(i);
  }, []), s = _(() => {
    o.current ?? (o.current = window.setTimeout(a, pS));
  }, [a]);
  return D(() => {
    s();
    const i = () => {
      document.visibilityState === "hidden" && a();
    };
    return document.addEventListener("visibilitychange", i), () => {
      document.removeEventListener("visibilitychange", i), a();
    };
  }, [a, s]), D(() => {
    if (!e || !t.size || !n || !ua()) return;
    const i = /* @__PURE__ */ new Set();
    let c = 0, l = 0;
    const u = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const d = r();
      l = d === c ? l + Ui : 0, c = d;
      const f = gS(), m = `${c}|${f}`;
      if (l < mS || i.has(m)) return;
      i.add(m);
      const w = yS(t, c, f);
      w.length && (ju(e, { seen: w }), s());
    }, Ui);
    return () => window.clearInterval(u);
  }, [e, t, n, r, s]), s;
}
const da = 6, So = 8;
function wS(e, t, n) {
  const r = e.top - da - t.height;
  return {
    left: Math.max(So, Math.min((e.left + e.right - t.width) / 2, n.width - t.width - So)),
    top: r >= So ? r : e.bottom + da
  };
}
function vS({ place: { word: e }, anchor: t }) {
  const n = I(null), [r, o] = A({ left: t.left, top: t.bottom + da });
  return Ie(() => {
    const a = n.current;
    a && o(wS(t, { width: a.offsetWidth, height: a.offsetHeight }, { width: window.innerWidth }));
  }, [t, e]), /* @__PURE__ */ $("div", { ref: n, className: "reader-study-meaning", role: "status", style: r, children: [
    /* @__PURE__ */ h("strong", { children: e.zh }),
    e.lemma.toLowerCase() === e.word.toLowerCase() ? null : /* @__PURE__ */ h("span", { lang: "en", children: e.lemma })
  ] });
}
function kS() {
  const { regions: e, metadata: t, shellEl: n, documentId: r, versionId: o, visibleMode: a, currentPage: s, resetKey: i } = He(), c = W(() => lS(e), [e]), l = W(() => new Map([...c].map(([w, b]) => [w, uS(b)])), [c]), u = bS({ documentId: r, index: c, reading: a !== "source", currentPage: s }), [d, f] = A(null);
  D(() => f(null), [i, c]), D(() => {
    if (!n || !c.size) return;
    const w = (k) => {
      var K, V, Q;
      const y = k.target, v = zt(y), g = qn(k), S = (K = g.target) == null ? void 0 : K.closest(`[${_e}]`), T = Number(S == null ? void 0 : S.getAttribute(_e)), x = l.get(T), N = v ? null : y == null ? void 0 : y.closest(`.${Wu}`), P = N ? { text: N.getAttribute(qu) || "", rect: N.getBoundingClientRect() } : v && (S == null ? void 0 : S.getAttribute(Le)) === "translated" && x ? Hu(S, x, g.clientX, g.clientY) : null, R = S == null ? void 0 : S.getBoundingClientRect();
      if (!P || !(R != null && R.width) || !R.height || k.button !== 0 || k.metaKey || k.ctrlKey || k.shiftKey || `${((V = window.getSelection) == null ? void 0 : V.call(window)) || ""}`.trim()) {
        f(null);
        return;
      }
      const E = fS(c.get(T) ?? [], t, P.text, { x: (g.clientX - R.left) / R.width, y: (g.clientY - R.top) / R.height });
      if (!E || (f({ place: E, anchor: (v == null ? void 0 : v.project(P.rect)) ?? P.rect }), !r || !ua())) return;
      const { word: { lemma: M, word: L, zh: B, kind: C }, region: z } = E;
      ju(r, {
        clicks: [{
          click_id: `c_${((Q = crypto.randomUUID) == null ? void 0 : Q.call(crypto)) ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`,
          translation_version_id: o,
          lemma: M,
          word: L,
          zh: B,
          kind: C,
          page: T,
          block_id: z.itemId,
          sentence: hS(E),
          clicked_at: Date.now()
        }]
      }), u();
    }, b = () => f(null), p = n.closest(".reader-stage") ?? n;
    return p.addEventListener("click", w), n.addEventListener("scroll", b, { passive: !0 }), p.addEventListener("wheel", b, { passive: !0 }), document.addEventListener("keydown", b), () => {
      p.removeEventListener("click", w), n.removeEventListener("scroll", b), p.removeEventListener("wheel", b), document.removeEventListener("keydown", b);
    };
  }, [n, c, l, t, r, o, u]);
  const m = W(() => ({
    textMarks: c.size ? (w, { page: b, pane: p }) => {
      const k = p === "translated" ? l.get(b) : null;
      return k ? dS(w, k) : [];
    } : void 0,
    book: c.size ? { words: (w, b) => b === "translated" ? l.get(w) ?? null : null } : void 0
  }), [c, l]);
  return st(m), d ? /* @__PURE__ */ h(vS, { ...d }) : null;
}
const SS = { id: "study", title: "学习版（点词看意思）", Component: kS };
function TS() {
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
const ji = { figure: "图", table: "表", formula: "公式", text: "文字" }, xt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function Ja(e, t, n) {
  const r = tt(e, t, n), o = r ? nt(r, 1, 1) : null;
  if (!r || !o) return null;
  const a = Bl({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: s, height: i } = r.pageSize;
  return { page: r.box.page, fraction: a, aspect: a.height * i / Math.max(1e-6, a.width * s) };
}
function ES(e, t, n) {
  let r = 0, o = 1 / 0, a = 1 / 0, s = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = tt(u, t, n), f = d ? nt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), a = Math.min(a, f.top), s = Math.max(s, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = Bl({ left: o, top: a, width: s - o, height: i - a });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function xS(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function MS(e, t) {
  const n = (o) => {
    const a = Ke(o);
    return a === "figure" || a === "table" ? "visual" : a;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function RS({
  itemId: e,
  regions: t,
  metadata: n,
  documents: r,
  panes: o,
  translatedLayout: a = null,
  onNavigate: s,
  onClose: i
}) {
  var R;
  const c = t.find((E) => E.itemId === e) ?? null, l = W(() => c ? MS(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = A(xt.indexOf(1)), m = xt[d], w = I(null), [b, p] = A(0);
  Ie(() => {
    const E = w.current;
    if (!E) return;
    const M = () => p(E.clientWidth);
    M();
    const L = typeof ResizeObserver == "function" ? new ResizeObserver(M) : null;
    return L == null || L.observe(E), () => L == null ? void 0 : L.disconnect();
  }, []);
  const k = _((E) => {
    const M = l[u + E];
    M && s(M.itemId);
  }, [l, u, s]);
  D(() => {
    const E = (M) => {
      if (M.key === "Escape")
        M.preventDefault(), i();
      else if (M.key === "ArrowLeft")
        M.preventDefault(), k(-1);
      else if (M.key === "ArrowRight")
        M.preventDefault(), k(1);
      else if (M.key === "+" || M.key === "=")
        M.preventDefault(), f((L) => Math.min(xt.length - 1, L + 1));
      else if (M.key === "-" || M.key === "_")
        M.preventDefault(), f((L) => Math.max(0, L - 1));
      else if (M.key === "0")
        M.preventDefault(), f(xt.indexOf(1));
      else
        return;
      M.stopPropagation();
    };
    return window.addEventListener("keydown", E, !0), () => window.removeEventListener("keydown", E, !0);
  }, [i, k]), D(() => {
    const E = w.current;
    if (!E) return;
    const M = (L) => {
      !L.ctrlKey && !L.metaKey || (L.preventDefault(), f((B) => Math.max(0, Math.min(xt.length - 1, B + (L.deltaY < 0 ? 1 : -1)))));
    };
    return E.addEventListener("wheel", M, { passive: !1 }), () => E.removeEventListener("wheel", M);
  }, []);
  const y = I(null);
  if (!c) return null;
  const v = Ke(c), g = o.map((E) => ({
    pane: E,
    pdf: (E === "translated" && a ? r.source : r[E]) ?? null,
    where: Ja(c, n, E)
  })).filter((E) => !!(E.pdf && E.where)), S = 16, T = typeof window > "u" ? 800 : window.innerHeight, x = Math.min(880, T * 0.9) - 56 - 32 - (g.length > 1 ? 26 : 0), N = g.length ? xS(Math.max(120, (b - S * (g.length - 1) - 32) / g.length), x, g.map((E) => E.where.aspect)) : 0, P = ((R = g[0]) == null ? void 0 : R.where.page) ?? c.source.page;
  return /* @__PURE__ */ $("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${ji[v] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ $("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ $("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ $("span", { className: "reader-zoom-title", children: [
          ji[v] ?? "这一块",
          " · 第 ",
          P,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ $("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h(Lt, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => k(-1), children: /* @__PURE__ */ h(Ea, { ...Te, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Lt, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => k(1), children: /* @__PURE__ */ h(qc, { ...Te, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Lt, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((E) => Math.max(0, E - 1)), children: /* @__PURE__ */ h(Kc, { ...Te, "aria-hidden": !0 }) }),
          /* @__PURE__ */ $(J, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(xt.indexOf(1)), children: [
            Math.round(m * 100),
            "%"
          ] }),
          /* @__PURE__ */ h(Lt, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === xt.length - 1, onClick: () => f((E) => Math.min(xt.length - 1, E + 1)), children: /* @__PURE__ */ h(Vc, { ...Te, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h(Lt, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(ht, { ...Te, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ h(
        "div",
        {
          ref: w,
          className: "reader-zoom-body",
          onPointerDown: (E) => {
            const M = w.current;
            !M || E.button !== 0 || (y.current = { x: E.clientX, y: E.clientY, left: M.scrollLeft, top: M.scrollTop }, M.setPointerCapture(E.pointerId));
          },
          onPointerMove: (E) => {
            const M = w.current, L = y.current;
            !M || !L || (M.scrollLeft = L.left - (E.clientX - L.x), M.scrollTop = L.top - (E.clientY - L.y));
          },
          onPointerUp: () => {
            y.current = null;
          },
          children: g.length && b ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: S }, children: g.map(({ pane: E, pdf: M, where: L }) => /* @__PURE__ */ $("figure", { className: "reader-zoom-column", children: [
            g.length > 1 ? /* @__PURE__ */ h("figcaption", { children: E === "source" ? "原文" : "译文" }) : null,
            E === "translated" && a ? /* @__PURE__ */ h(Vu, { layout: a, pdf: M, where: L, cssWidth: N * m }) : /* @__PURE__ */ h(
              rr,
              {
                className: "reader-zoom-canvas",
                pdf: M,
                page: L.page,
                region: L.fraction,
                cssWidth: N * m,
                label: `${E === "source" ? "原文" : "译文"}第 ${L.page} 页`
              }
            )
          ] }, E)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: b ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function Vu({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, a = r / Math.max(1e-6, n.fraction.width), s = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ $("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(rr, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * a, top: -n.fraction.top * s, width: a, height: s },
        children: /* @__PURE__ */ h(
          Ba,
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
const PS = 4e3;
function IS(e, t, n, r, o) {
  let a = null, s = 1 / 0;
  for (const i of e) {
    if (!Fr(i)) continue;
    const c = tt(i, t, n), l = (c == null ? void 0 : c.box.page) === r ? nt(c, 1, 1) : null;
    !l || o.x < l.left || o.x > l.left + l.width || o.y < l.top || o.y > l.top + l.height || l.width * l.height < s && (a = i, s = l.width * l.height);
  }
  return a;
}
function AS(e, { target: t, clientX: n, clientY: r, page: o }) {
  const a = t.closest(`[${_e}]`);
  if (!a || o < 1) return null;
  const s = a.getAttribute(Le) === "translated" ? "translated" : "source", i = e.regions.find((u) => u.itemId === e.hoveredItemId());
  if (i && Fr(i)) return { region: i, pane: s };
  const c = a.getBoundingClientRect();
  if (c.width <= 0 || c.height <= 0) return null;
  const l = IS(e.regions, e.metadata, s, o, { x: (n - c.left) / c.width, y: (r - c.top) / c.height });
  return l ? { region: l, pane: s } : null;
}
async function NS(e, t, n) {
  const r = n === "translated" ? e.pdfDocuments.translated ?? await e.translatedPane.loadPdf().catch(() => null) : null, o = r ? "translated" : "source", a = Ja(t, e.metadata, o);
  if (!a) throw new Error("这一块在书页上的位置认不出来");
  return Wa({ source: e.pdfDocuments.source, translated: r }, { page: a.page, pane: o, region: a.fraction });
}
function _S(e, t, { put: n, teachBlocked: r }) {
  var f, m;
  const o = { key: "whiteboard", label: "放上白板", icon: Xc }, a = Ct();
  if (a) {
    const w = a.text.slice(0, PS), b = (f = Gr()[0]) == null ? void 0 : f.rects[0], p = b ? Jr(e.regions, e.metadata, a.pane, a.page, { x: b.x + Math.min(b.w, 0.01), y: b.y + b.h / 2 }) : null, k = { page: a.page, pane: a.pane, ...p ? { itemId: p.itemId } : {} }, y = (v) => {
      var g, S;
      (S = (g = globalThis.getSelection) == null ? void 0 : g.call(globalThis)) == null || S.removeAllRanges(), n(v);
    };
    return [
      { ...o, inSelectionBar: "白板", onSelect: () => y({ kind: "quote", text: w, source: k }) },
      { key: "whiteboard-teach", label: "在白板上讲", ...r ? { disabled: r } : {}, onSelect: () => y({ kind: "teach", text: w, source: k }) }
    ];
  }
  const s = AS(e, t);
  if (!s) return [{ ...o, disabled: "选一段字，或对着公式、图、表点右键，就能放上去", onSelect: () => {
  } }];
  const { region: i, pane: c } = s, l = { page: ((m = Ja(i, e.metadata, c)) == null ? void 0 : m.page) ?? t.page, pane: c, itemId: i.itemId }, u = () => NS(e, i, c), d = Ke(i) === "formula" ? Cc(rf(i, "source")) : "";
  return [{ ...o, onSelect: () => n(d ? { kind: "formula", tex: d, source: l, picture: u } : { kind: "picture", source: l, picture: u }) }];
}
const LS = () => {
  var e;
  return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(max-width: 899px)").matches) ?? !1;
}, $S = pn(() => import("./ReaderWhiteboardPanel-L_ly_1h3.js").then((e) => ({ default: e.ReaderWhiteboardPanel }))), fa = { id: "whiteboard", label: "白板", short: "白板", Icon: Xc, needsJob: !1 };
function CS() {
  const e = He(), t = e.activePanel === fa.id, n = qa(t), { resetKey: r, regions: o, metadata: a, hoveredItemId: s, pdfDocuments: i, translatedPane: c, openPanel: l } = e, u = W(() => TS(), [r]), d = W(() => {
    try {
      return Je().ask ?? null;
    } catch {
      return null;
    }
  }, []), f = _((x) => {
    u.put(x), l(fa.id);
  }, [u, l]), [m, w] = A(!1), b = _(() => w(!1), []);
  D(() => {
    t || w(!1);
  }, [t]);
  const p = ({ page: x, pane: N, region: P, canvas: R }) => {
    w(!1), f({ kind: "picture", source: { page: x, pane: N }, picture: () => Wa({ ...i, loadTranslated: c.loadPdf }, { page: x, pane: N, region: P, canvas: R }) });
  }, k = W(() => ({
    onCrop: () => w(!0),
    ...t && LS() ? { why: "屏幕窄，白板盖住了书页；在书上对着图点右键也能放" } : {}
  }), [t]), [y, v] = A(""), g = _((x) => _S({ regions: o, metadata: a, hoveredItemId: s, pdfDocuments: i, translatedPane: c }, x, {
    put: f,
    teachBlocked: d ? "" : "还没接上 AI"
  }), [o, a, s, i, c, f, d]), S = W(() => ({ menuItems: g, takesPointer: m }), [g, m]);
  if (st(S), !n) return null;
  const T = /* @__PURE__ */ h(Gn, { fallback: null, children: /* @__PURE__ */ h($S, { open: t, onClose: e.closePanel, inbox: u, askPort: d, crop: k, onUnsaved: v }) });
  return /* @__PURE__ */ $(Ae, { children: [
    e.panelHost ? yn(T, e.panelHost) : T,
    m ? /* @__PURE__ */ h(uu, { then: "放上白板", onDone: p, onCancel: b }) : null,
    y && !t ? /* @__PURE__ */ $("div", { className: "reader-highlight-error", role: "status", children: [
      "白板没存上：",
      y,
      "。再打开白板会接着存"
    ] }) : null
  ] });
}
const OS = {
  id: "whiteboard",
  title: "白板",
  Component: CS,
  panels: [fa]
}, Xu = "reader-xref", ha = "data-xref", _n = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, DS = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${_n})`), BS = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function ma(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function FS(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function zS(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function HS(e, t, n) {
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
function US(e, t, n) {
  return (e.find((o) => Ke(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function jS(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const a = Ke(r), s = zS(r);
    if (a === "formula") {
      for (const w of s.matchAll(BS)) {
        const b = ma(w[1]);
        b && n({ key: `equation:${b}`, kind: "equation", label: b, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (a !== "text" && a !== "region") return;
    const i = DS.exec(s);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && s.length > 400) return;
    const l = FS(i[1]), u = ma(i[2]), d = HS(e, o, l), f = [...d.map((w) => w.itemId), r.itemId], m = new Map(e.map((w, b) => [w.itemId, b]));
    f.sort((w, b) => (m.get(w) ?? 0) - (m.get(b) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: US(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const WS = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${_n})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${_n})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${_n})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${_n})\s*[）)]`, "g"), kind: () => "equation" }
];
function qS(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: a } of WS) {
    o.lastIndex = 0;
    for (const s of e.matchAll(o)) {
      const i = s.length > 2 ? s[1] : "", c = ma(s[s.length - 1]), l = `${a(i)}:${c}`;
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
function KS(e, t) {
  return qS(e, t).map((n) => ({ start: n.start, end: n.end, className: Xu, attrs: { [ha]: n.key } }));
}
const VS = { figure: "图", table: "表", equation: "式" };
function Wi(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${VS[e.kind]} ${e.label}`;
}
const XS = 380, YS = 320, Zt = 8;
function JS(e, t, n) {
  const r = Math.max(Zt, Math.min(e.left, n.width - t.width - Zt)), o = e.bottom + Zt, a = o + t.height <= n.height - Zt ? o : Math.max(Zt, e.top - Zt - t.height);
  return { left: r, top: a };
}
function GS({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const a = e.target.itemIds.map((m) => t.find((w) => w.itemId === m)).filter((m) => !!m);
  if (!a.length) return null;
  const s = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const m of s) {
    const w = m === "translated" && !r.translated ? o : null, b = w ? r.source : r[m], p = b ? ES(a, n, m) : null;
    if (b && p) {
      i = { pdf: b, where: p, layout: w };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(XS, YS / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = JS(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ $("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ $("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: Wi(e.target) }),
      /* @__PURE__ */ $("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(Vu, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ h(rr, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: Wi(e.target) })
  ] });
}
const ZS = 250;
function QS(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function eT(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1), s = n === "back" ? { back: a, forward: [...e.forward, t] } : { back: [...e.back, t], forward: a };
  return { to: o, history: s };
}
function tT({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, a] = A(null), [s, i] = A({ back: [], forward: [] }), c = I(s);
  c.current = s;
  const l = I(null), u = I({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = _(() => {
    const { shellEl: m, primaryPane: w } = u.current;
    return sn(m, w);
  }, []);
  D(() => {
    if (!e) return;
    const m = (v) => {
      var g, S;
      return (S = (g = v.target) == null ? void 0 : g.closest) == null ? void 0 : S.call(g, `.${Xu}`);
    }, w = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, b = (v) => {
      var x;
      const g = m(v);
      if (!g) return;
      const S = u.current.index.get(g.getAttribute(ha) || "");
      if (!S) return;
      const T = ((x = g.closest("[data-reader-pane]")) == null ? void 0 : x.getAttribute("data-reader-pane")) || u.current.primaryPane;
      w(), l.current = window.setTimeout(() => {
        const N = g.getBoundingClientRect();
        a({ target: S, pane: T, anchor: { left: N.left, top: N.top, right: N.right, bottom: N.bottom } });
      }, ZS);
    }, p = (v) => {
      const g = m(v);
      !g || g.contains(v.relatedTarget) || (w(), a(null));
    }, k = (v) => {
      var N, P;
      const g = m(v);
      if (!g || v.button !== 0 || v.metaKey || v.ctrlKey || v.shiftKey || `${((N = window.getSelection) == null ? void 0 : N.call(window)) || ""}`.trim()) return;
      const S = u.current.index.get(g.getAttribute(ha) || "");
      if (!S) return;
      v.preventDefault(), v.stopPropagation(), w(), a(null);
      const T = ((P = g.closest("[data-reader-pane]")) == null ? void 0 : P.getAttribute("data-reader-pane")) || u.current.primaryPane, x = d();
      x && i((R) => QS(R, x)), u.current.follow(S, T);
    }, y = () => {
      w(), a(null);
    };
    return e.addEventListener("pointerover", b), e.addEventListener("pointerout", p), e.addEventListener("click", k, !0), e.addEventListener("scroll", y, { passive: !0 }), () => {
      w(), e.removeEventListener("pointerover", b), e.removeEventListener("pointerout", p), e.removeEventListener("click", k, !0), e.removeEventListener("scroll", y);
    };
  }, [e, d]);
  const f = _((m) => {
    const w = d();
    if (!w) return !1;
    const b = eT(c.current, w, m);
    if (!b) return !1;
    const { shellEl: p, primaryPane: k } = u.current;
    return Bt(p, b.to, "auto", k) ? (i(b.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: _(() => a(null), []),
    canGoBack: s.back.length > 0,
    backPage: s.back.length ? s.back[s.back.length - 1].page : null,
    goBack: _(() => f("back"), [f])
  };
}
const nT = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function rT() {
  const e = He(), t = W(() => jS(e.regions), [e.regions]), { jumpToBlock: n } = e, r = _((s, i) => n(s.itemId, i, "引用"), [n]), o = tT({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), a = W(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (s) => KS(s, t) : void 0,
    shortcuts: nT
  }), [t]);
  return st(a), /* @__PURE__ */ $(Ae, { children: [
    o.preview ? /* @__PURE__ */ h(GS, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ $(J, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ h(Oc, { ...Me, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const oT = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: rT }, qi = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), Yu = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, aT = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function sT(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function To([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function ct(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, a = { ...o.items };
  for (const s of n) a[s] = r(a[s] ?? sT(s));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: a } } };
}
function ut(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function Ki(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function iT(e) {
  return e.role === "reviewer" ? `审校${To(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${To(e.range)}` : `翻译${To(e.range)}`;
}
function cT(e, t) {
  var s, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], a = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = a.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...a,
        pages: { ...a.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${Yu[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
        const u = Object.values(l.pages[r].items).filter((d) => d.status !== "skipped" && d.status !== "kept" && d.status !== "done");
        l = ct(l, r, u.map((d) => d.id), (d) => ut(d, n, "排好版，落到书页上", "done", { status: "done" })), l = { ...l, counts: { ...l.counts, done: l.counts.done + u.length } };
      }
      return l;
    }
    case "items_skipped": {
      let c = a;
      for (const { item_id: l, reason: u } of t.items)
        c = ct(c, r, [l], (d) => ut(d, n, `不用翻：${u}`, "skip", { status: "skipped", note: u }));
      return c;
    }
    case "batch_sent": {
      const c = a.batches[t.batch_id], l = { role: t.role, section: t.section ?? null, ids: [...(c == null ? void 0 : c.ids) ?? [], ...o], range: t.page_range }, u = (t.batch_size ?? o.length) - 1, d = t.role === "reviewer" ? `交给审校（这一批 ${t.batch_size ?? o.length} 段）` : t.role === "fallback" ? "单独重交给模型" : `${u ? `和 ${u} 段一起` : "单独"}交给模型${l.section ? `（第 ${l.section} 节）` : ""}`;
      return ct({ ...a, batches: { ...a.batches, [t.batch_id]: l }, stage: iT(l) }, r, o, (m) => ut(
        m,
        n,
        `${d}${t.cached ? " · 缓存里有" : ""}`,
        "send",
        { status: t.role === "reviewer" ? "reviewing" : "sent", batch: t.batch_id }
      ));
    }
    case "item_draft":
      return ct(a, r, o.slice(0, 1), (c) => ({ ...c, status: c.status === "reviewing" ? "reviewing" : "drafting", draft: t.text_so_far }));
    case "batch_reset":
      return ct(a, r, ((s = a.batches[t.batch_id]) == null ? void 0 : s.ids) ?? o, (c) => ut(c, n, `作废重来：${t.reason}`, "retry", { status: "sent", draft: "" }));
    case "batch_done": {
      const c = `${(t.elapsed_ms / 1e3).toFixed(1)} 秒`, l = ((i = a.batches[t.batch_id]) == null ? void 0 : i.role) === "reviewer";
      let u = ct(a, r, t.ok_ids, (f) => ut(f, n, l ? `审校看完 · ${c}` : `译好了 · ${c}`, "ok", { status: "translated" }));
      const d = [...t.missing_ids ?? [], ...t.invalid_ids ?? []];
      return u = ct(u, r, d, (f) => ut(f, n, (t.missing_ids ?? []).includes(f.id) ? "这一批交回来时漏了它" : "译文没通过检查", "retry", { status: "retry" })), u;
    }
    case "item_route": {
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = ct(a, r, o, (u) => ut(u, n, `${aT[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = ct(a, r, o.slice(0, 1), (l) => ut(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? Ki(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = ct(a, r, o.slice(0, 1), (l) => ut(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? Ki(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
    }
    case "item_doubt": {
      const c = ct(a, r, o.slice(0, 1), (l) => ut(l, n, `拿不准：${t.reason}`, "doubt", { doubt: t.reason }));
      return { ...c, counts: { ...c.counts, doubts: c.counts.doubts + 1 } };
    }
    case "thinking":
      return { ...a, thinking: t.text };
    default:
      return a;
  }
}
function lT(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function uT(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const dT = Yu, fT = 1800;
function hT() {
  let e = qi, t = [];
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
      s && t.push(a), e = cT(e, a), o();
    },
    finish() {
      e = lT(e), o();
    },
    reset(a = !0) {
      e = qi, a || (t = []), o();
    },
    recorded: () => t
  };
}
function mT(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let a = 0;
  return r.forEach((s, i) => {
    const c = i ? Math.min(Math.max(s.ts - r[i - 1].ts, 0), fT) : 0;
    a += c / t, o.push(setTimeout(() => e.push(s, !1), a));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, a + 200)), () => o.forEach(clearTimeout);
}
function Ju(e, t) {
  return Kt(e.subscribe, () => e.get().pages[t]);
}
function pT(e) {
  return Kt(e.subscribe, e.get);
}
function gT({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = W(() => hT(), [r]), a = Kt(o.subscribe, () => o.get().started), [s, i] = A(!0), [c, l] = A(/* @__PURE__ */ new Map()), [u, d] = A(!1), f = I(null), [m, w] = A("");
  D(() => {
    n && w(r);
  }, [n, r]);
  const b = m === r;
  D(() => {
    if (!e || !t || !b) return;
    const k = new AbortController();
    return e.stream(t, { signal: k.signal, onEvent: (y) => o.push(y) }).then(() => {
      k.signal.aborted || o.finish();
    }, () => {
    }), () => k.abort();
  }, [e, t, b, o]), D(() => {
    if (!a || !t) return;
    const k = Qc();
    if (!k) return;
    const y = new AbortController();
    return k.fetchLayout(t, { signal: y.signal }).then(
      (v) => l(new Map(v.pages.map((g) => [g.page_idx, g]))),
      () => {
      }
    ), () => y.abort();
  }, [a, t]), D(() => () => {
    var k;
    return (k = f.current) == null ? void 0 : k.call(f);
  }, [o]);
  const p = _((k) => {
    var y;
    (y = f.current) == null || y.call(f), i(!0), d(!0), f.current = mT(o, k, () => d(!1));
  }, [o]);
  return { store: o, started: a, shown: s, setShown: i, layout: c, replaying: u, replay: p };
}
const yT = 58, bT = 96, wT = 720;
function vT(e) {
  const [t, n] = A(null);
  return Ie(() => {
    if (!e) return;
    const r = () => {
      const a = e.getBoundingClientRect(), s = a.width <= wT ? bT : yT;
      n({ top: a.top + s, left: a.left + a.width / 2, maxWidth: Math.min(720, a.width - 24) });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function kT({ trace: e, shellEl: t, total: n }) {
  const r = pT(e.store), o = vT(t), [a, s] = A(0);
  if (D(() => {
    r.counts.terms && s((m) => m + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const m of Object.values(r.pages))
    for (const w of Object.values(m.items)) (w.status === "done" || w.status === "skipped" || w.status === "kept") && (i += 1);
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
            ] }, `terms-${a}`),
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
            r.finished && !e.replaying && e.store.recorded().length ? /* @__PURE__ */ $(Ae, { children: [
              /* @__PURE__ */ $(J, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ h(Af, { ...jr, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ h(J, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ h(J, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ h(ht, { ...Me, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ h("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const ST = 45, TT = 0.9;
function ET() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function xT(e, t = !0) {
  const n = [...e], r = !t || ET() || typeof requestAnimationFrame != "function", [o, a] = A(r ? n.length : 0), s = I(e), i = I(o);
  return D(() => {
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
      const w = c - i.current, b = Math.max(ST, w / TT);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(b * m))), a(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : a(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const Vi = {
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
function MT(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function RT({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = xT(e.draft, !n), o = { fontSize: `${t}px` };
  if (n && e.draft.includes(n.after)) {
    const a = e.draft.indexOf(n.after);
    return /* @__PURE__ */ $("div", { className: "reader-trace-draft", style: o, children: [
      e.draft.slice(0, a),
      /* @__PURE__ */ h("del", { children: n.before }),
      /* @__PURE__ */ h("ins", { children: n.after }),
      e.draft.slice(a + n.after.length),
      /* @__PURE__ */ h("span", { className: "reader-trace-reason", children: n.reason })
    ] });
  }
  return /* @__PURE__ */ $("div", { className: "reader-trace-draft", style: o, children: [
    r,
    r !== e.draft ? /* @__PURE__ */ h("span", { className: "reader-trace-caret", "aria-hidden": !0 }) : null
  ] });
}
function PT({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ $("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ $("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ h("span", { children: "这一段的经历" }),
      /* @__PURE__ */ h(J, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ h(ht, { ...Me, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("ol", { className: "reader-trace-timeline", children: e.history.map((o, a) => /* @__PURE__ */ $("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ h("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ h("span", { children: o.text })
    ] }, a)) })
  ] });
}
function IT({ store: e, pageIdx: t }) {
  const n = Ju(e, t);
  if (!n) return null;
  const { done: r, active: o } = uT(n), a = ["ocr", "translate", "review", "render"], s = r === 4 ? "这一页翻完了" : o ? `这一页正在${dT[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ $("div", { className: "reader-trace-ring", title: s, "aria-label": s, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: a.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function AT({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [a, s, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: a * n, top: s * n, width: (i - a) * n, height: (c - s) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ $("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && MT(t) ? /* @__PURE__ */ h(RT, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ h(J, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${Vi.skipped} · ${t.note}` : Vi[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(PT, { item: t, onClose: () => o(null) }) : null
  ] });
}
function NT({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, a = Ju(e, o), [s, i] = A(null), c = I(e.get().fxSeq);
  if (D(() => {
    if (!s) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [s]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ $("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(AT, { block: d, item: a == null ? void 0 : a.items[d.item_id], scale: l, open: s === d.item_id, onOpen: i }, d.item_id)),
    ((a == null ? void 0 : a.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(IT, { store: e, pageIdx: o })
  ] });
}
function _T() {
  const e = He(), t = W(() => {
    try {
      return Je().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = gT({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: a, setShown: s, layout: i } = n, c = W(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = W(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: a ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: Nf,
      place: "bottom",
      pressed: a,
      onClick: () => s((u) => !u)
    }],
    pageLayer: a ? ({ page: u, width: d, pane: f, active: m }) => f === "source" && m ? /* @__PURE__ */ h(NT, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, a, s, r, i]);
  return st(l), o && a ? /* @__PURE__ */ h(kT, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const LT = { id: "translation-trace", title: "翻译过程", Component: _T }, eo = [B0, H0, Dv, qv, oT, SS, g0, Pv, mk, OS, LT, T0, tS];
function Ga(e = eo) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: a, needsJob: s }) => ({ id: n, label: r, short: o, Icon: a, needsJob: s })));
}
function $T(e, t = eo) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function CT(e) {
  const t = Ge(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(Ae, { children: (e.tabs ?? Ga()).map(({ id: s, label: i, Icon: c, needsJob: l }) => {
    const u = n === s, d = l && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ h(
      $t,
      {
        name: e.named ? i : void 0,
        note: d ? "需打开任务阅读" : void 0,
        className: "reader-panel-toggle",
        "aria-label": f,
        "aria-pressed": u,
        title: d ? `${i} 需打开任务阅读` : i,
        disabled: d,
        onClick: () => u ? a() : o(s),
        children: /* @__PURE__ */ h(c, { className: "reader-close-home-icon", ...Te, "aria-hidden": !0 })
      },
      s
    );
  }) });
}
function OT(e) {
  const t = Ge(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, a = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = Ga().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
    key: c,
    label: l,
    short: u,
    Icon: d,
    disabled: f && o,
    selected: n === c,
    badge: r == null ? void 0 : r[c],
    onClick: () => a(c)
  }));
  return n ? /* @__PURE__ */ $("header", { className: "reader-assistant-dock-header", children: [
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: m, onClick: w }) => /* @__PURE__ */ $(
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
          /* @__PURE__ */ h(u, { ...Me, "aria-hidden": !0 }),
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
        children: /* @__PURE__ */ h(ht, { ...Te, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function DT(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function BT(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function FT(e) {
  return e / 100 * window.innerHeight;
}
function zT(e) {
  return e / 100 * window.innerWidth;
}
function HT(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function Ln({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, a] = HT(n);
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
      r = BT(t, o);
      break;
    }
    case "em": {
      r = DT(t, o);
      break;
    }
    case "vh": {
      r = FT(o);
      break;
    }
    case "vw": {
      r = zT(o);
      break;
    }
  }
  return r;
}
function Ye(e) {
  return parseFloat(e.toFixed(3));
}
function hn({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function pa(e) {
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
    const { element: o, panelConstraints: a } = r;
    let s = 0;
    if (a.collapsedSize !== void 0) {
      const u = Ln({
        groupSize: n,
        panelElement: o,
        styleProp: a.collapsedSize
      });
      s = Ye(u / n * 100);
    }
    let i;
    if (a.defaultSize !== void 0) {
      const u = Ln({
        groupSize: n,
        panelElement: o,
        styleProp: a.defaultSize
      });
      i = Ye(u / n * 100);
    }
    let c = 0;
    if (a.minSize !== void 0) {
      const u = Ln({
        groupSize: n,
        panelElement: o,
        styleProp: a.minSize
      });
      c = Ye(u / n * 100);
    }
    let l = 100;
    if (a.maxSize !== void 0) {
      const u = Ln({
        groupSize: n,
        panelElement: o,
        styleProp: a.maxSize
      });
      l = Ye(u / n * 100);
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
function Ce(e, t = "Assertion error") {
  if (!e)
    throw Error(t);
}
function ga(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? UT : jT
  );
}
function UT(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function jT(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function Gu(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function Zu(e, t) {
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
function WT({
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
    const { x: i, y: c } = Zu(r, s), l = e === "horizontal" ? i : c;
    l < a && (a = l, o = s);
  }
  return Ce(o, "No rect found"), o;
}
let br;
function qT() {
  return br === void 0 && (typeof matchMedia == "function" ? br = !!matchMedia("(pointer:coarse)").matches : br = !1), br;
}
function Qu(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, a = ga(
    n,
    Array.from(t.children).filter(Gu).map((w) => ({ element: w }))
  ).map(({ element: w }) => w), s = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, m = [];
  {
    let w = -1;
    for (const b of a)
      b.hasAttribute("data-panel") && (w++, b.hasAttribute("data-disabled") || (d++, l === -1 && (l = w), u = w));
  }
  if (d > 1) {
    let w = -1;
    for (const b of a)
      if (b.hasAttribute("data-panel")) {
        w++;
        const p = r.find(
          (k) => k.element === b
        );
        if (p) {
          if (f) {
            const k = f.element.getBoundingClientRect(), y = b.getBoundingClientRect();
            let v;
            if (c) {
              const g = n === "horizontal" ? new DOMRect(
                k.right,
                k.top,
                0,
                k.height
              ) : new DOMRect(
                k.left,
                k.bottom,
                k.width,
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
                  const T = m[0], x = WT({
                    orientation: n,
                    rects: [k, y],
                    targetRect: T.element.getBoundingClientRect()
                  });
                  v = [
                    T,
                    x === k ? S : g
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
                  k.right,
                  y.top,
                  y.left - k.right,
                  y.height
                ) : new DOMRect(
                  y.left,
                  k.bottom,
                  y.width,
                  y.top - k.bottom
                )
              ];
            for (const g of v) {
              let S = "width" in g ? g : g.element.getBoundingClientRect();
              const T = qT() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (S.width < T) {
                const N = T - S.width;
                S = new DOMRect(
                  S.x - N / 2,
                  S.y,
                  S.width + N,
                  S.height
                );
              }
              if (S.height < T) {
                const N = T - S.height;
                S = new DOMRect(
                  S.x,
                  S.y - N / 2,
                  S.width,
                  S.height + N
                );
              }
              const x = w <= l || w > u;
              !i && !x && s.push({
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
          (k) => k.element === b
        );
        p ? m.push(p) : (f = void 0, m = []);
      } else
        c = !0;
  }
  return s;
}
var Rt;
class ed {
  constructor() {
    ws(this, Rt, {});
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
    vs(this, Rt, {});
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
const Za = new ed();
function Ut() {
  return cn;
}
function KT(e) {
  return Za.addListener("change", e);
}
function VT(e) {
  const t = cn, n = { ...cn };
  n.cursorFlags = e, cn = n, Za.emit("change", {
    prev: t,
    next: n
  });
}
function ln(e) {
  const t = cn;
  cn = e, Za.emit("change", {
    prev: t,
    next: e
  });
}
const XT = (e) => e, Eo = () => {
}, td = 1, nd = 2, rd = 4, od = 8, Xi = 3, Yi = 12;
let wr;
function Ji() {
  return wr === void 0 && (wr = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (wr = !0)), wr;
}
function YT({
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
        if (e && Ji()) {
          const a = (e & td) !== 0, s = (e & nd) !== 0, i = (e & rd) !== 0, c = (e & od) !== 0;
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
    return Ji() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const Gi = /* @__PURE__ */ new WeakMap();
function Qa(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = Gi.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = Ut();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = YT({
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
  Gi.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let ft = /* @__PURE__ */ new Map();
const ad = new ed();
function JT(e) {
  ft = new Map(ft), ft.delete(e);
}
function Zi(e, t) {
  for (const [n] of ft)
    if (n.id === e)
      return n;
}
function At(e, t) {
  for (const [n, r] of ft)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function Xt() {
  return ft;
}
function es(e, t) {
  return ad.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function Tt(e, t, n) {
  const r = ft.get(e);
  ft = new Map(ft), ft.set(e, t), ad.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function sd(e) {
  const t = Ut();
  let n = !1;
  switch (t.state) {
    case "active":
      ln({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (Qa(e), n = !0, t.hitRegions.forEach((r) => {
        const o = At(r.group.id, !0);
        Tt(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function Qi(e) {
  e.defaultPrevented || sd(e.currentTarget);
}
function GT(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const a of t) {
    const s = Zu(n, a.rect);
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
function ZT(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function QT(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: nc(e),
    b: nc(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  Ce(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: tc(ec(n.a)),
    b: tc(ec(n.b))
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
const eE = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function tE(e) {
  const t = getComputedStyle(id(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function nE(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || tE(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || eE.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function ec(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (Ce(n, "Missing node"), nE(n)) return n;
  }
  return null;
}
function tc(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function nc(e) {
  const t = [];
  for (; e; )
    t.push(e), e = id(e);
  return t;
}
function id(e) {
  const { parentNode: t } = e;
  return ZT(t) ? t.host : t;
}
function rE(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function oE({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!Gu(n) || n.contains(e) || e.contains(n))
    return !0;
  if (QT(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (rE(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function ts(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const a = Qu(o), s = GT(o.orientation, a, {
      x: e.clientX,
      y: e.clientY
    });
    s && s.distance.x <= 0 && s.distance.y <= 0 && oE({
      groupElement: o.element,
      hitRegion: s.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(s.hitRegion);
  }), n;
}
function aE(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function je(e, t, n = 0) {
  return Math.abs(Ye(e) - Ye(t)) <= n;
}
function dt(e, t) {
  return je(e, t) ? 0 : e > t ? 1 : -1;
}
function on({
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
  if (dt(r, c) < 0)
    if (a) {
      const l = (o + c) / 2;
      dt(r, l) < 0 ? r = o : r = c;
    } else
      r = c;
  return r = Math.min(i, r), r = Ye(r), r;
}
function Kn({
  delta: e,
  initialLayout: t,
  panelConstraints: n,
  pivotIndices: r,
  prevLayout: o,
  trigger: a
}) {
  if (je(e, 0))
    return t;
  const s = a === "imperative-api", i = Object.values(t), c = Object.values(o), l = [...i], [u, d] = r;
  Ce(u != null, "Invalid first pivot index"), Ce(d != null, "Invalid second pivot index");
  let f = 0;
  switch (a) {
    case "keyboard": {
      {
        const b = e < 0 ? d : u, p = n[b];
        Ce(
          p,
          `Panel constraints not found for index ${b}`
        );
        const {
          collapsedSize: k = 0,
          collapsible: y,
          minSize: v = 0
        } = p;
        if (y) {
          const g = i[b];
          if (Ce(
            g != null,
            `Previous layout not found for panel index ${b}`
          ), je(g, k)) {
            const S = v - g;
            dt(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      {
        const b = e < 0 ? u : d, p = n[b];
        Ce(
          p,
          `No panel constraints found for index ${b}`
        );
        const {
          collapsedSize: k = 0,
          collapsible: y,
          minSize: v = 0
        } = p;
        if (y) {
          const g = i[b];
          if (Ce(
            g != null,
            `Previous layout not found for panel index ${b}`
          ), je(g, v)) {
            const S = g - k;
            dt(S, Math.abs(e)) > 0 && (e = e < 0 ? 0 - S : S);
          }
        }
      }
      break;
    }
    default: {
      const b = e < 0 ? d : u, p = n[b];
      Ce(
        p,
        `Panel constraints not found for index ${b}`
      );
      const k = i[b], { collapsible: y, collapsedSize: v, minSize: g } = p;
      if (y && dt(k, g) < 0)
        if (e > 0) {
          const S = g - v, T = S / 2, x = k + e;
          dt(x, g) < 0 && (e = dt(e, T) <= 0 ? 0 : S);
        } else {
          const S = g - v, T = 100 - S / 2, x = k - e;
          dt(x, g) < 0 && (e = dt(100 + e, T) > 0 ? 0 : -S);
        }
      break;
    }
  }
  {
    const b = e < 0 ? 1 : -1;
    let p = e < 0 ? d : u, k = 0;
    for (; ; ) {
      const v = i[p];
      Ce(
        v != null,
        `Previous layout not found for panel index ${p}`
      );
      const g = on({
        overrideDisabledPanels: s,
        panelConstraints: n[p],
        prevSize: v,
        size: 100
      }) - v;
      if (k += g, p += b, p < 0 || p >= n.length)
        break;
    }
    const y = Math.min(Math.abs(e), Math.abs(k));
    e = e < 0 ? 0 - y : y;
  }
  {
    let b = e < 0 ? u : d;
    for (; b >= 0 && b < n.length; ) {
      const p = Math.abs(e) - Math.abs(f), k = i[b];
      Ce(
        k != null,
        `Previous layout not found for panel index ${b}`
      );
      const y = k - p, v = on({
        overrideDisabledPanels: s,
        panelConstraints: n[b],
        prevSize: k,
        size: y
      });
      if (!je(k, v) && (f += k - v, l[b] = v, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? b-- : b++;
    }
  }
  if (aE(c, l))
    return o;
  {
    const b = e < 0 ? d : u, p = i[b];
    Ce(
      p != null,
      `Previous layout not found for panel index ${b}`
    );
    const k = p + f, y = on({
      overrideDisabledPanels: s,
      panelConstraints: n[b],
      prevSize: p,
      size: k
    });
    if (l[b] = y, !je(y, k)) {
      let v = k - y, g = e < 0 ? d : u;
      for (; g >= 0 && g < n.length; ) {
        const S = l[g];
        Ce(
          S != null,
          `Previous layout not found for panel index ${g}`
        );
        const T = S + v, x = on({
          overrideDisabledPanels: s,
          panelConstraints: n[g],
          prevSize: S,
          size: T
        });
        if (je(S, x) || (v -= x - S, l[g] = x), je(v, 0))
          break;
        e > 0 ? g-- : g++;
      }
    }
  }
  const m = Object.values(l).reduce(
    (b, p) => p + b,
    0
  );
  if (!je(m, 100, 0.1))
    return o;
  const w = Object.keys(o);
  return l.reduce((b, p, k) => (b[w[k]] = p, b), {});
}
function jt(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || dt(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function Wt({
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
  if (!je(o, 100) && r.length > 0)
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      Ce(c != null, `No layout data found for index ${i}`);
      const l = 100 / o * c;
      r[i] = l;
    }
  let a = 0;
  for (let i = 0; i < t.length; i++) {
    const c = n[i];
    Ce(c != null, `No layout data found for index ${i}`);
    const l = r[i];
    Ce(l != null, `No layout data found for index ${i}`);
    const u = on({
      overrideDisabledPanels: !0,
      panelConstraints: t[i],
      prevSize: c,
      size: l
    });
    l != u && (a += l - u, r[i] = u);
  }
  if (!je(a, 0))
    for (let i = 0; i < t.length; i++) {
      const c = r[i];
      Ce(c != null, `No layout data found for index ${i}`);
      const l = c + a, u = on({
        overrideDisabledPanels: !0,
        panelConstraints: t[i],
        prevSize: c,
        size: l
      });
      if (c !== u && (a -= u - c, r[i] = u, je(a, 0)))
        break;
    }
  const s = Object.keys(e);
  return r.reduce((i, c, l) => (i[s[l]] = c, i), {});
}
function cd({
  groupId: e,
  panelId: t
}) {
  const n = () => {
    const c = Xt();
    for (const [
      l,
      {
        defaultLayoutDeferred: u,
        derivedPanelConstraints: d,
        layout: f,
        groupSize: m,
        separatorToPanels: w
      }
    ] of c)
      if (l.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: l,
          groupSize: m,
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
    const f = a(), m = l.findIndex((p) => p.id === t), w = m === 0, b = m === l.length - 1;
    if (b && c < f && (w || l.slice(0, m).every((p, k) => {
      const y = d[k];
      return (y == null ? void 0 : y.collapsible) && je(y.collapsedSize, u[y.panelId]);
    }))) {
      const p = l.slice(0, m).reduce((k, y) => k + u[y.id], 0);
      return {
        ...u,
        [t]: Ye(100 - p)
      };
    }
    return Kn({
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
      layout: w,
      separatorToPanels: b
    } = n(), p = s({
      nextSize: c,
      panels: f.panels,
      prevLayout: w,
      derivedPanelConstraints: d
    }), k = Wt({
      layout: p,
      panelConstraints: d
    });
    jt(w, k) || Tt(f, {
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
      return c && je(l, u);
    },
    resize: (c) => {
      const { group: l } = n(), { element: u } = o(), d = hn({ group: l }), f = Ln({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), m = Ye(f / d * 100);
      i(m);
    }
  };
}
function rc(e) {
  if (e.defaultPrevented)
    return;
  const t = Xt();
  ts(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, a = cd({
          groupId: n.group.id,
          panelId: r.id
        });
        a && o !== void 0 && (a.resize(o), e.preventDefault());
      }
    }
  });
}
function Mr(e) {
  const t = Xt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function ld({
  groupId: e
}) {
  const t = () => {
    const n = Xt();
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
      } = t(), l = Wt({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (jt(i, l) || Tt(a, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: s,
        layout: l,
        separatorToPanels: c
      }), l);
    }
  };
}
function _t(e, t) {
  const n = Mr(e), r = At(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  Ce(o, "Matching separator not found");
  const a = r.separatorToPanels.get(o);
  Ce(a, "Matching panels not found");
  const s = a.map((u) => n.panels.indexOf(u)), i = ld({ groupId: n.id }).getLayout(), c = Kn({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: s,
    prevLayout: i,
    trigger: "keyboard"
  }), l = Wt({
    layout: c,
    panelConstraints: r.derivedPanelConstraints
  });
  jt(i, l) || Tt(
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
function oc(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = Mr(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && _t(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && _t(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && _t(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && _t(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), _t(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = Mr(t), o = At(r.id, !0), { derivedPanelConstraints: a, layout: s, separatorToPanels: i } = o, c = r.separators.find(
          (f) => f.element === t
        );
        Ce(c, "Matching separator not found");
        const l = i.get(c);
        Ce(l, "Matching panels not found");
        const u = l[0], d = a.find(
          (f) => f.panelId === u.id
        );
        if (Ce(d, "Panel metadata not found"), d.collapsible) {
          const f = s[u.id], m = d.collapsedSize === f ? r.mutableState.expandedPanelSizes[u.id] ?? d.minSize : d.collapsedSize;
          _t(t, m - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = Mr(t).separators.map(
          (s) => s.element
        ), o = Array.from(r).findIndex(
          (s) => s === e.currentTarget
        );
        Ce(o !== null, "Index not found");
        const a = e.shiftKey ? o > 0 ? o - 1 : r.length - 1 : o + 1 < r.length ? o + 1 : 0;
        r[a].focus({
          preventScroll: !0
        });
        break;
      }
      case "Home": {
        e.preventDefault(), _t(t, -100);
        break;
      }
    }
}
function ac(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Xt(), n = ts(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((a) => {
    a.separator && (o || (o = !0, a.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const s = t.get(a.group);
    s && r.set(a.group, s.layout);
  }), ln({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function ud({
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
    const { group: u, groupSize: d } = l, { orientation: f, panels: m } = u, { disableCursor: w } = u.mutableState;
    let b = 0;
    a ? f === "horizontal" ? b = (t.clientX - a.x) / d * 100 : b = (t.clientY - a.y) / d * 100 : f === "horizontal" ? b = t.clientX < 0 ? -100 : 100 : b = t.clientY < 0 ? -100 : 100;
    const p = r.get(u), k = o.get(u);
    if (!p || !k)
      return;
    const {
      defaultLayoutDeferred: y,
      derivedPanelConstraints: v,
      groupSize: g,
      layout: S,
      separatorToPanels: T
    } = k;
    if (v && S && T) {
      const x = Kn({
        delta: b,
        initialLayout: p,
        panelConstraints: v,
        pivotIndices: l.panels.map((N) => m.indexOf(N)),
        prevLayout: S,
        trigger: "mouse-or-touch"
      });
      if (jt(x, S)) {
        if (b !== 0 && !w)
          switch (f) {
            case "horizontal": {
              i |= b < 0 ? td : nd;
              break;
            }
            case "vertical": {
              i |= b < 0 ? rd : od;
              break;
            }
          }
      } else
        Tt(l.group, {
          defaultLayoutDeferred: y,
          derivedPanelConstraints: v,
          groupSize: g,
          layout: x,
          separatorToPanels: T
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= s & Xi : c |= i & Xi, t.movementY === 0 ? c |= s & Yi : c |= i & Yi, VT(c), Qa(e);
}
function sc(e) {
  const t = Xt(), n = Ut();
  switch (n.state) {
    case "active":
      ud({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function ic(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = Ut(), n = Xt();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        ln({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((a) => {
          const s = At(a.group.id, !0);
          Tt(a.group, s, {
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
      ud({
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
      const a = ts(e, n);
      a.length === 0 ? t.state !== "inactive" && ln({
        cursorFlags: 0,
        state: "inactive"
      }) : ln({
        cursorFlags: 0,
        hitRegions: a,
        state: "hover"
      }), Qa(e.currentTarget);
      break;
    }
  }
}
function cc(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (Ut().state) {
      case "hover":
        ln({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function lc(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || sd(e.currentTarget) && e.preventDefault();
}
function uc(e) {
  let t = 0, n = 0;
  const r = {};
  for (const a of e)
    if (a.defaultSize !== void 0) {
      t++;
      const s = Ye(a.defaultSize);
      n += s, r[a.panelId] = s;
    } else
      r[a.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const a = Ye((100 - n) / o);
    for (const s of e)
      s.defaultSize === void 0 && (r[s.panelId] = a);
  }
  return r;
}
function sE(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((c) => c.element === t);
  if (!r || !r.onResize)
    return;
  const o = hn({ group: e }), a = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, s = r.mutableValues.prevSize, i = {
    asPercentage: Ye(a / o * 100),
    inPixels: a
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, s);
}
function iE(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function cE({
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
        const m = f / 100 * n, w = Ye(
          m / t * 100
        );
        i.set(d.id, w), o += w;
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
      u[d] = Ye(
        f / a * l
      );
    }
  else {
    const d = Ye(
      l / c.length
    );
    for (const f of c)
      u[f] = d;
  }
  return u;
}
function lE(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Qt = /* @__PURE__ */ new Map();
function uE(e) {
  let t = !0;
  Ce(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), a = new n((w) => {
    for (const b of w) {
      const { borderBoxSize: p, target: k } = b;
      if (k === e.element) {
        if (t) {
          const y = hn({ group: e });
          if (y === 0)
            return;
          const v = At(e.id);
          if (!v)
            return;
          const g = pa(e), S = v.defaultLayoutDeferred ? uc(g) : v.layout, T = cE({
            group: e,
            nextGroupSize: y,
            prevGroupSize: v.groupSize,
            prevLayout: S
          }), x = Wt({
            layout: T,
            panelConstraints: g
          });
          if (!v.defaultLayoutDeferred && jt(v.layout, x) && iE(
            v.derivedPanelConstraints,
            g
          ) && v.groupSize === y)
            return;
          Tt(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: g,
            groupSize: y,
            layout: x,
            separatorToPanels: v.separatorToPanels
          });
        }
      } else
        sE(e, k, p);
    }
  });
  a.observe(e.element), e.panels.forEach((w) => {
    Ce(
      !r.has(w.id),
      `Panel ids must be unique; id "${w.id}" was used more than once`
    ), r.add(w.id), w.onResize && a.observe(w.element);
  });
  const s = hn({ group: e }), i = pa(e), c = e.panels.map(({ id: w }) => w).join(",");
  let l = e.mutableState.defaultLayout;
  l && (lE(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? uc(i), d = Wt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Qt.set(
    f,
    (Qt.get(f) ?? 0) + 1
  );
  const m = /* @__PURE__ */ new Map();
  return Qu(e).forEach((w) => {
    w.separator && m.set(w.separator, w.panels);
  }), Tt(e, {
    defaultLayoutDeferred: s === 0,
    derivedPanelConstraints: i,
    groupSize: s,
    layout: d,
    separatorToPanels: m
  }), e.separators.forEach((w) => {
    Ce(
      !o.has(w.id),
      `Separator ids must be unique; id "${w.id}" was used more than once`
    ), o.add(w.id), w.element.addEventListener("keydown", oc);
  }), Qt.get(f) === 1 && (f.addEventListener("contextmenu", Qi, !0), f.addEventListener("dblclick", rc, !0), f.addEventListener("pointerdown", ac, !0), f.addEventListener("pointerleave", sc), f.addEventListener("pointermove", ic), f.addEventListener("pointerout", cc), f.addEventListener("pointerup", lc, !0)), function() {
    t = !1, Qt.set(
      f,
      Math.max(0, (Qt.get(f) ?? 0) - 1)
    ), JT(e), e.separators.forEach((w) => {
      w.element.removeEventListener("keydown", oc);
    }), Qt.get(f) || (f.removeEventListener(
      "contextmenu",
      Qi,
      !0
    ), f.removeEventListener(
      "dblclick",
      rc,
      !0
    ), f.removeEventListener(
      "pointerdown",
      ac,
      !0
    ), f.removeEventListener("pointerleave", sc), f.removeEventListener("pointermove", ic), f.removeEventListener("pointerout", cc), f.removeEventListener("pointerup", lc, !0)), a.disconnect();
  };
}
function dE() {
  const [e, t] = A({}), n = _(() => t({}), []);
  return [e, n];
}
function ns(e) {
  const t = Lc();
  return `${e ?? t}`;
}
const Yt = typeof window < "u" ? Ie : D;
function Dn(e) {
  const t = I(e);
  return Yt(() => {
    t.current = e;
  }, [e]), _(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function rs(...e) {
  return Dn((t) => {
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
function os(e) {
  const t = I({ ...e });
  return Yt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const dd = qt(null);
function fE(e, t) {
  const n = I({
    getLayout: () => ({}),
    setLayout: XT
  });
  Sa(t, () => n.current, []), Yt(() => {
    Object.assign(
      n.current,
      ld({ groupId: e })
    );
  });
}
function fd({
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
  const w = I({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), b = Dn((E) => {
    jt(w.current.onLayoutChange, E) || (w.current.onLayoutChange = E, c == null || c(E));
  }), p = Dn(
    (E, M) => {
      jt(w.current.onLayoutChanged, E) || (w.current.onLayoutChanged = E, l == null || l(E, { isUserInteraction: M }));
    }
  ), k = ns(i), y = I(null), [v, g] = dE(), S = I({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), T = rs(y, a);
  fE(k, s);
  const x = Dn(
    (E, M) => {
      const L = Ut(), B = Zi(E), C = At(E);
      if (C) {
        let z = !1;
        switch (L.state) {
          case "active": {
            z = L.hitRegions.some(
              (K) => K.group === B
            );
            break;
          }
        }
        return {
          flexGrow: C.layout[M] ?? 1,
          pointerEvents: z ? "none" : void 0
        };
      }
      if (n != null && n[M])
        return {
          flexGrow: n == null ? void 0 : n[M]
        };
    }
  ), N = os({
    defaultLayout: n,
    disableCursor: r
  }), P = W(
    () => ({
      get disableCursor() {
        return !!N.disableCursor;
      },
      getPanelStyles: x,
      id: k,
      orientation: u,
      registerPanel: (E) => {
        const M = S.current;
        return M.panels = ga(u, [
          ...M.panels,
          E
        ]), g(), () => {
          M.panels = M.panels.filter(
            (L) => L !== E
          ), g();
        };
      },
      registerSeparator: (E) => {
        const M = S.current;
        return M.separators = ga(u, [
          ...M.separators,
          E
        ]), g(), () => {
          M.separators = M.separators.filter(
            (L) => L !== E
          ), g();
        };
      },
      updatePanelProps: (E, { disabled: M }) => {
        const L = S.current.panels.find(
          (z) => z.id === E
        );
        L && (L.panelConstraints.disabled = M);
        const B = Zi(k), C = At(k);
        B && C && Tt(B, {
          ...C,
          derivedPanelConstraints: pa(B)
        });
      },
      updateSeparatorProps: (E, {
        disabled: M,
        disableDoubleClick: L
      }) => {
        const B = S.current.separators.find(
          (C) => C.id === E
        );
        B && (B.disabled = M, B.disableDoubleClick = L);
      }
    }),
    [x, k, g, u, N]
  ), R = I(null);
  return Yt(() => {
    const E = y.current;
    if (E === null)
      return;
    const M = S.current;
    let L;
    if (N.defaultLayout !== void 0 && Object.keys(N.defaultLayout).length === M.panels.length) {
      L = {};
      for (const Z of M.panels) {
        const oe = N.defaultLayout[Z.id];
        oe !== void 0 && (L[Z.id] = oe);
      }
    }
    const B = {
      disabled: !!o,
      element: E,
      id: k,
      mutableState: {
        defaultLayout: L,
        disableCursor: !!N.disableCursor,
        expandedPanelSizes: S.current.lastExpandedPanelSizes,
        layouts: S.current.layouts
      },
      orientation: u,
      panels: M.panels,
      resizeTargetMinimumSize: M.resizeTargetMinimumSize,
      separators: M.separators
    };
    R.current = B;
    const C = uE(B), { defaultLayoutDeferred: z, derivedPanelConstraints: K, layout: V } = At(B.id, !0);
    !z && K.length > 0 && (b(V), p(V, !1));
    const Q = es(k, (Z) => {
      const { defaultLayoutDeferred: oe, derivedPanelConstraints: ee, layout: ve } = Z.next;
      if (oe || ee.length === 0)
        return;
      const ge = B.panels.map(({ id: ie }) => ie).join(",");
      B.mutableState.layouts[ge] = ve, ee.forEach((ie) => {
        if (ie.collapsible) {
          const { layout: Re } = Z.prev ?? {};
          if (Re) {
            const he = je(
              ie.collapsedSize,
              ve[ie.panelId]
            ), me = je(
              ie.collapsedSize,
              Re[ie.panelId]
            );
            he && !me && (B.mutableState.expandedPanelSizes[ie.panelId] = Re[ie.panelId]);
          }
        }
      });
      const le = Ut().state !== "active";
      b(ve), le && p(ve, Z.isUserInteraction);
    });
    return () => {
      R.current = null, C(), Q();
    };
  }, [
    o,
    k,
    p,
    b,
    u,
    v,
    N
  ]), D(() => {
    const E = R.current;
    E && (E.mutableState.defaultLayout = n, E.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(dd.Provider, { value: P, children: /* @__PURE__ */ h(
    "div",
    {
      ...m,
      className: t,
      "data-group": !0,
      "data-testid": k,
      id: k,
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
fd.displayName = "Group";
function as() {
  const e = St(dd);
  return Ce(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function hE(e, t) {
  const { id: n } = as(), r = I({
    collapse: Eo,
    expand: Eo,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: Eo
  });
  Sa(t, () => r.current, []), Yt(() => {
    Object.assign(
      r.current,
      cd({ groupId: n, panelId: e })
    );
  });
}
function ya({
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
  ...w
}) {
  const b = !!c, p = ns(c), k = os({
    disabled: a
  }), y = I(null), v = rs(y, s), {
    getPanelStyles: g,
    id: S,
    orientation: T,
    registerPanel: x,
    updatePanelProps: N
  } = as(), P = d !== null, R = Dn(
    (B, C, z) => {
      d == null || d(B, c, z);
    }
  );
  Yt(() => {
    const B = y.current;
    if (B !== null) {
      const C = {
        element: B,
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
          disabled: k.disabled,
          maxSize: l,
          minSize: u
        }
      };
      return x(C);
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
    x,
    k
  ]), D(() => {
    N(p, { disabled: a });
  }, [a, p, N]), hE(p, f);
  const E = () => {
    const B = g(S, p);
    if (B)
      return JSON.stringify(B);
  }, M = Kt(
    (B) => es(S, B),
    E,
    E
  );
  let L;
  return M ? L = JSON.parse(M) : o !== void 0 ? L = {
    flexGrow: void 0,
    flexShrink: void 0,
    flexBasis: o
  } : L = { flexGrow: 1 }, /* @__PURE__ */ h(
    "div",
    {
      ...w,
      "data-disabled": a || void 0,
      "data-panel": !0,
      "data-testid": p,
      id: p,
      ref: v,
      style: {
        ...mE,
        display: "flex",
        flexBasis: 0,
        flexShrink: 1,
        overflow: "visible",
        ...L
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
ya.displayName = "Panel";
const mE = {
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
function pE({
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
    a = Wt({
      layout: Kn({
        delta: l - s,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = Wt({
      layout: Kn({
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
function hd({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: a,
  style: s,
  ...i
}) {
  const c = ns(a), l = os({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = A({}), [f, m] = A("inactive"), [w, b] = A(!1), p = I(null), k = rs(p, o), {
    disableCursor: y,
    id: v,
    orientation: g,
    registerSeparator: S,
    updateSeparatorProps: T
  } = as(), x = g === "horizontal" ? "vertical" : "horizontal";
  Yt(() => {
    const R = p.current;
    if (R !== null) {
      const E = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: R,
        id: c
      }, M = S(E), L = KT(
        (C) => {
          m(
            C.next.state !== "inactive" && C.next.hitRegions.some(
              (z) => z.separator === E
            ) ? C.next.state : "inactive"
          );
        }
      ), B = es(
        v,
        (C) => {
          const { derivedPanelConstraints: z, layout: K, separatorToPanels: V } = C.next, Q = V.get(E);
          if (Q) {
            const Z = Q[0], oe = Q.indexOf(Z);
            d(
              pE({
                layout: K,
                panelConstraints: z,
                panelId: Z.id,
                panelIndex: oe
              })
            );
          }
        }
      );
      return () => {
        L(), B(), M();
      };
    }
  }, [v, c, S, l]), D(() => {
    T(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, T]);
  let N;
  n && !y && (N = "not-allowed");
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
        w ? P = "focus" : P = f;
    }
  return /* @__PURE__ */ h(
    "div",
    {
      ...i,
      "aria-controls": u.valueControls,
      "aria-disabled": n || void 0,
      "aria-orientation": x,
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
      ref: k,
      role: "separator",
      style: {
        flexBasis: "auto",
        cursor: N,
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
hd.displayName = "Separator";
const ss = 30, is = 65, Vn = 50, gE = 100 - is, yE = 100 - ss;
function bE(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(is, Math.max(ss, t)) : Vn;
}
function cs(e) {
  return 100 - e;
}
function en(e) {
  return `${e}%`;
}
const ls = "reader-document", Xn = "reader-assistant", md = "retainpdf.reader.ai-split-layout.v1", wE = {
  [ls]: cs(Vn),
  [Xn]: Vn
};
function us(e) {
  const t = bE(e == null ? void 0 : e[Xn]);
  return {
    [ls]: cs(t),
    [Xn]: t
  };
}
function vE() {
  try {
    const e = JSON.parse(localStorage.getItem(md) || "null");
    return us(e);
  } catch {
    return wE;
  }
}
function kE(e) {
  try {
    localStorage.setItem(md, JSON.stringify(us(e)));
  } catch {
  }
}
function xo(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = us(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[Xn]}vw`
  );
}
function SE() {
  const e = I(null), [t] = A(vE);
  Ie(() => {
    const o = e.current;
    return xo(o, t), () => {
      var a;
      (a = o == null ? void 0 : o.closest(".reader-react-root")) == null || a.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = _((o) => {
    xo(e.current, o);
  }, []), r = _((o, a) => {
    xo(e.current, o), a.isUserInteraction && kE(o);
  }, []);
  return /* @__PURE__ */ $(
    fd,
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
          ya,
          {
            id: ls,
            defaultSize: en(cs(Vn)),
            minSize: en(gE),
            maxSize: en(yE)
          }
        ),
        /* @__PURE__ */ h(
          hd,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          ya,
          {
            id: Xn,
            defaultSize: en(Vn),
            minSize: en(ss),
            maxSize: en(is)
          }
        )
      ]
    }
  );
}
function TE({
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
  return /* @__PURE__ */ $("div", { className: "reader-error-notice", role: "status", "data-reader-error-notice": "true", children: [
    /* @__PURE__ */ $("span", { className: "reader-error-notice-text", children: [
      a.join("、"),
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
function EE({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: a = !1,
  onRetry: s
}) {
  return !e && !t ? /* @__PURE__ */ h(TE, { regionsFailed: o, metadataFailed: a, onRetry: s }) : /* @__PURE__ */ $(Ae, { children: [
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
      s ? /* @__PURE__ */ h(J, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: s, children: "重试" }) : null
    ] }) : null
  ] });
}
function xE(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function ME(e) {
  return e.split(/ · | \/ /).map((t) => ({ text: t, key: /^[^\u4e00-\u9fff]+$/.test(t) || /^[A-Z][a-z]+ ?\+/.test(t) }));
}
function RE() {
  const [e, t] = A(!1), n = Lc(), r = I(null), o = or(), a = W(() => [..._p, ...Ib(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || xE(i.target)) return;
      const c = i.key;
      if (c === "?" || c === "h" || c === "H" || c === "/") {
        if (c === "/" && !i.shiftKey)
          return;
        i.preventDefault(), t((l) => !l);
      }
    };
    return window.addEventListener("keydown", s), () => window.removeEventListener("keydown", s);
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
        onClick: () => t((s) => !s),
        children: /* @__PURE__ */ h(Yc, { ...Te, "aria-hidden": !0 })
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
          /* @__PURE__ */ h("div", { className: "reader-react-shortcuts-body", children: a.map((s) => /* @__PURE__ */ $("section", { className: "reader-react-shortcuts-group", children: [
            /* @__PURE__ */ h("h3", { children: s.title }),
            /* @__PURE__ */ h("ul", { children: s.items.map((i) => /* @__PURE__ */ $("li", { children: [
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-keys", children: ME(i.keys).map(({ text: c, key: l }) => l ? /* @__PURE__ */ h("kbd", { children: c }, c) : /* @__PURE__ */ h("em", { children: c }, c)) }),
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-desc", children: i.desc })
            ] }, `${s.title}-${i.keys}`)) })
          ] }, s.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const PE = ["source", "sideBySide", "translated"], IE = { source: "", translated: "", sideBySide: "" };
function AE(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = Rr(e.sourceUrl), n = Rr(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return eh({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function NE(e) {
  const [t, n] = A(() => /* @__PURE__ */ new Set()), r = W(
    () => e ? AE(e) : IE,
    [e]
  ), o = W(
    () => PE.filter((s) => !(e != null && e.sourceOnly && s !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), a = _(async (s) => {
    if (!e) return;
    const i = Rr(r[s]);
    if (!(!i || t.has(s)))
      try {
        const c = e.jobId ? Qf(s, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${s}.pdf`;
        await th(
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
        nh(l), n((u) => {
          const d = new Set(u);
          return d.delete(s), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: a };
}
const _E = {
  source: Bc,
  sideBySide: Fc,
  translated: zc
}, LE = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function $E(e) {
  const t = Ge(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: a, handleDownload: s } = NE(n);
  return /* @__PURE__ */ h("div", { className: "reader-download-actions", role: "group", "aria-label": "下载 PDF", children: o.map((i) => {
    const c = Yd[i], l = Rr(r[i]), u = a.has(i), d = !!l && !u, f = d ? "" : Jd(i, r), m = _E[i];
    return /* @__PURE__ */ $(
      "button",
      {
        type: "button",
        id: `reader-download-${i}`,
        className: `reader-download-action${u ? " is-busy" : ""}`,
        disabled: !d,
        "aria-label": d ? `下载${c.label}` : f,
        onClick: () => {
          s(i);
        },
        children: [
          /* @__PURE__ */ h(m, { ...Te, "aria-hidden": !0 }),
          /* @__PURE__ */ $("span", { className: "reader-download-action-text", children: [
            /* @__PURE__ */ $("span", { className: "reader-download-action-label", children: [
              LE[i],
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
const CE = "retainpdf:reader:bookmarks:v1:", OE = 200;
function ds() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function pd(e) {
  const t = `${e || ""}`.trim();
  return t ? `${CE}${t}` : "";
}
function DE(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function Bn(e, t = ds()) {
  const n = pd(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const a of Array.isArray(r) ? r : []) {
      const s = DE(a);
      s && !o.has(s.page) && o.set(s.page, s);
    }
    return [...o.values()].sort((a, s) => a.page - s.page);
  } catch {
    return [];
  }
}
const ba = /* @__PURE__ */ new Set();
function BE(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return ba.add(n), () => {
    ba.delete(n);
  };
}
function wa(e, t, n) {
  const r = pd(e), o = [...t].sort((a, s) => a.page - s.page).slice(0, OE);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const a of [...ba]) a(e);
  return o;
}
function FE(e, t, n = "", { storage: r = ds(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const a = Bn(e, r), s = Math.floor(Number(t));
  return !Number.isFinite(s) || s < 1 ? a : a.some((i) => i.page === s) ? wa(e, a.filter((i) => i.page !== s), r) : wa(e, [...a, { page: s, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function zE(e, t, n = ds()) {
  return wa(e, Bn(e, n).filter((r) => r.page !== t), n);
}
function gd(e, t) {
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
function to(e, t) {
  const [n, r] = A(() => Bn(e));
  D(() => (r(Bn(e)), BE(e, () => r(Bn(e)))), [e]);
  const o = _((s) => {
    r(FE(e, s, gd(t, s)));
  }, [e, t]), a = _((s) => r(zE(e, s)), [e]);
  return { bookmarks: n, toggle: o, remove: a };
}
function HE({ filled: e }) {
  return e ? /* @__PURE__ */ h(_f, { ...Te, "aria-hidden": !0 }) : /* @__PURE__ */ h(Lf, { ...Te, "aria-hidden": !0 });
}
function UE({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o }) {
  const { bookmarks: a, toggle: s } = to(e, o);
  if (!e || r <= 0) return null;
  const i = Math.min(Math.max(t, 1), r), c = a.find((d) => d.page >= i && d.page <= Math.max(i, n)), l = !!c, u = (c == null ? void 0 : c.page) ?? i;
  return /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ h(
    $t,
    {
      className: `reader-react-hud-btn reader-bookmark-mark${l ? " is-marked" : ""}`,
      "aria-pressed": l,
      "aria-label": l ? `取消第 ${u} 页的书签` : `给第 ${u} 页加书签`,
      title: l ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => s(u),
      children: /* @__PURE__ */ h(HE, { filled: l })
    }
  ) });
}
const dc = ["ask"];
function jE(e) {
  const t = (n) => {
    const r = dc.indexOf(n.id);
    return r < 0 ? dc.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
const Yn = qt(null), WE = ["ink", "ask"];
function un({
  place: e,
  active: t = null,
  extensions: n = eo,
  without: r,
  only: o,
  off: a
}) {
  const s = e === "side" ? jE(n) : n, [i, c] = A(null), l = or(), u = St(Yn), d = e === "compare" || u == null ? void 0 : u.part, f = (y) => !d || !!o || WE.includes(y) === (d === "bar"), m = (y) => {
    var v;
    return (((v = l.find((g) => g.id === y)) == null ? void 0 : v.contribution.toolbarItems) ?? []).filter((g) => (g.place ?? "side") === e && !(r != null && r.includes(g.key)) && (!o || o.includes(g.key)) && f(g.key));
  }, w = () => c(null), b = (() => {
    if (!i) return null;
    for (const { id: y } of s)
      for (const v of m(y)) {
        if (`${y}:${v.key}:popup` === i && v.popup) return v.popup(w);
        if (`${y}:${v.key}:dropdown` === i && v.dropdown) return v.dropdown(w);
      }
    return null;
  })(), p = I(null);
  D(() => {
    if (!i) return;
    const y = (g) => {
      var S;
      (S = p.current) != null && S.contains(g.target) || w();
    }, v = (g) => {
      g.key === "Escape" && w();
    };
    return document.addEventListener("pointerdown", y, !0), document.addEventListener("keydown", v), () => {
      document.removeEventListener("pointerdown", y, !0), document.removeEventListener("keydown", v);
    };
  }, [i]);
  const k = s.map((y) => {
    const v = m(y.id), g = e === "side" && !o && d !== "bar" ? Ga([y]) : [];
    return !v.length && !g.length ? null : /* @__PURE__ */ $(Br, { children: [
      v.map((S) => {
        var N;
        const T = `${y.id}:${S.key}`, x = S.Icon;
        return /* @__PURE__ */ $("span", { className: "reader-bar-tool-group", "data-has-dropdown": S.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ h(
            $t,
            {
              name: d === "more" ? S.label : void 0,
              note: (N = a == null ? void 0 : a[S.key]) == null ? void 0 : N.split("：").pop(),
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": S.label,
              title: (a == null ? void 0 : a[S.key]) ?? (S.title || S.label),
              disabled: !!(a != null && a[S.key]),
              "aria-pressed": !!S.pressed || i === `${T}:popup`,
              "aria-expanded": S.popup ? i === `${T}:popup` : void 0,
              "data-bar-tool": S.key,
              onClick: () => {
                var P, R;
                if (S.popup) {
                  c((E) => E === `${T}:popup` ? null : `${T}:popup`);
                  return;
                }
                (P = S.onClick) == null || P.call(S), w(), (R = u == null ? void 0 : u.close) == null || R.call(u);
              },
              children: e === "compare" ? /* @__PURE__ */ h(Co, { ...Pr, "aria-hidden": !0 }) : S.mark ?? /* @__PURE__ */ h(x, { ...Te, "aria-hidden": !0 })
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
              children: /* @__PURE__ */ h(Co, { ...Pr, "aria-hidden": !0 })
            }
          ) : null
        ] }, T);
      }),
      g.length ? /* @__PURE__ */ h(CT, { active: t, tabs: g, named: d === "more" }) : null
    ] }, y.id);
  }).filter(Boolean);
  return k.length ? /* @__PURE__ */ $("div", { className: `reader-bar-tools is-${e}`, ref: p, role: "group", "aria-label": o ? "提问" : e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    k,
    b ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: b }) : null
  ] }) : null;
}
function qE(e) {
  return e.available ? e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function fc({ close: e, ...t }) {
  var s, i;
  const n = Ge(), r = (s = t.book) != null && s.on ? t.book : null;
  if (!(n != null && n.toggleDocDark) && !t.spread && !t.book) return null;
  const o = t.spread && !t.spread.available ? "对照已经是两栏" : (i = t.spread) != null && i.on && !t.spread.fits && !r ? "这里太窄，先照单页排" : void 0, a = (c) => () => {
    c(), e == null || e();
  };
  return /* @__PURE__ */ $("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
    t.spread ? /* @__PURE__ */ h(
      $t,
      {
        name: e ? "双页" : void 0,
        note: o,
        className: "reader-react-hud-btn reader-react-hud-spread",
        "aria-pressed": t.spread.on && t.spread.available && !r ? "true" : "false",
        "aria-label": "双页",
        title: r ? "双页：换回上下滚，一行放两页（S）" : qE(t.spread),
        disabled: !t.spread.available,
        onClick: a(t.spread.onToggle),
        children: /* @__PURE__ */ h($f, { ...Te, "aria-hidden": !0 })
      }
    ) : null,
    t.book ? /* @__PURE__ */ h(
      $t,
      {
        name: e ? "书本" : void 0,
        note: t.book.available ? void 0 : "对照已经是两栏",
        className: "reader-react-hud-btn reader-react-hud-book",
        "aria-pressed": r ? "true" : "false",
        "aria-label": "书本",
        title: t.book.available ? r ? "书本：开着，再点一下换回上下滚" : "书本：摊开的书，抓着页角翻" : "书本：对照已经是两栏，切到原文或译文再用",
        disabled: !t.book.available,
        onClick: a(t.book.onToggle),
        children: /* @__PURE__ */ h(Cf, { ...Te, "aria-hidden": !0 })
      }
    ) : null,
    n != null && n.toggleDocDark ? /* @__PURE__ */ h(
      $t,
      {
        name: e ? "深色文档" : void 0,
        note: r ? "书本里还不能用" : void 0,
        className: "reader-react-hud-btn reader-react-hud-doc-dark",
        "aria-pressed": n.docDark ? "true" : "false",
        "aria-label": n.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
        title: r ? "深色文档：书本里还不能用" : n.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
        disabled: !!r,
        onClick: a(n.toggleDocDark),
        children: /* @__PURE__ */ h(Of, { ...Te, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function KE({ mode: e = "compare", ...t }) {
  var d;
  const n = Ge(), r = t.userZoom ?? (n == null ? void 0 : n.userZoom) ?? nr, o = t.onZoomChange ?? (n == null ? void 0 : n.onZoomChange) ?? (() => {
  }), a = (d = t.book) != null && d.on ? t.book : null, s = a ? Math.round(a.zoom * 100) : sm(r), i = a ? !a.shut && a.zoom > 0.86 : r > fl + 1e-3, c = a ? !a.shut && a.zoom < 3.99 : r < Nr - 1e-3, l = rn(e, an()), u = a ? "恢复整本刚好放下" : l >= Nr ? "恢复默认大小（铺满阅读区）" : "恢复默认大小（对照时左右各占一半）";
  return /* @__PURE__ */ $("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
    /* @__PURE__ */ h(
      J,
      {
        className: "reader-react-hud-btn",
        "aria-label": "缩小",
        disabled: !i,
        onClick: () => a ? a.onZoom(-1) : o(Un(r, -1)),
        children: /* @__PURE__ */ h(Kc, { ...Te, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ $(
      J,
      {
        className: "reader-react-hud-btn reader-react-hud-zoom-label",
        "aria-label": `${s}%，点击${u}`,
        title: u,
        onClick: () => a ? a.onZoomReset() : o(l),
        children: [
          s,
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
        onClick: () => a ? a.onZoom(1) : o(Un(r, 1)),
        children: /* @__PURE__ */ h(Vc, { ...Te, "aria-hidden": !0 })
      }
    )
  ] });
}
function VE({ currentPage: e, pageTo: t = e, numPages: n, onGoToPage: r }) {
  const [o, a] = A(!1), [s, i] = A(`${e}`);
  D(() => {
    o || i(`${Math.min(Math.max(e, 1), Math.max(n, 1))}`);
  }, [e, n, o]);
  const c = () => {
    if (a(!1), !r || n <= 0)
      return;
    const l = Number(`${s}`.trim());
    r(El(l, n));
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
          tr,
          {
            size: "sm",
            className: "reader-react-hud-page-input",
            type: "text",
            inputMode: "numeric",
            pattern: "[0-9]*",
            "aria-label": "跳转到页码",
            value: s,
            autoFocus: !0,
            onChange: (l) => i(l.target.value.replace(/[^\d]/g, "")),
            onBlur: c,
            onKeyDown: (l) => {
              l.key === "Escape" && (l.preventDefault(), a(!1), i(`${e}`));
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
        !r || n <= 0 || (i(`${e}`), a(!0));
      },
      children: n > 0 ? `${Math.min(e, n)}${t > e ? `–${t}` : ""} / ${n}` : "—"
    }
  );
}
const XE = 14;
function YE(e, t, n) {
  return t + 2 * (Math.max(e, n) + XE);
}
function JE(e, t, n) {
  if (e < 2 && (t[e] ?? 0) > n) return e + 1;
  for (let r = 0; r < e; r += 1) {
    const o = t[r];
    if (o !== void 0 && o <= n) return r;
  }
  return e;
}
function GE(e, t) {
  const [n, r] = A(0), o = I([]);
  Ie(() => {
    o.current = [], r(0);
  }, [t]);
  const a = () => {
    const i = e.current;
    if (!i) return;
    const c = (l) => {
      var u;
      return ((u = i.querySelector(`:scope > .reader-bottombar-${l}`)) == null ? void 0 : u.offsetWidth) ?? 0;
    };
    o.current[n] = YE(c("start"), c("center"), c("end")), r(JE(n, o.current, i.clientWidth));
  }, s = I(a);
  return s.current = a, Ie(() => {
    s.current();
  }), Ie(() => {
    const i = e.current;
    if (!i || typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => s.current());
    for (const l of [i, ...i.children]) c.observe(l);
    return () => c.disconnect();
  }, [e]), n;
}
function ZE(e) {
  var m;
  const t = Ge(), n = bn(), { mode: r = "compare", modeControls: o } = e, a = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, s = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, i = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), c = (m = e.book) != null && m.on ? e.book : null, l = I(null), u = I(null), d = GE(l, c ? "book" : "pages"), f = /* @__PURE__ */ h(KE, { mode: r, userZoom: e.userZoom, onZoomChange: e.onZoomChange, book: e.book });
  return /* @__PURE__ */ $("footer", { className: "reader-bottombar", ref: l, "data-reader-hud": "true", "data-fit": d, "data-reader-book-open": c ? "true" : void 0, children: [
    /* @__PURE__ */ $("div", { className: "reader-bottombar-start", children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        UE,
        {
          scope: e.bookmarkScope,
          currentPage: a,
          pageTo: c == null ? void 0 : c.pageTo,
          numPages: s,
          regions: t == null ? void 0 : t.regions
        }
      ) : null,
      d > 1 ? e.askSlot : null,
      e.leftSlot
    ] }),
    /* @__PURE__ */ $("div", { className: "reader-bottombar-center", children: [
      o ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-modes", children: o }) : null,
      /* @__PURE__ */ $("div", { className: "reader-react-hud-group", "aria-label": "页码", children: [
        c ? /* @__PURE__ */ h(J, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: a <= 1 ? "合上书（←）" : "往前翻（←）", disabled: c.shut, onClick: () => c.onTurn(-1), children: /* @__PURE__ */ h(Ea, { ...Te, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ h(VE, { currentPage: a, pageTo: c == null ? void 0 : c.pageTo, numPages: s, onGoToPage: i }),
        c ? /* @__PURE__ */ h(J, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: c.shut ? "翻开（→）" : "往后翻（→）", disabled: !c.shut && c.pageTo >= s, onClick: () => c.onTurn(1), children: /* @__PURE__ */ h(qc, { ...Te, "aria-hidden": !0 }) }) : null
      ] }),
      c == null ? void 0 : c.tray,
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      d < 1 ? /* @__PURE__ */ h(fc, { spread: e.spread, book: e.book }) : null,
      d < 2 ? f : null
    ] }),
    /* @__PURE__ */ $("div", { className: "reader-bottombar-end", children: [
      d ? /* @__PURE__ */ h(Yn.Provider, { value: { part: "bar" }, children: e.toolsSlot }) : e.toolsSlot,
      d ? /* @__PURE__ */ h(kb, { children: (w) => /* @__PURE__ */ $(Ae, { children: [
        d > 1 ? f : null,
        /* @__PURE__ */ h(fc, { spread: e.spread, book: e.book, close: w }),
        /* @__PURE__ */ h(Yn.Provider, { value: { part: "more", close: w }, children: e.toolsSlot }),
        /* @__PURE__ */ h($t, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
          var b, p;
          w(), (p = (b = u.current) == null ? void 0 : b.querySelector("button")) == null || p.click();
        }, children: /* @__PURE__ */ h(Yc, { ...Te, "aria-hidden": !0 }) })
      ] }) }) : null,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", ref: u, children: /* @__PURE__ */ h(RE, {}) })
    ] })
  ] });
}
function hc(e) {
  var t, n;
  return yl(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function QE(e) {
  const [t, n] = A(() => ({
    scope: e,
    panel: hc(qe(e))
  }));
  D(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: hc(qe(e))
    });
  }, [e]), D(() => {
    t.scope === e && Dt(t.scope, {
      assistantPanel: t.panel,
      // 旧的自由两栏布局已经没有写入者了，恢复时只当迁移来源读一次。
      splitLayout: null
    });
  }, [t, e]);
  const r = _((o) => {
    n((a) => ({
      scope: a.scope,
      panel: typeof o == "function" ? o(a.panel) : o
    }));
  }, []);
  return { panel: t.panel, scope: t.scope, setPanel: r };
}
const va = "download-toast";
function ex({
  title: e = "下载中",
  status: t = "正在准备...",
  meta: n = "等待响应...",
  percent: r = NaN,
  tone: o = "progress"
}) {
  const a = Number.isFinite(r) ? Math.max(4, Math.min(100, Number(r) || 0)) : 18;
  return /* @__PURE__ */ $("div", { className: "download-toast-card reader-floating-surface", "data-tone": o, "aria-live": "polite", children: [
    /* @__PURE__ */ $("div", { className: "download-toast-head", children: [
      /* @__PURE__ */ h("div", { id: "download-toast-title", className: "download-toast-title", children: e }),
      /* @__PURE__ */ h("div", { id: "download-toast-status", className: "download-toast-status", children: t })
    ] }),
    /* @__PURE__ */ h("div", { className: "download-toast-track", children: /* @__PURE__ */ h("span", { id: "download-toast-bar", className: "download-toast-bar", style: { width: `${a}%` } }) }),
    /* @__PURE__ */ h("div", { id: "download-toast-meta", className: "download-toast-meta", children: n })
  ] });
}
function tx(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: a = NaN,
    tone: s = "progress"
  } = e;
  if (!t) {
    $o.dismiss(va);
    return;
  }
  $o.custom(
    () => /* @__PURE__ */ h(ex, { title: n, status: r, meta: o, percent: a, tone: s }),
    { id: va, duration: 1 / 0 }
  );
}
function nx() {
  const e = _((t) => {
    t && (t.setState = tx, t.hide = () => $o.dismiss(va));
  }, []);
  return /* @__PURE__ */ $(Ae, { children: [
    /* @__PURE__ */ h(uf, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const mc = { itemId: null, origin: null };
function rx() {
  let e = mc;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? mc : { itemId: n, origin: r };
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
const pc = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, ox = [];
function ax({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ $("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ $(J, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ h(Wc, { ...Te, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ h("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function sx({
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
  var N;
  const m = ((N = Ge()) == null ? void 0 : N.regions) ?? ox, w = W(() => ag(m, s), [m, s]), [b, p] = A(-1);
  D(() => p(-1), [s]);
  const k = I(null), y = I(null), v = I(n);
  v.current = n, D(() => {
    if (c) return;
    const P = (E) => {
      var L, B;
      const M = E.target;
      !M || (L = y.current) != null && L.contains(M) || (B = M.closest) != null && B.call(M, ".reader-finder-toggles, [data-finder-toggle]") || v.current();
    }, R = (E) => {
      E.key === "Escape" && v.current();
    };
    return document.addEventListener("pointerdown", P, !0), document.addEventListener("keydown", R), () => {
      document.removeEventListener("pointerdown", P, !0), document.removeEventListener("keydown", R);
    };
  }, [c]);
  const g = I(null);
  D(() => {
    var P;
    e === "search" && ((P = k.current) == null || P.focus());
  }, [e, i]), D(() => {
    var P, R, E;
    e === "search" && b >= 0 && ((E = (R = (P = g.current) == null ? void 0 : P.querySelector('[aria-current="true"]')) == null ? void 0 : R.scrollIntoView) == null || E.call(R, { block: "nearest" }));
  }, [e, b]);
  const S = (P) => {
    const R = w[P];
    R && (p(P), r(R.itemId));
  }, T = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], x = T.includes(e) ? e : "search";
  return /* @__PURE__ */ $("aside", { ref: y, className: "reader-finder", "data-finder-tab": x, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${pc[x]}`, children: [
    /* @__PURE__ */ $("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: T.map((P) => /* @__PURE__ */ $(J, { className: "reader-finder-tab", role: "tab", "aria-selected": x === P, onClick: () => t(P), children: [
        pc[P],
        P === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, P)) }),
      /* @__PURE__ */ h(J, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(ht, { ...Te, "aria-hidden": !0 }) })
    ] }),
    x === "bookmarks" ? l : x === "visited" ? u : x === "issues" ? d : null,
    x !== "search" ? null : /* @__PURE__ */ $(Ae, { children: [
      /* @__PURE__ */ $("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          tr,
          {
            ref: k,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (P) => a(P.target.value),
            onKeyDown: (P) => {
              Vr(P.nativeEvent) || (P.key === "Enter" ? (P.preventDefault(), S(sg(b, w.length, P.shiftKey))) : P.key === "Escape" && (P.preventDefault(), c ? P.currentTarget.blur() : n())), P.stopPropagation();
            }
          }
        ),
        s ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: w.length === 0 ? "没有找到" : `${b >= 0 ? `第 ${b + 1} / ` : ""}${w.length >= 200 ? "200+ 处，只列前 200 处" : `${w.length} 处`}${b < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: g, className: "reader-finder-list", children: w.map((P, R) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ $(J, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": R === b ? "true" : void 0, onClick: () => S(R), children: [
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
const ix = { part: "bar" }, cx = ["ask"];
function lx({ active: e, margins: t = !1 }) {
  const n = Ge(), r = I(null), o = or().some(({ contribution: l }) => {
    var u;
    return (u = l.margin) == null ? void 0 : u.length;
  }), a = Ak(r, [n == null ? void 0 : n.userZoom, n == null ? void 0 : n.spread, n == null ? void 0 : n.mountSource, n == null ? void 0 : n.mountTranslated, n == null ? void 0 : n.shellWidth, !!(n != null && n.toggleDocDark)].join(), t && o), [s, i] = A(!1), c = W(() => ({ part: "more", close: () => i(!1) }), []);
  return D(() => {
    if (!s) return;
    const l = () => i(!1), u = (f) => {
      var m;
      (m = r.current) != null && m.contains(f.target) || l();
    }, d = (f) => {
      f.key === "Escape" && l();
    };
    return document.addEventListener("pointerdown", u, !0), document.addEventListener("keydown", d), () => {
      document.removeEventListener("pointerdown", u, !0), document.removeEventListener("keydown", d);
    };
  }, [s]), /* @__PURE__ */ $("div", { ref: r, className: "reader-corner-menu", role: "toolbar", "aria-label": "面板和下载", "data-tight": a ? "true" : void 0, "data-open": s ? "true" : void 0, children: [
    a ? null : /* @__PURE__ */ h(Yn.Provider, { value: ix, children: /* @__PURE__ */ h(un, { place: "side", active: e }) }),
    /* @__PURE__ */ h(
      J,
      {
        className: a ? "reader-corner-grip" : "reader-bar-tool reader-corner-more",
        "aria-label": "面板和下载",
        title: a ? "面板和下载" : "批注、Markdown、白板、下载",
        "aria-expanded": s,
        "aria-pressed": s || !!e,
        onClick: () => i((l) => !l),
        children: a ? /* @__PURE__ */ h(Ea, { ...Te, "aria-hidden": !0 }) : /* @__PURE__ */ h(Hc, { ...Te, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ $(
      "div",
      {
        className: "reader-bar-more-panel reader-corner-panel reader-floating-surface",
        hidden: !s,
        onClick: (l) => {
          l.target.closest("button:not([aria-expanded])") && i(!1);
        },
        children: [
          /* @__PURE__ */ $(Yn.Provider, { value: c, children: [
            a ? /* @__PURE__ */ h(un, { place: "side", only: cx }) : null,
            /* @__PURE__ */ h(un, { place: "side", active: e })
          ] }),
          /* @__PURE__ */ h("span", { className: "reader-corner-sep", "aria-hidden": !0 }),
          /* @__PURE__ */ h($E, {})
        ]
      }
    )
  ] });
}
function ux(e) {
  const [t, n] = A([]);
  return D(() => {
    n((s) => s.length ? [] : s);
    const r = `${e || ""}`.trim();
    let o;
    try {
      o = Je().loadIssues;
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
function dx(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let a = e.length - 1; a >= 0; a -= 1) if (e[a].page <= n) return a;
    return e.length - 1;
  }
  const o = e.findIndex((a) => a.page >= n);
  return o >= 0 ? o : 0;
}
const fx = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, hx = ["failed", "content", "layout"];
function mx(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function px(e, t, n) {
  const r = ux(e), [o, a] = A(-1);
  D(() => a(-1), [r]);
  const s = _((c) => {
    const l = r[c];
    !l || !n || (a(c), n(l.readerItemId));
  }, [r, n]), i = I({ issues: r, last: o, currentPage: t, goTo: s });
  return i.current = { issues: r, last: o, currentPage: t, goTo: s }, D(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || mx(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: m } = i.current, w = dx(u, d, f, l.shiftKey);
      w < 0 || (l.preventDefault(), m(w));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: s };
}
function gx(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function yx(e) {
  var r, o;
  if (e.shiftKey || gx(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${ul}`)) && !zt(t)) return null;
  const n = Number((o = (r = qn(e).target) == null ? void 0 : r.closest(`[${_e}]`)) == null ? void 0 : o.getAttribute(_e)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
function bx({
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
  }, [e, t]), Ie(() => {
    const c = o.current;
    if (!c) return;
    const l = c.getBoundingClientRect().right - (globalThis.innerWidth - 8);
    l > 0 && (c.style.left = `${Math.max(8, c.offsetLeft - l)}px`);
  }, [e]), !e) return null;
  const a = 380, s = Math.max(8, Math.min(e.x, (globalThis.innerWidth || a) - a - 8)), i = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (n.length ? 40 : 0)));
  return /* @__PURE__ */ $("div", { ref: o, className: "reader-ink-menu", style: { left: s, top: i }, "data-ink-menu": "true", children: [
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
    r.map((c) => /* @__PURE__ */ h(Br, { children: c.render({ page: e.page, close: t }) }, c.id))
  ] });
}
function wx({ edit: e }) {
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
const yd = "retainpdf:reader:doc-theme:v1", gc = "data-reader-doc";
function bd() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function vx(e = bd()) {
  try {
    return (e == null ? void 0 : e.getItem(yd)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function kx(e, t = bd()) {
  try {
    t == null || t.setItem(yd, e);
  } catch {
  }
}
function yc(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(gc, "dark") : t.removeAttribute(gc));
}
function Sx() {
  const [e, t] = A(() => vx());
  D(() => {
    yc(e);
  }, [e]), D(() => () => yc("light"), []);
  const n = _(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return kx(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function Tx({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: a, remove: s } = to(e, t);
  return a.length ? /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-bookmark-list", children: a.map((i) => /* @__PURE__ */ $("li", { className: i.page === n ? "is-current" : "", children: [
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
    /* @__PURE__ */ h(J, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => s(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ h("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function Ex({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ $("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    hx.map((o) => {
      const a = t.map((s, i) => ({ issue: s, index: i })).filter(({ issue: s }) => s.kind === o);
      return a.length ? /* @__PURE__ */ $("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ $("h4", { children: [
          fx[o],
          /* @__PURE__ */ h("span", { children: a.length })
        ] }),
        /* @__PURE__ */ h("ol", { children: a.map(({ issue: s, index: i }) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ $(J, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
          /* @__PURE__ */ h("span", { className: "reader-issues-title", children: s.title }),
          /* @__PURE__ */ $("span", { className: "reader-issues-page", children: [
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
function xx(e, t) {
  let n = "";
  const r = (o) => {
    for (const a of o)
      a.page != null && a.page <= t && (n = a.title), r(a.children);
  };
  return r(e), n;
}
function Mx(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function Rx({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ $("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((a) => {
      const s = xx(t, a.page);
      return /* @__PURE__ */ h("li", { className: a.page === n ? "is-current" : "", children: /* @__PURE__ */ $(
        J,
        {
          className: "reader-finder-entry reader-visited-entry",
          "data-reader-peek": "",
          "aria-current": a.page === n ? "location" : void 0,
          onClick: () => r(a),
          children: [
            /* @__PURE__ */ $("span", { className: "reader-finder-entry-text", children: [
              s || `第 ${a.page} 页`,
              /* @__PURE__ */ $("span", { className: "reader-visited-meta", children: [
                a.source === "跳走前" ? "跳走前在读" : `从${a.source}`,
                " · ",
                Mx(a.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: a.page })
          ]
        }
      ) }, `${a.page}:${a.at}`);
    }) })
  ] });
}
function Px({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: a, setFinder: s, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: m } = e, w = Ge(), b = bn(), p = (b == null ? void 0 : b.currentPage) ?? 1, k = n.issues.length;
  return /* @__PURE__ */ h(Ae, { children: a ? /* @__PURE__ */ h(
    sx,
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
        Tx,
        {
          scope: t,
          regions: w == null ? void 0 : w.regions,
          currentPage: p,
          numPages: (b == null ? void 0 : b.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        Rx,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: p,
          onVisit: (y) => {
            r.mark("去过"), r.restore(y);
          }
        }
      ) : void 0,
      issuesPane: k ? /* @__PURE__ */ h(Ex, { nav: n }) : void 0,
      issueCount: k
    }
  ) : null });
}
function Ix({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: a,
  translatedLayout: s = null
}) {
  return /* @__PURE__ */ h(Ae, { children: n ? /* @__PURE__ */ h(
    RS,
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
function Ax(e) {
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
const Nx = 720;
function _x(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= Nx;
}
function Lx(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function $x(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, a] = A(!1), s = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = Ax({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: s,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = yp({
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
  const d = I(null);
  return D(() => {
    d.current !== e.viewStateKey && vp({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, a(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: a, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function Cx(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: a }) {
  const s = bp(e.liveTranslation), i = _(() => {
    s && e.goToPage(s, "source");
  }, [e.goToPage, s]), [c, l] = A(null);
  D(() => {
    a === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, a]);
  const u = c !== e.viewStateKey && kp({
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
const wd = 36, bc = 0.2;
function Ox(e, t, n) {
  const r = e.map(({ top: i, bottom: c, width: l }) => ({ top: i + (c - i) * bc, bottom: c - (c - i) * bc, width: l })), o = Math.min(n, t + wd);
  let a = Math.min(t, n), s = 1 / 0;
  for (let i = a; i <= o; i += 1) {
    const c = r.reduce((l, u) => u.top < i && u.bottom > i ? l + u.width : l, 0);
    if (!(c >= s) && (a = i, s = c, !c)) {
      const l = Math.min(...r.filter((u) => u.top >= i).map((u) => u.top), i + 10);
      return Math.min(n, Math.round((i + l) / 2));
    }
  }
  return a;
}
const Dx = ".reader-layout-line, .textLayer span:not(.markedContent)";
function Bx(e, t) {
  const n = e.getBoundingClientRect();
  return [...e.querySelectorAll(Dx)].flatMap((r) => {
    if (r.closest(".reader-split")) return [];
    const o = r.getBoundingClientRect(), a = o.top - n.top, s = o.bottom - n.top;
    return o.width > 0 && s > t - 60 && a < t + 60 + wd ? [{ top: a, bottom: s, width: o.width }] : [];
  });
}
const vd = 240, Fx = 9, zx = 96, Hx = 84, kd = ".reader-margin, .reader-split, .reader-text-hover-layer";
function ka(e) {
  for (const t of e.querySelectorAll("canvas"))
    t.width = 0, t.height = 0;
  e.replaceChildren();
}
function wc(e, t) {
  ka(t);
  for (const n of e.children) {
    if (n.matches(kd)) continue;
    const r = n.cloneNode(!0), o = [n, ...n.querySelectorAll("canvas")].filter((s) => s instanceof HTMLCanvasElement);
    [r, ...r.querySelectorAll("canvas")].filter((s) => s instanceof HTMLCanvasElement).forEach((s, i) => {
      var c, l;
      (c = o[i]) != null && c.width && o[i].height && ((l = s.getContext("2d")) == null || l.drawImage(o[i], 0, 0));
    }), t.append(r);
  }
}
function Ux({ y: e, foot: t, height: n, kind: r, closing: o, children: a, onClose: s, onGap: i }) {
  const c = I(null), l = I(null), u = I(null), [d, f] = A(null), [m, w] = A(0), [b, p] = A({ left: 0, width: 0 }), k = o ? 0 : m;
  Ie(() => {
    var P;
    const g = (P = c.current) == null ? void 0 : P.parentElement, S = g == null ? void 0 : g.closest(".reader-stage");
    if (!g || !S) return;
    const T = t ? t.y * n : e * n + Fx;
    f(Ox(Bx(g, T), T, n));
    const x = g.getBoundingClientRect(), N = S.getBoundingClientRect();
    p({ left: N.left - x.left, width: N.width });
  }, [e, t == null ? void 0 : t.y, n]), Ie(() => {
    const g = l.current;
    if (!g || d === null) return;
    const S = () => w(g.offsetHeight), T = requestAnimationFrame(S);
    if (typeof ResizeObserver > "u") return () => cancelAnimationFrame(T);
    const x = new ResizeObserver(S);
    return x.observe(g), () => {
      cancelAnimationFrame(T), x.disconnect();
    };
  }, [d]), Ie(() => {
    var N;
    const g = (N = c.current) == null ? void 0 : N.parentElement, S = u.current;
    if (!g || !S || d === null) return;
    if (wc(g, S), typeof MutationObserver > "u") return () => ka(S);
    let T = 0;
    const x = new MutationObserver((P) => {
      T || P.every(({ target: R }) => {
        var E;
        return R === g || ((E = R instanceof Element ? R : R.parentElement) == null ? void 0 : E.closest(kd));
      }) || (T = requestAnimationFrame(() => {
        T = 0, wc(g, S);
      }));
    });
    return x.observe(g, { childList: !0, subtree: !0, characterData: !0, attributes: !0, attributeFilter: ["class", "style", "width", "height"] }), () => {
      cancelAnimationFrame(T), x.disconnect(), ka(S);
    };
  }, [d]);
  const y = I(i);
  y.current = i, Ie(() => {
    var S;
    const g = (S = c.current) == null ? void 0 : S.parentElement;
    !g || d === null || (g.style.marginBottom = `calc(var(--reader-sheet-gap, 12px) + ${k}px)`, y.current({ at: d, height: k }));
  }, [d, k]), Ie(() => {
    var S;
    const g = (S = c.current) == null ? void 0 : S.parentElement;
    return () => {
      g == null || g.style.removeProperty("margin-bottom"), y.current(null);
    };
  }, []);
  const v = d !== null && m > 0 && !o;
  return D(() => {
    if (!v) return;
    const g = setTimeout(() => {
      var E, M;
      const S = (E = c.current) == null ? void 0 : E.closest(".reader-react-scroll-shell"), T = (M = l.current) == null ? void 0 : M.getBoundingClientRect();
      if (!S || !T) return;
      const x = S.getBoundingClientRect(), N = T.bottom - (x.bottom - Hx), P = T.top - x.top - zx, R = P < 0 ? P : Math.min(N, P);
      (R > 0 || P < 0) && S.scrollBy({ top: R, behavior: "smooth" });
    }, vd);
    return () => clearTimeout(g);
  }, [v]), /* @__PURE__ */ $(
    "div",
    {
      ref: c,
      className: "reader-split",
      "data-kind": r,
      style: { top: d ?? 0, visibility: d === null ? "hidden" : void 0 },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-split-gap", style: { left: b.left, width: b.width, height: k }, children: /* @__PURE__ */ $(
          "div",
          {
            ref: l,
            className: "reader-split-note reader-margin-body",
            onPointerDown: (g) => g.stopPropagation(),
            onKeyDown: (g) => {
              g.key === "Escape" && (g.stopPropagation(), s());
            },
            children: [
              a,
              /* @__PURE__ */ h(J, { className: "reader-margin-word reader-split-close", onClick: s, children: "合上" })
            ]
          }
        ) }),
        t ? /* @__PURE__ */ h("span", { className: "reader-split-notch", "data-flat": k ? void 0 : "true", style: { left: `calc(${t.x * 100}% + 12px)` }, "aria-hidden": !0 }) : null,
        /* @__PURE__ */ h("div", { className: "reader-split-below", style: { height: d === null ? 0 : n - d }, onClick: (g) => {
          g.stopPropagation(), s();
        }, children: /* @__PURE__ */ h("div", { ref: u, className: "reader-split-copy", style: { top: -(d ?? 0), height: n }, inert: !0, "aria-hidden": !0 }) })
      ]
    }
  );
}
const tn = 22, vc = 3, jx = 14, Wx = 8, kc = { start: -12, lane: 4, end: 21 }, qx = xr(0);
function Kx(e, t, n) {
  const [r, o] = A(qx);
  return Ie(() => {
    var l;
    const a = ((l = e.current) == null ? void 0 : l.parentElement) ?? null, s = () => o((u) => {
      const d = tu(a, n);
      return d.room === u.room && d.side === u.side && d.width === u.width ? u : d;
    });
    s();
    const i = a == null ? void 0 : a.closest(`.${mt}`);
    if (!i || typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => jf(s));
    return c.observe(i), () => c.disconnect();
  }, [e, t, n]), r;
}
function Vx(e) {
  const t = I(null), [n, r] = A(0);
  return Ie(() => {
    const o = t.current;
    if (!o) {
      r(0);
      return;
    }
    const a = () => r(o.offsetHeight);
    if (a(), typeof ResizeObserver > "u") return;
    const s = new ResizeObserver(a);
    return s.observe(o), () => s.disconnect();
  }, [e]), [t, n];
}
function Xx(e, t) {
  const [n, r] = A(() => /* @__PURE__ */ new Map()), o = I(() => {
  });
  return o.current = () => {
    var s;
    if (!t) return;
    const a = new Map([...((s = e.current) == null ? void 0 : s.querySelectorAll("[data-margin-key] > .reader-margin-head")) ?? []].map((i) => [i.parentElement.dataset.marginKey, i.offsetHeight]));
    r((i) => i.size === a.size && [...a].every(([c, l]) => i.get(c) === l) ? i : a);
  }, Ie(() => {
    o.current();
  }), D(() => {
    var a, s;
    (s = (a = document.fonts) == null ? void 0 : a.ready) == null || s.then(() => o.current());
  }, []), n;
}
function Yx(e, t, n, r) {
  return e.filter((o) => o.page === t && (r || o.pane === n)).sort((o, a) => o.y - a.y);
}
function Jx(e) {
  const t = I(null), [, n] = A(0);
  e && (t.current = e);
  const r = !e && t.current !== null;
  return D(() => {
    if (!r) return;
    const o = setTimeout(() => {
      t.current = null, n((a) => a + 1);
    }, vd + 20);
    return () => clearTimeout(o);
  }, [r]), t.current;
}
const Gx = 18;
function Zx(e, t, n, r) {
  const o = I({ entries: n, height: r });
  o.current = { entries: n, height: r }, D(() => {
    var i;
    const a = (i = e.current) == null ? void 0 : i.parentElement;
    if (!t || !a) return;
    const s = (c) => {
      var m, w;
      if (c.target.closest("a, button, input, textarea, .reader-margin, .reader-split") || ((w = (m = globalThis.getSelection) == null ? void 0 : m.call(globalThis)) == null ? void 0 : w.isCollapsed) === !1) return;
      const u = c.clientY - a.getBoundingClientRect().top, d = o.current.entries.find(({ y: b, foot: p }) => u >= b * o.current.height - 2 && u <= Math.max(b * o.current.height + Gx, ((p == null ? void 0 : p.y) ?? 0) * o.current.height + 2)), f = o.current.entries.find((b) => b.open);
      !d && !f || (c.stopPropagation(), d && d !== f ? d.toggle(!0) : f == null || f.toggle(!1));
    };
    return a.addEventListener("click", s), () => a.removeEventListener("click", s);
  }, [e, t]);
}
function Qx({ entries: e, height: t, width: n, names: r = !1 }) {
  const o = I(null), { room: a, side: s, width: i } = Kx(o, n, r), c = e.find((y) => y.open) ?? null, l = a === "wide" ? (c == null ? void 0 : c.key) ?? null : null, [u, d] = Vx(l), f = Xx(o, a === "wide"), m = a === "split", w = Jx(m ? c : null), [b, p] = A(null);
  Zx(o, m, e, t);
  const k = W(() => {
    const y = e.map(({ key: g, y: S }) => ({
      key: g,
      at: Math.max(0, Math.round(S * t) - vc),
      height: g === l ? Math.max(tn, d) + jx : a === "wide" ? Math.max(tn, f.get(g) ?? tn) + Wx : tn
    })), v = m && b ? y.findIndex(({ key: g }) => g === (w == null ? void 0 : w.key)) : -1;
    return b && v >= 0 ? Xb(y, { at: b.at, gap: b.height, open: v }) : l ? ci(y, l) : Yb(ci(y), y, t);
  }, [e, t, l, d, m, b, w == null ? void 0 : w.key, a, f]);
  return /* @__PURE__ */ $(Ae, { children: [
    /* @__PURE__ */ $(
      "div",
      {
        ref: o,
        className: "reader-margin",
        role: "group",
        "aria-label": "这一页的旁注",
        "data-room": a,
        "data-side": s,
        "data-open": l ? "true" : void 0,
        style: a === "wide" ? { width: i } : void 0,
        children: [
          a === "wide" ? /* @__PURE__ */ h("svg", { className: "reader-margin-wires", "aria-hidden": !0, children: e.map(({ key: y, y: v }, g) => /* @__PURE__ */ h("path", { "data-open": y === l ? "true" : void 0, d: Jb(v * t + tn / 2 - vc, (k.get(y) ?? 0) + tn / 2, { ...kc, end: kc.end - (g > 8 ? 7 : 0) }) }, y)) }) : null,
          e.map((y, v) => {
            const { key: g, kind: S, title: T, meta: x, label: N, away: P, toggle: R } = y, E = y.open && (Yo(a) || !P);
            return /* @__PURE__ */ $("div", { className: "reader-margin-item", "data-margin-key": g, "data-kind": S, "data-open": E ? "true" : void 0, style: { top: k.get(g) }, children: [
              /* @__PURE__ */ $(
                J,
                {
                  className: "reader-margin-head",
                  "aria-expanded": E,
                  "aria-label": N,
                  title: a === "wide" ? void 0 : N,
                  onPointerDown: (M) => M.stopPropagation(),
                  onClick: () => !Yo(a) && P ? P() : R(!E),
                  children: [
                    /* @__PURE__ */ h("span", { className: "reader-margin-number", children: v + 1 }),
                    a === "wide" && !E ? /* @__PURE__ */ $("span", { className: "reader-margin-line", children: [
                      T,
                      x ? /* @__PURE__ */ h("span", { className: "reader-margin-meta", children: x }) : null
                    ] }) : null
                  ]
                }
              ),
              E && !m ? /* @__PURE__ */ h(
                "div",
                {
                  ref: a === "wide" ? u : void 0,
                  className: "reader-margin-body",
                  onPointerDown: (M) => M.stopPropagation(),
                  onKeyDown: (M) => {
                    M.key === "Escape" && (M.stopPropagation(), R(!1));
                  },
                  children: y.body(a !== "wide")
                }
              ) : null
            ] }, g);
          })
        ]
      }
    ),
    m && w ? /* @__PURE__ */ h(
      Ux,
      {
        y: w.y,
        foot: w.foot,
        height: t,
        kind: w.kind,
        closing: !c,
        onClose: () => w.toggle(!1),
        onGap: p,
        children: w.body(!1)
      },
      w.key
    ) : null
  ] });
}
function eM(e, t) {
  const n = e.flatMap(({ contribution: o }) => o.margin ?? []);
  if (!n.length) return [];
  const r = e.some(({ contribution: o }) => o.rulerNames);
  return [{
    id: "margin",
    render: ({ page: o, pane: a, width: s, height: i }) => {
      const c = Yx(n, o, a, t);
      return c.length ? /* @__PURE__ */ h(Qx, { entries: c, width: s, height: i, names: r }) : null;
    }
  }];
}
function tM({ page: e, onRemove: t }) {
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
function nM(e, t) {
  const { bookmarks: n, remove: r } = to(e);
  return W(() => {
    if (!e || !n.length) return null;
    const o = new Set(n.map(({ page: a }) => a));
    return {
      id: "ribbon",
      render: ({ page: a, pane: s }) => o.has(a) && (t || s === "translated") ? /* @__PURE__ */ h(tM, { page: a, onRemove: r }) : null
    };
  }, [n, r, e, t]);
}
function rM() {
  const [e] = A(Sb), t = _b(e), n = Rb(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function oM(e, t, n) {
  const r = I(e);
  D(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function aM(e, t, {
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
  panelHost: w = null,
  goToPage: b
}) {
  const { session: p, panes: k } = e, y = I(e.currentPage);
  y.current = e.currentPage;
  const v = _(() => y.current, []), g = W(() => ({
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
    panelHost: w,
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
    w,
    m
  ]), { contributionStore: S, contributions: T, reserveRight: x } = t, N = c !== "compare", P = nM(e.viewStateKey, N), R = W(
    () => [...Tb(T), ...eM(T, N), ...P ? [P] : []],
    [T, N, P]
  ), E = W(() => Pb(T), [T]), M = W(() => Mb(T), [T]), L = W(() => Eb(T), [T]), B = xb(T);
  return { readerApi: g, contributionStore: S, contributions: T, pageLayers: R, compareVersion: E, textMarks: M, menuSections: L, pointerTakenId: B, reserveRight: x };
}
function sM() {
  try {
    return Je().translationEdit ?? null;
  } catch {
    return null;
  }
}
const iM = "这本书正在处理（翻译或排版），处理完才能改。", cM = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function lM({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const a = sM(), s = `${e || ""}`.trim(), i = !!(a && s && r), c = lg(s), l = !t || zn(t), u = pg(n), [d, f] = A(""), [m, w] = A(null), [b, p] = A(() => /* @__PURE__ */ new Map()), [k, y] = A(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [v, g] = A(() => /* @__PURE__ */ new Map()), [S, T] = A({ phase: "idle" }), x = I({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  D(() => {
    w(null), x.drafts.clear(), x.generation.current = null, g(/* @__PURE__ */ new Map()), T({ phase: "idle" });
  }, [s]), D(() => {
    if (f(""), !i || c || !a) return;
    let C = !1;
    return a.resolveOwnerJobId(s).then((z) => {
      C || f(`${z || s}`.trim() || s);
    }).catch(() => {
      C || f(s);
    }), () => {
      C = !0;
    };
  }, [i, c, a, s]), D(() => {
    if (p(/* @__PURE__ */ new Map()), !a || !d || !u || !l) return;
    let C = !1;
    return a.fetchRevisions(d).then((z) => {
      C || p(gg(z, u));
    }).catch(() => {
    }), () => {
      C = !0;
    };
  }, [a, d, u, l]);
  const N = S.phase === "running" && S.seenActive;
  D(() => {
    if (S.phase === "running") {
      if (!l) {
        N || T({ phase: "running", seenActive: !0 });
        return;
      }
      N && T(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [S.phase, N, l, t]);
  const P = W(() => {
    const C = new Map(b);
    if (k.renderedAt === u)
      for (const [z, K] of k.edits) C.set(z, K);
    return C;
  }, [b, k, u]), R = _((C) => {
    const z = `${C || ""}`.trim();
    z && w({ itemId: z, page: ug(z) });
  }, []), E = _(() => w(null), []), M = _((C, z) => {
    y((K) => {
      const V = new Map(K.renderedAt === u ? K.edits : []);
      return V.set(C, z), { renderedAt: u, edits: V };
    }), g((K) => new Map(K).set(C, (K.get(C) || 0) + 1));
  }, [u]), L = _(async () => {
    if (!(!a || !s || S.phase === "submitting" || S.phase === "running")) {
      T({ phase: "submitting" });
      try {
        await a.rerender(s), T({ phase: "running", seenActive: !1 }), await o();
      } catch (C) {
        T({ phase: "failed", message: (C == null ? void 0 : C.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [a, s, S.phase, o]), B = c ? cM : !l || S.phase === "running" || S.phase === "submitting" ? iM : "";
  return W(() => ({
    available: i,
    blockedReason: B,
    port: a,
    ownerJobId: d,
    target: m,
    select: R,
    close: E,
    memory: x,
    pendingEdits: P,
    savedCounts: v,
    markSaved: M,
    rerender: S,
    startRerender: L
  }), [i, B, a, d, m, R, E, x, P, v, M, S, L]);
}
function uM(e, t) {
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
function dM(e, t, n) {
  const { session: r, sessionFiles: o } = e, a = lM({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), s = a.select, i = e.setModeKeepingPage, c = r.regions, l = a.memory.drafts, u = _((f, m) => {
    Il(c, f) && (t === "source" && i("compare"), m != null && m.trim() && l.set(f, m), s(f));
  }, [c, s, t, i, l]);
  uM(a.available ? u : null, n);
  const d = W(() => {
    if (!a.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [m, w] of a.savedCounts) f.set(m, (f.get(m) || 0) + w);
    return f;
  }, [e.revisedBlocks, a.savedCounts]);
  return { blockEdit: a, editBlock: u, revisedBlocks: d };
}
function fM({ study: e, readingVersionId: t }, n) {
  return !!e && (e.jobIds.includes(n) || t === e.versionId);
}
function hM({ documentId: e, jobId: t, versions: n, page: r }) {
  const o = I(r);
  o.current = r;
  const { study: a, currentVersionId: s } = n, i = fM(n, t), [c, l] = A(!1), [u, d] = A(""), f = I(0);
  D(() => {
    f.current += 1, l(!1), d("");
  }, [e, t]);
  const m = _((w) => {
    const b = Lr();
    if (!b || !a || w === i || c) return;
    const p = ++f.current;
    l(!0), d(""), (async () => {
      const y = s !== a.versionId, v = w ? a.versionId : y ? s : cf(e), g = await b.resolveJob(e, v);
      if (!g) throw new Error(w ? "学习版还没生成好。" : "没有能读的译文。");
      return await b.select(e, v), w && y && lf(e, s), g;
    })().then((y) => {
      var g, S;
      if (p !== f.current) return;
      l(!1);
      const v = (g = globalThis.location) == null ? void 0 : g.href;
      v && ((S = globalThis.history) == null || S.replaceState(globalThis.history.state, "", mu(v, y, o.current)));
    }).catch((y) => {
      p === f.current && (l(!1), d((y == null ? void 0 : y.message) || "换不过去，请稍后再试。"));
    });
  }, [e, a, s, i, c]);
  return W(() => a ? { on: i, busy: c, error: u, choose: m } : null, [a, i, c, u, m]);
}
const mM = "reader-finder-input";
function pM(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function gM(e, t = typeof window > "u" ? null : window) {
  D(() => {
    if (!t) return;
    const n = (r) => {
      var a, s;
      if (!pM(r)) return;
      const o = (a = t.document) == null ? void 0 : a.activeElement;
      (s = o == null ? void 0 : o.classList) != null && s.contains(mM) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const Sd = "retainpdf.reader.sidebar.v1", yM = ["search", "bookmarks", "visited", "issues"], bM = 900;
function wM() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Sd)) || "{}");
    return { tab: yM.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function vM(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Sd, JSON.stringify(e));
  } catch {
  }
}
function kM() {
  const e = `(min-width: ${bM}px)`, [t, n] = A(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function SM(e, t) {
  const [n] = A(wM), [r, o] = A(null), [a, s] = A(n.tab), c = kM(), l = _((T) => {
    o(T), T && s(T);
  }, []);
  D(() => {
    vM({ tab: r || a });
  }, [r, a]);
  const u = _(() => o((T) => T ? null : a), [a]), d = _((T) => {
    o((x) => x === T ? null : T), s(T);
  }, []), [f, m] = A(""), [w, b] = A("");
  D(() => {
    const T = f.replace(/\s+/gu, " ").trim(), x = window.setTimeout(() => b(T), T ? 150 : 0);
    return () => window.clearTimeout(x);
  }, [f]);
  const [p, k] = A(0), y = _(() => {
    l("search"), k((T) => T + 1);
  }, [l]);
  gM(y);
  const v = _(() => {
    c || o(null);
  }, [c]), g = _((T) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: T }), v();
  }, [e.jumpToAnchor, v, t]), S = _((T) => {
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
    findTerm: w,
    findFocus: p,
    jumpFromFinder: g,
    jumpToPageFromFinder: S
  };
}
const TM = 1500, EM = 30, xM = 450, Sc = { back: [], forward: [], visited: [] };
function Td(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, EM);
}
function MM(e, t, n) {
  const r = Td(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function RM(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], a = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: a, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: a }
  };
}
function PM(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function IM({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = A(Sc), a = I({ shellEl: e, pane: t, history: r });
  a.current = { shellEl: e, pane: t, history: r };
  const s = I(0), i = I(0), c = I(null);
  D(() => {
    o(Sc), s.current = 0;
  }, [n]), D(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = _(() => sn(a.current.shellEl, a.current.pane), []), u = _((b) => Bt(a.current.shellEl, b, "auto", a.current.pane), []), d = _((b) => {
    if (i.current) return;
    const p = l();
    if (!p) return;
    const k = Date.now(), y = k - s.current < TM;
    s.current = k, o((v) => MM(v, { ...p, at: k, source: "跳走前" }, y)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const v = l();
      v && !i.current && o((g) => ({ ...g, visited: Td(g.visited, { ...v, at: Date.now(), source: b }) }));
    }, xM);
  }, [l]), f = _((b, p) => (...k) => {
    d(b), p(...k);
  }, [d]), m = _((b) => {
    const p = l();
    if (!p) return !1;
    const k = RM(a.current.history, { ...p, at: Date.now(), source: "跳走前" }, b);
    return !k || !u(k.to) ? !1 : (s.current = 0, o(k.history), !0);
  }, [l, u]);
  D(() => {
    const b = (p) => {
      !p.altKey || p.metaKey || p.ctrlKey || p.shiftKey || p.defaultPrevented || p.key !== "ArrowLeft" && p.key !== "ArrowRight" || PM(p.target) || m(p.key === "ArrowLeft" ? "back" : "forward") && p.preventDefault();
    };
    return window.addEventListener("keydown", b), () => window.removeEventListener("keydown", b);
  }, [m]);
  const w = _(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: m, here: l, restore: u, pause: w };
}
const AM = 250, NM = 6, _M = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function LM(e) {
  const [t, n] = A(null), r = I(e);
  return r.current = e, D(() => {
    let o = null, a = null, s = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), a = null, !s) return;
      const { from: p, release: k } = s;
      s = null;
      let y = 0;
      const v = () => {
        if (!r.current.restore(p) && y < 6) {
          y += 1, requestAnimationFrame(v);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(p), k();
        });
      };
      v(), n(null), i = !0, c != null && window.clearTimeout(c), c = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (p) => {
      var y, v;
      if (p.button !== 0 || p.pointerType === "touch" || p.metaKey || p.ctrlKey || p.shiftKey || p.altKey) return;
      const k = (v = (y = p.target) == null ? void 0 : y.closest) == null ? void 0 : v.call(y, _M);
      k && (k.classList.contains("reader-xref") && p.preventDefault(), a = { x: p.clientX, y: p.clientY, target: k }, l(), o = window.setTimeout(() => {
        var T, x;
        o = null;
        const g = r.current.here();
        if (!a || !g) return;
        const S = r.current.pause();
        s = { from: g, release: S }, n(g.page), (x = (T = window.getSelection) == null ? void 0 : T.call(window)) == null || x.removeAllRanges(), a.target.click();
      }, AM));
    }, f = (p) => {
      !a || s || Math.hypot(p.clientX - a.x, p.clientY - a.y) > NM && (l(), a = null);
    }, m = () => {
      s ? u() : (l(), a = null);
    }, w = (p) => {
      i && (i = !1, p.preventDefault(), p.stopPropagation());
    }, b = (p) => {
      p.key === "Escape" && s && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", m, !0), window.addEventListener("pointercancel", m, !0), window.addEventListener("blur", m), window.addEventListener("click", w, !0), window.addEventListener("keydown", b, !0), () => {
      l(), c != null && window.clearTimeout(c), s == null || s.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", m, !0), window.removeEventListener("pointercancel", m, !0), window.removeEventListener("blur", m), window.removeEventListener("click", w, !0), window.removeEventListener("keydown", b, !0);
    };
  }, []), { peekingFrom: t };
}
function $M({ page: e }) {
  return e ? /* @__PURE__ */ $("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function CM(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : ml(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function OM(e, t) {
  return t === null || e !== t;
}
function DM(e, t) {
  const { boot: n } = e, r = I(null), o = I(null);
  D(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const a = qe(e.viewStateKey), s = CM({
          savedMode: a == null ? void 0 : a.mode,
          sourceViewOnly: t,
          viewportWidth: an()
        });
        o.current = s.auto ? s.mode : null, s.mode && s.mode !== e.mode && e.setModeKeepingPage(s.mode);
        return;
      }
      OM(e.mode, o.current) && (o.current = null, Dt(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const BM = [];
function FM(e) {
  const { sessionFiles: t } = e, [n, r] = A({}), o = I({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const a = _((p, k) => {
    r((y) => ({ ...y, [k]: { url: o.current[k], nodes: p } }));
  }, []), s = W(() => {
    const p = n.source;
    if (p && p.url === t.sourceUrl && p.nodes.length) return p.nodes;
    const k = n.translated;
    return k && k.url === t.translatedUrl && k.nodes.length ? k.nodes : BM;
  }, [n, t.sourceUrl, t.translatedUrl]), i = I({}), [c, l] = A(0), u = _((p, k) => {
    i.current[k] = { url: o.current[k], pdf: p }, l((y) => y + 1);
  }, []), [d, f] = A(null), m = _((p) => f(p), []), w = _(() => f(null), []);
  D(() => f(null), [e.viewStateKey]);
  const b = W(() => {
    const p = (k, y) => {
      const v = i.current[k];
      return v && v.url === y ? v.pdf : null;
    };
    return { source: p("source", t.sourceUrl), translated: p("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: s, onPdfOutline: a, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: m, closeZoom: w, zoomDocuments: b };
}
const Ed = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], fs = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], lP = (e) => {
  var t;
  return ((t = Ed.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, uP = (e) => {
  var t;
  return ((t = fs.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, zM = Aa.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ $(Ae, { children: [
    /* @__PURE__ */ h("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), Tc = Ed.map(({ key: e, label: t }) => ({ value: e, label: t })), Ec = fs.map(({ key: e, label: t }) => ({ value: e, label: t }));
function HM({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
  const [a, s] = A(!1), i = I(null);
  return D(() => {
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
  }, [a]), /* @__PURE__ */ $("div", { ref: i, className: "reader-book-paper", children: [
    /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": a, "aria-pressed": a, onClick: () => s((c) => !c), children: /* @__PURE__ */ h(Df, { ...Te, "aria-hidden": !0 }) }),
    a ? /* @__PURE__ */ $("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ h(ro, { label: "纸", value: e, options: zM, columns: Aa.length, onChange: t }),
      /* @__PURE__ */ $("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ h(ro, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: Tc, columns: Tc.length, onChange: (c) => o({ window: c }) }),
        /* @__PURE__ */ h(ro, { label: "灯", value: r ? n.lamp : "", options: Ec, columns: Ec.length, onChange: (c) => o({ lamp: c }) })
      ] })
    ] }) : null
  ] });
}
function xd() {
  const e = or();
  return W(() => {
    var n, r, o, a;
    const t = e.flatMap(({ contribution: s }) => s.book ?? []);
    return {
      ink: ((n = t.find((s) => s.ink)) == null ? void 0 : n.ink) ?? null,
      marker: ((r = t.find((s) => s.marker)) == null ? void 0 : r.marker) ?? null,
      notes: ((o = t.find((s) => s.notes)) == null ? void 0 : o.notes) ?? null,
      words: ((a = t.find((s) => s.words)) == null ? void 0 : a.words) ?? (() => null),
      paint: (s, i) => t.flatMap((c) => {
        var l;
        return [...((l = c.paint) == null ? void 0 : l.call(c, s, i)) ?? []];
      })
    };
  }, [e]);
}
const UM = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function jM({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: a, light: s, onLight: i, paper: c, onPaper: l, shut: u, onShut: d }) {
  const { ink: f, notes: m } = xd();
  return f ? /* @__PURE__ */ $("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ h(xu, { ink: f, titles: UM }),
    t || !m ? null : /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => a(!o), children: /* @__PURE__ */ h(Uc, { ...Te, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ h(jc, { ...Te, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ h(Bf, { ...Te, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ h(J, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ h(Ff, { ...Te, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(HM, { paper: c, onPaper: l, light: s, lit: n, onLight: i }),
    /* @__PURE__ */ h(J, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ h(zf, { ...Te, "aria-hidden": !0 }) })
  ] }) : null;
}
const WM = 120, xc = 12, qM = [
  ".reader-workspace-start",
  ".reader-workspace-tabs",
  ".reader-corner-menu",
  ".reader-book-tray",
  ".reader-bottombar",
  ".reader-bottombar-start",
  ".reader-bottombar-center",
  ".reader-bottombar-end"
].join(", ");
function vr(e, t, n) {
  let r = 0;
  for (let o = 0; o < e.length; o++) {
    const [a, s] = e[o], [i, c] = e[(o + 1) % e.length], l = Math.sign((i - a) * (n - s) - (c - s) * (t - a));
    if (l && r && l !== r) return !1;
    r || (r = l);
  }
  return r !== 0;
}
function KM(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > xc && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > xc) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, a = e.top + (e.bottom - e.top) * r / 8;
    if (vr(t, o, e.top) || vr(t, o, e.bottom) || vr(t, e.left, a) || vr(t, e.right, a)) return !0;
  }
  return !1;
}
function VM(e, t, n) {
  const r = () => e.querySelectorAll(qM);
  let o;
  const a = () => {
    o = void 0;
    const s = n();
    if (!s) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, KM(f, s.book, s.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(a, WM));
    },
    stop: () => {
      clearTimeout(o);
      for (const s of r()) s.removeAttribute("data-over");
    }
  };
}
const XM = 5, Mo = [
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
], Mc = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };
function YM({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: a, sheet: s, onSheet: i, onFrame: c }) {
  const l = I(null), u = I(null), d = s ? "pad" : Qr(t);
  D(() => {
    const g = () => {
      var T, x;
      const S = new Map((((T = e.current) == null ? void 0 : T.desk.spots()) ?? []).map((N) => [N.key, N]));
      for (const N of ((x = l.current) == null ? void 0 : x.querySelectorAll("[data-desk]")) ?? []) {
        const P = S.get(N.dataset.desk ?? "");
        if (N.hidden = !P, !P) continue;
        const R = `translate(${(P.x - P.w / 2).toFixed(1)}px, ${(P.y - P.h / 2).toFixed(1)}px) rotate(${P.turn.toFixed(3)}rad)`;
        N.style.transform !== R && Object.assign(N.style, { transform: R, width: `${P.w.toFixed(1)}px`, height: `${P.h.toFixed(1)}px` });
      }
    };
    return g(), c(g);
  }, [c, e, a]), D(() => {
    var g;
    return (g = e.current) == null ? void 0 : g.desk.lay(a);
  }, [e, a]), D(() => {
    var g, S;
    (g = e.current) == null || g.desk.hold(d), (t == null ? void 0 : t.tool) === "pen" && d !== t.color && ((S = e.current) != null && S.desk.on) && t.setColor("danger");
  }, [e, d, t]), D(() => {
    const g = () => {
      var R;
      const T = l.current;
      if (!T) return;
      const [x, N, P] = na("var(--bg)", T);
      (R = e.current) == null || R.desk.dress(Object.fromEntries(Zr.map((E) => [E, na(`var(--${E})`, T)])), x + N + P < 300);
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
      i(!s);
      return;
    }
    i(!1), t && Tu(t, g === "cup" ? null : g);
  }, m = (g) => {
    const S = l.current.getBoundingClientRect();
    return [g.clientX - S.left, g.clientY - S.top];
  }, w = (g) => (S) => {
    var R;
    const T = (R = e.current) == null ? void 0 : R.desk;
    if (S.button > 0 || !T) return;
    S.currentTarget.setPointerCapture(S.pointerId);
    const [x, N] = m(S), P = T.footOf(g);
    u.current = { thing: g, x, y: N, dx: P[0] - x, dy: P[1] - N, moved: !1 };
  }, b = (g) => {
    var N, P, R;
    const S = u.current, [T, x] = m(g);
    if (!S || !g.buttons) {
      const E = y(g.currentTarget.dataset.desk ?? "", [T, x]);
      g.currentTarget.title = v(E), (N = e.current) == null || N.desk.hover(E);
      return;
    }
    !S.moved && Math.hypot(T - S.x, x - S.y) < XM || (S.moved = !0, (P = l.current) == null || P.setAttribute("data-dragging", "true"), (R = e.current) == null || R.desk.drag(S.thing, T + S.dx, x + S.dy));
  }, p = () => {
    var g, S, T;
    (g = l.current) == null || g.removeAttribute("data-dragging"), (S = u.current) != null && S.moved && ((T = e.current) == null || T.desk.settle(u.current.thing));
  }, k = (g) => () => {
    const S = u.current;
    u.current = null, S != null && S.moved || f(S ? y(g, [S.x, S.y]) : g);
  }, y = (g, [S, T]) => {
    var x, N;
    return ((x = Mo.find((P) => P.key === g)) == null ? void 0 : x.thing) === "cup" ? ((N = e.current) == null ? void 0 : N.desk.penAt(S, T)) ?? g : g;
  }, v = (g) => {
    var S;
    return g === "lamp" || g === "shade" ? `${n ? Mc[r][1] : Mc[r][0]}（按住能挪）` : d && (g === d || g === "cup") ? "放回去（Esc）" : ((S = Mo.find((T) => T.key === g)) == null ? void 0 : S.title) ?? "";
  };
  return /* @__PURE__ */ h("div", { ref: l, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: Mo.filter(({ thing: g }) => g === "pad" ? a : t || g === "lamp").map(({ key: g, thing: S, label: T }) => {
    var N;
    const x = S === "lamp";
    return /* @__PURE__ */ h(
      J,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": g,
        "aria-label": g === "lamp" ? (N = fs.find((P) => P.key === r)) == null ? void 0 : N.label : T || void 0,
        "aria-hidden": T ? void 0 : !0,
        tabIndex: T ? void 0 : -1,
        "aria-pressed": x ? n : g === "cup" ? void 0 : d === g,
        title: v(g),
        onPointerDown: w(S),
        onPointerMove: b,
        onPointerUp: p,
        onPointerCancel: p,
        onPointerLeave: () => {
          var P;
          return (P = e.current) == null ? void 0 : P.desk.hover(null);
        },
        onClick: k(g)
      },
      g
    );
  }) });
}
function JM({ stage: e, onFrame: t }) {
  var u;
  const n = (u = Ge()) == null ? void 0 : u.regions, [r, o] = A(null);
  if (D(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [a, s, i, c] = r.line, l = gd(n, r.page);
  return /* @__PURE__ */ $("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ h("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - a, c - s), transform: `translate(${a}px, ${s}px) rotate(${Math.atan2(a - i, c - s)}rad)` } }),
    /* @__PURE__ */ $("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ h("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      l ? /* @__PURE__ */ h("span", { children: l }) : null
    ] })
  ] });
}
function GM({ stage: e, bookmarks: t, onFrame: n }) {
  const r = I(null), o = t.map(({ page: s }) => s).join();
  D(() => {
    var s;
    (s = e.current) == null || s.setFlags(o ? o.split(",").map(Number) : []);
  }, [e, o]), D(() => {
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
      J,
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
const We = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, kr = 0.03, ZM = 5e-3, Ro = { wide: 0.03, high: 0.034 }, Md = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', hs = (e) => !e.source && !e.anchor.selectedText, QM = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function Rd(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const eR = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function Pd(e, t, n = (We.wide - 2 * We.pad) / We.font, r = We.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(eR) ?? []) {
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
const Jn = (e, t, n) => Math.min(Math.max(e, t), Math.max(t, n));
function Id(e, t, n) {
  const r = (2 * We.pad + Math.max(We.minLines, t) * We.font * We.line) / n, o = e ?? { x: 1 - We.wide / 2 - 0.02, y: 0.04 };
  return { x: Jn(o.x - We.wide / 2, 0, 1 - We.wide), y: Jn(o.y, 0, 1 - r), w: We.wide, h: r };
}
function Ad(e, t, n) {
  const r = Ro.high / t;
  return { x: n ? 1 - Ro.wide : 0, y: Jn(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: Ro.wide, h: r };
}
function tR({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: a = null, moved: s = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (s == null ? void 0 : s.id) === u.id;
    if (u.id === a || (d ? s.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!hs(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: Ad(u.anchor.point, n, r), ...f });
      continue;
    }
    const m = Pd(Rd(u.body), o), w = Id(d ? s : u.anchor.point, m.length, n), b = c(u.id), p = b > 0 ? { up: b, box: { ...w, h: Math.max(ZM / n, w.h * Math.cos(b * Math.PI / 2)) } } : { box: w, corner: { x: w.x + w.w - kr, y: w.y + w.h - kr / n, w: kr, h: kr / n } };
    l.push({ id: u.id, kind: "sheet", lines: m, ...p, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function nR(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: a }) => {
    const s = r === "tab" || a ? 0.012 : 0;
    return t >= o.x - s && t <= o.x + o.w + s && n >= o.y - s && n <= o.y + o.h + s;
  }) ?? null;
}
function rR({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function oR(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: Jn(e.x, 0, 1), y: Jn(e.y, 0, 1) },
    selectedText: ""
  };
}
let Sr;
const Tr = /* @__PURE__ */ new Map();
function Nd(e) {
  const t = Tr.get(e);
  if (t !== void 0) return t;
  if (Sr ?? (Sr = document.createElement("canvas").getContext("2d")), !Sr) return [...e].length;
  Sr.font = `100px ${Md}`;
  const n = Sr.measureText(e).width / 100;
  return Tr.size > 5e3 && Tr.clear(), Tr.set(e, n), n;
}
const Rc = 900;
class aR {
  constructor(t, n, r) {
    lt(this, "pages", /* @__PURE__ */ new Map());
    lt(this, "wanted", "");
    lt(this, "serial", 0);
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
      this.host.insertBefore(a.slot, (s == null ? void 0 : s.slot) ?? null), a.slot.style.left = `${o % 2 * (Rc + 40)}px`, a.pieces = iR(a.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = Rc / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), a = document.createElement("div");
    a.className = "reader-book-flat-page", a.setAttribute(_e, `${t}`), a.setAttribute(Le, this.pane), a.style.width = `${o.width}px`, a.style.height = `${o.height}px`;
    const s = document.createElement("div");
    s.className = "textLayer", s.style.setProperty("--scale-factor", `${r}`), a.append(s);
    const i = await n.getTextContent();
    return await new Fn.TextLayer({ textContentSource: i, container: s, viewport: o }).render(), { page: t, slot: a, width: o.width, height: o.height, pieces: [] };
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
  /** 这一处压着 pattern 认的词。 */
  onWord(t, n, r, o) {
    const a = this.pages.get(t);
    if (!a || !o) return !1;
    const { left: s, top: i } = a.slot.getBoundingClientRect();
    return !!Hu(a.slot, o, s + n * a.width, i + r * a.height);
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
    return i ? { node: i.node, offset: cR(i.node, o.slot.getBoundingClientRect().left + a) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [a, s] = sR(o.node.data, o.offset);
    return { start: { node: o.node, offset: a }, end: { node: o.node, offset: s } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function sR(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: a, isWordLike: s } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < a + o.length) return s === !1 && !o.trim() ? [a, a] : [a, a + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function Pc(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function iR(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const a = o.parentElement.getBoundingClientRect();
    a.width < 0.5 || n.push({ node: o, left: a.left - t.left, top: a.top - t.top, right: a.right - t.left, bottom: a.bottom - t.top });
  }
  return n;
}
function cR(e, t) {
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
const lR = 420, Po = 3, Io = 9, _d = 5, uR = 16, dR = 28, fR = 34, Ic = (e) => e.pointerType === "mouse" ? _d : uR;
class hR {
  constructor(t, n, r, o) {
    lt(this, "doing", null);
    /** 正在画的这一笔（还没收进笔迹）。 */
    lt(this, "live", null);
    /** 刚才那一下拖过：跟着来的 click 不算点。 */
    lt(this, "dragged", !1);
    /** 上一次选字用的是手指（画把手）。 */
    lt(this, "touch", !1);
    lt(this, "start", [0, 0]);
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
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], Ic(t))) {
      nn(), this.doing = { kind: "edge", id: s, down: t };
      return;
    }
    const c = this.stage.inTheAir && !i || this.stage.pointers.size ? null : this.stage.spotAt(t.clientX, t.clientY);
    if (c && (o != null && o.sheet)) {
      nn(), this.doing = { kind: "stick", id: s };
      return;
    }
    const l = c && !a ? o == null ? void 0 : o.at(c) : null;
    if (c && l) {
      nn(), this.doing = { kind: "note", id: s, note: l, flip: !!l.up || rR(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
      return;
    }
    if (c && a && n) {
      if (nn(), a === "eraser") {
        this.doing = { kind: "erase", id: s, strokes: [], highlights: [] }, this.erase(c);
        return;
      }
      if (a === "highlighter" && r && this.text.onText(c.page, c.x, c.y)) {
        const f = this.text.wordAt(c.page, c.x, c.y);
        if (f) {
          this.doing = { kind: "select", id: s, page: c.page, from: f, words: !0, mark: !0 }, Ao(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: s, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: a, color: a === "highlighter" ? "gold" : n.color, width: ra[a], points: [[c.x, c.y]] } }, this.changed();
      return;
    }
    if (!a) {
      const f = t.pointerType !== "mouse" ? this.gripAt(t.clientX, t.clientY) : null;
      if (f) {
        this.doing = { kind: "select", id: s, ...f, words: !1, mark: !1 };
        return;
      }
    }
    const u = nn(), d = c && !a && this.text.onText(c.page, c.x, c.y) ? this.text.caretAt(c.page, c.x, c.y) : null;
    if (c && d) {
      const f = { kind: "maybe", id: s, down: t, page: c.page, from: d, quiet: u };
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), lR)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > Po && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? Po : Io)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "edge") {
      if (this.stage.pointEdge([t.clientX, t.clientY], Ic(t), dR) || !this.stage.hitPage(t.clientX, t.clientY)) return;
      this.doing = null, this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    if (n.kind === "stick" || n.kind === "idle" || n.kind === "cover") return;
    if (n.kind === "note") {
      const a = t.pointerType === "mouse" ? Po : Io;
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
        a.points = Pu(a.points, Ac(r.x), Ac(r.y)), this.changed();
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
      const o = this.stage.spotAt(t.clientX, t.clientY), { marker: a, pane: s } = this.tools();
      if (r || n.quiet || o && (a != null && a.at(o.page, s, o.x, o.y) || this.onWord(o))) return;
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
      !r && o <= Io && this.stage.onCover(t.clientX, t.clientY) && this.stage.unshut(), this.dragged = !0;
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
    if (n.pointEdge([t.clientX, t.clientY], _d)) {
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
    !l || !this.text.onText(l.page, l.x, l.y) || (n.hover.target = 0, r.cursor = a != null && a.at(l.page, s, l.x, l.y) || this.onWord(l) ? "pointer" : "text");
  }
  /** 点了有反应的词：不翻页。 */
  onWord({ page: t, x: n, y: r }) {
    const { words: o, pane: a } = this.tools();
    return this.text.onWord(t, n, r, o == null ? void 0 : o(t, a));
  }
  /** 手指按住不动：选上那个词。 */
  hold(t) {
    var r;
    if (((r = this.doing) == null ? void 0 : r.kind) !== "maybe") return;
    const n = this.text.wordAt(t.page, t.x, t.y);
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, Ao(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), a = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!a) return;
    const s = Pc(a.start, n.from.start) ? a.start : n.from.start, i = Pc(n.from.end, a.end) ? a.end : n.from.end;
    Ao(s, i);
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
      const m = l.node.parentElement.getBoundingClientRect(), w = f.slot.getBoundingClientRect(), b = document.createRange();
      b.setStart(l.node, l.offset), b.collapse(!0);
      const p = b.getBoundingClientRect().left || m.right, k = this.stage.pointOf(f.page, (p - w.left) / f.width, ((l === a ? m.top : m.bottom) - w.top) / f.height);
      if (k && Math.hypot(k[0] - t, k[1] - n) < fR) return { page: f.page, from: { start: u, end: u } };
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
    const a = this.text.slotOf(t.page), s = Ru(n.strokes, t.page, o, t.x, t.y, a ? a.height / a.width : 1.414);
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
const Ac = (e) => Math.min(1, Math.max(0, e));
function Ao(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function nn() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const mR = 206, dn = 10, Ld = 60;
function pR({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: a } = t, { open: s, draft: i, error: c, setError: l } = a;
  D(() => {
    if (!c || s) return;
    const m = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(m);
  }, [c, s, l]);
  const u = s ? a.notes.find((m) => m.id === s.id) ?? null : null, d = (s == null ? void 0 : s.id) === It ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!s || !d) return c ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return s.editing ? /* @__PURE__ */ h(yR, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, s.id) : u ? /* @__PURE__ */ h(gR, { ...f, sheet: hs(u), children: /* @__PURE__ */ h(Vo, { note: u, anchor: d, editing: !1, notes: a, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function $d(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const a = r ? Id(t.point, n, o) : Ad(t.point, o, e.onRightHand(t.page)), s = e.pointOf(t.page, a.x, a.y), i = e.pointOf(t.page, a.x + a.w, a.y);
  return s && i ? { x: s[0], y: s[1], w: Math.hypot(i[0] - s[0], i[1] - s[1]) } : null;
}
const Dr = (e, t, n) => Math.max(t, Math.min(e, n));
function gR({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const a = I(null);
  return Ie(() => {
    const s = () => {
      const l = a.current, u = $d(e.current, t, We.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const m = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${Dr(m, dn, d.clientWidth - l.offsetWidth - dn)}px`, l.style.top = `${Dr(u.y, dn, d.clientHeight - l.offsetHeight - Ld)}px`;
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
function yR({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: a, shown: s }) {
  const { state: i } = o, c = I(null), l = I(null), [u, d] = A((r == null ? void 0 : r.body) ?? ""), f = I(!1), m = I(!1), w = I(r);
  w.current = r;
  const b = I({ text: u, state: i, shown: s });
  b.current = { text: u, state: i, shown: s };
  const p = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: v, state: g } = b.current, S = v.trim();
    try {
      if (!r && S) {
        let { id: T } = await g.create(t, S);
        a.push({ undo: () => g.drop(T), redo: async () => {
          ({ id: T } = await g.create(t, S));
        } });
      } else r && !S ? await g.remove(r.id) : r && S !== r.body && await g.updateBody(r.id, S);
      m.current || g.close();
    } catch {
      f.current = !1;
    }
  }, k = I(p);
  k.current = p;
  const y = I(!1);
  return D(() => {
    s ? y.current = !0 : y.current && k.current();
  }, [s]), D(() => (m.current = !1, () => {
    var v;
    m.current = !0, b.current.text.trim() !== (((v = w.current) == null ? void 0 : v.body) ?? "") && k.current();
  }), []), Ie(() => {
    const v = l.current;
    v && (v.style.height = "0", v.style.height = `${v.scrollHeight}px`);
  }, [u]), Ie(() => {
    const v = Pd(Rd((r == null ? void 0 : r.body) ?? ""), Nd).length;
    let g = !0;
    const S = () => {
      var L, B, C;
      const N = c.current, P = N == null ? void 0 : N.parentElement, R = $d(e.current, t, v, !0);
      if (!N || !P || (N.style.visibility = R ? "" : "hidden", !R)) return;
      const E = Math.max(R.w, mR);
      if (N.style.width = `${E}px`, N.style.fontSize = `${E / We.wide * We.font}px`, N.style.left = `${Dr(R.x + (R.w - E) / 2, dn, P.clientWidth - E - dn)}px`, N.style.top = `${Dr(R.y, dn, P.clientHeight - N.offsetHeight - Ld)}px`, !g) return;
      g = !1, N.style.setProperty("--from", `${R.w / E}`), (L = l.current) == null || L.focus({ preventScroll: !0 });
      const M = ((B = l.current) == null ? void 0 : B.value.length) ?? 0;
      (C = l.current) == null || C.setSelectionRange(M, M);
    };
    S();
    const T = new ResizeObserver(S);
    c.current && T.observe(c.current);
    const x = n(S);
    return () => {
      T.disconnect(), x();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ $(
    "div",
    {
      ref: c,
      className: "reader-book-sticky",
      style: { fontFamily: Md },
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
          er,
          {
            ref: l,
            rows: We.minLines,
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
        }, children: /* @__PURE__ */ h(Ur, { ...jr, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const Cd = "retainpdf.reader.notes-up.v1", bR = 260;
function wR() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Cd)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function vR(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Cd, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function kR(e) {
  var p, k;
  const t = I(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, a = I(null), [s] = A(wR), i = I(/* @__PURE__ */ new Map()), c = _((y, v) => {
    if ((s.get(y) ?? 0) === v) return;
    cancelAnimationFrame(i.current.get(y) ?? 0);
    const g = s.get(y) ?? 0, S = performance.now(), T = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : bR, x = () => {
      const N = T ? Math.min(1, (performance.now() - S) / T) : 1, P = g + (v - g) * N * N * (3 - 2 * N);
      P > 0 ? s.set(y, P) : s.delete(y), N < 1 ? i.current.set(y, requestAnimationFrame(x)) : (i.current.delete(y), vR([...s.keys()])), t.current.refresh();
    };
    x();
  }, [s]);
  D(() => () => {
    for (const y of i.current.values()) cancelAnimationFrame(y);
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
    const y = (v) => {
      v.key !== "Escape" || jn(v.target) || (v.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", y, !0), () => window.removeEventListener("keydown", y, !0);
  }, [r, o]);
  const f = !!((k = e.notes) != null && k.state.open && !e.notes.state.open.editing);
  D(() => {
    var v;
    if (!f) return;
    if (r) {
      (v = t.current.notes) == null || v.state.close();
      return;
    }
    const y = (g) => {
      var S;
      g.key !== "Escape" || g.defaultPrevented || jn(g.target) || (g.preventDefault(), g.stopImmediatePropagation(), (S = t.current.notes) == null || S.state.close());
    };
    return window.addEventListener("keydown", y, !0), () => window.removeEventListener("keydown", y, !0);
  }, [f, r]);
  const m = _((y, v = () => !1) => {
    var N;
    const { notes: g, stage: S } = t.current, T = (N = S.current) == null ? void 0 : N.aspectOf(y);
    if (!g || !T) return [];
    const { open: x } = g.state;
    return tR({
      notes: g.state.notes,
      page: y,
      aspect: T,
      right: S.current.onRightHand(y),
      measure: Nd,
      hidden: x != null && x.editing ? x.id : null,
      moved: a.current,
      up: (P) => s.get(P) ?? 0,
      pointed: g.pointed && v(g.pointed.serial) ? g.pointed : null
    });
  }, [s]), w = W(() => ({
    at: (y) => nR(m(y.page), y.x, y.y),
    leave: () => {
      var v, g, S;
      const y = (v = t.current.notes) == null ? void 0 : v.state;
      return y != null && y.open ? (y.open.editing ? (S = (g = document.activeElement) == null ? void 0 : g.blur) == null || S.call(g) : y.close(), !0) : !1;
    },
    open: (y) => {
      var S;
      const v = (S = t.current.notes) == null ? void 0 : S.state, g = v == null ? void 0 : v.notes.find((T) => T.id === y);
      g && v.setOpen({ id: y, editing: hs(g) && !QM(g.body) });
    },
    flip: (y) => c(y, s.get(y) ? 0 : 1),
    stick: (y) => {
      const { notes: v, pane: g, setSheet: S } = t.current;
      S(!1), v == null || v.state.startDraft(oR(y, g, v.versionId));
    },
    drag: (y) => {
      a.current = y, t.current.refresh();
    },
    drop: () => {
      var P, R;
      const y = a.current, { notes: v, history: g } = t.current, S = y && ((P = v == null ? void 0 : v.state.notes.find((E) => E.id === y.id)) == null ? void 0 : P.anchor), T = y && ((R = m(y.page).find((E) => E.id === y.id)) == null ? void 0 : R.box);
      if (a.current = null, !y || !S || !T) {
        t.current.refresh();
        return;
      }
      const x = { ...S, page: y.page, itemId: null, point: { x: T.x + T.w / 2, y: T.y } }, N = (E) => {
        var M;
        return (M = t.current.notes) == null ? void 0 : M.state.move(y.id, E);
      };
      N(x), g.push({ undo: () => N(S), redo: () => N(x) });
    }
  }), [m, c, s]), b = _(() => t.current.notes ? { ...w, sheet: t.current.sheet } : null, [w]);
  return { on: m, forHand: b };
}
const Nc = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), _c = 1600;
function No(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function SR(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, a) => a + 1), r = await Promise.all(n.map(async (o) => {
    const { width: a, height: s } = (await e.getPage(o)).getViewport({ scale: 1 });
    return a / s;
  }));
  return r.sort((o, a) => o - a)[Math.floor(r.length / 2)];
}
function TR({ book: e }) {
  var Se, q;
  const t = ((Se = bn()) == null ? void 0 : Se.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: a, lit: s, sheet: i, setSheet: c, toggleLamp: l, lamp: u, onDesk: d, onLight: f, onPage: m, onZoom: w, page: b, pageTo: p, paper: k, title: y, shut: v, onShut: g } = e, { bookmarks: S } = to(e.scope), T = I(null), x = I(null), N = I(null), P = I(null), R = xd(), E = I({ tools: R, history: a, pane: r });
  E.current = { tools: R, history: a, pane: r };
  const M = I(/* @__PURE__ */ new Set()), L = _((j) => (M.current.add(j), () => {
    M.current.delete(j);
  }), []), B = I({ serial: 0, over: 0 }), C = I(null), z = I(null), K = I(e.page);
  K.current = e.page;
  const V = I(k);
  V.current = k;
  const Q = I(y);
  Q.current = y;
  const [Z, oe] = A("loading"), ee = _((j) => (j !== B.current.serial && (B.current = { serial: j, over: performance.now() + _c }, setTimeout(() => ve.current(), _c + 20)), performance.now() < B.current.over), []), ve = I(() => {
  }), { on: ge, forHand: le } = kR({ notes: R.notes, ink: R.ink, pane: r, history: a, sheet: i, setSheet: c, stage: z, refresh: () => ve.current() }), ie = _(() => {
    var U;
    const j = z.current, O = C.current;
    if (!j || !O) return;
    const F = P.current, X = x.current, te = ((U = globalThis.getSelection) == null ? void 0 : U.call(globalThis)) ?? null, ye = !!(X && (te != null && te.rangeCount) && !te.isCollapsed && X.contains(te.getRangeAt(0).startContainer)) ? Gr(te) : [], ue = F != null && F.marking ? "mark" : "pick";
    j.setMarks((G) => {
      var Ee, Be;
      const re = ge(G, ee), ke = E.current.tools.paint(G, E.current.pane).map((Pe) => Pe.kind === "highlight" && Pe.pointed && !ee(Pe.pointed) ? { ...Pe, pointed: void 0 } : Pe);
      ((Ee = F == null ? void 0 : F.live) == null ? void 0 : Ee.page) === G && ke.push({ kind: "stroke", id: `live-${F.live.stroke.points.length}`, ...F.live.stroke });
      const ce = (Be = ye.find((Pe) => Pe.page === G)) == null ? void 0 : Be.rects;
      if (!ke.length && !ce && !re.length) return null;
      const be = !!(F != null && F.touch && !F.marking && ye.length === 1), pe = JSON.stringify([
        ke.map((Pe) => Pe.kind === "highlight" ? [Pe.id, Pe.pointed ?? 0, Pe.rects.length] : [Pe.id, Pe.color, Pe.points.length]),
        (ce == null ? void 0 : ce.map((Pe) => [Pe.x, Pe.y, Pe.w, Pe.h].map((Ze) => +Ze.toFixed(5)))) ?? null,
        ue,
        be,
        re
      ]);
      return { paints: ke, notes: re, selection: ce ? { rects: ce, tone: ue, ends: be } : null, key: pe };
    }, (G) => ku(`var(--${G})`, O));
  }, [ge, ee]);
  ve.current = ie, D(() => {
    const j = C.current;
    if (!j || !n || t < 1) return;
    let O = null, F = !1;
    oe("loading");
    const X = Nc(j.clientWidth), te = new ResizeObserver(() => {
      Object.assign(X, Nc(j.clientWidth)), O == null || O.resize();
    }), se = VM(T.current.parentElement, j, () => O && {
      book: O.outline(),
      things: O.desk.spots().map(({ x: ce, y: be, w: pe, h: Ee }) => ({ left: ce - pe / 2, right: ce + pe / 2, top: be - Ee / 2, bottom: be + Ee / 2 }))
    }), ye = () => O == null ? void 0 : O.setBackground(getComputedStyle(j).backgroundColor), ue = new MutationObserver(ye);
    (async () => {
      const [{ BookStage: ce }, be] = await Promise.all([import("./book-stage-CSy-2Oxw.js"), SR(n, t)]);
      if (F) return;
      O = z.current = new ce({
        canvas: j,
        pdf: n,
        numPages: t,
        aspect: be,
        room: X,
        onPage: m,
        onZoom: w,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var Ee;
          return (Ee = T.current) == null ? void 0 : Ee.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const Ee of M.current) Ee();
          d(!!(O != null && O.desk.on)), O && f({ lit: O.desk.lit, lamp: O.desk.lamp, window: O.desk.window }), se.check();
        },
        page: K.current,
        onShut: g,
        paper: V.current,
        title: Q.current,
        bookId: e.scope,
        background: getComputedStyle(j).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const pe = N.current = new aR(x.current, E.current.pane, n);
      P.current = new hR(O, pe, () => ({
        notes: le(),
        ink: E.current.tools.ink,
        marker: E.current.tools.marker,
        words: E.current.tools.words,
        history: E.current.history,
        pane: E.current.pane
      }), ie), o.current = {
        goToPage: (Ee) => O == null ? void 0 : O.goToPage(Ee),
        turn: (Ee) => O == null ? void 0 : O.turn(Ee),
        zoomBy: (Ee) => O == null ? void 0 : O.zoomBy(Ee),
        zoomReset: () => O == null ? void 0 : O.zoomReset(),
        toggleLamp: () => O == null ? void 0 : O.desk.toggleLamp(),
        setLight: (Ee) => O == null ? void 0 : O.desk.setLight(Ee),
        toggleShut: () => (O == null ? void 0 : O.phase) === "shut" || (O == null ? void 0 : O.phase) === "closing" ? O.unshut() : O == null ? void 0 : O.shut()
      }, O.reportAgain(), ie(), te.observe(j), ue.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), oe("ready");
    })().catch((ce) => {
      F || (console.warn("[reader] 书本没打开：", ce), oe("failed"));
    });
    const U = (ce) => {
      ce.preventDefault();
      const { deltaX: be, deltaY: pe, deltaMode: Ee, ctrlKey: Be, metaKey: Pe } = ce;
      O == null || O.wheel({ ...No(ce, j), deltaX: be, deltaY: pe, deltaMode: Ee, ctrlKey: Be, metaKey: Pe });
    }, G = (ce) => {
      var pe;
      if (ce.defaultPrevented || ce.metaKey || ce.ctrlKey || ce.altKey || ce.shiftKey || ce.key !== "ArrowLeft" && ce.key !== "ArrowRight") return;
      const be = ce.target;
      (pe = be == null ? void 0 : be.closest) != null && pe.call(be, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || jn(be) || (ce.preventDefault(), O == null || O.turn(ce.key === "ArrowRight" ? 1 : -1));
    }, re = T.current;
    re == null || re.addEventListener("wheel", U, { passive: !1 });
    const ke = re ? Kl(re, () => {
      if (!(O != null && O.zoomed) || O.pointers.size) return null;
      const ce = O.takeHold();
      return { move: (be, pe) => O == null ? void 0 : O.carry(ce, be, pe), cursor: O.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", G), () => {
      var ce, be;
      F = !0, te.disconnect(), ue.disconnect(), se.stop(), re == null || re.removeEventListener("wheel", U), ke == null || ke(), window.removeEventListener("keydown", G), o.current = null, g(!1), (ce = P.current) == null || ce.drop(), P.current = null, (be = N.current) == null || be.clear(), N.current = null, z.current = null, O == null || O.dispose();
    };
  }, [n, t, o, d, f, m, g, w, ie, le, e.scope]), D(() => {
    var j;
    Z === "ready" && ((j = z.current) == null || j.setPaper(k));
  }, [Z, k]), D(() => {
    var j;
    Z === "ready" && ((j = z.current) == null || j.setTitle(y));
  }, [Z, y]);
  const Re = (q = R.ink) == null ? void 0 : q.setTool;
  D(() => {
    var j, O, F;
    v && ((j = P.current) == null || j.drop(), Re == null || Re(null), c(!1), N.current && ((F = (O = globalThis.getSelection) == null ? void 0 : O.call(globalThis)) == null || F.removeAllRanges()));
  }, [v, Re, c]), D(() => {
    var j;
    Z === "ready" && ((j = N.current) == null || j.show(b === p ? [b] : [b, p]).catch(() => {
    }));
  }, [Z, b, p, n]), D(ie, [ie, R, Z]), D(() => {
    let j = 0;
    const O = () => {
      cancelAnimationFrame(j), j = requestAnimationFrame(ie);
    };
    return document.addEventListener("selectionchange", O), () => {
      cancelAnimationFrame(j), document.removeEventListener("selectionchange", O);
    };
  }, [ie]), D(() => {
    const j = T.current;
    if (j)
      return Kv(j, {
        flatten: (O, F) => {
          var U, G;
          const X = C.current, te = X == null ? void 0 : X.getBoundingClientRect(), se = te && ((U = z.current) == null ? void 0 : U.spotAt(O - te.left, F - te.top)), ye = se && ((G = N.current) == null ? void 0 : G.slotOf(se.page));
          if (!ye) return null;
          const ue = ye.slot.getBoundingClientRect();
          return { target: ye.slot, clientX: ue.left + se.x * ue.width, clientY: ue.top + se.y * ue.height };
        },
        project: (O) => {
          var U, G, re;
          const F = [...((U = x.current) == null ? void 0 : U.children) ?? []].find((ke) => {
            const ce = ke.getBoundingClientRect();
            return O.left < ce.right && O.right > ce.left;
          }), X = F && Ht(F), te = (G = C.current) == null ? void 0 : G.getBoundingClientRect();
          if (!X || !te) return null;
          const se = [];
          for (const ke of [O.left, O.right])
            for (const ce of [O.top, O.bottom]) {
              const be = (re = z.current) == null ? void 0 : re.pointOf(X.page, (ke - X.left) / X.width, (ce - X.top) / X.height);
              if (!be) return null;
              se.push(be);
            }
          const ye = se.map((ke) => ke[0] + te.left), ue = se.map((ke) => ke[1] + te.top);
          return { left: Math.min(...ye), right: Math.max(...ye), top: Math.min(...ue), bottom: Math.max(...ue) };
        }
      });
  }, []), D(() => {
    const j = C.current, O = (F) => {
      var X;
      (X = P.current) != null && X.dragged && F.stopPropagation();
    };
    return j == null || j.addEventListener("click", O), () => j == null ? void 0 : j.removeEventListener("click", O);
  }, [n]);
  const he = (j) => (O) => {
    var re;
    const F = P.current;
    if (!F || O.button > 0) return;
    if (j === "down" && O.currentTarget.setPointerCapture(O.pointerId), O.pointerType === "touch") {
      const { clientX: ke, clientY: ce } = No(O, O.currentTarget);
      (re = z.current) == null || re.desk.point(j === "up" ? null : [ke, ce]);
    }
    const { pointerId: X, pointerType: te, buttons: se, width: ye, height: ue, timeStamp: U, type: G } = O;
    F[j]({ pointerId: X, pointerType: te, buttons: se, width: ye, height: ue, timeStamp: U, type: G, ...No(O, O.currentTarget) });
  };
  return /* @__PURE__ */ $("div", { ref: T, className: "reader-book", "data-reader-book": Z, onPointerMoveCapture: (j) => {
    var F, X;
    const O = j.pointerType === "touch" ? null : (F = C.current) == null ? void 0 : F.getBoundingClientRect();
    O && ((X = z.current) == null || X.desk.point([j.clientX - O.left, j.clientY - O.top]));
  }, onPointerLeave: () => {
    var j, O;
    !((j = R.ink) != null && j.tool) && !i && ((O = z.current) == null || O.desk.point(null));
  }, children: [
    /* @__PURE__ */ h(
      "canvas",
      {
        ref: C,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": v ? `书本，合着，读到第 ${e.page} 页` : `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: he("down"),
        onMouseDown: (j) => {
          var O;
          (O = P.current) != null && O.dragged && j.preventDefault();
        },
        onPointerMove: he("move"),
        onPointerUp: he("up"),
        onPointerCancel: he("up"),
        onPointerLeave: () => {
          var j;
          return (j = P.current) == null ? void 0 : j.leave();
        }
      },
      Er(n)
    ),
    Z === "ready" ? /* @__PURE__ */ h(GM, { stage: z, bookmarks: S, onFrame: L }, `flags-${Er(n)}`) : null,
    Z === "ready" ? /* @__PURE__ */ h(YM, { stage: z, ink: R.ink, lit: s, lamp: u, onLamp: l, pad: !!R.notes, sheet: i, onSheet: c, onFrame: L }, `desk-${Er(n)}`) : null,
    Z === "ready" ? /* @__PURE__ */ h(JM, { stage: z, onFrame: L }, `edge-${Er(n)}`) : null,
    Z === "ready" && R.notes ? /* @__PURE__ */ h(pR, { stage: z, notes: R.notes, history: a, pages: [b, p], onFrame: L }) : null,
    /* @__PURE__ */ h("div", { ref: x, className: "reader-book-flat" }),
    Z === "ready" ? null : /* @__PURE__ */ h("p", { className: "reader-book-note", role: "status", children: Z === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const _o = /* @__PURE__ */ new WeakMap();
let ER = 1;
function Er(e) {
  return e ? (_o.has(e) || _o.set(e, ER++), _o.get(e)) : 0;
}
function xR(e, t = "", n = "") {
  const [r, o] = A({ documentId: "", title: "" });
  D(() => {
    var i, c;
    if (!e || !t) return;
    let s = !1;
    return Promise.resolve((c = (i = Je()).fetchDocument) == null ? void 0 : c.call(i, t)).then((l) => {
      s || o({ documentId: t, title: `${(l == null ? void 0 : l.title) || ""}`.trim() });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [e, t]);
  const a = r.documentId === t ? r.title : "";
  return (ol(a) ? n : a).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function MR(e, t) {
  const n = I([]), r = I([]), o = I(Promise.resolve()), [, a] = A(0), s = _(() => a((m) => m + 1), []);
  D(() => {
    n.current = [], r.current = [], s();
  }, [t, s]);
  const i = _((m) => {
    n.current = [...n.current.slice(-49), m], r.current = [], s();
  }, [s]), c = _((m, w, b) => {
    const p = m.current.pop();
    p && (w.current.push(p), o.current = o.current.then(() => p[b]()).catch(() => {
    }), s());
  }, [s]), l = _(() => c(n, r, "undo"), [c]), u = _(() => c(r, n, "redo"), [c]);
  D(() => {
    if (!e) return;
    const m = (w) => {
      !(w.metaKey || w.ctrlKey) || w.altKey || w.key.toLowerCase() !== "z" || w.target instanceof Element && w.target.closest("input, textarea, select, [contenteditable='true']") || jn(w.target) || !(w.shiftKey ? r : n).current.length || (w.preventDefault(), w.stopImmediatePropagation(), w.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", m, !0), () => window.removeEventListener("keydown", m, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return W(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const RR = 350, PR = 300, IR = 1200;
function AR({ documentId: e, jobTitle: t, persistenceKey: n, available: r, pane: o, documents: a, loadTranslatedPdf: s, currentPage: i, goToPage: c, handle: l }) {
  const [u, d] = A(() => {
    var O;
    return ((O = qe(n)) == null ? void 0 : O.book) === !0;
  });
  D(() => {
    var O;
    return d(((O = qe(n)) == null ? void 0 : O.book) === !0);
  }, [n]);
  const f = u && r, m = xR(f, e, t), [w, b] = A(() => {
    var O;
    return ((O = qe(n)) == null ? void 0 : O.bookPaper) ?? $s;
  });
  D(() => {
    var O;
    return b(((O = qe(n)) == null ? void 0 : O.bookPaper) ?? $s);
  }, [n]);
  const p = _((O) => {
    Dt(n, { bookPaper: O }), b(O);
  }, [n]), [k, y] = A(i), v = I(k);
  v.current = k;
  const [g, S] = A(i), [T, x] = A(1), [N, P] = A(!1), [R, E] = A(!1), [M, L] = A("desk"), [B, C] = A("day"), [z, K] = A(!1);
  D(() => K(!1), [f, o, n]);
  const [V, Q] = A(!1), Z = _(() => {
    var O;
    return (O = l.current) == null ? void 0 : O.toggleShut();
  }, [l]), oe = _(() => {
    var O;
    return (O = l.current) == null ? void 0 : O.toggleLamp();
  }, [l]), ee = _((O) => {
    var F;
    return (F = l.current) == null ? void 0 : F.setLight(O);
  }, [l]), ve = _((O) => {
    E(O.lit), L(O.lamp), C(O.window);
  }, []), ge = MR(f, `${n}:${o}`), le = I({ page: i, goToPage: c, syncedAt: -1 / 0 });
  le.current.page = i, le.current.goToPage = c;
  const ie = I(void 0), Re = _((O) => {
    O ? (y(le.current.page), x(1)) : ie.current && (clearTimeout(ie.current), ie.current = void 0, y((F) => (queueMicrotask(() => le.current.goToPage(F)), F))), Dt(n, { book: O }), d(O);
  }, [n]), he = _(() => Re(!u), [Re, u]), me = _((O, F) => {
    y(O), S(F);
    const X = In(O, "cover") === In(v.current, "cover");
    v.current = O, !X && (clearTimeout(ie.current), ie.current = setTimeout(() => {
      ie.current = void 0, In(O, "cover") !== In(le.current.page, "cover") && (le.current.syncedAt = performance.now(), le.current.goToPage(O));
    }, RR));
  }, []);
  D(() => () => clearTimeout(ie.current), []), D(() => {
    if (!f) return;
    l.current || y(i);
    const O = setTimeout(() => {
      var F;
      ie.current || performance.now() - le.current.syncedAt < IR || (F = l.current) == null || F.goToPage(i);
    }, PR);
    return () => clearTimeout(O);
  }, [i, f, l]);
  const Se = a[o], [q, j] = A(null);
  return D(() => {
    if (j(null), !f || Se || o !== "translated") return;
    let O = !1;
    return s().then((F) => {
      O || j(F);
    }), () => {
      O = !0;
    };
  }, [f, Se, o, s]), W(
    () => ({ on: f, title: m, pane: o, pdf: Se ?? q, page: k, pageTo: Math.max(k, g), zoom: T, desk: N, lit: R, sheet: z, setSheet: K, shut: V, onShut: Q, toggleShut: Z, scope: n, paper: w, setPaper: p, history: ge, handle: l, setOn: Re, toggle: he, toggleLamp: oe, onPage: me, onZoom: x, onDesk: P, lamp: M, window: B, setLight: ee, onLight: ve }),
    [f, m, o, Se, q, k, g, T, N, R, z, V, Z, n, w, p, ge, l, Re, he, oe, me, M, B, ee, ve]
  );
}
const NR = ["ask"], _R = ["ink"], LR = { crop: "截图：书本里还不能用" };
function $R() {
  const e = Ap(), { boot: t, panes: n, session: r } = e, o = IM({ shellEl: e.shell.shellEl, pane: e.panes.primaryPane, resetKey: e.viewStateKey }), { mark: a } = o, s = LM(o), i = I(null), c = _((xe, ze, Et = "跳转") => {
    var gs;
    a(Et), (gs = i.current) == null || gs.goToPage(xe), e.goToPage(xe, ze);
  }, [a, e.goToPage]), l = _((xe, ze, Et = "跳转") => {
    a(Et), e.jumpToAnchor({ block_id: xe }, ze);
  }, [a, e.jumpToAnchor]), u = _((xe) => c(xe, void 0, "目录"), [c]), d = _((xe) => l(xe, void 0, "目录"), [l]), f = _((xe) => c(xe, void 0, "页码"), [c]), m = QE(e.viewStateKey), w = m.panel, b = m.setPanel, p = w !== null, k = rM(), { reserveRight: y } = k, v = p || y > 0, g = w ? $T(w) : 0, S = p ? g : y, T = SM(e, a), { finder: x, findTerm: N } = T, P = !!x && T.pinned, [R, E] = A(!1), M = R && T.pinned, L = _(() => {
    b(null);
  }, []);
  oM(y, w, L);
  const { liveTranslationVisible: B, setLiveTranslationVisible: C, paneComposition: z, liveToggles: K, sourceViewOnly: V, visiblePdfMode: Q } = $x(
    e,
    p,
    _x(e.shell.shellWidth, v || P || M)
  );
  DM(e, V);
  const Z = w || (e.mode === "compare" ? "compare" : "reading"), { docDark: oe, toggleDocDark: ee } = Sx(), { latestLivePage: ve, jumpToLatestLivePage: ge, offerCompletion: le, setCompletionDismissedKey: ie, sourcePaneAction: Re } = Cx(e, {
    liveTranslationVisible: B,
    setLiveTranslationVisible: C,
    liveToggles: K,
    sourceViewOnly: V,
    visiblePdfMode: Q
  }), he = _((xe) => {
    const ze = Lx(xe, e.liveTranslationAvailable);
    ze !== null && C(ze), e.setModeKeepingPage(xe);
  }, [e.liveTranslationAvailable, e.setModeKeepingPage]), me = _((xe) => {
    b(xe);
  }, []), [Se] = A(rx), q = _((xe) => e.jumpToAnchor({ block_id: xe }), [e.jumpToAnchor]), j = _((xe) => l(xe, void 0, "待改"), [l]), O = px(e.sourceOnly ? "" : r.jobId, e.currentPage, j), [F, X] = A(null), te = l, { bookmarks: se, onPdfOutline: ye, onPdfDocument: ue, zoomItem: U, setZoomItem: G, zoomBlock: re, closeZoom: ke, zoomDocuments: ce } = FM(e), { blockEdit: be, editBlock: pe, revisedBlocks: Ee } = dM(e, Q, Se), [Be, Pe] = A(null), Ze = _(() => Pe(null), []), rt = zv({ documentId: r.documentId, jobId: r.jobId }), [Qe, pt] = A(!1), Fe = Qe ? null : r.translatedLayout, Ve = e.sessionFiles.translatedUrl, Xe = I(null), et = _(() => {
    var xe;
    if (!Ve) return Promise.resolve(null);
    if (((xe = Xe.current) == null ? void 0 : xe.url) !== Ve) {
      const ze = rl(Ve).catch((Et) => (console.warn("[reader] 译文 PDF 没读到：", Et), Xe.current = null, null));
      Xe.current = { url: Ve, promise: ze };
    }
    return Xe.current.promise;
  }, [Ve]), we = AR({
    documentId: r.documentId,
    jobTitle: r.title || "",
    persistenceKey: e.viewStateKey,
    available: Q !== "compare" && e.showHud,
    pane: Q === "translated" ? "translated" : "source",
    documents: ce,
    loadTranslatedPdf: et,
    currentPage: e.currentPage,
    goToPage: e.goToPage,
    handle: i
  }), Jt = _(() => {
    we.on && we.setOn(!1), (!we.on || e.spread === "off") && e.toggleSpread();
  }, [we, e.spread, e.toggleSpread]);
  Op({
    toggleDocDark: we.on ? void 0 : ee,
    mode: Q,
    sourceOnly: e.sourceOnly,
    setMode: e.setModeKeepingPage,
    userZoom: e.userZoom,
    onZoomChange: e.onZoomChange,
    zoomBook: we.on ? i : void 0,
    currentPage: we.on ? we.page : e.currentPage,
    numPages: n.hudNumPages,
    goToPage: f,
    spread: we.on ? "cover" : e.layoutSpread,
    toggleSpread: Jt,
    enabled: e.showHud
  });
  const Y = W(
    () => ({
      canHtml: !!r.translatedLayout,
      usePdf: Qe,
      setUsePdf: pt,
      layout: Fe,
      loadPdf: et
    }),
    [r.translatedLayout, Qe, Fe, et]
  ), {
    readerApi: H,
    contributionStore: ne,
    contributions: ae,
    pageLayers: de,
    compareVersion: Ne,
    textMarks: fe,
    menuSections: $e,
    pointerTakenId: Ue
  } = aM(e, k, {
    translationVersions: rt,
    bookmarks: se,
    regionHover: Se,
    assistantPanel: w,
    closeAssistant: L,
    openAssistant: me,
    visiblePdfMode: Q,
    changeWorkspace: he,
    jumpToBlockIn: te,
    zoomDocuments: ce,
    editBlock: be.available && !be.blockedReason ? pe : null,
    translatedPane: Y,
    panelHost: F,
    goToPage: c
  }), ms = !!Ue, [Od, Dd] = A([]), Bd = W(() => ({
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
    regionHover: Se,
    jumpToBlock: q,
    revisedBlocks: Ee,
    onPdfOutline: ye,
    onPdfDocument: ue,
    zoomBlock: re,
    textMarks: fe,
    pageLayers: de,
    editBlock: be.available ? pe : void 0,
    blockEdit: be,
    editShowsSource: Q !== "compare",
    findTerm: x === "search" ? N : "",
    compareVersion: Ne,
    translatedLayout: Fe,
    pointerTaken: ms,
    sourceOnly: e.sourceOnly,
    sourceViewOnly: V,
    download: e.download,
    goToPage: f,
    assistant: { select: me, close: L },
    docDark: oe,
    toggleDocDark: ee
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
    Se,
    q,
    Ee,
    ye,
    ue,
    re,
    fe,
    de,
    be,
    pe,
    Q,
    x,
    N,
    Ne,
    Fe,
    ms,
    e.sourceOnly,
    V,
    e.download,
    f,
    me,
    L,
    oe,
    ee
  ]), ps = W(() => ({
    currentPage: we.on ? we.page : e.currentPage,
    numPages: n.hudNumPages
  }), [we.on, we.page, e.currentPage, n.hudNumPages]), Fd = [
    ll,
    `is-workspace-${Z}`,
    p ? "is-assistant-open" : "",
    x ? "is-finder-open" : "",
    P ? "is-sidebar-pinned" : "",
    M ? "is-toc-docked" : "",
    z.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" "), zd = hM({ documentId: r.documentId, jobId: r.jobId, versions: rt, page: ps.currentPage });
  return /* @__PURE__ */ h(Ab, { api: H, store: ne, children: /* @__PURE__ */ h(Py, { value: Bd, hud: ps, children: /* @__PURE__ */ $(
    "div",
    {
      className: Fd,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": Z,
      "data-pointer-taken": Ue || void 0,
      onContextMenu: (xe) => {
        const ze = yx(xe);
        if (!ze) return;
        const Et = [
          ...n0(),
          ...si(ae, { ...qn(xe), page: ze.page })
        ];
        !Et.length && !$e.length || (xe.preventDefault(), Dd(Et), Pe(ze));
      },
      children: [
        /* @__PURE__ */ $("div", { className: "reader-workspace", children: [
          M ? /* @__PURE__ */ h(zi, { bookmarks: se, onJumpPage: u, onJumpBlock: d, pinned: !0, docked: !0, onPinChange: E }) : null,
          /* @__PURE__ */ h(Px, { state: T, bookmarkScope: e.viewStateKey, issues: O, journal: o, outline: se }),
          /* @__PURE__ */ $("div", { className: "reader-stage", children: [
            /* @__PURE__ */ h(
              vb,
              {
                mode: Q,
                documentReady: !!r.jobId,
                sourceViewOnly: V,
                onModeChange: he,
                compareExtra: /* @__PURE__ */ h(un, { place: "compare" }),
                study: zd,
                liveTranslation: K.topBarPill ? {
                  visible: B,
                  state: e.liveTranslation,
                  onToggle: () => C((xe) => !xe),
                  latestPage: B ? ve : null,
                  currentPage: e.currentPage,
                  onJumpToLatest: ge
                } : null,
                completion: le ? {
                  onOpenCompare: () => {
                    ie(e.viewStateKey), he("compare");
                  }
                } : null,
                start: /* @__PURE__ */ h(jp, { onBeforeClose: r.prepareClose })
              }
            ),
            M ? null : /* @__PURE__ */ h(zi, { bookmarks: se, onJumpPage: u, onJumpBlock: d, pinned: R, onPinChange: E }),
            /* @__PURE__ */ h(lx, { active: w, margins: Q !== "compare" && !we.on }),
            /* @__PURE__ */ h(c0, { menuItemsAt: (xe) => si(ae, xe) }),
            /* @__PURE__ */ h(
              cb,
              {
                paneComposition: z,
                markdownSplit: p,
                assistantSplit: v,
                fixedPanelWidth: g,
                liveTranslation: e.liveTranslation,
                sourcePaneAction: Re
              }
            ),
            we.on ? /* @__PURE__ */ h(TR, { book: we }) : null,
            /* @__PURE__ */ h(EE, { loading: t.loading, failed: t.failed, text: t.text, percent: t.percent, regionsError: !!r.readerErrors.regions, metadataError: !!r.readerErrors.metadata, onRetry: r.refreshJobArtifacts }),
            /* @__PURE__ */ h(
              ZE,
              {
                mode: Q,
                modeControls: null,
                bookmarkScope: e.viewStateKey,
                startSlot: /* @__PURE__ */ h(ax, { open: x, onToggle: T.toggleSidebar, issueCount: O.issues.length }),
                leftSlot: /* @__PURE__ */ h(wx, { edit: be }),
                askSlot: /* @__PURE__ */ h(un, { place: "side", only: NR }),
                toolsSlot: /* @__PURE__ */ h(un, { place: "bottom", without: we.on ? _R : void 0, off: we.on ? LR : void 0 }),
                spread: { on: e.spread !== "off", fits: e.spread === "off" || e.layoutSpread !== "off", available: Q !== "compare", onToggle: Jt },
                book: {
                  on: we.on,
                  available: Q !== "compare",
                  zoom: we.zoom,
                  pageTo: we.pageTo,
                  shut: we.shut,
                  tray: /* @__PURE__ */ h(jM, { history: we.history, desk: we.desk, lit: we.lit, onLamp: we.toggleLamp, sheet: we.sheet, onSheet: we.setSheet, light: { lamp: we.lamp, window: we.window }, onLight: we.setLight, paper: we.paper, onPaper: we.setPaper, shut: we.shut, onShut: we.toggleShut }),
                  onTurn: (xe) => {
                    var ze;
                    return (ze = i.current) == null ? void 0 : ze.turn(xe);
                  },
                  onToggle: we.toggle,
                  onZoom: (xe) => {
                    var ze;
                    return (ze = i.current) == null ? void 0 : ze.zoomBy(xe);
                  },
                  onZoomReset: () => {
                    var xe;
                    return (xe = i.current) == null ? void 0 : xe.zoomReset();
                  }
                }
              }
            )
          ] }),
          /* @__PURE__ */ $(
            "aside",
            {
              className: "reader-dock",
              hidden: !v,
              "data-dock": S ? "extension" : p ? "panel" : void 0,
              style: S ? { "--reader-dock-width": `${S}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(OT, { active: w }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: X })
              ]
            }
          )
        ] }),
        p && !g ? /* @__PURE__ */ h(SE, {}) : null,
        /* @__PURE__ */ h(
          Ix,
          {
            session: r,
            zoomDocuments: ce,
            translatedLayout: Fe,
            zoomItem: U,
            setZoomItem: G,
            closeZoom: ke,
            visiblePdfMode: Q
          }
        ),
        /* @__PURE__ */ h(bx, { menu: Be, onClose: Ze, actions: Od, sections: $e }),
        /* @__PURE__ */ h(ww, { extensions: eo }),
        /* @__PURE__ */ h(nx, {}),
        /* @__PURE__ */ h($M, { page: s.peekingFrom })
      ]
    }
  ) }) });
}
function dP() {
  return /* @__PURE__ */ h($R, {});
}
export {
  Iv as A,
  Es as B,
  Ob as C,
  Bb as D,
  eP as E,
  ZR as F,
  Ge as G,
  Ws as H,
  uP as I,
  lP as J,
  We as K,
  ra as L,
  Md as M,
  Ha as N,
  nP as P,
  V0 as Q,
  dP as R,
  $R as a,
  Nu as b,
  LS as c,
  Xa as d,
  sP as e,
  $u as f,
  Ci as g,
  Uk as h,
  Vr as i,
  uw as j,
  lw as k,
  gk as l,
  Vt as m,
  cw as n,
  Oi as o,
  cP as p,
  tP as q,
  sk as r,
  iP as s,
  rP as t,
  He as u,
  oP as v,
  aP as w,
  QR as x,
  ov as y,
  du as z
};
//# sourceMappingURL=ReaderApp-CRZ_3FRz.js.map

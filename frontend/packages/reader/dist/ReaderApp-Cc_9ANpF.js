var sf = Object.defineProperty;
var Pa = (e) => {
  throw TypeError(e);
};
var af = (e, t, n) => t in e ? sf(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var ut = (e, t, n) => af(e, typeof t != "symbol" ? t + "" : t, n), Ia = (e, t, n) => t.has(e) || Pa("Cannot " + n);
var gn = (e, t, n) => (Ia(e, t, "read from private field"), n ? n.call(e) : t.get(e)), Na = (e, t, n) => t.has(e) ? Pa("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), Aa = (e, t, n, r) => (Ia(e, t, "write to private field"), r ? r.call(e, n) : t.set(e, n), n);
import { jsxs as $, jsx as h, Fragment as Ne } from "react/jsx-runtime";
import { useState as A, useEffect as O, useMemo as j, useCallback as L, useRef as I, useLayoutEffect as Ie, memo as un, createContext as Wt, useContext as kt, Fragment as Dr, forwardRef as cf, useImperativeHandle as xs, useSyncExternalStore as qt, Component as lf, Suspense as Xn, lazy as dn, useId as Vc } from "react";
import { pdfjs as On, Page as uf, Document as df } from "react-pdf";
import { requireAdapter as fn, getReaderAdapters as st } from "./adapters.js";
import { resolveReaderDownloadName as ff, resolveReaderDownloadUrls as hf, READER_PROGRESS_COPY as gt, trimString as Er, READER_DOWNLOAD_ACTIONS as mf, disabledReason as pf } from "./runtime/state.js";
import { r as gf, b as yf } from "./page-config-Ct7qR5rm.js";
import { documentSourcePdfPath as Do, isFinishedJobStatus as Dn } from "@retainpdf/domain/job";
import { n as Yc, d as bf, f as so, k as _a, b as wf, c as vf, j as je, p as rt, g as Rs, l as nt, i as Br, e as Jc, r as kf } from "./reader-regions-H_s1GroA.js";
import { fetchDocumentReading as Sf } from "@retainpdf/api/documents";
import { isReaderTransportError as Tf, createReaderTransportError as Ef, versionBeforeStudy as Mf, rememberBeforeStudy as xf } from "./contracts.js";
import { toast as Bo, Toaster as Rf } from "sonner";
import { BackIcon as Gc, BAR_ICON as Te, UpIcon as Pf, ITEM_ICON as Re, DownIcon as If, HistoryIcon as Nf, DoneIcon as Mr, LoadingIcon as Af, CloseIcon as Tt, SourceIcon as Zc, CompareIcon as Qc, TranslatedIcon as el, StudyIcon as _f, LiveIcon as Lf, ArrowDownIcon as $f, FinishedIcon as Cf, MoreIcon as tl, StickyIcon as nl, AskIcon as Ps, ImportantOnIcon as Vn, ImportantIcon as Fr, DeleteIcon as zr, EditIcon as Of, AnnotateIcon as Yn, AttachPageIcon as Df, CropIcon as Bf, VersionsIcon as Ff, CopyIcon as Is, HighlightIcon as zf, HtmlPageIcon as Hf, UndoIcon as rl, InkIcon as La, MarkdownIcon as Uf, QuizIcon as jf, PinnedIcon as Hr, PinIcon as ol, SearchIcon as sl, SMALL_ICON as Ur, CaretIcon as Fo, CARET_ICON as xr, CaretRightIcon as Wf, PrevIcon as Ns, NextIcon as al, ZoomOutIcon as il, PlusIcon as cl, BoardIcon as ll, PlayIcon as qf, TraceIcon as Kf, HelpIcon as ul, BookmarkedIcon as Xf, BookmarkIcon as Vf, SpreadIcon as Yf, BookIcon as Jf, DocDarkIcon as Gf, StackIcon as Zf, RedoIcon as Qf, LampIcon as eh, ClosedBookIcon as th } from "@retainpdf/icons";
import { Button as G, Textarea as Jn, IconButton as $t, Input as Gn, SegmentedControl as ao } from "@retainpdf/ui";
import { e as dl, m as nh, a as fl, c as rh } from "./markdown-math-B8jhIfTG.js";
import { createPortal as hn, flushSync as oh } from "react-dom";
import { recordsOf as sh, buildMaterial as ah, createIndexedDbStore as ih } from "@retainpdf/quiz";
const ch = (...e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.isMockMode) == null ? void 0 : n.call(t, ...e)) ?? !1;
}, lh = "", uh = Object.freeze({
  progress: "retainpdf-reader-progress"
}), As = (e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.resolveResourceUrl) == null ? void 0 : n.call(t, e)) ?? e;
}, PP = (...e) => {
  var n;
  return (((n = st()) == null ? void 0 : n.fetchProtected) ?? fetch)(...e);
}, IP = () => {
  var e, t;
  return ((t = (e = st()) == null ? void 0 : e.resolveKatexStylesheetUrl) == null ? void 0 : t.call(e)) ?? "";
}, yt = () => fn("defaultReaderDataPort"), $a = () => fn("defaultReaderPageConfigPort"), Ca = {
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
}, hl = {
  messageTargetOrigin: () => $a().messageTargetOrigin(),
  readerJobId: () => $a().readerJobId()
}, ml = () => {
  var e;
  return ((e = st()) == null ? void 0 : e.liveTranslation) ?? null;
}, cn = () => {
  var t;
  const e = st();
  return (e == null ? void 0 : e.pdf) ?? {
    fetchProtected: (e == null ? void 0 : e.fetchProtected) ?? ((t = e == null ? void 0 : e.defaultReaderDataPort) == null ? void 0 : t.fetchProtected) ?? fetch,
    resolvePdfjsVendorUrl: (n = "") => {
      var r;
      return ((r = e == null ? void 0 : e.resolvePdfjsVendorUrl) == null ? void 0 : r.call(e, n)) ?? "";
    }
  };
}, et = () => {
  const e = st();
  if (e != null && e.sessionData) return e.sessionData;
  const t = e == null ? void 0 : e.defaultReaderDataPort;
  if (!t) throw new Error("Reader adapter missing: defaultReaderDataPort (call setReaderAdapters)");
  return {
    loadReaderPayload: t.loadReaderPayload,
    // 旧宿主 / 测试替身可能没有这个方法：缺了就是 undefined，session 照旧一并加载。
    loadReaderOptionalArtifacts: t.loadReaderOptionalArtifacts,
    loadJobPayload: t.loadJobPayload,
    fetchDocumentByJobId: (...n) => fn("fetchDocumentByJobId")(...n),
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
}, dh = (...e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.resolveReaderAnchor) == null ? void 0 : n.call(t, ...e)) ?? null;
}, fh = () => {
  var e, t;
  return ((t = (e = st()) == null ? void 0 : e.resolveReaderDocumentId) == null ? void 0 : t.call(e)) ?? "";
}, hh = (...e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.resolveReaderJobId) == null ? void 0 : n.call(t, ...e)) ?? "";
}, mh = (...e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.resolveReaderDownloadName) == null ? void 0 : n.call(t, ...e)) ?? ff(...e);
}, ph = (...e) => {
  var t, n;
  return ((n = (t = st()) == null ? void 0 : t.resolveReaderDownloadUrls) == null ? void 0 : n.call(t, ...e)) ?? hf(...e);
}, gh = (...e) => fn("downloadProtectedResource")(...e), yh = (...e) => fn("failDownloadToast")(...e), NP = (e, t) => fn("resolveMarkdownAssetUrl")(e, t), Oa = "/api/v1", pl = 2 * 1024 * 1024, bh = [500, 2e3];
function gl(e, { onFailure: t, retryDelays: n = bh } = {}) {
  const r = new On.PDFDataRangeTransport(e.length, null), o = /* @__PURE__ */ new Map();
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
let Da = !1;
function yl() {
  if (Da)
    return;
  const e = cn().resolvePdfjsVendorUrl("build/pdf.worker.mjs");
  e && (On.GlobalWorkerOptions.workerSrc = e, Da = !0);
}
const wh = 48 * 1024 * 1024;
function vh(e) {
  return e ? "ranged" in e ? e : { data: e.data.slice() } : null;
}
const kh = 2, ot = /* @__PURE__ */ new Map();
function zo(e, t) {
  ot.delete(e), ot.set(e, t);
}
function Ba(e) {
  if (ot.size < kh) return;
  const t = ot.keys().next().value;
  t && ot.delete(t);
}
async function Sh(e) {
  var t, n;
  if (typeof e.json != "function") return "";
  try {
    const r = await e.json(), o = (n = (t = r == null ? void 0 : r.error) == null ? void 0 : t.details) == null ? void 0 : n.reason;
    return typeof o == "string" ? o.trim() : "";
  } catch {
    return "";
  }
}
async function _s(e, t = cn().fetchProtected, n = {}) {
  var u, d, f, m, S, y, p, b, v;
  const r = `${e || ""}`.trim();
  if (!r)
    return null;
  if (ot.has(r)) {
    const w = ot.get(r);
    return zo(r, w), w;
  }
  const o = new AbortController(), s = () => o.abort();
  (u = n.signal) != null && u.aborted && o.abort(), (f = (d = n.signal) == null ? void 0 : d.addEventListener) == null || f.call(d, "abort", s, { once: !0 });
  let a;
  try {
    a = await t(r, { signal: o.signal });
  } finally {
    (S = (m = n.signal) == null ? void 0 : m.removeEventListener) == null || S.call(m, "abort", s);
  }
  if (!a.ok) {
    const w = new Error(`读取 PDF 失败 (${a.status})`);
    w.status = a.status;
    const g = await Sh(a);
    throw g && (w.reason = g), w;
  }
  const i = Th(r, a, t);
  if (i) {
    o.abort();
    const w = { ranged: i };
    return Ba(), ot.set(r, w), w;
  }
  (p = (y = n.signal) == null ? void 0 : y.addEventListener) == null || p.call(y, "abort", s, { once: !0 });
  let c;
  try {
    c = await a.arrayBuffer();
  } finally {
    (v = (b = n.signal) == null ? void 0 : b.removeEventListener) == null || v.call(b, "abort", s);
  }
  const l = { data: new Uint8Array(c) };
  return ot.has(r) ? zo(r, l) : (Ba(), ot.set(r, l)), l;
}
function Th(e, t, n) {
  const r = t.headers;
  if (!r || typeof r.get != "function") return null;
  const o = Number(r.get("content-length") || 0), s = `${r.get("accept-ranges") || ""}`.toLowerCase().includes("bytes"), a = `${r.get("content-encoding") || ""}`.trim();
  return !s || a || !Number.isFinite(o) || o < wh ? null : {
    url: e,
    length: o,
    async fetchRange(i, c) {
      const l = await n(e, { headers: { Range: `bytes=${i}-${c - 1}` } });
      if (l.status !== 206) throw new Error(`读取 PDF 片段失败 (${l.status})`);
      return new Uint8Array(await l.arrayBuffer());
    }
  };
}
const Eh = { file: null, loading: !1, error: "" }, Mh = { file: null, loading: !0, error: "" };
function xh(e = "", t = null) {
  const n = `${e || ""}`.trim(), [r, o] = A(null);
  if (O(() => {
    if (t || !n) return;
    const a = ot.get(n);
    if (a) {
      zo(n, a);
      return;
    }
    const i = new AbortController();
    return _s(n, void 0, { signal: i.signal }).then((c) => {
      i.signal.aborted || o({ url: n, file: c, loading: !1, error: "" });
    }).catch((c) => {
      i.signal.aborted || o({ url: n, file: null, loading: !1, error: (c == null ? void 0 : c.message) || String(c) });
    }), () => i.abort();
  }, [n, t]), t) return { file: t, loading: !1, error: "" };
  if (!n) return Eh;
  if ((r == null ? void 0 : r.url) === n) return r;
  const s = ot.get(n);
  return s ? { file: s, loading: !1, error: "" } : Mh;
}
async function bl(e, t) {
  yl();
  const n = await _s(As(e), void 0, { signal: t });
  if (!n || t != null && t.aborted) return null;
  const r = cn(), o = {
    cMapUrl: r.resolvePdfjsVendorUrl("cmaps/"),
    cMapPacked: !0,
    standardFontDataUrl: r.resolvePdfjsVendorUrl("standard_fonts/"),
    rangeChunkSize: pl,
    disableAutoFetch: !0
  };
  if (!("ranged" in n)) return await On.getDocument({ ...o, data: n.data }).promise;
  let s = () => {
  };
  const a = new Promise((c, l) => s = l);
  a.catch(() => {
  });
  const i = On.getDocument({ ...o, range: gl(n.ranged, { onFailure: (c) => s(c) }) });
  try {
    return await Promise.race([i.promise, a]);
  } catch (c) {
    throw i.destroy().catch(() => {
    }), c;
  }
}
function Rh() {
  const e = () => {
    var r;
    return gf(
      ((r = globalThis.location) == null ? void 0 : r.search) || ""
    );
  }, [t, n] = A(e);
  return O(() => {
    var i, c, l, u;
    const r = () => n(e()), o = (c = (i = globalThis.history) == null ? void 0 : i.pushState) == null ? void 0 : c.bind(globalThis.history), s = (u = (l = globalThis.history) == null ? void 0 : l.replaceState) == null ? void 0 : u.bind(globalThis.history);
    let a = !1;
    if (o && s)
      try {
        const d = (f) => function(...m) {
          const S = f.apply(this, m);
          return r(), globalThis.dispatchEvent(new Event("pushstate")), globalThis.dispatchEvent(new Event("replacestate")), globalThis.dispatchEvent(new Event("locationchange")), S;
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
function Ph() {
  const e = Rh(), t = j(() => hh(hl), [e]), n = j(() => fh(), [e]), r = t || n ? `job:${t}|document:${n}` : `location:${e}`;
  return { locationKey: e, jobId: t, routeDocumentId: n, sessionIdentity: r };
}
function Ih(e) {
  const {
    routeDocumentId: t,
    jobId: n,
    sessionIdentity: r,
    sessionIdentityRef: o,
    documentIdRef: s,
    sessionJobIdRef: a,
    switchToSourceMode: i
  } = e, [c, l] = A({
    documentId: "",
    jobId: ""
  }), [u, d] = A({
    documentId: "",
    jobId: ""
  }), f = c.documentId === t ? c.jobId : "", m = u.documentId === t ? u.jobId : "", S = n || f, [y, p] = A({
    jobId: "",
    documentId: ""
  }), b = y.jobId === S ? y.documentId : "", v = t || b, w = !!t && !S, [g, k] = A(null), M = (g == null ? void 0 : g.sessionIdentity) === r && g.documentId === v ? g : null, T = w || !!M, N = L((R) => {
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
    k({
      documentId: E,
      revision: x,
      sessionIdentity: o.current
    }), i();
  }, []);
  O(() => {
    k((R) => R && R.sessionIdentity !== r ? null : R);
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
        k({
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
    sessionJobId: S,
    resolvedJobDocument: y,
    setResolvedJobDocument: p,
    jobDocumentId: b,
    documentId: v,
    sourceOnly: w,
    committedDocumentSource: g,
    setCommittedDocumentSource: k,
    activeCommittedDocumentSource: M,
    sourceViewOnly: T,
    refreshCommittedDocument: N,
    applyIdentityEvent: P
  };
}
function Fa(e) {
  return `${(e == null ? void 0 : e.status) || ""}`.trim().toLowerCase();
}
function Nh(e) {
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
function za(e, t) {
  return As(Do(e, t));
}
function wl(e, t = "") {
  const n = `${e || ""}`.trim(), r = `${t || ""}`.trim();
  return !!(!n || r && (n === r || n === `${r}.pdf`) || /^\d{8,14}-[0-9a-f]{4,}$/i.test(n));
}
function Ah(e, t) {
  const n = e == null ? void 0 : e.book_summary, r = [
    e == null ? void 0 : e.title,
    e == null ? void 0 : e.display_name,
    n == null ? void 0 : n.title,
    e == null ? void 0 : e.source_file_name,
    n == null ? void 0 : n.source_file_name
  ];
  for (const o of r) {
    const s = `${o || ""}`.trim();
    if (s && !wl(s, t))
      return s.replace(/\.pdf$/i, "");
  }
  return "";
}
function Ho({
  percent: e,
  text: t,
  stage: n
}) {
  var r;
  try {
    (r = window.parent) == null || r.postMessage(
      {
        type: uh.progress,
        stage: n,
        percent: e,
        text: t
      },
      hl.messageTargetOrigin()
    );
  } catch {
  }
}
function Rr(e, t, n, r = "progress") {
  e({
    loading: !0,
    percent: t,
    text: n,
    stage: r,
    failed: !1
  }), Ho({ percent: t, text: n, stage: r });
}
function _h(e) {
  const {
    sessionJobId: t,
    sessionIdentity: n,
    sessionIdentityRef: r,
    sessionJobIdRef: o,
    sessionEpochRef: s,
    closingRef: a
  } = e, [i, c] = A(null), [l, u] = A(null), [d, f] = A(""), [m, S] = A(0), y = d === n ? i : null, p = d === n ? l : null, b = Fa(y), v = Dn(b), w = L(() => {
    S((P) => P + 1);
  }, []), g = L((P) => {
    c(P.jobPayload), u(P.manifestPayload), f(P.sessionIdentity);
  }, []), k = L((P) => {
    c(null), u(null), f(P);
  }, []), M = I(""), T = I(""), N = L(async () => {
    const P = o.current;
    if (!P || M.current === P) return;
    const R = et().loadJobPayload;
    if (typeof R != "function") return;
    const E = s.current.value;
    M.current = P;
    try {
      const x = await R(P);
      if (a.current || s.current.value !== E || o.current !== P || !x || typeof x != "object")
        return;
      const _ = Fa(x);
      c(x), f(r.current), !Dn(_) && T.current === P && (T.current = ""), _ === "succeeded" && T.current !== P && (T.current = P, S((D) => D + 1));
    } catch {
    } finally {
      M.current === P && (M.current = "");
    }
  }, []);
  return O(() => {
    T.current = "";
  }, [n]), O(() => {
    if (!t || v || !y) return;
    const P = window.setInterval(() => {
      document.visibilityState !== "hidden" && N();
    }, 1e3);
    return () => window.clearInterval(P);
  }, [v, N, y, t]), {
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
    jobRefreshRevision: m,
    refreshJobArtifacts: w,
    refreshJobStatus: N,
    publishPayload: g,
    clearPayload: k
  };
}
function Uo(e) {
  document.body.classList.remove(
    "reader-mode-source",
    "reader-mode-translated",
    "reader-mode-compare"
  ), document.body.classList.add(`reader-mode-${e}`);
}
function Lh(e, t) {
  e(t), Uo(t);
}
function $h(e) {
  const [t, n] = A(e ? "source" : "compare"), r = L((s) => {
    e && s !== "source" || (n(s), Uo(s));
  }, [e]), o = L((s) => {
    Lh(n, s);
  }, []);
  return O(() => (e && document.documentElement.classList.add("reader-source-only"), Uo(t), () => {
    document.documentElement.classList.remove("reader-source-only");
  }), [e, t]), { mode: t, setMode: r, setModeState: n, switchSessionMode: o };
}
function Ha(e) {
  return typeof e == "string" ? e.trim() : `${e ?? ""}`.trim();
}
function Ch(e) {
  const t = (e == null ? void 0 : e.data) ?? e, n = t && typeof t == "object" ? t : {};
  return {
    activeJobId: Ha(n.active_job_id),
    activeVersionId: Ha(n.active_version_id)
  };
}
function Oh(e) {
  const { link: t, rejectedDocumentJobId: n, hasCommittedSource: r } = e, o = t.activeJobId && t.activeJobId !== n && !t.activeJobId.startsWith("doc:") ? t.activeJobId : "";
  return o ? { kind: "follow-active-job", jobId: o, activeVersionId: t.activeVersionId } : t.activeVersionId && !r ? { kind: "open-committed-source", documentId: "", revision: t.activeVersionId } : { kind: "open-source-url" };
}
function Dh(e) {
  const {
    payloadDocumentId: t,
    linkedActiveJobId: n,
    linkedActiveVersionId: r,
    sessionJobId: o,
    hasCommittedSource: s
  } = e;
  return t && r && n === o && !s ? { kind: "restore-committed-source", documentId: t, revision: r } : { kind: "open-job-artifacts" };
}
function Bh(e) {
  return e.status === 404 && e.reason !== "not_ready" && !e.jobId && !!e.routeDocumentId && !!e.documentJobId && e.sessionJobId === e.documentJobId;
}
const Fh = /^merged-([0-9a-f]{64})-[0-9a-f]+$/;
function zh(e) {
  var t;
  return e.status !== 404 || e.reason !== "merged_reading_expired" ? "" : ((t = Fh.exec(`${e.sessionJobId || ""}`.trim())) == null ? void 0 : t[1]) || "";
}
function Hh(e) {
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
async function jo(e) {
  const { url: t, label: n, percentStart: r, percentEnd: o, fence: s, setBoot: a } = e;
  if (!t || s.isInactive())
    return null;
  Rr(a, r, n, "download");
  const i = await _s(t, cn().fetchProtected, {
    signal: s.signal
  });
  return s.isInactive() ? null : (Rr(a, o, n, "download"), i);
}
async function Uh(e) {
  const { sourceFinal: t, fence: n, setBoot: r } = e;
  Rr(r, 25, "正在下载 PDF…", "download");
  const o = [];
  let s = null, a = null;
  t && o.push(
    jo({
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
    jo({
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
function jh(e, t, n) {
  const r = new URL(e);
  return n ? r.searchParams.set("job_id", n) : (r.searchParams.delete("job_id"), r.searchParams.set("document_id", t)), r.toString();
}
async function Wh({
  apiPrefix: e,
  documentId: t,
  expiredJobId: n,
  fetchReading: r = Sf,
  location: o = globalThis.location
}) {
  let s;
  try {
    const a = await r(e, t);
    s = `${(a == null ? void 0 : a.job_id) || ""}`.trim() || null;
  } catch {
    return !1;
  }
  return s === n || !o ? !1 : (o.replace(jh(o.href, t, s)), !0);
}
function qh(e, t, n) {
  return {
    y: t - (e.h - e.d) * n,
    width: Math.max(0.01, e.w * n),
    height: Math.max(0.01, e.h * n)
  };
}
const Fe = (e) => {
  const t = Number(e);
  return Number.isFinite(t) ? t : 0;
}, Ls = (e) => {
  const t = Array.isArray(e) ? e : [];
  return [Fe(t[0]), Fe(t[1]), Fe(t[2])];
};
function yn([e, t, n]) {
  const r = Math.max(e, t, n) > 1 ? 1 : 255, o = (s) => Math.round(Math.min(255, Math.max(0, s * r)));
  return `rgb(${o(e)}, ${o(t)}, ${o(n)})`;
}
function vl(e) {
  const t = e && typeof e == "object" ? e : null;
  if (!t) return null;
  const n = Math.floor(Fe(t.index));
  if (n < 0 || !(Fe(t.width) > 0) || !(Fe(t.height) > 0)) return null;
  const r = (Array.isArray(t.covers) ? t.covers : []).flatMap((i) => {
    const c = i, l = Array.isArray(c.rect) ? c.rect.map(Fe) : [];
    return l.length === 4 && l[2] > l[0] && l[3] > l[1] ? [{ block: `${c.block || ""}`, rect: l, fill: Ls(c.fill) }] : [];
  }), o = Ua(t.blocks), s = io(t.erase), a = (Array.isArray(t.tables) ? t.tables : []).flatMap((i) => {
    const c = i, l = `${c.id || ""}`;
    return l ? [{ id: l, cover: io([c.cover])[0] ?? null, rules: io(c.rules), blocks: Ua(c.blocks) }] : [];
  });
  return { index: n, width: Fe(t.width), height: Fe(t.height), covers: r, blocks: o, erase: s, tables: a };
}
function io(e) {
  return (Array.isArray(e) ? e : []).flatMap((t) => {
    const n = t && typeof t == "object" ? t : null, r = Array.isArray(n == null ? void 0 : n.rect) ? n.rect.map(Fe) : [];
    return r.length === 4 && r[2] > r[0] && r[3] > r[1] ? [{ rect: r, fill: Ls(n.fill) }] : [];
  });
}
function Ua(e) {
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
    return [{ id: `${n.id || ""}`, fontSize: r, weight: n.weight === "bold" ? "bold" : "regular", color: Ls(n.color), lines: o }];
  });
}
function Kh(e, t = []) {
  const n = e && typeof e == "object" ? e : null;
  if (!n || !`${n.schema || ""}`.startsWith("rpr_layout_")) return null;
  const r = /* @__PURE__ */ new Map();
  for (const o of Array.isArray(n.pages) ? n.pages : []) {
    const s = vl(o);
    s && r.set(s.index + 1, s);
  }
  return { schema: `${n.schema}`, pages: r, fonts: t };
}
async function Xh(e, t = fetch) {
  var a;
  const n = new URL(e, (a = globalThis.location) == null ? void 0 : a.href), r = await (await t(n.href)).json(), o = (r.fonts || []).flatMap((i) => i.family && i.url ? [{ family: i.family, weight: Fe(i.weight) || 400, url: new URL(i.url, n).href }] : []), s = await (await t(new URL(r.layout || "layout.json", n).href)).json();
  return Kh(s, o);
}
const Vh = /* @__PURE__ */ new Set(["no_translated_pdf", "not_engine_route", "unsupported_render", "merged_reading", "not_kept", "backfill_queued", "job_active"]), Yh = /* @__PURE__ */ new Set(["backfill_queued", "job_active"]);
function Jh(e) {
  const t = `${e || ""}`.trim();
  return Vh.has(t) ? t : "not_kept";
}
const ja = (e) => {
  const t = e && typeof e == "object" ? e : null;
  return (t && t.data && typeof t.data == "object" ? t.data : null) ?? t;
}, Gh = (e) => `RPR ${e}`;
async function Wo(e, { apiPrefix: t = "/api/v1", fetcher: n }) {
  const r = `${t.replace(/\/$/, "")}/jobs/${encodeURIComponent(e)}/reader/layout`, o = await n(r);
  if (!o.ok) throw new Error(`版面清单 HTTP ${o.status}`);
  const s = ja(await o.json()) ?? {}, a = s.generate && typeof s.generate == "object" ? s.generate : null, i = a && a.url ? { method: `${a.method || "POST"}`, url: `${a.url}`, body: a.body ?? null } : null;
  if (!s.available) return { available: !1, reason: Jh(s.reason), generate: i, source: null };
  const c = /* @__PURE__ */ new Map();
  for (const b of Array.isArray(s.pages) ? s.pages : []) {
    const v = b, w = Math.floor(Fe(v.index));
    w >= 0 && c.set(w + 1, `${v.url || `${r}/pages/${w}`}`);
  }
  const l = (Array.isArray(s.fonts) ? s.fonts : []).flatMap((b) => {
    const v = b;
    return v.family && v.url ? [{ key: `${v.key || ""}` || void 0, family: Gh(`${v.family}`), weight: Fe(v.weight) || 400, url: `${v.url}` }] : [];
  }), u = new Set((Array.isArray(s.features) ? s.features : []).map((b) => `${b}`)), d = !u.has("erase") && s.background && typeof s.background == "object" ? s.background : null, f = Array.isArray(d == null ? void 0 : d.pages) ? d.pages.map((b) => Math.floor(Fe(b))) : [], m = d != null && d.url ? {
    url: `${d.url}`,
    pageFor(b) {
      const v = f.indexOf(b - 1);
      return v >= 0 ? v + 1 : null;
    }
  } : null, S = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Map(), p = {
    schema: `${s.schema || "rpr_layout_v1"}`,
    features: u,
    pages: new Set(c.keys()),
    fonts: l,
    background: m,
    loadPage(b) {
      const v = c.get(b);
      if (!v) return Promise.resolve(null);
      let w = S.get(b);
      return w || (w = n(v).then(async (g) => g.ok ? vl(ja(await g.json())) : null).catch(() => null), S.set(b, w)), w;
    },
    loadMath(b) {
      let v = y.get(b);
      return v || (v = n(`${r}/${b.replace(/^\/+/, "")}`).then(async (w) => w.ok ? w.text() : null).catch(() => null), y.set(b, v)), v;
    },
    async loadFont(b) {
      const v = await n(b.url);
      if (!v.ok) throw new Error(`字体 HTTP ${v.status}`);
      return v.arrayBuffer();
    }
  };
  return { available: !0, reason: null, generate: i, source: p };
}
function Zh(e, t = fetch) {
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
function kl(e) {
  return [...[...new Set(e.map((n) => n.family))].map((n) => `"${n.replace(/"/g, "")}"`), "serif"].join(", ");
}
const Wa = /* @__PURE__ */ new Set();
async function Qh(e, t) {
  const n = `${e.family}|${e.weight}|${e.url}`;
  if (Wa.has(n)) return !0;
  for (let r = 0; r < 2; r += 1)
    try {
      const o = new FontFace(e.family, await t(e), { weight: `${e.weight}` });
      return document.fonts.add(await o.load()), Wa.add(n), !0;
    } catch (o) {
      r === 1 && console.warn("[render-layout] 字体没装上：", e.family, e.url, o);
    }
  return !1;
}
async function Sl(e, t) {
  var o;
  if (typeof FontFace > "u" || typeof document > "u" || !document.fonts) return !1;
  const n = (o = e[0]) == null ? void 0 : o.family, r = await Promise.all(e.map(async (s) => ({ font: s, ok: await Qh(s, t) })));
  return !!n && r.every(({ font: s, ok: a }) => a || s.family !== n);
}
function em() {
  var e;
  try {
    return new URLSearchParams(((e = globalThis.location) == null ? void 0 : e.search) || "").get("render_layout") || "";
  } catch {
    return "";
  }
}
const tm = 5e3, nm = 360;
function Tl() {
  try {
    const e = Ca.fetchProtected;
    return {
      apiPrefix: Ca.apiPrefix,
      fetchProtected: ((t, n) => e(typeof t == "string" ? As(t) : t, n))
    };
  } catch {
    return null;
  }
}
function rm(e, t) {
  const [n, r] = A({ status: "idle" }), [o, s] = A(0), a = I(em()).current, i = I(Tl()).current;
  O(() => {
    if (!a && (!t || !e || !i)) return;
    let u = !0;
    return r((d) => d.status === "generating" ? d : { status: "loading" }), (async () => {
      let d = null;
      if (a) {
        const S = await Xh(a);
        d = S ? Zh(S) : null;
      } else {
        const S = await Wo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected });
        if (!S.source) {
          if (u) {
            const y = Yh.has(S.reason || "");
            r((p) => p.status === "generating" || y ? { status: "generating" } : { status: "unavailable", reason: S.reason || "not_kept", generate: S.generate });
          }
          return;
        }
        d = S.source;
      }
      if (!d) {
        u && r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      const f = d, m = await Sl(f.fonts, (S) => f.loadFont(S));
      if (u) {
        if (!m) {
          console.warn("[render-layout] 版面的字体没有或没装全，HTML 页退回按 OCR 的框塞字"), r({ status: "unavailable", reason: "no_fonts", generate: null });
          return;
        }
        r({ status: "ready", source: f, fontFamily: kl(f.fonts) });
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
      if (u += 1, u > nm) {
        clearInterval(d), r({ status: "unavailable", reason: "failed", generate: null });
        return;
      }
      Wo(e, { apiPrefix: i.apiPrefix || "/api/v1", fetcher: i.fetchProtected }).then((f) => {
        f.available && (clearInterval(d), r({ status: "loading" }), s((m) => m + 1));
      }).catch(() => {
      });
    }, tm);
    return () => clearInterval(d);
  }, [n.status, e, i]), { ...n, generateNow: l };
}
const om = 3e3, sm = ["erase", "tables"];
function am(e = ((t) => (t = globalThis.location) == null ? void 0 : t.search)() || "") {
  try {
    return new URLSearchParams(e).get("translated") === "pdf";
  } catch {
    return !1;
  }
}
function im(e) {
  return !!(e && e.fonts.length && sm.every((t) => e.features.has(t)));
}
async function cm(e, { signal: t, waitMs: n = om } = {}) {
  const r = Tl();
  if (!e || !r || am()) return null;
  const o = (async () => {
    const c = (await Wo(e, { apiPrefix: r.apiPrefix || "/api/v1", fetcher: r.fetchProtected })).source;
    return !im(c) || t != null && t.aborted ? null : await Sl(c.fonts, (u) => c.loadFont(u)) ? { source: c, fontFamily: kl(c.fonts) } : null;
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
const nr = {
  regions: null,
  metadata: null
};
function lm(e) {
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
    jobRefreshRevision: S,
    sessionEpochRef: y,
    closingRef: p,
    activeLoadAbortRef: b
  } = e, [v, w] = A(""), [g, k] = A(""), [M, T] = A(null), [N, P] = A(null), [R, E] = A(null), [x, _] = A(!1), [D, C] = A(""), [H, K] = A([]), [Y, ne] = A(!1), [ee, Z] = A(() => ({
    source: null,
    translated: null
  })), [he, pe] = A(
    nr
  ), [ke, fe] = A({
    loading: !0,
    percent: 4,
    text: gt.boot,
    stage: "progress",
    failed: !1
  });
  return O(() => {
    const ue = new AbortController(), $e = y.current.value, oe = Hh({
      sessionEpochRef: y,
      closingRef: p,
      abort: ue,
      sessionEpoch: $e
    });
    b.current = ue;
    const de = et();
    if (p.current)
      return ue.abort(), () => {
        b.current === ue && (b.current = null);
      };
    let we = !1;
    function W(V, ce) {
      oe.markFailed(), ne(!0), fe({
        loading: !1,
        percent: 100,
        text: V,
        stage: "failed",
        failed: !0
      }), Ho({ percent: 100, text: ce, stage: "failed" });
    }
    function Q() {
      _(!0), we || ne(!0), fe({
        loading: !1,
        percent: 100,
        text: gt.ready,
        stage: "ready",
        failed: !1
      }), Ho({ percent: 100, text: gt.ready, stage: "ready" });
    }
    function re() {
      return l != null && l.documentId ? za(
        l.documentId,
        l.revision
      ) : ch() ? lh : de.resolveResourceUrl(Do(r));
    }
    async function ye() {
      var se;
      let V = { activeJobId: "", activeVersionId: "" };
      try {
        const le = await ((se = de.fetchDocument) == null ? void 0 : se.call(de, r));
        le && (V = Ch(le));
      } catch {
      }
      const ce = Oh({
        link: V,
        rejectedDocumentJobId: s,
        hasCommittedSource: !!l
      });
      if (ce.kind === "follow-active-job") {
        if (oe.isInactive()) return;
        u({
          type: "resolved-document-job",
          documentId: r,
          jobId: ce.jobId
        }), ce.activeVersionId ? (l || u({
          type: "committed-source",
          documentId: r,
          revision: ce.activeVersionId,
          sessionIdentity: c
        }), m("source")) : m("compare");
        return;
      }
      if (ce.kind === "open-committed-source") {
        if (oe.isInactive()) return;
        u({
          type: "committed-source",
          documentId: r,
          revision: ce.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const q = re();
      if (oe.isInactive()) return;
      w(q), k(""), C(""), f(c);
      const J = await jo({
        url: q,
        label: "正在下载原文 PDF…",
        percentStart: 30,
        percentEnd: 85,
        fence: oe,
        setBoot: fe
      });
      if (!oe.isInactive()) {
        if (!J) {
          W("源文件不可用：该文档没有可读取的源 PDF。", "源文件下载失败");
          return;
        }
        T(J), Q();
      }
    }
    async function F() {
      var Je;
      const V = !l, ce = !!(V && de.loadSessionSnapshot && de.loadReaderOptionalArtifacts), q = ce ? de.loadReaderOptionalArtifacts(t) : null, J = await ((Je = de.loadSessionSnapshot) == null ? void 0 : Je.call(de, {
        jobId: t,
        documentId: r,
        routeDocumentId: r,
        committedSource: l,
        includeOptionalArtifacts: V && !ce
      })), se = J ? {
        jobPayload: J.sourcePayload,
        manifestPayload: J.manifestPayload,
        readerMetadata: J.readerMetadata,
        regionsPayload: J.regions,
        readerErrors: J.readerErrors
      } : await de.loadReaderPayload(t, {
        includeOptionalArtifacts: V
      });
      if (oe.isInactive()) return;
      let le = null;
      if (n && !r)
        if (J && J.linkedDocument !== void 0)
          le = J.linkedDocument;
        else {
          try {
            le = await de.fetchDocumentByJobId(Oa, t);
          } catch {
          }
          if (oe.isInactive()) return;
        }
      const ve = Nh(se.jobPayload) || `${(le == null ? void 0 : le.document_id) || ""}`.trim();
      ve && !r && u({
        type: "resolved-job-document",
        jobId: t,
        documentId: ve
      });
      const Ee = Dh({
        payloadDocumentId: ve,
        linkedActiveJobId: `${(le == null ? void 0 : le.active_job_id) || ""}`.trim(),
        linkedActiveVersionId: `${(le == null ? void 0 : le.active_version_id) || ""}`.trim(),
        sessionJobId: t,
        hasCommittedSource: !!l
      });
      if (Ee.kind === "restore-committed-source") {
        if (oe.isInactive()) return;
        u({
          type: "committed-source",
          documentId: Ee.documentId,
          revision: Ee.revision,
          sessionIdentity: c
        }), m("source");
        return;
      }
      const Ae = de.resolveReaderSourcePdf(se.manifestPayload), X = de.resolveReaderTranslatedPdfUrl(se.jobPayload, se.manifestPayload), ae = typeof Ae == "string" ? Ae : de.resolveReaderArtifactUrl(Ae), be = r || ve, Me = l != null && l.documentId ? za(
        l.documentId,
        l.revision
      ) : ae || (be ? de.resolveResourceUrl(Do(be)) : ""), Se = l ? "" : X || "";
      w(Me || ""), k(Se), C(Ah(se.jobPayload, t)), d({
        jobPayload: se.jobPayload || null,
        manifestPayload: se.manifestPayload || null,
        sessionIdentity: c
      });
      let Be = null;
      const Pe = () => (Be = Se ? cm(t, { signal: oe.signal }) : Promise.resolve(null), Uh({
        sourceFinal: Me || "",
        translatedFinal: Be.then((Ge) => Ge ? "" : Se),
        fence: oe,
        setBoot: fe
      })), qe = !!(Me || Se), Ue = q && qe ? Pe() : null;
      Ue == null || Ue.catch(() => {
      });
      const it = (Ge) => {
        oe.isInactive() || (K(l ? [] : Yc(Ge.regionsPayload)), Z(l ? { source: null, translated: null } : bf(Ge.readerMetadata)), pe(l ? nr : Ge.readerErrors ?? nr), ne(!0));
      };
      if (q ? (we = !0, q.then(it)) : it(se), !qe) {
        W(gt.failed, gt.failed);
        return;
      }
      const Xe = await (Ue ?? Pe());
      if (Xe.status !== "inactive") {
        if (Xe.status === "incomplete") {
          W("PDF 下载失败，请重试", "PDF 下载失败");
          return;
        }
        T(Xe.sourceBytes), P(Xe.translatedBytes), E(await Be ?? null), Q();
      }
    }
    async function B() {
      _(!1), T(null), P(null), E(null), K([]), ne(!1), Z({ source: null, translated: null }), pe(nr), Rr(fe, 8, gt.metadata, "metadata");
      try {
        if (a) {
          await ye();
          return;
        }
        if (!t) {
          W(gt.failed, gt.failed);
          return;
        }
        await F();
      } catch (V) {
        if (oe.isClosedOrStale() || (V == null ? void 0 : V.name) === "AbortError") return;
        oe.markFailed();
        const ce = Number(V == null ? void 0 : V.status), q = `${(V == null ? void 0 : V.reason) || ""}`, J = zh({ status: ce, reason: q, sessionJobId: t });
        if (J && (await Wh({
          apiPrefix: Oa,
          documentId: J,
          expiredJobId: t
        }) || oe.isClosedOrStale()))
          return;
        if (Bh({
          status: ce,
          reason: q,
          jobId: n,
          routeDocumentId: r,
          documentJobId: o,
          sessionJobId: t
        })) {
          u({ type: "missing-document-job", documentId: r, jobId: t }), u({ type: "cleared-resolved-document-job" }), m("source");
          return;
        }
        const se = V instanceof Error ? V.message : gt.failed;
        W(se, se);
      }
    }
    return B(), () => {
      ue.abort(), b.current === ue && (b.current = null);
    };
  }, [t, r, o, s, a, i, l, S, n, c, u, d, f, m]), {
    sourceUrl: v,
    translatedUrl: g,
    sourceFile: M,
    translatedFile: N,
    translatedLayout: R,
    assetsReady: x,
    title: D,
    regions: H,
    regionsSettled: Y,
    readerMetadata: ee,
    readerErrors: he,
    boot: ke
  };
}
function um() {
  const e = I(!1), t = I(null), { locationKey: n, jobId: r, routeDocumentId: o, sessionIdentity: s } = Ph(), a = I({ identity: "", value: 0 });
  a.current.identity !== s && (a.current = {
    identity: s,
    value: a.current.value + 1
  }, e.current = !1);
  const i = I(s), c = I(""), l = I(""), u = I(() => {
  }), d = L(() => u.current(), []), f = Ih({
    routeDocumentId: o,
    jobId: r,
    sessionIdentity: s,
    sessionIdentityRef: i,
    documentIdRef: c,
    sessionJobIdRef: l,
    switchToSourceMode: d
  }), {
    sessionJobId: m,
    documentId: S,
    sourceOnly: y,
    sourceViewOnly: p
  } = f, { mode: b, setMode: v, switchSessionMode: w } = $h(p);
  u.current = () => {
    w("source");
  }, i.current = s, c.current = S, l.current = m;
  const g = _h({
    sessionJobId: m,
    sessionIdentity: s,
    sessionIdentityRef: i,
    sessionJobIdRef: l,
    sessionEpochRef: a,
    closingRef: e
  }), {
    scopedJobPayload: k,
    scopedManifestPayload: M,
    jobStatus: T,
    jobTerminal: N,
    jobRefreshRevision: P,
    refreshJobArtifacts: R,
    refreshJobStatus: E
  } = g, x = lm({
    sessionJobId: m,
    jobId: r,
    routeDocumentId: o,
    documentJobId: f.documentJobId,
    rejectedDocumentJobId: f.rejectedDocumentJobId,
    sourceOnly: y,
    locationKey: n,
    sessionIdentity: s,
    committedSource: f.activeCommittedDocumentSource,
    applyIdentityEvent: f.applyIdentityEvent,
    publishPayload: g.publishPayload,
    clearPayload: g.clearPayload,
    switchSessionMode: w,
    jobRefreshRevision: P,
    sessionEpochRef: a,
    closingRef: e,
    activeLoadAbortRef: t
  }), _ = L(() => {
    var C;
    e.current = !0, (C = t.current) == null || C.abort();
  }, []), D = j(
    () => ({
      fetchProtected: et().fetchProtected,
      jobId: m,
      jobPayload: k,
      manifestPayload: M,
      sourceUrl: x.sourceUrl,
      translatedUrl: x.translatedUrl,
      sourceOnly: p
    }),
    [m, k, M, x.sourceUrl, x.translatedUrl, p]
  );
  return {
    jobId: m,
    jobStatus: T,
    workflow: `${(k == null ? void 0 : k.workflow) || ""}`.trim().toLowerCase(),
    jobTerminal: N,
    documentId: S,
    sessionIdentity: s,
    sourceOnly: y,
    mode: b,
    setMode: v,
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
const Pr = 300, dm = 282, fm = 560, hm = 248, mm = 16, pm = (e) => e - Pr >= fm;
function gm({ width: e, room: t, pages: n, compare: r = !1 }) {
  if (t <= 0) return { pad: 0, blank: 0 };
  const o = e + t, s = r ? 2 : 1, a = (t + n / 2 - o / (2 * s)) / (1 - 1 / (2 * s)), i = Math.round(Math.max(0, Math.min(t, o - (n + mm) * s, a)));
  return { pad: i, blank: Math.round(i + Math.max(0, (o - i) / s - n) / 2) };
}
const ym = 160, bm = 8, wm = 0;
function vm(e = !1) {
  const t = I(null), [n, r] = A(null), [o, s] = A(wm), a = L((l) => {
    t.current = l, r(l);
  }, []);
  O(() => {
    const l = n;
    if (!l || typeof ResizeObserver > "u")
      return;
    const u = (f) => {
      !Number.isFinite(f) || f < ym || s((m) => Math.abs(m - f) < bm ? m : f);
    }, d = new ResizeObserver((f) => {
      var m, S;
      u(((S = (m = f[0]) == null ? void 0 : m.contentRect) == null ? void 0 : S.width) ?? l.clientWidth);
    });
    return d.observe(l), u(l.clientWidth), () => d.disconnect();
  }, [n]);
  const i = pm(o), c = e && i ? Pr : 0;
  return {
    shellRef: t,
    shellEl: n,
    shellWidth: o - c,
    notesRoom: c,
    notesFit: i,
    bindShell: a
  };
}
function km(e) {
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
const co = { source: 0, translated: 0 };
function Sm(e, t) {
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
  const [d, f] = A(() => ({
    identity: l,
    pages: co
  })), [m, S] = A(() => ({ identity: l, tick: 0 })), y = d.identity === l ? d.pages : co, p = m.identity === l ? m.tick : 0, b = km({
    mode: n,
    sourceOnly: r,
    assetsReady: o,
    hasSource: !!i || !!s,
    hasTranslated: !!c || !!e.translatedHtml
  }), { primaryPane: v } = b, w = L((E, x) => {
    u.current === l && f((_) => {
      const D = _.identity === l ? _.pages : co;
      return D[x] === E && _.identity === l ? _ : {
        identity: l,
        pages: { ...D, [x]: E }
      };
    });
  }, [l]), g = I(null), k = L(() => {
    g.current && clearTimeout(g.current);
    const E = l;
    g.current = setTimeout(() => {
      g.current = null, u.current === E && S((x) => ({
        identity: E,
        tick: x.identity === E ? x.tick + 1 : 1
      }));
    }, 60);
  }, [l]);
  O(() => (g.current && (clearTimeout(g.current), g.current = null), f((E) => E.identity === l && E.pages.source === 0 && E.pages.translated === 0 ? E : { identity: l, pages: { source: 0, translated: 0 } }), S((E) => E.identity === l && E.tick === 0 ? E : { identity: l, tick: 0 }), () => {
    g.current && (clearTimeout(g.current), g.current = null);
  }), [l]);
  const M = j(
    () => Math.max(y.source, y.translated),
    [y]
  ), T = v === "translated" ? y.translated : y.source || y.translated, N = t == null ? void 0 : t.userZoom, P = t == null ? void 0 : t.shellWidth, R = `${l}-${p}-${N}-${n}-${y.source}-${y.translated}-${P}`;
  return {
    ...b,
    numPagesByPane: y,
    hudNumPages: M,
    primaryNumPages: T,
    metricsTick: p,
    onNumPages: w,
    onMetrics: k,
    rowSyncRevision: R
  };
}
const Ce = "data-reader-page", Le = "data-reader-pane", jr = "data-natural-height", El = "reader-react-root", $s = "reader-react-grid", Cs = "reader-react-scroll-shell", pt = "reader-react-pdf-pane", Ml = "reader-react-pdf-page", Ir = "reader-react-pdf-page-placeholder", Os = "reader-react-pdf-page-slot";
function Dt(e, t) {
  const n = e != null ? `[${Ce}="${e}"]` : `[${Ce}]`;
  return t ? `${n}[${Le}="${t}"]` : n;
}
function Zn() {
  return `.${Os}[${Ce}]`;
}
function Wr(e) {
  return Number(e.getAttribute(Ce));
}
const xl = 0.25, qr = 1, Tm = 0.05, At = 0.5, Em = 16, Mm = 8, Ds = Em + Mm, xm = 720;
function Bs() {
  const e = typeof window > "u" ? NaN : Number(window.innerWidth);
  return Number.isFinite(e) && e > 0 ? e : Number.POSITIVE_INFINITY;
}
function Fs(e) {
  return Number.isFinite(e) && e < xm;
}
const Rm = 964, Pm = 857, Im = 306;
function Rl({ basis: e, stage: t, room: n = t }) {
  if (!(e > 0) || !(t > 0) || !Number.isFinite(e)) return At;
  const r = Math.max(Pm, Math.min(Rm, t - Im)), o = Math.min(Math.max(r + Ds, e * At), n);
  return mt(o / e);
}
function Nm(e, t = Number.POSITIVE_INFINITY) {
  return e !== "source" && e !== "translated" ? At : Fs(t) ? qr : Rl({ basis: t, stage: t });
}
function mt(e) {
  return Number.isFinite(e) ? Math.min(qr, Math.max(xl, e)) : At;
}
function Nr(e, t) {
  const n = mt(Number(e) + t * Tm);
  return Math.round(n * 100) / 100;
}
function Am(e) {
  return Math.round(mt(e) * 100);
}
function Pl(e) {
  const n = (Number(e) || 0) - Ds;
  return Math.max(160, Math.floor(n));
}
function Il(e, t = At) {
  const n = mt(t);
  return Pl((Number(e) || 0) * n);
}
function _m(e, t) {
  if (!e || !Number.isFinite(t) || t <= 0 || Math.abs(t - 1) < 1e-3)
    return;
  const n = e.scrollLeft + e.clientWidth / 2, r = e.scrollTop + e.clientHeight / 2, o = Array.from(
    e.querySelectorAll(`[${Le}]`)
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
const Lm = 8;
function $m(e, t) {
  return !Number.isFinite(e) || e < 80 || Math.abs(e - t) < Lm ? "ignore" : !Number.isFinite(t) || t <= 0 ? "immediate" : "settle";
}
const zs = 200, Hs = [
  { key: "wove", label: "米白" },
  { key: "bright", label: "亮白" },
  { key: "antique", label: "仿古" },
  { key: "coated", label: "铜版" }
], qa = "wove";
function Cm(e) {
  var t;
  return (t = Hs.find(({ key: n }) => n === e)) == null ? void 0 : t.key;
}
const Om = 960;
function Dm(e) {
  return e === "off" || e === "cover" || e === "pairs" ? e : void 0;
}
function Bm(e, t, n) {
  return e === "off" || t || Number.isFinite(n) && n > 0 && n < Om ? "off" : e;
}
function Nl(e, t) {
  const n = Math.max(1, Math.floor(e));
  return t === "cover" ? n === 1 ? 0 : Math.floor(n / 2) : t === "pairs" ? Math.floor((n - 1) / 2) : n - 1;
}
function Fm(e, t) {
  const n = Math.max(0, Math.floor(e));
  return t === "cover" ? n === 0 ? 1 : 2 * n : t === "pairs" ? 2 * n + 1 : n + 1;
}
function Ka(e, t, n, r) {
  const o = Math.max(1, Math.floor(r) || 1), s = Fm(Nl(e, n) + t, n);
  return Math.min(o, Math.max(1, s));
}
const zm = [
  "markdown",
  "annotations",
  "whiteboard"
], Hm = zm;
function Al(e) {
  return Hm.includes(e);
}
const Um = "retainpdf:reader:view:v1:", Xa = /* @__PURE__ */ new Set([
  "source",
  "translated",
  "markdown",
  "ai"
]), jm = /* @__PURE__ */ new Set([
  "source",
  "compare",
  "translated"
]);
function _l() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function qo(e) {
  return `${e || ""}`.trim();
}
function Wm({
  documentId: e,
  jobId: t
}) {
  const n = qo(e);
  if (n) return `document:${n}`;
  const r = qo(t);
  return r ? `job:${r}` : "";
}
function Ll(e) {
  const t = qo(e);
  return t ? `${Um}${t}` : "";
}
function qm(e) {
  if (!e || typeof e != "object") return;
  const t = Math.floor(Number(e.page)), n = Number(e.fraction);
  if (!(!Number.isFinite(t) || t < 1 || !Number.isFinite(n)))
    return {
      page: t,
      fraction: Math.max(0, Math.min(1, n))
    };
}
function Km(e) {
  if (e === null) return null;
  if (!e || typeof e != "object") return;
  const t = `${e.left || ""}`, n = `${e.right || ""}`;
  if (!(!Xa.has(t) || !Xa.has(n) || t === n))
    return { left: t, right: n };
}
function Xm(e) {
  return e === null ? null : Al(e) ? e : void 0;
}
function Vm(e) {
  return jm.has(e) ? e : void 0;
}
const Ko = (e) => {
  const t = e == null ? Number.NaN : Number(e);
  return Number.isFinite(t) ? Math.max(0.25, Math.min(1, t)) : void 0;
};
function Va(e) {
  const t = Ko(e.zoom);
  return t === 0.5 ? void 0 : t;
}
function $l(e) {
  if (!e || typeof e != "object") return null;
  const t = e;
  if (t.schema !== "retainpdf_reader_view_v1") return null;
  const n = qm(t.anchor), r = Ko(t.pageZoom) ?? Va(t), o = Ko(t.pairZoom) ?? Va(t), s = Vm(t.mode), a = Dm(t.spread), i = Cm(t.bookPaper), c = Number(t.bookZoom), l = Km(t.splitLayout), u = Xm(t.assistantPanel);
  return {
    schema: "retainpdf_reader_view_v1",
    ...n ? { anchor: n } : {},
    ...r !== void 0 ? { pageZoom: r } : {},
    ...o !== void 0 ? { pairZoom: o } : {},
    ...s !== void 0 ? { mode: s } : {},
    ...a !== void 0 ? { spread: a } : {},
    ...t.book === !0 ? { book: !0 } : {},
    ...i ? { bookPaper: i } : {},
    ...c > 1 ? { bookZoom: Math.min(4, c) } : {},
    ...l !== void 0 ? { splitLayout: l } : {},
    ...u !== void 0 ? { assistantPanel: u } : {},
    updatedAt: Number.isFinite(Number(t.updatedAt)) ? Number(t.updatedAt) : 0
  };
}
function Ze(e, t = _l()) {
  const n = Ll(e);
  if (!n || !t) return null;
  try {
    const r = t.getItem(n);
    return r ? $l(JSON.parse(r)) : null;
  } catch {
    return null;
  }
}
function Pt(e, t, n = _l()) {
  const r = Ll(e);
  if (!r || !n) return null;
  const o = Ze(e, n), s = $l({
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
function Ya(e) {
  const t = Ze(e);
  return { page: (t == null ? void 0 : t.pageZoom) ?? null, pair: (t == null ? void 0 : t.pairZoom) ?? null };
}
function Ym(e, t, n = "") {
  const [r, o] = A(() => Ya(n)), [s, a] = A(() => ({
    paired: e === "compare",
    zoom: Nm(e, Bs())
  })), i = s.paired ? r.pair : r.page, c = i ?? s.zoom, l = I({ zoom: c, frame: s, scope: n });
  l.current.zoom = c, l.current.frame = s;
  const u = I(1);
  O(() => {
    l.current.scope !== n && (l.current.scope = n, u.current = 1, o(Ya(n)));
  }, [n]);
  const d = L((y) => {
    a((p) => p.paired === y.paired && Math.abs(p.zoom - y.zoom) < 5e-4 ? p : y);
  }, []), f = L((y, p) => {
    const { zoom: b, frame: { paired: v, zoom: w }, scope: g } = l.current, k = y ?? w;
    y !== null && Math.abs(k - b) < 5e-4 || (u.current = p ? k / (b || 1) : 1, l.current.zoom = k, Pt(g, v ? { pairZoom: y ?? void 0 } : { pageZoom: y ?? void 0 }), o((M) => v ? { ...M, pair: y } : { ...M, page: y }));
  }, []), m = L((y, p) => f(mt(y), (p == null ? void 0 : p.keepScroll) !== !1), [f]), S = L(() => f(null, !0), [f]);
  return Ie(() => {
    const y = u.current;
    Math.abs(y - 1) < 1e-3 || (u.current = 1, _m(t == null ? void 0 : t.current, y));
  }, [c, t]), { userZoom: c, autoZoom: i === null ? s.zoom : null, onZoomChange: m, resetZoom: S, setZoomFrame: d };
}
function Jm(e, t) {
  const [n, r] = A(() => {
    var u;
    return ((u = Ze(e)) == null ? void 0 : u.spread) ?? "off";
  }), o = I(n === "off" ? "cover" : n), s = I(e), a = I(n);
  a.current = n;
  const i = I(t);
  i.current = t, O(() => {
    var d;
    if (s.current === e) return;
    s.current = e;
    const u = ((d = Ze(e)) == null ? void 0 : d.spread) ?? "off";
    u !== "off" && (o.current = u), r(u);
  }, [e]);
  const c = L((u) => {
    var d;
    u !== a.current && ((d = i.current) == null || d.call(i), u !== "off" && (o.current = u), a.current = u, Pt(s.current, { spread: u }), r(u));
  }, []), l = L(() => {
    c(a.current === "off" ? o.current : "off");
  }, [c]);
  return { spread: n, setSpread: c, toggleSpread: l };
}
const Gm = 160, Zm = 3e-3, Ja = 50, Qm = 16, ep = 800;
function tp(e, t = 0) {
  const n = t === 1 ? Qm : t === 2 ? ep : 1, r = Number(e) * n;
  if (!Number.isFinite(r) || r === 0) return 1;
  const o = Math.max(-Ja, Math.min(Ja, r));
  return Math.exp(-o * Zm);
}
function np(e, t, n = 0) {
  return mt(e * tp(t, n));
}
function rp(e) {
  return Math.round(mt(e) * 100) / 100;
}
function op(e, t, n) {
  const r = mt(e), o = Number(n);
  if (!Number.isFinite(o) || o <= 0) return mt(t) / r;
  const s = (o + Ds) / r;
  return Pl(s * mt(t)) / o;
}
function sp(e) {
  return Array.from(e.querySelectorAll(Zn()));
}
function ap(e, t, n) {
  const r = t < e.left ? e.left - t : t > e.right ? t - e.right : 0, o = n < e.top ? e.top - n : n > e.bottom ? n - e.bottom : 0;
  return Math.hypot(r, o);
}
function ip(e, t, n) {
  let r = null;
  for (const a of sp(e)) {
    const i = a.getBoundingClientRect();
    if (i.width <= 0 || i.height <= 0) continue;
    const c = ap(i, t, n);
    if ((!r || c < r.distance) && (r = { el: a, rect: i, distance: c }), c === 0) break;
  }
  if (!r) return null;
  const { el: o, rect: s } = r;
  return {
    page: o.getAttribute(Ce) || "",
    pane: o.getAttribute(Le) || "",
    fracX: (t - s.left) / s.width,
    fracY: (n - s.top) / s.height,
    clientX: t,
    clientY: n,
    pageWidth: s.width
  };
}
function cp(e, t) {
  for (let n = e.parentElement; n && n !== t; n = n.parentElement)
    if (n.scrollWidth > n.clientWidth + 1) return n;
  return t;
}
function Cl(e, t) {
  if (!t) return;
  const n = e.querySelector(
    `${Zn()}[${Ce}="${t.page}"][${Le}="${t.pane}"]`
  );
  if (!n) return;
  const r = n.getBoundingClientRect(), o = r.top + t.fracY * r.height - t.clientY, s = r.left + t.fracX * r.width - t.clientX;
  Math.abs(o) >= 0.5 && (e.scrollTop += o), Math.abs(s) >= 0.5 && (cp(n, e).scrollLeft += s);
}
function lp(e, t, n, r) {
  const o = e.querySelector(`.${$s}`);
  if (!o) return null;
  if (!o.style.transformOrigin) {
    const s = o.getBoundingClientRect();
    o.style.transformOrigin = `${n - s.left}px ${r - s.top}px`, o.style.willChange = "transform";
  }
  return o.style.transform = `scale(${t})`, o;
}
function bn(e) {
  e && (e.style.transform = "", e.style.transformOrigin = "", e.style.willChange = "");
}
const up = 600, dp = 1e3;
function fp(e, t) {
  const n = e.firstElementChild, r = e.ownerDocument.defaultView;
  if (!n || !r || typeof r.ResizeObserver > "u") return () => {
  };
  let o = !1;
  const s = new r.ResizeObserver(() => {
    o || Cl(e, t);
  });
  s.observe(n);
  const a = (u) => {
    u.type === "wheel" && u.ctrlKey || l();
  }, i = ["wheel", "keydown", "pointerdown", "touchstart"];
  for (const u of i) r.addEventListener(u, a, { capture: !0, passive: !0 });
  const c = r.setTimeout(() => l(), dp);
  function l() {
    if (!o) {
      o = !0, s.disconnect(), r == null || r.clearTimeout(c);
      for (const u of i) r == null || r.removeEventListener(u, a, { capture: !0 });
    }
  }
  return l;
}
function hp(e, t, n) {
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
      const d = rp(u.target);
      if (Math.abs(d - r.current) < 5e-3) {
        bn(u.grid);
        return;
      }
      const f = { anchor: u.anchor, grid: u.grid, fallback: null };
      f.fallback = setTimeout(() => {
        a.current === f && (a.current = null, bn(f.grid));
      }, up), a.current = f, o.current(d, { keepScroll: !1 });
    }, l = (u) => {
      var m, S;
      if (!u.ctrlKey) return;
      u.preventDefault();
      let d = s.current;
      if (!d) {
        (m = i.current) == null || m.call(i), i.current = null;
        const y = a.current;
        y && (y.fallback && clearTimeout(y.fallback), a.current = null, bn(y.grid)), d = {
          start: r.current,
          target: r.current,
          anchor: ip(e, u.clientX, u.clientY),
          grid: null,
          timer: null
        }, s.current = d;
      }
      d.target = np(d.target, u.deltaY, u.deltaMode);
      const f = op(d.start, d.target, ((S = d.anchor) == null ? void 0 : S.pageWidth) ?? 0);
      d.grid = lp(e, f, u.clientX, u.clientY) ?? d.grid, d.timer && clearTimeout(d.timer), d.timer = setTimeout(c, Gm);
    };
    return e.addEventListener("wheel", l, { passive: !1 }), () => {
      var d;
      e.removeEventListener("wheel", l);
      const u = s.current;
      s.current = null, u != null && u.timer && clearTimeout(u.timer), bn((u == null ? void 0 : u.grid) ?? null), (d = i.current) == null || d.call(i), i.current = null;
    };
  }, [e]), Ie(() => {
    var l;
    const c = a.current;
    c && (a.current = null, c.fallback && clearTimeout(c.fallback), bn(c.grid), !(!e || !c.anchor) && (Cl(e, c.anchor), (l = i.current) == null || l.call(i), i.current = fp(e, c.anchor)));
  }, [t, e]);
}
function mp(e) {
  const { mode: t, setMode: n, beginModeSwitch: r } = e, o = I(t), s = I(n), a = I(r);
  return o.current = t, s.current = n, a.current = r, { setModeKeepingPage: L((c) => {
    c !== o.current && (a.current(), s.current(c));
  }, []) };
}
const Us = 56;
function Ol(e, t = Us) {
  return e.getBoundingClientRect().top + t;
}
function Dl(e, t) {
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
  const o = Wr(n);
  if (!Number.isFinite(o) || o < 1)
    return null;
  const s = n.getBoundingClientRect(), a = s.height > 0 ? s.height : 1, i = Math.min(1, Math.max(0, (t - s.top) / a));
  return { el: n, page: o, fraction: i };
}
function nn(e, t, n = Us) {
  if (!e)
    return null;
  const r = Dt(void 0, t), o = Array.from(e.querySelectorAll(r));
  if (!o.length || e.getBoundingClientRect().height <= 0)
    return null;
  const a = Ol(e, n), i = Dl(o, a);
  return i ? { page: i.page, fraction: i.fraction } : null;
}
function Bt(e, t, n = "auto", r, o = Us) {
  if (!e || !t)
    return !1;
  const s = Math.max(1, Math.floor(Number(t.page) || 1)), a = Math.min(1, Math.max(0, Number(t.fraction) || 0));
  let i = null;
  if (r && (i = e.querySelector(Dt(s, r))), i || (i = e.querySelector(Dt(s))), !i)
    return !1;
  const c = e.getBoundingClientRect(), l = i.getBoundingClientRect();
  if (c.height <= 0 || l.height < 8 && i.offsetHeight < 8)
    return !1;
  const u = l.height > 0 ? l.height : i.offsetHeight, d = e.scrollTop + (l.top - c.top), f = Math.max(0, d + a * u - o);
  return n === "auto" ? Math.abs(e.scrollTop - f) >= 1 && (e.scrollTop = f) : e.scrollTo({ top: f, behavior: n }), !0;
}
function pp(e, t, n = "smooth", r) {
  return Bt(
    e,
    { page: t, fraction: 0 },
    n,
    r
  );
}
function Xo(e, t, n) {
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
function gp(e, t, n) {
  return Xo(
    e,
    { page: t, fraction: 0 },
    n
  );
}
function Bl(e, t) {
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
function yp(e, t, n = !0, r = "", o) {
  const [s, a] = A(1);
  return O(() => {
    if (!n || t <= 0) {
      a(1);
      return;
    }
    const i = e.current;
    if (!i)
      return;
    let c = !1, l = null, u = 0;
    const d = Dt(void 0, o), f = () => {
      if (c) return;
      const y = Array.from(i.querySelectorAll(d));
      if (!y.length)
        return;
      const p = Ol(i), b = Dl(y, p);
      b && a(b.page);
    }, m = () => {
      c || (u && cancelAnimationFrame(u), u = requestAnimationFrame(() => {
        u = 0, f();
      }));
    }, S = () => {
      if (c) return;
      if (!Array.from(i.querySelectorAll(d)).length) {
        l = setTimeout(S, 120);
        return;
      }
      f(), i.addEventListener("scroll", m, { passive: !0 });
    };
    return S(), () => {
      c = !0, l && clearTimeout(l), u && cancelAnimationFrame(u), i.removeEventListener("scroll", m);
    };
  }, [e, t, n, r, o]), s;
}
const bp = `canvas, .react-pdf__Page, .${Ml}, .${Ir}`, Ga = /* @__PURE__ */ new WeakMap();
function wp(e) {
  const t = Number(e.getAttribute(jr));
  if (Number.isFinite(t) && t > 0)
    return t;
  let n = Ga.get(e);
  if ((n == null || !n.isConnected) && (n = e.querySelector(bp), Ga.set(e, n)), n) {
    const o = n.getBoundingClientRect().height;
    if (Number.isFinite(o) && o > 0)
      return o;
  }
  const r = e.getBoundingClientRect().height;
  return Number.isFinite(r) && r > 0 ? r : 0;
}
function vp(e, t) {
  if (e.size !== t.size) return !1;
  for (const [n, r] of t)
    if (e.get(n) !== r) return !1;
  return !0;
}
function kp(e) {
  const t = /* @__PURE__ */ new Map();
  e.querySelectorAll(Zn()).forEach((r) => {
    const o = Wr(r);
    if (!Number.isFinite(o) || o < 1) return;
    const s = wp(r);
    if (s <= 0) return;
    const a = t.get(o) || { height: 0, count: 0 };
    a.height = Math.max(a.height, s), a.count += 1, t.set(o, a);
  });
  const n = /* @__PURE__ */ new Map();
  return t.forEach((r, o) => {
    r.count >= 2 && r.height > 0 && n.set(o, Math.ceil(r.height));
  }), n;
}
function Sp(e, t, n = "", r) {
  const [o, s] = A(() => /* @__PURE__ */ new Map()), a = I(o), i = I(r);
  return i.current = r, Ie(() => {
    if (!t) {
      a.current.size !== 0 && (a.current = /* @__PURE__ */ new Map(), s(a.current));
      return;
    }
    let c = !1, l = 0, u = !1, d = !1;
    const f = () => {
      var k;
      if (c) return;
      const w = e.current;
      if (!w) return;
      const g = kp(w);
      vp(a.current, g) || (a.current = g, s(g)), u && !d && (d = !0, (k = i.current) == null || k.call(i));
    }, m = () => {
      cancelAnimationFrame(l), l = requestAnimationFrame(() => {
        requestAnimationFrame(f);
      });
    };
    m();
    const S = window.setTimeout(m, 100), y = window.setTimeout(() => {
      u = !0, m();
    }, 300), p = window.setTimeout(m, 700), b = e.current;
    let v = null;
    return b && typeof ResizeObserver < "u" && (v = new ResizeObserver(() => m()), v.observe(b)), () => {
      c = !0, cancelAnimationFrame(l), window.clearTimeout(S), window.clearTimeout(y), window.clearTimeout(p), v == null || v.disconnect();
    };
  }, [e, t, n]), o;
}
const Tp = [0, 48, 140, 320, 560], Ep = 700, Mp = [80, 200, 400], xp = 500, Rp = 50, Pp = /* @__PURE__ */ new Set([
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
]), Ip = 180, Za = [0, 48, 140, 320, 700, 1200];
function Np(e, t) {
  var x;
  const {
    primaryPane: n,
    mode: r,
    enabled: o = !0,
    persistenceKey: s = "",
    restoreReady: a = !0
  } = t, i = I(
    ((x = Ze(s)) == null ? void 0 : x.anchor) || { page: 1, fraction: 0 }
  ), c = I(null), l = I(!1), u = I(r), d = I(null), f = I(null), m = I(null), S = I(null), y = I(s), p = I(""), b = I(n);
  b.current = n;
  const v = L(() => {
    var _;
    (_ = d.current) == null || _.call(d), d.current = null, f.current != null && (clearTimeout(f.current), f.current = null);
  }, []), w = L(() => {
    !l.current && c.current == null || (v(), m.current != null && (clearTimeout(m.current), m.current = null), c.current = null, l.current = !1);
  }, [v]), g = L((_ = !1) => {
    S.current != null && (clearTimeout(S.current), S.current = null);
    const D = () => {
      S.current = null, Pt(y.current, {
        anchor: ct(i.current)
      });
    };
    _ ? D() : S.current = setTimeout(D, Ip);
  }, []), k = L((_) => {
    i.current = ct(_), c.current = null, m.current != null && clearTimeout(m.current), m.current = setTimeout(() => {
      m.current = null, l.current = !1;
    }, Rp);
  }, []);
  O(() => {
    if (!o)
      return;
    let _ = !1, D = null, C = null, H = null;
    const K = () => {
      if (_) return;
      const Y = e.current;
      if (!Y) {
        H = setTimeout(K, 50);
        return;
      }
      D = Y, C = () => {
        if (l.current)
          return;
        const ne = nn(D, b.current);
        ne && (i.current = ne, g());
      }, D.addEventListener("scroll", C, { passive: !0 }), l.current || C();
    };
    return K(), () => {
      _ = !0, H != null && clearTimeout(H), D && C && D.removeEventListener("scroll", C);
    };
  }, [o, r, n, e, g]), O(() => {
    if (!o) return;
    const _ = e.current;
    if (!_) return;
    const D = (C) => {
      C.metaKey || C.ctrlKey || C.altKey || Pp.has(C.key) && w();
    };
    return _.addEventListener("wheel", w, { passive: !0 }), _.addEventListener("touchmove", w, { passive: !0 }), window.addEventListener("keydown", D), () => {
      _.removeEventListener("wheel", w), _.removeEventListener("touchmove", w), window.removeEventListener("keydown", D);
    };
  }, [o, e, w]), Ie(() => {
    var D;
    if (y.current === s) return;
    g(!0), v(), m.current != null && (clearTimeout(m.current), m.current = null), y.current = s, p.current = "";
    const _ = (D = Ze(s)) == null ? void 0 : D.anchor;
    i.current = _ ? ct(_) : { page: 1, fraction: 0 }, c.current = null, l.current = !!s, u.current = r;
  }, [s, r, g, v]), O(() => {
    var D;
    if (!o || !a || !s || p.current === s) return;
    p.current = s;
    const _ = ct(
      ((D = Ze(s)) == null ? void 0 : D.anchor) || { page: 1, fraction: 0 }
    );
    return i.current = _, c.current = _, l.current = !0, v(), d.current = Xo(
      () => e.current,
      _,
      {
        behavior: "auto",
        pane: b.current,
        delaysMs: Za,
        onDone: () => k(_)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(_);
    }, Math.max(...Za) + 160), () => v();
  }, [o, a, s, e, k, v]), O(() => {
    if (u.current === r)
      return;
    if (u.current = r, !o) {
      l.current = !1, c.current = null, v();
      return;
    }
    const _ = c.current ? ct(c.current) : ct(i.current);
    return l.current = !0, c.current = _, i.current = _, v(), d.current = Xo(
      () => e.current,
      _,
      {
        behavior: "auto",
        pane: n,
        // 等页宽/行高同步后再钉；同一 locked 幂等，不会越滚越远
        delaysMs: Tp,
        onDone: () => k(_)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(_);
    }, Ep), () => {
      v();
    };
  }, [r, o, n, e, k, v]), O(() => () => {
    v(), m.current != null && (clearTimeout(m.current), m.current = null), g(!0);
  }, [v, g]);
  const M = L(() => {
    const _ = nn(
      e.current,
      b.current
    );
    return ct(_ || i.current);
  }, [e]), T = L(() => {
    l.current = !0;
    const _ = nn(
      e.current,
      b.current
    ), D = ct(_ ?? i.current);
    return i.current = D, c.current = D, g(), D;
  }, [e, g]), N = L((_, D, C) => {
    const H = C || b.current, K = Bl(_, D || 1), Y = { page: K, fraction: 0 };
    i.current = Y, l.current = !0, c.current = Y, g(), v(), pp(e.current, K, "smooth", H), d.current = gp(
      () => e.current,
      K,
      {
        behavior: "auto",
        pane: H,
        delaysMs: Mp,
        onDone: () => k(Y)
      }
    ), f.current = setTimeout(() => {
      f.current = null, k(Y);
    }, xp);
  }, [e, k, v, g]), P = L(() => ct(i.current), []), R = L(() => l.current, []), E = L(() => {
    if (!l.current || !c.current)
      return;
    const _ = ct(c.current);
    Bt(
      e.current,
      _,
      "auto",
      b.current
    );
  }, [e]);
  return {
    lockFromShell: M,
    beginModeSwitch: T,
    goToPage: N,
    getAnchor: P,
    isRestoring: R,
    repinIfRestoring: E
  };
}
function Ap(e, t) {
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
function Fl(e, t, n) {
  const r = `${(n == null ? void 0 : n.jobId) || ""}`.trim(), o = `${(n == null ? void 0 : n.documentId) || ""}`.trim(), s = `j:${r}:d:${o}`;
  return t == null ? `${s}:none:${(e == null ? void 0 : e.blockId) || ""}` : `${s}:p:${t}:b:${(e == null ? void 0 : e.blockId) || ""}`;
}
const _p = [0, 80, 200, 400, 800], Lp = 120, $p = 400;
function Cp(e, t, n) {
  const { enabled: r, numPages: o, goToPage: s, resolveBlockPage: a, onAnchorApplied: i, jobId: c, documentId: l, regionsSettled: u = !0 } = e, d = I(s);
  d.current = s;
  const f = I(a);
  f.current = a;
  const m = I(i);
  m.current = i;
  const S = I(n);
  S.current = n, O(() => {
    var g, k;
    if (!r || !Number.isFinite(o) || o < 1)
      return;
    const y = dh(), p = Ap(y, f.current);
    if (p == null && (y != null && y.blockId) && !u) return;
    const b = Fl(y, p, { jobId: c, documentId: l });
    if (t.current === b)
      return;
    if (p == null) {
      t.current = b, (g = S.current) == null || g.call(S);
      return;
    }
    t.current = b, y && ((k = m.current) == null || k.call(m, y, p));
    const v = [];
    let w = 0;
    for (const M of _p)
      w = Math.max(w, M), v.push(
        setTimeout(() => {
          d.current(p);
        }, M)
      );
    return v.push(
      setTimeout(() => {
        var M;
        (M = S.current) == null || M.call(S);
      }, w + Lp)
    ), () => {
      for (const M of v) clearTimeout(M);
    };
  }, [r, o, c, l, t, u]);
}
function Op(e) {
  var s;
  const t = globalThis.window;
  if (!t || typeof ((s = t.history) == null ? void 0 : s.replaceState) != "function") return;
  const n = t.location, r = `${e || ""}`, o = `${n.pathname}${r ? `?${r}` : ""}${n.hash || ""}`;
  t.history.replaceState(null, "", o);
}
function Dp(e, t, n) {
  const {
    syncEnabled: r,
    currentPage: o,
    resolveBlockPage: s,
    syncDebounceMs: a = $p,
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
      var b;
      const S = ((b = globalThis.location) == null ? void 0 : b.search) || "", y = yf(S, o, u.current);
      if (f.current = o, y === null) return;
      const p = `${new URLSearchParams(y).get("block_id") || ""}`.trim();
      t.current = Fl(
        { blockId: p },
        o,
        { jobId: i, documentId: c }
      ), (d.current || Op)(y);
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
function Bp(e) {
  const t = I(""), [n, r] = A(!1), o = L(() => r(!0), []), s = {
    enabled: e.enabled,
    numPages: e.numPages,
    goToPage: e.goToPage,
    resolveBlockPage: e.resolveBlockPage,
    onAnchorApplied: e.onAnchorApplied,
    jobId: e.jobId,
    documentId: e.documentId,
    regionsSettled: e.regionsSettled
  };
  Cp(s, t, o), Dp(e, t, n);
}
const wn = {
  layoutByPage: /* @__PURE__ */ new Map(),
  pagesByPage: /* @__PURE__ */ new Map(),
  lastSeq: 0,
  connection: "idle",
  jobStatus: "",
  error: ""
};
function Fp(e) {
  return new Map(((e == null ? void 0 : e.pages) || []).map((t) => [t.page_idx, t]));
}
function Qa(e, t) {
  return e.attempt !== t.attempt ? e.attempt < t.attempt ? -1 : 1 : e.generation !== t.generation ? e.generation < t.generation ? -1 : 1 : 0;
}
function zl(e, t, n) {
  if (n.page_idx !== t.page_idx) return "retry";
  const r = Qa(n, t);
  if (r < 0 || r === 0 && n.page_hash !== t.page_hash) return "retry";
  if (!e) return "accept";
  const o = Qa(n, e);
  return o < 0 || o === 0 && n.page_hash === e.pageHash ? "ignore" : "accept";
}
function zp(e, t, n) {
  if (t.seq <= e.lastSeq) return e;
  const r = e.pagesByPage.get(t.page_idx), o = zl(r, t, n);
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
function Hp(e) {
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
function Up(e) {
  let t = null;
  for (const [n, r] of e.pagesByPage)
    (!t || r.lastEventSeq > t.seq) && (t = { page: n + 1, seq: r.lastEventSeq });
  return t ? t.page : null;
}
function jp(e, t) {
  return !e || e.connection === "terminal" || e.pagesByPage.size === 0 ? !1 : e.layoutByPage.has(t) && !e.pagesByPage.has(t);
}
function Wp(e) {
  return e.liveTranslationAvailable && e.sourceViewOnly && !e.jobTerminal;
}
function qp(e) {
  return e.state.connection === "terminal" && e.state.jobStatus === "succeeded" && e.state.pagesByPage.size > 0 && !e.sourceViewOnly && e.visibleMode !== "compare";
}
const ei = [250, 500, 1e3, 2e3, 4e3], lo = [80, 160, 320, 640, 1e3, 1500], ti = [250, 500, 1e3, 2e3, 4e3, 5e3];
function Vo(e, t) {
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
function js(e) {
  return Tf(e) ? `${e.code || ""}`.trim() : "";
}
function rr(e, t) {
  const n = js(e);
  return n === "LIVE_TRANSLATION_PAGE_NOT_COMMITTED" ? "尚未收到可显示的页面译文" : n === "LIVE_TRANSLATION_LAYOUT_NOT_READY" ? "正在等待 OCR 版面数据" : `${(e == null ? void 0 : e.message) || ""}`.trim() || t;
}
async function Kp(e, t, n, r, o) {
  let s = null;
  for (let a = 0; ; a += 1) {
    try {
      const c = await o.fetchPage(e, t.page_idx, { signal: r });
      if (zl(n.pagesByPage.get(t.page_idx), t, c) !== "retry")
        return c;
      s = Ef(
        "Authoritative page snapshot has not reached the event generation",
        409,
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      );
    } catch (c) {
      if ((c == null ? void 0 : c.name) === "AbortError") throw c;
      s = c;
      const l = js(c);
      if (l && ![
        "LIVE_TRANSLATION_PAGE_NOT_COMMITTED",
        "LIVE_TRANSLATION_SNAPSHOT_UNAVAILABLE"
      ].includes(l)) throw c;
    }
    const i = lo[Math.min(a, lo.length - 1)];
    if (await Vo(i, r), a >= lo.length + 2) throw s;
  }
}
function Xp({
  jobId: e,
  jobStatus: t,
  enabled: n,
  liveTranslationPort: r = void 0
}) {
  const [o, s] = A(wn), a = I(o), i = I("");
  a.current = o;
  const c = `${e || ""}`.trim(), l = `${t || ""}`.trim().toLowerCase(), u = Dn(l) ? l : "";
  return O(() => {
    if (!n || !c) {
      i.current = "", a.current = wn, s(wn);
      return;
    }
    const d = r === void 0 ? ml() : r, f = i.current === c;
    if (i.current = c, !d) {
      const w = {
        ...f ? a.current : wn,
        connection: u ? "terminal" : "unavailable",
        jobStatus: l,
        error: "实时译文暂不可用"
      };
      a.current = w, s(w);
      return;
    }
    const m = new AbortController();
    let S = !1;
    const y = {
      ...f ? a.current : wn,
      connection: u ? "terminal" : "connecting",
      jobStatus: l,
      error: ""
    };
    a.current = y, s(y);
    const p = (w) => {
      m.signal.aborted || s((g) => {
        const k = w(g);
        return a.current = k, k;
      });
    }, b = async () => {
      let w = 0;
      for (; !m.signal.aborted; )
        try {
          const g = await d.fetchLayout(c, { signal: m.signal });
          S = !0, p((k) => ({
            ...k,
            layoutByPage: Fp(g),
            jobStatus: l,
            error: ""
          }));
          return;
        } catch (g) {
          if ((g == null ? void 0 : g.name) === "AbortError") return;
          const k = js(g);
          if (!(k === "LIVE_TRANSLATION_LAYOUT_NOT_READY" || !k)) {
            p((T) => ({
              ...T,
              connection: u ? "terminal" : "unavailable",
              jobStatus: l,
              error: rr(g, "实时译文暂不可用")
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
            error: rr(g, "正在等待 OCR 版面数据")
          })), await Vo(ei[Math.min(w, ei.length - 1)], m.signal).catch(() => {
          }), w += 1;
        }
    };
    return (async () => {
      if (await b(), !S || m.signal.aborted) return;
      let w = 0;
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
              let k;
              try {
                k = await Kp(
                  c,
                  g,
                  a.current,
                  m.signal,
                  d
                );
              } catch (M) {
                if ((M == null ? void 0 : M.name) === "AbortError" || m.signal.aborted) throw M;
                p((T) => ({
                  ...T,
                  lastSeq: Math.max(T.lastSeq, g.seq),
                  error: rr(M, "部分页面的实时译文暂时取不到")
                }));
                return;
              }
              p((M) => {
                const T = zp(M, g, k);
                return u ? {
                  ...T,
                  connection: "terminal",
                  jobStatus: l
                } : {
                  ...T,
                  jobStatus: l
                };
              }), w = 0;
            }
          });
        } catch (g) {
          if ((g == null ? void 0 : g.name) === "AbortError" || m.signal.aborted) return;
          p((k) => ({
            ...k,
            connection: u ? "terminal" : "reconnecting",
            jobStatus: l,
            error: rr(g, "实时译文连接已中断，正在重连")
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
        await Vo(ti[Math.min(w, ti.length - 1)], m.signal).catch(() => {
        }), w += 1;
      }
    })(), () => m.abort();
  }, [n, r, c, u]), o;
}
function Vp(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = Array.isArray(n.groups) ? n.groups : [], o = /* @__PURE__ */ new Map();
  for (const s of r) {
    const a = s || {}, i = `${a.value ?? ""}`.trim(), c = Number(a.count) || 0;
    i && c > 0 && o.set(i, c);
  }
  return o;
}
function Yp(e, t = !0) {
  const [n, r] = A(() => /* @__PURE__ */ new Map());
  return O(() => {
    r((i) => i.size ? /* @__PURE__ */ new Map() : i);
    const o = `${e || ""}`.trim();
    if (!t || !o) return;
    const s = et().fetchRevisionGroups;
    if (!s) return;
    let a = !1;
    return s(o).then((i) => {
      !a && i && r(Vp(i));
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]), n;
}
const Jp = 4500;
function Gp(e) {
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
const Zp = /* @__PURE__ */ new Set(["book", "translate"]);
function Hl(e) {
  return !!(e.jobId && e.sourceUrl && Zp.has(e.workflow));
}
function Qp(e) {
  return !!(Hl(e) && !(e.jobStatus === "succeeded" && e.translatedUrl));
}
function eg(e = !1) {
  const t = um(), n = Hl({
    jobId: t.jobId,
    sourceUrl: t.sourceUrl,
    workflow: t.workflow
  }), r = Qp({
    jobId: t.jobId,
    sourceUrl: t.sourceUrl,
    translatedUrl: t.translatedUrl,
    jobStatus: t.jobStatus,
    workflow: t.workflow
  }), o = I({ jobId: "", running: !1 });
  o.current.jobId !== t.jobId && (o.current = { jobId: t.jobId, running: !1 });
  const s = `${t.jobStatus || ""}`.trim().toLowerCase();
  s && !Dn(s) && (o.current.running = !0);
  const a = Xp({
    jobId: t.jobId,
    jobStatus: t.jobStatus,
    enabled: n && (r || o.current.running)
  }), { shellRef: i, shellEl: c, shellWidth: l, notesRoom: u, notesFit: d, bindShell: f } = vm(e), m = Yp(t.jobId, !t.sourceOnly), S = Wm({
    documentId: t.documentId,
    jobId: t.jobId
  }), y = `${S}\0${t.jobId}\0${t.sourceUrl}\0${t.translatedUrl}`, { userZoom: p, autoZoom: b, onZoomChange: v, resetZoom: w, setZoomFrame: g } = Ym(t.mode, i, S);
  hp(c, p, v);
  const k = Sm(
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
    { userZoom: p, shellWidth: l, identityKey: y }
  ), M = I(null), { spread: T, toggleSpread: N } = Jm(S, () => {
    var oe;
    return (oe = M.current) == null ? void 0 : oe.call(M);
  }), P = Bm(T, k.compareMode, l), R = P === "off" ? t.mode : `${t.mode}:${P}`, {
    beginModeSwitch: E,
    goToPage: x,
    repinIfRestoring: _
  } = Np(i, {
    primaryPane: k.primaryPane,
    mode: R,
    enabled: !t.boot.loading,
    persistenceKey: S,
    restoreReady: k.primaryNumPages > 0
  });
  M.current = E, O(() => {
    _();
  }, [l, _]);
  const D = Sp(
    i,
    k.compareMode,
    k.rowSyncRevision,
    _
  ), C = yp(
    i,
    k.primaryNumPages,
    !t.boot.loading,
    `${R}-${p}-${k.metricsTick}`,
    k.primaryPane
  ), H = L((oe, de) => {
    var W, Q;
    const we = Math.max(
      Number(k.hudNumPages) || 0,
      Number(k.primaryNumPages) || 0,
      Number((W = k.numPagesByPane) == null ? void 0 : W.source) || 0,
      Number((Q = k.numPagesByPane) == null ? void 0 : Q.translated) || 0
    );
    x(oe, we, de);
  }, [x, k.hudNumPages, k.primaryNumPages, k.numPagesByPane]), [K, Y] = A(null), ne = I(null), ee = L((oe) => {
    ne.current && clearTimeout(ne.current), Y(oe), oe && (ne.current = setTimeout(() => Y(null), Jp));
  }, []);
  O(() => () => {
    ne.current && clearTimeout(ne.current);
  }, []);
  const Z = L((oe) => {
    const de = so(t.regions, oe);
    return de ? _a(de, k.primaryPane).page : null;
  }, [t.regions, k.primaryPane]), he = L((oe, de) => {
    const we = de || k.primaryPane, W = typeof oe == "object" && oe ? `${oe.block_id || ""}`.trim() : "", Q = typeof oe == "object" && oe ? `${oe.image_url || ""}`.trim() : "", re = typeof oe == "object" && oe ? oe.page_idx != null ? Number(oe.page_idx) + 1 : oe.page != null ? Number(oe.page) : null : typeof oe == "number" ? oe + 1 : null, ye = wf(t.regions, Q, re) || so(t.regions, W) || (typeof oe == "object" ? vf(t.regions, oe) : null);
    let F = ye ? _a(ye, we).page : null;
    F == null && (F = Gp(oe)), !(F == null || F < 1) && (ee(ye), H(F, we));
  }, [ee, H, k.primaryPane, t.regions]);
  Bp({
    enabled: !t.boot.loading && !t.boot.failed && t.assetsReady,
    syncEnabled: !t.boot.loading && !t.boot.failed && t.assetsReady,
    numPages: k.hudNumPages || 0,
    currentPage: C,
    goToPage: H,
    resolveBlockPage: Z,
    jobId: t.jobId,
    documentId: t.documentId,
    regionsSettled: t.regionsSettled,
    onAnchorApplied: (oe) => {
      ee(so(t.regions, oe.blockId));
    }
  });
  const { setModeKeepingPage: pe } = mp({
    mode: t.mode,
    setMode: t.setMode,
    beginModeSwitch: E
  });
  O(() => {
    ee(null);
  }, [y, ee]);
  const ke = !t.boot.loading && !t.boot.failed, fe = j(() => ({ bindShell: f, shellEl: c, shellWidth: l, notesRoom: u, notesFit: d, shellRef: i }), [f, c, l, u, d, i]), ue = j(() => ({
    sourceUrl: t.sourceUrl,
    translatedUrl: t.translatedUrl,
    sourceFile: t.sourceFile,
    translatedFile: t.translatedFile
  }), [t.sourceUrl, t.translatedUrl, t.sourceFile, t.translatedFile]), $e = j(() => ({
    session: t,
    boot: t.boot,
    sourceOnly: t.sourceOnly,
    mode: t.mode,
    userZoom: p,
    autoZoom: b,
    resetZoom: w,
    setZoomFrame: g,
    onZoomChange: v,
    spread: T,
    layoutSpread: P,
    toggleSpread: N,
    shell: fe,
    panes: k,
    sessionFiles: ue,
    rowHeights: D,
    goToPage: H,
    activeRegion: K,
    jumpToAnchor: he,
    setModeKeepingPage: pe,
    download: t.download,
    showHud: ke,
    viewStateKey: S,
    liveTranslation: a,
    liveTranslationAvailable: r,
    revisedBlocks: m
  }), [t, fe, k, ue, D, H, K, he, pe, ke, p, b, v, w, g, T, P, N, S, a, r, m]);
  return j(() => ({
    ...$e,
    currentPage: C
  }), [$e, C]);
}
const tg = [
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
], ng = [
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
function rg(e) {
  const t = e.length === 1 ? e.toLowerCase() : e;
  for (const n of tg)
    if (n.keys.some(
      (o) => o.length === 1 ? o === t : o === e
    )) return n;
  return null;
}
function og(e) {
  if (!(e instanceof HTMLElement))
    return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
const sg = ".reader-notes-panel";
function Bn(e) {
  return e instanceof Element ? !!e.closest(sg) : !1;
}
function ag(e) {
  const {
    mode: t,
    sourceOnly: n,
    setMode: r,
    userZoom: o,
    onZoomChange: s,
    resetZoom: a,
    currentPage: i,
    numPages: c,
    goToPage: l,
    toggleDocDark: u,
    spread: d = "off",
    toggleSpread: f,
    zoomBook: m,
    enabled: S = !0
  } = e;
  O(() => {
    if (!S)
      return;
    const y = (p) => {
      var w, g;
      if (p.defaultPrevented || p.metaKey || p.ctrlKey || p.altKey || og(p.target) || Bn(p.target))
        return;
      const b = p.key, v = rg(b);
      if (v) {
        if (v.mode) {
          if (n && v.mode !== "source")
            return;
          p.preventDefault(), r(v.mode);
          return;
        }
        if (v.action === "spread") {
          if (!f || t === "compare" || p.repeat) return;
          p.preventDefault(), f();
          return;
        }
        if (v.action === "doc-dark") {
          if (!u || p.repeat) return;
          p.preventDefault(), u();
          return;
        }
        if (!(v.requiresPages && c <= 0)) {
          if (p.preventDefault(), m && v.action.startsWith("zoom-")) {
            v.action === "zoom-reset" ? (w = m.current) == null || w.zoomReset() : (g = m.current) == null || g.zoomBy(v.action === "zoom-in" ? 1 : -1);
            return;
          }
          switch (v.action) {
            case "zoom-in":
              s(Nr(o, 1));
              return;
            case "zoom-out":
              s(Nr(o, -1));
              return;
            case "zoom-reset":
              a();
              return;
            case "next-page":
              l(Ka(i, 1, d, c));
              return;
            case "prev-page":
              l(Ka(i, -1, d, c));
              return;
            case "first-page":
              l(1);
              return;
            case "last-page":
              l(c);
              return;
          }
        }
      }
    };
    return window.addEventListener("keydown", y), () => window.removeEventListener("keydown", y);
  }, [
    S,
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
    f,
    m
  ]);
}
const ig = "retainpdf:soft-reader-close";
function cg() {
  return new URL("./index.html", window.location.href).href;
}
function lg() {
  if (typeof window > "u" || window.self === window.top) return !1;
  try {
    return window.parent.postMessage(
      { type: ig },
      window.location.origin
    ), !0;
  } catch {
    return !1;
  }
}
function ug(e, t, n) {
  if (n <= 1 || !e) return !1;
  try {
    const r = new URL(t), o = new URL(e, r);
    return o.origin === r.origin && !/reader\.html$/i.test(o.pathname) && !/detail\.html$/i.test(o.pathname);
  } catch {
    return !1;
  }
}
function dg() {
  if (!(typeof window > "u") && !lg()) {
    if (ug(
      document.referrer,
      window.location.href,
      window.history.length
    )) {
      window.history.back();
      return;
    }
    window.location.assign(cg());
  }
}
function fg({
  id: e,
  className: t,
  label: n,
  pressed: r,
  onClick: o,
  children: s
}) {
  return /* @__PURE__ */ h("button", { id: e, type: "button", className: t, "aria-label": n, title: n, "aria-pressed": r, onClick: o, children: s });
}
function hg({ onBeforeClose: e } = {}) {
  return /* @__PURE__ */ $(fg, { id: "reader-close-home-btn", className: "reader-close-home-btn", label: "返回主页", onClick: () => {
    e == null || e(), dg();
  }, children: [
    /* @__PURE__ */ h(Gc, { className: "reader-close-home-icon", ...Te, "aria-hidden": !0 }),
    /* @__PURE__ */ h("span", { className: "reader-close-home-label", children: "返回" })
  ] });
}
const mg = 3e3, pg = 8;
async function gg(e, t) {
  try {
    const n = typeof t == "string" ? await e.getDestination(t) : t;
    if (!Array.isArray(n) || !n.length) return null;
    const r = n[0], o = typeof r == "number" ? r : await e.getPageIndex(r);
    return Number.isInteger(o) && o >= 0 ? o + 1 : null;
  } catch {
    return null;
  }
}
function yg(e) {
  return `${e ?? ""}`.replace(/\s+/gu, " ").trim();
}
async function bg(e) {
  let t;
  try {
    t = await e.getOutline();
  } catch {
    return [];
  }
  if (!Array.isArray(t) || !t.length) return [];
  let n = mg;
  const r = [], o = (a, i, c) => {
    const l = [];
    for (let u = 0; u < a.length && n > 0; u += 1) {
      const d = a[u], f = yg(d == null ? void 0 : d.title);
      if (!f) continue;
      n -= 1;
      const m = c ? `${c}.${u}` : `${u}`, S = { id: m, title: f, page: null, level: i, children: [] };
      r.push({ node: S, dest: d.dest }), l.push(S), i < pg && Array.isArray(d.items) && d.items.length && (S.children = o(d.items, i + 1, m));
    }
    return l;
  }, s = o(t, 1, "");
  return await Promise.all(r.map(async ({ node: a, dest: i }) => {
    a.page = await gg(e, i);
  })), s;
}
function Ws(e) {
  const t = [], n = (r) => {
    for (const o of r)
      t.push(o), n(o.children);
  };
  return n(e), t;
}
function wg(e, t) {
  let n = null;
  for (const r of Ws(e))
    r.page === null || r.page > t || (!n || r.page > (n.page ?? 0) || r.page === n.page && r.id.startsWith(`${n.id}.`)) && (n = r);
  return (n == null ? void 0 : n.id) ?? null;
}
function vg(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const s of e) {
    const a = Wr(s.target);
    if (!Number.isInteger(a) || a < 1) continue;
    const i = t(a);
    i && i !== s.target || n.set(a, s.isIntersecting);
  }
  const r = [], o = [];
  for (const [s, a] of n) (a ? r : o).push(s);
  return { entering: r, leaving: o };
}
const vt = (e) => `${e ?? ""}`.replace(/\s+/gu, " ").trim(), kg = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋" }, Sg = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻" }, Tg = {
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
}, ni = (e, t) => [...e].every((n) => n in t) ? [...e].map((n) => t[n]).join("") : e;
function ri(e) {
  return e.replace(
    /\$([^$]+)\$/gu,
    (t, n) => n.replace(/\\(?:mathrm|text|mathbf|mathit|operatorname)\{([^{}]*)\}/gu, "$1").replace(/_\{([^{}]*)\}|_(\w)/gu, (r, o, s) => ni(o ?? s ?? "", kg)).replace(/\^\{([^{}]*)\}|\^(\w)/gu, (r, o, s) => ni(o ?? s ?? "", Sg)).replace(/\\([a-zA-Z]+)/gu, (r, o) => Tg[o] ?? "").replace(/[{}]/gu, "").trim()
  ).replace(/\s+/gu, " ").trim();
}
function Eg(e) {
  return vt(e.translatedBlockText) || vt(e.translated.text) || vt(e.source.text);
}
const Mg = (e) => !!e.headingLevel || e.subType === "title" || e.subType === "heading";
function xg(e) {
  const t = [];
  for (const n of e) {
    if (!Mg(n)) continue;
    const r = ri(Eg(n)), o = Number(n.source.page);
    if (!r || !Number.isFinite(o) || o < 1) continue;
    const s = t[t.length - 1];
    if (s && s.text === r && s.page === o) continue;
    const a = ri(vt(n.source.text));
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
const Rg = 24, Pg = 60;
function oi(e, t) {
  const n = e.toLowerCase().indexOf(t);
  if (n < 0) return null;
  const r = Math.max(0, n - Rg), o = Math.min(e.length, n + t.length + Pg), s = r > 0 ? "…" : "";
  return { snippet: `${s}${e.slice(r, o)}${o < e.length ? "…" : ""}`, at: s.length + n - r, length: t.length };
}
function Ig(e, t, n = 200) {
  const r = vt(t).toLowerCase();
  if (!r) return [];
  const o = [];
  for (const s of e) {
    const a = Number(s.source.page);
    if (!Number.isFinite(a) || a < 1) continue;
    const i = vt(s.translatedBlockText) || vt(s.translated.text), c = i ? oi(i, r) : null, l = c ?? oi(vt(s.source.text), r);
    if (l && (o.push({ itemId: s.itemId, page: a, side: c ? "translated" : "source", ...l }), o.length >= n))
      break;
  }
  return o;
}
function or(e) {
  return e.replace(/[&<>"']/g, (t) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[t]);
}
function xn(e, t) {
  const n = vt(t).toLowerCase();
  if (!n || !e) return or(e || "");
  const r = e.toLowerCase();
  let o = "", s = 0;
  for (let a = r.indexOf(n); a >= 0; a = r.indexOf(n, a + n.length))
    o += `${or(e.slice(s, a))}<mark class="reader-find-mark">${or(e.slice(a, a + n.length))}</mark>`, s = a + n.length;
  return o + or(e.slice(s));
}
function Ng(e, t, n) {
  return t <= 0 ? -1 : e < 0 || e >= t ? n ? t - 1 : 0 : (e + (n ? t - 1 : 1)) % t;
}
const Ag = /^data-[a-z0-9-]+$/;
function si(e) {
  return e.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
function _g(e, t, n = "") {
  if (!t.length) return xn(e, n);
  const r = t.filter((a) => a.end > a.start && a.start >= 0 && a.end <= e.length).map((a, i) => ({ mark: a, order: i })).sort((a, i) => a.mark.start - i.mark.start || a.order - i.order).map(({ mark: a }) => a);
  let o = "", s = 0;
  for (const a of r) {
    if (a.start < s) continue;
    o += xn(e.slice(s, a.start), n);
    const i = Object.entries(a.attrs ?? {}).filter(([c]) => Ag.test(c)).map(([c, l]) => ` ${c}="${si(l)}"`).join("");
    o += `<mark class="${si(a.className)}"${i}>${xn(e.slice(a.start, a.end), n)}</mark>`, s = a.end;
  }
  return o + xn(e.slice(s), n);
}
function ze(e) {
  return typeof e == "string" ? e : "";
}
function Lg(e) {
  return `${e || ""}`.trim().startsWith("merged-");
}
function $g(e) {
  const t = /^p(\d+)-/.exec(`${e || ""}`.trim());
  return t ? Number(t[1]) : 0;
}
function Cg(e) {
  return {
    source: ze(e == null ? void 0 : e.source_text) || ze(e == null ? void 0 : e.unit_source_text),
    translated: ze(e == null ? void 0 : e.protected_translated_text) || ze(e == null ? void 0 : e.translated_text)
  };
}
const Og = {
  user: "手改",
  agent: "助手改",
  refine: "精修"
};
function Ul(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" && !Array.isArray(t.data) ? t.data : t;
  return (Array.isArray(n.rows) ? n.rows : Array.isArray(n.revisions) ? n.revisions : []).filter((o) => !!o && typeof o == "object");
}
function Dg(e) {
  const t = Ul(e).sort((r, o) => ze(r.ts).localeCompare(ze(o.ts)));
  return t.length ? [
    { text: ze(t[0].previous_text), label: "初译", ts: "", reason: "" },
    ...t.map((r) => ({
      text: ze(r.new_text),
      label: Og[ze(r.source)] || ze(r.source) || "修订",
      ts: ze(r.ts),
      reason: ze(r.reason)
    }))
  ].reverse() : [];
}
function Bg(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return e || "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function Fg(e) {
  const t = e && typeof e == "object" ? e : {}, n = t.data && typeof t.data == "object" ? t.data : t, r = n.timestamps && typeof n.timestamps == "object" ? n.timestamps : {};
  return ze(r.finished_at) || ze(n.finished_at) || "";
}
function zg(e, t) {
  const n = /* @__PURE__ */ new Map(), r = new Date(t).getTime();
  if (!t || Number.isNaN(r)) return n;
  const o = Ul(e).sort((s, a) => ze(s.ts).localeCompare(ze(a.ts)));
  for (const s of o) {
    const a = new Date(ze(s.ts)).getTime(), i = ze(s.reader_item_id) || ze(s.item_id);
    !i || Number.isNaN(a) || a <= r || n.set(i, ze(s.new_text));
  }
  return n;
}
const Hg = {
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
function Ug(e) {
  return Array.isArray(e) ? e.filter((t) => t && typeof t == "object" && t.severity !== "warning").map((t) => {
    const n = t, r = Hg[ze(n.kind)] || ze(n.kind) || "问题", o = ze(n.message).trim();
    return o && o !== r ? `${r}（${o}）` : r;
  }) : [];
}
const jg = /* @__PURE__ */ new Set(["text", "formula"]);
function Kr(e) {
  return jg.has(e);
}
function jl(e, t) {
  const n = (e || []).find((r) => (r == null ? void 0 : r.itemId) === t);
  return !n || Kr(je(n));
}
function Wg(e) {
  const t = [], n = /* @__PURE__ */ new Set();
  for (const r of e || []) {
    const o = `${(r == null ? void 0 : r.itemId) || ""}`.trim();
    !o || n.has(o) || !Kr(je(r)) || (n.add(o), t.push(o));
  }
  return t;
}
const qg = 300, Kg = 72;
function Xg(e, t) {
  if (e.width >= qg && e.height >= Kg)
    return { mode: "inline", left: e.left, top: e.top, width: e.width, minHeight: e.height };
  const n = Math.max(240, Math.min(Math.max(e.width, 360), t.width - 16)), r = Math.max(8, Math.min(e.left, t.width - n - 8)), o = 6, s = e.top + e.height + o;
  return t.height - s >= 260 ? { mode: "popout", left: r, width: n, top: s } : { mode: "popout", left: r, width: n, bottom: t.height - e.top + o };
}
const Wl = "retainpdf:reader:copies:v1:", ql = 30, Vg = 2e3;
function Kl() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}
function Xl(e) {
  const t = e ?? {}, n = `${t.text || ""}`.trim().slice(0, Vg), r = Math.floor(Number(t.page));
  return n && r >= 1 ? { text: n, page: r, pane: t.pane === "translated" ? "translated" : "source", at: `${t.at || ""}` } : null;
}
function Yo(e, t = Kl()) {
  if (!e || !t) return [];
  try {
    const n = JSON.parse(t.getItem(Wl + e) || "[]");
    return Array.isArray(n) ? n.flatMap((r) => Xl(r) ?? []).slice(0, ql) : [];
  } catch {
    return [];
  }
}
function Yg(e, t, { storage: n = Kl(), now: r = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const o = Yo(e, n), s = Xl({ ...t, at: r() });
  if (!s) return o;
  const a = [s, ...o.filter(({ text: i, page: c }) => i !== s.text || c !== s.page)].slice(0, ql);
  try {
    e && (n == null || n.setItem(Wl + e, JSON.stringify(a)));
  } catch {
  }
  return a;
}
const Jo = /* @__PURE__ */ new Set();
function Xr(e) {
  for (const t of [...Jo]) t(e);
}
function Jg(e) {
  return Jo.add(e), () => {
    Jo.delete(e);
  };
}
const Gg = /* @__PURE__ */ new Set(["text", "formula", "table", "figure"]);
function Zg(e, t, n) {
  return e.flatMap((r) => {
    if (!Gg.has(je(r.region))) return [];
    const o = rt(r, t, n);
    return o ? [{ itemId: r.itemId, highlight: r, rect: o }] : [];
  });
}
function ai(e, t, n) {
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
async function Vl(e) {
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
function Qg(e = typeof window > "u" ? "" : window.location.search) {
  try {
    const t = new URLSearchParams(e).get("debug");
    return t === "1" || t === "true";
  } catch {
    return !1;
  }
}
const Yl = "reader-text-hover-words";
function ey(e, { pane: t, touch: n, canEdit: r, canZoom: o, showId: s = !1 }) {
  if (!e) return [];
  const { region: a } = e.highlight, i = je(a), c = s ? ["id"] : [];
  return r && t === "translated" && Kr(i) && c.push("edit"), n && Rs(a, t) && c.push("copy"), o && (n || i !== "text") && c.push("zoom"), c;
}
function ty({ target: e, pane: t = "source", words: n, rect: r, place: o, touch: s = !1, revisedCount: a = 0, onEdit: i, onZoom: c }) {
  const [l, u] = A(null), d = (e == null ? void 0 : e.itemId) || "";
  if (O(() => u(null), [d]), O(() => {
    if (!l) return;
    const v = window.setTimeout(() => u(null), 1200);
    return () => window.clearTimeout(v);
  }, [l]), !e) return null;
  const { region: f, box: m } = e.highlight, S = je(f), y = r || e.rect, p = async (v, w) => {
    await Vl(w) && (v === "copy" && Xr({ text: w, page: m.page, pane: t }), u(v));
  }, b = {
    id: { text: d, label: `复制翻译编号 ${d}`, act: () => {
      p("id", d);
    } },
    edit: { text: "改", label: a > 0 ? `改这段译文（E；改过 ${a} 次）` : "改这段译文（E）", act: () => i == null ? void 0 : i(d) },
    copy: { text: "复制", label: S === "formula" ? "复制 LaTeX" : t === "translated" ? "复制这段译文" : "复制这段原文", act: () => {
      p("copy", Rs(f, t));
    } },
    zoom: { text: "放大", label: S === "figure" ? "放大看（也可以双击图片）" : "放大看这一块", act: () => c == null ? void 0 : c(d) }
  };
  return /* @__PURE__ */ $("div", { className: "reader-text-hover-layer", "data-reader-text-hover-id": d, "data-reader-text-hover-kind": S, children: [
    /* @__PURE__ */ h("span", { className: "reader-text-hover-line", style: { left: y.left, top: y.top, height: y.height }, "aria-hidden": !0 }),
    n.length && o ? /* @__PURE__ */ h("div", { className: Yl, "data-side": o.side, "data-touch": s || void 0, style: { left: o.left, top: o.top }, children: n.map((v) => /* @__PURE__ */ h(
      G,
      {
        className: "reader-text-hover-word",
        "data-word": v,
        "aria-label": l === v ? "已复制" : b[v].label,
        title: b[v].label,
        onPointerDown: (w) => w.stopPropagation(),
        onClick: (w) => {
          w.preventDefault(), w.stopPropagation(), b[v].act();
        },
        children: l === v ? "✓" : b[v].text
      },
      v
    )) }) : null
  ] });
}
function ny(e, t) {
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
function ry(e, t, n, r) {
  if (!e || !t) return [];
  const o = [];
  for (const s of e.blocks) {
    const a = t.itemsById.get(s.item_id);
    if (!(a != null && a.translated_text)) continue;
    const i = rt(
      ny(e, s),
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
const oy = '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", serif', sy = 256, vn = /* @__PURE__ */ new Map();
function ay(e) {
  return `${e || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function Jl(e) {
  const t = `${e || ""}`, { text: n, slots: r } = dl(t, { bareLatex: !0 }), o = ay(n), s = nh(o, r);
  if (!r.length)
    return { fallbackHtml: s, richHtml: Promise.resolve(s), hasMath: !1 };
  let a = vn.get(t);
  if (!a && (a = fl(o, r), vn.set(t, a), vn.size > sy)) {
    const i = vn.keys().next().value;
    i !== void 0 && vn.delete(i);
  }
  return { fallbackHtml: s, richHtml: a, hasMath: !0 };
}
function uo(e) {
  return /title|heading|header|display_formula|equation/i.test(e);
}
function bt(e) {
  const t = Number(e);
  return Number.isFinite(t) && t > 0 ? t : void 0;
}
function iy(e, t) {
  const n = e.typography, r = bt(t) || 1, o = bt(n == null ? void 0 : n.font_size_pt), s = Math.max(1, `${e.sourceText || ""}`.split(/\n+/).length), a = e.rect.height / Math.max(1.28, s * 1.18), i = uo(e.kind) ? 24 : /caption|footnote|table/i.test(e.kind) ? 9.5 : 11, c = Math.max(5.5 * r, Math.min(a, i * r)), l = bt(n == null ? void 0 : n.fit_min_font_size_pt), u = bt(n == null ? void 0 : n.fit_max_font_size_pt), d = Math.max(3.5, (l || 5.5) * r), f = Math.max(
    d,
    u ? u * r : o ? o * r : c
  ), m = o ? o * r : c, S = bt(n == null ? void 0 : n.leading_em), y = [
    bt(n == null ? void 0 : n.padding_top_pt) || 0,
    bt(n == null ? void 0 : n.padding_right_pt) || 0,
    bt(n == null ? void 0 : n.padding_bottom_pt) || 0,
    bt(n == null ? void 0 : n.padding_left_pt) || 0
  ].map((p) => p * r);
  return {
    fontFamily: `${(n == null ? void 0 : n.font_family) || ""}`.trim() || oy,
    fontSizePx: Math.max(d, Math.min(f, m)),
    minFontSizePx: d,
    maxFontSizePx: f,
    // Typst leading is the additional inter-line gap, unlike CSS line-height.
    lineHeight: S ? 1 + S : 1.3,
    fontWeight: (n == null ? void 0 : n.font_weight) || (uo(e.kind) ? 600 : 400),
    textAlign: ["left", "center", "right", "justify"].includes(`${(n == null ? void 0 : n.text_align) || ""}`) ? n == null ? void 0 : n.text_align : uo(e.kind) ? "center" : "justify",
    padding: y,
    exact: !!o
  };
}
function cy(e, t, n, r) {
  const { minFontSizePx: o, maxFontSizePx: s } = r, a = /* @__PURE__ */ new Map(), i = (d) => {
    const f = a.get(d);
    if (f !== void 0) return f;
    const { width: m, height: S } = e(d), y = m <= t + 0.5 && S <= n + 0.5;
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
const ly = 512, kn = /* @__PURE__ */ new Map();
let Go = 0;
typeof document < "u" && document.fonts && (document.fonts.ready.then(() => {
  Go += 1;
}).catch(() => {
}), typeof document.fonts.addEventListener == "function" && document.fonts.addEventListener("loadingdone", () => {
  Go += 1;
}));
function uy(e, t, n, r) {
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
function qs({ item: e, pageScale: t }) {
  const n = I(null), r = j(
    () => Jl(e.translatedText),
    [e.translatedText]
  ), [o, s] = A(r.fallbackHtml), a = j(
    () => iy(e, t),
    [e, t]
  );
  O(() => {
    let d = !0;
    return s(r.fallbackHtml), r.hasMath && r.richHtml.then((f) => {
      d && s(f);
    }), () => {
      d = !1;
    };
  }, [r]), Ie(() => {
    const d = n.current;
    if (!d) return;
    const [f, m, S, y] = a.padding, p = Math.max(1, e.rect.width - y - m), b = Math.max(1, e.rect.height - f - S), v = uy(o, p, b, a);
    let w = kn.get(v);
    if (w === void 0 && (w = cy(
      (g) => (d.style.fontSize = `${g}px`, { width: d.scrollWidth, height: d.scrollHeight }),
      p,
      b,
      {
        minFontSizePx: a.minFontSizePx,
        maxFontSizePx: a.maxFontSizePx,
        requestedFontSizePx: a.fontSizePx,
        exact: a.exact
      }
    ), kn.set(v, w), kn.size > ly)) {
      const g = kn.keys().next().value;
      g !== void 0 && kn.delete(g);
    }
    d.style.fontSize = `${w.toFixed(2)}px`;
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
function dy({
  layoutPage: e,
  pageState: t,
  width: n,
  height: r
}) {
  const o = j(
    () => ry(e, t, n, r),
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
        qs,
        {
          item: s,
          pageScale: e != null && e.width ? n / e.width : 1
        },
        `${s.itemId}:${s.changedAtSeq}`
      ))
    }
  ) : null;
}
const fy = un(dy);
function hy({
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
        qs,
        {
          item: {
            itemId: s.itemId,
            translatedText: t.get(s.itemId) || "",
            status: "edited",
            kind: je(s.highlight.region),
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
const my = un(hy), Rn = 28, ii = 22, ci = 10, Rt = 2, Fn = (e) => e.left + e.width, Zo = (e) => e.top + e.height, fo = (e, t) => Math.min(Fn(e), Fn(t)) - Math.max(e.left, t.left) > 1 && Math.min(Zo(e), Zo(t)) - Math.max(e.top, t.top) > 1, py = (e) => e.height > 40 && e.height > e.width * 2.5;
function gy({ frame: e, others: t, glyphs: n = [], pageWidth: r, count: o }) {
  const s = [...t.filter((l) => !fo(l, e)), ...n.filter((l) => l.width > 0 && l.height > 0 && !py(l) && !fo(l, e))], a = (l) => !s.some((u) => fo({ left: l, top: e.top, width: Rn, height: o * ii }, u)), i = Math.max(Rt, e.left - ci - Rn);
  if (i + Rn + Rt <= e.left && a(i)) return { side: "left", left: i, top: e.top };
  const c = Math.min(r - Rt - Rn, Fn(e) + ci);
  return c >= Fn(e) + Rt && a(c) ? { side: "right", left: c, top: e.top } : { side: "over", left: Math.max(0, e.left), top: Math.max(0, e.top - ii) };
}
function yy(e, { side: t, left: n }, r, o) {
  return t === "over" || o < e.top - Rt || o > Zo(e) + Rt ? !1 : t === "left" ? r >= n && r <= e.left + Rt : r >= Fn(e) - Rt && r <= n + Rn;
}
const ho = (e) => e.left + e.width, mo = (e) => e.top + e.height;
function by(e, t, n = 3, r = 6) {
  let o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0;
  for (const l of t) {
    if (l.width <= 0 || l.height <= 0) continue;
    const u = l.left + l.width / 2, d = l.top + l.height / 2;
    u < e.left || u > ho(e) || d < e.top || d > mo(e) || (o = Math.min(o, l.left), s = Math.min(s, l.top), a = Math.max(a, ho(l)), i = Math.max(i, mo(l)));
  }
  if (!Number.isFinite(o)) return e;
  const c = {
    left: Math.max(e.left - r, o - n),
    top: Math.max(e.top - r, s - n),
    width: 0,
    height: 0
  };
  return c.width = Math.min(ho(e) + r, a + n) - c.left, c.height = Math.min(mo(e) + r, i + n) - c.top, c.width * c.height < e.width * e.height * 0.3 && c.height < 24 ? e : c;
}
function wy(e) {
  const t = e.getBoundingClientRect();
  return Array.from(e.querySelectorAll(".textLayer span")).flatMap((n) => {
    var o;
    if (!((o = n.textContent) != null && o.trim())) return [];
    const r = n.getBoundingClientRect();
    return [{ left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height }];
  });
}
function vy(e, t, n, r, o) {
  const [s, a] = A(null);
  return Ie(() => {
    if (!t) {
      a(null);
      return;
    }
    const i = e.current, c = i ? wy(i) : [], l = je(t.highlight.region) === "figure", u = c.length && !l ? by(t.rect, c) : t.rect, d = n.filter((f) => f.itemId !== t.itemId).map((f) => f.rect);
    a({ rect: u, place: gy({ frame: u, others: d, glyphs: c, pageWidth: r, count: Math.max(1, o) }) });
  }, [o, e, r, t, n]), s && t ? s : null;
}
function Vr(e) {
  return e.isComposing || e.keyCode === 229;
}
function ky({
  port: e,
  jobId: t,
  readerItemId: n,
  memory: r,
  onSaved: o
}) {
  const [s, a] = A(null), [i, c] = A(!1), [l, u] = A([]), [d, f] = A(""), [m, S] = A(""), [y, p] = A(!1), [b, v] = A(null), [w, g] = A([]), k = r.drafts, M = r.generation, T = L(async (E, x) => {
    if (e)
      try {
        u(Dg(await e.fetchRevisions(E, x)));
      } catch {
        u([]);
      }
  }, [e]);
  O(() => {
    if (a(null), u([]), v(null), g([]), S(""), !e || !t || !n) return;
    let E = !1;
    return c(!0), e.loadItem(t, n).then((x) => {
      if (E) return;
      const _ = x == null ? void 0 : x.item;
      if (!_) throw new Error("找不到这一段的译文。");
      const D = `${(x == null ? void 0 : x.item_id) || n}`, { source: C, translated: H } = Cg(_);
      a({ readerItemId: n, itemId: D, source: C, current: H }), f(k.get(n) ?? H);
    }).catch((x) => {
      E || v({ tone: "error", message: (x == null ? void 0 : x.message) || "读取这段译文失败。" });
    }).finally(() => {
      E || c(!1);
    }), T(t, n), () => {
      E = !0;
    };
  }, [e, t, n, T]);
  const N = L((E) => {
    f(E), n && k.set(n, E);
  }, [n, k]), P = L(async (E, x) => {
    if (!e || !s || y) return !1;
    const _ = E ?? d;
    if (!_.trim()) return !1;
    p(!0), v(null), g([]);
    try {
      const D = await e.revise(t, s.itemId, {
        translated_text: _,
        source: "user",
        reason: (x ?? m).trim() || "在阅读页手动修改",
        ...M.current != null ? { expected_generation: M.current } : {}
      }), C = Number(D == null ? void 0 : D.generation);
      return Number.isFinite(C) && (M.current = C), k.delete(s.readerItemId), a({ ...s, current: _ }), f(_), S(""), (D == null ? void 0 : D.changed) === !1 ? v({ tone: "ok", message: "和原来一样，没有改动。" }) : (o(s.readerItemId, _), v({ tone: "ok", message: "存好了。点「重新排版」以后，译文 PDF 才会换成新的。" })), T(t, s.readerItemId), !0;
    } catch (D) {
      const C = D;
      return (C == null ? void 0 : C.reason) === "generation_mismatch" && (M.current = null), v({ tone: "error", message: (C == null ? void 0 : C.message) || "保存失败，请稍后再试。" }), g(Ug(C == null ? void 0 : C.issues)), !1;
    } finally {
      p(!1);
    }
  }, [e, s, y, d, m, t, o, T, k, M]), R = L(() => {
    n && k.delete(n);
  }, [n, k]);
  return {
    loading: i,
    loaded: (s == null ? void 0 : s.readerItemId) === n ? s : null,
    history: l,
    draft: d,
    setDraft: N,
    reason: m,
    setReason: S,
    saving: y,
    status: b,
    issues: w,
    save: P,
    discardDraft: R
  };
}
const Gl = "reader-inline-edit";
function Sy({ text: e }) {
  const [t, n] = A("");
  return O(() => {
    if (!/\$|\\\(|\\\[/.test(e)) {
      n("");
      return;
    }
    let r = !0;
    const o = window.setTimeout(() => {
      const s = Jl(e);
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
function Ty({
  target: e,
  page: t,
  edit: n,
  showSource: r,
  regions: o,
  jumpToBlock: s
}) {
  var R;
  const a = e.itemId, i = ky({
    port: n.available && !n.blockedReason ? n.port : null,
    jobId: n.ownerJobId,
    readerItemId: a,
    memory: n.memory,
    onSaved: n.markSaved
  }), [c, l] = A(!1), [u, d] = A(!1), f = I(null), m = Xg(e.rect, t), S = j(() => Wg(o), [o]), y = S.indexOf(a), { loaded: p } = i, b = i.saving || i.loading, v = n.blockedReason, w = !p || i.draft === p.current, { close: g, select: k } = n, M = L((E) => {
    const x = S[y + E];
    x && (k(x), s == null || s(x));
  }, [S, y, k, s]), T = L(() => {
    i.discardDraft(), g();
  }, [i, g]), N = L(async (E, x) => {
    await i.save(E, x) && g();
  }, [i, g]);
  O(() => {
    const E = (x) => {
      !x.altKey || x.key !== "ArrowUp" && x.key !== "ArrowDown" || (x.preventDefault(), M(x.key === "ArrowUp" ? -1 : 1));
    };
    return window.addEventListener("keydown", E), () => window.removeEventListener("keydown", E);
  }, [M]), Ie(() => {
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
        className: `${Gl} is-${m.mode}`,
        style: P,
        role: "group",
        "aria-label": `改第 ${((R = n.target) == null ? void 0 : R.page) || "?"} 页这一段译文`,
        "data-inline-edit-id": a,
        "data-inline-edit-mode": m.mode,
        onPointerDown: (E) => E.stopPropagation(),
        children: [
          r && (p != null && p.source) ? /* @__PURE__ */ h(
            G,
            {
              className: `reader-inline-edit-source${c ? " is-open" : ""}`,
              "data-block-edit-source": "true",
              title: c ? "收起原文" : "展开原文",
              onClick: () => l((E) => !E),
              children: p.source
            }
          ) : null,
          v ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note is-blocked", "data-block-edit-blocked": "true", children: v }) : null,
          i.loading ? /* @__PURE__ */ h("p", { className: "reader-inline-edit-note", children: "正在读这一段…" }) : null,
          p ? /* @__PURE__ */ h(
            Jn,
            {
              ref: f,
              id: "reader-block-edit-text",
              className: "reader-inline-edit-text",
              rows: 2,
              value: i.draft,
              disabled: b || !!v,
              "aria-label": "译文",
              autoFocus: !0,
              onChange: (E) => i.setDraft(E.target.value),
              onKeyDown: (E) => {
                E.key === "Enter" && (E.metaKey || E.ctrlKey) ? (E.preventDefault(), w || N()) : E.key === "Escape" && (E.preventDefault(), T());
              }
            }
          ) : null,
          p ? /* @__PURE__ */ h(Sy, { text: i.draft }) : null,
          /* @__PURE__ */ $("div", { className: "reader-inline-edit-toolbar", children: [
            /* @__PURE__ */ h($t, { className: "reader-inline-edit-step", size: "sm", label: "上一段（Alt+↑）", disabled: y <= 0, onClick: () => M(-1), children: /* @__PURE__ */ h(Pf, { ...Re, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h($t, { className: "reader-inline-edit-step", size: "sm", label: "下一段（Alt+↓）", disabled: y < 0 || y >= S.length - 1, onClick: () => M(1), children: /* @__PURE__ */ h(If, { ...Re, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(
              Gn,
              {
                size: "sm",
                className: "reader-inline-edit-reason",
                value: i.reason,
                placeholder: "原因（可不填）",
                "aria-label": "修改原因",
                disabled: b || !!v || !p,
                onChange: (E) => i.setReason(E.target.value),
                onKeyDown: (E) => {
                  Vr(E.nativeEvent) || (E.key === "Enter" ? (E.preventDefault(), w || N()) : E.key === "Escape" && (E.preventDefault(), T()));
                }
              }
            ),
            i.history.length ? /* @__PURE__ */ $(
              G,
              {
                className: "reader-inline-edit-act",
                variant: "ghost",
                size: "sm",
                "aria-expanded": u,
                "data-block-edit-action": "history",
                onClick: () => d((E) => !E),
                children: [
                  /* @__PURE__ */ h(Nf, { ...Re, "aria-hidden": !0 }),
                  i.history.length - 1
                ]
              }
            ) : null,
            /* @__PURE__ */ h(G, { className: "reader-inline-edit-act", variant: "ghost", size: "sm", "data-block-edit-action": "cancel", onClick: T, children: "取消" }),
            /* @__PURE__ */ h(
              G,
              {
                className: "reader-inline-edit-act",
                variant: "primary",
                size: "sm",
                "data-block-edit-action": "save",
                disabled: b || !!v || w || !i.draft.trim(),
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
          u && p && i.history.length ? /* @__PURE__ */ h("ol", { className: "reader-inline-edit-history", "aria-label": "修订历史", children: i.history.map((E, x) => {
            const _ = E.text === p.current, D = [Bg(E.ts), E.label].filter(Boolean).join(" · ");
            return /* @__PURE__ */ $("li", { "data-block-edit-history": E.label, "data-current": _ ? "true" : void 0, children: [
              /* @__PURE__ */ $("div", { className: "reader-inline-edit-history-meta", children: [
                /* @__PURE__ */ $("span", { children: [
                  D,
                  _ ? "（现在用的）" : "",
                  E.reason ? ` · ${E.reason}` : ""
                ] }),
                _ ? null : /* @__PURE__ */ h(
                  G,
                  {
                    className: "reader-inline-edit-act",
                    variant: "ghost",
                    size: "sm",
                    "data-block-edit-action": "restore",
                    disabled: b || !!v,
                    onClick: () => {
                      N(E.text, `回到「${D.replace(" · ", " ")}」那一版`);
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
const li = 6e3;
function Zl(e, t = 0.012) {
  const n = Math.max(0, e.left - t), r = Math.max(0, e.top - t), o = Math.min(1, e.left + e.width + t), s = Math.min(1, e.top + e.height + t);
  return { left: n, top: r, width: o - n, height: s - r };
}
function Ql(e, t, n, r) {
  const o = e.width * t.width, s = e.height * t.height;
  let a = n * r / Math.max(1, o);
  const i = Math.max(o, s) * a;
  return i > li && (a *= li / i), {
    scale: a,
    offsetX: -e.left * t.width * a,
    offsetY: -e.top * t.height * a,
    canvasWidth: Math.max(1, Math.round(o * a)),
    canvasHeight: Math.max(1, Math.round(s * a)),
    /** 显示高度（CSS 像素），按区域的宽高比。 */
    cssHeight: Math.round(n * (s / Math.max(1, o)))
  };
}
function Qn({
  pdf: e,
  page: t,
  region: n,
  cssWidth: r,
  className: o,
  label: s
}) {
  const a = I(null), [i, c] = A({ status: "loading", cssHeight: 0 }), l = `${t}:${n.left}:${n.top}:${n.width}:${n.height}:${Math.round(r)}`;
  return O(() => {
    let u = !1, d = null;
    return c((f) => ({ status: "loading", cssHeight: f.cssHeight })), (async () => {
      try {
        const f = await e.getPage(t);
        if (u) return;
        const m = f.getViewport({ scale: 1 }), S = Math.min(3, Math.max(1, globalThis.devicePixelRatio || 1)), y = Ql(n, m, r, S), p = a.current, b = p == null ? void 0 : p.getContext("2d");
        if (!p || !b) return;
        p.width = y.canvasWidth, p.height = y.canvasHeight, c({ status: "loading", cssHeight: y.cssHeight });
        const v = f.getViewport({ scale: y.scale, offsetX: y.offsetX, offsetY: y.offsetY }), w = f.render({ canvasContext: b, viewport: v });
        d = w, await w.promise, u || c({ status: "ready", cssHeight: y.cssHeight });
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
const Ey = 1600, Yr = { left: 0, top: 0, width: 1, height: 1 };
function eu(e) {
  return new Promise((t, n) => {
    e.toBlob((r) => r ? t(r) : n(new Error("截图没出来")), "image/png");
  });
}
function My(e, t, n) {
  if (e.width <= 0 || e.height <= 0) return null;
  const r = (l) => Math.min(1, Math.max(0, (l - e.left) / e.width)), o = (l) => Math.min(1, Math.max(0, (l - e.top) / e.height)), s = Math.min(r(t.x), r(n.x)), a = Math.max(r(t.x), r(n.x)), i = Math.min(o(t.y), o(n.y)), c = Math.max(o(t.y), o(n.y));
  return a - s < 0.02 || c - i < 0.02 ? null : { left: s, top: i, width: a - s, height: c - i };
}
async function xy(e, t, n = Yr, r = Ey) {
  const o = await e.getPage(t), s = Ql(n, o.getViewport({ scale: 1 }), r, 1), a = document.createElement("canvas");
  a.width = s.canvasWidth, a.height = s.canvasHeight;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.fillStyle = "#fff", i.fillRect(0, 0, a.width, a.height), await o.render({ canvasContext: i, viewport: o.getViewport({ scale: s.scale, offsetX: s.offsetX, offsetY: s.offsetY }) }).promise, eu(a);
}
async function Ry(e, t = Yr) {
  const n = Math.round(t.left * e.width), r = Math.round(t.top * e.height), o = Math.max(1, Math.round(t.width * e.width)), s = Math.max(1, Math.round(t.height * e.height)), a = document.createElement("canvas");
  a.width = o, a.height = s;
  const i = a.getContext("2d");
  if (!i) throw new Error("截图没出来");
  return i.drawImage(e, n, r, o, s, 0, 0, o, s), eu(a);
}
function Py(e, t) {
  return t.left === 0 && t.top === 0 && t.width === 1 && t.height === 1 ? `第${e}页.png` : `第${e}页-截图.png`;
}
function tu(e) {
  var r;
  if (!e) return null;
  const t = /<svg([^>]*)>([\s\S]*)<\/svg>/i.exec(e);
  if (!t) return null;
  const n = (r = /viewBox="([^"]+)"/i.exec(t[1])) == null ? void 0 : r[1];
  return n ? { viewBox: n, inner: t[2] } : null;
}
const Sn = /* @__PURE__ */ new Map(), Iy = 512;
function ui(e) {
  let t = Sn.get(e);
  if (!t && (t = rh(e, !1).then(tu), Sn.set(e, t), Sn.size > Iy)) {
    const n = Sn.keys().next().value;
    n !== void 0 && Sn.delete(n);
  }
  return t;
}
function Ny(e) {
  var n;
  let t = e.querySelector('g[data-mml-node="math"]');
  for (; t && t.children.length === 1 && ((n = t.firstElementChild) != null && n.hasAttribute("data-mml-node")); ) t = t.firstElementChild;
  return t ? [...t.children] : [];
}
const di = "rgb(40, 110, 215)", Ay = 70, _y = 1400, Ly = 520, $y = () => {
  var e;
  try {
    return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(prefers-reduced-motion: reduce)").matches) ?? !1;
  } catch {
    return !1;
  }
};
function Cy(e) {
  if ($y() || typeof e.animate != "function") return;
  const t = Ny(e), n = Math.min(220, 1200 / Math.max(1, t.length));
  t.forEach((r, o) => {
    var s;
    (s = r.animate) == null || s.call(
      r,
      [{ opacity: 0, transform: "translate(0px, -600px)" }, { opacity: 1, transform: "translate(0px, 0px)" }],
      { duration: 460, delay: o * n, easing: "cubic-bezier(.2, .75, .25, 1)", fill: "backwards" }
    );
  }), e.animate(
    [{ color: di }, { color: di, offset: 0.75 }, { color: "currentColor" }],
    { duration: t.length * n + 900, easing: "ease-out" }
  );
}
function Oy(e, t, n) {
  return !t || !n ? ui(e) : n(t).then((r) => tu(r) ?? ui(e));
}
function Dy({ page: e, width: t, height: n, fontFamily: r, arrivedAt: o, charRise: s = !1, loadMath: a, fontByKey: i, findTerm: c = "", textMarks: l }) {
  const u = j(() => {
    const p = /* @__PURE__ */ new Map(), b = [...e.blocks, ...e.tables.flatMap((v) => v.blocks)];
    for (const v of b) for (const w of v.lines) for (const g of w.items) "tex" in g && p.set(g.tex, g.svg);
    return [...p];
  }, [e]), [d, f] = A(() => /* @__PURE__ */ new Map());
  O(() => {
    let p = !0;
    return Promise.all(u.map(async ([b, v]) => [b, await Oy(b, v, a)])).then((b) => {
      p && f(new Map(b));
    }), () => {
      p = !1;
    };
  }, [u, a]);
  const m = Date.now() - o < 1500, S = I(null);
  O(() => {
    const p = S.current;
    if (!s || !p || typeof IntersectionObserver > "u") return;
    const b = [...p.querySelectorAll(".reader-layout-block")];
    for (const g of b) g.removeAttribute("data-risen");
    const v = /* @__PURE__ */ new Set(), w = new IntersectionObserver((g) => {
      for (const k of g) {
        if (!k.isIntersecting) continue;
        const M = k.target;
        M.setAttribute("data-risen", "run"), w.unobserve(M);
        const T = M.querySelectorAll(".reader-layout-line").length, N = setTimeout(() => {
          v.delete(N), M.setAttribute("data-risen", "done");
        }, Math.min(T * Ay, _y) + Ly + 100);
        v.add(N);
      }
    }, { threshold: 0.2 });
    for (const g of b) w.observe(g);
    return () => {
      w.disconnect();
      for (const g of v) clearTimeout(g);
    };
  }, [s, e]);
  const y = (p) => {
    var b;
    `${((b = globalThis.getSelection) == null ? void 0 : b.call(globalThis)) || ""}`.trim() || Cy(p.currentTarget);
  };
  return /* @__PURE__ */ $(
    "svg",
    {
      ref: S,
      className: `reader-layout-page${s ? " is-char-rise" : ""}`,
      "data-html-page": e.index + 1,
      viewBox: `0 0 ${e.width} ${e.height}`,
      width: t,
      height: n,
      preserveAspectRatio: "none",
      style: { fontFamily: r },
      children: [
        e.erase.map((p, b) => /* @__PURE__ */ h("rect", { x: p.rect[0], y: p.rect[1], width: p.rect[2] - p.rect[0], height: p.rect[3] - p.rect[1], fill: yn(p.fill) }, `erase:${b}`)),
        e.covers.map((p, b) => /* @__PURE__ */ h(
          "rect",
          {
            x: p.rect[0],
            y: p.rect[1],
            width: p.rect[2] - p.rect[0],
            height: p.rect[3] - p.rect[1],
            fill: yn(p.fill)
          },
          `${p.block}:${b}`
        )),
        e.tables.flatMap((p) => [
          ...(p.cover ? [p.cover] : []).map((b) => /* @__PURE__ */ h("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: yn(b.fill) }, `${p.id}:cover`)),
          ...p.rules.map((b, v) => /* @__PURE__ */ h("rect", { x: b.rect[0], y: b.rect[1], width: b.rect[2] - b.rect[0], height: b.rect[3] - b.rect[1], fill: yn(b.fill) }, `${p.id}:rule:${v}`))
        ]),
        [...e.blocks, ...e.tables.flatMap((p) => p.blocks)].map((p, b) => {
          const v = yn(p.color);
          return /* @__PURE__ */ h(
            "g",
            {
              className: `reader-layout-block${m ? " is-arriving" : ""}`,
              "data-html-block": p.id,
              fill: v,
              fontSize: p.fontSize,
              fontWeight: p.weight === "bold" ? 700 : 400,
              style: { "--reader-html-order": b, color: v },
              children: p.lines.map((w, g) => /* @__PURE__ */ $("g", { className: "reader-layout-line", style: { "--l": g }, children: [
                c ? By(w, c).map(([k, M], T) => /* @__PURE__ */ h(
                  "rect",
                  {
                    className: "reader-layout-find-mark",
                    x: k,
                    y: w.baseline - p.fontSize * 0.9,
                    width: M - k,
                    height: p.fontSize * 1.2,
                    rx: p.fontSize * 0.15
                  },
                  `find:${T}`
                )) : null,
                w.items.map((k, M) => {
                  const T = `${g}:${M}`;
                  if ("tex" in k) {
                    const N = d.get(k.tex);
                    if (!N) return null;
                    const P = qh(k, w.baseline, p.fontSize);
                    return /* @__PURE__ */ h(
                      "svg",
                      {
                        className: "reader-layout-math",
                        x: k.x,
                        y: P.y,
                        width: P.width,
                        height: P.height,
                        viewBox: N.viewBox,
                        preserveAspectRatio: "none",
                        "data-tex": k.tex,
                        "data-baseline": w.baseline,
                        onClick: y,
                        dangerouslySetInnerHTML: { __html: N.inner }
                      },
                      T
                    );
                  }
                  return /* @__PURE__ */ h(
                    "text",
                    {
                      x: k.x,
                      y: w.baseline,
                      lang: k.mode === "dflt" ? "en" : "zh-Hans",
                      fontFamily: k.font && (i != null && i.get(k.font)) ? `"${i.get(k.font)}", ${r}` : void 0,
                      children: k.t
                    },
                    T
                  );
                }),
                l ? Fy(w, l, e.index + 1).map(({ mark: k, x0: M, x1: T }, N) => /* @__PURE__ */ $(
                  "g",
                  {
                    className: k.className,
                    ...k.attrs ?? {},
                    children: [
                      /* @__PURE__ */ h("rect", { className: "reader-layout-mark-hit", x: M, y: w.baseline - p.fontSize * 0.9, width: T - M, height: p.fontSize * 1.2 }),
                      /* @__PURE__ */ h("line", { className: "reader-layout-mark-line", x1: M, x2: T, y1: w.baseline + p.fontSize * 0.18, y2: w.baseline + p.fontSize * 0.18 })
                    ]
                  },
                  `mark:${N}`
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
function By(e, t) {
  const n = t.replace(/\s+/gu, " ").trim().toLowerCase();
  if (!n) return [];
  const { text: r } = Ks(e), o = r.toLowerCase(), s = [];
  for (let a = o.indexOf(n); a >= 0; a = o.indexOf(n, a + n.length))
    s.push(nu(e, a, a + n.length));
  return s;
}
function Ks(e) {
  const t = [];
  let n = "";
  for (const r of e.items)
    t.push(n.length), n += "tex" in r ? "\0" : r.t;
  return { text: n, starts: t };
}
function nu(e, t, n) {
  const { starts: r } = Ks(e), o = (a) => {
    const i = e.items[a + 1], c = e.items[a];
    return i ? i.x : Math.max(e.x + e.width, c.x);
  }, s = (a) => {
    let i = 0;
    for (let c = 0; c < r.length; c += 1) r[c] <= a && (i = c);
    return i;
  };
  return [e.items[s(t)].x, o(s(Math.max(t, n - 1)))];
}
function Fy(e, t, n) {
  if (!e.items.length) return [];
  const { text: r } = Ks(e);
  return t(r, { page: n, pane: "translated" }).filter((o) => o.end > o.start && o.start >= 0 && o.end <= r.length).map((o) => {
    const [s, a] = nu(e, o.start, o.end);
    return { mark: o, x0: s, x1: a };
  });
}
function Xs({ source: e, page: t, width: n, height: r, fontFamily: o, arrivedAt: s, charRise: a, backgroundPdf: i, findTerm: c, textMarks: l, coverWhileLoading: u = !1 }) {
  var w;
  const [d, f] = A(null), m = e.pages.has(t);
  O(() => {
    if (!m) return;
    let g = !0;
    return e.loadPage(t).then((k) => {
      g && f({ source: e, page: t, data: k });
    }), () => {
      g = !1;
    };
  }, [e, t, m]);
  const S = j(() => new Map(e.fonts.flatMap((g) => g.key ? [[g.key, g.family]] : [])), [e]), y = j(() => (g) => e.loadMath(g), [e]);
  if (!m) return null;
  if (!((d == null ? void 0 : d.source) === e && d.page === t)) return u ? /* @__PURE__ */ h("div", { className: "reader-layout-loading", "data-layout-loading": t, "aria-hidden": "true" }) : null;
  const b = d.data;
  if (!b) return null;
  const v = ((w = e.background) == null ? void 0 : w.pageFor(t)) ?? null;
  return /* @__PURE__ */ $(Ne, { children: [
    i && v ? /* @__PURE__ */ h(Qn, { pdf: i, page: v, region: Yr, cssWidth: n, className: "reader-layout-background", label: "底图" }) : null,
    /* @__PURE__ */ h(
      Dy,
      {
        page: b,
        width: n,
        height: r,
        fontFamily: o,
        arrivedAt: s,
        charRise: a,
        loadMath: y,
        fontByKey: S,
        findTerm: c,
        textMarks: l
      }
    )
  ] });
}
const ru = Wt(null), ou = Wt(null);
function zy({ value: e, hud: t, children: n }) {
  return /* @__PURE__ */ h(ru.Provider, { value: e, children: /* @__PURE__ */ h(ou.Provider, { value: t, children: n }) });
}
function tt() {
  return kt(ru);
}
function mn() {
  return kt(ou);
}
const su = 1.414;
function Hy({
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
  onHoverRegion: S,
  liveTranslationLayout: y,
  liveTranslationPage: p,
  showLiveTranslation: b = r === "source",
  liveTranslationMissing: v = !1
}) {
  var Ee, Ae;
  const w = tt(), g = w == null ? void 0 : w.revisedBlocks, k = w == null ? void 0 : w.blockEdit, M = k == null ? void 0 : k.pendingEdits, T = w == null ? void 0 : w.editBlock, N = (w == null ? void 0 : w.findTerm) || "", P = r === "translated" ? "translated" : w != null && w.compareVersion ? "compare" : "source", R = r === "translated" ? (w == null ? void 0 : w.translatedLayout) ?? null : null, E = !!(R != null && R.source.pages.has(e)), x = w == null ? void 0 : w.textMarks, _ = j(
    () => x ? ({ str: X }) => _g(X, x(X, { page: e, pane: P }), N) : N ? ({ str: X }) => xn(X, N) : void 0,
    [N, x, e, P]
  ), D = I(c ?? su), [C, H] = A(D.current);
  O(() => {
    c != null && Math.abs(c - D.current) >= 1e-3 && (D.current = c, H(c));
  }, [c]);
  const K = I(u);
  K.current = u;
  const Y = I(null), ne = I((X) => {
    var ae;
    Y.current = X, (ae = K.current) == null || ae.call(K, X);
  }).current, ee = I(null), Z = I(`${t}@${n}`);
  Ie(() => {
    const X = `${t}@${n}`;
    Z.current !== X && (Z.current = X, o && jy(Y.current, ee.current));
  }, [o, n, t]), O(() => {
    o || po(ee.current);
  }, [o]), O(() => () => po(ee.current), []);
  const he = Math.max(120, Math.floor(t * C)), pe = Math.max(he, Math.ceil(a || 0)), ke = rt(d, t, he), fe = j(
    () => Zg(f, t, he),
    [he, f, t]
  ), [ue, $e] = A(null), oe = typeof S == "function", de = oe ? m ?? null : ue, we = (X) => {
    oe ? X !== (m ?? null) && (S == null || S(X)) : $e((ae) => ae === X ? ae : X);
  }, W = j(
    () => fe.find((X) => X.itemId === de) || null,
    [de, fe]
  ), Q = r === "translated" && ((Ee = k == null ? void 0 : k.target) == null ? void 0 : Ee.itemId) || "", re = j(
    () => Q && fe.find((X) => X.itemId === Q) || null,
    [Q, fe]
  ), [ye, F] = A(!1), [B] = A(() => Qg()), V = o && !(w != null && w.pointerTaken) && (W == null ? void 0 : W.itemId) !== (re == null ? void 0 : re.itemId) ? W : null, ce = r === "translated" ? "translated" : "source", q = ey(V, { pane: ce, touch: ye, canEdit: !!T, canZoom: !!(w != null && w.zoomBlock), showId: B }), J = vy(Y, V, fe, t, q.length), se = (X) => {
    var Be, Pe, qe, Ue;
    if (X.pointerType === "touch") return;
    if (F(!1), w != null && w.pointerTaken) {
      we(null);
      return;
    }
    if (X.buttons !== 0) {
      we(null);
      return;
    }
    if ((Pe = (Be = X.target) == null ? void 0 : Be.closest) != null && Pe.call(Be, `.${Yl}`) || (Ue = (qe = X.target) == null ? void 0 : qe.closest) != null && Ue.call(qe, `.${Gl}`)) return;
    const ae = X.currentTarget.getBoundingClientRect(), be = X.clientX - ae.left, Me = X.clientY - ae.top;
    if (q.length && J && yy(J.rect, J.place, be, Me)) return;
    const Se = ai(fe, be, Me);
    we((Se == null ? void 0 : Se.itemId) || null);
  }, le = (X) => {
    if (X.pointerType === "mouse") return;
    F(!0);
    const ae = X.currentTarget.getBoundingClientRect(), be = ai(
      fe,
      X.clientX - ae.left,
      X.clientY - ae.top
    );
    we((be == null ? void 0 : be.itemId) || null);
  }, ve = (X) => {
    !Number.isFinite(X) || X <= 0 || Math.abs(D.current - X) < 1e-3 || (D.current = X, H(X), l == null || l(e, X));
  };
  return /* @__PURE__ */ $(
    "div",
    {
      ref: ne,
      [Ce]: e,
      [Le]: r,
      [jr]: he,
      className: Os,
      onPointerMoveCapture: se,
      onPointerDown: le,
      onDoubleClick: (X) => {
        const ae = w == null ? void 0 : w.zoomBlock;
        !ae || w != null && w.pointerTaken || !W || je(W.highlight.region) === "figure" && (X.preventDefault(), ae(W.itemId));
      },
      onPointerLeave: (X) => {
        X.pointerType === "mouse" && we(null);
      },
      style: {
        width: t,
        height: pe,
        minHeight: pe
      },
      children: [
        o ? /* @__PURE__ */ h(
          uf,
          {
            pageNumber: e,
            width: t,
            devicePixelRatio: n,
            renderTextLayer: s && !E,
            customTextRenderer: _,
            renderAnnotationLayer: !1,
            className: Ml,
            loading: /* @__PURE__ */ h(
              "div",
              {
                className: Ir,
                style: { width: t, height: he }
              }
            ),
            onLoadSuccess: (X) => {
              try {
                const ae = X.getViewport({ scale: 1 });
                if (ae.width > 0) {
                  const be = ae.height / ae.width;
                  ve(be);
                }
              } catch {
              }
              i == null || i();
            },
            onRenderSuccess: () => {
              po(ee.current), i == null || i();
            }
          }
        ) : /* @__PURE__ */ h(
          "div",
          {
            className: Ir,
            style: { width: t, height: he },
            "aria-hidden": !0
          }
        ),
        o ? /* @__PURE__ */ h("div", { ref: ee, className: "reader-react-pdf-kept-paint", "aria-hidden": "true" }) : null,
        ke ? /* @__PURE__ */ h(
          "div",
          {
            className: "reader-react-pdf-region-highlight",
            "data-reader-region-id": d == null ? void 0 : d.itemId,
            style: ke,
            "aria-hidden": "true"
          }
        ) : null,
        o && s && b ? /* @__PURE__ */ h(
          fy,
          {
            layoutPage: y,
            pageState: p,
            width: t,
            height: he
          }
        ) : null,
        o && b && v ? /* @__PURE__ */ h("div", { className: "reader-live-translation-page-note", role: "note", children: "这一页还没翻到，译好后会自动出现" }) : null,
        o && r === "translated" && (M != null && M.size) ? /* @__PURE__ */ h(my, { targets: fe, edits: M, width: t, excludeId: re == null ? void 0 : re.itemId }) : null,
        o && re && k ? /* @__PURE__ */ h(
          Ty,
          {
            target: re,
            page: { width: t, height: he },
            edit: k,
            showSource: !!(w != null && w.editShowsSource),
            regions: w == null ? void 0 : w.regions,
            jumpToBlock: w == null ? void 0 : w.jumpToBlock
          }
        ) : null,
        o && r === "translated" && (g != null && g.size) ? /* @__PURE__ */ h("div", { className: "reader-revised-markers", "aria-hidden": "true", children: fe.filter((X) => g.has(X.itemId)).map((X) => /* @__PURE__ */ h(
          "span",
          {
            className: "reader-revised-marker",
            "data-reader-revised-id": X.itemId,
            style: { left: X.rect.left, top: X.rect.top, height: X.rect.height }
          },
          X.itemId
        )) }) : null,
        o && R && E ? /* @__PURE__ */ h(
          Xs,
          {
            source: R.source,
            page: e,
            width: t,
            height: he,
            fontFamily: R.fontFamily,
            arrivedAt: 0,
            backgroundPdf: null,
            findTerm: N,
            textMarks: x,
            coverWhileLoading: !0
          }
        ) : null,
        (Ae = w == null ? void 0 : w.pageLayers) == null ? void 0 : Ae.map((X) => /* @__PURE__ */ h(Dr, { children: X.render({ page: e, width: t, height: he, pane: P, active: o }) }, X.id)),
        /* @__PURE__ */ h(
          ty,
          {
            target: V,
            pane: ce,
            words: q,
            rect: J == null ? void 0 : J.rect,
            place: J == null ? void 0 : J.place,
            touch: ye,
            revisedCount: W && (g == null ? void 0 : g.get(W.itemId)) || 0,
            onEdit: T,
            onZoom: w == null ? void 0 : w.zoomBlock
          }
        )
      ]
    }
  );
}
const Uy = un(Hy);
function jy(e, t) {
  if (!e || !t || t.firstChild) return;
  const n = e.querySelector(".react-pdf__Page__canvas");
  if (!n || !n.width || !n.height || n.style.visibility === "hidden") return;
  const r = e.ownerDocument.createElement("canvas");
  r.width = n.width, r.height = n.height;
  const o = r.getContext("2d");
  o && (o.drawImage(n, 0, 0), t.appendChild(r));
}
function po(e) {
  if (e != null && e.firstChild) {
    for (const t of Array.from(e.querySelectorAll("canvas")))
      t.width = 0, t.height = 0;
    e.replaceChildren();
  }
}
const go = 5, Wy = "120% 0px", qy = 120, Ky = "25% 0px";
let fi = 1;
const hi = /* @__PURE__ */ new WeakMap();
function Xy(e) {
  if (!e) return 0;
  const t = hi.get(e);
  if (t) return t;
  const n = fi;
  return fi += 1, hi.set(e, n), n;
}
function Vy() {
  const e = typeof window < "u" && window.devicePixelRatio || 1;
  return Math.max(1, Math.min(e, 2));
}
const Yy = cf(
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
    onDocument: S,
    onMissingPart: y,
    onLoadError: p,
    onNumPagesChange: b,
    activeRegion: v = null,
    regions: w = [],
    readerMetadata: g = null,
    hoveredRegionId: k = null,
    onHoverRegion: M,
    liveTranslation: T,
    showLiveTranslation: N = t === "source",
    liveTranslationPendingLabel: P = "",
    paneAction: R
  }, E) {
    yl();
    const { file: x, loading: _, error: D } = xh(n, r), C = `${n}\0${Xy(x)}`, H = I(C);
    H.current = C;
    const [K, Y] = A(null), ne = j(() => {
      const z = vh(x);
      if (!z) return null;
      if ("ranged" in z) {
        const te = gl(z.ranged, {
          onFailure: () => Y({ identity: C, retry: te.retry })
        });
        return { range: te };
      }
      return z;
    }, [x, n]), ee = (K == null ? void 0 : K.identity) === C ? K : null, [Z, he] = A(0), pe = Z > 0;
    O(() => {
      if (!(!ee || !y))
        return y(t, { opened: pe, retry: () => {
          Y(null), ee.retry();
        } }), () => y(t, null);
    }, [ee, y, pe, t]);
    const [ke, fe] = A(""), [ue, $e] = A(null), [oe, de] = A(480), we = I(null), W = I(0), Q = j(() => Vy(), []), re = j(() => ({
      cMapUrl: cn().resolvePdfjsVendorUrl("cmaps/"),
      cMapPacked: !0,
      standardFontDataUrl: cn().resolvePdfjsVendorUrl("standard_fonts/"),
      // 只对按段取的大文件起作用：要哪页取哪页，不在后台把整份取完（取完又是一整份在内存里）。
      rangeChunkSize: pl,
      disableAutoFetch: !0
    }), []);
    xs(E, () => ue, [ue]), O(() => {
      const z = (ge) => {
        W.current = ge, de(ge);
      }, te = (ge) => {
        const Oe = $m(ge, W.current);
        if (Oe !== "ignore") {
          if (we.current && clearTimeout(we.current), Oe === "immediate") {
            z(ge);
            return;
          }
          we.current = setTimeout(() => z(ge), zs);
        }
      }, ie = !!(c && c >= 80);
      te(ie ? c : (i == null ? void 0 : i.clientWidth) || 0);
      const _e = !ie && i && typeof ResizeObserver < "u" ? new ResizeObserver((ge) => {
        var Oe, Ke;
        te(((Ke = (Oe = ge[0]) == null ? void 0 : Oe.contentRect) == null ? void 0 : Ke.width) ?? i.clientWidth);
      }) : null;
      return _e && i && _e.observe(i), () => {
        _e == null || _e.disconnect(), we.current && clearTimeout(we.current);
      };
    }, [c, i, s]);
    const ye = j(
      () => Il(oe, o),
      [oe, o]
    ), [F, B] = A(() => /* @__PURE__ */ new Map()), [V, ce] = A(() => /* @__PURE__ */ new Set()), [q, J] = A(() => /* @__PURE__ */ new Set()), se = I(/* @__PURE__ */ new Map()), le = I(null), ve = I(null), [Ee, Ae] = A(() => /* @__PURE__ */ new Set()), X = I(/* @__PURE__ */ new Map()), ae = L((z, te) => {
      B((ie) => {
        if (ie.get(z) === te) return ie;
        const me = new Map(ie);
        return me.set(z, te), me;
      });
    }, []), be = L((z, te) => {
      const ie = se.current, me = ie.get(z), _e = [le.current, ve.current];
      if (me)
        for (const ge of _e)
          try {
            ge == null || ge.unobserve(me);
          } catch {
          }
      if (te) {
        ie.set(z, te);
        for (const ge of _e)
          try {
            ge == null || ge.observe(te);
          } catch {
          }
      } else
        ie.delete(z);
    }, []), Me = I(/* @__PURE__ */ new Map()), Se = L((z) => {
      const te = Me.current;
      let ie = te.get(z);
      return ie || (ie = (me) => be(z, me), te.set(z, ie)), ie;
    }, [be]);
    O(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = X.current, te = new IntersectionObserver(
        (ie) => {
          const { entering: me, leaving: _e } = vg(ie, (ge) => se.current.get(ge));
          if ((me.length || _e.length) && ce((ge) => {
            let Oe = null;
            for (const Ke of me)
              ge.has(Ke) || (Oe = Oe || new Set(ge), Oe.add(Ke));
            for (const Ke of _e)
              ge.has(Ke) && (Oe = Oe || new Set(ge), Oe.delete(Ke));
            return Oe || ge;
          }), me.length) {
            for (const ge of me) {
              const Oe = z.get(ge);
              Oe && (clearTimeout(Oe), z.delete(ge));
            }
            J((ge) => {
              let Oe = null;
              for (const Ke of me)
                ge.has(Ke) || (Oe = Oe || new Set(ge), Oe.add(Ke));
              return Oe || ge;
            });
          }
          for (const ge of _e)
            z.has(ge) || z.set(ge, setTimeout(() => {
              z.delete(ge), J((Oe) => {
                if (!Oe.has(ge)) return Oe;
                const Ke = new Set(Oe);
                return Ke.delete(ge), Ke;
              });
            }, qy));
        },
        { root: i, rootMargin: Wy, threshold: 0 }
      );
      le.current = te;
      for (const ie of se.current.values())
        try {
          te.observe(ie);
        } catch {
        }
      return () => {
        te.disconnect(), le.current === te && (le.current = null);
        for (const ie of z.values()) clearTimeout(ie);
        z.clear();
      };
    }, [i]), O(() => {
      if (typeof IntersectionObserver > "u") return;
      const z = new IntersectionObserver(
        (te) => {
          Ae((ie) => {
            let me = null;
            for (const _e of te) {
              const ge = Wr(_e.target);
              !Number.isFinite(ge) || _e.isIntersecting === ie.has(ge) || (me = me || new Set(ie), _e.isIntersecting ? me.add(ge) : me.delete(ge));
            }
            return me || ie;
          });
        },
        { root: i, rootMargin: Ky, threshold: 0 }
      );
      ve.current = z;
      for (const te of se.current.values())
        try {
          z.observe(te);
        } catch {
        }
      return () => {
        z.disconnect(), ve.current === z && (ve.current = null);
      };
    }, [i]);
    const Be = !!i && typeof IntersectionObserver < "u";
    Ie(() => {
      he(0), fe(""), ce(/* @__PURE__ */ new Set()), J(/* @__PURE__ */ new Set()), B(/* @__PURE__ */ new Map()), se.current.clear();
      const z = X.current;
      for (const te of z.values()) clearTimeout(te);
      z.clear(), b == null || b(0, t);
    }, [C, b, t]);
    const Pe = L(
      (z) => {
        if (H.current !== C) return;
        const te = z.numPages;
        he(te), fe(""), b == null || b(te, t), f == null || f({ numPages: te, pane: t }), S && typeof z.getPage == "function" && S(z, t), m && typeof z.getOutline == "function" && bg(z).then((ie) => {
          H.current === C && m(ie, t);
        }, () => {
        });
      },
      [C, f, m, S, b, t]
    ), qe = L(
      (z) => {
        if (H.current !== C) return;
        const te = (z == null ? void 0 : z.message) || "PDF 解析失败";
        fe(te), he(0), b == null || b(0, t), p == null || p(z, t);
      },
      [C, p, b, t]
    ), Ue = j(
      () => Z > 0 ? Array.from({ length: Z }, (z, te) => te + 1) : [],
      [Z]
    );
    O(() => {
      typeof IntersectionObserver < "u" || J(new Set(Ue));
    }, [Ue]);
    const it = j(
      () => nt(v, g, t),
      [v, g, t]
    ), Xe = j(() => {
      const z = /* @__PURE__ */ new Map();
      for (const te of w) {
        const ie = nt(te, g, t);
        if (!ie) continue;
        const me = z.get(ie.box.page) || [];
        me.push(ie), z.set(ie.box.page, me);
      }
      return z;
    }, [t, g, w]), Je = j(() => {
      const z = /* @__PURE__ */ new Set();
      if (!k) return z;
      for (const [te, ie] of Xe)
        ie.some((me) => me.itemId === k) && z.add(te);
      return z;
    }, [k, Xe]), Ge = j(() => {
      if (Z === 0) return /* @__PURE__ */ new Set();
      if (!s) return /* @__PURE__ */ new Set();
      if (!(!!i && typeof IntersectionObserver < "u")) return new Set(Ue);
      if (V.size === 0) {
        const me = Math.min(Z, go * 2 + 1);
        return new Set(Array.from({ length: me }, (_e, ge) => ge + 1));
      }
      const te = /* @__PURE__ */ new Set(), ie = l === "off" ? go : go * 2;
      for (const me of V)
        for (let _e = -ie; _e <= ie; _e++) {
          const ge = me + _e;
          ge >= 1 && ge <= Z && te.add(ge);
        }
      return te;
    }, [Z, Ue, i, s, V, l]), _t = !n || !!D || !!ke, U = n && (D || ke) || a;
    return /* @__PURE__ */ $(
      "section",
      {
        ref: $e,
        className: `reader-panel ${pt}${s ? "" : " is-hidden"}`,
        [Le]: t,
        "data-reader-engine": "react-pdf",
        "data-reader-visible": s ? "true" : "false",
        "data-live-translation-status": (T == null ? void 0 : T.jobStatus) || void 0,
        "aria-hidden": s ? void 0 : !0,
        "aria-label": t === "source" ? "原文 PDF" : "译文 PDF",
        children: [
          R ? /* @__PURE__ */ h("div", { className: "reader-react-pdf-pane-action", children: R }) : null,
          P ? /* @__PURE__ */ $("div", { className: "reader-live-translation-waiting", role: "status", children: [
            /* @__PURE__ */ h("span", { className: "reader-live-translation-waiting-dot", "aria-hidden": "true" }),
            /* @__PURE__ */ h("span", { children: P })
          ] }) : null,
          _t && !_ ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-empty", "data-reader-pdf-empty": t, children: U }) : null,
          _ ? /* @__PURE__ */ h("div", { className: "reader-empty reader-react-pdf-loading", "data-reader-pdf-loading": t, children: "正在加载 PDF…" }) : null,
          ne && !D ? /* @__PURE__ */ h(
            "div",
            {
              className: "reader-viewer-wrap reader-react-pdf-wrap",
              "data-reader-spread": l === "off" ? void 0 : l,
              style: l === "off" ? void 0 : { "--reader-spread-page-width": `${ye}px` },
              children: /* @__PURE__ */ h(
                df,
                {
                  file: ne,
                  loading: null,
                  error: null,
                  options: re,
                  onLoadSuccess: Pe,
                  onLoadError: qe,
                  className: "reader-react-pdf-document",
                  children: Ue.map((z) => {
                    if (Ge.has(z))
                      return /* @__PURE__ */ h(
                        Uy,
                        {
                          pane: t,
                          pageNumber: z,
                          width: ye,
                          devicePixelRatio: Q,
                          active: q.has(z),
                          textLayer: !Be || Ee.has(z),
                          syncedMinHeight: (u == null ? void 0 : u.get(z)) || 0,
                          onMetrics: d,
                          cachedAspect: F.get(z),
                          onAspectChange: ae,
                          sentinelRef: Se(z),
                          regionHighlight: (it == null ? void 0 : it.box.page) === z ? it : null,
                          regionTargets: Xe.get(z),
                          hoveredRegionId: k && Je.has(z) ? k : null,
                          onHoverRegion: M,
                          liveTranslationLayout: T == null ? void 0 : T.layoutByPage.get(z - 1),
                          liveTranslationPage: T == null ? void 0 : T.pagesByPage.get(z - 1),
                          showLiveTranslation: N,
                          liveTranslationMissing: jp(T, z - 1)
                        },
                        `${t}-${z}`
                      );
                    const ie = F.get(z) ?? su, me = Math.max(120, Math.floor(ye * ie)), _e = Math.max(me, Math.ceil((u == null ? void 0 : u.get(z)) || 0));
                    return /* @__PURE__ */ h(
                      "div",
                      {
                        ref: Se(z),
                        [Ce]: z,
                        [Le]: t,
                        [jr]: me,
                        className: `${Os} is-placeholder`,
                        style: {
                          width: ye,
                          height: _e,
                          minHeight: _e
                        },
                        children: /* @__PURE__ */ h(
                          "div",
                          {
                            className: Ir,
                            style: { width: ye, height: me },
                            "aria-hidden": !0
                          }
                        )
                      },
                      `${t}-${z}`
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
), mi = un(Yy), Jy = 2e3, Gy = 6, Zy = 500, pi = "reader-react-resizing";
function Qy(e, t, n = null, r = "") {
  const o = I({ basis: null, fit: null, layout: "" }), s = I(null);
  Ie(() => {
    const a = o.current;
    if (o.current = { basis: t, fit: n, layout: r }, !e || a.basis === null || t === null) return;
    const i = a.layout === r && a.fit !== null && n !== null && Math.abs(a.fit - n) >= 5e-4;
    if (Math.abs(a.basis - t) < 1 && !i) return;
    const c = s.current;
    c == null || c.stop();
    let l = c ? { pane: c.pane, progress: c.progress, started: c.started } : null;
    if (!l) {
      const T = eb(e), N = nn(e, T);
      if (!N) return;
      l = { pane: T, progress: N, started: performance.now() };
    }
    const { pane: u, progress: d, started: f } = l;
    let m = 0, S = null, y = e.scrollHeight, p = y, b = 0, v = f;
    const w = /* @__PURE__ */ new WeakMap(), g = typeof ResizeObserver > "u" ? null : new ResizeObserver((T) => {
      let N = !1;
      for (const P of T) {
        const R = Math.round(P.contentRect.height);
        w.has(P.target) && w.get(P.target) !== R && (N = !0), w.set(P.target, R);
      }
      N && Bt(e, d, "auto", u);
    }), k = () => {
      var T;
      S && clearTimeout(S), cancelAnimationFrame(m), g == null || g.disconnect(), e.classList.remove(pi);
      for (const N of gi) e.removeEventListener(N, k);
      ((T = s.current) == null ? void 0 : T.stop) === k && (s.current = null);
    }, M = () => {
      Bt(e, d, "auto", u);
      const T = e.scrollHeight;
      b = T === p ? b + 1 : 0, p = T;
      const N = performance.now() - v;
      b >= Gy && (T !== y || N > Zy) || N > Jy ? k() : m = requestAnimationFrame(M);
    };
    for (const T of gi) e.addEventListener(T, k, { passive: !0 });
    for (const T of Array.from(e.children)) g == null || g.observe(T);
    e.classList.add(pi), s.current = { ...l, stop: k }, S = setTimeout(() => {
      S = null, v = performance.now(), y = e.scrollHeight, p = y, b = 0, m = requestAnimationFrame(M);
    }, zs);
  }, [e, t, n, r]), O(() => () => {
    var a;
    return (a = s.current) == null ? void 0 : a.stop();
  }, []);
}
function eb(e) {
  for (const t of Array.from(e.querySelectorAll(`[${Ce}]`))) {
    const n = t.getBoundingClientRect();
    if (n.height >= 8 && n.width >= 8) return t.getAttribute(Le) || null;
  }
  return null;
}
const gi = ["wheel", "touchstart", "keydown", "pointerdown"], tb = 3;
function au(e, t) {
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
      if (Math.hypot(l, u) < tb) return;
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
function nb(e) {
  O(() => {
    if (e)
      return au(e, (t) => {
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
function rb(e, t) {
  const n = e.scrollWidth - e.clientWidth, r = t.scrollWidth - t.clientWidth;
  return n <= 1 ? null : r <= 1 ? 0 : Math.min(1, Math.max(0, e.scrollLeft / n)) * r;
}
function ob(e) {
  var t, n;
  return !!(e && ((t = e.classList) != null && t.contains(pt)) && ((n = e.hasAttribute) != null && n.call(e, Le)));
}
function sb(e, t) {
  O(() => {
    if (!e || !t) return;
    const n = /* @__PURE__ */ new WeakSet(), r = (o) => {
      const s = o.target;
      if (!ob(s) || s.classList.contains("is-hidden")) return;
      if (n.has(s)) {
        n.delete(s);
        return;
      }
      const a = Array.from(e.querySelectorAll(`.${pt}[${Le}]`));
      for (const i of a) {
        if (i === s || i.classList.contains("is-hidden")) continue;
        const c = rb(s, i);
        if (c === null || Math.abs(i.scrollLeft - c) < 1) continue;
        const l = i.scrollLeft;
        i.scrollLeft = c, Math.abs(i.scrollLeft - l) >= 0.5 && n.add(i);
      }
    };
    return e.addEventListener("scroll", r, { capture: !0, passive: !0 }), () => e.removeEventListener("scroll", r, { capture: !0 });
  }, [e, t]);
}
function ab(e, t, n = 32) {
  const { width: r, scrollWidth: o, scrollLeft: s } = e, a = o - r;
  if (!(t > 0) || !(r > 0) || a <= 1) return null;
  const i = Math.min(t, Math.max(n, r / o * t)), c = t - i, l = Math.min(1, Math.max(0, s / a));
  return { size: i, offset: c * l };
}
function ib(e, t, n, r) {
  const o = t - n, s = e.scrollWidth - e.width;
  return o <= 0 || s <= 0 ? 0 : r * s / o;
}
const yi = 12;
function Vs(e) {
  return Array.from(e.querySelectorAll(`.${pt}[${Le}]`)).filter((t) => !t.classList.contains("is-hidden") && t.clientWidth > 0);
}
function cb(e) {
  const t = e.getBoundingClientRect();
  return Vs(e).map((n) => {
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
function lb(e, t) {
  return e.length === t.length && e.every((n, r) => {
    const o = t[r];
    return n.pane === o.pane && Math.abs(n.left - o.left) < 0.5 && Math.abs(n.width - o.width) < 0.5 && Math.abs(n.scrollWidth - o.scrollWidth) < 0.5 && Math.abs(n.scrollLeft - o.scrollLeft) < 0.5;
  });
}
function ub(e, t) {
  return e ? Vs(e).find((n) => n.getAttribute(Le) === t) ?? null : null;
}
function db({ shellEl: e }) {
  const [t, n] = A([]), r = I(0), o = L(() => {
    !e || r.current || (r.current = requestAnimationFrame(() => {
      r.current = 0;
      const a = cb(e);
      n((i) => lb(i, a) ? i : a);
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
        for (const d of Vs(e))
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
  return s.length ? /* @__PURE__ */ h("div", { className: "reader-pane-scrollbars", "data-reader-pane-scrollbars": "true", children: s.map((a) => /* @__PURE__ */ h(fb, { metrics: a, shellEl: e }, a.pane)) }) : null;
}
function fb({ metrics: e, shellEl: t }) {
  const n = Math.max(0, e.width - yi * 2), r = ab(e, n), o = I(null);
  if (!r) return null;
  const s = (f) => {
    const m = ub(t, e.pane);
    m && (m.scrollLeft = f);
  }, a = (f) => {
    var m, S;
    f.button === 0 && (f.preventDefault(), f.stopPropagation(), (S = (m = f.currentTarget).setPointerCapture) == null || S.call(m, f.pointerId), o.current = { startX: f.clientX, startScroll: e.scrollLeft, pointerId: f.pointerId });
  }, i = (f) => {
    const m = o.current;
    !m || m.pointerId !== f.pointerId || s(m.startScroll + ib(e, n, r.size, f.clientX - m.startX));
  }, c = (f) => {
    var m, S, y;
    ((m = o.current) == null ? void 0 : m.pointerId) === f.pointerId && (o.current = null, (y = (S = f.currentTarget).releasePointerCapture) == null || y.call(S, f.pointerId));
  }, l = (f) => {
    if (f.button !== 0 || f.target !== f.currentTarget) return;
    f.preventDefault();
    const m = f.currentTarget.getBoundingClientRect(), S = f.clientX - m.left, y = e.width * 0.8;
    s(e.scrollLeft + (S < r.offset ? -y : y));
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
      style: { left: e.left + yi, width: n },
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
function iu(e) {
  const t = new Date(e);
  if (!e || Number.isNaN(t.getTime())) return "";
  const n = (r) => `${r}`.padStart(2, "0");
  return `${t.getMonth() + 1}月${t.getDate()}日 ${n(t.getHours())}:${n(t.getMinutes())}`;
}
function hb(e) {
  const t = e.indexOf(" · ");
  return t > 0 ? { engine: e.slice(0, t), model: e.slice(t + 3) } : { engine: "", model: e };
}
function mb({ compare: e, onDone: t }) {
  return /* @__PURE__ */ $("div", { className: "reader-version-compare-menu", role: "dialog", "aria-label": "选一份译文放在左边对照", children: [
    /* @__PURE__ */ h("p", { className: "reader-version-compare-hint", children: "选一份放在左边，和右边正在读的这份逐段对着看。" }),
    /* @__PURE__ */ h("ol", { className: "reader-version-compare-list", children: [...e.versions].reverse().map((n) => {
      var a;
      const r = n.versionId === e.readingVersionId, o = ((a = e.compared) == null ? void 0 : a.versionId) === n.versionId, s = e.loading === n.versionId;
      return /* @__PURE__ */ h("li", { children: /* @__PURE__ */ $(
        G,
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
            /* @__PURE__ */ h("span", { className: "reader-version-compare-time", children: iu(n.createdAt) }),
            r ? /* @__PURE__ */ h("span", { className: "reader-version-compare-tag", children: "正在读" }) : null,
            o ? /* @__PURE__ */ h(Mr, { ...Re, "aria-hidden": !0 }) : null,
            s ? /* @__PURE__ */ h(Af, { ...Re, className: "reader-version-compare-spin", "aria-hidden": !0 }) : null
          ]
        }
      ) }, n.versionId);
    }) }),
    e.error ? /* @__PURE__ */ h("p", { className: "reader-version-compare-error", role: "alert", children: e.error }) : null,
    e.compared ? /* @__PURE__ */ $("div", { className: "reader-version-compare-actions", children: [
      /* @__PURE__ */ $(
        G,
        {
          className: "reader-version-compare-adopt",
          title: "以后阅读就用左边这份（和书详情「译文版本」里选的一样）",
          onClick: () => {
            e.adopt(), t();
          },
          children: [
            /* @__PURE__ */ h(Mr, { ...Re, "aria-hidden": !0 }),
            "用左边这份"
          ]
        }
      ),
      /* @__PURE__ */ $(
        G,
        {
          className: "reader-version-compare-close",
          title: "左栏换回原文",
          onClick: () => {
            e.clear(), t();
          },
          children: [
            /* @__PURE__ */ h(Tt, { ...Re, "aria-hidden": !0 }),
            "退出对比"
          ]
        }
      )
    ] }) : null
  ] });
}
function bi({ role: e, name: t, createdAt: n }) {
  const { engine: r, model: o } = hb(t), s = [e === "compare" ? "对比" : "正在读", r, iu(n)].filter(Boolean).join(" · ");
  return /* @__PURE__ */ $("div", { className: `reader-version-watermark is-${e}`, "data-version-watermark": e, children: [
    /* @__PURE__ */ h("em", { children: "RetainPDF" }),
    /* @__PURE__ */ h("strong", { children: o }),
    /* @__PURE__ */ h("span", { children: s })
  ] });
}
function pb({
  shellEl: e,
  left: t,
  right: n
}) {
  const [r, o] = A({ source: null, translated: null });
  return Ie(() => {
    if (!e) return;
    const s = () => {
      const i = e.getBoundingClientRect(), c = (l) => {
        const u = e.querySelector(`[${Le}="${l}"]`), d = u == null ? void 0 : u.getBoundingClientRect();
        return d && d.width > 0 ? { x: Math.round(d.left + d.width / 2), top: Math.round(i.top + 14) } : null;
      };
      o({ source: c("source"), translated: c("translated") });
    };
    s();
    const a = typeof ResizeObserver > "u" ? null : new ResizeObserver(s);
    return a == null || a.observe(e), e.querySelectorAll(`[${Le}]`).forEach((i) => a == null ? void 0 : a.observe(i)), window.addEventListener("resize", s), e.addEventListener("scroll", s, { passive: !0 }), () => {
      a == null || a.disconnect(), window.removeEventListener("resize", s), e.removeEventListener("scroll", s);
    };
  }, [e]), /* @__PURE__ */ $("div", { className: "reader-version-watermarks", "aria-hidden": "true", children: [
    r.source ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.source.x, top: r.source.top }, children: /* @__PURE__ */ h(bi, { role: "compare", ...t }) }) : null,
    r.translated ? /* @__PURE__ */ h("div", { className: "reader-version-watermark-slot", style: { left: r.translated.x, top: r.translated.top }, children: /* @__PURE__ */ h(bi, { role: "reading", ...n }) }) : null
  ] });
}
const gb = () => () => {
}, wi = () => null;
function yb({
  mode: e,
  compareMode: t,
  showSource: n,
  showTranslated: r,
  markdownSplit: o,
  overlayOnSource: s = !1
}) {
  return { mode: e, compareMode: t, showSource: n, showTranslated: r };
}
function cu(e, t, n = e * 2, r = 0, o = 0) {
  return t ? !Number.isFinite(e) || e <= 0 ? n : r > 0 ? Math.min(e + r + o, n) : e * 2 : o > 0 && e > 0 ? Math.min(e + o, n) : e;
}
function bb(e) {
  return e ? e.connection === "terminal" && e.jobStatus === "failed" ? e.pagesByPage.size > 0 ? `翻译已暂停，已保留 ${e.pagesByPage.size} 页译文` : "翻译已暂停，原始 PDF 仍可阅读" : e.connection === "terminal" && ["cancelled", "canceled"].includes(e.jobStatus) ? e.pagesByPage.size > 0 ? `翻译已取消，已保留 ${e.pagesByPage.size} 页译文` : "翻译已取消，原始 PDF 仍可阅读" : e.pagesByPage.size > 0 ? "" : e.connection === "unavailable" ? e.error || "实时译文暂不可用，原始 PDF 仍可阅读" : e.error ? e.error : e.layoutByPage.size === 0 ? "正在完成 OCR，译文将在这里逐页出现" : "版面已就绪，正在等待首个译文页面" : "";
}
function wb(e) {
  const t = tt(), {
    markdownSplit: n = !1,
    assistantSplit: r = !1,
    fixedPanelWidth: o = 0,
    keptWidth: s = 0,
    fit: a = null,
    liveTranslation: i,
    paneComposition: c
  } = e, l = (c == null ? void 0 : c.visibleMode) ?? e.mode ?? "compare", u = (c == null ? void 0 : c.compareMode) ?? e.compareMode ?? l === "compare", d = (c == null ? void 0 : c.showSource) ?? e.showSource ?? !0, f = (c == null ? void 0 : c.showTranslated) ?? e.showTranslated ?? (l === "compare" || l === "translated"), m = (c == null ? void 0 : c.overlayOnSource) ?? e.overlayOnSource ?? !1, S = e.bindShell ?? (t == null ? void 0 : t.bindShell), y = e.shellEl ?? (t == null ? void 0 : t.shellEl) ?? null, p = e.userZoom ?? (t == null ? void 0 : t.userZoom) ?? At, b = u ? "off" : e.spread ?? (t == null ? void 0 : t.spread) ?? "off", v = e.shellWidth ?? (t == null ? void 0 : t.shellWidth) ?? 0, w = e.rowHeights ?? (t == null ? void 0 : t.rowHeights), g = e.mountSource ?? (t == null ? void 0 : t.mountSource) ?? !1, k = e.mountTranslated ?? (t == null ? void 0 : t.mountTranslated) ?? !1, M = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, T = (t == null ? void 0 : t.compareVersion) ?? null, N = (T == null ? void 0 : T.url) ?? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "", P = (t == null ? void 0 : t.translatedLayout) ?? null, R = P ? e.sourceUrl ?? (t == null ? void 0 : t.sourceUrl) ?? "" : e.translatedUrl ?? (t == null ? void 0 : t.translatedUrl) ?? "", E = T ? null : e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null, x = P ? e.sourceFile ?? (t == null ? void 0 : t.sourceFile) ?? null : e.translatedFile ?? (t == null ? void 0 : t.translatedFile) ?? null, _ = e.onMetrics ?? (t == null ? void 0 : t.onMetrics), D = e.onNumPagesChange ?? (t == null ? void 0 : t.onNumPagesChange), C = t == null ? void 0 : t.onPdfOutline, H = t == null ? void 0 : t.onPdfDocument, K = e.activeRegion ?? (t == null ? void 0 : t.activeRegion), Y = e.regions ?? (t == null ? void 0 : t.regions) ?? [], ne = e.readerMetadata ?? (t == null ? void 0 : t.readerMetadata), ee = (t == null ? void 0 : t.regionHover) ?? null, [Z, he] = A(null), pe = qt(
    ee ? ee.subscribe : gb,
    ee ? () => ee.get().itemId : wi,
    ee ? () => ee.get().itemId : wi
  ), ke = ee ? pe : Z, fe = L((re) => {
    ee ? ee.set(re, "pdf") : he(re);
  }, [ee]), ue = yb({
    mode: l,
    compareMode: u,
    showSource: d,
    showTranslated: f,
    markdownSplit: n,
    overlayOnSource: m
  }), oe = Number.isFinite(v) && v > 0 ? cu(
    v,
    // 对照时两栏分书页区，按书页区算（50% = 一栏）；单栏才按两倍算（50% = 铺满剩下的那一栏）。
    // 双页同对照：50% 是一页占书页区一半，两页正好铺满。
    (n || r) && !ue.compareMode && b === "off",
    typeof document > "u" ? v * 2 : document.documentElement.clientWidth,
    o,
    // 翻译还在跑时点「对照」只有一栏，也按对照算。
    l !== "compare" && b === "off" ? s : 0
  ) : null;
  Qy(y, oe, a, `${ue.mode}:${b}`), sb(y, ue.compareMode), nb(y);
  const [de, we] = A({}), W = L((re, ye) => {
    we((F) => ({ ...F, [re]: ye }));
  }, []), Q = [ue.showSource && de.source, ue.showTranslated && de.translated].filter((re) => !!re);
  return /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ $(
      "div",
      {
        ref: S,
        className: Cs,
        "data-reader-region-count": Y.length,
        "data-reader-structured-region-count": Y.filter(Br).length,
        "data-reader-metadata-ready": ne ? "true" : "false",
        children: [
          /* @__PURE__ */ $(
            "main",
            {
              className: `${$s} reader-mode-${ue.mode}`,
              "data-reader-mode": ue.compareMode ? l : n ? "markdown-split" : r ? "assistant-split" : l,
              children: [
                g ? /* @__PURE__ */ h(
                  mi,
                  {
                    pane: "source",
                    url: N,
                    preloadedFile: E,
                    userZoom: p,
                    visible: ue.showSource,
                    scrollRoot: y,
                    pageWidthOverride: oe,
                    spread: b,
                    rowHeights: ue.compareMode ? w : void 0,
                    onMetrics: _,
                    emptyLabel: M ? "源文件不可用：该文档没有可读取的源 PDF。" : "暂无原文 PDF",
                    onNumPagesChange: D,
                    onOutline: T ? void 0 : C,
                    onDocument: T ? void 0 : H,
                    onMissingPart: W,
                    activeRegion: K,
                    regions: (T == null ? void 0 : T.regions) ?? Y,
                    readerMetadata: ne,
                    hoveredRegionId: ke,
                    onHoverRegion: fe,
                    liveTranslation: m ? i : void 0,
                    showLiveTranslation: m,
                    liveTranslationPendingLabel: m ? bb(i) : "",
                    paneAction: m && ue.showTranslated ? /* @__PURE__ */ $(Ne, { children: [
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
                k ? /* @__PURE__ */ h(
                  mi,
                  {
                    pane: "translated",
                    url: R,
                    preloadedFile: x,
                    userZoom: p,
                    visible: ue.showTranslated,
                    scrollRoot: y,
                    pageWidthOverride: oe,
                    spread: b,
                    rowHeights: ue.compareMode ? w : void 0,
                    onMetrics: _,
                    emptyLabel: "暂无译文 PDF",
                    onNumPagesChange: D,
                    onOutline: P ? void 0 : C,
                    onDocument: P ? void 0 : H,
                    onMissingPart: W,
                    activeRegion: K,
                    regions: Y,
                    readerMetadata: ne,
                    hoveredRegionId: ke,
                    onHoverRegion: fe,
                    liveTranslation: void 0,
                    showLiveTranslation: !1
                  },
                  P ? "translated-html" : "translated"
                ) : null
              ]
            }
          ),
          /* @__PURE__ */ h(db, { shellEl: y }),
          T ? /* @__PURE__ */ h(pb, { shellEl: y, left: T.left, right: T.right }) : null
        ]
      }
    ),
    Q.length ? /* @__PURE__ */ $("div", { className: "reader-pdf-missing", role: "alert", children: [
      /* @__PURE__ */ h("span", { children: Q.every((re) => re.opened) ? "这本书有一部分没读到，有的页会是空的" : "这本书没读到，可能是连接断了" }),
      /* @__PURE__ */ h(G, { variant: "ghost", size: "sm", onClick: () => Q.forEach((re) => re.retry()), children: "重试" })
    ] }) : null
  ] });
}
const vb = 72, sr = 1500, kb = 2e3, Sb = 1200;
function Tb(e, t) {
  return e - t < vb;
}
function Eb(e) {
  try {
    return e.matches(":focus-visible");
  } catch {
    return !1;
  }
}
function Mb(e, t) {
  const [n, r] = A(!0), o = I(null), s = I(!1), a = I(!1), i = L(() => {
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
    }, m = (k) => {
      k.pointerType !== "touch" && (Tb(k.clientY, d) ? s.current || (s.current = !0, i(), r(!0)) : s.current && (s.current = !1, c(sr)));
    }, S = () => {
      s.current && (s.current = !1, c(sr));
    }, y = (k) => {
      a.current = k.target instanceof Element && Eb(k.target), a.current && (i(), r(!0));
    }, p = (k) => {
      var N;
      const M = k.relatedTarget;
      if (M instanceof Node && ((N = e.current) != null && N.contains(M))) return;
      const T = a.current;
      a.current = !1, T && !s.current && c(sr);
    }, b = () => {
      s.current || (r(!0), c(sr));
    }, v = () => {
      a.current = !1;
    }, w = e.current;
    return c(kb), w == null || w.addEventListener("focusin", y), w == null || w.addEventListener("focusout", p), w == null || w.addEventListener("pointerdown", v), u.addEventListener("scroll", b, { capture: !0, passive: !0 }), u.addEventListener("pointerenter", f), u.addEventListener("pointermove", m, { passive: !0 }), u.addEventListener("pointerleave", S), window.addEventListener("resize", f), () => {
      i(), w == null || w.removeEventListener("focusin", y), w == null || w.removeEventListener("focusout", p), w == null || w.removeEventListener("pointerdown", v), u.removeEventListener("scroll", b, { capture: !0 }), u.removeEventListener("pointerenter", f), u.removeEventListener("pointermove", m), u.removeEventListener("pointerleave", S), window.removeEventListener("resize", f);
    };
  }, [e, i, c]);
  const l = I(t);
  return O(() => {
    l.current !== t && (l.current = t, !s.current && (r(!0), c(Sb)));
  }, [t, c]), n;
}
const xb = [
  { id: "source", label: "原文", Icon: Zc },
  { id: "compare", label: "对照", Icon: Qc },
  { id: "translated", label: "译文", Icon: el }
];
function Rb(e) {
  if (e.connection === "live") {
    const t = e.layoutByPage.size;
    return t > 0 ? `已译 ${e.pagesByPage.size} / ${t} 页` : `已译 ${e.pagesByPage.size} 页`;
  }
  return e.connection === "reconnecting" ? "实时译文 · 重连中" : e.connection === "unavailable" ? "实时译文 · 不可用" : e.connection === "terminal" ? e.jobStatus === "failed" ? "实时译文 · 已暂停" : e.jobStatus === "cancelled" || e.jobStatus === "canceled" ? "实时译文 · 已取消" : e.jobStatus === "succeeded" ? "实时译文 · 已完成" : "实时译文 · 已结束" : e.error || "实时译文 · 连接中";
}
function Pb(e) {
  return e.id === "translated" ? e.sourceViewOnly : e.id === "compare" ? !e.documentReady || e.sourceViewOnly && !e.liveTranslationAvailable : !1;
}
function Ib({ mode: e, documentReady: t, sourceViewOnly: n = !1, liveTranslation: r = null, onModeChange: o, study: s = null }) {
  const a = !!(s != null && s.on) && e === "translated", i = xb.map(({ id: c, label: l, Icon: u }) => {
    const d = Pb({ id: c, documentReady: t, sourceViewOnly: n, liveTranslationAvailable: !!r });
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
    Icon: _f,
    active: a,
    disabled: s.busy,
    title: s.error || (s.busy ? "正在换过去…" : "学习版：译文里夹着英文词，点词看意思"),
    pick: () => {
      s.choose(!0), o("translated");
    }
  }), i;
}
function Nb({ liveTranslation: e = null, completion: t = null }) {
  if (e) {
    const n = Rb(e.state);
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
            /* @__PURE__ */ h(Lf, { ...Te, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: n })
          ]
        }
      ),
      e.latestPage && e.onJumpToLatest && e.latestPage !== e.currentPage ? /* @__PURE__ */ $(
        G,
        {
          className: "reader-live-translation-toggle reader-live-jump",
          "aria-label": `跳到最新译好的第 ${e.latestPage} 页`,
          title: `跳到最新译好的第 ${e.latestPage} 页`,
          onClick: e.onJumpToLatest,
          children: [
            /* @__PURE__ */ h($f, { ...Te, "aria-hidden": !0 }),
            /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "跳到最新" })
          ]
        }
      ) : null
    ] });
  }
  return t ? /* @__PURE__ */ h("div", { className: "reader-live-strip", children: /* @__PURE__ */ $(
    G,
    {
      className: "reader-live-translation-toggle is-done",
      title: "翻译完成，左右对照看最终译文",
      onClick: t.onOpenCompare,
      children: [
        /* @__PURE__ */ h(Cf, { ...Te, "aria-hidden": !0 }),
        /* @__PURE__ */ h("span", { className: "reader-live-translation-toggle-label", children: "翻译完成 · 看对照" })
      ]
    }
  ) }) : null;
}
function Ab(e) {
  const t = tt(), {
    mode: n,
    liveTranslation: r = null,
    completion: o = null
  } = e, s = e.sourceViewOnly ?? (t == null ? void 0 : t.sourceViewOnly) ?? !1, a = I(null), i = Mb(a, n);
  return (
    // 浮在书页区顶上（2026-11-28 用户：「顶部的 bar 不要保留了，用悬浮的方式……更有沉浸感」）：
    // 这一层本身透明、不接点击，只有左上的胶囊和正中的页签接；左右两段同宽，页签在书页区正中。
    // 读的时候藏着，鼠标到书页区顶上才出来（use-topbar-reveal.ts；不藏的几种在 chrome.css）。
    /* @__PURE__ */ $("header", { className: "reader-workspace-bar", ref: a, "data-revealed": i ? "true" : "false", children: [
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-left", "aria-hidden": "true" }),
      /* @__PURE__ */ h("span", { className: "theme-ornament", "data-ornament": "reader-bar-right", "aria-hidden": "true" }),
      e.start ? /* @__PURE__ */ h("div", { className: "reader-workspace-start", children: e.start }) : null,
      /* @__PURE__ */ $("div", { className: "reader-workspace-center", children: [
        /* @__PURE__ */ h("div", { className: "reader-workspace-tabs", role: "tablist", "aria-label": "阅读工作区", children: Ib({ ...e, sourceViewOnly: s }).map(({ key: c, label: l, Icon: u, active: d, disabled: f, title: m, pick: S }) => /* @__PURE__ */ $(Dr, { children: [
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
              onClick: S,
              children: /* @__PURE__ */ h(u, { ...Te, "aria-hidden": !0 })
            }
          ),
          c === "compare" ? e.compareExtra : null
        ] }, c)) }),
        /* @__PURE__ */ h(Nb, { liveTranslation: r, completion: o })
      ] }),
      /* @__PURE__ */ h("span", { className: "reader-workspace-end", "aria-hidden": "true" })
    ] })
  );
}
function _b({ children: e }) {
  const [t, n] = A(!1), r = I(null), o = () => n(!1);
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
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "更多", title: "更多", "aria-expanded": t, "aria-pressed": t, onClick: () => n((s) => !s), children: /* @__PURE__ */ h(tl, { ...Te, "aria-hidden": !0 }) }),
    t ? /* @__PURE__ */ h("div", { className: "reader-bar-more-panel reader-floating-surface", role: "group", "aria-label": "更多", children: e(o) }) : null
  ] });
}
function Ct({ name: e, note: t, children: n, className: r, ...o }) {
  return e ? /* @__PURE__ */ $(G, { className: `${r ?? ""} reader-bar-more-row`, ...o, children: [
    n,
    /* @__PURE__ */ $("span", { className: "reader-bar-more-text", children: [
      /* @__PURE__ */ h("span", { children: e }),
      t ? /* @__PURE__ */ h("small", { children: t }) : null
    ] })
  ] }) : /* @__PURE__ */ h(G, { className: r, ...o, children: n });
}
const lu = [];
function Lb() {
  const e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set();
  let n = lu;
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
function vi(e, t) {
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
function $b(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.pageLayer ? [{ id: t, render: n.pageLayer }] : []);
}
function Cb(e) {
  return e.flatMap(({ id: t, contribution: n }) => n.menuSection ? [{ id: t, render: n.menuSection }] : []);
}
function Ob(e) {
  var t;
  return ((t = e.find(({ contribution: n }) => n.takesPointer)) == null ? void 0 : t.id) ?? null;
}
function Db(e) {
  const t = e.flatMap(({ id: n, contribution: r }) => r.textMarks ? [{ id: n, marks: r.textMarks }] : []);
  return t.length ? (n, r) => t.flatMap(({ id: o, marks: s }) => {
    try {
      return [...s(n, r)];
    } catch (a) {
      return console.error(`[reader] 扩展 ${o} 的文字层标记出错`, a), [];
    }
  }) : null;
}
function Bb(e) {
  return e.reduce((t, { contribution: n }) => Math.max(t, n.reserveRight || 0), 0);
}
function Fb(e) {
  for (const { contribution: t } of e) if (t.comparedDocument) return t.comparedDocument;
  return null;
}
function zb(e) {
  return e.flatMap(({ title: t, contribution: n }) => {
    var r;
    return (r = n.shortcuts) != null && r.length ? [{ title: t, items: n.shortcuts }] : [];
  });
}
const Jr = Wt(null), uu = Wt(null);
function Hb({ api: e, store: t, children: n }) {
  const r = j(() => ({ api: e, store: t }), [e, t]);
  return /* @__PURE__ */ h(Jr.Provider, { value: r, children: n });
}
function We() {
  const e = kt(Jr);
  if (!e) throw new Error("useReaderApi 要在 ReaderExtensionsProvider 里面用");
  return e.api;
}
const Ub = () => () => {
}, ki = () => lu;
function jb(e) {
  return qt(e.subscribe, e.getSnapshot, e.getSnapshot);
}
function er() {
  var t;
  const e = (t = kt(Jr)) == null ? void 0 : t.store;
  return qt((e == null ? void 0 : e.subscribe) ?? Ub, (e == null ? void 0 : e.getSnapshot) ?? ki, (e == null ? void 0 : e.getSnapshot) ?? ki);
}
function at(e) {
  var s;
  const t = (s = kt(Jr)) == null ? void 0 : s.store, n = kt(uu);
  if (!n) throw new Error("useReaderContribution 只能在扩展组件里用");
  const { id: r, title: o } = n;
  O(() => {
    t == null || t.set(r, o, e);
  }, [t, r, o, e]), O(() => () => t == null ? void 0 : t.remove(r), [t, r]);
}
class Wb extends lf {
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
const qb = un(function({ extensions: t }) {
  return /* @__PURE__ */ h(Ne, { children: t.map(({ id: n, title: r, Component: o }) => /* @__PURE__ */ h(Wb, { id: n, children: /* @__PURE__ */ h(Kb, { id: n, title: r, children: /* @__PURE__ */ h(o, {}) }) }, n)) });
});
function Kb({ id: e, title: t, children: n }) {
  const r = j(() => ({ id: e, title: t }), [e, t]);
  return /* @__PURE__ */ h(uu.Provider, { value: r, children: n });
}
let ar = null;
function Xb() {
  return ar || (ar = import("marked").catch((e) => {
    throw ar = null, e;
  })), ar;
}
function Vb(e) {
  e.querySelectorAll("script, iframe, object, embed, style, link, meta, base, form, input, button, textarea, select").forEach((t) => t.remove()), e.querySelectorAll("*").forEach((t) => {
    for (const n of [...t.attributes])
      /^on/i.test(n.name) && t.removeAttribute(n.name);
  }), e.querySelectorAll("a[href]").forEach((t) => {
    const n = t;
    /^\s*javascript:/i.test(n.getAttribute("href") || "") && n.removeAttribute("href"), n.setAttribute("target", "_blank"), n.setAttribute("rel", "noopener noreferrer");
  });
}
function Yb(e, t, n, r = {}) {
  const o = e.ownerDocument.createElement("template");
  return o.innerHTML = t, Vb(o.content), o.content.querySelectorAll("img[src]").forEach((s) => {
    var c;
    const a = s.getAttribute("src") || "", i = ((c = r.resolveAssetUrl) == null ? void 0 : c.call(r, n, a)) || a;
    s.setAttribute("data-reader-md-src", i), s.setAttribute("loading", "lazy"), s.setAttribute("decoding", "async"), s.removeAttribute("src");
  }), e.replaceChildren(o.content), e.classList.remove("hidden"), [...e.querySelectorAll("img[data-reader-md-src]")];
}
function du(e, t, { inline: n = !1 } = {}) {
  O(() => {
    const r = e.current;
    if (!r) return;
    let o = !0;
    return r.textContent = t, (async () => {
      try {
        const { marked: s } = await Xb(), { text: a, slots: i } = dl(t, { bareLatex: !0 }), c = String(n ? s.parseInline(a, { async: !1 }) : s.parse(a, { async: !1 })), l = i.length ? await fl(c, i) : c;
        o && Yb(r, l, "");
      } catch {
      }
    })(), () => {
      o = !1;
    };
  }, [e, t, n]);
}
const It = "draft";
function ir(e) {
  return [...e].sort((t, n) => {
    var r, o;
    return t.anchor.page - n.anchor.page || (((r = t.anchor.point) == null ? void 0 : r.y) ?? 0) - (((o = n.anchor.point) == null ? void 0 : o.y) ?? 0) || t.createdAt.localeCompare(n.createdAt);
  });
}
function Ys(e, t = 40) {
  const n = e.split(`
`).map((o) => o.replace(/^[#>*\-\s]+/, "").replace(/[*_`$]/g, "").trim()).find(Boolean) || "（空笔记）", r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function Jb({ port: e, documentId: t, resetKey: n }) {
  const [r, o] = A([]), [s, a] = A(null), [i, c] = A(null), [l, u] = A(""), [d, f] = A({ status: "loading", message: "" }), [m, S] = A(0), y = L(() => S((E) => E + 1), []), p = I(t);
  p.current = t;
  const b = I(r);
  b.current = r, O(() => {
    if (o([]), a(null), c(null), u(""), f({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let E = !0;
    return e.list(t).then(
      (x) => {
        E && (o(ir(x)), f({ status: "ready", message: "" }));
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
  const v = (E) => {
    throw u(E instanceof Error ? E.message : String(E)), E;
  }, w = L(async (E, x, _, D = !1) => {
    if (!e) throw new Error("这里存不了笔记");
    u("");
    const C = await e.create({ documentId: t, anchor: E, body: x, ..._ ? { source: _ } : {}, ...D ? { important: D } : {} }).catch(v);
    return p.current === t && o((H) => ir([...H.filter((K) => K.id !== C.id), C])), C;
  }, [e, t]), g = L(async (E, x) => {
    if (!e) return null;
    u("");
    const _ = await e.update(t, E, { body: x }).catch(v);
    return p.current === t && o((D) => ir(D.map((C) => C.id === _.id ? _ : C))), _;
  }, [e, t]), k = L(async (E, x) => {
    if (e) {
      if (E === It) {
        if (!i) return;
        const _ = await w(i, x);
        c(null), a({ id: _.id, editing: !1 });
        return;
      }
      await g(E, x), a({ id: E, editing: !1 });
    }
  }, [e, i, w, g]), M = L(async (E) => {
    if (E === It) {
      c(null), a(null);
      return;
    }
    e && (u(""), await e.remove(t, E).catch(v), o((x) => x.filter((_) => _.id !== E)), a((x) => (x == null ? void 0 : x.id) === E ? null : x));
  }, [e, t]), T = L(async (E, x) => {
    const _ = b.current.find((C) => C.id === E);
    if (!e || !_) return;
    const D = (C) => o((H) => ir(H.map((K) => K.id === E ? { ...K, anchor: C } : K)));
    u(""), D(x);
    try {
      await e.update(t, E, { anchor: x });
    } catch (C) {
      if (p.current !== t) return;
      D(_.anchor), u(`便签没挪成：${C instanceof Error ? C.message : String(C)}`);
    }
  }, [e, t]), N = L(async (E, x) => {
    if (!e) return;
    const _ = (D) => o((C) => C.map((H) => H.id === E ? { ...H, important: D } : H));
    _(x);
    try {
      await e.update(t, E, { important: x });
    } catch (D) {
      throw _(!x), D;
    }
  }, [e, t]), P = L((E) => {
    c(E), a({ id: It, editing: !0 });
  }, []), R = L(() => {
    a(null), c(null);
  }, []);
  return j(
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
      create: w,
      save: k,
      updateBody: g,
      move: T,
      setImportant: N,
      remove: M,
      /** 直接删，不给「撤销」那一句（批注那层把 remove 换成了能撤销的）。 */
      drop: M,
      startDraft: P,
      close: R
    }),
    [e, r, s, i, l, d, y, w, k, g, T, N, M, P, R]
  );
}
const Gb = /\[\[([A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?)\]\]/g;
function Zb(e) {
  const t = /* @__PURE__ */ new Map();
  return e.split(/(`[^`\n]*`)/).map((n) => n.startsWith("`") ? n : n.replace(Gb, (r, o) => (t.has(o) || t.set(o, t.size + 1), `<sup class="reader-note-cite" data-ref="${o.replace(/"/g, "")}" title="出处：点了跳到书页那一处">${t.get(o)}</sup>`))).join("");
}
function Js({ body: e, onCite: t }) {
  const n = I(null);
  return du(n, j(() => Zb(e), [e])), /* @__PURE__ */ h(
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
function Qo({ note: e, anchor: t, editing: n, notes: r, important: o, onBack: s, onCite: a }) {
  const i = (e == null ? void 0 : e.id) ?? It, [c, l] = A((e == null ? void 0 : e.body) ?? ""), [u, d] = A(!1);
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
      "aria-label": e ? `笔记：${Ys(e.body)}` : "记一笔",
      onPointerDown: (m) => m.stopPropagation(),
      onKeyDown: (m) => {
        m.key === "Escape" && (m.stopPropagation(), r.close());
      },
      children: [
        /* @__PURE__ */ $("div", { className: "reader-note-head", children: [
          /* @__PURE__ */ h(nl, { ...Re, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: `第 ${t.page} 页${t.selectedText ? ` · ${[...t.selectedText].slice(0, 18).join("")}${[...t.selectedText].length > 18 ? "…" : ""}` : ""}` }),
          /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-label": "收起", title: "收起", onClick: r.close, children: /* @__PURE__ */ h(Tt, { ...Re, "aria-hidden": !0 }) })
        ] }),
        n ? /* @__PURE__ */ $("form", { className: "reader-note-edit", onSubmit: (m) => {
          m.preventDefault(), c.trim() && f(() => r.save(i, c.trim()));
        }, children: [
          /* @__PURE__ */ h(
            Jn,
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
            /* @__PURE__ */ h(G, { type: "button", variant: "ghost", size: "sm", onClick: () => e ? r.setOpen({ id: i, editing: !1 }) : r.close(), children: "取消" }),
            /* @__PURE__ */ h(G, { type: "submit", variant: "primary", size: "sm", pending: u, disabled: !c.trim(), children: "存" })
          ] })
        ] }) : e ? /* @__PURE__ */ $(Ne, { children: [
          /* @__PURE__ */ h(Js, { body: e.body, onCite: a }),
          /* @__PURE__ */ $("div", { className: "reader-note-actions", children: [
            e.source && s ? /* @__PURE__ */ $(G, { variant: "ghost", size: "sm", onClick: () => s(e), title: "打开对话，滚到存这条笔记的那一问", children: [
              /* @__PURE__ */ h(Ps, { ...Re, "aria-hidden": !0 }),
              "回到对话"
            ] }) : null,
            /* @__PURE__ */ h("span", { className: "reader-note-spacer" }),
            o ? /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-pressed": o.on, "aria-label": o.on ? "取消重点" : "标为重点", title: o.on ? "取消重点" : "标为重点", onClick: o.toggle, children: o.on ? /* @__PURE__ */ h(Vn, { ...Re, "aria-hidden": !0 }) : /* @__PURE__ */ h(Fr, { ...Re, "aria-hidden": !0 }) }) : null,
            /* @__PURE__ */ h(G, { className: "reader-note-icon", disabled: u, "aria-label": "删掉这条笔记", title: "删掉", onClick: () => void f(() => r.remove(e.id)), children: /* @__PURE__ */ h(zr, { ...Re, "aria-hidden": !0 }) }),
            /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-label": "改这条笔记", title: "改", onClick: () => r.setOpen({ id: e.id, editing: !0 }), children: /* @__PURE__ */ h(Of, { ...Re, "aria-hidden": !0 }) })
          ] })
        ] }) : null,
        r.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: r.error }) : null
      ]
    }
  );
}
async function Qb(e, t, n) {
  var i, c, l;
  if (n.threadId) {
    const u = await ((i = e.threads) == null ? void 0 : i.get(t, n.threadId));
    return ((l = (c = u == null ? void 0 : u.messages) == null ? void 0 : c.find(({ role: d }) => d === "assistant")) == null ? void 0 : l.text) ?? "";
  }
  if (!n.stored || !e.conversations) return "";
  const { conversationId: r, seq: o } = n.stored, { messages: s } = await e.conversations.messages(r, { beforeSeq: o + 3, limit: 3 }), a = s.filter((u) => u.seq > o).sort((u, d) => u.seq - d.seq)[0];
  return (a == null ? void 0 : a.role) === "assistant" ? a.text : "";
}
const fu = ({ title: e, anchor: t }) => (e || t.selection || t.sourceText || `第 ${t.page} 页`).replace(/\s+/g, " ").trim(), yo = /* @__PURE__ */ new Map();
function ew({ mark: e, port: t, documentId: n, onOpen: r, onCite: o }) {
  const s = `${n}:${e.messageId ?? e.threadId ?? e.key}`, [a, i] = A(() => yo.get(s) ?? null), [c, l] = A("");
  O(() => {
    if (yo.has(s)) return;
    let d = !0;
    return Qb(t, n, e).then(
      (f) => {
        f && yo.set(s, f), d && i(f);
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
    /* @__PURE__ */ h("p", { className: "reader-margin-question", children: fu(e) }),
    a ? /* @__PURE__ */ h("div", { className: "reader-margin-answer", children: /* @__PURE__ */ h(Js, { body: a, onCite: o ?? void 0 }) }) : null,
    c || a !== null && !a ? /* @__PURE__ */ h("p", { className: "reader-margin-quiet", children: c ? `回答没读出来：${c}` : "这一问没有留下回答" }) : null,
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(G, { className: "reader-margin-word", title: "打开提问窗，滚到这一问", onClick: r, children: "接着问" }) })
  ] });
}
function tw({ marks: e, pointOf: t, port: n, documentId: r, open: o, setOpen: s, onMark: a, onCite: i }) {
  return e.map((c) => {
    var p;
    const { page: l, pane: u, itemId: d, point: f } = c.anchor, m = `ask:${c.messageId ?? c.threadId ?? c.key}`, S = fu(c), y = () => {
      s(null), a(c);
    };
    return {
      key: m,
      kind: "ask",
      page: l,
      pane: u,
      y: ((p = f ?? t(d, u, l)) == null ? void 0 : p.y) ?? 0,
      title: S,
      label: `问过：${S.slice(0, 80)}`,
      open: o === m,
      toggle: (b) => s(b ? m : null),
      body: () => /* @__PURE__ */ h(ew, { mark: c, port: n, documentId: r, onOpen: y, onCite: i }),
      away: y
    };
  });
}
const hu = 34, Ar = 222, mu = 372, pu = 60, nw = 10, An = { from: 44, least: 96, most: 150 }, es = An.from + An.least, rw = 600, ts = (e) => e === "wide" || e === "split";
function ow(e, t) {
  const n = Math.floor(e) - An.from, r = t ? e - pu >= Ar ? Math.min(mu, Math.max(Ar, Math.floor(e) - es)) : hu : 0;
  return n - r >= An.least ? Math.min(An.most, n - r) : 0;
}
function kr(e, t = "right", n = !1) {
  const r = n && t === "right" && Math.floor(e) - es >= Ar ? es : pu, o = Math.min(mu, Math.floor(e) - r);
  return o >= Ar ? { room: "wide", side: t, width: o } : Math.floor(e) - nw >= hu ? { room: "slim", side: t, width: 0 } : { room: "none", side: "right", width: 0 };
}
function gu(e, t = !1) {
  const n = e == null ? void 0 : e.closest(`.${pt}`);
  if (!e || !n) return kr(0);
  const r = e.closest(".reader-stage");
  if (r && r.clientWidth > 0 && r.clientWidth <= rw && !e.closest("[data-reader-spread]")) return { room: "split", side: "right", width: 0 };
  const o = e.getBoundingClientRect(), s = n.getBoundingClientRect();
  return !!e.closest("[data-reader-spread]") && o.left + o.width / 2 < s.left + s.width / 2 ? kr(o.left - s.left, "left") : kr(s.right - o.right, "right", t);
}
function Si(e, t = null) {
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
function sw(e, { at: t, gap: n, open: r }) {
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
function aw(e, t, n) {
  if (t.reduce((a, { height: i }) => a + i, 0) > n) return e;
  const o = new Map(e);
  let s = n;
  for (let a = t.length - 1; a >= 0; a -= 1) {
    const { key: i, height: c } = t[a], l = Math.min(o.get(i) ?? 0, s - c);
    o.set(i, l), s = l;
  }
  return o;
}
function iw(e, t, { start: n, lane: r, end: o }) {
  const [s, a] = [Math.round(e) + 0.5, Math.round(t) + 0.5];
  return Math.abs(s - a) < 3 ? `M${n} ${a}H${o}` : `M${n} ${s}H${r}V${a}H${o}`;
}
const cw = "retainpdf:reader:favorites:v1:", lw = 500, Gs = 2e3;
function Zs() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function yu(e) {
  const t = `${e || ""}`.trim();
  return t ? `${cw}${t}` : "";
}
function uw(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page)), r = `${t.text || ""}`.trim().slice(0, Gs), o = `${t.id || ""}`.trim();
  return !o || !r || !Number.isFinite(n) || n < 1 ? null : { id: o, text: r, page: n, pane: t.pane === "translated" ? "translated" : "source", createdAt: `${t.createdAt || ""}` };
}
function _n(e, t = Zs()) {
  const n = yu(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Set(), s = [];
    for (const a of Array.isArray(r) ? r : []) {
      const i = uw(a);
      i && !o.has(i.id) && (o.add(i.id), s.push(i));
    }
    return s;
  } catch {
    return [];
  }
}
const ns = /* @__PURE__ */ new Set();
function dw(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return ns.add(n), () => {
    ns.delete(n);
  };
}
function bu(e, t, n) {
  const r = yu(e), o = t.slice(0, lw);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...ns]) s(e);
  return o;
}
function fw(e, t, n) {
  const r = `${t || ""}`.trim().slice(0, Gs);
  return e.find((o) => o.page === n && o.text === r) ?? null;
}
function hw(e, t, { storage: n = Zs(), now: r = () => (/* @__PURE__ */ new Date()).toISOString(), makeId: o = pw } = {}) {
  const s = _n(e, n), a = `${t.text || ""}`.trim().slice(0, Gs), i = Math.floor(Number(t.page));
  return !a || !Number.isFinite(i) || i < 1 || fw(s, a, i) ? s : bu(e, [{ id: o(), text: a, page: i, pane: t.pane === "translated" ? "translated" : "source", createdAt: r() }, ...s], n);
}
function mw(e, t, n = Zs()) {
  return bu(e, _n(e, n).filter((r) => r.id !== t), n);
}
function pw() {
  var e;
  try {
    if ((e = globalThis.crypto) != null && e.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
function gw(e) {
  const [t, n] = A(() => _n(e));
  O(() => (n(_n(e)), dw(e, () => n(_n(e)))), [e]);
  const r = L(
    (s) => n(hw(e, s)),
    [e]
  ), o = L((s) => n(mw(e, s)), [e]);
  return { favorites: t, add: r, remove: o };
}
const Tn = (e) => (e instanceof Error ? e.message : String(e)) || "高亮没存成，请稍后重试";
function yw(e, t) {
  const [n, r] = A([]), [o, s] = A(""), [a, i] = A({ status: "loading", message: "" }), [c, l] = A(0), u = L(() => l((y) => y + 1), []), d = I(0);
  O(() => {
    if (r([]), i({ status: e && t ? "loading" : "ready", message: "" }), !e || !t) return;
    let y = !1;
    return e.list(t).then(
      (p) => {
        y || (r(p), i({ status: "ready", message: "" }));
      },
      // 404：这本书不在了，或后端还没有高亮接口（旧后端）——当作没有高亮，不每次开书都报一句。
      (p) => {
        if (y) return;
        const b = (p == null ? void 0 : p.status) === 404;
        i(b ? { status: "ready", message: "" } : { status: "failed", message: Tn(p) }), b || s(`高亮没读出来：${Tn(p)}`);
      }
    ), () => {
      y = !0;
    };
  }, [e, t, c]), O(() => {
    if (!o) return;
    const y = setTimeout(() => s(""), 4e3);
    return () => clearTimeout(y);
  }, [o]);
  const f = L(async (y) => {
    if (!e || !t) return null;
    d.current += 1;
    const p = { ...y, important: y.important ?? !1, id: `pending-${d.current}`, createdAt: "" };
    r((b) => [...b, p]);
    try {
      const b = await e.create(t, y);
      return r((v) => v.map((w) => w.id === p.id ? b : w)), b;
    } catch (b) {
      return r((v) => v.filter((w) => w.id !== p.id)), s(Tn(b)), null;
    }
  }, [e, t]), m = L(async (y, p) => {
    if (!e || !t || y.startsWith("pending-")) return !1;
    const b = (v) => r((w) => w.map((g) => g.id === y ? { ...g, important: v } : g));
    b(p);
    try {
      return await e.update(t, y, { important: p }), !0;
    } catch (v) {
      return b(!p), s(Tn(v)), !1;
    }
  }, [e, t]), S = L(async (y) => {
    if (!e || !t || y.startsWith("pending-")) return !1;
    let p;
    r((b) => (p = b.find((v) => v.id === y), b.filter((v) => v.id !== y)));
    try {
      return await e.remove(t, y), !0;
    } catch (b) {
      return (b == null ? void 0 : b.missing) === "highlight" ? !0 : (p && r((v) => [...v, p]), s(Tn(b)), !1);
    }
  }, [e, t]);
  return j(() => ({ highlights: n, add: f, setImportant: m, remove: S, error: o, load: a, reload: u }), [n, f, m, S, o, a, u]);
}
const Ln = (e) => `${e || ""}`.replace(/\s+/g, " ").trim();
function wu(e, t) {
  const n = Ln(e.anchor.selectedText);
  return !e.source && !!n && e.anchor.page === t.page && e.anchor.pane === t.pane && n === Ln(t.text) && !(e.anchor.translationVersion && t.versionId && e.anchor.translationVersion !== t.versionId);
}
function vu(e) {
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
function bw({ highlights: e, notes: t, favorites: n = [] }) {
  var a;
  const r = /* @__PURE__ */ new Set(), o = e.map((i) => {
    var l;
    const c = t.find((u) => !r.has(u.id) && wu(u, i)) ?? null;
    return c && r.add(c.id), {
      key: `highlight:${i.id}`,
      kind: "highlight",
      page: i.page,
      pane: i.pane,
      y: ((l = i.rects[0]) == null ? void 0 : l.y) ?? 0,
      quote: Ln(i.text),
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
      quote: Ln(i.anchor.selectedText),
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
      quote: Ln(i.text),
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
function ww(e, t, n = "") {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean);
  return e.filter((o) => {
    if (t === "written" && !o.body) return !1;
    const s = `${o.quote}
${o.body}`.toLowerCase();
    return r.every((a) => s.includes(a));
  });
}
function vw(e) {
  const t = [];
  for (const n of e) {
    const r = t[t.length - 1];
    (r == null ? void 0 : r.page) === n.page ? r.items.push(n) : t.push({ page: n.page, items: [n] });
  }
  return t;
}
function kw(e) {
  const t = e.body.replace(/\s?\[\[[A-Za-z0-9][\w.:-]*(?:#\d+(?:-\d+)?)?\]\]/g, "").trim();
  return [e.quote ? `> ${e.quote}${e.pane === "translated" ? "（译文）" : ""}` : "", t].filter(Boolean).join(`

`);
}
function AP(e, t = "") {
  const n = t.trim() ? [`# ${t.trim()}`] : [];
  for (const { page: r, items: o } of vw(e)) {
    n.push(`## 第 ${r} 页`);
    for (const s of o) n.push(kw(s));
  }
  return n.length ? `${n.join(`

`)}
` : "";
}
const _P = "page", Sw = "retainpdf:reader:annotation-draft:v1:", Ti = /* @__PURE__ */ new Map();
function Tw(e) {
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
function Ew(e) {
  const t = Ti.get(e);
  if (t) return t;
  const n = `${Sw}${e}:`, r = e ? Tw(n) : /* @__PURE__ */ new Map(), o = {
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
  return Ti.set(e, o), o;
}
const bo = (e, t) => e.trim() === t.trim();
function Mw({ documentId: e, canWrite: t, annotations: n, notesLoad: r, highlightsReady: o, create: s, updateBody: a, removeNote: i }) {
  const [c, l] = A({}), [u, d] = A({}), f = Ew(e), m = I({ documentId: e, annotations: n, notesLoad: r });
  m.current = { documentId: e, annotations: n, notesLoad: r };
  const S = I(/* @__PURE__ */ new Map()), y = I(/* @__PURE__ */ new Map()), p = I(/* @__PURE__ */ new Map()), b = I(/* @__PURE__ */ new Set()), v = L((M) => {
    const { key: T } = M, N = () => y.current.has(T) ? y.current.get(T) : (m.current.annotations.find((x) => x.key === T) ?? M).note, P = async () => {
      const x = f.get(T);
      if (!x || b.current.has(T)) return;
      const _ = N(), D = (_ == null ? void 0 : _.body) ?? "";
      let C = x.text.trim(), H = !1;
      if (!(bo(C, x.base) && !p.current.has(T)) && !bo(C, D)) {
        if (D.trim() && !bo(D, x.base) && D.trim() !== p.current.get(T) && (C = C ? `${D.trim()}

${C}` : D.trim(), H = !0), _)
          C ? y.current.set(T, await a(_.id, C)) : M.highlight && (await i(_), y.current.set(T, null));
        else if (C && M.highlight) {
          const { status: ne } = m.current.notesLoad;
          if (m.current.documentId === e && ne !== "ready") throw new Error(ne === "failed" ? "笔记没读出来，点上面的「重试」" : "笔记还在读，读出来就存");
          y.current.set(T, await s(vu(M.highlight), C));
        }
        p.current.set(T, C);
      }
      const Y = f.get(T);
      Y && Y.text !== x.text ? f.set(T, { text: H ? `${C}

${Y.text}` : Y.text, base: C }) : f.set(T, null), H && d((ne) => ({ ...ne, [T]: (ne[T] ?? 0) + 1 }));
    }, R = (S.current.get(T) ?? Promise.resolve()).catch(() => {
    }).then(P).then(
      () => l((x) => {
        if (!(T in x)) return x;
        const { [T]: _, ...D } = x;
        return D;
      }),
      (x) => {
        throw l((_) => ({ ..._, [T]: x instanceof Error ? x.message : String(x) })), x;
      }
    );
    S.current.set(T, R);
    const E = () => {
      S.current.get(T) === R && (S.current.delete(T), y.current.delete(T));
    };
    return R.then(E, E), R;
  }, [e, f, s, a, i]), w = L(async (M) => {
    b.current.add(M.key);
    const T = S.current.get(M.key);
    if (!T) return M.note;
    let N = M.note;
    return await T.catch(() => {
    }).then(() => {
      y.current.has(M.key) && (N = y.current.get(M.key));
    }), N;
  }, []), g = L((M, T) => {
    if (!T) {
      b.current.delete(M);
      return;
    }
    f.set(M, null), l(({ [M]: N, ...P }) => P);
  }, [f]), k = t && o && r.status === "ready";
  return O(() => {
    if (k)
      for (const M of f.keys()) {
        const T = m.current.annotations.find((N) => N.key === M);
        T && v(T).catch(() => {
        });
      }
  }, [k, f]), j(() => ({ drafts: f, failures: c, merges: u, flush: v, close: w, closed: g }), [f, c, u, v, w, g]);
}
const xw = 6e3;
function Rw(e) {
  const [t, n] = A(null), r = I(0), o = I(e);
  o.current = e, O(() => n(null), [e]), O(() => {
    if (!t || t.failure) return;
    const i = setTimeout(() => n(null), xw);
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
const zn = "annotations", ku = Wt(null);
function Kt() {
  const e = kt(ku);
  if (!e) throw new Error("useReaderAnnotations 要在 ReaderAnnotationsRoot 里面用");
  return e;
}
function Pw() {
  var e;
  try {
    const t = et();
    return { highlights: t.highlights ?? null, notes: ((e = t.ask) == null ? void 0 : e.notes) ?? null };
  } catch {
    return { highlights: null, notes: null };
  }
}
function Iw({ children: e }) {
  const { documentId: t, resetKey: n, openPanel: r, activePanel: o, shellEl: s } = We(), a = j(Pw, []), i = yw(a.highlights, t), c = Jb({ port: a.notes, documentId: t, resetKey: n }), { favorites: l, add: u, remove: d } = gw(n), f = j(
    () => bw({ highlights: i.highlights, notes: c.notes, favorites: l }),
    [i.highlights, c.notes, l]
  ), m = I(0), S = I({}), [y, p] = A(null), [b, v] = A(null), [w, g] = A(null), { removed: k, offerUndo: M, undo: T } = Rw(n), [N, P] = A(""), [R, E] = A(null), [x, _] = A(!1), D = j(() => ({ host: R, setHost: E, taken: x, setTaken: _ }), [R, x]);
  O(() => {
    p(null), v(null), g(null), P("");
  }, [n]), O(() => {
    if (!N) return;
    const J = setTimeout(() => P(""), 4e3);
    return () => clearTimeout(J);
  }, [N]);
  const C = L((J, se) => {
    m.current += 1, p({ key: J, from: se, serial: m.current });
  }, []), { close: H, open: K } = c, Y = L((J) => {
    g(J), J && (H(), v(null));
  }, [H]);
  O(() => {
    (K || b) && g(null);
  }, [K, b]);
  const ne = j(() => ({ open: w, setOpen: Y }), [w, Y]), ee = L((J) => {
    var ve;
    const se = `highlight:${J.id}`;
    H(), v(se);
    const le = (ve = s == null ? void 0 : s.closest(".reader-stage")) != null && ve.querySelector(":scope > .reader-book") ? null : s;
    o !== zn && le && ts(gu(le.querySelector(Dt(J.page, J.pane))).room) || (C(se, "page"), r(zn));
  }, [r, C, o, s, H]), Z = !!(a.notes && t), { create: he, updateBody: pe, setImportant: ke, remove: fe } = c, ue = L(async (J) => {
    await fe(J.id);
    const se = i.highlights.some((le) => wu(J, le)) ? "批注" : "笔记";
    M(se, async () => {
      await he(J.anchor, J.body, J.source, J.important);
    });
  }, [i.highlights, fe, he, M]), $e = Mw({
    documentId: t,
    canWrite: Z,
    annotations: f,
    notesLoad: c.load,
    highlightsReady: i.load.status === "ready",
    create: he,
    updateBody: pe,
    removeNote: ue
  }), { add: oe, setImportant: de, remove: we } = i, W = L(async ({ highlight: J, note: se }, le) => {
    J && J.important !== le && !await de(J.id, le) || !se || se.important === le || J && le || await ke(se.id, le).catch((ve) => P(`没标成：${ve instanceof Error ? ve.message : String(ve)}`));
  }, [de, ke]), { drafts: Q, close: re, closed: ye } = $e, F = L(async (J) => {
    var Ae;
    const { key: se, highlight: le, favorite: ve } = J;
    if (ve) {
      d(ve.id), M("收藏", async () => u(ve));
      return;
    }
    let Ee = !1;
    try {
      const X = await re(J);
      if (!le) {
        X && await ue(X), Ee = !0;
        return;
      }
      const ae = ((Ae = Q.get(se)) == null ? void 0 : Ae.text.trim()) || (X == null ? void 0 : X.body) || "";
      X && await fe(X.id);
      const be = (X == null ? void 0 : X.anchor) ?? vu(le);
      Ee = await we(le.id);
      let Me = !Ee;
      if (!Ee && !X) return;
      M(Ee ? "高亮" : "批注", async () => {
        const { id: Se, createdAt: Be, ...Pe } = le;
        if (!Me && !await oe(Pe)) throw new Error("高亮没存成");
        Me = !0, ae && await he(be, ae, X == null ? void 0 : X.source, X == null ? void 0 : X.important);
      });
    } catch (X) {
      throw P(`没删成：${X instanceof Error ? X.message : String(X)}`), X;
    } finally {
      ye(se, Ee);
    }
  }, [d, u, ue, we, fe, oe, he, M, Q, re, ye]), B = L(async (J) => {
    const se = f.find(({ note: le }) => (le == null ? void 0 : le.id) === J);
    se != null && se.note ? se.highlight ? await ue(se.note) : await F(se) : await fe(J);
  }, [f, fe, ue, F]), V = j(() => ({ ...c, remove: B }), [c, B]), ce = !!(a.highlights && t), q = j(
    () => ({ canHighlight: ce, canWrite: Z, highlights: i, notes: V, annotations: f, focus: y, point: C, editing: b, setEditing: v, annotate: ee, saver: $e, setImportant: W, remove: F, removed: k, undo: T, offerUndo: M, top: D, margin: ne, problem: N, bridge: S }),
    [ce, Z, i, V, f, y, C, b, ee, $e, W, F, k, T, M, D, ne, N]
  );
  return /* @__PURE__ */ h(ku.Provider, { value: q, children: e });
}
const Nw = un(function({ extensions: t }) {
  return /* @__PURE__ */ h(Iw, { children: /* @__PURE__ */ h(qb, { extensions: t }) });
});
function Su([e, t, n, r], o) {
  return { left: e / o.width, top: t / o.height, width: (n - e) / o.width, height: (r - t) / o.height };
}
function Aw(e, t) {
  return !e.found || !e.page ? null : t === "translated" ? { pane: "translated", page: e.translatedPage || e.page } : { pane: "source", page: e.page };
}
function Tu(e, t) {
  var r;
  return !(t != null && t.width) || !t.height ? [] : ((r = e.sentenceBoxes) != null && r.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : []).map((o) => Su(o, t));
}
function _w(e, t, n = 0.06) {
  var S, y;
  if (!(t != null && t.width) || !t.height) return null;
  const r = (S = e.sentenceBoxes) != null && S.length ? e.sentenceBoxes : e.blockBox ? [e.blockBox] : [];
  if (!r.length) return null;
  const o = e.blockBox, s = r.map((p) => p[3] - p[1]).sort((p, b) => p - b), a = (y = e.sentenceBoxes) != null && y.length ? s[Math.floor(s.length / 2)] : 0;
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
function Lw(e, t) {
  const n = (r) => `${(r * 100).toFixed(2)}%`;
  return {
    left: n((e.left - t.left) / t.width),
    top: n((e.top - t.top) / t.height),
    width: n(e.width / t.width),
    height: n(e.height / t.height)
  };
}
const $w = 4200, Cw = 314, Ow = 1.1;
function Dw(e) {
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
function Bw({ pdf: e, citation: t, sizeOf: n }) {
  const [r, o] = A(null);
  O(() => {
    let i = !0;
    return n(t).then((c) => {
      i && o(c);
    }), () => {
      i = !1;
    };
  }, [t, n]);
  const s = r ? _w(t, r) : null;
  if (!t.page || !s || !r) return null;
  const a = Math.min(Cw, Math.round(s.width * r.width * Ow));
  return /* @__PURE__ */ $("div", { className: "reader-cite-preview", style: { width: a }, children: [
    /* @__PURE__ */ h(Qn, { pdf: e, page: t.page, region: s, cssWidth: a, label: `第 ${t.page} 页上的出处` }),
    Tu(t, r).map((i, c) => /* @__PURE__ */ h("span", { className: "reader-cite-preview-box", style: Lw(i, s) }, c))
  ] });
}
function Fw({ flash: e, page: t, pane: n = "source", width: r, height: o }) {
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
function zw({ port: e, jobId: t, regions: n, metadata: r, goToPage: o, pdf: s, visibleMode: a = "source" }) {
  const i = I(/* @__PURE__ */ new Map()), [c, l] = A(null), u = (e == null ? void 0 : e.citations) ?? null, d = I(/* @__PURE__ */ new Map()), f = I(() => null);
  f.current = (v) => {
    var g, k;
    const w = v.itemId ? n.find((M) => M.itemId === v.itemId) : null;
    return ((g = nt(w, r, "source")) == null ? void 0 : g.pageSize) ?? ((k = r == null ? void 0 : r.source) == null ? void 0 : k.pages.find((M) => M.page === v.page)) ?? null;
  };
  const m = I(() => null);
  m.current = (v, w) => {
    const g = v.itemId ? n.find((T) => T.itemId === v.itemId) : null, k = nt(g, r, "translated"), M = k && k.box.page === w ? rt(k, 1, 1) : null;
    return M ? [M] : null;
  };
  const S = L(async (v) => {
    const w = f.current(v);
    if (w || !v.page || !s) return w;
    const g = v.page;
    return d.current.has(g) || d.current.set(g, s.getPage(g).then((k) => k.getViewport({ scale: 1 }), () => null)), d.current.get(g);
  }, [s]);
  O(() => {
    if (!c) return;
    const v = setTimeout(() => l(null), $w);
    return () => clearTimeout(v);
  }, [c]), O(() => {
    i.current.clear(), d.current.clear();
  }, [t, s]);
  const y = L((v) => {
    const w = Aw(v, a);
    if (!w) return;
    const { pane: g, page: k } = w;
    o(k, g, "出处");
    const M = Date.now();
    if (g === "translated") {
      const T = m.current(v, k);
      T ? l({ pane: g, page: k, boxes: T, serial: M }) : S(v).then((N) => l({ pane: g, page: k, boxes: N && v.blockBox ? [Su(v.blockBox, N)] : [], serial: M }));
      return;
    }
    S(v).then((T) => l({ pane: g, page: k, boxes: Tu(v, T), serial: M }));
  }, [o, S, a]), p = L(async (v) => {
    let w = i.current.get(v);
    !w && u && t && ([w] = await u(t, [v]).catch(() => []), w && i.current.set(v, w)), w && y(w);
  }, [u, t, y]);
  return { citations: j(() => u && t ? {
    resolve: async (v) => {
      const w = await u(t, v);
      for (const g of w) i.current.set(g.ref, g);
      return w.map(Dw);
    },
    open: (v) => {
      const w = i.current.get(v.ref);
      w && y(w);
    },
    preview: s ? (v) => {
      const w = i.current.get(v.ref);
      return w != null && w.page ? /* @__PURE__ */ h(Bw, { pdf: s, citation: w, sizeOf: S }) : null;
    } : void 0
  } : void 0, [u, t, y, s, S]), flash: c, openRef: u && t ? p : null };
}
async function Qs(e, { page: t, pane: n, region: r, canvas: o }) {
  var i;
  const s = e[n] ?? (n === "translated" ? await ((i = e.loadTranslated) == null ? void 0 : i.call(e)) ?? null : null);
  if (s) return xy(s, t, r);
  const a = o ?? document.querySelector(`[${Le}="${n}"] [${Ce}="${t}"] canvas`);
  if (!a) throw new Error(`第 ${t} 页还没画出来，翻到那一页再试`);
  return Ry(a, r);
}
const Hw = /[\u{1D400}-\u{1D7FF}ﬀ-ﬆ]/gu, Ei = /[⺀-鿿가-힯豈-﫿＀-￯　-〿]/u;
function Uw(e) {
  let t = `${e || ""}`.replace(/\r\n?/g, `
`).replace(/­/g, "");
  return t.trim() ? (t = t.replace(Hw, (r) => r.normalize("NFKC")), t = t.normalize("NFC"), t.includes("̸") && (t = t.replace(/(\S)?̸[ \t]*(\S)/gu, (r, o, s) => `${o ? `${o} ` : ""}${s}̸`).normalize("NFC")), t.split(/\n[ \t]*\n+/).map((r) => jw(r.split(`
`))).filter(Boolean).join(`
`).trim()) : "";
}
function jw(e) {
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
    t += Ei.test(o) || Ei.test(s) ? r : ` ${r}`;
  }
  return t;
}
const Ww = /[\u{1D400}-\u{1D7FF}Ͱ-Ͽ℀-⅏←-⋿⨀-⫿⟀-⟯⦀-⧿⁰-₟̀-ͯ√±×÷]/u;
function Mi(e) {
  return Ww.test(e);
}
function qw(e) {
  const t = `${e || ""}`;
  return t.trim() ? [...t.trim()].length > 6 ? !1 : !new RegExp("\\p{Ll}{3,}", "u").test(t) : !0;
}
function Kw(e, t) {
  const n = e[t];
  if (!n) return null;
  const r = (i) => {
    const c = e[i];
    return !!c && c.line === n.line && (Mi(c.text) || qw(c.text));
  };
  if (!r(t)) return null;
  let o = t, s = t;
  for (; r(o - 1); ) o -= 1;
  for (; r(s + 1); ) s += 1;
  let a = !1;
  for (let i = o; i <= s; i += 1) Mi(e[i].text) && (a = !0);
  if (!a) return null;
  for (; o < s && !e[o].text.trim(); ) o += 1;
  for (; s > o && !e[s].text.trim(); ) s -= 1;
  return [o, s];
}
function Xw(e) {
  const t = e.filter((s) => s.right - s.left > 0.5 && s.bottom - s.top > 0.5);
  if (!t.length) return [];
  const n = [...t].sort((s, a) => (s.top + s.bottom) / 2 - (a.top + a.bottom) / 2), r = [];
  for (const s of n) {
    const a = r.at(-1), i = a ? xi(a) : null;
    i && Vw(i, s) >= 0.5 * Math.min(i.bottom - i.top, s.bottom - s.top) ? a.push(s) : r.push([s]);
  }
  const o = [];
  for (const s of r) {
    const a = xi(s), i = a.bottom - a.top, c = [...s].sort((u, d) => u.left - d.left);
    let l = null;
    for (const u of c)
      l && u.left - l.right <= i * 2 ? l.right = Math.max(l.right, u.right) : (l && o.push(l), l = { left: u.left, top: a.top, right: u.right, bottom: a.bottom });
    l && o.push(l);
  }
  return o;
}
function xi(e) {
  const t = Math.max(...e.map((r) => r.bottom - r.top)), n = e.filter((r) => r.bottom - r.top >= t * 0.75);
  return { top: Math.min(...n.map((r) => r.top)), bottom: Math.max(...n.map((r) => r.bottom)) };
}
function Vw(e, t) {
  return Math.min(e.bottom, t.bottom) - Math.max(e.top, t.top);
}
const rs = ".textLayer, .reader-layout-page, .reader-html-page", cr = ".reader-layout-page", Ri = "svg.reader-layout-math";
function os(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Yw(e) {
  var t, n;
  return ((t = os(e.startContainer)) == null ? void 0 : t.closest(rs)) ?? ((n = os(e.endContainer)) == null ? void 0 : n.closest(rs)) ?? null;
}
const Jw = /[\p{Script=Latin}\p{N})\].,;:!?%]$/u, Gw = /^[\p{Script=Latin}\p{N}(\[$]/u;
function Zw(e, t) {
  var a, i, c;
  let n = "", r = null, o = null, s = Number.NaN;
  for (const l of t.querySelectorAll(`text, ${Ri}`)) {
    if (!e.intersectsNode(l)) continue;
    let u, d = Number(l.getAttribute("x")), f, m;
    if (l.matches(Ri))
      u = `$${l.getAttribute("data-tex") || ""}$`, m = l.getAttribute("data-baseline"), f = d + Number(l.getAttribute("width") || 0);
    else {
      const y = l.textContent || "", p = l.firstChild;
      let b = 0, v = y.length;
      p && p === e.startContainer && (b = e.startOffset), p && p === e.endContainer && (v = e.endOffset), u = y.slice(b, v), m = l.getAttribute("y");
      let w = 0;
      try {
        w = ((a = l.getComputedTextLength) == null ? void 0 : a.call(l)) || 0;
      } catch {
        w = 0;
      }
      f = d + w, b > 0 && (d = Number.NaN);
    }
    if (!u) continue;
    const S = ((i = l.closest("[data-html-block]")) == null ? void 0 : i.getAttribute("data-html-block")) ?? null;
    if (o !== null && S !== o) n += `

`;
    else if (r !== null && m !== r) n += `
`;
    else if (n && Number.isFinite(s) && Number.isFinite(d)) {
      const y = Number((c = l.closest("[font-size]")) == null ? void 0 : c.getAttribute("font-size")) || 10;
      d - s > y * 0.2 && Jw.test(n) && Gw.test(u) && (n += " ");
    }
    n += u, r = m, o = S, s = f;
  }
  return n;
}
function Qw(e) {
  if (!e.rangeCount) return "";
  const t = e.getRangeAt(0), n = os(t.commonAncestorContainer), r = (n == null ? void 0 : n.closest(cr)) ?? (n != null && n.querySelector(cr) ? n : null);
  if (r) {
    const o = r.matches(cr) ? [r] : [...r.querySelectorAll(cr)].filter((s) => t.intersectsNode(s));
    if (o.length) return o.map((s) => Zw(t, s)).filter(Boolean).join(`

`);
  }
  return `${e}`;
}
function Eu(e) {
  return Uw(Qw(e));
}
const ev = 4e3;
function tv(e, t, n) {
  if (e.length) {
    const o = wg(e, n), s = o ? Ws(e).find((a) => a.id === o) : null;
    if (s) return s.title;
  }
  let r = null;
  for (const o of t)
    !o.headingLevel || o.source.page > n || (!r || o.source.page >= r.source.page) && (r = o);
  return `${(r == null ? void 0 : r.source.text) || (r == null ? void 0 : r.markdown) || ""}`.replace(/\s+/g, " ").trim().slice(0, 80);
}
function Pi(e) {
  var s, a;
  if (!e || e.isCollapsed || !e.rangeCount) return { text: "", element: null, rect: null };
  const t = e.getRangeAt(0), n = t.startContainer, r = ((a = (s = n.nodeType === 1 ? n : n.parentElement) == null ? void 0 : s.closest) == null ? void 0 : a.call(s, `[${Ce}]`)) ?? null;
  return r ? { text: Eu(e).slice(0, ev), element: r, rect: t.getBoundingClientRect() } : { text: "", element: null, rect: null };
}
function Gr(e, t, n, r, o) {
  let s = null, a = 0.15;
  for (const i of e) {
    const c = nt(i, t, n);
    if (!c || c.box.page !== r) continue;
    const l = rt(c, 1, 1);
    if (!l) continue;
    const u = o.y < l.top ? l.top - o.y : o.y > l.top + l.height ? o.y - l.top - l.height : 0, d = o.x < l.left ? l.left - o.x : o.x > l.left + l.width ? o.x - l.left - l.width : 0, f = u + d * 0.25;
    (f < a || f === 0 && s === null) && (s = i, a = f);
  }
  return s;
}
function nv({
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
  const c = Number(e.getAttribute(Ce)) || 0;
  if (c < 1) return null;
  const l = e.getAttribute(Le) === "source" ? "source" : "translated", u = e.getBoundingClientRect(), d = u.width > 0 && u.height > 0 ? { x: Math.min(1, Math.max(0, (t - u.left) / u.width)), y: Math.min(1, Math.max(0, (n - u.top) / u.height)) } : null, m = (r ? s.find((S) => S.itemId === r) ?? null : null) ?? (d ? Gr(s, i, l, c, d) : null);
  return {
    pane: l,
    page: c,
    itemId: (m == null ? void 0 : m.itemId) ?? null,
    selection: o,
    sourceText: `${(m == null ? void 0 : m.source.text) || (m == null ? void 0 : m.markdown) || ""}`.trim(),
    translatedText: `${(m == null ? void 0 : m.translatedBlockText) || (m == null ? void 0 : m.translated.text) || ""}`.trim(),
    section: tv(a, s, (m == null ? void 0 : m.source.page) ?? c),
    point: d
  };
}
const rv = 50, ss = 1, ov = 200;
function sv(e, t) {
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
function Ii(e) {
  let t = "";
  const n = [];
  for (let r = 0; r < e.length; r += 1) {
    const o = e[r];
    /\s|­/.test(o) || (t += o, n.push(r));
  }
  return { chars: t, at: n };
}
function Ni(e, t, n) {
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
const av = 8;
function Ai(e, t) {
  const n = Ii(e), r = Ii(t).chars;
  if (!r || !n.chars) return null;
  const o = n.chars.indexOf(r);
  if (o >= 0) return [n.at[o], n.at[o + r.length - 1] + 1];
  const s = Ni(n.chars, r, !1), a = Ni(n.chars, r, !0), i = Math.min(av, r.length), c = s.length >= i, l = a.length >= i;
  return c && l && a.start >= s.start ? [n.at[s.start], n.at[a.end - 1] + 1] : c ? [n.at[s.start], e.length] : l ? [0, n.at[a.end - 1] + 1] : null;
}
function _i(e, t, n) {
  const r = e.filter((o) => {
    const s = o[n];
    return s && s[1] > t[0] && s[0] < t[1];
  });
  return r.length ? [r[0].index, r[r.length - 1].index] : null;
}
function iv(e, t, n, r, o, s = 0) {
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
    for (const [d, f, m, S] of u.boxes) {
      const y = i < f ? f - i : i > S ? i - S : 0, p = a < d ? d - a : a > m ? a - m : 0, b = y * 4 + p;
      (!c || b < c.distance) && (c = { index: u.index, distance: b });
    }
  return (c == null ? void 0 : c.index) ?? null;
}
function cv(e, t, n) {
  const r = t.length, o = Math.max(1, n[0] - ss), s = Math.min(r, n[1] + ss);
  if (o <= 1 && s >= r) return e;
  const a = t[o - 1], i = t[s - 1], c = e.sourceText.slice(a.source[0], i.source[1]).trim(), l = a.translated && i.translated && e.translatedText ? e.translatedText.slice(a.translated[0], i.translated[1]).trim() : "";
  return { ...e, sourceText: c, translatedText: l, sentences: { from: o, to: s, count: r } };
}
function lv(e, t, n) {
  if (e.selection) {
    const a = Ai(e.sourceText, e.selection);
    if (a) return _i(t, a, "source");
    const i = t.every((c) => c.translated) ? Ai(e.translatedText, e.selection) : null;
    return i ? _i(t, i, "translated") : null;
  }
  if (!e.point || !n.rect || n.rect.width <= 0 || n.rect.height <= 0) return null;
  const r = Math.min(1, Math.max(0, (e.point.x - n.rect.left) / n.rect.width)), o = Math.min(1, Math.max(0, (e.point.y - n.rect.top) / n.rect.height)), s = iv(t, n.blockBox, e.pane, r, o, e.translatedText.length);
  return s ? [s, s] : null;
}
const uv = 1200;
function dv(e, t, n = uv) {
  return Promise.race([fv(e, t), new Promise((r) => {
    setTimeout(() => r(e), n);
  })]);
}
async function fv(e, { citations: t, jobId: n, regions: r, metadata: o }) {
  if (!t || !e.itemId || e.sentences || [...e.sourceText].length < ov) return e;
  const s = r.find((a) => a.itemId === e.itemId);
  if (!s || Br(s)) return e;
  try {
    const [a] = await t(n, [e.itemId]), i = a != null && a.found ? a.sentenceCount ?? 0 : 0;
    if (i < 2 + ss || i > rv || a.sourceText !== e.sourceText) return e;
    const c = Array.from({ length: i }, (S, y) => `${e.itemId}#${y + 1}`), l = sv(await t(n, c), i);
    if (!l.length) return e;
    const u = a.translatedText === e.translatedText ? l : l.map((S) => ({ ...S, translated: null })), d = nt(s, o, e.pane), f = d ? rt(d, 1, 1) : null, m = lv(e, u, { blockBox: a.blockBox ?? null, rect: f });
    return m ? cv(e, u, m) : e;
  } catch {
    return e;
  }
}
function hv(e, t, n = document) {
  for (const r of n.elementsFromPoint(e, t)) {
    const o = r.closest(`[${Ce}]`);
    if (!o) continue;
    const s = Number(o.getAttribute(Ce)) || 0, i = (o.closest(`[${Le}]`) ?? o).getAttribute(Le) === "translated" ? "translated" : "source", c = o.querySelector("canvas");
    if (s && c) return { page: s, pane: i, canvas: c, slot: o };
  }
  return null;
}
function Mu({ onDone: e, onCancel: t, then: n = "带进提问" }) {
  const [r, o] = A(null), s = I(null), a = I(null);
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
      return hv(l, u);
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
        const f = My(u.canvas.getBoundingClientRect(), d, { x: l.clientX, y: l.clientY });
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
const Li = 5e4, mv = 2e4;
function wo(e, t) {
  const n = `${e || ""}`;
  return n.length > t ? n.slice(0, t) : n;
}
function LP(e, t) {
  const n = { page: e.page, pane: e.pane, item_ids: e.itemId ? [e.itemId] : [] };
  return t.documentId && (n.document_id = t.documentId), t.jobId && (n.job_id = t.jobId), t.versionId && (n.translation_version = t.versionId), e.selection && (n.selected_text = e.selection), e.section && (n.section = e.section), e.sourceText && (n.source_text = e.sourceText), e.translatedText && (n.translated_text = e.translatedText), n;
}
function pv(e, t = null) {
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
function gv(e, t) {
  if (!(e != null && e.page)) return null;
  const r = [!!(e.document_id && t && e.document_id !== t) ? "别的书" : "", `第 ${e.page} 页`, e.section || ""].filter(Boolean).join(" · ");
  return { page: e.page, label: r, data: e };
}
function xu(e) {
  var r;
  const t = e == null ? void 0 : e.data, n = ((r = t == null ? void 0 : t.retainpdf) == null ? void 0 : r.selection) ?? (t && typeof t.page == "number" ? t : null);
  return n && n.page ? n : null;
}
function $P(e, t) {
  var r;
  const n = xu(e);
  return !n || n.document_id && t && n.document_id !== t ? null : ((r = n.item_ids) == null ? void 0 : r[0]) || null;
}
function CP(e) {
  var o, s;
  const t = e.selection.trim();
  return t && !t.endsWith("…") ? t : ((s = (o = [...e.text.matchAll(/```[ \t]*(译文|translation|zh|zh-CN)[ \t]*\n([\s\S]*?)\n```/gi)].at(-1)) == null ? void 0 : o[2]) == null ? void 0 : s.trim()) || null;
}
function yv(e, t) {
  var o;
  if (!t) return;
  const n = e.findIndex((s) => s.message_id === t);
  if (n < 0) return;
  const r = ((o = e[n + 1]) == null ? void 0 : o.role) === "assistant" ? bv(e[n + 1].text) : "";
  return { question: e[n].text, ...r ? { answer: r } : {} };
}
function bv(e, t = 160) {
  const n = e.replace(/```[\s\S]*?(```|$)/g, " ").replace(/\$\$[\s\S]*?\$\$/g, " … ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim(), r = [...n];
  return r.length > t ? `${r.slice(0, t).join("")}…` : n;
}
function wv(e, t = [], n = "") {
  const r = new Set(t.map((o) => o.covers_to_seq));
  return e.filter((o) => !o.superseded_at).map((o) => {
    const s = r.has(o.seq) ? { compactedBefore: !0 } : {};
    if (o.role === "user") {
      const a = yv(e, o.edited_from);
      return {
        id: o.message_id,
        role: "user",
        text: o.text,
        context: gv(o.selection, n),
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
function vv(e, t, n, r) {
  var l, u, d;
  const o = ((d = (u = (l = e.context) == null ? void 0 : l.meta) == null ? void 0 : u.retainpdf) == null ? void 0 : d.selection) ?? null, s = (o == null ? void 0 : o.document_id) || t || null, a = e.sessionId && e.sessionId.length <= 256 ? e.sessionId : null, i = { agent_id: e.agentId || null, document_id: s, session_id: a }, c = e.answer.usage && JSON.stringify(e.answer.usage).length <= 4096 ? e.answer.usage : null;
  return [
    { ...i, role: "user", text: wo(e.question.text, Li), selection: o, client_message_id: `${n}-q`, ...r ? { edited_from: r } : {} },
    {
      ...i,
      role: "assistant",
      text: wo(e.answer.text, Li),
      thought: e.answer.thought ? wo(e.answer.thought, mv) : null,
      usage: c,
      client_message_id: `${n}-a`,
      memory_ids: e.memoryIds.slice(0, 10)
    }
  ];
}
function kv(e) {
  return new Date(e - 2e3).toISOString().replace(/\.\d+Z$/, "Z");
}
function Sv(e, t) {
  return e.filter((n) => n.origin === "agent" && n.status === "active" && !t.has(n.memory_id)).map((n) => ({ id: n.memory_id, scope: n.scope, text: n.text, category: n.category, documentId: n.document_id, created: !0 }));
}
function Tv(e, t) {
  if (t.id && e.some((r) => r.message_id === t.id)) return t.id;
  const n = t.text.trim();
  for (let r = e.length - 1; r >= 0; r -= 1) {
    const o = e[r];
    if (o.role === "assistant" && o.text.trim() === n) return o.message_id;
  }
  return null;
}
function Ev(e) {
  const t = e.replace(/[#*_`>]/g, "").replace(/\s+/g, " ").trim().split(new RegExp("(?<=[。！？.!?])"))[0] || "";
  return `深挖：${[...t].slice(0, 30).join("")}${[...t].length > 30 ? "…" : ""}`;
}
const Mv = 50, Ru = 2, vo = { conversation: null, main: null, records: [], compactions: [], hasMore: !1, key: "local", initial: [] };
function xv() {
  var t, n;
  return `c-${((n = (t = globalThis.crypto) == null ? void 0 : t.randomUUID) == null ? void 0 : n.call(t)) || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`;
}
function $i(e) {
  var n, r, o, s;
  const t = e;
  return `${(t == null ? void 0 : t.reason) || ((n = t == null ? void 0 : t.details) == null ? void 0 : n.reason) || ((s = (o = (r = t == null ? void 0 : t.payload) == null ? void 0 : r.error) == null ? void 0 : o.details) == null ? void 0 : s.reason) || (e instanceof Error ? e.message : "")}`;
}
function Rv({ port: e, book: t, onAppended: n }) {
  const r = (e == null ? void 0 : e.conversations) ?? null, o = (e == null ? void 0 : e.memories) ?? null, [s, a] = A(!1), [i, c] = A(vo), [l, u] = A(!1), [d, f] = A(""), [m, S] = A("idle"), [y, p] = A(null), [b, v] = A(0), [w, g] = A([]), k = L((W) => {
    p(W), g([]);
  }, []), M = L((W) => g((Q) => [...Q, W].slice(-Ru)), []), [T, N] = A(() => /* @__PURE__ */ new Map()), P = I(/* @__PURE__ */ new Set()), R = I(/* @__PURE__ */ new Map()), E = (W) => {
    if (!W) return null;
    const Q = R.current.get(W);
    return Q || (x.current.records.some((re) => re.message_id === W) ? W : null);
  }, x = I(i);
  x.current = i;
  const _ = I(t);
  _.current = t;
  const D = I(0), C = L(async (W, Q, re, ye = []) => {
    if (!r) return;
    const F = await r.messages(W.conversation_id, { limit: Mv, ...re ? { beforeSeq: re } : {} }), B = [...F.messages, ...ye];
    D.current += 1;
    const V = {
      conversation: W,
      main: Q ?? W,
      records: B,
      compactions: F.compactions || [],
      hasMore: F.has_more,
      key: `${W.conversation_id}:${D.current}`,
      initial: wv(B, F.compactions || [], _.current.documentId)
    };
    x.current = V, c(V);
  }, [r]), H = L(async () => {
    a(!0);
    const W = x.current.conversation;
    if (!(!r || (W == null ? void 0 : W.kind) === "main" && W.status !== "archived")) {
      u(!0), f("");
      try {
        const Q = await r.main(_.current.documentId || void 0);
        await C(Q, Q);
      } catch (Q) {
        f(Q instanceof Error ? Q.message : String(Q));
      } finally {
        u(!1);
      }
    }
  }, [r, C]), K = L((W) => {
    k(W), H();
  }, [H]), Y = I(t.documentId);
  O(() => {
    Y.current !== t.documentId && (Y.current = t.documentId, x.current = vo, c(vo), k(null), N(/* @__PURE__ */ new Map()), R.current.clear(), s && H());
  }, [t.documentId, s, H]);
  const ne = L(async () => {
    const W = x.current, Q = W.records[0];
    if (!(!W.conversation || !Q || !W.hasMore)) {
      u(!0);
      try {
        await C(W.conversation, W.main, Q.seq, W.records);
      } finally {
        u(!1);
      }
    }
  }, [C]), ee = L(async (W) => {
    const Q = () => x.current.records.some((re) => re.message_id === W);
    for (let re = 0; re < 20 && !Q() && x.current.hasMore; re += 1) await ne();
    for (const [re, ye] of R.current) if (ye === W) return re;
    return Q() ? W : null;
  }, [ne]), Z = L(async (W) => {
    const re = x.current.conversation;
    if (!r || !re) return;
    for (const q of W.memoryIds) P.current.add(q);
    let ye = W.memoryIds;
    if (!ye.length && o && W.startedAt) {
      const q = Sv(
        await o.list({ source_conversation_id: re.conversation_id, created_after: kv(W.startedAt) }).catch(() => []),
        P.current
      );
      for (const se of q) P.current.add(se.id);
      ye = q.map((se) => se.id);
      const J = W.answerId;
      q.length && J && N((se) => new Map(se).set(J, q));
    }
    const F = vv({ ...W, memoryIds: ye }, _.current.documentId, xv(), E(W.editedFrom));
    let B;
    try {
      B = await r.append(re.conversation_id, F);
    } catch (q) {
      if (re.kind !== "side" || !/ask_conversation_not_open/.test($i(q))) throw q;
      await r.reopen(re.conversation_id), B = await r.append(re.conversation_id, F);
    }
    const [V, ce] = B.messages;
    W.questionId && V && R.current.set(W.questionId, V.message_id), W.answerId && ce && R.current.set(W.answerId, ce.message_id), c((q) => {
      var J;
      return ((J = q.conversation) == null ? void 0 : J.conversation_id) === re.conversation_id ? { ...q, conversation: B.conversation, records: [...q.records, ...B.messages] } : q;
    }), n == null || n(B.messages), B.compaction_due && re.kind === "main" && r.compact(re.conversation_id).then(() => v((q) => q + 1), () => {
    });
  }, [r, o, n]), he = L(async (W) => {
    const Q = x.current.conversation, re = E(W);
    if (!r || !Q || !re) return null;
    try {
      await r.supersede(Q.conversation_id, re);
    } catch (B) {
      if (!/ask_message_superseded/.test($i(B))) throw B;
    }
    const ye = x.current.records.find((B) => B.message_id === re), F = x.current.records.findIndex((B) => B.message_id === re);
    return c((B) => ({ ...B, records: B.records.map((V, ce) => ce >= F && F >= 0 && !V.superseded_at ? { ...V, superseded_at: "now" } : V) })), (ye == null ? void 0 : ye.selection) ?? null;
  }, [r]), pe = L((W) => {
    Z(W).catch((Q) => f(`这一轮没存上：${Q instanceof Error ? Q.message : String(Q)}`));
  }, [Z]), ke = L(async (W) => {
    var ye;
    const Q = x.current, re = Q.main;
    if (!(!r || !re || ((ye = Q.conversation) == null ? void 0 : ye.kind) !== "main")) {
      f("");
      try {
        const F = Tv(Q.records, W), B = await r.fork({
          parent_id: re.conversation_id,
          ...F ? { forked_from_message_id: F } : {},
          title: Ev(W.text),
          ..._.current.documentId ? { document_id: _.current.documentId } : {}
        });
        await C(B, re);
      } catch (F) {
        f(`开不了副对话：${F instanceof Error ? F.message : String(F)}`);
      }
    }
  }, [r, C]), fe = L(async (W) => {
    const Q = x.current.main;
    if (r)
      try {
        await C(await r.get(W), Q);
      } catch (re) {
        f(`打不开副对话：${re instanceof Error ? re.message : String(re)}`);
      }
  }, [r, C]), ue = L(async () => {
    const W = x.current.main;
    W && await C(W, W).catch(() => {
    });
  }, [C]), $e = L(async () => {
    const W = x.current.conversation;
    if (!(!r || (W == null ? void 0 : W.kind) !== "side")) {
      S("busy");
      try {
        await r.close(W.conversation_id), S("idle"), await ue();
      } catch {
        S("failed");
      }
    }
  }, [r, ue]), oe = L(async () => r != null && r.archived ? r.archived(_.current.documentId) : [], [r]), de = L(async (W) => {
    f(""), k(null);
    try {
      await C(W, x.current.main);
    } catch (Q) {
      f(`打不开这个对话：${Q instanceof Error ? Q.message : String(Q)}`);
    }
  }, [C, k]), we = L(async () => {
    const W = x.current.main;
    if (!r || !W) return;
    await r.archive(W.conversation_id);
    const Q = await r.main(_.current.documentId || void 0);
    await C(Q, Q);
  }, [r, C]);
  return {
    visible: s,
    view: i,
    loading: l,
    error: d,
    pending: y,
    compacted: b,
    setPending: k,
    extras: w,
    addExtra: M,
    closingSide: m,
    notices: T,
    persistent: !!r,
    openMain: H,
    ask: K,
    close: L(() => a(!1), []),
    loadEarlier: ne,
    locate: ee,
    /** 窗口里的消息编号 → 库里的编号（存笔记记来源用）；不认得是 null。 */
    storedIdOf: E,
    onTurn: pe,
    rewrite: he,
    fork: ke,
    openSide: fe,
    backToMain: ue,
    closeSide: $e,
    archiveMain: we,
    listArchived: oe,
    viewArchived: de,
    forgetMemory: r ? r.forgetMemory : void 0
  };
}
function Ci(e, t, n) {
  var c;
  const r = e.selection, o = e.page ?? (r == null ? void 0 : r.page) ?? 0;
  if (e.role !== "user" || !o) return null;
  const s = (e.pane ?? (r == null ? void 0 : r.pane)) === "source" ? "source" : "translated", a = ((c = r == null ? void 0 : r.item_ids) == null ? void 0 : c[0]) ?? null, i = pv({ item_ids: [], ...r, page: o, pane: s }, n(a, s, o));
  return { key: t, anchor: i, messageId: e.message_id, title: e.text.slice(0, 80), stored: { conversationId: e.conversation_id, seq: e.seq } };
}
function Pv({ port: e, documentId: t, resetKey: n, pointOf: r }) {
  const [o, s] = A([]), a = I(0), i = I(r);
  i.current = r;
  const c = () => (a.current += 1, a.current);
  O(() => {
    var m, S;
    if (s([]), !e || !t) return;
    let d = !1;
    const f = (y) => {
      !d && y.length && s((p) => [...p, ...y]);
    };
    return (m = e.threads) == null || m.list(t).then(
      (y) => f(y.map((p) => ({ key: c(), anchor: p.anchor, threadId: p.threadId, title: p.title }))),
      () => {
      }
    ), (S = e.conversations) == null || S.bookMessages(t).then(
      (y) => f(y.map((p) => Ci(p, c(), i.current)).filter((p) => !!p)),
      () => {
      }
    ), () => {
      d = !0;
    };
  }, [e, t, n]);
  const l = L((d) => {
    const f = d.filter((m) => !m.document_id || m.document_id === t).map((m) => Ci(m, c(), i.current)).filter((m) => !!m);
    f.length && s((m) => [...m.filter((S) => !f.some((y) => y.messageId === S.messageId)), ...f]);
  }, [t]), u = L((d) => s((f) => f.filter((m) => m.key !== d)), []);
  return { marks: o, addRecords: l, removeMark: u };
}
function Iv(e, t) {
  return {
    page: e.page,
    pane: e.pane,
    ...e.pane === "translated" && t ? { translationVersion: t } : {},
    itemId: e.itemId,
    point: e.point,
    selectedText: e.selection
  };
}
function Nv(e, t, n) {
  var o;
  const r = xu(e);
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
function Av({ anchorOf: e, sourceOf: t, save: n }) {
  return {
    label: "存成笔记",
    title: "存成笔记：钉在问的那一处（回答里选着一段就只存那段），书页右边白边上看得到，能改",
    icon: /* @__PURE__ */ h(Yn, { ...Re, "aria-hidden": !0 }),
    available: (r) => !!e(r),
    run: (r, o) => {
      const s = e(r), a = (o.selection || o.text).trim();
      s && a && n(s, a, t(o.questionId));
    }
  };
}
function _v({ saved: e, onShow: t, onDone: n }) {
  return O(() => {
    if (!e) return;
    const r = setTimeout(n, e.error ? 5e3 : 3200);
    return () => clearTimeout(r);
  }, [e, n]), e ? /* @__PURE__ */ h("div", { className: "reader-note-saved", role: "status", "data-tone": e.error ? "error" : void 0, children: e.note ? /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ h(Yn, { ...Re, "aria-hidden": !0 }),
    /* @__PURE__ */ $("span", { children: [
      "存成笔记 · 第 ",
      e.note.anchor.page,
      " 页"
    ] }),
    /* @__PURE__ */ h(G, { className: "reader-note-saved-show", onClick: () => t(e.note), children: "看一眼" })
  ] }) : /* @__PURE__ */ $("span", { children: [
    "笔记没存成：",
    e.error
  ] }) }, e.serial) : null;
}
const Lv = dn(() => import("./ReaderAskPanel-C1S9fBro.js"));
function $v({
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
  pdfDocuments: S,
  loadTranslatedPdf: y,
  currentPage: p,
  visibleMode: b,
  activePanel: v = null,
  panelHost: w = null
}) {
  const g = j(() => ({ documentId: n, jobId: r, versionId: o }), [n, r, o]), k = L((U, z, te) => {
    const ie = U ? s.find((ge) => ge.itemId === U) : null, me = ie ? nt(ie, a, z) : null, _e = me && me.box.page === te ? rt(me, 1, 1) : null;
    return _e ? { x: _e.left, y: _e.top } : null;
  }, [s, a]), M = Pv({ port: e, documentId: n, resetKey: l, pointOf: k }), T = Rv({ port: e, book: g, onAppended: M.addRecords }), N = zw({ port: e, jobId: r, regions: s, metadata: a, goToPage: u, pdf: S.source, visibleMode: b }), [P, R] = A(null), [E, x] = A(null), _ = L(
    (U, z, te, ie) => nv({
      pageElement: (U == null ? void 0 : U.closest(`[${Ce}]`)) ?? null,
      clientX: z,
      clientY: te,
      itemId: c(),
      selection: ie,
      regions: s,
      bookmarks: i,
      metadata: a
    }),
    [c, s, i, a]
  ), D = L(() => {
    var z;
    const U = Pi(((z = globalThis.getSelection) == null ? void 0 : z.call(globalThis)) ?? null);
    return !U.text || !U.element || !U.rect ? null : _(U.element, U.rect.left + U.rect.width / 2, U.rect.top + U.rect.height / 2, U.text);
  }, [_]), [C, H] = A(null), [K, Y] = A(null), ne = I({ visible: T.visible, pending: T.pending, legacy: E });
  ne.current = { visible: T.visible, pending: T.pending, legacy: E };
  const ee = I(0), Z = L((U) => {
    const z = ++ee.current;
    dv(U, { citations: e == null ? void 0 : e.citations, jobId: r, regions: s, metadata: a }).then((te) => {
      z === ee.current && he(te);
    });
  }, [e, r, s, a, T.ask]), he = (U) => {
    const { visible: z, pending: te, legacy: ie } = ne.current;
    if (z && !ie && te && !Cv(te, U)) {
      H(U);
      return;
    }
    H(null), x(null), T.ask(U);
  };
  O(() => {
    (!T.pending || !T.visible) && H(null);
  }, [T.pending, T.visible]);
  const pe = j(() => C ? {
    label: Ov(C),
    replace: () => {
      H(null), T.setPending(C);
    },
    ...T.extras.length < Ru ? {
      add: () => {
        H(null), T.addExtra(C);
      }
    } : {},
    dismiss: () => H(null)
  } : null, [C, T.extras.length, T.setPending, T.addExtra]);
  O(() => {
    if (!e) return;
    const U = (z) => {
      var me;
      if (z.key !== "?" || z.metaKey || z.ctrlKey || z.altKey || z.defaultPrevented) return;
      const te = z.target;
      if ((me = te == null ? void 0 : te.closest) != null && me.call(te, "input, textarea, select, [contenteditable='true']")) return;
      const ie = D();
      ie && (z.preventDefault(), z.stopImmediatePropagation(), Z(ie));
    };
    return window.addEventListener("keydown", U, !0), () => window.removeEventListener("keydown", U, !0);
  }, [e, D, Z]);
  const ke = I(S);
  ke.current = S;
  const fe = I(y);
  fe.current = y;
  const ue = L(async ({ page: U, pane: z, region: te, canvas: ie }) => {
    const me = await Qs({ ...ke.current, loadTranslated: () => {
      var _e;
      return ((_e = fe.current) == null ? void 0 : _e.call(fe)) ?? Promise.resolve(null);
    } }, { page: U, pane: z, region: te, canvas: ie });
    return new File([me], Py(U, te), { type: "image/png" });
  }, []), [$e, oe] = A(null), de = I(T.pending);
  de.current = T.pending;
  const we = j(() => [{
    key: "page",
    label: "带上这一页",
    title: "带上这一页的截图（问的那一页，没有就是现在读的这页）：公式、图表、表格让 AI 直接看图",
    // 和左边「+」传文件分得开：一页纸上一张图（2026-11-29，以前 ImagePlus 和「+」太像）。
    icon: /* @__PURE__ */ h(Df, { ...Re, "aria-hidden": !0 }),
    run: () => {
      const U = de.current, z = (U == null ? void 0 : U.pane) || (b === "translated" ? "translated" : "source");
      return ue({ page: (U == null ? void 0 : U.page) || p() || 1, pane: z, region: Yr });
    }
  }], [ue, p, b]), [W, Q] = A(!1), [re, ye] = A(""), F = L(async (U) => {
    Q(!1), ye("");
    try {
      const z = await ue(U), te = _(U.point.target, U.point.x, U.point.y, "");
      oe((ie) => ({ id: ((ie == null ? void 0 : ie.id) || 0) + 1, files: [z] })), te ? Z({ ...te, itemId: null, sourceText: "", translatedText: "" }) : T.openMain();
    } catch (z) {
      ye(z instanceof Error ? z.message : String(z));
    }
  }, [ue, _, Z]), B = L(() => Q(!1), []), V = L(() => {
    ye(""), Q((U) => !U);
  }, []), ce = L(async (U) => {
    if (U.threadId && (e != null && e.threads) && n) {
      try {
        const z = await e.threads.get(n, U.threadId);
        x({ anchor: z.anchor || U.anchor, messages: z.messages || [], mark: U });
      } catch {
        x({ anchor: U.anchor, messages: [], mark: U });
      }
      return;
    }
    await q(U.messageId);
  }, [e, n]), q = async (U) => {
    x(null), await T.openMain();
    const z = U ? await T.locate(U) : null;
    z && Y((te) => ({ id: z, serial: ((te == null ? void 0 : te.serial) || 0) + 1 }));
  }, J = I(q);
  J.current = q;
  const se = L((U) => {
    var z;
    return void J.current((z = U.source) == null ? void 0 : z.messageId);
  }, []), le = j(() => t.enabled ? Av({
    anchorOf: (U) => Nv(U, k, b === "translated" ? "translated" : "source"),
    sourceOf: (U) => {
      var ie;
      const z = (ie = T.view.conversation) == null ? void 0 : ie.conversation_id, te = U ? T.storedIdOf(U) : null;
      return z && te ? { conversationId: z, messageId: te } : null;
    },
    save: (U, z, te) => {
      t.create(U, z, te).then(
        (ie) => R((me) => ({ note: ie, error: "", serial: ((me == null ? void 0 : me.serial) || 0) + 1 })),
        (ie) => R((me) => ({ note: null, error: ie instanceof Error ? ie.message : String(ie), serial: ((me == null ? void 0 : me.serial) || 0) + 1 }))
      );
    }
  }) : null, [t.enabled, t.create, k, b, T.view.conversation, T.storedIdOf]), ve = L((U) => {
    u(U.anchor.page, U.anchor.pane, "笔记"), t.setOpen({ id: U.id, editing: !1 }), R(null);
  }, [u, t.setOpen]), Ee = L((U) => {
    var ie;
    if (!e) return [];
    const z = Pi(((ie = globalThis.getSelection) == null ? void 0 : ie.call(globalThis)) ?? null), te = _(U.target, U.clientX, U.clientY, z.element ? z.text : "");
    return te ? [{
      key: "ask",
      label: te.selection ? "问这段" : "在这里提问",
      hint: te.selection ? "?" : void 0,
      // 选着字时也出现在选字浮条上（「复制 · 收藏 · 提问」，ReaderSelectionLayer）。
      inSelectionBar: te.selection ? "提问" : void 0,
      onSelect: () => Z(te)
    }, {
      key: "crop",
      label: "截一块问",
      onSelect: () => {
        ye(""), Q(!0);
      }
      // 选着字时是高亮那边的「批注这段」，不出两样差不多的。
    }, ...t.enabled && !te.selection ? [{
      key: "note",
      label: "在这里记一笔",
      onSelect: () => t.startDraft(Iv(te, o))
    }] : []] : [];
  }, [e, _, Z, t.enabled, t.startDraft, o]), Ae = E ? {
    anchor: E.anchor,
    messages: E.messages,
    onClose: () => x(null),
    onDelete: e != null && e.threads && E.mark.threadId ? () => {
      e.threads.remove(n, E.mark.threadId).catch(() => {
      }), M.removeMark(E.mark.key), x(null);
    } : void 0
  } : null, X = j(() => f ? (U, z) => {
    f(U, z ?? void 0), requestAnimationFrame(() => m(U, "translated"));
  } : null, [f, m]), ae = L((U) => jl(s, U), [s]), [be, Me] = A(0), Se = L(({ mode: U, width: z }) => {
    Me(U === "dock" ? Math.round(z) : 0);
  }, []), Be = !T.persistent || !!T.view.conversation || !!T.error, [Pe, qe] = A(0);
  O(() => {
    if (!T.visible) return;
    qe(p());
    let U = 0;
    const z = () => {
      window.clearTimeout(U), U = window.setTimeout(() => qe(p()), 200);
    };
    return document.addEventListener("scroll", z, { capture: !0, passive: !0 }), () => {
      document.removeEventListener("scroll", z, { capture: !0 }), window.clearTimeout(U);
    };
  }, [T.visible, p]);
  const Ue = e && (T.visible && Be || E) ? /* @__PURE__ */ h(Xn, { fallback: null, children: /* @__PURE__ */ h(
    Lv,
    {
      port: e,
      jobId: r,
      book: g,
      ask: T,
      legacy: Ae,
      onShowSelection: ({ page: U, pane: z }) => u(U, z, "提问"),
      onJumpToPage: (U) => u(U, void 0, "提问"),
      pageCount: d,
      onLayout: Se,
      dockTaken: v !== null,
      dockHost: w,
      onEditBlock: X,
      canEditBlock: ae,
      attachTools: we,
      attachRequest: $e,
      reading: Pe > 0 ? { page: Pe, pane: b === "translated" ? "translated" : "source" } : null,
      contextOffer: pe,
      focusMessage: K,
      extraAnswerActions: le ? [le] : void 0,
      citations: N.citations
    }
  ) }) : null, it = L(() => R(null), []), Xe = W || re || P ? /* @__PURE__ */ $(Ne, { children: [
    W ? /* @__PURE__ */ h(Mu, { onDone: (U) => void F(U), onCancel: B }) : null,
    re ? /* @__PURE__ */ $("p", { className: "reader-ask-crop-error", role: "alert", onClick: () => ye(""), children: [
      "截图没成：",
      re
    ] }) : null,
    /* @__PURE__ */ h(_v, { saved: P, onShow: ve, onDone: it })
  ] }) : null, Je = T.visible && Be || !!E, Ge = T.close, _t = L(() => {
    if (Je) {
      x(null), Ge();
      return;
    }
    T.openMain();
  }, [Je, Ge, T.openMain]);
  return { marks: M.marks, pointOf: k, onMark: ce, menuItems: Ee, panel: Ue, overlay: Xe, cropping: W, toggleCrop: V, open: T.openMain, toggle: _t, showing: Je, reserveRight: Je ? be : 0, enabled: !!e, backToConversation: se, citationFlash: N.flash, openCitation: N.openRef };
}
function Cv(e, t) {
  return e.page === t.page && e.pane === t.pane && e.itemId === t.itemId && e.selection === t.selection;
}
function Ov(e) {
  const t = [...e.selection].length, n = e.sentences;
  return `第 ${e.page} 页 · ${t ? `${t} 字` : n ? `第 ${n.from === n.to ? n.from : `${n.from}–${n.to}`} 句` : "这一块"}`;
}
const Dv = [{ keys: "选字 + ?", desc: "问选中的这段" }];
function Bv() {
  const e = We(), t = j(() => {
    try {
      return et().ask ?? null;
    } catch {
      return null;
    }
  }, []), { notes: n, bridge: r, margin: o } = Kt(), s = $v({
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
  }), { marks: a, pointOf: i, onMark: c, menuItems: l, panel: u, overlay: d, cropping: f, toggleCrop: m, enabled: S, toggle: y, showing: p, reserveRight: b, backToConversation: v, citationFlash: w, openCitation: g } = s;
  O(() => (r.current = S ? { backToConversation: v, openCitation: g } : {}, () => {
    r.current = {};
  }), [r, S, v, g]);
  const { documentId: k } = e, M = j(
    () => t ? tw({ marks: a, pointOf: i, port: t, documentId: k, open: o.open, setOpen: o.setOpen, onMark: c, onCite: g }) : [],
    [a, i, t, k, o, c, g]
  ), T = j(() => S ? {
    toolbarItems: [{
      key: "ask",
      label: "提问",
      title: "提问：问整本书、翻这本书以前的对话（问某一段：书页上右键，或选字按 ?）",
      Icon: Ps,
      pressed: p,
      onClick: y
    }, {
      // 底栏右边：框出书页上的一块，截图带进提问（和右键「截一块问」一样）。
      key: "crop",
      label: "截图",
      title: "截图：在书页上框出一块，带进提问（Esc 取消）",
      Icon: Bf,
      place: "bottom",
      pressed: f,
      onClick: m
    }],
    menuItems: l,
    margin: M,
    // 点了回答里的出处角标：原文栏那一页上那几句亮几秒（只看译文时是译文栏整段）。
    pageLayer: w ? ({ page: N, width: P, height: R, pane: E }) => /* @__PURE__ */ h(Fw, { flash: w, page: N, pane: E, width: P, height: R }) : void 0,
    shortcuts: Dv,
    reserveRight: b,
    // 「截一块问」时占着书页上的指针：不出悬停框、不选字。
    takesPointer: f
  } : {}, [S, l, M, y, p, b, f, m, w]);
  return at(T), /* @__PURE__ */ $(Ne, { children: [
    u,
    d
  ] });
}
const Fv = { id: "ask", title: "提问", Component: Bv };
function zv({ entry: e, saver: t, focused: n, onDone: r }) {
  const { drafts: o, flush: s } = t, a = t.failures[e.key], [i, c] = A(() => {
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
      Jn,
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
    a ? /* @__PURE__ */ $("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      a
    ] }) : null
  ] });
}
function Hv({ entry: e, writing: t, focused: n, state: r, onDone: o }) {
  var m;
  const { saver: s, setEditing: a, setImportant: i, remove: c, bridge: l, canWrite: u } = r, d = (m = e.note) != null && m.source && l.current.backToConversation ? e.note : null, f = e.quote ? /* @__PURE__ */ h("p", { className: "reader-margin-quote", children: e.quote }) : null;
  return t ? /* @__PURE__ */ $(Ne, { children: [
    f,
    /* @__PURE__ */ h(zv, { entry: e, saver: s, focused: n, onDone: o }, s.merges[e.key] ?? 0)
  ] }) : /* @__PURE__ */ $(Ne, { children: [
    f,
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-margin-text",
        onClick: (S) => {
          var y, p;
          !u || S.target.closest("a, sup.reader-note-cite") || ((p = (y = globalThis.getSelection) == null ? void 0 : y.call(globalThis)) == null ? void 0 : p.isCollapsed) === !1 || a(e.key);
        },
        children: /* @__PURE__ */ h(Js, { body: e.body, onCite: (S) => {
          var y, p;
          return (p = (y = l.current).openCitation) == null ? void 0 : p.call(y, S);
        } })
      }
    ),
    /* @__PURE__ */ $("div", { className: "reader-margin-words", children: [
      u ? /* @__PURE__ */ h(G, { className: "reader-margin-word", onClick: () => a(e.key), children: "改" }) : null,
      u ? /* @__PURE__ */ h(G, { className: "reader-margin-word", onClick: () => void i(e, !e.important), children: e.important ? "取消重点" : "标为重点" }) : null,
      /* @__PURE__ */ h(G, { className: "reader-margin-word", onClick: () => void c(e).catch(() => {
      }), children: "删" }),
      d ? /* @__PURE__ */ h(G, { className: "reader-margin-word", title: "打开对话，滚到存这条笔记的那一问", onClick: () => {
        var S, y;
        return (y = (S = l.current).backToConversation) == null ? void 0 : y.call(S, d);
      }, children: "回到对话" }) : null
    ] })
  ] });
}
function Uv({ notes: e }) {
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
      Jn,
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
          Vr(s.nativeEvent) || (s.key === "Escape" || s.key === "Enter" && (s.metaKey || s.ctrlKey)) && (s.preventDefault(), s.stopPropagation(), o());
        }
      }
    ),
    e.error ? /* @__PURE__ */ $("p", { className: "reader-annotation-failure", role: "alert", children: [
      "没存成：",
      e.error
    ] }) : null
  ] });
}
function jv() {
  const { activePanel: e } = We(), { annotations: t, notes: n, editing: r, setEditing: o, saver: s, setImportant: a, remove: i, bridge: c, canWrite: l } = Kt(), { open: u, draft: d, setOpen: f, close: m } = n, S = e === zn;
  return j(() => {
    var w;
    if (!l) return [];
    const y = { saver: s, setEditing: o, setImportant: a, remove: i, bridge: c, canWrite: l }, p = (g) => {
      var k, M;
      return (M = (k = c.current).backToConversation) == null ? void 0 : M.call(k, g);
    }, b = (g) => {
      var k, M;
      return (M = (k = c.current).openCitation) == null ? void 0 : M.call(k, g);
    }, v = t.flatMap((g) => {
      var K;
      const { key: k, note: M, page: T, pane: N, y: P } = g, R = !S && r === k, E = !S && !!s.failures[k], x = R || E;
      if (!M && !x) return [];
      const _ = x || !!(M && (u == null ? void 0 : u.id) === M.id), D = () => {
        o((Y) => Y === k ? null : Y), m();
      }, C = M ? Ys(M.body, 80) : "正在写", H = (K = g.highlight) == null ? void 0 : K.rects.at(-1);
      return [{
        key: k,
        kind: "note",
        page: T,
        pane: N,
        y: P,
        title: C,
        ...H ? { foot: { x: H.x, y: H.y + H.h } } : null,
        label: `${M ? "笔记" : "批注"}：${C}`,
        open: _,
        toggle: (Y) => {
          Y ? M && (o(null), f({ id: M.id, editing: !1 })) : D();
        },
        body: (Y) => {
          const ne = /* @__PURE__ */ h(
            Hv,
            {
              entry: g,
              writing: x,
              focused: R,
              state: y,
              onDone: () => o((ee) => ee === k ? null : ee)
            }
          );
          return Y ? M && !x ? /* @__PURE__ */ h(Qo, { note: M, anchor: M.anchor, editing: (u == null ? void 0 : u.editing) ?? !1, notes: n, important: { on: g.important, toggle: () => void a(g, !g.important) }, onBack: c.current.backToConversation ? p : void 0, onCite: b }) : /* @__PURE__ */ h("div", { className: "reader-note-card reader-floating-surface", children: ne }) : ne;
        }
      }];
    });
    return d && v.push({
      key: `note:${It}`,
      kind: "note",
      page: d.page,
      pane: d.pane,
      y: ((w = d.point) == null ? void 0 : w.y) ?? 0.04,
      title: "正在记",
      label: "正在记的这一笔",
      open: (u == null ? void 0 : u.id) === It,
      toggle: (g) => {
        g || m();
      },
      body: (g) => g ? /* @__PURE__ */ h(Qo, { note: null, anchor: d, editing: !0, notes: n }) : /* @__PURE__ */ h(Uv, { notes: n })
    }), v;
  }, [t, n, u, d, f, m, r, o, s, a, i, c, l, S]);
}
function Wv({ removed: e, onUndo: t }) {
  return e ? /* @__PURE__ */ $("div", { className: "reader-note-saved", role: "status", children: [
    /* @__PURE__ */ h("span", { title: e.failure || void 0, children: e.failure ? "没放回来" : `已删除${e.label}` }),
    /* @__PURE__ */ h(G, { className: "reader-note-saved-show", onClick: t, children: e.failure ? "重试" : "撤销" })
  ] }, e.serial) : null;
}
function ea(e) {
  const t = I(!1);
  return e && (t.current = !0), t.current;
}
const qv = dn(() => import("./AnnotationsPanel-BvnWH2lY.js").then((e) => ({ default: e.ReaderAnnotationsPanel }))), Pu = { id: zn, label: "批注", short: "批注", Icon: Yn, needsJob: !1, width: 340 };
function Kv() {
  const e = We(), t = e.activePanel === Pu.id;
  if (!ea(t)) return null;
  const r = /* @__PURE__ */ h(Xn, { fallback: null, children: /* @__PURE__ */ h(qv, { open: t, onClose: e.closePanel }) });
  return e.panelHost ? hn(r, e.panelHost) : r;
}
function Xv() {
  const { activePanel: e, versionId: t } = We(), { removed: n, undo: r, problem: o, canWrite: s, notes: a, focus: i, bridge: c } = Kt(), l = jv(), u = j(() => s ? {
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
    /* @__PURE__ */ h(Kv, {}),
    /* @__PURE__ */ h(Wv, { removed: n, onUndo: r }),
    o && e !== zn ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: o }) : null
  ] });
}
const Vv = {
  id: "annotations",
  title: "批注",
  Component: Xv,
  panels: [Pu]
};
function _r() {
  try {
    return et().translationVersions ?? null;
  } catch {
    return null;
  }
}
function Yv(e) {
  return e.map((t) => ({ ...t, source: { ...t.translated } }));
}
function Jv(e, t, n) {
  var r;
  return ((r = e.find((o) => o.jobIds.includes(t))) == null ? void 0 : r.versionId) || n || "";
}
function Iu(e, t, n) {
  const r = new URL(e);
  return r.searchParams.set("job_id", t), r.searchParams.delete("block_id"), n && r.searchParams.set("page_idx", `${n - 1}`), `${r.pathname}${r.search}${r.hash}`;
}
function Gv({ documentId: e, jobId: t }) {
  const [n, r] = A([]), [o, s] = A(null), [a, i] = A(null);
  O(() => {
    r([]), i(null);
    const l = _r();
    if (!l || !e) return;
    let u = !1;
    return l.list(e).then((d) => {
      u || (r(d.versions), s(d.currentVersionId), i(d.study ?? null));
    }).catch(() => {
    }), () => {
      u = !0;
    };
  }, [e, t]);
  const c = a != null && a.jobIds.includes(t) ? a.versionId : Jv(n, t, o);
  return j(() => ({ versions: n, readingVersionId: c, currentVersionId: o, study: a }), [n, c, o, a]);
}
function Zv({ documentId: e, jobId: t, versions: n, readingVersionId: r }) {
  const [o, s] = A(null), [a, i] = A(""), [c, l] = A(""), u = I(0);
  O(() => {
    u.current += 1, s(null), i(""), l("");
  }, [e, t]);
  const d = L((S) => {
    const y = _r(), p = n.find((v) => v.versionId === S);
    if (!y || !p || !e) return;
    const b = ++u.current;
    i(S), l(""), (async () => {
      const v = et(), w = await y.resolveJob(e, S);
      if (!w) throw new Error("这一份还没有能读的译文。");
      const g = await v.loadReaderPayload(w, { includeOptionalArtifacts: !0 }), k = v.resolveReaderTranslatedPdfUrl(g.jobPayload, g.manifestPayload);
      if (!k) throw new Error("这一份没有译文 PDF。");
      return { versionId: S, name: p.name, jobId: w, url: k, regions: Yv(Yc(g.regionsPayload)) };
    })().then((v) => {
      b === u.current && s(v);
    }).catch((v) => {
      b === u.current && l((v == null ? void 0 : v.message) || "这一份打不开。");
    }).finally(() => {
      b === u.current && i("");
    });
  }, [e, n]), f = L(() => {
    u.current += 1, s(null), i(""), l("");
  }, []), m = L(async () => {
    var p, b;
    const S = _r();
    if (!S || !o || !e) return;
    try {
      await S.select(e, o.versionId);
    } catch (v) {
      l((v == null ? void 0 : v.message) || "换不过去，请稍后再试。");
      return;
    }
    const y = (p = globalThis.location) == null ? void 0 : p.href;
    y && ((b = globalThis.history) == null || b.replaceState(globalThis.history.state, "", Iu(y, o.jobId))), s(null);
  }, [o, e]);
  return j(() => ({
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
function Qv(e) {
  return e.available ? {
    key: "compare",
    label: "对比版本",
    title: "对比版本：左边换成这本书的另一份译文",
    Icon: Ff,
    place: "compare",
    pressed: !!(e.compared || e.loading),
    popup: (t) => /* @__PURE__ */ h(mb, { compare: e, onDone: t })
  } : null;
}
function e0(e) {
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
function t0() {
  var i;
  const e = We(), t = Zv({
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
  const a = j(() => {
    const c = Qv(t);
    return { toolbarItems: c ? [c] : [], comparedDocument: e0(t) };
  }, [t]);
  return at(a), null;
}
const n0 = { id: "compare", title: "对比版本", Component: t0 }, as = "data-page-surface", is = /* @__PURE__ */ new WeakMap();
function r0(e, t) {
  return is.set(e, t), e.setAttribute(as, ""), () => {
    is.delete(e), e.removeAttribute(as);
  };
}
function Ft(e) {
  var n;
  const t = (n = e == null ? void 0 : e.closest) == null ? void 0 : n.call(e, `[${as}]`);
  return t ? is.get(t) ?? null : null;
}
function Hn(e) {
  var n;
  const t = e.target instanceof Element ? e.target : null;
  return ((n = Ft(t)) == null ? void 0 : n.flatten(e.clientX, e.clientY)) ?? { target: t, clientX: e.clientX, clientY: e.clientY };
}
function Nu(e) {
  return !e || e.isCollapsed || !e.rangeCount ? [] : Au(e.getRangeAt(0));
}
function Au(e) {
  var a;
  const t = e.commonAncestorContainer, n = t.nodeType === 3 ? [t] : (() => {
    const i = [], c = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    for (let l = c.nextNode(); l; l = c.nextNode()) e.intersectsNode(l) && i.push(l);
    return i;
  })(), r = [], o = /* @__PURE__ */ new Map();
  for (const i of n) {
    const c = (a = i.parentElement) == null ? void 0 : a.closest(rs);
    if (!c) continue;
    const l = c.closest(`.${pt}`) ?? c;
    let u = o.get(l);
    u || (u = l.getBoundingClientRect(), o.set(l, u));
    const d = document.createRange();
    if (d.selectNodeContents(i), i === e.startContainer && d.setStart(i, e.startOffset), i === e.endContainer && d.setEnd(i, e.endOffset), !!d.toString().trim())
      for (const f of d.getClientRects()) {
        const m = Math.max(f.left, u.left), S = Math.min(f.right, u.right);
        S - m > 0.5 && r.push({ left: m, top: f.top, right: S, bottom: f.bottom });
      }
  }
  const s = t.nodeType === 1 ? t : t.parentElement;
  for (const i of (s == null ? void 0 : s.querySelectorAll(".reader-layout-page svg.reader-layout-math")) ?? []) {
    if (!e.intersectsNode(i)) continue;
    const c = i.getBoundingClientRect();
    c.width > 0.5 && r.push({ left: c.left, top: c.top, right: c.right, bottom: c.bottom });
  }
  return Xw(r);
}
const lr = (e) => Math.min(1, Math.max(0, e));
function _u(e, t) {
  const n = /* @__PURE__ */ new Map();
  for (const r of e) {
    const o = (r.left + r.right) / 2, s = (r.top + r.bottom) / 2, a = t.find((f) => o >= f.left && o <= f.left + f.width && s >= f.top && s <= f.top + f.height);
    if (!a || a.width <= 0 || a.height <= 0) continue;
    const i = lr((r.left - a.left) / a.width), c = lr((r.top - a.top) / a.height), l = { x: i, y: c, w: lr((r.right - a.left) / a.width) - i, h: lr((r.bottom - a.top) / a.height) - c };
    if (l.w <= 0 || l.h <= 0) continue;
    const u = `${a.pane}:${a.page}`, d = n.get(u) ?? { page: a.page, pane: a.pane, rects: [] };
    d.rects.push(l), n.set(u, d);
  }
  return [...n.values()];
}
function zt(e) {
  const t = e.getBoundingClientRect();
  if (!t.width) return null;
  const n = e.offsetWidth || 0, r = n ? t.width / n : 1, o = Number(e.getAttribute(jr)) || 0;
  return {
    page: Number(e.getAttribute(Ce)) || 0,
    pane: e.getAttribute(Le) || "",
    left: t.left,
    top: t.top,
    width: t.width,
    height: o ? o * r : t.height
  };
}
function Zr(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  const n = Nu(e);
  if (!n.length) return [];
  const r = [];
  for (const o of document.querySelectorAll(`[${Ce}][${Le}]`)) {
    const s = zt(o);
    s && r.push(s);
  }
  return _u(n, r);
}
const Oi = 4, o0 = 0.25;
function s0(e, t, n) {
  const r = [];
  for (const i of [...e].sort((c, l) => c - l)) {
    const c = r[r.length - 1];
    c && i - c.left <= Oi ? c.count += 1 : r.push({ left: i, count: 1 });
  }
  const o = Math.max(0, ...r.map(({ count: i }) => i));
  if (o < 3) return null;
  const s = [];
  for (const { left: i, count: c } of r)
    c < Math.max(3, o * 0.35) || (!s.length || i - s[s.length - 1] > n * o0) && s.push(i);
  const a = s.filter((i) => i <= t + Oi).pop();
  return a === void 0 ? null : { left: a, first: a === s[0] };
}
const a0 = ".textLayer", Di = 8, i0 = 36, Bi = 56, c0 = 56, l0 = 28, u0 = 18, d0 = 54;
function Lu(e) {
  return e ? e.nodeType === 1 ? e : e.parentElement : null;
}
function Ot(e = ((t) => (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis))() ?? null) {
  if (!e || e.isCollapsed || !e.rangeCount) return null;
  const n = e.getRangeAt(0), r = Yw(n);
  if (!r) return null;
  const o = Eu(e);
  if (!o) return null;
  const s = r.closest(`[${Ce}]`);
  return {
    text: o,
    page: Math.max(1, Number(s == null ? void 0 : s.getAttribute(Ce)) || 1),
    pane: (s == null ? void 0 : s.getAttribute(Le)) === "translated" ? "translated" : "source",
    layer: r
  };
}
async function f0(e) {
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
async function ta({ text: e, page: t, pane: n }) {
  const r = await f0(e);
  return r && Xr({ text: e, page: t, pane: n }), r;
}
const $u = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || "");
function h0() {
  const e = Ot();
  return e ? [{ key: "copy", label: "复制", hint: $u ? "⌘C" : "Ctrl+C", onSelect: () => {
    ta(e);
  } }] : [];
}
function m0(e) {
  return [...e.querySelectorAll("span")].filter((t) => !t.classList.contains("markedContent") && !t.querySelector("span"));
}
function p0(e) {
  let t = 0, n = null;
  return e.map((r) => {
    const o = r.getBoundingClientRect(), s = o.top + o.height / 2;
    return n && Math.abs(s - n.center) > Math.max(o.height, n.height) / 2 && (t += 1), n = { center: s, height: o.height || (n == null ? void 0 : n.height) || 0 }, { text: r.textContent || "", line: t };
  });
}
function g0(e) {
  const t = [], n = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let r = n.nextNode(); r; r = n.nextNode()) t.push(r);
  return t;
}
function Fi(e, t) {
  const n = Lu(e), r = n == null ? void 0 : n.closest(a0), o = n == null ? void 0 : n.closest("span");
  if (!r || !o) return null;
  const s = m0(r), a = s.indexOf(o);
  if (a < 0) return null;
  const i = Math.max(0, a - 60), c = s.slice(i, Math.min(s.length, a + 61)), l = Kw(p0(c), a - i);
  if (!l) return null;
  const u = g0(c[t === "start" ? l[0] : l[1]]);
  return u.length ? t === "start" ? { node: u[0], offset: 0 } : { node: u[u.length - 1], offset: u[u.length - 1].length } : null;
}
function y0(e) {
  if (!e || e.isCollapsed || !e.rangeCount) return !1;
  const t = e.getRangeAt(0), n = Fi(t.startContainer, "start"), r = Fi(t.endContainer, "end");
  if (!n && !r) return !1;
  const o = t.cloneRange();
  return n && t.comparePoint(n.node, n.offset) <= 0 && o.setStart(n.node, n.offset), r && t.comparePoint(r.node, r.offset) >= 0 && o.setEnd(r.node, r.offset), o.compareBoundaryPoints(Range.START_TO_START, t) === 0 && o.compareBoundaryPoints(Range.END_TO_END, t) === 0 ? !1 : (e.removeAllRanges(), e.addRange(o), !0);
}
function b0(e, t, n) {
  var c, l;
  const r = e.closest(`[${Ce}]`), o = r == null ? void 0 : r.closest(`.${pt}`);
  if (!r || !o || r.closest("[data-reader-spread]") || (c = globalThis.matchMedia) != null && c.call(globalThis, "(pointer: coarse)").matches) return null;
  const s = r.getBoundingClientRect();
  if (((l = n.current) == null ? void 0 : l.layer) !== e || Math.abs(n.current.width - s.width) > 1) {
    const u = [...e.querySelectorAll("span, text")].flatMap((d) => {
      const f = d.getBoundingClientRect();
      return f.width > 1 && f.height > 1 ? [f.left - s.left] : [];
    });
    n.current = { layer: e, width: s.width, lefts: u };
  }
  const a = s0(n.current.lefts, t - s.left, s.width);
  if (!(a != null && a.first)) return null;
  const i = s.left + a.left - u0;
  return i - Math.max(s.left, o.getBoundingClientRect().left) >= d0 ? i : null;
}
function w0({ menuItemsAt: e }) {
  const t = I(null), n = I(!1), r = I(!1), o = I(0), s = I(e);
  s.current = e;
  const [a, i] = A(null), c = I(null), l = I(null), u = L(() => {
    var P;
    o.current = 0;
    const f = t.current;
    if (!f) return;
    const m = ((P = globalThis.getSelection) == null ? void 0 : P.call(globalThis)) ?? null, S = Nu(m), y = S.length && m ? Ft(Lu(m.getRangeAt(0).startContainer)) : null, p = y ? S.flatMap((R) => y.project(R) ?? []) : S, b = y ? [] : p, v = f.getBoundingClientRect();
    for (; f.children.length > b.length; ) f.lastElementChild.remove();
    if (b.forEach((R, E) => {
      const x = f.children[E] ?? f.appendChild(document.createElement("div"));
      x.className = "reader-selection-band", x.style.left = `${R.left - v.left}px`, x.style.top = `${R.top - v.top}px`, x.style.width = `${R.right - R.left}px`, x.style.height = `${R.bottom - R.top}px`;
    }), !n.current) return;
    const w = Ot(m);
    if (!w || !p.length) {
      n.current = !1, i(null);
      return;
    }
    const g = p[0], k = p[p.length - 1], M = (Math.min(...p.map((R) => R.left)) + Math.max(...p.map((R) => R.right))) / 2 - v.left, T = g.top - v.top - Di - i0, N = y ? null : b0(w.layer, g.left, l);
    i((R) => {
      var D;
      const E = R && R.text === w.text ? R.actions : s.current({
        target: w.layer,
        clientX: (S[0].left + S[0].right) / 2,
        clientY: (S[0].top + S[0].bottom) / 2,
        page: w.page
      }).filter((C) => C.inSelectionBar), x = N !== null;
      let _ = { left: 0, top: 0 };
      if (x) {
        const C = (E.length + 1) * l0, H = (g.top + g.bottom) / 2 - v.top;
        _ = { left: N - v.left, top: Math.min(Math.max(H - C / 2, Bi), v.height - C - c0) };
      } else {
        const C = ((D = c.current) == null ? void 0 : D.offsetWidth) || 220;
        _ = { left: Math.min(Math.max(M, C / 2 + 8), v.width - C / 2 - 8), top: T >= Bi ? T : k.bottom - v.top + Di };
      }
      return R && R.text === w.text && R.aside === x && Math.abs(R.left - _.left) < 0.5 && Math.abs(R.top - _.top) < 0.5 ? R : { aside: x, ..._, text: w.text, page: w.page, pane: w.pane, actions: E };
    });
  }, []), d = L(() => {
    o.current || (o.current = requestAnimationFrame(u));
  }, [u]);
  return O(() => {
    const f = t.current, m = f == null ? void 0 : f.parentElement, S = f == null ? void 0 : f.closest(`.${El}`);
    if (!f || !m) return;
    const y = () => {
      S && delete S.dataset.selectPane;
    }, p = (g) => {
      var T, N, P;
      const k = g.target;
      if (k && ((T = c.current) != null && T.contains(k))) return;
      n.current = !1, i(null);
      const M = (P = (N = k == null ? void 0 : k.closest) == null ? void 0 : N.call(k, `[${Ce}][${Le}]`)) == null ? void 0 : P.getAttribute(Le);
      r.current = !!(M || Ft(k)) && g.button === 0, S && M && g.button === 0 && (S.dataset.selectPane = M);
    }, b = (g) => {
      var T;
      y();
      const k = r.current;
      if (r.current = !1, g.button !== 0 || !k) return;
      const M = ((T = globalThis.getSelection) == null ? void 0 : T.call(globalThis)) ?? null;
      Ot(M) && (y0(M), n.current = !0, d());
    }, v = (g) => {
      const k = Ot();
      !k || !g.clipboardData || (g.clipboardData.setData("text/plain", k.text), g.preventDefault(), Xr({ text: k.text, page: k.page, pane: k.pane }));
    }, w = (g) => {
      g.key === "Escape" && n.current && (g.stopPropagation(), n.current = !1, i(null));
    };
    return m.addEventListener("pointerdown", p, !0), window.addEventListener("pointerup", b), window.addEventListener("pointercancel", y), document.addEventListener("selectionchange", d), document.addEventListener("copy", v), document.addEventListener("keydown", w), m.addEventListener("scroll", d, { capture: !0, passive: !0 }), window.addEventListener("resize", d), () => {
      y(), o.current && cancelAnimationFrame(o.current), m.removeEventListener("pointerdown", p, !0), window.removeEventListener("pointerup", b), window.removeEventListener("pointercancel", y), document.removeEventListener("selectionchange", d), document.removeEventListener("copy", v), document.removeEventListener("keydown", w), m.removeEventListener("scroll", d, { capture: !0 }), window.removeEventListener("resize", d);
    };
  }, [d]), /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ h("div", { className: "reader-selection-paint", ref: t, "aria-hidden": "true" }),
    a ? /* @__PURE__ */ h(
      v0,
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
function v0({ bar: e, onDone: t, ref: n }) {
  const [r, o] = A(!1);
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
          G,
          {
            className: "reader-selection-action",
            title: $u ? "复制（⌘C）" : "复制（Ctrl+C）",
            onClick: () => {
              ta(e).then((s) => o(s));
            },
            children: [
              r ? /* @__PURE__ */ h(Mr, { ...Re, "aria-hidden": !0 }) : /* @__PURE__ */ h(Is, { ...Re, "aria-hidden": !0 }),
              /* @__PURE__ */ h("span", { children: r ? "已复制" : "复制" })
            ]
          }
        ),
        e.actions.map((s) => {
          const a = s.icon ?? Ps;
          return /* @__PURE__ */ $(
            G,
            {
              className: "reader-selection-action",
              title: s.disabled || (s.hint ? `${s.label}（${s.hint}）` : s.label),
              disabled: !!s.disabled,
              onClick: () => {
                t(), s.onSelect();
              },
              children: [
                /* @__PURE__ */ h(a, { ...Re, "aria-hidden": !0 }),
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
function En(e, t, n, r) {
  return e.filter((o) => o.page === t && o.pane === n && !(n === "translated" && o.versionId && r && o.versionId !== r));
}
function ko(e, t, n, r = 2e-3) {
  for (let o = e.length - 1; o >= 0; o -= 1) {
    const s = e[o];
    if (s.rects.some((a) => t >= a.x - r && t <= a.x + a.w + r && n >= a.y - r && n <= a.y + a.h + r)) return s;
  }
  return null;
}
function k0(e, t, n, r) {
  const o = `${r || ""}`.trim();
  return e.find((s) => s.page === t && s.pane === n && s.text.trim() === o) ?? null;
}
const S0 = 4e3, zi = 146;
function Cu(e, t) {
  const n = Ot();
  if (!n) return null;
  const r = Zr().filter((i) => i.pane === "source" || i.pane === "translated");
  if (!r.length) return null;
  const o = n.text.slice(0, S0), s = r.map((i) => k0(t.highlights, i.page, i.pane, o));
  return { mark: (i = !1) => {
    var l, u;
    const c = r.map(async (d, f) => {
      const m = d.pane;
      if (s[f]) return s[f];
      const S = d.rects[0], y = Gr(e.regions, e.metadata, m, d.page, { x: S.x + Math.min(S.w, 0.01), y: S.y + S.h / 2 });
      return t.add({
        page: d.page,
        pane: m,
        versionId: m === "translated" ? e.versionId : null,
        itemId: (y == null ? void 0 : y.itemId) ?? null,
        rects: d.rects.slice(0, 200),
        text: o,
        color: "yellow",
        important: i
      });
    });
    return (u = (l = globalThis.getSelection) == null ? void 0 : l.call(globalThis)) == null || u.removeAllRanges(), c;
  }, sames: s, done: s.every(Boolean) };
}
function T0(e, t, n = null) {
  const r = Cu(e, t);
  if (!r) return [];
  const { done: o, mark: s, sames: a } = r, i = a.every((c) => c == null ? void 0 : c.important);
  return [{
    key: "highlight",
    label: o ? "已高亮" : "高亮这段",
    inSelectionBar: o ? void 0 : "高亮",
    icon: zf,
    onSelect: () => {
      o || s();
    }
  }, {
    key: "important",
    label: i ? "取消重点" : "标为重点",
    inSelectionBar: i ? "取消重点" : "重点",
    icon: i ? Vn : Fr,
    onSelect: () => {
      for (const c of s(!0)) c.then((l) => {
        if (l && l.important === i) return t.setImportant(l.id, !i);
      });
    }
  }, ...n ? [{
    key: "annotate",
    label: "批注这段",
    inSelectionBar: "批注",
    icon: Yn,
    onSelect: () => void s()[0].then((c) => {
      c && n(c);
    })
  }] : []];
}
function E0({ highlights: e, width: t, height: n, focus: r, shown: o }) {
  var l;
  const s = I(null), a = I(0), c = r !== null && (o.current !== r.serial || a.current === r.serial) && (r == null ? void 0 : r.from) === "list" ? (l = e.find((u) => `highlight:${u.id}` === r.key)) == null ? void 0 : l.id : void 0;
  return O(() => {
    if (!c) return;
    const u = r.serial;
    if (a.current === u) return;
    const d = setTimeout(() => {
      var f, m, S;
      o.current = u, a.current = u, (S = (m = (f = s.current) == null ? void 0 : f.querySelector(".is-pointed")) == null ? void 0 : m.scrollIntoView) == null || S.call(m, { block: "center", behavior: "smooth" });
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
function M0({ picked: e, important: t, onAnnotate: n, onImportant: r, onRemove: o, onClose: s }) {
  const [a, i] = A(!1);
  return /* @__PURE__ */ $(
    "div",
    {
      className: "reader-selection-bar reader-highlight-bar",
      role: "toolbar",
      "aria-label": "高亮",
      style: { left: e.left, top: e.top },
      onPointerDown: (c) => c.preventDefault(),
      children: [
        n ? /* @__PURE__ */ $(G, { className: "reader-selection-action", title: "给这段写批注", onClick: n, children: [
          /* @__PURE__ */ h(Yn, { ...Re, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "批注" })
        ] }) : null,
        /* @__PURE__ */ $(G, { className: "reader-selection-action", title: t ? "不再是重点" : "标成重点：右边的尺子上画一条黄线、写着名字", onClick: r, children: [
          t ? /* @__PURE__ */ h(Vn, { ...Re, "aria-hidden": !0 }) : /* @__PURE__ */ h(Fr, { ...Re, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: t ? "取消重点" : "重点" })
        ] }),
        /* @__PURE__ */ $(G, { className: "reader-selection-action", title: "复制这段", onClick: () => {
          ta(e.highlight).then((c) => {
            i(c), c && setTimeout(s, 600);
          });
        }, children: [
          /* @__PURE__ */ h(Is, { ...Re, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: a ? "已复制" : "复制" })
        ] }),
        /* @__PURE__ */ $(G, { className: "reader-selection-action", title: "删除这条高亮", onClick: o, children: [
          /* @__PURE__ */ h(zr, { ...Re, "aria-hidden": !0 }),
          /* @__PURE__ */ h("span", { children: "删除" })
        ] })
      ]
    }
  );
}
function x0() {
  const e = We(), { highlights: t, annotations: n, canHighlight: r, canWrite: o, focus: s, point: a, annotate: i, setImportant: c, remove: l } = Kt(), [u, d] = A(null), f = I(0), m = I(!1);
  m.current = !!u;
  const { shellEl: S, versionId: y } = e;
  O(() => {
    if (!S || !r) return;
    const R = S.closest(".reader-stage") ?? S, E = (D) => {
      var ee, Z, he, pe;
      if (D.button !== 0 || ((Z = (ee = globalThis.getSelection) == null ? void 0 : ee.call(globalThis)) == null ? void 0 : Z.isCollapsed) === !1) return;
      const C = Hn(D), H = (pe = (he = C.target) == null ? void 0 : he.closest) == null ? void 0 : pe.call(he, `[${Ce}][${Le}]`), K = H ? zt(H) : null;
      if (!K) {
        Ft(C.target) && d(null);
        return;
      }
      const Y = En(t.highlights, K.page, K.pane, y), ne = ko(Y, (C.clientX - K.left) / K.width, (C.clientY - K.top) / K.height);
      d(ne ? { highlight: ne, left: Math.max(zi, Math.min(D.clientX, globalThis.innerWidth - zi)), top: Math.max(8, D.clientY - 42) } : null), ne && a(`highlight:${ne.id}`, "page");
    }, x = () => d(null), _ = (D) => {
      D.key !== "Escape" || !m.current || (D.stopPropagation(), x());
    };
    return R.addEventListener("click", E), R.addEventListener("scroll", x, { capture: !0, passive: !0 }), document.addEventListener("keydown", _), () => {
      R.removeEventListener("click", E), R.removeEventListener("scroll", x, { capture: !0 }), document.removeEventListener("keydown", _);
    };
  }, [S, r, t.highlights, y, a]);
  const { highlights: p, add: b, setImportant: v, remove: w } = t, { regions: g, metadata: k } = e, M = L((R) => {
    var K, Y;
    const E = T0({ regions: g, metadata: k, versionId: y }, { highlights: p, add: b, setImportant: v }, o ? i : null);
    if (E.length) return E;
    const x = Hn(R), _ = (Y = (K = x.target) == null ? void 0 : K.closest) == null ? void 0 : Y.call(K, `[${Ce}][${Le}]`), D = _ ? zt(_) : null, C = D ? ko(En(p, D.page, D.pane, y), (x.clientX - D.left) / D.width, (x.clientY - D.top) / D.height) : null, H = C ? n.find(({ highlight: ne }) => (ne == null ? void 0 : ne.id) === C.id) : null;
    return H ? [{
      key: "important",
      label: H.important ? "取消重点" : "标为重点",
      icon: H.important ? Vn : Fr,
      onSelect: () => void c(H, !H.important)
    }] : [];
  }, [g, k, y, p, b, v, o, i, n, c]), T = j(() => ({
    mark: async () => {
      const R = Cu({ regions: g, metadata: k, versionId: y }, { highlights: p, add: b });
      return R ? (await Promise.all(R.mark())).filter((x, _) => !!x && !R.sames[_]) : [];
    },
    at: (R, E, x, _) => ko(En(p, R, E, y), x, _),
    erasable: ({ id: R }) => !R.startsWith("pending-") && !n.some(({ highlight: E, note: x }) => (E == null ? void 0 : E.id) === R && x),
    remove: ({ id: R }) => w(R),
    restore: ({ id: R, createdAt: E, ...x }) => b(x)
  }), [g, k, y, p, b, w, n]), N = j(() => r ? {
    menuItems: M,
    pageLayer: ({ page: R, pane: E, width: x, height: _, active: D }) => D && E !== "compare" ? /* @__PURE__ */ h(E0, { highlights: En(p, R, E, y), width: x, height: _, focus: s, shown: f }) : null,
    book: {
      marker: T,
      paint: (R, E) => En(p, R, E, y).map(({ id: x, rects: _ }) => ({
        kind: "highlight",
        id: x,
        rects: _,
        pointed: (s == null ? void 0 : s.from) === "list" && s.key === `highlight:${x}` ? s.serial : void 0
      }))
    }
  } : {}, [r, M, p, y, s, T]);
  at(N);
  const P = u ? n.find(({ highlight: R }) => (R == null ? void 0 : R.id) === u.highlight.id) : null;
  return /* @__PURE__ */ $(Ne, { children: [
    u ? /* @__PURE__ */ h(
      M0,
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
const R0 = { id: "highlights", title: "高亮", Component: x0 }, P0 = '"Times New Roman", "Tinos", "Liberation Serif", "Source Han Serif SC", "Noto Serif CJK SC", serif', ur = 1.5;
function I0(e, t) {
  const n = je(e);
  if (n === "formula") {
    const o = `${e.markdown || e.source.text || ""}`.trim();
    return o ? { kind: "display_formula", content: o } : null;
  }
  if (n !== "text") return null;
  const r = t === "translated" ? `${e.translatedBlockText || e.markdown || e.translated.text || ""}`.trim() : `${e.source.text || ""}`.trim();
  return r ? { kind: e.regionType || "text", content: r } : null;
}
function N0(e) {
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
function A0({ page: e, width: t, height: n, regions: r, metadata: o, text: s, arrivedAt: a }) {
  const { items: i, scale: c } = j(() => {
    var f;
    const l = [];
    let u = 0;
    const d = [...r].sort((m, S) => (m.readingOrder ?? 0) - (S.readingOrder ?? 0));
    for (const m of d) {
      const S = I0(m, s);
      if (!S) continue;
      const y = nt(m, o, "source");
      if (!y || y.box.page !== e) continue;
      const p = rt(y, t, n);
      !p || p.width < 2 || p.height < 2 || (!u && ((f = y.pageSize) != null && f.width) && (u = t / y.pageSize.width), l.push({
        order: l.length,
        item: {
          itemId: m.itemId,
          translatedText: S.content,
          status: "html",
          kind: S.kind,
          sourceText: m.source.text || "",
          typography: s === "source" && S.kind !== "display_formula" ? { font_family: P0 } : void 0,
          rect: {
            left: p.left - ur,
            top: p.top - ur,
            width: p.width + ur * 2,
            height: p.height + ur * 2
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
      children: /* @__PURE__ */ h(qs, { item: l, pageScale: c })
    },
    `${l.itemId}:${l.changedAtSeq}`
  )) }) : null;
}
const _0 = [
  { value: null, label: "关", hint: "看原来的 PDF" },
  { value: "translated", label: "画译文", hint: "原文页上按 OCR 的框用 HTML 画译文" },
  { value: "source", label: "画原文", hint: "原文页上按 OCR 的框用 HTML 重画原文" }
], Hi = {
  no_translated_pdf: "还没有译文 PDF（或正在重新渲染）",
  not_engine_route: "这次的译文是 Typst 排的，没有版面",
  unsupported_render: "这本书的排版设置引擎排不了（双栏对照、字体不是思源宋体）",
  merged_reading: "合并阅读的书没有版面",
  not_kept: "版面没留下来（以前排的书）",
  no_fonts: "版面还没有字体（以前排的书）",
  failed: "版面没要到"
};
function L0() {
  var M;
  const e = We(), [t, n] = A(null), [r, o] = A(0), [s, a] = A(!1), i = j(() => N0(e.regions), [e.regions]), c = rm(e.jobId, t === "translated"), l = c.status === "ready" ? c : null, { generateNow: u } = c, d = c.status === "unavailable" ? c : null, f = c.status === "generating", m = ((M = l == null ? void 0 : l.source.background) == null ? void 0 : M.url) || "", [S, y] = A(null);
  O(() => {
    if (y(null), !m) return;
    const T = new AbortController();
    return bl(m, T.signal).then((N) => {
      !T.signal.aborted && N && y(N);
    }).catch((N) => {
      T.signal.aborted || console.warn("[html-page] 底图没读到，用原文页做底：", N);
    }), () => T.abort();
  }, [m]);
  const p = !e.sourceOnly, { metadata: b, visibleMode: v, setWorkspace: w, translatedPane: g } = e, k = j(() => {
    const T = (N) => {
      n(N), o(Date.now()), N && v === "translated" && w("source");
    };
    return {
      toolbarItems: [{
        key: "html-page",
        label: "HTML 页",
        title: t ? `HTML 页：${t === "translated" ? l ? "画译文（照排版引擎的版面）" : "画译文（按识别的框）" : "画原文"}（点开换）` : "HTML 页：把书页用 HTML 画出来",
        Icon: Hf,
        pressed: !!t,
        popup: (N) => /* @__PURE__ */ $("div", { className: "reader-html-page-menu reader-floating-surface", role: "menu", "aria-label": "HTML 页", children: [
          _0.filter((P) => P.value !== "translated" || p).map((P) => /* @__PURE__ */ h(
            G,
            {
              className: "reader-html-page-choice",
              role: "menuitemradio",
              "aria-checked": t === P.value,
              title: P.hint,
              onClick: () => {
                T(P.value), N();
              },
              children: P.label
            },
            P.label
          )),
          t === "translated" && d ? /* @__PURE__ */ $(Ne, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ $("p", { className: "reader-html-page-menu-note", children: [
              "现在按识别的框画：",
              Hi[d.reason] || Hi.not_kept,
              "。"
            ] }),
            d.generate ? /* @__PURE__ */ h(
              G,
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
          t === "translated" && f ? /* @__PURE__ */ $(Ne, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "正在排版（不花钱），先按识别的框画，排好自动换上…" })
          ] }) : null,
          g.canHtml ? /* @__PURE__ */ $(Ne, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              G,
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
          l ? /* @__PURE__ */ $(Ne, { children: [
            /* @__PURE__ */ h("span", { className: "reader-html-page-menu-sep", "aria-hidden": !0 }),
            /* @__PURE__ */ h(
              G,
              {
                className: "reader-html-page-choice",
                role: "menuitemcheckbox",
                "aria-checked": s,
                title: "一段话滚进来时，一行接一行浮上来",
                onClick: () => {
                  a((P) => !P), t || T("translated"), N();
                },
                children: "逐行浮现"
              }
            ),
            /* @__PURE__ */ h("p", { className: "reader-html-page-menu-note", children: "点公式会分步展开" })
          ] }) : null
        ] })
      }],
      pageLayer: t ? ({ page: N, width: P, height: R, pane: E, active: x }) => !x || E !== "source" ? null : t === "translated" && l ? /* @__PURE__ */ h(
        Xs,
        {
          source: l.source,
          page: N,
          width: P,
          height: R,
          fontFamily: l.fontFamily,
          arrivedAt: r,
          charRise: s,
          backgroundPdf: S
        }
      ) : /* @__PURE__ */ h(
        A0,
        {
          page: N,
          width: P,
          height: R,
          regions: i.get(N) ?? [],
          metadata: b,
          text: t,
          arrivedAt: r
        }
      ) : void 0
    };
  }, [t, r, i, b, p, v, w, l, s, d, f, u, S, g]);
  return at(k), null;
}
const $0 = { id: "html-page", title: "HTML 页", Component: L0 };
function Ou(e, t) {
  const n = document.createElement("i");
  n.style.cssText = `position:absolute;visibility:hidden;color:${e}`, (t.parentElement ?? t).append(n);
  const r = getComputedStyle(n).color;
  return n.remove(), r || "#000";
}
function cs(e, t) {
  const n = document.createElement("canvas");
  n.width = n.height = 1;
  const r = n.getContext("2d", { willReadFrequently: !0 });
  if (!r) return [0, 0, 0];
  r.fillStyle = Ou(e, t), r.fillRect(0, 0, 1, 1);
  const [o, s, a] = r.getImageData(0, 0, 1, 1).data;
  return [o, s, a];
}
const Qr = ["danger", "accent", "ok"], Du = [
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
function Bu(e, t) {
  !t || t === eo(e) ? e.setTool(null) : Qr.includes(t) ? (e.setColor(t), e.setTool("pen")) : e.setTool(t);
}
const Fu = (e, t) => Qr.includes(e) ? cs(`var(--${e})`, t) : [0, 0, 0];
function C0({ tool: e, picture: t }) {
  const n = I(null);
  return O(() => {
    const r = n.current;
    r && import("./tool-pictures-fpTcGzXc.js").then(({ drawTool: o }) => o(r, t, "stand", Fu(e, r))).catch(() => {
    });
  }, [e, t]), /* @__PURE__ */ h("canvas", { ref: n, "aria-hidden": !0 });
}
function zu({ ink: e, titles: t, onPick: n }) {
  const r = eo(e);
  return /* @__PURE__ */ h(Ne, { children: Du.map(({ key: o, picture: s, label: a }) => /* @__PURE__ */ h(
    G,
    {
      className: "reader-ink-pen",
      "aria-label": a,
      title: (t == null ? void 0 : t[o]) ?? a,
      "aria-pressed": r === o,
      "data-ink-tool": o,
      onClick: () => {
        Bu(e, o), n == null || n();
      },
      children: /* @__PURE__ */ h(C0, { tool: o, picture: s })
    },
    o
  )) });
}
function O0(e) {
  const t = eo(e), [n, r] = A(null);
  return O(() => {
    var a;
    const o = (a = Du.find(({ key: i }) => i === t)) == null ? void 0 : a.picture;
    if (!t || !o) return;
    let s = !1;
    return import("./tool-pictures-fpTcGzXc.js").then(({ toolCursor: i }) => i(o, Fu(t, document.body))).then((i) => {
      s || r({ held: t, css: i });
    }).catch(() => {
    }), () => {
      s = !0;
    };
  }, [t]), t && (n == null ? void 0 : n.held) === t ? n.css : void 0;
}
function D0(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function B0({ ink: e, page: t = 0, onPick: n }) {
  const r = () => n == null ? void 0 : n();
  return /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ h(zu, { ink: e, onPick: r }),
    /* @__PURE__ */ h("span", { className: "reader-ink-sep", "aria-hidden": !0 }),
    /* @__PURE__ */ h(G, { className: "reader-ink-tool", "aria-label": "撤销", title: "撤销（⌘Z）", onClick: e.undo, children: /* @__PURE__ */ h(rl, { ...Te, "aria-hidden": !0 }) }),
    t > 0 ? /* @__PURE__ */ h(
      G,
      {
        className: "reader-ink-tool",
        "aria-label": `清掉第 ${t} 页的笔迹`,
        title: `清掉第 ${t} 页的笔迹`,
        onClick: () => {
          e.clearPage(t), r();
        },
        children: /* @__PURE__ */ h(zr, { ...Te, "aria-hidden": !0 })
      }
    ) : null,
    e.tool ? /* @__PURE__ */ h(
      G,
      {
        className: "reader-ink-tool",
        "aria-label": "退出画笔",
        title: "退出画笔（Esc）",
        "data-ink-exit": "true",
        onClick: () => {
          e.setTool(null), r();
        },
        children: /* @__PURE__ */ h(Tt, { ...Te, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function Ui({ ink: e, page: t, onPick: n }) {
  return /* @__PURE__ */ h("div", { className: "reader-ink-bar is-menu", role: "menu", "aria-label": "画笔", children: /* @__PURE__ */ h(B0, { ink: e, page: t, onPick: n }) });
}
function F0(e) {
  const t = I(e);
  t.current = e, O(() => {
    const n = (r) => {
      if (D0(r.target)) return;
      const o = t.current;
      !r.metaKey && !r.ctrlKey && !r.altKey && !r.repeat && (r.key === "p" || r.key === "P") ? (r.preventDefault(), o.setTool(o.tool ? null : "pen")) : r.key === "Escape" && o.tool ? o.setTool(null) : o.tool && (r.metaKey || r.ctrlKey) && !r.shiftKey && (r.key === "z" || r.key === "Z") && (r.preventDefault(), o.undo());
    };
    return window.addEventListener("keydown", n), () => window.removeEventListener("keydown", n);
  }, []);
}
const z0 = "danger", ls = { pen: 35e-4, pencil: 22e-4, highlighter: 0.018 };
function Hu(e) {
  return e.tool === "pencil" ? "#55555b" : `var(--${e.color})`;
}
const ji = 0.015, us = "retainpdf.reader.ink.v1:";
function Wi(e) {
  var t;
  if (!e) return [];
  try {
    const n = (t = globalThis.localStorage) == null ? void 0 : t.getItem(us + e), r = n ? JSON.parse(n) : [];
    return Array.isArray(r) ? r.filter((o) => o && Array.isArray(o.points)) : [];
  } catch {
    return [];
  }
}
function H0(e, t) {
  var n, r;
  if (e)
    try {
      t.length ? (n = globalThis.localStorage) == null || n.setItem(us + e, JSON.stringify(t)) : (r = globalThis.localStorage) == null || r.removeItem(us + e);
    } catch {
    }
}
function Uu(e, t, n, r, o, s) {
  const a = ji * ji;
  return e.filter((i) => na(i, t, n) && i.points.some(([c, l]) => (c - r) ** 2 + ((l - o) * s) ** 2 <= a)).map((i) => i.id);
}
function na(e, t, n) {
  return e.page === t && (e.pane || "translated") === n;
}
function ju(e, t, n, r = 15e-4) {
  const o = e[e.length - 1];
  return o && Math.abs(o[0] - t) < r && Math.abs(o[1] - n) < r ? e : [...e, [t, n]];
}
function U0(e) {
  const [t, n] = A(null), [r, o] = A(z0), [s, a] = A(() => Wi(e)), i = I(s), c = I([]);
  O(() => {
    const p = Wi(e);
    i.current = p, a(p), c.current = [];
  }, [e]);
  const l = L((p) => {
    i.current = p, a(p), H0(e, p);
  }, [e]), u = L((p) => {
    const b = i.current, v = p(b);
    v !== b && (c.current = [...c.current.slice(-49), b], l(v));
  }, [l]), d = L((p) => {
    if (p.points.length < 1) return "";
    const b = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
    return u((v) => [...v, { ...p, id: b }]), b;
  }, [u]), f = L((p) => {
    u((b) => [...b, ...p.filter((v) => !b.some(({ id: w }) => w === v.id))]);
  }, [u]), m = L((p) => {
    p.length && u((b) => b.filter((v) => !p.includes(v.id)));
  }, [u]), S = L((p) => {
    u((b) => b.some((v) => v.page === p) ? b.filter((v) => v.page !== p) : b);
  }, [u]), y = L(() => {
    const p = c.current.pop();
    p && l(p);
  }, [l]);
  return j(
    () => ({ tool: t, color: r, strokes: s, setTool: n, setColor: o, add: d, restore: f, erase: m, undo: y, clearPage: S }),
    [t, r, s, d, f, m, y, S]
  );
}
const j0 = "reader-ink-layer";
function W0(e, t, n) {
  if (!e.length) return "";
  const [r, ...o] = e.map(([s, a]) => `${(s * t).toFixed(1)} ${(a * n).toFixed(1)}`);
  return o.length ? `M${r} L${o.join(" L")}` : `M${r} l0.01 0`;
}
function qi({ stroke: e, width: t, height: n }) {
  return /* @__PURE__ */ h(
    "path",
    {
      className: `reader-ink-stroke is-${e.tool}`,
      d: W0(e.points, t, n),
      style: { stroke: Hu(e), strokeWidth: Math.max(1, e.width * t) }
    }
  );
}
function q0({ page: e, pane: t, width: n, height: r, ink: o, cursor: s }) {
  const [a, i] = A(null), c = I(!1), l = o.strokes.filter((b) => na(b, e, t)), u = !!o.tool, d = o.tool === "highlighter" ? "gold" : o.color;
  if (!u && !l.length) return null;
  const f = (b) => {
    const v = b.currentTarget.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (b.clientX - v.left) / Math.max(1, v.width))),
      Math.min(1, Math.max(0, (b.clientY - v.top) / Math.max(1, v.height)))
    ];
  }, m = (b, v) => o.erase(Uu(o.strokes, e, t, b, v, r / Math.max(1, n))), S = (b) => {
    if (!o.tool || b.button !== 0) return;
    b.preventDefault(), b.stopPropagation(), b.currentTarget.setPointerCapture(b.pointerId), c.current = !0;
    const [v, w] = f(b);
    o.tool === "eraser" ? m(v, w) : i([[v, w]]);
  }, y = (b) => {
    if (!c.current || !o.tool) return;
    b.stopPropagation();
    const [v, w] = f(b);
    o.tool === "eraser" ? m(v, w) : i((g) => g ? ju(g, v, w) : [[v, w]]);
  }, p = (b) => {
    c.current && (c.current = !1, b.stopPropagation(), a && o.tool && o.tool !== "eraser" && o.add({ page: e, pane: t, tool: o.tool, color: d, width: ls[o.tool], points: a }), i(null));
  };
  return /* @__PURE__ */ $(
    "svg",
    {
      className: j0,
      "data-ink-active": u ? o.tool : void 0,
      width: n,
      height: r,
      viewBox: `0 0 ${n} ${r}`,
      style: u && s ? { cursor: s } : void 0,
      onPointerDown: S,
      onPointerMove: y,
      onPointerUp: p,
      onPointerCancel: p,
      children: [
        l.map((b) => /* @__PURE__ */ h(qi, { stroke: b, width: n, height: r }, b.id)),
        a && o.tool && o.tool !== "eraser" ? /* @__PURE__ */ h(qi, { stroke: { tool: o.tool, color: d, width: ls[o.tool], points: a }, width: n, height: r }) : null
      ]
    }
  );
}
const K0 = [
  { keys: "P", desc: "进入 / 退出画笔（书页上右键也能选笔和颜色）" },
  { keys: "Esc", desc: "退出画笔" },
  { keys: "⌘Z / Ctrl+Z", desc: "画笔模式下撤销" }
];
function X0(e, t) {
  return {
    toolbarItems: [{
      key: "ink",
      label: "画笔",
      title: "画笔（P；书页上右键也能选笔和颜色）",
      Icon: La,
      // 钢笔图标，右下角一个当前笔色的小点（2026-11-28：两条栏只用图标，单一个圆点认不出是画笔）。
      mark: /* @__PURE__ */ $("span", { className: "reader-ink-mark", "aria-hidden": !0, children: [
        /* @__PURE__ */ h(La, { ...Te }),
        /* @__PURE__ */ h("span", { className: "reader-ink-dot", style: { background: Hu(e.tool === "highlighter" ? { tool: "highlighter", color: "gold" } : { tool: e.tool === "pencil" ? "pencil" : "pen", color: e.color }) } })
      ] }),
      place: "bottom",
      pressed: !!e.tool,
      onClick: () => e.setTool(e.tool ? null : "pen"),
      dropdown: (n) => /* @__PURE__ */ h(Ui, { ink: e, onPick: n })
    }],
    menuSection: ({ page: n, close: r }) => /* @__PURE__ */ h(Ui, { ink: e, page: n, onPick: r }),
    // 离视口远的页只是占位，笔迹先不画（和以前一样只画 active 的页）。
    pageLayer: ({ page: n, pane: r, width: o, height: s, active: a }) => a ? /* @__PURE__ */ h(q0, { page: n, pane: r, width: o, height: s, ink: e, cursor: t }) : null,
    book: {
      ink: e,
      paint: (n, r) => e.strokes.filter((o) => na(o, n, r)).map((o) => ({ kind: "stroke", ...o }))
    },
    takesPointer: !!e.tool,
    shortcuts: K0
  };
}
function V0() {
  const e = We(), t = U0(e.resetKey);
  F0(t);
  const n = O0(t), r = j(() => X0(t, n), [t, n]);
  return at(r), null;
}
const Y0 = { id: "ink", title: "画笔", Component: V0 }, J0 = dn(() => import("./ReaderMarkdownPanel-DWJpTr56.js").then((e) => ({ default: e.ReaderMarkdownPanel }))), Wu = { id: "markdown", label: "Markdown", short: "MD", Icon: Uf, needsJob: !0 };
function G0() {
  const e = We(), t = e.activePanel === Wu.id;
  if (!ea(t)) return null;
  const r = /* @__PURE__ */ h(Xn, { fallback: null, children: /* @__PURE__ */ h(J0, { open: t, jobId: e.jobId, sourceOnly: e.sourceOnly, side: "right", onClose: e.closePanel }) });
  return e.panelHost ? hn(r, e.panelHost) : r;
}
const Z0 = {
  id: "markdown",
  title: "Markdown",
  Component: G0,
  panels: [Wu]
}, Q0 = /* @__PURE__ */ new Set(["metadata", "table_of_contents", "reference_entry", "page_number", "header", "footer", "page_header", "page_footer", "aside_text", "formula_number"]), ek = /* @__PURE__ */ new Set(["title", "heading", "doc_title", "paragraph_title"]), qu = (e) => `${e.subType || ""}`.toLowerCase();
function Ku(e, t) {
  const n = `${e.source.text || e.markdown || ""}`.trim(), r = t === "translated" && `${e.translatedBlockText || e.translated.text || ""}`.trim() || n;
  return je(e) === "formula" && r ? `$$${Jc(r)}$$` : r;
}
function tk(e, t) {
  return e.flatMap((n) => {
    const r = qu(n);
    if (Q0.has(r) || je(n) === "figure" && !n.source.text.trim()) return [];
    const o = Ku(n, t);
    return o ? [{ ref: n.itemId, page: (t === "translated" ? n.translated : n.source).page, text: o, ...ek.has(r) || n.headingLevel ? { heading: !0 } : {} }] : [];
  });
}
function OP(e) {
  return e.map((t) => ({ ref: t.itemId, page: t.source.page, sub: qu(t) || (t.headingLevel ? "heading" : t.regionType), text: Ku(t, "source") }));
}
function Xu(e, t, n) {
  const r = nt(e, t, n), o = r ? rt(r, 1, 1) : null;
  return r && o ? { page: r.box.page, rect: { x: o.left, y: o.top, w: o.width, h: o.height } } : null;
}
function nk(e, t, n) {
  return e.flatMap((r) => n.some(({ page: s, pane: a, rects: i }) => {
    if (a !== "source" && a !== "translated") return !1;
    const c = Xu(r, t, a);
    return (c == null ? void 0 : c.page) === s && i.some((l) => {
      const u = l.y + l.h / 2;
      return u > c.rect.y && u < c.rect.y + c.rect.h && l.x < c.rect.x + c.rect.w && l.x + l.w > c.rect.x;
    });
  }) ? [r.itemId] : []);
}
function ra(e, { regions: t, metadata: n, visibleMode: r }) {
  const o = e.pane ?? "source", s = r === "compare" ? o : r, a = Xu(t.find((i) => i.itemId === e.ref), n, s);
  return { ref: e.ref, pane: s, page: (a == null ? void 0 : a.page) ?? e.page, box: (a == null ? void 0 : a.rect) ?? null, quote: s === o ? e.quote : "" };
}
function rk(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const o of e) {
    const s = t(o.id);
    if (s === null || !o.sources.length) continue;
    const a = ra(o.sources[0], n);
    if (!a.box) continue;
    const i = `${a.pane}:${a.ref}`, c = r.get(i) ?? { key: i, page: a.page, pane: a.pane, box: a.box, ids: [], left: 0 };
    s ? c.ids.push(o.id) : c.ids.splice(c.left, 0, o.id), c.left += s ? 0 : 1, r.set(i, c);
  }
  return [...r.values()];
}
function DP(e, t, n) {
  const r = e.length ? Ws(e).flatMap((o) => o.page ? [{ title: o.title, page: o.page, level: o.level }] : []) : t.flatMap((o) => o.headingLevel ? [{ title: o.source.text.replace(/\s+/g, " ").trim(), page: o.source.page, level: o.headingLevel }] : []);
  return r.flatMap((o, s) => {
    if (o.page > n) return [];
    const a = r.slice(s + 1).find((i) => i.level <= o.level);
    return !a || a.page >= n ? [{ title: o.title, from: o.page, to: (a == null ? void 0 : a.page) ?? Number.MAX_SAFE_INTEGER, level: o.level }] : [];
  }).sort((o, s) => s.level - o.level || s.from - o.from).map(({ title: o, from: s, to: a }) => ({ title: o, from: s, to: a }));
}
function ok({ body: e, inline: t = !1, className: n = "" }) {
  const r = I(null);
  return du(r, e, { inline: t }), /* @__PURE__ */ h("div", { ref: r, className: `reader-quiz-text ${n}`.trim() });
}
const sk = (e) => e.replace(/[*_`$]/g, "").replace(/\s+/g, " ").trim();
function ak({ questions: e, left: t, onAgain: n }) {
  return /* @__PURE__ */ $(Ne, { children: [
    e.map((r, o) => /* @__PURE__ */ $("div", { className: "reader-margin-stem", "data-left": o < t ? "true" : void 0, children: [
      /* @__PURE__ */ h(ok, { inline: !0, body: r.stem }),
      /* @__PURE__ */ h("span", { className: "reader-margin-quiet", children: o < t ? "还不会" : "会了" })
    ] }, r.id)),
    /* @__PURE__ */ h("div", { className: "reader-margin-words", children: /* @__PURE__ */ h(G, { className: "reader-margin-word", onClick: n, children: "再做一遍" }) })
  ] });
}
function ik({ dots: e, questions: t, open: n, setOpen: r, onOpen: o }) {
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
      title: sk(((u = c[0]) == null ? void 0 : u.stem) ?? ""),
      meta: a.left ? `${a.ids.length > 1 ? `${a.left} 题` : ""}还不会` : "会了",
      label: `做过 ${a.ids.length} 题${a.left ? `，${a.left} 题还不会` : "，都会了"}`,
      open: n === i,
      toggle: (d) => r(d ? i : null),
      body: () => /* @__PURE__ */ h(ak, { questions: c, left: a.left, onAgain: l }),
      away: l
    };
  });
}
function ck({ marks: e, width: t, height: n }) {
  return e.length ? /* @__PURE__ */ h("div", { className: "reader-highlight-layer", style: { width: t, height: n }, "aria-hidden": "true", children: e.flatMap(({ rects: r }) => r).map((r, o) => /* @__PURE__ */ h("div", { className: "reader-highlight", style: { left: r.x * t, top: r.y * n, width: r.w * t, height: r.h * n } }, o)) }) : null;
}
const dr = { questions: [], attempts: [] }, So = (e) => (e instanceof Error ? e.message : String(e)) || "浏览器没存成";
function Yt(e, t) {
  const n = (r, o = []) => {
    if (!o.length) return r;
    const s = new Set(o.map(({ id: a }) => a));
    return [...r.filter(({ id: a }) => !s.has(a)), ...o];
  };
  return { questions: n(e.questions, t.questions), attempts: n(e.attempts, t.attempts) };
}
function lk(e, t, n) {
  const [r, o] = A(dr), [s, a] = A("loading"), [i, c] = A(""), l = I(dr), u = I(null), d = I(t);
  d.current = t;
  const f = L(async () => {
    if (!(!e || !t)) {
      a("loading");
      try {
        const k = await e.load(t);
        if (d.current !== t) return;
        o((M) => Yt(k, M)), a("ready"), c("");
      } catch (k) {
        if (d.current !== t) return;
        a("failed"), c(`以前的题没读出来：${So(k)}`);
      }
    }
  }, [e, t]);
  O(() => {
    o(dr), c(""), f();
  }, [f]);
  const m = L(() => {
    if (!e || u.current) return;
    const k = l.current;
    !k.questions.length && !k.attempts.length || (l.current = dr, u.current = e.save(k).then(() => {
      u.current = null, !l.current.questions.length && !l.current.attempts.length && c(""), m();
    }, (M) => {
      u.current = null, l.current = Yt(k, l.current), c(`没存下来：${So(M)}`);
    }));
  }, [e]), S = L((k) => {
    o((M) => Yt(M, k)), l.current = Yt(l.current, k), m();
  }, [m]), y = I(r);
  y.current = r;
  const p = L((k) => {
    const M = new Set(k), T = (R) => ({ questions: R.questions.filter(({ id: E }) => !M.has(E)), attempts: R.attempts.filter(({ questionId: E }) => !M.has(E)) }), N = { questions: y.current.questions.filter(({ id: R }) => M.has(R)), attempts: y.current.attempts.filter(({ questionId: R }) => M.has(R)) };
    if (!e || !N.questions.length) return;
    const P = t;
    l.current = T(l.current), o(T), (async () => {
      try {
        await u.current;
        for (const R of k) await e.remove(R);
      } catch (R) {
        if (d.current !== P) return;
        o((E) => Yt(E, N)), c(`没删成：${So(R)}`);
        return;
      }
      d.current === P && n(k.length > 1 ? ` ${k.length} 道题` : "这道题", async () => {
        await e.save(N), d.current === P && o((R) => Yt(N, R));
      });
    })();
  }, [e, t, n]), b = L(() => {
    s === "failed" && f(), m();
  }, [s, f, m]), v = L((k) => S({ questions: [...k] }), [S]), w = L((k) => S({ attempts: [k] }), [S]), g = j(() => sh(r.attempts), [r.attempts]);
  return j(() => ({ ...r, status: s, records: g, problem: i, retry: b, add: v, record: w, remove: p }), [r, s, g, i, b, v, w, p]);
}
const Ki = 12, uk = (e, t, n) => Math.max(t, Math.min(e, n));
function BP({ room: e, page: t, source: n, width: r, height: o }) {
  const s = { left: Math.max(e.left, e.right - r), top: Math.max(e.top, e.bottom - o) };
  if (!t) return s;
  const a = uk(n ? (n.top + n.bottom) / 2 - o / 2 : t.top, e.top, s.top), i = t.right + Ki;
  if (i + r <= e.right) return { left: i, top: a };
  const c = t.left - Ki - r;
  return c >= e.left ? { left: c, top: a } : s;
}
function dk({ room: e, source: t, card: n }) {
  const o = !n || n.left >= t.right || n.right <= t.left ? e.bottom : Math.max(e.top, Math.min(e.bottom, n.top - 8));
  if (t.top >= e.top && t.bottom <= o) return 0;
  const s = Math.max(0, o - e.top - (t.bottom - t.top));
  return t.top - (e.top + Math.min(s / 2, 120));
}
const fk = /[\p{L}\p{N}]/u;
function Vu(e) {
  const t = [];
  let n = 0;
  for (const r of e) {
    const o = n + r.length;
    for (const s of r.normalize("NFKC").toLowerCase()) fk.test(s) && t.push({ char: s, start: n, end: o });
    n = o;
  }
  return t;
}
function hk(e) {
  const t = { text: "", at: [] }, n = e.ownerDocument.createTreeWalker(
    e,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  for (let r = n.nextNode(); r; r = n.nextNode())
    for (const { char: o, start: s, end: a } of Vu(r.data)) {
      for (let i = 0; i < o.length; i += 1) t.at.push({ node: r, start: s, end: a });
      t.text += o;
    }
  return t;
}
function mk(e) {
  return e.split(/\$\$[\s\S]+?\$\$|\$[^$\n]+\$/).map((t) => Vu(t).map(({ char: n }) => n).join("")).filter(Boolean);
}
const fr = 12;
function To(e, t, n) {
  const r = e.indexOf(t, n);
  if (r >= 0) return [r, r + t.length];
  if (t.length < fr * 2) return null;
  const o = e.indexOf(t.slice(0, fr), n);
  if (o < 0) return null;
  const s = e.indexOf(t.slice(-fr), o);
  return s >= 0 && s - o < t.length * 1.5 ? [o, s + fr] : null;
}
function pk(e, t, n = () => !0) {
  const r = mk(t);
  if (r.join("").length < 4) return null;
  const { text: o, at: s } = hk(e), [a, ...i] = r;
  for (let c = 0, l = To(o, a, c); l; c = l[0] + 1, l = To(o, a, c)) {
    let u = l[1];
    for (const f of i) {
      const m = To(o, f, u);
      m && m[0] - u < 160 && (u = m[1]);
    }
    const d = e.ownerDocument.createRange();
    if (d.setStart(s[l[0]].node, s[l[0]].start), d.setEnd(s[u - 1].node, s[u - 1].end), n(d)) return d;
  }
  return null;
}
const Xi = 30, gk = 120, Yu = (e) => {
  var t;
  return ((t = e.shellEl) == null ? void 0 : t.closest(".reader-stage")) ?? e.shellEl;
};
function yk(e) {
  var r;
  const t = e.getBoundingClientRect(), n = (r = e.querySelector(".reader-ruler")) == null ? void 0 : r.getBoundingClientRect();
  return { left: t.left + 12, top: t.top + 60, right: n != null && n.width ? n.left - 12 : t.right - 12, bottom: t.bottom - 60 };
}
function Ju(e, t) {
  var r;
  const n = Yu(e);
  return n != null && n.querySelector(":scope > .reader-book") ? n.querySelector(`.reader-book ${Dt(t.page)}`) : ((r = e.shellEl) == null ? void 0 : r.querySelector(Dt(t.page, t.pane))) ?? null;
}
const Vi = (e, t, n) => {
  const r = { left: t.left + n.x * t.width, top: t.top + n.y * t.height, right: t.left + (n.x + n.w) * t.width, bottom: t.top + (n.y + n.h) * t.height }, o = Ft(e);
  return o ? o.project(r) : r;
};
function Yi(e, t, n = []) {
  const r = t && Ju(e, t), o = r && zt(r), s = o && Vi(r, o, { x: 0, y: 0, w: 1, h: 1 });
  if (!s) return null;
  const a = (n.length ? n : t.box ? [t.box] : []).flatMap((i) => Vi(r, o, i) ?? []);
  return {
    page: s,
    source: a.length ? { left: Math.min(...a.map((i) => i.left)), top: Math.min(...a.map((i) => i.top)), right: Math.max(...a.map((i) => i.right)), bottom: Math.max(...a.map((i) => i.bottom)) } : null
  };
}
function bk(e, t) {
  const n = [".reader-layout-page", ".reader-html-page", ".textLayer"].map((i) => e.querySelector(i)).find((i) => {
    var c;
    return (c = i == null ? void 0 : i.textContent) == null ? void 0 : c.trim();
  }), r = n && zt(e);
  if (!r) return null;
  const o = (i) => {
    var c;
    return ((c = _u(Au(i), [r])[0]) == null ? void 0 : c.rects) ?? [];
  }, s = t.box, a = pk(n, t.quote, (i) => {
    const c = o(i)[0];
    return !s || !!(c && c.y + c.h > s.y - 0.01 && c.y < s.y + s.h + 0.01);
  });
  return a ? o(a) : [];
}
function wk(e) {
  const t = I(e);
  t.current = e;
  const [n, r] = A([]), o = I(0), s = L(() => {
    o.current += 1, r((i) => i.length ? [] : i);
  }, []), a = L(async (i, c) => {
    o.current += 1;
    const l = o.current, u = i.sources.map((S) => ra(S, t.current)), [d] = u;
    if (!d) return;
    Yi(t.current, d) || t.current.goToPage(d.page, d.pane, "复习");
    const f = (S) => {
      var w, g, k;
      const { shellEl: y } = t.current, p = Yu(t.current), b = (w = Yi(t.current, d, S)) == null ? void 0 : w.source;
      if (!y || !p || !b || p.querySelector(":scope > .reader-book")) return;
      const v = dk({ room: yk(p), source: b, card: ((g = c()) == null ? void 0 : g.getBoundingClientRect()) ?? null });
      v && ((k = y.scrollTo) == null || k.call(y, { top: y.scrollTop + v, behavior: "smooth" }));
    }, m = u.map(() => null);
    for (let S = 0; S <= Xi; S += 1) {
      const y = S === Xi;
      if (u.forEach((p, b) => {
        if (m[b]) return;
        const v = Ju(t.current, p), w = p.quote && v ? bk(v, p) : p.quote ? null : [];
        if (w === null && !y) return;
        const g = w != null && w.length ? w : p.box ? [p.box] : [], k = v != null && v.closest(".reader-book") ? v.getAttribute(Le) : p.pane;
        m[b] = { page: p.page, pane: k, rects: g }, b === 0 && requestAnimationFrame(() => {
          o.current === l && f(g);
        });
      }), r(m.filter((p) => !!(p != null && p.rects.length))), m.every(Boolean) || (S === 0 && f([]), await new Promise((p) => setTimeout(p, gk)), o.current !== l)) return;
    }
  }, []);
  return O(() => () => {
    o.current += 1;
  }, []), j(() => ({ marks: n, show: a, clear: s }), [n, a, s]);
}
const vk = dn(() => import("./QuizCard-DBWdEdjA.js")), kk = dn(() => import("./QuizReview-DjSCZngj.js")), Sk = "(max-width: 899px)";
function Tk() {
  try {
    const e = et();
    return { ask: e.ask ?? null, learning: e.learning === void 0 ? ih() : e.learning };
  } catch {
    return { ask: null, learning: null };
  }
}
function Ek() {
  const e = We(), { documentId: t, resetKey: n, regions: r, metadata: o, visibleMode: s, closePanel: a } = e, { offerUndo: i, top: c, margin: l } = Kt(), u = j(Tk, []), d = lk(u.learning, t, i), f = wk(e), [m, S] = A(null), y = I(0);
  O(() => S(null), [n]);
  const p = L((D) => {
    y.current += 1, S({ ...D, serial: y.current });
  }, []), b = L(() => S(null), []), v = L((D) => {
    const C = Ot(), H = C ? Zr() : [], K = D.target.closest(`[${Ce}]`), Y = K && zt(K), ne = (C == null ? void 0 : C.pane) ?? ((Y == null ? void 0 : Y.pane) === "translated" ? "translated" : "source");
    let ee = C ? nk(r, o, H) : [];
    if (!ee.length && Y) {
      const Z = Gr(r, o, ne, Y.page, { x: (D.clientX - Y.left) / Y.width, y: (D.clientY - Y.top) / Y.height });
      ee = Z ? [Z.itemId] : [];
    }
    return ah(tk(r, ne), ee, { pane: ne, selection: C == null ? void 0 : C.text });
  }, [r, o]), { questions: w, records: g, status: k } = d, M = !!u.learning, T = L((D) => {
    if (!M || !D.target.closest(`[${Ce}]`)) return [];
    const C = r.length ? v(D) : null, H = new Set(C == null ? void 0 : C.focus), K = w.filter((ee) => ee.focus.some((Z) => H.has(Z))), Y = [...K.filter(({ id: ee }) => {
      var Z;
      return ((Z = g.get(ee)) == null ? void 0 : Z.last) !== "right";
    }), ...K.filter(({ id: ee }) => {
      var Z;
      return ((Z = g.get(ee)) == null ? void 0 : Z.last) === "right";
    })].map(({ id: ee }) => ee), ne = t ? r.length ? C ? k === "loading" ? "题库还没读好，等一下" : !Y.length && !u.ask ? "这里没有接上 AI，出不了题" : "" : "这里没有认出来的字，出不了题" : "这本书没有识别出段落，出不了题" : "这本书不在书库里，题没有地方存";
    return [{
      key: "quiz",
      label: "考考我",
      inSelectionBar: "考考我",
      icon: jf,
      disabled: ne || void 0,
      onSelect: () => {
        var Z, he;
        if (!C) return;
        const ee = C.blocks.find((pe) => pe.ref === C.focus[0]);
        (he = (Z = globalThis.getSelection) == null ? void 0 : Z.call(globalThis)) == null || he.removeAllRanges(), p({ kind: "ask", ids: Y, material: C, spot: ee ? ra({ ref: ee.ref, page: ee.page, quote: "", pane: C.pane }, { regions: r, metadata: o, visibleMode: s }) : null });
      }
    }];
  }, [M, t, r, o, s, v, w, g, k, u, p]), N = j(() => rk(w, (D) => {
    const C = g.get(D);
    return C ? C.last === "right" : null;
  }, { regions: r, metadata: o, visibleMode: s }), [w, g, r, o, s]), P = L((D) => p({ kind: "review", ids: D.ids, material: null, spot: null }), [p]), R = j(() => ik({ dots: N, questions: w, open: l.open, setOpen: l.setOpen, onOpen: P }), [N, w, l, P]), { marks: E } = f, x = j(() => ({
    menuItems: T,
    margin: R,
    ...E.length ? {
      pageLayer: ({ page: D, pane: C, width: H, height: K, active: Y }) => Y ? /* @__PURE__ */ h(ck, { marks: E.filter((ne) => ne.page === D && ne.pane === C), width: H, height: K }) : null
    } : {},
    ...E.length ? {
      book: { paint: (D, C) => E.filter((H) => H.page === D && H.pane === C).map(({ rects: H }, K) => ({ kind: "highlight", id: `quiz-${K}`, rects: H })) }
    } : {}
  }), [T, E, R]);
  at(x);
  const _ = L((D) => {
    var C;
    (C = globalThis.matchMedia) != null && C.call(globalThis, Sk).matches && a(), p({ kind: "review", ids: D, material: null, spot: null });
  }, [p, a]);
  return /* @__PURE__ */ $(Xn, { fallback: null, children: [
    m ? /* @__PURE__ */ h(vk, { session: m, book: d, port: u.ask, source: f, onClose: b }, m.serial) : null,
    c.host && M && t ? hn(/* @__PURE__ */ h(kk, { book: d, onStart: _, onTaken: c.setTaken }), c.host) : null
  ] });
}
const Mk = { id: "quiz", title: "考考我", Component: Ek }, xk = "(max-width: 899px)", Ji = () => {
  var e;
  return !!((e = globalThis.matchMedia) != null && e.call(globalThis, xk).matches);
};
function Rk() {
  const { visibleMode: e, setWorkspace: t, goToPage: n } = We();
  return L((r, o, s = "批注") => {
    o && e !== "compare" && e !== o && t(o), n(r, o, s);
  }, [e, t, n]);
}
const Eo = "零一二三四五六七八九";
function Pk(e) {
  const t = /^([一二三四五六七八九])?(十)?([一二三四五六七八九])?$/u.exec(e);
  if (!t || !e) return "";
  const [, n, r, o] = t;
  return r ? String((n ? Eo.indexOf(n) : 1) * 10 + (o ? Eo.indexOf(o) : 0)) : n && !o ? String(Eo.indexOf(n)) : "";
}
const Ik = [
  /^第\s*([\d一二三四五六七八九十]+)\s*[章节篇讲部回课编]\s*[:：.、]?\s*/u,
  /^(?:chapter|part|section|lecture|unit)\s+(\d{1,3}|[IVX]{1,5}|[A-Z])(?![\w-])[:.]?\s*/iu,
  /^(?:附录|appendix)\s*([A-Z\d]{1,2})(?![\w-])[:：.、]?\s*/iu,
  /^([一二三四五六七八九十]+)\s*[、.．]\s*/u,
  /^([IVX]{1,5})\.\s+/u,
  /^(\d{1,3})(?:[.．、:：]\s*(?!\d)|\s+)/u
];
function Nk(e) {
  const t = e.trim();
  for (const n of Ik) {
    const r = n.exec(t);
    if (!r) continue;
    const o = r[1], s = /^[一二三四五六七八九十]/u.test(o) ? Pk(o) : o.toUpperCase();
    if (s) return { number: s, name: t.slice(r[0].length).trim() };
  }
  return { number: "", name: t };
}
function Gu(e, t = []) {
  for (const n of e)
    t.push(n), Gu(n.children, t);
  return t;
}
const Ak = 24, Mn = 28, Gi = 15;
function Zu(e) {
  return e.reduce((t, n) => t + 1 + n.children.length, 0);
}
const Zi = (e) => e.replace(/^[\d.\s]+/u, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
function Qi(e, t) {
  const n = Zi(e.title);
  if (!n || e.page === null) return e.title;
  const r = e.page, o = t.find((s) => {
    if (Math.abs(s.page - r) > 1) return !1;
    const a = Zi(s.original ?? s.text);
    return a === n || Math.min(a.length, n.length) >= 16 && (a.startsWith(n) || n.startsWith(a));
  });
  return (o == null ? void 0 : o.text) ?? e.title;
}
function _k(e) {
  if (!(e.length > 2 && e[0].level === 1 && e.slice(1).every((a) => a.level > 1))) return { entries: e, depth: (a) => e[a].level > 1 ? 2 : 1 };
  const n = e.slice(1), r = n.map((a) => !!Nk(a.text).number), o = r.indexOf(!0), s = r.lastIndexOf(!0);
  return {
    entries: n,
    depth: (a) => /^\d+[.．]\d/u.test(n[a].text) || !r[a] && a > o && a < s && o >= 0 ? 2 : 1
  };
}
function Lk(e, t) {
  if (e.length)
    return (e.length === 1 && e[0].children.length ? e[0].children : e).map((a) => ({
      id: a.id,
      title: Qi(a, t),
      page: a.page,
      depth: 1,
      children: Gu(a.children).map((i) => ({ id: i.id, title: Qi(i, t), page: i.page, depth: i.level - a.level + 1 }))
    }));
  const n = [], { entries: r, depth: o } = _k(t);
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
function $k(e, t) {
  const n = Zu(e) > Ak, r = Math.max(1, Math.ceil(e.length / Mn)), o = [];
  if (e.forEach((i, c) => {
    const l = i.id === t.chapterId;
    if (!(c % r !== 0 && !l) && (o.push({ id: i.id, kind: "h1", state: i.id === t.nodeId ? "current" : l ? "chapter" : "" }), !(n && !l)))
      for (const u of i.children)
        u.depth > 2 && !l || o.push({ id: u.id, kind: "h2", state: u.id === t.nodeId ? "current" : "" });
  }), o.length <= Mn) return o;
  const s = Math.max(0, o.findIndex((i) => i.state === "current")), a = Math.min(Math.max(0, s - Math.floor(Mn / 2)), o.length - Mn);
  return o.slice(a, a + Mn);
}
function Ck(e, t) {
  const n = t.trim().toLowerCase();
  if (!n) return [...e];
  const r = [];
  for (const o of e) {
    const s = o.title.toLowerCase().includes(n), a = o.children.filter((i) => i.title.toLowerCase().includes(n));
    s ? r.push(o) : a.length && r.push({ ...o, children: a });
  }
  return r;
}
function Ok(e, t) {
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
function Dk(e) {
  const t = /^(\d{1,3}(?:[.．]\d{1,3})*)[.．、]?\s+(?=\S)/u.exec(e);
  return t ? /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ h("span", { className: "reader-toc-line-number", children: t[1] }),
    /* @__PURE__ */ h("span", { children: e.slice(t[0].length) })
  ] }) : e;
}
function Bk({ chapters: e, page: t, onJump: n, onUnpin: r }) {
  var i;
  const o = j(() => Ok(e, t), [e, t]), s = (i = o.find((c) => c.current)) == null ? void 0 : i.node.id, a = I(null);
  return O(() => {
    const c = a.current, l = c == null ? void 0 : c.querySelector('[aria-current="location"]');
    if (!c || !l) return;
    const u = l.offsetTop - c.offsetTop;
    (u < c.scrollTop || u + l.offsetHeight > c.scrollTop + c.clientHeight) && (c.scrollTop = u - c.clientHeight / 3);
  }, [s]), /* @__PURE__ */ $("nav", { className: "reader-toc-dock", "aria-label": "目录", children: [
    /* @__PURE__ */ $("div", { className: "reader-toc-dock-head", children: [
      /* @__PURE__ */ h("span", { children: "目录" }),
      /* @__PURE__ */ h(G, { className: "reader-side-pin", "aria-label": "取消固定", title: "取消固定", "aria-pressed": !0, onClick: r, children: /* @__PURE__ */ h(Hr, { ...Re, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-toc-dock-list", ref: a, children: o.map(({ node: c, section: l, open: u, current: d }) => /* @__PURE__ */ $(
      G,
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
          /* @__PURE__ */ h("span", { className: "reader-toc-line-title", children: Dk(c.title) }),
          c.page !== null ? /* @__PURE__ */ h("span", { className: "reader-toc-line-page", children: c.page }) : null
        ]
      },
      c.id
    )) })
  ] });
}
const Fk = [];
function Qu(e) {
  var n;
  const t = ((n = tt()) == null ? void 0 : n.regions) ?? Fk;
  return j(() => Lk(e, xg(t)), [e, t]);
}
function ec({ bookmarks: e, onJumpPage: t, onJumpBlock: n, pinned: r = !1, docked: o = !1, onPinChange: s }) {
  var P;
  const a = ((P = mn()) == null ? void 0 : P.currentPage) ?? 1, i = Qu(e), c = j(() => to(i, a), [i, a]), l = j(() => $k(i, c), [i, c]), u = Zu(i), [d, f] = A(""), m = j(() => Ck(i, d), [i, d]), [S, y] = A(() => /* @__PURE__ */ new Set()), p = I(null), b = I(!1), v = () => {
    c.chapterId && !S.has(c.chapterId) && y((R) => new Set(R).add(c.chapterId)), b.current = !0;
  };
  if (O(() => {
    r && !o && v();
  }, [r, o]), Ie(() => {
    var R, E, x;
    b.current && (b.current = !1, (x = (E = (R = p.current) == null ? void 0 : R.querySelector('[aria-current="location"]')) == null ? void 0 : E.scrollIntoView) == null || x.call(E, { block: "center" }));
  }), !i.length) return null;
  const w = (R) => y((E) => {
    const x = new Set(E);
    return x.has(R) ? x.delete(R) : x.add(R), x;
  }), g = (R, E) => {
    y((x) => x.has(E) ? x : new Set(x).add(E)), R.itemId ? n(R.itemId) : R.page !== null && t(R.page);
  }, k = !!d.trim(), M = (R, E) => /* @__PURE__ */ $(
    G,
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
  ), T = r ? "取消固定" : "固定在左边", N = /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ $("div", { className: "reader-toc-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-toc-head-title", children: "目录" }),
      /* @__PURE__ */ h(G, { className: "reader-side-pin", "aria-label": T, title: T, "aria-pressed": r, onClick: () => s == null ? void 0 : s(!r), children: r ? /* @__PURE__ */ h(Hr, { ...Re, "aria-hidden": !0 }) : /* @__PURE__ */ h(ol, { ...Re, "aria-hidden": !0 }) })
    ] }),
    u > Gi ? /* @__PURE__ */ $("div", { className: "reader-toc-filter", children: [
      /* @__PURE__ */ h(sl, { ...Re, "aria-hidden": !0 }),
      /* @__PURE__ */ h(
        Gn,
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
      d ? /* @__PURE__ */ h(G, { className: "reader-toc-filter-clear", "aria-label": "清掉", onClick: () => f(""), children: /* @__PURE__ */ h(Tt, { ...Ur, "aria-hidden": !0 }) }) : null
    ] }) : null,
    /* @__PURE__ */ h("div", { className: "reader-toc-list", ref: p, children: m.length ? m.map((R) => {
      const E = k || S.has(R.id);
      return /* @__PURE__ */ $("div", { className: "reader-toc-chapter", children: [
        /* @__PURE__ */ $("div", { className: "reader-toc-chapter-row", children: [
          R.children.length ? /* @__PURE__ */ h(
            G,
            {
              className: "reader-toc-caret",
              "aria-expanded": E,
              "aria-label": `${E ? "收起" : "展开"}「${R.title}」`,
              onClick: () => w(R.id),
              children: E ? /* @__PURE__ */ h(Fo, { ...xr, "aria-hidden": !0 }) : /* @__PURE__ */ h(Wf, { ...xr, "aria-hidden": !0 })
            }
          ) : /* @__PURE__ */ h("span", { className: "reader-toc-caret-space" }),
          M(R, R.id)
        ] }),
        E ? R.children.map((x) => /* @__PURE__ */ h("div", { children: M(x, R.id) }, x.id)) : null
      ] }, R.id);
    }) : /* @__PURE__ */ h("p", { className: "reader-toc-empty", children: "没有匹配的章节" }) })
  ] });
  return o ? /* @__PURE__ */ h(Bk, { chapters: i, page: a, onJump: (R) => g(R, R.id), onUnpin: () => s == null ? void 0 : s(!1) }) : /* @__PURE__ */ $(
    "nav",
    {
      className: "reader-toc",
      "aria-label": "目录",
      "data-pinned": r ? "true" : void 0,
      onPointerEnter: r ? void 0 : v,
      onKeyDown: (R) => {
        r && R.key === "Escape" && (s == null || s(!1));
      },
      onFocus: (R) => {
        !r && !R.currentTarget.contains(R.relatedTarget) && v();
      },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-toc-bars", tabIndex: 0, "aria-label": `目录，${u} 条（移上去或按 Tab 展开）`, children: l.map((R) => /* @__PURE__ */ h("span", { className: "reader-toc-bar", "data-kind": R.kind, "data-state": R.state || void 0, "aria-hidden": !0 }, R.id)) }),
        /* @__PURE__ */ h("div", { className: "reader-toc-card", "data-compact": u <= Gi ? "true" : void 0, children: N })
      ]
    }
  );
}
const zk = 0.06, Hk = 600, Uk = 34;
function jk(e, t, n, r = !1) {
  return r ? t > 0 && e < n + Uk : t > 0 && e + t * zk < n;
}
function Wk(e, t, n = !1) {
  return ed(e, t, n).tight;
}
function ed(e, t, n = !1) {
  const [r, o] = A(!1), [s, a] = A(0), i = I(0);
  return Ie(() => {
    const c = e.current, l = c == null ? void 0 : c.parentElement;
    if (!c || !l) return;
    const u = () => {
      const f = l.getBoundingClientRect();
      if (c.hasAttribute("data-tight") || (i.current = f.right - c.getBoundingClientRect().left), l.querySelector(":scope > .reader-book")) {
        o(f.width <= Hk), a(0);
        return;
      }
      const m = [...l.querySelectorAll(Zn())].slice(-3).map((y) => y.getBoundingClientRect()), S = Math.max(...m.map((y) => y.right));
      m.length && (o(jk(f.right - S, m[0].width, i.current, n)), a(Math.max(0, Math.floor(f.right - S))));
    };
    if (u(), typeof ResizeObserver > "u") return;
    const d = new ResizeObserver(u);
    d.observe(l);
    for (const f of l.querySelectorAll(`.${$s}, .${pt}`)) d.observe(f);
    return () => d.disconnect();
  }, [e, t, n]), { tight: r, gutter: s };
}
function qk(e, t, n) {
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
const ds = (e, t, n) => Math.min(n, Math.max(t, e));
function Pn(e, t, n) {
  return n > 0 ? ds((e - 1 + ds(t, 0, 1)) / n, 0, 1) : 0;
}
const wt = 7, Kk = 4, td = ({ page: e, y: t }, n, r) => Math.min(r - 1, Math.floor(Pn(e, t, n) * r));
function Xk(e, t, n) {
  const r = Math.floor(n / wt);
  if (r < 1 || t < 1) return [];
  const o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Set();
  for (const i of e) {
    const c = td(i, t, r);
    o.set(c, (o.get(c) ?? 0) + 1), i.important && s.add(c);
  }
  const a = Math.max(Kk, ...o.values());
  return [...o].sort(([i], [c]) => i - c).map(([i, c]) => ({ row: i, weight: c / a, important: s.has(i) }));
}
const Sr = 20;
function Vk(e, t, n) {
  const r = Math.floor(n / wt);
  if (r < 1 || t < 1) return [];
  const o = [];
  for (const s of e) {
    if (!s.important) continue;
    const a = td(s, t, r), i = o[o.length - 1];
    i && (a - i.row) * wt < Sr ? i.more += 1 : o.push({ entry: s, row: a, more: 0 });
  }
  return o;
}
function Yk(e, t, n) {
  const r = n > 0 ? wt / n : 0, o = (s) => ds(Math.floor(s * t) + 1, 1, Math.max(1, t));
  return { from: o(e - r), to: o(e + r) };
}
const Jk = 5, tc = { note: 0, ask: 1, highlight: 2 };
function Gk(e, { from: t, to: n }) {
  const r = e.filter(({ page: s }) => s >= t && s <= n), o = new Set(r.map((s, a) => ({ entry: s, index: a })).sort((s, a) => Number(a.entry.important) - Number(s.entry.important) || tc[s.entry.kind] - tc[a.entry.kind] || s.index - a.index).slice(0, Jk).map(({ entry: s }) => s));
  return { shown: r.filter((s) => o.has(s)), more: r.length - o.size };
}
function Zk(e, t, n) {
  const r = e.map((o) => o.page).filter((o) => n > 0 ? o > t : o < t);
  return r.length ? n > 0 ? Math.min(...r) : Math.max(...r) : null;
}
function Qk(e, t, n) {
  const r = n.toLowerCase().split(/\s+/).filter(Boolean), o = new Set(ww(e.flatMap(({ annotation: s }) => s ?? []), "all", n));
  return e.filter(({ kind: s, title: a, important: i, annotation: c }) => (t === "important" ? !i : t !== "all" && t !== s) ? !1 : c ? o.has(c) : r.every((l) => a.toLowerCase().includes(l)));
}
function eS(e, t) {
  const { nodeId: n } = to(e, t);
  if (!n) return "";
  for (const r of e) {
    if (r.id === n) return r.title;
    const o = r.children.find(({ id: s }) => s === n);
    if (o) return o.title;
  }
  return "";
}
function tS(e, t) {
  var o;
  const n = [], r = /* @__PURE__ */ new Map();
  for (const s of e) {
    r.has(s.page) || r.set(s.page, to(t, s.page).chapterId);
    const a = r.get(s.page) ?? "", i = n[n.length - 1];
    (i == null ? void 0 : i.id) === a ? i.entries.push(s) : n.push({ id: a, title: ((o = t.find((c) => c.id === a)) == null ? void 0 : o.title) ?? "", entries: [s] });
  }
  return n;
}
async function nS(e) {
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
const rS = { note: "批注", highlight: "高亮", ask: "问过" };
function fs({ kind: e, title: t, page: n, important: r = !1, onOpen: o, children: s }) {
  return /* @__PURE__ */ $("div", { className: "reader-ruler-row", "data-page": n, children: [
    /* @__PURE__ */ $(G, { className: "reader-ruler-entry", title: t, "aria-label": `${e ? `${rS[e]}：` : ""}${t}，第 ${n} 页${r ? "，重点" : ""}`, onClick: o, children: [
      e ? /* @__PURE__ */ h("span", { className: "reader-ruler-mark", "data-kind": e, "aria-hidden": !0 }) : null,
      /* @__PURE__ */ h("span", { className: "reader-ruler-title", children: t }),
      r ? /* @__PURE__ */ h(Vn, { ...Ur, className: "reader-ruler-flag", "aria-hidden": !0 }) : null,
      /* @__PURE__ */ h("span", { className: "reader-ruler-page", children: n })
    ] }),
    s
  ] });
}
const oS = [
  { value: "all", label: "全部" },
  { value: "important", label: "重点" },
  { value: "note", label: "批注" },
  { value: "highlight", label: "高亮" },
  { value: "ask", label: "问过" },
  { value: "copied", label: "最近复制" }
];
function sS({ text: e }) {
  const [t, n] = A(!1);
  return O(() => {
    if (!t) return;
    const r = setTimeout(() => n(!1), 1200);
    return () => clearTimeout(r);
  }, [t]), /* @__PURE__ */ h(G, { className: "reader-ruler-copy", "aria-label": t ? "已复制" : "再复制一次", title: t ? "已复制" : "再复制一次", onClick: () => void nS(e).then(n), children: t ? /* @__PURE__ */ h(Mr, { ...Re, "aria-hidden": !0 }) : /* @__PURE__ */ h(Is, { ...Re, "aria-hidden": !0 }) });
}
function aS({ found: e, copies: t, chapters: n, from: r, query: o, onQuery: s, filter: a, onFilter: i, onOpen: c, onOpenCopy: l, onClose: u }) {
  const d = I(null), f = a === "copied", m = j(() => tS(e, n), [e, n]), S = j(() => {
    const b = o.toLowerCase().split(/\s+/).filter(Boolean);
    return t.filter(({ text: v }) => b.every((w) => v.toLowerCase().includes(w)));
  }, [t, o]), y = f ? S.length : e.length, p = !o.trim() && a === "all";
  return Ie(() => {
    const b = d.current;
    if (!b) return;
    const v = p ? [...b.querySelectorAll("[data-page]")].find((w) => Number(w.dataset.page) >= r) : null;
    b.scrollTop = v ? v.offsetTop - b.offsetTop - 28 : 0;
  }, [p, a, r]), /* @__PURE__ */ $("div", { className: "reader-ruler-card reader-ruler-finder", role: "dialog", "aria-label": "找笔记", children: [
    /* @__PURE__ */ $("div", { className: "reader-ruler-search", children: [
      /* @__PURE__ */ h(
        Gn,
        {
          autoFocus: !0,
          size: "sm",
          className: "reader-ruler-input",
          value: o,
          placeholder: "找笔记",
          "aria-label": "找笔记",
          onChange: (b) => s(b.target.value),
          onKeyDown: (b) => {
            b.stopPropagation(), b.key === "Escape" && u();
          }
        }
      ),
      /* @__PURE__ */ $("span", { className: "reader-ruler-page", children: [
        y,
        " 处"
      ] })
    ] }),
    /* @__PURE__ */ h("div", { className: "reader-ruler-filters", role: "group", "aria-label": "看哪一种", children: oS.map(({ value: b, label: v }) => /* @__PURE__ */ h(G, { className: "reader-ruler-filter", "aria-pressed": a === b, onClick: () => i(b), children: v }, b)) }),
    /* @__PURE__ */ $("div", { className: "reader-ruler-list", ref: d, children: [
      f ? S.map((b) => /* @__PURE__ */ h(fs, { title: b.text.replace(/\s+/g, " "), page: b.page, onOpen: () => l(b), children: /* @__PURE__ */ h(sS, { text: b.text }) }, `${b.page}:${b.text}`)) : m.map((b) => /* @__PURE__ */ $("section", { children: [
        b.title ? /* @__PURE__ */ h("h3", { className: "reader-ruler-chapter", children: b.title }) : null,
        b.entries.map((v) => /* @__PURE__ */ h(fs, { kind: v.kind, title: v.title, page: v.page, important: v.important && a !== "important", onOpen: () => c(v) }, v.key))
      ] }, `${b.id}:${b.entries[0].key}`)),
      y ? null : /* @__PURE__ */ h("p", { className: "reader-ruler-none", children: o.trim() ? "没有对得上的。" : f ? "从书上复制过的会留在这里，只存在这台电脑上。" : "还没有。" })
    ] })
  ] });
}
function iS({ entries: e, spot: t, at: n, chapters: r, onOpen: o, onFind: s, pinned: a = !1, onPin: i }) {
  var f;
  const { shown: c, more: l } = Gk(e, t), u = t.from === t.to ? `第 ${t.from} 页` : `第 ${t.from}–${t.to} 页`, d = eS(r, ((f = c[0]) == null ? void 0 : f.page) ?? t.from);
  return /* @__PURE__ */ $("div", { className: "reader-ruler-card", style: { "--at": n }, role: "group", "aria-label": `${u}的笔记`, children: [
    /* @__PURE__ */ $("div", { className: "reader-ruler-head", children: [
      /* @__PURE__ */ h("span", { className: "reader-ruler-section", children: d || u }),
      d ? /* @__PURE__ */ h("span", { className: "reader-ruler-page", children: u }) : null,
      i ? /* @__PURE__ */ h(G, { className: "reader-side-pin", "aria-label": a ? "取消固定" : "固定在右边", title: a ? "取消固定" : "固定在右边", "aria-pressed": a, onClick: i, children: a ? /* @__PURE__ */ h(Hr, { ...Re, "aria-hidden": !0 }) : /* @__PURE__ */ h(ol, { ...Re, "aria-hidden": !0 }) }) : null
    ] }),
    c.map((m) => /* @__PURE__ */ h(fs, { kind: m.kind, title: m.title, page: m.page, important: m.important, onOpen: () => o(m) }, m.key)),
    /* @__PURE__ */ $("div", { className: "reader-ruler-foot", children: [
      /* @__PURE__ */ h("span", { children: l ? `这几页还有 ${l} 条` : c.length ? "" : "这里没记过" }),
      /* @__PURE__ */ h(G, { className: "reader-ruler-find", onClick: s, children: "找笔记" })
    ] })
  ] });
}
function cS(e) {
  const [t, n] = A(() => Yo(e));
  return O(() => (n(Yo(e)), Jg((r) => n(Yg(e, r)))), [e]), t;
}
const lS = 80, uS = 220, hr = { short: 4, long: 17, tightShort: 3, tightLong: 8 };
function dS() {
  const [e, t] = A(null), [n, r] = A(0);
  return Ie(() => {
    if (!e) return;
    const o = () => r(e.clientHeight);
    if (o(), typeof ResizeObserver > "u") return;
    const s = new ResizeObserver(o);
    return s.observe(e), () => s.disconnect();
  }, [e]), [t, n];
}
function fS() {
  var r;
  const { shellEl: e } = We(), t = ((r = mn()) == null ? void 0 : r.numPages) ?? 0, n = e == null ? void 0 : e.closest(".reader-stage");
  return n && t > 0 ? hn(/* @__PURE__ */ h(hS, { shell: e, pageCount: t }), n) : null;
}
function hS({ shell: e, pageCount: t }) {
  var ye;
  const { resetKey: n, bookmarks: r, notesPin: o } = We(), s = tt(), a = ((ye = mn()) == null ? void 0 : ye.currentPage) ?? 1, { annotations: i, point: c, margin: l } = Kt(), u = er(), d = Qu(r), f = cS(n), m = Rk(), S = j(
    () => qk(i, u.flatMap(({ contribution: F }) => F.margin ?? []).filter(({ kind: F }) => F === "ask"), (F) => Ys(F, 80)),
    [i, u]
  ), [y, p] = A(null), [b, v] = A(""), [w, g] = A("all"), k = (y == null ? void 0 : y.kind) === "find", M = j(() => k ? Qk(S, w, b) : S, [k, S, w, b]), T = k && w !== "copied" && (w !== "all" || !!b.trim()), N = I(null), [P, R] = dS(), { tight: E, gutter: x } = ed(N, [s == null ? void 0 : s.userZoom, s == null ? void 0 : s.spread, s == null ? void 0 : s.mountSource, s == null ? void 0 : s.mountTranslated, s == null ? void 0 : s.shellWidth].join()), _ = j(() => Xk(T ? M : S, t, R), [T, M, S, t, R]), D = u.some(({ contribution: F }) => {
    var B;
    return (B = F.margin) == null ? void 0 : B.length;
  }), C = k || E || o != null && o.on ? 0 : ow(x, D), H = j(() => C ? Vk(S, t, R) : [], [C, S, t, R]), K = (y == null ? void 0 : y.kind) === "spot" ? Yk(y.at, t, R) : null, Y = I(void 0), ne = I(0), ee = (F, B) => {
    clearTimeout(Y.current), Y.current = setTimeout(F, B);
  }, Z = L(() => {
    clearTimeout(Y.current), p(null);
  }, []);
  O(() => () => clearTimeout(Y.current), []), O(() => {
    p(null), v(""), g("all");
  }, [n]);
  const he = !!y;
  O(() => {
    if (!he) return;
    const F = (V) => {
      var ce;
      (ce = N.current) != null && ce.contains(V.target) || Z();
    }, B = (V) => {
      V.key === "Escape" && (V.stopPropagation(), Z());
    };
    return document.addEventListener("pointerdown", F, !0), document.addEventListener("keydown", B, !0), () => {
      document.removeEventListener("pointerdown", F, !0), document.removeEventListener("keydown", B, !0);
    };
  }, [he, Z]);
  const pe = !S.length && !f.length, ke = (F) => {
    const B = F.currentTarget.getBoundingClientRect();
    return B.height > 0 ? Math.min(1, Math.max(0, (F.clientY - B.top) / B.height)) : 0;
  }, fe = (F) => p((B) => pe || (B == null ? void 0 : B.kind) === "find" ? B : { kind: "spot", at: F }), ue = (F) => {
    ne.current = ke(F), F.pointerType !== "mouse" ? F.buttons && fe(ne.current) : y ? fe(ne.current) : ee(() => fe(ne.current), lS);
  }, $e = (F) => {
    F.pointerType === "mouse" && (k ? clearTimeout(Y.current) : ee(() => p((B) => (B == null ? void 0 : B.kind) === "spot" ? null : B), uS));
  }, oe = (F) => {
    if (F.target !== F.currentTarget) return;
    const B = (K == null ? void 0 : K.from) ?? a, V = F.key === "ArrowDown" ? 1 : F.key === "ArrowUp" ? -1 : 0, ce = V ? Zk(S, V > 0 ? (K == null ? void 0 : K.to) ?? B : B, V) : null;
    if (V && ce) fe(Pn(ce, 0.5, t));
    else if (F.key === "Enter") m(B, void 0, "尺子");
    else if (!V) return;
    F.preventDefault(), F.stopPropagation();
  }, de = L((F) => {
    m(F.page, F.pane, F.kind === "ask" ? "提问" : "批注"), F.annotation ? c(F.key, "list") : l.setOpen(F.key), Ji() && Z();
  }, [m, c, l, Z]), we = L((F) => {
    m(F.page, F.pane, "尺子"), Ji() && Z();
  }, [m, Z]), [W, Q] = E ? [hr.tightShort, hr.tightLong] : [hr.short, hr.long], re = (y == null ? void 0 : y.kind) === "spot" ? y.at : 0;
  return /* @__PURE__ */ $(
    "aside",
    {
      ref: N,
      className: "reader-ruler",
      "aria-label": "全书的笔记",
      "data-tight": E ? "true" : void 0,
      "data-open": y == null ? void 0 : y.kind,
      onPointerEnter: () => {
        y && clearTimeout(Y.current);
      },
      onPointerLeave: $e,
      onBlur: (F) => {
        !k && !F.currentTarget.contains(F.relatedTarget) && !F.currentTarget.matches(":hover") && Z();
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
            "aria-label": `全书的尺子，记过 ${S.length} 处`,
            "aria-valuemin": 1,
            "aria-valuemax": t,
            "aria-valuenow": (K == null ? void 0 : K.from) ?? a,
            "aria-valuetext": `第 ${(K == null ? void 0 : K.from) ?? a} 页`,
            onPointerMove: ue,
            onPointerDown: (F) => {
              var B, V;
              F.pointerType !== "mouse" && ((V = (B = F.currentTarget).setPointerCapture) == null || V.call(B, F.pointerId), fe(ke(F)));
            },
            onClick: (F) => {
              if (F.nativeEvent.pointerType === "touch") return;
              const { top: B, height: V } = F.currentTarget.getBoundingClientRect();
              V > 0 && m(Math.min(t, Math.floor(Math.min(1, Math.max(0, (F.clientY - B) / V)) * t) + 1), void 0, "尺子");
            },
            onKeyDown: oe,
            onWheel: (F) => {
              F.ctrlKey || e.scrollBy({ top: F.deltaY });
            },
            children: [
              _.map(({ row: F, weight: B, important: V }) => {
                const ce = (y == null ? void 0 : y.kind) === "spot" && Math.abs((F + 0.5) * wt - re * R) <= wt * 2;
                return /* @__PURE__ */ h("span", { className: "reader-ruler-tick", "data-near": ce || T ? "true" : void 0, "data-important": V ? "true" : void 0, style: { top: F * wt, width: T || V ? Q : W + Math.round((Q - W) * B) }, "aria-hidden": !0 }, F);
              }),
              E || H.some(({ row: F }) => Math.abs((F + 0.5) * wt - Pn(a, 0.5, t) * R) < Sr) ? null : /* @__PURE__ */ h("span", { className: "reader-ruler-here", style: { top: `${Pn(a, 0.5, t) * 100}%` }, "aria-hidden": !0, children: a }),
              /* @__PURE__ */ h("span", { className: "reader-ruler-now", style: { top: `${Pn(a, 0.5, t) * 100}%` }, "aria-hidden": !0 })
            ]
          }
        ),
        H.map(({ entry: F, row: B, more: V }) => /* @__PURE__ */ $(
          G,
          {
            className: "reader-ruler-name",
            title: V ? `${F.title}（这附近还有 ${V} 条重点）` : F.title,
            "aria-label": `重点：${F.title}，第 ${F.page} 页${V ? `，附近还有 ${V} 条` : ""}`,
            style: { top: Math.max(0, Math.min(R - Sr, (B + 0.5) * wt - Sr / 2)), maxWidth: C },
            onClick: () => de(F),
            children: [
              /* @__PURE__ */ h("span", { className: "reader-ruler-title", children: F.title }),
              V ? /* @__PURE__ */ $("span", { className: "reader-ruler-page", children: [
                "+",
                V
              ] }) : null
            ]
          },
          F.key
        )),
        K ? /* @__PURE__ */ h(iS, { entries: S, spot: K, at: re, chapters: d, onOpen: de, onFind: () => p({ kind: "find", from: K.from }), pinned: o == null ? void 0 : o.on, onPin: o != null && o.fits ? () => {
          o.set(!o.on), Z();
        } : void 0 }) : null,
        (y == null ? void 0 : y.kind) === "find" ? /* @__PURE__ */ h(aS, { found: M, copies: f, chapters: d, from: y.from, query: b, onQuery: v, filter: w, onFilter: g, onOpen: de, onOpenCopy: we, onClose: Z }) : null
      ]
    }
  );
}
function mS() {
  const e = Kt().annotations.some(({ important: t }) => t);
  return at(j(() => ({ rulerNames: e }), [e])), /* @__PURE__ */ h(fS, {});
}
const pS = { id: "ruler", title: "全书的尺子", Component: mS };
function nd(e, t, n, r) {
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
const hs = "retainpdf:reader:study-words:v1", gS = 200, yS = 1e3, Lr = ({ block_id: e, lemma: t, seen_on: n }) => `${e}|${t}|${n}`;
function $r() {
  try {
    const e = JSON.parse(localStorage.getItem(hs) || "{}");
    return e && typeof e == "object" && !Array.isArray(e) ? e : {};
  } catch {
    return {};
  }
}
function rd(e) {
  try {
    const t = Object.entries(e).filter(([, { clicks: n, seen: r }]) => n.length || r.length);
    t.length ? localStorage.setItem(hs, JSON.stringify(Object.fromEntries(t))) : localStorage.removeItem(hs);
  } catch {
  }
}
function od(e, { clicks: t = [], seen: n = [] }) {
  const r = $r(), o = r[e] ?? { clicks: [], seen: [] }, s = new Set(o.seen.map(Lr));
  r[e] = {
    clicks: [...o.clicks, ...t].slice(-3e3),
    seen: [...o.seen, ...n.filter((a) => !s.has(Lr(a)))].slice(-3e3)
  }, rd(r);
}
function bS(e, t) {
  const n = $r(), r = n[e];
  if (!r) return;
  const o = new Set(t.clicks.map(({ click_id: a }) => a)), s = new Set(t.seen.map(Lr));
  n[e] = { clicks: r.clicks.filter(({ click_id: a }) => !o.has(a)), seen: r.seen.filter((a) => !s.has(Lr(a))) }, rd(n);
}
let Mo = null;
function wS(e) {
  return Mo ?? (Mo = (async () => {
    for (const t of Object.keys($r()))
      for (; ; ) {
        const n = $r()[t], r = { clicks: (n == null ? void 0 : n.clicks.slice(0, gS)) ?? [], seen: (n == null ? void 0 : n.seen.slice(0, yS)) ?? [] };
        if (!r.clicks.length && !r.seen.length) break;
        try {
          await e.record(t, r);
        } catch (o) {
          const s = Number(o == null ? void 0 : o.status);
          if (!(s >= 400 && s < 500) || [401, 403, 408, 429].includes(s)) return;
          console.warn("[reader] 学习版的记录后端不收，丢掉这一批", o);
        }
        bS(t, r);
      }
  })().finally(() => {
    Mo = null;
  })), Mo;
}
const sd = "reader-study-word", ad = "data-study-word", vS = 0.06, kS = 1e3, Cr = (e) => e.toLowerCase().replace(/\s+/g, " ").trim(), SS = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function TS(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e)
    for (const r of n.studyWords ?? []) {
      const { page: o } = n.translated, s = t.get(o) ?? [];
      s.push({ word: r, region: n, page: o }), t.set(o, s);
    }
  return t;
}
function ES(e) {
  const t = [...new Set(e.map(({ word: n }) => Cr(n.word)))].sort((n, r) => r.length - n.length);
  return t.length ? new RegExp(`(?<![A-Za-z])(?:${t.map((n) => SS(n).replace(/ /g, "\\s+")).join("|")})(?![A-Za-z])`, "gi") : null;
}
function MS(e, t) {
  return [...e.matchAll(t)].map((n) => ({
    start: n.index,
    end: n.index + n[0].length,
    className: sd,
    attrs: { [ad]: Cr(n[0]) }
  }));
}
function xS(e, t, n, r) {
  let o = null;
  for (const s of e) {
    if (Cr(s.word.word) !== Cr(n)) continue;
    const a = nt(s.region, t, "translated"), i = a ? rt(a, 1, 1) : null;
    if (!i) continue;
    const c = Math.max(i.left - r.x, r.x - i.left - i.width, 0) + Math.max(i.top - r.y, r.y - i.top - i.height, 0);
    if (c > vS) continue;
    const l = Math.max(1, id(s.region).length), u = i.top + i.height * (s.word.range[0] / l), d = c * 100 + Math.abs(u - r.y);
    (!o || d < o.cost) && (o = { place: s, cost: d });
  }
  return (o == null ? void 0 : o.place) ?? null;
}
function id(e) {
  return e.translatedBlockText ?? e.translated.text;
}
function RS({ region: e, word: t }) {
  const n = id(e), [r, o] = t.range, s = Math.max(...["。", "！", "？", `
`].map((i) => n.lastIndexOf(i, r - 1))) + 1, a = n.slice(o).search(/[。！？\n]/);
  return n.slice(s, a < 0 ? void 0 : o + a + 1).trim().slice(0, kS);
}
const PS = 6e3, nc = 1e3, IS = 5e3;
function ms() {
  try {
    return et().studyWords ?? null;
  } catch {
    return null;
  }
}
function NS(e = /* @__PURE__ */ new Date()) {
  const t = (n) => `${n}`.padStart(2, "0");
  return `${e.getFullYear()}-${t(e.getMonth() + 1)}-${t(e.getDate())}`;
}
function AS(e, t, n) {
  const r = /* @__PURE__ */ new Map();
  for (const { word: o, region: s } of e.get(t) ?? [])
    r.set(`${s.itemId}|${o.lemma}`, { lemma: o.lemma, zh: o.zh, kind: o.kind, page: t, block_id: s.itemId, seen_on: n });
  return [...r.values()];
}
function _S({ documentId: e, index: t, reading: n, currentPage: r }) {
  const o = I(null), s = L(() => {
    o.current !== null && window.clearTimeout(o.current), o.current = null;
    const i = ms();
    i && wS(i);
  }, []), a = L(() => {
    o.current ?? (o.current = window.setTimeout(s, IS));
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
    if (!e || !t.size || !n || !ms()) return;
    const i = /* @__PURE__ */ new Set();
    let c = 0, l = 0;
    const u = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      const d = r();
      l = d === c ? l + nc : 0, c = d;
      const f = NS(), m = `${c}|${f}`;
      if (l < PS || i.has(m)) return;
      i.add(m);
      const S = AS(t, c, f);
      S.length && (od(e, { seen: S }), a());
    }, nc);
    return () => window.clearInterval(u);
  }, [e, t, n, r, a]), a;
}
const ps = 6, xo = 8;
function LS(e, t, n) {
  const r = e.top - ps - t.height;
  return {
    left: Math.max(xo, Math.min((e.left + e.right - t.width) / 2, n.width - t.width - xo)),
    top: r >= xo ? r : e.bottom + ps
  };
}
function $S({ place: { word: e }, anchor: t }) {
  const n = I(null), [r, o] = A({ left: t.left, top: t.bottom + ps });
  return Ie(() => {
    const s = n.current;
    s && o(LS(t, { width: s.offsetWidth, height: s.offsetHeight }, { width: window.innerWidth }));
  }, [t, e]), /* @__PURE__ */ $("div", { ref: n, className: "reader-study-meaning", role: "status", style: r, children: [
    /* @__PURE__ */ h("strong", { children: e.zh }),
    e.lemma.toLowerCase() === e.word.toLowerCase() ? null : /* @__PURE__ */ h("span", { lang: "en", children: e.lemma })
  ] });
}
function CS() {
  const { regions: e, metadata: t, shellEl: n, documentId: r, versionId: o, visibleMode: s, currentPage: a, resetKey: i } = We(), c = j(() => TS(e), [e]), l = j(() => new Map([...c].map(([S, y]) => [S, ES(y)])), [c]), u = _S({ documentId: r, index: c, reading: s !== "source", currentPage: a }), [d, f] = A(null);
  O(() => f(null), [i, c]), O(() => {
    if (!n || !c.size) return;
    const S = (b) => {
      var K, Y, ne;
      const v = b.target, w = Ft(v), g = Hn(b), k = (K = g.target) == null ? void 0 : K.closest(`[${Ce}]`), M = Number(k == null ? void 0 : k.getAttribute(Ce)), T = l.get(M), N = w ? null : v == null ? void 0 : v.closest(`.${sd}`), P = N ? { text: N.getAttribute(ad) || "", rect: N.getBoundingClientRect() } : w && (k == null ? void 0 : k.getAttribute(Le)) === "translated" && T ? nd(k, T, g.clientX, g.clientY) : null, R = k == null ? void 0 : k.getBoundingClientRect();
      if (!P || !(R != null && R.width) || !R.height || b.button !== 0 || b.metaKey || b.ctrlKey || b.shiftKey || `${((Y = window.getSelection) == null ? void 0 : Y.call(window)) || ""}`.trim()) {
        f(null);
        return;
      }
      const E = xS(c.get(M) ?? [], t, P.text, { x: (g.clientX - R.left) / R.width, y: (g.clientY - R.top) / R.height });
      if (!E || (f({ place: E, anchor: (w == null ? void 0 : w.project(P.rect)) ?? P.rect }), !r || !ms())) return;
      const { word: { lemma: x, word: _, zh: D, kind: C }, region: H } = E;
      od(r, {
        clicks: [{
          click_id: `c_${((ne = crypto.randomUUID) == null ? void 0 : ne.call(crypto)) ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`,
          translation_version_id: o,
          lemma: x,
          word: _,
          zh: D,
          kind: C,
          page: M,
          block_id: H.itemId,
          sentence: RS(E),
          clicked_at: Date.now()
        }]
      }), u();
    }, y = () => f(null), p = n.closest(".reader-stage") ?? n;
    return p.addEventListener("click", S), n.addEventListener("scroll", y, { passive: !0 }), p.addEventListener("wheel", y, { passive: !0 }), document.addEventListener("keydown", y), () => {
      p.removeEventListener("click", S), n.removeEventListener("scroll", y), p.removeEventListener("wheel", y), document.removeEventListener("keydown", y);
    };
  }, [n, c, l, t, r, o, u]);
  const m = j(() => ({
    textMarks: c.size ? (S, { page: y, pane: p }) => {
      const b = p === "translated" ? l.get(y) : null;
      return b ? MS(S, b) : [];
    } : void 0,
    book: c.size ? { words: (S, y) => y === "translated" ? l.get(S) ?? null : null } : void 0
  }), [c, l]);
  return at(m), d ? /* @__PURE__ */ h($S, { ...d }) : null;
}
const OS = { id: "study", title: "学习版（点词看意思）", Component: CS };
function DS() {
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
const rc = { figure: "图", table: "表", formula: "公式", text: "文字" }, Mt = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
function oa(e, t, n) {
  const r = nt(e, t, n), o = r ? rt(r, 1, 1) : null;
  if (!r || !o) return null;
  const s = Zl({ left: o.left, top: o.top, width: o.width, height: o.height }), { width: a, height: i } = r.pageSize;
  return { page: r.box.page, fraction: s, aspect: s.height * i / Math.max(1e-6, s.width * a) };
}
function BS(e, t, n) {
  let r = 0, o = 1 / 0, s = 1 / 0, a = -1 / 0, i = -1 / 0, c = null;
  for (const u of e) {
    const d = nt(u, t, n), f = d ? rt(d, 1, 1) : null;
    !d || !f || (r || (r = d.box.page, c = d.pageSize), d.box.page === r && (o = Math.min(o, f.left), s = Math.min(s, f.top), a = Math.max(a, f.left + f.width), i = Math.max(i, f.top + f.height)));
  }
  if (!r || !c) return null;
  const l = Zl({ left: o, top: s, width: a - o, height: i - s });
  return { page: r, fraction: l, aspect: l.height * c.height / Math.max(1e-6, l.width * c.width) };
}
function FS(e, t, n) {
  const r = Math.max(0, ...n);
  return r <= 0 || t <= 0 ? e : Math.round(Math.max(120, Math.min(e, t / r)));
}
function zS(e, t) {
  const n = (o) => {
    const s = je(o);
    return s === "figure" || s === "table" ? "visual" : s;
  }, r = n(t);
  return e.filter((o) => n(o) === r);
}
function HS({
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
  const c = t.find((E) => E.itemId === e) ?? null, l = j(() => c ? zS(t, c) : [], [t, c]), u = c ? l.indexOf(c) : -1, [d, f] = A(Mt.indexOf(1)), m = Mt[d], S = I(null), [y, p] = A(0);
  Ie(() => {
    const E = S.current;
    if (!E) return;
    const x = () => p(E.clientWidth);
    x();
    const _ = typeof ResizeObserver == "function" ? new ResizeObserver(x) : null;
    return _ == null || _.observe(E), () => _ == null ? void 0 : _.disconnect();
  }, []);
  const b = L((E) => {
    const x = l[u + E];
    x && a(x.itemId);
  }, [l, u, a]);
  O(() => {
    const E = (x) => {
      if (x.key === "Escape")
        x.preventDefault(), i();
      else if (x.key === "ArrowLeft")
        x.preventDefault(), b(-1);
      else if (x.key === "ArrowRight")
        x.preventDefault(), b(1);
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
  }, [i, b]), O(() => {
    const E = S.current;
    if (!E) return;
    const x = (_) => {
      !_.ctrlKey && !_.metaKey || (_.preventDefault(), f((D) => Math.max(0, Math.min(Mt.length - 1, D + (_.deltaY < 0 ? 1 : -1)))));
    };
    return E.addEventListener("wheel", x, { passive: !1 }), () => E.removeEventListener("wheel", x);
  }, []);
  const v = I(null);
  if (!c) return null;
  const w = je(c), g = o.map((E) => ({
    pane: E,
    pdf: (E === "translated" && s ? r.source : r[E]) ?? null,
    where: oa(c, n, E)
  })).filter((E) => !!(E.pdf && E.where)), k = 16, M = typeof window > "u" ? 800 : window.innerHeight, T = Math.min(880, M * 0.9) - 56 - 32 - (g.length > 1 ? 26 : 0), N = g.length ? FS(Math.max(120, (y - k * (g.length - 1) - 32) / g.length), T, g.map((E) => E.where.aspect)) : 0, P = ((R = g[0]) == null ? void 0 : R.where.page) ?? c.source.page;
  return /* @__PURE__ */ $("div", { className: "reader-zoom", role: "dialog", "aria-modal": "true", "aria-label": `放大查看：${rc[w] ?? "这一块"}`, children: [
    /* @__PURE__ */ h("div", { className: "reader-zoom-backdrop", onClick: i }),
    /* @__PURE__ */ $("section", { className: "reader-zoom-panel", children: [
      /* @__PURE__ */ $("header", { className: "reader-zoom-head", children: [
        /* @__PURE__ */ $("span", { className: "reader-zoom-title", children: [
          rc[w] ?? "这一块",
          " · 第 ",
          P,
          " 页"
        ] }),
        /* @__PURE__ */ h("span", { className: "reader-zoom-count", children: u >= 0 ? `${u + 1} / ${l.length}` : "" }),
        /* @__PURE__ */ $("div", { className: "reader-zoom-tools", children: [
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "上一块", title: "上一块（←）", disabled: u <= 0, onClick: () => b(-1), children: /* @__PURE__ */ h(Ns, { ...Te, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "下一块", title: "下一块（→）", disabled: u < 0 || u >= l.length - 1, onClick: () => b(1), children: /* @__PURE__ */ h(al, { ...Te, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "缩小", title: "缩小（−）", disabled: d === 0, onClick: () => f((E) => Math.max(0, E - 1)), children: /* @__PURE__ */ h(il, { ...Te, "aria-hidden": !0 }) }),
          /* @__PURE__ */ $(G, { variant: "ghost", size: "sm", className: "reader-zoom-level", "aria-label": "回到 100%", title: "回到 100%（0）", onClick: () => f(Mt.indexOf(1)), children: [
            Math.round(m * 100),
            "%"
          ] }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "放大", title: "放大（+、⌘/Ctrl + 滚轮）", disabled: d === Mt.length - 1, onClick: () => f((E) => Math.min(Mt.length - 1, E + 1)), children: /* @__PURE__ */ h(cl, { ...Te, "aria-hidden": !0 }) }),
          /* @__PURE__ */ h($t, { variant: "ghost", size: "sm", label: "关掉", title: "关掉（Esc）", onClick: i, children: /* @__PURE__ */ h(Tt, { ...Te, "aria-hidden": !0 }) })
        ] })
      ] }),
      /* @__PURE__ */ h(
        "div",
        {
          ref: S,
          className: "reader-zoom-body",
          onPointerDown: (E) => {
            const x = S.current;
            !x || E.button !== 0 || (v.current = { x: E.clientX, y: E.clientY, left: x.scrollLeft, top: x.scrollTop }, x.setPointerCapture(E.pointerId));
          },
          onPointerMove: (E) => {
            const x = S.current, _ = v.current;
            !x || !_ || (x.scrollLeft = _.left - (E.clientX - _.x), x.scrollTop = _.top - (E.clientY - _.y));
          },
          onPointerUp: () => {
            v.current = null;
          },
          children: g.length && y ? /* @__PURE__ */ h("div", { className: "reader-zoom-columns", style: { gap: k }, children: g.map(({ pane: E, pdf: x, where: _ }) => /* @__PURE__ */ $("figure", { className: "reader-zoom-column", children: [
            g.length > 1 ? /* @__PURE__ */ h("figcaption", { children: E === "source" ? "原文" : "译文" }) : null,
            E === "translated" && s ? /* @__PURE__ */ h(cd, { layout: s, pdf: x, where: _, cssWidth: N * m }) : /* @__PURE__ */ h(
              Qn,
              {
                className: "reader-zoom-canvas",
                pdf: x,
                page: _.page,
                region: _.fraction,
                cssWidth: N * m,
                label: `${E === "source" ? "原文" : "译文"}第 ${_.page} 页`
              }
            )
          ] }, E)) }) : /* @__PURE__ */ h("p", { className: "reader-zoom-empty", children: y ? "这一块没有可以放大的位置（缺页面尺寸或 PDF 还没读完）。" : "" })
        }
      )
    ] })
  ] });
}
function cd({ layout: e, pdf: t, where: n, cssWidth: r }) {
  const o = r * n.aspect, s = r / Math.max(1e-6, n.fraction.width), a = o / Math.max(1e-6, n.fraction.height);
  return /* @__PURE__ */ $("div", { className: "reader-zoom-layout", style: { width: r, height: o }, children: [
    /* @__PURE__ */ h(Qn, { className: "reader-zoom-canvas", pdf: t, page: n.page, region: n.fraction, cssWidth: r, label: `译文第 ${n.page} 页` }),
    /* @__PURE__ */ h(
      "div",
      {
        className: "reader-zoom-layout-page",
        style: { left: -n.fraction.left * s, top: -n.fraction.top * a, width: s, height: a },
        children: /* @__PURE__ */ h(
          Xs,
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
const US = 4e3;
function jS(e, t, n, r, o) {
  let s = null, a = 1 / 0;
  for (const i of e) {
    if (!Br(i)) continue;
    const c = nt(i, t, n), l = (c == null ? void 0 : c.box.page) === r ? rt(c, 1, 1) : null;
    !l || o.x < l.left || o.x > l.left + l.width || o.y < l.top || o.y > l.top + l.height || l.width * l.height < a && (s = i, a = l.width * l.height);
  }
  return s;
}
function WS(e, { target: t, clientX: n, clientY: r, page: o }) {
  const s = t.closest(`[${Ce}]`);
  if (!s || o < 1) return null;
  const a = s.getAttribute(Le) === "translated" ? "translated" : "source", i = e.regions.find((u) => u.itemId === e.hoveredItemId());
  if (i && Br(i)) return { region: i, pane: a };
  const c = s.getBoundingClientRect();
  if (c.width <= 0 || c.height <= 0) return null;
  const l = jS(e.regions, e.metadata, a, o, { x: (n - c.left) / c.width, y: (r - c.top) / c.height });
  return l ? { region: l, pane: a } : null;
}
async function qS(e, t, n) {
  const r = n === "translated" ? e.pdfDocuments.translated ?? await e.translatedPane.loadPdf().catch(() => null) : null, o = r ? "translated" : "source", s = oa(t, e.metadata, o);
  if (!s) throw new Error("这一块在书页上的位置认不出来");
  return Qs({ source: e.pdfDocuments.source, translated: r }, { page: s.page, pane: o, region: s.fraction });
}
function KS(e, t, { put: n, teachBlocked: r }) {
  var f, m;
  const o = { key: "whiteboard", label: "放上白板", icon: ll }, s = Ot();
  if (s) {
    const S = s.text.slice(0, US), y = (f = Zr()[0]) == null ? void 0 : f.rects[0], p = y ? Gr(e.regions, e.metadata, s.pane, s.page, { x: y.x + Math.min(y.w, 0.01), y: y.y + y.h / 2 }) : null, b = { page: s.page, pane: s.pane, ...p ? { itemId: p.itemId } : {} }, v = (w) => {
      var g, k;
      (k = (g = globalThis.getSelection) == null ? void 0 : g.call(globalThis)) == null || k.removeAllRanges(), n(w);
    };
    return [
      { ...o, inSelectionBar: "白板", onSelect: () => v({ kind: "quote", text: S, source: b }) },
      { key: "whiteboard-teach", label: "在白板上讲", ...r ? { disabled: r } : {}, onSelect: () => v({ kind: "teach", text: S, source: b }) }
    ];
  }
  const a = WS(e, t);
  if (!a) return [{ ...o, disabled: "选一段字，或对着公式、图、表点右键，就能放上去", onSelect: () => {
  } }];
  const { region: i, pane: c } = a, l = { page: ((m = oa(i, e.metadata, c)) == null ? void 0 : m.page) ?? t.page, pane: c, itemId: i.itemId }, u = () => qS(e, i, c), d = je(i) === "formula" ? Jc(kf(i, "source")) : "";
  return [{ ...o, onSelect: () => n(d ? { kind: "formula", tex: d, source: l, picture: u } : { kind: "picture", source: l, picture: u }) }];
}
const XS = () => {
  var e;
  return ((e = globalThis.matchMedia) == null ? void 0 : e.call(globalThis, "(max-width: 899px)").matches) ?? !1;
}, VS = dn(() => import("./ReaderWhiteboardPanel-BcgDc91y.js").then((e) => ({ default: e.ReaderWhiteboardPanel }))), gs = { id: "whiteboard", label: "白板", short: "白板", Icon: ll, needsJob: !1 };
function YS() {
  const e = We(), t = e.activePanel === gs.id, n = ea(t), { resetKey: r, regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: c, openPanel: l } = e, u = j(() => DS(), [r]), d = j(() => {
    try {
      return et().ask ?? null;
    } catch {
      return null;
    }
  }, []), f = L((T) => {
    u.put(T), l(gs.id);
  }, [u, l]), [m, S] = A(!1), y = L(() => S(!1), []);
  O(() => {
    t || S(!1);
  }, [t]);
  const p = ({ page: T, pane: N, region: P, canvas: R }) => {
    S(!1), f({ kind: "picture", source: { page: T, pane: N }, picture: () => Qs({ ...i, loadTranslated: c.loadPdf }, { page: T, pane: N, region: P, canvas: R }) });
  }, b = j(() => ({
    onCrop: () => S(!0),
    ...t && XS() ? { why: "屏幕窄，白板盖住了书页；在书上对着图点右键也能放" } : {}
  }), [t]), [v, w] = A(""), g = L((T) => KS({ regions: o, metadata: s, hoveredItemId: a, pdfDocuments: i, translatedPane: c }, T, {
    put: f,
    teachBlocked: d ? "" : "还没接上 AI"
  }), [o, s, a, i, c, f, d]), k = j(() => ({ menuItems: g, takesPointer: m }), [g, m]);
  if (at(k), !n) return null;
  const M = /* @__PURE__ */ h(Xn, { fallback: null, children: /* @__PURE__ */ h(VS, { open: t, onClose: e.closePanel, inbox: u, askPort: d, crop: b, onUnsaved: w }) });
  return /* @__PURE__ */ $(Ne, { children: [
    e.panelHost ? hn(M, e.panelHost) : M,
    m ? /* @__PURE__ */ h(Mu, { then: "放上白板", onDone: p, onCancel: y }) : null,
    v && !t ? /* @__PURE__ */ $("div", { className: "reader-highlight-error", role: "status", children: [
      "白板没存上：",
      v,
      "。再打开白板会接着存"
    ] }) : null
  ] });
}
const JS = {
  id: "whiteboard",
  title: "白板",
  Component: YS,
  panels: [gs]
}, ld = "reader-xref", ys = "data-xref", In = String.raw`[A-Z]?\d+(?:[.\-–]\d+)*[a-z]?`, GS = new RegExp(String.raw`^\s*(?:\*\*)?\s*(Figure|FIGURE|Fig\.?|FIG\.?|Table|TABLE|图|表)\s*(${In})`), ZS = /\\tag\s*\{\s*([^}]*?)\s*\}/g;
function bs(e) {
  return `${e || ""}`.replace(/\s+/g, "").replace(/[–—]/g, "-");
}
function QS(e) {
  return /^(table|表)/i.test(e) ? "table" : "figure";
}
function eT(e) {
  return `${e.source.text || e.markdown || ""}`;
}
function tT(e, t, n) {
  const r = e[t], o = (i) => {
    if (!i || i.source.page !== r.source.page) return !1;
    const c = je(i);
    return c === "figure" || c === "table" || c === "formula";
  }, s = (i) => {
    const c = [];
    for (let l = t + i; o(e[l]) && c.length < 40; l += i) c.push(e[l]);
    return i < 0 ? c.reverse() : c;
  }, a = s(n === "table" ? 1 : -1);
  return a.length ? a : s(n === "table" ? -1 : 1);
}
function nT(e, t, n) {
  return (e.find((o) => je(o) === (n === "table" ? "table" : "figure")) || e[0] || t).itemId;
}
function rT(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    t.has(r.key) || t.set(r.key, r);
  };
  return e.forEach((r, o) => {
    const s = je(r), a = eT(r);
    if (s === "formula") {
      for (const S of a.matchAll(ZS)) {
        const y = bs(S[1]);
        y && n({ key: `equation:${y}`, kind: "equation", label: y, itemId: r.itemId, itemIds: [r.itemId], captionId: "" });
      }
      return;
    }
    if (s !== "text" && s !== "region") return;
    const i = GS.exec(a);
    if (!i || !/caption/i.test(`${r.subType || ""} ${r.regionType || ""}`) && a.length > 400) return;
    const l = QS(i[1]), u = bs(i[2]), d = tT(e, o, l), f = [...d.map((S) => S.itemId), r.itemId], m = new Map(e.map((S, y) => [S.itemId, y]));
    f.sort((S, y) => (m.get(S) ?? 0) - (m.get(y) ?? 0)), n({ key: `${l}:${u}`, kind: l, label: u, itemId: nT(d, r, l), itemIds: f, captionId: r.itemId });
  }), t;
}
const oT = [
  {
    re: new RegExp(String.raw`\b(Figures?|Figs?\.?|FIGURES?|FIGS?\.?|Tables?|TABLES?)\s*(${In})`, "g"),
    kind: (e) => /^tab/i.test(e) ? "table" : "figure"
  },
  { re: new RegExp(String.raw`\b(?:Eqs?\.?|Equations?)\s*\(\s*(${In})\s*\)`, "g"), kind: () => "equation" },
  { re: new RegExp(String.raw`(图|表)\s*(${In})`, "g"), kind: (e) => e === "表" ? "table" : "figure" },
  { re: new RegExp(String.raw`(?:式|方程|公式)\s*[（(]\s*(${In})\s*[）)]`, "g"), kind: () => "equation" }
];
function sT(e, t) {
  if (!e || !t.size) return [];
  const n = [];
  for (const { re: o, kind: s } of oT) {
    o.lastIndex = 0;
    for (const a of e.matchAll(o)) {
      const i = a.length > 2 ? a[1] : "", c = bs(a[a.length - 1]), l = `${s(i)}:${c}`;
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
function aT(e, t) {
  return sT(e, t).map((n) => ({ start: n.start, end: n.end, className: ld, attrs: { [ys]: n.key } }));
}
const iT = { figure: "图", table: "表", equation: "式" };
function oc(e) {
  return e.kind === "equation" ? `式 (${e.label})` : `${iT[e.kind]} ${e.label}`;
}
const cT = 380, lT = 320, Jt = 8;
function uT(e, t, n) {
  const r = Math.max(Jt, Math.min(e.left, n.width - t.width - Jt)), o = e.bottom + Jt, s = o + t.height <= n.height - Jt ? o : Math.max(Jt, e.top - Jt - t.height);
  return { left: r, top: s };
}
function dT({
  preview: e,
  regions: t,
  metadata: n,
  documents: r,
  translatedLayout: o = null
}) {
  const s = e.target.itemIds.map((m) => t.find((S) => S.itemId === m)).filter((m) => !!m);
  if (!s.length) return null;
  const a = e.pane === "source" ? ["source", "translated"] : ["translated", "source"];
  let i = null;
  for (const m of a) {
    const S = m === "translated" && !r.translated ? o : null, y = S ? r.source : r[m], p = y ? BS(s, n, m) : null;
    if (y && p) {
      i = { pdf: y, where: p, layout: S };
      break;
    }
  }
  if (!i) return null;
  const c = Math.round(Math.min(cT, lT / Math.max(0.05, i.where.aspect))), l = Math.round(c * i.where.aspect) + 30, u = typeof window > "u" ? { width: 1200, height: 800 } : { width: window.innerWidth, height: window.innerHeight }, { left: d, top: f } = uT(e.anchor, { width: Math.max(c, 160) + 16, height: l + 16 }, u);
  return /* @__PURE__ */ $("div", { className: "reader-xref-preview", role: "tooltip", style: { left: d, top: f }, children: [
    /* @__PURE__ */ $("div", { className: "reader-xref-preview-head", children: [
      /* @__PURE__ */ h("span", { children: oc(e.target) }),
      /* @__PURE__ */ $("span", { className: "reader-xref-preview-page", children: [
        "第 ",
        i.where.page,
        " 页 · 点击跳过去"
      ] })
    ] }),
    i.layout ? /* @__PURE__ */ h(cd, { layout: i.layout, pdf: i.pdf, where: i.where, cssWidth: c }) : /* @__PURE__ */ h(Qn, { pdf: i.pdf, page: i.where.page, region: i.where.fraction, cssWidth: c, label: oc(e.target) })
  ] });
}
const fT = 250;
function hT(e, t) {
  return { back: [...e.back, t].slice(-50), forward: [] };
}
function mT(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1), a = n === "back" ? { back: s, forward: [...e.forward, t] } : { back: [...e.back, t], forward: s };
  return { to: o, history: a };
}
function pT({
  shellEl: e,
  index: t,
  primaryPane: n,
  follow: r
}) {
  const [o, s] = A(null), [a, i] = A({ back: [], forward: [] }), c = I(a);
  c.current = a;
  const l = I(null), u = I({ index: t, primaryPane: n, follow: r, shellEl: e });
  u.current = { index: t, primaryPane: n, follow: r, shellEl: e };
  const d = L(() => {
    const { shellEl: m, primaryPane: S } = u.current;
    return nn(m, S);
  }, []);
  O(() => {
    if (!e) return;
    const m = (w) => {
      var g, k;
      return (k = (g = w.target) == null ? void 0 : g.closest) == null ? void 0 : k.call(g, `.${ld}`);
    }, S = () => {
      l.current != null && window.clearTimeout(l.current), l.current = null;
    }, y = (w) => {
      var T;
      const g = m(w);
      if (!g) return;
      const k = u.current.index.get(g.getAttribute(ys) || "");
      if (!k) return;
      const M = ((T = g.closest("[data-reader-pane]")) == null ? void 0 : T.getAttribute("data-reader-pane")) || u.current.primaryPane;
      S(), l.current = window.setTimeout(() => {
        const N = g.getBoundingClientRect();
        s({ target: k, pane: M, anchor: { left: N.left, top: N.top, right: N.right, bottom: N.bottom } });
      }, fT);
    }, p = (w) => {
      const g = m(w);
      !g || g.contains(w.relatedTarget) || (S(), s(null));
    }, b = (w) => {
      var N, P;
      const g = m(w);
      if (!g || w.button !== 0 || w.metaKey || w.ctrlKey || w.shiftKey || `${((N = window.getSelection) == null ? void 0 : N.call(window)) || ""}`.trim()) return;
      const k = u.current.index.get(g.getAttribute(ys) || "");
      if (!k) return;
      w.preventDefault(), w.stopPropagation(), S(), s(null);
      const M = ((P = g.closest("[data-reader-pane]")) == null ? void 0 : P.getAttribute("data-reader-pane")) || u.current.primaryPane, T = d();
      T && i((R) => hT(R, T)), u.current.follow(k, M);
    }, v = () => {
      S(), s(null);
    };
    return e.addEventListener("pointerover", y), e.addEventListener("pointerout", p), e.addEventListener("click", b, !0), e.addEventListener("scroll", v, { passive: !0 }), () => {
      S(), e.removeEventListener("pointerover", y), e.removeEventListener("pointerout", p), e.removeEventListener("click", b, !0), e.removeEventListener("scroll", v);
    };
  }, [e, d]);
  const f = L((m) => {
    const S = d();
    if (!S) return !1;
    const y = mT(c.current, S, m);
    if (!y) return !1;
    const { shellEl: p, primaryPane: b } = u.current;
    return Bt(p, y.to, "auto", b) ? (i(y.history), !0) : !1;
  }, [d]);
  return {
    preview: o,
    closePreview: L(() => s(null), []),
    canGoBack: a.back.length > 0,
    backPage: a.back.length ? a.back[a.back.length - 1].page : null,
    goBack: L(() => f("back"), [f])
  };
}
const gT = [{ keys: "按住引用", desc: "看一眼引的那一处，松手回来" }];
function yT() {
  const e = We(), t = j(() => rT(e.regions), [e.regions]), { jumpToBlock: n } = e, r = L((a, i) => n(a.itemId, i, "引用"), [n]), o = pT({ shellEl: e.shellEl, index: t, primaryPane: e.primaryPane, follow: r }), s = j(() => ({
    // 书里一个认得出去处的引用都没有，就不改文字层（react-pdf 照原样画，不多一遍 innerHTML）。
    textMarks: t.size ? (a) => aT(a, t) : void 0,
    shortcuts: gT
  }), [t]);
  return at(s), /* @__PURE__ */ $(Ne, { children: [
    o.preview ? /* @__PURE__ */ h(dT, { preview: o.preview, regions: e.regions, metadata: e.metadata, documents: e.pdfDocuments, translatedLayout: e.translatedPane.layout }) : null,
    o.canGoBack ? /* @__PURE__ */ $(G, { className: "reader-xref-back", title: "回到跳之前读到的地方", onClick: () => o.goBack(), children: [
      /* @__PURE__ */ h(Gc, { ...Re, "aria-hidden": !0 }),
      " 回到第 ",
      o.backPage,
      " 页"
    ] }) : null
  ] });
}
const bT = { id: "xrefs", title: "引用（「图 2.1」「式 (3.21)」）", Component: yT }, sc = Object.freeze({
  started: !1,
  finished: !1,
  pages: {},
  batches: {},
  stage: "",
  thinking: "",
  counts: { terms: 0, edits: 0, doubts: 0, retries: 0, done: 0 },
  fxSeq: 0
}), ud = { ocr: "读版面", translate: "翻译", review: "审校", render: "排版" }, wT = { resubmit: "漏了，重交", to_single: "退回逐块重翻", keep_origin: "保留原文", dead_letter: "没翻成，保留原文" };
function vT(e) {
  return { id: e, status: "queued", draft: "", batch: null, doubt: null, note: null, edits: [], terms: [], history: [] };
}
function Ro([e, t]) {
  return e === t ? `第 ${e + 1} 页` : `第 ${e + 1}–${t + 1} 页`;
}
function lt(e, t, n, r) {
  if (!n.length) return e;
  const o = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, s = { ...o.items };
  for (const a of n) s[a] = r(s[a] ?? vT(a));
  return { ...e, pages: { ...e.pages, [t]: { ...o, items: s } } };
}
function dt(e, t, n, r, o = {}) {
  return { ...e, ...o, history: [...e.history, { ts: t, text: n, tone: r }] };
}
function ac(e, t, n) {
  const r = e.pages[t] ?? { steps: {}, items: {}, fx: [] }, o = e.fxSeq + 1;
  return { ...e, fxSeq: o, pages: { ...e.pages, [t]: { ...r, fx: [...r.fx, { ...n, id: o }].slice(-6) } } };
}
function kT(e) {
  return e.role === "reviewer" ? `审校${Ro(e.range)}` : e.role === "fallback" ? "重交漏掉的段" : e.section ? `第 ${e.section} 节 · 翻译${Ro(e.range)}` : `翻译${Ro(e.range)}`;
}
function ST(e, t) {
  var a, i;
  const n = t.ts, r = t.page_idx, o = t.item_ids ?? [], s = e.started ? e : { ...e, started: !0 };
  switch (t.type) {
    case "page_step": {
      const c = s.pages[r] ?? { steps: {}, items: {}, fx: [] };
      let l = {
        ...s,
        pages: { ...s.pages, [r]: { ...c, steps: { ...c.steps, [t.step]: t.phase === "start" ? "active" : "done" } } }
      };
      if (t.phase === "start" && (t.step === "ocr" || t.step === "render") && (l = { ...l, stage: `${ud[t.step]}第 ${r + 1} 页` }), t.step === "render" && t.phase === "end") {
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
      return lt({ ...s, batches: { ...s.batches, [t.batch_id]: l }, stage: kT(l) }, r, o, (m) => dt(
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
      const c = t.route === "keep_origin" || t.route === "dead_letter", l = lt(s, r, o, (u) => dt(u, n, `${wT[t.route]}：${t.reason}`, c ? "kept" : "retry", {
        status: c ? "kept" : "retry",
        note: c ? t.reason : u.note
      }));
      return { ...l, counts: { ...l.counts, retries: l.counts.retries + (c ? 0 : o.length) } };
    }
    case "term_learned": {
      let c = lt(s, r, o.slice(0, 1), (l) => dt(l, n, `学到术语：${t.source} → ${t.target}`, "term", { terms: [...l.terms, { source: t.source, target: t.target }] }));
      return c = { ...c, counts: { ...c.counts, terms: c.counts.terms + 1 } }, o[0] ? ac(c, r, { kind: "term", itemId: o[0], text: `${t.source} → ${t.target}` }) : c;
    }
    case "review_change": {
      let c = lt(s, r, o.slice(0, 1), (l) => dt(l, n, `审校改了：${t.before} → ${t.after}（${t.reason}）`, "edit", {
        draft: l.draft.includes(t.before) ? l.draft.replace(t.before, t.after) : l.draft,
        edits: [...l.edits, { before: t.before, after: t.after, reason: t.reason }]
      }));
      return c = { ...c, counts: { ...c.counts, edits: c.counts.edits + 1 } }, o[0] ? ac(c, r, { kind: "edit", itemId: o[0], text: t.reason }) : c;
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
function TT(e) {
  return e.started ? { ...e, finished: !0, stage: "翻完了", thinking: "" } : e;
}
function ET(e) {
  const t = ["ocr", "translate", "review", "render"], n = (e == null ? void 0 : e.steps) ?? {};
  return {
    done: t.filter((r) => n[r] === "done").length,
    active: t.find((r) => n[r] === "active") ?? null
  };
}
const MT = ud, xT = 1800;
function RT() {
  let e = sc, t = [];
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
      a && t.push(s), e = ST(e, s), o();
    },
    finish() {
      e = TT(e), o();
    },
    reset(s = !0) {
      e = sc, s || (t = []), o();
    },
    recorded: () => t
  };
}
function PT(e, t, n) {
  const r = [...e.recorded()];
  e.reset();
  const o = [];
  let s = 0;
  return r.forEach((a, i) => {
    const c = i ? Math.min(Math.max(a.ts - r[i - 1].ts, 0), xT) : 0;
    s += c / t, o.push(setTimeout(() => e.push(a, !1), s));
  }), o.push(setTimeout(() => {
    e.finish(), n();
  }, s + 200)), () => o.forEach(clearTimeout);
}
function dd(e, t) {
  return qt(e.subscribe, () => e.get().pages[t]);
}
function IT(e) {
  return qt(e.subscribe, e.get);
}
function NT({ port: e, jobId: t, live: n, resetKey: r }) {
  const o = j(() => RT(), [r]), s = qt(o.subscribe, () => o.get().started), [a, i] = A(!0), [c, l] = A(/* @__PURE__ */ new Map()), [u, d] = A(!1), f = I(null), [m, S] = A("");
  O(() => {
    n && S(r);
  }, [n, r]);
  const y = m === r;
  O(() => {
    if (!e || !t || !y) return;
    const b = new AbortController();
    return e.stream(t, { signal: b.signal, onEvent: (v) => o.push(v) }).then(() => {
      b.signal.aborted || o.finish();
    }, () => {
    }), () => b.abort();
  }, [e, t, y, o]), O(() => {
    if (!s || !t) return;
    const b = ml();
    if (!b) return;
    const v = new AbortController();
    return b.fetchLayout(t, { signal: v.signal }).then(
      (w) => l(new Map(w.pages.map((g) => [g.page_idx, g]))),
      () => {
      }
    ), () => v.abort();
  }, [s, t]), O(() => () => {
    var b;
    return (b = f.current) == null ? void 0 : b.call(f);
  }, [o]);
  const p = L((b) => {
    var v;
    (v = f.current) == null || v.call(f), i(!0), d(!0), f.current = PT(o, b, () => d(!1));
  }, [o]);
  return { store: o, started: s, shown: a, setShown: i, layout: c, replaying: u, replay: p };
}
const AT = 58, _T = 96, LT = 720;
function $T(e) {
  const [t, n] = A(null);
  return Ie(() => {
    if (!e) return;
    const r = () => {
      const s = e.getBoundingClientRect(), a = s.width <= LT ? _T : AT;
      n({ top: s.top + a, left: s.left + s.width / 2, maxWidth: Math.min(720, s.width - 24) });
    };
    r();
    const o = typeof ResizeObserver == "function" ? new ResizeObserver(r) : null;
    return o == null || o.observe(e), window.addEventListener("resize", r), () => {
      o == null || o.disconnect(), window.removeEventListener("resize", r);
    };
  }, [e]), t;
}
function CT({ trace: e, shellEl: t, total: n }) {
  const r = IT(e.store), o = $T(t), [s, a] = A(0);
  if (O(() => {
    r.counts.terms && a((m) => m + 1);
  }, [r.counts.terms]), !o || typeof document > "u") return null;
  let i = 0;
  for (const m of Object.values(r.pages))
    for (const S of Object.values(m.items)) (S.status === "done" || S.status === "skipped" || S.status === "kept") && (i += 1);
  const c = n ? Math.min(100, Math.round(i / n * 100)) : 0, { terms: l, edits: u, doubts: d, retries: f } = r.counts;
  return hn(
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
              /* @__PURE__ */ $(G, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(1), title: "照原来的节奏再放一遍", children: [
                /* @__PURE__ */ h(qf, { ...Ur, "aria-hidden": !0 }),
                "回放"
              ] }),
              /* @__PURE__ */ h(G, { size: "sm", variant: "ghost", className: "reader-trace-replay", onClick: () => e.replay(4), title: "4 倍速回放", children: "4×" })
            ] }) : null,
            /* @__PURE__ */ h(G, { className: "reader-trace-icon", "aria-label": "收起翻译过程", title: "收起（底栏「过程」再打开）", onClick: () => e.setShown(!1), children: /* @__PURE__ */ h(Tt, { ...Re, "aria-hidden": !0 }) })
          ] }),
          r.thinking ? /* @__PURE__ */ h("div", { className: "reader-trace-thinking", children: r.thinking }, r.thinking) : null
        ]
      }
    ),
    document.body
  );
}
const OT = 45, DT = 0.9;
function BT() {
  try {
    return typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return !1;
  }
}
function FT(e, t = !0) {
  const n = [...e], r = !t || BT() || typeof requestAnimationFrame != "function", [o, s] = A(r ? n.length : 0), a = I(e), i = I(o);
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
      const S = c - i.current, y = Math.max(OT, S / DT);
      i.current = Math.min(c, i.current + Math.max(1, Math.round(y * m))), s(i.current), i.current < c && (l = requestAnimationFrame(d));
    };
    return i.current < c ? l = requestAnimationFrame(d) : s(c), () => cancelAnimationFrame(l);
  }, [e, r]), n.slice(0, Math.min(o, n.length)).join("");
}
const ic = {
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
function zT(e) {
  return !!e.draft && (e.status === "drafting" || e.status === "translated" || e.status === "reviewing" || e.status === "retry");
}
function HT({ item: e, fontPx: t }) {
  const n = e.edits[e.edits.length - 1], r = FT(e.draft, !n), o = { fontSize: `${t}px` };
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
function UT({ item: e, onClose: t }) {
  var r;
  const n = ((r = e.history[0]) == null ? void 0 : r.ts) ?? 0;
  return /* @__PURE__ */ $("div", { className: "reader-trace-card reader-floating-surface", role: "dialog", "aria-label": "这一段的经历", onPointerDown: (o) => o.stopPropagation(), children: [
    /* @__PURE__ */ $("div", { className: "reader-trace-card-head", children: [
      /* @__PURE__ */ h("span", { children: "这一段的经历" }),
      /* @__PURE__ */ h(G, { className: "reader-trace-icon", "aria-label": "收起", title: "收起", onClick: t, children: /* @__PURE__ */ h(Tt, { ...Re, "aria-hidden": !0 }) })
    ] }),
    /* @__PURE__ */ h("ol", { className: "reader-trace-timeline", children: e.history.map((o, s) => /* @__PURE__ */ $("li", { "data-tone": o.tone, children: [
      /* @__PURE__ */ h("span", { className: "reader-trace-when", children: `${((o.ts - n) / 1e3).toFixed(1)}s` }),
      /* @__PURE__ */ h("span", { children: o.text })
    ] }, s)) })
  ] });
}
function jT({ store: e, pageIdx: t }) {
  const n = dd(e, t);
  if (!n) return null;
  const { done: r, active: o } = ET(n), s = ["ocr", "translate", "review", "render"], a = r === 4 ? "这一页翻完了" : o ? `这一页正在${MT[o]}` : `这一页走完 ${r} 步`;
  return /* @__PURE__ */ $("div", { className: "reader-trace-ring", title: a, "aria-label": a, "data-complete": r === 4 ? "true" : void 0, children: [
    /* @__PURE__ */ h("svg", { viewBox: "0 0 24 24", "aria-hidden": !0, children: s.map((i, c) => {
      const l = n.steps[i], u = (c * 90 + 6 - 90) * (Math.PI / 180), d = (c * 90 + 84 - 90) * (Math.PI / 180), f = `M ${12 + 9 * Math.cos(u)} ${12 + 9 * Math.sin(u)} A 9 9 0 0 1 ${12 + 9 * Math.cos(d)} ${12 + 9 * Math.sin(d)}`;
      return /* @__PURE__ */ h("path", { d: f, "data-step": l ?? "idle" }, i);
    }) }),
    /* @__PURE__ */ h("span", { children: r === 4 ? "✓" : t + 1 })
  ] });
}
function WT({ block: e, item: t, scale: n, open: r, onOpen: o }) {
  var f;
  const [s, a, i, c] = e.bbox, l = (t == null ? void 0 : t.status) ?? "queued", u = { left: s * n, top: a * n, width: (i - s) * n, height: (c - a) * n }, d = Math.max(8, (((f = e.typography) == null ? void 0 : f.font_size_pt) ?? 10) * n * 0.92);
  return /* @__PURE__ */ $("div", { className: "reader-trace-block", "data-state": l, "data-batch": (t == null ? void 0 : t.batch) ?? void 0, style: u, children: [
    t && zT(t) ? /* @__PURE__ */ h(HT, { item: t, fontPx: d }) : null,
    t && l !== "queued" ? /* @__PURE__ */ h(G, { className: "reader-trace-tag", "data-state": l, "aria-expanded": r, onClick: () => o(r ? null : t.id), title: "看这一段的经历", children: l === "skipped" && t.note ? `${ic.skipped} · ${t.note}` : ic[l] }) : null,
    t != null && t.doubt ? /* @__PURE__ */ h("span", { className: "reader-trace-doubt", title: `拿不准：${t.doubt}`, "aria-label": `拿不准：${t.doubt}` }) : null,
    r && t ? /* @__PURE__ */ h(UT, { item: t, onClose: () => o(null) }) : null
  ] });
}
function qT({ store: e, layoutPage: t, page: n, width: r }) {
  const o = n - 1, s = dd(e, o), [a, i] = A(null), c = I(e.get().fxSeq);
  if (O(() => {
    if (!a) return;
    const d = (f) => {
      f.key === "Escape" && i(null);
    };
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [a]), !t) return null;
  const l = r / t.width, u = new Map(t.blocks.map((d) => [d.item_id, d]));
  return /* @__PURE__ */ $("div", { className: "reader-trace-layer", "data-page": n, children: [
    t.blocks.map((d) => /* @__PURE__ */ h(WT, { block: d, item: s == null ? void 0 : s.items[d.item_id], scale: l, open: a === d.item_id, onOpen: i }, d.item_id)),
    ((s == null ? void 0 : s.fx) ?? []).filter((d) => d.id > c.current).map((d) => {
      const f = u.get(d.itemId);
      return f ? /* @__PURE__ */ h("span", { className: "reader-trace-fx", "data-kind": d.kind, style: { left: f.bbox[2] * l, top: f.bbox[1] * l }, children: d.kind === "term" ? `+ ${d.text}` : `改：${d.text}` }, d.id) : null;
    }),
    /* @__PURE__ */ h(jT, { store: e, pageIdx: o })
  ] });
}
function KT() {
  const e = We(), t = j(() => {
    try {
      return et().translationTrace ?? null;
    } catch {
      return null;
    }
  }, []), n = NT({ port: t, jobId: e.jobId, live: e.liveTranslating, resetKey: e.resetKey }), { store: r, started: o, shown: s, setShown: a, layout: i } = n, c = j(() => [...i.values()].reduce((u, d) => u + d.blocks.length, 0), [i]), l = j(() => o ? {
    toolbarItems: [{
      key: "trace",
      label: "过程",
      title: s ? "收起翻译过程" : "看翻译过程：每一段、每一页正在经历什么",
      Icon: Kf,
      place: "bottom",
      pressed: s,
      onClick: () => a((u) => !u)
    }],
    pageLayer: s ? ({ page: u, width: d, pane: f, active: m }) => f === "source" && m ? /* @__PURE__ */ h(qT, { store: r, layoutPage: i.get(u - 1), page: u, width: d }) : null : void 0
  } : {}, [o, s, a, r, i]);
  return at(l), o && s ? /* @__PURE__ */ h(CT, { trace: n, shellEl: e.shellEl, total: c }) : null;
}
const XT = { id: "translation-trace", title: "翻译过程", Component: KT }, no = [Y0, Z0, Vv, n0, bT, OS, R0, Fv, Mk, JS, XT, $0, pS];
function sa(e = no) {
  return e.flatMap((t) => (t.panels ?? []).map(({ id: n, label: r, short: o, Icon: s, needsJob: a }) => ({ id: n, label: r, short: o, Icon: s, needsJob: a })));
}
function VT(e, t = no) {
  var n;
  return ((n = t.flatMap((r) => r.panels ?? []).find(({ id: r }) => r === e)) == null ? void 0 : n.width) ?? 0;
}
function YT(e) {
  const t = tt(), { active: n } = e, r = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, o = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), s = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  });
  return /* @__PURE__ */ h(Ne, { children: (e.tabs ?? sa()).map(({ id: a, label: i, Icon: c, needsJob: l }) => {
    const u = n === a, d = l && r, f = u ? `收起${i}` : `打开${i}`;
    return /* @__PURE__ */ h(
      Ct,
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
function JT(e) {
  const t = tt(), { active: n, badges: r } = e, o = e.sourceOnly ?? (t == null ? void 0 : t.sourceOnly) ?? !1, s = e.onSelect ?? (t == null ? void 0 : t.assistant.select) ?? (() => {
  }), a = e.onClose ?? (t == null ? void 0 : t.assistant.close) ?? (() => {
  }), i = sa().map(({ id: c, label: l, short: u, Icon: d, needsJob: f }) => ({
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
    /* @__PURE__ */ h("div", { className: "reader-assistant-dock-tabs", role: "tablist", "aria-label": "阅读辅助面板", children: i.map(({ key: c, label: l, Icon: u, disabled: d, selected: f, badge: m, onClick: S }) => /* @__PURE__ */ $(
      "button",
      {
        type: "button",
        role: "tab",
        "aria-selected": f,
        className: `reader-assistant-dock-tab${f ? " is-active" : ""}`,
        title: d ? `${l} 需打开任务阅读` : l,
        disabled: d,
        onClick: S,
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
        onClick: a,
        children: /* @__PURE__ */ h(Tt, { ...Te, "aria-hidden": !0 })
      }
    )
  ] }) : null;
}
function GT(e, t) {
  const n = getComputedStyle(e), r = parseFloat(n.fontSize);
  return t * r;
}
function ZT(e, t) {
  const n = getComputedStyle(e.ownerDocument.documentElement), r = parseFloat(n.fontSize);
  return t * r;
}
function QT(e) {
  return e / 100 * window.innerHeight;
}
function eE(e) {
  return e / 100 * window.innerWidth;
}
function tE(e) {
  switch (typeof e) {
    case "number":
      return [e, "px"];
    case "string": {
      const t = parseFloat(e);
      return e.endsWith("%") ? [t, "%"] : e.endsWith("px") ? [t, "px"] : e.endsWith("rem") ? [t, "rem"] : e.endsWith("em") ? [t, "em"] : e.endsWith("vh") ? [t, "vh"] : e.endsWith("vw") ? [t, "vw"] : [t, "%"];
    }
  }
}
function Nn({
  groupSize: e,
  panelElement: t,
  styleProp: n
}) {
  let r;
  const [o, s] = tE(n);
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
      r = ZT(t, o);
      break;
    }
    case "em": {
      r = GT(t, o);
      break;
    }
    case "vh": {
      r = QT(o);
      break;
    }
    case "vw": {
      r = eE(o);
      break;
    }
  }
  return r;
}
function Qe(e) {
  return parseFloat(e.toFixed(3));
}
function ln({
  group: e
}) {
  const { orientation: t, panels: n } = e;
  return n.reduce((r, o) => (r += t === "horizontal" ? o.element.offsetWidth : o.element.offsetHeight, r), 0);
}
function ws(e) {
  const { panels: t } = e, n = ln({ group: e });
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
      const u = Nn({
        groupSize: n,
        panelElement: o,
        styleProp: s.collapsedSize
      });
      a = Qe(u / n * 100);
    }
    let i;
    if (s.defaultSize !== void 0) {
      const u = Nn({
        groupSize: n,
        panelElement: o,
        styleProp: s.defaultSize
      });
      i = Qe(u / n * 100);
    }
    let c = 0;
    if (s.minSize !== void 0) {
      const u = Nn({
        groupSize: n,
        panelElement: o,
        styleProp: s.minSize
      });
      c = Qe(u / n * 100);
    }
    let l = 100;
    if (s.maxSize !== void 0) {
      const u = Nn({
        groupSize: n,
        panelElement: o,
        styleProp: s.maxSize
      });
      l = Qe(u / n * 100);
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
function vs(e, t) {
  return Array.from(t).sort(
    e === "horizontal" ? nE : rE
  );
}
function nE(e, t) {
  const n = e.element.offsetLeft - t.element.offsetLeft;
  return n !== 0 ? n : e.element.offsetWidth - t.element.offsetWidth;
}
function rE(e, t) {
  const n = e.element.offsetTop - t.element.offsetTop;
  return n !== 0 ? n : e.element.offsetHeight - t.element.offsetHeight;
}
function fd(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.ELEMENT_NODE;
}
function hd(e, t) {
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
function oE({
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
    const { x: i, y: c } = hd(r, a), l = e === "horizontal" ? i : c;
    l < s && (s = l, o = a);
  }
  return De(o, "No rect found"), o;
}
let mr;
function sE() {
  return mr === void 0 && (typeof matchMedia == "function" ? mr = !!matchMedia("(pointer:coarse)").matches : mr = !1), mr;
}
function md(e) {
  const { element: t, orientation: n, panels: r, separators: o } = e, s = vs(
    n,
    Array.from(t.children).filter(fd).map((S) => ({ element: S }))
  ).map(({ element: S }) => S), a = [];
  let i = !1, c = !1, l = -1, u = -1, d = 0, f, m = [];
  {
    let S = -1;
    for (const y of s)
      y.hasAttribute("data-panel") && (S++, y.hasAttribute("data-disabled") || (d++, l === -1 && (l = S), u = S));
  }
  if (d > 1) {
    let S = -1;
    for (const y of s)
      if (y.hasAttribute("data-panel")) {
        S++;
        const p = r.find(
          (b) => b.element === y
        );
        if (p) {
          if (f) {
            const b = f.element.getBoundingClientRect(), v = y.getBoundingClientRect();
            let w;
            if (c) {
              const g = n === "horizontal" ? new DOMRect(
                b.right,
                b.top,
                0,
                b.height
              ) : new DOMRect(
                b.left,
                b.bottom,
                b.width,
                0
              ), k = n === "horizontal" ? new DOMRect(v.left, v.top, 0, v.height) : new DOMRect(v.left, v.top, v.width, 0);
              switch (m.length) {
                case 0: {
                  w = [
                    g,
                    k
                  ];
                  break;
                }
                case 1: {
                  const M = m[0], T = oE({
                    orientation: n,
                    rects: [b, v],
                    targetRect: M.element.getBoundingClientRect()
                  });
                  w = [
                    M,
                    T === b ? k : g
                  ];
                  break;
                }
                default: {
                  w = m;
                  break;
                }
              }
            } else
              m.length ? w = m : w = [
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
            for (const g of w) {
              let k = "width" in g ? g : g.element.getBoundingClientRect();
              const M = sE() ? e.resizeTargetMinimumSize.coarse : e.resizeTargetMinimumSize.fine;
              if (k.width < M) {
                const N = M - k.width;
                k = new DOMRect(
                  k.x - N / 2,
                  k.y,
                  k.width + N,
                  k.height
                );
              }
              if (k.height < M) {
                const N = M - k.height;
                k = new DOMRect(
                  k.x,
                  k.y - N / 2,
                  k.width,
                  k.height + N
                );
              }
              const T = S <= l || S > u;
              !i && !T && a.push({
                group: e,
                groupSize: ln({ group: e }),
                panels: [f, p],
                separator: "width" in g ? void 0 : g,
                rect: k
              }), i = !1;
            }
          }
          c = !1, f = p, m = [];
        }
      } else if (y.hasAttribute("data-separator")) {
        y.ariaDisabled !== null && (i = !0);
        const p = o.find(
          (b) => b.element === y
        );
        p ? m.push(p) : (f = void 0, m = []);
      } else
        c = !0;
  }
  return a;
}
var xt;
class pd {
  constructor() {
    Na(this, xt, {});
  }
  addListener(t, n) {
    const r = gn(this, xt)[t];
    return r === void 0 ? gn(this, xt)[t] = [n] : r.includes(n) || r.push(n), () => {
      this.removeListener(t, n);
    };
  }
  emit(t, n) {
    const r = gn(this, xt)[t];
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
    Aa(this, xt, {});
  }
  removeListener(t, n) {
    const r = gn(this, xt)[t];
    if (r !== void 0) {
      const o = r.indexOf(n);
      o >= 0 && r.splice(o, 1);
    }
  }
}
xt = new WeakMap();
let rn = {
  cursorFlags: 0,
  state: "inactive"
};
const aa = new pd();
function Ht() {
  return rn;
}
function aE(e) {
  return aa.addListener("change", e);
}
function iE(e) {
  const t = rn, n = { ...rn };
  n.cursorFlags = e, rn = n, aa.emit("change", {
    prev: t,
    next: n
  });
}
function on(e) {
  const t = rn;
  rn = e, aa.emit("change", {
    prev: t,
    next: e
  });
}
const cE = (e) => e, Po = () => {
}, gd = 1, yd = 2, bd = 4, wd = 8, cc = 3, lc = 12;
let pr;
function uc() {
  return pr === void 0 && (pr = !1, typeof window < "u" && (window.navigator.userAgent.includes("Chrome") || window.navigator.userAgent.includes("Firefox")) && (pr = !0)), pr;
}
function lE({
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
        if (e && uc()) {
          const s = (e & gd) !== 0, a = (e & yd) !== 0, i = (e & bd) !== 0, c = (e & wd) !== 0;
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
    return uc() ? r > 0 && o > 0 ? "move" : r > 0 ? "ew-resize" : "ns-resize" : r > 0 && o > 0 ? "grab" : r > 0 ? "col-resize" : "row-resize";
  }
}
const dc = /* @__PURE__ */ new WeakMap();
function ia(e) {
  if (e.defaultView === null || e.defaultView === void 0)
    return;
  let { prevStyle: t, styleSheet: n } = dc.get(e) ?? {};
  n === void 0 && (n = new e.defaultView.CSSStyleSheet(), e.adoptedStyleSheets && (Object.isExtensible(e.adoptedStyleSheets) ? e.adoptedStyleSheets.push(n) : e.adoptedStyleSheets = [
    ...e.adoptedStyleSheets,
    n
  ]));
  const r = Ht();
  switch (r.state) {
    case "active":
    case "hover": {
      const o = lE({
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
  dc.set(e, {
    prevStyle: t,
    styleSheet: n
  });
}
let ht = /* @__PURE__ */ new Map();
const vd = new pd();
function uE(e) {
  ht = new Map(ht), ht.delete(e);
}
function fc(e, t) {
  for (const [n] of ht)
    if (n.id === e)
      return n;
}
function Nt(e, t) {
  for (const [n, r] of ht)
    if (n.id === e)
      return r;
  if (t)
    throw Error(`Could not find data for Group with id ${e}`);
}
function Xt() {
  return ht;
}
function ca(e, t) {
  return vd.addListener("groupChange", (n) => {
    n.group.id === e && t(n);
  });
}
function St(e, t, n) {
  const r = ht.get(e);
  ht = new Map(ht), ht.set(e, t), vd.emit("groupChange", {
    group: e,
    isUserInteraction: (n == null ? void 0 : n.isUserInteraction) === !0,
    prev: r,
    next: t
  });
}
function kd(e) {
  const t = Ht();
  let n = !1;
  switch (t.state) {
    case "active":
      on({
        cursorFlags: 0,
        state: "inactive"
      }), t.hitRegions.length > 0 && (ia(e), n = !0, t.hitRegions.forEach((r) => {
        const o = Nt(r.group.id, !0);
        St(r.group, o, {
          isUserInteraction: !0
        });
      }));
  }
  return n;
}
function hc(e) {
  e.defaultPrevented || kd(e.currentTarget);
}
function dE(e, t, n) {
  let r, o = {
    x: 1 / 0,
    y: 1 / 0
  };
  for (const s of t) {
    const a = hd(n, s.rect);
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
function fE(e) {
  return e !== null && typeof e == "object" && "nodeType" in e && e.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
function hE(e, t) {
  if (e === t) throw new Error("Cannot compare node with itself");
  const n = {
    a: gc(e),
    b: gc(t)
  };
  let r;
  for (; n.a.at(-1) === n.b.at(-1); )
    r = n.a.pop(), n.b.pop();
  De(
    r,
    "Stacking order can only be calculated for elements with a common ancestor"
  );
  const o = {
    a: pc(mc(n.a)),
    b: pc(mc(n.b))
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
const mE = /\b(?:position|zIndex|opacity|transform|webkitTransform|mixBlendMode|filter|webkitFilter|isolation)\b/;
function pE(e) {
  const t = getComputedStyle(Sd(e) ?? e).display;
  return t === "flex" || t === "inline-flex";
}
function gE(e) {
  const t = getComputedStyle(e);
  return !!(t.position === "fixed" || t.zIndex !== "auto" && (t.position !== "static" || pE(e)) || +t.opacity < 1 || "transform" in t && t.transform !== "none" || "webkitTransform" in t && t.webkitTransform !== "none" || "mixBlendMode" in t && t.mixBlendMode !== "normal" || "filter" in t && t.filter !== "none" || "webkitFilter" in t && t.webkitFilter !== "none" || "isolation" in t && t.isolation === "isolate" || mE.test(t.willChange) || t.webkitOverflowScrolling === "touch");
}
function mc(e) {
  let t = e.length;
  for (; t--; ) {
    const n = e[t];
    if (De(n, "Missing node"), gE(n)) return n;
  }
  return null;
}
function pc(e) {
  return e && Number(getComputedStyle(e).zIndex) || 0;
}
function gc(e) {
  const t = [];
  for (; e; )
    t.push(e), e = Sd(e);
  return t;
}
function Sd(e) {
  const { parentNode: t } = e;
  return fE(t) ? t.host : t;
}
function yE(e, t) {
  return e.x < t.x + t.width && e.x + e.width > t.x && e.y < t.y + t.height && e.y + e.height > t.y;
}
function bE({
  groupElement: e,
  hitRegion: t,
  pointerEventTarget: n
}) {
  if (!fd(n) || n.contains(e) || e.contains(n))
    return !0;
  if (hE(n, e) > 0) {
    let r = n;
    for (; r; ) {
      if (r.contains(e))
        return !0;
      if (yE(r.getBoundingClientRect(), t))
        return !1;
      r = r.parentElement;
    }
  }
  return !0;
}
function la(e, t) {
  const n = [];
  return t.forEach((r, o) => {
    if (o.disabled)
      return;
    const s = md(o), a = dE(o.orientation, s, {
      x: e.clientX,
      y: e.clientY
    });
    a && a.distance.x <= 0 && a.distance.y <= 0 && bE({
      groupElement: o.element,
      hitRegion: a.hitRegion.rect,
      pointerEventTarget: e.target
    }) && n.push(a.hitRegion);
  }), n;
}
function wE(e, t) {
  if (e.length !== t.length)
    return !1;
  for (let n = 0; n < e.length; n++)
    if (e[n] != t[n])
      return !1;
  return !0;
}
function Ve(e, t, n = 0) {
  return Math.abs(Qe(e) - Qe(t)) <= n;
}
function ft(e, t) {
  return Ve(e, t) ? 0 : e > t ? 1 : -1;
}
function tn({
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
  return r = Math.min(i, r), r = Qe(r), r;
}
function Un({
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
        const y = e < 0 ? d : u, p = n[y];
        De(
          p,
          `Panel constraints not found for index ${y}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: v,
          minSize: w = 0
        } = p;
        if (v) {
          const g = i[y];
          if (De(
            g != null,
            `Previous layout not found for panel index ${y}`
          ), Ve(g, b)) {
            const k = w - g;
            ft(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      {
        const y = e < 0 ? u : d, p = n[y];
        De(
          p,
          `No panel constraints found for index ${y}`
        );
        const {
          collapsedSize: b = 0,
          collapsible: v,
          minSize: w = 0
        } = p;
        if (v) {
          const g = i[y];
          if (De(
            g != null,
            `Previous layout not found for panel index ${y}`
          ), Ve(g, w)) {
            const k = g - b;
            ft(k, Math.abs(e)) > 0 && (e = e < 0 ? 0 - k : k);
          }
        }
      }
      break;
    }
    default: {
      const y = e < 0 ? d : u, p = n[y];
      De(
        p,
        `Panel constraints not found for index ${y}`
      );
      const b = i[y], { collapsible: v, collapsedSize: w, minSize: g } = p;
      if (v && ft(b, g) < 0)
        if (e > 0) {
          const k = g - w, M = k / 2, T = b + e;
          ft(T, g) < 0 && (e = ft(e, M) <= 0 ? 0 : k);
        } else {
          const k = g - w, M = 100 - k / 2, T = b - e;
          ft(T, g) < 0 && (e = ft(100 + e, M) > 0 ? 0 : -k);
        }
      break;
    }
  }
  {
    const y = e < 0 ? 1 : -1;
    let p = e < 0 ? d : u, b = 0;
    for (; ; ) {
      const w = i[p];
      De(
        w != null,
        `Previous layout not found for panel index ${p}`
      );
      const g = tn({
        overrideDisabledPanels: a,
        panelConstraints: n[p],
        prevSize: w,
        size: 100
      }) - w;
      if (b += g, p += y, p < 0 || p >= n.length)
        break;
    }
    const v = Math.min(Math.abs(e), Math.abs(b));
    e = e < 0 ? 0 - v : v;
  }
  {
    let y = e < 0 ? u : d;
    for (; y >= 0 && y < n.length; ) {
      const p = Math.abs(e) - Math.abs(f), b = i[y];
      De(
        b != null,
        `Previous layout not found for panel index ${y}`
      );
      const v = b - p, w = tn({
        overrideDisabledPanels: a,
        panelConstraints: n[y],
        prevSize: b,
        size: v
      });
      if (!Ve(b, w) && (f += b - w, l[y] = w, f.toFixed(3).localeCompare(Math.abs(e).toFixed(3), void 0, {
        numeric: !0
      }) >= 0))
        break;
      e < 0 ? y-- : y++;
    }
  }
  if (wE(c, l))
    return o;
  {
    const y = e < 0 ? d : u, p = i[y];
    De(
      p != null,
      `Previous layout not found for panel index ${y}`
    );
    const b = p + f, v = tn({
      overrideDisabledPanels: a,
      panelConstraints: n[y],
      prevSize: p,
      size: b
    });
    if (l[y] = v, !Ve(v, b)) {
      let w = b - v, g = e < 0 ? d : u;
      for (; g >= 0 && g < n.length; ) {
        const k = l[g];
        De(
          k != null,
          `Previous layout not found for panel index ${g}`
        );
        const M = k + w, T = tn({
          overrideDisabledPanels: a,
          panelConstraints: n[g],
          prevSize: k,
          size: M
        });
        if (Ve(k, T) || (w -= T - k, l[g] = T), Ve(w, 0))
          break;
        e > 0 ? g-- : g++;
      }
    }
  }
  const m = Object.values(l).reduce(
    (y, p) => p + y,
    0
  );
  if (!Ve(m, 100, 0.1))
    return o;
  const S = Object.keys(o);
  return l.reduce((y, p, b) => (y[S[b]] = p, y), {});
}
function Ut(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (t[n] === void 0 || ft(e[n], t[n]) !== 0)
      return !1;
  return !0;
}
function jt({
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
    const u = tn({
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
      const l = c + s, u = tn({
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
function Td({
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
        separatorToPanels: S
      }
    ] of c)
      if (l.id === e)
        return {
          defaultLayoutDeferred: u,
          derivedPanelConstraints: d,
          group: l,
          groupSize: m,
          layout: f,
          separatorToPanels: S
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
    const f = s(), m = l.findIndex((p) => p.id === t), S = m === 0, y = m === l.length - 1;
    if (y && c < f && (S || l.slice(0, m).every((p, b) => {
      const v = d[b];
      return (v == null ? void 0 : v.collapsible) && Ve(v.collapsedSize, u[v.panelId]);
    }))) {
      const p = l.slice(0, m).reduce((b, v) => b + u[v.id], 0);
      return {
        ...u,
        [t]: Qe(100 - p)
      };
    }
    return Un({
      delta: y ? f - c : c - f,
      initialLayout: u,
      panelConstraints: d,
      pivotIndices: y ? [m - 1, m] : [m, m + 1],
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
      layout: S,
      separatorToPanels: y
    } = n(), p = a({
      nextSize: c,
      panels: f.panels,
      prevLayout: S,
      derivedPanelConstraints: d
    }), b = jt({
      layout: p,
      panelConstraints: d
    });
    Ut(S, b) || St(f, {
      defaultLayoutDeferred: u,
      derivedPanelConstraints: d,
      groupSize: m,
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
      const { group: l } = n(), { element: u } = o(), d = ln({ group: l }), f = Nn({
        groupSize: d,
        panelElement: u,
        styleProp: c
      }), m = Qe(f / d * 100);
      i(m);
    }
  };
}
function yc(e) {
  if (e.defaultPrevented)
    return;
  const t = Xt();
  la(e, t).forEach((n) => {
    if (n.separator && !n.separator.disableDoubleClick) {
      const r = n.panels.find(
        (o) => o.panelConstraints.defaultSize !== void 0
      );
      if (r) {
        const o = r.panelConstraints.defaultSize, s = Td({
          groupId: n.group.id,
          panelId: r.id
        });
        s && o !== void 0 && (s.resize(o), e.preventDefault());
      }
    }
  });
}
function Tr(e) {
  const t = Xt();
  for (const [n] of t)
    if (n.separators.some(
      (r) => r.element === e
    ))
      return n;
  throw Error("Could not find parent Group for separator element");
}
function Ed({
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
        group: s,
        groupSize: a,
        layout: i,
        separatorToPanels: c
      } = t(), l = jt({
        layout: n,
        panelConstraints: o
      });
      return r ? i : (Ut(i, l) || St(s, {
        defaultLayoutDeferred: r,
        derivedPanelConstraints: o,
        groupSize: a,
        layout: l,
        separatorToPanels: c
      }), l);
    }
  };
}
function Lt(e, t) {
  const n = Tr(e), r = Nt(n.id, !0), o = n.separators.find(
    (u) => u.element === e
  );
  De(o, "Matching separator not found");
  const s = r.separatorToPanels.get(o);
  De(s, "Matching panels not found");
  const a = s.map((u) => n.panels.indexOf(u)), i = Ed({ groupId: n.id }).getLayout(), c = Un({
    delta: t,
    initialLayout: i,
    panelConstraints: r.derivedPanelConstraints,
    pivotIndices: a,
    prevLayout: i,
    trigger: "keyboard"
  }), l = jt({
    layout: c,
    panelConstraints: r.derivedPanelConstraints
  });
  Ut(i, l) || St(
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
function bc(e) {
  if (e.defaultPrevented)
    return;
  const t = e.currentTarget, n = Tr(t);
  if (!n.disabled)
    switch (e.key) {
      case "ArrowDown": {
        e.preventDefault(), n.orientation === "vertical" && Lt(t, 5);
        break;
      }
      case "ArrowLeft": {
        e.preventDefault(), n.orientation === "horizontal" && Lt(t, -5);
        break;
      }
      case "ArrowRight": {
        e.preventDefault(), n.orientation === "horizontal" && Lt(t, 5);
        break;
      }
      case "ArrowUp": {
        e.preventDefault(), n.orientation === "vertical" && Lt(t, -5);
        break;
      }
      case "End": {
        e.preventDefault(), Lt(t, 100);
        break;
      }
      case "Enter": {
        e.preventDefault();
        const r = Tr(t), o = Nt(r.id, !0), { derivedPanelConstraints: s, layout: a, separatorToPanels: i } = o, c = r.separators.find(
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
          Lt(t, m - f);
        }
        break;
      }
      case "F6": {
        e.preventDefault();
        const r = Tr(t).separators.map(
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
        e.preventDefault(), Lt(t, -100);
        break;
      }
    }
}
function wc(e) {
  if (e.defaultPrevented || e.pointerType === "mouse" && e.button > 0)
    return;
  const t = Xt(), n = la(e, t), r = /* @__PURE__ */ new Map();
  let o = !1;
  n.forEach((s) => {
    s.separator && (o || (o = !0, s.separator.element.focus({
      // @ts-expect-error https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus#browser_compatibility
      focusVisible: !1,
      preventScroll: !0
    })));
    const a = t.get(s.group);
    a && r.set(s.group, a.layout);
  }), on({
    cursorFlags: 0,
    hitRegions: n,
    initialLayoutMap: r,
    pointerDownAtPoint: { x: e.clientX, y: e.clientY },
    state: "active"
  }), n.length && e.preventDefault();
}
function Md({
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
    const { group: u, groupSize: d } = l, { orientation: f, panels: m } = u, { disableCursor: S } = u.mutableState;
    let y = 0;
    s ? f === "horizontal" ? y = (t.clientX - s.x) / d * 100 : y = (t.clientY - s.y) / d * 100 : f === "horizontal" ? y = t.clientX < 0 ? -100 : 100 : y = t.clientY < 0 ? -100 : 100;
    const p = r.get(u), b = o.get(u);
    if (!p || !b)
      return;
    const {
      defaultLayoutDeferred: v,
      derivedPanelConstraints: w,
      groupSize: g,
      layout: k,
      separatorToPanels: M
    } = b;
    if (w && k && M) {
      const T = Un({
        delta: y,
        initialLayout: p,
        panelConstraints: w,
        pivotIndices: l.panels.map((N) => m.indexOf(N)),
        prevLayout: k,
        trigger: "mouse-or-touch"
      });
      if (Ut(T, k)) {
        if (y !== 0 && !S)
          switch (f) {
            case "horizontal": {
              i |= y < 0 ? gd : yd;
              break;
            }
            case "vertical": {
              i |= y < 0 ? bd : wd;
              break;
            }
          }
      } else
        St(l.group, {
          defaultLayoutDeferred: v,
          derivedPanelConstraints: w,
          groupSize: g,
          layout: T,
          separatorToPanels: M
        });
    }
  });
  let c = 0;
  t.movementX === 0 ? c |= a & cc : c |= i & cc, t.movementY === 0 ? c |= a & lc : c |= i & lc, iE(c), ia(e);
}
function vc(e) {
  const t = Xt(), n = Ht();
  switch (n.state) {
    case "active":
      Md({
        document: e.currentTarget,
        event: e,
        hitRegions: n.hitRegions,
        initialLayoutMap: n.initialLayoutMap,
        mountedGroups: t,
        prevCursorFlags: n.cursorFlags
      });
  }
}
function kc(e) {
  var r, o;
  if (e.defaultPrevented)
    return;
  const t = Ht(), n = Xt();
  switch (t.state) {
    case "active": {
      if (
        // Skip this check for "pointerleave" events, else Firefox triggers a false positive (see #514)
        e.buttons === 0
      ) {
        on({
          cursorFlags: 0,
          state: "inactive"
        }), t.hitRegions.forEach((s) => {
          const a = Nt(s.group.id, !0);
          St(s.group, a, {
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
      Md({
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
      const s = la(e, n);
      s.length === 0 ? t.state !== "inactive" && on({
        cursorFlags: 0,
        state: "inactive"
      }) : on({
        cursorFlags: 0,
        hitRegions: s,
        state: "hover"
      }), ia(e.currentTarget);
      break;
    }
  }
}
function Sc(e) {
  if (e.relatedTarget instanceof HTMLIFrameElement)
    switch (Ht().state) {
      case "hover":
        on({
          cursorFlags: 0,
          state: "inactive"
        });
    }
}
function Tc(e) {
  e.defaultPrevented || e.pointerType === "mouse" && e.button > 0 || kd(e.currentTarget) && e.preventDefault();
}
function Ec(e) {
  let t = 0, n = 0;
  const r = {};
  for (const s of e)
    if (s.defaultSize !== void 0) {
      t++;
      const a = Qe(s.defaultSize);
      n += a, r[s.panelId] = a;
    } else
      r[s.panelId] = void 0;
  const o = e.length - t;
  if (o !== 0) {
    const s = Qe((100 - n) / o);
    for (const a of e)
      a.defaultSize === void 0 && (r[a.panelId] = s);
  }
  return r;
}
function vE(e, t, n) {
  if (!n[0])
    return;
  const r = e.panels.find((c) => c.element === t);
  if (!r || !r.onResize)
    return;
  const o = ln({ group: e }), s = e.orientation === "horizontal" ? r.element.offsetWidth : r.element.offsetHeight, a = r.mutableValues.prevSize, i = {
    asPercentage: Qe(s / o * 100),
    inPixels: s
  };
  r.mutableValues.prevSize = i, r.onResize(i, r.id, a);
}
function kE(e, t) {
  if (Object.keys(e).length !== Object.keys(t).length)
    return !1;
  for (const n in e)
    if (e[n] !== t[n])
      return !1;
  return !0;
}
function SE({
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
        const m = f / 100 * n, S = Qe(
          m / t * 100
        );
        i.set(d.id, S), o += S;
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
      u[d] = Qe(
        f / s * l
      );
    }
  else {
    const d = Qe(
      l / c.length
    );
    for (const f of c)
      u[f] = d;
  }
  return u;
}
function TE(e, t) {
  const n = e.map((o) => o.id), r = Object.keys(t);
  if (n.length !== r.length)
    return !1;
  for (const o of n)
    if (!r.includes(o))
      return !1;
  return !0;
}
const Gt = /* @__PURE__ */ new Map();
function EE(e) {
  let t = !0;
  De(
    e.element.ownerDocument.defaultView,
    "Cannot register an unmounted Group"
  );
  const n = e.element.ownerDocument.defaultView.ResizeObserver, r = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set(), s = new n((S) => {
    for (const y of S) {
      const { borderBoxSize: p, target: b } = y;
      if (b === e.element) {
        if (t) {
          const v = ln({ group: e });
          if (v === 0)
            return;
          const w = Nt(e.id);
          if (!w)
            return;
          const g = ws(e), k = w.defaultLayoutDeferred ? Ec(g) : w.layout, M = SE({
            group: e,
            nextGroupSize: v,
            prevGroupSize: w.groupSize,
            prevLayout: k
          }), T = jt({
            layout: M,
            panelConstraints: g
          });
          if (!w.defaultLayoutDeferred && Ut(w.layout, T) && kE(
            w.derivedPanelConstraints,
            g
          ) && w.groupSize === v)
            return;
          St(e, {
            defaultLayoutDeferred: !1,
            derivedPanelConstraints: g,
            groupSize: v,
            layout: T,
            separatorToPanels: w.separatorToPanels
          });
        }
      } else
        vE(e, b, p);
    }
  });
  s.observe(e.element), e.panels.forEach((S) => {
    De(
      !r.has(S.id),
      `Panel ids must be unique; id "${S.id}" was used more than once`
    ), r.add(S.id), S.onResize && s.observe(S.element);
  });
  const a = ln({ group: e }), i = ws(e), c = e.panels.map(({ id: S }) => S).join(",");
  let l = e.mutableState.defaultLayout;
  l && (TE(e.panels, l) || (l = void 0));
  const u = e.mutableState.layouts[c] ?? l ?? Ec(i), d = jt({
    layout: u,
    panelConstraints: i
  }), f = e.element.ownerDocument;
  Gt.set(
    f,
    (Gt.get(f) ?? 0) + 1
  );
  const m = /* @__PURE__ */ new Map();
  return md(e).forEach((S) => {
    S.separator && m.set(S.separator, S.panels);
  }), St(e, {
    defaultLayoutDeferred: a === 0,
    derivedPanelConstraints: i,
    groupSize: a,
    layout: d,
    separatorToPanels: m
  }), e.separators.forEach((S) => {
    De(
      !o.has(S.id),
      `Separator ids must be unique; id "${S.id}" was used more than once`
    ), o.add(S.id), S.element.addEventListener("keydown", bc);
  }), Gt.get(f) === 1 && (f.addEventListener("contextmenu", hc, !0), f.addEventListener("dblclick", yc, !0), f.addEventListener("pointerdown", wc, !0), f.addEventListener("pointerleave", vc), f.addEventListener("pointermove", kc), f.addEventListener("pointerout", Sc), f.addEventListener("pointerup", Tc, !0)), function() {
    t = !1, Gt.set(
      f,
      Math.max(0, (Gt.get(f) ?? 0) - 1)
    ), uE(e), e.separators.forEach((S) => {
      S.element.removeEventListener("keydown", bc);
    }), Gt.get(f) || (f.removeEventListener(
      "contextmenu",
      hc,
      !0
    ), f.removeEventListener(
      "dblclick",
      yc,
      !0
    ), f.removeEventListener(
      "pointerdown",
      wc,
      !0
    ), f.removeEventListener("pointerleave", vc), f.removeEventListener("pointermove", kc), f.removeEventListener("pointerout", Sc), f.removeEventListener("pointerup", Tc, !0)), s.disconnect();
  };
}
function ME() {
  const [e, t] = A({}), n = L(() => t({}), []);
  return [e, n];
}
function ua(e) {
  const t = Vc();
  return `${e ?? t}`;
}
const Vt = typeof window < "u" ? Ie : O;
function $n(e) {
  const t = I(e);
  return Vt(() => {
    t.current = e;
  }, [e]), L(
    (...n) => {
      var r;
      return (r = t.current) == null ? void 0 : r.call(t, ...n);
    },
    [t]
  );
}
function da(...e) {
  return $n((t) => {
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
function fa(e) {
  const t = I({ ...e });
  return Vt(() => {
    for (const n in e)
      t.current[n] = e[n];
  }, [e]), t.current;
}
const xd = Wt(null);
function xE(e, t) {
  const n = I({
    getLayout: () => ({}),
    setLayout: cE
  });
  xs(t, () => n.current, []), Vt(() => {
    Object.assign(
      n.current,
      Ed({ groupId: e })
    );
  });
}
function Rd({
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
  const S = I({
    onLayoutChange: {},
    onLayoutChanged: {}
  }), y = $n((E) => {
    Ut(S.current.onLayoutChange, E) || (S.current.onLayoutChange = E, c == null || c(E));
  }), p = $n(
    (E, x) => {
      Ut(S.current.onLayoutChanged, E) || (S.current.onLayoutChanged = E, l == null || l(E, { isUserInteraction: x }));
    }
  ), b = ua(i), v = I(null), [w, g] = ME(), k = I({
    lastExpandedPanelSizes: {},
    layouts: {},
    panels: [],
    resizeTargetMinimumSize: d,
    separators: []
  }), M = da(v, s);
  xE(b, a);
  const T = $n(
    (E, x) => {
      const _ = Ht(), D = fc(E), C = Nt(E);
      if (C) {
        let H = !1;
        switch (_.state) {
          case "active": {
            H = _.hitRegions.some(
              (K) => K.group === D
            );
            break;
          }
        }
        return {
          flexGrow: C.layout[x] ?? 1,
          pointerEvents: H ? "none" : void 0
        };
      }
      if (n != null && n[x])
        return {
          flexGrow: n == null ? void 0 : n[x]
        };
    }
  ), N = fa({
    defaultLayout: n,
    disableCursor: r
  }), P = j(
    () => ({
      get disableCursor() {
        return !!N.disableCursor;
      },
      getPanelStyles: T,
      id: b,
      orientation: u,
      registerPanel: (E) => {
        const x = k.current;
        return x.panels = vs(u, [
          ...x.panels,
          E
        ]), g(), () => {
          x.panels = x.panels.filter(
            (_) => _ !== E
          ), g();
        };
      },
      registerSeparator: (E) => {
        const x = k.current;
        return x.separators = vs(u, [
          ...x.separators,
          E
        ]), g(), () => {
          x.separators = x.separators.filter(
            (_) => _ !== E
          ), g();
        };
      },
      updatePanelProps: (E, { disabled: x }) => {
        const _ = k.current.panels.find(
          (H) => H.id === E
        );
        _ && (_.panelConstraints.disabled = x);
        const D = fc(b), C = Nt(b);
        D && C && St(D, {
          ...C,
          derivedPanelConstraints: ws(D)
        });
      },
      updateSeparatorProps: (E, {
        disabled: x,
        disableDoubleClick: _
      }) => {
        const D = k.current.separators.find(
          (C) => C.id === E
        );
        D && (D.disabled = x, D.disableDoubleClick = _);
      }
    }),
    [T, b, g, u, N]
  ), R = I(null);
  return Vt(() => {
    const E = v.current;
    if (E === null)
      return;
    const x = k.current;
    let _;
    if (N.defaultLayout !== void 0 && Object.keys(N.defaultLayout).length === x.panels.length) {
      _ = {};
      for (const ee of x.panels) {
        const Z = N.defaultLayout[ee.id];
        Z !== void 0 && (_[ee.id] = Z);
      }
    }
    const D = {
      disabled: !!o,
      element: E,
      id: b,
      mutableState: {
        defaultLayout: _,
        disableCursor: !!N.disableCursor,
        expandedPanelSizes: k.current.lastExpandedPanelSizes,
        layouts: k.current.layouts
      },
      orientation: u,
      panels: x.panels,
      resizeTargetMinimumSize: x.resizeTargetMinimumSize,
      separators: x.separators
    };
    R.current = D;
    const C = EE(D), { defaultLayoutDeferred: H, derivedPanelConstraints: K, layout: Y } = Nt(D.id, !0);
    !H && K.length > 0 && (y(Y), p(Y, !1));
    const ne = ca(b, (ee) => {
      const { defaultLayoutDeferred: Z, derivedPanelConstraints: he, layout: pe } = ee.next;
      if (Z || he.length === 0)
        return;
      const ke = D.panels.map(({ id: ue }) => ue).join(",");
      D.mutableState.layouts[ke] = pe, he.forEach((ue) => {
        if (ue.collapsible) {
          const { layout: $e } = ee.prev ?? {};
          if ($e) {
            const oe = Ve(
              ue.collapsedSize,
              pe[ue.panelId]
            ), de = Ve(
              ue.collapsedSize,
              $e[ue.panelId]
            );
            oe && !de && (D.mutableState.expandedPanelSizes[ue.panelId] = $e[ue.panelId]);
          }
        }
      });
      const fe = Ht().state !== "active";
      y(pe), fe && p(pe, ee.isUserInteraction);
    });
    return () => {
      R.current = null, C(), ne();
    };
  }, [
    o,
    b,
    p,
    y,
    u,
    w,
    N
  ]), O(() => {
    const E = R.current;
    E && (E.mutableState.defaultLayout = n, E.mutableState.disableCursor = !!r);
  }), /* @__PURE__ */ h(xd.Provider, { value: P, children: /* @__PURE__ */ h(
    "div",
    {
      ...m,
      className: t,
      "data-group": !0,
      "data-testid": b,
      id: b,
      ref: M,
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
Rd.displayName = "Group";
function ha() {
  const e = kt(xd);
  return De(
    e,
    "Group Context not found; did you render a Panel or Separator outside of a Group?"
  ), e;
}
function RE(e, t) {
  const { id: n } = ha(), r = I({
    collapse: Po,
    expand: Po,
    getSize: () => ({
      asPercentage: 0,
      inPixels: 0
    }),
    isCollapsed: () => !1,
    resize: Po
  });
  xs(t, () => r.current, []), Vt(() => {
    Object.assign(
      r.current,
      Td({ groupId: n, panelId: e })
    );
  });
}
function ks({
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
  ...S
}) {
  const y = !!c, p = ua(c), b = fa({
    disabled: s
  }), v = I(null), w = da(v, a), {
    getPanelStyles: g,
    id: k,
    orientation: M,
    registerPanel: T,
    updatePanelProps: N
  } = ha(), P = d !== null, R = $n(
    (D, C, H) => {
      d == null || d(D, c, H);
    }
  );
  Vt(() => {
    const D = v.current;
    if (D !== null) {
      const C = {
        element: D,
        id: p,
        idIsStable: y,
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
          disabled: b.disabled,
          maxSize: l,
          minSize: u
        }
      };
      return T(C);
    }
  }, [
    i,
    n,
    r,
    o,
    P,
    p,
    y,
    l,
    u,
    R,
    T,
    b
  ]), O(() => {
    N(p, { disabled: s });
  }, [s, p, N]), RE(p, f);
  const E = () => {
    const D = g(k, p);
    if (D)
      return JSON.stringify(D);
  }, x = qt(
    (D) => ca(k, D),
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
      ...S,
      "data-disabled": s || void 0,
      "data-panel": !0,
      "data-testid": p,
      id: p,
      ref: w,
      style: {
        ...PE,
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
            touchAction: M === "horizontal" ? "pan-y" : "pan-x"
          },
          children: e
        }
      )
    }
  );
}
ks.displayName = "Panel";
const PE = {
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
function IE({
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
    s = jt({
      layout: Un({
        delta: l - a,
        initialLayout: e,
        panelConstraints: t,
        pivotIndices: u,
        prevLayout: e
      }),
      panelConstraints: t
    })[n], o = jt({
      layout: Un({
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
function Pd({
  children: e,
  className: t,
  disabled: n,
  disableDoubleClick: r,
  elementRef: o,
  id: s,
  style: a,
  ...i
}) {
  const c = ua(s), l = fa({
    disabled: n,
    disableDoubleClick: r
  }), [u, d] = A({}), [f, m] = A("inactive"), [S, y] = A(!1), p = I(null), b = da(p, o), {
    disableCursor: v,
    id: w,
    orientation: g,
    registerSeparator: k,
    updateSeparatorProps: M
  } = ha(), T = g === "horizontal" ? "vertical" : "horizontal";
  Vt(() => {
    const R = p.current;
    if (R !== null) {
      const E = {
        disabled: l.disabled,
        disableDoubleClick: l.disableDoubleClick,
        element: R,
        id: c
      }, x = k(E), _ = aE(
        (C) => {
          m(
            C.next.state !== "inactive" && C.next.hitRegions.some(
              (H) => H.separator === E
            ) ? C.next.state : "inactive"
          );
        }
      ), D = ca(
        w,
        (C) => {
          const { derivedPanelConstraints: H, layout: K, separatorToPanels: Y } = C.next, ne = Y.get(E);
          if (ne) {
            const ee = ne[0], Z = ne.indexOf(ee);
            d(
              IE({
                layout: K,
                panelConstraints: H,
                panelId: ee.id,
                panelIndex: Z
              })
            );
          }
        }
      );
      return () => {
        _(), D(), x();
      };
    }
  }, [w, c, k, l]), O(() => {
    M(c, { disabled: n, disableDoubleClick: r });
  }, [n, r, c, M]);
  let N;
  n && !v && (N = "not-allowed");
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
        S ? P = "focus" : P = f;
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
      "data-separator": P,
      "data-testid": c,
      id: c,
      onBlur: () => y(!1),
      onFocus: () => y(!0),
      ref: b,
      role: "separator",
      style: {
        flexBasis: "auto",
        cursor: N,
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
Pd.displayName = "Separator";
const ma = 30, pa = 65, jn = 50, NE = 100 - pa, AE = 100 - ma;
function _E(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(pa, Math.max(ma, t)) : jn;
}
function ga(e) {
  return 100 - e;
}
function Zt(e) {
  return `${e}%`;
}
const ya = "reader-document", Wn = "reader-assistant", Id = "retainpdf.reader.ai-split-layout.v1", LE = {
  [ya]: ga(jn),
  [Wn]: jn
};
function ba(e) {
  const t = _E(e == null ? void 0 : e[Wn]);
  return {
    [ya]: ga(t),
    [Wn]: t
  };
}
function $E() {
  try {
    const e = JSON.parse(localStorage.getItem(Id) || "null");
    return ba(e);
  } catch {
    return LE;
  }
}
function CE(e) {
  try {
    localStorage.setItem(Id, JSON.stringify(ba(e)));
  } catch {
  }
}
function Io(e, t) {
  const n = e == null ? void 0 : e.closest(".reader-react-root");
  if (!n) return;
  const r = ba(t);
  n.style.setProperty(
    "--reader-ai-split-width",
    `${r[Wn]}vw`
  );
}
function OE() {
  const e = I(null), [t] = A($E);
  Ie(() => {
    const o = e.current;
    return Io(o, t), () => {
      var s;
      (s = o == null ? void 0 : o.closest(".reader-react-root")) == null || s.style.removeProperty("--reader-ai-split-width");
    };
  }, [t]);
  const n = L((o) => {
    Io(e.current, o);
  }, []), r = L((o, s) => {
    Io(e.current, o), s.isUserInteraction && CE(o);
  }, []);
  return /* @__PURE__ */ $(
    Rd,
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
          ks,
          {
            id: ya,
            defaultSize: Zt(ga(jn)),
            minSize: Zt(NE),
            maxSize: Zt(AE)
          }
        ),
        /* @__PURE__ */ h(
          Pd,
          {
            id: "reader-ai-split-separator",
            className: "reader-ai-split-separator",
            "aria-label": "调整文档与 AI 问答宽度",
            children: /* @__PURE__ */ h("span", { "aria-hidden": "true" })
          }
        ),
        /* @__PURE__ */ h(
          ks,
          {
            id: Wn,
            defaultSize: Zt(jn),
            minSize: Zt(ma),
            maxSize: Zt(pa)
          }
        )
      ]
    }
  );
}
function DE({
  regionsFailed: e = !1,
  metadataFailed: t = !1,
  onRetry: n
}) {
  const [r, o] = A(!1);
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
    n ? /* @__PURE__ */ h(G, { className: "reader-error-notice-retry", "data-reader-retry": "optional", onClick: n, children: "重试" }) : null,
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
function BE({
  loading: e,
  failed: t,
  text: n,
  percent: r,
  regionsError: o = !1,
  metadataError: s = !1,
  onRetry: a
}) {
  return !e && !t ? /* @__PURE__ */ h(DE, { regionsFailed: o, metadataFailed: s, onRetry: a }) : /* @__PURE__ */ $(Ne, { children: [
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
      a ? /* @__PURE__ */ h(G, { className: "reader-react-error-retry", "data-reader-retry": "boot", onClick: a, children: "重试" }) : null
    ] }) : null
  ] });
}
function FE(e) {
  if (!(e instanceof HTMLElement)) return !1;
  const t = e.tagName;
  return t === "INPUT" || t === "TEXTAREA" || t === "SELECT" || e.isContentEditable ? !0 : !!e.closest("input, textarea, select, [contenteditable='true']");
}
function zE(e) {
  return e.split(/ · | \/ /).map((t) => ({ text: t, key: /^[^\u4e00-\u9fff]+$/.test(t) || /^[A-Z][a-z]+ ?\+/.test(t) }));
}
function HE() {
  const [e, t] = A(!1), n = Vc(), r = I(null), o = er(), s = j(() => [...ng, ...zb(o)], [o]);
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
      if (i.defaultPrevented || i.metaKey || i.ctrlKey || i.altKey || FE(i.target)) return;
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
        children: /* @__PURE__ */ h(ul, { ...Te, "aria-hidden": !0 })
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
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-keys", children: zE(i.keys).map(({ text: c, key: l }) => l ? /* @__PURE__ */ h("kbd", { children: c }, c) : /* @__PURE__ */ h("em", { children: c }, c)) }),
              /* @__PURE__ */ h("span", { className: "reader-react-shortcuts-desc", children: i.desc })
            ] }, `${a.title}-${i.keys}`)) })
          ] }, a.title)) }),
          /* @__PURE__ */ h("p", { className: "reader-react-shortcuts-foot", children: "在输入框内不会触发快捷键" })
        ]
      }
    ) : null
  ] });
}
const UE = ["source", "sideBySide", "translated"], jE = { source: "", translated: "", sideBySide: "" };
function WE(e) {
  if (e.sourceOnly || !e.jobId) {
    const t = Er(e.sourceUrl), n = Er(e.translatedUrl);
    return {
      source: t,
      translated: n,
      // sideBySide requires dedicated artifact; no fallback to source url
      sideBySide: ""
    };
  }
  return ph({
    jobId: e.jobId,
    jobPayload: e.jobPayload,
    manifestPayload: e.manifestPayload
  });
}
function qE(e) {
  const [t, n] = A(() => /* @__PURE__ */ new Set()), r = j(
    () => e ? WE(e) : jE,
    [e]
  ), o = j(
    () => UE.filter((a) => !(e != null && e.sourceOnly && a !== "source")),
    [e == null ? void 0 : e.sourceOnly]
  ), s = L(async (a) => {
    if (!e) return;
    const i = Er(r[a]);
    if (!(!i || t.has(a)))
      try {
        const c = e.jobId ? mh(a, {
          jobId: e.jobId,
          jobPayload: e.jobPayload,
          manifestPayload: e.manifestPayload
        }) : `${e.sourceOnly ? "document" : "reader"}-${a}.pdf`;
        await gh(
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
        yh(l), n((u) => {
          const d = new Set(u);
          return d.delete(a), d;
        });
      }
  }, [r, t, e]);
  return { urls: r, downloadItems: o, busyActions: t, handleDownload: s };
}
const KE = {
  source: Zc,
  sideBySide: Qc,
  translated: el
}, XE = {
  source: "原文",
  sideBySide: "对照",
  translated: "译文"
};
function VE(e) {
  const t = tt(), n = e.download ?? (t == null ? void 0 : t.download), { urls: r, downloadItems: o, busyActions: s, handleDownload: a } = qE(n);
  return /* @__PURE__ */ h("div", { className: "reader-download-actions", role: "group", "aria-label": "下载 PDF", children: o.map((i) => {
    const c = mf[i], l = Er(r[i]), u = s.has(i), d = !!l && !u, f = d ? "" : pf(i, r), m = KE[i];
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
              XE[i],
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
const YE = "retainpdf:reader:bookmarks:v1:", JE = 200;
function wa() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function Nd(e) {
  const t = `${e || ""}`.trim();
  return t ? `${YE}${t}` : "";
}
function GE(e) {
  if (!e || typeof e != "object") return null;
  const t = e, n = Math.floor(Number(t.page));
  return !Number.isFinite(n) || n < 1 ? null : { page: n, label: `${t.label || ""}`.trim().slice(0, 120), createdAt: `${t.createdAt || ""}` };
}
function Cn(e, t = wa()) {
  const n = Nd(e);
  if (!n || !t) return [];
  try {
    const r = JSON.parse(t.getItem(n) || "[]"), o = /* @__PURE__ */ new Map();
    for (const s of Array.isArray(r) ? r : []) {
      const a = GE(s);
      a && !o.has(a.page) && o.set(a.page, a);
    }
    return [...o.values()].sort((s, a) => s.page - a.page);
  } catch {
    return [];
  }
}
const Ss = /* @__PURE__ */ new Set();
function ZE(e, t) {
  const n = (r) => {
    r === e && t();
  };
  return Ss.add(n), () => {
    Ss.delete(n);
  };
}
function Ts(e, t, n) {
  const r = Nd(e), o = [...t].sort((s, a) => s.page - a.page).slice(0, JE);
  if (r && n)
    try {
      n.setItem(r, JSON.stringify(o));
    } catch {
    }
  for (const s of [...Ss]) s(e);
  return o;
}
function QE(e, t, n = "", { storage: r = wa(), now: o = () => (/* @__PURE__ */ new Date()).toISOString() } = {}) {
  const s = Cn(e, r), a = Math.floor(Number(t));
  return !Number.isFinite(a) || a < 1 ? s : s.some((i) => i.page === a) ? Ts(e, s.filter((i) => i.page !== a), r) : Ts(e, [...s, { page: a, label: `${n || ""}`.trim().slice(0, 120), createdAt: o() }], r);
}
function eM(e, t, n = wa()) {
  return Ts(e, Cn(e, n).filter((r) => r.page !== t), n);
}
function Ad(e, t) {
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
  const [n, r] = A(() => Cn(e));
  O(() => (r(Cn(e)), ZE(e, () => r(Cn(e)))), [e]);
  const o = L((a) => {
    r(QE(e, a, Ad(t, a)));
  }, [e, t]), s = L((a) => r(eM(e, a)), [e]);
  return { bookmarks: n, toggle: o, remove: s };
}
function tM({ filled: e }) {
  return e ? /* @__PURE__ */ h(Xf, { ...Te, "aria-hidden": !0 }) : /* @__PURE__ */ h(Vf, { ...Te, "aria-hidden": !0 });
}
function nM({ scope: e, currentPage: t, pageTo: n = t, numPages: r, regions: o }) {
  const { bookmarks: s, toggle: a } = ro(e, o);
  if (!e || r <= 0) return null;
  const i = Math.min(Math.max(t, 1), r), c = s.find((d) => d.page >= i && d.page <= Math.max(i, n)), l = !!c, u = (c == null ? void 0 : c.page) ?? i;
  return /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-bookmarks", "aria-label": "书签", children: /* @__PURE__ */ h(
    Ct,
    {
      className: `reader-react-hud-btn reader-bookmark-mark${l ? " is-marked" : ""}`,
      "aria-pressed": l,
      "aria-label": l ? `取消第 ${u} 页的书签` : `给第 ${u} 页加书签`,
      title: l ? "取消这一页的书签（书签都在左栏「书签」里）" : "给这一页加书签（书签都在左栏「书签」里）",
      onClick: () => a(u),
      children: /* @__PURE__ */ h(tM, { filled: l })
    }
  ) });
}
const Mc = ["ask"];
function rM(e) {
  const t = (n) => {
    const r = Mc.indexOf(n.id);
    return r < 0 ? Mc.length : r;
  };
  return [...e].sort((n, r) => t(n) - t(r));
}
const qn = Wt(null), oM = ["ink", "ask"];
function sn({
  place: e,
  active: t = null,
  extensions: n = no,
  without: r,
  only: o,
  off: s
}) {
  const a = e === "side" ? rM(n) : n, [i, c] = A(null), l = er(), u = kt(qn), d = e === "compare" || u == null ? void 0 : u.part, f = (v) => !d || !!o || oM.includes(v) === (d === "bar"), m = (v) => {
    var w;
    return (((w = l.find((g) => g.id === v)) == null ? void 0 : w.contribution.toolbarItems) ?? []).filter((g) => (g.place ?? "side") === e && !(r != null && r.includes(g.key)) && (!o || o.includes(g.key)) && f(g.key));
  }, S = () => c(null), y = (() => {
    if (!i) return null;
    for (const { id: v } of a)
      for (const w of m(v)) {
        if (`${v}:${w.key}:popup` === i && w.popup) return w.popup(S);
        if (`${v}:${w.key}:dropdown` === i && w.dropdown) return w.dropdown(S);
      }
    return null;
  })(), p = I(null);
  O(() => {
    if (!i) return;
    const v = (g) => {
      var k;
      (k = p.current) != null && k.contains(g.target) || S();
    }, w = (g) => {
      g.key === "Escape" && S();
    };
    return document.addEventListener("pointerdown", v, !0), document.addEventListener("keydown", w), () => {
      document.removeEventListener("pointerdown", v, !0), document.removeEventListener("keydown", w);
    };
  }, [i]);
  const b = a.map((v) => {
    const w = m(v.id), g = e === "side" && !o && d !== "bar" ? sa([v]) : [];
    return !w.length && !g.length ? null : /* @__PURE__ */ $(Dr, { children: [
      w.map((k) => {
        var N;
        const M = `${v.id}:${k.key}`, T = k.Icon;
        return /* @__PURE__ */ $("span", { className: "reader-bar-tool-group", "data-has-dropdown": k.dropdown ? "true" : void 0, children: [
          /* @__PURE__ */ h(
            Ct,
            {
              name: d === "more" ? k.label : void 0,
              note: (N = s == null ? void 0 : s[k.key]) == null ? void 0 : N.split("：").pop(),
              className: e === "compare" ? "reader-bar-tool reader-bar-tool-compare" : "reader-bar-tool",
              "aria-label": k.label,
              title: (s == null ? void 0 : s[k.key]) ?? (k.title || k.label),
              disabled: !!(s != null && s[k.key]),
              "aria-pressed": !!k.pressed || i === `${M}:popup`,
              "aria-expanded": k.popup ? i === `${M}:popup` : void 0,
              "data-bar-tool": k.key,
              onClick: () => {
                var P, R;
                if (k.popup) {
                  c((E) => E === `${M}:popup` ? null : `${M}:popup`);
                  return;
                }
                (P = k.onClick) == null || P.call(k), S(), (R = u == null ? void 0 : u.close) == null || R.call(u);
              },
              children: e === "compare" ? /* @__PURE__ */ h(Fo, { ...xr, "aria-hidden": !0 }) : k.mark ?? /* @__PURE__ */ h(T, { ...Te, "aria-hidden": !0 })
            }
          ),
          k.dropdown ? /* @__PURE__ */ h(
            G,
            {
              className: "reader-bar-tool-caret",
              "aria-label": `${k.label}：选项`,
              title: `${k.label}的选项`,
              "aria-expanded": i === `${M}:dropdown`,
              "data-bar-tool-caret": k.key,
              onClick: () => c((P) => P === `${M}:dropdown` ? null : `${M}:dropdown`),
              children: /* @__PURE__ */ h(Fo, { ...xr, "aria-hidden": !0 })
            }
          ) : null
        ] }, M);
      }),
      g.length ? /* @__PURE__ */ h(YT, { active: t, tabs: g, named: d === "more" }) : null
    ] }, v.id);
  }).filter(Boolean);
  return b.length ? /* @__PURE__ */ $("div", { className: `reader-bar-tools is-${e}`, ref: p, role: "group", "aria-label": o ? "提问" : e === "side" ? "面板" : e === "compare" ? "对比版本" : "书页工具", children: [
    b,
    y ? /* @__PURE__ */ h("div", { className: "reader-bar-tools-popup", children: y }) : null
  ] }) : null;
}
function sM(e, t) {
  return e.available ? t ? e.on ? "双页：书摊开看两页（S 换成一页）" : "双页：把书摊开看两页（S）" : e.on ? e.fits ? "双页：开着（S 关）" : "双页：开着，阅读区太窄，先照单页排（S 关）" : "双页：一行放两页（S）" : "双页：对照已经是两栏，切到原文或译文再用";
}
function xc({ close: e, ...t }) {
  var a, i;
  const n = tt(), r = (a = t.book) != null && a.on ? t.book : null;
  if (!(n != null && n.toggleDocDark) && !t.spread && !t.book) return null;
  const o = t.spread && !t.spread.available ? "对照已经是两栏" : (i = t.spread) != null && i.on && !t.spread.fits && !r ? "这里太窄，先照单页排" : void 0, s = (c) => () => {
    c(), e == null || e();
  };
  return /* @__PURE__ */ $("div", { className: "reader-react-hud-group", "aria-label": "显示", children: [
    t.spread ? /* @__PURE__ */ h(
      Ct,
      {
        name: e ? "双页" : void 0,
        note: o,
        className: "reader-react-hud-btn reader-react-hud-spread",
        "aria-pressed": t.spread.on && t.spread.available ? "true" : "false",
        "aria-label": "双页",
        title: sM(t.spread, !!r),
        disabled: !t.spread.available,
        onClick: s(t.spread.onToggle),
        children: /* @__PURE__ */ h(Yf, { ...Te, "aria-hidden": !0 })
      }
    ) : null,
    t.book ? /* @__PURE__ */ h(
      Ct,
      {
        name: e ? "书本" : void 0,
        note: t.book.available ? void 0 : "对照已经是两栏",
        className: "reader-react-hud-btn reader-react-hud-book",
        "aria-pressed": r ? "true" : "false",
        "aria-label": "书本",
        title: t.book.available ? r ? "书本：开着，再点一下换回上下滚" : "书本：桌上的一本书，抓着页边翻" : "书本：对照已经是两栏，切到原文或译文再用",
        disabled: !t.book.available,
        onClick: s(t.book.onToggle),
        children: /* @__PURE__ */ h(Jf, { ...Te, "aria-hidden": !0 })
      }
    ) : null,
    n != null && n.toggleDocDark ? /* @__PURE__ */ h(
      Ct,
      {
        name: e ? "深色文档" : void 0,
        note: r ? "书本里还不能用" : void 0,
        className: "reader-react-hud-btn reader-react-hud-doc-dark",
        "aria-pressed": n.docDark ? "true" : "false",
        "aria-label": n.docDark ? "深色文档：开（书页黑底白字），点一下换回白底" : "深色文档：关，点一下书页换成黑底白字",
        title: r ? "深色文档：书本里还不能用" : n.docDark ? "换回白底黑字（D）" : "深色文档：书页黑底白字（D）",
        disabled: !!r,
        onClick: s(n.toggleDocDark),
        children: /* @__PURE__ */ h(Gf, { ...Te, "aria-hidden": !0 })
      }
    ) : null
  ] });
}
function aM({ mode: e = "compare", ...t }) {
  var d;
  const n = tt(), r = t.userZoom ?? (n == null ? void 0 : n.userZoom) ?? At, o = t.onZoomChange ?? (n == null ? void 0 : n.onZoomChange) ?? (() => {
  }), s = (d = t.book) != null && d.on ? t.book : null, a = s ? Math.round(s.zoom * 100) : Am(r), i = s ? !s.shut && s.zoom > 0.86 : r > xl + 1e-3, c = s ? !s.shut && s.zoom < 3.99 : r < qr - 1e-3, l = e === "compare" || ((n == null ? void 0 : n.spread) ?? "off") !== "off", u = s ? "恢复刚好放得下" : l ? "恢复默认大小（左右各占一半）" : "恢复默认大小";
  return /* @__PURE__ */ $("div", { className: "reader-react-hud-group", "aria-label": "缩放", children: [
    /* @__PURE__ */ h(
      G,
      {
        className: "reader-react-hud-btn",
        "aria-label": "缩小",
        disabled: !i,
        onClick: () => s ? s.onZoom(-1) : o(Nr(r, -1)),
        children: /* @__PURE__ */ h(il, { ...Te, "aria-hidden": !0 })
      }
    ),
    /* @__PURE__ */ $(
      G,
      {
        className: "reader-react-hud-btn reader-react-hud-zoom-label",
        "aria-label": `${a}%，点击${u}`,
        title: u,
        onClick: () => {
          var f;
          return s ? s.onZoomReset() : (f = n == null ? void 0 : n.resetZoom) == null ? void 0 : f.call(n);
        },
        children: [
          a,
          "%"
        ]
      }
    ),
    /* @__PURE__ */ h(
      G,
      {
        className: "reader-react-hud-btn",
        "aria-label": "放大",
        disabled: !c,
        onClick: () => s ? s.onZoom(1) : o(Nr(r, 1)),
        children: /* @__PURE__ */ h(cl, { ...Te, "aria-hidden": !0 })
      }
    )
  ] });
}
function iM({ currentPage: e, pageTo: t = e, numPages: n, onGoToPage: r }) {
  const [o, s] = A(!1), [a, i] = A(`${e}`);
  O(() => {
    o || i(`${Math.min(Math.max(e, 1), Math.max(n, 1))}`);
  }, [e, n, o]);
  const c = () => {
    if (s(!1), !r || n <= 0)
      return;
    const l = Number(`${a}`.trim());
    r(Bl(l, n));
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
          Gn,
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
    G,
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
const cM = 14;
function lM(e, t, n) {
  return t + 2 * (Math.max(e, n) + cM);
}
function uM(e, t, n) {
  if (e < 2 && (t[e] ?? 0) > n) return e + 1;
  for (let r = 0; r < e; r += 1) {
    const o = t[r];
    if (o !== void 0 && o <= n) return r;
  }
  return e;
}
function dM(e, t) {
  const [n, r] = A(0), o = I([]);
  Ie(() => {
    o.current = [], r(0);
  }, [t]);
  const s = () => {
    const i = e.current;
    if (!i) return;
    const c = (l) => {
      var u;
      return ((u = i.querySelector(`:scope > .reader-bottombar-${l}`)) == null ? void 0 : u.offsetWidth) ?? 0;
    };
    o.current[n] = lM(c("start"), c("center"), c("end")), r(uM(n, o.current, i.clientWidth));
  }, a = I(s);
  return a.current = s, Ie(() => {
    a.current();
  }), Ie(() => {
    const i = e.current;
    if (!i || typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => a.current());
    for (const l of [i, ...i.children]) c.observe(l);
    return () => c.disconnect();
  }, [e]), n;
}
const fM = 72, hM = 2e3, mM = 24, Rc = 0.08;
function pM(e, t) {
  const n = t.map(({ left: r, right: o }) => ({ left: r + (o - r) * Rc, right: o - (o - r) * Rc }));
  return ["start", "end"].filter((r) => {
    const o = e[r];
    return o !== null && n.some((s) => o.left < s.right && o.right > s.left);
  });
}
function gM(e) {
  return e >= mM ? !1 : e <= -40 ? !0 : null;
}
function yM(e, t) {
  const n = (s) => {
    const a = s == null ? void 0 : s.getBoundingClientRect();
    return a && a.width > 0 ? { left: a.left, right: a.right } : null;
  }, r = e.getBoundingClientRect().top, o = [...t.querySelectorAll(Zn())].map((s) => s.getBoundingClientRect()).filter((s) => s.width > 0 && s.top < r + e.offsetHeight && s.bottom > r - t.clientHeight);
  return pM({ start: n(e.firstElementChild), end: n(e.lastElementChild) }, o);
}
function bM(e) {
  const [t, n] = A(!0), [r, o] = A(""), s = I({ near: !1, keyboard: !1, since: 0 });
  return O(() => {
    const a = e.current, i = a == null ? void 0 : a.parentElement;
    if (!a || !i) return;
    const c = s.current;
    c.since = performance.now();
    let l = i.getBoundingClientRect().bottom;
    const u = () => {
      l = i.getBoundingClientRect().bottom;
    };
    let d = null, f = 0, m = !0;
    const S = (g) => {
      m = g, n(g);
    }, y = (g) => {
      const k = g.target;
      if (!(k instanceof HTMLElement) || !k.classList.contains(Cs)) return;
      const M = { top: k.scrollTop, height: k.scrollHeight }, T = d;
      if (d = M, !T || T.height !== M.height) return;
      const N = M.top - T.top;
      f = Math.sign(N) === Math.sign(f) ? f + N : N;
      const P = gM(f);
      P !== null && (P ? S(!0) : !c.near && !c.keyboard && performance.now() - c.since >= hM && (m && o(yM(a, i).join(" ")), S(!1)));
    }, p = (g) => {
      g.pointerType !== "touch" && (c.near = l - g.clientY < fM, c.near && S(!0));
    }, b = () => {
      c.near = !1;
    }, v = (g) => {
      c.keyboard = g.target instanceof Element && g.target.matches(":focus-visible"), c.keyboard && S(!0);
    }, w = () => {
      c.keyboard = !1;
    };
    return a.addEventListener("focusin", v), a.addEventListener("focusout", w), a.addEventListener("pointerdown", w), i.addEventListener("scroll", y, { capture: !0, passive: !0 }), i.addEventListener("pointerenter", u), i.addEventListener("pointermove", p, { passive: !0 }), i.addEventListener("pointerleave", b), window.addEventListener("resize", u), () => {
      a.removeEventListener("focusin", v), a.removeEventListener("focusout", w), a.removeEventListener("pointerdown", w), i.removeEventListener("scroll", y, { capture: !0 }), i.removeEventListener("pointerenter", u), i.removeEventListener("pointermove", p), i.removeEventListener("pointerleave", b), window.removeEventListener("resize", u);
    };
  }, [e]), { shown: t, covering: r };
}
function wM(e) {
  var y;
  const t = tt(), n = mn(), { mode: r = "compare", modeControls: o } = e, s = e.currentPage ?? (n == null ? void 0 : n.currentPage) ?? 1, a = e.numPages ?? (n == null ? void 0 : n.numPages) ?? 0, i = e.onGoToPage ?? (t == null ? void 0 : t.goToPage), c = (y = e.book) != null && y.on ? e.book : null, l = I(null), u = I(null), d = dM(l, c ? "book" : "pages"), { shown: f, covering: m } = bM(l), S = /* @__PURE__ */ h(aM, { mode: r, userZoom: e.userZoom, onZoomChange: e.onZoomChange, book: e.book });
  return /* @__PURE__ */ $("footer", { className: "reader-bottombar", ref: l, "data-reader-hud": "true", "data-fit": d, "data-reader-book-open": c ? "true" : void 0, "data-revealed": f || c ? "true" : "false", children: [
    /* @__PURE__ */ $("div", { className: "reader-bottombar-start", "data-fades": m.includes("start") || void 0, children: [
      e.startSlot,
      e.bookmarkScope ? /* @__PURE__ */ h(
        nM,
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
        c ? /* @__PURE__ */ h(G, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往前翻", title: s <= 1 ? "合上书（←）" : "往前翻（←）", disabled: c.shut, onClick: () => c.onTurn(-1), children: /* @__PURE__ */ h(Ns, { ...Te, "aria-hidden": !0 }) }) : null,
        /* @__PURE__ */ h(iM, { currentPage: s, pageTo: c == null ? void 0 : c.pageTo, numPages: a, onGoToPage: i }),
        c ? /* @__PURE__ */ h(G, { className: "reader-react-hud-btn reader-react-hud-turn", "aria-label": "往后翻", title: c.shut ? "翻开（→）" : "往后翻（→）", disabled: !c.shut && c.pageTo >= a, onClick: () => c.onTurn(1), children: /* @__PURE__ */ h(al, { ...Te, "aria-hidden": !0 }) }) : null
      ] }),
      c == null ? void 0 : c.tray,
      e.searchSlot ? /* @__PURE__ */ h("div", { className: "reader-react-hud-group", "aria-label": "搜索", children: e.searchSlot }) : null,
      d < 1 ? /* @__PURE__ */ h(xc, { spread: e.spread, book: e.book }) : null,
      d < 2 ? S : null
    ] }),
    /* @__PURE__ */ $("div", { className: "reader-bottombar-end", "data-fades": m.includes("end") || void 0, children: [
      d ? /* @__PURE__ */ h(qn.Provider, { value: { part: "bar" }, children: e.toolsSlot }) : e.toolsSlot,
      d ? /* @__PURE__ */ h(_b, { children: (p) => /* @__PURE__ */ $(Ne, { children: [
        d > 1 ? S : null,
        /* @__PURE__ */ h(xc, { spread: e.spread, book: e.book, close: p }),
        /* @__PURE__ */ h(qn.Provider, { value: { part: "more", close: p }, children: e.toolsSlot }),
        /* @__PURE__ */ h(Ct, { name: "快捷键", className: "reader-react-hud-btn", onClick: () => {
          var b, v;
          p(), (v = (b = u.current) == null ? void 0 : b.querySelector("button")) == null || v.click();
        }, children: /* @__PURE__ */ h(ul, { ...Te, "aria-hidden": !0 }) })
      ] }) }) : null,
      /* @__PURE__ */ h("div", { className: "reader-react-hud-group reader-react-hud-help", "aria-label": "帮助", ref: u, children: /* @__PURE__ */ h(HE, {}) })
    ] })
  ] });
}
function Pc(e) {
  var t, n;
  return Al(e == null ? void 0 : e.assistantPanel) ? e.assistantPanel : ((t = e == null ? void 0 : e.splitLayout) == null ? void 0 : t.left) === "markdown" || ((n = e == null ? void 0 : e.splitLayout) == null ? void 0 : n.right) === "markdown" ? "markdown" : null;
}
function vM(e) {
  const [t, n] = A(() => ({
    scope: e,
    panel: Pc(Ze(e))
  }));
  O(() => {
    n((o) => o.scope === e ? o : {
      scope: e,
      panel: Pc(Ze(e))
    });
  }, [e]), O(() => {
    t.scope === e && Pt(t.scope, {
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
const Es = "download-toast";
function kM({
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
function SM(e = {}) {
  const {
    visible: t = !1,
    title: n = "下载中",
    status: r = "正在准备...",
    meta: o = "等待响应...",
    percent: s = NaN,
    tone: a = "progress"
  } = e;
  if (!t) {
    Bo.dismiss(Es);
    return;
  }
  Bo.custom(
    () => /* @__PURE__ */ h(kM, { title: n, status: r, meta: o, percent: s, tone: a }),
    { id: Es, duration: 1 / 0 }
  );
}
function TM() {
  const e = L((t) => {
    t && (t.setState = SM, t.hide = () => Bo.dismiss(Es));
  }, []);
  return /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ h(Rf, { position: "bottom-right" }),
    /* @__PURE__ */ h("download-toast", { style: { display: "none" }, "aria-hidden": "true", ref: e })
  ] });
}
const Ic = { itemId: null, origin: null };
function EM() {
  let e = Ic;
  const t = /* @__PURE__ */ new Set();
  return {
    get: () => e,
    set(n, r) {
      if (!(e.itemId === n && (n === null || e.origin === r))) {
        e = n === null ? Ic : { itemId: n, origin: r };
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
const Nc = { search: "搜索", bookmarks: "书签", visited: "去过", issues: "待改" }, MM = [];
function xM({
  open: e,
  onToggle: t,
  issueCount: n = 0,
  children: r
}) {
  const o = `在全文搜索，书签${n ? `、待改 ${n} 处` : ""}（⌘F）`;
  return /* @__PURE__ */ $("div", { className: "reader-finder-toggles", children: [
    /* @__PURE__ */ $(G, { className: "reader-finder-toggle", "aria-label": "左栏：搜索、书签、待改", "aria-pressed": !!e, title: o, onClick: t, children: [
      /* @__PURE__ */ h(sl, { ...Te, "aria-hidden": !0 }),
      n ? /* @__PURE__ */ h("span", { className: "reader-finder-toggle-count", "aria-label": `待改 ${n} 处`, children: n }) : null
    ] }),
    r
  ] });
}
function RM({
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
  var N;
  const m = ((N = tt()) == null ? void 0 : N.regions) ?? MM, S = j(() => Ig(m, a), [m, a]), [y, p] = A(-1);
  O(() => p(-1), [a]);
  const b = I(null), v = I(null), w = I(n);
  w.current = n, O(() => {
    if (c) return;
    const P = (E) => {
      var _, D;
      const x = E.target;
      !x || (_ = v.current) != null && _.contains(x) || (D = x.closest) != null && D.call(x, ".reader-finder-toggles, [data-finder-toggle]") || w.current();
    }, R = (E) => {
      E.key === "Escape" && w.current();
    };
    return document.addEventListener("pointerdown", P, !0), document.addEventListener("keydown", R), () => {
      document.removeEventListener("pointerdown", P, !0), document.removeEventListener("keydown", R);
    };
  }, [c]);
  const g = I(null);
  O(() => {
    var P;
    e === "search" && ((P = b.current) == null || P.focus());
  }, [e, i]), O(() => {
    var P, R, E;
    e === "search" && y >= 0 && ((E = (R = (P = g.current) == null ? void 0 : P.querySelector('[aria-current="true"]')) == null ? void 0 : R.scrollIntoView) == null || E.call(R, { block: "nearest" }));
  }, [e, y]);
  const k = (P) => {
    const R = S[P];
    R && (p(P), r(R.itemId));
  }, M = ["search", ...l ? ["bookmarks"] : [], ...u ? ["visited"] : [], ...d ? ["issues"] : []], T = M.includes(e) ? e : "search";
  return /* @__PURE__ */ $("aside", { ref: v, className: "reader-finder", "data-finder-tab": T, "data-pinned": c ? "true" : void 0, "aria-label": `左栏：${Nc[T]}`, children: [
    /* @__PURE__ */ $("header", { className: "reader-finder-head", children: [
      /* @__PURE__ */ h("div", { className: "reader-finder-tabs", role: "tablist", children: M.map((P) => /* @__PURE__ */ $(G, { className: "reader-finder-tab", role: "tab", "aria-selected": T === P, onClick: () => t(P), children: [
        Nc[P],
        P === "issues" && f ? /* @__PURE__ */ h("span", { className: "reader-finder-tab-count", children: f }) : null
      ] }, P)) }),
      /* @__PURE__ */ h(G, { className: "reader-finder-close", "aria-label": "收起", title: "收起", onClick: n, children: /* @__PURE__ */ h(Tt, { ...Te, "aria-hidden": !0 }) })
    ] }),
    T === "bookmarks" ? l : T === "visited" ? u : T === "issues" ? d : null,
    T !== "search" ? null : /* @__PURE__ */ $(Ne, { children: [
      /* @__PURE__ */ $("div", { className: "reader-finder-search", children: [
        /* @__PURE__ */ h(
          Gn,
          {
            ref: b,
            type: "search",
            size: "sm",
            className: "reader-finder-input",
            placeholder: "搜原文或译文（⌘F）",
            "aria-label": "在书里搜索",
            value: o,
            onChange: (P) => s(P.target.value),
            onKeyDown: (P) => {
              Vr(P.nativeEvent) || (P.key === "Enter" ? (P.preventDefault(), k(Ng(y, S.length, P.shiftKey))) : P.key === "Escape" && (P.preventDefault(), c ? P.currentTarget.blur() : n())), P.stopPropagation();
            }
          }
        ),
        a ? /* @__PURE__ */ h("p", { className: "reader-finder-count", "aria-live": "polite", children: S.length === 0 ? "没有找到" : `${y >= 0 ? `第 ${y + 1} / ` : ""}${S.length >= 200 ? "200+ 处，只列前 200 处" : `${S.length} 处`}${y < 0 ? "，回车跳到第一处" : ""}` }) : null
      ] }),
      /* @__PURE__ */ h("ol", { ref: g, className: "reader-finder-list", children: S.map((P, R) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ $(G, { className: "reader-finder-entry is-hit", "data-reader-peek": "", "aria-current": R === y ? "true" : void 0, onClick: () => k(R), children: [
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
const PM = { part: "bar" }, IM = ["ask"];
function NM({ active: e, margins: t = !1 }) {
  const n = tt(), r = I(null), o = er().some(({ contribution: l }) => {
    var u;
    return (u = l.margin) == null ? void 0 : u.length;
  }), s = Wk(r, [n == null ? void 0 : n.userZoom, n == null ? void 0 : n.spread, n == null ? void 0 : n.mountSource, n == null ? void 0 : n.mountTranslated, n == null ? void 0 : n.shellWidth, !!(n != null && n.toggleDocDark)].join(), t && o), [a, i] = A(!1), c = j(() => ({ part: "more", close: () => i(!1) }), []);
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
    s ? null : /* @__PURE__ */ h(qn.Provider, { value: PM, children: /* @__PURE__ */ h(sn, { place: "side", active: e }) }),
    /* @__PURE__ */ h(
      G,
      {
        className: s ? "reader-corner-grip" : "reader-bar-tool reader-corner-more",
        "aria-label": "面板和下载",
        title: s ? "面板和下载" : "批注、Markdown、白板、下载",
        "aria-expanded": a,
        "aria-pressed": a || !!e,
        onClick: () => i((l) => !l),
        children: s ? /* @__PURE__ */ h(Ns, { ...Te, "aria-hidden": !0 }) : /* @__PURE__ */ h(tl, { ...Te, "aria-hidden": !0 })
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
          /* @__PURE__ */ $(qn.Provider, { value: c, children: [
            s ? /* @__PURE__ */ h(sn, { place: "side", only: IM }) : null,
            /* @__PURE__ */ h(sn, { place: "side", active: e })
          ] }),
          /* @__PURE__ */ h("span", { className: "reader-corner-sep", "aria-hidden": !0 }),
          /* @__PURE__ */ h(VE, {})
        ]
      }
    )
  ] });
}
function AM(e) {
  const [t, n] = A([]);
  return O(() => {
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
function _M(e, t, n, r) {
  if (!e.length) return -1;
  if (t >= 0 && t < e.length) return (t + (r ? -1 : 1) + e.length) % e.length;
  if (r) {
    for (let s = e.length - 1; s >= 0; s -= 1) if (e[s].page <= n) return s;
    return e.length - 1;
  }
  const o = e.findIndex((s) => s.page >= n);
  return o >= 0 ? o : 0;
}
const LM = {
  failed: "没翻成",
  content: "内容问题",
  layout: "版面放不下"
}, $M = ["failed", "content", "layout"];
function CM(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function OM(e, t, n) {
  const r = AM(e), [o, s] = A(-1);
  O(() => s(-1), [r]);
  const a = L((c) => {
    const l = r[c];
    !l || !n || (s(c), n(l.readerItemId));
  }, [r, n]), i = I({ issues: r, last: o, currentPage: t, goTo: a });
  return i.current = { issues: r, last: o, currentPage: t, goTo: a }, O(() => {
    const c = (l) => {
      if (l.key.toLowerCase() !== "n" || l.metaKey || l.ctrlKey || l.altKey || CM(l.target)) return;
      const { issues: u, last: d, currentPage: f, goTo: m } = i.current, S = _M(u, d, f, l.shiftKey);
      S < 0 || (l.preventDefault(), m(S));
    };
    return document.addEventListener("keydown", c), () => document.removeEventListener("keydown", c);
  }, []), { issues: r, last: o, goTo: a };
}
function DM({ regions: e, itemId: t, page: n, pane: r, editBlock: o, zoomBlock: s }) {
  const a = t ? e.find((u) => u.itemId === t) : void 0;
  if (!t || !a) return [];
  const i = je(a), c = Rs(a, r), l = [];
  return o && Kr(i) && l.push({ key: "block-edit", label: "改这段译文", hint: "E", onSelect: () => o(t) }), c && l.push({
    key: "block-copy",
    label: i === "formula" ? "复制 LaTeX" : i === "table" ? "复制表格" : "复制这段",
    onSelect: () => {
      Vl(c).then((u) => {
        u && Xr({ text: c, page: n, pane: r });
      });
    }
  }), s && l.push({ key: "block-zoom", label: "放大看", onSelect: () => s(t) }), l;
}
function BM(e) {
  return e instanceof Element && !!e.closest("input, textarea, select, [contenteditable='true']");
}
function FM(e) {
  var r, o;
  if (e.shiftKey || BM(e.target)) return null;
  const t = e.target instanceof Element ? e.target : null;
  if (!(t != null && t.closest(`.${Cs}`)) && !Ft(t)) return null;
  const n = Number((o = (r = Hn(e).target) == null ? void 0 : r.closest(`[${Ce}]`)) == null ? void 0 : o.getAttribute(Ce)) || 0;
  return { x: e.clientX, y: e.clientY, page: n };
}
const zM = [];
function HM({
  menu: e,
  onClose: t,
  blockActions: n = zM,
  actions: r,
  sections: o
}) {
  const s = I(null);
  if (O(() => {
    if (!e) return;
    const l = (d) => {
      var f;
      (f = s.current) != null && f.contains(d.target) || t();
    }, u = (d) => {
      d.key === "Escape" && (d.stopPropagation(), t());
    };
    return document.addEventListener("pointerdown", l, !0), document.addEventListener("keydown", u), () => {
      document.removeEventListener("pointerdown", l, !0), document.removeEventListener("keydown", u);
    };
  }, [e, t]), Ie(() => {
    const l = s.current;
    if (!l) return;
    const u = l.getBoundingClientRect().right - (globalThis.innerWidth - 8);
    u > 0 && (l.style.left = `${Math.max(8, l.offsetLeft - u)}px`);
  }, [e]), !e) return null;
  const a = 380, i = Math.max(8, Math.min(e.x, (globalThis.innerWidth || a) - a - 8)), c = Math.max(68, Math.min(e.y, (globalThis.innerHeight || 600) - 60 - (r.length ? 40 : 0) - (n.length ? 40 : 0)));
  return /* @__PURE__ */ $("div", { ref: s, className: "reader-ink-menu", style: { left: i, top: c }, "data-ink-menu": "true", children: [
    [["这一段", n], ["书页", r]].map(([l, u]) => u.length ? /* @__PURE__ */ h("div", { className: "reader-ink-menu-actions", role: "menu", "aria-label": l, children: u.map((d) => /* @__PURE__ */ $(
      G,
      {
        className: "reader-ink-menu-action",
        role: "menuitem",
        title: d.disabled || d.hint,
        disabled: !!d.disabled,
        onClick: () => {
          d.onSelect(), t();
        },
        children: [
          d.label,
          d.hint ? /* @__PURE__ */ h("kbd", { children: d.hint }) : null
        ]
      },
      d.key
    )) }, l) : null),
    o.map((l) => /* @__PURE__ */ h(Dr, { children: l.render({ page: e.page, close: t }) }, l.id))
  ] });
}
function UM({ edit: e }) {
  const t = e.pendingEdits.size, { rerender: n } = e;
  return n.phase === "running" || n.phase === "submitting" ? /* @__PURE__ */ h("div", { className: "reader-pending-edits is-running", role: "status", "data-block-edit-rerender": "running", children: "正在重新排版，排完译文 PDF 会自动换成新的（大书要几分钟）。" }) : !t && n.phase !== "failed" ? null : /* @__PURE__ */ $("div", { className: "reader-pending-edits", role: "status", "data-block-edit-pending": t, children: [
    /* @__PURE__ */ h("span", { children: n.phase === "failed" ? n.message : `改了 ${t} 处，还没排进 PDF` }),
    t ? /* @__PURE__ */ h(
      G,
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
const _d = "retainpdf:reader:doc-theme:v1", Ac = "data-reader-doc";
function Ld() {
  try {
    return typeof globalThis.localStorage > "u" ? null : globalThis.localStorage;
  } catch {
    return null;
  }
}
function jM(e = Ld()) {
  try {
    return (e == null ? void 0 : e.getItem(_d)) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}
function WM(e, t = Ld()) {
  try {
    t == null || t.setItem(_d, e);
  } catch {
  }
}
function _c(e, t = ((n) => (n = globalThis.document) == null ? void 0 : n.documentElement)() ?? null) {
  t && (e === "dark" ? t.setAttribute(Ac, "dark") : t.removeAttribute(Ac));
}
function qM() {
  const [e, t] = A(() => jM());
  O(() => {
    _c(e);
  }, [e]), O(() => () => _c("light"), []);
  const n = L(() => {
    t((r) => {
      const o = r === "dark" ? "light" : "dark";
      return WM(o), o;
    });
  }, []);
  return { docDark: e === "dark", toggleDocDark: n };
}
function KM({ scope: e, regions: t, currentPage: n, numPages: r, onJumpPage: o }) {
  const { bookmarks: s, remove: a } = ro(e, t);
  return s.length ? /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-bookmark-list", children: s.map((i) => /* @__PURE__ */ $("li", { className: i.page === n ? "is-current" : "", children: [
    /* @__PURE__ */ $(
      G,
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
    /* @__PURE__ */ h(G, { className: "reader-bookmark-remove", "aria-label": `删除第 ${i.page} 页的书签`, title: "删除这个书签", onClick: () => a(i.page), children: "×" })
  ] }, i.page)) }) : /* @__PURE__ */ h("p", { className: "reader-finder-empty", children: "还没有书签。左下角的书签按钮给眼下这一页加一个。" });
}
function XM({ nav: e }) {
  const { issues: t, last: n, goTo: r } = e;
  return /* @__PURE__ */ $("div", { className: "reader-issues", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条跳过去，悬停那一段可以「改」。N 下一处，Shift+N 上一处。" }),
    $M.map((o) => {
      const s = t.map((a, i) => ({ issue: a, index: i })).filter(({ issue: a }) => a.kind === o);
      return s.length ? /* @__PURE__ */ $("section", { className: "reader-issues-group", "data-issue-kind": o, children: [
        /* @__PURE__ */ $("h4", { children: [
          LM[o],
          /* @__PURE__ */ h("span", { children: s.length })
        ] }),
        /* @__PURE__ */ h("ol", { children: s.map(({ issue: a, index: i }) => /* @__PURE__ */ h("li", { children: /* @__PURE__ */ $(G, { className: "reader-issues-item", "data-reader-peek": "", "aria-current": i === n ? "true" : void 0, onClick: () => r(i), children: [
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
function VM(e, t) {
  let n = "";
  const r = (o) => {
    for (const s of o)
      s.page != null && s.page <= t && (n = s.title), r(s.children);
  };
  return r(e), n;
}
function YM(e, t) {
  const n = Math.floor((t - e) / 6e4);
  return n < 1 ? "刚才" : n < 60 ? `${n} 分钟前` : `${Math.floor(n / 60)} 小时前`;
}
function JM({ visited: e, outline: t, currentPage: n, onVisit: r }) {
  const o = Date.now();
  return /* @__PURE__ */ $("div", { className: "reader-visited", children: [
    /* @__PURE__ */ h("p", { className: "reader-issues-hint", children: "点一条回到那一处；按住看一眼，松手回来。Alt+← 回到跳之前，Alt+→ 再过去。" }),
    /* @__PURE__ */ h("ol", { className: "reader-finder-list reader-visited-list", children: e.map((s) => {
      const a = VM(t, s.page);
      return /* @__PURE__ */ h("li", { className: s.page === n ? "is-current" : "", children: /* @__PURE__ */ $(
        G,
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
                YM(s.at, o)
              ] })
            ] }),
            /* @__PURE__ */ h("span", { className: "reader-finder-entry-page", children: s.page })
          ]
        }
      ) }, `${s.page}:${s.at}`);
    }) })
  ] });
}
function GM({ state: e, bookmarkScope: t, issues: n, journal: r, outline: o }) {
  const { finder: s, setFinder: a, findQuery: i, setFindQuery: c, findTerm: l, findFocus: u, jumpFromFinder: d, jumpToPageFromFinder: f, pinned: m } = e, S = tt(), y = mn(), p = (y == null ? void 0 : y.currentPage) ?? 1, b = n.issues.length;
  return /* @__PURE__ */ h(Ne, { children: s ? /* @__PURE__ */ h(
    RM,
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
        KM,
        {
          scope: t,
          regions: S == null ? void 0 : S.regions,
          currentPage: p,
          numPages: (y == null ? void 0 : y.numPages) ?? 0,
          onJumpPage: f
        }
      ) : void 0,
      visitedPane: r.history.visited.length ? /* @__PURE__ */ h(
        JM,
        {
          visited: r.history.visited,
          outline: o,
          currentPage: p,
          onVisit: (v) => {
            r.mark("去过"), r.restore(v);
          }
        }
      ) : void 0,
      issuesPane: b ? /* @__PURE__ */ h(XM, { nav: n }) : void 0,
      issueCount: b
    }
  ) : null });
}
function ZM({
  session: e,
  zoomDocuments: t,
  zoomItem: n,
  setZoomItem: r,
  closeZoom: o,
  visiblePdfMode: s,
  translatedLayout: a = null
}) {
  return /* @__PURE__ */ h(Ne, { children: n ? /* @__PURE__ */ h(
    HS,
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
function QM(e) {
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
const ex = 720;
function tx(e, t) {
  return !t || !Number.isFinite(e) || e <= 0 ? !0 : e >= ex;
}
function nx(e, t) {
  return e === "compare" ? t ? !0 : null : !1;
}
function rx(e, t, n = !0) {
  const { sessionFiles: r } = e, [o, s] = A(!1), a = e.liveTranslationAvailable || e.liveTranslation.pagesByPage.size > 0, i = QM({
    mode: e.mode,
    sourceOnly: e.sourceOnly,
    translatedUrl: r.translatedUrl,
    overlayContentAvailable: a,
    liveTranslationVisible: o,
    assistantOpen: t,
    compareFits: n
  }), c = Hp({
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
    d.current !== e.viewStateKey && Wp({
      liveTranslationAvailable: e.liveTranslationAvailable,
      sourceViewOnly: l,
      jobTerminal: e.session.jobTerminal
    }) && (d.current = e.viewStateKey, s(!0));
  }, [e.liveTranslationAvailable, e.session.jobTerminal, e.viewStateKey, l]), { liveTranslationVisible: o, setLiveTranslationVisible: s, paneComposition: i, liveToggles: c, sourceViewOnly: l, visiblePdfMode: u };
}
function ox(e, { liveTranslationVisible: t, setLiveTranslationVisible: n, liveToggles: r, sourceViewOnly: o, visiblePdfMode: s }) {
  const a = Up(e.liveTranslation), i = L(() => {
    a && e.goToPage(a, "source");
  }, [e.goToPage, a]), [c, l] = A(null);
  O(() => {
    s === "compare" && e.session.jobTerminal && l(e.viewStateKey);
  }, [e.session.jobTerminal, e.viewStateKey, s]);
  const u = c !== e.viewStateKey && qp({
    state: e.liveTranslation,
    sourceViewOnly: o,
    visibleMode: s
  }), d = j(() => r.sourcePaneToggle ? /* @__PURE__ */ h(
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
const $d = 36, Lc = 0.2;
function sx(e, t, n) {
  const r = e.map(({ top: i, bottom: c, width: l }) => ({ top: i + (c - i) * Lc, bottom: c - (c - i) * Lc, width: l })), o = Math.min(n, t + $d);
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
const ax = ".reader-layout-line, .textLayer span:not(.markedContent)";
function ix(e, t) {
  const n = e.getBoundingClientRect();
  return [...e.querySelectorAll(ax)].flatMap((r) => {
    if (r.closest(".reader-split")) return [];
    const o = r.getBoundingClientRect(), s = o.top - n.top, a = o.bottom - n.top;
    return o.width > 0 && a > t - 60 && s < t + 60 + $d ? [{ top: s, bottom: a, width: o.width }] : [];
  });
}
const Cd = 240, cx = 9, lx = 96, ux = 84, Od = ".reader-margin, .reader-split, .reader-text-hover-layer";
function Ms(e) {
  for (const t of e.querySelectorAll("canvas"))
    t.width = 0, t.height = 0;
  e.replaceChildren();
}
function $c(e, t) {
  Ms(t);
  for (const n of e.children) {
    if (n.matches(Od)) continue;
    const r = n.cloneNode(!0), o = [n, ...n.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement);
    [r, ...r.querySelectorAll("canvas")].filter((a) => a instanceof HTMLCanvasElement).forEach((a, i) => {
      var c, l;
      (c = o[i]) != null && c.width && o[i].height && ((l = a.getContext("2d")) == null || l.drawImage(o[i], 0, 0));
    }), t.append(r);
  }
}
function dx({ y: e, foot: t, height: n, kind: r, closing: o, children: s, onClose: a, onGap: i }) {
  const c = I(null), l = I(null), u = I(null), [d, f] = A(null), [m, S] = A(0), [y, p] = A({ left: 0, width: 0 }), b = o ? 0 : m;
  Ie(() => {
    var P;
    const g = (P = c.current) == null ? void 0 : P.parentElement, k = g == null ? void 0 : g.closest(".reader-stage");
    if (!g || !k) return;
    const M = t ? t.y * n : e * n + cx;
    f(sx(ix(g, M), M, n));
    const T = g.getBoundingClientRect(), N = k.getBoundingClientRect();
    p({ left: N.left - T.left, width: N.width });
  }, [e, t == null ? void 0 : t.y, n]), Ie(() => {
    const g = l.current;
    if (!g || d === null) return;
    const k = () => S(g.offsetHeight), M = requestAnimationFrame(k);
    if (typeof ResizeObserver > "u") return () => cancelAnimationFrame(M);
    const T = new ResizeObserver(k);
    return T.observe(g), () => {
      cancelAnimationFrame(M), T.disconnect();
    };
  }, [d]), Ie(() => {
    var N;
    const g = (N = c.current) == null ? void 0 : N.parentElement, k = u.current;
    if (!g || !k || d === null) return;
    if ($c(g, k), typeof MutationObserver > "u") return () => Ms(k);
    let M = 0;
    const T = new MutationObserver((P) => {
      M || P.every(({ target: R }) => {
        var E;
        return R === g || ((E = R instanceof Element ? R : R.parentElement) == null ? void 0 : E.closest(Od));
      }) || (M = requestAnimationFrame(() => {
        M = 0, $c(g, k);
      }));
    });
    return T.observe(g, { childList: !0, subtree: !0, characterData: !0, attributes: !0, attributeFilter: ["class", "style", "width", "height"] }), () => {
      cancelAnimationFrame(M), T.disconnect(), Ms(k);
    };
  }, [d]);
  const v = I(i);
  v.current = i, Ie(() => {
    var k;
    const g = (k = c.current) == null ? void 0 : k.parentElement;
    !g || d === null || (g.style.marginBottom = `calc(var(--reader-sheet-gap, 12px) + ${b}px)`, v.current({ at: d, height: b }));
  }, [d, b]), Ie(() => {
    var k;
    const g = (k = c.current) == null ? void 0 : k.parentElement;
    return () => {
      g == null || g.style.removeProperty("margin-bottom"), v.current(null);
    };
  }, []);
  const w = d !== null && m > 0 && !o;
  return O(() => {
    if (!w) return;
    const g = setTimeout(() => {
      var E, x;
      const k = (E = c.current) == null ? void 0 : E.closest(".reader-react-scroll-shell"), M = (x = l.current) == null ? void 0 : x.getBoundingClientRect();
      if (!k || !M) return;
      const T = k.getBoundingClientRect(), N = M.bottom - (T.bottom - ux), P = M.top - T.top - lx, R = P < 0 ? P : Math.min(N, P);
      (R > 0 || P < 0) && k.scrollBy({ top: R, behavior: "smooth" });
    }, Cd);
    return () => clearTimeout(g);
  }, [w]), /* @__PURE__ */ $(
    "div",
    {
      ref: c,
      className: "reader-split",
      "data-kind": r,
      style: { top: d ?? 0, visibility: d === null ? "hidden" : void 0 },
      children: [
        /* @__PURE__ */ h("div", { className: "reader-split-gap", style: { left: y.left, width: y.width, height: b }, children: /* @__PURE__ */ $(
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
              /* @__PURE__ */ h(G, { className: "reader-margin-word reader-split-close", onClick: a, children: "合上" })
            ]
          }
        ) }),
        t ? /* @__PURE__ */ h("span", { className: "reader-split-notch", "data-flat": b ? void 0 : "true", style: { left: `calc(${t.x * 100}% + 12px)` }, "aria-hidden": !0 }) : null,
        /* @__PURE__ */ h("div", { className: "reader-split-below", style: { height: d === null ? 0 : n - d }, onClick: (g) => {
          g.stopPropagation(), a();
        }, children: /* @__PURE__ */ h("div", { ref: u, className: "reader-split-copy", style: { top: -(d ?? 0), height: n }, inert: !0, "aria-hidden": !0 }) })
      ]
    }
  );
}
const Qt = 22, Cc = 3, fx = 14, hx = 8, Oc = { start: -12, lane: 4, end: 21 }, mx = kr(0);
function px(e, t, n) {
  const [r, o] = A(mx);
  return Ie(() => {
    var l;
    const s = ((l = e.current) == null ? void 0 : l.parentElement) ?? null, a = () => o((u) => {
      const d = gu(s, n);
      return d.room === u.room && d.side === u.side && d.width === u.width ? u : d;
    });
    a();
    const i = s == null ? void 0 : s.closest(`.${pt}`);
    if (!i || typeof ResizeObserver > "u") return;
    const c = new ResizeObserver(() => oh(a));
    return c.observe(i), () => c.disconnect();
  }, [e, t, n]), r;
}
function gx(e) {
  const t = I(null), [n, r] = A(0);
  return Ie(() => {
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
function yx(e, t) {
  const [n, r] = A(() => /* @__PURE__ */ new Map()), o = I(() => {
  });
  return o.current = () => {
    var a;
    if (!t) return;
    const s = new Map([...((a = e.current) == null ? void 0 : a.querySelectorAll("[data-margin-key] > .reader-margin-head")) ?? []].map((i) => [i.parentElement.dataset.marginKey, i.offsetHeight]));
    r((i) => i.size === s.size && [...s].every(([c, l]) => i.get(c) === l) ? i : s);
  }, Ie(() => {
    o.current();
  }), O(() => {
    var s, a;
    (a = (s = document.fonts) == null ? void 0 : s.ready) == null || a.then(() => o.current());
  }, []), n;
}
function bx(e, t, n, r) {
  return e.filter((o) => o.page === t && (r || o.pane === n)).sort((o, s) => o.y - s.y);
}
function wx(e) {
  const t = I(null), [, n] = A(0);
  e && (t.current = e);
  const r = !e && t.current !== null;
  return O(() => {
    if (!r) return;
    const o = setTimeout(() => {
      t.current = null, n((s) => s + 1);
    }, Cd + 20);
    return () => clearTimeout(o);
  }, [r]), t.current;
}
const vx = 18;
function kx(e, t, n, r) {
  const o = I({ entries: n, height: r });
  o.current = { entries: n, height: r }, O(() => {
    var i;
    const s = (i = e.current) == null ? void 0 : i.parentElement;
    if (!t || !s) return;
    const a = (c) => {
      var m, S;
      if (c.target.closest("a, button, input, textarea, .reader-margin, .reader-split") || ((S = (m = globalThis.getSelection) == null ? void 0 : m.call(globalThis)) == null ? void 0 : S.isCollapsed) === !1) return;
      const u = c.clientY - s.getBoundingClientRect().top, d = o.current.entries.find(({ y, foot: p }) => u >= y * o.current.height - 2 && u <= Math.max(y * o.current.height + vx, ((p == null ? void 0 : p.y) ?? 0) * o.current.height + 2)), f = o.current.entries.find((y) => y.open);
      !d && !f || (c.stopPropagation(), d && d !== f ? d.toggle(!0) : f == null || f.toggle(!1));
    };
    return s.addEventListener("click", a), () => s.removeEventListener("click", a);
  }, [e, t]);
}
function Sx({ entries: e, height: t, width: n, names: r = !1 }) {
  const o = I(null), { room: s, side: a, width: i } = px(o, n, r), c = e.find((g) => g.open) ?? null, l = s === "wide" ? (c == null ? void 0 : c.key) ?? null : null, [u, d] = gx(l), f = yx(o, s === "wide"), m = s === "split", [S, y] = A(null), p = wx(m ? c : null), [b, v] = A(null);
  kx(o, m, e, t);
  const w = j(() => {
    const g = e.map(({ key: M, y: T }) => ({
      key: M,
      at: Math.max(0, Math.round(T * t) - Cc),
      height: M === l ? Math.max(Qt, d) + fx : s === "wide" ? Math.max(Qt, f.get(M) ?? Qt) + hx : Qt
    })), k = m && b ? g.findIndex(({ key: M }) => M === (p == null ? void 0 : p.key)) : -1;
    return b && k >= 0 ? sw(g, { at: b.at, gap: b.height, open: k }) : l ? Si(g, l) : aw(Si(g), g, t);
  }, [e, t, l, d, m, b, p == null ? void 0 : p.key, s, f]);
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
          s === "wide" ? /* @__PURE__ */ h("svg", { className: "reader-margin-wires", "aria-hidden": !0, children: e.map(({ key: g, y: k }, M) => /* @__PURE__ */ h("path", { "data-open": g === l ? "true" : void 0, "data-over": g === S ? "true" : void 0, d: iw(k * t + Qt / 2 - Cc, (w.get(g) ?? 0) + Qt / 2, { ...Oc, end: Oc.end - (M > 8 ? 7 : 0) }) }, g)) }) : null,
          e.map((g, k) => {
            const { key: M, kind: T, title: N, meta: P, label: R, away: E, toggle: x } = g, _ = g.open && (ts(s) || !E);
            return /* @__PURE__ */ $("div", { className: "reader-margin-item", "data-margin-key": M, "data-kind": T, "data-open": _ ? "true" : void 0, style: { top: w.get(M) }, onPointerEnter: () => y(M), onPointerLeave: () => y(null), children: [
              /* @__PURE__ */ $(
                G,
                {
                  className: "reader-margin-head",
                  "aria-expanded": _,
                  "aria-label": R,
                  title: s === "wide" ? void 0 : R,
                  onPointerDown: (D) => D.stopPropagation(),
                  onClick: () => !ts(s) && E ? E() : x(!_),
                  children: [
                    /* @__PURE__ */ h("span", { className: "reader-margin-number", children: k + 1 }),
                    s === "wide" && !_ ? /* @__PURE__ */ $("span", { className: "reader-margin-line", children: [
                      N,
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
            ] }, M);
          })
        ]
      }
    ),
    m && p ? /* @__PURE__ */ h(
      dx,
      {
        y: p.y,
        foot: p.foot,
        height: t,
        kind: p.kind,
        closing: !c,
        onClose: () => p.toggle(!1),
        onGap: v,
        children: p.body(!1)
      },
      p.key
    ) : null
  ] });
}
function Tx(e, t, n = !1) {
  const r = e.flatMap(({ contribution: s }) => s.margin ?? []);
  if (!r.length) return [];
  const o = !n && e.some(({ contribution: s }) => s.rulerNames);
  return [{
    id: "margin",
    render: ({ page: s, pane: a, width: i, height: c }) => {
      if (n && !t && a === "source") return null;
      const l = bx(r, s, a, t || n);
      return l.length ? /* @__PURE__ */ h(Sx, { entries: l, width: i, height: c, names: o }) : null;
    }
  }];
}
function Ex({ page: e, onRemove: t }) {
  return /* @__PURE__ */ h(
    G,
    {
      className: "reader-ribbon",
      "aria-label": `取消第 ${e} 页的书签`,
      title: "取消这一页的书签",
      onClick: () => t(e)
    }
  );
}
function Mx(e, t) {
  const { bookmarks: n, remove: r } = ro(e);
  return j(() => {
    if (!e || !n.length) return null;
    const o = new Set(n.map(({ page: s }) => s));
    return {
      id: "ribbon",
      render: ({ page: s, pane: a }) => o.has(s) && (t || a === "translated") ? /* @__PURE__ */ h(Ex, { page: s, onRemove: r }) : null
    };
  }, [n, r, e, t]);
}
function xx() {
  const [e] = A(Lb), t = jb(e), n = Bb(t);
  return { contributionStore: e, contributions: t, reserveRight: n };
}
function Rx(e, t, n) {
  const r = I(e);
  O(() => {
    const o = e > 0 && r.current <= 0;
    r.current = e, o && t && n();
  }, [e]);
}
function Px(e, t, {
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
  panelHost: S = null,
  goToPage: y,
  setNotesPinned: p
}) {
  const { session: b, panes: v } = e, w = I(e.currentPage);
  w.current = e.currentPage;
  const g = L(() => w.current, []), k = j(() => ({
    documentId: b.documentId || "",
    jobId: b.jobId,
    title: b.title || "",
    versionId: n.readingVersionId || null,
    translationVersions: n.versions,
    regions: b.regions,
    metadata: b.readerMetadata,
    bookmarks: r,
    pageCount: v.hudNumPages || 0,
    resetKey: e.viewStateKey,
    hoveredItemId: () => o.get().itemId,
    goToPage: y ?? e.goToPage,
    sourceOnly: e.sourceOnly,
    liveTranslating: e.liveTranslationAvailable,
    activePanel: s,
    closePanel: a,
    openPanel: i,
    panelHost: S,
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
    b.documentId,
    b.jobId,
    b.title,
    n,
    b.regions,
    b.readerMetadata,
    r,
    v.hudNumPages,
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
    S,
    m,
    e.shell.notesRoom,
    e.shell.notesFit,
    p
  ]), { contributionStore: M, contributions: T, reserveRight: N } = t, P = c !== "compare", R = e.shell.notesRoom > 0 && (P || v.mountTranslated), E = Mx(e.viewStateKey, P), x = j(
    () => [...$b(T), ...Tx(T, P, R), ...E ? [E] : []],
    [T, P, R, E]
  ), _ = j(() => Fb(T), [T]), D = j(() => Db(T), [T]), C = j(() => Cb(T), [T]), H = Ob(T);
  return { readerApi: k, contributionStore: M, contributions: T, pageLayers: x, compareVersion: _, textMarks: D, menuSections: C, pointerTakenId: H, reserveRight: N };
}
function Ix() {
  try {
    return et().translationEdit ?? null;
  } catch {
    return null;
  }
}
const Nx = "这本书正在处理（翻译或排版），处理完才能改。", Ax = "这本书的译文是几次翻译拼起来的，这一版还不能在阅读页里改。";
function _x({
  jobId: e,
  jobStatus: t,
  jobPayload: n,
  hasTranslation: r,
  refreshJobStatus: o
}) {
  const s = Ix(), a = `${e || ""}`.trim(), i = !!(s && a && r), c = Lg(a), l = !t || Dn(t), u = Fg(n), [d, f] = A(""), [m, S] = A(null), [y, p] = A(() => /* @__PURE__ */ new Map()), [b, v] = A(
    () => ({ renderedAt: "", edits: /* @__PURE__ */ new Map() })
  ), [w, g] = A(() => /* @__PURE__ */ new Map()), [k, M] = A({ phase: "idle" }), T = I({ drafts: /* @__PURE__ */ new Map(), generation: { current: null } }).current;
  O(() => {
    S(null), T.drafts.clear(), T.generation.current = null, g(/* @__PURE__ */ new Map()), M({ phase: "idle" });
  }, [a]), O(() => {
    if (f(""), !i || c || !s) return;
    let C = !1;
    return s.resolveOwnerJobId(a).then((H) => {
      C || f(`${H || a}`.trim() || a);
    }).catch(() => {
      C || f(a);
    }), () => {
      C = !0;
    };
  }, [i, c, s, a]), O(() => {
    if (p(/* @__PURE__ */ new Map()), !s || !d || !u || !l) return;
    let C = !1;
    return s.fetchRevisions(d).then((H) => {
      C || p(zg(H, u));
    }).catch(() => {
    }), () => {
      C = !0;
    };
  }, [s, d, u, l]);
  const N = k.phase === "running" && k.seenActive;
  O(() => {
    if (k.phase === "running") {
      if (!l) {
        N || M({ phase: "running", seenActive: !0 });
        return;
      }
      N && M(t === "succeeded" ? { phase: "idle" } : { phase: "failed", message: "重新排版没成功，PDF 还是之前那份，改动都还在，可以再排一次。" });
    }
  }, [k.phase, N, l, t]);
  const P = j(() => {
    const C = new Map(y);
    if (b.renderedAt === u)
      for (const [H, K] of b.edits) C.set(H, K);
    return C;
  }, [y, b, u]), R = L((C) => {
    const H = `${C || ""}`.trim();
    H && S({ itemId: H, page: $g(H) });
  }, []), E = L(() => S(null), []), x = L((C, H) => {
    v((K) => {
      const Y = new Map(K.renderedAt === u ? K.edits : []);
      return Y.set(C, H), { renderedAt: u, edits: Y };
    }), g((K) => new Map(K).set(C, (K.get(C) || 0) + 1));
  }, [u]), _ = L(async () => {
    if (!(!s || !a || k.phase === "submitting" || k.phase === "running")) {
      M({ phase: "submitting" });
      try {
        await s.rerender(a), M({ phase: "running", seenActive: !1 }), await o();
      } catch (C) {
        M({ phase: "failed", message: (C == null ? void 0 : C.message) || "提交重新排版失败，请稍后再试。" });
      }
    }
  }, [s, a, k.phase, o]), D = c ? Ax : !l || k.phase === "running" || k.phase === "submitting" ? Nx : "";
  return j(() => ({
    available: i,
    blockedReason: D,
    port: s,
    ownerJobId: d,
    target: m,
    select: R,
    close: E,
    memory: T,
    pendingEdits: P,
    savedCounts: w,
    markSaved: x,
    rerender: k,
    startRerender: _
  }), [i, D, s, d, m, R, E, T, P, w, x, k, _]);
}
function Lx(e, t) {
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
function $x(e, t, n) {
  const { session: r, sessionFiles: o } = e, s = _x({
    jobId: r.jobId,
    jobStatus: r.jobStatus,
    jobPayload: r.download.jobPayload,
    hasTranslation: !e.sourceOnly && !!o.translatedUrl,
    refreshJobStatus: r.refreshJobStatus
  }), a = s.select, i = e.setModeKeepingPage, c = r.regions, l = s.memory.drafts, u = L((f, m) => {
    jl(c, f) && (t === "source" && i("compare"), m != null && m.trim() && l.set(f, m), a(f));
  }, [c, a, t, i, l]);
  Lx(s.available ? u : null, n);
  const d = j(() => {
    if (!s.savedCounts.size) return e.revisedBlocks;
    const f = new Map(e.revisedBlocks);
    for (const [m, S] of s.savedCounts) f.set(m, (f.get(m) || 0) + S);
    return f;
  }, [e.revisedBlocks, s.savedCounts]);
  return { blockEdit: s, editBlock: u, revisedBlocks: d };
}
function Cx({ study: e, readingVersionId: t }, n) {
  return !!e && (e.jobIds.includes(n) || t === e.versionId);
}
function Ox({ documentId: e, jobId: t, versions: n, page: r }) {
  const o = I(r);
  o.current = r;
  const { study: s, currentVersionId: a } = n, i = Cx(n, t), [c, l] = A(!1), [u, d] = A(""), f = I(0);
  O(() => {
    f.current += 1, l(!1), d("");
  }, [e, t]);
  const m = L((S) => {
    const y = _r();
    if (!y || !s || S === i || c) return;
    const p = ++f.current;
    l(!0), d(""), (async () => {
      const v = a !== s.versionId, w = S ? s.versionId : v ? a : Mf(e), g = await y.resolveJob(e, w);
      if (!g) throw new Error(S ? "学习版还没生成好。" : "没有能读的译文。");
      return await y.select(e, w), S && v && xf(e, a), g;
    })().then((v) => {
      var g, k;
      if (p !== f.current) return;
      l(!1);
      const w = (g = globalThis.location) == null ? void 0 : g.href;
      w && ((k = globalThis.history) == null || k.replaceState(globalThis.history.state, "", Iu(w, v, o.current)));
    }).catch((v) => {
      p === f.current && (l(!1), d((v == null ? void 0 : v.message) || "换不过去，请稍后再试。"));
    });
  }, [e, s, a, i, c]);
  return j(() => s ? { on: i, busy: c, error: u, choose: m } : null, [s, i, c, u, m]);
}
const Dx = "reader-finder-input";
function Bx(e) {
  return (e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && `${e.key || ""}`.toLowerCase() === "f";
}
function Fx(e, t = typeof window > "u" ? null : window) {
  O(() => {
    if (!t) return;
    const n = (r) => {
      var s, a;
      if (!Bx(r)) return;
      const o = (s = t.document) == null ? void 0 : s.activeElement;
      (a = o == null ? void 0 : o.classList) != null && a.contains(Dx) || (r.preventDefault(), e());
    };
    return t.addEventListener("keydown", n), () => t.removeEventListener("keydown", n);
  }, [e, t]);
}
const Dd = "retainpdf.reader.sidebar.v1", zx = ["search", "bookmarks", "visited", "issues"], Hx = 900;
function Ux() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Dd)) || "{}");
    return { tab: zx.includes(t == null ? void 0 : t.tab) ? t.tab : "search" };
  } catch {
    return { tab: "search" };
  }
}
function jx(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Dd, JSON.stringify(e));
  } catch {
  }
}
function Wx() {
  const e = `(min-width: ${Hx}px)`, [t, n] = A(() => typeof window > "u" || !window.matchMedia ? !0 : window.matchMedia(e).matches);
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
function qx(e, t) {
  const [n] = A(Ux), [r, o] = A(null), [s, a] = A(n.tab), c = Wx(), l = L((M) => {
    o(M), M && a(M);
  }, []);
  O(() => {
    jx({ tab: r || s });
  }, [r, s]);
  const u = L(() => o((M) => M ? null : s), [s]), d = L((M) => {
    o((T) => T === M ? null : M), a(M);
  }, []), [f, m] = A(""), [S, y] = A("");
  O(() => {
    const M = f.replace(/\s+/gu, " ").trim(), T = window.setTimeout(() => y(M), M ? 150 : 0);
    return () => window.clearTimeout(T);
  }, [f]);
  const [p, b] = A(0), v = L(() => {
    l("search"), b((M) => M + 1);
  }, [l]);
  Fx(v);
  const w = L(() => {
    c || o(null);
  }, [c]), g = L((M) => {
    t == null || t("搜索"), e.jumpToAnchor({ block_id: M }), w();
  }, [e.jumpToAnchor, w, t]), k = L((M) => {
    t == null || t("书签"), e.goToPage(M), w();
  }, [e.goToPage, w, t]);
  return {
    finder: r,
    setFinder: l,
    toggleFinder: d,
    toggleSidebar: u,
    pinned: c,
    findQuery: f,
    setFindQuery: m,
    findTerm: S,
    findFocus: p,
    jumpFromFinder: g,
    jumpToPageFromFinder: k
  };
}
const Kx = 1500, Xx = 30, Vx = 450, Dc = { back: [], forward: [], visited: [] };
function Bd(e, t) {
  return [t, ...e.filter((n) => n.page !== t.page)].slice(0, Xx);
}
function Yx(e, t, n) {
  const r = Bd(e.visited, t);
  if (n) return { ...e, visited: r };
  const o = e.back[e.back.length - 1];
  return { back: o && o.page === t.page && Math.abs(o.fraction - t.fraction) < 0.02 ? e.back : [...e.back, t].slice(-50), forward: [], visited: r };
}
function Jx(e, t, n) {
  const r = n === "back" ? e.back : e.forward;
  if (!r.length) return null;
  const o = r[r.length - 1], s = r.slice(0, -1);
  return {
    to: o,
    history: n === "back" ? { ...e, back: s, forward: [...e.forward, t] } : { ...e, back: [...e.back, t], forward: s }
  };
}
function Gx(e) {
  var t;
  return !!((t = e == null ? void 0 : e.closest) != null && t.call(e, "input, textarea, select, [contenteditable='true'], [contenteditable='']"));
}
function Zx({ shellEl: e, pane: t, resetKey: n }) {
  const [r, o] = A(Dc), s = I({ shellEl: e, pane: t, history: r });
  s.current = { shellEl: e, pane: t, history: r };
  const a = I(0), i = I(0), c = I(null);
  O(() => {
    o(Dc), a.current = 0;
  }, [n]), O(() => () => {
    c.current != null && window.clearTimeout(c.current);
  }, []);
  const l = L(() => nn(s.current.shellEl, s.current.pane), []), u = L((y) => Bt(s.current.shellEl, y, "auto", s.current.pane), []), d = L((y) => {
    if (i.current) return;
    const p = l();
    if (!p) return;
    const b = Date.now(), v = b - a.current < Kx;
    a.current = b, o((w) => Yx(w, { ...p, at: b, source: "跳走前" }, v)), c.current != null && window.clearTimeout(c.current), c.current = window.setTimeout(() => {
      c.current = null;
      const w = l();
      w && !i.current && o((g) => ({ ...g, visited: Bd(g.visited, { ...w, at: Date.now(), source: y }) }));
    }, Vx);
  }, [l]), f = L((y, p) => (...b) => {
    d(y), p(...b);
  }, [d]), m = L((y) => {
    const p = l();
    if (!p) return !1;
    const b = Jx(s.current.history, { ...p, at: Date.now(), source: "跳走前" }, y);
    return !b || !u(b.to) ? !1 : (a.current = 0, o(b.history), !0);
  }, [l, u]);
  O(() => {
    const y = (p) => {
      !p.altKey || p.metaKey || p.ctrlKey || p.shiftKey || p.defaultPrevented || p.key !== "ArrowLeft" && p.key !== "ArrowRight" || Gx(p.target) || m(p.key === "ArrowLeft" ? "back" : "forward") && p.preventDefault();
    };
    return window.addEventListener("keydown", y), () => window.removeEventListener("keydown", y);
  }, [m]);
  const S = L(() => (i.current += 1, () => {
    i.current = Math.max(0, i.current - 1);
  }), []);
  return { history: r, mark: d, wrap: f, step: m, here: l, restore: u, pause: S };
}
const Qx = 250, eR = 6, tR = "[data-reader-peek], .reader-xref, .ask-page, .ask-cite";
function nR(e) {
  const [t, n] = A(null), r = I(e);
  return r.current = e, O(() => {
    let o = null, s = null, a = null, i = !1, c = null;
    const l = () => {
      o != null && window.clearTimeout(o), o = null;
    }, u = () => {
      if (l(), s = null, !a) return;
      const { from: p, release: b } = a;
      a = null;
      let v = 0;
      const w = () => {
        if (!r.current.restore(p) && v < 6) {
          v += 1, requestAnimationFrame(w);
          return;
        }
        requestAnimationFrame(() => {
          r.current.restore(p), b();
        });
      };
      w(), n(null), i = !0, c != null && window.clearTimeout(c), c = window.setTimeout(() => {
        i = !1;
      }, 400);
    }, d = (p) => {
      var v, w;
      if (p.button !== 0 || p.pointerType === "touch" || p.metaKey || p.ctrlKey || p.shiftKey || p.altKey) return;
      const b = (w = (v = p.target) == null ? void 0 : v.closest) == null ? void 0 : w.call(v, tR);
      b && (b.classList.contains("reader-xref") && p.preventDefault(), s = { x: p.clientX, y: p.clientY, target: b }, l(), o = window.setTimeout(() => {
        var M, T;
        o = null;
        const g = r.current.here();
        if (!s || !g) return;
        const k = r.current.pause();
        a = { from: g, release: k }, n(g.page), (T = (M = window.getSelection) == null ? void 0 : M.call(window)) == null || T.removeAllRanges(), s.target.click();
      }, Qx));
    }, f = (p) => {
      !s || a || Math.hypot(p.clientX - s.x, p.clientY - s.y) > eR && (l(), s = null);
    }, m = () => {
      a ? u() : (l(), s = null);
    }, S = (p) => {
      i && (i = !1, p.preventDefault(), p.stopPropagation());
    }, y = (p) => {
      p.key === "Escape" && a && u();
    };
    return window.addEventListener("pointerdown", d, !0), window.addEventListener("pointermove", f, !0), window.addEventListener("pointerup", m, !0), window.addEventListener("pointercancel", m, !0), window.addEventListener("blur", m), window.addEventListener("click", S, !0), window.addEventListener("keydown", y, !0), () => {
      l(), c != null && window.clearTimeout(c), a == null || a.release(), window.removeEventListener("pointerdown", d, !0), window.removeEventListener("pointermove", f, !0), window.removeEventListener("pointerup", m, !0), window.removeEventListener("pointercancel", m, !0), window.removeEventListener("blur", m), window.removeEventListener("click", S, !0), window.removeEventListener("keydown", y, !0);
    };
  }, []), { peekingFrom: t };
}
function rR({ page: e }) {
  return e ? /* @__PURE__ */ $("div", { className: "reader-peek-hint", role: "status", children: [
    "按住在看 · 松手回到第 ",
    e,
    " 页"
  ] }) : null;
}
function oR(e) {
  return e.sourceViewOnly ? { mode: "source", auto: !1 } : e.savedMode ? { mode: e.savedMode, auto: !1 } : Fs(e.viewportWidth) ? { mode: "translated", auto: !0 } : { mode: null, auto: !1 };
}
function sR(e, t) {
  return t === null || e !== t;
}
function aR(e, t) {
  const { boot: n } = e, r = I(null), o = I(null);
  O(() => {
    if (!(n.loading || n.failed)) {
      if (r.current !== e.viewStateKey) {
        r.current = e.viewStateKey;
        const s = Ze(e.viewStateKey), a = oR({
          savedMode: s == null ? void 0 : s.mode,
          sourceViewOnly: t,
          viewportWidth: Bs()
        });
        o.current = a.auto ? a.mode : null, a.mode && a.mode !== e.mode && e.setModeKeepingPage(a.mode);
        return;
      }
      sR(e.mode, o.current) && (o.current = null, Pt(e.viewStateKey, { mode: e.mode }));
    }
  }, [n.failed, n.loading, e.mode, e.setModeKeepingPage, e.viewStateKey, t]);
}
const iR = [];
function cR(e) {
  const { sessionFiles: t } = e, [n, r] = A({}), o = I({ source: t.sourceUrl, translated: t.translatedUrl });
  o.current = { source: t.sourceUrl, translated: t.translatedUrl };
  const s = L((p, b) => {
    r((v) => ({ ...v, [b]: { url: o.current[b], nodes: p } }));
  }, []), a = j(() => {
    const p = n.source;
    if (p && p.url === t.sourceUrl && p.nodes.length) return p.nodes;
    const b = n.translated;
    return b && b.url === t.translatedUrl && b.nodes.length ? b.nodes : iR;
  }, [n, t.sourceUrl, t.translatedUrl]), i = I({}), [c, l] = A(0), u = L((p, b) => {
    i.current[b] = { url: o.current[b], pdf: p }, l((v) => v + 1);
  }, []), [d, f] = A(null), m = L((p) => f(p), []), S = L(() => f(null), []);
  O(() => f(null), [e.viewStateKey]);
  const y = j(() => {
    const p = (b, v) => {
      const w = i.current[b];
      return w && w.url === v ? w.pdf : null;
    };
    return { source: p("source", t.sourceUrl), translated: p("translated", t.translatedUrl) };
  }, [c, t.sourceUrl, t.translatedUrl]);
  return { bookmarks: a, onPdfOutline: s, onPdfDocument: u, zoomItem: d, setZoomItem: f, zoomBlock: m, closeZoom: S, zoomDocuments: y };
}
const Fd = [
  { key: "day", label: "平常" },
  { key: "sun", label: "晴窗" },
  { key: "rain", label: "雨窗" },
  { key: "fire", label: "炉火" }
], va = [
  { key: "desk", label: "台灯" },
  { key: "oil", label: "油灯" },
  { key: "candle", label: "蜡烛" }
], FP = (e) => {
  var t;
  return ((t = Fd.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "day";
}, zP = (e) => {
  var t;
  return ((t = va.find(({ key: n }) => n === e)) == null ? void 0 : t.key) ?? "desk";
}, lR = Hs.map(({ key: e, label: t }) => ({
  value: e,
  label: /* @__PURE__ */ $(Ne, { children: [
    /* @__PURE__ */ h("i", { className: "reader-book-paper-swatch", "data-paper": e, "aria-hidden": !0 }),
    t
  ] })
})), Bc = Fd.map(({ key: e, label: t }) => ({ value: e, label: t })), Fc = va.map(({ key: e, label: t }) => ({ value: e, label: t }));
function uR({ paper: e, onPaper: t, light: n, lit: r, onLight: o }) {
  const [s, a] = A(!1), i = I(null);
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
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "纸", title: "纸和光", "aria-expanded": s, "aria-pressed": s, onClick: () => a((c) => !c), children: /* @__PURE__ */ h(Zf, { ...Te, "aria-hidden": !0 }) }),
    s ? /* @__PURE__ */ $("div", { className: "reader-book-paper-panel reader-floating-surface", children: [
      /* @__PURE__ */ h(ao, { label: "纸", value: e, options: lR, columns: Hs.length, onChange: t }),
      /* @__PURE__ */ $("div", { className: "reader-book-light", children: [
        /* @__PURE__ */ h(ao, { label: "窗外", value: r && n.lamp === "desk" ? "day" : n.window, options: Bc, columns: Bc.length, onChange: (c) => o({ window: c }) }),
        /* @__PURE__ */ h(ao, { label: "灯", value: r ? n.lamp : "", options: Fc, columns: Fc.length, onChange: (c) => o({ lamp: c }) })
      ] })
    ] }) : null
  ] });
}
function zd() {
  const e = er();
  return j(() => {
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
const dR = { highlighter: "荧光笔：顺着字划就是高亮，空白处随手画", eraser: "橡皮：擦笔迹和高亮（写了批注的高亮不擦）" };
function fR({ history: e, desk: t, lit: n, onLamp: r, sheet: o, onSheet: s, light: a, onLight: i, paper: c, onPaper: l, shut: u, onShut: d }) {
  const { ink: f, notes: m } = zd();
  return f ? /* @__PURE__ */ $("div", { className: "reader-book-tray", "data-desk-open": t ? "true" : void 0, role: "group", "aria-label": "笔", children: [
    t ? null : /* @__PURE__ */ h(zu, { ink: f, titles: dR }),
    t || !m ? null : /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "便签", title: "便签：点在书上哪里就贴在哪里", "aria-pressed": o, onClick: () => s(!o), children: /* @__PURE__ */ h(nl, { ...Te, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "撤销", title: "撤销（⌘Z）", disabled: !e.canUndo, onClick: e.undo, children: /* @__PURE__ */ h(rl, { ...Te, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "重做", title: "重做（⇧⌘Z）", disabled: !e.canRedo, onClick: e.redo, children: /* @__PURE__ */ h(Qf, { ...Te, "aria-hidden": !0 }) }),
    t ? null : /* @__PURE__ */ h(G, { className: "reader-react-hud-btn", "aria-label": "台灯", title: n ? "关灯" : "开灯", "aria-pressed": n, onClick: r, children: /* @__PURE__ */ h(eh, { ...Te, "aria-hidden": !0 }) }),
    /* @__PURE__ */ h(uR, { paper: c, onPaper: l, light: a, lit: n, onLight: i }),
    /* @__PURE__ */ h(G, { className: "reader-react-hud-btn reader-book-shut", "aria-label": "合上书", title: u ? "翻开" : "合上书", "aria-pressed": u, onClick: d, children: /* @__PURE__ */ h(th, { ...Te, "aria-hidden": !0 }) })
  ] }) : null;
}
const hR = 120, zc = 12, mR = [
  ".reader-workspace-start",
  ".reader-workspace-tabs",
  ".reader-corner-menu",
  ".reader-book-tray",
  ".reader-bottombar",
  ".reader-bottombar-start",
  ".reader-bottombar-center",
  ".reader-bottombar-end"
].join(", ");
function gr(e, t, n) {
  let r = 0;
  for (let o = 0; o < e.length; o++) {
    const [s, a] = e[o], [i, c] = e[(o + 1) % e.length], l = Math.sign((i - s) * (n - a) - (c - a) * (t - s));
    if (l && r && l !== r) return !1;
    r || (r = l);
  }
  return r !== 0;
}
function pR(e, t, n) {
  if (n.some((r) => Math.min(e.right, r.right) - Math.max(e.left, r.left) > zc && Math.min(e.bottom, r.bottom) - Math.max(e.top, r.top) > zc) || t.some(([r, o]) => r > e.left && r < e.right && o > e.top && o < e.bottom)) return !0;
  for (let r = 0; r <= 8; r++) {
    const o = e.left + (e.right - e.left) * r / 8, s = e.top + (e.bottom - e.top) * r / 8;
    if (gr(t, o, e.top) || gr(t, o, e.bottom) || gr(t, e.left, s) || gr(t, e.right, s)) return !0;
  }
  return !1;
}
function gR(e, t, n) {
  const r = () => e.querySelectorAll(mR);
  let o;
  const s = () => {
    o = void 0;
    const a = n();
    if (!a) return;
    const { left: i, top: c } = t.getBoundingClientRect(), l = [...r()].map((u) => {
      const d = u.getBoundingClientRect(), f = { left: d.left - i, top: d.top - c, right: d.right - i, bottom: d.bottom - c };
      return [u, pR(f, a.book, a.things)];
    });
    for (const [u, d] of l) u.toggleAttribute("data-over", d);
  };
  return {
    check: () => {
      o ?? (o = setTimeout(s, hR));
    },
    stop: () => {
      clearTimeout(o);
      for (const a of r()) a.removeAttribute("data-over");
    }
  };
}
const yR = 5, No = [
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
], Hc = { desk: ["开灯", "关灯"], oil: ["点灯", "熄灯"], candle: ["点上蜡烛", "吹灭蜡烛"] };
function bR({ stage: e, ink: t, lit: n, lamp: r, onLamp: o, pad: s, sheet: a, onSheet: i, onFrame: c }) {
  const l = I(null), u = I(null), d = a ? "pad" : eo(t);
  O(() => {
    const g = () => {
      var M, T;
      const k = new Map((((M = e.current) == null ? void 0 : M.desk.spots()) ?? []).map((N) => [N.key, N]));
      for (const N of ((T = l.current) == null ? void 0 : T.querySelectorAll("[data-desk]")) ?? []) {
        const P = k.get(N.dataset.desk ?? "");
        if (N.hidden = !P, !P) continue;
        const R = `translate(${(P.x - P.w / 2).toFixed(1)}px, ${(P.y - P.h / 2).toFixed(1)}px) rotate(${P.turn.toFixed(3)}rad)`;
        N.style.transform !== R && Object.assign(N.style, { transform: R, width: `${P.w.toFixed(1)}px`, height: `${P.h.toFixed(1)}px` });
      }
    };
    return g(), c(g);
  }, [c, e, s]), O(() => {
    var g;
    return (g = e.current) == null ? void 0 : g.desk.lay(s);
  }, [e, s]), O(() => {
    var g, k;
    (g = e.current) == null || g.desk.hold(d), (t == null ? void 0 : t.tool) === "pen" && d !== t.color && ((k = e.current) != null && k.desk.on) && t.setColor("danger");
  }, [e, d, t]), O(() => {
    const g = () => {
      var R;
      const M = l.current;
      if (!M) return;
      const [T, N, P] = cs("var(--bg)", M);
      (R = e.current) == null || R.desk.dress(Object.fromEntries(Qr.map((E) => [E, cs(`var(--${E})`, M)])), T + N + P < 300);
    };
    g();
    const k = new MutationObserver(g);
    return k.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), () => k.disconnect();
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
    i(!1), t && Bu(t, g === "cup" ? null : g);
  }, m = (g) => {
    const k = l.current.getBoundingClientRect();
    return [g.clientX - k.left, g.clientY - k.top];
  }, S = (g) => (k) => {
    var R;
    const M = (R = e.current) == null ? void 0 : R.desk;
    if (k.button > 0 || !M) return;
    k.currentTarget.setPointerCapture(k.pointerId);
    const [T, N] = m(k), P = M.footOf(g);
    u.current = { thing: g, x: T, y: N, dx: P[0] - T, dy: P[1] - N, moved: !1 };
  }, y = (g) => {
    var N, P, R;
    const k = u.current, [M, T] = m(g);
    if (!k || !g.buttons) {
      const E = v(g.currentTarget.dataset.desk ?? "", [M, T]);
      g.currentTarget.title = w(E), (N = e.current) == null || N.desk.hover(E);
      return;
    }
    !k.moved && Math.hypot(M - k.x, T - k.y) < yR || (k.moved = !0, (P = l.current) == null || P.setAttribute("data-dragging", "true"), (R = e.current) == null || R.desk.drag(k.thing, M + k.dx, T + k.dy));
  }, p = () => {
    var g, k, M;
    (g = l.current) == null || g.removeAttribute("data-dragging"), (k = u.current) != null && k.moved && ((M = e.current) == null || M.desk.settle(u.current.thing));
  }, b = (g) => () => {
    const k = u.current;
    u.current = null, k != null && k.moved || f(k ? v(g, [k.x, k.y]) : g);
  }, v = (g, [k, M]) => {
    var T, N;
    return ((T = No.find((P) => P.key === g)) == null ? void 0 : T.thing) === "cup" ? ((N = e.current) == null ? void 0 : N.desk.penAt(k, M)) ?? g : g;
  }, w = (g) => {
    var k;
    return g === "lamp" || g === "shade" ? `${n ? Hc[r][1] : Hc[r][0]}（按住能挪）` : d && (g === d || g === "cup") ? "放回去（Esc）" : ((k = No.find((M) => M.key === g)) == null ? void 0 : k.title) ?? "";
  };
  return /* @__PURE__ */ h("div", { ref: l, className: "reader-book-desk", role: "group", "aria-label": "书桌", children: No.filter(({ thing: g }) => g === "pad" ? s : t || g === "lamp").map(({ key: g, thing: k, label: M }) => {
    var N;
    const T = k === "lamp";
    return /* @__PURE__ */ h(
      G,
      {
        hidden: !0,
        className: "reader-book-thing",
        "data-desk": g,
        "aria-label": g === "lamp" ? (N = va.find((P) => P.key === r)) == null ? void 0 : N.label : M || void 0,
        "aria-hidden": M ? void 0 : !0,
        tabIndex: M ? void 0 : -1,
        "aria-pressed": T ? n : g === "cup" ? void 0 : d === g,
        title: w(g),
        onPointerDown: S(k),
        onPointerMove: y,
        onPointerUp: p,
        onPointerCancel: p,
        onPointerLeave: () => {
          var P;
          return (P = e.current) == null ? void 0 : P.desk.hover(null);
        },
        onClick: b(g)
      },
      g
    );
  }) });
}
function wR({ stage: e, onFrame: t }) {
  var u;
  const n = (u = tt()) == null ? void 0 : u.regions, [r, o] = A(null);
  if (O(() => t(() => {
    var d;
    return o(((d = e.current) == null ? void 0 : d.edge) ?? null);
  }), [e, t]), !r) return null;
  const [s, a, i, c] = r.line, l = Ad(n, r.page);
  return /* @__PURE__ */ $("div", { className: "reader-book-edge", "aria-hidden": !0, children: [
    /* @__PURE__ */ h("i", { className: "reader-book-edge-line", style: { height: Math.hypot(i - s, c - a), transform: `translate(${s}px, ${a}px) rotate(${Math.atan2(s - i, c - a)}rad)` } }),
    /* @__PURE__ */ $("p", { className: "reader-book-edge-label", style: { left: r.x, top: r.y }, children: [
      /* @__PURE__ */ h("b", { children: r.to > r.page ? `${r.page}–${r.to}` : r.page }),
      l ? /* @__PURE__ */ h("span", { children: l }) : null
    ] })
  ] });
}
function vR({ stage: e, bookmarks: t, onFrame: n }) {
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
      G,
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
const Ye = { wide: 0.25, font: 0.0195, line: 1.5, pad: 0.016, minLines: 3, maxLines: 8 }, yr = 0.03, kR = 5e-3, Ao = { wide: 0.03, high: 0.034 }, Hd = 'system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif', ka = (e) => !e.source && !e.anchor.selectedText, SR = (e) => /\$|\\\(|\\\[|```|\[\[|^\s*\|.*\|/m.test(e);
function Ud(e) {
  return e.replace(/\[\[[^\]]*\]\]/g, "").split(`
`).map((t) => t.replace(/^\s*#+\s+/, "").replace(/^\s*[-*+]\s+/, "· ").replace(/^\s*>\s?/, "").replace(/\*\*|__|`|\$/g, "").trimEnd()).join(`
`).trim();
}
const TR = /[（《〈「『【〔“‘([{]*(?:[\w'’.,;:!?%/-]+|[^\s])[，。、；：！？）》〉」』】〕”’…,.;:!?)\]}%]*\s*|\s+/gu;
function jd(e, t, n = (Ye.wide - 2 * Ye.pad) / Ye.font, r = Ye.maxLines) {
  const o = [];
  for (const i of e.split(`
`)) {
    let c = "";
    for (const l of i.match(TR) ?? []) {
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
const Kn = (e, t, n) => Math.min(Math.max(e, t), Math.max(t, n));
function Wd(e, t, n) {
  const r = (2 * Ye.pad + Math.max(Ye.minLines, t) * Ye.font * Ye.line) / n, o = e ?? { x: 1 - Ye.wide / 2 - 0.02, y: 0.04 };
  return { x: Kn(o.x - Ye.wide / 2, 0, 1 - Ye.wide), y: Kn(o.y, 0, 1 - r), w: Ye.wide, h: r };
}
function qd(e, t, n) {
  const r = Ao.high / t;
  return { x: n ? 1 - Ao.wide : 0, y: Kn(((e == null ? void 0 : e.y) ?? 0.04) - r / 2, 0, 1 - r), w: Ao.wide, h: r };
}
function ER({ notes: e, page: t, aspect: n, right: r, measure: o, hidden: s = null, moved: a = null, pointed: i = null, up: c = () => 0 }) {
  const l = [];
  for (const u of e) {
    const d = (a == null ? void 0 : a.id) === u.id;
    if (u.id === s || (d ? a.page : u.anchor.page) !== t) continue;
    const f = (i == null ? void 0 : i.id) === u.id ? { pointed: i.serial } : {};
    if (!ka(u)) {
      l.push({ id: u.id, kind: "tab", lines: [], box: qd(u.anchor.point, n, r), ...f });
      continue;
    }
    const m = jd(Ud(u.body), o), S = Wd(d ? a : u.anchor.point, m.length, n), y = c(u.id), p = y > 0 ? { up: y, box: { ...S, h: Math.max(kR / n, S.h * Math.cos(y * Math.PI / 2)) } } : { box: S, corner: { x: S.x + S.w - yr, y: S.y + S.h - yr / n, w: yr, h: yr / n } };
    l.push({ id: u.id, kind: "sheet", lines: m, ...p, ...d ? { lifted: d } : {}, ...f });
  }
  return l.sort((u, d) => Number(u.lifted ?? !1) - Number(d.lifted ?? !1));
}
function MR(e, t, n) {
  return [...e].reverse().find(({ kind: r, box: o, up: s }) => {
    const a = r === "tab" || s ? 0.012 : 0;
    return t >= o.x - a && t <= o.x + o.w + a && n >= o.y - a && n <= o.y + o.h + a;
  }) ?? null;
}
function xR({ corner: e }, t, n) {
  return !!(e && t >= e.x - e.w / 2 && n >= e.y - e.h / 2);
}
function RR(e, t, n) {
  return {
    page: e.page,
    pane: t,
    ...t === "translated" && n ? { translationVersion: n } : {},
    itemId: null,
    point: { x: Kn(e.x, 0, 1), y: Kn(e.y, 0, 1) },
    selectedText: ""
  };
}
let br;
const wr = /* @__PURE__ */ new Map();
function Kd(e) {
  const t = wr.get(e);
  if (t !== void 0) return t;
  if (br ?? (br = document.createElement("canvas").getContext("2d")), !br) return [...e].length;
  br.font = `100px ${Hd}`;
  const n = br.measureText(e).width / 100;
  return wr.size > 5e3 && wr.clear(), wr.set(e, n), n;
}
const Uc = 900;
class PR {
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
      this.host.insertBefore(s.slot, (a == null ? void 0 : a.slot) ?? null), s.slot.style.left = `${o % 2 * (Uc + 40)}px`, s.pieces = NR(s.slot);
    }
  }
  async lay(t) {
    const n = await this.pdf.getPage(t), r = Uc / n.getViewport({ scale: 1 }).width, o = n.getViewport({ scale: r }), s = document.createElement("div");
    s.className = "reader-book-flat-page", s.setAttribute(Ce, `${t}`), s.setAttribute(Le, this.pane), s.style.width = `${o.width}px`, s.style.height = `${o.height}px`;
    const a = document.createElement("div");
    a.className = "textLayer", a.style.setProperty("--scale-factor", `${r}`), s.append(a);
    const i = await n.getTextContent();
    return await new On.TextLayer({ textContentSource: i, container: a, viewport: o }).render(), { page: t, slot: s, width: o.width, height: o.height, pieces: [] };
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
    return !!nd(s.slot, o, a + n * s.width, i + r * s.height);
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
    return i ? { node: i.node, offset: AR(i.node, o.slot.getBoundingClientRect().left + s) } : null;
  }
  /** 这一处所在的词（中文按分词）；没压着词就是最近的那个字。 */
  wordAt(t, n, r) {
    const o = this.caretAt(t, n, r);
    if (!o) return null;
    const [s, a] = IR(o.node.data, o.offset);
    return { start: { node: o.node, offset: s }, end: { node: o.node, offset: a } };
  }
  clear() {
    this.serial += 1, this.wanted = "", this.pages.clear(), this.host.replaceChildren();
  }
}
function IR(e, t) {
  const n = Math.min(Math.max(0, t), Math.max(0, e.length - 1)), r = Intl.Segmenter;
  if (r) {
    for (const { segment: o, index: s, isWordLike: a } of new r(void 0, { granularity: "word" }).segment(e))
      if (n < s + o.length) return a === !1 && !o.trim() ? [s, s] : [s, s + o.length];
  }
  return [n, Math.min(e.length, n + 1)];
}
function jc(e, t) {
  return e.node === t.node ? e.offset <= t.offset : !!(e.node.compareDocumentPosition(t.node) & Node.DOCUMENT_POSITION_FOLLOWING);
}
function NR(e) {
  const t = e.getBoundingClientRect(), n = [], r = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let o = r.nextNode(); o; o = r.nextNode()) {
    if (!o.data.trim() || !o.parentElement) continue;
    const s = o.parentElement.getBoundingClientRect();
    s.width < 0.5 || n.push({ node: o, left: s.left - t.left, top: s.top - t.top, right: s.right - t.left, bottom: s.bottom - t.top });
  }
  return n;
}
function AR(e, t) {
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
const _R = 420, _o = 3, Lo = 9, Xd = 5, LR = 16, $R = 28, CR = 34, Wc = (e) => e.pointerType === "mouse" ? Xd : LR;
class OR {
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
    if (!this.stage.pointers.size && this.stage.pointEdge([t.clientX, t.clientY], Wc(t))) {
      en(), this.doing = { kind: "edge", id: a, down: t };
      return;
    }
    const c = this.stage.inTheAir && !i || this.stage.pointers.size ? null : this.stage.spotAt(t.clientX, t.clientY);
    if (c && (o != null && o.sheet)) {
      en(), this.doing = { kind: "stick", id: a };
      return;
    }
    const l = c && !s ? o == null ? void 0 : o.at(c) : null;
    if (c && l) {
      en(), this.doing = { kind: "note", id: a, note: l, flip: !!l.up || xR(l, c.x, c.y), grab: [c.x - l.box.x - l.box.w / 2, c.y - l.box.y], moved: !1 };
      return;
    }
    if (c && s && n) {
      if (en(), s === "eraser") {
        this.doing = { kind: "erase", id: a, strokes: [], highlights: [] }, this.erase(c);
        return;
      }
      if (s === "highlighter" && r && this.text.onText(c.page, c.x, c.y)) {
        const f = this.text.wordAt(c.page, c.x, c.y);
        if (f) {
          this.doing = { kind: "select", id: a, page: c.page, from: f, words: !0, mark: !0 }, $o(f.start, f.end);
          return;
        }
      }
      this.doing = { kind: "draw", id: a, page: c.page }, this.live = { page: c.page, stroke: { pane: this.tools().pane, tool: s, color: s === "highlighter" ? "gold" : n.color, width: ls[s], points: [[c.x, c.y]] } }, this.changed();
      return;
    }
    if (!s) {
      const f = t.pointerType !== "mouse" ? this.gripAt(t.clientX, t.clientY) : null;
      if (f) {
        this.doing = { kind: "select", id: a, ...f, words: !1, mark: !1 };
        return;
      }
    }
    const u = en(), d = c && !s && this.text.onText(c.page, c.x, c.y) ? this.text.caretAt(c.page, c.x, c.y) : null;
    if (c && d) {
      const f = { kind: "maybe", id: a, down: t, page: c.page, from: d, quiet: u };
      t.pointerType !== "mouse" && (f.timer = setTimeout(() => this.hold(c), _R)), this.doing = f;
      return;
    }
    this.stage.pointerDown(t);
  }
  move(t) {
    var o;
    Math.hypot(t.clientX - this.start[0], t.clientY - this.start[1]) > _o && (this.doing || this.stage.pointers.size) && (this.dragged = !0);
    const { doing: n } = this;
    if (!n || n.id !== t.pointerId) {
      this.stage.pointerMove(t), !n && t.pointerType === "mouse" && !t.buttons && this.hover(t);
      return;
    }
    if (n.kind === "maybe") {
      if (Math.hypot(t.clientX - n.down.clientX, t.clientY - n.down.clientY) <= (t.pointerType === "mouse" ? _o : Lo)) return;
      if (t.pointerType === "mouse") {
        this.touch = !1, this.doing = { kind: "select", id: n.id, page: n.page, from: { start: n.from, end: n.from }, words: !1, mark: !1 }, this.extend(t);
        return;
      }
      this.drop(), this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "edge") {
      if (this.stage.pointEdge([t.clientX, t.clientY], Wc(t), $R) || !this.stage.hitPage(t.clientX, t.clientY)) return;
      this.doing = null, this.stage.pointerDown(n.down), this.stage.pointerMove(t);
      return;
    }
    if (n.kind === "select") return this.extend(t);
    if (n.kind === "stick" || n.kind === "idle" || n.kind === "cover") return;
    if (n.kind === "note") {
      const s = t.pointerType === "mouse" ? _o : Lo;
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
        s.points = ju(s.points, qc(r.x), qc(r.y)), this.changed();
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
      !r && o <= Lo && this.stage.onCover(t.clientX, t.clientY) && this.stage.unshut(), this.dragged = !0;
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
      n.mark && !r && o ? this.mark(o) : (n.mark || r) && en();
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
    if (n.pointEdge([t.clientX, t.clientY], Xd)) {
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
    n && (this.touch = !0, this.doing = { kind: "select", id: this.doing.id, page: t.page, from: n, words: !0, mark: !1 }, $o(n.start, n.end));
  }
  extend(t) {
    const { doing: n } = this;
    if ((n == null ? void 0 : n.kind) !== "select") return;
    const r = this.stage.spotAt(t.clientX, t.clientY) ?? this.stage.spotAt(t.clientX, t.clientY, n.page);
    if (!r) return;
    const o = this.text.caretAt(r.page, r.x, r.y), s = n.words ? this.text.wordAt(r.page, r.x, r.y) : o && { start: o, end: o };
    if (!s) return;
    const a = jc(s.start, n.from.start) ? s.start : n.from.start, i = jc(n.from.end, s.end) ? s.end : n.from.end;
    $o(a, i);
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
      const m = l.node.parentElement.getBoundingClientRect(), S = f.slot.getBoundingClientRect(), y = document.createRange();
      y.setStart(l.node, l.offset), y.collapse(!0);
      const p = y.getBoundingClientRect().left || m.right, b = this.stage.pointOf(f.page, (p - S.left) / f.width, ((l === s ? m.top : m.bottom) - S.top) / f.height);
      if (b && Math.hypot(b[0] - t, b[1] - n) < CR) return { page: f.page, from: { start: u, end: u } };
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
    const s = this.text.slotOf(t.page), a = Uu(n.strokes, t.page, o, t.x, t.y, s ? s.height / s.width : 1.414);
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
const qc = (e) => Math.min(1, Math.max(0, e));
function $o(e, t) {
  var n, r;
  (r = (n = globalThis.getSelection) == null ? void 0 : n.call(globalThis)) == null || r.setBaseAndExtent(e.node, e.offset, t.node, t.offset);
}
function en() {
  var t;
  const e = (t = globalThis.getSelection) == null ? void 0 : t.call(globalThis);
  return !e || e.isCollapsed ? !1 : (e.removeAllRanges(), !0);
}
const DR = 206, an = 10, Vd = 60;
function BR({ stage: e, notes: t, history: n, pages: r, onFrame: o }) {
  const { state: s } = t, { open: a, draft: i, error: c, setError: l } = s;
  O(() => {
    if (!c || a) return;
    const m = setTimeout(() => l(""), 5e3);
    return () => clearTimeout(m);
  }, [c, a, l]);
  const u = a ? s.notes.find((m) => m.id === a.id) ?? null : null, d = (a == null ? void 0 : a.id) === It ? i : (u == null ? void 0 : u.anchor) ?? null;
  if (!a || !d) return c ? /* @__PURE__ */ h("div", { className: "reader-highlight-error", role: "status", children: c }) : null;
  const f = { stage: e, anchor: d, onFrame: o };
  return a.editing ? /* @__PURE__ */ h(zR, { ...f, note: u, notes: t, history: n, shown: d.page >= r[0] && d.page <= r[1] }, a.id) : u ? /* @__PURE__ */ h(FR, { ...f, sheet: ka(u), children: /* @__PURE__ */ h(Qo, { note: u, anchor: d, editing: !1, notes: s, onBack: t.onBack, onCite: t.onCite }) }) : null;
}
function Yd(e, t, n, r) {
  const o = e == null ? void 0 : e.aspectOf(t.page);
  if (!e || !o) return null;
  const s = r ? Wd(t.point, n, o) : qd(t.point, o, e.onRightHand(t.page)), a = e.pointOf(t.page, s.x, s.y), i = e.pointOf(t.page, s.x + s.w, s.y);
  return a && i ? { x: a[0], y: a[1], w: Math.hypot(i[0] - a[0], i[1] - a[1]) } : null;
}
const Or = (e, t, n) => Math.max(t, Math.min(e, n));
function FR({ stage: e, anchor: t, onFrame: n, sheet: r, children: o }) {
  const s = I(null);
  return Ie(() => {
    const a = () => {
      const l = s.current, u = Yd(e.current, t, Ye.minLines, r), d = l == null ? void 0 : l.parentElement;
      if (!l || !d || (l.style.visibility = u ? "" : "hidden", !u)) return;
      const m = e.current.onRightHand(t.page) ? u.x - l.offsetWidth - 8 : u.x + u.w + 8;
      l.style.left = `${Or(m, an, d.clientWidth - l.offsetWidth - an)}px`, l.style.top = `${Or(u.y, an, d.clientHeight - l.offsetHeight - Vd)}px`;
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
function zR({ stage: e, anchor: t, onFrame: n, note: r, notes: o, history: s, shown: a }) {
  const { state: i } = o, c = I(null), l = I(null), [u, d] = A((r == null ? void 0 : r.body) ?? ""), f = I(!1), m = I(!1), S = I(r);
  S.current = r;
  const y = I({ text: u, state: i, shown: a });
  y.current = { text: u, state: i, shown: a };
  const p = async () => {
    if (f.current) return;
    f.current = !0;
    const { text: w, state: g } = y.current, k = w.trim();
    try {
      if (!r && k) {
        let { id: M } = await g.create(t, k);
        s.push({ undo: () => g.drop(M), redo: async () => {
          ({ id: M } = await g.create(t, k));
        } });
      } else r && !k ? await g.remove(r.id) : r && k !== r.body && await g.updateBody(r.id, k);
      m.current || g.close();
    } catch {
      f.current = !1;
    }
  }, b = I(p);
  b.current = p;
  const v = I(!1);
  return O(() => {
    a ? v.current = !0 : v.current && b.current();
  }, [a]), O(() => (m.current = !1, () => {
    var w;
    m.current = !0, y.current.text.trim() !== (((w = S.current) == null ? void 0 : w.body) ?? "") && b.current();
  }), []), Ie(() => {
    const w = l.current;
    w && (w.style.height = "0", w.style.height = `${w.scrollHeight}px`);
  }, [u]), Ie(() => {
    const w = jd(Ud((r == null ? void 0 : r.body) ?? ""), Kd).length;
    let g = !0;
    const k = () => {
      var _, D, C;
      const N = c.current, P = N == null ? void 0 : N.parentElement, R = Yd(e.current, t, w, !0);
      if (!N || !P || (N.style.visibility = R ? "" : "hidden", !R)) return;
      const E = Math.max(R.w, DR);
      if (N.style.width = `${E}px`, N.style.fontSize = `${E / Ye.wide * Ye.font}px`, N.style.left = `${Or(R.x + (R.w - E) / 2, an, P.clientWidth - E - an)}px`, N.style.top = `${Or(R.y, an, P.clientHeight - N.offsetHeight - Vd)}px`, !g) return;
      g = !1, N.style.setProperty("--from", `${R.w / E}`), (_ = l.current) == null || _.focus({ preventScroll: !0 });
      const x = ((D = l.current) == null ? void 0 : D.value.length) ?? 0;
      (C = l.current) == null || C.setSelectionRange(x, x);
    };
    k();
    const M = new ResizeObserver(k);
    c.current && M.observe(c.current);
    const T = n(k);
    return () => {
      M.disconnect(), T();
    };
  }, [e, t, r == null ? void 0 : r.body, n]), /* @__PURE__ */ $(
    "div",
    {
      ref: c,
      className: "reader-book-sticky",
      style: { fontFamily: Hd },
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
          Jn,
          {
            ref: l,
            rows: Ye.minLines,
            value: u,
            "aria-label": "便签上的字",
            maxLength: 2e4,
            onChange: (w) => d(w.target.value),
            onBlur: (w) => {
              var g;
              (g = c.current) != null && g.contains(w.relatedTarget) || p();
            },
            onKeyDown: (w) => {
              w.key !== "Escape" && !(w.key === "Enter" && (w.metaKey || w.ctrlKey)) || (w.preventDefault(), w.stopPropagation(), p());
            }
          }
        ),
        r ? /* @__PURE__ */ h(G, { className: "reader-note-icon", "aria-label": "删掉这张便签", title: "删掉", onPointerDown: (w) => w.preventDefault(), onClick: () => {
          f.current = !0, i.remove(r.id).catch(() => {
            f.current = !1;
          });
        }, children: /* @__PURE__ */ h(zr, { ...Ur, "aria-hidden": !0 }) }) : null,
        i.error ? /* @__PURE__ */ h("p", { className: "reader-note-error", role: "alert", children: i.error }) : null
      ]
    }
  );
}
const HR = {
  ArrowRight: { dir: 1, turn: !0, far: !1 },
  ArrowLeft: { dir: -1, turn: !0, far: !1 },
  ArrowDown: { dir: 1, turn: !1, far: !1 },
  ArrowUp: { dir: -1, turn: !1, far: !1 },
  PageDown: { dir: 1, turn: !1, far: !0 },
  PageUp: { dir: -1, turn: !1, far: !0 },
  " ": { dir: 1, turn: !1, far: !0 }
};
function UR({ key: e, shiftKey: t, metaKey: n, ctrlKey: r, altKey: o }) {
  const s = HR[e];
  return !s || n || r || o ? null : t ? e === " " ? { ...s, dir: -1 } : null : s;
}
const Jd = "retainpdf.reader.notes-up.v1", jR = 260;
function WR() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Jd)) ?? "[]");
    return new Map(Array.isArray(t) ? t.map((n) => [String(n), 1]) : []);
  } catch {
    return /* @__PURE__ */ new Map();
  }
}
function qR(e) {
  var t;
  try {
    (t = globalThis.localStorage) == null || t.setItem(Jd, JSON.stringify(e.slice(-500)));
  } catch {
  }
}
function KR(e) {
  var p, b;
  const t = I(e);
  t.current = e;
  const { ink: n, sheet: r, setSheet: o } = e, s = I(null), [a] = A(WR), i = I(/* @__PURE__ */ new Map()), c = L((v, w) => {
    if ((a.get(v) ?? 0) === w) return;
    cancelAnimationFrame(i.current.get(v) ?? 0);
    const g = a.get(v) ?? 0, k = performance.now(), M = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : jR, T = () => {
      const N = M ? Math.min(1, (performance.now() - k) / M) : 1, P = g + (w - g) * N * N * (3 - 2 * N);
      P > 0 ? a.set(v, P) : a.delete(v), N < 1 ? i.current.set(v, requestAnimationFrame(T)) : (i.current.delete(v), qR([...a.keys()])), t.current.refresh();
    };
    T();
  }, [a]);
  O(() => () => {
    for (const v of i.current.values()) cancelAnimationFrame(v);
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
    const v = (w) => {
      w.key !== "Escape" || Bn(w.target) || (w.stopImmediatePropagation(), o(!1));
    };
    return window.addEventListener("keydown", v, !0), () => window.removeEventListener("keydown", v, !0);
  }, [r, o]);
  const f = !!((b = e.notes) != null && b.state.open && !e.notes.state.open.editing);
  O(() => {
    var w;
    if (!f) return;
    if (r) {
      (w = t.current.notes) == null || w.state.close();
      return;
    }
    const v = (g) => {
      var k;
      g.key !== "Escape" || g.defaultPrevented || Bn(g.target) || (g.preventDefault(), g.stopImmediatePropagation(), (k = t.current.notes) == null || k.state.close());
    };
    return window.addEventListener("keydown", v, !0), () => window.removeEventListener("keydown", v, !0);
  }, [f, r]);
  const m = L((v, w = () => !1) => {
    var N;
    const { notes: g, stage: k } = t.current, M = (N = k.current) == null ? void 0 : N.aspectOf(v);
    if (!g || !M) return [];
    const { open: T } = g.state;
    return ER({
      notes: g.state.notes,
      page: v,
      aspect: M,
      right: k.current.onRightHand(v),
      measure: Kd,
      hidden: T != null && T.editing ? T.id : null,
      moved: s.current,
      up: (P) => a.get(P) ?? 0,
      pointed: g.pointed && w(g.pointed.serial) ? g.pointed : null
    });
  }, [a]), S = j(() => ({
    at: (v) => MR(m(v.page), v.x, v.y),
    leave: () => {
      var w, g, k;
      const v = (w = t.current.notes) == null ? void 0 : w.state;
      return v != null && v.open ? (v.open.editing ? (k = (g = document.activeElement) == null ? void 0 : g.blur) == null || k.call(g) : v.close(), !0) : !1;
    },
    open: (v) => {
      var k;
      const w = (k = t.current.notes) == null ? void 0 : k.state, g = w == null ? void 0 : w.notes.find((M) => M.id === v);
      g && w.setOpen({ id: v, editing: ka(g) && !SR(g.body) });
    },
    flip: (v) => c(v, a.get(v) ? 0 : 1),
    stick: (v) => {
      const { notes: w, pane: g, setSheet: k } = t.current;
      k(!1), w == null || w.state.startDraft(RR(v, g, w.versionId));
    },
    drag: (v) => {
      s.current = v, t.current.refresh();
    },
    drop: () => {
      var P, R;
      const v = s.current, { notes: w, history: g } = t.current, k = v && ((P = w == null ? void 0 : w.state.notes.find((E) => E.id === v.id)) == null ? void 0 : P.anchor), M = v && ((R = m(v.page).find((E) => E.id === v.id)) == null ? void 0 : R.box);
      if (s.current = null, !v || !k || !M) {
        t.current.refresh();
        return;
      }
      const T = { ...k, page: v.page, itemId: null, point: { x: M.x + M.w / 2, y: M.y } }, N = (E) => {
        var x;
        return (x = t.current.notes) == null ? void 0 : x.state.move(v.id, E);
      };
      N(T), g.push({ undo: () => N(k), redo: () => N(T) });
    }
  }), [m, c, a]), y = L(() => t.current.notes ? { ...S, sheet: t.current.sheet } : null, [S]);
  return { on: m, forHand: y };
}
const Kc = (e) => ({ top: 60, bottom: e <= 600 ? 112 : 74 }), Xc = 1600;
function Co(e, t) {
  const n = t.getBoundingClientRect();
  return { clientX: e.clientX - n.left, clientY: e.clientY - n.top };
}
async function XR(e, t) {
  const n = Array.from({ length: Math.min(5, t) }, (o, s) => s + 1), r = await Promise.all(n.map(async (o) => {
    const { width: s, height: a } = (await e.getPage(o)).getViewport({ scale: 1 });
    return s / a;
  }));
  return r.sort((o, s) => o - s)[Math.floor(r.length / 2)];
}
function VR({ book: e }) {
  var re, ye;
  const t = ((re = mn()) == null ? void 0 : re.numPages) ?? 0, { pdf: n, pane: r, handle: o, history: s, lit: a, sheet: i, setSheet: c, toggleLamp: l, lamp: u, onDesk: d, onLight: f, onPage: m, onZoom: S, page: y, pageTo: p, paper: b, single: v, keptZoom: w, title: g, shut: k, onShut: M } = e, { bookmarks: T } = ro(e.scope), N = I(null), P = I(null), R = I(null), E = I(null), x = zd(), _ = I({ tools: x, history: s, pane: r });
  _.current = { tools: x, history: s, pane: r };
  const D = I(/* @__PURE__ */ new Set()), C = L((F) => (D.current.add(F), () => {
    D.current.delete(F);
  }), []), H = I({ serial: 0, over: 0 }), K = I(null), Y = I(null), ne = I(e.page);
  ne.current = e.page;
  const ee = I(b);
  ee.current = b;
  const Z = I(g);
  Z.current = g;
  const he = I(v);
  he.current = v;
  const [pe, ke] = A("loading"), fe = L((F) => (F !== H.current.serial && (H.current = { serial: F, over: performance.now() + Xc }, setTimeout(() => ue.current(), Xc + 20)), performance.now() < H.current.over), []), ue = I(() => {
  }), { on: $e, forHand: oe } = KR({ notes: x.notes, ink: x.ink, pane: r, history: s, sheet: i, setSheet: c, stage: Y, refresh: () => ue.current() }), de = L(() => {
    var ve;
    const F = Y.current, B = K.current;
    if (!F || !B) return;
    const V = E.current, ce = P.current, q = ((ve = globalThis.getSelection) == null ? void 0 : ve.call(globalThis)) ?? null, se = !!(ce && (q != null && q.rangeCount) && !q.isCollapsed && ce.contains(q.getRangeAt(0).startContainer)) ? Zr(q) : [], le = V != null && V.marking ? "mark" : "pick";
    F.setMarks((Ee) => {
      var Se, Be;
      const Ae = $e(Ee, fe), X = _.current.tools.paint(Ee, _.current.pane).map((Pe) => Pe.kind === "highlight" && Pe.pointed && !fe(Pe.pointed) ? { ...Pe, pointed: void 0 } : Pe);
      ((Se = V == null ? void 0 : V.live) == null ? void 0 : Se.page) === Ee && X.push({ kind: "stroke", id: `live-${V.live.stroke.points.length}`, ...V.live.stroke });
      const ae = (Be = se.find((Pe) => Pe.page === Ee)) == null ? void 0 : Be.rects;
      if (!X.length && !ae && !Ae.length) return null;
      const be = !!(V != null && V.touch && !V.marking && se.length === 1), Me = JSON.stringify([
        X.map((Pe) => Pe.kind === "highlight" ? [Pe.id, Pe.pointed ?? 0, Pe.rects.length] : [Pe.id, Pe.color, Pe.points.length]),
        (ae == null ? void 0 : ae.map((Pe) => [Pe.x, Pe.y, Pe.w, Pe.h].map((qe) => +qe.toFixed(5)))) ?? null,
        le,
        be,
        Ae
      ]);
      return { paints: X, notes: Ae, selection: ae ? { rects: ae, tone: le, ends: be } : null, key: Me };
    }, (Ee) => Ou(`var(--${Ee})`, B));
  }, [$e, fe]);
  ue.current = de, O(() => {
    const F = K.current;
    if (!F || !n || t < 1) return;
    let B = null, V = !1;
    ke("loading");
    const ce = Kc(F.clientWidth), q = new ResizeObserver(() => {
      Object.assign(ce, Kc(F.clientWidth)), B == null || B.resize();
    }), J = gR(N.current.parentElement, F, () => B && {
      book: B.outline(),
      things: B.desk.spots().map(({ x: ae, y: be, w: Me, h: Se }) => ({ left: ae - Me / 2, right: ae + Me / 2, top: be - Se / 2, bottom: be + Se / 2 }))
    }), se = () => B == null ? void 0 : B.setBackground(getComputedStyle(F).backgroundColor), le = new MutationObserver(se);
    (async () => {
      const [{ BookStage: ae }, be] = await Promise.all([import("./book-stage-DC37PRtq.js"), XR(n, t)]);
      if (V) return;
      B = Y.current = new ae({
        canvas: F,
        pdf: n,
        numPages: t,
        aspect: be,
        room: ce,
        onPage: m,
        onZoom: S,
        // 浮条跟着书走：当作这一块滚动了一下（选字层、高亮的浮条都听滚动）。
        onMove: () => {
          var Se;
          return (Se = N.current) == null ? void 0 : Se.dispatchEvent(new Event("scroll"));
        },
        onFrame: () => {
          for (const Se of D.current) Se();
          d(!!(B != null && B.desk.on)), B && f({ lit: B.desk.lit, lamp: B.desk.lamp, window: B.desk.window }), J.check();
        },
        page: ne.current,
        single: he.current,
        zoom: w.current,
        onShut: M,
        paper: ee.current,
        title: Z.current,
        bookId: e.scope,
        background: getComputedStyle(F).backgroundColor,
        still: matchMedia("(prefers-reduced-motion: reduce)").matches
      });
      const Me = R.current = new PR(P.current, _.current.pane, n);
      E.current = new OR(B, Me, () => ({
        notes: oe(),
        ink: _.current.tools.ink,
        marker: _.current.tools.marker,
        words: _.current.tools.words,
        history: _.current.history,
        pane: _.current.pane
      }), de), o.current = {
        goToPage: (Se) => B == null ? void 0 : B.goToPage(Se),
        turn: (Se) => B == null ? void 0 : B.turn(Se),
        zoomBy: (Se) => B == null ? void 0 : B.zoomBy(Se),
        zoomReset: () => B == null ? void 0 : B.zoomReset(),
        toggleLamp: () => B == null ? void 0 : B.desk.toggleLamp(),
        setLight: (Se) => B == null ? void 0 : B.desk.setLight(Se),
        toggleShut: () => (B == null ? void 0 : B.phase) === "shut" || (B == null ? void 0 : B.phase) === "closing" ? B.unshut() : B == null ? void 0 : B.shut()
      }, B.reportAgain(), de(), q.observe(F), le.observe(document.documentElement, { attributes: !0, attributeFilter: ["class", "data-theme", "style"] }), ke("ready");
    })().catch((ae) => {
      V || (console.warn("[reader] 书本没打开：", ae), ke("failed"));
    });
    const ve = (ae) => {
      ae.preventDefault();
      const { deltaX: be, deltaY: Me, deltaMode: Se, ctrlKey: Be, metaKey: Pe } = ae;
      B == null || B.wheel({ ...Co(ae, F), deltaX: be, deltaY: Me, deltaMode: Se, ctrlKey: Be, metaKey: Pe });
    }, Ee = (ae) => {
      var Se, Be;
      const be = UR(ae);
      if (ae.defaultPrevented || !be) return;
      const Me = ae.target;
      (Se = Me == null ? void 0 : Me.closest) != null && Se.call(Me, "input, textarea, select, [contenteditable='true'], [role='slider'], [role='separator'], [role='tablist'], [role='menu']") || Bn(Me) || ae.key === " " && ((Be = Me == null ? void 0 : Me.closest) != null && Be.call(Me, "button, a, summary, [role='button']")) || (ae.preventDefault(), be.turn ? B == null || B.turn(be.dir) : B == null || B.readOn(be.dir, be.far));
    }, Ae = N.current;
    Ae == null || Ae.addEventListener("wheel", ve, { passive: !1 });
    const X = Ae ? au(Ae, () => {
      if (!(B != null && B.zoomed) || B.pointers.size) return null;
      const ae = B.takeHold();
      return { move: (be, Me) => B == null ? void 0 : B.carry(ae, be, Me), cursor: B.desk.follows ? "none" : "grabbing" };
    }) : null;
    return window.addEventListener("keydown", Ee), () => {
      var ae, be;
      V = !0, q.disconnect(), le.disconnect(), J.stop(), Ae == null || Ae.removeEventListener("wheel", ve), X == null || X(), window.removeEventListener("keydown", Ee), o.current = null, M(!1), (ae = E.current) == null || ae.drop(), E.current = null, (be = R.current) == null || be.clear(), R.current = null, Y.current = null, B == null || B.dispose();
    };
  }, [n, t, o, d, f, m, M, S, de, oe, e.scope, w]), O(() => {
    var F;
    pe === "ready" && ((F = Y.current) == null || F.setPaper(b));
  }, [pe, b]), O(() => {
    var F;
    pe === "ready" && ((F = Y.current) == null || F.setTitle(g));
  }, [pe, g]), O(() => {
    var F;
    pe === "ready" && ((F = Y.current) == null || F.setSingle(v, w.current));
  }, [pe, v, w]);
  const we = (ye = x.ink) == null ? void 0 : ye.setTool;
  O(() => {
    var F, B, V;
    k && ((F = E.current) == null || F.drop(), we == null || we(null), c(!1), R.current && ((V = (B = globalThis.getSelection) == null ? void 0 : B.call(globalThis)) == null || V.removeAllRanges()));
  }, [k, we, c]), O(() => {
    var F;
    pe === "ready" && ((F = R.current) == null || F.show(y === p ? [y] : [y, p]).catch(() => {
    }));
  }, [pe, y, p, n]), O(de, [de, x, pe]), O(() => {
    let F = 0;
    const B = () => {
      cancelAnimationFrame(F), F = requestAnimationFrame(de);
    };
    return document.addEventListener("selectionchange", B), () => {
      cancelAnimationFrame(F), document.removeEventListener("selectionchange", B);
    };
  }, [de]), O(() => {
    const F = N.current;
    if (F)
      return r0(F, {
        flatten: (B, V) => {
          var ve, Ee;
          const ce = K.current, q = ce == null ? void 0 : ce.getBoundingClientRect(), J = q && ((ve = Y.current) == null ? void 0 : ve.spotAt(B - q.left, V - q.top)), se = J && ((Ee = R.current) == null ? void 0 : Ee.slotOf(J.page));
          if (!se) return null;
          const le = se.slot.getBoundingClientRect();
          return { target: se.slot, clientX: le.left + J.x * le.width, clientY: le.top + J.y * le.height };
        },
        project: (B) => {
          var ve, Ee, Ae;
          const V = [...((ve = P.current) == null ? void 0 : ve.children) ?? []].find((X) => {
            const ae = X.getBoundingClientRect();
            return B.left < ae.right && B.right > ae.left;
          }), ce = V && zt(V), q = (Ee = K.current) == null ? void 0 : Ee.getBoundingClientRect();
          if (!ce || !q) return null;
          const J = [];
          for (const X of [B.left, B.right])
            for (const ae of [B.top, B.bottom]) {
              const be = (Ae = Y.current) == null ? void 0 : Ae.pointOf(ce.page, (X - ce.left) / ce.width, (ae - ce.top) / ce.height);
              if (!be) return null;
              J.push(be);
            }
          const se = J.map((X) => X[0] + q.left), le = J.map((X) => X[1] + q.top);
          return { left: Math.min(...se), right: Math.max(...se), top: Math.min(...le), bottom: Math.max(...le) };
        }
      });
  }, []), O(() => {
    const F = K.current, B = (V) => {
      var ce;
      (ce = E.current) != null && ce.dragged && V.stopPropagation();
    };
    return F == null || F.addEventListener("click", B), () => F == null ? void 0 : F.removeEventListener("click", B);
  }, [n]);
  const W = (F) => (B) => {
    var Ae;
    const V = E.current;
    if (!V || B.button > 0) return;
    if (F === "down" && B.currentTarget.setPointerCapture(B.pointerId), B.pointerType === "touch") {
      const { clientX: X, clientY: ae } = Co(B, B.currentTarget);
      (Ae = Y.current) == null || Ae.desk.point(F === "up" ? null : [X, ae]);
    }
    const { pointerId: ce, pointerType: q, buttons: J, width: se, height: le, timeStamp: ve, type: Ee } = B;
    V[F]({ pointerId: ce, pointerType: q, buttons: J, width: se, height: le, timeStamp: ve, type: Ee, ...Co(B, B.currentTarget) });
  };
  return /* @__PURE__ */ $("div", { ref: N, className: "reader-book", "data-reader-book": pe, onPointerMoveCapture: (F) => {
    var V, ce;
    const B = F.pointerType === "touch" ? null : (V = K.current) == null ? void 0 : V.getBoundingClientRect();
    B && ((ce = Y.current) == null || ce.desk.point([F.clientX - B.left, F.clientY - B.top]));
  }, onPointerLeave: () => {
    var F, B;
    !((F = x.ink) != null && F.tool) && !i && ((B = Y.current) == null || B.desk.point(null));
  }, children: [
    /* @__PURE__ */ h(
      "canvas",
      {
        ref: K,
        className: "reader-book-canvas",
        role: "img",
        "aria-label": k ? `书本，合着，读到第 ${e.page} 页` : `书本，第 ${e.page} 页，共 ${t} 页`,
        onPointerDown: W("down"),
        onMouseDown: (F) => {
          var B;
          (B = E.current) != null && B.dragged && F.preventDefault();
        },
        onPointerMove: W("move"),
        onPointerUp: W("up"),
        onPointerCancel: W("up"),
        onPointerLeave: () => {
          var F;
          return (F = E.current) == null ? void 0 : F.leave();
        }
      },
      vr(n)
    ),
    pe === "ready" ? /* @__PURE__ */ h(vR, { stage: Y, bookmarks: T, onFrame: C }, `flags-${vr(n)}`) : null,
    pe === "ready" ? /* @__PURE__ */ h(bR, { stage: Y, ink: x.ink, lit: a, lamp: u, onLamp: l, pad: !!x.notes, sheet: i, onSheet: c, onFrame: C }, `desk-${vr(n)}`) : null,
    pe === "ready" ? /* @__PURE__ */ h(wR, { stage: Y, onFrame: C }, `edge-${vr(n)}`) : null,
    pe === "ready" && x.notes ? /* @__PURE__ */ h(BR, { stage: Y, notes: x.notes, history: s, pages: [y, p], onFrame: C }) : null,
    /* @__PURE__ */ h("div", { ref: P, className: "reader-book-flat" }),
    pe === "ready" ? null : /* @__PURE__ */ h("p", { className: "reader-book-note", role: "status", children: pe === "failed" ? "这台设备画不出书本，再点一次底栏的「书本」换回来" : "正在打开书本…" })
  ] });
}
const Oo = /* @__PURE__ */ new WeakMap();
let YR = 1;
function vr(e) {
  return e ? (Oo.has(e) || Oo.set(e, YR++), Oo.get(e)) : 0;
}
function JR(e, t = "", n = "") {
  const [r, o] = A({ documentId: "", title: "" });
  O(() => {
    var i, c;
    if (!e || !t) return;
    let a = !1;
    return Promise.resolve((c = (i = et()).fetchDocument) == null ? void 0 : c.call(i, t)).then((l) => {
      a || o({ documentId: t, title: `${(l == null ? void 0 : l.title) || ""}`.trim() });
    }).catch(() => {
    }), () => {
      a = !0;
    };
  }, [e, t]);
  const s = r.documentId === t ? r.title : "";
  return (wl(s) ? n : s).replace(/\.(?:pdf|epub|docx?)$/iu, "");
}
function GR(e, t) {
  const n = I([]), r = I([]), o = I(Promise.resolve()), [, s] = A(0), a = L(() => s((m) => m + 1), []);
  O(() => {
    n.current = [], r.current = [], a();
  }, [t, a]);
  const i = L((m) => {
    n.current = [...n.current.slice(-49), m], r.current = [], a();
  }, [a]), c = L((m, S, y) => {
    const p = m.current.pop();
    p && (S.current.push(p), o.current = o.current.then(() => p[y]()).catch(() => {
    }), a());
  }, [a]), l = L(() => c(n, r, "undo"), [c]), u = L(() => c(r, n, "redo"), [c]);
  O(() => {
    if (!e) return;
    const m = (S) => {
      !(S.metaKey || S.ctrlKey) || S.altKey || S.key.toLowerCase() !== "z" || S.target instanceof Element && S.target.closest("input, textarea, select, [contenteditable='true']") || Bn(S.target) || !(S.shiftKey ? r : n).current.length || (S.preventDefault(), S.stopImmediatePropagation(), S.shiftKey ? u() : l());
    };
    return window.addEventListener("keydown", m, !0), () => window.removeEventListener("keydown", m, !0);
  }, [e, l, u]);
  const d = n.current.length > 0, f = r.current.length > 0;
  return j(() => ({ push: i, undo: l, redo: u, canUndo: d, canRedo: f }), [i, l, u, d, f]);
}
const ZR = 350, QR = 300, eP = 400, tP = 1200;
function nP({ documentId: e, jobTitle: t, persistenceKey: n, available: r, single: o, pane: s, documents: a, loadTranslatedPdf: i, currentPage: c, goToPage: l, handle: u }) {
  const [d, f] = A(() => {
    var q;
    return ((q = Ze(n)) == null ? void 0 : q.book) === !0;
  });
  O(() => {
    var q;
    return f(((q = Ze(n)) == null ? void 0 : q.book) === !0);
  }, [n]);
  const m = d && r, S = JR(m, e, t), [y, p] = A(() => {
    var q;
    return ((q = Ze(n)) == null ? void 0 : q.bookPaper) ?? qa;
  });
  O(() => {
    var q;
    return p(((q = Ze(n)) == null ? void 0 : q.bookPaper) ?? qa);
  }, [n]);
  const b = L((q) => {
    Pt(n, { bookPaper: q }), p(q);
  }, [n]), [v, w] = A(c), g = I(v);
  g.current = v;
  const [k, M] = A(c), [T, N] = A(1), P = I(1);
  j(() => {
    var q;
    P.current = ((q = Ze(n)) == null ? void 0 : q.bookZoom) ?? 1;
  }, [n]);
  const R = I(void 0), E = L((q) => {
    N(q), !(!ke.current.single || ke.current.shut) && (P.current = Math.max(1, q), clearTimeout(R.current), R.current = setTimeout(() => Pt(n, { bookZoom: Math.round(P.current * 100) / 100 }), eP));
  }, [n]), [x, _] = A(!1), [D, C] = A(!1), [H, K] = A("desk"), [Y, ne] = A("day"), [ee, Z] = A(!1);
  O(() => Z(!1), [m, s, n]);
  const [he, pe] = A(!1), ke = I({ single: o, shut: !1 });
  ke.current.single = o;
  const fe = L((q) => {
    ke.current.shut = q, pe(q);
  }, []), ue = L(() => {
    var q;
    return (q = u.current) == null ? void 0 : q.toggleShut();
  }, [u]), $e = L(() => {
    var q;
    return (q = u.current) == null ? void 0 : q.toggleLamp();
  }, [u]), oe = L((q) => {
    var J;
    return (J = u.current) == null ? void 0 : J.setLight(q);
  }, [u]), de = L((q) => {
    C(q.lit), K(q.lamp), ne(q.window);
  }, []), we = GR(m, `${n}:${s}`), W = I({ page: c, goToPage: l, syncedAt: -1 / 0 });
  W.current.page = c, W.current.goToPage = l;
  const Q = I(void 0), re = L((q) => {
    q ? (w(W.current.page), N(1)) : Q.current && (clearTimeout(Q.current), Q.current = void 0, w((J) => (queueMicrotask(() => W.current.goToPage(J)), J))), Pt(n, { book: q }), f(q);
  }, [n]), ye = L(() => re(!d), [re, d]), F = L((q, J) => {
    w(q), M(J);
    const se = (ve) => Nl(ve, ke.current.single ? "off" : "cover"), le = se(q) === se(g.current);
    g.current = q, !le && (clearTimeout(Q.current), Q.current = setTimeout(() => {
      Q.current = void 0, se(q) !== se(W.current.page) && (W.current.syncedAt = performance.now(), W.current.goToPage(q));
    }, ZR));
  }, []);
  O(() => () => clearTimeout(Q.current), []), O(() => {
    if (!m) return;
    u.current || w(c);
    const q = setTimeout(() => {
      var J;
      Q.current || performance.now() - W.current.syncedAt < tP || (J = u.current) == null || J.goToPage(c);
    }, QR);
    return () => clearTimeout(q);
  }, [c, m, u]);
  const B = a[s], [V, ce] = A(null);
  return O(() => {
    if (ce(null), !m || B || s !== "translated") return;
    let q = !1;
    return i().then((J) => {
      q || ce(J);
    }), () => {
      q = !0;
    };
  }, [m, B, s, i]), j(
    () => ({ on: m, single: o, keptZoom: P, title: S, pane: s, pdf: B ?? V, page: v, pageTo: Math.max(v, k), zoom: T, desk: x, lit: D, sheet: ee, setSheet: Z, shut: he, onShut: fe, toggleShut: ue, scope: n, paper: y, setPaper: b, history: we, handle: u, setOn: re, toggle: ye, toggleLamp: $e, onPage: F, onZoom: E, onDesk: _, lamp: H, window: Y, setLight: oe, onLight: de }),
    [m, o, fe, E, S, s, B, V, v, k, T, x, D, ee, he, ue, n, y, b, we, u, re, ye, $e, F, H, Y, oe, de]
  );
}
const Gd = "retainpdf:reader:side-pins:v1";
function rP() {
  var e;
  try {
    const t = JSON.parse(((e = globalThis.localStorage) == null ? void 0 : e.getItem(Gd)) || "{}");
    return { toc: (t == null ? void 0 : t.toc) === !0, notes: (t == null ? void 0 : t.notes) === !0 };
  } catch {
    return { toc: !1, notes: !1 };
  }
}
function oP() {
  const [e, t] = A(rP), [n, r] = A(!1);
  O(() => {
    var i;
    try {
      (i = globalThis.localStorage) == null || i.setItem(Gd, JSON.stringify(e));
    } catch {
    }
  }, [e]);
  const o = L((i) => t((c) => ({ ...c, toc: i })), []), s = L((i) => t((c) => ({ ...c, notes: i })), []), a = (i) => i ? { pinned: e.toc, set: o } : { pinned: n, set: r };
  return { notes: e.notes, setNotes: s, tocAt: a };
}
function sP({ onUnpin: e }) {
  return /* @__PURE__ */ $("div", { className: "reader-notes-head", children: [
    /* @__PURE__ */ h("span", { children: "旁注" }),
    /* @__PURE__ */ h(G, { className: "reader-side-pin", "aria-label": "取消固定", title: "取消固定", "aria-pressed": !0, onClick: e, children: /* @__PURE__ */ h(Hr, { ...Re, "aria-hidden": !0 }) })
  ] });
}
function aP(e, { comparing: t, tocDocked: n, sideDocked: r, panelWidth: o, written: s }) {
  var M;
  const { shellWidth: a, notesRoom: i, notesFit: c } = e.shell, l = t || e.layoutSpread !== "off", u = i + (n ? hm : 0), d = cu(a, r && !l, (M = globalThis.document) == null ? void 0 : M.documentElement.clientWidth, o, l ? 0 : u), f = a + i, m = l || a <= 0 ? At : Fs(Bs()) ? qr : Rl({ basis: d, stage: f + o, room: f }), { setZoomFrame: S } = e, y = a > 0, p = I(null);
  Ie(() => {
    if (!y) return;
    const T = () => S({ paired: l, zoom: m });
    if (p.current !== l) {
      p.current = l, T();
      return;
    }
    const N = setTimeout(T, zs);
    return () => clearTimeout(N);
  }, [S, y, l, m]);
  const b = Il(d, e.userZoom) * (e.layoutSpread !== "off" ? 2 : 1), w = i || (!l && c && (n || s) ? Pr : 0), g = gm({ width: f - w, room: w, pages: b, compare: t }), k = i > 0 || g.blank >= dm;
  return {
    keptWidth: u,
    fit: e.autoZoom === null ? null : m,
    notesHead: i > 0 && g.blank >= Pr - 10,
    style: w && k ? { "--reader-notes-pad": `${g.pad}px`, "--reader-notes-blank": `${g.blank}px` } : void 0
  };
}
const iP = ["ask"], cP = ["ink"], lP = { crop: "截图：书本里还不能用" };
function uP() {
  const e = oP(), t = eg(e.notes), { boot: n, panes: r, session: o } = t, s = Zx({ shellEl: t.shell.shellEl, pane: t.panes.primaryPane, resetKey: t.viewStateKey }), { mark: a } = s, i = nR(s), c = I(null), l = L((xe, He, Et = "跳转") => {
    var pn;
    a(Et), (pn = c.current) == null || pn.goToPage(xe), t.goToPage(xe, He);
  }, [a, t.goToPage]), u = L((xe, He, Et = "跳转") => {
    a(Et), t.jumpToAnchor({ block_id: xe }, He);
  }, [a, t.jumpToAnchor]), d = L((xe) => l(xe, void 0, "目录"), [l]), f = L((xe) => u(xe, void 0, "目录"), [u]), m = L((xe) => l(xe, void 0, "页码"), [l]), S = vM(t.viewStateKey), y = S.panel, p = S.setPanel, b = y !== null, v = xx(), { reserveRight: w } = v, g = b || w > 0, k = y ? VT(y) : 0, M = b ? k : w, T = qx(t, a), { finder: N, findTerm: P } = T, R = !!N && T.pinned, { pinned: E, set: x } = e.tocAt(T.pinned), _ = E && T.pinned, { notesRoom: D } = t.shell, C = L(() => {
    p(null);
  }, []);
  Rx(w, y, C);
  const { liveTranslationVisible: H, setLiveTranslationVisible: K, paneComposition: Y, liveToggles: ne, sourceViewOnly: ee, visiblePdfMode: Z } = rx(
    t,
    b,
    tx(t.shell.shellWidth, g || R || _ || D > 0)
  );
  aR(t, ee);
  const he = y || (t.mode === "compare" ? "compare" : "reading"), { docDark: pe, toggleDocDark: ke } = qM(), { latestLivePage: fe, jumpToLatestLivePage: ue, offerCompletion: $e, setCompletionDismissedKey: oe, sourcePaneAction: de } = ox(t, {
    liveTranslationVisible: H,
    setLiveTranslationVisible: K,
    liveToggles: ne,
    sourceViewOnly: ee,
    visiblePdfMode: Z
  }), we = L((xe) => {
    const He = nx(xe, t.liveTranslationAvailable);
    He !== null && K(He), t.setModeKeepingPage(xe);
  }, [t.liveTranslationAvailable, t.setModeKeepingPage]), W = L((xe) => {
    p(xe);
  }, []), [Q] = A(EM), re = L((xe) => t.jumpToAnchor({ block_id: xe }), [t.jumpToAnchor]), ye = L((xe) => u(xe, void 0, "待改"), [u]), F = OM(t.sourceOnly ? "" : o.jobId, t.currentPage, ye), [B, V] = A(null), ce = u, { bookmarks: q, onPdfOutline: J, onPdfDocument: se, zoomItem: le, setZoomItem: ve, zoomBlock: Ee, closeZoom: Ae, zoomDocuments: X } = cR(t), { blockEdit: ae, editBlock: be, revisedBlocks: Me } = $x(t, Z, Q), [Se, Be] = A(null), Pe = L(() => Be(null), []), qe = Gv({ documentId: o.documentId, jobId: o.jobId }), [Ue, it] = A(!1), Xe = Ue ? null : o.translatedLayout, Je = t.sessionFiles.translatedUrl, Ge = I(null), _t = L(() => {
    var xe;
    if (!Je) return Promise.resolve(null);
    if (((xe = Ge.current) == null ? void 0 : xe.url) !== Je) {
      const He = bl(Je).catch((Et) => (console.warn("[reader] 译文 PDF 没读到：", Et), Ge.current = null, null));
      Ge.current = { url: Je, promise: He };
    }
    return Ge.current.promise;
  }, [Je]), U = nP({
    documentId: o.documentId,
    jobTitle: o.title || "",
    persistenceKey: t.viewStateKey,
    available: Z !== "compare" && t.showHud,
    single: t.spread === "off",
    pane: Z === "translated" ? "translated" : "source",
    documents: X,
    loadTranslatedPdf: _t,
    currentPage: t.currentPage,
    goToPage: t.goToPage,
    handle: c
  });
  ag({
    toggleDocDark: U.on ? void 0 : ke,
    mode: Z,
    sourceOnly: t.sourceOnly,
    setMode: t.setModeKeepingPage,
    userZoom: t.userZoom,
    onZoomChange: t.onZoomChange,
    resetZoom: t.resetZoom,
    zoomBook: U.on ? c : void 0,
    currentPage: U.on ? U.page : t.currentPage,
    numPages: r.hudNumPages,
    goToPage: m,
    spread: U.on && !U.single ? "cover" : t.layoutSpread,
    toggleSpread: t.toggleSpread,
    enabled: t.showHud
  });
  const z = j(
    () => ({
      canHtml: !!o.translatedLayout,
      usePdf: Ue,
      setUsePdf: it,
      layout: Xe,
      loadPdf: _t
    }),
    [o.translatedLayout, Ue, Xe, _t]
  ), {
    readerApi: te,
    contributionStore: ie,
    contributions: me,
    pageLayers: _e,
    compareVersion: ge,
    textMarks: Oe,
    menuSections: Ke,
    pointerTakenId: Sa
  } = Px(t, v, {
    translationVersions: qe,
    bookmarks: q,
    regionHover: Q,
    assistantPanel: y,
    closeAssistant: C,
    openAssistant: W,
    visiblePdfMode: Z,
    changeWorkspace: we,
    jumpToBlockIn: ce,
    zoomDocuments: X,
    editBlock: ae.available && !ae.blockedReason ? be : null,
    translatedPane: z,
    panelHost: B,
    goToPage: l,
    setNotesPinned: e.setNotes
  }), oo = !!Sa, [Zd, Qd] = A([]), [ef, tf] = A([]), nf = j(() => ({
    bindShell: t.shell.bindShell,
    shellEl: t.shell.shellEl,
    shellWidth: t.shell.shellWidth,
    userZoom: t.userZoom,
    onZoomChange: t.onZoomChange,
    resetZoom: t.resetZoom,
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
    regionHover: Q,
    jumpToBlock: re,
    revisedBlocks: Me,
    onPdfOutline: J,
    onPdfDocument: se,
    zoomBlock: Ee,
    textMarks: Oe,
    pageLayers: _e,
    editBlock: ae.available ? be : void 0,
    blockEdit: ae,
    editShowsSource: Z !== "compare",
    findTerm: N === "search" ? P : "",
    compareVersion: ge,
    translatedLayout: Xe,
    pointerTaken: oo,
    sourceOnly: t.sourceOnly,
    sourceViewOnly: ee,
    download: t.download,
    goToPage: m,
    assistant: { select: W, close: C },
    docDark: pe,
    toggleDocDark: ke
  }), [
    t.shell,
    t.userZoom,
    t.onZoomChange,
    t.resetZoom,
    t.layoutSpread,
    t.rowHeights,
    t.panes,
    t.sessionFiles,
    o.regions,
    o.readerMetadata,
    t.activeRegion,
    Q,
    re,
    Me,
    J,
    se,
    Ee,
    Oe,
    _e,
    ae,
    be,
    Z,
    N,
    P,
    ge,
    Xe,
    oo,
    t.sourceOnly,
    ee,
    t.download,
    m,
    W,
    C,
    pe,
    ke
  ]), Ta = j(() => ({
    currentPage: U.on ? U.page : t.currentPage,
    numPages: r.hudNumPages
  }), [U.on, U.page, t.currentPage, r.hudNumPages]), rf = [
    El,
    `is-workspace-${he}`,
    b ? "is-assistant-open" : "",
    N ? "is-finder-open" : "",
    R ? "is-sidebar-pinned" : "",
    _ ? "is-toc-docked" : "",
    D ? "is-notes-pinned" : "",
    U.on ? "is-book-open" : "",
    Y.overlayOnSource ? "is-live-translation-overlay" : ""
  ].filter(Boolean).join(" "), tr = aP(t, {
    comparing: Z === "compare",
    tocDocked: _,
    sideDocked: g,
    panelWidth: k,
    written: me.some(({ contribution: xe }) => {
      var He;
      return !!((He = xe.margin) != null && He.length);
    })
  }), of = Ox({ documentId: o.documentId, jobId: o.jobId, versions: qe, page: Ta.currentPage });
  return /* @__PURE__ */ h(Hb, { api: te, store: ie, children: /* @__PURE__ */ h(zy, { value: nf, hud: Ta, children: /* @__PURE__ */ $(
    "div",
    {
      className: rf,
      "data-reader-engine": "react-pdf",
      "data-reader-workspace": he,
      "data-pointer-taken": Sa || void 0,
      onContextMenu: (xe) => {
        var xa, Ra;
        const He = FM(xe);
        if (!He) return;
        const Et = Hn(xe), pn = h0(), Ea = [...pn, ...vi(me, { ...Et, page: He.page })], Ma = pn.length || oo ? [] : DM({
          regions: o.regions,
          itemId: Q.get().itemId,
          page: He.page,
          pane: ((Ra = (xa = Et.target) == null ? void 0 : xa.closest(`[${Le}]`)) == null ? void 0 : Ra.getAttribute(Le)) === "translated" ? "translated" : "source",
          editBlock: ae.available && !ae.blockedReason ? be : null,
          zoomBlock: Ee
        });
        !Ea.length && !Ma.length && !Ke.length || (xe.preventDefault(), Qd(Ea), tf(Ma), Be(He));
      },
      children: [
        /* @__PURE__ */ $("div", { className: "reader-workspace", children: [
          _ ? /* @__PURE__ */ h(ec, { bookmarks: q, onJumpPage: d, onJumpBlock: f, pinned: !0, docked: !0, onPinChange: x }) : null,
          /* @__PURE__ */ h(GM, { state: T, bookmarkScope: t.viewStateKey, issues: F, journal: s, outline: q }),
          /* @__PURE__ */ $("div", { className: "reader-stage", style: tr.style, children: [
            /* @__PURE__ */ h(
              Ab,
              {
                mode: Z,
                documentReady: !!o.jobId,
                sourceViewOnly: ee,
                onModeChange: we,
                compareExtra: /* @__PURE__ */ h(sn, { place: "compare" }),
                study: of,
                liveTranslation: ne.topBarPill ? {
                  visible: H,
                  state: t.liveTranslation,
                  onToggle: () => K((xe) => !xe),
                  latestPage: H ? fe : null,
                  currentPage: t.currentPage,
                  onJumpToLatest: ue
                } : null,
                completion: $e ? {
                  onOpenCompare: () => {
                    oe(t.viewStateKey), we("compare");
                  }
                } : null,
                start: /* @__PURE__ */ h(hg, { onBeforeClose: o.prepareClose })
              }
            ),
            _ ? null : /* @__PURE__ */ h(ec, { bookmarks: q, onJumpPage: d, onJumpBlock: f, pinned: E, onPinChange: x }),
            tr.notesHead && !U.on ? /* @__PURE__ */ h(sP, { onUnpin: () => e.setNotes(!1) }) : null,
            /* @__PURE__ */ h(NM, { active: y, margins: Z !== "compare" && !U.on }),
            /* @__PURE__ */ h(w0, { menuItemsAt: (xe) => vi(me, xe) }),
            /* @__PURE__ */ h(
              wb,
              {
                paneComposition: Y,
                markdownSplit: b,
                assistantSplit: g,
                fixedPanelWidth: k,
                keptWidth: tr.keptWidth,
                fit: tr.fit,
                liveTranslation: t.liveTranslation,
                sourcePaneAction: de
              }
            ),
            U.on ? /* @__PURE__ */ h(VR, { book: U }) : null,
            /* @__PURE__ */ h(BE, { loading: n.loading, failed: n.failed, text: n.text, percent: n.percent, regionsError: !!o.readerErrors.regions, metadataError: !!o.readerErrors.metadata, onRetry: o.refreshJobArtifacts }),
            /* @__PURE__ */ h(
              wM,
              {
                mode: Z,
                modeControls: null,
                bookmarkScope: t.viewStateKey,
                startSlot: /* @__PURE__ */ h(xM, { open: N, onToggle: T.toggleSidebar, issueCount: F.issues.length }),
                leftSlot: /* @__PURE__ */ h(UM, { edit: ae }),
                askSlot: /* @__PURE__ */ h(sn, { place: "side", only: iP }),
                toolsSlot: /* @__PURE__ */ h(sn, { place: "bottom", without: U.on ? cP : void 0, off: U.on ? lP : void 0 }),
                spread: { on: t.spread !== "off", fits: t.spread === "off" || t.layoutSpread !== "off", available: Z !== "compare", onToggle: t.toggleSpread },
                book: {
                  on: U.on,
                  available: Z !== "compare",
                  zoom: U.zoom,
                  pageTo: U.pageTo,
                  shut: U.shut,
                  tray: /* @__PURE__ */ h(fR, { history: U.history, desk: U.desk, lit: U.lit, onLamp: U.toggleLamp, sheet: U.sheet, onSheet: U.setSheet, light: { lamp: U.lamp, window: U.window }, onLight: U.setLight, paper: U.paper, onPaper: U.setPaper, shut: U.shut, onShut: U.toggleShut }),
                  onTurn: (xe) => {
                    var He;
                    return (He = c.current) == null ? void 0 : He.turn(xe);
                  },
                  onToggle: U.toggle,
                  onZoom: (xe) => {
                    var He;
                    return (He = c.current) == null ? void 0 : He.zoomBy(xe);
                  },
                  onZoomReset: () => {
                    var xe;
                    return (xe = c.current) == null ? void 0 : xe.zoomReset();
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
              "data-dock": M ? "extension" : b ? "panel" : void 0,
              style: M ? { "--reader-dock-width": `${M}px` } : void 0,
              "aria-label": "阅读辅助面板",
              children: [
                /* @__PURE__ */ h(JT, { active: y }),
                /* @__PURE__ */ h("div", { className: "reader-dock-body", ref: V })
              ]
            }
          )
        ] }),
        b && !k ? /* @__PURE__ */ h(OE, {}) : null,
        /* @__PURE__ */ h(
          ZM,
          {
            session: o,
            zoomDocuments: X,
            translatedLayout: Xe,
            zoomItem: le,
            setZoomItem: ve,
            closeZoom: Ae,
            visiblePdfMode: Z
          }
        ),
        /* @__PURE__ */ h(HM, { menu: Se, onClose: Pe, blockActions: ef, actions: Zd, sections: Ke }),
        /* @__PURE__ */ h(Nw, { extensions: no }),
        /* @__PURE__ */ h(TM, {}),
        /* @__PURE__ */ h(rR, { page: i.peekingFrom })
      ]
    }
  ) }) });
}
function HP() {
  return /* @__PURE__ */ h(uP, {});
}
export {
  zv as A,
  Ca as B,
  Xb as C,
  Yb as D,
  NP as E,
  PP as F,
  tt as G,
  ri as H,
  zP as I,
  FP as J,
  Ye as K,
  ls as L,
  Hd as M,
  Js as N,
  _P as P,
  ok as Q,
  HP as R,
  uP as a,
  Ku as b,
  XS as c,
  ra as d,
  OP as e,
  Yu as f,
  Yi as g,
  nS as h,
  Vr as i,
  kw as j,
  vw as k,
  Rk as l,
  Kt as m,
  ww as n,
  Ji as o,
  BP as p,
  AP as q,
  yk as r,
  DP as s,
  LP as t,
  We as u,
  $P as v,
  CP as w,
  IP as x,
  pv as y,
  xu as z
};
//# sourceMappingURL=ReaderApp-Cc_9ANpF.js.map
